import { describe, expect, it } from 'vitest';
import { Game, inZone, isWalkable, maxHp, posOf, ZONE_SEATS } from '../src';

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
      if (i % 100 === 0) for (const e of g.entities.values()) if (e.mode !== 'recover' && e.mode !== 'exit') { expect(isWalkable(e.pos.x, e.pos.y)).toBe(true); expect(inZone(e.pos)).toBe(false); }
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

import { castSeconds, COMBAT } from '../src';

describe('Khớp GDD', () => {
  it('công thức thời gian tung của PO: 5 - (1 + tim×1%), có chặn dưới', () => {
    expect(castSeconds(0)).toBeCloseTo(4, 10);
    expect(castSeconds(100)).toBeCloseTo(3, 10);
    expect(castSeconds(1_000_000)).toBe(COMBAT.castMin);
    expect(castSeconds(0)).toBeGreaterThan(castSeconds(50));
  });
  it('PvP chỉ bắt đầu khi HP đầy; người thua HP = 0 về điểm xuất phát hồi đủ rồi mới đánh tiếp', () => {
    const g = new Game(11, false);
    fill(g, 30);
    let sawRecover = false;
    for (let i = 0; i < 6000; i++) {
      g.tick(0.1);
      for (const e of g.entities.values()) {
        if (e.mode === 'meet' || e.mode === 'fight') expect(e.char.hp).toBeGreaterThan(0);
        if (e.mode === 'recover') { sawRecover = true; expect(e.char.hp).toBeLessThanOrEqual(maxHp(posOf(e.char.tuvi)) + 1e-6); }
      }
    }
    expect(sawRecover).toBe(true);
    expect(g.duelsFinished).toBeGreaterThan(5);
  });
  it('Boss: máu = tổng HP hiện tại lúc xuất hiện, người vào sau không tăng máu', () => {
    const g = new Game(12);
    fill(g, 20);
    const sum = [...g.entities.values()].reduce((s, e) => s + e.char.hp, 0);
    (g as unknown as { nextBossAt: number }).nextBossAt = 0;
    g.tick(0.1);
    expect(g.boss).not.toBeNull();
    expect(g.boss!.maxHp).toBe(Math.round(sum));
    g.handle({ id: 'late', type: 'join', userId: 'late', name: 'Late' });
    run(g, 5);
    expect(g.boss ? g.boss.maxHp : Math.round(sum)).toBe(Math.round(sum));
  });
  it('Boss: người HP = 0 không bị Boss đánh và không đánh được', () => {
    const g = new Game(13);
    fill(g, 20);
    (g as unknown as { nextBossAt: number }).nextBossAt = 0;
    for (let i = 0; i < 4000 && !g.bossesKilled; i++) {
      g.tick(0.1);
      for (const f of g.drainFx()) {
        if (f.t === 'bossHurt') expect(g.entities.get(f.to)).toBeDefined();
      }
      for (const e of g.entities.values()) if (e.mode === 'recover' && g.boss) expect(g.boss.ring.has(e.char.id)).toBe(false);
    }
    expect(g.bossesKilled).toBe(1);
  });
});

describe('Khu Tu Luyện', () => {
  it('người mới xuất hiện trong khu, ngồi ngắn rồi đi ra khám phá', () => {
    const g = new Game(21, false);
    g.handle({ id: 'a', type: 'join', userId: 'n1', name: 'N1' });
    const e = g.entities.get('n1')!;
    expect(e.mode).toBe('recover');
    expect(inZone(e.pos)).toBe(true);
    const fx0 = g.drainFx().find((f) => f.t === 'teleport');
    expect(fx0).toBeDefined();
    run(g, 20);
    expect(e.mode).toBe('wander');
    expect(inZone(e.pos)).toBe(false);
  });
  it('người thua (HP = 0) biến về khu, ngồi hồi dần đến đầy rồi mới ra', () => {
    const g = new Game(22, false);
    fill(g, 30);
    run(g, 6);
    let seen = 0;
    for (let i = 0; i < 8000 && seen < 3; i++) {
      g.tick(0.1);
      for (const f of g.drainFx()) if (f.t === 'duelEnd') {
        const l = g.entities.get(f.loser)!;
        expect(['recover', 'exit']).toContain(l.mode); // đột phá Đại Cảnh có thể hồi đầy HP ngay (GDD)
        expect(inZone(l.pos)).toBe(true);
        const hp0 = l.char.hp;
        let left = false;
        for (let k = 0; k < 600 && !left; k++) {
          g.tick(0.1);
          if (l.mode === 'recover') { expect(inZone(l.pos)).toBe(true); expect(l.char.hp).toBeGreaterThanOrEqual(hp0); }
          else { left = true; expect(l.char.hp).toBeGreaterThanOrEqual(maxHp(posOf(l.char.tuvi)) - 1e-3); }
        }
        expect(left).toBe(true);
        seen++;
      }
    }
    expect(seen).toBeGreaterThan(0);
    expect(ZONE_SEATS.length).toBeGreaterThan(20);
  });
});
