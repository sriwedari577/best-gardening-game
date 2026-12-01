// Deterministic staged scenes for screenshots: each shot name builds a complete,
// believable garden state — mixed growth stages, a stocked inventory, the
// watering can in hand — and paints it twice, then sets window.__shotReady so a
// screenshot tool knows the frame is settled. The same seed always stages the
// same garden.

import { CROPS, CROP_IDS } from './crops.js';
import { createBeds } from './beds.js';
import { createInventory } from './inventory.js';
import { TOOL_CAN, TOOL_SEED, TOOL_BASKET } from './config.js';
import { WEATHERS } from './seasons.js';

function baseState(day, weather) {
  return {
    day,
    plots: createBeds(),
    inventory: createInventory(),
    tool: TOOL_CAN,
    selectedSeed: 'sunberry',
    message: 'Welcome to Meadowbrook Garden!',
    weather,
    fx: [],
    goalCelebrated: false,
  };
}

function fillPlot(state, index, cropId, progress, moisture) {
  const plot = state.plots[index];
  plot.cropId = cropId;
  plot.progress = progress;
  plot.moisture = moisture;
}

export function stageShot(name, random) {
  void random;
  if (name === 'planting') {
    const state = baseState(2, WEATHERS[0]);
    state.tool = TOOL_SEED;
    state.selectedSeed = 'sunberry';
    state.inventory.seeds = { sunberry: 5, moonmelon: 2, emberchili: 3, frostpea: 4, starcarrot: 4 };
    state.inventory.coins = 42;
    fillPlot(state, 0, 'frostpea', 0.35, 80);
    fillPlot(state, 1, 'frostpea', 0.1, 60);
    fillPlot(state, 4, 'starcarrot', 0.5, 90);
    fillPlot(state, 5, 'sunberry', 0.08, 70);
    state.message = 'Spring showers ahead — Frost Peas are IN SEASON. Plant Sunberry seeds in the empty plots!';
    return state;
  }
  if (name === 'watering') {
    const state = baseState(4, WEATHERS[1]);
    state.tool = TOOL_CAN;
    state.inventory.seeds = { sunberry: 3, moonmelon: 1, emberchili: 2, frostpea: 2, starcarrot: 3 };
    state.inventory.coins = 36;
    fillPlot(state, 0, 'frostpea', 0.55, 30);
    fillPlot(state, 1, 'sunberry', 0.4, 20);
    fillPlot(state, 2, 'starcarrot', 0.62, 100);
    fillPlot(state, 4, 'emberchili', 0.3, 15);
    fillPlot(state, 5, 'frostpea', 0.7, 100);
    fillPlot(state, 6, 'sunberry', 0.2, 45);
    fillPlot(state, 8, 'starcarrot', 0.45, 85);
    fillPlot(state, 9, 'emberchili', 0.55, 40);
    const now = 0;
    // Water drops fall inside their own plots: origins sit high in each plot
    // so the falling drops never spill over a neighbouring plot's header.
    state.fx = [
      { kind: 'water', x: 380, y: 195, born: now - 300 },
      { kind: 'water', x: 560, y: 195, born: now - 200 },
      { kind: 'water', x: 380, y: 395, born: now - 350 },
    ];
    state.message = 'Watering can in hand! Dry plots stall — water every bed before the day ends.';
    return state;
  }
  if (name === 'harvest') {
    const state = baseState(13, WEATHERS[0]);
    state.tool = TOOL_BASKET;
    state.inventory.coins = 128;
    state.inventory.coinsEarned = 210;
    state.inventory.harvests = 9;
    state.inventory.seeds = { sunberry: 2, moonmelon: 1, emberchili: 2, frostpea: 5, starcarrot: 4 };
    state.inventory.produce = { sunberry: 4, moonmelon: 2, emberchili: 3, frostpea: 6, starcarrot: 2 };
    fillPlot(state, 0, 'frostpea', 1, 60);
    fillPlot(state, 1, 'starcarrot', 1, 55);
    fillPlot(state, 2, 'frostpea', 0.8, 70);
    fillPlot(state, 3, 'emberchili', 1, 50);
    fillPlot(state, 4, 'starcarrot', 0.35, 80);
    fillPlot(state, 5, 'frostpea', 1, 65);
    fillPlot(state, 6, 'sunberry', 0.6, 75);
    fillPlot(state, 8, 'starcarrot', 1, 60);
    fillPlot(state, 9, 'emberchili', 0.75, 70);
    fillPlot(state, 10, 'frostpea', 0.25, 85);
    state.fx = [{ kind: 'harvest', x: 345, y: 200, born: -300 }];
    state.message = 'Autumn harvest! Frost Peas and Star Carrots are IN SEASON — harvest READY crops, then sell!';
    return state;
  }
  // Cover: the richest view — Summer, day 6, mixed stages on most beds.
  const state = baseState(6, WEATHERS[0]);
  state.tool = TOOL_CAN;
  state.inventory.coins = 64;
  state.inventory.coinsEarned = 96;
  state.inventory.harvests = 4;
  state.inventory.seeds = { sunberry: 4, moonmelon: 2, emberchili: 3, frostpea: 2, starcarrot: 3 };
  state.inventory.produce = { sunberry: 3, moonmelon: 1, emberchili: 0, frostpea: 2, starcarrot: 1 };
  fillPlot(state, 0, 'sunberry', 1, 70);
  fillPlot(state, 1, 'moonmelon', 0.55, 85);
  fillPlot(state, 2, 'emberchili', 0.8, 60);
  fillPlot(state, 3, 'sunberry', 0.3, 90);
  fillPlot(state, 4, 'frostpea', 0.45, 40);
  fillPlot(state, 5, 'moonmelon', 0.15, 75);
  fillPlot(state, 6, 'emberchili', 1, 65);
  fillPlot(state, 7, 'starcarrot', 0.65, 80);
  fillPlot(state, 8, 'sunberry', 0.08, 95);
  fillPlot(state, 9, 'starcarrot', 1, 55);
  fillPlot(state, 10, 'emberchili', 0.4, 30);
  fillPlot(state, 11, 'moonmelon', 0.9, 70);
  state.message = 'Summer sun! Sunberries, Moonmelons and Ember Chilis are IN SEASON — water dry beds, harvest READY!';
  return state;
}

export function shotNames() {
  return ['cover', 'planting', 'watering', 'harvest'];
}

export function allCropIds() {
  return CROP_IDS;
}

export function cropCount() {
  return Object.keys(CROPS).length;
}
