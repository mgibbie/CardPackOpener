// spritelab_pack_test.mjs — tools/sprites/pack.mjs, the Sprite Completion Project's packer (owner, 2026-12-18: "if the frames come
// out misaligned/uneven sizes you can fix it with code by resizing/editing the sheets"). A creature is drawn here in code (a
// 4-legged body, an outline, eyes, a walk cycle, 5 directions), then made to look like an image model's answer: every pixel an
// 8 x 8 block, each frame nudged about in its cell, a soft fringe of key colour round it, noise on every pixel (JPEG-like), two
// frames touching. The packer must give it back:
//   * every cell found (5 rows x 4 frames), the touching pair split, no warnings
//   * the model's block size read back (8), so the frames come back at their true size and shape
//   * at most 15 colours and no half-transparent pixel in every sheet (the format's rule); the dark outline kept
//   * every frame of Walk on one ground line and one centre line, whatever the nudges
//   * the left-facing rows the mirrors of the right-facing ones
//   * all 7 animations, Charge / Hurt / Faint made from Idle with the real sheets' frame counts, and meta of the games' shape
//   node overworld/tests/spritelab_pack_test.mjs
import path from 'path';
import fs0 from 'fs';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const P = await import(pathToFileURL(path.join(ROOT, 'tools/sprites/pack.mjs')).href);
const { readPng, encodePng } = await import(pathToFileURL(path.join(ROOT, 'tools/sprites/png.mjs')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra) : '')); } };

// ---- a seeded random
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) >>> 0) / 4294967296);
// ---- the creature, at its true size (about 24 x 20): body, head, 4 legs whose positions walk, eyes facing its way
const OUT = [30, 20, 26], BODY = [214, 120, 60], BELLY = [240, 200, 140], EYE = [20, 20, 30];
function creature(dir, frame) {
	const w = 26, h = 22, img = { w, h, d: new Uint8ClampedArray(w * h * 4) };
	const set = (x, y, c) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; img.d[i] = c[0]; img.d[i + 1] = c[1]; img.d[i + 2] = c[2]; img.d[i + 3] = 255; };
	const side = dir === 1 || dir === 2 || dir === 3, bw = side ? 9 : 6;
	for (let y = 6; y < 16; y++) for (let x = 13 - bw; x <= 12 + bw; x++) if (((x - 12.5) / bw) ** 2 + ((y - 11) / 5) ** 2 <= 1) set(x, y, y > 12 ? BELLY : BODY);
	const hx = side ? 17 : 12.5, hy = dir === 4 ? 6 : 5;
	for (let y = 0; y < 10; y++) for (let x = 0; x < w; x++) if (((x - hx) / 4.5) ** 2 + ((y - hy) / 4) ** 2 <= 1) set(x, y, BODY);
	const step = [0, 1, 0, -1][frame];
	for (const [lx, ph] of side ? [[7, 1], [10, -1], [15, 1], [18, -1]] : [[8, 1], [11, -1], [14, 1], [17, -1]]) for (let y = 15; y < 20; y++) set(lx + (y === 19 ? step * ph : 0), y, BODY);
	// the outline
	const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && img.d[(y * w + x) * 4 + 3];
	const edge = [];
	for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (op(x, y) && (!op(x - 1, y) || !op(x + 1, y) || !op(x, y - 1) || !op(x, y + 1))) edge.push([x, y]);
	for (const [x, y] of edge) set(x, y, OUT);
	if (dir !== 4) { set(Math.round(hx) - (side ? -1 : 2), 4, EYE); if (!side) set(Math.round(hx) + 2, 4, EYE); set(Math.round(hx) + (side ? 2 : 0), 4, EYE); }
	return img;
}
const KEY = [0, 255, 0], B = 8, CW = 300, CH = 230;
// one animation's grid as an image model draws it
function modelGrid({ touch = false, backwards = [] } = {}) {
	const W = CW * 4, H = CH * 5, img = { w: W, h: H, d: new Uint8ClampedArray(W * H * 4) };
	for (let i = 0; i < W * H; i++) { img.d[i * 4] = KEY[0]; img.d[i * 4 + 1] = KEY[1]; img.d[i * 4 + 2] = KEY[2]; img.d[i * 4 + 3] = 255; }
	const truth = [];
	for (let r = 0; r < 5; r++) {
		truth.push([]);
		for (let c = 0; c < 4; c++) {
			let cr = creature(r, c); if (backwards.includes(r)) cr = P.mirror(cr); truth[r].push(cr);
			const jx = Math.round((rnd() - 0.5) * 30), jy = Math.round((rnd() - 0.5) * 16);
			let ox = c * CW + (CW - cr.w * B) / 2 + jx, oy = r * CH + (CH - cr.h * B) / 2 + jy;
			// (row 2's first two frames drawn so close that they touch)
			if (touch && r === 2 && c === 1) ox -= 108;
			ox = Math.round(ox); oy = Math.round(oy);
			for (let y = 0; y < cr.h * B; y++) for (let x = 0; x < cr.w * B; x++) {
				const s = (Math.floor(y / B) * cr.w + Math.floor(x / B)) * 4; if (!cr.d[s + 3]) continue;
				const t = ((oy + y) * W + ox + x) * 4; img.d[t] = cr.d[s]; img.d[t + 1] = cr.d[s + 1]; img.d[t + 2] = cr.d[s + 2];
			}
		}
	}
	// the soft fringe (a 2-px blend of the creature and the key) and noise on everything
	const src = img.d.slice();
	const isKey = (i) => src[i] === KEY[0] && src[i + 1] === KEY[1] && src[i + 2] === KEY[2];
	for (let y = 2; y < H - 2; y++) for (let x = 2; x < W - 2; x++) {
		const i = (y * W + x) * 4; if (!isKey(i)) continue;
		let near = null; for (let d = 1; d <= 2 && !near; d++) for (const [dx, dy] of [[d, 0], [-d, 0], [0, d], [0, -d]]) { const j = ((y + dy) * W + x + dx) * 4; if (!isKey(j)) { near = j; break; } }
		if (near != null) for (let k = 0; k < 3; k++) img.d[i + k] = (src[near + k] + KEY[k]) / 2;
	}
	for (let i = 0; i < W * H; i++) for (let k = 0; k < 3; k++) img.d[i * 4 + k] += Math.round((rnd() - 0.5) * 14);
	return { img, truth };
}
const opaque = (img) => { let n = 0; for (let i = 3; i < img.d.length; i += 4) if (img.d[i]) n++; return n; };
const frameOf = (sheet, a, row, col) => P.crop(sheet, col * a.w, row * a.h, a.w, a.h);
const same = (x, y) => x.w === y.w && x.h === y.h && x.d.every((v, i) => v === y.d[i]);

try {
	const walk = modelGrid({ touch: true }), idle = modelGrid(), attack = modelGrid();
	// (the PNG writer and reader agree)
	const back = readPng(encodePng(walk.img));
	A(back.w === walk.img.w && back.d.every((v, i) => v === walk.img.d[i]), 'png.mjs writes and reads back the same pixels');

	const cells = P.cells(walk.img, 4);
	A(cells.length === 5 && cells.every((row) => row.length === 4 && row.every(Boolean)), 'every cell is found: 5 rows x 4 frames, the two touching frames split apart');
	const touched = [cells[2][0], cells[2][1]].map((c) => Math.round(c.img.w / B)), trueW = P.bbox(walk.truth[2][0]).w;
	A(touched.every((w) => Math.abs(w - trueW) <= 1), `and each of the pair is one creature wide (${trueW}), not two`, touched);
	const block = P.blockSize(cells.flat().map((c) => c.img));
	A(Math.abs(block - B) < 0.6, `the drawn pixel size is read back: ${block.toFixed(2)} (drawn at ${B})`);

	const out = P.packCreature({ raws: { Walk: walk.img, Idle: idle.img, Attack: attack.img }, battle: walk.truth[0][0], height: 22 });
	A(out.report.warnings.length === 0, 'no warnings', out.report.warnings);
	const trueH = [0, 2].flatMap((r) => walk.truth[r].map((t) => P.bbox(t).h)).sort((a, b) => a - b)[4];
	A(Math.abs(out.report.height - trueH) <= 1, `one scale for the creature, its true height: ${out.report.height} (drawn ${trueH})`);
	const names = Object.keys(out.sheets);
	A(JSON.stringify(names.sort()) === JSON.stringify(['Attack', 'Charge', 'Faint', 'Hurt', 'Idle', 'Shoot', 'Walk']), 'all 7 animations', names);
	for (const [k, s] of Object.entries(out.sheets)) {
		const c = P.coloursOf(s), a = out.meta.a[k];
		A(c.n >= 3 && c.n <= 15 && c.soft === 0, `${k}: ${c.n} colours, no soft pixels`, c);
		A(s.w === a.w * a.n && s.h === a.h * 8 && a.r === 8 && a.d.length === a.n && a.w % 8 === 0 && a.h % 8 === 0 && a.ax === a.w / 2 - 0.5, `${k}: a sheet of 8 rows of ${a.n} frames of ${a.w} x ${a.h}, its meta of the games' shape`, a);
	}
	const aw = out.meta.a.Walk, W = out.sheets.Walk;
	// the frames' shape: the true frame's silhouette against the packed one's (both cut to their bounding boxes)
	let worst = 1;
	for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) {
		const f = frameOf(W, aw, r, c), b = P.bbox(f), t = walk.truth[r][c], tb = P.bbox(t);
		const g = P.crop(f, b.x0, b.y0, b.w, b.h), u = P.crop(t, tb.x0, tb.y0, tb.w, tb.h);
		let inter = 0, uni = 0;
		for (let y = 0; y < Math.max(g.h, u.h); y++) for (let x = 0; x < Math.max(g.w, u.w); x++) { const a1 = x < g.w && y < g.h && g.d[(y * g.w + x) * 4 + 3], a2 = x < u.w && y < u.h && u.d[(y * u.w + x) * 4 + 3]; if (a1 && a2) inter++; if (a1 || a2) uni++; }
		worst = Math.min(worst, inter / uni);
	}
	A(worst >= 0.85, `every Walk frame comes back in its true shape (the worst overlap with the drawn one: ${(worst * 100).toFixed(0)}%)`);
	// the outline: the darkest colour runs round the silhouette
	const f0 = frameOf(W, aw, 2, 0); let edge = 0, dark = 0;
	for (let y = 0; y < f0.h; y++) for (let x = 0; x < f0.w; x++) { const i = (y * f0.w + x) * 4; if (!f0.d[i + 3]) continue; const out2 = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => { const X = x + dx, Y = y + dy; return X < 0 || Y < 0 || X >= f0.w || Y >= f0.h || !f0.d[(Y * f0.w + X) * 4 + 3]; }); if (out2) { edge++; if (f0.d[i] + f0.d[i + 1] + f0.d[i + 2] < 150) dark++; } }
	A(dark / edge > 0.9, `a dark outline all round (${dark} of ${edge} edge pixels)`);
	// one ground line, one centre line
	const feet = new Set(), mids = [];
	for (let r = 0; r < 8; r++) for (let c = 0; c < aw.n; c++) { const b = P.bbox(frameOf(W, aw, r, c)); feet.add(b.y1); mids.push((b.x0 + b.x1) / 2); }
	A(feet.size === 1 && [...feet][0] === aw.ay + 1.5, `every Walk frame's feet on one ground line (row ${[...feet]}), just below the anchor`, [...feet]);
	A(Math.max(...mids) - Math.min(...mids) <= 3, 'and its body on one centre line, whatever the nudges', [Math.min(...mids), Math.max(...mids)]);
	// mirrors
	const mir = [[5, 3], [6, 2], [7, 1]].every(([l, rr]) => [0, 1, 2, 3].every((c) => same(frameOf(W, aw, l, c), P.mirror(frameOf(W, aw, rr, c)))));
	A(mir, 'UpLeft, Left and DownLeft are the mirrors of UpRight, Right and DownRight');
	// the animations made in code
	const m = out.meta.a;
	A(m.Charge.n === 10 && m.Hurt.n === 2 && JSON.stringify(m.Hurt.d) === '[2,8]' && m.Faint.n === 4 && JSON.stringify(m.Faint.d) === '[8,12,4,10]', 'Charge (10 frames), Hurt (2: [2,8]) and Faint (4: [8,12,4,10]) as the real sheets time them');
	const fb = (k, c) => P.bbox(frameOf(out.sheets[k], m[k], 0, c));
	A(fb('Faint', 3).h < fb('Faint', 0).h * 0.6 && fb('Faint', 3).y1 === fb('Faint', 1).y1, 'Faint ends flattened on the ground');
	A(fb('Hurt', 0).y1 < fb('Idle', 0).y1 + (m.Hurt.ay - m.Idle.ay) || fb('Hurt', 0).y0 !== fb('Idle', 0).y0, 'Hurt recoils');
	A(opaque(frameOf(out.sheets.Charge, m.Charge, 0, 3)) !== opaque(frameOf(out.sheets.Charge, m.Charge, 0, 0)), 'Charge squashes and stretches');

	// a missing Idle and Attack: made from Walk, said so
	const only = P.packCreature({ raws: { Walk: walk.img }, height: 22 });
	A(only.sheets.Idle && only.sheets.Attack && only.report.warnings.some((x) => /Idle: made from Walk/.test(x)), 'with only Walk, Idle and Attack are made from it, and the report says so');
	let threw = null; try { P.packCreature({ raws: { Idle: idle.img }, height: 22 }); } catch (e) { threw = e.message; }
	A(threw === 'no Walk grid', 'with no Walk at all it refuses', threw);
	A(P.targetHeight(walk.truth[0][0], 300) >= 16 && P.targetHeight(walk.truth[0][0], 300) <= 56, 'a creature\'s target height stays within the real sheets\' range');
	// ---- the facing check (the owner, 2026-12-18: Aurumoth's side rows were drawn facing LEFT, so every left-hand row faced right)
	{
		// a stand-in for the model's answer: where its head is (the top of its body), against the body's middle
		const facing = async (fr) => { const b = P.bbox(fr); if (!b) return null; let all = 0, n = 0, top = 0, m = 0; for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) if (fr.d[(y * fr.w + x) * 4 + 3]) { all += x; n++; if (y < b.y0 + b.h * 0.4) { top += x; m++; } } return top / m > all / n ? 'right' : 'left'; };
		const g = modelGrid({ backwards: [1, 2, 3] });
		const raws = { Walk: g.img, Idle: idle.img, Attack: attack.img };
		const first = P.packCreature({ raws, height: 22 });
		const { flips, seen } = await P.facingFlips(first, raws, facing);
		A(JSON.stringify(flips.Walk) === '[1,2,3]' && seen.Walk.every((s) => /^L+$/.test(s)) && seen.Walk[0].length === first.meta.a.Walk.n, `the check asks every frame and finds the side rows drawn facing left (Walk ${seen.Walk}), and the others facing right (Idle ${seen.Idle})`, { flips, seen });
		// answers that disagree: the row is left as drawn, and named for the owner to check
		let calls = 0;
		const split = async (fr) => (++calls % 2 ? 'left' : 'right');
		const s2 = await P.facingFlips(first, raws, split);
		A(Object.values(s2.flips).every((v) => v.length === 0) && s2.unsure.includes('Walk Right') && s2.unsure.length === 9, 'answers split 2 to 2: nothing turned, every such row named as unclear', s2.unsure);
		// the rule: the Right row anchors; a row strongly the other way is flagged, a weak dissent follows the anchor
		const L = 'left', R = 'right';
		A(JSON.stringify(P.decideRows({ 1: [R, R, R, R], 2: [L, L, L, L], 3: [R, L, null, R] })) === '[null,"left","left"]', 'Aurumoth\'s case: the Right row faces left, so it is turned; a DownRight that strongly disagrees is flagged; a split UpRight follows');
		A(JSON.stringify(P.decideRows({ 1: [R, R, L, R], 2: [R, R, R, null], 3: [L, L, R, L] })) === '["right","right","right"]', 'a sheet drawn right: nothing turned, a back row\'s 3-to-1 doubt (it reads worst) does not flag it');
		A(JSON.stringify(P.decideRows({ 1: [null, null, null, null], 2: [L, R, L, R], 3: [L, L, L, L] })) === '[null,null,null]', 'no anchor (Right row split, DownRight unclear): all three flagged, nothing turned');
		A(flips.Idle.length === 0 && flips.Attack.length === 0, '...and leaves the rows drawn the right way alone');
		const fixed = P.packCreature({ raws, height: 22, flips });
		const aw2 = fixed.meta.a.Walk, rowFace = async (r) => facing(P.crop(fixed.sheets.Walk, 0, r * aw2.h, aw2.w, aw2.h));
		const faces = []; for (const r of [1, 2, 3, 5, 6, 7]) faces.push(await rowFace(r));
		A(JSON.stringify(faces) === JSON.stringify(['right', 'right', 'right', 'left', 'left', 'left']), 'packed again with them turned: DownRight, Right and UpRight face right, their mirrors face left', faces);
		A(JSON.stringify(fixed.report.flipped) === '{"Walk":[1,2,3]}', 'and the report says which rows were turned', fixed.report.flipped);
	}
	// ---- a creature with its real sheets is never made (the owner, 2026-12-18: keep the real Pidgey and Butterfree)
	{
		const { execFileSync } = await import('child_process');
		const out = execFileSync(process.execPath, [path.join(ROOT, 'tools/sprites/gen.mjs'), '--set', 'probe', '--nums', '16,12,-27', '--dry'], { cwd: ROOT }).toString();
		A(/16 Pidgey has its real sheets: skipped/.test(out) && /12 Butterfree has its real sheets: skipped/.test(out) && /^3 calls/m.test(out), 'the generator skips Pidgey and Butterfree (real sheets) and makes Aurumoth (3 calls)', out.split('\n').slice(0, 3));
	}
	// ---- a run stopped part way carries on (2026-12-18: the system twice killed a batch for low memory mid-packing, and the
	// meta, written only at the end, lost every packed creature and their paid facing checks)
	{
		const fs = await import('fs');
		const SET = 'zz-packtest', rawDir = path.join(ROOT, 'tools/sprites/raw', SET), outDir = path.join(ROOT, 'spritelab/sets', SET);
		const setsFile = path.join(ROOT, 'spritelab/sets.json'), setsBefore = fs.readFileSync(setsFile, 'utf8');
		try {
			const g = modelGrid();
			for (const num of [-1, -2]) {
				fs.mkdirSync(path.join(rawDir, String(num)), { recursive: true });
				fs.writeFileSync(path.join(rawDir, String(num), 'walk.png'), encodePng(g.img));
				fs.writeFileSync(path.join(rawDir, String(num), 'idle.png'), encodePng(idle.img));
				fs.writeFileSync(path.join(rawDir, String(num), 'attack.png'), encodePng(attack.img));
			}
			let asked = 0, metaAfterFirst = null;
			const facing = async () => { asked++; if (!metaAfterFirst && fs.existsSync(path.join(outDir, 'meta.json'))) metaAfterFirst = Object.keys(JSON.parse(fs.readFileSync(path.join(outDir, 'meta.json'), 'utf8'))); return 'right'; };
			await P.packSet(SET, [-1, -2], { facing, skipDone: true });
			A(metaAfterFirst && metaAfterFirst.includes('-1'), 'the meta is saved after each creature (the first is on disk while the second is checked)', metaAfterFirst);
			const firstAsked = asked; asked = 0;
			const again = await P.packSet(SET, [-1, -2], { facing, skipDone: true });
			A(firstAsked > 0 && asked === 0 && again[-1].skipped && again[-2].skipped, `started again, finished creatures are skipped: no facing question asked twice (${firstAsked} the first time, ${asked} now)`, again);
		} finally {
			fs.rmSync(rawDir, { recursive: true, force: true }); fs.rmSync(outDir, { recursive: true, force: true }); fs.writeFileSync(setsFile, setsBefore);
		}
	}
	// ---- the creatures Gemini refuses (2026-12-19: Tubjaw and Tubareel): built in code from the front sprite, or drawn from words
	{
		const PU = await import(pathToFileURL(path.join(ROOT, 'tools/sprites/puppet.mjs')).href);
		// a side-view fish facing LEFT: body, a fin on top, an eye at the left (its head)
		const fish = { w: 40, h: 24, d: new Uint8ClampedArray(40 * 24 * 4) };
		const put = (x, y, c) => { const i = (y * 40 + x) * 4; fish.d[i] = c[0]; fish.d[i + 1] = c[1]; fish.d[i + 2] = c[2]; fish.d[i + 3] = 255; };
		for (let y = 8; y < 20; y++) for (let x = 4; x < 34; x++) put(x, y, (y === 8 || y === 19 || x === 4 || x === 33) ? [20, 20, 40] : [100, 110, 220]);
		for (let y = 3; y < 8; y++) for (let x = 14; x < 20; x++) put(x, y, [80, 40, 150]);
		for (let y = 10; y < 18; y++) for (let x = 34; x < 39; x++) put(x, y, [80, 40, 150]);
		for (let y = 11; y < 14; y++) for (let x = 7; x < 10; x++) put(x, y, [240, 240, 0]);
		const g = PU.puppetGrids(fish, 'left');
		const out = P.packCreature({ raws: { Idle: g.idle, Walk: g.walk, Attack: g.attack }, height: 20 });
		A(out.report.warnings.length === 0 && ['Idle', 'Walk', 'Attack'].every((k) => out.meta.a[k] && out.meta.a[k].r === 8), 'a code-built sheet packs cleanly: every cell found, no warnings, all 8 directions', out.report.warnings);
		const aw = out.meta.a.Walk, eyeX = (r) => { const fr = P.crop(out.sheets.Walk, 0, r * aw.h, aw.w, aw.h), b = P.bbox(fr); let sx = 0, n = 0; for (let y = 0; y < fr.h; y++) for (let x = 0; x < fr.w; x++) { const i = (y * fr.w + x) * 4; if (fr.d[i + 3] && fr.d[i] > 150 && fr.d[i + 1] > 150 && fr.d[i + 2] < 110) { sx += x; n++; } } return n ? (sx / n - b.x0) / b.w : null; };
		A(eyeX(2) > 0.5 && eyeX(6) < 0.5, 'the sprite faces left, so the Right row is its mirror (eye on the right) and the Left row the sprite as drawn', [eyeX(2), eyeX(6)]);
		const G = fs0.readFileSync(path.join(ROOT, 'tools/sprites/gen.mjs'), 'utf8');
		A(/const DESCRIBE = flag\('describe'\)/.test(G) && /const parts = desc \? \[\{ text: promptFor\(job\.anim, job\.height, desc\) \}\]/.test(G), 'gen.mjs --describe sends the words alone, no pictures');
	}
	// ---- a facing answer once given is never paid for again
	{
		const fs = await import('fs');
		const src = fs.readFileSync(path.join(ROOT, 'tools/sprites/facing.mjs'), 'utf8');
		A(/facing-answers\.jsonl/.test(src) && /if \(id in known\) return known\[id\]/.test(src) && /appendFileSync\(ANSWERS/.test(src), 'facing.mjs keeps every answer by a fingerprint of its picture, and answers a repeat from it');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
