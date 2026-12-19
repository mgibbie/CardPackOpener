// puppet.mjs — a creature's sheet built in code from its own front sprite, no image model (the owner, 2026-12-19, for the ones
// Gemini's filter refuses: "Try 2 & 3 I don't have any other references"). Writes idle.png, walk.png and attack.png into
// tools/sprites/raw/<set>/<num>/ in the layout Gemini answers in (5 rows = Down, DownRight, Right, UpRight, Up; 4 frames; every
// pixel a K x K block on flat #00FF00), so tools/sprites/pack.mjs finishes it like any other.
// Made for creatures whose front sprite is a side view (fish, eels, many floaters): the side view is the Right row; the
// three-quarter rows are it foreshortened; Down and Up are it narrowed further (Up a little darker: we see its back). Idle bobs,
// Walk swims (a bob and a wave down the body), Attack lunges the way it faces.
//   node tools/sprites/puppet.mjs --set refused-code --nums -163,-164 [--faces left] [--name "Shown name"]
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { readPng, encodePng, blank } from './png.mjs';
import { bbox, crop, mirror, speciesByNum, packSet } from './pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const K = 3;   // the block each sprite pixel becomes (the packer reads it back)

// nearest-pixel resize of a cut-out creature to width w (height kept)
function narrow(img, f) {
	const w = Math.max(4, Math.round(img.w * f)), o = blank(w, img.h);
	for (let y = 0; y < img.h; y++) for (let x = 0; x < w; x++) { const s = (y * img.w + Math.min(img.w - 1, Math.floor(x / f))) * 4, t = (y * w + x) * 4; for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; }
	return o;
}
function darken(img, f) { const o = blank(img.w, img.h); o.d.set(img.d); for (let i = 0; i < o.d.length; i += 4) for (let k = 0; k < 3; k++) o.d[i + k] = Math.round(o.d[i + k] * f); return o; }
// a wave down the body: each column moved up or down by amp * sin(phase + x along the body)
function wave(img, amp, phase) {
	if (!amp) return img;
	const o = blank(img.w, img.h + 2 * amp);
	for (let x = 0; x < img.w; x++) { const dy = Math.round(amp * Math.sin(phase + (x / img.w) * Math.PI * 2)) + amp; for (let y = 0; y < img.h; y++) { const s = (y * img.w + x) * 4, t = ((y + dy) * o.w + x) * 4; for (let k = 0; k < 4; k++) o.d[t + k] = img.d[s + k]; } }
	return o;
}
// the grid: rows of frames, each frame { img, dx, dy } in sprite pixels, drawn K x K into equal cells on #00FF00
function grid(rows) {
	let cw = 0, ch = 0; for (const r of rows) for (const f of r) { cw = Math.max(cw, f.img.w + 16); ch = Math.max(ch, f.img.h + 16); }
	const o = blank(cw * 4 * K, ch * rows.length * K);
	for (let i = 0; i < o.d.length; i += 4) { o.d[i] = 0; o.d[i + 1] = 255; o.d[i + 2] = 0; o.d[i + 3] = 255; }
	rows.forEach((r, ri) => r.forEach((f, ci) => {
		// centred, feet on one line (8 px above the cell's bottom), then nudged by dx/dy
		const ox = ci * cw + Math.round((cw - f.img.w) / 2) + f.dx, oy = ri * ch + (ch - 8 - f.img.h) + f.dy;
		for (let y = 0; y < f.img.h; y++) for (let x = 0; x < f.img.w; x++) {
			const s = (y * f.img.w + x) * 4; if (f.img.d[s + 3] < 128) continue;
			for (let by = 0; by < K; by++) for (let bx = 0; bx < K; bx++) { const t = (((oy + y) * K + by) * o.w + (ox + x) * K + bx) * 4; o.d[t] = f.img.d[s]; o.d[t + 1] = f.img.d[s + 1]; o.d[t + 2] = f.img.d[s + 2]; o.d[t + 3] = 255; }
		}
	}));
	return o;
}
// the five views of a creature from its front sprite (facing: which way that sprite faces)
export function views(front, facing = 'left') {
	const b = bbox(front), c = crop(front, b.x0, b.y0, b.w, b.h), side = facing === 'left' ? mirror(c) : c;
	return [narrow(side, 0.5), narrow(side, 0.8), side, darken(narrow(side, 0.8), 0.85), darken(narrow(side, 0.5), 0.8)];
}
// which way each view moves when it lunges: Down toward the viewer, the side rows to the right, Up away
const LUNGE = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1]];
export function puppetGrids(front, facing = 'left') {
	const v = views(front, facing), h = v[2].h, amp = Math.max(1, Math.round(h / 24));
	const idle = v.map((img) => [0, -1, 0, 1].map((dy) => ({ img, dx: 0, dy: dy * amp })));
	const walk = v.map((img, r) => [0, 1, 2, 3].map((i) => ({ img: r === 0 || r === 4 ? img : wave(img, amp, (i * Math.PI) / 2), dx: 0, dy: [0, -2, 0, 2][i] * amp })));
	const attack = v.map((img, r) => [0, -2, 6, 2].map((s) => ({ img, dx: LUNGE[r][0] * s * amp, dy: LUNGE[r][1] * s * amp })));
	return { idle: grid(idle), walk: grid(walk), attack: grid(attack) };
}

async function cli() {
	const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
	const set = arg('set'), nums = (arg('nums') || '').split(',').filter(Boolean).map(Number), facing = arg('faces') || 'left';
	if (!set || !nums.length) { console.log('usage: node tools/sprites/puppet.mjs --set <id> --nums -163,-164 [--faces left|right] [--name ...]'); process.exit(1); }
	const SP = speciesByNum();
	for (const num of nums) {
		const sp = SP.get(num); if (!sp) { console.log(num, 'no such species'); continue; }
		const g = puppetGrids(readPng(path.join(ROOT, 'overworld/data/pokemon', sp.sprite)), facing), dir = path.join(ROOT, 'tools/sprites/raw', set, String(num));
		fs.mkdirSync(dir, { recursive: true });
		for (const [k, img] of Object.entries(g)) fs.writeFileSync(path.join(dir, k + '.png'), encodePng(img));
		console.log(num, sp.name, 'grids written');
	}
	// (no facing check: the code knows which way every row faces)
	const r = await packSet(set, nums, { name: arg('name') || undefined, skipDone: false });
	for (const [n, x] of Object.entries(r)) console.log('packed', n.padStart(5), (x.name || '').padEnd(12), x.error ? 'ERROR ' + x.error : `h ${x.height} colours ${x.colours.n}${x.warnings.length ? '  ! ' + x.warnings.join('; ') : ''}`);
}
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) cli();
