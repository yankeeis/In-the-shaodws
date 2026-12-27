# In the Shadows

Private single-player dark pixel-art RPG / platformer for a phone browser
(main target viewport **390x844**), Lithuanian UI. No backend, accounts,
payments, chat or analytics - progress is saved in the browser's
`localStorage` on the device (with export/import in the menu).

Stack: **Vite + strict TypeScript + Phaser**. All audio is synthesized with
WebAudio; there are no audio files. Character art is generated pixel-art
sprite sheets in `public/assets/` - characters are never drawn from code
rectangles/circles.

## Current handoff task: fix the skills

The owner's verdict after several attempted fixes is still that the skills
look bad on his phone: effects do not read as one coherent
cast -> projectile/travel -> impact -> recovery sequence, the hero can look
static while unrelated effect art flies around, and projectile/effect
sprites have repeatedly appeared at the wrong size or orientation.

**Start here:** [`docs/skill-fix-prompt-for-other-ai.md`](docs/skill-fix-prompt-for-other-ai.md)
- full copy-paste prompt, approved mechanics/numbers for all 9 skills
(Assassin / Archer / Mage), file list, screenshot defects and acceptance
checklist. Return an applicable unified diff/patch plus 390x844
before/after frames for all 9 skills, not advice only.

Key skill files: `src/game/skills.ts` (data, marks, timing),
`src/game/skill-sprites.ts` (generated hero/effect strips, frame sizes,
origins), `src/game/animation-state.ts` (hero animation state machine),
`tests/skills.test.ts`.

## The game

- Story: in Orutar a Lamp burned and knew everyone's name. A year ago it
  went out; first the names disappeared, then the people. The hero arrives
  at the gates not remembering his own name. Full story/quest data:
  [`docs/game-flow.md`](docs/game-flow.md) - do not rename or translate the
  invented names (Orutar, Shoketh, Umdul, Nashum, Veinash, Taroth, Orume,
  Dulkan, Ziveth, Ilme, ...).
- 3 classes - Assassin (mark: Kraujas), Archer (Taikinys), Mage (Saltis) -
  each with 3 skills unlocking at levels 2 / 5 / 10, a mark system
  (6 s, max 3 marks, detonation +50% damage per mark), distinct talent
  branches, gear in 6 slots x 4 rarities upgraded to +10 at the smith.
  (In-game text uses full Lithuanian diacritics; this README is ASCII-safe.)
- World: Orutar town (NPCs, smith, trader, talents) + 4 zones
  (Shoketh -> Umdul -> Nashum -> Veinash), each split into 3 sub-locations
  in one continuous world you walk through on foot; travel tablets are
  landmarks / optional fast travel, not teleport gates. Each zone has a
  mini-boss and a boss behind a locked gate (quests + level required);
  beating a boss returns a Lamp spark and Orutar revives a little.
- 27 main quests + side quests; one main quest at a time, reward claimed
  by tapping the top quest bar. Campfire only in Orutar; death respawns at
  the current location's travel tablet. Enemy respawn is slow (105 s,
  bosses 120 s, never while the hero is nearby). NPC dialogue only opens
  within 70 px. Auto mode is **off by default** and never opens dialogues.
- Controls (phone): hold left/right bottom-left; jump + larger contextual
  action (attack / pickaxe at ore / talk near NPC) bottom-right; three
  small ~54x54 skill buttons in a row right above jump/action; small
  square elixir left above movement; bottom tabs Herojus / Krepsys /
  Talentai / Monstrai. The bottom **90 px** stays empty (host app bar).
  Desktop: A/D move, W/Space jump, J action, 1-3 skills.
- Known gaps (honest list): later-zone enemies are single-pose figures,
  not full 6x3 animation sheets; sub-location backgrounds reuse zone
  layers with palettes/tints rather than 12 unique backgrounds; hero
  hurt/death frames are missing (tint/fall fallback); level-15
  specializations are specified but not implemented; skill visuals are
  the open problem described above. The owner's phone screenshot is the
  deciding test - unit tests alone do not prove visuals.

## Run / build / test

```sh
npm install
npm run dev          # http://localhost:5173
npm run typecheck    # tsc --noEmit
npm test             # vitest run
npm run build        # tsc + vite build -> dist/
```

Phone over Wi-Fi: `npm run dev -- --host`, open the printed Network URL on
the phone (same Wi-Fi). Production: serve the contents of `dist/` from any
static host over HTTPS (service worker / offline PWA needs a secure
context). Keep the same URL on the phone or the `localStorage` save will
look empty; use menu export/import to move saves.

## Repository layout

- `src/` - game code (`src/game/` systems incl. skills/animation,
  `src/data/` story/quest/enemy data, `src/scenes/`, `src/ui/`)
- `public/assets/` - all sprite sheets, backgrounds, icons, fonts
  (binary PNG/WebP/TTF; required to run or visually fix the game)
- `scripts/` - Python sprite slicing/realigning scripts used to produce
  the strips in `public/assets/`
- `tests/` - Vitest suite
- `docs/` - game flow spec + skill-fix handoff prompt
- `ASSETS.md`, `CREDITS.md` - asset provenance and licences

Excluded from this repo: `node_modules/`, `dist/`, `dist-final/`, old demo
builds, `old/`, `screenshots/`, `reference/`.
