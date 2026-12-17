// tools/pokespire/answer_spire2.mjs — writes answers into the second game's checklists.
//
//   node tools/pokespire/answer_spire2.mjs cards <file.json>     { "<set>:<name>": "card:<id>" | "move:<id>", ... }
//   node tools/pokespire/answer_spire2.mjs relics <file.json>    { "<name>": "key:<id>" | "item:<id>", ... }
//
// A row is found by its set and name (a relic by its name); a name that matches no row, or a row already answered
// another way, stops it. The lists keep their one-row-a-line shape.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const [which, file] = process.argv.slice(2);
const cards = which === 'cards', f = path.join(HERE, cards ? 'spire2_map.json' : 'spire2_relics.json');
const doc = JSON.parse(fs.readFileSync(f, 'utf8')), ans = JSON.parse(fs.readFileSync(file, 'utf8'));
const at = cards ? 7 : 4;
let n = 0;
for (const [k, v] of Object.entries(ans)) {
	const row = doc.rows.find((r) => (cards ? r[0] + ':' + r[1] : r[1]) === k);
	if (!row) throw new Error('no row: ' + k);
	if (row[at] && row[at] !== v) throw new Error(k + ' is already answered by ' + row[at]);
	if (!row[at]) n++;
	row[at] = v;
}
fs.writeFileSync(f, '{\n\t"about": ' + JSON.stringify(doc.about) + ',\n\t"rows": [\n' + doc.rows.map((r) => '\t\t' + JSON.stringify(r)).join(',\n') + '\n\t]\n}\n');
console.log(n + ' rows answered; ' + doc.rows.filter((r) => !r[at]).length + ' still open');
