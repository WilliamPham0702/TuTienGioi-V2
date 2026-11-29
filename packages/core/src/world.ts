import { WALK_GRID } from './walkgrid';
import { WORLD, ZONE } from './config';
import type { Rng } from './rng';

export interface Vec { x: number; y: number }

const { w: GW, h: GH, cell: CELL } = WALK_GRID;
const walk: Uint8Array = (() => {
  const a = new Uint8Array(GW * GH);
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) a[y * GW + x] = WALK_GRID.rows[y]![x] === '1' ? 1 : 0;
  return a;
})();
const walkCells: Vec[] = (() => {
  const out: Vec[] = [];
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (walk[y * GW + x]) out.push({ x: x * CELL + CELL / 2, y: y * CELL + CELL / 2 });
  return out;
})();

export function isWalkable(x: number, y: number): boolean {
  const cx = Math.floor(x / CELL), cy = Math.floor(y / CELL);
  if (cx < 0 || cy < 0 || cx >= GW || cy >= GH) return false;
  return walk[cy * GW + cx] === 1;
}

export function randomWalkable(rng: Rng): Vec {
  const c = walkCells[Math.floor(rng() * walkCells.length)]!;
  return { x: c.x + (rng() - 0.5) * CELL * 0.9, y: c.y + (rng() - 0.5) * CELL * 0.9 };
}

export function nearestWalkable(p: Vec): Vec {
  if (isWalkable(p.x, p.y)) return { ...p };
  let best = walkCells[0]!, bd = Infinity;
  for (const c of walkCells) {
    const d = (c.x - p.x) ** 2 + (c.y - p.y) ** 2;
    if (d < bd) { bd = d; best = c; }
  }
  return { ...best };
}

/** Điểm giữa quảng trường: ô đi được gần trọng tâm các ô đi được nhất. */
export const WORLD_CENTER: Vec = (() => {
  let sx = 0, sy = 0;
  for (const c of walkCells) { sx += c.x; sy += c.y; }
  return nearestWalkable({ x: sx / walkCells.length, y: sy / walkCells.length });
})();

/** Bước đi về đích; chạm vật cản thì thử trượt theo từng trục, vẫn kẹt thì báo false. */
export function stepToward(p: Vec, target: Vec, dist: number, free = false): boolean {
  const dx = target.x - p.x, dy = target.y - p.y;
  const d = Math.hypot(dx, dy);
  if (d < 1e-6) return true;
  const k = Math.min(1, dist / d);
  const nx = p.x + dx * k, ny = p.y + dy * k;
  if (free || isWalkable(nx, ny)) { p.x = nx; p.y = ny; return true; }
  if (isWalkable(nx, p.y)) { p.x = nx; return true; }
  if (isWalkable(p.x, ny)) { p.y = ny; return true; }
  return false;
}

export const clampWorld = (p: Vec) => {
  p.x = Math.min(WORLD.width, Math.max(0, p.x));
  p.y = Math.min(WORLD.height, Math.max(0, p.y));
};

/** Chỗ ngồi trong Khu Tu Luyện: lưới các điểm nằm trong elip. */
export const ZONE_SEATS: Vec[] = (() => {
  const out: Vec[] = [];
  const rx = ZONE.rx - 22, ry = ZONE.ry - 14;
  for (let dy = -ry; dy <= ry; dy += ZONE.seatDy) {
    const row = Math.round(dy / ZONE.seatDy) % 2 ? ZONE.seatDx / 2 : 0;
    for (let dx = -rx; dx <= rx; dx += ZONE.seatDx) {
      const x = dx + row;
      if ((x / rx) ** 2 + (dy / ry) ** 2 <= 1) out.push({ x: ZONE.cx + x, y: ZONE.cy + dy });
    }
  }
  return out;
})();

/** Điểm bước ra khỏi khu (mép dưới elip, đi được) rồi mới khám phá. */
export const ZONE_EXIT: Vec = nearestWalkable({ x: ZONE.cx + ZONE.rx + 60, y: ZONE.cy - 40 });
export const inZone = (p: Vec) => ((p.x - ZONE.cx) / (ZONE.rx + 12)) ** 2 + ((p.y - ZONE.cy) / (ZONE.ry + 10)) ** 2 <= 1;
