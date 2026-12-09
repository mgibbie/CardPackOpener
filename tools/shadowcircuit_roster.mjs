// shadowcircuit_roster.mjs — builds Shadow Circuit's roster (shadowcircuit/data/roster_v1.json) from the overworld's species
// data (overworld/data/species_battle.json, gitignored, deployed to its own Pages project): every species with a sprite,
// as [key, name, sprite, types, hp, atk, def, spe, tier].
//   node tools/shadowcircuit_roster.mjs
// atk is the better of Attack and Sp. Atk; def the mean of Defense and Sp. Def. tier (1 to 5) is where the species'
// stat total falls among them all: 30% / 25% / 20% / 15% / 10%. The file is versioned by name: a run records the roster
// it was played with, and a unit is named in a run's recipe by its place in this list, so the ORDER is part of the
// version (never re-sort or drop rows in v1: a change is a v2).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_battle.json'), 'utf8'));
const rows = [];
for (const key of Object.keys(src).sort()) {
	const s = src[key], b = s.baseStats;
	if (!s.sprite || !b || !Array.isArray(s.types) || !s.types.length) continue;
	rows.push({ key, name: s.name, sprite: s.sprite, types: s.types.slice(0, 2), hp: b.hp, atk: Math.max(b.atk, b.spa), def: Math.round((b.def + b.spd) / 2), spe: b.spe, total: b.hp + b.atk + b.def + b.spa + b.spd + b.spe });
}
const sorted = rows.map((r) => r.total).sort((a, b) => a - b);
const cut = [0.30, 0.55, 0.75, 0.90].map((q) => sorted[Math.floor(q * sorted.length)]);
const out = rows.map((r) => [r.key, r.name, r.sprite, r.types, r.hp, r.atk, r.def, r.spe, 1 + cut.filter((c) => r.total >= c).length]);
fs.writeFileSync(path.join(ROOT, 'shadowcircuit/data/roster_v1.json'), '[\n' + out.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n');
const tiers = {}; for (const r of out) tiers[r[8]] = (tiers[r[8]] || 0) + 1;
console.log(out.length + ' species', JSON.stringify(tiers), 'cuts', cut.join('/'));
