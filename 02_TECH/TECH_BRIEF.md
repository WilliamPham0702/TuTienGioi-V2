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
- Thời gian tung: giữ nguyên công thức PO `5 - (100% + tim_5s × 1%)` giây (0 tim = 4 giây), chặn dưới 1,5 giây [PROPOSED, OPEN-01].
- PvP: chỉ bắt đầu khi HP đầy, đánh đến khi một bên HP = 0, không cooldown; người thua về điểm xuất phát hồi HP, người thắng giữ HP còn lại.
- Boss: máu = tổng HP hiện tại lúc xuất hiện; loại = Đại Cảnh trung bình; quỹ thưởng cố định theo loại (3 × ngưỡng Đại Cảnh) chia theo đóng góp; người HP = 0 không đánh và không bị đánh; PvP tạm dừng. Sát thương lên Boss được chuẩn hóa để nhóm hạ Boss trong ~45 giây [PROPOSED].
- Sát thương: mỗi đòn trừ một phần HP tối đa của đối thủ = 0.16 × (công/thủ)^0.35, nhân ngẫu nhiên ±50%, bạo kích 10% ×1.5. Đo bằng mô phỏng 400 trận: cùng cảnh giới ~50/50, trận ~21 giây; hơn 1 Tiểu Cảnh thắng ~70%; hơn 2 Tiểu Cảnh ~92%; hơn 1 Đại Cảnh >95%; không có đòn nào giết ngay.

## 5. Kế hoạch kiểm tra tải
- Mô phỏng 500–1000 người cùng lúc, đo thời gian mỗi tick.
- Thiết bị thật (iPad, điện thoại) cần PO thử khi có bản chạy được.

## 6. Cách chạy
- `npm install`, rồi `npm run dev` (mở trình duyệt theo địa chỉ in ra). Chạy trong OBS bằng Browser Source trỏ vào địa chỉ đó.
- Tham số trên URL: `?bots=200` (số người giả lập), `?speed=3` (tăng tốc), `?seed=7`.
- `npm test` chạy 24 test lõi. `npm run build` ra thư mục `packages/client/dist`.
