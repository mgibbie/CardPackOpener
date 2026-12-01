// flatlands/js/liquid.js — liquids that flow. (Plans/FLATLANDS_PLAN.md section 2: "water, magma and honeysap are
// liquid tiles that flow, with a level of 0-8 per tile. They spread, fall and settle by simple cellular rules, updated
// only around changes. Water meeting magma makes glassrock.")
//
// A liquid cell holds a kind and a level, 1 .. 8 eighths of a tile. Only cells that are AWAKE are looked at
// (s.flow): a cell wakes when it, or a cell beside it, changes (a tile mined, a door opened, liquid arriving), and
// sleeps again as soon as a look finds nothing for it to do. A pool nobody touches costs nothing.
//
// A look at a cell, lowest cells first:
//   1. it falls: as much as the cell below has room for
//   2. what cannot fall evens out with the cells beside it (half the difference, when that is 2 or more)
//   3. a stair of levels smooths out: an eighth steps down when the cell beyond will take it on
//   4. a last film (level 1) slides off an edge it lies beside
// Nothing is made or lost by flowing. Where water and magma touch, the magma's cell turns to glassrock and the water
// loses an eighth. Honeysap mixes with neither: it lies against them.
// Water is looked at every 2nd tick, magma every 6th, honeysap every 12th. At most L.CAP cells a look: a flood too
// big for that takes longer, it does not take a longer frame.
// Whole numbers only; the order of looking depends on nothing but the cells and the tick.
import { fdiv } from '../../site/plat/fixed.js';
import { K, WATER, MAGMA, FULL_LEVEL, isSolid, liquid, liquidKind, liquidLevel } from './tiles.js';

export const L = Object.freeze({ EVERY: 2, MAGMA: 3, SAP: 6, CAP: 2500 });   // ticks between looks; magma and honeysap move on every 3rd and 6th look; cells a look

const markOf = (s, which, x, y) => { const g = s[which]; s.dirty[which].add(fdiv(y, g.cs) * g.cw + fdiv(x, g.cs)); };
const open = (s, x, y) => s.tiles.inb(x, y) && !isSolid(s.tiles.get(x, y));
const rouse = (s, x, y) => { if (s.liquid.inb(x, y) && s.liquid.get(x, y)) s.flow.add(y * s.w + x); };
/** Something changed at (x, y): the liquid there and beside it is looked at again. */
export function stir(s, x, y) { rouse(s, x, y); rouse(s, x - 1, y); rouse(s, x + 1, y); rouse(s, x, y - 1); rouse(s, x, y + 1); }
/** Puts liquid in a cell (v = 0 takes it away), and wakes what is around. */
export function setLiquid(s, x, y, v) {
	if (!s.liquid.inb(x, y) || s.liquid.get(x, y) === v) return;
	s.liquid.set(x, y, v); markOf(s, 'liquid', x, y);
	stir(s, x, y); rouse(s, x - 2, y); rouse(s, x + 2, y);   // (two along: a stair's step looks past the cell beside it)
}
/** All the liquid there is, in eighths of a tile, by kind: [_, water, magma, honeysap]. (tests, the soak) */
export function volume(s) {
	const out = [0, 0, 0, 0];
	for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const v = s.liquid.get(x, y); if (v) out[liquidKind(v)] += liquidLevel(v); }
	return out;
}

/** Water and magma have met: the magma's cell is glassrock (where nothing stands), the water an eighth less. */
function quench(s, mx, my, wx, wy) {
	setLiquid(s, mx, my, 0);
	if (s.tiles.get(mx, my) === 0) { s.tiles.set(mx, my, K.glassrock); markOf(s, 'tiles', mx, my); stir(s, mx, my); }
	const w = s.liquid.get(wx, wy), n = liquidLevel(w) - 1;
	setLiquid(s, wx, wy, n > 0 ? liquid(WATER, n) : 0);
	s.stats.quenched = (s.stats.quenched || 0) + 1;
}
const meets = (a, b) => (a === WATER && b === MAGMA) || (a === MAGMA && b === WATER);

/** One cell's look. -> true if anything moved */
function look(s, x, y) {
	let v = s.liquid.get(x, y);
	const kind = liquidKind(v);
	let n = liquidLevel(v), moved = false;
	// 1. down
	let rests = true;   // nothing more can go down from here
	if (open(s, x, y + 1)) {
		const b = s.liquid.get(x, y + 1), bk = liquidKind(b), bn = liquidLevel(b);
		if (!b || bk === kind) {
			const mv = Math.min(n, FULL_LEVEL - bn);
			if (mv > 0) { setLiquid(s, x, y + 1, liquid(kind, bn + mv)); n -= mv; setLiquid(s, x, y, n ? liquid(kind, n) : 0); moved = true; }
			rests = bn + mv >= FULL_LEVEL;
		} else if (meets(kind, bk)) {
			if (kind === MAGMA) quench(s, x, y, x, y + 1); else quench(s, x, y + 1, x, y);
			return true;
		}
	}
	if (!n || !rests) return moved;
	// 2 and 3. sideways (which side first turns with the tick, so nothing leans one way)
	const first = (x + y + fdiv(s.t, L.EVERY)) & 1 ? 1 : -1;
	for (const dx of [first, -first]) {
		if (n < 1 || !open(s, x + dx, y)) continue;
		const m = s.liquid.get(x + dx, y), mk = liquidKind(m), mn = liquidLevel(m);
		if (m && mk !== kind) {
			if (!meets(kind, mk)) continue;
			if (kind === MAGMA) quench(s, x, y, x + dx, y); else quench(s, x + dx, y, x, y);
			return true;
		}
		const mv = (n - mn) >> 1;
		if (mv < 1) continue;
		setLiquid(s, x + dx, y, liquid(kind, mn + mv)); n -= mv; setLiquid(s, x, y, n ? liquid(kind, n) : 0); moved = true;
	}
	if (moved || n < 1) return moved;
	// 3 and 4. nothing evened out: one eighth may still go to a side that is one lower
	for (const dx of [first, -first]) {
		if (!open(s, x + dx, y)) continue;
		const m = s.liquid.get(x + dx, y), mn = liquidLevel(m);
		if ((m && liquidKind(m) !== kind) || mn !== n - 1) continue;
		let go = false;
		if (n === 1) { if (open(s, x + dx, y + 1)) { const u = s.liquid.get(x + dx, y + 1); go = !u || (liquidKind(u) === kind && liquidLevel(u) < FULL_LEVEL); } }   // a film slides off an edge
		else if (open(s, x + 2 * dx, y)) { const f = s.liquid.get(x + 2 * dx, y); go = (!f || liquidKind(f) === kind) && liquidLevel(f) <= n - 2; }   // a step of a stair: on, when the cell beyond will take it
		if (!go) continue;
		setLiquid(s, x + dx, y, liquid(kind, n)); setLiquid(s, x, y, n > 1 ? liquid(kind, n - 1) : 0);
		return true;
	}
	return false;
}

/** The liquids' tick. */
export function stepLiquid(s) {
	if (!s.flow.size || s.t % L.EVERY) return;
	const turn = fdiv(s.t, L.EVERY), magma = turn % L.MAGMA === 0, sap = turn % L.SAP === 0;
	const cells = [...s.flow].sort((a, b) => b - a);   // lowest first: a column comes down together
	let looked = 0;
	for (const c of cells) {
		const x = c % s.w, y = (c - x) / s.w, v = s.liquid.get(x, y);
		if (!v) { s.flow.delete(c); continue; }
		const kind = liquidKind(v);
		if (kind !== WATER && !(kind === MAGMA ? magma : sap)) continue;   // (slow: it waits for its turn, awake)
		if (looked >= L.CAP) break;
		looked++;
		if (!look(s, x, y)) s.flow.delete(c);
	}
	s.looked = looked;   // (not saved: what the last look cost, for the soak test)
}
