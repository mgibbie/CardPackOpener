// people.mjs — walking sheets for the people of later regions, drawn by Gemini (owner, 2026-12-29: gym leaders first, spend what is
// left of the $100 and stop at the cap). Who is done and who is left: Plans/GEMINI_SPRITE_LIST.md.
//
// How it works: the model draws only three standing poses of each person (front, back, side), and code makes the rest: people_img.py
// cuts the figures off the page, people_sheet.py shrinks them, picks the colours, draws the edge and the eyes, and makes the steps.
// The model is asked to REDRAW A PAGE: real Emerald people, enlarged block by block on green, each to be replaced by the new person in
// the same place, with that person's official art beside the words. TWO PEOPLE A PAGE is the way (2, 3 and 6 were tried): with blocks of
// 16 the model keeps to the grid, so what it draws are true sprite pixels about 30 tall; with more people it draws two to four times
// finer and the shrinking loses faces. A page costs about 7 cents.
//
// How to run it (needs Python with Pillow, numpy and scipy):
//   node tools/sprites/people.mjs --spend                                       what is spent and what is left
//   node tools/sprites/people.mjs --names morgan,honey --dry                    print the words and make the page, no call
//   node tools/sprites/people.mjs --names morgan,honey                          draw them (whoever has an answer already is skipped)
//   node tools/sprites/people.mjs --names no,katy --redo [--note "..."]          draw again (the old answer is kept; the newest is used)
//   node tools/sprites/people.mjs --names no --cut                               make the sheet again from the saved answer: free
//   python -B tools/sprites/people_img.py look out.png a.png b.png              see sheets beside real people
// Also: --per 1|2|3|4|6|8|12 people a page (2), --people <file> another list, --model, --tag <saved answer> with --cut, --raw = no sheets.
//
// Where things go: PEOPLE_WORK (default raw/people here, not in git) gets raw/ the answers, poses/ the cut figures and people/<id>.png the
// sheets. PEOPLE_REFS holds the reference pictures that people.json names. The game reads sheets from overworld/data/people: copying a
// sheet there is a step of its own, done by hand once it has been looked at.
//
// Mending without paying: PEOPLE_WORK/mend/<id>.json holds fields laid over a person's entry in people.json (the fields are listed in
// people_sheet.py `make`; `pick` names the saved answer to use when it is not the newest). A sheet touched up by hand afterwards is
// NOT known to this tool: --cut writes over it, so keep a copy.
//
// Money: every call, refused ones too, is written to the ledger (SPRITE_SPEND, default raw/spend.json, the one gen.mjs uses) from its own
// token counts, and none is made, no second try either, if it could pass the cap. Never run two of these, or this and gen.mjs, at once:
// they would write over each other's ledger. With no ledger file it refuses to draw. HTTP 402 = the Google account is out of credit; the owner adds some in AI Studio, Billing.
// The key: the Windows user variable GEMINI_API_KEY, read here, never printed.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), IMG = path.join(HERE, 'people_img.py');
const arg = (k) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : null; };
const flag = (k) => process.argv.includes('--' + k);
// the owner's cap, and the most one call may cost: the dearest page of two people cost 9 cents, one of six 16
export const CAP = 100, KEEP = 0.16;
export const mayCall = (total) => Number.isFinite(total) && total + KEEP <= CAP;
const MODEL = arg('model') || 'gemini-nano-banana-3';
const PRICE = { image: 30e-6, text: 12e-6, input: 2e-6 };   // as gen.mjs
const SPEND = process.env.SPRITE_SPEND || path.join(HERE, 'raw/spend.json');
const WORK = process.env.PEOPLE_WORK || path.join(HERE, 'raw/people'), REFS = process.env.PEOPLE_REFS || path.join(WORK, 'refs');
const RAW = path.join(WORK, 'raw'), POSES = path.join(WORK, 'poses'), SHEETS = path.join(WORK, 'people'), MEND = path.join(WORK, 'mend');
// (no ledger found is NOT a fresh start: most of the cap is spent, so nothing is drawn until SPRITE_SPEND points at the real one)
const ledger = () => (fs.existsSync(SPEND) ? JSON.parse(fs.readFileSync(SPEND, 'utf8')) : { total: NaN, calls: [] });
function record(entry) {
	const l = ledger();
	l.calls.push(entry); l.total = +(l.total + entry.usd).toFixed(4);
	fs.writeFileSync(SPEND, JSON.stringify(l, null, 1));
	return l.total;
}
// what an answer cost, by its own token counts
export function costOf(u) {
	const out = u.candidatesTokenCount || 0, image = ((u.candidatesTokensDetails || []).find((d) => d.modality === 'IMAGE') || {}).tokenCount || out;
	return image * PRICE.image + (out - image + (u.thoughtsTokenCount || 0)) * PRICE.text + (u.promptTokenCount || 0) * PRICE.input;
}
const py = (...a) => process.stdout.write(execFileSync('python', ['-B', ...a], { cwd: os.tmpdir() }).toString());
function key() {
	if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY;
	try { return execFileSync('powershell', ['-NoProfile', '-Command', "[Environment]::GetEnvironmentVariable('GEMINI_API_KEY','User')"]).toString().trim(); } catch { return ''; }
}

// ------------------------------------------------------------------ the page: where each person's three poses stand, in true pixels
const LAYOUT = { 1: { block: 20, cols: 1, cw: 17 }, 2: { block: 16, cols: 1, cw: 21 }, 3: { block: 12, cols: 1, cw: 28 }, 4: { block: 10, cols: 2, cw: 17 }, 6: { block: 8, cols: 2, cw: 21 }, 8: { block: 8, cols: 2, cw: 21 }, 12: { block: 6, cols: 3, cw: 18 } };
export function pageFor(people, per) {
	const L = LAYOUT[per], size = Math.floor(1024 / L.block), rows = per / L.cols, rh = Math.floor(size / rows), cells = [];
	people.forEach((p, i) => ['front', 'back', 'side'].forEach((pose, f) => {
		const col = (i % L.cols) * 3 + f, row = Math.floor(i / L.cols);
		cells.push({ id: p.id, pose, frame: f, base: p.base, x: col * L.cw + 1, y: row * rh, w: L.cw - 1, h: rh - 1 });
	}));
	return { w: 1024, h: 1024, block: L.block, cells };
}
const WHERE = (i, per) => { const c = LAYOUT[per].cols; return `row ${Math.floor(i / c) + 1}` + (c === 1 ? '' : ', ' + (c === 2 ? ['left', 'right'] : ['left', 'middle', 'right'])[i % c] + ' three figures'); };
export function promptFor(people, per, note) {
	const b = LAYOUT[per].block;
	return `Image 1 is a page of overworld character sprites from a handheld role-playing game, enlarged so that every sprite pixel is one solid ${b}x${b} square. ${LAYOUT[per].cols === 1 ? 'Each row is one person' : 'Every three figures side by side are one person'} in three poses: seen from the FRONT, seen from the BACK, and the SIDE view walking to the left.
Redraw this page with new people: every figure is replaced, in its own place and pose, by the person listed here. The other images are pictures of these people, one image each (several views side by side).
${people.map((p, i) => `- ${WHERE(i, per)}: ${p.name.toUpperCase()} (image ${i + 2}). ${p.look}${p.colours && p.colours.length ? ` Colours: ${p.colours.join(' ')}.` : ''}`).join('\n')}
Rules:
${people.length === 1 && people[0].shape ? '- ' + people[0].shape : `- These drawings will be shrunk to the size of the ones in image 1, about 14 by 21 pixels, so draw for that: only big plain shapes, thick dark outlines, each material flat with one shade. No small patterns, thin lines, folds, single hairs or laces. Push what makes each person known at a glance: bigger, simpler, in strong clear colour.
- The proportions of image 1, very squat: the HEAD (with hair or hat) is HALF of the whole height and as wide as the body with its arms. The face is a wide open patch of skin, about half as wide as the head, never hidden by hair on both sides, with two big plain black upright eyes far apart, and no mouth or nose. The body is short, the arms hang close to it, the legs are stubby.
- Each figure has the same place, height and width as the one it replaces. Tall horns, crests and hat tips may rise a little above; make them short and thick.`}
- Everyone stands still and upright, facing straight on, arms down, empty hands, feet together on the same line as in image 1, whatever they do in their pictures. In the back view no face is seen, only hair, hat and the back of the clothes. In the side view the face points to the LEFT, with one eye, and both feet are flat on the ground, close together, none lifted behind.
- Same person, same clothes and same colours in all three poses. At most 15 colours a person.
- The background stays flat #00FF00. No text, no shadow, no lines.${note ? `\n- ${note}` : ''}`;
}

// one picture asked for; a busy server is asked again, up to four times. A refusal costs nothing but is written down too
export async function call(k, parts) {
	const gen = { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: '1:1' } };
	for (let t = 0; t < 4; t++) {
		if (!mayCall(ledger().total)) throw new Error('the cap is reached');
		const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': k }, body: JSON.stringify({ contents: [{ parts }], generationConfig: gen }) });
		const j = await r.json().catch(() => ({}));
		if (r.ok) return j;
		record({ ts: Date.now(), set: 'people', num: 0, anim: 'HTTP ' + r.status, model: MODEL, usd: 0, tokens: {} });
		if (r.status === 429 || r.status >= 500) { await new Promise((ok) => setTimeout(ok, 5000 * (t + 1))); continue; }
		throw new Error(`HTTP ${r.status} ${String((j.error && j.error.message) || '').slice(0, 300)}`);
	}
	throw new Error('gave up after retries');
}
const b64 = (f) => ({ inline_data: { mime_type: 'image/png', data: fs.readFileSync(f).toString('base64') } });

// cut one answer and make the sheets of `ids` (a person whose better drawing is in another answer is left alone)
function finish(tag, ids) {
	const job = path.join(RAW, tag + '.json');
	py(IMG, 'cut', path.join(RAW, tag + '.png'), job, POSES, ids.join(','));
	for (const id of ids) sheet(id, tag);
}
function sheet(id, tag) {
	const p = PEOPLE.find((q) => q.id === id), f = path.join(POSES, id + '.person.json');
	fs.writeFileSync(f, JSON.stringify({ ...p, tag }));
	py(IMG, 'sheet', POSES, f, path.join(SHEETS, id + '.png'));
}
// the saved answer a person is made from: the one their entry names as `pick`, else the newest that holds them
function newest(id) {
	const want = (PEOPLE.find((q) => q.id === id) || {}).pick;
	const all = fs.readdirSync(RAW)
		.filter((f) => f.endsWith('.json') && fs.existsSync(path.join(RAW, f.replace(/json$/, 'png'))))
		.map((f) => ({ tag: f.slice(0, -5), t: fs.statSync(path.join(RAW, f)).mtimeMs, j: JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8')) }))
		.filter((x) => x.j.people.includes(id))
		.sort((x, y) => y.t - x.t);
	return all.find((x) => x.tag === want) || all[0];
}

let PEOPLE = [];
async function main() {
	if (!fs.existsSync(SPEND) && !flag('cut') && !flag('dry')) { console.log('no ledger at ' + SPEND + ': set SPRITE_SPEND to the real one'); process.exit(1); }
	if (flag('spend')) { const l = ledger(); console.log(`spent $${l.total.toFixed(4)} of $${CAP}; $${(CAP - l.total).toFixed(4)} left`); return; }
	const names = (arg('names') || '').split(',').filter(Boolean), per = Number(arg('per') || 2);
	PEOPLE = JSON.parse(fs.readFileSync(arg('people') || path.join(HERE, 'people.json'), 'utf8')).map((p) => {
		const f = path.join(MEND, p.id + '.json');                  // (someone being drawn again starts clean)
		return fs.existsSync(f) && !(flag('redo') && names.includes(p.id)) ? { ...p, ...JSON.parse(fs.readFileSync(f, 'utf8')) } : p;
	});
	for (const d of [RAW, POSES, SHEETS, MEND]) fs.mkdirSync(d, { recursive: true });
	const list = names.map((n) => { const p = PEOPLE.find((q) => q.id === n); if (!p) throw new Error('nobody called ' + n + ' in people.json'); return p; });
	if (!list.length || !LAYOUT[per]) { console.log('usage: --names a,b,c [--per 1|2|3|4|6|8|12] [--redo] [--cut] [--dry] [--note "..."]'); process.exit(1); }
	if (flag('cut')) {
		const by = {};
		for (const p of list) { const t = arg('tag') || (newest(p.id) || {}).tag; if (t) (by[t] = by[t] || []).push(p.id); else console.log(p.id + ': nothing drawn yet'); }
		for (const t in by) finish(t, by[t]);
		return;
	}
	const todo = flag('redo') ? list : list.filter((p) => !newest(p.id)), groups = [];
	for (let i = 0; i < todo.length; i += per) groups.push(todo.slice(i, i + per));
	const spent = ledger().total;
	console.log(`${todo.length} people in ${groups.length} pictures, about $${(groups.length * 0.07).toFixed(2)}; spent $${spent.toFixed(4)} of $${CAP}`);
	const k = flag('dry') ? '' : key();
	if (!k && !flag('dry')) { console.log('no GEMINI_API_KEY'); process.exit(1); }
	let poor = 0;
	for (const g of groups) {
		const n = Object.keys(LAYOUT).map(Number).find((x) => x >= g.length && (x === per || g.length < per));
		const page = pageFor(g, n), tag = `${new Date().toISOString().slice(5, 19).replace(/[-T:]/g, '')}-${g.map((p) => p.id).join('+').slice(0, 60)}`;
		const text = promptFor(g, n, arg('note')), tpl = path.join(RAW, (flag('dry') ? 'dry' : tag) + '.page.png'), jobf = tpl.replace('.page.png', '.json');
		if (flag('dry')) { fs.writeFileSync(path.join(WORK, 'dry.json'), JSON.stringify({ ...page, people: g.map((p) => p.id) })); py(IMG, 'template', path.join(WORK, 'dry.json'), path.join(WORK, 'dry.page.png')); console.log(text); continue; }
		if (!mayCall(ledger().total)) { console.log('the cap is reached: stopping'); return; }
		fs.writeFileSync(jobf, JSON.stringify({ ...page, people: g.map((p) => p.id), per: n, text }));
		py(IMG, 'template', jobf, tpl);
		const parts = [{ text }, b64(tpl)];
		for (const p of g) { const f = path.join(RAW, p.id + '.refs.png'); py(IMG, 'refs', f, ...p.refs.map((r) => path.join(REFS, r + '.png'))); parts.push(b64(f)); }
		const t0 = Date.now();
		try {
			const j = await call(k, parts), u = j.usageMetadata || {}, usd = costOf(u);
			const total = record({ ts: Date.now(), set: 'people', num: 0, anim: g.map((p) => p.id).join('+'), model: MODEL, usd: +usd.toFixed(4), tokens: { in: u.promptTokenCount, out: u.candidatesTokenCount, thought: u.thoughtsTokenCount } });
			console.log(`${tag}: ${((Date.now() - t0) / 1000).toFixed(0)}s $${usd.toFixed(4)} (in ${u.promptTokenCount}, out ${u.candidatesTokenCount}, thought ${u.thoughtsTokenCount || 0}); total $${total.toFixed(4)}`);
			const got = ((((j.candidates || [])[0] || {}).content || {}).parts || []).filter((p) => (p.inline_data || p.inlineData) && !p.thought).pop();
			if (!got) throw new Error('no picture in the answer (' + (((j.candidates || [])[0] || {}).finishReason || (j.promptFeedback || {}).blockReason || '?') + ')');
			const src = path.join(RAW, tag + '.src');
			fs.writeFileSync(src, Buffer.from((got.inline_data || got.inlineData).data, 'base64'));
			py('-c', 'import sys; from PIL import Image; Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2])', src, path.join(RAW, tag + '.png'));
			fs.unlinkSync(src); poor = 0;
			// (what mended the old drawing does not fit the new one)
			for (const p of g) { const m = path.join(MEND, p.id + '.json'); if (fs.existsSync(m)) fs.renameSync(m, path.join(MEND, p.id + '.before-' + tag.slice(0, 10) + '.txt')); }
			if (!flag('raw')) finish(tag, g.map((p) => p.id));
		} catch (e) { console.log(`FAILED ${tag}: ${String(e.message || e).slice(0, 400)}`); if (++poor === 2) { console.log('two failures in a row: stopping'); return; } }
	}
}
// (only when run as a program: the test imports this file)
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
