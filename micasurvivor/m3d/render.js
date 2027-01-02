// m3d/render.js — MicaSurvivor 3D, P0: drawing. three.js (the copy Battlecards already ships, by the page's import map).
//   * the terrain: one mesh built from the height field (flat tops, slopes, and a wall wherever a cell stands above its
//     neighbour)
//   * sprites: UPRIGHT billboards — a quad that turns about the vertical axis only, so feet stay on the ground when the
//     camera pitches (think Doom, Paper Mario). One instanced batch per sprite sheet: a crowd of one species is one draw
//     call. The sheet's facing row is chosen per sprite from its heading as THIS camera sees it (sim.js facingRow).
//   * a blob shadow under every sprite, on the floor, shrinking as it leaves the ground: what stops a sprite floating
//   * fog and a flat light tint on the sprites, the same fog as the terrain's
import * as THREE from 'three';
import { CELL, groundAt, facingRow } from './sim.js';
import { TILE, SPAN, BIG, GAIN, AT, LIP_H, LIP_Y, shadeSheet, overSheet, earthPoints, noise } from './ground.js';

// colours are authored for the screen (pixel art, flat tints): three.js is told not to convert them
THREE.ColorManagement.enabled = false;
export const PX = 0.11;   // metres per art pixel: a 2 m cell is about 18 px, as a tile is in the 2D game
const FOG = { color: new THREE.Color(0x9fc4e8), near: 26, far: 78 };
/** The sky and the fog as the game starts them. */
export const FOG0 = { color: 0x9fc4e8, near: 26, far: 78 };
const U_NEAR = { value: FOG.near }, U_FAR = { value: FOG.far };   // (one object each for every material: setFog moves them all)
/** Another air (a Dive's dark route: divelight.js): the sky, the scene's fog and the sprites' own. o: { color, near, far } */
export function setFog(renderer, scene, o) {
	FOG.color.setHex(o.color); scene.fog.color.setHex(o.color);
	scene.fog.near = U_NEAR.value = o.near; scene.fog.far = U_FAR.value = o.far;
	renderer.setClearColor(FOG.color);
}

export function makeRenderer(canvas) {
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
	// colours are authored for the screen (pixel art, flat tints): no linear-light conversion on the way out
	renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
	renderer.setClearColor(FOG.color);
	const scene = new THREE.Scene();
	scene.fog = new THREE.Fog(FOG.color, FOG.near, FOG.far);
	const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 160);
	return { renderer, scene, camera };
}

// ---------------------------------------------------------------- the terrain
// (no lamps: the terrain is unlit, each face a flat colour with its shade baked in by which way it faces — the retro
// look, and the cheapest thing a phone can draw)
const TOP = [0x7fbf6a, 0x74b45f], SLOPE = [0xd2b877, 0xc6ab69], SIDE = 0xa5855c, RIM = 0x8497ab;
const MAT = { ice: [0xcfeeff, 0xbfe4fa], mud: [0x7a5a3c, 0x705236], bounce: [0xff7ab8, 0xff5fa6] };   // (P1: a cell's surface)
const BED = [0xcdbb86, 0xc2af7b];   // (a pool's floor)
function cornerHeights(room, cx, cz) {
	const i = cz * room.w + cx, base = room.cells[i], s = room.slopes.get(i);
	// [nw, ne, sw, se]: x grows east, z grows south
	if (!s) return [base, base, base, base];
	return s.ax === 'x' ? [base, base + s.rise, base, base + s.rise] : [base, base, base + s.rise, base + s.rise];
}
// the two sheets ground.js draws, as textures (made once, kept for the page's life). Near: hard pixels, as the sprites'. Far: blended
// down to the plain colour, so the ground does not crawl as the camera moves.
const sheetTexture = (sheet, far) => {
	const t = new THREE.DataTexture(new Uint8Array(sheet.data.buffer), sheet.w, sheet.h, THREE.RGBAFormat);
	t.magFilter = THREE.NearestFilter; t.minFilter = far ? THREE.NearestMipmapLinearFilter : THREE.NearestFilter; t.generateMipmaps = far; t.anisotropy = far ? 2 : 1;
	t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true;
	return t;
};
let shadeTex = null, overTex = null;
const EARTH = 0xcdb684, LIP_DEEP = LIP_H * CELL / TILE;   // (a bare patch's colour: pale, never mud's brown, which slows you)
export function buildTerrain(room) {
	const sheet = shadeSheet(), over = overSheet();
	const A = { pos: [], col: [], uv: [] }, O = { pos: [], col: [], uv: [] }, c = new THREE.Color();
	// a quad of a, b, d, e. hex: its colour; sh: each corner's shade; uv: each corner's place on the sheet, in pixels
	const quad = (to, w, h, pts, hex, sh, uv) => {
		const mu = (uv[0][0] + uv[2][0]) / 2, mv = (uv[0][1] + uv[2][1]) / 2;
		for (const k of [0, 1, 2, 0, 2, 3]) {
			const p = pts[k], u = uv[k][0] + Math.sign(mu - uv[k][0]) * 0.02, v = uv[k][1] + Math.sign(mv - uv[k][1]) * 0.02;   // (a hair inside, so an edge never takes its neighbour's pixel)
			c.setHex(typeof hex === 'number' ? hex : hex[k]).multiplyScalar(sh[k] * GAIN);
			to.pos.push(p[0], p[1], p[2]); to.col.push(c.r, c.g, c.b); to.uv.push(u / w, v / h);
		}
	};
	const inside = (x, z) => x >= 0 && z >= 0 && x < room.w && z < room.h, rimH = room.rimH || 8;
	const LK = room.look || {}, cTop = LK.top || TOP, cSlope = LK.slope || SLOPE, cBed = LK.bed || BED, cSide = LK.side != null ? LK.side : SIDE, cRim = LK.rim != null ? LK.rim : RIM;   // (a Dive route's own floor: divelight.js LOOK)
	// between a colour's two shades by a slow noise, the same at a point for every cell round it: broad soft patches, no checker
	const ca = new THREE.Color(), cb = new THREE.Color();
	const tone = (two, gx, gz) => { const k = Math.max(0, Math.min(1, noise(gx * 0.27, gz * 0.27, 3) * 1.5 - 0.25)); ca.setHex(two[0]); cb.setHex(two[1]).lerp(ca, -0.35); return ca.lerp(cb, k).getHex(); };
	// the shade in a corner: the ground is darker at the foot of whatever stands beside it
	const foot = (gx, gz, y) => { let k = 1; for (let j = -1; j < 1; j++) for (let i = -1; i < 1; i++) if (inside(gx + i, gz + j)) { const d = room.cells[(gz + j) * room.w + gx + i] - y; if (d > 0.5) k = Math.min(k, 0.9 - 0.12 * Math.min(1, d / 3)); } return k; };
	const bare = room.look ? null : earthPoints(room);
	for (let cz = 0; cz < room.h; cz++) for (let cx = 0; cx < room.w; cx++) {
		const ci = cz * room.w + cx, hs = cornerHeights(room, cx, cz), [nw, ne, sw, se] = hs, x0 = cx * CELL, x1 = x0 + CELL, z0 = cz * CELL, z1 = z0 + CELL;
		const sl = room.slopes.has(ci), rim = nw >= rimH && !sl, m = room.mats && room.mats.get(ci), wet = room.water && room.water.has(ci);
		// (P2) a generated level has height levels: higher floor is drawn lighter, so the lie of the land reads at a glance
		const lit = rim || !room.maxH ? 1 : 0.84 + 0.2 * Math.max(0, Math.min(1.2, (nw + se) / 2 / room.maxH));
		const two = rim ? [cRim, cRim] : m ? MAT[m] : wet ? cBed : sl ? cSlope : cTop, kind = rim ? 'rock' : m === 'ice' || m === 'bounce' ? 'smooth' : m || wet || sl ? 'earth' : room.look ? 'rock' : 'grass';
		const u0 = AT[kind][0] + (cx % SPAN) * TILE, v0 = AT[kind][1] + (cz % SPAN) * TILE, grid = [[cx, cz], [cx, cz + 1], [cx + 1, cz + 1], [cx + 1, cz]], pts = [[x0, nw, z0], [x0, sw, z1], [x1, se, z1], [x1, ne, z0]];
		const sh = grid.map(([gx, gz], k) => lit * (rim ? 1 : foot(gx, gz, pts[k][1])));
		quad(A, sheet.w, sheet.h, pts, m && m !== 'mud' ? two[(cx + cz) & 1] : grid.map(([gx, gz]) => tone(two, gx, gz)), sh, [[u0, v0], [u0, v0 + TILE], [u0 + TILE, v0 + TILE], [u0 + TILE, v0]]);
		if (bare) {   // a patch of bare earth, where its corners say so
			const W = room.w + 1, mask = bare[cz * W + cx] | bare[cz * W + cx + 1] << 1 | bare[(cz + 1) * W + cx] << 2 | bare[(cz + 1) * W + cx + 1] << 3;
			if (mask) { const pu = mask * TILE, pv = ((cx * 7 + cz * 3) & 1) * TILE; quad(O, over.w, over.h, pts, EARTH, sh, [[pu, pv], [pu, pv + TILE], [pu + TILE, pv + TILE], [pu + TILE, pv]]); }
		}
		// a wall on each side where this cell's edge stands above the neighbour's
		const side = (ax, az, bx, bz, ha, hb, nx, nz, shade, along) => {
			if (!inside(nx, nz)) return;
			const n = cornerHeights(room, nx, nz);
			// the neighbour's heights at the same two points of the shared edge
			const pick = (x, z) => { const ex = x === nx * CELL ? 0 : 1, ez = z === nz * CELL ? 0 : 2; return n[ex + ez]; };
			const la = Math.min(pick(ax, az), ha), lb = Math.min(pick(bx, bz), hb);
			if (ha <= la + 1e-6 && hb <= lb + 1e-6) return;
			// the face, eight metres at a time (one repeat of the sheet), its courses level from cell to cell
			const at = AT[rim ? 'crag' : 'side'], M = Math.max(ha, hb), low = Math.min(la, lb), deep = CELL * SPAN, fu = at[0] + (along % SPAN) * TILE, dark = (y) => shade * (0.8 + 0.2 * Math.min(1, (y - low) / 2.5));
			for (let top = M; top > low + 1e-6; top -= deep) {
				const cut = (y) => Math.max(top - deep, Math.min(top, y)), y1 = [cut(ha), cut(la), cut(lb), cut(hb)], from = (((-top / CELL * TILE) % BIG) + BIG) % BIG, v = (y) => at[1] + from + (top - y) / CELL * TILE;
				quad(A, sheet.w, sheet.h, [[ax, y1[0], az], [ax, y1[1], az], [bx, y1[2], bz], [bx, y1[3], bz]], rim ? cRim : cSide, y1.map(dark), [[fu, v(y1[0])], [fu, v(y1[1])], [fu + TILE, v(y1[2])], [fu + TILE, v(y1[3])]]);
			}
			// grass hangs over the edge (only where it grows, and not over a step too low to show it)
			if (kind !== 'grass' || ha - la < 0.25 || hb - lb < 0.25) return;
			const ox = (nx - cx) * 0.03, oz = (nz - cz) * 0.03, d = Math.min(LIP_DEEP, ha - la, hb - lb), lu = (along % SPAN) * TILE, lv = d / LIP_DEEP * LIP_H;
			quad(O, over.w, over.h, [[ax + ox, ha, az + oz], [ax + ox, ha - d, az + oz], [bx + ox, hb - d, bz + oz], [bx + ox, hb, bz + oz]], tone(cTop, cx, cz), [0, 0, 0, 0].map(() => lit * (0.25 + 0.75 * shade)), [[lu, LIP_Y], [lu, LIP_Y + lv], [lu + TILE, LIP_Y + lv], [lu + TILE, LIP_Y]]);
		};
		side(x0, z0, x1, z0, nw, ne, cx, cz - 1, 0.82, cx);   // north
		side(x1, z1, x0, z1, se, sw, cx, cz + 1, 0.92, cx);   // south
		side(x0, z1, x0, z0, sw, nw, cx - 1, cz, 0.74, cz);   // west
		side(x1, z0, x1, z1, ne, se, cx + 1, cz, 1.0, cz);    // east
	}
	const made = (q, mat) => {
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3));
		g.setAttribute('color', new THREE.Float32BufferAttribute(q.col, 3));
		g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2));
		const mesh = new THREE.Mesh(g, mat);
		mesh.matrixAutoUpdate = false;
		return mesh;
	};
	shadeTex = shadeTex || sheetTexture(sheet, true); overTex = overTex || sheetTexture(over, false);
	const mesh = made(A, new THREE.MeshBasicMaterial({ vertexColors: true, map: shadeTex, side: THREE.DoubleSide }));
	// (the patches lie on the floor itself: pulled a hair toward the camera, so the two do not fight)
	if (O.pos.length) mesh.add(made(O, new THREE.MeshBasicMaterial({ vertexColors: true, map: overTex, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })));
	return mesh;
}

/** (P2) A level's scatter: tufts of grass, flowers and pebbles, as a few flat-coloured triangles each (one mesh, one
 *  draw call; they block nothing). */
export function buildScatter(room) {
	const pos = [], col = [], c = new THREE.Color();
	const tri = (a, b, d, hex) => { c.setHex(hex); for (const p of [a, b, d]) { pos.push(p[0], p[1], p[2]); col.push(c.r, c.g, c.b); } };
	const PETAL = [0xffe36e, 0xff8fb3, 0xffffff, 0xb79cff];
	(room.scatter || []).forEach((o, n) => {
		const { x, y, z, s } = o;
		if (o.kind === 'pebble') { const r = 0.22 * s, h = 0.14 * s, top = [x, y + h, z]; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + n, b = a + Math.PI / 2; tri([x + Math.cos(a) * r, y, z + Math.sin(a) * r], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], top, k & 1 ? 0x9aa3ad : 0x868f99); } return; }
		// blades: thin upright triangles, fanned
		const blades = o.kind === 'grass' ? 4 : 2;
		for (let k = 0; k < blades; k++) { const a = n * 1.7 + k * 1.9, dx = Math.cos(a) * 0.09 * s, dz = Math.sin(a) * 0.09 * s, h = (0.34 + 0.1 * (k & 1)) * s; tri([x - dx, y, z - dz], [x + dx, y, z + dz], [x + dz * 1.6, y + h, z - dx * 1.6], k & 1 ? 0x4f9a48 : 0x5fae55); }
		if (o.kind === 'flower') { const h = 0.46 * s, r = 0.11 * s, hex = PETAL[n % PETAL.length]; for (const [ax, az] of [[1, 0], [0, 1]]) { tri([x - ax * r, y + h, z - az * r], [x + ax * r, y + h, z + az * r], [x, y + h + r, z], hex); tri([x - ax * r, y + h, z - az * r], [x + ax * r, y + h, z + az * r], [x, y + h - r, z], hex); } }
	});
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
	mesh.matrixAutoUpdate = false;
	return mesh;
}
/** (P2) The exit: a column of light you can see from across the level. */
export function buildExit(at) {
	const g = new THREE.CylinderGeometry(0.9, 0.9, 30, 10, 1, true);
	const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0xfff2a0, transparent: true, opacity: 0.42, depthWrite: false, side: THREE.DoubleSide, fog: false }));
	mesh.position.set(at[0], at[1] + 15, at[2]); mesh.renderOrder = 3;
	return mesh;
}
/** (P2) The minimap, drawn FROM the level (so it cannot disagree with it): one pixel block per cell — higher floor
 *  lighter, water blue, ice / mud / bounce in their colours, ramps sand, the rim dark. -> a canvas, `px` a cell. */
export function drawMap(room, px = 4) {
	const c = document.createElement('canvas'); c.width = room.w * px; c.height = room.h * px;
	const g = c.getContext('2d'), top = room.maxH || 4, rim = room.rimH || 8, LM = room.look && room.look.map;
	for (let cz = 0; cz < room.h; cz++) for (let cx = 0; cx < room.w; cx++) {
		const i = cz * room.w + cx, h = room.cells[i], m = room.mats.get(i);
		let fill;
		if (h >= rim) fill = LM ? LM.rim : '#1c2433';
		else if (room.water.has(i)) fill = LM ? LM.liquid : '#3f8fe0';
		else if (m) fill = m === 'ice' ? '#cfeeff' : m === 'mud' ? '#7a5a3c' : '#ff5fa6';
		else if (room.slopes.has(i)) fill = LM ? LM.slope : '#d2b877';
		else if (LM) { const t = 1 + 0.5 * Math.max(0, Math.min(1.25, h / top)); fill = `rgb(${Math.round(LM.ground[0] * t)},${Math.round(LM.ground[1] * t)},${Math.round(LM.ground[2] * t)})`; }
		else { const t = Math.max(0, Math.min(1.25, h / top)); fill = `rgb(${Math.round(70 + 90 * t)},${Math.round(130 + 95 * t)},${Math.round(70 + 60 * t)})`; }
		g.fillStyle = fill; g.fillRect(cx * px, cz * px, px, px);
	}
	// the rails: pale lines
	g.strokeStyle = '#eef3f7'; g.lineWidth = 1.5; const k = px / CELL;
	for (const rail of room.rails || []) { g.beginPath(); rail.pts.forEach((p, i) => (i ? g.lineTo(p[0] * k, p[2] * k) : g.moveTo(p[0] * k, p[2] * k))); g.stroke(); }
	return c;
}

/** The water: a flat sheet at each wet cell's surface, see-through, drawn after everything solid. */
/** (the movement tech) The room's rails: a steel bar along each (two crossed ribbons, so it shows from every side), and a
 *  post under each end. */
export function buildRails(room) {
	const pos = [], col = [], c = new THREE.Color(), W = 0.22;   // (thicker than it was: 0.16)
	const quad = (p, q, r, s, hex) => { c.setHex(hex); for (const v of [p, q, r, p, r, s]) { pos.push(v[0], v[1], v[2]); col.push(c.r, c.g, c.b); } };
	for (const rail of room.rails || []) {
		const pts = rail.pts;
		for (let k = 0; k < pts.length - 1; k++) {
			const a = pts[k], b = pts[k + 1], ex = b[0] - a[0], ez = b[2] - a[2], l = Math.hypot(ex, ez) || 1, nx = -ez / l * W, nz = ex / l * W;
			quad([a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], 0xf4f8fc);   // across (brighter than it was)
			quad([a[0], a[1] - W, a[2]], [a[0], a[1] + W, a[2]], [b[0], b[1] + W, b[2]], [b[0], b[1] - W, b[2]], 0x9fb0bd);                           // upright
		}
		// its shadow on the ground under it, every half metre: where it is, seen from behind
		for (let k = 0; k < pts.length - 1; k++) {
			const a = pts[k], b = pts[k + 1], L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.ceil(L / 0.5)), nx = -(b[2] - a[2]) / (L || 1) * 0.14, nz = (b[0] - a[0]) / (L || 1) * 0.14;
			for (let j = 0; j < n; j++) {
				const p = [a[0] + (b[0] - a[0]) * j / n, 0, a[2] + (b[2] - a[2]) * j / n], q = [a[0] + (b[0] - a[0]) * (j + 1) / n, 0, a[2] + (b[2] - a[2]) * (j + 1) / n];
				const gp = groundAt(room, p[0], p[2]) + 0.03, gq = groundAt(room, q[0], q[2]) + 0.03; if (gp > 100 || gq > 100 || Math.abs(gp - gq) > 0.3) continue;   // (not across a cliff's edge)
				quad([p[0] - nx, gp, p[2] - nz], [p[0] + nx, gp, p[2] + nz], [q[0] + nx, gq, q[2] + nz], [q[0] - nx, gq, q[2] - nz], 0x3b4652);
			}
		}
		for (const e of [pts[0], pts[pts.length - 1]]) {
			const g0 = groundAt(room, e[0], e[2]);
			quad([e[0] - W, g0, e[2]], [e[0] + W, g0, e[2]], [e[0] + W, e[1], e[2]], [e[0] - W, e[1], e[2]], 0x6f7f8b);
			quad([e[0], g0, e[2] - W], [e[0], g0, e[2] + W], [e[0], e[1], e[2] + W], [e[0], e[1], e[2] - W], 0x6f7f8b);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }));
	mesh.matrixAutoUpdate = false;
	return mesh;
}
export function buildWater(room) {
	const pos = [];
	for (const [i, level] of room.water || []) {
		const cx = i % room.w, cz = Math.floor(i / room.w), x0 = cx * CELL, x1 = x0 + CELL, z0 = cz * CELL, z1 = z0 + CELL;
		pos.push(x0, level, z0, x0, level, z1, x1, level, z1, x0, level, z0, x1, level, z1, x1, level, z0);
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	const lq = room.look && room.look.liquid;   // (lava: nearly solid, and it shows through the dark: no fog on it)
	const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: lq ? lq.color : 0x3f8fe0, transparent: true, opacity: lq ? lq.opacity : 0.55, depthWrite: false, side: THREE.DoubleSide, fog: !(lq && lq.glow) }));
	mesh.userData.liquid = lq ? lq.name : 'water';
	mesh.matrixAutoUpdate = false; mesh.renderOrder = 2;
	return mesh;
}

// ---------------------------------------------------------------- sprites
const VERT = `
attribute vec3 iPos; attribute vec4 iRect; attribute vec4 iUv; attribute vec3 iTint;
uniform vec3 uRight; uniform float uFogNear; uniform float uFogFar;
varying vec2 vUv; varying vec3 vTint; varying float vFog;
void main() {
	vec2 q = position.xy;                                   // the unit quad: (0,0) bottom-left .. (1,1) top-right
	vec3 wp = iPos + uRight * mix(iRect.x, iRect.z, q.x) + vec3(0.0, 1.0, 0.0) * mix(iRect.y, iRect.w, q.y);
	vUv = vec2(mix(iUv.x, iUv.z, q.x), mix(iUv.w, iUv.y, q.y));   // the image's first row is the top of the quad
	vec4 mv = viewMatrix * vec4(wp, 1.0);
	gl_Position = projectionMatrix * mv;
	vFog = clamp((-mv.z - uFogNear) / (uFogFar - uFogNear), 0.0, 1.0);
	vTint = iTint;
}`;
const FRAG = `
uniform sampler2D map; uniform vec3 uFogColor;
varying vec2 vUv; varying vec3 vTint; varying float vFog;
void main() {
	vec4 c = texture2D(map, vUv);
	if (c.a < 0.5) discard;                                 // a hard edge: the sprite writes depth, so it sorts against the world
	vec3 col = vTint.x >= 1.99 ? mix(c.rgb, vec3(1.0), 0.78) : c.rgb * vTint;   // (a tint of 2 or more: the hit flash, nearly white, as the games do it)
	gl_FragColor = vec4(mix(col, uFogColor, vFog), 1.0);
}`;
const QUAD = (() => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; })();

/** One sprite sheet's worth of billboards: up to `max` sprites, one draw call. */
/** A sprite's tint that draws it nearly white for a moment (an enemy just hit). */
export const HIT_WHITE = 2;
/** …and how it is squashed: wider and lower by up to this much, as the flash fades. */
export const HIT_SQUASH = 1.1;
export class SpriteBatch {
	constructor(texture, max) {
		this.max = max; this.n = 0; this.texture = texture;
		const g = new THREE.InstancedBufferGeometry();
		g.index = QUAD.index; g.setAttribute('position', QUAD.getAttribute('position'));
		const attr = (name, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
		this.aPos = attr('iPos', 3); this.aRect = attr('iRect', 4); this.aUv = attr('iUv', 4); this.aTint = attr('iTint', 3);
		this.material = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: {
			map: { value: texture }, uRight: { value: new THREE.Vector3(1, 0, 0) },
			uFogColor: { value: FOG.color }, uFogNear: U_NEAR, uFogFar: U_FAR } });
		this.mesh = new THREE.Mesh(g, this.material);
		this.mesh.frustumCulled = false;   // (the instances are anywhere; the quad's own bounds say nothing)
		this.geometry = g;
	}
	begin() { this.n = 0; }
	/** x, y, z: the feet. rect: [left, bottom, right, top] metres from the feet. uv: [u0, v0, u1, v1] (v0 the top). */
	add(x, y, z, rect, uv, tint = 1) {
		if (this.n >= this.max) return;
		const i = this.n++;
		this.aPos.setXYZ(i, x, y, z); this.aRect.setXYZW(i, rect[0], rect[1], rect[2], rect[3]); this.aUv.setXYZW(i, uv[0], uv[1], uv[2], uv[3]); this.aTint.setXYZ(i, tint, tint, tint);
	}
	end(right) {
		this.geometry.instanceCount = this.n; this.mesh.visible = this.n > 0;
		this.aPos.needsUpdate = this.aRect.needsUpdate = this.aUv.needsUpdate = this.aTint.needsUpdate = true;
		this.material.uniforms.uRight.value.copy(right);
	}
}

export function loadSheet(url) {
	return new Promise((resolve, reject) => new THREE.TextureLoader().load(url, (t) => {
		t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.flipY = false; t.colorSpace = THREE.NoColorSpace;
		resolve(t);
	}, undefined, () => reject(new Error('sprite sheet missing: ' + url))));
}

/** Which frame of an animation at time t (seconds). meta.d: each frame's length in 60ths of a second. */
export function frameAt(meta, t) {
	let total = 0; for (const d of meta.d) total += d;
	let k = (t * 60) % total;
	for (let i = 0; i < meta.d.length; i++) { if (k < meta.d[i]) return i; k -= meta.d[i]; }
	return 0;
}
/** How far below its anchor each facing row of a sheet draws, in art px: the lowest opaque pixel of any of the row's
 *  frames, measured from (ax, ay). The sheets' anchor is the middle of the body's FOOTPRINT (where the 2D game puts the
 *  shadow), not its lowest pixel: front feet, a tail, a rump are drawn below it. Top-down that is right; on an upright
 *  billboard everything below the anchor would be under the floor. So a sprite is stood on its lowest pixel instead:
 *  lifted by this much. One number per row (not per frame), so a walk cycle's bob stays a bob. */
export function footLift(meta, img, o = {}) {
	const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
	const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0);
	const rows = Math.min(meta.r, Math.floor(img.height / meta.h)), frames = Math.min(meta.n, Math.floor(img.width / meta.w)), out = [];
	for (let r = 0; r < rows; r++) {
		const d = g.getImageData(0, r * meta.h, frames * meta.w, meta.h).data, w = frames * meta.w, per = [];
		for (let f = 0; f < frames; f++) {
			let low = -1;
			for (let y = meta.h - 1; y >= 0 && low < 0; y--) for (let x = f * meta.w; x < (f + 1) * meta.w; x++) if (d[(y * w + x) * 4 + 3] > 127) { low = y; break; }
			per.push(low < 0 ? 0 : low + 1 - meta.ay);
		}
		// (the owner, 2026-11-11: "fix the floating sprite") One number for a whole row is right for a WALK: its frames
		// differ by a pixel or two, and that is the step's bob. It is wrong for a STANDING sheet, whose frames can be
		// different poses drawn at different heights (Pikachu's first idle frame stands, the rest sit 6 px higher): lifted
		// for the lowest of them, the others hung in the air over their shadow. So a standing sheet puts EACH frame on
		// its own lowest pixel, up or down. A species that hovers is never pulled down to the floor.
		const floor = (v) => (o.hover ? Math.max(0, v) : v);
		out.push(o.perFrame ? per.map(floor) : Math.max(0, ...per));
	}
	return out;
}
/** A sprite's quad and texture window: a sheet's frame `frame` of row `row`. meta: {w, h, n, r, ax, ay} (art px; (ax, ay)
 *  is the middle of the footprint). img: the sheet (its real width / height). lift: footLift(meta, img) — the sprite
 *  is raised so its lowest pixel, not its anchor, is on the ground. */
export function spriteQuad(meta, img, frame, row, scale = 1, lift = null) {
	const s = PX * scale, W = img.width, H = img.height;
	const lr = lift ? lift[Math.min(row, lift.length - 1)] : 0;   // a number for the row, or one for each frame
	const up = (Array.isArray(lr) ? lr[Math.min(frame, lr.length - 1)] : lr || 0) * s;
	const rect = [-meta.ax * s, -(meta.h - meta.ay) * s + up, (meta.w - meta.ax) * s, meta.ay * s + up];
	const r = Math.min(row, meta.r - 1);
	const uv = [frame * meta.w / W, r * meta.h / H, (frame + 1) * meta.w / W, (r + 1) * meta.h / H];
	return { rect, uv };
}

// ---------------------------------------------------------------- shadows
export class Shadows {
	constructor(max) {
		const g = new THREE.CircleGeometry(1, 14); g.rotateX(-Math.PI / 2);
		this.mesh = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.32, depthWrite: false, fog: false }), max);
		this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
		this.m = new THREE.Matrix4(); this.n = 0;
	}
	begin() { this.n = 0; }
	/** A shadow on the floor under (x, z); `above`: how far the feet are above that floor (it shrinks and thins). */
	add(room, x, z, y, radius) {
		const g = groundAt(room, x, z);
		if (g > 100 || this.n >= this.mesh.instanceMatrix.count) return;
		const k = Math.max(0.35, 1 - Math.max(0, y - g) * 0.16), r = radius * k;
		this.m.makeScale(r, 1, r * 0.8).setPosition(x, g + 0.03, z);
		this.mesh.setMatrixAt(this.n++, this.m);
	}
	end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; }
}

// ---------------------------------------------------------------- (P3) a fight's shots and flashes
/** Shots and orbs: one instanced ball each, in the move's type colour. One draw call for all of them. */
export class Shots {
	constructor(max) {
		this.mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ fog: false }), max);
		this.mesh.frustumCulled = false; this.m = new THREE.Matrix4(); this.c = new THREE.Color(); this.n = 0; this.max = max;
		this.mesh.setColorAt(0, this.c.setHex(0xffffff));
	}
	begin() { this.n = 0; }
	add(x, y, z, r, css) { if (this.n >= this.max) return; this.m.makeScale(r, r, r).setPosition(x, y, z); this.mesh.setMatrixAt(this.n, this.m); this.mesh.setColorAt(this.n++, this.c.set(css || '#ffffff')); }
	end() { this.mesh.count = this.n; this.mesh.instanceMatrix.needsUpdate = true; if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true; }
}
/** Short-lived shapes for what has no ball: a swing's arc and an aura's ring on the floor, a beam, a chain's links. */
export class Flashes {
	constructor(scene) { this.scene = scene; this.list = []; }
	push(mesh, life) { mesh.renderOrder = 4; this.scene.add(mesh); this.list.push({ mesh, t: 0, life, o: mesh.material.opacity }); }
	mat(css, opacity) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(css || '#ffffff'), transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide, fog: false }); }
	/** An arc (or a full ring) lying on the floor. aim: the ground-plane angle ((cos, sin) on (x, z)). */
	arc(x, y, z, r, aim, arc, css, life = 0.22, inner = null, opacity = null) {   // (opacity: its own, e.g. a soft glow; else by its life)
		const full = arc >= 6.2, g = new THREE.RingGeometry(inner !== null ? r * inner : full ? r * 0.82 : r * 0.35, r, 28, 1, full ? 0 : -aim - arc / 2, full ? 6.2832 : arc); g.rotateX(-Math.PI / 2);
		const m = new THREE.Mesh(g, this.mat(css, opacity !== null ? opacity : life > 1 ? 0.35 : 0.55)); m.position.set(x, y + 0.12, z); this.push(m, life);
	}
	/** A straight bar from a point along a unit direction. */
	bar(from, dir, len, width, css, life = 0.2) {
		const g = new THREE.BoxGeometry(width, width * 0.5, len), m = new THREE.Mesh(g, this.mat(css, 0.75));
		m.position.set(from[0] + dir[0] * len / 2, from[1] + dir[1] * len / 2, from[2] + dir[2] * len / 2); m.lookAt(from[0] + dir[0] * len, from[1] + dir[1] * len, from[2] + dir[2] * len); this.push(m, life);
	}
	update(dt) {
		for (let i = this.list.length - 1; i >= 0; i--) { const f = this.list[i]; f.t += dt; f.mesh.material.opacity = f.o * Math.max(0, 1 - f.t / f.life);
			if (f.t >= f.life) { this.scene.remove(f.mesh); f.mesh.geometry.dispose(); f.mesh.material.dispose(); this.list.splice(i, 1); } }
	}
}

// ---------------------------------------------------------------- the camera
/** A third-person camera behind and above a point. yaw: where it looks on the ground plane ([sin, cos]). */
export function placeCamera(camera, room, target, yaw, pitch, dist) {
	const fx = Math.sin(yaw), fz = Math.cos(yaw), ch = Math.cos(pitch), sh = Math.sin(pitch);
	// walk out from the lead toward where the camera wants to be, and stop before the first thing in the way (a wall,
	// a rise, the room's edge): the camera never sits inside the terrain or outside the room
	let d = dist;
	for (let t = 0.6; t <= dist + 1e-6; t += 0.4) {
		const px = target[0] - fx * ch * t, py = target[1] + sh * t, pz = target[2] - fz * ch * t;
		if (groundAt(room, px, pz) > py - 0.45) { d = Math.max(0.8, t - 0.5); break; }
	}
	const x = target[0] - fx * ch * d, y = target[1] + sh * d, z = target[2] - fz * ch * d;
	camera.position.set(x, y, z);
	camera.lookAt(target[0], target[1], target[2]);
	// the camera's right on the ground plane (forward × up), for the billboards
	return new THREE.Vector3(-fz, 0, fx);
}
export { facingRow };
