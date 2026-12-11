// bubblebop_engine_test.mjs — Bubblebop's rules (bubblebop/js/engine.js), in node. A run is a real Micatro run played
// on a 7 x 7 board of a 52-card deck: the deal, a chain scored by Micatro's own scoring (the ring as the cards held in
// hand), the fall, the 3 spare cards dropping in from the top and the gaps left after them (what is popped or bombed is
// gone for the blind: owner, 2026-12-11), the Magnet and the Bomb as tool charges, blinds and antes, the stage 1 shop,
// the stars, and a run replayed exactly from its record.
//   node overworld/tests/bubblebop_engine_test.mjs
// (THE RUNS HERE ARE OF RULES REVISION 7: Bomb and Magnet share one pool of 3 tool charges. Those rules must still play,
// for the runs begun under them. The inventory that replaced them is in bubblebop_items_test.mjs.)
import * as E from '../../bubblebop/js/engine.js';
import * as BD from '../../bubblebop/js/board.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const J = JSON.stringify;
const flat = (v) => v.board.flat().filter(Boolean);
const RANKS = { Ace: 14, King: 13, Queen: 12, Jack: 11 }, chipsOf = (c) => (c.rank === 'Ace' ? 11 : RANKS[c.rank] ? 10 : +c.rank);
/** Two touching bubbles of the same rank on the board: [[x, y], [x, y]], or null. */
function pairOn(v) {
	for (let x = 0; x < v.w; x++) for (let y = 0; y < v.h; y++) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
		if (!dx && !dy) continue; const a = v.board[x][y], b = (v.board[x + dx] || [])[y + dy];
		if (a && b && a.rank === b.rank) return [[x, y], [x + dx, y + dy]];   // (an empty cell is no bubble)
	}
	return null;
}
/** (tests) Make the blind in play one any chain beats. */
const easyBlind = () => { E._G().GAME.blind.chips = 0; };

try {
	// ---------- a new run, and the deal
	let v = E.newGame('engine-1', 7);
	A(v.phase === 'blind' && v.ante === 1 && v.slot === 'Small' && v.deck === 52 && flat(v).length === 0 && v.chainMax === 5 && v.w === 7 && v.h === 7 && v.stars === 0, 'a new run: ante 1, the Small Blind on offer, 52 cards in the deck, an empty 7 x 7 board, chains of up to 5', [v.phase, v.slot, v.deck, v.chainMax]);
	A(!E.act({ t: 'pop', path: [[0, 0]] }).ok && !E.act({ t: 'cash' }).ok && !E.act({ t: 'nope' }).ok, 'before a blind is taken nothing can be popped or cashed; an unknown action is refused');
	let r = E.act({ t: 'blind' }); v = E.view();
	const keys = flat(v).map((c) => c.key);
	A(r.ok && v.phase === 'play' && flat(v).length === 49 && new Set(keys).size === 49 && v.deck === 3 && v.discard === 0 && v.blind.name === 'Small Blind' && v.blind.chips === 300 && v.hands === 4 && v.tools === 3 && v.score === 0, 'the blind is taken: 49 different cards are dealt onto the board, 3 wait in the draw pile; Micatro\'s Small Blind (300), 4 hands, 3 tool charges', [flat(v).length, v.deck, v.blind, v.hands, v.tools]);
	A(r.events.some((e) => e.t === 'drop' && e.drops.length === 49 && e.drops[0].x === 0 && e.drops[0].y === 0), 'the deal is told as drops, left column first, from the bottom up');

	// ---------- a chain is a played hand, scored by Micatro
	const one = v.board[3][3], before = v.board.map((col) => col.map((c) => c && c.id));
	r = E.act({ t: 'pop', path: [[3, 3]] }); v = E.view();
	A(r.ok && v.last.hand === 'High Card' && v.last.total === (5 + chipsOf(one)) * 1 && v.score === v.last.total && v.hands === 3, `one bubble (${one.key}) is a High Card: (5 + ${chipsOf(one)}) x 1 = ${5 + chipsOf(one)}, by Micatro's scoring; a hand is used`, v.last);
	A(v.board[3][0].id === before[3][0] && v.board[3][2].id === before[3][2] && v.board[3][3].id === before[3][4] && v.board[3][5].id === before[3][6] && v.board[3][6].id !== before[3][6] && !before.flat().includes(v.board[3][6].id) && J(v.board[2].map((c) => c.id)) === J(before[2]), 'its column: the bubbles above fall one cell, a new bubble drops in at the TOP, and no other column moves');
	A(flat(v).length === 49 && v.deck === 2 && v.discard === 1 && r.events.map((e) => e.t).join() === 'pop,fall,drop', 'the board is full again from the draw pile (2 left), the popped card is in the discard pile; the page is told pop, fall, drop');
	let pr = pairOn(v);
	for (let i = 0; i < 6 && !pr; i++) { E.act({ t: 'magnet', a: [0, 0], b: [1, 1] }); v = E.view(); pr = pairOn(v); }   // (a pair touching somewhere: nearly always)
	if (pr) {
		const a = v.board[pr[0][0]][pr[0][1]], s0 = v.score;
		r = E.act({ t: 'pop', path: pr }); v = E.view();
		A(r.ok && v.last.hand === 'Pair' && v.last.total === (10 + 2 * chipsOf(a)) * 2 && v.score === s0 + v.last.total, `two touching ${a.rank}s are a Pair: (10 + ${chipsOf(a)} + ${chipsOf(a)}) x 2 = ${(10 + 2 * chipsOf(a)) * 2}`, v.last);
	} else A(false, 'no pair touched anywhere on the board (not expected)');

	// ---------- what is not a chain
	v = E.view();
	const bad = [E.act({ t: 'pop', path: [] }), E.act({ t: 'pop', path: [[0, 0], [2, 0]] }), E.act({ t: 'pop', path: [[0, 0], [0, 0]] }), E.act({ t: 'pop', path: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]] }), E.act({ t: 'pop', path: [[9, 9]] })];
	A(bad.every((x) => !x.ok && x.error) && /5 bubbles/.test(bad[3].error) && J(E.view().board) === J(v.board) && E.view().hands === v.hands, 'nothing, a gap in the path, a bubble twice, six bubbles, off the board: refused, and nothing changes', bad.map((x) => x.error));
	A(E.preview([[0, 0], [1, 1], [2, 2]]).ok && E.preview([[0, 0], [1, 1], [2, 2]]).ring.length === 11 && E.preview([[0, 0], [1, 1], [2, 2]]).cards.length === 3 && !E.preview([[0, 0], [2, 2]]).ok, 'a path can be asked about before it is played: its cards and its ring (a diagonal of 3 from the corner touches 11)');

	// ---------- the ring is "held in hand": it is on the board again after the chain, untouched
	{
		const ringIds = BD.ringOf(E._R().board, [{ x: 3, y: 3 }]).map((c) => E._R().board[c.x][c.y]);
		easyBlind(); const hands0 = E.view().hands;
		// (not played: only looked at) the ring of the middle bubble is 8 bubbles
		A(ringIds.length === 8 && hands0 >= 1, 'the ring of one bubble in the open is the 8 around it');
	}

	// ---------- tools: the Magnet and the Bomb are tool charges (Micatro's discards)
	v = E.newGame('engine-2', 7); E.act({ t: 'blind' }); v = E.view();
	const a0 = v.board[2][2].id, b0 = v.board[3][3].id;
	r = E.act({ t: 'magnet', a: [2, 2], b: [3, 3] }); v = E.view();
	A(r.ok && v.board[2][2].id === b0 && v.board[3][3].id === a0 && v.tools === 2 && v.hands === 4 && v.score === 0 && r.events[0].t === 'magnet', 'a Magnet swaps two touching bubbles (diagonally here) for a tool charge; no hand is used, nothing is scored');
	A(!E.act({ t: 'magnet', a: [0, 0], b: [2, 0] }).ok && E.view().tools === 2, 'a Magnet on two bubbles that do not touch is refused, and costs nothing');
	const hitIds = BD.bombCells(E._R().board, { x: 3, y: 1 }).map((c) => E._R().board[c.x][c.y]);
	r = E.act({ t: 'bomb', at: [3, 1] }); v = E.view();
	A(r.ok && hitIds.length === 9 && v.tools === 1 && v.hands === 4 && v.score === 0 && flat(v).length === 43 && !hitIds.some((id) => flat(v).some((c) => c.id === id)), 'a Bomb clears a 3 x 3 (9 bubbles) for a tool charge, scoring nothing; none of the 9 is on the board afterwards', [v.tools, flat(v).length]);
	A(r.events.map((e) => e.t).join() === 'bomb,fall,drop' && r.events.find((e) => e.t === 'drop').drops.length === 3 && v.deck === 0 && v.discard === 9, 'WHAT IS BOMBED IS GONE FOR THE BLIND: the 3 spare cards of the draw pile drop in from the top, the 9 cleared stay in the discard pile, and the board is left with 6 gaps (43 bubbles)', [r.events.map((e) => e.t), v.deck, v.discard]);
	E.act({ t: 'bomb', at: [0, 0] });
	A(E.view().tools === 0 && !E.act({ t: 'bomb', at: [3, 3] }).ok && !E.act({ t: 'magnet', a: [0, 0], b: [0, 1] }).ok && /tool charges/.test(E.act({ t: 'bomb', at: [3, 3] }).error), 'a Bomb in the corner (4 bubbles) is the last charge: with none left, no tool can be used');

	// ---------- A BOMB TOUCHES A BUBBLE AND ITS 8 NEIGHBOURS, AND NOTHING ELSE (owner, 2026-12-11: "A bomb should only effect a
	// bubble and its 8 neighbors so 9 bubbles total"). The other 40 are the same cards afterwards, where gravity leaves them
	{
		E.newGame('engine-bomb', 7); E.act({ t: 'blind' });
		const b0 = E.view().board, id0 = b0.map((col) => col.map((c) => c.id)), key0 = new Map(b0.flat().map((c) => [c.id, c.key]));
		const want = []; for (let x = 2; x <= 4; x++) for (let y = 2; y <= 4; y++) want.push(id0[x][y]);
		const rb = E.act({ t: 'bomb', at: [3, 3] }), b1 = E.view().board, ev = rb.events.find((e) => e.t === 'bomb');
		const cleared = ev.cells.map(([x, y]) => id0[x][y]).sort((p, q) => p - q), others = id0.flat().filter((id) => !want.includes(id));
		A(rb.ok && ev.cells.length === 9 && J(cleared) === J(want.slice().sort((p, q) => p - q)) && ev.cells.every(([x, y]) => Math.abs(x - 3) <= 1 && Math.abs(y - 3) <= 1), 'a Bomb in the open clears exactly 9 bubbles: the one aimed at and its 8 neighbours');
		const same = [0, 1, 5, 6].every((x) => J(b1[x].map((c) => c.id)) === J(id0[x]));
		const below = [2, 3, 4].every((x) => b1[x][0].id === id0[x][0] && b1[x][1].id === id0[x][1]), fell = [2, 3, 4].every((x) => b1[x][2].id === id0[x][5] && b1[x][3].id === id0[x][6]);
		const drops = rb.events.find((e) => e.t === 'drop').drops;
		A(same && below && fell && drops.length === 3 && J(drops.map((d) => [d.x, d.y])) === J([[2, 4], [2, 5], [2, 6]]) && [3, 4].every((x) => b1[x][4] === null && b1[x][5] === null && b1[x][6] === null), 'the other 40 bubbles are untouched: 4 columns do not move at all, the bubbles under the blast stay, the 2 above it in each column fall by 3; the 3 spare cards drop into the top of the leftmost of those columns, and the 6 cells left stay empty', [same, below, fell, drops.length]);
		const after = new Map(b1.flat().filter(Boolean).map((c) => [c.id, c]));
		A(others.length === 40 && others.every((id) => after.has(id) && after.get(id).key === key0.get(id) && !after.get(id).debuff && !after.get(id).enh) && E.view().discard === 9 && E.view().deck === 0 && !want.some((id) => after.has(id)), 'each of those 40 is the same card as before, on the board, unchanged (none was discarded, and the bubble the engine holds aside while the Bomb goes off is back in its own cell); the 9 bombed are in the discard pile, not on the board');
		E.newGame('engine-bomb2', 7); E.act({ t: 'blind' });
		const edge = E.act({ t: 'bomb', at: [0, 3] }).events.find((e) => e.t === 'bomb').cells.length, corner = E.act({ t: 'bomb', at: [6, 6] }).events.find((e) => e.t === 'bomb').cells.length;
		A(edge === 6 && corner === 4, 'at an edge a bubble has 5 neighbours and in a corner 3, so a Bomb there clears 6 and 4');
	}

	// ---------- GONE FOR THE BLIND, BACK FOR THE NEXT (owner, 2026-12-11: "if it gets destroyed it is gone for the round it is ok for
	// the board to not be full")
	{
		E.newGame('engine-gone', 7); E.act({ t: 'blind' });
		const first = E.view().board.flat().map((c) => c.id);
		E.act({ t: 'pop', path: [[0, 0], [1, 0], [2, 0]] }); E.act({ t: 'pop', path: [[4, 0], [5, 0]] });
		let w = E.view();
		A(flat(w).length === 47 && w.deck === 0 && w.discard === 5 && w.board[0][6] && w.board[1][6] && w.board[2][6] && w.board[4][6] === null && w.board[5][6] === null, 'chains too: 3 popped, then 2. The 3 spare cards filled the first 3 gaps from the top; the next 2 cells stay empty (47 bubbles), and the 5 popped cards stay in the discard pile');
		A(/no bubble/.test(E.act({ t: 'pop', path: [[4, 6]] }).error || '') && /no bubble/.test(E.act({ t: 'pop', path: [[4, 5], [4, 6]] }).error || '') && E.preview([[3, 6], [4, 5]]).ok, 'an empty cell is not part of any chain; a path may still pass beside it');
		// a lone bubble (nothing touching it) is still a chain, and the blind goes on
		E._G().GAME.current_round.discards_left = 30;
		for (let i = 0; i < 6; i++) E.act({ t: 'bomb', at: [2, 0] });      // columns 1 to 3, from the floor up
		for (let i = 0; i < 4; i++) E.act({ t: 'bomb', at: [0, 2] });      // column 0 above its lowest bubble
		w = E.view();
		const lone = w.board[0][0], alone = BD.ringOf(E._R().board, [{ x: 0, y: 0 }]).length === 0, h0 = w.hands, n0 = flat(w).length;
		const lr = E.act({ t: 'pop', path: [[0, 0]] }); w = E.view();
		A(!!lone && alone && n0 > 1 && lr.ok && w.phase === 'play' && w.hands === h0 - 1 && w.last.hand === 'High Card' && w.last.total === 5 + chipsOf(lone) && flat(w).length === n0 - 1 && !flat(w).some((c) => c.debuff), 'a bubble with nothing touching it is still a chain of 1: it scores, a hand is used, the blind goes on, and no other bubble is changed by it', [alone, n0, lr.error, w.phase, w.last]);
		// the next blind: every card is back
		E.newGame('engine-gone2', 7); E.act({ t: 'blind' }); easyBlind();
		const ids1 = E.view().board.flat().map((c) => c.key).sort();
		E.act({ t: 'bomb', at: [3, 3] }); E.act({ t: 'pop', path: [[0, 0]] }); E.act({ t: 'cash' }); E.act({ t: 'next' }); E.act({ t: 'blind' });
		w = E.view();
		A(flat(w).length === 49 && w.deck === 3 && w.discard === 0 && first.length === 49 && ids1.length === 49, 'at the next blind every card is back: a full board of 49 and 3 in the draw pile');
	}

	// ---------- a blind is lost when the hands run out
	v = E.newGame('engine-3', 7); E.act({ t: 'blind' });
	for (let i = 0; i < 4; i++) r = E.act({ t: 'pop', path: [[i, 6]] });
	v = E.view();
	A(v.phase === 'lost' && v.hands === 0 && v.score < v.blind.chips && !E.act({ t: 'blind' }).ok && v.stars === 0 && /Out on ante 1/.test(E.label()), 'four single bubbles do not reach 300: the hands run out, the run is over, and it is worth no stars', [v.phase, v.score, E.label()]);

	// ---------- a blind beaten: cash out, the stage 1 shop, the next blind
	// (the stage 1 shop with its level-up offers is the shop of a run begun under revision 4 or earlier: planets replaced them)
	v = E.newGame('engine-4', 4); E.act({ t: 'blind' }); easyBlind();
	r = E.act({ t: 'pop', path: [[0, 0]] }); v = E.view();
	A(r.ok && v.phase === 'eval' && v.beaten === 1 && v.stars === E.STARS.BLIND && flat(v).length === 0 && v.deck === 52 && r.events.some((e) => e.t === 'beaten'), 'the blind is beaten: the board is cleared and every card is back in the deck; the run is worth 3 stars so far', [v.phase, v.beaten, v.deck]);
	const d0 = v.dollars; r = E.act({ t: 'cash' }); v = E.view();
	A(r.ok && v.phase === 'shop' && v.dollars > d0 && v.shop.length === 5 && v.shop.filter((o) => o.k === 'level').length === 3 && new Set(v.shop.filter((o) => o.k === 'level').map((o) => o.hand)).size === 3 && v.shop[3].k === 'hand' && v.shop[4].k === 'tool', 'cashing out pays the blind (Micatro\'s money) and opens the stage 1 shop: 3 different hand level-ups, a hand, a tool charge', [d0, v.dollars, v.shop.map((o) => o.k + (o.hand ? ':' + o.hand : ''))]);
	const lv = v.shop[0], l0 = v.levels[lv.hand].level, d1 = v.dollars;
	r = E.act({ t: 'buy', i: 0 }); v = E.view();
	A(r.ok && v.levels[lv.hand].level === l0 + 1 && v.dollars === d1 - E.SHOP.LEVEL_PRICE && v.shop[0].sold && !E.act({ t: 'buy', i: 0 }).ok, `a level-up of ${lv.hand}: its level goes up by Micatro's own table, the money is spent, and it is sold once`, [v.levels[lv.hand], v.dollars]);
	E._G().GAME.dollars = 20;
	E.act({ t: 'buy', i: 3 }); E.act({ t: 'buy', i: 4 }); E.act({ t: 'buy', i: 4 }); v = E.view();
	A(v.bonus.hands === 1 && v.bonus.tools === 2 && v.dollars === 20 - E.SHOP.HAND_PRICE - 2 * E.SHOP.TOOL_PRICE, 'a hand and two tool charges are bought for the next blind');
	E._G().GAME.dollars = 0;
	A(!E.act({ t: 'buy', i: 1 }).ok && /money/.test(E.act({ t: 'buy', i: 1 }).error), 'with no money nothing can be bought');
	r = E.act({ t: 'next' }); v = E.view();
	A(r.ok && v.phase === 'blind' && v.slot === 'Big' && v.ante === 1, 'leaving the shop: the Big Blind is on offer');
	E.act({ t: 'blind' }); v = E.view();
	A(v.phase === 'play' && v.hands === 5 && v.tools === 5 && v.blind.name === 'Big Blind' && v.blind.chips === 450 && flat(v).length === 49 && v.bonus.hands === 0, 'the Big Blind (450): the bought hand and tool charges are there for it (5 and 5), on a fresh board', [v.hands, v.tools, v.blind]);

	// ---------- a whole run: 24 blinds, the stars, the win (targets lowered by the test; a boss keeps its own rule)
	{
		v = E.newGame('engine-5', 7); let steps = 0, shops = 0, bosses = 0;
		for (; steps < 600 && v.phase !== 'won' && v.phase !== 'lost'; steps++) {
			if (v.phase === 'blind') { E.act({ t: 'blind' }); easyBlind(); if (E.view().blind.boss) bosses++; }
			else if (v.phase === 'play') { const p = pairOn(v) || [[3, 3]]; if (!E.act({ t: 'pop', path: p }).ok) E.act({ t: 'pop', path: [[3, 3], [3, 4], [3, 5], [4, 5], [4, 4]] }); }
			else if (v.phase === 'eval') E.act({ t: 'cash' });
			else if (v.phase === 'shop') { shops++; E.act({ t: 'next' }); }
			else break;
			v = E.view();
		}
		A(v.phase === 'won' && v.beaten === E.BLINDS && v.stars === E.BLINDS * E.STARS.BLIND + E.STARS.WIN && v.stars === 100 && bosses === 8 && shops >= 23, 'a whole run: 8 antes of Small, Big and Boss, 24 blinds beaten, the ante 8 boss beaten wins it; the run is worth 3 x 24 + 28 = 100 stars', [v.phase, v.beaten, v.stars, bosses, shops, v.ante, E.label()]);
		A(!E.act({ t: 'blind' }).ok && /Won the run/.test(E.label()), 'a won run takes no more actions');
	}

	// ---------- a run is its seed and its actions: replayed exactly
	{
		v = E.newGame('engine-6', 7); E.act({ t: 'blind' });
		E.act({ t: 'magnet', a: [1, 1], b: [2, 2] }); E.act({ t: 'pop', path: [[0, 0], [1, 1], [2, 2]] }); E.act({ t: 'bomb', at: [5, 5] }); E.act({ t: 'pop', path: pairOn(E.view()) || [[6, 6]] });
		const end = E.view(), rec = E.recipe();
		A(/^[A-Za-z0-9_-]+$/.test(rec.acts) && rec.seed === 'engine-6' && rec.acts.startsWith('vHB') && rec.rev === 7 && E.decode(rec.acts).rev === 7 && E.decode(rec.acts).length === 5 && J(E.decode(rec.acts)[2]) === J({ t: 'pop', path: [[0, 0], [1, 1], [2, 2]] }), 'a run\'s record is its seed and one short text of its actions', rec);
		const again = E.replay(rec.seed, rec.acts), part = E.replay(rec.seed, rec.acts, 2);
		A(J(again) === J(end) && part.n === 2 && part.hands === 4 && part.tools === 2, 'replayed from its record, the run is the same to the last bubble; replayed part of the way, it is the run as it was then');
		const other = E.replay('engine-7', rec.acts);
		A(other === null || J(other.board) !== J(end.board), 'the same actions on another seed are another run (or do not play at all)');
		A(E.replay(rec.seed, rec.acts + 'pBAA') === null && E.replay(rec.seed, 'not a record!') === null && E.decode('pZ') === null && E.decode('Z') === null, 'a record with an action the rules refuse, and text that is no record, do not replay');
	}
	// ---------- what a spectator is sent
	{
		v = E.newGame('engine-8', 7); E.act({ t: 'blind' }); v = E.view();
		const text = J(v);
		A(!('seed' in v) && !/engine-8/.test(text) && typeof v.deck === 'number' && v.board.flat().every((c) => c && c.key && c.rank && c.suit), 'the view (what the page draws and a spectator is sent) has every bubble on the board and how many cards are off it, but neither the seed nor the draw pile\'s order');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
