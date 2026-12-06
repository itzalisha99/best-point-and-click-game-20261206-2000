// paint-scene.js — paints the Night Post Office: sky, moon window, lantern,
// owl desk, dark drawer, brass mailbox, sack, mice nest, dawn clock, and Milo
// the moth postman. One job: draw the world. All art is code; no image files.

import { FLOOR_Y, HOTSPOTS, PALETTE, VIEW_H, VIEW_W } from './config.js';

// Fixed-seed random so every run paints the same stars and planks.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rnd = mulberry32(20261206);
  const out = [];
  for (let i = 0; i < 90; i++) {
    out.push({ x: 40 + rnd() * 1200, y: 20 + rnd() * 330, r: 0.8 + rnd() * 1.8, tw: rnd() * 6.28 });
  }
  return out;
})();

const FIREFLIES = (() => {
  const rnd = mulberry32(77);
  const out = [];
  for (let i = 0; i < 7; i++) out.push({ x: 430 + rnd() * 120, y: 420 + rnd() * 120, p: rnd() * 6.28 });
  return out;
})();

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
}

export function drawScene(ctx, state) {
  const t = state.animT;
  drawSky(ctx, t);
  drawWallAndFloor(ctx);
  drawMoonWindow(ctx, state, t);
  drawDawnClock(ctx, state);
  drawLantern(ctx, t);
  drawDeskAndOwl(ctx, state, t);
  drawDrawer(ctx, state, t);
  drawMailbox(ctx, state, t);
  drawSackAndMice(ctx, state, t);
  drawMilo(ctx, state, t);
  drawHotspotGlints(ctx, state, t);
}

function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 420);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.6, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, 430);
  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.7 + s.tw));
    ctx.fillStyle = `rgba(255,244,200,${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWallAndFloor(ctx) {
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(0, 380, VIEW_W, 190);
  ctx.fillStyle = PALETTE.wallDark;
  ctx.fillRect(0, 380, VIEW_W, 10);
  // Wooden beams.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(0, 0, 26, 580);
  ctx.fillRect(1254, 0, 26, 580);
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(0, 368, VIEW_W, 16);
  // Floor planks.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, 570, VIEW_W, 150);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  for (let y = 596; y < VIEW_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,220,150,0.07)';
  for (let y = 584; y < VIEW_H; y += 30) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW_W, y); ctx.stroke();
  }
}

function drawMoonWindow(ctx, state, t) {
  const cx = 1060, cy = 250, r = 118;
  // Window glow on the wall.
  const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 190);
  glow.addColorStop(0, 'rgba(232,217,160,0.28)');
  glow.addColorStop(1, 'rgba(232,217,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 200, cy - 200, 400, 400);
  // Frame.
  ctx.fillStyle = PALETTE.woodDark;
  ellipse(ctx, cx, cy, r + 14, r + 14); ctx.fill();
  ctx.fillStyle = '#0e1430';
  ellipse(ctx, cx, cy, r, r); ctx.fill();
  // The Moon herself, with a gentle face.
  const mg = ctx.createRadialGradient(cx - 30, cy - 30, 10, cx, cy, r - 8);
  mg.addColorStop(0, '#fffbe8');
  mg.addColorStop(1, PALETTE.moon);
  ctx.fillStyle = mg;
  ellipse(ctx, cx, cy, r - 12, r - 12); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,120,0.35)';
  ellipse(ctx, cx - 38, cy + 18, 16, 11); ctx.fill();
  ellipse(ctx, cx + 30, cy - 34, 11, 8); ctx.fill();
  ellipse(ctx, cx + 42, cy + 30, 8, 6); ctx.fill();
  // Sleepy happy eyes and smile.
  ctx.strokeStyle = '#5a4a28';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx - 30, cy - 12, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx + 30, cy - 12, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy + 22, 22, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  // Blush.
  ctx.fillStyle = 'rgba(255,150,130,0.35)';
  ellipse(ctx, cx - 52, cy + 12, 12, 7); ctx.fill();
  ellipse(ctx, cx + 52, cy + 12, 12, 7); ctx.fill();
  // Window crossbars.
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(cx - r, cy); ctx.lineTo(cx + r, cy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx, cy + r); ctx.stroke();
  // A letter floats up to the Moon once posted.
  if (state.memory.letterPosted) {
    const fy = 420 - ((t * 24) % 160);
    ctx.save();
    ctx.translate(900, fy);
    ctx.rotate(-0.25);
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(-16, -11, 32, 22);
    ctx.strokeStyle = '#c9a7ff';
    ctx.lineWidth = 2;
    ctx.strokeRect(-16, -11, 32, 22);
    ctx.fillStyle = '#c9a7ff';
    ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

function drawDawnClock(ctx, state) {
  const cx = 605, cy = 185, r = 46;
  ctx.fillStyle = PALETTE.woodDark;
  ellipse(ctx, cx, cy, r + 7, r + 7); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ellipse(ctx, cx, cy, r, r); ctx.fill();
  ctx.fillStyle = '#2c2a5e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('DAWN', cx, cy - 18);
  // Hand sweeps as moonlight runs out.
  const frac = state.timeLeft / 360;
  const ang = -Math.PI / 2 + (1 - frac) * Math.PI * 2;
  ctx.strokeStyle = '#c0392b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(ang) * 30, cy + Math.sin(ang) * 30); ctx.stroke();
  ctx.fillStyle = '#14101f';
  ellipse(ctx, cx, cy, 5, 5); ctx.fill();
  // Time text under the clock.
  const mins = Math.floor(state.timeLeft / 60);
  const secs = Math.floor(state.timeLeft % 60);
  ctx.fillStyle = state.timeLeft < 60 ? PALETTE.danger : PALETTE.cream;
  ctx.font = 'bold 16px sans-serif';
  ctx.fillText(`${mins}:${String(secs).padStart(2, '0')}`, cx, cy + r + 22);
}

function drawLantern(ctx, t) {
  const cx = 640, cy = 108;
  // Hanging chain.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, 0); ctx.lineTo(cx, cy - 34); ctx.stroke();
  // Warm glow: the focal point of the whole scene.
  const pulse = 0.75 + 0.12 * Math.sin(t * 1.4);
  const glow = ctx.createRadialGradient(cx, cy, 8, cx, cy, 190);
  glow.addColorStop(0, `rgba(255,184,77,${(0.5 * pulse).toFixed(3)})`);
  glow.addColorStop(1, 'rgba(255,184,77,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - 200, cy - 200, 400, 400);
  // Lantern body.
  ctx.fillStyle = '#2c2118';
  roundRect(ctx, cx - 26, cy - 30, 52, 66, 10); ctx.fill();
  ctx.fillStyle = PALETTE.lanternCore;
  roundRect(ctx, cx - 18, cy - 22, 36, 50, 8); ctx.fill();
  ctx.fillStyle = '#2c2118';
  ctx.fillRect(cx - 30, cy - 36, 60, 8);
  ctx.fillRect(cx - 30, cy + 32, 60, 8);
  // Flame flicker.
  ctx.fillStyle = `rgba(255,140,40,${(0.55 + 0.25 * Math.sin(t * 6)).toFixed(3)})`;
  ellipse(ctx, cx, cy + 6, 7, 12 + Math.sin(t * 6) * 2); ctx.fill();
}

function drawDeskAndOwl(ctx, state, t) {
  // Desk.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, 120, 470, 260, 26, 8); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(140, 496, 16, 90);
  ctx.fillRect(344, 496, 16, 90);
  // Papers, inkwell, stamp pad on the desk.
  ctx.fillStyle = '#f7ead0';
  ctx.save(); ctx.translate(300, 462); ctx.rotate(-0.08); ctx.fillRect(-26, -14, 52, 28); ctx.restore();
  ctx.fillStyle = '#1b2a4a';
  ellipse(ctx, 350, 462, 12, 9); ctx.fill();
  ctx.fillStyle = '#c9a7ff';
  roundRect(ctx, 200, 458, 44, 14, 4); ctx.fill();
  // Hoot the owl, perched on the desk: big silhouette, huge eyes.
  const ox = 225, oy = 400;
  const blink = (Math.sin(t * 0.5) > 0.985) ? 0.15 : 1;
  ctx.fillStyle = '#7a5a38';
  ellipse(ctx, ox, oy, 62, 78); ctx.fill(); // body
  ctx.fillStyle = '#8a6a44';
  ellipse(ctx, ox, oy - 62, 52, 46); ctx.fill(); // head
  // Ear tufts.
  ctx.beginPath(); ctx.moveTo(ox - 44, oy - 92); ctx.lineTo(ox - 30, oy - 118); ctx.lineTo(ox - 16, oy - 94); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(ox + 16, oy - 94); ctx.lineTo(ox + 30, oy - 118); ctx.lineTo(ox + 44, oy - 92); ctx.closePath(); ctx.fill();
  // Wings.
  ctx.fillStyle = '#5f4527';
  ellipse(ctx, ox - 58, oy + 8, 16, 44); ctx.fill();
  ellipse(ctx, ox + 58, oy + 8, 16, 44); ctx.fill();
  // Belly.
  ctx.fillStyle = '#d9c49a';
  ellipse(ctx, ox, oy + 22, 38, 46); ctx.fill();
  // Huge eyes.
  ctx.fillStyle = '#fff6d8';
  ellipse(ctx, ox - 22, oy - 66, 17, 17 * blink); ctx.fill();
  ellipse(ctx, ox + 22, oy - 66, 17, 17 * blink); ctx.fill();
  ctx.fillStyle = '#14101f';
  ellipse(ctx, ox - 22, oy - 66, 8, 8 * blink); ctx.fill();
  ellipse(ctx, ox + 22, oy - 66, 8, 8 * blink); ctx.fill();
  ctx.fillStyle = '#fff';
  ellipse(ctx, ox - 19, oy - 69, 2.5, 2.5); ctx.fill();
  ellipse(ctx, ox + 25, oy - 69, 2.5, 2.5); ctx.fill();
  // Beak and feet.
  ctx.fillStyle = '#f2a93b';
  ctx.beginPath(); ctx.moveTo(ox - 9, oy - 50); ctx.lineTo(ox + 9, oy - 50); ctx.lineTo(ox, oy - 36); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#f2a93b';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(ox - 14, oy + 78); ctx.lineTo(ox - 14, oy + 90); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(ox + 14, oy + 78); ctx.lineTo(ox + 14, oy + 90); ctx.stroke();
  // Speech puff when Hoot is talking.
  if (state.dialogue && state.dialogue.speaker === 'Hoot') {
    ctx.fillStyle = 'rgba(255,233,168,0.9)';
    ellipse(ctx, ox + 78, oy - 108, 16, 12); ctx.fill();
    ellipse(ctx, ox + 96, oy - 122, 10, 8); ctx.fill();
  }
}

function drawDrawer(ctx, state, t) {
  const x = 430, y = 420, w = 130, h = 150;
  // Cabinet.
  ctx.fillStyle = PALETTE.wood;
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x + 8, y + 8, w - 16, 4);
  // The drawer front: dark until lit.
  if (state.drawerLit) {
    const g = ctx.createRadialGradient(x + w / 2, y + 60, 6, x + w / 2, y + 60, 90);
    g.addColorStop(0, 'rgba(184,255,155,0.55)');
    g.addColorStop(1, 'rgba(184,255,155,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 20, y - 20, w + 40, 130);
    ctx.fillStyle = '#3d2c1a';
    roundRect(ctx, x + 12, y + 16, w - 24, 64, 6); ctx.fill();
    // Fireflies inside.
    for (const f of FIREFLIES) {
      const a = 0.5 + 0.5 * Math.sin(t * 2 + f.p);
      ctx.fillStyle = `rgba(190,255,140,${a.toFixed(3)})`;
      ctx.beginPath(); ctx.arc(f.x, f.y, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    // The Moon Stamp, glowing, until Milo takes it.
    if (!state.memory.stampFound) {
      const bob = Math.sin(t * 2) * 3;
      ctx.save();
      ctx.translate(x + w / 2, y + 48 + bob);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#c9a7ff';
      roundRect(ctx, -22, -14, 44, 28, 5); ctx.fill();
      ctx.fillStyle = '#f7ead0';
      ctx.font = 'bold 15px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MOON', 0, 5);
      ctx.restore();
    }
  } else {
    ctx.fillStyle = '#120d1e';
    roundRect(ctx, x + 12, y + 16, w - 24, 64, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,233,168,0.5)';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('?', x + w / 2, y + 56);
  }
  // Handle.
  ctx.fillStyle = PALETTE.gold;
  ellipse(ctx, x + w / 2, y + 48, 14, 6); ctx.fill();
  // Plaque.
  ctx.fillStyle = '#d9c49a';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOST & FOUND', x + w / 2, y + 108);
}

function drawMailbox(ctx, state, t) {
  const x = 770, y = 430, w = 120, h = 150;
  // Brass body.
  const g = ctx.createLinearGradient(x, y, x + w, y);
  g.addColorStop(0, '#8a6a2a');
  g.addColorStop(0.5, '#f2c14e');
  g.addColorStop(1, '#8a6a2a');
  ctx.fillStyle = g;
  roundRect(ctx, x, y, w, h, 12); ctx.fill();
  // Domed top.
  ctx.beginPath();
  ctx.arc(x + w / 2, y, w / 2, Math.PI, 0);
  ctx.closePath();
  ctx.fillStyle = '#f2c14e';
  ctx.fill();
  // Slot.
  ctx.fillStyle = '#241a08';
  roundRect(ctx, x + 18, y + 34, w - 36, 12, 6); ctx.fill();
  // Hinge: rusty until oiled, golden after.
  ctx.fillStyle = state.memory.mailboxOiled ? '#ffe9a8' : '#7a4a22';
  ctx.fillRect(x + w - 14, y + 60, 10, 26);
  if (!state.memory.mailboxOiled) {
    ctx.strokeStyle = 'rgba(255,122,107,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + w - 9, y + 56); ctx.lineTo(x + w - 9, y + 90); ctx.stroke();
  }
  // Flag.
  ctx.fillStyle = state.memory.letterPosted ? '#8be89b' : '#ff7a6b';
  ctx.fillRect(x + w - 6, y - 26, 5, 30);
  ctx.beginPath();
  ctx.moveTo(x + w - 1, y - 26);
  ctx.lineTo(x + w + 26, y - 18);
  ctx.lineTo(x + w - 1, y - 10);
  ctx.closePath();
  ctx.fill();
  // Label.
  ctx.fillStyle = '#241a08';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MOON POST', x + w / 2, y + 110);
  ctx.font = '11px sans-serif';
  ctx.fillText(state.memory.letterPosted ? 'DELIVERED' : 'TO THE MOON', x + w / 2, y + 128);
  // Squeak puffs when Milo tries the rusted hinge.
  if (state.dialogue && state.dialogue.text.includes('rusted')) {
    ctx.fillStyle = '#ff7a6b';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SQUEAK!', x + w / 2, y - 40);
  }
}

function drawSackAndMice(ctx, state, t) {
  // Sack of lost letters.
  ctx.fillStyle = '#8a6a44';
  ctx.beginPath();
  ctx.moveTo(60, 640); ctx.lineTo(75, 560); ctx.lineTo(160, 560); ctx.lineTo(180, 640);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(70, 552, 100, 12);
  // Letters poking out.
  ctx.fillStyle = '#f7ead0';
  ctx.save(); ctx.translate(105, 548); ctx.rotate(-0.2); ctx.fillRect(-14, -16, 28, 32); ctx.restore();
  ctx.save(); ctx.translate(140, 546); ctx.rotate(0.15); ctx.fillRect(-14, -16, 28, 32); ctx.restore();
  ctx.fillStyle = '#c0392b';
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('LOST', 120, 600);
  // Star-mice nest: a round hole with tiny ears.
  ctx.fillStyle = '#120d1e';
  ellipse(ctx, 415, 606, 34, 22); ctx.fill();
  ctx.fillStyle = '#8a6a44';
  ellipse(ctx, 402, 596, 8, 10); ctx.fill();
  ellipse(ctx, 428, 596, 8, 10); ctx.fill();
  ctx.fillStyle = '#d9c49a';
  ellipse(ctx, 415, 602, 16, 10); ctx.fill();
  ctx.fillStyle = '#14101f';
  ctx.beginPath(); ctx.arc(409, 600, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(421, 600, 2, 0, Math.PI * 2); ctx.fill();
  if (state.memory.fedMice) {
    ctx.fillStyle = '#f2a93b';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('♥', 415, 580);
  }
}

function drawMilo(ctx, state, t) {
  const m = state.milo;
  const bob = m.walking ? Math.abs(Math.sin(t * 10)) * 4 : Math.sin(t * 2) * 1.5;
  const x = m.x;
  const y = FLOOR_Y - bob;
  const dir = m.facing;
  const flutter = m.walking ? Math.sin(t * 18) * 0.35 : Math.sin(t * 3) * 0.12;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ellipse(ctx, 0, 6, 34, 7); ctx.fill();
  // Wings: big dusty-purple moth wings, the silhouette that reads at a glance.
  ctx.fillStyle = '#b39ddb';
  ctx.save(); ctx.rotate(-0.5 - flutter); ellipse(ctx, -16, -58, 26, 40); ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(-0.5 - flutter); ellipse(ctx, -14, -18, 18, 24); ctx.fill(); ctx.restore();
  ctx.fillStyle = '#8e6fc0';
  ctx.beginPath(); ctx.arc(-30, -66, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-26, -26, 5, 0, Math.PI * 2); ctx.fill();
  // Body: fuzzy, warm brown.
  ctx.fillStyle = '#6b4a2f';
  ellipse(ctx, 0, -38, 20, 34); ctx.fill();
  ctx.fillStyle = '#8a613c';
  ellipse(ctx, 0, -30, 14, 22); ctx.fill();
  // Head with big eyes and antennae.
  ctx.fillStyle = '#6b4a2f';
  ellipse(ctx, 6, -76, 17, 15); ctx.fill();
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, -88); ctx.quadraticCurveTo(-8, -102, -16, -100); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(10, -88); ctx.quadraticCurveTo(8, -104, 16, -102); ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, -14, -100, 3, 3); ctx.fill();
  ellipse(ctx, 16, -102, 3, 3); ctx.fill();
  ctx.fillStyle = '#fff6d8';
  ellipse(ctx, 10, -78, 7, 8); ctx.fill();
  ctx.fillStyle = '#14101f';
  ellipse(ctx, 12, -78, 3.5, 4); ctx.fill();
  // Red postman scarf, fluttering.
  ctx.fillStyle = '#c0392b';
  ctx.fillRect(-12, -64, 26, 9);
  const wave = Math.sin(t * 5) * 4;
  ctx.beginPath();
  ctx.moveTo(-12, -58); ctx.lineTo(-30, -52 + wave); ctx.lineTo(-28, -44 + wave); ctx.lineTo(-10, -52);
  ctx.closePath(); ctx.fill();
  // Little legs, walking.
  ctx.strokeStyle = '#3a2a1c';
  ctx.lineWidth = 4;
  const legSwing = m.walking ? Math.sin(t * 10) * 8 : 0;
  ctx.beginPath(); ctx.moveTo(-6, -8); ctx.lineTo(-6 + legSwing, 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -8); ctx.lineTo(6 - legSwing, 4); ctx.stroke();
  // The letter, tucked under one wing while Milo carries it.
  if (state.inventory.includes('letter') && !state.memory.letterPosted) {
    ctx.save();
    ctx.translate(-24, -40);
    ctx.rotate(0.3);
    ctx.fillStyle = '#f7ead0';
    ctx.fillRect(-10, -7, 20, 14);
    ctx.strokeStyle = '#c9a7ff';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-10, -7, 20, 14);
    ctx.restore();
  }
  ctx.restore();
  // "Walking" thought puff.
  if (m.walking && state.pending) {
    ctx.fillStyle = 'rgba(20,16,38,0.85)';
    roundRect(ctx, x - 46, y - 150, 92, 24, 10); ctx.fill();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('On my way!', x, y - 133);
  }
}

function drawHotspotGlints(ctx, state, t) {
  // Every usable thing shimmers a little, so the scene reads as clickable;
  // the hovered one glows hard with its name.
  for (const h of HOTSPOTS) {
    const hovered = state.hover === h.id;
    const pulse = 0.5 + 0.5 * Math.sin(t * 2.4 + h.x);
    const alpha = hovered ? 0.95 : 0.18 + 0.14 * pulse;
    ctx.strokeStyle = `rgba(255,233,168,${alpha.toFixed(3)})`;
    ctx.lineWidth = hovered ? 3.5 : 2;
    ctx.setLineDash(hovered ? [] : [8, 8]);
    roundRect(ctx, h.x, h.y, h.w, h.h, 14);
    ctx.stroke();
    ctx.setLineDash([]);
    // Little sparkle dot above each hotspot.
    ctx.fillStyle = `rgba(255,233,168,${(0.35 + 0.5 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(h.x + h.w / 2, h.y - 8, hovered ? 6 : 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

export { roundRect, ellipse };
