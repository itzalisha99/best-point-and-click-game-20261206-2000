// main.js — boots Milo's Last Letter: the loop, the walk, the timer, the render.
// One job: run the game. Rules live in puzzles.js, art in paint-*.js.

import { FLOOR_Y, VIEW_H, VIEW_W, WALK_SPEED } from './config.js';
import { arriveAndAct, handleClick, handleKey, hotspotAt, toLogical } from './input.js';
import { drawScene } from './paint-scene.js';
import { drawCursor, drawDialogue, drawEndScreen, drawFlashes, drawHud, drawInventory, drawSortingPanel } from './paint-ui.js';
import { dawnGame } from './puzzles.js';
import { createGameState } from './state.js';
import { applyShot } from './shots.js';
import { createSound } from './sound.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createGameState();
const sfx = createSound();

// Test hook: play-test scripts read window.__game.
window.__game = { state, version: 'milo-last-letter-1' };

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
if (shotName) applyShot(state, shotName);

// Opening line: Hoot greets Milo, so the first frame already has dialogue.
if (!shotName && !state.dialogue) {
  state.dialogue = { speaker: 'Hoot', text: 'Milo! One letter left — and it is addressed to the Moon herself.' };
  state.dialogueTimer = 7;
}

function render() {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  drawScene(ctx, state);
  drawHud(ctx, state);
  drawDialogue(ctx, state);
  drawInventory(ctx, state);
  drawSortingPanel(ctx, state);
  drawFlashes(ctx, state);
  if (state.phase === 'won' || state.phase === 'dawn') drawEndScreen(ctx, state);
  drawCursor(ctx, state);
  if (statusEl && state.dialogue) {
    statusEl.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
  }
}

function update(dt) {
  state.animT += dt;
  // Dawn timer: only while playing, never in a screenshot pose.
  if (state.phase === 'playing' && !shotName) {
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      dawnGame(state);
      sfx.hoot();
    }
  }
  // Dialogue fades unless a shot holds it open.
  if (state.dialogue && state.dialogueTimer < 900) {
    state.dialogueTimer -= dt;
    if (state.dialogueTimer <= 0) state.dialogue = null;
  }
  // Floating score popups.
  for (const f of state.flashes) f.t += dt;
  state.flashes = state.flashes.filter((f) => f.t < 1.5);
  // Milo walks toward his target, then acts on arrival.
  const m = state.milo;
  if (m.targetX !== null) {
    const dx = m.targetX - m.x;
    const step = WALK_SPEED * dt;
    if (Math.abs(dx) <= step) {
      m.x = m.targetX;
      m.targetX = null;
      m.walking = false;
      arriveAndAct(state, sfx);
    } else {
      m.x += Math.sign(dx) * step;
      m.facing = Math.sign(dx);
      m.walking = true;
    }
  } else {
    m.walking = false;
  }
}

// In a screenshot pose the frame is fixed: render once, no loop, no timer.
if (shotName) {
  render();
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

canvas.addEventListener('pointermove', (e) => {
  const p = toLogical(canvas, e.clientX, e.clientY);
  state.mouse = { x: p.x, y: p.y, inside: true };
  const hot = hotspotAt(p.x, p.y);
  state.hover = hot ? hot.id : null;
  canvas.style.cursor = 'none';
});

canvas.addEventListener('pointerleave', () => {
  state.mouse.inside = false;
  state.hover = null;
});

canvas.addEventListener('click', (e) => {
  sfx.unlock();
  const p = toLogical(canvas, e.clientX, e.clientY);
  handleClick(state, p.x, p.y, sfx);
});

window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') e.preventDefault();
  sfx.unlock();
  handleKey(state, e.key, sfx);
});
