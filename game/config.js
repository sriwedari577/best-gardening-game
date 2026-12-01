// Every tuning number, colour and screen rectangle in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to fit the window, so no rule
// below depends on the screen size. Beds stay the hero: the largest area on screen.

export const FIELD = { width: 1280, height: 720 };

export const PALETTE = {
  grass: '#7fae5c',
  grassDark: '#6b9a4b',
  path: '#d9b878',
  soilDry: '#9a6b45',
  soilWet: '#6e4a2f',
  soilEdge: '#5d3d24',
  bedFrame: '#8a5a33',
  panel: '#fff8e7',
  panelEdge: '#7a5a2e',
  header: '#2e4a22',
  headerText: '#fffbe8',
  text: '#2b2118',
  muted: '#6b5a41',
  accent: '#e08a1e',
  coin: '#f2c94c',
  ripe: '#ffd23e',
  water: '#3f9fd8',
  good: '#2e7d32',
  warn: '#b45309',
  bad: '#b3261e',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Screen rectangles, in logical pixels. The header holds the calendar, the left
// panel holds both inventories, the right panel holds the tools and the gardener.
export const LAYOUT = {
  header: { x: 8, y: 8, w: 1264, h: 58 },
  calendar: { x: 880, y: 12, w: 388, h: 50 },
  goal: { x: 600, y: 14, w: 280, h: 46 },
  leftPanel: { x: 8, y: 74, w: 260, h: 562 },
  beds: { x: 276, y: 74, w: 732, h: 562 },
  rightPanel: { x: 1016, y: 74, w: 256, h: 562 },
  footer: { x: 8, y: 644, w: 1264, h: 68 },
};

export const BED_GRID = { cols: 4, rows: 3, gap: 12 };

export const TUNING = {
  startCoins: 30,
  goalCoins: 500,
  seasonDays: 5,
  waterPerDay: 34,
  rainMoisture: 85,
  growthPerDay: 0.34,
  seasonBestGrowth: 1.5,
  seasonPoorGrowth: 0.5,
  seasonBestBonusYield: 1,
};

export const TOOL_SEED = 'seed';
export const TOOL_CAN = 'can';
export const TOOL_BASKET = 'basket';
