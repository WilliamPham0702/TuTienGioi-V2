import { describe, expect, it } from 'vitest';
import { Game, INVASION, maxHp, posOf, type Fx, type InvasionPhase } from '../src';

const make = () => {
  const g = new Game(5, false, false);
  for (let i = 0; i < 40; i++) { g.handle({ id: 'j' + i, type: 'join', userId: 'u' + i, name: 'U' + i }); const e = g.entities.get('u' + i)!; e.char.tuvi = 400; e.char.hp = maxHp(posOf(400)); e.mode = 'wander'; e.cool = 999; }
  g.drainFx();
  g.startInvasion();
  return g;
};

/** Chạy hết sự kiện, ghi lại thứ tự pha, thời lượng từng pha và hiệu ứng phát ra trong pha nào. */
const play = (heartsPerSec = 0) => {
  const g = make();
  const order: InvasionPhase[] = [];
  const secs: Partial<Record<InvasionPhase, number>> = {};
  const fx: { phase: InvasionPhase | null; f: Fx }[] = [];
  const demonsAt: Partial<Record<InvasionPhase, number>> = {};
  const collect = () => { for (const f of g.drainFx()) fx.push({ phase: g.invasion?.phase ?? null, f }); };
  collect();
  for (let n = 0; g.invasion && n < 6000; n++) {
    const ph = g.invasion.phase;
    if (order[order.length - 1] !== ph) { order.push(ph); demonsAt[ph] = [...g.entities.values()].filter((e) => e.demon).length; }
    secs[ph] = (secs[ph] ?? 0) + 0.1;
    if (heartsPerSec && n % 10 === 0) for (let k = 0; k < heartsPerSec; k++) g.handle({ id: `h${n}-${k}`, type: 'hearts', userId: 'u' + ((n / 10 + k) % 40), count: 1 }); // tim chia đều nhiều người
    g.tick(0.1); collect();
  }
  return { g, order, secs, fx, demonsAt };
};

describe('Trình tự Ma Vực Xâm Lấn', () => {
  it('thông báo → dàn trận → CHIẾN ĐẤU → đánh → công bố thắng thua → Tiên Đế Giáng Lâm', () => {
    expect(play().order).toEqual(['infect', 'form', 'call', 'battle', 'result', 'bless']);
  });
  it('chỉ đánh nhau sau chữ CHIẾN ĐẤU', () => {
    const hits = play().fx.filter((x) => x.f.t === 'invHit');
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every((x) => x.phase === 'battle' || x.phase === 'result')).toBe(true);
  });
  it('các pha thông báo đủ lâu để đọc', () => {
    const { secs } = play();
    expect(secs.call!).toBeGreaterThanOrEqual(INVASION.callSeconds - 0.15);
    expect(secs.result!).toBeGreaterThanOrEqual(INVASION.resultSeconds - 0.15);
    expect(INVASION.callSeconds).toBeGreaterThanOrEqual(3);
    expect(INVASION.resultSeconds).toBeGreaterThanOrEqual(4);
  });
  it('công bố thắng thua trước, giải trừ ma khí và phát thưởng khi Tiên Đế giáng lâm', () => {
    const { fx, demonsAt } = play();
    const end = fx.filter((x) => x.f.t === 'invEnd'), bless = fx.filter((x) => x.f.t === 'invBless');
    expect(end.map((x) => x.phase)).toEqual(['result']);
    expect(bless.map((x) => x.phase)).toEqual(['bless']);
    expect(demonsAt.result).toBe(20);
    expect(demonsAt.bless).toBe(0);
    expect((bless[0]!.f as { reward: number }).reward).toBeGreaterThan(0);
  });
  it('thưởng chỉ vào Tu Vi từ pha Tiên Đế', () => {
    const g = make();
    const total = () => [...g.entities.values()].reduce((s, e) => s + e.char.tuvi, 0);
    while (g.invasion!.phase !== 'result') g.tick(0.1);
    const atResult = total();
    while (g.invasion!.phase === 'result') g.tick(0.1);
    expect(g.invasion!.reward).toBeGreaterThan(0);
    expect(total() - atResult).toBeGreaterThanOrEqual(g.invasion!.reward);
  });
  it('thả nhiều tim không làm trận kết thúc chớp nhoáng', () => {
    const calm = play(0).secs.battle!, hot = play(20).secs.battle!;
    expect(calm).toBeGreaterThan(30);
    expect(hot).toBeGreaterThan(30);
  });
});
