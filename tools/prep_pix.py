#!/usr/bin/env python3
"""Chuẩn bị sprite Tiny Swords (Pixel Frog, gói Free) cho game: python3 tools/prep_pix.py <thư mục "Tiny Swords (Free Pack)">
Ra packages/client/public/pix/<outfit>_<idle|run|heal>.png (khung 192x192).
CẤM đưa các file này lên git (giấy phép cấm đăng lại): thư mục pix/ đã nằm trong .gitignore."""
import sys, os
import numpy as np
from PIL import Image

root = sys.argv[1]
out = os.path.join(os.path.dirname(__file__), '..', 'packages', 'client', 'public', 'pix')
os.makedirs(out, exist_ok=True)
COLOR = {'tap': 'Black', 'song': 'Blue', 'tam': 'Blue', 'thien': 'Purple', 'di': 'Red', 'tien': 'Yellow'}
FILES = {'idle': 'Idle.png', 'run': 'Run.png', 'heal': 'Heal.png'}

def to_green(im):
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(int)
    h, s = hsv[:, :, 0], hsv[:, :, 1]
    m = (h > 120) & (h < 190) & (s > 40)   # chỉ đổi vùng xanh lam (áo), giữ da/tóc
    hsv[:, :, 0] = np.where(m, h - 62, h) % 256
    rgb = Image.fromarray(hsv.astype('uint8'), 'HSV').convert('RGB')
    r = rgb.convert('RGBA'); r.putalpha(im.getchannel('A')); return r

for outfit, color in COLOR.items():
    for st, fn in FILES.items():
        im = Image.open(os.path.join(root, 'Units', f'{color} Units', 'Monk', fn)).convert('RGBA')
        if outfit == 'song': im = to_green(im)
        im.save(os.path.join(out, f'{outfit}_{st}.png'))
print('xong', out)
