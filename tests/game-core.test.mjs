import assert from "node:assert/strict";
import {
  advanceTime,
  constants,
  createGameState,
  debugSetState,
  movePlayer,
  renderStateToText,
  resetRun,
  startRun,
  togglePause,
} from "../src/game-core.js";

const state = createGameState(20260326);
startRun(state);

assert.equal(state.mode, "running", "run should start from title");

const digFrom = { ...state.player };
movePlayer(state, 1, 0);
assert.equal(state.mode, "running", "move should not end run");
assert.equal(state.player.x, digFrom.x + 1, "player should move one tile");
assert.equal(state.tilesDug > 0, true, "moving through earth should dig");
assert.equal(state.score >= constants.DIG_SCORE, true, "digging should award score");

debugSetState(state, {
  mode: "running",
  player: { x: 1, y: 1 },
  enemies: [{ x: 2, y: 1, alive: true }],
  rocks: [],
  treasures: [{ x: 3, y: 1, collected: false, hidden: true }],
  tunnels: [{ x: 1, y: 1 }, { x: 2, y: 1 }],
});
state.score = 0;
movePlayer(state, 0, 1);
assert.equal(state.treasures[0].hidden, false, "hidden treasure should reveal when adjacent to tunnel");

debugSetState(state, {
  mode: "running",
  player: { x: 3, y: 3 },
  enemies: [{ x: 4, y: 3, alive: true }],
  rocks: [],
  treasures: [],
  tunnels: [{ x: 3, y: 3 }, { x: 4, y: 3 }],
});
advanceTime(state, constants.ENEMY_STEP_MS);
assert.equal(state.mode, "lost", "enemy reaching player should lose run");

debugSetState(state, {
  mode: "running",
  player: { x: 5, y: 6 },
  enemies: [{ x: 5, y: 9, alive: true }],
  rocks: [{ x: 5, y: 7, falling: false }],
  treasures: [],
  tunnels: [{ x: 5, y: 6 }, { x: 5, y: 8 }, { x: 5, y: 9 }],
});
state.score = 0;
advanceTime(state, constants.STEP_MS * 4);
assert.equal(state.enemies[0].alive, false, "falling rock should crush enemy");
assert.equal(state.score >= constants.CRUSH_SCORE, true, "crush should grant score");

const pausedMode = togglePause(state);
assert.equal(pausedMode, "paused", "pause key should pause run");
assert.equal(state.mode, "paused", "pause state should stick");
togglePause(state);
assert.equal(state.mode, "running", "pause key should resume run");

const priorHigh = Math.max(state.score, state.highScore);
state.mode = "lost";
const restarted = resetRun(state, false);
assert.equal(restarted.mode, "title", "reset should return to title");
assert.equal(restarted.highScore >= priorHigh, true, "soft reset should preserve high score");
const hardReset = resetRun(restarted, true);
assert.equal(hardReset.highScore, 0, "hard reset should clear high score");

const parsed = JSON.parse(renderStateToText(state));
assert.equal(parsed.coordinate_system.origin, "top-left", "render output should describe coordinates");
assert.equal(Array.isArray(parsed.visible_treasures), true, "render output should include visible treasures");
assert.equal(typeof parsed.player.x, "number", "render output should include player position");

console.log("game-core tests passed");
