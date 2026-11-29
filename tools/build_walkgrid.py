"""Sinh packages/core/src/walkgrid.ts: lưới đi được 10px từ mặt nạ bản đồ, trừ ao nước, nhà chòi, gốc cây và Khu Tu Luyện.
Chạy: python3 tools/build_walkgrid.py   (cần Pillow). Hằng ZONE phải khớp packages/core/src/config.ts."""
import json, math
from PIL import Image
V = 'Assets/World Map/vector'
CELL = 10
W, H = 1920 // CELL, 1080 // CELL
ZONE = dict(cx=1330, cy=935, rx=210, ry=55)
meta = json.load(open(V + '/world_map_meta.json'))
mask = Image.open(V + '/walkable_mask.png').convert('L').resize((W, H), Image.BOX).load()

def ell(x, y, cx, cy, rx, ry): return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1
rects = [  # nhà chòi và công trình nhỏ trong vườn: (x0, y0, x1, y1)
    (1365, 690, 1640, 840), (300, 575, 400, 645), (500, 625, 620, 705), (1555, 570, 1665, 640),
]
blocked = []
for w in meta['animation']['water_regions']:
    blocked.append(lambda x, y, w=w: ell(x, y, w['cx'], w['cy'], w['rx'] + 28, w['ry'] + 22))
for t in meta['animation']['trees']:
    px, py = t['pivot']
    rx = 12 if 'pine' in t['id'] else 10  # chỉ chặn đúng thân cây; vùng bóng tán lá vẫn đi được
    blocked.append(lambda x, y, px=px, py=py, rx=rx: ell(x, y, px, py - 2, rx, 7))
blocked.append(lambda x, y: ell(x, y, ZONE['cx'], ZONE['cy'], ZONE['rx'] + 60, ZONE['ry'] + 30))
rows = []
for gy in range(H):
    r = ''
    for gx in range(W):
        x, y = gx * CELL + CELL / 2, gy * CELL + CELL / 2
        ok = mask[gx, gy] > 200 and 330 <= y <= 1010
        if ok and any(x0 <= x <= x1 and y0 <= y <= y1 for x0, y0, x1, y1 in rects): ok = False
        if ok and any(b(x, y) for b in blocked): ok = False
        r += '1' if ok else '0'
    rows.append(r)
open('packages/core/src/walkgrid.ts', 'w').write(
    '// Sinh bởi tools/build_walkgrid.py từ walkable_mask.png + ao nước, nhà chòi, gốc cây, Khu Tu Luyện. 1 = đi được.\n'
    'export const WALK_GRID = {\n  w: %d,\n  h: %d,\n  cell: %d,\n  rows: [\n%s\n  ],\n} as const;\n' % (W, H, CELL, ',\n'.join('    "%s"' % r for r in rows)))
print('walkable ratio', sum(r.count('1') for r in rows) / (W * H))
