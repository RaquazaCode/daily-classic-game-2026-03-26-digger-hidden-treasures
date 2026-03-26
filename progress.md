Original prompt: Automation: Daily Classic Game unattended nightly run with mandatory preflight, fresh game folder/repo creation, deterministic MVP, publish/deploy, and state/catalog/report/index reconciliation.

# Progress

## 2026-03-26
- Selected game: `digger` (queue rank 1, safe_unattended).
- Selected twist: `Hidden treasures`.
- Replaced prior template with deterministic Digger core logic (digging, hidden treasure reveal, enemy chase, falling rocks, scoring, pause/reset).
- Implemented required browser hooks: `window.advanceTime(ms)` and `window.render_game_to_text()`.
- Added deterministic verification helper and updated Playwright capture spec/action payload files.
- TDD cycle completed for core mechanics: wrote failing tests first, then implemented and fixed edge-case win condition.
- Verification complete: `pnpm install`, `pnpm test`, `pnpm build`, `pnpm capture` all passed.
- Playwright artifacts captured in `artifacts/playwright/` with schema-compliant action payload files.
