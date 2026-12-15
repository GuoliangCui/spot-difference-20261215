# Harborlight Twins — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/GuoliangCui/spot-difference-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/GuoliangCui/spot-difference-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400)

A spot-the-difference game with three hand-painted scenes, drawn entirely
in code on canvas — no images, no network requests, opens and plays
offline in a desktop browser.

## The scenes

1. **Harbor at Dusk** — a lighthouse, a scarlet sail, lantern posts, a
   pier cat and a jumping fish under a gold moon.
2. **Pinewood Cottage** — morning sun, chimney smoke, a fox, an owl in
   the big pine and ducks on the pond.
3. **Snowlight Village** — northern lights, a market stall, a snowman
   and a decorated pine under falling snow.

Each scene hides **7 differences** between the original and its twin:
things that changed colour, vanished, or flipped. Found spots are ringed
in red and gold on **both** pictures, the HUD counts how many are still
hidden, and progress dots fill as you go.

## How to play

| Input | Action |
| --- | --- |
| Click either picture | Mark a difference |
| `H` / Hint button | Pulsing hint circle (−40 points) |
| `P` | Pause |
| `1`–`3` | Jump to a scene |

A wrong click shakes the picture, flashes a red ✕ and adds 5 seconds.
Consecutive finds build a combo bonus. Finish a scene for a time bonus
and a 1–3 star rating, then move on to the next scene. Synth sound
effects via WebAudio; every pixel is canvas code in `game/src/scene.js`.

## Run it

```sh
node serve.ts          # serves game/ on http://localhost:8080
# or open game/index.html with any static file server
```

Hand-in (what the grader runs):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshot staging: `game/index.html?shot=play|forest|snow|win`
(see `shots.json`).

## License

MIT — see `LICENSE`. `vendor/makefun-game.ts` comes from the make.fun
competition kit starter, unchanged.
