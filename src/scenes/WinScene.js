export class WinScene extends Phaser.Scene {
  constructor () {
    super({ key: 'WinScene' });
  }

  init (data) {
    this.totalLevels = data.totalLevels ?? 3;
  }

  create () {
    const W = this.scale.width;
    const H = this.scale.height;

    // ── Background ───────────────────────────────────────────────────────
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x06061a, 0x06061a, 0x0d2a0d, 0x0d2a0d, 1);
    bg.fillRect(0, 0, W, H);

    // Stars + subtle sparkles
    for (let i = 0; i < 140; i++) {
      const x = Phaser.Math.Between(0, W);
      const y = Phaser.Math.Between(0, H);
      const r = Math.random() < 0.2 ? 2 : 1;
      const c = Math.random() < 0.3 ? 0x00ff88 : 0xffffff;
      bg.fillStyle(c, Math.random() * 0.6 + 0.15);
      bg.fillCircle(x, y, r);
    }

    // ── Trophy / medal icon (drawn with graphics) ─────────────────────────
    const g = this.add.graphics().setDepth(2);
    const cx = W / 2;
    const cy = 145;

    // Cup body
    g.fillStyle(0xffcc00);
    g.fillRoundedRect(cx - 40, cy - 50, 80, 70, 10);
    // Handles
    g.lineStyle(10, 0xffcc00, 1);
    g.strokeCircle(cx - 50, cy - 20, 18);
    g.strokeCircle(cx + 50, cy - 20, 18);
    // Fill handles with background to create 'c' shape
    g.fillStyle(0x0d2a0d);
    g.fillCircle(cx - 50, cy - 20, 10);
    g.fillCircle(cx + 50, cy - 20, 10);
    // Stem
    g.fillStyle(0xffcc00);
    g.fillRect(cx - 8, cy + 20, 16, 28);
    // Base
    g.fillRoundedRect(cx - 36, cy + 46, 72, 14, 5);
    // Shine on cup
    g.fillStyle(0xffee88);
    g.fillRoundedRect(cx - 24, cy - 40, 16, 30, 4);

    // ── Title ─────────────────────────────────────────────────────────────
    const title = this.add.text(W / 2, 248, 'CONGRATULATIONS!', {
      fontSize: '36px', fontFamily: 'monospace',
      color: '#00ff88', stroke: '#003322', strokeThickness: 5
    }).setOrigin(0.5).setDepth(10).setAlpha(0);

    const subtitle = this.add.text(W / 2, 296, `You solved all ${this.totalLevels} levels!`, {
      fontSize: '20px', fontFamily: 'monospace',
      color: '#ffcc44', stroke: '#332200', strokeThickness: 3
    }).setOrigin(0.5).setDepth(10).setAlpha(0);

    const flavor = this.add.text(W / 2, 340, 'A true master of magnetism.', {
      fontSize: '15px', fontFamily: 'monospace',
      color: '#aaccee', stroke: '#000022', strokeThickness: 2
    }).setOrigin(0.5).setDepth(10).setAlpha(0);

    // Staggered fade-in
    this.tweens.add({ targets: title,    alpha: 1, delay: 200, duration: 500, ease: 'Power2' });
    this.tweens.add({ targets: subtitle, alpha: 1, delay: 550, duration: 500 });
    this.tweens.add({ targets: flavor,   alpha: 1, delay: 850, duration: 500 });

    // ── Replay button ─────────────────────────────────────────────────────
    const btnY = 414;
    const btn  = this.add.graphics().setDepth(10);
    btn.fillStyle(0x004422, 1);
    btn.fillRoundedRect(W / 2 - 120, btnY - 22, 240, 44, 10);
    btn.lineStyle(2, 0x00ff88, 0.9);
    btn.strokeRoundedRect(W / 2 - 120, btnY - 22, 240, 44, 10);

    const btnText = this.add.text(W / 2, btnY, 'PLAY AGAIN', {
      fontSize: '20px', fontFamily: 'monospace',
      color: '#00ff88', stroke: '#001a0a', strokeThickness: 2
    }).setOrigin(0.5).setDepth(11).setInteractive({ useHandCursor: true });

    // Hover effect
    btnText.on('pointerover',  () => btnText.setColor('#aaffcc'));
    btnText.on('pointerout',   () => btnText.setColor('#00ff88'));
    btnText.on('pointerdown',  () => this.scene.start('MenuScene'));

    // Keyboard shortcut
    this.input.keyboard.once('keydown-SPACE', () => this.scene.start('MenuScene'));
    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('MenuScene'));

    // Hint text
    this.add.text(W / 2, 468, 'SPACE or ENTER to return to menu', {
      fontSize: '12px', fontFamily: 'monospace', color: '#334433'
    }).setOrigin(0.5).setDepth(10);
  }
}
