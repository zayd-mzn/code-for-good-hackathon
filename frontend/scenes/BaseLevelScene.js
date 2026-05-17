// Shared base for all level scenes
export default class BaseLevelScene extends Phaser.Scene {
  initLevel() {
    this.taqwa = this.game.registry.get('totalTaqwa') || 0;
    this.levelComplete = false;
    this.pendingDialogues = 0; // how many NPCs must be talked to
    this.completedDialogues = 0;
  }

  // ── Shared helpers ──────────────────────────────────────────────

  makePlatform(x, y, w, h, color = 0x5a4738) {
    const gfx = this.add.graphics().setDepth(7);
    gfx.fillStyle(color);
    gfx.fillRect(x, y, w, h);
    gfx.fillStyle(0xffffff, 0.15);
    gfx.fillRect(x, y, w, 4);
    const rect = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false);
    this.physics.add.existing(rect, true);
    this.platforms.add(rect);
  }

  makePlayer(x, y) {
    if (!this.anims.exists('walk')) {
      this.anims.create({ key: 'walk', frames: this.anims.generateFrameNumbers('player', { start: 0, end: 4 }), frameRate: 10, repeat: -1 });
      this.anims.create({ key: 'idle', frames: [{ key: 'player', frame: 0 }], frameRate: 1 });
    }
    this.player = this.physics.add.sprite(x, y, 'player')
      .setCollideWorldBounds(true).setDepth(15).setScale(1);
    this.player.body.setSize(40, 58).setOffset(12, 6);
    this.physics.add.collider(this.player, this.platforms);
    this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  }

  makeNPC(x, y, color = 0x2ecc71) {
    const key = 'npc_' + color.toString(16);
    if (!this.textures.exists(key)) {
      const g = this.make.graphics({ add: false });
      g.fillStyle(color);    g.fillRect(0, 0, 40, 62);
      g.fillStyle(0xf5cba7); g.fillRect(8, 4, 24, 22);
      g.fillStyle(0xffffff); g.fillRect(6, 28, 28, 34);
      g.generateTexture(key, 40, 62); g.destroy();
    }
    const npc = this.physics.add.staticSprite(x, y, key).setDepth(10);
    const prompt = this.add.text(x, y - 60, 'اضغط [E] للحديث', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#f0c040',
      backgroundColor: '#00000088', padding: { x: 5, y: 3 }
    }).setOrigin(0.5).setDepth(20).setVisible(false);
    return { npc, prompt, done: false };
  }

  makeSpike(x, y, w = 32) {
    const gfx = this.add.graphics().setDepth(7);
    gfx.fillStyle(0xcc2222);
    const count = Math.floor(w / 16);
    for (let i = 0; i < count; i++) {
      gfx.fillTriangle(x + i * 16, y + 16, x + i * 16 + 8, y, x + i * 16 + 16, y + 16);
    }
    const rect = this.add.rectangle(x + w / 2, y + 8, w, 16).setVisible(false);
    this.physics.add.existing(rect, true);
    this.physics.add.overlap(this.player, rect, () => this._hitSpike());
  }

  _hitSpike() {
    if (this.spikeHit) return;
    this.spikeHit = true;
    this.cameras.main.shake(300, 0.015);
    this.player.setTint(0xff0000);
    this.time.delayedCall(400, () => {
      this.player.clearTint().setPosition(this.spawnX, this.spawnY);
      this.spikeHit = false;
    });
  }

  makeOverlapZone(x, y, w, h) {
    const zone = this.add.zone(x, y, w, h);
    this.physics.add.existing(zone);
    zone.body.allowGravity = false;
    return zone;
  }

  makeCollectible(x, y, label = '📜') {
    const txt = this.add.text(x, y, label, { fontSize: '22px' })
      .setOrigin(0.5).setDepth(15);
    this.tweens.add({ targets: txt, y: y - 8, duration: 800, yoyo: true, repeat: -1 });
    return txt;
  }

  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
  }

  setupHUD(levelLabel) {
    this.taqwaText = this.add.text(780, 14, 'التقوى: 0', {
      fontFamily: 'Tajawal', fontSize: '18px', fontStyle: 'bold',
      color: '#f0c040', stroke: '#000', strokeThickness: 3
    }).setScrollFactor(0).setDepth(30).setOrigin(1, 0);

    this.add.text(400, 14, levelLabel, {
      fontFamily: 'Tajawal', fontSize: '14px', color: '#a0c0ff'
    }).setScrollFactor(0).setDepth(30).setOrigin(0.5, 0);

    this.add.text(14, 14, '← → للتحرك  مسافة للقفز  E للحديث', {
      fontFamily: 'Tajawal', fontSize: '11px', color: '#888'
    }).setScrollFactor(0).setDepth(30);
  }

  addTaqwa(amount) {
    this.taqwa += amount;
    this.taqwaText.setText('التقوى: ' + this.taqwa);
  }

  tweenSky(bg, toColor) {
    this.game.registry.set('skyColor', toColor);
    const from = Phaser.Display.Color.IntegerToColor(bg.fillColor);
    const to   = Phaser.Display.Color.IntegerToColor(toColor);
    this.tweens.addCounter({
      from: 0, to: 100, duration: 2000, ease: 'Power2',
      onUpdate: (tween) => {
        const t = tween.getValue() / 100;
        const r = Math.round(from.red   + (to.red   - from.red)   * t);
        const g = Math.round(from.green + (to.green - from.green) * t);
        const b = Math.round(from.blue  + (to.blue  - from.blue)  * t);
        bg.setFillStyle(Phaser.Display.Color.GetColor(r, g, b));
      }
    });
  }

  showMessage(msg) {
    const txt = this.add.text(400, 200, msg, {
      fontFamily: 'Tajawal', fontSize: '26px', fontStyle: 'bold',
      color: '#f0c040', stroke: '#000', strokeThickness: 4
    }).setScrollFactor(0).setDepth(50).setOrigin(0.5);
    this.tweens.add({ targets: txt, y: 150, alpha: 0, duration: 2000, delay: 400,
      onComplete: () => txt.destroy() });
  }

  brightenWorld(overlay, bg, bgColor, message) {
    this.tweens.add({
      targets: overlay, alpha: 0, duration: 1500, ease: 'Power2',
      onComplete: () => bg && bg.setFillStyle(bgColor)
    });
    const txt = this.add.text(400, 200, message, {
      fontFamily: 'Tajawal', fontSize: '26px', fontStyle: 'bold',
      color: '#f0c040', stroke: '#000', strokeThickness: 4
    }).setScrollFactor(0).setDepth(50).setOrigin(0.5);
    this.tweens.add({ targets: txt, y: 150, alpha: 0, duration: 2000, delay: 400,
      onComplete: () => txt.destroy() });
  }

  drawLibrary(x, y) {
    const gfx = this.add.graphics().setDepth(8);
    gfx.fillStyle(0x2c3e6b); gfx.fillRect(x, y - 120, 180, 120);
    gfx.fillStyle(0x1a2a4a); gfx.fillTriangle(x - 10, y - 120, x + 90, y - 180, x + 190, y - 120);
    gfx.fillStyle(0xf0c040, 0.6);
    gfx.fillRect(x + 20, y - 100, 30, 40); gfx.fillRect(x + 130, y - 100, 30, 40);
    gfx.fillStyle(0xf0c040); gfx.fillCircle(x + 90, y - 195, 12);
    gfx.fillStyle(0x1a2a4a); gfx.fillCircle(x + 96, y - 198, 9);
    this.add.text(x + 90, y - 140, 'مكتبة الحكمة', {
      fontFamily: 'Tajawal', fontSize: '13px', color: '#f0c040'
    }).setOrigin(0.5).setDepth(9);
  }

  launchDialogue(npcEntry, config) {
    npcEntry.prompt.setVisible(false);
    this.scene.launch('DialogueScene', { gameScene: this, ...config });
    this.scene.pause(this.scene.key);
  }

  handleMovement() {
    const { left, right, up } = this.cursors;
    const onGround = this.player.body.blocked.down;
    if (left.isDown)       { this.player.setVelocityX(-220); this.player.setFlipX(true); this.player.anims.play('walk', true); }
    else if (right.isDown) { this.player.setVelocityX(220);  this.player.setFlipX(false); this.player.anims.play('walk', true); }
    else                   { this.player.setVelocityX(0); this.player.anims.play('idle', true); }
    if (up.isDown && onGround) this.player.setVelocityY(-850);
  }

  checkNPCProximity(npcs) {
    for (const entry of npcs) {
      if (entry.done) continue;
      const dist = Phaser.Math.Distance.Between(
        this.player.x, this.player.y, entry.npc.x, entry.npc.y
      );
      const near = dist < 80;
      entry.prompt.setVisible(near);
      entry.prompt.setPosition(entry.npc.x, entry.npc.y - 50);
      if (near && Phaser.Input.Keyboard.JustDown(this.eKey)) {
        this.launchDialogue(entry, entry.dialogueConfig);
      }
    }
  }

  checkDoor(door, doorPrompt) {
    if (!door) return;
    const dist = Phaser.Math.Distance.Between(
      this.player.x, this.player.y, door.x, door.y
    );
    const near = dist < 60;
    doorPrompt.setVisible(near);
    if (near && Phaser.Input.Keyboard.JustDown(this.eKey)) {
      this.levelComplete = true;
      this.game.registry.set('totalTaqwa', this.taqwa);
      this.scene.start(this.nextScene, {
        taqwa: this.taqwa,
        playerName: this.game.registry.get('playerName')
      });
    }
  }
}
