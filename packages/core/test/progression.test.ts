import { describe, expect, it } from 'vitest';
import { REALMS, LINH_CAN, addTuVi, applyPvpResult, createCharacter, leaderboard, makeRng, posOf, subFloor, subStart, tuViFromHearts, tuViFromSeconds, maxHp, rollLinhCan } from '../src';

const mk = (id = 'u1', seed = 1) => createCharacter(id, 'Test ' + id, makeRng(seed));

describe('cảnh giới', () => {
  it('10 Đại Cảnh, ngưỡng đúng D-023', () => {
    expect(REALMS.map((r) => r.cap)).toEqual([1200, 6000, 24000, 72000, 180000, 420000, 900000, 1800000, 3600000, 7200000]);
  });
  it('người mới ở Luyện Khí Sơ Kỳ', () => {
    expect(posOf(0)).toMatchObject({ realm: 0, sub: 0, step: 0 });
  });
  it('mốc 4 Tiểu Cảnh khớp tổng ngưỡng Đại Cảnh (không lệch)', () => {
    for (let r = 0; r < 10; r++) {
      expect(subStart(r, 0)).toBe(r === 0 ? 0 : REALMS[r - 1]!.cap);
      for (let s = 1; s < 4; s++) expect(subStart(r, s)).toBeGreaterThan(subStart(r, s - 1));
      expect(subStart(r, 3)).toBeLessThan(REALMS[r]!.cap);
    }
  });
  it('đạt ngưỡng Đại Cảnh thì sang Đại Cảnh kế', () => {
    expect(posOf(1199)).toMatchObject({ realm: 0, sub: 3 });
    expect(posOf(1200)).toMatchObject({ realm: 1, sub: 0 });
  });
  it('trần Tiên Cảnh Viên Mãn, không vượt', () => {
    expect(posOf(7_200_000)).toMatchObject({ realm: 9, sub: 3, maxed: true });
    expect(posOf(99_000_000)).toMatchObject({ realm: 9, sub: 3, maxed: true });
  });
});

describe('Tu Vi và đột phá', () => {
  it('vượt nhiều mốc một lần vẫn đột phá liên tiếp, giữ Tu Vi dư', () => {
    const c = mk();
    const ev = addTuVi(c, 7000); // qua Luyện Khí (1200) và Trúc Cơ (6000)
    expect(c.tuvi).toBe(7000);
    expect(ev.filter((e) => e.kind === 'realm').length).toBe(2);
    expect(posOf(c.tuvi).realm).toBe(2);
  });
  it('đột phá Đại Cảnh hồi đầy HP và tăng HP tối đa', () => {
    const c = mk();
    c.hp = 1;
    addTuVi(c, 1200);
    expect(c.hp).toBe(maxHp(posOf(c.tuvi)));
    expect(c.hp).toBeGreaterThan(100);
  });
  it('thời gian: 1/giây × hệ số; tim: 5 × hệ số', () => {
    const c = mk();
    c.linhCan = 'song'; // ×2
    tuViFromSeconds(c, 10);
    expect(c.tuvi).toBe(20);
    tuViFromHearts(c, 3);
    expect(c.tuvi).toBe(20 + 5 * 2 * 3);
  });
  it('cộng số âm hoặc 0 không đổi gì', () => {
    const c = mk();
    expect(addTuVi(c, 0)).toEqual([]);
    expect(addTuVi(c, -5)).toEqual([]);
    expect(c.tuvi).toBe(0);
  });
});

describe('Linh Căn', () => {
  it('phân bố gần đúng trọng số D-022 (100.000 lần)', () => {
    const rng = makeRng(42);
    const n = 100_000;
    const count: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const id = rollLinhCan(rng);
      count[id] = (count[id] ?? 0) + 1;
    }
    for (const l of LINH_CAN) expect(Math.abs((count[l.id] ?? 0) / n - l.weight / 100)).toBeLessThan(0.01);
  });
});

describe('PvP Tu Vi', () => {
  it('thắng +10% Tu Vi đối thủ; thua −5%', () => {
    const w = mk('w'), l = mk('l');
    w.tuvi = 0; l.tuvi = 10_000;
    const r = applyPvpResult(w, l);
    expect(r.gain).toBe(1000);
    expect(r.loss).toBe(500);
    expect(l.tuvi).toBe(9500);
    expect(w.pvpWins).toBe(1);
  });
  it('thua không xuống dưới sàn Tiểu Cảnh', () => {
    const w = mk('w'), l = mk('l');
    l.tuvi = subStart(2, 1) + 3; // sát mốc đầu Tiểu Cảnh
    const floor = subFloor(l.tuvi);
    applyPvpResult(w, l);
    expect(l.tuvi).toBeGreaterThanOrEqual(floor);
  });
});

describe('Top 10', () => {
  it('chỉ tính người online, tối đa 10, người mạnh nhất đứng đầu', () => {
    const chars = Array.from({ length: 15 }, (_, i) => {
      const c = mk('u' + i, i + 1);
      c.tuvi = i * 1000;
      c.pvpWins = i;
      return c;
    });
    chars[14]!.online = false;
    const top = leaderboard(chars);
    expect(top.length).toBe(10);
    expect(top[0]!.id).toBe('u13');
    expect(top.some((r) => r.id === 'u14')).toBe(false);
  });
});
