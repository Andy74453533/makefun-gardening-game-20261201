// Sunpetal Garden: pointer and keyboard input. The canvas reports clicks in
// logical 1280x800 coordinates; this module turns them into game intents
// (tool picked, seed picked, plot used, button pressed) for main.js to act on.
import { LAYOUT, TOOL_ORDER, CROP_ORDER, CROPS, plotAt } from './config.js';

export const ACTION_END_DAY = 1;
export const ACTION_SELL = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  const input = {
    mouse: { x: -1, y: -1, inside: false },
    click: null,
    key: null,
  };

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('pointermove', (event) => {
    const point = toLogical(event);
    input.mouse.x = point.x;
    input.mouse.y = point.y;
    input.mouse.inside = true;
  });
  canvas.addEventListener('pointerleave', () => {
    input.mouse.inside = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    input.click = toLogical(event);
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.key = event.key.toLowerCase();
  });
  return input;
}

/** Which plot (if any) the last click landed on. */
export function clickedPlot(input) {
  if (!input.click) return null;
  return plotAt(input.click.x, input.click.y);
}

/**
 * Turn one click / keypress into an action. Returns an object describing it,
 * or null. Tool and seed picks are reported as { pick: 'tool'|'seed', id }.
 */
export function takeInput(input) {
  const click = input.click;
  const key = input.key;
  input.click = null;
  input.key = null;

  if (key === ' ') return { action: ACTION_END_DAY };
  if (key === 'm') return { action: ACTION_MUTE };
  if (key) {
    for (const id of TOOL_ORDER) {
      if (key === (id === 'hoe' ? '1' : id === 'can' ? '2' : '3')) return { pick: 'tool', id };
    }
    for (const id of CROP_ORDER) {
      if (key === CROPS[id].key) return { pick: 'seed', id };
    }
  }
  if (!click) return null;

  const { x, y } = click;
  const end = LAYOUT.endDayButton;
  if (x >= end.x && x < end.x + end.w && y >= end.y && y < end.y + end.h) return { action: ACTION_END_DAY };
  const sell = LAYOUT.sellButton;
  if (x >= sell.x && x < sell.x + sell.w && y >= sell.y && y < sell.y + sell.h) return { action: ACTION_SELL };
  const mute = LAYOUT.muteButton;
  if (x >= mute.x && x < mute.x + mute.w && y >= mute.y && y < mute.y + mute.h) return { action: ACTION_MUTE };

  // Toolbar: three tools, then the seed shop rows.
  const tool = LAYOUT.toolRow;
  for (let index = 0; index < TOOL_ORDER.length; index += 1) {
    const rowY = tool.y + index * (tool.h + tool.gap);
    if (x >= tool.x && x < tool.x + tool.w && y >= rowY && y < rowY + tool.h) {
      return { pick: 'tool', id: TOOL_ORDER[index] };
    }
  }
  const seed = LAYOUT.seedRow;
  for (let index = 0; index < CROP_ORDER.length; index += 1) {
    const rowY = seed.y + index * (seed.h + seed.gap);
    if (x >= seed.x && x < seed.x + seed.w && y >= rowY && y < rowY + seed.h) {
      return { pick: 'seed', id: CROP_ORDER[index] };
    }
  }
  const plot = plotAt(x, y);
  if (plot) return { plot };
  return { click: { x, y } };
}
