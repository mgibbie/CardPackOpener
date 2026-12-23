// geekchess_engine_test.mjs — Geek Chess's engine core (geekchess/js/engine.js, betza.js; Plans/GEEK_CHESS_PLAN.md stage 1). Node.
//   * Betza strings compile to the right moves (the FIDE pawn, knights narrowed by direction, capped rides, hoppers)
//   * standard chess is exact: perft on five standard positions matches the published counts (castling, en passant,
//     promotion, check, pins)
//   * fairy pieces: the Archer (a bishop's move, 1 or 2 squares; it takes without moving — the owner, 2026-12-22), the
//     cannon (takes by jumping one piece), the grasshopper; holes and walls stop moves
//   * the ways a match ends are data: checkmate, stalemate (draw or loss), royal captured, all captured, all but the
//     king taken, checks in a row, a turn limit
//   * turns are action slots; drops from a reserve onto the ruleset's rows; waits with a limit
//   * special squares and items RETURN effects the engine applies: extra actions, a pit, gold, frozen pieces; an item
//     set off by another, with a depth cap; a chance from the match's own seeded stream
//   * a match is plain JSON and an action log replays it exactly
//   node overworld/tests/geekchess_engine_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const E = await imp('geekchess/js/engine.js'), B = await imp('geekchess/js/betza.js'), RS = await imp('geekchess/js/content/rulesets.js'), IT = await imp('geekchess/js/content/items.js');
let pass = 0, fail = 0;
const A = (ok, what, info) => { if (ok) { pass++; console.log('ok  - ' + what); } else { fail++; console.log('FAIL: ' + what + (info !== undefined ? '  ' + JSON.stringify(info) : '')); } };
const J = JSON.stringify;
const sq = (x, y, w = 8) => y * w + x;
const at = (name) => sq(name.charCodeAt(0) - 97, Number(name.slice(1)) - 1);
const movesOf = (s, id) => E.actions(s).filter((a) => a.k === 'move' && a.id === id);
const pieceAt = (s, x, y) => s.pieces[s.board[sq(x, y, s.w)]];
const rules = (over) => ({ ...RS.RULESETS.standard, ...over });
const match = (setup, over = {}, extra = {}) => E.newMatch({ rules: rules(over), setup, seed: 7, ...extra });

// ---------- Betza
{
	const vecs = (b) => B.compile(b).map((a) => a.vecs.map((v) => v.join(',')).sort().join(' '));
	const pawn = B.compile('fmWfceFifmnD');
	A(pawn.length === 3 && J(pawn[0].vecs) === '[[0,1]]' && pawn[0].move && !pawn[0].capture && J(pawn[1].vecs.sort()) === '[[-1,1],[1,1]]' && !pawn[1].move && pawn[1].ep && pawn[2].initial && pawn[2].lame && J(pawn[2].vecs) === '[[0,2]]', 'Betza: the FIDE pawn (fmWfceFifmnD): a step forward, diagonal captures with en passant, a lame first double step');
	A(vecs('ffN')[0] === '-1,2 1,2' && vecs('fsN')[0] === '-2,1 2,1' && vecs('fN')[0].split(' ').length === 4, 'Betza: a knight narrowed by direction (ff = narrow forward, fs = wide forward, f = all four forward)');
	const b2 = B.compile('B2')[0], q = B.compile('Q'), c = B.compile('mRcpR');
	A(b2.range === 2 && b2.vecs.length === 4 && q.length === 2 && q[0].range === 0 && c[0].move && !c[0].capture && c[1].hop && c[1].capture && !c[1].move, 'Betza: capped rides (B2), shorthands (Q = WW + FF), a cannon (mRcpR)');
	let threw = false; try { B.compile('fx'); } catch { threw = true; }
	A(threw, 'Betza: a string it can not read is an error, not a silent nothing');
}
// ---------- standard chess: perft
{
	const P = (fen, d, want, name) => { const n = E.perft(E.fromFEN(fen), d); A(n === want, `perft ${name} depth ${d} = ${want}`, n); };
	P('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1', 3, 8902, 'start');
	P('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862, 'kiwipete (castling, en passant, promotion, pins)');
	P('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238, 'position 3 (en passant pins)');
	P('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9467, 'position 4 (promotions, checks)');
	P('rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379, 'position 5');
}
// ---------- fairy pieces, holes, walls
{
	const s = match([{ type: 'archer', side: 0, x: 3, y: 3 }, { type: 'P', side: 1, x: 5, y: 5 }, { type: 'P', side: 1, x: 1, y: 1 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }], { check: 0 });
	const arch = pieceAt(s, 3, 3), ms = movesOf(s, arch.id), quiet = ms.filter((m) => !m.cap), shots = ms.filter((m) => m.cap);
	A(quiet.length === 6 && quiet.every((m) => { const dx = Math.abs((m.to % 8) - 3), dy = Math.abs(((m.to - (m.to % 8)) / 8) - 3); return dx === dy && dx <= 2; }), "the Archer moves like a bishop, 1 or 2 squares", quiet.map((m) => m.to));
	const shot = shots.find((m) => m.capSq === sq(5, 5));
	const n = E.act(s, shot);
	A(shots.length === 2 && shot.stay && n.board[sq(3, 3)] === arch.id && !n.board[sq(5, 5)] && n.pieces[arch.id].sq === sq(3, 3), 'and when it takes, it does not move: the piece is gone, the Archer still stands where it was');
	const c = match([{ type: 'cannon', side: 0, x: 0, y: 0 }, { type: 'P', side: 0, x: 0, y: 2 }, { type: 'P', side: 1, x: 0, y: 5 }, { type: 'R', side: 1, x: 0, y: 6 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }], { check: 0 });
	const cm = movesOf(c, pieceAt(c, 0, 0).id);
	A(cm.some((m) => m.capSq === sq(0, 5)) && !cm.some((m) => m.capSq === sq(0, 6)) && cm.some((m) => m.to === sq(0, 1) && !m.cap) && !cm.some((m) => m.to === sq(0, 3)), 'a cannon slides like a rook and takes only by jumping exactly one piece');
	const g = match([{ type: 'grasshopper', side: 0, x: 0, y: 0 }, { type: 'P', side: 1, x: 0, y: 3 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }], { check: 0 });
	const gm = movesOf(g, pieceAt(g, 0, 0).id);
	A(gm.some((m) => m.to === sq(0, 4)) && !gm.some((m) => m.to === sq(0, 1) || m.to === sq(0, 5)), 'a grasshopper lands just past the piece it jumps, and only there');
	const h = match([{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }], { check: 0 }, { holes: [sq(0, 3)], terrain: { [sq(3, 0)]: { k: 'wall' } } });
	const hm = movesOf(h, pieceAt(h, 0, 0).id);
	A(hm.some((m) => m.to === sq(0, 2)) && !hm.some((m) => m.to === sq(0, 3) || m.to === sq(0, 4)) && hm.some((m) => m.to === sq(2, 0)) && !hm.some((m) => m.to === sq(3, 0) || m.to === sq(4, 0)), 'a hole in the board and a wall square stop a rider');
	const small = E.newMatch({ rules: { ...RS.RULESETS.standard, w: 5, h: 4, check: 0 }, setup: [{ type: 'Q', side: 0, x: 0, y: 0 }, { type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 4, y: 3 }] });
	A(movesOf(small, pieceAt(small, 0, 0).id).length === 3 + 3 + 3 && small.w === 5, 'any board size: a queen in the corner of a 5 x 4 board');
}
// ---------- the ends of a match
{
	let s = E.fromFEN('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
	const play = (from, to) => { const a = E.actions(s).find((m) => m.from === at(from) && m.to === at(to)); s = E.act(s, a); };
	play('f2', 'f3'); play('e7', 'e5'); play('g2', 'g4'); play('d8', 'h4');
	A(s.result && s.result.winner === 1 && s.result.why === 'checkmate' && E.actions(s).length === 0, "checkmate ends it (the fool's mate)", s.result);
	const stale = (how) => { const m = E.newMatch({ rules: rules({ stalemate: how }), setup: [{ type: 'K', side: 1, x: 7, y: 7 }, { type: 'Q', side: 0, x: 6, y: 4 }, { type: 'K', side: 0, x: 0, y: 0 }] }); const a = E.actions(m).find((x) => x.to === sq(6, 5)); return E.act(m, a).result; };
	A(stale('draw').winner === -1 && stale('lose').winner === 0 && stale('win').winner === 1, 'stalemate is whatever the ruleset says: a draw, a loss or a win for the stalemated side');
	const cap = (goal, setup, over = {}) => { const m = E.newMatch({ rules: rules({ check: 0, goals: [goal], ...over }), setup }); const a = E.actions(m).find((x) => x.cap); return E.act(m, a).result; };
	A(cap({ k: 'royalCaptured' }, [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 1, x: 0, y: 7 }, { type: 'K', side: 0, x: 7, y: 0 }]).why === 'royal captured', 'without check, taking the King wins (royal captured)');
	A(cap({ k: 'captureAll' }, [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'N', side: 1, x: 0, y: 7 }]).why === 'all captured', 'capture all: no King at all, take everything');
	A(cap({ k: 'wipeNonRoyal' }, [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'N', side: 1, x: 0, y: 7 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'K', side: 0, x: 7, y: 0 }]).why === 'all but the king taken', 'take all but the King');
	let c = E.newMatch({ rules: rules({ goals: [{ k: 'checksInRow', n: 2 }, { k: 'checkmate' }] }), setup: [{ type: 'K', side: 1, x: 4, y: 7 }, { type: 'R', side: 0, x: 0, y: 0 }, { type: 'R', side: 0, x: 1, y: 1 }, { type: 'K', side: 0, x: 7, y: 0 }] });
	const go = (f, t) => { c = E.act(c, E.actions(c).find((m) => m.from === f && m.to === t)); };
	go(sq(0, 0), sq(0, 7)); go(sq(4, 7), sq(4, 6)); go(sq(1, 1), sq(1, 6));
	A(c.result && c.result.winner === 0 && /2 checks/.test(c.result.why), 'checks in a row: give check two turns running and win', c.result);
	let t = E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'turnLimit', n: 2, side: 0 }], turn: { slots: 1, acts: ['move', 'wait'] } }), setup: [{ type: 'K', side: 0, x: 0, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }] });
	for (let i = 0; i < 4; i++) t = E.act(t, { k: 'wait' });
	A(t.result && t.result.winner === 1 && t.result.why === 'out of turns', 'a turn limit: when it runs out, the side racing it loses');
}
// ---------- turns, drops, waits
{
	let s = E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'captureAll' }], turn: { slots: 2, acts: ['move', 'drop', 'wait'], waits: 1 }, drops: { rows: [0, 1] } }), setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }], reserve: [['N', 'P'], []] });
	const drops = E.actions(s).filter((a) => a.k === 'drop');
	A(drops.length && drops.every((a) => a.to < 16) && drops.some((a) => a.type === 'N'), 'drops: a reserve piece may be set on the ruleset\'s rows (here your first two), nowhere else');
	s = E.act(s, drops.find((a) => a.type === 'N'));
	A(s.side === 0 && s.slots === 1 && s.reserve[0].join() === 'P', 'a turn of two action slots: after one action it is still your turn');
	s = E.act(s, { k: 'wait' });
	A(s.side === 1 && s.waits[0] === 1, 'a wait uses a slot; the turn passes');
	s = E.act(s, E.actions(s).find((a) => a.k === 'move')); s = E.act(s, E.actions(s).find((a) => a.k === 'move'));
	A(!E.actions(s).some((a) => a.k === 'wait'), 'and the ruleset limits how many waits a match allows');
}
// ---------- special squares and items
{
	const base = (extra, items = [[], []]) => E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'royalCaptured' }] }), setup: [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 0, y: 5 }, { type: 'P', side: 1, x: 3, y: 5 }], items, ...extra });
	const rook = (s) => Object.values(s.pieces).find((p) => p.type === 'R');
	let s = base({ terrain: { [sq(0, 3)]: { k: 'spring' } } });
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.to === sq(0, 3)));
	A(s.side === 0 && s.slots === 1 && !s.terrain[sq(0, 3)], 'a spring square: land on it and take another action; it is used up');
	s = base({ terrain: { [sq(0, 3)]: { k: 'pit' } } });
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.to === sq(0, 3)));
	A(!rook(s) && s.events.some((e) => e.k === 'destroyed'), 'a pit: the piece that lands there is gone');
	s = base({ terrain: { [sq(0, 3)]: { k: 'purse' } } });
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.to === sq(0, 3)));
	A(s.vars[0].gold === 2, 'a purse: 2 gold on the run');
	s = base({ terrain: { [sq(0, 3)]: { k: 'frost' } } });
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.to === sq(0, 3)));
	s = E.act(s, E.actions(s)[0]);
	A(rook(s).status.frozen && movesOf(s, rook(s).id).length === 0, 'frost: the piece that lands there is frozen, and can not move');
	s = base({}, [['momentum', 'bounty'], []]);
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.capSq === sq(0, 5)));
	A(s.side === 0 && s.slots === 1 && s.vars[0].gold === 1, 'items fire in slot order on a capture: Momentum gives another action, Bounty a gold');
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.capSq === sq(3, 5)));
	A(s.side === 1 && s.vars[0].gold === 2, 'Momentum only once a turn: the second capture ends the turn');
	s = base({}, [['bounty', 'echo'], []]);
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.capSq === sq(0, 5)));
	A(s.vars[0].gold === 2, 'an item set off by another (Echo retriggers Bounty): it pays twice');
	A(E.MAX_RETRIGGER === 8, 'retriggers stop at a depth cap (8), so no item loops for ever');
	s = base({}, [[], ['martyr']]);
	s = E.act(s, movesOf(s, rook(s).id).find((m) => m.capSq === sq(0, 5)));
	A(rook(s).status.frozen === 1, "an item of the side that lost a piece (Martyr): the taker is frozen");
	s = E.act(s, E.actions(s)[0]);
	A(rook(s).status.frozen === 1 && movesOf(s, rook(s).id).length === 0, 'for its next turn (put on mid-turn, it does not run out at the end of that turn)');
}
// ---------- chance, JSON, replays
{
	const rec = { rules: rules({ check: 1 }), setup: RS.standardSetup(), seed: 99, log: [] };
	let s = E.newMatch(rec);
	for (let i = 0; i < 12; i++) { const list = E.actions(s); const a = list[(i * 7) % list.length]; s = E.act(s, a); }
	const back = E.replay({ ...rec, log: s.log });
	A(J(back.board) === J(s.board) && J(back.pieces) === J(s.pieces) && back.side === s.side && back.rng === s.rng, 'an action log replays the match exactly');
	A(J(JSON.parse(J(s))) === J(s), 'a match is plain JSON');
	let threw = false; try { E.act(s, { k: 'move', id: 1, from: 0, to: 63 }); } catch { threw = true; }
	A(threw, 'an illegal action is refused');
	const luck = (seed) => { const out = []; for (let i = 0; i < 6; i++) { let m = E.newMatch({ rules: rules({ check: 0, goals: [{ k: 'royalCaptured' }] }), setup: [{ type: 'R', side: 0, x: 0, y: 0 }, { type: 'K', side: 0, x: 7, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 0, y: 5 }], items: [['lucky'], []], seed: seed * 100 + i }); m = E.act(m, E.actions(m).find((a) => a.cap)); out.push(m.vars[0].gold || 0); } return out.join(); };
	const l1 = luck(3), l2 = luck(3);
	A(l1 === l2 && /3/.test(l1) && /0/.test(l1), `a chance comes from the match's own seeded stream: the same seeds, the same luck (${l1}); it does vary`);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
