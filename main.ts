// Fourfold Acres — the hand-in script.
// It stages the entry for the scorer: copy game/ and screenshots/ into the
// output directory, then ask the vendored make.fun library to build the
// dossier (dossier.json) from exactly what was staged. The scorer re-runs
// this same file on the repository and requires its dossier.json to match.
//
// Run locally to check the entry before submitting:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play locally with:
//   node serve.ts        (then open http://localhost:8080)

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const root = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Stage a clean copy of the playable game and its screenshots.
mkdirSync(outDir, { recursive: true });
cpSync(join(root, "game"), join(outDir, "game"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(join(root, "screenshots"))) {
  cpSync(join(root, "screenshots"), join(outDir, "screenshots"), { recursive: true });
}

// The scorer's caps, from the competition kit. text_max_bytes is the only
// one that shapes the dossier's bytes; the rest refuse an entry the scorer
// would refuse outright (more than 4 screenshots or one over 256 KiB; more
// than 993 files under game/ or 48 MiB of game files in all; a path under
// game/ longer than 1000 bytes; game/index.html over 1 MiB).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function summarizeStaged(dir: string): string {
  // A short, human-readable report of what was staged, used when the
  // dossier build refuses the entry so the cause is obvious at a glance.
  const lines: string[] = [];
  const fmt = (n: number) => n.toLocaleString("en-US");
  const walk = (base: string, rel: string, acc: { files: number; bytes: number; paths: string[] }) => {
    for (const entry of readdirSync(join(base, rel), { withFileTypes: true })) {
      const p = rel === "" ? entry.name : `${rel}/${entry.name}`;
      const st = statSync(join(base, p));
      if (st.isDirectory()) walk(base, p, acc);
      else if (st.isFile()) {
        acc.files++;
        acc.bytes += st.size;
        if (Buffer.byteLength(p) > GAME_PATH_MAX_BYTES) acc.paths.push(p);
      }
    }
    return acc;
  };
  const gameDir = join(dir, "game");
  if (!existsSync(gameDir)) {
    lines.push("game/ is missing — the playable game lives under game/, its index.html at the root");
  } else {
    const g = walk(gameDir, "", { files: 0, bytes: 0, paths: [] });
    lines.push(`game/: ${fmt(g.files)} files, ${fmt(g.bytes)} bytes in all`);
    if (g.files > 993) lines.push(`  over the 993-file cap`);
    if (g.bytes > 50331648) lines.push(`  over the 48 MiB cap`);
    if (!existsSync(join(gameDir, "index.html"))) lines.push("  game/index.html is missing");
    else if (statSync(join(gameDir, "index.html")).size > INDEX_HTML_MAX_BYTES) {
      lines.push(`  game/index.html is over ${fmt(INDEX_HTML_MAX_BYTES)} bytes`);
    }
    for (const p of g.paths.slice(0, 5)) lines.push(`  path over ${fmt(GAME_PATH_MAX_BYTES)} bytes: game/${p}`);
  }
  const shotsDir = join(dir, "screenshots");
  if (!existsSync(shotsDir)) {
    lines.push("screenshots/ is missing — the first file by name is the cover");
  } else {
    const shots = readdirSync(shotsDir, { withFileTypes: true })
      .filter((e) => e.isFile() && !e.name.startsWith("."))
      .map((e) => e.name)
      .sort();
    lines.push(`screenshots/: ${shots.length} file(s)`);
    if (shots.length === 0) lines.push("  no screenshot — the first by name is the cover");
    if (shots.length > Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)) {
      lines.push(`  over the ${Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES)}-screenshot cap`);
    }
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES)) {
        lines.push(`  ${name} is ${fmt(size)} bytes (max ${fmt(Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES))})`);
      }
    }
  }
  return lines.join("\n");
}

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log(`dossier written to ${join(outDir, "dossier.json")} (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    console.error(summarizeStaged(outDir));
    process.exitCode = 1;
  } else {
    throw err;
  }
}
