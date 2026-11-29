import { BOSS, COMBAT, DUEL, WORLD } from './config';
import { addTuVi, applyPvpResult, createCharacter, linhCanMult, type Breakthrough, type Character } from './character';
import { attackPower, hitDamage } from './combat';
import { maxHp, posOf } from './realm';
import { makeRng, type Rng } from './rng';
import { TU_VI } from './config';
import { clampWorld, nearestWalkable, randomWalkable, stepToward, WORLD_CENTER, type Vec } from './world';

export type GameEvent =
  | { id: string; type: 'join'; userId: string; name: string }
  | { id: string; type: 'leave'; userId: string }
  | { id: string; type: 'hearts'; userId: string; count: number };

export type Mode = 'wander' | 'meet' | 'fight' | 'boss' | 'down';

export interface Entity {
  char: Character;
  pos: Vec;
  target: Vec;
  mode: Mode;
  facing: 1 | -1;
  cooldown: number; // giây còn lại trước khi được ghép cặp PvP
  foe: Entity | null;
  atkTimer: number;
  fightT: number; // giây đã đánh trong trận hiện tại
}

export interface BossState {
  hp: number;
  maxHp: number;
  pos: Vec;
  elapsed: number;
  hitTimer: number;
  damage: Map<string, number>;
  ring: Map<string, Vec>;
}

/** Sự kiện cho client vẽ (số sát thương, đột phá, kết thúc trận...). */
export type Fx =
  | { t: 'hit'; from: string; to: string; dmg: number; crit: boolean }
  | { t: 'breakthrough'; id: string; kind: Breakthrough['kind'] }
  | { t: 'duelEnd'; winner: string | null; loser: string | null; gain: number }
  | { t: 'bossSpawn' }
  | { t: 'bossHit'; from: string; dmg: number }
  | { t: 'bossHurt'; to: string; dmg: number }
  | { t: 'bossEnd'; killed: boolean };

export class Game {
  readonly rng: Rng;
  time = 0;
  readonly entities = new Map<string, Entity>();
  readonly offline = new Map<string, Character>(); // người đã rời LIVE: tạm dừng và lưu
  boss: BossState | null = null;
  fx: Fx[] = [];
  private seen = new Set<string>();
  private pairTimer = 0;
  private nextBossAt: number;
  private secClock = 0;
  duelsFinished = 0;
  bossesKilled = 0;

  constructor(seed = 1, public bossEnabled = true) {
    this.rng = makeRng(seed);
    this.nextBossAt = BOSS.minSpawnGap + this.expo(BOSS.meanSpawnSeconds - BOSS.minSpawnGap);
  }

  private expo(mean: number) { return -Math.log(1 - this.rng()) * mean; }

  /** Xử lý sự kiện; trả false nếu đã xử lý (chống trùng theo event ID). */
  handle(ev: GameEvent): boolean {
    if (this.seen.has(ev.id)) return false;
    this.seen.add(ev.id);
    if (this.seen.size > 200_000) this.seen.clear();
    if (ev.type === 'join') this.join(ev.userId, ev.name);
    else if (ev.type === 'leave') this.leave(ev.userId);
    else if (ev.type === 'hearts') {
      const e = this.entities.get(ev.userId);
      if (e && ev.count > 0) this.gain(e, TU_VI.perHeart * linhCanMult(e.char.linhCan) * ev.count);
    }
    return true;
  }

  load(c: Character) { this.offline.set(c.id, c); }

  private join(id: string, name: string) {
    if (this.entities.has(id)) { this.entities.get(id)!.char.name = name; return; }
    let c = this.offline.get(id);
    if (c) { this.offline.delete(id); c.name = name; c.online = true; }
    else c = createCharacter(id, name, this.rng);
    const pos = randomWalkable(this.rng);
    this.entities.set(id, { char: c, pos, target: { ...pos }, mode: 'wander', facing: 1, cooldown: 3, foe: null, atkTimer: 0, fightT: 0 });
  }

  private leave(id: string) {
    const e = this.entities.get(id);
    if (!e) return;
    if (e.foe) { e.foe.foe = null; e.foe.mode = 'wander'; }
    e.char.online = false;
    this.offline.set(id, e.char);
    this.entities.delete(id);
    if (this.boss) { this.boss.ring.delete(id); }
  }

  private gain(e: Entity, amount: number) {
    for (const b of addTuVi(e.char, amount)) this.fx.push({ t: 'breakthrough', id: e.char.id, kind: b.kind });
  }

  /** Mọi nhân vật (online + offline) để lưu. */
  allCharacters(): Character[] { return [...this.entities.values()].map((e) => e.char).concat([...this.offline.values()]); }
  online(): Character[] { return [...this.entities.values()].map((e) => e.char); }

  tick(dt = WORLD.tick) {
    this.time += dt;
    this.secClock += dt;
    if (this.secClock >= 1) { // Tu Vi theo thời gian LIVE
      const s = Math.floor(this.secClock);
      this.secClock -= s;
      for (const e of this.entities.values()) this.gain(e, TU_VI.perSecond * linhCanMult(e.char.linhCan) * s);
    }
    if (this.bossEnabled && !this.boss && this.time >= this.nextBossAt && this.entities.size >= BOSS.minPlayers) this.spawnBoss();
    if (this.boss) this.tickBoss(dt);
    else {
      this.pairTimer -= dt;
      if (this.pairTimer <= 0) { this.pairTimer = DUEL.pairEvery; this.pairUp(); }
    }
    const list = [...this.entities.values()];
    const grid = new Map<number, Entity[]>();
    const key = (x: number, y: number) => Math.floor(x / WORLD.separationRadius) * 4096 + Math.floor(y / WORLD.separationRadius);
    for (const e of list) { const k = key(e.pos.x, e.pos.y); (grid.get(k) ?? grid.set(k, []).get(k)!).push(e); }
    for (const e of list) {
      e.cooldown = Math.max(0, e.cooldown - dt);
      if (e.mode === 'down') continue;
      if (e.mode !== 'fight') this.regen(e, dt);
      this.move(e, dt, grid, key);
      if (e.mode === 'fight') this.fight(e, dt);
    }
  }

  private regen(e: Entity, dt: number) {
    const m = maxHp(posOf(e.char.tuvi));
    if (e.char.hp < m && e.mode !== 'boss' && e.mode !== 'fight') e.char.hp = Math.min(m, e.char.hp + m * WORLD.regenPerSec * dt);
  }

  private move(e: Entity, dt: number, grid: Map<number, Entity[]>, key: (x: number, y: number) => number) {
    const step = WORLD.speed * dt;
    if (e.mode === 'wander') {
      const d = Math.hypot(e.target.x - e.pos.x, e.target.y - e.pos.y);
      if (d < 6) this.newTarget(e);
      else if (!stepToward(e.pos, e.target, step)) this.newTarget(e); // chạm biên: quay đầu chọn hướng khác
    } else if (e.mode === 'meet' && e.foe) {
      const mid = { x: (e.pos.x + e.foe.pos.x) / 2, y: (e.pos.y + e.foe.pos.y) / 2 };
      const dist = Math.hypot(e.pos.x - e.foe.pos.x, e.pos.y - e.foe.pos.y);
      if (dist <= DUEL.meetDistance) { for (const x of [e, e.foe]) { x.mode = 'fight'; x.fightT = 0; x.atkTimer = this.rng() * COMBAT.attackInterval; } }
      else if (!stepToward(e.pos, mid, step * 1.6)) { this.endDuelNoResult(e); return; }
    } else if (e.mode === 'boss') {
      const p = this.boss?.ring.get(e.char.id);
      if (p) stepToward(e.pos, p, step * 2);
    }
    if (e.mode === 'wander' || e.mode === 'boss') { // tránh dính chồng nhau
      const cx = Math.floor(e.pos.x / WORLD.separationRadius), cy = Math.floor(e.pos.y / WORLD.separationRadius);
      let px = 0, py = 0;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const cell = grid.get((cx + ox) * 4096 + (cy + oy));
        if (!cell) continue;
        for (const o of cell) {
          if (o === e) continue;
          const dx = e.pos.x - o.pos.x, dy = e.pos.y - o.pos.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < WORLD.separationRadius ** 2 && d2 > 1e-6) { const d = Math.sqrt(d2); px += (dx / d) * (1 - d / WORLD.separationRadius); py += (dy / d) * (1 - d / WORLD.separationRadius); }
        }
      }
      if (px || py) stepToward(e.pos, { x: e.pos.x + px * 100, y: e.pos.y + py * 100 }, step * 0.8);
    }
    clampWorld(e.pos);
    const tx = e.mode === 'meet' && e.foe ? e.foe.pos.x : e.target.x;
    if (Math.abs(tx - e.pos.x) > 2) e.facing = tx > e.pos.x ? 1 : -1;
  }

  private newTarget(e: Entity) {
    for (let i = 0; i < 8; i++) {
      const a = this.rng() * Math.PI * 2, r = 80 + this.rng() * WORLD.wanderRadius;
      const t = { x: e.pos.x + Math.cos(a) * r, y: e.pos.y + Math.sin(a) * r };
      if (t.x > 0 && t.y > 0 && t.x < WORLD.width && t.y < WORLD.height && nearestWalkable(t).x === t.x) { e.target = t; return; }
    }
    e.target = randomWalkable(this.rng);
  }

  private pairUp() {
    const idle = [...this.entities.values()].filter((e) => e.mode === 'wander' && e.cooldown <= 0);
    const cell = DUEL.searchRadius;
    const grid = new Map<number, Entity[]>();
    for (const e of idle) { const k = Math.floor(e.pos.x / cell) * 4096 + Math.floor(e.pos.y / cell); (grid.get(k) ?? grid.set(k, []).get(k)!).push(e); }
    for (const e of idle) {
      if (e.mode !== 'wander') continue;
      const cx = Math.floor(e.pos.x / cell), cy = Math.floor(e.pos.y / cell);
      let best: Entity | null = null, bd = Infinity;
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) for (const o of grid.get((cx + ox) * 4096 + (cy + oy)) ?? []) {
        if (o === e || o.mode !== 'wander') continue;
        const d = (o.pos.x - e.pos.x) ** 2 + (o.pos.y - e.pos.y) ** 2;
        if (d < DUEL.searchRadius ** 2 && d < bd) { bd = d; best = o; }
      }
      if (best) { e.mode = best.mode = 'meet'; e.foe = best; best.foe = e; }
    }
  }

  private endDuelNoResult(e: Entity) {
    const f = e.foe;
    e.mode = 'wander'; e.foe = null; e.cooldown = 5;
    if (f) { f.mode = 'wander'; f.foe = null; f.cooldown = 5; }
  }

  private fight(e: Entity, dt: number) {
    const f = e.foe;
    if (!f || f.mode !== 'fight') { e.mode = 'wander'; e.foe = null; return; }
    e.atkTimer -= dt;
    if (e.atkTimer <= 0) {
      e.atkTimer += COMBAT.attackInterval;
      const h = hitDamage(e.char, f.char, this.rng);
      f.char.hp -= h.dmg;
      this.fx.push({ t: 'hit', from: e.char.id, to: f.char.id, dmg: h.dmg, crit: h.crit });
      if (f.char.hp <= 0) this.finishDuel(e, f);
    }
    // hết giờ: tính theo % HP
    if (e.mode === 'fight' && e.char.id < f.char.id) {
      e.fightT += dt;
      if (e.fightT > COMBAT.maxFightSeconds) {
        const pa = e.char.hp / maxHp(posOf(e.char.tuvi)), pb = f.char.hp / maxHp(posOf(f.char.tuvi));
        if (pa === pb) this.draw(e, f); else pa > pb ? this.finishDuel(e, f) : this.finishDuel(f, e);
      }
    }
  }

  private draw(a: Entity, b: Entity) {
    a.fightT = 0; b.fightT = 0;
    this.fx.push({ t: 'duelEnd', winner: null, loser: null, gain: 0 });
    this.endDuelNoResult(a);
  }

  private finishDuel(w: Entity, l: Entity) {
    w.fightT = 0; l.fightT = 0;
    const r = applyPvpResult(w.char, l.char);
    for (const b of r.events) this.fx.push({ t: 'breakthrough', id: w.char.id, kind: b.kind });
    this.fx.push({ t: 'duelEnd', winner: w.char.id, loser: l.char.id, gain: r.gain });
    l.char.hp = maxHp(posOf(l.char.tuvi)); // người thua hồi sinh đầy HP, không chết vĩnh viễn
    w.char.hp = Math.max(w.char.hp, 1);
    for (const x of [w, l]) { x.mode = 'wander'; x.foe = null; x.cooldown = DUEL.cooldown; }
    this.duelsFinished++;
  }

  // ---- Boss ----
  private spawnBoss() {
    const players = [...this.entities.values()];
    // PvP đang diễn ra thì tạm dừng (GDD)
    for (const e of players) { if (e.mode === 'meet' || e.mode === 'fight') { e.foe = null; } e.mode = 'boss'; e.char.hp = Math.max(e.char.hp, maxHp(posOf(e.char.tuvi)) * 0.5); }
    const dps = players.reduce((s, e) => s + attackPower(e.char.tuvi) / COMBAT.attackInterval, 0);
    const hp = Math.round(dps * BOSS.fightSeconds);
    const ring = new Map<string, Vec>();
    players.forEach((e, i) => {
      const a = (i / players.length) * Math.PI * 2;
      const rr = BOSS.ringRadius * (0.8 + 0.4 * ((i * 7) % 5) / 4);
      ring.set(e.char.id, nearestWalkable({ x: WORLD_CENTER.x + Math.cos(a) * rr, y: WORLD_CENTER.y + Math.sin(a) * rr * 0.7 }));
    });
    this.boss = { hp, maxHp: hp, pos: { ...WORLD_CENTER }, elapsed: 0, hitTimer: 0, damage: new Map(), ring };
    this.fx.push({ t: 'bossSpawn' });
  }

  private tickBoss(dt: number) {
    const b = this.boss!;
    b.elapsed += dt;
    // người mới vào giữa chừng: thêm vào vòng
    for (const e of this.entities.values()) if (e.mode === 'wander' || e.mode === 'meet' || e.mode === 'fight') {
      e.mode = 'boss'; e.foe = null;
      b.ring.set(e.char.id, nearestWalkable({ x: WORLD_CENTER.x + (this.rng() - 0.5) * 2 * BOSS.ringRadius, y: WORLD_CENTER.y + (this.rng() - 0.5) * BOSS.ringRadius }));
    }
    // đánh boss
    for (const e of this.entities.values()) {
      if (e.mode !== 'boss') continue;
      e.atkTimer -= dt;
      if (e.atkTimer <= 0) {
        e.atkTimer += COMBAT.attackInterval;
        const crit = this.rng() < COMBAT.critChance;
        const dmg = Math.round(attackPower(e.char.tuvi) * (1 + (this.rng() * 2 - 1) * COMBAT.spread) * (crit ? COMBAT.critMult : 1));
        b.hp -= dmg;
        b.damage.set(e.char.id, (b.damage.get(e.char.id) ?? 0) + dmg);
        this.fx.push({ t: 'bossHit', from: e.char.id, dmg });
      }
    }
    // boss đánh trả
    b.hitTimer -= dt;
    if (b.hitTimer <= 0) {
      b.hitTimer += BOSS.hitInterval;
      const alive = [...this.entities.values()].filter((e) => e.mode === 'boss');
      for (let i = 0; i < Math.min(BOSS.hitTargets, alive.length); i++) {
        const t = alive[Math.floor(this.rng() * alive.length)]!;
        const dmg = Math.round(maxHp(posOf(t.char.tuvi)) * BOSS.hitFrac);
        t.char.hp -= dmg;
        this.fx.push({ t: 'bossHurt', to: t.char.id, dmg });
        if (t.char.hp <= 0) { t.mode = 'down'; t.char.hp = 0; }
      }
    }
    if (b.hp <= 0) this.endBoss(true);
    else if (b.elapsed >= BOSS.timeout) this.endBoss(false);
  }

  private endBoss(killed: boolean) {
    const b = this.boss!;
    if (killed) {
      const n = Math.max(1, b.damage.size);
      const total = [...b.damage.values()].reduce((a, c) => a + c, 0) || 1;
      for (const [id, d] of b.damage) {
        const e = this.entities.get(id);
        if (!e) continue; // đã rời LIVE thì không nhận thưởng
        const share = Math.min(1, ((d / total) * n));
        this.gain(e, Math.floor(e.char.tuvi * BOSS.rewardRatio * share) + 1);
      }
      this.bossesKilled++;
    }
    for (const e of this.entities.values()) {
      e.mode = 'wander'; e.foe = null; e.cooldown = 8;
      e.char.hp = Math.max(e.char.hp, maxHp(posOf(e.char.tuvi)) * 0.5);
    }
    this.fx.push({ t: 'bossEnd', killed });
    this.boss = null;
    this.nextBossAt = this.time + BOSS.minSpawnGap + this.expo(BOSS.meanSpawnSeconds - BOSS.minSpawnGap);
  }

  drainFx(): Fx[] { const f = this.fx; this.fx = []; return f; }
}
