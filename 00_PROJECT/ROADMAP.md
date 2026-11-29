# ROADMAP

Claude sở hữu và cập nhật file này sau mỗi việc. Trạng thái: [x] xong, [~] đang làm, [ ] chưa, [?] chờ PO.
Cập nhật lần cuối: 2026-11-29 (tối), sau PR #45.

## Đã làm
- [x] Chốt luật chơi (GDD 2.6, Decision Log đến D-046)
- [x] Lõi mô phỏng (`packages/core`): Tu Vi, Linh Căn, đột phá, Top 10, PvP tự động cùng Đại Cảnh, Boss chung, lưu SQLite, chống trùng sự kiện, 36 test; 1000 người chạy 1 phút game trong khoảng 1,3 giây
- [x] Người mới vào: HP 0, ngồi hồi ở Khu Tu Luyện (sân cầu thang dưới trái, đúng tâm bệ tròn); nhân vật demo WilliamPham là PO
- [x] Ảnh nền gốc, vùng cấm đi lại tách từ ảnh (`tools/build_walkgrid.py`), nhân vật nhỏ lại theo phối cảnh
- [x] Camera điện ảnh: toàn cảnh mặc định, zoom khi có Boss/PvP/người mới/sự kiện; màn dọc phủ kín
- [x] Boss xuất hiện đúng tâm vòng tròn giữa bản đồ; Boss đánh trả nhiều người theo cấp
- [x] Sự kiện Ma Vực Sâm Lấn: nửa số người hóa ma, hai bên đánh nhau, Tiên Đế Giáng Lâm, thưởng Tu Vi bằng sát thương (không trần)
- [x] Giao diện gọn: Top 10 chạy chữ trên cùng, tên đậm, cảnh giới nghiêng theo màu, hào quang Top 1, thanh máu dưới chân, kết quả đấu pháp nổi trên đầu, chat tối đa 3 dòng
- [x] 10 kỹ năng theo Đại Cảnh, hiệu ứng kế thừa, chí mạng, tim và bình luận bay

## Đang làm dở
Nhánh `claude/chat-thongbao-mavuc` (PR nháp vào `main`, CHƯA merge). Gồm cả PR #47: chỉ merge PR mới, rồi đóng #47.
- Đã xong: nút "Thử sự kiện" (ẩn bằng `?test=0`); chat 5 dòng (dòng chat giữ 12 giây); thông báo đột phá và đấu pháp cùng 3 giây; đổi tên Ma Vực Xâm Lấn; trình tự mới (`client/src/invasionView.ts`); sửa lỗi tim làm trận ngắn còn khoảng 18 giây; GDD 2.6, D-046.
- Đã kiểm tra: `bun test` đạt hết (không phải vitest); tsc với Phaser giả: chỉ còn 1 lỗi ở `art.ts` do bản giả thiếu `Phaser.Display`; nút thử đã bấm trên trang giả (trước đợt sửa này).
- CHƯA kiểm tra (không cài được thư viện): 2 lệnh tsc theo CLAUDE.md, `npx vitest run`, build client, xem game thật, bản chạy thử cho PO.
- Bước kế tiếp: phiên cài được thư viện: `npm ci`, chạy đủ 4 lệnh, chụp màn dọc + ngang từng pha Ma Vực, chat 5 dòng (không đè nút thử và thông tin khác), thông báo đấu pháp (chữ dài có tràn/chồng không), màn dọc có thấy đủ hai phe không; rồi merge và đăng bản chạy thử.

## Việc tiếp theo (gợi ý, thứ tự ưu tiên)
1. [~] Nút/đường dẫn bật tay sự kiện (Boss, Ma Vực Xâm Lấn) để PO xem thử nhanh
2. [ ] Màn dọc điện thoại: chỉ thấy khoảng 1/4 bề ngang bản đồ, tìm cách để PO thấy hai bên đánh nhau và Boss đủ rõ
3. [ ] Các sự kiện đề xuất trong GDD mục 20.2 (Thiên Kiếp, Mưa Linh Khí, Bí Cảnh, Trăng Máu, Lôi Đài, Tiên Nhân Ban Phúc): hỏi PO chọn cái nào trước
4. [ ] Tin lọt Top 10 và mốc thắng liên tiếp hiện nay không có chỗ hiển thị (đã bỏ dòng chạy chữ): hỏi PO muốn nổi trên đầu như tin thắng không
5. [ ] Âm thanh, nhạc, cinematic từng Đại Cảnh
6. [ ] Đồ họa nhân vật/Boss đẹp hơn (hiện vẽ bằng code)
7. [ ] Đo hiệu năng và tải (PC, iPad, điện thoại), cần PO thử trên máy thật
8. [?] Kết nối TikTok LIVE thật: CHỜ PO cho phép (D-007). Hiện dữ liệu người chơi là bot mô phỏng

## Hạn chế đã biết
- Bot demo là giả lập, không phải người chơi TikTok.
- Chưa thử trên thiết bị thật; test tự động trong trình duyệt headless không đánh giá được độ mượt.
- Tần suất PvP khá thấp vì chỉ ghép cùng Đại Cảnh (khoảng 15 trận/60 giây với 40 bot).
- Các con số sự kiện Ma Vực (tối thiểu 8 người, trung bình 15 phút, 40 giây/trận) là đề xuất của AI.
