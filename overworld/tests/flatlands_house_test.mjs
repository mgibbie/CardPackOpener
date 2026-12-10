// flatlands_house_test.mjs — Flatlands stage 8, the house rules in a real browser, over the REAL server handler
// (server/mp.mjs, bundled like the dev server, over sqlite):
//   stars     a milestone (flatlands/js/marks.js) pays its stars once: a guest on the device, a signed-in player once
//             per ACCOUNT whatever the device or the world; the server keeps only real milestones
//   no replay, no bets (owner, 2026-12-01): nothing is recorded or kept, the library lists nothing, an old replay
//             link opens the game, and no bet is ever reported
//   live      alice plays signed in and is published; bob, her friend, watches /flatlands/?spectate=alice and his copy
//             catches up to hers, tick for tick; a stranger can not watch; a fight with the Hart shows in her label
//   node overworld/tests/flatlands_house_test.mjs      (screenshots: SHOTS=<dir>)
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 8694;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-flatlands-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const published = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		try { const b = JSON.parse(raw); if (b.action === 'publish-flatlands') published.push(b); } catch { /* not JSON */ }
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'bob', 'carol']) tokens[n] = (await call('register', { username: n, password: 'flatlands-e2e-pass' })).token;
await call('add-friend', { username: 'alice' }, tokens.bob);
await call('add-friend', { username: 'bob' }, tokens.alice);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, ctx) {
	ctx = ctx || await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 800 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	const st = who ? ((await call('state', {}, tokens[who])).state || { username: who }) : null;
	await page.evaluateOnNewDocument((tok, st) => { try { localStorage.setItem('micatro_sfx', '0'); if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } } catch { /* ignore */ } }, who ? tokens[who] : null, st);
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__flatlands && (window.__flatlands.mode || (window.__flatlands.state && window.__flatlands.state())), { timeout: 30000 });
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a) };
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.wallet = () => page.evaluate(() => window.__flatlands.wallet());
	/** A milestone reached, by a test's hand (how each is reached is the node suites'). */
	t.reach = (k) => page.evaluate((k) => { const f = window.__flatlands, s = f.state(); s.marks[k] = s.t || 1; f.tick(1, ''); }, k);
	return t;
}
const row = (key) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(key); return r ? JSON.parse(r.value) : null; };

try {
	// ---------- 1. stars: a guest earns none (stars are earned on the account: owner, 2026-12-10). They are told what it is worth
	{
		const g = await open('/flatlands/?seed=7&calm=1');
		await g.F(() => window.__flatlands.pause());
		const w0 = await g.wallet();
		await g.reach('home');
		const told = await waitFor(() => g.F(() => { const e = document.getElementById('fl-toast'); return !e.hidden && /Sign in to earn stars/.test(e.textContent); }), 8000);
		const toast = await g.F(() => document.getElementById('fl-toast').textContent);
		A(told && toast === 'Sign in to earn stars: A home with someone in it (10 ★)' && (await g.wallet()) === w0, 'a guest: the first home with someone in it pays no stars; they are told it is worth 10, and to sign in', J([w0, await g.wallet(), toast]));
		await g.shot('stars_toast');
		await g.F(() => { const f = window.__flatlands; document.getElementById('fl-toast').textContent = ''; f.tick(60, ''); f.save(); }); await sleep(400);
		A((await g.wallet()) === w0 && J(await g.F(() => window.__flatlands.paidMarks())) === J([]) && await g.F(() => document.getElementById('fl-toast').textContent) === '', 'it is said once, and the milestone is not marked as paid (signing in later pays it)');
		await g.reach('hart'); await g.reach('ashen'); await sleep(600);
		A((await g.wallet()) === w0, 'more milestones: still no stars on this device', String(await g.wallet()));
		A(row('fl:alice:marks') === null && g.errors.length === 0, 'a guest writes nothing to the server; no errors', g.errors.slice(0, 2).join(' | '));
		await g.ctx.close();
	}
	// ---------- 2. stars: an account. Once per account, whatever the device
	{
		const a = await open('/flatlands/?seed=7&calm=1', 'alice');
		await a.F(() => window.__flatlands.pause());
		await waitFor(() => a.F(() => !!window.__flatlands.net()), 8000);
		const w0 = await a.wallet();
		await a.reach('home');
		A(await waitFor(async () => (await a.wallet()) === w0 + 10, 8000) && J(row('fl:alice:marks').marks) === J(['home']), 'signed in: the milestone pays 10 stars and is kept on the account', J(row('fl:alice:marks')));
		const synced = await waitFor(async () => { const w = row('stars:alice') || row('wallet:alice'); return !!w; }, 6000);
		const keys = sqlite.prepare("SELECT key FROM mp_store WHERE key LIKE '%alice%'").all().map((r) => r.key);
		const sp = row('starpay:alice'), sw = row('stars:alice');
		A(synced && sp && sp.by.flatlands === 10 && sw.e.games0 === 10 && Object.keys(sw.e).join() === 'games0', 'the SERVER paid it: the account\'s payout row holds 10 for Flatlands, under the server\'s own counter; the device counted none', J([sp && sp.by, sw && sw.e, keys]));
		// another device (a fresh browser), the same account: the same milestone pays nothing, a new one pays
		const b = await open('/flatlands/?seed=8&calm=1', 'alice');
		await b.F(() => window.__flatlands.pause());
		await waitFor(() => b.F(() => !!window.__flatlands.net()), 8000);
		const wb = await b.wallet();
		await b.reach('home');
		const known = await waitFor(() => b.F(() => window.__flatlands.paidMarks().includes('home')), 8000);
		A(known && (await b.wallet()) === wb, 'on a second device the same account is not paid again for it');
		await b.reach('ashen');
		A(await waitFor(async () => (await b.wallet()) === w0 + 30, 8000) && wb === 0 && J(row('fl:alice:marks').marks) === J(['ashen', 'home']), 'a milestone new to the account pays there (20), and the wallet there is the whole account: 30 in all', J([wb, await b.wallet(), row('fl:alice:marks')]));
		// the server keeps only real milestones, and never takes one away
		const junk = await call('flatlands-marks', { marks: ['home', 'nonsense', 7, 'hart', 'hart'] }, tokens.alice);
		const none = await call('flatlands-marks', { marks: [] }, tokens.alice);
		A(J(junk.added) === J(['hart']) && J(junk.marks) === J(['ashen', 'hart', 'home']) && J(none.marks) === J(['ashen', 'hart', 'home']) && none.added.length === 0, 'the server keeps only real milestones, each once, and a put never takes one away', J([junk, none]));
		const anon = await call('flatlands-marks', { marks: ['home'] });
		A(anon.error && !anon.ok, 'not signed in, the server refuses', J(anon));
		A(a.errors.length === 0 && b.errors.length === 0, 'no errors', [...a.errors, ...b.errors].slice(0, 2).join(' | '));
		await a.ctx.close(); await b.ctx.close();
	}
	// ---------- 3. no replays and no bets (owner, 2026-12-01); a boss still pays its stars
	{
		const g = await open('/flatlands/?seed=7&calm=1');
		const fought = await g.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			f.pause(); f.tick(200, 'right');
			s.hp = s.hpMax = 9999;
			const m = E.callHart(s, E.spawnMob); f.tick(30, '');
			m.safe = 0; E.hitMob(s, m, E.HART.HP + 10, 1); f.tick(170, '');
			return { beaten: s.beaten.hart, keep: !!document.getElementById('fl-keep'), last: !!document.getElementById('fl-last'), hooks: ['lastReplay', 'recording', 'bet'].filter((k) => k in f), kept: localStorage.getItem('magepunk_flatlands_replays_v1'), toast: document.getElementById('fl-toast').textContent };
		});
		A(fought.beaten === 1 && !fought.keep && !fought.last && fought.hooks.length === 0 && fought.kept === null && !/replay/i.test(fought.toast), 'a session and a fight with the Hart: nothing is recorded or kept, and the menu offers no replay', J(fought));
		A(await waitFor(() => g.F(() => document.getElementById('fl-toast').textContent === 'Sign in to earn stars: The Bramble Hart beaten (40 ★)'), 8000) && (await g.wallet()) === 0, 'beating it is still a 40-star milestone (this guest is told so, and to sign in)');
		const lib = await g.F(async () => { const L = await import('/site/replaylib.js'); localStorage.setItem('magepunk_flatlands_replays_v1', JSON.stringify([{ id: 'local-1234567890', key: '{}', tape: 't1;' }])); const n = L.deviceReplays().filter((r) => r.game === 'flatlands').length; localStorage.removeItem('magepunk_flatlands_replays_v1'); return n; });
		A(lib === 0, 'the replay library lists nothing of Flatlands (even where a device still holds one from before)');
		const old = await open('/flatlands/?replay=local-1234567890&seed=7&calm=1', null, g.ctx);
		await old.page.waitForFunction(() => window.__flatlands && window.__flatlands.state && window.__flatlands.state(), { timeout: 15000 });
		const was = await old.F(() => ({ mode: window.__flatlands.mode || 'play', bar: document.getElementById('fl-bar').hidden, t: typeof window.__flatlands.newWorld }));
		A(was.mode === 'play' && was.bar && was.t === 'function' && g.errors.length === 0 && old.errors.length === 0, 'an old replay link opens the game itself; no errors', J([was, g.errors.slice(0, 2), old.errors.slice(0, 2)]));
		await g.ctx.close();
	}
	// ---------- 4. live: alice plays, bob watches; no bet is ever reported
	{
		const a = await open('/flatlands/?seed=7&calm=1', 'alice');
		await a.page.waitForFunction(() => window.__flatlands.state() && window.__flatlands.publisher(), { timeout: 20000 });
		A(true, 'live: signed in, the world is published');
		const b = await open('/flatlands/?spectate=alice', 'bob');
		const live = await waitFor(() => b.F(() => window.__flatlands.status() === 'live' && !!window.__flatlands.state()), 30000);
		const srv = await call('flatlands-state', { username: 'alice' }, tokens.bob);
		A(live && srv.snapshot && srv.snapshot.s && typeof srv.snapshot.s.key === 'string' && /Greenreach/.test(srv.label || ''), 'live: bob, her friend, finds her world: a keyframe and the tape since, and where she is', J([live, srv.label, srv.error]));
		const friends = await call('live-friends', {}, tokens.bob);
		A((friends.live || []).some((x) => x.username === 'alice' && x.kind === 'flatlands' && x.label === 'The Greenreach'), 'live: she is on his live list as playing Flatlands, with where she is', J(friends).slice(0, 200));
		await a.page.keyboard.down('ArrowRight'); await sleep(900); await a.page.keyboard.up('ArrowRight');
		await a.page.keyboard.press('Enter');   // alice pauses: her tape stops growing
		await a.frames(4);
		const hers = await a.F(() => ({ t: window.__flatlands.run().t, hash: window.__flatlands.hash(), seed: window.__flatlands.state().seed }));
		const caught = await waitFor(() => b.F((t) => window.__flatlands.at() === t && window.__flatlands.total() === t, hers.t), 30000);
		const his = await b.F(() => ({ at: window.__flatlands.at(), hash: window.__flatlands.hash(), seed: window.__flatlands.state().seed }));
		await b.shot('house_spectate');
		A(caught && his.seed === 7 && his.hash === hers.hash, 'live: bob\'s copy of the world catches up to hers, tick for tick: the same state (hash for hash)', J([hers, his]));
		A(published.some((p) => p.snapshot) && published.every((p) => !p.snapshot || J(p.snapshot).length < 200000) && !published.some((p) => p.bet), 'live: what is published stays small, and reports no bet', J([published.length]));
		const c = await open('/flatlands/?spectate=alice', 'carol');
		const shut = await waitFor(() => c.F(() => window.__flatlands.status() === 'forbidden'), 20000);
		A(shut && (await c.F(() => window.__flatlands.state())) === null, 'live: a stranger can not watch');
		// the Hart comes: her label says so, and still no bet is reported
		await a.F(() => { const f = window.__flatlands, s = f.state(), E = f.E; s.hp = s.hpMax = 9999; E.callHart(s, E.spawnMob); f.tick(20, ''); f.run().keyframe(); f.tick(5, ''); });
		const label = await waitFor(async () => /Bramble Hart/.test((await call('flatlands-state', { username: 'alice' }, tokens.bob)).label || ''), 20000);
		await a.F(() => { const f = window.__flatlands, s = f.state(), E = f.E, m = E.hartOf(s); m.safe = 0; E.hitMob(s, m, E.HART.HP + 10, 1); f.tick(170, ''); });
		await sleep(2500);
		A(label && !published.some((p) => p.bet), 'live: when the Hart comes her label says so; fought and beaten, no bet was ever reported', J([label, published.filter((p) => p.bet).length]));
		const sawIt = await waitFor(() => b.F(() => !!window.__flatlands.E.hartOf(window.__flatlands.state())), 30000);
		A(sawIt, 'live: bob sees the Hart in his copy (it came through her input: the charm is hers to use; here it was called by hand, so it reaches him with her next keyframe)');
		// she leaves
		await a.page.goto('about:blank');
		const over = await waitFor(() => b.F(() => window.__flatlands.over() || window.__flatlands.status() === 'not-live'), 40000);
		A(over && a.errors.length === 0 && b.errors.length === 0 && c.errors.length === 0, 'live: when she leaves bob is told', J([over, await b.F(() => window.__flatlands.status()), a.errors.slice(0, 2), b.errors.slice(0, 2)]));
		await a.ctx.close(); await b.ctx.close(); await c.ctx.close();
	}
} catch (e) {
	fail++; console.log('FAIL: the suite threw: ' + (e && e.stack || e));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
