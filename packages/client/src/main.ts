import Phaser from 'phaser';
import { WorldScene } from './scene';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: 1920,
  height: 1080,
  backgroundColor: '#05070d',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { antialias: true, roundPixels: false },
  scene: [WorldScene],
});
(window as unknown as { __game: Phaser.Game }).__game = game;
