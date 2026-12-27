# In the Shadows — skill fix prompt package for another AI

Use this file as the handoff. The owner’s verdict after several attempted
fixes is still: **“skillai vis tiek atrodo levai”** — the skills still look
bad. Do not answer with advice only. Inspect the code and assets, run the game,
fix the skill presentation/mechanics, and return an applicable patch.

## Copy-paste prompt

```text
You are fixing the skill system of “In the Shadows”, a private single-player
dark pixel-art RPG/platformer for a 390×844 phone browser. The UI text is
Lithuanian. Do not rewrite the game, change the story/names, delete saves, or
redesign unrelated systems.

First record the base commit with `git rev-parse HEAD`. Read the relevant
files listed below, inspect the actual sprite strips and their alpha bounds,
then run the game at 390×844. Test every Assassin, Archer and Mage skill at
level 10+ against single enemies, groups and a boss. Capture before/after
frames or a contact sheet for all 9 skills. If you cannot run it visually,
say that explicitly; do not claim the visuals are fixed from unit tests alone.

The current problem is not merely balance. On the owner’s phone the skills
look cheap/static/wrongly scaled: effects do not read as one coherent cast →
projectile/travel → impact → recovery sequence, the hero can look like he is
standing still while unrelated effect art flies around, and projectile/effect
sprites have repeatedly appeared at the wrong size or orientation. Fix this
from the fundamentals: sprite slicing/origin/scale/flip/rotation, animation
timing, impact timing, target geometry, cleanup and feedback.

Preserve the approved mechanics and numbers in the specification below.
Preserve existing generated character/hero sprites. Never draw a character
from code rectangles/circles. Prefer the existing generated skill/effect
strips; if a strip is unusable, prove why from its frames/alpha bounds and
either repair the slicing or supply a replacement asset plus the slicing
script. Secondary pixel shards are acceptable only as small impact feedback,
not as the main skill visual.

Return:
1. A unified diff/patch that applies cleanly to the recorded base commit
   (`git diff` output is preferred), including any new/changed asset files or
   a clear list of binary files to copy.
2. A short report: root causes found, what changed per skill, files changed.
3. Exact verification: typecheck/test/build commands and results, plus
   390×844 screenshots/contact sheet or video frames for all 9 skills.
4. Anything still not working or needing newly generated art, stated plainly.
Do not return only pseudocode or a plan.
```

## Files to give the other AI

Minimum source package (whole repo is safest, excluding `node_modules`,
`dist`, `dist-final` and old demo builds):

- `package.json`, `package-lock.json`, `tsconfig.json`, `vite.config.ts`,
  `vitest.config.ts`, `index.html`
- `src/game/skills.ts` — approved skill data, marks, timing, pure targeting
  helpers and Auto order.
- `src/game/skill-sprites.ts` — generated hero skill strips, effect strips,
  icons, frame sizes and origins.
- `src/game/animation-state.ts` — hero state machine and priorities.
- `src/game/talents.ts` — skill damage/cooldown/range/slow modifiers that
  must keep working.
- `src/scenes/step-a-scene.ts` — the live scene. Most relevant ranges at the
  time of writing (line numbers may move; search the method names):
  - skill/effect preload and animation registration: `preload`,
    `makeSkillAnims`, `playSkillSprite`
  - skill buttons and keyboard input: `buildUi`, around the `.sa-skills`
    creation and keys `1/2/3`
  - cast state and shared FX: `castAnim`, `pixelShards`, `groundMarker`,
    `targetBrackets`, `chargePixels`, `explosionPixels`
  - basic attacks/projectiles: `contextAction`, `projectile`, `shootArrow`,
    `castSpell`, `playArcherFx`, `playMageFx`, `playAssassinFx`, `hitstop`
  - marks: `marksOf`, `refreshMarkPips`, `applyMark`, `clearMarks`
  - skills: `shadowDash`, `piercingArrow`, `fireball`, `daggerFan`,
    `deathDance`, `arrowRain`, `explosiveArrow`, `frostRing`, `starfall`
  - gating/cooldown/damage: `useSkill`, `damageSkill`, `damageEnemy`,
    `floating`
  - Auto combat, movement lock and cooldown UI: `update`, especially the
    Auto skill choice and `.sa-skill-cd` refresh
- `src/style.css` — especially `.sa-skills`, `.sa-skill`, `.sa-skill-icon`,
  `.sa-skill-cd`, `.sa-skill.locked`, `.sa-elixir`, menu/panel skill icons.
- `public/assets/heroes/` — Assassin/Archer/Mage idle/run/attack strips and
  `sprites.json`. Hero frame is 112×72, origin/foot point 48,66, hero height
  about 57 px in game.
- `public/assets/skills/` — all 9 hero skill strips, Assassin/Archer/Mage
  effect strips and 9 icons.
- `public/assets/arrow.png`, `public/assets/bolt.png` if still referenced.
- `scripts/slice-assassin-skills.py`, `scripts/slice-archer-mage.py`,
  `scripts/slice-skills.py`, `scripts/reslice-effects.py` — check which are
  current before trusting them.
- `tests/skills.test.ts`, `tests/skill-icons.test.ts`,
  `tests/controls-layout.test.ts`, `tests/locations.test.ts`
- `docs/game-flow.md` for story/quest context.
- This file: `docs/skill-fix-prompt-for-other-ai.md`

Attach the owner screenshots if available. In the owner workspace they were:

- `workspace/user/files/FA063CFC-555F-486A-92CB-F42442E8F239-photo-9A29AAE0-4423-4EBF-A738-34D8CF29CFFB.jpg`
  — Assassin “Durklų vėduoklė” defect shot described below.
- `workspace/user/files/B22A0CFD-A0E7-4405-B786-CF2FCBA1D9DE-photo-238B5B3B-C65F-42EC-870D-7E5E15E23404.jpg`
  — first/approved control layout.
- `workspace/user/files/3310C17C-1B98-41EC-90A7-EFC4FB705E92-photo-847FEECE-1435-4A16-A248-E9D722A0E31B.jpg`
  — later bad layout: oversized skill buttons covering the NPC/scene.
- `workspace/user/files/628179CC-EF7E-48A2-B747-9345DDA8C455-photo-B7B19AE0-C5B2-405D-B6F6-B85F9AEA69A2.jpg`
  — skill buttons hidden behind jump/action.
- `workspace/user/files/9C04E0EA-1C31-4EDD-B5B2-64B2897B3C32-photo-275A1588-807E-4186-9182-4D1764127F9E.jpg`
  — elixir covering hero/scene and stretched-looking skill icons.

## Screenshot defects to understand

### Main skill screenshot (Assassin, level 6, Shoketh)

What the owner saw:

- Two “daggers” from Durklų vėduoklė looked like absurdly long horizontal
  swords/spears crossing much of the screen, not five short thin daggers.
- The Assassin looked static/idle beside the effect; the cast did not read as
  a spin/throw, so hero animation and projectiles felt disconnected.
- A faint ghost text “Durklų vėduoklė” floated in the sky.
- The hit Kethum flashed as a solid white blob/silhouette; its sprite and
  identity disappeared.
- Damage number and enemy were partly at the screen edge; the impact did not
  clearly land on a readable enemy.
- Overall: static picture plus numbers, not a real pixel-art RPG skill.

Attempted fixes already in the current code include much smaller projectile
scales, rotation from flight vector, red multiply hit-flash instead of white
fill, removal of the ghost skill-name text, and faster hero cast sheets. The
owner still says skills look bad, so verify the whole sequence visually
instead of assuming those scale tweaks solved it. Check every class, not only
Assassin dagger fan.

### Control/layout screenshots (do not regress)

- Approved layout: three small square skill buttons in a row above
  jump/action on the right; movement left; jump + larger action right;
  Herojus/Krepšys/Talentai/Monstrai tabs below; bottom 90 px left empty for
  the host app bar.
- Bad versions hid skills behind jump/action, made skill buttons huge enough
  to cover NPCs, stretched icons tall/narrow, and put a large elixir button
  over the hero/scene.
- Current intended geometry at 390×844: tabs end 90 px above the bottom;
  controls at `bottom:148px`; skills row right at `bottom:246px`, buttons
  54×54 px, icons 44×44 px square; elixir 44×44 px square on the left above
  movement. Keep this unless visual proof shows a better layout that still
  covers nothing important.

## Current mechanics specification — preserve these numbers

Percentages are percentages of a normal hit. Skill unlocks: skill 1 at level
2, skill 2 at level 5, skill 3 at level 10. Specialization at level 15 is a
known missing feature and is out of scope for this patch unless the owner
separately asks for it; do not silently claim it exists.

### Shared mark system

- Each class has a mark: Assassin **Kraujas**, Archer **Taikinys**, Mage
  **Šaltis**.
- A mark lasts 6 s, stacks to maximum 3, refreshes on a new application, and
  is visible above the enemy as small pips.
- The finisher detonates marks: **+50% damage per mark** (for example
  Assassin 250% → 625% at 3 marks; Archer 400% → 1000%; Mage 600% → 1500%).
- When an enemy has 3 marks and skill 3 is ready, the skill-3 button glows.
- Marks clear on enemy death/respawn and must not remain on corpses.
- Bosses cannot be fully frozen/stunned; Mage freeze only slows a boss.
- Auto combat is off by default and uses mark → strengthen → finish order
  (Mage order is skill 2 → skill 1 → skill 3). Auto must not open NPC
  dialogues.

### Assassin — fast melee, mark Kraujas

- Basic attack: three-stab series; hits 1–2 are 100%, third is 150%; a pause
  resets the series.
- 1. **Šešėlio šuolis** — 4 s cooldown. Dashes through enemies, 200% to each
  crossed enemy, applies Kraujas. If an enemy dies during the dash, cooldown
  resets. Shadow/smoke trail and a visible slash on each crossed enemy.
- 2. **Durklų vėduoklė** — 7 s cooldown. Five separate short thin daggers,
  80% each, distributed sensibly over marked/nearest enemies. Hitting an
  already bleeding enemy adds one more Kraujas stack, at most one extra stack
  from this cast per enemy. Daggers must look like daggers, not swords.
- 3. **Mirties šokis** — 14 s cooldown. Hero disappears for 1 s and is
  invulnerable, then cross-cuts enemies around him for 250% and detonates
  Kraujas. Strong hitstop/shake on the visible strike.

### Archer — ranged, mark Taikinys

- Basic attack: one thin arrow. Holding attack for 0.6 s charges it to 200%.
  Arrow is about 16 px long, 1 px shaft, about 3 px tip, no huge glow, and
  rotates with flight direction.
- 1. **Kiaurai** — 4 s cooldown. One piercing arrow through everyone in line,
  220%, applies Taikinys. Thin arrow with a restrained green trail.
- 2. **Strėlių lietus** — 9 s cooldown. 12 arrows at 50% over 2 s, falling
  from above onto marked enemies (or the group if none are marked), slowing
  them and adding Taikinys. Each arrow/impact must be readable, not a blob.
- 3. **Sprogstanti strėlė** — 14 s cooldown. Arrow sticks in, explodes after
  0.8 s for 400% around the impact, detonates Taikinys.

### Mage — slow/strong, mark Šaltis, order 2 → 1 → 3

- Basic attack: small blue flame that slightly tracks the enemy.
- 1. **Liepsna** — 5 s cooldown. Fire ball travels and explodes for 250%.
  Against an actually frozen enemy it deals +100% damage (500% total before
  other modifiers). The bonus must not trigger merely from a Šaltis mark.
- 2. **Ledo žiedas** — 9 s cooldown. Blue pixel-art ice ring around the hero,
  150%, applies Šaltis and freezes normal enemies for 1.5 s. Bosses are only
  slowed.
- 3. **Žvaigždės kritimas** — 16 s cooldown. A sign/telegraph appears, after
  1 s a star/meteor falls for 600% around the marked landing point and
  detonates Šaltis. Strong impact and screen shake; damage must land where
  the telegraph promised.

## Animation and feel requirements

Every skill needs a readable sequence:

1. **Cast/windup** — hero uses the correct generated skill/attack pose, same
   character and size as normal hero (about 57 px tall), feet anchored, no
   sliding, no duplicate hero figure left behind.
2. **Travel** — projectile/dash/ring/star moves from the correct hand/body
   point toward the actual target/landing point. Rotation and horizontal flip
   must agree; no mirrored text/artifacts, no neighbour-frame fragments, no
   magenta/green chroma residue, no clipped effect frames.
3. **Impact** — damage number, mark change, enemy flash and particles happen
   only when the visible hit lands, never on button press. Enemy flash must
   preserve the sprite silhouette/details; never a solid white blob.
4. **Recovery** — hero returns cleanly to idle/run/jump; no stuck skill pose,
   invisible hero, leftover effect node, or animation from a previous cast
   hiding/interrupting the next cast.

Shared feel rules:

- 0.05 s hitstop on the visible hit frame; slight screen shake only for
  strong skills. Hitstop must not stack or leave time scale broken.
- Cooldown is visible on the button (seconds and/or overlay using the real
  talent-adjusted cooldown). One press = one cast. Keyboard repeat and
  multi-touch must not double-cast. Movement + jump + skill multi-touch must
  keep working.
- Do not consume cooldown for a cast that cannot legally start (locked, panel
  open, dead, mining, already casting, no valid target/invalid geometry),
  unless the approved design for that skill clearly says otherwise.
- Validate range and height consistently before cast and again at impact
  where the design requires it. Dead/moved targets must not cause damage to
  corpses, effects chasing corpses, explosions centred on stale positions, or
  rain/starfall damaging enemies who clearly left the telegraphed area.
- Skill buttons show generated square icons, lock + required level when
  locked, cooldown when used, and skill-3 glow at 3 marks. Menu hero cards
  and Herojus panel keep skill icons plus short Lithuanian descriptions.
- Colours: Assassin red/black, Archer green/gold, Mage blue/violet. Hard
  pixels, `image-rendering: pixelated`, nearest-neighbour scaling. Avoid blur,
  giant glow, transparent ghost text and screen-covering effects.
- Sound effects may be kept/improved only if they already fit the existing
  sound system; visual correctness is the priority.

## Technical constraints

- Phaser + TypeScript + Vite + Vitest. Run `npm run typecheck`, `npm test`
  and `npm run build` before returning the patch.
- Preserve saves and localStorage keys. Preserve story, names, quests,
  locations, boss gates, inventory/gear/talents and Lithuanian UI.
- Do not change approved damage/cooldown/mark numbers to hide an animation
  problem. If a number truly must change, call it out separately with proof.
- Keep pure mechanics in `src/game/skills.ts` where practical and scene
  presentation in `src/scenes/step-a-scene.ts`; do not duplicate targeting,
  cooldown, mark or damage logic.
- Add or update tests for any mechanics/geometry/cooldown/mark behaviour you
  change. Visual scale/origin changes should be justified by measured sprite
  frame/alpha bounds, not guessed.
- The game world is walked continuously; do not reintroduce teleport-only
  location progression. Enemy respawn is intentionally slow (about 105 s,
  bosses 120 s, and not while the hero is nearby).
- The only campfire is in starting Orutar. Death respawn is at the current
  location’s travel tablet/map marker. Do not add campfires back.

## Acceptance checklist for the returned patch

- [ ] All 9 skills visually tested at 390×844, both facing directions.
- [ ] Assassin daggers are short/thin; Archer arrows are about 16 px with a
      1 px shaft; Mage effects are readable but not screen-covering.
- [ ] Hero cast pose, projectile origin, impact point and damage number agree.
- [ ] No white-blob enemy flash, ghost skill-name text, clipped frames,
      chroma residue, duplicate/static hero, or leftover effect nodes.
- [ ] Marks stack/expire/detonate correctly; skill-3 glow works.
- [ ] Cooldowns, locks, one-press-one-cast, multi-touch and Auto order work.
- [ ] Boss freeze is slow-only; dead/moved target cases are clean.
- [ ] Controls still match the approved layout and cover nothing important.
- [ ] Typecheck, tests and production build pass; results are included.
- [ ] Patch applies to the stated base commit and includes binary asset
      changes or an explicit binary-file list.
