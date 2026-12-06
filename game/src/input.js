// input.js — mouse and keyboard for the Night Post Office. One job: turn the
// player's clicks and keys into walk-to-use orders. Click once and Milo walks
// there and uses it — walking and using answer at once, never two clicks.

import { FLOOR_Y, HOTSPOTS, LOST_LETTERS, PIGEONHOLES, VIEW_H, VIEW_W } from './config.js';
import { clickHotspot, sortingClick, useItemOnHotspot } from './puzzles.js';
import { hintLine } from './story.js';
import { createGameState, say } from './state.js';
import { STRIP_H, STRIP_Y } from './paint-ui.js';

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function inventorySlotAt(state, x, y) {
  if (y < STRIP_Y + 8 || y > STRIP_Y + 8 + 46) return null;
  let sx = 330;
  for (let i = 0; i < state.inventory.length; i++) {
    if (x >= sx && x <= sx + 150) return state.inventory[i];
    sx += 160;
  }
  return null;
}

// Sorting panel hit areas, mirrored from paint-ui.js.
export function sortingHitAt(x, y) {
  const px = 340, py = 120, pw = 600, ph = 420;
  for (let i = 0; i < LOST_LETTERS.length; i++) {
    const lx = px + 60 + i * 175, ly = py + 110;
    if (x >= lx && x <= lx + 150 && y >= ly && y <= ly + 90) return { kind: 'letter', id: LOST_LETTERS[i].id };
  }
  for (let i = 0; i < PIGEONHOLES.length; i++) {
    const hx = px + 60 + i * 175, hy = py + 260;
    if (x >= hx && x <= hx + 150 && y >= hy && y <= hy + 90) return { kind: 'hole', id: PIGEONHOLES[i] };
  }
  if (x >= px + pw - 120 && x <= px + pw - 24 && y >= py + ph - 48 && y <= py + ph - 16) {
    return { kind: 'close', id: '' };
  }
  return null;
}

// Ask Milo to walk to x, then do the pending action on arrival.
export function walkToUse(state, targetX, pending) {
  state.milo.targetX = Math.max(40, Math.min(VIEW_W - 40, targetX));
  state.pending = pending;
}

export function arriveAndAct(state, sfx) {
  const p = state.pending;
  state.pending = null;
  if (!p) return;
  if (p.kind === 'walk') return;
  if (p.kind === 'use') useItemOnHotspot(state, p.itemId, p.hotspotId, sfx);
  else if (p.kind === 'hotspot') clickHotspot(state, p.hotspotId, sfx);
}

export function handleClick(state, x, y, sfx) {
  if (state.phase === 'won' || state.phase === 'dawn') {
    // Fresh game, same session.
    const fresh = createGameState();
    Object.keys(fresh).forEach((k) => { state[k] = fresh[k]; });
    say(state, 'Hoot', 'Again, Milo! The Moon loves a second letter.', 4);
    return;
  }
  if (state.sortingOpen) {
    const hit = sortingHitAt(x, y);
    if (hit) sortingClick(state, hit.kind, hit.id, sfx);
    return;
  }
  const slot = inventorySlotAt(state, x, y);
  if (slot) {
    state.selectedItem = state.selectedItem === slot ? null : slot;
    sfx.blip();
    return;
  }
  const hot = hotspotAt(x, y);
  if (hot) {
    if (state.selectedItem) {
      const item = state.selectedItem;
      state.selectedItem = null;
      walkToUse(state, hot.walkX, { kind: 'use', itemId: item, hotspotId: hot.id });
    } else {
      walkToUse(state, hot.walkX, { kind: 'hotspot', hotspotId: hot.id });
    }
    return;
  }
  // Clicked empty floor: just walk there.
  if (y > 500 && y < STRIP_Y) {
    walkToUse(state, x, { kind: 'walk' });
  }
}

export function handleKey(state, key, sfx, onMute) {
  if (key === 'm' || key === 'M') {
    state.muted = !state.muted;
    sfx.setMuted(state.muted);
    return;
  }
  if (key === 'h' || key === 'H') {
    say(state, 'Hoot', hintLine(state), 5);
    return;
  }
  if (key === 'Escape') {
    if (state.sortingOpen) { state.sortingOpen = false; state.sortingPick = null; return; }
    state.selectedItem = null;
    return;
  }
  if (key >= '1' && key <= '5') {
    const idx = Number(key) - 1;
    if (idx < state.inventory.length) {
      const item = state.inventory[idx];
      state.selectedItem = state.selectedItem === item ? null : item;
      sfx.blip();
    }
    return;
  }
  if (key === 'Tab') {
    const order = HOTSPOTS.map((h) => h.id);
    const cur = order.indexOf(state.hover || '');
    const next = order[(cur + 1) % order.length];
    state.hover = next;
    return;
  }
  if (key === 'Enter' || key === ' ') {
    const hot = HOTSPOTS.find((h) => h.id === state.hover);
    if (hot) {
      if (state.selectedItem) {
        const item = state.selectedItem;
        state.selectedItem = null;
        walkToUse(state, hot.walkX, { kind: 'use', itemId: item, hotspotId: hot.id });
      } else {
        walkToUse(state, hot.walkX, { kind: 'hotspot', hotspotId: hot.id });
      }
    }
    return;
  }
}

export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * VIEW_W,
    y: ((clientY - rect.top) / rect.height) * VIEW_H,
  };
}

export { FLOOR_Y, VIEW_H };
