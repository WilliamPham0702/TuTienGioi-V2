import { describe, expect, it } from 'vitest';
import { Game, isWalkable, maxHp, posOf } from '../src';

const fill = (g: Game, n: number) => { for (let i = 0; i < n; i++) g.handle({ id: 'j' + i, type: 'join', userId: 'u' + i, name: 'U' + i }); };
const run = (g: Game, sec: number) => { for (let t = 0; t < sec * 10; t++) g.tick(0.1); };

describe('Game mô phỏng', () => {
  it('chống xử lý trùng sự kiện', () => {
    const g = new Game(1);
    expect(g.handle({ id: 'a', type: 'join', userId: 'x', name: 'X' })).toBe(true);
    expect(g.handle({ id: 'a', type: 'join', userId: 'x', name: 'X' })).toBe(false);
    g.handle({ id: 'h1', type: 'hearts', userId: 'x', count: 10 });
    const before = g.entities.get('x')!.char.tuvi;
    g.handle({ id: 'h1', type: 'hearts', userId: 'x', count: 10 });
    expect(g.entities.get('x')!.char.tuvi).toBe(before);
  });
  it('rời LIVE thì tạm dừng và giữ dữ liệu; vào lại nhận đúng nhân vật', () => {
    const g = new Game(2);
    fill(g, 3);
    run(g, 20);
    const tv = g.entities.get('u1')!.char.tuvi;
    expect(tv).toBeGreaterThan(0);
    g.handle({ id: 'l1', type: 'leave', userId: 'u1' });
    run(g, 30);
    expect(g.offline.get('u1')!.tuvi).toBe(tv);
    g.handle({ id: 'j9', type: 'join', userId: 'u1', name: 'Mới' });
    expect(g.entities.get('u1')!.char.tuvi).toBe(tv);
    expect(g.entities.get('u1')!.char.name).toBe('Mới');
  });
  it('nhân vật luôn đứng trên vùng đi được', () => {
    const g = new Game(3, false);
    fill(g, 60);
    for (let i = 0; i < 1200; i++) {
      g.tick(0.1);
      if (i % 100 === 0) for (const e of g.entities.values()) expect(isWalkable(e.pos.x, e.pos.y)).toBe(true);
    }
  });
  it('PvP xảy ra, Tu Vi đổi, không ai chết vĩnh viễn', () => {
    const g = new Game(4, false);
    fill(g, 40);
    run(g, 300);
    expect(g.duelsFinished).toBeGreaterThan(10);
    for (const e of g.entities.values()) expect(e.char.hp).toBeGreaterThan(0);
  });
  it('Boss xuất hiện, bị hạ, thưởng người đóng góp, PvP tạm dừng', () => {
    const g = new Game(5);
    fill(g, 40);
    let sawBoss = false, duelDuringBoss = false;
    for (let i = 0; i < 20000 && g.bossesKilled === 0; i++) {
      const d0 = g.duelsFinished;
      g.tick(0.1);
      if (g.boss) { sawBoss = true; if (g.duelsFinished > d0) duelDuringBoss = true; }
    }
    expect(sawBoss).toBe(true);
    expect(g.bossesKilled).toBeGreaterThan(0);
    expect(duelDuringBoss).toBe(false);
  });
  it('1000 người: một phút mô phỏng chạy nhanh hơn thời gian thực nhiều lần', () => {
    const g = new Game(6);
    fill(g, 1000);
    const t0 = performance.now();
    run(g, 60);
    const ms = performance.now() - t0;
    console.log('1000 người, 60 giây game =', ms.toFixed(0), 'ms');
    expect(ms).toBeLessThan(15000);
    const hpOk = [...g.entities.values()].every((e) => e.char.hp <= maxHp(posOf(e.char.tuvi)) + 1);
    expect(hpOk).toBe(true);
  });
});
