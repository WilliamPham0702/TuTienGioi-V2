# SS-22 — TikTok LIVE UI, Leaderboard and Presentation

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** DRAFT  
**Authority:** PO decisions 51–63, 87–120, 153–167.

## 1. Layout principles

**CONFIRMED**
- The 2.5D game scene occupies almost the entire LIVE screen.
- HUD is minimal and appears only for necessary information.
- Do not cover characters, combat, Boss HP or critical gameplay information.
- The Top 10 leaderboard is permanently visible at the top-right.
- Viewer count and total hearts are shown at the top-left.
- Floating hearts appear lightly along the left edge.
- TikTok comments float directly over the 2.5D game scene, enter from the bottom and rise sequentially.
- Event notifications appear in the center and disappear after 3 seconds.

## 2. Top 10 leaderboard

**CONFIRMED**
- Fixed position: top-right.
- Always visible and updates in real time.
- Fields: rank, character name, major realm, Tu Vi and PvP wins.
- Ranking score combines three criteria with equal one-third weight: Tu Vi, Cảnh Giới and PvP wins.
- When rank changes, the character name row animates smoothly to the new position.
- Each Top 2–10 rank has a distinct color treatment.
- Top 1 has a gold border, crown icon and gold glow.
- When a player leaves Top 10, their rank effect is removed immediately.
- Re-entry receives the effect corresponding to the new rank.

**OPEN/TUNABLE**
- Exact normalization and tie-break rules. Proposed: normalize each metric to a common bounded scale across eligible players, then average equally. The exact formula must be documented and tested before lock.
- Refresh cadence and animation duration are implementation details.

## 3. Profiles and player search

**CONFIRMED**
- Search players by TikTok display name, including users outside Top 10.
- Public profile shows display name, Cảnh Giới, Tu Vi, current HP and PvP wins.
- Profile is view-only. It does not provide heart boosts or challenge actions.
- Display names can duplicate; profile identity uses TikTok User ID.

## 4. Rank and realm effects

**CONFIRMED**
- Top 1 has a unique aura/icon beside the character while holding first place. No separate transfer cinematic.
- Top 1 transfer is immediate: new Top 1 receives aura/icon; former Top 1 loses them immediately.
- Top 2–10 each receive a distinct rank identifier effect.
- Leaving Top 10 removes rank effect immediately.
- All players at the current highest major realm on LIVE receive a special aura, icon and title.
- When a new higher realm appears, existing players retain historical titles; highest-realm honor effect moves to current highest realm players.
- Historical titles appear beside player name and remain permanently in profile.
- Multiple titles appear in one row, never hidden/rotated/scrolling/multi-row.
- If space is insufficient, shrink title elements automatically.
- Current highest-realm title is largest; historical titles are smaller.
- Titles are system-generated and not player-customizable.

## 5. Comments and hearts

**CONFIRMED**
- Comments float directly over the 2.5D game scene.
- Comments appear from the bottom and rise sequentially.
- Exact lifetime, speed, concurrency limit and typography are **TUNABLE**; AI/engineering chooses values that preserve readability and do not obscure gameplay.
- Hearts float lightly along the left edge.
- Top-left HUD shows viewer count and total hearts.

## 6. Event notifications

**CONFIRMED**
- Important event notifications appear centered.
- Default display time is 3 seconds, then auto-dismiss.
- Event notifications include major realm breakthroughs, Boss spawn/death and PvP result.
- Keep notification content concise; do not cover Boss name/HP for the duration.
- If multiple events occur simultaneously, present all required information without losing events. Visual grouping/stacking is a **PROPOSED** implementation detail.

## 7. Boss and combat HUD

**CONFIRMED**
- Boss HUD shows only Boss name and HP bar.
- No Boss level in displayed name.
- Damage numbers float over Boss.
- Multi-player damage numbers can be visible simultaneously.
- When Boss damages players, show damage numbers and HP bar reduction for each affected player.
- Normal PvP hit shows damage number and HP reduction only.
- Critical and cinematic events use stronger visual feedback according to SS-19/SS-20.

## 8. Camera and world view

**CONFIRMED**
- Default camera is wide view of the entire world.
- No zoom, split-screen or automatic follow.
- Multiple PvP fights remain visible simultaneously where possible.
- Render priority goes to active PvP/Boss participants.
- Event-specific exceptions: Boss spawn/death and PvP victory may briefly focus the relevant subject, then return to wide view.
- Multiple simultaneous breakthroughs show all effects while retaining wide camera; no zoom, scene transitions or split-screen.

## 9. Audio

**CONFIRMED**
- Cultivation-themed background music.
- Environmental ambience.
- Skill and combat sound effects.
- Dedicated sounds for breakthrough, resurrection and Boss.

**TUNABLE**
- Volume hierarchy, ducking, sound concurrency, accessibility and mute controls.

## 10. Acceptance tests

1. 2.5D game scene remains the dominant screen area.
2. Top 10 remains visible at top-right with all five required fields.
3. Viewer count and hearts appear at top-left.
4. Top 1 styling includes gold border, crown and glow.
5. Top 2–10 have distinct rank styling.
6. Rank movement animates smoothly.
7. Leaving Top 10 removes rank effect immediately.
8. Highest-realm title and historical titles obey one-row shrink rules.
9. Comments rise from bottom over the 2.5D game scene.
10. Hearts float along the left edge.
11. Center event notification auto-dismisses after 3 seconds.
12. Boss HUD contains only name and HP bar.
13. Multi-target damage feedback is simultaneous.
14. Camera returns to wide view after event-specific focus.
15. UI does not obscure critical gameplay information.

## 11. Status

- **CONFIRMED:** positions, contents, always-visible Top 10, rank styling, titles, comment/heart presentation, centered event notices, 3-second notice, Boss HUD, camera rules and audio categories.
- **TUNABLE:** comment timing, animation curves, typography, sound mix and exact leaderboard normalization.
