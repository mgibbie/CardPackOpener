// mend.mjs — a made creature packed again from its kept drawings with the shrink that keeps thin limbs, eyes and true colours
// (shrink.mjs), then put right by what was seen wrong with it by eye (mends.mjs, a line a creature). No AI call (2026-12-31).
//
//   node tools/sprites/mend.mjs [--nums 12,-4] [--lively]     (none named: every creature in mends.mjs)
// writes spritelab/sets/<set>-polished/<num>, and with --lively its livelier walk: into spritelab/sets/lively when it is there already
// (then run node tools/micasurvivor/gen_fakemon.mjs, or the games cut its new frames at the old size), and else into
// spritelab/sets/mended. A creature in lively can be PLAYED (MicaSurvivor, Poketactica): moving one there is a choice of its own.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng, writePng } from './png.mjs';
import { cells, crop, VEC, keyCut, keyHist, bbox, mirror, outline, sheetOf, codeAnims, pmdHeight, speciesByNum, coloursOf, DURATIONS } from './pack.mjs';
import { shrink, paletteFrom } from './shrink.mjs';
import { cleanCell } from './polish.mjs';
import { stampOf } from './repack.mjs';
import { livenCreature, stretch, GAITS } from './liven.mjs';
import { BACKS } from './backs.mjs';
import { MENDS } from './mends.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2; };
const hex = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
/** A dark colour made lighter: half by what it is, half by plain grey, so a near-black purple does not turn neon. A bright one stays. */
const lighter = (c, by) => { const top = Math.max(...c, 1), add = Math.max(0, 75 * (by - 1) * (1 - top / 150)); return c.map((v) => Math.min(255, Math.round(v * (1 + add / top) + add))); };
const paint = (img, from, to) => { if (from !== to) { const m = new Map(from.map((c, i) => [c.join(), to[i]])); for (let i = 0; i < img.d.length; i += 4) if (img.d[i + 3]) img.d.set(m.get([img.d[i], img.d[i + 1], img.d[i + 2]].join()), i); } return img; };
const same = (a, b) => a === b || (a.w === b.w && Buffer.compare(Buffer.from(a.d.buffer), Buffer.from(b.d.buffer)) === 0);
/** A standing picture breathing out: a pixel lower, a row taken from its lower body. */
function breathe(img) { const b = bbox(img); return crop(stretch(img, -1, Math.round(b.y0 + b.h * 0.55), b.y1 - 2), 0, 1, img.w, img.h - 1); }
const KEY = { i: 'Idle', w: 'Walk', a: 'Attack' };

/** raws: { Idle, Walk, Attack } drawings; battle: its battle sprite. fix: see mends.mjs. -> { sheets, meta, report } */
export function mendCreature(raws, battle, fix = {}) {
	const all = Object.entries(raws).filter(([, r]) => r), cut = fix.cut || Math.min(100, ...all.map(([, r]) => keyCut(keyHist(r)))), grids = {};
	for (const [k, r] of all) {
		const g = cells(r, 4, 5, cut); if (g.some((row) => !row.some(Boolean))) continue;
		for (const row of g) for (let c = 0; c < 4; c++) if (!row[c]) row[c] = row[(c + 3) % 4] || row.find(Boolean);
		grids[k] = g;
	}
	if (!grids.Walk) throw new Error('no whole Walk drawing');
	// (one scale for the creature: the drawings of its three animations are not the same size, and a raised tail or a puff of smoke makes
	// the height a poor measure, so Idle and Attack are sized by how much of the creature there is, pose by pose)
	const H = fix.height || Math.max(22, pmdHeight(battle)), ref = (g) => median([0, 2].flatMap((r) => g[r].map((c) => c.img.h))), area = (im) => { let n = 0; for (let i = 3; i < im.d.length; i += 4) if (im.d[i]) n++; return n; };
	const bulk = (g) => g.map((row) => Math.sqrt(median(row.map((c) => area(c.img))))), base = bulk(grids.Walk), fWalk = ref(grids.Walk) / H;
	const scaleOf = (k) => { if (k === 'Walk') return fWalk; const r = median(bulk(grids[k]).map((v, i) => v / base[i])), by = ref(grids[k]) / ref(grids.Walk); return fWalk * (fix.same ? 1 : Math.max(by * 0.72, Math.min(by * 1.35, r))); };
	const from = (fix.palette || 'iwa').split('').map((k) => grids[KEY[k]]).filter(Boolean);
	let pal = paletteFrom(from.flatMap((g) => g.flatMap((row) => [row[0].img, row[2].img])), fix.colours || 15, fix);
	for (const a of fix.add || []) pal.push(hex(a));
	const drawnPal = pal; if (fix.lift) pal = pal.map((c, i) => (i ? lighter(c, fix.lift) : c));
	const small = {};
	for (const [k, g] of Object.entries(grids)) {
		const f = scaleOf(k) / ((fix.scale || {})[k] || 1);
		small[k] = g.map((row) => {
			const fs1 = row.map((c) => ({ img: paint(shrink(c.img, f, drawnPal, { ...(fix.dark ? { dark: fix.dark } : {}), ...fix.look }), drawnPal, pal), ox: (c.cx - c.cellCx) / f, oy: (c.feet - c.cellBottom) / f })), mx = median(fs1.map((x) => x.ox)), my = median(fs1.map((x) => x.oy)), keep = k === 'Attack';
			return fs1.map((x) => ({ img: x.img, dx: keep ? Math.max(-6, Math.min(6, Math.round(x.ox - mx))) : 0, dy: keep ? Math.max(-4, Math.min(4, Math.round(x.oy - my))) : 0 }));
		});
	}
	if (!small.Idle) small.Idle = small.Walk.map((r) => [r[0], r[0], r[0], r[0]]);
	if (!small.Attack) small.Attack = small.Walk;
	// (rows put together from the frames that are right: '0 m1 w2 i3:0' = frame 0; frame 1 mirrored; Walk's frame 2 of this row; Idle's row 3, frame 0)
	const drawn = Object.fromEntries(Object.entries(small).map(([k, g]) => [k, g.map((r) => [...r])]));
	for (const [k, rows] of ['i', 'w', 'a'].filter((k) => fix[k]).map((k) => [k, fix[k]])) for (const [r, how] of Object.entries(rows)) small[KEY[k]][r] = how.split(' ').map((t) => {
		const [, m, a, row, c] = /^(m?)([iwa]?)(?:(\d):)?(\d)$/.exec(t), x = drawn[KEY[a || k]][row ?? r][c], still = a && a !== k; return m ? { img: mirror(x.img), dx: still ? 0 : -x.dx, dy: still ? 0 : x.dy } : still ? { ...x, dx: 0, dy: 0 } : x;
	});
	for (const r of small.Idle) if (r.every((x) => same(x.img, r[0].img))) r.splice(0, 4, r[0], r[0], { ...r[0], img: breathe(r[0].img) }, { ...r[0], img: breathe(r[0].img) });
	for (const r of (fix.lunge || '').split('').map(Number)) small.Attack[r] = [[0, 0], [-2, 1], [5, 0], [1, 0]].map(([by, low]) => ({ img: low ? breathe(small.Idle[r][0].img) : small.Idle[r][0].img, dx: VEC[r][0] * by, dy: Math.round(VEC[r][1] * by * 0.7) }));
	for (const g of Object.values(small)) for (const r of g) for (const x of r) { x.img = outline(x.img, [0, 0, 0]); for (let p = 0; p < 4 && cleanCell(x.img, [0, 0, x.img.w, x.img.h]).strays; p++); }
	const anims = { Idle: { frames: small.Idle, d: DURATIONS.Idle }, Walk: { frames: small.Walk, d: DURATIONS.Walk }, Attack: { frames: small.Attack, d: DURATIONS.Attack }, Shoot: { frames: small.Attack, d: DURATIONS.Shoot }, ...codeAnims(small.Idle) };
	const sheets = {}, a = {}; for (const [k, v] of Object.entries(anims)) { const s = sheetOf(v.frames, v.d); sheets[k] = s.sheet; a[k] = s.a; for (let y = 0; y < s.sheet.h; y += s.a.h) for (let x = 0; x < s.sheet.w; x += s.a.w) for (let p = 0; p < 4 && cleanCell(s.sheet, [x, y, s.a.w, s.a.h]).strays; p++); }
	return { sheets, meta: { s: H < 24 ? 0 : H < 40 ? 1 : 2, a }, report: { height: H, palette: pal.map((c) => c.map((v) => v.toString(16).padStart(2, '0')).join('')), colours: coloursOf(sheets.Walk).n } };
}

/** Where a creature's drawings are and what its battle sprite is. */
export function sourceOf(num, SP = speciesByNum()) {
	const set = MENDS[num].set, dir = path.join(ROOT, 'tools/sprites/raw', set, String(num)), raw = (k) => { const f = path.join(dir, k + '.png'); return fs.existsSync(f) ? readPng(f) : null; };
	return { set, raws: { Idle: raw('idle'), Walk: raw('walk'), Attack: raw('attack') }, battle: readPng(path.join(ROOT, 'overworld/data/pokemon', SP.get(Number(num)).sprite)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2), i = args.indexOf('--nums'), nums = i >= 0 ? args[i + 1].split(',') : Object.keys(MENDS), SP = speciesByNum(), SETS = path.join(ROOT, 'spritelab/sets');
	const into = (set, num, out, extra) => { const dir = path.join(SETS, set, num); fs.mkdirSync(dir, { recursive: true }); for (const [k, img] of Object.entries(out.sheets)) writePng(path.join(dir, k + '.png'), img); (into.q = into.q || []).push([set, num, { ...out.meta, v: stampOf(out.sheets), ...extra }]); };
	const LIVE = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(SETS, 'lively/meta.json'), 'utf8'))));
	for (const num of nums) {
		const { set, raws, battle } = sourceOf(num, SP), m = MENDS[num], out = mendCreature(raws, battle, m);
		into(set + '-polished', num, out, { mended: { height: out.report.height, palette: out.report.palette.length } });
		if (args.includes('--lively')) into(LIVE.has(num) ? 'lively' : 'mended', num, livenCreature(out.sheets, out.meta, { gait: m.gait || GAITS[num] || 'legs', back: m.drawnBack ? null : BACKS[num] || null }), { from: set + '-polished' });
		console.log(num, 'h', out.report.height, 'colours', out.report.colours, out.report.palette.join(' '));
	}
	// (the metas last, in one short step each: several of these can run at once)
	for (const [set, num, e] of into.q) { const f = path.join(SETS, set, 'meta.json'), lock = f + '.lock'; for (;;) { try { fs.mkdirSync(lock); break; } catch { Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20); } } const M = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {}; M[num] = e; fs.writeFileSync(f, JSON.stringify(M)); fs.rmdirSync(lock); }
}
