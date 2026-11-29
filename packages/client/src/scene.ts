import Phaser from 'phaser';
import { Game, leaderboard, posOf, realmLabel, WORLD, maxHp, sizeMul, SKILLS, type Entity, type Fx } from '@ttg/core';
import { AURA, CHAR_H, CHAR_W, makeBossTexture, makeCharTextures, makeFxTextures } from './art';

interface Meta {
  layers: { name: string }[];
  animation: {
    water_regions: { cx: number; cy: number; rx: number; ry: number }[];
    waterfall_regions: { x: number; y: number; w: number; h: number }[];
    petal_emitters: { x: number; y: number; w: number; h: number }[];
    mist_emitters: { x: number; y: number; r: number }[];
    trees: { id: string; bbox: number[]; pivot: number[] }[];
  };
}

interface View { c: Phaser.GameObjects.Container; body: Phaser.GameObjects.Image; aura: Phaser.GameObjects.Image; name: Phaser.GameObjects.Text; realm: Phaser.GameObjects.Text; hp: Phaser.GameObjects.Graphics; seed: number }

const NAMES = ['Lăng', 'Hàn', 'Vân', 'Nguyệt', 'Phong', 'Thanh', 'Diệp', 'Tuyết', 'Long', 'Kiếm', 'Mộc', 'Hỏa', 'Thủy', 'Kim', 'Thổ', 'Lam', 'Bạch', 'Mặc', 'Liên', 'Ảnh'];
const COMMENTS = ['Cố lên!', 'Đánh đi!', 'Tu vi cao quá', 'Đột phá nào', 'Boss kìa', 'Hay quá', 'Theo dõi nha', 'Sắp lên cảnh giới rồi'];
const FONT = '"Noto Sans","Segoe UI",system-ui,sans-serif';

export class WorldScene extends Phaser.Scene {
  private sim!: Game;
  private views = new Map<string, View>();
  private acc = 0;
  private speed = 1;
  private bots = 200;
  private botSeq = 0;
  private hudBoard!: Phaser.GameObjects.Text;
  private hudInfo!: Phaser.GameObjects.Text;
  private bossSprite?: Phaser.GameObjects.Image;
  private bossBar!: Phaser.GameObjects.Graphics;
  private bossName!: Phaser.GameObjects.Text;
  private banner!: Phaser.GameObjects.Text;
  private clouds: { o: Phaser.GameObjects.Image; base: number; amp: number; sp: number }[] = [];
  private trees: { s: Phaser.GameObjects.Image; ph: number; amp: number }[] = [];
  private petals: { s: Phaser.GameObjects.Image; vx: number; vy: number; ph: number; area: { x: number; y: number; w: number; h: number } }[] = [];
  private falls: Phaser.GameObjects.TileSprite[] = [];
  private mists: { s: Phaser.GameObjects.Image; bx: number; ph: number }[] = [];
  private ripples: { s: Phaser.GameObjects.Ellipse; ph: number }[] = [];
  private boardTimer = 0;
  private botTimer = 0;
  private stats = { fx: 0 };
  private topIds = new Set<string>();

  constructor() { super('world'); }

  preload() {
    this.load.json('meta', 'map/meta.json');
    const names = ['01_sky_far', '02_clouds_back', '03_islands_hall', '03b_cloud_sea', '04_waterfalls_far', '05_plaza_ground', '06_water', '07_structures_mid', '09_foreground', '10_mist_front'];
    for (const n of names) this.load.image('L' + n, `map/layers/${n}.png`);
    for (const id of ['tree_cherry_01', 'tree_cherry_02', 'tree_cherry_03', 'tree_cherry_04', 'tree_cherry_05', 'tree_cherry_06', 'tree_cherry_07', 'tree_pine_01', 'tree_pine_02', 'tree_pine_03', 'tree_pine_04']) this.load.image(id, `map/trees/${id}.png`);
  }

  create() {
    const q = new URLSearchParams(location.search);
    this.bots = Number(q.get('bots') ?? 200);
    this.speed = Number(q.get('speed') ?? 1);
    this.sim = new Game(Number(q.get('seed') ?? 7));
    makeCharTextures(this); makeFxTextures(this); makeBossTexture(this);
    this.buildMap(this.cache.json.get('meta') as Meta);
    this.buildHud();
    for (let i = 0; i < this.bots; i++) this.spawnBot();
    for (let i = 0; i < 40; i++) this.sim.tick(); // khởi động để mọi người không đứng chồng nhau
    (window as unknown as { __ttg: unknown }).__ttg = { sim: this.sim, scene: this };
    this.scale.on('resize', () => this.layoutHud());
  }

  // ---------- Bản đồ + hiệu ứng sống ----------
  private buildMap(meta: Meta) {
    const add = (n: string, depth: number) => this.add.image(960, 540, 'L' + n).setDepth(depth);
    add('01_sky_far', -100);
    const c1 = add('02_clouds_back', -95); this.clouds.push({ o: c1, base: 960, amp: 30, sp: 0.05 });
    add('03_islands_hall', -90);
    const sea = add('03b_cloud_sea', -88); this.clouds.push({ o: sea, base: 960, amp: 14, sp: 0.03 });
    add('04_waterfalls_far', -85);
    add('05_plaza_ground', -80);
    add('06_water', -75);
    add('07_structures_mid', -70);
    const a = meta.animation;
    for (const w of a.water_regions) for (let i = 0; i < 3; i++) {
      const e = this.add.ellipse(w.cx, w.cy, w.rx * 0.5, w.ry * 0.5).setStrokeStyle(2, 0xffffff, 0.5).setDepth(-74);
      this.ripples.push({ s: e, ph: i / 3 });
    }
    for (const f of a.waterfall_regions) {
      const t = this.add.tileSprite(f.x + f.w / 2, f.y + f.h / 2, f.w, f.h, 'fall').setAlpha(0.55).setDepth(-69);
      this.falls.push(t);
    }
    for (const t of a.trees) {
      const [bx, by, bw, bh] = t.bbox as [number, number, number, number];
      const [px, py] = t.pivot as [number, number];
      const s = this.add.image(px, py, t.id).setOrigin((px - bx) / bw, (py - by) / bh).setDisplaySize(bw, bh).setDepth(py - 1000 + 2000 * 0 + py * 0 - 60);
      s.setDepth(-60 + py / 10000);
      this.trees.push({ s, ph: Math.random() * 6.28, amp: t.id.includes('pine') ? 0.018 : 0.03 });
    }
    add('09_foreground', 5000);
    for (const m of a.mist_emitters) {
      const s = this.add.image(m.x, m.y, 'soft').setDisplaySize(m.r * 3, m.r * 2).setAlpha(0.35).setBlendMode(Phaser.BlendModes.ADD).setDepth(4900);
      this.mists.push({ s, bx: m.x, ph: Math.random() * 6.28 });
    }
    for (const e of a.petal_emitters) {
      const n = Math.round((e.w * e.h) / 260);
      for (let i = 0; i < n; i++) {
        const s = this.add.image(e.x + Math.random() * e.w, e.y + Math.random() * e.h, 'petal').setDepth(4950).setAlpha(0.9).setScale(0.6 + Math.random() * 0.7);
        this.petals.push({ s, vx: 8 + Math.random() * 14, vy: 20 + Math.random() * 20, ph: Math.random() * 6.28, area: e });
      }
    }
    const mist = add('10_mist_front', 4990); this.clouds.push({ o: mist, base: 960, amp: 40, sp: 0.04 });
  }

  // ---------- HUD tối giản (GDD 10.2) ----------
  private buildHud() {
    const st = { fontFamily: FONT, fontSize: '26px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: 5 };
    this.hudBoard = this.add.text(1920 - 40, 40, '', { ...st, fontSize: '24px', align: 'right', lineSpacing: 6 }).setOrigin(1, 0).setDepth(9000);
    this.hudInfo = this.add.text(40, 36, '', { ...st, fontSize: '20px', color: '#cfe6ff' }).setDepth(9000);
    this.bossBar = this.add.graphics().setDepth(9000);
    this.bossName = this.add.text(960, 30, '', { ...st, fontSize: '28px', color: '#ffb3c0' }).setOrigin(0.5, 0).setDepth(9001);
    this.banner = this.add.text(960, 400, '', { ...st, fontSize: '72px', color: '#ffd87a', strokeThickness: 8 }).setOrigin(0.5).setDepth(9500).setAlpha(0);
  }
  private layoutHud() { /* Canvas FIT giữ nguyên tỉ lệ; HUD neo theo lề 40px của thế giới 1920x1080 */ }

  private say(text: string, color = '#ffd87a') {
    this.banner.setText(text).setColor(color).setAlpha(1).setScale(0.6);
    this.tweens.killTweensOf(this.banner);
    this.tweens.add({ targets: this.banner, scale: 1, duration: 300, ease: 'Back.Out' });
    this.tweens.add({ targets: this.banner, alpha: 0, delay: 1800, duration: 700 });
  }

  // ---------- Bot giả lập (Local Simulation Adapter, D-007) ----------
  private spawnBot() {
    const id = 'bot' + this.botSeq++;
    const name = NAMES[Math.floor(Math.random() * NAMES.length)]! + ' ' + NAMES[Math.floor(Math.random() * NAMES.length)]! + ' ' + (this.botSeq % 97);
    this.sim.handle({ id: 'j-' + id + '-' + this.botSeq, type: 'join', userId: id, name });
  }
  private botEvents(dt: number) {
    this.botTimer += dt;
    if (this.botTimer < 1) return;
    this.botTimer = 0;
    const ids = [...this.sim.entities.keys()];
    const hearts = Math.floor(ids.length * 0.15);
    for (let i = 0; i < hearts; i++) {
      this.sim.handle({ id: 'h-' + Math.random(), type: 'hearts', userId: ids[Math.floor(Math.random() * ids.length)]!, count: 1 + Math.floor(Math.random() * 5) });
      if (i < 6) this.floatHeart();
    }
    if (Math.random() < 0.5 && ids.length) this.floatComment(this.sim.entities.get(ids[Math.floor(Math.random() * ids.length)]!)!.char.name, COMMENTS[Math.floor(Math.random() * COMMENTS.length)]!);
    if (Math.random() < 0.15 && ids.length > 20) this.sim.handle({ id: 'l-' + Math.random(), type: 'leave', userId: ids[Math.floor(Math.random() * ids.length)]! });
    if (this.sim.entities.size < this.bots) this.spawnBot();
  }

  /** Tim bay nhẹ dọc mép trái; bình luận trôi từ dưới lên (GDD 10). */
  private floatHeart() {
    const h = this.add.image(30 + Math.random() * 40, 900 - Math.random() * 120, 'heart').setDepth(9100).setAlpha(0.9).setScale(0.8 + Math.random() * 0.4);
    this.tweens.add({ targets: h, y: h.y - 260, x: h.x + (Math.random() - 0.5) * 40, alpha: 0, duration: 2200, onComplete: () => h.destroy() });
  }
  private floatComment(name: string, text: string) {
    const t = this.add.text(70, 1000, `${name}: ${text}`, { fontFamily: FONT, fontSize: '20px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: 4 }).setDepth(9100).setAlpha(0.95);
    this.tweens.add({ targets: t, y: 560, alpha: 0, duration: 7000, ease: 'Sine.Out', onComplete: () => t.destroy() });
  }

  // ---------- Vòng lặp ----------
  update(_t: number, dtMs: number) {
    const dt = Math.min(0.1, dtMs / 1000);
    this.acc += dt * this.speed;
    while (this.acc >= WORLD.tick) { this.acc -= WORLD.tick; this.sim.tick(); }
    this.botEvents(dt * this.speed);
    this.syncViews();
    for (const f of this.sim.drainFx()) this.playFx(f);
    this.animateWorld(this.time.now / 1000, dt);
    this.drawBoss();
    this.boardTimer -= dt;
    if (this.boardTimer <= 0) { this.boardTimer = 1; this.updateBoard(); }
  }

  private syncViews() {
    const alive = this.sim.entities;
    for (const [id, v] of this.views) if (!alive.has(id)) { v.c.destroy(); this.views.delete(id); }
    for (const [id, e] of alive) {
      let v = this.views.get(id);
      if (!v) { v = this.makeView(e); this.views.set(id, v); }
      this.updateView(v, e);
    }
  }

  private makeView(e: Entity): View {
    const aura = this.add.image(0, -4, 'aura').setOrigin(0.5, 0.5);
    const body = this.add.image(0, 0, 'ch_' + e.char.linhCan).setOrigin(0.5, 0.96);
    const name = this.add.text(0, -CHAR_H - 14, e.char.name, { fontFamily: FONT, fontSize: '15px', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: 4 }).setOrigin(0.5, 1).setAlpha(0.85);
    const realm = this.add.text(0, -CHAR_H, '', { fontFamily: FONT, fontSize: '13px', color: '#ffe9a8', stroke: '#0a0f1c', strokeThickness: 3 }).setOrigin(0.5, 1);
    const hp = this.add.graphics();
    const c = this.add.container(e.pos.x, e.pos.y, [aura, body, hp, name, realm]);
    return { c, body, aura, name, realm, hp, seed: Math.random() * 6.28 };
  }

  private updateView(v: View, e: Entity) {
    const t = this.time.now / 1000;
    const moving = e.mode === 'wander' || e.mode === 'meet' || e.mode === 'boss' || (e.mode === 'recover' && Math.hypot(e.spawn.x - e.pos.x, e.spawn.y - e.pos.y) > 6);
    const bob = moving ? Math.abs(Math.sin(t * 7 + v.seed)) * 5 : Math.sin(t * 2 + v.seed) * 1.2;
    v.c.setPosition(e.pos.x, e.pos.y);
    v.c.setDepth(e.pos.y).setScale(sizeMul(posOf(e.char.tuvi)));
    v.body.setY(-bob).setFlipX(e.facing < 0);
    v.body.setAngle(moving ? Math.sin(t * 7 + v.seed) * 3 : e.mode === 'fight' ? Math.sin(t * 14 + v.seed) * 5 : 0);
    v.body.setAlpha(e.mode === 'recover' && e.char.hp < maxHp(posOf(e.char.tuvi)) ? 0.55 : 1);
    const p = posOf(e.char.tuvi);
    v.aura.setTint(AURA[p.realm]!).setAlpha(0.35 + 0.5 * (p.realm / 9)).setScale(0.8 + p.realm * 0.07 + Math.sin(t * 2 + v.seed) * 0.03);
    const lbl = realmLabel(e.char.tuvi);
    const star = this.topIds.has(e.char.id) || e.mode === 'fight';
    v.realm.setVisible(star);
    v.name.setVisible(star || this.sim.entities.size <= 25).setColor(this.topIds.has(e.char.id) ? '#ffe08a' : '#ffffff');
    if (star && v.realm.text !== lbl) v.realm.setText(lbl);
    if (v.name.text !== e.char.name) v.name.setText(e.char.name);
    v.hp.clear();
    if (e.mode === 'fight' || e.mode === 'boss' || e.mode === 'recover') {
      const m = maxHp(p), w = 56, f = Math.max(0, Math.min(1, e.char.hp / m));
      v.hp.fillStyle(0x000000, 0.6).fillRect(-w / 2 - 1, -CHAR_H + 6, w + 2, 8);
      v.hp.fillStyle(f > 0.5 ? 0x5ee08a : f > 0.25 ? 0xf2c14e : 0xf2584e, 1).fillRect(-w / 2, -CHAR_H + 7, w * f, 6);
    }
  }

  // ---------- Hiệu ứng ----------
  private liveFx = 0;

  /** Kỹ năng thứ r (Đại Cảnh r) mang dấu ấn của mọi kỹ năng 0..r; cấp Tiểu Cảnh chỉ đổi sát thương, không đổi hình ảnh (GDD 4.x). */
  private castSkill(from: { x: number; y: number }, to: { x: number; y: number }, realm: number, crit: boolean) {
    const heavy = this.liveFx > 70; // đông người: chỉ vẽ lớp mới nhất để giữ FPS
    const first = heavy ? realm : 0;
    const sx = from.x, sy = from.y - 55, tx = to.x, ty = to.y - 55;
    const dist = Math.hypot(tx - sx, ty - sy), dur = Math.min(420, 160 + dist * 0.5);
    for (let r = first; r <= realm; r++) {
      const col = SKILLS[r]!.color;
      const orb = this.add.image(sx, sy, 'soft').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.25 + r * 0.03 + (crit ? 0.15 : 0));
      this.liveFx++;
      const off = (r - realm / 2) * 6; // các lớp kế thừa lệch nhẹ để nhìn thấy đồng thời
      this.tweens.add({
        targets: orb, x: tx, y: ty + off, duration: dur, ease: r % 2 ? 'Sine.InOut' : 'Quad.In',
        onUpdate: () => { if (r === 4 || r === 8) orb.x += (Math.random() - 0.5) * 6; }, // sấm: giật
        onComplete: () => { orb.destroy(); this.liveFx--; this.impact(tx, ty, r, col); },
      });
      if (r === 7) for (let k = 0; k < 3; k++) { // kiếm: vạch sáng song song
        const l = this.add.rectangle(sx, sy + (k - 1) * 10, 26, 3, col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setRotation(Math.atan2(ty - sy, tx - sx));
        this.liveFx++;
        this.tweens.add({ targets: l, x: tx, y: ty + (k - 1) * 10, alpha: 0.2, duration: dur * 0.8, onComplete: () => { l.destroy(); this.liveFx--; } });
      }
    }
  }

  private impact(x: number, y: number, r: number, col: number) {
    const ring = this.add.image(x, y, 'ring').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8001).setScale(0.12);
    this.liveFx++;
    this.tweens.add({ targets: ring, scale: 0.4 + r * 0.04, alpha: 0, duration: 300, onComplete: () => { ring.destroy(); this.liveFx--; } });
    if (r === 4 || r === 8) { // lôi: tia sáng từ trên
      const bolt = this.add.rectangle(x, y - 160, 6, 320, col, 0.9).setBlendMode(Phaser.BlendModes.ADD).setDepth(8001);
      this.liveFx++;
      this.tweens.add({ targets: bolt, alpha: 0, scaleX: 0.3, duration: 220, onComplete: () => { bolt.destroy(); this.liveFx--; } });
    }
    if (r === 9) for (let k = 0; k < 5; k++) { // liên hoa: cánh sen bay ra
      const pt = this.add.image(x, y, 'petal').setTint(0xffffff).setDepth(8001).setScale(1.2);
      this.liveFx++;
      const a = (k / 5) * Math.PI * 2;
      this.tweens.add({ targets: pt, x: x + Math.cos(a) * 60, y: y + Math.sin(a) * 40, alpha: 0, rotation: 3, duration: 500, onComplete: () => { pt.destroy(); this.liveFx--; } });
    }
  }

  private playFx(f: Fx) {
    const at = (id: string) => this.sim.entities.get(id)?.pos;
    if (f.t === 'hit') {
      const a = at(f.from), p = at(f.to); if (!p) return;
      if (a) this.castSkill(a, p, f.realm, f.crit);
      this.time.delayedCall(260, () => {
        this.floatText(p.x + (Math.random() - 0.5) * 24, p.y - CHAR_H - 20, String(f.dmg), f.crit ? '#ffd24a' : '#ffffff', f.crit ? 32 : 20);
        if (f.crit) { this.floatText(p.x, p.y - CHAR_H - 56, 'CHÍ MẠNG', '#ff7a5c', 18); if (f.realm >= 4) this.cameras.main.shake(120, 0.0025); }
      });
    } else if (f.t === 'breakthrough') {
      const p = at(f.id); if (!p) return;
      const major = f.kind === 'realm';
      const col = AURA[Math.min(9, f.realm)]!;
      const r = this.add.image(p.x, p.y - 4, 'ring').setTint(major ? 0xffd87a : col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.3, 0.12);
      this.tweens.add({ targets: r, scaleX: major ? 3 + f.realm * 0.2 : 1.8, scaleY: major ? 1.1 : 0.65, alpha: 0, duration: major ? 1200 : 700, onComplete: () => r.destroy() });
      if (major) {
        const beam = this.add.rectangle(p.x, p.y - 200, 40, 420, col, 0.6).setBlendMode(Phaser.BlendModes.ADD).setDepth(7999);
        this.tweens.add({ targets: beam, scaleX: 0.1, alpha: 0, duration: 1000, onComplete: () => beam.destroy() });
        this.floatText(p.x, p.y - CHAR_H - 50, 'Đột phá!', '#ffe08a', 28);
      }
    } else if (f.t === 'duelEnd') {
      const w = at(f.winner), l = at(f.loser);
      if (w) this.floatText(w.x, w.y - CHAR_H - 40, `+${f.gain} Tu Vi`, '#8fe3ff', 22);
      if (l && f.loss) this.floatText(l.x, l.y - CHAR_H - 40, `−${f.loss} Tu Vi`, '#ff9aa8', 20);
    } else if (f.t === 'bossSpawn') { this.say(`${f.name} giáng thế!`, '#ff9fb2'); this.cameras.main.shake(500, 0.004); }
    else if (f.t === 'bossHit') {
      const b = this.sim.boss, a = at(f.from); if (!b) return;
      if (a) this.castSkill(a, { x: b.pos.x + (Math.random() - 0.5) * 120, y: b.pos.y + 20 }, f.realm, f.crit);
      this.time.delayedCall(280, () => this.floatText(b.pos.x + (Math.random() - 0.5) * 220, b.pos.y - 150 - Math.random() * 40, String(f.dmg), f.crit ? '#ffd24a' : '#ffe9a8', f.crit ? 28 : 20));
    } else if (f.t === 'bossHurt') {
      const p = at(f.to); if (p) this.floatText(p.x, p.y - CHAR_H - 10, String(f.dmg), '#ff6b7a', 24);
    } else if (f.t === 'bossEnd') {
      this.say(f.killed ? `Hạ ${f.name}! Chia thưởng Tu Vi` : `${f.name} biến mất`, f.killed ? '#ffd87a' : '#b8c4d6');
      if (f.killed) this.cameras.main.shake(600, 0.006);
    }
  }

  private floatText(x: number, y: number, s: string, color: string, size: number) {
    const t = this.add.text(x, y, s, { fontFamily: FONT, fontSize: size + 'px', color, stroke: '#0a0f1c', strokeThickness: 5, fontStyle: 'bold' }).setOrigin(0.5).setDepth(9200);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 1000, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  private drawBoss() {
    const b = this.sim.boss;
    this.bossBar.clear();
    if (!b) { this.bossSprite?.destroy(); this.bossSprite = undefined; this.bossName.setText(''); return; }
    if (!this.bossSprite) this.bossSprite = this.add.image(b.pos.x, b.pos.y - 30, 'boss').setOrigin(0.5, 0.9).setDepth(b.pos.y);
    const t = this.time.now / 1000;
    this.bossSprite.setScale(0.85 + Math.sin(t * 2) * 0.02, 0.85 + Math.cos(t * 2) * 0.03).setTint(b.hp / b.maxHp < 0.3 ? 0xff8888 : 0xffffff);
    const f = Math.max(0, b.hp / b.maxHp), w = 900, x = 960 - w / 2;
    this.bossBar.fillStyle(0x000000, 0.65).fillRoundedRect(x - 4, 72, w + 8, 26, 8);
    this.bossBar.fillStyle(0xe5445c, 1).fillRoundedRect(x, 76, w * f, 18, 6);
    this.bossName.setText(b.name);
  }

  private animateWorld(t: number, dt: number) {
    for (const c of this.clouds) c.o.x = c.base + Math.sin(t * c.sp * 6.28) * c.amp;
    for (const tr of this.trees) tr.s.rotation = Math.sin(t * 1.3 + tr.ph) * tr.amp + Math.sin(t * 0.4 + tr.ph * 2) * tr.amp * 0.6;
    for (const f of this.falls) f.tilePositionY -= 120 * dt;
    for (const m of this.mists) { m.s.x = m.bx + Math.sin(t * 0.3 + m.ph) * 14; m.s.setAlpha(0.25 + 0.15 * Math.sin(t * 0.8 + m.ph)); }
    for (const r of this.ripples) {
      const k = (t * 0.25 + r.ph) % 1;
      r.s.setScale(0.4 + k * 1.2).setAlpha(0.6 * (1 - k));
    }
    for (const p of this.petals) {
      p.s.x += (p.vx + Math.sin(t * 1.5 + p.ph) * 16) * dt;
      p.s.y += p.vy * dt;
      p.s.rotation += dt * (1 + Math.sin(p.ph));
      if (p.s.y > p.area.y + p.area.h + 260 || p.s.x > p.area.x + p.area.w + 200) { p.s.x = p.area.x + Math.random() * p.area.w; p.s.y = p.area.y - 10; }
    }
  }

  private updateBoard() {
    const top = leaderboard(this.sim.online(), 10);
    this.topIds = new Set(top.map((r) => r.id));
    const lines = ['TOP 10 TU TIÊN'];
    top.forEach((r, i) => lines.push(`${i + 1}. ${r.name}  ·  ${realmLabel(r.tuvi)}`));
    this.hudBoard.setText(lines.join('\n'));
    const rc = new Map<number, number>();
    for (const e of this.sim.entities.values()) rc.set(posOf(e.char.tuvi).realm, (rc.get(posOf(e.char.tuvi).realm) ?? 0) + 1);
    this.hudInfo.setText(`Mô phỏng nội bộ · ${this.sim.entities.size} tu sĩ · ${this.sim.duelsFinished} trận PvP · Boss hạ: ${this.sim.bossesKilled}`);
  }
}
