// state.js — the whole mutable game state and the small helpers that change it.
// One job: hold state. Puzzle rules live in puzzles.js, drawing in paint-*.js.

import { DAWN_SECONDS, ITEMS } from './config.js';

export function createGameState() {
  return {
    // Milo the moth postman.
    milo: { x: 640, y: 622, targetX: null, facing: -1, walking: false, bob: 0 },
    // What Milo is walking toward doing when he arrives.
    pending: null, // { kind: 'hotspot'|'use', hotspotId, itemId }
    hover: null, // hotspot id under the mouse
    selectedItem: null, // inventory id, or null
    mouse: { x: -100, y: -100, inside: false },
    // Inventory: item ids in strip order.
    inventory: ['letter', 'firefly', 'honey'],
    // NPC memory: Hoot remembers everything Milo does.
    memory: {
      metHoot: false,
      scoldedUnstamped: false,
      fedMice: false,
      hintedDrawer: false,
      stampFound: false,
      letterStamped: false,
      mailboxOiled: false,
      letterPosted: false,
      sortedCount: 0,
    },
    drawerLit: false,
    stampTaken: false,
    // Sorting puzzle: letter id -> hole name, and which letters are done.
    sorted: {},
    sortingOpen: false,
    sortingPick: null, // letter id picked in the panel, or null
    // Dialogue: { speaker, text } shown in the bottom box, or null.
    dialogue: null,
    dialogueTimer: 0,
    // Dawn timer and score.
    timeLeft: DAWN_SECONDS,
    score: 0,
    // 'playing' | 'won' | 'dawn' (dawn caught Milo: fail) | 'title'
    phase: 'playing',
    winStats: null,
    muted: false,
    // Deterministic animation clock (seconds). Shots set this directly.
    animT: 0,
    // Last hint line, for the H key.
    lastHint: 'Talk to Hoot — he knows everything about the Moon Letter.',
    flashes: [], // {x, y, text, colour, t} floating score popups
    log: [], // short journal lines, newest last
  };
}

export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

export function addItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

export function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
}

export function addScore(state, points, x, y, text) {
  state.score += points;
  if (x !== undefined) {
    state.flashes.push({ x, y, text: (text || `+${points}`), colour: '#8be89b', t: 0 });
  }
}

export function say(state, speaker, text, seconds) {
  state.dialogue = { speaker, text };
  state.dialogueTimer = seconds || 6;
}

export function journal(state, line) {
  state.log.push(line);
  if (state.log.length > 4) state.log.shift();
}

export function questDone(state, stepId) {
  const m = state.memory;
  if (stepId === 'talk') return m.metHoot;
  if (stepId === 'light') return state.drawerLit;
  if (stepId === 'find') return m.stampFound;
  if (stepId === 'stamp') return m.letterStamped;
  if (stepId === 'post') return m.letterPosted;
  return false;
}

export function itemName(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}
