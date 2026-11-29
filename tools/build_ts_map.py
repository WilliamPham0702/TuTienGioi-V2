"""Ghép bản đồ thử nghiệm kiểu Tiny Swords: packages/client/public/map/ts_bg.png (1920x1080).
Ảnh này KHÔNG commit (Tiny Swords cấm phát tán lại); game chỉ dùng khi có file, thiếu thì quay về ảnh nền gốc.
Chạy: python3 tools/build_ts_map.py "<thư mục 'Tiny Swords (Free Pack)'>"   (cần pillow, numpy, opencv-python)
Đất cỏ = vùng đi được (walkgrid.ts) nở ra; nhà, cây, đá chỉ đặt chỗ KHÔNG đi được để nhân vật không xuyên vật cản.
Ảnh kiểm tra vùng đi được: /tmp/ts_overlay.png"""
import re, sys, random
import numpy as np, cv2
from PIL import Image

PACK = sys.argv[1]
OUT = 'packages/client/public/map/ts_bg.png'
W, H, T = 1920, 1080, 64
ZONE = dict(cx=600, cy=1017, rx=125, ry=45)  # khớp config.ts
rnd = random.Random(7)

def img(p): return Image.open(f'{PACK}/{p}').convert('RGBA')

# ---- vùng đi được từ walkgrid.ts
rows = re.findall(r'"([01]+)"', open('packages/core/src/walkgrid.ts').read())
walk = np.kron(np.array([[int(ch) for ch in r] for r in rows], np.uint8), np.ones((10, 10), np.uint8))[:H, :W]
yy, xx = np.mgrid[0:H, 0:W]
zone_in = ((xx - ZONE['cx']) / ZONE['rx']) ** 2 + ((yy - ZONE['cy']) / ZONE['ry']) ** 2 <= 1
blocked = cv2.dilate(walk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31)))  # lề quanh vùng đi được: không đặt vật cản vào đây
blocked[((xx - ZONE['cx']) / (ZONE['rx'] + 50)) ** 2 + ((yy - ZONE['cy']) / (ZONE['ry'] + 40)) ** 2 <= 1] = 1  # chừa Khu Tu Luyện

# ---- đất liền: vùng đi được nở ra, làm mượt
land = cv2.dilate(walk, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (281, 281)))
land[((xx - ZONE['cx']) / (ZONE['rx'] + 130)) ** 2 + ((yy - ZONE['cy']) / (ZONE['ry'] + 110)) ** 2 <= 1] = 1
land = (cv2.GaussianBlur(land.astype(np.float32), (0, 0), 28) > 0.5).astype(np.uint8)
GR, GC = (H + T - 1) // T, W // T
tl = np.zeros((GR, GC), bool)
for r in range(GR):
    for c in range(GC):
        tl[r, c] = land[r * T:(r + 1) * T, c * T:(c + 1) * T].mean() > 0.5
def L(r, c): return True if r < 0 or c < 0 or r >= GR or c >= GC else bool(tl[r, c])

canvas = Image.new('RGBA', (W, GR * T), (0, 0, 0, 255))
water = img('Terrain/Tileset/Water Background color.png')
for r in range(GR):
    for c in range(GC): canvas.paste(water, (c * T, r * T))
foam = img('Terrain/Tileset/Water Foam.png').crop((0, 0, 192, 192))
tm = img('Terrain/Tileset/Tilemap_color1.png')
def tile(ci, ri): return tm.crop((ci * T, ri * T, ci * T + T, ri * T + T))
# bọt sóng quanh bờ (vẽ trước đất để lộ ra mép)
for r in range(GR):
    for c in range(GC):
        if tl[r, c] and not all(L(r + dr, c + dc) for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1))):
            canvas.alpha_composite(foam, (c * T - 64, r * T - 64))
for r in range(GR):
    for c in range(GC):
        if not tl[r, c]: continue
        n, s, w_, e = L(r - 1, c), L(r + 1, c), L(r, c - 1), L(r, c + 1)
        ci = 1 if (w_ and e) else 0 if e else 2 if w_ else 3
        ri = 1 if (n and s) else 0 if s else 2 if n else 3
        canvas.alpha_composite(tile(ci, ri), (c * T, r * T))
canvas = canvas.crop((0, 0, W, H))

# ---- vật trang trí: chỉ đặt chỗ không đi được
placed = []  # (x0,y0,x1,y1) đã chiếm
def free(box, need_land=True):
    x0, y0, x1, y1 = [int(v) for v in box]
    if x0 < 0 or y0 < 0 or x1 > W or y1 > H: return False
    if blocked[y0:y1, x0:x1].any(): return False
    if need_land and land[y0:y1, x0:x1].mean() < 0.97: return False
    return not any(not (x1 <= a or x0 >= c or y1 <= b or y0 >= d) for a, b, c, d in placed)
def put(sprite, x, y, foot, scale=1.0):
    """Đặt sprite có chân tại (x,y); foot=(rộng,cao) vùng chiếm đất ở chân. Trả về True nếu đặt được."""
    if scale != 1.0: sprite = sprite.resize((int(sprite.width * scale), int(sprite.height * scale)), Image.NEAREST)
    fw, fh = foot[0] * scale, foot[1] * scale
    box = (x - fw / 2, y - fh, x + fw / 2, y)
    if not free(box): return False
    placed.append(tuple(int(v) for v in box))
    canvas.alpha_composite(sprite, (int(x - sprite.width / 2), int(y - sprite.height)))
    return True
def scatter(make, n, foot, scale=1.0, tries=4000, region=None):
    got = 0
    for _ in range(tries):
        if got >= n: break
        x, y = (rnd.randint(40, W - 40), rnd.randint(120, H - 10)) if not region else (rnd.randint(region[0], region[2]), rnd.randint(region[1], region[3]))
        if put(make(), x, y, foot, scale): got += 1
    return got

def frame0(p, fw=None):
    s = img(p); fw = fw or s.height
    return s.crop((0, 0, fw, s.height))

# công trình lớn trước (sắp theo y để che đúng thứ tự), rồi cây, bụi, đá
blds = []
for col, names in (('Blue', ['Monastery', 'Tower', 'Castle']), ('Yellow', ['House1', 'House2', 'House3', 'Archery', 'Barracks']), ('Red', ['House1', 'House2']), ('Purple', ['House3'])):
    for nm in names: blds.append(img(f'Buildings/{col} Buildings/{nm}.png'))
big = [b for b in blds if b.width >= 190]
mid = [b for b in blds if b.width < 190]
# Tu Luyện Quán (Monastery) ngay sau Khu Tu Luyện
mon = img('Buildings/Blue Buildings/Monastery.png')
for dy in range(-170, -60, 10):
    if put(mon, ZONE['cx'], ZONE['cy'] + dy, (150, 90)): break
scatter(lambda: rnd.choice(big), 5, (150, 90))
scatter(lambda: rnd.choice(mid), 16, (100, 70))
trees = [frame0(f'Terrain/Resources/Wood/Trees/Tree{i}.png') for i in (1, 2, 3, 4)]
scatter(lambda: rnd.choice(trees), 34, (50, 28), 0.7)
bush = [frame0(f'Terrain/Decorations/Bushes/Bushe{i}.png', 128) for i in (1, 2, 3, 4)]
scatter(lambda: rnd.choice(bush), 30, (60, 30), 0.8)
rocks = [img(f'Terrain/Decorations/Rocks/Rock{i}.png') for i in (1, 2, 3, 4)]
scatter(lambda: rnd.choice(rocks), 30, (40, 24))
stumps = [img(f'Terrain/Resources/Wood/Trees/Stump {i}.png') for i in (1, 2, 3, 4)]
scatter(lambda: rnd.choice(stumps), 8, (50, 28), 0.6)
# vòng đá quanh Khu Tu Luyện cho dễ thấy
for k in range(10):
    a = k / 10 * 6.2832
    x, y = ZONE['cx'] + np.cos(a) * (ZONE['rx'] + 22), ZONE['cy'] + np.sin(a) * (ZONE['ry'] + 18)
    r_ = rocks[k % 4]
    if 0 <= y < H: canvas.alpha_composite(r_, (int(x - 32), int(y - 40)))
# nền sáng của Khu Tu Luyện
glow = Image.new('RGBA', (W, H), (0, 0, 0, 0))
g = np.zeros((H, W, 4), np.uint8)
g[zone_in] = (255, 244, 190, 70)
canvas.alpha_composite(Image.fromarray(g))
canvas.convert('RGB').save(OUT)
ov = np.array(canvas.convert('RGB'))
ov[walk == 1] = (0.55 * ov[walk == 1] + 0.45 * np.array([255, 0, 0])).astype(np.uint8)
Image.fromarray(ov).save('/tmp/ts_overlay.png')
print('đã ghi', OUT, 'đã đặt', len(placed), 'vật')
