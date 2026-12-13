// EMBERFALL TACTICS entrypoint: copies game/ + screenshots/ to the output dir and writes dossier.txt.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || path.join(root, "out");
fs.mkdirSync(out, { recursive: true });
for (const dir of ["game", "screenshots"]) {
  fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
}

// Verify breadth by executing the game's own data tables.
const html = fs.readFileSync(path.join(root, "game", "index.html"), "utf8");
const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
const noopCtx = new Proxy({}, {
  get: (_t, k) => (k === "createLinearGradient"
    ? () => ({ addColorStop() {} }) : () => {}),
  set: () => true,
});
globalThis.document = {
  getElementById: () => ({ getContext: () => noopCtx, addEventListener() {} }),
  addEventListener() {},
};
eval(script);
const c = globalThis.__COUNTS;
if (!(c.modes >= 6 && c.maps >= 60 && c.units >= 48 && c.abilities >= 24 && c.bosses >= 12)) {
  throw new Error("breadth check failed: " + JSON.stringify(c));
}

const dossier = [
  "EMBERFALL TACTICS - the battlefield burns: fire spreads one tile each turn, so positioning is a countdown.",
  "",
  "A turn-based tactics game where the map itself is the clock. Burning tiles ignite their",
  "neighbours every turn and scorch any unit standing in them, so every formation has an",
  "expiry date: advance, flank, or weaponize the fireline against the enemy.",
  "",
  "Breadth (verified by executing the game data): " +
    c.modes + " modes, " + c.maps + " campaign maps across 8 biomes, " +
    c.units + " unit forms (knight/archer/mage/beast, 12 tiers each), " +
    c.abilities + " abilities, " + c.bosses + " bosses.",
  "",
  "Play: open game/index.html. Click a hero (blue = move range, red = strike range),",
  "click a foe to attack, End Turn to hand over - the enemy AI moves and strikes, then",
  "the fire spreads. Keys 1-4 switch Battle / Campaign / Modes / Roster. Win by routing",
  "the foe before the flames route you.",
  "",
  "Single-file canvas game, no network, no external assets; every sprite, flame and tile",
  "is drawn in code. Screenshots are real renders of the game's own drawing code.",
  "",
].join("\n");
fs.writeFileSync(path.join(out, "dossier.txt"), dossier);
console.log("EMBERFALL TACTICS ->", out, JSON.stringify(c));
