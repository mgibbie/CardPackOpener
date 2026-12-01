// flatlands_wither_test.mjs — Flatlands stage 7, part 2: the Withering spreads (flatlands/js/wither.js;
// Plans/FLATLANDS_PLAN.md section 6 and stage 7's test: "the spread stays out of the starting area"). Node only.
import { E, TL, IT, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { WITHER, M } = E;
const kind = (s, x, y) => s.tiles.get(x, y) & 255, isW = (k) => k === K.witherturf || k === K.witherstone;
const have = (s, k) => IT.count(s.inv, k);
/** Runs the spread alone, many looks at once (the rest of the game has no part in it). -> cells withered */
const spread = (s, looks) => { let n = 0; for (let i = 0; i < looks; i++) { s.t += WITHER.EVERY - (s.t % WITHER.EVERY); n += E.stepWither(s, E.setTile); } return n; };

// ---------------------------------------------------------------- it creeps, from its edge
{
	const s = E.newGame(1, { calm: 1 }), w = s.world.wither;
	const before = E.witheredIn(s, 0, s.w - 1), tiles0 = s.tiles.hash();
	run(s, '', WITHER.EVERY - 1);
	A(s.tiles.hash() === tiles0, 'for ' + (WITHER.EVERY - 1) + ' ticks nothing withers');
	const got = spread(s, 4000), after = E.witheredIn(s, 0, s.w - 1);
	A(got > 20 && after === before + got, '4,000 looks (100 minutes of play): ' + got + ' more cells are withered (' + before + ' to ' + after + ')');
	// every new one touches the old Withering or another new one: it creeps, it does not jump
	const base = E.newGame(1, { calm: 1 }); let loose = 0, outside = 0, near = 0, far = 0;
	for (let y = 2; y < s.h - 2; y++) for (let x = 2; x < s.w - 2; x++) {
		if (!isW(kind(s, x, y)) || isW(kind(base, x, y))) continue;
		if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => isW(kind(s, x + dx, y + dy)))) loose++;
		if (x < w.x0 - WITHER.REACH || x > w.x1 + WITHER.REACH) outside++;
		if (Math.abs(x - s.spawn.x) < WITHER.KEEP) near++;
		if (x < w.x0 || x > w.x1) far++;
	}
	A(loose === 0, 'each newly withered cell lies against withered ground: it creeps out from its edge');
	A(outside === 0 && near === 0, 'none is more than ' + WITHER.REACH + ' tiles from where the Withering began, and none within ' + WITHER.KEEP + ' tiles of the start');
	console.log('    ' + far + ' of the ' + got + ' are past its first edges');
	// what it makes of what
	const made = new Set(); for (let y = 2; y < s.h - 2; y++) for (let x = 2; x < s.w - 2; x++) if (isW(kind(s, x, y)) && !isW(kind(base, x, y))) made.add(TL.KINDS[kind(base, x, y)].key + '>' + TL.KINDS[kind(s, x, y)].key);
	A([...made].every((m) => /^(grass|dirt|sand|snow|mud|miregrass)>witherturf$|^(stone|sandstone|ice)>witherstone$/.test(m)) && made.size >= 1, 'soil turns to withered turf and stone to witherstone (' + [...made].join(', ') + '); ore and what you built are left alone');
	// saved: what withered is in the save, and it goes on the same
	const b = E.restore(JSON.parse(J(E.snapshot(s))));
	A(b.tiles.hash() === s.tiles.hash(), 'what has withered is kept through a save');
	run(s, '', 2000); run(b, '', 2000);
	A(hashJSON(E.snapshot(s)) === hashJSON(E.snapshot(b)), 'and it goes on the same after a load');
}
// ---------------------------------------------------------------- the start is never reached, however long
{
	// a world whose start is as near the Withering as any of the first 40 seeds'
	let best = null; for (let seed = 1; seed <= 40; seed++) { const g = E.newGame(seed, { calm: 1 }), w = g.world.wither, d = Math.min(Math.abs(w.x0 - g.spawn.x), Math.abs(w.x1 - g.spawn.x)); if (!best || d < best.d) best = { seed, d }; }
	const s = E.newGame(best.seed, { calm: 1 }); s.turned = 1;   // (and the world turned: three times as fast)
	spread(s, 20000);
	let nearest = 1e9; for (let y = 2; y < s.h - 2; y++) for (let x = Math.max(2, s.spawn.x - 80); x <= Math.min(s.w - 3, s.spawn.x + 80); x++) if (isW(kind(s, x, y))) nearest = Math.min(nearest, Math.abs(x - s.spawn.x));
	A(nearest >= WITHER.KEEP, 'seed ' + best.seed + ' starts ' + best.d + ' tiles from the Withering: after 20,000 looks at three times the pace, the nearest withered cell is ' + nearest + ' tiles from the start');
}
// ---------------------------------------------------------------- how fast
{
	const s = E.newGame(1, { calm: 1 });
	const a = E.looksNow(s); s.beaten.blight = 1; const slow = E.looksNow(s); s.turned = 1; const both = E.looksNow(s); s.beaten = {}; const fast = E.looksNow(s);
	A(a === WITHER.LOOKS && slow === a / 3 && fast === a * 3 && both === a, 'the Blight Heart beaten, it spreads a third as fast; the world turned, three times as fast (' + [a, slow, fast, both].join(', ') + ' cells a look)');
	const custom = E.newGame(1, { calm: 1, world: world(['....', 'E...', '####']) });
	A(spread(custom, 50) === 0, 'a hand-made world has no Withering to spread');
}
// ---------------------------------------------------------------- a trench stops it; powder turns it back
{
	// a block of ground beside the Withering is withered by hand, 24 deep; then the same 20,000 looks with and
	// without a trench one tile wide down its far side
	const grow = (trench) => {
		const s = E.newGame(1, { calm: 1 }), w = s.world.wither, bx = w.x1 + 4;
		for (let x = bx; x < bx + 6; x++) for (let y = s.world.surface[x]; y < s.world.surface[x] + 24; y++) if (TL.isSolid(s.tiles.get(x, y))) E.setTile(s, x, y, K.witherstone);
		const tx = bx + 6;
		if (trench) for (let y = 2; y < s.h - 2; y++) E.setTile(s, tx, y, 0);
		spread(s, 20000);
		let beyond = 0; for (let y = 2; y < s.h - 2; y++) for (let x = tx + (trench ? 1 : 0); x <= tx + 40; x++) if (isW(kind(s, x, y))) beyond++;
		return beyond;
	};
	const open = grow(false), cut = grow(true);
	A(open > 5 && cut === 0, 'withered ground with soil beside it: left alone it spreads on (' + open + ' cells in 20,000 looks); with a trench one tile wide down its side, nothing beyond the trench withers', J([open, cut]));
	// purify powder
	const p = E.newGame(1, { calm: 1 }); IT.give(p.inv, 'purify_powder', 3); pick(p, 'purify_powder');
	const px = p.world.wither.cx, py = p.world.surface[px];
	p.p.x = px * TS; p.p.y = py * TS - M.H; p.p.vx = 0; p.p.vy = 0; run(p, '', 3);
	const before = E.witheredIn(p, px - 3, px + 3);
	E.step(p, word(p, '', { tx: px, ty: py })); E.step(p, word(p, 'use', { tx: px, ty: py })); E.step(p, word(p, '', { tx: px, ty: py }));
	const after = E.witheredIn(p, px - 3, px + 3);
	A(have(p, 'purify_powder') === 2 && before - after >= 6 && kind(p, px, py) === K.grass && kind(p, px, py + 2) !== K.witherstone, 'purify powder thrown at withered ground: ' + (before - after) + ' cells round the cursor turn back (turf to grass at the top, stone to stone), and one powder is spent');
	E.step(p, word(p, 'use', { tx: px, ty: py })); E.step(p, word(p, '', { tx: px, ty: py }));
	A(have(p, 'purify_powder') === 2 && p.fx.some((e) => e.text === 'Nothing here is withered'), 'where nothing is withered it is not spent, and says so');
	A(E.STOCK.some((q) => q.who === 'herbalist' && q.k === 'purify_powder') && E.RECIPES.some((r) => r.out === 'purify_powder' && r.at === 'pot'), 'the Herbalist sells it, and it is brewed at the pot');
}
A.done();
