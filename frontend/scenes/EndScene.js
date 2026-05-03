export default class EndScene extends Phaser.Scene {
  constructor() { super('EndScene'); }

  init(data) {
    // Accumulate taqwa across all levels
    const prev = this.game.registry.get('totalTaqwa') || 0;
    this.taqwa = prev + (data.taqwa || 0);
    this.game.registry.set('totalTaqwa', this.taqwa);
    this.playerName = data.playerName || this.game.registry.get('playerName') || 'مجهول';
    this.submitted = false;
  }

  create() {
    const W = 800, H = 500;

    // Background
    this.add.rectangle(W / 2, H / 2, W, H, 0x0d1a0d);

    // Stars
    for (let i = 0; i < 50; i++) {
      const s = this.add.circle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, H),
        Phaser.Math.FloatBetween(0.5, 2), 0xffd700,
        Phaser.Math.FloatBetween(0.2, 0.8)
      );
      this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(600, 1500), yoyo: true, repeat: -1 });
    }

    this.add.text(W / 2, 60, '🌟 أتممت الرحلة! 🌟', {
      fontFamily: 'Tajawal', fontSize: '36px', fontStyle: 'bold', color: '#f0c040',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(W / 2, 110, 'لقد أضأت مكتبة الحكمة', {
      fontFamily: 'Tajawal', fontSize: '20px', color: '#a0e0a0'
    }).setOrigin(0.5);

    this.add.text(W / 2, 155, `${this.playerName} — التقوى: ${this.taqwa}`, {
      fontFamily: 'Tajawal', fontSize: '22px', fontStyle: 'bold', color: '#ffffff'
    }).setOrigin(0.5);

    // Submit button
    const submitBtn = this.add.text(W / 2, 210, 'سجّل نتيجتك', {
      fontFamily: 'Tajawal', fontSize: '18px', color: '#000',
      backgroundColor: '#f0c040', padding: { x: 20, y: 10 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    submitBtn.on('pointerdown', () => {
      if (this.submitted) return;
      this.submitted = true;
      submitBtn.setText('جارٍ الحفظ...').setAlpha(0.6);
      this._submitScore().then(() => {
        submitBtn.setText('✓ تم الحفظ').setBackgroundColor('#2ecc71');
        this._loadLeaderboard();
      }).catch(() => {
        submitBtn.setText('خطأ في الاتصال').setBackgroundColor('#e74c3c');
      });
    });

    // Leaderboard container
    this.lbContainer = this.add.container(W / 2, 260);

    // Restart
    this.add.text(W / 2, 460, 'العب مجدداً', {
      fontFamily: 'Tajawal', fontSize: '16px', color: '#a0c0ff',
      backgroundColor: '#1a2a4a', padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.game.registry.set('totalTaqwa', 0);
        this.game.registry.set('skyColor', 0x000000);
        this.scene.start('Level1Scene');
      });
  }

  async _submitScore() {
    const res = await fetch('/api/score', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: this.playerName, score: this.taqwa, taqwa: this.taqwa })
    });
    if (!res.ok) throw new Error('failed');
  }

  async _loadLeaderboard() {
    const data = await fetch('/api/leaderboard').then(r => r.json());
    this.lbContainer.removeAll(true);

    this.lbContainer.add(this.add.text(0, 0, 'فرسان الأخلاق', {
      fontFamily: 'Tajawal', fontSize: '18px', fontStyle: 'bold', color: '#f0c040'
    }).setOrigin(0.5));

    data.slice(0, 5).forEach((entry, i) => {
      const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
      const row = this.add.text(0, 30 + i * 28,
        `${medals[i]}  ${entry.name}  —  ${entry.taqwa} تقوى`, {
          fontFamily: 'Tajawal', fontSize: '15px', color: i === 0 ? '#f0c040' : '#ffffff'
        }).setOrigin(0.5);
      this.lbContainer.add(row);
    });
  }
}
