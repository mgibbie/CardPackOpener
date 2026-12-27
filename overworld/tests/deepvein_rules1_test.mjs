// deepvein_rules1_test.mjs — Deepvein's first rules (deepvein/js/rules1.js), which every run begun before 2026-12-27 keeps
// for ever: played through the engine as an old replay is. The newest rules: deepvein_engine_test.mjs.
// A wall is the same for the same seed; an open tile's two numbers count the gas and the ore still hidden beside it;
// ore scores Chips x a Mult that climbs with ore dug in a row; gas puts out a lamp; dynamite, every charm and every
// shop good do what their text says; a run replays from its seed and actions; a view tells nothing of a covered tile.
// Pure: node only.   node overworld/tests/deepvein_rules1_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const NOW = await import(pathToFileURL(path.join(ROOT, 'deepvein/js/engine.js')).href), R1 = await import(pathToFileURL(path.join(ROOT, 'deepvein/js/rules1.js')).href);
const E = { ...NOW, DIGS: R1.DIGS, TARGETS: R1.TARGETS, gasCount: R1.gasCount, makeWall: R1.makeWall, create: (seed) => NOW.create(seed, 1) };
const { STUCK, stuckSave } = await import('./deepvein_lib.mjs');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const isOre = (c) => 'csgm'.includes(c);
const cov = (S, f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
const ores = (S) => cov(S, isOre), gases = (S) => cov(S, (c) => c === '*'), rocks = (S) => cov(S, (c) => c === '.');
// a rock tile whose opening opens nothing else (it has gas or ore beside it)
const lone = (S) => rocks(S).find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; });

// ---------- the wall ----------
{
	const w = E.makeWall('wall-1', 1);
	A(w.length === E.TILES && E.TILES === 63 && w === E.makeWall('wall-1', 1) && w !== E.makeWall('wall-1', 2) && w !== E.makeWall('wall-2', 1), 'a wall is 9 x 7 tiles, the same for the same seed and level');
	let ok = true;
	for (let lv = 1; lv <= 8; lv++) for (let g = 0; g < 20; g++) {
		const x = E.makeWall('w' + g, lv), gas = [...x].filter((c) => c === '*').length, ore = [...x].filter(isOre).length;
		if (gas !== E.gasCount(lv) || ore !== 14 || x[E.ENTRANCE] !== '.' || E.NEAR[E.ENTRANCE].some((j) => x[j] !== '.')) ok = false;
	}
	A(ok && E.gasCount(8) > E.gasCount(1), 'every level hides 14 ore and more gas the deeper it is; nothing is hidden at the entrance or beside it');
	const worth = (lv) => [...E.makeWall('w', lv)].filter(isOre).reduce((n, c) => n + E.ORES[c].chips, 0);
	A(worth(8) > worth(4) && worth(4) > worth(1) && !E.makeWall('w', 1).includes('m') && E.makeWall('w', 8).includes('m'), 'the ore is richer the deeper you go (Gems only far down)');
	A(E.NEAR[0].length === 3 && E.NEAR[4].length === 5 && E.NEAR[31].length === 8 && E.NEAR[62].length === 3, 'a tile touches up to 8 others');
}
// ---------- a level ----------
{
	const S = E.create('engine-1');
	A(S.level === 1 && S.phase === 'play' && S.digs === E.DIGS && S.lamps === E.LAMPS && S.dynamite === 1 && S.open[E.ENTRANCE] === '1' && E.NEAR[E.ENTRANCE].every((j) => S.open[j] === '1') && E.create('bad seed!') === null, 'a new run: level 1, 16 digs, 3 lamps, 1 dynamite, the entrance and the tiles beside it open');
	const v0 = E.view(S);
	A(v0.cells.every((c, i) => (S.open[i] === '1') === !!c) && !J(v0).includes(S.wall) && v0.seed === undefined && v0.rs === undefined && !J(v0).includes(S.seed) && v0.oresLeft === 14 && v0.gasLeft === 8, 'the view: a covered tile tells nothing; not the wall, not the seed (only how many ore and gas are still hidden)');
	const open = v0.cells.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
	A(open.every((i) => { const c = v0.cells[i]; return c.gas === E.NEAR[i].filter((j) => S.wall[j] === '*').length && c.ore === E.NEAR[i].filter((j) => isOre(S.wall[j])).length; }), "an open tile's numbers: the gas and the ore hidden in the tiles touching it");
	A(!E.act(S, { t: 'dig', at: E.ENTRANCE }).ok && !E.act(S, { t: 'dig', at: 63 }).ok && !E.act(S, { t: 'dig', at: 1.5 }).ok && !E.act(S, { t: 'next' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok && S.acts === E.create('engine-1').acts, 'no digging an open tile or off the wall; no shopping during a level');
	// ore in a row
	const [o1, o2, o3] = ores(S);
	const r1 = E.act(S, { t: 'dig', at: o1 });
	A(r1.ok && r1.gained === E.ORES[S.wall[o1]].chips && S.last.mult === 1 && S.streak === 1 && S.digs === E.DIGS - 1 && S.open[o1] === '1', 'ore: its Chips x 1 for the first');
	const near = E.NEAR[o1].find((j) => S.open[j] === '1' && j !== o1);
	A(near == null || E.view(S).cells[near].ore === E.NEAR[near].filter((j) => isOre(S.wall[j]) && S.open[j] === '0').length, 'the numbers count down: a dug ore is no longer counted by the tiles beside it');
	E.act(S, { t: 'dig', at: o2 }); const r3 = E.act(S, { t: 'dig', at: o3 });
	A(S.last.mult === 3 && r3.gained === E.ORES[S.wall[o3]].chips * 3 && S.streak === 3 && E.view(S).mult === 4, 'the third ore in a row scores x3; the next would score x4');
	// (three ores in a row can clear level 1: the next checks are on a run of their own)
	const S2 = E.create('engine-1'); E.act(S2, { t: 'dig', at: o1 });
	const e = lone(S2);
	const r4 = E.act(S2, { t: 'dig', at: e });
	A(r4.ok && r4.gained === 0 && S2.streak === 0 && J(r4.opened) === J([e]) && E.view(S2).mult === 1, 'an empty dig scores nothing and starts the count again');
	// gas
	const g = gases(S2)[0], lamps = S2.lamps;
	const r5 = E.act(S2, { t: 'dig', at: g });
	A(r5.ok && r5.hit && S2.lamps === lamps - 1 && S2.open[g] === '1' && E.view(S2).cells[g].k === '*' && S2.last.hit, 'gas: a lamp goes out, and the tile is shown for what it was');
	// a pocket
	const P = E.create('engine-pocket');
	const z = rocks(P).find((i) => { const c = E.clues(P.wall, P.open, i); return c.gas + c.ore === 0; });
	if (z != null) { const r = E.act(P, { t: 'dig', at: z }); A(r.opened.length > 1 && r.opened.every((i) => P.wall[i] === '.') && P.digs === E.DIGS - 1, 'a tile with nothing beside it opens the whole pocket around it, for 1 dig', r.opened.length); }
	else A(true, '(no pocket on this wall)');
}
// ---------- dynamite ----------
{
	const S = E.create('engine-blast');
	const at = (() => { for (let i = 0; i < E.TILES; i++) { const zone = [i, ...E.NEAR[i]].filter((j) => S.open[j] === '0'); if (zone.some((j) => S.wall[j] === '*') && zone.some((j) => isOre(S.wall[j]))) return i; } })();
	const zone = [at, ...E.NEAR[at]], want = zone.filter((j) => S.open[j] === '0' && isOre(S.wall[j])).reduce((n, j) => n + E.ORES[S.wall[j]].chips, 0), lamps = S.lamps, digs = S.digs;
	const r = E.act(S, { t: 'blast', at });
	A(r.ok && zone.every((j) => S.open[j] === '1') && r.gained === want && S.lamps === lamps && S.digs === digs && S.dynamite === 0 && S.streak === 0, 'dynamite opens a tile and all those touching it: the gas there costs no lamp, the ore is collected at x1, no dig is spent', [r.gained, want]);
	A(!E.act(S, { t: 'blast', at: 40 }).ok, 'no dynamite, no blast');
	S.dynamite = 1;
	A(!E.act(S, { t: 'blast', at }).ok && S.dynamite === 1, 'a blast where everything is already open is refused (the dynamite is kept)');
}
// ---------- charms ----------
{
	const mk = (charms) => { const S = E.create('engine-charm'); S.charms = charms; return S; };
	const base = (() => { const S = mk([]); const o = ores(S); return { c: o.find((i) => S.wall[i] === 'c'), s: o.find((i) => S.wall[i] === 's'), list: o }; })();
	const dig = (S, at) => E.act(S, { t: 'dig', at }).gained;
	A(dig(mk(['geologist']), base.c) === 35 && dig(mk(['copper']), base.c) === 40 && dig(mk(['copper', 'geologist']), base.c) === 55 && dig(mk(['copper']), base.s) === 40, 'Geologist: +15 Chips an ore; Copper Top: copper is worth 40');
	A(dig(mk(['lucky']), base.c) === 60, 'Lucky Strike: the first ore of a level x3');
	{ const S = mk(['prospector']); dig(S, base.list[0]); dig(S, base.list[1]); A(S.last.mult === 3 && E.view(S).mult === 5, 'Prospector: every ore in a row raises Mult by 2'); }
	{ const S = mk(['steady']); dig(S, base.list[0]); E.act(S, { t: 'dig', at: lone(S) }); A(S.streak === 1, 'Steady Hands: an empty dig keeps the count'); E.act(S, { t: 'dig', at: gases(S)[0] }); A(S.streak === 0, '(gas still breaks it)'); }
	{ const S = mk(['canary']); const g = gases(S); E.act(S, { t: 'dig', at: g[0] }); A(S.lamps === 3 && S.last.saved, 'Canary: the first gas of a level costs no lamp'); E.act(S, { t: 'dig', at: g[1] }); A(S.lamps === 2, '(the second does)'); }
	{ const S = mk(['lastdig']); S.digs = 1; A(dig(S, base.c) === 60, 'Last Light: the last dig of a level x3'); }
	{ const S = E.create('engine-cutter'); S.level = 8; S.charms = ['cutter']; S.wall = E.makeWall(S.seed, 8); S.open = '0'.repeat(63); const m = ores(S).find((i) => S.wall[i] === 'm'), g = ores(S).find((i) => S.wall[i] === 'g'); A(dig(S, g) === 160 && E.act(S, { t: 'dig', at: m }).gained === 320 * 2, 'Gem Cutter: Gold and Gems are worth double (the second in a row x2)'); }
	A(Object.values(E.charmsOf(1)).every((c) => c.text && c.price >= 5) && Object.values(E.goodsOf(1)).every((g) => g.text && g.price >= 3), 'every charm and good says what it does');
}
// ---------- clearing, the shop, losing ----------
const clear = (S) => { while (S.phase === 'play') E.act(S, { t: 'dig', at: ores(S)[0] }); };
{
	const S = E.create('engine-shop'); clear(S);
	A(S.phase === 'shop' && S.score >= E.TARGETS[0] && S.offers.length === E.OFFERS && S.last.pay === 4 + Math.floor(S.digs / 2), 'reaching the target opens the shop and pays 4 coins + 1 for every 2 digs not used', [S.phase, S.score, S.digs]);
	A(!E.act(S, { t: 'dig', at: 40 }).ok && !E.act(S, { t: 'blast', at: 40 }).ok, 'no digging in the shop');
	S.coins = 40; S.lamps = 2; S.offers = [{ t: 'charm', id: 'pack', price: 6 }, { t: 'good', id: 'dynamite', price: 4 }, { t: 'good', id: 'oil', price: 3 }];
	A(E.act(S, { t: 'buy', i: 0 }).ok && S.charms.join() === 'pack' && E.act(S, { t: 'buy', i: 1 }).ok && S.dynamite === 2 && E.act(S, { t: 'buy', i: 2 }).ok && S.lamps === 3 && S.coins === 27, 'a charm, a dynamite and lamp oil are bought');
	S.lamps = E.MAX_LAMPS; S.offers = [{ t: 'good', id: 'oil', price: 3 }, { t: 'good', id: 'bigpack', price: 5 }, null];
	A(!E.act(S, { t: 'buy', i: 0 }).ok && S.coins === 27 && E.act(S, { t: 'buy', i: 1 }).ok && S.pack === 1, 'no oil when every lamp is lit; a Bigger Pack is kept for the run');
	S.coins = 1; S.offers = [{ t: 'good', id: 'dynamite', price: 4 }, null, null];
	A(!E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'reroll' }).ok, 'no buying or rerolling without the coins');
	S.coins = 10;
	A(E.act(S, { t: 'reroll' }).ok && S.coins === 8 && E.rerollCost(S) === 3 && S.offers.every((o) => o && !(o.t === 'charm' && o.id === 'pack')), 'a reroll costs 2, then 1 more each time, and never offers a charm you hold');
	S.charms = ['pack', 'blaster']; const d0 = S.dynamite;
	A(E.act(S, { t: 'next' }).ok && S.level === 2 && S.score === 0 && S.digs === E.DIGS + 3 + 1 && S.dynamite === d0 + 1 && S.lamps === E.MAX_LAMPS && S.wall === E.makeWall(S.seed, 2) && S.streak === 0, 'the next level: a new wall, the lamps as they were (Mule +3 digs, Bigger Pack +1, Blaster +1 dynamite)');
	const c0 = S.coins; S.phase = 'shop';
	A(E.act(S, { t: 'sell', i: 0 }).ok && S.coins === c0 + 3 && S.charms.join() === 'blaster', 'selling a charm pays half its price');
}
{
	const L = E.create('engine-digs');
	while (L.phase === 'play') E.act(L, { t: 'dig', at: lone(L) ?? rocks(L)[0] });
	A(L.phase === 'lost' && L.last.why === 'digs' && L.digs === 0 && E.starsFor(L) === 0, 'out of digs under the target: the run is lost');
	const v = E.view(L);
	A(v.cells.every((c) => c) && v.cells.filter((c) => c.hid).length === [...L.open].filter((c) => c === '0').length && v.cells.filter((c) => c.k === '*').length === 8, 'when a run is over the whole wall is shown');
	const G = E.create('engine-lamps'); const gs = gases(G);
	E.act(G, { t: 'dig', at: gs[0] }); E.act(G, { t: 'dig', at: gs[1] }); E.act(G, { t: 'dig', at: gs[2] });
	A(G.phase === 'lost' && G.last.why === 'lamps' && G.lamps === 0 && G.digs === E.DIGS - 3, 'the third gas puts out the last lamp: the run is lost');
	const W = E.create('engine-win'); W.level = 8; W.wall = E.makeWall(W.seed, 8); W.open = '0'.repeat(63); W.score = E.TARGETS[7] - 1; E.act(W, { t: 'dig', at: ores(W)[0] });
	A(W.phase === 'won' && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', 'clearing level 8 wins the run: 5 stars a level and 20 more');
	A(E.label(E.create('x')) === 'Level 1/8 · 0 / ' + E.TARGETS[0] && E.TARGETS.every((t, i, a) => !i || t > a[i - 1]), 'the label a friend sees; the 8 targets rise');
}
// ---------- nothing left to dig (2026-12-26: such a run never ended, with a dig left and no tile to use it on) ----------
{
	const S = E.replay(STUCK.seed, STUCK.acts);
	const moves = (R) => { let n = 0; for (let at = 0; at < E.TILES; at++) for (const t of ['dig', 'blast']) if (E.act(E.replay(R.seed, R.acts), { t, at }).ok) n++; return n; };
	A(S && S.level === 8 && !S.open.includes('0') && S.score === 1400 && S.score < E.target(S) && S.digs === 1 && S.lamps === 1 && moves(S) === 0, 'a real run with every tile open under the target: no dig and no blast is possible');
	A(S.phase === 'lost' && S.last.why === 'wall' && E.starsFor(S) === 7 * E.STARS.PER_LEVEL, 'so the run is over: lost, and worth the 7 levels it cleared', [S.phase, S.last.why]);
	const before = E.replay(STUCK.seed, STUCK.acts.slice(0, -2));
	A(before.phase === 'play' && moves(before) > 0, '(one dig earlier it was still in play)');
	const R = E.restore(stuckSave(E));
	A(R && R.phase === 'lost' && R.last.why === 'wall' && R.score === 1400, 'a run saved while stuck is not thrown away: it is restored, over');
	A(E.restore({ ...stuckSave(E), score: 9999 }) === null && E.restore({ ...E.serialize(before), phase: 'lost' }) === null, '(a save that says anything else than its recipe is still refused)');
}
// ---------- replays ----------
{
	let rnd = 11; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, shops = 0, blasts = 0;
	for (let g = 0; g < 30; g++) {
		const S = E.create('rp' + g);
		while (S.phase === 'play' || S.phase === 'shop') {
			if (S.phase === 'play') {
				const c = cov(S, () => true);
				if (S.dynamite && r() < 0.15) { if (E.act(S, { t: 'blast', at: c[Math.floor(r() * c.length)] }).ok) blasts++; }
				else if (g % 2 && r() < 0.75 && ores(S).length) E.act(S, { t: 'dig', at: ores(S)[0] });
				else E.act(S, { t: 'dig', at: c[Math.floor(r() * c.length)] });
			} else { shops++; S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, { t: 'buy', i }); }); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); E.act(S, { t: 'next' }); }
		}
		const R = E.replay(S.seed, S.acts);
		if (R && J(E.view(R)) === J(E.view(S)) && /^[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 1) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && S.acts.startsWith(half.acts), 'a replay can stop at any action');
			const o = E.serialize(E.replay(S.seed, S.acts, 3));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, 3))), 'a saved run is restored as it was');
			A(E.restore({ ...o, score: o.score + 5000 }) === null && E.restore({ ...o, acts: o.acts + 'zz' }) === null && E.restore(null) === null, 'a save that does not replay to what it claims is not restored');
		}
	}
	A(checked === 30 && shops > 8 && blasts > 5, '30 runs, dug and blasted and bought through, replay to the same wall from seed + actions', [checked, shops, blasts]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'n') === null && E.replay('rp1', 'dE') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay');
}
{
	const dir = path.join(ROOT, 'deepvein/js'), src = fs.readdirSync(dir).filter((f) => f === 'engine.js' || /^rules/.test(f)).map((f) => fs.readFileSync(path.join(dir, f), 'utf8')).join(' ;\n').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\./.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
