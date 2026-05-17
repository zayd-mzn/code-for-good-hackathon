import BaseLevelScene from './BaseLevelScene.js';

// Level 1 — الصدق (Honesty)
// The child finds a gold coin. They can return it to the merchant or keep it.
// BOTH choices progress the game. Consequences appear in Level 2.

export default class Level1Scene extends BaseLevelScene {
  constructor() { super('Level1Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'Level2Scene';
    this.spawnX = 80; this.spawnY = 400;
    this.missionActive = false;
    this.coinCollected = false;

    const W = 1600, H = 500;
    this.cameras.main.setBounds(0, 0, W, H);
    this.physics.world.setBounds(0, 0, W, H);

    const skyColor = this.game.registry.get('skyColor') ?? 0x000000;
    this.bg = this.add.rectangle(W / 2, H / 2, W, H, skyColor).setScrollFactor(0).setDepth(0);
    for (let i = 0; i < 80; i++) {
      this.add.circle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, 300),
        Phaser.Math.FloatBetween(0.5, 1.5), 0xffffff, Phaser.Math.FloatBetween(0.3, 0.9)
      ).setScrollFactor(0.1).setDepth(1);
    }

    this.platforms = this.physics.add.staticGroup();
    this.makePlatform(0,    460, 1600, 40, 0x4a3728);
    this.makePlatform(200,  360, 160,  20);
    this.makePlatform(450,  300, 160,  20);
    this.makePlatform(700,  360, 160,  20);
    this.makePlatform(950,  280, 200,  20);
    this.makePlatform(1200, 360, 160,  20);
    this.makePlatform(1380, 420, 200,  20);

    this.drawLibrary(1390, 420);
    this.makePlayer(80, 400);
    this.setupInput();
    this.setupHUD('المرحلة ١ — الصدق');

    // ── Sheikh (gives context, sends you on your way) ────────────
    this.sheikh = this.makeNPC(300, 429, 0x2ecc71);
    this.sheikh.dialogueConfig = {
      npcName: 'الشيخ عبد الله', npcColor: 0x2ecc71,
      opening: 'السلام عليكم يا فتى! سمعت أن التاجر في آخر الطريق أضاع قطعة ذهبية. إن وجدتها، فالأمر يعود إليك...',
      choices: [
        { text: 'سأبحث عنها', reply: 'وفقك الله. ستجدها في الطريق.', taqwa: 0, eventData: 'accepted' }
      ],
      eventName: 'sheikhDone'
    };

    // ── Gold coin (mid-level) ────────────────────────────────────
    this.coinItem = this.makeCollectible(600, 270, '🪙');
    this.coinItem.setVisible(false);
    this.coinZone = this.makeOverlapZone(600, 270, 36, 36);
    this.physics.add.overlap(this.player, this.coinZone, () => {
      if (!this.coinCollected && this.missionActive) {
        this.coinCollected = true;
        this.coinItem.setVisible(false);
        this.showMessage('وجدت القطعة الذهبية! 🪙');
        this.missionText.setText('🪙 ماذا ستفعل بها؟ تحدث مع التاجر... أو لا تفعل').setVisible(true);
      }
    });

    // ── Merchant (end of level) — the REAL choice happens here ───
    this.merchant = this.makeNPC(1480, 389, 0xe67e22);
    this.merchant.dialogueConfig = {
      npcName: 'التاجر', npcColor: 0xe67e22,
      opening: 'أهلاً يا فتى... أضعت قطعة ذهبية اليوم. هل رأيتها بالصدفة؟',
      choices: [
        {
          text: 'نعم، هذه هي. وجدتها وأحضرتها لك.',
          reply: 'جزاك الله خيراً يا بني! أنت أمين. لن أنسى هذا المعروف أبداً.',
          taqwa: 0,
          eventData: 'returned'
        },
        {
          text: 'لا، لم أرَ شيئاً... (تحتفظ بها)',
          reply: 'حسناً... الله يعوضني. شكراً لك على أي حال.',
          taqwa: 50,
          eventData: 'kept'
        }
      ],
      eventName: 'coinChoice'
    };

    // ── Door (always accessible after coin choice) ───────────────
    this.door = this.add.rectangle(1560, 390, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1560, 355, 'المرحلة التالية ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this.missionText = this.add.text(400, 40, '', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#ffd700',
      backgroundColor: '#00000066', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(30).setOrigin(0.5, 0).setVisible(false);

    this.npcs = [this.sheikh, this.merchant];
    this.choiceMade = false;

    // ── Events ───────────────────────────────────────────────────
    this.events.on('sheikhDone', () => {
      this.sheikh.done = true;
      this.missionActive = true;
      this.coinItem.setVisible(true);
      this.missionText.setText('🎯 ابحث عن القطعة الذهبية في الطريق').setVisible(true);
    });

    this.events.on('coinChoice', (choice) => {
      this.merchant.done = true;
      this.choiceMade = true;

      // Store the decision for future levels
      this.game.registry.set('level1_choice', choice.eventData);

      if (choice.eventData === 'kept') {
        // Immediate reward — feels good now
        this.addTaqwa(50);
        this.showMessage('+٥٠ تقوى 🪙');
        this.missionText.setText('احتفظت بالقطعة...').setVisible(true);
      } else {
        // No immediate reward — feels like sacrifice
        this.showMessage('أعدت القطعة لصاحبها');
        this.missionText.setText('لم تحصل على شيء... لكنك فعلت الصواب').setVisible(true);
        this.tweenSky(this.bg, 0x0a0a2a);
      }

      this.door.setFillStyle(0xd4a017);
    });
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();

    if (!this.sheikh.done) {
      this.checkNPCProximity([this.sheikh]);
    }

    // Merchant only talkable after coin collected
    if (this.coinCollected && !this.merchant.done) {
      this.checkNPCProximity([this.merchant]);
    }

    if (this.choiceMade) this.checkDoor(this.door, this.doorPrompt);
  }
}
