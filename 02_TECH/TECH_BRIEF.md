# TECH BRIEF — TuTienGioi V2.0

Người viết: Claude (được PO ủy quyền toàn bộ kỹ thuật, 2026-11-29). Nhãn: [PO] = PO đã chốt; [PROPOSED] = Claude chọn, chỉnh bằng mô phỏng.

## 1. Stack (D-005)
- Client: Phaser 4 (4.2.1, MIT) + TypeScript + Vite. Chạy trong OBS Browser Source.
- Core: Node.js + TypeScript, gói `@ttg/core` không phụ thuộc đồ họa. SQLite lưu cục bộ.
- Test: vitest. Kiểm kiểu: tsc strict.

## 2. Kiến trúc
- Mô phỏng (core) tách khỏi hiển thị (client). Core là nguồn sự thật; client chỉ vẽ trạng thái.
- Mỗi sự kiện (tim, quà, vào/ra LIVE) có event ID để không xử lý trùng.
- Mọi con số game nằm trong `packages/core/src/config.ts`.
- Nguồn dữ liệu qua adapter. Hiện chỉ có Local Simulation (D-007); connector TikTok thật chỉ làm sau khi PO cho phép.
- RNG có hạt giống để tái lập mô phỏng.

## 3. Nhiều thiết bị [PO: iPad, PC, điện thoại]
- Thế giới logic 1920×1080, scale kiểu FIT có letterbox; không khóa 9:16.
- HUD neo theo safe-area từng cạnh, không đặt cứng theo pixel.
- Bản đồ dùng lớp PNG 3840×2160 + `world_map_meta.json` (vùng nước, thác, cánh hoa, sương, cây).

## 4. Giá trị [PROPOSED] đang dùng
- Chia Tiểu Cảnh: 4 phần đều nhau (OPEN-06).
- Chỉ số: HP ×4 và Sức mạnh ×3 mỗi Đại Cảnh, +12% mỗi Tiểu Cảnh (OPEN-04).
- Hệ số kỹ năng: 11 + 0.4×Tiểu Cảnh + 0.2×Đại Cảnh.
- Top 10: 3 trục chuẩn hóa theo giá trị lớn nhất, trọng số ngang (OPEN-07).
- Sát thương: tỉ lệ theo công/thủ, giữ cấu trúc công thức GDD; sẽ chỉnh bằng báo cáo mô phỏng để không có cảnh một đòn chết hoặc đánh mãi không chết.

## 5. Kế hoạch kiểm tra tải
- Mô phỏng 500–1000 người cùng lúc, đo thời gian mỗi tick.
- Thiết bị thật (iPad, điện thoại) cần PO thử khi có bản chạy được.
