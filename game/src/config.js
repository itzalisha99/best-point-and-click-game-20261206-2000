// config.js — every fixed number of Milo's Last Letter: canvas size, palette,
// hotspot geometry, inventory items and the lost letters for the sorting puzzle.
// One job: constants. No logic lives here.

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const FLOOR_Y = 622;
export const WALK_SPEED = 300;
export const DAWN_SECONDS = 360;

export const PALETTE = {
  skyTop: '#0b1030',
  skyMid: '#1b2350',
  skyLow: '#2c2a5e',
  wall: '#241d45',
  wallDark: '#191338',
  wood: '#6b4a2f',
  woodDark: '#4a2f1d',
  woodLight: '#8a613c',
  floor: '#3a2a1c',
  floorLight: '#54402a',
  lanternGlow: '#ffb84d',
  lanternCore: '#ffe9a8',
  moon: '#f4ead0',
  moonGlow: '#e8d9a0',
  teal: '#7fe3d0',
  gold: '#f2c14e',
  cream: '#f7ead0',
  ink: '#14101f',
  dialogueBg: '#141026',
  dialogueEdge: '#f2c14e',
  hotspotGlow: '#ffe9a8',
  danger: '#ff7a6b',
  good: '#8be89b',
};

// Hotspots: id, label shown on hover, verb shown in the cursor, shape, walk-to point.
export const HOTSPOTS = [
  { id: 'owl', label: 'Hoot the Stamp-Master', verb: 'Talk to', x: 150, y: 330, w: 190, h: 240, walkX: 330, shape: 'owl' },
  { id: 'drawer', label: 'The Dark Drawer', verb: 'Open', x: 430, y: 420, w: 130, h: 150, walkX: 495, shape: 'drawer' },
  { id: 'desk', label: 'The Stamping Desk', verb: 'Stamp letter', x: 250, y: 470, w: 170, h: 100, walkX: 335, shape: 'desk' },
  { id: 'mailbox', label: 'The Brass Mailbox', verb: 'Post letter', x: 770, y: 430, w: 120, h: 150, walkX: 830, shape: 'mailbox' },
  { id: 'window', label: 'The Round Moon Window', verb: 'Look at the Moon', x: 950, y: 120, w: 220, h: 240, walkX: 1000, shape: 'window' },
  { id: 'clock', label: 'The Dawn Clock', verb: 'Check the time', x: 560, y: 130, w: 90, h: 110, walkX: 605, shape: 'clock' },
  { id: 'sack', label: 'Sack of Lost Letters', verb: 'Sort letters', x: 55, y: 545, w: 130, h: 90, walkX: 150, shape: 'sack' },
  { id: 'mice', label: 'Star-Mice Nest', verb: 'Peek inside', x: 380, y: 585, w: 70, h: 50, walkX: 415, shape: 'mice' },
];

// Inventory items: id, name, short label for the strip, colour, draw key.
export const ITEMS = {
  letter: { id: 'letter', name: 'Moon Letter', short: 'LETTER', colour: '#f7ead0', kind: 'letter' },
  firefly: { id: 'firefly', name: 'Firefly Jar', short: 'FIREFLY', colour: '#b8ff9b', kind: 'jar' },
  honey: { id: 'honey', name: 'Honey Drop', short: 'HONEY', colour: '#f2a93b', kind: 'honey' },
  stamp: { id: 'stamp', name: 'Moon Stamp', short: 'STAMP', colour: '#c9a7ff', kind: 'stamp' },
};

// The three lost letters for the sorting side-puzzle: each belongs to one pigeonhole.
export const LOST_LETTERS = [
  { id: 'star-letter', to: 'Star', text: 'To: the Little Star who fell asleep' },
  { id: 'cloud-letter', to: 'Cloud', text: 'To: the Cloud who lost her rain' },
  { id: 'comet-letter', to: 'Comet', text: 'To: the Comet who is always late' },
];
export const PIGEONHOLES = ['Star', 'Cloud', 'Comet'];

// The five story steps of the quest log, in order.
export const QUEST_STEPS = [
  { id: 'talk', text: 'Ask Hoot about the Moon Letter' },
  { id: 'light', text: 'Light the dark drawer' },
  { id: 'find', text: 'Find the Moon Stamp' },
  { id: 'stamp', text: 'Stamp the letter on the desk' },
  { id: 'post', text: 'Oil the mailbox and post the letter' },
];
