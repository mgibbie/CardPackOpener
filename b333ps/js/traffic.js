// b333ps/js/traffic.js — the other cars. (Plans/B333PS_SIMULATOR_PLAN.md section 4: "Traffic drives the roads on simple
// rules and gets out of nobody's way.") No DOM, no three.js: city.js draws what this moves, and a node test drives it.
//
// Each car follows the road map (roads.js): it keeps to the right-hand side, goes at its road's pace, slows for the
// car in front, waits its turn at a junction (one car through at a time), turns onto a street it is allowed down
// (never the wrong way up a one-way; back the way it came only from a dead end), and brakes for YOU if you are in
// its way. It does not swerve and it does not hurry.
// They live near you: a car left far behind is taken away, and new ones appear ahead, out of sight.
// A car is a solid thing that goes where it is put (a kinematic body): you bounce off it; it does not bounce off you.
// HIT ONE (owner, 2026-12-01: "they crash and stop") and it is knocked the way you were going, spins, and sits where
// it ends up for a while, in the road: the cars behind it queue. Then it finds its lane again and drives on.
//
//   const T = makeTraffic(Rapier, world, R, { count: 26, seed: 7 });
//   T.step(you, also?)          once a tick (1/60 s). you: { x, z, vx?, vz? } (your car, and how it is moving), or null.
//                               also: [{ x, z }] other things of yours to brake for (your car left parked while you walk)
//   T.events                    what happened this tick: [{ k: 'crash', id, speed }]
//   T.cars [{ x, z, yaw, v, e, rev, tone, ... }]
import { pointAt } from './roads.js';
import { rng } from './rig.js';

const DT = 1 / 60;
export const TRAFFIC = Object.freeze({
	PACE: [21, 13, 12, 10, 8, 9],          // m/s by the road's class (motorway .. link)
	ACC: 5, BRAKE: 14,                      // m/s^2
	GAP: 7.5, HEADWAY: 0.9,                 // metres kept behind the car in front, and seconds more for its speed
	HALF: Object.freeze([0.85, 0.62, 1.95]),   // a car's half sizes
	NEAR: 95, FAR: 330,                     // metres from you: new cars appear no nearer than NEAR; a car past FAR is taken away
	JUNCTION: 9,                            // metres from a junction at which a car asks for its turn
	HIT: 4.5, SLIDE: 0.75, WRECKED: 9,      // m/s you must be doing for a touch to be a crash; seconds a hit car slides and spins; seconds it then sits there
	YOU_AHEAD: 13, YOU_BESIDE: 2.3,         // you are "in its way" within this far ahead and this far to either side
	CROSS: 11,                              // metres ahead within which a car crossing its path is given way to
});
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };

export function makeTraffic(Rapier, world, R, opts = {}) {
	const count = opts.count == null ? 26 : opts.count, r = rng(opts.seed == null ? 7 : opts.seed), cars = [];
	const drivable = R.edges.filter((e) => e.len > 24);
	const holds = new Map();   // junction -> the car going through it
	/** Where a car is in the world: `s` metres along edge e in its direction of travel, on the right-hand side. */
	function placeOf(c) {
		const E = R.edges[c.e], P = pointAt(R, c.e, c.rev ? E.len - c.s : c.s), dx = c.rev ? -P.dx : P.dx, dz = c.rev ? -P.dz : P.dz;
		return { x: P.x - dz * c.lane, z: P.z + dx * c.lane, dx, dz };
	}
	/** The streets a car may take from the junction at the end of its edge (never the wrong way up a one-way). */
	function ways(c) {
		const E = R.edges[c.e], node = c.rev ? E.a : E.b, out = [];
		for (const i of R.nodes[node].out) { const N = R.edges[i]; if (i === c.e) continue; if (N.a === node) out.push({ e: i, rev: false }); if (N.b === node && !N.oneway) out.push({ e: i, rev: true }); }
		if (!out.length && !E.oneway) out.push({ e: c.e, rev: !c.rev });   // a dead end: back the way it came
		return { node, out };
	}
	const laneOf = (E) => (E.oneway ? (r() < 0.5 ? -1 : 1) * E.w / 4 : E.w / 4);
	function spawn(you, anywhere) {
		for (let tries = 0; tries < 30; tries++) {
			const E = drivable[Math.floor(r() * drivable.length)], c = { e: E.i, rev: !E.oneway && r() < 0.5, s: 6 + r() * (E.len - 12), v: 0, lane: laneOf(E), yaw: 0, tone: Math.floor(r() * 8), wait: 0, id: cars.length ? Math.max(...cars.map((q) => q.id)) + 1 : 1 };
			const p = placeOf(c);
			if (you) { const d = Math.hypot(p.x - you.x, p.z - you.z); if (d > TRAFFIC.FAR * 0.85 || (!anywhere && d < TRAFFIC.NEAR)) continue; }
			if (cars.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 14)) continue;
			c.x = p.x; c.z = p.z; c.yaw = Math.atan2(p.dx, p.dz); c.v = TRAFFIC.PACE[E.cls] * 0.7;
			c.body = world.createRigidBody(Rapier.RigidBodyDesc.kinematicPositionBased().setTranslation(c.x, TRAFFIC.HALF[1] + 0.25, c.z).setRotation({ x: 0, y: Math.sin(c.yaw / 2), z: 0, w: Math.cos(c.yaw / 2) }));
			world.createCollider(Rapier.ColliderDesc.cuboid(...TRAFFIC.HALF).setFriction(0.2).setRestitution(0.3), c.body);
			cars.push(c);
			return c;
		}
		return null;
	}
	function remove(c) { world.removeRigidBody(c.body); for (const [n, who] of holds) if (who === c) holds.delete(n); cars.splice(cars.indexOf(c), 1); }

	const T = {
		cars, holds, stats: { spawned: 0, removed: 0, crashes: 0 }, events: [],
		step(you, also = []) {
			T.events = [];
			// who is where: the cars on each edge, each way, in order
			const lanes = new Map();
			for (const c of cars) { const k = c.e + (c.rev ? 'r' : 'f'); if (!lanes.has(k)) lanes.set(k, []); lanes.get(k).push(c); }
			for (const list of lanes.values()) list.sort((a, b) => a.s - b.s);
			for (const c of cars) {
				// ---- hit by you: knocked along the way you were going, spinning; then it sits there; then it drives on
				if (!c.crash && you && you.vx !== undefined) {
					const sp = Math.hypot(you.vx, you.vz), fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), ax = you.x - c.x, az = you.z - c.z, along = ax * fx + az * fz, side = ax * fz - az * fx;
					if (sp > TRAFFIC.HIT && Math.abs(along) < TRAFFIC.HALF[2] + 2.15 && Math.abs(side) < TRAFFIC.HALF[0] + 1.15 && you.vx * -ax + you.vz * -az > 0) {
						c.crash = { t: TRAFFIC.SLIDE + TRAFFIC.WRECKED, vx: you.vx * 0.45, vz: you.vz * 0.45, spin: (side * along >= 0 ? 1 : -1) * Math.min(9, 2 + sp * 0.25) };
						c.v = 0; T.stats.crashes++; T.events.push({ k: 'crash', id: c.id, speed: sp });
					}
				}
				if (c.crash) {
					const k = c.crash; k.t -= DT;
					if (k.t > TRAFFIC.WRECKED) { c.x += k.vx * DT; c.z += k.vz * DT; c.yaw += k.spin * DT; k.vx *= 0.94; k.vz *= 0.94; k.spin *= 0.95; }   // sliding
					c.v = 0; c.wait = 0; c.blocked = false;
					if (k.t <= 0) c.crash = null;
					c.body.setNextKinematicTranslation({ x: c.x, y: TRAFFIC.HALF[1] + 0.25, z: c.z });
					c.body.setNextKinematicRotation({ x: 0, y: Math.sin(c.yaw / 2), z: 0, w: Math.cos(c.yaw / 2) });
					continue;
				}
				const E = R.edges[c.e], list = lanes.get(c.e + (c.rev ? 'r' : 'f')), ahead = list[list.indexOf(c) + 1];
				let want = TRAFFIC.PACE[E.cls];
				// the car in front
				if (ahead) { const room = ahead.s - c.s - TRAFFIC.GAP; want = Math.min(want, room <= 0 ? 0 : Math.min(ahead.v + room * 1.2, room / TRAFFIC.HEADWAY)); }
				// the junction ahead: one car through at a time
				const left = E.len - c.s, w = ways(c);
				if (left < TRAFFIC.JUNCTION) {
					const who = holds.get(w.node);
					if (!who) holds.set(w.node, c);
					else if (who !== c) want = Math.min(want, left < 3 ? 0 : left * 0.8);
				}
				// a car crossing its path that is not on its own street (where two roads cross with no junction, or just
				// round a corner): it gives way to it. Of two that would each wait for the other, the older one goes.
				const fx0 = Math.sin(c.yaw), fz0 = Math.cos(c.yaw);
				for (const o of cars) {
					if (o === c || (o.e === c.e && o.rev === c.rev)) continue;
					const ax = o.x - c.x, az = o.z - c.z, along = ax * fx0 + az * fz0, side = Math.abs(ax * fz0 - az * fx0);
					if (along <= 0.5 || along > TRAFFIC.CROSS || side > TRAFFIC.YOU_BESIDE) continue;
					// (a car coming the other way on its own side of the street is not in the way)
					if (Math.sin(o.yaw) * fx0 + Math.cos(o.yaw) * fz0 < -0.7 && side > 1.4) continue;
					const theyWait = (() => { const gx = Math.sin(o.yaw), gz = Math.cos(o.yaw), bx = c.x - o.x, bz = c.z - o.z, al = bx * gx + bz * gz, sd = Math.abs(bx * gz - bz * gx); return al > 0.5 && al < TRAFFIC.CROSS && sd < TRAFFIC.YOU_BESIDE; })();
					if (theyWait && c.id < o.id) continue;
					want = Math.min(want, Math.max(0, (along - 5.5) * 1.6));
				}
				// you, in its way
				c.blocked = false;
				for (const who of you ? [you, ...also] : also) { const fx = Math.sin(c.yaw), fz = Math.cos(c.yaw), ax = who.x - c.x, az = who.z - c.z, along = ax * fx + az * fz, side = Math.abs(ax * fz - az * fx); if (along > 0 && along < TRAFFIC.YOU_AHEAD + c.v * 0.5 && side < TRAFFIC.YOU_BESIDE) { want = Math.min(want, Math.max(0, (along - 6.5) * 1.5)); c.blocked = true; } }
				c.v += Math.max(-TRAFFIC.BRAKE * DT, Math.min(TRAFFIC.ACC * DT, want - c.v)); if (c.v < 0) c.v = 0;
				c.wait = c.v < 0.3 ? c.wait + DT : 0;
				c.s += c.v * DT;
				// the end of this street: onto the next
				if (c.s >= E.len) {
					const over = c.s - E.len, next = c.next && w.out.find((q) => q.e === c.next.e && q.rev === c.next.rev) ? c.next : w.out[Math.floor(r() * w.out.length)];
					if (!next) { c.gone = true; continue; }
					// (no room at the start of the street it wants: it waits at the corner, and remembers which street that was)
					const there = lanes.get(next.e + (next.rev ? 'r' : 'f'));
					if (there && there.some((q) => q !== c && q.s < TRAFFIC.GAP + 1)) { c.next = next; c.s = E.len - 0.01; c.v = 0; }
					else {
					c.next = null;
					c.from = w.node; c.e = next.e; c.rev = next.rev; c.s = over; c.lane = laneOf(R.edges[c.e]);
					const mine = lanes.get(c.e + (c.rev ? 'r' : 'f')); if (mine) mine.unshift(c); else lanes.set(c.e + (c.rev ? 'r' : 'f'), [c]);   // (it is on that street now, for whoever turns in after it this tick)
					}
				}
				if (c.from != null && c.s > TRAFFIC.JUNCTION) { if (holds.get(c.from) === c) holds.delete(c.from); c.from = null; }
				// (a car that has waited a long while at a junction someone else holds takes it: nobody is stuck for ever)
				if (c.wait > 6) { const node = ways(c).node; if (holds.get(node) !== c && E.len - c.s < TRAFFIC.JUNCTION) { holds.set(node, c); c.wait = 0; } }
				const p = placeOf(c);
				c.x += (p.x - c.x) * 0.35; c.z += (p.z - c.z) * 0.35;   // (eased, so a turn at a junction is a turn and not a jump)
				c.yaw += wrap(Math.atan2(p.dx, p.dz) - c.yaw) * 0.18;
				c.body.setNextKinematicTranslation({ x: c.x, y: TRAFFIC.HALF[1] + 0.25, z: c.z });
				c.body.setNextKinematicRotation({ x: 0, y: Math.sin(c.yaw / 2), z: 0, w: Math.cos(c.yaw / 2) });
			}
			// who goes, and who comes
			for (const c of [...cars]) if (c.gone || (you && Math.hypot(c.x - you.x, c.z - you.z) > TRAFFIC.FAR)) { remove(c); T.stats.removed++; }
			if (cars.length < count && spawn(you, false)) T.stats.spawned++;
		},
		/** Fills the streets at once (when the page opens): cars may be anywhere near you but right on top of you. */
		fill(you) { let guard = 0; while (cars.length < count && guard++ < count * 4) { const c = spawn(you, true); if (c && you && Math.hypot(c.x - you.x, c.z - you.z) < 30) remove(c); } },
	};
	return T;
}
