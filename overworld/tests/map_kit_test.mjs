// map_kit_test.mjs — tools/mapkit, the kit that lays overworld maps from plans in letters, and the map-making skill.
//
// The kit is Python with Pillow and numpy, and CI has neither. So this reads what the kit made and committed
// (tools/mapkit/examples/laid) and checks it here again, with its own small port of the walking rules:
//   - every exit opens, and every door, person, item, berry and sign is reached from every exit
//   - nothing is stood on that is solid, and no pocket is walked into that cannot be left
//   - neighbours that no real map has stay under the kit's own share
//   - each plan still agrees with its map (size, trees, things)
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
		this.walk = []; this.wet = []; this.jump = []; this.strange = [];
		this.v.forEach((word, i) => {
			const id = word & 0x3FF, attribute = id < split ? first[id] : second[id - split], solid = (word & 0xC00) !== 0;
			if (attribute === undefined) this.strange.push(id);
			const b = attribute & 0x1FF;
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
for (const game of Object.keys(PREFIX)) {
	const d = learned[game] = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(KIT, 'learned', game + '.json.gz'))));
	d.seen = new Map(Object.entries(d.pairs).map(([k, rows]) => [k, new Map(rows.map(([a, ...rest]) => [a, new Set(rest)]))]));
	const rows = Object.values(d.pairs).flat(), whole = n => Number.isInteger(n) && n >= 0 && n < 1024;
	A(d.seen.size > 10 && rows.length > 2000 && Object.keys(d.pairs).every(k => /^(gTileset_\w+)?\|[es]$/.test(k)) && rows.every(r => r.length > 1 && r.every(whole)), `learned/${game}: its neighbour pairs are well formed (${rows.length} rows)`);
	A(Object.entries(d.alike).length > 0 && Object.values(d.alike).flatMap(v => typeof v === 'object' ? Object.values(v) : [v]).every(whole), `learned/${game}: its list of tiles that look the same is well formed`);
}

// ---------- the sheets' tables ----------
const RULES = new Set(['name', 'solid', 'level', 'on', 'like', 'more', 'also', 'fill', 'blob', 'inner', 'thin', 'joins', 'against', 'rock', 'ledge', 'ends', 'corners', 'holds', 'over', 'top', 'below',
	'coast', 'pair', 'trees', 'narrow', 'mask', 'carpet', 'loose', 'strict']);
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
			if (!DRAWN.some(k => k in rule)) bad.push(`${where}: nothing says how it is drawn`);
			if (rule.blob && rule.blob.length !== 9) bad.push(`${where}: a blob has nine tiles, not ${rule.blob.length}`);
			numbers(rule, where);
		}
		for (const [name, s] of Object.entries(t.things || {})) {
			stamps++;
			if (!rect(s.ids, v => v === null || v === -1 || isTile(v)) || !rect(s.solid, v => v === 0 || v === 1 || v === null || typeof v === 'boolean')
				|| s.solid.length !== s.ids.length || s.solid[0].length !== s.ids[0].length) bad.push(`${f} "${name}": ids and solid are two grids of one size`);
		}
	}
	A(!bad.length && count > 200 && stamps > 200, `the sheets' tables are well formed (${count} letters, ${stamps} stamps)`, some(bad));
}

// ---------- the plans, and the maps the kit made of them ----------
const KEYS = new Set([...fs.readFileSync(path.join(KIT, 'plan.py'), 'utf8').match(/\nKEYS = \{([^}]*)\}/)[1].matchAll(/'(\w+)'/g)].map(m => m[1]));
const KINDS = ['town', 'city', 'route', 'wild place', 'cave'];
function planFaults(p) {
	const bad = Object.keys(p).filter(k => !KEYS.has(k)).map(k => `unknown word "${k}"`), game = GAME[(p.sheet || [])[0]];
	if (!KINDS.includes(p.kind)) bad.push(`kind "${p.kind}"`);
	const rows = p.plan || [];
	if (!rows.length || rows.some(r => r.length !== rows[0].length)) return [...bad, 'its rows are not one length'];
	const known = new Set([' ', ...(LETTERS[game + '|gTileset_General'] || []), ...(LETTERS[game + '|gTileset_' + (p.sheet || [])[1]] || []), ...'0123456789']);
	const strange = [...new Set(rows.join(''))].filter(c => !known.has(c));
	if (strange.length) bad.push(`letters its sheet does not have: ${strange.join(' ')}`);
	if (p.trees && p.trees.length !== rows.length / 2) bad.push(`${p.trees.length} rows of trees for ${rows.length} rows`);
	if (p.exits) for (const e of p.exits) if (!SIDES[e.side] || !(e.from <= e.to) || e.from < 0 || e.to >= (/up|down/.test(SIDES[e.side]) ? rows[0].length : rows.length)) bad.push(`exit ${JSON.stringify(e)}`);
	for (const k of ['people', 'trainers', 'items', 'hidden', 'signs', 'berries', 'blocks']) for (const o of p[k] || []) if (!(o.x >= 0 && o.y >= 0 && o.x < rows[0].length && o.y < rows.length)) bad.push(`${k} off the map at ${o.x},${o.y}`);
	return bad;
}
for (const f of files(path.join(EXAMPLES, 'first'), '.json')) { const bad = planFaults(json(path.join(EXAMPLES, 'first', f))); A(!bad.length, `first/${f}: the plan is well formed`, some(bad)); }

// tiles that stand beside each other on no real map, as a share of all neighbours: the kit's own two limits (ODD_PAIRS, ODD_ELSEWHERE)
const ODD = { town: 0.35, city: 0.35 }, ODD_ELSEWHERE = 0.15;
function oddShare(L) {
	const { alike, seen } = learned[L.game], split = SPLIT[L.game], like = i => alike[i] ?? i, id = (x, y) => like(L.map[y][x] & 0x3FF);
	let odd = 0;
	for (let y = 0; y < L.height; y++) for (let x = 0; x < L.width; x++) for (const [way, a, b] of [['e', 1, 0], ['s', 0, 1]]) {
		if (x + a >= L.width || y + b >= L.height) continue;
		const one = id(x, y), two = id(x + a, y + b), rows = seen.get(`${Math.max(one, two) >= split ? L.secondary_tileset : ''}|${way}`);
		if (!rows || !rows.has(one) || !rows.get(one).has(two)) odd++;
	}
	return odd / (2 * L.width * L.height - L.width - L.height);
}

const examples = files(EXAMPLES, '.json').map(f => f.slice(0, -5));
A(examples.length >= 6 && files(path.join(LAID, 'layouts'), '.json').length === examples.length && files(path.join(LAID, 'maps'), '.json').length === examples.length, `every example has its laid map, and none is left over (${examples.length})`);
const at = (x, y) => `${x},${y}`;
for (const name of examples) {
	const p = json(path.join(EXAMPLES, name + '.json')), faults = planFaults(p);
	A(!faults.length && p.name === name, `${name}: the plan is well formed`, some(faults));
	if (faults.length) continue;
	const constant = name.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toUpperCase();
	const L = json(path.join(LAID, 'layouts', `LAYOUT_${constant}.json`)), M = json(path.join(LAID, 'maps', `${name}_map.json`));
	const w = p.plan[0].length, h = p.plan.length;
	const whole = L.width === w && L.height === h && L.map.length === h && L.map.every(r => r.length === w && r.every(v => Number.isInteger(v) && v >= 0 && v < 65536))
		&& L.id === `LAYOUT_${constant}` && M.layout === L.id && L.game === GAME[p.sheet[0]] && L.secondary_tileset === 'gTileset_' + p.sheet[1];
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

	const near = ([x, y]) => [[x, y], ...D4.map(([a, b]) => [x + a, y + b])].filter(c => g.inside(...c)).map(c => g.at(...c));
	const lost = [];
	for (const s of starts) {
		const far = g.far(s.cells, swim, shut);
		for (const c of g.warps) if (!far.has(g.at(...c))) lost.push(`the door at ${at(...c)} from ${s.name}`);
		for (const [k, x, y] of of('person', 'item', 'berry', 'sign', 'hidden')) if (!near([x, y]).some(i => far.has(i))) lost.push(`${k} at ${at(x, y)} from ${s.name}`);
		for (const o of starts) if (!o.cells.some(i => far.has(i))) lost.push(`${o.name} from ${s.name}`);
	}
	A(!lost.length, `${name}: from every way in one reaches every other, ${g.warps.length} doors and ${of('person', 'item', 'berry', 'sign', 'hidden').length} people, items and signs`, some(lost));
	const inWall = of('person', 'item', 'berry', ...Object.keys(NEEDS)).filter(([, x, y]) => !g.walk[g.at(x, y)] && !g.wet[g.at(x, y)]).map(([k, x, y]) => `${k} at ${at(x, y)}`);
	A(!inWall.length, `${name}: nobody and nothing stands in a wall`, some(inWall));
	const home = [...starts.flatMap(s => s.cells), ...g.warps.map(c => g.at(...c))], back = g.canReturn(home, swim, shut);
	const pocket = [...g.far(home, swim, shut)].filter(i => !back.has(i)).map(i => at(i % w, Math.floor(i / w)));
	A(!pocket.length, `${name}: there is no pocket to be shut in`, some(pocket));

	const share = oddShare(L), most = ODD[p.kind] || ODD_ELSEWHERE;
	A(share <= most, `${name}: ${(share * 100).toFixed(1)}% of its neighbours are on no real map (at most ${most * 100}%)`);
	const png = path.join(EXAMPLES, name + '.png');
	A(fs.existsSync(png) && fs.statSync(png).size < 150 * 1024, `${name}: its picture is there and under 150 KB`);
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
	for (const [text, base] of [[skill, SKILL], [readme, KIT], [reference, SKILL]]) for (const [, f] of text.matchAll(/((?:[\w.-]+\/)+[\w.-]+\.(?:png|json|md|mjs|py))\b/g))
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
	}
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
