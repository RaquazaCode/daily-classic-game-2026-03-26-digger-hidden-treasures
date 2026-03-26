# daily-classic-game-2026-03-26-digger-hidden-treasures

<div align="center">
  <p>Deterministic Digger-style mining where carved tunnels reveal hidden treasures, while rocks and enemy patrols force route planning.</p>
</div>

<div align="center">
  <p>
    <img src="./artifacts/playwright/board-start.png" alt="Title board" width="32%" />
    <img src="./artifacts/playwright/board-live.png" alt="Mining run" width="32%" />
    <img src="./artifacts/playwright/board-paused.png" alt="Paused board" width="32%" />
  </p>
</div>

## GIF Captures

- `Opening Shaft`: `artifacts/playwright/clip-opening-shaft.gif`
- `Hidden Treasure Reveal`: `artifacts/playwright/clip-hidden-treasure-reveal.gif`
- `Pause Reset Cycle`: `artifacts/playwright/clip-pause-reset-cycle.gif`

## Quick Start

```bash
pnpm install
pnpm test
pnpm build
pnpm capture
```

## How To Play

Press `Enter` to start a run, then move with `Arrow Keys` or `WASD` to dig tunnels through earth. Revealed treasures can be collected by moving over them.

## Rules

- Entering undug earth creates tunnel tiles and awards dig points.
- Hidden treasures reveal only when adjacent to carved tunnels.
- Rocks fall through tunnel space and can crush enemies or the player.
- Enemies path through tunnels toward the player on a fixed cadence.
- Run ends on enemy contact or rock crush. Collect all treasures to win.
- `P` toggles pause, `R` resets the run, and `Shift+R` clears high score.

## Scoring

- Digging a new tile: `+2`
- Treasure collected: `+150`
- Enemy crushed by rock: `+120`
- High score persists across standard resets.

## Twist

This run uses `Hidden treasures` from the catalog twist candidates. Treasure nodes start concealed and only surface when nearby tunnel carving exposes them.

## Verification

- `pnpm test`
- `pnpm build`
- `pnpm capture`
- Browser hooks:
  - `window.advanceTime(ms)`
  - `window.render_game_to_text()`

## Project Layout

- `src/game-core.js`: deterministic game state, movement rules, enemy/rock simulation, scoring, and hooks
- `src/main.js`: DOM renderer, input bindings, and verification probe
- `tests/game-core.test.mjs`: core deterministic behavior tests
- `tests/capture.spec.mjs`: Playwright capture and action payload generation
- `artifacts/playwright/`: screenshots, schema-compliant action payloads, state dump, and GIF placeholders
