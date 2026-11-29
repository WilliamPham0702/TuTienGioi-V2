import Phaser from 'phaser';
import { REALMS } from '@ttg/core';
import type { WorldScene } from './scene';

const FONT = '"Noto Sans","Segoe UI",system-ui,sans-serif';

/**
 * HUD tối giản (GDD 10.2) trên một cảnh riêng, camera riêng zoom 1: chữ luôn đúng cỡ trên mọi màn hình.
 * Đơn vị `u` (px thiết bị mỗi 1px CSS) đổi theo màn hình, bố cục neo theo cạnh khung nhìn.
 */
export class HudScene extends Phaser.Scene {
  private w!: WorldScene;
  private board!: Phaser.GameObjects.Text;
  private strip!: Phaser.GameObjects.Graphics;
  private tickText = '';
  private tickX = 0;
  private info!: Phaser.GameObjects.Text;
  private bossName!: Phaser.GameObjects.Text;
  private bossBar!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;
  private u = 1;
  private feed: { t: Phaser.GameObjects.Text; born: number }[] = [];
  private panel!: Phaser.GameObjects.Graphics;
  private panelTitle!: Phaser.GameObjects.Text;

  constructor() { super('hud'); }

  create() {
    this.w = this.scene.get('world') as WorldScene;
    const st = { fontFamily: FONT, color: '#ffffff', stroke: '#0a0f1c' };
    this.strip = this.add.graphics();
    this.board = this.add.text(0, 0, '', { ...st }).setOrigin(0, 0.5); // Top 10 chạy chữ trên cùng
    this.info = this.add.text(0, 0, '', { ...st, color: '#cfe6ff' });
    this.bossName = this.add.text(0, 0, '', { ...st, color: '#ffb3c0' }).setOrigin(0.5, 0);
    this.bossBar = this.add.graphics();
    this.banner = this.add.text(0, 0, '', { ...st, color: '#ffd87a' }).setOrigin(0.5).setAlpha(0);
    this.panel = this.add.graphics();
    this.panelTitle = this.add.text(0, 0, 'TIN TỨC TU TIÊN GIỚI', { ...st, color: '#9fe8ff' });
    this.w.events.on('news', (t: string, c: string) => this.news(t, c));
    this.w.events.on('say', (t: string, c: string) => this.say(t, c));
    this.w.events.on('heart', () => this.heart());
    this.w.events.on('comment', (t: string) => this.comment(t));
    this.scale.on('resize', () => this.layout());
    this.layout();
  }

  private portrait() { return this.scale.width < this.scale.height; }

  private layout() {
    const W = this.scale.width, H = this.scale.height, p = this.portrait();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.u = p ? W / 390 : Math.max(dpr, Math.min(W / 960, H / 540));
    const u = this.u, m = 12 * u;
    const sh = (p ? 22 : 24) * u, sy0 = p ? 14 * u : 0;
    this.strip.clear().fillStyle(0x070b16, 0.62).fillRect(0, sy0, W, sh);
    this.board.setFontSize(Math.round((p ? 12 : 14) * u)).setStroke('#0a0f1c', Math.round(2 * u)).setY(sy0 + sh / 2);
    this.info.setFontSize(Math.round((p ? 9 : 10) * u)).setStroke('#0a0f1c', Math.round(2.2 * u)).setPosition(m, (p ? 14 * u : 0) + sh + 6 * u);
    this.bossName.setFontSize(Math.round((p ? 14 : 14) * u)).setStroke('#0a0f1c', Math.round(3 * u)).setPosition(W / 2, (p ? 14 * u : 0) + sh + 8 * u);
    this.layoutFeed();
    this.banner.setFontSize(Math.round((p ? 22 : 36) * u)).setStroke('#0a0f1c', Math.round(4 * u)).setPosition(W / 2, H * 0.36);
  }

  /** Bảng tin: người chơi thấy mình và người khác được ghi nhận (thắng trận, đột phá, hạ Boss, người mới...). */
  news(text: string, color: string) {
    const t = this.add.text(0, 0, text, { fontFamily: FONT, color, stroke: '#0a0f1c' });
    this.feed.unshift({ t, born: this.time.now });
    while (this.feed.length > (this.portrait() ? 7 : 5)) this.feed.pop()!.t.destroy();
    this.layout();
  }

  private layoutFeed() {
    const W = this.scale.width, H = this.scale.height, u = this.u, p = this.portrait();
    const mapBottom = H / 2 + 540 * Math.min(W / 1920, H / 1080);
    const x = 12 * u, fs = Math.round((p ? 13 : 8.5) * u);
    let y = p ? mapBottom + 40 * u : 76 * u;
    const ww = p ? W - 24 * u : Math.min(W * 0.27, 300 * u);
    this.panel.clear();
    if (p) this.panel.fillStyle(0x070b16, 0.85).fillRect(0, mapBottom, W, H - mapBottom);
    else if (this.feed.length) this.panel.fillStyle(0x070b16, 0.34).fillRoundedRect(x - 6 * u, y - 18 * u, ww + 12 * u, Math.min(H * 0.4, 7 * 26 * u), 8 * u);
    this.panelTitle.setFontSize(Math.round(11 * u)).setStroke('#0a0f1c', Math.round(2 * u)).setPosition(x, y - (p ? 28 : 15) * u).setVisible(this.feed.length > 0);
    for (const f of this.feed) {
      f.t.setFontSize(fs).setStroke('#0a0f1c', Math.round(2.4 * u)).setWordWrapWidth(ww).setPosition(x, y);
      y += f.t.height + 5 * u;
    }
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
    const now = this.time.now;
    for (let i = this.feed.length - 1; i >= 0; i--) {
      const f = this.feed[i]!, age = (now - f.born) / 1000;
      f.t.setAlpha(age > 22 ? Math.max(0, 1 - (age - 22) / 4) : 1);
      if (age > 26) { f.t.destroy(); this.feed.splice(i, 1); }
    }
    if (this.feed.length) this.layoutFeed();
    const rows = this.w.boardRows;
    const p = this.portrait();
    const txt = rows.length ? rows.join('     ✦     ') + '     ✦     ' : '';
    if (txt !== this.tickText) { this.tickText = txt; this.board.setText(txt + txt); }
    const unit = this.board.width / 2; // chữ lặp hai lần để chạy liền mạch
    if (unit > 0) { this.tickX -= 30 * this.u * (this.game.loop.delta / 1000); if (this.tickX <= -unit) this.tickX += unit; }
    this.board.setX(this.tickX);
    this.info.setText(this.w.infoLine);
    const b = this.w.sim.boss;
    this.bossBar.clear();
    this.bossName.setText(b ? `${b.name}  ·  ${REALMS[b.type]!.name}` : '');
    if (b) {
      const W = this.scale.width, u = this.u, bw = Math.min(W * 0.8, 420 * u), x = W / 2 - bw / 2, y = (p ? 14 * u : 0) + 24 * u + 30 * u, f = Math.max(0, b.hp / b.maxHp);
      this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(x - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
      this.bossBar.fillStyle(0xe5445c, 1).fillRoundedRect(x, y, bw * f, 8 * u, 3 * u);
    }
  }
}
