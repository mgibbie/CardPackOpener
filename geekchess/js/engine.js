// geekchess/js/engine.js — Geek Chess's match engine (Plans/GEEK_CHESS_PLAN.md section 3). Pure and deterministic: a match
// is plain JSON (structuredClone-able), every random number comes from its own seeded stream, and an action log replays it.
// The engine knows no game by name: pieces, special squares, items and rulesets are content (content/*.js).
//
//   newMatch({ rules, setup, seed, items?, reserve?, terrain?, holes?, cap?, locked?, stockMax? })  -> state
//   actions(state)            the side to act's legal actions: { k: 'move', id, from, to, cap?, capSq?, stay?, promo?, castle?, ep?, double? }
//                             { k: 'drop', type, to, mods? }  { k: 'wait' }  { k: 'pass' } (a side that can do nothing, where the
//                             ruleset lets it pass)
// A RESERVE (Stock) entry is a type, or { type, mods } (a piece that keeps what it carries: a phantom copy, a blessed return).
//   act(state, action)        -> the next state (the given one is untouched); throws on an illegal action
//   replay(record)            -> the state after { rules, setup, seed, items, ..., log: [actions] }
//   attacked(state, sq, side) is sq attacked by `side`?      inCheck(state, side)
//   fromFEN(fen)              a standard-chess state (tests; perft)
// Squares: sq = y * w + x; side 0 starts at the bottom (y = 0) and moves up; side 1 moves down.
import { compile } from './betza.js';
import { Rng } from '../../site/plat/rng.js';
import { PIECES } from './content/pieces.js';
import { TERRAIN } from './content/terrain.js';
import { ITEMS } from './content/items.js';
import { RULESETS } from './content/rulesets.js';
import { COINS } from './content/coins.js';

export const RULES_REV = 1;
export const MAX_RETRIGGER = 8;   // an item set off by another, at most this deep (no runaway loops)
const atomCache = new Map();
const atomsOf = (type) => { let a = atomCache.get(type); if (!a) { a = compile(PIECES[type].betza); atomCache.set(type, a); } return a; };
const clone = (o) => structuredClone(o);
/** A match's own copy, by hand (several times faster than structuredClone; the search makes many). The ruleset is shared:
 *  nothing changes it during a match. The log is shared too: act() appends to a fresh copy. */
export function copyState(s) {
	const n = { ...s, board: s.board.slice(), holes: s.holes.slice(), pieces: {}, reserve: [s.reserve[0].slice(), s.reserve[1].slice()], terrain: {},
		items: s.items.map((list) => list.map((sl) => ({ k: sl.k, vars: { ...sl.vars } }))), vars: [{ ...s.vars[0], ...(s.vars[0].recruits ? { recruits: s.vars[0].recruits.slice() } : {}) }, { ...s.vars[1], ...(s.vars[1].recruits ? { recruits: s.vars[1].recruits.slice() } : {}) }], coins: [s.coins[0].slice(), s.coins[1].slice()], checks: s.checks.slice(), lead: s.lead.slice(), waits: s.waits.slice(),
		royals0: s.royals0.slice(), taken: [s.taken[0].slice(), s.taken[1].slice()], ep: s.ep ? { ...s.ep } : null, result: s.result ? { ...s.result } : null, events: [],
		skip: s.skip.slice(), cap: s.cap.slice(), locked: s.locked.slice(), stockMax: s.stockMax.slice(), warn: s.warn.slice() };
	n.reserve = [s.reserve[0].map(resCopy), s.reserve[1].map(resCopy)];
	for (const id in s.pieces) { const p = s.pieces[id]; const q = { ...p, status: { ...p.status }, mods: { ...p.mods } }; if (p.fresh) q.fresh = { ...p.fresh }; n.pieces[id] = q; }
	for (const k in s.terrain) n.terrain[k] = { ...s.terrain[k] };
	return n;
}
const other = (side) => 1 - side;
const resCopy = (r) => (typeof r === 'string' ? r : { type: r.type, mods: { ...r.mods } });
/** A reserve entry's type, and its key (type and what it carries). */
export const resType = (r) => (typeof r === 'string' ? r : r.type);
const resKey = (r) => (typeof r === 'string' ? r : r.type + (r.mods && Object.keys(r.mods).length ? ':' + Object.keys(r.mods).sort().join(',') : ''));
/** A square's colour: 1 dark (a1 is dark), 0 light. */
export const isDark = (s, sq) => ((sq % s.w) + ((sq - (sq % s.w)) / s.w)) % 2 === 0;

// ---------------------------------------------------------------- setting up
/** A new match. rules: a ruleset key or object. setup: [{ type, side, x, y, moved?, mods? }]. coins: [[keys], [keys]] (consumables). */
export function newMatch({ rules, setup, seed = 1, items = [[], []], reserve = [[], []], terrain = {}, holes = [], vars = [{}, {}], coins = [[], []], cap = [99, 99], locked = [0, 0], stockMax = [99, 99] }) {
	const R = typeof rules === 'string' ? { ...RULESETS[rules], id: rules } : rules;
	const n = R.w * R.h;
	const s = {
		rev: RULES_REV, rules: R, w: R.w, h: R.h, board: new Array(n).fill(0), holes: new Array(n).fill(0), pieces: {}, nextId: 1,
		side: 0, turn: 1, ply: 0, slots: R.turn.slots, ep: null, reserve: clone(reserve), terrain: {}, items: items.map((list) => list.map((k) => ({ k, vars: {} }))),
		vars: clone(vars), coins: clone(coins), checks: [0, 0], lead: [0, 0], waits: [0, 0], royals0: [0, 0], taken: [[], []], rng: new Rng(seed >>> 0).state, result: null, log: [], events: [],
		// cap: most pieces a side may have on the board (drops); locked: its reserve can not be used; stockMax: most in reserve;
		// skip: its turns still to be skipped; calm, warn, capt: Crumble (turns without a capture; the squares about to fall)
		skip: [0, 0], cap: cap.slice(), locked: locked.slice(), stockMax: stockMax.slice(), calm: 0, warn: [], capt: 0,
	};
	for (const sq of holes) s.holes[sq] = 1;
	for (const [sq, t] of Object.entries(terrain)) s.terrain[sq] = { ...t };
	for (const p of setup) place(s, p.type, p.side, p.y * R.w + p.x, p.moved ? 1 : 0, p.mods);
	for (const side of [0, 1]) s.royals0[side] = royalsOf(s, side).length;
	for (const side of [0, 1]) fire(s, 'matchStart', { side });
	fire(s, 'turnStart', { side: 0 });
	judge(s);   // (a match may begin over: a side with no move at all)
	return s;
}
function place(s, type, side, sq, moved = 0, mods = null) {
	if (!PIECES[type]) throw new Error('no such piece: ' + type);
	const id = s.nextId++;
	s.pieces[id] = { id, type, side, sq, moved, status: {}, mods: { ...(mods || {}) } };   // (status: for some turns, set in the match: frozen, shield, blessed)   // (mods: what the piece carries from match to match: golden, unstable ...)
	s.board[sq] = id;
	return s.pieces[id];
}
function removePiece(s, id) {
	const p = s.pieces[id];
	if (!p) return null;
	if (s.board[p.sq] === id) s.board[p.sq] = 0;
	delete s.pieces[id];
	return p;
}
/** A side's SCORE in the match: the value of what it has taken less the value of what it has lost (it starts at 0,
 *  as Passant's does: the armies need not be equal). */
export function score(s, side) { const sum = (list) => list.reduce((a, t) => a + PIECES[t].value, 0); return sum(s.taken[side]) - sum(s.taken[other(side)]); }
const royalsOf = (s, side) => Object.values(s.pieces).filter((p) => p.side === side && PIECES[p.type].royal);
const xy = (s, sq) => [sq % s.w, (sq - (sq % s.w)) / s.w];
const blocked = (s, sq) => s.holes[sq] || (s.terrain[sq] && TERRAIN[s.terrain[sq].k].blocks);
/** Can this piece be taken now? Not while SHIELDED or in STASIS, and an ELITE piece only when it is its side's last. */
export function takeable(s, q) {
	if (q.id === -1) return true;
	if (q.status.shield || q.mods.stasis) return false;
	if (q.mods.elite) for (const id in s.pieces) { const o = s.pieces[id]; if (o.side === q.side && o.id !== q.id) return false; }
	return true;
}

// ---------------------------------------------------------------- moves
/** Every move a piece could make, ignoring whether it leaves its own royal attacked. opt.target: a square to treat as
 *  holding an enemy (attack tests); opt.bare: no castling (attack tests). */
const FOE = { id: -1 };
function pieceMoves(s, p, out, opt = {}) {
	if (p.status.frozen && !opt.bare) return;
	const def = PIECES[p.type], fwd = p.side === 0 ? 1 : -1, [x0, y0] = xy(s, p.sq), R = s.rules;
	const on = (x, y) => x >= 0 && y >= 0 && x < s.w && y < s.h;
	const promoRow = p.side === 0 ? s.h - 1 : 0;
	const push = (m) => {
		if (def.promotes && R.promotion && !m.stay && (m.to - (m.to % s.w)) / s.w === promoRow) { for (const t of (p.side === 1 && R.promotion.enemy) || R.promotion.to) out.push({ ...m, promo: t }); }   // (enemy: what the opponent's pawns always become)
		else out.push(m);
	};
	const capture = (q, sq) => (def.shoots ? { k: 'move', id: p.id, from: p.sq, to: p.sq, cap: q.id, capSq: sq, stay: 1 } : { k: 'move', id: p.id, from: p.sq, to: sq, cap: q.id, capSq: sq });
	for (const a of atomsOf(p.type)) {
		if (a.initial && p.moved) continue;
		for (const [vx, vy] of a.vecs) {
			const dx = vx * fwd, dy = vy * fwd;
			if (a.lame && a.range === 1 && lameBlocked(s, x0, y0, dx, dy)) continue;
			let x = x0, y = y0, n = 0, screened = false;
			for (;;) {
				x += dx; y += dy; n++;
				if (!on(x, y)) break;
				const sq = y * s.w + x;
				if (s.holes[sq] && s.vars[p.side].hover && !(s.terrain[sq] && TERRAIN[s.terrain[sq].k].blocks)) { if (a.range && n >= a.range) break; continue; }   // (hover: over a hole, never onto one)
				if (blocked(s, sq)) break;
				const occ = sq === opt.target ? -1 : s.board[sq];
				const at = (id) => (id === -1 ? { ...FOE, side: 1 - p.side } : s.pieces[id]);
				if (a.hop || a.grass) {
					if (!screened) { if (occ) screened = true; if (a.grass && occ) continue; if (!a.range || n < a.range) continue; break; }
					// past the screen: a grasshopper lands on the very next square; a hopper slides on
					if (!occ) { if (a.move) push({ k: 'move', id: p.id, from: p.sq, to: sq }); if (a.grass) break; }
					else { const q = at(occ); if (q.side !== p.side && a.capture && takeable(s, q)) push(capture(q, sq)); break; }
				} else if (!occ) {
					if (a.move) {
						const m = { k: 'move', id: p.id, from: p.sq, to: sq };
						if (def.pawnlike && a.initial && Math.abs(dy) === 2 && dx === 0) m.double = (y0 + dy / 2) * s.w + x0;
						push(m);
					}
					if (a.ep && a.capture && R.enPassant && s.ep && s.ep.sq === sq) {
						const q = s.pieces[s.ep.victim];
						if (q && q.side !== p.side && takeable(s, q)) push({ k: 'move', id: p.id, from: p.sq, to: sq, cap: q.id, capSq: q.sq, ep: 1 });
					}
				} else {
					const q = at(occ);
					if (q.side !== p.side && a.capture && takeable(s, q)) push(capture(q, sq));
					break;
				}
				if (a.range && n >= a.range) break;
			}
		}
	}
	if (def.castles && R.castling && !p.moved && !opt.bare) castles(s, p, out);
}
/** A lame leap is stopped by the square on its way (a dabbaba's middle square, a knight's first orthogonal step). */
function lameBlocked(s, x0, y0, dx, dy) {
	const ax = Math.abs(dx), ay = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
	const occ = (x, y) => { const sq = y * s.w + x; return x < 0 || y < 0 || x >= s.w || y >= s.h || s.board[sq] || blocked(s, sq); };
	if (ax === 0 || ay === 0 || ax === ay) { for (let i = 1; i < Math.max(ax, ay); i++) if (occ(x0 + sx * i, y0 + sy * i)) return true; return false; }
	return ax > ay ? occ(x0 + sx, y0) : occ(x0, y0 + sy);
}
/** Castling: the royal piece steps two toward an unmoved castle-rook on its row, which jumps over it. */
function castles(s, k, out) {
	const [x0, y0] = xy(s, k.sq);
	for (const q of Object.values(s.pieces)) {
		if (q.side !== k.side || q.moved || !PIECES[q.type].castleRook) continue;
		const [qx, qy] = xy(s, q.sq);
		if (qy !== y0) continue;
		const d = Math.sign(qx - x0), kx = x0 + 2 * d, rx = x0 + d;
		if (kx < 0 || kx >= s.w) continue;
		let clear = true;
		for (let x = Math.min(x0, qx) + 1; x < Math.max(x0, qx); x++) if (s.board[y0 * s.w + x] || blocked(s, y0 * s.w + x)) clear = false;
		for (const x of [kx, rx]) { const id = s.board[y0 * s.w + x]; if (id && id !== k.id && id !== q.id) clear = false; }
		if (!clear) continue;
		if (s.rules.check && (attacked(s, k.sq, other(k.side)) || attacked(s, y0 * s.w + rx, other(k.side)))) continue;   // not out of, nor through, check
		out.push({ k: 'move', id: k.id, from: k.sq, to: y0 * s.w + kx, castle: { id: q.id, from: q.sq, to: y0 * s.w + rx } });
	}
}
/** Is sq attacked by `side` (could one of its pieces capture something standing there)? */
export function attacked(s, sq, side) {
	const list = [];
	for (const p of Object.values(s.pieces)) {
		if (p.side !== side) continue;
		list.length = 0;
		pieceMoves(s, p, list, { target: sq, bare: 1 });
		for (const m of list) if (m.capSq === sq) return true;
	}
	return false;
}
/** In check: the side's ONE royal piece is attacked. With two or more (a boss's twin crowns) or none, there is no check:
 *  those royals are simply taken (Passant's rule: no check until only one King is left). */
export const inCheck = (s, side) => { const r = royalsOf(s, side); return r.length === 1 && attacked(s, r[0].sq, other(side)); };

/** The side to act's actions, NOT checked for leaving its own royal attacked (the AI's search: a move that lets the
 *  royal be taken simply loses there). */
export function pseudoActions(s) { return gen(s); }
/** The side to act's legal actions. */
export function actions(s) {
	if (s.result) return [];
	const out = gen(s);
	if (!s.rules.check) return out;
	return out.filter((a) => !inCheck(doAct(copyState(s), a, 'probe'), s.side));   // legal: your own royal is not left attacked
}
function gen(s) {
	if (s.result) return [];
	const R = s.rules, side = s.side, out = [];
	if (R.turn.acts.includes('move')) for (const p of Object.values(s.pieces)) if (p.side === side) pieceMoves(s, p, out);
	if (R.turn.acts.includes('drop') && R.drops && !s.locked[side] && onBoard(s, side) < s.cap[side]) {
		const seen = new Set();
		for (const r of s.reserve[side]) {
			const key = resKey(r), type = resType(r);
			if (seen.has(key)) continue;
			seen.add(key);
			for (let sq = 0; sq < s.w * s.h; sq++) {
				const y = (sq - (sq % s.w)) / s.w, row = side === 0 ? y : s.h - 1 - y;
				if (s.board[sq] || blocked(s, sq) || !R.drops.rows.includes(row)) continue;
				if (PIECES[type].promotes && row === s.h - 1) continue;
				out.push(typeof r === 'string' ? { k: 'drop', type, to: sq } : { k: 'drop', type, to: sq, mods: { ...r.mods } });
			}
		}
	}
	// (a ruleset where being stuck is a stalemate (pat): a side with no move and no drop has nothing, waits or not; or it passes)
	if (R.stalemate === 'pat' && !out.length) return R.pass && R.pass.includes(side) ? [{ k: 'pass' }] : [];
	if (R.turn.acts.includes('wait') && (!R.turn.waitSides || R.turn.waitSides.includes(side)) && (R.turn.waits === undefined || s.waits[side] < R.turn.waits + (s.vars[side].waits || 0))) out.push({ k: 'wait' });
	if (R.turn.acts.includes('use')) (s.coins[side] || []).forEach((coin, slot) => {   // a coin on a piece it may be used on; then the turn passes
		const C = COINS[coin];
		for (const p of Object.values(s.pieces)) if (C.target(p, side)) out.push({ k: 'use', slot, coin, target: p.sq });
	});
	return out;
}

// ---------------------------------------------------------------- acting
/** The next state after an action (checked against the legal list). */
export function act(s, a) {
	const legal = actions(s);
	const key = actKey(a);
	if (!legal.some((m) => actKey(m) === key)) throw new Error('illegal action: ' + key);
	const n = doAct(copyState(s), a);
	n.log = s.log.concat([a]);
	return n;
}
export const actKey = (a) => (a.k === 'move' ? `m${a.id}:${a.from}-${a.to}${a.capSq !== undefined ? 'x' + a.capSq : ''}${a.promo ? '=' + a.promo : ''}${a.castle ? 'c' : ''}` : a.k === 'drop' ? `d${resKey(a.mods ? a : a.type)}@${a.to}` : a.k === 'use' ? `u${a.slot}${a.coin}@${a.target}` : a.k === 'pass' ? 'p' : 'w');
const onBoard = (s, side) => { let n = 0; for (const id in s.pieces) if (s.pieces[id].side === side) n++; return n; };

/** One action applied to a copy, for the AI's search: everything happens (items, squares, the turn passing, the ways a
 *  match ends) except the check for a side left with no action, which the search sees for itself. */
export function searchAct(s, a) { return doAct(copyState(s), a, 'search'); }
/** Applies an action to s (in place). mode 'probe': only the board (legality tests: no hooks, the turn does not pass);
 *  'fast': the board and the turn passing, no hooks or judging (perft); 'search': all but judging a side with no action
 *  (the AI); otherwise the whole thing. */
function doAct(s, a, mode) {
	const probe = mode === 'probe' || mode === 'fast';
	s.events = [];
	const side = s.side;
	if (a.k === 'move') {
		const p = s.pieces[a.id];
		if (a.cap) capturePiece(s, p, s.pieces[a.cap], probe);
		if (!a.stay && s.pieces[a.id]) {
			s.board[a.from] = 0; s.board[a.to] = a.id; p.sq = a.to; p.moved = 1;
			if (a.castle) { const r = s.pieces[a.castle.id]; s.board[a.castle.from] = 0; s.board[a.castle.to] = r.id; r.sq = a.castle.to; r.moved = 1; }
			if (a.promo) { s.events.push({ k: 'promote', id: p.id, from: p.type, to: a.promo }); p.type = a.promo; p.mods.promoted = 1; if (!probe) fire(s, 'promote', { side, piece: p }); }
		} else if (p) p.moved = 1;
		if (!probe && s.pieces[a.id]) fire(s, 'moved', { side, piece: s.pieces[a.id], from: a.from, to: a.stay ? a.from : a.to });
		s.ep = a.double !== undefined ? { sq: a.double, victim: a.id } : null;
		if (!probe && !a.stay && s.pieces[a.id] && s.terrain[a.to]) terrainEnter(s, a.to, s.pieces[a.id]);
	} else if (a.k === 'drop') {
		const key = resKey(a.mods ? a : a.type), i = s.reserve[side].findIndex((r) => resKey(r) === key);
		s.reserve[side].splice(i, 1);
		const p = place(s, a.type, side, a.to, 1, a.mods);
		s.ep = null;
		s.events.push({ k: 'drop', id: p.id, type: a.type, sq: a.to });
		if (!probe) fire(s, 'land', { side, piece: p });
		if (!probe && s.terrain[a.to] && s.pieces[p.id]) terrainEnter(s, a.to, p);
	} else if (a.k === 'wait') {
		s.waits[side]++; s.ep = null;
		// (a wait wears down the other side's STASIS: it lasts that many of your waits)
		for (const id in s.pieces) { const q = s.pieces[id]; if (q.side !== side && q.mods.stasis && --q.mods.stasis <= 0) delete q.mods.stasis; }
		if (!probe) fire(s, 'wait', { side });
	} else if (a.k === 'pass') { s.ep = null; s.events.push({ k: 'pass', side }); }
	else if (a.k === 'use') {   // a coin: its effect, then the turn passes
		const coin = s.coins[side][a.slot], target = s.pieces[s.board[a.target]];
		s.coins[side].splice(a.slot, 1);
		s.events.push({ k: 'coin', coin, sq: a.target });
		applyEffects(s, COINS[coin].use({ state: s, side, piece: target }), 0);
		s.ep = null; s.slots = 1;
	}
	if (mode === 'probe') return s;
	if (mode === 'fast') { s.ply++; s.side = other(s.side); if (s.side === 0) s.turn++; return s; }
	s.ply++;
	if (--s.slots <= 0) endTurn(s);
	judge(s, mode === 'search');
	return s;
}
function capturePiece(s, by, victim, probe) {
	removePiece(s, victim.id);
	s.taken[by.side].push(victim.type);
	if (probe) return;
	s.capt = 1;
	if (victim.status.blessed && s.reserve[victim.side].length < s.stockMax[victim.side]) { const mods = { ...victim.mods }; delete mods.golden; s.reserve[victim.side].push(Object.keys(mods).length ? { type: victim.type, mods } : victim.type); s.events.push({ k: 'blessed', id: victim.id, type: victim.type }); }   // (a BLESSED piece taken comes back to its reserve, as it was, but not golden)
	s.events.push({ k: 'capture', by: by.id, victim: victim.id, type: victim.type });
	const rec = { ...victim, value: PIECES[victim.type].value }, wasUnstable = !!(by.mods && by.mods.unstable);   // (made unstable BY this capture: it risks breaking from the next one)
	fire(s, 'capture', { side: by.side, by, victim: rec });
	fire(s, 'lost', { side: victim.side, by, victim: rec });
	// what the pieces carry: a vampire becomes what it takes; an unstable taker may break (1 in 3); a rainbow piece, taken,
	// leaves a lesser piece behind on its side's back rows
	if (PIECES[by.type].becomesVictim && s.pieces[by.id] && !PIECES[victim.type].royal) { by.type = victim.type; s.events.push({ k: 'become', id: by.id, type: victim.type }); }
	if (wasUnstable && s.pieces[by.id] && roll(s, 3) === 0) { removePiece(s, by.id); s.events.push({ k: 'unstable', id: by.id, type: by.type }); }
	if (victim.mods && victim.mods.rainbow) {
		const lesser = Object.keys(PIECES).filter((t) => PIECES[t].value >= 1 && PIECES[t].value * 2 < PIECES[victim.type].value && !PIECES[t].royal && !PIECES[t].special);
		const home = [...Array(s.w * s.h).keys()].filter((q) => { const y = (q - (q % s.w)) / s.w, row = victim.side === 0 ? y : s.h - 1 - y; return row <= 1 && !s.board[q] && !blocked(s, q); });
		if (lesser.length && home.length) { const p = place(s, lesser[roll(s, lesser.length)], victim.side, home[roll(s, home.length)], 1); s.events.push({ k: 'rainbow', id: p.id, type: p.type }); }
	}
}
/** The squares of a side's rows (counted from its own back row: 0 = its first rank). */
const rowSquares = (s, side, rows) => [...Array(s.w * s.h).keys()].filter((q) => { const y = (q - (q % s.w)) / s.w; return rows.includes(side === 0 ? y : s.h - 1 - y); });
/** A number 0 .. n-1 from the match's own stream. */
function roll(s, n) { const r = new Rng(0); r.state = s.rng; const v = r.int(n); s.rng = r.state; return v; }
function terrainEnter(s, sq, piece) {
	const T = TERRAIN[s.terrain[sq].k];
	fire(s, 'step', { side: piece.side, piece, sq, terrain: s.terrain[sq].k });
	if (T.onEnter && s.pieces[piece.id]) applyEffects(s, T.onEnter({ state: s, sq, piece, side: piece.side }), 0);
}
/** The turn passes; then any turns the next side must skip, pass too. */
function endTurn(s) {
	passTurn(s);
	for (let guard = 0; s.skip[s.side] > 0 && guard < 8; guard++) { s.skip[s.side]--; s.events.push({ k: 'skipped', side: s.side }); passTurn(s); }
}
function passTurn(s) {
	const side = s.side;
	fire(s, 'turnEnd', { side });
	// statuses count down at the end of their piece's own turns (one put on during that very turn waits for the next)
	for (const p of Object.values(s.pieces)) if (p.side === side) for (const k of Object.keys(p.status)) { if (p.fresh && p.fresh[k]) { delete p.fresh[k]; continue; } if (--p.status[k] <= 0) delete p.status[k]; }
	s.checks[side] = inCheck(s, other(side)) ? s.checks[side] + 1 : 0;
	const lg = s.rules.goals.find((g) => g.k === 'leadHeld');
	if (lg) s.lead[side] = score(s, side) >= lg.n ? s.lead[side] + 1 : 0;   // (turns running with a lead of n or more)
	if (s.rules.crumble && side === 1) crumble(s);
	s.side = other(side);
	if (s.side === 0) s.turn++;
	s.slots = s.rules.turn.slots;
	fire(s, 'turnStart', { side: s.side });
}
/** CRUMBLE (the end of each full turn): a turn with no capture fills the meter, a capture empties it (and the warning goes).
 *  Full (rules.crumble.at), the squares warned a turn ago fall, taking what stands on them, and the next ones are warned. */
function crumble(s) {
	const C = s.rules.crumble;
	if (s.capt) { s.calm = 0; s.warn = []; s.capt = 0; return; }
	s.calm++;
	if (s.calm < C.at) return;
	for (const sq of s.warn) dropSquare(s, sq);
	const open = [];
	for (let sq = 0; sq < s.w * s.h; sq++) if (!s.holes[sq]) open.push(sq);
	s.warn = [];
	for (let i = 0; i < C.fall && open.length; i++) s.warn.push(open.splice(roll(s, open.length), 1)[0]);
}
/** A square falls away for the rest of the match (a hole), and the piece on it is lost. */
function dropSquare(s, sq) {
	if (s.holes[sq]) return;
	const id = s.board[sq];
	if (id) { const p = removePiece(s, id); s.events.push({ k: 'fell', id: p.id, type: p.type, side: p.side, sq }); fire(s, 'fell', { side: p.side, piece: p }); fire(s, 'fell', { side: other(p.side), piece: p }); }
	s.holes[sq] = 1;
	delete s.terrain[sq];
	s.events.push({ k: 'hole', sq });
}

// ---------------------------------------------------------------- items and effects
/** Asks every item of `ctx.side` (in slot order) at this context; applies what they return. */
function fire(s, context, ctx, depth = 0, only = null) {
	const list = s.items[ctx.side] || [];
	list.forEach((slot, i) => {
		if (only && slot.k !== only) return;
		const def = ITEMS[slot.k];
		if (!def || !def[context] || slot.vars.broken) return;   // (broken: it destroyed itself this match; the run takes it away)
		const effects = def[context]({ ...ctx, state: s, slot: i, vars: slot.vars }) || [];
		applyEffects(s, effects, depth, context, ctx);
	});
}
/** The only place an item or a square changes the match. */
function applyEffects(s, effects, depth, context, ctx) {
	for (const e of effects) {
		if (e.k === 'slots') s.slots += e.n;
		else if (e.k === 'remove') { const p = removePiece(s, e.id); if (p) s.events.push({ k: 'destroyed', id: p.id, type: p.type }); }
		else if (e.k === 'var') s.vars[e.side][e.key] = (s.vars[e.side][e.key] || 0) + e.add;
		else if (e.k === 'clear') delete s.terrain[e.sq];
		else if (e.k === 'status') { const p = s.pieces[e.id]; if (p) { p.status[e.s] = Math.max(p.status[e.s] || 0, e.turns); if (p.side === s.side) (p.fresh = p.fresh || {})[e.s] = 1; } }
		else if (e.k === 'spawn') { if (!s.board[e.sq] && !blocked(s, e.sq)) place(s, e.type, e.side, e.sq, 1, e.mods); }
		else if (e.k === 'spawnNear') {   // a piece on a free square next to sq (orthogonally), picked from the match's stream; under the side's cap
			if (onBoard(s, e.side) >= s.cap[e.side]) continue;
			const x0 = e.sq % s.w, y0 = (e.sq - x0) / s.w, near = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy]) => [x0 + dx, y0 + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < s.w && y < s.h).map(([x, y]) => y * s.w + x).filter((q) => !s.board[q] && !blocked(s, q));
			if (near.length) place(s, e.type, e.side, near[roll(s, near.length)], 1, e.mods);
		}
		else if (e.k === 'transform') { const p = s.pieces[e.id]; if (p) p.type = e.type; }
		else if (e.k === 'itemVar') { const slot = s.items[e.side][e.slot]; if ('set' in e) slot.vars[e.key] = e.set; else slot.vars[e.key] = (slot.vars[e.key] || 0) + e.add; }
		else if (e.k === 'retrigger') { if (depth < MAX_RETRIGGER && context) fire(s, context, ctx, depth + 1, e.item); }
		else if (e.k === 'random') applyEffects(s, e.then(roll(s, e.n)), depth, context, ctx);
		else if (e.k === 'mod') { const p = s.pieces[e.id]; if (p) { if (e.on === false) delete p.mods[e.mod]; else p.mods[e.mod] = 1; } }
		else if (e.k === 'recruit') (s.vars[e.side].recruits = s.vars[e.side].recruits || []).push(e.type);   // (the run adds it to the army after the match)
		else if (e.k === 'skip') s.skip[e.side] += e.n || 1;   // that side's next turn(s) pass without it acting
		else if (e.k === 'stock') { if (s.reserve[e.side].length < s.stockMax[e.side]) { s.reserve[e.side].push(e.mods ? { type: e.type, mods: { ...e.mods } } : e.type); s.events.push({ k: 'stock', side: e.side, type: e.type }); } }   // a piece into a side's reserve, if it has room
		else if (e.k === 'unstock') { const r = s.reserve[e.side]; if (r.length) { const t = r.splice(roll(s, r.length), 1)[0]; s.events.push({ k: 'unstock', side: e.side, type: resType(t) }); } }   // a random piece of a side's reserve is destroyed
		else if (e.k === 'unstockType') { const r = s.reserve[e.side], i = r.findIndex((x) => resType(x) === e.type); if (i >= 0) r.splice(i, 1); }   // one piece of that type out of a side's reserve
		else if (e.k === 'hole') dropSquare(s, e.sq);   // a square falls (a hole), and its piece with it
		else if (e.k === 'holeRandom') { const open = []; for (let q = 0; q < s.w * s.h; q++) if (!s.holes[q]) open.push(q); if (open.length) dropSquare(s, open[roll(s, open.length)]); }
		else if (e.k === 'terrain') { if (e.t) s.terrain[e.sq] = { ...e.t }; else delete s.terrain[e.sq]; }
		// the same, on pieces or squares picked from the match's own stream (an item at match start, a boss's curse)
		else if (e.k === 'modRandom' || e.k === 'transformRandom') {
			const pool = Object.values(s.pieces).filter((p) => p.side === e.side && !PIECES[p.type].royal && (!e.from || p.type === e.from) && (e.k !== 'modRandom' || !p.mods[e.mod]) && (!e.not || !p.mods[e.not]));   // (not: spare pieces carrying that)
			for (let i = 0; i < (e.n || 1) && pool.length; i++) { const p = pool.splice(roll(s, pool.length), 1)[0]; if (e.k === 'modRandom') p.mods[e.mod] = e.v || 1; else { p.type = e.to; if (e.mod) p.mods[e.mod] = 1; } }
		} else if (e.k === 'spawnRandom' || e.k === 'terrainRandom') {
			const free = rowSquares(s, e.side, e.rows).filter((q) => !s.board[q] && !blocked(s, q) && !s.terrain[q]);
			if (free.length) { const q = free[roll(s, free.length)]; if (e.k === 'spawnRandom') place(s, e.type, e.side, q, 1); else s.terrain[q] = { ...e.t }; }
		} else if (e.k === 'shuffle') {   // a side's pieces (not its royals) swap squares among themselves
			const ps = Object.values(s.pieces).filter((p) => p.side === e.side && !PIECES[p.type].royal), sqs = ps.map((p) => p.sq);
			for (let i = sqs.length - 1; i > 0; i--) { const j = roll(s, i + 1); [sqs[i], sqs[j]] = [sqs[j], sqs[i]]; }
			ps.forEach((p, i) => { p.sq = sqs[i]; s.board[sqs[i]] = p.id; });
		} else if (e.k === 'freezeAround') {
			const x0 = e.sq % s.w, y0 = (e.sq - x0) / s.w;
			for (const p of Object.values(s.pieces)) { const x = p.sq % s.w, y = (p.sq - x) / s.w; if (p.side === e.side && !PIECES[p.type].royal && Math.max(Math.abs(x - x0), Math.abs(y - y0)) === 1) p.status.frozen = Math.max(p.status.frozen || 0, e.turns); }
		}   // (a chance: from the match's own stream)
		else throw new Error('unknown effect: ' + e.k);
	}
}

// ---------------------------------------------------------------- the end of a match
/** Checks the ruleset's goals; sets s.result = { winner (0 | 1 | -1 for a draw), why }. */
function judge(s, lite) {
	if (s.result) return;
	const R = s.rules, goal = (k) => R.goals.find((g) => g.k === k), may = (g, side) => !g.side || g.side === 'both' || g.side === side;
	const end = (winner, why) => { s.result = { winner, why }; };
	for (const side of [0, 1]) {
		const mine = Object.values(s.pieces).filter((p) => p.side === side), foe = other(side);
		let g = goal('royalCaptured');
		if (g && s.royals0[side] && !royalsOf(s, side).length && may(g, foe)) return end(foe, 'royal captured');
		g = goal('captureAll');
		if (g && !mine.length && (!s.reserve[side].length || s.locked[side] || !R.drops) && may(g, foe)) return end(foe, 'all captured');
		g = goal('wipeNonRoyal');
		if (g && !mine.some((p) => !PIECES[p.type].royal) && may(g, foe)) return end(foe, 'all but the king taken');
		g = goal('checksInRow');
		if (g && s.checks[side] >= g.n && may(g, side)) return end(side, g.n + ' checks in a row');
		g = goal('leadHeld');
		if (g && s.lead[side] >= g.turns && may(g, side)) return end(side, 'a lead of ' + g.n + ' held');
	}
	const g = goal('turnLimit');
	if (g && s.turn > g.n) return end(other(g.side), 'out of turns');
	if (lite) return;
	// the side to act with nothing to do: checkmate, or stalemate
	if (!actions(s).length) {
		const side = s.side;
		if (R.check && inCheck(s, side) && goal('checkmate')) return end(other(side), 'checkmate');
		return end(R.stalemate === 'lose' ? other(side) : R.stalemate === 'win' ? side : -1, 'stalemate');
	}
}

// ---------------------------------------------------------------- replays
/** The state after a record: { rules, setup, seed, items?, reserve?, terrain?, holes?, vars?, log }. */
export function replay(rec) {
	let s = newMatch(rec);
	for (const a of rec.log) s = act(s, a);
	return s;
}

// ---------------------------------------------------------------- standard chess from FEN (tests)
const FEN_TYPE = { p: 'P', n: 'N', b: 'B', r: 'R', q: 'Q', k: 'K' };
export function fromFEN(fen, rules = 'standard') {
	const [board, turn, castling = '-', ep = '-'] = fen.trim().split(/\s+/);
	const setup = [], rows = board.split('/');
	rows.forEach((row, i) => {
		let x = 0;
		const y = 7 - i;
		for (const c of row) {
			if (c >= '1' && c <= '8') { x += Number(c); continue; }
			const side = c === c.toUpperCase() ? 0 : 1, type = FEN_TYPE[c.toLowerCase()];
			const home = (type === 'P' && y === (side === 0 ? 1 : 6)) || (type === 'K' && x === 4 && y === (side === 0 ? 0 : 7)) || (type === 'R' && (x === 0 || x === 7) && y === (side === 0 ? 0 : 7));
			let moved = home ? 0 : 1;
			if (type === 'R' && home) moved = castling.includes(side === 0 ? (x === 7 ? 'K' : 'Q') : (x === 7 ? 'k' : 'q')) ? 0 : 1;
			if (type === 'K' && home) moved = (side === 0 ? /[KQ]/ : /[kq]/).test(castling) ? 0 : 1;
			setup.push({ type, side, x, y, moved });
			x++;
		}
	});
	const s = newMatch({ rules, setup, seed: 1 });
	s.side = turn === 'b' ? 1 : 0;
	s.result = null;
	if (ep !== '-') {
		const x = ep.charCodeAt(0) - 97, y = Number(ep[1]) - 1, vy = y === 2 ? 3 : 4, victim = s.board[vy * 8 + x];
		if (victim) s.ep = { sq: y * 8 + x, victim };
	}
	return s;
}
/** Leaf count of the legal-action tree to `depth` (perft). */
export function perft(s, depth) {
	const list = actions(s);
	if (depth <= 1) return list.length;
	let n = 0;
	for (const a of list) n += perft(doAct(copyState(s), a, 'fast'), depth - 1);
	return n;
}
