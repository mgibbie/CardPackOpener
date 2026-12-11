// bubblebop/js/board.js — Bubblebop's board: which bubble is in which cell, what may be chained, what pops, how the
// rest falls and where new bubbles come in. PURE: no DOM, no clock, no dice (a refill is handed the bubbles to drop,
// in the order they were drawn). Plans/BUBBLEBOP_PLAN.md section 2; the owner's decisions of 2026-12-11:
//   * 7 columns by 7 rows: 49 bubbles from a 52-card deck (the owner changed this on 2026-12-11, from 8 by 10 and a
//     double deck), so 3 cards wait in the draw pile and the discard pile is shuffled back in nearly every turn;
//   * when bubbles clear, the ones above fall and new ones drop in FROM THE TOP;
//   * a path steps to any of the 8 neighbours (diagonals allowed), no bubble twice;
//   * the ring of a chain is every bubble touching it that is not in it ("cards held in hand");
//   * a Magnet swaps two neighbouring bubbles; a Bomb clears a 3x3 area.
//
// A cell is { x, y }: x = 0..W-1 from the left, y = 0..H-1 FROM THE BOTTOM (so "falling" is y going down).
// A board is an array of W columns, each an array of H entries from the bottom: a bubble id (any value but null),
// or null for an empty cell. Nothing here knows what a bubble is: the engine keeps the cards.
export const W = 7, H = 7;
export const CHAIN_BASE = 5;        // the longest chain allowed, before anything changes it ("hand size")
export const BOMB_R = 1;            // a Bomb clears the cells within this many steps of its centre (3 x 3)

export const inBoard = (c) => !!c && Number.isInteger(c.x) && Number.isInteger(c.y) && c.x >= 0 && c.x < W && c.y >= 0 && c.y < H;
export const sameCell = (a, b) => !!a && !!b && a.x === b.x && a.y === b.y;
export const keyOf = (c) => c.x + ',' + c.y;
/** Do two cells touch (side by side or diagonally)? A cell does not touch itself. */
export const touches = (a, b) => !sameCell(a, b) && Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1;
/** An empty board. */
export const emptyBoard = () => Array.from({ length: W }, () => Array(H).fill(null));
export const cloneBoard = (B) => B.map((col) => col.slice());
export const at = (B, c) => (inBoard(c) ? B[c.x][c.y] : null);
/** Every cell, column by column from the left, each from the bottom. */
export function cells() { const out = []; for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) out.push({ x, y }); return out; }
/** The cells around `c` that are on the board (up to 8). */
export function neighbours(c) {
	const out = [];
	for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const n = { x: c.x + dx, y: c.y + dy }; if ((dx || dy) && inBoard(n)) out.push(n); }
	return out;
}
/** Where a bubble is: its cell, or null. */
export function find(B, id) { for (let x = 0; x < W; x++) { const y = B[x].indexOf(id); if (y >= 0) return { x, y }; } return null; }
/** How many cells are empty. */
export const gaps = (B) => B.reduce((n, col) => n + col.filter((v) => v == null).length, 0);

/**
 * Why a path may not be played: '' if it may. A path is 1 to `max` cells, each on the board and holding a bubble, each
 * touching the one before it, none twice. `jump`: how many times the path may step OVER one bubble in a straight line
 * (Shortcut's rework: 2 cells along a row, a column or a diagonal, the cell between holding a bubble not in the path).
 */
export function pathError(B, path, max = CHAIN_BASE, jump = 0) {
	if (!Array.isArray(path) || !path.length) return 'pick at least 1 bubble';
	if (path.length > max) return `a chain is ${max} bubbles at the most`;
	const seen = new Set(); let jumps = 0;
	for (let i = 0; i < path.length; i++) {
		const c = path[i];
		if (!inBoard(c) || at(B, c) == null) return 'there is no bubble there';
		if (seen.has(keyOf(c))) return 'a bubble is in a chain once';
		seen.add(keyOf(c));
		if (!i || touches(path[i - 1], c)) continue;
		const p = path[i - 1], dx = c.x - p.x, dy = c.y - p.y, straight = (Math.abs(dx) === 2 || dx === 0) && (Math.abs(dy) === 2 || dy === 0) && (dx || dy);
		const mid = straight ? { x: p.x + dx / 2, y: p.y + dy / 2 } : null;
		if (!mid || ++jumps > jump || at(B, mid) == null || path.some((q) => sameCell(q, mid))) return 'each bubble touches the one before it';
	}
	return '';
}
/** The ring of a path: every bubble touching it that is not in it, in board order (left column first, bottom first). */
export function ringOf(B, path) {
	const inPath = new Set(path.map(keyOf)), ring = new Set();
	for (const c of path) for (const n of neighbours(c)) if (!inPath.has(keyOf(n)) && at(B, n) != null) ring.add(keyOf(n));
	return cells().filter((c) => ring.has(keyOf(c)));
}
/** Of the ring, the cells that touch the path SIDE BY SIDE (not only by a corner). */
export function ringBeside(B, path) {
	return ringOf(B, path).filter((r) => path.some((c) => Math.abs(c.x - r.x) + Math.abs(c.y - r.y) === 1));
}
/** The shape of a path: { line: a row, a column or a diagonal, in order; square: 4 cells that are a 2 x 2 block }. */
export function shapeOf(path) {
	const n = path.length;
	let line = n >= 2;
	if (line) { const dx = path[1].x - path[0].x, dy = path[1].y - path[0].y; line = Math.abs(dx) <= 1 && Math.abs(dy) <= 1; for (let i = 2; i < n && line; i++) line = path[i].x - path[i - 1].x === dx && path[i].y - path[i - 1].y === dy; }
	let square = false;
	if (n === 4) { const xs = [...new Set(path.map((c) => c.x))].sort((a, b) => a - b), ys = [...new Set(path.map((c) => c.y))].sort((a, b) => a - b); square = xs.length === 2 && ys.length === 2 && xs[1] - xs[0] === 1 && ys[1] - ys[0] === 1; }
	return { line, square };
}
/** The cells a Bomb at `c` clears (those of its 3 x 3 that are on the board and hold a bubble), in board order. */
export function bombCells(B, c) {
	if (!inBoard(c)) return [];
	return cells().filter((q) => Math.abs(q.x - c.x) <= BOMB_R && Math.abs(q.y - c.y) <= BOMB_R && at(B, q) != null);
}
/** Why a Magnet may not swap these two: '' if it may (two bubbles that touch). */
export function magnetError(B, a, b) {
	if (!inBoard(a) || !inBoard(b) || at(B, a) == null || at(B, b) == null) return 'there is no bubble there';
	return touches(a, b) ? '' : 'a Magnet swaps two bubbles that touch';
}
/** Swap two cells' bubbles (the board is changed). */
export function swap(B, a, b) { const t = B[a.x][a.y]; B[a.x][a.y] = B[b.x][b.y]; B[b.x][b.y] = t; return B; }

/**
 * Take these cells' bubbles off the board (the board is changed). -> the bubbles taken, in the order of `list`.
 */
export function clear(B, list) {
	const out = [];
	for (const c of list) { if (inBoard(c) && B[c.x][c.y] != null) { out.push(B[c.x][c.y]); B[c.x][c.y] = null; } }
	return out;
}
/**
 * The bubbles above each gap fall straight down (the board is changed). -> the moves made: [{ id, x, from, to }], column
 * by column from the left, lowest bubble first (for the page to draw the fall).
 */
export function fall(B) {
	const moves = [];
	for (let x = 0; x < W; x++) {
		let to = 0;
		for (let y = 0; y < H; y++) {
			const id = B[x][y]; if (id == null) continue;
			if (y !== to) { B[x][to] = id; B[x][y] = null; moves.push({ id, x, from: y, to }); }
			to++;
		}
	}
	return moves;
}
/**
 * The empty cells, in the order new bubbles fill them: the left column first, and in a column the lowest gap first.
 * (After fall() a column's gaps are all at its top, so this is also the order the bubbles drop in.)
 */
export function refillOrder(B) { return cells().filter((c) => B[c.x][c.y] == null); }
/**
 * Drop `ids` into the empty cells, in refillOrder (the board is changed). Fewer ids than gaps leaves the last gaps
 * empty (the deck ran out). -> the drops: [{ id, x, y }].
 */
export function refill(B, ids) {
	const order = refillOrder(B), drops = [];
	for (let i = 0; i < order.length && i < ids.length; i++) { const c = order[i]; B[c.x][c.y] = ids[i]; drops.push({ id: ids[i], x: c.x, y: c.y }); }
	return drops;
}
/** Is any chain possible at all (is there a bubble on the board)? */
export const anyBubble = (B) => B.some((col) => col.some((v) => v != null));
