// rainbowpets_a11y_test.mjs — Rainbow Pets for every painter (owner, 2026-12-10, polish step 8): the color-blind check of
// the 8 swatches, and the contrast of the look's own inks. Rainbow Pets is a game ABOUT color, so a swatch must never be
// told by its color alone. Here, without a page:
//   * the 8 swatch colors are each clearly different to a painter who sees all colors;
//   * to a painter who does not (red-blind, green-blind, blue-blind, simulated) some pairs come close: every such pair
//     is listed, and each is still told apart by its SHAPE and by its LETTER (the Options' "Letters on swatches");
//   * every swatch has a shape of its own and a letter of its own, and its shape is drawn white with a dark edge, so it
//     shows on every swatch, the white one and the black one too;
//   * the inks of the look (css/studio.css) are dark enough on its paper and card: 7 to 1 or more, the quiet ink 4.5;
//     high contrast is black on white.
// On a page (names read aloud, spoken events, Options, touch sizes): rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_a11y_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const R = await imp('rainbowpets/js/rules.js'), ART = await imp('rainbowpets/js/art.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const lum = (c) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const contrast = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
// CIE Lab (D65), and the distance between 2 colors in it: under 2.3 cannot be seen, under about 20 is "close"
function lab(c) {
	const [r, g, b] = c.map(lin), X = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, Z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
	const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
	return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
const dE = (a, b) => Math.hypot(...lab(a).map((v, i) => v - lab(b)[i]));
// what a color looks like without one kind of cone (the usual approximations, on the color's red, green and blue)
const SEEN = {
	'red-blind': [[0.56667, 0.43333, 0], [0.55833, 0.44167, 0], [0, 0.24167, 0.75833]],
	'green-blind': [[0.625, 0.375, 0], [0.7, 0.3, 0], [0, 0.3, 0.7]],
	'blue-blind': [[0.95, 0.05, 0], [0, 0.43333, 0.56667], [0, 0.475, 0.525]],
};
const seen = (c, m) => m.map((row) => Math.round(row[0] * c[0] + row[1] * c[1] + row[2] * c[2]));

const LETTERS = Object.keys(R.COLOR_HEX), pairs = [];
for (let i = 0; i < LETTERS.length; i++) for (let j = i + 1; j < LETTERS.length; j++) pairs.push([LETTERS[i], LETTERS[j]]);
const CLOSE = 20;

// ---------- seeing all colors
{
	const near = pairs.map(([a, b]) => [a + b, Math.round(dE(rgb(R.COLOR_HEX[a]), rgb(R.COLOR_HEX[b])))]).filter((x) => x[1] < CLOSE);
	A(LETTERS.join('') === 'ROYGBPWK' && near.length === 0, 'the 8 swatch colors are each clearly different from the others (to a painter who sees all colors)', near);
}
// ---------- not seeing all colors: some pairs come close, and each is told by shape and by letter
{
	const shapes = LETTERS.map((c) => ART.SWATCH_SHAPE[c]), names = LETTERS.map((c) => ART.SWATCH_SHAPE_NAME[c]);
	A(shapes.every(Boolean) && new Set(shapes).size === 8 && new Set(names).size === 8 && new Set(LETTERS.map((c) => R.COLOR_NAME[c][0])).size < 8 && new Set(LETTERS).size === 8, 'every swatch has a shape of its own and a letter of its own (the letters are the game\'s own: black is K, since blue is B)', names);
	let total = 0;
	for (const [who, m] of Object.entries(SEEN)) {
		const close = pairs.filter(([a, b]) => dE(seen(rgb(R.COLOR_HEX[a]), m), seen(rgb(R.COLOR_HEX[b]), m)) < CLOSE);
		total += close.length;
		const told = close.every(([a, b]) => ART.SWATCH_SHAPE[a] !== ART.SWATCH_SHAPE[b] && ART.SWATCH_SHAPE_NAME[a] !== ART.SWATCH_SHAPE_NAME[b] && a !== b);
		A(told, `${who}: ${close.length ? close.map(([a, b]) => R.COLOR_NAME[a] + ' and ' + R.COLOR_NAME[b]).join(', ') + ' look close' : 'no 2 swatches look close'}; each pair is still told apart by its shape (${close.map(([a, b]) => ART.SWATCH_SHAPE_NAME[a] + ' / ' + ART.SWATCH_SHAPE_NAME[b]).join(', ') || 'n/a'}) and its letter`);
	}
	A(total > 0, 'the check is a real one: some swatches DO look close to a painter who does not see all colors (' + total + ' pairs), which is why color is never the only sign');
	// (a swatch is the maker's picture of it now: Dan's icons, 2026-12-10. The picture carries the shape; a screen reader is told
	// the color by the swatch's own label, so the picture itself is silent)
	const pic = ART.shapeSvg('W', 16), picK = ART.shapeSvg('K', 48);
	A(/^<img /.test(pic) && /alt=""/.test(pic) && /aria-hidden="true"/.test(pic) && /data-shape="bell"/.test(pic) && /icon_flat_W/.test(pic) && /data-shape="fan"/.test(picK) && /icon_full_K/.test(picK), 'a swatch is drawn as its own picture, in its own shape (white a bell, black a fan), silent to a screen reader (the swatch is named beside it)');
}
// ---------- the look's inks
{
	const css = fs.readFileSync(path.join(ROOT, 'rainbowpets/css/studio.css'), 'utf8');
	const tok = (block, name) => (new RegExp('--' + name + ':\\s*(#[0-9a-fA-F]{6}|#[0-9a-fA-F]{3})\\b').exec(block) || [])[1];
	const full = (h) => (h && h.length === 4 ? '#' + [...h.slice(1)].map((x) => x + x).join('') : h);
	const root = /:root\s*\{([^}]*)\}/.exec(css)[1], hc = /html\.rp-contrast\s*\{([^}]*)\}/.exec(css)[1];
	const T = Object.fromEntries(['ink', 'ink-soft', 'paper', 'card'].map((n) => [n, full(tok(root, n))])), H = Object.fromEntries(['ink', 'ink-soft', 'paper', 'card'].map((n) => [n, full(tok(hc, n))]));
	const c = { inkPaper: contrast(T.ink, T.paper), inkCard: contrast(T.ink, T.card), softPaper: contrast(T['ink-soft'], T.paper), softCard: contrast(T['ink-soft'], T.card) };
	A(c.inkPaper >= 7 && c.inkCard >= 7 && c.softPaper >= 4.5 && c.softCard >= 4.5, 'the look\'s ink on its paper and on its card: 7 to 1 or more; the quiet ink 4.5 to 1 or more', Object.fromEntries(Object.entries(c).map(([k, v]) => [k, +v.toFixed(1)])));
	A(H.ink === '#000000' && H.paper === '#ffffff' && H.card === '#ffffff' && contrast(H['ink-soft'], H.paper) >= 12, 'high contrast is black on white (21 to 1), its quiet ink 12 to 1 or more', H);
	// the smallest words of the look
	const sizes = [...css.matchAll(/font-size:\s*([\d.]+)px/g)].map((m) => +m[1]);
	A(sizes.length > 20 && Math.min(...sizes) >= 12, 'no words of the look are set smaller than 12px', Math.min(...sizes));
	A(/prefers-reduced-motion/.test(css) && /html\.rp-still/.test(css) && /pointer: coarse/.test(css) && /min-height: 44px/.test(css), 'the look honors "reduce motion" (the device\'s, and the painter\'s own switch) and makes buttons 44px for a finger');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
