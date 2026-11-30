// descent_cisterns_test.mjs — Descent stage 5, part 2: the Drowned Cisterns, and the run's longer route. Node only.
//   route     a run by today's rules: the Rootworks (4), the Drowned Cisterns (3), the Gearmaw. A run keeps the rules it
//             began on: a save or a replay from before the Cisterns still goes from level 4 to the Gearmaw
//   unchanged the Rootworks' levels are built exactly as before (their fingerprints, taken from the code before this
//             change, are pinned here): old replays play as they did
//   rooms     42 new rooms, each keeping the promise of its kind however it is mirrored and filled
//   levels    300 Cisterns levels: the exit can be reached, 75 tiles of water at most, eels and graspers in deep
//             pools, no maw toad or strider, 1 level in 3 flooding; the same every time
//   water     a Cisterns level's water runs and settles without a drop lost or in rock
//   creatures the eel patrols its pool, darts at a swimmer and bites, and only flops out of water; the grasper holds a
//             swimmer down for a second and a half, then rests; the sword makes it let go
//   flooding  a spring in the roof over the entrance pours until the level holds all it can
//   node overworld/tests/descent_cisterns_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TL, TH, HM, G, LQ, CR, Grid, Rng, M, P, H, SUB, TS, J, k, run, tap, world, of, tileX, tileY, pcol, prow, whole, wide, floor, centre, mid, stand, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RM = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/rooms.js')).href), RP = await import(pathToFileURL(path.resolve(HERE, '../../descent/js/replay.js')).href), { Tape } = await import(pathToFileURL(path.resolve(HERE, '../../site/plat/tape.js')).href);
const A = checker();
const { RW, RH, CISTERN_ROOMS } = RM;
const mirror = (rows) => rows.map((r) => [...r].reverse().join(''));
const toExit = (s) => { s.things = []; s.traps = []; s.drops = LQ.noDrops(); Object.assign(s.p, MV.makePlayer(s.lvl.exit.x, s.lvl.exit.y), { mode: 'ground', hp: 4 }); run(s, ''); run(s, 'door'); run(s, '', 2); };

// ---------- the route
{
	const s = E.newRun(21, 2);   // (the rules the Cisterns came in on: later rules go on to the Vaults)
	const places = [E.place(s)]; for (let i = 0; i < 7; i++) { toExit(s); places.push(E.place(s)); }
	A(J(places) === J(['The Rootworks 1 of 4', 'The Rootworks 2 of 4', 'The Rootworks 3 of 4', 'The Rootworks 4 of 4', 'The Drowned Cisterns 1 of 3', 'The Drowned Cisterns 2 of 3', 'The Drowned Cisterns 3 of 3', 'The Gearmaw']) && s.rev === 2 && E.RULES_REV >= 2 && E.levelsOf(s) === 7 && s.lvl.area === 'boss' && !!s.boss, 'route: by the rules of the day, the Rootworks (4 levels), the Drowned Cisterns (3), then the Gearmaw', J(places));
	const old = E.newRun(21, 1); for (let i = 0; i < 4; i++) toExit(old);
	A(old.rev === 1 && E.levelsOf(old) === 4 && E.place(old) === 'The Gearmaw' && !!old.boss, 'route: a run on the old rules still goes from level 4 to the Gearmaw');
	const saved = JSON.parse(J(E.snapshot(E.newRun(21)))); delete saved.rev; delete saved.lvl.area; delete saved.lvl.feature; delete saved.lvl.spring;
	const back = E.restore(saved); for (let i = 0; i < 4; i++) toExit(back);
	A(back.rev === 1 && E.place(back) === 'The Gearmaw', 'route: a run saved before the Cisterns existed keeps the route it began on');
	const tape = new Tape(); for (let i = 0; i < 50; i++) tape.push(i % 3);
	const now = RP.unpack(RP.pack(9, tape)), then = RP.unpack(RP.pack(9, tape, 1));
	A(now.rev === E.RULES_REV && then.rev === 1 && RP.unpack(RP.pack(9, tape, E.RULES_REV + 1)) === null && now.tape.length === 50, 'route: a replay says which rules it was played on (one from before the Cisterns reads as the old rules; one from the future is refused)');
	A(E.stars({ ...s, phase: 'won' }) === 8 + 25 + 0 && E.progress(s) === 7, 'route: such a win pays for 8 levels cleared (and the Gearmaw)', String(E.stars({ ...s, phase: 'won' })));
}

// ---------- the Rootworks, unchanged
{
	const PINNED = [[1, 1, 2870845847, 854770101, 25, 3, 35], [7, 2, 958136809, 2673427384, 26, 34, 35], [4242, 3, 3008954478, 3645908132, 27, 5, 35], [99, 4, 2858876230, 287391612, 29, 29, 35], [123456, 1, 3338368364, 1964491552, 27, 16, 35], [31337, 4, 3804471687, 205359303, 36, 11, 35]];
	const now = PINNED.map(([seed, level]) => { const lv = G.makeLevel(seed, level); return [seed, level, lv.front.hash(), lv.back.hash(), lv.things.length, lv.exit.x, lv.exit.y]; });
	A(J(now) === J(PINNED), 'unchanged: 6 Rootworks levels have the fingerprints they had before the Cisterns were added (terrain, back layer, things, exit)', J(now));
}

// ---------- the rooms
{
	const kinds = Object.keys(CISTERN_ROOMS), all = kinds.flatMap((kd) => CISTERN_ROOMS[kd].map((rows, n) => ({ kd, n, rows })));
	const bad = [];
	for (const { kd, n, rows } of all) {
		const id = kd + n;
		if (rows.length !== RH || rows.some((r) => r.length !== RW)) { bad.push(id + ' size'); continue; }
		if (rows.some((r) => /[^#.Hv=?1w]/.test(r))) bad.push(id + ' mark');
		rows.forEach((r, y) => [...r].forEach((c, x) => { if (c === 'v' && !(y > 0 && (rows[y - 1][x] === '#' || rows[y - 1][x] === 'v'))) bad.push(id + ' vine'); }));
		if (kd !== 'side' && !(/[.w]/.test(rows[6][0]) && /[.w]/.test(rows[7][0]) && /[.w]/.test(rows[6][RW - 1]) && /[.w]/.test(rows[7][RW - 1]) && rows[8][0] === '#' && rows[8][RW - 1] === '#')) bad.push(id + ' sides');
		if ((kd === 'drop' || kd === 'shaft') && !/^[^#]{2}$/.test(rows[8].slice(5, 7))) bad.push(id + ' hole');
		if ((kd === 'land' || kd === 'shaft') && rows[0].slice(4, 8) !== '....') bad.push(id + ' roof');
	}
	const mine = new Set(all.map((t) => t.rows.join('\n'))), roots = new Set(Object.values(RM.ROOMS).flat().map((r) => r.join('\n')));
	A(!bad.length && all.length === 42 && mine.size === 42 && [...mine].filter((t) => roots.has(t)).length <= 2 && all.filter((t) => t.rows.join('').includes('w')).length >= 34, 'rooms: 42 Cisterns rooms, well formed, different from each other and from the Rootworks\' (2 plain ones aside), 34+ with water', J([bad.slice(0, 5), all.length, [...mine].filter((t) => roots.has(t)).length]));
	// each keeps its kind's promise (as descent_gen_test.mjs checks the Rootworks')
	const BOX = ['############', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '#..........#', '############'];
	const HALL = BOX.map((r, y) => (y === 6 || y === 7 ? '............' : r)), ABOVE = BOX.map((r, y) => (y === 8 ? '#####..#####' : r)), BELOW = BOX.map((r, y) => (y === 0 ? '####....####' : r));
	const rng = new Rng(88), broke = [];
	let tried = 0;
	for (const kd of ['corridor', 'drop', 'land', 'shaft']) CISTERN_ROOMS[kd].forEach((tpl, n) => {
		for (const flip of [false, true]) for (let roll = 0; roll < 12; roll++) {
			tried++;
			const g = new Grid(RW * 3, RH * 3, { fill: TL.ROCK, outside: TL.BORDER }), x0 = RW, y0 = RH;
			G.stamp(g, G.fillRoom(flip ? mirror(tpl) : tpl, rng), x0, y0); G.stamp(g, HALL, 0, y0); G.stamp(g, HALL, 2 * RW, y0);
			const top = kd === 'land' || kd === 'shaft', bottom = kd === 'drop' || kd === 'shaft';
			if (top) G.stamp(g, ABOVE, x0, 0);
			if (bottom) G.stamp(g, BELOW, x0, 2 * RH);
			const Lc = [x0 - 1, y0 + 7], Rc = [x0 + RW, y0 + 7], under = (r) => { for (let x = x0; x < x0 + RW; x++) if (r.on(x, 2 * RH + 7)) return true; return false; };
			const id = kd + n + (flip ? 'm' : ''), fromL = G.reach(g, Lc[0], Lc[1]), fromR = G.reach(g, Rc[0], Rc[1]);
			if (!fromL.on(Rc[0], Rc[1])) broke.push(id + ' L>R'); if (!fromR.on(Lc[0], Lc[1])) broke.push(id + ' R>L');
			if (bottom && !(under(fromL) && under(fromR))) broke.push(id + ' >hole');
			if (top) for (const col of [4, 7]) { const fromT = G.reach(g, x0 + col, RH - 2); if (!(fromT.on(Lc[0], Lc[1]) && fromT.on(Rc[0], Rc[1]))) broke.push(id + ' T>sides'); if (bottom && !under(fromT)) broke.push(id + ' T>hole'); }
		}
	});
	A(!broke.length, `rooms: all ${tried} variants can be crossed both ways on foot (no swimming needed), and reach their hole / are reached from their roof`, [...new Set(broke)].slice(0, 8).join(' | '));
}

// ---------- 300 levels
{
	const bad = [], n = { water: 0, eel: 0, grasp: 0, flood: 0, first: 0 }, hashes = new Set();
	for (let seed = 1; seed <= 300; seed++) {
		const level = 5 + seed % 3, lv = G.makeLevel(seed * 2246822519 >>> 0, level, 'cisterns'), f = lv.front, id = 'seed' + seed;
		if (lv.area !== 'cisterns') bad.push(id + ' area');
		if (!G.reach(f, lv.entrance.x, lv.entrance.y).on(lv.exit.x, lv.exit.y)) bad.push(id + ' exit unreachable');
		if (lv.liquids.length > G.WATER_TILES || lv.liquids.length < 10) bad.push(id + ' water ' + lv.liquids.length);
		if (lv.liquids.some((q) => f.get(q.x, q.y) !== TL.EMPTY && f.get(q.x, q.y) !== TL.SPIKES && f.get(q.x, q.y) !== TL.VINE)) bad.push(id + ' water in rock');
		if (lv.things.some((t) => t.k === 'maw' || t.k === 'strider')) bad.push(id + ' a Rootworks creature');
		if (lv.things.filter((t) => t.k === 'rat').length > 2) bad.push(id + ' rats');
		const wet = new Set(lv.liquids.map((q) => q.x + ',' + q.y));
		for (const t of lv.things.filter((t) => t.k === 'eel' || t.k === 'grasp')) { n[t.k]++; if (!TL.isSolid(f.get(t.x, t.y + 1)) || TL.isSolid(f.get(t.x, t.y))) bad.push(id + ' ' + t.k + ' not on a pool floor'); }
		if (level === 6 && !lv.shop) bad.push(id + ' no stall on the 2nd Cisterns level');
		if (lv.spring) { n.flood++; if (lv.feature !== 'flooding' || TL.isSolid(f.get(lv.spring.x, lv.spring.y)) || !TL.isSolid(f.get(lv.spring.x, lv.spring.y - 1))) bad.push(id + ' spring'); }
		n.water += lv.liquids.length; if (!lv.attempt) n.first++; hashes.add(f.hash()); void wet;
		if (seed <= 30) { const again = G.makeLevel(seed * 2246822519 >>> 0, level, 'cisterns'); if (again.front.hash() !== f.hash() || J(again.liquids) !== J(lv.liquids) || J(again.things) !== J(lv.things) || J(again.spring) !== J(lv.spring)) bad.push(id + ' not the same twice'); }
	}
	A(!bad.length && hashes.size >= 299, 'levels: 300 Cisterns levels: the exit reachable on foot, 10-75 tiles of water, no maw toad or strider, a stall on the 2nd; the same every time', J([bad.slice(0, 6), hashes.size]));
	A(n.eel >= 300 && n.grasp > 60 && n.flood > 70 && n.flood < 130 && n.first >= 255, 'levels: eels in every level and graspers in some, on pool floors; about 1 level in 3 is flooding; ' + n.first + ' of 300 built on the first try', J(n));
}

// ---------- a real Cisterns level: its water
{
	const s = E.newRun(77); for (let i = 0; i < 4; i++) toExit(s);
	const drops0 = s.drops.x.length, tiles = Math.round(drops0 / 16);
	s.things = s.things.filter((t) => !TH.KINDS[t.k].creature); s.traps = []; s.p.hp = 99; s.lvl.spring = null;
	run(s, '', 900);
	let inRock = 0; for (let i = 0; i < s.drops.x.length; i++) if (TL.isSolid(s.grids[0].get(Math.floor(s.drops.x[i] / TS), Math.floor(s.drops.y[i] / TS)))) inRock++;
	const wetTiles = s.wetW.reduce((a, v) => a + (v >= LQ.L.WET ? 1 : 0), 0);
	A(s.lvl.area === 'cisterns' && drops0 >= 160 && s.drops.x.length === drops0 && inRock === 0 && wetTiles >= 8 && whole(E.snapshot(s)), 'water: a real Cisterns level starts with ' + tiles + ' tiles of water; after 15 s not a drop is lost or in rock, and it has pooled', J([drops0, s.drops.x.length, inRock, wetTiles]));
	const copy = E.restore(JSON.parse(J(E.snapshot(s)))); run(s, 'right jump', 200); run(copy, 'right jump', 200);
	A(J(E.snapshot(copy)) === J(E.snapshot(s)), 'water: and the level snapshots exactly');
}

// ---------- the eel
{
	const pool = ['B' + wide(16) + 'B', 'B.E' + wide(14) + 'B', 'B###' + wide(13) + 'B', 'B###wwwwwwwwww###B', 'B###wwwwwwwwww###B', 'B###wwwwwwwwww###B', 'B' + floor(16) + 'B'];
	const s = world(pool); run(s, '', 300);
	const eel = TH.addThing(s, 'eel', 9 * TS, 6 * TS, 0);
	let minX = eel.x, maxX = eel.x, minY = eel.y; for (let i = 0; i < 600; i++) { run(s, ''); minX = Math.min(minX, eel.x); maxX = Math.max(maxX, eel.x); minY = Math.min(minY, eel.y); }
	A(maxX - minX > 5 * TS && minX >= 4 * TS && maxX + 14 * SUB <= 14 * TS && minY >= 3 * TS && s.p.hp === 4, 'eel: it patrols its pool from end to end, and stays in the water', J([(minX / TS).toFixed(1), (maxX / TS).toFixed(1)]));
	eel.x = 12 * TS; eel.y = 5 * TS; eel.face = -1;   // (at the far end, so it is the eel that comes to the swimmer, not the swimmer who lands on the eel)
	s.p.run = 1; run(s, 'right', 60); let bit = -1, fastest = 0, x1 = eel.x;
	for (let i = 0; i < 400 && bit < 0; i++) { run(s, i % 12 === 0 ? 'jump' : ''); fastest = Math.max(fastest, Math.abs(eel.x - x1)); x1 = eel.x; if (s.p.hp < 4) bit = i; }
	A(bit >= 0 && fastest === CR.C.EEL_DART && s.hist.some((h) => h.by === 'an eel'), 'eel: it darts at a swimmer (' + (CR.C.EEL_DART / 256).toFixed(1) + ' px a tick) and bites', J([bit, fastest, s.hist.map((h) => h.verb)]));
	const dry = world(['B' + wide(10) + 'B', 'B.E' + wide(8) + 'B', 'B' + floor(10) + 'B']); const e2 = TH.addThing(dry, 'eel', 6 * TS, 2 * TS, 0); const ex = e2.x; run(dry, '', 120);
	A(e2.x === ex && tileY(e2) === 1, 'eel: out of water it does not swim');
}

// ---------- the grasper
{
	const pool = ['B' + wide(12) + 'B', 'B.E' + wide(10) + 'B', 'B###' + wide(9) + 'B', ...Array(5).fill('B###wwwwww###B'), 'B' + floor(12) + 'B'];
	const mk = () => { const s = world(pool); run(s, '', 300); const g = TH.addThing(s, 'grasp', 7 * TS, 8 * TS, 0); s.p.run = 0; return [s, g]; };
	const [s, g] = mk();
	stand(s, 3 * 16 + 8, 1); let held = -1, n = 0;
	while (held < 0 && n++ < 600) { run(s, centre(s) < 7 * 16 - 2 ? 'right' : n % 12 === 0 ? 'jump' : ''); if (g.st === 2) held = n; }
	const y0 = s.p.y; let pulled = true, strokes = 0, t = 0;
	while (g.st === 2 && t++ < 300) { const v = s.p.vy; run(s, t % 6 === 0 ? 'jump' : ''); if (s.p.vy < 0) strokes++; if (s.p.vy < CR.C.GRASP_PULL && s.p.mode === 'air') pulled = false; void v; }
	A(held > 0 && t >= CR.C.GRASP_HOLD - 2 && t <= CR.C.GRASP_HOLD + 2 && strokes === 0 && s.p.y >= y0 && g.cool > 0 && s.p.hp === 4, 'grasper: swim over it and it holds you down for a second and a half (your strokes do nothing), then rests', J([held, t, strokes, pulled, g.cool]));
	const [c, g2] = mk();
	stand(c, 3 * 16 + 8, 1); n = 0; while (g2.st !== 2 && n++ < 600) run(c, centre(c) < 7 * 16 - 2 ? 'right' : n % 12 === 0 ? 'jump' : '');
	const caught = g2.st === 2; TH.KINDS.grasp && HM.hurtCreature(c, g2, 1, 0, 0); run(c, '');
	A(caught && g2.st !== 2 && g2.hp === 1, 'grasper: hurt, it lets go', J([caught, g2.st, g2.hp]));
}

// ---------- flooding
{
	let s = null; for (let seed = 1; seed < 60 && !s; seed++) { const r = E.newRun(seed); for (let i = 0; i < 4; i++) toExit(r); if (r.lvl.spring) s = r; }
	s.things = []; s.traps = []; s.p.hp = 99;
	const d0 = s.drops.x.length; run(s, '', 400); const d1 = s.drops.x.length; run(s, '', 6000);
	A(s.lvl.feature === 'flooding' && d1 - d0 >= 90 && d1 - d0 <= 100 && s.drops.x.length <= LQ.L.CAP && s.drops.x.length > 1100, 'flooding: a flooding level\'s spring adds a drop every 4 ticks until the level holds all it can (' + LQ.L.CAP + ' drops)', J([d0, d1, s.drops.x.length]));
}

A.done();
