# best-escape-room-game-20261221-1600

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/tronolllanj-creator/best-escape-room-game-20261221-1600/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-escape-room-game-20261221-1600)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/tronolllanj-creator/best-escape-room-game-20261221-1600/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/reward.svg)

## Overview

**THE NINTH HOUR** is an original, atmospheric point-and-click escape room game set within a moody Victorian clockmaker study at dead of night. Moonlight cuts through a tall arched window, casting long shadows across warm desk-lamp glow, polished floorboards, and intricate clockwork machinery.

Your goal is simple yet demanding: investigate the room, gather tools, solve environmental puzzles, and defeat the heavy exit door's three distinct security locks to escape into the dawn.

## The Three Locks & The Clues

The heavy wooden exit door features three independent security mechanisms:

1. **The Padlocked Chain**: Secured with a heavy steel chain. You'll need a proper cutting tool found deeper within the study.
2. **The Glowing Numeric Keypad**: Requires a three-digit code. The clue is hidden in plain sight on the large framed painting of a clock tower in the center of the room, where the painted clock face clearly indicates **9:47**.
3. **The Gold Keyhole Escutcheon**: Requires a matching antique key hidden inside the grand grandfather clock.

### Puzzle Chain Summary

- Inspect the patterned rug's curled corner to discover a **Small Key**.
- Use the small key on the locked desk drawer to open it and retrieve the **Screwdriver** and an explanatory **Note** about counting frieze motifs (moons, stars, and suns).
- Unscrew the wall vent using the screwdriver to acquire the **Crank Handle**.
- Zoom in on the Grandfather Clock, insert the crank handle, and adjust the time to **9:47** using the interface controls or arrow keys to unlock its cabinet and claim the **Gold Key**.
- Slide aside the large framed painting to reveal a hidden wall **Safe**. Enter the combination **4-2-6** (derived from counting the gold motifs in the wallpaper frieze: 4 crescent moons, 2 stars, and 6 suns) to open the safe and obtain the **Bolt Cutters**.
- Tackle the exit door's three locks in any order using your collected tools and codes.

## Controls & Interface

- **Mouse**: Click hotspots to inspect, pick up items, or open zoom views. Hover over any object to highlight it with a soft outline and read its label in the tooltip.
- **Keyboard**: Type numbers on keypads, use arrow keys for clock adjustments or safe dials, press `H` for a hint, `R` to restart, `M` to toggle sound, and `Esc` to close zoom screens or menus.
- **HUD & Inventory**: The top bar displays elapsed time, unlocked locks progress (0/3), hint tracker, and audio toggle. The bottom inventory bar holds your acquired items as distinct, labelled icons.

## Local Development & Running

No external network requests or external assets are used. Everything runs entirely in your browser via modern ES modules.

1. Clone or download this repository.
2. Serve the directory using any static file server (for example, Python's http.server or Node's http-server):
   ```bash
   python3 -m http.server 8080
   ```
3. Open `http://localhost:8080/game/` in Desktop Chrome.

## Source File Layout

- `game/index.html`: Main HTML entry point with inline styles and game canvas.
- `game/src/config.js`: Configuration, colour palette, item definitions, and puzzle codes.
- `game/src/world.js`: Pure game state management, logic, hotspots, and puzzle validation.
- `game/src/render.js`: Rich canvas rendering for the Victorian study, zoom screens, HUD, and inventory.
- `game/src/audio.js`: WebAudio procedural sound effects (chimes, clicks, cuts, unlocks).
- `game/src/input.js`: Mouse pointer and keyboard event handling.
- `game/src/main.js`: Application bootstrap, render loop, and scaling.
- `main.ts`: TypeScript build and dossier packaging script.

## License

MIT License.

<small>Created with make.fun</small>
