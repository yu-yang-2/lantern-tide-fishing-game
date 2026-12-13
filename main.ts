// Lantern Tide entrypoint (Node 22, standard library only).
// Copies the static game and its screenshots into the output directory
// (MAKEFUN_OUTPUT_DIR outside the grader, /output inside it) and writes
// dossier.json with the vendored make.fun library. The copy is sorted and
// modes are pinned so two runs produce byte-identical trees.
import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError } from "./vendor/makefun-game.ts";
import type { DossierCaps } from "./vendor/makefun-game.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Only pin the mode of directories this program creates, and never let a
// mode failure abort the hand-in: inside the grader the output directory is
// a root-owned mount, so chmod on it (or any pre-existing directory) throws
// EPERM even though writing into it is allowed.
function ensureCreatedDir(dir: string): void {
  const alreadyExisted = existsSync(dir);
  mkdirSync(dir, { recursive: true });
  if (!alreadyExisted) {
    try {
      chmodSync(dir, 0o755);
    } catch {
      // Best effort only; the directory is usable without the pinned mode.
    }
  }
}

function copyTreeSorted(sourceDir: string, targetDir: string): void {
  ensureCreatedDir(targetDir);
  const entries = readdirSync(sourceDir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const sourcePath = join(sourceDir, entry.name);
    const targetPath = join(targetDir, entry.name);
    if (entry.isDirectory()) {
      copyTreeSorted(sourcePath, targetPath);
    } else if (entry.isFile()) {
      copyFileSync(sourcePath, targetPath);
      chmodSync(targetPath, 0o644);
    } else {
      throw new Error(`refusing to copy non-plain file: ${sourcePath}`);
    }
  }
}

function handInLanternTide(): void {
  // The output directory itself may be a pre-existing root-owned mount in
  // the grader: create it if missing, but never chmod it.
  mkdirSync(outputDir, { recursive: true });
  copyTreeSorted(join(repoRoot, "game"), join(outputDir, "game"));
  const shotsDir = join(repoRoot, "screenshots");
  if (existsSync(shotsDir)) {
    copyTreeSorted(shotsDir, join(outputDir, "screenshots"));
  } else {
    ensureCreatedDir(join(outputDir, "screenshots"));
  }
  const caps: DossierCaps = {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  };
  try {
    const dossier = buildDossier(outputDir, caps);
    writeFileSync(join(outputDir, "dossier.json"), dossier);
    chmodSync(join(outputDir, "dossier.json"), 0o644);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  console.log(`Lantern Tide handed in: game/, screenshots/ and dossier.json in ${outputDir}`);
}

handInLanternTide();
