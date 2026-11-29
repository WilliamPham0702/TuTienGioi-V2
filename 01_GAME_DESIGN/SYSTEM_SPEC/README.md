# System Specs — TuTienGioi

Mục đích: đặc tả đủ cụ thể để triển khai và kiểm thử. **GDD v2.0 và các spec SS-19 đến SS-23 là chuẩn hiện hành cho gameplay mới.** SS-01 đến SS-18 được giữ làm lịch sử/tham chiếu; phần mâu thuẫn đã bị superseded được ghi trong conflict report.

## Đọc trước
- [GDD Master v2.0](../GDD_MASTER_V2.md)
- [Game Flow Master v2.0](../GAME_FLOW_MASTER_V2.md)
- [Checkpoint 2026-11-29](../../00_PROJECT/TUTIENGIOI_GDD_CHECKPOINT_2026-11-29.md)
- [Conflict report](../../00_PROJECT/GDD_CONFLICT_REPORT_2026-11-29.md)

## Current v2.0 specifications

| Mã | Spec | Nội dung | Trạng thái |
|---|---|---|---|
| SS-19 | [Autonomous PvP Combat](SS-19_autonomous_pvp_combat.md) | PvP AI 1v1, target, combat formula, Tu Vi transfer, skill behavior | DRAFT |
| SS-20 | [Shared Boss Encounter](SS-20_shared_boss_encounter.md) | Boss spawn, HP snapshot, realm scaling, participation, contribution rewards | DRAFT |
| SS-21 | [Shared World & Character AI](SS-21_shared_world_character_ai.md) | Shared continent, autonomous movement, offline pause, rendering priorities | DRAFT |
| SS-22 | [LIVE UI & Leaderboard](SS-22_live_ui_leaderboard_presentation.md) | Top 10, profiles, titles, HUD, comments, hearts, camera and audio | DRAFT |
| SS-23 | [Progression, Skills & Visuals](SS-23_progression_skills_visuals.md) | Realms, minor realms, HP, stats, skills, inheritance and effects | DRAFT |

## Legacy specifications retained for traceability

| Mã | Spec | Nội dung cũ | Tình trạng |
|---|---|---|---|
| SS-01–SS-18 | Existing files in this folder | Prior 2026-11-26 game design | Historical; use only if not contradicted by v2.0 |

## Shared rules
- CONFIRMED means PO-approved; PROPOSED/TUNABLE/OPEN are not approvals.
- Do not invent numeric values. Put unapproved balance values in configuration and label them.
- All reward, Tu Vi, HP and combat changes require idempotent event/ledger handling.
- Local Simulation Mode is used before any real TikTok connector.
- No equipment and no pháp bảo.
- AI roster is ChatGPT + Claude only; GitHub is infrastructure.
