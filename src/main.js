import {
  advanceTime,
  constants,
  createGameState,
  debugSetState,
  movePlayer,
  renderStateToText,
  resetRun,
  snapshot,
  startRun,
  step,
  togglePause,
} from "./game-core.js";

const modeEl = document.querySelector("#mode");
const scoreEl = document.querySelector("#score");
const highEl = document.querySelector("#high-score");
const dugEl = document.querySelector("#dug");
const treasureEl = document.querySelector("#treasures");
const enemyEl = document.querySelector("#enemies");
const eventEl = document.querySelector("#event");
const boardEl = document.querySelector("#board");

const startBtn = document.querySelector("#start-btn");
const pauseBtn = document.querySelector("#pause-btn");
const resetBtn = document.querySelector("#reset-btn");

let state = createGameState();
let rafToken = null;
let lastFrameMs = performance.now();

function entityAt(x, y) {
  if (state.player.x === x && state.player.y === y) {
    return "player";
  }
  const rock = state.rocks.find((item) => item.x === x && item.y === y);
  if (rock) {
    return rock.falling ? "rock-falling" : "rock";
  }
  const enemy = state.enemies.find((item) => item.alive && item.x === x && item.y === y);
  if (enemy) {
    return "enemy";
  }
  const treasure = state.treasures.find((item) => !item.collected && !item.hidden && item.x === x && item.y === y);
  if (treasure) {
    return "treasure";
  }
  return null;
}

function renderBoard() {
  boardEl.innerHTML = "";
  for (let y = 0; y < constants.HEIGHT; y += 1) {
    for (let x = 0; x < constants.WIDTH; x += 1) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.dataset.x = String(x);
      tile.dataset.y = String(y);

      const tunneled = state.tunnels.has(`${x},${y}`);
      tile.dataset.tile = tunneled ? "tunnel" : "earth";

      const entity = entityAt(x, y);
      if (entity) {
        tile.dataset.entity = entity;
      }

      boardEl.appendChild(tile);
    }
  }
}

function renderHud() {
  const liveEnemies = state.enemies.filter((enemy) => enemy.alive).length;
  modeEl.textContent = state.mode;
  scoreEl.textContent = String(state.score);
  highEl.textContent = String(state.highScore);
  dugEl.textContent = String(state.tilesDug);
  treasureEl.textContent = `${state.treasuresFound}/${state.treasures.length}`;
  enemyEl.textContent = String(liveEnemies);
  eventEl.textContent = state.lastEvent;
}

function renderAll() {
  renderBoard();
  renderHud();
}

function toGameLoop(nowMs) {
  const delta = nowMs - lastFrameMs;
  lastFrameMs = nowMs;
  if (state.mode === "running") {
    const steps = Math.max(1, Math.floor(delta / constants.STEP_MS));
    for (let i = 0; i < steps; i += 1) {
      step(state, constants.STEP_MS);
    }
    renderAll();
  }
  rafToken = requestAnimationFrame(toGameLoop);
}

function beginRun() {
  startRun(state);
  renderAll();
}

function handleMove(dx, dy) {
  if (state.mode === "title") {
    beginRun();
  }
  movePlayer(state, dx, dy);
  renderAll();
}

startBtn.addEventListener("click", () => {
  beginRun();
});

pauseBtn.addEventListener("click", () => {
  togglePause(state);
  renderAll();
});

resetBtn.addEventListener("click", () => {
  state = resetRun(state, false);
  renderAll();
});

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  if (key === "enter") {
    if (state.mode === "title" || state.mode === "lost" || state.mode === "won") {
      beginRun();
    }
    return;
  }
  if (key === "p") {
    togglePause(state);
    renderAll();
    return;
  }
  if (key === "r") {
    state = resetRun(state, event.shiftKey);
    renderAll();
    return;
  }
  if (key === "arrowup" || key === "w") {
    event.preventDefault();
    handleMove(0, -1);
    return;
  }
  if (key === "arrowdown" || key === "s") {
    event.preventDefault();
    handleMove(0, 1);
    return;
  }
  if (key === "arrowleft" || key === "a") {
    event.preventDefault();
    handleMove(-1, 0);
    return;
  }
  if (key === "arrowright" || key === "d") {
    event.preventDefault();
    handleMove(1, 0);
  }
});

window.advanceTime = (ms) => {
  const result = advanceTime(state, ms);
  renderAll();
  return result;
};

window.render_game_to_text = () => renderStateToText(state);
window.__runDeterministicVerification = () => {
  const probe = createGameState();
  startRun(probe);
  debugSetState(probe, {
    mode: "running",
    player: { x: 5, y: 6 },
    enemies: [{ x: 5, y: 9, alive: true }],
    rocks: [{ x: 5, y: 7, falling: false }],
    treasures: [{ x: 7, y: 6, hidden: false, collected: false }],
    tunnels: [
      { x: 5, y: 6 },
      { x: 5, y: 7 },
      { x: 5, y: 8 },
      { x: 5, y: 9 },
      { x: 6, y: 6 },
      { x: 7, y: 6 },
    ],
  });
  movePlayer(probe, 1, 0);
  movePlayer(probe, 1, 0);
  advanceTime(probe, constants.STEP_MS * 4);
  return snapshot(probe);
};

renderAll();
rafToken = requestAnimationFrame(toGameLoop);

window.addEventListener("beforeunload", () => {
  if (rafToken !== null) {
    cancelAnimationFrame(rafToken);
  }
});
