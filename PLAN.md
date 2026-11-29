# TuTienGioi V2 — Project Plan (GDD v2.0)

**Repository chính thức:** `WilliamPham0702/TuTienGioi-V2`  
**Design authority:** GDD Master v2.0 và các tài liệu trong `01_GAME_DESIGN/`.  
**Cập nhật:** 2026-11-29.

## 1. Nguồn chuẩn
1. GDD Master v2.0 là nguồn chuẩn về gameplay và sản phẩm.
2. Game Flow Master v2.0 và SS-19 đến SS-23 cụ thể hóa các hệ thống tương ứng.
3. Decision Log và GDD Conflict Report ghi nhận quyết định, lịch sử và xung đột đã xử lý.
4. Các nội dung OPEN / PROPOSED / TUNABLE không được tự coi là quyết định PO.
5. Kế hoạch cũ ngày 2026-11-27 được lưu tại `PLAN_LEGACY_2026-11-27.md`; chỉ dùng tham khảo lịch sử, không ghi đè GDD v2.0 khi có xung đột.

## 2. Định hướng sản phẩm và hình ảnh
- Game tu tiên tương tác TikTok LIVE trong một thế giới chung, liên tục và bền vững.
- Định dạng trình bày và gameplay 2.5D: nhân vật chibi/Anime 2.5D, thế giới tu tiên dựng theo lớp có chiều sâu, phối cảnh và hiệu ứng parallax; hiệu ứng chiến đấu điện ảnh.
- Nhân vật tự động di chuyển, khám phá, chọn mục tiêu và chiến đấu theo GDD.
- Hệ thống phát triển nhân vật, PvP, Boss, UI/LIVE và tiến trình theo GDD v2.0.
- Không có hệ thống trang bị hoặc pháp bảo.
- Không tự khôi phục các hệ thống cũ đã bị loại khỏi phạm vi hiện hành.

## 3. Lộ trình
### Phase 0 — Đồng bộ tài liệu và baseline
- Đồng bộ GDD v2.0, Game Flow, System Specs và Decision Log vào repository này.
- Kiểm tra liên kết nội bộ và xác nhận tài liệu được Git quản lý đầy đủ.
- Đối chiếu mã nguồn/PLAN hiện có với GDD; lập danh sách tương thích, xung đột và phần chưa triển khai.
- Không thay đổi gameplay đã được PO chốt.

### Phase 1 — Technical design và Vertical Slice 1
- Đề xuất kiến trúc phù hợp với GDD và repository sau khi kiểm tra kỹ thuật.
- Xác định Vertical Slice nhỏ nhất chứng minh pipeline đồ họa 2.5D, một nhân vật, trạng thái cảnh giới và hành vi tự động trên mặt phẳng gameplay 2D với cảnh nền nhiều lớp.
- Đề xuất engine/runtime, rendering, asset pipeline, simulation loop và cấu trúc dữ liệu dựa trên bằng chứng; không mặc định lựa chọn cũ nếu không tương thích.
- Chuẩn bị tiêu chí nghiệm thu, kiểm thử và hiệu năng.
- Chỉ bắt đầu implementation sau khi technical brief và phạm vi Vertical Slice được rà soát.

### Phase 2 — Core systems
Triển khai theo thứ tự phụ thuộc được xác nhận trong technical design: shared world/character AI, cultivation/progression, PvP, Boss, UI/presentation, persistence và TikTok LIVE bridge.

### Phase 3 — Integration và validation
- Chạy simulation độc lập với TikTok LIVE trước.
- Kiểm thử gameplay, persistence, tải đồng thời, hiệu năng render và tình huống lỗi.
- Chỉ tích hợp TikTok LIVE thật sau khi simulation và safety checks đạt yêu cầu.

## 4. Quy tắc triển khai
- Không thay đổi GDD hoặc quyết định PO nếu chưa được phê duyệt.
- Không tự đặt số liệu cân bằng còn OPEN thành giá trị chính thức.
- Không phát sinh chi phí hoặc cấu hình dịch vụ trả phí khi chưa được duyệt.
- Không đưa asset không rõ license vào sản phẩm.
- Mọi thay đổi đi qua branch và Pull Request; không commit trực tiếp vào main.
- Claude thực hiện code/repository tasks theo prompt được giao; ChatGPT phân tích, thiết kế, rà soát và chuẩn bị handoff. GitHub là hạ tầng lưu trữ, không phải AI worker.

## 5. Tài liệu chính
- [GDD Master v2.0](01_GAME_DESIGN/GDD_MASTER_V2.md)
- [Game Flow Master v2.0](01_GAME_DESIGN/GAME_FLOW_MASTER_V2.md)
- [System Specs](01_GAME_DESIGN/SYSTEM_SPEC/README.md)
- [Decision Log](00_PROJECT/DECISION_LOG.md)
- [GDD Conflict Report](00_PROJECT/GDD_CONFLICT_REPORT_2026-11-29.md)
- [GDD Completion Report](00_PROJECT/GDD_COMPLETION_REPORT_2026-11-29.md)
- [GDD Checkpoint](00_PROJECT/TUTIENGIOI_GDD_CHECKPOINT_2026-11-29.md)

## 6. Ghi chú chuyển repository
Tài liệu được đồng bộ từ `WilliamPham0702/TuTienGioi` sang repository phát triển đích `WilliamPham0702/TuTienGioi-V2`. Nội dung GDD và quyết định được giữ nguyên; việc đồng bộ không đồng nghĩa với triển khai gameplay hoặc thay đổi runtime.
