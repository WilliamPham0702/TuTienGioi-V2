# Bản đồ Thiên Cung (vector, tách lớp)

Do Claude vẽ bằng mã (`tools/build_world_map.py`), toạ độ 1920×1080; PNG xuất gấp đôi (3840×2160).
Chạy lại: `python3 tools/build_world_map.py "Assets/World Map/vector"` (cần `rsvg-convert`).

## Lớp (từ sau ra trước)
`01_sky_far` · `02_clouds_back` · `03_islands_hall` · `03b_cloud_sea` · `04_waterfalls_far` · `05_plaza_ground` · `06_water` · `07_structures_mid` · `08_trees` · `09_foreground` · `10_mist_front`

## Dùng cho hoạt ảnh (xem `world_map_meta.json`)
- Nước: `water_regions` (4 ao; mỗi ao là nhóm riêng trong `06_water`, có gợn sóng và lá sen).
- Thác: `waterfall_regions`; các vệt nước là phần tử `class="wf"` / `wf-fg` để cuộn xuống.
- Hoa rơi: `petal_emitters` (điểm phát trên tán anh đào).
- Sương: `mist_emitters` (chân thác); mây: nhóm `class="cloud"` có `data-speed`.
- Cây rung: `animation.trees` (bbox + điểm gốc làm tâm lắc); mỗi cây có sprite riêng trong `trees/`.
- Vùng đi được: `walkable_mask.png` (trắng = đi được).

Bản tranh AI "Thiên Cung Giữa Mây Ngàn" chỉ còn là tham chiếu phong cách (D-033).
