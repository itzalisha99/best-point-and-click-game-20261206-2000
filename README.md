[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/itzalisha99/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/itzalisha99/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

# Milo's Last Letter — a moth postman for the Moon

A complete, original point-and-click game that plays offline in a desktop browser from its own files. No network requests, no libraries — every picture, sound and word is drawn or written in the code.

## The story

Milo is a moth postman in the Night Post Office, a lantern-lit attic above the clouds. One letter remains: a letter addressed to the Moon herself — and dawn is coming. Deliver it before the sun rises.

## How it plays

Click a glowing thing and Milo walks there and uses it — one click does both. Click an object in the pocket strip first, then click where to use it.

The night's post, in story order:

1. **Talk to Hoot**, the owl stamp-master. He remembers everything you do — try to post the letter without a stamp and he scolds you, and remembers it.
2. **Light the dark drawer** with the Firefly Jar to find the Moon Stamp.
3. **Stamp the letter** on Hoot's desk.
4. **Oil the brass mailbox** hinge with the Honey Drop, or its squeak wakes the star-mice.
5. **Post the letter** and watch it float up to the Moon, who answers.

Plus a side puzzle: sort **3 lost letters** (Star, Cloud, Comet) into their pigeonholes for bonus moonlight, feed the star-mice honey for +15, and beat the **6-minute dawn clock**. Win screen shows score, time bonus and stars.

## Controls

- **Mouse:** click a glowing hotspot to walk there and use it; click a pocket object, then a hotspot, to use the object there.
- **Tab / Enter:** cycle hotspots and use the highlighted one.
- **1–4:** select a pocket object. **H:** hint from Hoot. **M:** mute. **Esc:** close a panel / put an object away.

## Play it

Serve `game/` with any static server and open `index.html` in desktop Chrome:

```sh
cd game && python3 -m http.server 8000
```

Or use the screenshots: `?shot=cover`, `?shot=drawer`, `?shot=stamp`, `?shot=moon` show the game's key moments.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored make.fun library, then verifies the hand-in is whole.
- `game/index.html` — the page shell.
- `game/src/config.js` — constants: palette, hotspots, items, quest steps.
- `game/src/state.js` — game state, inventory, NPC memory, score.
- `game/src/story.js` — every spoken line; Hoot's dialogue branches on what Milo did.
- `game/src/puzzles.js` — puzzle rules: item-on-hotspot uses, hotspot clicks, letter sorting.
- `game/src/paint-scene.js` — the painted Night Post Office and Milo (all code-drawn).
- `game/src/paint-ui.js` — HUD, quest log, dialogue box, pocket strip, panels, cursor.
- `game/src/input.js` — mouse and keyboard, walk-to-use orders.
- `game/src/sound.js` — synthesized WebAudio effects, no audio files.
- `game/src/shots.js` — deterministic screenshot poses.
- `game/src/main.js` — the loop, the walk, the dawn timer, the render.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `screenshots/` — 4 real renders of the game's own code in desktop Chrome.

## License

MIT — see `LICENSE`.
