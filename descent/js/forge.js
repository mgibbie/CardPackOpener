// descent/js/forge.js — the Ember Forge's machinery: flame vents and presses. (Plans/DESCENT_PLAN.md section 2.)
// Both show their danger before they strike (section 9), and both keep time by the level's own clock, so they are the
// same for a spectator, in a replay, and after a reload:
//
//   FLAME VENT  a block on the floor. Every 2.5 s: quiet for 1.5 s, glowing for a third of a second, then fire 2 tiles
//               up for two thirds of a second. The fire costs a heart, sets alight what burns, and lights wood.
//   PRESS       a block in a low roof. Every 3.5 s: up for 2.5 s, shaking for half a second, then down to the floor for
//               a third of a second. What is under it then is crushed: the adventurer outright.
// Each one starts at its own point in its cycle (by where it stands), so a row of them does not move as one.
// A vent or press whose block has been bombed away is gone.
import { SUB } from '../../site/plat/fixed.js';
import { T, VENT, PRESS, SLAB, isSolid } from './tiles.js';
import { M, height } from './move.js';
import { hurtPlayer, hurtCreature } from './harm.js';
import { KINDS, ignite, breakThing } from './things.js';
import { eachSeat } from './team.js';

const TS = T * SUB;
export const FG = Object.freeze({
	VENT_CYCLE: 150, VENT_WARN: 90, VENT_ON: 110, FLAME: 2,
	PRESS_CYCLE: 210, PRESS_WARN: 150, PRESS_DOWN: 180, PRESS_REACH: 4,
});
const SRC_VENT = { by: 'a flame vent', verb: 'burned by a flame vent' }, SRC_PRESS = { by: 'a press', verb: 'crushed by a press' };
const offset = (x, y, cycle) => (x * 37 + y * 11) % cycle;
/** Where a vent is in its cycle: 'off' | 'warn' | 'on'. */
export const ventPhase = (s, v) => { const t = (s.t + offset(v.x, v.y, FG.VENT_CYCLE)) % FG.VENT_CYCLE; return t >= FG.VENT_ON ? 'on' : t >= FG.VENT_WARN ? 'warn' : 'off'; };
/** Where a press is in its cycle: 'up' | 'warn' | 'down'. */
export const pressPhase = (s, v) => { const t = (s.t + offset(v.x, v.y, FG.PRESS_CYCLE)) % FG.PRESS_CYCLE; return t >= FG.PRESS_DOWN ? 'down' : t >= FG.PRESS_WARN ? 'warn' : 'up'; };
/** The tiles under a press, down to the floor (4 at most). */
export function pressReach(g, v) { let n = 0; while (n < FG.PRESS_REACH && !isSolid(g.get(v.x, v.y + 1 + n))) n++; return n; }

/** Finds a level's vents, presses and (the Vaults) slabs, in reading order: the order they are stepped in. */
export function findMachines(front) {
	const vents = [], presses = [], slabs = [];
	for (let y = 0; y < front.h; y++) for (let x = 0; x < front.w; x++) { const v = front.get(x, y); if (v === VENT) vents.push({ x, y }); else if (v === PRESS) presses.push({ x, y }); else if (v === SLAB) slabs.push({ x, y }); }
	return { vents, presses, slabs };
}

const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

export function stepForge(s) {
	const m = s.lvl.machines;
	if (!m || (!m.vents.length && !m.presses.length)) return;
	const g = s.grids[0];
	const zone = (x0, y0, w, h, fn) => {   // everything in a box of the front layer
		eachSeat(s, () => { if (s.layer === 0 && s.phase === 'play' && overlap(x0, y0, w, h, s.p.x, s.p.y, M.W, height(s.p))) fn(null); });
		for (const th of s.things) if (!th.gone && th.layer === 0 && !th.held && overlap(x0, y0, w, h, th.x, th.y, KINDS[th.k].w * SUB, KINDS[th.k].h * SUB)) fn(th);
	};
	for (const v of m.vents) {
		if (g.get(v.x, v.y) !== VENT || ventPhase(s, v) !== 'on') continue;
		let n = 0; while (n < FG.FLAME && !isSolid(g.get(v.x, v.y - 1 - n))) n++;
		for (let i = 1; i <= n; i++) ignite(s, 0, v.x, v.y - i);
		if (n) zone(v.x * TS + 3 * SUB, (v.y - n) * TS, TS - 6 * SUB, n * TS, (th) => {
			if (!th) hurtPlayer(s, 1, SRC_VENT);
			else if (KINDS[th.k].burns && th.wet === 0) th.fire = Math.max(th.fire, 120);
		});
	}
	for (const v of m.presses) {
		if (g.get(v.x, v.y) !== PRESS) continue;
		const phase = pressPhase(s, v);
		if (phase !== 'down') continue;
		const n = pressReach(g, v);
		if ((s.t + offset(v.x, v.y, FG.PRESS_CYCLE)) % FG.PRESS_CYCLE === FG.PRESS_DOWN) s.fx.push({ k: 'thud', x: v.x * TS + (TS >> 1), y: (v.y + n) * TS, layer: 0, t: 26 });
		if (n) zone(v.x * TS + SUB, (v.y + 1) * TS, TS - 2 * SUB, n * TS, (th) => {
			if (!th) hurtPlayer(s, 99, SRC_PRESS, { kill: true });
			else if (KINDS[th.k].creature) { if (!KINDS[th.k].boss) hurtCreature(s, th, 99, 0, 0); }
			else if (KINDS[th.k].fragile || th.k === 'item') breakThing(s, th);
		});
	}
}
