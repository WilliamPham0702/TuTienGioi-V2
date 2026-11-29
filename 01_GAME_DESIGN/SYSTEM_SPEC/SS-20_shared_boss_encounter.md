# SS-20 — Shared Boss Encounter

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** DRAFT  
**Authority:** PO decisions 35–50, 97–104, 137–140.

## 1. Purpose

Boss is a shared-world encounter that temporarily unifies all active players. It replaces the previous L1–L7 weighted-drop Boss design.

## 2. Spawn rules

**CONFIRMED**
- Boss appears unexpectedly/randomly, with an average target interval of about 10 minutes.
- No fixed spawn time and no fixed heart-count trigger.
- Only one Boss may be active at a time.
- Boss HP is calculated once at spawn as the sum of current HP of all players online at that moment.
- Players joining after spawn do not increase Boss HP.
- Boss type is selected using the average major realm of online players at spawn. Recalculate for the next Boss, not the active one.
- Exclude offline players and players whose HP is 0 from the average.
- Boss type has fixed HP, damage, strength and reward pool. Higher Boss types are harder and have higher rewards.
- Boss strength does not grow during the encounter.

**OPEN/TUNABLE**
- Exact random distribution around the ~10-minute average.
- Boss type count/names and mapping from average realm to Boss type.
- Exact rounding and minimum Boss HP if the sum is zero or extremely small.
- Stat/reward table per Boss type.

## 3. Boss idle timeout and persistence

**CONFIRMED**
- If nobody attacks the Boss within 10 minutes after spawn, it disappears.
- Once at least one player attacks, the Boss persists until defeated; no time limit.
- Boss HP and strength do not increase after combat starts.

## 4. World transition when Boss appears

**CONFIRMED**
1. Pause all PvP while the Boss encounter is active.
2. All active characters move directly toward the Boss; no teleport.
3. Characters arrange in a circle around the Boss.
4. Expand the circle radius as needed to fit all participants; no participant cap.
5. Once Boss is defeated, each character disperses from its current location and resumes exploration/PvP search.

New players joining during the encounter can join immediately. They do not increase the already-fixed Boss HP. Their damage contribution begins at their join/participation time.

## 5. Boss damage and player recovery

**CONFIRMED**
- The Boss damage interaction uses the Boss damage stat and a multiplier determined only by the player's major realm; minor realm does not affect the multiplier.
- PO also stated that a higher major realm “deals more Boss damage”. The direction is ambiguous: this may mean Boss damage received by the player or player damage dealt to Boss. Preserve the major-realm-only rule, but do not lock the direction until the wording is validated with a deterministic example.
- When a player reaches 0 HP, it enters recovery first.
- A recovering player cannot attack the Boss and does not receive Boss damage while recovering.
- Once HP is full, the player can rejoin the encounter.
- A player joining after spawn contributes from that point onward.
- Player HP=0 at the moment the Boss dies does not erase prior contribution.

## 6. Damage contribution and rewards

**CONFIRMED**
- Boss rewards are Tu Vi only in the current Boss design.
- Reward distribution is proportional to valid damage contribution.
- Players at 0 HP may still receive a reward based on contribution already recorded.
- If a player leaves LIVE during an active Boss, preserve their recorded contribution. If Boss dies while they are offline, they still receive the reward for that contribution.
- Rewards are granted immediately when Boss is defeated.
- Tu Vi from eligible LIVE time and hearts continues during Boss combat.
- Hearts during Boss combat increase Boss damage and skill casting speed for all players, based on pooled LIVE hearts.
- Hearts do not increase HP regeneration during Boss combat.
- After Boss death, the game returns to PvP/cultivation; incomplete HP recovery continues naturally.

**PROPOSED accounting**
- `share_i = valid_damage_i / total_valid_damage`.
- `reward_i = reward_pool_for_boss_type × share_i`.
- Use unique encounter ID and per-player contribution ledger; settlement must be atomic/idempotent.
- Define rounding remainder handling in the reward spec before implementation.

## 7. Boss presentation and UI

**CONFIRMED**
- Boss HUD shows only Boss name and HP bar.
- Do not display Boss level as part of the Boss name.
- Boss spawn: environmental cinematic, show Boss name, camera focuses Boss during spawn beat, then returns to wide world view.
- Boss attack on player: show damage number on each affected player and reduce their HP bar.
- Multi-target Boss attack: show all affected damage numbers simultaneously.
- Player attacks Boss: damage numbers float over Boss.
- Multiple player attacks: show damage numbers simultaneously.
- Boss death: unique cinematic per Boss, camera focuses Boss for death beat, spectacular death effect, then announce rewards by contribution.

## 8. Acceptance tests

1. Only one Boss can spawn at a time.
2. Spawn schedule has no fixed clock time and no heart threshold; long-run average targets about 10 minutes.
3. Boss HP equals the sum of current HP of online players at spawn.
4. Joining later does not change Boss HP.
5. Offline and HP=0 players are excluded from average realm selection.
6. Active Boss type/stats do not change when new players join or leave.
7. No attack for 10 minutes causes despawn.
8. One valid attack before timeout makes the Boss persist until killed.
9. PvP remains paused while Boss is active.
10. All active characters approach without teleport and form an expanding circle.
11. Recovering players take no Boss damage and cannot attack.
12. Contribution records begin only when the player joins the encounter.
13. Boss death rewards immediately and proportionally to valid damage.
14. HP=0 players retain eligibility based on prior contribution.
15. Pooled hearts increase Boss damage and cast speed but not HP regen.
16. Encounter settlement cannot be duplicated by reconnect/retry.
17. Spawn/death cinematics return to wide view after their event beat.

## 9. Status

- **CONFIRMED:** one Boss, spawn concept, HP formula, realm-based Boss type, idle despawn, persistence after first attack, world movement/circle, no PvP during Boss, pooled hearts, contribution rewards, presentation.
- **TUNABLE:** exact spawn randomization, Boss type table, stat/reward curves, movement formation algorithm.
- **OPEN:** exact multiplier direction/scale and reward rounding. Preserve PO's stated direction pending balance test.
- **SUPERSEDED:** old Boss L1–L7 weighted spawn, 5-minute despawn for L4–L7, old item drops/quality weights and old formula `damage share × root × 10,000 × Boss level`.
