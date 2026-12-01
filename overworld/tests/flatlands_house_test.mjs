// flatlands_house_test.mjs — Flatlands stage 8, the house rules in a real browser, over the REAL server handler
// (server/mp.mjs, bundled like the dev server, over sqlite):
//   stars     a milestone (flatlands/js/marks.js) pays its stars once: a guest on the device, a signed-in player once
//             per ACCOUNT whatever the device or the world; the server keeps only real milestones
//   replay    a session kept by hand and each fight with the Bramble Hart kept by itself, on the device; the viewer
//             plays one from its start state to the very same end; 2x and 4x; back and forward; &t=; the clip link
//   live      alice plays signed in and is published; bob, her friend, watches /flatlands/?spectate=alice and his copy
//             catches up to hers, tick for tick; a stranger can not watch; a fight with the Hart opens a market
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
	// ---------- 1. stars: a guest. A milestone pays its stars once, on this device
	{
		const g = await open('/flatlands/?seed=7&calm=1');
		await g.F(() => window.__flatlands.pause());
		const w0 = await g.wallet();
		await g.reach('home');
		const paid = await waitFor(async () => (await g.wallet()) === w0 + 10, 8000);
		const toast = await g.F(() => { const e = document.getElementById('fl-toast'); return { shown: !e.hidden, text: e.textContent }; });
		A(paid && toast.shown && /\+10 stars/.test(toast.text) && /A home with someone in it/.test(toast.text), 'a guest: the first home with someone in it pays 10 stars, and it is told', J([w0, await g.wallet(), toast]));
		await g.shot('stars_toast');
		await g.F(() => { const f = window.__flatlands; f.tick(60, ''); f.save(); }); await sleep(400);
		A((await g.wallet()) === w0 + 10 && J(await g.F(() => window.__flatlands.paidMarks())) === J(['home']), 'it is paid once: more ticks and a save pay nothing more');
		await g.reach('hart'); await g.reach('ashen');
		A(await waitFor(async () => (await g.wallet()) === w0 + 70, 8000), 'the Bramble Hart beaten pays 40, the Ashen Depths 20 (70 in all)', String(await g.wallet()));
		const shown = await g.F(() => document.getElementById('fl-wallet').textContent);
		A(shown === '★ ' + (w0 + 70) + ' stars', 'the pause panel shows the wallet', shown);
		// a new world on the same device: nothing is paid twice
		await g.F(() => { const f = window.__flatlands; f.newWorld(9, { calm: true }); });
		await g.reach('home'); await sleep(600);
		A((await g.wallet()) === w0 + 70, 'a new world reaching the same milestone pays nothing: once, not once a world');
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
		A(synced || keys.some((k) => /star|wallet/.test(k)), 'and the wallet is banked on the account (stars-sync)', J(keys));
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
	// ---------- 3. replays: a session kept by hand, and a fight with the Hart kept by itself
	let ctxR = null, fightId = '', sessionId = '', played = null;
	{
		const g = await open('/flatlands/?seed=7&calm=1');
		ctxR = g.ctx;
		// an honest stretch of play on the page's own clock (the replay must be the play)
		played = await g.F(() => { const f = window.__flatlands; f.pause(); f.tick(90, 'right'); f.tick(40, 'right jump'); f.tick(120, 'left'); f.tick(200, 'use', { tx: Math.floor(f.state().p.x / 4096) + 1, ty: Math.floor((f.state().p.y + 7168) / 4096) }); f.tick(150, ''); return { t: f.state().t, hash: f.hash(), rec: f.recording() }; });
		A(played.rec.session === played.t && played.rec.fight === 0, 'the session is recorded from its first tick (' + played.t + ' ticks)', J(played));
		await g.F(() => document.getElementById('fl-keep').click()); await g.frames(3);
		const kept = await g.F(() => ({ id: window.__flatlands.lastReplay(), note: document.getElementById('fl-pause-note').textContent, link: document.getElementById('fl-last').getAttribute('href'), shown: !document.getElementById('fl-last').hidden, list: JSON.parse(localStorage.getItem('magepunk_flatlands_replays_v1')).length }));
		sessionId = kept.id;
		A(/^local-\d+$/.test(kept.id) && /^Kept: the last 1 min/.test(kept.note) && kept.shown && kept.link === '/flatlands/?replay=' + kept.id && kept.list === 1, '"Keep a replay of this session" keeps it on the device and offers "Watch the last replay"', J(kept));
		// a fight: the Hart is called, hurt, and beaten; the fight is kept by itself
		const fought = await g.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.hp = s.hpMax = 9999;
			const m = E.callHart(s, E.spawnMob); f.tick(30, '');
			const during = { rec: f.recording().fight, bet: f.bet() };
			m.safe = 0; E.hitMob(s, m, E.HART.HP / 2 + 5, 1); f.tick(5, '');
			const half = f.bet();
			m.safe = 0; E.hitMob(s, m, E.HART.HP, 1); f.tick(10, '');
			const won = f.bet(); f.tick(160, '');
			return { during, half, won, id: f.lastReplay(), after: f.recording().fight, t: s.t, hash: f.hash(), toast: document.getElementById('fl-toast').textContent, wallet: f.wallet() };
		});
		fightId = fought.id;
		A(fought.during.rec > 0 && fought.during.bet && /^h7-\d+$/.test(fought.during.bet.run) && fought.during.bet.prog === 0 && fought.during.bet.res === null, 'when the Hart comes a recording of the fight begins, and a market: its lost health in tenths, no result yet', J(fought.during));
		A(fought.half.prog === 5 && fought.won.res === 'win' && fought.won.prog === 10 && fought.won.run === fought.during.bet.run, 'half its health gone is 5 tenths; beaten, the market is won', J([fought.half, fought.won]));
		A(/^local-\d+$/.test(fought.id) && fought.id !== sessionId && fought.after === 0 && /kept as a replay/.test(fought.toast), 'two and a half seconds after it ends the fight is kept as its own replay, and it is told', J([fought.id, fought.after, fought.toast]));
		A(await waitFor(async () => (await g.wallet()) === 40, 8000), 'and beating it paid its 40 stars');
		const lib = await g.F(async () => { const L = await import('/site/replaylib.js'); const all = L.deviceReplays(); return all.filter((r) => r.game === 'flatlands').map((r) => ({ id: r.id, label: r.label, href: L.replayHref(r.game, r.id) })); });
		A(lib.length === 2 && lib.some((r) => r.label === 'Flatlands · the Bramble Hart, beaten' && r.href === '/flatlands/?replay=' + fightId) && lib.some((r) => r.label === 'Flatlands · a session'), 'the replay library lists both, each with its link', J(lib));
		played.fight = fought;
	}
	// ---------- 4. the replay viewer
	{
		const v = await open('/flatlands/?replay=' + sessionId, null, ctxR);
		await v.page.waitForFunction(() => window.__flatlands.mode === 'replay' && window.__flatlands.at() > 20, { timeout: 15000 });
		const v0 = await v.F(() => ({ total: window.__flatlands.total(), playing: window.__flatlands.playing(), bar: !document.getElementById('fl-bar').hidden, seed: window.__flatlands.state().seed, note: document.querySelector('#fl-bar .fl-bar-note').textContent }));
		await v.page.keyboard.press('KeyZ'); await v.frames(3);
		const paused = await v.F(() => ({ playing: window.__flatlands.playing(), at: window.__flatlands.at() })); await sleep(200);
		const still = await v.F(() => window.__flatlands.at());
		await v.page.keyboard.press('KeyE'); const s2 = await v.F(() => window.__flatlands.speed()); await v.page.keyboard.press('KeyE'); const s4 = await v.F(() => window.__flatlands.speed()); await v.page.keyboard.press('KeyE');
		A(v0.total === played.t && v0.playing && v0.bar && v0.seed === 7 && /^Flatlands · a session/.test(v0.note) && !paused.playing && still === paused.at && s2 === 2 && s4 === 4, 'viewer: the session plays; Z pauses it; E steps the speed 1x, 2x, 4x', J([v0, paused, still, s2, s4]));
		const seeks = await v.F(() => { const f = window.__flatlands; f.seek(f.total()); const endHash = f.hash(); f.seek(150); const h150 = f.hash(); f.seek(f.total()); const again = f.hash(); f.seek(150); return { endHash, h150, again, back: f.hash(), at: f.at(), keys: f.keyframes() }; });
		A(seeks.endHash === played.hash, 'viewer: from the start state and the tape alone it reaches exactly the state the player had (hash for hash)', J([seeks.endHash, played.hash]));
		A(seeks.again === seeks.endHash && seeks.back === seeks.h150 && seeks.at === 150, 'viewer: going back and forward lands on the same state each time');
		await v.page.keyboard.press('ArrowRight'); const fwd = await v.F(() => window.__flatlands.at()); await v.page.keyboard.press('ArrowLeft'); const bck = await v.F(() => window.__flatlands.at());
		await v.page.keyboard.press('KeyC'); await sleep(200);
		const clip = await v.F(() => window.__lastClip);
		A(fwd === 450 && bck === 150 && clip && clip.includes('replay=' + sessionId) && /[?&]t=150(&|$)/.test(clip), 'viewer: the arrows go 5 s on and back; C copies a link to this moment (the replay, with t)', J([fwd, bck, clip && clip.slice(-30)]));
		await v.shot('house_replay');
		const m = await open('/flatlands/?replay=' + fightId + '&t=20', null, ctxR);
		await m.frames(6);
		const opened = await m.F(() => { const f = window.__flatlands; const o = { at: f.at(), playing: f.playing(), hart: !!f.E.hartOf(f.state()), about: f.about(), n: document.querySelectorAll('#fl-bar button, #fl-bar a, #fl-bar input').length }; f.seek(f.total()); return { ...o, end: f.at(), total: f.total() }; });
		// (in this test the blows were dealt by a test's hand, not through the input: a replay holds the input, so here the Hart lives on)
		A(opened.at === 20 && !opened.playing && opened.hart && opened.about.kind === 'hart' && opened.about.won === 1 && opened.end === opened.total && opened.total > 150 && opened.n >= 5, 'viewer: the fight\'s replay, opened with &t=20, waits there with the Hart on the field, and plays to its end', J(opened));
		const bad = await open('/flatlands/?replay=local-1234567890', null, ctxR);
		const told = await bad.F(() => ({ status: window.__flatlands.status(), note: document.querySelector('#fl-bar .fl-bar-note').textContent }));
		A(told.status === 'bad' && /not on this device/.test(told.note) && v.errors.length === 0 && m.errors.length === 0 && bad.errors.length === 0, 'viewer: a replay that is not on this device says so; no errors', J([told, v.errors.slice(0, 2), m.errors.slice(0, 2)]));
		await ctxR.close();
	}
	// ---------- 5. live: alice plays, bob watches; a fight opens a market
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
		A(published.some((p) => p.snapshot) && published.every((p) => !p.snapshot || J(p.snapshot).length < 200000) && !published.some((p) => p.bet), 'live: what is published stays small, and with no boss about there is no market', J([published.length]));
		const c = await open('/flatlands/?spectate=alice', 'carol');
		const shut = await waitFor(() => c.F(() => window.__flatlands.status() === 'forbidden'), 20000);
		A(shut && (await c.F(() => window.__flatlands.state())) === null, 'live: a stranger can not watch');
		// the Hart comes: a market opens, and its result is told
		await a.F(() => { const f = window.__flatlands, s = f.state(), E = f.E; s.hp = s.hpMax = 9999; E.callHart(s, E.spawnMob); f.tick(20, ''); f.run().keyframe(); f.tick(5, ''); });
		const opened = await waitFor(() => published.some((p) => p.bet && /^h7-/.test(p.bet.run) && p.bet.prog === 0 && !p.bet.res), 20000);
		const label = await waitFor(async () => /Bramble Hart/.test((await call('flatlands-state', { username: 'alice' }, tokens.bob)).label || ''), 20000);
		await a.F(() => { const f = window.__flatlands, s = f.state(), E = f.E, m = E.hartOf(s); m.safe = 0; E.hitMob(s, m, E.HART.HP + 10, 1); f.tick(170, ''); });
		const won = await waitFor(() => published.some((p) => p.bet && p.bet.res === 'win' && p.bet.prog === 10), 20000);
		A(opened && label && won, 'live: when the Hart comes a market opens on the fight and her label says so; beaten, the market is told it was won', J([opened, label, won]));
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
