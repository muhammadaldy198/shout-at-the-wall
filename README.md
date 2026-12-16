# Shout at the Wall, Not the Beast — When the Mountain Calls

[![make.fun entry](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/muhammadaldy198/shout-at-the-wall/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/muhammadaldy198/shout-at-the-wall/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

An original ASCII roguelike for the make.fun bounty *When the Mountain Calls*.
One rule, readable in the title and the cover screenshot: **beasts charge
sound, not you.** In a canyon (echo x5) your shout is a weapon — the beast
charges the far wall and drops its guard. In deep snow (echo x1) the snow
swallows your voice and the beast finds the source: you.

## The game
- Seeded pass of **9 connected regions**, one `@`, keyboard turns (arrows/WASD).
- Each seed sets exactly one quest: recover the Echo Relic, break the Hollow
  Curse, or drive out the Old Beast, in Summit Hollow (9/9). A true cairn
  clue names the quest and the gear that prices the summit kindly.
- **24 ordinary beast kinds**, **14 gear pieces**, **5 echo terrains**
  (canyon x5, blue ice x4, pinewood x3, scree x2, deep snow x1). Terrain is
  the weapon: the same shout is safe in a canyon and suicide in snow.
- Every ordinary encounter offers **4 priced answers** — SHOUT at the wall,
  THROW VOICE across the region (it leaves, but blocks your return), HOLD
  BREATH and slip past (it still guards the way home), FEED IT until it
  leaves its guard — priced exactly by one resolver (`game/src/echo.js`):
  the forecast card is the real outcome. Prices shift with terrain echo,
  the beast's ear/temper/greed, your breath and your gear, so no answer
  dominates; `test_game.mjs` proves each answer is best somewhere across
  3,360 scenarios and 300 seeds.
- Death ends the run with its outcome. Settling the quest turns you home
  through the **changed pass**: meltwater makes quiet regions loud (+2 echo),
  spent echoes make loud regions quieter (-1), and beasts you fooled with a
  thrown voice sit on the gates you must re-cross.
- Art: original ASCII glyphs drawn in code; no asset pack, no libraries.
  Not a fork or port of any existing roguelike.

## Run
Open `game/index.html` in a desktop browser (offline, no network), or
`node test_game.mjs` for the test suite. `MAKEFUN_OUTPUT_DIR=out node main.ts`
writes the dossier hand-in.
