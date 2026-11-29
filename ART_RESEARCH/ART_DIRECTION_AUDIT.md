# Art Direction Audit — TuTienGioi V2

Ngày: 2026-11-29 · Nền: `main` @ `47d52f7`

**Đã đọc toàn bộ file có trên `main` thuộc nhóm sau:** README, PLAN, PLAN_LEGACY, GDD Master v2, Game Flow v2, System Spec README, SS-19 đến SS-23, Decision Log, Checkpoint 11-29, Conflict Report, Completion Report.
**Source code, thư mục assets, quy chuẩn kỹ thuật:** repo chưa có. Trước nhiệm vụ này repo chỉ có 15 file tài liệu.

Nhãn: **[GDD]** có trong tài liệu · **[ĐỀ XUẤT]** gợi ý của báo cáo này, chưa phải quyết định.

## 1. Định hướng đã khóa [GDD]
- 2.5D, không full 3D. Chibi/Anime 2.5D. Thế giới nhiều lớp có chiều sâu và parallax. Gameplay trên mặt phẳng 2D.
- Camera rộng, cố định, thấy toàn cảnh. Focus ngắn chỉ cho Boss xuất hiện, Boss chết, thắng PvP.
- Asset 2D hoặc render/composite sẵn.
- Một đại lục liền mạch: núi, rừng, sông, hồ, cảnh tiên gia. Môi trường chỉ là cảnh quan.
- Cảnh game gần toàn màn hình, HUD tối giản.
- Không trang bị, không pháp bảo.

## 2. Đặc điểm hình ảnh
| Hạng mục | Tài liệu nói [GDD] | Chưa quy định → [ĐỀ XUẤT] để PO duyệt |
|---|---|---|
| Tỷ lệ nhân vật | Chibi/Anime | 2–2,5 đầu; Boss 3–4 đầu hoặc dạng linh thú |
| Góc nhìn | Mặt phẳng 2D, camera rộng | Nghiêng nhẹ 3/4; vẽ một hướng rồi lật ngang |
| Kích thước | Tăng theo Đại Cảnh và **mỗi** Tiểu Cảnh (40 nấc) | Scale theo cấu hình, có trần; không vẽ 40 bộ |
| Ngoại hình | Nền cố định mỗi người; trang phục đổi theo Đại Cảnh | Tách lớp thân / tóc / trang phục để ghép |
| Màu | Top 1 vàng; Top 2–10 mỗi hạng một màu | Nền lạnh, dịu; nhân vật và hiệu ứng ấm, bão hòa hơn |
| Ánh sáng | Hiệu ứng điện ảnh, phải dễ đọc | Ánh sáng vẽ sẵn, glow cộng màu, bóng tròn dưới chân |
| Chi tiết | Đông người vẫn đọc được | Ưu tiên silhouette; viền ngoài rõ ở kích thước nhỏ |

## 3. Bản đồ tài nguyên cần có
Số lượng "×10" là một biến thể cho mỗi Đại Cảnh.

| Nhóm | Hạng mục [GDD] | Số lượng tối thiểu theo GDD |
|---|---|---|
| Nhân vật | Ngoại hình nền chibi | Số mẫu **OPEN** (D-013: phân ngẫu nhiên, cố định) |
| Nhân vật | Trang phục theo Đại Cảnh | ×10 cho mỗi dáng nền |
| Boss | Loại Boss, thanh HP, tên | Số loại **OPEN** (OPEN-09); mỗi loại có cinematic chết riêng |
| Boss VFX | Xuất hiện (kèm hiệu ứng môi trường), đòn đánh nhiều mục tiêu, chết | Theo loại Boss |
| Kỹ năng | 1 kỹ năng mỗi Đại Cảnh, đơn mục tiêu, mọi khoảng cách | 10 dấu ấn hình ảnh, **cộng dồn và hiện đồng thời** |
| Chiến đấu | Số damage, nhãn CRITICAL, nổ kỹ năng chí mạng | Crit theo Đại Cảnh ×10 |
| Tim | Hào quang, tung chiêu nhanh hơn, kỹ năng bùng nổ hơn; tim bay cạnh trái | 1 bộ buff + hạt tim |
| Tu luyện | Đột phá Tiểu Cảnh; đột phá Đại Cảnh (đổi aura, năng lượng, môi trường) | ×10 + ×10 |
| Sinh tử | Chết khi HP=0; hồi phục/hồi sinh | ×10 + ×10 |
| PvP | Cinematic chiến thắng | ×10 |
| Vinh danh | Hào quang, icon, danh hiệu cảnh giới cao nhất; danh hiệu lịch sử | Theo cảnh giới |
| Xếp hạng | Top 1 viền vàng, vương miện, phát sáng; aura/icon cạnh nhân vật; Top 2–10 | 10 kiểu |
| Môi trường | Đại lục: núi, rừng, sông, hồ, tiên cảnh; điểm xuất phát; biên bản đồ | Bộ nhiều lớp |
| HUD | Người xem + tổng tim; Top 10; bình luận nổi; thông báo giữa màn hình 3 giây; thanh HP; HUD Boss; hồ sơ và tìm kiếm | 1 bộ |
| Chữ | Tiếng Việt; tên TikTok bất kỳ | Cần font dự phòng cho emoji và chữ ngoài Latin |
| Âm thanh | Có yêu cầu (nhạc, môi trường, kỹ năng, đột phá, hồi sinh, Boss) | **Ngoài phạm vi nhiệm vụ đồ họa này** |

**Chưa cần trong core hiện hành:** quái thường (vòng lặp chỉ có PvP và Boss), NPC (OPEN-16; filler BOT đã SUPERSEDED), trang bị, pháp bảo (bị loại).

## 4. Trạng thái animation
| Trạng thái | Nhân vật | Boss | Căn cứ |
|---|---|---|---|
| Idle | Cần | Cần | Boss đứng giữa vòng người |
| Walk/Run | Cần | OPEN | Di chuyển liên tục, tốc độ tăng theo cảnh giới |
| Cast skill / Attack | Cần | Cần | Chiến đấu bằng kỹ năng; tài liệu không định nghĩa đòn thường riêng |
| Hit reaction | **KHÔNG làm cho đòn thường** | OPEN | GDD §13: chỉ số damage + tụt HP, không flash, không rung, không animation trúng đòn |
| Critical | Hiệu ứng, không bắt buộc animation thân | Như trái | §13 |
| Death (HP=0) | ×10 | Riêng từng loại | §13, SS-20 |
| Hồi phục / Hồi sinh | ×10 | Không | Về điểm xuất phát, xong khi 100% HP |
| Spawn | Xuất hiện bình thường, **không cinematic** | Cinematic | §2.3 |
| Victory | ×10 | Không | Thắng PvP |
| Đột phá | Tiểu ×10, Đại ×10 | Không | §13 |
| Ngồi tu luyện đặc biệt | **Không yêu cầu** | Không | SS-19, SS-21 |

## 5. Nhóm VFX
Chiến đấu (đạn kỹ năng/kiếm khí/chưởng lực, impact chí mạng) · 10 dấu ấn kỹ năng · aura và buff tim · đột phá · chết/hồi sinh · Boss · xếp hạng và danh hiệu · môi trường (mây, sương, lá, nước, linh khí).
Hệ nguyên tố, tên và hình kỹ năng: **OPEN** (OPEN-08). Debuff: tài liệu không có cơ chế debuff. Kiếm khí nếu dùng phải là hiệu ứng năng lượng, không vẽ kiếm như pháp bảo.

## 6. Quy chuẩn kỹ thuật
**[GDD] D-005 (Decision Log):** Phaser 4 + TypeScript, Node.js, SQLite, OBS Browser Source, 9:16, 1080×1920. Tính hiệu lực với V2 đang xung đột, xem C-01.

**[ĐỀ XUẤT]**, cần đo thử trước khi khóa:
| Loại | Định dạng / giới hạn |
|---|---|
| Sprite, VFX | PNG RGBA làm bản gốc; đóng atlas ≤2048×2048; WebP khi phát hành nếu đo thấy có lợi |
| Animation | Thử frame-by-frame và cắt lớp trước. Spine: phải có license Spine Editor hợp lệ khi tạo nội dung và khi tích hợp runtime ([điều khoản](https://en.esotericsoftware.com/spine-editor-license)); Trial không được tính. Đây là chi phí, vướng D-008 (0 VND) |
| VFX | Texture trắng/xám để tô màu lúc chạy; flipbook 256–512 px; giới hạn số lớp cộng màu |
| Background | Lớp PNG/WebP rời: trời, núi xa, núi gần, trung cảnh, mặt đất, tiền cảnh mờ |
| Điểm neo | Giữa hai bàn chân; sắp thứ tự theo trục Y |
| Icon | SVG gốc, xuất PNG theo cỡ dùng |
| Font | TTF/WOFF2, đủ dấu tiếng Việt |

Phaser 4.2 đã đổi cách vẽ Spine sang Mesh2D ([tin chính thức](https://phaser.io/news/2026/07/phaser-4-2-spine-renderer-mesh2d-stencil)).

## 7. Điểm chưa rõ và xung đột (chỉ ghi nhận, không sửa)
| ID | Nội dung |
|---|---|
| C-01 | D-005 và ghi chú 2026-11-27 nói stack **đã khóa**; PLAN.md Phase 1 yêu cầu đề xuất engine theo bằng chứng, không mặc định lựa chọn cũ. File đề xuất kỹ thuật mà D-005 dẫn không có trong repo |
| C-02 | GDD v2/SS-22 không ghi tỷ lệ khung hình. 1080×1920 chỉ có trong D-005 và PLAN_LEGACY |
| C-03 | "Camera thấy toàn thế giới" + "đại lục rộng lớn" + không giới hạn người + nhân vật to dần: trên khung dọc, nhân vật có thể quá nhỏ. Cần thử nghiệm |
| C-04 | "Không zoom" nhưng có focus ngắn. Chưa rõ focus là pan, zoom hay cả hai |
| C-05 | 10 dấu ấn kỹ năng hiện đồng thời, nhiều trận cùng lúc: rủi ro rối hình và tụt FPS |
| C-06 | PvP phải tới gần đối thủ, trong khi kỹ năng tung được từ mọi khoảng cách. Khoảng cách đứng đánh còn TUNABLE |
| C-07 | PLAN_LEGACY ghi NPC lấp chỗ là [CHỐT] và nhân vật ngồi tu luyện; v2 đã thay (C2-02, SS-21). Làm theo v2 |
| C-08 | SS README trỏ tới SS-01–18 "trong thư mục này" nhưng repo không có. Checkpoint 11-26 cũng không có |
| C-09 | D-001 và Completion Report còn ghi repo cũ `TuTienGioi` |
| C-10 | Chưa có quy định hình ảnh cho 7 bậc Linh Căn, kim đan, đan dược |
| C-11 | Hướng "Boss damage" còn OPEN, ảnh hưởng cách hiện số damage |

## 8. Lưu ý license suy ra từ dự án
D-018 đặt quà TikTok là nguồn doanh thu chính, nên coi là **sử dụng thương mại**: loại mọi license NC. D-008 (0 VND): không mua asset.
