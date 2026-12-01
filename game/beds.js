// The bed grid: 12 soil plots, what is planted in each, and how soil moisture
// carries between days. Planting, watering and harvesting act on one plot; ending
// the day grows every watered crop, dries the soil, and rolls the next weather.

import { BED_GRID, LAYOUT, TUNING } from './config.js';
import { dailyGrowth } from './crops.js';
import { rollWeather, seasonForDay } from './seasons.js';

export function createBeds() {
  const plots = [];
  for (let row = 0; row < BED_GRID.rows; row += 1) {
    for (let col = 0; col < BED_GRID.cols; col += 1) {
      plots.push({ row, col, cropId: null, progress: 0, moisture: 55 });
    }
  }
  return plots;
}

/** Pixel rectangle of one plot, in logical coordinates. */
export function plotRect(plot) {
  const area = LAYOUT.beds;
  const w = (area.w - BED_GRID.gap * (BED_GRID.cols - 1)) / BED_GRID.cols;
  const h = (area.h - BED_GRID.gap * (BED_GRID.rows - 1)) / BED_GRID.rows;
  return {
    x: area.x + plot.col * (w + BED_GRID.gap),
    y: area.y + plot.row * (h + BED_GRID.gap),
    w, h,
  };
}

/** The plot under a point, or null when the point is between beds. */
export function plotAt(x, y, plots) {
  for (const plot of plots) {
    const r = plotRect(plot);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return plot;
  }
  return null;
}

/** Plant a seed: consumes one seed, fails when the plot is taken or no seed is held. */
export function plantSeed(plot, cropId, inventory) {
  if (plot.cropId !== null) return { ok: false, reason: 'Plot is already planted' };
  if ((inventory.seeds[cropId] ?? 0) <= 0) return { ok: false, reason: 'No seeds of that crop — buy more' };
  inventory.seeds[cropId] -= 1;
  plot.cropId = cropId;
  plot.progress = 0.02;
  return { ok: true, reason: `Planted ${cropId}` };
}

/** Water a plot: moisture jumps to full and stays until the soil dries over days. */
export function waterPlot(plot) {
  plot.moisture = 100;
  return { ok: true };
}

/** Harvest a ripe plot: returns the crop and clears the plot for replanting. */
export function harvestPlot(plot) {
  if (plot.cropId === null) return { ok: false, reason: 'Nothing planted here' };
  if (plot.progress < 1) return { ok: false, reason: 'Not ripe yet — keep watering it' };
  const cropId = plot.cropId;
  plot.cropId = null;
  plot.progress = 0;
  plot.moisture = 45;
  return { ok: true, cropId };
}

/**
 * Advance one day: watered crops grow (season fit decides how fast), dry crops
 * stall, soil dries, rain re-wets every bed. Returns what changed, for the summary.
 */
export function advanceBedsOneDay(plots, day, random) {
  const season = seasonForDay(day).name;
  let grew = 0;
  let ripened = 0;
  const weather = rollWeather(random);
  for (const plot of plots) {
    if (weather.rain) plot.moisture = Math.max(plot.moisture, TUNING.rainMoisture);
    if (plot.cropId === null) {
      plot.moisture = Math.max(0, plot.moisture - TUNING.waterPerDay);
      continue;
    }
    const before = plot.progress;
    if (plot.moisture > 0) {
      plot.progress = Math.min(1, plot.progress + dailyGrowthFor(plot, season));
      if (plot.progress > before) grew += 1;
      if (before < 1 && plot.progress >= 1) ripened += 1;
    }
    plot.moisture = Math.max(0, plot.moisture - TUNING.waterPerDay);
  }
  return { grew, ripened, weather };
}

import { CROPS } from './crops.js';

function dailyGrowthFor(plot, seasonName) {
  return dailyGrowth(CROPS[plot.cropId], seasonName);
}
