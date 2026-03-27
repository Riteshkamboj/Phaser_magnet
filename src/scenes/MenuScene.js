export class MenuScene extends Phaser.Scene {
  constructor () {
    super({ key: 'MenuScene' });
  }

  create () {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── Background ──────────────────────────────────────────────────────
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x06061a, 0x06061a, 0x0d0d3a, 0x0d0d3a, 1);
    bg.fillRect(0, 0, W, H);

    // Starfield
    for (let i = 0; i < 120; i++) {
      const x = Phaser.Math.Between(0, W);
      const y = Phaser.Math.Between(0, H);
      const r = Math.random() < 0.25 ? 1.5 : 1;
      bg.fillStyle(0xffffff, Math.random() * 0.55 + 0.15);
      bg.fillCircle(x, y, r);
    }

    // ── Title ────────────────────────────────────────────────────────────
    this.add.text(W / 2, 90, 'MAGNET', {
      fontSize: '72px',
      fontFamily: 'monospace',
      color: '#ff4422',
      stroke: '#330800',
      strokeThickness: 6
    }).setOrigin(0.5);

    this.add.text(W / 2, 162, 'PUZZLE PLATFORMER', {
      fontSize: '22px',
      fontFamily: 'monospace',
      color: '#ffcc00',
      stroke: '#332200',
      strokeThickness: 3
    }).setOrigin(0.5);

    // ── Controls box ─────────────────────────────────────────────────────
    const boxX = W / 2 - 200;
    const boxY = 215;
    const boxW = 400;
    const boxH = 160;

    const box = this.add.graphics();
    box.fillStyle(0x0d1a3a, 0.85);
    box.fillRoundedRect(boxX, boxY, boxW, boxH, 12);
    box.lineStyle(2, 0x2255aa, 0.8);
    box.strokeRoundedRect(boxX, boxY, boxW, boxH, 12);

    const controls = [
      ['← / →',    'Move the magnet'],
      ['↑  or  W', 'Jump'],
      ['SPACE',    'Attract metal ball'],
      ['R',        'Restart level']
    ];

    this.add.text(W / 2, boxY + 14, 'CONTROLS', {
      fontSize: '13px', fontFamily: 'monospace',
      color: '#6688bb'
    }).setOrigin(0.5, 0);

    controls.forEach(([key, desc], i) => {
      const y = boxY + 38 + i * 28;
      this.add.text(boxX + 20, y, key, {
        fontSize: '14px', fontFamily: 'monospace', color: '#ffcc44'
      });
      this.add.text(boxX + boxW - 20, y, desc, {
        fontSize: '14px', fontFamily: 'monospace', color: '#aaccee'
      }).setOrigin(1, 0);
    });

    // ── Objective ────────────────────────────────────────────────────────
    this.add.text(W / 2, 398, 'Attract the metal ball and guide it to the glowing green target!', {
      fontSize: '13px',
      fontFamily: 'monospace',
      color: '#00dd88',
      stroke: '#002211',
      strokeThickness: 2
    }).setOrigin(0.5);

    // ── Press-to-start prompt ─────────────────────────────────────────────
    const prompt = this.add.text(W / 2, 448, '— PRESS SPACE OR CLICK TO START —', {
      fontSize: '15px',
      fontFamily: 'monospace',
      color: '#ffffff',
      stroke: '#000033',
      strokeThickness: 2
    }).setOrigin(0.5);

    // Blink animation
    this.tweens.add({
      targets: prompt,
      alpha: 0.25,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut'
    });

    // ── Input ─────────────────────────────────────────────────────────────
    const startGame = () => this.scene.start('GameScene', { level: 0 });

    this.input.keyboard.once('keydown-SPACE', startGame);
    this.input.once('pointerdown', startGame);
  }
}
