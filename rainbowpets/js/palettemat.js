// palettemat.js — RAINBOW PETS, the Palette mat the table lies a painter's 3 Pets on, DRAWN IN CODE (owner, 2026-12-14:
// "What kind of solution can we have in the meantime before he designs a new one. Can you redesign it for him and make it out
// of code sticking close to the spirit of that image for the needed spec?").
//
// The maker's own Palette mat is a whole play mat (Extra Pets, deck, scrap pile, rules boxes around a painter's palette).
// The table has room only for the palette with its 3 card slots, so it showed a CUT of his file (tools/rainbowpets_art.mjs
// MAT_CUT.palette): the palette's edge ran off the sides and its thumb hole was cut in half. He asked why, and offered to
// draw one for the size the table needs. Until he does, this is that mat: a new drawing made for the table's shape, in the
// spirit of his (black line on white, a painter's palette, the word PALETTE, 3 dashed card slots, paint splats as line
// doodles), not a copy of it: every line here is laid out from the numbers below. When his arrives it replaces this one
// (main.js boardBox sets --mat; his whole mat stays in the Gallery either way).
//
// THE SPEC (what the table needs; the same numbers css/rainbowpets.css `.rp-palette.mat` lays the 3 spots out with):
//   the mat is 1250 x 660 (about 1.9 wide to 1 tall); a card slot is 24% of its width and 1.38 times as tall as wide; the 3
//   slots start 60% of a slot's width down from the top, 26.7% of a slot's width in from each side, spread evenly.
// Pure: a string of SVG, no page, no fonts (the word is drawn as lines, so it looks the same on every device).

export const MAT = Object.freeze({ W: 1250, H: 660, SLOT_W: 0.24, SLOT_RATIO: 1.38, TOP: 0.6, SIDE: 0.267 });
/** The 3 card slots, in the mat's own units: [{ x, y, w, h }]. */
export function matSlots() {
	const w = MAT.W * MAT.SLOT_W, h = w * MAT.SLOT_RATIO, side = w * MAT.SIDE, top = w * MAT.TOP, gap = (MAT.W - 2 * side - 3 * w) / 2;
	return [0, 1, 2].map((i) => ({ x: side + i * (w + gap), y: top, w, h }));
}

const INK = '#1f1b2e', SOFT = '#8d889c', PAPER = '#fffdf8';
const f1 = (n) => (Math.round(n * 10) / 10).toString();
function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** A closed, wobbly outline through points round a centre (a splat of paint): smooth, each lobe its own length. */
function splat(cx, cy, r, seed, lobes = 7) {
	const rnd = rng(seed), pts = [];
	for (let i = 0; i < lobes * 2; i++) {
		const a = (i / (lobes * 2)) * Math.PI * 2 + (rnd() - 0.5) * 0.34, out = i % 2 === 0;
		const rr = r * (out ? 0.86 + rnd() * 0.62 : 0.54 + rnd() * 0.16);
		pts.push([cx + Math.cos(a) * rr * 1.12, cy + Math.sin(a) * rr]);
	}
	// (through the middle of each side, bending at each point: a smooth closed curve)
	const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
	let d = ''; const n = pts.length, m0 = mid(pts[n - 1], pts[0]);
	d += `M${f1(m0[0])} ${f1(m0[1])}`;
	for (let i = 0; i < n; i++) { const m = mid(pts[i], pts[(i + 1) % n]); d += `Q${f1(pts[i][0])} ${f1(pts[i][1])} ${f1(m[0])} ${f1(m[1])}`; }
	// (and a few drops flung off it)
	let drops = '';
	for (let k = 0; k < 3; k++) { const a = rnd() * Math.PI * 2, far = r * (1.25 + rnd() * 0.35), dr = r * (0.05 + rnd() * 0.06); drops += `<ellipse cx="${f1(cx + Math.cos(a) * far * 1.12)}" cy="${f1(cy + Math.sin(a) * far)}" rx="${f1(dr)}" ry="${f1(dr * 1.5)}" transform="rotate(${f1((a * 180) / Math.PI + 90)} ${f1(cx + Math.cos(a) * far * 1.12)} ${f1(cy + Math.sin(a) * far)})"/>`; }
	return `<path d="${d}Z"/>${drops}`;
}
/** A line of paint that wanders and drips: from (x, y), `n` waves to the right, each `w` wide. */
function drip(x, y, w, n, seed) {
	const rnd = rng(seed); let d = `M${f1(x)} ${f1(y)}`;
	for (let i = 0; i < n; i++) { const down = 26 + rnd() * 46, x1 = x + (i + 0.5) * w, x2 = x + (i + 1) * w; d += `Q${f1(x1 - w * 0.2)} ${f1(y + down)} ${f1(x1)} ${f1(y + down * 0.35)}T${f1(x2)} ${f1(y + (rnd() - 0.5) * 14)}`; }
	return `<path d="${d}"/>`;
}

// the word, as lines (each letter in a box 40 wide and 56 tall; drawn twice, a thick dark line under a thinner white one,
// which leaves each letter as an outline)
const LETTER = {
	P: 'M2 56V2H22a14 14 0 0 1 0 28H2',
	A: 'M2 56L20 2L38 56M9 37H31',
	L: 'M4 2V56H32',
	E: 'M34 2H4V56H34M4 29H26',
	T: 'M2 2H38M20 2V56',
};
function word(text, cx, y, scale = 1, step = 58) {
	const w = (text.length - 1) * step + 40, x0 = cx - (w * scale) / 2;
	const paths = [...text].map((ch, i) => `<path transform="translate(${f1(x0 + i * step * scale)} ${f1(y)}) scale(${scale})" d="${LETTER[ch]}"/>`).join('');
	return `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="${INK}" stroke-width="15">${paths}</g><g stroke="${PAPER}" stroke-width="6.5">${paths}</g></g>`;
}

/** The mat, as SVG (1250 x 660). */
export function paletteMatSvg() {
	const S = matSlots(), W = MAT.W, H = MAT.H;
	// the palette: one rounded shape that fills the mat and is whole inside it, with its thumb hole in the top right corner
	// (a second outline inside the first: with the even-odd rule the hole is a real hole, the table shows through)
	const edge = `M190 22C440 8 850 6 1076 22C1190 32 1236 112 1236 318C1236 548 1202 628 1096 636C806 650 436 650 168 636C56 630 14 552 14 330C14 132 62 30 190 22Z`;
	const hole = `M1086 112a40 29 -18 1 0 78 -24a40 29 -18 1 0 -78 24Z`;
	const slots = S.map((s) => `<rect x="${f1(s.x)}" y="${f1(s.y)}" width="${f1(s.w)}" height="${f1(s.h)}" rx="24"/>`).join('');
	const gapA = (S[0].x + S[0].w + S[1].x) / 2, gapB = (S[1].x + S[1].w + S[2].x) / 2;
	return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">`
		+ `<path d="${edge}${hole}" fill="${PAPER}" fill-rule="evenodd" stroke="${INK}" stroke-width="9" stroke-linejoin="round"/>`
		// paint, as line doodles: a splat behind each outer slot's top corner, one low between the first two slots, a drip
		// across the third, small ones in the gaps
		+ `<clipPath id="rp-pal"><path d="${edge}"/></clipPath>`
		+ `<g clip-path="url(#rp-pal)" fill="none" stroke="${SOFT}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">`
		+ splat(S[0].x + 78, S[0].y + 14, 98, 11) + splat(S[2].x + 64, S[2].y - 6, 84, 29) + splat(gapA, S[0].y + S[0].h - 46, 60, 37, 5)
		+ splat(gapB, S[1].y + 130, 36, 41, 5) + drip(S[2].x - 10, S[2].y + S[2].h * 0.62, 84, 4, 53) + drip(S[0].x + 20, S[0].y + S[0].h * 0.36, 70, 3, 67)
		+ `</g>`
		// the 3 card slots (over the paint, as a card lies over it)
		+ `<g fill="${PAPER}" fill-opacity=".72" stroke="#6f6a80" stroke-width="5" stroke-dasharray="17 11" stroke-linecap="round">${slots}</g>`
		+ word('PALETTE', W / 2, 58, 1.05)
		+ `</svg>`;
}
let URL_ = null;
/** The mat as an address a stylesheet can show (made once). */
export function paletteMatUrl() { if (!URL_) URL_ = 'data:image/svg+xml,' + encodeURIComponent(paletteMatSvg()).replace(/[()']/g, (ch) => '%' + ch.charCodeAt(0).toString(16)); return URL_; }   // (brackets and quotes too: it goes inside a stylesheet's url("..."))
