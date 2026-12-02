// b333ps/js/law.js — the police: tickets only. (Plans/B333PS_SIMULATOR_PLAN.md section 4; owner, 2026-12-01: "Speed
// cameras flash and send a fine; parking where you should not while you run a bag to a door can earn a ticket. No
// chases.") No DOM, no three.js: city.js draws the cameras and takes the money, and a node test drives this.
//
//   planCameras(R, n, seed, clear) -> [{ x, z (the spot on the road it watches), px, pz (its pole, on the pavement), yaw, street }]
//       on the main streets, apart from each other, none near `clear` (where a drive begins). Pure.
//   fineFor(speed m/s) -> dollars (0 when the camera lets it go)        mph(speed) -> whole miles an hour
//   parkedBadly(R, x, z) -> '' | 'in the road' | 'on the highway'       a main street's travel lanes; its kerb is fine,
//                                                                       and so is anywhere on a side street
//   const L = makeLaw(R, cameras)
//     L.step({ x, z, speed, onFoot, plate })     once a tick. x, z: the VEHICLE (driven, or left parked while he walks);
//                                                plate: false for a skateboard or a bicycle (nobody tickets those)
//     L.events [{ k: 'camera' | 'trap', mph, limit, fine, street } | { k: 'warn', why } | { k: 'parking', fine, why }]
//     L.setTrap(spot | null)                     a speed trap: a camera that comes and goes (sky.js says when)
//     L.off = true                               nobody is watching: no camera, no trap, no ticket (a test of something else)
//     L.parked -> seconds left before a badly parked car is ticketed (null when it is not one)
//
// Every number here is a first guess: nobody has played with any of it.
import { nearest, pointAt } from './roads.js';
import { rng } from './rig.js';

export const LAW = Object.freeze({
	LIMIT: 25, OVER: 16,                 // the limit a camera posts (mph), and the speed (m/s, about 36 mph) it lets go
	ZONE: 10, REARM: 45,                 // metres from its spot at which it sees you; metres away at which it is ready again
	FINE: 4, PER_MPH: 0.2, FINE_MAX: 15, // dollars: the least, more for each mph over the limit, and the most
	MAIN: 3, KERB: 2.6,                  // roads of this class or busier are main streets; the strip along their kerb where parking is fine
	GRACE: 15, PARKING: 8,               // seconds a badly parked car is left alone; the ticket
	APART: 150,
});
const quarter = (n) => Math.round(n * 4) / 4;
export const mph = (speed) => Math.round(Math.abs(speed) * 2.237);
export const fineFor = (speed) => (Math.abs(speed) <= LAW.OVER ? 0 : Math.min(LAW.FINE_MAX, quarter(LAW.FINE + (mph(speed) - LAW.LIMIT) * LAW.PER_MPH)));

export function planCameras(R, n, seed = 91, clear = []) {
	const r = rng(seed), streets = R.edges.filter((e) => e.cls >= 1 && e.cls <= LAW.MAIN && !e.bridge && e.len > 70), out = [];
	for (let tries = 0; out.length < n && tries < n * 60 && streets.length; tries++) {
		const e = streets[Math.floor(r() * streets.length)], P = pointAt(R, e.i, 30 + r() * (e.len - 60)), off = e.w / 2 + 1.3;
		const c = { x: P.x, z: P.z, px: P.x - P.dz * off, pz: P.z + P.dx * off, yaw: Math.atan2(P.dx, P.dz), street: e.name || '' };
		const pole = nearest(R, c.px, c.pz, 20); if (pole && pole.d < R.edges[pole.e].w / 2 + 0.6) continue;   // (its pole would stand in a cross street)
		if (clear.some((q) => q && Math.hypot(q.x - c.x, q.z - c.z) < LAW.APART) || out.some((o) => Math.hypot(o.x - c.x, o.z - c.z) < LAW.APART)) continue;
		out.push(c);
	}
	return out;
}

export function parkedBadly(R, x, z) {
	const n = nearest(R, x, z, 12); if (!n) return '';
	const e = R.edges[n.e];
	if (e.cls === 0) return n.d < e.w / 2 ? 'on the highway' : '';
	return e.cls <= LAW.MAIN && n.d < e.w / 2 - LAW.KERB ? 'in the road' : '';
}

export function makeLaw(R, cameras) {
	const armed = cameras.map(() => true);
	let trap = null, trapArmed = true, bad = 0, ticketed = false;
	const see = (c, s, isArmed, k) => {
		const d = Math.hypot(s.x - c.x, s.z - c.z);
		if (d > LAW.REARM) return true;
		if (!isArmed || d > LAW.ZONE) return isArmed;
		const fine = fineFor(s.speed); if (!fine) return true;
		L.events.push({ k, mph: mph(s.speed), limit: LAW.LIMIT, fine, street: c.street });
		return false;
	};
	const L = {
		cameras, events: [], parked: null, off: false,
		get trap() { return trap; },
		setTrap(spot) { trap = spot || null; trapArmed = true; },
		step(s) {
			L.events = [];
			if (L.off) { L.parked = null; return; }
			if (!s.onFoot) {
				bad = 0; ticketed = false; L.parked = null;
				cameras.forEach((c, i) => { armed[i] = see(c, s, armed[i], 'camera'); });
				if (trap) trapArmed = see(trap, s, trapArmed, 'trap');
				return;
			}
			const why = s.plate === false ? '' : parkedBadly(R, s.x, s.z);
			if (!why) { bad = 0; L.parked = null; return; }
			if (bad++ === 0 && !ticketed) L.events.push({ k: 'warn', why });
			L.parked = ticketed ? null : Math.max(0, LAW.GRACE - bad / 60);
			if (!ticketed && bad >= LAW.GRACE * 60) { ticketed = true; L.parked = null; L.events.push({ k: 'parking', fine: LAW.PARKING, why }); }
		},
	};
	return L;
}
