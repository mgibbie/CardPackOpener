// spritelab_lively_test.mjs — livelier walks, back views drawn right, and the check that sees a face in a back-facing row
// (tools/sprites/liven.mjs, backs.mjs, backface.mjs; 2026-12-31). Node, no browser.
//   * the check flags the OLD Feliger sheet (it walked away with a face on its back) and passes the new one
//   * it passes real PMD backs and sees real PMD fronts, at about the rates it claims
//   * a livened walk is stand, step, stand, step; its body drops on a step; it moves as much as the real sheets do
//   * nothing is cut off at a frame's edge, no colour is new, the left rows mirror the right, the originals are untouched
//   * a row that faces right faces right in every frame (some were drawn turned round: liven.mjs FRAMES)
// (178 creatures: they are measured on 4 threads)
//   node overworld/tests/spritelab_lively_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const BF = await imp('tools/sprites/backface.mjs'), LV = await imp('tools/sprites/liven.mjs'), ST = await imp('tools/sprites/pmdstyle.mjs'), { BACKS } = await imp('tools/sprites/backs.mjs'), { MENDS } = await imp('tools/sprites/mends.mjs');
const { readPng, blank } = await imp('tools/sprites/png.mjs'), { mirror } = await imp('tools/sprites/pack.mjs');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 400) : '')); } };
const SETS = path.join(ROOT, 'spritelab/sets'), metaOf = (s) => JSON.parse(fs.readFileSync(path.join(SETS, s, 'meta.json'), 'utf8'));
const same = (a, b) => a.w === b.w && a.h === b.h && Buffer.compare(Buffer.from(a.d.buffer), Buffer.from(b.d.buffer)) === 0;
const colours = (img, set = new Set()) => { for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3]) set.add((img.d[i] << 16) | (img.d[i + 1] << 8) | img.d[i + 2]); return set; };

// a frame of a side row against the row's others, as it is and mirrored: the share of pixels that differ at the best shift
function apart(a, b, flip) {
	let best = 1; const g = flip ? mirror(b) : b;
	for (const dy of [0, -2, 2]) for (let dx = -4; dx <= 4; dx += 2) {
		let all = 0, off = 0;
		for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) {
			const X = x + dx, Y = y + dy, i = (y * a.w + x) * 4, j = (Y * a.w + X) * 4, p = a.d[i + 3] > 0, q = X >= 0 && Y >= 0 && X < a.w && Y < a.h && g.d[j + 3] > 0;
			if (!p && !q) continue; all++; if (p !== q || Math.abs(a.d[i] - g.d[j]) + Math.abs(a.d[i + 1] - g.d[j + 1]) + Math.abs(a.d[i + 2] - g.d[j + 2]) > 90) off++;
		}
		best = Math.min(best, off / Math.max(1, all));
	}
	return best;
}
/** Frames of the side rows that match the row's first frame much better turned round. */
const turned = (frames) => [1, 2, 3].flatMap((r) => frames[r].slice(1).filter((f) => !same(f, frames[r][0]) && apart(frames[r][0], f, true) < 0.75 * apart(frames[r][0], f, false)).map(() => r));
const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length;
// everything measured of one livened creature
function measure(num, m, src) {
	const a = m.a.Walk, s0 = readPng(path.join(SETS, m.from, num, 'Walk.png')), s1 = readPng(path.join(SETS, HOME(num), num, 'Walk.png'));
	const row = (s, q, r) => Array.from({ length: q.n }, (_, c) => ST.frameOf(s, q.w, q.h, c, r)), old = [0, 1, 2, 3, 4].map((r) => row(s0, src.a.Walk, r)), now = [0, 1, 2, 3, 4, 5, 6, 7].map((r) => row(s1, a, r)), five = now.slice(0, 5);
	let cut = 0; for (const [k, q] of Object.entries(m.a)) { const s = readPng(path.join(SETS, HOME(num), num, k + '.png')); if (s.w !== q.w * q.n || s.h !== q.h * 8) cut += 1000; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3] && (x % q.w === 0 || x % q.w === q.w - 1 || y % q.h === 0 || y % q.h === q.h - 1)) cut++; }
	const before = new Set([0]); for (const k of Object.keys(src.a)) colours(readPng(path.join(SETS, m.from, num, k + '.png')), before);
	return {
		num, was: mean(old.map(ST.churn)), is: mean(five.map(ST.churn)), bobs: five.map(ST.bob), cut, turned: turned(five),
		newColour: ![...colours(s1)].every((c) => before.has(c)), mirrored: [1, 2, 3].every((r) => now[r].every((f, c) => same(mirror(f), now[8 - r][c]))),
		steps: five.every((f, r) => !same(f[1], f[3]) && ((BACKS[num] && !(MENDS[num] && MENDS[num].drawnBack) && r === 4) || same(f[0], f[2]))),
		faces: BF.checkCreature(path.join(SETS, HOME(num), num), m).filter((r) => r.flagged).map((r) => `${num} ${r.anim} ${r.dir}`),
	};
}
// (the walks of the mended creatures that no game uses yet are in a set of their own)
const LIVE = metaOf('lively'), HOME = (num) => (LIVE[num] ? 'lively' : 'mended'), BOTH = { ...metaOf('mended'), ...LIVE };
if (!isMainThread) { const L = BOTH, S = {}; for (const n of workerData) parentPort.postMessage(measure(n, L[n], (S[L[n].from] = S[L[n].from] || metaOf(L[n].from))[n])); process.exit(0); }
const L = BOTH, nums = Object.keys(L), got = [];
await Promise.all([0, 1, 2, 3].map((k) => new Promise((ok, no) => { const w = new Worker(new URL(import.meta.url), { workerData: nums.filter((_, i) => i % 4 === k) }); w.on('message', (r) => got.push(r)); w.on('error', no); w.on('exit', ok); })));

// ---------- the face check
{
	// (its sheet as it was before it was mended, kept here: fixtures/feliger_old_walk.png)
	const old = BF.checkBacks(readPng(path.join(ROOT, 'overworld/tests/fixtures/feliger_old_walk.png')), { w: 48, h: 48, n: 4 });
	A(old.some((r) => r.dir === 'Up' && r.flagged), 'the old Feliger sheet: a face in its Up walk is flagged', old);
	A(old.filter((r) => r.dir === 'UpRight').every((r) => !r.flagged), 'and its three-quarter back, which is right, is not');
	// (flagged, looked at and right: a camel with its head turned away; a duck with a gold swirl on the back of its head; a head that
	// is an open loop, the same from behind; a train curled in a ring; a brain over a pale body)
	const LOOKED = ['-68 Walk UpRight', '-30 Idle UpRight', '-70 Idle UpRight', '-75 Idle UpRight', '-133 Idle Up'];
	const bad = got.flatMap((g) => g.faces).filter((f) => !LOOKED.includes(f));
	A(got.length === nums.length && nums.length > 170 && bad.length === 0, `the ${nums.length} livened creatures: no face in a back row`, { measured: got.length, bad });
	const dir = path.join(ROOT, 'micasurvivor/assets/pokemon'), M = ST.realMeta();
	const real = Object.keys(M).filter((k) => !M[k].src && M[k].a && M[k].a.Walk && M[k].a.Walk.r === 8 && fs.existsSync(path.join(dir, k, 'Walk.png')));
	if (real.length > 200) {
		let backs = 0, fronts = 0, n = 0;
		for (let i = 0; i < real.length; i += 10) { const a = M[real[i]].a.Walk, s = readPng(path.join(dir, real[i], 'Walk.png')); const [d, u] = BF.checkBacks(s, a, [0, 4]); n++; if (d.flagged) fronts++; if (u.flagged) backs++; }
		A(backs / n <= 0.06 && fronts / n >= 0.35, `real PMD sheets: ${backs} of ${n} backs flagged, ${fronts} of ${n} fronts (three in four of these it learned from; its rates on creatures it never saw are in backface.mjs)`, { backs, fronts, n });
	} else console.log('skip - no real sheets here (micasurvivor/assets is fetched by tools/cloud/fetch-assets.mjs)');
}
// ---------- the walks
{
	const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/sprites/pmdstyle.json'), 'utf8')).ranges, none = (what, bad) => A(bad(got).length === 0, `${got.length} walks: ${what}`, bad(got));
	const who = (f) => (v) => v.filter(f).map((g) => [g.num, +g.was.toFixed(2), +g.is.toFixed(2), g.bobs.join(), g.cut, g.turned.join()].join(' '));
	none('more of each moves than before', who((g) => g.is <= g.was));
	none('each rises and falls about 2 px over its directions, and never stays level in one', who((g) => mean(g.bobs) < 1.6 || Math.min(...g.bobs) < 1));
	none('no frame is cut off at its edge, and every sheet is the size its meta says', who((g) => g.cut));
	none('no new colour', who((g) => g.newColour));
	none('the left rows mirror the right ones', who((g) => !g.mirrored));
	none('stand, step, stand, the other step, for all that walk on legs', who((g) => !LV.GAITS[g.num] && !(MENDS[g.num] && MENDS[g.num].gait) && !g.steps));
	none('no frame of a side row is turned round', who((g) => g.turned.length));
	const med = (k) => got.map((g) => g[k]).sort((x, y) => x - y)[got.length >> 1];
	A(med('is') >= R.churn.p10 && med('is') > med('was') * 1.5, `their median (${(100 * med('is')).toFixed(0)}% a frame, was ${(100 * med('was')).toFixed(0)}%) is inside the real sheets' range (from ${(100 * R.churn.p10).toFixed(0)}%)`);
	// the check sees a turned frame, and a row listed in FRAMES is turned round
	const s = readPng(path.join(SETS, L['-153'].from, '-153/Walk.png')), a = metaOf(L['-153'].from)['-153'].a.Walk;
	A(turned([0, 1, 2, 3, 4].map((r) => Array.from({ length: a.n }, (_, c) => ST.frameOf(s, a.w, a.h, c, r)))).includes(1), 'the drawing of -153, with one DownRight frame turned round, is caught by that check');
	const one = blank(48, 48); for (let y = 20; y < 40; y++) for (let x = 14; x < 34; x++) one.d.set([200, x * 6, y * 5, 255], (y * 48 + x) * 4);
	const sheet = blank(192, 384), a4 = { w: 48, h: 48, n: 4, r: 8, d: [8, 10, 8, 10], ax: 23.5, ay: 40.5 }; for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) sheet.d.set(one.d.subarray((y * 48 + x) * 4, (y * 48 + x) * 4 + 4), ((r * 48 + y) * 192 + c * 48 + x) * 4);
	const all = Object.fromEntries(['Idle', 'Walk', 'Hurt'].map((k) => [k, { ...a4 }])), un = LV.livenCreature({ Idle: sheet, Walk: sheet, Hurt: sheet }, { a: all }), re = LV.livenCreature({ Idle: sheet, Walk: sheet, Hurt: sheet }, { a: all }, { use: { Idle: { 1: 'm0 m1 m2 m3' } } });
	const at = (o, r) => ST.frameOf(o.sheets.Idle, 48, 48, 0, r);
	A(same(at(re, 1), mirror(one)) && same(at(re, 2), one) && same(at(re, 7), one) && same(at(un, 1), one) && !same(ST.frameOf(re.sheets.Hurt, 48, 48, 0, 1), one), 'a row listed as facing the wrong way is turned round, the left row with it and what was made from it, and no other');
}
// ---------- the moves themselves, on a figure made here: a body on two legs
{
	const img = blank(32, 32), put = (x, y, c) => { const i = (y * 32 + x) * 4; img.d.set([...c, 255], i); };
	for (let y = 6; y < 20; y++) for (let x = 8; x < 24; x++) put(x, y, [200, 60 + y * 5, 60]);
	for (let y = 20; y < 28; y++) for (const x0 of [10, 18]) for (let x = x0; x < x0 + 4; x++) put(x, y, [120, 60, 60]);
	put(12, 9, [0, 255, 0]); put(19, 9, [0, 255, 0]);
	const eyes = (f) => { let n = 0; for (let i = 0; i < f.d.length; i += 4) if (f.d[i + 3] && f.d[i] === 0 && f.d[i + 1] === 255) n++; return n; };
	const low = (f) => { for (let y = 31; y >= 0; y--) for (let x = 0; x < 32; x++) if (f.d[(y * 32 + x) * 4 + 3]) return y; return -1; };
	for (const r of [0, 2, 4]) { const w = LV.walkRow([img, img, img, img], r); A(w.length === 4 && w.every((f) => eyes(f) === 2) && low(w[0]) === 27, `row ${r}: even from 4 identical frames it walks, both eyes are kept and the standing feet are on the ground`, w.map((f) => [eyes(f), low(f)])); A(ST.churn(w) > 0.2 && !same(w[1], w[3]), `row ${r}: and the two steps differ`); }
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
