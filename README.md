[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mohamad824/best-spot-the-difference-game-20261215-0400-v2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/mohamad824/best-spot-the-difference-game-20261215-0400-v2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# PRISM PAIRS — 3D Twin Diorama Hunt

A spot-the-difference game where the two pictures are living 3D dioramas.
Each level renders the same low-poly world twice, side by side, with a
hand-written WebGL renderer — and one twin is lying: objects vanish, change
color, move, grow, spin, lamps go dark, or something appears from nowhere.

## Play

- Click a difference in **either** twin; rings mark both sides with a pop.
- Fast finds build a **combo** (each streak step adds +25). Wrong clicks
  cost **5 seconds** and shake the panel.
- **Hints** (3 per level) pulse a dashed ring around a hiding difference.
- Beat the timer to earn up to **3 stars**; progress unlocks the campaign map.
- Keys: `H` hint, `R` restart, `P` pause, `M` map.

## Content

12 levels across 6 hand-built worlds — Harbor Dawn, Alpine Village, Desert
Oasis, Neon Night Market, Cherry Garden, Arctic Camp — then an encore lap
with more differences (5 → 10 per level). Differences are seeded per level,
so every hunt is fair, repeatable, and screenshot-stable. Ambient snow,
petals, and sparkles drift identically through both twins; all sound is
synthesized with WebAudio. No libraries, no network, no build step.

## Run

```sh
node serve.ts          # http://localhost:8080
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts   # hand-in + dossier
```

## Layout

- `game/src/renderer.js` — WebGL1 renderer, primitive meshes, matrices
- `game/src/scenes.js` — the six diorama builders
- `game/src/differences.js` — seeded difference picking and mutations
- `game/src/game.js` — state machine, picking, scoring, render loop
- `game/src/hud.js` — counter, markers, particles, campaign map
- `game/src/audio.js` — WebAudio synth effects

MIT licensed. Original code, art, and names.
