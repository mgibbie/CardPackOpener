// descent_house_test.mjs — Descent stage 8, the house rules in a real browser, over the REAL server handler
// (server/mp.mjs, bundled like the dev server, over sqlite):
//   stars     a run that ends pays its stars into the wallet, once, and the end panel says so; an abandoned run pays
//             what it had banked at its last exit
//   replay    the finished run is kept on the device and offered as a link; the viewer plays it from the seed to the
//             very same end; 2x and 4x; going back and forward lands on the same state; &t= opens at that tick, paused;
//             "Copy link to this moment" copies the replay's link with t; the keys work the viewer
//   live      alice plays signed in and is published; bob, her friend, watches /descent/?spectate=alice and his copy of
//             the run catches up to hers, tick for tick (the same hash); a stranger can not watch; when her run ends
//             bob is told, and offered the full run
//   node overworld/tests/descent_house_test.mjs      (screenshots: SHOTS=<dir>)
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
const PORT = 8671;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-')), 'mp.bundle.mjs');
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
		try { const b = JSON.parse(raw); if (b.action === 'publish-descent') published.push(b); } catch { /* not JSON */ }
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'bob', 'carol']) tokens[n] = (await call('register', { username: n, password: 'descent-e2e-pass' })).token;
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
	await page.waitForFunction(() => window.__descent, { timeout: 30000 });
	const t = { ctx, page, errors, D: (fn, ...a) => page.evaluate(fn, ...a) };
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	return t;
}

try {
	// ---------- 1. stars, and the replay kept (a guest: the wallet is on the device)
	const g = await open('/descent/?seed=7');
	await g.page.waitForFunction(() => window.__descent.state() && window.__descent.state().total > 5);
	// an honest stretch of play on the page's own clock (nothing touched by hand: the replay must be the run)
	const played = await g.D(() => { const d = window.__descent; d.pause(); d.tick(90, 'right'); d.tick(40, 'right jump'); d.tick(120, 'left'); d.tick(60, 'right jump'); d.tick(200, ''); return { total: d.state().total, hash: d.hash(), phase: d.state().phase, wallet: d.wallet(), tape: d.tape().length }; });
	// then the run is ended by a test's hand, with gold in the purse: the stars are the engine's sum
	const end = await g.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); if (s.phase === 'play') { s.p.gold = 4500; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); } d.resume(); return { stars: d.E.stars(s), gold: s.p.gold }; });
	await g.page.waitForFunction(() => window.__descent.ended(), { timeout: 5000 });
	await g.frames(3); await g.shot('house_end');
	const panel = await g.D(() => ({ wallet: window.__descent.wallet(), stars: document.getElementById('ds-end-stars').textContent, line: document.getElementById('ds-end-wallet').textContent, watch: document.getElementById('ds-end-watch').getAttribute('href'), watchShown: !document.getElementById('ds-end-watch').hidden, moment: document.getElementById('ds-end-moment').getAttribute('href'), list: window.__descent.replays().length, p: window.__descent.lastReplay() }));
	A(played.tape === played.total && end.stars === Math.floor(end.gold / 2000) && panel.wallet === played.wallet && panel.stars === 'sign in to earn (worth ' + end.stars + ' ★)' && panel.line.includes(String(panel.wallet)), 'stars: a guest is paid none (they are earned on the account): the end panel says what the run was worth, to sign in, and what you have', J([played.wallet, end, panel.wallet, panel.stars, panel.line]));
	await sleep(400);
	A((await g.D(() => window.__descent.wallet())) === panel.wallet, 'stars: once (the wallet does not keep growing)');
	A(/^[A-Za-z0-9_-]{8,14000}$/.test(panel.p) && panel.watchShown && panel.watch === '/descent/?replay=' + panel.p && /&t=\d+$/.test(panel.moment) && panel.list === 1, 'replay: the finished run is kept on the device and offered: "Watch the replay", and "Watch how it ended" (a link to its last seconds)', J([panel.p && panel.p.length, panel.watch && panel.watch.slice(0, 30), panel.moment && panel.moment.slice(-8), panel.list]));
	// an abandoned run pays what it had banked
	await g.page.keyboard.press('Enter'); await g.frames(4);
	const banked = await g.D(() => { const d = window.__descent, s = d.state(); const w0 = d.wallet(); s.bank = { levels: 2, gold: 4100 }; d.pause(); document.getElementById('ds-new').click(); document.getElementById('ds-new').click(); return { w0, w1: d.wallet(), worth: d.pay().worth, fresh: d.state().total < 5, list: d.replays().length }; });
	A(banked.w1 === banked.w0 && banked.worth === 4 && banked.fresh, 'stars: an abandoned run is worth what it had banked at its last exit (2 levels + 4,100 gold = 4), and a new run starts', J(banked));

	// ---------- 2. the replay viewer
	const v = await open('/descent/?replay=' + panel.p, null, g.ctx);
	await v.page.waitForFunction(() => window.__descent.mode === 'replay' && window.__descent.at() > 20, { timeout: 15000 });
	const v0 = await v.D(() => ({ total: window.__descent.total(), playing: window.__descent.playing(), bar: !document.getElementById('ds-bar').hidden, seed: window.__descent.state().seed }));
	await v.page.keyboard.press('KeyZ'); await v.frames(3);
	const paused = await v.D(() => ({ playing: window.__descent.playing(), at: window.__descent.at() })); await sleep(200);
	const still = await v.D(() => window.__descent.at());
	await v.page.keyboard.press('KeyE'); const s2 = await v.D(() => window.__descent.speed()); await v.page.keyboard.press('KeyE'); const s4 = await v.D(() => window.__descent.speed()); await v.page.keyboard.press('KeyE');
	A(v0.total === played.total && v0.playing && v0.bar && v0.seed === 7 && !paused.playing && still === paused.at && s2 === 2 && s4 === 4 && (await v.D(() => window.__descent.speed())) === 1, 'viewer: the replay plays; Z pauses it; E steps the speed 1x, 2x, 4x', J([v0, paused, still, s2, s4]));
	const seeks = await v.D(() => { const d = window.__descent; d.seek(d.total()); const endHash = d.hash(), endTotal = d.state().total; d.seek(150); const h150 = d.hash(); d.seek(d.total()); const again = d.hash(); d.seek(150); return { endHash, endTotal, h150, again, back: d.hash(), at: d.at(), keys: d.keyframes() }; });
	A(seeks.endHash === played.hash && seeks.endTotal === played.total, 'viewer: from the seed and the tape alone it reaches exactly the state the player had at the last tick of the run (hash for hash)', J([seeks.endHash, played.hash, seeks.endTotal, played.total]));
	A(seeks.again === seeks.endHash && seeks.back === seeks.h150 && seeks.at === 150 && seeks.keys >= 1, 'viewer: going back and forward lands on the same state each time (it rebuilds from a keyframe)', J([seeks.again === seeks.endHash, seeks.back === seeks.h150, seeks.keys]));
	await v.page.keyboard.press('ArrowRight'); const fwd = await v.D(() => window.__descent.at()); await v.page.keyboard.press('ArrowLeft'); const bck = await v.D(() => window.__descent.at());
	await v.page.keyboard.press('KeyC'); await sleep(200);
	const clip = await v.D(() => window.__lastClip);
	A(fwd === 450 && bck === 150 && clip && clip.includes('replay=' + panel.p.slice(0, 20)) && /[?&]t=150(&|$)/.test(clip), 'viewer: the arrows go 5 s on and back; C copies a link to this moment (the replay, with t)', J([fwd, bck, clip && clip.slice(-12)]));
	await v.shot('house_replay');
	const m = await open('/descent/?replay=' + panel.p + '&t=300', null, g.ctx);
	await m.frames(6);
	const opened = await m.D(() => ({ at: window.__descent.at(), playing: window.__descent.playing(), n: document.querySelectorAll('#ds-bar button, #ds-bar a, #ds-bar input').length }));
	A(opened.at === 300 && !opened.playing && opened.n >= 5 && v.errors.length === 0 && m.errors.length === 0, 'viewer: &t=300 opens at that tick, paused; the bar has Play, speed, the scrubber, the clip button and Play (the game)', J([opened, v.errors.slice(0, 2), m.errors.slice(0, 2)]));
	const bad = await open('/descent/?replay=notareplay', null, g.ctx);
	A((await bad.D(() => window.__descent.status())) === 'bad' && bad.errors.length === 0, 'viewer: a replay that can not be read says so, with no error');
	await g.ctx.close();

	// ---------- 3. live: alice plays, bob watches
	const a = await open('/descent/?seed=7', 'alice');
	await a.page.waitForFunction(() => window.__descent.state() && window.__descent.live(), { timeout: 20000 });
	A(true, 'live: signed in, the run is published');
	const b = await open('/descent/?spectate=alice', 'bob');
	const live = await waitFor(() => b.D(() => window.__descent.status() === 'live' && !!window.__descent.state()), 30000);
	const srv = await call('descent-state', { username: 'alice' }, tokens.bob);
	A(live && srv.snapshot && srv.snapshot.s && typeof srv.snapshot.s.key === 'string' && /Rootworks 1 of 4/.test(srv.label || ''), 'live: bob, her friend, finds her run: its save (a keyframe and the tape since) and a label', J([live, srv.label, srv.error]));
	await a.page.keyboard.down('ArrowRight'); await sleep(900); await a.page.keyboard.up('ArrowRight');
	await a.page.keyboard.press('Enter');   // alice pauses: her tape stops growing
	await a.frames(4);
	const hers = await a.D(() => ({ t: window.__descent.run().t, hash: window.__descent.hash(), seed: window.__descent.state().seed, phase: window.__descent.state().phase }));
	const caught = await waitFor(() => b.D((t) => window.__descent.at() === t && window.__descent.total() === t, hers.t), 30000);
	const his = await b.D(() => ({ at: window.__descent.at(), hash: window.__descent.hash(), seed: window.__descent.state().seed, x: window.__descent.state().p.x }));
	await b.shot('house_spectate');
	A(caught && his.seed === 7 && (hers.phase !== 'play' || his.hash === hers.hash), 'live: bob\'s copy of the run catches up to hers, tick for tick: the same state (hash for hash)', J([hers, his]));
	const bet = published.find((p) => p.bet && p.bet.run);
	A(bet && bet.bet.run === '7' && bet.bet.prog === 0 && published.some((p) => p.snapshot) && published.every((p) => !p.snapshot || J(p.snapshot).length < 200000), 'live: what is published carries what spectator bets need (the run, the levels cleared), and stays small', J([bet && bet.bet, published.length]));
	const c = await open('/descent/?spectate=alice', 'carol');
	const shut = await waitFor(() => c.D(() => window.__descent.status() === 'forbidden'), 20000);
	A(shut && (await c.D(() => window.__descent.state())) === null, 'live: a stranger can not watch');
	// her run ends
	await a.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); });
	const over = await waitFor(() => b.D(() => window.__descent.over()), 30000);
	const offered = await waitFor(() => b.D(() => { const l = [...document.querySelectorAll('#ds-bar a')].find((x) => /full run/.test(x.textContent)); return !!l && !l.hidden && /\?replay=/.test(l.getAttribute('href')); }), 15000);
	A(over && offered && a.errors.length === 0 && b.errors.length === 0, 'live: when her run ends bob is told, and offered the full run', J([over, offered, a.errors.slice(0, 2), b.errors.slice(0, 2)]));
	const gone = await waitFor(async () => { const f = await call('live-friends', {}, tokens.bob); return !J(f).includes('descent:'); }, 20000);
	A(gone, 'live: and she is off the live list');
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
