import Phaser from 'phaser';
import type { WorldScene } from './scene';

const FONT = '"Noto Sans","Segoe UI",system-ui,sans-serif';

/**
 * HUD tối giản (GDD 10.2) trên một cảnh riêng, camera riêng zoom 1: chữ luôn đúng cỡ trên mọi màn hình.
 * Đơn vị `u` (px thiết bị mỗi 1px CSS) đổi theo màn hình, bố cục neo theo cạnh khung nhìn.
 */
export class HudScene extends Phaser.Scene {
  private w!: WorldScene;
  private board!: Phaser.GameObjects.Text;
  private info!: Phaser.GameObjects.Text;
  private bossName!: Phaser.GameObjects.Text;
  private bossBar!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;
  private u = 1;
  private camBtns: { m: 'auto' | 'me' | 'wide' | 'mid' | 'close'; t: Phaser.GameObjects.Text }[] = [];
  private camNow = 'auto';

  constructor() { super('hud'); }

  create() {
    this.w = this.scene.get('world') as WorldScene;
    const st = { fontFamily: FONT, color: '#ffffff', stroke: '#0a0f1c' };
    this.board = this.add.text(0, 0, '', { ...st, align: 'right' }).setOrigin(1, 0);
    this.info = this.add.text(0, 0, '', { ...st, color: '#cfe6ff' });
    this.bossName = this.add.text(0, 0, '', { ...st, color: '#ffb3c0' }).setOrigin(0.5, 0);
    this.bossBar = this.add.graphics();
    this.banner = this.add.text(0, 0, '', { ...st, color: '#ffd87a' }).setOrigin(0.5).setAlpha(0);
    this.w.events.on('say', (t: string, c: string) => this.say(t, c));
    this.w.events.on('heart', () => this.heart());
    this.w.events.on('comment', (t: string) => this.comment(t));
    for (const [m, label] of [['me', 'Theo tôi'], ['wide', 'Toàn cảnh'], ['mid', 'Trung cảnh'], ['close', 'Cận cảnh'], ['auto', 'Tự động']] as const) {
      const t = this.add.text(0, 0, label, { fontFamily: FONT, color: '#ffffff', backgroundColor: '#0a0f1cb0' }).setOrigin(1, 1).setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => this.w.setCamMode(m));
      this.camBtns.push({ m, t });
    }
    this.w.events.on('cam', (m: string) => { this.camNow = m; this.layout(); });
    this.scale.on('resize', () => this.layout());
    this.layout();
  }

  private portrait() { return this.scale.width < this.scale.height; }

  private layout() {
    const W = this.scale.width, H = this.scale.height, p = this.portrait();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.u = p ? W / 390 : Math.max(dpr, Math.min(W / 960, H / 540));
    const u = this.u, m = 12 * u;
    this.board.setFontSize(Math.round((p ? 11 : 12) * u)).setStroke('#0a0f1c', Math.round(2.5 * u)).setLineSpacing(3 * u).setPosition(W - m, m + (p ? 14 * u : 0));
    this.info.setFontSize(Math.round((p ? 9 : 10) * u)).setStroke('#0a0f1c', Math.round(2.2 * u)).setPosition(m, m + (p ? 14 * u : 0));
    this.bossName.setFontSize(Math.round((p ? 14 : 14) * u)).setStroke('#0a0f1c', Math.round(3 * u)).setPosition(W / 2, (p ? 70 : 12) * u);
    let bx = W - m;
    for (const b of this.camBtns.slice().reverse()) {
      b.t.setFontSize(Math.round((p ? 10 : 11) * u)).setPadding(6 * u, 3 * u, 6 * u, 3 * u).setPosition(bx, H - m).setColor(b.m === this.camNow ? '#ffd87a' : '#ffffff');
      bx -= b.t.width + 5 * u;
    }
    this.banner.setFontSize(Math.round((p ? 22 : 36) * u)).setStroke('#0a0f1c', Math.round(4 * u)).setPosition(W / 2, H * 0.36);
  }

  say(text: string, color: string) {
    this.banner.setText(text).setColor(color).setAlpha(1).setScale(0.6);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 2300, duration: 700 }); // tự biến mất sau 3 giây
  }

  private heart() {
    const u = this.u, H = this.scale.height;
    const h = this.add.image((14 + Math.random() * 22) * u, H - (110 + Math.random() * 60) * u, 'heart').setAlpha(0.9).setScale(u * (0.5 + Math.random() * 0.3));
    this.tweens.add({ targets: h, y: h.y - 130 * u, x: h.x + (Math.random() - 0.5) * 20 * u, alpha: 0, duration: 2200, onComplete: () => h.destroy() });
  }

  private comment(text: string) {
    const u = this.u, H = this.scale.height, p = this.portrait();
    const t = this.add.text(36 * u, H - 30 * u, text, { fontFamily: FONT, fontSize: Math.round((p ? 11 : 11) * u) + 'px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: Math.round(2.5 * u) }).setAlpha(0.95);
    this.tweens.add({ targets: t, y: H * 0.55, alpha: 0, duration: 7000, ease: 'Sine.Out', onComplete: () => t.destroy() });
  }

  update() {
    const rows = this.w.boardRows;
    const p = this.portrait();
    this.board.setText((p ? rows.slice(0, 6) : rows).join('\n'));
    this.info.setText(this.w.infoLine);
    const b = this.w.sim.boss;
    this.bossBar.clear();
    this.bossName.setText(b ? b.name : '');
    if (b) {
      const W = this.scale.width, u = this.u, bw = Math.min(W * 0.8, 420 * u), x = W / 2 - bw / 2, y = (p ? 70 : 12) * u + 20 * u, f = Math.max(0, b.hp / b.maxHp);
      this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(x - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
      this.bossBar.fillStyle(0xe5445c, 1).fillRoundedRect(x, y, bw * f, 8 * u, 3 * u);
    }
  }
}
