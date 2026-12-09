// shadowcircuit_roster.mjs — builds Shadow Circuit's roster (shadowcircuit/data/roster_v2.json): the species the game
// sells, as [key, tier]. A fight is a Poketactica battle, so a species is on the roster only if Poketactica can field
// it: it has a 3D sprite sheet (micasurvivor/js/data/sprites-meta.js, keyed by dex number) and learns at least one move
// that does damage. Everything else about a monster (name, types, stats, moves) is read from the overworld's species
// data when the game runs.
//   node tools/shadowcircuit_roster.mjs
// tier (1 to 5) is where the species' stat total falls among those listed: 30% / 25% / 20% / 15% / 10%. The file is
// versioned by name: a run records the roster it was played with, and a unit is named in a run's recipe by its place in
// this list, so the ORDER is part of the version (never re-sort or drop rows of a version: a change is the next one).
// (v1, 2026-12-09, listed all 1,778 species for the game's first rules, which did not need a 3D figure.)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
const species = J('overworld/data/species_battle.json'), moves = J('overworld/data/moves_battle.json');
const win = { G: {} };
new Function('window', 'G', fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/sprites-meta.js'), 'utf8'))(win, win.G);
const META = win.G.SPRITE_META || {};
const rows = [];
for (const key of Object.keys(species).sort()) {
	const s = species[key], b = s.baseStats, m = META[s.num];
	if (!s.sprite || !b || !Array.isArray(s.types) || !s.types.length) continue;
	if (!(m && m.a && m.a.Idle && m.a.Walk)) continue;
	if (!(s.learnset || []).some(([, id]) => moves[id] && moves[id].power > 0)) continue;
	rows.push({ key, total: b.hp + b.atk + b.def + b.spa + b.spd + b.spe });
}
const sorted = rows.map((r) => r.total).sort((a, b) => a - b);
const cut = [0.30, 0.55, 0.75, 0.90].map((q) => sorted[Math.floor(q * sorted.length)]);
const out = rows.map((r) => [r.key, 1 + cut.filter((c) => r.total >= c).length]);
fs.writeFileSync(path.join(ROOT, 'shadowcircuit/data/roster_v2.json'), '[' + out.map((r) => JSON.stringify(r)).join(',\n') + ']\n');
const tiers = {}; for (const r of out) tiers[r[1]] = (tiers[r[1]] || 0) + 1;
console.log(out.length + ' species', JSON.stringify(tiers), 'cuts', cut.join('/'));
