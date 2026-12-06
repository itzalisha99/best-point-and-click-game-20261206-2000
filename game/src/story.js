// story.js — every spoken line in Milo's Last Letter: Hoot's dialogue, the Moon's
// reply, Milo's thoughts, and the hint lines. One job: words. Hoot remembers what
// Milo did, so most lines branch on the memory flags in state.js.

export const LINES = {
  hootFirst:
    "That letter's for the Moon herself, Milo. No stamp, no sky-road. The Moon Stamp sleeps in the dark drawer — and it's dark as ink in there.",
  hootAfterStamp:
    'You found it! Stamp the letter on my desk, quick — the dawn clock is already ticking.',
  hootAfterStamped:
    'Stamped true! Now sweeten the old mailbox hinge with honey, or its squeak will wake the star-mice.',
  hootAfterOiled:
    'Quiet as snowfall. Post it, Milo. The Moon has waited all night for that letter.',
  hootScoldUnstamped:
    "HOOT! Not yet — the Moon only takes stamped letters. She remembers sloppy postmen, you know. Stamp it first.",
  hootFedMice:
    'The mice like you now. Good. They remember kindness — and so do I.',
  hootHintDrawer:
    'Your Firefly Jar is a little lantern, Milo. Hold it up to the drawer.',
  hootHintStamp:
    'The stamp is on my desk. Press it on the letter — firm, like a promise.',
  hootHintPost:
    'Honey on the hinge, letter in the slot. The Moon does the rest.',
  hootDone: 'The letter is gone, the sky is lighter already. You did it, little postman.',
  moonReply:
    'Thank you, little postman. Your letter crossed the whole night sky — and I have read every word.',
  miloDarkDrawer: 'Too dark to see inside. I need light — my Firefly Jar could help.',
  miloDrawerLit: 'Firefly light! There it is — the Moon Stamp, glowing purple.',
  miloStampTaken: 'Got it! The Moon Stamp. Hoot will be so pleased.',
  miloNoStamp: 'The stamp pad is empty. The Moon Stamp must be somewhere in this room.',
  miloStamped: 'STAMP! The letter glows with the Moon seal. It is ready to fly.',
  miloMailboxRusted:
    'The hinge is rusted shut. It needs something sweet and slippery — honey, maybe.',
  miloMailboxOiled: 'Honey on the hinge... there. Silent as snowfall now.',
  miloPostUnstamped: 'Hoot stops me with one wing. "Not without a stamp, Milo!"',
  miloPosted: 'In it goes... and up it floats, past the window, past the stars!',
  miloWindow: 'The Moon is so close tonight. She is waiting for my letter.',
  miloWindowAfter: 'The Moon smiles. Somewhere up there, my letter is being read.',
  miloClock: 'The dawn clock ticks. Dawn comes soon — the letter must fly before it.',
  miloMice: 'Tiny star-mice, asleep in a nest of torn envelopes. They love honey.',
  miloMiceFed: 'The mice nibble the honey and squeak a happy little song.',
  miloSack: 'Three lost letters! Star, Cloud, Comet — each belongs in its own hole.',
  miloSortRight: 'Right hole! The letter hums and settles in.',
  miloSortWrong: 'Wrong hole — the letter wriggles back out. Try another.',
  miloSortDone: 'All three lost letters home. The post office feels proud.',
  miloWrongItem: 'That does nothing here. Think, Milo — what does this need?',
  miloUseLetterOnDrawer: 'The letter is paper, not a lamp. I need light for this drawer.',
  miloUseFireflyOnOwl: 'Hoot blinks. "Save the light for the drawer, Milo."',
  miloUseStampOnMailbox: 'The mailbox needs a letter, not a stamp.',
  miloUseHoneyOnDrawer: 'Honey in a drawer? That would only feed the mice.',
};

export function hootLine(state) {
  const m = state.memory;
  if (m.letterPosted) return LINES.hootDone;
  if (m.fedMice && !m.letterStamped) return LINES.hootFedMice;
  if (m.mailboxOiled) return LINES.hootAfterOiled;
  if (m.letterStamped) return LINES.hootAfterStamped;
  if (m.stampFound) return LINES.hootAfterStamp;
  if (!m.metHoot) return LINES.hootFirst;
  if (!state.drawerLit) return LINES.hootHintDrawer;
  return LINES.hootHintStamp;
}

export function hintLine(state) {
  const m = state.memory;
  if (m.letterPosted) return 'You did it! The letter reached the Moon.';
  if (m.letterStamped) return LINES.hootHintPost;
  if (m.stampFound) return LINES.hootHintStamp;
  if (state.drawerLit) return 'Take the Moon Stamp from the drawer.';
  if (m.metHoot) return LINES.hootHintDrawer;
  return 'Talk to Hoot — he knows everything about the Moon Letter.';
}

export const WIN_TITLE = 'DELIVERED TO THE MOON';
export const WIN_SUB =
  'The letter crossed the whole night sky before dawn. Milo the moth postman did it!';
export const DAWN_TITLE = 'DAWN CAUGHT YOU';
export const DAWN_SUB =
  'The sun rose before the letter flew. The Moon waited all night... Try again, little postman.';
