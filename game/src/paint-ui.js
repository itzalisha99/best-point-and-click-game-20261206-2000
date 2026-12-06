// paint-ui.js — everything drawn over the scene: title bar, dawn timer, score,
// quest log, dialogue box, inventory strip, sorting panel, win/dawn screens,
// floating score popups and the verb cursor. One job: interface drawing.

import { FLOOR_Y, HOTSPOTS, ITEMS, LOST_LETTERS, PIGEONHOLES, QUEST_STEPS, VIEW_H, VIEW_W } from './config.js';
import { questDone } from './state.js';
import { DAWN_SUB, DAWN_TITLE, WIN_SUB, WIN_TITLE } from './story.js';
import { ellipse, roundRect } from './paint-scene.js';

const STRIP_Y = 648;
const STRIP_H = 62;

export function drawHud(ctx, state) {
  // Top bar.
  ctx.fillStyle = 'rgba(10,8,24,0.72)';
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText("MILO'S LAST LETTER", 16, 29);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '15px sans-serif';
  ctx.fillText('A moth postman must deliver one letter to the Moon before dawn.', 260, 29);
  // Score and timer, right.
  ctx.textAlign = 'right';
  ctx.fillStyle = '#8be89b';
  ctx.font = 'bold 18px sans-serif';
  ctx.fillText(`MOONLIGHT ${state.score}`, VIEW_W - 150, 29);
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  ctx.fillStyle = state.timeLeft < 60 ? '#ff7a6b' : '#f7ead0';
  ctx.fillText(`DAWN ${mins}:${String(secs).padStart(2, '0')}`, VIEW_W - 16, 29);
  ctx.textAlign = 'left';
  // Quest log, top-left under the bar.
  ctx.fillStyle = 'rgba(10,8,24,0.62)';
  roundRect(ctx, 12, 54, 300, 24 + QUEST_STEPS.length * 22, 10); ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('TONIGHT\'S POST  •  click a glowing thing', 24, 74);
  QUEST_STEPS.forEach((step, i) => {
    const done = questDone(state, step.id);
    const y = 96 + i * 22;
    ctx.fillStyle = done ? '#8be89b' : '#f7ead0';
    ctx.font = '14px sans-serif';
    ctx.fillText(done ? '✓' : '○', 24, y);
    ctx.fillStyle = done ? 'rgba(139,232,155,0.85)' : 'rgba(247,234,208,0.9)';
    ctx.fillText(step.text, 44, y);
  });
}

export function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  const boxX = 360, boxY = 512, boxW = 770, boxH = 96;
  ctx.fillStyle = 'rgba(20,16,38,0.94)';
  roundRect(ctx, boxX, boxY, boxW, boxH, 12); ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 2.5;
  roundRect(ctx, boxX, boxY, boxW, boxH, 12); ctx.stroke();
  // Speaker portrait dot.
  ctx.fillStyle = state.dialogue.speaker === 'Hoot' ? '#7a5a38' : state.dialogue.speaker === 'The Moon' ? '#f4ead0' : '#b39ddb';
  ellipse(ctx, boxX + 40, boxY + 48, 22, 22); ctx.fill();
  ctx.fillStyle = '#14101f';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.dialogue.speaker === 'The Moon' ? '☾' : state.dialogue.speaker === 'Hoot' ? 'H' : 'M', boxX + 40, boxY + 53);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(state.dialogue.speaker.toUpperCase(), boxX + 72, boxY + 30);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '19px sans-serif';
  wrapText(ctx, state.dialogue.text, boxX + 72, boxY + 58, boxW - 96, 25);
}

export function drawInventory(ctx, state) {
  ctx.fillStyle = 'rgba(10,8,24,0.78)';
  ctx.fillRect(0, STRIP_Y, VIEW_W, STRIP_H);
  ctx.strokeStyle = 'rgba(242,193,78,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, STRIP_Y); ctx.lineTo(VIEW_W, STRIP_Y); ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKET', 16, STRIP_Y + 16);
  ctx.fillStyle = 'rgba(247,234,208,0.65)';
  ctx.font = '12px sans-serif';
  ctx.fillText('click an object, then click', 16, STRIP_Y + 36);
  ctx.fillText('where to use it  •  H hint  •  M sound', 16, STRIP_Y + 54);
  const slotW = 150, slotH = 46;
  let x = 330;
  state.inventory.forEach((itemId, i) => {
    const item = ITEMS[itemId];
    const selected = state.selectedItem === itemId;
    ctx.fillStyle = selected ? 'rgba(242,193,78,0.35)' : 'rgba(247,234,208,0.10)';
    roundRect(ctx, x, STRIP_Y + 8, slotW, slotH, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#f2c14e' : 'rgba(247,234,208,0.4)';
    ctx.lineWidth = selected ? 3 : 1.5;
    roundRect(ctx, x, STRIP_Y + 8, slotW, slotH, 10); ctx.stroke();
    drawItemIcon(ctx, item.kind, x + 26, STRIP_Y + 31, 17);
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(item.name.toUpperCase(), x + 50, STRIP_Y + 27);
    ctx.fillStyle = 'rgba(247,234,208,0.65)';
    ctx.font = '11px sans-serif';
    ctx.fillText(`press ${i + 1}`, x + 50, STRIP_Y + 44);
    x += slotW + 10;
  });
  // Journal line, right side of the strip.
  const last = state.log[state.log.length - 1];
  if (last) {
    ctx.fillStyle = 'rgba(247,234,208,0.8)';
    ctx.font = 'italic 13px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`✎ ${last}`, VIEW_W - 16, STRIP_Y + 36);
    ctx.textAlign = 'left';
  }
}

export function drawItemIcon(ctx, kind, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (kind === 'letter') {
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(-s, -s * 0.7, s * 2, s * 1.4);
    ctx.strokeStyle = '#c9a7ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(-s, -s * 0.7, s * 2, s * 1.4);
    ctx.beginPath(); ctx.moveTo(-s, -s * 0.7); ctx.lineTo(0, 0); ctx.lineTo(s, -s * 0.7); ctx.stroke();
    ctx.fillStyle = '#c9a7ff';
    ctx.beginPath(); ctx.arc(0, 2, 4, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'jar') {
    ctx.fillStyle = 'rgba(184,255,155,0.9)';
    ellipse(ctx, 0, 2, s * 0.75, s * 0.85); ctx.fill();
    ctx.fillStyle = '#8a613c';
    ctx.fillRect(-s * 0.55, -s - 2, s * 1.1, 6);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4, 5, 2, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'honey') {
    ctx.fillStyle = '#f2a93b';
    ellipse(ctx, 0, 2, s * 0.8, s * 0.9); ctx.fill();
    ctx.fillStyle = '#c07f1d';
    ctx.fillRect(-s * 0.5, -s - 2, s, 5);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(-4, -2, 3, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'stamp') {
    ctx.fillStyle = '#c9a7ff';
    ctx.fillRect(-s, -s * 0.5, s * 2, s);
    ctx.fillStyle = '#8e6fc0';
    ctx.fillRect(-s * 0.4, s * 0.5, s * 0.8, s * 0.7);
    ctx.fillStyle = '#f7ead0';
    ctx.font = `bold ${Math.round(s * 0.8)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('☾', 0, s * 0.25);
    ctx.textAlign = 'left';
  }
  ctx.restore();
}

export function drawSortingPanel(ctx, state) {
  if (!state.sortingOpen) return;
  ctx.fillStyle = 'rgba(8,6,20,0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const px = 340, py = 120, pw = 600, ph = 420;
  ctx.fillStyle = '#241d45';
  roundRect(ctx, px, py, pw, ph, 16); ctx.fill();
  ctx.strokeStyle = '#f2c14e';
  ctx.lineWidth = 3;
  roundRect(ctx, px, py, pw, ph, 16); ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SORT THE LOST LETTERS', 640, py + 40);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '16px sans-serif';
  ctx.fillText('Click a letter, then click the hole it belongs to.', 640, py + 68);
  // Letters row.
  LOST_LETTERS.forEach((letter, i) => {
    const x = px + 60 + i * 175, y = py + 110, w = 150, h = 90;
    const done = !!state.sorted[letter.id];
    const picked = state.sortingPick === letter.id;
    ctx.fillStyle = done ? 'rgba(139,232,155,0.25)' : picked ? 'rgba(242,193,78,0.35)' : 'rgba(247,234,208,0.12)';
    roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = picked ? '#f2c14e' : 'rgba(247,234,208,0.5)';
    ctx.lineWidth = picked ? 3 : 1.5;
    roundRect(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.fillStyle = done ? '#8be89b' : '#f7ead0';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText(done ? '✓ SORTED' : letter.to.toUpperCase(), x + w / 2, y + 38);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(247,234,208,0.8)';
    wrapText(ctx, letter.text, x + 10, y + 58, w - 20, 15);
  });
  // Holes row.
  PIGEONHOLES.forEach((hole, i) => {
    const x = px + 60 + i * 175, y = py + 260, w = 150, h = 90;
    const done = state.sorted && Object.values(state.sorted).includes(hole);
    ctx.fillStyle = done ? 'rgba(139,232,155,0.25)' : 'rgba(20,16,38,0.9)';
    roundRect(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = '#8a613c';
    ctx.lineWidth = 2;
    roundRect(ctx, x, y, w, h, 10); ctx.stroke();
    ctx.fillStyle = done ? '#8be89b' : '#f2c14e';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText(hole.toUpperCase(), x + w / 2, y + 42);
    ctx.font = '12px sans-serif';
    ctx.fillStyle = 'rgba(247,234,208,0.75)';
    ctx.fillText(done ? 'letter home ✓' : 'pigeonhole', x + w / 2, y + 64);
  });
  // Close button.
  ctx.fillStyle = 'rgba(247,234,208,0.15)';
  roundRect(ctx, px + pw - 120, py + ph - 48, 96, 32, 8); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('CLOSE  ✕', px + pw - 72, py + ph - 27);
  ctx.textAlign = 'left';
}

export function drawFlashes(ctx, state) {
  for (const f of state.flashes) {
    const a = Math.max(0, 1 - f.t / 1.4);
    ctx.fillStyle = f.colour;
    ctx.globalAlpha = a;
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.text, f.x, f.y - f.t * 34);
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }
}

export function drawCursor(ctx, state) {
  if (!state.mouse.inside || state.phase !== 'playing') return;
  const { x, y } = state.mouse;
  const hot = HOTSPOTS.find((h) => h.id === state.hover);
  // Verb label above the cursor.
  if (hot) {
    const verb = state.selectedItem
      ? `Use ${itemLabel(state.selectedItem)} on ${hot.label}`
      : `${hot.verb} — ${hot.label}`;
    ctx.font = 'bold 15px sans-serif';
    const w = ctx.measureText(verb).width + 24;
    ctx.fillStyle = 'rgba(20,16,38,0.92)';
    roundRect(ctx, x + 18, y - 34, w, 28, 8); ctx.fill();
    ctx.strokeStyle = '#f2c14e';
    ctx.lineWidth = 1.5;
    roundRect(ctx, x + 18, y - 34, w, 28, 8); ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(verb, x + 30, y - 15);
  } else if (state.selectedItem) {
    ctx.font = 'bold 14px sans-serif';
    ctx.fillStyle = 'rgba(20,16,38,0.92)';
    const label = `Holding: ${itemLabel(state.selectedItem)} — click a thing to use it`;
    const w = ctx.measureText(label).width + 24;
    roundRect(ctx, x + 18, y - 34, w, 28, 8); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.fillText(label, x + 30, y - 15);
  }
  // Pointer: a small golden moth-arrow.
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#ffe9a8';
  ctx.strokeStyle = '#14101f';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 20); ctx.lineTo(5, 15); ctx.lineTo(9, 24); ctx.lineTo(12, 22); ctx.lineTo(8, 13); ctx.lineTo(15, 13);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

function itemLabel(itemId) {
  return ITEMS[itemId] ? ITEMS[itemId].name : itemId;
}

export function drawEndScreen(ctx, state) {
  const won = state.phase === 'won';
  ctx.fillStyle = won ? 'rgba(20,32,12,0.45)' : 'rgba(24,10,20,0.55)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const bx = 290, by = won ? 120 : 170, bw = 700, bh = won ? 400 : 300;
  ctx.fillStyle = 'rgba(20,16,38,0.96)';
  roundRect(ctx, bx, by, bw, bh, 18); ctx.fill();
  ctx.strokeStyle = won ? '#f2c14e' : '#ff7a6b';
  ctx.lineWidth = 3;
  roundRect(ctx, bx, by, bw, bh, 18); ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#f2c14e' : '#ff7a6b';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(won ? WIN_TITLE : DAWN_TITLE, 640, by + 62);
  ctx.fillStyle = '#f7ead0';
  ctx.font = '18px sans-serif';
  wrapText(ctx, won ? WIN_SUB : DAWN_SUB, 640, by + 108, bw - 90, 26);
  if (won && state.winStats) {
    const s = state.winStats;
    ctx.font = 'bold 20px sans-serif';
    ctx.fillStyle = '#8be89b';
    ctx.fillText(`SCORE  ${s.score}   •   TIME BONUS  +${s.timeBonus}`, 640, by + 190);
    ctx.fillStyle = '#f7ead0';
    ctx.font = '16px sans-serif';
    ctx.fillText(`Lost letters sorted home: ${s.sorted} of 3`, 640, by + 226);
    ctx.fillText(`Star-mice fed honey: ${s.fedMice ? 'yes — they remember you' : 'no'}`, 640, by + 254);
    ctx.fillText(`Hoot scolded you: ${s.scolded ? 'once — he remembers that too' : 'never'}`, 640, by + 282);
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText(s.score >= 130 ? '★★★  A perfect night\'s post!' : s.score >= 100 ? '★★  A fine night\'s post!' : '★  The Moon got her letter!', 640, by + 322);
  }
  ctx.fillStyle = 'rgba(247,234,208,0.85)';
  ctx.font = '16px sans-serif';
  ctx.fillText(won ? 'Click anywhere to play again' : 'Click anywhere to try again before dawn', 640, by + bh - 28);
  ctx.textAlign = 'left';
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  const centered = ctx.textAlign === 'center';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

export { STRIP_Y, STRIP_H };
