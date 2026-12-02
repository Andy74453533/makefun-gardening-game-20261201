// Sunpetal Garden: the staged scenes behind ?shot=start|play|harvest|end.
// Each scene plays the REAL garden rules forward from a fresh garden with a
// scripted gardener — tilling, planting a mix of crops, watering every
// morning, harvesting what ripens and selling it — so every screenshot is a
// frame a real playthrough reaches, and the same seed always gives the same
// frame. The gardener never cheats: it only calls the garden's own actions.
import { COLS, ROWS, CROP_ORDER } from './config.js';
import { createGarden, tillPlot, plantSeed, waterPlot, harvestPlot, buySeed, sellHarvest, endDay, isReady, plotOf } from './garden.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';

// Day 1 the purse is small, so the first planting uses only cheap seed.
const CHEAP_ROTATION = ['radish', 'carrot', 'lettuce', 'radish', 'carrot', 'lettuce'];

/** Plant one plot, buying the seed first; fall back to radish when broke. */
function plantAffordable(garden, col, row, type) {
  if (garden.seeds[type] <= 0 && !buySeed(garden, type)) {
    if (type === 'radish') return;
    type = 'radish';
    if (garden.seeds[type] <= 0 && !buySeed(garden, type)) return;
  }
  plantSeed(garden, col, row, type);
}

/** Water every tilled bed that is not soaked yet. */
function waterAll(garden) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = plotOf(garden, col, row);
      if (plot.tilled && plot.moisture < 2) waterPlot(garden, col, row);
    }
  }
}

/** Till every bed, plant a spread of cheap crops and water them all once.
 * A few premium plots (tomato, pumpkin, sunflower) are planted first when
 * the purse allows, so the beds show every crop from the start. */
function plantWholeGarden(garden) {
  let seedIndex = 0;
  const premium = { '4,0': 'tomato', '5,0': 'pumpkin', '5,1': 'sunflower', '4,1': 'tomato' };
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      tillPlot(garden, col, row);
    }
  }
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const fancy = premium[`${col},${row}`];
      plantAffordable(garden, col, row, fancy ?? CHEAP_ROTATION[seedIndex % CHEAP_ROTATION.length]);
      seedIndex += 1;
      waterPlot(garden, col, row);
    }
  }
}

/** A quiet day: water the beds, sell what is in the basket, sleep. */
function quietDay(garden, random) {
  waterAll(garden);
  sellHarvest(garden);
  endDay(garden, random);
}

/** One morning's chores: sell yesterday's basket first (so there are coins
 * for seed), water everything thirsty, clear weeds, replant gaps. */
function morningChores(garden) {
  sellHarvest(garden);
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = plotOf(garden, col, row);
      if (plot.weed) tillPlot(garden, col, row);
      if (plot.crop && isReady(plot.crop)) harvestPlot(garden, col, row);
      if (plot.tilled && !plot.crop && !plot.weed) {
        // Replant cheap: the purse must stretch over all 24 beds.
        plantAffordable(garden, col, row, CHEAP_ROTATION[(col + row) % CHEAP_ROTATION.length]);
      }
      if (plot.tilled && plot.moisture < 2) waterPlot(garden, col, row);
    }
  }
}

/**
 * Stage the named scene on a fresh garden and return what to draw:
 * the screen, the tool in hand, the seed selected and the plot to hover.
 */
export function stageShot(name, random) {
  const garden = createGarden(random);
  if (name === 'start') {
    // Day 1: a few beds tilled, first seeds in, can in hand — the title screen.
    tillPlot(garden, 0, 0);
    tillPlot(garden, 1, 0);
    tillPlot(garden, 2, 0);
    tillPlot(garden, 0, 1);
    tillPlot(garden, 1, 1);
    plantSeed(garden, 0, 0, 'radish');
    plantSeed(garden, 1, 0, 'carrot');
    plantSeed(garden, 2, 0, 'radish');
    waterPlot(garden, 0, 0);
    waterPlot(garden, 1, 0);
    return { garden, screen: SCREEN_TITLE, tool: 'can', seed: 'radish', hover: { col: 2, row: 0 } };
  }
  if (name === 'harvest') {
    // Day 7: beds full of ripe crops, basket in hand, mid-harvest. Two quiet
    // days of watering-only at the end let the last plantings ripen, so the
    // beds show sprouts, bushes and ripe crops side by side.
    plantWholeGarden(garden);
    for (let day = 0; day < 4; day += 1) {
      morningChores(garden);
      endDay(garden, random);
    }
    for (let day = 0; day < 2; day += 1) {
      quietDay(garden, random);
    }
    waterAll(garden);
    // Pick a few ripe crops first, so the basket is visibly full mid-harvest.
    let picked = 0;
    for (let row = 0; row < ROWS && picked < 4; row += 1) {
      for (let col = 0; col < COLS && picked < 4; col += 1) {
        const plot = plotOf(garden, col, row);
        if (plot.crop && isReady(plot.crop) && harvestPlot(garden, col, row)) picked += 1;
      }
    }
    return { garden, screen: SCREEN_PLAY, tool: 'basket', seed: 'tomato', hover: { col: 3, row: 1 } };
  }
  if (name === 'end') {
    // The full season, played to the last day: the summary screen.
    plantWholeGarden(garden);
    for (let day = 0; day < 9; day += 1) {
      morningChores(garden);
      endDay(garden, random);
    }
    morningChores(garden);
    sellHarvest(garden);
    endDay(garden, random);
    return { garden, screen: SCREEN_SUMMARY, tool: 'can', seed: 'pumpkin', hover: null };
  }
  // 'play' (and anything else): Day 5, crops at every stage, can in hand.
  // Four chore mornings fund the replanting from the previous day's sales,
  // so the beds stay full; a last watering leaves the soil damp.
  plantWholeGarden(garden);
  for (let day = 0; day < 4; day += 1) {
    morningChores(garden);
    endDay(garden, random);
  }
  waterAll(garden);
  return { garden, screen: SCREEN_PLAY, tool: 'can', seed: 'carrot', hover: { col: 1, row: 2 } };
}
