"""Sinh packages/core/src/walkgrid.ts từ ẢNH NỀN GỐC (Assets/World Map/world_map_hires.png): nhận diện nền đá lát bằng màu,
trừ vách đá, cầu, công trình, ao; chừa lề an toàn quanh vật cản và trừ Khu Tu Luyện.
Chạy: python3 tools/build_walkgrid.py   (cần opencv-python, numpy). Hằng ZONE phải khớp packages/core/src/config.ts.
Ảnh kiểm tra: /tmp/walk_overlay.jpg"""
import cv2, numpy as np
CELL = 10
W, H = 1920 // CELL, 1080 // CELL
ZONE = dict(cx=600, cy=1017, rx=125, ry=45)
im = cv2.imread('Assets/World Map/world_map_hires.png')
im = cv2.resize(im, (1920, 1080), interpolation=cv2.INTER_AREA)
hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype(float)
h, s, v = hsv[..., 0] * 2, hsv[..., 1] / 255, hsv[..., 2] / 255
m = ((s < 0.22) & (v > 0.55) & (v < 0.93) & ((h < 70) | (h > 230))).astype(np.uint8)
m[:350] = 0
m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, np.ones((31, 31), np.uint8))
# vùng cấm vẽ tay (đa giác, toạ độ 1920x1080): vách đá, thác, cầu qua vực, bậc thềm ngoài rìa
CUT = [
    [(0, 760), (250, 760), (330, 1080), (0, 1080)],          # vách đá + thác dưới trái
    [(1560, 900), (1920, 860), (1920, 1080), (1560, 1080)],  # vách đá dưới phải
    [(720, 1000), (1260, 960), (1260, 1080), (720, 1080)],   # cầu + vực dưới giữa
    [(0, 350), (130, 350), (130, 560), (0, 560)],            # rìa trái
    [(1800, 350), (1920, 350), (1920, 700), (1800, 700)],    # rìa phải
]
# lấp các lỗ nhỏ (họa tiết trận đồ trên nền đá); ao, nhà chòi, cổng lớn là lỗ to nên vẫn bị chặn
n0, lab0, st0, _ = cv2.connectedComponentsWithStats(1 - m)
for i in range(1, n0):
    x, y, w, h_, a = st0[i]
    if a < 16000 and x > 0 and y > 0 and x + w < 1920 and y + h_ < 1080: m[lab0 == i] = 1
for (x0, y0, x1, y1) in [(140, 540, 270, 650), (670, 350, 840, 440), (1260, 340, 1530, 440), (1140, 800, 1520, 890), (1430, 900, 1920, 1080)]:
    m[y0:y1, x0:x1] = 0  # công trình/cổng/ao nhỏ nhận nhầm là nền đá
for poly in CUT: cv2.fillPoly(m, [np.array(poly, np.int32)], 0)
m = cv2.erode(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (21, 21)))  # lề an toàn ~10px: không đứng sát lan can, ao, nhà
n, lab, st, _ = cv2.connectedComponentsWithStats(m)
keep = np.zeros_like(m)
for i in range(1, n):
    if st[i, cv2.CC_STAT_AREA] > 6000: keep[lab == i] = 1
m = keep
yy, xx = np.mgrid[0:1080, 0:1920]
zone = ((xx - ZONE['cx']) / (ZONE['rx'] + 40)) ** 2 + ((yy - ZONE['cy']) / (ZONE['ry'] + 22)) ** 2 <= 1
mz = m.copy()  # lưới đi được = nền đá trừ Khu Tu Luyện (khu có lối vào riêng của sim)
mz[zone] = 0
rows = []
for gy in range(H):
    r = ''
    for gx in range(W):
        blk = mz[gy * CELL:(gy + 1) * CELL, gx * CELL:(gx + 1) * CELL]
        r += '1' if blk.mean() > 0.95 else '0'
    rows.append(r)
open('packages/core/src/walkgrid.ts', 'w').write(
    '// Sinh bởi tools/build_walkgrid.py từ ảnh nền gốc world_map_hires.png. 1 = đi được.\n'
    'export const WALK_GRID = {\n  w: %d,\n  h: %d,\n  cell: %d,\n  rows: [\n%s\n  ],\n} as const;\n' % (W, H, CELL, ',\n'.join('    "%s"' % r for r in rows)))
ov = im.copy()
for gy in range(H):
    for gx in range(W):
        if rows[gy][gx] == '1': ov[gy * CELL:(gy + 1) * CELL, gx * CELL:(gx + 1) * CELL] = (0.55 * ov[gy * CELL:(gy + 1) * CELL, gx * CELL:(gx + 1) * CELL] + 0.45 * np.array([0, 255, 0])).astype(np.uint8)
cv2.ellipse(ov, (ZONE['cx'], ZONE['cy']), (ZONE['rx'], ZONE['ry']), 0, 0, 360, (255, 255, 0), 3)
cv2.imwrite('/tmp/walk_overlay.jpg', ov)
print('walkable ratio', sum(r.count('1') for r in rows) / (W * H))
