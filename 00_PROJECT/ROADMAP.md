# ROADMAP

Claude sở hữu và cập nhật file này sau mỗi việc. Trạng thái: [x] xong, [~] đang làm, [ ] chưa, [?] chờ PO.
Cập nhật lần cuối: 2026-11-29 (tối), sau PR Thiên Kiếp 2 Đại Cảnh cuối.

## Đã làm
- [x] Chốt luật chơi (GDD 2.5, Decision Log đến D-045)
- [x] Lõi mô phỏng (`packages/core`): Tu Vi, Linh Căn, đột phá, Top 10, PvP tự động cùng Đại Cảnh, Boss chung, lưu SQLite, chống trùng sự kiện, 36 test; 1000 người chạy 1 phút game trong khoảng 1,3 giây
- [x] Người mới vào: HP 0, ngồi hồi ở Khu Tu Luyện (sân cầu thang dưới trái, đúng tâm bệ tròn); nhân vật demo WilliamPham là PO
- [x] Ảnh nền gốc, vùng cấm đi lại tách từ ảnh (`tools/build_walkgrid.py`), nhân vật nhỏ lại theo phối cảnh
- [x] Camera điện ảnh: toàn cảnh mặc định, zoom khi có Boss/PvP/người mới/sự kiện; màn dọc phủ kín
- [x] Boss xuất hiện đúng tâm vòng tròn giữa bản đồ; Boss đánh trả nhiều người theo cấp
- [x] Sự kiện Ma Vực Sâm Lấn: nửa số người hóa ma, hai bên đánh nhau, Tiên Đế Giáng Lâm, thưởng Tu Vi bằng sát thương (không trần)
- [x] Giao diện gọn: Top 10 chạy chữ trên cùng, tên đậm, cảnh giới nghiêng theo màu, hào quang Top 1, thanh máu dưới chân, kết quả đấu pháp nổi trên đầu, chat tối đa 3 dòng
- [x] 10 kỹ năng theo Đại Cảnh, hiệu ứng kế thừa, chí mạng, tim và bình luận bay
- [x] Bật tay sự kiện để xem thử: `?dev=1` hiện 2 nút nhỏ (Boss, Ma Vực) góc dưới phải; `?event=boss` hoặc `?event=invasion` tự bật sau 2 giây; `Game.startBoss()` trong core có test
- [x] PvP đứng đối diện [PO 29/11: khoảng vừa + phép bay thật]: `DUEL.meetDistance` 90→220, hai người đứng ngang hàng (lệch dọc tối đa `DUEL.alignY`), phép bay ~0,3-0,5 giây, số sát thương chỉ nổi trên người bị trúng khi phép chạm, người bị trúng nháy đỏ; vùng tránh trận `avoidRadius` 260→340
- [x] Làm rõ ai đấu ai [PO 29/11]: mỗi cặp một màu (vòng dưới chân, vạch nối dưới đất, tên người đấu cùng màu), tên luôn hiện khi đang đấu, dòng "A ⚔ B" nổi lúc bắt đầu
- [x] Hiệu ứng đột phá mới [PO 29/11]: cột sáng bắn thẳng lên trời (Đại Cảnh càng cao càng to/lâu, màu theo Đại Cảnh), linh quang bay dọc cột; Đại Cảnh 4-6 có mưa hoa toàn màn, 7-10 thêm mưa sao + ánh sáng chói
- [x] Độ kiếp thật + Thiên Kiếp hoành tráng [PO 29/11, D-046, D-047: chỉ khi lên Đại Cảnh số 8 và 9, `KIEP.minRealm`; các Đại Cảnh trước lên thẳng]: chạm ngưỡng thì độ kiếp (6s + 0,7s × Đại Cảnh sắp lên), xong mới lên; mây đen + vòng khí + sét (4 + Đại Cảnh tia, tia cuối ba tia + sóng xung kích); một người được toàn màn hình (tối, mây, mưa, chớp, rung, camera quay về); xong kiếp mới có cột sáng + mưa hoa/sao. `KIEP` trong config.ts, 3 test mới

- [x] [PO 29/11 D-047] Tia sáng đột phá (cả Tiểu Cảnh) bắn vượt khỏi màn hình; đột phá Đại Cảnh thì mưa hoa (Đại Cảnh 1-6) hoặc mưa sao (7-10); bỏ vạch nối cặp đấu dưới đất (còn vòng mảnh dưới chân, tên và nhãn A ⚔ B cùng màu)

- [x] [PO 29/11] Cột sáng đột phá đúng ý: màu đậm theo Đại Cảnh (`BEAM_COLORS` trong art.ts: bạc, lục, lam, tím, hồng, cam, vàng, đỏ, tím đậm, vàng kim), xuyên hết màn hình; cả Tiểu Cảnh cũng vậy (ngắn hơn về thời gian). Bỏ cột sáng cũ ở hiệu ứng dịch chuyển về Khu Tu Luyện (trông như cột sáng ngắn), thay bằng vòng sáng
- [x] [PO 29/11] Top 10 sát mép trên màn hình; thanh máu nằm trên đầu, dưới tên
- [x] [PO 29/11] Cột sáng đột phá giữ ít nhất 3 giây (rồi mờ dần 0,9 giây); số sát thương/chí mạng vẫn đỏ nhưng chữ thường, không in đậm; HP về 0 thì cổng dịch chuyển (hố đen tím + vòng sáng) mở dưới chân, người chơi chìm xuống rồi hiện ở Khu Tu Luyện (chỉ phần hình, logic core không đổi)
- [x] [PO 29/11, D-048] Kho hiệu ứng kỹ năng `skillfx.ts`: 10 kiểu theo Đại Cảnh (gợn khí, đá vỡ, kim đan xoay, sen lửa, sấm quanh người, xoáy hư không, gió xoắn, kiếm chém chéo, vòng lôi đỏ, sen trắng); người ra chiêu có khí tụ quanh tay + vòng dưới chân; bỏ tia sét thẳng đứng (nhầm với cột sáng đột phá). Mới chụp thử ở mức phóng to, chưa xem lúc đông người
- [x] [PO 29/11, D-049] Sét ziczac thật (Thần Lôi), mây đen + sét liên tục (Thiên Kiếp Lôi), vạn kiếm bay A→B và mưa kiếm (Vạn Kiếm); camera dịch về người đột phá Đại Cảnh từ số 6 trở lên. Camera mới thử logic, chưa quay thử cảnh đột phá thật
- [x] Màn dọc, đợt 1: [PO 29/11: KHÔNG giảm/bỏ số sát thương, luôn hiện đủ]; mây đen Thiên Kiếp Lôi vẽ thành cụm mây xù. Mới chụp thử bot ở màn dọc 390x780; Boss nhìn rõ, Ma Vực chưa thấy hai bên rõ, vẫn cần PO xem thử
- [x] Màn dọc, đợt 2: Ma Vực xếp hàng hẹp lại (`INVASION.sideOffset` 220→150, cột cách 30px) để màn dọc 390x780 thấy cả hai bên Tu Sĩ và Ma cùng lúc. Đã chụp thử trên giả lập, chưa thử điện thoại thật
- [x] Âm thanh tạo bằng code `audio.ts` (WebAudio, không cần file): tiếng ra chiêu và trúng chiêu theo Đại Cảnh, sấm, đột phá (nhỏ/lớn), cổng dịch chuyển, Boss/Ma Vực xuất hiện; giới hạn 14 tiếng/250ms; nút 🔊/🔇 nhỏ ở mép phải trên (nhớ lựa chọn). Trình duyệt chỉ phát sau khi chạm màn hình một lần. KHÔNG có nhạc nền. Chỉ chạy thử không lỗi, chưa nghe được thật: cần PO nghe
- [x] [D-050] Sự kiện Mưa Linh Khí (core có test, client: mưa hạt sáng + nhãn đếm ngược, nút dev `Mưa`, `?event=rain`). Mốc 150 tim/30s là số AI chọn, chưa thử với tim thật
- [x] [D-051] Tiên Nhân Ban Phúc (core có test, client: ánh vàng + hoa vàng + chữ nổi + nút dev `Phúc`)
- [x] [D-052] Trăng Máu (core có test: HP/thưởng ×2, đánh trả ×2; client: trời đỏ + trăng đỏ + nút dev `Trăng`)
- [x] Tin lọt Top 10 và mốc thắng liên tiếp (3/5/10/20/50 trận) nổi trên đầu người đó rồi tan
- [x] [D-054] Lôi Đài Đại Cảnh (core có test; client: chữ nổi từng trận, camera theo trận, Quán quân có cột sáng, nút dev `Lôi Đài`).
- [x] [D-056] Đã bỏ Mưa Linh Khí, Linh Căn, tim cộng Tu Vi (PO 29/11).
- [x] [D-053] Bí Cảnh Mở Cửa (core có test; client: cổng sáng, chữ nổi người vào, nút dev `Cổng`). Còn lại trong GDD 20.2: Lôi Đài

## Đang làm dở
(trống; PO 29/11: hình nền và nhân vật làm sau, các việc còn lại chỉ chờ PO thử máy thật hoặc cho phép TikTok. Agent ghi vào đây khi dừng giữa chừng: nhánh, làm tới đâu, bước kế tiếp)

## Việc tiếp theo (gợi ý, thứ tự ưu tiên)
1. [x] Màn dọc điện thoại (xong đợt 1-2, chờ PO xem trên máy thật)
2. [x] Sự kiện GDD 20.2 (XONG hết, chờ PO test) [PO 29/11: tự làm hết, không hỏi]: thứ tự đã làm/sẽ làm: Mưa Linh Khí (xong), Tiên Nhân Ban Phúc, Trăng Máu, Bí Cảnh Mở Cửa, Lôi Đài (Thiên Kiếp đã có từ trước)
3. [x] Tin lọt Top 10 / thắng liên tiếp nổi trên đầu (xong)
4. [x] [D-055/D-056 PO chốt] Chỉ còn âm Thiên Kiếp + đột phá; nhạc nền = `public/audio/bgm.mp3` tách từ video PO gửi (D-057). Bỏ nhạc tự sinh. (cũ: nhạc nền tự sinh bằng code theo Đại Cảnh người đang quay (nền ngân + nốt ngũ cung, Boss/Ma Vực thì trầm; AI chưa nghe thật, chờ PO nghe). Cinematic đột phá từng Đại Cảnh: xong (D-059, thẻ tên + camera)
5. [ ] Đồ họa nhân vật/Boss đẹp hơn. b12: nhân vật pixel dân Trung Hoa B.B.Bits (D-063; Monk Tiny Swords D-062 đã bỏ); asset không có trong git, cần chạy tools/prep_pix.py với tờ npc.png của PO. Còn: nền/bản đồ, Boss, tay ra chiêu, trang phục theo Cảnh giới, nhà cổ Trung Hoa b14: nhạc về bản cũ (D-064 bỏ), tên bot không số đuôi (D-065). b16: nhân vật Tiny Swords (D-067). b15: thử bản đồ Tiny Swords (D-066, ảnh không commit, chờ PO duyệt; nếu duyệt thì đổi nhân vật sang Tiny Swords).mp3).
6. [ ] Đo hiệu năng và tải (PC, iPad, điện thoại), cần PO thử trên máy thật
7. [?] Kết nối TikTok LIVE thật: CHỜ PO cho phép (D-007). Hiện dữ liệu người chơi là bot mô phỏng

## Hạn chế đã biết
- Tu Vi chờ độ kiếp đã được lưu vào SQLite (cột `pending`, có test); chưa có server thật chạy lưu định kỳ. Bản lưu cũ có cột `linh_can` tự đổi thành `outfit`. Chưa thử độ kiếp trên máy thật.
- Cặp đấu tô màu mới chỉ chụp thử trên bot mô phỏng; chưa thử đông người/máy thật. Khi rất đông vẫn có thể rối.
- PvP đối diện: chưa thử trên máy thật, chưa chụp được khoảnh khắc phép đang bay; 220px là con số AI chọn theo "vừa", PO nên chỉnh nếu thấy gần/xa. Cặp đấu gần nhau vẫn có thể chồng chữ khi đông.
- Khi Boss/Ma Vực xảy ra, số sát thương và chữ nổi chồng chéo rất nhiều trên màn dọc (thấy khi chụp thử ?speed=3), khó đọc; gộp vào việc màn dọc ở mục 1.
- Bot demo là giả lập, không phải người chơi TikTok.
- Chưa thử trên thiết bị thật; test tự động trong trình duyệt headless không đánh giá được độ mượt.
- Tần suất PvP khá thấp vì chỉ ghép cùng Đại Cảnh (khoảng 15 trận/60 giây với 40 bot).
- Các con số sự kiện Ma Vực (tối thiểu 8 người, trung bình 15 phút, 40 giây/trận) là đề xuất của AI.
