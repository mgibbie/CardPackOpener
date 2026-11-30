// descent_liquid_test.mjs — Descent stage 5, part 1: water and magma as drops (descent/js/liquid.js). Node only.
//   pools    water settles in a basin: every drop still there, none in rock, the surface level; it pours through a
//            hole to the basin below; a blast throws it
//   soak     (the plan's stage 5 test) 10 minutes of 1,000 drops sloshing: the same twice, drop for drop; whole
//            numbers; inside its frame budget
//   swimming in water you sink slowly and Jump is a stroke upwards, any time; a long fall into water does not hurt;
//            head under, the breath lasts 10 s, then a heart every 2 s: "Drowned."; out of it, the breath comes back
//   things   a rock sinks, a pot floats; water puts fire out and nothing lights under it; a wet fuse is dead
//   magma    touching it costs a heart; going under is the end; it breaks pots and lights what burns beside it; dig
//            under it and it flows down
//   stone    water on magma turns to rock where they meet (never around you)
//   saves    drops are in the snapshot; a run saved before liquids existed still loads
//   node overworld/tests/descent_liquid_test.mjs
import { E, MV, TL, TH, HM, LQ, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, checker } from './descent_lib.mjs';

const A = checker(), L = LQ.L;
const drops = (s) => s.drops.x.length;
const inRock = (s) => { let n = 0; for (let i = 0; i < drops(s); i++) if (TL.isSolid(s.grids[0].get(Math.floor(s.drops.x[i] / TS), Math.floor(s.drops.y[i] / TS)))) n++; return n; };
const tilesOf = (s, kind) => { const set = new Set(); for (let i = 0; i < drops(s); i++) if (s.drops.k[i] === kind) set.add(Math.floor(s.drops.x[i] / TS) + ',' + Math.floor(s.drops.y[i] / TS)); return set; };
const basin = ['B' + wide(14) + 'B', 'B.E' + wide(12) + 'B', 'B###' + wide(11) + 'B', 'B###wwwwwwww###B', 'B###wwwwwwww###B', 'B###........###B', 'B' + floor(14) + 'B'];

// ---------- pools
{
	const s = world(basin);
	const n0 = drops(s);
	run(s, '', 600);
	const rows = [...tilesOf(s, 0)].map((t) => +t.split(',')[1]), cols = [...tilesOf(s, 0)].map((t) => +t.split(',')[0]);
	// the surface: the topmost drop in each column of tiles
	const top = {}; for (let i = 0; i < drops(s); i++) { const c = Math.floor(s.drops.x[i] / TS); top[c] = Math.min(top[c] === undefined ? 1e9 : top[c], s.drops.y[i]); }
	const tops = Object.values(top), level = (Math.max(...tops) - Math.min(...tops)) / SUB;
	A(n0 === 8 * 2 * 16 && drops(s) === n0 && inRock(s) === 0 && Math.min(...cols) >= 4 && Math.max(...cols) <= 11 && Math.max(...rows) === 5 && Math.min(...rows) >= 3, 'pools: 256 drops of water fall into the basin under them and stay: none lost, none in rock', J([n0, drops(s), inRock(s), Math.min(...rows), Math.max(...rows)]));
	A(level <= 12 && LQ.waterAt(s, 0, 6, 5) && LQ.waterAt(s, 0, 9, 5) && !LQ.waterAt(s, 0, 6, 2) && !LQ.waterAt(s, 1, 6, 5), 'pools: the surface settles level (within three quarters of a tile), and the tiles under it count as water', String(level));
	const hole = world(['B' + wide(12) + 'B', 'B.E' + wide(10) + 'B', 'B###wwww.....B', 'B###wwww.....B', 'B#######.####B', 'B#######.####B', 'B###.........B', 'B###.........B', 'B' + floor(12) + 'B']);
	run(hole, '', 900);
	const low = [...tilesOf(hole, 0)].filter((t) => +t.split(',')[1] >= 6).length, all = drops(hole);
	let below = 0; for (let i = 0; i < all; i++) if (hole.drops.y[i] > 6 * TS) below++;
	A(all === 128 && below > 110 && low >= 4 && inRock(hole) === 0, 'pools: water beside a shaft pours down it and pools below', J([all, below, low]));
	const b = world(basin); run(b, '', 300);
	const before = Math.min(...b.drops.y);
	TH.explode(b, 8 * TS, 5 * TS, 0, null); let high = before; for (let i = 0; i < 40; i++) { run(b, ''); high = Math.min(high, ...b.drops.y); }
	A(high < before - TS / 2 && inRock(b) === 0, 'pools: a blast throws the water up', J([(before - high) / TS]));
}

// ---------- the soak: 10 minutes, twice
{
	const big = ['B' + wide(30) + 'B', 'B.E' + wide(28) + 'B', 'B###' + wide(27) + 'B', ...Array(4).fill('B###' + 'w'.repeat(16) + wide(11) + 'B'), 'B###' + wide(27) + 'B', 'B###....#####....##....#####..B', 'B###....#####....##....#####..B', 'B' + floor(30) + 'B'];
	const soak = () => {
		const s = world(big); s.p.hp = 99;
		const t0 = Date.now();
		for (let t = 0; t < 36000; t++) { E.step(s, 0); if (t % 1500 === 700) TH.explode(s, (6 + (t / 1500) % 20) * TS, 9 * TS, 0, null); }   // stirred by a blast every 25 s (the same ones each time)
		return { s, ms: Date.now() - t0 };
	};
	const a = soak(), b = soak();
	const same = J(a.s.drops) === J(b.s.drops) && J(E.snapshot(a.s)) === J(E.snapshot(b.s));
	A(drops(a.s) > 900 && same && whole(a.s.drops) && inRock(a.s) === 0, 'soak: 10 minutes of ' + drops(a.s) + ' drops, stirred by blasts: the same twice, drop for drop, in whole numbers, none in rock', J([drops(a.s), same, inRock(a.s)]));
	const per = Math.max(a.ms, b.ms) / 36000;
	A(per < 4, 'soak: a tick of the whole game with ' + drops(a.s) + ' drops takes ' + per.toFixed(2) + ' ms here (a frame is 16.7 ms)', String(per));
}

// ---------- swimming and breath
{
	const pool = ['B' + wide(10) + 'B', ...Array(9).fill('B' + wide(10) + 'B'), 'B.E.......###B', 'B###wwwwww###B', 'B###wwwwww###B', 'B###wwwwww###B', 'B###wwwwww###B', 'B###wwwwww###B', 'B' + floor(10) + 'B'];
	const s = world(pool);
	run(s, '', 200); s.p.run = 1; run(s, 'right', 40);
	let sink = 0, swam = false; for (let i = 0; i < 60; i++) { run(s, ''); if (s.p.swim) { swam = true; sink = Math.max(sink, s.p.vy); } }
	const deep = prow(s);
	run(s, '', 200); const bottom = prow(s) === 15 && s.p.mode !== 'stun';
	run(s, 'jump'); run(s, '', 30);   // off the bottom (a jump), then strokes in mid water
	let stroke = 0, risen = false;
	for (let i = 0; i < 260; i++) {
		const v0 = s.p.vy, air0 = s.p.air;
		run(s, i % 14 === 0 ? 'jump' : '');
		if (i % 14 === 0 && v0 > -100 && s.p.vy < -400 && s.p.mode === 'air') stroke = Math.min(stroke, s.p.vy);
		if (s.p.air > air0) risen = true;   // the head came out: the breath began to come back
	}
	const up = stroke;
	A(swam && sink > 0 && sink <= M.SINK && bottom && up <= -M.STROKE + 100 && up >= -M.STROKE && risen && s.p.hp === 4, 'swimming: in water you sink slowly (' + (M.SINK / 256).toFixed(1) + ' px a tick at most); Jump is a stroke upwards, again and again, to the surface', J([swam, sink, deep, bottom, up, risen]));
	const dive = world(['B' + wide(8) + 'B', 'B.E' + wide(6) + 'B', 'B###' + wide(5) + 'B', ...Array(10).fill('B###' + wide(5) + 'B'), ...Array(4).fill('B###wwwww#'.slice(0, 9) + 'B'), 'B' + floor(8) + 'B']);
	run(dive, '', 200); dive.p.run = 1; run(dive, 'right', 60); run(dive, '', 200);
	A(dive.p.hp === 4 && dive.p.mode !== 'stun' && prow(dive) >= 13, 'swimming: a fall of 11 tiles into deep water does not hurt', J([dive.p.hp, dive.p.mode, prow(dive)]));
	// breath
	const d = world(pool); run(d, '', 200); d.p.run = 1; run(d, 'right', 40); run(d, '', 260);
	const under = d.p.air < L.AIR && d.p.swim === 1;
	let n = 0, firstHurt = -1, t0 = d.total; while (d.phase === 'play' && n++ < 4000) { run(d, ''); if (firstHurt < 0 && d.p.hp < 4) firstHurt = d.total - t0; }
	A(under && d.phase === 'dead' && d.death.text === 'Drowned.' && firstHurt > 300 && L.AIR === 600 && L.DROWN_EVERY === 120, 'breath: with your head under water it lasts 10 s; then a heart every 2 s: "Drowned."', J([under, firstHurt, d.death]));
	const b = world(pool); run(b, '', 200); b.p.run = 1; run(b, 'right', 40); run(b, '', 400);
	const low = b.p.air; for (let i = 0; i < 400; i++) run(b, i % 12 === 0 ? 'jump' : 'left');
	A(low < 300 && b.p.air === L.AIR && b.p.hp === 4, 'breath: out of the water it comes back', J([low, b.p.air, prow(b)]));
}

// ---------- things in water; fire and water
{
	const pool = ['B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B.E...r..p...B', 'B###wwwwwww##B', 'B###wwwwwww##B', 'B###wwwwwww##B', 'B###wwwwwww##B', 'B' + floor(12) + 'B'];
	const s = world(pool); run(s, '', 400);
	const rock = of(s, 'rock')[0], pot = of(s, 'pot')[0];
	A(tileY(rock) === 6 && pot && tileY(pot) <= 4 && rock.wet > 0 && pot.wet > 0, 'things: a rock sinks to the bottom; a pot floats at the top; both are wet', J([tileY(rock), pot && tileY(pot)]));
	const f = world(['B' + floor(12) + 'B', 'B.E...v......B', 'B.....v......B', 'B###wwvwwww##B', 'B###wwvwwww##B', 'B###wwwwwww##B', 'B' + floor(12) + 'B']);
	run(f, '', 200);
	TH.ignite(f, 0, 6, 4); const refused = f.fires.length === 0;
	TH.ignite(f, 0, 6, 1); run(f, '', 400);
	A(refused && f.fires.length === 0 && f.grids[0].get(6, 1) === TL.EMPTY && f.grids[0].get(6, 2) === TL.EMPTY, 'fire: nothing lights under water; a fire that burns down a vine goes out when it reaches the water', J([refused, f.fires.length]));
	const w = world(pool); run(w, '', 300);
	const bomb = TH.addThing(w, 'bomb', 7 * TS, 5 * TS, 0, { fuse: 100 }); const rat = TH.addThing(w, 'rat', 8 * TS, 5 * TS, 0, { fire: 100 });
	run(w, '', 200);
	A(bomb.fuse === 0 && w.things.includes(bomb) && rat.fire === 0 && !w.fx.some((e) => e.k === 'boom') && w.grids[0].count((v) => v === TL.ROCK) === world(pool).grids[0].count((v) => v === TL.ROCK), 'things: a bomb that falls in water is a dud; a burning rat that falls in is put out', J([bomb.fuse, rat.fire]));
}

// ---------- magma
{
	const lake = ['B' + wide(14) + 'B', 'B' + wide(14) + 'B', 'B.E....p.......B', 'B###mmmmmmm=v##B'.replace('=v', '..'), 'B###mmmmmmm..##B', 'B###mmmmmmm..##B', 'B' + floor(14) + 'B'];
	const s = world(lake); run(s, '', 200);
	A(of(s, 'pot').length === 0 && LQ.magmaAt(s, 0, 6, 5) && tilesOf(s, 1).size > 6, 'magma: it pools like water; a pot that falls in breaks', J([of(s, 'pot').length, tilesOf(s, 1).size]));
	stand(s, 3 * 16 + 8, 1); s.p.run = 0; let hurt = -1; for (let i = 0; i < 200 && hurt < 0; i++) { run(s, 'right'); if (s.p.hp < 4) hurt = i; }
	A(hurt >= 0 && s.p.hp === 3 && s.hist[0].by === 'magma' && s.phase === 'play', 'magma: touching it costs a heart (and throws you up)', J([hurt, s.p.hp, s.hist.map((h) => h.verb)]));
	const u = world(['B' + wide(8) + 'B', 'B.E' + wide(6) + 'B', 'B###' + wide(5) + 'B', 'B###mmmm#B', 'B###mmmm#B', 'B###mmmm#B', 'B###mmmm#B', 'B' + floor(8) + 'B']); u.p.hp = 99;
	run(u, '', 200); Object.assign(u.p, MV.makePlayer(6, 5), { hp: 99, inv: 600 }); run(u, '', 30);
	A(u.phase === 'dead' && u.death.text === 'Fell into magma.', 'magma: going under it is the end: "Fell into magma."', J([u.phase, u.death]));
	const v = world(['B' + floor(12) + 'B', 'B.E.....v....B', 'B.......v....B', 'B###mmmmv..##B', 'B###mmmm...##B', 'B' + floor(12) + 'B']);
	let lit = false; for (let i = 0; i < 300; i++) { run(v, ''); if (v.fires.length) lit = true; }
	A(lit && v.grids[0].count((t) => t === TL.VINE) === 0, 'magma: it lights what burns beside it (a vine hanging into it burns away)');
	const dig = world(['B' + wide(10) + 'B', 'B.E' + wide(8) + 'B', 'B' + wide(10) + 'B', 'B##mmmmmm##B', 'B##mmmmmm##B', 'B##########B', 'B##########B', 'B##......##B', 'B##......##B', 'B' + floor(10) + 'B']);
	run(dig, '', 200); const up0 = tilesOf(dig, 1).size;
	dig.grids[0].set(5, 5, TL.EMPTY); dig.grids[0].set(5, 6, TL.EMPTY); run(dig, '', 600);
	let down = 0; for (let i = 0; i < drops(dig); i++) if (dig.drops.y[i] > 7 * TS) down++;
	A(up0 > 6 && down > 60 && drops(dig) === 6 * 2 * 16, 'magma: dig under it and it flows down the hole', J([up0, down, drops(dig)]));
}

// ---------- water on magma: stone
{
	const s = world(['B' + wide(12) + 'B', 'B.E..wwww....B', 'B....wwww....B', 'B' + wide(12) + 'B', 'B' + wide(12) + 'B', 'B###mmmmmm###B', 'B###mmmmmm###B', 'B' + floor(12) + 'B']);
	const rock0 = s.grids[0].count((v) => v === TL.ROCK), n0 = drops(s);
	run(s, '', 600);
	const made = s.grids[0].count((v) => v === TL.ROCK) - rock0;
	A(made >= 4 && drops(s) < n0 - 60 && s.fx.length >= 0 && inRock(s) < 12, 'stone: water poured on magma turns to rock where they meet, and both are used up', J([made, n0, drops(s), inRock(s)]));
	const me = world(['B' + wide(8) + 'B', 'B.E' + wide(6) + 'B', 'B' + floor(8) + 'B']); me.p.hp = 99;
	const px = Math.floor((me.p.x + M.W / 2) / SUB), py = Math.floor(me.p.y / SUB) + 8;
	for (let i = 0; i < 20; i++) { me.drops.x.push((px - 2) * SUB, (px + 1) * SUB); me.drops.y.push((py + i % 3) * SUB, (py + i % 3) * SUB); me.drops.vx.push(0, 0); me.drops.vy.push(0, 0); me.drops.k.push(0, 1); }
	run(me, '', 20);
	A(!MV.boxSolid(me.grids[0], me.p.x, me.p.y, M.W, MV.height(me.p)), 'stone: it never forms around you');
}

// ---------- saves
{
	const s = world(basin); run(s, '', 100);
	const snap = J(E.snapshot(s)), copy = E.restore(JSON.parse(snap));
	run(s, 'right jump', 300); run(copy, 'right jump', 300);
	A(J(E.snapshot(copy)) === J(E.snapshot(s)) && JSON.parse(snap).drops.x.length === 256 && LQ.waterAt(copy, 0, 6, 5), 'saves: the drops are in the snapshot, and a restored state pours on exactly as the original');
	const old = JSON.parse(J(E.snapshot(E.newRun(9)))); delete old.drops; delete old.bank; delete old.p.swim; delete old.p.air;
	const loaded = E.restore(old); run(loaded, 'right jump', 120);
	A(loaded.drops.x.length === 0 && loaded.p.air === 600 && loaded.phase === 'play' && whole(E.snapshot(loaded)), 'saves: a run saved before liquids existed still loads and plays (a dry level, full breath)');
}

A.done();
