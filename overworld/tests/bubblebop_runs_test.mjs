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
		if (onHook && !hook) { const ev = (Eng._R().events || []).find((e) => e.t === 'pop'); hook = { taken: ev && ev.taken, before: count(v), after: count(v2), gone: v2.discard - v.discard, n: v2.last && v2.last.n }; }
		if ((S.phase === 'play' || S.phase === 'eval') && count(v2) !== 52) { wrong.push(seed + ': ' + count(v2) + ' cards on ' + v2.blind.name); break; }
	}
	const R = E.replay(S.seed, S.acts);
	if (!R || R.phase !== S.phase || R.level !== S.level || E.starsFor(R) !== E.starsFor(S)) differs.push(seed);
}
A(wrong.length === 0, 'through 6 whole runs the 52 cards are each in one place after every action (board + draw pile + gone = 52)', wrong);
A(bosses.has('The Hook') && bosses.size >= 4, 'the runs met boss blinds, The Hook among them: ' + [...bosses].join(', '));
A(hook && hook.taken && hook.taken.length === 2 && hook.after === 52 && hook.gone === hook.n + 2, 'The Hook: a chain popped on it takes 2 bubbles of the ring with it (they are gone for the blind, not on the board as well)', hook);
A(differs.length === 0, 'each run\'s record replays to the same end, level and stars', differs);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
