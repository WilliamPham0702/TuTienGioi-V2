import { DatabaseSync } from 'node:sqlite';
import type { Character } from '../character';
import type { LinhCanId } from '../config';

/** Lưu nhân vật bằng SQLite (khóa chính = TikTok User ID). Chỉ chạy trên Node, client không import. */
export class Store {
  private db: DatabaseSync;
  constructor(path = ':memory:') {
    this.db = new DatabaseSync(path);
    this.db.exec(`CREATE TABLE IF NOT EXISTS characters (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, linh_can TEXT NOT NULL,
      tuvi REAL NOT NULL, hp REAL NOT NULL, pvp_wins INTEGER NOT NULL)`);
  }
  saveAll(chars: Character[]) {
    const st = this.db.prepare(`INSERT INTO characters (id,name,linh_can,tuvi,hp,pvp_wins) VALUES (?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, tuvi=excluded.tuvi, hp=excluded.hp, pvp_wins=excluded.pvp_wins`);
    this.db.exec('BEGIN');
    try { for (const c of chars) st.run(c.id, c.name, c.linhCan, c.tuvi, c.hp, c.pvpWins); this.db.exec('COMMIT'); }
    catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
  loadAll(): Character[] {
    return (this.db.prepare('SELECT * FROM characters').all() as Record<string, unknown>[]).map((r) => ({
      id: r.id as string, name: r.name as string, linhCan: r.linh_can as LinhCanId,
      tuvi: r.tuvi as number, hp: r.hp as number, pvpWins: r.pvp_wins as number, online: false,
    }));
  }
  close() { this.db.close(); }
}
