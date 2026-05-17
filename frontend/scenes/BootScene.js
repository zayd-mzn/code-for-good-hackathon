export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    this.load.spritesheet('player', 'assets/walk.png', { frameWidth: 64, frameHeight: 64 });
  }

  create() {
    // Brief animated intro then go to game
    const { width, height } = this.scale;

    // Stars
    for (let i = 0; i < 80; i++) {
      const x = Phaser.Math.Between(0, width);
      const y = Phaser.Math.Between(0, height);
      const r = Phaser.Math.FloatBetween(0.5, 2);
      const star = this.add.circle(x, y, r, 0xffffff, Phaser.Math.FloatBetween(0.3, 1));
      this.tweens.add({
        targets: star, alpha: 0.1, duration: Phaser.Math.Between(800, 2000),
        yoyo: true, repeat: -1, delay: Phaser.Math.Between(0, 1000)
      });
    }

    this.add.text(width / 2, height / 2 - 60, 'Taqwa Quest — السعي للتقوى', {
      fontFamily: 'Tajawal', fontSize: '48px', fontStyle: 'bold',
      color: '#f0c040', stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(width / 2, height / 2, 'رحلة القيم والحكمة', {
      fontFamily: 'Tajawal', fontSize: '22px', color: '#a0c0ff'
    }).setOrigin(0.5);

    const hint = this.add.text(width / 2, height / 2 + 80, 'جارٍ التحميل...', {
      fontFamily: 'Tajawal', fontSize: '18px', color: '#ffffff', alpha: 0
    }).setOrigin(0.5);

    this.tweens.add({ targets: hint, alpha: 1, duration: 600, delay: 300,
      onComplete: () => {
        this.time.delayedCall(800, () => this.scene.start('Level1Scene'));
      }
    });
  }
}
