import Phaser from 'phaser';
import { sfx } from './audio';
import { REALMS } from '@ttg/core';
import { BEAM_COLORS } from './art';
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
  private snd!: Phaser.GameObjects.Text; // nút bật/tắt âm thanh, nhỏ ở mép phải
  private bossName!: Phaser.GameObjects.Text;
  private bossBar!: Phaser.GameObjects.Graphics;
  private banner!: Phaser.GameObjects.Text;
  private shade!: Phaser.GameObjects.Rectangle; // phủ sắc tím khi Ma Vực xâm lấn
  private glow!: Phaser.GameObjects.Rectangle; // ánh sáng Tiên Đế Giáng Lâm
  private rays!: Phaser.GameObjects.Image;
  private invText!: Phaser.GameObjects.Text;
  private blessAt = -1;
  private kShade!: Phaser.GameObjects.Rectangle; // trời tối khi Thiên Kiếp
  private kFlash!: Phaser.GameObjects.Rectangle; // chớp sét
  private kGlow!: Phaser.GameObjects.Rectangle; // ánh sáng đột phá
  private showerN = 0;
  private rainN = 0;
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
    this.kShade = this.add.rectangle(0, 0, 10, 10, 0x050914, 1).setOrigin(0).setAlpha(0).setDepth(-5);
    this.kGlow = this.add.rectangle(0, 0, 10, 10, 0xffffff, 1).setOrigin(0).setAlpha(0).setDepth(-5).setBlendMode(Phaser.BlendModes.ADD);
    this.kFlash = this.add.rectangle(0, 0, 10, 10, 0xeaf3ff, 1).setOrigin(0).setAlpha(0).setDepth(-4).setBlendMode(Phaser.BlendModes.ADD);
    this.strip = this.add.graphics();
    this.board = this.add.text(0, 0, '', { ...st }).setOrigin(0, 0.5); // Top 10 chạy chữ trên cùng
    this.info = this.add.text(0, 0, '', { ...st, color: '#cfe6ff' });
    this.snd = this.add.text(0, 0, sfx.muted ? '🔇' : '🔊', { ...st, color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 6, y: 4 } }).setOrigin(1, 1).setAlpha(0.8).setInteractive({ useHandCursor: true });
    this.snd.on('pointerdown', () => { this.snd.setText(sfx.toggle() ? '🔇' : '🔊'); });
    this.bossName = this.add.text(0, 0, '', { ...st, color: '#ffb3c0' }).setOrigin(0.5, 0);
    this.bossBar = this.add.graphics();
    this.shade = this.add.rectangle(0, 0, 10, 10, 0x2a0a4a, 1).setOrigin(0).setAlpha(0);
    this.glow = this.add.rectangle(0, 0, 10, 10, 0xfff3c4, 1).setOrigin(0).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.rays = this.add.image(0, 0, 'halo').setTint(0xffe9a0).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);
    this.invText = this.add.text(0, 0, '', { ...st, color: '#ffffff' }).setOrigin(0.5, 0);
    this.banner = this.add.text(0, 0, '', { ...st, color: '#ffd87a' }).setOrigin(0.5).setAlpha(0);
    this.newsStrip = this.add.graphics();
    this.newsText = this.add.text(0, 0, '', { ...st, color: '#ffe9a8' }).setOrigin(0, 0.5);
    this.devButtons();
    this.w.events.on('news', (t: string, c: string) => this.news(t, c));
    this.w.events.on('say', (t: string, c: string) => this.say(t, c));
    this.w.events.on('kiep', (realm: number, ms: number) => this.kiep(realm, ms));
    this.w.events.on('flash', (a: number) => { this.kFlash.setAlpha(a); this.tweens.add({ targets: this.kFlash, alpha: 0, duration: 320 }); });
    this.w.events.on('shower', (realm: number) => this.shower(realm));
    this.w.events.on('moon', (on: boolean) => this.moon(on));
    this.w.events.on('realmCard', (realm: number, name: string, who: string) => this.realmCard(realm, name, who));
    this.w.events.on('heart', () => this.heart());
    this.w.events.on('comment', (t: string) => this.comment(t));
    this.scale.on('resize', () => this.layout());
    this.layout();
  }

  private devBtns: Phaser.GameObjects.Text[] = [];
  /** Các nút thử sự kiện sát mép dưới phải; luôn hiện (PO muốn thấy hết, 29/11). */
  private devButtons() {
    const mk = (label: string, kind: string) => {
      const t = this.add.text(0, 0, label, { fontFamily: FONT, color: '#ffffff', backgroundColor: '#000000aa', padding: { x: 8, y: 5 } }).setOrigin(1, 1).setAlpha(0.75).setInteractive({ useHandCursor: true });
      t.on('pointerdown', () => { const ok = this.w.triggerEvent(kind); t.setText(ok ? label + ' ✓' : label + ' ✗'); t.setAlpha(ok ? 0.4 : 0.75); this.time.delayedCall(1200, () => { t.setAlpha(0.75); t.setText(label); }); if (!ok) this.say('Chưa đủ điều kiện để bật sự kiện này lúc này (thiếu người rảnh hoặc đang có sự kiện khác), thử lại sau', '#ffb3b3'); });
      return t;
    };
    this.devBtns = [mk('Boss', 'boss'), mk('Ma Tôn', 'invasion'), mk('Phúc', 'bless'), mk('Trăng', 'moon'), mk('Cổng', 'gate'), mk('Lôi Đài', 'arena')];
  }

  private portrait() { return this.scale.width < this.scale.height; }

  private layout() {
    const W = this.scale.width, H = this.scale.height, p = this.portrait();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.u = p ? W / 390 : Math.max(dpr, Math.min(W / 960, H / 540));
    const u = this.u, m = 12 * u;
    const sh = (p ? 22 : 24) * u, sy0 = 0; // sát mép trên màn hình
    this.strip.clear().fillStyle(0x070b16, 0.62).fillRect(0, sy0, W, sh);
    this.board.setFontSize(Math.round((p ? 12 : 14) * u)).setStroke('#0a0f1c', Math.round(2 * u)).setY(sy0 + sh / 2);
    const sh2 = 0, sy2 = sy0 + sh; // dòng tin chạy dưới Top 10
    this.newsStrip.clear().fillStyle(0x2a1208, 0.6).fillRect(0, sy2, W, sh2);
    this.newsText.setFontSize(Math.round((p ? 11 : 12) * u)).setStroke('#0a0f1c', Math.round(2 * u)).setY(sy2 + sh2 / 2);
    this.info.setFontSize(Math.round((p ? 9 : 10) * u)).setStroke('#0a0f1c', Math.round(2.2 * u)).setPosition(m, sy2 + sh2 + 34 * u); // dưới vùng thanh máu Boss/sự kiện
    this.snd.setFontSize(Math.round((p ? 14 : 15) * u)).setPosition(W - 8 * u, H - 8 * u); // loa + Thử + nút thử sự kiện xếp dọc ở góc phải dưới
    this.bossName.setFontSize(Math.round(14 * u)).setStroke('#0a0f1c', Math.round(3 * u)).setPosition(W / 2, sy2 + sh2 + 3 * u);
    this.devBtns.forEach((b, i) => b.setFontSize(Math.round((p ? 11 : 12) * u)).setPosition(W - 8 * u, H - (44 + i * 28) * u));
    this.kShade.setSize(W, H); this.kGlow.setSize(W, H); this.kFlash.setSize(W, H);
    this.shade.setSize(W, H); this.glow.setSize(W, H); this.rays.setPosition(W / 2, H * 0.4).setScale(Math.max(W, H) / 60);
    this.invText.setFontSize(Math.round((p ? 11 : 12) * u)).setStroke('#0a0f1c', Math.round(2.5 * u)).setPosition(W / 2, sy2 + sh2 + 3 * u);
    this.banner.setFontSize(Math.round((p ? 22 : 36) * u)).setStroke('#0a0f1c', Math.round(4 * u)).setPosition(W / 2, H * 0.36);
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

  /** Thiên Kiếp toàn màn hình: trời tối, mây đen kéo kín phía trên, rồi tan khi hết kiếp. */
  private kiep(realm: number, ms: number) {
    const W = this.scale.width, H = this.scale.height;
    this.tweens.killTweensOf(this.kShade);
    this.kShade.setFillStyle(realm >= 6 ? 0x16061f : 0x050914, 1);
    this.tweens.add({ targets: this.kShade, alpha: 0.55 + realm * 0.025, duration: 600 });
    // mưa dông trút xuống toàn màn hình
    const u = this.u, nRain = Math.min(600, Math.floor(ms / 18));
    for (let i = 0; i < nRain; i++) this.time.delayedCall(300 + (i / nRain) * (ms - 300), () => {
      if (this.rainN > 120) return;
      const dr = this.add.rectangle(Math.random() * (W + 80 * u), -30 * u, 2 * u, (22 + Math.random() * 20) * u, 0xb8cdf2, 0.5).setDepth(-3).setRotation(0.22);
      this.rainN++;
      this.tweens.add({ targets: dr, x: dr.x - 90 * u, y: H + 30 * u, duration: 420 + Math.random() * 200, onComplete: () => { dr.destroy(); this.rainN--; } });
    });
    this.tweens.add({ targets: this.kShade, alpha: 0, delay: ms - 200, duration: 1000 });
    for (let i = 0; i < 5; i++) {
      const cl = this.add.image(W * (0.1 + i * 0.2), H * (0.04 + (i % 2) * 0.06), 'soft').setTint(0x10152b).setDepth(-3).setAlpha(0).setDisplaySize(W * 0.55, H * 0.3);
      this.tweens.add({ targets: cl, alpha: 0.95, duration: 700 });
      this.tweens.add({ targets: cl, x: cl.x + (i % 2 ? 30 : -30), duration: ms, ease: 'Sine.InOut' });
      this.tweens.add({ targets: cl, alpha: 0, delay: ms - 100, duration: 1000, onComplete: () => cl.destroy() });
    }
  }

  /** Đột phá Đại Cảnh thành công: Đại Cảnh 1-6 mưa hoa rơi, Đại Cảnh 7-10 mưa sao rơi (kèm ánh sáng), khắp màn hình. */
  private moonImg?: Phaser.GameObjects.Container;
  /** Trăng Máu: trời ửng đỏ, vầng trăng đỏ treo trên cao suốt trận Boss. */
  private cardUntil = 0;
  /**
   * Cinematic đột phá Đại Cảnh (mỗi Đại Cảnh một màu/độ dài/độ hoành tráng): tấm thẻ tên Đại Cảnh nổi giữa màn hình, dải sáng quét ngang.
   * Chỉ một thẻ một lúc; từ Đại Cảnh 2 (Kim Đan) trở lên mới có thẻ để không rối khi nhiều người đột phá thấp.
   */
  private realmCard(realm: number, name: string, who: string) {
    if (realm < 2 || this.time.now < this.cardUntil) return;
    const W = this.scale.width, H = this.scale.height, u = this.u, col = BEAM_COLORS[realm]!, hex = '#' + col.toString(16).padStart(6, '0');
    const dur = 1800 + realm * 220, y = H * 0.3;
    this.cardUntil = this.time.now + dur + 400;
    const bar = this.add.rectangle(W / 2, y, 0, (2 + realm * 0.5) * u, col, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(30);
    const t = this.add.text(W / 2, y, name.toUpperCase(), { fontFamily: FONT, fontStyle: 'bold', fontSize: Math.round((26 + realm * 3.5) * u) + 'px', color: '#ffffff', stroke: hex, strokeThickness: Math.round((4 + realm * 0.4) * u) }).setOrigin(0.5).setDepth(31).setAlpha(0).setScale(1.5);
    const sub = this.add.text(W / 2, y + (22 + realm * 2.5) * u, `${who} đột phá`, { fontFamily: FONT, fontSize: Math.round(13 * u) + 'px', color: hex, stroke: '#0a0f1c', strokeThickness: Math.round(3 * u) }).setOrigin(0.5).setDepth(31).setAlpha(0);
    this.tweens.add({ targets: bar, width: W * (0.5 + realm * 0.05), duration: 450, ease: 'Cubic.Out' });
    this.tweens.add({ targets: t, alpha: 1, scale: 1, duration: 420, ease: 'Back.Out' });
    this.tweens.add({ targets: sub, alpha: 1, duration: 600, delay: 250 });
    this.tweens.add({ targets: [bar, t, sub], alpha: 0, duration: 600, delay: dur - 600, onComplete: () => { bar.destroy(); t.destroy(); sub.destroy(); } });
    if (realm >= 6) { // Đại Cảnh cao: thêm chớp sáng toàn màn hình
      this.kGlow.setFillStyle(col, 1); this.kGlow.setAlpha(0);
      this.tweens.add({ targets: this.kGlow, alpha: 0.25, duration: 300, yoyo: true });
    }
  }

  private moon(on: boolean) {
    const u = this.u, W = this.scale.width;
    this.tweens.killTweensOf(this.kShade);
    if (!on) {
      this.tweens.add({ targets: this.kShade, alpha: 0, duration: 1500 });
      if (this.moonImg) { const m = this.moonImg; this.moonImg = undefined; this.tweens.add({ targets: m, alpha: 0, duration: 1200, onComplete: () => m.destroy() }); }
      return;
    }
    this.kShade.setFillStyle(0x3a0508, 1); this.tweens.add({ targets: this.kShade, alpha: 0.32, duration: 1800 });
    if (this.moonImg) this.moonImg.destroy();
    const g = this.add.graphics();
    g.fillStyle(0xff2a3a, 0.18).fillCircle(0, 0, 70 * u); g.fillStyle(0xff2a3a, 0.28).fillCircle(0, 0, 52 * u);
    g.fillStyle(0xc4101f, 1).fillCircle(0, 0, 36 * u); g.fillStyle(0xe8404f, 0.7).fillCircle(-9 * u, -8 * u, 20 * u); g.fillStyle(0x8a0a16, 0.6).fillCircle(10 * u, 9 * u, 9 * u).fillCircle(-14 * u, 12 * u, 5 * u);
    this.moonImg = this.add.container(W * 0.84, 128 * u, [g]).setDepth(-2).setAlpha(0);
    this.tweens.add({ targets: this.moonImg, alpha: 0.95, duration: 1800 });
  }


  private shower(realm: number) {
    const star = realm >= 6, W = this.scale.width, H = this.scale.height, u = this.u, col = BEAM_COLORS[realm]!;
    const dur = star ? 6500 : 4200, n = star ? 150 : 70 + realm * 10;
    this.kGlow.setFillStyle(col, 1);
    this.tweens.killTweensOf(this.kGlow);
    this.kGlow.setAlpha(0);
    this.tweens.add({ targets: this.kGlow, alpha: star ? 0.4 : 0.15, duration: 500, yoyo: true, hold: 700, ease: 'Sine.Out' });
    if (realm >= 8) { this.kFlash.setAlpha(0.7); this.tweens.add({ targets: this.kFlash, alpha: 0, duration: 1100 }); }
    for (let i = 0; i < n; i++) {
      this.time.delayedCall(Math.random() * dur * 0.7, () => {
        if (this.showerN > 240) return;
        const im = this.add.image(Math.random() * W, -24 * u, star ? 'star' : 'petal').setDepth(-3).setAlpha(0.95);
        if (star) im.setTint(Math.random() < 0.5 ? 0xfff2b0 : col).setBlendMode(Phaser.BlendModes.ADD).setScale(u * (0.5 + Math.random() * 0.7));
        else im.setTint(Math.random() < 0.6 ? 0xffffff : col).setScale(u * (0.9 + Math.random() * 1.0));
        this.showerN++;
        this.tweens.add({ targets: im, y: H + 30 * u, x: im.x + (Math.random() - 0.5) * 140 * u, rotation: (Math.random() - 0.5) * 9, duration: 2600 + Math.random() * 2400, ease: 'Sine.In', onComplete: () => { im.destroy(); this.showerN--; } });
      });
    }
  }

  private heart() {
    const u = this.u, H = this.scale.height;
    const h = this.add.image((14 + Math.random() * 22) * u, H - (40 + Math.random() * 20) * u, 'heart').setAlpha(0.9).setScale(u * (0.5 + Math.random() * 0.3));
    this.tweens.add({ targets: h, y: h.y - 60 * u, x: h.x + (Math.random() - 0.5) * 20 * u, alpha: 0, duration: 2200, onComplete: () => h.destroy() });
  }

  private chat: Phaser.GameObjects.Text[] = [];
  /** Khung chat LIVE nhỏ gọn ở góc dưới trái: tối đa 3 dòng, thấp, để màn hình dành cho game. */
  private comment(text: string) {
    const u = this.u, H = this.scale.height, lh = 14 * u;
    const t = this.add.text(10 * u, H - 12 * u, text, { fontFamily: FONT, fontSize: Math.round(10 * u) + 'px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: Math.round(2.5 * u) }).setOrigin(0, 1).setAlpha(0.9);
    for (const o of this.chat) o.y -= lh;
    this.chat.push(t);
    while (this.chat.length > 3) this.chat.shift()!.destroy();
    this.tweens.add({ targets: t, alpha: 0, delay: 4500, duration: 800, onComplete: () => { this.chat = this.chat.filter((x) => x !== t); t.destroy(); } });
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
      const bw = Math.min(W * 0.8, 420 * u), x = W / 2 - bw / 2, y = (p ? 22 : 24) * u + (p ? 19 : 20) * u + 22 * u, f = Math.max(0, b.hp / b.maxHp);
      this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(x - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
      this.bossBar.fillStyle(0xe5445c, 1).fillRoundedRect(x, y, bw * f, 8 * u, 3 * u);
    }
    // Ma Vực Sâm Lấn: hai thanh máu tổng, Tu sĩ bên trái, Ma Vực bên phải
    const shown = v && v.phase !== 'infect';
    this.invText.setVisible(!!v);
    if (v) {
      const y = (p ? 22 : 24) * u + (p ? 19 : 20) * u + 22 * u, gap = 18 * u, bw = (W - 2 * 14 * u - gap) / 2;
      const hf = Math.max(0, v.hp.human / v.maxHp.human), df = Math.max(0, v.hp.demon / v.maxHp.demon);
      const title = v.phase === 'infect' ? 'MA TÔN XUẤT THẾ — ma khí đang xâm chiếm Tu Tiên Giới!' : v.phase === 'form' ? 'MA TÔN XUẤT THẾ — hai bên dàn trận' : v.phase === 'battle' ? `TIÊU DIỆT MA TÔN   Tu sĩ ${v.humans.size}  ⚔  Ma ${v.demons.size}` : v.phase === 'result' ? (v.winner === 'human' ? 'TU SĨ CHIẾN THẮNG — Ma Tôn bị tiêu diệt!' : 'MA TÔN CHIẾN THẮNG!') : v.winner === 'human' ? 'TIÊN ĐẾ GIÁNG LÂM — Tu sĩ chiến thắng' : 'TIÊN ĐẾ GIÁNG LÂM — Ma Tôn chiến thắng';
      this.invText.setText(title).setColor(v.phase === 'bless' ? '#ffe9a0' : '#e6c7ff');
      if (shown) {
        this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(14 * u - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u).fillRoundedRect(14 * u + bw + gap - 2 * u, y - 2 * u, bw + 4 * u, 12 * u, 4 * u);
        this.bossBar.fillStyle(0x4fd6ff, 1).fillRoundedRect(14 * u + bw * (1 - hf), y, bw * hf, 8 * u, 3 * u); // Tu sĩ cạn dần về phía ngoài
        this.bossBar.fillStyle(0xb04bff, 1).fillRoundedRect(14 * u + bw + gap, y, bw * df, 8 * u, 3 * u);
      }
    }
    // lớp phủ: tím khi có Ma Vực, vàng chói khi Tiên Đế Giáng Lâm
    const t = this.time.now / 1000;
    const dark = v && v.phase !== 'bless' ? (v.phase === 'infect' ? Math.min(0.32, v.t * 0.08) : 0.22 + Math.sin(t * 3) * 0.03) : 0;
    this.shade.setAlpha(dark);
    let g = 0, r = 0;
    if (v && v.phase === 'bless') { const k = v.t / 7; g = k < 0.15 ? 0.85 * (k / 0.15) : Math.max(0.14, 0.85 - (k - 0.15) * 1.6); r = Math.min(0.9, k * 6) * (k > 0.8 ? Math.max(0, (1 - k) * 5) : 1); }
    this.glow.setAlpha(g); this.rays.setAlpha(r).setRotation(t * 0.15);
  }
}
