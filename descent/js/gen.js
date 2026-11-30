// descent/js/gen.js — builds a Rootworks level from a seed (Plans/DESCENT_PLAN.md section 2).
//
//   1. walk a way through a 4 x 4 grid of rooms, from the top row to the bottom row
//   2. give every room a hand-made template of the kind its place needs (rooms.js), mirrored half the time
//   3. fill the templates' slots with chunks, roll the clutter, hang vines
//   4. put the entrance in the first room and the exit in the last, and CHECK the exit can be reached (reach() below);
//      a level that fails is thrown away and built again from the next sub-seed
//   5. the back layer: 1-3 layer doors on reachable floor, each with a small space carved behind it; two of them may
//      be joined by a tunnel
//
// Everything is drawn from named streams of the run's seed (site/plat/rng.js), so a seed and a level number always
// give the same level.
import { Grid } from '../../site/plat/grid.js';
import { streams } from '../../site/plat/rng.js';
import { EMPTY, ROCK, BORDER, LADDER, VINE, PLATFORM, isSolid, isClimb, isLedge } from './tiles.js';
import { RW, RH, ROOMS, CHUNKS, BACK_ROOMS } from './rooms.js';

export const COLS = 4, ROWS = 4;
export const LEVEL_W = COLS * RW + 2, LEVEL_H = ROWS * RH + 2;   // + the border
const CH = { '#': ROCK, '.': EMPTY, 'H': LADDER, 'v': VINE, '=': PLATFORM };

// ---------------------------------------------------------------- reach(): where can the adventurer get to?
// A careful model of the controller (move.js): it only allows moves the adventurer can certainly make, so a level it
// passes can be finished. Cells are named by the tile the feet are in.
//   walk and crawl; step or fall off an edge; jump up 1-2 tiles (3 with a ledge grab on rock); jump a gap of up to
//   3 tiles (the controller manages 4); climb ladders and vines; drop through a platform.
const MAX_UP = 3, MAX_GAP = 3;
export function reach(g, sx, sy) {
	const W = g.w, H = g.h, seen = new Uint8Array(W * H * 2), queue = [];   // [cell * 2 + kind]: kind 0 = on a floor, 1 = on a ladder
	const open = (x, y) => !isSolid(g.get(x, y));
	const floor = (x, y) => isSolid(g.get(x, y + 1)) || isLedge(g, x, y + 1);
	const tall = (x, y) => open(x, y) && open(x, y - 1);
	const put = (x, y, kind) => { if (x < 0 || y < 0 || x >= W || y >= H) return; const i = (y * W + x) * 2 + kind; if (!seen[i]) { seen[i] = 1; queue.push(i); } };
	/** From the air at (x, y): straight down to the first floor. */
	const fall = (x, y) => { while (y < H && !floor(x, y)) { y++; if (!open(x, y)) return; } if (y < H) put(x, y, 0); };
	put(sx, sy, 0);
	while (queue.length) {
		const i = queue.pop(), kind = i & 1, cell = i >> 1, x = cell % W, y = (cell - x) / W;
		if (kind === 1) {   // on a ladder or vine
			if (isClimb(g.get(x, y - 1))) put(x, y - 1, 1);
			else if (tall(x, y - 1) && isLedge(g, x, y)) put(x, y - 1, 0);   // off the top, onto its top tile
			if (isClimb(g.get(x, y + 1))) put(x, y + 1, 1);
			else if (floor(x, y)) put(x, y, 0);
			else if (open(x, y + 1)) fall(x, y + 1);
			for (const d of [-1, 1]) if (tall(x + d, y)) { if (floor(x + d, y)) put(x + d, y, 0); else fall(x + d, y); }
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
				if (tall(nx, y - k) && floor(nx, y - k) && (k < 3 || isSolid(g.get(nx, y - k + 1)))) put(nx, y - k, 0);
			}
			// over a gap, landing level or 1 tile higher
			if (!open(x, y - 2)) continue;
			for (let dist = 2; dist <= MAX_GAP + 1; dist++) {
				const mx = x + d * (dist - 1), tx = x + d * dist;
				if (!(open(mx, y) && open(mx, y - 1) && open(mx, y - 2))) break;   // the arc is blocked from here on
				if (tall(tx, y) && open(tx, y - 2) && floor(tx, y)) put(tx, y, 0);
				if (dist <= 3 && open(x, y - 3) && open(mx, y - 3) && tall(tx, y - 1) && open(tx, y - 3) && floor(tx, y - 1)) put(tx, y - 1, 0);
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
export const stamp = (g, rows, x0, y0) => rows.forEach((r, y) => [...r].forEach((c, x) => g.set(x0 + x, y0 + y, CH[c])));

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

function build(seed, level, attempt) {
	const S = streams(seed), rng = S('level:' + level + ':' + attempt);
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
		const n = rng.int(ROOMS[kind].length), flip = rng.chance(1, 2);
		const rows = fillRoom(flip ? mirror(ROOMS[kind][n]) : ROOMS[kind][n], rng);
		stamp(front, rows, 1 + c * RW, 1 + r * RH);
		rooms.push({ c, r, kind, n, flip, step: i });
	}
	// vines: now and then, from a roof with room under it
	for (let y = 2; y < LEVEL_H - 4; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		if (front.get(x, y) !== EMPTY || front.get(x, y - 1) !== ROCK || !rng.chance(1, 28)) continue;
		let len = 0;
		while (len < 4 && front.get(x, y + len) === EMPTY && front.get(x, y + len + 1) === EMPTY) len++;
		if (len >= 2) { const n = rng.range(2, len); for (let k = 0; k < n; k++) front.set(x, y + k, VINE); }
	}
	// the entrance: a place to stand in the first room; the exit: one in the last room that can be reached
	const spots = (room) => {
		const out = [], x0 = 1 + room.c * RW, y0 = 1 + room.r * RH;
		for (let y = y0 + 1; y < y0 + RH; y++) for (let x = x0 + 1; x < x0 + RW - 1; x++) {
			if (front.get(x, y) === EMPTY && front.get(x, y - 1) === EMPTY && front.get(x, y + 1) === ROCK && front.get(x - 1, y + 1) === ROCK && front.get(x + 1, y + 1) === ROCK) out.push({ x, y });
		}
		return out;
	};
	const first = rooms.find((q) => q.step === 0), last = rooms.find((q) => q.step === path.length - 1);
	const ins = spots(first);
	if (!ins.length) return null;
	const entrance = rng.pick(ins), R = reach(front, entrance.x, entrance.y);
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
	for (const d of doors) {
		const room = brng.pick(BACK_ROOMS), rows = brng.chance(1, 2) ? mirror(room.rows) : room.rows;
		d.kind = room.kind;
		const dy = rows.length - 1, dx = rows[dy].indexOf('D');
		rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '#') carve(d.x - dx + x, d.y - dy + y, c === 'D' ? EMPTY : CH[c]); }));
		carve(d.x, d.y, EMPTY); carve(d.x, d.y - 1, EMPTY);
		if (back.get(d.x, d.y + 1) !== BORDER) back.set(d.x, d.y + 1, ROCK);
	}
	// a tunnel joins the first two doors, 2 times in 3: a crawl along the lower door's row, a ladder up to the higher one
	let tunnel = null;
	if (doors.length >= 2 && brng.chance(2, 3)) {
		const [lo, hi] = doors[0].y >= doors[1].y ? [doors[0], doors[1]] : [doors[1], doors[0]];
		for (let x = Math.min(lo.x, hi.x); x <= Math.max(lo.x, hi.x); x++) { carve(x, lo.y, EMPTY); if (back.get(x, lo.y + 1) !== BORDER) carve(x, lo.y + 1, ROCK); }
		for (let y = hi.y + 1; y <= lo.y; y++) carve(hi.x, y, LADDER);
		carve(hi.x, hi.y, EMPTY); carve(hi.x, hi.y - 1, EMPTY);
		if (hi.y === lo.y) carve(hi.x, hi.y, EMPTY);
		tunnel = [doors.indexOf(lo), doors.indexOf(hi)];
		doors[tunnel[0]].kind = doors[tunnel[1]].kind = 'tunnel';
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
		if (front.get(x, y) === EMPTY && front.get(x, y - 1) === EMPTY && front.get(x, y + 1) === ROCK && R.on(x, y) && !near(c, entrance, 2) && !near(c, exit, 1) && !doors.some((d) => near(c, d, 1))) cells.push(c);
	}
	trng.shuffle(cells);
	const nItems = Math.min(cells.length, trng.range(8, 14));
	for (let i = 0; i < nItems; i++) things.push({ k: ['rock', 'pot', 'skull'][trng.weighted([4, 4, 2])], x: cells[i].x, y: cells[i].y, hang: 0 });
	const far = cells.slice(nItems).filter((c) => !near(c, entrance, 10)), nRats = Math.min(far.length, trng.range(2, 4));
	for (let i = 0; i < nRats; i++) things.push({ k: 'rat', x: far[i].x, y: far[i].y, hang: 0 });
	for (let y = 2; y < LEVEL_H - 3; y++) for (let x = 2; x < LEVEL_W - 2; x++) {
		if (front.get(x, y) === VINE && front.get(x, y + 1) === EMPTY && front.get(x, y + 2) === EMPTY && trng.chance(1, 3)) things.push({ k: 'pot', x, y: y + 1, hang: 1 });
	}
	return { w: LEVEL_W, h: LEVEL_H, front, back, entrance, exit, doors, tunnel, rooms, path, attempt, things };
}

/** The level `level` (1, 2, ...) of the run with this seed. Always succeeds (it tries sub-seeds until one passes). */
export function makeLevel(seed, level) {
	for (let attempt = 0; attempt < 200; attempt++) {
		const lv = build(seed, level, attempt);
		if (lv) return lv;
	}
	throw new Error('descent: no level for seed ' + seed + ' level ' + level);
}
