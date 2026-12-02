// Sunpetal Garden: every pixel the game shows. All art is drawn in code —
// soil beds, crops at each growth stage, the watering can in the player's
// hand, the season calendar, the seed shop and the harvest basket — so the
// game ships no image files and works fully offline.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CROPS, CROP_ORDER, TOOLS, TOOL_ORDER,
  WEATHERS, SEASON_NAME, SEASON_DAYS, LAYOUT, COLS, ROWS, plotRect,
} from './config.js';
import { cropStage, isReady, harvestValue, harvestCount, STAGE_SEED, STAGE_SPROUT, STAGE_GROWING, STAGE_READY } from './garden.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_SUMMARY = 'summary';

const SKY_TOP = '#8ec9ee';
const SKY_BOTTOM = '#e8f6d8';
const GRASS = '#7cc46a';
const GRASS_DARK = '#68ad58';
const SOIL_DRY = '#8a5a33';
const SOIL_WET = '#5f3d20';
const WOOD = '#8b5e34';
const PANEL = 'rgba(255, 251, 235, 0.94)';
const PANEL_EDGE = '#c9a86a';
const INK = '#3a2c18';
const INK_SOFT = '#6b5636';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function leaf(ctx, x, y, size, angle, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** One crop plant, drawn for its growth stage, centred at (cx, baseY). */
function drawCrop(ctx, crop, cx, baseY, size) {
  const def = CROPS[crop.type];
  const stage = cropStage(crop);
  const t = crop.type;
  if (stage === STAGE_SEED) {
    // Freshly sown: three little green shoots poking out of the soil.
    ctx.strokeStyle = '#5da24e';
    ctx.lineWidth = 2.5;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx, baseY);
      ctx.lineTo(cx + dx - 2, baseY - 9);
      ctx.moveTo(cx + dx, baseY);
      ctx.lineTo(cx + dx + 2, baseY - 9);
      ctx.stroke();
    }
    ctx.fillStyle = '#5a3d22';
    ellipse(ctx, cx - 6, baseY - 2, 2.5, 2);
    ellipse(ctx, cx + 6, baseY - 2, 2.5, 2);
    return;
  }
  if (stage === STAGE_SPROUT) {
    leaf(ctx, cx - 5, baseY - 8, 14, -0.6, def.leaf);
    leaf(ctx, cx + 5, baseY - 8, 14, 0.6, def.leaf);
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 8);
    ctx.stroke();
    return;
  }
  if (stage === STAGE_GROWING) {
    leaf(ctx, cx - 12, baseY - 12, 20, -0.9, def.leaf);
    leaf(ctx, cx + 12, baseY - 12, 20, 0.9, def.leaf);
    leaf(ctx, cx, baseY - 18, 22, 0, def.leaf);
    leaf(ctx, cx - 6, baseY - 8, 16, -0.4, def.leaf);
    leaf(ctx, cx + 6, baseY - 8, 16, 0.4, def.leaf);
    if (t === 'sunflower') {
      ctx.strokeStyle = '#3f7d3a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(cx, baseY);
      ctx.lineTo(cx, baseY - 34);
      ctx.stroke();
    }
    return;
  }
  // STAGE_READY: the fruit shows, with a golden ring so ripe crops read at a glance.
  ctx.strokeStyle = '#ffd94d';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, baseY - 16, size * 0.42, 0, Math.PI * 2);
  ctx.stroke();
  if (t === 'radish') {
    leaf(ctx, cx - 8, baseY - 30, 18, -0.7, def.leaf);
    leaf(ctx, cx + 8, baseY - 30, 18, 0.7, def.leaf);
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx, baseY - 12, 15, 13);
    ctx.fillStyle = '#f7a8bd';
    ellipse(ctx, cx - 5, baseY - 16, 4, 3);
  } else if (t === 'carrot') {
    leaf(ctx, cx - 7, baseY - 34, 20, -0.5, def.leaf);
    leaf(ctx, cx + 7, baseY - 34, 20, 0.5, def.leaf);
    leaf(ctx, cx, baseY - 38, 20, 0, def.leaf);
    ctx.fillStyle = def.fruit;
    ctx.beginPath();
    ctx.moveTo(cx - 9, baseY - 22);
    ctx.lineTo(cx + 9, baseY - 22);
    ctx.lineTo(cx, baseY + 2);
    ctx.closePath();
    ctx.fill();
  } else if (t === 'lettuce') {
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx, baseY - 12, 20, 15);
    ctx.fillStyle = '#c8ec7a';
    ellipse(ctx, cx - 6, baseY - 16, 9, 7);
    ellipse(ctx, cx + 6, baseY - 14, 9, 7);
  } else if (t === 'tomato') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 34);
    ctx.stroke();
    leaf(ctx, cx - 10, baseY - 22, 16, -0.8, def.leaf);
    leaf(ctx, cx + 10, baseY - 22, 16, 0.8, def.leaf);
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx - 10, baseY - 12, 8, 8);
    ellipse(ctx, cx + 10, baseY - 12, 8, 8);
    ellipse(ctx, cx, baseY - 8, 9, 9);
  } else if (t === 'sunflower') {
    ctx.strokeStyle = '#3f7d3a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 46);
    ctx.stroke();
    leaf(ctx, cx - 8, baseY - 20, 16, -0.8, def.leaf);
    ctx.fillStyle = def.fruit;
    for (let petal = 0; petal < 8; petal += 1) {
      const a = (petal / 8) * Math.PI * 2;
      ellipse(ctx, cx + Math.cos(a) * 14, baseY - 48 + Math.sin(a) * 14, 7, 5);
    }
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, cx, baseY - 48, 11, 11);
  } else if (t === 'pumpkin') {
    leaf(ctx, cx - 14, baseY - 16, 18, -0.7, def.leaf);
    leaf(ctx, cx + 14, baseY - 16, 18, 0.7, def.leaf);
    ctx.fillStyle = def.fruit;
    ellipse(ctx, cx, baseY - 10, 22, 16);
    ctx.strokeStyle = '#d96a00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, baseY - 24);
    ctx.lineTo(cx, baseY + 4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 10, baseY - 22);
    ctx.quadraticCurveTo(cx - 12, baseY - 8, cx - 10, baseY + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 10, baseY - 22);
    ctx.quadraticCurveTo(cx + 12, baseY - 8, cx + 10, baseY + 2);
    ctx.stroke();
  }
}

/** A weed tuft: spiky dark-green blades, clearly not a crop. */
function drawWeed(ctx, cx, baseY) {
  ctx.strokeStyle = '#2e6b2e';
  ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx + i * 5, baseY - 14, cx + i * 9, baseY - 22 - Math.abs(i) * -2);
    ctx.stroke();
  }
}

/** The watering can the player holds: drawn at the pointer when it is the tool. */
function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#5b8fd6';
  roundRect(ctx, -16, -12, 34, 26, 7);
  ctx.fill();
  ctx.fillStyle = '#4a7cc0';
  ctx.beginPath();
  ctx.moveTo(18, -6);
  ctx.lineTo(38, -22);
  ctx.lineTo(42, -16);
  ctx.lineTo(20, 2);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7fb3e8';
  ellipse(ctx, 42, -20, 6, 5);
  ctx.strokeStyle = '#3d6aa8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-18, 2, 12, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#ffd94d';
  ellipse(ctx, 2, -14, 5, 3);
  ctx.restore();
  // Falling droplets under the rose.
  ctx.fillStyle = 'rgba(120, 180, 240, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    ellipse(ctx, x + 40 + i * 3, y + 6 + i * 9, 2.5, 4);
  }
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  function drawSky(time) {
    const grad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    grad.addColorStop(0, SKY_TOP);
    grad.addColorStop(0.55, '#cfeeda');
    grad.addColorStop(1, '#e8f6d8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    // Rolling hills and the lawn the beds sit on.
    ctx.fillStyle = GRASS_DARK;
    ctx.beginPath();
    ctx.moveTo(0, 700);
    ctx.quadraticCurveTo(320, 640, 640, 690);
    ctx.quadraticCurveTo(960, 730, 1280, 680);
    ctx.lineTo(1280, 800);
    ctx.lineTo(0, 800);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = GRASS;
    ctx.fillRect(0, 690, CANVAS_WIDTH, 110);
    // Wildflowers along the bottom lawn, below the panels.
    const petalColors = ['#ff9ecf', '#ffd94d', '#ffffff', '#c9a8ff'];
    for (let i = 0; i < 26; i += 1) {
      const fx = 20 + i * 49 + ((i * 37) % 23);
      const fy = 742 + ((i * 53) % 40);
      ctx.fillStyle = petalColors[i % petalColors.length];
      ellipse(ctx, fx, fy, 5, 5);
      ctx.fillStyle = '#ffedb0';
      ellipse(ctx, fx, fy, 2.5, 2.5);
      ctx.strokeStyle = '#4d8f3a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy + 4);
      ctx.lineTo(fx, fy + 14);
      ctx.stroke();
    }
  }

  function drawTopBar(garden, muted) {
    const bar = LAYOUT.topBar;
    ctx.fillStyle = 'rgba(255, 251, 235, 0.92)';
    ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
    ctx.fillStyle = PANEL_EDGE;
    ctx.fillRect(bar.x, bar.y + bar.h - 3, bar.w, 3);
    ctx.fillStyle = INK;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌻 Sunpetal Garden', 16, 36);
    // Season calendar: one cell per day, weather icon, today ringed.
    const cal = LAYOUT.calendar;
    ctx.font = 'bold 12px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(`${SEASON_NAME} — Day ${garden.day} / ${SEASON_DAYS}`, cal.x, 8);
    for (let day = 1; day <= SEASON_DAYS; day += 1) {
      const x = cal.x + (day - 1) * (cal.cellW + cal.gap);
      const y = cal.y + 8;
      ctx.fillStyle = day === garden.day ? '#ffe9a8' : '#fffdf4';
      roundRect(ctx, x, y, cal.cellW, cal.cellH - 8, 7);
      ctx.fill();
      ctx.strokeStyle = day === garden.day ? '#d99a1f' : PANEL_EDGE;
      ctx.lineWidth = day === garden.day ? 3 : 1.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(day), x + cal.cellW / 2, y + 13);
      ctx.font = '15px serif';
      ctx.fillText(WEATHERS[garden.forecast[day - 1]].icon, x + cal.cellW / 2, y + 29);
    }
    ctx.textAlign = 'left';
    // Coins and goal.
    ctx.fillStyle = INK;
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText(`🪙 ${garden.coins}`, 1010, 26);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(`Goal ${garden.goal} coins`, 1010, 50);
    const mute = LAYOUT.muteButton;
    ctx.fillStyle = '#fffdf4';
    roundRect(ctx, mute.x, mute.y, mute.w, mute.h, 8);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = '20px serif';
    ctx.textAlign = 'center';
    ctx.fillText(muted ? '🔇' : '🔊', mute.x + mute.w / 2, mute.y + mute.h / 2 + 1);
    ctx.textAlign = 'left';
  }

  function drawLeftPanel(state) {
    const garden = state.garden;
    const p = LAYOUT.leftPanel;
    ctx.fillStyle = PANEL;
    roundRect(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('🧰 Tools  (keys 1–3)', p.x + 14, p.y + 24);
    const tool = LAYOUT.toolRow;
    TOOL_ORDER.forEach((id, index) => {
      const y = tool.y + index * (tool.h + tool.gap);
      const active = state.tool === id;
      ctx.fillStyle = active ? '#ffe9a8' : '#fffdf4';
      roundRect(ctx, tool.x, y, tool.w, tool.h, 8);
      ctx.fill();
      ctx.strokeStyle = active ? '#d99a1f' : PANEL_EDGE;
      ctx.lineWidth = active ? 3 : 1.5;
      ctx.stroke();
      ctx.fillStyle = INK;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(`${TOOLS[id].key} · ${TOOLS[id].name}`, tool.x + 12, y + 18);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = INK_SOFT;
      ctx.fillText(TOOLS[id].hint, tool.x + 12, y + 35);
    });
    // Seed shop: name, price, owned count. Clicking buys one seed.
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('🌱 Seed Shop — click to buy', p.x + 14, 292);
    const seed = LAYOUT.seedRow;
    CROP_ORDER.forEach((id, index) => {
      const def = CROPS[id];
      const y = seed.y + index * (seed.h + seed.gap);
      const selected = state.seed === id;
      const afford = garden.coins >= def.cost;
      ctx.fillStyle = selected ? '#dff0c8' : '#fffdf4';
      roundRect(ctx, seed.x, y, seed.w, seed.h, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? '#5a9e3f' : PANEL_EDGE;
      ctx.lineWidth = selected ? 3 : 1.5;
      ctx.stroke();
      ctx.fillStyle = def.fruit;
      ellipse(ctx, seed.x + 22, y + 19, 11, 11);
      ctx.fillStyle = INK;
      ctx.font = 'bold 15px Georgia, serif';
      ctx.fillText(def.name, seed.x + 40, y + 15);
      ctx.font = '12px Georgia, serif';
      ctx.fillStyle = afford ? INK_SOFT : '#c0392b';
      ctx.fillText(`${def.cost} coins · ${def.days}d → ${def.sell}c`, seed.x + 40, y + 32);
      ctx.fillStyle = INK;
      ctx.font = 'bold 13px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(`x${garden.seeds[id]}`, seed.x + seed.w - 12, y + 19);
      ctx.textAlign = 'left';
      ctx.font = '11px Georgia, serif';
      ctx.fillStyle = INK_SOFT;
      ctx.fillText(`key ${def.key}`, seed.x + seed.w - 44, y + 44);
    });
    ctx.fillStyle = INK_SOFT;
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Tip: radish is fast cash,', p.x + 14, p.y + 576);
    ctx.fillText('pumpkin pays big — if you water it.', p.x + 14, p.y + 594);
  }

  function drawGarden(state) {
    const garden = state.garden;
    const g = LAYOUT.garden;
    // Wooden bed frames.
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const r = plotRect(col, row);
        ctx.fillStyle = WOOD;
        roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 10);
        ctx.fill();
      }
    }
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < COLS; col += 1) {
        const plot = garden.plots[row * COLS + col];
        const r = plotRect(col, row);
        ctx.fillStyle = plot.tilled ? (plot.moisture > 0 ? SOIL_WET : SOIL_DRY) : '#a8c686';
        roundRect(ctx, r.x, r.y, r.w, r.h, 8);
        ctx.fill();
        if (plot.tilled) {
          // Furrows.
          ctx.strokeStyle = 'rgba(0,0,0,0.18)';
          ctx.lineWidth = 2;
          for (let f = 1; f <= 3; f += 1) {
            ctx.beginPath();
            ctx.moveTo(r.x + 8, r.y + (f * r.h) / 4);
            ctx.lineTo(r.x + r.w - 8, r.y + (f * r.h) / 4);
            ctx.stroke();
          }
          // Moisture drops.
          if (plot.moisture > 0) {
            ctx.fillStyle = 'rgba(120, 180, 240, 0.9)';
            for (let d = 0; d < plot.moisture; d += 1) {
              ellipse(ctx, r.x + 16 + d * 14, r.y + 12, 3, 4.5);
            }
          }
        } else {
          // Untilled grass tufts.
          ctx.strokeStyle = '#5da24e';
          ctx.lineWidth = 2;
          for (let t = 0; t < 3; t += 1) {
            const tx = r.x + 22 + t * 28;
            ctx.beginPath();
            ctx.moveTo(tx, r.y + r.h - 14);
            ctx.lineTo(tx - 4, r.y + r.h - 30);
            ctx.moveTo(tx, r.y + r.h - 14);
            ctx.lineTo(tx + 4, r.y + r.h - 30);
            ctx.stroke();
          }
        }
        if (plot.weed) drawWeed(ctx, r.x + r.w / 2, r.y + r.h - 12);
        if (plot.crop) drawCrop(ctx, plot.crop, r.x + r.w / 2, r.y + r.h - 12, 34);
        if (plot.crop && isReady(plot.crop)) {
          ctx.fillStyle = '#2e7d32';
          ctx.font = 'bold 12px Georgia, serif';
          ctx.textAlign = 'center';
          ctx.fillText('READY!', r.x + r.w / 2, r.y + 18);
          ctx.textAlign = 'left';
        }
        // Hover ring for the plot under the pointer.
        if (state.hover && state.hover.col === col && state.hover.row === row) {
          ctx.strokeStyle = state.tool === 'basket' ? '#2e7d32' : '#ffd94d';
          ctx.lineWidth = 3;
          roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 8);
          ctx.stroke();
        }
      }
    }
    // A butterfly drifting over the beds.
    const bx = 320 + ((state.time / 28) % 640);
    const by = 120 + Math.sin(state.time / 700) * 14;
    const flap = Math.sin(state.time / 90) * 0.5;
    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = '#ff9ecf';
    ctx.beginPath();
    ctx.ellipse(-6, -flap * 6, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(6, flap * 6, 8, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawRightPanel(state) {
    const garden = state.garden;
    const p = LAYOUT.rightPanel;
    ctx.fillStyle = PANEL;
    roundRect(ctx, p.x, p.y, p.w, p.h, 12);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('🧺 Harvest Basket', p.x + 14, p.y + 26);
    let y = p.y + 52;
    let any = false;
    for (const id of CROP_ORDER) {
      const count = garden.harvest[id];
      if (count === 0) continue;
      any = true;
      ctx.fillStyle = CROPS[id].fruit;
      ellipse(ctx, p.x + 26, y, 10, 10);
      ctx.fillStyle = INK;
      ctx.font = '15px Georgia, serif';
      ctx.fillText(`${CROPS[id].name}  x${count}`, p.x + 44, y + 5);
      ctx.textAlign = 'right';
      ctx.fillText(`${count * CROPS[id].sell}c`, p.x + p.w - 16, y + 5);
      ctx.textAlign = 'left';
      y += 28;
    }
    if (!any) {
      ctx.fillStyle = INK_SOFT;
      ctx.font = '14px Georgia, serif';
      ctx.fillText('Empty — pick ripe crops', p.x + 14, y + 5);
      ctx.fillText('with the basket (key 3).', p.x + 14, y + 25);
      y += 52;
    }
    const value = harvestValue(garden);
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText(`Basket value: ${value} coins`, p.x + 14, y + 22);
    // Season goal progress.
    const goalY = p.y + 330;
    ctx.fillStyle = INK;
    ctx.font = 'bold 17px Georgia, serif';
    ctx.fillText('🎯 Season Goal', p.x + 14, goalY);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(`${garden.stats.earned} / ${garden.goal} coins earned`, p.x + 14, goalY + 24);
    ctx.fillStyle = '#e8dcc0';
    roundRect(ctx, p.x + 14, goalY + 34, p.w - 28, 18, 9);
    ctx.fill();
    const ratio = Math.min(1, garden.stats.earned / garden.goal);
    ctx.fillStyle = ratio >= 1 ? '#5a9e3f' : '#e8a13c';
    if (ratio > 0) {
      roundRect(ctx, p.x + 14, goalY + 34, (p.w - 28) * ratio, 18, 9);
      ctx.fill();
    }
    ctx.fillStyle = INK_SOFT;
    ctx.font = '12px Georgia, serif';
    ctx.fillText(garden.won ? 'Goal reached! Keep growing. 🌻' : 'Reach the goal before Day 10 ends.', p.x + 14, goalY + 70);
    // Buttons.
    const sell = LAYOUT.sellButton;
    const canSell = value > 0;
    ctx.fillStyle = canSell ? '#5a9e3f' : '#cbbd9a';
    roundRect(ctx, sell.x, sell.y, sell.w, sell.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 17px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Sell Basket (+${value}c)`, sell.x + sell.w / 2, sell.y + sell.h / 2 + 6);
    const end = LAYOUT.endDayButton;
    ctx.fillStyle = garden.over ? '#cbbd9a' : '#e8862e';
    roundRect(ctx, end.x, end.y, end.w, end.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 19px Georgia, serif';
    ctx.fillText(garden.over ? 'Season Over' : '🌙 End Day  (Space)', end.x + end.w / 2, end.y + end.h / 2 + 7);
    ctx.textAlign = 'left';
    // Weather for tomorrow, from the forecast.
    ctx.fillStyle = INK;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillText('Tomorrow:', p.x + 14, end.y + end.h + 34);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    const tomorrow = garden.day < SEASON_DAYS ? WEATHERS[garden.forecast[garden.day]] : null;
    ctx.fillText(
      tomorrow ? `${tomorrow.icon} ${tomorrow.name}${tomorrow.rain ? ' — free watering!' : ''}` : '— the season ends —',
      p.x + 14, end.y + end.h + 56,
    );
  }

  function drawToast(state) {
    const toast = LAYOUT.toast;
    ctx.fillStyle = 'rgba(58, 44, 24, 0.85)';
    roundRect(ctx, toast.x, toast.y, toast.w, toast.h, 10);
    ctx.fill();
    ctx.fillStyle = '#fff8e6';
    ctx.font = '15px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.garden.message.slice(0, 88), toast.x + 14, toast.y + toast.h / 2 + 1);
    // How-to line under the toast.
    ctx.fillStyle = INK;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('How to play:  1 Hoe till  ·  2 Can water  ·  3 Basket harvest  ·  click a seed, then a tilled plot to plant.', LAYOUT.tips.x, LAYOUT.tips.y + 8);
    ctx.fillText('Crops grow at dawn only if the soil is damp. Rain waters for free. Weeds steal empty beds — hoe them away.', LAYOUT.tips.x, LAYOUT.tips.y + 28);
    ctx.fillText('Sell the basket to earn coins. Reach 150 coins before the season ends on Day 10!', LAYOUT.tips.x, LAYOUT.tips.y + 48);
    ctx.fillText('Sunflowers bring bees and pay 18 coins — a garden is more than a ledger.', LAYOUT.tips.x, LAYOUT.tips.y + 68);
  }

  function drawTitle(state) {
    ctx.fillStyle = 'rgba(30, 50, 25, 0.45)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'rgba(255, 251, 235, 0.97)';
    roundRect(ctx, 330, 150, 620, 420, 18);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = 'bold 52px Georgia, serif';
    ctx.fillText('🌻 Sunpetal Garden', 640, 225);
    ctx.font = 'italic 20px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText('A tiny season of soil, sun and patience', 640, 262);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = INK;
    ctx.fillText('Till the beds. Plant six kinds of seed.', 640, 320);
    ctx.fillText('Water them, chase the weeds, and sell', 640, 348);
    ctx.fillText('your harvest before Spring runs out.', 640, 376);
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillStyle = '#2e7d32';
    ctx.fillText(`Season goal: ${state.garden.goal} coins in ${SEASON_DAYS} days`, 640, 420);
    ctx.font = '17px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText('Mouse + keys 1–9 · Space ends the day · M mutes', 640, 458);
    const blink = Math.sin(state.time / 300) > 0;
    if (blink) {
      ctx.fillStyle = '#e8862e';
      ctx.font = 'bold 24px Georgia, serif';
      ctx.fillText('— Click anywhere to start —', 640, 520);
    }
    ctx.textAlign = 'left';
  }

  function drawSummary(state) {
    const garden = state.garden;
    ctx.fillStyle = 'rgba(30, 50, 25, 0.5)';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.fillStyle = 'rgba(255, 251, 235, 0.97)';
    roundRect(ctx, 330, 130, 620, 470, 18);
    ctx.fill();
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = INK;
    ctx.font = 'bold 44px Georgia, serif';
    ctx.fillText('🌻 Season Over', 640, 200);
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#2e7d32';
    ctx.fillText(garden.grade, 640, 248);
    const rows = [
      `Coins earned: ${garden.stats.earned}  (goal ${garden.goal})`,
      `Crops planted: ${garden.stats.planted}`,
      `Crops harvested: ${garden.stats.harvested}`,
      `Times watered: ${garden.stats.watered}`,
      `Weeds cleared: ${garden.stats.weedsCleared}`,
      `Crops sold in all: ${harvestCount(garden) + garden.stats.sold}`,
    ];
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = INK;
    rows.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 32));
    ctx.font = 'italic 17px Georgia, serif';
    ctx.fillStyle = INK_SOFT;
    ctx.fillText(garden.won ? 'The village market will talk about this garden.' : 'Next Spring, the soil will remember what you learned.', 640, 520);
    const blink = Math.sin(state.time / 300) > 0;
    if (blink) {
      ctx.fillStyle = '#e8862e';
      ctx.font = 'bold 20px Georgia, serif';
      ctx.fillText('— Click to play again —', 640, 560);
    }
    ctx.textAlign = 'left';
  }

  function drawDayBanner(state) {
    if (!state.banner) return;
    const age = state.time - state.banner.at;
    if (age > 1800) return;
    const alpha = age < 300 ? age / 300 : age > 1300 ? (1800 - age) / 500 : 1;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = 'rgba(58, 44, 24, 0.88)';
    roundRect(ctx, 440, 300, 400, 76, 14);
    ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.banner.text, 640, 338);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#fff8e6';
    ctx.fillText(state.banner.sub, 640, 364);
    ctx.restore();
    ctx.textAlign = 'left';
  }

  function draw(state) {
    drawSky(state.time);
    drawTopBar(state.garden, state.muted);
    drawLeftPanel(state);
    drawGarden(state);
    drawRightPanel(state);
    drawToast(state);
    // The watering can in the player's hand, following the pointer.
    if (state.screen === SCREEN_PLAY && state.tool === 'can' && state.mouse.inside) {
      drawWateringCan(ctx, state.mouse.x, state.mouse.y - 10, -0.15);
    }
    if (state.screen === SCREEN_TITLE) drawTitle(state);
    if (state.screen === SCREEN_SUMMARY) drawSummary(state);
    drawDayBanner(state);
  }

  return { draw };
}
