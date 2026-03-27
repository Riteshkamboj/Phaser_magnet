import { LEVELS } from '../LevelData.js';

// ── Physics / gameplay tunables ──────────────────────────────────────────────
const MAGNET_SPEED      = 185;   // px/s horizontal
const MAGNET_JUMP_VEL   = -490;  // px/s upward on jump
const ATTRACT_RANGE     = 300;   // px – max pull distance
const ATTRACT_STRENGTH  = 2100;  // pull-force scale
const BALL_MAX_SPEED    = 420;   // px/s – caps attracted ball velocity
const TARGET_SNAP_DIST  = 46;    // px – distance to trigger level-complete

export class GameScene extends Phaser.Scene {
  constructor () {
    super({ key: 'GameScene' });
  }

  // ── Lifecycle: init ─────────────────────────────────────────────────────────
  init (data) {
    this.levelIndex    = data.level ?? 0;
    this.levelDone     = false;
    this.attractActive = false;
  }

  // ── Lifecycle: preload (generate textures) ─────────────────────────────────
  preload () {
    this._buildTextures();
  }

  // ── Lifecycle: create ───────────────────────────────────────────────────────
  create () {
    const level = LEVELS[this.levelIndex];

    this.levelDone = false;

    // Background
    this._drawBackground();

    // Platforms (static physics group)
    this.platforms = this.physics.add.staticGroup();
    this._buildPlatforms(level.platforms);

    // Target zone
    this.targetData = level.target;
    this.targetSprite = this.add.image(
      level.target.x, level.target.y, 'target'
    ).setDepth(1).setAlpha(0.9);

    this.tweens.add({
      targets: this.targetSprite,
      scaleX: 1.12, scaleY: 1.12, alpha: 0.65,
      duration: 950, yoyo: true, repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // Metal ball
    this.ball = this.physics.add.sprite(level.ball.x, level.ball.y, 'ball');
    this.ball.setBounce(0.28);
    this.ball.setCollideWorldBounds(true);
    this.ball.setDepth(3);
    this.ball.body.setSize(28, 28).setOffset(3, 3);

    // Magnet player
    this.magnet = this.physics.add.sprite(level.magnet.x, level.magnet.y, 'magnet');
    this.magnet.setBounce(0);
    this.magnet.setCollideWorldBounds(true);
    this.magnet.setDepth(4);
    this.magnet.body.setSize(64, 54).setOffset(8, 8);

    // Colliders
    this.physics.add.collider(this.magnet, this.platforms);
    this.physics.add.collider(this.ball,   this.platforms);

    // Input
    this.cursors   = this.input.keyboard.createCursorKeys();
    this.keyW      = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace  = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyR      = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);

    // Graphics layer for attract effect (drawn each frame)
    this.attractGfx = this.add.graphics().setDepth(2);

    // UI
    this._buildUI(level);
  }

  // ── Lifecycle: update ───────────────────────────────────────────────────────
  update (_time, delta) {
    if (this.levelDone) return;

    // R → restart current level
    if (Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.scene.restart({ level: this.levelIndex });
      return;
    }

    this._handleMovement();
    this._handleAttract(delta);
    this._checkWin();
  }

  // ══════════════════════════════════════════════════════════════════════════
  // Private helpers
  // ══════════════════════════════════════════════════════════════════════════

  // ── Background ─────────────────────────────────────────────────────────────
  _drawBackground () {
    const gfx = this.add.graphics().setDepth(0);
    gfx.fillGradientStyle(0x06061a, 0x06061a, 0x0d103a, 0x0d103a, 1);
    gfx.fillRect(0, 0, 800, 500);

    // Subtle starfield
    for (let i = 0; i < 90; i++) {
      const x = Phaser.Math.Between(0, 800);
      const y = Phaser.Math.Between(0, 500);
      const r = Math.random() < 0.2 ? 1.5 : 1;
      gfx.fillStyle(0xffffff, Math.random() * 0.5 + 0.1);
      gfx.fillCircle(x, y, r);
    }
  }

  // ── Texture generation ──────────────────────────────────────────────────────
  _buildTextures () {
    // 1×1 white pixel (used for platform physics bodies)
    if (!this.textures.exists('pixel')) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(0xffffff);
      g.fillRect(0, 0, 1, 1);
      g.generateTexture('pixel', 1, 1);
      g.destroy();
    }

    // Horseshoe magnet  (80 × 68 px)
    if (!this.textures.exists('magnet')) {
      const g = this.make.graphics({ add: false });

      // Body (red)
      g.fillStyle(0xcc2200);
      g.fillRect(0,  0, 80, 22); // top bridge
      g.fillRect(0,  0, 22, 58); // left arm
      g.fillRect(58, 0, 22, 58); // right arm

      // Inner gap (dark background)
      g.fillStyle(0x06061a);
      g.fillRect(22, 10, 36, 48);

      // N pole – yellow
      g.fillStyle(0xffcc00);
      g.fillRect(0, 58, 22, 10);

      // S pole – blue
      g.fillStyle(0x2266ee);
      g.fillRect(58, 58, 22, 10);

      // Highlight stripe on body
      g.fillStyle(0xff5533);
      g.fillRect(2, 2, 76, 3);
      g.fillRect(2, 2, 3, 54);

      // 'N' label area (tiny notch so player knows which is which)
      g.fillStyle(0xffee88);
      g.fillRect(6, 60, 10, 6);

      g.generateTexture('magnet', 80, 68);
      g.destroy();
    }

    // Metal ball  (34 × 34 px)
    if (!this.textures.exists('ball')) {
      const g = this.make.graphics({ add: false });

      g.fillStyle(0x111111);  // drop shadow
      g.fillCircle(19, 19, 15);

      g.fillStyle(0x888888);  // body
      g.fillCircle(17, 17, 15);

      g.fillStyle(0xaaaaaa);  // mid tone
      g.fillCircle(12, 12, 8);

      g.fillStyle(0xcccccc);  // highlight
      g.fillCircle(10, 10, 5);

      g.fillStyle(0xffffff);  // specular
      g.fillCircle(8, 8, 2);

      g.generateTexture('ball', 34, 34);
      g.destroy();
    }

    // Target zone  (80 × 80 px)
    if (!this.textures.exists('target')) {
      const g = this.make.graphics({ add: false });

      g.fillStyle(0x003322);  // outer ring dark
      g.fillCircle(40, 40, 38);

      g.fillStyle(0x00ff77);  // bright outer glow
      g.fillCircle(40, 40, 34);

      g.fillStyle(0x004422);  // mid ring dark
      g.fillCircle(40, 40, 26);

      g.fillStyle(0x00ee66);  // inner bright
      g.fillCircle(40, 40, 20);

      g.fillStyle(0x003322);  // centre dark
      g.fillCircle(40, 40, 10);

      g.fillStyle(0x00ff88);  // centre dot
      g.fillCircle(40, 40, 5);

      g.generateTexture('target', 80, 80);
      g.destroy();
    }
  }

  // ── Platform creation ───────────────────────────────────────────────────────
  _buildPlatforms (platformData) {
    platformData.forEach(p => {
      // Visual (drawn via Graphics)
      const gfx = this.add.graphics().setDepth(1);
      gfx.fillStyle(0x3a3a5c);
      gfx.fillRect(p.x, p.y, p.width, p.height);
      gfx.fillStyle(0x5a5a80); // top-edge highlight
      gfx.fillRect(p.x, p.y, p.width, 4);
      gfx.fillStyle(0x1a1a38); // bottom-edge shadow
      gfx.fillRect(p.x, p.y + p.height - 4, p.width, 4);
      gfx.fillStyle(0x444468); // left-edge bevel
      gfx.fillRect(p.x, p.y, 4, p.height);

      // Invisible physics body
      const body = this.platforms.create(
        p.x + p.width / 2,
        p.y + p.height / 2,
        'pixel'
      );
      body.setDisplaySize(p.width, p.height);
      body.setAlpha(0);
      body.refreshBody();
    });
  }

  // ── UI ──────────────────────────────────────────────────────────────────────
  _buildUI (level) {
    const W = this.scale.width;

    // Level name (top-centre)
    this.add.text(W / 2, 12, level.name, {
      fontSize: '16px', fontFamily: 'monospace',
      color: '#9999cc', stroke: '#00000a', strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(10);

    // Level counter (top-left)
    this.add.text(10, 10, `${this.levelIndex + 1} / ${LEVELS.length}`, {
      fontSize: '14px', fontFamily: 'monospace', color: '#555577'
    }).setDepth(10);

    // Bottom hint
    this.add.text(W / 2, 490, '← → Move   ↑/W Jump   SPACE Attract   R Restart', {
      fontSize: '12px', fontFamily: 'monospace', color: '#444466'
    }).setOrigin(0.5, 1).setDepth(10);

    // "ATTRACTING" indicator (shown while Space is held)
    this.attractLabel = this.add.text(W / 2, 40, '⚡ ATTRACTING', {
      fontSize: '15px', fontFamily: 'monospace',
      color: '#44aaff', stroke: '#001133', strokeThickness: 3
    }).setOrigin(0.5, 0).setDepth(10).setVisible(false);
  }

  // ── Movement ────────────────────────────────────────────────────────────────
  _handleMovement () {
    const onGround = this.magnet.body.blocked.down;

    if (this.cursors.left.isDown) {
      this.magnet.setVelocityX(-MAGNET_SPEED);
    } else if (this.cursors.right.isDown) {
      this.magnet.setVelocityX(MAGNET_SPEED);
    } else {
      this.magnet.setVelocityX(0); // instant stop for precise platforming
    }

    const jumpPressed = (
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keyW)
    );
    if (jumpPressed && onGround) {
      this.magnet.setVelocityY(MAGNET_JUMP_VEL);
    }
  }

  // ── Attract mechanic ────────────────────────────────────────────────────────
  _handleAttract (delta) {
    const isDown = this.keySpace.isDown;
    this.attractActive = isDown;
    this.attractLabel.setVisible(isDown);

    // Clear the effect graphic every frame; redraw only when active
    this.attractGfx.clear();

    if (!isDown) {
      this.ball.clearTint();
      return;
    }

    // The pull emanates from the bottom-centre of the magnet (the poles)
    const poleX = this.magnet.x;
    const poleY = this.magnet.y + 26; // bottom of body

    const dx   = poleX - this.ball.x;
    const dy   = poleY - this.ball.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < 6 || dist > ATTRACT_RANGE) {
      this.ball.clearTint();
      return;
    }

    // Attraction force (linear falloff from 0 at max range → full at centre)
    const factor = 1 - dist / ATTRACT_RANGE;
    const nx = dx / dist;
    const ny = dy / dist;
    const dt = delta / 1000;

    this.ball.body.velocity.x += nx * ATTRACT_STRENGTH * factor * dt;
    this.ball.body.velocity.y += ny * ATTRACT_STRENGTH * factor * dt;

    // Cap speed
    const spd = this.ball.body.speed;
    if (spd > BALL_MAX_SPEED) {
      const ratio = BALL_MAX_SPEED / spd;
      this.ball.body.velocity.x *= ratio;
      this.ball.body.velocity.y *= ratio;
    }

    // Blue tint on ball while attracted
    this.ball.setTint(0x88ccff);

    // Draw attract visual
    this._drawAttractEffect(poleX, poleY, this.ball.x, this.ball.y, dist, factor);
  }

  // ── Attract visual ──────────────────────────────────────────────────────────
  _drawAttractEffect (px, py, bx, by, dist, factor) {
    const g    = this.attractGfx;
    const now  = Date.now();
    const alpha = 0.25 + factor * 0.55;

    // Dashed beam from ball toward pole
    g.lineStyle(1.5, 0x44aaff, alpha * 0.5);
    g.beginPath();
    g.moveTo(px, py);
    g.lineTo(bx, by);
    g.strokePath();

    // Expanding rings from the magnet poles
    for (let i = 0; i < 3; i++) {
      const t = ((now / 700 + i / 3) % 1);
      const r = t * 56 + 10;
      const a = (1 - t) * 0.45 * factor;
      g.lineStyle(1.5, 0x44aaff, a);
      g.strokeCircle(px, py, r);
    }

    // Travelling dots along the beam (pulled toward magnet)
    for (let i = 0; i < 4; i++) {
      const t = ((now / 350 + i * 0.25) % 1); // travels from ball → magnet
      const ax = bx + (px - bx) * t;
      const ay = by + (py - by) * t;
      const a  = (1 - t) * 0.7 * factor;
      g.fillStyle(0x66bbff, a);
      g.fillCircle(ax, ay, 3.5);
    }

    // Indicator bar (top-right): shows proximity
    if (dist < ATTRACT_RANGE) {
      const barW  = 80;
      const barH  = 6;
      const barX  = 800 - barW - 12;
      const barY  = 12;
      const fill  = (1 - dist / ATTRACT_RANGE) * barW;
      g.fillStyle(0x112233, 0.7);
      g.fillRect(barX, barY, barW, barH);
      g.fillStyle(0x44aaff, 0.9);
      g.fillRect(barX, barY, fill, barH);
    }
  }

  // ── Win check ───────────────────────────────────────────────────────────────
  _checkWin () {
    const d = Phaser.Math.Distance.Between(
      this.ball.x, this.ball.y,
      this.targetData.x, this.targetData.y
    );
    if (d < TARGET_SNAP_DIST) {
      this._onLevelComplete();
    }
  }

  // ── Level complete ───────────────────────────────────────────────────────────
  _onLevelComplete () {
    this.levelDone = true;
    this.attractActive = false;
    this.attractGfx.clear();
    this.attractLabel.setVisible(false);
    this.ball.clearTint();

    // Freeze both bodies
    this.magnet.setVelocity(0, 0);
    this.ball.setVelocity(0, 0);
    this.magnet.body.setAllowGravity(false);
    this.ball.body.setAllowGravity(false);

    // Snap ball to target centre
    this.ball.setPosition(this.targetData.x, this.targetData.y);

    // Expand-and-fade the target ring
    this.tweens.add({
      targets: this.targetSprite,
      scaleX: 2.2, scaleY: 2.2, alpha: 0,
      duration: 550, ease: 'Power2'
    });

    // "Level Complete" banner
    const banner = this.add.text(400, 205, 'LEVEL COMPLETE!', {
      fontSize: '38px', fontFamily: 'monospace',
      color: '#00ff88', stroke: '#003322', strokeThickness: 5
    }).setOrigin(0.5).setDepth(20).setAlpha(0).setScale(0.5);

    this.tweens.add({
      targets: banner,
      alpha: 1, scaleX: 1, scaleY: 1, y: 220,
      duration: 420, ease: 'Back.easeOut'
    });

    // Sub-text
    const nextIndex = this.levelIndex + 1;
    const subMsg = nextIndex < LEVELS.length ? 'Next level in…' : 'Final level clear!';
    const sub = this.add.text(400, 270, subMsg, {
      fontSize: '18px', fontFamily: 'monospace',
      color: '#aaffcc', stroke: '#002211', strokeThickness: 2
    }).setOrigin(0.5).setDepth(20).setAlpha(0);

    this.tweens.add({ targets: sub, alpha: 1, delay: 300, duration: 300 });

    // Countdown then advance
    this.time.delayedCall(1800, () => {
      if (nextIndex >= LEVELS.length) {
        this.scene.start('WinScene', { totalLevels: LEVELS.length });
      } else {
        this.scene.restart({ level: nextIndex });
      }
    });
  }
}
