// bubblebop_board_test.mjs — Bubblebop's board (bubblebop/js/board.js), in node: the grid the owner chose (7 x 7),
// paths that may step diagonally, the ring ("held in hand"), the Magnet and the Bomb, the fall and the refill order.
//   node overworld/tests/bubblebop_board_test.mjs
import * as B from '../../bubblebop/js/board.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify, P = (...xy) => { const out = []; for (let i = 0; i < xy.length; i += 2) out.push({ x: xy[i], y: xy[i + 1] }); return out; };
/** A full board whose bubble at (x, y) is the number x * 10 + y. */
const full = () => { const b = B.emptyBoard(); for (const c of B.cells()) b[c.x][c.y] = c.x * 10 + c.y; return b; };

// ---------- the grid
{
	const b = full();
	A(B.W === 7 && B.H === 7 && B.cells().length === 49 && B.gaps(b) === 0 && B.gaps(B.emptyBoard()) === 49 && 52 - B.cells().length === 3, 'the board is 7 columns by 7 rows: 49 bubbles, so a 52-card deck leaves 3 in the draw pile (the owner\'s grid and deck)');
	A(B.at(b, { x: 3, y: 4 }) === 34 && B.at(b, { x: 7, y: 0 }) === null && B.at(b, { x: 0, y: 7 }) === null && J(B.find(b, 66)) === J({ x: 6, y: 6 }) && B.find(b, 999) === null, 'a cell is a column from the left and a row from the bottom; off the board there is nothing');
	A(B.neighbours({ x: 0, y: 0 }).length === 3 && B.neighbours({ x: 3, y: 0 }).length === 5 && B.neighbours({ x: 3, y: 4 }).length === 8, 'a bubble touches up to 8 others: 3 in a corner, 5 on an edge, 8 in the open');
}
// ---------- paths
{
	const b = full();
	A(B.pathError(b, P(2, 2)) === '' && B.pathError(b, P(1, 2, 2, 2, 3, 2, 4, 2, 5, 2)) === '' && B.pathError(b, P(0, 0, 1, 1, 2, 2, 3, 3, 4, 4)) === '' && B.pathError(b, P(2, 2, 3, 3, 3, 4, 2, 5, 1, 4)) === '', 'a chain is 1 to 5 bubbles, each touching the one before: along a row, along a diagonal, or winding');
	A(/5 bubbles/.test(B.pathError(b, P(0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0))) && /touches/.test(B.pathError(b, P(0, 0, 2, 0))) && /once/.test(B.pathError(b, P(0, 0, 1, 0, 0, 0))) && /at least/.test(B.pathError(b, [])) && /no bubble/.test(B.pathError(b, P(7, 0))), 'six bubbles, a gap, a bubble twice, nothing, off the board: not a chain');
	A(B.pathError(b, P(0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0), 6) === '' && /3 bubbles/.test(B.pathError(b, P(0, 0, 1, 0, 2, 0, 3, 0), 3)), 'the longest chain allowed is "hand size": with 6 a chain of 6 is allowed, with 3 a chain of 4 is not');
	const holed = full(); holed[1][0] = null;
	A(/no bubble/.test(B.pathError(holed, P(0, 0, 1, 0))), 'a chain cannot pass through an empty cell');
	// a jump (Shortcut's rework): over one bubble in a straight line, only as often as allowed
	A(/touches/.test(B.pathError(b, P(0, 0, 2, 0, 3, 0))) && B.pathError(b, P(0, 0, 2, 0, 3, 0), 5, 1) === '' && B.pathError(b, P(0, 0, 2, 2), 5, 1) === '' && /touches/.test(B.pathError(b, P(0, 0, 2, 1), 5, 1)) && /touches/.test(B.pathError(b, P(0, 0, 2, 0, 4, 0), 5, 1)) && /touches/.test(B.pathError(b, P(1, 0, 0, 0, 2, 0), 5, 1)), 'a jump over one bubble in a straight line is allowed only where something grants it, once, and never over a bubble of the chain itself');
}
// ---------- the ring
{
	const b = full();
	const r1 = B.ringOf(b, P(3, 4)), r2 = B.ringOf(b, P(3, 4, 4, 4)), corner = B.ringOf(b, P(0, 0)), line5 = B.ringOf(b, P(1, 4, 2, 4, 3, 4, 4, 4, 5, 4));
	A(r1.length === 8 && r2.length === 10 && corner.length === 3 && line5.length === 16 && !r2.some((c) => (c.x === 3 || c.x === 4) && c.y === 4), 'the ring is every bubble touching the chain and not in it: 8 round one bubble, 10 round two, 16 round a row of five, 3 in a corner');
	A(J(B.ringOf(b, P(3, 4)).map(B.keyOf)) === J(['2,3', '2,4', '2,5', '3,3', '3,5', '4,3', '4,4', '4,5']), 'the ring is listed in board order: the left column first, each from the bottom');
	const holed = full(); holed[2][4] = null;
	A(B.ringOf(holed, P(3, 4)).length === 7, 'an empty cell is not in the ring');
	A(B.ringBeside(b, P(3, 4)).length === 4 && B.ringBeside(b, P(0, 0)).length === 2 && B.ringBeside(b, P(0, 0, 1, 0, 2, 0)).length === 4 && B.ringBeside(b, P(3, 4, 4, 4, 5, 4)).length === 8, 'the bubbles touching a chain side by side (not only by a corner): 4 in the open, fewer along a wall or the floor');
}
// ---------- the shape of a path
{
	A(B.shapeOf(P(0, 0, 1, 0, 2, 0)).line && B.shapeOf(P(0, 0, 1, 1, 2, 2, 3, 3)).line && B.shapeOf(P(4, 5, 4, 4, 4, 3)).line && !B.shapeOf(P(0, 0, 1, 0, 2, 1)).line && !B.shapeOf(P(0, 0)).line, 'a straight line is a row, a column or a diagonal, walked in order');
	A(B.shapeOf(P(2, 2, 3, 2, 3, 3, 2, 3)).square && B.shapeOf(P(2, 2, 3, 3, 3, 2, 2, 3)).square && !B.shapeOf(P(2, 2, 3, 2, 4, 2, 5, 2)).square && !B.shapeOf(P(2, 2, 3, 2, 3, 3)).square, 'four bubbles that are a 2 x 2 block are a square, whatever order they were walked in');
}
// ---------- the Magnet and the Bomb
{
	const b = full();
	A(B.magnetError(b, { x: 2, y: 2 }, { x: 3, y: 3 }) === '' && /touch/.test(B.magnetError(b, { x: 2, y: 2 }, { x: 4, y: 2 })) && /no bubble/.test(B.magnetError(b, { x: 2, y: 2 }, { x: 7, y: 2 })), 'a Magnet swaps two bubbles that touch (side by side or diagonally)');
	B.swap(b, { x: 2, y: 2 }, { x: 3, y: 3 });
	A(b[2][2] === 33 && b[3][3] === 22, 'the swap: each is where the other was');
	const b2 = full();
	A(B.bombCells(b2, { x: 3, y: 4 }).length === 9 && B.bombCells(b2, { x: 0, y: 0 }).length === 4 && B.bombCells(b2, { x: 6, y: 5 }).length === 6 && B.bombCells(b2, { x: 9, y: 9 }).length === 0, 'a Bomb clears a 3 x 3 area: 9 bubbles in the open, 6 on an edge, 4 in a corner');
}
// ---------- pop, fall, refill
{
	const b = full();
	const took = B.clear(b, P(2, 0, 2, 1, 5, 6, 2, 5));
	A(J(took) === J([20, 21, 56, 25]) && B.gaps(b) === 4, 'popped bubbles leave the board, in the order they were chained');
	const moves = B.fall(b);
	A(J(b[2]) === J([22, 23, 24, 26, null, null, null]) && J(b[5].slice(5)) === J([55, null]) && moves.length === 4 && moves.every((m) => m.x === 2 && m.to < m.from) && J(moves[0]) === J({ id: 22, x: 2, from: 2, to: 0 }), 'the bubbles above fall straight down, keeping their order; a gap at the top of a column stays where it is', [b[2], moves.length]);
	A(J(B.refillOrder(b).map(B.keyOf)) === J(['2,4', '2,5', '2,6', '5,6']), 'new bubbles drop in from the top: the gaps are at the top of each column after the fall, filled left column first, lowest gap first');
	const drops = B.refill(b, ['a', 'b', 'c', 'd', 'e']);
	A(b[2][4] === 'a' && b[2][5] === 'b' && b[2][6] === 'c' && b[5][6] === 'd' && drops.length === 4 && B.gaps(b) === 0, 'the refill drops them in that order; a bubble too many is not used');
	const b3 = full(); B.clear(b3, P(0, 0, 0, 1, 0, 2)); B.fall(b3);
	A(B.refill(b3, ['x']).length === 1 && B.gaps(b3) === 2 && b3[0][4] === 'x', 'when the deck runs short the last gaps stay empty');
	// a Bomb: clear, fall, refill, and nothing else moved
	const b4 = full(), hit = B.bombCells(b4, { x: 4, y: 1 }); B.clear(b4, hit); B.fall(b4);
	A(hit.length === 9 && [3, 4, 5].every((x) => b4[x][0] === x * 10 + 3 && b4[x][3] === x * 10 + 6 && b4[x][4] === null) && J(b4[2]) === J(full()[2]) && B.gaps(b4) === 9, 'a Bomb on the second row: its 3 columns drop by 3, the columns beside them do not move');
	A(B.anyBubble(b4) && !B.anyBubble(B.emptyBoard()), 'a board with nothing on it has no chain to play');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
