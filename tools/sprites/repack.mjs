// repack.mjs — a made set packed again from Gemini's own drawings (tools/sprites/raw/<set>/<num>/*.png, kept), in the packer's
// DETAIL mode (pack.mjs: the battle sprite's salient palette, a voting shrink, PMD's height for the creature), then polished
// (polish.mjs: black outline, no strays, PMD shadows). No AI call: the rows the facing check turned are taken from the set's
// meta (meta.turned). The owner, 2026-12-22: "There is a massive degradation of quality going between the input on the bottom
// and the output at the top ... the polishing pipeline is trying to figure out a way we can bridge that gap".
//
//   node tools/sprites/repack.mjs --set gemini-b2 [--nums -126,-127] [--out gemini-b2-polished]
// writes spritelab/sets/<out>/ (default <set>-polished, replacing the first polish) and its meta.json, and names it in
// spritelab/sets.json "<the set's name> — improved".
import fs from 'fs';
import crypto from 'crypto';
import path from 'path';
import { fileURLToPath } from 'url';
import { readPng, writePng, encodePng } from './png.mjs';
import { packCreature, pmdHeight, speciesByNum } from './pack.mjs';
import { cleanCell, shadowMap, applyMap } from './polish.mjs';
import { MENDS } from './mends.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

/** A short stamp of a creature's sheets (the Sprite Lab puts it on their addresses, so a changed sheet is never drawn from a
 *  cached old one). */
export const stampOf = (sheets) => { const h = crypto.createHash('sha1'); for (const k of Object.keys(sheets).sort()) h.update(k).update(encodePng(sheets[k])); return h.digest('hex').slice(0, 10); };
/** What a creature needs that the packer can't tell by itself, each seen by eye (2026-12-31). turned: the rows drawn facing left,
 *  where the facing check got them wrong; cut: how near the green background its own colours come; cover: see downsampleVote. */
export const FIXES = {
	'-168': { turned: { Walk: [1, 2] } },   // Nupin: its three-quarter back was right as drawn
	'-74': { turned: { Idle: [1] } },       // Draggalong: idled facing backwards
	'-161': { turned: { Walk: [3] } },      // Cocancer: walked away claw first, the wrong way
	'-180': { turned: { Walk: [1] } },      // Chimaconda: walked backwards to the front right
	'-244': { cut: 60 },                    // Praseopunk: its glowing hands and legs fade into the background
	'-43': { turned: {} },                  // Mumbao: walked away the wrong way round
	'-8': { cover: 0.28 }, '-11': { cover: 0.28 }, '-70': { cover: 0.3 }, '-174': { cover: 0.3 },   // Fidgit, Stratagem, Scattervein, S51-A: thin sticks, a thin dome
};
/** One creature, from its raw drawings. -> { sheets, meta, report } */
export function repackCreature(rawDir, battle, turned = null, battleBack = null, fix = {}) {
	const raw = (k) => { const f = path.join(rawDir, k + '.png'); return fs.existsSync(f) ? readPng(f) : null; };
	const raws = { Idle: raw('idle'), Walk: raw('walk'), Attack: raw('attack') }, height = pmdHeight(battle);
	const out = packCreature({ raws, battle, battleBack, height, flips: turned || null, detail: true, cut: fix.cut || 0, cover: fix.cover || 0.5 });
	// the polish, in memory
	const map = shadowMap(Object.values(out.sheets));
	let strays = 0;
	for (const [anim, img] of Object.entries(out.sheets)) {
		applyMap(img, map);
		const { w, h } = out.meta.a[anim];
		for (let y = 0; y < img.h; y += h) for (let x = 0; x < img.w; x += w) for (let p = 0; p < 4; p++) { const r = cleanCell(img, [x, y, w, h]); strays += r.strays; if (!r.strays) break; }
	}
	out.report.polish = { strays, shadows: map.size }; out.report.pmdHeight = height;
	return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
	const set = opt('set'), outId = opt('out', set + '-polished');
	if (!set) { console.log('usage: --set <id> [--nums a,b] [--out <id>]'); process.exit(1); }
	const SP = speciesByNum(), srcMeta = JSON.parse(fs.readFileSync(path.join(ROOT, 'spritelab/sets', set, 'meta.json'), 'utf8'));
	const only = opt('nums') ? new Set(opt('nums').split(',')) : null, dst = path.join(ROOT, 'spritelab/sets', outId);
	const metaFile = path.join(dst, 'meta.json'), was = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')) : {}, meta = only ? was : {};
	let n = 0, bad = 0;
	for (const [num, m] of Object.entries(srcMeta)) {
		if (only && !only.has(num)) continue;
		if (MENDS[num] && outId === set + '-polished') { if (was[num]) meta[num] = was[num]; console.log(num, 'mended by hand: node tools/sprites/mend.mjs --nums', num); continue; }
		const sp = SP.get(Number(num)) || SP.get(num), rawDir = path.join(ROOT, 'tools/sprites/raw', set, num);
		const bf = sp && path.join(ROOT, 'overworld/data/pokemon', sp.sprite);
		if (!fs.existsSync(rawDir) || !bf || !fs.existsSync(bf)) { console.log(num, 'no raw drawings or battle sprite: kept out'); bad++; continue; }
		try {
			const bb = bf.replace(/\.png$/, '-b.png');
			const fix = FIXES[num] || {}, turned = fix.turned || m.turned || null;
			const out = repackCreature(rawDir, readPng(bf), turned, fs.existsSync(bb) ? readPng(bb) : null, fix);
			fs.mkdirSync(path.join(dst, num), { recursive: true });
			for (const [k, img] of Object.entries(out.sheets)) writePng(path.join(dst, num, k + '.png'), img);
			meta[num] = { ...out.meta, v: stampOf(out.sheets), ...(m.check ? { check: m.check } : {}), ...(turned && Object.keys(turned).length ? { turned } : {}), improved: { height: out.report.pmdHeight, palette: out.report.palette } };
			n++;
		} catch (e) { console.log(num, 'failed:', e.message); bad++; }
	}
	fs.mkdirSync(dst, { recursive: true });
	fs.writeFileSync(metaFile, JSON.stringify(meta));
	const lf = path.join(ROOT, 'spritelab/sets.json'), list = JSON.parse(fs.readFileSync(lf, 'utf8')), orig = list.find((s) => s.id === set);
	const entry = { id: outId, name: (orig ? orig.name : set) + ' — improved', base: `/spritelab/sets/${outId}/`, meta: `/spritelab/sets/${outId}/meta.json` };
	const at = list.findIndex((s) => s.id === outId);
	if (at >= 0) list[at] = entry; else list.splice(list.findIndex((s) => s.id === set) + 1, 0, entry);
	fs.writeFileSync(lf, JSON.stringify(list, null, '\t') + '\n');
	console.log(`${outId}: ${n} creatures repacked${bad ? `, ${bad} kept out` : ''}`);
}
