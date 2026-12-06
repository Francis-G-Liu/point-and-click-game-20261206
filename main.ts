// main.ts — hands The Last Ferry Bell (v2) in to make.fun (Node 22, standard
// library only). It copies this repository's game/ and screenshots/ folders
// into the output directory and writes dossier.json there with the vendored
// buildDossier, exactly the bytes the scorer rebuilds and compares.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// The bounty's gate caps: only text_max_bytes shapes the dossier bytes; the
// rest make this program refuse exactly what the scorer would refuse.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyIntoOutput(folderName: string): void {
  const source = join(repoRoot, folderName);
  const target = join(outputDir, folderName);
  mkdirSync(target, { recursive: true });
  if (existsSync(source)) cpSync(source, target, { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput("game");
copyIntoOutput("screenshots");

try {
  const dossierBytes = buildDossier(outputDir, gateCaps);
  writeFileSync(join(outputDir, "dossier.json"), dossierBytes);
  console.log(`dossier.json written (${dossierBytes.length} bytes)`);
} catch (error) {
  if (error instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${error.message}`);
    process.exitCode = 1;
  } else {
    throw error;
  }
}
