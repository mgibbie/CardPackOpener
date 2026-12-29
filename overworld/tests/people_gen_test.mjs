// people_gen_test.mjs — tools/sprites/people.mjs and its Python half, which make the walking sheets of the later regions' people.
//
// No network and no real people: the money part runs on a made-up ledger with `fetch` replaced, the picture part on made-up drawings.
//   - no call is made when it could pass the cap, not even a second try, and none without a ledger
//   - every call is written down, a refused one at $0, and the cost is worked out from the answer's own token counts
//   - the page has three poses a person, none over another, all on the page
//   - a page is cut into the right figures, crumbs left out; nine frames of 16x32, 15 colours at most; feet and steps on their rows
// CI has no Python with Pillow, numpy and scipy, so there the picture part is skipped, and says so.
//
//   node overworld/tests/people_gen_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawnSync } from 'child_process';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), TOOL = path.join(ROOT, 'tools/sprites/people.mjs');
let fails = 0;
const A = (ok, what, more) => { console.log((ok ? '  ok   ' : '  FAIL ') + what + (ok || more === undefined ? '' : ': ' + more)); if (!ok) fails++; };

const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'people-gen-'));
const SPEND = path.join(TMP, 'spend.json');
const setLedger = (total) => fs.writeFileSync(SPEND, JSON.stringify({ total, calls: [] }));
const readLedger = () => JSON.parse(fs.readFileSync(SPEND, 'utf8'));
process.env.SPRITE_SPEND = SPEND;                       // (set before the tool is loaded: never the real ledger)
process.env.PEOPLE_WORK = path.join(TMP, 'work');

try {
	// ---------- the money ----------
	const { CAP, KEEP, mayCall, costOf, call, pageFor, promptFor } = await import(pathToFileURL(TOOL).href);
	A(CAP === 100, 'the cap is the owner\'s $100');
	A(KEEP >= 0.08, 'at least 8 cents are kept free for the call itself');
	A(mayCall(0) && mayCall(96.39) && !mayCall(100 - KEEP + 0.01) && !mayCall(100) && !mayCall(250), 'a call is allowed below the cap and refused near it, at it and past it');
	A(!mayCall(NaN) && !mayCall(undefined), 'and refused when the total is not known');
	const usd = costOf({ promptTokenCount: 1000, candidatesTokenCount: 1500, thoughtsTokenCount: 200, candidatesTokensDetails: [{ modality: 'IMAGE', tokenCount: 1400 }] });
	A(Math.abs(usd - (1400 * 30 + 300 * 12 + 1000 * 2) / 1e6) < 1e-9, 'the cost is the picture, the words and the question, each at its own price', usd);

	let asked = 0;
	const realFetch = globalThis.fetch;
	globalThis.fetch = async () => { asked++; return { ok: false, status: 402, json: async () => ({ error: { message: 'made-up refusal' } }) }; };
	setLedger(99.95);
	let said = await call('made-up', []).then(() => '', (e) => e.message);
	A(asked === 0 && /cap/.test(said), 'just under the cap nothing is sent', `${asked} sent, "${said}"`);
	setLedger(10);
	said = await call('made-up', []).then(() => '', (e) => e.message);
	const l = readLedger();
	A(asked === 1 && /402/.test(said), 'an account out of credit is asked once, not again and again', `${asked} sent, "${said}"`);
	A(l.calls.length === 1 && l.calls[0].usd === 0 && l.calls[0].anim === 'HTTP 402' && l.total === 10, 'and the refusal is in the ledger at $0', JSON.stringify(l));
	// a busy answer that brings the total to the cap (another tool spending meanwhile): no second try
	asked = 0;
	const realTimeout = globalThis.setTimeout;
	globalThis.setTimeout = (f) => realTimeout(f, 0);
	globalThis.fetch = async () => { asked++; setLedger(99.99); return { ok: false, status: 503, json: async () => ({}) }; };
	said = await call('made-up', []).then(() => '', (e) => e.message);
	globalThis.setTimeout = realTimeout; globalThis.fetch = realFetch;
	A(asked === 1 && /cap/.test(said), 'the cap is looked at again before a second try', `${asked} sent, "${said}"`);

	// the tool itself, run as a program with `fetch` made harmless
	const people = path.join(TMP, 'people.json');
	const made = ['ann', 'bob'].map((id) => ({ id, name: id, base: 'x', legs: 'legs', leg: 5, refs: [], look: 'A made-up person.', colours: ['#C03030'] }));
	fs.writeFileSync(people, JSON.stringify(made));
	const run = (spend, ...more) => spawnSync(process.execPath, ['--import', 'data:text/javascript,globalThis.fetch=async()=>{console.log("SENT");throw new Error("no network in a test")}', TOOL, '--people', people, '--names', 'ann,bob', ...more],
		{ encoding: 'utf8', env: { ...process.env, SPRITE_SPEND: spend, GEMINI_API_KEY: 'made-up' } });
	setLedger(99.9);
	let r = run(SPEND);
	A(r.status === 0 && /the cap is reached/.test(r.stdout) && !/SENT/.test(r.stdout) && !readLedger().calls.length, 'the program stops at the cap, sends nothing and writes nothing', r.stdout + r.stderr);
	r = run(path.join(TMP, 'nowhere.json'));
	A(r.status === 1 && /no ledger/.test(r.stdout) && !/SENT/.test(r.stdout) && !fs.existsSync(path.join(TMP, 'nowhere.json')), 'with no ledger it refuses, and starts no new one', r.stdout + r.stderr);
	A(!(r.stdout + r.stderr).includes('made-up'), 'the key is not printed');

	// ---------- the page ----------
	for (const per of [1, 2, 3, 4, 6, 8, 12]) {
		const list = Array.from({ length: per }, (_, i) => ({ id: 'p' + i, name: 'P', base: 'x', look: '' })), g = pageFor(list, per);
		const over = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
		const bad = g.cells.filter((c, i) => c.w < 16 || c.h < 20 || c.x < 0 || c.y < 0 || (c.x + c.w) * g.block > g.w || (c.y + c.h) * g.block > g.h || g.cells.some((d, j) => j > i && over(c, d)));
		A(g.cells.length === per * 3 && !bad.length, `${per} a page: three poses each, apart and on the page`, JSON.stringify(bad.slice(0, 2)));
	}
	const words = promptFor(made, 2, 'keep it plain');
	A(/ANN \(image 2\)/.test(words) && /BOB \(image 3\)/.test(words) && /#C03030/.test(words) && /- keep it plain$/.test(words), 'the words name each person, their picture and colours, and end with the note');

	// ---------- the pictures ----------
	const python = ['python', 'python3'].find((c) => spawnSync(c, ['-B', '-c', 'import PIL, numpy, scipy']).status === 0);
	if (!python) console.log('(no Python with Pillow, numpy and scipy here: the cutting, the colours and the steps were not tried)');
	else {
		// two made-up people drawn on a page the way the model does it: a true pixel is a square of 16, outlined, on green, with soft colour
		// noise (as a real answer has) and a loose crumb beside each
		const job = path.join(TMP, 'job.json'), page = path.join(TMP, 'page.png'), poses = path.join(TMP, 'poses'), sheets = path.join(TMP, 'sheets'), script = path.join(TMP, 'draw.py');
		fs.writeFileSync(job, JSON.stringify({ ...pageFor(made, 2), people: ['ann', 'bob'] }));
		fs.writeFileSync(script, `
import json, sys
import numpy as np
from PIL import Image
job, out, folder = sys.argv[1:4]; sys.path.insert(0, sys.argv[4])
import people_sheet as P
from pathlib import Path
j = json.load(open(job)); b = j['block']; a = np.zeros((1024, 1024, 3), int); a[:] = (0, 255, 0)
noise = np.random.default_rng(7)
INK, SKIN, HAIR, SHOE = (24, 20, 28), (246, 196, 160), (110, 60, 30), (70, 60, 80)
def box(c, x0, y0, x1, y1, col):
    a[(c['y'] + y0) * b:(c['y'] + y1) * b, (c['x'] + x0) * b:(c['x'] + x1) * b] = col
for c in j['cells']:
    coat = (192, 48, 48) if c['id'] == 'ann' else (48, 80, 176); s = c['pose'] == 'side'
    box(c, 2, 2, 16, 15, INK); box(c, 3, 3, 15, 14, HAIR)                 # the head
    if c['pose'] == 'front': box(c, 5, 7, 13, 13, SKIN); box(c, 6, 9, 7, 11, INK); box(c, 11, 9, 12, 11, INK)
    if s: box(c, 3, 7, 9, 13, SKIN); box(c, 5, 9, 6, 11, INK)
    box(c, 3, 15, 15, 23, INK); box(c, 4, 15, 14, 22, coat)              # the body
    box(c, 4, 19, 14, 21, (110, 182, 38))                                # a leaf-green belt: green, but not the page's
    for x in ((4, 10) if not s else (6,)): box(c, x, 23, x + 5, 30, INK); box(c, x + 1, 23, x + 4, 29, SHOE)
    a[c['y'] * b + 4:c['y'] * b + 9, c['x'] * b + 2:c['x'] * b + 7] = (200, 0, 200)       # the crumb
g = (a == (0, 255, 0)).all(-1); a = np.where(g[..., None], a, np.clip(a + noise.integers(-5, 6, a.shape), 0, 255))
Image.fromarray(a.astype(np.uint8)).save(out)
`);
		const check = path.join(TMP, 'check.py');
		fs.writeFileSync(check, `
import json, sys
import numpy as np
from PIL import Image
folder, sheets = sys.argv[1:3]; o = {}
for n in ('ann', 'bob'):
    r = o[n] = {'poses': {}}
    for p in ('front', 'back', 'side'):
        f = np.array(Image.open(f'{folder}/{n}.{p}.png').convert('RGBA')); k = f[..., 3] > 0; q = f[k][:, :3].astype(int)
        r['poses'][p] = {'size': [f.shape[1], f.shape[0]], 'green': int(((q[:, 1] > 200) & (q[:, 0] < 60)).sum()), 'leaf': int(((q[:, 1] > 165) & (q[:, 1] < 200) & (q[:, 0] > 90) & (q[:, 0] < 130)).sum()), 'crumb': int(((q[:, 0] > 150) & (q[:, 1] < 40) & (q[:, 2] > 150)).sum()),
                         'red': int(((q[:, 0] > 170) & (q[:, 1] < 70)).sum()), 'blue': int(((q[:, 2] > 150) & (q[:, 0] < 70)).sum())}
    im = Image.open(f'{sheets}/{n}.png'); r['mode'] = im.mode; s = np.array(im.convert('RGBA')); k = s[..., 3] > 0; r['size'] = [s.shape[1], s.shape[0]]
    r['colours'] = len(np.unique(s[k][:, :3], axis=0)); c = [s[:, i * 16:i * 16 + 16] for i in range(9)]
    r['last'] = [int(np.where((q[..., 3] > 0).any(1))[0].max()) for q in c]; r['first'] = [int(np.where((q[..., 3] > 0).any(1))[0].min()) for q in c]
    r['differ'] = len({q.tobytes() for q in c})
    skin = lambda q: int(((q[..., 0] > 220) & (q[..., 1] > 150) & (q[..., 3] > 0)).sum())
    r['skin'] = [skin(q) for q in c]
    r['feet'] = [[int(np.where(q[31, :, 3] > 0)[0].mean()) if (q[31, :, 3] > 0).any() else -1] for q in c[3:7]]
    e = c[0]; r['eyes'] = int(((e[:22, 3:13, :3].astype(int).sum(-1) < 110) & (e[:22, 3:13, 3] > 0) ).sum())
print(json.dumps(o))
`);
		const SPR = path.join(ROOT, 'tools/sprites'), IMG = path.join(SPR, 'people_img.py'), py = (...a) => spawnSync(python, ['-B', ...a], { encoding: 'utf8' });
		const step = (what, x) => { A(x.status === 0, what, (x.stderr || x.stdout || '').trim().split('\n').slice(-3).join(' | ')); return x; };
		step('a made-up page is drawn', py(script, job, page, poses, SPR));
		step('and cut into figures', py(IMG, 'cut', page, job, poses));
		for (const p of made) {
			const f = path.join(poses, p.id + '.person.json'); fs.writeFileSync(f, JSON.stringify(p));
			step(`${p.id}'s sheet is made`, py(IMG, 'sheet', poses, f, path.join(sheets, p.id + '.png')));
		}
		const seen = step('and read back', py(check, poses, sheets));
		const got = seen.status === 0 ? JSON.parse(seen.stdout) : {};
		for (const [n, g] of Object.entries(got)) {
			const ps = Object.values(g.poses), mine = n === 'ann' ? 'red' : 'blue', other = n === 'ann' ? 'blue' : 'red';
			A(ps.every((q) => q[mine] > 1000 && !q[other]), `${n}: all three figures are ${n}'s own`, JSON.stringify(g.poses));
			A(ps.every((q) => !q.green && !q.crumb), `${n}: no green and no crumb left on them`, JSON.stringify(g.poses));
			A(ps.every((q) => q.leaf > 4500), `${n}: leaf-green clothes are not taken for the page (Honey lost her jumper)`, JSON.stringify(g.poses));
			A(ps.every((q) => Math.abs(q.size[1] - 28 * 16) <= 2), `${n}: as tall as drawn`, JSON.stringify(ps.map((q) => q.size)));
			A(g.size[0] === 144 && g.size[1] === 32 && g.mode === 'P', `${n}: nine frames of 16x32 in one row, with a palette`, `${g.size} ${g.mode}`);
			A(g.colours >= 4 && g.colours <= 15, `${n}: 15 colours at most beside clear`, g.colours);
			A(g.last.slice(0, 3).every((y) => y === 30), `${n}: standing feet on row 30`, g.last);
			A(g.last.slice(3, 7).every((y) => y === 31), `${n}: down and up steps reach row 31`, g.last);
			A(g.last.slice(7).every((y) => y === 30) && g.first.slice(3).every((y, i) => y === g.first[[0, 0, 1, 1, 2, 2][i]] + 1), `${n}: the head bobs one row in every step, side feet stay on row 30`, `${g.first} / ${g.last}`);
			A(g.differ === 9, `${n}: nine different frames`, g.differ);
			A(g.feet[0][0] < g.feet[1][0] && g.feet[2][0] < g.feet[3][0], `${n}: the two steps use the two feet`, JSON.stringify(g.feet));
			A(g.skin[0] > 12 && g.skin[2] > 6 && g.skin[1] < 4, `${n}: a face in front and at the side, none on the back`, g.skin);
		}
		// a person of far too many colours
		const many = spawnSync(python, ['-B', '-c', `
import sys; sys.path.insert(0, sys.argv[1])
import numpy as np, people_sheet as P
a = np.random.default_rng(3).integers(0, 256, (20, 14, 4)).astype(np.uint8); a[..., 3] = 255
pal = P.palette([a], 15, ['#C03030']); q = P.paint(a, pal)
print(len(pal), len(np.unique(q[..., :3].reshape(-1, 3), axis=0)))`, SPR], { encoding: 'utf8' });
		const [listed, used] = (many.stdout || '').trim().split(' ').map(Number);
		A(listed <= 15 && used <= listed && used > 1, 'hundreds of colours come down to 15 at most', many.stdout + many.stderr);
	}
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }

console.log(fails ? `\n${fails} FAILED` : '\npeople_gen_test: all passed');
process.exit(fails ? 1 : 0);
