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
  base: 0.06,
  exponent: 0.35,
  minFrac: 0.002,
  maxFrac: 0.5,
  attackInterval: 1.5, // giây giữa hai đòn
  critChance: 0.1,
  critMult: 1.5,
  spread: 0.5, // mỗi đòn nhân ngẫu nhiên trong [1-spread, 1+spread]
  maxFightSeconds: 120,
} as const;

/** [PROPOSED] Thế giới và di chuyển. Hệ tọa độ 1920x1080 (khớp bản đồ). */
export const WORLD = {
  width: 1920,
  height: 1080,
  speed: 55, // px/giây
  wanderRadius: 320,
  separationRadius: 36,
  tick: 0.1, // giây mỗi bước mô phỏng
  regenPerSec: 0.04, // % HP tối đa hồi mỗi giây khi không đánh
} as const;

/** [PROPOSED] Ghép cặp PvP. */
export const DUEL = {
  searchRadius: 420,
  meetDistance: 90,
  cooldown: 25, // giây nghỉ sau mỗi trận
  pairEvery: 1, // giây giữa các lần ghép cặp
} as const;

/** [PROPOSED OPEN-08..] Boss chung, một con mỗi lần (GDD). */
export const BOSS = {
  meanSpawnSeconds: 600,
  minSpawnGap: 180,
  fightSeconds: 45, // thời gian trung bình để cả nhóm hạ boss
  timeout: 120,
  ringRadius: 340,
  hitInterval: 3,
  hitTargets: 3,
  hitFrac: 0.3,
  rewardRatio: 0.03, // % Tu Vi bản thân cho người đóng góp từ mức trung bình trở lên
  minPlayers: 5,
} as const;
