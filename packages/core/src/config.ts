/**
 * Toàn bộ số liệu game nằm ở đây (GDD 15.2: không rải trong code).
 * Nhãn: [PO] = quyết định PO đã xác nhận; [PROPOSED] = Claude tự chọn theo ủy quyền PO ngày 2026-11-29,
 * chỉnh được bằng mô phỏng, ghi trong 02_TECH/TECH_BRIEF.md.
 */

/** [PO D-022] Linh Căn: trọng số và hệ số. */
export const LINH_CAN = [
  { id: 'tap', name: 'Tạp Linh Căn', weight: 35, mult: 1 },
  { id: 'song', name: 'Song Linh Căn', weight: 25, mult: 2 },
  { id: 'tam', name: 'Tam Linh Căn', weight: 18, mult: 3 },
  { id: 'thien', name: 'Thiên Linh Căn', weight: 12, mult: 4 },
  { id: 'di', name: 'Dị Linh Căn', weight: 6, mult: 5 },
  { id: 'tien', name: 'Tiên Linh Căn', weight: 3, mult: 6 },
  { id: 'thanhthe', name: 'Thánh Thể', weight: 1, mult: 10 },
] as const;
export type LinhCanId = (typeof LINH_CAN)[number]['id'];

/** [PO D-023] 10 Đại Cảnh; cap = ngưỡng Tu Vi tích lũy để hoàn tất Đại Cảnh đó. */
export const REALMS = [
  { id: 'luyen_khi', name: 'Luyện Khí', cap: 1_200 },
  { id: 'truc_co', name: 'Trúc Cơ', cap: 6_000 },
  { id: 'kim_dan', name: 'Kim Đan', cap: 24_000 },
  { id: 'nguyen_anh', name: 'Nguyên Anh', cap: 72_000 },
  { id: 'hoa_than', name: 'Hóa Thần', cap: 180_000 },
  { id: 'luyen_hu', name: 'Luyện Hư', cap: 420_000 },
  { id: 'hop_the', name: 'Hợp Thể', cap: 900_000 },
  { id: 'dai_thua', name: 'Đại Thừa', cap: 1_800_000 },
  { id: 'do_kiep', name: 'Độ Kiếp', cap: 3_600_000 },
  { id: 'tien_canh', name: 'Tiên Cảnh', cap: 7_200_000 },
] as const;

/** [PO] 4 Tiểu Cảnh mỗi Đại Cảnh. */
export const SUB_REALMS = ['Sơ Kỳ', 'Trung Kỳ', 'Hậu Kỳ', 'Viên Mãn'] as const;
export const SUB_COUNT = SUB_REALMS.length;

/** [PO D-022] Nguồn Tu Vi. */
export const TU_VI = {
  perSecond: 1, // × hệ số Linh Căn, khi đang LIVE hợp lệ
  perHeart: 5, // × hệ số Linh Căn, mỗi tim hợp lệ
} as const;

/** [PO GDD 6.2] PvP: thắng +10% Tu Vi đối thủ; thua −5% (không thấp hơn sàn Tiểu Cảnh). */
export const PVP_TU_VI = { winGainRatio: 0.1, loseLossRatio: 0.05 } as const;

/** [PROPOSED OPEN-06] Mỗi Đại Cảnh chia 4 Tiểu Cảnh đều nhau theo khoảng Tu Vi của Đại Cảnh đó. */
export const SUB_SPLIT_WEIGHTS = [1, 1, 1, 1] as const;

/**
 * [PROPOSED OPEN-04] Đường cong chỉ số. Mỗi Đại Cảnh ×4 HP và ×3 Sức mạnh; mỗi Tiểu Cảnh +12%.
 * Mục tiêu: cảnh giới cao hơn áp đảo; cùng cảnh giới đánh nhau vài chục giây.
 */
export const STATS = {
  baseHp: 100,
  hpPerRealm: 4,
  baseStr: 10,
  strPerRealm: 3,
  perSub: 0.12,
} as const;

/** [PROPOSED OPEN-04] Hệ số kỹ năng theo cấp (Tiểu Cảnh) và Đại Cảnh. */
export const SKILL_COEF = { base: 11, perSub: 0.4, perRealm: 0.2 } as const;

/** [PO GDD 6.3] Phòng thủ = HP × Sức mạnh × 10. */
export const DEFENSE_FACTOR = 10;

/**
 * [PROPOSED OPEN-01..03] Mô hình sát thương theo tỉ lệ: mỗi đòn trừ một phần HP tối đa của đối thủ.
 * phần = clamp(base × (công/thủ)^k, min, max). Công = HP×Sức mạnh×hệ số kỹ năng; thủ = HP×Sức mạnh×10 (GDD 6.3).
 */
export const COMBAT = {
  base: 0.10, // [PO 29/11] hạ từ 0.16: trận PvP dài hơn, ít nhất vài đòn mỗi bên thay vì 1-2 đòn
  exponent: 0.35,
  minFrac: 0.004,
  maxFrac: 0.3,
  critChance: 0.1,
  critMult: 1.5,
  spread: 0.5, // mỗi đòn nhân ngẫu nhiên trong [1-spread, 1+spread]
  // Công thức thời gian tung của PO (GDD 4.x): 5 - (100% + tim_5s × 1%) giây. Giữ nguyên, chỉ thêm chặn dưới.
  castBase: 5,
  castHeartPct: 0.01,
  castMin: 1.5, // [PROPOSED OPEN-01] chặn dưới để không bằng 0 hoặc âm
  heartWindow: 5, // giây
  heartPowerPer: 0.01, // [PROPOSED] mỗi tim trong cửa sổ +1% sức mạnh đòn, tối đa +100%
  heartPowerCap: 1,
  safetyFightSeconds: 900, // chỉ để chặn kẹt; luật GDD: đánh đến khi một bên HP = 0
} as const;

/** [CONFIRMED D-044] Sự kiện Ma Vực Sâm Lấn (GDD 20.1): nửa số người bị hóa ma, hai bên đánh nhau, bên lực chiến cao thắng; thưởng Tu Vi = sát thương gây ra, KHÔNG có trần. */
export const INVASION = {
  meanSpawnSeconds: 900,
  minSpawnGap: 300,
  minPlayers: 8,
  infectSeconds: 6, // ma khí tràn vào, nửa số người hóa ma
  formSeconds: 5, // hai bên về vị trí hai phía màn hình
  fightSeconds: 40, // thời lượng trận nếu hai bên cân sức (chuẩn hóa sát thương)
  maxFightSeconds: 120, // chặn kẹt: hết giờ thì bên còn nhiều HP hơn thắng
  blessSeconds: 7, // Tiên Đế Giáng Lâm
  sideOffset: 150, // khoảng cách mỗi bên so với tâm bản đồ (hẹp để màn dọc điện thoại ôm được cả hai bên)
  winMul: 1, // thắng: 100% sát thương đã gây
  loseMul: 0.5, // thua: 50% sát thương đã gây
} as const;

/** [PROPOSED, PO 29/11 cho làm không cần duyệt] Mưa Linh Khí (GDD 20.2): tim cả LIVE dồn đủ mốc thì một lúc Tu Vi từ tim nhân đôi. */
export const LINH_KHI_RAIN = {
  windowSeconds: 30, // đếm tổng tim trong cửa sổ này
  threshold: 150, // đủ ngần này tim trong cửa sổ thì mưa
  durationSeconds: 60,
  mul: 2, // Tu Vi nhận từ tim ×2
  cooldownSeconds: 120, // nghỉ sau khi mưa xong
} as const;

/** [PROPOSED, PO 29/11 cho làm không cần duyệt] Tiên Nhân Ban Phúc (GDD 20.2): ngẫu nhiên một người đang yếu thế được hồi đầy HP. */
export const BLESS = {
  meanSpawnSeconds: 420,
  minSpawnGap: 150,
  minPlayers: 5,
  hpBelow: 0.5, // chỉ chọn người đang dưới ngần này HP (đang ngồi hồi ở Khu Tu Luyện không tính)
} as const;

/** [PROPOSED, PO 29/11 cho làm không cần duyệt] Dị Tượng Trăng Máu (GDD 20.2): Boss xuất hiện đúng lúc trăng máu thì mạnh gấp đôi, thưởng gấp đôi. */
export const BLOOD_MOON = {
  chance: 0.2, // xác suất mỗi lần Boss tự xuất hiện
  hpMul: 2, // HP Boss ×2 (sát thương người chơi gây không đổi nên hạ lâu gấp đôi)
  hitMul: 2, // Boss đánh trả mạnh ×2
  poolMul: 2, // quỹ thưởng Tu Vi ×2
} as const;

/** [PROPOSED, PO 29/11 cho làm không cần duyệt] Bí Cảnh Mở Cửa (GDD 20.2): cổng sáng xuất hiện, ai chạm trước nhận thưởng nhỏ, đi đông thì thưởng lớn hơn. */
export const BI_CANH = {
  meanSpawnSeconds: 540,
  minSpawnGap: 200,
  minPlayers: 6,
  openSeconds: 40, // cổng mở bao lâu
  goerFrac: 0.5, // tỉ lệ người đi dạo gần cổng nhất bị thu hút
  goerMax: 15,
  capFrac: 0.02, // thưởng cơ bản = 2% ngưỡng Đại Cảnh hiện tại của người nhận
  groupBonus: 0.25, // mỗi người đi cùng thêm +25%
  groupMax: 3, // tối đa ×3
  firstBonus: 0.5, // người chạm đầu tiên thêm +50%
  touchRadius: 28,
} as const;

/** [PROPOSED, PO 29/11 cho làm không cần duyệt] Lôi Đài Đại Cảnh (GDD 20.2): loại trực tiếp giữa Top 8 (hoặc Top 4 nếu chỉ đủ 4-7 người) của một Đại Cảnh. */
export const ARENA = {
  meanSpawnSeconds: 1200,
  minSpawnGap: 400,
  minEntrants: 4, // cần ít nhất 4 người cùng Đại Cảnh (đủ HP)
  maxEntrants: 8,
  matchTimeout: 45, // nếu hai người không gặp nhau/đánh quá lâu thì ghép lại
  championCapFrac: 0.1, // thưởng Quán quân = 10% ngưỡng Đại Cảnh
  runnerUpCapFrac: 0.05, // Á quân 5%
} as const;

/** [PROPOSED] Thế giới và di chuyển. Hệ tọa độ 1920x1080 (khớp bản đồ). */
export const WORLD = {
  width: 1920,
  height: 1080,
  speed: 55, // px/giây ở Luyện Khí Sơ Kỳ
  speedPerRealm: 0.07, // [PROPOSED] +7% mỗi Đại Cảnh, +2% mỗi Tiểu Cảnh (GDD 2.4)
  speedPerSub: 0.02,
  sizeBase: 0.62, // [PROPOSED] kích thước nhân vật: tăng theo Đại Cảnh và Tiểu Cảnh (GDD 2.4)
  sizePerRealm: 0.035,
  sizePerSub: 0.008,
  wanderRadius: 320,
  separationRadius: 36,
  tick: 0.1, // giây mỗi bước mô phỏng
  regenPerSec: 0.04, // [PROPOSED OPEN-05] % HP tối đa hồi mỗi giây
  regenHeartPer: 0.01, // tim tăng hồi HP (không áp dụng khi có Boss)
  regenHeartCap: 2,
} as const;

/** [PO 29/11] Độ kiếp: chạm ngưỡng Đại Cảnh thì phải độ Thiên Kiếp xong mới lên Đại Cảnh mới. Trong lúc độ kiếp người đó đứng yên, không bị ghép trận/Boss/sự kiện; Tu Vi kiếm thêm được giữ lại, cộng sau khi độ kiếp xong. Thời gian [PROPOSED] = baseSeconds + perRealm × Đại Cảnh sắp lên. */
export const KIEP = { baseSeconds: 6, perRealm: 0.7, eps: 0.001, minRealm: 8 } as const; // [PO 29/11 D-047] chỉ lên Đại Cảnh số 8 (Độ Kiếp) và 9 (Tiên Cảnh) mới phải độ kiếp; các Đại Cảnh trước lên thẳng

/** [PROPOSED] Ghép cặp PvP. */
export const DUEL = {
  meetDistance: 220, // [PO 29/11] hai bên đứng đối diện cách nhau khoảng vừa (px thế giới) rồi bắn phép vào nhau
  alignY: 0.35, // lệch dọc tối đa (tỉ lệ meetDistance) để hai người đứng ngang hàng, nhìn rõ ai đánh ai
  pairEvery: 1, // giây giữa các lần ghép cặp
  avoidRadius: 340, // người đi dạo tránh xa khu đang có trận đánh trong bán kính này (px)
  cooldown: 4, // [PO 29/11] giây đi dạo sau mỗi trận/lần hồi phục trước khi bị ghép trận tiếp, để bản đồ bớt đông
} as const;

/** [PROPOSED OPEN-08..] Boss chung, một con mỗi lần (GDD). */
export const BOSS = {
  meanSpawnSeconds: 600,
  minSpawnGap: 120,
  fightSeconds: 45, // [PROPOSED] thời gian mục tiêu để nhóm hạ Boss; dùng để chuẩn hóa sát thương
  noAttackDespawn: 600, // GDD: 10 phút không ai đánh thì biến mất
  ringRadius: 300,
  ringSpacing: 34, // vòng tự mở rộng khi đông người
  hitInterval: 2.5,
  aoePerRealm: 1.5, // [PROPOSED] số người bị đánh cùng lúc = 1 + round(loại Boss × 1.5): Boss thấp 1 người, Boss cao nhiều người
  hitFrac: 0.35,
  poolPerCap: 3, // [PROPOSED] quỹ thưởng Tu Vi cố định theo loại Boss = 3 × ngưỡng Đại Cảnh của loại đó
  minPlayers: 5,
  heartDamagePer: 0.002,
  heartDamageCap: 1,
} as const;

/** Tên Boss theo loại (loại = Đại Cảnh trung bình của người chơi online). Không hiện cấp trong tên (GDD 7.4). */
export const BOSS_NAMES = ['Yêu Thỏ Ma', 'Hắc Lang Vương', 'Xích Hổ Yêu', 'Thanh Xà Tinh', 'Cửu Vĩ Hồ', 'Huyền Quy Thần', 'Kim Sí Đại Bàng', 'Hắc Long Vương', 'Thiên Ma Chúa', 'Hỗn Độn Thú'] as const;

/** [PROPOSED, GDD: danh sách kỹ năng còn OPEN] Mỗi Đại Cảnh một kỹ năng; kỹ năng mới mang dấu ấn hình ảnh của mọi kỹ năng trước. */
export const SKILLS = [
  { name: 'Linh Khí Châu', color: 0x7fd4ff },
  { name: 'Cơ Thạch Chấn', color: 0xc9a46a },
  { name: 'Kim Đan Hoàn', color: 0xffd45e },
  { name: 'Anh Hỏa Liên', color: 0xff9ccf },
  { name: 'Thần Lôi Chú', color: 0xc9b8ff },
  { name: 'Hư Không Toàn', color: 0xa56bff },
  { name: 'Hợp Thể Phong', color: 0x7dffb0 },
  { name: 'Vạn Kiếm Quy Tông', color: 0xfff1a8 },
  { name: 'Thiên Kiếp Lôi', color: 0xff6b6b },
  { name: 'Tiên Quang Liên Hoa', color: 0xfffbe0 },
] as const;

/**
 * [PO 2026-11-29] Khu Tu Luyện: nơi người chơi mới xuất hiện; HP = 0 (PvP hoặc Boss) thì biến về đây, ngồi luyện công
 * hồi HP đến đầy rồi mới đi ra. Đặt ở vòng pháp trận phía dưới bên trái bản đồ (hệ 1920x1080).
 */
export const ZONE = { cx: 600, cy: 1017, rx: 125, ry: 45, regenMul: 1.5, newcomerSit: 2.5, seatDx: 30, seatDy: 18 } as const;
