// facing.mjs — which way a creature in a sheet's side rows faces, so a row drawn the wrong way round is turned before it is
// mirrored (the owner, 2026-12-18: Aurumoth "had it backwards. So when it was going left, it was facing right... we need to
// have like a check for that before we run it on everything"). Gemini drew its RIGHT row facing left; mirroring then made every
// left-hand row face right.
// One small question per row to a cheap Gemini text model: frame 0 of the row, drawn big on grey, "which way is it facing?".
//   node tools/sprites/facing.mjs --validate 30   checks the question on that many real sheets (truth: their side rows face
//                                                 right; mirrored, left) and prints the accuracy
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { createHash } from 'crypto';
import { fileURLToPath, pathToFileURL } from 'url';
import { readPng, encodePng, blank } from './png.mjs';
import { crop, bbox, mirror } from './pack.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
export const FACING_MODEL = process.env.FACING_MODEL || 'gemini-3.5-flash';
function key() {
	if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
	try { return execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('GEMINI_API_KEY','User')"]).toString().trim(); } catch { return ''; }
}
// what the checks cost, added to the sprite ledger (tools/sprites/raw/spend.json, the same total the budget is held to): one
// running sum, not a line per call (a run makes thousands). Priced on the high side for Flash: input $0.50/M, output and
// thinking $3/M tokens.
const SPEND = path.join(ROOT, 'tools/sprites/raw/spend.json');
// every answer given, by the model and a fingerprint of the exact picture asked about (one line each, appended: a run of
// thousands never rewrites the file). gitignored with the rest of tools/sprites/raw.
const ANSWERS = path.join(ROOT, 'tools/sprites/raw/facing-answers.jsonl');
let _answers = null;
export function answers() {
	if (_answers) return _answers;
	_answers = {};
	try { for (const line of fs.readFileSync(ANSWERS, 'utf8').split('\n')) if (line) { const [id, ans] = JSON.parse(line); _answers[id] = ans; } } catch { /* none yet */ }
	return _answers;
}
export function charge(u) {
	const usd = (u.promptTokenCount || 0) * 0.5e-6 + ((u.candidatesTokenCount || 0) + (u.thoughtsTokenCount || 0)) * 3e-6;
	// (sync read-modify-write: the parallel checks never interleave inside it)
	const l = fs.existsSync(SPEND) ? JSON.parse(fs.readFileSync(SPEND, 'utf8')) : { total: 0, calls: [] };
	l.facing = l.facing || { calls: 0, usd: 0 };
	l.facing.calls++; l.facing.usd = +(l.facing.usd + usd).toFixed(5); l.total = +(l.total + usd).toFixed(5);
	fs.mkdirSync(path.dirname(SPEND), { recursive: true }); fs.writeFileSync(SPEND, JSON.stringify(l, null, 1));
	return usd;
}
// a frame cut to its creature, drawn 6x by nearest pixel on mid grey, as a PNG (base64)
export function framePicture(frame) {
	const b = bbox(frame); if (!b) return null;
	const c = crop(frame, b.x0, b.y0, b.w, b.h), K = Math.max(2, Math.min(8, Math.floor(160 / Math.max(c.w, c.h)))), pad = 4;
	const o = blank((c.w + pad * 2) * K, (c.h + pad * 2) * K);
	for (let i = 0; i < o.d.length; i += 4) { o.d[i] = o.d[i + 1] = o.d[i + 2] = 128; o.d[i + 3] = 255; }
	for (let y = 0; y < c.h; y++) for (let x = 0; x < c.w; x++) {
		const s = (y * c.w + x) * 4; if (!c.d[s + 3]) continue;
		for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) { const t = (((y + pad) * K + dy) * o.w + (x + pad) * K + dx) * 4; o.d[t] = c.d[s]; o.d[t + 1] = c.d[s + 1]; o.d[t + 2] = c.d[s + 2]; }
	}
	return encodePng(o).toString('base64');
}
// (asked first, 2026-12-18, of one frame: "which way is its head pointing, left or right?" — 160 of 180 on 30 real sheets,
// the three-quarter back row worst. A forced choice between the frame and its mirror does better: see --validate.)
// the frame and its mirror side by side, a gap between them
export function pairPicture(frame, swap) {
	const b = bbox(frame); if (!b) return null;
	const c = crop(frame, b.x0, b.y0, b.w, b.h), m = mirror(c), [L, R] = swap ? [m, c] : [c, m];
	const K = Math.max(2, Math.min(8, Math.floor(160 / Math.max(c.w, c.h)))), pad = 4, gap = Math.max(6, Math.round(c.w / 2));
	const W = c.w * 2 + gap + pad * 2, H = c.h + pad * 2, o = blank(W * K, H * K);
	for (let i = 0; i < o.d.length; i += 4) { o.d[i] = o.d[i + 1] = o.d[i + 2] = 128; o.d[i + 3] = 255; }
	const draw = (img, ox) => {
		for (let y = 0; y < img.h; y++) for (let x = 0; x < img.w; x++) {
			const s = (y * img.w + x) * 4; if (!img.d[s + 3]) continue;
			for (let dy = 0; dy < K; dy++) for (let dx = 0; dx < K; dx++) { const t = (((y + pad) * K + dy) * o.w + (ox + x) * K + dx) * 4; o.d[t] = img.d[s]; o.d[t + 1] = img.d[s + 1]; o.d[t + 2] = img.d[s + 2]; }
		}
	};
	draw(L, pad); draw(R, pad + c.w + gap);
	return encodePng(o).toString('base64');
}
const PROMPT = 'This picture shows the same pixel-art creature twice, side by side: the second (right-hand) copy is a mirror image of the first (left-hand) copy. Exactly one of the two copies has its head, face and front pointing toward the RIGHT edge of the picture. Which copy is that? Answer with one word: first or second.';
// 'left' | 'right' | null (no clear answer): which way THIS frame faces
export async function facingOf(frame, k = key(), tries = 3) {
	// whether the frame is shown first or second: by a hash of the frame, so a run repeats exactly and the model's own
	// left/right bias falls on both sides
	let h = 0; for (let i = 0; i < frame.d.length; i += 37) h = (h * 31 + frame.d[i]) | 0;
	const swap = (h & 1) === 1;
	const pic = pairPicture(frame, swap); if (!pic) return null;
	// asked before (a run stopped part way and started again): the answer it gave, free
	const id = FACING_MODEL + ':' + createHash('sha1').update(pic).digest('hex');
	const known = answers();
	if (id in known) return known[id];
	const remember = (ans) => { known[id] = ans; try { fs.appendFileSync(ANSWERS, JSON.stringify([id, ans]) + '\n'); } catch { /* no cache: still answered */ } return ans; };
	for (let t = 0; t < tries; t++) {
		try {
			const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${FACING_MODEL}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts: [{ text: PROMPT }, { inline_data: { mime_type: 'image/png', data: pic } }] }], generationConfig: { temperature: 0, maxOutputTokens: 4000 } }) });
			const j = await r.json().catch(() => ({}));
			if (r.ok) charge(j.usageMetadata || {});
			if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 3000 * (t + 1))); continue; }
			const txt = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map((p) => p.text || '').join(' ').toLowerCase();
			const first = /\bfirst\b/.test(txt), second = /\bsecond\b/.test(txt);
			if (!r.ok) continue;
			if (first === second) return remember(null);
			// the copy that faces right is the frame itself (shown first unless swapped): then the frame faces right
			return remember(first === !swap ? 'right' : 'left');
		} catch { await new Promise((ok) => setTimeout(ok, 2000)); }
	}
	return null;
}
// the frame `col` of row `row` of a sheet (meta a = { w, h })
export const frameOf = (sheet, a, row, col = 0) => crop(sheet, col * a.w, row * a.h, a.w, a.h);
// the side rows to check: DownRight, Right, UpRight
export const SIDE_ROWS = [1, 2, 3];

// ---- the check of the check: real sheets, their side rows face right (and mirrored, left)
async function validate(n) {
	global.G = {}; await import(pathToFileURL(path.join(ROOT, 'micasurvivor/js/data/sprites-meta.js')).href);
	const M = global.G.SPRITE_META, nums = Object.keys(M).map(Number).filter((x) => x > 0 && M[x] && !M[x].src && !M[x].dm && M[x].a.Walk && M[x].a.Walk.r === 8);
	const pick = []; for (let i = 0; i < n; i++) pick.push(nums[Math.floor((i + 0.5) * nums.length / n)]);
	const k = key(), jobs = [];
	for (const num of pick) {
		const f = path.join(ROOT, 'micasurvivor/assets/pokemon', String(num), 'Walk.png'); if (!fs.existsSync(f)) continue;
		const sheet = readPng(f), a = M[num].a.Walk;
		for (const row of SIDE_ROWS) for (const flip of [false, true]) {
			const frames = []; for (let c = 0; c < Math.min(4, a.n || 4); c++) { const fr = frameOf(sheet, a, row, c); frames.push(flip ? mirror(fr) : fr); }
			jobs.push({ num, row, flip, frames });
		}
	}
	// every frame's answer kept (tools/sprites/raw/facing-validate.json), then each decision rule scored on them
	let next = 0;
	const work = async () => { while (next < jobs.length) { const j = jobs[next++]; j.votes = []; for (const fr of j.frames) j.votes.push(await facingOf(fr, k)); delete j.frames; } };
	await Promise.all(Array.from({ length: 6 }, work));
	fs.mkdirSync(path.join(ROOT, 'tools/sprites/raw'), { recursive: true });
	fs.writeFileSync(path.join(ROOT, 'tools/sprites/raw/facing-validate.json'), JSON.stringify(jobs));
	for (const [name, rule] of Object.entries(RULES)) {
		let ok = 0, wrongFlip = 0, missed = 0, flagged = 0;
		for (const j of jobs) {
			const d = rule(j.votes), truth = j.flip ? 'left' : 'right';
			if (d == null) flagged++; else if (d === truth) ok++; else if (d === 'left') wrongFlip++; else missed++;
		}
		console.log(`${name.padEnd(10)} right ${ok}/${jobs.length}  turned wrongly ${wrongFlip}  missed ${missed}  flagged ${flagged}`);
	}
}
// how a row's frame answers become one decision: 'left' (turn it), 'right' (leave it), null (flag it for the owner)
export const RULES = {
	first: (v) => v[0] ?? null,
	majority: (v) => { const l = v.filter((x) => x === 'left').length, r = v.filter((x) => x === 'right').length; return l > r ? 'left' : r > l ? 'right' : null; },
	agree3: (v) => { const l = v.filter((x) => x === 'left').length, r = v.filter((x) => x === 'right').length; return l >= 3 && r === 0 ? 'left' : r >= 3 && l === 0 ? 'right' : null; },
	lead2: (v) => { const l = v.filter((x) => x === 'left').length, r = v.filter((x) => x === 'right').length; return l - r >= 2 ? 'left' : r - l >= 2 ? 'right' : null; },
};
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
	const i = process.argv.indexOf('--validate');
	if (i > 0) await validate(+process.argv[i + 1] || 20);
}
