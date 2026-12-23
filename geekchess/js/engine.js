// geekchess/js/engine.js — Geek Chess's match engine (Plans/GEEK_CHESS_PLAN.md section 3). Pure and deterministic: a match
// is plain JSON (structuredClone-able), every random number comes from its own seeded stream, and an action log replays it.
// The engine knows no game by name: pieces, special squares, items and rulesets are content (content/*.js).
//
//   newMatch({ rules, setup, seed, items?, reserve?, terrain?, holes?, cap?, locked?, stockMax? })  -> state
//   actions(state)            the side to act's legal actions: { k: 'move', id, from, to, cap?, capSq?, stay?, promo?, castle?, ep?, double? }
//                             { k: 'drop', type, to, mods? }  { k: 'wait' }  { k: 'pass' } (a side that can do nothing, where the
//                             ruleset lets it pass)
// A RESERVE (Stock) entry is a type, or { type, mods } (a piece that keeps what it carries: a phantom copy, a blessed return).
// BOOSTS (content/boosts.js): newMatch's boosts = [{ type: [boost keys] }, {}] give every piece of that type on that side more
// moves (a move made through one is tagged a.boost: it may cost energy, vars[side].energy) and more.
// A BONUS move: an item's effect { k: 'bonus', cost, only } offers the side one more move this turn (s.offer): its actions are
// then the moves that fit `only`, each costing `cost` energy, and { k: 'decline' }.
// DECKS (a ruleset with rules.buy, the Usurper-like): newMatch's decks = [{ cards: [{ type, cost, res }], start, income, cap }, ...]
// give a side a deck, a hand of 3 drawn each turn, and POWER (vars[side].power). Its turn is a BUY phase ({ k: 'deploy', h, to }:
// a hand card onto an empty square next to its Ruler, for its cost; or { k: 'skip' }), then a MOVE phase (one piece; not one
// placed this turn). The hand is discarded after the buy phase; a card's Reserves run down as it is played.
// RULER TILES (newMatch's rulerTiles = [{ move, place, ranged, attack }, ...]): extra [dx, dy] tiles for a side's royal pieces.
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
import { BOOSTS } from './content/boosts.js';
import { POTIONS } from './content/potions.js';
import { API } from './content/api.js';
const COIN = (k) => COINS[k] || POTIONS[k];   // (a use action's consumable: a Passant-like coin or a Rookery-like potion)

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
		skip: s.skip.slice(), cap: s.cap.slice(), locked: s.locked.slice(), stockMax: s.stockMax.slice(), warn: s.warn.slice(), offer: s.offer ? { ...s.offer } : null, offerNext: null, spawns: s.spawns.map((x) => ({ ...x })),
		decks: s.decks.map((d) => (d ? { cards: d.cards.map((c) => ({ ...c })), draw: d.draw.slice(), discard: d.discard.slice(), hand: d.hand.slice(), start: d.start, income: d.income, cap: d.cap, buys: d.buys, left: d.left, first: d.first } : null)), banned: s.banned.slice(), marks: s.marks.map((x) => ({ ...x })) };   // (boosts: shared, nothing changes them in a match)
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
export function newMatch({ rules, setup, seed = 1, items = [[], []], reserve = [[], []], terrain = {}, holes = [], vars = [{}, {}], coins = [[], []], cap = [99, 99], locked = [0, 0], stockMax = [99, 99], boosts = [{}, {}], decks = [null, null], rulerTiles = [{}, {}], first = 0 }) {   // (first: the side that moves first)
	const R = typeof rules === 'string' ? { ...RULESETS[rules], id: rules } : rules;
	const n = R.w * R.h;
	const s = {
		rev: RULES_REV, rules: R, w: R.w, h: R.h, board: new Array(n).fill(0), holes: new Array(n).fill(0), pieces: {}, nextId: 1,
		side: 0, turn: 1, ply: 0, slots: R.turn.slots, ep: null, reserve: clone(reserve), terrain: {}, items: items.map((list) => list.map((k) => ({ k, vars: {} }))),
		vars: clone(vars), coins: clone(coins), checks: [0, 0], lead: [0, 0], waits: [0, 0], royals0: [0, 0], taken: [[], []], rng: new Rng(seed >>> 0).state, result: null, log: [], events: [],
		// cap: most pieces a side may have on the board (drops); locked: its reserve can not be used; stockMax: most in reserve;
		// skip: its turns still to be skipped; calm, warn, capt: Crumble (turns without a capture; the squares about to fall)
		skip: [0, 0], cap: cap.slice(), locked: locked.slice(), stockMax: stockMax.slice(), calm: 0, warn: [], capt: 0,
		boosts: boosts.map((b) => ({ ...b })), offer: null, offerNext: null, spawns: [],   // (spawns: pieces about to appear: { sq, type, side, at })
		decks: decks.map((d) => (d ? { cards: d.cards.map((c) => ({ ...c })), draw: [], discard: d.cards.map((_, i) => i), hand: [], start: d.start ?? 2, income: d.income ?? 1, cap: d.cap ?? 99, buys: d.buys ?? 1 } : null)),
		rulerTiles: rulerTiles.map((t) => ({ ...t })), phase: 'move', half: 0, banned: [], marks: [], otc: -1, ring: 0,   // (phase: buy | move; half: side-turns so far; overtime's count and ring)   // (offer: a bonus move open now; offerNext: one an effect has just offered)
	};
	for (const sq of holes) s.holes[sq] = 1;
	for (const [sq, t] of Object.entries(terrain)) s.terrain[sq] = { ...t };
	for (const p of setup) place(s, p.type, p.side, p.y * R.w + p.x, p.moved ? 1 : 0, p.mods);
	for (const side of [0, 1]) s.royals0[side] = royalsOf(s, side).length;
	for (const side of [0, 1]) if (s.decks[side]) { s.vars[side].power = s.decks[side].start; shuffleDeck(s, side); }
	for (const side of [0, 1]) fire(s, 'matchStart', { side });
	s.side = first ? 1 : 0;
	fire(s, 'turnStart', { side: s.side });
	if (s.rules.buy) beginBuy(s);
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
	if (q.status.shield || q.mods.stasis || q.mods.cloaked || q.mods.untouchable) return false;   // (untouchable: a boss's hound)   // (cloaked: it looks like a duck to the other side)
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
	// (a boosted move: tagged with its boost; one the piece could make anyway is left to the plain move)
	let tag = null, jump1 = false;
	const seen = new Set(), energy = s.vars[p.side].energy || 0;
	const add = (m) => { const key = m.to + ':' + m.capSq + ':' + (m.promo || ''); if (tag) { if (seen.has(key)) return; m.boost = tag; } else seen.add(key); out.push(m); };
	const push = (m) => {
		if (def.promotes && R.promotion && !m.stay && (m.to - (m.to % s.w)) / s.w === promoRow) { for (const t of (p.side === 1 && R.promotion.enemy) || R.promotion.to) add({ ...m, promo: t }); }   // (enemy: what the opponent's pawns always become)
		else add(m);
	};
	const harms = (q) => !(p.mods.cloaked && (q.id === -1 || PIECES[q.type].royal));   // (a cloaked piece can not harm a King: no capture of one, no check)
	const capture = (q, sq, at) => (def.shoots || (at && at.ranged) ? { k: 'move', id: p.id, from: p.sq, to: p.sq, cap: q.id, capSq: sq, stay: 1 } : { k: 'move', id: p.id, from: p.sq, to: sq, cap: q.id, capSq: sq });
	const sets = [[atomsOf(p.type), null, false]];
	if (!opt.plain) for (const bk of (s.boosts[p.side] && s.boosts[p.side][p.type]) || []) {
		const B = BOOSTS[bk];
		if (!B || energy < boostCost(s, bk)) continue;
		if (B.betza) sets.push([boostAtoms(bk), bk, false]);
		if (B.jump1) sets.push([atomsOf(p.type).filter((a) => a.range !== 1 && !a.hop && !a.grass), bk, true]);
	}
	for (const [atoms, t, j1] of sets) { tag = t; jump1 = j1;
	for (const a of atoms) {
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
				if (jump1 && n === 1 && occ) continue;   // (it jumps a piece right next to it, and only such a piece)
				const at = (id) => (id === -1 ? { ...FOE, side: 1 - p.side } : s.pieces[id]);
				if (a.hop || a.grass) {
					if (!screened) { if (occ) screened = true; if (a.grass && occ) continue; if (!a.range || n < a.range) continue; break; }
					// past the screen: a grasshopper lands on the very next square; a hopper slides on
					if (!occ) { if (a.move) push({ k: 'move', id: p.id, from: p.sq, to: sq }); if (a.grass) break; }
					else { const q = at(occ); if (q.side !== p.side && a.capture && takeable(s, q) && harms(q)) push(capture(q, sq, a)); break; }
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
					if (q.side !== p.side && a.capture && takeable(s, q) && harms(q)) push(capture(q, sq, a));
					break;
				}
				if (a.range && n >= a.range) break;
				}
				}
				}
				}
				tag = null; jump1 = false;
				if (def.castles && R.castling && !p.moved && !opt.bare) castles(s, p, out);
				// a Ruler's extra tiles: move (jumps to empty squares, never capturing), ranged (takes without moving), attack (jump captures)
				const RT = def.royal && s.rulerTiles && s.rulerTiles[p.side];
				if (RT && !opt.plain) {
					const at = (dx, dy) => { const x = x0 + dx, y = y0 + dy * fwd; return x >= 0 && y >= 0 && x < s.w && y < s.h ? y * s.w + x : -1; };
					const foe = (q) => { const id = q === opt.target ? -1 : s.board[q]; if (!id) return null; const o = id === -1 ? { ...FOE, side: 1 - p.side } : s.pieces[id]; return o.side !== p.side && takeable(s, o) ? o : null; };
					if (!opt.bare) for (const [dx, dy] of RT.move || []) { const q = at(dx, dy); if (q >= 0 && !s.board[q] && !blocked(s, q)) push({ k: 'move', id: p.id, from: p.sq, to: q }); }
					for (const [dx, dy] of RT.ranged || []) { const q = at(dx, dy); const o = q >= 0 && foe(q); if (o) push({ k: 'move', id: p.id, from: p.sq, to: p.sq, cap: o.id, capSq: q, stay: 1 }); }
					for (const [dx, dy] of RT.attack || []) { const q = at(dx, dy); const o = q >= 0 && !blocked(s, q) && foe(q); if (o) push({ k: 'move', id: p.id, from: p.sq, to: q, cap: o.id, capSq: q }); }
				}
				if (opt.bare || opt.plain) return;
				// the moves no Betza string says: a teleport (to any empty square), a shapeshifter's (as each piece next to it moves)
				const tele = (t) => { tag = t; for (let q = 0; q < s.w * s.h; q++) if (!s.board[q] && !blocked(s, q)) push({ k: 'move', id: p.id, from: p.sq, to: q }); tag = null; };
				if (p.status.teleport) tele('teleport');
				for (const bk of (s.boosts[p.side] && s.boosts[p.side][p.type]) || []) {
				const B = BOOSTS[bk];
				if (!B || energy < boostCost(s, bk)) continue;
				if (B.teleport) tele(bk);
				if (B.shapeshift) for (const q of neighbours(s, p.sq)) {
				const o = s.pieces[s.board[q]];
				if (!o || o.type === p.type || PIECES[o.type].royal) continue;
				const list = [];
				pieceMoves(s, { ...p, type: o.type }, list, { plain: 1 });
				tag = bk; for (const m of list) if (!m.promo && !m.castle) add({ ...m, id: p.id }); tag = null;
				}
				}
				// pylon: a side whose pawns carry it lets its other pieces teleport next to its pawns
				if (p.type !== 'P' && energy >= boostCost(s, 'pylon') && ((s.boosts[p.side] && s.boosts[p.side].P) || []).some((bk) => BOOSTS[bk] && BOOSTS[bk].pylon)) {
				tag = 'pylon';
				const pawns = Object.values(s.pieces).filter((q) => q.side === p.side && q.type === 'P');
				const spots = new Set(); for (const q of pawns) for (const n of neighbours(s, q.sq)) if (!s.board[n] && !blocked(s, n)) spots.add(n);
				for (const q of spots) push({ k: 'move', id: p.id, from: p.sq, to: q });
				tag = null;
				}
				}
				/** The 8 squares round sq (on the board). */
				function neighbours(s, sq) { const x0 = sq % s.w, y0 = (sq - x0) / s.w, out = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const x = x0 + dx, y = y0 + dy; if (x >= 0 && y >= 0 && x < s.w && y < s.h) out.push(y * s.w + x); } return out; }
				/** What a move made through this boost tag costs (its own price, else the ruleset's price for any boosted move). */
				export const boostCost = (s, tag) => (tag === 'teleport' ? 0 : (BOOSTS[tag] && BOOSTS[tag].cost) || s.rules.boostCost || 0);
				const boostCache = new Map();
				const boostAtoms = (bk) => { let a = boostCache.get(bk); if (!a) { a = compile(BOOSTS[bk].betza); boostCache.set(bk, a); } return a; };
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
	if (R.buy && s.decks[side] && s.phase === 'buy') return buyActions(s, side);   // (the buy phase: a deploy, or skip)
	if (s.offer) {   // a bonus move open: the moves that fit it, or decline
		for (const p of Object.values(s.pieces)) if (p.side === side) pieceMoves(s, p, out);
		return [...out.filter((m) => fitsOffer(s, s.offer, m)), { k: 'decline' }];
	}
	if (R.turn.acts.includes('move')) for (const p of Object.values(s.pieces)) if (p.side === side && movable(s, p) && p.placedAt !== s.half) pieceMoves(s, p, out);   // (placedAt: a unit deployed this turn waits)
	if (R.buy && !out.length) return [{ k: 'pass' }];   // (a side that can not move passes: there is no stalemate here)
	if (side === 0 && R.boss) narrowForBoss(s, out);
	if (!out.length && s.slots0 && s.slots < s.slots0 && R.turn.acts.includes('move')) return [{ k: 'pass', end: 1 }];   // (a turn of several moves with nothing left to move: it ends)
	if (R.turn.acts.includes('drop') && R.drops && !s.locked[side] && onBoard(s, side) < s.cap[side] && (s.vars[side].energy || 0) >= (R.drops.energy || 0)) {   // (energy: what a drop costs)
		const seen = new Set();
		for (const r of s.reserve[side]) {
			const key = resKey(r), type = resType(r);
			if (seen.has(key)) continue;
			seen.add(key);
			for (let sq = 0; sq < s.w * s.h; sq++) {
				const y = (sq - (sq % s.w)) / s.w, row = side === 0 ? y : s.h - 1 - y;
				if (s.board[sq] || blocked(s, sq) || !R.drops.rows.includes(row)) continue;
				if (PIECES[type].promotes && (row === s.h - 1 || (R.drops.noPawn || []).includes(row))) continue;   // (noPawn: more rows a pawn may not be dropped on)
				if (R.noMove && (R.noMove[side] || []).includes(type)) continue;
				out.push(typeof r === 'string' ? { k: 'drop', type, to: sq } : { k: 'drop', type, to: sq, mods: { ...r.mods } });
			}
		}
	}
	// (a ruleset where being stuck is a stalemate (pat): a side with no move and no drop has nothing, waits or not; or it passes)
	if (R.stalemate === 'pat' && !out.length) return R.pass && R.pass.includes(side) ? [{ k: 'pass' }] : [];
	if (R.turn.acts.includes('wait') && (!R.turn.waitSides || R.turn.waitSides.includes(side)) && (R.turn.waits === undefined || s.waits[side] < R.turn.waits + (s.vars[side].waits || 0))) out.push({ k: 'wait' });
	if (R.turn.acts.includes('use')) (s.coins[side] || []).forEach((coin, slot) => {   // a coin or potion: on a piece it may be used on, on an empty square, or on nothing
		const C = COIN(coin);
		if (!C || (s.vars[side].energy || 0) < (C.energy || 0)) return;
		if (C.untargeted) out.push({ k: 'use', slot, coin, target: -1 });
		else if (C.empty) { for (let q = 0; q < s.w * s.h; q++) if (!s.board[q] && !blocked(s, q)) out.push({ k: 'use', slot, coin, target: q }); }
		else for (const p of Object.values(s.pieces)) if (C.target(p, side)) out.push({ k: 'use', slot, coin, target: p.sq });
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
export const actKey = (a) => (a.k === 'move' ? `m${a.id}:${a.from}-${a.to}${a.capSq !== undefined ? 'x' + a.capSq : ''}${a.promo ? '=' + a.promo : ''}${a.castle ? 'c' : ''}` : a.k === 'drop' ? `d${resKey(a.mods ? a : a.type)}@${a.to}` : a.k === 'use' ? `u${a.slot}${a.coin}@${a.target}` : a.k === 'pass' ? 'p' : a.k === 'decline' ? 'x' : a.k === 'deploy' ? `b${a.h}@${a.to}` : a.k === 'skip' ? 'k' : 'w');
const onBoard = (s, side) => { let n = 0; for (const id in s.pieces) if (s.pieces[id].side === side) n++; return n; };
/** Does a move fit a bonus offer's `only`: { id (that piece), not (not that piece), cap (a capture), boosted, types, nonPawn, near (next to that square), nonKing }? */
function fitsOffer(s, o, m) {
	if (m.k !== 'move') return false;
	const p = s.pieces[m.id], f = o.only || {};
	if (!p || (s.vars[p.side].energy || 0) < o.cost + (m.boost ? boostCost(s, m.boost) : 0)) return false;
	if (m.cap && s.pieces[m.cap] && PIECES[s.pieces[m.cap].type].royal) return false;   // (a bonus move never takes a King)
	if (f.id !== undefined && m.id !== f.id) return false;
	if (f.not !== undefined && m.id === f.not) return false;
	if (f.cap && !m.cap) return false;
	if (f.boosted && !m.boost) return false;
	if (f.types && !f.types.includes(p.type)) return false;
	if (f.nonPawn && p.type === 'P') return false;
	if (f.nonKing && PIECES[p.type].royal) return false;
	if (f.near !== undefined && !neighbours(s, f.near).includes(m.from)) return false;
	return true;
}

/** One action applied to a copy, for the AI's search: everything happens (items, squares, the turn passing, the ways a
 *  match ends) except the check for a side left with no action, which the search sees for itself. */
export function searchAct(s, a) { return doAct(copyState(s), a, 'search'); }
/** Applies an action to s (in place). mode 'probe': only the board (legality tests: no hooks, the turn does not pass);
 *  'fast': the board and the turn passing, no hooks or judging (perft); 'search': all but judging a side with no action
 *  (the AI); otherwise the whole thing. */
function doAct(s, a, mode) {
	const probe = mode === 'probe' || mode === 'fast';
	s.events = [];
	const side = s.side, bonus = !!s.offer && a.k !== 'decline';
	if (a.k === 'deploy' || a.k === 'skip') {   // the buy phase: one card deployed (or none); then, its buys done, the move phase
		const d = s.decks[side];
		if (a.k === 'deploy') {
			const ci = d.hand[a.h], c = d.cards[ci];
			s.vars[side].power -= c.cost; c.res--;
			if (c.creep) c.cost++;   // (a creeping card costs 1 more each time it is played)
			d.hand.splice(a.h, 1); d.discard.push(ci);
			const p = place(s, c.type, side, a.to, 1, c.mods); p.placedAt = s.half;
			s.events.push({ k: 'deploy', id: p.id, type: c.type, sq: a.to });
			if (!probe) fire(s, 'deploy', { side, piece: p, card: c });
			d.left = (d.left ?? d.buys) - 1;
			if (d.first === undefined) d.first = ci;   // (the first card played this match)
		} else {
			s.events.push({ k: 'skip', side }); if (!probe) fire(s, 'skip', { side }); d.left = 0;
			if (s.rules.boss && s.rules.boss.k === 'autarch' && side === 0 && d.hand.length) { const h = roll(s, d.hand.length), ci = d.hand.splice(h, 1)[0]; d.cards[ci].res = 0; s.events.push({ k: 'stolen', type: d.cards[ci].type }); }   // (the Autarch: a skip, and it steals a card from your hand)
		}
		if (a.k === 'skip' || d.left <= 0 || !buyActions(s, side).some((x) => x.k === 'deploy')) { d.discard.push(...d.hand); d.hand = []; s.phase = 'move'; }
		s.ply++;
		if (mode !== 'probe' && mode !== 'fast') judge(s, mode === 'search');
		return s;
	}
	if (bonus) { s.vars[side].energy = (s.vars[side].energy || 0) - s.offer.cost; s.offer = null; s.events.push({ k: 'bonus', side }); }
	if (a.k === 'move') {
		const p = s.pieces[a.id];
		if (a.boost && !probe) s.vars[side].energy = (s.vars[side].energy || 0) - boostCost(s, a.boost);
		if (p && !probe) { s.vars[side].lastType = p.type; s.vars[side].lastTo = a.to; if (s.rules.boss && s.rules.boss.k === 'squid' && side === 1) (s.vars[1].movedTypes = (s.vars[1].movedTypes || []).slice()).push(p.type); }
		if (!probe && s.rules.melt && !a.stay) s.terrain[a.from] = { k: 'water' };   // (frozen lake: the square a piece leaves melts)
		if (p && p.status.teleport && !probe) delete p.status.teleport;
		if (a.cap) capturePiece(s, p, s.pieces[a.cap], probe);
		if (!a.stay && s.pieces[a.id]) {
			s.board[a.from] = 0; s.board[a.to] = a.id; p.sq = a.to; p.moved = 1;
			if (a.castle) { const r = s.pieces[a.castle.id]; s.board[a.castle.from] = 0; s.board[a.castle.to] = r.id; r.sq = a.castle.to; r.moved = 1; }
			if (a.promo) { s.events.push({ k: 'promote', id: p.id, from: p.type, to: a.promo }); p.type = a.promo; p.mods.promoted = 1; if (!probe) fire(s, 'promote', { side, piece: p }); }
		} else if (p) p.moved = 1;
		if (!probe && s.pieces[a.id]) fire(s, 'moved', { side, piece: s.pieces[a.id], from: a.from, to: a.stay ? a.from : a.to, cap: !!a.cap, boost: a.boost || null, bonus });
		if (!probe && p) boostEnergy(s, side, p.type, a.cap);
		if (!probe && a.boost && s.pieces[a.id]) fire(s, 'boosted', { side, piece: s.pieces[a.id] });
		if (!probe && bonus) fire(s, 'bonusMove', { side, piece: s.pieces[a.id] || p });
		if (!probe && s.vars[side].vitamins) s.vars[side].energy = (s.vars[side].energy || 0) + s.vars[side].vitamins;
		const nb = !probe && !bonus && s.vars[side].nextBonus;   // (a potion's: this move brings a free bonus move: the same piece, another, or any)
		if (nb && nb.length) { const k = nb[0]; s.vars[side].nextBonus = nb.slice(1); if (!s.offerNext) s.offerNext = { cost: 0, only: k === 'same' ? { id: a.id } : k === 'other' ? { not: a.id } : {} }; }
		s.ep = a.double !== undefined ? { sq: a.double, victim: a.id } : null;
		if (!probe && !a.stay && s.pieces[a.id] && s.terrain[a.to]) terrainEnter(s, a.to, s.pieces[a.id]);
		if (!probe && s.rules.checkCost && side === 0 && inCheck(s, 1)) s.vars[0].power = Math.max(0, (s.vars[0].power || 0) - s.rules.checkCost);   // (a check given costs Power: a Usurper-like Decree)
	} else if (a.k === 'drop') {
		const key = resKey(a.mods ? a : a.type), i = s.reserve[side].findIndex((r) => resKey(r) === key);
		s.reserve[side].splice(i, 1);
		const p = place(s, a.type, side, a.to, 1, a.mods);
		if (s.rules.drops && s.rules.drops.energy) s.vars[side].energy = (s.vars[side].energy || 0) - s.rules.drops.energy;
		s.ep = null;
		s.events.push({ k: 'drop', id: p.id, type: a.type, sq: a.to });
		if (!probe) fire(s, 'land', { side, piece: p });
		if (!probe && s.terrain[a.to] && s.pieces[p.id]) terrainEnter(s, a.to, p);
	} else if (a.k === 'wait') {
		s.waits[side]++; s.ep = null;
		// (a wait wears down the other side's STASIS: it lasts that many of your waits)
		for (const id in s.pieces) { const q = s.pieces[id]; if (q.side !== side && q.mods.stasis && --q.mods.stasis <= 0) delete q.mods.stasis; }
		if (!probe) fire(s, 'wait', { side });
	} else if (a.k === 'pass') { s.ep = null; s.events.push({ k: 'pass', side }); if (a.end) s.slots = 1; }
	else if (a.k === 'decline') { s.offer = null; s.offerNext = null; }
	else if (a.k === 'use') {   // a coin or potion: its effect, then the turn passes (a fast potion's does not)
		const coin = s.coins[side][a.slot], C = COIN(coin), target = a.target >= 0 ? s.pieces[s.board[a.target]] : null;
		s.coins[side].splice(a.slot, 1);
		s.events.push({ k: 'coin', coin, sq: a.target });
		if (C.energy) s.vars[side].energy = (s.vars[side].energy || 0) - C.energy;
		applyEffects(s, C.use({ state: s, side, piece: target, sq: a.target }), 0);
		if (!probe) fire(s, 'potion', { side, coin });
		if (C.fast && !probe) { s.ply++; judge(s, mode === 'search'); return s; }
		s.ep = null; s.slots = 1;
	}
	if (mode === 'probe') return s;
	if (mode === 'fast') { s.ply++; s.side = other(s.side); if (s.side === 0) s.turn++; return s; }
	s.ply++;
	// an offer made during this action holds the turn open, if the side can pay for it and has a move that fits
	const o = s.offerNext; s.offerNext = null;
	if (o && a.k !== 'decline' && !s.result && (s.vars[side].energy || 0) >= o.cost) {
		s.offer = o;
		const moves = []; for (const q of Object.values(s.pieces)) if (q.side === side) pieceMoves(s, q, moves);
		if (moves.some((m) => fitsOffer(s, o, m))) { judge(s, mode === 'search'); return s; }
		s.offer = null;
	}
	if (bonus || a.k === 'decline' || --s.slots <= 0) endTurn(s);   // (a bonus move is the turn's last, unless it offers another)
	judge(s, mode === 'search');
	return s;
	}
	/** A boost's energy for moving (and capturing) with a piece of that type. */
	function boostEnergy(s, side, type, cap) {
	let n = 0;
	for (const bk of (s.boosts[side] && s.boosts[side][type]) || []) { const B = BOOSTS[bk]; if (B) n += (B.moveEnergy || 0) + (cap ? B.captureEnergy || 0 : 0); }
	if (n) s.vars[side].energy = (s.vars[side].energy || 0) + n;
	}
function capturePiece(s, by, victim, probe) {
	removePiece(s, victim.id);
	s.taken[by.side].push(victim.type);
	if (probe) return;
	s.capt = 1;
	// UNDYING (its own, or its type's boost): taken, it comes back to its reserve; a cloaked taker shows itself
	const undying = victim.mods.undying || victim.status.undying || ((s.boosts[victim.side] && s.boosts[victim.side][victim.type]) || []).some((bk) => BOOSTS[bk] && BOOSTS[bk].undying);
	if (undying && !victim.status.blessed) { const mods = { ...victim.mods }; delete mods.undying; delete mods.golden; s.reserve[victim.side].push(Object.keys(mods).length ? { type: victim.type, mods } : victim.type); s.events.push({ k: 'undying', id: victim.id, type: victim.type }); }
	if (by.mods.cloaked) { delete by.mods.cloaked; s.events.push({ k: 'uncloak', id: by.id }); }
	if (s.rules.boss && s.rules.boss.k === 'tyrant' && victim.side === 0 && !PIECES[victim.type].royal && !victim.mods.risen) {   // the Tyrant: it rises again, for them, on their back rank (once)
		const back = []; for (let x = 0; x < s.w; x++) { const q = (s.h - 1) * s.w + x; if (!s.board[q] && !blocked(s, q)) back.push(q); }
		if (back.length) { const np = place(s, victim.type, 1, back[roll(s, back.length)], 1, { risen: 1 }); s.events.push({ k: 'risen', id: np.id, type: np.type }); }
	}
	if (victim.status.blessed && s.reserve[victim.side].length < s.stockMax[victim.side]) { const mods = { ...victim.mods }; delete mods.golden; s.reserve[victim.side].push(Object.keys(mods).length ? { type: victim.type, mods } : victim.type); s.events.push({ k: 'blessed', id: victim.id, type: victim.type }); }   // (a BLESSED piece taken comes back to its reserve, as it was, but not golden)
	s.events.push({ k: 'capture', by: by.id, victim: victim.id, type: victim.type });
	const rec = { ...victim, value: PIECES[victim.type].value }, wasUnstable = !!(by.mods && by.mods.unstable);   // (made unstable BY this capture: it risks breaking from the next one)
	fire(s, 'capture', { side: by.side, by, victim: rec });
	fire(s, 'lost', { side: victim.side, by, victim: rec });
	// what the pieces carry: a vampire becomes what it takes; an unstable taker may break (1 in 3); a rainbow piece, taken,
	// leaves a lesser piece behind on its side's back rows
	if (PIECES[by.type].becomesVictim && s.pieces[by.id] && !PIECES[victim.type].royal) { by.type = victim.type; s.events.push({ k: 'become', id: by.id, type: victim.type }); }
	if (wasUnstable && s.pieces[by.id] && roll(s, 3) === 0) { removePiece(s, by.id); s.events.push({ k: 'unstable', id: by.id, type: by.type }); }
	// ATOMIC: the taker, and every piece round the square, are destroyed (Kings too only where the ruleset says)
	if (by.mods.atomic && s.pieces[by.id]) {
		removePiece(s, by.id); s.events.push({ k: 'atomic', id: by.id, sq: victim.sq });
		for (const q of neighbours(s, victim.sq)) { const o = s.pieces[s.board[q]]; if (o && (!PIECES[o.type].royal || s.rules.atomicKings)) { removePiece(s, o.id); s.events.push({ k: 'destroyed', id: o.id, type: o.type }); } }
	}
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
	if (s.rules.overtime) overtime(s);
	s.half++;
	s.side = other(side);
	if (s.side === 0) s.turn++;
	s.slots = s.rules.turn.slots;
	if (s.rules.boss || s.rules.spawn) turnRules(s);
	s.slots0 = s.slots;   // (how many actions this turn began with)
	if (s.rules.buy) beginBuy(s);
	fire(s, 'turnStart', { side: s.side });
	}
	/** The rules that act as a turn begins: a boss's (more moves, an abduction, an infection, the duck moving) and spawners. */
	function turnRules(s) {
	const R = s.rules, B = R.boss || {}, side = s.side;
	const mine = (sd) => Object.values(s.pieces).filter((p) => p.side === sd);
	if (side === 1) {
		if (B.k === 'squid') { s.slots = Math.max(1, new Set(mine(1).map((p) => p.type)).size); s.vars[1].movedTypes = []; }   // one move for each kind of piece it has
		if (B.k === 'monsta' && s.turn % 2 === 0) s.slots = 2;   // every other turn, two moves
		if (B.k === 'alien' && s.turn % B.every === 0) {   // it abducts your best piece
			const best = mine(0).filter((p) => !PIECES[p.type].royal).sort((a, b) => PIECES[b.type].value - PIECES[a.type].value || a.id - b.id)[0];
			if (best) { removePiece(s, best.id); s.events.push({ k: 'abducted', id: best.id, type: best.type }); (s.vars[1].abducted = (s.vars[1].abducted || []).slice()).push(best.type); }
		}
		if (B.k === 'plague' && s.turn % B.every === 0) {   // a piece of yours falls ill
			const well = mine(0).filter((p) => !PIECES[p.type].royal && !p.mods.infected);
			if (well.length) { const p = well[roll(s, well.length)]; p.mods.infected = B.delay; s.events.push({ k: 'infected', id: p.id }); }
		}
		if (B.k === 'duck') {   // its duck moves to a random empty square
			for (const q in s.terrain) if (s.terrain[q].k === 'duck' && s.terrain[q].boss) delete s.terrain[q];
			const free = []; for (let q = 0; q < s.w * s.h; q++) if (!s.board[q] && !blocked(s, q)) free.push(q);
			if (free.length) s.terrain[free[roll(s, free.length)]] = { k: 'duck', boss: 1 };
		}
	}
	if (side === 0 && B.k === 'plague') {   // an ill piece's count runs down; at 0 it dies and the illness spreads round it
		for (const p of mine(0)) if (p.mods.infected && --p.mods.infected <= 0) {
			const at = p.sq; removePiece(s, p.id); s.events.push({ k: 'plague', id: p.id, type: p.type });
			for (const q of neighbours(s, at)) { const o = s.pieces[s.board[q]]; if (o && o.side === 0 && !PIECES[o.type].royal && !o.mods.infected) o.mods.infected = B.delay; }
		}
	}
	const SP = R.spawn || (B.k === 'spawner' ? B : null);
	if (SP && side === (SP.side ?? 1)) {   // spawners: a piece shown a turn ahead, then placed (if its square is still free)
		const sd = SP.side ?? 1;
		s.spawns = s.spawns.filter((x) => { if (x.at > s.turn) return true; if (!s.board[x.sq] && !blocked(s, x.sq)) { place(s, x.type, sd, x.sq, 1); s.events.push({ k: 'spawned', sq: x.sq, type: x.type }); } return false; });
		if (s.turn % SP.every === 0) {
			const pool = s.turn > (SP.queenAfter ?? 10) ? [...SP.pool, 'Q'] : SP.pool, free = [];
			for (let q = 0; q < s.w * s.h; q++) if (!s.board[q] && !blocked(s, q) && !s.spawns.some((x) => x.sq === q)) free.push(q);
			if (free.length) s.spawns.push({ sq: free[roll(s, free.length)], type: pool[roll(s, pool.length)], at: s.turn + 1 });
		}
	}
	}
	/** May this piece move now (a type its side may not move; Cobra's king; the tide over it)? */
	function movable(s, p) {
	const R = s.rules;
	if (R.noMove && (R.noMove[p.side] || []).includes(p.type)) return false;
	if (p.side === 0 && R.boss && R.boss.k === 'tide') { const y = (p.sq - (p.sq % s.w)) / s.w; if (y < tideOf(s)) return false; }
	if (p.side === 0 && R.witch && s.vars[0].lastType === p.type && !s.offer) return false;   // (you may not move the same kind of piece twice running)
	if (p.side === 1 && R.hipster && s.vars[0].lastType === p.type) return false;   // (they may not move the kind you just moved)
	if (p.side === 1 && R.boss && R.boss.k === 'squid' && (s.vars[1].movedTypes || []).includes(p.type)) return false;
	return true;
	}
	/** How many of your ranks the tide has covered (one more every `every` turns). */
	/** The squares round sq (for items: adjacent pieces). */
export const around = (s, sq) => neighbours(s, sq);
API.attacked = (s, sq, side) => attacked(s, sq, side); API.around = around;   // (for items: content/api.js)
export const tideOf = (s) => (s.rules.boss && s.rules.boss.k === 'tide' ? Math.min(s.h, Math.floor((s.turn - 1) / s.rules.boss.every)) : 0);
	/** A boss rule that narrows your moves: Simon's colour, the split board, the dragon's huddle. */
	function narrowForBoss(s, out) {
	const B = s.rules.boss, dark = (q) => ((q % s.w) + (q - (q % s.w)) / s.w) % 2 === 0;
	const keep = (a) => {
		if (a.k !== 'move') return true;
		const capKing = a.cap && s.pieces[a.cap] && PIECES[s.pieces[a.cap].type].royal;
		if (B.k === 'simon' && s.vars[1].lastTo !== undefined && !capKing) return dark(a.to) === dark(s.vars[1].lastTo);   // the colour they last moved to
		if (B.k === 'split') return (a.from % s.w < s.w / 2) === (a.to % s.w < s.w / 2);   // your pieces keep to their half
		if (B.k === 'draco') return neighbours(s, a.to).some((q) => { const o = s.pieces[s.board[q]]; return o && o.side === 0 && o.id !== a.id; });   // next to another of yours
		return true;
	};
	for (let i = out.length - 1; i >= 0; i--) if (!keep(out[i])) out.splice(i, 1);
	}
// ---------------------------------------------------------------- decks, power, the buy phase (the Usurper-like)
/** A deck's draw pile from its discard pile (cards with Reserves left), shuffled from the match's stream. */
function shuffleDeck(s, side) {
	const d = s.decks[side], pile = d.discard.filter((i) => d.cards[i].res > 0);
	for (let i = pile.length - 1; i > 0; i--) { const j = roll(s, i + 1); [pile[i], pile[j]] = [pile[j], pile[i]]; }
	d.draw = pile; d.discard = d.discard.filter((i) => d.cards[i].res <= 0);
}
/** A side's turn begins: its power grows (to its cap), it draws 3 (its pile shuffled again from the discards when it runs out). */
function beginBuy(s) {
	const side = s.side, d = s.decks[side];
	if (!d) { s.phase = 'move'; return; }
	s.vars[side].power = Math.min(d.cap, (s.vars[side].power || 0) + d.income);
	d.hand = [];
	for (let n = 0; n < 3; n++) {
		if (!d.draw.length) shuffleDeck(s, side);
		const i = d.draw.shift();
		if (i === undefined) break;
		if (d.cards[i].wild) d.cards[i].cost = 1 + roll(s, 4);   // (a wild card's cost is rolled each time it is drawn: 1 to 4)
		d.hand.push(i);
	}
	d.left = d.buys;
	s.phase = 'buy';
	if (s.rules.boss) bossBuyStart(s, side);
}
/** The squares a side may deploy on: empty ones next to its Ruler(s), and its Ruler tiles' placement squares; not banned. */
export function deploySquares(s, side) {
	const out = new Set(), fwd = side === 0 ? 1 : -1, RT = s.rulerTiles[side] || {};
	for (const r of royalsOf(s, side)) {
		for (const q of neighbours(s, r.sq)) out.add(q);
		const x0 = r.sq % s.w, y0 = (r.sq - x0) / s.w;
		for (const [dx, dy] of RT.place || []) { const x = x0 + dx, y = y0 + dy * fwd; if (x >= 0 && y >= 0 && x < s.w && y < s.h) out.add(y * s.w + x); }
	}
	return [...out].filter((q) => !s.board[q] && !blocked(s, q) && !(side === 0 && s.banned.includes(q))).sort((a, b) => a - b);
}
function buyActions(s, side) {
	const d = s.decks[side], out = [];
	if (d.left > 0) {
		const sqs = deploySquares(s, side), seen = new Set();
		d.hand.forEach((ci, h) => {
			const c = d.cards[ci], key = c.type + ':' + c.cost;
			if (c.res <= 0 || c.cost > (s.vars[side].power || 0) || seen.has(key)) return;
			seen.add(key);
			for (const to of sqs) out.push({ k: 'deploy', h, to, type: c.type });
		});
	}
	out.push({ k: 'skip' });
	return out;
}
/** A boss's rule as a side's buy phase begins: the Baron bans squares, the Monarch marks a unit, then strikes it. */
function bossBuyStart(s, side) {
	const B = s.rules.boss;
	if (side === 0 && B.k === 'baron') {   // four of your deploy squares are banned this turn
		s.banned = [];
		const sqs = deploySquares(s, 0);
		for (let i = 0; i < 4 && sqs.length; i++) s.banned.push(sqs.splice(roll(s, sqs.length), 1)[0]);
	}
	if (side === 1 && B.k === 'monarch') {
		s.marks = s.marks.filter((m) => { if (--m.left > 0) return true; const p = s.pieces[m.id]; if (p) { removePiece(s, p.id); s.events.push({ k: 'struck', id: p.id, type: p.type }); } return false; });
		if (s.half % 4 === 1) { const mine = Object.values(s.pieces).filter((p) => p.side === 0 && !PIECES[p.type].royal && !s.marks.some((m) => m.id === p.id)); if (mine.length) { const p = mine[roll(s, mine.length)]; s.marks.push({ id: p.id, left: 2 }); s.events.push({ k: 'marked', id: p.id }); } }   // (every other of its turns)
	}
}
/** OVERTIME (rules.overtime { at, every }): after `at` side-turns the outermost ring left is marked; `every` moves later it falls,
 *  with whatever stands on it, and the next ring in is marked. */
function overtime(s) {
	const O = s.rules.overtime;
	if (s.half + 1 < O.at) return;
	const ringOf = (q) => { const x = q % s.w, y = (q - x) / s.w; return Math.min(x, y, s.w - 1 - x, s.h - 1 - y); };
	if (s.otc < 0) { s.otc = O.every; s.warn = [...Array(s.w * s.h).keys()].filter((q) => !s.holes[q] && ringOf(q) === s.ring); return; }
	if (--s.otc > 0) return;
	for (const q of s.warn) dropSquare(s, q);
	s.ring++;
	s.otc = O.every;
	s.warn = s.ring * 2 < Math.min(s.w, s.h) ? [...Array(s.w * s.h).keys()].filter((q) => !s.holes[q] && ringOf(q) === s.ring) : [];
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
		else if (e.k === 'bonus') { if (!s.offerNext) s.offerNext = { cost: e.cost || 0, only: e.only || {} }; }   // one more move this turn, for `cost` energy (the first offer of an action stands)
		else if (e.k === 'energy') s.vars[e.side].energy = Math.max(0, (s.vars[e.side].energy || 0) + e.add);
		else if (e.k === 'nextBonus') s.vars[e.side].nextBonus = [...(s.vars[e.side].nextBonus || []), e.mode];   // the side's next move brings a free bonus move
		else if (e.k === 'duck') { if (!s.board[e.sq]) s.terrain[e.sq] = { k: 'duck' }; }
		else if (e.k === 'duckPiece') { const p = s.pieces[e.id]; if (p && !PIECES[p.type].royal) { removePiece(s, p.id); s.terrain[p.sq] = { k: 'duck' }; s.events.push({ k: 'ducked', id: p.id }); } }   // a piece becomes a duck
		else if (e.k === 'fillStock') { const pool = e.pool; while (s.reserve[e.side].length < s.stockMax[e.side]) s.reserve[e.side].push(pool[roll(s, pool.length)]); }
		else if (e.k === 'coinRandom') { const pool = e.pool; while (s.coins[e.side].length < (e.max || 5)) s.coins[e.side].push(pool[roll(s, pool.length)]); }
		else if (e.k === 'spawnAnywhere') { for (let i = 0; i < (e.n || 1); i++) { const free = []; for (let q = 0; q < s.w * s.h; q++) if (!s.board[q] && !blocked(s, q)) free.push(q); if (!free.length) break; place(s, e.type, e.side, free[roll(s, free.length)], 1); } }
		else if (e.k === 'turnSide') { const p = s.pieces[e.id]; if (p && !PIECES[p.type].royal) { p.side = e.side; s.events.push({ k: 'turned', id: p.id }); } }   // a piece changes sides
		else if (e.k === 'turnNear') {   // a random piece of the other side round sq (not a King) changes to `side`
			const near = neighbours(s, e.sq).map((q) => s.pieces[s.board[q]]).filter((o) => o && o.side !== e.side && !PIECES[o.type].royal);
			if (near.length) { const o = near[roll(s, near.length)]; o.side = e.side; s.events.push({ k: 'turned', id: o.id }); }
		}
		else if (e.k === 'destroyNear') {   // a random piece of `side` round sq (not a King) is destroyed
			const near = neighbours(s, e.sq).map((q) => s.pieces[s.board[q]]).filter((o) => o && o.side === e.side && !PIECES[o.type].royal);
			if (near.length) { const o = near[roll(s, near.length)]; removePiece(s, o.id); s.events.push({ k: 'destroyed', id: o.id, type: o.type }); }
		}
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
		g = goal('extinct');   // (that side loses when it has no piece of that type left: a herd's knights)
		if (g && (g.side ?? 1) === side && !mine.some((p) => p.type === g.type)) return end(foe, 'extinct');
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
