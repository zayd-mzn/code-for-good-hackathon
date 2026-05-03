import BaseLevelScene from './BaseLevelScene.js';

// Level 3 — بر الوالدين
// Mission A: Mother asks you to fetch her bag → collect bag → return to mother → +120 تقوى
// Mission B: Father asks why you were late → honest answer → +120 تقوى

export default class Level3Scene extends BaseLevelScene {
  constructor() { super('Level3Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'EndScene';
    this.spawnX = 80; this.spawnY = 700;
    this.bagCollected = false;
    this.missionAActive = false;
    this.missionADone = false;
    this.missionBDone = false;

    const W = 2000, H = 800;
    this.cameras.main.setBounds(0, 0, W, H);
    this.physics.world.setBounds(0, 0, W, H);

    const skyColor = this.game.registry.get('skyColor') ?? 0x1a3a6a;
    this.bg = this.add.rectangle(W / 2, H / 2, W, H, skyColor).setScrollFactor(0).setDepth(0);

    for (let i = 0; i < 40; i++) {
      this.add.circle(
        Phaser.Math.Between(0, W), Phaser.Math.Between(0, H),
        Phaser.Math.FloatBetween(0.5, 2), 0xcc88ff, Phaser.Math.FloatBetween(0.1, 0.4)
      ).setScrollFactor(0.15).setDepth(1);
    }

    this.platforms = this.physics.add.staticGroup();
    this.makePlatform(0,    760, 2000, 40, 0x3a2848);
    this.makePlatform(100,  600, 160, 20, 0x5a3868);
    this.makePlatform(280,  440, 160, 20, 0x5a3868);
    this.makePlatform(460,  600, 160, 20, 0x5a3868);
    this.makePlatform(640,  440, 160, 20, 0x5a3868);
    this.makePlatform(820,  300, 160, 20, 0x6a4878);
    this.makePlatform(1000, 160, 160, 20, 0x6a4878);
    this.makePlatform(1180, 300, 160, 20, 0x6a4878);
    this.makePlatform(1360, 160, 160, 20, 0x6a4878);
    this.makePlatform(1540, 200, 180, 20, 0x7a5888);
    this.makePlatform(1740, 200, 220, 20, 0x8a6898);

    this.drawLibrary(1760, 200);

    // No overlay — sky IS the bg color
    this.makePlayer(80, 700);
    this.setupInput();
    this.setupHUD('المرحلة ٣ — بر الوالدين');

    this.makeSpike(200,  744, 64);
    this.makeSpike(550,  744, 48);
    this.makeSpike(750,  744, 64);
    this.makeSpike(1100, 744, 80);
    this.makeSpike(1500, 744, 48);

    this.movingPlatforms = this.physics.add.group();
    this._addMovingPlatform(1470, 240, 120, 20, 0x8a6898, 'x', 1380, 1540, 70);
    this.physics.add.collider(this.player, this.movingPlatforms);

    // ── NPC 1: Mother — platform top=440 → center y = 418 ────────
    this.motherNPC = this.makeNPC(660, 418, 0xe91e8c);
    this.motherNPC.dialogueConfig = {
      npcName: 'الأم الحنون', npcColor: 0xe91e8c,
      opening: 'يا بني، تركت حقيبتي الثقيلة في منتصف الطريق ولا أستطيع الوصول إليها. هل تحضرها لي؟',
      choices: [
        { text: 'بكل سرور يا أمي، سأحضرها لك الآن', correct: true },
        { text: 'أنا مشغول الآن، ربما لاحقاً', correct: false }
      ],
      correctReply: 'بارك الله فيك! ستجد الحقيبة في منتصف الطريق. أعد إليّ بها.',
      wrongReply: 'الجنة تحت أقدام الأمهات. لا تؤخر برّها. حاول مرة أخرى.',
      taqwaGain: 0,
      eventName: 'npc3_missionAccepted'
    };
    this.motherNPC.returnDialogueConfig = {
      npcName: 'الأم الحنون', npcColor: 0xe91e8c,
      opening: 'هل أحضرت الحقيبة يا بني؟',
      choices: [
        { text: 'نعم يا أمي، هذه هي!', correct: true },
        { text: 'لم أجدها بعد', correct: false }
      ],
      correctReply: 'رضا الله في رضا الوالدين. جزاك الله خيراً! +١٢٠ تقوى',
      wrongReply: 'الحقيبة في منتصف الطريق. ابحث جيداً.',
      taqwaGain: 120,
      eventName: 'npc3_missionComplete'
    };

    // ── NPC 2: Father — platform top=300 → center y = 278 ────────
    this.fatherNPC = this.makeNPC(1200, 278, 0x3498db);
    this.fatherNPC.dialogueConfig = {
      npcName: 'الأب الحكيم', npcColor: 0x3498db,
      opening: 'يا بني، قبل أن تكمل طريقك، علّمني دعاءً يحفظنا جميعاً. ما الدعاء الذي تقوله عند الخروج من البيت؟',
      choices: [
        { text: 'بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله', correct: true },
        { text: 'الحمد لله رب العالمين', correct: false }
      ],
      correctReply: 'أحسنت يا بني! هذا دعاء الخروج. من قاله كُفي وحُفظ. بارك الله فيك. +١٢٠ تقوى',
      wrongReply: 'الحمد لله دعاء عظيم، لكن دعاء الخروج من البيت له لفظ خاص. حاول مرة أخرى.',
      taqwaGain: 120,
      eventName: 'npc3_2Done'
    };

    this.npcs = [this.motherNPC, this.fatherNPC];

    // ── Bag item — platform top=300 at x=820 → float at y=270 ────
    this.bagItem = this.makeCollectible(900, 270, '👜');
    this.bagItem.setVisible(false);
    const bagZone = this.makeOverlapZone(900, 270, 36, 36);
    this.physics.add.overlap(this.player, bagZone, () => {
      if (!this.bagCollected && this.missionAActive) {
        this.bagCollected = true;
        this.bagItem.setVisible(false);
        this.missionText.setText('✅ عد إلى الأم!');
        this.showMessage('التقطت الحقيبة! عد إلى أمك 👜');
        this.motherNPC.done = false;
        this.motherNPC.dialogueConfig = this.motherNPC.returnDialogueConfig;
      }
    });

    // ── Mission HUD ──────────────────────────────────────────────
    this.missionText = this.add.text(400, 40, '', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#ffd700',
      backgroundColor: '#00000066', padding: { x: 8, y: 4 }
    }).setScrollFactor(0).setDepth(30).setOrigin(0.5, 0).setVisible(false);

    // ── Door on final platform top=80 → center y = 50 ────────────
    this.door = this.add.rectangle(1920, 170, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1920, 135, 'أكمل الرحلة ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    // ── Events ───────────────────────────────────────────────────
    this.events.on('npc3_missionAccepted', () => {
      this.motherNPC.done = true;
      this.missionAActive = true;
      this.bagItem.setVisible(true);
      this.missionText.setText('🎯 المهمة: أحضر الحقيبة لأمك').setVisible(true);
    });

    this.events.on('npc3_missionComplete', (gain) => {
      this.motherNPC.done = true;
      this.missionADone = true;
      this.addTaqwa(gain);
      this.missionText.setVisible(false);
      this._checkComplete();
    });

    this.events.on('npc3_2Done', (gain) => {
      this.fatherNPC.done = true;
      this.missionBDone = true;
      this.addTaqwa(gain);
      this._checkComplete();
    });
  }

  _checkComplete() {
    if (!this.missionADone || !this.missionBDone) return;
    this.tweenSky(this.bg, 0x4a90d9);
    this.showMessage('✨ السماء أشرقت بالخير ✨');
    this.door.setFillStyle(0xd4a017);
  }

  _addMovingPlatform(x, y, w, h, color, axis, min, max, speed) {
    const key = 'mp3_' + x + '_' + y;
    if (!this.textures.exists(key)) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(color); g.fillRect(0, 0, w, h);
      g.fillStyle(0xffffff, 0.2); g.fillRect(0, 0, w, 4);
      g.generateTexture(key, w, h); g.destroy();
    }
    const plat = this.physics.add.image(x, y, key).setImmovable(true).setDepth(7);
    plat.body.allowGravity = false;
    plat.setVelocity(axis === 'x' ? speed : 0, axis === 'y' ? speed : 0);
    plat._axis = axis; plat._min = min; plat._max = max;
    this.movingPlatforms.add(plat);
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();
    this.checkNPCProximity(this.npcs);

    this.movingPlatforms.getChildren().forEach(p => {
      if (p._axis === 'x') {
        if (p.x <= p._min) p.setVelocityX(Math.abs(p.body.velocity.x));
        if (p.x >= p._max) p.setVelocityX(-Math.abs(p.body.velocity.x));
      } else {
        if (p.y <= p._min) p.setVelocityY(Math.abs(p.body.velocity.y));
        if (p.y >= p._max) p.setVelocityY(-Math.abs(p.body.velocity.y));
      }
    });

    if (this.missionADone && this.missionBDone) this.checkDoor(this.door, this.doorPrompt);
  }
}
