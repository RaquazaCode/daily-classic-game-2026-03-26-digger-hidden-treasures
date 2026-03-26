# Design Notes

## Goal
Build a deterministic Digger-inspired MVP optimized for unattended automation, with clear terminal-observable state and reproducible outcomes.

## Core Systems
- 16x12 grid where earth becomes tunnel as the player moves.
- Hidden treasure pockets that reveal only when adjacent to tunnel tiles.
- Falling rock simulation over tunnel cells with crush outcomes.
- Enemy patrol agents that chase through tunnel network at fixed intervals.
- Score, pause/resume, reset/hard reset, win/loss, and high-score persistence.

## Twist Used
`Hidden treasures` from catalog twist candidates. Treasure visibility is gated by excavation proximity to create exploration pressure.

## Controls
- `Enter`: start/restart from title or after win/loss
- `Arrow Keys` / `WASD`: move and dig
- `P`: pause/resume
- `R`: reset run
- `Shift+R`: hard reset (clear high score)
