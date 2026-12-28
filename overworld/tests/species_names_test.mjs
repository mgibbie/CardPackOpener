// The three species whose names the data spells with a letter-for-letter escape: Farfetch'd, Sirfetch'd and Flabébé.
// 2026-12-27: the swarm's news in SANDGEM TOWN said "a whole bunch of FARFETCH\U2019D"; so did every battle with one, in
// every game that reads species_battle.json. (sinnoh_functions_test checks the running overworld.)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { nameSpecies, speciesName } from '../species_names.js';
import { SPECIES } from '../../pokespire/js/species.js';
import { shownName } from '../../tools/pokespire_gen_species.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const BS = String.fromCharCode(92);
let pass = 0, fail = 0;
const A = (c, what, d) => { if (c) { pass++; console.log('ok  - ' + what); } else { fail++; console.log('FAIL: ' + what + (d === undefined ? '' : '\n      ' + JSON.stringify(d))); } };

const raw = JSON.parse(read('overworld/data/species_battle.json')), before = Object.fromEntries(Object.entries(raw).map(([k, s]) => [k, s.name]));
nameSpecies(raw);
A([raw.farfetchd, raw.sirfetchd, raw.flabebe].map(s => s.name).join() === "Farfetch'd,Sirfetch'd,Flabébé", 'the three are named as they are', [raw.farfetchd.name, raw.sirfetchd.name, raw.flabebe.name]);
const changed = Object.keys(raw).filter(k => raw[k].name !== before[k]);
A(changed.every(k => ['farfetchd', 'sirfetchd', 'flabebe'].includes(k)), 'and no other name changes', changed);
A(!Object.values(raw).some(s => (s.name || '').includes(BS)), 'no name holds a backslash');
A(speciesName('Pikachu') === 'Pikachu' && speciesName(undefined) === undefined && nameSpecies(null) === null, 'a plain name, or none, is left alone');
A(!Object.values(SPECIES).some(s => s.n.includes(BS)) && SPECIES.farfetchd.n === "Farfetch'd", "nor does any of Pokespire's own list", SPECIES.farfetchd.n);
A(shownName('Farfetch' + BS + 'u2019d') === "Farfetch'd" && shownName('Farfetch' + BS + 'u2019d-Galar') === "Galarian Farfetch'd", 'which its generator would write again', shownName('Farfetch' + BS + 'u2019d-Galar'));
for (const f of ['overworld/battle.js', 'overworld/ow_figurine.js', 'poketactica/js/main.js', 'shadowcircuit/js/main.js']) A(/species: nameSpecies\(species\)/.test(read(f)), f + ' names its species by it');
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
