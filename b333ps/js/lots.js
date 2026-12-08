// b333ps/js/lots.js — the ground each building stands on (owner, 2026-12-08: "Continue to improve the overall graphics
// & fidelity of the maps"). Until now every building stood on the same open grass. Now a house has its plot (a mown
// lawn of its own, front to back), a path from its door to the pavement and, where there is room beside it, a drive;
// a shop has paving round it out to the pavement and, where there is room behind it, a car park with its bays marked.
// A plan, not a drawing, and nothing here is solid or read by the rules: city.js lays it flat on the ground.
//
//   planLots(R, plan, { sidewalk }) -> { yards: [{ q, tone }], walks: [q], drives: [q], aprons: [q], lots: [{ q, lines: [[a, b]] }] }
//   q: four corners on the ground [[x, z] x 4], in order round it.
//
// Nothing is laid on a roadway, in water, on the railway, on a park (or any other green of the map), under another
// building, or on another building's plot. The same town gives the same plots.
import { nearest } from './roads.js';
import { bankDist } from './water.js';
import { greenAt, railDist } from './land.js';

/** Metres. YARD, LOT: how far back a plot is tried (the deepest that fits is taken). */
export const LOTS = Object.freeze({ YARD: [11, 7, 4], LOT: [16, 11, 6.5], SIDE: 0.5, TALL: 11, REACH: [7, 4, 2], FRONT: 9, DRIVE: 2.6, WALK: 0.55, BAY: 2.7, BAY_LONG: 5, STEP: 1.5 });

const BARE = ['monument', 'bridge', 'stadium'];   // (these stand on grass, or over water)
export function planLots(R, plan, { sidewalk = 3 } = {}) {
	const CELL = 40, hash = new Map(), plots = new Map(), key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
	const add = (into, o) => { const reach = Math.hypot(o.hx, o.hz) + 1; for (let gx = Math.floor((o.x - reach) / CELL); gx <= Math.floor((o.x + reach) / CELL); gx++) for (let gz = Math.floor((o.z - reach) / CELL); gz <= Math.floor((o.z + reach) / CELL); gz++) { const k = gx + ',' + gz; if (!into.has(k)) into.set(k, []); into.get(k).push(o); } };
	for (const b of [...plan.buildings, ...(plan.props || [])]) add(hash, b);
	const inBox = (o, x, z, room) => { const c = Math.cos(o.yaw), s = Math.sin(o.yaw), dx = x - o.x, dz = z - o.z; return Math.abs(dx * c - dz * s) < o.hx + room && Math.abs(dx * s + dz * c) < o.hz + room; };
	const hit = (into, x, z, room, me) => (into.get(key(x, z)) || []).some((o) => o !== me && o.own !== me && inBox(o, x, z, room));
	/** Open ground: on the map, off every roadway, dry, off the railway and off the map's own greens. */
	const open = (x, z) => {
		if (Math.abs(x) > R.half[0] - 2 || Math.abs(z) > R.half[1] - 2) return false;
		const road = nearest(R, x, z, 16); if (road && road.d < R.edges[road.e].w / 2 + 0.3) return false;
		return bankDist(R, x, z) >= 1.2 && railDist(R, x, z) >= 3 && !greenAt(R, x, z);
	};
	const out = { yards: [], walks: [], drives: [], aprons: [], lots: [] };
	const paved = (b) => b.kind !== 'decker' || b.hy * 2 > LOTS.TALL;   // (a shop, a block of flats, a named place with no model of its own: paving and a car park, not a lawn)
	for (const kind of ['shop', 'decker', 'model']) for (const b of plan.buildings) {
		if (kind === 'model' ? !b.model || BARE.includes(b.kind) : b.model || (kind === 'shop') !== paved(b)) continue;
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), P = (x, z) => [b.x + x * c + z * s, b.z - x * s + z * c];
		const quad = (x0, x1, z0, z1) => [P(x0, z0), P(x1, z0), P(x1, z1), P(x0, z1)];
		/** Is this part of its ground (in its own frame: x across it, z from its front, at -hz, to its back) free? */
		const free = (x0, x1, z0, z1, plotsToo) => {
			const nx = Math.max(1, Math.ceil((x1 - x0) / LOTS.STEP)), nz = Math.max(1, Math.ceil((z1 - z0) / LOTS.STEP));
			for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const [x, z] = P(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz); if (!open(x, z) || hit(hash, x, z, 0.3, b) || (plotsToo && hit(plots, x, z, 0.1, b))) return false; }
			return true;
		};
		/** The same, but a roadway or its pavement may be there (paving that runs under them: they are laid over it). */
		const clearOf = (x0, x1, z0, z1) => {
			const nx = Math.max(1, Math.ceil((x1 - x0) / LOTS.STEP)), nz = Math.max(1, Math.ceil((z1 - z0) / LOTS.STEP));
			for (let i = 0; i <= nx; i++) for (let j = 0; j <= nz; j++) { const [x, z] = P(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz); if (hit(hash, x, z, 0.3, b) || hit(plots, x, z, 0.1, b) || bankDist(R, x, z) < 1.2 || railDist(R, x, z) < 3 || greenAt(R, x, z)) return false; }
			return true;
		};
		const claim = (x0, x1, z0, z1) => { const [x, z] = P((x0 + x1) / 2, (z0 + z1) / 2); add(plots, { x, z, yaw: b.yaw, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, own: b }); };
		// how far its front is from the pavement of the street it faces (none, if the nearest street is not in front of it)
		let front = 0; { const n = nearest(R, b.x, b.z, 60); if (n && n.d > 0.1 && ((n.x - b.x) * -s + (n.z - b.z) * -c) / n.d > 0.75) front = Math.max(0, Math.min(LOTS.FRONT, n.d - R.edges[n.e].w / 2 - sidewalk - b.hz)) + 0.25; }
		const side = b.hx + LOTS.SIDE, f = -(b.hz + front);
		// (a landmark with a model of its own stands on paving a little wider than itself)
		if (kind === 'model') { out.aprons.push(quad(-b.hx - 1.2, b.hx + 1.2, f - 0.4, b.hz + 1.2)); continue; }
		if (kind === 'shop') {
			// (its paving reaches out to each side as far as there is room: to the pavement of a side street, or the next shop's)
			const reach = (sd) => { for (const far of LOTS.REACH) { const x0 = sd > 0 ? side : -side - far, x1 = x0 + far; if (clearOf(x0 + 0.4, x1, f, b.hz)) return far; } return 0; };
			out.aprons.push(quad(-side - reach(-1), side + reach(1), f, b.hz + LOTS.SIDE));
			for (const deep of LOTS.LOT) {
				const z0 = b.hz + LOTS.SIDE, z1 = z0 + deep; if (!free(-side, side, z0 + 0.4, z1, true)) continue;
				// its bays: a row against the building and, in a deep one, a row along the far side
				const lines = [], rows = deep >= 15 ? [[z0 + 0.5, z0 + 0.5 + LOTS.BAY_LONG], [z1 - 0.4 - LOTS.BAY_LONG, z1 - 0.4]] : [[z0 + 0.5, z0 + 0.5 + Math.min(LOTS.BAY_LONG, deep - 1.5)]];
				const n = Math.max(1, Math.floor((side * 2 - 0.8) / LOTS.BAY)), x0 = -n * LOTS.BAY / 2;
				for (const [a, e] of rows) for (let k = 0; k <= n; k++) lines.push([P(x0 + k * LOTS.BAY, a), P(x0 + k * LOTS.BAY, e)]);
				out.lots.push({ q: quad(-side, side, z0, z1), lines }); claim(-side, side, z0, z1); break;
			}
			continue;
		}
		// a house: a drive beside it where one fits (one side is tried first, by the house), a path from its door, its lawn
		for (const sd of b.tone % 2 ? [1, -1] : [-1, 1]) {
			const x0 = sd > 0 ? side : -side - LOTS.DRIVE, x1 = x0 + LOTS.DRIVE;
			if (!free(x0, x1, -b.hz, b.hz * 0.7, false) || !free(x0, x1, f + 0.6, -b.hz, false)) continue;
			out.drives.push(quad(x0, x1, f, b.hz * 0.7)); break;
		}
		if (front >= 1.2) out.walks.push(quad(-LOTS.WALK, LOTS.WALK, f, -b.hz));
		let back = 0; for (const deep of LOTS.YARD) if (free(-side, side, b.hz + 0.7, b.hz + deep, true)) { back = deep; break; }
		if (back || front >= 1.2) { out.yards.push({ q: quad(-side, side, f, b.hz + Math.max(back, LOTS.SIDE)), tone: b.tone }); if (back) claim(-side, side, b.hz + LOTS.SIDE, b.hz + back); }
	}
	return out;
}
