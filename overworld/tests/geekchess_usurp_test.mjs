// geekchess_usurp_test.mjs — the USURPER-LIKE match rules (content/rulesets.js `usurp`, engine.js DECKS, content/units.js;
// Plans/GEEK_CHESS_PLAN.md stage 5; the owner's study, Desktop/Research/geekchess/usurper_rules.md): only the Rulers start;
// power (2, +1 a turn, at most 9); a hand of 3; deploy one card next to your Ruler, then move one piece (not the one just
// deployed); Reserves; ranged units take without moving; no check, take the Ruler; a side with no move passes; Overtime;
// Ruler tiles; the bosses' rules (Baron, Monarch, Tyrant, Autarch, the hound, two deploys). The AI plays a match out.
//   node overworld/tests/geekchess_usurp_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const E = await imp('geekchess/js/engine.js'), AI = await imp('geekchess/js/ai.js');
const { RULESETS } = await imp('geekchess/js/content/rulesets.js');
const { UNITS } = await imp('geekchess/js/content/units.js');
let pass = 0, fail = 0;
const A = (ok, msg, info) => { if (ok) { pass++; console.log('ok  - ' + msg); } else { fail++; console.log('FAIL: ' + msg + (info !== undefined ? '  ' + JSON.stringify(info).slice(0, 300) : '')); } };
const sq = (x, y) => y * 8 + x;
const card = (k) => ({ type: k, cost: UNITS[k].cost, res: UNITS[k].res });
const deck = (keys, more = {}) => ({ cards: keys.map(card), start: 2, income: 1, cap: 9, ...more });
const U = (more = {}) => ({ ...RULESETS.usurp, id: 'usurp', ...more });
const m = (opt = {}) => E.newMatch({ seed: 9, rules: U(opt.rules), setup: opt.setup || [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }], decks: opt.decks || [deck(['u_pawn', 'u_pawn', 'u_knight', 'u_bishop', 'u_rook', 'u_queen']), deck(['u_pawn', 'u_pawn', 'u_pawn', 'u_knight', 'u_bishop'], { start: 1 })], rulerTiles: opt.rulerTiles || [{}, {}] });
const deployOf = (s, f = () => true) => E.actions(s).find((a) => a.k === 'deploy' && f(a));

// ---- the start, power, the hand, the buy phase
{
	const s = m();
	A(Object.keys(s.pieces).length === 2 && s.phase === 'buy' && s.vars[0].power === 3 && s.decks[0].hand.length === 3, 'only the two Rulers; turn 1: the buy phase, 3 power (2, +1), a hand of 3', [s.vars[0].power, s.decks[0].hand]);
	const sqs = new Set(E.actions(s).filter((a) => a.k === 'deploy').map((a) => a.to));
	A([...sqs].every((q) => Math.max(Math.abs((q % 8) - 4), Math.abs(Math.floor(q / 8))) === 1) && sqs.size === 5, 'a deploy goes on an empty square next to your Ruler', [...sqs]);
	A(!E.actions(s).some((a) => a.k === 'deploy' && UNITS[a.type].cost > 3), 'not a card dearer than your power');
	A(E.actions(s).some((a) => a.k === 'skip'), 'or skip');
	const d = deployOf(s);
	let t = E.act(s, d);
	const placed = Object.values(t.pieces).find((p) => p.side === 0 && p.type !== 'K');
	A(t.phase === 'move' && t.side === 0 && t.vars[0].power === 3 - UNITS[d.type].cost && t.decks[0].hand.length === 0, 'a deploy: its cost paid, the hand discarded, the move phase');
	A(!E.actions(t).some((a) => a.id === placed.id) && E.actions(t).some((a) => a.k === 'move'), 'the unit just deployed can not move this turn; your Ruler can');
	t = E.act(t, E.actions(t).find((a) => a.k === 'move'));
	A(t.side === 1 && t.phase === 'buy' && t.vars[1].power === 2, 'then their turn: their buy phase (1, +1)');
	t = E.act(t, { k: 'skip' }); t = E.act(t, E.actions(t).find((a) => a.k === 'move'));
	A(t.side === 0 && E.actions(t).some((a) => a.k === 'move' && a.id === placed.id) === false ? t.phase === 'buy' : true, 'your next turn begins with a buy phase again');
	t = E.act(t, { k: 'skip' });
	A(E.actions(t).some((a) => a.k === 'move' && a.id === placed.id), 'and now the unit may move');
	A(t.vars[0].power === 3 - UNITS[d.type].cost + 1, 'power carries over (+1 a turn)');
	let cap = m({ decks: [deck(['u_pawn'], { start: 9 }), deck(['u_pawn'])] });
	A(cap.vars[0].power === 9, 'power is at most 9');
	const res = m({ decks: [deck(['u_queen'], { start: 3 }), deck(['u_pawn'])] });
	const q = E.act(res, deployOf(res));
	A(q.decks[0].cards[0].res === 0, 'a card\'s Reserves run down as it is played (the queen: 1)');
}
// ---- ranged, no check, the Ruler taken, passing
{
	const s = m({ setup: [{ type: 'K', side: 0, x: 0, y: 0 }, { type: 'u_bowman', side: 0, x: 3, y: 3 }, { type: 'u_pawn', side: 1, x: 3, y: 5 }, { type: 'u_pawn', side: 1, x: 3, y: 4 }, { type: 'K', side: 1, x: 7, y: 7 }] });
	let t = E.act(s, { k: 'skip' });
	const shot = E.actions(t).find((a) => a.cap && a.capSq === sq(3, 5));
	A(shot && shot.stay, 'the Bowman shoots two squares ahead, over a piece, without moving');
	A(!E.actions(t).some((a) => a.cap && a.capSq === sq(3, 4)), 'and does not take by moving');
	t = E.act(t, shot);
	A(t.board[sq(3, 3)] && !t.board[sq(3, 5)], 'its target is gone; it stays');
	const ck = m({ setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }, { type: 'u_rook', side: 1, x: 0, y: 1 }] });
	let c2 = E.act(ck, { k: 'skip' });
	A(E.actions(c2).some((a) => a.to === sq(4, 1)), 'no check: your Ruler may step into their rook\'s line');
	c2 = E.act(c2, E.actions(c2).find((a) => a.to === sq(4, 1)));
	c2 = E.act(c2, { k: 'skip' }); c2 = E.act(c2, E.actions(c2).find((a) => a.capSq === sq(4, 1)));
	A(c2.result && c2.result.winner === 1, 'and they take it: the match is lost');
	const stuck = m({ setup: [{ type: 'K', side: 0, x: 0, y: 0 }, { type: 'u_watchtower', side: 0, x: 0, y: 1 }, { type: 'u_watchtower', side: 0, x: 1, y: 1 }, { type: 'u_watchtower', side: 0, x: 1, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }], decks: [deck(['u_queen'], { start: 0, income: 0 }), deck(['u_pawn'])] });   // (your King hemmed in by your own towers, which never move)
	const st = E.act(stuck, { k: 'skip' });
	A(E.actions(st).length === 1 && E.actions(st)[0].k === 'pass' && !st.result, 'a side with no move passes (no stalemate)');
}
// ---- Overtime
{
	let s = m({ rules: { overtime: { at: 4, every: 2 } }, setup: [{ type: 'K', side: 0, x: 4, y: 1 }, { type: 'K', side: 1, x: 4, y: 6 }, { type: 'u_pawn', side: 1, x: 0, y: 7 }] });
	const turn = () => { s = E.act(s, { k: 'skip' }); const mv = E.actions(s).find((a) => a.k === 'move' && a.to !== undefined && Math.min(a.to % 8, Math.floor(a.to / 8), 7 - (a.to % 8), 7 - Math.floor(a.to / 8)) > 0) || E.actions(s)[0]; s = E.act(s, mv); };
	for (let i = 0; i < 4; i++) turn();
	A(s.warn.length === 28 && !s.holes.some(Boolean), 'Overtime: at its turn the outer ring (28 squares) is marked', s.warn.length);
	turn(); turn();   // (2 moves later)
	A(s.holes.filter(Boolean).length === 28 && !Object.values(s.pieces).some((p) => p.type === 'u_pawn') && s.warn.length === 20, 'a few moves later it falls, with what stands on it; the next ring is marked', [s.holes.filter(Boolean).length, s.warn.length]);
}
// ---- Ruler tiles
{
	const s = m({ rulerTiles: [{ move: [[0, 2]], place: [[2, 2]], ranged: [[0, 3]] }, {}], setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'u_pawn', side: 1, x: 4, y: 3 }] });
	A(E.actions(s).some((a) => a.k === 'deploy' && a.to === sq(6, 2)), 'a placement tile: deploy two up and two across');
	const t = E.act(s, { k: 'skip' });
	A(E.actions(t).some((a) => a.to === sq(4, 2) && !a.cap) && E.actions(t).some((a) => a.capSq === sq(4, 3) && a.stay), 'a movement tile (a jump two ahead) and a ranged tile (take three ahead without moving)');
}
// ---- the bosses' rules
{
	const boss = (k, more = {}) => ({ rules: { boss: { k, ...more } } });
	const b = m(boss('baron'));
	A(b.banned.length === 4 && !E.actions(b).some((a) => a.k === 'deploy' && b.banned.includes(a.to)), 'the Baron: four of your deploy squares are banned this turn');
	let mo = m({ ...boss('monarch'), setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'u_rook', side: 0, x: 0, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }] });
	mo = E.act(mo, { k: 'skip' }); mo = E.act(mo, E.actions(mo).find((a) => a.k === 'move' && a.id === mo.board[sq(4, 0)]));
	A(mo.marks.length === 1, 'the Monarch: it marks one of your units');
	for (let i = 0; i < 8 && mo.marks.length; i++) mo = E.act(mo, E.actions(mo).find((a) => a.k === 'skip' || a.k === 'pass') || E.actions(mo).find((a) => a.k === 'move' && !a.cap));
	A(!Object.values(mo.pieces).some((p) => p.type === 'u_rook'), 'two of its turns later the unit is struck down');
	let ty = m({ ...boss('tyrant'), setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'u_knight', side: 0, x: 3, y: 3 }, { type: 'K', side: 1, x: 4, y: 7 }, { type: 'u_rook', side: 1, x: 3, y: 6 }] });
	ty = E.act(ty, { k: 'skip' }); ty = E.act(ty, E.actions(ty).find((a) => a.k === 'move' && a.id === ty.board[sq(4, 0)]));
	ty = E.act(ty, { k: 'skip' }); ty = E.act(ty, E.actions(ty).find((a) => a.capSq === sq(3, 3)));
	A(Object.values(ty.pieces).some((p) => p.side === 1 && p.type === 'u_knight' && Math.floor(p.sq / 8) === 7 && p.mods.risen), 'the Tyrant: your unit, taken, rises for them on their back rank');
	const au = m(boss('autarch'));
	const left = au.decks[0].cards.filter((c) => c.res > 0).length, a2 = E.act(au, { k: 'skip' });
	A(a2.decks[0].cards.filter((c) => c.res > 0).length === left - 1 && a2.events.some((e) => e.k === 'stolen'), 'the Autarch: skip, and it steals a card from your hand');
	const hd = m({ setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'u_rook', side: 0, x: 4, y: 3 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'r_hound', side: 1, x: 4, y: 5, mods: { untouchable: 1 } }] });
	A(!E.actions(E.act(hd, { k: 'skip' })).some((a) => a.capSq === sq(4, 5)), 'the hound can not be taken');
	const lg = m({ decks: [deck(['u_pawn']), deck(['u_pawn', 'u_pawn', 'u_pawn', 'u_pawn'], { start: 5, buys: 2 })] });
	let l2 = E.act(lg, { k: 'skip' }); l2 = E.act(l2, E.actions(l2).find((a) => a.k === 'move'));
	l2 = E.act(l2, deployOf(l2));
	A(l2.phase === 'buy' && l2.side === 1 && E.actions(l2).some((a) => a.k === 'deploy'), 'two deploys a turn (the Legion-like boss): after one, another');
}
// ---- the AI plays a match out
{
	let s = m(), n = 0;
	while (!s.result && n < 400) { s = E.act(s, AI.choose(s, { level: s.side === 0 ? 2 : 1, seed: 1 + n })); n++; }
	A(s.result, `the AI plays a match to its end (${n} actions, ${s.result && s.result.why})`, s.result);
	A(JSON.stringify(E.replay({ rules: s.rules, setup: [{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'K', side: 1, x: 4, y: 7 }], seed: 9, decks: [deck(['u_pawn', 'u_pawn', 'u_knight', 'u_bishop', 'u_rook', 'u_queen']), deck(['u_pawn', 'u_pawn', 'u_pawn', 'u_knight', 'u_bishop'], { start: 1 })], log: s.log }).result) === JSON.stringify(s.result), 'its log replays to the same end');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
