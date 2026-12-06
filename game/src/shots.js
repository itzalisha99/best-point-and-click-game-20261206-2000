// shots.js — deterministic screenshot states. One job: put the game into an
// exact, readable pose for each screenshot (?shot=cover|drawer|stamp|moon).
// No randomness, no clock: the same query always paints the same frame.

import { LINES } from './story.js';
import { addItem, say } from './state.js';

export function applyShot(state, name) {
  // A fixed animation moment so glows and wings never flicker between shots.
  state.animT = 1.2;
  if (name === 'cover') {
    // Peak gameplay: Hoot talking, Milo at the mailbox, four objects in the
    // pocket, four of five quest steps done, mailbox hotspot hovered.
    state.memory.metHoot = true;
    state.memory.stampFound = true;
    state.drawerLit = true;
    state.memory.letterStamped = true;
    state.memory.mailboxOiled = true;
    state.memory.sortedCount = 2;
    state.sorted = { 'star-letter': 'Star', 'cloud-letter': 'Cloud' };
    addItem(state, 'stamp');
    state.score = 60;
    state.timeLeft = 287;
    state.milo.x = 300;
    state.milo.facing = 1;
    state.hover = 'mailbox';
    state.mouse = { x: 830, y: 500, inside: true };
    say(state, 'Hoot', LINES.hootAfterOiled, 999);
    return;
  }
  if (name === 'drawer') {
    state.memory.metHoot = true;
    state.drawerLit = true;
    state.score = 10;
    state.timeLeft = 320;
    state.milo.x = 300;
    state.milo.facing = 1;
    state.hover = 'drawer';
    state.mouse = { x: 495, y: 480, inside: true };
    say(state, 'Milo', LINES.miloDrawerLit, 999);
    return;
  }
  if (name === 'stamp') {
    state.memory.metHoot = true;
    state.memory.stampFound = true;
    state.drawerLit = true;
    state.memory.letterStamped = true;
    addItem(state, 'stamp');
    state.score = 40;
    state.timeLeft = 251;
    state.milo.x = 300;
    state.milo.facing = -1;
    state.hover = 'desk';
    state.mouse = { x: 335, y: 500, inside: true };
    say(state, 'Milo', LINES.miloStamped, 999);
    return;
  }
  if (name === 'moon') {
    // The win: letter posted, the Moon answering, dawn light rising.
    state.memory.metHoot = true;
    state.memory.stampFound = true;
    state.drawerLit = true;
    state.memory.letterStamped = true;
    state.memory.mailboxOiled = true;
    state.memory.letterPosted = true;
    state.memory.sortedCount = 3;
    state.memory.fedMice = true;
    state.sorted = { 'star-letter': 'Star', 'cloud-letter': 'Cloud', 'comet-letter': 'Comet' };
    state.inventory = ['firefly', 'stamp'];
    state.score = 142;
    state.timeLeft = 198;
    state.milo.x = 1150;
    state.milo.facing = -1;
    state.hover = 'window';
    state.mouse = { x: 1060, y: 250, inside: true };
    state.winStats = { score: 142, timeBonus: 19, timeLeft: 198, sorted: 3, fedMice: true, scolded: false };
    state.phase = 'won';
    say(state, 'The Moon', LINES.moonReply, 999);
    return;
  }
  // Unknown shot name: leave the opening pose alone.
}
