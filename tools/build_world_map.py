#!/usr/bin/env python3
"""Ve ban do Thien Cung Giua May Ngan bang vector, tach lop de lam hoat anh.
Toa do 1920x1080. Xuat SVG tung lop, master SVG, mat na, JSON, PNG."""
import json, math, os, random, subprocess, sys

W, H = 1920, 1080
OUT = sys.argv[1]
rng = random.Random(7)

DEFS = """
<defs>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c63cf"/><stop offset=".45" stop-color="#6fb0ee"/><stop offset="1" stop-color="#e3f2fb"/></linearGradient>
<linearGradient id="gMtn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fa9dc"/><stop offset="1" stop-color="#cfdcf0"/></linearGradient>
<linearGradient id="gMtn2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7f9bd0"/><stop offset="1" stop-color="#bccbe8"/></linearGradient>
<linearGradient id="gCliff" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a7b2ad"/><stop offset="1" stop-color="#5d7469"/></linearGradient>
<linearGradient id="gMoss" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ccf76"/><stop offset="1" stop-color="#4f9a62"/></linearGradient>
<linearGradient id="gRoof" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cc5b5"/><stop offset="1" stop-color="#1b7f88"/></linearGradient>
<linearGradient id="gRoofR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0765a"/><stop offset="1" stop-color="#b9402f"/></linearGradient>
<linearGradient id="gWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2654a"/><stop offset="1" stop-color="#a93a33"/></linearGradient>
<linearGradient id="gStone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c4bbcc"/><stop offset=".5" stop-color="#d3c8c2"/><stop offset="1" stop-color="#dccfbd"/></linearGradient>
<linearGradient id="gWater" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#52dbd4"/><stop offset="1" stop-color="#1b8fb8"/></linearGradient>
<linearGradient id="gFall" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#bfe8f7"/><stop offset=".5" stop-color="#ffffff"/><stop offset="1" stop-color="#a9dcf0"/></linearGradient>
<radialGradient id="gPink" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffd0e4"/><stop offset=".6" stop-color="#f58bb5"/><stop offset="1" stop-color="#d9568f"/></radialGradient>
<radialGradient id="gPink2" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#ffe0c8"/><stop offset=".6" stop-color="#f7a07c"/><stop offset="1" stop-color="#d9606a"/></radialGradient>
<radialGradient id="gGreen" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#8fd67a"/><stop offset="1" stop-color="#2f7d4f"/></radialGradient>
<radialGradient id="gCloud" cx=".5" cy=".4" r=".6"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e3eefb" stop-opacity=".0"/></radialGradient>
<radialGradient id="gGlow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff" stop-opacity=".95"/><stop offset="1" stop-color="#bfe9ff" stop-opacity="0"/></radialGradient>
<linearGradient id="gCrystal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6fbff"/><stop offset="1" stop-color="#66c9f0"/></linearGradient>
</defs>"""

blockers = []        # vung khong di duoc (cho mat na): ('e',cx,cy,rx,ry) | ('r',x,y,w,h) | ('p',[(x,y)..])
water_regions = []   # ao nuoc
fall_regions = []    # thac
petal_emitters = []  # diem phat hoa roi
mist_emitters = []
trees = []           # sprite cay: id, bbox, pivot


def f(v):
    return f"{v:.1f}"


def ell(cx, cy, rx, ry, fill, extra=""):
    return f'<ellipse cx="{f(cx)}" cy="{f(cy)}" rx="{f(rx)}" ry="{f(ry)}" fill="{fill}" {extra}/>'


def rect(x, y, w, h, fill, extra=""):
    return f'<rect x="{f(x)}" y="{f(y)}" width="{f(w)}" height="{f(h)}" fill="{fill}" {extra}/>'


def poly(pts, fill, extra=""):
    return f'<polygon points="{" ".join(f"{f(x)},{f(y)}" for x, y in pts)}" fill="{fill}" {extra}/>'


def cloud(cx, cy, s, op=0.95):
    g = [f'<g opacity="{op}">']
    for dx, dy, r in [(-1.2, 0.2, .55), (-.5, -.2, .75), (.3, -.35, .85), (1.1, -.05, .65), (1.8, .25, .5), (0, .3, .8), (.9, .35, .7)]:
        g.append(ell(cx + dx * s, cy + dy * s * .6, r * s, r * s * .62, "url(#gCloud)"))
        g.append(ell(cx + dx * s, cy + dy * s * .6, r * s * .6, r * s * .4, "#fff", 'opacity=".75"'))
    g.append('</g>')
    return "".join(g)


def roof(cx, y, w, hr, grad="gRoof"):
    d = (f"M{f(cx-w/2-.1*w)},{f(y-.1*hr)} Q{f(cx-w/2+.02*w)},{f(y+.04*hr)} {f(cx-w/2+.12*w)},{f(y)} "
         f"L{f(cx+w/2-.12*w)},{f(y)} Q{f(cx+w/2-.02*w)},{f(y+.04*hr)} {f(cx+w/2+.1*w)},{f(y-.1*hr)} "
         f"Q{f(cx+w*.28)},{f(y-hr*.5)} {f(cx)},{f(y-hr)} Q{f(cx-w*.28)},{f(y-hr*.5)} {f(cx-w/2-.1*w)},{f(y-.1*hr)} Z")
    return (f'<path d="{d}" fill="url(#{grad})" stroke="#0f5560" stroke-width="{f(max(.8,w*.012))}"/>'
            f'<path d="M{f(cx-w/2+.08*w)},{f(y-.02*hr)} Q{f(cx)},{f(y-hr*.55)} {f(cx+w/2-.08*w)},{f(y-.02*hr)}" fill="none" stroke="#f2c14e" stroke-width="{f(max(.8,w*.014))}" opacity=".9"/>')


def pavilion(cx, by, w, h, tiers=2, grad="gRoof", block=True, wall="url(#gWall)"):
    g = []
    g.append(rect(cx - w * .62, by - h * .06, w * 1.24, h * .14, "#cfc7c0", 'stroke="#9d948f" stroke-width="1"'))
    bh = h * .42
    g.append(rect(cx - w / 2, by - bh - h * .06, w, bh, wall))
    g.append(rect(cx - w * .13, by - bh * .8 - h * .06, w * .26, bh * .8, "#6b2a2a", 'opacity=".75"'))
    for i in range(5):
        x = cx - w / 2 + i * w / 4 - w * .02
        g.append(rect(x, by - bh - h * .06, w * .04, bh, "#f2c14e"))
    y = by - bh - h * .06
    g.append(roof(cx, y, w * 1.25, h * .26, grad))
    for t in range(1, tiers):
        y2 = y - h * .26 * t * .8
        g.append(roof(cx, y2, w * (1.25 - .3 * t), h * .22, grad))
    top = y - h * .26 * tiers * .8 - h * .2
    g.append(ell(cx, top, w * .035, w * .05, "#f2c14e"))
    if block:
        blockers.append(('r', cx - w * .64, by - h * .12, w * 1.28, h * .3))
    return "".join(g)


def cliff(x, y, w, h, moss=True):
    """Vach da: dinh phang, chan nhon."""
    pts = [(x, y), (x + w, y), (x + w * .94, y + h * .5), (x + w * .8, y + h * .85), (x + w * .55, y + h),
           (x + w * .3, y + h * .88), (x + w * .1, y + h * .55)]
    s = poly(pts, "url(#gCliff)", 'stroke="#4f645b" stroke-width="1.5"')
    for i in range(6):
        px = x + w * (.12 + .15 * i)
        s += f'<path d="M{f(px)},{f(y+h*.15)} l{f(rng.uniform(-8,8))},{f(h*.5)}" stroke="#4a5f56" stroke-width="2" opacity=".35"/>'
    if moss:
        s += ell(x + w / 2, y + 2, w / 2 + 2, h * .1, "url(#gMoss)")
    return s


def waterfall(x, y, w, h, cls="wf", reg=True):
    """Than thac: nen + vet nuoc de chay."""
    s = [f'<g class="{cls}-body">', rect(x, y, w, h, "url(#gFall)", 'opacity=".92"')]
    n = max(3, int(w / 7))
    for i in range(n):
        sx = x + w * (i + .5) / n
        d = rng.uniform(6, 14)
        s.append(f'<line class="{cls}" x1="{f(sx)}" y1="{f(y)}" x2="{f(sx+rng.uniform(-2,2))}" y2="{f(y+h)}" '
                 f'stroke="#ffffff" stroke-width="{f(max(1.2,w/n*.45))}" stroke-dasharray="{f(d)} {f(d*1.6)}" '
                 f'stroke-linecap="round" opacity=".85" style="--o:{f(rng.uniform(0,40))}"/>')
    s.append('</g>')
    if reg:
        fall_regions.append({"x": round(x), "y": round(y), "w": round(w), "h": round(h)})
        mist_emitters.append({"x": round(x + w / 2), "y": round(y + h), "r": round(w * .9 + 20)})
    return "".join(s)


def lantern(x, y, s=1.0):
    return (rect(x - 2 * s, y - 34 * s, 4 * s, 34 * s, "#cfc7c0") + ell(x, y - 40 * s, 7 * s, 9 * s, "#ffd36b", 'stroke="#c4752a" stroke-width="1"')
            + ell(x, y - 40 * s, 14 * s, 16 * s, "url(#gGlow)", 'opacity=".55"'))


def tree(tid, cx, by, s, kind="cherry", glow=1.0):
    """Cay: than + tan. Tra ve (svg, bbox)."""
    g = [f'<g id="{tid}" class="tree" data-px="{f(cx)}" data-py="{f(by)}">']
    th = 70 * s
    g.append(f'<path d="M{f(cx-6*s)},{f(by)} Q{f(cx-3*s)},{f(by-th*.5)} {f(cx-12*s)},{f(by-th)} L{f(cx+10*s)},{f(by-th)} Q{f(cx+3*s)},{f(by-th*.5)} {f(cx+7*s)},{f(by)} Z" fill="#6a4535"/>')
    if kind == "cherry":
        grads = ["gPink", "gPink", "gPink2"] if tid.endswith("o") else ["gPink", "gPink", "gPink"]
        blobs = [(0, -th - 40 * s, 62 * s, 46 * s), (-48 * s, -th - 12 * s, 44 * s, 34 * s), (50 * s, -th - 10 * s, 46 * s, 34 * s),
                 (-18 * s, -th - 66 * s, 40 * s, 30 * s), (24 * s, -th - 62 * s, 38 * s, 28 * s)]
        for i, (dx, dy, rx, ry) in enumerate(blobs):
            g.append(ell(cx + dx, by + dy, rx, ry, f"url(#{grads[i%3]})"))
        for _ in range(26):
            dx, dy = rng.uniform(-70, 70) * s, rng.uniform(-th - 100 * s, -th + 10 * s)
            g.append(ell(cx + dx, by + dy, 4.2 * s, 3.2 * s, "#ffe3ef", 'opacity=".85"'))
        bbox = (cx - 105 * s, by - th - 110 * s, 210 * s, th + 112 * s)
        petal_emitters.append({"x": round(cx), "y": round(by - th - 35 * s), "w": round(110 * s), "h": round(40 * s)})
    else:
        for i in range(4):
            wdt = (78 - i * 15) * s
            yy = by - th * .6 - i * 38 * s
            g.append(f'<path d="M{f(cx-wdt)},{f(yy)} Q{f(cx)},{f(yy-60*s)} {f(cx+wdt)},{f(yy)} Q{f(cx)},{f(yy+16*s)} {f(cx-wdt)},{f(yy)} Z" fill="url(#gGreen)" stroke="#2a6a44" stroke-width="1"/>')
        bbox = (cx - 85 * s, by - th * .6 - 4 * 38 * s - 60 * s, 170 * s, th * .6 + 4 * 38 * s + 62 * s)
    g.append('</g>')
    blockers.append(('e', cx, by, 20 * s, 8 * s))
    trees.append({"id": tid, "bbox": [round(v) for v in bbox], "pivot": [round(cx), round(by)], "kind": kind})
    return "".join(g)


def pond(cx, cy, rx, ry, pid, lotus=True):
    """Ao nuoc: vien da + mat nuoc (lop rieng) + sen."""
    rim = ell(cx, cy, rx + 7, ry + 6, "none", 'stroke="#d9d0c8" stroke-width="12"') + ell(cx, cy, rx + 13, ry + 12, "none", 'stroke="#9d948f" stroke-width="1.5"') + ell(cx, cy, rx + 1, ry + 1, "none", 'stroke="#8f867f" stroke-width="2"')
    water = f'<g id="{pid}">' + ell(cx, cy, rx, ry, "url(#gWater)")
    for i in range(5):
        water += ell(cx + rng.uniform(-rx * .6, rx * .6), cy + rng.uniform(-ry * .5, ry * .5), rx * .22, ry * .12, "none",
                     'stroke="#ffffff" stroke-width="1.5" opacity=".35" class="ripple"')
    if lotus:
        for i in range(int(rx / 18) + 2):
            lx, ly = cx + rng.uniform(-rx * .75, rx * .75), cy + rng.uniform(-ry * .6, ry * .6)
            water += f'<g class="lily">' + ell(lx, ly, 16, 7, "#3c9b58", 'stroke="#2a7040" stroke-width="1"')
            if rng.random() < .65:
                water += ell(lx, ly - 5, 6, 8, "#ff9cc2") + ell(lx - 5, ly - 3, 4, 6, "#ffc1dc") + ell(lx + 5, ly - 3, 4, 6, "#ffc1dc")
            water += '</g>'
    water += '</g>'
    water_regions.append({"id": pid, "cx": round(cx), "cy": round(cy), "rx": round(rx), "ry": round(ry)})
    blockers.append(('e', cx, cy, rx + 14, ry + 12))
    return rim, water


def fountain(cx, cy, s=1.0):
    b = ell(cx, cy, 52 * s, 20 * s, "#d9d0c8", 'stroke="#9d948f"') + ell(cx, cy - 2 * s, 44 * s, 15 * s, "url(#gWater)")
    c = poly([(cx - 12 * s, cy - 4 * s), (cx - 6 * s, cy - 60 * s), (cx, cy - 4 * s)], "url(#gCrystal)", 'opacity=".95"')
    c += poly([(cx - 2 * s, cy - 4 * s), (cx + 6 * s, cy - 82 * s), (cx + 14 * s, cy - 4 * s)], "url(#gCrystal)", 'opacity=".95"')
    c += poly([(cx + 10 * s, cy - 4 * s), (cx + 20 * s, cy - 50 * s), (cx + 28 * s, cy - 4 * s)], "url(#gCrystal)", 'opacity=".9"')
    c += ell(cx + 4 * s, cy - 40 * s, 40 * s, 40 * s, "url(#gGlow)", 'opacity=".5"')
    blockers.append(('e', cx, cy, 56 * s, 22 * s))
    return b, c


def medallion(cx, cy, rx, col="#5fa8d8"):
    ry = rx * .36
    s = ell(cx, cy, rx * 1.12, ry * 1.12, "none", 'stroke="#e4b95a" stroke-width="2.5" opacity=".8"')
    s += ell(cx, cy, rx, ry, "#9fc6e4", f'stroke="{col}" stroke-width="5" opacity=".55"')
    for k in (.78, .56, .34):
        s += ell(cx, cy, rx * k, ry * k, "none", 'stroke="#e4b95a" stroke-width="1.8" opacity=".85"')
    for i in range(12):
        a = i * math.pi / 6
        s += (f'<line x1="{f(cx+math.cos(a)*rx*.3)}" y1="{f(cy+math.sin(a)*ry*.3)}" '
              f'x2="{f(cx+math.cos(a)*rx*.76)}" y2="{f(cy+math.sin(a)*ry*.76)}" stroke="#e4b95a" stroke-width="1.6" opacity=".8"/>')
    s += ell(cx, cy, rx * .14, ry * .14, "#e4b95a", 'opacity=".9"')
    return s


# ---------------------------------------------------------------- cac lop
def L_sky():
    s = [rect(0, 0, W, 540, "url(#gSky)")]
    for pts, g in [([(0, 300), (140, 210), (260, 270), (420, 150), (560, 260), (760, 190), (900, 280), (0, 330)], "gMtn2"),
                   ([(1000, 290), (1180, 180), (1320, 250), (1480, 140), (1640, 240), (1780, 170), (1920, 260), (1920, 330), (1000, 330)], "gMtn2"),
                   ([(300, 330), (520, 235), (700, 300), (900, 215), (1060, 300), (1260, 230), (1480, 310), (1480, 345), (300, 345)], "gMtn")]:
        s.append(poly(pts, f"url(#{g})", 'opacity=".85"'))
    s.append(ell(1130, 95, 190, 130, "url(#gGlow)", 'opacity=".7"'))
    return "".join(s)


def L_clouds_back():
    s = []
    for cx, cy, sc in [(260, 70, 70), (640, 40, 60), (900, 130, 80), (1480, 90, 75), (1760, 50, 60), (120, 190, 80), (1000, 210, 55), (1700, 220, 70)]:
        s.append(f'<g class="cloud" data-speed="{f(rng.uniform(.4,1.1))}">{cloud(cx,cy,sc,.9)}</g>')
    return "".join(s)


def L_islands():
    s = []
    # dao bay
    for cx, cy, sc in [(540, 70, 1.0), (880, 120, .7), (1520, 75, .85)]:
        s.append(poly([(cx - 40 * sc, cy), (cx + 40 * sc, cy), (cx + 14 * sc, cy + 60 * sc), (cx, cy + 90 * sc), (cx - 16 * sc, cy + 50 * sc)], "url(#gCliff)", 'stroke="#4f645b"'))
        s.append(ell(cx, cy, 42 * sc, 9 * sc, "url(#gMoss)"))
        s.append(pavilion(cx, cy - 2, 34 * sc, 46 * sc, 2, block=False))
    # san tren nui trai / phai
    for cx, cy, w in [(190, 150, 290), (1740, 160, 330), (700, 235, 250)]:
        s.append(cliff(cx - w / 2, cy, w, 130))
        s.append(pavilion(cx - w * .22, cy + 2, 70, 90, 3, block=False))
        s.append(pavilion(cx + w * .12, cy + 6, 56, 70, 2, block=False, grad="gRoofR"))
        s.append(pavilion(cx + w * .34, cy + 8, 40, 52, 2, block=False))
    # dai dien chinh
    cx = 1120
    s.append(ell(cx, 120, 250, 110, "url(#gGlow)", 'opacity=".55"'))
    for r, op in [(190, .6), (160, .5), (128, .45)]:
        s.append(f'<ellipse cx="{cx}" cy="105" rx="{r*1.15}" ry="{r*.75}" fill="none" stroke="#fff6d6" stroke-width="3" opacity="{op}"/>')
    s.append(rect(cx - 210, 252, 420, 40, "#cfc7c0", 'stroke="#9d948f"'))
    s.append(pavilion(cx, 262, 210, 210, 3, block=False))
    for dx in (-190, 190):
        s.append(pavilion(cx + dx, 270, 96, 100, 2, block=False))
    for dx in (-330, 330):
        s.append(pavilion(cx + dx, 285, 70, 80, 2, block=False, grad="gRoofR"))
    # bac thang
    for i in range(7):
        w = 130 + i * 8
        s.append(rect(cx - w / 2, 290 + i * 8, w, 9, "#d9d0c8" if i % 2 else "#cfc6bf", 'stroke="#aaa099" stroke-width=".6"'))
    return "".join(s)


def L_cloudsea():
    s = []
    for cx, cy, sc in [(60, 380, 110), (260, 430, 90), (120, 480, 100), (1860, 400, 110), (1650, 330, 80), (1780, 470, 100), (330, 340, 70)]:
        s.append(f'<g class="cloud" data-speed="{f(rng.uniform(.3,.8))}">{cloud(cx,cy,sc,.9)}</g>')
    return "".join(s)


def L_falls():
    s = [waterfall(158, 215, 36, 120), waterfall(228, 218, 20, 90), waterfall(1690, 225, 40, 125), waterfall(1780, 230, 22, 100),
         waterfall(670, 330, 26, 55)]
    return "".join(s)


def L_plaza():
    s = []
    plaza = [(380, 330), (1540, 330), (1920, 470), (1920, 1080), (0, 1080), (0, 470)]
    s.append(poly(plaza, "url(#gStone)", 'stroke="#a79fa5" stroke-width="2"'))
    # nen xa xam tim
    s.append(f'<clipPath id="plazaClip"><polygon points="{" ".join(f"{x},{y}" for x,y in plaza)}"/></clipPath><g clip-path="url(#plazaClip)">')
    s.append(poly([(380, 330), (1540, 330), (1700, 390), (220, 390)], "#bcb2c8", 'opacity=".45"'))
    vx, vy = 1000, 40  # diem tu
    for i in range(-14, 15):
        x1 = 960 + i * 55
        x2 = 960 + i * 190
        s.append(f'<line x1="{x1}" y1="330" x2="{x2}" y2="1080" stroke="#a79fa5" stroke-width="1.2" opacity=".35"/>')
    for k in range(1, 16):
        y = 330 + (k ** 1.55) * 14
        if y < 1080:
            s.append(f'<line x1="0" y1="{f(y)}" x2="{W}" y2="{f(y)}" stroke="#a79fa5" stroke-width="1.2" opacity=".3"/>')
    s.append('</g>')
    for (cx, cy, r) in [(1056, 500, 300), (781, 790, 150), (600, 1010, 130), (1400, 400, 90), (330, 440, 85), (1290, 950, 140)]:
        s.append(medallion(cx, cy, r))
    s.append(medallion(1000, 345, 120, "#7aa8d8"))
    # bac thang len dai
    for i in range(6):
        w = 330 + i * 24
        s.append(rect(960 + 160 - w / 2, 296 + i * 7, w, 8, "#d6cdc5", 'stroke="#a79fa5" stroke-width=".6" opacity=".95"'))
    # vuon co: ria trai/phai
    for pts in [[(0, 400), (480, 400), (520, 520), (430, 560), (0, 560)],
                [(1520, 385), (1920, 385), (1920, 540), (1560, 540), (1490, 470)],
                [(120, 620), (640, 610), (700, 720), (560, 770), (110, 760)],
                [(1150, 570), (1760, 560), (1800, 790), (1500, 830), (1140, 760)]]:
        s.append(poly(pts, "url(#gMoss)", 'stroke="#d9d0c8" stroke-width="9" stroke-linejoin="round"'))
        blockers.append(('p', pts))
    return "".join(s)


def L_water():
    p1 = pond(300, 478, 150, 38, "water_garden_left")
    p2 = pond(1700, 470, 150, 36, "water_garden_right")
    p3 = pond(430, 690, 190, 50, "water_bridge_left")
    p4 = pond(1470, 690, 250, 62, "water_gate_right")
    L_water.rims = [p1[0], p2[0], p3[0], p4[0]]
    return p1[1] + p2[1] + p3[1] + p4[1]


def bridge(cx, cy, w):
    s = f'<path d="M{f(cx-w/2)},{f(cy)} Q{f(cx)},{f(cy-w*.28)} {f(cx+w/2)},{f(cy)} L{f(cx+w/2)},{f(cy+16)} Q{f(cx)},{f(cy-w*.28+16)} {f(cx-w/2)},{f(cy+16)} Z" fill="#d9d0c8" stroke="#9d948f"/>'
    s += f'<path d="M{f(cx-w/2)},{f(cy-8)} Q{f(cx)},{f(cy-w*.28-8)} {f(cx+w/2)},{f(cy-8)}" fill="none" stroke="#e8e0d8" stroke-width="5"/>'
    for i in range(7):
        t = i / 6
        x = cx - w / 2 + t * w
        y = cy - 8 - (4 * t * (1 - t)) * w * .28 * 1
        s += rect(x - 2, y - 12, 4, 12, "#cfc7c0")
    return s


def L_mid():
    s = list(L_water.rims)
    # cau
    s.append(bridge(430, 668, 150))
    s.append(bridge(1260, 640, 110))
    # dinh, thap
    s.append(pavilion(560, 700, 70, 80, 2))
    s.append(pavilion(350, 640, 60, 70, 2))
    s.append(pavilion(1410, 360, 120, 130, 2, "gRoofR"))
    s.append(pavilion(660, 372, 80, 90, 2, "gRoof"))
    s.append(pavilion(1620, 640, 80, 90, 2))
    # cot dung bien
    for x, y in [(1860, 520), (60, 540)]:
        s.append(rect(x - 18, y - 120, 36, 120, "url(#gWall)"))
        s.append(rect(x - 14, y - 100, 28, 46, "#2a9aa0", 'stroke="#f2c14e" stroke-width="2"'))
        s.append(roof(x, y - 118, 64, 36))
        blockers.append(('e', x, y, 28, 10))
    # phun nuoc
    for fx, fy, sc in [(230, 452, 1.0), (1700, 452, 1.0)]:
        b, c = fountain(fx, fy, sc)
        s.append(b + c)
    # long den doc theo duong
    for x, y in [(520, 930), (820, 880), (1250, 870), (1610, 960), (200, 760), (1180, 600)]:
        s.append(lantern(x, y, .9))
    return "".join(s)


TREE_SPECS = [("tree_cherry_01", 105, 560, 1.15, "cherry"), ("tree_cherry_02", 190, 790, 1.5, "cherry"), ("tree_cherry_03", 1880, 1010, 1.7, "cherry"),
              ("tree_cherry_04", 1840, 640, 1.0, "cherry"), ("tree_cherry_05", 780, 560, .95, "cherry"), ("tree_cherry_06", 640, 480, .85, "cherry"),
              ("tree_cherry_07", 1090, 600, .8, "cherry"), ("tree_pine_01", 40, 960, 1.1, "pine"), ("tree_pine_02", 840, 1070, 1.0, "pine"),
              ("tree_pine_03", 1350, 540, .8, "pine"), ("tree_pine_04", 1960, 780, 1.0, "pine")]


def L_trees():
    out = []
    for tid, x, y, sc, kind in TREE_SPECS:
        out.append(tree(tid, x, y, sc, kind))
    return "".join(out)


def L_front():
    s = []
    # vach da goc duoi (thac phia truoc)
    s.append(cliff(-60, 830, 420, 260))
    s.append(cliff(1560, 900, 420, 220))
    s.append(waterfall(70, 860, 44, 220, "wf-fg"))
    s.append(waterfall(160, 880, 26, 200, "wf-fg"))
    s.append(waterfall(1690, 930, 34, 160, "wf-fg"))
    blockers.append(('p', [(0, 840), (330, 870), (420, 1080), (0, 1080)]))
    blockers.append(('p', [(1580, 930), (1920, 910), (1920, 1080), (1620, 1080)]))
    # lan can da
    for (x1, y1, x2, y2) in [(360, 880, 640, 1000), (1560, 970, 1700, 1010)]:
        s.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="#d9d0c8" stroke-width="8"/>')
        s.append(f'<line x1="{x1}" y1="{y1-14}" x2="{x2}" y2="{y2-14}" stroke="#e8e0d8" stroke-width="4"/>')
        for i in range(9):
            t = i / 8
            s.append(rect(x1 + (x2 - x1) * t - 3, y1 + (y2 - y1) * t - 22, 6, 22, "#cfc7c0"))
        blockers.append(('p', [(x1, y1 - 30), (x2, y2 - 30), (x2, y2 + 14), (x1, y1 + 14)]))
    # cong ve (paifang) ben ao phai
    cx, by = 1500, 825
    for dx in (-118, -40, 40, 118):
        hh = 150 if abs(dx) > 60 else 120
        s.append(rect(cx + dx - 9, by - hh, 18, hh, "#e8e0d8", 'stroke="#aaa099"'))
        s.append(rect(cx + dx - 12, by - 8, 24, 10, "#cfc7c0"))
    s.append(rect(cx - 125, by - 150, 250, 16, "url(#gWall)"))
    s.append(rect(cx - 125, by - 134, 250, 4, "#f2c14e"))
    s.append(roof(cx, by - 150, 330, 60))
    s.append(roof(cx, by - 188, 220, 50))
    s.append(roof(cx - 118, by - 140, 70, 24))
    s.append(roof(cx + 118, by - 140, 70, 24))
    s.append(ell(cx, by - 100, 20, 20, "#2a9aa0", 'stroke="#f2c14e" stroke-width="3"'))
    for dx in (-100, 100):
        s.append(f'<rect x="{cx+dx-10}" y="{by-125}" width="20" height="50" fill="#2a9aa0" stroke="#f2c14e" stroke-width="2"/>')
    blockers.append(('r', cx - 130, by - 14, 260, 28))
    for x, y in [(1385, 880), (1620, 890)]:
        s.append(lantern(x, y, 1.1))
    return "".join(s)


def L_mist():
    s = []
    for cx, cy, sc in [(120, 1020, 120), (360, 1050, 110), (1750, 1040, 120), (1990, 960, 90), (1150, 1090, 140), (40, 880, 90)]:
        s.append(f'<g class="cloud" data-speed="{f(rng.uniform(.25,.6))}">{cloud(cx,cy,sc,.8)}</g>')
    return "".join(s)


LAYERS = [("01_sky_far", L_sky, 0.02), ("02_clouds_back", L_clouds_back, 0.04), ("03_islands_hall", L_islands, 0.06), ("03b_cloud_sea", L_cloudsea, 0.08),
          ("04_waterfalls_far", L_falls, 0.06), ("05_plaza_ground", L_plaza, 0.10), ("06_water", L_water, 0.10),
          ("07_structures_mid", L_mid, 0.12), ("08_trees", L_trees, 0.14), ("09_foreground", L_front, 0.18), ("10_mist_front", L_mist, 0.22)]


def svg_wrap(body, w=W, h=H, vb=None):
    vb = vb or f"0 0 {w} {h}"
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}" width="{w}" height="{h}">{DEFS}{body}</svg>'


def render(svg_path, png_path, w, h):
    subprocess.run(["rsvg-convert", "-w", str(w), "-h", str(h), "-o", png_path, svg_path], check=True)


def mask_svg():
    walk = [(380, 330), (1540, 330), (1920, 470), (1920, 1080), (0, 1080), (0, 470)]
    s = [rect(0, 0, W, H, "#000"), poly(walk, "#fff")]
    for b in blockers:
        if b[0] == 'e':
            s.append(ell(b[1], b[2], b[3], b[4], "#000"))
        elif b[0] == 'r':
            s.append(rect(b[1], b[2], b[3], b[4], "#000"))
        else:
            s.append(poly(b[1], "#000"))
    # le an toan quanh canh
    s.append(rect(0, 0, W, 330, "#000"))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">{"".join(s)}</svg>'


def main():
    os.makedirs(f"{OUT}/layers_svg", exist_ok=True)
    os.makedirs(f"{OUT}/layers_png", exist_ok=True)
    os.makedirs(f"{OUT}/trees", exist_ok=True)
    bodies = []
    for name, fn, par in LAYERS:
        b = fn()
        bodies.append((name, b, par))
    # luu y: L_mid dung rims tu L_water => goi theo thu tu tren (water truoc mid)
    master = "".join(f'<g id="{n}" data-parallax="{p}">{b}</g>' for n, b, p in bodies)
    open(f"{OUT}/world_map_vector_master.svg", "w").write(svg_wrap(master))
    for n, b, p in bodies:
        path = f"{OUT}/layers_svg/{n}.svg"
        open(path, "w").write(svg_wrap(f'<g id="{n}">{b}</g>'))
        render(path, f"{OUT}/layers_png/{n}.png", 3840, 2160)
    render(f"{OUT}/world_map_vector_master.svg", f"{OUT}/world_map_vector_preview.png", 3840, 2160)
    # sprite cay
    tree_bodies = {}
    import re
    treesvg = [b for n, b, p in bodies if n == "08_trees"][0]
    for t in trees:
        m = re.search(rf'<g id="{t["id"]}".*?</g>(?=<g id="tree_|$)', treesvg, re.S)
        x, y, w, h = t["bbox"]
        path = f"{OUT}/trees/{t['id']}.svg"
        open(path, "w").write(svg_wrap(m.group(0) if m else "", w, h, f"{x} {y} {w} {h}"))
        render(path, f"{OUT}/trees/{t['id']}.png", w * 2, h * 2)
    # mat na
    open(f"{OUT}/walkable_mask.svg", "w").write(mask_svg())
    render(f"{OUT}/walkable_mask.svg", f"{OUT}/walkable_mask.png", 3840, 2160)
    meta = {
        "canvas": {"width": W, "height": H, "png_scale": 2, "png_size": [3840, 2160]},
        "note": "Toa do trong file nay la he 1920x1080; PNG xuat gap doi (3840x2160).",
        "layers": [{"name": n, "svg": f"layers_svg/{n}.svg", "png": f"layers_png/{n}.png", "parallax": p} for n, b, p in bodies],
        "animation": {
            "water_regions": water_regions, "waterfall_regions": fall_regions,
            "petal_emitters": petal_emitters, "mist_emitters": mist_emitters,
            "trees": trees,
            "clouds": "nhom class=cloud trong 02_clouds_back va 10_mist_front, data-speed = toc do troi"},
        "masks": {"walkable": "walkable_mask.png (trang = di duoc, den = khong)"}}
    json.dump(meta, open(f"{OUT}/world_map_meta.json", "w"), indent=2, ensure_ascii=False)
    print("OK", len(water_regions), "ao,", len(fall_regions), "thac,", len(petal_emitters), "cay hoa,", len(trees), "cay")


if __name__ == "__main__":
    main()
