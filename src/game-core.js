export const constants = {
  WIDTH: 16,
  HEIGHT: 12,
  STEP_MS: 100,
  ENEMY_STEP_MS: 300,
  DIG_SCORE: 2,
  TREASURE_SCORE: 150,
  CRUSH_SCORE: 120,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function makeKey(x, y) {
  return `${x},${y}`;
}

function makeTunnelSet(points) {
  const set = new Set();
  for (const point of points) {
    set.add(makeKey(point.x, point.y));
  }
  return set;
}

function cloneTreasures(treasures) {
  return treasures.map((treasure) => ({ ...treasure }));
}

function cloneRocks(rocks) {
  return rocks.map((rock) => ({ ...rock }));
}

function cloneEnemies(enemies) {
  return enemies.map((enemy) => ({ ...enemy }));
}

function createInitialState() {
  return {
    mode: "title",
    elapsedMs: 0,
    enemyClockMs: 0,
    score: 0,
    highScore: 0,
    tilesDug: 0,
    treasuresFound: 0,
    lastEvent: "Press Enter to start mining",
    player: { x: 1, y: 1 },
    tunnels: makeTunnelSet([{ x: 1, y: 1 }]),
    rocks: [
      { x: 5, y: 3, falling: false },
      { x: 10, y: 4, falling: false },
      { x: 12, y: 8, falling: false },
    ],
    enemies: [
      { x: 13, y: 2, alive: true },
      { x: 13, y: 9, alive: true },
    ],
    treasures: [
      { x: 3, y: 2, hidden: true, collected: false },
      { x: 8, y: 4, hidden: true, collected: false },
      { x: 6, y: 9, hidden: true, collected: false },
      { x: 13, y: 7, hidden: true, collected: false },
    ],
  };
}

function isInside(x, y) {
  return x >= 0 && y >= 0 && x < constants.WIDTH && y < constants.HEIGHT;
}

function findRock(state, x, y) {
  return state.rocks.find((rock) => rock.x === x && rock.y === y);
}

function findLiveEnemy(state, x, y) {
  return state.enemies.find((enemy) => enemy.alive && enemy.x === x && enemy.y === y);
}

function findTreasure(state, x, y) {
  return state.treasures.find((treasure) => !treasure.collected && treasure.x === x && treasure.y === y);
}

function isTunnel(state, x, y) {
  return state.tunnels.has(makeKey(x, y));
}

function addTunnel(state, x, y) {
  const key = makeKey(x, y);
  if (!state.tunnels.has(key)) {
    state.tunnels.add(key);
    state.tilesDug += 1;
    state.score += constants.DIG_SCORE;
  }
}

function canFallInto(state, x, y) {
  if (!isInside(x, y)) {
    return false;
  }
  if (!isTunnel(state, x, y)) {
    return false;
  }
  if (findRock(state, x, y)) {
    return false;
  }
  return true;
}

function applyTreasureRules(state) {
  for (const treasure of state.treasures) {
    if (treasure.collected || !treasure.hidden) {
      continue;
    }
    const adjacent = [
      { x: treasure.x + 1, y: treasure.y },
      { x: treasure.x - 1, y: treasure.y },
      { x: treasure.x, y: treasure.y + 1 },
      { x: treasure.x, y: treasure.y - 1 },
    ];
    if (adjacent.some((cell) => isTunnel(state, cell.x, cell.y))) {
      treasure.hidden = false;
      state.lastEvent = "Hidden treasure revealed";
    }
  }
}

function collectTreasureAtPlayer(state) {
  const treasure = findTreasure(state, state.player.x, state.player.y);
  if (!treasure) {
    return;
  }
  treasure.collected = true;
  treasure.hidden = false;
  state.treasuresFound += 1;
  state.score += constants.TREASURE_SCORE;
  state.lastEvent = "Treasure collected";
}

function setLoss(state, reason) {
  state.mode = "lost";
  state.lastEvent = reason;
}

function checkWin(state) {
  if (state.treasures.length === 0) {
    return;
  }
  const remaining = state.treasures.some((treasure) => !treasure.collected);
  if (!remaining && state.mode === "running") {
    state.mode = "won";
    state.lastEvent = "All treasures secured";
  }
}

function updateHighScore(state) {
  state.highScore = Math.max(state.highScore, state.score);
}

function dropRocks(state) {
  for (const rock of state.rocks) {
    const nextY = rock.y + 1;
    if (!canFallInto(state, rock.x, nextY)) {
      rock.falling = false;
      continue;
    }

    rock.y = nextY;
    rock.falling = true;

    const crushedEnemy = findLiveEnemy(state, rock.x, rock.y);
    if (crushedEnemy) {
      crushedEnemy.alive = false;
      state.score += constants.CRUSH_SCORE;
      state.lastEvent = "Rock crushed an enemy";
    }
    if (state.player.x === rock.x && state.player.y === rock.y) {
      setLoss(state, "Crushed by a falling rock");
      return;
    }
  }
}

function moveEnemies(state) {
  for (const enemy of state.enemies) {
    if (!enemy.alive) {
      continue;
    }
    const dx = state.player.x - enemy.x;
    const dy = state.player.y - enemy.y;
    let nextX = enemy.x;
    let nextY = enemy.y;

    if (Math.abs(dx) >= Math.abs(dy) && dx !== 0) {
      nextX += dx > 0 ? 1 : -1;
    } else if (dy !== 0) {
      nextY += dy > 0 ? 1 : -1;
    }

    if (isInside(nextX, nextY) && isTunnel(state, nextX, nextY) && !findRock(state, nextX, nextY)) {
      enemy.x = nextX;
      enemy.y = nextY;
    }

    if (enemy.x === state.player.x && enemy.y === state.player.y) {
      setLoss(state, "Caught by an enemy");
      return;
    }
  }
}

export function createGameState() {
  return createInitialState();
}

export function startRun(state) {
  if (state.mode === "title" || state.mode === "lost" || state.mode === "won") {
    state.mode = "running";
    state.lastEvent = "Mining run started";
  }
}

export function togglePause(state) {
  if (state.mode === "running") {
    state.mode = "paused";
    state.lastEvent = "Run paused";
  } else if (state.mode === "paused") {
    state.mode = "running";
    state.lastEvent = "Run resumed";
  }
  return state.mode;
}

export function resetRun(state, hard = false) {
  const next = createInitialState();
  next.highScore = hard ? 0 : Math.max(state.highScore, state.score);
  return next;
}

export function movePlayer(state, deltaX, deltaY) {
  if (state.mode !== "running") {
    return false;
  }
  const nextX = clamp(state.player.x + deltaX, 0, constants.WIDTH - 1);
  const nextY = clamp(state.player.y + deltaY, 0, constants.HEIGHT - 1);
  if (findRock(state, nextX, nextY)) {
    state.lastEvent = "Blocked by rock";
    return false;
  }

  state.player.x = nextX;
  state.player.y = nextY;
  addTunnel(state, nextX, nextY);

  const enemy = findLiveEnemy(state, nextX, nextY);
  if (enemy) {
    setLoss(state, "Ran into an enemy");
    return true;
  }

  collectTreasureAtPlayer(state);
  applyTreasureRules(state);
  updateHighScore(state);
  checkWin(state);
  return true;
}

export function step(state, ms = constants.STEP_MS) {
  if (state.mode !== "running") {
    return;
  }
  state.elapsedMs += ms;
  state.enemyClockMs += ms;

  dropRocks(state);
  if (state.mode !== "running") {
    updateHighScore(state);
    return;
  }

  if (state.enemyClockMs >= constants.ENEMY_STEP_MS) {
    state.enemyClockMs = 0;
    moveEnemies(state);
  }

  applyTreasureRules(state);
  collectTreasureAtPlayer(state);
  updateHighScore(state);
  checkWin(state);
}

export function advanceTime(state, ms) {
  const steps = Math.max(1, Math.floor(ms / constants.STEP_MS));
  for (let i = 0; i < steps; i += 1) {
    step(state, constants.STEP_MS);
  }
  return snapshot(state);
}

export function snapshot(state) {
  return {
    mode: state.mode,
    score: state.score,
    highScore: state.highScore,
    player: { ...state.player },
    tilesDug: state.tilesDug,
    treasuresFound: state.treasuresFound,
    liveEnemies: state.enemies.filter((enemy) => enemy.alive).length,
    visibleTreasures: state.treasures.filter((treasure) => !treasure.collected && !treasure.hidden).length,
    hiddenTreasures: state.treasures.filter((treasure) => !treasure.collected && treasure.hidden).length,
  };
}

export function debugSetState(state, partial) {
  if (partial.mode) {
    state.mode = partial.mode;
  }
  if (partial.player) {
    state.player = { ...partial.player };
  }
  if (partial.rocks) {
    state.rocks = cloneRocks(partial.rocks);
  }
  if (partial.enemies) {
    state.enemies = cloneEnemies(partial.enemies);
  }
  if (partial.treasures) {
    state.treasures = cloneTreasures(partial.treasures);
  }
  if (partial.tunnels) {
    state.tunnels = makeTunnelSet(partial.tunnels);
  }
  applyTreasureRules(state);
}

export function renderStateToText(state) {
  const rows = [];
  for (let y = 0; y < constants.HEIGHT; y += 1) {
    let row = "";
    for (let x = 0; x < constants.WIDTH; x += 1) {
      const rock = findRock(state, x, y);
      const enemy = findLiveEnemy(state, x, y);
      const treasure = findTreasure(state, x, y);
      if (state.player.x === x && state.player.y === y) {
        row += "P";
      } else if (rock) {
        row += "O";
      } else if (enemy) {
        row += "E";
      } else if (treasure && !treasure.hidden) {
        row += "T";
      } else if (isTunnel(state, x, y)) {
        row += " ";
      } else {
        row += "#";
      }
    }
    rows.push(row);
  }

  const payload = {
    mode: state.mode,
    coordinate_system: {
      origin: "top-left",
      x_direction: "right",
      y_direction: "down",
      units: "grid_cells",
    },
    player: { ...state.player },
    score: state.score,
    high_score: state.highScore,
    tiles_dug: state.tilesDug,
    treasures_found: state.treasuresFound,
    visible_treasures: state.treasures
      .filter((treasure) => !treasure.collected && !treasure.hidden)
      .map((treasure) => ({ x: treasure.x, y: treasure.y })),
    hidden_treasures_remaining: state.treasures.filter((treasure) => !treasure.collected && treasure.hidden).length,
    live_enemies: state.enemies
      .filter((enemy) => enemy.alive)
      .map((enemy) => ({ x: enemy.x, y: enemy.y })),
    rocks: state.rocks.map((rock) => ({ x: rock.x, y: rock.y, falling: rock.falling })),
    rows,
    last_event: state.lastEvent,
  };
  return JSON.stringify(payload);
}
