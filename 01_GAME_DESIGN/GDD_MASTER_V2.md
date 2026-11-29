# TUTIENGIOI — GAME DESIGN DOCUMENT (GDD MASTER)

| Trường | Giá trị |
|---|---|
| Phiên bản | 2.0 |
| Ngày | 2026-11-29 |
| Trạng thái | DRAFT — bản thiết kế hợp nhất theo quyết định PO đến Câu 167 |
| Nguồn chuẩn mới | `00_PROJECT/TUTIENGIOI_GDD_CHECKPOINT_2026-11-29.md` |
| Nguồn tiền nhiệm | Checkpoint 2026-11-26 và GDD Master 1.0 |
| Nhóm AI dự án | ChatGPT + Claude |
| Phạm vi | Thiết kế game; không thay code, engine, stack hoặc kết nối TikTok thật |

> Đây là bản GDD hiện hành đề xuất thay thế GDD Master 1.0. Các quyết định mới ngày 2026-11-29 có quyền ưu tiên khi mâu thuẫn với checkpoint 2026-11-26. Quyết định cũ không mâu thuẫn vẫn được giữ. Tài liệu chỉ được xem là sẵn sàng triển khai sau khi PO duyệt PR.

---

## 0. Quy ước trạng thái và thẩm quyền

### 0.1 Nhãn

- **CONFIRMED**: PO đã trực tiếp chọn hoặc xác nhận. Không tự thay đổi.
- **INHERITED-CONFIRMED**: quyết định PO đã xác nhận trước 2026-11-29, không bị quyết định mới thay thế.
- **PROPOSED**: phương án AI đề xuất để hoàn thiện thiết kế; chưa phải quyết định PO.
- **TUNABLE**: tham số có thể đưa vào cấu hình và cân bằng qua thử nghiệm; chưa khóa giá trị.
- **OPEN**: thiếu dữ kiện hoặc cần PO quyết định cốt lõi trước khi triển khai.
- **SUPERSEDED**: quy tắc cũ đã bị quyết định mới thay thế.

### 0.2 Thứ tự ưu tiên nguồn

1. Quyết định PO mới nhất trong cuộc hội thoại, đến Câu 167 ngày 2026-11-29.
2. Checkpoint 2026-11-29 và Decision Log được cập nhật sau khi PO duyệt.
3. Quyết định cũ đã xác nhận và không mâu thuẫn với quyết định mới.
4. GDD Master 1.0, GAME FLOW 1.0, các system spec cũ — chỉ còn hiệu lực ở phần không mâu thuẫn.
5. Đề xuất AI — luôn gắn PROPOSED/TUNABLE/OPEN.

### 0.3 Nguyên tắc bảo toàn quyết định

- Không biến đề xuất của AI thành quyết định PO.
- Không tự điền số liệu chưa được xác nhận như thể đó là dữ kiện.
- Các công thức PO đã nêu được giữ nguyên; nếu công thức chưa đủ điều kiện tính toán, ghi rõ điểm cần kiểm thử và đề xuất cách xử lý riêng.
- Không mở lại các quyết định đã xác nhận chỉ để hỏi chi tiết nhỏ. AI tự đề xuất chi tiết triển khai, chỉ hỏi PO khi có xung đột/rủi ro lớn.

---

## 1. Tầm nhìn sản phẩm

**CONFIRMED.** TuTienGioi là game tu tiên tương tác trên TikTok LIVE. Người xem tham gia bằng tài khoản TikTok và trở thành nhân vật thật trong một thế giới tu tiên chung, liên tục. Nhân vật tự vận hành bằng AI trong thế giới: tu luyện, di chuyển, tự tìm đối thủ, chiến đấu PvP và cùng cộng đồng săn Boss. Người xem tương tác qua bình luận và lượt tim; các tương tác có thể tác động đến tiến trình hoặc sức mạnh trong trận.

### 1.1 Trụ cột trải nghiệm

1. **Thế giới chung sống động:** tất cả nhân vật ở trên cùng một đại lục, hoạt động đồng thời.
2. **Nhân vật tự chủ:** AI quyết định di chuyển, mục tiêu, đòn đánh và kỹ năng theo luật game.
3. **Tu luyện có tiến triển lâu dài:** Tu Vi, Đại Cảnh, Tiểu Cảnh, kỹ năng, ngoại hình và danh hiệu phát triển theo thời gian.
4. **PvP tự động 1v1:** nhân vật tự tìm đối thủ hợp lệ; không cần người xem điều khiển từng thao tác.
5. **Boss cộng đồng:** khi Boss xuất hiện, PvP tạm dừng và người chơi cùng tham gia.
6. **TikTok LIVE là lớp tương tác:** tim, bình luận, tên người chơi, người xem, bảng xếp hạng và thông báo sự kiện được tích hợp vào trải nghiệm.
7. **Trình diễn 2.5D điện ảnh nhưng dễ đọc:** cảnh quan tu tiên nhiều lớp có chiều sâu là trung tâm; UI tối giản, không che gameplay.

### 1.2 Không thuộc phạm vi

- Không có hệ thống trang bị/equipment.
- Không có pháp bảo, pháp khí hoặc hệ thống tương đương.
- Không có cơ chế né đòn, trượt đòn hoặc né bằng di chuyển trong combat.
- Không có PvP nhiều người cùng đánh một nhân vật; PvP là 1v1.
- Không có sự kiện thế giới ngẫu nhiên ngoài vòng lặp tu luyện, PvP và Boss.
- Môi trường là cảnh quan; không có khai thác tài nguyên, thu thập vật liệu từ địa hình hoặc bí mật môi trường.
- Không chia đại lục thành vùng khóa theo cảnh giới.

---

## 2. Phong cách hình ảnh và thế giới

### 2.1 Art direction

**ĐỊNH HƯỚNG ĐƯỢC PO XÁC NHẬN LẠI — 2026-11-29:** Game giữ định dạng **2.5D**, không phải game 3D toàn phần.
- Nhân vật chibi/Anime thể hiện theo phong cách 2.5D.
- Thế giới tu tiên trình bày bằng các lớp cảnh quan có chiều sâu, phối cảnh và parallax để tạo cảm giác không gian.
- Gameplay vận hành trên mặt phẳng 2D; camera mặc định cố định ở góc nhìn rộng, chỉ chuyển focus ngắn theo các cinematic đã quy định.
- Hiệu ứng kỹ năng, đột phá, hồi sinh và Boss có chất điện ảnh nhưng phải phù hợp góc nhìn 2.5D.
- Có thể dùng asset 2D hoặc asset được render/phối cảnh để tạo hình ảnh 2.5D; không mặc định mô hình 3D realtime, thế giới 3D tự do hoặc camera 3D.

### 2.2 Đại lục

**CONFIRMED.**
- Một đại lục rộng lớn, liền mạch.
- Có núi, rừng, sông, hồ và cảnh quan tiên gia.
- Tất cả người chơi dùng chung một bản đồ.
- Không phân khu theo cảnh giới, không khóa khu vực.
- Nhân vật được tự do khám phá trong biên giới bản đồ.

**CONFIRMED.** Môi trường chủ yếu phục vụ cảnh quan và chuyển động; không thiết kế tương tác địa hình phức tạp, thu thập tài nguyên hoặc bí mật môi trường.

**CONFIRMED — PO 2026-11-29 (chiều):** tạm dùng **ảnh nền gốc** `Assets/World Map/world_map_hires.png` cho bản chạy thử (thay bản vẽ vector). Vùng cấm đi vào (xác định từ ảnh bằng `tools/build_walkgrid.py`): ao hồ, nhà chòi/cổng/lầu, đài phun nước, vách đá, thác và cầu bắc qua vực, lan can. Nhân vật chỉ đi trên nền đá lát. Kích thước nhân vật theo **phối cảnh**: xa (phía trên) nhỏ hơn, gần (phía dưới) lớn hơn, nhỏ vừa tỉ lệ với kiến trúc.

### 2.3 Nhân vật

**CONFIRMED.**
- Mỗi TikTok User ID có một nhân vật riêng, lưu bền vững.
- Nhân vật có ngoại hình nền cố định; Cảnh Giới làm thay đổi kích thước và hiệu ứng.
- Trang phục tự động nâng cấp khi đột phá mỗi Đại Cảnh.
- Tên nhân vật lấy từ TikTok display name và cập nhật ngay khi tên hiển thị thay đổi.
- TikTok User ID là định danh duy nhất; display name có thể trùng.
**Hào quang Top 1 (CONFIRMED — PO 2026-11-29 chiều tối):** bỏ mão/vương miện và hào quang cố định trên đầu mọi nhân vật Top 10; **chỉ người đứng Top 1** có vầng hào quang sau đầu như Phật (vòng sáng vàng, tia xoay chậm), mất khi không còn Top 1.

**Tiên khí (CONFIRMED — PO 2026-11-29 chiều, thể hiện):** mọi nhân vật có vòng linh khí dưới chân và linh quang bay quanh người; cảnh giới càng cao càng nhiều linh quang, vòng khí sáng và rộng hơn. Từ **Kim Đan trở lên** nhân vật đứng **lơ lửng trên mặt đất**, càng cao càng cao hơn mặt đất. Ngồi tu luyện thì linh khí màu xanh ngọc. Thế giới có linh quang trôi lên, cánh hoa đào rơi và sương mỏng trên vực để tạo không khí tiên cảnh.
- Người chơi lần đầu xuất hiện có diện mạo bình thường, tên và cảnh giới; không có cinematic hoặc hiệu ứng chào sân đặc biệt.

### 2.4 Di chuyển và va chạm

**CONFIRMED.**
- Nhân vật di chuyển tự do, liên tục và phân bố tự nhiên trên toàn bản đồ.
- Không tập trung tất cả nhân vật vào một điểm.
- Nhân vật tránh nhau, không xuyên/chồng lấn.
- Khi đến biên bản đồ, tự quay đầu và tiếp tục khám phá.
- Cảnh giới Đại Cảnh cao hơn làm tăng tốc độ di chuyển.
- Mỗi lần tăng Tiểu Cảnh làm tăng tốc độ di chuyển.
- Cảnh giới cao hơn làm nhân vật lớn hơn; mỗi lần tăng Tiểu Cảnh cũng tăng kích thước.

---

## 3. Danh tính, trạng thái và lưu trữ người chơi

### 3.1 Định danh và hồ sơ

**CONFIRMED.**
- Khóa người chơi là TikTok User ID, không phải display name.
- Display name được phép trùng và có thể thay đổi.
- Tên nhân vật phản ánh display name mới nhất.
- Hồ sơ công khai gồm: tên, Cảnh Giới, Tu Vi, HP hiện tại và số trận thắng PvP.
- Hồ sơ chỉ xem; không có nút tặng tim tăng sức mạnh hoặc gửi thách đấu từ trang hồ sơ.
- Người chơi được tìm kiếm bằng TikTok display name, kể cả khi không nằm trong Top 10.

### 3.2 Lưu trữ và lịch sử

**CONFIRMED.**
- Nhân vật và dữ liệu được lưu vĩnh viễn; không xóa do không hoạt động.
- Lịch sử PvP và Boss lưu theo TikTok User ID.
- Lịch sử PvP gồm đối thủ, kết quả và thay đổi Tu Vi.
- Lịch sử Boss gồm loại Boss, sát thương đóng góp và phần thưởng.
- Người chơi có thể hỏi lịch sử của chính mình trong LIVE bằng ngôn ngữ tự nhiên.
- AI chỉ truy xuất lịch sử riêng của người đang hỏi; không tiết lộ lịch sử chiến đấu/Tu Vi riêng của người khác. Bảng xếp hạng và hồ sơ công khai vẫn được xem.

### 3.3 Rời LIVE và quay lại

**CONFIRMED — Câu 50, 60.**
- Khi người chơi rời LIVE, toàn bộ hoạt động của nhân vật tạm dừng: hồi HP, Tu Vi theo thời gian và combat.
- Lưu trạng thái tại thời điểm rời LIVE.
- Người offline không phải mục tiêu PvP, không bị tấn công/drain và không được tính vào trung bình cảnh giới chọn Boss.
- Khi quay lại, khôi phục đúng nhân vật và trạng thái đã lưu.
- Nếu Boss đang diễn ra, người chơi có thể tham gia ngay; nếu quay lại PvP, chỉ được tham gia khi HP đầy.

**SUPERSEDED:** quy tắc cũ chuyển nhân vật offline sang BOT sở hữu và tiếp tục hoạt động; quy tắc filler BOT để duy trì tối thiểu 50 nhân vật. Không áp dụng trong gameplay hiện hành.

---

## 4. Tu Vi và Cảnh Giới

### 4.1 Nguồn Tu Vi

**INHERITED-CONFIRMED từ checkpoint 2026-11-26, nếu không bị điều chỉnh bởi luật mới:**
- Thời gian tham gia LIVE hợp lệ: 1 Tu Vi gốc mỗi giây (SUPERSEDED một phần bởi D-056: không còn hệ số Linh Căn).
- ~~Mỗi tim/like hợp lệ: 5 Tu Vi gốc × hệ số Linh Căn.~~ **SUPERSEDED (PO 29/11, D-056):** tim KHÔNG cộng Tu Vi; tim chỉ làm đòn đánh/skill mạnh hơn và ra skill nhanh hơn (mục 6.4, 11.1).
- Các nguồn khác đã được thiết kế: đan dược, Boss, Top 10 và sự kiện có định nghĩa cụ thể.
- Tu Vi tích lũy là tiến trình dài hạn.

**CONFIRMED — Câu 18.** Nguồn Tu Vi gồm thời gian xem LIVE, tim TikTok, PvP thắng (nhận 10% Tu Vi của đối thủ bị đánh bại) và phần thưởng Boss theo tỷ lệ sát thương.

**CONFIRMED — Câu 19.** Tu Vi vĩnh viễn tách biệt với buff chiến đấu tạm thời.

**OPEN.** Cần chuẩn hóa việc gọi là tim hay like trong event API và cách tránh cộng trùng khi TikTok phát nhiều loại sự kiện.

### 4.2 Linh Căn và bảng ngưỡng kế thừa

**SUPERSEDED (PO 29/11, D-056): bỏ hẳn Linh Căn.** Bảng dưới chỉ để lưu lịch sử, game không còn dùng. Màu áo nhân vật giờ chỉ để nhìn.

Các thông số sau là lịch sử:

| Linh Căn | Trọng số | Hệ số |
|---|---:|---:|
| Tạp Linh Căn | 35% | ×1 |
| Song Linh Căn | 25% | ×2 |
| Tam Linh Căn | 18% | ×3 |
| Thiên Linh Căn | 12% | ×4 |
| Dị Linh Căn | 6% | ×5 |
| Tiên Linh Căn | 3% | ×6 |
| Thánh Thể | 1% | ×10 |

Ngưỡng Tu Vi tích lũy cũ đã xác nhận:

| Đại Cảnh | Ngưỡng tích lũy |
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

**OPEN/TUNABLE:** cần phân bổ các ngưỡng này thành 4 Tiểu Cảnh mỗi Đại Cảnh mà không làm sai tổng ngưỡng tích lũy. Không tự đặt bảng số mới như quyết định PO.

### 4.3 Đột phá

**INHERITED-CONFIRMED.**
- Đột phá tự động khi đạt ngưỡng Tu Vi.
- Có thể vượt nhiều ngưỡng trong một lần cộng và đột phá liên tiếp.
- Không thất bại, không mất Tu Vi, không cooldown.
- Tu Vi dư được giữ lại.

**CONFIRMED — Câu 20–24, 65.**
- Mỗi Đại Cảnh có 4 Tiểu Cảnh: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn.
- Đột phá Tiểu Cảnh tự động khi đạt ngưỡng tương ứng.
- ~~Đột phá Đại Cảnh chỉ cần đạt ngưỡng Tu Vi.~~ **SUPERSEDED bởi D-046 (2.6).**
- Đột phá Đại Cảnh làm tăng HP tối đa và hồi đầy HP ngay lập tức (xảy ra khi độ kiếp xong).

**CONFIRMED — PO 2026-11-29 (D-046): độ kiếp xong mới lên Đại Cảnh.**
- **D-047: chỉ 2 Đại Cảnh cuối (Độ Kiếp và Tiên Cảnh) có Thiên Kiếp.** Các Đại Cảnh trước đó lên thẳng như cũ (vẫn có cột sáng và mưa hoa/sao). Khi Tu Vi chạm ngưỡng lên Đại Cảnh số 8 (Độ Kiếp) hoặc số 9 (Tiên Cảnh), nhân vật chưa lên ngay: Tu Vi dừng sát ngưỡng, nhân vật chuyển sang trạng thái độ Thiên Kiếp (đứng yên/ngồi tụ khí, không bị ghép PvP, không vào Boss hay sự kiện).
- Tu Vi kiếm thêm trong lúc chờ/độ kiếp được giữ lại, cộng sau khi độ kiếp xong (Tu Vi dư vẫn được giữ). Nếu phần dư vượt cả Đại Cảnh kế tiếp thì phải độ kiếp tiếp.
- Độ kiếp không thất bại, không mất Tu Vi. Chỉ chờ đến khi đứng ở trạng thái đi dạo (đang PvP/Boss/sự kiện thì đợi xong).
- [PROPOSED/TUNABLE] Thời gian độ kiếp = 6 giây + 0,7 giây × số thứ tự Đại Cảnh sắp lên (`KIEP` trong config.ts).
- Rời LIVE giữa kiếp: Tu Vi chờ được cộng luôn vào nhân vật.

### 4.4 Thuộc tính tăng trưởng

**CONFIRMED — Câu 25–26.**
- Sức mạnh tăng ở mỗi Tiểu Cảnh.
- Phòng thủ tăng ở mỗi Tiểu Cảnh.
- HP, Sức mạnh, kỹ năng là các nhóm thuộc tính chính theo Cảnh Giới/Tiểu Cảnh.

**TUNABLE:** đường cong tăng HP, Sức mạnh, Phòng thủ và tốc độ theo từng mốc. Cần mô phỏng cân bằng; không tự gắn số chưa được PO duyệt.

---

## 5. Hệ thống kỹ năng

**CONFIRMED — Câu 27–34, 28–32.**
- Mỗi Đại Cảnh mở khóa đúng một kỹ năng mới.
- Kỹ năng có 4 cấp tương ứng 4 Tiểu Cảnh: Sơ Kỳ cấp 1, Trung Kỳ cấp 2, Hậu Kỳ cấp 3, Viên Mãn cấp 4.
- Khi lên Đại Cảnh mới, kỹ năng cũ không còn là kỹ năng độc lập có thể chọn; chỉ số và hiệu ứng cũ được kế thừa/cộng vào kỹ năng mới.
- Kỹ năng mới giữ hiệu ứng riêng và mang dấu ấn hình ảnh của toàn bộ kỹ năng cũ.
- Khi tung kỹ năng, các hiệu ứng kế thừa xuất hiện đồng thời.
- **CONFIRMED — PO 2026-11-29 (D-048):** hiệu ứng chiêu đa dạng theo Đại Cảnh và bao quanh nhân vật (tụ khí quanh người ra chiêu, nổ quanh mục tiêu); không dùng tia thẳng lên trời, thứ chỉ dành cho đột phá. Cùng Đại Cảnh thì chiêu và hiệu ứng giống nhau.
- Tăng cấp kỹ năng theo Tiểu Cảnh chỉ tăng sát thương, không tăng hình ảnh hoặc tầm đánh.
- Kỹ năng chỉ đánh một mục tiêu: người chơi trong PvP hoặc Boss trong trận Boss.
- Kỹ năng có thể tung từ mọi khoảng cách; không cần áp sát.

**OPEN/TUNABLE:**
- Danh sách tên, hình ảnh và hệ số từng kỹ năng theo 10 Đại Cảnh.
- Hệ số sát thương kỹ năng theo cấp.
- Thời gian tung kỹ năng và cách áp dụng chính xác công thức tim trong 5 giây.

**Công thức thời gian tung do PO cung cấp (giữ nguyên, cần kiểm thử):**
`5 - (100% + tổng lượng tim thả trong 5 giây trước đó × 1%) = số giây ra skill`

Công thức trên cần được chuẩn hóa đơn vị và giới hạn kết quả trong mô phỏng trước khi triển khai. Không tự sửa công thức gốc.

---

## 6. PvP tự động

### 6.1 Vòng lặp PvP

**CONFIRMED.**
1. Nhân vật AI tự tìm đối thủ hợp lệ.
2. Chỉ bắt đầu PvP khi HP của nhân vật đầy.
3. Chọn ngẫu nhiên một đối thủ hợp lệ. **CONFIRMED — PO 2026-11-29 (chiều, thay luật ±1 Tiểu Cảnh):** đối thủ hợp lệ là người HP đầy, đang đi dạo (chưa trong trận/Boss/hồi phục) và **cùng một Đại Cảnh** với mình (ví dụ Trúc Cơ Sơ Kỳ có thể gặp Trúc Cơ Viên Mãn nhưng không gặp Kim Đan). Không ai đánh người thấp hơn hoặc cao hơn cả một Đại Cảnh. Không giới hạn khoảng cách; không có đối thủ hợp lệ thì tiếp tục đi dạo. **SUPERSEDED:** “±1 Tiểu Cảnh” (cùng ngày) và “mọi người đều hợp lệ”.
4. Khi tìm được đối thủ, di chuyển trực tiếp đến đối thủ rồi bắt đầu chiến đấu.
5. Chiến đấu tại vị trí hiện tại; không teleport đến đấu trường hoặc tự căn chỉnh vị trí.
6. PvP 1v1; không có nhiều người cùng tấn công một nhân vật trong cùng trận.
7. Không bỏ chạy; trận đấu tiếp tục đến khi một bên HP = 0.
8. Sau trận, vòng lặp tự tiếp tục theo trạng thái HP và vị trí.

### 6.2 Kết quả PvP và Tu Vi

**CONFIRMED.**
- Người thắng nhận 10% Tu Vi của đối thủ bị đánh bại.
- Người thua mất 5% Tu Vi, nhưng không thấp hơn mốc sàn Tu Vi của Tiểu Cảnh hiện tại.
- Không có hình phạt nào khác khi thua PvP.
- Người thắng không tự hồi đầy HP; giữ HP còn lại và hồi tự nhiên.
- Người thắng tiếp tục di chuyển/khám phá, chỉ quay lại tìm PvP khi HP đầy.
- Người thua HP = 0 **dịch chuyển về Khu Tu Luyện** để hồi phục (xem 6.5). **SUPERSEDED:** “trở về điểm xuất phát”.
- Khi hồi phục đạt 100% HP tại Khu Tu Luyện, nhân vật đi ra và tiếp tục khám phá, tìm đối thủ.
- Sau mỗi trận (thắng hoặc thua) và sau mỗi lần hồi phục, nhân vật đi dạo một lúc trước khi bị ghép trận tiếp: **TUNABLE** `DUEL.cooldown` = 4 giây (lệch ngẫu nhiên 0,6–1,8 lần) để bản đồ bớt đông. **SUPERSEDED:** “có thể tái đấu ngay, không cooldown”.
- Kết quả hiển thị người thắng, người thua và Tu Vi tăng/giảm, kèm **thông báo trên bảng tin: “A đã thắng B trong trận đấu pháp (+N Tu Vi)”** (**CONFIRMED — PO 2026-11-29 chiều**, xem 10.4).

**SUPERSEDED:** quy tắc cũ “Tu Vi tích lũy không bao giờ giảm” được điều chỉnh bởi mức phạt PvP 5%; các nguồn Tu Vi khác không tự làm giảm Tu Vi.

### 6.5 Khu Tu Luyện và phân tán trên bản đồ

**CONFIRMED — PO 2026-11-29.**
- Bản đồ có một **Khu Tu Luyện** đặt ở rìa bản đồ, tại **sân bậc thang phía dưới bên trái** (**CONFIRMED — PO 2026-11-29 chiều**; **SUPERSEDED:** vị trí đáy bên phải), tách khỏi khu trung tâm; khu trung tâm là nơi diễn ra PvP và đánh Boss. **CONFIRMED — PO 2026-11-29 tối:** tâm Khu Tu Luyện đặt đúng tâm bệ tròn ở sân bậc thang đó (tọa độ khoảng 600, 1017 trên bản đồ 1920×1080); Boss xuất hiện đúng tâm vòng tròn đồng tâm giữa bản đồ (khoảng 1073, 505).
- Người chơi mới (bình luận lần đầu để vào game) xuất hiện tại Khu Tu Luyện với **HP = 0** và ngồi luyện công hồi phục; HP đầy mới đi ra khám phá và tìm PvP. **CONFIRMED — PO 2026-11-29 (chiều).** **SUPERSEDED:** “ngồi vài giây rồi đi ra”. Người quay lại LIVE giữ nguyên HP đã lưu.
- Bản chạy thử luôn có nhân vật **WilliamPham** (PO) đại diện người chơi mới vừa vào game.
- Người HP = 0 (thua PvP hoặc bị Boss đánh gục) dịch chuyển về Khu Tu Luyện, ngồi luyện công để HP tăng dần (nhanh hơn hồi thường: **TUNABLE** ×1,5), chỉ khi HP đầy mới đi ra.
- Người đang ngồi tu luyện không hiện tên/cảnh giới để bản đồ bớt rối; chỉ hiện thanh HP đang tăng khi số người hồi phục ít.
- Nhân vật đi dạo phân tán đều trên bản đồ: chọn nơi vắng người và tránh khu đang có trận PvP (**TUNABLE** bán kính 260px) để không che trận đang diễn ra.
- Nhân vật không đi lên cây, ao nước hay công trình; vẫn đi được dưới bóng tán lá, chỉ bị chặn ở thân cây.

### 6.3 Công thức chiến đấu đã xác nhận

**CONFIRMED — Câu 8–10.**
- Skill Combat Power = HP × Sức mạnh × hệ số kỹ năng.
- Defense = HP × Sức mạnh × 10.
- Damage = Skill Combat Power − Defense của đối thủ.
- Sát thương chí mạng phụ thuộc Đại Cảnh.
- Không có né, trượt hoặc né bằng di chuyển; kỹ năng đã tung luôn trúng.

**OPEN:** sát thương tối thiểu, giới hạn âm/0, quy tắc HP hiện tại hay HP tối đa được dùng trong Skill Combat Power, cách tính hệ số kỹ năng và thứ tự áp dụng chí mạng. Các trường hợp này phải được giải quyết bằng mô phỏng và test trước khi khóa số.

### 6.4 Tim trong PvP

**CONFIRMED.**
- Tim tăng sức mạnh đòn đánh/kỹ năng và tốc độ tung kỹ năng.
- Buff tim là tạm thời, không thay đổi Tu Vi vĩnh viễn.
- Hiệu ứng tăng sức mạnh phải nhìn thấy được qua hào quang/tốc độ/hiệu ứng kỹ năng.
- Không cộng dồn buff chiến đấu vào chỉ số Tu Vi vĩnh viễn.

---

## 7. Boss cộng đồng

### 7.1 Xuất hiện và trạng thái

**CONFIRMED — Câu 35–43.**
- Boss xuất hiện ngẫu nhiên, mục tiêu tần suất trung bình khoảng 10 phút; không có giờ cố định hoặc ngưỡng tim cố định.
- Mỗi thời điểm chỉ có một Boss.
- Khi Boss xuất hiện, toàn bộ PvP tạm dừng; nhân vật chuyển sang ưu tiên Boss.
- Boss HP = tổng HP hiện tại của những người chơi đang online tại thời điểm Boss xuất hiện.
- Người tham gia mới sau khi Boss xuất hiện không làm tăng HP Boss.
- Loại Boss được chọn theo cảnh giới Đại Cảnh trung bình của người chơi online; tính lại cho Boss tiếp theo. Loại trừ người offline và người đang HP = 0.
- Boss có HP, sát thương, sức mạnh và quỹ thưởng cố định theo loại. Boss cấp cao hơn khó hơn và có phần thưởng cao hơn.
- Boss không tăng sức mạnh hoặc HP trong trận.
- Nếu không có ai tấn công trong 10 phút kể từ lúc xuất hiện, Boss biến mất.
- Khi đã có người tấn công, Boss tồn tại đến khi bị hạ; không giới hạn thời gian.

### 7.2 Tham gia và vị trí

**CONFIRMED — Câu 137–140.**
- Khi Boss xuất hiện, mọi nhân vật di chuyển trực tiếp đến Boss; không teleport.
- Nhân vật bố trí thành vòng tròn quanh Boss.
- Nếu đông người, bán kính vòng tròn tự mở rộng để chứa tất cả; không giới hạn người tham gia.
- Boss chết thì nhân vật tản ra từ vị trí hiện tại và tiếp tục khám phá.

### 7.3 Sát thương và thưởng

**CONFIRMED.**
- Hệ số sát thương liên quan đến Boss chỉ phụ thuộc Đại Cảnh của người chơi; Tiểu Cảnh không ảnh hưởng.
- PO đồng thời nêu “Boss damage stat × multiplier theo Đại Cảnh” và “Đại Cảnh cao hơn gây nhiều Boss damage hơn”. Hướng tác động (Boss gây nhiều sát thương hơn lên người ở Đại Cảnh cao, hay người chơi gây nhiều sát thương hơn lên Boss) còn cần xác nhận bằng test diễn giải; không tự khóa một cách hiểu.
- Thưởng Tu Vi phân phối theo tỷ lệ sát thương đóng góp.
- Người chơi HP = 0 vẫn có thể nhận thưởng theo phần đóng góp đã có.
- Người tham gia mới bắt đầu ghi nhận đóng góp từ thời điểm tham gia.
- Sau khi Boss bị hạ, phần thưởng được phân phối ngay.
- Tim trong Boss tăng sát thương Boss và tốc độ tung kỹ năng cho toàn bộ người chơi theo tổng tim LIVE; không tăng hồi HP trong trận Boss.
- Người HP = 0 phải hồi phục trước; không thể tấn công và không nhận sát thương Boss trong thời gian hồi.
- Tu Vi theo thời gian và tim vẫn tiếp tục được ghi nhận trong thời gian Boss nếu người chơi còn LIVE hợp lệ.
- Sau Boss, quay lại vòng lặp PvP/tu luyện; HP chưa đầy tiếp tục hồi tự nhiên.

### 7.3b Boss đánh trả

**CONFIRMED — PO 2026-11-29 (chiều).**
- Boss luôn đánh trả người chơi; người HP = 0 (đang hồi phục) không bị đánh.
- Boss cấp càng cao thì sát thương càng **rộng**, tác động nhiều người cùng một lúc. Boss thấp chỉ đánh 1 người.
- Khi chọn người bị đánh, Boss chọn người **gây sát thương cao nhất lên Boss** trước, rồi theo thứ tự giảm dần.
- **PROPOSED/TUNABLE (AI đặt để mô phỏng, chờ PO duyệt số):** số người bị đánh mỗi đợt = 1 + làm tròn(loại Boss × 1,5), tức Boss Luyện Khí 1 người, Boss Tiên Cảnh 15 người; mỗi 2,5 giây một đợt; mỗi đòn trừ 35% HP tối đa của người bị đánh. Mô phỏng 40 người cho thấy một số người gục về Khu Tu Luyện trong một trận Boss.
- Boss đánh có hoạt ảnh tấn công (cầu tối bay tới mục tiêu), người bị trúng nháy đỏ và hiện số **−123**.

### 7.4 Giao diện và trình diễn Boss

**CONFIRMED.**
- UI chiến đấu Boss chỉ có tên Boss và thanh HP.
- Khi nhân vật đánh Boss, số sát thương nổi trên Boss (dạng **−123**).
- Nhiều người đánh cùng lúc: các số sát thương hiển thị đồng thời.
- Boss đánh người chơi: hiện số sát thương trên từng người bị trúng và giảm thanh HP.
- Boss đánh nhiều người cùng lúc: hiển thị sát thương đồng thời trên tất cả người bị đánh.
- Boss xuất hiện có cinematic, hiệu ứng môi trường và tên Boss. **CONFIRMED — PO 2026-11-29 (chiều):** hiện **Đại Cảnh của Boss ngay cạnh tên** (ví dụ “Huyền Quy Thần · Hóa Thần”). **SUPERSEDED:** “không hiện cấp Boss trong tên”.
- Trong cinematic xuất hiện, camera chuyển đến Boss rồi trở lại góc rộng.
- Boss chết có cinematic riêng, camera chuyển đến Boss, hiệu ứng chết lớn và thông báo thưởng theo đóng góp.

**SUPERSEDED:** hệ thống Boss L1–L7 với trọng số spawn, despawn 5 phút, bảng drop và công thức thưởng cũ trong checkpoint 2026-11-26. Không dùng làm luật Boss hiện hành.

---

## 8. Bảng xếp hạng, hồ sơ và danh hiệu

### 8.1 Top 10

**CONFIRMED — Câu 51–53, 154–162.**
- Bảng Top 10 luôn hiển thị trên LIVE, đặt ở góc trên bên phải.
- Bảng cập nhật thời gian thực.
- Thứ hạng tổng hợp ba nhóm tiêu chí có trọng số ngang nhau: Tu Vi, Cảnh Giới và số trận thắng PvP.
- Top 10 có hiệu ứng nhận diện riêng theo thứ hạng.
- Top 1: viền vàng, biểu tượng vương miện và phát sáng vàng.
- Top 2–10: mỗi thứ hạng có màu sắc riêng.
- Khi thay đổi thứ hạng, tên nhân vật di chuyển mượt đến vị trí mới.
- Khi rời Top 10, hiệu ứng thứ hạng bị gỡ ngay lập tức.
- Khi trở lại Top 10, nhận hiệu ứng theo thứ hạng mới.

**OPEN/TUNABLE:** công thức chuẩn hóa ba tiêu chí, xử lý hòa, và cách cập nhật điểm realtime. AI đề xuất chuẩn hóa mỗi tiêu chí về thang 0–1 theo tập người chơi đủ điều kiện, sau đó lấy trung bình đều; phải mô phỏng và công bố rõ trước khi khóa.

### 8.2 Hồ sơ và tìm kiếm

**CONFIRMED.**
- Có thể tìm người chơi bằng display name.
- Hồ sơ hiển thị tên, Cảnh Giới, Tu Vi, HP và số trận thắng PvP.
- Hồ sơ chỉ xem, không kích hoạt tương tác tăng sức mạnh hoặc thách đấu.

### 8.3 Danh hiệu Cảnh Giới cao nhất

**CONFIRMED — Câu 111–119.**
- Người chơi đang ở Đại Cảnh cao nhất hiện có trên LIVE nhận hào quang, biểu tượng và danh hiệu đặc biệt.
- Tất cả người chơi cùng đạt Đại Cảnh cao nhất đều nhận.
- Khi có người đạt Đại Cảnh cao hơn, người ở cảnh giới cũ vẫn giữ danh hiệu lịch sử; hiệu ứng vinh danh cấp cao nhất chuyển sang người ở cảnh giới mới.
- Danh hiệu lịch sử hiển thị cạnh tên và được lưu vĩnh viễn trong hồ sơ.
- Nhiều danh hiệu hiển thị cùng một hàng; không ẩn, không xoay vòng, không xuống hàng hoặc cuộn.
- Khi quá nhiều danh hiệu, tự thu nhỏ để vừa hàng.
- Danh hiệu cảnh giới cao nhất hiện tại lớn nhất; danh hiệu lịch sử nhỏ hơn.
- Người chơi không tự tùy chỉnh danh hiệu; hệ thống tự hiển thị và sắp xếp.

---

## 9. Thế giới đồng thời và hiệu năng

**CONFIRMED — Câu 122–144.**
- Tất cả nhân vật hoạt động đồng thời trong cùng một thế giới.
- Khi đông người, chỉ giới hạn số nhân vật được render trên màn hình; gameplay nền của mọi người vẫn tiếp tục đầy đủ.
- Ưu tiên render nhân vật đang PvP hoặc đánh Boss.
- Tất cả trận PvP được hiển thị đồng thời trong giới hạn hiệu năng; tối ưu FPS.
- Camera giữ góc rộng toàn cảnh; không zoom, không chia màn hình, không tự động bám theo nhân vật.
- Ngoại lệ cinematic đã xác nhận: lúc Boss xuất hiện/chết và PvP kết thúc, camera chuyển focus theo quy tắc sự kiện rồi trở lại góc rộng.
- Hệ thống render có thể giảm chi tiết/ẩn nhân vật ít quan trọng, nhưng không được dừng mô phỏng gameplay nền.

**PROPOSED kỹ thuật:** tách mô phỏng gameplay server-side khỏi render client-side; dùng LOD/culling/instancing và cập nhật theo mức ưu tiên. Các biện pháp này là đề xuất kỹ thuật, không thay đổi luật game.

---

## 10. Giao diện TikTok LIVE

### 10.1 Nguyên tắc

**CONFIRMED — Câu 153–167, cập nhật định dạng hiển thị:** Cảnh game 2.5D chiếm gần toàn bộ màn hình; HUD tối giản và chỉ hiển thị các thành phần cần thiết. Không dùng UI dày đặc che gameplay.

### 10.2 Bố cục đã chốt

| Vị trí | Thành phần |
|---|---|
| Góc trên trái | Số người xem LIVE và tổng lượt tim |
| Góc trên phải | Bảng Top 10 cố định |
| Cạnh trái | Tim bay nhẹ |
| Phía dưới | Bình luận nổi, chạy lần lượt từ dưới lên |
| Giữa màn hình | Thông báo sự kiện; tự biến mất sau 3 giây |

- **CONFIRMED — PO 2026-11-29 (chiều):** Top 10 hiển thị dạng **chữ chạy ngang sát mép trên màn hình**, chạy chậm, để dành toàn bộ không gian còn lại cho game. **SUPERSEDED:** bảng cố định góc trên phải.
- Top 10 hiển thị thứ hạng, tên nhân vật, Cảnh Giới, Tu Vi và số trận thắng PvP.
- Bình luận TikTok hiển thị nổi trực tiếp trên cảnh game 2.5D, từ phía dưới chạy lần lượt lên.
- Thời gian tồn tại bình luận, tốc độ, giới hạn đồng thời và kiểu chữ: **PROPOSED/TUNABLE**, AI tự chọn để bảo đảm dễ đọc và không che nhân vật.
- Thông báo sự kiện quan trọng xuất hiện giữa màn hình và tự biến mất sau 3 giây.
- Sự kiện UI phải không che khuất thông tin Boss, thanh HP và các trận đang diễn ra.

### 10.2b Camera và số nổi

**CONFIRMED — PO 2026-11-29 (chiều).**
- Vì là game LIVE TikTok (một luồng hình chung), **không có nút chọn camera**; camera hoàn toàn tự động, kiểu điện ảnh.
- Mặc định **toàn cảnh** cả bản đồ. Chỉ chuyển **trung cảnh** khi có sự kiện nổi bật: Boss, một trận PvP, người mới vào/bình luận “cam”; sau đó lùi lại toàn cảnh. Không dùng cận cảnh.
- Camera lia chậm và êm (không rung màn hình). Mục tiêu chính phải nằm gọn trong khung hình: Boss thì lấy cả Boss và vòng người đánh; PvP thì lấy cả hai người.
- **CONFIRMED — PO 2026-11-29 (chiều):** màn ngang: toàn cảnh thấy trọn bản đồ. Màn dọc (điện thoại): **hình bản đồ phủ kín cả màn hình** (cao vừa khít, cắt hai bên), không có khoảng trống hay bảng che; camera lia ngang theo hành động (**CONFIRMED — PO 2026-11-29 chiều tối, “full hình”**). **SUPERSEDED:** bản chỉ thấy 45% bề ngang kèm nền mây. Trung cảnh zoom vào sự kiện. **SUPERSEDED:** bản “thấy trọn bản đồ cả màn dọc kèm bảng tin phía dưới” (che game, PO không chấp nhận).
- Người xem vào bằng bình luận nên không có camera riêng từng người.
- Số nổi: **trừ máu = “−123” đỏ**; **cộng Tu Vi = “+123 Tu Vi” xanh lá**; **trừ Tu Vi = “−123 Tu Vi” tím**.

### 10.4 Hệ thống thông báo và động viên người chơi

**CONFIRMED — PO 2026-11-29 (chiều):** cần cơ chế thông báo giúp động viên người chơi (ví dụ “đã tiêu diệt được Boss”). **PROPOSED — AI nghiên cứu, chờ PO duyệt:**

Nguyên tắc (người xem LIVE ở lại khi thấy mình và cộng đồng được ghi nhận, và có việc để cổ vũ tiếp):
- **Ghi nhận cá nhân bằng tên:** tên người chơi xuất hiện trong bảng tin khi họ gia nhập, thắng, đột phá, lọt Top 10, gây sát thương cao nhất lên Boss.
- **Mốc tiến bộ:** thắng đấu pháp mốc 3, 5, 10, 20, 50 trận; đột phá Đại Cảnh; lọt Top 10.
- **Thành tựu tập thể:** “Tu Tiên Giới đã hạ Boss” (tất cả cùng vui), kèm người gây sát thương cao nhất.
- **Thất bại không bị nêu tên như bị bêu:** chỉ thông báo người thắng và đối thủ trong khung trung tính (“A thắng B”); thua Boss/bị gục chỉ hiện số nổi, không đưa lên bảng tin.
- **Chào mừng người mới:** “X vừa gia nhập Tu Tiên Giới. Chào mừng tân tu sĩ!”.

**CONFIRMED — PO 2026-11-29 (chiều tối):** **game là chính, không được có bảng hay khung che cảnh game.** Trên TikTok LIVE, nửa dưới màn hình còn là khung chat của người xem. Vì vậy:
- **Người vào game** hiện trong **khung chat của LIVE** (họ vào bằng bình luận); game không tự lập bảng riêng cho việc này.
- **Ai thắng ai** (và các tin khác bên dưới) chạy chữ trên **dòng thông báo ngay dưới Top 10**. **SUPERSEDED:** bảng tin cố định dưới/bên cạnh bản đồ.

Kênh hiển thị:
1. **Dòng thông báo chạy chữ dưới Top 10:** “A đã thắng B trong trận đấu pháp (+N Tu Vi)”, đột phá Đại Cảnh, mốc thắng, lọt Top 10, Boss giáng thế/hạ Boss. Tin còn hiệu lực 60 giây rồi bỏ.
2. **Banner giữa màn hình** chỉ cho tin lớn: Boss giáng thế, hạ Boss, sự kiện thế giới (mục 20). Tối đa một banner mỗi vài giây, không chồng nhau.
3. **Số nổi trên đầu nhân vật** (10.2b) và hiệu ứng đột phá.
4. **Top 10 chữ chạy** (10.2).
5. Âm thanh gắn với tin lớn (xem 10.3/13, làm sau).
6. Phase 3 (TikTok thật): cảm ơn đúng tên người tặng tim/quà bằng banner; tim cộng dồn của cả LIVE kích hoạt mốc chung (ví dụ mưa linh khí) — **OPEN**.

Giới hạn chống spam: gộp tin cùng loại trong cùng một giây; khi quá đông chỉ giữ tin có giá trị cao (Boss > đột phá Đại Cảnh > mốc thắng > Top 10 > thắng thường > gia nhập).

### 10.3 Âm thanh

**CONFIRMED — Câu 152.**
- Nhạc nền chủ đề tu tiên.
- Âm thanh môi trường.
- Âm thanh kỹ năng và chiến đấu.
- Âm thanh riêng cho đột phá, hồi sinh và Boss.

---

## 11. Tương tác TikTok LIVE

### 11.1 Tim

**CONFIRMED.**
- Tim cộng Tu Vi theo quy tắc nguồn Tu Vi đã xác nhận.
- Tim tăng sức mạnh tấn công/kỹ năng và tốc độ tung kỹ năng trong combat.
- Trong Boss, tổng tim LIVE tăng sát thương Boss và tốc độ tung kỹ năng cho tất cả người chơi.
- Hiệu ứng tim bay nhẹ ở cạnh trái màn hình.

### 11.2 Bình luận

**CONFIRMED.**
- Bình luận hiển thị nổi trực tiếp trên cảnh game 2.5D, xuất hiện phía dưới và chạy lần lượt từ dưới lên.
- Người xem có thể hỏi AI về lịch sử của chính mình bằng ngôn ngữ tự nhiên.
- Nội dung bình luận không được phép làm lộ lịch sử riêng của người khác.

**OPEN:** danh sách command/gameplay actions qua comment, rate limit, moderation và quy tắc chống spam/farm.

### 11.3 Quà tặng

**INHERITED-CONFIRMED một phần từ checkpoint cũ:**
- Quà gửi cho người đã có nhân vật có thể tác động đến nhân vật đó.
- Quà từ người gửi không LIVE có thể đi vào kho chung và chia cho người online theo luật cũ nếu PO không thay đổi.

**OPEN:** mapping quà TikTok thực tế, bảng quy đổi, quà đặc biệt và phần thưởng; phải lấy dữ liệu từ catalog thực, không tự bịa giá trị.

---

## 12. Lịch sử và quyền riêng tư

**CONFIRMED.**
- Lịch sử PvP/Boss được lưu theo TikTok User ID.
- Người chơi chỉ được truy xuất lịch sử riêng của mình qua AI.
- Thông tin công khai gồm bảng Top 10 và hồ sơ công khai.
- Không công khai Tu Vi hoặc lịch sử combat riêng của người khác ngoài phần đã được phép hiển thị công khai.
- AI trả lời dựa trên dữ liệu đã ghi nhận; không tự bịa kết quả hoặc phần thưởng.

---

## 13. Âm thanh, hiệu ứng và trình diễn

**CONFIRMED.**
- Combat hit thông thường: chỉ số sát thương và thanh HP giảm; không thêm hit-flash, rung camera hoặc animation trúng đòn.
- Critical: nhãn CRITICAL, sát thương nổi bật, hiệu ứng kỹ năng bùng nổ, hiệu ứng điện ảnh/camera shake/ánh sáng đặc trưng theo Đại Cảnh.
- PvP thắng: cinematic riêng theo Đại Cảnh của người thắng, camera chuyển đến người thắng, công bố người thắng/thua và thay đổi Tu Vi, rồi trở lại góc rộng.
- HP = 0: animation tử vong riêng theo Đại Cảnh; sau đó hồi phục.
- Hồi sinh: cinematic riêng theo Đại Cảnh, năng lượng/hào quang; khi HP 100% hoàn tất hồi sinh.
- Đột phá Tiểu Cảnh: vòng năng lượng, hào quang, hiệu ứng theo Đại Cảnh và thông báo LIVE.
- Thiên Kiếp (D-046, D-047: chỉ khi lên Độ Kiếp và Tiên Cảnh): độ kiếp trước khi lên Đại Cảnh. Mây đen trên đầu, vòng khí dưới chân, sét đánh liên tục (4 + Đại Cảnh sắp lên tia, tia cuối cực mạnh); một người tại một thời điểm được toàn màn hình (trời tối, mây đen, mưa, chớp, rung, camera quay về người đó). Mọi đột phá (cả Đại Cảnh lẫn Tiểu Cảnh) có tia sáng bắn thẳng lên trời vượt khỏi màn hình; đột phá Đại Cảnh thành công thì mưa hoa rơi (Đại Cảnh 1-6) hoặc mưa sao rơi + ánh sáng (Đại Cảnh 7-10) khắp màn hình.
- Đột phá Đại Cảnh: cinematic riêng cho từng Đại Cảnh, thay đổi hào quang/năng lượng/môi trường; khác biệt rõ với Tiểu Cảnh.
- Nếu nhiều người đột phá cùng lúc, tất cả hiệu ứng hiển thị đồng thời; camera vẫn góc rộng, không zoom/chuyển cảnh/chia màn hình.

---

## 14. Vòng lặp gameplay end-to-end

1. Người xem vào TikTok LIVE.
2. Hệ thống xác định TikTok User ID, tạo hoặc khôi phục nhân vật.
3. Nhân vật xuất hiện bình thường với tên và Cảnh Giới.
4. Nhân vật tự khám phá đại lục; Tu Vi tăng theo các nguồn hợp lệ.
5. Nếu HP đầy và có đối thủ hợp lệ, AI tìm đối thủ ngẫu nhiên, di chuyển tới và bắt đầu PvP.
6. Nếu không có đối thủ, tiếp tục khám phá và tu luyện.
7. PvP kết thúc khi một bên HP = 0; áp dụng thưởng/phạt Tu Vi; nhân vật tiếp tục vòng lặp theo HP và vị trí.
8. Boss xuất hiện; PvP tạm dừng; nhân vật di chuyển đến Boss và xếp vòng tròn.
9. Tất cả người chơi đủ điều kiện tham gia đánh Boss; ghi nhận sát thương và thưởng.
10. Boss bị hạ; phân phối thưởng; nhân vật tản ra và quay lại khám phá/PvP.
11. Top 10 và các danh hiệu cập nhật realtime.
12. Người chơi rời LIVE: dừng hoạt động, lưu trạng thái. Quay lại: khôi phục chính xác.

---

## 15. Kiến trúc logic và nguyên tắc triển khai

### 15.1 Ranh giới hệ thống

- **Identity/Profile:** ánh xạ TikTok User ID ↔ hồ sơ ↔ nhân vật.
- **Progression:** Tu Vi, Đại Cảnh, Tiểu Cảnh, HP, Sức mạnh, Phòng thủ, kỹ năng.
- **World Simulation:** di chuyển, biên bản đồ, tránh va chạm, trạng thái khám phá.
- **PvP Simulation:** ghép cặp, chiến đấu 1v1, tính sát thương, kết quả, Tu Vi.
- **Boss Simulation:** spawn, tham gia, đóng góp, tấn công, kết thúc, phân thưởng.
- **LIVE Event Ingestion:** tim, comment, gifts, join/leave.
- **Leaderboard/Profile/History:** xếp hạng, hồ sơ, truy xuất lịch sử.
- **Presentation/Audio:** render, HUD, camera event, animation, âm thanh.
- **Persistence/Audit:** lưu trạng thái và ledger sự kiện để chống cộng trùng.

### 15.2 Nguyên tắc kỹ thuật

**PROPOSED.**
- Gameplay có một nguồn sự thật authoritative; client chỉ render và gửi tương tác.
- Mỗi sự kiện kinh tế/tu luyện/combat có event ID duy nhất để chống xử lý trùng.
- Tách tick mô phỏng khỏi tốc độ render.
- Khi đông người, giảm render trước; không giảm tính đúng đắn của mô phỏng.
- Lưu trạng thái theo checkpoint sự kiện quan trọng và khi rời LIVE.
- Các thông số cân bằng phải nằm trong cấu hình, không hard-code rải rác.

### 15.3 Giới hạn vận hành

**INHERITED-CONFIRMED.**
- Không phát sinh chi phí mới nếu chưa được PO duyệt.
- Chưa kết nối TikTok LIVE thật nếu chưa được PO cho phép.
- Local Simulation Mode được dùng để phát triển và kiểm thử.
- Không bật automation thực tế trước khi kiểm thử tích hợp và safety gates hoàn tất.
- Đội AI chỉ gồm ChatGPT và Claude. GitHub là hạ tầng quản lý mã nguồn/tài liệu, không phải AI tham gia.

---

## 16. Phạm vi phát triển đề xuất

### Phase 0 — GDD và kiểm chứng quy tắc
- Đồng bộ quyết định mới vào GDD, flow và system specs.
- Viết test cases cho các luật PvP, Boss, Tu Vi, offline/reconnect, leaderboard.
- Mô phỏng công thức combat và tiến trình để phát hiện runaway/one-shot.

### Phase 1 — Vertical Slice
- Một lát cắt đại lục 2.5D đại diện, có mặt phẳng gameplay và các lớp cảnh quan tạo chiều sâu.
- Nhân vật 2.5D di chuyển tự do trên mặt phẳng gameplay 2D; có biên bản đồ và tránh va chạm.
- Tu Vi, Cảnh Giới, HP, hồi phục và đột phá.
- PvP tự động 1v1 với một kỹ năng mẫu.
- Một Boss cộng đồng với cơ chế tham gia và thưởng theo sát thương.
- HUD cơ bản, Top 10 giả lập và thông báo.

### Phase 2 — Gameplay hoàn chỉnh
- Bộ kỹ năng theo Đại Cảnh.
- Toàn bộ Boss theo cấp/cảnh giới.
- Danh hiệu, lịch sử, hồ sơ, tìm kiếm.
- Tối ưu đông người, render ưu tiên, âm thanh và cinematic.

### Phase 3 — TikTok LIVE integration
- Chỉ triển khai khi có phê duyệt connector và điều kiện an toàn.
- Mapping comment/tim/gift, chống spam, reconnect, kiểm thử trên môi trường phù hợp.

---

## 17. Danh sách vấn đề còn cần AI hoàn thiện (không phải câu hỏi PO ngay)

| ID | Nội dung | Trạng thái | Hướng xử lý |
|---|---|---|---|
| OPEN-01 | Chuẩn hóa công thức thời gian tung kỹ năng từ tim 5 giây | ĐÃ CHUẨN HÓA (D-059) | 0 tim = 4s, mỗi tim −0,01s, sàn 1,5s (TUNABLE), có test biên |
| OPEN-02 | Sát thương tối thiểu khi Damage ≤ 0 | OPEN | Mô phỏng; đề xuất floor dương có thể cấu hình |
| OPEN-03 | HP hiện tại hay HP tối đa dùng trong Skill Combat Power | OPEN | So sánh hai mô hình; đề xuất dùng chỉ số được định nghĩa rõ |
| OPEN-04 | Hệ số kỹ năng và đường cong thuộc tính theo Cảnh Giới/Tiểu Cảnh | TUNABLE | Tạo bảng cấu hình, mô phỏng PvP/Boss |
| OPEN-05 | Hồi HP và thời gian hồi sau PvP/HP=0 | TUNABLE | Đề xuất nhịp hồi dễ hiểu, không khóa số trước test |
| OPEN-06 | Phân bổ ngưỡng Tu Vi cho 4 Tiểu Cảnh | TUNABLE | Chia khoảng giữa hai ngưỡng Đại Cảnh, kiểm tra dư số |
| OPEN-07 | Công thức chuẩn hóa Top 10 ba tiêu chí | TUNABLE | Chuẩn hóa từng trục, trọng số 1/3 mỗi trục |
| OPEN-08 | Bảng kỹ năng 10 Đại Cảnh và hiệu ứng kế thừa | TUNABLE | Thiết kế roster và data schema |
| OPEN-09 | Bảng Boss theo trung bình Đại Cảnh, HP/ATK/reward | TUNABLE | Xây bảng cấp Boss, mô phỏng theo quy mô người chơi |
| OPEN-10 | Hệ số Boss gây sát thương theo Đại Cảnh người chơi | OPEN | Làm rõ hướng tác động bằng test; giữ đúng nguyên tắc chỉ Đại Cảnh ảnh hưởng |
| OPEN-11 | Thời điểm Boss spawn quanh mức trung bình 10 phút | TUNABLE | Dùng phân phối ngẫu nhiên có giới hạn, không lịch cố định |
| OPEN-12 | Catalog quà TikTok và mapping phần thưởng | OPEN | Chỉ lấy dữ liệu catalog thật khi connector được duyệt |
| OPEN-13 | Command bình luận, rate limit và moderation | TUNABLE | Đề xuất command tối thiểu và chống spam |
| OPEN-14 | Danh mục âm thanh, nhạc, FX và asset theo realm | TUNABLE | Tạo audio/visual asset matrix |
| OPEN-15 | Ngưỡng render, LOD, tick-rate và giới hạn hiệu năng | TUNABLE | Đo bằng stress test, không tự đặt target chưa benchmark |
| OPEN-16 | Danh mục nội dung ngoài core (guild, NPC, trading, world events) | OPEN | Chưa đưa vào core loop; chỉ thêm sau khi ưu tiên |
| OPEN-17 | Cơ chế lịch sử, quyền riêng tư và câu trả lời AI | TUNABLE | Dùng quyền theo TikTok User ID, chỉ trả lịch sử chủ sở hữu |
| OPEN-18 | Bảng item/economy cũ có còn thuộc phiên bản mới không | OPEN | Không đưa vào core cho đến khi đối chiếu lại; tuyệt đối không tạo equipment/pháp bảo |

---

## 18. Tiêu chí nghiệm thu GDD trước khi giao triển khai

- [ ] Tất cả quyết định PO đến Câu 167 được phản ánh đúng.
- [ ] Mọi xung đột với checkpoint 2026-11-26 được ghi trong conflict report.
- [ ] Không còn luật offline BOT trong gameplay hiện hành.
- [ ] Không còn Boss L1–L7 cũ hoặc PvP challenge theo chức vụ trong core loop hiện hành nếu mâu thuẫn với luật mới.
- [ ] Không có equipment/pháp bảo.
- [ ] Các công thức PO đưa ra được chép đúng và có test biên.
- [ ] Các tham số chưa được PO chốt mang nhãn PROPOSED/TUNABLE/OPEN.
- [ ] Flow, specs và GDD Master không mâu thuẫn.
- [ ] Không sửa code, engine, stack, connector hoặc cấu hình tài khoản trong đợt GDD này.
- [ ] PR tài liệu ở trạng thái Draft, không tự merge.

---

## 20. Sự kiện thế giới (đề xuất — chờ PO duyệt và bổ sung)

**CONFIRMED — PO 2026-11-29 (chiều):** PO sẽ bổ sung sự kiện về sau; AI đề xuất trước. Mọi sự kiện: PvP và Boss tạm dừng trong lúc sự kiện chạy; người vào LIVE giữa chừng chỉ xem (an toàn, không tính thưởng) hoặc vào phe theo quy tắc từng sự kiện; người rời LIVE giữ phe; tối đa một sự kiện thế giới tại một thời điểm.

### 20.1 Ma Vực Sâm Lấn (trước đây gọi “Hóa Ma”) (**CONFIRMED — PO 2026-11-29; số liệu AI đề xuất**)

Diễn biến:
1. **Ma Vực xâm chiếm:** một nửa số người chơi đang có mặt (chọn ngẫu nhiên) bị **hóa ma**: ma khí xoay quanh người, đổi màu hào quang. Một nửa còn lại là **Tu sĩ**.
2. **Tiêu diệt Ma Vực:** sau khi hóa ma thành công. Tu sĩ đứng về **một bên màn hình**, Ma đứng bên còn lại. Mỗi bên có **thanh máu tổng** (tổng HP cả phe) hiển thị rõ. Hai bên tự chiến đấu lẫn nhau. **Bên có lực chiến cao hơn sẽ thắng.**
3. **Tiên Đế giáng lâm:** sau trận (bên nào thắng cũng vậy), ánh hào quang tràn khắp màn hình.
4. **Thưởng:** bên thắng nhận Tu Vi bằng **100%** sát thương mình đã gây ra; bên thua nhận **50%** sát thương đã gây ra và được **giải trừ ma khí**, trở lại người thường.
5. Game trở về trạng thái bình thường, không còn Ma Giới.

**PROPOSED/TUNABLE (AI):**
- Điều kiện kích hoạt: tối thiểu 8 người đang đi dạo/đánh nhau; mỗi khoảng ~5–15 phút (ngẫu nhiên, trung bình ~15 phút), không trùng Boss (Boss đang có mặt thì sự kiện chờ).
- Các pha: ma khí xâm chiếm 6 giây → hai bên về hai phía tâm bản đồ 5 giây → đánh nhau (~40 giây nếu cân sức, tối đa 120 giây) → Tiên Đế giáng lâm 7 giây.
- Lực chiến mỗi phe = tổng sức tấn công của các thành viên; phe có lực chiến cao hơn gây sát thương nhanh hơn nên thắng. Thanh máu tổng mỗi phe = tổng HP tối đa của phe, hiện ở đầu màn hình (Tu sĩ trái, Ma Vực phải).
- **CONFIRMED — PO 2026-11-29: KHÔNG có trần Tu Vi.** Gây sát thương bao nhiêu nhận bấy nhiêu (thắng ×1, thua ×0,5). **SUPERSEDED:** “có trần mỗi người”.
- Người đang ngồi hồi phục ở Khu Tu Luyện (HP = 0) và người vào giữa sự kiện: không tham gia, không bị hóa ma, không nhận thưởng.

### 20.2 Các sự kiện đề xuất khác (**PROPOSED**, mỗi sự kiện cần PO duyệt trước khi làm)
- **Thiên Kiếp:** khi ai đó đột phá Đại Cảnh có thể gặp thiên lôi; cả LIVE thả tim để giúp người đó vượt kiếp (tim cộng dồn hóa giải sấm sét). Vượt kiếp thành công được thưởng thêm và có thông báo lớn.
- **Mưa Linh Khí (SUPERSEDED: PO bỏ hẳn 29/11, D-056) (cũ: D-050, mốc TUNABLE):** khi tổng tim của LIVE đạt mốc (150 tim trong 30 giây), 5 giây (PO chỉnh 29/11, D-055) Tu Vi nhận từ tim tăng gấp đôi, nghỉ 120 giây rồi mới mưa lại; người xem thấy mình đóng góp cho cả cộng đồng.
- **Bí Cảnh Mở Cửa (ĐÃ LÀM, D-053):** một cổng sáng xuất hiện, người đến chạm trước nhận thưởng nhỏ; thưởng lớn hơn nếu đi theo nhóm.
- **Dị Tượng Trời Đất (Trăng Máu) (ĐÃ LÀM, D-052):** Boss trong lúc này mạnh gấp đôi nhưng thưởng gấp đôi.
- **Lôi Đài Đại Cảnh:** thi đấu loại trực tiếp giữa Top 8 của một Đại Cảnh, có cinematic từng trận. **ĐÃ LÀM (D-054, PROPOSED/TUNABLE).**
- **Tiên Nhân Ban Phúc (ĐÃ LÀM, D-051):** ngẫu nhiên một người đang yếu thế được ban hồi đầy HP, tạo khoảnh khắc “được chọn”.

---

## 19. Lịch sử phiên bản

- **3.3 (2026-11-29 tối):** Bí Cảnh Mở Cửa làm xong (D-053).
- **3.8 (2026-11-29 đêm):** Chuẩn hóa công thức giây ra skill (OPEN-01) và cinematic đột phá từng Đại Cảnh (D-059).
- **3.7 (2026-11-29 đêm):** Ma Vực Sâm Lấn đổi tên Ma Tôn Xuất Thế; thêm thông báo phe thắng, 5 giây sau Tiên Đế giáng lâm (D-058). Các chỗ khác trong GDD còn gọi 'Ma Vực Sâm Lấn' là cùng sự kiện này.
- **3.6 (2026-11-29 tối):** Bỏ Mưa Linh Khí, bỏ Linh Căn, tim không cộng Tu Vi; bỏ nhạc nền tự sinh (D-056).
- **3.5 (2026-11-29 tối):** Mưa Linh Khí còn 5 giây; âm thanh chỉ giữ nhạc nền + Thiên Kiếp/đột phá (D-055).
- **3.4 (2026-11-29 tối):** Lôi Đài Đại Cảnh làm xong (D-054). Hết nhóm sự kiện 20.2.
- **3.2 (2026-11-29 tối):** Trăng Máu làm xong (D-052).
- **3.1 (2026-11-29 tối):** Tiên Nhân Ban Phúc làm xong (D-051).
- **3.0 (2026-11-29 tối):** Mưa Linh Khí làm xong (20.2, D-050): tim cả LIVE ≥150 trong 30s thì 60s Tu Vi từ tim ×2.
- **2.9 (2026-11-29 tối):** sét ziczac, mây đen, kiếm bay/mưa kiếm cho các chiêu cấp cao; camera dịch về người đột phá cảnh giới cao (D-049).
- **2.8 (2026-11-29 tối):** hiệu ứng kỹ năng riêng cho từng Đại Cảnh, bao quanh nhân vật; tia lên trời chỉ dành cho đột phá (D-048).
- **2.7 (2026-11-29 tối):** Thiên Kiếp chỉ cho 2 Đại Cảnh cuối (D-047); tia sáng đột phá (cả Tiểu Cảnh) bắn vượt khỏi màn hình; mưa hoa (Đại Cảnh 1-6) hoặc mưa sao (7-10); bỏ vạch nối cặp đấu dưới đất.
- **2.6 (2026-11-29 tối):** độ Thiên Kiếp xong mới lên Đại Cảnh (D-046, **SUPERSEDED** câu "chỉ cần đạt ngưỡng" ở 4.3); Thiên Kiếp toàn màn hình, cột sáng cao, mưa hoa/sao; PvP đứng đối diện cách nhau, mỗi cặp một màu; thanh máu trên đầu, Top 10 sát mép trên.
- **1.0 (2026-11-27):** đồng bộ checkpoint 2026-11-26; gameplay 2.5D, offline BOT, Boss L1–L7, challenge/chức vụ.
- **2.0 (2026-11-29):** cập nhật theo quyết định PO đến Câu 167; bản hợp nhất ban đầu ghi sai định dạng 3D toàn phần. Định dạng 2.5D được PO xác nhận lại và sửa trong bản hiệu chỉnh sau; các hệ thống gameplay PvP 1v1, Boss cộng đồng, offline pause, Top 10 realtime và HUD tối giản vẫn được giữ nguyên.
- **2.5 (2026-11-29 tối):** bỏ dòng tin chạy chữ dưới Top 10 (**SUPERSEDED** 10.4); “A đã thắng B trong trận đấu pháp” hiện nổi trên đầu người thắng rồi tan, giống báo đột phá; tên nhân vật in đậm, cảnh giới in nghiêng mỗi Đại Cảnh một màu; bỏ chữ “Khu Tu Luyện”; thanh máu dời xuống chân để không che tên; khung chat LIVE tối đa 3 dòng, thấp, góc dưới trái.
- **2.4 (2026-11-29 tối):** sự kiện Ma Vực Sâm Lấn (đổi tên từ Hóa Ma), thưởng Tu Vi không trần; Khu Tu Luyện đặt đúng tâm bệ tròn ở sân bậc thang; Boss và sự kiện xuất hiện đúng tâm vòng tròn đồng tâm giữa bản đồ.
- **2.3 (2026-11-29 chiều tối):** game là chính, bỏ bảng tin che màn hình; thông báo thắng chạy chữ dưới Top 10, người vào game hiện trong khung chat; màn dọc lấp đầy màn hình; chỉ Top 1 có hào quang Phật, bỏ mão.
- **2.2 (2026-11-29 chiều):** PvP chỉ ghép trong cùng một Đại Cảnh (thay ±1 Tiểu Cảnh); thông báo “A thắng B trong trận đấu pháp”; hệ thống thông báo (10.4); sự kiện thế giới và Hóa Ma (20); ảnh nền gốc, vùng cấm, phối cảnh nhân vật (2.2); tiên khí (2.3); Khu Tu Luyện chuyển xuống sân bậc thang dưới trái; camera toàn cảnh thấy trọn bản đồ cả màn dọc.
- **2.1 (2026-11-29 chiều):** người chơi mới vào với HP = 0 (6.5); PvP chỉ ghép đối thủ ±1 Tiểu Cảnh; Khu Tu Luyện (6.5) thay “điểm xuất phát”; cooldown sau trận; Boss hiện Đại Cảnh cạnh tên và đánh trả theo cấp (7.3b); Top 10 chữ chạy; camera tự động và quy ước số nổi (10.2b).
- **2.0.1 (2026-11-29):** khôi phục định dạng game 2.5D theo chỉ đạo trực tiếp của PO; sửa các mô tả hình ảnh, pipeline Vertical Slice và tài liệu liên quan. Không thay đổi luật gameplay đã chốt.
