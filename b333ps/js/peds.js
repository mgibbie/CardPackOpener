// b333ps/js/peds.js — people on the pavements. (Plans/B333PS_SIMULATOR_PLAN.md section 5: "walkers on pavements.
// They react (a wave, a shout, a jump out of the way).") No DOM, no three.js: city.js draws what this moves.
//
// Each walks a street's pavement at a walking pace, turns onto another street at a corner, and now and then stops
// for a moment. They are not solid and are never hurt: drive at one and they LEAP aside, away from the road, and
// shout. They live near you, as the traffic does.
//
//   const W = makePeds(R, { count: 24, seed: 11 });
//   W.step(you)        once a tick. you: { x, z, vx?, vz? } (the car, or Beeps on foot with no vx)
//   W.peds [{ x, z, yaw, v, leap (0 .. 1, in the air), tone, ... }]      W.events [{ k: 'leap', id }]
import { pointAt } from './roads.js';
import { rng } from './rig.js';

const DT = 1 / 60;
export const PEDS = Object.freeze({ PACE: [1.2, 1.7], KERB: 1.7, NEAR: 35, FAR: 150, SCARE: 9, SCARE_SPEED: 4, LEAP: 0.7, LEAP_FAR: 3.2 });
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

export function makePeds(R, opts = {}) {
	const count = opts.count == null ? 24 : opts.count, r = rng(opts.seed == null ? 11 : opts.seed), peds = [];
	const streets = R.edges.filter((e) => e.cls >= 1 && e.cls <= 4 && e.len > 30);   // (no pavement on a highway or its ramps)
	/** Where a walker is: `s` metres along edge e the way they are going, on the pavement on their right. */
	function placeOf(p) {
		const E = R.edges[p.e], P = pointAt(R, p.e, p.rev ? E.len - p.s : p.s), dx = p.rev ? -P.dx : P.dx, dz = p.rev ? -P.dz : P.dz, off = E.w / 2 + PEDS.KERB + p.out;
		return { x: P.x - dz * off, z: P.z + dx * off, dx, dz };
	}
	function spawn(you, anywhere) {
		for (let tries = 0; tries < 30; tries++) {
			const E = streets[Math.floor(r() * streets.length)], p = { id: (peds.length ? Math.max(...peds.map((q) => q.id)) : 0) + 1, e: E.i, rev: r() < 0.5, s: 4 + r() * (E.len - 8), pace: PEDS.PACE[0] + r() * (PEDS.PACE[1] - PEDS.PACE[0]), v: 0, out: 0, leap: 0, rest: 0, yaw: 0, tone: Math.floor(r() * 6), skin: Math.floor(r() * 4), step: r() * 6 };
			const at = placeOf(p);
			if (you) { const d = Math.hypot(at.x - you.x, at.z - you.z); if (d > PEDS.FAR * 0.9 || (!anywhere && d < PEDS.NEAR)) continue; }
			p.x = at.x; p.z = at.z; p.yaw = Math.atan2(at.dx, at.dz); p.v = p.pace;
			peds.push(p); return p;
		}
		return null;
	}
	const W = {
		peds, events: [], stats: { leaps: 0 },
		step(you) {
			W.events = [];
			for (const p of peds) {
				const E = R.edges[p.e];
				// a car coming at them: a leap, away from the road
				if (you && you.vx !== undefined && p.leap === 0 && p.out < 0.3) {
					const dx = p.x - you.x, dz = p.z - you.z, d = Math.hypot(dx, dz), sp = Math.hypot(you.vx, you.vz);
					if (d < PEDS.SCARE && sp > PEDS.SCARE_SPEED && (you.vx * dx + you.vz * dz) / (sp * (d || 1)) > 0.55) { p.leap = DT; W.stats.leaps++; W.events.push({ k: 'leap', id: p.id }); }
				}
				if (p.leap > 0) {   // in the air: out from the kerb, then they stand a moment and walk back to the pavement
					p.leap += DT; p.out = Math.min(PEDS.LEAP_FAR, p.out + PEDS.LEAP_FAR / PEDS.LEAP * DT); p.v = 0;
					if (p.leap >= PEDS.LEAP) { p.leap = 0; p.rest = 1.2; }
				} else if (p.rest > 0) { p.rest -= DT; p.v = 0; }
				else {
					if (p.out > 0) p.out = Math.max(0, p.out - 1.2 * DT);
					p.v += Math.max(-4 * DT, Math.min(2 * DT, p.pace - p.v));
					if (r() < 0.0006) p.rest = 1 + r() * 3;   // now and then they stop for a moment
				}
				p.s += p.v * DT; p.step += p.v * DT * 3.2;
				if (p.s >= E.len) {   // the corner: onto another street's pavement (or back the way they came)
					const node = p.rev ? E.a : E.b, out = [];
					for (const i of R.nodes[node].out) { const N = R.edges[i]; if (i === p.e || N.cls < 1 || N.cls > 4) continue; if (N.a === node) out.push({ e: i, rev: false }); if (N.b === node) out.push({ e: i, rev: true }); }
					const next = out.length ? out[Math.floor(r() * out.length)] : { e: p.e, rev: !p.rev };
					p.e = next.e; p.rev = next.rev; p.s = 0;
				}
				const at = placeOf(p);
				p.x += (at.x - p.x) * 0.12; p.z += (at.z - p.z) * 0.12;
				p.yaw += wrap(Math.atan2(at.dx, at.dz) - p.yaw) * 0.15;
			}
			for (const p of [...peds]) if (you && Math.hypot(p.x - you.x, p.z - you.z) > PEDS.FAR) peds.splice(peds.indexOf(p), 1);
			if (peds.length < count) spawn(you, false);
		},
		fill(you) { let guard = 0; while (peds.length < count && guard++ < count * 4) { const p = spawn(you, true); if (p && you && Math.hypot(p.x - you.x, p.z - you.z) < 12) peds.splice(peds.indexOf(p), 1); } },
	};
	return W;
}
