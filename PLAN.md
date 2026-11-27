# TuTienGioi V2 — Kế hoạch dự án

Ngày lập: 2026-11-27. Đây là file kế hoạch chính của V2. Khi khác với dự án cũ, làm theo file này.

Ký hiệu: **[CHỐT]** theo yêu cầu của chủ dự án · **[CŨ]** lấy từ dự án cũ vì hợp yêu cầu · **[TẠM]** đề xuất mới hoặc số tạm, được chỉnh sau khi chơi thử.

## 1. Mục tiêu [CHỐT]
Game tu tiên cho TikTok LIVE, **càng đơn giản càng tốt**, đồ họa đẹp, thu hút người mới trong 10–20 giây đầu.
Cốt lõi: **tham gia càng lâu và thả tim thì càng nhiều Tu Vi.**

## 2. Phạm vi bản đầu
1. **Tham gia:** gõ "vào" thì nhân vật xuất hiện [TẠM].
2. **Linh Căn:** đo tự động [TẠM].
3. **Tu Vi:** tăng theo thời gian tham gia và tim [CHỐT].
4. **Đột phá:** tự động, không thất bại, không mất Tu Vi [CŨ].
5. **Lưu tiến trình:** quay lại vẫn còn nhân vật và Tu Vi [CŨ].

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
- Theo thời gian: **1 × hệ số Linh Căn mỗi giây** khi đang tham gia hợp lệ [CŨ].
- Mỗi tim hợp lệ: **+5 × hệ số Linh Căn** [CŨ].
- Giới hạn chống spam: tính tối đa 60 tim mỗi phút mỗi người [TẠM, số từ bản cũ].
- Rời LIVE hoặc mất kết nối thì ngừng cộng, không cộng bù [TẠM, từ bản cũ].
- Một sự kiện tim bị gửi lặp chỉ tính một lần [CŨ].

## 6. Đột phá
Mốc là tổng Tu Vi tích lũy. Đủ mốc thì tự lên; vượt nhiều mốc cùng lúc thì lên lần lượt.

**Tân thủ [TẠM]:** Phàm Nhân tầng 1–5 tại 10 / 60 / 180 / 420 / 720 Tu Vi.

**Cảnh giới [CŨ]:**
| Cảnh giới | Tổng Tu Vi |
|---|---:|
| Luyện Khí | 1.200 |
| Trúc Cơ | 6.000 |
| Kim Đan | 24.000 |
| Nguyên Anh | 72.000 |
| Hóa Thần | 180.000 |
| Luyện Hư | 420.000 |
| Hợp Thể | 900.000 |
| Đại Thừa | 1.800.000 |
| Độ Kiếp | 3.600.000 |
| Tiên Cảnh | 7.200.000 |

Từ Luyện Khí trở lên chưa chia tầng. Tiên Cảnh là mốc cuối của bản đầu, Tu Vi vẫn tiếp tục tăng.

**Nhịp chơi với Linh Căn Tạp, không thả tim:** Luyện Khí 20 phút, Trúc Cơ 1 giờ 40 phút, Kim Đan 6 giờ 40 phút (tổng thời gian tham gia, cộng dồn qua các phiên nếu cùng hệ số). Cần chơi thử để chỉnh.

## 7. Màn hình và đồ họa
- Khung dọc 1080×1920, tiếng Việt, đọc được trên điện thoại [CŨ].
- Một cảnh tiên hiệp, nhân vật chibi 2.5D ngồi tu luyện [TẠM].
- Mỗi nhân vật: tên, cảnh giới, thanh Tu Vi. Đông người thì thu gọn [CŨ].
- Điểm nhấn: vào game, đo Linh Căn, linh khí khi thả tim, đột phá [TẠM].
- Dòng hướng dẫn: "Gõ VÀO để tu tiên • Thả tim tăng Tu Vi" [TẠM].
- Khi chưa ai tham gia vẫn có cảnh động để người mới hiểu game [TẠM].
- Chừa vùng cho giao diện và chat TikTok; lọc tên không phù hợp [CŨ].

## 8. Ưu tiên sau [CHỐT: chỉ làm sau phần cơ bản]
Đan dược, nội đan, cảnh kết Kim Đan riêng, đánh quái, boss, khiêu chiến người chơi, ngẫu nhiên hệ thống. Thứ tự trong nhóm này chưa chốt. Kim Đan vẫn là một cảnh giới trong bản đầu.

## 9. Không làm
- Pháp bảo, trang bị [CHỐT].
- Chưa đưa vào kế hoạch [TẠM]: BOT offline và BOT lấp chỗ (bản cũ yêu cầu tối thiểu 50 nhân vật), Top 10, quà, công pháp, linh thạch, túi đồ, giao dịch, tông môn, NPC, TTS, Tâm Ma, AI Agency.

## 10. Ràng buộc [CŨ]
- Không phát sinh chi phí khi chưa được duyệt.
- Phát triển bằng giả lập, độc lập với TikTok.
- Chưa có công cụ kết nối TikTok nào được duyệt. Không dùng công cụ không chính thức trên tài khoản thật khi chưa được phép. Không hỏi hoặc lưu mật khẩu, cookie, token TikTok.

## 11. Các bước
- [ ] **B1. Cảnh 20 giây đầu** (giả lập bằng nút). Đạt khi chủ dự án duyệt đồ họa, và Linh Căn Tạp không thả tim lên tầng 1 trong 18 giây.
- [ ] **B2. Luật cơ bản:** thời gian, tim, đột phá, giới hạn spam. Đạt khi test tự động khớp mục 4–6.
- [ ] **B3. Lưu tiến trình và nhiều người.** Đạt khi tắt mở lại không mất Tu Vi, và giả lập 60 người vẫn đọc được màn hình.
- [ ] **B4. Nối TikTok LIVE**, sau khi cách kết nối được duyệt.
- [ ] **B5. Tính năng ưu tiên sau.**

**Kiểm tra song song từ B1:** nguồn kết nối có đọc được lệnh "vào", biết ai thả tim, và biết người đó còn đang xem không. Cả ba **chưa được kiểm chứng**. Nếu không được, phải đổi cách tham gia hoặc cách tính Tu Vi trước B4.

## 12. Dùng lại từ dự án cũ
Nguồn: [TuTienGioi](https://github.com/WilliamPham0702/TuTienGioi), `main` tại commit `0c9746f`.
- Luật cơ bản: `SS-02` (Linh Căn, Tu Vi, đột phá), `SS-15` (chống spam, mất kết nối), `SS-14` (màn hình), `DECISION_LOG.md`.
- Code để tham khảo khi làm B2–B3: `packages/core`; branch `chatgpt/phase1b-realms-pills-2026-11-27` (chưa vào `main`) có phần tự đột phá. Còn lẫn Tâm Ma, vũ khí, pháp bảo và chưa được chạy test trong lần rà soát này, nên chỉ lấy phần cần.
- Hình trong `poc/` là hình thử nghiệm, chưa đánh giá chất lượng.
- Công nghệ [CŨ, quyết định D-005]: Phaser 4 + TypeScript (hình ảnh), Node.js + TypeScript (luật game và cầu nối LIVE), SQLite chạy trên máy tính (lưu tiến trình), đưa lên LIVE qua OBS Browser Source.
