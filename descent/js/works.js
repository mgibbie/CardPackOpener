// descent/js/works.js — the Clockwork Depths' own works (rules 27; act 2's last area, the owner's pick 2026-12-22). Whole
// numbers only. Laid on a Clockwork level as it is built (worksify), from its seed; its presses and flame vents are the
// templates' own (forge.js runs them anywhere).
//   CONVEYOR BELTS stretches of floor are belts (tiles.js BELT_L, BELT_R): stand on one and it carries you (and what lies
//                  on it) along, a little slower than a walk. Run against it and you make slow headway.
//   CLOCK GATES    iron gates across the low passages, on a clock: 2.5 s open, 2 s shut. A gate never shuts on a body: it
//                  waits. Nothing breaks one.
//   SAW BLADES     a blade half sunk in the floor runs back and forth along its track: a heart, and a knock, if it meets you.
//                  Jump it. It cuts creatures too.
import { streams } from '../../site/plat/rng.js';
import { SUB, fdiv } from '../../site/plat/fixed.js';
import { T, EMPTY, ROCK, BELT_L, BELT_R, GATE, GATE_OPEN, isSolid } from './tiles.js';
import { M, boxSolid, height, grounded } from './move.js';
import { KINDS } from './things.js';
import { hurtPlayer, hurtCreature, stunPlayer } from './harm.js';
import { eachSeat } from './team.js';

export const WORKS_REV = 27;
export const WK = Object.freeze({ BELTS: 3, BELT_MIN: 4, BELT_MAX: 9, BELT_V: 170, GATES: 3, OPEN: 150, SHUT: 120, SAWS: 2, SAW_MIN: 6, SAW_V: 160, SAW_R: 6, AWAY: 6 });
const TS = T * SUB;
export const SAW = Object.freeze({ by: 'a saw blade', verb: 'cut down by a saw blade' });

/** Lays the works on a freshly built Clockwork level (lv: gen2's), from its seed. -> lv */
export function worksify(lv, seed, level) {
	const g = lv.front, rng = streams(seed)('works:' + level);
	const doors = [lv.entrance, lv.exit, lv.exit2].filter(Boolean), byDoor = (x, y, d) => doors.some((q) => Math.abs(q.x - x) + Math.abs(q.y - y) < d);
	const taken = new Set((lv.things || []).map((t) => t.x + ',' + t.y));
	// floor runs: rock under open air
	const runs = [];
	for (let y = 2; y < lv.h - 1; y++) {
		let x = 1;
		const floor = (xx) => g.get(xx, y) === ROCK && g.get(xx, y - 1) === EMPTY;
		while (x < lv.w - 1) {
			if (!floor(x)) { x++; continue; }
			let e = x; while (e + 1 < lv.w - 1 && floor(e + 1)) e++;
			runs.push({ y, x0: x, x1: e });
			x = e + 1;
		}
	}
	rng.shuffle(runs);
	// belts
	let belts = 0;
	for (const r of runs) {
		if (belts >= WK.BELTS) break;
		if (r.x1 - r.x0 + 1 < WK.BELT_MIN) continue;
		const x0 = r.x0 + rng.int(Math.max(1, r.x1 - r.x0 + 2 - WK.BELT_MIN)), x1 = Math.min(r.x1, x0 + WK.BELT_MAX - 1);
		let near = false; for (let x = x0; x <= x1; x++) if (byDoor(x, r.y - 1, 3)) near = true;
		if (near) continue;
		const v = rng.chance(1, 2) ? BELT_L : BELT_R;
		for (let x = x0; x <= x1; x++) g.set(x, r.y, v);
		belts++;
	}
	// saws: a track along a floor run of 6+ with headroom
	const saws = [];
	for (const r of runs) {
		if (saws.length >= WK.SAWS) break;
		let x0 = r.x0, x1 = r.x1;
		while (x0 <= x1 && (byDoor(x0, r.y - 1, WK.AWAY) || g.get(x0, r.y - 2) !== EMPTY)) x0++;
		while (x1 >= x0 && (byDoor(x1, r.y - 1, WK.AWAY) || g.get(x1, r.y - 2) !== EMPTY)) x1--;
		if (x1 - x0 + 1 < WK.SAW_MIN || saws.some((q) => q.y === r.y - 1)) continue;
		let clear = true; for (let x = x0; x <= x1; x++) if (byDoor(x, r.y - 1, WK.AWAY) || g.get(x, r.y - 2) !== EMPTY) clear = false;
		if (clear) saws.push({ y: r.y - 1, x0, x1, ph: rng.int(400) });
	}
	// gates: across a passage two tiles high (a roof over it, a floor under), open on both sides
	const spots = [];
	for (let y = 3; y < lv.h - 2; y++) for (let x = 2; x < lv.w - 2; x++) {
		if (g.get(x, y) !== EMPTY || g.get(x, y - 1) !== EMPTY || !isSolid(g.get(x, y + 1)) || !isSolid(g.get(x, y - 2))) continue;
		if (g.get(x - 1, y) !== EMPTY || g.get(x + 1, y) !== EMPTY || g.get(x - 1, y - 1) !== EMPTY || g.get(x + 1, y - 1) !== EMPTY) continue;
		if (byDoor(x, y, WK.AWAY) || taken.has(x + ',' + y) || taken.has(x + ',' + (y - 1))) continue;
		spots.push({ x, y });
	}
	rng.shuffle(spots);
	const gates = [];
	for (const q of spots) { if (gates.length >= WK.GATES) break; if (gates.every((o) => Math.abs(o.x - q.x) + Math.abs(o.y - q.y) > 6)) gates.push({ x: q.x, y: q.y, ph: rng.int(WK.OPEN + WK.SHUT) }); }
	for (const q of gates) { g.set(q.x, q.y, GATE_OPEN); g.set(q.x, q.y - 1, GATE_OPEN); }
	lv.works = { gates, saws };
	return lv;
}

/** Where a saw blade is this tick: its middle, in subpixels. */
export function sawAt(s, q) {
	const len = (q.x1 - q.x0) * TS, span = 2 * Math.max(1, len), d = ((s.t + q.ph) * WK.SAW_V) % span, pos = d <= len ? d : span - d;
	return { x: q.x0 * TS + (TS >> 1) + pos, y: (q.y + 1) * TS };
}
/** Whether a gate wants to be shut this tick. */
export const gateShut = (s, q) => (s.t + q.ph) % (WK.OPEN + WK.SHUT) >= WK.OPEN;
const overlap = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;

/** One tick of the works: the gates open and shut, the blades run, the belts carry. */
export function stepWorks(s) {
	const W = s.works;
	if (!W) return;
	const g = s.grids[0];
	for (const q of W.gates) {
		const shut = gateShut(s, q), now = g.get(q.x, q.y) === GATE;
		if (shut === now) continue;
		if (shut) {   // never on a body
			const gx = q.x * TS, gy = (q.y - 1) * TS;
			let body = false;
			eachSeat(s, () => { if (s.layer === 0 && overlap(gx, gy, TS, 2 * TS, s.p.x, s.p.y, M.W, height(s.p))) body = true; });
			for (const th of s.things) if (!th.gone && !th.layer && !th.held && overlap(gx, gy, TS, 2 * TS, th.x, th.y, KINDS[th.k].w * SUB, KINDS[th.k].h * SUB)) body = true;
			if (body) continue;
		}
		const v = shut ? GATE : GATE_OPEN;
		g.set(q.x, q.y, v); g.set(q.x, q.y - 1, v);
	}
	const R = WK.SAW_R * SUB;
	for (const q of W.saws) {
		const c = sawAt(s, q);
		eachSeat(s, () => {
			const p = s.p;
			if (s.layer === 0 && s.phase === 'play' && p.hp > 0 && overlap(c.x - R, c.y - R, 2 * R, R, p.x, p.y, M.W, height(p)) && hurtPlayer(s, 1, SAW)) {
				stunPlayer(s, 30, (p.x + (M.W >> 1) > c.x ? 1 : -1) * 600, -450, SAW);
			}
		});
		for (const th of s.things) {
			if (th.gone || th.layer || th.dead || th.stun > 0 || !KINDS[th.k].creature || KINDS[th.k].boss) continue;
			if (overlap(c.x - R, c.y - R, 2 * R, R, th.x, th.y, KINDS[th.k].w * SUB, KINDS[th.k].h * SUB)) hurtCreature(s, th, 1, (th.x > c.x ? 1 : -1) * 500, -400);
		}
	}
	// the belts: the adventurer on one is carried along; so is a thing lying on one
	const beltUnder = (x, y, w) => { const ty = fdiv(y, TS); for (let tx = fdiv(x, TS); tx <= fdiv(x + w - 1, TS); tx++) { const v = g.get(tx, ty); if (v === BELT_L) return -1; if (v === BELT_R) return 1; } return 0; };
	eachSeat(s, () => {
		const p = s.p;
		if (s.layer !== 0 || p.mount || (p.mode !== 'ground' && p.mode !== 'crawl' && p.mode !== 'stun') || !grounded(p, g)) return;
		const d = beltUnder(p.x, p.y + height(p), M.W);
		if (d && !boxSolid(g, p.x + d * WK.BELT_V, p.y, M.W, height(p))) p.x += d * WK.BELT_V;
	});
	for (const th of s.things) {
		if (th.gone || th.layer || th.held || th.vy !== 0 || KINDS[th.k].flies) continue;
		const w = KINDS[th.k].w * SUB, h = KINDS[th.k].h * SUB, d = beltUnder(th.x, th.y + h, w);
		if (d && !boxSolid(g, th.x + d * WK.BELT_V, th.y, w, h)) th.x += d * WK.BELT_V;
	}
}
