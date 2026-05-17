import BaseLevelScene from './BaseLevelScene.js';

// Level 2 — الأمانة (Trustworthiness)
// CONSEQUENCES from Level 1:
//   - Returned coin → Merchant is here, grateful, gives you a bonus quest + taqwa
//   - Kept coin → Merchant's shop is closed (couldn't pay rent). You see the impact.
//     An NPC comments: "the merchant had to close his shop..."
// Own missions still exist regardless.

export default class Level2Scene extends BaseLevelScene {
  constructor() { super('Level2Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'Level3Scene';
    this.spawnX = 80; this.spawnY = 400;
    this.scrollsCollected = 0;
    this.scrollsNeeded = 3;
    this.missionAActive = false;
    this.missionAReturned = false;

    const W = 2000, H = 500;
    this.cameras.main.setBounds(0, 0, W, H);
    this.physics.world.setBounds(0, 0, W, H);

    const skyColor = this.game.registry.get('skyColor') ?? 0x0a0a2a;
    this.bg = this.add.rectangle(W / 2, H / 2, W, H, skyColor).setScrollFactor(0).setDepth(0);
    for (let i = 0; i < 60; i++) {
      this.add.circle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, 300),
        Phaser.Math.FloatBetween(0.5, 1.5), 0xffffff, Phaser.Math.FloatBetween(0.1, 0.4)
      ).setScrollFactor(0.1).setDepth(1);
    }

    this.platforms = this.physics.add.staticGroup();
    this.makePlatform(0,    460, 2000, 40, 0x3a4728);
    this.makePlatform(150,  380, 140, 20);
    this.makePlatform(380,  320, 140, 20);
    this.makePlatform(600,  380, 140, 20);
    this.makePlatform(820,  300, 140, 20);
    this.makePlatform(1060, 360, 140, 20);
    this.makePlatform(1280, 280, 180, 20);
    this.makePlatform(1520, 360, 140, 20);
    this.makePlatform(1740, 300, 180, 20);
    this.makePlatform(1860, 420, 140, 20);

    this.makePlayer(80, 400);
    this.setupInput();
    this.setupHUD('المرحلة ٢ — الأمانة');

    this.makeSpike(700,  444, 64);
    this.makeSpike(1200, 444, 48);
    this.makeSpike(1700, 444, 80);

    // ── Read Level 1 consequence ─────────────────────────────────
    const level1Choice = this.game.registry.get('level1_choice') || 'returned';
    this.keptCoin = (level1Choice === 'kept');

    // ── Scrolls (always available) ───────────────────────────────
    this.scrollItems = [
      this.makeCollectible(460, 290, '📜'),
      this.makeCollectible(890, 270, '📜'),
      this.makeCollectible(1370, 250, '📜'),
    ];
    this.scrollItems.forEach(s => s.setVisible(false));
    this.scrollItems.forEach(s => {
      const zone = this.makeOverlapZone(s.x, s.y, 36, 36);
      this.physics.add.overlap(this.player, zone, () => {
        if (!s.collected && this.missionAActive) {
          s.collected = true;
          s.setVisible(false);
          this._onScrollCollected();
        }
      });
    });

    // ── NPC 1: Old man — scroll quest (always available) ─────────
    this.oldMan = this.makeNPC(200, 429, 0xe67e22);
    this.oldMan.dialogueConfig = {
      npcName: 'الشيخ الكبير', npcColor: 0xe67e22,
      opening: 'يا بني، أضعت مخطوطاتي الثلاث في هذه الأرجاء. هل ستساعدني في إيجادها؟',
      choices: [
        { text: 'بالطبع، سأبحث عنها وأعود إليك', reply: 'بارك الله فيك! ستجدها مبعثرة في الطريق.', taqwa: 0, eventData: 'accepted' },
        { text: 'أنا مشغول الآن', reply: '...حسناً. لعل أحداً آخر يساعدني.', taqwa: 0, eventData: 'refused' }
      ],
      eventName: 'oldManChoice'
    };
    this.oldMan.returnDialogueConfig = {
      npcName: 'الشيخ الكبير', npcColor: 0xe67e22,
      opening: 'هل وجدت مخطوطاتي؟',
      choices: [
        { text: 'نعم! جمعتها كلها لك', reply: 'جزاك الله خيراً! الأمانة في الوعد من أعظم الأخلاق.', taqwa: 80, eventData: 'returned' }
      ],
      eventName: 'scrollsReturned'
    };

    // ── CONSEQUENCE ZONE: Merchant area (x ~1520) ────────────────
    if (this.keptCoin) {
      // KEPT: Shop is closed. A sad sign. An NPC comments.
      this._drawClosedShop(1500, 460);
      this.sadNPC = this.makeNPC(1580, 429, 0x888888);
      this.sadNPC.dialogueConfig = {
        npcName: 'جار التاجر', npcColor: 0x888888,
        opening: 'هل سمعت؟ التاجر أغلق دكانه... أضاع قطعة ذهبية ولم يستطع دفع الإيجار. لو أن أحداً أعادها إليه...',
        choices: [
          { text: '...', reply: 'كل فعل له أثر يا بني. حتى لو لم نره فوراً.', taqwa: 0, eventData: 'heard' }
        ],
        eventName: 'consequenceHeard'
      };
      this.npcs = [this.oldMan, this.sadNPC];

      // Deduct the stolen taqwa silently — the "easy money" disappears
      this.events.on('consequenceHeard', () => {
        this.sadNPC.done = true;
        // The 50 taqwa you "gained" now feels hollow
        this.showMessage('أثر اختيارك وصل إلى هنا...');
        this.game.registry.set('level2_consequence', 'felt_guilt');
      });
    } else {
      // RETURNED: Merchant is here, thriving, remembers you!
      this.merchant = this.makeNPC(1590, 329, 0xe67e22);
      this.merchant.dialogueConfig = {
        npcName: 'التاجر الكريم', npcColor: 0xe67e22,
        opening: 'أنت الفتى الذي أعاد قطعتي! بفضلك استطعت إبقاء دكاني مفتوحاً. خذ هذا — هدية مني.',
        choices: [
          { text: 'شكراً لك!', reply: 'لا شكر على واجب. الأمانة تعود على صاحبها دائماً.', taqwa: 100, eventData: 'bonus' }
        ],
        eventName: 'merchantBonus'
      };
      this.npcs = [this.oldMan, this.merchant];

      this.events.on('merchantBonus', (choice) => {
        this.merchant.done = true;
        this.addTaqwa(choice.taqwa);
        this.showMessage('+١٠٠ تقوى! الأمانة تعود على صاحبها ✨');
      });
    }

    // ── Mission HUD ──────────────────────────────────────────────
    this.scrollText = this.add.text(14, 36, '', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#ffd700',
      backgroundColor: '#00000066', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(30).setVisible(false);

    // ── Door ─────────────────────────────────────────────────────
    this.drawLibrary(1860, 420);
    this.door = this.add.rectangle(1960, 390, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1960, 355, 'المرحلة التالية ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    this.doorOpen = false;

    // ── Events ───────────────────────────────────────────────────
    this.events.on('oldManChoice', (choice) => {
      this.oldMan.done = true;
      if (choice.eventData === 'accepted') {
        this.missionAActive = true;
        this.scrollItems.forEach(s => s.setVisible(true));
        this.scrollText.setText('🎯 اجمع المخطوطات: 0/3').setVisible(true);
        this.game.registry.set('level2_helped_oldman', true);
      } else {
        // Refused — quest gone. Consequence: less taqwa, old man remembers.
        this.game.registry.set('level2_helped_oldman', false);
        this.showMessage('تركت الشيخ وحده...');
        this._tryOpenDoor();
      }
    });

    this.events.on('scrollsReturned', (choice) => {
      this.oldMan.done = true;
      this.missionAReturned = true;
      this.addTaqwa(choice.taqwa);
      this.scrollText.setVisible(false);
      this.showMessage('+٨٠ تقوى! وفيت بوعدك ✨');
      this.tweenSky(this.bg, 0x1a3a6a);
      this._tryOpenDoor();
    });
  }

  _drawClosedShop(x, y) {
    const gfx = this.add.graphics().setDepth(8);
    // Boarded-up shop
    gfx.fillStyle(0x3a2a1a); gfx.fillRect(x, y - 80, 100, 80);
    gfx.fillStyle(0x1a1a1a, 0.8);
    // Boards
    gfx.fillRect(x + 5, y - 70, 90, 12);
    gfx.fillRect(x + 5, y - 45, 90, 12);
    gfx.fillRect(x + 5, y - 20, 90, 12);
    // Sign
    this.add.text(x + 50, y - 90, '🚫 مغلق', {
      fontFamily: 'Tajawal', fontSize: '12px', color: '#ff4444',
      backgroundColor: '#00000088', padding: { x: 4, y: 2 }
    }).setOrigin(0.5).setDepth(9);
  }

  _onScrollCollected() {
    this.scrollsCollected++;
    this.scrollText.setText(`🎯 اجمع المخطوطات: ${this.scrollsCollected}/3`);
    this.addTaqwa(10);
    this.showMessage('+١٠ تقوى 📜');

    if (this.scrollsCollected >= this.scrollsNeeded) {
      this.scrollText.setText('✅ عد إلى الشيخ الكبير!');
      this.showMessage('جمعت كل المخطوطات! عد إلى الشيخ 📜');
      this.oldMan.done = false;
      this.oldMan.dialogueConfig = this.oldMan.returnDialogueConfig;
    }
  }

  _tryOpenDoor() {
    this.doorOpen = true;
    this.door.setFillStyle(0xd4a017);
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();
    this.checkNPCProximity(this.npcs);
    if (this.doorOpen) this.checkDoor(this.door, this.doorPrompt);
  }
}
