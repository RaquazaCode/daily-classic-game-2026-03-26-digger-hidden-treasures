# Implementation Plan

1. Scaffold a deterministic Digger board with fixed-step simulation (`STEP_MS=100`) and no runtime randomness.
2. Implement movement + digging, tunnel carving, hidden-treasure reveal, and treasure collection scoring.
3. Implement falling-rock physics and enemy pathing through tunnels with deterministic cadence.
4. Add run states (`title`, `running`, `paused`, `won`, `lost`) with pause/reset/hard-reset controls.
5. Expose browser hooks (`window.advanceTime`, `window.render_game_to_text`) and deterministic verification probe.
6. Add Node tests for core rules and Playwright capture with web_game_playwright_client action payload schema.
7. Verify `pnpm install`, `pnpm test`, `pnpm build`, and `pnpm capture` before publish and deployment steps.
