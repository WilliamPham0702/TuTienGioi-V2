import { describe, expect, it } from 'vitest';
import { createCharacter, duel, makeRng, maxHp, posOf, subStart } from '../src';

const mkAt = (tuvi: number, seed: number) => {
  const c = createCharacter('c' + seed, 'c', makeRng(seed));
  c.tuvi = tuvi;
  c.hp = maxHp(posOf(tuvi));
  return c;
};
const stats = (ta: number, tb: number, n = 400) => {
  const rng = makeRng(7);
  let aWins = 0, draws = 0, secs = 0, oneHit = 0;
  for (let i = 0; i < n; i++) {
    const a = mkAt(ta, 1), b = mkAt(tb, 2);
    const r = duel(a, b, rng);
    if (r.winner === a) aWins++;
    if (!r.winner) draws++;
    secs += r.seconds;
    if (r.hits <= 1) oneHit++;
  }
  return { aWin: aWins / n, draws: draws / n, avgSec: secs / n, oneHit: oneHit / n };
};

describe('PvP mô phỏng', () => {
  it('cùng cảnh giới: ~50/50, đánh kéo dài, không một đòn chết', () => {
    const s = stats(500, 500);
    expect(s.aWin).toBeGreaterThan(0.35);
    expect(s.aWin).toBeLessThan(0.65);
    expect(s.avgSec).toBeGreaterThan(10);
    expect(s.oneHit).toBe(0);
  });
  it('cảnh giới cao hơn một Đại Cảnh gần như luôn thắng', () => {
    expect(stats(1500, 500).aWin).toBeGreaterThan(0.95);
  });
  it('hơn một Tiểu Cảnh: thắng nhiều hơn nhưng không áp đảo tuyệt đối', () => {
    const s = stats(subStart(0, 2) + 10, subStart(0, 1) + 10);
    expect(s.aWin).toBeGreaterThan(0.55);
    expect(s.aWin).toBeLessThan(0.97);
  });
  it('lệch rất lớn vẫn không một đòn chết', () => {
    expect(stats(3_000_000, 100).oneHit).toBe(0);
  });
});
