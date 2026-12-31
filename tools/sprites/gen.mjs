// gen.mjs — make creatures' Mystery Dungeon sheets with Gemini (the Sprite Completion Project; owner, 2026-12-18: Gemini only,
// "if the frames come out misaligned/uneven sizes you can fix it with code"). For each creature and each of Idle, Walk and Attack:
// ONE image call with its battle front and back sprites as references, asking for a 5 x 4 grid (5 directions, 4 frames) at the
// creature's own sprite size, each pixel drawn as a block of a set size. All five directions in one image is what makes the model
// draw distinct three-quarter and back views (asked one direction at a time it drew the side view again). The raw images are kept
// in tools/sprites/raw/<set>/<num>/ (gitignored), then tools/sprites/pack.mjs makes the sheets.
//   node tools/sprites/gen.mjs --set gemini-pilot --nums 58,23,-153 [--anims idle,walk,attack] [--force] [--dry] [--model ...]
//   node tools/sprites/gen.mjs --spend        (what has been spent)
// The key: the Windows user environment variable GEMINI_API_KEY (read, never printed). Every call is recorded in
// tools/sprites/raw/spend.json, and no call is made past the budget (SPRITE_BUDGET, default $100: the owner's cap).
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import { readPng, encodePng } from './png.mjs';
import { bbox, crop, speciesByNum, targetHeight, packSet } from './pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..'), RAW = path.join(ROOT, 'tools/sprites/raw');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const flag = (k) => process.argv.includes('--' + k);
const DESCRIBE = flag('describe') ? JSON.parse(fs.readFileSync(path.join(HERE, 'describe.json'), 'utf8')) : null;
const BUDGET =+(process.env.SPRITE_BUDGET || 100);   // (the owner, 2026-12-18: the cap is $100, image calls and facing checks together)
const MODEL = arg('model') || 'gemini-nano-banana-3';
// (a call's cost from its own token counts: image output, text and thinking output, input; set on the high side)
const PRICE = { image: 30e-6, text: 12e-6, input: 2e-6 };
// (a creature that came out unreadable small is asked for again with one more rule; 2026-12-31: arms and legs thinner than a block vanish)
const HINT = {
	'-8': 'Its arms and legs are thin wires in the references: draw every arm and leg here at least TWO blocks thick, in solid purple, short and bent close to the body, and each hand and foot as one small simple rounded orange shape without separate fingers. Its red head is the biggest part, about half of its height, with two clear white eyes.',
	'-11': 'It is a floating stone spearhead with a small body: draw the blade wide and solid, as the biggest part, and its four claws thick (at least THREE blocks), close to the body, joined to it, with no loose pebbles or crumbs floating around it.',
};
const SPEND = path.join(RAW, 'spend.json');
const ledger = () => (fs.existsSync(SPEND) ? JSON.parse(fs.readFileSync(SPEND, 'utf8')) : { total: 0, calls: [] });
function record(entry) { const l = ledger(); l.calls.push(entry); l.total = +(l.total + entry.usd).toFixed(4); fs.mkdirSync(RAW, { recursive: true }); fs.writeFileSync(SPEND, JSON.stringify(l, null, 1)); return l.total; }

// real Mystery Dungeon sheets (SpriteCollab) already in the game: micasurvivor's sprite meta lists them, not borrowed (src) ones
let REAL = null;
export function hasRealSheets(num) {
	if (!REAL) {
		REAL = new Set();
		try {
			const txt = fs.readFileSync(path.join(ROOT, 'micasurvivor/js/data/sprites-meta.js'), 'utf8');
			const g = {}; new Function('G', txt.replace(/^\s*G\./m, 'G.'))(g);
			const M = g.SPRITE_META || {};
			for (const [n, m] of Object.entries(M)) if (m && !m.src && m.a && m.a.Walk && fs.existsSync(path.join(ROOT, 'micasurvivor/assets/pokemon', n, 'Walk.png'))) REAL.add(Number(n));
		} catch { /* no meta: nothing counts as real */ }
	}
	return REAL.has(Number(num));
}
function key() {
	if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
	try { return execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('GEMINI_API_KEY','User')"]).toString().trim(); } catch { return ''; }
}
// the reference: the battle sprite cut to its creature and drawn 4x by nearest pixel, so the model sees clean pixels
function reference(file) {
	const img = readPng(file), b = bbox(img); if (!b) throw new Error('empty sprite ' + file);
	const c = crop(img, b.x0, b.y0, b.w, b.h), K = 4, o = { w: c.w * K, h: c.h * K, d: new Uint8ClampedArray(c.w * K * c.h * K * 4) };
	for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) { const s = (Math.floor(y / K) * c.w + Math.floor(x / K)) * 4, t = (y * o.w + x) * 4; for (let k = 0; k < 4; k++) o.d[t + k] = c.d[s + k]; }
	// (flat white behind it: a transparent reference reads as black to some models)
	for (let i = 0; i < o.d.length; i += 4) if (o.d[i + 3] < 128) { o.d[i] = o.d[i + 1] = o.d[i + 2] = 255; o.d[i + 3] = 255; }
	return encodePng(o).toString('base64');
}
const ACT = {
	idle: '4 frames of a gentle idle loop: standing still in its natural resting pose, breathing (the body rising and falling a little)',
	walk: '4 frames of its natural way of moving (a walk cycle for legs; slithering, hopping, floating or flying if that is how it moves)',
	attack: '4 frames of a physical attack: wind up, lunge forward, strike, recover',
};
// the grid image: 4:5, about 900 x 1120 px; a cell is ~224 px tall, the creature ~60% of it
// desc: a creature described in words instead of its two pictures (tools/sprites/describe.json) — for the ones Gemini's filter
// refuses from their sprites (2026-12-19: Tubjaw and Tubareel, every animation, every retry). The packer still pulls the colours
// to the battle sprite's palette.
export function promptFor(anim, height, desc = null, num = 0) {
	const p = promptFromPictures(anim, height) + (HINT[num] ? '\n- ' + HINT[num] : '');
	if (!desc) return p;
	return p.replace(/^Image 1 is this creature's FRONT view, image 2 its BACK view \(pixel art from a handheld game\)\./, `The creature: ${desc}`)
		.replace(' (we see its face and front, like image 1)', ' (we see its face and front)')
		.replace(' (we see only its back, like image 2)', ' (we see only its back)')
		.replace(/as in the references \(never make it stand up on two legs unless it does in the references\)/, 'as described (never make it stand up on two legs)');
}
function promptFromPictures(anim, height) {
	const block = Math.max(3, Math.min(10, Math.round(134 / height)));
	return `Image 1 is this creature's FRONT view, image 2 its BACK view (pixel art from a handheld game).
Make a sprite sheet of THIS SAME creature for a top-down dungeon-crawler game, seen from a camera above and in front of it, looking down at about 30 degrees, so the top of its head and back are a little visible.
The sheet is a grid of 5 rows and 4 columns. Each row is ${ACT[anim]}, left to right. The 5 rows face 5 different directions:
  row 1: facing DOWN, toward the viewer (we see its face and front, like image 1)
  row 2: facing DOWN-RIGHT, a three-quarter front view (its face turned toward the bottom-right corner; we see its front and its right side)
  row 3: facing RIGHT, a side profile (we see its right side; its nose points to the right edge)
  row 4: facing UP-RIGHT, a three-quarter back view (turned away toward the top-right corner; we see its back and right side, the face mostly hidden)
  row 5: facing UP, away from the viewer (we see only its back, like image 2)
Rules:
- Keep its exact body plan in every cell: the same number of legs, wings, arms and tails, the same way it stands and moves as in the references (never make it stand up on two legs unless it does in the references). Same colours, same markings.
- The look of a small 16-bit handheld dungeon-crawler sprite: chibi proportions (a big head, a compact body), the creature only about ${height} pixels tall, every pixel drawn as one solid ${block}x${block} square block, all blocks the same size on one grid. Keep its eyes and face readable at that size. At most 15 colours, a 1-pixel dark outline all round.
- Every cell the same size; the creature the same size in every cell, centred in its cell, its feet (lowest point) on the same line in each row.
- Background: one flat solid colour #00FF00 everywhere, no shadow, no text, no labels, no grid lines.`;
}
async function call(k, parts, tries = 4) {
	for (let t = 0; t < tries; t++) {
		const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '4:5' } } }) });
		const j = await r.json().catch(() => ({}));
		if (r.ok) return j;
		if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 4000 * (t + 1))); continue; }
		throw new Error(`HTTP ${r.status} ${String((j.error && j.error.message) || '').slice(0, 200)}`);
	}
	throw new Error('gave up after retries');
}
// the model answers in JPEG: made a PNG here (Pillow), so the packer reads one format
function toPng(buf, out) {
	if (buf[0] === 0x89) { fs.writeFileSync(out, buf); return; }
	const tmp = out + '.src'; fs.writeFileSync(tmp, buf);
	// (run from the temp folder, not the raw folder; not -I, which hides a user-installed Pillow)
	execFileSync('python', ['-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2])', tmp, out], { cwd: os.tmpdir() });
	fs.unlinkSync(tmp);
}

async function main() {
	if (flag('spend')) { const l = ledger(); const fc = l.facing || { calls: 0, usd: 0 }; console.log(`spent $${l.total.toFixed(2)} of $${BUDGET}: ${l.calls.length} image calls, ${fc.calls} facing checks ($${fc.usd.toFixed(2)})`); return; }
	const set = arg('set'), nums = (arg('nums') || '').split(',').filter(Boolean).map(Number);
	const anims = (arg('anims') || 'idle,walk,attack').split(',');
	if (!set || !nums.length) { console.log('usage: node tools/sprites/gen.mjs --set <id> --nums 58,-153 [--anims idle,walk,attack] [--force] [--dry]'); process.exit(1); }
	const SP = speciesByNum(), jobs = [];
	for (const num of nums) {
		const sp = SP.get(num); if (!sp) { console.log(num, 'no such species'); continue; }
		// a creature that already has its real sheets keeps them (the owner, 2026-12-18: Pidgey and Butterfree were made in the pilot
		// though "we already have" them): only made with --remake-real, for comparing
		if (hasRealSheets(num) && !flag('remake-real')) { console.log(num, sp.name, 'has its real sheets: skipped'); continue; }
		const front = path.join(ROOT, 'overworld/data/pokemon', sp.sprite), back = front.replace(/\.png$/, '-b.png');
		if (!fs.existsSync(front) || !fs.existsSync(back)) { console.log(num, sp.name, 'no front or back sprite'); continue; }
		const height = targetHeight(readPng(front), Object.values(sp.baseStats || {}).reduce((a, b) => a + b, 0));
		for (const anim of anims) { const out = path.join(RAW, set, String(num), anim + '.png'); if (flag('force') || !fs.existsSync(out)) jobs.push({ num, name: sp.name, anim, front, back, height, out }); }
	}
	const est = jobs.length * 0.045, spent = ledger().total;
	console.log(`${jobs.length} calls, about $${est.toFixed(2)}; spent so far $${spent.toFixed(2)} of $${BUDGET}`);
	if (spent + est > BUDGET) { console.log('that would pass the budget: nothing made'); process.exit(1); }
	if (flag('dry')) { if (jobs[0]) console.log(promptFor(jobs[0].anim, jobs[0].height, DESCRIBE && DESCRIBE[jobs[0].num], jobs[0].num)); return; }
	const k = key(); if (!k) { console.log('no GEMINI_API_KEY'); process.exit(1); }
	let i = 0, failed = 0;
	const worker = async () => {
		while (i < jobs.length) {
			const job = jobs[i++];
			if (ledger().total + 0.06 > BUDGET) { console.log('budget reached: stopping'); return; }
			try {
				const t0 = Date.now();
				// --describe: the words only, no pictures (the pictures are what the filter refused)
				const desc = DESCRIBE && DESCRIBE[job.num];
				const parts = desc ? [{ text: promptFor(job.anim, job.height, desc) }] : [{ text: promptFor(job.anim, job.height, null, job.num) }, { inline_data: { mime_type: 'image/png', data: reference(job.front) } }, { inline_data: { mime_type: 'image/png', data: reference(job.back) } }];
				const j = await call(k, parts);
				const u = j.usageMetadata || {}, imgTok = ((u.candidatesTokensDetails || []).find((d) => d.modality === 'IMAGE') || {}).tokenCount || u.candidatesTokenCount || 0;
				const usd = imgTok * PRICE.image + ((u.candidatesTokenCount || 0) - imgTok + (u.thoughtsTokenCount || 0)) * PRICE.text + (u.promptTokenCount || 0) * PRICE.input;
				const total = record({ ts: Date.now(), set, num: job.num, anim: job.anim, model: MODEL, usd: +usd.toFixed(4), tokens: { in: u.promptTokenCount, out: u.candidatesTokenCount, thought: u.thoughtsTokenCount } });
				const part = (((j.candidates || [])[0] || {}).content || {}).parts || [], img = part.find((p) => p.inline_data || p.inlineData);
				if (!img) throw new Error('no image in the answer (' + (((j.candidates || [])[0] || {}).finishReason || '?') + ')');
				fs.mkdirSync(path.dirname(job.out), { recursive: true });
				toPng(Buffer.from((img.inline_data || img.inlineData).data, 'base64'), job.out);
				console.log(`${String(job.num).padStart(5)} ${job.name.padEnd(12)} ${job.anim.padEnd(6)} ${((Date.now() - t0) / 1000).toFixed(0)}s $${usd.toFixed(3)} (total $${total.toFixed(2)})`);
			} catch (e) { failed++; console.log(`${String(job.num).padStart(5)} ${job.name.padEnd(12)} ${job.anim.padEnd(6)} FAILED ${String(e.message || e).slice(0, 160)}`); }
		}
	};
	await Promise.all([worker(), worker(), worker()]);
	// (each side row's facing checked, and a row drawn facing left turned round: facing.mjs)
	const { facingOf } = await import('./facing.mjs');
	const r = await packSet(set, [...new Set(nums)], { name: arg('name') || undefined, facing: flag('no-facing') ? null : facingOf, skipDone: !flag('repack') });
	for (const [n, x] of Object.entries(r)) console.log('packed', n.padStart(5), (x.name || '').padEnd(12), x.error ? 'ERROR ' + x.error : x.skipped ? 'already packed' : `h ${x.height} colours ${x.colours.n}${x.facing ? ' facing ' + JSON.stringify(x.facing) : ''}${x.warnings.length ? '  ! ' + x.warnings.join('; ') : ''}`);
	if (failed) process.exit(2);
}
main();
