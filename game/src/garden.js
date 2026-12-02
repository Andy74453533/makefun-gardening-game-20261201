// Sunpetal Garden: the garden itself. One state object, pure rules, no drawing:
// tilling, planting, watering, growth at dawn, weeds, weather, the seed shop,
// the harvest basket and the season's end. The renderer and the screenshot
// autopilot both drive the game through these same functions.
import {
  COLS, ROWS, CROPS, CROP_ORDER, SEASON_DAYS, SEASON_GOAL, START_COINS,
  MAX_MOISTURE, DRY_DAYS_TO_WILT, WEED_CHANCE,
} from './config.js';

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_READY = 3;

function emptyPlot() {
  return { tilled: false, moisture: 0, weed: false, crop: null };
}

function emptySeeds() {
  const seeds = {};
  for (const id of CROP_ORDER) seeds[id] = 0;
  return seeds;
}

/** A fresh garden. The 10-day weather forecast is rolled once from the seed. */
export function createGarden(random) {
  const forecast = [];
  const kinds = ['sunny', 'sunny', 'sunny', 'cloudy', 'cloudy', 'rainy'];
  for (let day = 0; day < SEASON_DAYS; day += 1) forecast.push(random.pick(kinds));
  forecast[0] = 'sunny';
  const plots = [];
  for (let index = 0; index < COLS * ROWS; index += 1) plots.push(emptyPlot());
  const garden = {
    day: 1,
    coins: START_COINS,
    goal: SEASON_GOAL,
    seeds: emptySeeds(),
    harvest: emptySeeds(),
    plots,
    forecast,
    weather: forecast[0],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, weedsCleared: 0, sold: 0 },
    message: 'Welcome to Sunpetal Garden! Till a plot with the hoe, then plant a seed.',
    over: false,
    won: false,
    grade: null,
  };
  garden.seeds.radish = 6;
  garden.seeds.carrot = 4;
  garden.seeds.lettuce = 2;
  return garden;
}

export function plotIndex(col, row) {
  return row * COLS + col;
}

export function plotOf(garden, col, row) {
  return garden.plots[plotIndex(col, row)];
}

/** Growth stage 0..3 of a crop, from dawns watered so far. */
export function cropStage(crop) {
  if (!crop) return STAGE_SEED;
  const def = CROPS[crop.type];
  if (crop.progress >= def.days) return STAGE_READY;
  if (crop.progress === 0) return STAGE_SEED;
  return crop.progress * 2 >= def.days ? STAGE_GROWING : STAGE_SPROUT;
}

export function isReady(crop) {
  return crop !== null && crop.progress >= CROPS[crop.type].days;
}

export function harvestValue(garden) {
  let total = 0;
  for (const id of CROP_ORDER) total += garden.harvest[id] * CROPS[id].sell;
  return total;
}

export function harvestCount(garden) {
  let total = 0;
  for (const id of CROP_ORDER) total += garden.harvest[id];
  return total;
}

function setMessage(garden, text) {
  garden.message = text;
}

// ---- player actions: each returns true when it did something ----

export function tillPlot(garden, col, row) {
  const plot = plotOf(garden, col, row);
  if (plot.weed) {
    plot.weed = false;
    garden.stats.weedsCleared += 1;
    setMessage(garden, 'Weed cleared. This plot is ready to till.');
    return true;
  }
  if (plot.tilled) {
    setMessage(garden, 'Already tilled. Plant a seed here, or water it.');
    return false;
  }
  plot.tilled = true;
  setMessage(garden, 'Tilled! Now plant a seed in this soft soil.');
  return true;
}

export function plantSeed(garden, col, row, cropId) {
  const plot = plotOf(garden, col, row);
  const def = CROPS[cropId];
  if (!def) return false;
  if (plot.weed) {
    setMessage(garden, 'A weed is in the way — clear it with the hoe first.');
    return false;
  }
  if (!plot.tilled) {
    setMessage(garden, 'Till the soil with the hoe before planting.');
    return false;
  }
  if (plot.crop) {
    setMessage(garden, `Something is already growing here (${CROPS[plot.crop.type].name}).`);
    return false;
  }
  if (garden.seeds[cropId] <= 0) {
    setMessage(garden, `No ${def.name} seeds left — buy more in the seed shop.`);
    return false;
  }
  garden.seeds[cropId] -= 1;
  plot.crop = { type: cropId, progress: 0, dryDays: 0 };
  garden.stats.planted += 1;
  setMessage(garden, `${def.name} planted. Keep it watered and it will be ready in ${def.days} days.`);
  return true;
}

export function waterPlot(garden, col, row) {
  const plot = plotOf(garden, col, row);
  if (!plot.tilled) {
    setMessage(garden, 'Nothing to water here — till the soil first.');
    return false;
  }
  if (plot.moisture >= MAX_MOISTURE) {
    setMessage(garden, 'This soil is soaked already. Water another plot.');
    return false;
  }
  plot.moisture += 1;
  garden.stats.watered += 1;
  if (plot.crop) setMessage(garden, `Watered the ${CROPS[plot.crop.type].name}. It will drink overnight.`);
  else setMessage(garden, 'Watered the soil. Plant a seed here while it is damp.');
  return true;
}

export function harvestPlot(garden, col, row) {
  const plot = plotOf(garden, col, row);
  if (!plot.crop) {
    setMessage(garden, 'Nothing to pick here.');
    return false;
  }
  if (!isReady(plot.crop)) {
    const def = CROPS[plot.crop.type];
    setMessage(garden, `${def.name} is still growing (${plot.crop.progress}/${def.days} days). Water it!`);
    return false;
  }
  garden.harvest[plot.crop.type] += 1;
  garden.stats.harvested += 1;
  plot.crop = null;
  setMessage(garden, `Harvested! It is in your basket — sell it when the basket is full.`);
  return true;
}

export function buySeed(garden, cropId) {
  const def = CROPS[cropId];
  if (!def) return false;
  if (garden.coins < def.cost) {
    setMessage(garden, `Not enough coins for ${def.name} seeds (${def.cost} coins). Sell your harvest!`);
    return false;
  }
  garden.coins -= def.cost;
  garden.seeds[cropId] += 1;
  setMessage(garden, `Bought 1 ${def.name} seed for ${def.cost} coins.`);
  return true;
}

export function sellHarvest(garden) {
  const value = harvestValue(garden);
  if (value <= 0) {
    setMessage(garden, 'Your basket is empty — harvest ripe crops first.');
    return false;
  }
  garden.coins += value;
  garden.stats.earned += value;
  garden.stats.sold += harvestCount(garden);
  garden.harvest = emptySeeds();
  setMessage(garden, `Sold the harvest for ${value} coins! (${garden.coins} coins now.)`);
  if (garden.coins >= garden.goal && !garden.won) {
    garden.won = true;
    setMessage(garden, `Season goal reached — ${garden.goal} coins! Keep growing to the last day.`);
  }
  return true;
}

// ---- the day turns ----

/** Dawn growth: a watered crop grows one step and drinks; a dry crop stalls. */
function growAtDawn(garden) {
  for (const plot of garden.plots) {
    if (!plot.crop) continue;
    if (plot.moisture >= 1) {
      plot.crop.progress += 1;
      plot.crop.dryDays = 0;
      plot.moisture -= 1;
    } else {
      plot.crop.dryDays += 1;
      if (plot.crop.dryDays >= DRY_DAYS_TO_WILT) {
        plot.crop = null;
        plot.moisture = 0;
      }
    }
  }
}

function sproutWeeds(garden, random) {
  let spawned = 0;
  for (const plot of garden.plots) {
    if (plot.tilled && !plot.crop && !plot.weed && random.next() < WEED_CHANCE) {
      plot.weed = true;
      spawned += 1;
    }
  }
  return spawned;
}

function gradeSeason(garden) {
  const earned = garden.stats.earned;
  if (earned >= garden.goal) return 'S — Master Gardener!';
  if (earned >= 100) return 'A — Fine Harvest';
  if (earned >= 60) return 'B — Growing Strong';
  if (earned >= 30) return 'C — A Start';
  return 'D — The soil remembers';
}

/** End the day: rain waters, crops grow, weeds sprout, the next dawn breaks. */
export function endDay(garden, random) {
  if (garden.over) return false;
  if (garden.day >= SEASON_DAYS) {
    garden.over = true;
    garden.grade = gradeSeason(garden);
    setMessage(garden, `Season over! You earned ${garden.stats.earned} coins — ${garden.grade}`);
    return true;
  }
  garden.day += 1;
  garden.weather = garden.forecast[garden.day - 1];
  if (garden.weather === 'rainy') {
    for (const plot of garden.plots) {
      if (plot.tilled) plot.moisture = Math.min(MAX_MOISTURE, plot.moisture + 1);
    }
  }
  growAtDawn(garden);
  const weeds = sproutWeeds(garden, random);
  const rainNote = garden.weather === 'rainy' ? ' Rain watered every bed for free!' : '';
  const weedNote = weeds > 0 ? ` ${weeds} weed${weeds > 1 ? 's' : ''} sprouted overnight.` : '';
  setMessage(garden, `Day ${garden.day} of ${SEASON_DAYS} — ${garden.weather}.` + rainNote + weedNote);
  return true;
}
