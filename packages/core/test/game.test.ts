import { describe, expect, it } from 'vitest';
import { DUEL, Game, inZone, isWalkable, maxHp, posOf, REALMS, subStart, ZONE_SEATS } from '../src';

const fill = (g: Game, n: number) => { for (let i = 0; i < n; i++) { g.handle({ id: 'j' + i, type: 'join', userId: 'u' + i, name: 'U' + i }); const c = g.entities.get('u' + i)!.char; c.hp = maxHp(posOf(c.tuvi)); } }; // người đã chơi lâu: HP đầy
const run = (g: Game, sec: number) => { for (let t = 0; t < sec * 10; t++) g.tick(0.1); };

describe('Người chơi mới', () => {
  it('vào game với HP = 0, ngồi ở Khu Tu Luyện, hồi đầy mới đi ra', () => {
    const g = new Game(77);
    g.handle({ id: 'jw', type: 'join', userId: 'w', name: 'WilliamPham' });
    const e = g.entities.get('w')!;
    expect(e.char.hp).toBe(0);
    expect(e.mode).toBe('recover');
    expect(inZone(e.pos)).toBe(true);
    run(g, 5);
    expect(e.char.hp).toBeGreaterThan(0);
    expect(e.mode).toBe('recover');
    run(g, 120);
    expect(e.char.hp).toBeGreaterThan(0);
    expect(e.mode).not.toBe('recover');
  });
});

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
    expect(ZONE_SEATS.length).toBeGreaterThan(12);
  });
});

describe('Luật PO 29/11: đối thủ cùng Đại Cảnh, Boss đánh theo cấp', () => {
  const setup = (steps: number[]) => {
    const g = new Game(3);
    steps.forEach((st, i) => {
      g.handle({ id: 'j' + i, type: 'join', userId: 'u' + i, name: 'u' + i });
      const e = g.entities.get('u' + i)!;
      e.char.tuvi = subStart(Math.floor(st / 4), st % 4) + 2; e.char.hp = maxHp(posOf(e.char.tuvi));
      e.sitT = 0; e.mode = 'wander'; e.seat = -1; e.cool = 0; e.pos = { x: 900 + (i % 5) * 40, y: 500 + Math.floor(i / 5) * 40 }; e.target = { ...e.pos };
    });
    return g;
  };

  it('chỉ ghép cặp khi cùng một Đại Cảnh', () => {
    const g = setup([3, 4, 12, 20]); // Tiểu Cảnh kề nhau nhưng khác Đại Cảnh (3|4), mỗi người một Đại Cảnh: không ai hợp lệ
    for (let i = 0; i < 80; i++) g.tick();
    expect([...g.entities.values()].filter((e) => e.mode === 'meet' || e.mode === 'fight').length).toBe(0);
    const h = setup([8, 11]); // cùng Đại Cảnh 2 (Sơ Kỳ và Viên Mãn): được ghép
    for (let i = 0; i < 30; i++) h.tick();
    expect([...h.entities.values()].every((e) => e.mode === 'meet' || e.mode === 'fight')).toBe(true);
  });

  it('Boss thấp đánh 1 người (người gây sát thương cao nhất), Boss cao đánh nhiều người', () => {
    for (const [type, want] of [[0, 1], [4, 7], [9, 15]] as const) {
      const g = setup(Array.from({ length: 20 }, () => type * 4));
      (g as unknown as { nextBossAt: number }).nextBossAt = 0;
      g.tick();
      const b = g.boss!;
      expect(b.type).toBe(type);
      let top = '';
      [...g.entities.values()].forEach((e, i) => { e.mode = 'boss'; b.damage.set(e.char.id, i === 7 ? 999 : i); if (i === 7) top = e.char.id; });
      b.hitTimer = 0; b.elapsed = 0;
      g.drainFx(); g.tick();
      const hurt = g.drainFx().filter((f) => f.t === 'bossHurt') as { to: string }[];
      expect(hurt.length).toBe(Math.min(want, 20));
      expect(hurt.some((f) => f.to === top)).toBe(true);
    }
  });

  it('Ma Vực Sâm Lấn: chia đôi, đánh nhau, thưởng theo sát thương không trần, giải trừ ma khí', () => {
    const g = new Game(5, false, false);
    fill(g, 20);
    for (const e of g.entities.values()) { e.mode = 'wander'; e.cool = 99; e.char.tuvi = 400 + e.char.id.length * 3; }
    expect(g.startInvasion()).toBe(true);
    const v = g.invasion!;
    expect(v.humans.size).toBe(10); expect(v.demons.size).toBe(10);
    expect([...g.entities.values()].filter((e) => e.demon).length).toBe(10);
    const before = new Map([...g.entities.values()].map((e) => [e.char.id, e.char.tuvi]));
    let fx: { t: string }[] = [];
    for (let i = 0; i < 4000 && g.invasion; i++) { g.tick(); fx = fx.concat(g.drainFx()); }
    expect(g.invasion).toBeNull();
    expect(g.invasionsDone).toBe(1);
    const end = fx.find((f) => f.t === 'invEnd') as { winner: string; reward: number } | undefined;
    expect(end).toBeTruthy();
    expect(end!.reward).toBeGreaterThan(0);
    expect(fx.some((f) => f.t === 'invHit')).toBe(true);
    expect([...g.entities.values()].every((e) => !e.demon && e.mode !== 'event')).toBe(true);
    expect([...g.entities.values()].some((e) => e.char.tuvi > before.get(e.char.id)! + 10)).toBe(true);
  });

  it('Bên lực chiến cao hơn thắng Ma Vực Sâm Lấn', () => {
    const wins = { strong: 0, weak: 0 };
    for (let seed = 1; seed <= 8; seed++) {
      const g = new Game(seed, false, false);
      fill(g, 12);
      for (const e of g.entities.values()) { e.mode = 'wander'; e.cool = 99; }
      g.startInvasion();
      const v = g.invasion!;
      for (const id of v.humans) g.entities.get(id)!.char.tuvi = 2500; // bên người mạnh hơn nhiều
      for (const id of v.demons) g.entities.get(id)!.char.tuvi = 100;
      v.maxHp.human = v.hp.human = [...v.humans].reduce((s, id) => s + maxHp(posOf(g.entities.get(id)!.char.tuvi)), 0);
      v.maxHp.demon = v.hp.demon = [...v.demons].reduce((s, id) => s + maxHp(posOf(g.entities.get(id)!.char.tuvi)), 0);
      for (const side of ['human', 'demon'] as const) v.power[side] = 1;
      for (let i = 0; i < 4000 && g.invasion && !g.invasion.winner; i++) g.tick();
      wins[g.invasion!.winner === 'human' ? 'strong' : 'weak']++;
    }
    expect(wins.strong).toBeGreaterThan(wins.weak);
  });

  it('Boss xuất hiện đúng tâm vòng tròn giữa bản đồ và Khu Tu Luyện đúng tâm bệ cầu thang', () => {
    const g = new Game(3);
    fill(g, 10);
    (g as unknown as { nextBossAt: number }).nextBossAt = 0;
    g.tick();
    expect(g.boss!.pos).toEqual({ x: 1073, y: 505 });
    expect(isWalkable(1073, 505)).toBe(true);
    const mx = ZONE_SEATS.reduce((s, p) => s + p.x, 0) / ZONE_SEATS.length;
    expect(Math.abs(mx - 600)).toBeLessThan(25);
  });
});

describe('Bật tay Boss', () => {
  it('startBoss chỉ chạy khi có người và chưa có Boss/sự kiện', () => {
    const g = new Game(5);
    expect(g.startBoss()).toBe(false);
    fill(g, 6);
    expect(g.startBoss()).toBe(true);
    expect(g.boss).not.toBeNull();
    expect(g.startBoss()).toBe(false);
  });
});

describe('PvP đứng đối diện', () => {
  it('khi bắt đầu đánh, hai người cách nhau khoảng vừa và đứng ngang hàng', () => {
    const g = new Game(11);
    fill(g, 30);
    let checked = 0;
    for (let t = 0; t < 1800 && checked < 5; t++) {
      g.tick(0.1);
      for (const e of g.entities.values()) {
        if (e.mode === 'fight' && e.foe && e.fightT === 0 && e.char.id < e.foe.char.id) {
          const d = Math.hypot(e.pos.x - e.foe.pos.x, e.pos.y - e.foe.pos.y), dy = Math.abs(e.pos.y - e.foe.pos.y);
          expect(d).toBeLessThanOrEqual(DUEL.meetDistance + 1);
          expect(dy).toBeLessThanOrEqual(DUEL.meetDistance * DUEL.alignY + 1);
          expect(d).toBeGreaterThan(60);
          checked++;
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });
});

describe('Độ kiếp xong mới lên Đại Cảnh (chỉ 2 Đại Cảnh cuối)', () => {
  const setup = () => {
    const g = new Game(21);
    g.bossEnabled = false; g.invasionEnabled = false;
    g.handle({ id: 'j1', type: 'join', userId: 'a', name: 'A' });
    const e = g.entities.get('a')!;
    e.mode = 'wander'; e.char.hp = maxHp(posOf(e.char.tuvi));
    return { g, e };
  };
  it('chạm ngưỡng Đại Cảnh thì chưa lên, vào độ kiếp; hết kiếp mới lên', () => {
    const { g, e } = setup();
    e.char.tuvi = REALMS[7]!.cap - 5;
    g.handle({ id: 'h1', type: 'hearts', userId: 'a', count: 100 }); // +500 Tu Vi, vượt ngưỡng 1.200
    expect(posOf(e.char.tuvi).realm).toBe(7); // chưa lên
    expect(e.pendingTuVi).toBeGreaterThan(400);
    run(g, 0.2);
    expect(e.mode).toBe('kiep');
    const fx = g.drainFx();
    expect(fx.some((f) => f.t === 'kiepStart')).toBe(true);
    expect(fx.some((f) => f.t === 'breakthrough' && f.kind === 'realm')).toBe(false);
    const before = { x: e.pos.x, y: e.pos.y };
    run(g, 3);
    expect(e.mode).toBe('kiep'); // vẫn đang độ kiếp
    expect(e.pos).toEqual(before); // đứng yên
    expect(posOf(e.char.tuvi).realm).toBe(7);
    run(g, 9);
    expect(e.mode).not.toBe('kiep');
    expect(posOf(e.char.tuvi).realm).toBe(8); // xong mới lên
    expect(e.pendingTuVi).toBe(0);
    expect(e.char.tuvi).toBeGreaterThan(REALMS[7]!.cap + 400); // Tu Vi dư được giữ
  });
  it('Tu Vi dư đủ vượt cả hai Đại Cảnh thì phải độ kiếp hai lần', () => {
    const { g, e } = setup();
    e.char.tuvi = REALMS[7]!.cap - 5;
    g.handle({ id: 'h2', type: 'hearts', userId: 'a', count: 1000000 }); // +5.000.000 Tu Vi, vượt cả Đại Cảnh 8 (cap 3.600.000)
    run(g, 0.2);
    expect(e.mode).toBe('kiep');
    run(g, 12);
    expect(posOf(e.char.tuvi).realm).toBe(8);
    run(g, 0.5);
    expect(e.mode).toBe('kiep'); // kiếp lần hai
    run(g, 13);
    expect(posOf(e.char.tuvi).realm).toBe(9);
  });
  it('rời LIVE giữa kiếp thì Tu Vi chờ được lưu vào nhân vật', () => {
    const { g, e } = setup();
    e.char.tuvi = REALMS[7]!.cap - 5;
    g.handle({ id: 'h3', type: 'hearts', userId: 'a', count: 100 });
    run(g, 0.2);
    g.handle({ id: 'l1', type: 'leave', userId: 'a' });
    expect(g.entities.has('a')).toBe(false);
    expect(posOf(g.allCharacters().find((c) => c.id === 'a')!.tuvi).realm).toBe(8);
  });
  it('các Đại Cảnh trước Độ Kiếp lên thẳng, không phải độ kiếp', () => {
    const { g, e } = setup();
    e.char.tuvi = REALMS[0]!.cap - 5;
    g.handle({ id: 'h4', type: 'hearts', userId: 'a', count: 100 });
    expect(posOf(e.char.tuvi).realm).toBe(1);
    expect(e.pendingTuVi).toBe(0);
    run(g, 0.5);
    expect(e.mode).not.toBe('kiep');
    expect(g.drainFx().some((f) => f.t === 'kiepStart')).toBe(false);
  });
  it('Tu Vi lớn từ Đại Cảnh thấp vẫn dừng trước ngưỡng Độ Kiếp', () => {
    const { g, e } = setup();
    e.char.tuvi = REALMS[2]!.cap - 5;
    g.handle({ id: 'h5', type: 'hearts', userId: 'a', count: 1000000 });
    expect(posOf(e.char.tuvi).realm).toBe(7); // lên thẳng đến Đại Thừa rồi chờ kiếp
    expect(e.pendingTuVi).toBeGreaterThan(0);
  });
});

describe('Mưa Linh Khí', () => {
  it('đủ tim trong cửa sổ thì mưa; Tu Vi từ tim nhân đôi; hết giờ thì dừng và có nghỉ', () => {
    const g = new Game(3); g.bossEnabled = false; g.invasionEnabled = false;
    fill(g, 6);
    const e = g.entities.get('u0')!;
    const before = e.char.tuvi;
    g.handle({ id: 'h0', type: 'hearts', userId: 'u0', count: 10 });
    const normal = e.char.tuvi - before;
    expect(g.raining).toBe(false);
    for (let i = 1; i <= 15; i++) g.handle({ id: 'hh' + i, type: 'hearts', userId: 'u' + (i % 6), count: 10 });
    expect(g.raining).toBe(true);
    expect(g.fx.some((f) => f.t === 'rainStart')).toBe(true);
    const b2 = e.char.tuvi;
    g.handle({ id: 'h1', type: 'hearts', userId: 'u0', count: 10 });
    expect(e.char.tuvi - b2).toBeGreaterThanOrEqual(normal * 2 - 1);
    run(g, 61);
    expect(g.raining).toBe(false);
    expect(g.fx.some((f) => f.t === 'rainEnd')).toBe(true);
    for (let i = 20; i < 40; i++) g.handle({ id: 'hx' + i, type: 'hearts', userId: 'u1', count: 10 });
    expect(g.raining).toBe(false); // đang nghỉ
  });
});

describe('Tiên Nhân Ban Phúc', () => {
  it('chọn người đang yếu và hồi đầy HP; không ai yếu thì không ban', () => {
    const g = new Game(5); g.bossEnabled = false; g.invasionEnabled = false;
    fill(g, 6);
    for (const e of g.entities.values()) e.mode = 'wander';
    expect(g.startBless()).toBe(false);
    const e = g.entities.get('u2')!; e.char.hp = maxHp(posOf(e.char.tuvi)) * 0.2;
    expect(g.startBless()).toBe(true);
    expect(e.char.hp).toBe(maxHp(posOf(e.char.tuvi)));
    const f = g.fx.find((x) => x.t === 'bless');
    expect(f && f.t === 'bless' && f.id).toBe('u2');
  });
});

describe('Trăng Máu', () => {
  it('Boss trăng máu có HP và quỹ thưởng gấp đôi, cùng điều kiện thì thường thì không', () => {
    const mk = (moon: boolean) => { const g = new Game(9, false, false); fill(g, 8); expect(g.startBoss(moon)).toBe(true); return g; };
    const a = mk(false), b = mk(true);
    expect(a.boss!.moon).toBe(false); expect(b.boss!.moon).toBe(true);
    expect(b.boss!.maxHp).toBeCloseTo(a.boss!.maxHp * 2, 0);
    expect(b.boss!.pool).toBe(a.boss!.pool * 2);
    expect(b.boss!.damageScale).toBeCloseTo(a.boss!.damageScale, 5);
    const f = b.fx.find((x) => x.t === 'bossSpawn'); expect(f && f.t === 'bossSpawn' && f.moon).toBe(true);
  });
});

describe('Bí Cảnh Mở Cửa', () => {
  it('cổng mở, người đi dạo chạy tới chạm, đóng cổng thì có thưởng; đông thì thưởng nhiều hơn', () => {
    const g = new Game(4, false, false); fill(g, 10);
    let k = 0; for (const e of g.entities.values()) { e.mode = 'wander'; e.pos = { x: 900 + (k++ % 10) * 4, y: 700 }; e.target = { ...e.pos }; }
    expect(g.startGate()).toBe(true);
    expect(g.gate).not.toBeNull();
    k = 0; for (const e of g.entities.values()) { e.pos = { x: g.gate!.pos.x + (k++ % 5) * 3, y: g.gate!.pos.y }; e.target = { ...e.pos }; } // đặt gần cổng để test không phụ thuộc vị trí cổng ngẫu nhiên
    const before = [...g.entities.values()].map((e) => e.char.tuvi);
    run(g, 45);
    expect(g.gate).toBeNull();
    const claims = g.fx.filter((f) => f.t === 'gateClaim');
    const close = g.fx.find((f) => f.t === 'gateClose');
    expect(close && close.t === 'gateClose' && close.claimed).toBe(claims.length);
    expect(claims.length).toBeGreaterThan(0);
    const after = [...g.entities.values()].map((e) => e.char.tuvi);
    expect(after.some((v, i) => v > before[i]! + 20)).toBe(true);
  });
});

describe('Lôi Đài Đại Cảnh', () => {
  it('Top 8 cùng Đại Cảnh đấu loại trực tiếp, có Quán quân và thưởng', () => {
    const g = new Game(11, false, false); fill(g, 8);
    let k = 0; for (const e of g.entities.values()) { e.mode = 'wander'; e.pos = { x: 700 + (k++ % 8) * 70, y: 700 }; e.target = { ...e.pos }; }
    expect(g.startArena()).toBe(true);
    expect(g.arena!.rounds).toBe(3);
    run(g, 600);
    const end = g.fx.find((f) => f.t === 'arenaEnd');
    expect(end).toBeTruthy();
    const matches = g.fx.filter((f) => f.t === 'arenaMatch').length;
    expect(matches).toBe(7);
    expect(g.arena).toBeNull();
    if (end && end.t === 'arenaEnd') { expect(end.champion).toBeTruthy(); expect(end.reward).toBeGreaterThan(0); }
  });
  it('không đủ 4 người cùng Đại Cảnh thì không mở', () => {
    const g = new Game(12, false, false); fill(g, 3);
    for (const e of g.entities.values()) e.mode = 'wander';
    expect(g.startArena()).toBe(false);
  });
});
