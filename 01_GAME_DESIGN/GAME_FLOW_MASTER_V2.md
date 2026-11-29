# TuTienGioi — Game Flow Master v2.0

| Trường | Giá trị |
|---|---|
| Phiên bản | 2.0 |
| Ngày | 2026-11-29 |
| Nguồn chuẩn | `GDD_MASTER_V2.md` và `SS-19` đến `SS-23` |
| Trạng thái | DRAFT — chờ PO review |

## 1. Luồng tổng thể

```
TikTok LIVE viewer joins
  → Resolve TikTok User ID
  → Create or restore persistent character
  → Show character name + current realm (normal entry)
  → Explore shared continent / cultivate
       ├─ No valid PvP target OR HP not full → keep exploring/recovering
       └─ HP full + valid target → approach → 1v1 PvP
             ├─ Win → +10% defeated opponent Tu Vi
             │         retain current HP, keep moving, recover naturally
             └─ Lose (HP 0) → -5% Tu Vi (realm-minor floor)
                       return to spawn, recover, then explore again
  → Random shared Boss spawn (average target ~10 minutes)
       → Pause PvP
       → Active characters move to Boss (no teleport)
       → Arrange in expandable circle
       → Boss combat; hearts boost pooled damage/cast speed
       → HP 0 characters recover, cannot attack/take Boss damage
       → Boss defeated → distribute Tu Vi by damage contribution
       → Death cinematic/reward announcement
       → Players disperse and resume exploration/PvP
  → Top 10 updates in real time; titles/rank effects update
  → Viewer leaves LIVE → save and pause all character activity
  → Viewer returns → restore exact state; join active Boss or wait for full HP for PvP
```

## 2. Join and identity

- TikTok User ID is the unique persistent identity.
- Display name becomes character name and may duplicate another player's display name.
- Display name changes update the visible character name immediately.
- New character appears normally with name and realm; no welcome cinematic.
- Returning player receives the same character and saved state.

## 3. Exploration and cultivation

- All online characters move freely in the same seamless continent.
- Characters are distributed naturally; avoid collisions and overlap.
- At map boundary, character turns around.
- If no PvP target is available, character continues normal exploration/cultivation. No special meditation cinematic.
- Tu Vi sources: eligible LIVE time, hearts, PvP victory transfer, Boss contribution rewards, and previously approved sources that remain compatible.
- Temporary combat buffs do not change permanent Tu Vi.

## 4. PvP

- Search only for valid online targets.
- Start PvP only at full HP.
- Select randomly without realm-strength preference.
- Move directly to target; fight at current positions, no teleport.
- 1v1; no multiple attackers on one target.
- No flee, dodge or miss; fight until HP 0.
- Winner gets 10% of loser Tu Vi; loser loses 5%, bounded by current minor-realm floor.
- Winner keeps HP and continues moving; loser returns to spawn and recovers.
- Immediate rematch allowed after eligibility conditions are met.
- Result shows winner, loser and Tu Vi delta.

## 5. Boss encounter

- Boss spawns randomly with average target interval around 10 minutes.
- One Boss at a time; no fixed clock time or heart threshold.
- Boss HP fixed at spawn as sum of current HP of online players.
- Boss type is selected from average major realm of online, non-zero-HP players; offline/HP0 excluded.
- New joiners do not increase Boss HP.
- PvP pauses; all active characters approach Boss and form an expanding circle.
- Boss disappears after 10 minutes without any attack. After first attack, it persists until killed.
- Contribution begins when each player joins.
- Hearts pool across LIVE and boost Boss damage/casting speed; no HP regen boost.
- HP0 players recover first and do not take Boss damage while recovering.
- Boss rewards Tu Vi by damage contribution, including players who are HP0 at kill if they had contribution.
- On kill, reward immediately, show Boss death cinematic and contribution reward notice; players disperse.

## 6. Top 10, profile and titles

- Top 10 is realtime and always visible in top-right.
- Score uses equal one-third weighting for Tu Vi, major realm and PvP wins.
- Fields: rank, name, realm, Tu Vi, PvP wins.
- Top 1: gold border, crown and gold glow; Top 2–10 each distinct rank color/effect.
- Rank row moves smoothly on change; rank effect removed immediately on leaving Top 10.
- Profile is view-only and searchable by display name.
- Current highest realm players get special title/aura/icon; older holders retain historical titles.
- Titles remain in one row and shrink to fit.

## 7. LIVE presentation

- World occupies nearly full screen; minimal HUD.
- Viewer count and total hearts at top-left.
- Top 10 fixed top-right.
- Hearts float lightly at left edge.
- Comments float over the 2.5D game scene from bottom to top.
- Important event notices appear in center for 3 seconds.
- Boss HUD: Boss name + HP bar only.
- Default camera is wide; no zoom, split-screen or auto-follow.
- Exception: Boss spawn/death and PvP victory can focus the subject briefly, then return wide.
- Multiple PvP matches remain visible simultaneously where render capacity permits.
- Multiple breakthroughs display effects simultaneously without camera zoom or split screen.

## 8. Offline and reconnect

- Leaving LIVE pauses time-based Tu Vi, HP regeneration, movement and combat.
- Save exact character state.
- Offline players are not PvP targets and are excluded from Boss average realm.
- Returning player restores exact state.
- If Boss is active, returning player may join immediately; if PvP is available, require full HP.

## 9. Event and persistence ledger

- Persist all realm/HP/Tu Vi changes, PvP results, Boss contribution/rewards, rank/title changes and reconnect checkpoints.
- Use unique IDs for LIVE events, matches and Boss encounters to prevent duplicate processing.
- AI history answers only the requesting player's private history; never expose another player's private record.
- AI narration must be grounded in recorded events and may not fabricate outcomes/rewards.

## 10. Required test journeys

### Journey A — New viewer to first PvP
Join → identity → normal character appearance → cultivation → full HP → random target → approach → PvP → result and Tu Vi settlement → winner/loser recovery loops.

### Journey B — Boss event
Multiple online characters with varied HP → Boss spawn → HP sum snapshot → average realm selection → approach and circle → pooled hearts → simultaneous damage feedback → Boss death → proportional Tu Vi rewards → disperse.

### Journey C — Offline/reconnect
Player leaves during exploration/PvP/Boss → save and pause → offline player excluded from targets and Boss average → rejoin → exact restore → join active Boss or wait for full HP for PvP.

### Journey D — Leaderboard/title
Three metrics change → equal-weight rank score recalculated → Top 10 moves smoothly → Top 1 styling transfer → historical realm title retained and new highest title assigned.

### Journey E — High population
All gameplay continues in background → render only prioritizes visible combat/Boss characters → no duplicate PvP target → no character overlap → camera stays wide.

