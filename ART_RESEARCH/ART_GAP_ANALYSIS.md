# Art Gap Analysis

P0 = chặn Vertical Slice · P1 = cần cho gameplay đầy đủ · P2 = hoàn thiện. Phương án đều là **[ĐỀ XUẤT]**.

| Ưu tiên | Thiếu | Hiện có | Hướng xử lý |
|---|---|---|---|
| P0 | 1–2 nhân vật chibi tu tiên: idle, walk, cast, chết, hồi phục | Không | Đặt vẽ/tự vẽ bộ gốc có tách lớp. D-019 từng dùng chibi vector do Claude vẽ cho PoC; chất lượng chưa được đánh giá và file không có trong repo này |
| P0 | Một lát cắt đại lục, 5–6 lớp parallax | Không | Vẽ gốc theo một style guide; hoặc tìm trên itch/OGA từ máy PO |
| P0 | 1 kỹ năng mẫu: cast, đạn, impact, crit | 1 hạt lấp lánh | Tự dựng particle/flipbook; đánh giá Kenney Particle Pack, Brackeys bundle |
| P0 | 1 Boss mẫu + xuất hiện/chết | Không | Thiết kế gốc linh thú |
| P0 | Số damage, thanh HP, HUD, Top 10 | Font, icon | Dựng bằng code trong Phaser; không cần mua asset |
| P1 | Trang phục ×10 | Không | Chốt số dáng nền trước; làm theo lớp |
| P1 | 10 dấu ấn kỹ năng cộng dồn | Không | Thiết kế theo "slot" (đất, lưng, quanh thân, đỉnh đầu, đạn, trúng đích) để không đè nhau |
| P1 | Đột phá, chết, hồi sinh, chiến thắng ×10 | Không | Một khung hiệu ứng chung, đổi màu, hoa văn, số lớp. Cần PO xác nhận mức này đủ "riêng" |
| P1 | Bộ Boss | Không | Chờ OPEN-09 |
| P1 | Aura hạng, danh hiệu | Icon vương miện | Dựng bằng code + khung vẽ gốc |
| P2 | Môi trường động (mây, nước, lá, linh khí) | Hạt lấp lánh | Shader/particle đơn giản |
| P2 | Icon đúng chất tu tiên, icon Phòng thủ | Icon tạm; thiếu Phòng thủ | Vẽ lại theo style guide |

## Rủi ro
- **Không đồng nhất:** ghép nhiều pack miễn phí cho nhân vật, Boss, phông dễ lệch nét. Nên có một nguồn vẽ chính.
- **Chưa tìm thấy** (trong các lượt tìm đã chạy, không phải toàn bộ internet) bộ chibi/anime tu tiên có đủ animation và license phù hợp.
- **Chi phí:** D-008 là 0 VND. Nếu muốn thuê vẽ hoặc mua pack/Spine, PO phải duyệt.
- **Asset AI:** cần PO quyết định có chấp nhận không.

## Quyết định cần PO
1. Nguồn nhân vật/Boss/phông: tự làm, tạo bằng AI, hay chi tiền?
2. Có chấp nhận asset AI không?
3. Số dáng nhân vật nền; số loại Boss cho Vertical Slice.
4. Stack D-005 và khung 9:16 còn hiệu lực cho V2 không?
5. "Riêng theo Đại Cảnh" có cho phép dùng chung khung, đổi màu và lớp không?

## Việc tiếp theo để lấp khoảng trống nguồn ngoài
Trên máy có mạng, tải các mục "CHƯA KIỂM FILE" trong [ASSET_CATALOG.md](ASSET_CATALOG.md) từ đúng trang gốc, giữ file gốc kèm license, rồi đính kèm để kiểm, tính checksum và chấm điểm.
