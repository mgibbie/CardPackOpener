// geekchess_boost_test.mjs — the engine's BOOSTS, ENERGY, BONUS MOVES and the Rookery-like piece states (geekchess/js/engine.js,
// content/boosts.js; Plans/GEEK_CHESS_PLAN.md stage 5): a boosted move is tagged and may cost energy; a move the piece makes
// anyway stays plain; energy on moving and taking; jumping one piece next to it; teleport; shapeshift; pylon; undying;
// atomic; cloaked; a duck; drops that cost energy; a bonus offer holds the turn open (it fits its filter, costs its energy,
// may be declined, may chain).
//   node overworld/tests/geekchess_boost_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { BOOSTS } = await imp('geekchess/js/content/boosts.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };
const R = (more = {}) => ({ name: 't', w: 8, h: 8, check: 0, castling: 0, enPassant: 0, promotion: { to: ['Q'] }, stalemate: 'draw', goals: [{ k: 'royalCaptured' }], turn: { slots: 1, acts: ['move', 'drop'] }, drops: null, ...more });
const sq = (x, y) => y * 8 + x;
const m = (setup, opt = {}) => E.newMatch({ seed: 3, ...opt, rules: R(opt.rules), setup: setup.map(([type, side, x, y, mods]) => ({ type, side, x, y, mods, moved: 1 })) });
const from = (s, x, y) => E.actions(s).filter((a) => a.from === sq(x, y));
const tos = (list) => new Set(list.map((a) => a.to));

// ---- a boost adds moves, tagged; what the piece does anyway stays plain
{
	const plain = m([['N', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]]);
	const crowned = m([['N', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]], { boosts: [{ N: ['crownknight'] }, {}] });
	const a = from(plain, 3, 3), b = from(crowned, 3, 3);
	A(a.length === 8 && b.length === 16 && b.filter((x) => x.boost === 'crownknight').length === 8 && a.every((x) => !x.boost), 'Crowned Knight: 8 more moves (one square any way), tagged; the knight\'s own stay plain', [a.length, b.length]);
	const theirs = m([['N', 1, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]], { boosts: [{ N: ['crownknight'] }, {}] }); theirs.side = 1;
	A(from(theirs, 3, 3).length === 8, 'a boost is its side\'s: their knight does not have it');
	const bare = m([['B', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]]), dup = m([['B', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]], { boosts: [{ B: ['slantrook', 'riderbishop'] }, {}] });
	A(from(dup, 3, 3).length === from(bare, 3, 3).length + 8, 'a boost of another type does nothing; a bishop\'s own diagonals are not doubled');
	const pawn = m([['P', 0, 3, 1], ['K', 0, 0, 0], ['K', 1, 7, 7]], { boosts: [{ P: ['wingpawn', 'jetpawn'] }, {}] });
	const pt = tos(from(pawn, 3, 1));
	A(pt.has(sq(3, 7)) && pt.has(sq(2, 3)) && pt.has(sq(5, 2)) && !pt.has(sq(3, 0)), 'Winged + Jet Pawn: knight leaps forward, any distance straight forward (not backward)', [...pt]);
}
// ---- energy: a boost may cost it; boosts and moves give it
{
	const costly = { ...BOOSTS.crownknight };
	A(costly.cost === 0, '(the boosts are free until the study gives their costs)');
	const s = m([['N', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7], ['P', 1, 4, 6]], { boosts: [{ N: ['coilknight', 'sparkknight'] }, {}], vars: [{ energy: 0 }, {}] });
	let t = E.act(s, from(s, 3, 3).find((a) => a.to === sq(5, 4)));
	A(t.vars[0].energy === 1, 'Coiled Knight: +1 energy for a knight move');
	t = E.act(t, E.actions(t).find((a) => a.from === sq(7, 7)));
	t = E.act(t, E.actions(t).find((a) => a.cap && a.capSq === sq(4, 6)));
	A(t.vars[0].energy === 1 + 1 + 4, 'Spark Knight: +4 more when a knight takes (and +1 for moving)', t.vars[0].energy);
}
// ---- the special boosts
{
	const hop = m([['R', 0, 0, 0], ['P', 0, 0, 1], ['P', 0, 1, 0], ['K', 0, 7, 0], ['K', 1, 7, 7], ['P', 1, 0, 3]], { boosts: [{ R: ['hoprook'] }, {}] });
	const ht = tos(from(hop, 0, 0));
	A(ht.has(sq(0, 2)) && ht.has(sq(0, 3)) && ht.has(sq(2, 0)) && !ht.has(sq(0, 4)), 'Hopping Rook: over the piece right next to it, on along the line, taking what it meets', [...ht]);
	const far = m([['R', 0, 0, 0], ['P', 0, 0, 2], ['K', 0, 7, 0], ['K', 1, 7, 7]], { boosts: [{ R: ['hoprook'] }, {}] });
	A(!tos(from(far, 0, 0)).has(sq(0, 3)), 'but not over a piece further away');
	const bl = m([['Q', 0, 0, 0], ['P', 0, 1, 1], ['P', 0, 0, 1], ['P', 0, 1, 0], ['K', 0, 7, 0], ['K', 1, 7, 7]], { boosts: [{ Q: ['blinkqueen'] }, {}] });
	A(tos(from(bl, 0, 0)).size === 64 - 6 && from(bl, 0, 0).every((a) => a.boost === 'blinkqueen'), 'Blink Queen: hemmed in, it can teleport to any empty square');
	const mim = m([['N', 0, 3, 3], ['R', 1, 4, 3], ['K', 0, 0, 0], ['K', 1, 7, 7]], { boosts: [{ N: ['mimicknight'] }, {}] });
	const mt = from(mim, 3, 3).filter((a) => a.boost === 'mimicknight');
	A(mt.some((a) => a.to === sq(3, 7)) && mt.some((a) => a.cap && a.capSq === sq(4, 3)) && tos(mt).has(sq(0, 3)), 'Mimic Knight: next to their rook, it may move and take as a rook (the rook beside it, too)', [...tos(mt)]);
	const py = m([['R', 0, 0, 0], ['P', 0, 5, 4], ['K', 0, 7, 0], ['K', 1, 7, 7]], { boosts: [{ P: ['beaconpawn'] }, {}] });
	const pyt = from(py, 0, 0).filter((a) => a.boost === 'pylon');
	A(pyt.length === 8 && pyt.every((a) => Math.max(Math.abs((a.to % 8) - 5), Math.abs(Math.floor(a.to / 8) - 4)) === 1), 'Beacon Pawn: the rook may teleport next to the pawn', pyt.length);
	let un = m([['B', 0, 3, 3], ['K', 0, 0, 0], ['K', 1, 7, 7], ['R', 1, 3, 6]], { boosts: [{ B: ['ghostbishop'] }, {}] }); un.side = 1;
	un = E.act(un, E.actions(un).find((a) => a.cap && a.capSq === sq(3, 3) || (a.from === sq(3, 6) && a.to === sq(3, 3))));
	A(un.reserve[0].includes('B'), 'Revenant Bishop: a bishop taken comes back to the reserve', un.reserve[0]);
}
// ---- atomic, undying, cloaked, a duck
{
	let at = m([['R', 0, 0, 3, { atomic: 1 }], ['K', 0, 0, 0], ['K', 1, 7, 7], ['N', 1, 4, 3], ['P', 1, 4, 4], ['B', 1, 5, 2], ['P', 1, 2, 2]]);
	at = E.act(at, E.actions(at).find((a) => a.cap && a.capSq === sq(4, 3)));
	A(!at.pieces[at.board[sq(0, 3)]] && !at.board[sq(4, 3)] && !at.board[sq(4, 4)] && !at.board[sq(5, 2)] && at.board[sq(2, 2)], 'atomic: the taker and every piece round the square are destroyed', at.events.map((e) => e.k));
	let ud = m([['N', 0, 3, 3, { undying: 1 }], ['K', 0, 0, 0], ['K', 1, 7, 7], ['R', 1, 3, 6]]); ud.side = 1;
	ud = E.act(ud, E.actions(ud).find((a) => a.capSq === sq(3, 3)));
	A(ud.reserve[0].includes('N'), 'undying: taken, it comes back to its reserve (no longer undying)', ud.reserve[0]);
	const cl = m([['N', 0, 3, 3, { cloaked: 1 }], ['K', 0, 0, 0], ['K', 1, 7, 7], ['R', 1, 3, 6]]); cl.side = 1;
	A(!E.actions(cl).some((a) => a.capSq === sq(3, 3)) && !E.actions(cl).some((a) => a.from === sq(3, 6) && a.to < sq(3, 3) && a.to % 8 === 3), 'cloaked: they can not take it, nor pass it (it looks like a duck)');
	const ck = m([['N', 0, 5, 5, { cloaked: 1 }], ['K', 0, 0, 0], ['K', 1, 7, 7], ['P', 1, 4, 7]], { rules: { check: 1, goals: [{ k: 'checkmate' }] } });
	A(!E.actions(ck).some((a) => a.capSq === sq(7, 7)) && !E.inCheck({ ...ck, side: 1 }, 1), 'a cloaked piece can not take a King, nor give check');
	let un2 = E.act(ck, E.actions(ck).find((a) => a.capSq === sq(4, 7)));
	A(!un2.pieces[un2.board[sq(4, 7)]].mods.cloaked, 'when it takes, it is cloaked no more');
	const dk = m([['R', 0, 0, 0], ['K', 0, 7, 0], ['K', 1, 7, 7]], { terrain: { [sq(0, 3)]: { k: 'duck' } } });
	A(!tos(from(dk, 0, 0)).has(sq(0, 3)) && !tos(from(dk, 0, 0)).has(sq(0, 5)), 'a duck: nothing moves onto it or through it');
}
// ---- drops that cost energy
{
	const r = { drops: { rows: [0, 1, 2, 3, 4, 5, 6, 7], energy: 2 } };
	const poor = m([['K', 0, 0, 0], ['K', 1, 7, 7]], { rules: r, reserve: [['N'], []], vars: [{ energy: 1 }, {}] });
	const rich = m([['K', 0, 0, 0], ['K', 1, 7, 7]], { rules: r, reserve: [['N'], []], vars: [{ energy: 3 }, {}] });
	A(!E.actions(poor).some((a) => a.k === 'drop') && E.actions(rich).some((a) => a.k === 'drop'), 'a drop that costs 2 energy: not with 1, yes with 3');
	const after = E.act(rich, E.actions(rich).find((a) => a.k === 'drop'));
	A(after.vars[0].energy === 1, 'and it costs them');
}
// ---- bonus moves (an item's offer), with a stand-in item made of the engine's effects
{
	// (the ITEMS table is frozen; the offer is the effect { k: 'bonus' }, so a test fires it the way an item's hook would)
	const offer = (s, cost, only) => { s.offerNext = null; s.offer = { cost, only }; return s; };
	let s = m([['R', 0, 0, 0], ['N', 0, 1, 0], ['K', 0, 7, 0], ['K', 1, 7, 7]], { vars: [{ energy: 3 }, {}] });
	s = offer(s, 2, { not: s.board[sq(0, 0)] });
	const acts = E.actions(s);
	A(acts.some((a) => a.k === 'decline') && acts.filter((a) => a.k === 'move').every((a) => a.from !== sq(0, 0)) && acts.some((a) => a.from === sq(1, 0)), 'an offer: the moves that fit it (another piece), or decline', acts.length);
	const t = E.act(s, acts.find((a) => a.from === sq(1, 0)));
	A(t.vars[0].energy === 1 && t.side === 1 && !t.offer, 'taken: it costs its energy and the turn passes');
	const d = E.act(s, { k: 'decline' });
	A(d.side === 1 && d.vars[0].energy === 3, 'declined: the turn passes, the energy is kept');
	const poor = offer(m([['R', 0, 0, 0], ['N', 0, 1, 0], ['K', 0, 7, 0], ['K', 1, 7, 7]], { vars: [{ energy: 1 }, {}] }), 2, {});
	A(E.actions(poor).length === 1 && E.actions(poor)[0].k === 'decline', 'with too little energy only decline is open');
	const capOnly = offer(m([['R', 0, 0, 0], ['N', 0, 1, 0], ['K', 0, 7, 0], ['K', 1, 7, 7], ['P', 1, 0, 5]], { vars: [{ energy: 5 }, {}] }), 1, { cap: true });
	A(E.actions(capOnly).filter((a) => a.k === 'move').every((a) => a.cap) && E.actions(capOnly).some((a) => a.cap), 'an offer for a capture only');
	// the AI handles an open offer (it may take it or decline)
	const ai = AI.choose(s, { level: 2, seed: 1 });
	A(ai && (ai.k === 'decline' || (ai.k === 'move' && ai.from !== sq(0, 0))), 'the AI chooses within an offer', ai);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
