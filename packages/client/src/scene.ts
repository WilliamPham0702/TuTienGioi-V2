import Phaser from 'phaser';
import { sfx } from './audio';
import { skillImpact, skillCharge, swordVolley } from './skillfx';
import { Game, OUTFITS, leaderboard, posOf, subStart, realmLabel, REALMS, WORLD, WORLD_CENTER, INVASION, ZONE, ZONE_SEATS, maxHp, sizeMul, SKILLS, type Entity, type Fx } from '@ttg/core';
import { ARM_LEN, AURA, BEAM_COLORS, CHAR_H, PIX_CELL_H, PIX_CELL_W, TS_CELL, TS_FEET, TS_SCALE, PIX_CHAR, PIX_FEET, PIX_SCALE, pixFrame, makeBossTexture, makeCharTextures, makeFxTextures, makeGearTextures, SHOULDER } from './art';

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

interface View {
  c: Phaser.GameObjects.Container; rig: Phaser.GameObjects.Container; body: Phaser.GameObjects.Image;
  armF: Phaser.GameObjects.Image; armB: Phaser.GameObjects.Image; shadow: Phaser.GameObjects.Image;
  aura: Phaser.GameObjects.Image; name: Phaser.GameObjects.Text; realm: Phaser.GameObjects.Text; hp: Phaser.GameObjects.Graphics;
  gearB: Phaser.GameObjects.Image; gearF: Phaser.GameObjects.Image; sparks: Phaser.GameObjects.Image[]; gearRealm: number;
  pk?: string; dir?: number; seed: number; cast: { until: number; r: number } | null; sitFx: number; fall: { x: number; y: number; t0: number } | null;
  ring: Phaser.GameObjects.Image; motes: Phaser.GameObjects.Image[]; halo: Phaser.GameObjects.Image;
}
type Shot = 'wide' | 'mid' | 'close';
export type CamMode = 'auto' | 'me' | Shot;

const NAMES = ['Lăng', 'Hàn', 'Vân', 'Nguyệt', 'Phong', 'Thanh', 'Diệp', 'Tuyết', 'Long', 'Kiếm', 'Mộc', 'Hỏa', 'Thủy', 'Kim', 'Thổ', 'Lam', 'Bạch', 'Mặc', 'Liên', 'Ảnh'];
const COMMENTS = ['Cố lên!', 'Đánh đi!', 'Tu vi cao quá', 'Đột phá nào', 'Boss kìa', 'Hay quá', 'Theo dõi nha', 'Sắp lên cảnh giới rồi'];
const PERSP_MIN = 0.4, PERSP_MAX = 0.68;
const FONT = '"Noto Sans","Segoe UI",system-ui,sans-serif';

export class WorldScene extends Phaser.Scene {
  sim!: Game;
  private views = new Map<string, View>();
  private acc = 0;
  private speed = 1;
  private bots = 40;
  private hasPix = false;
  private hasTs = false;
  private botSeq = 0;
  private bossSprite?: Phaser.GameObjects.Image;
  private clouds: { o: Phaser.GameObjects.Image; base: number; amp: number; sp: number }[] = [];
  private trees: { s: Phaser.GameObjects.Image; ph: number; amp: number }[] = [];
  private motes: { s: Phaser.GameObjects.Image; vy: number; ph: number }[] = [];
  private petals: { s: Phaser.GameObjects.Image; vx: number; vy: number; ph: number; area: { x: number; y: number; w: number; h: number } }[] = [];
  private falls: Phaser.GameObjects.TileSprite[] = [];
  private mists: { s: Phaser.GameObjects.Image; bx: number; ph: number }[] = [];
  private ripples: { s: Phaser.GameObjects.Ellipse; ph: number }[] = [];
  private boardTimer = 0;
  private botTimer = 0;
  private stats = { fx: 0 };
  private topIds = new Set<string>();
  boardRows: string[] = [];
  infoLine = '';
  private topFirst = '';
  private focusX = 960;
  /** Phối cảnh trên ảnh nền: xa (trên) nhỏ, gần (dưới) lớn, để nhân vật vừa tỉ lệ với kiến trúc. */
  private persp(y: number) { return PERSP_MIN + (PERSP_MAX - PERSP_MIN) * Math.max(0, Math.min(1, (y - 350) / 650)); }
  private kOf(e: Entity) { return sizeMul(posOf(e.char.tuvi)) * this.persp(e.pos.y); }
  private topY(p: { y: number }) { return p.y - CHAR_H * this.persp(p.y); }

  private portrait = false;
  private tsMap = false;

  constructor() { super('world'); }

  preload() {
    this.load.json('meta', 'map/meta.json');
    this.load.spritesheet('pix_npc', 'pix/npc.png', { frameWidth: PIX_CELL_W, frameHeight: PIX_CELL_H });
    for (const o of OUTFITS) for (const k of ['idle', 'run']) this.load.spritesheet(`ts_${o}_${k}`, `pix/ts/${o}_${k}.png`, { frameWidth: TS_CELL, frameHeight: TS_CELL }); // nhân vật Tiny Swords (không có trong git)
    this.load.image('photo', 'map/photo.jpg');
    if (new URLSearchParams(location.search).get('bg') !== 'photo') this.load.image('ts_bg', 'map/ts_bg.png'); // bản đồ thử Tiny Swords (không có trong git; thiếu thì dùng ảnh nền gốc)
    const names = ['01_sky_far', '02_clouds_back', '03_islands_hall', '03b_cloud_sea', '04_waterfalls_far', '05_plaza_ground', '06_water', '07_structures_mid', '09_foreground', '10_mist_front'];
    for (const n of names) this.load.image('L' + n, `map/layers/${n}.png`);
    for (const id of ['tree_cherry_01', 'tree_cherry_02', 'tree_cherry_03', 'tree_cherry_04', 'tree_cherry_05', 'tree_cherry_06', 'tree_cherry_07', 'tree_pine_01', 'tree_pine_02', 'tree_pine_03', 'tree_pine_04']) this.load.image(id, `map/trees/${id}.png`);
  }

  create() {
    const q = new URLSearchParams(location.search);
    this.bots = Number(q.get('bots') ?? 40);
    this.meId = q.get('me') ?? 'bot0'; // nhân vật của người đang xem (mỗi người xem một khác nhau)
    this.speed = Number(q.get('speed') ?? 1);
    this.sim = new Game(Number(q.get('seed') ?? 7));
    this.hasPix = this.textures.exists('pix_npc') && this.textures.get('pix_npc').frameTotal > 1;
    if (this.hasPix) this.textures.get('pix_npc').setFilter(Phaser.Textures.FilterMode.NEAREST);
    this.hasTs = new URLSearchParams(location.search).get('chars') !== 'npc' && OUTFITS.every((o) => ['idle', 'run'].every((k) => this.textures.exists(`ts_${o}_${k}`) && this.textures.get(`ts_${o}_${k}`).frameTotal > 2));
    if (this.hasTs) for (const o of OUTFITS) for (const k of ['idle', 'run']) this.textures.get(`ts_${o}_${k}`).setFilter(Phaser.Textures.FilterMode.NEAREST);
    makeCharTextures(this); makeGearTextures(this); makeFxTextures(this); makeBossTexture(this);
    this.buildMap(this.cache.json.get('meta') as Meta);
    this.fitCamera();
    this.scene.launch('hud');
    // khởi động: người vào lần lượt (như LIVE thật), để khi mở màn hình mọi người đã tản ra khỏi Khu Tu Luyện
    for (let i = 0, n = 0; i < this.bots * 3 + 260; i++) { if (i % 3 === 0 && n < this.bots) { this.spawnBot(); n++; } this.sim.tick(); }
    this.started = true;
    // WilliamPham = PO, đại diện người chơi mới vừa bình luận để vào game (HP = 0, ngồi hồi phục ở Khu Tu Luyện)
    this.sim.handle({ id: 'j-william', type: 'join', userId: 'williampham', name: 'WilliamPham' });
    this.floatComment('WilliamPham', 'cam');
    this.spotlight('williampham');
    (window as unknown as { __ttg: unknown }).__ttg = { sim: this.sim, scene: this };
    this.scale.on('resize', () => this.fitCamera());
    // bật tay sự kiện để xem thử: ?event=boss hoặc ?event=invasion (chạy sau 2 giây), hoặc ?dev=1 để hiện 2 nút nhỏ ở góc
    const ev = q.get('event');
    if (ev) this.time.delayedCall(2000, () => this.triggerEvent(ev));
  }

  /** Bật tay sự kiện (thử nghiệm). Trả true nếu bật được. */
  triggerEvent(kind: string): boolean {
    if (kind === 'boss') return this.sim.startBoss();
    if (kind === 'gate') return this.sim.startGate();
    if (kind === 'arena') return this.sim.startArena();
    if (kind === 'moon') return this.sim.startBoss(true);
    if (kind === 'invasion') return this.sim.startInvasion();
    if (kind === 'bless') { // thử: ép một người đi dạo yếu đi rồi ban phúc
      const e = [...this.sim.entities.values()].find((x) => x.mode === 'wander' && x.char.hp > 0);
      if (!e) return false;
      e.char.hp = maxHp(posOf(e.char.tuvi)) * 0.2;
      return this.sim.startBless();
    }
    return false;
  }

  // ---------- Bản đồ + hiệu ứng sống ----------
  private buildMap(meta: Meta) {
    if (this.textures.exists('ts_bg') && new URLSearchParams(location.search).get('bg') !== 'photo') { // thử nghiệm: bản đồ Tiny Swords (?bg=photo về ảnh nền gốc)
      this.tsMap = true;
      this.textures.get('ts_bg').setFilter(Phaser.Textures.FilterMode.NEAREST);
      this.add.image(960, 540, 'ts_bg').setDisplaySize(1920, 1080).setDepth(-100);
      this.buildZone();
      for (let i = 0; i < 40; i++) {
        const sp = this.add.image(Math.random() * 1920, 300 + Math.random() * 760, 'soft').setBlendMode(Phaser.BlendModes.ADD).setDepth(4000).setScale(0.04 + Math.random() * 0.07).setTint(Math.random() < 0.5 ? 0xfff2b0 : 0xbdeaff);
        this.motes.push({ s: sp, vy: 6 + Math.random() * 12, ph: Math.random() * 6.28 });
      }
      return;
    }
    if (new URLSearchParams(location.search).get('bg') !== 'vector') { // thử nghiệm: dùng thẳng ảnh nền gốc (?bg=vector để về bản vẽ vector cũ)
      this.add.image(960, 540, 'photo').setDisplaySize(1920, 1080).setDepth(-100);
      // màn dọc: phần trời kéo dài phía trên bản đồ (gradient liền mạch với mép trên ảnh) để không còn dải đen
      const sky = this.add.graphics().setDepth(-101);
      sky.fillGradientStyle(0x14308a, 0x14308a, 0x5796f7, 0x5796f7, 1).fillRect(-3000, -2600, 7920, 2600);
      const blend = this.add.graphics().setDepth(-99);
      blend.fillGradientStyle(0x5796f7, 0x5796f7, 0x5796f7, 0x5796f7, 1, 1, 0, 0).fillRect(0, 0, 1920, 110);
      for (let i = 0; i < 14; i++) {
        const cl = this.add.image(Math.random() * 1920, -60 - Math.random() * 1400, 'soft').setDisplaySize(380 + Math.random() * 420, 110 + Math.random() * 90).setAlpha(0.22 + Math.random() * 0.2).setDepth(-100);
        this.clouds.push({ o: cl, base: cl.x, amp: 60 + Math.random() * 80, sp: 0.02 + Math.random() * 0.03 });
      }
      const low = this.add.graphics().setDepth(-101);
      low.fillGradientStyle(0x9a94a2, 0x9a94a2, 0x1c2a62, 0x1c2a62, 1).fillRect(-3000, 1080, 7920, 1100);
      const blend2 = this.add.graphics().setDepth(-99);
      blend2.fillGradientStyle(0x9a94a2, 0x9a94a2, 0x9a94a2, 0x9a94a2, 0, 0, 1, 1).fillRect(0, 990, 1920, 90);
      for (let i = 0; i < 12; i++) {
        const cl = this.add.image(Math.random() * 1920, 1150 + Math.random() * 800, 'soft').setDisplaySize(420 + Math.random() * 420, 120 + Math.random() * 100).setAlpha(0.25 + Math.random() * 0.25).setDepth(-100);
        this.clouds.push({ o: cl, base: cl.x, amp: 60 + Math.random() * 80, sp: 0.02 + Math.random() * 0.03 });
      }
      this.buildZone();
      // không khí tiên cảnh: linh quang trôi lên, cánh hoa đào rơi, sương mỏng trên vực
      for (let i = 0; i < 70; i++) {
        const sp = this.add.image(Math.random() * 1920, 350 + Math.random() * 720, 'soft').setBlendMode(Phaser.BlendModes.ADD).setDepth(4000).setScale(0.05 + Math.random() * 0.09).setTint(Math.random() < 0.5 ? 0xfff2b0 : 0xbdeaff);
        this.motes.push({ s: sp, vy: 6 + Math.random() * 12, ph: Math.random() * 6.28 });
      }
      for (let i = 0; i < 36; i++) {
        const s2 = this.add.image(Math.random() * 1920, 300 + Math.random() * 700, 'petal').setDepth(4950).setAlpha(0.85).setScale(0.45 + Math.random() * 0.5);
        this.petals.push({ s: s2, vx: 8 + Math.random() * 14, vy: 16 + Math.random() * 18, ph: Math.random() * 6.28, area: { x: 0, y: 300, w: 1920, h: 700 } });
      }
      for (const [mx, my, mr] of [[380, 900, 300], [1100, 1040, 360], [1750, 960, 300], [160, 1000, 240]] as const) {
        const m = this.add.image(mx, my, 'soft').setDisplaySize(mr * 2.4, mr * 0.9).setAlpha(0.3).setBlendMode(Phaser.BlendModes.ADD).setDepth(4900);
        this.mists.push({ s: m, bx: mx, ph: Math.random() * 6.28 });
      }
      return;
    }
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
      const s = this.add.image(px, py, t.id).setOrigin((px - bx) / bw, (py - by) / bh).setDisplaySize(bw, bh).setDepth(py);
      this.trees.push({ s, ph: Math.random() * 6.28, amp: t.id.includes('pine') ? 0.018 : 0.03 });
    }
    this.buildZone();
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

  /** Khu Tu Luyện: vòng sáng, biển hiệu và chiếu sen ở từng chỗ ngồi. */
  private zoneGlow?: Phaser.GameObjects.Image;
  private buildZone() {
    const g = this.add.image(ZONE.cx, ZONE.cy, 'soft').setTint(0x9fe8ff).setBlendMode(Phaser.BlendModes.ADD).setDisplaySize(ZONE.rx * 2.9, ZONE.ry * 3.4).setAlpha(0.3).setDepth(-65);
    this.zoneGlow = g;
    this.add.ellipse(ZONE.cx, ZONE.cy + 4, ZONE.rx * 2.5, ZONE.ry * 2.7, 0x6fb8d8, 0.22).setDepth(-66);
    const ring = this.add.ellipse(ZONE.cx, ZONE.cy, ZONE.rx * 2, ZONE.ry * 2).setStrokeStyle(3, 0xbff3ff, 0.55).setDepth(-64);
    this.tweens.add({ targets: ring, alpha: 0.35, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    for (const s of ZONE_SEATS) this.add.image(s.x, s.y + 2, 'mat').setDepth(-63);
  }

  // ---------- Camera đạo diễn: toàn cảnh / trung cảnh / cận cảnh, tự chuyển hoặc chọn tay ----------
  private baseZoom = 1;
  private camMode: CamMode = 'auto';
  private shot: Shot = 'wide';
  private shotT = 9; // mở màn bằng toàn cảnh
  private shotLen = 8;
  private shotSeq = 0;
  private focusId: string | null = null;
  private focusZone = false;
  private meId = 'bot0';
  private started = false;
  private spot: string[] = [];
  private spotCool = new Map<string, number>();
  /** Người xem vào bằng bình luận: người mới vào hoặc gõ "cam" (30 giây một lần) thì được quay cận cảnh một lúc. */
  spotlight(id: string) {
    const now = this.time.now / 1000;
    if ((this.spotCool.get(id) ?? -99) + 30 > now || this.spot.includes(id) || this.spot.length >= 4) return;
    this.spotCool.set(id, now);
    this.spot.push(id);
  }
  private camPos = { x: 960, y: 540 };
  private camZoom = 1;

  private fitCamera() {
    const W = this.scale.width, H = this.scale.height, cam = this.cameras.main;
    this.portrait = W < H;
    // màn ngang: ôm cả bản đồ. Màn dọc (điện thoại): hình bản đồ phủ kín cả màn hình (cao vừa khít), camera lia ngang theo hành động; không có khoảng trống hay bảng che
    this.baseZoom = this.portrait ? H / WORLD.height : Math.min(W / WORLD.width, H / WORLD.height);
    this.camZoom = this.baseZoom;
    cam.setZoom(this.baseZoom);
    cam.setBackgroundColor(this.tsMap ? '#47aba9' : '#05070d');
  }

  setCamMode(m: CamMode) {
    this.camMode = m;
    this.shotT = 0;
    if (m === 'me') { this.shot = 'mid'; this.shotSeq = 0; this.pickFocusTarget(); this.shotT = 7; }
    else if (m !== 'auto') { this.shot = m; this.pickFocusTarget(); this.shotT = 7; }
    this.events.emit('cam', m);
  }

  /** Chọn đối tượng quay: người đang đánh nhau (ưu tiên), không có thì Boss, rồi người đứng đầu; thỉnh thoảng quay Khu Tu Luyện. */
  private pickFocusTarget() {
    this.focusZone = false;
    if (this.camMode === 'me') { this.focusId = this.meId; return; }
    if (this.shot === 'mid' && this.shotSeq % 4 === 3 && this.camMode === 'auto') { this.focusZone = true; this.focusId = null; return; }
    const fighters = [...this.sim.entities.values()].filter((e) => e.mode === 'fight');
    if (this.sim.boss) { this.focusId = null; return; }
    if (fighters.length) { this.focusId = fighters[Math.floor(Math.random() * fighters.length)]!.char.id; return; }
    this.focusId = [...this.topIds][0] ?? null;
  }

  private focusPoint(): { x: number; y: number } {
    if (this.sim.boss && !this.focusZone && this.camMode !== 'me') return { x: this.sim.boss.pos.x, y: this.sim.boss.pos.y - 30 };
    if (this.focusZone) return { x: ZONE.cx, y: ZONE.cy - 20 };
    const e = this.focusId ? this.sim.entities.get(this.focusId) : undefined;
    if (e) { // lấy trung điểm với đối thủ nếu đang đánh nhau
      const f = e.mode === 'fight' && e.foe ? e.foe.pos : e.pos;
      return { x: (e.pos.x + f.x) / 2, y: (e.pos.y + f.y) / 2 - 30 };
    }
    return { x: this.focusX, y: WORLD.height / 2 };
  }

  /** Sự kiện đáng quay: Boss > người được gọi "cam"/mới vào > trận PvP (ưu tiên cảnh giới cao). */
  private pickEvent(): { id: string | null; boss?: boolean; spot?: boolean; inv?: boolean } | null {
    if (this.sim.boss) return { id: null, boss: true };
    if (this.sim.invasion) return { id: null, inv: true };
    while (this.spot.length) {
      const id = this.spot.shift()!;
      const e = this.sim.entities.get(id);
      if (e) { if (!this.kiepBusy) this.say(`${e.char.name} · ${realmLabel(e.char.tuvi)}`, '#8fe3ff'); return { id, spot: true }; }
    }
    let best: Entity | null = null, bs = -1;
    for (const e of this.sim.entities.values()) if (e.mode === 'fight') { const sc = posOf(e.char.tuvi).step + Math.random() * 6; if (sc > bs) { bs = sc; best = e; } }
    return best ? { id: best.char.id } : null;
  }

  /** Khung hình cần lấy: Boss thì cả Boss lẫn vòng người đánh; PvP thì hai người đánh nhau. */
  private frame(): { cx: number; cy: number; w: number; h: number } {
    const b = this.sim.boss;
    if (b && !this.focusZone && this.camMode !== 'me') {
      let x0 = b.pos.x - 130, x1 = b.pos.x + 130, y0 = b.pos.y - 200, y1 = b.pos.y + 45;
      for (const e of this.sim.entities.values()) if (e.mode === 'boss') { x0 = Math.min(x0, e.pos.x - 40); x1 = Math.max(x1, e.pos.x + 40); y0 = Math.min(y0, e.pos.y - 80); y1 = Math.max(y1, e.pos.y + 20); }
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    }
    if (this.sim.invasion && !this.focusZone && this.camMode !== 'me') { // sự kiện Ma Vực: ôm trọn cả hai bên
      let x0 = WORLD_CENTER.x - 120, x1 = WORLD_CENTER.x + 120, y0 = WORLD_CENTER.y - 90, y1 = WORLD_CENTER.y + 70;
      for (const e of this.sim.entities.values()) if (e.mode === 'event') { x0 = Math.min(x0, e.pos.x - 40); x1 = Math.max(x1, e.pos.x + 40); y0 = Math.min(y0, e.pos.y - 80); y1 = Math.max(y1, e.pos.y + 20); }
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
    }
    if (this.focusZone) return { cx: ZONE.cx, cy: ZONE.cy - 20, w: ZONE.rx * 2 + 120, h: ZONE.ry * 2 + 220 };
    const e = this.focusId ? this.sim.entities.get(this.focusId) : undefined;
    if (!e) return { cx: this.focusX, cy: WORLD.height / 2, w: 900, h: 560 };
    const f = e.mode === 'fight' && e.foe ? e.foe.pos : e.pos;
    const x0 = Math.min(e.pos.x, f.x) - 170, x1 = Math.max(e.pos.x, f.x) + 170, y0 = Math.min(e.pos.y, f.y) - 120, y1 = Math.max(e.pos.y, f.y) + 50;
    return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, w: x1 - x0, h: y1 - y0 };
  }

  private directCamera(dt: number) {
    const cam = this.cameras.main;
    this.shotT -= dt;
    if (this.shotT <= 0) {
      if (this.camMode === 'auto') {
        // Mặc định TOÀN CẢNH. Chỉ chuyển trung cảnh khi có sự kiện nổi bật: Boss, trận PvP, người mới vào/gọi "cam"; rồi lùi lại toàn cảnh.
        if (this.shot === 'wide') {
          const ev = this.pickEvent();
          if (ev) { this.shot = 'mid'; this.focusZone = false; this.focusId = ev.id; this.shotLen = this.shotT = ev.boss || ev.inv ? 10 : ev.spot ? 5 : 7; }
          else this.shotLen = this.shotT = 4; // chưa có gì đáng quay: giữ toàn cảnh, kiểm tra lại sau
        } else {
          this.shot = 'wide'; this.focusZone = false;
          this.shotLen = this.shotT = this.sim.boss || this.sim.invasion ? 5 : 12 + Math.random() * 6;
        }
      } else if (this.camMode === 'me') {
        const order: Shot[] = ['mid', 'wide', 'mid', 'wide'];
        this.shot = order[this.shotSeq++ % order.length]!;
        this.shotLen = this.shotT = this.shot === 'wide' ? 5 : 8;
        this.pickFocusTarget();
      } else { this.shotT = 6; this.pickFocusTarget(); }
    }
    const W = this.scale.width, H = this.scale.height;
    const wide = this.shot === 'wide';
    const fr = wide ? null : this.frame();
    const maxK = this.portrait ? 2.0 : 2.3;
    // mục tiêu chính phải nằm gọn trong khung hình: zoom vừa đủ ôm hết khung, không bao giờ phóng quá tay
    const zt = wide ? this.baseZoom : Math.min(this.baseZoom * maxK, Math.max(this.baseZoom, Math.min(W / (fr!.w * 1.12), H / (fr!.h * 1.18))));
    let tp = wide ? { x: this.portrait ? this.focusX : WORLD.width / 2, y: WORLD.height / 2 } : { x: fr!.cx, y: fr!.cy + 24 };
    this.camZoom += (zt - this.camZoom) * Math.min(1, dt * 0.7);
    const halfW = W / this.camZoom / 2, halfH = H / this.camZoom / 2;
    const clamp = (v: number, h: number, lo: number, hi: number) => (h * 2 >= hi - lo ? (lo + hi) / 2 : Math.min(hi - h, Math.max(lo + h, v)));
    tp = { x: clamp(tp.x, halfW, 0, WORLD.width), y: clamp(tp.y, halfH, 0, WORLD.height) };
    // lia máy chậm và êm: làm mượt kèm trần tốc độ để không chóng mặt
    const maxStep = 130 * dt;
    const mv = (cur: number, to: number) => cur + Math.max(-maxStep, Math.min(maxStep, (to - cur) * Math.min(1, dt * 0.55)));
    this.camPos.x = mv(this.camPos.x, tp.x); this.camPos.y = mv(this.camPos.y, tp.y);
    cam.setZoom(this.camZoom);
    cam.centerOn(this.camPos.x, this.camPos.y);
  }

  /** Điểm camera dọc quan tâm khi toàn cảnh: trận đánh đang diễn ra, không có thì người đứng đầu. */
  private pickFocus() {
    if (this.sim.boss) { this.focusX = this.sim.boss.pos.x; return; }
    if (this.sim.invasion) { this.focusX = WORLD_CENTER.x; return; }
    let sx = 0, n = 0;
    for (const e of this.sim.entities.values()) if (e.mode === 'fight') { sx += e.pos.x; n++; }
    if (n) { this.focusX = sx / n; return; }
    const top = [...this.topIds][0];
    const e = top ? this.sim.entities.get(top) : undefined;
    if (e) this.focusX = e.pos.x;
  }

  say(text: string, color = '#ffd87a') { this.events.emit('say', text, color); }
  news(text: string, color = '#ffe9a8') { this.events.emit('news', text, color); }

  // ---------- Bot giả lập (Local Simulation Adapter, D-007) ----------
  private spawnBot() {
    const id = 'bot' + this.botSeq++;
    const pick = () => NAMES[Math.floor(Math.random() * NAMES.length)]!;
    const name = Math.random() < 0.5 ? `${pick()} ${pick()}` : `${pick()} ${pick()} ${pick()}`; // tên tu sĩ không đuôi số
    this.sim.handle({ id: 'j-' + id + '-' + this.botSeq, type: 'join', userId: id, name });
    // đội hình trình diễn: luân phiên đủ 10 Đại Cảnh để thấy hết trang phục, hiệu ứng và chiêu thức
    const e = this.sim.entities.get(id);
    if (e) { const step = (((this.botSeq - 1) >> 1) * 3 + ((this.botSeq - 1) & 1)) % 40; // cặp bot lệch 1 Tiểu Cảnh để PvP xảy ra, vẫn phủ đủ 10 Đại Cảnh
      e.char.tuvi = subStart(step >> 2, step & 3) + 5; e.char.hp = maxHp(posOf(e.char.tuvi)); }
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
    if (Math.random() < 0.04 && ids.length) { const w = ids[Math.floor(Math.random() * ids.length)]!; this.floatComment(this.sim.entities.get(w)!.char.name, 'cam'); this.spotlight(w); }
    if (Math.random() < 0.5 && ids.length) this.floatComment(this.sim.entities.get(ids[Math.floor(Math.random() * ids.length)]!)!.char.name, COMMENTS[Math.floor(Math.random() * COMMENTS.length)]!);
    if (Math.random() < 0.15 && ids.length > 20) this.sim.handle({ id: 'l-' + Math.random(), type: 'leave', userId: ids[Math.floor(Math.random() * ids.length)]! });
    for (let k = 0; k < 3 && this.sim.entities.size < this.bots; k++) { this.spawnBot(); if (this.started) this.spotlight('bot' + (this.botSeq - 1)); }
  }

  private floatHeart() { this.events.emit('heart'); }
  private floatComment(name: string, text: string) { this.events.emit('comment', `${name}: ${text}`); }

  // ---------- Vòng lặp ----------
  update(_t: number, dtMs: number) {
    const dt = Math.min(0.1, dtMs / 1000);
    this.acc += dt * this.speed;
    while (this.acc >= WORLD.tick) { this.acc -= WORLD.tick; this.sim.tick(); }
    this.botEvents(dt * this.speed);
    this.syncViews();
    for (const f of this.sim.drainFx()) this.playFx(f);
    this.animateWorld(this.time.now / 1000, dt);
    this.directCamera(dt);
    this.drawBoss();
    this.boardTimer -= dtMs / 1000;
    if (this.boardTimer <= 0) { this.boardTimer = 1; this.updateBoard(); }
  }

  private syncViews() {
    let fi = 0, rc = 0;
    for (const e of this.sim.entities.values()) { if (e.mode === 'fight') fi++; else if (e.mode === 'recover') rc++; }
    this.fighters = fi; this.recovering = rc;
    const alive = this.sim.entities;
    this.drawPairs();
    for (const [id, v] of this.views) if (!alive.has(id)) { v.c.destroy(); this.views.delete(id); }
    for (const [id, e] of alive) {
      let v = this.views.get(id);
      if (!v) { v = this.makeView(e); this.views.set(id, v); }
      this.updateView(v, e);
    }
  }

  // ---------- Cặp đấu: mỗi cặp một màu, vòng dưới chân + vạch nối + tên cùng màu ----------
  private static readonly PAIR_COLORS = [0xff5e7a, 0x5ec8ff, 0xffd24a, 0x6dff9c, 0xc58bff, 0xff9a3c, 0x4dffe0, 0xff6bd6];
  private pairCol = new Map<string, number>();
  private pairSeq = 0;
  private pairG?: Phaser.GameObjects.Graphics;
  private pairKey(e: Entity) { return e.foe ? (e.char.id < e.foe.char.id ? e.char.id + '|' + e.foe.char.id : e.foe.char.id + '|' + e.char.id) : ''; }

  private drawPairs() {
    const g = (this.pairG ??= this.add.graphics().setDepth(2)); // dưới chân nhân vật, trên mặt đất
    g.clear();
    const live = new Set<string>();
    const lw = Math.max(3, Math.min(10, 4.5 / this.camZoom));
    for (const e of this.sim.entities.values()) {
      if (e.mode !== 'fight' || !e.foe || e.foe.mode !== 'fight') continue;
      const key = this.pairKey(e);
      live.add(key);
      if (!this.pairCol.has(key)) {
        this.pairCol.set(key, WorldScene.PAIR_COLORS[this.pairSeq++ % WorldScene.PAIR_COLORS.length]!);
        if (this.started && e.char.id < e.foe.char.id) this.vsLabel(e, e.foe, this.pairCol.get(key)!);
      }
      const col = this.pairCol.get(key)!, f = e.foe, k = this.kOf(e);
      g.lineStyle(lw * 0.6, col, 0.9).strokeEllipse(e.pos.x, e.pos.y + 2, 74 * k, 24 * k); // chỉ còn vòng mảnh dưới chân (bỏ vạch nối)
    }
    for (const k of this.pairCol.keys()) if (!live.has(k)) this.pairCol.delete(k);
  }

  /** Lúc hai người bắt đầu đấu: dòng "A ⚔ B" nổi giữa hai người, màu cùng màu cặp. */
  private vsLabel(a: Entity, b: Entity, col: number) {
    const x = (a.pos.x + b.pos.x) / 2, y = Math.min(this.topY(a.pos), this.topY(b.pos)) - 70;
    const fz = Math.max(1, Math.min(2.4, 0.85 / this.camZoom));
    const t = this.add.text(x, y, `${a.char.name}  ⚔  ${b.char.name}`, { fontFamily: FONT, fontSize: Math.round(17 * fz) + 'px', color: '#' + col.toString(16).padStart(6, '0'), stroke: '#0a0f1c', strokeThickness: 5, fontStyle: 'bold' }).setOrigin(0.5).setDepth(9100);
    this.tweens.add({ targets: t, y: y - 24, alpha: 0, delay: 1400, duration: 700, onComplete: () => t.destroy() });
  }

  private makeView(e: Entity): View {
    const id = e.char.outfit;
    const shadow = this.add.image(0, 2, 'shadow').setOrigin(0.5, 0.5);
    const aura = this.add.image(0, -4, 'aura').setOrigin(0.5, 0.5);
    const armB = this.add.image(-SHOULDER.x, SHOULDER.y, 'arm_' + id).setOrigin(0.5, 0.12).setTint(0xb8b8b8);
    const body = this.hasTs ? this.add.image(0, 0, `ts_${id}_idle`, 0).setOrigin(0.5, TS_FEET) : this.hasPix ? this.add.image(0, 0, 'pix_npc', pixFrame(PIX_CHAR[id] ?? 0, 0, 1)).setOrigin(0.5, PIX_FEET) : this.add.image(0, 0, 'ch_' + id).setOrigin(0.5, 0.96);
    const armF = this.add.image(SHOULDER.x, SHOULDER.y, 'arm_' + id).setOrigin(0.5, 0.12);
    if (this.hasPix || this.hasTs) { armB.setVisible(false); armF.setVisible(false); }
    const gearB = this.add.image(0, 0, 'gb_0').setOrigin(0.5, 0.96);
    const gearF = this.add.image(0, 0, 'gf_0').setOrigin(0.5, 0.96);
    if (this.hasPix || this.hasTs) { gearB.setVisible(false); gearF.setVisible(false); } // trang phục theo cảnh giới vẽ cho thân cũ, tạm ẩn với nhân vật pixel
    const halo = this.add.image(0, -74, 'halo').setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    const rig = this.add.container(0, 0, [halo, gearB, armB, body, gearF, armF]);
    const sparks: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 6; i++) sparks.push(this.add.image(0, 0, 'soft').setBlendMode(Phaser.BlendModes.ADD).setScale(0.14).setVisible(false));
    const name = this.add.text(0, -CHAR_H - 14, e.char.name, { fontFamily: FONT, fontSize: '15px', fontStyle: 'bold', color: '#ffffff', stroke: '#0a0f1c', strokeThickness: 4 }).setOrigin(0.5, 1).setAlpha(0.85);
    const realm = this.add.text(0, -CHAR_H, '', { fontFamily: FONT, fontSize: '13px', fontStyle: 'italic', color: '#ffe9a8', stroke: '#0a0f1c', strokeThickness: 3 }).setOrigin(0.5, 1);
    const hp = this.add.graphics();
    // tiên khí: vòng khí dưới chân + đốm linh quang bay lên quanh người
    const ring = this.add.image(0, 0, 'ring').setBlendMode(Phaser.BlendModes.ADD).setScale(0.5, 0.18);
    const motes: Phaser.GameObjects.Image[] = [];
    for (let i = 0; i < 5; i++) motes.push(this.add.image(0, 0, 'soft').setBlendMode(Phaser.BlendModes.ADD).setScale(0.09).setVisible(false));
    const c = this.add.container(e.pos.x, e.pos.y, [shadow, ring, aura, rig, ...sparks, ...motes, hp, name, realm]);
    return { c, rig, body, armF, armB, shadow, aura, name, realm, hp, gearB, gearF, sparks, gearRealm: -1, seed: Math.random() * 6.28, cast: null, sitFx: 0, fall: null, ring, motes, halo };
  }

  private isSeated(e: Entity) {
    return e.mode === 'recover' && Math.hypot(e.target.x - e.pos.x, e.target.y - e.pos.y) < 6;
  }

  private updateView(v: View, e: Entity) {
    const t = this.time.now / 1000;
    const seated = this.isSeated(e) || e.mode === 'kiep'; // độ kiếp: ngồi xếp bằng tụ khí
    const moving = !seated && (e.mode === 'wander' || e.mode === 'meet' || e.mode === 'boss' || e.mode === 'exit' || e.mode === 'recover');
    const phase = t * 7 + v.seed;
    const bob = moving ? Math.abs(Math.sin(phase)) * 5 : seated ? Math.sin(t * 1.6 + v.seed) * 1.5 : Math.sin(t * 2 + v.seed) * 1.2;
    const p = posOf(e.char.tuvi);
    const m = maxHp(p);
    if (v.gearRealm !== p.realm) { v.gearRealm = p.realm; v.gearB.setTexture('gb_' + p.realm); v.gearF.setTexture('gf_' + p.realm); }
    const nSp = p.realm >= 4 ? Math.min(6, p.realm - 2) : 0;
    for (let i = 0; i < 6; i++) {
      const sp = v.sparks[i]!;
      sp.setVisible(i < nSp);
      if (i < nSp) { const a = t * (1.2 + p.realm * 0.12) + (i / nSp) * 6.283; sp.setPosition(Math.cos(a) * 36, -48 + Math.sin(a) * 14).setTint(AURA[p.realm]!).setDepth(Math.sin(a) > 0 ? 1 : -1); }
    }
    v.c.setPosition(e.pos.x, e.pos.y);
    const kk = sizeMul(p) * this.persp(e.pos.y);
    v.c.setDepth(e.pos.y).setScale(kk);
    if (v.fall) { // rơi xuống cổng dịch chuyển: giữ ở chỗ cũ, chìm dần rồi biến mất
      const k = Math.max(0, Math.min(1, (this.time.now - v.fall.t0 - 200) / 700));
      v.c.setPosition(v.fall.x, v.fall.y + k * 26).setScale(kk * (1 - 0.7 * k), kk * (1 - k * 0.2)).setAlpha(1 - k).setDepth(v.fall.y - 2);
    }
    v.rig.setScale(e.facing < 0 ? -1 : 1, 1);
    // tiên phong đạo cốt: cảnh giới cao thì đứng lơ lửng trên mặt đất, có vòng khí và linh quang vây quanh
    const hover = !seated && p.realm >= 4 ? 3 + (p.realm - 4) * 2.2 + Math.sin(t * 1.8 + v.seed) * 2 : 0;
    v.rig.setY(-hover);
    const isTop1 = e.char.id === this.topFirst && !seated; // chỉ Top 1 có hào quang sau đầu như Phật
    v.halo.setVisible(isTop1).setRotation(t * 0.25).setAlpha(0.8 + Math.sin(t * 2) * 0.15).setScale(0.62 + Math.sin(t * 1.5) * 0.02);
    v.ring.setTint(seated ? 0x9fe8ff : AURA[p.realm]!).setAlpha((0.25 + 0.04 * p.realm) * (0.8 + 0.2 * Math.sin(t * 2 + v.seed))).setScale(0.42 + p.realm * 0.03, 0.15 + p.realm * 0.01);
    const nm = 2 + Math.floor(p.realm / 3) + (seated ? 1 : 0);
    for (let i = 0; i < 5; i++) {
      const m = v.motes[i]!;
      m.setVisible(i < nm && this.liveFx < 140);
      if (i < nm) {
        const k = (t * 0.45 + i / nm + v.seed) % 1; // 0→1: bay từ chân lên quá đầu rồi tan
        m.setPosition(Math.sin(k * 7 + i * 2 + v.seed) * (16 + p.realm), -6 - k * (CHAR_H + 16)).setAlpha(Math.sin(k * Math.PI) * 0.85).setTint(i % 2 ? 0xffffff : AURA[p.realm]!);
      }
    }
    // thân: ngồi thì thấp xuống và thở; đi thì nhún
    const bs = this.hasTs ? TS_SCALE : this.hasPix ? PIX_SCALE : 1;
    v.body.setY(seated ? -2 + bob : -bob).setScale(bs, bs * (seated ? 0.8 : 1));
    v.body.setAngle(moving ? Math.sin(phase) * 3 : e.mode === 'fight' ? Math.sin(t * 14 + v.seed) * 5 : 0);
    // tay
    const casting = v.cast && v.cast.until > this.time.now;
    const sy = seated ? SHOULDER.y + 9 : SHOULDER.y;
    v.armF.setY(sy - (moving ? bob : 0)).setX(SHOULDER.x); v.armB.setY(sy - (moving ? bob : 0));
    if (casting) {
      v.armF.setRotation(v.cast!.r);
      v.armB.setRotation(0.25 + Math.sin(t * 10) * 0.05);
    } else if (seated) {
      v.armF.setRotation(1.15); v.armB.setRotation(-1.15); // chắp tay trước bụng
    } else if (moving) {
      v.armF.setRotation(Math.sin(phase) * 0.55); v.armB.setRotation(-Math.sin(phase) * 0.55);
    } else {
      v.armF.setRotation(0.08 + Math.sin(t * 2 + v.seed) * 0.03); v.armB.setRotation(-0.08);
    }
    if (this.hasTs) {
      const dx = e.target.x - e.pos.x;
      if (moving && Math.abs(dx) > 1) v.dir = dx < 0 ? 1 : 2; // chỉ có hướng trái/phải (lật hình)
      const run = moving && !seated;
      const tk = `ts_${e.char.outfit}_${run ? 'run' : 'idle'}`;
      const n = this.textures.get(tk).frameTotal - 1; // frameTotal tính cả khung gốc
      const f = Math.floor(t * (run ? 10 : 7) + v.seed * 10) % n;
      const key = tk + ':' + f;
      if (v.pk !== key) { v.pk = key; v.body.setTexture(tk, f); }
      v.body.setFlipX(v.dir === 1).setAngle(0);
    } else if (this.hasPix) {
      const dx = e.target.x - e.pos.x, dy = e.target.y - e.pos.y;
      if (moving && Math.hypot(dx, dy) > 2) v.dir = Math.abs(dy) > Math.abs(dx) ? (dy > 0 ? 0 : 3) : dx < 0 ? 1 : 2;
      if (casting) v.dir = 0; // niệm chiêu: quay mặt xuống (nhìn người xem)
      const f = moving ? [0, 1, 2, 1][Math.floor(t * 8) % 4]! : 1;
      const key = pixFrame(PIX_CHAR[e.char.outfit] ?? 0, v.dir ?? 0, f);
      if (v.pk !== String(key)) { v.pk = String(key); v.body.setFrame(key); }
      v.body.setAngle(0);
    }
    v.shadow.setAlpha(seated ? 0.35 : 1);
    v.aura.setTint(seated ? 0x9fe8ff : AURA[p.realm]!)
      .setAlpha(seated ? 0.5 + Math.sin(t * 1.6 + v.seed) * 0.12 : 0.35 + 0.5 * (p.realm / 9))
      .setScale((seated ? 1.05 : 0.8 + p.realm * 0.07) + Math.sin(t * 2 + v.seed) * 0.03);
    // bị Ma Vực xâm chiếm: ma khí tím cuộn quanh người
    if (e.demon) {
      v.aura.setTint(0x9a3cff).setAlpha(0.85).setScale(1.15 + Math.sin(t * 3 + v.seed) * 0.05);
      v.ring.setTint(0x7a1fd0).setAlpha(0.65);
      for (let i = 0; i < 6; i++) {
        const sp = v.sparks[i]!, a = t * 2.4 + i * 1.047;
        sp.setVisible(true).setPosition(Math.cos(a) * 34, -48 + Math.sin(a * 1.3) * 42).setTint(i % 2 ? 0x7a1fd0 : 0xc07bff).setDepth(Math.sin(a) > 0 ? 1 : -1);
      }
      for (let i = 0; i < 5; i++) v.motes[i]!.setVisible(this.liveFx < 140).setTint(i % 2 ? 0x7a1fd0 : 0xd9a8ff);
      v.body.setTint(0xb9a0e0);
    } else v.body.clearTint();
    // nhãn: đỡ rối — người đang ngồi tu luyện không hiện tên/cảnh giới
    const quiet = e.mode === 'recover';
    const fighting = e.mode === 'fight' && !!e.foe;
    const pc = fighting ? this.pairCol.get(this.pairKey(e)) : undefined;
    const star = !quiet && (this.topIds.has(e.char.id) || (e.mode === 'fight' && this.fighters <= 10));
    const lbl = realmLabel(e.char.tuvi);
    v.realm.setVisible(star);
    v.name.setVisible(!quiet && (star || fighting || this.sim.entities.size <= 25)).setColor(e.demon ? '#ff8fb0' : pc !== undefined ? '#' + pc.toString(16).padStart(6, '0') : e.char.id === this.meId ? '#8fe3ff' : this.topIds.has(e.char.id) ? '#ffe08a' : '#ffffff');
    if (e.char.id === this.meId) { v.name.setVisible(true); v.realm.setVisible(true); }
    if (star && v.realm.text !== lbl) v.realm.setText(lbl);
    if (v.name.text !== e.char.name) v.name.setText(e.char.name);
    const target = Math.max(0.6, Math.min(2.4, (11 * Math.min(window.devicePixelRatio || 1, 2) / 15) / this.camZoom)); // chữ luôn đọc được dù camera xa hay gần
    const ls = target / kk;
    v.name.setScale(ls); v.realm.setScale(ls);
    const hurt = e.char.hp < m;
    const showBar = e.mode === 'fight' || e.mode === 'boss' || (e.mode === 'recover' && hurt && this.recovering <= 16);
    const up = showBar ? 10 : 0; // có thanh máu thì chữ nhích lên một chút để thanh máu nằm ngay trên đầu, sát tên
    v.realm.setY(-CHAR_H - 2 - up).setColor('#' + AURA[p.realm]!.toString(16).padStart(6, '0'));
    v.name.setY(-CHAR_H - 2 - up - (v.realm.visible ? 14 * ls : 0)); // tên nằm trên dòng cảnh giới, không đè nhau dù chữ phóng to
    v.hp.clear();
    if (showBar) {
      const w = 56, f = Math.max(0, Math.min(1, e.char.hp / m));
      v.hp.fillStyle(0x000000, 0.65).fillRect(-w / 2 - 1, -CHAR_H - 9, w + 2, 8); // thanh máu ngay trên đầu, dưới tên
      v.hp.fillStyle(f > 0.5 ? 0x5ee08a : f > 0.25 ? 0xf2c14e : 0xf2584e, 1).fillRect(-w / 2, -CHAR_H - 8, w * f, 6);
    }
    // ngồi hồi máu: thỉnh thoảng bay lên một đốm sáng
    if (seated && hurt && this.liveFx < 90 && Math.random() < 0.02) this.sparkle(e.pos.x + (Math.random() - 0.5) * 30, e.pos.y - 30);
  }

  private sparkle(x: number, y: number) {
    const s = this.add.image(x, y, 'soft').setTint(0x9fe8ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(7000).setScale(0.12);
    this.liveFx++;
    this.tweens.add({ targets: s, y: y - 50, alpha: 0, duration: 1100, onComplete: () => { s.destroy(); this.liveFx--; } });
  }

  /** Dịch chuyển về Khu Tu Luyện: bóng mờ dần ở chỗ cũ, cột sáng ở chỗ mới. */
  private teleportFx(from: { x: number; y: number } | null, to: { x: number; y: number }, id: string) {
    // dịch chuyển: vòng sáng nở ra + đốm sáng mờ (không dùng cột sáng, để cột sáng chỉ dành cho đột phá)
    const pillar = (x: number, y: number, col: number, _up: boolean) => {
      const r = this.add.image(x, y - 4, 'ring').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(7000).setScale(0.15, 0.06).setAlpha(0.8);
      this.liveFx++;
      this.tweens.add({ targets: r, scaleX: 0.7, scaleY: 0.26, alpha: 0, duration: 600, onComplete: () => { r.destroy(); this.liveFx--; } });
      for (let k = 0; k < 4 && this.liveFx < 160; k++) {
        const sp = this.add.image(x + (Math.random() - 0.5) * 24, y - 20, 'soft').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(7000).setScale(0.1);
        this.liveFx++;
        this.tweens.add({ targets: sp, y: y - 70 - Math.random() * 30, alpha: 0, duration: 700, onComplete: () => { sp.destroy(); this.liveFx--; } });
      }
    };
    const v = this.views.get(id);
    if (!from || !v) {
      pillar(to.x, to.y, 0x9fe8ff, false);
      if (v) { v.c.setAlpha(0); this.tweens.add({ targets: v.c, alpha: 1, duration: 600 }); }
      return;
    }
    // máu về 0: cổng dịch chuyển mở dưới chân, người chơi rơi xuống, rồi xuất hiện ở Khu Tu Luyện
    const fx = from.x, fy = from.y, k = this.persp(fy);
    const hole = this.add.image(fx, fy, 'portal').setDepth(fy - 3).setScale(0.05, 0.02).setAlpha(1);
    const rim = this.add.image(fx, fy, 'portal').setTint(0x8a5cff).setBlendMode(Phaser.BlendModes.ADD).setDepth(fy - 4).setScale(0.05, 0.02).setAlpha(0.7);
    const rg = this.add.image(fx, fy, 'ring').setTint(0x9fe8ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(fy - 2).setScale(0.05, 0.02).setAlpha(0.9);
    this.liveFx += 3;
    const wH = 0.95 * k, hH = 0.34 * k, wR = 0.8 * k, hR = 0.29 * k;
    this.tweens.add({ targets: hole, scaleX: wH, scaleY: hH, duration: 250, ease: 'Back.Out' });
    this.tweens.add({ targets: rim, scaleX: wH * 1.25, scaleY: hH * 1.3, duration: 250, ease: 'Back.Out' });
    this.tweens.add({ targets: rg, scaleX: wR, scaleY: hR, duration: 250, ease: 'Back.Out' });
    this.tweens.add({ targets: rg, rotation: 6.28, duration: 1300 });
    for (let i = 0; i < 6 && this.liveFx < 160; i++) { // đốm sáng hút xuống cổng
      this.time.delayedCall(150 + i * 110, () => {
        const sp = this.add.image(fx + (Math.random() - 0.5) * 50 * k, fy - 40 * k, 'soft').setTint(0x9fe8ff).setBlendMode(Phaser.BlendModes.ADD).setDepth(fy + 1).setScale(0.12);
        this.liveFx++;
        this.tweens.add({ targets: sp, y: fy, alpha: 0, duration: 450, onComplete: () => { sp.destroy(); this.liveFx--; } });
      });
    }
    this.tweens.add({ targets: [hole, rim, rg], alpha: 0, scaleX: 0.02, scaleY: 0.01, delay: 950, duration: 400, onComplete: () => { hole.destroy(); rim.destroy(); rg.destroy(); this.liveFx -= 3; } });
    v.fall = { x: fx, y: fy, t0: this.time.now };
    this.time.delayedCall(900, () => {
      const v2 = this.views.get(id); if (!v2) return;
      v2.fall = null; v2.c.setAlpha(0); this.tweens.add({ targets: v2.c, alpha: 1, duration: 600 });
      pillar(to.x, to.y, 0x9fe8ff, false);
    });
  }


  private gateObjs: Phaser.GameObjects.GameObject[] = [];
  /** Bí Cảnh Mở Cửa: cổng sáng đứng giữa sân, nhấp nháy tới khi đóng. */
  private gateFx(pos: { x: number; y: number }) {
    this.closeGateFx(true);
    const k = this.persp(pos.y), y = pos.y;
    const glow = this.add.image(pos.x, y - 40 * k, 'soft').setTint(0xffe08a).setBlendMode(Phaser.BlendModes.ADD).setDepth(y).setScale(1.5 * k, 2.6 * k).setAlpha(0);
    const door = this.add.image(pos.x, y - 40 * k, 'ring').setTint(0xfff2c0).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 1).setScale(0.28 * k, 0.78 * k).setAlpha(0);
    const floor = this.add.image(pos.x, y, 'ring').setTint(0xffd45e).setBlendMode(Phaser.BlendModes.ADD).setDepth(y - 2).setScale(0.55 * k, 0.2 * k).setAlpha(0);
    const label = this.add.text(pos.x, y - 100 * k, 'Bí Cảnh', { fontFamily: FONT, fontSize: Math.round(20 * Math.max(1, Math.min(2.2, 0.85 / this.camZoom))) + 'px', color: '#ffe9a8', stroke: '#0a0f1c', strokeThickness: 4 }).setOrigin(0.5).setDepth(9000).setAlpha(0);
    this.gateObjs = [glow, door, floor, label];
    for (const o of this.gateObjs) this.tweens.add({ targets: o, alpha: o === glow ? 0.55 : 0.95, duration: 600 });
    this.tweens.add({ targets: glow, scaleX: 1.9 * k, alpha: 0.3, duration: 700, yoyo: true, repeat: -1, delay: 600, ease: 'Sine.InOut' });
    this.tweens.add({ targets: floor, rotation: 6.28, duration: 4000, repeat: -1 });
    const spark = () => {
      if (!this.gateObjs.length) return;
      const sp = this.add.image(pos.x + (Math.random() - 0.5) * 50 * k, y - 10, 'star').setTint(0xfff2b0).setBlendMode(Phaser.BlendModes.ADD).setDepth(y + 2).setScale(0.3 + Math.random() * 0.3);
      this.tweens.add({ targets: sp, y: y - 110 * k, alpha: 0, duration: 1100, onComplete: () => sp.destroy() });
      this.time.delayedCall(150, spark);
    };
    spark();
    this.say('🌀 Bí Cảnh mở cửa! Ai chạm trước nhận thưởng', '#ffe08a');
  }

  private closeGateFx(quick = false) {
    for (const o of this.gateObjs) { this.tweens.killTweensOf(o); this.tweens.add({ targets: o, alpha: 0, duration: quick ? 10 : 700, onComplete: () => o.destroy() }); }
    this.gateObjs = [];
  }

  /** Tiên Nhân Ban Phúc: ánh vàng từ trời rót xuống người được chọn, vòng hào quang trên đầu, hoa vàng rơi, máu đầy. */
  private blessFx(id: string) {
    const e = this.sim.entities.get(id); if (!e) return;
    const p = e.pos, top = this.topY(p), gold = 0xffe08a;
    this.spotlight(id);
    this.floatText(p.x, top - 46, 'Tiên Nhân ban phúc', '#ffe9a8', 24);
    if (this.started) this.news(`✨ ${e.char.name} được Tiên Nhân ban phúc, hồi đầy HP!`, '#ffe9a8');
    const sky = this.add.image(p.x, top - 90, 'soft').setTint(gold).setBlendMode(Phaser.BlendModes.ADD).setDepth(7999).setScale(1.6, 3.4).setAlpha(0);
    this.liveFx++;
    this.tweens.add({ targets: sky, alpha: 0.75, duration: 350, yoyo: true, hold: 900, onComplete: () => { sky.destroy(); this.liveFx--; } });
    const halo = this.add.image(p.x, top - 8, 'ring').setTint(gold).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.05, 0.02).setAlpha(0.95);
    this.liveFx++;
    this.tweens.add({ targets: halo, scaleX: 0.5, scaleY: 0.18, duration: 500, ease: 'Back.Out' });
    this.tweens.add({ targets: halo, alpha: 0, duration: 700, delay: 1200, onComplete: () => { halo.destroy(); this.liveFx--; } });
    for (let i = 0; i < 26 && this.liveFx < 190; i++) {
      this.time.delayedCall(Math.random() * 1500, () => {
        const sx = p.x + (Math.random() - 0.5) * 90;
        const s = this.add.image(sx, top - 120 - Math.random() * 40, Math.random() < 0.5 ? 'star' : 'petal').setTint(Math.random() < 0.5 ? 0xfff2b0 : gold).setBlendMode(Phaser.BlendModes.ADD).setDepth(8001).setScale(0.35 + Math.random() * 0.4);
        this.liveFx++;
        this.tweens.add({ targets: s, y: p.y - 10, x: sx + (Math.random() - 0.5) * 40, alpha: 0, rotation: 3, duration: 1100 + Math.random() * 500, ease: 'Sine.In', onComplete: () => { s.destroy(); this.liveFx--; } });
      });
    }
  }

  // ---------- Đột phá + Thiên Kiếp ----------
  private kiepBusy = false;
  private bkCamUntil = 0;
  private canKiep() { return !this.kiepBusy && !this.sim.boss && !this.sim.invasion && this.started; }

  /** Cột sáng bắn thẳng lên trời: Đại Cảnh càng cao càng to, càng lâu. `major` = đột phá Đại Cảnh giới. */
  private lightPillar(x: number, y: number, realm: number, major: boolean) {
    const col = BEAM_COLORS[realm]!; // mỗi Đại Cảnh một màu cột sáng
    const H = 6000, // cả Đại Cảnh lẫn Tiểu Cảnh: bắn thẳng lên trời, vượt khỏi màn hình
      hold = major ? 3000 + realm * 220 : 3000; // cột sáng giữ ít nhất 3 giây
    const wGlow = major ? 120 + realm * 18 : 64, wCore = major ? 34 + realm * 4 : 20;
    const mk = (w: number, tint: number, alpha: number, add: boolean) => {
      const im = this.add.image(x, y, 'beam').setOrigin(0.5, 1).setTint(tint).setDepth(7999).setAlpha(alpha).setScale(w / 64, 0.02);
      if (add) im.setBlendMode(Phaser.BlendModes.ADD);
      this.liveFx++;
      this.tweens.add({ targets: im, scaleY: H / 512, duration: major ? 380 : 260, ease: 'Cubic.Out' });
      this.tweens.add({ targets: im, scaleX: (w / 64) * 1.18, duration: 260, yoyo: true, repeat: Math.floor(hold / 520), ease: 'Sine.InOut' });
      this.tweens.add({ targets: im, alpha: 0, scaleX: 0.05, delay: hold, duration: 900, onComplete: () => { im.destroy(); this.liveFx--; } });
    };
    mk(wGlow * 1.35, col, 0.6, false); // lớp màu đặc (không cộng sáng) để màu không bị nhạt thành trắng trên nền sáng
    mk(wGlow, col, 0.95, true);
    mk(wCore, 0xffffff, 0.95, true);
    // linh quang bay lên dọc cột sáng
    const n = major ? 16 + realm * 3 : 6;
    for (let i = 0; i < n && this.liveFx < 190; i++) {
      this.time.delayedCall(Math.random() * hold * 0.8, () => {
        const sx = x + (Math.random() - 0.5) * wGlow * 0.9;
        const sp = this.add.image(sx, y - 10, Math.random() < 0.5 ? 'star' : 'soft').setTint(Math.random() < 0.5 ? 0xffffff : col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8002).setScale(0.35 + Math.random() * 0.5);
        this.liveFx++;
        this.tweens.add({ targets: sp, y: y - 500 - Math.random() * 1100, x: sx + (Math.random() - 0.5) * 60, alpha: 0, rotation: Math.random() * 3, duration: 1100 + Math.random() * 900, ease: 'Quad.Out', onComplete: () => { sp.destroy(); this.liveFx--; } });
      });
    }
  }

  /** Cảnh đột phá (sau thiên kiếp nếu là Đại Cảnh): vòng sáng, cột sáng cao, chữ nổi, mưa hoa/sao toàn màn hình theo cảnh giới. */
  private breakthroughFx(id: string, realm: number, major: boolean) {
    const p = this.sim.entities.get(id)?.pos; if (!p) return;
    const col = BEAM_COLORS[realm]!;
    for (let k = 0; k < (major ? 3 : 1); k++) {
      this.time.delayedCall(k * 260, () => {
        const r = this.add.image(p.x, p.y - 4, 'ring').setTint(major ? (k === 1 ? 0xffffff : 0xffd87a) : col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.3, 0.12);
        this.tweens.add({ targets: r, scaleX: major ? 3.2 + realm * 0.25 : 1.8, scaleY: major ? 1.2 : 0.65, alpha: 0, duration: major ? 1300 : 700, onComplete: () => r.destroy() });
      });
    }
    sfx.breakthrough(major, realm);
    this.lightPillar(p.x, p.y, realm, major);
    if (major && realm >= 3 && this.camMode === 'auto' && this.started && !this.sim.boss && !this.sim.invasion && this.time.now > this.bkCamUntil) {
      // đột phá cảnh giới cao: camera dịch về người đó, lấy họ làm trung tâm (nhiều người cùng lúc thì lấy người đầu tiên)
      this.bkCamUntil = this.time.now + 5000;
      this.focusZone = false; this.focusId = id; this.shot = 'mid'; this.shotLen = this.shotT = 5;
    }
    if (major) {
      this.events.emit('shower', realm);
      this.floatText(p.x, this.topY(p) - 50, 'Đột phá!', '#ffe08a', 30);
      const bn = this.sim.entities.get(id);
      if (bn && this.started) this.events.emit('realmCard', realm, REALMS[realm]!.name, bn.char.name); // cinematic riêng từng Đại Cảnh (HUD) if (bn && this.started) this.news(`🌟 ${bn.char.name} đột phá lên ${REALMS[realm]!.name}!`, '#ffe08a');
    }
  }

  /** Một tia sét từ mép trên màn hình đánh xuống người độ kiếp (ziczac + nhánh phụ). */
  private lightningBolt(x: number, y: number, big: boolean) {
    sfx.thunder(big ? 1 : 0.5);
    const top = this.cameras.main.worldView.y - 40;
    const g = this.add.graphics().setDepth(8600).setBlendMode(Phaser.BlendModes.ADD);
    const pts: { x: number; y: number }[] = [];
    const seg = 10, len = y - top, jit = Math.max(24, len / seg * 0.5);
    for (let i = 0; i <= seg; i++) pts.push({ x: i === seg ? x : x + (Math.random() - 0.5) * 2 * jit * (1 - i / seg * 0.6), y: top + (len * i) / seg });
    const draw = (list: { x: number; y: number }[], w: number, c: number, a: number) => { g.lineStyle(w, c, a); g.beginPath(); g.moveTo(list[0]!.x, list[0]!.y); for (const q of list) g.lineTo(q.x, q.y); g.strokePath(); };
    const w = (big ? 12 : 7) / Math.max(0.5, this.camZoom) ** 0.6;
    draw(pts, w * 3, 0x6fa8ff, 0.35); draw(pts, w, 0xcfe4ff, 0.9); draw(pts, w * 0.4, 0xffffff, 1);
    for (let b = 0; b < (big ? 3 : 1); b++) { // nhánh rẽ
      const i0 = 2 + Math.floor(Math.random() * 5), st = pts[i0]!, dir = Math.random() < 0.5 ? -1 : 1;
      const br = [st]; for (let j = 1; j <= 4; j++) br.push({ x: st.x + dir * j * jit * 0.9 + (Math.random() - 0.5) * jit * 0.5, y: st.y + j * jit * 0.9 });
      draw(br, w * 0.7, 0xcfe4ff, 0.75);
    }
    this.tweens.add({ targets: g, alpha: 0, duration: big ? 380 : 220, onComplete: () => g.destroy() });
    this.impact(x, y - 30, 6, 0xcfe4ff);
  }

  /**
   * Thiên Kiếp thật (PO 29/11): sim đưa người đó vào trạng thái độ kiếp `seconds` giây; hết giờ mới lên Đại Cảnh.
   * Ai độ kiếp cũng có mây đen trên đầu, vòng khí dưới chân, sét đánh liên tục (4 + Đại Cảnh tia, tia cuối cực mạnh).
   * Một người tại một thời điểm được "toàn màn hình": trời tối, mây đen phủ, mưa, chớp, rung, camera quay về người đó.
   */
  private thienKiep(id: string, realm: number, seconds: number) {
    const e0 = this.sim.entities.get(id); if (!e0) return;
    const ms = (seconds * 1000) / this.speed;
    const main = this.canKiep();
    const col = AURA[realm]!;
    const posNow = () => this.sim.entities.get(id)?.pos ?? e0.pos;
    const bolts = 4 + realm, first = 0.18, lastAt = 0.9;
    if (main) {
      this.kiepBusy = true;
      this.spot = this.spot.filter((x) => x !== id); this.spot.unshift(id); this.shot = 'wide'; this.shotT = 0; // camera quay về người độ kiếp
      this.say(`⚡ ${e0.char.name} độ Thiên Kiếp — lên ${REALMS[realm]!.name}!`, '#cfe4ff');
      this.events.emit('kiep', realm, ms);
      this.time.delayedCall(ms, () => { this.kiepBusy = false; });
      for (let k = 0; k < Math.floor(ms / 1400); k++) this.time.delayedCall(700 + k * 1400, () => this.cameras.main.shake(260, 0.0025)); // sấm rền
    }
    // mây đen trên đầu + vòng khí dưới chân (mọi người độ kiếp đều có)
    const p0 = posNow();
    const cloud = this.add.image(p0.x, this.topY(p0) - 120, 'soft').setTint(0x0c1022).setDepth(8500).setAlpha(0).setDisplaySize(340, 150);
    const cloud2 = this.add.image(p0.x, this.topY(p0) - 110, 'soft').setTint(realm >= 6 ? 0x6a2a9a : 0x2a3a7a).setBlendMode(Phaser.BlendModes.ADD).setDepth(8501).setAlpha(0).setDisplaySize(240, 90);
    const rune = this.add.image(p0.x, p0.y, 'ring').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(3).setAlpha(0).setScale(0.9, 0.34);
    this.liveFx += 3;
    this.tweens.add({ targets: [cloud, rune], alpha: 0.95, duration: 600 });
    this.tweens.add({ targets: rune, scaleX: 1.25 + realm * 0.08, scaleY: 0.46 + realm * 0.02, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.tweens.add({ targets: cloud2, alpha: { from: 0.1, to: 0.7 }, duration: 260, yoyo: true, repeat: -1 }); // chớp trong mây
    // linh khí trời đất đổ về người độ kiếp
    const nm = Math.min(60, 14 + realm * 4);
    for (let i = 0; i < nm; i++) this.time.delayedCall(ms * 0.05 + Math.random() * ms * 0.7, () => {
      if (this.liveFx > 200) return;
      const q = posNow(), a = Math.random() * 6.28, r = 90 + Math.random() * 120;
      const m = this.add.image(q.x + Math.cos(a) * r, q.y - 30 + Math.sin(a) * r * 0.5, 'soft').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8002).setScale(0.18 + Math.random() * 0.15);
      this.liveFx++;
      this.tweens.add({ targets: m, x: q.x, y: q.y - 55, alpha: 0, duration: 700 + Math.random() * 500, ease: 'Quad.In', onComplete: () => { m.destroy(); this.liveFx--; } });
    });
    // sét: thưa lúc đầu, dày dần, tia cuối cực mạnh
    for (let i = 0; i < bolts; i++) {
      const k = bolts === 1 ? 1 : i / (bolts - 1), at = ms * (first + (lastAt - first) * Math.pow(k, 0.85)), last = i === bolts - 1;
      this.time.delayedCall(at, () => {
        const q = posNow();
        this.lightningBolt(q.x, q.y, last);
        if (last) { // tia cuối: ba tia cùng giáng + sóng xung kích
          for (const dx of [-90, 90]) this.time.delayedCall(60, () => this.lightningBolt(q.x + dx, q.y + 8, false));
          for (let w = 0; w < 3; w++) this.time.delayedCall(w * 130, () => this.impact(q.x, q.y, 8 + w * 2, w === 1 ? 0xffffff : col));
        }
        if (main) { this.events.emit('flash', last ? 1 : 0.35 + 0.4 * k); this.cameras.main.shake(last ? 520 : 170 + 90 * k, last ? 0.014 : 0.004 + 0.004 * k); }
        const v = this.views.get(id);
        if (v) { v.body.setTint(0xbfd8ff); this.time.delayedCall(150, () => v.body.clearTint()); }
      });
    }
    this.time.delayedCall(ms, () => { // hết kiếp: mây tan
      this.tweens.killTweensOf([cloud, cloud2, rune]);
      this.tweens.add({ targets: [cloud, cloud2, rune], alpha: 0, duration: 700, onComplete: () => { cloud.destroy(); cloud2.destroy(); rune.destroy(); this.liveFx -= 3; } });
    });
  }

  // ---------- Hiệu ứng ----------
  private liveFx = 0;
  private fighters = 0;
  private recovering = 0;

  /** Kỹ năng thứ r (Đại Cảnh r) mang dấu ấn của mọi kỹ năng 0..r; cấp Tiểu Cảnh chỉ đổi sát thương, không đổi hình ảnh (GDD 4.x). */
  /** Thời gian phép bay trong PvP (ms): đủ dài để mắt thấy phép đi từ người này sang người kia. */
  private flightMs(dist: number) { return Math.min(520, 220 + dist * 0.9); }

  private castSkill(from: { x: number; y: number }, to: { x: number; y: number }, realm: number, crit: boolean, hand?: { x: number; y: number }, slow = false) {
    const heavy = this.liveFx > 70; // đông người: chỉ vẽ lớp mới nhất để giữ FPS
    const first = heavy ? realm : 0;
    const sx = hand?.x ?? from.x, sy = hand?.y ?? from.y - 55, tx = to.x, ty = to.y - 55;
    const dist = Math.hypot(tx - sx, ty - sy), dur = slow ? this.flightMs(dist) : Math.min(420, 160 + dist * 0.5);
    for (let r = first; r <= realm; r++) {
      const col = SKILLS[r]!.color;
      const orb = this.add.image(sx, sy, 'soft').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.25 + r * 0.03 + (crit ? 0.15 : 0));
      this.liveFx++;
      const off = (r - realm / 2) * 6; // các lớp kế thừa lệch nhẹ để nhìn thấy đồng thời
      this.tweens.add({
        targets: orb, x: tx, y: ty + off, duration: dur, ease: r % 2 ? 'Sine.InOut' : 'Quad.In',
        onUpdate: () => { if (r === 4 || r === 8) orb.x += (Math.random() - 0.5) * 6; }, // sấm: giật
        onComplete: () => { orb.destroy(); this.liveFx--; if (r === realm) skillImpact(this, tx, ty, r, col, (d) => { this.liveFx += d; }, heavy || this.liveFx > 50); else this.impact(tx, ty, r, col); },
      });
      if (r === 7) swordVolley(this, sx, sy, tx, ty, (d) => { this.liveFx += d; }, heavy || this.liveFx > 50, dur); // vạn kiếm bay từ A sang B
    }
  }

  /** Giơ tay về phía mục tiêu rồi mới phóng chiêu từ bàn tay. */
  private raiseArm(id: string, a: { x: number; y: number }, to: { x: number; y: number }, realm: number, crit: boolean, _h: number, slow = false) {
    const v = this.views.get(id), e = this.sim.entities.get(id);
    if (!v || !e) { this.castSkill(a, to, realm, crit, undefined, slow); return; }
    const sc = this.kOf(e);
    const face = to.x >= a.x ? 1 : -1;
    e.facing = face;
    const dx = Math.abs(to.x - a.x), dy = (to.y - 55) - (a.y + SHOULDER.y * sc);
    const r = Math.max(-2.5, Math.min(-0.6, Math.atan2(-dx, dy)));
    v.cast = { until: this.time.now + 420, r };
    skillCharge(this, a.x + face * 14 * sc, a.y - 50 * sc, a.y, realm, SKILLS[realm]!.color, (d) => { this.liveFx += d; }, this.liveFx > 50);
    this.tweens.add({ targets: v.armF, scaleY: 1.12, duration: 90, yoyo: true });
    this.time.delayedCall(130, () => {
      const hand = { x: a.x + face * (SHOULDER.x - Math.sin(r) * ARM_LEN) * sc, y: a.y + (SHOULDER.y + Math.cos(r) * ARM_LEN) * sc };
      this.castSkill(a, to, realm, crit, hand, slow);
    });
  }

  private bossPulse = 0;
  /** Boss đánh trả: cầu tối bay từ Boss tới người bị đánh, Boss giật mình, người bị đánh nháy đỏ. */
  private bossStrike(id: string, p: { x: number; y: number }, dmg: number) {
    const b = this.sim.boss; if (!b) return;
    this.bossPulse = 1;
    const orb = this.add.image(b.pos.x, b.pos.y - 90, 'soft').setTint(0xff2a4a).setBlendMode(Phaser.BlendModes.ADD).setDepth(8000).setScale(0.7);
    this.liveFx++;
    this.tweens.add({ targets: orb, x: p.x, y: p.y - 50, duration: 280, ease: 'Quad.In', onComplete: () => {
      orb.destroy(); this.liveFx--;
      this.impact(p.x, p.y - 50, 5, 0xff3355);
      this.floatText(p.x, this.topY(p) - 10, `−${dmg}`, '#ff4d5e', 26, false);
      const v = this.views.get(id);
      if (v) { v.body.setTint(0xff6a6a); this.time.delayedCall(260, () => v.body.clearTint()); }
    } });
  }

  private impact(x: number, y: number, r: number, col: number) {
    const ring = this.add.image(x, y, 'ring').setTint(col).setBlendMode(Phaser.BlendModes.ADD).setDepth(8001).setScale(0.12);
    this.liveFx++;
    this.tweens.add({ targets: ring, scale: 0.4 + r * 0.04, alpha: 0, duration: 300, onComplete: () => { ring.destroy(); this.liveFx--; } });
  }

  private playFx(f: Fx) {
    const at = (id: string) => this.sim.entities.get(id)?.pos;
    if (f.t === 'hit') {
      const a = at(f.from), p = at(f.to); if (!p) return;
      if (a) this.raiseArm(f.from, a, p, f.realm, f.crit, 55, true);
      // sát thương chỉ hiện khi phép chạm người bị trúng (bay xong mới nổi số, người bị trúng nháy đỏ)
      const arrive = 130 + (a ? this.flightMs(Math.hypot(p.x - a.x, p.y - a.y)) : 130);
      this.time.delayedCall(arrive, () => {
        this.floatText(p.x + (Math.random() - 0.5) * 24, this.topY(p) - 20, `−${f.dmg}`, f.crit ? '#ff3b4e' : '#ff6b7a', f.crit ? 32 : 22, false);
        if (f.crit) this.floatText(p.x, this.topY(p) - 56, 'CHÍ MẠNG', '#ff7a5c', 18, false);
        const tv = this.views.get(f.to);
        if (tv) { tv.body.setTint(0xff6a6a); this.time.delayedCall(180, () => tv.body.clearTint()); }
      });
    } else if (f.t === 'teleport') {
      this.teleportFx(f.from, f.to, f.id);
      if (!f.from && this.started) { const n = this.sim.entities.get(f.id); if (n) this.floatComment(n.char.name, 'tham gia Tu Tiên Giới'); } // người vào game hiện trong khung chat LIVE, không chiếm chỗ của game
    } else if (f.t === 'breakthrough') {
      const p = at(f.id); if (!p) return;
      this.breakthroughFx(f.id, Math.min(9, f.realm), f.kind === 'realm'); // Đại Cảnh: chỉ đến sau khi độ kiếp xong (kiepStart đã chạy Thiên Kiếp)
    } else if (f.t === 'kiepStart') {
      if (this.time.now > 2500) this.thienKiep(f.id, Math.min(9, f.realm), f.seconds);
    } else if (f.t === 'duelEnd') {
      const w = at(f.winner), l = at(f.loser);
      if (w) this.floatText(w.x, this.topY(w) - 40, `+${f.gain} Tu Vi`, '#5ee08a', 22);
      if (l && f.loss) this.floatText(l.x, this.topY(l) - 40, `−${f.loss} Tu Vi`, '#c58bff', 20);
      const we = this.sim.entities.get(f.winner), le = this.sim.entities.get(f.loser);
      if (we && le) {
        if (w) this.floatText(w.x, this.topY(w) - 78, `${we.char.name} đã thắng ${le.char.name} trong trận đấu pháp`, '#ffffff', 20);
        if ([3, 5, 10, 20, 50].includes(we.char.pvpWins)) {
          this.news(`🔥 ${we.char.name} đã thắng ${we.char.pvpWins} trận đấu pháp!`, '#ffb36b');
          if (w) this.floatText(w.x, this.topY(w) - 116, `🔥 Thắng ${we.char.pvpWins} trận!`, '#ffb36b', 22);
        }
      }
    } else if (f.t === 'bossSpawn') { if (f.moon) { this.events.emit('moon', true); this.say('🌑 TRĂNG MÁU! Boss mạnh gấp đôi, thưởng gấp đôi', '#ff6b7a'); } this.say(`${f.name} giáng thế!`, '#ff9fb2'); this.news(`⚠ ${f.name} · ${REALMS[f.type]!.name} giáng thế! Cùng nhau hạ Boss!`, '#ff9fb2'); }
    else if (f.t === 'bossHit') {
      const b = this.sim.boss, a = at(f.from); if (!b) return;
      if (a) this.raiseArm(f.from, a, { x: b.pos.x + (Math.random() - 0.5) * 120, y: b.pos.y + 20 }, f.realm, f.crit, 55);
      this.time.delayedCall(280, () => this.floatText(b.pos.x + (Math.random() - 0.5) * 220, b.pos.y - 150 - Math.random() * 40, `−${f.dmg}`, f.crit ? '#ff3b4e' : '#ff8a5c', f.crit ? 30 : 22, false));
    } else if (f.t === 'invHit') {
      const a = at(f.from), p = at(f.to); if (!p) return;
      if (a) this.raiseArm(f.from, a, p, f.realm, f.crit, 55);
      if (this.liveFx < 120) this.time.delayedCall(260, () => this.floatText(p.x + (Math.random() - 0.5) * 24, this.topY(p) - 20, `−${f.dmg}`, f.side === 'demon' ? '#d9a8ff' : '#7fe3ff', f.crit ? 28 : 18, false));
    } else if (f.t === 'arenaStart') {
      this.say(`🏟 Lôi Đài ${REALMS[f.realm]?.name ?? ''} khai mở! ${f.ids.length} người tranh ngôi`, '#ffe08a');
    } else if (f.t === 'arenaMatch') {
      const A = this.sim.entities.get(f.a), B = this.sim.entities.get(f.b);
      const lab = f.round === f.rounds ? 'CHUNG KẾT' : f.round === f.rounds - 1 && f.rounds > 1 ? 'BÁN KẾT' : `Vòng ${f.round}`;
      if (A && B) {
        this.focusZone = false; this.focusId = f.a; this.shot = 'mid'; this.shotT = this.shotLen = 12; this.bkCamUntil = this.time.now + 12000;
        this.floatText((A.pos.x + B.pos.x) / 2, Math.min(this.topY(A.pos), this.topY(B.pos)) - 60, `🏟 ${lab}: ${A.char.name} ⚔ ${B.char.name}`, '#ffe08a', 22);
      }
    } else if (f.t === 'arenaEnd') {
      const C = f.champion ? this.sim.entities.get(f.champion) : undefined;
      if (C) { this.floatText(C.pos.x, this.topY(C.pos) - 60, `🏆 Quán quân Lôi Đài: ${C.char.name}`, '#ffe08a', 26); this.lightPillar(C.pos.x, C.pos.y, 6, true); this.focusId = C.char.id; this.shotT = this.shotLen = 6; }
      this.say(C ? `🏆 ${C.char.name} đoạt Quán quân Lôi Đài (+${f.reward} Tu Vi thưởng)` : 'Lôi Đài kết thúc', '#ffe08a');
    } else if (f.t === 'gateOpen') {
      this.gateFx(f.pos);
    } else if (f.t === 'gateClaim') {
      const gp = this.sim.gate?.pos, ep = at(f.id);
      if (ep) this.floatText(ep.x, this.topY(ep) - 40, f.first ? 'Vào Bí Cảnh đầu tiên!' : 'Vào Bí Cảnh', f.first ? '#ffe08a' : '#bff3ff', f.first ? 22 : 18);
      if (gp) this.impact(gp.x, gp.y - 30, 3, 0xffe08a);
    } else if (f.t === 'gateClose') {
      this.closeGateFx();
      if (f.claimed > 0) this.say(`🌀 Bí Cảnh đóng: ${f.claimed} người nhận ${f.reward} Tu Vi`, '#ffe08a');
    } else if (f.t === 'bless') {
      this.blessFx(f.id);
    } else if (f.t === 'invStart') {
      this.say('MA TÔN XUẤT THẾ!', '#c58bff');
      this.news(`☠ Ma Tôn Xuất Thế! ${f.demons} Tu sĩ bị ma khí xâm chiếm, ${f.humans} Tu sĩ còn tỉnh táo`, '#c58bff');
    } else if (f.t === 'invResult') {
      this.say(f.winner === 'human' ? 'TU SĨ CHIẾN THẮNG!' : 'MA TÔN THẮNG THẾ!', f.winner === 'human' ? '#9fe8ff' : '#c58bff');
      this.news(f.winner === 'human' ? '⚔ Tu sĩ đã đánh bại Ma Tôn!' : '☠ Ma Tôn thắng thế!', f.winner === 'human' ? '#9fe8ff' : '#c58bff');
    } else if (f.t === 'invEnd') {
      this.say('TIÊN ĐẾ GIÁNG LÂM', '#ffe9a0');
      this.news(f.winner === 'human' ? `✨ Tiên Đế giáng lâm, ma khí tan biến (+${f.reward} Tu Vi chia theo sát thương)` : `✨ Tiên Đế giáng lâm giải trừ ma khí (+${f.reward} Tu Vi chia theo sát thương)`, '#ffe9a0');
      const te = f.top ? this.sim.entities.get(f.top) : undefined;
      if (te) this.news(`💥 ${te.char.name} gây sát thương cao nhất trận Ma Tôn: ${f.topDmg}`, '#ffb36b');
      const v = this.sim.invasion;
      if (v) {
        const win = f.winner === 'human' ? v.humans : v.demons;
        let n = 0;
        for (const [id, d] of v.damage) {
          const p = at(id); if (!p || n++ > 30) continue;
          const amt = Math.floor(d * (win.has(id) ? INVASION.winMul : INVASION.loseMul));
          if (amt > 0) this.time.delayedCall(Math.random() * 1200, () => this.floatText(p.x, this.topY(p) - 30, `+${amt} Tu Vi`, win.has(id) ? '#ffe08a' : '#9fe8ff', 20));
        }
      }
    } else if (f.t === 'bossHurt') {
      const p = at(f.to); if (p) this.bossStrike(f.to, p, f.dmg);
    } else if (f.t === 'bossEnd') {
      this.events.emit('moon', false);
      this.say(f.killed ? `Hạ ${f.name}! Chia thưởng Tu Vi` : `${f.name} biến mất`, f.killed ? '#ffd87a' : '#b8c4d6');
      if (f.killed) {
        this.news(`🏆 Tu Tiên Giới đã hạ ${f.name}! Tu Vi được chia theo công sức.`, '#ffd87a');
        const te = f.top ? this.sim.entities.get(f.top) : undefined;
        if (te) this.news(`💥 ${te.char.name} gây sát thương cao nhất lên Boss: ${f.topDmg}`, '#ffb36b');
      } else this.news(`${f.name} đã biến mất. Lần sau hãy cùng nhau mạnh hơn!`, '#b8c4d6');
      
    }
  }

  private floatText(x: number, y: number, s: string, color: string, size: number, bold = true) {
    const fz = Math.max(1, Math.min(2.4, 0.85 / this.camZoom)); // camera xa thì số nổi phải to hơn mới đọc được
    const t = this.add.text(x, y, s, { fontFamily: FONT, fontSize: Math.round(size * fz) + 'px', color, stroke: '#0a0f1c', strokeThickness: bold ? 5 : 3, fontStyle: bold ? 'bold' : 'normal' }).setOrigin(0.5).setDepth(9200);
    this.tweens.add({ targets: t, y: y - 50, alpha: 0, duration: 1000, ease: 'Cubic.Out', onComplete: () => t.destroy() });
  }

  private drawBoss() {
    const b = this.sim.boss;
    if (!b) { this.bossSprite?.destroy(); this.bossSprite = undefined; return; }
    if (!this.bossSprite) this.bossSprite = this.add.image(b.pos.x, b.pos.y - 30, 'boss').setOrigin(0.5, 0.9).setDepth(b.pos.y);
    const t = this.time.now / 1000;
    this.bossPulse = Math.max(0, this.bossPulse - 0.06);
    this.bossSprite.setScale(0.6 + Math.sin(t * 2) * 0.015 + this.bossPulse * 0.07, 0.6 + Math.cos(t * 2) * 0.02 - this.bossPulse * 0.035).setTint(b.hp / b.maxHp < 0.3 ? 0xff8888 : b.moon ? 0xff9a9a : 0xffffff);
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
    for (const m of this.motes) {
      m.s.y -= m.vy * dt; m.s.x += Math.sin(t * 0.7 + m.ph) * 8 * dt;
      m.s.setAlpha(0.25 + 0.4 * Math.abs(Math.sin(t * 0.9 + m.ph)));
      if (m.s.y < 330) { m.s.y = 1080; m.s.x = Math.random() * 1920; }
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
    const prev = this.topIds;
    this.topIds = new Set(top.map((r) => r.id));
    this.topFirst = top[0]?.id ?? '';
    if (this.started && prev.size) for (const r of top) if (!prev.has(r.id)) {
      this.news(`📈 ${r.name} vừa lọt vào Top 10 Tu Tiên!`, '#ffe08a');
      const ep = this.sim.entities.get(r.id)?.pos; if (ep) this.floatText(ep.x, this.topY(ep) - 100, '📈 Lọt Top 10!', '#ffe08a', 22); // nổi trên đầu rồi tan, như tin thắng
    }
    const lines = ['TOP 10 TU TIÊN'];
    top.forEach((r, i) => lines.push(`${i + 1}. ${r.name}  ·  ${realmLabel(r.tuvi)}`));
    this.boardRows = lines;
    this.infoLine = (`Mô phỏng nội bộ · ${this.sim.entities.size} tu sĩ · ${this.sim.duelsFinished} trận PvP · Boss hạ: ${this.sim.bossesKilled} · b16`);
    this.pickFocus();
  }
}
