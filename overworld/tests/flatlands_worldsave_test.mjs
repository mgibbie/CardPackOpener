// flatlands_worldsave_test.mjs — Flatlands' world on the account (flatlands/js/worldsave.js; server/mp.mjs
// flatlands-world-get / -put), in real browsers over the REAL server handler (bundled like the dev server, over sqlite):
//   rules     which of two worlds is kept, and what a device does when it opens (node, no browser)
//   account   a signed-in player's world is sent; a second device takes it up at the exact tick; a device that is
//             behind can not put it back; a played world that is not the account's stays on its device until the
//             player says which to keep; a practice world (?seed=) and a guest's send nothing
//   node overworld/tests/flatlands_worldsave_test.mjs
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
const PORT = 8695;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------------------------------------------------------------- the rules
const WS = await import(pathToFileURL(path.join(ROOT, 'flatlands/js/worldsave.js')).href);
{
	const w = (id, total, more = {}) => ({ v: 1, id, seed: 7, total, at: 1000, save: { v: 1, key: '{}', tape: 't1;', t: 0, total, guard: { t: 1, snap: 'x' }, guardEvery: 600 }, ...more });
	const c = WS.cleanWorld(w('abc-1', 500, { extra: 'junk' }));
	A(c && c.id === 'abc-1' && c.total === 500 && c.extra === undefined && c.save.guard === null, 'a kept world is checked field by field: only its own fields are kept, and no guard');
	A([null, {}, [], w('a b', 5), w('abc', -1), w('abc', 1.5), { ...w('abc', 5), v: 2 }, { ...w('abc', 5), save: null }, { ...w('abc', 5), save: { v: 1, key: 5, tape: '', t: 0, total: 5 } }, { ...w('abc', 5), seed: -1 }].every((x) => WS.cleanWorld(x) === null), 'what is not a world is refused (a bad id, a bad count, another format, no save)');
	A(WS.cleanWorld({ ...w('abc', 5), save: { v: 1, key: 'x'.repeat(WS.WORLDSAVE_MAX), tape: '', t: 0, total: 5 } }) === null, 'and one too big to keep (' + WS.WORLDSAVE_MAX + ' characters)');
	const a = WS.cleanWorld(w('one', 5000)), b = WS.cleanWorld(w('one', 9000)), other = WS.cleanWorld(w('two', 20000)), young = WS.cleanWorld(w('new', WS.FRESH - 1));
	A(WS.decide(null, a) === 'write' && WS.decide(a, b) === 'write' && WS.decide(b, a) === 'older' && WS.decide(a, a) === 'same', 'the account keeps a world further on, never one that is behind');
	A(WS.decide(a, other) === 'other' && WS.decide(a, other, 'one') === 'write' && WS.decide(a, other, 'nope') === 'other', 'another world replaces it only when the sender names the one it replaces');
	A(WS.onOpen(null, null) === 'none' && WS.onOpen(a, null) === 'send' && WS.onOpen(null, a) === 'take' && WS.onOpen(a, b) === 'take' && WS.onOpen(b, a) === 'send' && WS.onOpen(a, a) === 'none', 'opening: none, send mine, take theirs, or the further of the same world');
	A(WS.onOpen(young, other) === 'take' && WS.onOpen(a, other) === 'keep', 'opening with another world here: one hardly played gives way to the account\'s; one that was played stays (the player chooses)');
	A(/^[a-z0-9]+-[a-z0-9]+-[a-z0-9]+$/.test(WS.worldId(7, 1796130000000, 99)) && WS.cleanWorld(w(WS.worldId(0xffffffff, 1796130000000, 0xffffffff), 1)) !== null, 'a world\'s id is its seed, when it was made, and a pinch of salt');
}

// ---------------------------------------------------------------- the real handler over sqlite
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-flworld-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'bob']) tokens[n] = (await call('register', { username: n, password: 'flatlands-e2e-pass' })).token;
const row = (key) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(key); return r ? JSON.parse(r.value) : null; };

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
	await page.waitForFunction(() => window.__flatlands && window.__flatlands.state && window.__flatlands.state(), { timeout: 30000 });
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a) };
	/** Signed in and asked: the page knows what the account holds, and nothing is waiting to be sent. */
	t.settled = async () => { await waitFor(() => page.evaluate(() => !!window.__flatlands.net() && window.__flatlands.world().known !== null), 15000); await page.evaluate(() => window.__flatlands.idle()); };
	t.play = (n, names = 'right') => page.evaluate((n, names) => { const f = window.__flatlands; f.pause(); f.tick(n, names); f.save(); return { t: f.state().t, hash: f.hash(), id: f.world().id }; }, n, names);
	t.sync = () => page.evaluate(async () => { const f = window.__flatlands; f.pushWorld(); await f.idle(); return f.world(); });
	return t;
}

try {
	// ---------- 1. a signed-in player's world goes to the account
	const a = await open('/flatlands/', 'alice');
	await a.settled();
	const w0 = await a.F(() => window.__flatlands.world());
	A(w0.id && !w0.solo && w0.known === w0.id && row('fl:alice:world').world.id === w0.id, 'signed in, a new world is sent to the account as soon as it is known the account has none', J(w0));
	const p1 = await a.play(400);
	const s1 = await a.sync();
	const kept = row('fl:alice:world');
	A(kept.world.total === p1.t && kept.world.id === p1.id && kept.world.save.guard === null && J(kept).length < 60000 && s1.synced >= 2, 'played on, it is sent again (the further one is kept): ' + J(kept).length + ' characters', J([kept.world.total, p1.t]));

	// ---------- 2. a second device takes it up at the exact tick
	const b = await open('/flatlands/', 'alice');
	const took = await waitFor(() => b.F((id) => window.__flatlands.world().id === id, p1.id), 20000);
	const his = await b.F(() => ({ t: window.__flatlands.state().t, hash: window.__flatlands.hash(), paused: window.__flatlands.paused(), note: document.getElementById('fl-pause-note').textContent, prev: !!localStorage.getItem(window.__flatlands.KEY_PREV) }));
	A(took && his.t === p1.t && his.hash === p1.hash, 'a second device (it had made a world of its own, seconds old) takes up the account\'s at the exact tick: the same state, hash for hash', J([his.t, p1.t, his.hash, p1.hash]));
	A(his.paused && /^From your account: /.test(his.note) && his.prev, 'it is told so, and the world it had made is kept one step back', J(his));
	// the second device plays on; the first, now behind, can not put its own back
	await b.settled();
	const p2 = await b.play(900);
	await b.sync();
	A(row('fl:alice:world').world.total === p2.t, 'the second device plays on, and the account has it');
	const behind = await a.F(async () => { const f = window.__flatlands; f.tick(60, 'left'); f.pushWorld(); await f.idle(); return { w: f.world(), t: f.state().t, shown: document.getElementById('fl-account').textContent }; });
	A(row('fl:alice:world').world.total === p2.t && behind.t < p2.t && /further on/.test(behind.w.note) && /Reload/.test(behind.shown), 'the first device, now behind, can not put its world back, and is told to reload', J(behind));
	const direct = await call('flatlands-world-put', { world: { ...row('fl:alice:world').world, total: 5 } }, tokens.alice);
	A(direct.ok === false && direct.kept === 'older' && row('fl:alice:world').world.total === p2.t, 'the server itself refuses an older save of the same world', J([direct.ok, direct.kept]));

	// ---------- 3. a played world that is not the account's: it stays, and the player chooses
	const c = await open('/flatlands/', null);   // a guest's world, played for a while ...
	const pc = await c.play(2400);
	A(row('fl:bob:world') === null && (await c.F(() => window.__flatlands.world().synced)) === 0, 'a guest sends nothing');
	await call('flatlands-world-put', { world: { ...row('fl:alice:world').world, id: 'bobs-own-world', total: 7200, save: { ...row('fl:alice:world').world.save, total: 7200 } } }, tokens.bob);
	// ... then the same browser signs in as bob, whose account holds another world
	const st = (await call('state', {}, tokens.bob)).state || { username: 'bob' };
	const local = await c.F(() => localStorage.getItem(window.__flatlands.KEY));
	const c2 = await c.ctx.newPage();
	await c2.evaluateOnNewDocument((tok, st, local) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); if (!localStorage.getItem('magepunk_flatlands_v1')) localStorage.setItem('magepunk_flatlands_v1', local); } catch { /* ignore */ } }, tokens.bob, st, local);
	await c2.goto(`http://localhost:${PORT}/flatlands/`, { waitUntil: 'domcontentloaded' });
	await c2.waitForFunction(() => window.__flatlands && window.__flatlands.state && window.__flatlands.state(), { timeout: 30000 });
	const heldOk = await waitFor(() => c2.evaluate(() => window.__flatlands.world().held === 'bobs-own-world'), 20000);
	const shown = await c2.evaluate(() => ({ t: window.__flatlands.state().t, note: document.getElementById('fl-account').textContent, take: !document.getElementById('fl-take').hidden, send: !document.getElementById('fl-send').hidden }));
	A(heldOk && shown.t === pc.t && /Your account holds another world \(2 min played\)/.test(shown.note) && shown.take && shown.send && row('fl:bob:world').world.id === 'bobs-own-world', 'a played world on a device whose account holds another: it stays here, the account\'s stays there, and the pause menu offers both ways', J(shown));
	await c2.evaluate(async () => { const f = window.__flatlands; f.tick(30, ''); f.pushWorld(); await f.idle(); });
	A(row('fl:bob:world').world.id === 'bobs-own-world', 'meanwhile nothing of it is sent');
	await c2.evaluate(() => document.getElementById('fl-send').click());
	const armed = await c2.evaluate(() => document.getElementById('fl-send').textContent);
	A(/Press again/.test(armed) && row('fl:bob:world').world.id === 'bobs-own-world', '"Keep this world on the account" asks twice');
	await c2.evaluate(async () => { document.getElementById('fl-send').click(); await window.__flatlands.idle(); });
	const after = row('fl:bob:world');
	A(after.world.id === pc.id && after.prev && after.prev.id === 'bobs-own-world' && (await c2.evaluate(() => document.getElementById('fl-take').hidden && window.__flatlands.world().held === '')), 'pressed again, this world is the account\'s, and the one it replaced is kept a step back on the server', J([after.world.id, after.prev && after.prev.id]));

	// ---------- 4. a practice world (?seed=) stays on its device
	const d = await open('/flatlands/?seed=7&calm=1', 'alice');
	await waitFor(() => d.F(() => !!window.__flatlands.net()), 15000); await sleep(600);
	const practice = await d.F(async () => { const f = window.__flatlands; f.pause(); f.tick(120, 'right'); f.pushWorld(); await f.idle(); return f.world(); });
	A(practice.solo && practice.synced === 0 && row('fl:alice:world').world.id === p1.id, 'a world started from a link\'s seed is practice: it is never sent, and the account\'s is not taken over it', J(practice));
	A([a, b, c, d].every((t) => t.errors.length === 0), 'no errors', [a, b, c, d].map((t) => t.errors.slice(0, 1)).join(' | '));
} catch (e) {
	fail++; console.log('FAIL: the suite threw: ' + (e && e.stack || e));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
