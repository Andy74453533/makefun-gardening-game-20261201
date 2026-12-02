// Sunpetal Garden: boot and the one loop. The game moves between three
// screens — title, play and season summary — and the world advances one
// fixed step per frame for ambient motion (clouds, the butterfly, banners).
//
// ?seed=N fixes the weather forecast. ?shot=start|play|harvest|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { SEASON_DAYS } from './config.js';
import { createRandom } from './random.js';
import { createGarden, tillPlot, plantSeed, waterPlot, harvestPlot, buySeed, sellHarvest, endDay, plotOf } from './garden.js';
import { createInput, takeInput, clickedPlot, ACTION_END_DAY, ACTION_SELL, ACTION_MUTE } from './input.js';
import { createRenderer, SCREEN_TITLE, SCREEN_PLAY, SCREEN_SUMMARY } from './render.js';
import { createSound } from './sound.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const renderer = createRenderer(canvas);
const input = createInput(canvas);
const sound = createSound();

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, createRandom(seed));
  const state = {
    garden: scene.garden,
    screen: scene.screen,
    tool: scene.tool,
    seed: scene.seed,
    hover: scene.hover,
    mouse: { x: 700, y: 300, inside: true },
    banner: null,
    time: 1200,
    muted: false,
  };
  // Point the watering can at the hovered plot for the play/start shots.
  if (scene.hover) {
    const gx = 288 + scene.hover.col * 114 + 50;
    const gy = 92 + scene.hover.row * 114 + 40;
    state.mouse.x = gx;
    state.mouse.y = gy;
  }
  let painted = 0;
  function paint() {
    renderer.draw(state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const random = createRandom(seed);
  let garden = createGarden(random);
  let screen = SCREEN_TITLE;
  let tool = 'can';
  let seedId = 'radish';
  let banner = null;
  let waterFlash = 0;

  function showBanner(text, sub) {
    banner = { text, sub, at: performance.now() };
  }

  function startGame() {
    garden = createGarden(createRandom(seed));
    screen = SCREEN_PLAY;
    tool = 'can';
    seedId = 'radish';
    showBanner(`Day 1 — ${garden.weather}`, 'Till a bed, plant a seed, keep it watered.');
    announce('Playing Sunpetal Garden. Day 1 of 10.');
  }

  function finishDay() {
    if (garden.over) return;
    const wasLast = garden.day >= SEASON_DAYS;
    endDay(garden, random);
    sound.day();
    if (garden.over) {
      screen = SCREEN_SUMMARY;
      if (garden.won) sound.win();
      announce(`Season over. ${garden.grade}`);
    } else {
      showBanner(`Day ${garden.day} — ${garden.weather}`, garden.weather === 'rainy' ? 'Rain watered every bed!' : 'Water anything thirsty.');
      announce(`Day ${garden.day} of ${SEASON_DAYS}.`);
    }
    void wasLast;
  }

  function usePlot(col, row) {
    const plot = plotOf(garden, col, row);
    if (plot.weed) {
      if (tillPlot(garden, col, row)) sound.plant();
      return;
    }
    if (tool === 'hoe') {
      if (tillPlot(garden, col, row)) sound.plant();
      else sound.error();
      return;
    }
    if (tool === 'can') {
      if (waterPlot(garden, col, row)) {
        waterFlash = performance.now();
        sound.water();
      } else sound.error();
      return;
    }
    if (tool === 'basket') {
      if (harvestPlot(garden, col, row)) sound.harvest();
      else sound.error();
      return;
    }
  }

  function handleIntent(intent) {
    if (!intent) return;
    if (intent.action === ACTION_MUTE) {
      sound.toggleMute();
      return;
    }
    if (screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (screen === SCREEN_SUMMARY) {
      startGame();
      return;
    }
    if (intent.action === ACTION_END_DAY) {
      finishDay();
      return;
    }
    if (intent.action === ACTION_SELL) {
      if (sellHarvest(garden)) sound.coin();
      else sound.error();
      return;
    }
    if (intent.pick === 'tool') {
      tool = intent.id;
      return;
    }
    if (intent.pick === 'seed') {
      if (garden.seeds[intent.id] > 0) {
        seedId = intent.id;
        tool = 'can';
      } else if (buySeed(garden, intent.id)) {
        seedId = intent.id;
        tool = 'can';
        sound.coin();
      } else sound.error();
      return;
    }
    if (intent.plot) {
      // A seed is planted with the can selected: clicking a tilled empty plot
      // plants the chosen seed; clicking a planted one waters it.
      const plot = plotOf(garden, intent.plot.col, intent.plot.row);
      if (tool === 'can' && plot.tilled && !plot.crop && !plot.weed && garden.seeds[seedId] > 0) {
        if (plantSeed(garden, intent.plot.col, intent.plot.row, seedId)) {
          sound.plant();
          return;
        }
      }
      usePlot(intent.plot.col, intent.plot.row);
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    const intent = takeInput(input);
    if (intent) handleIntent(intent);
    const hover = input.mouse.inside ? clickedPlot({ click: { x: input.mouse.x, y: input.mouse.y } }) : null;
    void waterFlash;
    renderer.draw({
      garden,
      screen,
      tool,
      seed: seedId,
      hover,
      mouse: input.mouse,
      banner,
      time: now,
      muted: sound.muted,
    });
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) announce('Sunpetal Garden paused while the tab is hidden.');
  });
  announce('Sunpetal Garden. Click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
