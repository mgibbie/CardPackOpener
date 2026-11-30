// descent_currents_test.mjs — Descent: the Drowned Cisterns' currents (descent/js/currents.js; rules 9). Node only.
//   rules     rules 9: a Cisterns level may have currents; the same run on rules 8 has none and is otherwise the same;
//             a run saved before the currents restores with none
//   finds     300 Cisterns levels: every current lies on the level's own water, a pool's top rows, 5+ tiles long,
//             at most 3 deep, at most 2 a level, never two on one tile; the same every time
//   carries   a swimmer is carried its way at 180 a tick; swimming with it adds up, against it you still gain; out of
//             the water, on a vine, or in a pool with no current, nothing; loose things drift, what lives there does not
//   dry       a current whose water is gone does nothing
//   exact     whole numbers; a snapshot in the current restores to the same run; the Codex knows it; replays carry rules 9
//   node overworld/tests/descent_currents_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, MV, TH, G, LQ, M, SUB, TS, J, run, world, of, whole, wide, floor, checker } from './descent_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const CN = await imp('descent/js/currents.js'), CX = await imp('descent/js/codex.js'), RP = await imp('descent/js/replay.js'), { Tape } = await imp('site/plat/tape.js');
const A = checker(), CU = CN.CU;
const at = (s, c) => { s.things = []; s.traps = []; s.drops = LQ.noDrops(); Object.assign(s.p, MV.makePlayer(c.x, c.y), { mode: 'ground', hp: 4 }); run(s, ''); };
const through = (s, c) => { at(s, c); run(s, 'door'); run(s, '', 2); };
const put = (s, x, y) => { Object.assign(s.p, MV.makePlayer(x, y), { mode: 'air', hp: 4 }); s.p.fy = s.p.y + M.H; };
// a pool 16 tiles long and 4 deep (columns 4..19, rows 3..6), a bank either side
const POOL = (extra) => { const rows = ['B' + wide(22) + 'B', 'B.E' + wide(20) + 'B', 'B###' + wide(16) + '###B', ...Array(4).fill('B###' + 'w'.repeat(16) + '###B'), 'B' + floor(22) + 'B'].map((r) => [...r]); if (extra) extra(rows); return world(rows.map((r) => r.join(''))); };
const flow = (s, dir) => { s.lvl.currents = [{ x0: 4, x1: 19, y0: 3, y1: 6, dir }]; };   // (the whole pool, to its floor)
/** Settles the pool, drops the adventurer in at a column, lets them sink, then: how far they go in n ticks holding these buttons. */
const drift = (dir, keys, n = 40, col = 11) => { const s = POOL(); if (dir) flow(s, dir); run(s, '', 60); put(s, col, 4); run(s, '', 30); const x0 = s.p.x; run(s, keys, n); return { dx: s.p.x - x0, swim: s.p.swim, s }; };

// ---------- the rules
{
	A(E.RULES_REV >= 9 && CU.REV === 9 && RP.REPLAY_FORMAT >= 9 && CU.PUSH === 180 && CU.PUSH < M.SWIM, 'rules: the currents came with rules 9; the push (180) is less than a swim (' + M.SWIM + ')');
	let found = null;
	for (let seed = 70; seed < 90 && !found; seed++) {
		const now = E.newRun(seed, 9), old = E.newRun(seed, 8);
		for (const s of [now, old]) for (let i = 0; i < 4; i++) through(s, s.lvl.exit);
		if (E.place(now) === 'The Drowned Cisterns 1 of 3' && now.lvl.currents.length) found = { now, old, seed };
	}
	const { now, old } = found, a = E.snapshot(now), b = E.snapshot(old);
	const same = J({ ...a, rev: 0, lvl: { ...a.lvl, currents: 0 } }) === J({ ...b, rev: 0, lvl: { ...b.lvl, currents: 0 } });
	A(now.lvl.currents.length >= 1 && old.lvl.currents.length === 0 && same, 'rules: a Cisterns level has its currents; the same run on rules 8 has none, and everything else is the same', J([found.seed, now.lvl.currents, old.lvl.currents.length]));
	const first = E.newRun(found.seed);
	A(first.lvl.currents.length === 0, 'rules: no currents above the Cisterns');
	const saved = JSON.parse(J(a)); delete saved.lvl.currents;
	const back = E.restore(saved), whole2 = E.restore(JSON.parse(J(a)));
	A(J(back.lvl.currents) === '[]' && J(whole2.lvl.currents) === J(now.lvl.currents) && J(E.snapshot(whole2)) === J(a), 'rules: a run saved before the currents restores with none; one saved with them restores exactly');
}

// ---------- where they run
{
	const bad = [], n = [0, 0, 0];
	let tiles = 0;
	for (let seed = 1; seed <= 300; seed++) {
		const level = 5 + seed % 3, sd = seed * 2246822519 >>> 0, lv = G.makeLevel(sd, level, 'cisterns'), id = 'seed' + seed;
		const list = CN.findCurrents(sd, lv, level), wet = new Set(lv.liquids.filter((q) => !q.k).map((q) => q.x + ',' + q.y)), taken = new Set();
		n[list.length]++;
		if (list.length > CU.MOST) bad.push(id + ' count');
		for (const c of list) {
			if (c.x1 - c.x0 + 1 < CU.LONG) bad.push(id + ' short');
			if (c.y1 - c.y0 + 1 > CU.DEEP || c.y1 < c.y0) bad.push(id + ' deep');
			if (c.dir !== 1 && c.dir !== -1) bad.push(id + ' dir');
			for (let x = c.x0; x <= c.x1; x++) {
				if (wet.has(x + ',' + (c.y0 - 1))) bad.push(id + ' not a top row');
				for (let y = c.y0; y <= c.y1; y++) { if (!wet.has(x + ',' + y)) bad.push(id + ' on a dry tile'); if (taken.has(x + ',' + y)) bad.push(id + ' two on a tile'); taken.add(x + ',' + y); tiles++; }
			}
		}
		if (J(CN.findCurrents(sd, lv, level)) !== J(list)) bad.push(id + ' not the same twice');
		if (!whole(list)) bad.push(id + ' not whole numbers');
	}
	A(!bad.length, 'finds: 300 Cisterns levels: every current is on the level\'s own water, a pool\'s top rows, 5+ long, 3 deep at most, never two on a tile', bad.slice(0, 6).join(' ; '));
	A(n[1] + n[2] >= 150 && tiles > 1000, 'finds: at least half the levels have a current (the rest have no pool 5 tiles long)', J([n, tiles]));
}

// ---------- carried
{
	const none = drift(0, ''), right = drift(1, ''), left = drift(-1, '');
	A(none.swim === 1 && none.dx === 0 && right.dx === 40 * CU.PUSH && left.dx === -40 * CU.PUSH, 'carries: a swimmer doing nothing is carried the current\'s way at 180 a tick; in a pool with none, not at all', J([none.dx, right.dx, left.dx]));
	const withIt = drift(1, 'right', 20), plain = drift(0, 'right', 20), against = drift(1, 'left', 20), plainL = drift(0, 'left', 20);
	A(withIt.dx === plain.dx + 20 * CU.PUSH && against.dx === plainL.dx + 20 * CU.PUSH && against.dx < 0 && against.dx > plainL.dx, 'carries: swimming with it adds up; against it you still gain, slowly', J([withIt.dx, plain.dx, against.dx, plainL.dx]));
	// to the wall, and no further: never into rock
	const wall = drift(1, '', 400);
	A(20 * TS - (wall.s.p.x + M.W) >= 0 && 20 * TS - (wall.s.p.x + M.W) < CU.PUSH && !MV.boxSolid(wall.s.grids[0], wall.s.p.x, wall.s.p.y, M.W, MV.height(wall.s.p)), 'carries: it presses you to the pool\'s wall and no further', String(wall.s.p.x / SUB));
	// on the bank, out of the water: nothing
	const dry = POOL(); flow(dry, 1); run(dry, '', 60); const bx = dry.p.x; run(dry, '', 60);
	A(dry.p.swim === 0 && dry.p.x === bx, 'carries: on the bank it does not reach you');
	// below a current's rows (a found one is 3 deep at most): the bottom is still water
	const deep = POOL(); flow(deep, 1); deep.lvl.currents[0].y1 = 3; run(deep, '', 60); put(deep, 11, 5); run(deep, '', 40); const dx0 = deep.p.x; run(deep, '', 30);
	A(deep.p.swim === 1 && deep.p.x === dx0, 'carries: under the current\'s rows the water is still');
	// holding on to a vine
	const vine = POOL((rows) => { for (let y = 2; y <= 6; y++) rows[y][11] = 'v'; }); flow(vine, 1); run(vine, '', 60); put(vine, 11, 4); run(vine, 'up', 6);
	const mode = vine.p.mode, vx0 = vine.p.x; run(vine, 'up', 20);
	A(mode === 'climb' && vine.p.mode === 'climb' && vine.p.x === vx0, 'carries: holding on to a vine, you are not carried', J([mode, vine.p.mode, vine.p.x - vx0]));
	// things
	const loose = POOL(); flow(loose, 1); run(loose, '', 60);
	const still = POOL(); run(still, '', 60);
	const rock = TH.addThing(loose, 'rock', 8 * TS, 5 * TS, 0), eel = TH.addThing(loose, 'eel', 14 * TS, 6 * TS, 0), eel2 = TH.addThing(still, 'eel', 14 * TS, 6 * TS, 0);
	const r0 = rock.x, e0 = eel.x; run(loose, '', 30); run(still, '', 30);
	A(rock.x === r0 + 30 * CU.PUSH && eel.x === eel2.x && !eel.dead && e0 === 14 * TS - 7 * SUB, 'carries: a loose rock drifts with it; an eel swims as it does in still water', J([rock.x - r0, eel.x - e0, eel2.x - e0]));
}

// ---------- dry
{
	const s = POOL(); flow(s, 1); run(s, '', 30); s.drops = LQ.noDrops(); LQ.recount(s); put(s, 11, 5); run(s, '', 40); const x0 = s.p.x; run(s, '', 40);
	A(s.p.swim === 0 && s.p.x === x0 && CN.currentAt(s, 0, 11, 4) === 0, 'dry: a current whose water is gone does nothing');
	const t = POOL(); flow(t, -1); run(t, '', 60);
	A(CN.currentAt(t, 0, 11, 4) === -1 && CN.currentAt(t, 1, 11, 4) === 0 && CN.currentAt(t, 0, 2, 1) === 0, 'dry: it runs where its water is, in the front layer only');
}

// ---------- exact
{
	const s = POOL(); flow(s, 1); run(s, '', 60); put(s, 8, 4); run(s, '', 20);
	const snap = JSON.parse(J(E.snapshot(s))), t = E.restore(snap);
	A(whole(E.snapshot(s)) && s.p.swim === 1, 'exact: whole numbers in the current');
	run(s, 'right', 50); run(t, 'right', 50);
	A(J(E.snapshot(s)) === J(E.snapshot(t)), 'exact: a snapshot in the current restores to the same run');
	const seen = {}, w = POOL(); flow(w, 1); run(w, '', 30);
	const got = CX.observe(w, seen), none = POOL(); run(none, '', 30);
	A(CX.BY_ID.current && got.includes('current') && got.includes('water') && !CX.observe(none, {}).includes('current'), 'exact: the Codex knows a current when its water is on screen, and not a still pool');
	const tape = new Tape(); for (let i = 0; i < 40; i++) tape.push(i % 3);
	const back = RP.unpack(RP.pack(77, tape, 9)), old = RP.unpack(RP.pack(77, tape, 8));
	A(back && back.rev === 9 && old && old.rev === 8 && of(w, 'stone').length === 0, 'exact: a replay carries rules 9; one of rules 8 is still read as rules 8');
}

A.done();
