// bubblebop_jokers3_test.mjs — BUBBLEBOP'S REWORKED JOKERS (stage 2, batch 3): the 14 that the plan reworks for the
// grid, each played here on a board the test lays out for it (the bubbles are moved into place by hand: `put`), so what
// the joker does is plain to read.
//   Four Fingers, Shortcut (and its jump), Runner (a straight line), Square Joker (a 2 x 2), Blackboard (side by side),
//   Blue Joker (bubbles on the board), Splash (and spare bubbles), Photograph and Hanging Chad (first along the path),
//   Marble Joker (a Stone bubble), DNA and Certificate (the new card drops onto the board), Trading Card and Burnt Joker
//   (the first Bomb of a round).
//   node overworld/tests/bubblebop_jokers3_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const RED = ['Hearts', 'Diamonds'], FACE = ['Jack', 'Queen', 'King'];
/** A run with these jokers held, its first blind taken. (One run at a time: the layout below lives in the engine.) */
// (runs of rules revision 7, before the inventory: a Magnet was a tool used, so it could be "the first tool of a round")
const run = (keys = [], seed = 'rw-1') => { const S = E.create(seed, 7), js = keys.map(give); E.act(S, { t: 'blind' }); return { S, js }; };
/**
 * Lay bubbles out: cell by cell, a bubble that `want(card)` holds for is moved there (swapped with what was there). A
 * bubble is placed once; nothing leaves or enters the board.
 */
function put(cells, wants) {
	const R = Eng._R(), used = new Set(), placed = [];   // (used: the cells already laid)
	cells.forEach(([x, y], i) => {
		let from = null;
		const here = R.byId.get(R.board[x][y]);
		if (wants[i](here)) from = [x, y];
		for (let sx = 0; sx < 7 && !from; sx++) for (let sy = 0; sy < 7 && !from; sy++) { if (used.has(sx + ',' + sy)) continue; const c = R.byId.get(R.board[sx][sy]); if (c && wants[i](c)) from = [sx, sy]; }
		if (!from) throw new Error('put: no bubble for cell ' + x + ',' + y);
		const a = R.board[x][y]; R.board[x][y] = R.board[from[0]][from[1]]; R.board[from[0]][from[1]] = a;
		used.add(x + ',' + y); placed.push(R.byId.get(R.board[x][y]).config.card.key);
	});
	return placed;
}
const rank = (v) => (c) => c.base.value === String(v), suit = (s) => (c) => c.base.suit === s, black = (c) => !RED.includes(c.base.suit), red = (c) => RED.includes(c.base.suit);
const both = (...fs) => (c) => fs.every((f) => f(c)), not = (f) => (c) => !f(c), plain = (c) => !FACE.includes(c.base.value) && c.base.value !== 'Ace';
const row = (n, y = 0, x0 = 0) => Array.from({ length: n }, (_, i) => [x0 + i, y]);
const popped = (S, path) => { const s0 = E.view(S).score, r = E.act(S, { t: 'pop', path }); return r.ok ? E.view(S).score - s0 : r.error; };

try {
	const reworked = Object.entries(JOKERS).filter(([, j]) => j.kind === 'reworked');
	A(reworked.length === 14 && reworked.every(([k, j]) => live(k) && j.batch === 3 && j.text), 'the 14 reworked jokers are live (batch 3), each with its own text for the board');

	// ---- hands that 4 bubbles or gapped ranks can make
	{
		let r = run(); put(row(4), [1, 2, 3, 4].map(() => both(suit('Hearts'), plain)));
		const without = E.preview(r.S, row(4)).hand;
		r = run(['j_four_fingers']); put(row(4), [1, 2, 3, 4].map(() => both(suit('Hearts'), plain)));
		A(without !== 'Flush' && E.preview(r.S, row(4)).hand === 'Flush', 'Four Fingers: a chain of 4 Hearts is a Flush (without it: ' + without + ')');
		r = run(); put(row(5), [2, 4, 6, 8, 10].map(rank)); const gapped = E.preview(r.S, row(5)).hand, jumpNo = E.preview(r.S, [[0, 0], [2, 0]]).ok;
		r = run(['j_shortcut']); put(row(5), [2, 4, 6, 8, 10].map(rank));
		A(gapped !== 'Straight' && E.preview(r.S, row(5)).hand === 'Straight', 'Shortcut: 2 4 6 8 10 is a Straight (without it: ' + gapped + ')');
		const v = E.view(r.S), j = [[0, 3], [2, 3], [3, 3]];
		A(!jumpNo && v.jump === 1 && E.preview(r.S, j).ok && E.preview(r.S, j).ring.some((c) => c[0] === 1 && c[1] === 3) && !E.preview(r.S, [[0, 3], [2, 3], [4, 3]]).ok && !E.preview(r.S, [[0, 3], [2, 4]]).ok && !E.preview(r.S, [[1, 3], [0, 3], [2, 3]]).ok,
			'Shortcut: once in a path it may jump over one bubble in a straight line (the jumped bubble is in the ring); not twice, not a knight\'s move, not over a bubble of the path');
		A(E.act(r.S, { t: 'pop', path: j }).ok && E.view(r.S).discard === 3 && E.view(r.S).board[1].filter(Boolean).length === 7, 'a chain with a jump pops its 3 bubbles; the jumped one stays');
	}

	// ---- the shape of the path
	{
		const five = [5, 6, 7, 8, 9].map(rank);
		let r = run(['j_runner']); put(row(5), five);
		E.act(r.S, { t: 'pop', path: row(5) }); const line = r.js[0].ability.extra.chips;
		r = run(['j_runner']); const bent = [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1]]; put(bent, five);
		E.act(r.S, { t: 'pop', path: bent }); const crooked = r.js[0].ability.extra.chips;
		r = run(['j_runner']); const diag = [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4]]; put(diag, five);
		E.act(r.S, { t: 'pop', path: diag }); const diagonal = r.js[0].ability.extra.chips;
		r = run(['j_runner']); put(row(5), [5, 6, 7, 8, 'King'].map(rank)); E.act(r.S, { t: 'pop', path: row(5) });
		A(line === 30 && crooked === 15 && diagonal === 30 && r.js[0].ability.extra.chips === 0, 'Runner: +15 Chips for a Straight, +30 when its path is a straight line (a row or a diagonal); a bent path gets 15; a line that is no Straight gets nothing', [line, crooked, diagonal, r.js[0].ability.extra.chips]);
	}
	{
		const sq = [[2, 2], [3, 2], [3, 3], [2, 3]];
		let r = run(['j_square']); E.act(r.S, { t: 'pop', path: sq }); const square = r.js[0].ability.extra.chips;
		r = run(['j_square']); E.act(r.S, { t: 'pop', path: row(4, 2) }); const line = r.js[0].ability.extra.chips;
		r = run(['j_square']); E.act(r.S, { t: 'pop', path: row(3, 2) });
		A(square === 8 && line === 4 && r.js[0].ability.extra.chips === 0, 'Square Joker: +4 Chips for a chain of 4, +8 when the 4 are a 2 x 2 square; nothing for a chain of 3', [square, line]);
	}

	// ---- what touches the chain, and what is on the board
	{
		const at = [3, 3], beside = [[2, 3], [4, 3], [3, 2], [3, 4]], corners = [[2, 2], [4, 4], [2, 4], [4, 2]];
		let r = run(); put([at, ...beside, ...corners], [rank(7), black, black, black, black, red, red, red, red]); const base = popped(r.S, [at]);
		r = run(['j_blackboard']); put([at, ...beside, ...corners], [rank(7), black, black, black, black, red, red, red, red]); const yes = popped(r.S, [at]);
		r = run(['j_blackboard']); put([at, ...beside, ...corners], [rank(7), black, black, red, black, black, black, black, black]); const no = popped(r.S, [at]);
		A(base === 12 && yes === 36 && no === 12, 'Blackboard: X3 Mult when no Heart or Diamond touches the chain side by side (red bubbles at its corners do not count); one red bubble beside it and there is none', [base, yes, no]);
		r = run(['j_blue_joker']); put([at], [rank(7)]);
		A(popped(r.S, [at]) === 5 + 7 + 2 * 49, 'Blue Joker: +2 Chips for each bubble on the board (49 on a full board: +98)');
		const r2 = run(['j_blue_joker']); E.act(r2.S, { t: 'bomb', at: [5, 5] }); put([[0, 0]], [rank(7)]);
		A(popped(r2.S, [[0, 0]]) === 5 + 7 + 2 * 43, 'Blue Joker: fewer as the board empties (after a Bomb, 43 bubbles: +86)');
	}

	// ---- every bubble of the chain; the first along the path
	{
		const P = [[0, 0], [1, 0]];
		let r = run(); put(P, [rank('King'), rank(5)]); const base = popped(r.S, P);
		r = run(['j_splash']); put(P, [rank('King'), rank(5)]); const splash = popped(r.S, P);
		A(base === 15 && splash === 20, 'Splash: every bubble of the chain scores (a King and a 5: the 5 counts too)', [base, splash]);
		r = run(['j_splash', 'j_photograph']); put(P, [rank('King'), rank(5)]);
		A(popped(r.S, P) === 40, 'Photograph: the first face bubble along the path gives X2 Mult when scored');
		const C = [[0, 0], [1, 0], [1, 1]];   // (three bubbles that all touch one another)
		r = run(['j_splash', 'j_hanging_chad']); put(C, [rank(2), rank('King'), rank(7)]); const lowFirst = popped(r.S, C);
		r = run(['j_splash', 'j_hanging_chad']); put(C, [rank(2), rank('King'), rank(7)]); const highFirst = popped(r.S, [C[1], C[0], C[2]]);   // (the King, then the 2, then the 7)
		A(lowFirst === 5 + 2 * 3 + 10 + 7 && highFirst === 5 + 10 * 3 + 2 + 7, 'Hanging Chad: the first scoring bubble of the PATH is retriggered twice, so where the path starts decides which (the same three bubbles: 28 started on the 2, 44 started on the King)', [lowFirst, highFirst]);
		// a long chain with Splash (owner, 2026-12-11: "spares score in full"): the best five name the hand, and the spare
		// bubble scores like the rest (here Odd Todd's +31 Chips for an odd rank reaches the spare 3 as well as the 9)
		const L = row(6), lay = () => put(L, [rank('King'), rank('King'), rank(3), rank(4), rank(6), rank(9)]);
		r = run(['j_juggler']); lay(); const pv = E.preview(r.S, L), plainLong = popped(r.S, L);
		r = run(['j_juggler', 'j_odd_todd']); lay(); const toddLong = popped(r.S, L);
		r = run(['j_juggler', 'j_splash', 'j_odd_todd']); lay(); const pvS = E.preview(r.S, L), splashLong = popped(r.S, L), ev = E.view(r.S);
		A(pv.hand === 'Pair' && pv.spare.length === 1 && !pv.whole && plainLong === (10 + 20) * 2 && toddLong === (10 + 20) * 2, 'a chain of 6 without Splash: the best five are a Pair of Kings, only the Kings score, the spare 3 pops unscored', [plainLong, toddLong, pv.spare]);
		A(pvS.hand === 'Pair' && pvS.whole && pvS.spare.length === 0 && splashLong === (10 + 10 + 10 + 3 + 4 + 6 + 9 + 31 * 2) * 2 && ev.last.hand === 'Pair' && ev.last.n === 6 && ev.discard === 6, 'Splash on a chain of 6: the hand is still the Pair its best five make, and all 6 bubbles score in full, the spare one too (Odd Todd pays for the 9 and for the spare 3)', [splashLong, pvS.whole, ev.last]);
	}

	// ---- new cards drop onto the board
	{
		let stone = null;
		for (let k = 0; k < 6 && !stone; k++) { const r = run(['j_marble'], 'marble-' + k), v = E.view(r.S); for (let x = 0; x < 7 && !stone; x++) for (let y = 0; y < 7 && !stone; y++) if (v.board[x][y].enh === 'Stone Card') stone = { r, at: [x, y], v }; }
		A(stone && Eng._G().playing_cards.length === 53 && stone.v.board.flat().length + stone.v.deck === 53, 'Marble Joker: a Stone bubble is added to the deck when a blind is taken (53 cards)');
		const beside = stone.at[0] < 6 ? [stone.at[0] + 1, stone.at[1]] : [stone.at[0] - 1, stone.at[1]], nb = stone.v.board[beside[0]][beside[1]];
		const nom = (c) => ({ Ace: 11, King: 10, Queen: 10, Jack: 10 }[c.rank] || +c.rank);
		A(popped(stone.r.S, [beside, stone.at]) === 5 + nom(nb) + 50 && E.view(stone.r.S).last.hand === 'High Card', 'a Stone bubble goes in a path like any other and always scores its 50 Chips (with a ' + nb.rank + ': High Card, ' + (55 + nom(nb)) + ')');
	}
	{
		const r = run(['j_certificate']), v = E.view(r.S), sealed = v.board.flat().filter((c) => c.seal);
		A(Eng._G().playing_cards.length === 53 && sealed.length === 1 && ['Red', 'Blue', 'Gold', 'Purple'].includes(sealed[0].seal) && v.deck === 4, 'Certificate: when the round begins a card with a seal is added and dropped onto the board (a ' + (sealed[0] && sealed[0].seal) + ' Seal ' + (sealed[0] && sealed[0].rank) + ')', sealed);
	}
	{
		const r = run(['j_dna']), v0 = E.view(r.S), at = [3, 3], was = v0.board[3][3];
		E.act(r.S, { t: 'pop', path: [at] });
		const v = E.view(r.S), top = v.board[3][6];
		A(Eng._G().playing_cards.length === 53 && top.key === was.key && top.id !== was.id && v.deck === 3 && v.discard === 1, 'DNA: the first chain of a round being one bubble, a copy of it joins the deck and drops into that column (the ' + was.rank + ' of ' + was.suit + ' is back at its top)', [was, top]);
		E.act(r.S, { t: 'pop', path: [[0, 0]] });
		A(Eng._G().playing_cards.length === 53, 'DNA: only the first chain of the round');
	}

	// ---- the first Bomb of a round
	{
		let r = run(['j_trading']); let v0 = E.view(r.S), d0 = v0.dollars, mid = v0.board[3][3];
		E.act(r.S, { t: 'bomb', at: [3, 3] });
		let v = E.view(r.S);
		A(v.dollars === d0 + 3 && Eng._G().playing_cards.length === 51 && !Eng._G().playing_cards.some((c) => c.sort_id === mid.id) && v.discard === 8 && v.board.flat().filter(Boolean).length + v.deck + v.discard === 51, 'Trading Card: the first tool of the round being a Bomb, its centre bubble is destroyed (gone from the deck: 51 cards, 8 of the 9 only cleared) and $3 is earned', [v.dollars - d0, Eng._G().playing_cards.length, v.discard]);
		const d1 = v.dollars; E.act(r.S, { t: 'bomb', at: [1, 1] });
		A(E.view(r.S).dollars === d1 && Eng._G().playing_cards.length === 51, 'Trading Card: not the second Bomb');
		r = run(['j_trading']); d0 = E.view(r.S).dollars; E.act(r.S, { t: 'magnet', a: [0, 0], b: [1, 1] }); E.act(r.S, { t: 'bomb', at: [3, 3] });
		A(E.view(r.S).dollars === d0 && Eng._G().playing_cards.length === 52, 'Trading Card: nothing when the first tool of the round was a Magnet');
	}
	{
		const zone = [[2, 2], [3, 2], [4, 2], [2, 3], [3, 3], [4, 3], [2, 4], [3, 4], [4, 4]];
		const lay = () => put(zone, [suit('Spades'), suit('Spades'), suit('Spades'), suit('Spades'), suit('Spades'), suit('Hearts'), suit('Diamonds'), suit('Clubs'), suit('Hearts')]);   // (whichever five Spades are on the board)
		const levels = (S) => Object.entries(E.view(S).handLevels).filter(([, h]) => h.level > 1).map(([k, h]) => k + ' ' + h.level).join();
		let r = run(['j_burnt']); lay(); E.act(r.S, { t: 'bomb', at: [3, 3] });
		const first = levels(r.S); E.act(r.S, { t: 'bomb', at: [1, 5] });
		A(first === 'Flush 2' && levels(r.S) === 'Flush 2', 'Burnt Joker: the first Bomb of a round levels up the best poker hand among the bubbles it clears (five Spades among the nine: a Flush, though a Bomb clears 9 bubbles and Balatro reads no Flush in more than 5 cards); the second Bomb levels nothing', [first, levels(r.S)]);
		r = run(['j_burnt']); lay(); E.act(r.S, { t: 'magnet', a: [0, 0], b: [1, 1] }); E.act(r.S, { t: 'bomb', at: [3, 3] });
		A(levels(r.S) === '', 'Burnt Joker: nothing when a Magnet was the round\'s first tool');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
