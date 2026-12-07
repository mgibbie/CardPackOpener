// b333ps/js/marks.js — the name boards: a place's mark (its logo) and its name in its own lettering. (Owner,
// 2026-12-07: "do the logos".) Each is drawn here in code, by hand, after the real one; nothing is copied from a file.
// Which place has which is brands.js's to say (look.mark, look.font, look.caps, look.tick): no real name is in here.
// No DOM, no three.js: it paints on a 2D context it is handed, so a node test can watch what it draws.
//
//   MARKS: the marks there are.        FONTS: the letterings there are.
//   paintSign(g, W, H, text, look)     the whole board: its ground, its mark at the left, the name fitted beside it
//   drawMark(g, id, x, y, s, look)     one mark in the square at (x, y), s across
//   look { sign (the board's colour), ink (the letters'), mark, font, caps (in capitals), tick (the apostrophe's colour) }
const TAU = Math.PI * 2;
const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
const poly = (g, pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };

const DRAW = {
	// two tall golden arches, side by side
	arches(g, x, y, s) {
		g.strokeStyle = '#ffc72c'; g.lineWidth = s * 0.15; g.lineCap = 'butt'; g.lineJoin = 'round';
		for (const k of [0, 1]) { const x0 = x + s * (0.08 + k * 0.36), x1 = x0 + s * 0.48; g.beginPath(); g.moveTo(x0, y + s * 0.93); g.bezierCurveTo(x0 + s * 0.04, y - s * 0.22, x1 - s * 0.04, y - s * 0.22, x1, y + s * 0.93); g.stroke(); }
	},
	// a girl's face with red pigtails, in a ring
	pigtails(g, x, y, s) {
		const cx = x + s / 2, cy = y + s / 2;
		dot(g, cx, cy, s * 0.5, '#ffffff'); dot(g, cx, cy, s * 0.46, '#e2203d'); dot(g, cx, cy, s * 0.41, '#ffffff');
		for (const k of [-1, 1]) { dot(g, cx + k * s * 0.3, cy + s * 0.02, s * 0.1, '#e2203d'); dot(g, cx + k * s * 0.34, cy + s * 0.2, s * 0.08, '#e2203d'); dot(g, cx + k * s * 0.27, cy - s * 0.02, s * 0.045, '#1f5aa6'); }
		dot(g, cx, cy - s * 0.1, s * 0.24, '#e2203d'); dot(g, cx, cy + s * 0.02, s * 0.2, '#f6d3b8');
		dot(g, cx - s * 0.08, cy - s * 0.02, s * 0.025, '#22262b'); dot(g, cx + s * 0.08, cy - s * 0.02, s * 0.025, '#22262b');
		g.strokeStyle = '#e2203d'; g.lineWidth = s * 0.03; g.beginPath(); g.arc(cx, cy + s * 0.04, s * 0.1, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
	},
	// a bell, hung at a tilt
	bell(g, x, y, s, look) {
		const cx = x + s / 2, c = (look && look.ink) || '#ffffff';
		g.fillStyle = c; g.beginPath(); g.moveTo(cx - s * 0.36, y + s * 0.74); g.bezierCurveTo(cx - s * 0.2, y + s * 0.6, cx - s * 0.3, y + s * 0.14, cx, y + s * 0.12); g.bezierCurveTo(cx + s * 0.3, y + s * 0.14, cx + s * 0.2, y + s * 0.6, cx + s * 0.36, y + s * 0.74); g.closePath(); g.fill();
		dot(g, cx, y + s * 0.84, s * 0.09, c); dot(g, cx, y + s * 0.1, s * 0.06, c);
		g.strokeStyle = (look && look.sign) || '#702082'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(cx - s * 0.27, y + s * 0.6); g.lineTo(cx + s * 0.27, y + s * 0.6); g.stroke();
	},
	// a chilli pepper in a round seal
	pepper(g, x, y, s) {
		const cx = x + s / 2, cy = y + s / 2;
		dot(g, cx, cy, s * 0.49, '#ffffff'); dot(g, cx, cy, s * 0.45, '#a81612'); dot(g, cx, cy, s * 0.36, '#451400');
		g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(cx - s * 0.16, cy - s * 0.16); g.bezierCurveTo(cx + s * 0.22, cy - s * 0.24, cx + s * 0.26, cy + s * 0.14, cx - s * 0.04, cy + s * 0.26); g.bezierCurveTo(cx + s * 0.06, cy + s * 0.08, cx + s * 0.02, cy - s * 0.04, cx - s * 0.16, cy - s * 0.04); g.closePath(); g.fill();
		g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.05; g.beginPath(); g.moveTo(cx - s * 0.14, cy - s * 0.12); g.lineTo(cx - s * 0.24, cy - s * 0.24); g.stroke();
	},
	// a domino on its corner: one pip on the red half, two on the blue
	tile(g, x, y, s) {
		const cx = x + s / 2, cy = y + s / 2, r = s * 0.5;
		poly(g, [[cx - r, cy], [cx - r / 2, cy - r / 2], [cx + r / 2, cy + r / 2], [cx, cy + r]], '#006491');
		poly(g, [[cx - r / 2, cy - r / 2], [cx, cy - r], [cx + r, cy], [cx + r / 2, cy + r / 2]], '#e31837');
		g.strokeStyle = '#ffffff'; g.lineWidth = s * 0.05; g.lineJoin = 'round'; g.beginPath(); g.moveTo(cx - r, cy); g.lineTo(cx, cy - r); g.lineTo(cx + r, cy); g.lineTo(cx, cy + r); g.closePath(); g.moveTo(cx - r / 2, cy - r / 2); g.lineTo(cx + r / 2, cy + r / 2); g.stroke();
		dot(g, cx + r * 0.25, cy - r * 0.25, s * 0.085, '#ffffff'); dot(g, cx - r * 0.5, cy + r * 0.02, s * 0.075, '#ffffff'); dot(g, cx - r * 0.02, cy + r * 0.5, s * 0.075, '#ffffff');
	},
	// a frosted doughnut
	donut(g, x, y, s, look) {
		const cx = x + s / 2, cy = y + s / 2;
		dot(g, cx, cy, s * 0.46, '#c98a4b'); dot(g, cx, cy - s * 0.02, s * 0.4, (look && look.frost) || '#e75480'); dot(g, cx, cy, s * 0.13, (look && look.sign) || '#ffffff');
		[[0.2, -0.18, '#ffffff'], [-0.22, -0.12, '#ffe066'], [0.05, 0.26, '#7be0d6'], [-0.2, 0.18, '#ffffff'], [0.26, 0.1, '#ffe066'], [-0.02, -0.28, '#7be0d6']].forEach(([a, b, c]) => { g.fillStyle = c; g.fillRect(cx + a * s - s * 0.035, cy + b * s - s * 0.015, s * 0.07, s * 0.03); });
	},
	// an ice cream cone
	cone(g, x, y, s, look) {
		const cx = x + s / 2;
		poly(g, [[cx - s * 0.2, y + s * 0.48], [cx + s * 0.2, y + s * 0.48], [cx, y + s * 0.98]], '#d9a05b');
		dot(g, cx, y + s * 0.3, s * 0.25, (look && look.ink) || '#ffffff'); dot(g, cx - s * 0.14, y + s * 0.44, s * 0.1, (look && look.ink) || '#ffffff'); dot(g, cx + s * 0.14, y + s * 0.44, s * 0.1, (look && look.ink) || '#ffffff');
		dot(g, cx + s * 0.06, y + s * 0.07, s * 0.06, '#e2203d');
	},
	// a five-pointed star
	star(g, x, y, s, look) {
		const cx = x + s / 2, cy = y + s * 0.53, pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = s * (i % 2 ? 0.2 : 0.48); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
		poly(g, pts, (look && look.ink) || '#ffffff');
	},
	// a slice of pizza
	slice(g, x, y, s) {
		poly(g, [[x + s * 0.06, y + s * 0.2], [x + s * 0.94, y + s * 0.2], [x + s * 0.5, y + s * 0.98]], '#f2c14e');
		g.fillStyle = '#b5651d'; g.fillRect(x + s * 0.03, y + s * 0.1, s * 0.94, s * 0.14);
		dot(g, x + s * 0.4, y + s * 0.4, s * 0.085, '#b3261e'); dot(g, x + s * 0.62, y + s * 0.38, s * 0.07, '#b3261e'); dot(g, x + s * 0.5, y + s * 0.64, s * 0.075, '#b3261e');
	},
	// a flame
	flame(g, x, y, s) {
		const cx = x + s / 2, f = (k, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(cx, y + s * (0.5 - 0.46 * k)); g.bezierCurveTo(cx + s * 0.42 * k, y + s * 0.4, cx + s * 0.36 * k, y + s * 0.96, cx, y + s * 0.96); g.bezierCurveTo(cx - s * 0.36 * k, y + s * 0.96, cx - s * 0.3 * k, y + s * 0.6, cx - s * 0.12 * k, y + s * 0.5); g.bezierCurveTo(cx - s * 0.06 * k, y + s * 0.3, cx, y + s * 0.3, cx, y + s * (0.5 - 0.46 * k)); g.fill(); };
		f(1, '#e8590c'); f(0.55, '#ffd43b');
	},
	// a mug of beer, with its head
	mug(g, x, y, s) {
		g.strokeStyle = '#f4f1e8'; g.lineWidth = s * 0.08; g.beginPath(); g.arc(x + s * 0.7, y + s * 0.58, s * 0.16, -Math.PI / 2, Math.PI / 2); g.stroke();
		g.fillStyle = '#e0a526'; g.fillRect(x + s * 0.2, y + s * 0.3, s * 0.5, s * 0.62);
		dot(g, x + s * 0.3, y + s * 0.28, s * 0.13, '#f4f1e8'); dot(g, x + s * 0.46, y + s * 0.24, s * 0.15, '#f4f1e8'); dot(g, x + s * 0.62, y + s * 0.28, s * 0.12, '#f4f1e8');
	},
	// a chicken drumstick
	drum(g, x, y, s) {
		g.strokeStyle = '#f4f1e8'; g.lineWidth = s * 0.11; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + s * 0.5, y + s * 0.5); g.lineTo(x + s * 0.82, y + s * 0.84); g.stroke();
		dot(g, x + s * 0.8, y + s * 0.9, s * 0.07, '#f4f1e8'); dot(g, x + s * 0.88, y + s * 0.82, s * 0.07, '#f4f1e8');
		g.fillStyle = '#c9761f'; g.beginPath(); g.ellipse(x + s * 0.38, y + s * 0.38, s * 0.3, s * 0.24, Math.PI / 4, 0, TAU); g.fill();
	},
	// a burger: bun, cheese, patty, bun
	burger(g, x, y, s) {
		g.fillStyle = '#d99a3d'; g.beginPath(); g.arc(x + s / 2, y + s * 0.46, s * 0.42, Math.PI, 0); g.fill();
		g.fillStyle = '#5a2d0c'; g.fillRect(x + s * 0.06, y + s * 0.54, s * 0.88, s * 0.14);
		poly(g, [[x + s * 0.04, y + s * 0.47], [x + s * 0.96, y + s * 0.47], [x + s * 0.78, y + s * 0.6], [x + s * 0.6, y + s * 0.5], [x + s * 0.4, y + s * 0.6], [x + s * 0.2, y + s * 0.5]], '#ffc72c');
		g.fillStyle = '#d99a3d'; g.fillRect(x + s * 0.08, y + s * 0.7, s * 0.84, s * 0.16);
	},
};
export const MARKS = Object.freeze(Object.keys(DRAW));
const FACE = { plain: 'bold {px}px sans-serif', round: 'bold {px}px "Arial Rounded MT Bold", "Nunito", "Verdana", sans-serif', heavy: '900 {px}px "Arial Black", "Impact", sans-serif', serif: 'bold {px}px Georgia, "Times New Roman", serif', script: 'italic bold {px}px "Brush Script MT", "Segoe Script", "Lucida Handwriting", cursive', slab: 'bold {px}px "Rockwell", "Courier New", serif', tall: 'bold {px}px "Impact", "Haettenschweiler", "Arial Narrow", sans-serif' };
export const FONTS = Object.freeze(Object.keys(FACE));

export function drawMark(g, id, x, y, s, look) { if (!DRAW[id]) return false; g.save(); DRAW[id](g, x, y, s, look || null); g.restore(); return true; }

export function paintSign(g, W, H, text, look) {
	const L = look || {}, ink = L.ink || '#ffffff', pad = Math.round(H * 0.12), s = H - pad * 2, has = !!DRAW[L.mark];
	g.fillStyle = L.sign || '#2e6fb0'; g.fillRect(0, 0, W, H);
	const say = L.caps ? String(text).toUpperCase() : String(text), face = FACE[L.font] || FACE.plain, room = W - pad * 2 - (has ? s + pad : 0);
	let px = Math.round(H * 0.62); do { g.font = face.replace('{px}', px); px -= 3; } while (g.measureText(say).width > room && px > 14);
	const wide = Math.min(room, g.measureText(say).width), x0 = (W - wide - (has ? s + pad : 0)) / 2;
	if (has) drawMark(g, L.mark, x0, pad, s, L);
	// the name, a letter-run at a time, so an apostrophe can be its own colour
	g.textAlign = 'left'; g.textBaseline = 'middle';
	let x = x0 + (has ? s + pad : 0);
	for (const run of say.split(/(['’])/)) { if (!run) continue; g.fillStyle = (run === "'" || run === '’') && L.tick ? L.tick : ink; g.fillText(run, x, H * 0.53); x += g.measureText(run).width; }
	return { mark: has ? L.mark : '', x0, wide, px: px + 3 };
}
