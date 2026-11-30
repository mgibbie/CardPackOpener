// descent_gen_test.mjs — Descent's Rootworks levels (descent/js/rooms.js, gen.js). Node only.
//   rooms   every template is 12 x 9 of legal marks, its slots are 5 x 3, its vines hang from rock; and each keeps the
//           promise of its kind (rooms.js header) however it is mirrored, filled and cluttered: the generator can put
//           any room of the right kind anywhere on the way and the way stays open
//   levels  1,000 seeds (Plans/DESCENT_PLAN.md stage 1): the border is whole, the exit can be reached from the
//           entrance, there are 1-3 layer doors on reachable floor with a space behind each, a tunnel really joins its
//           two doors; a seed always gives the same level; nearly every level is built on the first try; every room is used
//   node overworld/tests/descent_gen_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { Grid } = await imp('site/plat/grid.js'), { Rng } = await imp('site/plat/rng.js');
const TL = await imp('descent/js/tiles.js'), RM = await imp('descent/js/rooms.js'), G = await imp('descent/js/gen.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const { RW, RH, ROOMS, CHUNKS, BACK_ROOMS } = RM;
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));

// ---------- the templates' shape
{
	const kinds = Object.keys(ROOMS), all = kinds.flatMap((k) => ROOMS[k].map((rows, n) => ({ k, n, rows })));
	A(J(kinds) === J(['corridor', 'drop', 'land', 'shaft', 'side']) && all.length >= 40, `rooms: ${all.length} templates in 5 kinds (the plan: about 40 an area)`, J(kinds.map((k) => ROOMS[k].length)));
	const bad = [];
	for (const { k, n, rows } of all) {
		const id = k + n;
		if (rows.length !== RH || rows.some((r) => r.length !== RW)) { bad.push(id + ' size'); continue; }
		if (rows.some((r) => /[^#.Hv=?1]/.test(r))) bad.push(id + ' mark');
		// slots: every 1 belongs to a 5 x 3 block that sits on the floor row with open space over it
		const ones = []; rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === '1') ones.push([x, y]); }));
		if (ones.length % 15) bad.push(id + ' slot size');
		for (const [x, y] of ones) if ((x === 0 || rows[y][x - 1] !== '1') && (y === 0 || rows[y - 1][x] !== '1')) {
			for (let cy = 0; cy < 3; cy++) for (let cx = 0; cx < 5; cx++) if (rows[y + cy][x + cx] !== '1') bad.push(id + ' slot shape');
			if (x < 2 || x + 5 > RW - 2 || y + 3 !== RH - 1 || rows[y - 1].slice(x, x + 5) !== '.....' || rows[y + 3].slice(x, x + 5) !== '#####') bad.push(id + ' slot place');
		}
		rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'v' && !(y > 0 && (rows[y - 1][x] === '#' || rows[y - 1][x] === 'v'))) bad.push(id + ' vine'); }));
		if (k !== 'side' && !(rows[6][0] === '.' && rows[7][0] === '.' && rows[6][RW - 1] === '.' && rows[7][RW - 1] === '.' && rows[8][0] === '#' && rows[8][RW - 1] === '#')) bad.push(id + ' sides');
		if ((k === 'drop' || k === 'shaft') && !/^[^#]{2}$/.test(rows[8].slice(5, 7))) bad.push(id + ' hole');
		if ((k === 'land' || k === 'shaft') && rows[0].slice(4, 8) !== '....') bad.push(id + ' roof');
		if ((k === 'corridor' || k === 'drop') && rows[0] !== '#'.repeat(RW)) bad.push(id + ' closed roof');
		if ((k === 'corridor' || k === 'land') && rows[8] !== '#'.repeat(RW)) bad.push(id + ' closed floor');
	}
	A(!bad.length, 'rooms: every template is 12 x 9, legally marked, with whole 5 x 3 slots on the floor, vines under rock and its kind\'s openings', bad.slice(0, 6).join(' | '));
	A(CHUNKS.length >= 8 && CHUNKS.every((c) => c.length === 3 && c.every((r) => r.length === 5 && !/[^#.H=]/.test(r))) && BACK_ROOMS.every((b) => b.rows[b.rows.length - 1].includes('D') && b.rows.every((r) => r.length === b.rows[0].length)), 'rooms: the chunks are 5 x 3; every back room has its door on its last row');
	A(new Set(all.map((t) => t.rows.join('\n'))).size === all.length, 'rooms: no two templates are the same');
}

// ---------- each template keeps its kind's promise
{
	const BOX = ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'];
	const HALL = BOX.map((r, y) => (y === 6 || y === 7 ? '............' : r));
	const ABOVE = BOX.map((r, y) => (y === 8 ? '#####..#####' : r)), BELOW = BOX.map((r, y) => (y === 0 ? '####....####' : r));
	const rng = new Rng(88), bad = [];
	let tried = 0;
	for (const k of ['corridor', 'drop', 'land', 'shaft']) ROOMS[k].forEach((tpl, n) => {
		for (const flip of [false, true]) for (let roll = 0; roll < 12; roll++) {
			tried++;
			const g = new Grid(RW * 3, RH * 3, { fill: TL.ROCK, outside: TL.BORDER }), x0 = RW, y0 = RH;
			G.stamp(g, G.fillRoom(flip ? mirror(tpl) : tpl, rng), x0, y0);
			G.stamp(g, HALL, 0, y0); G.stamp(g, HALL, 2 * RW, y0);
			const top = k === 'land' || k === 'shaft', bottom = k === 'drop' || k === 'shaft';
			if (top) G.stamp(g, ABOVE, x0, 0);
			if (bottom) G.stamp(g, BELOW, x0, 2 * RH);
			const L = [x0 - 1, y0 + 7], R = [x0 + RW, y0 + 7];
			const under = (r) => { for (let x = x0; x < x0 + RW; x++) if (r.on(x, 2 * RH + 7)) return true; return false; };
			const id = k + n + (flip ? 'm' : '') + '#' + roll;
			const fromL = G.reach(g, L[0], L[1]), fromR = G.reach(g, R[0], R[1]);
			if (!fromL.on(R[0], R[1])) bad.push(id + ' L>R');
			if (!fromR.on(L[0], L[1])) bad.push(id + ' R>L');
			if (bottom && !(under(fromL) && under(fromR))) bad.push(id + ' >hole');
			if (top) for (const col of [4, 7]) {   // standing beside the hole in the room above, on either side of it
				const fromT = G.reach(g, x0 + col, RH - 2);
				if (!(fromT.on(L[0], L[1]) && fromT.on(R[0], R[1]))) bad.push(id + ' T' + col + '>sides');
				if (bottom && !under(fromT)) bad.push(id + ' T' + col + '>hole');
			}
		}
	});
	A(!bad.length, `rooms: all ${tried} variants (mirrored, filled, cluttered) can be crossed both ways, and reach their hole / are reached from their roof`, bad.slice(0, 8).join(' | '));
}

// ---------- reach() itself, on hand-made cases (what it allows is what descent_move_test.mjs shows the controller can do)
{
	const CH = { '#': TL.ROCK, '.': TL.EMPTY, 'H': TL.LADDER, 'v': TL.VINE, '=': TL.PLATFORM };
	const can = (rows, from, to) => { const g = new Grid(rows[0].length, rows.length, { outside: TL.BORDER }); rows.forEach((r, y) => [...r].forEach((c, x) => g.set(x, y, CH[c]))); return G.reach(g, from[0], from[1]).on(to[0], to[1]); };
	const wall = (k) => { const rows = []; for (let y = 0; y < 8; y++) rows.push('....' + (y >= 7 - k + 1 ? '###' : '...')); rows.push('#######'); return can(rows, [1, 7], [4, 7 - k]); };
	A(wall(1) && wall(2) && wall(3) && !wall(4), 'reach: up a wall of 1, 2 or 3 tiles (3 by its ledge), not 4');
	const gap = (n) => { const f = '###' + '.'.repeat(n) + '###', air = '.'.repeat(f.length); return can([air, air, air, f, f, f, f, f, f, f, '#'.repeat(f.length)], [2, 2], [3 + n, 2]); };
	A(gap(1) && gap(3) && !gap(4), 'reach: over a gap of up to 3 tiles (one less than the controller can jump)');
	A(can(['.....', '.###.', '.....', '#####'], [0, 2], [4, 2]) && !can(['.....', '.###.', '.###.', '#####'], [0, 2], [4, 2]), 'reach: a 1-tile gap is crawled through; no gap, no way (the wall is 2 tiles with a roof... over the top)'.replace(' (the wall is 2 tiles with a roof... over the top)', ''));
	A(can(['.....', '..H..', '..H##', '..H..', '..H..', '..H..', '#####'], [0, 5], [4, 1]) && can(['.....', '..H..', '..H##', '..H..', '..H..', '..H..', '#####'], [4, 1], [0, 5]) && !can(['.....', '.....', '...##', '.....', '.....', '.....', '#####'], [0, 5], [4, 1]), 'reach: a ladder is climbed to the ledge beside its top, and back down');
	A(can(['.....', '.....', '.....', '.===.', '.....', '#####'], [2, 2], [2, 4]) && can(['.....', '.....', '.....', '.===.', '.....', '#####'], [0, 4], [2, 2]) && !can(['.....', '.....', '.===.', '.....', '.....', '#####'], [0, 4], [2, 1]), 'reach: a platform is dropped through, and jumped onto from the floor 2 tiles under it (not 3: nothing to grab)');
}

// ---------- 1,000 seeds
{
	const N = 1000, hashes = new Set(), used = new Set(), bad = [];
	let extra = 0, firstTry = 0, doorCount = [0, 0, 0, 0], tunnels = 0, kinds = new Set(), steps = 0;
	const t0 = Date.now();
	for (let seed = 1; seed <= N; seed++) {
		const level = 1 + seed % 4, lv = G.makeLevel(seed * 2654435761 >>> 0, level), f = lv.front, b = lv.back;
		const id = 'seed' + seed;
		extra += lv.attempt; if (!lv.attempt) firstTry++;
		hashes.add(f.hash() + ':' + b.hash());
		for (const r of lv.rooms) used.add(r.kind + r.n);
		steps += lv.path.length;
		let border = lv.w === G.LEVEL_W && lv.h === G.LEVEL_H;
		for (let x = 0; x < lv.w; x++) if (f.get(x, 0) !== TL.BORDER || f.get(x, lv.h - 1) !== TL.BORDER || b.get(x, 0) !== TL.BORDER || b.get(x, lv.h - 1) !== TL.BORDER) border = false;
		for (let y = 0; y < lv.h; y++) if (f.get(0, y) !== TL.BORDER || f.get(lv.w - 1, y) !== TL.BORDER || b.get(0, y) !== TL.BORDER || b.get(lv.w - 1, y) !== TL.BORDER) border = false;
		if (!border || f.count((v) => v === TL.BORDER) !== 2 * lv.w + 2 * lv.h - 4) bad.push(id + ' border');
		const R = G.reach(f, lv.entrance.x, lv.entrance.y);
		const standable = (g, c) => !TL.isSolid(g.get(c.x, c.y)) && !TL.isSolid(g.get(c.x, c.y - 1)) && (TL.isSolid(g.get(c.x, c.y + 1)) || TL.isLedge(g, c.x, c.y + 1));
		if (!standable(f, lv.entrance) || !standable(f, lv.exit)) bad.push(id + ' entrance/exit not on a floor');
		if (!R.on(lv.exit.x, lv.exit.y)) bad.push(id + ' exit unreachable');
		if (lv.path[0].r !== 0 || lv.path[lv.path.length - 1].r !== 3 || lv.exit.y < lv.entrance.y + 18) bad.push(id + ' the way does not go top to bottom');
		if (lv.doors.length < 1 || lv.doors.length > 3) bad.push(id + ' doors ' + lv.doors.length);
		doorCount[lv.doors.length]++;
		for (const d of lv.doors) {
			kinds.add(d.kind);
			if (!standable(f, d) || !R.on(d.x, d.y)) bad.push(id + ' door not reachable in front');
			if (!standable(b, d)) bad.push(id + ' no place to stand behind a door');
			if ((d.x === lv.exit.x && d.y === lv.exit.y) || (d.x === lv.entrance.x && d.y === lv.entrance.y)) bad.push(id + ' door on the entrance or exit');
		}
		if (lv.tunnel) {
			tunnels++;
			const [a, c] = lv.tunnel.map((i) => lv.doors[i]);
			if (!G.reach(b, a.x, a.y).on(c.x, c.y) || !G.reach(b, c.x, c.y).on(a.x, a.y)) bad.push(id + ' tunnel does not join its doors');
		}
		if (seed <= 40) {
			const again = G.makeLevel(seed * 2654435761 >>> 0, level), other = G.makeLevel(seed * 2654435761 >>> 0, level % 4 + 1);
			if (again.front.hash() !== f.hash() || again.back.hash() !== b.hash() || J(again.doors) !== J(lv.doors) || J(again.exit) !== J(lv.exit)) bad.push(id + ' not the same twice');
			if (other.front.hash() === f.hash()) bad.push(id + ' two levels alike');
		}
	}
	const ms = Date.now() - t0, total = Object.values(ROOMS).reduce((a, r) => a + r.length, 0);
	A(!bad.length, `levels: ${N} seeds: whole border, a way from the entrance down to the exit, 1-3 layer doors on reachable floor with a space behind each, tunnels that join; the same seed gives the same level`, bad.slice(0, 6).join(' | '));
	A(firstTry >= N * 0.85, `levels: ${firstTry} of ${N} were built on the first try (${extra} retries in all; a level whose way needs a landing on spikes is rebuilt)`, String(firstTry));
	A(hashes.size >= N - 2 && used.size === total, `levels: ${hashes.size} different levels; all ${total} rooms were used`, J([hashes.size, used.size]));
	A(doorCount[1] > 100 && doorCount[2] > 100 && doorCount[3] > 100 && tunnels > 100 && kinds.size === BACK_ROOMS.length + 2, 'levels: 1, 2 and 3 layer doors all happen, tunnels happen, and every kind of back room is used (the 5 rooms, a tunnel, a stall)', J([doorCount, tunnels, [...kinds]]));
	A(ms < 20000 && steps / N >= 5 && steps / N <= 12, `levels: fast enough (${Math.round(ms / (N * 1.08))} ms each), and the way is ${Math.round(steps / N * 10) / 10} rooms long on average`, String(ms));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
