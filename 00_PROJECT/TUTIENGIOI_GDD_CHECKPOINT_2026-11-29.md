# TuTienGioi — GDD Checkpoint 2026-11-29

**Status:** DRAFT source snapshot for GDD v2.0, pending PO review.  
**Supersedes:** 2026-11-26 checkpoint only where the new decisions below conflict.  
**Latest approved decision range:** Câu 1–167 (conversation dated 2026-11-29).  
**AI roster:** ChatGPT + Claude only. GitHub is infrastructure, not an AI participant.

## 1. Product and visual direction

- TikTok LIVE interactive cultivation game in one shared persistent world.
- Characters are autonomous: AI controls movement, target selection, attacks and skills.
- Visual direction hiện hành (PO correction 2026-11-29): game 2.5D; nhân vật chibi/Anime 2.5D, thế giới tu tiên nhiều lớp có chiều sâu/parallax, hiệu ứng điện ảnh.
- One seamless continent with mountains, forests, rivers, lakes and immortal landscapes.
- Environment is scenic; no complex terrain interaction, gathering or environmental secrets.
- No equipment and no pháp bảo.
- No random world events in the current core loop; focus on cultivation, PvP and Boss.

## 2. Character and world

- TikTok User ID is unique identity; display names may duplicate.
- Character name follows TikTok display name and updates immediately.
- Character base appearance is fixed; major realm upgrades costume; realm/minor realm changes size/effects.
- All characters act simultaneously in the same world.
- Characters explore freely within a boundary, turn around at boundary, avoid one another and do not overlap.
- Higher major realm and every minor breakthrough increase movement speed.
- Higher major realm and every minor breakthrough increase character size.
- High population limits render count only; background gameplay continues for everyone.
- Render priority: active PvP and Boss participants.
- Wide camera; no zoom, split-screen or automatic follow, except confirmed short event focus for Boss spawn/death and PvP victory.
- Offline: pause all activity, time Tu Vi, HP regeneration, movement and combat; save exact state. Offline players are not PvP targets and are excluded from Boss average realm. Reconnect restores exact state. Returning players can join an active Boss immediately; PvP requires full HP.

## 3. Progression

- Major realms: Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Tiên Cảnh.
- Four minor realms per major realm: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn.
- Minor breakthrough is automatic at its Tu Vi threshold.
- Major breakthrough requires the Tu Vi threshold only.
- No breakthrough failure, no Tu Vi loss and no cooldown; surplus retained.
- Major breakthrough increases max HP and restores HP to full.
- Strength and defense increase each minor realm.
- One skill per major realm; four skill levels map to four minor realms.
- New skill inherits prior skill stats/effects; old skill is no longer independently usable.
- Skill cast displays all inherited visual signatures simultaneously.
- Minor skill-level increase changes damage only, not visuals/range.
- Single-target skills; any distance; no miss/dodge.
- Critical chance/damage depend on major realm.

## 4. Inherited progression values retained unless contradicted

### Linh Căn

| Tier | Weight | Multiplier |
|---|---:|---:|
| Tạp Linh Căn | 35% | ×1 |
| Song Linh Căn | 25% | ×2 |
| Tam Linh Căn | 18% | ×3 |
| Thiên Linh Căn | 12% | ×4 |
| Dị Linh Căn | 6% | ×5 |
| Tiên Linh Căn | 3% | ×6 |
| Thánh Thể | 1% | ×10 |

### Tu Vi sources

- Eligible LIVE time: 1 base Tu Vi per second × Linh Căn multiplier.
- Valid heart/like: 5 base Tu Vi × Linh Căn multiplier.
- New decisions add PvP win transfer and Boss damage-share rewards.
- While online and recovering from HP=0, eligible LIVE-time Tu Vi continues to accrue.
- Hearts boost HP regeneration during normal gameplay; during Boss combat this HP-regeneration boost is disabled.
- Tu Vi is permanent and separate from temporary combat buffs.

### Cumulative major-realm thresholds

| Realm | Threshold |
|---|---:|
| Luyện Khí | 1,200 |
| Trúc Cơ | 6,000 |
| Kim Đan | 24,000 |
| Nguyên Anh | 72,000 |
| Hóa Thần | 180,000 |
| Luyện Hư | 420,000 |
| Hợp Thể | 900,000 |
| Đại Thừa | 1,800,000 |
| Độ Kiếp | 3,600,000 |
| Tiên Cảnh | 7,200,000 |

Existing pill values remain inherited until a newer PO decision changes them: Tụ Khí +100; Ngưng Khí +500; Trúc Cơ +1,500; Kim Đan +5,000; Nguyên Anh +15,000; Hóa Thần +40,000.

## 5. PvP

- Auto-search starts only at full HP.
- Random valid target; no realm-strength preference.
- Move directly to target and fight at current positions; no teleport.
- 1v1; no multiple attackers on one target; no fleeing.
- Fight ends at HP=0.
- Winner receives 10% of defeated opponent's Tu Vi.
- Loser loses 5%, bounded by current minor-realm Tu Vi floor; no other loss penalty.
- Immediate rematch allowed, no cooldown.
- Winner keeps remaining HP and recovers naturally; no auto full heal.
- Loser returns to spawn and recovers; PvP eligibility only at full HP.
- Damage = Skill Combat Power − opponent Defense.
- Skill Combat Power = HP × Strength × skill coefficient.
- Defense = HP × Strength × 10.
- Exact HP input, minimum damage and skill coefficients remain OPEN.
- User-provided cast-time formula is preserved verbatim in GDD Master and requires unit/edge-case validation.

## 6. Boss

- Random spawn, average target interval about 10 minutes; no fixed clock or heart threshold.
- One Boss at a time.
- Boss HP = sum of current HP of online players at spawn; joiners do not increase it.
- Boss type chosen from average major realm of online players; exclude offline and HP=0; applies to next Boss.
- Boss stats/reward pool fixed by type; higher type is harder and gives higher rewards.
- Boss does not grow in strength during encounter.
- If nobody attacks within 10 minutes, Boss disappears. Once attacked, persists until defeated.
- Boss pauses PvP.
- All active characters move to Boss without teleport and form an expanding circle; no participant cap.
- Boss damage interaction uses Boss damage stat and a multiplier determined only by player's major realm; minor realm does not affect it. PO also said higher major realm “deals more Boss damage”; direction (damage received vs damage dealt) remains OPEN pending a clear test example.
- Boss rewards Tu Vi by damage contribution; HP=0 players retain eligibility based on contribution.
- Tu Vi from eligible LIVE time/hearts continues during Boss. Hearts pool across LIVE to boost Boss damage and skill cast speed; no HP regen boost during Boss.
- HP=0 characters recover first, cannot attack and take no Boss damage while recovering.
- Boss death: immediate reward, unique cinematic, then characters disperse and resume exploration.

## 7. Top 10, profile and titles

- Top 10 ranking score combines Tu Vi, Cảnh Giới and PvP wins with equal one-third weight.
- Top 10 updates in real time, always visible at top-right.
- Fields: rank, character name, realm, Tu Vi, PvP wins.
- Top 1: gold border, crown and gold glow.
- Top 2–10: unique rank color/effect.
- Rank changes animate smoothly; leaving Top 10 removes effect immediately.
- Search by display name; profile is view-only and shows name, realm, Tu Vi, HP, PvP wins.
- Current highest major realm players all receive special aura/icon/title.
- Historical realm titles remain permanent; show all in one row, auto-shrink, current title largest. No hiding, rotating, scrolling or multiple rows.

## 8. LIVE UI and audio

- 2.5D game scene occupies almost the entire screen; minimal HUD.
- Viewer count and total hearts at top-left.
- Top 10 at top-right.
- Hearts float lightly along left edge.
- Comments float over the 2.5D game scene from bottom to top.
- Important notices centered for 3 seconds.
- Boss HUD only Boss name and HP bar.
- Damage numbers show on Boss/player; multi-target feedback simultaneous.
- Audio: cultivation background music, environment, skill/combat, breakthrough, resurrection and Boss sounds.

## 9. Camera/cinematic details

- PvP victory: focus winner briefly, announce winner/loser and Tu Vi delta, return wide.
- Boss spawn: focus Boss for spawn cinematic, show name, return wide.
- Boss death: focus Boss for unique death cinematic and contribution reward announcement.
- Normal hit: damage number and HP bar only.
- Critical: CRITICAL label, prominent damage, skill explosion, major-realm-specific cinematic/light/camera shake.
- HP=0: realm-specific death animation; recovery/respawn cinematic completes at 100% HP.
- Minor breakthrough: unique energy circle/aura/effects by major realm and LIVE notice.
- Major breakthrough: unique cinematic per major realm, changes aura/energy/environment.
- Simultaneous breakthroughs show all effects while camera remains wide.

## 10. LIVE identity and private history

- Permanent PvP/Boss history keyed by TikTok User ID.
- PvP history: opponent, outcome and Tu Vi deltas.
- Boss history: Boss type, damage contribution and reward.
- User may ask for their own history in natural language during LIVE.
- AI may retrieve only the requester's own private history. Public profile/leaderboard remain visible.

## 11. Superseded legacy rules

The following 2026-11-26 rules are no longer current where they conflict:
- Bản checkpoint ban đầu ghi 2.5D bị thay bằng Anime 3D; đây là sai lệch đã được PO đính chính ngày 2026-11-29. Định dạng hiện hành: game 2.5D.
- Offline player-owned BOT and filler BOT population → replaced by pause/save on offline.
- Boss L1–L7 weighted spawn, 5-minute despawn for L4–L7, old item drop/quality tables and old damage-share formula → replaced by shared Boss rules above.
- PvP challenge/seat-holding/Trưởng Lão/Trưởng Phái/Tông Chủ combat as core loop → replaced by autonomous random-target 1v1 PvP.
- Hourly Top 10 ranking → replaced by real-time equal-weight three-metric ranking. Old reward split is not assumed active unless re-approved.
- Random world events/Linh Khí Triều → excluded from current core loop.
- Legacy equipment-like or pháp bảo-related content → remains excluded.

## 12. Still OPEN/TUNABLE

- Skill cast-time formula normalization and safe lower bound.
- Minimum damage when raw damage is zero/negative.
- Current HP vs max HP in Skill Combat Power.
- Skill coefficients, attack/defense/HP/critical curves.
- HP regeneration curve and time to full.
- Exact 4-minor-realm threshold allocation within each major realm.
- Exact leaderboard normalization and tie-break.
- Skill roster and visual signature catalog.
- Boss type count/mapping, stat/reward table, spawn randomization and realm multiplier scale.
- TikTok gift mapping, comment command catalog, anti-spam/moderation.
- Render population, tick rates, FPS and stress-test target.
- Economy, guild, NPC, trading and post-Tiên-Cảnh systems: not in current core loop until explicitly reconciled.



## PO correction — 2026-11-29 (supersedes visual-format wording above)

The Product Owner explicitly reaffirmed that TuTienGioi is a **2.5D game**, not a full 3D game. The earlier 3D wording in this checkpoint was an editorial/design error and is superseded. Current art direction: chibi/Anime 2.5D characters, layered cultivation scenery with depth and parallax, gameplay on a 2D plane, wide fixed camera with only brief approved cinematic focus exceptions. This correction affects visual format and rendering presentation only; all compatible gameplay decisions in this checkpoint remain unchanged.
