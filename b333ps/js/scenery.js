// b333ps/js/scenery.js — what makes the city look like a place and not a diagram (owner, 2026-12-03: "continue to
// graphically improve"). Drawing only: nothing here is solid, pays, or is read by the rules. city.js places it all.
//
//   buildTown(THREE, { buildings, walls, ... })     what stands in the town and the shadows it throws, a square of the map at a time
//   buildGround(THREE, layers, half)                what lies flat (the streets, the river), a square at a time
//   plantTown(R, plan, nearest, opts)               where the trees and the street lamps stand (no drawing: a plan)
//   grassMaterial(THREE, colour, across)            the ground's grass (grassSheet: its picture)
//   makeBlobs(THREE, max)                           the soft shadow under each car and each person, drawn in one go
//   makeSky(THREE)                                  a sky that is deeper overhead than at the horizon, and a few clouds
//
// Everything drawn is made by code (plan section 7): the windows and the soft shadow are small canvases.

/** A sheet of 4 x 4 windows (each cell: one bay of one floor), white wall around them: the wall's colour multiplies it. */
export function windowSheet(doc) {
	const S = 256, C = 64, cv = doc.createElement('canvas'); cv.width = cv.height = S;
	const g = cv.getContext('2d');
	g.fillStyle = '#ffffff'; g.fillRect(0, 0, S, S);
	// the wall itself: a faint line every so far up it (the boards of a triple-decker, the courses of a mill's brick),
	// each with a little shade under it. The very corner stays plain: roofs, doors and trees are coloured from it
	for (let y = 7; y < S; y += 8) { g.fillStyle = 'rgba(0, 0, 0, 0.1)'; g.fillRect(0, y, S, 1); g.fillStyle = 'rgba(0, 0, 0, 0.035)'; g.fillRect(0, (y + 1) % S, S, 2); }
	g.fillStyle = '#ffffff'; g.fillRect(0, 0, 3, 3);
	const GLASS = ['#33475c', '#2a3a4c', '#4a6580', '#33475c', '#263442', '#3d566e'];
	let s = 9; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
		const x = i * C + 17, y = j * C + 10, w = 30, h = 38;
		g.fillStyle = '#c4c4c4'; g.fillRect(x - 3, y - 3, w + 6, h + 6);                 // the frame
		g.fillStyle = '#8f8f8f'; g.fillRect(x - 5, y + h + 3, w + 10, 4);                // the sill, in shadow
		g.fillStyle = GLASS[Math.floor(r() * GLASS.length)]; g.fillRect(x, y, w, h);
		const kind = r();
		if (kind < 0.3) { g.fillStyle = '#b9b3a2'; g.fillRect(x, y, w, 8 + Math.floor(r() * 14)); }           // a blind, part way down
		else if (kind < 0.42) { g.fillStyle = '#d8c98a'; g.fillRect(x, y, w, h); g.fillStyle = '#b9b3a2'; g.fillRect(x, y, 7, h); g.fillRect(x + w - 7, y, 7, h); }   // a lamp on, curtains
		g.fillStyle = 'rgba(255, 255, 255, 0.16)'; g.beginPath(); g.moveTo(x, y + h); g.lineTo(x + w * 0.45, y); g.lineTo(x + w * 0.75, y); g.lineTo(x + w * 0.3, y + h); g.fill();   // the sky on the glass
		g.fillStyle = '#c4c4c4'; g.fillRect(x, y + h / 2 - 1, w, 3);                    // the sash
	}
	return cv;
}

/**
 * The same windows after dark: black, but for the ones with a light on behind them (laid over the wall as its glow,
 * so it must line up with windowSheet's windows, pane for pane).
 */
export function glowSheet(doc) {
	const S = 256, C = 64, cv = doc.createElement('canvas'); cv.width = cv.height = S;
	const g = cv.getContext('2d');
	g.fillStyle = '#000000'; g.fillRect(0, 0, S, S);
	let s = 77; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	const WARM = ['#ffd27a', '#ffc45e', '#ffe2a6', '#ffcf70', '#ffd98c', '#bfd8ff'];   // (lamps, mostly: and here and there the blue of a television)
	for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
		const x = i * C + 17, y = j * C + 10, w = 30, h = 38, lit = r() < 0.44, tone = WARM[Math.floor(r() * WARM.length)];
		if (!lit) continue;
		g.fillStyle = tone; g.fillRect(x, y, w, h);
		g.fillStyle = 'rgba(0, 0, 0, 0.35)'; g.fillRect(x, y, 5, h); g.fillRect(x + w - 5, y, 5, h);   // the curtains, darker
		g.fillStyle = '#000000'; g.fillRect(x, y + h / 2 - 1, w, 3);                                     // the sash, against the light
	}
	return cv;
}

/** The corners of the smallest outline round some points on the ground [[x, z] ...], in order. */
function hullOf(pts) {
	const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]), cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], hi = [];
	for (const q of p) { while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
	for (const q of p.reverse()) { while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], q) <= 1e-9) hi.pop(); hi.push(q); }
	return [...lo.slice(0, -1), ...hi.slice(0, -1)];
}

/** The map cut into n x n squares: which square a point is in (0 .. n*n-1). */
const squareOf = (half, n) => (x, z) => Math.max(0, Math.min(n - 1, Math.floor((x + half[0]) / (half[0] * 2) * n))) + n * Math.max(0, Math.min(n - 1, Math.floor((z + half[1]) / (half[1] * 2) * n)));

import { alone, heightOf, dress, stripes } from './fronts.js';
import { cellOf, cellsAcross, kindOf, lampSheet, tradeWindow, windowsSheet } from './shopwindows.js';
import { shaper } from './shapes.js';
import { modelOf } from './landmarks.js';
import { drawHome } from './homes.js';
import { bankDist } from './water.js';
import { dressLand, greenAt, railDist } from './land.js';
/**
 * Everything that stands in the town, and the shadows it throws. The map is cut into squares, and each square is two
 * meshes: what is solid in it (the walls with their rows of windows, the roofs, the shop fronts and porches, the river's
 * banks and the bridges' rails), and its shadows on the ground. Only the squares in view and inside the fog are drawn:
 * a phone, and a test machine with no graphics card, draw a fraction of the town and not all of it.
 *   buildings [{ x, z, yaw, hx, hy, hz, tone, kind, name }]   walls [{ x, z, yaw, hx, hy, hz, kind }]   (citymap.js)
 *   look { body(b), front(b), roof(b), wall(w), door?(b) -> a colour or null, awning?(b) } -> colours      floor: a storey's height      sun { x, y, z }
 * -> { group, squares: [{ solid, shade, x, z, r }], material, shadeMaterial, sheet, show(x, z, far) }
 * A wall has whole windows: as many bays as fit, a row a floor. Where two shadows cross the ground is darkened once
 * (the stencil: the page's renderer is made with one).
 */
/** How brightly the shop windows are lit from inside, by day and after dark. */
export const LIT = Object.freeze({ DAY: 0.28, NIGHT: 0.85 });
/** Whatever stands on the ground is darker where it meets it (each corner under UNDER metres up is SHADE as bright): a wall, a trunk, a post. */
export const FOOT = Object.freeze({ UNDER: 0.3, SHADE: 0.78 });
export function buildTown(THREE, { buildings, props = [], walls = [], trees = [], lamps = [], bits = [], half, look, floor, sun, n = 5, y = 0.085 }, doc = globalThis.document) {
	const BAY = 3.2, W = [0, 0], col = new THREE.Color(), at = squareOf(half, n), kx = -sun.x / sun.y, kz = -sun.z / sun.y;
	const bins = []; for (let i = 0; i < n * n; i++) bins.push({ pos: [], nor: [], uv: [], col: [], shade: [], fpos: [], fnor: [], fuv: [] });
	let into = bins[0], ref = [0, 0, 0], doors = 0, awnings = 0;
	// a triangle, facing away from `ref` (a point inside whatever it is a face of)
	const tri = (a, b, c, ua, ub, uc) => {
		let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
		const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
		if (nx * ((a[0] + b[0] + c[0]) / 3 - ref[0]) + ny * ((a[1] + b[1] + c[1]) / 3 - ref[1]) + nz * ((a[2] + b[2] + c[2]) / 3 - ref[2]) < 0) { [b, c] = [c, b]; [ub, uc] = [uc, ub]; nx = -nx; ny = -ny; nz = -nz; }
		for (const [p, u] of [[a, ua], [b, ub], [c, uc]]) { into.pos.push(p[0], p[1], p[2]); into.nor.push(nx, ny, nz); into.uv.push(u[0], u[1]); const k = p[1] < FOOT.UNDER ? FOOT.SHADE : 1; into.col.push(col.r * k, col.g * k, col.b * k); }
	};
	const quad = (a, b, c, d, ua = W, ub = W, uc = W, ud = W) => { tri(a, b, c, ua, ub, uc); tri(a, c, d, ua, uc, ud); };
	/** A box (no underside), its middle at (cx, cy, cz), turned by yaw. */
	const box = (cx, cy, cz, yaw, sx, sy, sz) => {
		const c = Math.cos(yaw), s = Math.sin(yaw), P = (x, yy, z) => [cx + x * c + z * s, cy + yy, cz - x * s + z * c], hx = sx / 2, hy = sy / 2, hz = sz / 2;
		ref = [cx, cy, cz];
		const A = P(-hx, -hy, -hz), B = P(hx, -hy, -hz), C = P(hx, -hy, hz), D = P(-hx, -hy, hz), E = P(-hx, hy, -hz), F = P(hx, hy, -hz), G = P(hx, hy, hz), H = P(-hx, hy, hz);
		quad(A, B, F, E); quad(B, C, G, F); quad(C, D, H, G); quad(D, A, E, H); quad(E, F, G, H);
	};
	let windows = 0;
	/** A stretch of shop window on building b's front: from x0 to x1 along it, y0 to y1 up it, `out` metres off its wall. gap: how far either side of the middle is left for a door. */
	// panes: where each building's are in its square, so a shop can be given another trade once its sign is known (trade)
	const panes = new Map();
	const show = (b, x0, x1, y0, y1, out, { gap = 0, eats = false, units = 0, z = null, kind: only = null } = {}) => {
		if (z != null) out = z - b.hz;   // (a landmark's own front may stand before or behind its plot's edge. only: what it sells, said outright)
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), P = (x, yy) => [b.x + x * c - (b.hz + out) * s, yy, b.z - x * s - (b.hz + out) * c], mine = []; panes.set(b, { bin: into, list: mine }); let i = 0;
		for (const [a, e] of gap > 0 ? [[x0, -gap], [gap, x1]] : [[x0, x1]]) if (e - a > 0.6) for (const [l, r] of cellsAcross(a, e)) {
			// (seen from the street its right-hand end is on the left: the picture runs the other way)
			// (units: a plaza is several shops side by side, each so many panes wide)
			const kind = only || kindOf(units ? { ...b, tone: b.tone + Math.floor(i / units) } : b, eats), [u0, v0, u1, v1] = cellOf(kind, i); mine.push([into.fpos.length / 3, i++, (l + r) / 2]); const A = P(r, y0), B = P(l, y0), C = P(l, y1), D = P(r, y1); windows++;
			for (const [p, u, v] of [[A, u0, v0], [B, u1, v0], [C, u1, v1], [A, u0, v0], [C, u1, v1], [D, u0, v1]]) { into.fpos.push(p[0], p[1], p[2]); into.fnor.push(-s, 0, -c); into.fuv.push(u, v); }
		}
	};
	const kit = { col, box, quad, tri, show, ref: (x, yy, z) => { ref = [x, yy, z]; } };
	const shadeOf = (b, h) => {   // its shadow: its outline, dragged along the ground away from the sun
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), dx = kx * h, dz = kz * h, Q = [[-b.hx, -b.hz], [b.hx, -b.hz], [b.hx, b.hz], [-b.hx, b.hz]].map(([x, z]) => [b.x + x * c + z * s, b.z - x * s + z * c]), far = Q.map(([x, z]) => [x + dx, z + dz]);
		// (the outline and where it is dragged to make a six-sided patch: the hull of the eight corners, in four triangles)
		const st = (a, e, f) => into.shade.push(a[0], y, a[1], e[0], y, e[1], f[0], y, f[1]), hull = hullOf([...Q, ...far]);
		for (let i = 1; i + 1 < hull.length; i++) st(hull[0], hull[i], hull[i + 1]);
	};
	let models = 0, homes = 0;
	// (a landmark that has a model of its own, landmarks.js: drawn as what it is, not as a block. props: the ones nothing can hit)
	for (const b of [...buildings, ...props]) {
		const M = modelOf(b); if (!M) continue;
		into = bins[at(b.x, b.z)]; M.draw(shaper(kit, b, M.shrink || 1), b); models++;
		for (const sh of M.shade ? M.shade(b) : [{ ...b, h: b.hy * 2 }]) shadeOf(sh, sh.h);
	}
	for (const b of buildings) {
		if (modelOf(b)) continue;
		into = bins[at(b.x, b.z)];
		// (an ordinary building with a style of its own, homes.js: a triple-decker with its porches, a Cape, a plaza. A
		// restaurant keeps the look of the place it is, fronts.js)
		if (b.style && !(look.style && look.style(b))) { const got = drawHome(shaper(kit, b), b); if (got) { doors += got.door; homes++; shadeOf(b, b.hy * 2); continue; } }
		// (a restaurant has a look of its own, fronts.js: one that stands alone is one storey with its own roof and plain walls)
		const sty = look.style ? look.style(b) : null, own = alone(sty);
		const c = Math.cos(b.yaw), s = Math.sin(b.yaw), P = (x, yy, z) => [b.x + x * c + z * s, yy, b.z - x * s + z * c], h = heightOf(sty, b), decker = b.kind === 'decker';
		// the walls, with their windows
		col.set(own ? sty.wall || '#d8d2c4' : sty && sty.body ? sty.body : look.body(b)); ref = [b.x, h / 2, b.z];
		const rows = own ? 0 : Math.max(1, Math.round(h / floor)), u0 = (b.tone % 4) / 4, v0 = ((b.tone * 3) % 4) / 4;
		for (const [x0, z0, x1, z1] of [[b.hx, -b.hz, -b.hx, -b.hz], [-b.hx, b.hz, b.hx, b.hz], [-b.hx, -b.hz, -b.hx, b.hz], [b.hx, b.hz, b.hx, -b.hz]]) {
			const bays = own ? 0 : Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / BAY));
			quad(P(x0, 0, z0), P(x1, 0, z1), P(x1, h, z1), P(x0, h, z0), [u0, v0], [u0 + bays / 4, v0], [u0 + bays / 4, v0 + rows / 4], [u0, v0 + rows / 4]);
		}
		// the roof: a triple-decker's is pitched (its ridge along the building), any other is a flat cap that overhangs
		col.set(look.roof(b));
		if (own) { /* (fronts.js draws it) */ } else if (decker) {
			const rx = b.hx + 0.3, rz = b.hz + 0.3, A = P(-rx, h, -rz), B = P(rx, h, -rz), C = P(rx, h, rz), D = P(-rx, h, rz), E = P(-rx, h + 2.2, 0), F = P(rx, h + 2.2, 0);
			ref = [b.x, h + 0.5, b.z]; quad(A, B, F, E); quad(D, C, F, E); tri(A, D, E, W, W, W); tri(B, C, F, W, W, W);
		} else box(b.x, h + 0.2, b.z, b.yaw, b.hx * 2 + 0.5, 0.4, b.hz * 2 + 0.5);
		// the front, at street level: a shop's window band, a triple-decker's porch
		col.set(look.front(b));
		if (sty) dress(kit, b, sty, h);
		else { const fz = b.hz + 0.12, fh = decker ? h : 2.6; box(b.x - Math.sin(b.yaw) * fz, fh / 2, b.z - Math.cos(b.yaw) * fz, b.yaw, b.hx * (decker ? 1.1 : 1.84), fh, 0.3); if (b.kind === 'shop' && !b.name) show(b, -b.hx * 0.92, b.hx * 0.92, 0.12, 2.56, 0.29, { gap: 0.56 }); }
		// a door in the middle of the front (a restaurant's is city.js's own: look.door says none); a shop also has an awning
		// over its pavement and, if its roof has the room, a box of machinery on it
		{
			const door = look.door ? look.door(b) : null, fz = b.hz + 0.28, fx0 = -Math.sin(b.yaw), fz0 = -Math.cos(b.yaw);
			if (door) { doors++; col.set(door); ref = [b.x, 1, b.z]; quad(P(-0.5, 0.04, -fz), P(0.5, 0.04, -fz), P(0.5, 2.1, -fz), P(-0.5, 2.1, -fz)); }
			const bands = sty ? stripes(sty) : null;
			if (!decker && look.awning && (!sty || bands.length)) {
				awnings++; col.set(sty ? bands[0] : look.awning(b));
				const w = b.hx * 0.92, y0 = 2.72, y1 = 2.98, z0 = -(b.hz + 0.2), z1 = -(b.hz + 1.35);   // (it slopes down toward the street)
				const A = P(-w, y1, z0), B = P(w, y1, z0), C = P(w, y0, z1), D = P(-w, y0, z1), E = P(-w, y0 - 0.16, z1), F = P(w, y0 - 0.16, z1);
				ref = [b.x + fx0 * (b.hz + 0.7), 2.5, b.z + fz0 * (b.hz + 0.7)];
				if (bands && bands.length > 1) {   // (a striped awning: bands of its colours, each about a metre)
					const n = Math.max(bands.length, Math.round(w * 2 / 1.1)), L = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1], p[2] + (q[2] - p[2]) * t];
					for (let k = 0; k < n; k++) { col.set(bands[k % bands.length]); const t0 = k / n, t1 = (k + 1) / n; quad(L(A, B, t0), L(A, B, t1), L(D, C, t1), L(D, C, t0)); quad(L(D, C, t0), L(D, C, t1), L(E, F, t1), L(E, F, t0)); }
					col.set(bands[0]);
				} else { quad(A, B, C, D); quad(D, C, F, E); }
				ref = [b.x + fx0 * (b.hz + 0.7), 3.4, b.z + fz0 * (b.hz + 0.7)]; quad(A, B, F, E);   // (its underside, seen from the pavement)
				if (!own && b.hx > 4.5 && b.hz > 4.5) { col.set('#7b8087'); box(b.x + Math.cos(b.yaw) * ((b.tone % 3) - 1) * b.hx * 0.4, h + 0.4 + 0.45, b.z + Math.cos(b.yaw + 1) * b.hz * 0.3, b.yaw, 1.7, 0.9, 1.2); }
			}
		}
		shadeOf(b, h);
	}
	// the trees (plantTown): a trunk and a crown of a few flat faces, a pine or a round one; and its shadow
	const TRUNK = '#6b4a32', LEAF = ['#4f8a3c', '#5d9a45', '#3f7a3a', '#6aa24a', '#477f4f'];
	const ringOf = (cx, cy, cz, r, sides, turn) => { const out = []; for (let i = 0; i < sides; i++) { const a = turn + i / sides * Math.PI * 2; out.push([cx + Math.sin(a) * r, cy, cz + Math.cos(a) * r]); } return out; };
	const cone = (ring, tip) => { for (let i = 0; i < ring.length; i++) tri(ring[i], ring[(i + 1) % ring.length], tip, W, W, W); };
	for (const t of trees) {
		into = bins[at(t.x, t.z)];
		const s = t.s, turn = t.tone * 1.7;
		// (few faces: there are a thousand of them. The trunk is three-sided and has no top: the crown sits on it)
		col.set(TRUNK); { const foot = ringOf(t.x, 0, t.z, 0.2 * s, 3, turn), head = ringOf(t.x, 1.7 * s, t.z, 0.16 * s, 3, turn); ref = [t.x, 0.8 * s, t.z]; for (let i = 0; i < 3; i++) quad(foot[i], foot[(i + 1) % 3], head[(i + 1) % 3], head[i]); }
		col.set(LEAF[t.tone % LEAF.length]);
		if (t.tone % 3 === 0) {   // a pine: two cones, one over the other
			ref = [t.x, 2.2 * s, t.z]; cone(ringOf(t.x, 1.3 * s, t.z, 1.7 * s, 5, turn), [t.x, 3.9 * s, t.z]);
			ref = [t.x, 3.6 * s, t.z]; cone(ringOf(t.x, 2.9 * s, t.z, 1.2 * s, 4, turn + 0.6), [t.x, 5.2 * s, t.z]);
		} else {                   // a round one: a ring of six, drawn up to a point above and in to one below
			const ring = ringOf(t.x, 2.7 * s, t.z, 1.9 * s, 5, turn); ref = [t.x, 2.9 * s, t.z];
			cone(ring, [t.x, 4.9 * s, t.z]); cone(ring, [t.x, 2.0 * s, t.z]);
		}
		const sh = ringOf(t.x + kx * 2.8 * s, y, t.z + kz * 2.8 * s, 1.8 * s, 5, turn);
		for (let i = 1; i < 4; i++) into.shade.push(sh[0][0], y, sh[0][2], sh[i][0], y, sh[i][2], sh[i + 1][0], y, sh[i + 1][2]);
	}
	// the street lamps: a post at the kerb, an arm out over the road, the lamp at its end
	for (const l of lamps) {
		into = bins[at(l.x, l.z)];
		const fx = Math.sin(l.yaw), fz = Math.cos(l.yaw);
		col.set('#4a4f57'); { const foot = ringOf(l.x, 0, l.z, 0.11, 3, l.yaw), head = ringOf(l.x, 6.2, l.z, 0.08, 3, l.yaw); ref = [l.x, 3, l.z]; for (let i = 0; i < 3; i++) quad(foot[i], foot[(i + 1) % 3], head[(i + 1) % 3], head[i]); }
		box(l.x + fx * 0.8, 6.15, l.z + fz * 0.8, l.yaw, 0.1, 0.1, 1.7);
		col.set('#f6f0cf'); box(l.x + fx * 1.6, 6.05, l.z + fz * 1.6, l.yaw, 0.34, 0.14, 0.62);
	}
	// what stands on the land (land.js): a cemetery's headstones, a park's benches, the reeds and rocks at a pond's
	// edge, a playing field's goals. Small things, a few faces each
	const STONE = ['#b9bbb6', '#9ea19c', '#c9c6ba', '#8f928e'];
	for (const q of bits) {
		into = bins[at(q.x, q.z)];
		const s = q.s || 1, fx = Math.sin(q.yaw), fz = Math.cos(q.yaw), rx = Math.cos(q.yaw), rz = -Math.sin(q.yaw);   // (f: the way it faces; r: to its right)
		if (q.k === 'stone') {
			col.set(STONE[(q.v || 0) % 4]);
			if (q.v === 2) { box(q.x, 0.65 * s, q.z, q.yaw, 0.16, 1.3 * s, 0.16); box(q.x, 0.95 * s, q.z, q.yaw, 0.62 * s, 0.15, 0.15); }   // a cross
			else if (q.v === 3) { box(q.x, 0.2, q.z, q.yaw, 0.7, 0.4, 0.7); box(q.x, 0.4 + 0.9 * s, q.z, q.yaw, 0.36, 1.8 * s, 0.36); }           // a pillar on a block
			else { box(q.x, 0.42 * s, q.z, q.yaw, 0.72 * s, 0.84 * s, 0.2); if (q.v === 1) box(q.x, 0.9 * s, q.z, q.yaw, 0.44 * s, 0.14, 0.2); }  // a slab (one with a shoulder)
		} else if (q.k === 'bench') {
			col.set('#7a5a3c'); box(q.x, 0.46, q.z, q.yaw, 1.7, 0.08, 0.46); box(q.x - fx * 0.24, 0.8, q.z - fz * 0.24, q.yaw, 1.7, 0.36, 0.07);
			col.set('#3b3f46'); for (const e of [-0.7, 0.7]) box(q.x + rx * e, 0.22, q.z + rz * e, q.yaw, 0.08, 0.44, 0.42);
		} else if (q.k === 'reed') {
			for (let k = 0; k < 5; k++) {
				const a = q.yaw + k * 1.26, d = 0.28 * s * (k % 2 ? 1 : 0.5), bx = q.x + Math.sin(a) * d, bz = q.z + Math.cos(a) * d, h = (1.1 + ((k * 7) % 5) * 0.2) * s, tx = bx + Math.sin(a) * 0.22 * s, tz = bz + Math.cos(a) * 0.22 * s;
				col.set(k % 2 ? '#7c9a4c' : '#6a8a42'); ref = [bx, h / 2, bz]; cone(ringOf(bx, 0, bz, 0.07, 3, a), [tx, h, tz]);
				if (k % 2 === 0) { col.set('#6b4a2c'); box(tx, h + 0.1, tz, a, 0.1, 0.3, 0.1); }   // (a cattail's head)
			}
		} else if (q.k === 'rock') {
			col.set(STONE[Math.floor(s * 10) % 4]); ref = [q.x, 0.1, q.z]; cone(ringOf(q.x, 0, q.z, 0.85 * s, 5, q.yaw), [q.x + fx * 0.2, 0.62 * s, q.z + fz * 0.2]);
			ref = [q.x + rx * 0.8 * s, 0.1, q.z + rz * 0.8 * s]; cone(ringOf(q.x + rx * 0.8 * s, 0, q.z + rz * 0.8 * s, 0.45 * s, 4, q.yaw + 1), [q.x + rx * 0.8 * s, 0.34 * s, q.z + rz * 0.8 * s]);
		} else if (q.k === 'goal') {
			col.set('#f1f2ee'); for (const e of [-1.7, 1.7]) { box(q.x + rx * e, 1, q.z + rz * e, q.yaw, 0.1, 2, 0.1); box(q.x + rx * e - fx * 0.5, 0.5, q.z + rz * e - fz * 0.5, q.yaw, 0.06, 1, 0.06); }
			box(q.x, 2, q.z, q.yaw, 3.5, 0.1, 0.1); box(q.x - fx * 0.5, 1, q.z - fz * 0.5, q.yaw, 3.5, 0.06, 0.06);
		} else if (q.k === 'uprights') {
			col.set('#e8c93a'); box(q.x - fx * 0.6, 1.5, q.z - fz * 0.6, q.yaw, 0.16, 3, 0.16); box(q.x - fx * 0.6, 3, q.z - fz * 0.6, q.yaw, 3.6, 0.14, 0.14);
			for (const e of [-1.75, 1.75]) box(q.x + rx * e - fx * 0.6, 5, q.z + rz * e - fz * 0.6, q.yaw, 0.12, 4, 0.12);
		} else if (q.k === 'hoop') {
			col.set('#5f656d'); box(q.x - fx * 0.5, 1.6, q.z - fz * 0.5, q.yaw, 0.14, 3.2, 0.14);
			col.set('#f1f2ee'); box(q.x - fx * 0.3, 3.2, q.z - fz * 0.3, q.yaw, 1.5, 0.95, 0.06);
			col.set('#e2622b'); box(q.x + fx * 0.02, 2.95, q.z + fz * 0.02, q.yaw, 0.46, 0.05, 0.46);
		} else if (q.k === 'stop') {
			// a backstop: a tall fence behind home plate, a wing to each side
			col.set('#9aa0a6'); box(q.x - fx * 1.6, 1.9, q.z - fz * 1.6, q.yaw, 3.2, 3.8, 0.08);
			for (const e of [-1, 1]) box(q.x + rx * e * 2.6 - fx * 0.75, 1.9, q.z + rz * e * 2.6 - fz * 0.75, q.yaw - e * 0.9, 2.8, 3.8, 0.08);
		} else if (q.k === 'fence') {
			// a length of iron fence (q.yaw: the way it runs), a stone post at its far end
			col.set('#2b2f33'); box(q.x, 1.05, q.z, q.yaw, 0.05, 0.07, s); box(q.x, 0.25, q.z, q.yaw, 0.05, 0.07, s);
			for (let k = 0, n = Math.max(2, Math.round(s / 1.7)); k < n; k++) { const o = (k + 0.5) / n * s - s / 2; box(q.x + fx * o, 0.6, q.z + fz * o, q.yaw, 0.05, 1.2, 0.05); }
			col.set('#a9a59b'); box(q.x + fx * s / 2, 0.7, q.z + fz * s / 2, q.yaw, 0.34, 1.4, 0.34);
		} else if (q.k === 'duck') {
			col.set(q.v ? '#6f6a5c' : '#8a6f4e'); box(q.x, 0.13, q.z, q.yaw, 0.26, 0.2, 0.5); box(q.x - fx * 0.27, 0.2, q.z - fz * 0.27, q.yaw, 0.16, 0.14, 0.12);
			col.set(q.v ? '#2f6b4a' : '#7a6044'); box(q.x + fx * 0.24, 0.34, q.z + fz * 0.24, q.yaw, 0.15, 0.26, 0.16);
			col.set('#e0a030'); box(q.x + fx * 0.37, 0.36, q.z + fz * 0.37, q.yaw, 0.09, 0.05, 0.1);
		} else if (q.k === 'pole' || q.k === 'mast') {
			// a wire: a thin strip seen from either side, from (ax, az) to (bx, bz) at height h
			const wire = (ax, az, bx, bz, h, sag = 0) => { const mx = (ax + bx) / 2, mz = (az + bz) / 2, A0 = [ax, h, az], A1 = [ax, h + 0.05, az], M0 = [mx, h - sag, mz], M1 = [mx, h - sag + 0.05, mz], B0 = [bx, h, bz], B1 = [bx, h + 0.05, bz]; for (const o of [1, -1]) { ref = [mx + rx * o, h, mz + rz * o]; quad(A0, M0, M1, A1); quad(M0, B0, B1, M1); } };
			if (q.k === 'pole') {
				// (q.yaw: the way its street runs; its arm lies across that)
				col.set('#6b5440'); { const foot = ringOf(q.x, 0, q.z, 0.14, 3, q.yaw), head = ringOf(q.x, 8.3, q.z, 0.1, 3, q.yaw); ref = [q.x, 4, q.z]; for (let i = 0; i < 3; i++) quad(foot[i], foot[(i + 1) % 3], head[(i + 1) % 3], head[i]); }
				box(q.x, 7.7, q.z, q.yaw, 1.9, 0.1, 0.1);
				if (q.v === 0) { col.set('#8d939a'); box(q.x + rx * 0.4, 6.7, q.z + rz * 0.4, q.yaw, 0.42, 0.8, 0.42); }   // (a transformer on one pole in four)
				if (q.to) { col.set('#22252a'); for (const o of [-0.85, 0.85]) wire(q.x + rx * o, q.z + rz * o, q.to[0] + rx * o, q.to[1] + rz * o, 7.78, 0.45); }
			} else {
				// (q.yaw: towards the track; the arm reaches q.s over it)
				col.set('#7d848b'); box(q.x, 3.9, q.z, q.yaw, 0.22, 7.8, 0.22); box(q.x + fx * q.s / 2, 7, q.z + fz * q.s / 2, q.yaw, 0.1, 0.1, q.s + 0.6); box(q.x + fx * q.s / 2, 7.5, q.z + fz * q.s / 2, q.yaw, 0.06, 0.06, q.s + 0.2);
				if (q.to) { col.set('#22252a'); wire(q.x + fx * q.s, q.z + fz * q.s, q.to[0], q.to[1], 6.5, 0.2); }
			}
		} else if (q.k === 'hydrant') {
			col.set('#c23b2e'); box(q.x, 0.33, q.z, q.yaw, 0.26, 0.66, 0.26); box(q.x, 0.45, q.z, q.yaw, 0.5, 0.14, 0.14); col.set('#e9e4d6'); box(q.x, 0.72, q.z, q.yaw, 0.2, 0.12, 0.2);
		} else if (q.k === 'net') {
			col.set('#2f3640'); box(q.x, 0.45, q.z, q.yaw, s * 2 + 0.6, 0.9, 0.05); col.set('#f1f2ee'); box(q.x, 0.93, q.z, q.yaw, s * 2 + 0.6, 0.07, 0.07);
		}
	}
	for (const w of walls) { into = bins[at(w.x, w.z)]; col.set(look.wall(w)); box(w.x, w.hy, w.z, w.yaw, w.hx * 2, w.hy * 2, w.hz * 2); }
	const sheet = windowSheet(doc), tex = new THREE.CanvasTexture(sheet); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	// (after dark some of the windows are lit: the same sheet with only those on it, added to the wall. Black by day)
	const lit = new THREE.CanvasTexture(glowSheet(doc)); lit.wrapS = lit.wrapT = THREE.RepeatWrapping; lit.colorSpace = THREE.SRGBColorSpace;
	const material = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, emissive: '#000000', emissiveMap: lit });
	const shadeMaterial = new THREE.MeshBasicMaterial({
		color: '#0b1020', transparent: true, opacity: SHADE, depthWrite: false, side: THREE.DoubleSide,
		stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.ReplaceStencilOp,
	});
	// (the shop windows, shopwindows.js: lit from inside, a little by day and brightly after dark)
	const pane = windows ? windowsSheet(doc) : null, paneTex = (cv) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
	const frontMaterial = windows ? new THREE.MeshLambertMaterial({ map: paneTex(pane), emissive: '#000000', emissiveMap: paneTex(lampSheet(doc)) }) : null;
	if (frontMaterial) frontMaterial.emissive.setScalar(LIT.DAY);
	const group = new THREE.Group(), squares = [];
	for (const bin of bins) {
		if (!bin.pos.length) continue;
		const geo = new THREE.BufferGeometry();
		geo.setAttribute('position', new THREE.Float32BufferAttribute(bin.pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(bin.nor, 3));
		geo.setAttribute('uv', new THREE.Float32BufferAttribute(bin.uv, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(bin.col, 3));
		geo.computeBoundingSphere();
		const solid = new THREE.Mesh(geo, material); group.add(solid);
		let shade = null;
		if (bin.shade.length) { const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(bin.shade, 3)); sg.computeBoundingSphere(); shade = new THREE.Mesh(sg, shadeMaterial); shade.renderOrder = 1; group.add(shade); }
		let front = null;
		if (bin.fpos.length) { const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(bin.fpos, 3)); fg.setAttribute('normal', new THREE.Float32BufferAttribute(bin.fnor, 3)); fg.setAttribute('uv', new THREE.Float32BufferAttribute(bin.fuv, 2)); fg.computeBoundingSphere(); front = new THREE.Mesh(fg, frontMaterial); group.add(front); bin.front = front; }
		const bs = geo.boundingSphere; squares.push({ solid, shade, front, x: bs.center.x, z: bs.center.z, r: bs.radius + (shade ? 20 : 0) });
	}
	return {
		group, squares, material, shadeMaterial, frontMaterial, sheet, pane, windows, models, homes, buildings: buildings.length, trees: trees.length, lamps: lamps.length, bits: bits.length, doors, awnings,
		/** Where each street lamp's light is (scenery's evening hangs a glow there). */
		heads: lamps.map((l) => ({ x: l.x + Math.sin(l.yaw) * 1.6, y: 5.92, z: l.z + Math.cos(l.yaw) * 1.6 })),
		/** The real shops whose boards hang on building b [{ kind, slot, of }] (business.js): each one's stretch of window shows its trade. */
		trade(b, shops) {
			const q = panes.get(b); if (!q || !q.bin.front || !shops.length) return [];
			const uv = q.bin.front.geometry.attributes.uv, now = [];
			for (const [at, i, x] of q.list) {
				const at0 = (t) => Math.abs((t.slot - (t.of - 1) / 2) * b.hx * 2 / t.of - x), t = shops.reduce((a, e) => (at0(e) < at0(a) ? e : a)), kind = tradeWindow(t.kind, b.tone + t.slot), [u0, v0, u1, v1] = cellOf(kind, i); now.push(kind);
				[[u0, v0], [u1, v0], [u1, v1], [u0, v0], [u1, v1], [u0, v1]].forEach(([u, v], k) => uv.setXY(at + k, u, v));
			}
			uv.needsUpdate = true; return now;
		},
		/** How much the windows glow, 0 (day) to 1. */
		glow(k) { const q = Math.max(0, Math.min(1, k)); material.emissive.setScalar(q); if (frontMaterial) frontMaterial.emissive.setScalar(LIT.DAY + (LIT.NIGHT - LIT.DAY) * q); },
		/** Once a frame: only the squares within `far` of (x, z) are drawn (and, of those, three.js draws the ones in view). */
		show(x, z, far) { for (const q of squares) { const on = Math.hypot(q.x - x, q.z - z) - q.r < far; q.solid.visible = on; if (q.shade) q.shade.visible = on; if (q.front) q.front.visible = on; } },
	};
}

/**
 * What lies flat on the ground (the river, the pavements, the streets, their paint, the potholes), cut into the same
 * squares: one mesh a square, each thing in its own colour. layers: [{ arr (triangles: x, y, z ...), colour, kind? }].
 * kind says what its surface is like, drawn by where on the map each point of it is (no more triangles for it):
 *   GROUND.PLAIN as it is · GRASS a lawn's speckle, and patches of it paler · ROAD the grain of tarmac, and patches of it darker and lighter · WALK paving slabs ·
 *   WATER ripples that move, with the light on them
 * -> { group, squares, material, show(x, z, far), tick(t) (once a frame: the water moves), detail() }
 */
export const GROUND = Object.freeze({ PLAIN: 0, GRASS: 0.3, ROAD: 1, WALK: 2, WATER: 3, GRAIN: 4.8, PATCH: 34, SLAB: 3, RIPPLE: 17, CRACK: 19, STAIN: 31 });   // (the last six: metres a tile of each picture covers)
/** The pictures the ground's detail is read from: grain (red: tarmac's speckle; green: big soft patches; blue: ripples), and paving slabs. */
export function groundSheets(doc = globalThis.document) {
	const N = 128, grain = doc.createElement('canvas'); grain.width = grain.height = N;
	const g = grain.getContext('2d'), img = g.createImageData(N, N), d = img.data;
	let s = 99; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	// (waves that fit the tile a whole number of times: the picture meets itself at its edges)
	const waves = (n, lo, hi) => Array.from({ length: n }, () => ({ kx: Math.round(lo + r() * (hi - lo)) * (r() < 0.5 ? -1 : 1), ky: Math.round(lo + r() * (hi - lo)) * (r() < 0.5 ? -1 : 1), ph: r() * 6.283, a: 0.6 + r() * 0.4 }));
	const soft = waves(6, 1, 3), rip = waves(7, 2, 6), sum = (W, x, y) => { let v = 0, tot = 0; for (const w of W) { v += w.a * Math.sin(6.283 * (w.kx * x + w.ky * y) / N + w.ph); tot += w.a; } return v / tot; };
	for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
		const o = (y * N + x) * 4, ripple = sum(rip, x, y);
		d[o] = Math.round(255 * (0.5 + (r() - 0.5) * 0.9));
		d[o + 1] = Math.round(255 * (0.5 + 0.5 * sum(soft, x, y)));
		d[o + 2] = Math.round(255 * Math.pow(Math.max(0, 0.5 + 0.9 * ripple), 1.6) / Math.pow(1.4, 1.6));
		d[o + 3] = 255;
	}
	g.putImageData(img, 0, 0);
	const M = 64, slab = doc.createElement('canvas'); slab.width = slab.height = M;
	const q = slab.getContext('2d'), tones = ['#ffffff', '#f3f3f3', '#f8f8f8', '#ededed'];
	for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { q.fillStyle = tones[j * 2 + i]; q.fillRect(i * 32, j * 32, 32, 32); q.fillStyle = '#b4b4b4'; q.fillRect(i * 32, j * 32, 32, 2); q.fillRect(i * 32, j * 32, 2, 32); }
	// wear (red: cracks, thin wandering lines; green: stains, soft dark spots). It meets itself at its edges too
	const wear = doc.createElement('canvas'); wear.width = wear.height = N;
	const w = wear.getContext('2d'); w.fillStyle = '#000000'; w.fillRect(0, 0, N, N); w.globalCompositeOperation = 'lighter';
	const wrapped = (draw) => { for (const ox of [-N, 0, N]) for (const oy of [-N, 0, N]) { w.save(); w.translate(ox, oy); draw(); w.restore(); } };
	for (let i = 0; i < 9; i++) {
		let x = r() * N, y = r() * N, a = r() * 6.283; const pts = [[x, y]];
		for (let k = 0, n = 6 + Math.floor(r() * 9); k < n; k++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * (4 + r() * 7); y += Math.sin(a) * (4 + r() * 7); pts.push([x, y]); }
		wrapped(() => { w.strokeStyle = '#ff0000'; w.lineWidth = 1; w.beginPath(); w.moveTo(pts[0][0], pts[0][1]); for (const p of pts) w.lineTo(p[0], p[1]); w.stroke(); });
	}
	for (let i = 0; i < 11; i++) {
		const x = r() * N, y = r() * N, rad = 4 + r() * 11, deep = 0.35 + r() * 0.5;
		wrapped(() => { const gr = w.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(0,255,0,' + deep.toFixed(2) + ')'); gr.addColorStop(1, 'rgba(0,255,0,0)'); w.fillStyle = gr; w.fillRect(x - rad, y - rad, rad * 2, rad * 2); });
	}
	return { grain, slab, wear };
}
export function buildGround(THREE, layers, half, n = 5, doc = globalThis.document) {
	const at = squareOf(half, n), bins = [], col = new THREE.Color(); for (let i = 0; i < n * n; i++) bins.push({ pos: [], col: [], kind: [] });
	const kinds = new Set();
	for (const { arr, colour, kind = GROUND.PLAIN, edge = null } of layers) {
		col.set(colour); if (arr.length) kinds.add(kind);
		// (edge: for water, how near its bank each corner is, 0 in the middle to 1 at the edge. It rides in the same number)
		for (let i = 0; i + 8 < arr.length; i += 9) { const b = bins[at((arr[i] + arr[i + 3] + arr[i + 6]) / 3, (arr[i + 2] + arr[i + 5] + arr[i + 8]) / 3)]; for (let k = 0; k < 9; k++) b.pos.push(arr[i + k]); for (let k = 0; k < 3; k++) { b.col.push(col.r, col.g, col.b); b.kind.push(kind + (edge ? 0.9 * Math.max(0, Math.min(1, edge[i / 3 + k])) : 0)); } }
	}
	// (flat on the ground, lit the same from anywhere: plain colour, seen from either side)
	const material = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), group = new THREE.Group(), squares = [];
	// the detail: each point of the ground reads the pictures by where on the map it is, and by what it is
	const sheets = groundSheets(doc), tile = (cv) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
	const uniforms = { uGrain: { value: tile(sheets.grain) }, uSlab: { value: tile(sheets.slab) }, uWear: { value: tile(sheets.wear) }, uTime: { value: 0 } };
	material.onBeforeCompile = (shader) => {
		Object.assign(shader.uniforms, uniforms);
		shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float kind;\nvarying float vKind;\nvarying vec2 vXZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvKind = kind;\nvXZ = position.xz;');
		shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uGrain;\nuniform sampler2D uSlab;\nuniform sampler2D uWear;\nuniform float uTime;\nvarying float vKind;\nvarying vec2 vXZ;').replace('#include <color_fragment>', [
			'#include <color_fragment>',
			'if ( vKind > 2.5 ) {',
			// (water: deep and dark in the middle, paler in the shallows, foam along the bank; two sets of ripples cross it,
			// small ones ride on them, and where they pile up the light glints)
			'	float e = clamp( ( vKind - 3.0 ) / 0.9, 0.0, 1.0 );',
			'	vec2 p = vXZ / ' + GROUND.RIPPLE.toFixed(1) + ';',
			'	float w1 = texture2D( uGrain, p + vec2( 0.011, 0.019 ) * uTime ).b, w2 = texture2D( uGrain, p * 1.7 + vec2( -0.016, 0.008 ) * uTime ).b;',
			'	float w3 = texture2D( uGrain, p * 4.6 + vec2( 0.03, -0.022 ) * uTime ).b, w = w1 + w2;',
			'	vec3 lit = diffuseColor.rgb;',
			'	vec3 c = mix( lit * vec3( 0.42, 0.62, 0.82 ), lit * vec3( 0.9, 1.32, 1.12 ), smoothstep( 0.45, 1.0, e ) );',
			'	c *= 0.68 + 0.3 * w + 0.22 * ( w3 - 0.4 );',
			'	c += diffuse * vec3( 0.5 ) * smoothstep( 1.15, 1.6, w ) * smoothstep( 0.2, 0.65, w3 );',
			'	float foam = smoothstep( 0.945 - 0.07 * w3, 0.99, e + 0.03 * ( w1 - 0.4 ) );',
			'	diffuseColor.rgb = mix( c, diffuse * vec3( 0.9, 0.94, 0.95 ), foam * 0.9 );',
			'} else if ( vKind > 1.5 ) {',
			'	diffuseColor.rgb *= ( 0.93 + 0.14 * texture2D( uGrain, vXZ / ' + GROUND.GRAIN.toFixed(1) + ' ).r ) * texture2D( uSlab, vXZ / ' + GROUND.SLAB.toFixed(1) + ' ).r;',
			// (a pavement is cracked here and there, and stained)
			'	diffuseColor.rgb *= 1.0 - 0.22 * texture2D( uWear, vXZ / ' + GROUND.CRACK.toFixed(1) + ' + 0.31 ).r * smoothstep( 0.45, 0.7, texture2D( uGrain, vXZ / 53.0 ).g ) - 0.1 * texture2D( uWear, vXZ / ' + GROUND.STAIN.toFixed(1) + ' ).g;',
			'} else if ( vKind > 0.5 ) {',
			// (tarmac cracks in patches, not everywhere, and is stained with oil)
			'	diffuseColor.rgb *= 1.0 - 0.34 * texture2D( uWear, vXZ / ' + GROUND.CRACK.toFixed(1) + ' ).r * smoothstep( 0.5, 0.72, texture2D( uGrain, vXZ / 61.0 ).g ) - 0.13 * texture2D( uWear, vXZ / ' + GROUND.STAIN.toFixed(1) + ' + 0.37 ).g;',
			'	diffuseColor.rgb *= 0.8 + 0.26 * texture2D( uGrain, vXZ / ' + GROUND.GRAIN.toFixed(1) + ' ).r + 0.2 * texture2D( uGrain, vXZ / ' + GROUND.PATCH.toFixed(1) + ' ).g;',
			'} else if ( vKind > 0.15 ) {',
			'	diffuseColor.rgb *= 0.84 + 0.2 * texture2D( uGrain, vXZ / 2.6 ).r + 0.14 * texture2D( uGrain, vXZ / ' + GROUND.PATCH.toFixed(1) + ' ).g;',
			'}',
		].join('\n'));
	};
	for (const bin of bins) {
		if (!bin.pos.length) continue;
		const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(bin.pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(bin.col, 3)); g.setAttribute('kind', new THREE.Float32BufferAttribute(bin.kind, 1)); g.computeBoundingSphere();
		const mesh = new THREE.Mesh(g, material); group.add(mesh); squares.push({ mesh, x: g.boundingSphere.center.x, z: g.boundingSphere.center.z, r: g.boundingSphere.radius });
	}
	return {
		group, squares, material, sheets,
		show(x, z, far) { for (const q of squares) q.mesh.visible = Math.hypot(q.x - x, q.z - z) - q.r < far; },
		tick(t) { uniforms.uTime.value = t % 4000; },
		detail: () => ({ kinds: [...kinds].sort(), time: uniforms.uTime.value }),
	};
}
export const SHADE = 0.3, BLOB = 0.5;
/** The evening's colours: the sky low and high, the haze, the clouds, the low sun, what is left of the light, the ground. */
export const DUSK = Object.freeze({ LOW: '#ffab6e', HIGH: '#2c3a78', HAZE: '#dc9478', CLOUD: '#ff9f8a', SUN: '#ff8a4a', SUN_LEFT: 0.42, AIR_LEFT: 0.6, GROUND: '#9d8b98', LAMP: '#ffd89a', HEAD: '#fff1cf', TAIL: '#ff2a18' });

/**
 * Lights that glow: one soft round dot for each, always facing the eye, added to what is behind it (so it shows only
 * against the dark). One draw for all of them. The fog dims them as it dims everything.
 *   makeGlows(THREE, max, size (metres across)) -> { points, begin(), put(x, y, z, colour), end(), level(k), count() }
 */
export function makeGlows(THREE, max, size, doc = globalThis.document) {
	const cv = doc.createElement('canvas'); cv.width = cv.height = 64;
	{ const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.18, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
	const geo = new THREE.BufferGeometry(), pos = new Float32Array(max * 3), col = new Float32Array(max * 3);
	geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setDrawRange(0, 0);
	const mat = new THREE.PointsMaterial({ map: new THREE.CanvasTexture(cv), size, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
	mat.onBeforeCompile = dimInFog;
	const points = new THREE.Points(geo, mat); points.frustumCulled = false; points.visible = false; points.renderOrder = 5;
	let n = 0;
	return {
		points,
		begin() { n = 0; },
		put(x, y, z, c) { if (n >= max) return; pos[n * 3] = x; pos[n * 3 + 1] = y; pos[n * 3 + 2] = z; col[n * 3] = c.r; col[n * 3 + 1] = c.g; col[n * 3 + 2] = c.b; n++; },
		end() { geo.setDrawRange(0, n); geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; },
		level(k) { mat.opacity = Math.max(0, Math.min(1, k)); points.visible = k > 0.01; },
		count: () => n,
	};
}
/** A light added to what is behind it must fade to nothing in the fog, not to the fog's own colour. */
function dimInFog(shader) { shader.fragmentShader = shader.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\n\tgl_FragColor.rgb *= 1.0 - smoothstep( fogNear, fogFar, vFogDepth );\n#endif'); }

/**
 * The light a lamp throws on the ground: a soft round pool under each (and a longer one in front of a car). One draw.
 *   makePools(THREE, max, colour) -> { mesh, begin(), put(x, z, yaw, wide, long), end(), level(k) }
 */
export function makePools(THREE, max, colour, doc = globalThis.document) {
	const cv = doc.createElement('canvas'); cv.width = cv.height = 64;
	{ const g = cv.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 31); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.4)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
	const flat = new THREE.BufferGeometry();
	flat.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5], 3)); flat.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2)); flat.setIndex([0, 1, 2, 0, 2, 3]);
	const mat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), color: colour, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
	mat.onBeforeCompile = dimInFog;
	const mesh = new THREE.InstancedMesh(flat, mat, max); mesh.frustumCulled = false; mesh.count = 0; mesh.visible = false; mesh.renderOrder = 3;
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
	let n = 0;
	return {
		mesh,
		begin() { n = 0; },
		put(x, z, yaw, wide, long) { if (n >= max) return; mesh.setMatrixAt(n++, M.compose(V.set(x, 0.1, z), Q.setFromAxisAngle(UP, yaw), S.set(wide, 1, long))); },
		end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
		level(k, strength = 0.42) { mat.opacity = Math.max(0, Math.min(1, k)) * strength; mesh.visible = k > 0.01; },
	};
}

/**
 * Where the trees and the street lamps stand. A plan, not a drawing (and nothing here is solid: you can drive
 * through a tree as through a hedge). The same town gives the same ones.
 *   nearest: roads.js's      opts { sidewalk, seed, step (how far apart trees are tried), every (lamps) }
 * -> { trees: [{ x, z, s (its size), tone }], lamps: [{ x, z, yaw (the way its arm reaches: over the road) }],
 *      bits: [{ k, x, z, yaw, s }] (land.js: headstones, benches, reeds and rocks at a pond's edge, goals, the railway's
 *      masts; and from here the side streets' poles with their wires, and hydrants) }
 * A tree stands on open ground: clear of every street and its pavement, of every building, and of the river.
 * A lamp stands at the kerb of a main street, every so often, on alternate sides, not at a junction or on a bridge.
 */
export const STREET = Object.freeze({ POLE: 36, POLES: 950, HYDRANTS: 240 });   // (metres between a side street's poles; no more poles, nor hydrants, than this in one town)
export function plantTown(R, plan, nearest, { sidewalk = 3, seed = 4711, step = 25, every = 58 } = {}) {
	let s = seed >>> 0; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	const CELL = 40, hash = new Map(), key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
	for (const b of plan.buildings) { const reach = Math.hypot(b.hx, b.hz) + 3; for (let gx = Math.floor((b.x - reach) / CELL); gx <= Math.floor((b.x + reach) / CELL); gx++) for (let gz = Math.floor((b.z - reach) / CELL); gz <= Math.floor((b.z + reach) / CELL); gz++) { const k = gx + ',' + gz; if (!hash.has(k)) hash.set(k, []); hash.get(k).push(b); } }
	const built = (x, z, room) => (hash.get(key(x, z)) || []).some((b) => { const c = Math.cos(b.yaw), sn = Math.sin(b.yaw), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c - dz * sn) < b.hx + room && Math.abs(dx * sn + dz * c) < b.hz + room; });
	const wet = (x, z, room) => bankDist(R, x, z) < room;
	const trees = [], lamps = [];
	for (let gx = -R.half[0] + 12; gx < R.half[0] - 12; gx += step) for (let gz = -R.half[1] + 12; gz < R.half[1] - 12; gz += step) {
		const x = gx + (r() - 0.5) * step * 0.7, z = gz + (r() - 0.5) * step * 0.7, size = 0.8 + r() * 0.6, tone = Math.floor(r() * 30), keep = r();
		const road = nearest(R, x, z, 40);
		if (road ? road.d < R.edges[road.e].w / 2 + sidewalk + 2.6 : keep < 0.45) continue;   // (far from any street: a wood, thinner)
		if (built(x, z, 2.4) || wet(x, z, 3)) continue;
		const on = greenAt(R, x, z); if ((on && on.k === 'pitch') || railDist(R, x, z) < 2.5) continue;   // (nothing grows on a playing field, nor on the railway)
		trees.push({ x, z, s: size, tone });
	}
	// (and what the parks, the cemeteries, the woods, the playing fields and the ponds' edges have of their own: land.js)
	const taken = (x, z, room) => { const road = nearest(R, x, z, 40); return (!!road && road.d < R.edges[road.e].w / 2 + sidewalk + room) || built(x, z, room) || railDist(R, x, z) < room - 0.2; };
	const land = dressLand(R, taken, wet, seed + 1); for (const t of land.trees) trees.push(t);
	for (const e of R.edges) {
		if (e.cls < 1 || e.cls > 3 || e.bridge || e.len < 40) continue;
		let side = e.i % 2 ? 1 : -1;
		for (let at = 16 + (e.i % 5) * 4; at < e.len - 14; at += every, side = -side) {
			let k = 1; while (k < e.cum.length - 1 && e.cum[k] < at) k++;
			const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (at - e.cum[k - 1]) / seg, dx = (x1 - x0) / seg, dz = (z1 - z0) / seg;
			const off = e.w / 2 + 0.9, x = x0 + (x1 - x0) * t - dz * side * off, z = z0 + (z1 - z0) * t + dx * side * off;
			if (built(x, z, 0.6) || wet(x, z, 1)) continue;
			// (another street's roadway here: a corner. No lamp stands in a road)
			const other = nearest(R, x, z, 12); if (!other || other.d < R.edges[other.e].w / 2 + 0.6) continue;
			// (and its arm must reach toward the nearest road, not away from one round the corner)
			const yaw = Math.atan2(dz * side, -dx * side), tip = nearest(R, x + Math.sin(yaw) * 1.6, z + Math.cos(yaw) * 1.6, 12); if (!tip || tip.d > other.d) continue;
			lamps.push({ x, z, yaw });
		}
	}
	// the side streets' poles and their wires (a pole every so far down one side, the wire going on to the next), and a
	// fire hydrant at the kerb here and there. Drawn only, like the trees
	const bits = land.bits, side4 = R.edges.filter((e) => e.cls === 4 && !e.bridge && e.len > 46), total = side4.reduce((n, e) => n + e.len, 0), span = Math.max(STREET.POLE, total / STREET.POLES);
	const along = (e, at) => { let k = 1; while (k < e.cum.length - 1 && e.cum[k] < at) k++; const [x0, z0] = e.pts[k - 1], [x1, z1] = e.pts[k], seg = e.cum[k] - e.cum[k - 1] || 1, t = (at - e.cum[k - 1]) / seg; return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, dx: (x1 - x0) / seg, dz: (z1 - z0) / seg }; };
	const clear = (e, x, z) => { if (built(x, z, 0.5) || wet(x, z, 0.8) || railDist(R, x, z) < 0.5) return false; const o = nearest(R, x, z, 12); return !!o && o.d >= R.edges[o.e].w / 2 + 0.5; };
	for (const e of side4) {
		const sd = e.i % 2 ? 1 : -1, n = Math.max(1, Math.floor((e.len - 20) / span)); let last = null;
		for (let k = 0; k <= n; k++) {
			const P = along(e, 10 + (e.len - 20) * k / n), off = e.w / 2 + 1.15, x = P.x - P.dz * sd * off, z = P.z + P.dx * sd * off;
			if (!clear(e, x, z)) { last = null; continue; }
			const pole = { k: 'pole', x, z, yaw: Math.atan2(P.dx, P.dz), s: 1, to: null, v: (e.i + k) % 4 }; if (last) last.to = [x, z]; bits.push(pole); last = pole;
		}
	}
	let hyd = 0;
	for (const e of R.edges) {
		if (e.cls < 2 || e.cls > 4 || e.bridge || e.len < 60 || e.i % 3 !== 0 || hyd >= STREET.HYDRANTS) continue;
		const sd = e.i % 2 ? -1 : 1, P = along(e, e.len * 0.5 + 7), off = e.w / 2 + 0.75, x = P.x - P.dz * sd * off, z = P.z + P.dx * sd * off;
		if (clear(e, x, z)) { bits.push({ k: 'hydrant', x, z, yaw: Math.atan2(P.dx, P.dz), s: 1 }); hyd++; }
	}
	return { trees, lamps, bits };
}

/**
 * The ground's grass, seen from a car: tufts of blades on a loose grid, clover and a few flowers, and stretches with
 * nothing on them. Pale, so the ground's own colour shows through it; it joins itself on every side.
 */
export function grassSheet(doc) {
	const S = 256, cv = doc.createElement('canvas'); cv.width = cv.height = S;
	const g = cv.getContext('2d'); g.fillStyle = '#e4e8d8'; g.fillRect(0, 0, S, S);
	let s = 77; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	const put = (c, x, y, w, h) => { g.fillStyle = c; for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) if (x + ox > -12 && x + ox < S && y + oy > -12 && y + oy < S) g.fillRect(Math.round(x) + ox, Math.round(y) + oy, w, h); };
	for (let i = 0; i < 150; i++) { const x = r() * S, y = r() * S, w = 6 + Math.floor(r() * 12); put(r() < 0.5 ? '#dbe2c9' : '#eceee0', x, y, w, Math.ceil(w * 0.5)); put(r() < 0.5 ? '#dbe2c9' : '#eceee0', x + 2, y - 2, Math.max(2, w - 5), 2); }   // soft patches
	for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
		const q = r(), x = (i + r()) * 16, y = (j + r()) * 16;
		if (q < 0.5) for (const [dx, dy, h, c] of [[-3, 1, 4, '#a9bb86'], [-1, -1, 6, '#9cb178'], [1, 0, 5, '#b4c592'], [3, 2, 3, '#a9bb86'], [0, -2, 2, '#fbfdf0'], [2, -1, 1, '#fbfdf0']]) put(c, x + dx, y + dy, 1, h);   // a tuft, lit at its tips
		else if (q < 0.58) { put('#a4b884', x, y, 4, 3); put('#c3d3a2', x, y, 3, 1); }                                                       // clover
		else if (q < 0.605) { put(q < 0.59 ? '#fff6c0' : '#ffffff', x, y, 2, 2); put('#a9bb86', x, y + 2, 1, 2); }                           // a flower
	}
	return cv;
}
/** Grass of a colour over a plane `across` metres wide: the sheet near to, and wide patches of it paler and deeper so it never looks tiled. */
export function grassMaterial(THREE, colour, across, doc = globalThis.document) {
	const tex = new THREE.CanvasTexture(grassSheet(doc)); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(across / GRASS.TILE, across / GRASS.TILE); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const wide = new THREE.CanvasTexture(groundSheets(doc).grain); wide.wrapS = wide.wrapT = THREE.RepeatWrapping;
	const material = new THREE.MeshLambertMaterial({ color: colour, map: tex });
	material.onBeforeCompile = (shader) => {
		shader.uniforms.uWide = { value: wide };
		shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uWide;').replace('#include <map_fragment>', '#include <map_fragment>\n' +
			'float big = texture2D( uWide, vMapUv * ' + (GRASS.TILE / 61).toFixed(4) + ' ).g * 0.6 + texture2D( uWide, vMapUv.yx * ' + (GRASS.TILE / 23).toFixed(4) + ' ).g * 0.4;\n' +
			'diffuseColor.rgb *= mix( vec3( 0.80, 0.90, 0.74 ), vec3( 1.14, 1.08, 1.0 ), big );');
	};
	return material;
}
export const GRASS = Object.freeze({ TILE: 9, TOWN: '#8fbf78', COUNTRY: '#82b26e' });

/** The soft shadow under whatever moves. begin(); put(x, z, yaw, half width, half length, y?) for each; end(). */
export function makeBlobs(THREE, max, doc = globalThis.document) {
	const cv = doc.createElement('canvas'); cv.width = cv.height = 64;
	const g = cv.getContext('2d'); g.shadowColor = '#000'; g.shadowBlur = 9; g.fillStyle = '#000'; g.beginPath(); g.roundRect(14, 14, 36, 36, 9); g.fill();
	const tex = new THREE.CanvasTexture(cv), plane = new THREE.BufferGeometry();   // (a square lying flat, one unit each way)
	plane.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, 0, -0.5, -0.5, 0, 0.5, 0.5, 0, 0.5, 0.5, 0, -0.5], 3)); plane.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 0, 1, 1, 1, 1, 0], 2)); plane.setIndex([0, 1, 2, 0, 2, 3]);
	const mesh = new THREE.InstancedMesh(plane, new THREE.MeshBasicMaterial({ map: tex, color: '#000000', transparent: true, opacity: BLOB, depthWrite: false }), max);
	mesh.frustumCulled = false; mesh.count = 0; mesh.renderOrder = 2;
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
	let n = 0;
	return {
		mesh,
		begin() { n = 0; },
		// (the picture's dark part is 36 of its 64 across: the quad is that much bigger than what it lies under)
		put(x, z, yaw, hx, hz, y = 0.095) { if (n >= max) return; Q.setFromAxisAngle(UP, yaw); mesh.setMatrixAt(n++, M.compose(V.set(x, y, z), Q, S.set(hx * 2 * 64 / 36, 1, hz * 2 * 64 / 36))); },
		end() { mesh.count = n; mesh.instanceMatrix.needsUpdate = true; },
	};
}

/**
 * The sky: a dome that is the horizon's colour at the horizon (so the far streets fade into it) and deeper overhead,
 * with a few clouds going slowly round. frame(x, y, z, tint (a THREE.Color: the horizon's), clear 0..1, t seconds).
 */
export const SKYLINE = Object.freeze({ HILL: '#6f93a6', HILL_EVE: '#3d3350', SUN: '#fff6d8', SUN_EVE: '#ff9a4d', STARS: 260 });
export function makeSky(THREE, sunAt = { x: 60, y: 120, z: 30 }, doc = globalThis.document) {
	const R = 520, group = new THREE.Group();
	const dome = new THREE.SphereGeometry(R, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), dc = [], dp = dome.attributes.position;
	const up = [];   // (how far up the dome each corner of it is, 0 at the horizon to 1 overhead)
	for (let i = 0; i < dp.count; i++) { const t = Math.max(0, Math.min(1, dp.getY(i) / R * 1.5)), k = t * t * (3 - 2 * t); up.push(k); dc.push(1 - 0.5 * k, 1 - 0.3 * k, 1 - 0.04 * k); }
	const LOW = new THREE.Color(DUSK.LOW), HIGH = new THREE.Color(DUSK.HIGH), PINK = new THREE.Color(DUSK.CLOUD), WHITE = new THREE.Color('#ffffff'); let eveWas = 0;
	dome.setAttribute('color', new THREE.Float32BufferAttribute(dc, 3));
	const sky = new THREE.Mesh(dome, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false }));
	sky.frustumCulled = false; sky.renderOrder = -10; group.add(sky);
	// the clouds: each a few flattened puffs, white on top and a little grey under
	const puff = new THREE.IcosahedronGeometry(1, 0), pc = [], pp = puff.attributes.position;
	for (let i = 0; i < pp.count; i++) { const k = 0.8 + 0.2 * Math.max(0, Math.min(1, pp.getY(i) + 0.5)); pc.push(k, k, k + 0.02); }
	puff.setAttribute('color', new THREE.Float32BufferAttribute(pc, 3));
	const CLOUDS = 13, PUFFS = 4, clouds = new THREE.InstancedMesh(puff, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: true, depthWrite: false }), CLOUDS * PUFFS);
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3();
	let s = 4242; const r = () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
	for (let i = 0; i < CLOUDS; i++) {
		const a = (i + r() * 0.7) / CLOUDS * Math.PI * 2, d = 260 + r() * 170, h = 95 + r() * 60, big = 22 + r() * 22;
		for (let k = 0; k < PUFFS; k++) { const w = big * (0.7 + r() * 0.6); clouds.setMatrixAt(i * PUFFS + k, M.compose(V.set(Math.sin(a) * d + (k - 1.5) * big * 0.8, h + r() * 5, Math.cos(a) * d + (r() - 0.5) * big), Q, S.set(w, w * 0.34, w * 0.75))); }
	}
	clouds.frustumCulled = false; clouds.renderOrder = -9; group.add(clouds);
	// what is beyond the map: low hills all the way round, hazy with distance (the town does not end at a bare edge)
	const HN = 96, hp = [], hi = [], ridge = (a) => 15 + 9 * Math.sin(a * 3 + 1.2) + 6 * Math.sin(a * 7 + 4) + 3.5 * Math.sin(a * 17 + 2) + 2 * Math.sin(a * 31);
	for (let i = 0; i <= HN; i++) { const a = i / HN * Math.PI * 2, x = Math.sin(a) * (R - 22), z = Math.cos(a) * (R - 22); hp.push(x, -6, z, x, ridge(a), z); if (i < HN) hi.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); }
	const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.Float32BufferAttribute(hp, 3)); hg.setIndex(hi);
	const hills = new THREE.Mesh(hg, new THREE.MeshBasicMaterial({ color: SKYLINE.HILL, side: THREE.DoubleSide, fog: false, depthWrite: false, transparent: true }));
	hills.frustumCulled = false; hills.renderOrder = -9.5; group.add(hills);
	// the sun: a bright disc with a glow round it, high by day and low and orange in the evening
	const sc = doc.createElement('canvas'); sc.width = sc.height = 128;
	{ const g = sc.getContext('2d'), gr = g.createRadialGradient(64, 64, 2, 64, 64, 63); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.16, 'rgba(255,255,255,1)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.4)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128); }
	const sun = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(sc), color: SKYLINE.SUN, blending: THREE.AdditiveBlending, fog: false, depthWrite: false, depthTest: false, transparent: true }));
	sun.renderOrder = -9.7; group.add(sun);
	const NOON = new THREE.Vector3(sunAt.x, sunAt.y, sunAt.z).normalize(), az = Math.atan2(NOON.x, NOON.z), SET = new THREE.Vector3(Math.sin(az) * Math.cos(0.07), Math.sin(0.07), Math.cos(az) * Math.cos(0.07)), SUN_DAY = new THREE.Color(SKYLINE.SUN), SUN_EVE = new THREE.Color(SKYLINE.SUN_EVE), HILL_DAY = new THREE.Color(SKYLINE.HILL), HILL_EVE = new THREE.Color(SKYLINE.HILL_EVE), V2 = new THREE.Vector3();
	// the stars: out as the light goes (a few hundred points, high up)
	const sp = []; for (let i = 0; i < SKYLINE.STARS; i++) { const a = r() * Math.PI * 2, e = 0.2 + r() * 1.3; sp.push(Math.sin(a) * Math.cos(e) * (R - 30), Math.sin(e) * (R - 30), Math.cos(a) * Math.cos(e) * (R - 30)); }
	const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
	const stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false }));
	stars.frustumCulled = false; stars.renderOrder = -9.8; stars.visible = false; group.add(stars);
	return {
		group, dome: sky, clouds, hills, sun, stars,
		/** eve: 0 by day, 1 in the evening (the dome goes from the day's blue to an orange horizon under a dark blue). */
		frame(x, y, z, tint, clear, t, eve = 0) {
			group.position.set(x, 0, z); sky.material.color.copy(tint).lerp(WHITE, eve);
			if (Math.abs(eve - eveWas) > 0.003 || (eve !== eveWas && (eve === 0 || eve === 1))) {
				eveWas = eve; const a = dome.attributes.color;
				for (let i = 0; i < up.length; i++) { const k = up[i], m = Math.sqrt(k); a.setXYZ(i, (1 - 0.5 * k) * (1 - eve) + (LOW.r + (HIGH.r - LOW.r) * m) * eve, (1 - 0.3 * k) * (1 - eve) + (LOW.g + (HIGH.g - LOW.g) * m) * eve, (1 - 0.04 * k) * (1 - eve) + (LOW.b + (HIGH.b - LOW.b) * m) * eve); }
				a.needsUpdate = true; clouds.material.color.copy(WHITE).lerp(PINK, eve);
			}
			clouds.rotation.y = t * 0.004; clouds.material.opacity = 0.96 * clear; clouds.visible = clear > 0.02;
			// (the hills take the colour of the air in front of them; under cloud or in fog there is no far away to see)
			hills.material.color.copy(HILL_DAY).lerp(tint, 0.45).lerp(HILL_EVE, eve * 0.9); hills.material.opacity = clear; hills.visible = clear > 0.02;
			V2.copy(NOON).lerp(SET, eve).normalize().multiplyScalar(R - 40); sun.position.copy(V2); const big = 70 + 60 * eve; sun.scale.set(big, big, 1);
			sun.material.color.copy(SUN_DAY).lerp(SUN_EVE, eve); sun.material.opacity = clear; sun.visible = clear > 0.02;
			stars.material.opacity = Math.max(0, eve - 0.55) / 0.45 * clear; stars.visible = stars.material.opacity > 0.02;
		},
	};
}
