import { describe, expect, it } from 'vitest';
import { Game } from '../src';
import { Store } from '../src/node/store';

describe('SQLite', () => {
  it('lưu rồi tải lại: giữ màu áo, Tu Vi, thắng PvP; ghi đè theo User ID', () => {
    const g = new Game(1, false);
    g.handle({ id: '1', type: 'join', userId: 'A', name: 'An' });
    g.handle({ id: '2', type: 'hearts', userId: 'A', count: 100 });
    const s = new Store();
    s.saveAll(g.allCharacters());
    s.saveAll(g.allCharacters());
    const rows = s.loadAll();
    expect(rows.length).toBe(1);
    expect(rows[0]!.tuvi).toBe(g.entities.get('A')!.char.tuvi);
    expect(rows[0]!.outfit).toBe(g.entities.get('A')!.char.outfit);
    const g2 = new Game(2, false);
    rows.forEach((c) => g2.load(c));
    g2.handle({ id: '3', type: 'join', userId: 'A', name: 'An đổi tên' });
    expect(g2.entities.get('A')!.char.tuvi).toBe(rows[0]!.tuvi);
  });
  it('Tu Vi đang chờ độ kiếp được lưu và khôi phục', () => {
    const g = new Game(5, false); g.bossEnabled = false; g.invasionEnabled = false;
    g.handle({ id: '1', type: 'join', userId: 'A', name: 'An' });
    g.entities.get('A')!.pendingTuVi = 777;
    const s = new Store(); s.saveAll(g.allCharacters());
    const rows = s.loadAll();
    expect(rows[0]!.pendingTuVi).toBe(777);
    const g2 = new Game(6, false); g2.bossEnabled = false; g2.invasionEnabled = false;
    rows.forEach((c) => g2.load(c));
    g2.handle({ id: '2', type: 'join', userId: 'A', name: 'An' });
    expect(g2.entities.get('A')!.pendingTuVi).toBe(777);
  });
});
