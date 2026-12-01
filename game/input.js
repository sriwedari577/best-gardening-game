// Keyboard and mouse input, translated into game actions. Clicks are hit-tested
// against the same rectangles the renderer draws, in priority order: End Day,
// Sell, tool buttons, seed rows (name plants, BUY buys), then garden plots.
// Keys: 1-5 pick a seed, W watering can, H harvest basket, B buy, S sell,
// E or Space ends the day, P pauses, R restarts, M mutes, Enter confirms.

import { LAYOUT, TOOL_BASKET, TOOL_CAN } from './config.js';
import { CROP_IDS } from './crops.js';
import { plotAt } from './beds.js';

export function seedRowRect(index) {
  return { x: LAYOUT.leftPanel.x + 10, y: 106 + index * 48, w: LAYOUT.leftPanel.w - 20, h: 42 };
}

export function seedBuyRect(index) {
  const row = seedRowRect(index);
  return { x: row.x + row.w - 58, y: row.y + 6, w: 52, h: 30 };
}

export function produceRowRect(index) {
  return { x: LAYOUT.leftPanel.x + 10, y: 376 + index * 32, w: LAYOUT.leftPanel.w - 20, h: 28 };
}

export function sellButtonRect() {
  return { x: LAYOUT.leftPanel.x + 12, y: 546, w: LAYOUT.leftPanel.w - 24, h: 38 };
}

export function canButtonRect() {
  return { x: LAYOUT.rightPanel.x + 12, y: 106, w: LAYOUT.rightPanel.w - 24, h: 64 };
}

export function basketButtonRect() {
  return { x: LAYOUT.rightPanel.x + 12, y: 178, w: LAYOUT.rightPanel.w - 24, h: 56 };
}

export function endDayButtonRect() {
  return { x: LAYOUT.rightPanel.x + 12, y: 566, w: LAYOUT.rightPanel.w - 24, h: 58 };
}

export function pauseButtonRect() {
  return { x: LAYOUT.rightPanel.x + 12, y: 240, w: 110, h: 30 };
}

export function restartButtonRect() {
  return { x: LAYOUT.rightPanel.x + 134, y: 240, w: 110, h: 30 };
}

function inside(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

/** Convert a pointer event to logical 1280x720 coordinates. */
export function toLogical(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 720,
  };
}

export function createInput(canvas, handlers) {
  const hover = { x: -100, y: -100 };

  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event);
    hover.x = p.x;
    hover.y = p.y;
  });
  canvas.addEventListener('pointerleave', () => {
    hover.x = -100;
    hover.y = -100;
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event);
    handlers.onPointerDown(p.x, p.y);
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const code = event.code;
    if (code === 'Space' || code === 'Enter') {
      event.preventDefault();
      handlers.onConfirm();
      return;
    }
    if (code === 'KeyP' || code === 'Escape') { handlers.onPause(); return; }
    if (code === 'KeyR') { handlers.onRestart(); return; }
    if (code === 'KeyM') { handlers.onMute(); return; }
    if (code === 'KeyW') { handlers.onTool(TOOL_CAN); return; }
    if (code === 'KeyH') { handlers.onTool(TOOL_BASKET); return; }
    if (code === 'KeyE') { handlers.onEndDay(); return; }
    if (code === 'KeyB') { handlers.onBuySelected(); return; }
    if (code === 'KeyS') { handlers.onSell(); return; }
    const digit = Number.parseInt(code.replace('Digit', ''), 10);
    if (code.startsWith('Digit') && digit >= 1 && digit <= CROP_IDS.length) {
      handlers.onSeedKey(CROP_IDS[digit - 1]);
    }
  });

  /** Route one click to the topmost control under it. Returns true when handled. */
  function routeClick(x, y, plots) {
    if (inside(endDayButtonRect(), x, y)) { handlers.onEndDay(); return true; }
    if (inside(sellButtonRect(), x, y)) { handlers.onSell(); return true; }
    if (inside(canButtonRect(), x, y)) { handlers.onTool(TOOL_CAN); return true; }
    if (inside(basketButtonRect(), x, y)) { handlers.onTool(TOOL_BASKET); return true; }
    if (inside(pauseButtonRect(), x, y)) { handlers.onPause(); return true; }
    if (inside(restartButtonRect(), x, y)) { handlers.onRestart(); return true; }
    for (let i = 0; i < CROP_IDS.length; i += 1) {
      if (inside(seedBuyRect(i), x, y)) { handlers.onBuySeed(CROP_IDS[i]); return true; }
      if (inside(seedRowRect(i), x, y)) { handlers.onSeedKey(CROP_IDS[i]); return true; }
    }
    const plot = plotAt(x, y, plots);
    if (plot) { handlers.onPlot(plot); return true; }
    return false;
  }

  return { hover, routeClick };
}
