import { LINH_CAN, PVP_TU_VI, TU_VI, type LinhCanId } from './config';
import { maxHp, posOf, subFloor, type RealmPos } from './realm';
import { pickWeighted, type Rng } from './rng';

export interface Character {
  /** TikTok User ID: khóa duy nhất (GDD 3.1). */
  id: string;
  /** Tên hiển thị TikTok, được phép trùng và đổi. */
  name: string;
  linhCan: LinhCanId;
  tuvi: number;
  hp: number;
  pvpWins: number;
  online: boolean;
}

export type Breakthrough = { kind: 'sub' | 'realm'; from: RealmPos; to: RealmPos };

export const linhCanMult = (id: LinhCanId) => LINH_CAN.find((l) => l.id === id)!.mult;

export function rollLinhCan(rng: Rng): LinhCanId {
  return pickWeighted(LINH_CAN, rng).id;
}

export function createCharacter(id: string, name: string, rng: Rng): Character {
  const c: Character = { id, name, linhCan: rollLinhCan(rng), tuvi: 0, hp: 0, pvpWins: 0, online: true };
  c.hp = 0; // người chơi mới vào game có HP = 0: ngồi tu luyện ở Khu Tu Luyện cho đến khi đầy HP mới ra (PO 2026-11-29)
  return c;
}

/**
 * Cộng Tu Vi. Vượt nhiều mốc trong một lần vẫn đột phá liên tiếp; Tu Vi dư được giữ (GDD 4.3).
 * Đột phá Đại Cảnh hồi đầy HP và tăng HP tối đa (GDD 4.3).
 */
export function addTuVi(c: Character, amount: number): Breakthrough[] {
  if (amount <= 0) return [];
  const before = posOf(c.tuvi);
  c.tuvi += amount;
  const after = posOf(c.tuvi);
  const events: Breakthrough[] = [];
  for (let s = before.step + 1; s <= after.step; s++) {
    const from = { ...before, step: s - 1 };
    const to = { ...after, step: s };
    events.push({ kind: s % 4 === 0 ? 'realm' : 'sub', from, to });
  }
  if (events.some((e) => e.kind === 'realm')) c.hp = maxHp(after);
  else c.hp = Math.min(c.hp, maxHp(after));
  return events;
}

/** Tu Vi từ thời gian LIVE: 1/giây × hệ số Linh Căn. */
export const tuViFromSeconds = (c: Character, seconds: number) => addTuVi(c, TU_VI.perSecond * linhCanMult(c.linhCan) * seconds);
/** Tu Vi từ tim: 5 × hệ số Linh Căn mỗi tim. */
export const tuViFromHearts = (c: Character, hearts: number) => addTuVi(c, TU_VI.perHeart * linhCanMult(c.linhCan) * hearts);

/** Kết quả PvP: thắng +10% Tu Vi đối thủ; thua −5% nhưng không dưới sàn Tiểu Cảnh (GDD 6.2). */
export function applyPvpResult(winner: Character, loser: Character, add: (c: Character, amount: number) => Breakthrough[] = addTuVi) {
  const gain = Math.floor(loser.tuvi * PVP_TU_VI.winGainRatio);
  const floor = subFloor(loser.tuvi);
  const loss = Math.min(Math.floor(loser.tuvi * PVP_TU_VI.loseLossRatio), loser.tuvi - floor);
  loser.tuvi -= loss;
  winner.pvpWins += 1;
  const events = add(winner, gain);
  return { gain, loss, events };
}
