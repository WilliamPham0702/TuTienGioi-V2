# Asset Selection Report

Ngày: 2026-11-29. **Không có asset nào được xếp PRODUCTION-READY.**

## Đã chọn và tải (CANDIDATE)
| Asset | Hạng | Lý do chọn | Việc còn phải làm |
|---|---|---|---|
| Be Vietnam Pro (5 weight) | A | OFL; đủ 134 ký tự tiếng Việt đã kiểm; hợp HUD, Top 10, bình luận | Thử cỡ nhỏ trên điện thoại; thêm font dự phòng cho emoji và chữ khác |
| Charm (Regular, Bold) | B | OFL; đủ ký tự đã kiểm; nét bay bổng cho tiêu đề đột phá, tên Boss | Khó đọc ở cỡ nhỏ; PO duyệt phong cách; không dùng cho HUD |
| game-icons, 29 SVG | B | Silhouette rõ; có sẵn vương miện, bục, tim, bình luận, thiền, sen, âm dương, nguyên tố | Là icon phẳng đen trắng: cần tô màu, khung; ghi công; làm **bản derivative** |
| Kenney `sparkle.png` 64×64 | B | CC0; hạt linh khí/lấp lánh, tô màu được | Nhỏ, đơn giản; chỉ là hạt phụ |
| Kenney `blob_shadow.png` 256×256 | B | CC0; bóng dưới chân giúp nhân vật bám mặt phẳng 2.5D | Có thể tự sinh bằng code |

Hạng A ở đây chỉ cho **đúng vai trò phụ trợ (chữ UI)**. Chưa có asset hạng A cho phần mỹ thuật cốt lõi.

## Bị loại
| Asset | Lý do |
|---|---|
| GDQuest `godot-4-vfx-assets`, `godot-visual-effects` | Phần hình là CC BY-NC-SA 4.0 (đã đọc file LICENSE); dự án có doanh thu. Không đưa file hình nào vào repo. Mã MIT không được đánh giá |
| Kenney Starter Kit `hit.png`, `burst.png`, `particle.png`, `smoke.png` | Đã xem: hình khối phẳng kiểu casual, không hợp VFX tu tiên |
| game-icons `lorc/magic-shield` | Đã xem: ngôi sao ma thuật kiểu phương Tây |
| `wsk-builds/pvfx-foundry` trên GitHub | Trang tác giả (nerijs) đã mở không dẫn link tới repo này nên chưa xác minh được đây là bản của tác giả; không tải |
| Trích asset từ 9 game tham khảo | Không có quyền |

## Không tải được
Proxy của môi trường trả **403** cho `opengameart.org` (đã đọc thông báo). Lần dò đầu, `kenney.nl`, `itch.io`, Godot Asset Library và vài nguồn khác cũng không kết nối được (mã 000; không đọc lý do từng host). Không tìm cách vượt chặn. Asset ở các nguồn này chỉ được ghi vào catalog.

## Nguồn đã dùng
Repo GitHub công khai của chính tác giả/dự án, đọc bằng git: `bettergui/BeVietnamPro`, `cadsondemak/Charm`, `game-icons/icons`, `KenneyNL/Starter-Kit-*`.

## Nhóm còn thiếu hoàn toàn
Nhân vật chibi tu tiên và animation · Boss · phông/môi trường · VFX kỹ năng, aura, đột phá, hồi sinh · khung HUD, thanh HP, bảng Top 10 · hiệu ứng hạng. Chi tiết ở [ART_GAP_ANALYSIS.md](ART_GAP_ANALYSIS.md).
