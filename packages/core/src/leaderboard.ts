import type { Character } from './character';
import { posOf } from './realm';

export interface RankRow { id: string; name: string; score: number; step: number; tuvi: number; wins: number }

/**
 * [PROPOSED OPEN-07] Top 10 theo 3 trục có trọng số ngang nhau: Tu Vi, Cảnh Giới, số trận thắng PvP.
 * Mỗi trục chuẩn hóa về 0..1 bằng giá trị lớn nhất trong nhóm đang online; hòa → Tu Vi rồi id.
 */
export function leaderboard(chars: Character[], limit = 10): RankRow[] {
  const online = chars.filter((c) => c.online);
  const maxTu = Math.max(1, ...online.map((c) => c.tuvi));
  const maxStep = Math.max(1, ...online.map((c) => posOf(c.tuvi).step));
  const maxWins = Math.max(1, ...online.map((c) => c.pvpWins));
  return online
    .map((c) => {
      const step = posOf(c.tuvi).step;
      const score = (c.tuvi / maxTu + step / maxStep + c.pvpWins / maxWins) / 3;
      return { id: c.id, name: c.name, score, step, tuvi: c.tuvi, wins: c.pvpWins };
    })
    .sort((a, b) => b.score - a.score || b.tuvi - a.tuvi || a.id.localeCompare(b.id))
    .slice(0, limit);
}
