// Reusable dialogue scene — receives config via scene data
export default class DialogueScene extends Phaser.Scene {
  constructor() { super('DialogueScene'); }

  init(data) {
    this.gameScene = data.gameScene;
    this.npcName = data.npcName || 'شخصية';
    this.npcColor = data.npcColor || 0x2ecc71;
    this.opening = data.opening;
    this.choices = data.choices;           // [{text, correct}]
    this.correctReply = data.correctReply;
    this.wrongReply = data.wrongReply;
    this.taqwaGain = data.taqwaGain || 100;
    this.eventName = data.eventName || 'dialogueComplete';
  }

  create() {
    const W = 800, H = 500, panelH = 210, panelY = H - panelH;

    this.add.rectangle(W / 2, H / 2, W, H, 0x000000, 0.45);
    this.add.rectangle(W / 2, panelY + panelH / 2, W, panelH, 0x0d1a3a, 0.95);
    this.add.rectangle(W / 2, panelY, W, 3, 0xf0c040);

    // Portrait
    const p = this.add.graphics();
    p.fillStyle(this.npcColor); p.fillRect(20, panelY + 20, 60, 80);
    p.fillStyle(0xf5cba7);     p.fillRect(30, panelY + 24, 40, 30);
    p.fillStyle(0xffffff);     p.fillRect(26, panelY + 54, 48, 46);

    this.add.text(100, panelY + 22, this.npcName, {
      fontFamily: 'Tajawal', fontSize: '16px', fontStyle: 'bold', color: '#f0c040'
    });

    this.dialogueText = this.add.text(100, panelY + 50, '', {
      fontFamily: 'Tajawal', fontSize: '17px', color: '#ffffff',
      wordWrap: { width: 660 }, lineSpacing: 6
    });

    this.choiceContainer = this.add.container(0, 0).setVisible(false);
    this.input.on('pointerdown', () => { if (this.typing) this._skip(); });

    this._showLine(this.opening, () => this._showChoices());
  }

  _showLine(text, onDone) {
    this.typing = true;
    this.fullText = text;
    this.shownText = '';
    this.onTypingDone = onDone;
    this.dialogueText.setText('');
    let i = 0;
    this.typeTimer = this.time.addEvent({
      delay: 38, repeat: text.length - 1,
      callback: () => {
        this.shownText += text[i++];
        this.dialogueText.setText(this.shownText);
        if (i >= text.length) { this.typing = false; if (this.onTypingDone) this.onTypingDone(); }
      }
    });
  }

  _skip() {
    if (this.typeTimer) this.typeTimer.remove();
    this.typing = false;
    this.dialogueText.setText(this.fullText);
    if (this.onTypingDone) this.onTypingDone();
  }

  _showChoices() {
    this.choiceContainer.setVisible(true).removeAll(true);
    const panelY = 500 - 210;
    this.choices.forEach((c, i) => {
      const y = panelY + 130 + i * 46;
      const bg = this.add.rectangle(400, y, 620, 38,
        c.correct ? 0x1a4a2a : 0x4a1a1a, 0.9).setInteractive({ useHandCursor: true });
      const lbl = this.add.text(400, y, c.text, {
        fontFamily: 'Tajawal', fontSize: '15px', color: '#fff'
      }).setOrigin(0.5);
      bg.on('pointerover', () => bg.setFillStyle(c.correct ? 0x2a7a3a : 0x7a2a2a));
      bg.on('pointerout',  () => bg.setFillStyle(c.correct ? 0x1a4a2a : 0x4a1a1a));
      bg.on('pointerdown', () => this._onChoice(c.correct));
      this.choiceContainer.add([bg, lbl]);
    });
  }

  _onChoice(correct) {
    this.choiceContainer.setVisible(false);
    if (correct) {
      this._showLine(this.correctReply, () => {
        this.time.delayedCall(800, () => {
          this.scene.stop('DialogueScene');
          this.scene.resume(this.gameScene.scene.key);
          this.gameScene.events.emit(this.eventName, this.taqwaGain);
        });
      });
    } else {
      this._showLine(this.wrongReply, () =>
        this.time.delayedCall(1000, () => this._showChoices())
      );
    }
  }
}
