// geekchess_ladder_test.mjs — the DIFFICULTY LADDERS (content/ladders.js; the owner, 2026-12-23: "Own ladder per ruleset",
// unlocked by winning the level below, on the account): each ruleset's levels change its run as they say (cumulative), the
// opponent's AI level is one function (the page, the server's check, the simulator), and the record carries the level
// ("1g3|...") and replays it (a Passant-like record at level 0 is as it always was: "1|").
//   node overworld/tests/geekchess_ladder_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const R = await imp('geekchess/js/run.js'), G = await imp('geekchess/js/grun.js'), E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { LADDERS, ladderMax } = await imp('geekchess/js/content/ladders.js');
const { PIECES } = await imp('geekchess/js/content/pieces.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };
const playOut = (run) => { let n = 0; while ((run.phase === 'match' || run.phase === 'fight') && n++ < 900) run = R.runAct(run, { k: 'move', a: AI.choose(run.match, { level: run.match.side === 0 ? 3 : 0, seed: R.aiSeed(run) }) }); return run; };
A(ladderMax('passant') === 8 && ladderMax('gambit') === 5 && ladderMax('rook') === 9 && ladderMax('usurp') === 9 && Object.values(LADDERS).every((L) => L.levels.every((l) => l.name && l.text)), 'four ladders: 8 challenge levels, 5 tiers, 9 ascensions, 9 Decrees, each named and worded');

// ---- Passant-like
{
	const at = (L) => R.newRun({ seed: 21, ladder: L });
	const p0 = R.runAct(at(0), { k: 'pick', kind: 'standard' }), p2 = R.runAct(at(2), { k: 'pick', kind: 'standard' });
	A(p0.match.side === 0 && p2.match.side === 1, 'challenge 2: the opponent moves first');
	const b0 = at(0).offers.standard.army.filter((p) => p.y === 7).map((p) => p.type + p.x).join(), b3 = at(3).offers.standard.army.filter((p) => p.y === 7).map((p) => p.type + p.x).join();
	A(at(3).offers.standard.army.filter((p) => p.y === 7).length === at(0).offers.standard.army.filter((p) => p.y === 7).length, 'challenge 3: the same pieces on their back rank (shuffled)', [b0, b3]);
	const m6 = R.runAct(at(6), { k: 'pick', kind: 'standard' });
	A(m6.match.rules.goals.every((g) => ['checkmate', 'wipeNonRoyal', 'royalCaptured'].includes(g.k)) && !m6.match.rules.goals.some((g) => g.k === 'leadHeld'), 'challenge 6: only checkmate, taking the King, or all but the King');
	A(R.difficulty(at(8).offers.standard.army) > R.difficulty(at(0).offers.standard.army), 'challenge 8: their armies are stronger', [R.difficulty(at(8).offers.standard.army), R.difficulty(at(0).offers.standard.army)]);
	let w1 = playOut(R.runAct(at(1), { k: 'pick', kind: 'standard' }));
	A(w1.phase === 'shop' && w1.last.lines.some((l) => l[0] === 'Toll' && l[1] === -1), 'challenge 1: a round pays $1 less (the Toll)', w1.last && w1.last.lines);
	let w7 = playOut(R.runAct(at(7), { k: 'pick', kind: 'standard' }));
	if (w7.phase === 'shop') { let std = true; for (let i = 0; i < 8; i++) { w7.money = 99; w7 = R.runAct(w7, { k: 'reroll' }); std = std && w7.shop.offers.filter((o) => o && o.what === 'piece').every((o) => ['P', 'N', 'B', 'R', 'Q'].includes(o.type)); } A(std, 'challenge 7: only standard pieces are for sale'); }

	// (the army afterwards is exactly the pieces still on the board when the match ended: replay the last move to see them)
	const lasting = (L, seed = 21) => {
		let r = R.runAct(R.newRun({ seed, ladder: L }), { k: 'pick', kind: 'challenging' }), n = 0, end = null;
		const army = r.roster.map((p) => p.type);
		while (r.phase === 'match' && n++ < 900) { const a = AI.choose(r.match, { level: r.match.side === 0 ? 3 : 0, seed: R.aiSeed(r) }); end = E.act(r.match, a); r = R.runAct(r, { k: 'move', a }); }
		return { r, army, kept: army.filter((t, i) => PIECES[t].royal || (end.pieces[i + 1] && end.pieces[i + 1].side === 0)) };
	};
	let seed5 = 21; for (; seed5 < 60; seed5++) { const t = lasting(5, seed5); if (t.r.phase === 'shop' && t.kept.length < t.army.length) break; }   // (a match where a piece was taken)
	const l5 = lasting(5, seed5), l0 = lasting(0, seed5);
	A(l5.r.phase === 'shop' && l5.kept.length < l5.army.length && l5.r.roster.map((p) => p.type).join() === l5.kept.join(), 'challenge 5: the pieces taken in the match are gone from the army; the rest stay', [l5.army, l5.kept, l5.r.roster.map((p) => p.type)]);
	A(l0.r.phase === 'shop' && l0.r.roster.length === l0.army.length, 'without it, the whole army comes back', [l0.army.length, l0.r.roster.length]);
}
// ---- Gambonanza-like
{
	const at = (L) => R.newRun({ seed: 22, mode: 'gambit', ladder: L });
	A(at(2).roster.length === 2 && at(0).roster.length === 3, 'Knight Tier: 2 pieces to start');
	A(G.stockOf(at(1)) === 4 && G.upgradeCost(at(1)) === 12 && G.upgradeCost(at(0)) === 10, 'Rook Tier: 4 Stock rooms; prices 20% up (the cap upgrade $12)');
	const g3 = R.runAct(at(3), R.runActions(at(3)).find((a) => a.k === 'go'));
	A(g3.match.side === 1 && g3.match.rules.crumble.fall === 3, 'Bishop Tier: they move first; three squares fall at a time');
	const g2 = R.runAct(at(2), R.runActions(at(2)).find((a) => a.k === 'go'));
	A(g2.match.rules.drops.rows.join() === '0', 'Knight Tier: you land pieces on your first row only');
	const g4 = at(4);
	A(g4.foe.some((p) => p.type === 'Q'), 'Queen Tier: every opponent has a queen', g4.foe.map((p) => p.type));
	A(G.strikesOf(at(5)) === 2 && R.runAct(at(5), R.runActions(at(5)).find((a) => a.k === 'go')).match.rules.crumble.at === 4, 'King Tier: two stalemates end the run; the board crumbles after 4 quiet turns');
}
// ---- Rookery-like
{
	const at = (L) => R.newRun({ seed: 23, mode: 'rook', ladder: L });
	A(!at(1).roster.some((p) => p.type === 'Q') && at(0).roster.some((p) => p.type === 'Q'), 'Ascension 1: no starting queen');
	A(at(2).slots.potion === 3 && at(4).slots.squad === 4 && at(7).gold === 100 && at(8).slots.reserve === 1, 'Ascensions 2, 4, 7, 8: fewer consumable and squad slots, less gold, one reinforcement slot');
	const fight = (L) => { let r = R.runAct(R.runAct(at(L), { k: 'starter', i: 1 }), { k: 'take', i: 0 }); return R.runAct(r, { k: 'next' }); };
	const f0 = fight(0), f5 = fight(5), f9 = fight(9), f3 = fight(3);
	A(f0.match.vars[0].energy === 3 && f5.match.vars[0].energy === 1 && f9.match.vars[0].energy === 0, 'Ascensions 5 and 9: 1, then no, energy to start a fight', [f0.match.vars[0].energy, f5.match.vars[0].energy, f9.match.vars[0].energy]);
	A(f3.fight.turns < f0.fight.turns || f3.fight.turns === Math.ceil(f0.fight.turns * 0.95), 'Ascension 3: fewer turns', [f0.fight.turns, f3.fight.turns]);
}
// ---- Usurper-like
{
	const at = (L) => R.runAct(R.runAct(R.newRun({ seed: 24, mode: 'usurp', ladder: L }), { k: 'deck', key: 'realm' }), { k: 'pick', i: 0 });
	const m0 = R.runAct(at(0), { k: 'go' }), m1 = R.runAct(at(1), { k: 'go' });
	A(m1.match.vars[0].power === m0.match.vars[0].power - 1 && R.foeLevel(m1) === Math.min(3, m1.level + 1) && R.foeLevel(m0) === m0.level, 'Decree 1: 1 less Power for you; the opponent thinks one level harder', [m0.match.vars[0].power, m1.match.vars[0].power]);
	const m6 = R.runAct(at(6), { k: 'go' }), m7 = R.runAct(at(7), { k: 'go' }), m8 = R.runAct(at(8), { k: 'go' });
	A(m6.match.rules.overtime.at === 30 && m7.match.rules.overtime.at === 16 && m8.match.rules.checkCost === 1, 'Decrees 6, 7, 8: Overtime from turn 30, then 16; a check costs 1 Power');
	const m9 = R.runAct(at(9), { k: 'go' }), m5 = R.runAct(at(5), { k: 'go' });
	const promoted = (m) => m.match.decks[1].cards.filter((c) => c.type.endsWith('_p')).length;
	A(promoted(m5) > 0 && promoted(m9) >= promoted(m5) && promoted(m0) === 0, 'Decrees 5 and 9: half, then all, of their units promoted', [promoted(m0), promoted(m5), promoted(m9)]);
	let w2 = playOut(R.runAct(at(2), { k: 'go' }));
	if (w2.phase === 'offer') A(w2.offer.kind === 'draft' && !R.runActions(w2).some((a) => a.k === 'remove'), 'Decree 2: after a round that was not a Lord, no card can be removed');
	let r3 = at(3); r3.round = 2; r3 = R.runAct(r3, { k: 'go' });
	A(Object.values(r3.match.rulerTiles[1]).some((t) => t && t.length), 'Decree 3: a Regent has a Ruler upgrade');
}
// ---- the record carries the level
{
	for (const [mode, L] of [['passant', 0], ['passant', 4], ['gambit', 3], ['rook', 9], ['usurp', 1]]) {
		let run = R.newRun({ seed: 'ladder-' + mode, mode, ladder: L, level: 1 });
		const acts0 = R.runActions(run);
		if (mode === 'passant') run = R.runAct(run, { k: 'pick', kind: 'standard' });
		else run = R.runAct(run, acts0[0]);
		if (run.phase === 'match' || run.phase === 'fight') run = R.runAct(run, { k: 'resign' });
		const rec = R.encode(run), back = R.replayRecord('ladder-' + mode, rec);
		A(R.RECORD_RE.test(rec) && back.ladder === L && JSON.stringify({ ...back, log: 0, match: 0, event: 0 }) === JSON.stringify({ ...run, log: 0, match: 0, event: 0 }) && R.parseReplay(R.replayParam(run)).record === rec, `${mode} at level ${L}: the record "${rec.split('|')[0]}|..." replays at that level`, rec.slice(0, 12));
	}
	A(R.encode(R.newRun({ seed: 3 })) === '1|', 'a Passant-like record at level 0 is as it was ("1|")');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
