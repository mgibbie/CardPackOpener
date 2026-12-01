// flatlands_engine_test.mjs — Flatlands stage 1: the rules (flatlands/js/engine.js; Plans/FLATLANDS_PLAN.md stage 1:
// "mining and placing, hammer slopes"). Node only.
//   input      a word carries the buttons, a hotbar slot and the cursor, and comes back the same
//   mining     a pick takes a tile in its hardness / the pick's power ticks, and the tile goes to the pack; a rock too
//              hard for the pick, a tile out of reach and bedrock are refused; looking away loses the work done
//   building   a block goes down beside another block or on a wall, never in the body, one every 7 ticks, from the pack
//   hammer     a block is cut to a slope, the other slope, a half and whole again; the cut slope is walked up
//   trees      a trunk cut at its foot comes down whole, as wood
//   loose      sand with nothing under it falls, and what lay on it follows; vines go with their rock
//   hotbar     a slot by number, the next, the one before
//   saves      a game is its seed and what changed: a snapshot is small, restore() gives the same game, and it goes
//              on the same; exact resume through site/plat/tape.js Run; a hand-made world saves whole
//   the world  a new game stands at the seed's start; a body walks the real ground and is never inside rock
//   node overworld/tests/flatlands_engine_test.mjs
import { E, MV, TL, IT, M, K, T, TS, J, Run, Rng, hashJSON, game, word, run, tap, pick, feet, feetPx, kindAt, checker } from './flatlands_lib.mjs';

const A = checker();
const have = (s, key) => IT.count(s.inv, key);

// ---------- input
{
	const s = game(['....', '.E..', '####']);
	const w = E.IN.pack({ held: { left: true, use: true }, slot: 3, ax: -52, ay: 96 }), u = E.IN.unpack(w);
	A(Number.isSafeInteger(w) && E.B.has(u.mask, 'left') && E.B.has(u.mask, 'use') && !E.B.has(u.mask, 'jump') && u.slot === 3 && u.ax === -52 && u.ay === 96, 'input: a word carries the buttons, a slot and the cursor', J(u));
	const far = E.IN.unpack(E.IN.pack({ ax: 9999, ay: -9999 })), bare = E.IN.unpack(E.B.pack({ jump: true }));
	A(far.ax === 508 && far.ay === -508 && bare.ax === 0 && bare.ay === 0 && bare.slot === 0 && E.B.has(bare.mask, 'jump'), 'the cursor is kept within 508 px; a bare mask of buttons is a word too');
	const at = E.IN.unpack(word(s, 'jump', { tx: 3, ty: 0 })); E.step(s, word(s, '', { tx: 3, ty: 0 }));
	A(E.BUTTONS.length <= 12 && at.ax % 4 === 0 && at.ay % 4 === 0 && at.ax > 0 && at.ay < 0 && s.aim.tx === 3 && s.aim.ty === 0, 'the cursor is in steps of 4 px from the body\'s centre, and the engine finds its tile', J([at, s.aim]));
}

// ---------- mining
{
	const s = game(['..........', '..........', '.E........', 'dd#cIX####', '##########']);
	run(s, '', 2); pick(s, 'pick_worn');
	const power = E.ITEMS.pick_worn.power, mine = (tx, ty, max = 400) => { let n = 0; while (s.tiles.get(tx, ty) !== 0 && n < max) { E.step(s, word(s, 'use', { tx, ty })); n++; } return n; };
	const dirt = mine(0, 3);
	A(dirt === Math.ceil(TL.KINDS[K.dirt].hard / power) && have(s, 'dirt') === 1 && s.stats.mined === 1, `a worn pick takes dirt in ${dirt} ticks, and the dirt is in the pack`);
	const stone = mine(2, 3), copper = mine(3, 3);
	A(stone === Math.ceil(TL.KINDS[K.stone].hard / power) && copper === Math.ceil(TL.KINDS[K.copperleaf].hard / power) && have(s, 'stone') === 1 && have(s, 'copperleaf') === 1, `stone in ${stone}, copperleaf ore in ${copper}`);
	const iron = mine(4, 3, 300), rock = mine(5, 3, 100);
	A(iron === 300 && kindAt(s, 4, 3) === 'ironbark' && rock === 100 && s.mine.work === 0, 'ironbark is too hard for a worn pick, and nothing breaks bedrock');
	run(s, 'use', 5, { tx: 1, ty: 3 }); const part = s.mine.work; run(s, 'use', 1, { tx: 6, ty: 3 }); const moved = s.mine.work; run(s, '', 1, { tx: 6, ty: 3 });
	A(part === 5 * power && moved === power && s.mine.work === 0 && kindAt(s, 1, 3) === 'dirt', 'looking at another tile, or letting go, loses the work done');
	const out = mine(9, 4, 60);
	A(out === 60 && s.aim.ok === 0 && kindAt(s, 9, 4) === 'stone', 'a tile out of reach is not touched', J(s.aim));
	A(s.aim.tx === 9 && s.aim.ty === 4, 'the engine says which tile the cursor is on');
}

// ---------- building
{
	const s = game(['........', '........', '...+....', '.E......', '########']);
	run(s, '', 2);
	IT.give(s.inv, 'dirt', 5); pick(s, 'dirt');
	run(s, 'use', 1, { tx: 5, ty: 1 });
	A(kindAt(s, 5, 1) === 'air' && have(s, 'dirt') === 5, 'a block is not put down in mid-air');
	run(s, 'use', 1, { tx: 3, ty: 2 });
	A(kindAt(s, 3, 2) === 'dirt' && have(s, 'dirt') === 4 && s.stats.placed === 1, 'it goes down on a wall behind');
	run(s, 'use', E.R.PLACE_EVERY, { tx: 4, ty: 2 });
	A(kindAt(s, 4, 2) === 'dirt' && have(s, 'dirt') === 3, 'and beside another block, ' + E.R.PLACE_EVERY + ' ticks later');
	const f = feet(s); run(s, 'use', 20, { tx: f.x, ty: f.y });
	A(kindAt(s, f.x, f.y) === 'air', 'never where the body stands');
	pick(s, 'torch'); run(s, 'use', 20, { tx: f.x, ty: f.y });
	A(kindAt(s, f.x, f.y) === 'torch' && have(s, 'torch') === 9, 'a torch is no wall: it goes down at your feet');
	pick(s, 'dirt'); run(s, 'use', 60, { tx: 2, ty: 2 }); run(s, 'use', 60, { tx: 5, ty: 2 }); run(s, 'use', 60, { tx: 2, ty: 1 }); run(s, 'use', 60, { tx: 5, ty: 1 });
	A(have(s, 'dirt') === 0 && s.inv.every((x) => !x || x.k !== 'dirt') && kindAt(s, 2, 1) === 'dirt' && kindAt(s, 5, 1) === 'air', 'the pack runs out, and then nothing is put down', String(have(s, 'dirt')));
}

// ---------- hammer
{
	const s = game(['..........', '..........', '.E..#.....', '####......'.replace('......', '######')]);
	run(s, '', 2); pick(s, 'hammer_worn');
	const shapes = [];
	for (let i = 0; i < 4; i++) { tap(s, 'use', '', { tx: 4, ty: 2 }); shapes.push(TL.shapeOf(s.tiles.get(4, 2))); }
	A(J(shapes) === J([TL.SLOPE_R, TL.SLOPE_L, TL.HALF, TL.FULL]) && kindAt(s, 4, 2) === 'stone', 'a hammer cuts a block to a slope, the other slope, a half, and whole again');
	run(s, 'use', 30, { tx: 4, ty: 2 });
	A(TL.shapeOf(s.tiles.get(4, 2)) === TL.SLOPE_R, 'one cut a press: holding Use does not spin the block');
	let air = 0; for (let i = 0; i < 80; i++) { run(s, 'right'); if (s.p.mode !== 'ground') air++; if (feet(s).x === 4 && feetPx(s) < 3 * 16) break; }
	A(feet(s).x === 4 && feetPx(s) < 3 * 16 && air === 0, 'the slope it made is walked up', J([feet(s), feetPx(s), air]));
}

// ---------- trees, loose ground, vines
{
	const s = game([
		'..LLL.......',
		'..LLL....#..',
		'...Y.....v..',
		'...Y.....v..',
		'.E.Y..s.....',
		'gggggg#g####'.replace('#g', 's#'),
		'############'.replace('######', '#####.')]);
	run(s, '', 2); pick(s, 'pick_worn');
	while (s.tiles.get(3, 4) !== 0) E.step(s, word(s, 'use', { tx: 3, ty: 4 }));
	A(have(s, 'wood') === 3 && [2, 3].every((y) => kindAt(s, 3, y) === 'air') && s.tiles.count((c) => (c & 255) === K.leaves) === 0, 'a trunk cut at its foot comes down whole: 3 wood, and the leaves go', J([have(s, 'wood'), s.tiles.count((c) => (c & 255) === K.leaves)]));
	while (feet(s).x < 5) run(s, 'right'); run(s, '', 20);
	// sand at (6, 4) on sand at (6, 5), over a hole at (5.. wait: the hole is at (5, 6)
	A(kindAt(s, 6, 4) === 'sand' && kindAt(s, 6, 5) === 'sand', 'sand rests on sand');
	while (s.tiles.get(6, 6) !== 0) E.step(s, word(s, 'use', { tx: 6, ty: 6 }));
	run(s, '', 30);
	A(kindAt(s, 6, 6) === 'sand' && kindAt(s, 6, 5) === 'sand' && kindAt(s, 6, 4) === 'air' && s.falling.length === 0, 'the rock under it gone, the sand drops, and the sand on top follows', J([kindAt(s, 6, 4), kindAt(s, 6, 5), kindAt(s, 6, 6)]));
	const v = game(['...#..', '...v..', '...v..', '.E....', '######']);
	run(v, '', 2); pick(v, 'pick_worn'); while (v.tiles.get(3, 0) !== 0) E.step(v, word(v, 'use', { tx: 3, ty: 0 }));
	A(kindAt(v, 3, 1) === 'air' && kindAt(v, 3, 2) === 'air', 'a vine goes with the rock it hung from');
}

// ---------- hotbar
{
	const s = game(['....', '.E..', '####']);
	E.step(s, word(s, '', null, 4)); const a = s.sel; tap(s, 'next'); const b = s.sel; tap(s, 'prev'); tap(s, 'prev'); const c = s.sel;
	E.step(s, word(s, '', null, 1)); tap(s, 'prev');
	A(a === 3 && b === 4 && c === 2 && s.sel === E.HOTBAR - 1, 'hotbar: a slot by number, the next, the one before (it goes round)', J([a, b, c, s.sel]));
	A(s.inv.length === E.SLOTS && s.inv[0].k === 'pick_worn' && s.inv[1].k === 'hammer_worn' && have(s, 'torch') === 10, 'a new character carries a worn pick, a worn hammer, torches, boards and rope');
}

// ---------- the world, and saves
{
	const t0 = Date.now(), s = E.newGame(4242), made = Date.now() - t0;
	run(s, '', 3);
	const sp = s.world.spawn;
	A(s.w === 1800 && s.h === 500 && feet(s).x === sp.x && feet(s).y === sp.y && s.p.mode === 'ground' && E.place(s) === 'The Greenreach' && E.hour(s) === 8, `a new game stands at the start of its seed's world, in the Greenreach, at 8 in the morning (${made} ms)`, J([feet(s), sp, E.place(s)]));
	// play: wander, dig down, build
	const r = new Rng(9), play = (g, n) => { for (let i = 0; i < n; i++) { const names = ['left', 'right', 'right', 'jump', 'down'].filter(() => r.chance(1, 3)).concat('use').join(' '), ax = r.range(-40, 40), ay = r.range(10, 70), slot = r.chance(1, 20) ? r.range(1, 5) : r.chance(1, 3) ? 1 : 0; for (let k = r.range(1, 20); k > 0; k--) E.step(g, E.IN.pack({ held: Object.fromEntries(names.split(' ').filter(Boolean).map((x) => [x, true])), ax, ay, slot })); } };
	let inside = 0;
	for (let i = 0; i < 60; i++) { play(s, 10); if (MV.boxHits(s.tiles, s.p.x, s.p.y, M.W, M.H)) inside++; }
	const snap = E.snapshot(s), text = J(snap);
	A(s.stats.mined > 20 && inside === 0 && s.dirty.tiles.size > 0 && s.dirty.tiles.size < 120, `600 random holds: ${s.stats.mined} tiles mined, ${s.stats.placed} put down, the body never inside rock`, J([s.stats, inside, s.dirty.tiles.size]));
	A(text.length < 60000 && !('world' in snap), `a snapshot is the seed and the ${s.dirty.tiles.size} chunks that changed: ${Math.round(text.length / 1024)} KB`);
	const back = E.restore(JSON.parse(text));
	A(J(E.snapshot(back)) === text && back.tiles.hash() === s.tiles.hash() && back.walls.hash() === s.walls.hash() && back.liquid.hash() === s.liquid.hash(), 'restore() gives the same game: every tile of the world the same');
	const r1 = new Rng(77), r2 = new Rng(77), go = (g, rr) => { for (let i = 0; i < 300; i++) E.step(g, E.IN.pack({ held: { right: rr.chance(1, 2), jump: rr.chance(1, 5), use: true }, ax: rr.range(-60, 60), ay: rr.range(0, 80) })); };
	go(s, r1); go(back, r2);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(back)) && s.tiles.hash() === back.tiles.hash(), 'and the two go on the same');
	let whole = true; JSON.stringify(E.snapshot(s), (k, v) => { if (typeof v === 'number' && !Number.isSafeInteger(v)) whole = false; return v; });
	A(whole, 'every number in the state is whole');
	// exact resume
	const g = E.newGame(4242), runA = new Run(E.ENGINE, g), rr = new Rng(3);
	for (let i = 0; i < 1500; i++) runA.tick(E.IN.pack({ held: { left: rr.chance(1, 2), jump: rr.chance(1, 6), use: rr.chance(2, 3) }, ax: rr.range(-70, 70), ay: rr.range(-20, 90) }));
	const res = Run.resume(E.ENGINE, JSON.parse(J(runA.save())));
	A(!res.drift && J(E.snapshot(res.run.state)) === J(E.snapshot(g)) && res.run.total === 1500, 'exact resume: a save taken at any tick is fast-forwarded to exactly that state');
	let bad = ''; try { E.restore({ ...snap, gen: 99 }); } catch (e) { bad = e.message; }
	let bad2 = ''; try { E.restore({ ...snap, v: 99 }); } catch (e) { bad2 = e.message; }
	A(/generator 99/.test(bad) && /format 99/.test(bad2), 'a save of another generator or a newer format is refused, not guessed at');
}
{
	const s = game(['........', '.E......', 'dddddddd', '########']);
	run(s, '', 2); pick(s, 'pick_worn'); run(s, 'use', 40, { tx: 2, ty: 2 });
	const back = E.restore(JSON.parse(J(E.snapshot(s))));
	A(back.w === 8 && back.h === 4 && back.tiles.hash() === s.tiles.hash() && kindAt(back, 2, 2) === 'air' && E.place(back) === 'The training ground' && J(E.snapshot(back)) === J(E.snapshot(s)), 'a hand-made world saves whole and comes back');
}

// ---------- walking the real ground
{
	let far = 0, inside = 0, worlds = 0;
	for (const seed of [11, 222, 3333]) {
		const s = E.newGame(seed); worlds++;
		const x0 = feet(s).x; let stuck = 0;
		for (let i = 0; i < 2400; i++) { const before = s.p.x; E.step(s, word(s, stuck > 8 && stuck < 40 ? 'right jump' : 'right')); stuck = s.p.x === before ? stuck + 1 : 0; if (stuck > 60) stuck = 0; if (MV.boxHits(s.tiles, s.p.x, s.p.y, M.W, M.H)) inside++; }
		far += Math.abs(feet(s).x - x0);
	}
	A(inside === 0 && far / worlds > 120, `40 seconds of walking right, with a jump only when stopped: ${Math.round(far / worlds)} tiles on average over ${worlds} worlds, never inside rock`, J([far, inside]));
}

A.done();
