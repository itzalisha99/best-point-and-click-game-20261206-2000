// Milo's Last Letter — hand-in program (Node 22, standard library only).
//
// The game is plain static files under game/ (index.html plus its ES modules,
// no library, no network request) and 3-4 screenshots under screenshots/.
// This program copies both into /output and writes /output/dossier.json with
// the vendored make.fun library, exactly as the kit asks.
//
// Serve the game locally to play it: python3 -m http.server from game/
// (or any static server), then open http://localhost:8000 in desktop Chrome.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Note on permissions: this program never chmods the output directory itself.
// In the grader /output is a root-owned mount and the program runs as an
// unprivileged user, so chmodding it would throw EPERM and fail the run.
// Directories the copy creates get their normal permissions from the copy.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  buildDossier,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: only text_max_bytes shapes the dossier bytes; the
// others refuse an entry the scorer would refuse (more than 4 screenshots or
// one over 256 KiB; more than 993 files in game/ or 48 MiB of game files).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: DOSSIER_MAX_IMAGES, max_bytes: DOSSIER_MAX_BYTES },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('main.ts: wrote dossier.json for Milo\'s Last Letter');
  verifyHandIn(out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}

// ---- post-write verification: read back what was handed in and say so ----

// After the dossier is written, check the hand-in is whole before the run
// ends: the dossier parses, game/index.html landed, and the screenshots are
// all there. A silent half-copy is worse than a loud failure.
function verifyHandIn(outDir: string): void {
  const dossier = JSON.parse(readFileSync(join(outDir, 'dossier.json'), 'utf8')) as { game?: unknown };
  if (!dossier || typeof dossier !== 'object') throw new Error('dossier.json did not parse as an object');
  if (!existsSync(join(outDir, 'game', 'index.html'))) {
    throw new Error('game/index.html missing from the hand-in');
  }
  const shots = readdirSync(join(outDir, 'screenshots')).filter((n) => !n.startsWith('.'));
  if (shots.length < 3 || shots.length > 4) {
    throw new Error(`screenshots/ holds ${shots.length} images, expected 3 or 4`);
  }
  const gameFiles = readdirSync(join(outDir, 'game'), { recursive: true });
  console.log(
    `main.ts: verified hand-in: ${gameFiles.length} game entries, ${shots.length} screenshots (${shots.join(', ')}), dossier ${readFileSync(join(outDir, 'dossier.json')).length} bytes`,
  );
}

