// rainbowpets_ui_test.mjs — RAINBOW PETS in a real browser, as a GUEST (every account call refused; the blocks about
// packs, the Collection and Teams sign in to the REAL server handler over sqlite, since ownership is on the account): the menu, a Quick
// Match set up through the screens, and a turn played four ways: with the MOUSE on a desktop, by TOUCH on a phone held
// upright and on its side, with the KEYBOARD only (arrows + Z / X / C / Enter) and with a CONTROLLER only (d-pad + A / B /
// X / Start). Then the Newspaper question, a win paying stars, the replay of it, and a reload resuming the match.
//   node overworld/tests/rainbowpets_ui_test.mjs
import { createHmac } from 'crypto';
import { seedFor } from '../../server/starpay.mjs';
process.env.MP_SECRET = 'rp-ui-test-secret';   // (the server signs its seeds with this; set before the server is loaded)
const devSign = (payload) => createHmac('sha256', process.env.MP_SECRET).update(payload).digest('hex');
import fs from 'fs';
import http from 'http';
import path from 'path';
import os from 'os';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { ROSTER } from '../../rainbowpets/js/pets.js';
// THE ROSTER GROWS (the maker's second printing joins it batch by batch from rules rev 10: 12, then 17, ...): the counts
// here follow it. N Pets, 3 finishes each; the Gallery shows each Pet's forms; a pack's dice are aimed at a Pet by its place.
const N = ROSTER.length, CARDS3 = N * 4, FORMS = ROSTER.reduce((k, p) => k + (p.alt ? 2 : 1), 0), GAL = FORMS + 12;
const IDS_SORTED = ROSTER.map((p) => p.id).sort().join();
const diceFor = (id) => (ROSTER.findIndex((p) => p.id === id) + 0.5) / N;
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';
import * as R from '../../rainbowpets/js/rules.js';
import { QUICK_WIN } from '../../rainbowpets/js/solo.js';
import { choose } from '../../rainbowpets/js/ai.js';
import * as SVm from '../../rainbowpets/js/save.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 9841;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.wasm': 'application/wasm' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) {
		let raw = ''; for await (const c of req) raw += c;
		// (a guest is refused everything, as this suite always had it; a signed-in painter reaches the real handler)
		if (!req.headers.authorization || u !== '/api/mp') { res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"not logged in"}'); return; }
		try { const r = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.6.0.' + (req.socket.remotePort % 250 + 1), authorization: req.headers.authorization }, body: raw }), { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); }
		catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
// ---------- the real handler over sqlite (server/mp.mjs): the account a signed-in painter's collection is on ----------
process.env.MP_GC_RATE = '0';
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { const r = st.run(...b); return { meta: { changes: r.changes } }; }, async all() { return { results: st.all(...b) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-rpets-ui-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let apiN = 0;
const api = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.' + (1 + (apiN >> 8 & 0xff)) + '.' + (1 + (apiN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const dbRow = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
/** What an account owns, written as its packs would have (g: cards gained beside the starters). */
const ownOnAccount = (user, g, more = {}) => { const cur = dbRow('rpcol:' + user); sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('rpcol:' + user, JSON.stringify({ rev: (cur ? cur.rev : 0) + 1, fv: 2, g, l: {}, packs: 2, paid: 1, free: true, sold: 0, pend: null, kit: null, at: Date.now(), ...more }), Date.now()); };
/** The server's dice for the next packs (the page has none: the server rolls). */
const serverDice = (seq) => { let i = 0; globalThis.__rpcolRnd = () => seq[i++ % seq.length]; };
const accounts = {};
async function account(user) { if (!accounts[user]) { const tok = (await api('register', { username: user, password: 'rp-ui-pass-' + user })).token; accounts[user] = { tok, state: (await api('state', {}, tok)).state || { username: user } }; } return accounts[user]; }
await new Promise((r) => server.listen(PORT, r));

// a seed where I (seat a) go first, with my Sunset (red + yellow = orange) able to move at once
const MINE = ['p10', 'p3', 'p5', 'p4'], THEIRS = ['p12', 'p6', 'p11'];
let SEED = null;
for (let i = 0; i < 200 && !SEED; i++) { const S = R.newMatch({ seed: 'ui' + i, seats: [{ pets: MINE }, { pets: THEIRS, cpu: 'easy' }] }); if (S.cur === 0 && S.players[0].hand.some((c) => S.cards[c].c !== 'N')) SEED = 'ui' + i; }
const SETUP = { seed: SEED, seats: [{ name: 'You', pets: MINE }, { name: 'Pip', pets: THEIRS, cpu: 'easy' }] };

let browser;
/** Stars for a test's player. THE WALLET IS LOCKED (owner, 2026-12-10): a device cannot say it earned stars, so a signed-in
 *  player's are put on the ACCOUNT (as a payment by the server would be), and the page is handed the same wallet. */
async function giveStars(t, n) {
	if (t.user) { const cur = dbRow('stars:' + t.user) || { rev: 0, e: {}, s: {} }; sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('stars:' + t.user, JSON.stringify({ ...cur, rev: (cur.rev || 0) + 1, e: { ...(cur.e || {}), tests0: ((cur.e || {}).tests0 || 0) + n }, s: cur.s || {} }), Date.now()); }
	await t.page.evaluate(async (n, row) => { const S = await import('/site/stars.js'), w = S.wallet(); S.absorb(row ? { e: row.e, s: row.s } : { e: { tests0: (w.e.tests0 || 0) + n }, s: {} }); }, n, t.user ? dbRow('stars:' + t.user) : null);
}
async function open(vp, { pad = false, user = null } = {}) {
	const acc = user ? await account(user) : null;
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument((pad) => {
		try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('micatro_music', '0'); } catch { /* ignore */ }
		const p = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = pad ? [p] : []; window.__pad = p;
		window.__rpThrowMs = 1;   // (a throw is held on the table for 4 seconds: 1 ms here, but for the block that tests it)
		window.__mouse = 0;
		for (const t of ['mousedown', 'click']) addEventListener(t, (e) => { if (e.isTrusted && e.pointerType !== 'touch' && !(e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents)) window.__mouse++; }, true);
	}, pad);
	if (acc) await page.evaluateOnNewDocument((tok, st) => { try { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } catch { /* ignore */ } }, acc.tok, acc.state);   // (signed in: the collection is on the account)
	await page.goto(`http://localhost:${PORT}/rainbowpets/`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, user };
	t.ready = () => waitFor(() => page.evaluate(() => !!(window.__rpets && window.__rpets.ready)), 25000);
	t.V = () => page.evaluate(() => { const V = window.__rpets.view(); return V && { cur: V.cur, me: V.me, used: V.used, n: V.n, turn: V.turn, pending: V.pending, over: V.over, hand: V.players[0].hand, canvas: V.canvas, palette: V.players[0].palette, pets: Object.fromEntries(Object.entries(V.pets).map(([k, p]) => [k, { colors: p.colors, stacks: p.stacks }])) }; });
	t.has = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2; }, sel);
	t.center = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: 'center', inline: 'center' }); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
	t.click = async (sel) => { const c = await t.center(sel); if (!c) return false; await sleep(60); const c2 = await t.center(sel); if (vp.hasTouch) await page.touchscreen.tap(c2[0], c2[1]); else await page.mouse.click(c2[0], c2[1]); await sleep(250); return true; };
	t.key = async (k, ms = 120) => { await page.keyboard.press(k); await sleep(ms); };
	t.focused = () => page.evaluate(() => { const e = document.querySelector('[data-focus]'); return e ? { cls: e.className, card: e.dataset.card || null, sym: e.dataset.sym || null, uid: e.dataset.uid || null, target: e.classList.contains('is-target'), text: e.textContent.trim().slice(0, 30) } : null; });
	t.hold = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.frames = () => page.evaluate(() => Promise.race([new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))), new Promise((r) => setTimeout(r, 1000))])).catch(() => {});
	t.tap = async (b) => { await t.hold(b, true); await sleep(90); await t.frames(); await t.hold(b, false); await t.frames(); await sleep(160); };
	/**
	 * Move the focus ring with real key presses (or the pad's d-pad) until `want(focused)` holds. The route is planned with
	 * the page's own arrow logic (poketactica/js/nav.js spatialNext over the page's focusable controls, as main.js navEls
	 * picks them), so any layout is walked, not just one swept row by row; each press is checked, and a surprise re-plans.
	 */
	t.walkTo = async (want, how = 'key') => {
		const DIRS = how === 'pad' ? [15, 13, 14, 12] : ['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'];
		const step = (d) => (how === 'pad' ? t.tap(d) : t.key(d, 60));
		if (!(await t.focused())) await step(DIRS[0]);   // (the first press only shows the ring)
		const t0 = Date.now();
		for (let plan = 0; plan < 6; plan++) {
			const f0 = await t.focused();
			if (f0 && want(f0)) return true;
			const g = await page.evaluate(async () => {
				const { spatialNext } = await import('/poketactica/js/nav.js');
				const m = document.querySelector('.rp-modal-bg');
				const els = [...(m || document).querySelectorAll('button:not([disabled]), .rp-sym.is-target, .rp-sym.is-src')].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]') && !e.closest('#mp-topbar'); });
				const rects = els.map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; });
				const desc = els.map((e) => ({ cls: e.className, card: e.dataset.card || null, sym: e.dataset.sym || null, uid: e.dataset.uid || null, target: e.classList.contains('is-target'), text: e.textContent.trim().slice(0, 30) }));
				const edges = els.map((_, i) => ['right', 'down', 'left', 'up'].map((d) => spatialNext(rects, i, d)));
				return { desc, edges, at: els.indexOf(document.querySelector('[data-focus]')) };
			});
			if (g.at < 0) { await step(DIRS[0]); continue; }
			const prev = new Map([[g.at, null]]), q = [g.at];
			let goal = -1;
			while (q.length && goal < 0) { const i = q.shift(); if (want(g.desc[i])) { goal = i; break; } g.edges[i].forEach((j, d) => { if (j >= 0 && !prev.has(j)) { prev.set(j, [i, d]); q.push(j); } }); }
			// (FLAKE, gate run 51882078780 shard 11: on a loaded runner the page had not yet ringed what the press before allows)
			if (goal < 0) { if (Date.now() - t0 > 6000) return false; await sleep(150); plan--; continue; }
			const path = []; for (let i = goal; prev.get(i); i = prev.get(i)[0]) path.unshift(prev.get(i)[1]);
			for (const d of path) await step(DIRS[d]);
		}
		const f = await t.focused();
		return !!(f && want(f));
	};
	return t;
}
const start = (t) => t.page.evaluate((setup) => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLocal(setup, { mode: 'quick' }); }, SETUP);
const myTurnAgain = (t, n0) => waitFor(async () => { const v = await t.V(); return v && v.cur === 'a' && v.n > n0 && !v.pending; }, 20000);

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
	A(!!SEED, 'a seed where I move first: ' + SEED);

	// ---------------- the menu, and a Quick Match through the screens (mouse, desktop)
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		A(await t.ready(), 'the page boots as a guest');
		const labels = await t.page.evaluate(() => [...document.querySelectorAll('.rp-menu .btn')].map((b) => b.textContent.replace(/\s+/g, ' ').trim()));
		A(labels.length === 11 && /^Learn to Play/.test(labels[0]) && /^Quick Match/.test(labels[1]) && /^Painter's Path/.test(labels[2]) && /^Play Online.*sign in/.test(labels[3]) && /^Packs.*free/.test(labels[4]) && /^Teams.*build your team of 6/.test(labels[5]) && new RegExp(`^Collection.*${N} of ${CARDS3} cards`).test(labels[6]) && /^Gallery/.test(labels[7]) && /^Replays/.test(labels[8]) && /^How to Play/.test(labels[9]) && /^Options/.test(labels[10]), 'the menu: Learn to Play (first, for a new painter), Quick Match, Painter\'s Path, Play Online (sign in first), Packs (the first one free), Teams, Collection, Gallery, Replays, How to Play, Options', labels);
		A(await t.page.evaluate(() => /Daniel Espinoza/.test(document.body.textContent)), 'it credits Daniel Espinoza');
		// (polish, 2026-12-09: the menu shows the maker's own cards, not creatures drawn in code)
		const hero = await t.page.evaluate(async () => { const cs = [...document.querySelectorAll('.rp-hero .rp-hero-card')]; const ok = await Promise.all(cs.map((c) => new Promise((res) => { const u = (/url\("?([^")]+)"?\)/.exec(c.style.backgroundImage) || [])[1], i = new Image(); i.onload = () => res(i.naturalWidth > 200); i.onerror = () => res(false); i.src = u; }))); return { n: cs.length, ok: ok.filter(Boolean).length, svg: document.querySelectorAll('.rp-hero svg').length, names: cs.map((c) => c.title) }; });
		A(hero.n === 6 && hero.ok === 6 && hero.svg === 0 && new Set(hero.names).size === 6, 'the menu fans out 6 of the cards of the maker (each loaded), none drawn in code', hero);
		await t.click('.b-quick');
		A(await t.has('.rp-picker') && (await t.page.evaluate(() => document.querySelectorAll('.rp-pick').length)) === N && await t.page.evaluate(() => [...document.querySelectorAll('.rp-pick .rp-name')].map((e) => e.textContent).join('|') === window.__rpets.R.ROSTER.map((p) => p.name).join('|') && !/Watermelon|Mega Dino|Narwhey/.test(document.querySelector('.rp-picker').textContent)), `Quick Match: the ${N} Pets of the roster to pick from (the ones whose card is done; no Watermelon Friends)`);
		// (the game's maker, 2026-12-08: "it lets him pick 5 pets but it is supposed to be a team of 6")
		for (let i = 0; i < 5; i++) await t.page.evaluate((k) => document.querySelectorAll('.rp-pick')[k].click(), i);
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-pick.is-sel').length === 5 && document.querySelector('.b-start').disabled && /5 of 6 picked/.test(document.querySelector('.rp-pickbar').textContent)), '5 Pets picked: Start is not ready, a team is 6');
		await t.page.evaluate(() => document.querySelectorAll('.rp-pick')[5].click());
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-pick.is-sel').length === 6 && !document.querySelector('.b-start').disabled), 'the 6th picked: Start is ready');
		await t.page.evaluate(() => document.querySelectorAll('.rp-pick')[6].click());
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-pick.is-sel').length === 6), 'a 7th cannot be added');
		await t.click('.b-random');
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-pick.is-sel').length === 6 && !document.querySelector('.b-start').disabled), 'Random picks 6; Start is ready');
		await t.click('.b-start');
		A(await waitFor(() => t.has('.rp-canvas'), 4000) && (await t.page.evaluate(() => document.querySelectorAll('.rp-cspot').length)) === 6, 'the table: the Canvas with its 6 spots');
		A(await t.page.evaluate(() => window.__rpets.view().players.length === 2 && window.__rpets.view().players[1].cpu === 'normal'), 'against 1 computer painter (normal), as chosen');

		// ---------------- a turn with the mouse: move, paint, throw (3 actions end the turn), the computer plays
		await start(t); await sleep(400);
		let v = await t.V();
		A(v.cur === 'a' && v.n === 0, 'my turn first');
		await t.click('.rp-pet[data-uid="a0"]');
		A(await t.has('.b-move'), 'clicking Sunset (red + yellow = orange) offers Move to the Canvas');
		await t.click('.b-move');
		v = await t.V();
		A(v.used.move && v.canvas.O.join() === 'a0', 'Move: Sunset is on the orange spot');
		const card = v.hand.find((c) => c.c !== 'N');
		await t.click(`.rp-card[data-card="${card.id}"]`);
		const targets = await t.page.evaluate(() => [...document.querySelectorAll('.rp-sym.is-target')].map((s) => s.dataset.sym));
		A(targets.length > 0 && await t.page.evaluate(() => /pick a swatch/.test(document.querySelector('.rp-hint').textContent)), 'a card picked: the symbols it can be painted on are ringed, and the hint says so', targets);
		const tgt = targets.find((x) => x.startsWith('a1')) || targets[0];
		await t.click(`.rp-sym[data-sym="${tgt}"]`);
		v = await t.V();
		const [pu, ps] = tgt.split(':');
		A(v.used.paint && v.pets[pu].stacks[+ps] === 1 && v.pets[pu].colors[+ps] === card.c, `Paint: the ${card.c} card is on that symbol`, v.pets[pu]);
		const srcs = await t.page.evaluate(() => [...document.querySelectorAll('.rp-sym.is-src')].map((s) => s.dataset.sym));
		if (srcs.length) {
			await t.click(`.rp-sym[data-sym="${srcs[0]}"]`);
			const tt = await t.page.evaluate(() => [...document.querySelectorAll('.rp-sym.is-target')].map((s) => s.dataset.sym));
			A(tt.length > 0, 'a loaded symbol picked: where it can be thrown is ringed', tt);
			const n0 = (await t.V()).n;
			await t.click(`.rp-sym[data-sym="${tt[0]}"]`);
			A(await waitFor(async () => { const x = await t.V(); return x.n > n0 && (x.cur !== 'a' || x.used.throw); }, 4000), 'Throw: thrown; all 3 actions used, the turn passes');
		} else A(false, 'after painting, a loaded symbol can throw');
		const n1 = (await t.V()).n;
		A(await myTurnAgain(t, n1 - 1), 'the computer plays its turn, and it is mine again');
		// pass with C
		const n2 = (await t.V()).n;
		await t.key('KeyC', 300);
		A(await waitFor(async () => (await t.V()).n > n2, 3000), 'C passes my turn');
		A(!t.errors.length, 'no page errors (mouse)', t.errors.slice(0, 3));
		await t.ctx.close();
	}

	// ---------------- a match begun under rules rev 2 (watched again, or resumed): an "either" Pet, both of its spots offer "Move here"
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready();
		await t.page.evaluate((setup) => {
			localStorage.removeItem('magepunk_rpets_v1');
			const palee = window.__rpets.R.PETS.find((p) => p.name === 'Palee').id;
			const seats = setup.seats.map((s, i) => (i ? s : { ...s, pets: [palee, ...s.pets.filter((x) => x !== palee).slice(1)] }));
			window.__rpets.startLocal({ ...setup, seats }, { mode: 'quick', rev: 2 });
		}, SETUP);
		await sleep(400);
		A((await t.V()).cur === 'a', 'either: my turn, Palee (orange + purple) first on my Palette');
		const guide = await t.page.evaluate(() => [...document.querySelectorAll('.rp-guide .rp-mix .rp-dot:last-child')].map((d) => d.title));
		A(guide.join('|') === 'orange|green|purple|orange or green|green or purple|orange or purple', 'the color guide: two primaries make the one between; two secondaries "either"', guide);
		A(await t.page.evaluate(() => /orange/.test(document.querySelector('.rp-pet[data-uid="a0"] .rp-go').title) && /purple/.test(document.querySelector('.rp-pet[data-uid="a0"] .rp-go').title)), 'Palee wears a ➜ for orange or purple');
		await t.click('.rp-pet[data-uid="a0"]');
		const d = await t.page.evaluate(() => ({ here: [...document.querySelectorAll('.b-move-here')].map((b) => b.closest('.rp-cspot').dataset.spot), btns: [...document.querySelectorAll('.b-move')].map((b) => b.textContent.trim()), info: document.querySelector('.rp-info').textContent }));
		A(d.here.join() === 'O,P' && d.btns.length === 2 && /orange/.test(d.btns[0]) && /purple/.test(d.btns[1]) && /orange or purple spot/.test(d.info), 'Palee picked: the orange AND the purple spot say "Move here", two Move buttons, and its card says either', d);
		await t.click('.rp-cspot[data-spot="P"] .b-move-here');
		const v = await t.V();
		A(v.used.move && v.canvas.P.join() === 'a0' && !v.canvas.O.length, 'I pick purple: Palee goes to the purple spot');
		A(!t.errors.length, 'no page errors (either)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- rules rev 3 (the game's maker, 2026-12-08): two secondaries are a blend with no Canvas spot
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready();
		await t.page.evaluate((setup) => {
			localStorage.removeItem('magepunk_rpets_v1');
			const palee = window.__rpets.R.PETS.find((p) => p.name === 'Palee').id;
			const seats = setup.seats.map((s, i) => (i ? s : { ...s, pets: [palee, ...s.pets.filter((x) => x !== palee).slice(1)] }));
			window.__rpets.startLocal({ ...setup, seats }, { mode: 'quick' });
		}, SETUP);
		await sleep(400);
		const v0 = await t.page.evaluate(() => { const V = window.__rpets.view(); return { cur: V.cur, rev: V.rev }; });
		A(v0.cur === 'a' && v0.rev === R.RP_RULES_REV, 'a new match is on the rules of today: my turn, Palee (orange + purple) first on my Palette');
		const guide = await t.page.evaluate(() => [...document.querySelectorAll('.rp-guide .rp-mix .rp-dot:last-child')].map((d) => d.title));
		A(guide.join('|') === 'orange|green|purple|Olive: no Canvas spot|Slate: no Canvas spot|Russet: no Canvas spot', 'the color guide: two primaries make the one between; Olive, Slate and Russet have no spot', guide);
		A(await t.page.evaluate(() => /Olive, Slate and Russet/.test(document.querySelector('.rp-guide-note').textContent) && document.querySelectorAll('.rp-guide-opp > span').length === 6), 'and it shows the 6 clashes that wipe a Pet out (2 whites and 2 blacks too)');
		A(await t.page.evaluate(() => !document.querySelector('.rp-pet[data-uid="a0"] .rp-go')), 'Palee wears no ➜: Russet cannot go to the Canvas');
		await t.click('.rp-pet[data-uid="a0"]');
		const d = await t.page.evaluate(() => ({ here: document.querySelectorAll('.b-move-here').length, btns: document.querySelectorAll('.b-move').length, info: document.querySelector('.rp-info').textContent }));
		A(d.here === 0 && d.btns === 0 && /Russet/.test(d.info) && /No Canvas spot is that blend/.test(d.info), 'Palee picked: no spot says "Move here", no Move button, and its card says Russet has no spot', d);
		A(!t.errors.length, 'no page errors (rev 3)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- every throw takes its time (the game's maker, 2026-12-08: "slow down the animation of using a color
	// to be 4 seconds to give your opponent time to respond by playing newspaper"): the table is held, then the result shown
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		const set = await t.page.evaluate(() => {   // (a red card on my Furball; nobody holds a Newspaper)
			const { M, R } = window.__rpets, S = M.S, me = R.playerOf(S, 'a');
			for (const Q of S.players) for (const c of Q.hand.slice()) if (S.cards[c].c === 'N') { Q.hand.splice(Q.hand.indexOf(c), 1); Q.deck.unshift(c); }
			const k = me.deck.findIndex((c) => S.cards[c].c === 'R'); S.pets.a1.slots[0].push(me.deck.splice(k, 1)[0]);
			S.canvas.O = ['a0']; me.palette[0] = []; S.cur = 0; S.used = {};
			window.__rpThrowMs = 1500; window.__rpets.refresh();
			return { n: S.n };
		});
		await t.page.evaluate(() => window.__rpets.act({ t: 'throw', from: 'a1', slot: 0, to: 'a0', toSlot: 0 }));
		await sleep(250);
		const mid = await t.page.evaluate(() => { const S = window.__rpets.M.S; return { banner: !!document.querySelector('.rp-flight'), text: (document.querySelector('.rp-flight') || {}).textContent || '', landed: S.pets.a0.slots[0].length, shown: +(document.querySelector('.rp-sym[data-sym="a0:0"] .n') || { textContent: '0' }).textContent, pending: !!S.pending }; });
		A(mid.banner && /throws red at/.test(mid.text) && mid.landed === 1 && mid.shown === 0 && !mid.pending, 'I throw a red: it is announced, and the table is held as it was (nobody holds a Newspaper, the card has landed in the rules, the table does not show it yet)', mid);
		await t.page.evaluate(() => window.__rpets.act({ t: 'pass' }));
		await sleep(150);
		A((await t.page.evaluate(() => window.__rpets.M.S.n)) === set.n + 1 && (await t.V()).cur === 'a', 'while the throw is in the air nothing else can be done (my pass is not taken)');
		A(await waitFor(async () => !(await t.has('.rp-flight')) && (await t.page.evaluate(() => +(document.querySelector('.rp-sym[data-sym="a0:0"] .n') || { textContent: '0' }).textContent)) === 1, 4000), 'when its time is up the banner goes and the table shows the red on Sunset');
		await t.page.evaluate(() => { window.__rpThrowMs = 40; });
		A(!t.errors.length, 'no page errors (a throw in the air)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- the paint (ink.js; owner 2026-12-08: particle effects and paint animations): a paint splats, a throw
	// flies, a wipe-out bursts in the Pet's 2 swatches; drawing only; off for a painter who asks for less motion
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		const ink = () => t.page.evaluate(() => { const k = window.__rpets.ink; return { bursts: k.bursts, splats: k.splats, flights: k.flights, clashes: k.clashes, rains: k.rains, live: k.live(), on: k.on(), cv: !!document.querySelector('canvas.rp-ink'), pe: (document.querySelector('canvas.rp-ink') || { style: {} }).style.pointerEvents }; });
		const setHand = (cols) => t.page.evaluate((cols) => { const { M, R } = window.__rpets, S = M.S, me = R.playerOf(S, 'a'); for (const Q of S.players) for (const c of Q.hand.slice()) { Q.hand.splice(Q.hand.indexOf(c), 1); Q.deck.unshift(c); } for (const col of cols) { const k = me.deck.findIndex((c) => S.cards[c].c === col); me.hand.push(me.deck.splice(k, 1)[0]); } S.cur = 0; S.used = {}; window.__rpets.refresh(); return me.hand.slice(); }, cols);
		const i0 = await ink();
		A(i0.on && i0.splats === 0 && i0.flights === 0, 'the paint is on, and nothing has been drawn yet', i0);
		const [blue] = await setHand(['P']);   // (a purple: on Sunset's red, purple + yellow is a clash)
		await t.page.evaluate((c) => window.__rpets.act({ t: 'paint', pet: 'a1', slot: 0, card: c }), blue);
		await sleep(150);
		const i1 = await ink();
		A(i1.splats === 1 && i1.live > 5 && i1.cv && i1.pe === 'none', 'I paint Furball: a blot and its drops (on a canvas over the page that takes no clicks)', i1);
		await t.page.evaluate(() => { window.__rpThrowMs = 600; const { M, R } = window.__rpets, S = M.S; S.canvas.O = ['a0']; R.playerOf(S, 'a').palette[0] = []; S.used = {}; window.__rpets.refresh(); });
		await t.page.evaluate(() => window.__rpets.act({ t: 'throw', from: 'a1', slot: 0, to: 'a0', toSlot: 0 }));
		await sleep(200);
		const i2 = await ink();
		A(i2.flights === 1 && i2.splats === 1 && await t.has('.rp-flight'), 'I throw the purple at Sunset: the paint is in the air while the table is held (no splat yet)', i2);
		A(await waitFor(async () => (await ink()).clashes === 1, 4000), 'it lands on her red: purple + yellow is a clash, Sunset is wiped out and her 2 swatches burst apart');
		const sunset = await t.page.evaluate(() => window.__rpets.R.whereIs(window.__rpets.M.S, 'a0').zone);
		A(sunset === 'wiped' && await waitFor(async () => (await ink()).live === 0, 6000), 'and the paint soaks away by itself (nothing left drawing)', sunset);
		await t.page.evaluate(() => { window.__rpThrowMs = 1; window.__rpets.inkSet(false); });
		const [red] = await setHand(['R']);
		const i3 = await ink();
		await t.page.evaluate((c) => window.__rpets.act({ t: 'paint', pet: 'a2', slot: 0, card: c }), red);
		await sleep(150);
		const i4 = await ink();
		A(!i4.on && i4.splats === i3.splats && i4.live === 0 && (await t.page.evaluate(() => window.__rpets.M.S.used.paint)) === true, 'with the paint switched off the same action plays and nothing is drawn (the rules never wait on it)', i4);
		await t.page.evaluate(() => window.__rpets.inkSet(null));
		await t.page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		A((await ink()).on === false, 'a painter whose device asks for less motion gets no paint effects');
		A(!t.errors.length, 'no page errors (the paint)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- 2 cards of one color in hand: either can be painted (the game's maker, 2026-12-08: he picked a card
	// and was told it could not be painted, before he had painted. legal() names a paint once for each color.)
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		const reds = await t.page.evaluate(() => {
			const S = window.__rpets.M.S, P = S.players[0];
			for (const c of P.hand.slice()) { P.hand.splice(P.hand.indexOf(c), 1); P.deck.unshift(c); }
			for (let i = 0; i < 2; i++) { const k = P.deck.findIndex((c) => S.cards[c].c === 'R'); P.hand.push(P.deck.splice(k, 1)[0]); }
			window.__rpets.refresh();
			return P.hand.slice();
		});
		for (const [i, id] of reds.entries()) {
			await t.click(`.rp-card[data-card="${id}"]`);
			const d = await t.page.evaluate(() => ({ hint: document.querySelector('.rp-hint').textContent, rings: document.querySelectorAll('.rp-sym.is-target').length }));
			A(/pick a swatch/.test(d.hint) && !/cannot be painted/.test(d.hint) && d.rings > 0, `2 reds in hand, the ${i ? 'second' : 'first'} picked: its symbols are ringed and the hint says to pick one`, d);
			if (!i) await t.click(`.rp-card[data-card="${id}"]`);   // (put it down again)
		}
		await t.click('.rp-sym[data-sym="a0:0"]');
		const after = await t.page.evaluate((id) => { const S = window.__rpets.M.S; return { used: !!S.used.paint, on: S.pets.a0.slots[0].includes(id), hand: S.players[0].hand.length }; }, reds[1]);
		A(after.used && after.on && after.hand === 1, 'and the second red is the card that is painted (the first stays in hand)', after);
		A(!t.errors.length, 'no page errors (2 of a color)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- the table's help: what a paint would make, where a Pet can go, whose Pet is on the Canvas, the color guide
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		// (the maker's pictures: owner with the game's maker, 2026-12-08)
		await sleep(600);
		const pics = await t.page.evaluate(() => { const im = [...document.querySelectorAll('.rp-pet .rp-art img.rp-pet-img')]; const cards = [...document.querySelectorAll('.rp-me .rp-card, .rp-hand .rp-card')].filter((c) => c.dataset.card); const pet = document.querySelector('.rp-pet').getBoundingClientRect(), cd = cards[0] && cards[0].getBoundingClientRect(); return { n: im.length, loaded: im.filter((i) => i.complete && i.naturalWidth > 100).length, svg: document.querySelectorAll('.rp-pet .rp-art svg').length, cards: cards.length, bg: cards.filter((c) => /art\/colors\/[A-Z]\.webp/.test(c.style.backgroundImage)).length, ratio: cd ? (cd.width * cd.height) / (pet.width * pet.height) : 0 }; });
		A(pics.n >= 6 && pics.loaded === pics.n && pics.svg === 0, 'every Pet on the table shows the drawing from its card (loaded), none is drawn in code', pics);
		const shapes = await t.page.evaluate(() => { const V = window.__rpets.view(), NAME = { R: 'diamond', O: 'arrowhead', Y: 'circle', G: 'clover', B: 'moon', P: 'drop', W: 'bell', K: 'fan' }; const syms = [...document.querySelectorAll('.rp-sym[data-sym]')]; const bad = syms.filter((s) => { const [u, k] = s.dataset.sym.split(':'), sh = s.querySelector('.rp-shape'); return !sh || sh.dataset.shape !== NAME[V.pets[u].colors[+k]] || sh.getBoundingClientRect().width < 8 || sh.dataset.kind !== 'full' || !/icon_full_[A-Z]\.webp/.test(sh.getAttribute('src')) || !(sh.complete && sh.naturalWidth > 0); }); return { n: syms.length, bad: bad.length, spots: [...document.querySelectorAll('.rp-cspot-empty .rp-shape')].length, empty: document.querySelectorAll('.rp-cspot-empty').length }; });
		A(shapes.n >= 12 && shapes.bad === 0 && shapes.empty > 0 && shapes.spots === shapes.empty, 'every swatch on the table is the maker\'s Full icon of it, loaded, in its own shape (a blue is a moon, a red a diamond ...), and each empty Canvas spot shows its', shapes);
		// (the maker's mats are the table: the Canvas is his Canvas mat, each spot on its card slot; his Palette mat lies under my 3 spots)
		const mat = await t.page.evaluate(async () => {
			const cv = document.querySelector('.rp-canvas'), r = cv.getBoundingClientRect(), at = (c) => { const s = document.querySelector(`.rp-cspot[data-spot="${c}"]`), b = s.getBoundingClientRect(); return [Math.round(((b.left + b.width / 2) - r.left) / r.width * 100), Math.round(((b.top + b.height / 2) - r.top) / r.height * 100), getComputedStyle(s).getPropertyValue('--turn').trim()]; };
			const url = (el) => (/url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage) || [])[1];
			const ok = async (u) => u && await new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 300); i.onerror = () => res(false); i.src = u; });
			const pal = document.querySelector('.rp-me .rp-palette'), pr = pal.getBoundingClientRect(), boxes = [...pal.querySelectorAll('.rp-spotbox')].map((b) => { const q = b.getBoundingClientRect(); return Math.round(((q.left + q.width / 2) - pr.left) / pr.width * 100); });
			return { ratio: +(r.width / r.height).toFixed(2), canvas: /canvas_mat\.webp/.test(url(cv) || '') && await ok(url(cv)), R: at('R'), O: at('O'), B: at('B'), G: at('G'), palette: /^data:image\/svg\+xml,/.test(url(pal) || '') && !/palette_mat\.webp/.test(getComputedStyle(pal).backgroundImage) && await ok(url(pal)), boxes, slots: (() => { const q = [...pal.querySelectorAll('.rp-spotbox')].map((b) => b.getBoundingClientRect()); return q.map((b) => [(b.left - pr.left) / pr.width, (b.top - pr.top) / pr.height, b.width / pr.width].map((v) => +v.toFixed(3))); })(), palRatio: +(pr.width / pr.height).toFixed(2) };
		});
		A(mat.canvas && Math.abs(mat.ratio - 1464 / 1178) < 0.03 && Math.abs(mat.R[0] - 50) <= 1 && Math.abs(mat.R[1] - 20) <= 1 && Math.abs(mat.G[1] - 80) <= 1 && Math.abs(mat.O[0] - 81) <= 1 && Math.abs(mat.B[0] - 19) <= 1 && mat.R[2] === '0deg' && mat.O[2] === '60deg' && mat.B[2] === '60deg', 'the Canvas is the Canvas mat of the maker (loaded), as wide as it is: red at the top, green at the foot, the side spots lying 60 degrees over on their card slots', mat);
		// (owner, 2026-12-14: until the maker draws a Palette mat for the table's shape, the table shows one drawn in code for it,
		// rainbowpets/js/palettemat.js; a cut of his whole play mat was here before, its palette running off both sides)
		A(mat.palette && Math.abs(mat.boxes[0] - 18) <= 2 && Math.abs(mat.boxes[1] - 50) <= 2 && Math.abs(mat.boxes[2] - 82) <= 2, 'the Palette mat drawn in code lies under my Palette (it loads as a picture; it is not the cut of the maker\'s file), my 3 spots across it', mat.boxes);
		{
			const { matSlots, MAT } = await import('../../rainbowpets/js/palettemat.js');
			const want = matSlots().map((q) => [q.x / MAT.W, q.y / MAT.H, q.w / MAT.W]);
			const off = mat.slots.map((g, i) => g.map((v, k) => Math.abs(v - want[i][k])));
			A(mat.slots.length === 3 && off.every((o) => o[0] <= 0.012 && o[1] <= 0.02 && o[2] <= 0.012) && Math.abs(mat.palRatio - MAT.W / MAT.H) < 0.03, 'each of my 3 spots sits on its dashed card slot of that mat (the same place and width, to about 1%), and the mat keeps its shape', { slots: mat.slots, want: want.map((w) => w.map((v) => +v.toFixed(3))), ratio: mat.palRatio });
		}
		A(pics.cards > 0 && pics.bg === pics.cards, 'the cards in my hand are the Color Cards of the maker', pics);
		A(await t.page.evaluate(() => /Blend guide/.test(document.querySelector('.rp-info').textContent) && document.querySelectorAll('.rp-guide .rp-mix').length === 6 && /Clashes/.test(document.querySelector('.rp-info').textContent)), 'nothing picked: the side panel is the color guide (6 mixes, the opposites)');
		A(await t.page.evaluate(() => !!document.querySelector('.rp-pet[data-uid="a0"] .rp-go')), 'Sunset (orange) can move now: it wears a ➜');
		// (owner, 2026-12-09: "Canvas should go between the palettes". On a laptop window it was at the left, at full height.)
		const lay = await t.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), rv = b('.rp-rivals .rp-palette'), c = b('.rp-canvas'), me = b('.rp-me .rp-palette'), s = b('.rp-info'), mid = (r) => r.left + r.width / 2; return { order: rv.bottom <= c.top + 1 && c.bottom <= me.top + 1, line: Math.abs(mid(rv) - mid(c)) < c.width / 2 && Math.abs(mid(me) - mid(c)) < c.width / 2, onScreen: rv.top >= 0 && me.bottom <= innerHeight + 1, canvasW: Math.round(c.width), sideRight: s.left >= c.right, scroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(lay.order && lay.line && lay.onScreen && lay.canvasW >= 230 && lay.sideRight && !lay.scroll, 'a 1280 x 760 window: the Canvas is between the Palette of my Rival (above it) and mine (below it), in one line, all on screen; the guide is at the side', lay);
		await t.click('.rp-pet[data-uid="a0"]');
		A(await t.page.evaluate(() => document.querySelector('.rp-cspot[data-spot="O"]').classList.contains('is-dest') && !!document.querySelector('.rp-cspot[data-spot="O"] .b-move-here') && !document.querySelector('.rp-cspot[data-spot="R"] .b-move-here')), 'Sunset picked: the orange spot glows with "Move here" (no other spot does)');
		// ITS OWN LOOK (owner, 2026-12-10): a paint studio. Paper, card stock and ink; a rounded font; the pixel font only on the logo.
		{
			const look = await t.page.evaluate(async () => {
				await document.fonts.ready;
				const cs = (q) => getComputedStyle(document.querySelector(q)), rgb = (s) => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
				const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
				const ratio = (a, b) => { const x = lum(rgb(a)), y = lum(rgb(b)); return +((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)).toFixed(1); };
				const paper = cs('body').backgroundColor, card = cs('.rp-info').backgroundColor;
				const blots = [...document.querySelectorAll('.rp-studio i')], maskOf = (e) => (/url\("?([^")]+)"?\)/.exec(getComputedStyle(e).maskImage || getComputedStyle(e).webkitMaskImage || '') || [])[1];
				const loaded = await Promise.all(blots.map((e) => fetch(maskOf(e)).then((r) => r.ok && r.text()).then((x) => !!x && x.includes('<path')).catch(() => false)));
				return { font: cs('body').fontFamily, fredoka: document.fonts.check('600 20px Fredoka'), logo: cs('.rp-title').fontFamily, hintFont: cs('.rp-hint').fontFamily,
					paperLum: +lum(rgb(paper)).toFixed(2), body: ratio(cs('body').color, paper), info: ratio(cs('.rp-info').color, card), hint: ratio(cs('.rp-hint').color, paper), muted: ratio(cs('.rp-info .muted').color, card), head: ratio(cs('.rp-board-head').color, paper),
					bodyImg: cs('body').backgroundImage, blots: blots.length, loaded: loaded.filter(Boolean).length, blotColors: blots.map((e) => getComputedStyle(e).backgroundColor).join('|'), mood: document.body.dataset.mood,
					cword: !!document.querySelector('.rp-info .rp-cword i') && ratio(cs('.rp-info .rp-cword').color, card), btnBorder: parseFloat(cs('.b-pass').borderTopWidth), panelBorder: parseFloat(cs('.rp-info').borderTopWidth) };
			});
			A(/Fredoka/.test(look.font) && look.fredoka && /m6x11/.test(look.logo) && /Fredoka/.test(look.hintFont), 'the text is in the rounded font (loaded); only the logo keeps the pixel font', look);
			A(look.paperLum > 0.7 && look.bodyImg === 'none' && look.body >= 7 && look.info >= 7 && look.hint >= 7 && look.head >= 7 && look.muted >= 4.5, 'the table is paper and the panels card stock: ink on them reads (contrast 7 or more; the quiet text 4.5 or more)', look);
			A(look.blots === 6 && look.loaded === 6 && look.mood === 'me', 'paint has got on the table: 6 splats, their shapes loaded; on my turn the studio is in my colors', look);
			A(look.cword >= 7 && look.btnBorder >= 3 && look.panelBorder >= 3, 'a color named in a sentence is a dot of the paint and the word in ink; buttons and panels have an ink line round them', look);
			const mine = look.blotColors;
			const theirs = await t.page.evaluate(async () => { const g = window.__rpets, S = g.M.S, was = S.cur; S.cur = 1; g.refresh(); const look = () => ({ mood: document.body.dataset.mood, colors: [...document.querySelectorAll('.rp-studio i')].map((e) => getComputedStyle(e).backgroundColor).join('|') }); const from = look().colors; let out; for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 100)); out = look(); if (out.mood === 'rival' && out.colors !== from) break; } S.cur = was; g.refresh(); return out; });
			A(theirs.mood === 'rival' && theirs.colors !== mine, 'on a Rival\'s turn the paint on the table changes color', theirs);
			await t.click('.rp-pet[data-uid="a0"]');
			if (!(await t.page.evaluate(() => !!document.querySelector('.b-move-here')))) await t.click('.rp-pet[data-uid="a0"]');
		}
		await t.click('.b-move-here');
		const v = await t.V();
		A(v.used.move && v.canvas.O.join() === 'a0', '"Move here" moves it');
		A(await t.page.evaluate(() => { const o = document.querySelector('.rp-cspot[data-spot="O"] .rp-owner'); return !!o && o.textContent === 'You'; }), 'on the Canvas its tag says whose it is: "You"');
		// (regression: a Pet on a Canvas spot was sized in %, so its color symbols squashed flat and its name shrank to nothing)
		const cvPet = await t.page.evaluate(() => { const p = document.querySelector('.rp-cspot[data-spot="O"] .rp-pet'), s = p.querySelector('.rp-sym').getBoundingClientRect(), n = p.querySelector('.rp-name'); return { symW: Math.round(s.width), symH: Math.round(s.height), name: parseFloat(getComputedStyle(n).fontSize), w: Math.round(p.getBoundingClientRect().width) }; });
		A(cvPet.symW >= 18 && Math.abs(cvPet.symW - cvPet.symH) <= 1 && cvPet.name >= 11 && cvPet.w >= 60, 'a Pet on the Canvas is drawn whole: round color symbols, a readable name', cvPet);
		// a blue card picked: what Furball (green + blue) and Poppy (red + blue) would become, symbol by symbol
		const blue = await t.page.evaluate(() => {
			const S = window.__rpets.M.S, P = S.players[0];
			for (const c of P.hand.slice()) { P.hand.splice(P.hand.indexOf(c), 1); P.deck.unshift(c); }
			for (const col of ['B', 'R']) { const k = P.deck.findIndex((c) => S.cards[c].c === col); P.hand.push(P.deck.splice(k, 1)[0]); }
			window.__rpets.refresh(); return P.hand[0];
		});
		await t.click(`.rp-card[data-card="${blue}"]`);
		const prev = await t.page.evaluate(() => Object.fromEntries(['a1', 'a2'].map((u) => [u, [...document.querySelectorAll(`.rp-pet[data-uid="${u}"] .rp-prev-p`)].map((p) => p.className.replace('rp-prev-p', '').trim() + ':' + p.textContent)])));
		A(prev.a2 && /good:✓blue$/.test(prev.a2[0]) && /good:✓purple$/.test(prev.a2[1]), 'blue over Poppy\'s red: blue; over her blue: still purple (Canvas colors, ticked)', prev);
		A(prev.a1 && /good:✓blue$/.test(prev.a1[0]) && /^:·no spot$/.test(prev.a1[1]), 'blue over Furball\'s green: blue; over its blue: green + blue, no Canvas spot', prev);
		const red = await t.page.evaluate(() => window.__rpets.view().players[0].hand.find((c) => c.c === 'R').id);
		await t.click(`.rp-card[data-card="${red}"]`);
		const wipe = await t.page.evaluate(() => [...document.querySelectorAll('.rp-pet[data-uid="a1"] .rp-prev-p')].map((p) => p.classList.contains('wipe')));
		A(wipe[1] === true, 'red over Furball\'s blue (green + red, opposites): the preview warns 💥', wipe);
		A(!t.errors.length, 'no page errors (table help)', t.errors.slice(0, 3));
		await t.ctx.close();
	}

	// ---------------- Tag-Team (2v2) against the computer: the screens, a partner's Pets played as mine, 1 move a team, the team's win
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready();
		await t.click('.b-quick');
		const tagB = await t.page.evaluate(() => { const b = [...document.querySelectorAll('.rp-chooser .btn')].find((x) => /Tag-Team 2v2/.test(x.textContent)); if (b) b.classList.add('t-tag'); return !!b; });
		A(tagB, 'Quick Match offers Tag-Team 2v2');
		await t.click('.t-tag'); await t.click('.b-random'); await t.click('.b-start');
		A(await waitFor(() => t.has('.rp-canvas'), 4000) && await t.page.evaluate(() => { const V = window.__rpets.view(); return V.players.length === 4 && JSON.stringify(V.teams) === '[["a","b"],["c","d"]]' && V.players.slice(1).every((p) => p.cpu); }), 'Tag-Team: 4 painters, you and a computer partner against 2');
		A(await t.page.evaluate(() => /Tag-Team · .*You &/.test(document.querySelector('.rp-teams').textContent) && document.querySelectorAll('.rp-board.is-partner').length === 1 && /your partner/.test(document.querySelector('.rp-board.is-partner').textContent) && document.querySelector('.rp-rivals .rp-board').classList.contains('is-partner')), 'the team line on top, and the partner\'s board first, marked "your partner"');
		// a set match where I go first
		const TSET = (seed) => ({ seed, tagTeam: true, seats: [{ name: 'You', pets: ['p10', 'p3', 'p5', 'p4'] }, { name: 'Wren', pets: ['p2', 'p6', 'p11'], cpu: 'normal' }, { name: 'Pip', pets: ['p13', 'p14', 'p15'], cpu: 'easy' }, { name: 'Ivy', pets: ['p16', 'p17', 'p18'], cpu: 'easy' }] });
		let TSEED = null;
		for (let i = 0; i < 200 && !TSEED; i++) { const S = R.newMatch(TSET('tt' + i)); if (S.cur === 0 && S.players[0].hand.some((c) => S.cards[c].c !== 'N' && c)) TSEED = 'tt' + i; }
		await t.page.evaluate((setup) => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLocal(setup, { mode: 'quick' }); }, TSET(TSEED));
		await sleep(400);
		let v = await t.V();
		A(v.cur === 'a', 'my team\'s turn first, mine to start: ' + TSEED);
		const card = v.hand.find((c) => c.c !== 'N');
		await t.click(`.rp-card[data-card="${card.id}"]`);
		const tg = await t.page.evaluate(() => [...document.querySelectorAll('.rp-sym.is-target')].map((s) => s.dataset.sym));
		A(tg.some((x) => x.startsWith('b')) && !tg.some((x) => /^[cd]/.test(x)), 'a card picked: my partner\'s Pets are ringed to paint too (a Rival\'s are not)', tg);
		await t.click(`.rp-sym[data-sym="${tg.find((x) => x.startsWith('b'))}"]`);
		v = await t.V();
		A(v.used.paint && Object.entries(v.pets).some(([u, p]) => u.startsWith('b') && p.stacks.some((n) => n === 1)), 'I paint my partner\'s Pet');
		await t.click('.rp-pet[data-uid="a0"]'); await t.click('.b-move');
		A((await t.V()).canvas.O.join() === 'a0', 'and move my Sunset to the Canvas');
		const nPass = (await t.V()).n;
		await t.key('KeyC', 200);
		A(await waitFor(() => t.page.evaluate(() => window.__rpets.view().cur !== 'a'), 3000), 'I pass: my partner plays');
		A(await waitFor(() => t.page.evaluate(() => window.__rpets.view().cur === 'c' || window.__rpets.view().over), 15000), 'my partner\'s turn ends, then the Rivals play');
		A(await t.page.evaluate((n0) => !window.__rpets.view().log.some((e) => e.n > n0 && e.t === 'move' && e.seat === 'b'), nPass), 'my partner did not move a Pet: our team had moved its 1');
		A(await myTurnAgain(t, nPass), 'round again to me');
		// the team's win: 2 of our Pets already on the Canvas (1 mine, 1 my partner's), my Move makes 3
		const ok = await t.page.evaluate(() => {
			const S = window.__rpets.M.S, R_ = window.__rpets.R;
			const lift = (u) => { for (const P of S.players) { for (const st of P.palette) { const k = st.indexOf(u); if (k >= 0) st.splice(k, 1); } for (const l of [P.extra, P.wiped]) { const k = l.indexOf(u); if (k >= 0) l.splice(k, 1); } } for (const c of R_.WHEEL) { const k = S.canvas[c].indexOf(u); if (k >= 0) S.canvas[c].splice(k, 1); } S.pets[u].slots = [[], []]; };
			const onC = R_.sideOnCanvas(S, 'a');
			for (const u of onC) { lift(u); R_.playerOf(S, S.pets[u].owner).extra.push(u); }   // (a clean board: none of ours on the Canvas)
			lift('b2'); S.canvas.G.push('b2'); lift('a2'); S.canvas.P.push('a2'); lift('a0'); S.players[0].palette[0].push('a0');   // (Narbubble green, Poppy purple; Sunset, unpainted, on top of my first spot)
			S.used = {}; S.tmove = false;
			window.__rpets.refresh();
			return R_.sideOnCanvas(S, 'a').length === 2 && R_.trueColor(S, 'a0').c === 'O' && R_.inPlay(S, 'a0') && R_.whereIs(S, 'a0').zone === 'palette';
		});
		A(ok, 'set up: our team has 2 on the Canvas, my Sunset is orange on my Palette');
		const w0 = await t.page.evaluate(() => window.__rpets.wallet());
		await t.click('.rp-pet[data-uid="a0"]'); await t.click('.b-move');
		A(await waitFor(() => t.has('.b-watch'), 5000), 'the third Pet moves: the end screen');
		const end = await t.page.evaluate(() => document.querySelector('.rp-modal h3').textContent);
		const w1 = await t.page.evaluate(() => window.__rpets.wallet());
		A(/^You and Wren win!$/.test(end), 'it says the team won: "You and Wren win!"', end);
		const worth = await t.page.evaluate(() => { const e = document.querySelector('.rp-end-stars'); return e ? { text: e.textContent, guest: e.classList.contains('is-guest') } : null; });
		A(w1 === w0 && worth && worth.guest && worth.text === `Sign in (the top bar) to earn stars: this win was worth ${QUICK_WIN.easy * 2} ★`, `a guest earns no stars (they are earned on the account), and is told what the win was worth: the 2 Rivals beaten (easy + easy = ${QUICK_WIN.easy * 2}); a partner adds nothing`, [w1 - w0, worth]);
		const rp = await t.page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_rpets_replays_v1') || '[]')[0]);
		const back = SVm.unpackReplay(rp && rp.p);
		A(back && back.setup.tagTeam === true && back.setup.seats.length === 4, 'its replay is kept as a Tag-Team match');
		A(!t.errors.length, 'no page errors (Tag-Team)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- Pet Powers (the full game): the option, a power's question answered with the mouse and the keyboard, its card
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready();
		await t.click('.b-quick');
		A(await t.has('.b-opt-powers') && /Pet Powers/.test(await t.page.evaluate(() => document.querySelector('.b-opt-powers').textContent)), 'Quick Match offers the Pet Powers option');
		A((await t.page.evaluate(() => document.querySelectorAll('.rp-pick .rp-bolt').length)) === N, `the picker marks all ${N} Pets: every one plays its printed powers`);
		const PSET = (seed) => ({ seed, opts: { powers: true }, seats: [{ name: 'You', pets: ['p1', 'p3', 'p5', 'p4'] }, { name: 'Pip', pets: ['p12', 'p6', 'p13'], cpu: 'easy' }] });
		let PSEED = null;
		for (let i = 0; i < 200 && !PSEED; i++) if (R.newMatch(PSET('pp' + i)).cur === 0) PSEED = 'pp' + i;
		await t.page.evaluate((setup) => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLocal(setup, { mode: 'quick' }); }, PSET(PSEED));
		await sleep(300);
		const red = await t.page.evaluate(() => {   // (2 of my Pets wiped out, a white card in my hand: Beeza's Healing Sting is Sky, white + blue, on her card)
			const S = window.__rpets.M.S, P = S.players[0];
			for (const u of ['a1', 'a2']) { for (const st of P.palette) { const k = st.indexOf(u); if (k >= 0) st.splice(k, 1); } P.wiped.push(u); }
			for (const c of P.hand.slice()) { P.hand.splice(P.hand.indexOf(c), 1); P.deck.unshift(c); }
			const k = P.deck.findIndex((c) => S.cards[c].c === 'W'); P.hand.push(P.deck.splice(k, 1)[0]);
			window.__rpets.refresh();
			return P.hand[0];
		});
		await t.click(`.rp-card[data-card="${red}"]`);
		{   // SEE IT BEFORE YOU DO IT (polish step 6): the white card over Beeza's red would make Sky, her Healing Sting's banner
			const at = await t.page.evaluate(() => { const r = document.querySelector('.rp-sym[data-sym="a0:0"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
			await t.page.mouse.move(at.x - 60, at.y - 60); await t.page.mouse.move(at.x, at.y, { steps: 4 }); await sleep(150);
			const tip = await t.page.evaluate(() => { const b = document.querySelector('.rp-outcome'); return b ? { text: b.textContent, blend: b.dataset.blend } : null; });
			A(tip && tip.blend === 'Sky' && /Turns on Healing Sting/.test(tip.text), 'the pointer over Beeza\'s red with the white card picked: it would be Sky, and that turns on Healing Sting', tip);
		}
		await t.click('.rp-sym[data-sym="a0:0"]');
		A(await waitFor(() => t.has('.rp-choice-bg'), 3000) && (await t.page.evaluate(() => document.querySelectorAll('.rp-choice-bg .b-choose').length)) === 3 && /None/.test(await t.page.evaluate(() => document.querySelector('.rp-choice-bg').textContent)) && /Healing Sting/.test(await t.page.evaluate(() => document.querySelector('.rp-choice-bg').textContent)), 'Beeza painted Sky (white over her red): Healing Sting asks which of my 2 wiped-out Pets to heal, or none (rev 7: any painter may be healed, so it is asked)');
		// A POWER IS SHOWN (polish step 5): the Pet's card, big, with the power's name and what it says; it takes no clicks
		const show = await t.page.evaluate(() => { const s = document.querySelector('.rp-showcase'); if (!s) return null; const im = s.querySelector('.rp-show-card'), cs = getComputedStyle(s); return { uid: s.dataset.uid, text: s.textContent, img: !!im && /pets\/p1\.webp/.test(im.src), w: im ? im.offsetWidth : 0, pe: cs.pointerEvents, z: +cs.zIndex, role: s.getAttribute('role'), toast: !!document.querySelector('.rp-toast:not([hidden])') }; });
		A(show && show.uid === 'a0' && /Healing Sting/.test(show.text) && /Beeza/.test(show.text) && show.img && show.w >= 150 && show.pe === 'none' && show.z < 50 && show.role === 'status', 'the power is shown: Beeza\'s card comes up big with "Healing Sting" and what it says; it takes no clicks and lies under the question', show);
		A(await waitFor(() => t.page.evaluate(() => !document.querySelector('.rp-showcase')), 5000), 'and it goes by itself');
		await t.key('KeyX', 200);
		A(await t.has('.rp-choice-bg'), 'X does not dismiss the question');
		A(await t.walkTo((f) => /b-choose-1/.test(f.cls)), 'the keyboard ring reaches the second answer');
		await t.key('KeyZ', 400);
		const v = await t.page.evaluate(() => { const V = window.__rpets.view(); return { extra: V.players[0].extra, wiped: V.players[0].wiped, choice: V.choice }; });
		A(!v.choice && v.extra.length === 2 && v.wiped.length === 1 && !(await t.has('.rp-choice-bg')), 'Z answers: that Pet is healed (to my Extra Pets)', v);
		await t.click('.rp-pet[data-uid="a0"]');
		const info = await t.page.evaluate(() => [...document.querySelectorAll('.rp-info .rp-power')].map((e) => e.textContent.replace(/\s+/g, ' ')));
		A(info.length === 2 && /Healing Sting.*Quick · Sky \(blue \+ white\) · ON/.test(info[0]) && /Health Care.*Constant · Buttermilk \(yellow \+ white\)/.test(info[1]) && !/assumed|ON/.test(info[1]) && !/assumed/.test(info[0]), 'Beeza\'s card shows her 2 powers as printed: the banner\'s blend and its 2 swatches, the type, on or off; nothing assumed', info);
		A(await t.page.evaluate(() => !!document.querySelector('.rp-pet[data-uid="a0"] .rp-bolt.on')), 'a Pet with a power on wears a lit ⚡');
		A(!t.errors.length, 'no page errors (Pet Powers)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- Tag-Team on a phone held upright: 4 boards, no sideways scroll
	{
		const t = await open({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await t.ready();
		await t.page.evaluate(() => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLocal({ seed: 'ttphone', tagTeam: true, seats: [{ name: 'You', pets: ['p10', 'p3', 'p5'] }, { name: 'Wren', pets: ['p2', 'p6', 'p11'], cpu: 'normal' }, { name: 'Pip', pets: ['p13', 'p14', 'p15'], cpu: 'easy' }, { name: 'Ivy', pets: ['p16', 'p17', 'p18'], cpu: 'easy' }] }, { mode: 'quick' }); });
		await sleep(600);
		A(!(await t.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) && (await t.page.evaluate(() => document.querySelectorAll('.rp-board').length)) === 4, 'portrait Tag-Team: 4 boards, no sideways scroll');
		// (regression, Dan 2026-11-29: the table, its own scroll box, was rebuilt on every move and jumped back to the top,
		// so on an upright phone the Canvas went out of view each time anyone did anything)
		const sc = await t.page.evaluate(async () => {
			const T = () => document.querySelector('.rp-table');
			T().scrollTop = document.querySelector('.rp-canvas-wrap').offsetTop - T().offsetTop;
			const before = T().scrollTop, el = T();
			window.__rpets.refresh ? window.__rpets.refresh() : document.querySelector('.rp-hand .rp-card').click();
			await new Promise((r) => setTimeout(r, 300));
			return { before, after: T().scrollTop, rebuilt: T() !== el };
		});
		A(sc.before > 100 && sc.rebuilt && Math.abs(sc.after - sc.before) <= 2, 'portrait: the table keeps its scroll when it is redrawn (the Canvas stays in view)', sc);
		await t.ctx.close();
	}

	// ---------------- TEAMS: the deckbuilder (owner, 2026-12-10: saved teams of 6 Pets)
	for (const [w, hh, phone] of [[1440, 900, false], [390, 844, true]]) {
		const USER = 'uiteam' + (phone ? 'm' : 'd');
		const t = await open(phone ? { width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: w, height: hh, deviceScaleFactor: 1 }, { user: USER });
		await t.ready(); await sleep(300);
		const tag = `${w} x ${hh}: `;
		// a painter with a Foil Narbubble and a Polychrome Palee from packs (every Pet is hers, Plain, as it is everyone's); no team yet
		ownOnAccount(USER, { 'p11:0': 1, 'p11:1': 1, 'p12:3': 1 });
		await t.page.evaluate(async () => { localStorage.removeItem('magepunk_rpets_v1'); await window.__rpets.syncCollection(true); window.__rpets.menu(); });
		await sleep(200);
		await t.click('.b-teams'); await sleep(400);
		const none = await t.page.evaluate(() => ({ none: (document.querySelector('.rp-team-none') || {}).textContent, cards: document.querySelectorAll('.rp-teamcard').length, btn: !document.querySelector('.b-team-new').disabled }));
		A(/No team saved yet/.test(none.none || '') && /6 Pets/.test(none.none) && none.cards === 0 && none.btn, tag + 'Teams: none saved yet; it says what a team is, and offers "New team"', none);
		await t.click('.b-team-new'); await sleep(400);
		const b0 = await t.page.evaluate(() => { const slots = [...document.querySelectorAll('.rp-build-slot')], pool = [...document.querySelectorAll('.rp-build-add')]; return { title: document.querySelector('.rp-screen h2').textContent, name: document.querySelector('.rp-build-name').value, slots: slots.length, empty: slots.filter((s) => s.classList.contains('is-empty')).length, where: slots.map((s) => s.querySelector('.rp-build-where').textContent).join(), pool: pool.length, locked: pool.filter((p) => p.classList.contains('is-missing')).map((p) => p.dataset.pet).sort().join(), say: document.querySelector('.rp-build-say').textContent, saved: window.__rpets.savedTeams(), perRow: slots.filter((s) => s.offsetTop === slots[0].offsetTop).length, hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(b0.title === 'Build a team' && b0.name === 'Team 1' && b0.slots === 6 && b0.empty === 6 && b0.where === 'Palette 1,Palette 2,Palette 3,Extra 1,Extra 2,Extra 3' && b0.pool === N && b0.locked === '' && /6 more to pick/.test(b0.say) && b0.saved.length === 1 && b0.saved[0].pets.length === 0, tag + 'New team opens the builder: 6 empty places (3 Palette, 3 Extra), all the Pets of the roster under them, none greyed (owner, 2026-12-13: no Pet is locked behind packs; 4 were greyed here before)', b0);
		A(b0.perRow === (phone ? 3 : 6) && !b0.hscroll, tag + (phone ? 'the 6 places are 2 rows of 3 on a phone' : 'the 6 places are one row on a desktop') + ', no sideways scroll', b0);
		// Pets are added in the order pressed
		const add = await t.page.evaluate(() => { const press = (id) => document.querySelector(`.rp-build-add[data-pet="${id}"]`).click(); const afterLocked = window.__rpets.savedTeams()[0].pets.length, toast = ''; for (const id of ['p10', 'p11', 'p12', 'p1', 'p3', 'p4']) press(id); const full = window.__rpets.savedTeams()[0].pets.join(); press('p5'); return { afterLocked, toast, full, after7: window.__rpets.savedTeams()[0].pets.join(), toast7: document.querySelector('.rp-toast').textContent, pool: [...document.querySelectorAll('.rp-build-add')].map((p) => p.dataset.pet).join(), say: document.querySelector('.rp-build-say').textContent, slots: [...document.querySelectorAll('.rp-build-slot')].map((s) => s.dataset.pet + ':' + s.querySelector('.rp-face').dataset.card.split(':')[1]).join() }; });
		A(add.afterLocked === 0 && add.full === 'p10,p11,p12,p1,p3,p4' && add.after7 === add.full && /team is full/.test(add.toast7), tag + '6 Pets are added, in the order pressed; a 7th is refused', add);
		A(add.slots === 'p10:0,p11:1,p12:3,p1:0,p3:0,p4:0' && !/p10|p11|p12/.test(add.pool) && /✓ Ready to play/.test(add.say) && /Sunset, Narbubble/.test(add.say) && /can go to the Canvas/.test(add.say), tag + 'each wears her best finish (Foil Narbubble, Polychrome Palee); they leave "Your Pets"; the team is ready, and says who can go to the Canvas as she is', add);
		// moving, the finish, taking out: each is kept at once
		const mv = await t.page.evaluate(() => { const g = window.__rpets, q = (s) => document.querySelector(s); q('.rp-build-slot[data-pet="p1"] .b-mv-l').click(); const a = g.savedTeams()[0].pets.join(); const firstL = q('.rp-build-slot[data-pet="p10"] .b-mv-l').disabled, lastR = q('.rp-build-slot[data-pet="p4"] .b-mv-r').disabled; const wearBtns = [...document.querySelectorAll('.b-wear')].map((b) => b.closest('.rp-build-slot').dataset.pet).join(); q('.rp-build-slot[data-pet="p11"] .b-wear').click(); const worn = g.wearOf('p11'), face = q('.rp-build-slot[data-pet="p11"] .rp-face').dataset.card, label = q('.rp-build-slot[data-pet="p11"] .b-wear').getAttribute('aria-label'); q('.rp-build-slot[data-pet="p11"] .b-wear').click(); const back = g.wearOf('p11'); q('.rp-build-slot[data-pet="p3"] .b-out').click(); return { a, firstL, lastR, wearBtns, worn, face, label, back, out: g.savedTeams()[0].pets.join(), say: q('.rp-build-say').textContent, inPool: !!q('.rp-build-add[data-pet="p3"]'), mvLabel: q('.rp-build-slot[data-pet="p1"] .b-mv-l').getAttribute('aria-label') }; });
		A(mv.a === 'p10,p11,p1,p12,p3,p4' && mv.firstL && mv.lastR && mv.mvLabel === 'Move Beeza toward the front', tag + '◀ moves Beeza from Extra 1 onto the Palette (the first cannot go further front, nor the last further back)', mv);
		A(mv.wearBtns === 'p11,p12' && mv.worn === 0 && mv.face === 'p11:0' && /Narbubble wears Plain/.test(mv.label) && mv.back === 1, tag + 'Narbubble and Palee have 2 finishes each (the Plain everyone has, and the one from a pack): Narbubble\'s button changes the one she wears (Foil, Plain, Foil again)', mv);
		A(mv.out === 'p10,p11,p1,p12,p4' && /1 more to pick/.test(mv.say) && mv.inPool, tag + '✕ takes Furball out: she is back among my Pets, and the team says "1 more to pick"', mv);
		await t.page.evaluate(() => document.querySelector('.rp-build-add[data-pet="p3"]').click());
		// its name
		await t.page.evaluate(() => { const i = document.querySelector('.rp-build-name'); i.focus(); i.value = '  <b>Sky</b>  high!  '; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); });
		const nm = await t.page.evaluate(() => ({ saved: window.__rpets.savedTeams()[0].name, shown: document.querySelector('.rp-build-name').value }));
		A(nm.saved === 'bSky/b high!' && nm.shown === nm.saved, tag + 'its name is kept as plain words (markup is taken out of it)', nm);
		await t.page.evaluate(() => { const i = document.querySelector('.rp-build-name'); i.value = 'Sky high'; i.dispatchEvent(new Event('input', { bubbles: true })); });
		if (!phone) {   // typing in the name is typing: Z and X are letters there, not the game's keys
			await t.page.focus('.rp-build-name'); await t.page.keyboard.type('zx'); await sleep(100);
			A(await t.page.evaluate(() => document.querySelector('.rp-build-name').value === 'Sky highzx' && !!document.querySelector('.rp-buildscreen')), 'typing Z and X in the name writes letters (it does not press or leave anything)');
			await t.page.evaluate(() => { const i = document.querySelector('.rp-build-name'); i.value = 'Sky high'; i.dispatchEvent(new Event('input', { bubbles: true })); i.blur(); });
		}
		await t.click('.b-build-done'); await sleep(300);
		const list = await t.page.evaluate(() => { const c = [...document.querySelectorAll('.rp-teamcard')]; return { n: c.length, head: c[0].querySelector('.rp-teamcard-head').textContent, faces: [...c[0].querySelectorAll('.rp-face')].map((f) => f.dataset.card).join(), pal: c[0].querySelectorAll('.rp-teamslot.pal').length, hscroll: document.documentElement.scrollWidth > innerWidth + 1 }; });
		A(list.n === 1 && /Sky high/.test(list.head) && /✓ ready/.test(list.head) && list.faces === 'p10:0,p11:1,p1:0,p12:3,p4:0,p3:0' && list.pal === 3 && !list.hscroll, tag + 'Done: the team is in the list as its 6 cards in their finishes, the 3 of the Palette marked, "ready"', list);
		// a second team that is not whole: 3 Pets (Crinkle among them, who came only from packs before 2026-12-13)
		await t.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('magepunk_rpets_v1')); s.teams.push({ name: 'Odd ones', pets: ['p3', 'p26', 'p5'] }); localStorage.setItem('magepunk_rpets_v1', JSON.stringify(s)); window.__rpets.teams(); });
		await sleep(300);
		A(await t.page.evaluate(() => { const c = document.querySelector('.rp-teamcard[data-team="1"]'); return c.classList.contains('is-short') && /3 more to pick/.test(c.textContent) && !/not yours yet/.test(c.textContent) && c.querySelectorAll('.rp-teamslot.is-missing').length === 0 && c.querySelectorAll('.rp-teamslot-empty').length === 3; }), tag + 'a team of 3 says "3 more to pick" with its empty places shown; Crinkle in it is mine like every Pet (no card is grey)');
		// in a match: the picker loads a saved team in one press
		await t.click('.b-back'); await sleep(200); await t.click('.b-quick'); await sleep(400);
		const pk = await t.page.evaluate(() => { const row = document.querySelector('.rp-teamrow'), b0 = document.querySelector('.b-team-0'), b1 = document.querySelector('.b-team-1'); b0.click(); const picked = [...document.querySelectorAll('.rp-picker .rp-pet.is-sel')].map((x) => [x.dataset.pet, +x.querySelector('.rp-order').textContent]).sort((a, b) => a[1] - b[1]).map((x) => x[0]).join(); const start = !document.querySelector('.b-start').disabled; document.querySelector('.b-team-1').click(); const odd = [...document.querySelectorAll('.rp-picker .rp-pet.is-sel')].map((x) => x.dataset.pet).sort().join(); return { row: row && row.textContent, short: b1.classList.contains('is-short'), picked, start, odd, toast: document.querySelector('.rp-toast').textContent, start2: document.querySelector('.b-start').disabled }; });
		A(/Your teams:/.test(pk.row || '') && /Sky high/.test(pk.row) && pk.picked === 'p10,p11,p1,p12,p4,p3' && pk.start, tag + 'starting a match: "Sky high" puts its 6 Pets in, in its order, and Start is ready', pk);
		A(pk.short && pk.odd === 'p26,p3,p5' && /3 more to pick/.test(pk.toast) && pk.start2, tag + 'the team of 3 puts its 3 Pets in (Crinkle too), and says what it lacks (Start waits)', pk);
		// "Save as a team" keeps a hand-picked team
		const sv = await t.page.evaluate(() => { document.querySelector('.b-random').click(); document.querySelector('.b-pick-save').click(); const n1 = window.__rpets.savedTeams().length, t1 = document.querySelector('.rp-toast').textContent; document.querySelector('.b-pick-save').click(); return { n1, t1, n2: window.__rpets.savedTeams().length, t2: document.querySelector('.rp-toast').textContent, name: window.__rpets.savedTeams()[2].name }; });
		A(sv.n1 === 3 && /Saved as Team 3/.test(sv.t1) && sv.n2 === 3 && /saved already/.test(sv.t2) && sv.name === 'Team 3', tag + '"Save as a team" keeps the 6 picked as a new team, once', sv);
		// on the table my Pets wear their finish (mine only)
		await t.page.evaluate(() => { document.querySelector('.b-team-0').click(); document.querySelector('.b-start').click(); }); await sleep(700);
		const wear = await t.page.evaluate(() => { const V = window.__rpets.view(), cls = (uid) => { const e = document.querySelector(`.rp-pet[data-uid="${uid}"]`); return e ? [...e.classList].filter((c) => c.startsWith('rp-wear-')).join() : null; }; const mine = Object.values(V.pets).filter((p) => p.owner === 'a'), theirs = Object.values(V.pets).filter((p) => p.owner !== 'a'); return { narb: cls(mine.find((p) => p.id === 'p11').uid), sunset: cls(mine.find((p) => p.id === 'p10').uid), theirs: theirs.map((p) => cls(p.uid)).filter(Boolean).join(''), team: V.players[0].palette.flat().concat(V.players[0].extra).map((u) => V.pets[u].id).join() }; });
		A(wear.team === 'p10,p11,p1,p12,p4,p3' && wear.narb === 'rp-wear-1' && wear.sunset === '' && wear.theirs === '', tag + 'the match starts with that team in its order; my Foil Narbubble shines on the table, a Plain Pet and my Rival\'s Pets do not', wear);
		// dropping a team asks first
		await t.page.evaluate(() => window.__rpets.teams()); await sleep(300);
		await t.click('.b-team-drop-2'); await sleep(200);
		A(await t.page.evaluate(() => { const m = document.querySelector('.rp-modal'); return !!m && m.getAttribute('role') === 'dialog' && /Team 3/.test(m.textContent) && /not touched/.test(m.textContent) && window.__rpets.savedTeams().length === 3; }), tag + 'Drop asks first, and says the Pets and cards are not touched');
		await t.click('.b-drop-no'); await sleep(150);
		const keep = await t.page.evaluate(() => window.__rpets.savedTeams().length);
		await t.click('.b-team-drop-2'); await sleep(150); await t.click('.b-drop-yes'); await sleep(200);
		const drop = await t.page.evaluate(() => ({ n: window.__rpets.savedTeams().length, cards: document.querySelectorAll('.rp-teamcard').length, counts: Object.keys(window.__rpets.col().counts).length }));
		A(keep === 3 && drop.n === 2 && drop.cards === 2 && drop.counts === N + 2, tag + '"Keep it" keeps it; "Drop it" forgets the team (2 left) and no card', drop);
		// 8 at most
		const max = await t.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('magepunk_rpets_v1')); while (s.teams.length < 8) s.teams.push({ name: '', pets: [] }); localStorage.setItem('magepunk_rpets_v1', JSON.stringify(s)); window.__rpets.teams(); return { n: document.querySelectorAll('.rp-teamcard').length, disabled: document.querySelector('.b-team-new').disabled, title: document.querySelector('.b-team-new').title }; });
		A(max.n === 8 && max.disabled && /drop one first/.test(max.title), tag + 'with 8 teams "New team" waits until one is dropped', max);
		A(!t.errors.length, tag + 'teams: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- THE COLLECTION AND THE GALLERY (owner, 2026-12-10)
	for (const [w, hh, phone] of [[1440, 900, false], [390, 844, true]]) {
		const USER = 'uicol' + (phone ? 'm' : 'd');
		const t = await open(phone ? { width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: w, height: hh, deviceScaleFactor: 1 }, { user: USER });
		await t.ready(); await sleep(300);
		const tag = `${w} x ${hh}: `;
		// a painter some packs in: 3 Plain + 1 Foil Narbubble, a Polychrome Palee, 3 Foil Cosmo, 3 Plain Sunset, a Foil Mia
		// (of each Pet 1 Plain card is everyone's from the start: the book holds what the packs added)
		ownOnAccount(USER, { 'p11:0': 2, 'p11:1': 1, 'p12:3': 1, 'p10:0': 2, 'p13:1': 3, 'p4:1': 1 });
		await t.page.evaluate(async () => { localStorage.removeItem('magepunk_stars_v1'); localStorage.removeItem('magepunk_rpets_v1'); await window.__rpets.syncCollection(true); window.__rpets.menu(); });
		await sleep(200);
		A(await t.page.evaluate((want) => new RegExp(want).test(document.querySelector('.b-collection').textContent) && /every card/.test(document.querySelector('.b-gallery').textContent), `${N + 4} of ${CARDS3} cards`), tag + 'the menu has Collection (how far it is) and Gallery');
		await t.click('.b-collection'); await sleep(500);
		const col = await t.page.evaluate(() => {
			const tiles = [...document.querySelectorAll('.rp-coltile')], T = (id) => document.querySelector(`.rp-coltile[data-pet="${id}"]`), pips = (id) => [...T(id).querySelectorAll('.rp-pip')].map((x) => x.textContent).join('|');
			return { n: tiles.length, missing: tiles.filter((x) => x.classList.contains('is-missing')).map((x) => [x.dataset.pet, x.querySelector('.rp-coltile-name').textContent, x.getAttribute('aria-label')]), head: document.querySelector('.rp-colhead').textContent, bar: document.querySelector('.rp-colbar').getAttribute('aria-label'), p11: pips('p11'), p12: pips('p12'), p13: pips('p13'), p1: pips('p1'), faces: { p11: T('p11').querySelector('.rp-face').dataset.card, p12: T('p12').querySelector('.rp-face').dataset.card, p1: T('p1').querySelector('.rp-face').dataset.card }, fuse: tiles.filter((x) => x.querySelector('.rp-badge')).map((x) => x.dataset.pet).sort().join(), label: T('p11').getAttribute('aria-label'), perRow: tiles.filter((x) => x.offsetTop === tiles[0].offsetTop).length, hscroll: document.documentElement.scrollWidth > innerWidth + 1, w: Math.round(tiles[0].getBoundingClientRect().width) };
		});
		A(col.n === N && col.missing.length === 0 && new RegExp(`${N} of ${N} Pets · ${N + 4} of ${CARDS3} cards · ${N + 10} cards in all`).test(col.head) && col.bar === `${N + 4} of ${CARDS3} cards`, tag + `the Collection: all ${N} Pets are hers, none a grey shape (3 were before 2026-12-13); ${N + 4} of ${CARDS3} cards, ${N + 10} cards in all`, col);
		A(col.p11 === '×3|×1||' && col.p12 === '×1|||×1' && col.p13 === '×1|×3||' && col.p1 === '×1|||' && col.faces.p11 === 'p11:1' && col.faces.p12 === 'p12:3' && col.faces.p1 === 'p1:0' && col.label === 'Narbubble: 3 Plain, 1 Foil' && col.fuse === 'p10,p11,p13', tag + 'each Pet shows its best finish and how many of each it has; the ones with 3 of a card say "fuse!"', col);
		A(col.perRow === (phone ? 3 : 6) && !col.hscroll && col.w >= (phone ? 96 : 130), tag + (phone ? '3 across on a phone' : '6 across on a desktop') + ', no sideways scroll', col);
		const tabs = await t.page.evaluate(() => { const n = () => document.querySelectorAll('.rp-coltile').length; document.querySelector('.b-col-mine').click(); const mine = n(); document.querySelector('.b-col-missing').click(); const miss = n(); const pressed = document.querySelector('.b-col-missing').getAttribute('aria-pressed'); const dlg = !!document.querySelector('.rp-detail-bg'); const toast = null; document.querySelector('.b-col-all').click(); return { mine, miss, pressed, dlg, toast: toast && toast.textContent, all: n() }; });
		A(tabs.mine === N && tabs.miss === 0 && tabs.pressed === 'true' && !tabs.dlg && tabs.all === N, tag + `Mine shows all ${N}; Not yet is empty`, tabs);
		// one Pet's cards
		await t.click('.rp-coltile[data-pet="p11"]'); await sleep(300);
		const det = () => t.page.evaluate(() => { const m = document.querySelector('.rp-detail'); if (!m) return null; const rows = [...m.querySelectorAll('.rp-finrow')], r = m.getBoundingClientRect(); return { role: m.getAttribute('role'), label: m.getAttribute('aria-label'), h3: m.querySelector('h3').textContent, face: m.querySelector('.rp-face').dataset.card, bg: m.querySelector('.rp-face').style.backgroundImage, born: m.querySelector('.rp-face').classList.contains('is-born'), words: m.querySelector('.rp-detail-words').textContent, rows: rows.map((x) => x.textContent.replace(/\s+/g, ' ').trim()), sell: [...m.querySelectorAll('.b-sell')].map((b) => b.textContent), fuse: [...m.querySelectorAll('.b-fuse')].map((b) => b.textContent), disabled: [...m.querySelectorAll('.rp-finpick')].map((b) => b.disabled), ask: (m.querySelector('.rp-detail-ask') || {}).textContent || null, flip: (m.querySelector('.b-flip') || {}).textContent || null, inWin: r.left >= 0 && r.right <= innerWidth + 1, counts: window.__rpets.col().counts, stars: window.__rpets.wallet(), shownStars: document.getElementById('rp-stars').textContent }; });
		const d0 = await det();
		A(d0 && d0.role === 'dialog' && d0.label === 'Narbubble: your cards' && d0.h3 === 'Narbubble' && d0.face === 'p11:1' && /by Hailey/.test(d0.words) && /Electric Force Field/.test(d0.words) && /yellow \+.*blue = Green/.test(d0.words) && d0.inWin, tag + 'Narbubble opens her card: big, in her best finish, with who drew her, her blend and her powers', d0);
		A(d0.sell.join() === 'Sell 1 · 3 ★' && d0.fuse.join() === 'Fuse 3 → Foil' && /Foil\s*×1\s*2 more to fuse/.test(d0.rows[1]) && /Holo\s*none yet/.test(d0.rows[2]) && /Polychrome\s*none yet/.test(d0.rows[3]) && d0.disabled.join() === 'false,false,true,true', tag + '3 Plain: one can be sold, or the 3 fused; 1 Foil: nothing to sell, 2 more to fuse; no Holo or Polychrome yet', d0);
		// a sale is asked about, every time
		await t.click('.b-sell-0'); await sleep(200);
		const a1 = await det();
		A(/Sell 1 extra Plain Narbubble for 3 ★\? You keep 2\./.test(a1.ask) && a1.counts['p11:0'] === 3 && a1.stars === 0, tag + 'Sell asks first: "Sell 1 extra Plain Narbubble for 3 ★? You keep 2." (nothing is sold yet)', a1);
		await t.click('.b-ask-no'); await sleep(200);
		const a2 = await det();
		A(!a2.ask && a2.counts['p11:0'] === 3 && a2.stars === 0, tag + '"Keep them": nothing is sold');
		await t.click('.b-sell-0'); await sleep(150); await t.click('.b-ask-yes');
		await waitFor(() => t.page.evaluate(() => window.__rpets.col().counts['p11:0'] === 2), 6000);
		const a3 = await det();
		A(a3.counts['p11:0'] === 2 && a3.stars === 3 && a3.shownStars === '3' && a3.sell.join() === 'Sell 1 · 3 ★' && a3.fuse.length === 0, tag + 'sold (by the server): 2 Plain left, 3 stars in the wallet; 2 cannot be fused', a3);
		{ const acct = dbRow('rpcol:' + USER), wal = dbRow('stars:' + USER); A(acct.l['p11:0'] === 1 && acct.sold === 3 && wal.e.rpacks0 === 3, tag + 'the ACCOUNT has it so: the card left its book and its wallet was paid 3 stars', { l: acct.l, sold: acct.sold, e: wal.e }); }
		await t.click('.b-sell-0'); await sleep(150); await t.click('.b-ask-yes');
		await waitFor(() => t.page.evaluate(() => window.__rpets.col().counts['p11:0'] === 1), 6000);
		const a4 = await det();
		A(a4.counts['p11:0'] === 1 && a4.stars === 6 && a4.sell.length === 0, tag + 'sold again: the last Plain is kept (Sell is not offered for it)', a4);
		// her other side
		await t.click('.b-flip'); await sleep(200);
		const fl = await det();
		A(/Bubbleshield/.test(fl.h3) && /p11_2\.webp/.test(fl.bg) && /Show Narbubble/.test(fl.flip), tag + '"Turn over" shows her second form, Bubbleshield', fl);
		await t.click('.b-detail-done'); await sleep(200);
		A(await t.page.evaluate(() => !document.querySelector('.rp-detail-bg') && [...document.querySelector('.rp-coltile[data-pet="p11"]').querySelectorAll('.rp-pip')].map((x) => x.textContent).join('|') === '×1|×1||' && !document.querySelector('.rp-coltile[data-pet="p11"] .rp-badge')), tag + 'Done: the Collection shows what is left of her (and no more "fuse!")');
		// fusing: 3 Foil Cosmo into 1 Holo
		await t.page.evaluate(() => { window.__rpets.ink.splats = 0; });
		await t.click('.rp-coltile[data-pet="p13"]'); await sleep(300);
		await t.click('.b-fuse-1'); await sleep(200);
		const f1 = await det();
		A(/Fuse 3 Foil Cosmo into 1 Holo Cosmo\? The 3 are used up\./.test(f1.ask) && f1.counts['p13:1'] === 3, tag + 'Fuse asks first: "Fuse 3 Foil Cosmo into 1 Holo Cosmo? The 3 are used up."', f1);
		await t.click('.b-ask-yes');
		await waitFor(() => t.page.evaluate(() => window.__rpets.col().counts['p13:2'] === 1 && !!document.querySelector('.rp-detail .rp-face.is-born, .rp-detail .rp-face[data-card="p13:2"]')), 6000); await sleep(150);
		const f2 = await det();
		A(!f2.counts['p13:1'] && f2.counts['p13:2'] === 1 && f2.face === 'p13:2' && f2.stars === 6 && /Holo\s*×1/.test(f2.rows[2]) && await t.page.evaluate(() => window.__rpets.ink.splats >= 3 && window.__rpets.col().pets.includes('p13')), tag + 'fused: 1 Holo Cosmo, shown at once with paint; no Foil left; Cosmo is still mine; it cost no stars', f2);
		await t.click('.b-detail-done'); await sleep(200);
		A(await t.page.evaluate((want) => new RegExp(want).test(document.querySelector('.rp-colhead').textContent), `${N} of ${N} Pets · ${N + 4} of ${CARDS3} cards · ${N + 6} cards in all`), tag + `the tally follows: still ${N + 4} of ${CARDS3} cards (a Foil Cosmo became a Holo one), ${N + 6} cards in all (2 sold, 3 fused into 1)`);
		// THE GALLERY: everything, big, whether owned or not
		await t.click('.b-back'); await sleep(200); await t.click('.b-gallery'); await sleep(600);
		const gal = await t.page.evaluate(async () => {
			const all = (q) => [...document.querySelectorAll(q)], tiles = all('.rp-galtile');
			await Promise.all(tiles.map((b) => { const i = b.querySelector('img'); i.loading = 'eager'; return i.complete && i.naturalWidth ? null : new Promise((res) => { i.onload = i.onerror = res; }); }));
			return { n: tiles.length, pets: all('.rp-galtile.pet').length, colors: all('.rp-galtile.color').length, mats: all('.rp-galtile.mat').length, loaded: tiles.filter((b) => b.querySelector('img').naturalWidth > 100).length, first: tiles[0].getAttribute('aria-label'), crinkle: !!document.querySelector('.rp-galtile[data-item="p26"]'), forms: !!document.querySelector('.rp-galtile[data-item="p11:2"]'), heads: all('.rp-gal-h').map((x) => x.textContent.replace(/\s+/g, ' ').trim()), hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
		});
		A(gal.n === GAL && gal.pets === FORMS && gal.colors === 10 && gal.mats === 2 && gal.loaded === GAL && gal.heads.join('|') === `The Pets ${FORMS}|The Color Cards 10|The mats 2` && !gal.hscroll, tag + `the Gallery: the ${FORMS} Pet cards (both forms), the 10 Color Cards and the 2 mats, all loaded`, gal);
		A(gal.first === 'Beeza, drawn by Kai: look at it big' && gal.crinkle && gal.forms, tag + 'each says who drew it; a Pet not owned yet (Crinkle) can be looked at all the same');
		await t.click('.rp-galtile[data-item="p26"]'); await sleep(500);
		const view = () => t.page.evaluate(() => { const m = document.querySelector('.rp-view'); if (!m) return null; const im = m.querySelector('.rp-view-img'), r = im.getBoundingClientRect(); return { role: m.getAttribute('role'), label: m.getAttribute('aria-label'), item: m.dataset.item, alt: im.alt, w: Math.round(r.width), h: Math.round(r.height), inWin: r.left >= 0 && r.right <= innerWidth + 1 && r.top >= -1, say: m.querySelector('.rp-view-say').textContent, btns: [...m.querySelectorAll('.btn')].map((b) => b.textContent) }; });
		const v0 = await view();
		A(v0 && v0.role === 'dialog' && v0.label === 'Crinkle' && v0.alt === 'Crinkle' && v0.h >= (phone ? 300 : 600) && v0.inWin && /by /.test(v0.say) && /Switchmo/.test(v0.say) && new RegExp(` of ${GAL}`).test(v0.say) && v0.btns.join('|') === '◀ Before|Next ▶|Close', tag + `a card opened: Crinkle as big as the screen lets it be (${v0 && v0.h}px tall), with who drew it and what its powers say`, v0);
		await t.click('.b-view-next'); await sleep(250);
		const v1 = await view();
		await t.click('.b-view-prev'); await t.click('.b-view-prev'); await sleep(250);
		const v2 = await view();
		A(v1.item === 'p26:2' && /Crokle/.test(v1.label) && /transformed/.test(v1.say) && v2.item !== 'p26' && v2.item !== 'p26:2', tag + 'Next shows its second form (Crokle); Before walks back past it', [v1.item, v2.item]);
		await t.page.evaluate(() => { for (let i = 0; i < 40 && document.querySelector('.rp-view').dataset.item !== 'p1'; i++) document.querySelector('.b-view-prev').click(); document.querySelector('.b-view-prev').click(); });
		const v3 = await view();
		A(v3.item === 'mpalette' && /Palette mat/.test(v3.label) && new RegExp(`${GAL} of ${GAL}`).test(v3.say) && v3.inWin, tag + `Before from the first goes round to the last (the Palette mat, ${GAL} of ${GAL}), which fits the screen too`, v3);
		await t.click('.b-view-close'); await sleep(200);
		A(await t.page.evaluate(() => !document.querySelector('.rp-view-bg') && !!document.querySelector('.rp-gallery')), tag + 'Close: back in the Gallery');
		A(!t.errors.length, tag + 'the Collection and the Gallery: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs): the server referees a win and pays it
	{
		const USER = 'uistars';
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 }, { user: USER });
		await t.ready(); await sleep(300);
		// a Quick Match really won, played out here (the painter as a sharp computer would), its last move left for the page to make
		let rec = null;
		for (let i = 0; i < 400 && !rec; i++) {
			// (a match that pays is begun with the SERVER's seed, signed for the account: the test makes the seeds the server would, to try many)
			const setup = { seed: 'q' + seedFor(devSign, USER, 'rpets', Date.now() - 600000 + i * 1000), rev: R.RP_RULES_REV, opts: {}, seats: [{ name: 'You', pets: ['p1', 'p3', 'p4', 'p5', 'p6', 'p10'] }, { name: 'Pip', pets: ['p12', 'p11', 'p13'], cpu: 'easy' }] };
			const S = R.newMatch(setup), actions = [];
			for (let k = 0; k < 3000 && !S.over; k++) { const seat = R.toAct(S), P = R.playerOf(S, seat), a = choose(S, seat, P.cpu || 'normal') || R.idleAction(S); if (R.act(S, seat, a)) break; actions.push([seat, a]); }
			const last = actions[actions.length - 1];
			if (S.over && R.wonBy(S.over, 'a') && last[0] === 'a' && last[1].t === 'move') rec = { setup, actions };
		}
		A(!!rec, 'a Quick Match the painter really wins was played out (its last move is hers)');
		// the page's own road: signed in, a new match asks the server for its seed (a guest's is the time alone: checked below)
		{ const sd = await t.page.evaluate(() => window.__rpets.paidSeed()); A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(sd) && sd === seedFor(devSign, USER, 'rpets', parseInt(sd.split('-')[0], 36)), 'signed in, a new match takes its seed from the server: the moment, signed for this account', sd); }
		await t.page.evaluate((rec) => { const g = window.__rpets; localStorage.removeItem('magepunk_stars_v1'); g.startLocal(rec.setup, { mode: 'quick' }); const M = g.M; for (const [seat, a] of rec.actions.slice(0, -1)) { if (g.R.act(M.S, seat, a)) throw new Error('the record does not replay on the page'); M.actions.push([seat, a]); } g.refresh(); }, rec);
		await sleep(900);
		const w0 = await t.page.evaluate(() => window.__rpets.wallet());
		await t.page.evaluate((a) => window.__rpets.act(a), rec.actions[rec.actions.length - 1][1]);
		A(await waitFor(() => t.page.evaluate(() => { const e = document.querySelector('.rp-end-stars'); return !!e && !e.classList.contains('is-waiting'); }), 10000), 'the match is won: the end waits for the server, which answers');
		const paid = await t.page.evaluate(() => ({ text: document.querySelector('.rp-end-stars').textContent, wallet: window.__rpets.wallet(), shown: document.getElementById('rp-stars').textContent, pack: (document.querySelector('.rp-end-pack') || {}).textContent, refused: document.querySelector('.rp-end-stars').classList.contains('is-refused') }));
		const acct = dbRow('starpay:' + USER), wal = dbRow('stars:' + USER);
		A(w0 === 0 && !paid.refused && paid.text === `+${QUICK_WIN.easy} ★ · ${QUICK_WIN.easy} in your star wallet` && paid.wallet === QUICK_WIN.easy && paid.shown === String(QUICK_WIN.easy) && /free pack is waiting/.test(paid.pack || ''), `signed in: the server referees the match and pays ${QUICK_WIN.easy} stars; the end says so and the wallet shows them`, paid);
		A(acct && acct.total === QUICK_WIN.easy && acct.by.rpets === QUICK_WIN.easy && wal.e.games0 === QUICK_WIN.easy && Object.keys(wal.e).length === 1, 'the stars are on the ACCOUNT, under the server\'s own counter; this device counted none itself', { acct: acct && acct.by, e: wal && wal.e });
		// a win the server cannot referee (the table was tampered with): nothing is paid, and the end says why
		await t.page.evaluate(() => document.querySelector('.b-menu-end').click());
		await t.page.evaluate((seed) => { const g = window.__rpets; g.startLocal({ seed, seats: [{ name: 'You', pets: ['p10', 'p3', 'p5', 'p4'] }, { name: 'Pip', pets: ['p12', 'p6', 'p11'], cpu: 'easy' }] }, { mode: 'quick' }); }, 'q' + (Date.now() - 5000).toString(36));
		await sleep(500);
		await t.page.evaluate(async () => { const g = window.__rpets, S = g.M.S, P = g.R.playerOf(S, 'a'); S.cur = 0; S.used = {}; S.pending = null; for (const [u, c] of [['a1', 'G'], ['a2', 'B']]) { for (const st of P.palette) { const k = st.indexOf(u); if (k >= 0) st.splice(k, 1); } S.canvas[c] = [u]; } if (!P.palette.some((st) => st.includes('a0'))) P.palette[0] = ['a0']; g.refresh(); await g.act({ t: 'move', pet: 'a0' }); });
		A(await waitFor(() => t.page.evaluate(() => { const e = document.querySelector('.rp-end-stars'); return !!e && !e.classList.contains('is-waiting'); }), 10000), 'a "win" on a table that was tampered with: the server answers');
		const no = await t.page.evaluate(() => ({ text: document.querySelector('.rp-end-stars').textContent, refused: document.querySelector('.rp-end-stars').classList.contains('is-refused'), wallet: window.__rpets.wallet() }));
		A(no.refused && /^No stars for this match: /.test(no.text) && no.wallet === QUICK_WIN.easy && dbRow('starpay:' + USER).total === QUICK_WIN.easy, 'it does not replay, so the server pays nothing, and the end says so (the wallet is as it was)', no);
		A(!t.errors.length, 'stars on the account: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- OWNERSHIP IS ON THE ACCOUNT (owner, 2026-12-10); EVERY PET IS EVERYONE'S (owner, 2026-12-13: "No cards in
	// rainbow pets should be locked behind the packs we should start with all cards"): a guest plays any Pet, and signs in for packs
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready(); await sleep(300);
		await t.click('.b-online'); await sleep(300);
		A(await t.page.evaluate(() => { const p = document.querySelector('.rp-online-guest'); return !!p && /Sign in/.test(p.textContent) && /5-letter code/.test(p.textContent) && /20 ★/.test(p.textContent) && p.querySelectorAll('li').length === 5 && !!document.querySelector('.b-back'); }), 'Play Online, as a guest: a card says what it is, how to start (sign in, a 5-letter code) and what a win pays');
		await t.click('.b-back'); await sleep(200);
		await t.page.evaluate(() => { localStorage.setItem('magepunk_rpets_v1', JSON.stringify({ dev: 'devold001', col: { g: { devold001: { 'p41:2': 5, 'p26:0': 1 } } }, acct: { user: 'somebody', col: { g: { 'p18:0': 1 } } } })); window.__rpets.menu(); });
		const g = await t.page.evaluate(() => { const c = window.__rpets.col(); return { signedIn: c.signedIn, pets: c.pets.slice().sort().join(), free: c.free }; });
		A(!g.signedIn && g.pets === IDS_SORTED, 'a guest has all the roster\'s Pets (6 before 2026-12-13), whatever the device\'s save says (a collection kept on the device, or another account\'s, is not read)', g);
		await t.click('.b-packs'); await sleep(300);
		const gp = await t.page.evaluate(() => { const b = document.querySelector('.b-pack-open'), n = document.querySelector('.rp-signin'); b.click(); return { disabled: b.disabled, note: n && n.textContent, cards: document.querySelectorAll('.rp-packcard').length, opened: window.__rpets.col().opened }; });
		A(gp.disabled && /Sign in/.test(gp.note || '') && /kept on your account/.test(gp.note) && gp.cards === 0 && gp.opened === 0, 'Packs, as a guest: the pack cannot be opened, and the screen says to sign in (the cards are kept on the account)', gp);
		await t.page.evaluate(() => window.__rpets.collection()); await sleep(300);
		A(await t.page.evaluate((N) => /Sign in/.test((document.querySelector('.rp-signin') || {}).textContent || '') && document.querySelectorAll('.rp-coltile').length === N && document.querySelectorAll('.rp-coltile.is-missing').length === 0 && /Every Pet is yours/.test(document.querySelector('.rp-signin').textContent), N), 'the Collection, as a guest: all the roster\'s Pets, none grey, and what signing in is for (packs: finishes)');
		A(!t.errors.length, 'a guest: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- PACKS (owner, 2026-12-10), WHICH LOCK NO PET (owner, 2026-12-13)
	for (const [w, hh, phone] of [[1440, 900, false], [390, 844, true]]) {
		const USER = 'uipack' + (phone ? 'm' : 'd');
		const t = await open(phone ? { width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: w, height: hh, deviceScaleFactor: 1 }, { user: USER });
		await t.ready(); await sleep(300);
		const tag = `${w} x ${hh}: `;
		await t.page.evaluate(async () => { localStorage.removeItem('magepunk_rpets_v1'); localStorage.removeItem('magepunk_stars_v1'); window.__rpPackSpeed = 0.15; await window.__rpets.syncCollection(true); window.__rpets.menu(); });
		const tile = await t.page.evaluate(() => { const b = document.querySelector('.b-packs'), g = window.__rpets.col(); return { text: b.textContent, badge: !!b.querySelector('.rp-badge'), pets: g.pets.slice().sort(), free: g.free, opened: g.opened }; });
		A(/Packs/.test(tile.text) && /free/.test(tile.text) && new RegExp(`${N} of ${CARDS3} cards`).test(tile.text) && !new RegExp(`of ${N} Pets`).test(tile.text) && tile.badge && tile.pets.join() === IDS_SORTED && tile.free && tile.opened === 0, tag + 'a new painter has all the roster\'s Pets with no pack opened; the menu\'s Packs says the first pack is free', tile);
		// the team picker: nothing is locked (before 2026-12-13 the 6 Pets not opened yet were, with "in packs" on them)
		await t.click('.b-quick'); await sleep(400);
		const lock = await t.page.evaluate(() => { const c = [...document.querySelectorAll('.rp-picker .rp-pet')], locked = c.filter((x) => x.classList.contains('is-locked')); const l = document.querySelector('.rp-picker .rp-pet[data-pet="p26"]'); l.click(); const toast = document.querySelector('.rp-toast'); const sel = document.querySelector('.rp-picker .rp-pet[data-pet="p26"]').classList.contains('is-sel'), locks = document.querySelectorAll('.rp-picker .rp-lock').length; document.querySelector('.rp-picker .rp-pet[data-pet="p26"]').click(); return { sel, locks, n: c.length, locked: locked.map((x) => x.dataset.pet).sort(), lockShown: locked.every((x) => x.querySelector('.rp-lock') && getComputedStyle(x.querySelector('.rp-lock')).display !== 'none'), label: l.getAttribute('aria-label'), picked: document.querySelectorAll('.rp-picker .is-sel').length, toast: toast && !toast.hidden && toast.textContent, count: document.querySelector('.rp-pickbar .rp-banner').textContent, packsBtn: !!document.querySelector('.b-pick-packs') }; });
		A(lock.n === N && lock.locked.length === 0 && lock.locks === 0 && lock.sel && !/Not yours yet/.test(lock.label) && !/not yours yet/.test(lock.toast || '') && !/you own/.test(lock.count) && !lock.packsBtn, tag + 'the team picker shows them all and none is locked: Crinkle, who came only from packs before, is picked by a new painter', lock);
		const rnd = await t.page.evaluate(() => { const out = []; for (let i = 0; i < 8; i++) { document.querySelector('.b-random').click(); out.push([...document.querySelectorAll('.rp-picker .rp-pet.is-sel')].map((x) => x.dataset.pet).sort().join()); } return { teams: [...new Set(out)], start: !document.querySelector('.b-start').disabled }; });
		A(rnd.teams.every((x) => new Set(x.split(',')).size === 6) && rnd.teams.some((x) => /p11|p12|p13|p18|p26|p41/.test(x)) && rnd.start, tag + 'Random deals a team of 6 from all 12 Pets (the 6 that came from packs among them), ready to start', rnd);
		// the packs screen, from the menu (the picker's "Get Pets: Packs" is gone: there is no Pet to get)
		await t.click('.b-back'); await sleep(300); await t.click('.b-packs'); await sleep(400);
		const scr = await t.page.evaluate(() => { const p = document.querySelector('.rp-pack'), r = p.getBoundingClientRect(), b = document.querySelector('.b-pack-open'); return { pack: r.width > 100 && r.top >= 0 && r.bottom <= innerHeight, name: p.textContent.replace(/\s+/g, ' '), label: p.getAttribute('aria-label'), btn: b.textContent, disabled: b.disabled, info: document.querySelector('.rp-packinfo').textContent, hscroll: document.documentElement.scrollWidth > innerWidth + 1, btnIn: b.getBoundingClientRect().bottom <= innerHeight + 1 }; });
		A(scr.pack && /Rainbow\s*Pets/.test(scr.name) && /3 cards/.test(scr.name) && /pack of 3/.test(scr.label) && scr.btn === 'Open your free pack' && !scr.disabled && /Every Pet is yours to play already/.test(scr.info) && new RegExp(`${N} of ${CARDS3} cards`).test(scr.info) && !/first card/.test(scr.info) && !scr.hscroll && scr.btnIn, tag + 'the Packs screen: a pack of 3 cards on screen, what it holds, and "Open your free pack"', scr);
		// the free pack: Narbubble in Foil, Mia in Foil, Narbubble in Polychrome
		serverDice([diceFor('p11'), 0.9, diceFor('p4'), 0.85, diceFor('p11'), 0.99]);   // (the SERVER rolls the pack: these are its dice, aimed at Narbubble, Mia, Narbubble)
		await t.page.evaluate(() => { window.__rpets.ink.splats = 0; });
		await t.click('.b-pack-open');
		A(await waitFor(() => t.page.evaluate(() => document.querySelectorAll('.rp-packcard').length === 3), 5000), tag + 'the pack is opened: it bursts, and 3 cards lie face down');
		const down = await t.page.evaluate(() => { const g = window.__rpets.col(), c = [...document.querySelectorAll('.rp-packcard')]; return { up: c.filter((x) => x.classList.contains('is-up')).length, labels: c.map((x) => x.getAttribute('aria-label')), names: c.map((x) => getComputedStyle(x.querySelector('.rp-packcard-name')).visibility), backs: c.every((x) => /colors\/back\.webp/.test(x.querySelector('.rp-packcard-back').style.backgroundImage)), counts: g.counts, free: g.free, opened: g.opened, stars: window.__rpets.wallet(), splats: window.__rpets.ink.splats, inRow: new Set(c.map((x) => x.offsetTop)).size === 1, inWin: c.every((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) }; });
		A(down.up === 0 && down.labels.every((x) => /face down/.test(x)) && down.names.every((x) => x === 'hidden') && down.backs && down.inRow && down.inWin, tag + 'none is turned yet: each shows the back of a card and says nothing of what it is; the 3 are a row on the screen', down);
		A(down.counts['p11:1'] === 1 && down.counts['p4:1'] === 1 && down.counts['p11:3'] === 1 && !down.free && down.opened === 1 && down.stars === 0 && down.splats >= 6, tag + 'the cards are already mine (the server put them on my account before they are shown), the free pack is taken, and it cost no stars', down);
		{ const acct = dbRow('rpcol:' + USER); A(acct && acct.g['p11:1'] === 1 && acct.g['p4:1'] === 1 && acct.g['p11:3'] === 1 && acct.fv === 2 && acct.free === true && acct.packs === 1 && acct.paid === 0, tag + 'the ACCOUNT holds them: the server rolled the pack and wrote it', acct && acct.g); }
		// one is turned over by hand
		await t.click('.rp-packcard[data-i="0"]'); await sleep(250);
		const up1 = await t.page.evaluate(() => { const c = document.querySelector('.rp-packcard[data-i="0"]'), f = c.querySelector('.rp-face'); return { up: c.classList.contains('is-up') && c.classList.contains('f1'), label: c.getAttribute('aria-label'), name: c.querySelector('.rp-packcard-name').textContent, shown: getComputedStyle(c.querySelector('.rp-packcard-name')).visibility, face: f.dataset.card, fin: f.classList.contains('rp-fin-1'), art: /pets\/p11\.webp/.test(f.style.backgroundImage), badge: (c.querySelector('.rp-badge') || {}).textContent, said: document.getElementById('rp-live') && document.getElementById('rp-live').textContent, sounds: window.__rpets.sounds().slice(-3).map((x) => x[0]), others: document.querySelectorAll('.rp-packcard.is-up').length }; });
		A(up1.up && up1.label === 'Narbubble, Foil, a new finish' && /Narbubble/.test(up1.name) && /Foil/.test(up1.name) && up1.shown === 'visible' && up1.face === 'p11:1' && up1.fin && up1.art && up1.badge === 'new finish' && up1.others === 1, tag + 'a card turned over: Narbubble, Foil, the maker\'s card in its foil, marked as a new finish (never "NEW PET": she was mine already; the other 2 stay down)', up1);
		A(up1.sounds.includes('pop') && up1.sounds.includes('sparkle'), tag + 'it pops, and a Foil sparkles', up1.sounds);
		await t.click('.b-pack-all');
		A(await waitFor(() => t.page.evaluate(() => document.querySelectorAll('.rp-packcard.is-up').length === 3 && !!document.querySelector('.b-pack-done')), 6000), tag + '"Turn them all over" turns the rest, and then offers Done');
		const all = await t.page.evaluate(() => { const c = [...document.querySelectorAll('.rp-packcard')]; return { labels: c.map((x) => x.getAttribute('aria-label')), rainbow: c[2].classList.contains('f3') && c[2].querySelector('.rp-face').classList.contains('rp-fin-3'), badges: c.map((x) => (x.querySelector('.rp-badge') || {}).textContent || ''), again: document.querySelector('.b-pack-open').disabled, info: document.querySelector('.rp-packinfo').textContent, splats: window.__rpets.ink.splats }; });
		A(all.labels[1] === 'Mia, Foil, a new finish' && all.labels[2] === 'Narbubble, Polychrome, a new finish' && all.rainbow && all.badges.join('|') === 'new finish|new finish|new finish' && all.splats >= 12, tag + 'a Foil Mia and a Polychrome Narbubble (paint flies for it) are marked as new finishes', all);
		A(all.again && new RegExp(`${N + 3} of ${CARDS3} cards · 0 ★ left`).test(all.info) && !new RegExp(`of ${N} Pets`).test(all.info), tag + `with no stars "Open another" is not offered; the collection has grown from ${N} to ${N + 3} of ${CARDS3} cards`, all);
		// stars buy the next one; too few do not
		await giveStars(t, 150);
		await t.click('.b-pack-done'); await sleep(200);
		const buy0 = await t.page.evaluate(() => ({ btn: document.querySelector('.b-pack-open').textContent, disabled: document.querySelector('.b-pack-open').disabled, wallet: document.getElementById('rp-stars').textContent }));
		A(buy0.btn === 'Open a pack · 100 ★' && !buy0.disabled && buy0.wallet === '150', tag + 'with 150 stars: "Open a pack · 100 ★"', buy0);
		await t.click('.b-pack-open');
		A(await waitFor(() => t.page.evaluate(() => document.querySelectorAll('.rp-packcard').length === 3), 5000), tag + 'a pack is bought and opened');
		const buy1 = await t.page.evaluate(() => { const g = window.__rpets.col(); return { stars: window.__rpets.wallet(), shown: document.getElementById('rp-stars').textContent, opened: g.opened, total: Object.values(g.counts).reduce((a, v) => a + v, 0) }; });
		A(buy1.stars === 50 && buy1.shown === '50' && buy1.opened === 2 && buy1.total === N + 6, tag + `it cost 100 stars (50 left) and its 3 cards are in the collection (${N + 6} cards in all: the ${N} everyone has + 2 packs)`, buy1);
		{ const acct = dbRow('rpcol:' + USER), wal = dbRow('stars:' + USER); A(acct.paid === 1 && acct.packs === 2 && wal.s.rpacks0 === 100 && acct.pend === null, tag + 'the stars left the ACCOUNT\'s wallet (100 spent on packs there), for the 1 pack its book says was paid for', { paid: acct.paid, s: wal.s }); }
		// the keyboard turns a card
		if (!phone) {
			A(await t.walkTo((f) => /rp-packcard/.test(f.cls)), 'the keyboard ring reaches a card of the pack');
			await t.key('KeyZ', 300);
			A(await t.page.evaluate(() => { const c = document.querySelector('.rp-packcard[data-focus]') || document.activeElement; return !!c && c.classList.contains('is-up'); }), 'Z turns it over');
		}
		await t.page.evaluate(() => document.querySelector('.b-pack-all').click());
		A(await waitFor(() => t.has('.b-pack-done'), 6000), tag + 'all turned');
		await t.click('.b-pack-done'); await sleep(200);
		const poor = await t.page.evaluate(() => { const b = document.querySelector('.b-pack-open'), n = document.querySelector('.rp-pack-need'); const before = window.__rpets.col().opened; b.click(); return { disabled: b.disabled, need: n && n.textContent, opened: window.__rpets.col().opened === before, stars: window.__rpets.wallet() }; });
		A(poor.disabled && /You have 50 ★: a pack is 100/.test(poor.need || '') && poor.opened && poor.stars === 50, tag + 'with 50 stars a pack cannot be opened, and the screen says how to earn more', poor);
		// back to the menu, and into the picker
		await t.click('.b-back'); await sleep(400); await t.click('.b-quick'); await sleep(400);
		const un = await t.page.evaluate(() => { const c = document.querySelector('.rp-picker .rp-pet[data-pet="p11"]'); const was = c.classList.contains('is-locked'); c.click(); const c2 = document.querySelector('.rp-picker .rp-pet[data-pet="p11"]'); return { was, sel: c2.classList.contains('is-sel'), title: document.querySelector('.rp-screen h2').textContent }; });
		A(un.title === 'Quick Match' && !un.was && un.sel, tag + 'in the team picker Narbubble is picked, as before the packs', un);
		// a saved team with the Pets that came only from packs before (Crinkle, Cosmo): it comes back whole
		await t.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('magepunk_rpets_v1')); s.team = ['p1', 'p26', 'p3', 'p13', 'p4', 'p5']; localStorage.setItem('magepunk_rpets_v1', JSON.stringify(s)); window.__rpets.menu(); });
		await t.click('.b-quick'); await sleep(300);
		const sv = await t.page.evaluate(() => { const own = new Set(window.__rpets.col().pets); return { sel: [...document.querySelectorAll('.rp-picker .rp-pet.is-sel')].map((x) => x.dataset.pet), allOwned: [...document.querySelectorAll('.rp-picker .rp-pet.is-sel')].every((x) => own.has(x.dataset.pet)), start: document.querySelector('.b-start').disabled }; });
		A(sv.allOwned && sv.sel.includes('p26') && sv.sel.includes('p13') && sv.sel.includes('p1') && sv.sel.length === 6 && !sv.start, tag + 'a saved team with Crinkle and Cosmo comes back whole, ready to start (they dropped out of it before 2026-12-13)', sv);
		A(!t.errors.length, tag + 'packs: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- THE FRONT OF THE GAME, THE TEAM PICKER, THE END (polish step 9)
	for (const [w, hh, phone] of [[1440, 900, false], [390, 844, true]]) {
		const t = await open(phone ? { width: w, height: hh, deviceScaleFactor: 2, isMobile: true, hasTouch: true } : { width: w, height: hh, deviceScaleFactor: 1 });
		await t.ready(); await sleep(500);
		const home = await t.page.evaluate(async () => {
			const b = (e) => e.getBoundingClientRect(), q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
			const logo = q('.rp-logo'), cards = all('.rp-home .rp-hero-card'), btns = all('.rp-menu .btn'), hero = b(q('.rp-home-hero')), menu = b(q('.rp-menu'));
			const url = (el) => (/url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage) || [])[1];
			const loaded = await Promise.all(cards.map((c) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth > 200); i.onerror = () => res(false); i.src = url(c); })));
			const li = logo.querySelector('img'); if (li && !li.complete) await new Promise((res) => { li.onload = li.onerror = res; });
			return { logo: li ? li.alt : '', logoSrc: li ? li.currentSrc || li.src : '', logoOk: !!li && li.complete && li.naturalWidth > 100, logoPx: li ? Math.round(b(li).width) : 0, logoFont: getComputedStyle(logo).fontFamily, label: logo.getAttribute('aria-label'), cards: cards.length, loaded: loaded.filter(Boolean).length, cardW: Math.round(b(cards[0]).width), btns: btns.length, beside: menu.left >= hero.right - 2, under: menu.top >= hero.bottom - 2, oneCol: new Set(btns.filter((x) => !x.classList.contains('mini') && !x.classList.contains('tile')).map((x) => Math.round(b(x).left))).size === 1, minis: btns.filter((x) => x.classList.contains('mini')).length, miniRow: new Set(btns.filter((x) => x.classList.contains('mini')).map((x) => Math.round(b(x).top))).size, allIn: btns.every((x) => { const r = b(x); return r.left >= 0 && r.right <= innerWidth + 1; }) && b(logo).left >= -2 && b(logo).right <= innerWidth + 2, fits: document.querySelector('.rp-screen').scrollHeight <= document.querySelector('.rp-screen').clientHeight + 1, hscroll: document.documentElement.scrollWidth > innerWidth + 1, barTitle: getComputedStyle(q('.rp-top .rp-title')).visibility, firstH: Math.round(b(btns[0]).height), secondH: Math.round(b(btns[1]).height) };
		});
		// (the maker's logo: Dan, 2026-12-10; the owner the same day: his logo everywhere, in place of the pixel-font title)
		A(home.logo === 'Rainbow Pets' && home.label === 'Rainbow Pets' && /art\/ui\/logo(_600)?\.webp/.test(home.logoSrc) && home.logoOk && !/m6x11/.test(home.logoFont) && home.logoPx >= (phone ? 220 : 400) && home.barTitle === 'hidden', `${w} x ${hh}: the front of the game shows the maker's Rainbow Pets logo, big (a picture, named for a screen reader; the little one in the bar steps aside)`, home);
		A(home.cards === 6 && home.loaded === 6 && home.cardW >= (phone ? 60 : 150), `${w} x ${hh}: six of the maker's cards, big (${home.cardW}px each), loaded`, home);
		A(home.btns === 11 && home.allIn && !home.hscroll && (phone ? home.under : home.beside && home.oneCol && home.fits && home.firstH > home.secondH && home.minis === 3 && home.miniRow === 1), phone ? 'a phone: the buttons are under the cards, all across the screen, no sideways scroll' : 'a desktop: the buttons are a column beside the cards (the first the biggest, then the 4 tiles Packs, Teams, Collection and Gallery, then the 3 small ones in a row), all on screen with no scrolling', home);
		// the team picker: the maker's whole cards
		await t.click('.b-quick'); await sleep(500);
		const pk = await t.page.evaluate(async () => {
			const b = (e) => e.getBoundingClientRect(), all = (s) => [...document.querySelectorAll(s)], cards = all('.rp-picker .rp-pet');
			const url = (el) => (/url\("?([^")]+)"?\)/.exec(getComputedStyle(el).backgroundImage) || [])[1];
			const loaded = await Promise.all(cards.map((c) => new Promise((res) => { const u = url(c); if (!u) return res(false); const i = new Image(); i.onload = () => res(i.naturalWidth > 200); i.onerror = () => res(false); i.src = u; })));
			const rules = document.querySelector('.rp-pickscreen > .rp-panel'), grid = document.querySelector('.rp-picker');
			return { n: cards.length, full: cards.filter((c) => c.classList.contains('rp-full')).length, loaded: loaded.filter(Boolean).length, w: Math.round(b(cards[0]).width), ratio: +(b(cards[0]).width / b(cards[0]).height).toFixed(2), labels: cards.map((c) => c.getAttribute('aria-label')), pressed: cards.map((c) => c.getAttribute('aria-pressed')).join(), rulesLeft: b(rules).right <= b(grid).left + 2, rows: new Set(cards.map((c) => Math.round(b(c).top / 30))).size, barTitle: getComputedStyle(document.querySelector('.rp-top .rp-title')).visibility, hscroll: document.documentElement.scrollWidth > innerWidth + 1, start: document.querySelector('.b-start').disabled };
		});
		A(pk.n === N && pk.full === N && pk.loaded === N && pk.w >= (phone ? 100 : 130) && Math.abs(pk.ratio - 0.716) < 0.03 && !pk.hscroll && pk.barTitle === 'visible', `${w} x ${hh}: the team is picked from the maker's ${N} whole cards (${pk.w}px wide, in the shape of a card, loaded)`, pk);
		A(pk.labels.every((x) => /^.+ by .+: (red|orange|yellow|green|blue|purple|white|black) \+ .+\. Powers: /.test(x)) && pk.pressed === Array(N).fill('false').join() && pk.start && (phone ? pk.rows === Math.ceil(N / 3) : pk.rows === Math.ceil(N / 6) && pk.rulesLeft), phone ? `a phone: rows of 3 (${Math.ceil(N / 3)}); each card is named for a screen reader (its swatches, blend and powers)` : `a desktop: rows of 6 (${Math.ceil(N / 6)}) with the rules of the match down the left; each card is named for a screen reader (its swatches, blend and powers)`, { rows: pk.rows, rulesLeft: pk.rulesLeft, label: pk.labels[0] });
		await t.page.evaluate(() => { const c = [...document.querySelectorAll('.rp-picker .rp-pet')]; c[1].click(); });
		await sleep(150);
		const pk2 = await t.page.evaluate(() => { const c = [...document.querySelectorAll('.rp-picker .rp-pet')], s = c[1]; return { sel: s.classList.contains('is-sel'), order: s.querySelector('.rp-order') && s.querySelector('.rp-order').textContent, orderShown: s.querySelector('.rp-order') && getComputedStyle(s.querySelector('.rp-order')).display !== 'none', pressed: s.getAttribute('aria-pressed'), label: s.getAttribute('aria-label'), count: document.querySelector('.rp-pickbar .rp-banner').textContent }; });
		A(pk2.sel && pk2.order === '1' && pk2.orderShown && pk2.pressed === 'true' && /Picked, number 1/.test(pk2.label) && /^1 of 6 picked/.test(pk2.count), 'a card picked: it wears its number, says so, and is counted', pk2);
		await t.page.evaluate(() => document.querySelector('.b-random').click()); await sleep(150);
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-picker .rp-pet.is-sel .rp-order').length === 6 && !document.querySelector('.b-start').disabled), 'Random picks 6: Start is ready');
		// the end: the table stays in sight, painted; the winner's Pets as their cards
		await start(t); await sleep(300);
		await t.page.evaluate(async () => { const g = window.__rpets, S = g.M.S, P = g.R.playerOf(S, 'a'); for (const [u, c] of [['a1', 'G'], ['a2', 'B']]) { for (const st of P.palette) { const k = st.indexOf(u); if (k >= 0) st.splice(k, 1); } S.canvas[c] = [u]; } g.refresh(); await g.act({ t: 'move', pet: 'a0' }); });
		A(await waitFor(() => t.has('.rp-end'), 6000), 'my third Pet reaches the Canvas: the end is shown');
		await sleep(900);
		const end = await t.page.evaluate(() => {
			const m = document.querySelector('.rp-end'), bg = document.querySelector('.rp-end-bg'), pets = [...m.querySelectorAll('.rp-end-pet')], r = m.getBoundingClientRect(), cv = document.querySelector('.rp-canvas').getBoundingClientRect();
			const alpha = +(/rgba\([^)]*,\s*([\d.]+)\)/.exec(getComputedStyle(bg).backgroundColor) || [0, 1])[1];
			return { title: m.querySelector('h3').textContent, won: m.classList.contains('won'), role: m.getAttribute('role'), pets: pets.map((p) => p.dataset.uid).sort().join(), pics: pets.filter((p) => /art\/pets\/p\d+(_2)?\.webp/.test(p.style.backgroundImage)).length, petW: pets[0] ? Math.round(pets[0].getBoundingClientRect().width) : 0, named: pets.every((p) => p.getAttribute('role') === 'img' && (p.getAttribute('aria-label') || '').length > 4), alpha, stains: [...document.querySelectorAll('.rp-cspot')].filter((s) => s.querySelector('.rp-stain')).length, inWin: r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.top >= 0, canvasSeen: Math.round(Math.max(0, Math.min(cv.bottom, r.top) - cv.top)), again: !!m.querySelector('.b-again'), menu: !!m.querySelector('.b-menu-end'), mood: document.body.dataset.mood };
		});
		A(end.title === 'You win!' && end.won && end.role === 'dialog' && end.inWin && end.again && end.menu && end.mood === 'won', `${w} x ${hh}: the end says "You win!" on a rainbow stroke, a dialog on the screen, with Play again and Main menu`, end);
		A(end.pets === 'a0,a1,a2' && end.pics === 3 && end.petW >= 60 && end.named, 'it shows my 3 Pets that are on the Canvas, as their own cards, each named', end);
		A(end.stains === 6 && end.alpha <= 0.35 && (phone || end.canvasSeen >= 150), 'the table stays in sight behind it, painted: every Canvas spot has its color on it', end);
		// (an audit of every screen, 2026-12-10) what the stars are for: how far the next pack is
		const epk = await t.page.evaluate(() => { const e = document.querySelector('.rp-end-pack'), bar = e && e.querySelector('.rp-end-packbar'); return e ? { text: e.textContent.trim(), label: bar.getAttribute('aria-label'), w: Math.round(bar.querySelector('i').getBoundingClientRect().width / bar.getBoundingClientRect().width * 100), ready: e.classList.contains('is-ready'), btn: !!document.querySelector('.b-end-packs'), stars: window.__rpets.wallet() } : null; });
		A(epk && epk.stars >= 0 && epk.stars < 100 && epk.text === (100 - epk.stars) + ' ★ more for a pack' && epk.label === epk.stars + ' of 100 stars for a pack' && Math.abs(epk.w - epk.stars) <= 4 && !epk.ready && !epk.btn, `${w} x ${hh}: the end says what the stars are for: a bar, and "${epk && epk.text}" (no pack to open yet)`, epk);
		await giveStars(t, 200);
		const rich = await t.page.evaluate(() => { document.querySelector('.b-menu-end').click(); return true; });
		await start(t); await sleep(300);
		await t.page.evaluate(async () => { const g = window.__rpets, S = g.M.S, P = g.R.playerOf(S, 'a'); for (const [u, c] of [['a1', 'G'], ['a2', 'B']]) { for (const st of P.palette) { const k = st.indexOf(u); if (k >= 0) st.splice(k, 1); } S.canvas[c] = [u]; } g.refresh(); await g.act({ t: 'move', pet: 'a0' }); });
		A(rich && await waitFor(() => t.has('.rp-end'), 6000) && await waitFor(() => t.page.evaluate(() => { const e = document.querySelector('.rp-end-pack'); return !!e && e.classList.contains('is-ready') && /You can open a pack \(100 ★\)!/.test(e.textContent) && !!document.querySelector('.b-end-packs'); }), 3000), `${w} x ${hh}: with 100 stars or more the end says a pack can be opened, and offers "Open a pack"`);
		await t.page.evaluate(() => document.querySelector('.b-end-packs').click()); await sleep(300);
		A(await t.page.evaluate(() => !!document.querySelector('.rp-pack') && !document.querySelector('.rp-end-bg')), `${w} x ${hh}: "Open a pack" goes to Packs`);
		A(!t.errors.length, `${w} x ${hh}: the front, the picker, the end: no page errors`, t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- FOR EVERY PAINTER (polish step 8): said as well as shown; the painter's own Options
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		// (rules rev 19, the maker: "an official 'game start' moment with an on-screen announcement") shown, said, and in the log
		const gs = await t.page.evaluate(() => ({ banner: (document.querySelector('.rp-bigbanner') || {}).textContent || '', feed: [...document.querySelectorAll('.rp-feed .rp-line')].map((l) => l.textContent.trim()), now: (document.getElementById('rp-live-now') || {}).textContent || '', rev: window.__rpets.M.S.rev }));
		A(gs.rev >= 19 && gs.banner === 'Game Start!' && gs.feed.some((l) => /Game Start!/.test(l)) && /Game start/.test(gs.now), 'a match begins with "Game Start!": announced on screen, said at once, and in the log', gs);
		// every thing on the table has a name
		const names = await t.page.evaluate(() => {
			const lab = (e) => e.getAttribute('aria-label') || '', all = (q) => [...document.querySelectorAll(q)];
			return { pets: all('.rp-pet').map(lab), cards: all('.rp-hand .rp-card').map(lab), spots: all('.rp-cspot').map(lab), syms: all('.rp-sym').map(lab), counts: all('.rp-counts').map(lab), boards: all('.rp-board').map(lab), chips: all('.rp-chip').map(lab), a0: lab(document.querySelector('.rp-pet[data-uid="a0"]')), imgs: all('.rp-pet img').every((i) => i.alt === ''), sayA0: window.__rpets.petSay('a0') };
		});
		A(names.pets.length >= 6 && names.pets.every((x) => x.length > 20) && names.cards.length >= 3 && names.cards.every((x) => / card/.test(x)) && names.spots.length === 6 && names.spots.every((x) => /Canvas spot/.test(x)) && names.syms.every((x) => / swatch/.test(x)) && names.chips.every((x) => x.length > 8), 'every Pet, card, Canvas spot and swatch on the table has a name a screen reader reads', { pets: names.pets.slice(0, 2), cards: names.cards, spots: names.spots.slice(0, 2), syms: names.syms.slice(0, 2) });
		A(/^Sunset, yours\. red \+ yellow, Orange\. on the Palette\. can move to the orange spot/.test(names.a0) && names.a0.startsWith(names.sayA0), 'Sunset is said whole: whose she is, her 2 swatches and blend, where she is, and that she can move to the orange spot', names.a0);
		A(names.counts.every((x) => /of 3 Pets on the Canvas, \d+ cards in the deck, \d+ in hand, \d+ scrapped/.test(x)) && names.boards.some((x) => /^Your board, playing now/.test(x)) && names.boards.some((x) => /^Pip's board$/.test(x)) && names.imgs, 'the little pictures of a board\'s counts are said in words; each board says whose it is and who is playing; a Pet\'s drawing is not read twice', { counts: names.counts, boards: names.boards });
		// (an audit of every screen, 2026-12-10) a board's counts are drawn icons, not emoji, and are not as loud as its painter's name
		const cnt = await t.page.evaluate(() => { const c = document.querySelector('.rp-me .rp-counts'), parts = [...c.querySelectorAll('.rp-count')], fs = (e) => parseFloat(getComputedStyle(e).fontSize); return { kinds: parts.map((x) => x.className.replace('rp-count ', '')).join(), icons: parts.filter((x) => { const i = x.querySelector('svg.rp-ico'); return i && i.getBoundingClientRect().width >= 12; }).length, text: c.textContent.replace(/\s+/g, ' ').trim(), emoji: /[\u{1F000}-\u{1FFFF}\u270B]/u.test(c.textContent), num: fs(c.querySelector('b')), name: fs(document.querySelector('.rp-me .rp-board-head .rp-seatname')), hidden: parts.every((x) => x.querySelector('svg').getAttribute('aria-hidden') === 'true') }; });
		A(cnt.kinds === 'k-canvas,k-deck,k-hand,k-scrap' && cnt.icons === 4 && !cnt.emoji && /^\d\/3\d+$/.test(cnt.text) && cnt.num < cnt.name && cnt.hidden, 'a board\'s 4 counts each have a drawn icon (no emoji: they differ from device to device), smaller than the painter\'s name, hidden from a screen reader (the line is said in words)', cnt);
		// what happens is spoken
		const said = await t.page.evaluate(async () => { const g = window.__rpets, a = g.R.legal(g.M.S, 'a').find((x) => x.t === 'paint'); await g.act(a); await new Promise((r) => setTimeout(r, 300)); const l = document.getElementById('rp-live'); return l ? { text: l.textContent, live: l.getAttribute('aria-live'), box: l.getBoundingClientRect().width, feed: document.querySelector('.rp-feed .rp-line').textContent.trim() } : null; });
		A(said && said.live === 'polite' && /You painted .+ (red|orange|yellow|green|blue|purple|white|black)/.test(said.text) && said.text.includes(said.feed) && said.box <= 2, 'a paint is spoken as it happens: the log\'s own line, in a live region that is not seen', said);
		// a card picked: the swatches it can paint are things to press, and say what pressing would do
		const pick = await t.page.evaluate(() => { const g = window.__rpets; g.M.S.used = {}; g.refresh(); const c = document.querySelector('.rp-hand .rp-card'); c.click(); const c2 = document.querySelector('.rp-hand .rp-card.is-sel'), tg = [...document.querySelectorAll('.rp-sym.is-target')]; return { card: c2 && c2.getAttribute('aria-label'), pressed: c2 && c2.getAttribute('aria-pressed'), n: tg.length, roles: tg.every((s) => s.getAttribute('role') === 'button' && s.tabIndex === -1), labels: tg.map((s) => s.getAttribute('aria-label')) }; });
		A(pick.pressed === 'true' && /picked/.test(pick.card) && pick.n >= 2 && pick.roles && pick.labels.every((x) => /^Paint .+'s (red|orange|yellow|green|blue|purple|white|black) swatch: it would be /.test(x)), 'a card picked says so; each swatch it can paint is a button that says what painting it would make', pick);
		// the ring the keyboard moves is the page's focus
		A(await t.walkTo((f) => !!f.sym && f.target), 'the keyboard ring reaches a swatch that can be painted');
		const foc = await t.page.evaluate(() => { const a = document.activeElement, r = document.querySelector('[data-focus]'); return { same: a === r, label: a && a.getAttribute('aria-label'), outline: a && getComputedStyle(a).outlineStyle }; });
		A(foc.same && /^Paint /.test(foc.label), 'the ring is the page\'s real focus: a screen reader reads the swatch the ring lands on', foc);
		await t.key('KeyX', 150);
		// "Your turn" interrupts
		const turn = await t.page.evaluate(async () => { const g = window.__rpets; await g.act({ t: 'pass' }); for (let i = 0; i < 80; i++) { await new Promise((r) => setTimeout(r, 150)); if (g.view().cur === 'a' && document.getElementById('rp-live-now')) break; } const l = document.getElementById('rp-live-now'); return l ? { text: l.textContent, live: l.getAttribute('aria-live') } : null; });
		A(turn && turn.text === 'Your turn' && turn.live === 'assertive', 'when the turn comes back it is said at once: "Your turn"', turn);
		// OPTIONS: from the menu in a match
		await t.click('.b-menu'); await sleep(200);
		A(await t.page.evaluate(() => { const m = document.querySelector('.rp-modal'); return m.getAttribute('role') === 'dialog' && m.getAttribute('aria-modal') === 'true' && !!document.querySelector('.b-look-m'); }), 'the match menu is a dialog, and has Options');
		await t.click('.b-look-m'); await sleep(200);
		const size = () => t.page.evaluate(() => { const f = (q) => parseFloat(getComputedStyle(document.querySelector(q)).fontSize); return { info: f('.rp-info'), hint: f('.rp-hint'), pass: f('.b-pass'), counts: f('.rp-counts') }; });
		const s0 = await size();
		const opt = await t.page.evaluate(() => { const m = document.querySelector('.rp-look'); return { role: m.getAttribute('role'), label: m.getAttribute('aria-label'), rows: m.querySelectorAll('.rp-look-row').length, groups: [...m.querySelectorAll('[role="group"]')].map((g) => g.getAttribute('aria-label')), pressed: [...m.querySelectorAll('[aria-pressed="true"]')].map((b) => b.textContent) }; });
		A(opt.role === 'dialog' && opt.label === 'Options' && opt.rows === 4 && opt.groups.join() === 'Text size,High contrast,Less motion,Letters on swatches' && opt.pressed.join() === 'Normal,Off,Off,Off', 'Options: text size, high contrast, less motion, letters on swatches; each a named group whose choice says it is pressed', opt);
		await t.click('.b-look-text-2'); await sleep(200);
		const s2 = await size();
		A(s2.info >= s0.info * 1.3 && s2.hint >= s0.hint * 1.3 && s2.pass >= s0.pass * 1.3 && s2.counts >= s0.counts * 1.3 && await t.page.evaluate(() => document.documentElement.dataset.text === '2' && document.querySelector('.b-look-text-2').getAttribute('aria-pressed') === 'true'), 'Larger: the words on panels, buttons, the hint and the counts are a third bigger', { s0, s2 });
		await t.click('.b-look-contrast-1'); await sleep(200);
		const hc = await t.page.evaluate(() => { const cs = getComputedStyle(document.body), rgb = (s) => s.match(/[\d.]+/g).slice(0, 3).map(Number); return { paper: rgb(cs.backgroundColor), ink: rgb(cs.color), blots: [...document.querySelectorAll('.rp-studio i')].filter((i) => getComputedStyle(i).display !== 'none').length, pet: parseFloat(getComputedStyle(document.querySelector('.rp-pet')).borderTopWidth), muted: rgb(getComputedStyle(document.querySelector('.rp-counts')).color) }; });
		A(hc.paper.join() === '255,255,255' && hc.ink.join() === '0,0,0' && hc.blots === 0 && hc.pet >= 4, 'High contrast: black on white, no paint behind the game, heavier lines round the Pets', hc);
		await t.click('.b-look-still-1'); await t.click('.b-look-letters-1'); await sleep(200);
		await t.click('.b-look-done'); await sleep(300);
		const st = await t.page.evaluate(() => { const g = window.__rpets, pill = document.querySelector('.rp-turnpill'), sym = document.querySelector('.rp-sym'), card = document.querySelector('.rp-hand .rp-card'); return { look: g.look(), ink: g.ink.on(), anim: pill && getComputedStyle(pill).animationName, letter: getComputedStyle(sym, '::after').content, want: '"' + sym.dataset.l + '"', cardLetter: getComputedStyle(card, '::after').content, cardWant: '"' + card.dataset.c + '"', saved: JSON.parse(localStorage.getItem('magepunk_rpets_v1')).look, table: !!document.querySelector('.rp-table') }; });
		A(st.look.still && st.ink === false && st.anim === 'none', 'Less motion: the flying paint is off and nothing on the table is animated', st);
		A(st.look.letters && st.letter === st.want && st.cardLetter === st.cardWant, 'Letters on swatches: each swatch and each card in hand wears its color\'s letter', st);
		A(st.table && JSON.stringify(st.saved) === JSON.stringify({ text: 2, contrast: true, still: true, letters: true }), 'Done goes back to the match; the choices are kept on this device', st.saved);
		// with the biggest words nothing leaves the screen, and what is hidden can be scrolled to
		const fit = await t.page.evaluate(() => { const T = document.querySelector('.rp-table'), b = (q) => document.querySelector(q).getBoundingClientRect(), p = b('.b-pass'), h = b('.rp-hand'); return { hscroll: document.documentElement.scrollWidth > innerWidth + 1, pass: p.right <= innerWidth + 1 && p.left >= 0, hand: h.right <= innerWidth + 1, scrolls: getComputedStyle(T).overflowY }; });
		A(!fit.hscroll && fit.pass && fit.hand && fit.scrolls === 'auto', 'with the biggest words: no sideways scroll, my hand and Pass are still across the screen, and the table can be scrolled', fit);
		// they are still there after the page is loaded again
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready(); await sleep(300);
		A(await t.page.evaluate(() => { const d = document.documentElement; return d.dataset.text === '2' && d.classList.contains('rp-contrast') && d.classList.contains('rp-still') && d.classList.contains('rp-letters') && !!document.querySelector('.b-look'); }), 'loaded again: the Options are as they were left (and the menu has Options too)');
		await t.click('.b-look'); await sleep(200);
		for (const q of ['.b-look-text-0', '.b-look-contrast-0', '.b-look-still-0', '.b-look-letters-0']) await t.click(q);
		await t.click('.b-look-done'); await sleep(200);
		A(await t.page.evaluate(() => { const d = document.documentElement; return d.dataset.text === '0' && !d.classList.contains('rp-contrast') && !d.classList.contains('rp-still') && !d.classList.contains('rp-letters') && window.__rpets.ink.on() === true && !document.querySelector('.rp-look-bg'); }), 'all put back: the game looks as it did, and the paint flies again');
		A(!t.errors.length, 'for every painter: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// a finger: what is pressed is big enough to press
	{
		const t = await open({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await t.ready(); await start(t); await sleep(400);
		const tap = await t.page.evaluate(() => {
			const coarse = matchMedia('(pointer: coarse)').matches, hgt = (q) => [...document.querySelectorAll(q)].map((e) => Math.round(e.getBoundingClientRect().height));
			document.querySelector('.rp-hand .rp-card').click();
			const s = document.querySelector('.rp-sym.is-target'), r = s.getBoundingClientRect(), b = getComputedStyle(s, '::before');
			const area = { w: r.width - parseFloat(b.left) - parseFloat(b.right), h: r.height - parseFloat(b.top) - parseFloat(b.bottom) };
			// (a tap a little outside the swatch's circle, inside its touch area, is still a tap on it)
			const hit = document.elementFromPoint(r.left + r.width / 2, r.bottom + 8);
			return { coarse, btns: hgt('.rp-bar .btn, .rp-top .btn'), sym: Math.round(r.width), area, hit: !!hit && (hit === s || s.contains(hit)), scroll: document.documentElement.scrollWidth > innerWidth + 1 };
		});
		A(tap.coarse && tap.btns.length >= 2 && tap.btns.every((x) => x >= 44), 'a phone: every button on the table is 44px tall or more', tap);
		A(tap.sym < 30 && tap.area.w >= 28 && tap.area.h >= 40 && tap.hit && !tap.scroll, 'a swatch that can be painted keeps its size, but the area a finger can tap it by is bigger (a tap just under it still lands on it)', tap);
		await t.ctx.close();
	}
	// ---------------- THE FIRST MATCH (polish step 7): a scripted lesson that teaches by doing
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready();
		const save0 = await t.page.evaluate(() => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.menu(); const b = [...document.querySelectorAll('.rp-menu .btn')]; return { first: b[0].className, text: b[0].textContent }; });
		A(/b-learn/.test(save0.first) && /green/.test(save0.first) && /Learn to Play/.test(save0.text) && /start here/.test(save0.text), 'a new painter: "Learn to Play" is the first button of the menu, and says to start here', save0);
		await t.click('.b-learn'); await sleep(400);
		const coach = () => t.page.evaluate(() => { const c = document.querySelector('.rp-coach'), g = window.__rpets; if (!c) return null; const r = c.getBoundingClientRect(); return { step: c.dataset.step, say: c.querySelector('.rp-coach-say').textContent, head: c.querySelector('.rp-coach-head').textContent, next: !!c.querySelector('.b-coach-next'), show: !!c.querySelector('.b-coach-show'), skip: !!c.querySelector('.b-coach-skip'), spots: [...document.querySelectorAll('.rp-coach-spot')].map((e) => e.dataset.uid || e.dataset.spot || e.dataset.sym || e.dataset.c || e.className.split(' ')[0]), learn: g.learn(), n: g.view().n, inWin: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, role: c.getAttribute('role') }; });
		const c0 = await coach();
		A(c0 && c0.step === 'welcome' && /step 1 of 9/.test(c0.head) && /3 of your Pets onto the Canvas/.test(c0.say) && c0.next && !c0.show && c0.skip && c0.inWin && c0.role === 'status', 'the lesson opens: the coach\'s card (on screen) says the aim, with Next and Skip', c0);
		// nothing but what the coach asks is played
		await t.page.evaluate(() => window.__rpets.act({ t: 'pass' })); await sleep(200);
		const c1 = await coach();
		A(c1.step === 'welcome' && c1.n === c0.n && c1.learn.nudges === 1 && await t.page.evaluate(() => { const x = document.querySelector('.rp-toast'); return !!x && !x.hidden && /coach/.test(x.textContent); }), 'a Pass now is not played: the coach says to do what it asks', c1);
		await t.click('.b-coach-next'); await sleep(200);
		const c2 = await coach();
		A(c2.step === 'move' && /step 2 of 9/.test(c2.head) && /Sunset/.test(c2.say) && c2.show && !c2.next && c2.spots.includes('a0') && c2.spots.includes('O'), 'Next: move Sunset. Sunset and the orange spot are ringed, and "Show me" is offered', c2);
		// done by hand: Sunset dragged onto her spot
		const mid = (q) => t.page.evaluate((q) => { const r = document.querySelector(q).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, q);
		const from = await mid('.rp-pet[data-uid="a0"]'), to = await mid('.rp-cspot[data-spot="O"]');
		await t.page.mouse.move(from.x, from.y + 20); await t.page.mouse.down(); await t.page.mouse.move(to.x, to.y, { steps: 8 }); await t.page.mouse.up(); await sleep(400);
		const c3 = await coach();
		A(c3.step === 'paint' && (await t.V()).canvas.O.join() === 'a0' && /red card/.test(c3.say) && c3.spots.includes('R') && c3.spots.includes('a1:0'), 'Sunset dragged to the orange spot: the lesson moves on to the paint (the red card and Furball\'s green swatch are ringed)', c3);
		// a paint that is not the one asked for (the red card on her other swatch) is not played
		await t.page.evaluate(() => { const g = window.__rpets, S = g.M.S; return g.act({ t: 'paint', pet: 'a1', slot: 1, card: S.players[0].hand.find((id) => S.cards[id].c === 'R') }); }); await sleep(200);
		A((await coach()).step === 'paint' && (await t.V()).pets.a1.colors.join('') === 'GB', 'the red card on Furball\'s other swatch is not what was asked: it is not played');
		// "Show me" does the step
		await t.click('.b-coach-show'); await sleep(400);
		A((await coach()).step === 'pass' && (await t.V()).pets.a1.colors.join('') === 'RB', '"Show me" paints it for me: Furball is red + blue');
		await t.click('.b-pass'); await sleep(300);
		const c4 = await coach();
		A(/Pip's turn/.test(c4.say) && !c4.show && c4.spots.length === 0, 'I pass: while Pip plays the coach says what he is doing (nothing to press)', c4);
		A(await waitFor(async () => (await coach()).step === 'move2' && (await t.V()).cur === 'a', 8000) && (await t.V()).canvas.G.join() === 'b1', 'Pip moves Narbubble onto the green spot and passes, as written; it is my turn again');
		for (const want of ['paint2', 'throw']) { await t.click('.b-coach-show'); await sleep(400); A((await coach()).step === want, 'Show me: on to "' + want + '"'); }
		await t.page.evaluate(() => { window.__rpThrowMs = 900; });
		await t.click('.b-coach-show'); await sleep(350);
		const air = await t.page.evaluate(() => ({ flight: !!document.querySelector('.rp-flight'), say: document.querySelector('.rp-coach-say').textContent, spots: document.querySelectorAll('.rp-coach-spot').length }));
		A(air.flight && /4 seconds/.test(air.say) && /Newspaper/.test(air.say) && air.spots === 0, 'the throw is in the air: the coach says what its 4 seconds are for', air);
		await t.page.evaluate(() => { window.__rpThrowMs = 1; });
		A(await waitFor(async () => { const c = await coach(); return c && c.step === 'power' && (await t.V()).cur === 'a'; }, 10000), 'it lands, Narbubble is wiped out, Pip passes: my third turn');
		A((await t.page.evaluate(() => window.__rpets.view().players[1].wiped)).includes('b1'), 'Narbubble was wiped out by the clash');
		await t.click('.b-coach-show'); await sleep(500);
		const c5 = await coach();
		A(c5.step === 'win' && (await t.V()).hand.length === 4 && await t.page.evaluate(() => { const s = document.querySelector('.rp-showcase'); return !!s && /Four Seasons/.test(s.textContent); }), 'the green on Seven Sisters fires Four Seasons (shown big): 4 cards in hand, and the last step is to move her', c5);
		const before = await t.page.evaluate(() => { const s = JSON.parse(localStorage.getItem('magepunk_rpets_v1') || '{}'); return { run: s.run || null, learned: !!s.learned, stats: s.stats || null, replays: (JSON.parse(localStorage.getItem('magepunk_rpets_replays_v1') || '[]') || []).length, stars: window.__rpets.wallet() }; });
		A(!before.run && !before.learned, 'the lesson is not saved as a match to continue', before);
		await t.click('.b-coach-show');
		A(await waitFor(() => t.has('.rp-learn-end'), 6000), 'Seven Sisters moves to the green spot: 3 on the Canvas, the lesson is won');
		const end = await t.page.evaluate(() => { const m = document.querySelector('.rp-learn-end'), s = JSON.parse(localStorage.getItem('magepunk_rpets_v1') || '{}'); return { text: m.textContent, again: !!m.querySelector('.b-again'), watch: !!m.querySelector('.b-watch'), run: s.run || null, learned: !!s.learned, stats: s.stats || null, replays: (JSON.parse(localStorage.getItem('magepunk_rpets_replays_v1') || '[]') || []).length, stars: window.__rpets.wallet(), coach: document.querySelector('.rp-coach').dataset.step }; });
		A(/You win/.test(end.text) && /paint, move, throw/.test(end.text) && end.again && !end.watch && end.coach === 'done', 'the end says I can play now and offers a Quick Match (no replay to watch)', end);
		A(end.learned && !end.run && JSON.stringify(end.stats) === JSON.stringify(before.stats) && end.replays === before.replays && end.stars === before.stars, 'a lesson is not a match: it is marked as learned, and makes no replay, no tally and no stars', end);
		await t.click('.b-menu-end'); await sleep(300);
		const menu2 = await t.page.evaluate(() => { const b = [...document.querySelectorAll('.rp-menu .btn')].filter((x) => !x.classList.contains('b-look')); return { first: b[0].className, last: b[b.length - 1].className, lastText: b[b.length - 1].textContent }; });
		A(!/b-learn/.test(menu2.first) && /b-learn/.test(menu2.last) && /grey/.test(menu2.last) && /again/.test(menu2.lastText), 'back at the menu: "Learn to Play" has gone to the end (before Options), to take again', menu2);
		// Skip leaves it; a match waiting under Continue is not touched by a lesson
		await t.page.evaluate((setup) => { window.__rpets.startLocal(setup, { mode: 'quick' }); }, SETUP); await sleep(300);
		const kept = await t.page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('magepunk_rpets_v1')).run));
		await t.page.evaluate(() => window.__rpets.menu()); await sleep(200);
		await t.click('.b-learn'); await sleep(300); await t.click('.b-coach-next'); await sleep(200); await t.click('.b-coach-show'); await sleep(300);
		await t.click('.b-coach-skip'); await sleep(300);
		A(await t.has('.b-resume') && !(await t.has('.rp-coach')) && await t.page.evaluate((kept) => JSON.stringify(JSON.parse(localStorage.getItem('magepunk_rpets_v1')).run) === kept, kept), 'Skip goes back to the menu; my own match still waits under Continue, as it was');
		A(!t.errors.length, 'the first match: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// the lesson on a phone: the coach is at the top of the table, on screen, and my hand is not under it
	{
		const t = await open({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await t.ready();
		await t.page.evaluate(() => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLearn(); }); await sleep(400);
		await t.page.evaluate(() => document.querySelector('.b-coach-next').click()); await sleep(300);
		const ph = await t.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), c = b('.rp-coach'), hand = b('.rp-hand'), show = b('.b-coach-show'); return { top: Math.round(c.top), bottom: Math.round(c.bottom), w: Math.round(c.width), hand: Math.round(hand.top), showH: Math.round(show.height), inWin: c.top >= 0 && c.right <= innerWidth + 1, scroll: document.documentElement.scrollWidth > innerWidth + 1, font: parseFloat(getComputedStyle(document.querySelector('.rp-coach-say')).fontSize) }; });
		A(ph.inWin && ph.bottom < ph.hand && ph.w >= 300 && !ph.scroll && ph.font >= 14, 'a phone: the coach is at the top of the table, on screen, above my hand, in type of 14px or more', ph);
		await t.ctx.close();
	}
	// ---------------- SEE IT BEFORE YOU DO IT (polish step 6): what the swatch under the pointer would become
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		const at = (q) => t.page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, q);
		A(await t.page.evaluate(() => window.__rpets.outcome('a0', 0) === null), 'nothing picked: there is nothing to foresee');
		// a card that makes a blend with a Canvas spot, and one that clashes, put in my hand (Furball is green + blue)
		const set = await t.page.evaluate(() => {
			const g = window.__rpets, S = g.M.S, R = g.R, P = R.playerOf(S, 'a'), take = (c) => { const id = P.deck.find((x) => S.cards[x].c === c) || P.hand.find((x) => S.cards[x].c === c); if (P.deck.includes(id)) { P.deck.splice(P.deck.indexOf(id), 1); P.hand.push(id); } return id; };
			const cs = R.view(S, 'a').pets.a1.colors, yellow = take('Y'), orange = take('O'), red = take('R');
			g.refresh();
			return { cs, yellow, orange, red };
		});
		A(set.cs.join('') === 'GB', 'Furball is green + blue', set.cs);
		// yellow over her green: yellow + blue = Green, a Canvas spot
		await t.click(`.rp-card[data-card="${set.yellow}"]`);
		const s0 = await at('.rp-sym[data-sym="a1:0"]');
		await t.page.mouse.move(s0.x + 90, s0.y - 90); await t.page.mouse.move(s0.x, s0.y, { steps: 5 }); await sleep(150);
		const good = await t.page.evaluate(() => { const g = window.__rpets, b = document.querySelector('.rp-outcome'), o = g.outcome('a1', 0), m = g.R.mix('Y', 'B', g.view().opts, g.view().rev); if (!b) return { none: true, o }; const r = b.getBoundingClientRect(), s = document.querySelector('.rp-sym[data-sym="a1:0"]').getBoundingClientRect(); return { o, mix: [m.name, m.cs], text: b.textContent, blend: b.dataset.blend, cls: b.className, dots: b.querySelectorAll('.rp-out-mix .rp-dot .rp-shape').length, pe: getComputedStyle(b).pointerEvents, inWin: r.left >= 0 && r.top >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, clear: r.bottom <= s.top || r.top >= s.bottom, would: [...document.querySelectorAll('.rp-cspot.is-would')].map((e) => e.dataset.spot), n: g.view().n }; });
		A(!good.none && good.o.name === good.mix[0] && good.blend === good.mix[0] && good.o.spots.join() === good.mix[1].join() && good.o.spots.join() === 'G' && !good.o.wipe, 'yellow over Furball\'s green: it is foreseen as the rules would mix it (yellow + blue, the green spot)', good);
		A(/could go to the/.test(good.text) && /green/.test(good.text) && good.dots === 2 && /good/.test(good.cls) && good.would.join() === 'G', 'the bubble shows the 2 swatches and the blend, says it could go to the green spot, and that spot lights up on the Canvas', good);
		A(good.pe === 'none' && good.inWin && good.clear, 'the bubble takes no clicks, is on the screen, and does not cover the swatch', good);
		// the pointer leaves: it goes; nothing was played by looking
		await t.page.mouse.move(40, 420, { steps: 3 }); await sleep(120);
		A(await t.page.evaluate((n) => !document.querySelector('.rp-outcome') && !document.querySelector('.rp-cspot.is-would') && window.__rpets.view().n === n, good.n), 'the pointer moves off: the bubble and the lit spot go; looking played nothing');
		// orange over her green: orange + blue clash
		await t.click(`.rp-card[data-card="${set.orange}"]`);
		await t.page.mouse.move(s0.x + 90, s0.y - 90); await t.page.mouse.move(s0.x, s0.y, { steps: 5 }); await sleep(150);
		const bad = await t.page.evaluate(() => { const b = document.querySelector('.rp-outcome'), o = window.__rpets.outcome('a1', 0); return b ? { o, text: b.textContent, cls: b.className, would: document.querySelectorAll('.rp-cspot.is-would').length } : { none: true, o }; });
		A(!bad.none && bad.o.wipe && /wipe/.test(bad.cls) && /wiped out/.test(bad.text) && /Clash/.test(bad.text) && bad.would === 0, 'orange over her green (orange + blue clash): the bubble warns that Furball would be wiped out, and no spot lights', bad);
		// red over her blue: green + red clash too; red over her green: red + blue, a blend with no spot (Magenta)
		await t.click(`.rp-card[data-card="${set.red}"]`);
		await t.page.mouse.move(s0.x + 90, s0.y - 90); await t.page.mouse.move(s0.x, s0.y, { steps: 5 }); await sleep(150);
		const none = await t.page.evaluate(() => { const b = document.querySelector('.rp-outcome'), o = window.__rpets.outcome('a1', 0); return b ? { o, text: b.textContent, blend: b.dataset.blend } : { none: true, o }; });
		A(!none.none && !none.o.wipe && (none.o.spots.length ? /could go to/.test(none.text) : /No Canvas spot/.test(none.text)) && none.blend === none.o.name, 'red over her green: the bubble names the blend (' + (none.blend || '?') + ') and says whether a Canvas spot is that blend', none);
		await t.page.mouse.move(40, 420, { steps: 3 });
		await t.key('KeyX', 150);
		// in a drag: the swatch aimed at says it
		const c0 = await at(`.rp-card[data-card="${set.yellow}"]`);
		await t.page.mouse.move(c0.x, c0.y); await t.page.mouse.down(); await t.page.mouse.move(s0.x, s0.y, { steps: 8 }); await sleep(150);
		A(await t.page.evaluate(() => { const b = document.querySelector('.rp-outcome'); return !!b && b.dataset.sym === 'a1:0' && document.querySelector('.rp-cspot[data-spot="G"]').classList.contains('is-would'); }), 'in a drag: the swatch aimed at says what it would become');
		await t.page.mouse.move(40, 420, { steps: 4 }); await t.page.mouse.up(); await sleep(200);
		A(await t.page.evaluate(() => !document.querySelector('.rp-outcome') && !document.querySelector('.rp-cspot.is-would')), 'the drag let go on nothing: the bubble goes with it');
		// the keyboard: the swatch the ring is on says it
		await t.walkTo((f) => f.card === set.yellow); await t.key('KeyZ', 200);
		A(await t.walkTo((f) => f.sym === 'a1:0' && f.target), 'the keyboard ring reaches Furball\'s green with the yellow card picked');
		A(await t.page.evaluate(() => { const b = document.querySelector('.rp-outcome'); return !!b && b.dataset.sym === 'a1:0' && /could go to the/.test(b.textContent) && b.getAttribute('role') === 'status'; }), 'the swatch the ring is on says what it would become (keyboard and controller see it too)');
		A(!t.errors.length, 'see it before you do it: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- DRAG AND AIM (polish step 5): a card dragged onto a swatch paints it, an arrow of the paint follows
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		const mid = (q) => t.page.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, q);
		const plan = await t.page.evaluate(() => { const g = window.__rpets, S = g.M.S, a = g.R.legal(S, 'a').find((x) => x.t === 'paint'); return { card: a.card, sym: a.pet + ':' + a.slot, pet: a.pet, slot: a.slot, c: S.cards[a.card].c, hex: g.R.COLOR_HEX[S.cards[a.card].c] }; });
		const look0 = await t.page.evaluate((plan) => { const g = window.__rpets, el = document.querySelector(`.rp-table .rp-pet[data-uid="${plan.pet}"]`); return { hue: g.view().pets[plan.pet].hue, bg: getComputedStyle(el).backgroundColor, n: g.lookFx.blended[plan.pet] || 0 }; }, plan);
		const from = await mid(`.rp-card[data-card="${plan.card}"]`);
		await t.page.mouse.move(from.x, from.y); await t.page.mouse.down();
		await t.page.mouse.move(from.x - 3, from.y - 3);
		A(await t.page.evaluate(() => { const d = window.__rpets.drag; return !!d && !d.on && !window.__rpets.sel; }), 'a press that has not moved is not a drag yet');
		await t.page.mouse.move(from.x - 120, from.y - 160, { steps: 6 });
		const mid1 = await t.page.evaluate((plan) => { const g = window.__rpets, a = document.querySelector('.rp-aim'), cs = a && getComputedStyle(a); return { drag: g.drag, sel: g.sel, shown: !!a && cs.display !== 'none', pe: cs && cs.pointerEvents, paint: a && a.style.getPropertyValue('--c'), d: a && a.querySelector('.rp-aim-paint').getAttribute('d'), head: a && a.querySelector('.rp-aim-head').getAttribute('points').split(' ').length, glow: document.querySelector(`.rp-sym[data-sym="${plan.sym}"]`).classList.contains('is-target'), onTarget: a && a.classList.contains('on-target'), body: document.body.classList.contains('rp-dragging') }; }, plan);
		A(mid1.drag && mid1.drag.on && mid1.drag.kind === 'card' && mid1.sel && mid1.sel.card === plan.card && mid1.glow, 'dragged 10px or more: the card is picked and the swatches it can paint glow', mid1);
		A(mid1.shown && mid1.pe === 'none' && mid1.paint === plan.hex && /^M[\d.]+ [\d.]+Q/.test(mid1.d) && mid1.head === 3 && !mid1.onTarget && mid1.body, 'an arrow of that paint runs from the card to the pointer (a curve with a head; it takes no clicks)', mid1);
		const to = await mid(`.rp-sym[data-sym="${plan.sym}"]`);
		await t.page.mouse.move(to.x, to.y, { steps: 8 });
		A(await t.page.evaluate((plan) => document.querySelector(`.rp-sym[data-sym="${plan.sym}"]`).classList.contains('is-aim') && document.querySelector('.rp-aim').classList.contains('on-target') && document.querySelectorAll('.is-aim').length === 1, plan), 'over a swatch it can paint: that swatch (and no other) is aimed at, and the arrow is whole');
		await t.page.mouse.up(); await sleep(400);
		// (the painted Pet's card: it takes its new blend's color, and the color it had washes off it)
		{
			const bl = await t.page.evaluate((plan, b) => { const g = window.__rpets, V = g.view(), el = document.querySelector(`.rp-table .rp-pet[data-uid="${plan.pet}"]`), fx = el.querySelector('.rp-blendfx'); return { hueWas: b.hue, hue: V.pets[plan.pet].hue, cardHue: el.style.getPropertyValue('--hue'), bgWas: b.bg, bg: getComputedStyle(el).backgroundColor, counted: (g.lookFx.blended[plan.pet] || 0) - b.n, fx: !!fx, fxWas: fx ? fx.style.getPropertyValue('--hue-was') : null, fxPe: fx ? getComputedStyle(fx).pointerEvents : null, fxAnim: fx ? getComputedStyle(fx).animationName : null }; }, plan, look0);
			if (bl.hue !== bl.hueWas) A(bl.cardHue === bl.hue && bl.bg !== bl.bgWas && bl.counted === 1 && bl.fx && bl.fxWas === bl.hueWas && bl.fxPe === 'none' && bl.fxAnim === 'rp-blendfx', 'the Pet just painted wears its new blend: her card changes color, and the color it had washes off it (it takes no clicks)', bl);
			else A(bl.counted === 0 && !bl.fx && bl.bg === bl.bgWas, 'that paint left her blend as it was: her card keeps its color, and nothing washes over it', bl);
		}
		const done = await t.page.evaluate((plan) => { const g = window.__rpets, V = g.view(), a = document.querySelector('.rp-aim'); return { used: !!V.used.paint, color: V.pets[plan.pet].colors[plan.slot], inHand: V.players[0].hand.some((c) => c.id === plan.card), arrow: !!a && getComputedStyle(a).display !== 'none', drag: g.drag, sel: g.sel, body: document.body.classList.contains('rp-dragging') }; }, plan);
		A(done.used && done.color === plan.c && !done.inHand && !done.arrow && !done.drag && !done.sel && !done.body, 'let go on it: the swatch is painted with that card, and the arrow is gone', done);
		// let go on nothing: nothing is played
		await start(t); await sleep(400);
		const plan2 = await t.page.evaluate(() => { const g = window.__rpets, a = g.R.legal(g.M.S, 'a').find((x) => x.t === 'paint'); return { card: a.card, n: g.view().n }; });
		const f2 = await mid(`.rp-card[data-card="${plan2.card}"]`);
		await t.page.mouse.move(f2.x, f2.y); await t.page.mouse.down(); await t.page.mouse.move(40, 420, { steps: 8 }); await t.page.mouse.up(); await sleep(300);
		const miss = await t.page.evaluate(() => { const g = window.__rpets, V = g.view(), a = document.querySelector('.rp-aim'); return { n: V.n, used: V.used, sel: g.sel, arrow: !!a && getComputedStyle(a).display !== 'none', targets: document.querySelectorAll('.is-target').length }; });
		A(miss.n === plan2.n && !miss.used.paint && !miss.sel && !miss.arrow && miss.targets === 0, 'a card dragged and let go on nothing: nothing is played, nothing stays picked', miss);
		// a plain click still picks (the keyboard, a controller and a tap play as before)
		await t.click(`.rp-card[data-card="${plan2.card}"]`);
		A(await t.page.evaluate((id) => { const g = window.__rpets; return !!g.sel && g.sel.card === id && !g.drag; }, plan2.card), 'a click on a card still picks it');
		await t.key('KeyX', 150);
		// a Pet dragged onto its Canvas spot moves there
		const pet = await mid('.rp-pet[data-uid="a0"]');
		await t.page.mouse.move(pet.x, pet.y + 20); await t.page.mouse.down(); await t.page.mouse.move(pet.x, pet.y - 60, { steps: 4 });
		A(await t.page.evaluate(() => document.querySelector('.rp-cspot[data-spot="O"]').classList.contains('is-dest') && window.__rpets.drag.kind === 'pet'), 'Sunset dragged: her orange spot on the Canvas glows');
		const spot = await mid('.rp-cspot[data-spot="O"]');
		await t.page.mouse.move(spot.x, spot.y, { steps: 8 });
		A(await t.page.evaluate(() => document.querySelector('.rp-cspot[data-spot="O"]').classList.contains('is-aim')), 'over the spot: it is aimed at');
		await t.page.mouse.up(); await sleep(400);
		A(await t.page.evaluate(() => { const V = window.__rpets.view(); return V.canvas.O.join() === 'a0' && !!V.used.move; }), 'let go on it: Sunset moves to the orange spot');
		// (the Pet card itself went there: it glided from her Palette spot to the Canvas, and was counted as Sunset's move)
		{ const gl = await t.page.evaluate(() => ({ a0: window.__rpets.lookFx.moved.a0 || 0, n: window.__rpets.lookFx.glides })); A(gl.a0 >= 1 && gl.n >= 1, 'her card glides from the Palette to the orange spot (a Pet card that moves is shown moving, like a color card)', gl); }
		// the log: a line about a color starts with its swatch
		await t.page.evaluate(async () => { const g = window.__rpets, a = g.R.legal(g.M.S, 'a').find((x) => x.t === 'paint'); await g.act(a); });
		await sleep(300);
		A(await t.page.evaluate(() => { const l = [...document.querySelectorAll('.rp-feed .rp-line')]; return l.length >= 2 && l.some((x) => x.classList.contains('t-paint') && !!x.querySelector('.rp-dot .rp-shape')) && l.some((x) => x.classList.contains('t-move') && !x.querySelector('.rp-dot')); }), 'the log: the line of a paint starts with that swatch (its color and shape); a move has none');
		// (regression; the game's maker, 2026-12-12: "yellow bar highlighting current move does not resize to fit the text when
		// text exceeds 1 line". The mark was one band across the bottom of the newest line's whole block: with the line wrapped
		// to 2, its second line was all yellow and its first had none. It is on the words now, a stroke under each line.)
		const mark = await t.page.evaluate(() => {
			const feed = document.querySelector('.rp-feed'), row = feed.querySelector('.rp-line'), m = row.querySelector('.rp-mark');
			feed.style.width = '110px'; feed.style.maxWidth = '110px'; feed.style.flex = 'none';   // (narrow, so the newest line wraps)
			const lines = m ? [...m.getClientRects()].filter((r) => r.width > 2) : [], tops = [...new Set(lines.map((r) => Math.round(r.top)))];
			const rowBg = getComputedStyle(row).backgroundImage, markBg = m ? getComputedStyle(m).backgroundImage : '', rr = row.getBoundingClientRect();
			const out = { hasMark: !!m, wrapped: tops.length, rowBg, marked: /gradient/.test(markBg), rowH: Math.round(rr.height), lineH: lines.length ? Math.round(lines[0].height) : 0, within: lines.every((r) => r.left >= rr.left - 1 && r.right <= rr.right + 1), older: [...feed.querySelectorAll('.rp-line')].slice(1).every((x) => getComputedStyle(x.querySelector('.rp-mark')).backgroundImage === 'none') };
			feed.style.width = ''; feed.style.maxWidth = ''; feed.style.flex = '';
			return out;
		});
		A(mark.hasMark && mark.wrapped >= 2 && mark.rowBg === 'none' && mark.marked && mark.rowH > mark.lineH * 1.6 && mark.within && mark.older, 'the newest line of the log, wrapped to ' + mark.wrapped + ' lines: the yellow mark is under the words of each line (not one band across the block), and only the newest line has it', mark);
		// A PET'S CARD WEARS ITS BLEND, AND A PET CARD GLIDES TO WHERE IT MOVES (the game's maker, 2026-12-12: "Cards should change
		// color depending on their blend"; "Can pet cards be animated like color cards to show where they move from?"; built on the
		// owner's say, 2026-12-13). Every Pet card on the table is tinted with its blend's color, and no two blends tint alike.
		const tint = await t.page.evaluate(() => {
			const g = window.__rpets, V = g.view(), cards = [...document.querySelectorAll('.rp-table .rp-pet[data-uid]')];
			const probe = document.createElement('div'); probe.style.background = 'var(--card)'; document.body.appendChild(probe); const plain = getComputedStyle(probe).backgroundColor; probe.remove();
			const rows = cards.map((el) => ({ uid: el.dataset.uid, hue: el.style.getPropertyValue('--hue'), view: V.pets[el.dataset.uid] && V.pets[el.dataset.uid].hue, bg: getComputedStyle(el).backgroundColor, mine: el.classList.contains('is-mine') }));
			const notMine = rows.filter((r) => !r.mine), byHue = new Map(); for (const r of notMine) byHue.set(r.hue, r.bg);
			return { n: rows.length, plain, untinted: rows.filter((r) => r.bg === plain || /rgba\(0, 0, 0, 0\)/.test(r.bg)).map((r) => r.uid), wrongHue: rows.filter((r) => r.hue !== r.view).map((r) => r.uid), hues: byHue.size, tints: new Set(byHue.values()).size, sameHueSameTint: notMine.every((r) => byHue.get(r.hue) === r.bg) };
		});
		A(tint.n >= 6 && tint.untinted.length === 0 && tint.wrongHue.length === 0 && tint.hues >= 2 && tint.tints === tint.hues && tint.sameHueSameTint, `each of the ${tint.n} Pet cards on the table is tinted with its blend's color (${tint.hues} blends, ${tint.tints} tints: none is the plain card)`, tint);
		// with "less motion": a change of blend and a move are shown at once (no wash, no glide)
		const calm = await t.page.evaluate(async () => {
			const g = window.__rpets, S = g.M.S, V = g.view(); document.documentElement.classList.add('rp-still');
			const a = g.R.legal(S, 'a').find((x) => x.t === 'paint' && S.cards[x.card].c !== V.pets[x.pet].colors[x.slot]);
			if (!a) { document.documentElement.classList.remove('rp-still'); return null; }
			const was = V.pets[a.pet].hue, n0 = g.lookFx.blends; await g.act(a);
			const el = document.querySelector(`.rp-table .rp-pet[data-uid="${a.pet}"]`), V2 = g.view();
			const out = { changed: V2.pets[a.pet].hue !== was, counted: g.lookFx.blends - n0, cardHue: el.style.getPropertyValue('--hue') === V2.pets[a.pet].hue, fxShown: [...document.querySelectorAll('.rp-blendfx')].filter((x) => getComputedStyle(x).display !== 'none').length, gliding: document.querySelectorAll('.rp-pet.rp-glide').length, anims: el.getAnimations().length };
			document.documentElement.classList.remove('rp-still');
			return out;
		});
		if (calm) A(calm.cardHue && (!calm.changed || calm.counted >= 1) && calm.fxShown === 0 && calm.gliding === 0 && calm.anims === 0, 'with "less motion" a Pet painted a new blend takes its new color at once: no wash over the card, nothing glides', calm);
		else A(true, '(no paint left this turn that changes a blend: the "less motion" check has nothing to paint)');
		A(!t.errors.length, 'drag and aim: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// a finger: the same drag on a phone
	{
		const t = await open({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await t.ready(); await start(t); await sleep(400);
		const plan = await t.page.evaluate(() => { const g = window.__rpets, S = g.M.S, a = g.R.legal(S, 'a').find((x) => x.t === 'paint'); const r = (q) => { const b = document.querySelector(q).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }; return { card: a.card, pet: a.pet, slot: a.slot, c: S.cards[a.card].c, from: r(`.rp-card[data-card="${a.card}"]`), ta: getComputedStyle(document.querySelector(`.rp-card[data-card="${a.card}"]`)).touchAction }; });
		const cdp = await t.page.createCDPSession(), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] });
		await touch('touchStart', plan.from.x, plan.from.y);
		for (let i = 1; i <= 5; i++) await touch('touchMove', plan.from.x, plan.from.y - i * 12);
		const to = await t.page.evaluate((plan) => { const b = document.querySelector(`.rp-sym[data-sym="${plan.pet}:${plan.slot}"]`).getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, on: !!window.__rpets.drag && window.__rpets.drag.on }; }, plan);
		for (let i = 1; i <= 6; i++) await touch('touchMove', plan.from.x + (to.x - plan.from.x) * i / 6, plan.from.y - 60 + (to.y - (plan.from.y - 60)) * i / 6);
		await touch('touchEnd', to.x, to.y); await sleep(500);
		const done = await t.page.evaluate((plan) => { const V = window.__rpets.view(); return { used: !!V.used.paint, color: V.pets[plan.pet].colors[plan.slot] }; }, plan);
		A(plan.ta === 'none' && to.on && done.used && done.color === plan.c, 'a finger drags a card onto a swatch the same way (the card does not scroll the page under the finger)', { ta: plan.ta, on: to.on, done });
		await t.ctx.close();
	}
	// ---------------- THE PAINT STAYS (owner, 2026-12-10: "paint splats can start to fade after 10 seconds")
	{
		const t = await open({ width: 1440, height: 900, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(300);
		A(await t.page.evaluate(() => document.querySelectorAll('.rp-stain').length === 0 && window.__rpets.stains.length === 0), 'a match just opened: a clean table');
		// a paint: a blot of that paint on the table behind the Pet, bigger than its card
		const p1 = await t.page.evaluate(async () => {
			const g = window.__rpets, S = g.M.S, a = g.R.legal(S, 'a').find((x) => x.t === 'paint');
			const hex = g.R.COLOR_HEX[S.cards[a.card].c], letter = S.cards[a.card].c, heard0 = g.sounds().length;
			await g.act(a);
			// (its pop-in takes a third of a second: wait until it has landed, however busy the machine is)
			for (let i = 0; i < 60; i++) { await new Promise((r) => setTimeout(r, 100)); const e = document.querySelector('.rp-stain'); if (e && +getComputedStyle(e).opacity > 0.9) break; }
			const pet = document.querySelector(`.rp-pet[data-uid="${a.pet}"]`), box = pet.parentElement, st = box.querySelector('.rp-stain'), pr = pet.getBoundingClientRect(), sr = st && st.getBoundingClientRect();
			const top = document.elementFromPoint(pr.left + pr.width / 2, pr.top + pr.height * 0.8);
			return { heard: g.sounds().slice(heard0), letter, pet: a.pet, hex, n: document.querySelectorAll('.rp-stain').length, c: st && st.dataset.c, bigger: !!sr && sr.width > pr.width * 1.5 && sr.height > pr.height * 1.1, behind: !!top && !!top.closest('.rp-pet'), op: st && +getComputedStyle(st).opacity, mask: st && /splat\d\.svg/.test(getComputedStyle(st.firstChild).maskImage || getComputedStyle(st.firstChild).webkitMaskImage || ''), click: st && getComputedStyle(st).pointerEvents, turn: st && st.style.getPropertyValue('--turn') };
		});
		A(p1.n === 1 && p1.c === p1.hex && p1.bigger && p1.behind && p1.mask && p1.click === 'none' && p1.op > 0.85, 'a paint leaves a blot of that paint on the table: behind the Pet (the Pet is still what you click), bigger than its card, a splat in shape', p1);
		// THE SOUND OF PAINT (polish step 4): a paint is a brush stroke and a splat, at its color's pitch
		A(JSON.stringify(p1.heard) === JSON.stringify([['brush', p1.letter], ['splat', p1.letter]]), 'a paint sounds like paint: a brush stroke, then a splat, both at the pitch of its color', p1.heard);
		// the table is built anew on every change: the blot is still there, the same blot, not started again
		const p2 = await t.page.evaluate(async (uid) => { const g = window.__rpets; await new Promise((r) => setTimeout(r, 1100)); g.refresh(); const st = document.querySelector(`.rp-pet[data-uid="${uid}"]`).parentElement.querySelector('.rp-stain'); return { n: document.querySelectorAll('.rp-stain').length, turn: st && st.style.getPropertyValue('--turn'), age: st && parseFloat(st.style.getPropertyValue('--age')), op: st && +getComputedStyle(st).opacity, hold: st && st.style.getPropertyValue('--hold'), fade: st && st.style.getPropertyValue('--fade') }; }, p1.pet);
		A(p2.n === 1 && p2.turn === p1.turn && p2.age >= 1 && p2.op > 0.85 && p2.hold === '10s' && p2.fade === '20s', 'the table drawn again: the same blot, at the age it has (it does not pop in again); whole for 10 seconds, then 20 to fade', p2);
		// time: whole until the hold is over, then fading, then gone
		const p3 = await t.page.evaluate(async (uid) => {
			const g = window.__rpets, wait = (ms) => new Promise((r) => setTimeout(r, ms)), op = () => { const st = document.querySelector('.rp-stain'); return st ? +(+getComputedStyle(st).opacity).toFixed(2) : -1; };
			const age = Date.now() - g.stains[0].born;
			window.__rpStain = { hold: age + 800, fade: 2000 }; g.refresh();
			const held = op();
			// (sampled until it is seen part faded, then until it is gone: no fixed moment, the machine may be busy)
			let fading = -1; for (let i = 0; i < 60 && fading < 0; i++) { await wait(100); const o = op(); if (o > 0.03 && o < 0.8) fading = o; }
			let gone = -1; for (let i = 0; i < 60 && gone !== 0; i++) { await wait(150); g.refresh(); gone = document.querySelectorAll('.rp-stain').length; }
			window.__rpStain = null;
			return { held, fading, gone, left: g.stains.length };
		}, p1.pet);
		A(p3.held > 0.85 && p3.fading > 0.05 && p3.fading < 0.8 && p3.gone === 0 && p3.left === 0, 'it is whole until its 10 seconds are up, then it fades, and then it is gone from the table', p3);
		// a wipe-out: the Pet is gone, the 2 colors that clashed stay where it stood
		const p4 = await t.page.evaluate(async () => {
			const g = window.__rpets, S = g.M.S, R = g.R, P = R.playerOf(S, 'a');
			const i = P.palette.findIndex((st) => st.length), uid = P.palette[i][P.palette[i].length - 1], pet = S.pets[uid];
			// (a card of the color opposite one of its swatches, painted over the other: the 2 clash)
			const OPP = { R: 'G', G: 'R', O: 'B', B: 'O', Y: 'P', P: 'Y' }, cs = [0, 1].map((k) => R.view(S, 'a').pets[uid].colors[k]);
			const k = cs.findIndex((c) => OPP[c]), want = OPP[cs[k]], cid = Object.keys(S.cards).find((id) => S.cards[id].c === want && S.cards[id].owner === 'a' && !P.hand.includes(id) && P.deck.includes(id));
			P.deck.splice(P.deck.indexOf(cid), 1); P.hand.push(cid); S.used = {};
			g.refresh();
			const before = document.querySelectorAll('.rp-stain').length;
			await g.act({ t: 'paint', card: cid, pet: uid, slot: 1 - k });
			await new Promise((r) => setTimeout(r, 500));
			const box = document.querySelector(`.rp-board[data-seat="a"] .rp-palette`).children[i];
			return { before, wiped: !R.view(g.M.S, 'a').players[0].palette[i].includes(uid), at: [...box.querySelectorAll('.rp-stain')].map((e) => e.dataset.c), want: [R.COLOR_HEX[cs[k]], R.COLOR_HEX[want]], pet: pet && uid };
		});
		A(p4.wiped && p4.at.length >= 2 && p4.want.every((c) => p4.at.includes(c)), 'a wipe-out: the Pet is gone, and the 2 colors that clashed stay on the table where it stood', p4);
		// less motion asked for: the blot is there (it is not motion), it just does not pop
		await t.page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		const p5 = await t.page.evaluate(() => { window.__rpets.refresh(); const st = document.querySelector('.rp-stain'); return { n: document.querySelectorAll('.rp-stain').length, anim: st && getComputedStyle(st).animationName }; });
		A(p5.n >= 2 && p5.anim === 'rp-stain-out', 'a painter who asked for less motion still sees the paint stay and fade (it does not pop in)', p5);
		// a throw: the paint gathers (it bubbles), is flung (a rush of air), and lands (a splat) or is stopped
		await start(t); await sleep(300);   // (a new match: Sunset on the Canvas, as in the throw tests above)
		const p6 = await t.page.evaluate(async () => {
			const g = window.__rpets, R = g.R, S = g.M.S;
			// (only a swatch that was painted on can be thrown: paint Furball first, then put Sunset on the Canvas to throw at)
			const pa = R.legal(S, 'a').find((x) => x.t === 'paint' && x.pet === 'a1'); if (pa) await g.act(pa);
			await new Promise((r) => setTimeout(r, 200));
			S.canvas.O = ['a0']; R.playerOf(S, 'a').palette[0] = []; S.used = {}; g.refresh();
			const th = R.legal(S, 'a').find((x) => x.t === 'throw'); if (!th) return { none: true };
			const c = R.view(S, 'a').pets[th.from].colors[th.slot], n0 = g.sounds().length;
			window.__rpThrowMs = 500; await g.act(th);
			await new Promise((r) => setTimeout(r, 1500)); window.__rpThrowMs = 1;
			return { c, heard: g.sounds().slice(n0).map((x) => x.join(':')) };
		});
		A(!p6.none && p6.heard[0] === 'gather:' + p6.c && p6.heard[1] === 'fling:' + p6.c && p6.heard.slice(2).some((x) => /^(splat|wipe|drip|thud)/.test(x)), 'a throw: the paint gathers, is flung, and then lands (or is stopped), in that order, at the pitch of its color', p6);
		A(!t.errors.length, 'the paint that stays, the sound of paint: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- THE TABLE IS THE SCREEN (owner, 2026-12-10): a big Canvas, the hand a fan of big cards, nothing off screen
	for (const [w, hh, minCv, minCard] of [[1440, 900, 560, 76], [1920, 1080, 700, 90], [1024, 768, 400, 64]]) {
		const t = await open({ width: w, height: hh, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(500);
		const m = await t.page.evaluate(() => {
			const b = (e) => e.getBoundingClientRect(), q = (s) => document.querySelector(s), inWin = (r) => r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
			const cv = b(q('.rp-canvas')), cards = [...document.querySelectorAll('.rp-hand .rp-card')].map(b), pal = b(q('.rp-me .rp-palette')), cvPet = q('.rp-cspot .rp-pet') || q('.rp-cspot'), myPet = q('.rp-me .rp-palette .rp-pet');
			const T = q('.rp-table');
			return { cv: Math.round(cv.width), cardW: Math.round(cards[0].width), n: cards.length, oneRow: cards.every((c) => Math.abs(c.top - cards[0].top) < 30), handRight: cards[0].left >= pal.right - 2,
				allIn: ['.rp-rivals', '.rp-canvas', '.rp-me .rp-palette', '.rp-hand', '.b-pass', '.rp-hint', '.rp-info'].filter((s) => !inWin(b(q(s)))), cardsIn: cards.every(inWin),
				noScroll: T.scrollHeight <= T.clientHeight + 1 && document.documentElement.scrollWidth <= innerWidth + 1, mid: Math.abs((cv.left + cv.width / 2) - innerWidth / 2) < 6 && Math.abs((pal.left + pal.width / 2) - innerWidth / 2) < 6,
				spotW: Math.round(q('.rp-cspot').offsetWidth), myPetW: Math.round(myPet.offsetWidth) };
		});
		A(m.cv >= minCv && m.spotW >= m.myPetW && m.mid, `${w} x ${hh}: the Canvas is the middle of the screen and ${minCv}px wide or more; a card on it is as big as one on my Palette`, m);
		A(m.n >= 3 && m.cardW >= minCard && m.oneRow && m.handRight && m.cardsIn, `${w} x ${hh}: my hand is one row of big cards (${minCard}px or more) beside my Palette`, m);
		A(!m.allIn.length && m.noScroll, `${w} x ${hh}: the Rivals, the Canvas, my Palette, my hand, Pass, the hint and the guide are all on screen: nothing scrolls`, m);
		if (w === 1440) {
			// a hand too long for its room: its cards overlap, still one row, still on screen, each still showing a third of itself
			const fan = await t.page.evaluate(() => { const g = window.__rpets, S = g.M.S, P = S.players[0], ids = P.deck.splice(0, 9); P.hand.push(...ids); g.refresh(); const els = [...document.querySelectorAll('.rp-hand .rp-card')], cs = els.map((c) => c.getBoundingClientRect()); const steps = cs.slice(1).map((c, i) => c.left - cs[i].left); return { n: cs.length, oneRow: cs.every((c) => Math.abs(c.top - cs[0].top) < 40), right: Math.round(cs[cs.length - 1].right), w: els[0].offsetWidth, minStep: Math.round(Math.min(...steps)), win: innerWidth }; });
			A(fan.n >= 12 && fan.oneRow && fan.right <= fan.win + 1 && fan.minStep < fan.w && fan.minStep >= fan.w * 0.25, 'a hand of 12 or more: the cards overlap to stay one row on screen, each still showing a quarter of itself or more', fan);
		}
		await t.ctx.close();
	}
	// a phone held upright, mid-match (Pets on the Canvas, Extra rows on both boards): the Canvas is inside its own room
	// (regression: a stray "}" in the stylesheet dropped the phone's Canvas rule, so the Canvas ran over both boards)
	{
		const t = await open({ width: 390, height: 700, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
		await t.ready(); await start(t); await sleep(500);
		const ph = await t.page.evaluate(() => { const b = (s) => document.querySelector(s).getBoundingClientRect(), c = b('.rp-canvas'), wr = b('.rp-canvas-wrap'); return { over: Math.round(Math.max(wr.top - c.top, c.bottom - wr.bottom, wr.left - c.left, c.right - wr.right)), w: Math.round(c.width), ratio: +(c.width / c.height).toFixed(2) }; });
		A(ph.over <= 1 && ph.w >= 200 && Math.abs(ph.ratio - 1464 / 1178) < 0.04, 'a short phone (390 x 700): the Canvas keeps inside the room left for it, whole and in its shape', ph);
		await t.ctx.close();
	}

	// ---------------- the table on a desktop window: the Canvas never lies under a board, for 2, 3 or 4 painters
	// (regression: at 1280 x 720 the Canvas, sized from the window's height, ran under the boards once a match had 3 painters)
	for (const [w, hh] of [[1280, 720], [1920, 1080]]) {
		const t = await open({ width: w, height: hh, deviceScaleFactor: 1 });
		await t.ready();
		const SEATS4 = [{ name: 'You', pets: ['p10', 'p3', 'p5', 'p4'] }, { name: 'Wren', pets: ['p2', 'p6', 'p11'], cpu: 'normal' }, { name: 'Pip', pets: ['p13', 'p14', 'p15'], cpu: 'easy' }, { name: 'Ivy', pets: ['p16', 'p17', 'p18'], cpu: 'easy' }];
		const bad = [];
		for (const n of [2, 3, 4]) {
			await t.page.evaluate((seats, tag) => { localStorage.removeItem('magepunk_rpets_v1'); window.__rpets.startLocal({ seed: 'lay' + seats.length, seats, ...(tag ? { tagTeam: true } : {}) }, { mode: 'quick' }); }, SEATS4.slice(0, n), n === 4);
			await sleep(500);
			const m = await t.page.evaluate(() => {
				const box = (e) => e.getBoundingClientRect(), cv = box(document.querySelector('.rp-canvas'));
				const hit = [...document.querySelectorAll('.rp-board')].filter((e) => { const b = box(e); return !(b.bottom <= cv.top + 1 || b.top >= cv.bottom - 1 || b.right <= cv.left + 1 || b.left >= cv.right - 1); }).map((e) => e.dataset.seat);
				return { w: Math.round(cv.width), hit, hscroll: document.documentElement.scrollWidth > innerWidth + 1 };
			});
			if (m.hit.length || m.hscroll || m.w < 300) bad.push({ n, ...m });
		}
		A(!bad.length, `${w} x ${hh}: with 2, 3 or 4 painters the Canvas (300px or more) lies under no board, and nothing scrolls sideways`, bad);
		await t.ctx.close();
	}
	// ---------------- touch: a phone held upright, then on its side
	for (const [name, vp] of [['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const t = await open(vp);
		await t.ready(); await start(t); await sleep(500);
		A(!(await t.page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)), `${name}: no sideways scroll`);
		if (name === 'portrait') {   // (owner, 2026-12-09: the Canvas between the palettes; on a phone it was half under my board)
			const ph = await t.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), rv = b('.rp-rivals'), c = b('.rp-canvas'), me = b('.rp-me'); return { top: Math.round(c.top - rv.bottom), bottom: Math.round(me.top - c.bottom), w: Math.round(c.width) }; });
			A(ph.top >= -1 && ph.bottom >= -1 && ph.w >= 250, 'portrait: all of the Canvas shows, between the board of my Rival and mine (none of it under my board)', ph);
		}
		if (name === 'portrait') {   // (polish, 2026-12-09: the Menu button took a line of its own on a phone)
			const top = await t.page.evaluate(() => { const b = (q) => document.querySelector(q).getBoundingClientRect(), m = b('.rp-top .b-menu'), ti = b('.rp-title'); return { row: Math.abs((m.top + m.height / 2) - (ti.top + ti.height / 2)) < 14, right: Math.round(m.right), w: innerWidth }; });
			A(top.row && top.right <= top.w - 50, 'portrait: the Menu button is on the title line, clear of the settings gear', top);
		}
		const v = await t.V(), card = v.hand.find((c) => c.c !== 'N');
		// (FLAKE, gate run 49907745712 shard 6, four times: these two failed on the phone's screen. Each step read the game a
		//  fixed quarter second after its tap; on a loaded runner the page had not yet ringed the symbols, or shown Move, and
		//  the next tap went to nothing. Each step now waits for what the tap before it brings.)
		const targets = () => t.page.evaluate(() => [...document.querySelectorAll('.rp-sym.is-target')].map((s) => s.dataset.sym).filter((x) => !x.startsWith('a0:')));   // (not on Sunset: it moves next)
		await t.click(`.rp-card[data-card="${card.id}"]`);
		if (!(await waitFor(async () => (await targets()).length > 0, 6000))) { await t.click(`.rp-card[data-card="${card.id}"]`); await waitFor(async () => (await targets()).length > 0, 6000); }   // (a tap the page was too busy to take: once more)
		const tg = await targets();
		const painted = () => waitFor(async () => (await t.V()).used.paint, 6000);
		await t.click(`.rp-sym[data-sym="${tg[0]}"]`);
		if (!(await painted()) && (await targets()).includes(tg[0])) await t.click(`.rp-sym[data-sym="${tg[0]}"]`);   // (still ringed: the tap was lost)
		A(await painted(), `${name}: tap a card, tap a ringed symbol: painted`, tg);
		await t.click('.rp-pet[data-uid="a0"]');
		await waitFor(() => t.page.evaluate(() => { const b = document.querySelector('.b-move'); return !!b && !b.disabled && b.getBoundingClientRect().width > 0; }), 6000);
		await t.click('.b-move');
		A(await waitFor(async () => (await t.V()).used.move, 6000), `${name}: tap Sunset, tap Move: on the Canvas`);
		const n0 = (await t.V()).n;
		await t.click('.b-pass');
		A(await myTurnAgain(t, n0), `${name}: tap Pass; the computer plays; my turn again`);
		A(!t.errors.length, `${name}: no page errors`, t.errors.slice(0, 3));
		await t.ctx.close();
	}

	// ---------------- keyboard only, then controller only
	for (const how of ['key', 'pad']) {
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 }, { pad: how === 'pad' });
		await t.ready(); await start(t); await sleep(500);
		const press = (k) => (how === 'pad' ? t.tap({ confirm: 1, cancel: 0, secondary: 3, menu: 9 }[k])   /* (the owner's Nintendo layout: the right face button confirms) */ : t.key({ confirm: 'KeyZ', cancel: 'KeyX', secondary: 'KeyC', menu: 'Enter' }[k], 200));
		A(await t.walkTo((f) => !!f.card && !/news/.test(f.cls), how), `${how}: the focus ring reaches a card in my hand`);
		await press('confirm');
		A(!!(await t.page.evaluate(() => window.__rpets.sel && window.__rpets.sel.k === 'card')), `${how}: ${how === 'pad' ? 'A' : 'Z'} picks it`);
		A(await t.walkTo((f) => !!f.sym && f.target && !f.sym.startsWith('a0:'), how), `${how}: the ring reaches a ringed symbol`);
		await press('confirm');
		A(await waitFor(async () => (await t.V()).used.paint, 6000), `${how}: ${how === 'pad' ? 'A' : 'Z'} paints it`);
		// X steps back from a pick
		A(await t.walkTo((f) => f.uid === 'a0' && /rp-pet/.test(f.cls), how), `${how}: the ring reaches Sunset`);
		await press('confirm');
		A(await t.page.evaluate(() => !!window.__rpets.sel), `${how}: Sunset picked`);
		await press('cancel');
		A(await t.page.evaluate(() => !window.__rpets.sel), `${how}: ${how === 'pad' ? 'B' : 'X'} puts the pick down`);
		await press('menu');
		A(await t.has('.b-giveup'), `${how}: ${how === 'pad' ? 'Start' : 'Enter'} opens the menu`);
		await press('cancel');
		A(!(await t.has('.b-giveup')), `${how}: and ${how === 'pad' ? 'B' : 'X'} closes it`);
		const n0 = (await t.V()).n;
		await press('secondary');
		A(await waitFor(async () => (await t.V()).n > n0, 3000), `${how}: ${how === 'pad' ? 'X' : 'C'} passes`);
		A(await t.page.evaluate(() => window.__mouse) === 0, `${how}: no mouse was used`);
		A(!t.errors.length, `${how}: no page errors`, t.errors.slice(0, 3));
		await t.ctx.close();
	}

	// ---------------- the Newspaper question, a win, stars, the replay, resuming
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		// a throw at my Pet by the computer, with a Newspaper in my hand: I am asked
		await t.page.evaluate(() => {
			const { M, R } = window.__rpets, S = M.S, me = R.playerOf(S, 'a'), them = R.playerOf(S, 'b');
			const n = me.deck.findIndex((c) => S.cards[c].c === 'N'); if (n >= 0) me.hand.push(me.deck.splice(n, 1)[0]);
			const red = them.deck.findIndex((c) => S.cards[c].c === 'R'); S.pets.b0.slots[0].push(them.deck.splice(red, 1)[0]);
			S.canvas.O = ['a0']; me.palette[0] = [];
			S.cur = 1; S.used = {};
			R.act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a0', toSlot: 1 });
			window.__rpets.refresh();
		});
		A(await waitFor(() => t.has('.b-paper'), 3000) && await t.page.evaluate(() => /A throw is coming/.test(document.body.textContent)), 'a throw at my Pet while I hold a Newspaper: I am asked, "Not so fast!" or let it land');
		await t.click('.b-paper');
		const v = await t.V();
		A(!v.pending && v.pets.a0.colors.join() === 'R,Y', 'Not so fast!: my Sunset is not splatted');
		// (the game's maker, 2026-12-08: the painter holding a Newspaper has 4 seconds; then the throw lands. And a Newspaper
		// counters a throw, never a paint.)

		const window4 = await t.page.evaluate(() => {
			const { M, R } = window.__rpets, S = M.S, me = R.playerOf(S, 'a'), them = R.playerOf(S, 'b');
			const n = me.deck.findIndex((c) => S.cards[c].c === 'N'); me.hand.push(me.deck.splice(n, 1)[0]);
			const red = them.deck.findIndex((c) => S.cards[c].c === 'R'); S.pets.b0.slots[0].push(them.deck.splice(red, 1)[0]);
			S.cur = 1; S.used = {};
			window.__rpets.newsMs = 900;
			R.act(S, 'b', { t: 'throw', from: 'b0', slot: 0, to: 'a0', toSlot: 1 });
			window.__rpets.refresh();
			return { pending: !!S.pending, news: me.hand.filter((c) => S.cards[c].c === 'N').length };
		});
		A(window4.pending && await waitFor(() => t.has('.b-paper'), 3000) && await t.page.evaluate(() => !!document.querySelector('.rp-news-time i') && /seconds? to answer/.test(document.querySelector('.rp-modal').textContent)), 'a second throw: I am asked again, with the time I have shown');
		A(await waitFor(async () => !(await t.has('.rp-modal-bg')) && !(await t.V()).pending, 4000), 'I do nothing: when the time is up the question goes and the throw lands by itself');
		const v4 = await t.page.evaluate(() => { const { M, R } = window.__rpets, S = M.S; return { colors: R.colorsOf(S, 'a0').join(), news: R.playerOf(S, 'a').hand.filter((c) => S.cards[c].c === 'N').length, where: R.whereIs(S, 'a0').zone }; });
		A(v4.colors === 'R,R' && v4.news === window4.news, 'my Sunset is splatted red, and my Newspaper is still in my hand', v4);
		await t.page.evaluate(() => {   // (a paint is never asked about: the Rival paints its own Pet while I hold a Newspaper)
			const { M, R } = window.__rpets, S = M.S, them = R.playerOf(S, 'b');
			const g = them.deck.findIndex((c) => S.cards[c].c === 'Y'); them.hand.push(them.deck.splice(g, 1)[0]);
			S.cur = 1; S.used = {};
			window.__rpets.painted = R.act(S, 'b', { t: 'paint', pet: 'b1', slot: 0, card: them.hand[them.hand.length - 1] }) === null && !S.pending;
			S.cur = 0; S.used = {}; window.__rpets.refresh();
		});
		A(await t.page.evaluate(() => window.__rpets.painted) && !(await t.has('.rp-modal-bg')), 'a Rival PAINTING a Pet is not something a Newspaper answers: nothing is asked');
		await t.page.evaluate(() => { window.__rpets.newsMs = 0; });
		// a win: two of mine on the Canvas, the third moves
		await t.page.evaluate(() => {
			const { M, R } = window.__rpets, S = M.S, me = R.playerOf(S, 'a');
			S.cur = 0; S.used = {}; S.pending = null; S.phase = 'play';
			S.canvas.O = ['a0']; S.canvas.P = ['a2']; me.palette = [[], ['a1'], []]; me.extra = ['a3'];
			const g = me.deck.findIndex((c) => S.cards[c].c === 'G'); S.pets.a1.slots[1].push(me.deck.splice(g, 1)[0]);   // Furball green + green
			window.__rpets.refresh();
		});
		const before = await t.page.evaluate(() => window.__rpets.wallet());
		await t.click('.rp-pet[data-uid="a1"]'); await t.click('.b-move');
		A(await waitFor(() => t.has('.b-watch'), 5000) && await t.page.evaluate(() => /You win!/.test(document.querySelector('.rp-modal').textContent)), 'three of mine on the Canvas: "You win!"');
		const after = await t.page.evaluate(() => window.__rpets.wallet());
		A(after === before && QUICK_WIN.easy > 0 && await t.page.evaluate((n) => document.querySelector('.rp-end-stars').textContent === `Sign in (the top bar) to earn stars: this win was worth ${n} ★`, QUICK_WIN.easy), `a guest's Quick Match win against one easy painter pays no stars; the end says to sign in, and that it was worth ${QUICK_WIN.easy}`, [before, after]);
		const reps = await t.page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_rpets_replays_v1') || '[]'));
		A(reps.length === 1 && reps[0].won && reps[0].p.length > 20, 'the match is kept in Replays');
		A(await t.page.evaluate(() => !JSON.parse(localStorage.getItem('magepunk_rpets_v1')).run), 'a finished match is not offered to Continue');
		const lib = await t.page.evaluate(async () => { const L = await import('/site/replaylib.js'); return L.deviceReplays().filter((r) => r.game === 'rpets').map((r) => ({ id: r.id, label: r.label, href: L.replayHref(r.game, r.id) })); });
		A(lib.length === 1 && lib[0].id === reps[0].p && /^Rainbow Pets · You vs Pip · won$/.test(lib[0].label) && lib[0].href === '/rainbowpets/?replay=' + reps[0].p, 'the site replay library lists it, and opens it on the Rainbow Pets page', lib);
		await t.click('.b-watch');
		A(await waitFor(() => t.page.evaluate(() => /replay=/.test(location.search) && window.__rpets && window.__rpets.ready && window.__rpets.replayTotal > 0), 15000), 'Watch the replay: the replay page opens');
		const tot = await t.page.evaluate(() => window.__rpets.replayTotal);
		await t.page.evaluate(() => window.__rpets.replayTo(1));
		A(await t.page.evaluate(() => window.__rpets.replayAt()) === 1 && await t.has('.b-rp-clip') && await t.has('.b-rp-play'), `the replay steps (${tot} moves) and offers a link to the moment`);
		A(!t.errors.length, 'no page errors (newspaper, win, replay)', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	{
		const t = await open({ width: 1280, height: 760, deviceScaleFactor: 1 });
		await t.ready(); await start(t); await sleep(400);
		await t.click('.rp-pet[data-uid="a0"]'); await t.click('.b-move');
		const n0 = (await t.V()).n;
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-resume'), 'after a reload the menu offers Continue');
		await t.click('.b-resume');
		const v = await t.V();
		A(v && v.n === n0 && v.canvas.O.join() === 'a0' && v.used.move, 'Continue: the match exactly where it was');
		await t.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { if (browser) await browser.close(); server.close(); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
