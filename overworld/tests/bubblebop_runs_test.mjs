// bubblebop_runs_test.mjs — WHOLE RUNS of Bubblebop, played by the suites' honest bot (bubblebop_lib.mjs: the best
// path it can find, the shop used), through Micatro's boss blinds. What must hold however a blind treats the cards:
//   - the 52 cards are each in one place: on the board, in the draw pile, or gone for the blind (never two at once)
//   - a run's record replays to the same end and the same stars (what the server pays on)
// REGRESSION: The Hook discards 2 of the cards held in hand when a hand is played. On the board the cards held are the
// ring round the chain; the two it took stayed on the board AND went to the discard pile (54 cards in a 52-card deck).
//   node overworld/tests/bubblebop_runs_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { step, shopBuy, nodeHook } from './bubblebop_lib.mjs';
import { get_new_boss } from '../../micatro/js/engine/core.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const count = (v) => v.board.flat().filter(Boolean).length + v.deck + v.discard;

const bosses = new Set(), wrong = [], differs = [];
let hook = null;
// (tune-5 and tune-8 meet The Hook as their third boss)
for (const seed of ['tune-5', 'tune-8', 'tune-0', 'tune-1', 'tune-2', 'tune-3']) {
	const S = E.create(seed), G = nodeHook(E, S);
	for (let guard = 0; guard < 3000 && S.phase !== 'lost' && S.phase !== 'won'; guard++) {
		if (S.phase === 'shop') { for (let i = 0; i < 5; i++) shopBuy(G); E.act(S, { t: 'next' }); continue; }
		const v = E.view(S), onHook = S.phase === 'play' && v.blind.name === 'The Hook';
		if (S.phase === 'play' && v.blind.boss) bosses.add(v.blind.name);
		step(G, 'best');
		const v2 = E.view(S);
		if (onHook && !hook && S.phase === 'play') { /* (a chain that did not end the blind: the board is still there to count) */ const ev = (Eng._R().events || []).find((e) => e.t === 'pop'); hook = { taken: ev && ev.taken, before: count(v), after: count(v2), gone: v2.discard - v.discard, n: v2.last && v2.last.n }; }
		if ((S.phase === 'play' || S.phase === 'eval') && count(v2) !== 52) { wrong.push(seed + ': ' + count(v2) + ' cards on ' + v2.blind.name); break; }
	}
	const R = E.replay(S.seed, S.acts);
	if (!R || R.phase !== S.phase || R.level !== S.level || E.starsFor(R) !== E.starsFor(S)) differs.push(seed);
}
A(wrong.length === 0, 'through 6 whole runs the 52 cards are each in one place after every action (board + draw pile + gone = 52)', wrong);
A(bosses.size >= 4, 'the runs met boss blinds: ' + [...bosses].join(', '));
A(differs.length === 0, 'each run\'s record replays to the same end, level and stars', differs);

A(!bosses.has('The Serpent'), 'The Serpent is never rolled (owner, 2026-12-11: left out of Bubblebop)');
// THE HOUSE IS LEFT OUT TOO (owner, 2026-12-11: "get rid of the house"): over many antes of many runs it is never the boss;
// a run begun before revision 12 can still roll it.
{
	const rolled = (rev) => { const seen = new Set(); for (let k = 0; k < 40; k++) { Eng.newGame('house-' + k, rev); const g = Eng._G(); for (let a = 2; a <= 8; a++) { g.GAME.round_resets.ante = a; seen.add(get_new_boss()); } } return seen; };
	const now = rolled(E.RULES_REV), before = rolled(11);
	A(!now.has('bl_house') && !now.has('bl_serpent') && now.size >= 15 && before.has('bl_house') && !bosses.has('The House'), 'The House is never rolled (280 bosses rolled for antes 2 to 8 of 40 runs: ' + now.size + ' different ones, never The House); under revision 11 it still is', [[...now].length, before.has('bl_house')]);
}

// ---------------------------------------------------------------- face-down bubbles (owner, 2026-12-11)
// A run is played to its first boss with that boss put there by the test; what the view then shows is checked.
const FACE = ['Jack', 'Queen', 'King'];
const toBoss = (seed, key) => {
	const S = E.create(seed), G = nodeHook(E, S);
	Eng._G().GAME.round_resets.blind_choices.Boss = key;
	for (let i = 0; i < 200 && !(S.phase === 'blind' && S.level === 3); i++) { if (S.phase === 'shop') E.act(S, { t: 'next' }); else step(G, 'best'); if (S.phase === 'lost') return null; }
	E.act(S, { t: 'blind' });
	return { S, G };
};
const cellsOf = (v) => v.board.flat().filter(Boolean);
{
	// REGRESSION (The Hook): it discards 2 of the cards held in hand when a hand is played; on the board those are 2 bubbles
	// of the ring. They once stayed on the board AND went to the discard pile (54 cards in a 52-card deck).
	const r = toBoss('tune-0', 'bl_hook'), v = r && E.view(r.S);
	const ok = r && E.act(r.S, { t: 'pop', path: [[3, 3]] }).ok, ev = ok ? (Eng._R().events || []).find((e) => e.t === 'pop') : null, v2 = r && E.view(r.S);
	A(v && v.blind.name === 'The Hook' && ok && r.S.phase === 'play' && ev.taken.length === 2 && v2.discard === 3 && count(v2) === 52 && cellsOf(v2).length + v2.deck === 49, 'The Hook: a chain popped on it takes 2 bubbles of the ring with it (they are gone for the blind, not on the board as well: 1 popped + 2 taken, 52 cards in all)', [ev && ev.taken, v2 && v2.discard, v2 && count(v2)]);
}
{
	// (The House is put there by the test: it is no longer rolled, but runs begun before revision 12 can meet it, and its
	// whole-board case is the hardest for the face-down rules that The Mark, The Fish and The Wheel still use)
	const r = toBoss('tune-0', 'bl_house'), v = r && E.view(r.S);
	A(v && v.blind.name === 'The House' && cellsOf(v).length === 49 && cellsOf(v).every((c) => c.down && c.id < 0 && !('rank' in c) && !('suit' in c) && !('key' in c)) && !/"(rank|suit|key)"/.test(JSON.stringify(v.board)), 'The House: the whole first board is face-down, and the view says of a face-down bubble only that it is one (no rank, suit, key or card id)');
	const pv = E.preview(r.S, [[0, 0], [1, 1], [2, 1]]);
	A(pv && pv.ok && pv.hidden && pv.hand === '' && pv.base === null && pv.cards.every((c) => c.down), 'a path through face-down bubbles can be drawn; its preview names no hand');
	E.act(r.S, { t: 'pop', path: [[0, 0], [1, 1], [2, 1]] });
	const v2 = E.view(r.S), ups = cellsOf(v2).filter((c) => !c.down), ev = Eng._R().events || [];
	A(v2.last && v2.last.hand && v2.last.n === 3 && v2.score > 0 && cellsOf(v2).length === 49 && ups.length === 3 && ups.every((c) => c.rank && c.id > 0), 'popped, it scores as the hand it was (' + (v2.last && v2.last.hand) + '); the 3 bubbles that drop in after the first hand are face up, the rest stay down', [v2.last, ups.length]);
	A(ev.filter((e) => e.t === 'fall').every((e) => e.moves.every((m) => m.id < 0)), 'the events sent with it name the fallen face-down bubbles by their own numbers, not their cards');
	E.act(r.S, { t: 'bomb', at: [5, 1] });
	A(cellsOf(E.view(r.S)).length === 49 - 9 + 0 && count(E.view(r.S)) === 52, 'a Bomb clears face-down bubbles like any others (the draw pile is empty by then: 40 left, 52 cards in all)', cellsOf(E.view(r.S)).length);
}
{
	const r = toBoss('tune-1', 'bl_mark'), v = r && E.view(r.S), raw = r && Eng._R();
	const faces = r ? [...raw.byId.values()].filter((c) => FACE.includes(c.base.value)).length : -1, downs = v ? cellsOf(v).filter((c) => c.down).length : -2;
	A(v && v.blind.name === 'The Mark' && downs === faces && downs > 0 && cellsOf(v).every((c) => c.down || !FACE.includes(c.rank)), 'The Mark: every Jack, Queen and King on the board is face-down (' + downs + '), and nothing else is');
}
{
	const r = toBoss('tune-2', 'bl_fish'), v = r && E.view(r.S);
	A(v && v.blind.name === 'The Fish' && cellsOf(v).every((c) => !c.down), 'The Fish: the first board is face up');
	E.act(r.S, { t: 'pop', path: [[0, 6], [1, 6], [2, 6], [3, 6]] });
	const v2 = E.view(r.S), d2 = cellsOf(v2).filter((c) => c.down).length;
	A(d2 === 3 && [0, 1, 2, 3].filter((x) => v2.board[x][6] && v2.board[x][6].down).length === 3, 'after a chain the bubbles that drop in are face-down (the 3 left in the draw pile, into the top row)', d2);
}
{
	const S = E.create('floor-1'); E.act(S, { t: 'blind' });
	const before = Eng.chainMax(); Eng._G().hand.config.card_limit -= 3;
	A(before === 5 && Eng.chainMax() === 4 && E.view(S).chainMax === 4 && E.act(S, { t: 'pop', path: [[0, 0], [1, 0], [2, 0], [3, 0]] }).ok, 'the longest chain is 5, and never under 4 however much the hand size is cut (owner: a floor of 4)', [before, Eng.chainMax()]);
}
{
	// a run kept under other rules is not taken up again
	const S = E.create('rev-1'); E.act(S, { t: 'blind' });
	const kept = E.serialize(S);
	A(kept.rev === E.RULES_REV && E.restore(kept) && E.restore({ ...kept, rev: 1 }) === null && E.restore({ ...kept, rev: E.RULES_REV + 1 }) === null, 'a kept run is taken up again; one kept under the first rules (before a record said its rules), or under rules this page does not know yet, is not');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
