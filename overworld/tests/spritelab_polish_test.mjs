// spritelab_polish_test.mjs — the code-only sprite polish (tools/sprites/polish.mjs) and the PMD style measures it is judged by
// (tools/sprites/pmdstyle.mjs; the owner, 2026-12-21: "polishing & improvement of these initially generated sprites"). Node.
//   * a tinted dark outline becomes PMD's pure black; light edges are left as they are
//   * a stray pixel (at most 1 neighbour) is removed, and none is left behind
//   * a colour family whose shadows are flat gets more saturated shadows; one already shaded the PMD way is left alone
//   * polishing changes no frame size, and polishing twice is polishing once
//   * run on a REAL PMD sheet it changes almost nothing (the rules are PMD's own)
//   * the measures: a black outline, flat shadows and strays are seen as such
//   node overworld/tests/spritelab_polish_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const PO = await imp('tools/sprites/polish.mjs'), ST = await imp('tools/sprites/pmdstyle.mjs'), { blank, readPng } = await imp('tools/sprites/png.mjs');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 300) : '')); } };
const px = (img, x, y) => { const i = (y * img.w + x) * 4; return [img.d[i], img.d[i + 1], img.d[i + 2], img.d[i + 3]]; };
const put = (img, x, y, c) => { const i = (y * img.w + x) * 4; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; img.d[i + 3] = 255; };

/** A 12 x 12 blob: a tinted dark outline (a deep purple), a red body in 3 flat shades (no saturation change), a stray. */
function blob() {
	const img = blank(16, 16);
	for (let y = 2; y < 14; y++) for (let x = 2; x < 14; x++) {
		const edge = x === 2 || x === 13 || y === 2 || y === 13;
		put(img, x, y, edge ? [40, 10, 50] : y < 6 ? [230, 90, 90] : y < 10 ? [180, 70, 70] : [130, 50, 50]);
	}
	put(img, 0, 0, [200, 200, 200]);   // a stray, apart from the body
	return img;
}
{
	const img = blob(), cell = [0, 0, 16, 16];
	const r = PO.cleanCell(img, cell);
	A(px(img, 2, 7).slice(0, 3).join() === '0,0,0' && px(img, 13, 13).slice(0, 3).join() === '0,0,0', 'a tinted dark outline becomes pure black (PMD: 93% of real edge pixels are 0,0,0)', px(img, 2, 7));
	A(px(img, 0, 0)[3] === 0 && r.strays === 1, 'a stray pixel is removed');
	A(px(img, 7, 4).slice(0, 3).join() === '230,90,90', 'the body inside is untouched by the outline pass');
	const light = blank(8, 8); for (let y = 1; y < 7; y++) for (let x = 1; x < 7; x++) put(light, x, y, [240, 220, 120]);
	PO.cleanCell(light, [0, 0, 8, 8]);
	A(px(light, 1, 3).slice(0, 3).join() === '240,220,120', 'a light edge is left as it is (only dark edges are an outline)');
}
{
	// strays left behind by a removal are removed too (polishCreature repeats until none)
	const img = blank(10, 10); put(img, 4, 4, [200, 0, 0]); put(img, 5, 4, [200, 0, 0]); put(img, 6, 4, [200, 0, 0]);
	for (let k = 0; k < 4 && PO.cleanCell(img, [0, 0, 10, 10]).strays; k++);
	let left = 0; for (let i = 3; i < img.d.length; i += 4) if (img.d[i]) left++;
	A(left === 0, 'a thin line of strays is cleared all the way (each removal can leave another: it is repeated)', left);
}
{
	// shadows: a flat red family gets more saturated shadows; its lightest is kept; a family already shaded PMD's way is left
	const img = blob(), map = PO.shadowMap([img]);
	const dark = map.get((130 << 16) | (50 << 8) | 50), light = map.get((230 << 16) | (90 << 8) | 90);
	const [, s0, v0] = ST.hsv(130, 50, 50), [, s1, v1] = dark ? ST.hsv(...dark) : [0, 0, 0];
	A(dark && s1 > s0 + 0.1 && Math.abs(v1 - v0) < 0.02 && !light, 'flat shadows: the darkest shade gains saturation, its brightness kept; the lightest is untouched', [s0, s1, v0, v1]);
	const pmd = blank(8, 8); put(pmd, 1, 1, [230, 120, 120]); put(pmd, 2, 1, [180, 60, 60]); put(pmd, 3, 1, [120, 10, 20]);
	A(PO.shadowMap([pmd]).size === 0, 'a family whose shadows are already more saturated is left alone');
}
// ---------- whole creatures: a made one and a real one
const realDir = path.join(ROOT, 'micasurvivor/assets/pokemon/25'), setsDir = path.join(ROOT, 'spritelab/sets');
if (fs.existsSync(path.join(realDir, 'Idle.png'))) {
	const meta = ST.realMeta()['25'];
	const { imgs, report } = PO.polishCreature(realDir, meta);
	let changed = 0, all = 0;
	for (const [anim, img] of Object.entries(imgs)) { const was = readPng(path.join(realDir, anim + '.png')); for (let i = 0; i < img.d.length; i += 4) { if (was.d[i + 3] < 128) continue; all++; if (was.d[i] !== img.d[i] || was.d[i + 1] !== img.d[i + 1] || was.d[i + 2] !== img.d[i + 2] || was.d[i + 3] !== img.d[i + 3]) changed++; } }
	A(all > 1000 && changed / all < 0.02, `a REAL PMD sheet (Pikachu) is almost untouched: ${(100 * changed / all).toFixed(2)}% of its pixels (the rules are PMD's own)`, report);
} else console.log('skip - no real sheets here (micasurvivor/assets is fetched by tools/cloud/fetch-assets.mjs)');
{
	const set = fs.existsSync(setsDir) ? fs.readdirSync(setsDir).find((d) => !d.endsWith('-polished') && fs.existsSync(path.join(setsDir, d, 'meta.json'))) : null;
	if (set) {
		const meta = JSON.parse(fs.readFileSync(path.join(setsDir, set, 'meta.json'), 'utf8')), num = Object.keys(meta)[0], dir = path.join(setsDir, set, num);
		const once = PO.polishCreature(dir, meta[num]);
		const sizes = Object.entries(once.imgs).every(([anim, img]) => { const was = readPng(path.join(dir, anim + '.png')); return was.w === img.w && was.h === img.h; });
		A(sizes, `a made sheet (${set}/${num}): every animation keeps its size (frames and anchors do not move)`);
		// twice = once
		const tmp = fs.mkdtempSync(path.join(fs.realpathSync(path.dirname(fileURLToPath(import.meta.url))), '_polish_'));
		try {
			const { writePng } = await imp('tools/sprites/png.mjs');
			for (const [anim, img] of Object.entries(once.imgs)) writePng(path.join(tmp, anim + '.png'), img);
			const twice = PO.polishCreature(tmp, meta[num]);
			A(twice.report.outline === 0 && twice.report.strays === 0 && twice.report.recoloured === 0, 'polishing twice is polishing once', twice.report);
		} finally { fs.rmSync(tmp, { recursive: true, force: true }); }
		const m = ST.measure(dir, meta[num].a);
		A(m && typeof m.outlineTint === 'number' && typeof m.satShift === 'number' && typeof m.bob === 'number', 'the measures are taken of a made sheet (outline tint, shadow saturation, bob ...)');
	} else console.log('skip - no made sets here');
}
{
	// the measures see what the rules are about
	const f = blob(), s = ST.frameStats(f);
	A(s.outlineTint > 0.3 && s.orphans > 0 && Math.abs(s.satShift) < 0.05, 'the measures: a tinted outline, a stray and flat shadows are seen as such', s);
	const g = blob(); PO.cleanCell(g, [0, 0, 16, 16]); PO.applyMap(g, PO.shadowMap([g])); const t = ST.frameStats(g);
	A(t.outlineTint === 0 && t.orphans === 0 && t.satShift > 0.1, 'and once polished: a black outline, no strays, shadows more saturated (as PMD)', t);
	const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/sprites/pmdstyle.json'), 'utf8'));
	A(R.sheets >= 1000 && R.ranges.colours.med >= 9 && R.ranges.outlineTint.p90 === 0 && R.ranges.footOutline.med === 1 && R.ranges.satShift.med > 0.1, `the house style's ranges, measured on ${R.sheets} real sheets, are kept (pmdstyle.json)`);
}
// ---------- DETAIL (the owner, 2026-12-22: "a massive degradation of quality going between the input ... and the output").
// Found: Gemini's drawings keep a creature's small details; the packing lost them. A palette of the commonest colours dropped
// the small bright ones (the eyes, an ear's inside), and the block shrink let the big colour win every pixel.
{
	const PK = await imp('tools/sprites/pack.mjs');
	// a battle sprite: a big pale body, a small green eye and a pink ear inside (rare, saturated: they matter)
	const bat = blank(40, 40);
	for (let y = 2; y < 38; y++) for (let x = 2; x < 38; x++) put(bat, x, y, x === 2 || x === 37 || y === 2 || y === 37 ? [0, 0, 0] : [214, 220, 190]);
	for (let y = 10; y < 13; y++) for (let x = 12; x < 15; x++) put(bat, x, y, [90, 220, 60]);   // the eye
	for (let y = 4; y < 6; y++) for (let x = 24; x < 27; x++) put(bat, x, y, [240, 120, 200]);   // the ear's inside
	for (let k = 0; k < 14; k++) for (let y = 20 + k % 3; y < 21 + k % 3; y++) put(bat, 5 + k * 2, y, [200 - k * 6, 205 - k * 5, 180 - k * 4]);   // many near-greys (common-ish)
	const pal = PK.salientPalette(bat), has = (c) => pal.some((q) => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 20);
	A(has([90, 220, 60]) && has([240, 120, 200]) && pal[0].join() === '0,0,0' && pal.length <= 15, "the detail palette keeps the battle sprite's rare, saturated colours (the eye, the ear) and the black outline", pal);
	const old = PK.paletteOf([bat], bat, 5), oldHas = (c) => old.some((q) => Math.abs(q[0] - c[0]) + Math.abs(q[1] - c[1]) + Math.abs(q[2] - c[2]) < 20);
	A(!(oldHas([90, 220, 60]) && oldHas([240, 120, 200])), '(the old palette, cut to its commonest colours, loses them: what the owner saw)', old);
	// a drawing at 4x: the eye a third of a block or so
	const big = blank(64, 64);
	for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) put(big, x, y, [214, 220, 190]);
	for (let y = 20; y < 24; y++) for (let x = 20; x < 22; x++) put(big, x, y, [90, 220, 60]);   // 8 of a 4x4 block's 16
	const vote = PK.downsampleVote(big, 4, pal), blockOld = PK.downsample(big, 4);
	const at4 = (img, x, y) => px(img, x, y).slice(0, 3);
	A(at4(vote, 5, 5).join() === '90,220,60' || at4(vote, 5, 5)[1] > 180 && at4(vote, 5, 5)[0] < 120, 'the voting shrink keeps a small salient detail (an eye half a block wide survives)', at4(vote, 5, 5));
	const oldPath = PK.mapTo(blockOld, old), o5 = at4(oldPath, 5, 5);
	A(!(o5[1] > 180 && o5[0] < 120), '(the old path, shrink then its common-colour palette, turns that eye into a body colour: the eye was lost)', o5);
	const tall = blank(96, 96); for (let y = 6; y < 94; y++) for (let x = 20; x < 70; x++) put(tall, x, y, [100, 100, 100]);
	A(PK.pmdHeight(tall) === Math.round(88 * 0.36) && PK.pmdHeight(null) === 24, "PMD's height for a creature: 0.36 of its battle sprite's (the real sheets' median)", PK.pmdHeight(tall));
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
