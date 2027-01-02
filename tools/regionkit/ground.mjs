// ground.mjs: a layout and its named spots: cells, heights, behaviours, who can walk where, what is seen from where.
import fs from 'node:fs';
import path from 'node:path';

export const STEP = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
export const BACK = { up: 'down', down: 'up', left: 'right', right: 'left' };
const SIDE = { up: 'n', down: 's', left: 'w', right: 'e' };
const WALLS = { 0x30: 'e', 0x31: 'w', 0x32: 'n', 0x33: 's', 0x34: 'ne', 0x35: 'nw', 0x36: 'se', 0x37: 'sw', 0xC0: 'ns', 0xC1: 'ew' };
const LEDGE = { 0x38: 'right', 0x39: 'left', 0x3A: 'up', 0x3B: 'down' };
const FORCED = { 0x40: 'right', 0x41: 'left', 0x42: 'up', 0x43: 'down', 0x44: 'right', 0x45: 'left', 0x46: 'up', 0x47: 'down', 0x50: 'right', 0x51: 'left', 0x52: 'up', 0x53: 'down', 0x54: 'right', 0x55: 'left', 0x56: 'up', 0x57: 'down' };
const MAT = { 0x62: 'right', 0x63: 'left', 0x64: 'up', 0x65: 'down' };
const isIce = b => b === 0x20 || b === 0x26 || b === 0x27 || b === 0x48;
export const isWater = b => (b >= 0x10 && b <= 0x19) || (b >= 0x50 && b <= 0x53) || b === 0x22 || b === 0x2A;
export const isDoor = b => b >= 0x60 && b <= 0x6E;
export const WILD_LAND = new Set([0x02, 0x03, 0x05, 0x06, 0x08, 0x0B, 0x24, 0x25]);
// SINNOH's snowy tall grass: drawn as grass, its behaviour never filled in (engine.js and mapkit/gamedata.py say so too)
const GRASS_UNMARKED = { gTileset_Snowpoint: [0x205] };
export const k = (x, y) => `${x},${y}`;
export const unk = s => s.split(',').map(Number);

const mangle = n => n.replace('gTileset_', '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
	.replace(/([A-Za-z])(\d+)/g, '$1_$2').toLowerCase().replace(/^_/, '').replace(/__/g, '_');
/** The file a tileset's tiles stand in. */
export const tilesetFile = (name, first, game) => `${game === 'firered' ? '' : game + '_'}${first ? 'primary_' : 'secondary_'}${mangle(name)}_metatiles.json`;
const attrs = new Map();
function attributes(dirs, name, first, game) {
	if (!name) return [];
	const at = dirs.map(d => path.join(d, 'tilesets', tilesetFile(name, first, game))), f = at.find(p => fs.existsSync(p)) || at.at(-1);
	if (!attrs.has(f)) attrs.set(f, fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')).attributes || [] : []);
	return attrs.get(f);
}

export class Ground {
	/** @param dirs the data folders to look in for the tilesets
	 *  @param compat elevCompatible of engine.js: the engine's own rule of heights */
	constructor(layout, spots, dirs, compat) {
		Object.assign(this, { layout, id: layout.id, w: layout.width, h: layout.height, compat });
		const split = layout.game === 'firered' ? 640 : 512;
		const a = attributes(dirs, layout.primary_tileset, true, layout.game), b = attributes(dirs, layout.secondary_tileset, false, layout.game);
		const grass = (layout.game === 'sinnoh' && GRASS_UNMARKED[layout.secondary_tileset]) || [];
		this.beh = layout.map.map(r => r.map(c => { const t = c & 0x3FF; return ((t < split ? a[t] : b[t - split]) || (grass.includes(t) ? 0x02 : 0)) & 0x1FF; }));
		this.spots = {}; this.doors = {}; this.areas = {}; this.edges = {};
		this.findOut();
		if (spots) { Object.assign(this.spots, spots.spots); Object.assign(this.doors, spots.doors); Object.assign(this.areas, spots.areas); Object.assign(this.edges, spots.edges); }
		this.climb = this.faces();
	}
	/** The hand-holds of ROCK CLIMB: what lies between the spots `climb-X-foot` and `climb-X-top` (one above the other). */
	faces() {
		const out = [];
		for (const [n, a] of Object.entries(this.spots)) {
			const b = /^climb-.*-foot$/.test(n) && this.spots[n.replace(/foot$/, 'top')]; if (!b || a[0] !== b[0]) continue;
			for (let y = Math.max(a[1], b[1]) - 1; y > Math.min(a[1], b[1]); y--) out.push([a[0], y]);
		}
		return out;
	}
	in(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
	raw(x, y) { return this.layout.map[y][x]; }
	tile(x, y) { return this.raw(x, y) & 0x3FF; }
	height(x, y) { return this.raw(x, y) >> 12; }
	/** The height you have on (x,y), come there at height e: a stair (0) joins any two, a bridge (15) leaves you yours. */
	level(x, y, e) { const h = this.height(x, y); return h === 15 ? e : h; }
	at(x, y) { return this.in(x, y) ? this.beh[y][x] : 0; }
	closed(x, y) { return !this.in(x, y) || !!(this.raw(x, y) & 0x0C00); }
	/** Water you swim in. A puddle and a beach's shallows are waded through, unless they lie at the sea's own height (engine.js isSurfable). */
	wet(x, y) { const b = this.at(x, y); return isWater(b) && !((b === 0x16 || b === 0x17) && this.height(x, y) !== 1); }
	/** A tile somebody can stand on. */
	open(x, y) { return !this.closed(x, y) && !this.wet(x, y); }

	// what can be read off the layout itself when nobody named it (DESIGN 4)
	findOut() {
		const seen = new Set(); let doors = 0, mats = 0;
		for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
			const b = this.beh[y][x];
			if (b === 0x80 && !this.spots.counter) this.spots.counter = [x, y];
			if (b === 0x83 && !this.spots.pc) this.spots.pc = [x, y];
			if (!isDoor(b) || seen.has(k(x, y))) continue;
			const at = [];
			for (let i = x; this.at(i, y) === b; i++) { at.push([i, y]); seen.add(k(i, y)); if (!MAT[b]) break; }
			if (MAT[b]) this.doors[++mats === 1 ? 'mat' : `mat${mats}`] = { at, from: MAT[b] };
			else this.doors[`door${++doors}`] = { at, from: this.open(x, y + 1) || !this.open(x, y - 1) ? 'up' : 'down' };
		}
		const run = (n, open) => { let best = null, from = -1; for (let i = 0; i <= n; i++) { const o = i < n && open(i); if (o && from < 0) from = i; if (!o && from >= 0) { if (!best || i - from > best.to - best.from + 1) best = { from, to: i - 1 }; from = -1; } } return best; };
		const e = { north: run(this.w, x => this.open(x, 0)), south: run(this.w, x => this.open(x, this.h - 1)), west: run(this.h, y => this.open(0, y)), east: run(this.h, y => this.open(this.w - 1, y)) };
		for (const s in e) if (e[s]) this.edges[s] = e[s];
	}
	/** The stretches of one side: `south`, `south-2`, ... */
	stretches(side) { return Object.keys(this.edges).filter(n => this.edges[n] && n.replace(/-\d+$/, '') === side); }
	/** The tiles of one stretch or of several, `inwards` steps from the edge. */
	edgeTiles(name, inwards = 0) {
		if (Array.isArray(name)) return name.flatMap(n => this.edgeTiles(n, inwards));
		const e = this.edges[name], side = name.replace(/-\d+$/, ''); if (!e) return [];
		const out = [];
		for (let i = e.from; i <= e.to; i++) out.push(side === 'north' ? [i, inwards] : side === 'south' ? [i, this.h - 1 - inwards] : side === 'west' ? [inwards, i] : [this.w - 1 - inwards, i]);
		return out;
	}
	doorAt(x, y) { return Object.entries(this.doors).find(([, d]) => d.at.some(([a, b]) => a === x && b === y)) || null; }

	/** One step as the player takes it: where you end up, or null. `o`: { moves:Set, shut:Set, doors:Set, sees } */
	step(x, y, e, dir, o = {}) {
		const [dx, dy] = STEP[dir], nx = x + dx, ny = y + dy;
		if (!this.in(nx, ny) || o.shut?.has(k(nx, ny))) return null;
		const here = this.at(x, y), b = this.at(nx, ny);
		if (WALLS[here]?.includes(SIDE[dir]) || WALLS[b]?.includes(SIDE[BACK[dir]])) return null;
		if (LEDGE[b]) {
			if (LEDGE[b] !== dir || o.plain) return null;
			const lx = nx + dx, ly = ny + dy;
			return this.open(lx, ly) && !o.shut?.has(k(lx, ly)) ? { x: lx, y: ly, e: this.level(lx, ly, e) } : null;
		}
		const door = o.doors?.has(k(nx, ny));
		// a face with hand-holds: along it and off at its ends, whatever the heights
		const holds = (a, c) => this.climb.some(([p, q]) => p === a && q === c);
		if (this.climb.length && (holds(nx, ny) || holds(x, y))) return !o.plain && dx === 0 && o.moves?.has('ROCK CLIMB') ? { x: nx, y: ny, e: this.level(nx, ny, e) } : null;
		if (door) return { x: nx, y: ny, e: this.level(nx, ny, e) };
		if (this.closed(nx, ny)) return null;
		const wet = this.wet(nx, ny), wasWet = this.in(x, y) && this.wet(x, y);
		if (wet && !o.moves?.has('SURF')) return null;
		if (b === 0x13 && dir !== 'down' && !o.moves?.has('WATERFALL')) return null;
		if (b === 0xD0 && !o.moves?.has('BIKE')) return null;
		const h = this.height(nx, ny);
		if (!wet && !wasWet && !this.compat(e, h)) return null;
		if (o.plain) return wet || FORCED[b] || isIce(b) || isDoor(b) ? null : { x: nx, y: ny, e: this.level(nx, ny, e) };
		const at = { x: nx, y: ny, e: this.level(nx, ny, e) };
		// ice and arrows carry you on until something stops you
		const on = isIce(b) ? dir : FORCED[b];
		if (on && (o.slid || 0) < 200) return this.step(nx, ny, at.e, on, { ...o, slid: (o.slid || 0) + 1 }) || at;
		return at;
	}
	/** Every tile you can come to from `starts`: a set of "x,y". On a tile of `o.stop` you are sent back: those stand in `.touch` only. */
	flood(starts, o = {}) {
		const seen = new Set(), out = new Set(), todo = []; out.touch = new Set();
		const add = p => { const s = `${p.x},${p.y},${p.e}`; if (!seen.has(s)) { seen.add(s); out.add(k(p.x, p.y)); todo.push(p); } };
		for (const [x, y] of starts) if (this.in(x, y) && !o.shut?.has(k(x, y))) add({ x, y, e: this.height(x, y) });
		while (todo.length) { const p = todo.pop(); for (const d in STEP) { const n = this.step(p.x, p.y, p.e, d, o); if (n) { if (o.stop?.has(k(n.x, n.y))) out.touch.add(k(n.x, n.y)); else add(n); } } }
		return out;
	}
	/** The open tile next to a closed one. */
	nearest(x, y) {
		let best = null, far = 1e9;
		for (let b = 0; b < this.h; b++) for (let a = 0; a < this.w; a++) if (this.open(a, b) && !isDoor(this.at(a, b))) { const d = Math.abs(a - x) + Math.abs(b - y); if (d < far) { far = d; best = [a, b]; } }
		return best;
	}
	/** The shortest plain walk (no ledge, water, ice, door on the way): [dirs], or null. `goal`: "x,y" or a test. */
	walk(from, goal, o = {}) {
		const done = typeof goal === 'function' ? goal : (x, y) => x === goal[0] && y === goal[1];
		const target = Array.isArray(goal) ? goal : null;
		if (done(from[0], from[1])) return [];
		const id = p => `${p.x},${p.y},${p.e}`, first = { x: from[0], y: from[1], e: this.height(...from) }, seen = new Map([[id(first), null]]), todo = [first];
		for (let i = 0; i < todo.length; i++) {
			const p = todo[i];
			for (const d in STEP) {
				let n = this.step(p.x, p.y, p.e, d, { ...o, plain: true });
				// the goal itself may be a door
				if (!n && target && o.intoDoor && p.x + STEP[d][0] === target[0] && p.y + STEP[d][1] === target[1]) n = { x: target[0], y: target[1], e: p.e };
				if (!n || seen.has(id(n))) continue;
				seen.set(id(n), { p, d }); todo.push(n);
				if (done(n.x, n.y)) { const dirs = []; for (let s = seen.get(id(n)); s; s = seen.get(id(s.p))) dirs.unshift(s.d); return dirs; }
			}
		}
		return null;
	}
	/** How far eyes carry from (x,y): the number of open tiles in that direction, as trainers.js looks. */
	sight(x, y, dir) {
		let n = 0; const e = this.height(x, y);
		for (;;) { const a = x + STEP[dir][0] * (n + 1), b = y + STEP[dir][1] * (n + 1); if (!this.in(a, b)) return { n, edge: true }; if (this.closed(a, b) || !this.compat(e, this.height(a, b))) return { n, edge: false }; n++; }
	}
	/** Letters for the `spots` command, with the numbers of rows and columns round them. */
	picture() {
		const rows = this.beh.map((r, y) => r.map((b, x) => isDoor(b) ? 'D' : b === 0x80 ? 'c' : b === 0x83 ? 'P' : this.wet(x, y) ? '~' : LEDGE[b] ? { right: '>', left: '<', up: '^', down: 'v' }[LEDGE[b]]
			: this.closed(x, y) ? '#' : WILD_LAND.has(b) ? '"' : isIce(b) ? '*' : FORCED[b] ? '+' : '.').join(''));
		const tens = Array.from({ length: Math.ceil(this.w / 10) }, (_, i) => String(i * 10).padEnd(10)).join('').trimEnd(), ones = Array.from({ length: this.w }, (_, x) => x % 10).join('');
		return [`    ${tens}`, `    ${ones}`, ...rows.map((r, y) => `${String(y).padStart(3)} ${r}`),
			'    . open   # closed   D door   c counter   P PC   ~ water   " wild grass   * ice   + carries you along   < > ^ v a ledge, jumped that way'].join('\n');
	}
}

/** `dirs`: the folders of layouts; `data`: those with tilesets in them, the game's own last. */
export function loadGround(id, dirs, data, compat) {
	for (const d of dirs) {
		const f = path.join(d, `${id}.json`);
		if (!fs.existsSync(f)) continue;
		const s = path.join(d, `${id}.spots.json`);
		const g = new Ground(JSON.parse(fs.readFileSync(f, 'utf8')), fs.existsSync(s) ? JSON.parse(fs.readFileSync(s, 'utf8')) : null, data, compat);
		g.file = f; g.own = d !== path.join(data.at(-1), 'layouts');
		return g;
	}
	return null;
}
