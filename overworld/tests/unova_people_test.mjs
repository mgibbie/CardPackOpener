// unova_people_test.mjs — UNOVA's people and scripts (tools/import_unova_scripts.py), as the game reads them.
//   * counts: maps, labels, texts, people, trainers, item balls, hidden items, shops, boulders
//   * nothing dangles: every label, text, item, move, species, trainer, map, person and special a script names is there
//   * every script a map can start runs to its end in the real interpreter (events.js), as someone who says yes, then as
//     someone who says no, in a fresh save and in one where everything has happened
//   * nobody a script moves ends up inside a wall, and no text comes out with a hole in it
// The writing itself is not public: this test quotes none of it. No browser.
//   node overworld/tests/unova_people_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { loadMap, walkable } from '../../tools/audit_tile_reach.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const D = path.join(ROOT, 'overworld/data');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
const src = f => fs.readFileSync(path.join(ROOT, 'overworld', f), 'utf8');

const mem = new Map();
globalThis.localStorage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: k => { mem.delete(k); }, key: i => [...mem.keys()][i], get length() { return mem.size; } };
globalThis.window = globalThis;
const Story = await import('../events.js');
const Bag = await import('../bag.js');
const { UNOVA_INIT_EVENTS, UNOVA_INIT_VARS } = await import('../unova_init_events.js');

const CALLS = 'UnovaCalls';   // the phone calls: a file of scripts with no map
const stems = fs.readdirSync(path.join(D, 'maps')).filter(f => /^Unova.*_map\.json$/.test(f)).map(f => f.slice(0, -9)).sort();
const EMPTY = { object_events: [], coord_events: [], bg_events: [], warp_events: [] };
const load = stem => ({ stem, map: stem === CALLS ? EMPTY : J(`maps/${stem}_map.json`), prog: J(`scripts/${stem}.json`), strings: J(`strings/${stem}.json`) });
const all = [...stems, CALLS].map(load);
const index = J('map_index.json'), teams = J('trainer_teams.json'), species = J('species_battle.json'), moves = J('moves_battle.json');
const scriptIndex = J('scripts/_index.json');
const people = J('gfx_map.json');
const labelsOf = p => Object.keys(p).filter(k => Array.isArray(p[k]));
const objs = all.flatMap(f => f.map.object_events.map(o => ({ ...o, stem: f.stem })));

// ===== 1. counts =====
const ops = all.flatMap(f => labelsOf(f.prog).flatMap(k => f.prog[k].map(o => ({ o, at: `${f.stem}:${k}` }))));
const count = op => ops.filter(x => x.o.op === op).length;
const COUNTS = {
	maps: [stems.length, 290], labels: [all.reduce((n, f) => n + labelsOf(f.prog).length, 0), 4837], ops: [ops.length, 16558],
	texts: [all.reduce((n, f) => n + Object.keys(f.strings).length, 0), 3295], people: [objs.length, 1379],
	trainers: [objs.filter(o => o.trainer_type === 'TRAINER_TYPE_NORMAL').length, 355],
	'item balls': [objs.filter(o => o.script === 'Common_EventScript_FindItem').length, 331],
	'hidden items': [all.reduce((n, f) => n + f.map.bg_events.filter(b => b.type === 'hidden_item').length, 0), 134],
	shops: [count('openmart'), 176], 'boulder falls': [all.reduce((n, f) => n + (f.map._boulders || []).length, 0), 37],
	'gifts of a POKeMON': [count('givemon') + count('giveegg'), 21], 'POKeMON CENTER nurses': [ops.filter(x => x.o.op === 'special' && x.o.name === 'HealParty').length, 41],
};
for (const [what, [got, want]] of Object.entries(COUNTS)) A(got === want, `${want} ${what}`, `got ${got}`);

// ===== 2. nothing dangles =====
const bad = {};
const miss = (kind, at) => { (bad[kind] ||= new Set()).add(at); };
const shared = J('strings/_common.json');
const known = new Set([...src('events.js').matchAll(/case '(\w+)'/g)].map(m => m[1]));
const runners = ['ow_unova.js', 'ow_story.js', 'phone.js', 'ow_venues.js', 'ow_minigames.js', 'ow_partypick.js', 'ow_decor.js', 'ow_features.js'].filter(f => fs.existsSync(path.join(ROOT, 'overworld', f))).map(src).join('\n');
const speciesOk = s => !!species[Story.speciesId(s)], sells = s => !!Bag.ITEMS[Story.itemId(s)];
// (a disc that is only handed out needs no row in the bag's table: ow_menukeys.js tmMoveId reads its move from its name)
const itemOk = s => { const id = Story.itemId(s) || ''; return !!Bag.ITEMS[id] || (/^tm/.test(id) && !!moves[id.slice(2)]); };
const pics = new Set(fs.readdirSync(path.join(D, 'people')));
const ownItem = s => !/^ITEM_/.test(s) || itemOk(s);
for (const f of all) {
	const { prog, strings, map, stem } = f, who = new Set(map.object_events.map(o => o.local_id));
	const label = (l, at) => { if (!Array.isArray(prog[l])) miss('label', `${at} -> ${l}`); };
	const text = (t, at) => { if (typeof strings[t] !== 'string' && typeof shared[t] !== 'string') miss('text', `${at} -> ${t}`); };
	for (const k of labelsOf(prog)) for (const o of prog[k]) {
		const at = `${stem}:${k}`;
		if (!known.has(o.op)) miss('op', `${at} -> ${o.op}`);
		if (o.label) label(o.label, at);
		for (const t of [o.text, o.greet, o.lose, ...(o.op === 'trainerbattle' ? o.args.slice(1) : [])]) if (typeof t === 'string') text(t, at);
		if (o.item && !ownItem(o.item)) miss('item', `${at} -> ${o.item}`);
		for (const i of [...(o.items || []), ...Object.keys(o.prices || {})]) if (!sells(i)) miss('item', `${at} -> ${i}`);
		if (o.op === 'openmart' && !o.items?.length) miss('shop with goods', at);
		if (o.op === 'buffer' && o.kind === 'item' && /^ITEM_/.test(o.src) && !itemOk(o.src)) miss('item', `${at} -> ${o.src}`);
		if (o.species && !speciesOk(o.species)) miss('species', `${at} -> ${o.species}`);
		if (o.move && !moves[o.move.replace(/^MOVE_/, '').toLowerCase().replace(/[^a-z0-9]/g, '')]) miss('move', `${at} -> ${o.move}`);
		if (o.op === 'trainerbattle' && !teams[o.args[0].replace(/^TRAINER_/, '')]) miss('team', `${at} -> ${o.args[0]}`);
		if (o.map && o.map !== 'NONE' && !index[o.map]) miss('map', `${at} -> ${o.map}`);
		if (o.who && !/^(PLAYER|VAR_)/.test(o.who) && !who.has(o.who)) miss('person', `${at} -> ${o.who}`);
		if (o.op === 'special' && !new RegExp(`'${o.name}'`).test(runners)) miss('special', `${at} -> ${o.name}`);
	}
	for (const l of JSON.stringify(prog.__map__ || {}).matchAll(/"(Un_[^"]+)"/g)) label(l[1], stem);
	for (const e of [...map.object_events, ...map.bg_events, ...map.coord_events]) if (/^Un_/.test(e.script || '')) label(e.script, stem);
	for (const b of map._boulders || []) label(b.label, stem);
	for (const o of map.object_events) {
		if (o.script === 'Common_EventScript_FindItem' && !itemOk(o.trainer_sight_or_berry_tree_id)) miss('item', `${stem} ${o.local_id}`);
		const m = /^OBJ_EVENT_GFX_(UNOVA_\w+)$/.exec(o.graphics_id);
		if (m && m[1] === 'UNOVA_FAN_BOULDER') { if (!pics.has('unova_fan.png')) miss('picture', `${stem} ${o.local_id}`); }   // (items.js draws it)
		else if (m && !pics.has(people[o.graphics_id] || `${m[1].toLowerCase()}.png`)) miss('picture', `${stem} ${o.local_id} ${o.graphics_id}`);
	}
	for (const b of map.bg_events) if (b.type === 'hidden_item' && !itemOk(b.item)) miss('item', `${stem} hidden at ${b.x},${b.y}`);
	const used = JSON.stringify(prog);   // (one text of the source is empty, and its line is left out)
	for (const [t, s] of Object.entries(strings)) if (typeof s !== 'string' || (!s.trim() && used.includes(`"${t}"`)) || /\uFFFD|<[A-Z_]+>|@/.test(s)) miss('clean text', `${stem} ${t}`);
	if (!scriptIndex.maps?.includes?.(stem) && !JSON.stringify(scriptIndex).includes(`"${stem}"`)) miss('row in the script index', stem);
}
for (const kind of ['op', 'label', 'text', 'item', 'shop with goods', 'species', 'move', 'team', 'map', 'person', 'special', 'picture', 'clean text', 'row in the script index'])
	A(!bad[kind], `no script or map asks for ${/^(op|item)$/.test(kind) ? 'an' : 'a'} ${kind} that is not there`, bad[kind] && `${bad[kind].size}: ${[...bad[kind]].slice(0, 6).join(' ; ')}`);
const doubles = all.flatMap(f => f.map.object_events.map(o => o.local_id).filter((x, i, l) => l.indexOf(x) !== i).map(x => `${f.stem} ${x}`));
A(!doubles.length, 'nobody shares a name with someone else on the same map', doubles);
const noAfter = objs.filter(o => o.trainer_type === 'TRAINER_TYPE_NORMAL' && !all.find(f => f.stem === o.stem).prog[o.script + '.__after']);
A(!noAfter.length, 'every trainer has something to say after the battle', noAfter.map(o => o.stem + ' ' + o.local_id));

// ===== 3. every script, to its end =====
const flags = new Set();
for (const { o } of ops) for (const f of [o.flag, o.cond?.flag]) if (/^(EVENT|ENGINE)_UNOVA_/.test(f || '')) flags.add(f);
const SIDES = [[0, 1, 'up', 2], [0, -1, 'down', 1], [1, 0, 'left', 3], [-1, 0, 'right', 4]];   // dx, dy, the way you look, VAR_FACING
// a save where nothing has happened, and one where everything has
const SAVES = { fresh: [UNOVA_INIT_EVENTS, 0], finished: [[...flags], 2] };
const NO_AFTER = 6;   // someone who says yes stops saying it at some point: "hear it again?" is a question too
const trouble = new Map(), shown = { n: 0 };
const T = (m, at) => { const e = trouble.get(m) || new Set(); e.add(at); trouble.set(m, e); };
const warn = console.warn;
let here = '';
console.warn = (...a) => T('a warning: ' + a.map(String).join(' ').slice(0, 120), here);
function starts(f) {
	const { map, prog } = f, out = [];
	for (const o of [...map.object_events, ...map.bg_events]) if (Array.isArray(prog[o.script])) {
		out.push({ label: o.script, o });
		if (Array.isArray(prog[o.script + '.__after'])) out.push({ label: o.script + '.__after', o });
	}
	for (const c of map.coord_events) if (Array.isArray(prog[c.script])) out.push({ label: c.script, step: c });
	for (const b of map._boulders || []) out.push({ label: b.label });
	for (const m of JSON.stringify(prog.__map__ || {}).matchAll(/"(Un_[^"]+)"/g)) out.push({ label: m[1] });
	if (f.stem === CALLS) for (const k of labelsOf(prog)) if (/^Un_Call(ee)?_\w+$/.test(k)) out.push({ label: k });
	return out;
}
function run(f, s, yes, [set, at], lm) {
	Story.resetStory();
	Story.seedStory(set, { ...UNOVA_INIT_VARS, ...(at ? { ['VAR_SCENE_' + f.stem]: at } : {}) });
	const npcs = {};
	for (const o of f.map.object_events) npcs[o.local_id] = { tx: o.x, ty: o.y, px: 0, py: 0, facing: 'down', moving: false, hidden: false, moveFrom: null };
	const player = { tx: 5, ty: 5, px: 0, py: 0, facing: 'up', moving: false };
	let stood = false;   // somewhere the player can really be
	if (s.o && lm) for (const [dx, dy, facing, v] of SIDES) {
		const x = s.o.x + dx, y = s.o.y + dy;
		if (!walkable(lm, x, y) || f.map.object_events.some(q => q.x === x && q.y === y)) continue;
		Object.assign(player, { tx: x, ty: y, facing }); Story.setVar('VAR_FACING', v); stood = true;
		break;
	}
	if (s.step) { player.tx = s.step.x; player.ty = s.step.y; stood = true; }
	let asked = 0, done = false, pick = null, k = 0;
	const answer = () => yes && asked++ < NO_AFTER;
	const say = t => {
		shown.n++;
		if (typeof t !== 'string' || !t.trim()) T('an empty text', here);
		else if (/Un_Text_|undefined|\bnull\b|NaN|\{[A-Z_0-9]+\}|\[object/.test(t)) T('a text with a hole in it', here);
	};
	const res = v => Story.setVar('VAR_RESULT', v);
	const ctx = {
		dialog: { open: say, get blocking() { return false; } }, player, talker: s.o ? npcs[s.o.local_id] || null : null, strings: f.strings, common: shared,
		npcById: w => { const n = npcs[w] || (w === 'VAR_LAST_TALKED' ? ctx.talker : null); if (!n) T('nobody by the name of ' + w, here); return n; },
		giveItem() {}, hasItem: () => yes, money: () => (yes ? 1e6 : 0), coins: () => (yes ? 9999 : 0), partyCount: () => (yes ? 6 : 1),
		special: name => { res(/ShowMon/.test(name) ? (yes ? 'SPECIES_PIKACHU' : 0) : yes ? 1 : 0); },
		multichoice: o => { for (const l of o.options) say(l); if (!o.options.length) T('a menu without lines', here); const v = answer() ? 0 : o.ignoreB ? o.options.length - 1 : -1; pick = () => o.onPick(v); return 'wait'; },
		prompt: () => res(answer() ? 1 : 0),
		startBattle: (t, w, canLose) => res(canLose ? (yes ? 0 : 1) : 1), wildBattle: () => res(yes ? 1 : 0),
		warpCheck: () => true, openMart: (at, own) => { if (!own?.items?.length) T('an empty shop', here); },
		setObjXy: (w, x, y) => { const n = w === 'PLAYER' ? player : npcs[w]; if (n) { n.tx = x; n.ty = y; } },
		hideObj: w => { if (npcs[w]) npcs[w].hidden = true; }, showObj: w => { if (npcs[w]) npcs[w].hidden = false; },
		changeBlock() {}, giveMon() {}, giveEgg() {}, warpXy() {}, warp() {},
	};
	const scene = new Story.Cutscene();
	// only a script that opens no door of its own is held to the walls the map has
	const walls = stood && lm && !/changeblock|"warp/.test(JSON.stringify(f.prog[s.label]));
	const inWall = (n, x, y) => !n.moving && !n.hidden && (n.tx !== x || n.ty !== y) && !walkable(lm, n.tx, n.ty);
	const from = [player.tx, player.ty];
	try {
		scene.run(f.prog, s.label, ctx, () => { done = true; });
		while (!done && k++ < 20000) {
			const kind = scene.cur?.sub?.kind;
			if (kind === 'special' && pick) { const p = pick; pick = null; p(); } else if (kind === 'special' || kind === 'battle') scene.resume(); else scene.update(0.5);
			if (walls && inWall(player, ...from)) T('the player walks into a wall', `${here} at ${player.tx},${player.ty}`);
			if (walls) for (const o of f.map.object_events) if (inWall(npcs[o.local_id], o.x, o.y)) T('someone walks into a wall', `${here} ${o.local_id} at ${npcs[o.local_id].tx},${npcs[o.local_id].ty}`);
		}
		if (!done) T('never ends', `${here} (${scene.cur?.sub?.kind})`);
	} catch (e) { T('throws: ' + String(e.message).slice(0, 120), here); }
}
let runs = 0, labels = 0;
for (const f of all) {
	Object.defineProperty(f.prog, '__crystalEnd', { value: true });   // (as the game marks a Crystal map's scripts)
	Story.setScriptMap(f.stem, f.stem !== CALLS && !!f.map._crystal_tileset);
	const lm = f.map.id ? loadMap(f.map.id) : null;
	for (const s of starts(f)) {
		labels++;
		for (const [name, save] of Object.entries(SAVES)) for (const yes of [true, false]) {
			here = `${f.stem}:${s.label} (${yes ? 'yes' : 'no'}, ${name})`;
			run(f, s, yes, save, lm);
			runs++;
		}
	}
}
console.warn = warn;
A(labels > 1800 && shown.n > 3000, `${labels} scripts were started, ${runs} runs, ${shown.n} texts shown`, { labels, shown: shown.n });
for (const [m, at] of trouble) console.log(`      ${m}: ${at.size}: ${[...at].slice(0, 5).join(' ; ')}`);
A(!trouble.size, 'every one of them ends, with nothing missing, whatever you answer', [...trouble.keys()]);

// ===== 4. what the runs lean on =====
// a script that never gives in is caught: this one asks for ever
{
	const loop = { stem: 'x', map: EMPTY, strings: { t: 'x' }, prog: { Un_x: [{ op: 'msg', text: 't' }, { op: 'goto', label: 'Un_x' }] } };
	trouble.clear(); here = 'loop';
	run(loop, { label: 'Un_x' }, true, SAVES.fresh, null);
	A(trouble.has('never ends'), 'a script that goes round for ever would be seen');
}
const story = src('ow_story.js');
A(/VAR_SCENE_Unova/.test(story), 'a scene var nobody has touched counts as 0 for UNOVA (its scenes start from there)');
A(new Set(UNOVA_INIT_EVENTS).size === UNOVA_INIT_EVENTS.length && UNOVA_INIT_EVENTS.every(f => /^E(VENT|NGINE)_UNOVA_/.test(f)) && Object.keys(UNOVA_INIT_VARS).length === 7, `the start sets ${UNOVA_INIT_EVENTS.length} flags and dresses the seven whose look is a var`);
const hiddenBy = new Set(objs.map(o => o.flag)), unused = UNOVA_INIT_EVENTS.filter(f => !hiddenBy.has(f) && !flags.has(f));
A(unused.length < UNOVA_INIT_EVENTS.length / 4, 'and most of those flags hide someone or are asked about', unused);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
