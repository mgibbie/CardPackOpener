// backs.mjs — back views drawn by hand, for creatures whose made sheet has a wrong one (2026-12-31): Feliger walked away with a
// face on its back, Baashaun's back was turned to one side. Used by liven.mjs: the drawing replaces the Up row of every animation.
//
// A back is a text grid of its LEFT half (the right half is the mirror), a letter a colour, '.' clear, the last row its feet;
// `r` recolours the right half where the creature is not the same on both sides. Tails are strokes laid over it: a line of
// points [x, y] from the middle of the back's feet line (x right, y UP), thick `w`, coloured root to tip. Every colour is one the
// creature's sheet already has, so its palette does not grow. Drawn by looking at the battle sprite's back and the sheet's own
// other rows.
import { blank } from './png.mjs';
import { codeAnims } from './pack.mjs';

const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
const set = (img, x, y, c) => { if (x < 0 || y < 0 || x >= img.w || y >= img.h) return; const i = (y * img.w + x) * 4; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; img.d[i + 3] = 255; };
// a smooth line through the points (Catmull-Rom), as many small steps
function curve(pts, n = 60) {
	const p = [pts[0], ...pts, pts[pts.length - 1]], out = [];
	for (let k = 0; k <= n; k++) { const u = k / n * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(u)), t = u - i, [a, b, c, d] = p.slice(i, i + 4); out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
	return out;
}
/** One pose: the body with its tails, `sway` px at the tails' tips. The canvas's middle is the body's, its last row the feet. */
export function pose(b, sway = 0) {
	const W = b.width, H = b.height, img = blank(W, H), col = Object.fromEntries(Object.entries(b.colours).map(([k, h]) => [k, hex(h)])), half = b.half[0].length;
	b.half.forEach((row, i) => { const y = H - b.half.length + i; for (let x = 0; x < half; x++) { const c = row[x]; if (c === '.') continue; set(img, W / 2 - half + x, y, col[c]); set(img, W / 2 + half - 1 - x, y, col[(b.r && i >= b.r.from && b.r.map[c]) || c]); } });
	for (const t of b.tails) {
		const pts = t.pts.map(([x, y], i) => [W / 2 - 0.5 + x + Math.round(sway * i / (t.pts.length - 1)), H - 1 - y]), line = curve(pts), fill = new Map();
		line.forEach(([x, y], k) => {
			const u = k / (line.length - 1), tip = u >= t.tipAt, r = tip ? t.w * 0.5 + t.tuft * Math.sin(Math.PI * Math.min(1, 0.25 + 0.75 * (u - t.tipAt) / (1 - t.tipAt))) : t.w * 0.5;
			for (let Y = Math.floor(y - r); Y <= Math.ceil(y + r); Y++) for (let X = Math.floor(x - r); X <= Math.ceil(x + r); X++) { const dx = X - x, dy = Y - y; if (dx * dx + dy * dy <= r * r + 0.2) fill.set(X + ',' + Y, [X, Y, col[tip ? (dx + dy > r * 0.55 ? t.tip[1] : t.tip[0]) : (dx + dy > r * 0.4 ? t.col[1] : t.col[0])]]); }
		});
		for (const [X, Y] of fill.values()) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!fill.has((X + dx) + ',' + (Y + dy))) set(img, X + dx, Y + dy, [0, 0, 0]);
		for (const [X, Y, c] of fill.values()) set(img, X, Y, c);
	}
	return img;
}
/** The 4 to 10 frames of an animation's Up row, on that animation's own frame size and anchor. */
function frames(b, anim, a) {
	const place = (img, dy = 0) => { const o = blank(a.w, a.h), ox = Math.round(a.ax + 0.5 - img.w / 2), oy = Math.round(a.ay + 1.5) - img.h + 1 + dy; for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) { const i = (y * img.w + x) * 4; if (img.d[i + 3]) set(o, ox + x, oy + y, [img.d[i], img.d[i + 1], img.d[i + 2]]); } return o; };
	if (anim === 'Idle') return [0, 1, 0, -1].map((s) => place(pose(b, s)));
	if (anim === 'Walk') return [0, -2, 0, 2].map((s) => place(pose(b, s)));
	if (anim === 'Attack' || anim === 'Shoot') return [[0, 1], [1, -2], [2, -3], [0, -1]].map(([s, dy]) => place(pose(b, s), dy));
	const made = codeAnims(Array.from({ length: 5 }, () => [{ img: pose(b) }]))[anim];
	return made.frames[4].map((f) => place(f.img, f.dy));
}

const FELIGER = {
	width: 44, height: 44,
	colours: { A: '000000', B: 'd3deb5', C: '9fa691', D: '7a1827', E: '35202c', F: 'c53620', H: 'e95935', I: 'ef834e' },
	half: [
		'....A.........',
		'...ABA........',
		'...ABBA.......',
		'...ACBBA.AAAAA',
		'...ACCBADDDDDD',
		'...AACADDFFDDD',
		'....ADDDFFDDFF',
		'....ADDFDDDDFF',
		'...ADDDDDDFDDD',
		'...ADDFDDDDDFD',
		'...ADDDDEDDDDD',
		'....ADDEDDEDDE',
		'....AEDFEDFEDF',
		'.....AEFHFHHFH',
		'.....AFHHHHHHH',
		'.....ABBBHHHHH',
		'.....AFHHBHHHH',
		'....AFBBBHHHHH',
		'...ACAFHHBHHHH',
		'..ACBBAFHHHHHH',
		'..ACBBBAFHHHHH',
		'.ACBBBBBAFHHHH',
		'.ACBBBBBCAFFHH',
		'.ACBBBBBCCAFFF',
		'.ACBBBBBBCCAAF',
		'.ACCBBBBBCCCCA',
		'..ACBBBBBBCCCA',
		'..ACCBBBBCCCCA',
		'...ACCBBCCCAA.',
		'...ACCCCCCA...',
		'...ADDCCDDA...',
		'...ADDDDDDA...',
		'...ADEDDEDA...',
		'....AAAAAA....',
	],
	r: { from: 29, map: { D: 'F', E: 'H' } },   // (its right hind paw is orange, its left one maroon)
	tails: [
		{ pts: [[-1, 13], [-6, 12], [-13, 13], [-17, 18], [-15, 23], [-18, 27]], w: 2, tuft: 1.1, tipAt: 0.74, col: ['D', 'D'], tip: ['B', 'C'] },
		{ pts: [[1, 13], [3, 19], [9, 21], [15, 22], [17, 27], [14, 32], [17, 36]], w: 2, tuft: 1.1, tipAt: 0.78, col: ['H', 'F'], tip: ['B', 'C'] },
	],
};

const BAASHAUN = {
	width: 40, height: 44,
	colours: { A: '000000', B: '434551', C: '141028', D: 'f9dd84', E: 'de9759' },
	half: [
		'.........AAAA',
		'.......AABBCC',
		'......ABBCCCC',
		'......ABCCCCC',
		'..AAAACCCCCBB',
		'..ADDECCCCBCC',
		'...ADDECCCCCC',
		'...AEEECCCCCC',
		'....AECCCCCCC',
		'...ACBCCCBBBC',
		'..ACBCCCBCCCC',
		'..ACCCCCCCCCC',
		'.ACCBBCCCCCCC',
		'.ACBBBBCCCCCC',
		'ACCBBBCCCCCCC',
		'ACCCCCCCCCBBC',
		'ACCCCCCCCBBBB',
		'ACCCCCCCCCBBC',
		'ACCCCCCCCCCCC',
		'ACBBCCCCCCCCC',
		'ACBBBCCCCCCCC',
		'ACCBCCCBCCCCC',
		'.ACCCCBCCCCCC',
		'.ACCCCCBBCCCC',
		'.ABCCCCCCCCCC',
		'..ABBCCCCBBCC',
		'..AABBBCCCAAA',
		'...ABBBBAA...',
		'...ABBBBA....',
		'...AEEEA.....',
		'....AAA......',
	],
	tails: [{ pts: [[0, 9], [1, 14], [-1, 19], [1, 24]], w: 3, tuft: 1.4, tipAt: 0.35, col: ['B', 'C'], tip: ['B', 'C'] }],
};

/** number -> { frames(anim, a) } */
export const BACKS = Object.fromEntries(Object.entries({ '-127': FELIGER, '-146': BAASHAUN }).map(([n, b]) => [n, { drawing: b, frames: (anim, a) => frames(b, anim, a) }]));
