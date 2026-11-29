# TuTienGioi V2 — Kế hoạch dự án

Ngày lập: 2026-11-27. Đây là file kế hoạch chính của V2. Khi khác với dự án cũ, làm theo file này.

Ký hiệu: **[CHỐT]** theo yêu cầu của chủ dự án · **[CŨ]** lấy từ dự án cũ vì hợp yêu cầu · **[TẠM]** đề xuất mới hoặc số tạm, được chỉnh sau khi chơi thử.

## 1. Mục tiêu [CHỐT]
Game tu tiên cho TikTok LIVE, **càng đơn giản càng tốt**, đồ họa đẹp, thu hút người mới trong 10–20 giây đầu.
Cốt lõi: **tham gia càng lâu và thả tim thì càng nhiều Tu Vi.**

## Định hướng: tương tác TikTok LIVE là chính [CHỐT]
Mọi tính năng thiết kế từ sự kiện LIVE trước. Giả lập phải phát cùng loại sự kiện với LIVE.

| Người xem / LIVE | Game phản hồi [TẠM] | Tín hiệu theo tài liệu thư viện không chính thức (chưa chạy thử) |
|---|---|---|
| Vào phòng | Lời chào ngắn, mời gõ "vào" | Có sự kiện vào phòng |
| Gõ "vào" | Tạo hoặc gọi lại nhân vật | Có bình luận kèm người gửi |
| Thả tim | Cộng Tu Vi, linh khí bay | Có người gửi và số tim; phòng đông có thể không nhận đủ |
| Rời phòng | Ngừng cộng | **Không thấy sự kiện rời phòng**; có số người xem chung |

**Hiện diện [TẠM]:** vì chưa biết được ai đã rời, nhân vật được cộng Tu Vi trong 5 phút kể từ lệnh "vào", bình luận hoặc tim gần nhất. Tương tác tiếp thì gia hạn. Hết hạn thì nhân vật mờ đi và ngừng cộng. Người đã rời có thể vẫn được cộng tối đa 5 phút; người xem im lặng quá 5 phút bị tạm dừng.

**An toàn kênh [TẠM]:** chủ kênh có mặt và tương tác trong LIVE, không để game tự chạy một mình; không nhắc xin tim liên tục; không đưa lời xin tim/quà vào tiêu đề; tu luyện vẫn tiến triển khi không thả tim. Thưởng Tu Vi cho tim **chưa được xác nhận là đúng quy định**; các biện pháp này không bảo đảm tránh bị hạn chế.

## 2. Phạm vi bản đầu
1. **Tham gia:** gõ "vào" thì nhân vật xuất hiện [TẠM].
2. **Linh Căn:** đo tự động [TẠM].
3. **Tu Vi:** tăng theo thời gian tham gia và tim [CHỐT].
4. **Đột phá:** tự động, không thất bại, không mất Tu Vi [CŨ].
5. **Lưu tiến trình:** quay lại vẫn còn nhân vật và Tu Vi [CŨ].
6. **NPC lấp chỗ:** giữ thế giới đủ đông [CHỐT].

## 3. 20 giây đầu [TẠM]
Mốc thời gian tính từ lúc game nhận lệnh "vào". Độ trễ của TikTok chưa được đo.

| Giây | Trên màn hình |
|---|---|
| 0–3 | Cột sáng, nhân vật xuất hiện kèm tên |
| 3–8 | Đo Linh Căn, hiện màu và tên bậc |
| 8–18 | Tu Vi chạy lên |
| Chậm nhất 18 | Đột phá **Phàm Nhân tầng 1** (10 Tu Vi), hiệu ứng bùng sáng |

Người thả tim hoặc có Linh Căn cao sẽ lên sớm hơn. Khi đông người, đo nhiều lượt cùng lúc để không phải xếp hàng.

## 4. Linh Căn [CŨ]
| Bậc | Tỉ lệ | Hệ số Tu Vi |
|---|---:|---:|
| Tạp | 35% | ×1 |
| Song | 25% | ×2 |
| Tam | 18% | ×3 |
| Thiên | 12% | ×4 |
| Dị | 6% | ×5 |
| Tiên | 3% | ×6 |
| Thánh Thể | 1% | ×10 |

Đo một lần mỗi phiên LIVE. Phiên mới đo lại, Tu Vi vẫn giữ nguyên. Không bán lượt đo, quà không tăng tỉ lệ.

## 5. Tu Vi
- Theo thời gian: **1 × hệ số Linh Căn mỗi giây** khi còn hiện diện theo mục Định hướng [CŨ].
- Mỗi tim hợp lệ: **+2 × hệ số Linh Căn** [TẠM, bản cũ là +5].
- Tối đa 60 tim được tính mỗi phút mỗi người [TẠM, số từ bản cũ]. Thả đủ mức này thì nhanh tối đa khoảng 3 lần.
- Hết hiện diện thì ngừng cộng, không cộng bù [TẠM].
- Một sự kiện tim bị gửi lặp chỉ tính một lần [CŨ].

## 6. Đột phá
Mốc là tổng Tu Vi tích lũy. Đủ mốc thì tự lên; vượt nhiều mốc cùng lúc thì lên lần lượt [CŨ].

**Tân thủ [TẠM]:** Phàm Nhân tầng 1–4 tại 10 / 40 / 90 / 170 Tu Vi.

**Cảnh giới:** Luyện Khí 5 phút là [CHỐT]; các mốc còn lại [TẠM]. Thời gian tính cho Linh Căn Tạp, không thả tim, hiện diện liên tục.

| Cảnh giới | Tổng Tu Vi | Tổng thời gian |
|---|---:|---:|
| Luyện Khí | 300 | 5 phút |
| Trúc Cơ | 900 | 15 phút |
| Kim Đan | 1.800 | 30 phút |
| Nguyên Anh | 4.500 | 1 giờ 15 phút |
| Hóa Thần | 10.800 | 3 giờ |
| Luyện Hư | 21.600 | 6 giờ |
| Hợp Thể | 43.200 | 12 giờ |
| Đại Thừa | 86.400 | 24 giờ |
| Độ Kiếp | 144.000 | 40 giờ |
| Tiên Cảnh | 216.000 | 60 giờ |

**Tầng nhỏ [TẠM]:** từ Luyện Khí đến trước Tiên Cảnh, mỗi khoảng chia đều 4 tầng: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn. Giai đoạn đầu đến Kim Đan có mốc mới cách nhau không quá 4 phút (Linh Căn Tạp).

Thả đủ giới hạn tim: Linh Căn Tạp đạt Luyện Khí khoảng 1 phút 40 giây, Kim Đan 10 phút. Linh Căn cao nhanh hơn theo hệ số. Tiên Cảnh là mốc cuối của bản đầu, Tu Vi vẫn tiếp tục tăng.

## 7. Màn hình và đồ họa
- Khung dọc 1080×1920, tiếng Việt, đọc được trên điện thoại [CŨ].
- Một cảnh tiên hiệp, nhân vật chibi 2.5D ngồi tu luyện [TẠM].
- Mỗi nhân vật: tên, cảnh giới, thanh Tu Vi. Đông người thì thu gọn [CŨ].
- Điểm nhấn: vào game, đo Linh Căn, linh khí khi thả tim, đột phá [TẠM].
- Dòng hướng dẫn: "Gõ VÀO để tu tiên • Thả tim tăng Tu Vi" [TẠM].
- Khi chưa ai tham gia vẫn có cảnh động để người mới hiểu game [TẠM].
- Chừa vùng cho giao diện và chat TikTok; lọc tên không phù hợp [CŨ].

## NPC lấp chỗ
- Mục tiêu mặc định **20 nhân vật**, chỉnh được, tối đa mục tiêu 50 [CHỐT: bắt buộc đủ; 20 theo phương án chủ dự án nêu].
- Số NPC = max(0, mục tiêu − số người chơi thật đang hiện diện) [TẠM].
- Người thật vào thì một NPC rút; người thật hết hiện diện thì bù NPC [TẠM]. Người thật không bị giới hạn hay xóa.
- NPC tu luyện và đột phá để cảnh sống động, dùng hiệu ứng nhỏ hơn người thật [TẠM].
- NPC **có nhãn "NPC"**, không giả làm người xem: không tạo bình luận, tim, quà; không tính vào số người chơi công bố hay bảng xếp hạng [TẠM].
- NPC chỉ làm đông cảnh trong game, **không làm tăng số người xem TikTok**.

## 8. Ưu tiên sau [CHỐT: chỉ làm sau phần cơ bản]
Đan dược, nội đan, cảnh kết Kim Đan riêng, đánh quái, boss, khiêu chiến người chơi, ngẫu nhiên hệ thống. Thứ tự trong nhóm này chưa chốt. Kim Đan vẫn là một cảnh giới trong bản đầu.

## 9. Không làm
- Pháp bảo, trang bị [CHỐT].
- Chưa đưa vào kế hoạch [TẠM]: BOT điều khiển nhân vật offline, Top 10, quà, công pháp, linh thạch, túi đồ, giao dịch, tông môn, NPC giao nhiệm vụ hoặc giữ chức, TTS, Tâm Ma, AI Agency.

## 10. Ràng buộc [CŨ]
- Không phát sinh chi phí khi chưa được duyệt.
- Phát triển bằng giả lập, độc lập với TikTok.
- Chưa có công cụ kết nối TikTok nào được duyệt. Không dùng công cụ không chính thức trên tài khoản thật khi chưa được phép. Không hỏi hoặc lưu mật khẩu, cookie, token TikTok.

## 11. Các bước
- [ ] **B0. Kiểm tra TikTok LIVE:** đọc quy định chính thức; chủ dự án duyệt cách kết nối; chạy thử chỉ đọc. Đạt khi ghi lại được thực tế về sự kiện vào phòng, bình luận, tim theo người, số người xem, độ trễ và mất sự kiện. Nếu không đạt, xem lại thiết kế.
- [ ] **B1. Cảnh 20 giây đầu** với sự kiện LIVE giả lập và NPC (làm song song khi chờ B0). Đạt khi chủ dự án duyệt đồ họa, và Linh Căn Tạp không thả tim lên tầng 1 trong 18 giây.
- [ ] **B2. Luật cơ bản:** hiện diện, tim, đột phá, giới hạn spam, số NPC. Đạt khi test tự động khớp kế hoạch.
- [ ] **B3. Lưu tiến trình và nhiều người.** Đạt khi tắt mở lại không mất Tu Vi, và giả lập 60 người vẫn đọc được màn hình.
- [ ] **B4. Nối game với TikTok LIVE** và chơi thử thật.
- [ ] **B5. Tính năng ưu tiên sau.**

## 12. Dùng lại từ dự án cũ
Nguồn: [TuTienGioi](https://github.com/WilliamPham0702/TuTienGioi), `main` tại commit `0c9746f`.
- Tham khảo cho B0: `packages/tiktok-probe` (chưa chạy thử trong lần rà soát này).
- Luật cơ bản: `SS-02` (Linh Căn, Tu Vi, đột phá), `SS-15` (chống spam, mất kết nối), `SS-14` (màn hình), `DECISION_LOG.md`.
- Code để tham khảo khi làm B2–B3: `packages/core`; branch `chatgpt/phase1b-realms-pills-2026-11-27` (chưa vào `main`) có phần tự đột phá. Còn lẫn Tâm Ma, vũ khí, pháp bảo và chưa được chạy test trong lần rà soát này, nên chỉ lấy phần cần.
- Hình trong `poc/` là hình thử nghiệm, chưa đánh giá chất lượng.
- Công nghệ [CŨ, quyết định D-005]: Phaser 4 + TypeScript (hình ảnh), Node.js + TypeScript (luật game và cầu nối LIVE), SQLite chạy trên máy tính (lưu tiến trình), đưa lên LIVE qua OBS Browser Source.
