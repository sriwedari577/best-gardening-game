// Drawing only: the game state and the current screen in, pixels out. The 1280x720
// playfield is scaled to fit the window. Beds are the hero in the middle; the
// header carries the season calendar, the left panel both inventories, and the
// right panel the tools, the gardener holding the watering can, and End Day.

import { FIELD, LAYOUT, PALETTE, FONT, TOOL_CAN, TOOL_BASKET, TOOL_SEED } from './config.js';
import { CROPS, CROP_IDS, growthStage, isRipe, seasonFitTag } from './crops.js';
import { plotRect } from './beds.js';
import { basketValue, totalProduce } from './inventory.js';
import { calendarLine, dayInSeason, daysLeftInSeason, seasonForDay, nextSeason, SEASONS, yearForDay } from './seasons.js';
import {
  seedRowRect, seedBuyRect, produceRowRect, sellButtonRect,
  canButtonRect, basketButtonRect, endDayButtonRect, pauseButtonRect, restartButtonRect,
} from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function text(ctx, str, x, y, size, colour, weight, align) {
  ctx.fillStyle = colour;
  ctx.font = `${weight || '600'} ${size}px ${FONT}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function circle(ctx, x, y, r, colour) {
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size * 0.55, size * 0.42, size * 0.62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** The watering can, drawn at (x, y) as its top-left, at the given size. */
export function drawWateringCan(ctx, x, y, size, bodyColour) {
  const s = size / 64;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = bodyColour || '#3f9fd8';
  roundRect(ctx, 14, 18, 34, 30, 6);
  ctx.fill();
  ctx.fillStyle = '#2b7cb3';
  ctx.fillRect(14, 18, 34, 7);
  ctx.strokeStyle = '#2b2118';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(44, 26);
  ctx.lineTo(58, 12);
  ctx.lineTo(62, 16);
  ctx.lineTo(48, 32);
  ctx.closePath();
  ctx.stroke();
  ctx.fillStyle = '#7cc4ea';
  ctx.fillRect(52, 8, 10, 8);
  ctx.beginPath();
  ctx.arc(8, 30, 9, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd23e';
  ctx.fillRect(24, 4, 12, 10);
  ctx.restore();
}

/** Pip the gardener, standing with the tool in hand held out to the side. */
function drawGardener(ctx, cx, baseY, tool, now) {
  const bob = Math.sin(now / 450) * 1.5;
  const y = baseY + bob;
  // Legs and boots.
  ctx.fillStyle = '#4a3b28';
  ctx.fillRect(cx - 22, y - 34, 16, 30);
  ctx.fillRect(cx + 6, y - 34, 16, 30);
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(cx - 26, y - 8, 22, 8);
  ctx.fillRect(cx + 4, y - 8, 22, 8);
  // Apron body.
  ctx.fillStyle = '#2e7d6b';
  roundRect(ctx, cx - 30, y - 84, 60, 54, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e7';
  ctx.fillRect(cx - 30, y - 84, 60, 12);
  // Head.
  circle(ctx, cx, y - 100, 20, '#f2c89b');
  ctx.fillStyle = '#2b2118';
  circle(ctx, cx - 7, y - 102, 2.4, '#2b2118');
  circle(ctx, cx + 7, y - 102, 2.4, '#2b2118');
  ctx.strokeStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(cx, y - 94, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Straw hat.
  ctx.fillStyle = '#e8c25a';
  ctx.beginPath();
  ctx.ellipse(cx, y - 114, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx, y - 116, 17, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#b45309';
  ctx.fillRect(cx - 17, y - 120, 34, 5);
  // Arm holding the can out to the side.
  ctx.strokeStyle = '#f2c89b';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx - 26, y - 72);
  ctx.lineTo(cx - 52, y - 56);
  ctx.stroke();
  if (tool === TOOL_CAN) drawWateringCan(ctx, cx - 84, y - 84, 44, '#3f9fd8');
  else if (tool === TOOL_BASKET) text(ctx, '🧺', cx - 70, y - 40, 30, '#fff8e7', '700', 'center');
  ctx.beginPath();
  ctx.moveTo(cx + 26, y - 72);
  ctx.lineTo(cx + 44, y - 52);
  ctx.stroke();
}

/** One plant, drawn from its crop and growth stage, rooted at (cx, groundY). */
export function drawPlant(ctx, crop, stage, cx, groundY, now) {
  const sway = Math.sin(now / 600 + cx) * 1.5;
  ctx.save();
  ctx.translate(cx + sway * 0.3, groundY);
  if (stage === 0) {
    ctx.fillStyle = '#5d3d24';
    ctx.beginPath();
    ctx.ellipse(0, -4, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(-5, -18);
    ctx.moveTo(0, -6);
    ctx.lineTo(5, -18);
    ctx.stroke();
    leaf(ctx, -6, -14, 12, -0.5, crop.leaf);
    leaf(ctx, 6, -14, 12, 0.5, crop.leaf);
    ctx.restore();
    return;
  }
  const stemH = stage === 1 ? 34 : stage === 2 ? 52 : 58;
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -stemH * 0.6, sway, -stemH);
  ctx.stroke();
  leaf(ctx, -8, -stemH * 0.45, 20, -0.6, crop.leaf);
  leaf(ctx, 8, -stemH * 0.6, 20, 0.6, crop.leaf);
  if (stage >= 1) {
    leaf(ctx, -12, -stemH * 0.8, 22, -0.7, crop.leaf);
    leaf(ctx, 12, -stemH * 0.85, 22, 0.7, crop.leaf);
  }
  if (stage === 1) {
    // Buds in the crop's accent colour, so a mid-growth plant is recognisable
    // as its crop before the bush and fruit arrive.
    circle(ctx, -12, -stemH * 0.8 - 6, 4.5, crop.accent);
    circle(ctx, 12, -stemH * 0.85 - 6, 4.5, crop.accent);
  }
  if (stage === 2) {
    // Growing bush: foliage blobs with flower buds in the accent colour.
    circle(ctx, -16, -stemH - 6, 15, crop.leaf);
    circle(ctx, 14, -stemH - 8, 16, crop.leaf);
    circle(ctx, 0, -stemH - 16, 17, crop.leaf);
    circle(ctx, -8, -stemH - 14, 5, crop.accent);
    circle(ctx, 10, -stemH - 18, 5, crop.accent);
    circle(ctx, 0, -stemH - 2, 4, crop.accent);
  }
  if (stage === 3) drawRipeFruit(ctx, crop, stemH);
  ctx.restore();
}

function drawRipeFruit(ctx, crop, stemH) {
  ctx.fillStyle = crop.leaf;
  circle(ctx, -16, -stemH - 4, 16, crop.leaf);
  circle(ctx, 15, -stemH - 6, 17, crop.leaf);
  circle(ctx, 0, -stemH - 14, 18, crop.leaf);
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'moonmelon') {
    ctx.beginPath();
    ctx.ellipse(-14, 2, 20, 13, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(16, 2, 20, 13, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.fillRect(-20, -2, 12, 3);
    ctx.fillRect(10, -2, 12, 3);
  } else if (crop.id === 'emberchili') {
    for (const dx of [-16, 0, 16]) {
      ctx.beginPath();
      ctx.moveTo(dx, -stemH - 20);
      ctx.quadraticCurveTo(dx - 8, -stemH + 2, dx - 3, -stemH + 14);
      ctx.quadraticCurveTo(dx + 6, -stemH + 2, dx, -stemH - 20);
      ctx.fill();
    }
  } else if (crop.id === 'frostpea') {
    for (const dx of [-18, 0, 18]) {
      roundRect(ctx, dx - 6, -stemH - 6, 12, 30, 6);
      ctx.fill();
      ctx.fillStyle = crop.accent;
      circle(ctx, dx, -stemH + 4, 3, crop.accent);
      ctx.fillStyle = crop.fruit;
    }
  } else if (crop.id === 'starcarrot') {
    for (const dx of [-18, 0, 18]) {
      ctx.beginPath();
      ctx.moveTo(dx, -4);
      ctx.lineTo(dx - 9, -26);
      ctx.lineTo(dx + 9, -26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = crop.accent;
      circle(ctx, dx, -30, 5, crop.accent);
      ctx.fillStyle = crop.fruit;
    }
  } else {
    // Sunberry: clusters of round berries.
    for (const [dx, dy, r] of [[-16, -stemH - 8, 9], [14, -stemH - 10, 9], [0, -stemH - 22, 10], [-4, -stemH + 2, 8], [16, -stemH + 2, 7]]) {
      circle(ctx, dx, dy, r, crop.fruit);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      circle(ctx, dx - 3, dy - 3, 2.5, 'rgba(255,255,255,0.55)');
      ctx.fillStyle = crop.fruit;
    }
  }
}

function drawPlot(ctx, plot, game, hover, now) {
  const r = plotRect(plot);
  const wet = plot.moisture / 100;
  ctx.fillStyle = PALETTE.bedFrame;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  const soil = mixSoil(wet);
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Soil rows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i += 1) {
    const y = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 8, y);
    ctx.lineTo(r.x + r.w - 8, y);
    ctx.stroke();
  }
  if (plot.moisture < 25) {
    // Dry soil: the DRY! flag sits on its own line below the crop name / stage
    // line, so it never overprints the Stage label at the top of the plot.
    text(ctx, 'DRY!', r.x + r.w - 10, r.y + 42, 13, '#f5d9a8', '800', 'right');
  }
  if (plot.cropId) {
    const crop = CROPS[plot.cropId];
    const stage = growthStage(plot.progress);
    drawPlant(ctx, crop, stage, r.x + r.w / 2, r.y + r.h - 34, now);
    text(ctx, crop.name, r.x + 10, r.y + 22, 15, '#fff8e7', '700');
    if (isRipe(plot.progress)) {
      const pulse = 1 + Math.sin(now / 220) * 0.06;
      ctx.save();
      ctx.translate(r.x + r.w / 2, r.y + 48);
      ctx.scale(pulse, pulse);
      ctx.fillStyle = PALETTE.ripe;
      roundRect(ctx, -44, -13, 88, 24, 12);
      ctx.fill();
      ctx.restore();
      text(ctx, '★ READY ★', r.x + r.w / 2, r.y + 48 + 6, 15, '#5d3d24', '800', 'center');
    } else {
      text(ctx, `Stage ${stage + 1}`, r.x + r.w - 10, r.y + 22, 13, '#fff8e7', '700', 'right');
    }
    // Growth progress bar.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(r.x + 10, r.y + r.h - 16, r.w - 20, 7);
    ctx.fillStyle = isRipe(plot.progress) ? PALETTE.ripe : '#8fd07a';
    ctx.fillRect(r.x + 10, r.y + r.h - 16, (r.w - 20) * plot.progress, 7);
  } else {
    text(ctx, 'EMPTY PLOT', r.x + r.w / 2, r.y + r.h / 2 - 6, 15, 'rgba(255,248,231,0.85)', '700', 'center');
    text(ctx, 'click to plant', r.x + r.w / 2, r.y + r.h / 2 + 14, 13, 'rgba(255,248,231,0.7)', '500', 'center');
  }
  // Moisture bar, always visible: water carries between days.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 10, r.y + r.h - 30, 54, 7);
  ctx.fillStyle = PALETTE.water;
  ctx.fillRect(r.x + 10, r.y + r.h - 30, 54 * wet, 7);
  text(ctx, '💧', r.x + 66, r.y + r.h - 22, 12, '#bfe3ff', '700');
  const hovered = hover.x >= r.x && hover.x <= r.x + r.w && hover.y >= r.y && hover.y <= r.y + r.h;
  if (hovered) {
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
    ctx.stroke();
  }
}

function mixSoil(wet) {
  // Lerp dry brown to dark wet brown by moisture.
  const dry = [154, 107, 69];
  const wetC = [110, 74, 47];
  const c = dry.map((d, i) => Math.round(d + (wetC[i] - d) * wet));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function drawHeader(ctx, game) {
  const h = LAYOUT.header;
  ctx.fillStyle = PALETTE.header;
  roundRect(ctx, h.x, h.y, h.w, h.h, 12);
  ctx.fill();
  text(ctx, '🌻 Meadowbrook Garden', h.x + 16, h.y + 36, 27, PALETTE.headerText, '800');
  // Goal progress in the middle.
  const g = LAYOUT.goal;
  text(ctx, `GOAL  ${game.inventory.coinsEarned} / ${500} coins earned`, g.x, g.y + 16, 15, '#ffe9a8', '700', 'center');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, g.x - 140, g.y + 22, 280, 12, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.coin;
  const pct = Math.min(1, game.inventory.coinsEarned / 500);
  roundRect(ctx, g.x - 140, g.y + 22, 280 * pct, 12, 6);
  ctx.fill();
  text(ctx, `🪙 ${game.inventory.coins} coins`, 868, g.y + 36, 19, '#ffffff', '800', 'right');
  drawCalendar(ctx, game);
}

function drawCalendar(ctx, game) {
  const c = LAYOUT.calendar;
  const season = seasonForDay(game.day);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  roundRect(ctx, c.x, c.y, c.w, c.h, 10);
  ctx.fill();
  text(ctx, `${season.icon} ${season.name.toUpperCase()}`, c.x + 12, c.y + 22, 20, '#ffffff', '800');
  text(ctx, `Day ${dayInSeason(game.day)} of 5  ·  ${daysLeftInSeason(game.day)} left`, c.x + 150, c.y + 22, 15, '#fffbe8', '600');
  text(ctx, `${game.weather.icon} ${game.weather.name}`, c.x + c.w - 12, c.y + 22, 14, '#fffbe8', '700', 'right');
  // Season strip: all four seasons, the current one lit.
  const names = SEASONS.map((s) => s.name);
  let sx = c.x + 12;
  for (const name of names) {
    const current = name === season.name;
    ctx.fillStyle = current ? '#ffd23e' : 'rgba(255,255,255,0.55)';
    circle(ctx, sx + 5, c.y + 40, 4, current ? '#ffd23e' : 'rgba(255,255,255,0.55)');
    text(ctx, name, sx + 13, c.y + 45, 12, current ? '#ffffff' : 'rgba(255,255,255,0.7)', current ? '800' : '500');
    sx += 70;
  }
}

function drawLeftPanel(ctx, game, hover) {
  const p = LAYOUT.leftPanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  text(ctx, '🌱 SEED POUCH', p.x + 12, p.y + 26, 18, PALETTE.text, '800');
  const season = seasonForDay(game.day).name;
  CROP_IDS.forEach((id, i) => {
    const crop = CROPS[id];
    const row = seedRowRect(i);
    const selected = game.tool === TOOL_SEED && game.selectedSeed === id;
    ctx.fillStyle = selected ? '#ffe9b8' : i % 2 === 0 ? '#f7ecd2' : '#fdf6e3';
    roundRect(ctx, row.x, row.y, row.w, row.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 3;
      roundRect(ctx, row.x, row.y, row.w, row.h, 8);
      ctx.stroke();
    }
    circle(ctx, row.x + 16, row.y + 21, 10, crop.fruit);
    circle(ctx, row.x + 13, row.y + 18, 3, 'rgba(255,255,255,0.6)');
    text(ctx, `${i + 1} ${crop.name}`, row.x + 32, row.y + 19, 16, PALETTE.text, '700');
    text(ctx, `×${game.inventory.seeds[id]}  ·  ${crop.seedCost}🪙  ·  ${crop.daysToGrow}d`, row.x + 32, row.y + 36, 12, PALETTE.muted, '600');
    const tag = seasonFitTag(crop, season);
    const buy = seedBuyRect(i);
    if (tag) text(ctx, tag, buy.x - 4, row.y + 36, 11, crop.fit[season] === 'best' ? PALETTE.good : PALETTE.bad, '800', 'right');
    ctx.fillStyle = game.inventory.coins >= crop.seedCost ? PALETTE.good : '#9a8f7a';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 7);
    ctx.fill();
    text(ctx, 'BUY', buy.x + buy.w / 2, buy.y + 20, 13, '#ffffff', '800', 'center');
  });
  text(ctx, '🧺 HARVEST BASKET', p.x + 12, p.y + 282, 18, PALETTE.text, '800');
  CROP_IDS.forEach((id, i) => {
    const crop = CROPS[id];
    const row = produceRowRect(i);
    ctx.fillStyle = i % 2 === 0 ? '#eef5e4' : '#fbf8ef';
    roundRect(ctx, row.x, row.y, row.w, row.h, 7);
    ctx.fill();
    circle(ctx, row.x + 12, row.y + 14, 8, crop.fruit);
    text(ctx, crop.name, row.x + 26, row.y + 19, 14, PALETTE.text, '600');
    text(ctx, `×${game.inventory.produce[id]}  ·  ${crop.sellPrice}🪙 each`, row.x + row.w - 8, row.y + 19, 13, PALETTE.muted, '600', 'right');
  });
  const sell = sellButtonRect();
  const value = basketValue(game.inventory);
  ctx.fillStyle = value > 0 ? PALETTE.accent : '#9a8f7a';
  roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 9);
  ctx.fill();
  text(ctx, value > 0 ? `SELL ALL — +${value} 🪙  (S)` : 'SELL ALL — basket empty', sell.x + sell.w / 2, sell.y + 25, 16, '#ffffff', '800', 'center');
  text(ctx, `Harvests: ${game.inventory.harvests}  ·  Produce: ${totalProduce(game.inventory)}`, p.x + 12, 608, 13, PALETTE.muted, '600');
}

function drawRightPanel(ctx, game, now) {
  const p = LAYOUT.rightPanel;
  panel(ctx, p.x, p.y, p.w, p.h);
  text(ctx, '🧰 TOOLS', p.x + 12, p.y + 26, 18, PALETTE.text, '800');
  const can = canButtonRect();
  const canSelected = game.tool === TOOL_CAN;
  ctx.fillStyle = canSelected ? '#d8ecf7' : '#eef4f8';
  roundRect(ctx, can.x, can.y, can.w, can.h, 10);
  ctx.fill();
  if (canSelected) {
    ctx.strokeStyle = PALETTE.water;
    ctx.lineWidth = 3;
    roundRect(ctx, can.x, can.y, can.w, can.h, 10);
    ctx.stroke();
  }
  drawWateringCan(ctx, can.x + 12, can.y + 10, 44, '#3f9fd8');
  text(ctx, 'WATERING CAN', can.x + 64, can.y + 28, 17, PALETTE.text, '800');
  text(ctx, canSelected ? '★ IN HAND — click a plot' : 'press W / click to pick up', can.x + 64, can.y + 48, 12, canSelected ? PALETTE.good : PALETTE.muted, '700');
  const basket = basketButtonRect();
  const basketSelected = game.tool === TOOL_BASKET;
  ctx.fillStyle = basketSelected ? '#ffe9b8' : '#fdf6e3';
  roundRect(ctx, basket.x, basket.y, basket.w, basket.h, 10);
  ctx.fill();
  if (basketSelected) {
    ctx.strokeStyle = PALETTE.accent;
    ctx.lineWidth = 3;
    roundRect(ctx, basket.x, basket.y, basket.w, basket.h, 10);
    ctx.stroke();
  }
  text(ctx, '🧺', basket.x + 14, basket.y + 38, 28, PALETTE.text, '700');
  text(ctx, 'HARVEST BASKET', basket.x + 52, basket.y + 26, 16, PALETTE.text, '800');
  text(ctx, basketSelected ? '★ IN HAND — click ripe crops' : 'press H · ripe crops harvest', basket.x + 52, basket.y + 45, 12, basketSelected ? PALETTE.good : PALETTE.muted, '600');
  const pause = pauseButtonRect();
  const restart = restartButtonRect();
  ctx.fillStyle = '#e8e0cc';
  roundRect(ctx, pause.x, pause.y, pause.w, pause.h, 7);
  ctx.fill();
  text(ctx, '⏸ PAUSE (P)', pause.x + pause.w / 2, pause.y + 20, 13, PALETTE.text, '700', 'center');
  ctx.fillStyle = '#e8e0cc';
  roundRect(ctx, restart.x, restart.y, restart.w, restart.h, 7);
  ctx.fill();
  text(ctx, '↻ RESTART (R)', restart.x + restart.w / 2, restart.y + 20, 13, PALETTE.text, '700', 'center');
  // The gardener, holding whichever tool is in hand, standing in the garden.
  drawGardener(ctx, p.x + p.w / 2 + 18, 462, game.tool, now);
  text(ctx, 'Pip the gardener', p.x + p.w / 2, 486, 15, PALETTE.text, '700', 'center');
  const heldCaption = game.tool === TOOL_CAN ? 'watering can in hand'
    : game.tool === TOOL_BASKET ? 'harvest basket in hand' : 'choosing a seed';
  text(ctx, heldCaption, p.x + p.w / 2, 504, 12, PALETTE.muted, '500', 'center');
  text(ctx, 'HOW TO PLAY', p.x + 12, 528, 13, PALETTE.text, '800');
  text(ctx, '1. Pick a seed, click a plot.  2. Water it.', p.x + 12, 546, 12, PALETTE.muted, '500');
  text(ctx, '3. End the day — crops grow overnight.', p.x + 12, 562, 12, PALETTE.muted, '500');
  const end = endDayButtonRect();
  ctx.fillStyle = '#2e7d32';
  roundRect(ctx, end.x, end.y, end.w, end.h, 10);
  ctx.fill();
  text(ctx, '🌙  END DAY  (E)', end.x + end.w / 2, end.y + 30, 20, '#ffffff', '800', 'center');
  text(ctx, `Day ${game.day} → ${game.day + 1}`, end.x + end.w / 2, end.y + 49, 12, '#d8f0d0', '600', 'center');
}

function drawFooter(ctx, game) {
  const f = LAYOUT.footer;
  ctx.fillStyle = 'rgba(20,30,14,0.55)';
  roundRect(ctx, f.x, f.y, f.w, f.h, 12);
  ctx.fill();
  const message = game.message.length > 108 ? game.message.slice(0, 105) + '…' : game.message;
  text(ctx, message, f.x + 18, f.y + 28, 17, '#fffbe8', '600');
  text(ctx, calendarLine(game.day) + `  ·  Next: ${nextSeason(game.day).name}`, f.x + 18, f.y + 54, 13, 'rgba(255,251,232,0.75)', '500');
  text(ctx, '1–5 seeds · W can · H basket · B buy · S sell · E end day · P pause', f.x + f.w - 18, f.y + 54, 13, 'rgba(255,251,232,0.8)', '500', 'right');
}

function drawFx(ctx, game, now) {
  for (const fx of game.fx) {
    const age = (now - fx.born) / 700;
    if (age > 1) continue;
    if (fx.kind === 'water') {
      ctx.fillStyle = PALETTE.water;
      for (let i = 0; i < 8; i += 1) {
        const dx = (i - 3.5) * 9;
        const y = fx.y + age * 46 + (i % 3) * 6;
        circle(ctx, fx.x + dx, y, 3.5, PALETTE.water);
      }
    } else if (fx.kind === 'harvest') {
      ctx.fillStyle = PALETTE.ripe;
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2 + age * 2;
        circle(ctx, fx.x + Math.cos(a) * age * 42, fx.y - age * 30 + Math.sin(a) * 10, 4, PALETTE.ripe);
      }
    } else if (fx.kind === 'plant') {
      ctx.fillStyle = '#8a5a33';
      for (let i = 0; i < 5; i += 1) circle(ctx, fx.x + (i - 2) * 10, fx.y - age * 18, 3, '#8a5a33');
    }
  }
  game.fx = game.fx.filter((fx) => now - fx.born < 700);
}

function drawOverlay(ctx, title, lines, prompt) {
  ctx.fillStyle = 'rgba(20,30,14,0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 340, 150, 600, 420);
  text(ctx, title, 640, 210, 34, PALETTE.text, '800', 'center');
  let y = 258;
  for (const line of lines) {
    text(ctx, line, 640, y, 18, PALETTE.text, '600', 'center');
    y += 32;
  }
  text(ctx, prompt, 640, 530, 17, PALETTE.good, '800', 'center');
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(view) {
    const { game, screen, hover, now, summary } = view;
    const ratio = window.devicePixelRatio || 1;
    const scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height) / ratio;
    const ox = (canvas.width / ratio - FIELD.width * scale) / 2;
    const oy = (canvas.height / ratio - FIELD.height * scale) / 2;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#3f5a34';
    ctx.fillRect(0, 0, canvas.width / ratio, canvas.height / ratio);
    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);
    // Grass.
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    ctx.fillStyle = PALETTE.grassDark;
    for (let x = 0; x < FIELD.width; x += 64) {
      for (let y = 0; y < FIELD.height; y += 64) {
        if (((x + y) / 64) % 2 === 0) ctx.fillRect(x, y, 64, 64);
      }
    }
    // Flower dots on the grass border.
    ctx.fillStyle = '#ffd23e';
    for (const [fx, fy] of [[40, 700], [1240, 700], [300, 700], [980, 700]]) circle(ctx, fx, fy, 4, '#ffd23e');
    drawHeader(ctx, game);
    drawLeftPanel(ctx, game, hover);
    for (const plot of game.plots) drawPlot(ctx, plot, game, hover, now);
    drawRightPanel(ctx, game, now);
    drawFooter(ctx, game);
    drawFx(ctx, game, now);
    if (game.goalCelebrated) {
      ctx.fillStyle = PALETTE.ripe;
      roundRect(ctx, 440, 76, 400, 34, 17);
      ctx.fill();
      text(ctx, '🏆 GARDEN MASTER — 500 coins earned!', 640, 99, 17, '#5d3d24', '800', 'center');
    }
    if (screen === 'title') {
      drawOverlay(ctx, '🌻 Meadowbrook Garden', [
        'Plant seeds, water the beds, and harvest',
        'through Spring, Summer, Autumn and Winter.',
        '',
        'Crops grow only on watered soil. Water carries',
        'between days — but dry soil stalls growth.',
        'Plant what the season rewards for bonus fruit.',
        '',
        'Reach 500 coins earned to become Garden Master.',
      ], 'Click or press Space to start');
    } else if (screen === 'paused') {
      drawOverlay(ctx, '⏸ Paused', ['The garden waits for you.', '', 'Press P or click Resume to keep gardening.'], 'Click or press P to resume');
    } else if (screen === 'summary' && summary) {
      drawOverlay(ctx, `🌙 Day ${summary.day} ends — Day ${summary.day + 1} dawns`, summary.lines, 'Click or press Space to continue');
    }
    ctx.restore();
  }

  return { draw };
}
