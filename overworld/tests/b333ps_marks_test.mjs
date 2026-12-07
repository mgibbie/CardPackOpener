// b333ps_marks_test.mjs — b333ps simulator: the restaurants' name boards (b333ps/js/marks.js): each place's mark
// (its logo, drawn in code) and its name in its own lettering. Owner, 2026-12-07: "do the logos". Node only: the board
// is painted on a 2D context that keeps what it was asked to draw.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const MK = await imp('b333ps/js/marks.js'), BR = await imp('b333ps/js/brands.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, all = [...BR.CHAINS, ...Object.values(BR.LOCAL).flat()];

// a 2D context that keeps every point it is given, every colour it fills or strokes in, and every word it writes
function ctx() {
	const pts = [], cols = new Set(), words = [], rects = []; let depth = 0;
	const g = {
		fillStyle: '', strokeStyle: '', font: '', lineWidth: 1, lineCap: '', lineJoin: '', textAlign: '', textBaseline: '',
		save() { depth++; }, restore() { depth--; }, beginPath() {}, closePath() {},
		moveTo(x, y) { pts.push([x, y]); }, lineTo(x, y) { pts.push([x, y]); },
		bezierCurveTo(a, b, c, d, x, y) { pts.push([x, y]); },
		arc(x, y, r) { pts.push([x - r, y - r], [x + r, y + r]); }, ellipse(x, y, rx, ry) { const r = Math.max(rx, ry); pts.push([x - r, y - r], [x + r, y + r]); },
		fill() { cols.add(g.fillStyle); }, stroke() { cols.add(g.strokeStyle); },
		fillRect(x, y, w, h) { cols.add(g.fillStyle); rects.push([x, y, w, h, g.fillStyle]); pts.push([x, y], [x + w, y + h]); },
		measureText(t) { const px = Number((g.font.match(/(\d+)px/) || [0, 10])[1]); return { width: t.length * px * 0.55 }; },
		fillText(t, x, y) { words.push([t, Math.round(x), g.fillStyle, g.font]); },
	};
	return { g, pts, cols, words, rects, depth: () => depth };
}

{
	// each mark: drawn inside its own square, in more than one colour or shape, and it leaves the context as it found it
	let ok = true, shown = '';
	for (const id of MK.MARKS) {
		const c = ctx(), did = MK.drawMark(c.g, id, 100, 20, 80, { ink: '#ffffff', sign: '#123456' });
		const out = c.pts.filter(([x, y]) => !(x >= 100 - 9 && x <= 180 + 9 && y >= 20 - 20 && y <= 100 + 9) || !Number.isFinite(x) || !Number.isFinite(y));
		if (!did || c.pts.length < 4 || out.length || c.cols.size < 1 || c.depth() !== 0) { ok = false; shown += J([id, c.pts.length, out.slice(0, 2), [...c.cols]]); }
	}
	A(MK.MARKS.length >= 12 && ok && MK.drawMark(ctx().g, 'nothing', 0, 0, 10) === false, 'each of the ' + MK.MARKS.length + ' marks is drawn inside its own square, and one there is not draws nothing', shown);
	const a = ctx(), b = ctx(); MK.drawMark(a.g, 'arches', 0, 0, 80); MK.drawMark(b.g, 'tile', 0, 0, 80);
	A(a.cols.has('#ffc72c') && a.pts.length === 4 && b.cols.has('#e31837') && b.cols.has('#006491') && b.cols.has('#ffffff'), 'the arches are two golden arches; the domino is red and blue with white pips');
}
{
	// every place's board
	const bad = all.filter((q) => (q.look.mark && !MK.MARKS.includes(q.look.mark)) || !MK.FONTS.includes(q.look.font));
	const chains = BR.CHAINS.filter((q) => !q.look.mark && !q.look.caps);
	A(bad.length === 0 && chains.length === 0 && all.filter((q) => q.look.mark).length >= 18, 'every place has a lettering there is, and a mark there is if it has one; every chain has its mark or its own capitals', J([bad.map((q) => q.name), chains.map((q) => q.name)]));
	let ok = true, shown = '';
	for (const q of all) {
		const c = ctx(), got = MK.paintSign(c.g, 512, 96, q.name, q.look), said = c.words.map((w) => w[0]).join(''), want = q.look.caps ? q.name.toUpperCase() : q.name;
		const ground = c.rects[0], right = got.x0 + (got.mark ? 96 - 22 + 11 : 0) + got.wide;
		if (said !== want || !ground || ground[2] !== 512 || ground[3] !== 96 || ground[4] !== q.look.sign || got.x0 < 0 || right > 512 || got.mark !== (q.look.mark || '') || c.words.some((w) => w[1] < 0 || w[1] > 512)) { ok = false; shown += J([q.name, said, got, right]); }
	}
	A(ok, 'each board is its place\'s colour, with its mark and the whole of its name on it, inside the board', shown);
}
{
	// the lettering: capitals, and an apostrophe in its own colour
	const c = ctx(); MK.paintSign(c.g, 512, 96, "Joe's", { sign: '#ffffff', ink: '#ff0000', tick: '#00ff00', caps: true, font: 'round' });
	A(J(c.words.map((w) => [w[0], w[2]])) === J([['JOE', '#ff0000'], ["'", '#00ff00'], ['S', '#ff0000']]) && /Rounded/.test(c.words[0][3]) && c.words[0][1] < c.words[1][1] && c.words[1][1] < c.words[2][1], 'a name in capitals, its apostrophe in a colour of its own, in its lettering', J(c.words));
	const p = ctx(), plain = MK.paintSign(p.g, 512, 96, 'Somewhere', null), long = MK.paintSign(ctx().g, 512, 96, 'A Very Long Name For A Place To Eat At Indeed', { mark: 'star' });
	A(plain.mark === '' && p.words[0][0] === 'Somewhere' && p.words[0][2] === '#ffffff' && long.px < plain.px && long.wide <= 512 && long.mark === 'star', 'no look: a plain board in white letters; a long name is set smaller to fit beside its mark', J([plain, long]));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
