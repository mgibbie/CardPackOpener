// descent/js/gen.js — builds a Rootworks level from a seed (Plans/DESCENT_PLAN.md section 2).
//
//   1. walk a way through a 4 x 4 grid of rooms, from the top row to the bottom row
//   2. give every room a hand-made template of the kind its place needs (rooms.js), mirrored half the time
//   3. fill the templates' slots with chunks, roll the clutter, hang vines
//   4. put the entrance in the first room and the exit in the last, and CHECK the exit can be reached (reach() below);
//      a level that fails is thrown away and built again from the next sub-seed
//   5. the back layer: 1-3 layer doors on reachable floor, each with a small space carved behind it; two of them may
//      be joined by a tunnel; one may be a tollkeeper's stall (always on levels 2 and 4)
//   6. what is in it: things, creatures, gold (on floors, in pots, in veins), a chest, a key and its lockbox, a
//      shrine, a lost companion, and once a run the cave strider
//
// Everything is drawn from named streams of the run's seed (site/plat/rng.js), so a seed and a level number always
// give the same level.
import { Grid } from '../../site/plat/grid.js';
import { streams } from '../../site/plat/rng.js';
import { EMPTY, ROCK, BORDER, LADDER, VINE, PLATFORM, SPIKES, ARROW_L, ARROW_R, CRUMBLE, GOLD, VENT, PRESS, SLAB, isSolid, isClimb, isLedge } from './tiles.js';
import { RW, RH, ROOMS, CISTERN_ROOMS, FORGE_ROOMS, VAULT_ROOMS, CHUNKS, BACK_ROOMS } from './rooms.js';

/** Each area's rooms. (The Rootworks' levels are built exactly as before areas existed: old replays depend on it.) */
export const AREA_ROOMS = { roots: ROOMS, cisterns: CISTERN_ROOMS, forge: FORGE_ROOMS, vaults: VAULT_ROOMS, archive: VAULT_ROOMS };
export const MAGMA_TILES = 60;   // tiles of magma a Forge level starts with, at most
export const WATER_TILES = 75;   // tiles of water a level starts with, at most (liquid.js caps its drops at 1,200)

export const COLS = 4, ROWS = 4;
export const LEVEL_W = COLS * RW + 2, LEVEL_H = ROWS * RH + 2;   // + the border
const CH = { '#': ROCK, '.': EMPTY, 'H': LADDER, 'v': VINE, '=': PLATFORM, 'w': EMPTY, 'm': EMPTY, 'F': VENT, 'P': PRESS, 'S': SLAB, 'A': EMPTY, 'g': EMPTY };

// ---------------------------------------------------------------- reach(): where can the adventurer get to?
// A careful model of the controller (move.js): it only allows moves the adventurer can certainly make, so a level it
// passes can be finished. Cells are named by the tile the feet are in.
//   walk and crawl; step or fall off an edge; jump up 1-2 tiles (3 with a ledge grab on rock); jump a gap of up to
//   3 tiles (the controller manages 4); climb ladders and vines; drop through a platform.
// Spikes kill whoever LANDS on them, so a spiked cell is only ever walked into: never jumped onto, never fallen onto.
const MAX_UP = 3, MAX_GAP = 3;
export function reach(g, sx, sy, avoid) {
	const W = g.w, H = g.h, seen = new Uint8Array(W * H * 2), queue = [];   // [cell * 2 + kind]: kind 0 = on a floor, 1 = on a ladder
	const open = (x, y) => !isSolid(g.get(x, y)) && !(avoid && avoid.has(x + ',' + y));   // (avoid: tiles of magma)
	const floor = (x, y) => isSolid(g.get(x, y + 1)) || isLedge(g, x, y + 1);
	const tall = (x, y) => open(x, y) && open(x, y - 1);
	const put = (x, y, kind) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 2 + kind; if (!seen[i]) { seen[i] = 1; queue.push(i); } };
	const spiked = (x, y) => g.get(x, y) === SPIKES;
	/** Landing at (x, y) from the air: not on spikes. */
	const land = (x, y) => { if (!spiked(x, y)) put(x, y, 0); };
	/** From the air at (x, y): straight down to the first floor. */
	const fall = (x, y) => { while (y < H && !floor(x, y)) { y++; if (!open(x, y)) return; } if (y < H) land(x, y); };
	put(sx, sy, 0);
	while (queue.length) {
		const i = queue.pop(), kind = i & 1, cell = i >> 1, x = cell % W, y = (cell - x) / W;
		if (kind === 1) {   // on a ladder or vine
			if (isClimb(g.get(x, y - 1))) put(x, y - 1, 1);
			else if (tall(x, y - 1) && isLedge(g, x, y)) put(x, y - 1, 0);   // off the top, onto its top tile
			if (isClimb(g.get(x, y + 1))) put(x, y + 1, 1);
			else if (floor(x, y)) put(x, y, 0);   // (climbed down onto it: not a landing)
			else if (open(x, y + 1)) fall(x, y + 1);
			for (const d of [-1, 1]) if (tall(x + d, y)) { if (floor(x + d, y)) land(x + d, y); else fall(x + d, y); }
			continue;
		}
		const up = tall(x, y);   // room to stand (else: crawling)
		if (isClimb(g.get(x, y))) put(x, y, 1);
		if (up && isClimb(g.get(x, y - 1))) put(x, y - 1, 1);
		if (!isSolid(g.get(x, y + 1)) && isLedge(g, x, y + 1)) {   // standing on a platform or a ladder's top: down through it
			if (isClimb(g.get(x, y + 1))) put(x, y + 1, 1); else fall(x, y + 1);
		}
		for (const d of [-1, 1]) {
			const nx = x + d;
			if (open(nx, y)) { if (floor(nx, y)) put(nx, y, 0); else fall(nx, y); }
			if (!up) continue;
			// straight up onto a step beside you
			for (let k = 1; k <= MAX_UP; k++) {
				if (!open(x, y - 1 - k)) break;   // no room to rise that far
				if (tall(nx, y - k) && floor(nx, y - k) && (k < 3 || isSolid(g.get(nx, y - k + 1)))) land(nx, y - k);
			}
			// over a gap, landing level or 1 tile higher
			if (!open(x, y - 2)) continue;
			for (let dist = 2; dist <= MAX_GAP + 1; dist++) {
				const mx = x + d * (dist - 1), tx = x + d * dist;
				if (!(open(mx, y) && open(mx, y - 1) && open(mx, y - 2))) break;   // the arc is blocked from here on
				if (tall(tx, y) && open(tx, y - 2) && floor(tx, y)) land(tx, y);
				if (dist <= 3 && open(x, y - 3) && open(mx, y - 3) && tall(tx, y - 1) && open(tx, y - 3) && floor(tx, y - 1)) land(tx, y - 1);
			}
		}
	}
	return { on: (x, y) => x >= 0 && y >= 0 && x < W && y < H && seen[(y * W + x) * 2] === 1, onLadder: (x, y) => x >= 0 && y >= 0 && x < W && y < H && seen[(y * W + x) * 2 + 1] === 1, tall };
}

// ---------------------------------------------------------------- rooms
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

/** A template's rows with its slots filled and its clutter rolled -> rows of only # . H v = */
export function fillRoom(rows, rng) {
	const cells = rows.map((r) => [...r]);
	for (let y = 0; y < cells.length; y++) for (let x = 0; x < cells[y].length; x++) {
		const c = cells[y][x];
		if (c === '?') cells[y][x] = rng.chance(1, 2) ? '#' : '.';
		else if (c === '1' && (x === 0 || rows[y][x - 1] !== '1') && (y === 0 || rows[y - 1][x] !== '1')) {
			const chunk = rng.chance(1, 2) ? mirror(rng.pick(CHUNKS)) : rng.pick(CHUNKS);
			for (let cy = 0; cy < chunk.length; cy++) for (let cx = 0; cx < chunk[cy].length; cx++) cells[y + cy][x + cx] = chunk[cy][cx];
		}
	}
	return cells.map((r) => r.join(''));
}
/** Writes a room into a grid. `water` (optional) collects its tiles of water: [{ x, y, k: 0 }]. */
export const stamp = (g, rows, x0, y0, water) => rows.forEach((r, y) => [...r].forEach((c, x) => { g.set(x0 + x, y0 + y, CH[c]); if ((c === 'w' || c === 'm') && water) water.push({ x: x0 + x, y: y0 + y, k: c === 'm' ? 1 : 0 }); else if ((c === 'A' || c === 'g') && water) water.push({ x: x0 + x, y: y0 + y, k: c === 'A' ? 2 : 3 }); }));

/** The way through: a list of { c, r } from a room in the top row to a room in the bottom row. */
function walkPath(rng) {
	let c = rng.int(COLS), r = 0, dir = rng.chance(1, 2) ? 1 : -1;
	const path = [{ c, r }];
	for (;;) {
		// mostly keep going sideways; sometimes turn; sometimes (or at a wall) go down
		const roll = rng.int(10);
		if (roll < 2) dir = -dir;
		const down = roll >= 7 || c + dir < 0 || c + dir >= COLS;
		if (down) { if (r === ROWS - 1) return path; r++; dir = rng.chance(1, 2) ? 1 : -1; }
		else if (path.some((q) => q.c === c + dir && q.r === r)) { if (r === ROWS - 1) return path; r++; }   // would double back: go down instead
		else c += dir;
		path.push({ c, r });
	}
}

function build(seed, level, attempt, area) {
	const S = streams(seed), rng = S('level:' + level + ':' + attempt), SET = AREA_ROOMS[area];
	let liquids = [];
	const front = new Grid(LEVEL_W, LEVEL_H, { fill: EMPTY, outside: BORDER });
	for (let x = 0; x < LEVEL_W; x++) { front.set(x, 0, BORDER); front.set(x, LEVEL_H - 1, BORDER); }
	for (let y = 0; y < LEVEL_H; y++) { front.set(0, y, BORDER); front.set(LEVEL_W - 1, y, BORDER); }
	const path = walkPath(rng), at = (c, r) => path.findIndex((q) => q.c === c && q.r === r);
	const rooms = [];
	for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
		const i = at(c, r);
		let kind = 'side';
		if (i >= 0) {
			const top = i > 0 && path[i - 1].r === r - 1, bottom = i < path.length - 1 && path[i + 1].r === r + 1;
			kind = top && bottom ? 'shaft' : top ? 'land' : bottom ? 'drop' : 'corridor';
		}
		const n = rng.int(SET[kind].length), flip = rng.chance(1, 2);
		const rows = fillRoom(flip ? mirror(SET[kind][n]) : SET[kind][n], rng);
		stamp(front, rows, 1 + c * RW, 1 + r * RH, liquids);
		rooms.push({ c, r, kind, n, flip, step: i });
	}
	const marks = liquids.filter((q) => q.k >= 2);   // (the Vaults: where armour may stand, where treasure lies)
	if (marks.length) liquids = liquids.filter((q) => q.k < 2);
	// vines: now and then, from a roof with room under it
	for (let y = 2; y < LEVEL_H - 4; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		if (front.get(x, y) !== EMPTY || front.get(x, y - 1) !== ROCK || !rng.chance(1, 28)) continue;
		let len = 0;
		while (len < 4 && front.get(x, y + len) === EMPTY && front.get(x, y + len + 1) === EMPTY) len++;
		if (len >= 2) { const n = rng.range(2, len); for (let k = 0; k < n; k++) front.set(x, y + k, VINE); }
	}
	// the entrance: a place to stand in the first room; the exit: one in the last room that can be reached
	if (area === 'forge' && liquids.length > MAGMA_TILES) { S('magma:' + level + ':' + attempt).shuffle(liquids); liquids = liquids.slice(0, MAGMA_TILES); }   // (a pool may then start part full)
	const hot = new Set(liquids.filter((q) => q.k === 1).map((q) => q.x + ',' + q.y));   // tiles of magma: nothing is put there, and the way never goes through them
	const spots = (room) => {
		const out = [], x0 = 1 + room.c * RW, y0 = 1 + room.r * RH;
		for (let y = y0 + 1; y < y0 + RH; y++) for (let x = x0 + 1; x < x0 + RW - 1; x++) {
			if (front.get(x, y) === EMPTY && front.get(x, y - 1) === EMPTY && front.get(x, y + 1) === ROCK && front.get(x - 1, y + 1) === ROCK && front.get(x + 1, y + 1) === ROCK && !hot.has(x + ',' + y)) out.push({ x, y });
		}
		return out;
	};
	const first = rooms.find((q) => q.step === 0), last = rooms.find((q) => q.step === path.length - 1);
	const ins = spots(first);
	if (!ins.length) return null;
	const entrance = rng.pick(ins);
	// ---- traps (before the check: the way to the exit must not need a landing on spikes)
	const zrng = S('traps:' + level + ':' + attempt), traps = [];
	const awayFrom = (x, y, d) => Math.abs(x - entrance.x) + Math.abs(y - entrance.y) > d;
	{
		// spikes: 2-5 floor cells (level 1 has fewer), some in pairs
		const cells = [];
		for (let y = 3; y < LEVEL_H - 1; y++) for (let x = 3; x < LEVEL_W - 3; x++) if (front.get(x, y) === EMPTY && front.get(x, y - 1) === EMPTY && front.get(x, y + 1) === ROCK && awayFrom(x, y, 5)) cells.push({ x, y });
		zrng.shuffle(cells);
		const n = Math.min(cells.length, zrng.range(level === 1 ? 1 : 2, level === 1 ? 3 : 5));
		for (let i = 0; i < n; i++) {
			const c = cells[i];
			front.set(c.x, c.y, SPIKES);
			if (zrng.chance(1, 2) && front.get(c.x + 1, c.y) === EMPTY && front.get(c.x + 1, c.y - 1) === EMPTY && front.get(c.x + 1, c.y + 1) === ROCK && awayFrom(c.x + 1, c.y, 5)) front.set(c.x + 1, c.y, SPIKES);
		}
		// arrow traps: 0-2, a wall block at walking height with a clear run of 4+ tiles in front of it
		const walls = [];
		for (let y = 3; y < LEVEL_H - 2; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
			if (front.get(x, y) !== ROCK) continue;
			for (const dir of [-1, 1]) {
				let run = 0;
				while (run < 6 && front.get(x + dir * (run + 1), y) === EMPTY && front.get(x + dir * (run + 1), y + 1) === ROCK) run++;
				if (run >= 4 && awayFrom(x, y, 8)) walls.push({ x, y, dir });
			}
		}
		zrng.shuffle(walls);
		const na = Math.min(walls.length, level === 1 ? zrng.range(0, 1) : zrng.range(0, 2));
		for (let i = 0; i < na; i++) { const t = walls[i]; if (front.get(t.x, t.y) !== ROCK) continue; front.set(t.x, t.y, t.dir > 0 ? ARROW_R : ARROW_L); traps.push({ x: t.x, y: t.y, l: 0, dir: t.dir, armed: 1 }); }
		// crumbling ledges: up to 3 thin ones (air over them and under them)
		const thin = [];
		for (let y = 3; y < LEVEL_H - 3; y++) for (let x = 3; x < LEVEL_W - 3; x++) if (front.get(x, y) === ROCK && front.get(x, y - 1) === EMPTY && front.get(x, y - 2) === EMPTY && front.get(x, y + 1) === EMPTY && awayFrom(x, y, 4)) thin.push({ x, y });
		zrng.shuffle(thin);
		const nc = Math.min(thin.length, zrng.range(0, 3));
		for (let i = 0; i < nc; i++) front.set(thin[i].x, thin[i].y, CRUMBLE);
	}
	const R = reach(front, entrance.x, entrance.y, hot);
	const outs = spots(last).filter((s) => R.on(s.x, s.y) && (first !== last || Math.abs(s.x - entrance.x) >= 4));
	if (!outs.length) return null;
	const exit = rng.pick(outs);

	// ---- the back layer: all rock, with a space carved behind each layer door
	const back = new Grid(LEVEL_W, LEVEL_H, { fill: ROCK, outside: BORDER });
	for (let x = 0; x < LEVEL_W; x++) { back.set(x, 0, BORDER); back.set(x, LEVEL_H - 1, BORDER); }
	for (let y = 0; y < LEVEL_H; y++) { back.set(0, y, BORDER); back.set(LEVEL_W - 1, y, BORDER); }
	const brng = S('back:' + level + ':' + attempt), doors = [];
	const want = brng.range(1, 3), pool = brng.shuffle(rooms.slice());
	for (const room of pool) {
		if (doors.length >= want) break;
		const here = spots(room).filter((s) => R.on(s.x, s.y) && s.x >= 6 && s.x < LEVEL_W - 6 && s.y >= 6
			&& Math.abs(s.x - entrance.x) + Math.abs(s.y - entrance.y) > 3 && Math.abs(s.x - exit.x) + Math.abs(s.y - exit.y) > 3
			&& doors.every((d) => Math.abs(d.x - s.x) + Math.abs(d.y - s.y) > 8));
		if (here.length) doors.push({ ...brng.pick(here), kind: '' });
	}
	if (!doors.length) return null;
	const carve = (x, y, v) => { if (x > 0 && y > 0 && x < LEVEL_W - 1 && y < LEVEL_H - 1) back.set(x, y, v); };
	// a tollkeeper's stall behind the last door: 10 tiles long, 3 high, two crates of goods, the keeper at the far end
	let shop = null;
	const shopDoor = level === 2 || level === 4 || level === 6 || level === 9 || brng.chance(1, 4) ? doors[doors.length - 1] : null;
	const inStall = (x, y, pad) => !!shop && x >= shop.x0 - pad && x <= shop.x1 + pad && y >= shop.y0 - pad && y <= shop.y1 + 1 + pad;
	if (shopDoor) {
		const d = shopDoor, dir = d.x + 11 <= LEVEL_W - 2 ? 1 : -1;
		d.kind = 'stall';
		shop = { x0: Math.min(d.x - dir, d.x + dir * 9), x1: Math.max(d.x - dir, d.x + dir * 9), y0: d.y - 2, y1: d.y, dir, goods: brng.shuffle(['bombs', 'ropes', 'tonic', 'soles', 'antidote']).slice(0, 2) };
		if (doors.some((o) => o !== d && inStall(o.x, o.y, 2))) return null;   // another door would open into it: build the level again
	}
	for (const d of doors) {
		if (d === shopDoor) continue;
		const room = brng.pick(BACK_ROOMS), rows = brng.chance(1, 2) ? mirror(room.rows) : room.rows;
		d.kind = room.kind;
		const dy = rows.length - 1, dx = rows[dy].indexOf('D');
		rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') carve(d.x - dx + x, d.y - dy + y, c === 'D' ? EMPTY : CH[c]); }));
		carve(d.x, d.y, EMPTY); carve(d.x, d.y - 1, EMPTY);
		if (back.get(d.x, d.y + 1) !== BORDER) back.set(d.x, d.y + 1, ROCK);
	}
	// a tunnel joins the first two doors, 2 times in 3: a crawl along the lower door's row, a ladder up to the higher one
	let tunnel = null;
	const tunnelPair = doors.length >= 2 && doors[0] !== shopDoor && doors[1] !== shopDoor ? (doors[0].y >= doors[1].y ? [doors[0], doors[1]] : [doors[1], doors[0]]) : null;
	let tunnelClear = !!tunnelPair;
	if (tunnelPair && shop) {   // not through the stall
		const [lo, hi] = tunnelPair;
		for (let x = Math.min(lo.x, hi.x); x <= Math.max(lo.x, hi.x); x++) if (inStall(x, lo.y, 1)) tunnelClear = false;
		for (let y = hi.y; y <= lo.y; y++) if (inStall(hi.x, y, 1)) tunnelClear = false;
	}
	if (tunnelClear && brng.chance(2, 3)) {
		const [lo, hi] = tunnelPair;
		for (let x = Math.min(lo.x, hi.x); x <= Math.max(lo.x, hi.x); x++) { carve(x, lo.y, EMPTY); if (back.get(x, lo.y + 1) !== BORDER) carve(x, lo.y + 1, ROCK); }
		for (let y = hi.y + 1; y <= lo.y; y++) carve(hi.x, y, LADDER);
		carve(hi.x, hi.y, EMPTY); carve(hi.x, hi.y - 1, EMPTY);
		if (hi.y === lo.y) carve(hi.x, hi.y, EMPTY);
		tunnel = [doors.indexOf(lo), doors.indexOf(hi)];
		doors[tunnel[0]].kind = doors[tunnel[1]].kind = 'tunnel';
	}
	// the stall, last of all: nothing cuts into it
	if (shop) {
		for (let x = shop.x0; x <= shop.x1; x++) { for (let yy = shop.y0; yy <= shop.y1; yy++) carve(x, yy, EMPTY); if (back.get(x, shop.y1 + 1) !== BORDER) back.set(x, shop.y1 + 1, ROCK); }
	}
	// whatever was carved after it, every door still has head room and a floor
	for (const d of doors) {
		if (isSolid(back.get(d.x, d.y))) back.set(d.x, d.y, EMPTY);
		if (isSolid(back.get(d.x, d.y - 1))) back.set(d.x, d.y - 1, EMPTY);
		if (!isSolid(back.get(d.x, d.y + 1)) && !isLedge(back, d.x, d.y + 1)) back.set(d.x, d.y + 1, PLATFORM);   // (boards: a tunnel may run under it)
	}
	// ---- things: rocks, pots and skulls on reachable floor, pots hung from vines, a few cave rats
	const trng = S('things:' + level + ':' + attempt), things = [];
	const near = (a, b, d) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= d;
	const cells = [];
	for (let y = 2; y < LEVEL_H - 1; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		const c = { x, y };
		if (front.get(x, y) === EMPTY && front.get(x, y - 1) === EMPTY && front.get(x, y + 1) === ROCK && R.on(x, y) && !hot.has(x + ',' + y) && !near(c, entrance, 2) && !near(c, exit, 1) && !doors.some((d) => near(c, d, 1))) cells.push(c);
	}
	trng.shuffle(cells);
	const nItems = Math.min(cells.length, trng.range(8, 14));
	for (let i = 0; i < nItems; i++) things.push({ k: ['rock', 'pot', 'skull'][trng.weighted([4, 4, 2])], x: cells[i].x, y: cells[i].y, hang: 0 });
	const far = cells.slice(nItems).filter((c) => !near(c, entrance, 10)), nRats = Math.min(far.length, trng.range(2, 4));
	for (let i = 0; i < nRats; i++) things.push({ k: 'rat', x: far[i].x, y: far[i].y, hang: 0 });
	// a maw toad: sometimes on level 1, always after
	if (far.length > nRats && (level > 1 || trng.chance(1, 3))) things.push({ k: 'maw', x: far[nRats].x, y: far[nRats].y, hang: 0 });
	// under roofs with room below: gloomwings roosting, threadlings on their threads
	const roofs = [];
	for (let y = 2; y < LEVEL_H - 5; y++) for (let x = 3; x < LEVEL_W - 3; x++) {
		if (front.get(x, y) === EMPTY && front.get(x, y - 1) === ROCK && front.get(x, y + 1) === EMPTY && front.get(x, y + 2) === EMPTY && front.get(x, y + 3) === EMPTY && !near({ x, y }, entrance, 8)) roofs.push({ x, y });
	}
	trng.shuffle(roofs);
	const nWings = Math.min(roofs.length, trng.range(level === 1 ? 0 : 1, level + 1)), nSpiders = Math.min(Math.max(0, roofs.length - nWings), trng.range(level === 1 ? 0 : 1, level));
	for (let i = 0; i < nWings; i++) things.push({ k: 'wing', x: roofs[i].x, y: roofs[i].y, hang: 0, roof: 1 });
	for (let i = nWings; i < nWings + nSpiders; i++) things.push({ k: 'spider', x: roofs[i].x, y: roofs[i].y + 1, hang: 0, roof: 2 });
	for (let y = 2; y < LEVEL_H - 3; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		if (front.get(x, y) === VINE && front.get(x, y + 1) === EMPTY && front.get(x, y + 2) === EMPTY && trng.chance(1, 3)) things.push({ k: 'pot', x, y: y + 1, hang: 1 });
	}
	// ---- stage 4: the stall's goods, gold, a chest, a key and its lockbox, a shrine, a companion, the strider
	const PRICE = { bombs: 1500, ropes: 1000, tonic: 2500, soles: 4000, antidote: 800 };
	if (shop) {
		const d = shopDoor;
		shop.goods.forEach((it, i) => things.push({ k: 'item', x: d.x + shop.dir * (3 + i * 2), y: d.y, layer: 1, hang: 0, more: { it, price: PRICE[it] + (level - 1) * 250, shop: 1 } }));
		things.push({ k: 'keeper', x: d.x + shop.dir * 8, y: d.y, layer: 1, hang: 0 });
	}
	for (const t of things) if (t.k === 'pot') t.more = { ...(t.more || {}), loot: [0, 1, 2, 3][trng.weighted([4, 4, 1, 1])] };
	let spare = far.slice(nRats + 1), shrine = null;
	const take = () => spare.shift() || null;
	if (level === 3 || trng.chance(1, 2)) { const c = take(); if (c) shrine = { x: c.x, y: c.y }; }
	if (trng.chance(1, 2)) { const c = take(); if (c) things.push({ k: 'chest', x: c.x, y: c.y, hang: 0 }); }
	if (trng.chance(1, 3) && spare.length > 4) {
		const key = take();
		let best = 0; for (let i = 1; i < spare.length; i++) if (Math.abs(spare[i].x - key.x) + Math.abs(spare[i].y - key.y) > Math.abs(spare[best].x - key.x) + Math.abs(spare[best].y - key.y)) best = i;
		const lock = spare.splice(best, 1)[0];
		things.push({ k: 'key', x: key.x, y: key.y, hang: 0 }, { k: 'box', x: lock.x, y: lock.y, hang: 0 });
	}
	if (trng.chance(3, 4)) {   // a lost companion: behind a door when there is a quiet one, else somewhere far off
		const quiet = doors.find((d) => d !== shopDoor && d.kind !== 'tunnel' && [1, -1].some((dx) => back.get(d.x + dx, d.y) === EMPTY && isSolid(back.get(d.x + dx, d.y + 1))));
		const variety = trng.int(3);
		if (quiet) { const dx = [1, -1].find((v) => back.get(quiet.x + v, quiet.y) === EMPTY && isSolid(back.get(quiet.x + v, quiet.y + 1))); things.push({ k: 'pal', x: quiet.x + dx, y: quiet.y, layer: 1, hang: 0, more: { var: variety } }); }
		else { const c = take(); if (c) things.push({ k: 'pal', x: c.x, y: c.y, hang: 0, more: { var: variety } }); }
	}
	if (level === 2 + (seed >>> 0) % 2) { const c = take(); if (c) things.push({ k: 'strider', x: c.x, y: c.y, hang: 0 }); }
	const nGold = Math.min(spare.length, trng.range(3, 6));
	for (let i = 0; i < nGold; i++) { const c = take(); things.push({ k: 'gold', x: c.x, y: c.y, hang: 0, more: { val: i === 0 && trng.chance(1, 3) ? 800 : 200 } }); }
	// veins: rock that shows a face to the open, not a floor's top
	const veins = [];
	for (let y = 2; y < LEVEL_H - 2; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		if (front.get(x, y) === ROCK && front.get(x, y - 1) === ROCK && (front.get(x - 1, y) === EMPTY || front.get(x + 1, y) === EMPTY || front.get(x, y + 1) === EMPTY)) veins.push({ x, y });
	}
	trng.shuffle(veins);
	for (let i = 0; i < Math.min(veins.length, trng.range(4, 8)); i++) front.set(veins[i].x, veins[i].y, GOLD);
	// ---- the branch: a second way down, a little off from the first (the engine opens it on the Rootworks' last level)
	let exit2 = null;
	{
		const far2 = cells.filter((c) => Math.abs(c.x - exit.x) + Math.abs(c.y - exit.y) >= 4 && Math.abs(c.y - exit.y) <= 9 && !doors.some((d) => near(c, d, 1)));
		let best = -1; for (let i = 0; i < far2.length; i++) if (best < 0 || Math.abs(far2[i].x - exit.x) + Math.abs(far2[i].y - exit.y) < Math.abs(far2[best].x - exit.x) + Math.abs(far2[best].y - exit.y)) best = i;
		if (best >= 0) exit2 = { x: far2[best].x, y: far2[best].y };
	}
	// ---- the Hidden Archive (secret.js): nothing of the upper cave lives here; its wisps, its treasure, its Seal
	if (area === 'archive') {
		const arng = S('archive:' + level + ':' + attempt);
		for (let i = things.length - 1; i >= 0; i--) if (['rat', 'maw', 'wing', 'spider', 'strider'].includes(things[i].k)) things.splice(i, 1);
		for (const m of marks) if (m.k === 3 && front.get(m.x, m.y) === EMPTY && (isSolid(front.get(m.x, m.y + 1)) || isLedge(front, m.x, m.y + 1))) things.push({ k: 'gold', x: m.x, y: m.y, hang: 0, more: { val: 1000 } });
		for (const t of things) if (t.k === 'gold' && t.more && t.more.val < 1000) t.more = { ...t.more, val: t.more.val * 2 };
		const used = new Set(things.filter((t) => !t.layer).map((t) => t.x + ',' + t.y)), free = cells.filter((c) => !used.has(c.x + ',' + c.y));
		if (!free.length) return null;
		let best = 0; for (let i = 1; i < free.length; i++) if (Math.abs(free[i].x - entrance.x) + Math.abs(free[i].y - entrance.y) > Math.abs(free[best].x - entrance.x) + Math.abs(free[best].y - entrance.y)) best = i;
		const seal = free.splice(best, 1)[0];
		things.push({ k: 'relic', x: seal.x, y: seal.y, hang: 0 });
		const haunts = arng.shuffle(free.filter((c) => !near(c, entrance, 12)));
		for (let i = 0; i < Math.min(haunts.length, 3); i++) things.push({ k: 'wisp', x: haunts[i].x, y: haunts[i].y, hang: 0 });
	}
	// ---- the Vaults: armour, treasure, always a key and its lockbox; the upper areas' crowds are thinned
	if (area === 'vaults') {
		const vrng = S('vaults:' + level + ':' + attempt);
		let rats = 0, wings = 0, spiders = 0;
		for (let i = things.length - 1; i >= 0; i--) { const t = things[i]; if (t.k === 'maw' || t.k === 'strider' || (t.k === 'rat' && ++rats > 2) || (t.k === 'wing' && ++wings > 4) || (t.k === 'spider' && ++spiders > 3)) things.splice(i, 1); }
		const stands = (m) => front.get(m.x, m.y) === EMPTY && (isSolid(front.get(m.x, m.y + 1)) || isLedge(front, m.x, m.y + 1));
		const posts = vrng.shuffle(marks.filter((m) => m.k === 2 && stands(m) && !near(m, entrance, 6) && !near(m, exit, 2)));
		for (let i = 0; i < Math.min(posts.length, vrng.range(2, 4)); i++) things.push({ k: 'armour', x: posts[i].x, y: posts[i].y, hang: 0 });
		for (const m of marks) if (m.k === 3 && stands(m)) things.push({ k: 'gold', x: m.x, y: m.y, hang: 0, more: { val: vrng.chance(1, 4) ? 1500 : 500 } });
		if (!things.some((t) => t.k === 'key')) {
			const used = new Set(things.filter((t) => !t.layer).map((t) => t.x + ',' + t.y)), free = cells.filter((c) => !used.has(c.x + ',' + c.y));
			if (free.length >= 2) {
				const key = free[vrng.int(free.length)];
				let best = 0; for (let i = 1; i < free.length; i++) if (Math.abs(free[i].x - key.x) + Math.abs(free[i].y - key.y) > Math.abs(free[best].x - key.x) + Math.abs(free[best].y - key.y)) best = i;
				things.push({ k: 'key', x: key.x, y: key.y, hang: 0 }, { k: 'box', x: free[best].x, y: free[best].y, hang: 0 });
			}
		}
	}
	// ---- the Ember Forge: embers, fewer rats, no strider
	if (area === 'forge') {
		const frng = S('forge:' + level + ':' + attempt);
		let rats = 0;
		for (let i = things.length - 1; i >= 0; i--) { const t = things[i]; if (t.k === 'strider' || (t.k === 'rat' && ++rats > 2)) things.splice(i, 1); }
		const used = new Set(things.filter((t) => !t.layer).map((t) => t.x + ',' + t.y)), free = cells.filter((c) => !used.has(c.x + ',' + c.y) && !near(c, entrance, 8));
		frng.shuffle(free);
		for (let i = 0; i < Math.min(free.length, frng.range(2, 4)); i++) things.push({ k: 'ember', x: free[i].x, y: free[i].y, hang: 0 });
	}
	// ---- the Drowned Cisterns: its water, what swims in it, and sometimes a spring that never stops
	let spring = null, feature = '';
	if (area === 'cisterns') {
		const wrng = S('water:' + level + ':' + attempt);
		const wet = new Set(liquids.map((q) => q.x + ',' + q.y)), has = (x, y) => wet.has(x + ',' + y);
		// the Rootworks' maw toad and strider do not live here; fewer rats
		let rats = 0;
		for (let i = things.length - 1; i >= 0; i--) { const t = things[i]; if (t.k === 'maw' || t.k === 'strider' || (t.k === 'rat' && ++rats > 2)) things.splice(i, 1); }
		// eels in the deep pools (2 tiles of water, one on the other); graspers on the floor of others
		const deep = liquids.filter((q) => has(q.x, q.y - 1) && front.get(q.x, q.y + 1) === ROCK && has(q.x - 1, q.y) && has(q.x + 1, q.y));
		wrng.shuffle(deep);
		const nEels = Math.min(deep.length, wrng.range(1, 3)), nGrasp = Math.min(Math.max(0, deep.length - nEels), wrng.range(0, 2));
		for (let i = 0; i < nEels; i++) things.push({ k: 'eel', x: deep[i].x, y: deep[i].y, hang: 0 });
		for (let i = nEels; i < nEels + nGrasp; i++) if (!things.some((t) => t.k === 'eel' && Math.abs(t.x - deep[i].x) < 3 && t.y === deep[i].y)) things.push({ k: 'grasp', x: deep[i].x, y: deep[i].y, hang: 0 });
		if (liquids.length > WATER_TILES) { wrng.shuffle(liquids); liquids = liquids.slice(0, WATER_TILES); }
		// a flooding level, 1 time in 3: a spring in the roof over the entrance
		if (wrng.chance(1, 3)) {
			let y = entrance.y; while (y > 1 && !isSolid(front.get(entrance.x, y - 1))) y--;   // up to the roof
			spring = { x: entrance.x, y }; feature = 'flooding';
		}
	}
	return { w: LEVEL_W, h: LEVEL_H, front, back, entrance, exit, doors, tunnel, rooms, path, attempt, things, traps, shop, shrine, area, liquids, spring, feature, exit2 };
}

/** The level `level` (1, 2, ...) of the run with this seed. Always succeeds (it tries sub-seeds until one passes). */
export function makeLevel(seed, level, area = 'roots') {
	for (let attempt = 0; attempt < 200; attempt++) {
		const lv = build(seed, level, attempt, area);
		if (lv) return lv;
	}
	throw new Error('descent: no level for seed ' + seed + ' level ' + level);
}
