// map_kit_test.mjs — tools/mapkit, the kit that lays overworld maps from plans in letters, and the map-making skill.
//
// The kit is Python with Pillow and numpy, and CI has neither. So this reads what the kit made and committed
// (tools/mapkit/examples/laid) and checks it here again, with its own small port of the walking rules:
//   - every exit opens, and every door, person, item, berry and sign is reached from every exit
//   - nothing is stood on that is solid, and no pocket is walked into that cannot be left
//   - neighbours that no real map has stay under the kit's own share
//   - each plan still agrees with its map (size, trees, things)
//   - the names of a place (<LAYOUT_ID>.spots.json) stand where the plan has them and can be reached
//   - the little region of examples/region hangs together: its joins, its doors and their ways back
//   - the sheets' tables and the learned files are well formed, the pictures there and small
//   - what the skill and the README name exists
// Where a Python with Pillow and numpy is found, the kit runs as well and must give the committed maps again, tile for tile.
// Changed a plan or a table?  python -B tools/mapkit examples  writes them anew.
//
//   node overworld/tests/map_kit_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import zlib from 'zlib';
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const KIT = path.join(ROOT, 'tools/mapkit'), EXAMPLES = path.join(KIT, 'examples'), LAID = path.join(EXAMPLES, 'laid');
const SKILL = path.join(ROOT, '.claude/skills/map-making'), TILESETS = path.join(ROOT, 'overworld/data/tilesets');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const files = (dir, end) => fs.readdirSync(dir).filter(f => f.endsWith(end)).sort();

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra ? '  ' + extra : '')); } };
const some = list => list.slice(0, 6).join('; ') + (list.length > 6 ? ' (+' + (list.length - 6) + ')' : '');

const GAME = { hoenn: 'emerald', kanto: 'firered', emerald: 'emerald', firered: 'firered', sinnoh: 'sinnoh' };
const PREFIX = { emerald: 'emerald_', firered: '', sinnoh: 'sinnoh_' };
const SPLIT = { emerald: 512, firered: 640, sinnoh: 512 };          // where the second set's numbers begin

// ---------- walking, as tools/mapkit/ground.py has it ----------
const WATER = new Set([0x10, 0x11, 0x12, 0x13, 0x14, 0x15, 0x19, 0x50, 0x51, 0x52, 0x53]);
const SHALLOW = new Set([0x16, 0x17]);                              // water only where the layout says elevation 1
const JUMP = { 0x38: [1, 0], 0x39: [-1, 0], 0x3A: [0, -1], 0x3B: [0, 1] };
const D4 = [[0, 1], [0, -1], [1, 0], [-1, 0]];
const SIDES = { up: 'up', top: 'up', north: 'up', down: 'down', bottom: 'down', south: 'down', left: 'left', west: 'left', right: 'right', east: 'right' };
const NEEDS = { cut: 'cut', smash: 'smash', boulder: 'strength' };

const fileName = set => set.replace('gTileset_', '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
	.replace(/([A-Za-z])(\d+)/g, '$1_$2').toLowerCase();
const attributes = (set, kind, game) => json(path.join(TILESETS, `${PREFIX[game]}${kind}_${fileName(set)}_metatiles.json`)).attributes;

class Ground {
	constructor(layout, map) {
		this.w = layout.width; this.h = layout.height; this.v = layout.map.flat();
		const split = SPLIT[layout.game], first = attributes(layout.primary_tileset, 'primary', layout.game), second = attributes(layout.secondary_tileset, 'secondary', layout.game);
		this.warps = (map.warp_events || []).map(e => [e.x, e.y]);
		const doors = new Set(this.warps.map(c => this.at(...c)));
		this.walk = []; this.wet = []; this.jump = []; this.strange = []; this.counter = [];
		this.v.forEach((word, i) => {
			const id = word & 0x3FF, attribute = id < split ? first[id] : second[id - split], solid = (word & 0xC00) !== 0;
			if (attribute === undefined) this.strange.push(id);
			const b = attribute & 0x1FF;
			this.counter[i] = b === 0x80;
			if (WATER.has(b) || SHALLOW.has(b) && word >> 12 === 1) this.wet[i] = !solid;
			else if (JUMP[b]) this.jump[i] = JUMP[b];
			else this.walk[i] = doors.has(i) || !solid;
		});
	}
	at(x, y) { return y * this.w + x; }
	inside(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
	steps(i, swim, shut) {
		const x = i % this.w, y = (i - x) / this.w, out = [];
		for (const [a, b] of D4) {
			if (!this.inside(x + a, y + b)) continue;
			const n = this.at(x + a, y + b), j = this.jump[n];
			if (shut.has(n)) continue;
			if (j) {
				const l = this.at(x + 2 * a, y + 2 * b);
				if (j[0] === a && j[1] === b && this.inside(x + 2 * a, y + 2 * b) && this.walk[l] && !shut.has(l)) out.push(l);
			} else if (this.walk[n] || swim && this.wet[n]) {
				const one = this.v[i] >> 12, two = this.v[n] >> 12;
				if (!(this.walk[i] && this.walk[n] && one !== two && one % 15 && two % 15)) out.push(n);
			}
		}
		return out;
	}
	// where one can stand to meet what is at x, y: on it, beside it, or on the far side of a counter
	near([x, y]) {
		const over = D4.filter(([a, b]) => this.inside(x + 2 * a, y + 2 * b) && this.counter[this.at(x + a, y + b)]).map(([a, b]) => [x + 2 * a, y + 2 * b]);
		return [[x, y], ...D4.map(([a, b]) => [x + a, y + b]), ...over].filter(c => this.inside(...c)).map(c => this.at(...c));
	}
	far(start, swim, shut) {
		const seen = new Set(start), q = [...start];
		while (q.length) for (const n of this.steps(q.pop(), swim, shut)) if (!seen.has(n)) { seen.add(n); q.push(n); }
		return seen;
	}
	canReturn(home, swim, shut) {
		const back = new Map(), seen = new Set(home), q = [...home];
		for (let i = 0; i < this.v.length; i++) if (this.walk[i] || this.wet[i]) for (const n of this.steps(i, swim, shut)) back.set(n, [...(back.get(n) || []), i]);
		while (q.length) for (const i of back.get(q.pop()) || []) if (!seen.has(i)) { seen.add(i); q.push(i); }
		return seen;
	}
}

// what stands on a map: [kind, x, y]
function things(map) {
	const kind = o => { const g = o.graphics_id; return /ITEM_BALL|POKE_BALL/.test(g) ? 'item' : /BERRY/.test(g) ? 'berry' : /CUT/.test(g) ? 'cut' : /BREAKABLE|ROCK_SMASH/.test(g) ? 'smash' : /BOULDER/.test(g) ? 'boulder' : 'person'; };
	return [...(map.object_events || []).map(o => [kind(o), o.x, o.y]), ...(map.bg_events || []).map(b => [b.type === 'hidden_item' ? 'hidden' : 'sign', b.x, b.y])];
}

// ---------- the learned files ----------
const learned = {};
for (const game of [...Object.keys(PREFIX), 'emerald_building', 'sinnoh_building']) {      // *_building: the rooms, whose first set is another one
	const d = learned[game] = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(KIT, 'learned', game + '.json.gz'))));
	d.seen = new Map(Object.entries(d.pairs).map(([k, rows]) => [k, new Map(rows.map(([a, ...rest]) => [a, new Set(rest)]))]));
	const rows = Object.values(d.pairs).flat(), whole = n => Number.isInteger(n) && n >= 0 && n < 1024;
	A(d.seen.size > 10 && rows.length > (/_building/.test(game) ? 1000 : 2000) && Object.keys(d.pairs).every(k => /^(gTileset_\w+)?\|[es]$/.test(k)) && rows.every(r => r.length > 1 && r.every(whole)), `learned/${game}: its neighbour pairs are well formed (${rows.length} rows)`);
	A(Object.entries(d.alike).length > 0 && Object.values(d.alike).flatMap(v => typeof v === 'object' ? Object.values(v) : [v]).every(whole), `learned/${game}: its list of tiles that look the same is well formed`);
}

// ---------- the sheets' tables ----------
const RULES = new Set(['name', 'solid', 'level', 'on', 'like', 'more', 'also', 'fill', 'blob', 'inner', 'thin', 'joins', 'runs on', 'against', 'rock', 'ledge', 'ends', 'corners', 'holds', 'over', 'top', 'below',
	'coast', 'pair', 'trees', 'narrow', 'mask', 'carpet', 'loose', 'rare', 'strict', 'edges', 'stands', 'mist']);
const DRAWN = ['fill', 'blob', 'rock', 'trees', 'narrow', 'mask', 'pair', 'thin', 'more', 'like', 'carpet'];
const rect = (rows, ok) => Array.isArray(rows) && rows.length > 0 && rows.every(r => Array.isArray(r) && r.length === rows[0].length && r.every(ok));
const isTile = v => Number.isInteger(v) && v >= 0 && v < 1024;
const LETTERS = {};                                                 // game|set: its letters
{
	const bad = [];
	let count = 0, stamps = 0;
	const numbers = (v, where) => { if (typeof v === 'number' && !isTile(v)) bad.push(`${where}: no tile ${v}`); else if (v && typeof v === 'object') Object.values(v).forEach(x => numbers(x, where)); };
	for (const f of files(path.join(KIT, 'sheets'), '.json')) for (const t of [].concat(json(path.join(KIT, 'sheets', f)))) {
		if (!/^gTileset_\w+$/.test(t.set) || [].concat(t.game).some(g => !(g in PREFIX))) bad.push(`${f}: set "${t.set}", game "${t.game}"`);
		for (const g of [].concat(t.game)) LETTERS[g + '|' + t.set] = new Set([...(LETTERS[g + '|' + t.set] || []), ...Object.keys(t.letters || {})]);
		for (const [c, rule] of Object.entries(t.letters || {})) {
			const where = `${f} "${c}"`; count++;
			if ([...c].length !== 1) bad.push(`${where}: a letter is one character`);
			for (const k of Object.keys(rule)) if (!RULES.has(k)) bad.push(`${where}: unknown rule "${k}"`);
			for (const [m, look] of Object.entries(rule.mist || {})) {      // big trees in other pictures: the keys of `trees` (a second picture, `second`, is as optional here as there), under a letter that is free
				if (c !== 'T' || !rule.trees || [...m].length !== 1 || m in t.letters) bad.push(`${where}: mist "${m}" is no free letter for a big tree`);
				if (Object.keys(rule.trees || {}).some(k => k !== 'second' && k !== 'other' && !(k in look)) || !rect(look.body, isTile) || look.body.length !== 2 || !Object.keys(look.crown).some(g => g in t.letters) || !rect(Object.values(look.crown), isTile)) bad.push(`${where}: mist "${m}" lacks a part of a big tree`);
			}
			if (!DRAWN.some(k => k in rule)) bad.push(`${where}: nothing says how it is drawn`);
			if (rule.blob && rule.blob.length !== 9) bad.push(`${where}: a blob has nine tiles, not ${rule.blob.length}`);
			numbers(rule, where);
		}
		for (const [name, s] of Object.entries(t.things || {})) {
			stamps++;
			const solid = s.solid || (t.primary || t.set === 'gTileset_Building') && s.ids.map(r => r.map(() => 1));      // in the rooms' table a thing without it blocks as a whole
			if (!rect(s.ids, v => v === null || v === -1 || isTile(v)) || !rect(solid, v => v === 0 || v === 1 || v === null || typeof v === 'boolean')
				|| solid.length !== s.ids.length || solid[0].length !== s.ids[0].length) bad.push(`${f} "${name}": ids and solid are two grids of one size`);
		}
	}
	A(!bad.length && count > 200 && stamps > 200, `the sheets' tables are well formed (${count} letters, ${stamps} stamps)`, some(bad));
}

// ---------- the plans, and the maps the kit made of them ----------
const KEYS = new Set([...fs.readFileSync(path.join(KIT, 'plan.py'), 'utf8').match(/\nKEYS = \{([^}]*)\}/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
const ROOMS = ['house', 'center', 'mart', 'gym', 'gate', 'hall'], KINDS = ['town', 'city', 'route', 'wild place', 'cave', ...ROOMS];
function planFaults(p) {
	const bad = Object.keys(p).filter(k => !KEYS.has(k)).map(k => `unknown word "${k}"`), game = GAME[(p.sheet || [])[0]];
	if (!KINDS.includes(p.kind)) bad.push(`kind "${p.kind}"`);
	const rows = p.plan || [];
	if (!rows.length || rows.some(r => r.length !== rows[0].length)) return [...bad, 'its rows are not one length'];
	const known = new Set([' ', ...(LETTERS[`${game}|gTileset_${(p.sheet || [])[2] || 'General'}`] || []), ...(LETTERS[game + '|gTileset_' + (p.sheet || [])[1]] || []), ...'0123456789']);
	const strange = [...new Set(rows.join(''))].filter(c => !known.has(c));
	if (strange.length) bad.push(`letters its sheet does not have: ${strange.join(' ')}`);
	if (p.trees && p.trees.length !== rows.length / 2) bad.push(`${p.trees.length} rows of trees for ${rows.length} rows`);
	if (p.exits) for (const e of p.exits) if (!SIDES[e.side] || !(e.from <= e.to) || e.from < 0 || e.to >= (/up|down/.test(SIDES[e.side]) ? rows[0].length : rows.length)) bad.push(`exit ${JSON.stringify(e)}`);
	for (const k of ['people', 'trainers', 'items', 'hidden', 'signs', 'berries', 'blocks']) for (const o of p[k] || []) if (!(o.x >= 0 && o.y >= 0 && o.x < rows[0].length && o.y < rows.length)) bad.push(`${k} off the map at ${o.x},${o.y}`);
	return bad;
}
for (const f of files(path.join(EXAMPLES, 'first'), '.json')) { const bad = planFaults(json(path.join(EXAMPLES, 'first', f))); A(!bad.length, `first/${f}: the plan is well formed`, some(bad)); }

// tiles that stand beside each other on no real map, as a share of all neighbours: the kit's own limits (ODD_PAIRS, ODD_ELSEWHERE, ODD_IN_A_ROOM)
const ODD = { town: 0.35, city: 0.35 }, ODD_ELSEWHERE = 0.15, ODD_IN_A_ROOM = 0.35;
function oddShare(L) {
	const { alike, seen } = learned[L.game + (L.primary_tileset === 'gTileset_General' ? '' : '_building')], split = SPLIT[L.game], like = i => alike[i] ?? i, id = (x, y) => like(L.map[y][x] & 0x3FF);
	let odd = 0;
	for (let y = 0; y < L.height; y++) for (let x = 0; x < L.width; x++) for (const [way, a, b] of [['e', 1, 0], ['s', 0, 1]]) {
		if (x + a >= L.width || y + b >= L.height) continue;
		const one = id(x, y), two = id(x + a, y + b), rows = seen.get(`${Math.max(one, two) >= split ? L.secondary_tileset : ''}|${way}`);
		if (!rows || !rows.has(one) || !rows.get(one).has(two)) odd++;
	}
	return odd / (2 * L.width * L.height - L.width - L.height);
}

const examples = files(EXAMPLES, '.json').map(f => f.slice(0, -5)), layoutsIn = dir => files(dir, '.json').filter(f => !f.endsWith('.spots.json'));
A(examples.length >= 12 && ROOMS.every(k => examples.some(n => json(path.join(EXAMPLES, n + '.json')).kind === k)), `there is an example of every kind of room (${ROOMS.join(', ')})`);
A(layoutsIn(path.join(LAID, 'layouts')).length === examples.length && files(path.join(LAID, 'maps'), '.json').length === examples.length, `every example has its laid map, and none is left over (${examples.length})`);
const at = (x, y) => `${x},${y}`;
const constantOf = name => name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();

// the names of a place, held against its plan and its map: what is wrong with them
const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }, COMPASS = { up: 'north', down: 'south', left: 'west', right: 'east' };
function spotFaults(p, L, g, spots, far) {
	const bad = [], all = [...Object.keys(spots.spots), ...Object.keys(spots.doors), ...Object.keys(spots.areas), ...Object.keys(spots.edges)];
	const on = ([x, y]) => g.inside(x, y) && far.has(g.at(x, y)), met = c => g.inside(...c) && g.near(c).some(i => far.has(i));
	if (spots.layout !== L.id) bad.push(`it is of ${spots.layout}`);
	if (new Set(all).size !== all.length || all.some(n => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(n))) bad.push('a name twice, or not in small letters');
	const wanted = [...(p.stamps || []), ...(p.warps || []), ...(p.signs || [])].map(o => o.name).filter(Boolean).concat(Object.keys(p.marks || {}), Object.keys(p.areas || {}));
	bad.push(...wanted.filter(n => !all.includes(n)).map(n => `"${n}" of the plan is not in it`));
	for (const [n, c] of Object.entries(spots.spots)) if (!met(c)) bad.push(`"${n}" at ${c} is out of reach`);
	for (const [n, d] of Object.entries(spots.doors)) for (const [x, y] of d.at) {
		const [a, b] = WAYS[d.from] || [9, 9];
		if (!g.warps.some(c => c[0] === x && c[1] === y)) bad.push(`the door "${n}" has no warp at ${x},${y}`);
		else if (!on([x - a, y - b])) bad.push(`nobody can walk ${d.from} into the door "${n}"`);
	}
	for (const [n, [x0, y0, x1, y1]] of Object.entries(spots.areas)) if (!(x0 <= x1 && y0 <= y1 && g.inside(x0, y0) && g.inside(x1, y1))) bad.push(`the area "${n}"`);
	if ((p.exits || []).some(e => !Object.values(spots.edges).some(o => o.from === e.from && o.to === e.to)) || Object.keys(spots.edges).some(k => !Object.values(COMPASS).includes(k.split('-')[0]))) bad.push('the edges are not the exits');
	return bad;
}
for (const name of examples) {
	const p = json(path.join(EXAMPLES, name + '.json')), faults = planFaults(p);
	A(!faults.length && p.name === name, `${name}: the plan is well formed`, some(faults));
	if (faults.length) continue;
	const constant = constantOf(name);
	const L = json(path.join(LAID, 'layouts', `LAYOUT_${constant}.json`)), M = json(path.join(LAID, 'maps', `${name}_map.json`));
	const w = p.plan[0].length, h = p.plan.length;
	const whole = L.width === w && L.height === h && L.map.length === h && L.map.every(r => r.length === w && r.every(v => Number.isInteger(v) && v >= 0 && v < 65536))
		&& L.id === `LAYOUT_${constant}` && M.layout === L.id && L.game === GAME[p.sheet[0]] && L.secondary_tileset === 'gTileset_' + p.sheet[1]
		&& L.primary_tileset === 'gTileset_' + (p.sheet[2] || 'General');
	A(whole, `${name}: the map has the size and the tilesets of its plan (${w}x${h})`);
	if (!whole) continue;
	const g = new Ground(L, M), all = things(M), of = (...kinds) => all.filter(t => kinds.includes(t[0]));
	A(!g.strange.length, `${name}: every tile is in its tilesets`, some(g.strange));

	const trees = [];
	(p.plan || []).forEach((r, y) => [...r].forEach((c, x) => { if (c === 'T' && !(L.map[y][x] & 0xC00)) trees.push(at(x, y)); }));
	A(!trees.length, `${name}: its trees are solid`, some(trees));
	const want = { person: (p.people || []).length + (p.trainers || []).length, item: (p.items || []).length, berry: (p.berries || []).length, sign: (p.signs || []).length, hidden: (p.hidden || []).length };
	const other = Object.entries(want).filter(([k, n]) => of(k).length !== n).map(([k, n]) => `${k}: ${of(k).length} on the map, ${n} in the plan`);
	A(!other.length, `${name}: the people, items and signs of its plan are on the map`, some(other));

	const moves = new Set(p.moves || []), swim = moves.has('surf');
	const shut = new Set(all.filter(([k]) => ['person', 'item', 'berry'].includes(k) || NEEDS[k] && !moves.has(NEEDS[k])).map(([, x, y]) => g.at(x, y)));
	const edge = (side, i) => side === 'left' ? [0, i] : side === 'right' ? [w - 1, i] : side === 'up' ? [i, 0] : [i, h - 1];
	const ends = (p.exits || []).map(e => { const side = SIDES[e.side]; return { name: `the exit ${side}`, cells: Array.from({ length: e.to - e.from + 1 }, (_, k) => edge(side, e.from + k)) }; });
	const closed = ends.flatMap(e => e.cells.filter(([x, y]) => !g.walk[g.at(x, y)] && !g.wet[g.at(x, y)]).map(([x, y]) => `${e.name} at ${at(x, y)}`));
	const starts = (ends.length ? ends : g.warps.map(c => ({ name: `the way in at ${at(...c)}`, cells: [c] })))
		.map(s => ({ name: s.name, cells: s.cells.map(([x, y]) => g.at(x, y)).filter(i => g.walk[i] || g.wet[i]) }));
	A(starts.length > 0 && !closed.length && starts.every(s => s.cells.length), `${name}: every tile of its ${ends.length} exits is open`, some(closed));

	const lost = [];
	for (const s of starts) {
		const far = g.far(s.cells, swim, shut);
		for (const c of g.warps) if (!far.has(g.at(...c))) lost.push(`the door at ${at(...c)} from ${s.name}`);
		for (const [k, x, y] of of('person', 'item', 'berry', 'sign', 'hidden')) if (!g.near([x, y]).some(i => far.has(i))) lost.push(`${k} at ${at(x, y)} from ${s.name}`);
		for (const o of starts) if (!o.cells.some(i => far.has(i))) lost.push(`${o.name} from ${s.name}`);
	}
	A(!lost.length, `${name}: from every way in one reaches every other, ${g.warps.length} doors and ${of('person', 'item', 'berry', 'sign', 'hidden').length} people, items and signs`, some(lost));
	const inWall = of('person', 'item', 'berry', ...Object.keys(NEEDS)).filter(([, x, y]) => !g.walk[g.at(x, y)] && !g.wet[g.at(x, y)]).map(([k, x, y]) => `${k} at ${at(x, y)}`);
	A(!inWall.length, `${name}: nobody and nothing stands in a wall`, some(inWall));
	const home = [...starts.flatMap(s => s.cells), ...g.warps.map(c => g.at(...c))], back = g.canReturn(home, swim, shut);
	const pocket = [...g.far(home, swim, shut)].filter(i => !back.has(i)).map(i => at(i % w, Math.floor(i / w)));
	A(!pocket.length, `${name}: there is no pocket to be shut in`, some(pocket));

	const names = path.join(LAID, 'layouts', `LAYOUT_${constant}.spots.json`);
	if (fs.existsSync(names)) { const bad = spotFaults(p, L, g, json(names), g.far(home, swim, shut)); A(!bad.length, `${name}: the names of its spots, doors and areas are where the plan has them, and can be reached`, some(bad)); }
	else A(!p.marks && !p.areas && ![...(p.stamps || []), ...(p.warps || []), ...(p.signs || [])].some(o => o.name), `${name}: it names nothing, and so has no file of names`);

	const share = oddShare(L), most = ODD[p.kind] || (ROOMS.includes(p.kind) ? ODD_IN_A_ROOM : ODD_ELSEWHERE);
	A(share <= most, `${name}: ${(share * 100).toFixed(1)}% of its neighbours are on no real map (at most ${Math.round(most * 100)}%)`);
	const png = path.join(EXAMPLES, name + '.png');
	A(fs.existsSync(png) && fs.statSync(png).size < 150 * 1024, `${name}: its picture is there and under 150 KB`);
}

// ---------- the little region: examples/region ----------
const REGION = path.join(EXAMPLES, 'region'), WORLD = path.join(REGION, 'ground');
{
	const atlas = json(path.join(WORLD, 'atlas.json')), byId = new Map(atlas.maps.map(m => [m.id, m])), bad = [], laid = path.join(WORLD, 'layouts');
	const plans = new Map(files(path.join(WORLD, 'plans'), '.json').map(f => json(path.join(WORLD, 'plans', f))).map(p => [p.name, p]));
	const planOf = m => plans.get(m.name) || [...plans.values()].find(p => constantOf(p.name).replace(/_/g, '') === m.layout.slice(7).replace(/_/g, ''));
	for (const m of atlas.maps) {
		const p = planOf(m), L = json(path.join(laid, m.layout + '.json')), spots = json(path.join(laid, m.layout + '.spots.json'));
		if (!p) { bad.push(`${m.name} has no plan`); continue; }
		bad.push(...planFaults(p).map(e => `${m.name}: ${e}`));
		if (L.width !== m.size[0] || L.height !== m.size[1]) bad.push(`${m.name} is ${L.width}x${L.height}`);
		const g = new Ground(L, { warp_events: Object.values(spots.doors).flatMap(d => d.at).map(([x, y]) => ({ x, y })) });
		bad.push(...spotFaults(p, L, g, spots, g.far(g.warps.length ? g.warps.map(c => g.at(...c)) : [g.at(p.exits[0].from, p.exits[0].side === 'up' ? 0 : L.height - 1)], false, new Set())).map(e => `${m.name}: ${e}`));
		if (Object.keys(spots.doors).sort().join() !== m.doors.map(d => d.door).sort().join()) bad.push(`${m.name}: the doors of the atlas and of the map`);
		for (const d of m.doors) if (!byId.get(d.map)?.doors.some(o => o.door === d.to && o.map === m.id && o.to === d.door)) bad.push(`${m.name}: "${d.door}" has no way back`);
		for (const j of m.joins) if (!byId.get(j.map)?.joins.some(o => o.map === m.id && o.offset === -j.offset && o.from === j.from - j.offset && o.to === j.to - j.offset)) bad.push(`${m.name}: the join ${j.side} has no way back`);
	}
	A(byId.size === 4 && plans.size === 3 && !bad.length, 'examples/region: every place has its plan, its map, its names, and a way back from each join and door; two houses share one room', some(bad));
}

// ---------- maps made with the kit are never learned from ----------
{
	const made = ((fs.readFileSync(path.join(KIT, 'gamedata.py'), 'utf8').match(/^MADE = \(([^)]*)\)/m) || [])[1] || '').split(',').map(s => s.trim().slice(1, -1)).filter(Boolean);
	const taken = files(path.join(LAID, 'maps'), '_map.json').filter(f => !made.some(m => f.startsWith(m)));
	A(made.length > 5 && !taken.length, "the examples' names are among those the kit does not take for the original games' maps (MADE in gamedata.py)", some(taken));
	const without = ['learn.py', 'tables.py'].filter(f => !/startswith\((?:gamedata|G)\.MADE\)/.test(fs.readFileSync(path.join(KIT, f), 'utf8')));
	A(!without.length, 'and both places that gather real maps leave those out', some(without));
}

// ---------- the skill and the README ----------
{
	const skill = fs.readFileSync(path.join(SKILL, 'SKILL.md'), 'utf8'), readme = fs.readFileSync(path.join(KIT, 'README.md'), 'utf8'), reference = fs.readFileSync(path.join(SKILL, 'reference.md'), 'utf8');
	const front = skill.match(/^---\r?\n([\s\S]*?)\r?\n---/);
	A(front && /^name: map-making\r?$/m.test(front[1]) && /^description: \S.{80,}/m.test(front[1]), 'the skill has its name and a description');
	const commands = new Set([...fs.readFileSync(path.join(KIT, '__main__.py'), 'utf8').matchAll(/= command\('(\w+)'/g)].map(m => m[1]));
	const named = [...(skill + readme).matchAll(/python -B tools\/mapkit ([a-z]\w*)/g)].map(m => m[1]), gone = named.filter(c => !commands.has(c));
	A(commands.size > 5 && named.length > 5 && !gone.length, `the commands that the skill and the README give exist (${[...new Set(named)].join(', ')})`, some(gone));
	const missing = [];
	for (const [text, base] of [[skill, SKILL], [readme, KIT], [reference, SKILL]]) for (const [, f] of text.replace(/[\w./-]*<\w+>[\w./-]*/g, '').matchAll(/((?:[\w.-]+\/)+[\w.-]+\.(?:png|json|md|mjs|py))\b/g))
		if (!/^out\/|^layouts\/|^maps\//.test(f) && !/^(www\.|[\w-]+\.(com|org|net|io)\/)/.test(f) && !fs.existsSync(path.join(ROOT, f)) && !fs.existsSync(path.join(base, f))) missing.push(f);
	A(!missing.length, 'the files that they name exist', some(missing));
	const big = files(path.join(SKILL, 'examples'), '.png').filter(f => fs.statSync(path.join(SKILL, 'examples', f)).size >= 150 * 1024);
	A(!big.length, "the skill's pictures are under 150 KB each", some(big));
	const own = [skill, readme, reference].filter(t => /\b[A-Z]:[\\/]|\/Users\/|\/home\/|[Ss]cratchpad/.test(t));
	A(!own.length, 'none of it holds a path of somebody\'s own computer');
}

// ---------- the kit itself, where it can run ----------
{
	const python = ['python', 'python3'].find(c => spawnSync(c, ['-B', '-c', 'import PIL, numpy']).status === 0);
	if (!python) console.log('(no Python with Pillow and numpy here: the kit was not run, only what it made was checked)');
	else {
		for (const seed of ['1', '3']) {                            // two orders of Python's sets: the maps must not depend on them
			const out = fs.mkdtempSync(path.join(os.tmpdir(), 'mapkit-'));
			try {
				const run = spawnSync(python, ['-B', KIT, 'examples', '--out', out, '--no-pictures'], { encoding: 'utf8', cwd: ROOT, env: { ...process.env, PYTHONHASHSEED: seed } });
				A(run.status === 0, `the kit lays its examples without a fail (seed ${seed})`, some(((run.stderr || '') + (run.stdout || '')).trim().split('\n').slice(-4)));
				const differ = ['layouts', 'maps'].flatMap(d => files(path.join(LAID, d), '.json').filter(f => {
					const now = path.join(out, 'laid', d, f);
					return !fs.existsSync(now) || JSON.stringify(json(now)) !== JSON.stringify(json(path.join(LAID, d, f)));
				}));
				A(!differ.length, `and gives the committed maps again, tile for tile (seed ${seed}; else: python -B tools/mapkit examples)`, some(differ));
			} finally { fs.rmSync(out, { recursive: true, force: true }); }
		}
		kitAtWork(python);
	}
}

// what the kit says of plans and regions that are wrong, and of those that are right
function kitAtWork(python) {
	const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'mapkit-')), env = { ...process.env, PYTHONHASHSEED: '2' };
	const kit = (args, more = {}) => { const o = spawnSync(python, ['-B', KIT, ...args], { encoding: 'utf8', cwd: ROOT, env: { ...env, ...more } }); return { status: o.status, text: (o.stdout || '') + (o.stderr || '') }; };
	const save = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(d)); return f; };
	let n = 0;
	const lay = (plan, args = [], more) => {
		const out = path.join(tmp, 'lay' + ++n), o = kit(['lay', save(path.join(out, 'plan.json'), { name: 'PracticeTrial', kind: 'route', sheet: ['hoenn', 'Petalburg'], ...plan }), out, '--alone', ...args], more);
		const f = path.join(out, 'layouts/LAYOUT_PRACTICE_TRIAL.json');
		return { ...o, out, map: fs.existsSync(f) && json(f).map.map(r => r.map(v => v & 0x3FF)), words: fs.existsSync(f) && json(f).map, spots: fs.existsSync(f.replace('.json', '.spots.json')) && json(f.replace('.json', '.spots.json')) };
	};
	const rows = (w, h, c = '.') => Array.from({ length: h }, () => c.repeat(w)), put = (list, x, y, s) => { list[y] = list[y].slice(0, x) + s + list[y].slice(x + s.length); return list; };
	try {
		// (1) a folder laid over the data
		const over = path.join(tmp, 'over'), sets = path.join(TILESETS, 'emerald_secondary_petalburg_metatiles.json'), own = json(sets);
		own.metatiles[8] = own.metatiles[0];                          // the overlay's own tile 520
		save(path.join(over, 'tilesets/emerald_secondary_petalburg_metatiles.json'), own);
		save(path.join(over, 'maps/PracticeFar_map.json'), { id: 'MAP_PRACTICE_FAR', name: 'PracticeFar' });
		save(path.join(tmp, 'under/maps/PracticeFar_map.json'), { id: 'MAP_PRACTICE_FAR', name: 'the one beneath' });
		const ask = 'import sys, json; sys.path.insert(0, sys.argv[1]); import gamedata as g; g.overlay(sys.argv[2:]); print(json.dumps([g.find("maps/PracticeFar_map.json"), g.find("tilesets/emerald_secondary_petalburg_metatiles.json"), g.find("map_index.json"), g.read("maps/PracticeFar_map.json")["name"], g.find("no/such.json")]))';
		const o = spawnSync(python, ['-B', '-c', ask, KIT, over], { encoding: 'utf8', cwd: ROOT, env: { ...env, MAPKIT_OVERLAY: path.join(tmp, 'under') } }), said = o.status === 0 ? JSON.parse(o.stdout) : [];
		A(said[3] === 'PracticeFar' && [0, 1].every(i => said[i]?.startsWith(over)) && said[2]?.includes('data') && said[4] === null, 'an overlay is looked at before the data, --overlay before MAPKIT_OVERLAY, and what it lacks comes from the data', (o.stderr || '').slice(-300) + said);
		A(/there is no folder/.test(kit(['letters', 'emerald', 'Petalburg', '--overlay', path.join(tmp, 'none')]).text), 'an overlay that is not there is said, not passed over');

		// (2) the names of a place, and what is wrong with them
		const town = { kind: 'town', plan: rows(24, 16), exits: [{ side: 'down', from: 8, to: 12 }], stamps: [{ what: 'house', door: [7, 7], name: 'home-door' }], signs: [{ x: 14, y: 8, board: 'sign', name: 'town-sign' }],
			warps: [{ x: 20, y: 10, name: 'hole', from: 'up' }], marks: { well: [12, 10] }, areas: { green: [3, 9, 6, 11] } };
		const good = lay(town);
		A(JSON.stringify(good.spots) === JSON.stringify({ layout: 'LAYOUT_PRACTICE_TRIAL', spots: { well: [12, 10], 'town-sign': [14, 8] }, doors: { 'home-door': { at: [[7, 7]], from: 'up' }, hole: { at: [[20, 10]], from: 'up' } }, areas: { green: [3, 9, 6, 11] }, edges: { south: { from: 8, to: 12 } } }) && !/FAIL: [1-9]/.test(good.text),
			'laying writes the names of a plan: spots, doors with the way in, areas, edges', JSON.stringify(good.spots) + good.text.slice(0, 400));
		const wrong = lay({ ...town, marks: { Well: [12, 10], roof: [7, 5], far: [40, 2], hole: [3, 12] }, areas: { green: [3, 9, 60, 11] } }).text;
		A(['the name "Well"', 'in front of the spot "roof"', 'the spot "far" at 40,2 is not on the map', 'the name "hole" is given twice', 'the area "green"'].every(s => wrong.includes(s)), 'and says which names are wrong: how they are written, given twice, off the map, out of reach', wrong.slice(0, 900));

		// (3) stamps of the plan's own
		save(path.join(tmp, 'shared.json'), { 'low stone': { ids: [[224]], solid: [[1]] } });
		const stones = lay({ plan: rows(20, 12), exits: [{ side: 'left', from: 4, to: 7 }], things_from: ['../shared.json'], things: { arch: { ids: [[224, null, 224]], solid: [[1, 0, 1]] } }, stamps: [{ what: 'arch', x: 8, y: 3 }, { what: 'low stone', x: 14, y: 6 }] });
		A(stones.map && stones.map[3][8] === 224 && stones.map[3][9] === 1 && stones.map[3][10] === 224 && stones.map[6][14] === 224 && (stones.words[3][8] & 0xC00) && !(stones.words[3][9] & 0xC00), 'a plan brings its own stamps, and those of a file it names', stones.text.slice(0, 400));
		A(/the thing "arch".*no tile 4000/.test(lay({ plan: rows(20, 12), things: { arch: { ids: [[4000]] } } }).text), 'a stamp with a tile that its sheet does not have is refused');

		// (6) boulders by their ground, crowns over fences and signs, what the pictures show
		const ground = put(put(put(put(rows(20, 14), 3, 6, 'sssss'), 3, 7, 'ssoss'), 3, 8, 'sssss'), 14, 7, 'o');
		for (let y = 0; y < 5; y++) put(ground, 0, y, (y ? 'C'.repeat(2) + 'm'.repeat(16) + 'C'.repeat(2) : 'C'.repeat(20)).slice(0, 20));
		put(ground, 0, 4, 'C'.repeat(20)); put(ground, 9, 2, 'o');
		const rocky = { plan: ground, height: ground.map((r, y) => (y < 5 ? '1' : '.').repeat(20)) };
		for (const [sheet, ids] of [[['hoenn', 'Petalburg'], [225, 226, 224]], [['kanto', 'PalletTown'], [167, 175, 159]]]) {
			const b = lay({ ...rocky, sheet });
			A(b.map && [b.map[2][9], b.map[7][5], b.map[7][14]].join() === ids.join() && [[9, 2], [5, 7], [14, 7]].every(([x, y]) => b.words[y][x] & 0xC00), `${sheet[0]}: the letter o is the boulder of the ground it stands on (rock, sand, lawn)`, b.map ? [b.map[2][9], b.map[7][5], b.map[7][14]].join() : b.text.slice(0, 300));
		}
		const wood = put(put(put(rows(20, 12), 4, 5, '======'), 4, 6, 'TTTTTT'), 4, 7, 'TTTTTT');
		const covered = lay({ plan: put(put(wood, 14, 6, 'TT'), 14, 7, 'TT'), exits: [{ side: 'left', from: 9, to: 11 }], signs: [{ x: 14, y: 5, board: 'sign' }] }).text;
		A(/a fence with a tree right below it/.test(covered) && /a sign with a tree right below it/.test(covered), 'a treetop over a fence and over a sign is said', covered.slice(0, 700));
		const sprites = 'import sys; sys.path.insert(0, sys.argv[1]); import picture as p; from PIL import Image\n'
			+ 'for kind in ("cut", "boulder", "smash", "berry"):\n im = p.dots(Image.new("RGB", (48, 48), "white"), {kind: [(1, 1)]})\n print(kind, len(im.crop((17, 17, 31, 31)).getcolors(999)))';
		const seen = spawnSync(python, ['-B', '-c', sprites, KIT], { encoding: 'utf8', cwd: ROOT, env }), colours = (seen.stdout || '').trim().split(/\r?\n/).map(l => +l.split(' ')[1]);
		A(colours.length === 4 && colours.every(c => c >= 5), `the pictures show CUT trees, boulders, rocks and berry trees as they look (${colours.join(', ')} colours)`, (seen.stderr || '').slice(-300));

		// who comes in at a cave's way out stands on the floor before the light, and walks out down (once: in the wall itself)
		const cave = put(rows(20, 14, 'C'), 5, 4, '.........').map((r, y) => y > 4 && y < 9 ? r.slice(0, 5) + '.........' + r.slice(14) : r);
		for (const what of ['way out', 'way out pale']) {
			const out = lay({ sheet: ['hoenn', 'Cave'], kind: 'cave', plan: cave, stamps: [{ what, door: [8, 8], warp: 'MAP_ROUTE101' }] }), w = out.map && json(path.join(out.out, 'maps/PracticeTrial_map.json')).warp_events[0];
			A(w?.x === 8 && w.y === 8 && !(out.words[8][8] >> 10 & 3) && (out.words[9][8] >> 10 & 3) && !/arrives in the wall/.test(out.text), `a cave's "${what}" is left by walking down from its floor`, out.text.slice(0, 600));
		}

		// a gate house is left west and east as well, a loft by its stairs down; and a floor's name gives the id that the atlas has
		const gate = ['XWWWWWWWWWWWX', 'XWWWWWWWWWWWX', ...Array(6).fill('X...........X')], loft = ['WWWWWWWWW', 'WWWWWWWWW', ...Array(6).fill('.........')];
		const sides = lay({ sheet: ['sinnoh', 'Pasos', 'Building'], kind: 'gate', plan: gate, stamps: [{ what: 'mat to the west', x: 0, y: 4, name: 'west' }, { what: 'mat to the east', x: 11, y: 4, name: 'east' }] });
		const mats = sides.map && json(path.join(sides.out, 'layouts/LAYOUT_PRACTICE_TRIAL.spots.json')).doors;
		A(mats?.west?.at.join() === '1,5' && mats.west.from === 'left' && mats.east?.at.join() === '11,5' && mats.east.from === 'right', 'a gate house has a door to the west and one to the east', JSON.stringify(mats) + sides.text.slice(0, 500));
		const upstairs = lay({ sheet: ['hoenn', 'GenericBuilding', 'Building'], kind: 'house', plan: loft, stamps: [{ what: 'stairs down', x: 6, y: 0, name: 'stairs' }] });
		A(upstairs.map && json(path.join(upstairs.out, 'layouts/LAYOUT_PRACTICE_TRIAL.spots.json')).doors.stairs?.at.join() === '7,1', 'an upper room has stairs that go down', upstairs.text.slice(0, 500));
		const called = spawnSync(python, ['-B', '-c', 'import sys; sys.path.insert(0, sys.argv[1]); import plan; print(*map(plan.constant, sys.argv[2:]))', KIT, 'GraniteCave_1F', 'KalosFrostCavern_1FRoom2', 'KalosRoute3'], { encoding: 'utf8', cwd: ROOT, env });
		A(called.stdout?.trim() === 'GRANITE_CAVE_1F KALOS_FROST_CAVERN_1F_ROOM2 KALOS_ROUTE3', 'the floor in a name stays whole in its id', called.stdout + called.stderr);

		// (7) what makes a drawn town look like a diagram is said, and not where it is done well
		const tells = (words, bad, good, what) => A(words.test(bad) && !words.test(good), what, bad.slice(0, 500) + '\n' + good.slice(0, 500));
		const hedges = (...lines) => lay({ sheet: ['kanto', 'PalletTown'], kind: 'town', plan: lines.reduce((p, [x, y, s]) => put(p, x, y, s), rows(24, 14)) }).text;
		tells(/a hedge two thick is a slab/, hedges([4, 5, 'hhhh'], [4, 6, 'hhhh']), hedges([4, 5, 'hhhh']), 'a hedge two thick is a slab');
		tells(/a hedge of 9 tiles in one line/, hedges([4, 5, 'hhhhhhhhh']), hedges([4, 5, 'hhhhh'], [10, 5, 'hhhhh']), 'a hedge longer than six wants a gap');
		const things = { 'post on paving': { ids: [[27]] }, 'bar on paving': { ids: Array(7).fill([27]) } };
		const paved = (what, x, y) => lay({ sheet: ['hoenn', 'Rustboro'], kind: 'city', things, exits: [{ side: 'left', from: 5, to: 8 }], plan: Array.from({ length: 14 }, (_, i) => i > 3 && i < 11 ? '....' + '#'.repeat(16) + '....' : '.'.repeat(24)), stamps: [{ what, x, y }] }).text;
		tells(/the "post on paving" cuts the kerb/, paved('post on paving', 10, 4), paved('post on paving', 10, 6), 'a post stands one tile inside the kerb');
		tells(/the street is cut in two/, paved('bar on paving', 12, 4), paved('post on paving', 12, 6), 'a thing does not cut a street in two');
		const steps = plan => lay({ sheet: ['hoenn', 'Lavaridge'], plan: put(put(rows(20, 12), 0, 6, plan), 0, 7, plan) }).text;
		tells(/steps with open ground on both sides look like a mat/, steps('........KKKK........'), steps('TTTTTTTTKKKKTTTTTTTT'), 'steps stand in a wall, not on the lawn');
		const onTree = what => lay({ plan: put(put(rows(20, 12), 0, 4, 'T'.repeat(20)), 0, 5, 'T'.repeat(20)), things: { post: { ids: [[27], [27]] }, bush: { ids: [[27]], on: 1 }, log: { ids: [[27, 27], [27, 27]] } }, stamps: [{ what, x: 8, y: 4 }] }).text;
		for (const what of ['post', 'bush']) tells(/stands on a part of a tree/, onTree(what), onTree('log'), `half a tree is left behind a ${what}`);
		const pair = x => lay({ plan: rows(20, 12), things: { hut: { ids: [[27, 27], [27, 27]] }, pot: { ids: [[28]] } }, stamps: [{ what: 'hut', x: 8, y: 4 }, { what: 'pot', x, y: 5 }] }).text;
		tells(/9,5 +the "pot" covers a part of the "hut"/, pair(9), pair(10), 'one thing set on another');
		const store = n => lay({ sheet: ['hoenn', 'GenericBuilding', 'Building'], kind: 'house', plan: ['WWWWWWWWWWWWW', 'WWWWWWWWWWWWW', ...Array(7).fill('.............')], stamps: Array.from({ length: n }, (_, i) => ({ what: 'plant', x: 1 + 2 * i, y: 3 })) }).text;
		tells(/the "plant" stands here 5 times/, store(5), store(3), 'a room with five of one thing is a store room');
		const plain = { plan: rows(30, 24), exits: [{ side: 'left', from: 9, to: 11 }, { side: 'right', from: 9, to: 11 }] }, reasons = [{ what: 'empty rectangle', why: 'a field to play in' }];
		tells(/STYLE[^]*empty rectangle/, lay(plain).text, lay({ ...plain, reasons }).text, 'a reason may name a line of the style');
		const pond = lay({ plan: put(put(put(rows(20, 12), 5, 4, 'ppppppp'), 5, 5, 'ppppppp'), 5, 6, 'pppppp') });
		A(pond.map?.every((r, y) => r.every((v, x) => v !== 2 || (y > 4 && y < 8 && x > 4 && x < 12))), 'the strip of bank lies only right below water', JSON.stringify(pond.map));
		A(['GenericBuilding', 'Lavaridge'].every(set => kit(['stamps', 'emerald', set, '--out', path.join(tmp, 'things.png')]).status === 0), 'the picture of the things of a sheet, rooms and towns');

		// (5) a region
		const region = (change = () => {}, args = []) => {
			const home = path.join(tmp, 'region' + ++n), plans = path.join(home, 'ground/plans');
			fs.cpSync(WORLD, path.join(home, 'ground'), { recursive: true });
			fs.rmSync(path.join(home, 'ground/layouts'), { recursive: true });
			const atlas = json(path.join(home, 'ground/atlas.json')), p = Object.fromEntries(files(plans, '.json').map(f => [f.slice(8, -5), json(path.join(plans, f))])), m = Object.fromEntries(atlas.maps.map(o => [o.name.slice(8), o]));
			change({ atlas, plans: p, maps: m });
			save(path.join(home, 'ground/atlas.json'), atlas);
			for (const f of files(plans, '.json')) if (p[f.slice(8, -5)]) save(path.join(plans, f), p[f.slice(8, -5)]); else fs.rmSync(path.join(plans, f));
			return { ...kit(['region', home, ...args]), home };
		};
		const whole = region(undefined, ['--out', path.join(tmp, 'pictures')]), made = path.join(whole.home, 'ground/layouts');
		A(whole.status === 0 && /FAIL: 0/.test(whole.text), 'region: the little region is whole', whole.text.slice(0, 900));
		A(fs.existsSync(made) && files(made, '.json').join() === files(path.join(WORLD, 'layouts'), '.json').join() && files(made, '.json').every(f => JSON.stringify(json(path.join(made, f))) === JSON.stringify(json(path.join(WORLD, 'layouts', f)))), 'region: it gives the committed layouts and names again (else: python -B tools/mapkit region tools/mapkit/examples/region)');
		A(['region.png', 'seams/PracticeVale_up_PracticeDale.png'].every(f => fs.existsSync(path.join(tmp, 'pictures', f))), 'region: a picture of the whole, and one across each join');
		const walked = path.join(tmp, 'walked'), linked = kit(['region', whole.home, '--dry', '--maps', walked]), names = linked.status === 0 ? json(path.join(walked, 'map_index.json')) : {};
		const laid = Object.fromEntries(Object.entries(names).map(([id, f]) => [id, json(path.join(walked, 'maps', f + '_map.json'))])), ways = Object.values(laid).flatMap(m => m.warp_events.map(w => [m, w]));
		A(Object.keys(laid).length === 4 && Object.values(laid).every(m => fs.existsSync(path.join(walked, 'layouts', m.layout + '.json'))) && ways.length && ways.every(([m, w]) => laid[w.dest_map]?.warp_events[+w.dest_warp_id]?.dest_map === m.id)
			&& laid.MAP_PRACTICE_VALE.connections?.[0]?.map === 'MAP_PRACTICE_DALE', 'region: --maps writes the maps as the game reads them, every door and join linked both ways', linked.text.slice(0, 600));
		A(kit(['region', whole.home, '--dry', '--maps', path.join(ROOT, 'overworld/data/try')]).status !== 0 && !fs.existsSync(path.join(ROOT, 'overworld/data/try')), "region: --maps does not write into the game's own data");
		const named = path.join(tmp, 'named'), half = region(({ plans }) => { plans.Dale.exits[0].map = 'MAP_PRACTICE_VALE'; }, ['--dry', '--maps', named]);
		A(half.status === 0 && json(path.join(named, 'maps/PracticeDale_map.json')).connections[0].offset === laid.MAP_PRACTICE_DALE.connections[0].offset && laid.MAP_PRACTICE_DALE.connections[0].offset !== 0,
			"region: an exit that names its map and no offset takes the atlas's", half.text.slice(0, 600));
		const columns = (plan, from, to, x, s) => { for (let y = from; y <= to; y++) put(plan, x, y, s); };
		for (const [what, change, words, args] of [
			['a way back with another offset', ({ maps }) => { maps.Dale.joins[0].offset = 3; }, /it should be -?\d/],
			['a join without a way back', ({ maps }) => { maps.Dale.joins = []; }, /has no way back on the side down/],
			['a plan whose exit has another offset than the atlas', ({ plans }) => { Object.assign(plans.Dale.exits[0], { map: 'MAP_PRACTICE_VALE', offset: 9 }); }, /has the offset -?\d, the exit in the plan 9/],
			['a plan without the exit of a join', ({ plans }) => { plans.Dale.exits = []; }, /the plan has no exit there/],
			['a map of another size than the atlas has', ({ maps }) => { maps.Dale.size = [32, 18]; }, /is 32x16, the atlas says 32x18/],
			['a road shifted at the border', ({ plans }) => columns(plans.Dale.plan, 10, 15, 14, '..ss'), /the road is shifted or of another width at 12-13/],
			['a road that ends at the border', ({ plans }) => columns(plans.Dale.plan, 10, 15, 14, '....'), /the road stops at the border/],
			['an opening shut by trees', ({ plans }) => columns(plans.Dale.plan, 14, 15, 14, 'TTTT'), /the opening is shut on one side at 12-15/],
			['water where the road goes on', ({ plans }) => columns(plans.Dale.plan, 12, 15, 14, 'pppp'), /land meets water in the opening/],
			['two heights at one border', ({ plans }) => { plans.Dale.lowest = 5; }, /the two sides have different heights at/],
			['trees against rock', ({ plans }) => columns(plans.Dale.plan, 12, 15, 24, 'TTTTTT'), /beside .* at 2[2-7]/],
			['a door under another name', ({ plans }) => { plans.Vale.stamps[1].name = 'forge-door'; }, /the atlas has a door "smithy-door", the plan has none of that name[^]*the door "forge-door" of the plan is not in the atlas/],
			['a door that does not lead back', ({ maps }) => { maps.Vale_Smithy.doors[0].to = 'cottage-door'; }, /comes out at .* does not lead back/],
			['a door to a place that is not there', ({ maps }) => { maps.Vale.doors[1].map = 'MAP_PRACTICE_NOWHERE'; }, /which is not in the atlas/],
			['a place nobody comes to', ({ atlas }) => { atlas.maps.push({ name: 'PracticeIsle', id: 'MAP_PRACTICE_ISLE', layout: 'LAYOUT_PRACTICE_ROOM_COTTAGE', size: [9, 8], joins: [], doors: [] }); }, /no way leads here from the start/],
			['a map without a plan', ({ plans }) => { delete plans.Dale; }, /PracticeDale: has no plan|NO PLAN YET: PracticeDale/],
			['a plan that cannot be laid', ({ plans }) => { plans.Dale.plan[3] = plans.Dale.plan[3].slice(1); }, /PracticeDale: the plan cannot be laid: plan: row 3 is 31 wide/],
		]) { const r = region(change, ['--dry', ...(args || [])]); A((r.status !== 0 || what === 'trees against rock') && words.test(r.text), `region: ${what} is found`, r.text.slice(0, 1200)); }
		const soFar = region(({ plans }) => { delete plans.Dale; }, ['--dry', '--so-far']);
		A(soFar.status === 0 && /NO PLAN YET: PracticeDale/.test(soFar.text) && !fs.existsSync(path.join(soFar.home, 'ground/layouts')), 'region: --so-far lists what has no plan and does not fail it; --dry writes nothing', soFar.text.slice(0, 600));

		// (8) heights, borders and belts that shut a way without a word
		const banks = high => ({ plan: put(rows(20, 12).map((r, y) => y === 6 ? r : put([r], 8, 0, 'TT')[0]), 0, 0, '........TT..........'), exits: [{ side: 'left', from: 4, to: 7 }, { side: 'right', from: 4, to: 7 }],
			things: { plank: { ids: [[1, 1]], solid: [[0, 0]], elevation: [[15, 15]] }, 'far bank': { ids: Array(12).fill(Array(10).fill(1)), solid: Array(12).fill(Array(10).fill(0)), elevation: Array(12).fill(Array(10).fill(high)) } },
			stamps: [{ what: 'plank', x: 8, y: 6 }, { what: 'far bank', x: 10, y: 0 }] });
		const uneven = lay(banks(5)), under = lay({ ...banks(5), reasons: [{ what: 'banks of different heights', why: 'the lower road runs under it' }] });
		tells(/8,6 +the bridge has banks of different heights \(3 at 7,6, 5 at 10,6\)/, uneven.text, lay(banks(3)).text, 'a bridge between two heights that nobody can cross is found');
		A(/LOOK[^]*the bridge has banks[^\n]*on purpose: the lower road/.test(under.text), 'and a plan may say that the lower one is a way under it', under.text.slice(0, 700));
		A(uneven.words && uneven.words[6][12] >> 12 === 5 && uneven.words[6][9] >> 12 === 15 && uneven.words[6][5] >> 12 === 3, "a plan's own thing stands at the elevation it gives, whichever that is");
		A(/an elevation is 0 to 15 or null, not 16/.test(lay(banks(16)).text), 'and one that the game does not have is refused');
		const stair = { plan: rows(24, 14), height: rows(24, 14).map((r, y) => y === 7 ? '000000060001122334455555' : '000000000001122334455555') };
		const mouth = lay({ ...stair, stamps: [{ what: 'cave mouth', x: 7, y: 6, name: 'hole', warp: { map: 'MAP_DYNAMIC' } }] });
		A(/7 levels of ground/.test(lay(stair).text) && mouth.words && mouth.words[7][7] >> 12 === 0, 'a cave mouth above the highest ground takes no level from it', mouth.text.slice(0, 500));
		const roof = lay({ plan: rows(20, 14), height: rows(20, 14).map(() => '0'.repeat(6) + '1'.repeat(14)), stamps: [{ what: 'house 4x4', x: 10, y: 5, name: 'home-door' }] });
		A(roof.words && roof.words[5][11] >> 12 === 5 && roof.words[4][11] >> 12 === 5, 'the ground behind a house cut out of a real map is at the height of this map', roof.text.slice(0, 500));
		const lost = put(put(put(put(rows(20, 14), 0, 8, 'TTTTTT'), 0, 9, 'TTTTTT'), 0, 12, 'TTTTTT'), 0, 13, 'TTTTTT'); for (const y of [10, 11]) put(lost, 4, y, 'TT');
		const island = map => lay({ plan: lost, exits: [{ side: 'left', from: 2, to: 5, ...map }], items: [{ x: 2, y: 10, item: 'POTION' }] }).text;
		A([{}, { map: 'MAP_PRACTICE_NOWHERE' }].every(m => /2,10 +item cannot be reached/.test(island(m))), 'an exit to a map that is not there yet is no wider than the plan says', island({ map: 'MAP_PRACTICE_NOWHERE' }).slice(0, 700));
		const inside = (code, ...more) => { const o = spawnSync(python, ['-B', '-c', 'import sys, json; sys.path.insert(0, sys.argv[1])\n' + code, KIT, ...more], { encoding: 'utf8', cwd: ROOT, env }); try { return JSON.parse(o.stdout); } catch { return (o.stderr || '').slice(-600); } };
		const BLANK = `import plan, ground
blank = lambda *rows: plan.Plan({'name': 'PracticeTrial', 'kind': 'route', 'sheet': ['hoenn', 'Petalburg'], 'plan': rows})
`;
		const shore = inside(BLANK + `p = blank(*['.' * 12] * 3, *['...~~~~.....'] * 3, *['.' * 12] * 3)
p.sheet.letters['R'] = {'name': 'flowers', 'fill': [13]}
p.letters[6][3:7] = 'RRRR'
print(json.dumps(plan.Built(p).ids[5][3:7]))`);
		A(JSON.stringify(shore) === '[414,414,414,414]', 'the shallow sea lies against a flower bed as it does against grass', JSON.stringify(shore));
		const carried = inside(BLANK + `m = plan.Built(blank(*['.' * 12] * 5)).game_map
real = m.behavior
m.behavior = lambda x, y: 0x40 if y == 2 and 3 <= x <= 5 else 0x42 if (x, y) == (6, 2) else real(x, y)
g = ground.Ground(m)
way = lambda x, y, shut=(): sorted(s[:2] for s in g.steps(x, y, True, shut))
print(json.dumps([way(4, 2), way(6, 2), way(4, 2, {(5, 2)}), (2, 2) in g.far([(4, 2)], True, {(6, 1)} | {(x, y) for x in range(12) for y in (0, 1, 3, 4)}), len(way(8, 2))]))`);
		A(JSON.stringify(carried) === JSON.stringify([[[5, 2]], [[6, 1]], [[3, 2], [4, 1], [4, 3]], false, 4]), 'a belt carries one on its own way only, until something stands in it', JSON.stringify(carried));
		const seam = inside(`import region, os
from ground import edge
def said(vale, dale):
    w = region.World(region.Atlas(os.path.join(sys.argv[2], 'atlas.json'))).lay(write=False)
    a, b = w.grounds['MAP_PRACTICE_VALE'], w.grounds['MAP_PRACTICE_DALE']
    for g, side, now in ((a, 'up', vale), (b, 'down', dale)):
        for i in range(g.w):
            x, y = edge(g, side, i)
            if now and g.walk[y, x]:
                g.kind[y, x] = now
    w.check()
    return [t for _, t in w.fails + w.looks if 'the road' in t]
print(json.dumps([said(None, None), said(None, 'snow'), said('path', 'snow'), said('snow', 'lawn'), said('path', 'lawn')]))`, WORLD);
		A(Array.isArray(seam) && seam.slice(0, 4).every(s => !s.length) && /the road stops at the border/.test(seam[4]), 'a road goes on in snow, and snow beside lawn is no road that stops', JSON.stringify(seam));
		const wide = inside(`import region, os, ground
w = region.World(region.Atlas(os.path.join(sys.argv[2], 'atlas.json')))
real = ground.neighbour
w.lay(write=False)
g = w.grounds['MAP_PRACTICE_VALE']
there = [len(cells) for _, cells, _ in g._exits()]
gone = lambda i: None
gone.cache_clear = lambda: None
ground.neighbour = gone
e = {(plan_side, way['map']): (way['from'], way['to']) for p in w.plans.values() if p.name == 'PracticeVale' for way in p.exits for plan_side in (way['side'],)}
print(json.dumps([[e[c['direction'], c['map']] for _, _, c in g._exits()], [[min(i), max(i)] for i in ([x if d in ('up', 'down') else y for x, y in cells] for d, cells, _ in g._exits())]]))`, WORLD);
		A(Array.isArray(wide) && wide[0].length && JSON.stringify(wide[0]) === JSON.stringify(wide[1]), 'the same for a whole region with a place still missing', JSON.stringify(wide));
		// a rule meant for a new region must not redraw a live one: piers and rocks in the sea are where the coast's rules differ
		const live = path.join(ROOT, 'tools/regions/KALOS/ground');
		if (fs.existsSync(path.join(ROOT, 'overworld/data/tilesets/emerald_kalos_routes_pal.json'))) {
			const again = inside(`import region, os
w = region.World(region.Atlas(os.path.join(sys.argv[2], 'atlas.json')))
w.lay(only=['KalosAzureBay', 'KalosTowerOfMastery'], write=False)
out = []
for p in w.places.values():
    if p['id'] in w.wanted:
        with open(os.path.join(sys.argv[2], 'layouts', p['layout'] + '.json'), encoding='utf8') as f:
            was = json.load(f)['map']
        now = w.maps[p['id']].layout['map']
        out.append([p['name'], sum(a != b for r, q in zip(was, now) for a, b in zip(r, q))])
print(json.dumps(out))`, live);
			A(Array.isArray(again) && again.length === 2 && again.every(([, n]) => n === 0), 'coasts of Kalos that are live are laid again tile for tile', JSON.stringify(again));
		}
	} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
