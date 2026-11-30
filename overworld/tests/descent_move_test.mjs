// descent_move_test.mjs — Descent's controller (descent/js/move.js), measured. Node only.
// Plans/DESCENT_PLAN.md section 9 gives the feel in numbers; this holds the code to them:
//   - a full jump lifts the feet 36 px: onto a 2-tile step, not a 3-tile one; a tap is a 1-tile hop
//   - a ledge is caught within 4 px, so with a grab a 3-tile wall can be climbed and a 4-tile one can not
//   - at a run a jump crosses a 4-tile gap on its feet; 5 only by catching the far ledge; 6 never
//   - coyote time is 5 ticks, and a jump pressed up to 5 ticks before landing still happens
//   - crawling through a 1-tile gap (you can not stand or jump in it), ladders, vines, one-way platforms, Run, looking
//   - 20,000 random ticks never leave the body inside rock or with a fraction in its state, and replay the same
//   node overworld/tests/descent_move_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const { Grid } = await imp('site/plat/grid.js'), { Rng } = await imp('site/plat/rng.js');
const TL = await imp('descent/js/tiles.js'), MV = await imp('descent/js/move.js');
const { M } = MV, SUB = 256, TS = 16 * SUB;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

const CH = { '#': TL.ROCK, '.': TL.EMPTY, 'P': TL.EMPTY, 'H': TL.LADDER, 'v': TL.VINE, '=': TL.PLATFORM, 'B': TL.BORDER };
/** A level from rows of text ('P' = the adventurer, feet in that tile). Off the grid is border rock. */
function level(rows) {
	const g = new Grid(rows[0].length, rows.length, { outside: TL.BORDER });
	let p = null;
	rows.forEach((r, y) => [...r].forEach((c, x) => { g.set(x, y, CH[c]); if (c === 'P') p = MV.makePlayer(x, y); }));
	return { g, p };
}
/** Steps the adventurer: `keys` is the buttons held this tick ('right jump'). */
function driver(g, p) {
	let prev = new Set();
	return {
		tick(keys) {
			const now = new Set(String(keys || '').split(' ').filter(Boolean));
			MV.stepPlayer(p, g, (b) => now.has(b), (b) => now.has(b) && !prev.has(b));
			prev = now;
		},
		run(keys, n) { for (let i = 0; i < n; i++) this.tick(keys); },
	};
}
const feetRow = (p) => (p.y + (p.mode === 'crawl' ? M.HC : M.H)) / TS - 1;   // the tile the feet are in (whole when standing)
const col = (p) => Math.floor((p.x + M.W / 2) / TS);
const settle = (d) => d.run('', 30);

// ---------- the jump
{
	const flat = ['..........', '..........', '..........', '..........', '.P........', '##########'];
	const rise = (hold) => { const { g, p } = level(flat), d = driver(g, p); settle(d); const y0 = p.y; let top = p.y; for (let t = 0; t < 80; t++) { d.tick(t < hold ? 'jump' : ''); top = Math.min(top, p.y); } return [y0 - top, p.y === y0 && p.mode === 'ground']; };
	const full = rise(60), tap = rise(1), half = rise(8);
	A(full[0] === 9252 && full[1], 'jump: a full jump lifts the feet 36.1 px (9252 subpixels) and lands where it left', J(full));
	A(tap[0] >= 16 * SUB && tap[0] < 32 * SUB && tap[1] && half[0] > tap[0] && half[0] < full[0], 'jump: a tap is a hop of more than 1 tile and less than 2; holding longer goes higher', J([tap[0] / SUB, half[0] / SUB]));
	// a step of k tiles: a bot holds Right, jumps whenever it stands, and climbs up whenever it hangs
	const step = (k, noGrab) => {
		const rows = [];
		for (let y = 0; y < 8; y++) rows.push('.....' + (y >= 8 - k ? '####' : '....'));
		rows[7] = '.P...' + rows[7].slice(5); rows.push('#########');
		const { g, p } = level(rows), d = driver(g, p);
		let hung = false, up = false;
		settle(d); d.run('right', 100);   // against the wall
		for (let t = 0; t < 400 && !up; t++) {
			if (p.mode === 'hang') { hung = true; if (noGrab) return { up: false, hung }; d.tick('up'); continue; }
			d.tick('right' + (t % 80 < 50 ? ' jump' : ''));   // a full jump every 80 ticks
			up = p.mode === 'ground' && feetRow(p) === 7 - k && col(p) >= 5;
		}
		return { up, hung };
	};
	const s1 = step(1), s2 = step(2), s3 = step(3), s4 = step(4);
	A(s1.up && s2.up && !s2.hung, 'jump: it lands on a 2-tile step on its feet (no ledge grab needed)', J([s1, s2]));
	A(s3.up && s3.hung && !step(3, true).up, 'jump: a 3-tile wall is climbed only by catching its ledge', J(s3));
	A(!s4.up && !s4.hung, 'jump: a 4-tile wall is out of reach, grab or not', J(s4));
}

// ---------- gaps, at a run
{
	// a run-up, a pit N tiles wide, and the far side; try every tick to jump on
	const gap = (n, run) => {
		const w = 14 + n + 8, floor = '#'.repeat(14) + '.'.repeat(n) + '#'.repeat(8);
		const rows = [];
		for (let y = 0; y < 6; y++) rows.push('.'.repeat(w));
		rows[5] = '.P' + '.'.repeat(w - 2);
		rows.push(floor);
		for (let y = 0; y < 12; y++) rows.push(floor);
		let feet = 0, grabbed = 0;
		for (let j = 30; j < (run ? 170 : 330); j++) {
			const { g, p } = level(rows), d = driver(g, p);
			settle(d);
			if (!run) d.tick('run'); d.tick('');
			let hung = false;
			for (let t = 0; t < 480; t++) {
				if (p.mode === 'hang') { hung = true; d.tick('up'); continue; }
				d.tick('right' + (t >= j && t < j + 40 ? ' jump' : ''));
			}
			if (p.mode === 'ground' && feetRow(p) === 5 && col(p) >= 14 + n) { if (hung) grabbed++; else feet++; }
		}
		return { feet, grabbed };
	};
	const g3 = gap(3, true), g4 = gap(4, true), g5 = gap(5, true), g6 = gap(6, true), w2 = gap(2, false), w3 = gap(3, false);
	A(g3.feet > 0 && g4.feet > 0, 'gap: a running jump crosses 4 tiles on its feet', J([g3, g4]));
	A(g5.feet === 0 && g5.grabbed > 0, 'gap: 5 tiles is only crossed by catching the far ledge', J(g5));
	A(g6.feet === 0 && g6.grabbed === 0, 'gap: 6 tiles is never crossed', J(g6));
	A(w2.feet > 0 && w3.feet === 0, 'gap: at a walk a jump crosses 2 tiles on its feet, not 3', J([w2, w3]));
	// a gap of 2 tiles with the far side 1 tile HIGHER (the level checker, gen.js reach(), counts on this one)
	{
		const w = 14 + 2 + 8, rows = [];
		for (let y = 0; y < 6; y++) rows.push('.'.repeat(w));
		rows[5] = '.P' + '.'.repeat(12) + '..' + '#'.repeat(8);
		for (let y = 0; y < 12; y++) rows.push('#'.repeat(14) + '..' + '#'.repeat(8));
		let feet = 0;
		for (let j = 30; j < 170; j++) {
			const { g, p } = level(rows), d = driver(g, p);
			settle(d);
			let hung = false;
			for (let t = 0; t < 320; t++) { if (p.mode === 'hang') hung = true; d.tick('right' + (t >= j && t < j + 40 ? ' jump' : '')); }
			if (!hung && p.mode === 'ground' && feetRow(p) === 4 && col(p) >= 16) feet++;
		}
		A(feet > 3, 'gap: a running jump crosses 2 tiles onto a floor 1 tile higher, on its feet', String(feet));
	}
}

// ---------- coyote time and the jump buffer
{
	const rows = ['..........', '..........', '..........', '.P........', '#####.....', '#####.....', '#####.....', '#####.....', '#####.....', '#####.....', '#####.....', '#####.....', '##########'];
	const coyote = (late) => {
		const { g, p } = level(rows), d = driver(g, p);
		settle(d);
		let t = 0;
		while (MV.grounded(p, g) && t++ < 200) d.tick('right');   // the tick this ends on is the first with no floor
		d.run('right', late - 1);
		d.tick('right jump');
		return p.vy < 0;
	};
	A(coyote(1) && coyote(5) && !coyote(6) && !coyote(9), 'coyote: a jump still works up to 5 ticks after the ledge, not 6', J([1, 2, 3, 4, 5, 6, 7].map(coyote)));
	const flat = ['......', '......', '......', '......', '.P....', '######'];
	const buffer = (early) => {
		const { g, p } = level(flat), d = driver(g, p);
		settle(d); d.run('jump', 22);
		// falling: find the tick it lands on by trying; press Jump `early` ticks before that, for one tick
		const probe = JSON.parse(J(p)); let land = 0;
		{ const q = { ...probe }, dq = driver(g, q); while (q.mode !== 'ground' && land < 200) { dq.tick(''); land++; } }
		d.run('', land - 1 - early); d.tick('jump'); d.run('', early + 1);
		return p.vy < 0;
	};
	A(buffer(0) && buffer(3) && buffer(4) && !buffer(6) && !buffer(12), 'buffer: Jump pressed up to 4 ticks before landing jumps on landing; earlier is forgotten', J([0, 1, 2, 3, 4, 5, 6, 7].map(buffer)));
}

// ---------- the ledge grab
{
	const rows = ['........', '........', '........', '....####', '....####', '....####', '....####', '....####', '....####', '########'];
	const at = (dPx, keys) => {
		const { g, p } = level(rows.map((r, y) => (y === 2 ? '.P......' : r))), d = driver(g, p);
		p.x = 4 * TS - M.W; p.y = 3 * TS + dPx * SUB; p.mode = 'air';   // flush against the wall whose top is row 3
		d.run(keys, 3);
		return p.mode === 'hang' && p.y === 3 * TS;
	};
	A(at(-4, 'right') && at(0, 'right') && at(3, 'right') && !at(5, 'right') && !at(9, 'right'), 'grab: a ledge is caught when the box\'s top is within 4 px of it, not from 5 px below', J([-4, -2, 0, 2, 3, 4, 5, 6].map((d) => at(d, 'right'))));
	A(!at(0, '') && !at(0, 'left'), 'grab: only while pushing into the wall');
	const { g, p } = level(rows.map((r, y) => (y === 2 ? '.P......' : r))), d = driver(g, p);
	p.x = 4 * TS - M.W; p.y = 3 * TS - 2 * SUB; p.mode = 'air';
	d.run('right', 30);
	const hung = p.mode === 'hang' && p.vy === 0;
	d.tick(''); d.tick('up'); d.run('', M.MANTLE + 2);
	A(hung && p.mode === 'ground' && feetRow(p) === 2 && col(p) === 4, 'grab: it hangs for as long as you like (still holding the wall does not climb); Up climbs onto the ledge', J([hung, p.mode, feetRow(p), col(p)]));
	const again = level(rows.map((r, y) => (y === 2 ? '.P......' : r))), d2 = driver(again.g, again.p);
	again.p.x = 4 * TS - M.W; again.p.y = 3 * TS; again.p.mode = 'air';
	d2.run('right', 3); d2.tick('right'); d2.tick('right down');
	const dropped = again.p.mode === 'air';
	d2.run('right', 5);
	A(dropped && again.p.mode === 'air' && again.p.y > 3 * TS, 'grab: Down lets go, and the same ledge is not caught again at once');
	// a ledge with a 1-tile gap above it: you climb up into a crawl
	const low = level(['........', '....####', '.P......', '....####', '....####', '....####', '....####', '########']), d3 = driver(low.g, low.p);
	low.p.x = 4 * TS - M.W; low.p.y = 3 * TS; low.p.mode = 'air';
	d3.run('right', 3); d3.tick(''); d3.tick('up'); d3.run('', M.MANTLE + 2);
	A(low.p.mode === 'crawl' && col(low.p) === 4 && feetRow(low.p) === 2, 'grab: with only 1 tile of room above the ledge, you climb up into a crawl', J([low.p.mode, col(low.p), feetRow(low.p)]));
}

// ---------- crawling
{
	const rows = ['............', '....####....', '....####....', '.P..........', '############'];
	let s = level(rows), d = driver(s.g, s.p);
	settle(d); d.run('right', 200);
	A(s.p.mode === 'ground' && col(s.p) === 3 && s.p.vx === 0, 'crawl: standing, a 1-tile gap stops you');
	s = level(rows); d = driver(s.g, s.p);
	settle(d); d.run('down right', 120);
	const inside = col(s.p) >= 4 && col(s.p) <= 7 && s.p.mode === 'crawl' && s.p.vx === M.CRAWL;
	d.run('', 20);
	const stuck = s.p.mode === 'crawl';
	d.tick('jump'); d.run('', 3);
	const noJump = s.p.mode === 'crawl' && s.p.vy === 0 && feetRow(s.p) === 3;
	d.run('right', 400);
	A(inside && stuck && noJump && s.p.mode === 'ground' && col(s.p) > 7, 'crawl: Down + a direction goes through; inside you can not stand or jump; outside you stand up again', J([inside, stuck, noJump, s.p.mode, col(s.p)]));
	s = level(rows); d = driver(s.g, s.p);
	settle(d); d.tick('down'); const y1 = s.p.y; d.run('down', 5); d.tick('');
	A(y1 === 4 * TS - M.HC && s.p.mode === 'ground' && s.p.y === 4 * TS - M.H, 'crawl: the box is 10 px tall while down and 22 px again after');
}

// ---------- ladders, vines and platforms
{
	const rows = ['..........', '..........', '..H.......', '..H####...', '..H.......', '..H.......', '.PH.......', '##########'];
	let s = level(rows), d = driver(s.g, s.p);
	settle(d); d.run('right', 14); d.run('up', 200);
	const top = s.p.mode === 'ground' && feetRow(s.p) === 1 && col(s.p) === 2;
	d.run('right', 40);
	const onRock = s.p.mode === 'ground' && feetRow(s.p) === 2 && col(s.p) > 2;
	A(top && onRock, 'ladder: Up climbs it; at the top you stand on its top tile and can walk off onto the ledge beside it', J([top, onRock, s.p.mode, feetRow(s.p), col(s.p)]));
	d.run('left', 200); const backOnTop = col(s.p) <= 2;
	s = level(rows); d = driver(s.g, s.p);
	settle(d); d.run('right', 14); d.run('up', 200); d.run('down', 12);
	const goingDown = s.p.mode === 'climb';
	d.run('down', 200); d.tick('');
	A(backOnTop && goingDown && s.p.mode === 'ground' && feetRow(s.p) === 6, 'ladder: Down on its top climbs down, to the floor at its foot', J([backOnTop, goingDown, s.p.mode, feetRow(s.p)]));
	s = level(rows); d = driver(s.g, s.p);
	settle(d); d.run('right', 14); d.run('up', 30);
	const y0 = s.p.y; d.run('', 20); const still = s.p.y === y0 && s.p.mode === 'climb';
	d.tick('left jump'); d.run('left', 4);
	const off = s.p.mode === 'air' && s.p.vx < 0;
	d.run('up left', 3);
	A(still && off && s.p.mode === 'air', 'ladder: you hold on without a key; Jump leaps off, and it is not caught again at once');
	const vine = level(['...#......', '...v......', '...v......', '...v......', '...v......', '..........', '...P......', '##########']), dv = driver(vine.g, vine.p);
	settle(dv);
	let caught = false;
	for (let t = 0; t < 60; t++) { dv.tick('up' + (t < 30 ? ' jump' : '')); if (vine.p.mode === 'climb') caught = true; }
	dv.run('up', 100); const atRoof = vine.p.mode === 'climb' && vine.p.y === 1 * TS;
	dv.run('down', 100); dv.tick('');
	A(caught && atRoof && vine.p.mode === 'ground' && feetRow(vine.p) === 6, 'vine: a jump with Up held catches it in the air; it stops under the roof; off its end you drop', J([caught, atRoof, vine.p.mode, feetRow(vine.p)]));
	const plat = level(['........', '........', '........', '........', '..====..', '...P....', '########']), dp = driver(plat.g, plat.p);
	settle(dp); dp.run('jump', 60);
	const landed = plat.p.mode === 'ground' && feetRow(plat.p) === 3;
	dp.run('down', 10); const stays = feetRow(plat.p) === 3 && plat.p.mode === 'crawl';
	dp.tick('down jump'); dp.run('', 60);
	A(landed && stays && plat.p.mode === 'ground' && feetRow(plat.p) === 5, 'platform: you jump up through it and land on it; Down alone stays; Down + Jump drops through', J([landed, stays, plat.p.mode, feetRow(plat.p)]));
}

// ---------- speeds, Run, looking
{
	const flat = ['.'.repeat(60), '.'.repeat(60), '.P' + '.'.repeat(58), '#'.repeat(60)];
	const s = level(flat), d = driver(s.g, s.p);
	settle(d); d.run('right', 30); const run = s.p.vx;
	d.tick('right run'); d.run('right', 30); const walk = s.p.vx;
	d.tick('right run'); d.run('right', 30); const run2 = s.p.vx;
	d.run('', 10); const stopped = s.p.vx === 0;
	A(run === M.RUN && walk === M.WALK && run2 === M.RUN && stopped && M.RUN === 448 && M.WALK === 230, 'speed: you run at 1.75 px a tick; Run toggles a walk of 0.9 px; you stop in a few ticks', J([run, walk, run2]));
	d.run('up', M.LOOK_AFTER + 2); const up = s.p.look;
	d.run('down', 5); const down = s.p.look;
	d.run('right', 2);
	A(up === M.LOOK_AFTER + 2 && down === -5 && s.p.look === 0, 'look: Up or Down held while standing still counts up; moving ends it', J([up, down, s.p.look]));
}

// ---------- a long random soak in a cave of everything
{
	const r = new Rng(606), W = 40, H = 30, g = new Grid(W, H, { outside: TL.BORDER });
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.set(x, y, y === H - 1 ? TL.ROCK : r.chance(1, 4) ? TL.ROCK : r.chance(1, 14) ? TL.LADDER : r.chance(1, 20) ? TL.PLATFORM : r.chance(1, 30) ? TL.VINE : TL.EMPTY);
	g.rect(18, 20, 3, 9, TL.EMPTY);
	const names = MV.BUTTONS, tape = [];
	let cur = [];
	for (let t = 0; t < 20000; t++) { if (r.chance(1, 9)) cur = names.filter(() => r.chance(1, 4)); tape.push(cur.join(' ')); }
	const play = () => {
		const p = MV.makePlayer(19, 28), d = driver(g, p), seen = new Set();
		let inRock = 0, fraction = 0, cells = new Set();
		for (const keys of tape) {
			d.tick(keys);
			if (MV.boxSolid(g, p.x, p.y, M.W, p.mode === 'crawl' ? M.HC : M.H)) inRock++;
			for (const k of Object.keys(p)) if (typeof p[k] === 'number' && !Number.isSafeInteger(p[k])) fraction++;
			seen.add(p.mode); cells.add(col(p) + ',' + Math.floor(p.y / TS));
		}
		return { inRock, fraction, modes: [...seen].sort(), cells: cells.size, end: J(p) };
	};
	const a = play(), b = play();
	A(a.inRock === 0 && a.fraction === 0, 'soak: 20,000 random ticks never put the body inside rock or a fraction in its state', J([a.inRock, a.fraction]));
	A(a.modes.length === 6 && a.cells > 60, 'soak: it used every mode (ground, air, crawl, hang, climbing up, ladder) and got around', J([a.modes, a.cells]));
	A(a.end === b.end, 'soak: the same inputs end in exactly the same state');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
