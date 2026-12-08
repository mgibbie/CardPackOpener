// b333ps/js/water.js — the river is water. (Owner, 2026-12-04: "make it so you can't drive on it your car should fall
// in and be submerged".) No DOM, no three.js, no physics: where the water is, and how a car goes down in it. city.js
// asks this each tick and moves the car; a node test reads it.
//
//   bankDist(R, x, z) -> metres from (x, z) to the water's edge: less than 0 in the river or a pond, by how far in it is.
//       (The rivers are as wide as the real ones, owner 2026-12-07: each point of a river's line has its own half width,
//       roads.js. The water is everything within that of the line, the width running evenly from point to point.)
//   makeWater(R, sidewalk) -> { dist(x, z) (metres to the river's middle line), edge(x, z) (bankDist), wet(x, z), dryLand(x, z) }
//       wet       in the river, and not on a road's deck across it (the roadway and the pavements beside it)
//       dryLand   well clear of the water: somewhere a car fished out can be put back
//   sinkAt(sink, t) -> { x, y, z, pitch, done }    where a car that went in at `sink` { x, y, z, yaw, vx, vz } is, t seconds on:
//       it drifts on a little the way it was going, tips nose down, and goes under
// Every number here is a first guess: nobody has played with any of it.
import { nearest } from './roads.js';
import { pondDist } from './land.js';

export const WATER = Object.freeze({
	SINK: 1.9,          // seconds from going in to being fished out
	DEPTH: 2.6,         // how far down it goes (the roof is under by about half way)
	DRIFT: 0.35,        // seconds' worth of its speed it carries on for
	PITCH: 0.42,        // how far the nose tips down (radians)
	CLEAR: 6,           // a car is put back at least this far from the water's edge
	SHORE: 0.4,         // the water starts this far inside the river's painted edge (a wheel on the mud is not in it)
});

function nearLine(x, z, line) {
	let best = Infinity;
	for (let i = 1; i < line.length; i++) { const [x0, z0] = line[i - 1], [x1, z1] = line[i], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (z - z0) * vz) / (vx * vx + vz * vz || 1))); best = Math.min(best, Math.hypot(x - x0 - vx * t, z - z0 - vz * t)); }
	return best;
}

export function bankDist(R, x, z) {
	let best = R.ponds && R.ponds.length ? pondDist(R, x, z) : Infinity;   // (a pond is water too: land.js has their outlines)
	for (const line of R.rivers) {
		// (a river nowhere near is not walked along: it is at least as far off as the box round all its water)
		if (!line.box) { let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; for (const [px, pz, h] of line) { x0 = Math.min(x0, px - h); x1 = Math.max(x1, px + h); z0 = Math.min(z0, pz - h); z1 = Math.max(z1, pz + h); } line.box = [x0, z0, x1, z1]; }
		const B = line.box, off = Math.max(B[0] - x, x - B[2], B[1] - z, z - B[3]);
		if (off > 60) { best = Math.min(best, off); continue; }
		for (let i = 1; i < line.length; i++) {
			const [x0, z0, h0] = line[i - 1], [x1, z1, h1] = line[i], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((x - x0) * vx + (z - z0) * vz) / (vx * vx + vz * vz || 1)));
			best = Math.min(best, Math.hypot(x - x0 - vx * t, z - z0 - vz * t) - (h0 + (h1 - h0) * t));
		}
	}
	return best;
}

export function makeWater(R, sidewalk = 3) {
	const dist = (x, z) => { let d = Infinity; for (const line of R.rivers) d = Math.min(d, nearLine(x, z, line)); return d; };
	const onDeck = (x, z) => { const road = nearest(R, x, z, 30); return !!road && road.d < R.edges[road.e].w / 2 + sidewalk + 0.3; };
	return {
		dist,
		edge: (x, z) => bankDist(R, x, z),
		wet: (x, z) => bankDist(R, x, z) < -WATER.SHORE && !onDeck(x, z),
		dryLand: (x, z) => bankDist(R, x, z) > WATER.CLEAR,
	};
}

export function sinkAt(s, t) {
	const k = Math.max(0, Math.min(1, t / WATER.SINK)), on = WATER.DRIFT * (1 - Math.exp(-3 * t));
	return { x: s.x + s.vx * on, y: s.y - WATER.DEPTH * k * k, z: s.z + s.vz * on, pitch: WATER.PITCH * Math.min(1, k * 2.5), done: t >= WATER.SINK };
}
