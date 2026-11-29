import { COMBAT, DEFENSE_FACTOR } from './config';
import type { Character } from './character';
import { maxHp, posOf, skillCoef, strength } from './realm';
import type { Rng } from './rng';

export const attackPower = (tuvi: number) => {
  const p = posOf(tuvi);
  return maxHp(p) * strength(p) * skillCoef(p);
};
export const defensePower = (tuvi: number) => {
  const p = posOf(tuvi);
  return maxHp(p) * strength(p) * DEFENSE_FACTOR;
};

/** Sát thương một đòn, tính bằng điểm HP của đối thủ. */
export function hitDamage(att: Character, def: Character, rng: Rng): { dmg: number; crit: boolean } {
  const ratio = attackPower(att.tuvi) / defensePower(def.tuvi);
  let frac = COMBAT.base * ratio ** COMBAT.exponent;
  frac = Math.min(COMBAT.maxFrac, Math.max(COMBAT.minFrac, frac));
  frac *= 1 + (rng() * 2 - 1) * COMBAT.spread;
  const crit = rng() < COMBAT.critChance;
  if (crit) frac = Math.min(COMBAT.maxFrac, frac * COMBAT.critMult);
  return { dmg: Math.max(1, Math.round(frac * maxHp(posOf(def.tuvi)))), crit };
}

export interface DuelResult { winner: Character | null; loser: Character | null; seconds: number; hits: number }

/** Đấu 1v1 tự động: hai bên lần lượt ra đòn, hết giờ thì ai còn nhiều % HP hơn thắng. */
export function duel(a: Character, b: Character, rng: Rng): DuelResult {
  let t = 0;
  let hits = 0;
  while (t < COMBAT.maxFightSeconds && a.hp > 0 && b.hp > 0) {
    t += COMBAT.attackInterval;
    const [x, y] = rng() < 0.5 ? [a, b] : [b, a];
    y.hp -= hitDamage(x, y, rng).dmg; hits++;
    if (y.hp <= 0) break;
    x.hp -= hitDamage(y, x, rng).dmg; hits++;
  }
  const pa = a.hp / maxHp(posOf(a.tuvi));
  const pb = b.hp / maxHp(posOf(b.tuvi));
  if (a.hp <= 0 || pa < pb) return { winner: b, loser: a, seconds: t, hits };
  if (b.hp <= 0 || pb < pa) return { winner: a, loser: b, seconds: t, hits };
  return { winner: null, loser: null, seconds: t, hits };
}
