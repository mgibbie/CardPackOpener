// descent/js/traps.js — the Rootworks' hazards: spikes, arrow traps, crumbling ledges. (Plans/DESCENT_PLAN.md section 2.)
// Each one shows its danger before it strikes (section 9): spikes are plain to see, an arrow trap has a face, a
// crumbling ledge shakes for 0.4 s before it goes.
//
//   spikes (a tile)       landing on them kills; walking into them does not. The check for the adventurer is
//                         landedOnSpikes(), called by the engine with the speed they were falling at.
//   arrow traps           s.traps: [{ x, y, l, dir, armed }]. Armed, it watches its row for 6 tiles: a body there (the
//                         adventurer, a creature, a moving thing) and it shoots its one arrow. Throw a rock past it.
//   slabs (the Vaults)    a block in a roof (s.lvl.machines.slabs). A body in the 6 tiles under it and it shakes for a
//                         quarter of a second, then falls: 2 hearts and knocked flat. It breaks where it lands. Throw a
//                         rock under one to bring it down early.
//   crumbling ledges      s.crumbles: [{ x, y, l, t }]: started by a body standing on the tile; 24 ticks later it is gone.
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T, SPIKES, CRUMBLE, SLAB, ARROW_L, ARROW_R, isSolid } from './tiles.js';
import { M, height, grounded, floorUnder } from './move.js';
import { KINDS, addThing, clearTile, breakThing } from './things.js';
import { eachSeat } from './team.js';

const TS = T * SUB;
export const TR = Object.freeze({ SEE: 6, ARROW_SPEED: 2300, CRUMBLE_TICKS: 24, SLAB_SEE: 6, SLAB_TICKS: 16 });

/** Did the adventurer just land on spikes? (vyBefore: how fast they were falling before this tick's move.) */
export function landedOnSpikes(s, vyBefore, minSpeed) {
	const p = s.p, g = s.grids[s.layer];
	if (vyBefore < minSpeed || !grounded(p, g)) return false;
	const row = fdiv(p.y + height(p) - 1, TS), x0 = fdiv(p.x + 2 * SUB, TS), x1 = fdiv(p.x + M.W - 2 * SUB - 1, TS);
	for (let tx = x0; tx <= x1; tx++) if (g.get(tx, row) === SPIKES) return true;
	return false;
}

/** The bodies a trap or a ledge can feel: [{ x, y, w, h, layer, floor }] (floor: standing on something). */
function bodies(s) {
	const out = [];
	eachSeat(s, () => { const p = s.p; if (s.phase === 'play') out.push({ x: p.x, y: p.y, w: M.W, h: height(p), layer: s.layer, floor: grounded(p, s.grids[s.layer]) }); });
	for (const th of s.things) {
		if (th.gone || th.held || th.hang || th.k === 'arrow') continue;
		const K = KINDS[th.k], moving = th.vx !== 0 || th.vy !== 0, alive = K.creature && !th.dead;
		if (!moving && !alive) continue;   // a thing lying still sets nothing off
		const w = K.w * SUB, h = K.h * SUB;
		out.push({ x: th.x, y: th.y, w, h, layer: th.layer, floor: th.vy === 0 && floorUnder(s.grids[th.layer], th.x, th.y + h, w, true) });
	}
	return out;
}

export function stepTraps(s) {
	const slabs = s.lvl.machines ? s.lvl.machines.slabs : null;
	if (!s.traps.length && !s.crumbles.length && !s.lvl.crumbly && !(slabs && slabs.length)) return;
	const all = bodies(s);
	// ---- slabs: a body under one starts it; a fallen one that has come to rest breaks
	if (slabs && slabs.length) {
		const g = s.grids[0];
		for (const v of slabs) {
			if (g.get(v.x, v.y) !== SLAB || s.crumbles.some((c) => c.x === v.x && c.y === v.y && c.l === 0)) continue;
			let n = 0; while (n < TR.SLAB_SEE && !isSolid(g.get(v.x, v.y + 1 + n))) n++;
			if (!n) continue;
			const x0 = v.x * TS + 2 * SUB, x1 = (v.x + 1) * TS - 2 * SUB, y0 = (v.y + 1) * TS, y1 = y0 + n * TS;
			if (all.some((b) => b.layer === 0 && b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0)) s.crumbles.push({ x: v.x, y: v.y, l: 0, t: TR.SLAB_TICKS });
		}
		for (const th of s.things) if (th.k === 'slab' && !th.gone && th.vx === 0 && th.vy === 0 && th.age > 2) breakThing(s, th);
	}
	// ---- arrow traps
	for (const tr of s.traps) {
		if (!tr.armed) continue;
		const g = s.grids[tr.l], v = g.get(tr.x, tr.y);
		if (v !== ARROW_L && v !== ARROW_R) { tr.armed = 0; continue; }   // blown up
		let reach = 0;
		while (reach < TR.SEE && !isSolid(g.get(tr.x + tr.dir * (reach + 1), tr.y))) reach++;
		if (!reach) continue;
		const x0 = (tr.dir > 0 ? tr.x + 1 : tr.x - reach) * TS, x1 = x0 + reach * TS, y0 = tr.y * TS + 3 * SUB, y1 = (tr.y + 1) * TS - 3 * SUB;
		if (!all.some((b) => b.layer === tr.l && b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0)) continue;
		tr.armed = 0;
		const ax = tr.dir > 0 ? (tr.x + 1) * TS + 6 * SUB : tr.x * TS - 6 * SUB;
		addThing(s, 'arrow', ax, tr.y * TS + 9 * SUB + 3 * SUB, tr.l, { vx: tr.dir * TR.ARROW_SPEED, face: tr.dir, by: -2, why: 'from a trap' });
		s.fx.push({ k: 'twang', x: ax, y: tr.y * TS + (TS >> 1), layer: tr.l, t: 10 });
	}
	// ---- crumbling ledges: a body standing on one starts it; it shakes; it goes
	if (s.lvl.crumbly) {
		for (const b of all) {
			if (!b.floor) continue;
			const g = s.grids[b.layer], row = fdiv(b.y + b.h, TS);
			if (b.y + b.h !== row * TS) continue;
			for (let tx = fdiv(b.x, TS); tx <= fdiv(b.x + b.w - 1, TS); tx++) {
				if (g.get(tx, row) === CRUMBLE && !s.crumbles.some((c) => c.x === tx && c.y === row && c.l === b.layer)) s.crumbles.push({ x: tx, y: row, l: b.layer, t: TR.CRUMBLE_TICKS });
			}
		}
	}
	if (s.crumbles.length) {
		for (const c of s.crumbles) {
			if (--c.t > 0) continue;
			if (s.grids[c.l].get(c.x, c.y) === SLAB) { clearTile(s, c.l, c.x, c.y); addThing(s, 'slab', c.x * TS + (TS >> 1), (c.y + 1) * TS - SUB, c.l, { vy: 300, why: 'that fell' }); }
			else if (s.grids[c.l].get(c.x, c.y) === CRUMBLE) { clearTile(s, c.l, c.x, c.y); s.fx.push({ k: 'shards', x: c.x * TS + (TS >> 1), y: c.y * TS + (TS >> 1), layer: c.l, t: 18 }); }
		}
		s.crumbles = s.crumbles.filter((c) => c.t > 0);
	}
}
