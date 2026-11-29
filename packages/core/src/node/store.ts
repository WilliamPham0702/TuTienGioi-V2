import { DatabaseSync } from 'node:sqlite';
import type { Character } from '../character';
import { OUTFITS, type OutfitId } from '../config';

/** Lưu nhân vật bằng SQLite (khóa chính = TikTok User ID). Chỉ chạy trên Node, client không import. */
export class Store {
  private db: DatabaseSync;
  constructor(path = ':memory:') {
    this.db = new DatabaseSync(path);
    this.db.exec(`CREATE TABLE IF NOT EXISTS characters (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, outfit TEXT NOT NULL,
      tuvi REAL NOT NULL, hp REAL NOT NULL, pvp_wins INTEGER NOT NULL)`);
    // nâng cấp bản lưu cũ: Linh Căn -> màu áo (D-056), thêm cột Tu Vi chờ độ kiếp
    const cols = (this.db.prepare('PRAGMA table_info(characters)').all() as { name: string }[]).map((c) => c.name);
    if (cols.includes('linh_can') && !cols.includes('outfit')) this.db.exec('ALTER TABLE characters RENAME COLUMN linh_can TO outfit');
    if (!cols.includes('pending')) this.db.exec('ALTER TABLE characters ADD COLUMN pending REAL NOT NULL DEFAULT 0');
  }
  saveAll(chars: Character[]) {
    const st = this.db.prepare(`INSERT INTO characters (id,name,outfit,tuvi,hp,pvp_wins,pending) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET name=excluded.name, tuvi=excluded.tuvi, hp=excluded.hp, pvp_wins=excluded.pvp_wins, pending=excluded.pending`);
    this.db.exec('BEGIN');
    try { for (const c of chars) st.run(c.id, c.name, c.outfit, c.tuvi, c.hp, c.pvpWins, c.pendingTuVi ?? 0); this.db.exec('COMMIT'); }
    catch (e) { this.db.exec('ROLLBACK'); throw e; }
  }
  loadAll(): Character[] {
    return (this.db.prepare('SELECT * FROM characters').all() as Record<string, unknown>[]).map((r) => ({
      id: r.id as string, name: r.name as string, outfit: (OUTFITS as readonly string[]).includes(r.outfit as string) ? (r.outfit as OutfitId) : 'tap',
      tuvi: r.tuvi as number, hp: r.hp as number, pvpWins: r.pvp_wins as number, online: false, ...((r.pending as number) > 0 ? { pendingTuVi: r.pending as number } : {}),
    }));
  }
  close() { this.db.close(); }
}
