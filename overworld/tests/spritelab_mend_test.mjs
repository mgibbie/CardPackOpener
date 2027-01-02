// spritelab_mend_test.mjs — the shrink that keeps what makes a creature readable (tools/sprites/shrink.mjs), and the creatures
// mended with it (mend.mjs, mends.mjs; 2026-12-31). Node, no browser, no AI call. The old shrink is run beside it on the same
// drawing: it loses the thin arm's colour, which is what was wrong with most of the 120.
//   node overworld/tests/spritelab_mend_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const { shrink, paletteFrom } = await imp('tools/sprites/shrink.mjs'), { mendCreature } = await imp('tools/sprites/mend.mjs'), { MENDS } = await imp('tools/sprites/mends.mjs');
const { downsample: oldShrink, outline } = await imp('tools/sprites/pack.mjs'), { readPng, blank } = await imp('tools/sprites/png.mjs'), { mirror } = await imp('tools/sprites/pack.mjs');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 400) : '')); } };
const F = 8, BODY = [90, 60, 170], ARM = [240, 190, 60], EYE = [230, 30, 30], INK = [12, 10, 14];
const near = (d, i, c) => d[i + 3] && Math.abs(d[i] - c[0]) + Math.abs(d[i + 1] - c[1]) + Math.abs(d[i + 2] - c[2]) < 60;
const count = (img, c) => { let n = 0; for (let i = 0; i < img.d.length; i += 4) if (near(img.d, i, c)) n++; return n; };
/** A figure drawn big (8 x the small size): a body, an eye one small pixel wide, and an arm 5 px thick with a 2 px outline. */
function drawing() {
	const img = blank(260, 200), box = (x0, y0, w, h, c) => { for (let y = y0; y < y0 + h; y++) for (let x = x0; x < x0 + w; x++) img.d.set([...c, 255], (y * 260 + x) * 4); };
	box(20, 20, 120, 160, INK); box(24, 24, 112, 152, BODY); box(50, 56, 9, 10, EYE); box(98, 56, 9, 10, EYE);
	box(138, 99, 110, 9, INK); box(136, 101, 110, 5, ARM); return img;
}
const big = drawing(), pal = paletteFrom([big]), now = shrink(big, F, pal);
{
	A(pal.some((c) => near([...c, 255], 0, BODY)) && pal.some((c) => near([...c, 255], 0, EYE)) && pal.some((c) => near([...c, 255], 0, ARM)), 'the palette comes from the drawing: its body, its small red eye, its arm', pal);
	// the arm: a whole coloured line, black above and below
	let run = 0, best = 0, sides = true;
	for (let y = 1; y < now.h - 1; y++) { run = 0; for (let x = 0; x < now.w; x++) { const i = (y * now.w + x) * 4; if (near(now.d, i, ARM)) { run++; best = Math.max(best, run); if (x > 16 && x < 27) for (const j of [i - now.w * 4, i + now.w * 4]) if (now.d[j + 3] && now.d[j] + now.d[j + 1] + now.d[j + 2] > 0) sides = false; } else run = 0; } }
	A(best >= 12 && sides, `an arm thinner than a pixel stays one coloured line (${best} px of 13) with black on both sides`, { best, sides });
	A(count(now, EYE) >= 2 && count(now, EYE) <= 6, `both eyes are there (${count(now, EYE)} px)`);
	const old = outline(oldShrink(big, F), [0, 0, 0]);
	A(count(old, ARM) < 3, `(the old shrink: ${count(old, ARM)} px of the arm's colour are left, it is a black stick)`);
}
{
	// a whole creature from sheets made here: a row put together from other frames, and the same size in every animation
	const sheet = (k) => { const s = blank(1160, 1120); for (let i = 0; i < s.d.length; i += 4) s.d.set([0, 255, 0, 255], i); for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) for (let y = 0; y < 200 * k; y++) for (let x = 0; x < 260 * k; x++) { const j = (Math.floor(y / k) * 260 + Math.floor(x / k)) * 4; if (big.d[j + 3]) s.d.set(big.d.subarray(j, j + 4), (((r * 224 + 12 + y) * 1160) + c * 290 + 10 + x) * 4); } return s; };
	const Walk = sheet(1), Idle = sheet(0.7), battle = blank(80, 80); for (let y = 10; y < 78; y++) for (let x = 10; x < 70; x++) battle.d.set([90, 60, 170, 255], (y * 80 + x) * 4);
	const out = mendCreature({ Idle, Walk }, battle, { w: { 1: 'm0 1 m2 3' }, height: 26 }), cell = (k, c, r) => { const a = out.meta.a[k], s = out.sheets[k], o = blank(a.w, a.h); for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) o.d.set(s.d.subarray(((r * a.h + y) * s.w + c * a.w + x) * 4, ((r * a.h + y) * s.w + c * a.w + x) * 4 + 4), (y * a.w + x) * 4); return o; };
	const area = (im) => { let n = 0; for (let i = 3; i < im.d.length; i += 4) if (im.d[i]) n++; return n; }, side = (im) => { let l = 0, r = 0; for (let y = 0; y < im.h; y++) for (let x = 0; x < im.w; x++) if (near(im.d, (y * im.w + x) * 4, ARM)) (x < im.w / 2 ? l++ : r++); return r > l; };
	A(Object.keys(out.sheets).sort().join() === 'Attack,Charge,Faint,Hurt,Idle,Shoot,Walk', 'all seven animations are made');
	A(!side(cell('Walk', 0, 1)) && side(cell('Walk', 1, 1)) && side(cell('Walk', 0, 2)), "'m0' turns that frame round and no other");
	const q = area(cell('Idle', 0, 2)) / area(cell('Walk', 0, 2)); A(q > 0.85 && q < 1.18, `an Idle drawn at 0.7 of Walk's size comes out the same size (${q.toFixed(2)})`);
}
{
	const SETS = path.join(ROOT, 'spritelab/sets'), LIVE = JSON.parse(fs.readFileSync(path.join(SETS, 'lively/meta.json'), 'utf8')), MD = JSON.parse(fs.readFileSync(path.join(SETS, 'mended/meta.json'), 'utf8')), L = { ...MD, ...LIVE }, HOME = (n) => (LIVE[n] ? 'lively' : 'mended'), nums = Object.keys(MENDS), P = {};
	const bad = nums.filter((n) => { const s = MENDS[n].set + '-polished', m = (P[s] = P[s] || JSON.parse(fs.readFileSync(path.join(SETS, s, 'meta.json'), 'utf8')))[n]; return !m || !m.mended || !L[n] || L[n].from !== s || ['Idle', 'Walk', 'Attack', 'Shoot', 'Charge', 'Hurt', 'Faint'].some((k) => !fs.existsSync(path.join(SETS, HOME(n), n, k + '.png'))); });
	A(nums.length === 120 && !bad.length, `${nums.length} mended creatures: each has its polished sheet and its livelier one`, bad);
	A(nums.filter((n) => LIVE[n]).length === 11 && !Object.keys(MD).some((n) => LIVE[n]), 'the 11 that were playable are renewed in lively; the others wait in mended, where no game takes them up', nums.filter((n) => LIVE[n]));
	// one size for all its animations
	const mid = (s, a) => { const v = []; for (const r of [0, 2, 4]) for (let c = 0; c < a.n; c++) { let n = 0; for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (s.d[((r * a.h + y) * s.w + c * a.w + x) * 4 + 3]) n++; v.push(n); } v.sort((x, y) => x - y); return Math.sqrt(v[v.length >> 1]); };
	const jump = nums.map((n) => { const s = ['Idle', 'Walk', 'Attack'].map((k) => mid(readPng(path.join(SETS, HOME(n), n, k + '.png')), L[n].a[k])); return [n, +(Math.max(...s) / Math.min(...s)).toFixed(2)]; }).filter((x) => x[1] > 1.2);
	A(!jump.length, 'none changes size by a fifth or more between standing, walking and attacking', jump);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
