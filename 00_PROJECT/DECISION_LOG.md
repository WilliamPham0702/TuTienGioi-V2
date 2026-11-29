# Decision Log — TuTienGioi

Record only decisions explicitly approved by the Product Owner. Proposals must not be treated as final decisions.

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-001 | Project repository | Repository is `WilliamPham0702/TuTienGioi` | Product Owner | 2026-11-24 |
| D-002 | Product concept | Interactive TikTok LIVE cultivation game; viewers are cultivators in a sect grand hall | Product Owner | 2026-11-24 |
| D-003 | Progression fantasy | Watch time contributes cultivation; likes may contribute spiritual energy; gifts may map to pills/items, subject to platform rules | Product Owner | 2026-11-24 |
| D-004 | Visual progression | Higher realms should produce more impressive effects and better outfits | Product Owner | 2026-11-24 |
| D-005 | Technical stack | **Locked (C-002 PoC result, approved by Product Owner 2026-11-25):** Phaser 4 + TypeScript (game client); Node.js + TypeScript (game core & LIVE bridge); SQLite running locally on the PC; OBS Browser Source, 9:16, design resolution 1080×1920. Godot 4 not selected. Basis: both engines passed the 60-character performance run; no video-based image score was recorded, so the Godot-by-0.5-point rule was not met. Proposal: `08_TECHNICAL/TECHNICAL_ARCHITECTURE_PROPOSAL.md` (PR #2). | Product Owner | 2026-11-25 (locked)
| D-006 | Visual style and rendering | Approved direction: attractive chibi xianxia characters; beautiful, atmospheric sect environments; polished effects; prioritize fast delivery and reliable LIVE operation. Prefer a 2D/2.5D production approach as the starting hypothesis. Do not assume full 3D. | Product Owner | 2026-11-24 |
| D-007 | LIVE integration method | **Approved direction:** adapter-based architecture with a Local Simulation Mode for development and testing independent of TikTok. Specific TikTok connector **not approved**: no unofficial connector may be used on a real account without explicit Product Owner permission; no TikTok passwords, cookies, or session tokens may be requested or stored. | Product Owner | 2026-11-24 (direction); connector pending |
| D-008 | Budget constraint | 0 VND additional project spend. No paid APIs, subscriptions, cloud hosting, VPS, paid plugins, paid assets, or services that can incur charges without explicit prior approval. Prefer local execution and free/open-source tools. Existing computer, internet, electricity, and current AI subscriptions are outside this project-spend constraint. | Product Owner | 2026-11-24 |
| D-009 | Linh căn | Linh căn được đo ngẫu nhiên 1 lần mỗi phiên LIVE và đo lại ở phiên sau; Tu Vi, cảnh giới, vật phẩm, chức vụ được lưu qua các phiên. Xem `01_GAME_DESIGN/GAME_FLOW_v0.1.md` mục 3. | Product Owner | 2026-11-25 |
| D-010 | Quà tặng và Chiến Lực | Tu Vi/vật phẩm có được từ quà tặng tính vào Chiến Lực khiêu chiến, không giới hạn. Rủi ro pay-to-win đã được nêu và PO chấp nhận. GDD mục 6.3 cần cập nhật. Bảng quy đổi quà vẫn chờ D-007 và chính sách TikTok. | Product Owner | 2026-11-25 |
| D-011 | Đột phá | Đột phá có thể thất bại nhưng không bị phạt (không mất Tu Vi); chờ hồi rồi thử lại. Tỉ lệ cụ thể chờ duyệt. | Product Owner | 2026-11-25 |
| D-012 | Khiêu chiến và chức vụ | Khiêu chiến người chơi và giành chức Trưởng Lão / Trưởng Phái / Tông Chủ nằm trong MVP (thay cho ghi chú "phạm vi sau" ở GDD mục 9). Phụ thuộc D-007 để đọc bình luận lệnh; có chế độ mô phỏng local. | Product Owner | 2026-11-25 |
| D-013 | Nhân vật | Nhân vật chibi được phân ngẫu nhiên và cố định theo người chơi; không cho đổi nhân vật. | Product Owner | 2026-11-25 |
| D-014 | Linh thạch | Linh thạch (từ tim, quà) tự động luyện hóa thành Tu Vi; không dùng làm tiền mua đan dược. | Product Owner | 2026-11-25 |
| D-015 | Host và ghế Tông chủ | Khi người chơi giành ghế Tông chủ, nhân vật host trở thành Thái Thượng Tông Chủ, không thể bị khiêu chiến. | Product Owner | 2026-11-25 |
| D-016 | Khiêu chiến | Chiến Lực mỗi bên được nhân ngẫu nhiên ±10% mỗi trận; bằng nhau thì bên bị khiêu chiến thắng. | Product Owner | 2026-11-25 |
| D-017 | Con số kinh tế | Bảng linh căn, Tu Vi/giây, quy đổi linh thạch, thang cảnh giới, tỉ lệ cơ duyên trong GAME_FLOW_v0.1 được dùng tạm; chỉnh sau mô phỏng và cần PO duyệt lại trước khi khóa. | Product Owner | 2026-11-25 |
| D-018 | Mục tiêu doanh thu | Quà tặng TikTok là nguồn doanh thu chính; thiết kế game khuyến khích tặng quà (vd. Cửa sổ Trợ Chiến 30 giây trong khiêu chiến). Phần thưởng từ quà phải cố định, biết trước; không có phần thưởng ngẫu nhiên trả tiền. Thay dòng "gifts must not be mandatory" ở GDD 6.3. | Product Owner | 2026-11-25 |
| D-019 | C-002 proof of concept | **Authorized:** PoC-1 visual & animation (same hall scene in Phaser 4 and Godot 4, same assets, ~60 chibi characters); PoC-2 runtime & performance in OBS Browser Source 1080×1920 at 40/60/80 characters, 30 FPS target; PoC-3 game core & data with a local simulation adapter (500–1,000 simulated players, dedup, spam limits, SQLite persistence and recovery). 0 VND; no paid tools/assets/services; no real TikTok connector; no full product build; no merge to main or deploy without explicit approval. PoC assets: original vector chibi drawn by Claude. Godot measured both as Web export (Browser Source) and native exe (Window Capture). Performance runs executed by the Product Owner on their Windows PC using a prepared measurement kit. | Product Owner | 2026-11-24 |
| D-020 | Tu Vi lên cấp | Giảm 50% Tu Vi mỗi tiểu cảnh của cả 9 Đại Cảnh (Luyện Khí 300 … Độ Kiếp 1.500.000; xem `packages/core/src/config.ts` và GAME_FLOW §7). Tỉ lệ đột phá giữ nguyên. Công cụ GM để chỉnh tỉ lệ sẽ bàn sau. | Product Owner | 2026-11-25 |

## Change-control rule
Before changing an approved product decision, record the proposed change, rationale, impact, and obtain Product Owner approval.

## Clarification
D-006 records the original approved visual preference. The Product Owner's explicit correction dated 2026-11-29 now locks the product presentation as 2.5D (see PO correction below); it is not merely a starting hypothesis. This visual-format decision does not by itself select or change the rendering implementation.

## PO correction — 2026-11-29: restore 2.5D format

The Product Owner explicitly reaffirmed that the game format is **2.5D**, not full 3D. This instruction supersedes any 2026-11-29 GDD/checkpoint wording that changed the game to a fully 3D world. Current presentation: 2.5D characters and layered cultivation scenery with depth/parallax; gameplay on a 2D plane; wide fixed camera with only the already-defined brief cinematic focus exceptions. Assets may be 2D or rendered/composited to achieve the 2.5D look. Do not assume a realtime 3D world, free 3D movement, or free 3D camera. This correction changes visual format/presentation only; it does not reopen or alter the approved gameplay rules.

> Ghi chú 2026-11-27 (GDD sync, Issue #40): đoạn trên là bản gốc, giữ nguyên lịch sử. Theo D-005 (đã khóa 2026-11-25), stack kỹ thuật **đã được khóa**; chỉ tích hợp LIVE (D-007) còn mở. Xem `00_PROJECT/GDD_CONFLICT_REPORT.md`, mục C-43.

## Checkpoint decisions (2026-11-26) — bổ sung ngày 2026-11-27

Các quyết định dưới đây nằm trong `00_PROJECT/TUTIENGIOI_GDD_CHECKPOINT_2026-11-26.md` (được PO xác nhận trong snapshot 2026-11-26) nhưng trước đó chưa có dòng riêng trong bảng trên. Chỉ bổ sung để đối chiếu, không thay đổi nội dung checkpoint.

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-021 | Dân số và BOT offline | Giữ tối thiểu 50 nhân vật (người chơi thật + BOT sở hữu), không trần, không xóa để ép 50. Người chơi offline chuyển sang BOT và giữ nguyên tiến trình; quay lại thì trả quyền điều khiển. BOT lấp chỗ chỉ spawn khi thiếu. Chi tiết: `GDD_DECISION_OFFLINE_BOT_POPULATION.md`, `SYSTEM_SPEC/SS-01`. | Product Owner | 2026-11-26 |
| D-022 | Linh Căn và tu luyện (SUPERSEDED phần Linh Căn + tim: D-056) | 7 bậc Linh Căn với trọng số 35/25/18/12/6/3/1% và hệ số ×1/×2/×3/×4/×5/×6/×10. Tu Vi gốc 1/giây khi LIVE × hệ số. Tim/like hợp lệ 5 × hệ số. Chi tiết: `SYSTEM_SPEC/SS-02`. | Product Owner | 2026-11-26 |
| D-023 | Đột phá, cảnh giới và đan dược | Đột phá tự động, có thể nhiều lần liên tiếp, không thất bại, không mất Tu Vi. Ngưỡng Tu Vi tích lũy: 1.200 / 6.000 / 24.000 / 72.000 / 180.000 / 420.000 / 900.000 / 1.800.000 / 3.600.000 / 7.200.000 (kết thúc bằng Tiên Cảnh). Đan dược cộng Tu Vi cố định, tự nhận, không giới hạn, không cooldown. Thay thế D-011 và D-020. | Product Owner | 2026-11-26 |
| D-024 | Boss | L1–L7 với trọng số 40/25/15/10/6/3/1%. Một Boss tại một thời điểm. L4–L7 despawn sau 5 phút. Thưởng Tu Vi = tỉ lệ sát thương × hệ số Linh Căn × 10.000 × cấp Boss. Số vật phẩm rơi và trọng số phẩm chất theo checkpoint. Chi tiết: `SYSTEM_SPEC/SS-03`. | Product Owner | 2026-11-26 |
| D-025 | Top 10 hàng giờ | Xếp hạng theo cảnh giới rồi Tu Vi tích lũy; chỉ người đang LIVE khi chốt. Chia 25/18/14/11/9/7/6/4/3/3%. Quỹ 20% vật phẩm Boss rơi thật, 80% thưởng Boss thông thường. Phần dư chia cho hạng đủ điều kiện, không nợ, không chuyển sang chu kỳ sau. Chi tiết: `SYSTEM_SPEC/SS-04`. | Product Owner | 2026-11-26 |
| D-026 | Quà và kho chung | Người gửi không LIVE → kho chung, không tự tạo nhân vật. Kho chung chia đều cho người online; phần dư ngẫu nhiên. Quà cho người có nhân vật thì nâng cấp nhân vật. Quà đặc biệt có thể kích hoạt sự kiện thế giới. Bảng quy đổi quà chưa có. Chi tiết: `SYSTEM_SPEC/SS-05`. | Product Owner | 2026-11-26 |
| D-027 | Sự kiện thế giới và camera | Sự kiện ngẫu nhiên và do người chơi kích hoạt; mọi người đủ điều kiện có thể tham gia; sự kiện không xung đột có thể chạy song song. Camera ưu tiên: Boss đang đánh > Độ Kiếp > Tiên Cảnh > Đột phá > Nhận vật phẩm > Sự kiện nhỏ; không ngắt focus; FIFO trong cùng ưu tiên; không bỏ sự kiện; thời lượng 3/5/8/12/15 giây và Boss theo trận. Chi tiết: `SYSTEM_SPEC/SS-06`, `SS-07`. | Product Owner | 2026-11-26 |
| D-028 | Vật phẩm, linh thạch và giao dịch | Không trang bị, không pháp bảo. Túi không giới hạn, tự phân loại. Boss item vào túi tự động. Linh thạch hỗ trợ kinh tế, giao dịch, tính năng và nâng cấp; không tự động luyện thành Tu Vi (thay phần tự luyện hóa của D-014). Giao dịch người chơi được bật trong ranh giới chống gian lận; được chuyển linh thạch. Chi tiết: `SYSTEM_SPEC/SS-09`, `SS-10`. | Product Owner | 2026-11-26 |
| D-029 | LIVE interactions và reconnect | Like/comment có hệ thống quy đổi riêng, có chống spam và chống farm. Reconnect lưu trạng thái ngay và khôi phục đúng. Tiếng Việt mặc định; kiểm duyệt nội dung; đa ngôn ngữ có thể thêm sau. Tường thuật AI bám sự kiện thật. Chi tiết: `SYSTEM_SPEC/SS-14`, `SS-15`, `SS-17`. | Product Owner | 2026-11-26 |
| D-030 | Đội AI | Đội AI gồm ChatGPT và Claude. Copilot không thuộc workflow dự án. Các tài liệu workflow cũ vẫn nhắc Copilot, xử lý ở OPEN-36. | Product Owner | 2026-11-26 |

## Status update — 2026-11-27 (GDD sync)

Các dòng gốc ở bảng trên **không bị sửa**. Bảng dưới ghi trạng thái mới theo checkpoint 2026-11-26, theo quy tắc: mâu thuẫn được ghi rõ, áp checkpoint mới nhất, không sửa âm thầm.

| ID gốc | Trạng thái | Thay thế bởi | Ghi chú |
|---|---|---|---|
| D-011 (đột phá có thể thất bại) | SUPERSEDED | D-023 | Checkpoint: đột phá tự động, không thất bại. Tâm Ma (liên quan) cũng SUPERSEDED. |
| D-014 (linh thạch tự luyện thành Tu Vi) | SUPERSEDED (phần tự luyện hóa) | D-028 | Phần "không dùng linh thạch mua đan dược" **không bị checkpoint thay thế**, vẫn giữ trong SS-09 mục 4.3, chờ PO xác nhận (OPEN-17). |
| D-017 (con số kinh tế dùng tạm) | SUPERSEDED (phần số liệu linh căn, thang cảnh giới, tu vi/giây) | D-022, D-023 | Các số khác (quy đổi linh thạch, tỉ lệ cơ duyên) vẫn TUNABLE. |
| D-020 (giảm 50% Tu Vi mỗi tiểu cảnh) | SUPERSEDED | D-023 | Ngưỡng mới là Tu Vi tích lũy theo checkpoint. Tiểu cảnh chưa có quy định (OPEN-02). |
| D-009, D-010, D-012, D-013, D-015, D-016, D-018 | Còn hiệu lực | — | Checkpoint không mâu thuẫn. D-016 có OPEN-14 về cách làm tròn khi hòa. |
| D-003 | Còn hiệu lực | — | "Likes contribute spiritual energy" nay là Tu Vi trực tiếp (D-022). |

Mục OPEN liên quan đến các quyết định trên: xem `01_GAME_DESIGN/GDD_MASTER.md`, Phụ lục A.


## PO decision supplement — 2026-11-29 (Questions 1–167)

The PO confirmed the updated game direction through Questions 1–167 on 2026-11-29. The complete consolidated decision snapshot is maintained in `00_PROJECT/TUTIENGIOI_GDD_CHECKPOINT_2026-11-29.md`; the implementation-facing interpretation is in `01_GAME_DESIGN/GDD_MASTER_V2.md` and system specs SS-19 to SS-23.

- This supplement is append-only; all original D-001 to D-030 entries and the 2026-11-27 status update remain unchanged.
- The 2026-11-29 decisions supersede older rules only where the conflict report records a direct conflict. Compatible older decisions remain inherited.
- Key current rules: 2.5D shared cultivation world; autonomous PvP 1v1; shared Boss encounter; offline pause/save; real-time Top 10 using equal thirds for Tu Vi, Cảnh Giới and PvP wins; minimal LIVE HUD.
- The AI roster is ChatGPT + Claude only. GitHub is project infrastructure, not an AI participant.
- All unapproved balance values and implementation details remain TUNABLE/OPEN; no proposal becomes an approved decision by appearing in the GDD.

Conflict mapping: `00_PROJECT/GDD_CONFLICT_REPORT_2026-11-29.md`.

## PO decisions — 2026-11-29 (asset AI và bản đồ thế giới)

Bản ghi các quyết định PO đưa ra trong cuộc hội thoại ngày 2026-11-29. Append-only; không sửa các dòng cũ.

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-031 | Asset hình ảnh do AI tạo | Chấp nhận asset do AI tạo cho **bản đồ thế giới và cảnh nền**. Nhân vật và hiệu ứng vẫn do Claude vẽ vector gốc. Mọi asset AI phải ghi nguồn gốc trong `ART_RESEARCH/ASSET_LICENSE_MANIFEST.md`. Việc kiểm tra điều khoản sử dụng của công cụ tạo ảnh do PO thực hiện. Không mở rộng cho nhân vật/hiệu ứng nếu PO chưa duyệt. | Product Owner | 2026-11-29 |
| D-032 | Bản đồ "Thiên Cung Giữa Mây Ngàn" | File `Assets/World Map/Thiên Cung Giữa Mây Ngàn.png` (ChatGPT tạo) được dùng làm **nền tạm cho Vertical Slice**. Chưa phải bản đồ cuối: cần bản độ phân giải cao hơn, tách lớp parallax, bản cắt theo tỷ lệ khung hình (điện thoại dọc, iPad, PC) và mặt nạ vùng đi được. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-033 | Bản đồ Vertical Slice | PO chọn hướng **Claude vẽ lại toàn bộ bản đồ bằng vector tách lớp** để nước chảy, thác, mây trôi, hoa rơi và cây rung chuyển động được. Bản tranh AI chỉ còn là tham chiếu phong cách; phần "nền tạm" của D-032 không còn dùng. D-031 (cho phép asset AI cho bản đồ/cảnh nền) vẫn còn hiệu lực. Nguồn: `Assets/World Map/vector/`. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-034 | Khu Tu Luyện | PO yêu cầu: có một **Khu Tu Luyện** trên bản đồ, là nơi người chơi mới xuất hiện trước khi đi nơi khác. Máu về 0 (thua PvP, bị Boss đánh gục) thì **dịch chuyển về khu này, ngồi luyện công hồi máu dần tới đầy rồi mới đi ra**. Thay cho dòng GDD "người thua về điểm xuất phát". Thêm: nghỉ 12 giây (lệch ngẫu nhiên) sau mỗi trận/lần hồi trước khi được ghép trận tiếp để bản đồ bớt đông (`DUEL.cooldown`, số đề xuất). Người đang ngồi tu luyện không hiện tên/cảnh giới. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-035 | Vị trí Khu Tu Luyện | PO: Khu Tu Luyện đặt ở **một góc bản đồ (góc dưới trái)**, không đặt giữa; khu giữa bản đồ là chỗ PvP và đánh Boss. Chỉ chặn đúng thân cây; vùng bóng tán lá vẫn đi được. Tay nhân vật gắn ở vai. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-036 | Cảnh giới, camera, phân tán | PO: (1) Khu Tu Luyện tách hẳn khỏi trung tâm (góc trái, trên đỉnh vách đảo). (2) Bản trình diễn dùng ít nhân vật (40), luân phiên đủ 10 Đại Cảnh để thấy trang phục, hào quang, chiêu của từng cảnh giới. (3) Camera đạo diễn: toàn/trung/cận cảnh, tự chuyển như phim; có chế độ "Theo tôi" lấy nhân vật của người xem làm trung tâm. (4) Người đi dạo chọn nơi vắng và tránh khu đang có trận đánh (`DUEL.avoidRadius` 260px, số đề xuất). **Chưa xác nhận:** camera riêng từng người chỉ có khi người xem dùng client của game; video LIVE TikTok là một luồng chung cho mọi người. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-037 | Camera LIVE và số nổi | PO: vì là game LIVE TikTok nên **bỏ nút chọn camera**; chỉ còn camera tự động kiểu điện ảnh, chủ yếu toàn cảnh + trung cảnh, cận cảnh hiếm, đẩy máy chậm trong mỗi cảnh. Khu Tu Luyện dời xuống đáy bản đồ bên phải, rộng và không bị che. Số nổi: **trừ máu = "−123" đỏ**, **cộng Tu Vi = "+123 Tu Vi" xanh lá**, **trừ Tu Vi = "−123 Tu Vi" tím**. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-038 | Camera và Top 10 | PO: camera mặc định **toàn cảnh cả bản đồ**, chỉ chuyển **trung cảnh** khi có sự kiện nổi bật (Boss, trận PvP, người mới vào/gõ "cam") rồi lùi lại toàn cảnh. Bỏ cận cảnh. Top 10 hiển thị dạng **chữ chạy ngang trên cùng**, dành toàn bộ không gian còn lại cho game. | Product Owner | 2026-11-29 |

| ID | Topic | Decision / status | Owner | Date |
|---|---|---|---|---|
| D-039 | Camera êm, PvP dài hơn, Boss đánh trả | PO: camera lia chậm, mục tiêu chính phải nằm gọn trong khung (Boss không được lòi nửa màn hình). Top 10 chạy chậm lại. Đo bằng mô phỏng: trận PvP trước đây kết thúc sau 1-2 đòn khi hai bên lệch cảnh giới, nay trung vị ~14 giây (hạ `COMBAT.base` 0.16 → 0.10, `maxFrac` 0.6 → 0.3, số đề xuất). Boss luôn đánh trả (code đã có): nay đánh 4+ người mỗi 2,5 giây, mỗi đòn 35% máu tối đa (số đề xuất), có hoạt ảnh cầu tối bay tới người bị đánh; mô phỏng 40 người cho thấy một số người gục về Khu Tu Luyện trong một trận Boss. | Product Owner | 2026-11-29 |
| D-040 | PvP ±1 Tiểu Cảnh, Boss hiện cảnh giới, Boss đánh theo cấp | PO: đối thủ PvP = HP đầy, đang đi dạo, Tiểu Cảnh bằng hoặc ±1, chọn ngẫu nhiên. Boss hiện Đại Cảnh cạnh tên. Boss cấp càng cao đánh càng nhiều người cùng lúc, người gây sát thương cao nhất bị đánh trước; Boss thấp đánh 1 người. AI đề xuất số (TUNABLE, chờ PO duyệt): mục tiêu = 1 + làm tròn(loại × 1,5), 2,5 giây/đợt, 35% HP tối đa mỗi đòn. GDD lên 2.1. Thêm: người chơi mới vào game với HP = 0 (ngồi hồi ở Khu Tu Luyện); bản chạy thử luôn có nhân vật WilliamPham (PO). | PO + AI | 2026-11-29 |
| D-041 | Ảnh nền gốc, PvP cùng Đại Cảnh, thông báo, Hóa Ma | PO: dùng ảnh nền gốc để demo (nhân vật nhỏ lại theo phối cảnh, vùng cấm theo ảnh, Khu Tu Luyện ở sân bậc thang dưới trái, camera toàn cảnh thấy trọn bản đồ), PvP chỉ trong cùng Đại Cảnh (thay ±1 Tiểu Cảnh), thông báo “A thắng B trong trận đấu pháp”, cần cơ chế thông báo động viên, thêm tiên khí cho nhân vật, sự kiện Hóa Ma (spec GDD 20.1). AI đề xuất cơ chế thông báo (10.4) và các sự kiện khác (20.2), chờ PO duyệt. | PO + AI | 2026-11-29 |
| D-042 | Game là chính, thông báo chạy chữ, hào quang Top 1 | PO: không được có bảng che game; thông báo ai thắng ai chạy dưới Top 10, người vào game hiện trong khung chat LIVE; màn dọc lấp đầy màn hình; bỏ mão Top 10, chỉ Top 1 có hào quang sau đầu như Phật. | PO | 2026-11-29 |
| D-043 | Màn dọc phủ kín | PO: màn dọc phải full hình bản đồ cao vừa khít như bản cũ, không để trống/mây; nhân vật vẫn nhỏ theo phối cảnh. | PO | 2026-11-29 |
| D-044 | Ma Vực Sâm Lấn không trần Tu Vi; căn tâm Khu Tu Luyện và Boss | PO: đổi tên Hóa Ma thành Ma Vực Sâm Lấn; thưởng Tu Vi bằng sát thương gây ra, không giới hạn trần. Khu Tu Luyện đặt đúng tâm bệ tròn ở sân bậc thang; Boss xuất hiện đúng tâm vòng tròn đồng tâm giữa bản đồ. | PO | 2026-11-29 |
| D-045 | Gọn giao diện | PO: tên in đậm, cảnh giới in nghiêng mỗi Đại Cảnh một màu; bỏ chữ Khu Tu Luyện; thanh máu không che tên; bỏ dòng tin chạy chữ, kết quả đấu pháp hiện nổi như báo đột phá; khung chat ngắn, ít dòng. | PO | 2026-11-29 |
| D-046 | Độ kiếp xong mới lên Đại Cảnh | PO: Thiên Kiếp phải hoành tráng và người chơi chỉ lên Đại Cảnh sau khi độ kiếp xong. Chạm ngưỡng Đại Cảnh thì vào độ kiếp (đứng yên, không PvP/Boss/sự kiện), Tu Vi thêm được giữ rồi cộng sau; thời gian 6 giây + 0,7 giây × Đại Cảnh sắp lên là đề xuất AI (TUNABLE). Thay thế dòng "Đột phá Đại Cảnh chỉ cần đạt ngưỡng Tu Vi" (GDD 4.3). | PO | 2026-11-29 |
| D-047 | Thiên Kiếp chỉ 2 Đại Cảnh cuối; tia sáng + mưa hoa/sao | PO: chỉ đột phá lên 2 Đại Cảnh cuối (Độ Kiếp, Tiên Cảnh) mới có Thiên Kiếp, các Đại Cảnh trước lên thẳng (giới hạn D-046). Mọi lần lên cấp (Đại Cảnh hay Tiểu Cảnh) tia sáng bắn thẳng lên trời vượt khỏi màn hình; đột phá thành công thì mưa hoa hoặc mưa sao tùy cảnh giới. Bỏ vạch nối cặp đấu dưới chân. | PO | 2026-11-29 |
| D-048 | Tia lên trời chỉ của đột phá; kho hiệu ứng kỹ năng | PO: tia sáng bắn thẳng lên trời chỉ dành cho đột phá; hiệu ứng chiêu thức phải đa dạng theo Đại Cảnh và bao quanh nhân vật. Bỏ tia sét thẳng đứng của chiêu Thần Lôi/Thiên Kiếp Lôi. Mỗi Đại Cảnh một kiểu hiệu ứng (tụ khí ở người ra chiêu, nổ quanh mục tiêu); cùng Đại Cảnh thì giống nhau, các lớp kế thừa vẫn bay cùng lúc. Code: `packages/client/src/skillfx.ts`. | PO | 2026-11-29
| D-049 | Sét thật, mây đen, kiếm; camera theo đột phá | PO: giữ hiệu ứng Thần Lôi/Thiên Kiếp Lôi nhưng phải là tia sét ziczac (không phải cột sáng); Thiên Kiếp Lôi có mây đen trên đầu, sét đánh liên tục; Vạn Kiếm có nhiều kiếm bay từ A sang B và mưa kiếm từ trời. Đột phá Đại Cảnh từ Đại Cảnh số 6 trở lên thì camera dịch về người đó (nhiều người cùng lúc: lấy người đầu tiên, giữ 5 giây). | PO | 2026-11-29
| D-050 | PO cho làm tiếp không cần hỏi; Mưa Linh Khí | PO: cứ làm tiếp các việc trong ROADMAP, không cần hỏi duyệt từng sự kiện (dừng báo khi xong giai đoạn lớn). Sự kiện đầu tiên: Mưa Linh Khí (GDD 20.2): tim cả LIVE đạt 150 trong 30 giây thì 60 giây Tu Vi từ tim ×2, nghỉ 120 giây (`LINH_KHI_RAIN`, TUNABLE). Các sự kiện 20.2 còn lại làm lần lượt, mỗi cái ghi thành D-xxx riêng. | PO | 2026-11-29
| D-051 | Tiên Nhân Ban Phúc | Theo D-050: trung bình 7 phút (nghỉ tối thiểu 2,5 phút) chọn ngẫu nhiên một người đang đi dạo/đấu có HP dưới 50% (không tính người ngồi hồi, không chạy khi có Boss/Ma Vực), hồi đầy HP, ánh vàng từ trời + hoa vàng rơi + chữ nổi. `BLESS` trong config.ts (TUNABLE). | AI (PO cho tự quyết) | 2026-11-29
| D-052 | Dị Tượng Trăng Máu | Theo D-050: mỗi lần Boss tự xuất hiện có 20% là Trăng Máu: HP Boss ×2 (hạ lâu gấp đôi), Boss đánh trả ×2, quỹ thưởng Tu Vi ×2; trời ửng đỏ, trăng đỏ trên cao, Boss ửng đỏ. `BLOOD_MOON` trong config.ts (TUNABLE). | AI (PO cho tự quyết) | 2026-11-29
| D-053 | Bí Cảnh Mở Cửa | Theo D-050: trung bình 9 phút (nghỉ tối thiểu 3,3 phút) một cổng sáng mở 40 giây ở chỗ ngẫu nhiên giữa sân; nửa số người đi dạo gần nhất (tối đa 15) bị thu hút chạy tới. Thưởng khi đóng cổng: 2% ngưỡng Đại Cảnh của người nhận × (1 + 25% mỗi người đi cùng, tối đa ×3), người chạm đầu +50%. `BI_CANH` trong config.ts (TUNABLE). | AI (PO cho tự quyết) | 2026-11-29
| D-054 | Lôi Đài Đại Cảnh | Theo D-050 (PO cho tự quyết): trung bình 20 phút (nghỉ tối thiểu ~6,7 phút) chọn Đại Cảnh cao nhất có ≥4 người đang đi dạo đủ HP; lấy Top 8 (hoặc Top 4 nếu chỉ 4-7 người) theo Tu Vi, loại trực tiếp (hạt giống 1-8, 2-7...), từng trận một, HP đầy trước trận, camera theo trận. Quán quân +10% ngưỡng Đại Cảnh, Á quân +5%. Trong lúc Lôi Đài không có đấu pháp thường/Boss/Ma Vực/Bí Cảnh. Số liệu là TUNABLE do AI chọn (`ARENA` trong config.ts). |
| D-055 | Mưa Linh Khí 5 giây; chỉ giữ nhạc nền + âm Thiên Kiếp/đột phá | PO 29/11: Mưa Linh Khí kéo dài 5 giây (cũ 60 giây: SUPERSEDED một phần D-050). Âm thanh: bỏ tiếng ra chiêu, trúng chiêu, cổng, Phúc, Boss, mưa, Lôi Đài (quá ồn); chỉ còn nhạc nền tiên hiệp nhẹ (tự sinh bằng code) và âm sét Thiên Kiếp + đột phá cảnh giới. |
| D-056 | Bỏ Mưa Linh Khí, Linh Căn, tim cộng Tu Vi; bỏ nhạc nền tự sinh | PO 29/11: (1) bỏ hẳn Mưa Linh Khí (SUPERSEDED D-050, D-055 phần mưa); (2) bỏ hẳn Linh Căn (SUPERSEDED D-022 phần Linh Căn; Tu Vi theo thời gian LIVE là 1/giây, không hệ số); (3) tim KHÔNG cộng Tu Vi (SUPERSEDED D-022/D-003 phần tim), tim chỉ làm đòn mạnh hơn (+1%/tim trong 5s, tối đa +100%) và ra skill nhanh hơn theo công thức PO; (4) bỏ nhạc nền tự sinh; game chỉ phát nhạc nếu có file `packages/client/public/audio/bgm.mp3` (nhạc nhàn êm dịu, cần file có bản quyền hợp lệ); âm thanh còn lại: Thiên Kiếp + đột phá. |
| D-057 | Nhạc nền lấy từ video PO gửi | PO 29/11 gửi video MP4 và bảo lấy nhạc nền ở đó: tách âm thanh (3 phút 4 giây, mp3 96kbps, có hiện/tắt dần) thành `packages/client/public/audio/bgm.mp3`, phát lặp âm lượng 0,35, tắt được bằng nút 🔊. Nguồn nhạc do PO cung cấp (PO chịu trách nhiệm bản quyền). |
| D-058 | Ma Vực Sâm Lấn đổi tên Ma Tôn Xuất Thế; báo phe thắng trước Tiên Đế | PO 29/11: (1) sự kiện Ma Vực Sâm Lấn (D-044) đổi tên hiển thị thành **Ma Tôn Xuất Thế**; (2) hết trận thì hiện thông báo phe thắng cùng kiểu thông báo mở màn, **5 giây sau** mới đến Tiên Đế Giáng Lâm (thưởng Tu Vi, tan ma khí). Thêm giai đoạn `result` (5s, `INVASION.resultSeconds`). |
| D-059 | Chuẩn hóa công thức giây ra skill (OPEN-01) + cinematic Đại Cảnh | PO 29/11 cho làm các việc còn mở. (1) Công thức PO `5 − (100% + tim_5s × 1%)` giữ nguyên, hiểu "100%" = 1 giây: 0 tim = 4s, 100 tim = 3s, mỗi tim −0,01s; sàn 1,5s (`COMBAT.castMin`, AI đề xuất) chạm ở 250 tim/5s; có test biên. Sức mạnh đòn từ tim tách riêng: +1%/tim, tối đa +100%. (2) Cinematic mỗi lần đột phá Đại Cảnh từ Kim Đan trở lên: thẻ tên Đại Cảnh nổi giữa màn hình theo màu Đại Cảnh, cỡ chữ/độ dài/dải sáng tăng theo cảnh giới, từ Đại Cảnh 6 thêm chớp sáng; camera lao tới người đột phá từ Đại Cảnh 3 (cũ: 5). Số liệu là TUNABLE do AI chọn. |
| D-060 | Thử đồ họa ảnh vẽ tay bằng AI (Canva) | PO 29/11 muốn đồ họa giống phong cách game mẫu. AI tự quyết: không copy tài sản game mẫu (rủi ro bản quyền trên TikTok), tạo nhân vật gốc cùng phong cách. Thử 1 trang phục (`tam`) bằng ảnh Canva, tách nền, đưa vào game qua `PAINTED` trong `art.ts`; ảnh thay cả thân và tay (cánh tay rời trong suốt). | TUNABLE |
| D-061 | Tắt nhân vật ảnh AI; đồ họa chờ ảnh gốc đúng mẫu | PO 29/11: phong cách ảnh Canva "rất không ổn", muốn dùng đúng mẫu 最强祖师 (PO nói đã xin phép chủ game). D-060 SUPERSEDED: `PAINTED` để rỗng, nhân vật về lại vẽ bằng code (b10). Chờ PO gửi ảnh gốc độ phân giải cao hoặc chọn cắt sprite từ ảnh chụp mẫu. | OPEN |
| D-062 | Nhân vật pixel Tiny Swords (Monk) thay thân vẽ bằng code | PO 30/11 chọn phong cách Tiny Swords (Pixel Frog, gói Free, tải $0). Dùng nhân vật Monk (idle/run/heal) cho 6 trang phục: tap=Đen, song=Lục (đổi màu từ Lam bằng `tools/prep_pix.py`), tam=Lam, thien=Tím, di=Đỏ, tien=Vàng. Heal dùng làm hoạt ảnh niệm chiêu; tay rời và trang phục theo Cảnh giới tạm ẩn. **Giấy phép cấm đăng lại/đóng gói lại**: file nằm ở `packages/client/public/pix/` (gitignore, KHÔNG commit vì repo công khai); thiếu file thì game tự về nhân vật vẽ bằng code. Gói gốc là zip PO gửi, chạy `python3 tools/prep_pix.py "<thư mục Tiny Swords (Free Pack)>"` để tạo lại. Ghi công Pixel Frog (không bắt buộc). D-061 SUPERSEDED một phần. | TUNABLE |
| D-063 | Nhân vật pixel dân Trung Hoa (Three Kingdoms NPC part 1) thay Monk | PO 30/11 thử tờ NPC của B.B.Bits (8 nhân vật đi 4 hướng, ô 48x96). Monk Tiny Swords bỏ vì không hợp. 6 trang phục ánh xạ 6 trong 8 nhân vật (`PIX_CHAR` trong `art.ts`); đi theo hướng, đứng khung giữa, niệm chiêu quay mặt xuống (không có hoạt ảnh chiêu riêng). Tờ ảnh ở `public/pix/npc.png`, KHÔNG commit (giấy phép chưa rõ, an toàn coi như cấm đăng lại); tạo lại bằng `tools/prep_pix.py`. D-062 SUPERSEDED. | TUNABLE |
| D-064 | Thử nhạc nền Chinese Game Music (BiteMe Games) | PO 30/11 đưa gói "Chinese Game Music v1.0" (guzheng, sáo, trống; 2 bài, mỗi bài có bản lặp). Thử bài Lotus Pond (bản Loop, 64 giây, êm hơn Dragon Dance) làm `public/audio/bgm_zh.mp3`, KHÔNG commit (giấy phép chưa rõ). Code thử `bgm_zh.mp3` trước, thiếu thì dùng `bgm.mp3` cũ. | SUPERSEDED bởi D-065 |
| D-065 | Trả nhạc nền về bản cũ; bỏ số đuôi trong tên bot | PO 30/11: nhạc Lotus Pond "không hay" → trở lại `bgm.mp3` (D-064 SUPERSEDED). Tên nhân vật giả lập bỏ số ở đuôi ("Lăng Hàn 53" → "Lăng Hàn" hoặc 3 chữ), vì xấu; GDD cho phép trùng display name. Tên Boss vốn không có số. | TUNABLE |
| D-066 | Thử bản đồ Tiny Swords | PO 30/11 hỏi nếu đổi cả nhân vật lẫn phong cảnh sang Tiny Swords. Claude dựng `ts_bg.png` bằng `tools/build_ts_map.py`: đảo cỏ + nước + nhà/tháp/lâu đài/cây/đá, vùng đi được giữ NGUYÊN lưới cũ (nhà chỉ đặt chỗ không đi được). Ảnh không commit (Tiny Swords cấm phát tán lại); có file thì game dùng, `?bg=photo` về ảnh nền gốc. Khuyết: phong cách châu Âu trung cổ, mất chất tu tiên; nhân vật vẫn là B.B.Bits (chưa đổi sang đơn vị Tiny Swords). | TUNABLE |
| D-067 | Nhân vật Tiny Swords cho đồng bộ với bản đồ | PO 30/11: đổi bản đồ thì đổi luôn nhân vật. 6 màu áo → 6 kiểu: tap/song = Pawn (xanh/vàng), tam = Archer, thien = Warrior xanh, di = Warrior đen, tien = Monk vàng. Chỉ có hướng trái/phải (lật hình), không có đánh/ra chiêu; tay và trang phục theo Cảnh giới ẩn. Ảnh không commit (`pix/ts/`, chuẩn bị bằng `tools/prep_ts_units.py`); thiếu thì dùng B.B.Bits; `?chars=npc` về B.B.Bits. | TUNABLE |
