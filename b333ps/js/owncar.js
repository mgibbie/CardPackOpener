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
const WHEEL_H = 0.355, ARCH = 0.45;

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
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * A model's shape, ready to cut into rings. base: how far from its middle the axles are (car.js TUNE.base: the wheel
 * arches are painted where the wheels are).
 */
function shapeOf(model, base) {
	const top = curve(model.TOP), belt = curve(model.BELT), floor = curve(model.FLOOR), wide = curve(model.WIDE);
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
	return { model, top, belt, floor, wide, ring, levelAt, F: model.TOP[model.TOP.length - 1][0], B: model.TOP[0][0], base: base || model.base || 1.28, capH: model.capH || [0.28, 1.02], capW: model.capW || 0.8 };
}

// ---------------------------------------------------------------- the paint
const PW = 2048, PH = 512, LOFT = 1536, CAP = 248;   // (the skin takes the left 1536 px, nose at the left; then the two ends)
const TRIM = '#0d0f11', SEAM = 'rgba(40, 44, 50, 0.75)', LENS = '#aeb9c2', RED = '#d3261c', CHROME = '#b8bec5', AMBER = '#f0a23a', PLATE = '#f4f4ef';
/** Where the paint goes: z along the car and a level round it -> a pixel; and the two end pictures (x across, h up). */
function sheet(S) {
	const px = (z) => (S.F - z) / (S.F - S.B) * LOFT, py = (lv) => lv / LEVELS * PH;
	const capX = (end, x) => LOFT + 8 + end * (CAP + 8) + (x / S.capW * 0.5 + 0.5) * CAP, capY = (h) => (1 - (h - S.capH[0]) / (S.capH[1] - S.capH[0])) * PH;
	return { px, py, capX, capY };
}
function paint(doc, S, colour, look = {}) {
	const { px, py, capX, capY } = sheet(S), F = S.F, B = S.B, hood = look.hood || colour, levelAt = S.levelAt;
	const cv = doc.createElement('canvas'); cv.width = PW; cv.height = PH;
	const g = cv.getContext('2d', { willReadFrequently: true });
	const poly = (pts, fill, stroke, w = 3) => { g.beginPath(); pts.forEach(([z, lv], i) => (i ? g.lineTo(px(z), py(lv)) : g.moveTo(px(z), py(lv)))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
	const line = (pts, stroke, w = 2) => { g.beginPath(); pts.forEach(([z, lv], i) => (i ? g.lineTo(px(z), py(lv)) : g.moveTo(px(z), py(lv)))); g.strokeStyle = stroke; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
	const glassOf = (z0, z1) => { const gr = g.createLinearGradient(px(z0), 0, px(z1), 0); gr.addColorStop(0, '#46627a'); gr.addColorStop(1, '#1f2c38'); return gr; };
	const box = (end, x0, h0, x1, h1, fill, r = 0) => { g.fillStyle = fill; g.beginPath(); g.roundRect(capX(end, x0), capY(h1), capX(end, x1) - capX(end, x0), capY(h0) - capY(h1), r); g.fill(); };
	// (what the other models are drawn with)
	const d = {
		g, px, py, capX, capY, poly, line, glassOf, box, F, B, colour, levelAt,
		/** A window in the top of the car, from z0 to z1 (the windscreen, or the back one). */
		screen(z0, z1) { poly([[z0, 7.95], [z1, 7.9], [z1, 10.2], [z0, 10.2]], glassOf(z0, z1)); line([[z0, 10.2], [z0, 7.95], [z1, 7.9], [z1, 10.2]], TRIM, 5); },
		side(pts) { poly(pts, glassOf(pts[0][0], pts[pts.length - 1][0]), TRIM, 5); },
		post(z0, z1) { g.fillStyle = TRIM; g.fillRect(px(z0), py(6.02), px(z1) - px(z0), py(7) - py(6.02)); },
		band(z0, z1, l0, l1, fill) { g.fillStyle = fill; g.fillRect(px(z0), py(l0), px(z1) - px(z0), py(l1) - py(l0)); },
		seams(lines) { for (const l of lines) line(l, SEAM); },
		handle(z, fill = '#8f959c') { g.fillStyle = fill; g.strokeStyle = SEAM; g.lineWidth = 2; g.beginPath(); g.roundRect(px(z), py(5.42), px(z - 0.16) - px(z), py(5.72) - py(5.42), 5); g.fill(); g.stroke(); },
		dot(z, lv, r, fill, stroke) { g.fillStyle = fill; g.beginPath(); g.arc(px(z), py(lv), r, 0, 7); g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } },
		/** A round thing on an end picture, r metres across its half. */
		capDot(end, x, h, r, fill, stroke) { g.fillStyle = fill; g.beginPath(); g.ellipse(capX(end, x), capY(h), r / S.capW * 0.5 * CAP, r / (S.capH[1] - S.capH[0]) * PH, 0, 0, 7); g.fill(); if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } },
		capPoly(end, pts, fill) { g.beginPath(); pts.forEach(([x, h], i) => (i ? g.lineTo(capX(end, x), capY(h)) : g.moveTo(capX(end, x), capY(h)))); g.closePath(); g.fillStyle = fill; g.fill(); },
	};
	g.fillStyle = colour; g.fillRect(0, 0, PW, PH);
	// under the floor, and the chins of the two bumpers
	g.fillStyle = '#15171a'; g.fillRect(0, 0, LOFT, py(1.35));
	poly([[F, 1.3], [F, 2.3], [F - 0.18, 2.1], [F - 0.2, 1.3]], '#22252a'); poly([[B, 1.3], [B, 2.3], [B + 0.18, 2.1], [B + 0.2, 1.3]], '#22252a');
	// the wheel arches: the dark inside of them, and their lip
	for (const zc of [S.base, -S.base]) {
		const edge = []; for (let i = 0; i <= 28; i++) { const z = zc - ARCH + 2 * ARCH * i / 28, dz = z - zc; edge.push([z, levelAt(z, WHEEL_H + Math.sqrt(Math.max(0, ARCH * ARCH - dz * dz)))]); }
		poly([[zc - ARCH, 0], ...edge, [zc + ARCH, 0]], '#0b0c0e'); line(edge, 'rgba(95, 100, 108, 0.9)', 4);
	}
	if (S.model.draw) { S.model.draw(d); return cv; }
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
	line([[F, 4.25], [1.62, 4.45]], SEAM); line([[B, 4.1], [-1.64, 4.2]], SEAM);       // where the bumpers meet the wings
	// the headlamps: big clear ones that sweep back up the wing beside the hood
	poly([[1.9, 4.75], [1.9, 6.05], [1.72, 6.22], [1.42, 6.26], [1.36, 6.08], [1.6, 5.25], [1.8, 4.75]], LENS, '#23272c', 4);
	g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(px(1.72), py(5.55), 15, 0, 7); g.fill(); g.strokeStyle = '#4a5057'; g.lineWidth = 3; g.stroke();
	g.fillStyle = '#f0a23a'; g.beginPath(); g.arc(px(1.5), py(5.95), 7, 0, 7); g.fill();
	// the tail lamps: tall, on the corners beside the hatch
	poly([[-1.9, 4.35], [-1.9, 6.42], [-1.72, 6.38], [-1.62, 5.6], [-1.7, 4.4]], '#d3261c', '#5a1512', 3);
	poly([[-1.9, 4.4], [-1.9, 4.95], [-1.67, 4.95], [-1.7, 4.45]], '#f2e8e2');
	// ---- the nose, seen from in front (x across, h up)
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

// ---------------------------------------------------------------- the models
// Each: the four curves (heights above the road, z from the tail to the nose), and what is painted on it. All are
// Toyotas (owner, 2026-12-03: "give the buyable cars their own shapes, only toyotas"). No badge or lettering is drawn.
const FLOOR_OF = (h, f = 0.22) => [[-h, f + 0.08], [-h + 0.3, f], [h - 0.3, f], [h, f + 0.06]];
export const MODELS = {
	// his: a small five-door hatchback of the late 2000s (the shape this file began with)
	yaris: {
		says: 'Yaris, five-door (late 2000s)', mirror: 0.74, aerial: true,
		TOP: [[-1.9, 0.98], [-1.84, 1.15], [-1.72, 1.38], [-1.55, 1.51], [-1.2, 1.555], [-0.3, 1.57], [0.15, 1.5], [0.45, 1.32], [0.75, 1.12], [1.0, 0.99], [1.3, 0.94], [1.6, 0.88], [1.8, 0.82], [1.9, 0.77]],
		BELT: [[-1.9, 0.96], [-1.7, 1.07], [-1.2, 1.05], [-0.4, 1.0], [0.5, 0.96], [1.0, 0.93], [1.3, 0.89], [1.6, 0.83], [1.8, 0.78], [1.9, 0.74]],
		FLOOR: [[-1.9, 0.3], [-1.6, 0.22], [1.6, 0.22], [1.9, 0.28]],
		WIDE: [[-1.9, 0.78], [-1.7, 0.9], [-1.3, 0.95], [1.2, 0.95], [1.65, 0.9], [1.9, 0.74]],
	},
	// Nana's Sedan: the family sedan of the late 1990s. Three boxes: a long flat hood, an upright cabin, a trunk
	camry: {
		says: 'Camry (late 1990s)', mirror: 0.72, base: 1.42,
		TOP: [[-2.1, 0.96], [-2.02, 1.05], [-1.7, 1.08], [-1.38, 1.09], [-1.1, 1.26], [-0.8, 1.41], [-0.3, 1.45], [0.2, 1.43], [0.5, 1.26], [0.85, 1.02], [1.2, 0.98], [1.7, 0.93], [2.0, 0.86], [2.1, 0.78]],
		BELT: [[-2.1, 0.94], [-1.9, 1.02], [-1.38, 1.05], [-0.4, 1.0], [0.85, 0.96], [1.2, 0.94], [1.7, 0.89], [2.0, 0.82], [2.1, 0.75]],
		FLOOR: FLOOR_OF(2.1),
		WIDE: [[-2.1, 0.76], [-1.85, 0.9], [-1.4, 0.95], [1.3, 0.95], [1.8, 0.9], [2.1, 0.74]],
		draw(d) {
			const { F, B } = d;
			d.screen(0.85, 0.24); d.screen(-0.82, -1.36);
			d.side([[0.74, 6.1], [0.52, 6.93], [-0.72, 6.93], [-1.08, 6.1]]); d.post(-0.12, -0.22);
			d.seams([[[0.78, 6], [0.76, 3.4], [0.7, 2.2]], [[-0.17, 6], [-0.17, 2.2]], [[-1.02, 6.1], [-1.0, 4.4], [-0.92, 3.3]], [[0.7, 2.2], [-0.9, 2.2]], [[0.9, 7.3], [F - 0.12, 7.4]], [[-1.4, 7.2], [-1.4, 10]], [[-1.4, 7.2], [B + 0.1, 7.3]]]);
			d.line([[F - 0.25, 4.25], [B + 0.25, 4.25]], 'rgba(70, 66, 58, 0.7)', 5);                 // the rubbing strip along the doors
			d.handle(0.12); d.handle(-0.76);
			d.poly([[F, 4.9], [F, 6.0], [F - 0.3, 6.05], [F - 0.32, 5.1]], LENS, '#23272c', 3); d.poly([[F - 0.31, 5.1], [F - 0.3, 6.05], [F - 0.44, 6.05], [F - 0.44, 5.25]], AMBER, '#23272c', 2);
			d.poly([[B, 4.9], [B, 6.25], [B + 0.34, 6.25], [B + 0.32, 5.05]], RED, '#5a1512', 3);
			// the nose: two wide lamps, a chrome-edged grille between them, the plate under it
			d.box(0, -0.8, 0.26, 0.8, 0.36, '#22252a');
			for (const s of [-1, 1]) { d.box(0, s * 0.36, 0.61, s * 0.79, 0.74, LENS, 4); d.capDot(0, s * 0.52, 0.675, 0.05, '#fff3b8', '#4a5057'); d.box(0, s * 0.68, 0.61, s * 0.79, 0.74, AMBER, 3); }
			d.box(0, -0.34, 0.6, 0.34, 0.75, CHROME, 4); d.box(0, -0.31, 0.62, 0.31, 0.73, TRIM, 3); for (const h of [0.655, 0.695]) d.box(0, -0.31, h - 0.006, 0.31, h + 0.006, '#5a6068');
			d.box(0, -0.5, 0.38, 0.5, 0.46, TRIM, 4); d.box(0, -0.17, 0.47, 0.17, 0.58, PLATE, 3);
			// the tail: wide lamps joined by a red panel, the plate on the bumper
			d.box(1, -0.8, 0.28, 0.8, 0.4, '#22252a');
			d.box(1, -0.32, 0.72, 0.32, 0.9, '#8f1d16', 3);
			for (const s of [-1, 1]) { d.box(1, s * 0.3, 0.7, s * 0.8, 0.92, RED, 4); d.box(1, s * 0.3, 0.7, s * 0.44, 0.78, '#f2e8e2', 2); }
			d.box(1, -0.17, 0.46, 0.17, 0.58, PLATE, 3); d.box(1, -0.2, 0.93, 0.2, 0.95, '#9aa1a8', 2);
		},
	},
	// the Hot Hatch: today's rally-bred one. Lower and wider than his, swollen arches, a black roof, three exhausts
	grcorolla: {
		says: 'GR Corolla', mirror: 0.74, spoiler: true,
		TOP: [[-1.9, 0.95], [-1.86, 1.1], [-1.72, 1.3], [-1.5, 1.45], [-1.2, 1.485], [-0.3, 1.5], [0.2, 1.45], [0.5, 1.27], [0.85, 1.04], [1.2, 0.99], [1.6, 0.92], [1.82, 0.84], [1.9, 0.76]],
		BELT: [[-1.9, 0.93], [-1.7, 1.1], [-1.2, 1.08], [-0.4, 1.02], [0.5, 0.98], [0.85, 0.96], [1.2, 0.94], [1.6, 0.87], [1.82, 0.79], [1.9, 0.72]],
		FLOOR: FLOOR_OF(1.9, 0.19),
		WIDE: [[-1.9, 0.8], [-1.6, 0.97], [-1.28, 1.0], [-0.6, 0.94], [0.6, 0.94], [1.28, 1.0], [1.65, 0.95], [1.9, 0.76]],
		draw(d) {
			const { F, B } = d;
			d.poly([[0.3, 7.9], [-1.5, 7.9], [-1.5, 10.2], [0.3, 10.2]], '#141619');                 // the black roof
			d.screen(0.85, 0.24); d.screen(-1.45, -1.78);
			d.poly([[1.5, 8.5], [1.2, 8.5], [1.18, 9.1], [1.5, 9.1]], TRIM);                         // the hood's two vents
			d.side([[0.76, 6.1], [0.6, 6.93], [-1.05, 6.93], [-1.3, 6.5], [-1.34, 6.1]]); d.post(-0.3, -0.4);
			d.band(0.82, -0.82, 1.35, 2.35, '#15171a');                                             // the black sills
			d.poly([[0.8, 4.7], [0.8, 3.3], [0.7, 3.5], [0.7, 4.5]], TRIM);                          // the vent behind the front wheel
			d.seams([[[0.66, 6], [0.64, 3.4], [0.6, 2.4]], [[-0.35, 6], [-0.35, 2.4]], [[-1.14, 6.3], [-1.02, 4.2], [-0.86, 3.2]]]);
			d.handle(-0.06, '#141619'); d.handle(-0.84, '#141619');
			d.poly([[F, 5.35], [F, 6.0], [F - 0.5, 6.25], [F - 0.55, 6.05], [F - 0.25, 5.5]], '#20252b', '#0d0f11', 3); d.line([[F - 0.02, 5.85], [F - 0.45, 6.1]], '#eef6ff', 4);   // slim lamps, a white strip in each
			d.poly([[B, 5.5], [B, 6.35], [B + 0.34, 6.35], [B + 0.28, 5.7]], '#7d1811', '#2a0b09', 4); d.line([[B + 0.03, 6.1], [B + 0.28, 6.15]], '#ff6a5a', 4);
			// the nose: slim lamps over one great black grille, a vent at each corner
			for (const s of [-1, 1]) { d.box(0, s * 0.4, 0.62, s * 0.8, 0.69, '#20252b', 3); d.box(0, s * 0.42, 0.65, s * 0.78, 0.67, '#eef6ff'); d.box(0, s * 0.64, 0.3, s * 0.8, 0.5, TRIM, 4); }
			d.capPoly(0, [[-0.46, 0.6], [0.46, 0.6], [0.6, 0.27], [-0.6, 0.27]], TRIM);
			for (const h of [0.34, 0.41, 0.48, 0.55]) d.box(0, -0.52, h - 0.005, 0.52, h + 0.005, '#33373d');
			d.box(0, -0.17, 0.36, 0.17, 0.47, PLATE, 3);
			// the tail: slim lamps and a black bar between them, a black valance, three exhaust pipes
			for (const s of [-1, 1]) { d.box(1, s * 0.33, 0.73, s * 0.8, 0.86, '#2a0b09', 4); d.box(1, s * 0.34, 0.74, s * 0.79, 0.85, '#7d1811', 4); d.box(1, s * 0.36, 0.8, s * 0.77, 0.83, '#ff6a5a', 2); }
			d.box(1, -0.34, 0.76, 0.34, 0.83, TRIM, 2); d.box(1, -0.17, 0.52, 0.17, 0.64, PLATE, 3);
			d.box(1, -0.74, 0.2, 0.74, 0.42, TRIM, 6); for (const x of [-0.2, 0, 0.2]) d.capDot(1, x, 0.33, 0.055, '#9aa1a8', '#3a3e44');
		},
	},
	// the Cranston Cruiser: the 1970s liftback. A long hood, a short cabin far back, a fastback tail with five-bar lamps
	celica: {
		says: 'Celica Liftback (1970s)', mirror: 0.48, base: 1.5,
		TOP: [[-2.2, 0.9], [-2.14, 1.0], [-1.95, 1.03], [-1.4, 1.17], [-0.9, 1.3], [-0.45, 1.36], [-0.1, 1.35], [0.2, 1.22], [0.6, 0.98], [1.0, 0.95], [1.7, 0.92], [2.1, 0.88], [2.2, 0.8]],
		BELT: [[-2.2, 0.88], [-2.0, 0.98], [-1.4, 0.99], [-0.4, 0.95], [0.6, 0.93], [1.0, 0.92], [1.7, 0.89], [2.1, 0.85], [2.2, 0.77]],
		FLOOR: FLOOR_OF(2.2),
		WIDE: [[-2.2, 0.78], [-1.95, 0.9], [-1.5, 0.95], [1.4, 0.95], [1.95, 0.9], [2.2, 0.78]],
		draw(d) {
			const { F, B } = d;
			d.screen(0.6, 0.06); d.screen(-0.55, -1.5);
			d.side([[0.5, 6.1], [0.32, 6.93], [-0.5, 6.93], [-1.0, 6.1]]); d.post(-0.36, -0.41);
			for (const z of [-1.12, -1.24, -1.36]) d.line([[z, 6.2], [z + 0.1, 6.8]], TRIM, 6);     // the three vents in the pillar
			d.seams([[[0.56, 6], [0.54, 3.4], [0.5, 2.2]], [[-0.45, 6], [-0.45, 2.2]], [[0.64, 7.3], [F - 0.1, 7.4]]]);
			d.line([[1.0, 2.25], [-1.0, 2.25]], CHROME, 4); d.handle(-0.24, CHROME);
			d.band(F, F - 0.42, 3.5, 4.3, CHROME); d.band(B + 0.42, B, 3.5, 4.3, CHROME);           // the chrome bumpers' ends
			d.band(F - 0.5, F - 0.62, 4.9, 5.3, AMBER); d.band(B + 0.62, B + 0.5, 4.9, 5.3, RED);   // the side markers
			// the nose: a black grille the width of the car with four round lamps in it, a chrome bumper under
			d.box(0, -0.76, 0.56, 0.76, 0.75, TRIM, 4);
			for (const s of [-1, 1]) for (const x of [0.62, 0.42]) d.capDot(0, s * x, 0.655, 0.075, '#e9eef2', CHROME);
			for (const x of [-0.2, -0.1, 0, 0.1, 0.2]) d.box(0, x - 0.005, 0.58, x + 0.005, 0.73, '#3a3e44');
			d.box(0, -0.8, 0.44, 0.8, 0.53, CHROME, 3); d.box(0, -0.17, 0.32, 0.17, 0.43, PLATE, 3);
			for (const s of [-1, 1]) d.box(0, s * 0.5, 0.34, s * 0.68, 0.4, AMBER, 2);
			// the tail: a black panel, five upright red bars a side, a chrome bumper under
			d.box(1, -0.78, 0.6, 0.78, 0.85, TRIM, 4);
			for (const s of [-1, 1]) for (let i = 0; i < 5; i++) d.box(1, s * (0.3 + i * 0.095), 0.63, s * (0.365 + i * 0.095), 0.82, i === 0 ? '#f2e8e2' : RED, 2);
			d.box(1, -0.17, 0.65, 0.17, 0.8, PLATE, 3);
			d.box(1, -0.8, 0.44, 0.8, 0.53, CHROME, 3);
		},
	},
	// the Quahog: the big twin-turbo coupe of the 1990s. Low and wide, a long rounded nose, round tail lamps, a hoop of a wing
	supra: {
		says: 'Supra (1990s)', mirror: 0.5, wing: true, track: 0.9, capH: [0.16, 1.0], capW: 0.88,
		TOP: [[-1.9, 0.86], [-1.84, 0.98], [-1.6, 1.03], [-1.2, 1.16], [-0.8, 1.27], [-0.4, 1.3], [0.0, 1.25], [0.3, 1.1], [0.6, 0.93], [1.0, 0.88], [1.5, 0.8], [1.8, 0.7], [1.9, 0.6]],
		BELT: [[-1.9, 0.84], [-1.7, 0.96], [-1.2, 0.95], [-0.4, 0.92], [0.6, 0.89], [1.0, 0.85], [1.5, 0.77], [1.8, 0.67], [1.9, 0.57]],
		FLOOR: FLOOR_OF(1.9, 0.17),
		WIDE: [[-1.9, 0.84], [-1.6, 1.0], [-1.28, 1.05], [-0.5, 1.0], [0.6, 1.0], [1.28, 1.05], [1.65, 0.98], [1.9, 0.8]],
		draw(d) {
			const { F, B } = d;
			d.screen(0.6, 0.04); d.screen(-0.75, -1.45);
			d.side([[0.5, 6.1], [0.3, 6.93], [-0.7, 6.93], [-1.15, 6.1]]); d.post(-0.45, -0.5);
			d.seams([[[0.56, 6], [0.54, 3.4], [0.5, 2.2]], [[-0.5, 6], [-0.52, 2.2]], [[0.64, 7.3], [1.3, 7.5]]]);
			d.handle(-0.3, '#d9dde2');
			d.poly([[-0.6, 4.9], [-0.6, 3.5], [-0.76, 3.3], [-0.74, 5.0]], TRIM);                    // the intake ahead of the back wheel
			// the lamps on the nose: a long dark pod on each wing, three lenses in it
			d.poly([[F - 0.03, 5.7], [F - 0.03, 7.3], [1.5, 7.7], [1.28, 7.3], [1.45, 6.3]], '#20252b', '#0d0f11', 3);
			d.dot(1.76, 6.45, 13, '#eef6ff', '#4a5057'); d.dot(1.62, 6.85, 12, '#eef6ff', '#4a5057'); d.dot(1.47, 7.15, 9, AMBER);
			d.poly([[B, 5.2], [B, 6.3], [B + 0.24, 6.3], [B + 0.2, 5.4]], RED, '#5a1512', 3);
			// the nose: no grille, three mouths low down
			d.box(0, -0.3, 0.2, 0.3, 0.4, TRIM, 8); for (const s of [-1, 1]) { d.box(0, s * 0.42, 0.22, s * 0.78, 0.38, TRIM, 8); d.box(0, s * 0.62, 0.27, s * 0.74, 0.33, AMBER, 3); }
			d.box(0, -0.15, 0.42, 0.15, 0.51, PLATE, 3);
			// the tail: a dark pod each side with round lamps in it, the plate between, one fat exhaust
			for (const s of [-1, 1]) { d.box(1, s * 0.24, 0.58, s * 0.84, 0.81, '#1a1c20', 12); d.capDot(1, s * 0.36, 0.695, 0.07, '#f2e8e2', '#3a3e44'); d.capDot(1, s * 0.53, 0.695, 0.08, RED, '#5a1512'); d.capDot(1, s * 0.71, 0.695, 0.08, RED, '#5a1512'); }
			d.box(1, -0.17, 0.62, 0.17, 0.76, PLATE, 3);
			d.box(1, -0.8, 0.17, 0.8, 0.34, '#1a1c20', 6); d.capDot(1, -0.48, 0.27, 0.06, '#9aa1a8', '#3a3e44');
		},
	},
	// ---- met only in traffic
	// the hybrid everyone's neighbour has: one arc from the nose to a high, cut-off tail with a second window in it
	prius: {
		says: 'Prius', mirror: 0.86,
		TOP: [[-1.95, 1.0], [-1.9, 1.14], [-1.75, 1.22], [-1.3, 1.36], [-0.7, 1.47], [-0.2, 1.49], [0.3, 1.4], [0.7, 1.2], [1.05, 1.02], [1.4, 0.93], [1.75, 0.84], [1.95, 0.74]],
		BELT: [[-1.95, 0.98], [-1.75, 1.1], [-1.2, 1.07], [-0.4, 1.02], [0.5, 0.97], [1.05, 0.93], [1.4, 0.88], [1.75, 0.8], [1.95, 0.71]],
		FLOOR: FLOOR_OF(1.95),
		WIDE: [[-1.95, 0.78], [-1.7, 0.92], [-1.3, 0.95], [1.2, 0.95], [1.7, 0.9], [1.95, 0.74]],
		draw(d) {
			const { F, B } = d;
			d.screen(1.02, 0.3); d.screen(-0.9, -1.74);
			d.side([[0.92, 6.1], [0.56, 6.93], [-0.9, 6.93], [-1.45, 6.1]]); d.post(-0.2, -0.3); d.line([[0.62, 6.1], [0.62, 6.9]], TRIM, 4);
			d.seams([[[0.8, 6], [0.78, 3.4], [0.72, 2.2]], [[-0.25, 6], [-0.25, 2.2]], [[-1.14, 6.2], [-1.04, 4.2], [-0.88, 3.2]], [[0.72, 2.2], [-0.82, 2.2]], [[1.06, 7.3], [F - 0.1, 7.4]]]);
			d.handle(0.02); d.handle(-0.8);
			d.poly([[F, 5.0], [F, 6.0], [F - 0.55, 6.3], [F - 0.6, 6.1], [F - 0.3, 5.3]], LENS, '#23272c', 3); d.dot(F - 0.2, 5.6, 11, '#fff3b8', '#4a5057');
			d.poly([[B, 4.6], [B, 6.6], [B + 0.2, 6.6], [B + 0.3, 5.2]], RED, '#5a1512', 3); d.poly([[B, 6.0], [B, 6.6], [B + 0.2, 6.6], [B + 0.22, 6.1]], '#f2e8e2');
			d.box(0, -0.8, 0.26, 0.8, 0.34, '#22252a');
			for (const s of [-1, 1]) { d.capPoly(0, [[s * 0.8, 0.56], [s * 0.4, 0.6], [s * 0.34, 0.68], [s * 0.8, 0.72]], LENS); d.capDot(0, s * 0.58, 0.64, 0.04, '#fff3b8', '#4a5057'); d.box(0, s * 0.62, 0.36, s * 0.76, 0.42, '#eef6ff', 3); }
			d.box(0, -0.26, 0.6, 0.26, 0.63, TRIM, 3); d.capPoly(0, [[-0.4, 0.54], [0.4, 0.54], [0.52, 0.36], [-0.52, 0.36]], TRIM); d.box(0, -0.17, 0.4, 0.17, 0.51, PLATE, 3);
			d.box(1, -0.8, 0.28, 0.8, 0.42, '#22252a');
			for (const s of [-1, 1]) { d.box(1, s * 0.56, 0.62, s * 0.8, 0.98, RED, 4); d.box(1, s * 0.56, 0.88, s * 0.8, 0.98, '#f2e8e2', 3); }
			d.box(1, -0.54, 0.84, 0.54, 0.95, '#22303c', 3); d.box(1, -0.17, 0.56, 0.17, 0.68, PLATE, 3);       // the second window, low in the tail
		},
	},
	// the small SUV: tall and square, black cladding round its arches and sills, rails on the roof
	rav4: {
		says: 'RAV4', mirror: 0.74, rails: true, capH: [0.3, 1.22],
		TOP: [[-1.95, 1.1], [-1.9, 1.3], [-1.8, 1.55], [-1.6, 1.68], [-1.0, 1.72], [0.0, 1.72], [0.35, 1.66], [0.6, 1.45], [0.85, 1.2], [1.05, 1.1], [1.5, 1.06], [1.8, 1.0], [1.95, 0.9]],
		BELT: [[-1.95, 1.08], [-1.75, 1.18], [-1.0, 1.16], [0, 1.12], [0.85, 1.08], [1.05, 1.05], [1.5, 1.01], [1.8, 0.95], [1.95, 0.86]],
		FLOOR: FLOOR_OF(1.95, 0.3),
		WIDE: [[-1.95, 0.82], [-1.7, 0.95], [-1.3, 0.97], [1.25, 0.97], [1.7, 0.94], [1.95, 0.8]],
		draw(d) {
			const { F, B } = d;
			d.band(F, B, 1.35, 2.7, '#1b1d21');                                                     // the cladding along the sills
			for (const zc of [1.28, -1.28]) { const e = []; for (let i = 0; i <= 20; i++) { const z = zc - 0.56 + 1.12 * i / 20, dz = z - zc; e.push([z, d.levelAt(z, 0.355 + Math.sqrt(Math.max(0, 0.56 * 0.56 - dz * dz)))]); } d.line(e, '#1b1d21', 16); }   // and round the arches
			d.screen(0.85, 0.38); d.screen(-1.6, -1.88);
			d.side([[0.78, 6.1], [0.62, 6.93], [-1.38, 6.93], [-1.52, 6.1]]); d.post(-0.24, -0.34); d.post(-1.0, -1.08);
			d.seams([[[0.7, 6], [0.68, 3.6], [0.64, 2.8]], [[-0.29, 6], [-0.29, 2.8]], [[-1.12, 6.1], [-1.02, 4.4], [-0.9, 3.4]], [[0.88, 7.3], [F - 0.12, 7.4]]]);
			d.handle(-0.04, '#1b1d21'); d.handle(-0.82, '#1b1d21');
			d.poly([[F, 5.2], [F, 6.1], [F - 0.4, 6.2], [F - 0.42, 5.5]], LENS, '#23272c', 3); d.dot(F - 0.16, 5.7, 10, '#fff3b8', '#4a5057');
			d.poly([[B, 5.3], [B, 6.4], [B + 0.42, 6.4], [B + 0.36, 5.7]], RED, '#5a1512', 3);
			// the nose: a tall black grille with a bar across it, square lamps, a black bumper
			d.box(0, -0.84, 0.3, 0.84, 0.5, '#1b1d21');
			d.capPoly(0, [[-0.42, 0.84], [0.42, 0.84], [0.5, 0.54], [-0.5, 0.54]], TRIM); d.box(0, -0.44, 0.7, 0.44, 0.74, CHROME, 2); for (const h of [0.6, 0.65, 0.79]) d.box(0, -0.45, h - 0.005, 0.45, h + 0.005, '#33373d');
			for (const s of [-1, 1]) { d.box(0, s * 0.46, 0.72, s * 0.82, 0.83, LENS, 4); d.capDot(0, s * 0.6, 0.775, 0.045, '#fff3b8', '#4a5057'); d.capDot(0, s * 0.66, 0.4, 0.05, '#eef6ff', '#4a5057'); }
			d.box(0, -0.17, 0.36, 0.17, 0.47, PLATE, 3);
			// the tail: a wide back window over lamps that reach in from the corners, a black bumper
			d.box(1, -0.84, 0.3, 0.84, 0.52, '#1b1d21');
			for (const s of [-1, 1]) { d.box(1, s * 0.36, 0.86, s * 0.84, 1.0, RED, 4); d.box(1, s * 0.36, 0.86, s * 0.5, 0.92, '#f2e8e2', 2); }
			d.box(1, -0.36, 0.9, 0.36, 0.95, CHROME, 2); d.box(1, -0.17, 0.62, 0.17, 0.76, PLATE, 3);
		},
	},
	// the pickup: a tall cab forward, an open bed behind it
	tacoma: {
		says: 'Tacoma', mirror: 0.78, base: 1.42, capH: [0.3, 1.2],
		TOP: [[-2.1, 1.06], [-2.05, 1.12], [-1.2, 1.12], [-0.74, 1.12], [-0.62, 1.3], [-0.52, 1.6], [-0.3, 1.68], [0.2, 1.68], [0.45, 1.6], [0.7, 1.38], [0.95, 1.16], [1.2, 1.1], [1.7, 1.06], [1.98, 1.0], [2.1, 0.9]],
		BELT: [[-2.1, 1.02], [-1.9, 1.08], [-0.7, 1.08], [0, 1.1], [0.95, 1.08], [1.2, 1.05], [1.7, 1.01], [1.98, 0.95], [2.1, 0.86]],
		FLOOR: FLOOR_OF(2.1, 0.32),
		WIDE: [[-2.1, 0.86], [-1.9, 0.95], [-1.3, 0.96], [1.3, 0.96], [1.8, 0.93], [2.1, 0.8]],
		draw(d) {
			const { F, B } = d;
			d.poly([[-0.78, 7.5], [B + 0.1, 7.5], [B + 0.1, 10.2], [-0.78, 10.2]], '#17191c');    // the bed, open to the sky
			d.line([[-0.78, 7.5], [B + 0.1, 7.5]], '#2c3035', 5);
			d.screen(0.95, 0.42); d.poly([[-0.5, 8.2], [-0.62, 8.2], [-0.62, 10.2], [-0.5, 10.2]], '#22303c', TRIM, 4);   // the windscreen; the cab's back window
			d.side([[0.86, 6.1], [0.64, 6.93], [-0.36, 6.93], [-0.46, 6.1]]); d.post(-0.02, -0.1);
			d.seams([[[0.8, 6], [0.78, 3.6], [0.74, 2.4]], [[-0.06, 6], [-0.06, 2.4]], [[-0.7, 6.4], [-0.7, 2.4]], [[0.98, 7.3], [F - 0.12, 7.4]], [[B + 0.08, 3], [B + 0.08, 6.4]]]);
			d.handle(0.2, '#1b1d21'); d.handle(-0.42, '#1b1d21');
			d.poly([[F, 5.2], [F, 6.1], [F - 0.42, 6.15], [F - 0.44, 5.5]], LENS, '#23272c', 3); d.dot(F - 0.17, 5.7, 10, '#fff3b8', '#4a5057');
			d.poly([[B, 4.6], [B, 6.4], [B + 0.14, 6.4], [B + 0.14, 4.6]], RED, '#5a1512', 3);
			// the nose: a great six-sided grille, a bar across it; square lamps; a dark bumper
			d.box(0, -0.84, 0.3, 0.84, 0.5, '#2a2d32');
			d.capPoly(0, [[-0.4, 0.84], [0.4, 0.84], [0.5, 0.7], [0.4, 0.54], [-0.4, 0.54], [-0.5, 0.7]], TRIM); d.box(0, -0.46, 0.67, 0.46, 0.73, '#3d4249', 2);
			for (const s of [-1, 1]) { d.box(0, s * 0.52, 0.7, s * 0.82, 0.83, LENS, 4); d.capDot(0, s * 0.66, 0.765, 0.045, '#fff3b8', '#4a5057'); d.capDot(0, s * 0.68, 0.4, 0.045, '#eef6ff', '#4a5057'); }
			d.box(0, -0.17, 0.36, 0.17, 0.47, PLATE, 3);
			// the tail: the tailgate between two upright lamps, a chrome bumper with the plate in it
			for (const s of [-1, 1]) { d.box(1, s * 0.68, 0.62, s * 0.84, 1.0, RED, 3); d.box(1, s * 0.68, 0.62, s * 0.84, 0.72, '#f2e8e2', 2); }
			d.g.strokeStyle = SEAM; d.g.lineWidth = 3; d.g.strokeRect(d.capX(1, -0.66), d.capY(1.02), d.capX(1, 0.66) - d.capX(1, -0.66), d.capY(0.58) - d.capY(1.02)); d.box(1, -0.12, 0.93, 0.12, 0.97, '#1b1d21', 3);
			d.box(1, -0.84, 0.4, 0.84, 0.54, CHROME, 3); d.box(1, -0.17, 0.41, 0.17, 0.53, PLATE, 3);
		},
	},
};

// ---------------------------------------------------------------- the skin
/** The skin's shape alone: { geo } (step: how far apart the rings are cut). */
function skinOf(THREE, S, STEP, extras = []) {
	const { ring, wide, F, B } = S, { px, py, capX, capY } = sheet(S);
	const N = Math.round((F - B) / STEP), pos = [], uv = [], idx = [], centre = [];
	// two halves (s: -1 the car's right, +1 its left), each ring 11 points; the same paint on both
	for (const s of [-1, 1]) {
		const base = pos.length / 3;
		for (let i = 0; i <= N; i++) {
			const z = B + (F - B) * i / N, r = ring(z), w = wide(z);
			r.forEach(([x, h], k) => { pos.push(s * x * w, h + G, z); uv.push(px(z) / PW, py(k) / PH); if (!x) centre.push(pos.length / 3 - 1); });
		}
		for (let i = 0; i < N; i++) for (let k = 0; k < LEVELS; k++) {
			const a = base + i * (LEVELS + 1) + k, b = a + 1, c = a + LEVELS + 1, d = c + 1;
			if (s < 0) idx.push(a, c, b, b, c, d); else idx.push(a, b, c, b, d, c);
		}
	}
	// the two ends, each its own flat face with its own picture
	for (const end of [0, 1]) {
		const z = end ? B : F, r = ring(z), w = wide(z), base = pos.length / 3;
		for (const s of [-1, 1]) r.forEach(([x, h]) => { pos.push(s * x * w, h + G, z); uv.push(capX(end, (end ? -s : s) * x * w) / PW, capY(h) / PH); });
		for (let k = 0; k < LEVELS; k++) { const a = base + k, b = a + 1, c = base + LEVELS + 1 + k, d = c + 1; if (end) idx.push(a, b, c, b, d, c); else idx.push(a, c, b, b, c, d); }
	}
	for (const [g, u, v] of extras) { const at = pos.length / 3, p = g.attributes.position; for (let i = 0; i < p.count; i++) { pos.push(p.getX(i), p.getY(i), p.getZ(i)); uv.push(u, v); } for (const i of g.index.array) idx.push(i + at); g.dispose(); }
	const geo = new THREE.BufferGeometry();
	geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
	geo.computeVertexNormals();
	{ const n = geo.attributes.normal; for (const i of centre) { const y = n.getY(i), z = n.getZ(i), l = Math.hypot(y, z) || 1; n.setXYZ(i, 0, y / l, z / l); } }   // (no crease down the middle of the roof)
	return geo;
}

/** What stands off a model's skin, as boxes: { black: [...] (the door mirrors, an aerial, a roof spoiler), kit: [...] (in the body's colour: a wing) }. */
function extrasOf(THREE, S) {
	const M = S.model, { top, belt, wide } = S, black = [], kit = [];
	const put = (into, g, x, y, z, rx = 0) => { const m = new THREE.Matrix4().makeRotationX(rx); m.setPosition(x, y, z); into.push(g.applyMatrix4(m)); };
	const mz = M.mirror;
	for (const s of [-1, 1]) { put(black, new THREE.BoxGeometry(0.2, 0.13, 0.1), s * (wide(mz) * 0.94 + 0.09), belt(mz) + G + 0.07, mz); put(black, new THREE.BoxGeometry(0.1, 0.05, 0.06), s * (wide(mz) * 0.94 + 0.02), belt(mz) + G + 0.03, mz + 0.02); }
	if (M.aerial) put(black, new THREE.BoxGeometry(0.02, 0.02, 0.3), 0, top(-1.25) + G + 0.08, -1.35, 0.55);
	if (M.spoiler) put(black, new THREE.BoxGeometry(wide(-1.6) * 1.42, 0.04, 0.26), 0, top(-1.5) + G + 0.015, -1.6, -0.1);
	if (M.rails) for (const s of [-1, 1]) put(black, new THREE.BoxGeometry(0.05, 0.05, 1.5), s * wide(-0.5) * 0.66, top(-0.5) + G + 0.03, -0.6);
	if (M.wing) { const y0 = top(-1.68) + G, up = 0.3; for (const s of [-1, 1]) put(kit, new THREE.BoxGeometry(0.06, up, 0.2), s * 0.74, y0 + up / 2 - 0.04, -1.68, 0.25); put(kit, new THREE.BoxGeometry(1.62, 0.04, 0.28), 0, y0 + up - 0.02, -1.74); }
	return { black, kit };
}

/** The traffic's makes, and how often each is met (a car's number picks one): mostly the everyday ones. */
export const TRAFFIC_MODELS = ['camry', 'rav4', 'yaris', 'prius', 'camry', 'tacoma', 'grcorolla', 'rav4', 'yaris', 'prius', 'celica', 'supra'];

/**
 * The other cars on the road: every one a Toyota, of several models (TRAFFIC_MODELS), each model drawn in one go and
 * all their wheels in one more. The paint is white; a car's colour is laid over the paint only, so its glass, lamps,
 * chrome and tyres stay what they are. Each model's picture is kept at half size: there are many, seen from a way off.
 *   buildFleet(THREE, max) -> { bodies: [a mesh per model], models: [its name], wheels (4 a car),
 *                               begin(), add(n (the car's number), x, y, z, yaw, colour (a THREE.Color)), end() }
 */
export function buildFleet(THREE, max, doc = globalThis.document) {
	const names = [...new Set(TRAFFIC_MODELS)], tint = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', '#if defined( USE_COLOR )\n\tdiffuseColor.rgb *= mix( vec3( 1.0 ), vColor, smoothstep( 0.86, 0.97, min( diffuseColor.r, min( diffuseColor.g, diffuseColor.b ) ) ) );\n#endif'); };
	const kinds = names.map((name) => {
		const S = shapeOf(MODELS[name]), { px, py } = sheet(S), full = paint(doc, S, '#ffffff', { hood: '#ffffff' });
		const small = doc.createElement('canvas'); small.width = PW / 2; small.height = PH / 2; small.getContext('2d').drawImage(full, 0, 0, PW / 2, PH / 2);
		const tex = new THREE.CanvasTexture(small); tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
		const mat = new THREE.MeshLambertMaterial({ map: tex }); mat.onBeforeCompile = tint;
		// (the skin is cut coarser than his: there are many, seen from a way off. What stands off it is part of it here: the black bits take the paint under the floor, a wing the roof's)
		const ex = extrasOf(THREE, S), dark = [px(0) / PW, py(0.6) / PH], own = [px(S.model.roofAt ?? -0.4) / PW, py(9.8) / PH];
		const mesh = new THREE.InstancedMesh(skinOf(THREE, S, 0.19, [...ex.black.map((g) => [g, ...dark]), ...ex.kit.map((g) => [g, ...own])]), mat, max);
		mesh.frustumCulled = false; mesh.count = 0; mesh.userData.model = name;
		return { name, S, mesh, n: 0 };
	});
	// a wheel: the tyre, and a grey hub that shows on its outer face
	const parts = [[new THREE.CylinderGeometry(0.36, 0.36, 0.3, 10), [0.05, 0.055, 0.065]], [new THREE.CylinderGeometry(0.21, 0.21, 0.33, 6), [0.42, 0.44, 0.47]]];
	const wp = [], wn = [], wc = [], wi = []; let at = 0;
	for (const [g, c] of parts) { g.rotateZ(Math.PI / 2); wp.push(...g.attributes.position.array); wn.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) wc.push(...c); for (const i of g.index.array) wi.push(i + at); at += g.attributes.position.count; g.dispose(); }
	const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wp, 3)); wg.setAttribute('normal', new THREE.Float32BufferAttribute(wn, 3)); wg.setAttribute('color', new THREE.Float32BufferAttribute(wc, 3)); wg.setIndex(wi);
	const wheels = new THREE.InstancedMesh(wg, new THREE.MeshLambertMaterial({ vertexColors: true }), max * 4);
	wheels.frustumCulled = false; wheels.count = 0;
	const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), V = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);
	let nw = 0;
	return {
		bodies: kinds.map((k) => k.mesh), models: names, wheels,
		modelOf: (n) => TRAFFIC_MODELS[((n % TRAFFIC_MODELS.length) + TRAFFIC_MODELS.length) % TRAFFIC_MODELS.length],
		begin() { nw = 0; for (const k of kinds) k.n = 0; },
		/** One car of a named model (someone playing with you, in the car they drive): add(n, ...) with the model said. */
		addModel(model, x, y, z, yaw, colour) { const i = names.indexOf(model); return this.add(i < 0 ? TRAFFIC_MODELS.indexOf('yaris') : TRAFFIC_MODELS.indexOf(names[i]), x, y, z, yaw, colour); },
		/** Car number n stands on the road at height y, facing yaw. */
		add(n, x, y, z, yaw, colour) {
			const k = kinds[names.indexOf(this.modelOf(n))]; if (k.n >= max) return;
			Q.setFromAxisAngle(UP, yaw);
			k.mesh.setMatrixAt(k.n, M.compose(V.set(x, y - G, z), Q, ONE)); k.mesh.setColorAt(k.n++, colour);
			for (const sx of [-1, 1]) for (const sz of [-1, 1]) { V.set(sx * (k.S.model.track || 0.82), 0.36, sz * k.S.base).applyQuaternion(Q); wheels.setMatrixAt(nw++, M.compose(V.set(V.x + x, V.y + y, V.z + z), Q, ONE)); }
		},
		end() { for (const k of kinds) { k.mesh.count = k.n; k.mesh.instanceMatrix.needsUpdate = true; if (k.mesh.instanceColor) k.mesh.instanceColor.needsUpdate = true; } wheels.count = nw; wheels.instanceMatrix.needsUpdate = true; },
	};
}

/**
 * A car drawn as itself. look: { shape (a MODELS key; his own if none), colour, hood?, base? (where its axles are) }.
 * -> { meshes: [the skin, the black trim, and what stands off it in its own colour if anything], info }
 */
export function buildOwnCar(THREE, look = {}, doc = globalThis.document) {
	const id = MODELS[look.shape] ? look.shape : 'yaris', M = MODELS[id], S = shapeOf(M, look.base), { top, belt, wide, floor } = S, { px, py } = sheet(S);
	const colour = look.colour || '#c6cbd1', hood = look.hood || (id === 'yaris' && !look.shape ? '#16181b' : null);
	const geo = skinOf(THREE, S, 0.05);
	const canvas = paint(doc, S, colour, { hood }), tex = new THREE.CanvasTexture(canvas);
	tex.flipY = false; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
	const skin = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ map: tex }));
	// what stands off the skin, as boxes: black (the door mirrors, an aerial, a roof spoiler), or the body's colour (a wing)
	const merge = (parts, col) => {
		const tp = [], tn = [], ti = []; let at = 0;
		for (const g of parts) { tp.push(...g.attributes.position.array); tn.push(...g.attributes.normal.array); for (const i of g.index.array) ti.push(i + at); at += g.attributes.position.count; g.dispose(); }
		const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3)); tg.setIndex(ti);
		return new THREE.Mesh(tg, new THREE.MeshLambertMaterial({ color: col }));
	};
	const { black, kit } = extrasOf(THREE, S);
	const meshes = [skin, merge(black, '#0d0f11')]; if (kit.length) meshes.push(merge(kit, colour));
	const ctx = canvas.getContext('2d');
	const info = {
		model: id, says: M.says, top, belt, wide, floor, LEVELS, G, front: S.F, back: S.B,
		/** What is painted on the skin at z, on a level (0 the floor's middle .. 6 the belt line .. 10 the roof's middle). */
		paint(z, level) { const d = ctx.getImageData(Math.round(px(z)), Math.round(py(level)), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join(''); },
		/** What is painted on an end (0 the nose, 1 the tail), x across and h above the road. */
		paintEnd(end, x, h) { const q = sheet(S), d = ctx.getImageData(Math.round(q.capX(end, x)), Math.round(q.capY(h)), 1, 1).data; return '#' + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, '0')).join(''); },
	};
	return { meshes, info };
}
