# GDD Conflict Report — Transition to v2.0 (2026-11-29)

## 1. Authority

The 2026-11-29 PO decisions through Question 167 are newer than the 2026-11-26 checkpoint. This report records direct conflicts. Unrelated earlier decisions remain inherited only where they do not conflict.

## 2. Resolved conflicts

| ID | Legacy source/rule | New PO decision | Resolution |
|---|---|---|---|
| C2-01 | Checkpoint/GDD 1.0: 2.5D anime character target | Bản hợp nhất ban đầu diễn giải sai thành Anime 3D + thế giới 3D | **ĐÃ ĐÍNH CHÍNH 2026-11-29:** PO xác nhận lại game 2.5D; giữ định dạng 2.5D, không dùng 3D toàn phần. |
| C2-02 | SS-01/SS-13: offline player characters become active BOTs; filler BOTs maintain minimum 50 | Câu 50/60: leaving LIVE pauses all activity; offline players are not PvP targets or part of Boss realm average | **SUPERSEDED.** Pause/save; no offline BOT activity or filler population rule in current loop. |
| C2-03 | SS-03: Boss L1–L7 weighted random, special 5-minute despawn, old item drops and old Tu Vi formula | Câu 35–49: random shared Boss ~10-minute average; HP snapshot from online players; type by average major realm; 10-minute no-attack despawn; after first attack persists; contribution reward | **SUPERSEDED.** SS-20 is current Boss authority. |
| C2-04 | SS-08: challenge/seat combat based on Chiến Lực ±10%, guild/sect roles and assist window | Câu 1–17 and 66–90: autonomous random-target 1v1, full-HP eligibility, no flee/dodge/miss, HP depletion, Tu Vi transfer/loss | **SUPERSEDED for core combat.** Retain old role/challenge material only as historical; not part of current PvP loop. |
| C2-05 | GDD 1.0: Tu Vi never decreases | Câu 6/14: PvP winner receives 10%, loser loses 5% bounded by minor-realm floor | **SUPERSEDED in PvP context.** Other sources remain additive. |
| C2-06 | SS-04: hourly Top 10, rank by realm then Tu Vi, reward split | Câu 51–53 and 154–162: realtime score with equal thirds for Tu Vi, realm and PvP wins; permanent visible Top 10 | **SUPERSEDED for ranking.** Old reward distribution is not assumed active in v2.0. |
| C2-07 | Checkpoint: random world events and player-triggered events; Linh Khí Triều | Câu 151: no random world events; focus on cultivation, PvP and Boss | **SUPERSEDED for core loop.** Do not spawn unrelated random events. |
| C2-08 | SS-07 camera event queue may focus/track Boss as long-duration event | Câu 96/98/99/106/126: default wide camera; explicit brief focus only for defined cinematics; no zoom/split/auto-follow during regular world simulation | **UPDATED.** Use wide camera as default with specified cinematic exceptions. |
| C2-09 | GDD 1.0: profile and public leaderboard data model incomplete/different | Câu 54–63: display-name search, public profile fields, private history access by TikTok User ID | **UPDATED.** SS-22 and GDD Master v2 are current. |
| C2-10 | Older art/UI docs describe static 2.5D, dense panels or other screen layout | Câu 153–167: cảnh game 2.5D gần full-screen, Top 10 fixed top-right, viewer/hearts top-left, floating comments/hearts, centered 3s notices | **Cập nhật:** giữ định dạng cảnh 2.5D; áp dụng bố cục UI đã xác nhận trong SS-22, không suy diễn thành thế giới 3D toàn phần. |
| C2-11 | Old character progression did not define four minor realms consistently | Câu 65 and 20–34: four minor realms per major realm; skills level 1–4 by minor realm | **UPDATED.** Keep old major-realm thresholds as inherited values; minor threshold distribution remains tunable. |
| C2-12 | Legacy art assets/content may include equipment, pháp bảo, or old role systems | Prior explicit PO exclusion of equipment and pháp bảo, reaffirmed in current design | **EXCLUDED.** No equipment or pháp bảo. |
| C2-13 | Prior combat/progression specs do not include heart-driven HP regeneration or Tu Vi accrual during online recovery | Câu 3 and 91: hearts boost HP regen outside Boss; online recovery still gains Tu Vi; Boss disables heart-based HP regen | **UPDATED.** Add to SS-23; no numeric regen rate is approved. |

## 3. Decisions retained from 2026-11-26 where compatible

- Linh Căn weights/multipliers.
- Base Tu Vi from eligible LIVE time and valid hearts/likes.
- Existing major-realm names and cumulative thresholds.
- Fixed pill Tu Vi values, pending source/mapping compatibility.
- Automatic breakthrough, no failure/cooldown, preserve surplus.
- No equipment and no pháp bảo.
- Persistent player identity and exact reconnect state.
- Vietnamese-first LIVE presentation and event-grounded AI narration.
- No real TikTok connector or new spend without PO approval; local simulation is allowed.
- ChatGPT + Claude only; Copilot is not part of project AI roster.

## 4. Legacy areas that are not automatically current

These systems appear in GDD 1.0 but are not established by the 167 current decisions. Do not assume they are part of the new MVP until they are reconciled:
- Tông môn seats, Trưởng Lão/Trưởng Phái/Tông Chủ challenge system.
- Guild/sect structure and NPC/quest catalogue.
- Trading, marketplace and old economy sinks.
- Boss item drops and old Boss reward pools.
- Hourly Top 10 reward distribution.
- Linh Khí Triều and unrelated random world events.
- Old offline BOT population and AI behavior.

They remain historical/backlog references, not confirmed v2 core requirements.

## 5. No silent changes

This report does not rewrite historical decision rows or delete legacy documents. It defines which version is authoritative for the new design. Any further change must be recorded as a new PO decision.
