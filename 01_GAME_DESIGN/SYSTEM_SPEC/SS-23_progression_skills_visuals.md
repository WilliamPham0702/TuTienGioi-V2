# SS-23 — Progression, Skills, HP and Visual Growth

**Version:** 2.0 · **Date:** 2026-11-29 · **Status:** DRAFT  
**Authority:** PO decisions 2–3, 18–34, 64–65, 87–94, 107–120, 141–152.

## 1. Realm structure

**CONFIRMED**
- Major realms follow traditional cultivation progression: Luyện Khí → Trúc Cơ → Kim Đan → Nguyên Anh → Hóa Thần → Luyện Hư → Hợp Thể → Đại Thừa → Độ Kiếp → Tiên Cảnh.
- Each major realm has four minor realms: Sơ Kỳ, Trung Kỳ, Hậu Kỳ, Viên Mãn.
- Minor breakthrough is automatic when its Tu Vi threshold is reached.
- Major breakthrough requires only the major-realm Tu Vi threshold.
- Tu Vi surplus is retained.
- No breakthrough failure, no Tu Vi loss and no cooldown.
- Major breakthrough increases max HP and instantly restores HP to full.

**INHERITED-CONFIRMED thresholds** from the 2026-11-26 checkpoint remain in force unless the new PO decision changes them:
Luyện Khí 1,200; Trúc Cơ 6,000; Kim Đan 24,000; Nguyên Anh 72,000; Hóa Thần 180,000; Luyện Hư 420,000; Hợp Thể 900,000; Đại Thừa 1,800,000; Độ Kiếp 3,600,000; Tiên Cảnh 7,200,000.

**TUNABLE:** distribute each interval between major thresholds into four minor realms; do not change the cumulative major thresholds without PO approval.

## 2. Core attributes

**CONFIRMED**
- Character has HP, Sức mạnh, Phòng thủ and skills.
- Attack/strength and defense increase at every minor realm.
- HP and combat power grow with progression.
- Critical chance and critical damage depend on major realm.
- Higher major realm moves faster.
- Each minor realm breakthrough also increases movement speed.
- Character size increases with major realm and with each minor breakthrough.

**TUNABLE:** exact attribute curves and coefficients.

## 3. Tu Vi sources

**CONFIRMED from current decisions**
- LIVE watch/participation time.
- TikTok hearts.
- PvP victory reward: 10% of defeated opponent's Tu Vi.
- Boss reward according to damage contribution.

**INHERITED-CONFIRMED**
- Base cultivation: 1 Tu Vi per eligible LIVE second × current Linh Căn multiplier.
- Valid heart/like: 5 base Tu Vi × current Linh Căn multiplier.
- Existing seven-tier Linh Căn table and fixed pill Tu Vi values remain inherited unless explicitly superseded.

Tu Vi progression is permanent and distinct from temporary combat buffs.

## 4. HP lifecycle

**CONFIRMED**
- A character may start PvP only at full HP.
- Winner retains remaining HP and recovers naturally; no automatic full heal.
- Loser at 0 HP returns to original spawn point and recovers there.
- A character at 0 HP cannot PvP until full.
- While still online and recovering after HP reaches 0, eligible LIVE-time Tu Vi continues to accrue.
- Hearts increase HP regeneration during normal gameplay; this HP-regeneration boost is disabled during Boss combat.
- During Boss encounter, HP=0 characters recover first; they cannot attack and do not take Boss damage while recovering.
- After Boss death, incomplete recovery continues.
- Offline pause: no HP regeneration while away from LIVE.
- Major breakthrough fully restores HP.

**TUNABLE:** HP regeneration rate and the exact recovery curve. Do not assume an unapproved numeric rate.

## 5. Skill progression

**CONFIRMED**
- Exactly one skill is unlocked per major realm.
- Each skill has four levels corresponding to the four minor realms.
- Minor breakthrough upgrades the current skill's damage only; visuals/range do not change.
- Major breakthrough unlocks the next skill.
- Previous skill stats/effects are inherited into the new skill; old skill is not separately selectable.
- New skill visual combines its own signature with all previous skill signatures.
- Inherited effects appear simultaneously on cast.
- Skills are single-target and can cast at any distance.
- Skills always hit; no miss/dodge.

**TUNABLE:** skill names, art, coefficients, cast timing and progression data.

## 6. Visual progression and effects

**CONFIRMED**
- Each minor breakthrough: unique energy-circle/aura/effect presentation by major realm, plus LIVE notice.
- Each major breakthrough: unique cinematic per major realm; visible change in aura, energy and environment. Must be clearly different from minor breakthrough.
- Multiple breakthroughs at once: all cinematic effects appear simultaneously; keep camera wide, no zoom, transitions or split screen.
- HP=0: unique death animation by major realm.
- Recovery/respawn: unique cinematic by major realm with energy/aura; revival completes at 100% HP.
- PvP victory: cinematic unique to winner's major realm.
- Normal hit: damage number and HP bar only.
- Critical: CRITICAL label, prominent damage, skill explosion, major-realm-specific cinematic light/effects/camera shake.
- First appearance in LIVE: ordinary entry with name and realm; no special cinematic.
- If no PvP target exists: continue normal movement/cultivation without special meditation/energy effects.

## 7. Highest realm and historical titles

**CONFIRMED**
- Every player currently at the highest major realm on LIVE receives special aura/icon/title.
- When a higher major realm appears, previous players keep historical title.
- Current highest-realm honor effect moves to players at the new highest realm.
- Historical titles remain permanent and appear beside character name.
- Multiple titles stay on one row; auto-shrink to fit, no hide/rotate/scroll/multiple rows.
- Current highest title is largest; historical titles are smaller.
- System controls title display/order; no player customization.

## 8. Audio

**CONFIRMED**
- Cultivation background music and environmental sounds.
- Skills/combat sound.
- Dedicated breakthrough, resurrection and Boss sounds.

## 9. Acceptance tests

1. Each major realm has four minor realms in the required order.
2. Major realm thresholds match inherited confirmed table.
3. Tu Vi surplus carries across any number of breakthroughs.
4. Major breakthrough instantly restores HP to max.
5. Minor breakthrough increases strength, defense, movement speed and character size.
6. Major breakthrough unlocks exactly one new skill.
7. Current skill level maps to minor realm 1–4.
8. Previous skill stats/effects are inherited; old skill is not independently selectable.
9. All inherited visual signatures display simultaneously on cast.
10. Minor skill upgrade changes damage only.
11. HP=0 animation/recovery is realm-specific.
12. Revival is complete at 100% HP.
13. Highest-realm title transfers without deleting historical titles.
14. Titles remain one row and shrink to fit.
15. Offline state stops time-based progression and HP regeneration.

## 10. Status

- **CONFIRMED:** realm order, four minor realms, automatic breakthrough, HP restore, progression attributes, skill inheritance, effects, titles, audio categories.
- **INHERITED-CONFIRMED:** existing cumulative thresholds, Linh Căn weights/multipliers, time/heart Tu Vi and fixed pills.
- **TUNABLE:** minor thresholds, stat curves, HP regen, skill coefficients, art/audio details.
