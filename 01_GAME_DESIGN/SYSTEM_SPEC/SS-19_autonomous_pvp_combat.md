# SS-19 — Autonomous PvP Combat

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** DRAFT  
**Authority:** PO decisions 1–34, 66–90, 105–106, 121, 132–136, 141–144.

## 1. Purpose and invariants

PvP is autonomous, continuous, and 1v1. The AI controls movement, target selection, skill choice, and attacks. Viewers influence combat through LIVE interactions such as hearts; they do not directly steer every movement.

**CONFIRMED invariants**
- Exactly one opponent per PvP match.
- A player cannot be targeted by multiple PvP opponents simultaneously.
- A character only enters PvP when its HP is full.
- No fleeing; combat ends when one side reaches 0 HP.
- Skills always hit. No dodge, miss, or movement dodge.
- No teleport to an arena; combat begins at the characters' current world positions after the attacker moves toward the target.
- No equipment or pháp bảo modifiers.

## 2. Character combat state machine

```
EXPLORING / CULTIVATING
  ├─ no valid opponent or HP < max → continue explore/recover
  └─ HP = max and valid opponent found → APPROACHING
APPROACHING
  └─ reach opponent → PVP_ACTIVE
PVP_ACTIVE
  └─ one HP reaches 0 → RESOLVING
RESOLVING
  ├─ winner → continue from current position, retain remaining HP
  └─ loser → return to own spawn point, enter RECOVERING
RECOVERING
  └─ HP = max → EXPLORING / CULTIVATING
```

- If no valid opponent exists, the character explores and cultivates normally. No special meditation animation or energy cinematic is required.
- Winner keeps remaining HP and naturally recovers while moving/exploring. It may search for another PvP opponent only at full HP.
- Loser returns to original spawn point and recovers there. It cannot PvP until HP is full.
- Tu Vi from valid non-combat sources continues during recovery while the player remains LIVE; offline pause rules override this.

## 3. Target selection and approach

**CONFIRMED**
1. Search for valid online opponents whose HP is full and who are not already engaged in PvP or Boss.
2. Randomly select among valid opponents; do not prefer weaker/stronger realms.
3. Move directly toward the selected opponent.
4. Start combat at current positions when the approach condition is met.
5. Do not teleport, relocate to an arena, or reposition both characters.

**TUNABLE**
- The exact spatial threshold for starting combat after approach.
- Search interval and pathfinding update frequency.
- Tie-breaking/retry behavior if the target becomes invalid during approach.

## 4. Combat attributes and formulas

**CONFIRMED**
- Main attributes: HP, Sức mạnh, Phòng thủ, skill power, critical chance and critical damage.
- Skill Combat Power = HP × Sức mạnh × Skill Coefficient.
- Defense = HP × Sức mạnh × 10.
- Damage = Skill Combat Power − opponent Defense.
- Attack and Defense increase at every minor realm.
- Critical chance and critical damage depend on major realm.
- Minor breakthrough upgrades the current skill's damage only; it does not change visuals or range.

**OPEN — implementation interpretation**
- Whether the HP factor in Skill Combat Power means current HP or maximum HP.
- Minimum damage and handling when raw damage is zero/negative.
- Exact critical chance and critical multiplier tables.
- Skill coefficient by skill and skill level.
- Whether Defense is subtracted before or after critical multiplier.

No guessed value may be treated as approved. These must be configurable and tested with representative low/high realm pairs before balance lock.

## 5. Skill rules

- One skill per major realm.
- Four skill levels correspond to Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn.
- Major breakthrough unlocks the next skill.
- Previous skill stats are inherited/added into the new skill; old skills are no longer independently selectable.
- The new skill's visual identity is combined with the visual signatures of every previous skill.
- On cast, all inherited effects appear simultaneously.
- Skills are single-target and may be cast at any distance.
- In PvP the target is the opponent; in Boss combat the target is Boss.

## 6. Casting time and hearts

PO-supplied formula (preserve exactly pending test):
`5 - (100% + total hearts sent during the previous 5 seconds × 1%) = skill cast time in seconds`

**OPEN:** The expression mixes seconds and percentages and may produce a zero/negative result. Do not silently rewrite it. Build test vectors, normalize units in a separate proposal, and apply a configurable lower bound only after PO review or explicit implementation acceptance.

**CONFIRMED heart effects**
- Hearts boost attack/skill strength and casting speed.
- The buff is temporary and separate from permanent Tu Vi.
- Visual feedback includes aura/energy, faster casting, and more explosive skill effects.

## 7. PvP result and Tu Vi transfer

**CONFIRMED**
- Winner receives 10% of the defeated opponent's Tu Vi.
- Loser loses 5% of their Tu Vi.
- The loss cannot reduce Tu Vi below the floor of the loser's current minor realm.
- No other PvP loss penalty.
- Immediate rematch is allowed; no PvP cooldown.
- Result announcement includes winner, loser, and Tu Vi gained/lost.
- The winner does not heal to full automatically.
- The loser remains unable to PvP until fully recovered.

**Ledger requirement (PROPOSED):** Record both sides' Tu Vi delta in one atomic match settlement with a unique match ID. Replayed settlement must not pay twice.

## 8. Feedback and camera

**CONFIRMED**
- Normal hit: show damage number and reduce HP bar only. No extra hit flash, hit animation, or camera shake.
- Critical: show CRITICAL label, prominent damage, skill explosion, and major-realm-specific cinematic effects/light/camera shake.
- PvP victory: unique cinematic based on winner's major realm; camera moves to winner for the victory beat, announces result and Tu Vi deltas, then returns to wide view.
- All PvP matches remain visible simultaneously in the world view where render budget permits.

## 9. Acceptance tests

1. A character at 99% HP never starts PvP; at 100% it can search.
2. Two eligible opponents are selected without realm-strength bias.
3. A character cannot be engaged by two PvP opponents simultaneously.
4. An attack does not miss or get dodged.
5. Combat ends only when one participant reaches 0 HP.
6. Winner receives exactly 10% of loser Tu Vi, subject to defined rounding.
7. Loser loses 5%, bounded by current minor-realm floor.
8. No other loss penalty is applied.
9. Winner retains current HP and continues moving; no full heal.
10. Loser returns to spawn and cannot PvP until full HP.
11. Immediate rematch can occur once both participants meet the full-HP rule.
12. Match settlement is idempotent; replay does not double-apply Tu Vi.
13. Combat can occur at the current map position without arena teleport.
14. Normal hit feedback does not trigger camera shake; critical and victory effects do.
15. Skill cast timing handles zero, high-heart, and malformed input safely after formula approval.

## 10. Status

- **CONFIRMED:** core state machine, 1v1, targeting principle, no flee/dodge/miss, current-position combat, HP gating, Tu Vi transfer, skill inheritance and presentation rules.
- **TUNABLE:** search cadence, approach threshold, regen rate, coefficients, critical tables, min damage.
- **OPEN:** exact interpretation of HP input, raw damage floor, cast-time formula normalization, rounding rules.
