// castle_solver.mjs — walks a battlefield of RANSEI's castles as a player would, every way there is, over the real layout.
import { readFileSync } from 'node:fs';
import { PUZZLES, SPECTRA, entryOf, stands } from '../../castle_puzzles.js';

const GROUND = new URL('../../../tools/regions/RANSEI/ground/', import.meta.url);
const json = f => JSON.parse(readFileSync(new URL(f, GROUND), 'utf8'));
const SETS = json('tile_behaviours.json').sets;
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const behaviours = set => {
	const out = new Map();
	for (const [k, v] of Object.entries(SETS[set] || {})) if (k !== 'tiles' && typeof v === 'string')
		for (const part of v.split(' ').filter(Boolean)) { const [a, b] = part.split('-').map(Number); for (let i = a; i <= (b ?? a); i++) out.set(i, parseInt(k, 16)); }
	return out;
};

/** One field: its ground as the engine reads it, its lord's door and its way in. */
export function field(kingdom) {
	const name = `LAYOUT_RANSEI_${kingdom.toUpperCase()}_CASTLE_FIELD`, j = json(`layouts/${name}.json`), spots = json(`layouts/${name}.spots.json`);
	const one = behaviours('emerald primary ' + j.primary_tileset), two = behaviours('emerald secondary ' + j.secondary_tileset);
	const raw = (x, y) => j.map[y]?.[x];
	const beh = (x, y) => { const t = raw(x, y) & 0x3FF; return (t < 512 ? one.get(t) : two.get(t - 512)) || 0; };
	const door = spots.doors['lord-door'].at[0];
	return {
		w: j.width, h: j.height, raw, beh, door, goal: [door[0], door[1] + 1], ways: spots.doors['way-in'].at,
		open: (x, y) => raw(x, y) !== undefined && !((raw(x, y) >> 10) & 3),
		water: (x, y) => beh(x, y) >= 0x10 && beh(x, y) <= 0x15, ice: (x, y) => beh(x, y) === 0x20,
		elevation: (x, y) => raw(x, y) >> 12,
	};
}

/** Every place and state to be reached from the way in. opts: resists(type), still (no lever, no push: only walking), limit. */
export function explore(p, f, opts = {}) {
	const bare = (x, y) => f.open(x, y) || !!p.hide?.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);
	const free = (x, y) => bare(x, y) && (!f.water(x, y) || !!p.wet?.(x, y));
	const level = (a, b) => {
		if (p.wet?.(...a) || p.wet?.(...b)) return true;
		 const m = f.elevation(...a), n = f.elevation(...b); return !m || !n || m === 15 || n === 15 || m === n; };
	const resists = opts.resists || (() => false), nodes = [], seen = new Map(), ranks = [], faults = new Set();
	const add = (s, x, y, from, how) => {
		const key = `${x},${y},${JSON.stringify(opts.key ? opts.key(s) : s)}`;
		let i = seen.get(key);
		if (i === undefined) { i = nodes.length; seen.set(key, i); nodes.push({ s, x, y, from, how, next: [], deep: from < 0 ? 0 : nodes[from].deep + 1 }); if (opts.rank) (ranks[opts.rank(nodes[i])] ||= []).push(i); }
		return i;
	};
	const settle = (s, x, y, fx, what) => {
		const to = (fx || []).find(e => e.to)?.to;
		if (to) { [x, y] = to; if (!free(x, y) || f.water(x, y) && !p.wet?.(x, y)) faults.add(`${what} sets you down on ${x},${y}, where nobody can stand`); }
		if (stands(p, s, x, y)) faults.add(`${what} leaves you inside a piece at ${x},${y}`);
		return [s, x, y];
	};
	const s0 = p.start();
	for (const n of opts.from || f.ways.map(([x, y]) => ({ s: s0, x, y }))) add(n.s, n.x, n.y, -1, 'in');
	const pick = k => opts.rank ? ranks.find(q => q?.length)?.pop() : k;   // (rank: try the likeliest first, for a field with too many states to see them all)
	for (let k = 0, i; (i = pick(k)) < nodes.length && nodes.length < (opts.limit || 2e6); k++) {
		const n = nodes[i];
		if (opts.until?.(n)) break;
		for (const dir in DIRS) {
			const [dx, dy] = DIRS[dir], x = n.x + dx, y = n.y + dy, c = { x, y, dir, free, resists };
			if (f.raw(x, y) === undefined) continue;
			const block = stands(p, n.s, x, y);
			if (!free(x, y) || block) {
				if (opts.still) continue;
				for (const act of ['bump', 'press']) {
					if (act === 'bump' && !block) continue;
					const s = structuredClone(n.s), fx = p[act](s, c);
					if (fx?.length) n.next.push(add(...settle(s, n.x, n.y, fx, `${act} ${dir} at ${x},${y}`), i, act + ' ' + dir));
				}
				continue;
			}
			if (!level([n.x, n.y], [x, y]) || p.refuse?.(n.s, [n.x, n.y], [x, y])) continue;
			let s = structuredClone(n.s), a = x, b = y, thrown = false;
			for (;;) {
				const fx = p.step(s, { ...c, x: a, y: b });
				if (fx?.some(e => e.to)) { [s, a, b] = settle(s, a, b, fx, `a step ${dir} to ${a},${b}`); thrown = true; break; }
				if (stands(p, s, a, b)) faults.add(`a step ${dir} to ${a},${b} leaves you inside a piece`);
				if (!f.ice(a, b) || !free(a + dx, b + dy) || stands(p, s, a + dx, b + dy)) break;
				a += dx; b += dy;
			}
			if (opts.still) { if (!thrown) n.next.push(add(n.s, a, b, i, dir)); continue; }
			n.next.push(add(s, a, b, i, dir));
		}
	}
	return { nodes, faults: [...faults], full: nodes.length >= (opts.limit || 2e6) };
}

export const won = (p, f) => n => n.x === f.goal[0] && n.y === f.goal[1] && p.done(n.s);
/** The shortest way from the way in to the lord's door, as a list of steps (none if there is no way). */
export function shortest(r, win) {
	let n = r.nodes.find(win);
	if (!n) return null;
	const out = [];
	for (; n.from >= 0; n = r.nodes[n.from]) out.push(n.how);
	return out.reverse();
}
/** The places from which neither the door nor the way out can be reached any more. */
export function traps(r, f, win) {
	const back = r.nodes.map(() => []), good = new Uint8Array(r.nodes.length), q = [];
	r.nodes.forEach((n, i) => n.next.forEach(k => back[k].push(i)));
	r.nodes.forEach((n, i) => { if (win(n) || f.ways.some(([x, y]) => x === n.x && y === n.y)) { good[i] = 1; q.push(i); } });
	while (q.length) for (const k of back[q.pop()]) if (!good[k]) { good[k] = 1; q.push(k); }
	return r.nodes.filter((_, i) => !good[i]);
}
/** What `explore` needs to know of one castle. */
export function hints(kingdom, f) {
	if (kingdom === 'Yaksha') return { key: s => [s.what, s.open] };   // (the lanterns only light the hall)
	if (kingdom !== 'Spectra') return {};
	const near = n => {                                                  // (four statues anywhere: too many states to see them all)
		const left = SPECTRA.flames.filter((_, i) => !((n.s.got >> i) & 1)), far = ([x, y]) => Math.abs(x - n.x) + Math.abs(y - n.y);
		return left.length * 24 + (left.length ? Math.min(...left.map(far)) : far(f.goal));
	};
	return { limit: 50000, rank: n => n.deep + 2 * near(n) };
}
/** A way to win: where you stand and how the field stands after each key ({ x, y, s, how: 'up' | 'press up' | 'bump up' }, the first is the start).
 *  `gate`: from the square before the gate, where a player is set down. */
export function wayOf(kingdom, { gate = false } = {}) {
	const map = `Ransei${kingdom}Castle_Field`, p = PUZZLES[map], f = field(kingdom), win = won(p, f), way = [], [x, y] = entryOf(map);
	const r = explore(p, f, { ...hints(kingdom, f), until: win, ...(gate && { from: [{ s: p.start(), x, y }] }) });
	for (let n = r.nodes.find(win); n; n = r.nodes[n.from]) way.unshift(n);
	return way;
}
