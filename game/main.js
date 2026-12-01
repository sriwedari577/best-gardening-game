// Boot and the one loop: the garden state, the screens (title, play, paused, day
// summary), and every action a click or a key can take. ?seed=N fixes the weather
// pattern. ?shot=cover|planting|watering|harvest stages that scene instead of
// running the loop, paints it twice at a fixed time, and sets window.__shotReady.

import { TOOL_SEED, TOOL_CAN, TOOL_BASKET } from './config.js';
import { CROPS, harvestYield } from './crops.js';
import { createBeds, plantSeed, waterPlot, harvestPlot, advanceBedsOneDay, plotRect } from './beds.js';
import { createInventory, buySeed, bankHarvest, sellBasket, goalReached } from './inventory.js';
import { seasonForDay, nextSeason, rollWeather, calendarLine } from './seasons.js';
import { createRenderer } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';
import {
  soundPlant, soundWater, soundHarvest, soundCoin, soundDayEnd, soundError,
  unlockSounds, toggleMuted,
} from './sounds.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

/** Seeded random (mulberry32): the same seed gives the same weather pattern. */
export function createRandom(seedValue) {
  let a = seedValue | 0;
  return function random() {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let random = createRandom(seed);

function createGame() {
  return {
    day: 1,
    plots: createBeds(),
    inventory: createInventory(),
    tool: TOOL_SEED,
    selectedSeed: 'sunberry',
    message: 'Pick a seed (1–5), click an empty plot to plant it, then water it with the can (W).',
    weather: rollWeather(random),
    fx: [],
    goalCelebrated: false,
  };
}

let game = createGame();
let screen = 'title';
let summary = null;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function setMessage(message) {
  game.message = message;
  announce(message);
}

function addFx(kind, x, y) {
  game.fx.push({ kind, x, y, born: performance.now() });
}

function plotCenter(plot) {
  const r = plotRect(plot);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

/** Act on a plot with the selected tool; ripe crops always harvest on click. */
export function actOnPlot(plot) {
  const centre = plotCenter(plot);
  if (plot.cropId !== null && plot.progress >= 1) {
    const done = harvestPlot(plot);
    if (done.ok) {
      const count = harvestYield(CROPS[done.cropId], seasonForDay(game.day).name);
      bankHarvest(game.inventory, done.cropId, count);
      addFx('harvest', centre.x, centre.y);
      soundHarvest();
      setMessage(`Harvested ${count} ${CROPS[done.cropId].name}! Sell the basket (S) for coins.`);
    }
    return;
  }
  if (game.tool === TOOL_CAN) {
    waterPlot(plot);
    addFx('water', centre.x, centre.y - 20);
    soundWater();
    setMessage(plot.cropId ? `Watered the ${CROPS[plot.cropId].name}. Soil stays wet into tomorrow.` : 'Watered bare soil. Plant a seed here first for it to count.');
    return;
  }
  if (game.tool === TOOL_BASKET) {
    soundError();
    setMessage(plot.cropId ? 'Not ripe yet — water it and end the day to help it grow.' : 'Nothing to harvest here. Plant a seed first.');
    return;
  }
  const done = plantSeed(plot, game.selectedSeed, game.inventory);
  if (done.ok) {
    addFx('plant', centre.x, centre.y);
    soundPlant();
    setMessage(`Planted ${CROPS[game.selectedSeed].name}. Now water it with the can (W)!`);
  } else {
    soundError();
    setMessage(done.reason);
  }
}

function checkGoal() {
  if (!game.goalCelebrated && goalReached(game.inventory)) {
    game.goalCelebrated = true;
    setMessage('🏆 GARDEN MASTER! You earned 500 coins — keep growing, the garden is endless!');
  }
}

/** End the day: crops grow overnight, soil dries, weather rolls, season may turn. */
export function endDay() {
  if (screen !== 'play') return;
  const result = advanceBedsOneDay(game.plots, game.day, random);
  const seasonBefore = seasonForDay(game.day).name;
  const lines = [];
  lines.push(`${result.weather.icon} Tomorrow: ${result.weather.name}${result.weather.rain ? ' — rain waters every bed!' : ''}`);
  lines.push(`${result.grew} crop${result.grew === 1 ? '' : 's'} grew · ${result.ripened} ripened overnight`);
  const dry = game.plots.filter((p) => p.cropId && p.moisture <= 0).length;
  if (dry > 0) lines.push(`${dry} planted plot${dry === 1 ? '' : 's'} dried out — water them tomorrow`);
  const seasonAfter = seasonForDay(game.day + 1).name;
  if (seasonAfter !== seasonBefore) {
    lines.push(`🍂 Season change! ${seasonAfter} arrives — ${nextSeason(game.day + 1).name} follows.`);
    lines.push(`In ${seasonAfter}: ${CROP_IDS_IN_SEASON(seasonAfter)}`);
  } else {
    lines.push(calendarLine(game.day + 1));
  }
  lines.push('');
  lines.push('Water the beds, plant, harvest — then end the next day.');
  game.day += 1;
  game.weather = result.weather;
  summary = { day: game.day - 1, lines };
  screen = 'summary';
  soundDayEnd();
  setMessage(`Day ${game.day} dawns. ${result.weather.name} today.`);
}

function CROP_IDS_IN_SEASON(seasonName) {
  const best = Object.values(CROPS).filter((c) => c.fit[seasonName] === 'best').map((c) => c.name);
  return `${best.join(' & ')} thrive`;
}

function startGame() {
  screen = 'play';
  announce(`Playing. ${calendarLine(game.day)}.`);
}

function resetGame() {
  random = createRandom(seed);
  game = createGame();
  summary = null;
  screen = 'play';
  announce('New garden started.');
}

function confirmAction() {
  if (screen === 'title') startGame();
  else if (screen === 'summary') { screen = 'play'; summary = null; }
  else if (screen === 'paused') screen = 'play';
}

const input = createInput(canvas, {
  onPointerDown(x, y) {
    unlockSounds();
    if (screen !== 'play') { confirmAction(); return; }
    input.routeClick(x, y, game.plots);
  },
  onPlot(plot) { actOnPlot(plot); },
  onSeedKey(cropId) {
    game.tool = TOOL_SEED;
    game.selectedSeed = cropId;
    setMessage(`${CROPS[cropId].name} selected. Click an empty plot to plant — ${CROPS[cropId].blurb}.`);
  },
  onTool(tool) {
    game.tool = tool;
    setMessage(tool === TOOL_CAN ? 'Watering can in hand — click a plot to water it.' : 'Harvest basket in hand — click a glowing READY crop.');
  },
  onBuySeed(cropId) {
    const done = buySeed(game.inventory, cropId);
    if (done.ok) soundCoin(); else soundError();
    setMessage(done.reason);
  },
  onBuySelected() {
    const done = buySeed(game.inventory, game.selectedSeed);
    if (done.ok) soundCoin(); else soundError();
    setMessage(done.reason);
  },
  onSell() {
    const done = sellBasket(game.inventory);
    if (done.ok) { soundCoin(); checkGoal(); } else soundError();
    setMessage(done.reason);
  },
  onEndDay() { endDay(); },
  onConfirm() { confirmAction(); },
  onPause() {
    if (screen === 'play') { screen = 'paused'; announce('Paused.'); }
    else if (screen === 'paused') { screen = 'play'; announce('Playing.'); }
  },
  onRestart() { resetGame(); },
  onMute() {
    const muted = toggleMuted();
    setMessage(muted ? 'Sound off (M to turn back on).' : 'Sound on.');
  },
});

function runShot(name) {
  game = stageShot(name, random);
  screen = 'play';
  summary = null;
  let painted = 0;
  function paint() {
    renderer.draw({ game, screen, hover: { x: -100, y: -100 }, now: 0, summary: null });
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  announce('Meadowbrook Garden. Press Space or click to start.');
  function frame(now) {
    requestAnimationFrame(frame);
    renderer.draw({ game, screen, hover: input.hover, now, summary });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === 'play') screen = 'paused';
  });
  requestAnimationFrame(frame);
}

// Hooks for scripted playtests: the same actions a player takes, callable directly.
window.__garden = {
  get game() { return game; },
  get screen() { return screen; },
  get summary() { return summary; },
  startGame, resetGame, actOnPlot, endDay, confirmAction,
  selectSeed(cropId) { game.tool = TOOL_SEED; game.selectedSeed = cropId; },
  selectTool(tool) { game.tool = tool; },
  buySeed(cropId) { return buySeed(game.inventory, cropId); },
  sellBasket() { const r = sellBasket(game.inventory); checkGoal(); return r; },
  plotAtIndex(i) { return game.plots[i]; },
};

if (shot) runShot(shot);
else runGame();
