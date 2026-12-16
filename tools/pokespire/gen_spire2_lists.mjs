// tools/pokespire/gen_spire2_lists.mjs — writes the two CHECKLISTS of Plans/POKESPIRE_SPIRE2_PLAN.md from a written source.
//
//   node tools/pokespire/gen_spire2_lists.mjs <cards.json> <relics.json>
//
// The source is the English card and relic tables of the open project github.com/ptrlrd/spire-codex (data/eng/), read on
// 2026-12-16. They are NOT kept in this repository: only what each card and relic DOES is written down here, one line
// each, as a reference for whoever checks the list. Nothing of it is shown in Pokespire.
//
// It is run ONCE, to make the lists. After that the lists are edited by hand (an answer is written into a row as its
// card or key item is made); running it again keeps every answer already given (by the row's name and set).
//
// A row whose name is also a row of the first game's checklist (spire_map.json / spire_relics.json), of the same kind,
// takes that row's answer and is marked 'first': the equivalent made for the first game answers it. Its numbers there
// may differ from this game's.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const [cardsFile, relicsFile] = process.argv.slice(2);
if (!cardsFile || !relicsFile) { console.error('usage: gen_spire2_lists.mjs <cards.json> <relics.json>'); process.exit(2); }
const cards = JSON.parse(fs.readFileSync(cardsFile, 'utf8')), relics = JSON.parse(fs.readFileSync(relicsFile, 'utf8'));
const read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), 'utf8'));
const norm = (s) => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
const plain = (s) => String(s || '').replace(/(\d+)( less| more)? \[energy:\d+\]/g, '$1$2 energy').replace(/\[energy:(\d+)\]/g, '$1 energy').replace(/\[star:(\d+)\]/g, (m, n) => n + (n === '1' ? ' Star' : ' Stars')).replace(/\[\/?[a-z]+\]/g, '').replace(/\s*\n\s*/g, ' ').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- cards
const SET = { ironclad: 'red', silent: 'green', defect: 'blue', regent: 'regent', necrobinder: 'necro', colorless: 'colorless', event: 'event', curse: 'curse', status: 'status', quest: 'quest', token: 'token' };
const KIND = { Attack: 'A', Skill: 'S', Power: 'P', Curse: 'C', Status: 'T', Quest: 'Q' };
const RARE = { Basic: 'B', Common: 'C', Uncommon: 'U', Rare: 'R', Ancient: 'N', Event: 'E', Token: 'K', Quest: 'Q', Curse: 'S', Status: 'S' };
const ORDER = ['red', 'green', 'blue', 'regent', 'necro', 'colorless', 'event', 'token', 'quest', 'status', 'curse'];
const first = new Map(read('spire_map.json').rows.map((r) => [norm(r[1]), r]));
let kept = new Map();
try { kept = new Map(read('spire2_map.json').rows.filter((r) => r[7] && r[8] !== 'first').map((r) => [r[0] + ':' + norm(r[1]), [r[7], r[8]]])); } catch (e) { /* the first run */ }
const rows = cards.map((c) => {
	const set = SET[c.color], kind = KIND[c.type];
	if (!set || !kind) throw new Error('unknown set or kind: ' + c.name + ' ' + c.color + ' ' + c.type);
	const words = (c.keywords || []).filter((k) => !['Exhaust', 'Ethereal', 'Innate', 'Retain', 'Unplayable', 'Sly', 'Eternal'].includes(k) || !new RegExp('\\b' + k + '\\b').test(plain(c.description)));
	const cost = c.is_x_cost ? 'X' : (c.cost == null || c.cost < 0) ? '-' : c.cost;
	const stars = c.is_x_star_cost ? ' Costs X Stars.' : c.star_cost ? ` Costs ${c.star_cost} Star${c.star_cost === 1 ? '' : 's'}.` : '';
	const text = ((words.length ? words.join('. ') + '. ' : '') + plain(c.description) + stars).trim() || '(nothing)';
	const up = c.upgrade_description ? plain(c.upgrade_description) : '';
	const f = first.get(norm(c.name)), was = kept.get(set + ':' + norm(c.name));
	const carried = f && f[2] === kind && f[6] ? [f[6], 'first'] : [null, ''];
	const [answer, how] = was || carried;
	return [set, c.name, kind, cost, RARE[c.rarity] || 'S', text, up, answer, how];
}).sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]) || 'BCURNEKQS'.indexOf(a[4]) - 'BCURNEKQS'.indexOf(b[4]) || a[1].localeCompare(b[1]));
const about = "THE CHECKLIST for Plans/POKESPIRE_SPIRE2_PLAN.md: one row for each card of Slay the Spire 2 (early access, as read on 2026-12-16) and the Pokespire card that answers it. A row is [set, name, kind, cost, rarity, what it does at its base, what it does upgraded ('' if it says nothing), answer, how]. set: red, green, blue, regent, necro (its five characters), colorless, event, token (cards made by other cards), quest, status, curse. kind: A attack, S skill, P power, C curse, T status, Q quest. cost: a number, 'X', or '-' (it cannot be played). rarity: B starter, C common, U uncommon, R rare, N ancient, E event, K token, Q quest, S special. answer: 'move:<id>' (one of the game's own moves does the job), 'card:<id>' (a card of the Spire sets), or null (not answered yet). how: 'first' when the row has the name and kind of a row of the first game's checklist (spire_map.json) and takes its answer, whose numbers may differ from this game's; '' otherwise. The names and effects here are that game's, from a written source (tools/pokespire/gen_spire2_lists.mjs says which), as a reference for whoever checks the list; none of them is shown in Pokespire. The owner may correct any row. overworld/tests/pokespire_spire2_test.mjs checks every answer.";
const out = '{\n\t"about": ' + JSON.stringify(about) + ',\n\t"rows": [\n' + rows.map((r) => '\t\t' + JSON.stringify(r)).join(',\n') + '\n\t]\n}\n';
fs.writeFileSync(path.join(HERE, 'spire2_map.json'), out);

// ---------------------------------------------------------------- relics
const WHOSE = { shared: '', ironclad: 'red', silent: 'green', defect: 'blue', regent: 'regent', necrobinder: 'necro' };
const TIER = { Starter: 'starter', Common: 'common', Uncommon: 'uncommon', Rare: 'rare', Shop: 'shop', Event: 'event', Ancient: 'ancient', None: 'none' };
const TORDER = ['starter', 'common', 'uncommon', 'rare', 'shop', 'event', 'ancient', 'none'];
const firstR = new Map(read('spire_relics.json').rows.map((r) => [norm(r[1]), r]));
let keptR = new Map();
try { keptR = new Map(read('spire2_relics.json').rows.filter((r) => r[4] && r[5] !== 'first').map((r) => [r[1], [r[4], r[5]]])); } catch (e) { /* the first run */ }
const rrows = relics.map((r) => {
	const tier = TIER[r.rarity_key];
	if (!tier || WHOSE[r.pool] == null) throw new Error('unknown tier or pool: ' + r.name + ' ' + r.rarity_key + ' ' + r.pool);
	// (a name ending in ??? is that game's WEAKER copy of a relic, from one event: a row of its own, not the first game's)
	const weak = r.name.endsWith('???'), f = weak ? null : firstR.get(norm(r.name)), was = keptR.get(r.name);
	const [answer, how] = was || (f && f[4] ? [f[4], 'first'] : [null, '']);
	return [tier, r.name, WHOSE[r.pool], plain(r.description) || '(nothing)', answer, how];
}).sort((a, b) => TORDER.indexOf(a[0]) - TORDER.indexOf(b[0]) || a[1].localeCompare(b[1]));
const aboutR = "THE RELIC CHECKLIST for Plans/POKESPIRE_SPIRE2_PLAN.md: one row for each relic of Slay the Spire 2 (early access, as read on 2026-12-16) and what answers it in Pokespire. A row is [tier, name, whose, what it does, answer, how]. tier: starter, common, uncommon, rare, shop, event, ancient (given by that game's Ancients), none. whose: '' for everyone, or the character it belongs to (red, green, blue, regent, necro). answer: 'key:<id>' (a key item: it works for the whole team), 'item:<id>' (a held item of pokespire/js/items.js: one Pokemon holds it), or null (not answered yet). how: 'first' when the row has the name of a row of the first game's checklist (spire_relics.json) and takes its answer, whose numbers may differ; '' otherwise. The names and effects are that game's, from a written source (tools/pokespire/gen_spire2_lists.mjs says which), as a reference for whoever checks the list; none of them is shown in Pokespire. The owner may correct any row. overworld/tests/pokespire_spire2_test.mjs checks every answer.";
fs.writeFileSync(path.join(HERE, 'spire2_relics.json'), '{\n\t"about": ' + JSON.stringify(aboutR) + ',\n\t"rows": [\n' + rrows.map((r) => '\t\t' + JSON.stringify(r)).join(',\n') + '\n\t]\n}\n');

const count = (a, f) => a.reduce((o, x) => { const k = f(x); o[k] = (o[k] || 0) + 1; return o; }, {});
console.log('cards', rows.length, JSON.stringify(count(rows, (r) => r[0])), 'answered', rows.filter((r) => r[7]).length, 'open', JSON.stringify(count(rows.filter((r) => !r[7]), (r) => r[0])));
console.log('relics', rrows.length, JSON.stringify(count(rrows, (r) => r[0])), 'answered', rrows.filter((r) => r[4]).length, 'open', JSON.stringify(count(rrows.filter((r) => !r[4]), (r) => r[0])));
