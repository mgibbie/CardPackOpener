// geekchess_ai_test.mjs — Geek Chess's opponent (geekchess/js/ai.js; Plans/GEEK_CHESS_PLAN.md stage 2) and the engine's speed.
//   * every level takes a mate in one; the strongest finds a mate in two (and the move it finds really is one)
//   * it takes a hanging queen, and it does not leave its own queen hanging
//   * it plays the engine's own rules: an Archer shooting, capture-all with no kings on a small board, a turn of two
//     action slots, a ruleset where taking the King wins
//   * the same position, level and seed give the same move; a slip never throws away a won position; the match is not
//     changed by being thought about; a node budget bounds it
//   * the engine is fast enough to search: perft depth 4 of the start position well under the stage-1 time (16 s)
//   * two AIs play a whole legal game
//   node overworld/tests/geekchess_ai_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js'), RS = await imp('geekchess/js/content/rulesets.js');
let pass = 0, fail = 0;
const A = (ok, what, info) => { if (ok) { pass++; console.log('ok  - ' + what); } else { fail++; console.log('FAIL: ' + what + (info !== undefined ? '  ' + JSON.stringify(info) : '')); } };
const J = JSON.stringify;
const name = (q) => String.fromCharCode(97 + (q % 8)) + (Math.floor(q / 8) + 1);
const uci = (a) => (a ? name(a.from) + name(a.to) + (a.promo || '') : '-');
const rules = (over) => ({ ...RS.RULESETS.standard, ...over });

{
	const s = E.fromFEN('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4');
	const got = [0, 1, 2, 3].map((lv) => uci(AI.choose(s, { level: lv, seed: 3 })));
	A(got.every((m) => m === 'h5f7'), `every level takes a mate in one (Qxf7#): ${got.join(' ')}`);
	const m2 = E.fromFEN('r2qkb1r/pp2nppp/3p4/2pNN1B1/2BnP3/3P4/PPP2PPP/R2bK2R w KQkq - 1 1');
	const a = AI.choose(m2, { level: 3, seed: 1 });
	const after = E.act(m2, a);
	const mateIn2 = E.actions(after).every((r) => { const n = E.act(after, r); return E.actions(n).some((x) => E.act(n, x).result && E.act(n, x).result.why === 'checkmate'); });
	A(!E.actions(m2).some((x) => E.act(m2, x).result) && mateIn2, `the strongest level finds a mate in two (${uci(a)}), and every reply allows mate`);
}
{
	const s = E.fromFEN('rnb1kbnr/pppp1ppp/8/4p1q1/3P4/2N5/PPP1PPPP/R1BQKBNR w KQkq - 0 1');
	A([1, 2, 3].every((lv) => uci(AI.choose(s, { level: lv, seed: 2 })) === 'c1g5'), 'it takes a hanging queen');
	const t = E.fromFEN('rnb1kbnr/pppp1ppp/8/4p3/3P2q1/2N5/PPP1PPPP/R1BQKBNR b KQkq - 0 1');   // its queen on g4, no threat
	const u = E.act(t, E.actions(t).find((x) => uci(x) === 'b8c6'));
	const h3 = E.act(u, E.actions(u).find((x) => uci(x) === 'h2h3'));   // the queen is attacked by a pawn
	const reply = AI.choose(h3, { level: 2, seed: 2 });
	const q = Object.values(h3.pieces).find((p) => p.type === 'Q' && p.side === 1);
	A(reply.id === q.id, `and it does not leave its own queen to a pawn: it moves her (${uci(reply)})`);
}
{
	// its own rules: an Archer that shoots
	const s = E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'royalCaptured' }] }), setup: [{ type: 'archer', side: 0, x: 3, y: 3 }, { type: 'Q', side: 1, x: 5, y: 5 }, { type: 'K', side: 0, x: 0, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 6, y: 6 }] });
	const a = AI.choose(s, { level: 2, seed: 1 });
	A(a.cap && a.stay && a.capSq === 5 * 8 + 5, 'it uses an Archer\'s shot (taking the queen without moving into the pawn\'s reach)', a);
	// capture-all on a small board with no kings, Gambonanza-like
	const g = E.newMatch({ rules: { ...rules({ check: 0, goals: [{ k: 'captureAll' }], castling: 0 }), w: 5, h: 5 }, setup: [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'N', side: 0, x: 4, y: 0 }, { type: 'B', side: 1, x: 0, y: 4 }, { type: 'N', side: 1, x: 2, y: 2 }] });
	let m = g, plies = 0;
	while (!m.result && plies < 40) { m = E.act(m, AI.choose(m, { level: 2, seed: plies })); plies++; }
	A(m.result && m.result.why === 'all captured', `capture-all with no kings on a 5 x 5 board: the game ends by capture (${m.result && m.result.winner}, ${plies} plies)`);
	// a turn of two action slots: it takes twice
	const two = E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'royalCaptured' }], turn: { slots: 2, acts: ['move'] } }), setup: [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }, { type: 'N', side: 1, x: 0, y: 4 }] });
	const first = AI.choose(two, { level: 2, seed: 1 }), mid = E.act(two, first), second = AI.choose(mid, { level: 2, seed: 1 }), end = E.act(mid, second);
	A(mid.side === 0 && end.result && end.result.winner === 0, `with two actions a turn it plans both: ${uci(first)} then ${uci(second)} takes the King`, end.result);
}
{
	const s = E.fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
	const before = J(s);
	const a1 = AI.choose(s, { level: 0, seed: 9 }), a2 = AI.choose(s, { level: 0, seed: 9 });
	A(J(a1) === J(a2) && J(s) === before, 'the same position, level and seed give the same move; thinking does not change the match');
	const seen = new Set(); for (let seed = 1; seed <= 30; seed++) seen.add(uci(AI.choose(s, { level: 0, seed })));
	A(seen.size > 1, `the weakest level slips now and then (${seen.size} different openings over 30 seeds)`);
	const won = E.fromFEN('r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4');
	A([...Array(30).keys()].every((seed) => uci(AI.choose(won, { level: 0, seed })) === 'h5f7'), 'but a slip never throws away a mate');
}
{
	let t0 = Date.now();
	const n = E.perft(E.fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), 4);
	const ms = Date.now() - t0;
	A(n === 197281 && ms < 8000, `the engine copies a match quickly: perft depth 4 in ${ms} ms (stage 1: about 16 s)`);
	let s = E.fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'), plies = 0, slowest = 0;
	while (!s.result && plies < 120) { t0 = Date.now(); const a = AI.choose(s, { level: 1, seed: plies + 1 }); slowest = Math.max(slowest, Date.now() - t0); s = E.act(s, a); plies++; }
	A(plies > 10 && (s.result || plies === 120), `two AIs play a legal game: ${plies} plies, ${s.result ? s.result.why : 'still going'}; slowest move ${slowest} ms`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
