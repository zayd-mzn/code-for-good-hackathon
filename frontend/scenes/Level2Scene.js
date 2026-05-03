import BaseLevelScene from './BaseLevelScene.js';

// Level 2 — الأمانة (Trustworthiness)
// Mission A: Old man asks you to find 3 scrolls → collect all → return to him → +50 تقوى
//            Each scroll collected = +10 تقوى (30 total from scrolls)
// Mission B: Merchant asks what to do with found gold → correct answer → +50 تقوى

export default class Level2Scene extends BaseLevelScene {
  constructor() { super('Level2Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'Level3Scene';
    this.spawnX = 80; this.spawnY = 416;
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

    this.movingPlatforms = this.physics.add.group();
    this.makePlayer(80, 416);
    this.setupInput();
    this.setupHUD('المرحلة ٢ — الأمانة');

    this.makeSpike(700,  444, 64);
    this.makeSpike(1200, 444, 48);
    this.makeSpike(1700, 444, 80);

    // ── Scrolls (hidden until mission accepted) ──────────────────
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

    // ── NPC 1: Old man (start, on ground) → center y = 438 ───────
    this.oldMan = this.makeNPC(200, 438, 0xe67e22);
    this.oldMan.state = 'initial';
    this.oldMan.dialogueConfig = {
      npcName: 'الشيخ الكبير', npcColor: 0xe67e22,
      opening: 'يا بني، أضعت مخطوطاتي الثلاث في هذه الأرجاء. هل ستساعدني في إيجادها؟',
      choices: [
        { text: 'بالطبع، سأبحث عنها وأعود إليك', correct: true },
        { text: 'أنا مشغول، ابحث بنفسك', correct: false }
      ],
      correctReply: 'بارك الله فيك! ستجدها مبعثرة في الطريق. أعد إليّ حين تجمعها.',
      wrongReply: 'مساعدة الكبير واجب. حاول مرة أخرى.',
      taqwaGain: 0,
      eventName: 'missionAAccepted'
    };

    // Return dialogue (after all scrolls collected)
    this.oldMan.returnDialogueConfig = {
      npcName: 'الشيخ الكبير', npcColor: 0xe67e22,
      opening: 'هل وجدت مخطوطاتي الثلاث؟',
      choices: [
        { text: 'نعم، هذه هي! جمعتها كلها لك', correct: true },
        { text: 'وجدت بعضها فقط', correct: false }
      ],
      correctReply: 'جزاك الله خيراً! الأمانة في الوعد من أعظم الأخلاق. +٥٠ تقوى',
      wrongReply: 'أكمل البحث وعد إليّ حين تجمعها كلها.',
      taqwaGain: 50,
      eventName: 'missionAComplete'
    };

    // ── NPC 2: Merchant (far end, on platform top=360) → center y = 338
    this.merchant = this.makeNPC(1590, 338, 0x9b59b6);
    this.merchant.dialogueConfig = {
      npcName: 'التاجر الأمين', npcColor: 0x9b59b6,
      opening: 'وجدت كيساً من الذهب ليس لي. ماذا أفعل به؟',
      choices: [
        { text: 'أعلن عنه في السوق وانتظر صاحبه', correct: true },
        { text: 'احتفظ به، فالواجد أحق به', correct: false }
      ],
      correctReply: 'أحسنت! ردّ الأمانة إلى أهلها شرف عظيم. +٥٠ تقوى',
      wrongReply: 'الأمانة أمانة. لا يحل أخذ ما ليس لك. حاول مرة أخرى.',
      taqwaGain: 50,
      eventName: 'missionBComplete'
    };

    this.npcs = [this.oldMan, this.merchant];

    // ── Mission HUD ──────────────────────────────────────────────
    this.scrollText = this.add.text(14, 36, '', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#ffd700',
      backgroundColor: '#00000066', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(30).setVisible(false);

    // ── Door on platform top=420 → center y = 390 ────────────────
    this.drawLibrary(1860, 420);
    this.door = this.add.rectangle(1960, 390, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1960, 355, 'المرحلة التالية ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    // ── Events ───────────────────────────────────────────────────
    this.events.on('missionAAccepted', () => {
      this.oldMan.done = true;          // disable initial dialogue
      this.missionAActive = true;
      this.scrollItems.forEach(s => s.setVisible(true));
      this.scrollText.setText('🎯 اجمع المخطوطات: 0/3').setVisible(true);
    });

    this.events.on('missionAComplete', (gain) => {
      this.oldMan.done = true;
      this.missionAReturned = true;
      this.addTaqwa(gain);
      this.scrollText.setVisible(false);
      this._checkAllDone();
    });

    this.events.on('missionBComplete', (gain) => {
      this.merchant.done = true;
      this.addTaqwa(gain);
      this._checkAllDone();
    });
  }

  _onScrollCollected() {
    this.scrollsCollected++;
    this.scrollText.setText(`🎯 اجمع المخطوطات: ${this.scrollsCollected}/3`);
    this.addTaqwa(10);
    const flash = this.add.text(400, 200, '+١٠ تقوى 📜', {
      fontFamily: 'Tajawal', fontSize: '20px', color: '#aaffaa',
      stroke: '#000', strokeThickness: 3
    }).setScrollFactor(0).setDepth(50).setOrigin(0.5);
    this.tweens.add({ targets: flash, y: 160, alpha: 0, duration: 1200,
      onComplete: () => flash.destroy() });

    if (this.scrollsCollected >= this.scrollsNeeded) {
      this.scrollText.setText('✅ عد إلى الشيخ الكبير!');
      this.showMessage('جمعت كل المخطوطات! عد إلى الشيخ الكبير 📜');
      // Switch old man to return dialogue
      this.oldMan.done = false;
      this.oldMan.dialogueConfig = this.oldMan.returnDialogueConfig;
    }
  }

  _checkAllDone() {
    if (this.missionAReturned && this.merchant.done) {
      this.tweenSky(this.bg, 0x1a3a6a);
      this.showMessage('✨ الأمانة تاج ✨');
      this.door.setFillStyle(0xd4a017);
    }
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();
    this.checkNPCProximity(this.npcs);
    if (this.missionAReturned && this.merchant.done) this.checkDoor(this.door, this.doorPrompt);
  }
}
