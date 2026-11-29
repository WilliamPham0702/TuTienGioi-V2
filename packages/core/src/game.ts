import { ARENA, BI_CANH, BLESS, BLOOD_MOON, BOSS, BOSS_NAMES, COMBAT, DUEL, INVASION, KIEP, LINH_KHI_RAIN, REALMS, TU_VI, WORLD, ZONE } from './config';
import { addTuVi, applyPvpResult, createCharacter, linhCanMult, type Breakthrough, type Character } from './character';
import { attackPower, castSeconds, heartPower, hitDamage } from './combat';
import { maxHp, posOf, speedMul } from './realm';
import { makeRng, type Rng } from './rng';
import { clampWorld, inZone, isWalkable, nearestWalkable, randomWalkable, stepToward, WORLD_CENTER, ZONE_EXIT, ZONE_SEATS, type Vec } from './world';

export type GameEvent =
  | { id: string; type: 'join'; userId: string; name: string }
  | { id: string; type: 'leave'; userId: string }
  | { id: string; type: 'hearts'; userId: string; count: number };

/** wander: khám phá/tìm trận; meet: đi tới đối thủ; fight: PvP; boss: đánh Boss; recover: ngồi luyện công trong Khu Tu Luyện; exit: đi ra khỏi khu; event: tham gia sự kiện Ma Vực Sâm Lấn; kiep: đang độ Thiên Kiếp (đứng yên, xong mới lên Đại Cảnh). */
export type Mode = 'wander' | 'meet' | 'fight' | 'boss' | 'recover' | 'exit' | 'event' | 'kiep';

export interface Entity {
  char: Character;
  pos: Vec;
  target: Vec;
  seat: number; // chỗ ngồi trong Khu Tu Luyện (-1 nếu không ngồi)
  sitT: number; // giây còn phải ngồi (người mới xuất hiện)
  cool: number; // giây nghỉ trước khi được ghép trận tiếp
  mode: Mode;
  facing: 1 | -1;
  foe: Entity | null;
  castTimer: number;
  fightT: number;
  hearts: { t: number; n: number }[]; // tim của chính người này trong cửa sổ gần nhất
  demon: boolean; // đang bị Ma Vực xâm chiếm (chỉ trong sự kiện)
  kiep: { t: number; total: number; to: number } | null; // đang độ kiếp để lên Đại Cảnh `to`
  pendingTuVi: number; // Tu Vi kiếm được trong lúc chờ/độ kiếp, cộng sau khi độ kiếp xong
}

export type InvasionPhase = 'infect' | 'form' | 'battle' | 'bless';
export type Side = 'human' | 'demon';

/** Trạng thái sự kiện Ma Vực Sâm Lấn. */
export interface InvasionState {
  phase: InvasionPhase;
  t: number;
  elapsed: number;
  humans: Set<string>;
  demons: Set<string>;
  hp: Record<Side, number>; // tổng HP còn lại của mỗi bên
  maxHp: Record<Side, number>;
  power: Record<Side, number>; // lực chiến (tổng công lực)
  damage: Map<string, number>; // sát thương đã gây của từng người
  scale: number;
  winner: Side | null;
  reward: number; // tổng Tu Vi đã phát (sau khi kết thúc)
}

export interface BossState {
  type: number;
  name: string;
  hp: number;
  maxHp: number;
  pos: Vec;
  elapsed: number;
  hitTimer: number;
  damageScale: number;
  moon: boolean; // Trăng Máu: Boss mạnh gấp đôi, thưởng gấp đôi
  pool: number;
  attacked: boolean;
  damage: Map<string, number>;
  ring: Map<string, Vec>;
  ringRadius: number;
}

/** Sự kiện để client vẽ. `realm`/`sub` của người tung giúp chọn hiệu ứng kỹ năng kế thừa. */
export type Fx =
  | { t: 'hit'; from: string; to: string; dmg: number; crit: boolean; realm: number; sub: number }
  | { t: 'kiepStart'; id: string; realm: number; seconds: number } // bắt đầu độ kiếp để lên Đại Cảnh `realm`
  | { t: 'breakthrough'; id: string; kind: Breakthrough['kind']; realm: number }
  | { t: 'teleport'; id: string; from: Vec | null; to: Vec } // biến mất ở `from` (null = mới xuất hiện), hiện ở `to`
  | { t: 'duelEnd'; winner: string; loser: string; gain: number; loss: number }
  | { t: 'bossSpawn'; name: string; type: number; moon: boolean }
  | { t: 'bossHit'; from: string; dmg: number; crit: boolean; realm: number; sub: number }
  | { t: 'bossHurt'; to: string; dmg: number }
  | { t: 'bossEnd'; killed: boolean; name: string; top: string | null; topDmg: number }
  | { t: 'arenaStart'; realm: number; ids: string[] }
  | { t: 'arenaMatch'; a: string; b: string; round: number; rounds: number }
  | { t: 'arenaEnd'; champion: string | null; runnerUp: string | null; reward: number }
  | { t: 'gateOpen'; pos: Vec; seconds: number }
  | { t: 'gateClaim'; id: string; first: boolean }
  | { t: 'gateClose'; claimed: number; reward: number }
  | { t: 'bless'; id: string; hpBefore: number }
  | { t: 'rainStart'; seconds: number }
  | { t: 'rainEnd' }
  | { t: 'invStart'; humans: number; demons: number }
  | { t: 'invHit'; from: string; to: string; side: Side; dmg: number; crit: boolean; realm: number; sub: number }
  | { t: 'invEnd'; winner: Side; humans: number; demons: number; top: string | null; topDmg: number; reward: number };

const keyOf = (x: number, y: number, size: number) => Math.floor(x / size) * 4096 + Math.floor(y / size);

export class Game {
  readonly rng: Rng;
  time = 0;
  readonly entities = new Map<string, Entity>();
  readonly offline = new Map<string, Character>(); // rời LIVE: tạm dừng và lưu (GDD 3.3)
  boss: BossState | null = null;
  invasion: InvasionState | null = null;
  invasionsDone = 0;
  private nextInvasionAt: number;
  private nextBlessAt: number;
  private nextGateAt: number;
  private nextArenaAt: number;
  /** Lôi Đài đang diễn ra (null nếu không). */
  arena: { realm: number; queue: string[]; winners: string[]; current: [string, string] | null; round: number; rounds: number; t: number; lastLoser: string | null; runnerUp: string | null } | null = null;
  /** Bí Cảnh đang mở (null nếu không). */
  gate: { pos: Vec; until: number; goers: Set<string>; claimed: string[] } | null = null;
  fx: Fx[] = [];
  duelsFinished = 0;
  bossesKilled = 0;
  private seen = new Set<string>();
  private pairTimer = 0;
  private nextBossAt: number;
  private secClock = 0;
  private liveHearts: { t: number; n: number }[] = []; // tổng tim toàn LIVE
  private rainWin: { t: number; n: number }[] = [];
  private rainUntil = 0;
  private rainReadyAt = 0;
  /** Mưa Linh Khí đang diễn ra (Tu Vi từ tim nhân đôi). */
  get raining() { return this.rainUntil > this.time; }
  private lastRingCount = -1;
  private seats: (string | null)[] = ZONE_SEATS.map(() => null);

  constructor(seed = 1, public bossEnabled = true, public invasionEnabled = bossEnabled) {
    this.rng = makeRng(seed);
    this.nextInvasionAt = INVASION.minSpawnGap + this.expo(INVASION.meanSpawnSeconds - INVASION.minSpawnGap);
    this.nextBossAt = BOSS.minSpawnGap + this.expo(BOSS.meanSpawnSeconds - BOSS.minSpawnGap);
    this.nextArenaAt = ARENA.minSpawnGap + this.expo(ARENA.meanSpawnSeconds - ARENA.minSpawnGap);
    this.nextGateAt = BI_CANH.minSpawnGap + this.expo(BI_CANH.meanSpawnSeconds - BI_CANH.minSpawnGap);
    this.nextBlessAt = BLESS.minSpawnGap + this.expo(BLESS.meanSpawnSeconds - BLESS.minSpawnGap);
  }

  private expo(mean: number) { return -Math.log(1 - this.rng()) * mean; }

  // ---------- Sự kiện vào ----------
  /** Xử lý sự kiện; trả false nếu ID đã xử lý (chống xử lý trùng). */
  handle(ev: GameEvent): boolean {
    if (this.seen.has(ev.id)) return false;
    this.seen.add(ev.id);
    if (this.seen.size > 200_000) this.seen.clear();
    if (ev.type === 'join') this.join(ev.userId, ev.name);
    else if (ev.type === 'leave') this.leave(ev.userId);
    else {
      const e = this.entities.get(ev.userId);
      if (e && ev.count > 0) {
        this.gain(e, TU_VI.perHeart * linhCanMult(e.char.linhCan) * ev.count * (this.raining ? LINH_KHI_RAIN.mul : 1));
        e.hearts.push({ t: this.time, n: ev.count });
        this.liveHearts.push({ t: this.time, n: ev.count });
        this.rainWin.push({ t: this.time, n: ev.count });
        this.rainWin = this.rainWin.filter((h) => this.time - h.t <= LINH_KHI_RAIN.windowSeconds);
        if (!this.raining && this.time >= this.rainReadyAt && this.rainWin.reduce((a, h) => a + h.n, 0) >= LINH_KHI_RAIN.threshold) this.startRain();
      }
    }
    return true;
  }

  load(c: Character) { this.offline.set(c.id, c); }

  private join(id: string, name: string) {
    const ex = this.entities.get(id);
    if (ex) { ex.char.name = name; return; }
    let c = this.offline.get(id);
    if (c) { this.offline.delete(id); c.name = name; c.online = true; }
    else c = createCharacter(id, name, this.rng);
    const e: Entity = { char: c, pos: { x: 0, y: 0 }, target: { x: 0, y: 0 }, seat: -1, sitT: 0, cool: 0, mode: 'recover', facing: 1, foe: null, castTimer: this.rng() * 3, fightT: 0, hearts: [], demon: false, kiep: null, pendingTuVi: 0 };
    this.entities.set(id, e);
    this.toZone(e, null); // người mới (hoặc quay lại LIVE) luôn xuất hiện ở Khu Tu Luyện
    const full = c.hp >= maxHp(posOf(c.tuvi)) - 1e-6;
    e.sitT = full ? ZONE.newcomerSit : 0; // HP chưa đầy thì ngồi hồi đủ rồi mới ra
  }

  /** Biến về Khu Tu Luyện, ngồi vào một chỗ trống (hết chỗ thì ngồi chen nhẹ). */
  private toZone(e: Entity, from: Vec | null) {
    this.releaseSeat(e);
    const free: number[] = []; this.seats.forEach((o, k) => { if (o === null) free.push(k); });
    let i = free.length ? free[Math.floor(this.rng() * free.length)]! : -1; // chọn chỗ trống ngẫu nhiên để ngồi rải đều, không dồn một hàng
    let pos: Vec;
    if (i >= 0) { this.seats[i] = e.char.id; pos = { ...ZONE_SEATS[i]! }; }
    else { i = -1; const a = ZONE_SEATS[Math.floor(this.rng() * ZONE_SEATS.length)]!; pos = { x: a.x + (this.rng() - 0.5) * 20, y: a.y + (this.rng() - 0.5) * 12 }; }
    e.seat = i; e.pos = pos; e.target = { ...pos }; e.mode = 'recover'; e.foe = null; e.fightT = 0; e.sitT = 0;
    this.fx.push({ t: 'teleport', id: e.char.id, from: from ? { ...from } : null, to: { ...pos } });
  }

  private releaseSeat(e: Entity) {
    if (e.seat >= 0 && this.seats[e.seat] === e.char.id) this.seats[e.seat] = null;
    e.seat = -1;
  }

  private leave(id: string) {
    const e = this.entities.get(id);
    if (!e) return;
    if (e.foe) { e.foe.foe = null; e.foe.mode = 'wander'; e.foe.fightT = 0; }
    this.releaseSeat(e);
    if (e.pendingTuVi > 0 || e.kiep) { e.kiep = null; const pend = e.pendingTuVi; e.pendingTuVi = 0; addTuVi(e.char, pend + 2 * KIEP.eps); } // rời LIVE giữa chừng: lưu Tu Vi chờ vào nhân vật (lên cảnh giới luôn, không còn người xem)
    e.char.online = false;
    this.offline.set(id, e.char);
    this.entities.delete(id);
    this.boss?.ring.delete(id);
    if (this.invasion) { this.invasion.humans.delete(id); this.invasion.demons.delete(id); }
    e.demon = false;
  }

  private gain(e: Entity, amount: number) { this.grantTuVi(e, amount); }

  /**
   * Cộng Tu Vi có kiểm soát Đại Cảnh (PO 29/11): Tu Vi dừng sát ngưỡng Đại Cảnh kế tiếp, phần dư chờ độ kiếp xong mới cộng.
   * `crossing` chỉ dùng khi vừa độ kiếp xong: cho vượt đúng một ngưỡng.
   */
  private grantTuVi(e: Entity, amount: number, crossing = false) {
    if (amount <= 0) return;
    const c = e.char;
    if (!crossing && (e.kiep || e.pendingTuVi > 0)) { e.pendingTuVi += amount; return; }
    const r = posOf(c.tuvi).realm, g = Math.max(crossing ? r + 1 : r, KIEP.minRealm - 1); // g = Đại Cảnh có ngưỡng cần độ kiếp kế tiếp
    const ceiling = g >= REALMS.length - 1 ? Infinity : REALMS[g]!.cap - KIEP.eps; // các Đại Cảnh trước Đại Cảnh số minRealm lên thẳng, không chờ kiếp
    const add = Math.min(amount, ceiling - c.tuvi);
    if (add > 0) for (const b of addTuVi(c, add)) this.fx.push({ t: 'breakthrough', id: c.id, kind: b.kind, realm: b.to.realm });
    if (amount - add > 1e-9) e.pendingTuVi += amount - add;
  }

  private startKiep(e: Entity) {
    const to = posOf(e.char.tuvi).realm + 1, total = KIEP.baseSeconds + KIEP.perRealm * to;
    e.mode = 'kiep'; e.kiep = { t: 0, total, to }; e.foe = null; e.target = { ...e.pos };
    this.fx.push({ t: 'kiepStart', id: e.char.id, realm: to, seconds: total });
  }

  private finishKiep(e: Entity) {
    e.kiep = null; e.mode = 'wander'; e.cool = DUEL.cooldown * (0.6 + this.rng() * 1.2);
    this.newTarget(e);
    const pend = e.pendingTuVi; e.pendingTuVi = 0;
    this.grantTuVi(e, pend + 2 * KIEP.eps, true); // lên Đại Cảnh mới; nếu còn dư vượt cả Đại Cảnh kế tiếp thì lại chờ độ kiếp tiếp
  }

  allCharacters(): Character[] { return [...this.entities.values()].map((e) => e.char).concat([...this.offline.values()]); }
  online(): Character[] { return [...this.entities.values()].map((e) => e.char); }
  drainFx(): Fx[] { const f = this.fx; this.fx = []; return f; }

  /** Tim trong cửa sổ gần nhất (giây). */
  private recent(log: { t: number; n: number }[]): number {
    const lo = this.time - COMBAT.heartWindow;
    while (log.length && log[0]!.t < lo) log.shift();
    let s = 0;
    for (const h of log) s += h.n;
    return s;
  }
  /** Mở Lôi Đài: chọn Đại Cảnh có đủ người (ưu tiên Đại Cảnh cao nhất đủ điều kiện), lấy Top 8 hoặc Top 4. Trả true nếu mở được. */
  startArena(): boolean {
    if (this.arena || this.boss || this.invasion || this.gate) return false;
    const byRealm = new Map<number, Entity[]>();
    for (const e of this.entities.values()) if (e.mode === 'wander' && e.char.hp > 0) { const k = posOf(e.char.tuvi).realm; (byRealm.get(k) ?? byRealm.set(k, []).get(k)!).push(e); }
    const realms = [...byRealm.entries()].filter(([, l]) => l.length >= ARENA.minEntrants).sort((a, b) => b[0] - a[0]);
    if (!realms.length) return false;
    this.nextArenaAt = this.time + ARENA.minSpawnGap + this.expo(ARENA.meanSpawnSeconds - ARENA.minSpawnGap);
    const [realm, list] = realms[0]!;
    list.sort((a, b) => b.char.tuvi - a.char.tuvi);
    const n = list.length >= ARENA.maxEntrants ? ARENA.maxEntrants : 4;
    const ids = list.slice(0, n).map((e) => e.char.id);
    // sắp cặp 1-8, 2-7...: hạt giống mạnh gặp nhau muộn
    const order: string[] = [];
    for (let i = 0; i < n / 2; i++) order.push(ids[i]!, ids[n - 1 - i]!);
    this.arena = { realm, queue: order, winners: [], current: null, round: 1, rounds: Math.log2(n), t: 0, lastLoser: null, runnerUp: null };
    for (const id of ids) { const e = this.entities.get(id)!; e.char.hp = maxHp(posOf(e.char.tuvi)); }
    this.fx.push({ t: 'arenaStart', realm, ids });
    return true;
  }

  private tickArena(dt: number) {
    const a = this.arena!;
    if (this.boss || this.invasion) { this.arena = null; return; }
    if (a.current) {
      a.t += dt;
      const [x, y] = a.current.map((id) => this.entities.get(id)) as [Entity | undefined, Entity | undefined];
      if (!x || !y) { // một người rời LIVE: người còn lại thắng
        const win = x ?? y; this.arenaMatchDone(win ? win.char.id : null, (x ? y : x)?.char.id ?? a.current[x ? 1 : 0]); return;
      }
      if (x.mode === 'wander' && y.mode === 'wander') { x.mode = y.mode = 'meet'; x.foe = y; y.foe = x; } // bị gián đoạn: ghép lại
      if (a.t > ARENA.matchTimeout * 3) { // chặn kẹt: bên nhiều HP% hơn thắng
        const pa = x.char.hp / maxHp(posOf(x.char.tuvi)), pb = y.char.hp / maxHp(posOf(y.char.tuvi));
        const [w, l] = pa >= pb ? [x, y] : [y, x];
        this.cancelPair(x); this.arenaMatchDone(w.char.id, l.char.id);
      }
      return;
    }
    while (a.queue.length >= 2) {
      const e1 = this.entities.get(a.queue.shift()!), e2 = this.entities.get(a.queue.shift()!);
      if (e1 && e2) {
        for (const e of [e1, e2]) { if (e.mode !== 'wander') { e.mode = 'wander'; e.foe = null; } e.char.hp = maxHp(posOf(e.char.tuvi)); e.cool = 0; }
        e1.mode = e2.mode = 'meet'; e1.foe = e2; e2.foe = e1;
        a.current = [e1.char.id, e2.char.id]; a.t = 0;
        this.fx.push({ t: 'arenaMatch', a: e1.char.id, b: e2.char.id, round: a.round, rounds: a.rounds });
        return;
      }
      const alive = e1 ?? e2; if (alive) a.winners.push(alive.char.id); // đối thủ vắng mặt: đi tiếp
    }
    if (a.queue.length === 1) { a.winners.push(a.queue.shift()!); }
    if (a.winners.length >= 2) { a.queue = a.winners; a.winners = []; a.round++; }
    else if (a.winners.length === 1) this.endArena(a.winners[0]!);
    else this.endArena(null);
  }

  private arenaMatchDone(winner: string | null, loser: string | null | undefined) {
    const a = this.arena; if (!a || !a.current) return;
    if (!a.current.includes(winner ?? '') || (loser && !a.current.includes(loser))) return; // trận này không thuộc Lôi Đài
    if (winner) a.winners.push(winner);
    a.lastLoser = loser ?? null;
    if (a.round === a.rounds && a.queue.length === 0) a.runnerUp = loser ?? null;
    a.current = null; a.t = 0;
    if (a.queue.length === 0 && a.winners.length === 1) a.runnerUp = loser ?? a.runnerUp; // trận chung kết
  }

  private endArena(champ: string | null) {
    const a = this.arena!; this.arena = null;
    let reward = 0;
    const give = (id: string | null, frac: number) => {
      const e = id ? this.entities.get(id) : undefined; if (!e) return;
      const amt = Math.floor(REALMS[a.realm]!.cap * frac); this.gain(e, amt); reward += amt;
    };
    give(champ, ARENA.championCapFrac); give(a.runnerUp, ARENA.runnerUpCapFrac);
    this.fx.push({ t: 'arenaEnd', champion: champ, runnerUp: a.runnerUp, reward });
  }

  /** Mở Bí Cảnh ở chỗ ngẫu nhiên; những người đi dạo gần nhất bị thu hút. Trả true nếu mở được. */
  startGate(): boolean {
    this.nextGateAt = this.time + BI_CANH.minSpawnGap + this.expo(BI_CANH.meanSpawnSeconds - BI_CANH.minSpawnGap);
    if (this.gate || this.boss || this.invasion) return false;
    const walkers = [...this.entities.values()].filter((e) => e.mode === 'wander' && e.char.hp > 0);
    if (!walkers.length) return false;
    const pos = nearestWalkable({ x: 500 + this.rng() * 900, y: 420 + this.rng() * 360 });
    walkers.sort((a, b) => Math.hypot(a.pos.x - pos.x, a.pos.y - pos.y) - Math.hypot(b.pos.x - pos.x, b.pos.y - pos.y));
    const n = Math.max(1, Math.min(BI_CANH.goerMax, Math.round(walkers.length * BI_CANH.goerFrac)));
    this.gate = { pos, until: this.time + BI_CANH.openSeconds, goers: new Set(walkers.slice(0, n).map((e) => e.char.id)), claimed: [] };
    this.fx.push({ t: 'gateOpen', pos: { ...pos }, seconds: BI_CANH.openSeconds });
    return true;
  }

  private tickGate() {
    const g = this.gate!;
    for (const id of [...g.goers]) {
      const e = this.entities.get(id);
      if (!e) { g.goers.delete(id); continue; }
      if (e.mode !== 'wander') continue; // đang đấu/độ kiếp/Boss thì tạm không đi
      if (Math.hypot(e.pos.x - g.pos.x, e.pos.y - g.pos.y) <= BI_CANH.touchRadius) {
        g.goers.delete(id); g.claimed.push(id); this.newTarget(e);
        this.fx.push({ t: 'gateClaim', id, first: g.claimed.length === 1 });
      }
    }
    if (this.boss || this.invasion || this.time >= g.until || (!g.goers.size && g.claimed.length)) this.closeGate();
  }

  private closeGate() {
    const g = this.gate!; this.gate = null;
    const n = g.claimed.length; let total = 0;
    const mul = Math.min(BI_CANH.groupMax, 1 + BI_CANH.groupBonus * Math.max(0, n - 1));
    g.claimed.forEach((id, i) => {
      const e = this.entities.get(id); if (!e) return;
      const amt = Math.floor(REALMS[posOf(e.char.tuvi).realm]!.cap * BI_CANH.capFrac * mul * (i === 0 ? 1 + BI_CANH.firstBonus : 1));
      this.gain(e, amt); total += amt;
    });
    this.fx.push({ t: 'gateClose', claimed: n, reward: total });
  }

  /** Tiên Nhân Ban Phúc: chọn ngẫu nhiên một người đang yếu (đang đi dạo/đấu, HP dưới ngưỡng) hồi đầy HP. Trả true nếu có người được ban. */
  startBless(): boolean {
    this.nextBlessAt = this.time + BLESS.minSpawnGap + this.expo(BLESS.meanSpawnSeconds - BLESS.minSpawnGap);
    const weak = [...this.entities.values()].filter((e) => (e.mode === 'wander' || e.mode === 'fight') && e.char.hp > 0 && e.char.hp / maxHp(posOf(e.char.tuvi)) < BLESS.hpBelow);
    if (!weak.length) return false;
    const e = weak[Math.floor(this.rng() * weak.length)]!;
    const m = maxHp(posOf(e.char.tuvi));
    this.fx.push({ t: 'bless', id: e.char.id, hpBefore: e.char.hp / m });
    e.char.hp = m;
    return true;
  }

  /** Bắt đầu Mưa Linh Khí (tự động khi đủ tim; hoặc gọi tay để thử). */
  startRain() {
    this.rainUntil = this.time + LINH_KHI_RAIN.durationSeconds;
    this.rainReadyAt = this.rainUntil + LINH_KHI_RAIN.cooldownSeconds;
    this.rainWin = [];
    this.fx.push({ t: 'rainStart', seconds: LINH_KHI_RAIN.durationSeconds });
  }

  liveHeartsRecent() { return this.recent(this.liveHearts); }

  // ---------- Vòng lặp ----------
  tick(dt = WORLD.tick) {
    this.time += dt;
    this.secClock += dt;
    if (this.secClock >= 1) { // Tu Vi theo thời gian LIVE: kể cả khi đang hồi phục hoặc đánh Boss (GDD 7.3)
      const s = Math.floor(this.secClock);
      this.secClock -= s;
      for (const e of this.entities.values()) this.gain(e, TU_VI.perSecond * linhCanMult(e.char.linhCan) * s);
    }
    if (this.bossEnabled && !this.boss && !this.invasion && !this.gate && !this.arena && this.time >= this.nextArenaAt && !this.startArena()) this.nextArenaAt = this.time + 20; // chưa đủ người rảnh: thử lại sau 20 giây
    if (this.arena) this.tickArena(dt);
    if (this.bossEnabled && !this.boss && !this.invasion && !this.gate && !this.arena && this.time >= this.nextGateAt && this.entities.size >= BI_CANH.minPlayers) this.startGate();
    if (this.gate) this.tickGate();
    if (this.bossEnabled && !this.boss && !this.invasion && this.time >= this.nextBlessAt && this.entities.size >= BLESS.minPlayers) this.startBless();
    if (this.rainUntil > 0 && this.time >= this.rainUntil) { this.rainUntil = 0; this.fx.push({ t: 'rainEnd' }); }
    if (this.bossEnabled && !this.boss && !this.invasion && !this.arena && this.time >= this.nextBossAt && this.entities.size >= BOSS.minPlayers) this.spawnBoss();
    if (this.invasionEnabled && !this.boss && !this.invasion && !this.arena && this.time >= this.nextInvasionAt && this.eventPlayers().length >= INVASION.minPlayers) this.startInvasion();
    if (this.boss) this.tickBoss(dt);
    else if (this.invasion) this.tickInvasion(dt);
    else {
      this.pairTimer -= dt;
      if (this.pairTimer <= 0) { this.pairTimer = DUEL.pairEvery; if (!this.arena) this.pairUp(); } // đang Lôi Đài: chỉ có các trận của Lôi Đài
    }
    this.crowdTimer -= dt;
    if (this.crowdTimer <= 0) { this.crowdTimer = 1; this.refreshCrowd(); }
    const list = [...this.entities.values()];
    const grid = new Map<number, Entity[]>();
    for (const e of list) { const k = keyOf(e.pos.x, e.pos.y, WORLD.separationRadius); (grid.get(k) ?? grid.set(k, []).get(k)!).push(e); }
    for (const e of list) {
      this.regen(e, dt);
      this.move(e, dt, grid);
      if (e.mode === 'fight') this.fight(e, dt);
      if (e.mode === 'wander' && e.pendingTuVi > 0 && !this.boss && !this.invasion) this.startKiep(e);
      else if (e.mode === 'kiep' && e.kiep) { e.kiep.t += dt; if (e.kiep.t >= e.kiep.total) this.finishKiep(e); }
    }
    // Boss: người hồi đủ HP thì quay lại đánh
    if (this.boss) for (const e of list) if (e.mode === 'wander') this.joinBoss(e);
  }

  private regen(e: Entity, dt: number) {
    if (e.mode === 'fight') return; // đang đánh: không hồi
    const m = maxHp(posOf(e.char.tuvi));
    if (e.char.hp >= m) { e.char.hp = m; return; }
    const heartMul = this.boss ? 1 : 1 + Math.min(WORLD.regenHeartCap, this.recent(e.hearts) * WORLD.regenHeartPer); // tim không tăng hồi HP khi có Boss
    const zoneMul = e.mode === 'recover' ? ZONE.regenMul : 1; // ngồi luyện công trong khu hồi nhanh hơn
    e.char.hp = Math.min(m, e.char.hp + m * WORLD.regenPerSec * heartMul * zoneMul * dt);
  }

  private full(e: Entity) { return e.char.hp >= maxHp(posOf(e.char.tuvi)) - 1e-6; }

  private move(e: Entity, dt: number, grid: Map<number, Entity[]>) {
    const step = WORLD.speed * speedMul(posOf(e.char.tuvi)) * dt;
    if (e.cool > 0) e.cool -= dt;
    if (e.mode === 'event') {
      if (Math.hypot(e.target.x - e.pos.x, e.target.y - e.pos.y) > 4) stepToward(e.pos, e.target, step * 2, true);
    } else if (e.mode === 'wander' && this.gate?.goers.has(e.char.id)) {
      stepToward(e.pos, this.gate.pos, step * 1.4); // bị cổng Bí Cảnh thu hút
    } else if (e.mode === 'wander') {
      const d = Math.hypot(e.target.x - e.pos.x, e.target.y - e.pos.y);
      if (d < 6 || !stepToward(e.pos, e.target, step)) this.newTarget(e); // chạm biên: quay đầu chọn hướng khác
    } else if (e.mode === 'meet') {
      const f = e.foe;
      if (!f || (f.mode !== 'meet' && f.mode !== 'fight')) { e.mode = 'wander'; e.foe = null; return; }
      const dist = Math.hypot(e.pos.x - f.pos.x, e.pos.y - f.pos.y);
      const dy = Math.abs(e.pos.y - f.pos.y);
      if (dist <= DUEL.meetDistance && dy <= DUEL.meetDistance * DUEL.alignY) {
        for (const x of [e, f]) { x.mode = 'fight'; x.fightT = 0; x.castTimer = this.rng() * castSeconds(this.recent(x.hearts)); }
      } else if (dist <= DUEL.meetDistance) { // đủ gần nhưng lệch hàng: chỉnh lại cho ngang nhau
        stepToward(e.pos, { x: e.pos.x, y: f.pos.y }, step * 1.6);
      } else if (!stepToward(e.pos, f.pos, step * 1.6)) this.cancelPair(e);
    } else if (e.mode === 'boss') {
      const p = this.boss?.ring.get(e.char.id);
      if (p) stepToward(e.pos, p, step * 2);
    } else if (e.mode === 'recover') {
      if (e.sitT > 0) e.sitT -= dt;
      else if (this.full(e)) { this.releaseSeat(e); e.mode = 'exit'; } // đủ 100% HP mới đi ra
    } else if (e.mode === 'exit') {
      stepToward(e.pos, ZONE_EXIT, step * 1.2, true);
      if (!inZone(e.pos) && isWalkable(e.pos.x, e.pos.y)) { e.mode = 'wander'; e.cool = DUEL.cooldown * (0.6 + this.rng() * 1.2); this.newTarget(e); }
      else if (Math.hypot(e.pos.x - ZONE_EXIT.x, e.pos.y - ZONE_EXIT.y) < 8) { e.mode = 'wander'; e.cool = DUEL.cooldown * (0.6 + this.rng() * 1.2); this.newTarget(e); }
    }
    if (e.mode === 'wander' || e.mode === 'boss') { // tránh nhau, không chồng lấn
      const cx = Math.floor(e.pos.x / WORLD.separationRadius), cy = Math.floor(e.pos.y / WORLD.separationRadius);
      let px = 0, py = 0;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const cell = grid.get((cx + ox) * 4096 + (cy + oy));
        if (!cell) continue;
        for (const o of cell) {
          if (o === e) continue;
          const dx = e.pos.x - o.pos.x, dy = e.pos.y - o.pos.y, d2 = dx * dx + dy * dy;
          if (d2 < WORLD.separationRadius ** 2 && d2 > 1e-6) { const d = Math.sqrt(d2), k = 1 - d / WORLD.separationRadius; px += (dx / d) * k; py += (dy / d) * k; }
        }
      }
      if (px || py) stepToward(e.pos, { x: e.pos.x + px * 100, y: e.pos.y + py * 100 }, step * 0.8);
    }
    clampWorld(e.pos);
    const tx = e.mode === 'event' && this.invasion && this.invasion.phase !== 'infect' ? e.pos.x + (e.demon ? -100 : 100) : e.mode === 'meet' && e.foe ? e.foe.pos.x : e.mode === 'fight' && e.foe ? e.foe.pos.x : e.mode === 'boss' && this.boss ? this.boss.pos.x : e.target.x;
    if (Math.abs(tx - e.pos.x) > 2) e.facing = tx > e.pos.x ? 1 : -1;
  }

  /** Chọn điểm đến: thử vài điểm, chọn nơi vắng nhất và xa khu đang có trận đánh để người đi tản đều, không dồn cục. */
  private newTarget(e: Entity) {
    let best: Vec | null = null, bestScore = Infinity;
    for (let i = 0; i < 7; i++) {
      let t: Vec;
      if (i < 5) {
        const a = this.rng() * Math.PI * 2, r = 80 + this.rng() * WORLD.wanderRadius;
        t = { x: e.pos.x + Math.cos(a) * r, y: e.pos.y + Math.sin(a) * r };
        if (!(t.x > 0 && t.y > 0 && t.x < WORLD.width && t.y < WORLD.height && nearestWalkable(t).x === t.x)) continue;
      } else t = randomWalkable(this.rng);
      const sc = this.crowdAt(t) * 1.5 + this.hotPenalty(t) - Math.min(300, Math.hypot(t.x - e.pos.x, t.y - e.pos.y)) * 0.004;
      if (sc < bestScore) { bestScore = sc; best = t; }
    }
    e.target = best ?? randomWalkable(this.rng);
  }

  private crowd = new Map<number, number>();
  private hot: Vec[] = [];
  private crowdTimer = 0;
  private static readonly CROWD_CELL = 140;
  private crowdAt(p: Vec) { return this.crowd.get(keyOf(p.x, p.y, Game.CROWD_CELL)) ?? 0; }
  private hotPenalty(p: Vec) {
    let s = 0;
    for (const h of this.hot) if (Math.hypot(p.x - h.x, p.y - h.y) < DUEL.avoidRadius) s += 40;
    return s;
  }
  /** Mỗi giây: đếm mật độ người, ghi lại điểm đang đánh nhau, và đổi hướng những ai đang đi vào khu đó. */
  private refreshCrowd() {
    this.crowd.clear(); this.hot = [];
    for (const e of this.entities.values()) {
      if (e.mode === 'recover' || e.mode === 'exit') continue;
      const k = keyOf(e.pos.x, e.pos.y, Game.CROWD_CELL);
      this.crowd.set(k, (this.crowd.get(k) ?? 0) + 1);
      if (e.mode === 'fight') this.hot.push(e.pos);
    }
    if (this.boss) this.hot.push(this.boss.pos);
    if (!this.hot.length) return;
    for (const e of this.entities.values()) {
      if (e.mode !== 'wander' || this.boss) continue;
      if (this.hotPenalty(e.target) > 0 || this.hotPenalty(e.pos) > 0) this.newTarget(e);
    }
  }

  // ---------- PvP ----------
  /** Chọn đối thủ (GDD 6.1): chỉ người HP đầy, đang đi dạo, CÙNG Đại Cảnh (không ai đánh người thấp hơn hay cao hơn cả một Đại Cảnh); chọn ngẫu nhiên, không giới hạn khoảng cách. */
  private pairUp() {
    const idle = [...this.entities.values()].filter((e) => e.mode === 'wander' && e.cool <= 0 && this.full(e));
    const byRealm = new Map<number, Entity[]>();
    for (const e of idle) { const k = posOf(e.char.tuvi).realm; (byRealm.get(k) ?? byRealm.set(k, []).get(k)!).push(e); }
    for (const e of idle) {
      if (e.mode !== 'wander') continue;
      const cands = (byRealm.get(posOf(e.char.tuvi).realm) ?? []).filter((o) => o !== e && o.mode === 'wander');
      if (cands.length) { const o = cands[Math.floor(this.rng() * cands.length)]!; e.mode = o.mode = 'meet'; e.foe = o; o.foe = e; }
    }
  }

  private cancelPair(e: Entity) {
    const f = e.foe;
    e.mode = 'wander'; e.foe = null;
    if (f) { f.mode = 'wander'; f.foe = null; }
  }

  private fight(e: Entity, dt: number) {
    const f = e.foe;
    if (!f || f.mode !== 'fight') { e.mode = 'wander'; e.foe = null; return; }
    e.fightT += dt;
    e.castTimer -= dt;
    if (e.castTimer <= 0) {
      const hearts = this.recent(e.hearts);
      e.castTimer += castSeconds(hearts);
      const h = hitDamage(e.char, f.char, this.rng, heartPower(hearts));
      f.char.hp -= h.dmg;
      const p = posOf(e.char.tuvi);
      this.fx.push({ t: 'hit', from: e.char.id, to: f.char.id, dmg: h.dmg, crit: h.crit, realm: p.realm, sub: p.sub });
      if (f.char.hp <= 0) this.finishDuel(e, f);
    }
    if (e.mode === 'fight' && e.fightT > COMBAT.safetyFightSeconds && e.char.id < f.char.id) { // chỉ chặn kẹt
      const pa = e.char.hp / maxHp(posOf(e.char.tuvi)), pb = f.char.hp / maxHp(posOf(f.char.tuvi));
      pa >= pb ? this.finishDuel(e, f) : this.finishDuel(f, e);
    }
  }

  private finishDuel(w: Entity, l: Entity) {
    const r = applyPvpResult(w.char, l.char, (_c, a) => { this.grantTuVi(w, a); return []; });
    for (const b of r.events) this.fx.push({ t: 'breakthrough', id: w.char.id, kind: b.kind, realm: b.to.realm });
    this.fx.push({ t: 'duelEnd', winner: w.char.id, loser: l.char.id, gain: r.gain, loss: r.loss });
    l.char.hp = 0; // thua: về điểm xuất phát hồi phục
    w.char.hp = Math.max(w.char.hp, 1); // thắng: giữ HP còn lại, hồi tự nhiên
    w.mode = 'wander'; w.cool = DUEL.cooldown * (0.6 + this.rng() * 1.2);
    w.foe = l.foe = null; w.fightT = l.fightT = 0;
    this.toZone(l, l.pos); // người thua biến về Khu Tu Luyện
    this.duelsFinished++;
    this.arenaMatchDone(w.char.id, l.char.id);
  }

  // ---------- Ma Vực Sâm Lấn ----------
  /** Những người đủ điều kiện vào sự kiện: đang đi dạo hoặc đánh nhau (người đang ngồi hồi phục thì không). */
  private eventPlayers(): Entity[] {
    return [...this.entities.values()].filter((e) => e.mode === 'wander' || e.mode === 'meet' || e.mode === 'fight');
  }

  /** Bắt đầu sự kiện (cũng dùng để kích hoạt thủ công khi thử nghiệm). Trả false nếu không đủ người hoặc đang có Boss/sự kiện khác. */
  startInvasion(): boolean {
    if (this.boss || this.invasion) return false;
    const list = this.eventPlayers();
    if (list.length < 4) return false;
    for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(this.rng() * (i + 1)); [list[i], list[j]] = [list[j]!, list[i]!]; }
    const nd = Math.floor(list.length / 2);
    const demons = new Set(list.slice(0, nd).map((e) => e.char.id)), humans = new Set(list.slice(nd).map((e) => e.char.id));
    const sum = (ids: Set<string>, f: (e: Entity) => number) => { let s = 0; for (const id of ids) s += f(this.entities.get(id)!); return s; };
    const mhp = (e: Entity) => maxHp(posOf(e.char.tuvi));
    const dps = (e: Entity) => attackPower(e.char.tuvi) / castSeconds(0);
    const maxH = { human: sum(humans, mhp), demon: sum(demons, mhp) };
    const power = { human: sum(humans, dps), demon: sum(demons, dps) };
    this.invasion = {
      phase: 'infect', t: 0, elapsed: 0, humans, demons, hp: { ...maxH }, maxHp: maxH, power, damage: new Map(), winner: null, reward: 0,
      scale: (maxH.human + maxH.demon) / 2 / (INVASION.fightSeconds * ((power.human + power.demon) / 2 || 1)),
    };
    for (const e of list) {
      e.foe = null; e.fightT = 0; e.mode = 'event'; e.target = { ...e.pos }; e.demon = demons.has(e.char.id);
      this.releaseSeat(e);
    }
    this.fx.push({ t: 'invStart', humans: humans.size, demons: demons.size });
    return true;
  }

  private invMembers(side: Side): Entity[] {
    const v = this.invasion!;
    return [...(side === 'human' ? v.humans : v.demons)].map((id) => this.entities.get(id)).filter((e): e is Entity => !!e);
  }

  /** Xếp hàng mỗi bên ở một phía màn hình (quanh tâm bản đồ). */
  private formUp() {
    for (const side of ['human', 'demon'] as Side[]) {
      const n = this.invMembers(side).length, rows = Math.min(12, Math.max(6, Math.ceil(Math.sqrt(n * 2)))), dx = 30, dy = 30;
      const dir = side === 'human' ? -1 : 1;
      this.invMembers(side).forEach((e, i) => {
        const col = Math.floor(i / rows), row = i % rows;
        e.target = nearestWalkable({ x: WORLD_CENTER.x + dir * (INVASION.sideOffset + col * dx), y: WORLD_CENTER.y + (row - (rows - 1) / 2) * dy });
      });
    }
  }

  private tickInvasion(dt: number) {
    const v = this.invasion!;
    v.t += dt; v.elapsed += dt;
    if (v.phase === 'infect' && v.t >= INVASION.infectSeconds) { v.phase = 'form'; v.t = 0; this.formUp(); }
    else if (v.phase === 'form' && v.t >= INVASION.formSeconds) {
      v.phase = 'battle'; v.t = 0;
      for (const e of this.entities.values()) if (e.mode === 'event') e.castTimer = this.rng() * castSeconds(0);
    } else if (v.phase === 'battle') this.tickInvasionBattle(dt);
    else if (v.phase === 'bless' && v.t >= INVASION.blessSeconds) {
      for (const e of this.entities.values()) if (e.mode === 'event') { e.mode = 'wander'; e.demon = false; e.cool = DUEL.cooldown * (0.6 + this.rng() * 1.2); this.newTarget(e); }
      this.invasion = null; this.invasionsDone++;
      this.nextInvasionAt = this.time + INVASION.minSpawnGap + this.expo(INVASION.meanSpawnSeconds - INVASION.minSpawnGap);
    }
  }

  private tickInvasionBattle(dt: number) {
    const v = this.invasion!;
    const total5s = this.recent(this.liveHearts);
    for (const side of ['human', 'demon'] as Side[]) {
      const foes = this.invMembers(side === 'human' ? 'demon' : 'human');
      for (const e of this.invMembers(side)) {
        e.castTimer -= dt;
        if (e.castTimer > 0) continue;
        e.castTimer += castSeconds(total5s);
        const crit = this.rng() < COMBAT.critChance;
        const dmg = Math.max(1, Math.round(attackPower(e.char.tuvi) * v.scale * (1 + (this.rng() * 2 - 1) * COMBAT.spread) * (crit ? COMBAT.critMult : 1)));
        const other: Side = side === 'human' ? 'demon' : 'human';
        const dealt = Math.min(dmg, Math.max(0, v.hp[other])); // sát thương tính vào quỹ HP còn lại của bên kia
        v.hp[other] -= dmg;
        v.damage.set(e.char.id, (v.damage.get(e.char.id) ?? 0) + dealt);
        const p = posOf(e.char.tuvi);
        const to = foes.length ? foes[Math.floor(this.rng() * foes.length)]!.char.id : '';
        this.fx.push({ t: 'invHit', from: e.char.id, to, side, dmg, crit, realm: p.realm, sub: p.sub });
      }
    }
    const noH = v.humans.size === 0, noD = v.demons.size === 0;
    let winner: Side | null = null;
    if (v.hp.human <= 0 || noH) winner = 'demon';
    else if (v.hp.demon <= 0 || noD) winner = 'human';
    else if (v.t >= INVASION.maxFightSeconds) winner = v.hp.human / v.maxHp.human >= v.hp.demon / v.maxHp.demon ? 'human' : 'demon';
    if (winner) this.endInvasion(winner);
  }

  /** Tiên Đế Giáng Lâm: thưởng Tu Vi theo sát thương (không trần), giải trừ ma khí. */
  private endInvasion(winner: Side) {
    const v = this.invasion!;
    v.winner = winner; v.phase = 'bless'; v.t = 0;
    v.hp[winner === 'human' ? 'demon' : 'human'] = Math.max(0, v.hp[winner === 'human' ? 'demon' : 'human']);
    const win = winner === 'human' ? v.humans : v.demons;
    let top: string | null = null, topDmg = 0, reward = 0;
    for (const [id, d] of v.damage) {
      const e = this.entities.get(id);
      if (!e) continue;
      const amt = Math.floor(d * (win.has(id) ? INVASION.winMul : INVASION.loseMul));
      if (amt > 0) { this.gain(e, amt); reward += amt; }
      if (d > topDmg) { top = id; topDmg = d; }
    }
    v.reward = reward;
    for (const e of this.entities.values()) if (e.mode === 'event') e.demon = false; // ma khí tan hết
    this.fx.push({ t: 'invEnd', winner, humans: v.humans.size, demons: v.demons.size, top, topDmg: Math.round(topDmg), reward });
  }

  // ---------- Boss ----------
  /** Gọi Boss thủ công (khi thử nghiệm). Trả false nếu chưa có ai hoặc đang có Boss/sự kiện khác. */
  startBoss(moon = false): boolean {
    if (this.boss || this.invasion || this.entities.size === 0) return false;
    this.spawnBoss(moon);
    return true;
  }

  private spawnBoss(moon = this.rng() < BLOOD_MOON.chance) {
    const players = [...this.entities.values()];
    const eligible = players.filter((e) => e.char.hp > 0);
    const avg = eligible.reduce((s, e) => s + posOf(e.char.tuvi).realm, 0) / Math.max(1, eligible.length);
    const type = Math.min(REALMS.length - 1, Math.round(avg));
    const hp = Math.max(1, Math.round(players.reduce((s, e) => s + Math.max(0, e.char.hp), 0))); // tổng HP hiện tại tại thời điểm xuất hiện
    const dps = eligible.reduce((s, e) => s + attackPower(e.char.tuvi) / castSeconds(0), 0) || 1;
    this.boss = {
      type, name: BOSS_NAMES[type]!, hp: hp * (moon ? BLOOD_MOON.hpMul : 1), maxHp: hp * (moon ? BLOOD_MOON.hpMul : 1), moon, pos: { ...WORLD_CENTER }, elapsed: 0, hitTimer: 0,
      damageScale: hp / (BOSS.fightSeconds * dps), // [PROPOSED] chuẩn hóa để nhóm hạ Boss trong ~fightSeconds
      pool: BOSS.poolPerCap * REALMS[type]!.cap * (moon ? BLOOD_MOON.poolMul : 1), attacked: false, damage: new Map(), ring: new Map(), ringRadius: BOSS.ringRadius,
    };
    for (const e of players) {
      if (e.mode === 'meet' || e.mode === 'fight') { if (e.foe) { e.foe.foe = null; } e.foe = null; e.mode = 'wander'; } // PvP tạm dừng
      if (e.mode === 'wander' && this.full(e) || e.mode === 'wander' && e.char.hp > 0) this.joinBoss(e);
    }
    this.fx.push({ t: 'bossSpawn', name: this.boss.name, type, moon });
  }

  private joinBoss(e: Entity) {
    if (!this.boss || e.char.hp <= 0) return;
    e.mode = 'boss'; e.foe = null; e.castTimer = this.rng() * 2;
  }

  /** Vòng tròn quanh Boss; bán kính tự mở rộng theo số người (GDD 7.2). */
  private layoutRing(members: Entity[]) {
    const b = this.boss!;
    b.ringRadius = Math.max(BOSS.ringRadius, (members.length * BOSS.ringSpacing) / (2 * Math.PI));
    members.forEach((e, i) => {
      const a = (i / members.length) * Math.PI * 2;
      b.ring.set(e.char.id, nearestWalkable({ x: b.pos.x + Math.cos(a) * b.ringRadius, y: b.pos.y + Math.sin(a) * b.ringRadius * 0.62 }));
    });
  }

  private tickBoss(dt: number) {
    const b = this.boss!;
    b.elapsed += dt;
    const members = [...this.entities.values()].filter((e) => e.mode === 'boss');
    if (members.length !== this.lastRingCount) { this.lastRingCount = members.length; this.layoutRing(members); }
    const total5s = this.recent(this.liveHearts); // tổng tim LIVE: tăng sát thương Boss và tốc độ tung cho mọi người
    const dmgMul = 1 + Math.min(BOSS.heartDamageCap, total5s * BOSS.heartDamagePer);
    for (const e of members) {
      e.castTimer -= dt;
      if (e.castTimer > 0) continue;
      e.castTimer += castSeconds(total5s);
      const crit = this.rng() < COMBAT.critChance;
      const dmg = Math.max(1, Math.round(attackPower(e.char.tuvi) * b.damageScale * dmgMul * (1 + (this.rng() * 2 - 1) * COMBAT.spread) * (crit ? COMBAT.critMult : 1)));
      b.hp -= dmg; b.attacked = true;
      b.damage.set(e.char.id, (b.damage.get(e.char.id) ?? 0) + dmg);
      const p = posOf(e.char.tuvi);
      this.fx.push({ t: 'bossHit', from: e.char.id, dmg, crit, realm: p.realm, sub: p.sub });
    }
    b.hitTimer -= dt;
    if (b.hitTimer <= 0 && members.length) { // Boss đánh trả; người đang hồi (HP = 0) không bị đánh
      b.hitTimer += BOSS.hitInterval;
      // Boss càng cao cấp càng đánh nhiều người cùng lúc (Boss thấp: 1 người); luôn đánh người gây sát thương cao nhất trước
      const n = 1 + Math.round(b.type * BOSS.aoePerRealm);
      const alive = members.filter((t) => t.char.hp > 0).sort((x, y) => (b.damage.get(y.char.id) ?? 0) - (b.damage.get(x.char.id) ?? 0));
      for (const t of alive.slice(0, n)) {
        const dmg = Math.round(maxHp(posOf(t.char.tuvi)) * BOSS.hitFrac * (b.moon ? BLOOD_MOON.hitMul : 1));
        t.char.hp -= dmg;
        this.fx.push({ t: 'bossHurt', to: t.char.id, dmg });
        if (t.char.hp <= 0) { t.char.hp = 0; b.ring.delete(t.char.id); this.toZone(t, t.pos); }
      }
    }
    if (b.hp <= 0) this.endBoss(true);
    else if (!b.attacked && b.elapsed >= BOSS.noAttackDespawn) this.endBoss(false);
    else if (this.entities.size === 0) this.endBoss(false);
  }

  private endBoss(killed: boolean) {
    const b = this.boss!;
    if (killed) {
      const total = [...b.damage.values()].reduce((a, c) => a + c, 0) || 1;
      for (const [id, d] of b.damage) { // quỹ thưởng cố định theo loại, chia theo tỷ lệ đóng góp; người HP = 0 vẫn nhận
        const e = this.entities.get(id);
        if (e) this.gain(e, Math.floor((b.pool * d) / total));
      }
      this.bossesKilled++;
    }
    for (const e of this.entities.values()) if (e.mode === 'boss') { e.mode = 'wander'; e.foe = null; } // tản ra khám phá
    let top: string | null = null, topDmg = 0;
    for (const [id, d] of b.damage) if (d > topDmg) { top = id; topDmg = d; }
    this.fx.push({ t: 'bossEnd', killed, name: b.name, top: killed ? top : null, topDmg: Math.round(topDmg) });
    this.boss = null;
    this.lastRingCount = -1;
    this.nextBossAt = this.time + BOSS.minSpawnGap + this.expo(BOSS.meanSpawnSeconds - BOSS.minSpawnGap);
  }
}
