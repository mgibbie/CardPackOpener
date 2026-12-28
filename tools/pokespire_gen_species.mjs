// pokespire_gen_species.mjs — POKESPIRE'S MONSTERS, from THE GAME'S OWN DATA (owner, 2026-12-12: "Use the data from my
// actual game"): overworld/data/species_battle.json (name, types, level-up moves with their levels),
// species_extra.json (every other move it can learn: TM, tutor, egg; its evolutions) and species_abilities.json.
// Writes pokespire/js/species.js, which pokespire/js/monsters.js deals decks from (Plans/POKESPIRE_PLAN.md, stage 2).
// Base stats are left out on purpose: the owner's ruling is that health is set by balancing, not by base stats.
//   node tools/pokespire_gen_species.mjs
import { speciesName } from '../overworld/species_names.js';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOVE_CARDS, ABILITY_CARDS } from '../pokespire/js/cards.js';

/** A regional form is named as it is said (owner, 2026-12-17: "Qwilfish-Hisui ... should be Hisuian Qwilfish"): the game's data
 *  writes "Qwilfish-Hisui", "Tauros-Paldea-Aqua". A further form stays in brackets: "Paldean Tauros (Aqua)". Other names are kept. */
const REGIONAL = { Alola: 'Alolan', Galar: 'Galarian', Hisui: 'Hisuian', Paldea: 'Paldean' };
export function shownName(raw) {
	const name = speciesName(raw);
	const m = /^(.+?)-(Alola|Galar|Hisui|Paldea)(?:-(.+))?$/.exec(String(name));
	return m ? REGIONAL[m[2]] + ' ' + m[1] + (m[3] ? ' (' + m[3].replace(/-/g, ' ') + ')' : '') : name;
}
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data', f), 'utf8'));
const BATTLE = read('species_battle.json'), EXTRA = read('species_extra.json'), ABIL = read('species_abilities.json');
const CARD = new Set(MOVE_CARDS.map((c) => c.id)), ABCARD = new Set(ABILITY_CARDS.map((c) => c.id));

// Each move is written as its index in MOVE_IDS (the file is about a third the size this way).
const MOVE_IDS = [...CARD].sort();
const IDX = new Map(MOVE_IDS.map((id, i) => [id, i]));
const species = {};
let skipped = 0;
for (const id of Object.keys(BATTLE).sort()) {
	const b = BATTLE[id], x = EXTRA[id] || {};
	const lv = (b.learnset || []).filter(([, m]) => CARD.has(m));
	if (!lv.length) { skipped++; continue; }
	const lvSet = new Set(lv.map(([, m]) => m));
	const other = [...new Set((x.learn || []).filter((m) => CARD.has(m) && !lvSet.has(m)))].sort();
	const s = { n: shownName(b.name), t: b.types, l: lv.flatMap(([L, m]) => [L, IDX.get(m)]) };
	if (other.length) s.o = other.map((m) => IDX.get(m));
	const ab = (ABIL[id] || []).filter((a) => ABCARD.has(a));
	if (ab.length) s.a = ab;
	if (b.num != null) s.d = b.num;
	if (x.catch != null) s.c = x.catch;
	if (b.sprite) s.p = b.sprite;
	const ev = (x.evos || []).filter((e) => e && e.target && BATTLE[e.target]).map((e) => [e.target, e.type, e.param ?? null]);
	if (ev.length) s.e = ev;
	species[id] = s;
}
const out = `// pokespire/js/species.js — WRITTEN BY tools/pokespire_gen_species.mjs (do not edit by hand): every species of the
// game with its level-up moves and levels (l: [level, move, level, move, ...]), its other learnable moves (o: TM, tutor,
// egg), its abilities (a), types (t), dex number (d), catch rate (c: 3 for a legendary, 255 for a Caterpie), sprite (p) and evolutions (e: [target, how, param]). Moves are
// indices into MOVE_IDS.
export const MOVE_IDS = ${JSON.stringify(MOVE_IDS)};
export const SPECIES = ${JSON.stringify(species)};
`;
// (the file is written only when this tool is RUN. A test imports shownName from here: importing must not rewrite species.js.)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) fs.writeFileSync(path.join(ROOT, 'pokespire/js/species.js'), out);
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) console.log(`species.js: ${Object.keys(species).length} species (${skipped} with no level-up moves left out), ${(out.length / 1024).toFixed(0)} KB`);
