import Phaser from 'phaser';
import { WorldScene } from './scene';
import { HudScene } from './hud';

const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
const size = () => ({ w: Math.round(window.innerWidth * dpr()), h: Math.round(window.innerHeight * dpr()) });

const s0 = size();
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: s0.w,
  height: s0.h,
  backgroundColor: '#05070d',
  scale: { mode: Phaser.Scale.NONE },
  render: { antialias: true, roundPixels: false },
  scene: [WorldScene, HudScene],
});

/** Khung game luôn bằng cửa sổ (nhân DPR để nét trên iPad/điện thoại); không khóa 9:16. */
function fit() {
  const s = size();
  game.scale.resize(s.w, s.h);
  const c = game.canvas;
  if (c) { c.style.width = '100%'; c.style.height = '100%'; }
}
window.addEventListener('resize', fit);
window.addEventListener('orientationchange', () => setTimeout(fit, 200));
game.events.once('ready', fit);
(window as unknown as { __game: Phaser.Game }).__game = game;
