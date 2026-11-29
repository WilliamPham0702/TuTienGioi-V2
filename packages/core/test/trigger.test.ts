import { describe, expect, it } from 'vitest';
import { Game, maxHp, posOf } from '../src';

const make = (n: number) => {
  const g = new Game(5, false); // tắt sự kiện tự động: chỉ bật tay
  for (let i = 0; i < n; i++) { g.handle({ id: 'j' + i, type: 'join', userId: 'u' + i, name: 'U' + i }); const c = g.entities.get('u' + i)!.char; c.hp = maxHp(posOf(c.tuvi)); }
  for (let t = 0; t < 600; t++) g.tick(0.1);
  g.drainFx();
  return g;
};

describe('Bật tay sự kiện (bản xem thử)', () => {
  it('gọi Boss ngay: có Boss và phát hiệu ứng xuất hiện', () => {
    const g = make(20);
    expect(g.summonBoss()).toBe(true);
    expect(g.boss).not.toBeNull();
    expect(g.drainFx().some((f) => f.t === 'bossSpawn')).toBe(true);
  });
  it('không gọi Boss khi đang có Boss hoặc Ma Vực', () => {
    const g = make(20);
    g.summonBoss();
    const first = g.boss;
    expect(g.summonBoss()).toBe(false);
    expect(g.boss).toBe(first);
    const h = make(20);
    expect(h.startInvasion()).toBe(true);
    expect(h.summonBoss()).toBe(false);
    expect(h.boss).toBeNull();
  });
  it('không gọi Boss khi không có người chơi', () => {
    expect(new Game(1, false).summonBoss()).toBe(false);
  });
  it('Boss gọi tay đánh xong thì kết thúc bình thường', () => {
    const g = make(20);
    g.summonBoss();
    for (let t = 0; t < 6000 && g.boss; t++) g.tick(0.1);
    expect(g.boss).toBeNull();
    expect(g.bossesKilled).toBe(1);
  });
});
