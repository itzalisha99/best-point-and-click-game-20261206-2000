// puzzles.js — the puzzle rules of Milo's Last Letter: what happens when Milo
// uses an inventory item on a hotspot, what a plain click on a hotspot does, and
// the three-letter sorting panel. One job: rules. Puzzles are solved from the
// story (light for a dark drawer, honey for a rusted hinge), never by combining
// everything with everything.

import { LOST_LETTERS, PIGEONHOLES } from './config.js';
import { addItem, addScore, hasItem, journal, removeItem, say } from './state.js';
import { LINES, hintLine, hootLine } from './story.js';

// Use an inventory item on a hotspot. Returns true when something happened.
export function useItemOnHotspot(state, itemId, hotspotId, sfx) {
  const m = state.memory;
  const at = (x, y) => ({ x, y });

  if (itemId === 'firefly' && hotspotId === 'drawer') {
    if (state.drawerLit) {
      say(state, 'Milo', 'The drawer is already lit by fireflies.', 3);
      return true;
    }
    state.drawerLit = true;
    addScore(state, 10, 495, 400, '+10');
    say(state, 'Milo', LINES.miloDrawerLit, 5);
    journal(state, 'Firefly light found the Moon Stamp.');
    state.lastHint = 'Take the Moon Stamp from the drawer.';
    sfx.chime();
    return true;
  }
  if (itemId === 'firefly' && hotspotId === 'owl') {
    say(state, 'Hoot', LINES.miloUseFireflyOnOwl, 4);
    return true;
  }
  if (itemId === 'letter' && hotspotId === 'drawer') {
    say(state, 'Milo', LINES.miloUseLetterOnDrawer, 4);
    return true;
  }
  if (itemId === 'stamp' && hotspotId === 'desk') {
    return stampLetter(state, sfx);
  }
  if (itemId === 'stamp' && hotspotId === 'mailbox') {
    say(state, 'Milo', LINES.miloUseStampOnMailbox, 4);
    return true;
  }
  if (itemId === 'honey' && hotspotId === 'mailbox') {
    if (m.mailboxOiled) {
      say(state, 'Milo', 'The hinge is already sweet and silent.', 3);
      return true;
    }
    m.mailboxOiled = true;
    removeItem(state, 'honey');
    addScore(state, 10, 830, 410, '+10');
    say(state, 'Milo', LINES.miloMailboxOiled, 4);
    journal(state, 'Mailbox hinge oiled with honey.');
    state.lastHint = hintLine(state);
    sfx.chime();
    return true;
  }
  if (itemId === 'honey' && hotspotId === 'mice') {
    if (m.fedMice) {
      say(state, 'Milo', 'The mice are full and happy already.', 3);
      return true;
    }
    m.fedMice = true;
    removeItem(state, 'honey');
    addScore(state, 15, 415, 570, '+15');
    say(state, 'Milo', LINES.miloMiceFed, 4);
    journal(state, 'Fed the star-mice honey. They remember kindness.');
    state.lastHint = hintLine(state);
    sfx.chime();
    return true;
  }
  if (itemId === 'honey' && hotspotId === 'drawer') {
    say(state, 'Milo', LINES.miloUseHoneyOnDrawer, 4);
    return true;
  }
  if (itemId === 'letter' && hotspotId === 'mailbox') {
    return postLetter(state, sfx);
  }
  if (itemId === 'letter' && hotspotId === 'window') {
    say(state, 'Milo', m.letterPosted ? LINES.miloWindowAfter : LINES.miloWindow, 4);
    return true;
  }
  say(state, 'Milo', LINES.miloWrongItem, 3);
  sfx.blip();
  return true;
}

export function stampLetter(state, sfx) {
  const m = state.memory;
  if (m.letterStamped) {
    say(state, 'Milo', 'Already stamped — the seal glows purple.', 3);
    return true;
  }
  m.letterStamped = true;
  addScore(state, 20, 335, 450, '+20');
  say(state, 'Milo', LINES.miloStamped, 5);
  journal(state, 'Letter stamped with the Moon seal.');
  state.lastHint = hintLine(state);
  sfx.stamp();
  return true;
}

export function postLetter(state, sfx) {
  const m = state.memory;
  if (m.letterPosted) {
    say(state, 'Milo', 'The letter is already flying to the Moon.', 3);
    return true;
  }
  if (!m.letterStamped) {
    m.scoldedUnstamped = true;
    say(state, 'Hoot', LINES.hootScoldUnstamped, 6);
    journal(state, 'Hoot stopped me: the letter needs a stamp.');
    state.lastHint = hintLine(state);
    sfx.hoot();
    return true;
  }
  if (!m.mailboxOiled) {
    say(state, 'Milo', LINES.miloMailboxRusted, 4);
    state.lastHint = 'Honey on the mailbox hinge, then post the letter.';
    sfx.blip();
    return true;
  }
  m.letterPosted = true;
  removeItem(state, 'letter');
  addScore(state, 50, 830, 410, '+50');
  say(state, 'Milo', LINES.miloPosted, 4);
  journal(state, 'Letter posted! It floats up to the Moon.');
  sfx.win();
  winGame(state);
  return true;
}

// Plain click on a hotspot (no item selected).
export function clickHotspot(state, hotspotId, sfx) {
  const m = state.memory;
  if (hotspotId === 'owl') {
    const line = hootLine(state);
    m.metHoot = true;
    say(state, 'Hoot', line, 7);
    state.lastHint = hintLine(state);
    sfx.hoot();
    return;
  }
  if (hotspotId === 'drawer') {
    if (!state.drawerLit) {
      say(state, 'Milo', LINES.miloDarkDrawer, 5);
      state.lastHint = 'Hold the Firefly Jar up to the drawer.';
      sfx.blip();
      return;
    }
    if (!m.stampFound) {
      m.stampFound = true;
      state.stampTaken = true;
      addItem(state, 'stamp');
      addScore(state, 10, 495, 400, '+10');
      say(state, 'Milo', LINES.miloStampTaken, 5);
      journal(state, 'Moon Stamp found in the drawer.');
      state.lastHint = hintLine(state);
      sfx.chime();
      return;
    }
    say(state, 'Milo', 'Only dust and old stamps in the drawer now.', 3);
    return;
  }
  if (hotspotId === 'desk') {
    if (hasItem(state, 'stamp')) {
      stampLetter(state, sfx);
      return;
    }
    say(state, 'Milo', LINES.miloNoStamp, 4);
    sfx.blip();
    return;
  }
  if (hotspotId === 'mailbox') {
    if (hasItem(state, 'letter')) {
      postLetter(state, sfx);
      return;
    }
    say(state, 'Milo', m.letterPosted ? 'The mailbox is empty. The letter is flying!' : 'The mailbox waits for a stamped letter.', 4);
    return;
  }
  if (hotspotId === 'window') {
    say(state, 'Milo', m.letterPosted ? LINES.miloWindowAfter : LINES.miloWindow, 4);
    sfx.chime();
    return;
  }
  if (hotspotId === 'clock') {
    const mins = Math.floor(state.timeLeft / 60);
    const secs = Math.floor(state.timeLeft % 60);
    say(state, 'Milo', `${LINES.miloClock} ${mins}:${String(secs).padStart(2, '0')} of moonlight left.`, 5);
    return;
  }
  if (hotspotId === 'sack') {
    if (Object.keys(state.sorted).length >= LOST_LETTERS.length) {
      say(state, 'Milo', LINES.miloSortDone, 4);
      return;
    }
    state.sortingOpen = true;
    say(state, 'Milo', LINES.miloSack, 4);
    sfx.blip();
    return;
  }
  if (hotspotId === 'mice') {
    say(state, 'Milo', m.fedMice ? 'The mice dream of honey. Sweet dreams, little ones.' : LINES.miloMice, 4);
    return;
  }
}

// Sorting panel: pick a letter, then a hole. Correct hole scores +10.
export function sortingClick(state, kind, id, sfx) {
  if (kind === 'letter') {
    if (state.sorted[id]) return;
    state.sortingPick = state.sortingPick === id ? null : id;
    sfx.blip();
    return;
  }
  if (kind === 'hole') {
    const picked = state.sortingPick;
    if (!picked) {
      say(state, 'Milo', 'Pick a lost letter first, then its hole.', 3);
      return;
    }
    const letter = LOST_LETTERS.find((l) => l.id === picked);
    if (letter && letter.to === id) {
      state.sorted[picked] = id;
      state.sortingPick = null;
      state.memory.sortedCount += 1;
      addScore(state, 10, 640, 300, '+10');
      say(state, 'Milo', LINES.miloSortRight, 3);
      journal(state, `Letter to ${id} sorted home (+10).`);
      sfx.chime();
      if (Object.keys(state.sorted).length >= LOST_LETTERS.length) {
        state.sortingOpen = false;
        say(state, 'Milo', LINES.miloSortDone, 4);
      }
    } else {
      say(state, 'Milo', LINES.miloSortWrong, 3);
      sfx.blip();
    }
    return;
  }
  if (kind === 'close') {
    state.sortingOpen = false;
    state.sortingPick = null;
  }
}

export function holeIsDone(state, hole) {
  return Object.values(state.sorted).includes(hole);
}

export function winGame(state) {
  const timeBonus = Math.floor(state.timeLeft / 10);
  state.score += timeBonus;
  state.winStats = {
    score: state.score,
    timeBonus,
    timeLeft: Math.floor(state.timeLeft),
    sorted: state.memory.sortedCount,
    fedMice: state.memory.fedMice,
    scolded: state.memory.scoldedUnstamped,
  };
  state.phase = 'won';
  state.dialogue = { speaker: 'The Moon', text: LINES.moonReply };
  state.dialogueTimer = 999;
}

export function dawnGame(state) {
  state.phase = 'dawn';
  state.dialogue = null;
}

export { PIGEONHOLES };
