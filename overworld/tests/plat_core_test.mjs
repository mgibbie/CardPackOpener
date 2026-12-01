// plat_core_test.mjs — site/plat/, the core the platformers share (Descent, Flatlands; Plans/DESCENT_PLAN.md stage 0).
// Node only, no browser:
//   fixed.js   subpixel math is whole-number and exact: floored division below zero, the square root, the sine table
//   rng.js     a seed gives the same numbers every time (PINNED, so a change that would break every replay fails here);
//              named streams are independent; the helpers stay in range and are fair
//   grid.js    chunked cells: lazy chunks, the border value, versions (also the neighbour's, on an edge), save / load
//   tape.js    masks, run-length tapes and their text form; a 20-minute run fits the plan's 40 KB;
//              Run: save at any tick -> resume lands on exactly that state; a drift is caught at the guard
//   light.js   light floods round corners, dies in rock, lights a wall's face
//   canvas.js  the chunk cache redraws only what changed (with a stand-in canvas); the camera stays in the level
//   node overworld/tests/plat_core_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const mod = (f) => import(pathToFileURL(path.resolve(HERE, '../../site/plat', f)).href);
const F = await mod('fixed.js'), R = await mod('rng.js'), { Grid } = await mod('grid.js'), T = await mod('tape.js'), { LightMap } = await mod('light.js'), C = await mod('canvas.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

// ---------- fixed.js
{
	A(F.SUB === 256 && F.sub(3) === 768 && F.px(768) === 3 && F.px(-1) === -1 && F.px(-256) === -1 && F.px(-257) === -2, 'fixed: 256 subpixels to the pixel; px() floors below zero too');
	A(F.fdiv(7, 2) === 3 && F.fdiv(-7, 2) === -4 && F.fmod(-7, 16) === 9 && F.fmod(7, 16) === 7 && F.tileOf(F.sub(-1), 16) === -1 && F.tileOf(F.sub(31), 16) === 1, 'fixed: division floors (also below zero), and tileOf() follows');
	A(F.mul(1000, 128) === 500 && F.mul(-1000, 128) === -500 && F.mul(3, 128) === 1 && F.mul(-3, 128) === -2 && F.mul(2 ** 31, 512) === 2 ** 32 && F.muldiv(10, 3, 4) === 7, 'fixed: mul() by a fixed-point factor, past 2^31 without wrapping');
	A(F.approach(0, 10, 3) === 3 && F.approach(9, 10, 3) === 10 && F.approach(0, -10, 3) === -3 && F.approach(-9, -10, 3) === -10 && F.approach(5, 5, 3) === 5, 'fixed: approach() never overshoots');
	let bad = null;
	for (let n = 0; n <= 70000 && bad === null; n++) { const r = F.isqrt(n); if (r * r > n || (r + 1) * (r + 1) <= n) bad = n; }
	for (const n of [2 ** 32 - 1, 2 ** 32, 2 ** 40 + 12345, 2 ** 50 - 1, 94906265 ** 2 - 1, 94906265 ** 2]) { const r = F.isqrt(n); if (r * r > n || (r + 1) * (r + 1) <= n) bad = n; }
	A(bad === null && F.isqrt(-5) === 0 && F.len(3 * 256, 4 * 256) === 5 * 256, 'fixed: isqrt() is the exact whole root (0..70000 and big ones)', String(bad));
	let worst = 0, odd = true, quarter = true;
	for (let a = 0; a < 256; a++) {
		worst = Math.max(worst, Math.abs(F.sin(a) - 256 * Math.sin(2 * Math.PI * a / 256)), Math.abs(F.cos(a) - 256 * Math.cos(2 * Math.PI * a / 256)));
		if (F.sin(a) !== -F.sin(256 - a) || F.sin(a) !== F.sin(a + 256) || F.sin(a) !== F.sin(a - 512)) odd = false;
		if (!F.isWhole(F.sin(a))) quarter = false;
	}
	A(worst <= 0.51 && odd && quarter && F.sin(0) === 0 && F.sin(64) === 256 && F.sin(192) === -256 && F.cos(0) === 256 && F.cos(128) === -256, 'fixed: the sine table is whole numbers, within half a step of the real sine, and wraps', String(worst));
}

// ---------- rng.js
{
	const a = new R.Rng(12345), first = [a.next(), a.next(), a.next(), a.next()];
	A(J(first) === J([4207900869, 1317490944, 2079646450, 3513001552]), 'rng: seed 12345 gives its pinned numbers (a change here breaks every replay)', J(first));
	const S = R.streams(777), lvl = S('level:1'), seq = [lvl.int(100), lvl.int(100), lvl.int(100), lvl.range(5, 9), lvl.pick(['a', 'b', 'c'])];
	A(J(seq) === J([S('level:1').int(100), ...(() => { const x = S('level:1'); x.int(100); return [x.int(100), x.int(100), x.range(5, 9), x.pick(['a', 'b', 'c'])]; })()]), 'rng: a named stream starts the same each time it is asked for');
	const s1 = S('level:1'), s2 = S('loot:1'), s3 = R.streams(778)('level:1');
	const n1 = [s1.next(), s1.next()], n2 = [s2.next(), s2.next()], n3 = [s3.next(), s3.next()];
	A(J(n1) !== J(n2) && J(n1) !== J(n3) && J(R.streams('abc')('x').next()) === J(R.streams(R.hashStr('abc'))('x').next()), 'rng: another name, or another seed, is another stream; a text seed works');
	const r = new R.Rng(9), counts = new Array(6).fill(0);
	let inRange = true;
	for (let i = 0; i < 60000; i++) { const v = r.int(6); if (v < 0 || v > 5 || !Number.isInteger(v)) inRange = false; counts[v]++; }
	for (let i = 0; i < 2000; i++) { const v = r.range(-3, 3); if (v < -3 || v > 3) inRange = false; }
	A(inRange && counts.every((c) => c > 9500 && c < 10500) && r.int(1) === 0 && r.int(0) === 0, 'rng: int() and range() stay in range and are even', J(counts));
	let hits = 0;
	for (let i = 0; i < 40000; i++) if (r.chance(1, 4)) hits++;
	const w = [0, 0, 0];
	for (let i = 0; i < 30000; i++) w[r.weighted([3, 0, 1])]++;
	A(hits > 9500 && hits < 10500 && w[1] === 0 && w[0] > 21500 && w[0] < 23500 && r.weighted([0, 0]) === -1, 'rng: chance() and weighted() follow their odds', J([hits, w]));
	const deck = r.shuffle([...Array(20).keys()]);
	A(deck.length === 20 && new Set(deck).size === 20 && J(deck) !== J([...Array(20).keys()]), 'rng: shuffle() keeps every item');
	const p = new R.Rng(5); p.next(); p.next();
	const st = p.state, after = [p.next(), p.next()], q = new R.Rng(0).restore(st);
	A(J([q.next(), q.next()]) === J(after), 'rng: a stream saved mid-way carries on from the same place');
	A(Number.isInteger(R.freshSeed()) && R.freshSeed() >= 0 && R.freshSeed() <= 0xffffffff, 'rng: freshSeed() is a uint32');
}

// ---------- grid.js
{
	const g = new Grid(100, 70, { fill: 0, outside: 9 });
	A(g.cw === 4 && g.ch === 3 && g.chunks.every((c) => c === null) && g.get(5, 5) === 0 && g.get(-1, 0) === 9 && g.get(100, 0) === 9 && g.get(0, 70) === 9 && !g.set(-1, 0, 3), 'grid: no chunk exists until written; off the grid reads the border value and refuses a write');
	g.set(5, 5, 0);
	A(g.chunks.every((c) => c === null), 'grid: writing the fill value to an empty chunk makes nothing');
	g.set(5, 5, 7); g.set(99, 69, 65535);
	A(g.get(5, 5) === 7 && g.get(99, 69) === 65535 && g.get(6, 5) === 0 && g.chunks.filter(Boolean).length === 2 && g.changes === 2, 'grid: cells hold 0..65535, in the chunks they belong to');
	const v0 = [g.ver(0, 0), g.ver(1, 0), g.ver(0, 1), g.ver(1, 1)];
	g.set(10, 10, 1);
	const v1 = [g.ver(0, 0), g.ver(1, 0), g.ver(0, 1), g.ver(1, 1)];
	g.set(10, 10, 1);
	const v1b = [g.ver(0, 0), g.ver(1, 0), g.ver(0, 1), g.ver(1, 1)];
	g.set(31, 31, 2);
	const v2 = [g.ver(0, 0), g.ver(1, 0), g.ver(0, 1), g.ver(1, 1)];
	A(v1[0] === v0[0] + 1 && v1[1] === v0[1] && J(v1b) === J(v1) && v2.every((v, i) => v === v1[i] + 1) && g.ver(-1, 0) === 0, 'grid: a write bumps its chunk\'s version (once, not for the same value), and a corner write bumps the 3 neighbours', J([v0, v1, v2]));
	g.rect(40, 40, 30, 10, 3); g.rect(95, 65, 20, 20, 4);
	A(g.count((v) => v === 3) === 300 && g.count((v) => v === 4) === 25 && g.get(99, 69) === 4, 'grid: rect() fills, clipped to the grid', J([g.count((v) => v === 3), g.count((v) => v === 4)]));
	const snap = g.snapshot(), g2 = Grid.restore(JSON.parse(J(snap)));
	let same = true;
	for (let y = -1; y <= 70; y++) for (let x = -1; x <= 100; x++) if (g.get(x, y) !== g2.get(x, y)) same = false;
	A(same && g.hash() === g2.hash() && J(g2.snapshot()) === J(snap) && J(snap).length < 600, 'grid: a snapshot is small plain JSON and restores every cell', String(J(snap).length));
	const h0 = g.hash(); g2.set(50, 50, 8);
	const e1 = new Grid(40, 40), e2 = new Grid(40, 40); e1.set(3, 3, 5); e1.set(3, 3, 0);
	A(g2.hash() !== h0 && e1.hash() === e2.hash() && J(e1.snapshot()) === J(e2.snapshot()), 'grid: the hash follows the cells (a chunk written then emptied equals one never made)');
	let threw = false;
	try { Grid.restore({ w: 32, h: 32, chunk: 32, fill: 0, outside: 0, chunks: { 0: [1, 5] } }); } catch (e) { threw = true; }
	A(threw, 'grid: a snapshot whose chunk is short is refused');
}

// ---------- grid.js: a flat array in, single chunks out and back (Flatlands' big world saves only what changed)
{
	const w = 70, h = 40, flat = new Uint16Array(w * h); for (let i = 0; i < flat.length; i++) flat[i] = (i * 7) % 5;
	const g = Grid.from(w, h, flat, { outside: 9 });
	let same = true; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (g.get(x, y) !== flat[y * w + x]) same = false;
	const plain = new Grid(w, h, { outside: 9 }); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) plain.set(x, y, flat[y * w + x]);
	A(same && g.get(-1, 0) === 9 && g.get(w, 0) === 9 && g.hash() === plain.hash() && g.ver(0, 0) === 1, 'grid: Grid.from() holds a flat array, cell for cell (the same grid as one written cell by cell)');
	g.set(40, 10, 77); g.set(41, 10, 77);
	const i = Math.floor(10 / g.cs) * g.cw + Math.floor(40 / g.cs), snap = g.chunkSnap(i), other = Grid.from(w, h, flat, { outside: 9 }), v0 = other.ver(1, 0);
	other.chunkLoad(i, JSON.parse(J(snap)));
	let bad = ''; try { other.chunkLoad(i, [1, 5]); } catch (e) { bad = e.message; }
	A(snap.length % 2 === 0 && other.hash() === g.hash() && other.get(40, 10) === 77 && other.ver(1, 0) > v0 && /holds 5 cells/.test(bad) && J(new Grid(64, 64).chunkSnap(0)) === J([0, 1024]), 'grid: one chunk saved and loaded alone makes the other grid the same; a short chunk is refused');
}

// ---------- tape.js: masks and tapes
{
	const B = T.buttons(['left', 'right', 'up', 'down', 'jump', 'swing', 'bomb', 'rope', 'run', 'door']);
	const m = B.pack({ left: true, jump: true });
	A(m === 17 && B.has(m, 'jump') && !B.has(m, 'right') && J(B.unpack(m)) === J({ left: true, right: false, up: false, down: false, jump: true, swing: false, bomb: false, rope: false, run: false, door: false }) && B.hit(1, 17, 'jump') && !B.hit(17, 17, 'jump') && B.let(17, 1, 'jump'), 'tape: buttons pack to a mask; hit() and let() see the edge');
	const tape = new T.Tape(), masks = [];
	const r = new R.Rng(4);
	let cur = 0;
	for (let t = 0; t < 5000; t++) { if (r.chance(1, 12)) cur = r.int(1024); masks.push(cur); tape.push(cur); }
	let ok = tape.length === 5000;
	for (let t = 0; t < 5000; t++) if (tape.at(t) !== masks[t]) ok = false;
	for (const t of [4999, 0, 2500, 17, 4998, 1]) if (tape.at(t) !== masks[t]) ok = false;   // out of order too
	A(ok && tape.at(-1) === 0 && tape.at(5000) === 0, 'tape: at() gives every tick back, in order or not; nothing is held past the end');
	const text = tape.encode(), back = T.Tape.decode(text);
	let same = back.length === tape.length;
	for (let t = 0; t < 5000; t++) if (back.at(t) !== masks[t]) same = false;
	A(same && back.encode() === text && typeof text === 'string' && text.startsWith('t1;'), 'tape: the text form reads back the same');
	const tail = tape.slice(3210), joined = tape.slice(0); let sliceOk = tail.length === 5000 - 3210;
	for (let t = 0; t < tail.length; t++) if (tail.at(t) !== masks[3210 + t]) sliceOk = false;
	const head = new T.Tape(); for (let t = 0; t < 3210; t++) head.push(masks[t]);
	head.append(tail);
	A(sliceOk && joined.encode() === text && head.encode() === text && tape.slice(5000).length === 0 && tape.slice(9999).encode() === 't1;', 'tape: slice() and append() cut and join without losing a tick (the live feed sends slices)');
	let bad = 0;
	for (const s of ['', 'x1;0', 't1;zz*', 't1;-4', 't1;5*0', null, 't2;1']) { try { T.Tape.decode(s); } catch (e) { bad++; } }
	A(bad === 7 && T.Tape.decode('t1;').length === 0, 'tape: a broken or foreign tape is refused, an empty one is fine', String(bad));
	// a 20-minute run at 60 ticks a second, the input changing about 5 times a second
	const long = new T.Tape(); cur = 0;
	for (let t = 0; t < 20 * 60 * 60; t++) { if (r.chance(1, 12)) cur = r.int(1024); long.push(cur); }
	A(long.encode().length < 40000, 'tape: a 20-minute run is under 40 KB (the plan: 15-40 KB a run)', String(long.encode().length));
}

// ---------- tape.js: Run (exact resume)
{
	// a toy engine with every kind of state a real one has: positions in subpixels, a grid, a live rng stream, a tick
	const engine = {
		make: (seed) => ({ t: 0, x: 0, y: 0, vx: 0, vy: 0, rng: new R.Rng(seed), grid: new Grid(64, 64), cheat: 0 }),
		step(s, mask) {
			s.t++;
			s.vx = F.approach(s.vx, (mask & 1 ? -600 : 0) + (mask & 2 ? 600 : 0), 90);
			s.vy = mask & 16 ? -900 : Math.min(1200, s.vy + 70);
			s.x += s.vx; s.y = Math.max(0, s.y + s.vy);
			if (s.rng.chance(1, 9)) s.grid.set(F.fmod(F.px(s.x), 64), s.rng.int(64), 1 + s.rng.int(5));
			s.x += s.cheat;   // (0 unless a test breaks determinism on purpose)
		},
		snapshot: (s) => ({ t: s.t, x: s.x, y: s.y, vx: s.vx, vy: s.vy, rng: s.rng.state, grid: s.grid.snapshot() }),
		restore: (j) => ({ t: j.t, x: j.x, y: j.y, vx: j.vx, vy: j.vy, rng: new R.Rng(0).restore(j.rng), grid: Grid.restore(j.grid), cheat: 0 }),
	};
	const input = new R.Rng(31);
	const play = (run, n, st) => { for (let i = 0; i < n; i++) { if (input.chance(1, 10)) st.m = input.int(32); run.tick(st.m); } };
	const run = new T.Run(engine, engine.make(2024), { guardEvery: 600 }), st = { m: 0 };
	const cuts = [1, 37, 599, 600, 601, 1234, 1800, 2999];
	let exact = true, small = true, drifted = false, last = 0;
	for (const cut of cuts) {
		play(run, cut - last, st); last = cut;
		const save = JSON.parse(J(run.save())), res = T.Run.resume(engine, save);
		if (J(engine.snapshot(res.run.state)) !== J(engine.snapshot(run.state)) || res.run.t !== run.t || res.run.total !== run.total) exact = false;
		if (res.drift) drifted = true;
		if (J(save).length > 8000) small = false;
		// and the resumed run plays on exactly as the first would
		const a = T.Run.resume(engine, save).run, b = T.Run.resume(engine, save).run;
		for (let i = 0; i < 700; i++) { a.tick(i % 7); b.tick(i % 7); }
		if (J(a.save()) !== J(b.save())) exact = false;
	}
	A(exact && !drifted, 'run: saved at 8 different ticks, each resume lands on exactly that state (and plays on the same)');
	A(small && run.guard && run.guard.t === 2400, 'run: a save is small (keyframe + tape + one guard), and the guard is the last 10 s mark', J([J(run.save()).length, run.guard && run.guard.t]));
	// a keyframe (a level's start): the tape starts again, the run's own clock does not
	run.keyframe(); play(run, 250, st);
	const s2 = run.save(), r2 = T.Run.resume(engine, s2);
	A(s2.t === 250 && s2.total === 3249 && s2.guard === null && T.Tape.decode(s2.tape).length === 250 && J(engine.snapshot(r2.run.state)) === J(engine.snapshot(run.state)) && r2.run.total === 3249, 'run: keyframe() restarts the tape and the guard, keeps the run\'s total ticks, and resume still lands exactly', J([s2.t, s2.total]));
	// drift: the engine misbehaves on resume (a determinism bug) -> the guard catches it and the run carries on from the guard
	const d = new T.Run(engine, engine.make(7), { guardEvery: 600 }), sd = { m: 0 };
	play(d, 900, sd);
	const dsave = d.save(), atGuard = dsave.guard.snap;
	const crooked = { ...engine, restore: (j) => { const s = engine.restore(j); if (j.t === 0) s.cheat = 3; return s; } };   // only the keyframe's load is crooked
	const dr = T.Run.resume(crooked, dsave);
	const honest = engine.restore(JSON.parse(atGuard)), tp = T.Tape.decode(dsave.tape);
	for (let t = 600; t < 900; t++) engine.step(honest, tp.at(t));
	A(dr.drift && dr.drift.t === 600 && dr.drift.want !== dr.drift.got && J(engine.snapshot(dr.run.state)) === J(engine.snapshot(honest)) && J(engine.snapshot(dr.run.state)) === J(engine.snapshot(d.state)), 'run: a drift is reported at the guard, and the run resumes from the guard\'s snapshot', J(dr.drift));
	let refused = 0;
	for (const bad of [null, { ...dsave, v: 2 }, { ...dsave, t: 899 }]) { try { T.Run.resume(engine, bad); } catch (e) { refused++; } }
	A(refused === 3, 'run: a save of another format, or whose tape does not match its tick, is refused');
	A(T.hashJSON({ a: 1 }) === T.hashJSON('{"a":1}') && T.hashJSON({ a: 1 }) !== T.hashJSON({ a: 2 }), 'run: hashJSON() is the hash of the JSON text');
}

// ---------- light.js
{
	// a 21 x 11 room, a wall down the middle (x = 10) with a gap at the bottom (y = 9), a lamp on the left
	const solid = (x, y) => x < 0 || y < 0 || x > 20 || y > 10 || x === 0 || y === 0 || x === 20 || y === 10 || (x === 10 && y !== 9);
	const L = new LightMap(21, 11).compute(0, 0, solid, [{ x: 3, y: 3, level: 255 }], { fall: 16, wallFall: 64 });
	A(L.at(3, 3) === 255 && L.at(4, 3) === 239 && L.at(3, 5) === 223 && L.at(5, 5) === 255 - 4 * 16, 'light: it falls off by tile from the lamp');
	A(L.at(10, 3) === 255 - 7 * 16 && L.at(0, 3) === 255 - 3 * 16 && L.at(11, 3) === 255 - 7 * 16 - 64 && L.at(11, 3) < L.at(9, 3) - 64, 'light: a wall\'s face is lit, and rock eats light fast', J([L.at(9, 3), L.at(10, 3), L.at(11, 3)]));
	A(L.at(11, 9) === 255 - (7 + 6 + 1) * 16 && L.at(12, 9) === 15 && L.at(12, 3) === 255 - 7 * 16 - 64 - 16, 'light: it goes through the gap at the open-tile price, and a 1-tile wall costs one wall step', J([L.at(11, 9), L.at(12, 9), L.at(12, 3)]));
	A(L.at(-1, 3) === 0 && L.at(3, 99) === 0, 'light: 0 outside the map');
	const dark = new LightMap(21, 11).compute(0, 0, solid, [], { ambient: 20 });
	const two = new LightMap(21, 11).compute(0, 0, solid, [{ x: 3, y: 3, level: 100 }, { x: 5, y: 3, level: 200 }]);
	A(dark.at(5, 5) === 20 && two.at(3, 3) === 200 - 32 && two.at(5, 3) === 200, 'light: ambient light is the floor; two lamps keep the brighter');
	// the map is a window on a bigger world: the same lamp, seen through a view that starts at (2, 2), and one off the view
	const W = new LightMap(8, 6).compute(2, 2, solid, [{ x: 3, y: 3, level: 255 }]);
	const off = new LightMap(8, 6).compute(6, 2, solid, [{ x: 3, y: 3, level: 255 }]);
	A(W.at(3, 3) === 255 && W.at(5, 5) === L.at(5, 5) && off.at(6, 3) === 255 - 3 * 16 && off.at(7, 3) === 255 - 4 * 16, 'light: a view anywhere in the world sees the same light, also from a lamp just off it', J([W.at(5, 5), off.at(6, 3)]));
}

// ---------- canvas.js
{
	const g = new Grid(100, 70);   // 4 x 3 chunks of 32 tiles; at 16 px a chunk is 512 px
	const drawn = [], blits = [];
	const fake = () => ({ getContext: () => ({ clearRect() {} }) });
	const cache = new C.ChunkCache({ grid: g, tile: 16, makeCanvas: fake, perFrame: 1, drawChunk: (ctx, grid, tx0, ty0, tx1, ty1, tile) => drawn.push([tx0, ty0, tx1, ty1, tile].join(',')) });
	const screen = { drawImage: (c, x, y) => blits.push(x + ',' + y) };
	cache.draw(screen, 400, 300, 400, 225);   // spans chunks (0..1, 0..1)
	A(J(drawn) === J(['0,0,32,32,16', '32,0,64,32,16', '0,32,32,64,16', '32,32,64,64,16']) && J(blits) === J(['-400,-300', '112,-300', '-400,212', '112,212']), 'canvas: the chunks in view are drawn once and placed against the camera', J([drawn, blits]));
	drawn.length = 0; blits.length = 0;
	cache.draw(screen, 400, 300, 400, 225);
	A(drawn.length === 0 && blits.length === 4, 'canvas: a second frame redraws nothing');
	g.set(40, 40, 1); g.set(5, 5, 1); g.set(90, 60, 1);   // two chunks in view, one out of view
	cache.draw(screen, 400, 300, 400, 225);
	const first = drawn.slice();
	cache.draw(screen, 400, 300, 400, 225);
	A(first.length === 1 && drawn.length === 2 && new Set(drawn).size === 2 && drawn.includes('0,0,32,32,16') && drawn.includes('32,32,64,64,16'), 'canvas: only the changed chunks in view are redrawn, at most perFrame a frame', J(drawn));
	drawn.length = 0;
	cache.draw(screen, 1200, 900, 400, 225);   // the far corner: the last chunk is cut by the grid's edge (100 x 70 tiles)
	A(J(drawn) === J(['64,32,96,64,16', '96,32,100,64,16', '64,64,96,70,16', '96,64,100,70,16']), 'canvas: a chunk never drawn is drawn at once (no holes), clipped to the grid', J(drawn));
	drawn.length = 0; cache.clear(); cache.perFrame = 9; cache.draw(screen, 1200, 900, 400, 225);
	A(drawn.length === 4, 'canvas: clear() redraws what is in view');
	const small = new C.ChunkCache({ grid: g, tile: 16, makeCanvas: fake, max: 4, drawChunk() {} });
	small.draw(screen, 0, 0, 1024, 1024); small.draw(screen, 1024, 0, 600, 1024);
	A(small.cache.size <= 6 && [...small.cache.keys()].includes(2), 'canvas: chunks drawn longest ago are dropped, never the ones in view', J([...small.cache.keys()]));
	const f = C.follow;
	A(J(f({ x: 0, y: 0 }, 1000, 500, 400, 225, 1600, 1120)) === J({ x: 800, y: 388 }) && J(f({ x: 0, y: 0 }, 10, 10, 400, 225, 1600, 1120)) === J({ x: 0, y: 0 }) && J(f({ x: 0, y: 0 }, 1590, 1110, 400, 225, 1600, 1120)) === J({ x: 1200, y: 895 }), 'camera: it centres on the target and stops at the level\'s edges');
	A(J(f({ x: 0, y: 0 }, 100, 100, 400, 225, 320, 160)) === J({ x: -40, y: -33 }), 'camera: a level smaller than the view is centred');
	let cam = { x: 0, y: 0 }, steps = 0, mono = true;
	while ((cam.x !== 800 || cam.y !== 388) && steps < 200) { const n = f(cam, 1000, 500, 400, 225, 1600, 1120, 8); if (n.x < cam.x || n.y < cam.y || n.x > 800 || n.y > 388) mono = false; cam = n; steps++; }
	A(mono && steps > 8 && steps < 200 && Number.isInteger(cam.x), 'camera: with easing it glides there and arrives, in whole pixels', String(steps));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
