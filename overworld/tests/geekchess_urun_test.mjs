// geekchess_urun_test.mjs — the USURPER-LIKE RUN (geekchess/js/urun.js; Plans/GEEK_CHESS_PLAN.md stage 5): the start (a deck of
// 4, the starter gambits), the ten opponents (Rulers, Regents, Lords, a final boss), a match's setup, the rewards (the draft:
// add or remove; a Regent's reward; a Ruler upgrade after a Lord; gambits after rounds 4 and 7), Reserves refilling, the
// gambits' effects, every Lord and final boss playing a match through, and a whole run recorded and replayed ("1u|...").
//   node overworld/tests/geekchess_urun_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), UR = await imp('geekchess/js/urun.js'), E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { UGAMBITS, RULER_UPGRADES, LORDS, FINALS, withUpgrade } = await imp('geekchess/js/content/usurp.js');
const { UNITS } = await imp('geekchess/js/content/units.js');
const { streams } = await imp('site/plat/rng.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 400) : '')); } };
const act = (run, a) => R.runAct(run, a);
function playOut(run, mine = 2) { let n = 0; while (run.phase === 'match' && n++ < 900) run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? mine : run.level, seed: R.aiSeed(run) }) }); return run; }
const begin = (seed = 3, deck = 'realm') => act(act(R.newRun({ seed, mode: 'usurp' }), { k: 'deck', key: deck }), { k: 'pick', i: 0 });

// ---- the start
{
	let run = R.newRun({ seed: 1, mode: 'usurp' });
	A(run.phase === 'deck' && R.runActions(run).length === 4 && run.queue.length === 10, 'a run: choose one of 4 starting decks; ten opponents rolled');
	A(run.queue.map((o) => o.kind).join() === 'ruler,regent,lord,ruler,regent,lord,ruler,regent,lord,final' && run.queue[1].faction === run.queue[0].faction && new Set(run.queue.filter((o) => o.kind === 'lord').map((o) => o.boss)).size === 3, 'Rulers, Regents of the same faction, three different Lords, a final boss');
	run = act(run, { k: 'deck', key: 'realm' });
	A(run.deck.map((c) => c.type).join() === 'u_pawn,u_pawn,u_knight,u_bishop,u_rook,u_queen' && run.phase === 'offer' && run.offer.kind === 'gambit' && run.offer.options.join() === 'supplier,lender', 'the Realm deck (6 cards); then the starter gambits: Stockpile or Easy Credit');
	run = act(run, { k: 'pick', i: 0 });
	A(run.deck.find((c) => c.type === 'u_queen').max === 2 && run.phase === 'next', 'Stockpile: the dearest card (the queen) gains a Reserve; then the first opponent');
	run = act(run, { k: 'go' });
	const m = run.match, mine = Object.values(m.pieces).filter((p) => p.side === 0);
	A(run.phase === 'match' && mine.length === 1 && mine[0].sq === 4 && m.decks[0].cards.length === 6 && m.vars[0].power === 3 && m.vars[1].power === 1 && m.decks[1].start === 1, 'the match: only your Ruler on e1; your deck; 3 power on turn 1; theirs (tier 1) starts at 1', [m.vars[0].power, m.decks[1].start]);
}
// ---- rewards between rounds
{
	let run = act(begin(4), { k: 'go' });
	{ let n = 0; while (run.phase === 'match' && n++ < 900) run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 3 : 0, seed: R.aiSeed(run) }) }); }   // (you strong, they weak: a win)
	if (run.phase === 'offer') {
		A(run.round === 2 && run.offer.kind === 'draft' && run.offer.options.length === 3, 'a win: round 2 next, and the draft: 3 cards');
		const n = run.deck.length;
		const added = act(run, { k: 'add', i: 0 });
		A(added.deck.length === n + 1 && added.phase === 'next', 'add one');
		const removed = act(run, { k: 'remove', i: 0 });
		A(removed.deck.length === n - 1, 'or remove one');
		const used = run.deck.reduce((a, c) => a + (c.max - c.res), 0);
		A(used === 0, 'Reserves refill between rounds');
	} else A(false, 'round 1 should be won here', run.last);
	// a Regent's reward, a Lord's Ruler upgrade, the gambit after round 4
	const viaWin = (round) => { let run = act(begin(6), { k: 'go' }); run.round = round; let n = 0; while (run.phase === 'match' && n++ < 900) run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 3 : 0, seed: R.aiSeed(run) }) }); return run; };
	const after2 = viaWin(2);
	if (after2.phase === 'offer') A(after2.offer.kind === 'regent' && after2.offer.options[0].what === 'recruit' && UNITS[after2.offer.options[0].type].elite, 'after a Regent: its reward first (an elite recruit, an upgrade, a promotion)', after2.offer);
	const after3 = viaWin(3);
	if (after3.phase === 'offer') {
		A(after3.offer.kind === 'ruler' && after3.offer.options.length === 3, 'after a Lord: a Ruler upgrade (1 of 3)', after3.offer);
		const up = act(after3, { k: 'pick', i: 0 }), U = RULER_UPGRADES[after3.offer.options[0]];
		A(up.tiles[U.kind].length === U.tiles.length && up.offer.kind === 'draft', 'it is kept (its squares), then the draft');
	}
	const after4 = viaWin(4);
	if (after4.phase === 'offer') A(after4.offer.kind === 'gambit' && after4.offer.options.length === 2, 'after round 4: a gambit (1 of 2), then the draft', after4.offer);
}
// ---- the gambits, the Ruler upgrades
{
	const bad = [];
	for (const k of Object.keys(UGAMBITS)) {
		try { const run = { deck: ['u_pawn', 'u_pawn', 'u_knight', 'u_bishop', 'u_rook', 'u_queen'].map((t) => ({ type: t, cost: UNITS[t].cost, res: UNITS[t].res, max: UNITS[t].res })) }; UGAMBITS[k].apply(run, streams(7)('g:' + k)); if (!run.deck.every((c) => UNITS[c.type.replace(/_p$/, '')] && Number.isInteger(c.cost) && c.cost >= 0)) throw new Error('a broken card ' + JSON.stringify(run.deck)); }
		catch (e) { bad.push(k + ': ' + e.message); }
	}
	A(!bad.length && Object.keys(UGAMBITS).length === 22, `all 22 gambits apply to a deck`, bad);
	const run = { deck: ['u_pawn', 'u_queen'].map((t) => ({ type: t, cost: UNITS[t].cost, res: UNITS[t].res, max: UNITS[t].res })) };
	UGAMBITS.trader.apply(run, streams(1)('x'));
	A(run.deck[0].cost === 4 && run.deck[1].cost === 1, 'Swap Meet: two cards swap their costs');
	UGAMBITS.huckster.apply(run, streams(1)('y'));
	A(run.deck.length === 1 && run.deck[0].cost <= 3, 'Clearance Sale: half the deck goes, the rest cost 1 less');
	A(Object.keys(RULER_UPGRADES).length === 24, '24 Ruler upgrades');
	const t = withUpgrade(withUpgrade({}, 'move_cross'), 'ranged_cross');
	A(t.move.length === 0 && t.ranged.length === 4, 'a new upgrade replaces the squares it overlaps');
}
// ---- every Lord and final boss
{
	const bad = [];
	for (const [k, kind, round] of [...Object.keys(LORDS).map((k) => [k, 'lord', 3]), ...Object.keys(FINALS).map((k) => [k, 'final', 10])]) {
		try {
			let run = begin(8); run.round = round; run.queue[round - 1] = { kind, boss: k };
			run = act(run, { k: 'go' });
			const B = LORDS[k] || FINALS[k];
			if (B.twins && Object.values(run.match.pieces).filter((p) => p.side === 1 && p.type === 'K').length !== 2) throw new Error('not two rulers');
			if (B.hound && !Object.values(run.match.pieces).some((p) => p.type === 'r_hound')) throw new Error('no hound');
			for (let i = 0; i < 40 && run.phase === 'match'; i++) run = act(run, { k: 'move', a: AI.choose(run.match, { level: 0, seed: R.aiSeed(run) }) });
		} catch (e) { bad.push(k + ': ' + e.message); }
	}
	A(!bad.length, `all ${Object.keys(LORDS).length} Lords and ${Object.keys(FINALS).length} final bosses play a match`, bad);
}
// ---- a whole run, recorded and replayed
{
	let run = R.newRun({ seed: 'usurp-test-seed', level: 1, mode: 'usurp' }), n = 0;
	while (!['won', 'lost'].includes(run.phase) && n++ < 4000) {
		if (run.phase === 'match') { run = act(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 2 : run.level, seed: R.aiSeed(run) }) }); if (run.won >= 3 && run.phase === 'match' && run.match.side === 0) run = act(run, { k: 'resign' }); continue; }
		run = act(run, R.runActions(run)[0]);
	}
	const rec = R.encode(run);
	A(/^1u\|/.test(rec) && R.RECORD_RE.test(rec), 'the record says its mode (1u|...)', rec.slice(0, 16));
	const back = R.replayRecord('usurp-test-seed', rec);
	A(JSON.stringify({ ...back, log: 0, match: 0 }) === JSON.stringify({ ...run, log: 0, match: 0 }), `the record (${rec.length} characters, ${run.won} rounds won) replays the run exactly`);
	A(R.parseReplay(R.replayParam(run)).record === rec, 'its replay link round-trips');
	A(R.starsFor(run) === run.won * 2 + run.bosses * 5 + (run.phase === 'won' ? 25 : 0), 'its stars: 2 a round won, 5 a boss, 25 a run');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
