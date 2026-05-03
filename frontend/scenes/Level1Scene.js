import BaseLevelScene from './BaseLevelScene.js';

// Level 1 — الصدق (Honesty)
// Mission: Sheikh tells you someone lost gold coins → find the Merchant → return coin → +100 تقوى
// Points only awarded on mission completion, not on initial dialogue choice

export default class Level1Scene extends BaseLevelScene {
  constructor() { super('Level1Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'Level2Scene';
    this.spawnX = 80; this.spawnY = 416;
    this.missionActive = false;   // sent on mission
    this.coinCollected = false;   // picked up the coin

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
    this.makePlayer(80, 416);
    this.setupInput();
    this.setupHUD('المرحلة ١ — الصدق');

    // ── NPC 1: Sheikh (start of level, on ground) ────────────────
    // center y = 460 - 22 = 438
    this.sheikh = this.makeNPC(300, 438, 0x2ecc71);
    this.sheikh.dialogueConfig = {
      npcName: 'الشيخ عبد الله', npcColor: 0x2ecc71,
      opening: 'السلام عليكم يا فتى! وجدت هذه القطعة الذهبية على الأرض. أعتقد أن التاجر في آخر الطريق هو صاحبها. هل ستوصلها إليه؟',
      choices: [
        { text: 'نعم، سأوصلها إليه فوراً', correct: true },
        { text: 'لا وقت لديّ الآن', correct: false }
      ],
      correctReply: 'بارك الله فيك! ستجد القطعة الذهبية في طريقك. أوصلها للتاجر.',
      wrongReply: 'الصدق والأمانة لا تنتظران. حاول مرة أخرى.',
      taqwaGain: 0,          // no points yet — mission not done
      eventName: 'missionAccepted'
    };

    // ── Gold coin item (mid-level, on platform top=300) ──────────
    // visible only after mission accepted
    this.coinItem = this.makeCollectible(600, 270, '🪙');
    this.coinItem.setVisible(false);
    this.coinZone = this.makeOverlapZone(600, 270, 36, 36);
    this.physics.add.overlap(this.player, this.coinZone, () => {
      if (!this.coinCollected && this.missionActive) {
        this.coinCollected = true;
        this.coinItem.setVisible(false);
        this.showMessage('التقطت القطعة الذهبية! أوصلها للتاجر 🪙');
      }
    });

    // ── NPC 2: Merchant (end of level, on platform top=420) ──────
    // center y = 420 - 22 = 398
    this.merchant = this.makeNPC(1480, 398, 0xe67e22);
    this.merchant.dialogueConfig = {
      npcName: 'التاجر الكريم', npcColor: 0xe67e22,
      opening: 'أهلاً يا فتى، هل رأيت قطعتي الذهبية؟ أضعتها في الطريق...',
      choices: [
        { text: 'نعم! هذه هي، وجدتها وأحضرتها لك', correct: true },
        { text: 'لا، لم أرَ شيئاً', correct: false }
      ],
      correctReply: 'ما شاء الله! الصدق والأمانة نور. جزاك الله خيراً يا بني! +١٠٠ تقوى',
      wrongReply: 'الصدق أمانة يا بني. حاول مرة أخرى.',
      taqwaGain: 100,
      eventName: 'missionComplete'
    };
    // Merchant only talkable after coin collected
    this.merchant._requiresCoin = true;

    this.npcs = [this.sheikh, this.merchant];

    // ── Door on platform top=420 → center y = 390 ────────────────
    this.door = this.add.rectangle(1560, 390, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1560, 355, 'المرحلة التالية ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    // ── Mission HUD hint ─────────────────────────────────────────
    this.missionText = this.add.text(400, 40, '', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#ffd700',
      backgroundColor: '#00000066', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(30).setOrigin(0.5, 0).setVisible(false);

    // ── Events ───────────────────────────────────────────────────
    this.events.on('missionAccepted', () => {
      this.sheikh.done = true;
      this.missionActive = true;
      this.coinItem.setVisible(true);
      this.missionText.setText('🎯 المهمة: التقط القطعة الذهبية وأوصلها للتاجر').setVisible(true);
    });

    this.events.on('missionComplete', (gain) => {
      this.merchant.done = true;
      this.addTaqwa(gain);
      this.missionText.setVisible(false);
      this.tweenSky(this.bg, 0x0a0a2a);
      this.showMessage('✨ الصدق نور ✨');
      this.door.setFillStyle(0xd4a017);
    });
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();

    // Sheikh: only if mission not yet accepted
    if (!this.sheikh.done) this.checkNPCProximity([this.sheikh]);

    // Merchant: only if coin collected
    if (this.coinCollected && !this.merchant.done) {
      this.checkNPCProximity([this.merchant]);
    } else if (!this.coinCollected && !this.merchant.done) {
      // Show "collect coin first" hint if near merchant without coin
      const dist = Phaser.Math.Distance.Between(
        this.player.x, this.player.y, this.merchant.npc.x, this.merchant.npc.y
      );
      if (dist < 80 && this.missionActive) {
        this.merchant.prompt.setText('التقط القطعة الذهبية أولاً!').setVisible(true);
      } else {
        this.merchant.prompt.setVisible(false);
      }
    }

    if (this.merchant.done) this.checkDoor(this.door, this.doorPrompt);
  }
}
