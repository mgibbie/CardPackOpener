// portraits.js — Shadow Circuit's trainers, drawn here (owner, 2026-12-09: "Do portraits for the rest of them"). Brock,
// Misty, Lt. Surge, Erika and Lance have portraits in Poketactica (poketactica/js/td/portraits.js: "big pixel portraits
// drawn in code"); these are the other 19, in the same form: a 20 x 20 grid of letters and a palette, shown as an SVG
// (crisp at any size, no image file, and the node tests read it too).
//   '.' the backdrop · k outline · s skin · d skin in shade · h hair · H hair in shade · e eye · w white of the eye ·
//   E brow · m mouth · c clothes · x the second colour (a collar, a scarf, a cap's front, a coat)
// A portrait is built from a head shape, then a few strokes of its own (a fringe, pigtails, glasses, a cap), then what
// it wears. `rows` is the finished grid, as Poketactica's are written out.
export const PORTRAIT_SIZE = 20;
const pal = (bg, skin, shade, hair, hair2, c, x, eye = '#1c1f24') => ({ '.': bg, k: '#1c1f24', s: skin, d: shade, h: hair, H: hair2, e: eye, w: '#ffffff', E: '#3a2a22', m: '#a8483e', c, x });
const LIGHT = ['#f6cfa6', '#dfa97c'], FAIR = ['#fbe0c4', '#e6b995'], TAN = ['#d9a066', '#b97f47'], OLD = ['#eec9a3', '#cf9f78'];

// ---- heads (rows 0 to 13): the hair, the face under it
const FACE = ['....kssssssssssk....', '....kswessssewsk....', '....kssssssssssk....', '....kssssddssssk....', '....kssssssssssk....', '.....kssmmmmssk.....', '......kssssssk......'];   // rows 7 to 13
const HEADS = {
	short: ['....................', '......hhhhhhhh......', '....khhhhhhhhhhk....', '...khhhhhhhhhhhhk...', '...khhHhhhhhhHhhk...', '...khhhsssssshhhk...', '....khsssssssshk....', ...FACE],
	spiky: ['.....h..h..h..h.....', '....hhhhhhhhhhhh....', '...khhhhhhhhhhhhk...', '...khhhhhhhhhhhhk...', '...khhHhhhhhhHhhk...', '...khhshhsshhshhk...', '....khsssssssshk....', ...FACE],
	// hair that falls past the face on both sides
	long: ['....................', '......hhhhhhhh......', '....khhhhhhhhhhk....', '...khhhhhhhhhhhhk...', '...khhHhhhhhhHhhk...', '...khhhsssssshhhk...', '...khhsssssssshhk...', '...khsssssssssshk...', '...khswessssewshk...', '...khsssssssssshk...', '...khssssddsssshk...', '...khsssssssssshk...', '...khhssmmmmsshhk...', '...khhhsssssshhhk...'],
	bald: ['....................', '....................', '......kkkkkkkk......', '....kksssssssskk....', '....kssssssssssk....', '....kssssssssssk....', '....kssssssssssk....', ...FACE],
	// a fringe swept over one eye
	swept: ['....................', '......hhhhhhhh......', '....khhhhhhhhhhk....', '...khhhhhhhhhhhhk...', '...khhHhhhhhhhhhk...', '...khhhhhhhssshhk...', '....khhhhhhssssk....', '....khhhhhsssssk....', '....khhhhssewssk....', '....khhssssssssk....', '....kssssddssssk....', '....kssssssssssk....', '.....kssmmmmssk.....', '......kssssssk......'],
	// a cap: c is the cap, x its front
	cap: ['....................', '......cccccccc......', '....kccccxxcccck....', '...kcccccxxccccck...', '...kcccccccccccckkk.', '...khhsssssssshhk...', '....khsssssssshk....', ...FACE],
};
// ---- what is worn (rows 14 to 19)
const WEAR = {
	plain: ['.......kddddk.......', '....kkkcddddckkk....', '..kkcccccddccccckk..', '.kcccccccccccccccck.', '.kcccccccccccccccck.', '.kcccccccccccccccck.'],
	collar: ['.......kddddk.......', '....kkkxddddxkkk....', '..kkccccxddxcccckk..', '.kccccccxxxxcccccck.', '.kcccccccxxccccccck.', '.kcccccccxxccccccck.'],
	coat: ['.......kddddk.......', '....kkkxddddxkkk....', '..kkxxxxcddcxxxxkk..', '.kxxxxxxccccxxxxxxk.', '.kxxxxxxccccxxxxxxk.', '.kxxxxxxccccxxxxxxk.'],
	scarf: ['......kxxxxxxk......', '....kkkxxxxxxkkk....', '..kkcccccxxccccckk..', '.kcccccccccccccccck.', '.kcccccccccccccccck.', '.kcccccccccccccccck.'],
	suit: ['.......kddddk.......', '....kkkcwddwckkk....', '..kkccccwxxwcccckk..', '.kcccccccxxccccccck.', '.kcccccccxxccccccck.', '.kcccccccxxccccccck.'],
	// long hair lies on the shoulders
	draped: ['...khhhkddddkhhhk...', '...khkkcddddckkhk...', '..kkhccccddcccchkk..', '.kchcccccccccccchck.', '.kcccccccccccccccck.', '.kcccccccccccccccck.'],
};
// ---- strokes: (grid) => void, each sets a few cells
const put = (g, y, x, text) => { for (let i = 0; i < text.length; i++) if (text[i] !== ' ') g[y][x + i] = text[i]; };
const glasses = (g) => { put(g, 8, 5, 'kwekkkkewk'); };
const squint = (g) => { put(g, 8, 5, 'sEEssssEEs'); };
const brows = (g) => { put(g, 7, 6, 'EE'); put(g, 7, 12, 'EE'); };
const moustache = (g) => { put(g, 11, 7, 'HhhhhH'); };
const beard = (g) => { put(g, 11, 5, 'hHHHHHHHHh'); put(g, 12, 6, 'hH'); put(g, 12, 12, 'Hh'); put(g, 13, 7, 'hHHHHh'); };
const pigtails = (g) => { for (const [y, a, b] of [[4, 'hh', 'hh'], [5, 'hhh', 'hhh'], [6, 'hHh', 'hHh'], [7, 'hhh', 'hhh'], [8, '.hh', 'hh.'], [9, '.h.', '.h.']]) { put(g, y, 0, a.replace(/\./g, ' ')); put(g, y, 17, b.replace(/\./g, ' ')); } };
const bun = (g) => { put(g, 0, 8, 'hhhh'); put(g, 1, 7, 'hHhhHh'); };
const topknot = (g) => { put(g, 0, 9, 'hh'); put(g, 1, 8, 'hhhh'); put(g, 2, 9, 'xx'); };
const tail = (g) => { put(g, 2, 16, 'hh'); put(g, 3, 17, 'hh'); put(g, 4, 17, 'hHh'); put(g, 5, 18, 'hh'); put(g, 6, 18, 'hh'); put(g, 7, 18, 'h'); };
const sideHair = (g) => { for (let y = 4; y <= 6; y++) { put(g, y, 3, 'h'); put(g, y, 16, 'h'); } };
const greySides = (g) => { for (let y = 4; y <= 8; y++) { put(g, y, 3, 'h'); put(g, y, 16, 'h'); } put(g, 3, 4, 'h'); put(g, 3, 15, 'h'); };
const nurseCap = (g) => { put(g, 0, 7, 'kkkkkk'); put(g, 1, 6, 'kwwmmwwk'); put(g, 2, 5, 'kwwwmmwwwk'); };
const loops = (g) => { for (const x of [0, 17]) { put(g, 5, x, 'hhh'); put(g, 6, x, 'h h'); put(g, 7, x, 'h h'); put(g, 8, x, 'hhh'); } };
const orbs = (g) => { put(g, 1, 3, 'xx'); put(g, 2, 3, 'xx'); put(g, 1, 15, 'xx'); put(g, 2, 15, 'xx'); };
const flower = (g) => { put(g, 2, 13, 'x'); put(g, 3, 12, 'xwx'); put(g, 4, 13, 'x'); };
const pendant = (g) => { put(g, 16, 9, 'xx'); };
const curls = (g) => { put(g, 0, 5, 'h'); put(g, 0, 8, 'hh'); put(g, 0, 13, 'h'); put(g, 1, 4, 'hh'); put(g, 1, 14, 'hh'); put(g, 4, 5, 'hHhHhHhHhH'); };
const widow = (g) => { put(g, 5, 9, 'hh'); put(g, 5, 6, 'hssss'); put(g, 5, 12, 'ssh'); };   // slicked back to a point

const DEF = {
	koga: { head: 'spiky', wear: 'scarf', pal: pal('#6b5a8e', ...LIGHT, '#3b2f5c', '#261d40', '#2f2a44', '#c0392b'), do: [brows] },
	sabrina: { head: 'long', wear: 'draped', pal: pal('#b0457a', ...FAIR, '#3a2a5e', '#251a40', '#c0392b', '#1c1f24', '#7a2a6e'), do: [] },
	blaine: { head: 'bald', wear: 'coat', pal: pal('#c0603a', ...OLD, '#f2f2f2', '#c9c9c9', '#c0392b', '#f4f1ea'), do: [glasses, moustache] },
	bruno: { head: 'short', wear: 'plain', pal: pal('#8a6a4f', ...TAN, '#2a2a30', '#17171c', '#7f8790', '#d8d8d8'), do: [topknot, brows] },
	agatha: { head: 'short', wear: 'collar', pal: pal('#5a4a7a', ...OLD, '#d9d4e0', '#aaa3b8', '#6b4585', '#e8d27a'), do: [bun, squint] },
	lorelei: { head: 'long', wear: 'collar', pal: pal('#7fb7d8', ...FAIR, '#c8452f', '#93301f', '#3a3f6b', '#f4f1ea', '#2f5f8f'), do: [glasses, tail] },
	falkner: { head: 'swept', wear: 'collar', pal: pal('#8fb5e0', ...LIGHT, '#3f6fb5', '#2a4f8a', '#4d7fc0', '#f4f1ea', '#2a4f8a'), do: [] },
	bugsy: { head: 'short', wear: 'collar', pal: pal('#8cb04a', ...LIGHT, '#8a6aa8', '#674a86', '#4f8a3a', '#e8d27a', '#5b3f7a'), do: [sideHair] },
	whitney: { head: 'short', wear: 'collar', pal: pal('#f2b8c6', ...FAIR, '#f08fb0', '#cf6a90', '#f4f1ea', '#d8463a', '#b04a6a'), do: [pigtails] },
	jasmine: { head: 'long', wear: 'draped', pal: pal('#9fb8c8', ...FAIR, '#c9a070', '#a07a4c', '#f4f1ea', '#f08a2c', '#6a5038'), do: [orbs] },
	karen: { head: 'long', wear: 'draped', pal: pal('#3a3550', ...FAIR, '#b9c8e8', '#8a9cc6', '#e8c63a', '#f4f1ea', '#4a5a8a'), do: [brows] },
	valerie: { head: 'long', wear: 'draped', pal: pal('#f0a8d0', ...FAIR, '#2a2430', '#141018', '#f4d6ea', '#f2c23a', '#8a4a8a'), do: [flower] },
	blue: { head: 'spiky', wear: 'collar', pal: pal('#4d6fb5', ...LIGHT, '#b5763a', '#8a5524', '#5b3f8a', '#e8d27a', '#4a3520'), do: [brows, pendant] },
	red: { head: 'cap', wear: 'collar', pal: pal('#c9d6e0', ...LIGHT, '#2a2a30', '#17171c', '#d8463a', '#f4f1ea', '#4a2a20'), do: [] },
	giovanni: { head: 'short', wear: 'suit', pal: pal('#4a3f3a', ...LIGHT, '#2a2420', '#151210', '#2a2a30', '#d8463a'), do: [widow, brows] },
	oak: { head: 'short', wear: 'coat', pal: pal('#7fa86a', ...OLD, '#b8b4ac', '#8f8a80', '#c0392b', '#f4f1ea'), do: [brows] },
	joy: { head: 'short', wear: 'coat', pal: pal('#f7c6d4', ...FAIR, '#f08fb0', '#cf6a90', '#f08fb0', '#f4f1ea', '#3f6fb5'), do: [loops, nurseCap] },
	bill: { head: 'short', wear: 'collar', pal: pal('#6aa8a0', ...LIGHT, '#8a5a34', '#653f20', '#3f7f5a', '#f4f1ea', '#3a5a40'), do: [curls] },
	silver: { head: 'long', wear: 'collar', pal: pal('#5a5f6e', ...FAIR, '#c0392b', '#8e2418', '#2a2a36', '#c0392b', '#6a6f7a'), do: [brows] },
	cynthia: { head: 'swept', wear: 'draped', pal: pal('#3f4a66', ...FAIR, '#f0d98a', '#c9ad55', '#1f1f28', '#f0d98a', '#6a6f7a'), do: [] },
	brendan: { head: 'cap', wear: 'collar', pal: pal('#5a9a6a', ...TAN, '#f4f1ea', '#cfcac0', '#d8463a', '#2a2a30', '#3a2a20'), do: [] },
	may: { head: 'long', wear: 'plain', pal: pal('#e8a04a', ...LIGHT, '#8a5a34', '#6a4224', '#d8463a', '#f4f1ea', '#3a5a8a'), do: [] },
	wallace: { head: 'swept', wear: 'draped', pal: pal('#3f8a9a', ...FAIR, '#4fc0b0', '#2f9486', '#f4f1ea', '#7a5ab0', '#2a6a7a'), do: [] },
	n: { head: 'long', wear: 'collar', pal: pal('#3a4a3f', ...FAIR, '#8fd08a', '#5fa864', '#f4f1ea', '#2a2a30', '#5a7a8a'), do: [] },
	leon: { head: 'long', wear: 'coat', pal: pal('#7a2f3a', ...TAN, '#6a3f9a', '#4a2a70', '#c0392b', '#e8c63a', '#c9a030'), do: [brows] },
	steven: { head: 'spiky', wear: 'suit', pal: pal('#7a8fa8', ...LIGHT, '#b8c8d8', '#8a9cb0', '#2f2f3a', '#b04a8a', '#5a7a9a'), do: [] },
	daycare: { head: 'bald', wear: 'collar', pal: pal('#b89a6a', ...OLD, '#f2f2f2', '#c9c9c9', '#7a5a3a', '#e8d27a'), do: [greySides, squint, beard] },
};

function grid(def) {
	const g = [...HEADS[def.head], ...WEAR[def.wear]].map((r) => [...r.padEnd(PORTRAIT_SIZE, '.').slice(0, PORTRAIT_SIZE)]);
	for (const stroke of def.do) stroke(g);
	return g.map((r) => r.join(''));
}
export const PORTRAITS = Object.freeze(Object.fromEntries(Object.entries(DEF).map(([id, d]) => [id, Object.freeze({ pal: d.pal, rows: Object.freeze(grid(d)) })])));

const cache = {};
/** The trainer's portrait as an SVG (text); '' when there is none here. */
export function portraitSvg(id) {
	if (cache[id] != null) return cache[id];
	const p = PORTRAITS[id]; if (!p) return (cache[id] = '');
	const N = PORTRAIT_SIZE, out = [`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${N} ${N}' shape-rendering='crispEdges'><rect width='${N}' height='${N}' fill='${p.pal['.']}'/>`];
	p.rows.forEach((row, y) => {
		for (let x = 0; x < N;) {
			const ch = row[x]; let n = 1;
			while (x + n < N && row[x + n] === ch) n++;
			if (ch !== '.') out.push(`<rect x='${x}' y='${y}' width='${n}' height='1' fill='${p.pal[ch]}'/>`);
			x += n;
		}
	});
	out.push('</svg>');
	return (cache[id] = out.join(''));
}
export const portraitSrc = (id) => { const s = portraitSvg(id); return s ? 'data:image/svg+xml,' + encodeURIComponent(s) : ''; };
/** What is wrong with these portraits (a test's list): each is 20 rows of 20 known letters. */
export function portraitProblems(ids) {
	const out = [];
	for (const id of ids) {
		const p = PORTRAITS[id];
		if (!p) { out.push(id + ': no portrait'); continue; }
		if (p.rows.length !== PORTRAIT_SIZE) out.push(id + ': ' + p.rows.length + ' rows');
		p.rows.forEach((r, y) => { if (r.length !== PORTRAIT_SIZE) out.push(id + ' row ' + y + ': ' + r.length + ' wide'); for (const ch of r) if (!p.pal[ch]) out.push(id + ' row ' + y + ': unknown letter ' + ch); });
	}
	return out;
}
