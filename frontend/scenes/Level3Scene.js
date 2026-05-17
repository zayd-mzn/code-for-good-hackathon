import BaseLevelScene from './BaseLevelScene.js';

// Level 3 — بر الوالدين
// CONSEQUENCES:
//   - If helped old man in L2 → he appears here briefly to thank you, gives +30 bonus
//   - If refused old man in L2 → you see him struggling alone (guilt moment)
// Own missions: Mother's bag + Father's question

export default class Level3Scene extends BaseLevelScene {
  constructor() { super('Level3Scene'); }

  create() {
    this.initLevel();
    this.nextScene = 'EndScene';
    this.spawnX = 80; this.spawnY = 690;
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
    this.makePlayer(80, 690);
    this.setupInput();
    this.setupHUD('المرحلة ٣ — بر الوالدين');

    // Spikes covering the entire ground — forces climbing
    for (let sx = 150; sx < 1900; sx += 80) {
      this.makeSpike(sx, 744, 64);
    }

    // ── CONSEQUENCE from Level 2 ─────────────────────────────────
    const helpedOldMan = this.game.registry.get('level2_helped_oldman');
    if (helpedOldMan === true) {
      // Old man appears at start, thanks you, gives bonus
      this.oldManReturn = this.makeNPC(180, 729, 0xe67e22);
      this.oldManReturn.dialogueConfig = {
        npcName: 'الشيخ الكبير', npcColor: 0xe67e22,
        opening: 'يا بني! أنت من ساعدني بالأمس. وجدت في مخطوطاتي حكمة أريد أن أهديك إياها: "من يسّر على معسر، يسّر الله عليه." خذ هذا.',
        choices: [
          { text: 'شكراً يا شيخ!', reply: 'بارك الله فيك. المعروف لا يضيع أبداً.', taqwa: 30, eventData: 'thanked' }
        ],
        eventName: 'oldManBonus'
      };
      this.events.on('oldManBonus', (choice) => {
        this.oldManReturn.done = true;
        this.addTaqwa(choice.taqwa);
        this.showMessage('المعروف يعود! +٣٠ تقوى');
      });
    } else if (helpedOldMan === false) {
      // Old man is here, struggling alone — guilt moment
      const gfx = this.add.graphics().setDepth(8);
      gfx.fillStyle(0xe67e22, 0.5); gfx.fillRect(160, 720, 28, 44);
      this.add.text(180, 700, '...أبحث وحدي', {
        fontFamily: 'Tajawal', fontSize: '11px', color: '#888',
        backgroundColor: '#00000066', padding: { x: 4, y: 2 }
      }).setOrigin(0.5).setDepth(9);
    }

    // ── Mother NPC ───────────────────────────────────────────────
    this.motherNPC = this.makeNPC(660, 409, 0xe91e8c);
    this.motherNPC.dialogueConfig = {
      npcName: 'الأم', npcColor: 0xe91e8c,
      opening: 'يا بني، تركت حقيبتي الثقيلة في منتصف الطريق. هل تحضرها لي؟',
      choices: [
        { text: 'بكل سرور يا أمي!', reply: 'بارك الله فيك! ستجدها في الأعلى.', taqwa: 0, eventData: 'accepted' },
        { text: 'أنا متعب يا أمي...', reply: '...حسناً يا بني. سأذهب بنفسي.', taqwa: 0, eventData: 'refused' }
      ],
      eventName: 'motherChoice'
    };
    this.motherNPC.returnDialogueConfig = {
      npcName: 'الأم', npcColor: 0xe91e8c,
      opening: 'أحضرتها! تعال هنا يا حبيبي.',
      choices: [
        { text: 'تفضلي يا أمي', reply: 'رضا الله في رضا الوالدين. أنت فخري يا بني.', taqwa: 120, eventData: 'delivered' }
      ],
      eventName: 'motherDone'
    };

    // ── Father NPC ───────────────────────────────────────────────
    this.fatherNPC = this.makeNPC(1200, 269, 0x3498db);
    this.fatherNPC.dialogueConfig = {
      npcName: 'الأب', npcColor: 0x3498db,
      opening: 'يا بني، أخبرني — ما الدعاء الذي تقوله عند الخروج من البيت؟',
      choices: [
        { text: 'بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله', reply: 'أحسنت! من قاله كُفي وحُفظ. بارك الله فيك.', taqwa: 120, eventData: 'correct' },
        { text: 'لا أعرف يا أبي، علّمني', reply: 'هو: بسم الله، توكلت على الله، ولا حول ولا قوة إلا بالله. احفظه يا بني.', taqwa: 60, eventData: 'learned' }
      ],
      eventName: 'fatherDone'
    };

    // ── Bag item ─────────────────────────────────────────────────
    this.bagItem = this.makeCollectible(900, 270, '👜');
    this.bagItem.setVisible(false);
    const bagZone = this.makeOverlapZone(900, 270, 36, 36);
    this.physics.add.overlap(this.player, bagZone, () => {
      if (!this.bagCollected && this.missionAActive) {
        this.bagCollected = true;
        this.bagItem.setVisible(false);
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

    // ── Door ─────────────────────────────────────────────────────
    this.door = this.add.rectangle(1920, 170, 36, 60, 0x8b4513).setDepth(10);
    this.doorPrompt = this.add.text(1920, 135, 'أكمل الرحلة ←', {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 6, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);

    this.npcs = [this.motherNPC, this.fatherNPC];
    if (this.oldManReturn) this.npcs.push(this.oldManReturn);

    // ── Events ───────────────────────────────────────────────────
    this.events.on('motherChoice', (choice) => {
      this.motherNPC.done = true;
      if (choice.eventData === 'accepted') {
        this.missionAActive = true;
        this.bagItem.setVisible(true);
        this.missionText.setText('🎯 أحضر الحقيبة لأمك').setVisible(true);
      } else {
        // Refused — mother goes alone. Guilt + less taqwa.
        this.missionADone = true;
        this.game.registry.set('level3_helped_mother', false);
        this.showMessage('أمك ذهبت وحدها...');
        this._checkComplete();
      }
    });

    this.events.on('motherDone', (choice) => {
      this.motherNPC.done = true;
      this.missionADone = true;
      this.addTaqwa(choice.taqwa);
      this.missionText.setVisible(false);
      this.game.registry.set('level3_helped_mother', true);
      this.showMessage('+١٢٠ تقوى! رضا الوالدين ✨');
      this._checkComplete();
    });

    this.events.on('fatherDone', (choice) => {
      this.fatherNPC.done = true;
      this.missionBDone = true;
      this.addTaqwa(choice.taqwa);
      if (choice.eventData === 'learned') {
        this.showMessage('تعلمت الدعاء! +٦٠ تقوى');
      } else {
        this.showMessage('+١٢٠ تقوى! ');
      }
      this._checkComplete();
    });
  }

  _checkComplete() {
    if (!this.missionADone || !this.missionBDone) return;
    this.tweenSky(this.bg, 0x4a90d9);
    this.showMessage('✨ السماء أشرقت ✨');
    this.door.setFillStyle(0xd4a017);
    this.doorOpen = true;
  }

  update() {
    if (this.levelComplete) return;
    this.handleMovement();
    this.checkNPCProximity(this.npcs);
    if (this.doorOpen) this.checkDoor(this.door, this.doorPrompt);
  }
}
