import Phaser from 'phaser';
import { REALMS } from '@ttg/core';
import { invasionView } from './invasionView';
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
  private shade!: Phaser.GameObjects.Rectangle; // phủ sắc tím khi Ma Vực xâm lấn
  private glow!: Phaser.GameObjects.Rectangle; // ánh sáng Tiên Đế Giáng Lâm
  private rays!: Phaser.GameObjects.Image;
  private invText!: Phaser.GameObjects.Text;
  private bigTitle!: Phaser.GameObjects.Text; // chữ to giữa màn hình trong sự kiện Ma Vực
  private bigSub!: Phaser.GameObjects.Text;
  private bigKey = '';
  private u = 1;
  private newsItems: { text: string; color: string; born: number }[] = [];
  private newsDirty = false;
  private newsStrip!: Phaser.GameObjects.Graphics;
  private newsText!: Phaser.GameObjects.Text;
  private newsX = 0;

  constructor() { super('hud'); }

  create() {
    this.w = this.scene.get('world') as WorldScene;
    const st = { fontFamily: FONT, color: '#ffffff', stroke: '#0a0f1c' };
    this.strip = this.add.graphics();
    this.board = this.add.text(0, 0, '', { ...st }).setOrigin(0, 0.5); // Top 10 chạy chữ trên cùng
    this.info = this.add.text(0, 0, '', { ...st, color: '#cfe6ff' });
    this.bossName = this.add.text(0, 0, '', { ...st, color: '#ffb3c0' }).setOrigin(0.5, 0);
    this.bossBar = this.add.graphics();
    this.shade = this.add.rectangle(0, 0, 10, 10, 0x2a0a4a, 1).setOrigin(0).setAlpha(0);
    this.glow = this.add.rectangle(0, 0, 10, 10, 0xfff3c4, 1).setOrigin(0).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.rays = this.add.image(0, 0, 'halo').setTint(0xffe9a0).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.invText = this.add.text(0, 0, '', { ...st, color: '#ffffff' }).setOrigin(0.5, 0);
    this.banner = this.add.text(0, 0, '', { ...st, color: '#ffd87a' }).setOrigin(0.5).setAlpha(0);
    this.bigTitle = this.add.text(0, 0, '', { ...st, fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0);
    this.bigSub = this.add.text(0, 0, '', { ...st, align: 'center' }).setOrigin(0.5, 0).setAlpha(0);
    this.newsStrip = this.add.graphics();
    this.newsText = this.add.text(0, 0, '', { ...st, color: '#ffe9a8' }).setOrigin(0, 0.5);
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
    const sh2 = 0, sy2 = sy0 + sh; // dòng tin chạy dưới Top 10
    this.newsStrip.clear().fillStyle(0x2a1208, 0.6).fillRect(0, sy2, W, sh2);
    this.newsText.setFontSize(Math.round((p ? 11 : 12) * u)).setStroke('#0a0f1c', Math.round(2 * u)).setY(sy2 + sh2 / 2);
    this.info.setFontSize(Math.round((p ? 9 : 10) * u)).setStroke('#0a0f1c', Math.round(2.2 * u)).setPosition(m, sy2 + sh2 + 34 * u); // dưới vùng thanh máu Boss/sự kiện
    this.bossName.setFontSize(Math.round(14 * u)).setStroke('#0a0f1c', Math.round(3 * u)).setPosition(W / 2, sy2 + sh2 + 3 * u);
    this.shade.setSize(W, H); this.glow.setSize(W, H); this.rays.setPosition(W / 2, H * 0.4).setScale(Math.max(W, H) / 60);
    this.invText.setFontSize(Math.round((p ? 11 : 12) * u)).setStroke('#0a0f1c', Math.round(2.5 * u)).setPosition(W / 2, sy2 + sh2 + 3 * u);
    this.bigTitle.setFontSize(Math.round((p ? 34 : 54) * u)).setStroke('#0a0f1c', Math.round(6 * u)).setPosition(W / 2, H * 0.34);
    this.bigSub.setFontSize(Math.round((p ? 13 : 18) * u)).setStroke('#0a0f1c', Math.round(3.5 * u)).setWordWrapWidth(W * 0.9).setPosition(W / 2, H * 0.34 + (p ? 28 : 44) * u);
    this.bigKey = ''; // đổi cỡ màn hình: tính lại độ co chữ
    this.banner.setFontSize(Math.round((p ? 22 : 36) * u)).setStroke('#0a0f1c', Math.round(4 * u)).setPosition(W / 2, H * 0.36);
  }

  /** Chữ to của sự kiện: bật nảy khi đổi nội dung, tự co để không tràn mép màn hình dọc. */
  private showBig(title: string, sub: string, color: string) {
    const key = title + '|' + sub;
    if (key === this.bigKey) return;
    const newTitle = !this.bigKey.startsWith(title + '|');
    this.bigKey = key;
    this.tweens.killTweensOf(this.bigTitle);
    if (!title) { this.bigTitle.setAlpha(0); this.bigSub.setAlpha(0); return; }
    this.tweens.killTweensOf(this.banner); this.banner.setAlpha(0);
    this.bigTitle.setText(title).setColor(color).setAlpha(1);
    this.bigSub.setText(sub).setAlpha(1);
    const fit = Math.min(1, (this.scale.width * 0.94) / this.bigTitle.width);
    this.bigTitle.setScale(newTitle ? fit * 0.5 : fit);
    if (newTitle) this.tweens.add({ targets: this.bigTitle, scale: fit, duration: 350, ease: 'Back.Out' });
  }

  /** Tin chạy ngay dưới Top 10: ai thắng ai, đột phá, hạ Boss... (không chiếm chỗ của game; người vào game đã hiện trong khung chat của LIVE). */
  news(_text: string, _color: string) { return; } // đã bỏ dòng thông báo chạy chữ (PO: rối); tin hiện ngay trên đầu nhân vật
  private newsOld(text: string, color: string) {
    const now = this.time.now;
    this.newsItems.push({ text, color, born: now });
    if (this.newsItems.length > 12) this.newsItems.shift();
    this.newsDirty = true;
  }

  say(text: string, color: string) {
    this.banner.setText(text).setColor(color).setAlpha(1).setScale(0.6);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 2300, duration: 700 }); // tự biến mất sau 3 giây
  }

  private heart() {
    const u = this.u, H = this.scale.height;
    const h = this.add.image((14 + Math.random() * 22) * u, H - (40 + Math.random() * 20) * u, 'heart').setAlpha(0.9).setScale(u * (0.5 + Math.random() * 0.3));
    this.tweens.add({ targets: h, y: h.y - 60 * u, x: h.x + (Math.random() - 0.5) * 20 * u, alpha: 0, duration: 2200, onComplete: () => h.destroy() });
  }

  private chat: Phaser.GameObjects.Text[] = [];
  /** Khung chat LIVE nhỏ gọn ở góc dưới trái: tối đa 5 dòng, thấp, để màn hình dành cho game. */
  private comment(text: string) {
    const u = this.u, H = this.scale.height, lh = 14 * u;
    const t = this.add.text(10 * u, H - 12 * u, text, { fontFamily: FONT, fontSize: Math.round(10 * u) + 'px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: Math.round(2.5 * u) }).setOrigin(0, 1).setAlpha(0.9);
    for (const o of this.chat) o.y -= lh;
    this.chat.push(t);
    while (this.chat.length > 5) this.chat.shift()!.destroy();
    this.tweens.add({ targets: t, alpha: 0, delay: 12000, duration: 800, onComplete: () => { this.chat = this.chat.filter((x) => x !== t); t.destroy(); } });
  }

  update() {
    const now = this.time.now;
    while (this.newsItems.length && now - this.newsItems[0]!.born > 60000) { this.newsItems.shift(); this.newsDirty = true; }
    const dt = this.game.loop.delta / 1000;
    if (this.newsDirty) {
      this.newsDirty = false;
      const had = this.newsText.text.length > 0;
      this.newsText.setText(this.newsItems.map((n) => n.text).join('     ✦     ') + (this.newsItems.length ? '     ✦     ' : ''));
      if (!had && this.newsItems.length) this.newsX = this.scale.width; // tin đầu tiên chạy từ mép phải vào
    }
    const hasNews = this.newsItems.length > 0;
    this.newsStrip.setVisible(false); this.newsText.setVisible(false);
    if (hasNews) {
      this.newsX -= 40 * this.u * dt;
      if (this.newsX < -this.newsText.width) this.newsX = this.scale.width; // hết một lượt thì chạy lại từ đầu với tin còn hiệu lực
      this.newsText.setX(this.newsX);
    }
    const rows = this.w.boardRows;
    const p = this.portrait();
    const txt = rows.length ? rows.join('     ✦     ') + '     ✦     ' : '';
    if (txt !== this.tickText) { this.tickText = txt; this.board.setText(txt + txt); }
    const unit = this.board.width / 2; // chữ lặp hai lần để chạy liền mạch
    if (unit > 0) { this.tickX -= 30 * this.u * (this.game.loop.delta / 1000); if (this.tickX <= -unit) this.tickX += unit; }
    this.board.setX(this.tickX);
    this.info.setText(this.w.infoLine);
    const b = this.w.sim.boss, v = this.w.sim.invasion;
    this.bossBar.clear();
    this.bossName.setText(b ? `${b.name}  ·  ${REALMS[b.type]!.name}` : '');
    const W = this.scale.width, u = this.u;
    if (b) {
      const bw = Math.min(W * 0.8, 420 * u), x = W / 2 - bw / 2, y = (p ? 14 * u : 0) + (p ? 22 : 24) * u + (p ? 19 : 20) * u + 22 * u, f = Math.max(0, b.hp / b.maxHp);
      this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(x - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
      this.bossBar.fillStyle(0xe5445c, 1).fillRoundedRect(x, y, bw * f, 8 * u, 3 * u);
    }
    // Ma Vực Xâm Lấn: hai thanh máu tổng, Tu sĩ bên trái, Ma Vực bên phải
    const shown = v && v.phase !== 'infect';
    this.invText.setVisible(!!v);
    if (v) {
      const y = (p ? 14 * u : 0) + (p ? 22 : 24) * u + (p ? 19 : 20) * u + 22 * u, gap = 18 * u, bw = (W - 2 * 14 * u - gap) / 2;
      const hf = Math.max(0, v.hp.human / v.maxHp.human), df = Math.max(0, v.hp.demon / v.maxHp.demon);
      this.invText.setText(v.phase === 'battle' ? `TIÊU DIỆT MA VỰC   Tu sĩ ${v.humans.size}  ⚔  Ma ${v.demons.size}` : '').setColor('#e6c7ff');
      if (shown) {
        this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(14 * u - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u).fillRoundedRect(14 * u + bw + gap - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
        this.bossBar.fillStyle(0x4fd6ff, 1).fillRoundedRect(14 * u + bw * (1 - hf), y, bw * hf, 8 * u, 3 * u); // Tu sĩ cạn dần về phía ngoài
        this.bossBar.fillStyle(0xb04bff, 1).fillRoundedRect(14 * u + bw + gap, y, bw * df, 8 * u, 3 * u);
      }
    }
    // chữ to và lớp phủ sáng/tối theo từng pha (xem invasionView.ts)
    const t = this.time.now / 1000;
    const iv = v ? invasionView(v.phase, v.t, v.winner) : null;
    this.showBig(iv?.title ?? '', iv?.sub ?? '', iv?.color ?? '#ffffff');
    const ease = Math.min(1, dt * 6); // chuyển sáng/tối êm, khoảng nửa giây
    const demonWin = v?.phase === 'result' && v.winner === 'demon';
    this.shade.setFillStyle(demonWin ? 0x0b0214 : 0x2a0a4a, 1).setAlpha(this.shade.alpha + ((iv?.dark ?? 0) - this.shade.alpha) * ease);
    this.glow.setAlpha(this.glow.alpha + ((iv?.light ?? 0) - this.glow.alpha) * ease);
    this.rays.setAlpha(this.rays.alpha + ((iv?.rays ?? 0) - this.rays.alpha) * ease).setRotation(t * 0.15);
  }
}
