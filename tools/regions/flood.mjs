#!/usr/bin/env node
// flood.mjs: the choke points of a region on the ground as it is drawn. A tile flood from the region's first map, over its laid
// layouts and the joins and doors of its atlas, by the engine's own rules of walking (overworld/engine.js tryMove, heightBlocks,
// forced_moves.js, ow_fieldmoves.js): walls, heights, ledges, water and waterfalls, slides, warps, trees to cut, rocks to smash.
//
//   node tools/regions/flood.mjs KALOS                 every step: is the road shut, and does it open? Ends 1 when something is wrong
//   node tools/regions/flood.mjs KALOS --why 7         the way round, tile by tile, when step 7 leaks
//   node tools/regions/flood.mjs KALOS --behaviours [--overlay DIR]
//                                                      writes tile_behaviours.json anew from the tilesets (after a tileset or a plan's sheet changed); several folders: as in PATH
//
// It reads only committed files of tools/regions/<REGION>/ground:
//   atlas.json, layouts/, plans/     what tools/mapkit lays (its README, "A whole region")
//   tile_behaviours.json                  what each tile of the tilesets does under your feet (the tilesets themselves are not in the repo)
//   chokes.json                      the story as roads that are shut:
//     prefix     the word every map's name begins with; names below go without it
//     start      "Map mark", where the player begins
//     moves      { "SURF": 9 }: the step after which a field move is there
//     steps      in the order of the story: { id, goal: [..], beyond: [..], note }
//                goal     what must be reached while the step is played ("Map", "Map mark" or "Map x y"; beside it will do)
//                beyond   what must stay out of reach until the step is done, and come into reach then
//     opens      { "Map": 14 }: side places, and the step after which they can first be reached
//     links      boats and lifts: { from: "Map mark", to: "Map mark", open }: there and back, once step `open` is done (while it is played too, when
//                that step has a choke on the map it leaves from: then the choke is what shuts it). list: true, the list of a ticket desk
//                shuts it and no choke does: never before the step is done
//     letsOut    { "Map": "why" }: places that only a script lets you out of
// What shuts a step's road is on the maps: every mark or area named "choke-<id>" or "choke-<id>-<more>". These are the tiles a
// person, a locked door or a turn-back tile of the story must fill.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const groundDir = region => path.join(HERE, region, 'ground');

// ---------- the tilesets ----------
const SPLIT = { emerald: 512, firered: 640, sinnoh: 512 };          // where the second set's numbers begin
const FILE = { emerald: 'emerald_', firered: '', sinnoh: 'sinnoh_' };
const fileName = set => set.replace('gTileset_', '').replace(/([a-z0-9])([A-Z])/g, '$1_$2').replace(/([A-Z]+)([A-Z][a-z])/g, '$1_$2')
	.replace(/([A-Za-z])(\d+)/g, '$1_$2').toLowerCase();
const setsOf = L => [`${L.game} primary ${L.primary_tileset}`, `${L.game} secondary ${L.secondary_tileset}`];
const span = l => { const out = []; for (const n of l) { const o = out.at(-1); if (o && o[1] === n - 1) o[1] = n; else out.push([n, n]); } return out.map(([a, b]) => a === b ? a : `${a}-${b}`).join(' '); };
const range = s => { const [a, b] = String(s).split('-').map(Number); return Array.from({ length: (b ?? a) - a + 1 }, (_, i) => a + i); };

/** { set: { "0x10": "161 170-172" } } of every tileset the ground is drawn with, read from the tilesets themselves */
export function readBehaviours(region, folders) {
	const dir = path.join(groundDir(region), 'layouts'), out = {};
	for (const f of fs.readdirSync(dir)) if (!f.endsWith('.spots.json')) for (const set of setsOf(json(path.join(dir, f)))) out[set] = null;
	const sorted = {};
	for (const set of Object.keys(out).sort()) {
		const [game, kind, name] = set.split(' '), file = `${FILE[game]}${kind}_${fileName(name)}_metatiles.json`;
		const at = folders.map(d => path.join(d, 'tilesets', file)).find(p => fs.existsSync(p));
		if (!at) throw new Error(`no ${file} in ${folders.join(' or ')}`);
		const tiles = {};
		json(at).attributes.forEach((a, i) => { if (a & 0x1FF) (tiles[a & 0x1FF] ??= []).push(i); });
		sorted[set] = { tiles: json(at).attributes.length };
		for (const b of Object.keys(tiles).map(Number).sort((a, b) => a - b)) sorted[set]['0x' + b.toString(16).toUpperCase().padStart(2, '0')] = span(tiles[b]);
	}
	return sorted;
}
const writeBehaviours = sets => '{\n "about": "What the tiles of this region\'s tilesets do: behaviour, then the tiles, counted from the first of their own set. Made by: node tools/regions/flood.mjs <REGION> --behaviours",\n "sets": {\n'
	+ Object.entries(sets).map(([k, v]) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(',\n') + '\n }\n}\n';

// ---------- the rules of walking ----------
const DIRS = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] }, SIDE = ['right', 'left', 'up', 'down'];
const JUMP = { right: 0x38, left: 0x39, up: 0x3A, down: 0x3B }, ARROW = { right: 0x62, left: 0x63, up: 0x64, down: 0x65 };
const EDGE = { right: [1, 2], left: [2, 1], up: [4, 8], down: [8, 4] };          // the wall you leave through, the wall you come in by
const wallOf = b => b >= 0x30 && b <= 0x37 ? [1, 2, 4, 8, 5, 6, 9, 10][b - 0x30] : b === 0xC0 ? 12 : b === 0xC1 ? 3 : 0;
const isArrow = b => b >= 0x62 && b <= 0x65;
const NEEDS = { cut: 'CUT', smash: 'SMASH', strength: 'STRENGTH', boulder: 'STRENGTH', sharpedo: 'SHARPEDO', mudsdale: 'MUDSDALE' };
const NEAR = [[1, 0], [-1, 0], [0, 1], [0, -1]];

/** The region as one ground. `dir` is another ground folder than the region's own. */
export function loadGround(region, dir = groundDir(region)) {
	const ATLAS = json(path.join(dir, 'atlas.json')), SETS = json(path.join(dir, 'tile_behaviours.json')).sets, STORY = json(path.join(dir, 'chokes.json'));
	const groundFaults = [];

	const setCache = {};
	const ofTileset = set => {
		if (setCache[set]) return setCache[set];
		if (!SETS[set]) throw new Error(`tile_behaviours.json has no "${set}": node tools/regions/flood.mjs ${region} --behaviours`);
		const out = new Uint16Array(SETS[set].tiles);
		for (const [b, list] of Object.entries(SETS[set])) if (b !== 'tiles') for (const r of String(list).split(' ')) for (const i of range(r)) out[i] = +b;
		return setCache[set] = out;
	};
	const layCache = {};
	const layout = id => {
		if (layCache[id]) return layCache[id];
		const L = json(path.join(dir, 'layouts', id + '.json')), sp = json(path.join(dir, 'layouts', id + '.spots.json'));
		const w = L.width, h = L.height, beh = new Uint16Array(w * h), sol = new Uint8Array(w * h), el = new Uint8Array(w * h);
		const [first, second] = setsOf(L).map(ofTileset), split = SPLIT[L.game];
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const v = L.map[y][x], t = v & 0x3FF, i = y * w + x, b = t < split ? first[t] : second[t - split];
			if (b === undefined) groundFaults.push(`${id} ${x},${y}: tile ${t} is in none of its sets`);
			beh[i] = b ?? 0; sol[i] = v & 0xC00 ? 1 : 0; el[i] = v >> 12;
		}
		return layCache[id] = { id, w, h, beh, sol, el, spots: sp.spots || {}, doors: sp.doors || {}, areas: sp.areas || {} };
	};
	const squash = s => s.toUpperCase().replace(/[^A-Z0-9]/g, ''), plans = {};
	for (const f of fs.readdirSync(path.join(dir, 'plans'))) if (f.endsWith('.json')) { const p = json(path.join(dir, 'plans', f)); if (!p.of) plans[squash(p.name)] = p; }          // (a plan "of" another: a second state of its map, which has its marks)
	const maps = ATLAS.maps.map(a => {
		const L = layout(a.layout);
		return { name: a.name, id: a.id, atlas: a, L, w: L.w, h: L.h, plan: plans[squash(a.name)] || plans[squash(a.layout.replace(/^LAYOUT_/, ''))], joins: [], warp: new Map() };
	});
	const placeOfId = new Map(maps.map(m => [m.id, m])), byName = new Map(maps.map(m => [m.name, m]));
	const short = m => m.name.startsWith(STORY.prefix) ? m.name.slice(STORY.prefix.length) : m.name;
	const map = n => { const m = byName.get(STORY.prefix + n) || byName.get(n); if (!m) throw new Error('no map ' + n); return m; };
	let TILES = 0;
	for (const m of maps) {
		m.off = TILES; TILES += m.w * m.h;
		for (const j of m.atlas.joins || []) {
			const o = placeOfId.get(j.map); if (!o) { groundFaults.push(`${m.name}: joins ${j.map}, which is not in the atlas`); continue; }
			const [dx, dy] = { up: [j.offset, -o.h], down: [j.offset, m.h], left: [-o.w, j.offset], right: [m.w, j.offset] }[j.side];
			m.joins.push({ o, dx, dy });
		}
		for (const d of m.atlas.doors || []) {
			const o = placeOfId.get(d.map), here = m.L.doors[d.door]?.at, there = o?.L.doors[d.to]?.at;
			if (!here || !there) { groundFaults.push(`${m.name}: the door ${d.door} has no tile here or none at its far end (${d.map} ${d.to})`); continue; }
			here.forEach(([x, y], k) => { const [tx, ty] = there[Math.min(k, there.length - 1)]; m.warp.set(y * m.w + x, { m: o, x: tx, y: ty }); });
		}
	}
	const cell = (m, x, y) => m.off + y * m.w + x;
	const mapAt = c => maps.find(m => c >= m.off && c < m.off + m.w * m.h);
	const tileName = c => { const m = mapAt(c), i = c - m.off; return `${short(m)} ${i % m.w},${Math.floor(i / m.w)}`; };
	/** the tile, also over a border */
	const at = (m, x, y) => {
		if (x >= 0 && y >= 0 && x < m.w && y < m.h) return [m, x, y];
		for (const j of m.joins) { const u = x - j.dx, v = y - j.dy; if (u >= 0 && v >= 0 && u < j.o.w && v < j.o.h) return [j.o, u, v]; }
		return null;
	};
	const B = p => p[0].L.beh[p[2] * p[0].w + p[1]], E = p => p[0].L.el[p[2] * p[0].w + p[1]];
	const warpOf = p => p[0].warp.get(p[2] * p[0].w + p[1]);
	const water = p => { const b = B(p); return b === 0x16 || b === 0x17 ? E(p) === 1 : (b >= 0x10 && b <= 0x19) || (b >= 0x50 && b <= 0x53); };
	const open = p => !!warpOf(p) || !p[0].L.sol[p[2] * p[0].w + p[1]];

	/** One flood. world: { shut: Set of cells, moves: Set of names }; trace keeps the way, edges keeps every step */
	function flood(world, starts, { trace = false, edges = null } = {}) {
		const seen = new Uint8Array(TILES * 32), tiles = new Uint8Array(TILES), parent = trace ? new Map() : null, q = [];
		const barred = p => world.shut.has(cell(...p));
		const push = (p, e, s, from) => {
			const c = cell(...p), k = c * 32 + e * 2 + s; edges?.push(from, k); if (seen[k]) return;
			seen[k] = 1; tiles[c] = 1; q.push([p, e, s, k]); parent?.set(k, from);
		};
		const enter = (p, e, s, from) => { const t = E(p); push(p, t === 15 ? e : t, s, from); };
		const through = (p, from) => { const w = warpOf(p), to = [w.m, w.x, w.y]; if (!barred(to)) enter(to, 0, 0, from); };
		/** one press of a key: [tile, height, on the water, up a waterfall] or null */
		const step = (p, e, s, dir) => {
			const [dx, dy] = DIRS[dir], n = at(p[0], p[1] + dx, p[2] + dy);
			if ((n && B(n) === JUMP[dir]) || B(p) === JUMP[dir]) {
				const l = at(p[0], p[1] + 2 * dx, p[2] + 2 * dy);
				if (l && open(l) && !barred(l)) return [l, e, water(l) ? 1 : s && E(l) === 15 && e === 1 ? 1 : 0];
			}
			if (!n || barred(n)) return null;
			const wet = water(n);
			if (!open(n) && !wet) return null;
			if (!s && wet) return world.moves.has('SURF') ? [n, e, 1] : null;          // out from any bank
			if ((wallOf(B(p)) & EDGE[dir][0]) || (wallOf(B(n)) & EDGE[dir][1])) return null;
			if (!s) {
				const t = E(n);
				if (e && e !== 15 && t && t !== 15 && t !== e && !water(p) && !warpOf(n)) return null;
				if (dir === 'up' && B(n) === 0xD0) return null;          // a slope that only a bicycle climbs
			} else if (B(n) === 0x13 && dir !== 'down') {
				if (!world.moves.has('WATERFALL')) return null;
				let c = n, o; while ((o = at(c[0], c[1] + dx, c[2] + dy)) && B(o) === 0x13) c = o;
				return o && (water(o) || open(o)) && !barred(o) ? [o, e, water(o) ? 1 : 0, true] : null;
			}
			return [n, e, s && (wet || (e === 1 && E(n) === 15)) ? 1 : 0];
		};
		/** ice, currents and slopes carry you on until they let go */
		const settle = (p, e, s, dir) => {
			const on = new Set();
			for (;;) {
				const t = E(p); if (t !== 15) e = t;
				if (warpOf(p) && !isArrow(B(p))) return [p, e, s];
				tiles[cell(...p)] = 1;
				const b = B(p); let d = null;
				if (b === 0x20 || b === 0x48) d = dir; else if (b >= 0x40 && b <= 0x47) d = SIDE[(b - 0x40) & 3];
				else if (s && b >= 0x50 && b <= 0x53) d = SIDE[b - 0x50]; else if ((s && b === 0x13) || b === 0xD0) d = 'down';
				const k = cell(...p) + ':' + d + e + s;
				if (!d || on.has(k)) return [p, e, s];
				on.add(k);
				const r = step(p, e, s, d); if (!r) return [p, e, s];
				[p, e, s] = r; dir = d;
			}
		};
		for (const p of starts) enter(p, 0, water(p) ? 1 : 0, -1);
		for (let i = 0; i < q.length; i++) {
			const [p, e, s, k] = q[i];
			for (const to of world.links?.get(cell(...p)) || []) if (!barred(to)) enter(to, 0, 0, k);
			for (const dir of SIDE) {
				if (warpOf(p) && B(p) === ARROW[dir]) { through(p, k); continue; }
				const r = step(p, e, s, dir); if (!r) continue;
				const [n, ne, ns] = r[3] ? r : settle(r[0], r[1], r[2], dir);
				if (warpOf(n) && !isArrow(B(n))) { tiles[cell(...n)] = 1; through(n, k); } else enter(n, ne, ns, k);
			}
		}
		return { tiles, parent };
	}

	// ---------- the story ----------
	const markTile = (m, n) => m.L.spots[n] || m.L.doors[n]?.at[0];
	/** 'Map', 'Map mark' or 'Map x y': is it reached, or (near) a tile beside it? */
	const got = (f, what, near = false) => {
		const [n, a, b] = what.split(' '), m = map(n);
		if (a == null) return f.tiles.subarray(m.off, m.off + m.w * m.h).includes(1);
		const p = b != null ? [+a, +b] : markTile(m, a); if (!p) throw new Error('no mark ' + what);
		return [[0, 0], ...(near ? NEAR : [])].some(([dx, dy]) => { const x = p[0] + dx, y = p[1] + dy; return x >= 0 && y >= 0 && x < m.w && y < m.h && f.tiles[cell(m, x, y)] === 1; });
	};
	const steps = STORY.steps.map((s, i) => {
		const own = n => n === 'choke-' + s.id || n.startsWith(`choke-${s.id}-`), fill = new Set(), parts = [];
		for (const m of maps) {
			for (const [n, [x, y]] of Object.entries(m.L.spots)) if (own(n)) { fill.add(cell(m, x, y)); parts.push([cell(m, x, y)]); }
			for (const [n, [x0, y0, x1, y1]] of Object.entries(m.L.areas)) if (own(n)) { const l = []; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) l.push(cell(m, x, y)); l.forEach(c => fill.add(c)); parts.push(l); }
		}
		return { ...s, n: i + 1, fill: [...fill], parts };
	});
	const ids = steps.map(s => s.id);
	for (const m of maps) for (const n of [...Object.keys(m.L.spots), ...Object.keys(m.L.areas)]) if (n.startsWith('choke-') && !ids.some(i => n === 'choke-' + i || n.startsWith(`choke-${i}-`))) groundFaults.push(`${m.name}: ${n} is no step of chokes.json`);
	const links = (STORY.links || []).flatMap(l => {
		const [a, b] = [l.from, l.to].map(s => {
			const [n, mark] = s.split(' '), m = byName.get(STORY.prefix + n); if (!m) return null;          // another region's
			const p = markTile(m, mark); if (!p) groundFaults.push(`${m.name}: no mark ${mark} for the ${l.kind || 'link'} ${l.from} - ${l.to}`);
			return p ? [m, ...p] : null;
		});
		return a && b ? [{ a, b, open: l.open, list: l.list }, { a: b, b: a, open: l.open, list: l.list }] : [];
	});
	const linksOf = n => {
		const out = new Map(), here = new Set((steps[n - 1]?.fill || []).map(mapAt));
		for (const { a, b, open, list } of links) if (open < n || (open === n && !list && here.has(a[0]))) out.set(cell(...a), [...(out.get(cell(...a)) || []), b]);
		return out;
	};
	const start = () => { const [n, mark] = STORY.start.split(' '), m = map(n); return [[m, ...markTile(m, mark)]]; };
	/** the world while step n is played; one past the last when all is done */
	const world = n => {
		const all = { ...STORY.rides, ...STORY.moves }, moves = new Set(Object.keys(all).filter(k => all[k] < n)), shut = new Set(steps.filter(s => s.n >= n).flatMap(s => s.fill));
		for (const m of maps) for (const b of m.plan?.blocks || []) if (!moves.has(NEEDS[b.what])) shut.add(cell(m, b.x, b.y));
		return { shut, moves, links: linksOf(n) };
	};
	/** the tiles of the open world from which there is no way back to the start, by map */
	const shutIn = () => {
		const e = [], back = new Map(); flood(world(steps.length + 1), start(), { edges: e });
		for (let i = 2; i < e.length; i += 2) if (e[i] >= 0) { let l = back.get(e[i + 1]); if (!l) back.set(e[i + 1], l = []); l.push(e[i]); }
		const home = new Set([e[1]]), all = new Set(), out = {}; for (const c of home) for (const b of back.get(c) || []) home.add(b);
		for (let i = 1; i < e.length; i += 2) all.add(e[i] >> 5);
		const ok = new Set([...home].map(c => c >> 5)); for (const c of all) if (!ok.has(c)) (out[short(mapAt(c))] ??= []).push(tileName(c).split(' ')[1]);
		return out;
	};
	const roadTo = (f, what) => {
		const [n, a, b] = what.split(' '), m = map(n), p = b != null ? [+a, +b] : a != null ? markTile(m, a) : null, out = []; let k = null, cur = '';
		for (const q of f.parent.keys()) { const c = q >> 5; if (p ? c === cell(m, ...p) : c >= m.off && c < m.off + m.w * m.h) { k = q; break; } }
		for (; k != null && k !== -1; k = f.parent.get(k)) out.push([...tileName(k >> 5).split(' '), k & 1]);
		return out.reverse().map(([mn, xy, wet]) => { const s = (mn !== cur ? `\n    ${mn}: ` : ' ') + xy + (wet ? '~' : ''); cur = mn; return s; }).join('');
	};
	/** Two necks of one step may stand in a row on one road, and a neck may hold what an earlier step keeps shut: is this tile what shuts
	 *  something at its own step, or at the earlier step that holds the map it stands on, with some of its step's other necks open? */
	const holds = (s, c) => {
		const others = s.parts.filter(p => !p.includes(c)); if (others.length > 6) return false;
		for (let n = s.n; n > 0; n--) if (n === s.n || s.fill.some(o => steps[n - 1].beyond.includes(short(mapAt(o))))) for (let bits = n === s.n ? 1 : 0; bits < 1 << others.length; bits++) {
			const w = world(n); others.forEach((p, i) => { if (bits >> i & 1) for (const o of p) w.shut.delete(o); });
			const past = () => { const f = flood(w, start()); return steps[n - 1].beyond.some(b => got(f, b)); };
			if (past()) continue;
			w.shut.delete(c); if (past()) return true;
		}
		return false;
	};
	/** the far side of a door that is shut from both sides: the neck before its other end holds */
	const farSide = (s, c) => {
		const m = mapAt(c), i = c - m.off, beside = (q, x, y) => NEAR.map(([dx, dy]) => cell(q, x + dx, y + dy));
		return NEAR.some(([dx, dy]) => { const w = m.warp.get(i + dx + dy * m.w); return w && beside(w.m, w.x, w.y).some(o => s.fill.includes(o) && mapAt(o) !== m && holds(s, o)); });
	};
	/** Every step, checked. Per step the lists of what is wrong; all empty is good. */
	function check() {
		const at = []; for (let n = 1; n <= steps.length + 1; n++) at[n] = flood(world(n), start());
		const rows = steps.map(s => {
			const now = at[s.n], then = at[s.n + 1], needless = [];
			// each of its tiles is needed: left open alone, it lets you past
			for (const c of s.fill) { const w = world(s.n); w.shut.delete(c); const f = flood(w, start()); if (!s.beyond.some(b => got(f, b)) && !holds(s, c) && !farSide(s, c)) needless.push(tileName(c)); }
			return { id: s.id, n: s.n, fill: s.fill.length, goalNotReached: s.goal.filter(g => !got(now, g, true)), leaks: s.beyond.filter(b => got(now, b)), staysShut: s.beyond.filter(b => !got(then, b)), needless };
		});
		const first = new Map(); for (let n = 1; n < at.length; n++) for (const m of maps) if (!first.has(m) && got(at[n], m.name)) first.set(m, n - 1);
		return { rows, never: maps.filter(m => !first.has(m)).map(short), opens: Object.entries(STORY.opens || {}).map(([n, want]) => ({ map: n, want, is: first.get(map(n)) ?? null })).filter(o => o.want !== o.is), shutIn: shutIn(), letsOut: STORY.letsOut || {} };
	}
	return { region, atlas: ATLAS, story: STORY, maps, placeOfId, map, short, groundFaults, steps, start, world, flood, got, check, roadTo, tileName, cell, at, open, water, height: E };
}

/** what is wrong, in words */
export function faults(ground, r = ground.check()) {
	const out = [...ground.groundFaults];
	for (const s of r.rows) {
		const say = (list, what) => { if (list.length) out.push(`step ${s.n} ${s.id}: ${what}: ${list.join(', ')}`); };
		const own = ground.steps[s.n - 1], byWord = own.open || (own.necks?.length && own.necks.every(k => k.kind === 'list'));          // a step that shuts nothing, or whose only gate is what a desk sells
		if (!s.fill && !byWord) out.push(`step ${s.n} ${s.id}: no mark or area choke-${s.id} on any map`);
		say(s.goalNotReached, 'its goal cannot be reached'); say(s.leaks, 'there is a way round to'); say(s.staysShut, 'still out of reach when it is done'); say(s.needless, 'shuts nothing');
	}
	if (r.never.length) out.push('never reached: ' + r.never.join(', '));
	for (const o of r.opens) out.push(`${o.map} should open after step ${o.want}, not after ${o.is}`);
	for (const [m, l] of Object.entries(r.shutIn)) if (!r.letsOut[m]) out.push(`${m}: no way back from ${l.length} tiles, first ${l.slice(0, 4).join(' ')}`);
	for (const m of Object.keys(r.letsOut)) if (!r.shutIn[m]) out.push(`${m} is listed in letsOut, but one can walk out of it`);
	return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const argv = process.argv.slice(2), region = argv[0], val = f => argv.includes(f) ? argv[argv.indexOf(f) + 1] : null;
	if (!region || region.startsWith('--')) { console.log('node tools/regions/flood.mjs <REGION> [--why STEP | --behaviours [--overlay DIR]]'); process.exit(2); }
	if (argv.includes('--behaviours')) {
		const f = path.join(groundDir(region), 'tile_behaviours.json'); fs.writeFileSync(f, writeBehaviours(readBehaviours(region, [...(val('--overlay') || '').split(path.delimiter), path.join(ROOT, 'overworld/data')].filter(Boolean)))); console.log('wrote ' + f);
	} else {
		const g = loadGround(region), why = +val('--why');
		if (why) {
			const s = g.steps[why - 1], f = g.flood(g.world(why), g.start(), { trace: true });
			for (const b of s.beyond) console.log(g.got(f, b) ? `the way to ${b}${g.roadTo(f, b)}` : `${b} is out of reach`);
		} else {
			const r = g.check(), bad = faults(g, r);
			for (const s of r.rows) console.log(`${s.goalNotReached.length + s.leaks.length + s.staysShut.length + s.needless.length || bad.some(b => b.startsWith(`step ${s.n} `)) ? 'BAD' : 'ok '} ${String(s.n).padStart(2)} ${s.id.padEnd(10)} ${s.fill} tiles`);
			for (const [m, l] of Object.entries(r.shutIn)) if (r.letsOut[m]) console.log(`${m}: a script lets you out of ${l.length} tiles (${r.letsOut[m]})`);
			for (const b of bad) console.log('FAIL: ' + b);
			console.log(`${g.maps.length} maps, ${r.rows.length} steps, ${bad.length} faults`); process.exitCode = bad.length ? 1 : 0;
		}
	}
}
