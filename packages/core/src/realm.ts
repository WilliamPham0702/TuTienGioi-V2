import { REALMS, SKILL_COEF, STATS, SUB_COUNT, SUB_REALMS, SUB_SPLIT_WEIGHTS, WORLD } from './config';

export interface RealmPos {
  realm: number; // 0..9
  sub: number; // 0..3
  /** Chỉ số tăng dần duy nhất cho Đại Cảnh + Tiểu Cảnh (0..39). */
  step: number;
  maxed: boolean;
}

const capOf = (i: number) => REALMS[i]!.cap;
const lowOf = (i: number) => (i === 0 ? 0 : capOf(i - 1));

/** Mốc Tu Vi tích lũy mở đầu Tiểu Cảnh `sub` của Đại Cảnh `realm`. */
export function subStart(realm: number, sub: number): number {
  const lo = lowOf(realm);
  const span = capOf(realm) - lo;
  const total = SUB_SPLIT_WEIGHTS.reduce((a, b) => a + b, 0);
  let acc = 0;
  for (let k = 0; k < sub; k++) acc += SUB_SPLIT_WEIGHTS[k]!;
  return lo + Math.floor((span * acc) / total);
}

export function posOf(tuvi: number): RealmPos {
  const last = REALMS.length - 1;
  if (tuvi >= capOf(last)) return { realm: last, sub: SUB_COUNT - 1, step: last * SUB_COUNT + SUB_COUNT - 1, maxed: true };
  let realm = 0;
  while (tuvi >= capOf(realm)) realm++;
  let sub = SUB_COUNT - 1;
  while (sub > 0 && tuvi < subStart(realm, sub)) sub--;
  return { realm, sub, step: realm * SUB_COUNT + sub, maxed: false };
}

/** Sàn Tu Vi của Tiểu Cảnh hiện tại (PvP thua không xuống dưới mốc này). */
export function subFloor(tuvi: number): number {
  const p = posOf(tuvi);
  return subStart(p.realm, p.sub);
}

export function realmLabel(tuvi: number): string {
  const p = posOf(tuvi);
  return `${REALMS[p.realm]!.name} ${SUB_REALMS[p.sub]}`;
}

export function maxHp(pos: RealmPos): number {
  return Math.round(STATS.baseHp * STATS.hpPerRealm ** pos.realm * (1 + STATS.perSub * pos.sub));
}
export function strength(pos: RealmPos): number {
  return Math.round(STATS.baseStr * STATS.strPerRealm ** pos.realm * (1 + STATS.perSub * pos.sub));
}
export function skillCoef(pos: RealmPos): number {
  return SKILL_COEF.base + SKILL_COEF.perSub * pos.sub + SKILL_COEF.perRealm * pos.realm;
}

export const speedMul = (pos: RealmPos) => 1 + WORLD.speedPerRealm * pos.realm + WORLD.speedPerSub * (pos.realm * SUB_COUNT + pos.sub);
export const sizeMul = (pos: RealmPos) => WORLD.sizeBase + WORLD.sizePerRealm * pos.realm + WORLD.sizePerSub * pos.step;
