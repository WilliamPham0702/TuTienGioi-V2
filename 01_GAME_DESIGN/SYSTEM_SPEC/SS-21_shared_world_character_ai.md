# SS-21 — Shared World, Character AI and Presence

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** DRAFT  
**Authority:** PO decisions 50, 57–60, 122–152.

## 1. World model

**CONFIRMED**
- One shared, persistent continent for all players.
- The continent contains mountains, forests, rivers, lakes and immortal/cultivation landscapes.
- No realm-locked regions or separate maps.
- Environment is scenic; no gathering, complex terrain interaction or environmental-secret systems in the current core design.
- All characters act simultaneously in the same world.

## 2. Character identity and persistence

- TikTok User ID is the stable unique player key.
- TikTok display name is the visible character name; duplicate display names are allowed.
- If a display name changes, update the character name immediately.
- Each player has one persistent character and fixed base appearance.
- Major realm breakthrough upgrades costume automatically.
- Major and minor realms change character size/effects as specified in SS-23.
- Save identity, Tu Vi, realm, HP, PvP record, Boss contribution/history and other approved persistent state.

## 3. Autonomous behavior loop

**CONFIRMED**
- Characters move freely and continuously while online.
- AI controls movement, target selection, attack and skill choice in combat.
- If no valid PvP opponent is available, continue normal exploration/cultivation; do not trigger a special meditation cinematic.
- On reaching map boundary, turn around and explore another direction.
- Avoid other characters; no clipping or overlap.
- When a valid opponent is found and HP is full, approach directly and start PvP at current positions.
- When Boss spawns, all active characters approach Boss and arrange around it.
- After Boss death, disperse from current positions and resume exploration.

## 4. Offline and reconnect

**CONFIRMED**
- On leaving LIVE, pause all character activity: time-based cultivation, HP regeneration, movement, PvP and Boss combat.
- Persist the exact current state.
- Offline characters are not valid PvP targets and are excluded from Boss average-realm selection.
- Returning players resume the same character/state.
- If a Boss is active, a returning player may join it immediately; if PvP is available, the player must have full HP before entering.
- Do not turn offline player characters into active BOTs.

## 5. Population and rendering

**CONFIRMED**
- There is no gameplay cap on the number of player characters.
- When population is high, limit only the number of characters rendered onscreen; all players continue full background gameplay.
- Render priority: characters currently fighting PvP or Boss.
- Display all simultaneous PvP matches when possible; optimize frame rate.
- Camera remains wide and shows the entire world. No zoom, split-screen or automatic follow.

**PROPOSED technical methods**
- Frustum/occlusion culling, level of detail, instancing, animation throttling for distant characters.
- Server-side or authoritative background simulation independent of client rendering.
- Interest management may reduce replicated visual detail but must not change combat/progression outcomes.
- Define stress-test populations and FPS targets only after benchmark hardware is selected.

## 6. Movement and collision

**CONFIRMED**
- Characters naturally distribute across the map.
- Characters avoid each other and cannot overlap.
- Characters explore freely inside a defined map boundary.
- At the boundary, turn around automatically.
- Higher major realm increases movement speed.
- Each minor breakthrough increases movement speed.
- Character size grows with realm and each minor breakthrough.

**TUNABLE**
- Pathfinding algorithm, avoidance radius, turn-around behavior, exploration sampling, and speed/size curves.
- These parameters are implementation details and may be chosen by AI/engineering, provided the visible rules above remain true.

## 7. Acceptance tests

1. Two different TikTok User IDs may share a display name without profile collision.
2. Display name changes update visible character name without changing identity.
3. Character appearance base remains stable across sessions.
4. Costume upgrades on major breakthrough.
5. Online characters explore continuously and avoid overlap.
6. Map boundary causes a turn-around rather than exit or teleport.
7. Higher realm/minor realm speed and size changes are monotonic.
8. No opponent + full HP results in normal exploration, not a special meditation scene.
9. Offline state pauses; no Tu Vi/HP regen/movement/combat accrues while offline.
10. Offline character is never selected for PvP and is excluded from Boss average realm.
11. Reconnect restores exact saved state and allows Boss join when active.
12. At high population, culling changes render count only; background gameplay remains active.
13. PvP/Boss characters receive rendering priority.
14. All players remain in the same continent and no realm-locked zones exist.

## 8. Status

- **CONFIRMED:** shared continent, autonomous movement, online/offline rules, identity, rendering principles, map boundary, avoidance, character size/speed growth.
- **PROPOSED/TUNABLE:** navigation and performance algorithms/thresholds.
- **SUPERSEDED:** offline player-owned BOT activity, filler BOTs, minimum 50 population rule.
