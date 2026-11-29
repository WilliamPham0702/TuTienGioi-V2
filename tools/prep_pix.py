#!/usr/bin/env python3
"""Chuẩn bị nhân vật pixel: python3 tools/prep_pix.py <NPC_Characters-1.png>
Tờ nhân vật Three Kingdoms NPC part 1 (B.B.Bits, https://bbbits.itch.io/three-kingdoms-npc-characters-part-1), 576x768.
Chép thành packages/client/public/pix/npc.png. CẤM đưa lên git (pix/ nằm trong .gitignore); thiếu file thì game dùng nhân vật vẽ bằng code."""
import os, shutil, sys
out = os.path.join(os.path.dirname(__file__), '..', 'packages', 'client', 'public', 'pix')
os.makedirs(out, exist_ok=True)
shutil.copy(sys.argv[1], os.path.join(out, 'npc.png'))
print('xong', out)
