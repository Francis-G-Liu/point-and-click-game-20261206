// main.ts — hands The Clockmaker's Last Hour in: copies game/ and
// screenshots/ beside this file into the output directory and writes
// dossier.json with the vendored make.fun library, so the judge reads
// exactly the game the screenshots show. Node 22, standard library only.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), { recursive: true });
}

// The scorer's caps for this bounty: dossier text, screenshot count and
// size, and the game tree's file and byte limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log("main.ts: game/, screenshots/ and dossier.json written to " + out);
} catch (err) {
  if (err instanceof DossierError) {
    console.error("main.ts: the dossier library refused this entry: " + err.message);
    console.error("main.ts: check screenshots/ (3-4 images, each at most 256 KiB) and game/ (at most 993 entries, 48 MiB).");
  } else {
    throw err;
  }
  process.exitCode = 1;
}
