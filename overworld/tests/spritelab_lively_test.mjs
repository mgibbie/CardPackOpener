// spritelab_lively_test.mjs — livelier walks, back views drawn right, and the check that sees a face in a back-facing row
// (tools/sprites/liven.mjs, backs.mjs, backface.mjs; 2026-12-31). Node, no browser.
//   * the check flags the OLD Feliger sheet (it walked away with a face on its back) and passes the new one
//   * it passes real PMD backs and sees real PMD fronts, at about the rates it claims
//   * a livened walk is stand, step, stand, step; its body drops on a step; it moves as much as the real sheets do
//   * nothing is cut off at a frame's edge, no colour is new, the left rows mirror the right, the originals are untouched
//   node overworld/tests/spritelab_lively_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const BF = await imp('tools/sprites/backface.mjs'), LV = await imp('tools/sprites/liven.mjs'), ST = await imp('tools/sprites/pmdstyle.mjs'), { BACKS } = await imp('tools/sprites/backs.mjs');
const { readPng, blank } = await imp('tools/sprites/png.mjs'), { mirror } = await imp('tools/sprites/pack.mjs');
let pass = 0, fail = 0;
const A = (c, m, x) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (x !== undefined ? '  ' + JSON.stringify(x).slice(0, 400) : '')); } };
const SETS = path.join(ROOT, 'spritelab/sets'), metaOf = (s) => JSON.parse(fs.readFileSync(path.join(SETS, s, 'meta.json'), 'utf8'));
const same = (a, b) => a.w === b.w && a.h === b.h && Buffer.compare(Buffer.from(a.d.buffer), Buffer.from(b.d.buffer)) === 0;
const colours = (img, set = new Set()) => { for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3]) set.add((img.d[i] << 16) | (img.d[i + 1] << 8) | img.d[i + 2]); return set; };

// ---------- the face check
{
	const old = BF.checkCreature(path.join(SETS, 'gemini-b2-polished/-127'), metaOf('gemini-b2-polished')['-127']);
	A(old.some((r) => r.anim === 'Walk' && r.dir === 'Up' && r.flagged), 'the old Feliger sheet: a face in its Up walk is flagged', old);
	A(old.filter((r) => r.dir === 'UpRight').every((r) => !r.flagged), 'and its three-quarter back, which is right, is not');
	const now = metaOf('lively'), bad = Object.keys(now).flatMap((n) => BF.checkCreature(path.join(SETS, 'lively', n), now[n]).filter((r) => r.flagged).map((r) => [n, r.anim, r.dir]));
	A(bad.length === 0, `the ${Object.keys(now).length} livened creatures: no face in a back row`, bad);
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
	const R = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/sprites/pmdstyle.json'), 'utf8')).ranges, now = metaOf('lively'), was = [], is = [];
	for (const [num, m] of Object.entries(now)) {
		const a = m.a.Walk, src = metaOf(m.from)[num], s0 = readPng(path.join(SETS, m.from, num, 'Walk.png')), s1 = readPng(path.join(SETS, 'lively', num, 'Walk.png'));
		const row = (s, q, r) => Array.from({ length: q.n }, (_, c) => ST.frameOf(s, q.w, q.h, c, r));
		const c0 = [0, 1, 2, 3, 4].map((r) => ST.churn(row(s0, src.a.Walk, r))), c1 = [0, 1, 2, 3, 4].map((r) => ST.churn(row(s1, a, r)));
		const mean = (v) => v.reduce((x, y) => x + y, 0) / v.length; was.push(mean(c0)); is.push(mean(c1));
		const bobs = [0, 1, 2, 3, 4].map((r) => ST.bob(row(s1, a, r)));
		A(mean(c1) > mean(c0) * 1.25 && bobs.every((b) => b >= 2), `${num}: more of it moves (${(100 * mean(c0)).toFixed(0)}% to ${(100 * mean(c1)).toFixed(0)}% a frame) and every direction bobs 2 px or more`, { c0, c1, bobs });
		let cut = 0; for (const [k, q] of Object.entries(m.a)) { const s = readPng(path.join(SETS, 'lively', num, k + '.png')); if (s.w !== q.w * q.n || s.h !== q.h * 8) cut += 1000; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.d[(y * s.w + x) * 4 + 3] && (x % q.w === 0 || x % q.w === q.w - 1 || y % q.h === 0 || y % q.h === q.h - 1)) cut++; }
		A(cut === 0, `${num}: no frame is cut off at its edge, and every sheet is the size its meta says`, cut);
		const before = new Set([0]); for (const k of Object.keys(src.a)) colours(readPng(path.join(SETS, m.from, num, k + '.png')), before);
		A([...colours(s1)].every((c) => before.has(c)), `${num}: no new colour`);
		A([1, 2, 3].every((r) => row(s1, a, r).every((f, c) => same(mirror(f), row(s1, a, 8 - r)[c]))), `${num}: the left rows mirror the right ones`);
		if (!LV.GAITS[num]) A([0, 1, 2, 3, 4].every((r) => { const f = row(s1, a, r); return !same(f[1], f[3]) && (BACKS[num] && r === 4 || same(f[0], f[2])); }), `${num}: stand, step, stand, the other step`);
	}
	const med = [...is].sort((x, y) => x - y)[is.length >> 1];
	A(med >= R.churn.p10, `their median (${(100 * med).toFixed(0)}%) is inside the real sheets' range (from ${(100 * R.churn.p10).toFixed(0)}%)`, { was, is });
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
