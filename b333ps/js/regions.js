// b333ps/js/regions.js — the three regions, and the roads between them. (Plans/B333PS_SIMULATOR_PLAN.md section 3,
// stage 6: "Three regions, unlocked in this order: Pawtucket (start), Providence, East Providence.")
// No DOM, no three.js: city.js draws and drives what this says, and a node test checks it.
//
// Each region is a map of its own (data/<id>.json, made by tools/b333ps_roads.mjs). A LINK is a road that leaves one
// map for another: drive the vehicle to its GATE and you are on that road into the other region. Home is in Pawtucket,
// so every day starts there and ends there. A region opens at a rank (owner, 2026-12-02: rank unlocks).
//
//   REGIONS[id] { name, step, hello (said on arriving), city, traffic, peds, potholes, links: [{ to, says, road, back, hint }] }
//     step      the rank step that opens it                 city      what citymap.js planCity is told about its middle
//     traffic, peds, potholes, cameras    how many of each: the region's own hazards (cameras: law.js)
//     a link:   says = the sign over it; road = the street that leaves (back = the one that comes in, if another);
//               hint = whereabouts on the map it leaves, as a share of the map's half size (x east, z south)
//   regionOpen(save, id) -> bool            neededFor(id) -> the rank's name, e.g. "Regular 1"
//   gatesOf(R, id) -> [{ to, name, says, out { x, z }, in { x, z, yaw } }]
//       out: where you drive to, to leave.   in: where (and which way) you arrive when you come FROM there
//   the trip (what crosses from one map to the next: the day so far, not the save):
//   makeTrip(from, to, day, cash, carried) -> an object to keep      readTrip(text, save) -> it, or null if it is not this day's
import { rankOf } from './day.js';
import { rankName } from './garage.js';

export const HOME = 'pawtucket';
export const REGIONS = Object.freeze({
	pawtucket: {
		name: 'Pawtucket', step: 0, hello: 'Pawtucket. Home.', city: {}, traffic: 26, peds: 24, potholes: 10, cameras: 3,
		links: [
			{ to: 'providence', says: 'I-95 South', road: 'I 95', hint: [-1, 1] },
			{ to: 'eastprov', says: 'Route 114 South', road: 'School Street', back: 'Prospect Street', hint: [0.6, 1] },
		],
	},
	// the capital: tall in the middle, busy, full of people on foot, and one-way streets (the map's own)
	providence: {
		name: 'Providence', step: 3, hello: 'Providence. Nobody here uses a blinker either.', city: { centre: 'Kennedy Plaza', downtown: 300, tall: 9 }, traffic: 36, peds: 32, potholes: 8, cameras: 7,
		links: [
			{ to: 'pawtucket', says: 'I-95 North', road: 'I 95', hint: [0.1, -1] },
			{ to: 'eastprov', says: 'I-195 East', road: 'Iway', hint: [0.95, 0.15] },
		],
	},
	// across the river: wide avenues, little traffic, and roads nobody has patched
	eastprov: {
		name: 'East Providence', step: 6, hello: 'East Providence. Mind the potholes.', city: { centre: 'City Hall', downtown: 240, tall: 0 }, traffic: 18, peds: 14, potholes: 46, cameras: 2,
		links: [
			{ to: 'providence', says: 'I-195 West', road: 'Iway', hint: [-1, -0.07] },
			{ to: 'pawtucket', says: 'Route 114 North', road: 'Pawtucket Avenue', hint: [1, -0.95] },
		],
	},
});
export const TRIP = Object.freeze({ KEY: 'b333ps_trip_v1', VERSION: 1, GATE: 9, IN: 34, OUT: 16 });

export const regionOpen = (save, id) => !!REGIONS[id] && rankOf((save && save.xp) || 0).step >= REGIONS[id].step;
export const neededFor = (id) => rankName(REGIONS[id].step);

/** Where a region's links leave its map and arrive on it. Throws if the map has no such road: the test would say so. */
export function gatesOf(R, id) {
	const ends = [];   // every dead end, with the road it ends
	R.nodes.forEach((n, i) => { if (n.out.length === 1) { const e = R.edges[n.out[0]]; ends.push({ i, n, e, leaves: !e.oneway || e.b === i, arrives: !e.oneway || e.a === i }); } });
	const pick = (road, hint, want) => {
		const hx = hint[0] * R.half[0], hz = hint[1] * R.half[1];
		const fit = ends.filter((d) => d.e.name === road && d[want]).sort((a, b) => Math.hypot(a.n.x - hx, a.n.z - hz) - Math.hypot(b.n.x - hx, b.n.z - hz))[0];
		if (!fit) throw new Error('b333ps regions: ' + id + ' has no road "' + road + '" that ' + want + ' the map');
		return fit;
	};
	/** A point `back` metres in from a dead end, in the lane that goes the way asked. */
	const along = (d, back, inward) => {
		const e = d.e, atEnd = e.b === d.i, s = Math.min(e.len * 0.6, back), at = atEnd ? e.len - s : s;
		let k = 1; while (k < e.cum.length - 1 && e.cum[k] < at) k++;
		const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (at - e.cum[k - 1]) / seg;
		let dx = (x1 - x0) / seg, dz = (z1 - z0) / seg;
		if (atEnd === inward) { dx = -dx; dz = -dz; }   // (now (dx, dz) is the way you are going: in from the edge, or out to it)
		const lane = e.oneway ? 0 : e.w / 4;            // (a two-way street: keep to the right)
		return { x: x0 + (x1 - x0) * t - dz * lane, z: z0 + (z1 - z0) * t + dx * lane, yaw: Math.atan2(dx, dz) };
	};
	return REGIONS[id].links.map((l) => {
		const o = pick(l.road, l.hint, 'leaves'), a = pick(l.back || l.road, l.hint, 'arrives'), out = along(o, TRIP.OUT, false);
		return { to: l.to, name: REGIONS[l.to].name, says: l.says, out: { x: out.x, z: out.z, yaw: out.yaw }, in: along(a, TRIP.IN, true) };
	});
}

/** The day in hand, as it was a moment ago: kept in this browser, so closing the page (or a phone dropping it) loses nothing. */
export const STAY = Object.freeze({ KEY: 'b333ps_day_v1', VERSION: 1, EVERY: 120 });
export function makeStay(region, day, cash, at, carried) { const r2 = (v) => Math.round(v * 100) / 100; return { v: STAY.VERSION, r: region, day, cash, at: [r2(at.x), r2(at.z), r2(at.yaw)], carried }; }
/** A kept day, if it is one, of this save's day, in a region the save has opened. */
export function readStay(text, save) {
	let t = null; try { t = JSON.parse(text); } catch (e) { return null; }
	if (!t || t.v !== STAY.VERSION || !REGIONS[t.r] || t.day !== save.day || typeof t.cash !== 'number' || !(t.cash >= 0) || !(t.cash < 1e9) || !t.carried || typeof t.carried !== 'object') return null;
	if (!Array.isArray(t.at) || t.at.length !== 3 || !t.at.every((n) => typeof n === 'number' && Number.isFinite(n))) return null;
	if (t.r !== HOME && !regionOpen(save, t.r)) return null;
	return { region: t.r, cash: t.cash, at: { x: t.at[0], z: t.at[1], yaw: t.at[2] }, carried: t.carried };
}
export function makeTrip(from, to, day, cash, carried) { return { v: TRIP.VERSION, from, to, day, cash, carried }; }
/** A kept trip, if it is one, for this save's day, to a region the save has opened. */
export function readTrip(text, save) {
	let t = null; try { t = JSON.parse(text); } catch (e) { return null; }
	if (!t || t.v !== TRIP.VERSION || !REGIONS[t.to] || !REGIONS[t.from] || t.to === t.from || t.day !== save.day || typeof t.cash !== 'number' || !(t.cash >= 0) || !t.carried) return null;
	if (!regionOpen(save, t.to)) return null;
	return t;
}
