#!/usr/bin/env python3
"""Chuẩn bị nhân vật Tiny Swords (Pixel Frog): python3 tools/prep_ts_units.py "<thư mục 'Tiny Swords (Free Pack)'>"
Chọn 6 kiểu cho 6 màu áo rồi chép Idle/Run thành packages/client/public/pix/ts/<outfit>_idle.png và _run.png (mỗi khung 192x192).
CẤM đưa lên git (pix/ nằm trong .gitignore; Tiny Swords cấm phát tán lại). Thiếu file thì game dùng nhân vật khác."""
import os, shutil, sys
pack = os.path.join(sys.argv[1], 'Units')
out = os.path.join(os.path.dirname(__file__), '..', 'packages', 'client', 'public', 'pix', 'ts')
os.makedirs(out, exist_ok=True)
# outfit: (màu, đơn vị, file idle, file run)
MAP = {
    'tap': ('Blue', 'Pawn', 'Pawn_Idle.png', 'Pawn_Run.png'),
    'song': ('Yellow', 'Pawn', 'Pawn_Idle.png', 'Pawn_Run.png'),
    'tam': ('Blue', 'Archer', 'Archer_Idle.png', 'Archer_Run.png'),
    'thien': ('Blue', 'Warrior', 'Warrior_Idle.png', 'Warrior_Run.png'),
    'di': ('Black', 'Warrior', 'Warrior_Idle.png', 'Warrior_Run.png'),
    'tien': ('Yellow', 'Monk', 'Idle.png', 'Run.png'),
}
for o, (col, unit, idle, run) in MAP.items():
    d = os.path.join(pack, f'{col} Units', unit)
    shutil.copy(os.path.join(d, idle), os.path.join(out, f'{o}_idle.png'))
    shutil.copy(os.path.join(d, run), os.path.join(out, f'{o}_run.png'))
print('xong', out)
