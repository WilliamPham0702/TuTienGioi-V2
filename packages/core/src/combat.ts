import { COMBAT, DEFENSE_FACTOR } from './config';
import type { Character } from './character';
import { maxHp, posOf, skillCoef, strength } from './realm';
import type { Rng } from './rng';

/** Thời gian tung kỹ năng theo công thức PO: 5 - (100% + tim_5s × 1%), chặn dưới castMin. */
export const castSeconds = (hearts5s: number) => Math.max(COMBAT.castMin, COMBAT.castBase - (1 + hearts5s * COMBAT.castHeartPct));
export const heartPower = (hearts5s: number) => 1 + Math.min(COMBAT.heartPowerCap, hearts5s * COMBAT.heartPowerPer);

export const attackPower = (tuvi: number) => {
  const p = posOf(tuvi);
  return maxHp(p) * strength(p) * skillCoef(p);
};
export const defensePower = (tuvi: number) => {
  const p = posOf(tuvi);
  return maxHp(p) * strength(p) * DEFENSE_FACTOR;
};

/** Sát thương một đòn, tính bằng điểm HP của đối thủ. */
export function hitDamage(att: Character, def: Character, rng: Rng, mul = 1): { dmg: number; crit: boolean } {
  const ratio = attackPower(att.tuvi) / defensePower(def.tuvi);
  let frac = COMBAT.base * mul * ratio ** COMBAT.exponent;
  frac = Math.min(COMBAT.maxFrac, Math.max(COMBAT.minFrac, frac));
  frac *= 1 + (rng() * 2 - 1) * COMBAT.spread;
  const crit = rng() < COMBAT.critChance;
  if (crit) frac = Math.min(COMBAT.maxFrac, frac * COMBAT.critMult);
  return { dmg: Math.max(1, Math.round(frac * maxHp(posOf(def.tuvi)))), crit };
}

export interface DuelResult { winner: Character; loser: Character; seconds: number; hits: number }

/** Đấu 1v1 tự động đến khi một bên HP = 0 (GDD 6.1). Mỗi bên tung độc lập theo thời gian tung của mình. */
export function duel(a: Character, b: Character, rng: Rng, heartsA = 0, heartsB = 0): DuelResult {
  let t = 0, hits = 0;
  let ta = rng() * castSeconds(heartsA), tb = rng() * castSeconds(heartsB);
  while (a.hp > 0 && b.hp > 0 && t < COMBAT.safetyFightSeconds) {
    if (ta <= tb) { t = ta; ta += castSeconds(heartsA); b.hp -= hitDamage(a, b, rng, heartPower(heartsA)).dmg; }
    else { t = tb; tb += castSeconds(heartsB); a.hp -= hitDamage(b, a, rng, heartPower(heartsB)).dmg; }
    hits++;
  }
  const aWins = a.hp > 0 && (b.hp <= 0 || a.hp / maxHp(posOf(a.tuvi)) >= b.hp / maxHp(posOf(b.tuvi)));
  return aWins ? { winner: a, loser: b, seconds: t, hits } : { winner: b, loser: a, seconds: t, hits };
}
