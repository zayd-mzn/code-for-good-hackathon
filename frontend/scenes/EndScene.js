export default class EndScene extends Phaser.Scene {
  constructor() { super('EndScene'); }

  init(data) {
    this.taqwa = data.taqwa || this.game.registry.get('totalTaqwa') || 0;
    this.playerName = data.playerName || this.game.registry.get('playerName') || 'مجهول';
    this.submitted = false;
  }

  create() {
    const W = 800, H = 500;
    this.add.rectangle(W / 2, H / 2, W, H, 0x0d1a0d);

    for (let i = 0; i < 50; i++) {
      const s = this.add.circle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, H),
        Phaser.Math.FloatBetween(0.5, 2), 0xffd700,
        Phaser.Math.FloatBetween(0.2, 0.8)
      );
      this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(600, 1500), yoyo: true, repeat: -1 });
    }

    this.add.text(W / 2, 40, '🌟 انتهت الرحلة 🌟', {
      fontFamily: 'Tajawal', fontSize: '32px', fontStyle: 'bold', color: '#f0c040',
      stroke: '#000', strokeThickness: 4
    }).setOrigin(0.5);

    this.add.text(W / 2, 80, `${this.playerName} — التقوى: ${this.taqwa}`, {
      fontFamily: 'Tajawal', fontSize: '20px', color: '#ffffff'
    }).setOrigin(0.5);

    // ── Choices reflection ────────────────────────────────────────
    const choices = this._buildReflection();
    let y = 120;
    this.add.text(W / 2, y, 'اختياراتك وأثرها:', {
      fontFamily: 'Tajawal', fontSize: '16px', fontStyle: 'bold', color: '#a0c0ff'
    }).setOrigin(0.5);
    y += 30;

    choices.forEach(line => {
      this.add.text(W / 2, y, line.text, {
        fontFamily: 'Tajawal', fontSize: '14px', color: line.color,
        wordWrap: { width: 600 }
      }).setOrigin(0.5);
      y += 26;
    });

    // ── Submit + Leaderboard ─────────────────────────────────────
    const submitBtn = this.add.text(W / 2, y + 20, 'سجّل نتيجتك', {
      fontFamily: 'Tajawal', fontSize: '16px', color: '#000',
      backgroundColor: '#f0c040', padding: { x: 20, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });

    submitBtn.on('pointerdown', () => {
      if (this.submitted) return;
      this.submitted = true;
      submitBtn.setText('جارٍ الحفظ...').setAlpha(0.6);
      this._submitScore().then(() => {
        submitBtn.setText('✓ تم').setBackgroundColor('#2ecc71');
        this._loadLeaderboard();
      }).catch(() => submitBtn.setText('خطأ').setBackgroundColor('#e74c3c'));
    });

    this.lbContainer = this.add.container(W / 2, y + 60);

    this.add.text(W / 2, H - 30, 'العب مجدداً — اختر بشكل مختلف', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#a0c0ff',
      backgroundColor: '#1a2a4a', padding: { x: 16, y: 8 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        this.game.registry.set('totalTaqwa', 0);
        this.game.registry.set('skyColor', 0x000000);
        this.game.registry.set('level1_choice', null);
        this.game.registry.set('level2_helped_oldman', null);
        this.game.registry.set('level3_helped_mother', null);
        this.scene.start('Level1Scene');
      });
  }

  _buildReflection() {
    const lines = [];
    const l1 = this.game.registry.get('level1_choice');
    if (l1 === 'kept') {
      lines.push({ text: '🪙 احتفظت بالقطعة الذهبية — التاجر أغلق دكانه بسببك', color: '#ff8888' });
    } else {
      lines.push({ text: '🪙 أعدت القطعة — التاجر ازدهر وكافأك لاحقاً', color: '#88ff88' });
    }

    const l2 = this.game.registry.get('level2_helped_oldman');
    if (l2 === true) {
      lines.push({ text: '📜 ساعدت الشيخ الكبير — عاد ليشكرك ويهديك حكمة', color: '#88ff88' });
    } else if (l2 === false) {
      lines.push({ text: '📜 تركت الشيخ وحده — رأيته يبحث وحيداً', color: '#ff8888' });
    }

    const l3 = this.game.registry.get('level3_helped_mother');
    if (l3 === true) {
      lines.push({ text: '👜 أحضرت الحقيبة لأمك — نلت رضاها', color: '#88ff88' });
    } else if (l3 === false) {
      lines.push({ text: '👜 تركت أمك تذهب وحدها...', color: '#ff8888' });
    }

    lines.push({ text: '', color: '#fff' });
    lines.push({ text: 'كل اختيار له أثر. العب مرة أخرى واختر بشكل مختلف!', color: '#f0c040' });
    return lines;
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
      fontFamily: 'Tajawal', fontSize: '16px', fontStyle: 'bold', color: '#f0c040'
    }).setOrigin(0.5));
    data.slice(0, 5).forEach((entry, i) => {
      const medals = ['🥇', '🥈', '🥉', '4.', '5.'];
      this.lbContainer.add(this.add.text(0, 26 + i * 24,
        `${medals[i]}  ${entry.name}  —  ${entry.taqwa} تقوى`, {
          fontFamily: 'Tajawal', fontSize: '14px', color: i === 0 ? '#f0c040' : '#ffffff'
        }).setOrigin(0.5));
    });
  }
}
