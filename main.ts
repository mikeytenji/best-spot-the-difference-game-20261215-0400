// The Glasshouse Twins - a spot-the-difference game for make.fun.
// The game itself is the static site in game/ (plain HTML, CSS and ES
// modules; no library, no network, everything drawn on canvas and every
// sound synthesised). This program hands the entry in: it copies game/
// and screenshots/ beside this file into the output directory
// (MAKEFUN_OUTPUT_DIR when set, otherwise /output) and writes
// dossier.json with the vendored make.fun library. The copy is a plain
// recursive file copy and the dossier is derived only from those files,
// so two runs produce byte-identical output.
//
// Serve locally with any static file server rooted at game/, e.g.
//   python3 -m http.server --directory game 8080
// then open http://localhost:8080 (add ?shot=cover for the demo state).
// Outside the grader container:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { isAbsolute, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const rawOut = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const out = isAbsolute(rawOut) ? rawOut : resolve(process.cwd(), rawOut);

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: at most 4 screenshots of 256 KiB each,
// a bounded game/ tree, and a dossier text budget.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written to ' + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('main.ts: no dossier.json written: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
