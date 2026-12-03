// b333ps/js/owncar.js — Beeps's own car, drawn as itself. (Owner, 2026-12-03: "we need better graphics on the cars I want
// it to be actually identifiable": his is a small silver five-door hatchback of the late 2000s, with a black hood.)
//
// Not boxes: one smooth skin, lofted through the car's outline. Along its length the car is cut into rings; each ring
// is eleven points a side (LEVELS: under the floor, the sill, the door, the shoulder, the belt line, the top of the
// glass, the roof), placed from four curves read off the real car's side and plan views: how high the top is (TOP: a
// short hood that falls to the nose and runs up into a long raked windscreen, a roof that is highest over the front
// seats, an upright hatch), how high the belt line is (BELT, rising to the back), the floor (FLOOR) and the half width
// (WIDE). The paint is one picture (a canvas) laid on that skin by ring and level, so the glass, the black hood, the
// lamps, the door lines and the wheel arches are drawn where the car's own shape puts them, with clean edges.
//
//   buildOwnCar(THREE, { colour, hood }) -> { meshes: [the skin, the black trim], info }
//   info: { top(z), belt(z), wide(z), paint(z, level) -> '#rrggbb' (what is painted there), LEVELS }
// Heights here are above the road; G is the road below the car's middle (car.js: where the body rides).
export const G = -0.765, FRONT = 1.9, BACK = -1.9, LEVELS = 10;
const TOP = [[-1.9, 0.98], [-1.84, 1.15], [-1.72, 1.38], [-1.55, 1.51], [-1.2, 1.555], [-0.3, 1.57], [0.15, 1.5], [0.45, 1.32], [0.75, 1.12], [1.0, 0.99], [1.3, 0.94], [1.6, 0.88], [1.8, 0.82], [1.9, 0.77]];
const BELT = [[-1.9, 0.96], [-1.7, 1.07], [-1.2, 1.05], [-0.4, 1.0], [0.5, 0.96], [1.0, 0.93], [1.3, 0.89], [1.6, 0.83], [1.8, 0.78], [1.9, 0.74]];
const FLOOR = [[-1.9, 0.3], [-1.6, 0.22], [1.6, 0.22], [1.9, 0.28]];
const WIDE = [[-1.9, 0.78], [-1.7, 0.9], [-1.3, 0.95], [1.2, 0.95], [1.65, 0.9], [1.9, 0.74]];
const WHEEL_Z = 1.28, WHEEL_H = 0.355, ARCH = 0.45;

/** A smooth curve through points [[z, value]...] (z rising): a cubic through each, with the slope of its neighbours. */
function curve(pts) {
	const n = pts.length, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); });
	return (z) => {
		if (z <= pts[0][0]) return pts[0][1]; if (z >= pts[n - 1][0]) return pts[n - 1][1];
		let i = 0; while (z > pts[i + 1][0]) i++;
		const h = pts[i + 1][0] - pts[i][0], t = (z - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
		return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
	};
}
const top = curve(TOP), belt = curve(BELT), floor = curve(FLOOR), wide = curve(WIDE);
const lerp = (a, b, t) => a + (b - a) * t;
/** One ring: [x (of the half width, 0..1), height] for each level, at z. */
function ring(z) {
	const t = top(z), b = belt(z), f = floor(z), rise = t - b, cab = Math.max(0, Math.min(1, (rise - 0.06) / 0.3)), c = cab * cab * (3 - 2 * cab);
	return [
		[0, f], [0.8, f], [0.97, f + 0.07], [1, lerp(f, b, 0.3)], [1, lerp(f, b, 0.7)], [0.975, b - 0.03], [0.94, b],
		[lerp(0.86, 0.81, c), b + rise * lerp(0.55, 0.86, c)], [lerp(0.78, 0.74, c), b + rise * lerp(0.8, 0.96, c)], [lerp(0.45, 0.42, c), b + rise * lerp(0.95, 0.995, c)], [0, t],
	];
}
/** The level (0..10, with parts) at which the side of the car is h high, at z: for drawing on the doors by height. */
function levelAt(z, h) {
	const r = ring(z);
	for (let k = 1; k < 6; k++) if (h <= r[k + 1][1]) return k + Math.max(0, Math.min(1, (h - r[k][1]) / Math.max(1e-6, r[k + 1][1] - r[k][1])));
	return 6;
}

// ---------------------------------------------------------------- the paint
const PW = 2048, PH = 512, LOFT = 1536, CAP = 248;   // (the skin takes the left 1536 px, nose at the left; then the two ends)
const px = (z) => (FRONT - z) / (FRONT - BACK) * LOFT, py = (lv) => lv / LEVELS * PH;
const CAP_H = [0.28, 1.02], CAP_W = 0.8;
const capX = (end, x) => LOFT + 8 + end * (CAP + 8) + (x / CAP_W * 0.5 + 0.5) * CAP, capY = (h) => (1 - (h - CAP_H[0]) / (CAP_H[1] - CAP_H[0])) * PH;
function paint(doc, colour, hood) {
	const cv = doc.createElement('canvas'); cv.width = PW; cv.height = PH;
	const g = cv.getContext('2d', { willReadFrequently: true });
	const poly = (pts, fill, stroke, w = 3) => { g.beginPath(); pts.forEach(([z, lv], i) => (i ? g.lineTo(px(z), py(lv)) : g.moveTo(px(z), py(lv)))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
	const line = (pts, stroke, w = 2) => { g.beginPath(); pts.forEach(([z, lv], i) => (i ? g.lineTo(px(z), py(lv)) : g.moveTo(px(z), py(lv)))); g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
	const glassOf = (z0, z1) => { const gr = g.createLinearGradient(px(z0), 0, px(z1), 0); gr.addColorStop(0, '#46627a'); gr.addColorStop(1, '#1f2c38'); return gr; };
	const TRIM = '#0d0f11', SEAM = 'rgba(40, 44, 50, 0.75)', LENS = '#aeb9c2';
	g.fillStyle = colour; g.fillRect(0, 0, PW, PH);
	// under the floor, and the chins of the two bumpers
	g.fillStyle = '#15171a'; g.fillRect(0, 0, LOFT, py(1.35));
	poly([[FRONT, 1.3], [FRONT, 2.3], [1.72, 2.1], [1.7, 1.3]], '#22252a'); poly([[BACK, 1.3], [BACK, 2.3], [-1.72, 2.1], [-1.7, 1.3]], '#22252a');
	// the wheel arches: the dark inside of them, and their lip
	for (const zc of [WHEEL_Z, -WHEEL_Z]) {
		const edge = []; for (let i = 0; i <= 28; i++) { const z = zc - ARCH + 2 * ARCH * i / 28, dz = z - zc; edge.push([z, levelAt(z, WHEEL_H + Math.sqrt(Math.max(0, ARCH * ARCH - dz * dz)))]); }
		poly([[zc - ARCH, 0], ...edge, [zc + ARCH, 0]], '#0b0c0e'); line(edge, 'rgba(95, 100, 108, 0.9)', 4);
	}
	// the black hood, from the windscreen's foot to just short of the nose; the wipers' tray behind it
	poly([[1.0, 6.3], [1.5, 6.36], [1.8, 6.42], [1.87, 7.2], [1.87, 10], [1.0, 10]], hood);
	g.fillStyle = TRIM; g.fillRect(px(1.04), py(7), px(0.97) - px(1.04), py(10) - py(7));
	// the windscreen (the pillars each side of it stay the body's colour) and the back window
	poly([[0.97, 7.95], [0.22, 7.9], [0.2, 10.2], [0.97, 10.2]], glassOf(0.97, 0.2)); line([[0.97, 10.2], [0.97, 7.95], [0.22, 7.9], [0.2, 10.2]], TRIM, 5);
	poly([[-1.5, 7.8], [-1.8, 7.75], [-1.8, 10.2], [-1.5, 10.2]], glassOf(-1.5, -1.8)); line([[-1.5, 10.2], [-1.5, 7.8], [-1.8, 7.75], [-1.8, 10.2]], TRIM, 5);
	line([[-1.46, 9.3], [-1.46, 10]], '#c8271d', 5);                                          // the high stop lamp
	// the side glass: one sweep from the mirror to the thick pillar at the back, the post between the doors black
	poly([[0.84, 6.1], [0.7, 6.93], [-1.08, 6.93], [-1.3, 6.5], [-1.34, 6.1]], glassOf(0.84, -1.34), TRIM, 5);
	g.fillStyle = TRIM; g.fillRect(px(-0.3), py(6.02), px(-0.4) - px(-0.3), py(7) - py(6.02));
	line([[0.5, 6.1], [0.5, 6.93]], TRIM, 4);                                                // the little window by the mirror
	poly([[0.86, 6.05], [0.7, 6.05], [0.72, 6.5]], TRIM);                                    // the mirror's foot
	// the doors' lines, their handles, the filler cap
	line([[0.8, 6], [0.78, 3.4], [0.72, 2.2]], SEAM); line([[-0.35, 6], [-0.35, 2.2]], SEAM); line([[-1.14, 6.3], [-1.02, 4.2], [-0.86, 3.2]], SEAM); line([[0.72, 2.2], [-0.8, 2.2]], SEAM);
	for (const z of [-0.06, -0.84]) { g.fillStyle = '#8f959c'; g.strokeStyle = SEAM; g.lineWidth = 2; g.beginPath(); g.roundRect(px(z), py(5.42), px(z - 0.16) - px(z), py(5.72) - py(5.42), 5); g.fill(); g.stroke(); }
	g.beginPath(); g.arc(px(-1.47), py(4.9), 13, 0, 7); g.strokeStyle = SEAM; g.lineWidth = 2; g.stroke();
	line([[FRONT, 4.25], [1.62, 4.45]], SEAM); line([[BACK, 4.1], [-1.64, 4.2]], SEAM);       // where the bumpers meet the wings
	// the headlamps: big clear ones that sweep back up the wing beside the hood
	poly([[1.9, 4.75], [1.9, 6.05], [1.72, 6.22], [1.42, 6.26], [1.36, 6.08], [1.6, 5.25], [1.8, 4.75]], LENS, '#23272c', 4);
	g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(px(1.72), py(5.55), 15, 0, 7); g.fill(); g.strokeStyle = '#4a5057'; g.lineWidth = 3; g.stroke();
	g.fillStyle = '#f0a23a'; g.beginPath(); g.arc(px(1.5), py(5.95), 7, 0, 7); g.fill();
	// the tail lamps: tall, on the corners beside the hatch
	poly([[-1.9, 4.35], [-1.9, 6.42], [-1.72, 6.38], [-1.62, 5.6], [-1.7, 4.4]], '#d3261c', '#5a1512', 3);
	poly([[-1.9, 4.4], [-1.9, 4.95], [-1.67, 4.95], [-1.7, 4.45]], '#f2e8e2');
	// ---- the nose, seen from in front (x across, h up)
	const box = (end, x0, h0, x1, h1, fill, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(capX(end, x0), capY(h1), capX(end, x1) - capX(end, x0), capY(h0) - capY(h1), r); g.fill(); };
	box(0, -0.8, 0.26, 0.8, 0.37, '#22252a');
	for (const s of [-1, 1]) { g.fillStyle = LENS; g.beginPath(); g.moveTo(capX(0, s * 0.8), capY(0.55)); g.lineTo(capX(0, s * 0.44), capY(0.6)); g.lineTo(capX(0, s * 0.36), capY(0.74)); g.lineTo(capX(0, s * 0.8), capY(0.8)); g.closePath(); g.fill(); g.strokeStyle = '#23272c'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(capX(0, s * 0.56), capY(0.67), 11, 0, 7); g.fill(); g.strokeStyle = '#4a5057'; g.lineWidth = 2; g.stroke(); }
	box(0, -0.28, 0.66, 0.28, 0.7, TRIM, 4);                                                   // the slit of a grille
	g.beginPath(); g.moveTo(capX(0, -0.44), capY(0.57)); g.lineTo(capX(0, 0.44), capY(0.57)); g.lineTo(capX(0, 0.56), capY(0.39)); g.lineTo(capX(0, -0.56), capY(0.39)); g.closePath(); g.fillStyle = TRIM; g.fill();   // the wide intake under it
	for (const h of [0.44, 0.5]) { g.strokeStyle = '#3a3e44'; g.lineWidth = 2; g.beginPath(); g.moveTo(capX(0, -0.5), capY(h)); g.lineTo(capX(0, 0.5), capY(h)); g.stroke(); }
	box(0, -0.17, 0.42, 0.17, 0.53, '#f4f4ef', 3);                                            // the number plate
	// ---- the tail, seen from behind
	box(1, -0.8, 0.28, 0.8, 0.42, '#22252a');
	g.strokeStyle = SEAM; g.lineWidth = 2; g.beginPath(); g.moveTo(capX(1, -0.8), capY(0.58)); g.lineTo(capX(1, 0.8), capY(0.58)); g.stroke();   // the hatch's lower edge
	for (const s of [-1, 1]) { box(1, s * 0.52, 0.7, s * 0.8, 1.0, '#d3261c'); box(1, s * 0.52, 0.62, s * 0.8, 0.7, '#f2e8e2'); box(1, s * 0.5, 0.46, s * 0.62, 0.5, '#b3221a', 2); }
	box(1, -0.3, 0.62, 0.3, 0.82, '#2a2d32', 6); box(1, -0.17, 0.64, 0.17, 0.78, '#f4f4ef', 3); box(1, -0.2, 0.835, 0.2, 0.86, '#9aa1a8', 3);   // the plate in its recess, the handle over it
	return cv;
}

// ---------------------------------------------------------------- the skin
/** The skin's shape alone: { geo } (step: how far apart the rings are cut). */
function skinOf(THREE, STEP) {
	const N = Math.round((FRONT - BACK) / STEP), pos = [], uv = [], idx = [], centre = [];
	// two halves (s: -1 the car's right, +1 its left), each ring 11 points; the same paint on both
	for (const s of [-1, 1]) {
		const base = pos.length / 3;
		for (let i = 0; i <= N; i++) {
			const z = BACK + i * STEP, r = ring(z), w = wide(z);
			r.forEach(([x, h], k) => { pos.push(s * x * w, h + G, z); uv.push(px(z) / PW, py(k) / PH); if (!x) centre.push(pos.length / 3 - 1); });
		}
		for (let i = 0; i < N; i++) for (let k = 0; k < LEVELS; k++) {
			const a = base + i * (LEVELS + 1) + k, b = a + 1, c = a + LEVELS + 1, d = c + 1;
			if (s < 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
		}
	}
	// the two ends, each its own flat face with its own picture
	for (const end of [0, 1]) {
		const z = end ? BACK : FRONT, r = ring(z), w = wide(z), base = pos.length / 3;
		for (const s of [-1, 1]) r.forEach(([x, h]) => { pos.push(s * x * w, h + G, z); uv.push(capX(end, (end ? -s : s) * x * w) / PW, capY(h) / PH); });
		for (let k = 0; k < LEVELS; k++) { const a = base + k, b = a + 1, c = base + LEVELS + 1 + k, d = c + 1; if (end) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
	}
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
	geo.computeVertexNormals();
	{ const n = geo.attributes.normal; for (const i of centre) { const y = n.getY(i), z = n.getZ(i), l = Math.hypot(y, z) || 1; n.setXYZ(i, 0, y / l, z / l); } }   // (no crease down the middle of the roof)
	return geo;
}

/**
 * The other cars on the road, all drawn in two goes: small hatchbacks of the same cut as his, each in its own colour
 * (the paint is white; a car's colour is laid over the paint only, so its glass, lamps and tyres stay what they are).
 *   buildFleet(THREE, max) -> { body, wheels (4 a car), set(i, x, y, z, yaw, colour (a THREE.Color), tall), show(n) }
 */
export function buildFleet(THREE, max, doc = globalThis.document) {
	const tex = new THREE.CanvasTexture(paint(doc, '#ffffff', '#ffffff'));
	tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const mat = new THREE.MeshLambertMaterial({ map: tex });
	mat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#if defined( USE_COLOR )\n\tdiffuseColor.rgb *= mix( vec3( 1.0 ), vColor, smoothstep( 0.86, 0.97, min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) );\n#endif'); };
	const body = new THREE.InstancedMesh(skinOf(THREE, 0.1), mat, max);
	// a wheel: the tyre, and a grey hub that shows on its outer face
	const parts = [[new THREE.CylinderGeometry(0.36, 0.36, 0.3, 12), [0.05, 0.055, 0.065]], [new THREE.CylinderGeometry(0.21, 0.21, 0.33, 8), [0.42, 0.44, 0.47]]];
	const wp = [], wn = [], wc = [], wi = []; let at = 0;
	for (const [g, c] of parts) { g.rotateZ(Math.PI / 2); wp.push(...g.attributes.position.array); wn.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) wc.push(...c); for (const i of g.index.array) wi.push(i + at); at += g.attributes.position.count; g.dispose(); }
	const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); wg.setIndex(wi);
	const wheels = new THREE.InstancedMesh(wg, new THREE.MeshLambertMaterial({ vertexColors: true }), max * 4);
	for (const m of [body, wheels]) { m.frustumCulled = false; m.count = 0; }
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), S = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
	return {
		body, wheels,
		/** Car i stands on the road at height y, facing yaw. tall: how much taller than his it is (1: the same). */
		set(i, x, y, z, yaw, colour, tall = 1) {
			Q.setFromAxisAngle(UP, yaw);
			body.setMatrixAt(i, M.compose(V.set(x, y - G * tall, z), Q, S.set(1, tall, 1))); body.setColorAt(i, colour);
			let k = 0; for (const sx of [-1, 1]) for (const sz of [-1, 1]) { V.set(sx * 0.82, 0.36, sz * WHEEL_Z).applyQuaternion(Q); wheels.setMatrixAt(i * 4 + k++, M.compose(V.set(V.x + x, V.y + y, V.z + z), Q, ONE)); }
		},
		show(n) { body.count = n; wheels.count = n * 4; body.instanceMatrix.needsUpdate = wheels.instanceMatrix.needsUpdate = true; if (body.instanceColor) body.instanceColor.needsUpdate = true; },
	};
}

export function buildOwnCar(THREE, look = {}, doc = globalThis.document) {
	const colour = look.colour || '#c6cbd1', hood = look.hood || '#16181b';
	const geo = skinOf(THREE, 0.05);
	const canvas = paint(doc, colour, hood), tex = new THREE.CanvasTexture(canvas);
	tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const skin = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
	// the black trim that stands off the skin: the two door mirrors, and the aerial on the roof
	const parts = [];
	const put = (g, x, y, z, rx = 0) => { const m = new THREE.Matrix4().makeRotationX(rx); m.setPosition(x, y, z); parts.push(g.applyMatrix4(m)); };
	for (const s of [-1, 1]) { put(new THREE.BoxGeometry(0.2, 0.13, 0.1), s * (wide(0.74) * 0.94 + 0.09), belt(0.74) + G + 0.07, 0.74); put(new THREE.BoxGeometry(0.1, 0.05, 0.06), s * (wide(0.74) * 0.94 + 0.02), belt(0.74) + G + 0.03, 0.76); }
	put(new THREE.BoxGeometry(0.02, 0.02, 0.3), 0, top(-1.25) + G + 0.08, -1.35, 0.55);
	const tp = [], tn = [], ti = []; let at = 0;
	for (const g of parts) { tp.push(...g.attributes.position.array); tn.push(...g.attributes.normal.array); for (const i of g.index.array) ti.push(i + at); at += g.attributes.position.count; g.dispose(); }
	const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)); tg.setIndex(ti);
	const trim = new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: '#0d0f11' }));
	const ctx = canvas.getContext('2d');
	const info = {
		top, belt, wide, floor, LEVELS, G,
		/** What is painted on the skin at z, on a level (0 the floor's middle .. 6 the belt line .. 10 the roof's middle). */
		paint(z, level) { const d = ctx.getImageData(Math.round(px(z)), Math.round(py(level)), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join(''); },
	};
	return { meshes: [skin, trim], info };
}
