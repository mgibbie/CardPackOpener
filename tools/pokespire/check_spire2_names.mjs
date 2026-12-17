// tools/pokespire/check_spire2_names.mjs — a quick look at the second set before its tests run: an id or a name that is
// taken, a name that is that game's own, a Skill or attack with no upgraded form.   node tools/pokespire/check_spire2_names.mjs
import fs from 'fs';
import { SPIRE_CARDS } from '../../pokespire/js/spirecards.js';
import { SPIRE2_CARDS } from '../../pokespire/js/spire2cards.js';
import { MOVE_CARDS } from '../../pokespire/js/cards.js';
import { KEY } from '../../pokespire/js/relics.js';
import { ITEM } from '../../pokespire/js/items.js';
import { CARD } from '../../pokespire/js/combat.js';
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const theirs = new Set([...JSON.parse(fs.readFileSync(new URL('./spire2_map.json', import.meta.url), 'utf8')).rows.map((r) => norm(r[1])), ...JSON.parse(fs.readFileSync(new URL('./spire2_relics.json', import.meta.url), 'utf8')).rows.map((r) => norm(r[1]))]);
const moves = new Set(MOVE_CARDS.map((c) => norm(c.name)));
const ids = new Set([...SPIRE_CARDS, ...MOVE_CARDS].map((c) => c.id)), names = new Set([...SPIRE_CARDS, ...MOVE_CARDS, ...KEY.values(), ...ITEM.values()].map((c) => norm(c.name)));
const seen = new Set(); let bad = 0;
for (const c of SPIRE2_CARDS) {
	if (ids.has(c.id) || seen.has(c.id)) { bad++; console.log('ID TAKEN', c.id); }
	if (names.has(norm(c.name)) || seen.has(norm(c.name))) { bad++; console.log('NAME TAKEN', c.name); }
	if (theirs.has(norm(c.name)) && !moves.has(norm(c.name))) { bad++; console.log('THAT GAME\'S NAME', c.name); }
	seen.add(c.id); seen.add(norm(c.name));
	if (c.kind !== 'power' && c.kind !== 'status' && c.kind !== 'curse' && !CARD.has(c.id + '+')) { bad++; console.log('NO UPGRADE', c.id); }
}
console.log(bad ? bad + ' problems' : 'all ' + SPIRE2_CARDS.length + ' cards are clear');
process.exit(bad ? 1 : 0);
