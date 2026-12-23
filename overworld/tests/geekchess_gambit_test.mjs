// geekchess_gambit_test.mjs — the GAMBONANZA-LIKE match rules on Geek Chess's engine (Plans/GEEK_CHESS_PLAN.md stage 5;
// the owner's study, Desktop/Research/geekchess): no check, capture every enemy piece, one-step pawns, landing from the
// Stock under a cap, 3 waits, being stuck is a stalemate (the opponent passes instead), Crumble, elite / stasis / shield /
// halo, skipped turns, and the six squares. The AI plays it to the end.
//   node overworld/tests/geekchess_gambit_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const E = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/engine.js')).href);
const AI = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/ai.js')).href);
const { RULESETS } = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/content/rulesets.js')).href);
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info) : '')); } };
const G = (w = 5, h = 5, more = {}) => ({ ...RULESETS.gambit, id: 'gambit', w, h, ...more });
const sq = (s, x, y) => y * s.w + x;
const m = (setup, opt = {}) => E.newMatch({ rules: G(opt.w, opt.h, opt.rules), setup: setup.map(([type, side, x, y, mods]) => ({ type, side, x, y, mods })), seed: opt.seed || 7, ...opt });
const move = (s, fx, fy, tx, ty, promo) => { const a = E.actions(s).find((x) => x.k === 'move' && x.from === sq(s, fx, fy) && x.to === sq(s, tx, ty) && (!promo || x.promo === promo)); if (!a) throw new Error(`no move ${fx}${fy}-${tx}${ty}`); return E.act(s, a); };
const waitA = (s) => E.act(s, { k: 'wait' });
const pieceAt = (s, x, y) => s.pieces[s.board[sq(s, x, y)]];

// ---- winning and losing: every piece, no check
{
	let s = m([['Q', 0, 0, 0], ['gp', 1, 0, 3]]);
	s = move(s, 0, 0, 0, 3);
	A(s.result && s.result.winner === 0 && s.result.why === 'all captured', 'taking their last piece wins (all captured)', s.result);
	let t = m([['gk', 0, 2, 0], ['R', 1, 2, 4], ['gp', 1, 0, 4]]);
	A(E.actions(t).some((a) => a.k === 'move' && a.to === sq(t, 2, 1)) && !E.inCheck(t, 0), 'no check: the King may stay in the rook\'s line (it is an ordinary piece)');
	t = move(t, 2, 0, 2, 1); t = E.act(t, E.actions(t).find((a) => a.cap));
	A(t.result && t.result.winner === 1, 'losing your last piece loses', t.result);
	const r = m([['N', 0, 0, 0], ['gp', 1, 4, 4]], { reserve: [['B'], []] });
	A(E.actions(r).some((a) => a.k === 'drop'), 'a piece in the Stock can be landed');
}
// ---- pawns: one step; their promotions are queens; yours your choice
{
	const s = m([['gp', 0, 1, 1], ['gp', 1, 3, 3], ['N', 1, 4, 4]]);
	A(!E.actions(s).some((a) => a.from === sq(s, 1, 1) && a.to === sq(s, 1, 3)), 'a pawn steps one square only (no double step)');
	const p = m([['gp', 0, 0, 3], ['gp', 1, 4, 1], ['N', 1, 4, 4]]);
	const promos = E.actions(p).filter((a) => a.promo).map((a) => a.promo).sort();
	A(promos.join() === 'B,N,Q,R,gk', 'your pawn promotes to a queen, rook, bishop, knight or King', promos);
	let q = move(p, 0, 3, 0, 4, 'N');
	const theirs = E.actions(q).filter((a) => a.promo).map((a) => a.promo);
	A(theirs.length && theirs.every((t) => t === 'Q'), 'their pawn always promotes to a queen', theirs);
	A(pieceAt(q, 0, 4).mods.promoted === 1, 'a promoted piece is marked (the run turns it back into a pawn)');
}
// ---- landing: rows 1-2, under the cap, not when locked, whole turn
{
	const base = [['N', 0, 0, 0], ['N', 0, 4, 0], ['gp', 1, 2, 4]];
	let s = m(base, { reserve: [['B'], []], cap: [3, 99] });
	const rows = new Set(E.actions(s).filter((a) => a.k === 'drop').map((a) => Math.floor(a.to / s.w)));
	A([...rows].sort().join() === '0,1', 'a piece lands on your first two rows only', [...rows]);
	A(!E.actions(m(base, { reserve: [['B'], []], cap: [2, 99] })).some((a) => a.k === 'drop'), 'not with as many pieces on the board as the cap');
	A(!E.actions(m(base, { reserve: [['B'], []], cap: [3, 99], locked: [1, 0] })).some((a) => a.k === 'drop'), 'not while the Stock is locked');
	s = E.act(s, E.actions(s).find((a) => a.k === 'drop'));
	A(s.side === 1 && s.reserve[0].length === 0, 'landing is the whole turn');
	let g = m(base, { reserve: [['B', { type: 'B', mods: { phantom: 1 } }], []], cap: [9, 99] });
	const drops = E.actions(g).filter((a) => a.k === 'drop' && a.to === sq(g, 1, 1));
	A(drops.length === 2 && new Set(drops.map(E.actKey)).size === 2, 'a ghost bishop and a plain one are different landings', drops.map(E.actKey));
	g = E.act(g, drops.find((a) => a.mods));
	A(pieceAt(g, 1, 1).mods.phantom === 1 && g.reserve[0].join() === 'B', 'a landed ghost is still a ghost; the plain bishop stays in the Stock');
	const lost = m([['gp', 1, 2, 4]], { reserve: [['B'], []], locked: [1, 0] });
	A(!lost.result || lost.result.winner === 1, 'an empty board with a locked Stock is a loss');
}
// ---- waits; being stuck
{
	let s = m([['R', 0, 0, 0], ['N', 1, 4, 4]]);
	for (let i = 0; i < 3; i++) { A(E.actions(s).some((a) => a.k === 'wait'), `wait ${i + 1} of 3`); s = waitA(s); s = E.act(s, E.actions(s).find((a) => a.k === 'move' && !a.cap)); }
	A(!E.actions(s).some((a) => a.k === 'wait'), 'three waits a game');
	let t = m([['R', 0, 0, 0], ['N', 1, 4, 4]]); t = waitA(t);
	A(!E.actions(t).some((a) => a.k === 'wait'), 'the opponent does not wait');
	const stuck = m([['gp', 0, 0, 0], ['gp', 1, 0, 1], ['N', 1, 4, 4]]);
	A(stuck.result && stuck.result.winner === -1 && stuck.result.why === 'stalemate', 'you with no move (waits or not): a stalemate', stuck.result);
	let pass = m([['R', 0, 4, 0], ['gp', 1, 0, 1], ['gp', 0, 0, 0]]);
	pass = move(pass, 4, 0, 4, 1);
	A(E.actions(pass).length === 1 && E.actions(pass)[0].k === 'pass', 'the opponent with no move passes', E.actions(pass));
	pass = E.act(pass, { k: 'pass' });
	A(pass.side === 0 && !pass.result, 'and it is your turn again');
}
// ---- Crumble
{
	let s = m([['R', 0, 0, 0], ['R', 1, 4, 4]], { w: 6, h: 6 });
	const quiet = () => { s = E.act(s, E.actions(s).find((a) => a.k === 'move' && !a.cap && a.to !== sq(s, 4, 0) && a.to !== sq(s, 0, 4) && !s.warn.includes(a.to))); };
	for (let i = 0; i < 4; i++) { quiet(); quiet(); }
	A(s.calm === 4 && !s.warn.length, 'four quiet turns: the meter at 4, nothing warned', [s.calm, s.warn]);
	quiet(); quiet();
	A(s.calm === 5 && s.warn.length === 2 && !s.holes.some(Boolean), 'the fifth: two squares warned, none fallen yet', s.warn);
	const warned = s.warn.slice();
	quiet(); quiet();
	A(warned.every((q) => s.holes[q]) && s.warn.length === 2 && !warned.some((q) => s.warn.includes(q)), 'a turn later they fall (holes) and two more are warned', [warned, s.warn]);
	// a piece on a falling square is lost
	let t = m([['R', 0, 0, 0], ['N', 0, 5, 0], ['R', 1, 5, 5]], { w: 6, h: 6 });
	t.calm = 5; t.warn = [sq(t, 5, 0)];
	t = move(t, 0, 0, 0, 1); t = E.act(t, E.actions(t).find((a) => a.k === 'move' && !a.cap && a.to !== sq(t, 5, 0)));
	A(!Object.values(t.pieces).some((p) => p.type === 'N') && t.holes[sq(t, 5, 0)] && t.events.some((e) => e.k === 'fell'), 'a piece standing on a square that falls is lost with it');
	A(!E.actions(t).some((a) => a.to === sq(t, 5, 0)) , 'nothing can move onto a hole');
	// a capture empties the meter
	let c = m([['R', 0, 0, 0], ['N', 1, 0, 3], ['R', 1, 5, 5]], { w: 6, h: 6 });
	c.calm = 5; c.warn = [sq(c, 3, 3), sq(c, 2, 2)];
	c = move(c, 0, 0, 0, 3); c = E.act(c, E.actions(c).find((a) => a.k === 'move' && !a.cap));
	A(c.calm === 0 && !c.warn.length && !c.holes.some(Boolean), 'a capture empties the meter and the warning goes', [c.calm, c.warn]);
	// a hole stops a slider; a knight leaps over it
	const h = m([['R', 0, 0, 0], ['N', 0, 1, 0], ['R', 1, 5, 5]], { w: 6, h: 6, holes: [6, 7] });
	A(!E.actions(h).some((a) => a.from === 0 && a.to > 6) && E.actions(h).some((a) => a.from === 1 && a.to === sq(h, 2, 2)), 'a hole stops a rook; a knight leaps over one');
}
// ---- elite, stasis, shield, halo; skipped turns
{
	const s = m([['Q', 0, 0, 0], ['N', 1, 0, 2, { elite: 1 }], ['gp', 1, 4, 4]]);
	A(!E.actions(s).some((a) => a.cap && a.capSq === sq(s, 0, 2)), 'an elite piece can not be taken while its side has another');
	let t = m([['Q', 0, 0, 0], ['N', 1, 0, 2, { elite: 1 }], ['gp', 1, 4, 4]]);
	t = move(t, 0, 0, 4, 4);
	t = E.act(t, E.actions(t).find((a) => a.k === 'move'));
	const last = Object.values(t.pieces).find((p) => p.side === 1);
	A(last && last.mods.elite && E.takeable(t, last), 'once it is the last, it can');
	let st = m([['Q', 0, 0, 0], ['N', 1, 0, 2, { stasis: 3 }], ['gp', 1, 4, 4]]);
	A(!E.actions(st).some((a) => a.capSq === sq(st, 0, 2)), 'a piece in stasis can not be taken');
	for (let i = 0; i < 3; i++) { st = waitA(st); st = E.act(st, E.actions(st).find((a) => a.k === 'move' && a.from !== sq(st, 0, 2) && a.from !== undefined) || E.actions(st)[0]); }
	const nk = Object.values(st.pieces).find((p) => p.type === 'N');
	A(nk && !nk.mods.stasis, 'three of your waits end its stasis', nk && nk.mods);
	let sh = m([['R', 0, 0, 0], ['N', 0, 4, 0], ['R', 1, 0, 4]]);
	sh.pieces[sh.board[0]].status.shield = 1;
	A(!E.actions({ ...sh, side: 1 }).some((a) => a.capSq === 0), 'a shielded piece can not be taken');
	// halo: taken, it comes back to the Stock
	let hl = m([['B', 0, 2, 2], ['N', 0, 4, 0], ['R', 1, 1, 4], ['gp', 1, 0, 4]], { terrain: { [sq({ w: 5 }, 1, 1)]: { k: 'halo', side: 0 } } });
	hl = move(hl, 2, 2, 1, 1);
	A(hl.pieces[hl.board[sq(hl, 1, 1)]].status.blessed === 1, 'a Halo square: the piece wears a halo');
	hl = E.act(hl, E.actions(hl).find((a) => a.cap && a.capSq === sq(hl, 1, 1)));
	A(hl.reserve[0].includes('B') && hl.events.some((e) => e.k === 'blessed'), 'taken while haloed, it comes back to your Stock', hl.reserve[0]);
	// a skipped turn
	let sk = m([['R', 0, 0, 0], ['R', 1, 4, 4], ['gp', 1, 2, 4]]);
	sk.skip[1] = 1;   // (what a skip effect does: items set it)
	sk = move(sk, 0, 0, 0, 1);
	A(sk.side === 0 && sk.turn === 2 && sk.events.some((e) => e.k === 'skipped' && e.side === 1) && sk.skip[1] === 0, 'a skipped turn: theirs passes, and it is your turn again', [sk.side, sk.turn]);
}
// ---- the squares
{
	const one = (k, side, piece = ['R', 0, 0, 0]) => { let s = m([piece, ['N', 1, 4, 4], ['gp', 1, 3, 4]], { terrain: { 5: { k, side } } }); return E.act(s, E.actions(s).find((a) => a.to === 5)); };
	A(one('gilded', 0).pieces[one('gilded', 0).board[5]].mods.golden === 1, 'Gilded: your piece turns golden');
	A(one('aegis', 0).pieces[one('aegis', 0).board[5]].status.shield === 1, 'Aegis: your piece is shielded');
	const mr = one('mirror', 0);
	A(mr.reserve[0].length === 1 && mr.reserve[0][0].type === 'R' && mr.reserve[0][0].mods.phantom === 1, 'Mirror: a ghost copy in your Stock', mr.reserve[0]);
	A(one('hex', 0).pieces[one('hex', 0).board[5]].type === 'gp', 'Hex: the piece becomes a pawn');
	A(!one('gilded', 1).pieces[one('gilded', 1).board[5]].mods.golden, 'a square of theirs does nothing for your piece');
	let sn = m([['R', 0, 0, 4], ['N', 1, 2, 2], ['gp', 1, 4, 3]], { terrain: { [sq({ w: 5 }, 0, 1)]: { k: 'snare', side: 0 } } });
	sn = E.act(sn, { k: 'wait' });
	sn = E.act(sn, E.actions(sn).find((a) => a.from === sq(sn, 2, 2) && a.to === sq(sn, 0, 1)));
	A(sn.pieces[sn.board[sq(sn, 0, 1)]].status.frozen === 1, 'Snare: their piece that moves there is snared');
	sn = E.act(sn, E.actions(sn).find((a) => a.k === 'move' && !a.cap && a.from === sq(sn, 0, 4)));
	A(!E.actions(sn).some((a) => a.from === sq(sn, 0, 1)), 'and it can not move on its next turn');
}
// ---- the AI plays a whole game, deterministically
{
	const setup = [['N', 0, 1, 0], ['B', 0, 2, 0], ['gk', 0, 3, 0], ['gp', 1, 0, 4], ['gp', 1, 2, 3], ['N', 1, 4, 4], ['gk', 1, 2, 4]];
	const play = () => {
		let s = m(setup, { seed: 99, reserve: [['R'], []], cap: [4, 99] });
		let n = 0;
		while (!s.result && n < 300) { s = E.act(s, AI.choose(s, { level: s.side === 0 ? 2 : 1, seed: 5 + n })); n++; }
		return s;
	};
	const a = play(), b = play();
	A(a.result && JSON.stringify(a.log) === JSON.stringify(b.log), `the AI plays a game to its end (${a.log.length} actions, ${a.result && a.result.why}), the same each time`, a.result);
	A(JSON.stringify(E.replay({ rules: a.rules, setup: setup.map(([type, side, x, y]) => ({ type, side, x, y })), seed: 99, reserve: [['R'], []], cap: [4, 99], log: a.log }).result) === JSON.stringify(a.result), 'its log replays to the same end');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
