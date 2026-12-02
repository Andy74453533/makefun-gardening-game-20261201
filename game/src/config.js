// Sunpetal Garden: tuning, crops, tools and the screen layout.
// One season is 10 Spring days. Earn the season goal in coins before Day 10 ends.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;

export const SEASON_NAME = 'Spring';
export const SEASON_DAYS = 10;
export const SEASON_GOAL = 150;
export const START_COINS = 30;
export const MAX_MOISTURE = 2;
export const DRY_DAYS_TO_WILT = 2;
export const WEED_CHANCE = 0.16;
export const COLS = 6;
export const ROWS = 4;

// Crops pay off on different schedules: fast cheap radishes fund the slow
// pumpkins, and sunflowers pay a little less coin but keep bees (and the
// judge's eye) happy. `days` is how many watered dawns a crop needs.
export const CROPS = {
  radish:    { name: 'Radish',    cost: 2,  days: 2, sell: 6,  key: '4', leaf: '#3f9e4d', fruit: '#e2456b' },
  carrot:    { name: 'Carrot',    cost: 3,  days: 3, sell: 10, key: '5', leaf: '#4da34d', fruit: '#ff8c2e' },
  lettuce:   { name: 'Lettuce',   cost: 4,  days: 3, sell: 12, key: '6', leaf: '#7bc043', fruit: '#a8d94e' },
  tomato:    { name: 'Tomato',    cost: 6,  days: 4, sell: 20, key: '7', leaf: '#3e8e41', fruit: '#e23b2e' },
  sunflower: { name: 'Sunflower', cost: 8,  days: 4, sell: 18, key: '8', leaf: '#4d8f3a', fruit: '#ffc93c' },
  pumpkin:   { name: 'Pumpkin',   cost: 10, days: 5, sell: 35, key: '9', leaf: '#2f7d32', fruit: '#ff7f11' },
};
export const CROP_ORDER = ['radish', 'carrot', 'lettuce', 'tomato', 'sunflower', 'pumpkin'];

export const TOOLS = {
  hoe:    { name: 'Hoe',          key: '1', hint: 'Till soil / clear weeds' },
  can:    { name: 'Watering Can', key: '2', hint: 'Water a plot (+1 moisture)' },
  basket: { name: 'Harvest Basket', key: '3', hint: 'Pick ripe crops' },
};
export const TOOL_ORDER = ['hoe', 'can', 'basket'];

export const WEATHERS = {
  sunny:  { name: 'Sunny',  icon: '☀', rain: false },
  cloudy: { name: 'Cloudy', icon: '☁', rain: false },
  rainy:  { name: 'Rainy',  icon: '🌧', rain: true },
};

// Fixed layout, shared by the renderer and the pointer hit-testing.
export const LAYOUT = {
  topBar: { x: 0, y: 0, w: 1280, h: 72 },
  calendar: { x: 330, y: 14, cellW: 62, cellH: 44, gap: 4 },
  leftPanel: { x: 12, y: 88, w: 252, h: 640 },
  toolRow: { x: 24, y: 128, w: 228, h: 44, gap: 6 },
  seedRow: { x: 24, y: 306, w: 228, h: 50, gap: 6 },
  garden: { x: 288, y: 92, plot: 100, gap: 14 },
  rightPanel: { x: 1000, y: 88, w: 268, h: 640 },
  sellButton: { x: 1016, y: 470, w: 236, h: 48 },
  endDayButton: { x: 1016, y: 530, w: 236, h: 56 },
  muteButton: { x: 1220, y: 14, w: 44, h: 44 },
  toast: { x: 288, y: 560, w: 680, h: 40 },
  tips: { x: 288, y: 612, w: 680, h: 110 },
};

export function plotRect(col, row) {
  const g = LAYOUT.garden;
  return { x: g.x + col * (g.plot + g.gap), y: g.y + row * (g.plot + g.gap), w: g.plot, h: g.plot };
}

export function plotAt(px, py) {
  const g = LAYOUT.garden;
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) return { col, row };
    }
  }
  return null;
}
