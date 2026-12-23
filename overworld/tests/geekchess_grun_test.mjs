// geekchess_grun_test.mjs — the GAMBONANZA-LIKE RUN (geekchess/js/grun.js; Plans/GEEK_CHESS_PLAN.md stage 5): the start, the
// formation, a game won and paid, pieces lost for good, promotions and gold and ghosts undone after a game, the stalemate
// strikes, the shop (reroll, upgrade, tokens, square placement, selling), the bosses' rules, the gambits' run hooks, and a
// whole run recorded and replayed (the record carries the mode).
//   node overworld/tests/geekchess_grun_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), G = await imp('geekchess/js/grun.js'), E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { GAMBITS } = await imp('geekchess/js/content/gambits.js');
const { GBOSS_ITEMS } = await imp('geekchess/js/content/gbosses.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); } };
const open = (run, k, test = () => true) => R.runActions(run).find((a) => a.k === k && test(a));
const go = (run) => R.runAct(run, open(run, 'go'));
/** Plays the match out: you at Club, the opponent at the run's level. */
function playOut(run, mine = 2) {
	let n = 0;
	while (run.phase === 'match' && n++ < 600) run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? mine : run.level, seed: R.aiSeed(run) }) });
	return run;
}
/** A run in its formation, with this roster and this opponent (tests set the state directly). */
function crafted(roster, foe, more = {}) {
	const run = R.newRun({ seed: 11, mode: 'gambit' });
	run.roster = roster.map(([type, x, y, mods], i) => ({ rid: i + 1, type, mods: mods || {}, at: x === null ? null : [x, y] }));
	run.nextRid = roster.length + 1;
	run.foe = foe.map(([type, x, y, mods]) => ({ type, x, y, mods: mods || {} }));
	return Object.assign(run, more);
}

// ---- the start
{
	const run = R.newRun({ seed: 1, mode: 'gambit' });
	A(run.mode === 'gambit' && run.phase === 'formation' && run.money === 5 && run.cap === 3 && run.roster.length === 3, 'a run: 3 pieces off the wheel, $5, a cap of 3, the formation first', run.roster.map((p) => p.type));
	A(run.roster.every((p) => p.at && p.at[1] <= 1) && G.boardSize(run).join() === '5,5', 'they stand on your first two rows of a 5 x 5 board');
	A(run.foe.length && run.foe.every((p) => p.y >= 3), "the opponent's pieces are on its two rows", run.foe);
	const same = R.newRun({ seed: 1, mode: 'gambit' });
	A(JSON.stringify(same) === JSON.stringify(run) && JSON.stringify(R.newRun({ seed: 2, mode: 'gambit' }).roster) !== JSON.stringify(run.roster) || JSON.stringify(R.newRun({ seed: 3, mode: 'gambit' }).roster) !== JSON.stringify(run.roster), 'the same seed, the same run; another seed, another');
	let w = 0, n = 0;
	for (let s = 1; s <= 300; s++) for (const p of R.newRun({ seed: s, mode: 'gambit' }).roster) { n++; if (p.type === 'gp') w++; }
	A(Math.abs(w / n - 0.6) < 0.06, `the wheel gives a pawn about 60 times in 100 (${Math.round((100 * w) / n)})`);
}
// ---- the formation
{
	let run = crafted([['N', 0, 0], ['B', 1, 0], ['gp', 2, 1], ['R', null]], [['gp', 0, 3]]);
	A(!open(run, 'place', (a) => a.i === 3 && !run.roster.some((q) => q.at && q.at[0] === a.at[0] && q.at[1] === a.at[1])), 'at the cap (3 on the board) a piece can not come out of the Stock onto an empty cell');
	run = R.runAct(run, open(run, 'place', (a) => a.i === 3 && a.at[0] === 0 && a.at[1] === 0));
	A(run.roster[3].at.join() === '0,0' && run.roster[0].at === null, 'onto a taken cell it swaps: the knight goes to the Stock');
	run = R.runAct(run, open(run, 'place', (a) => a.i === 1 && a.at[0] === 4 && a.at[1] === 1));
	A(run.roster[1].at.join() === '4,1', 'a piece on the board moves to any free cell of your rows');
	run = go(run);
	A(run.phase === 'match' && run.match.w === 5 && run.match.reserve[0].length === 1 && run.match.reserve[0][0].type === 'N' && run.match.cap[0] === 3, 'Go: the match, your Stock its reserve, your cap its cap');
	A(!open(crafted([['N', null]], [['gp', 0, 3]]), 'go'), 'no Go with nothing on the board');
}
// ---- a game won: the payout; what was taken is gone; promotions, gold and ghosts undone
{
	let run = crafted([['Q', 0, 0], ['gp', 2, 0], ['N', 4, 0]], [['gp', 0, 3], ['gp', 4, 3]]);
	run.money = 12;
	run = go(run);
	// the queen takes one pawn, they move, a pawn of ours steps; then the queen takes the other
	const step = (pred) => { run = R.runAct(run, { k: 'move', a: E.actions(run.match).find(pred) }); };
	step((a) => a.cap && a.capSq === 15);
	step(() => true);
	run = playOut(run);
	A(run.phase === 'shop' && run.last.won, 'the game is won: the shop', run.last);
	const L = Object.fromEntries(run.last.lines);
	A(L['Win reward'] === 2 && L['Pieces taken'] === 2 && L.Interest === 2 && run.money === 12 + run.last.total, 'paid: $2 (game 1), $1 a piece taken, interest $1 for every $5 held ($12: $2)', run.last.lines);
}
{
	// a pawn promotes, a piece turns golden, a ghost joins: after the game the pawn is a pawn, gold paid and gone, no ghost
	let run = crafted([['gp', 0, 1, { golden: 1 }], ['R', 4, 0]], [['N', 4, 4], ['gp', 2, 3]]);
	run.tiles = [{ x: 4, y: 1, k: 'mirror' }];
	run = go(run);
	run = R.runAct(run, { k: 'move', a: E.actions(run.match).find((a) => a.from === 4 && a.to === 9) });   // the rook onto the Mirror square
	A(run.match.reserve[0].some((r) => r.mods && r.mods.phantom), 'a Mirror square placed in the shop works in the game: a ghost copy');
	run = playOut(run);
	if (run.phase === 'shop') {
		A(!run.roster.some((p) => p.mods.phantom) && !run.roster.some((p) => p.mods.golden) && !run.roster.some((p) => p.mods.promoted), 'after the game: no ghosts, no gold, no promotions left', run.roster);
		A((run.last.lines.find((l) => l[0] === 'Golden pieces') || [])[1] === 2 || !run.roster.some((p) => p.rid === 1), 'a golden piece that came through pays $2');
	} else A(false, 'that game should be won', run.last);
	let p = crafted([['gp', 0, 3], ['R', 4, 0]], [['N', 4, 4]]);
	p = go(p);
	p = R.runAct(p, { k: 'move', a: E.actions(p.match).find((a) => a.promo === 'Q') });
	p = playOut(p);
	A(p.phase === 'shop' && p.roster.find((x) => x.rid === 1) && p.roster.find((x) => x.rid === 1).type === 'gp', 'a promoted pawn is a pawn again after the game', p.roster);
	let t = crafted([['gp', 0, 3], ['R', 4, 0]], [['N', 4, 4]]);
	t.gambits = [{ k: 'tenure' }];
	t = go(t);
	t = R.runAct(t, { k: 'move', a: E.actions(t.match).find((a) => a.promo === 'Q') });
	t = playOut(t);
	A(t.phase === 'shop' && t.roster.find((x) => x.rid === 1).type === 'Q', 'with Tenure it stays a queen');
}
{
	// a piece taken is gone for the run; a stalemate is a strike and the formation again
	let run = crafted([['gp', 0, 1], ['N', 4, 0]], [['R', 0, 4], ['R', 1, 4], ['R', 2, 4], ['Q', 3, 4], ['Q', 4, 4]]);
	run = go(run);
	run = playOut(run, 0);
	A(run.phase === 'lost' && run.last.why === 'all captured', 'losing every piece loses the run', run.last);
	let st = crafted([['gp', 0, 1]], [['gp', 0, 3]]);
	st = go(st);
	st = playOut(R.runAct(st, { k: 'move', a: E.actions(st.match).find((a) => a.to === 10) }));   // (they pass, then you are stuck)
	A(st.phase === 'formation' && st.strikes === 1 && st.last.why === 'stalemate' && st.roster.length === 1 && st.foe.length === 1, 'stuck: a stalemate, a strike, the same game again from the formation', [st.phase, st.strikes, st.last]);
	st.strikes = 2;
	st = go(st);
	st = playOut(R.runAct(st, { k: 'move', a: E.actions(st.match).find((a) => a.to === 10) }));   // (they pass, then you are stuck)
	A(st.phase === 'lost' && st.last.why === 'three stalemates', 'the third stalemate ends the run');
}
// ---- the shop
{
	let run = crafted([['Q', 0, 0]], [['gp', 0, 3]]);
	run = playOut(go(run));
	run.money = 60;
	const items = JSON.stringify(run.shop.items);
	A(run.shop.items.length === 3 && run.shop.items.filter((o) => o && o.what === 'gambit').length === 2 && run.shop.items[2].what === 'piece' && run.shop.tokens.length === 3, 'the shop: 2 gambits, a piece, 3 tokens', run.shop);
	A(run.shop.items.every((o) => !o || o.what !== 'gambit' || GAMBITS[o.key].rarity !== 'legendary'), 'no legendary gambit in the shop (without the Treasure Map)');
	const costs = [];
	for (let i = 0; i < 3; i++) { costs.push(G.rerollCost(run)); run = R.runAct(run, { k: 'reroll' }); }
	A(costs.join() === '2,4,6' && JSON.stringify(run.shop.items) !== items, 'rerolls cost $2, $4, $6 and change the offers', costs);
	run.money = 60;
	run = R.runAct(run, { k: 'upgrade' });
	A(run.cap === 4 && run.money === 50 && G.GRUN.UPGRADE(run.cap) === 15, 'the cap: +1 for $10, then $15');
	// a piece token: a pick
	run.shop.tokens = [{ what: 'token', key: 'piece2', price: 7 }, { what: 'token', key: 'gambit', price: 5 }, { what: 'token', key: 'tile2', price: 6 }];
	const before = run.roster.length;
	run = R.runAct(run, { k: 'token', i: 0 });
	A(run.phase === 'token' && run.token.offers.length === 2 && run.money === 43, 'Piece Token II: a pick of 2 ($7)');
	run = R.runAct(run, { k: 'take', i: 1 });
	A(run.phase === 'shop' && run.roster.length === before + 1, 'the piece taken joins you');
	run = R.runAct(run, { k: 'token', i: 1 });
	const rar = run.token.offers.map((o) => GAMBITS[o.key].rarity);
	A(run.token.offers.length === 3 && rar.every((x) => x === run.token.rarity) && open(run, 'take', (a) => a.i === -1), 'Gambit Token: 3 gambits of one rarity, or none', rar);
	run = R.runAct(run, { k: 'take', i: 0 });
	A(run.gambits.length === 1, 'the gambit taken is held');
	run = R.runAct(run, { k: 'token', i: 2 });
	A(run.token.kind === 'tile' && run.token.offers.length === 3, 'Square Token II: a pick of 3 squares');
	const k = run.token.offers[0];
	run = R.runAct(run, { k: 'take', i: 0 });
	A(run.phase === 'tile', 'then where it goes');
	run = R.runAct(run, { k: 'tile', at: [2, 2] });
	A(run.phase === 'shop' && run.tiles.some((t) => t.x === 2 && t.y === 2 && t.k === k), 'the square stays on the board for the run', run.tiles);
	const nxt = R.runAct(R.runAct(run, { k: 'next' }), { k: 'go' });
	A(nxt.match.terrain[2 * 5 + 2] && nxt.match.terrain[2 * 5 + 2].k === k, 'and is on the next game\'s board');
	// selling
	const g = run.gambits[0], m0 = run.money;
	run = R.runAct(run, { k: 'sell', what: 'gambit', i: 0 });
	A(run.money === m0 + Math.floor(GAMBITS[g.k].price / 2), 'a gambit sells for half its price');
	const q = run.roster.findIndex((p) => p.type === 'Q'), m1 = run.money;
	run = R.runAct(run, { k: 'sell', what: 'piece', i: q });
	A(run.money === m1 + 5, 'a queen sells for $5 (half of $10)');
}
// ---- gambits' run hooks
{
	let run = crafted([['N', 0, 0], ['N', 1, 0], ['N', 2, 0], ['B', null]], [['gp', 0, 3]]);
	run.gambits = [{ k: 'extraseat' }];
	A(G.capOf(run) === 4 && open(run, 'place', (a) => a.i === 3 && a.at.join() === '3,0'), 'Extra Seat: one more piece on the board');
	run = playOut(go(run));
	run.gambits.push({ k: 'mint' });
	const v0 = G.sellGambit(run.gambits[1]);
	run = playOut(go(R.runAct(run, { k: 'next' })));
	A(run.phase === 'shop' && G.sellGambit(run.gambits[1]) === v0 + 3, 'Mint Condition sells for $3 more after a won game', [v0, G.sellGambit(run.gambits[1])]);
	let c = crafted([['gk', 1, 0], ['N', 2, 0], ['B', 1, 1]], [['gp', 0, 3]]);
	c.gambits = [{ k: 'court' }];
	c = playOut(go(c));
	A(c.phase !== 'shop' || c.last.lines.some((l) => l[0] === 'Royal Court'), 'Royal Court pays at the end of a game won with pieces next to a King', c.last && c.last.lines);
}
// ---- the bosses
{
	const toBoss = (key) => { const run = crafted([['N', 0, 0], ['B', 1, 0], ['R', null]], [['gp', 0, 3], ['N', 2, 4]]); run.game = 5; run.bossOrder = [key]; run.boss = key; run.foe[0].mods = { elite: 1 }; return run; };
	let j = go(toBoss('jailer'));
	A(j.match.locked[0] === 1 && !E.actions(j.match).some((a) => a.k === 'drop'), 'The Jailer: your Stock is locked');
	const fresh = R.newRun({ seed: 5, mode: 'gambit' });
	fresh.game = 4;
	let f = fresh; f.phase = 'shop'; f.shop = { items: [], tokens: [] };
	f = R.runAct(f, { k: 'next' });
	A(f.game === 5 && f.boss && GBOSS_ITEMS[f.boss] && f.foe.filter((p) => p.mods.elite).length === 1, 'game 5 is a boss, with one elite piece', [f.boss, f.foe]);
	let ck = go(toBoss('clockmaker'));
	A(Object.values(ck.match.pieces).filter((p) => p.side === 1 && p.mods.stasis === 3).length === 1, 'The Clockmaker: their pieces (not the elite) frozen in time');
	let hx = go(toBoss('hexer'));
	A(Object.values(hx.match.terrain).filter((t) => t.k === 'hex').length === 5, 'The Hexer: five Hex squares');
	const gl = R.newRun({ seed: 9, mode: 'gambit' });
	gl.game = 4; gl.phase = 'shop'; gl.shop = { items: [], tokens: [] }; gl.bossOrder = ['glitch', 'glitch'];
	const cells = JSON.stringify(gl.roster.map((p) => p.at));
	let shuffled = false;
	for (let s = 0; s < 6 && !shuffled; s++) { gl.seed = 100 + s; const after = R.runAct(gl, { k: 'next' }); shuffled = JSON.stringify(after.roster.map((p) => p.at)) !== cells; }
	A(shuffled, 'The Glitch: your pieces are shuffled in the formation');
}
// ---- a whole run, recorded and replayed
{
	let run = R.newRun({ seed: 'gambit-test-seed', level: 1, mode: 'gambit' }), n = 0;
	while (!['won', 'lost'].includes(run.phase) && n++ < 3000) {
		const acts = R.runActions(run);
		if (run.phase === 'match') { run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 2 : run.level, seed: R.aiSeed(run) }) }); continue; }
		if (run.phase === 'formation') { const p = acts.find((a) => a.k === 'place' && !run.roster[a.i].at && !run.roster.some((q) => q.at && q.at[0] === a.at[0] && q.at[1] === a.at[1])); run = R.runAct(run, p || acts.find((a) => a.k === 'go')); continue; }
		if (run.phase === 'shop') { run = R.runAct(run, acts.find((a) => a.k === 'buy' && run.shop.items[a.i].what === 'piece') || acts.find((a) => a.k === 'token') || acts.find((a) => a.k === 'next')); continue; }
		run = R.runAct(run, acts[0]);
	}
	const rec = R.encode(run);
	A(/^1g\|/.test(rec) && R.RECORD_RE.test(rec), 'the record says its mode (1g|...)', rec.slice(0, 20));
	const back = R.replayRecord('gambit-test-seed', rec);
	A(JSON.stringify({ ...back, log: 0, match: 0 }) === JSON.stringify({ ...run, log: 0, match: 0 }), `the record (${rec.length} characters, ${run.won} games won) replays the run exactly`);
	const param = R.replayParam(run), parsed = R.parseReplay(param);
	A(parsed && parsed.record === rec && parsed.seed === 'gambit-test-seed', 'its replay link round-trips', param.slice(0, 40));
	A(R.starsFor(run) === run.won * 2 + run.bosses * 5 + (run.phase === 'won' ? 25 : 0), 'its stars: 2 a game won, 5 a boss, 25 a run');
	const pas = R.newRun({ seed: 3 });
	A(pas.mode === undefined && R.encode(pas) === '1|', 'a Passant-like run is as it was (no mode in its record)');
}
// ---- every gambit's hooks run in a match without throwing (each one held, in a game played out)
{
	const bad = [];
	for (const k of Object.keys(GAMBITS)) {
		try {
			let run = crafted([['gp', 0, 1], ['N', 1, 0], ['B', 2, 0], ['Q', null], ['gp', null]], [['gp', 0, 3], ['N', 2, 4], ['B', 4, 4], ['gp', 3, 3]]);
			run.gambits = [{ k }];
			run.tiles = [{ x: 1, y: 2, k: 'gilded' }];
			run = playOut(go(run));
		} catch (e) { bad.push(k + ': ' + e.message); }
	}
	A(!bad.length, `all ${Object.keys(GAMBITS).length} gambits play a game through`, bad);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
