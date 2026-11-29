# Hướng dẫn cho agent (Claude) làm việc trong dự án

Đọc file này TRƯỚC, rồi đọc `00_PROJECT/ROADMAP.md` (tiến độ và việc kế tiếp). Sau đó mới đụng vào code.

## Vai trò
- PO (chủ game) không rành kỹ thuật, nói tiếng Việt. Claude lên kế hoạch, viết code, mở PR và **tự merge**. Không cần hỏi PO cho việc kỹ thuật.
- Chỉ hỏi PO khi: liên quan tiền; cần kết nối TikTok thật (CẤM khi chưa có phép của PO, xem D-007); cần thử trên thiết bị thật; hoặc là quyết định sản phẩm thật sự.
- Trả lời PO: tiếng Việt, câu trả lời ngắn nói trước, gạch đầu dòng, nói thẳng điểm yếu. Không viết văn kiểu AI. Không bịa số liệu. Không tự tạo tài liệu nếu PO không yêu cầu (trừ các file quy định ở đây).

## Nguồn chuẩn
1. `01_GAME_DESIGN/GDD_MASTER_V2.md`: luật game. Có nhãn CONFIRMED (PO chốt), PROPOSED/TUNABLE (AI đề xuất), OPEN (chưa chốt). Không tự coi PROPOSED là quyết định của PO.
2. `00_PROJECT/DECISION_LOG.md`: nhật ký quyết định (D-xxx). Dòng mới nhất ở cuối bảng.
3. `packages/core/src/config.ts`: mọi con số game, không hard-code số ở nơi khác.
4. `00_PROJECT/ROADMAP.md`: tiến độ và việc tiếp theo.

## Khi luật game đổi
Cập nhật GDD (phần liên quan + dòng mới ở mục "Lịch sử phiên bản") và thêm dòng mới vào DECISION_LOG. Cái cũ ghi SUPERSEDED, không xóa lịch sử.

## Cấu trúc code
- `packages/core`: mô phỏng game thuần (không phụ thuộc giao diện). Tick 0,1 giây, số ngẫu nhiên có seed, có test.
- `packages/client`: Phaser 4 + Vite. `scene.ts` (cảnh game, camera, hiệu ứng), `hud.ts` (giao diện nổi), `art.ts` (vẽ nhân vật/hiệu ứng bằng code).
- `tools/build_walkgrid.py`: tạo lưới vùng đi được từ ảnh nền. Hằng ZONE trong file phải khớp `config.ts`. Chạy lại khi đổi vùng cấm hoặc Khu Tu Luyện.
- Ảnh nền: `Assets/World Map/`, bản dùng trong game: `packages/client/public/map/photo.jpg`.

## Quy trình mỗi việc
1. `git fetch`, tạo nhánh mới từ `origin/main` (tên `claude/<việc>`). Làm việc nhỏ, một nhánh một việc.
2. Sửa code. Chạy và phải xanh cả bốn:
   - `npx tsc --noEmit -p packages/core`
   - `npx tsc --noEmit -p packages/client`
   - `npx vitest run`
   - `npm run build -w packages/client`
3. Đổi giao diện thì chụp thử bằng Chrome headless và nhìn ảnh trước khi báo xong.
4. Cập nhật GDD/DECISION_LOG nếu luật đổi, và **cập nhật `00_PROJECT/ROADMAP.md`** (tích việc xong, ghi việc mới).
5. Commit, push, mở PR bằng `gh api` (REST; GraphQL bị chặn). PR nháp rồi:
   `POST repos/<owner>/<repo>/pulls/N/ccr/ready_for_review`, sau đó `PUT .../pulls/N/merge -f merge_method=squash`.
6. Không force-push. Không commit file bí mật.
7. Đăng bản chạy thử để PO xem trên điện thoại (artifact từ `packages/client/dist`). Gửi PO link.

## Thử cục bộ
- Bản chạy: `cd packages/client && npx vite preview --port 4173 --host 127.0.0.1` (sau khi build).
- Tham số URL: `?bots=40` số bot, `?speed=3` tăng tốc, `?me=<id>` nhân vật người xem, `?seed=7`, `?bg=vector` về nền vector cũ, `?test=0` ẩn nút "Thử sự kiện".
- Trong trình duyệt: `window.__ttg.sim` là Game, `.scene` là cảnh. Ví dụ ép sự kiện: `__ttg.sim.startInvasion()`.

## Nguyên tắc thiết kế PO đã nhấn mạnh (đừng vi phạm)
- **Game là chính:** không có bảng/khung che màn hình game. Thông tin phụ nhỏ, gọn, nằm mép màn hình.
- Không có trang bị/pháp bảo. Chỉ Top 1 có hào quang sau đầu như Phật. Không mão trên đầu Top 10.
- PvP chỉ trong cùng một Đại Cảnh. Người mới vào có HP 0, ngồi hồi ở Khu Tu Luyện.
- Hiệu ứng báo tin (đột phá, thắng đấu pháp) nổi trên đầu nhân vật rồi tan, không có dòng chạy chữ.
- Màn dọc (điện thoại) phải phủ kín, không để trống.

## Hết token giữa chừng
Trước khi dừng: cập nhật mục "Đang làm dở" trong `00_PROJECT/ROADMAP.md` (nhánh nào, làm tới đâu, bước kế tiếp, câu hỏi đang chờ PO), commit và push (nhánh nháp cũng được). Báo PO để chuyển tài khoản khác. Agent mới đọc file này và ROADMAP rồi làm tiếp.
