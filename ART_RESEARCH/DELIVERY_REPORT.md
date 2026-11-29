# Delivery Report

Ngày: 2026-11-29 · Branch: `research/art-assets-acquisition` · Nền: `main` @ `47d52f7` · PR: https://github.com/WilliamPham0702/TuTienGioi-V2/pull/3

## Kết luận
Có bộ báo cáo và một kho nhỏ asset phụ trợ có nguồn gốc rõ. **Nhiệm vụ chưa đạt đầy đủ tiêu chí hoàn thành:** chưa có asset nhân vật, Boss, môi trường, VFX kỹ năng; chưa phân tích được gameplay/hình ảnh thực tế.

## Đối chiếu tiêu chí (mục 9 của đề bài)
| # | Tiêu chí | Kết quả |
|---|---|---|
| 1 | Đọc, đối chiếu tài liệu thiết kế | Đạt với tài liệu có trên `main`; một số file được dẫn chiếu không có trong repo (C-01, C-08) |
| 2 | Nghiên cứu game bằng gameplay/hình thực tế | **Chưa đạt.** Không xem video; không xem được nội dung ảnh tìm kiếm |
| 3 | Bảng so sánh art direction | Có, nhưng phần lớn chưa kiểm chứng [NỀN] |
| 4 | Tìm và đánh giá theo nhóm | **Một phần.** Chỉ asset đã tải được chấm đủ 9 tiêu chí |
| 5 | Tải asset phù hợp, license hợp lệ | **Một phần.** Chỉ font, icon, 2 sprite |
| 6 | Lưu asset và bản quyền | Đạt với phần đã tải |
| 7 | Kiểm file, định dạng, checksum | Đạt |
| 8 | Phân loại reference/candidate/production-ready | Đạt; production-ready: 0 |
| 9 | Các báo cáo | Đủ 7 |
| 10 | Không đổi gameplay/GDD/kiến trúc | Đạt; chỉ thêm `ART_RESEARCH/` |

## Đã tải
Be Vietnam Pro (5 TTF) · Charm (2 TTF) · 29 SVG game-icons · 2 PNG Kenney. Cùng 7 file license/tác giả trong `ASSET_CANDIDATES/`. Tổng 45 file, 1.042.127 byte. Bản sao bằng chứng license ở `ASSET_LICENSES/`.

## Vị trí
| Thư mục (trong `ART_RESEARCH/`) | Nội dung |
|---|---|
| `ASSET_CANDIDATES/UI/Fonts`, `UI/Icons`, `VFX/Kenney` | File gốc, giữ nguyên tên |
| `ASSET_LICENSES/` | License, `SHA256SUMS` |
| `ASSET_EVALUATION/` | Cách chấm, `scores.csv`, ảnh xem thử (derivative) |
| `GAME_BENCHMARKS/`, `VISUAL_REFERENCES/` | Chỉ ghi chú và link |

Không tạo thư mục production vì repo chưa có cấu trúc source và chưa có asset production-ready. **[ĐỀ XUẤT]** khi có: `assets/{characters,bosses,animations,vfx,environment,ui}/`.

## Kiểm tra đã làm
- 45/45 file trùng từng byte với bản clone upstream; `sha256sum -c` không có lỗi.
- 7 TTF: nạp hết bảng bằng fontTools. Kiểm bộ ký tự tiếng Việt có dấu (134 ký tự): không thiếu; đã render thử bản Bold.
- 29 SVG: parse XML được, không có `<script>` hay `href`; đã render và xem.
- 2 PNG: Pillow verify; đã xem.
- Không có file thực thi; không file nào trên 1 MB. Không cần Git LFS; chưa kiểm tra hạn mức dung lượng phía GitHub.
- `.gitattributes` tắt chuyển đổi xuống dòng cho asset và license để checksum không đổi trên Windows.
- Chưa làm: thử trong Phaser, đo hiệu năng, rà soát pháp lý chuyên môn, review độc lập.

## Còn vướng
1. **Mạng:** lệnh tải bị proxy chặn (`opengameart.org`: 403). Theo thông báo của proxy, tài khoản Free chỉ cho phép mở thêm trình quản lý gói, nên không mở được các site asset cho môi trường này.
2. Một số trang không đọc được bằng công cụ web (một số trang itch.io, hai trang OpenGameArt do robots, một bài Unreal Engine).
3. License chưa chốt: Murong Yi (CC BY-SA, cần rà soát pháp lý); Brackeys bundle (cần đối chiếu nguồn gốc); PVFX mirror (nguồn gốc chưa xác minh).
4. Cần PO quyết định: xem cuối [ART_GAP_ANALYSIS.md](ART_GAP_ANALYSIS.md) và bảng xung đột trong [ART_DIRECTION_AUDIT.md](ART_DIRECTION_AUDIT.md).
