// b333ps/js/booth.js — the studio's game: recording a song. (Plans/B333PS_HUSTLE_PLAN.md section 7; owner, 2026-12-05:
// "a studio minigame that represents recording raps... clear 24 lines before losing to make a song".) A falling-block
// puzzle of our own: its own name, its own pieces (threes and fours together, each a part of the beat), its own look.
// No DOM, no three.js: the rules. boothbox.js is its screen, and a node test plays whole sessions.
//
//   BOOTH { W, H, BARS (lines to clear: 24), PIECES [{ id, name (the part of the beat it is), colour, cells }] }
//   makeBooth(seed) -> a session:
//       board      H rows of W cells, top row first: 0 empty, else 1 + the piece's number
//       piece      { k (which piece), r (how it is turned, 0..3), x, y } | null        next: which piece comes after
//       bars       lines cleared so far        won / over (the board filled first)        t (ticks played)
//       cells(piece?) -> [[x, y] ...]          where the falling piece's squares are (or would be, for a given one)
//       shadow() -> y                          where it would land if dropped now
//       press('left' | 'right' | 'turn' | 'down' | 'drop') -> did it          tick() -> [events]   one 60th of a second
//       events: { k: 'lock' } · { k: 'bars', n (cleared at once), bars } · { k: 'won' } · { k: 'over' }
//       keep() -> the session as plain data (a reload goes on with it: makeBooth(seed, kept)); null once it is won or over
//   The pieces come in a shuffled bag (every piece once before any comes twice), so a seed is a whole session.
// Every number here is a first guess: nobody has played with any of it.
import { rng } from './rig.js';

const F = Object.freeze;
const piece = (id, name, colour, rows) => { const cells = []; rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') cells.push(F([x, y])); })); return F({ id, name, colour, cells: F(cells) }); };
export const BOOTH = F({
	W: 10, H: 20, BARS: 24,
	FALL: 46, FASTER: 5, FASTEST: 7, EVERY: 4,     // ticks a row at the start; fewer by this every EVERY bars; never fewer than FASTEST
	PIECES: F([
		piece('kick', 'Kick', '#ff5d5d', ['###']),
		piece('snare', 'Snare', '#ffd24a', ['##', '#.']),
		piece('hat', 'Hi-hat', '#7fe3ff', ['##', '##']),
		piece('bass', 'Bass', '#8a6bff', ['####']),
		piece('hook', 'Hook', '#57e389', ['#..', '###']),
		piece('adlib', 'Ad-lib', '#ff9a4a', ['..#', '###']),
		piece('verse', 'Verse', '#f06fc0', ['.#.', '###']),
		piece('flow', 'Flow', '#4fd0b0', ['.##', '##.']),
		piece('bridge', 'Bridge', '#c9d2dc', ['##.', '.##']),
	]),
});
/** A piece's squares when turned r quarter turns, with its top-left square's corner at (0, 0). */
const TURNS = BOOTH.PIECES.map((p) => { const out = []; let cells = p.cells.map((c) => [c[0], c[1]]); for (let r = 0; r < 4; r++) { const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1])); out.push(cells.map((c) => [c[0] - mx, c[1] - my])); cells = cells.map(([x, y]) => [-y, x]); } return out; });
export const fallEvery = (bars) => Math.max(BOOTH.FASTEST, BOOTH.FALL - BOOTH.FASTER * Math.floor(bars / BOOTH.EVERY));

export function makeBooth(seed = 1, kept = null) {
	const r = rng(seed >>> 0), W = BOOTH.W, H = BOOTH.H;
	let bag = [], drawn = 0;
	const draw = () => { drawn++; if (!bag.length) { bag = BOOTH.PIECES.map((p, i) => i); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } } return bag.pop(); };
	const B = { board: Array.from({ length: H }, () => new Array(W).fill(0)), piece: null, next: draw(), bars: 0, won: false, over: false, t: 0, since: 0 };
	const squares = (p) => TURNS[p.k][p.r].map(([x, y]) => [x + p.x, y + p.y]);
	const free = (p) => squares(p).every(([x, y]) => x >= 0 && x < W && y >= 0 && y < H && !B.board[y][x]);
	function spawn() {
		const k = B.next, w = Math.max(...TURNS[k][0].map((c) => c[0])) + 1, p = { k, r: 0, x: Math.floor((W - w) / 2), y: 0 };
		B.next = draw(); B.since = 0;
		if (!free(p)) { B.piece = null; B.over = true; return [{ k: 'over' }]; }
		B.piece = p; return [];
	}
	function lock() {
		const out = [{ k: 'lock' }];
		for (const [x, y] of squares(B.piece)) B.board[y][x] = 1 + B.piece.k;
		B.piece = null;
		const kept = B.board.filter((row) => row.some((c) => !c)), n = H - kept.length;
		if (n) { B.board = [...Array.from({ length: n }, () => new Array(W).fill(0)), ...kept]; B.bars += n; out.push({ k: 'bars', n, bars: B.bars }); }
		if (B.bars >= BOOTH.BARS) { B.won = true; out.push({ k: 'won' }); return out; }
		return out.concat(spawn());
	}
	const move = (dx, dy) => { const p = { ...B.piece, x: B.piece.x + dx, y: B.piece.y + dy }; if (!free(p)) return false; B.piece = p; return true; };
	B.cells = (p = B.piece) => (p ? squares(p) : []);
	B.shadow = () => { if (!B.piece) return 0; const p = { ...B.piece }; while (free({ ...p, y: p.y + 1 })) p.y++; return p.y; };
	B.pending = [];   // (what a press set off, told on the next tick: a drop locks at once)
	B.press = (what) => {
		if (!B.piece || B.won || B.over) return false;
		if (what === 'left') return move(-1, 0);
		if (what === 'right') return move(1, 0);
		if (what === 'down') { const ok = move(0, 1); if (ok) B.since = 0; return ok; }
		if (what === 'drop') { B.piece = { ...B.piece, y: B.shadow() }; B.pending.push(...lock()); return true; }
		if (what === 'turn') {
			// (turned where it is; if that is in a wall or a block, a square or two to either side (three off the right wall, for the long one), or one up)
			const t = { ...B.piece, r: (B.piece.r + 1) % 4 };
			for (const [dx, dy] of [[0, 0], [-1, 0], [1, 0], [-2, 0], [2, 0], [-3, 0], [0, -1]]) { const p = { ...t, x: t.x + dx, y: t.y + dy }; if (free(p)) { B.piece = p; return true; } }
			return false;
		}
		return false;
	};
	B.tick = () => {
		const out = B.pending.splice(0);
		if (B.won || B.over) return out;
		B.t++; if (!B.piece) return out.concat(spawn());
		if (++B.since < fallEvery(B.bars)) return out;
		B.since = 0;
		return out.concat(move(0, 1) ? [] : lock());
	};
	B.keep = () => (B.won || B.over || !B.piece ? null : { seed: seed >>> 0, drawn, board: B.board.map((row) => row.join('')), piece: { ...B.piece }, next: B.next, bars: B.bars, t: B.t, since: B.since });
	// (a kept session: the bag is drawn down to where it was, so the same pieces come; anything that does not add up starts a fresh one)
	const K = kept, int = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi, np = BOOTH.PIECES.length;
	if (K && typeof K === 'object' && K.seed === seed >>> 0 && int(K.drawn, 2, 5000) && int(K.bars, 0, BOOTH.BARS - 1) && int(K.t, 0, 1e7) && int(K.since, 0, 1e4) && int(K.next, 0, np - 1) && Array.isArray(K.board) && K.board.length === H && K.board.every((row) => typeof row === 'string' && new RegExp('^[0-' + np + ']{' + W + '}$').test(row)) && K.piece && int(K.piece.k, 0, np - 1) && int(K.piece.r, 0, 3) && int(K.piece.x, -4, W) && int(K.piece.y, -4, H)) {
		while (drawn < K.drawn) draw();
		const board = K.board.map((row) => [...row].map(Number)), was = B.board; B.board = board;
		const p = { k: K.piece.k, r: K.piece.r, x: K.piece.x, y: K.piece.y };
		if (free(p) && !board.some((row) => row.every((c) => c))) { B.piece = p; B.next = K.next; B.bars = K.bars; B.t = K.t; B.since = K.since; return B; }
		B.board = was; return makeBooth(seed);
	}
	spawn();
	return B;
}
