import BootScene from './scenes/BootScene.js';
import Level1Scene from './scenes/Level1Scene.js';
import Level2Scene from './scenes/Level2Scene.js';
import Level3Scene from './scenes/Level3Scene.js';
import DialogueScene from './scenes/DialogueScene.js';
import EndScene from './scenes/EndScene.js';

const config = {
  type: Phaser.AUTO,
  width: 800,
  height: 500,
  parent: 'game-container',
  backgroundColor: '#0a0a1a',
  pixelArt: true,
  physics: {
    default: 'arcade',
    arcade: { gravity: { y: 1200 }, debug: false }
  },
  scene: [BootScene, Level1Scene, Level2Scene, Level3Scene, DialogueScene, EndScene]
};

const game = new Phaser.Game(config);

document.getElementById('start-btn').addEventListener('click', () => {
  const name = document.getElementById('player-name').value.trim() || 'مجهول';
  game.registry.set('playerName', name);
  game.registry.set('totalTaqwa', 0);
  document.getElementById('boot-overlay').style.display = 'none';
  game.scene.start('BootScene');
});
