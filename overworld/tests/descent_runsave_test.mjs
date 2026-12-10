// descent_runsave_test.mjs — Descent: the run in progress on the account (plan section 13; descent/js/runsave.js),
// over the REAL server handler (server/mp.mjs, bundled like the dev server, over sqlite), then in browsers signed in
// as one player.
//   rules     what a kept run is; which of two is kept (the same run further on; another run only knowingly)
//   server    put / get / clear on the exact key ds:<user>:run: a save from behind and another run are refused and
//             answered with the stored one; a replaced run stays one step back; only the run that ended is cleared;
//             junk, guests and a newer stored format
//   page      a second device opens on the same run at the same tick (hash for hash); the device behind can not put
//             its run back and takes the further one when reloaded; two different runs stay apart; a new run started
//             knowingly replaces the account's; a finished run is cleared; a guest sends nothing
//   node overworld/tests/descent_runsave_test.mjs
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
const PORT = 8675;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-run-')), 'mp.bundle.mjs');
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
for (const n of ['alice', 'bob', 'erin', 'finn', 'gwen']) tokens[n] = (await call('register', { username: n, password: 'descent-e2e-pass' })).token;

const CP = await import(pathToFileURL(path.join(ROOT, 'descent/js/camp.js')).href);
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, camp) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 800 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	const st = who ? ((await call('state', {}, tokens[who])).state || { username: who }) : null;
	await page.evaluateOnNewDocument((tok, st, camp) => { try { localStorage.setItem('micatro_sfx', '0'); if (camp && !localStorage.getItem('magepunk_descent_camp_v1')) localStorage.setItem('magepunk_descent_camp_v1', camp); if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } } catch { /* ignore */ } }, who ? tokens[who] : null, st, camp || '');
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__descent, { timeout: 30000 });
	const t = { ctx, page, errors, D: (fn, ...a) => page.evaluate(fn, ...a) };
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.synced = (n = 1) => page.waitForFunction((n) => window.__descent.campSynced() >= n, { timeout: 15000 }, n).then(() => true).catch(() => false);
	return t;
}
const RS = await import(pathToFileURL(path.join(ROOT, 'descent/js/runsave.js')).href), E = await import(pathToFileURL(path.join(ROOT, 'descent/js/engine.js')).href), { Run } = await import(pathToFileURL(path.join(ROOT, 'site/plat/tape.js')).href);
/** A real kept run: `ticks` into a run of this seed. */
const kept = (id, seed, ticks, more) => { const r = new Run(E.ENGINE, E.newRun(seed)); for (let i = 0; i < ticks; i++) r.tick(0); return { v: 1, id, seed, total: r.total, level: r.state.level, at: 1000 + ticks, save: r.save(), full: null, ...more }; };
const row = (who) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get('ds:' + who + ':run'); return r ? JSON.parse(r.value) : null; };
const synced = (t, n) => t.page.waitForFunction((n) => window.__descent.runSynced() >= n, { timeout: 15000 }, n).then(() => true).catch(() => false);
const acct = (t) => t.D(() => window.__descent.runAccount());
const idle = (t) => t.D(() => window.__descent.idle());

try {
	// ---------- the rules
	{
		const a = kept('runAAAA-1', 7, 30), junk = [null, 5, [], {}, { ...a, v: 2 }, { ...a, id: 'x' }, { ...a, id: 'bad id!!' }, { ...a, seed: -1 }, { ...a, total: a.total + 1 }, { ...a, level: 0 }, { ...a, save: null }, { ...a, save: { ...a.save, key: 5 } }, { ...a, full: 9 }, { ...a, full: 'x'.repeat(RS.RUNSAVE_MAX) }];
		const c = RS.cleanRun({ ...a, extra: 'dropped' });
		A(c && c.id === a.id && c.total === 30 && !('extra' in c) && J(c.save) === J(a.save) && junk.every((j) => RS.cleanRun(j) === null), 'rules: a kept run is checked field by field; junk, another format, a bad id, a wrong count and an oversize one are refused', J(junk.map((j) => !!RS.cleanRun(j))));
		const b = { ...a, total: 60 }, other = { ...a, id: 'runBBBB-2' };
		A(RS.decide(null, a) === 'write' && RS.decide(a, b) === 'write' && RS.decide(a, a) === 'same' && RS.decide(b, a) === 'older' && RS.decide(a, other) === 'other' && RS.decide(a, other, 'nope-nope') === 'other' && RS.decide(a, other, a.id) === 'write',
			'rules: the same run is kept when further on; another run only when it names the one it replaces');
		A(RS.onOpen(null, null) === 'none' && RS.onOpen(a, null) === 'send' && RS.onOpen(null, a) === 'take' && RS.onOpen(a, b) === 'take' && RS.onOpen(b, a) === 'send' && RS.onOpen(a, a) === 'none' && RS.onOpen(a, other) === 'keep',
			'rules: opening a device: it takes the account\'s run when it has none or is behind, sends its own when ahead, and keeps both apart when they are two runs');
		const id = RS.runId(7, 1764500000000, 123456);
		A(RS.cleanRun({ ...a, id }) && RS.runId(7, 0, 0) === RS.runId(7, 0, 0) && id !== RS.runId(7, 1764500000001, 123456), 'rules: a run\'s id is a name the server reads', id);
	}

	// ---------- the server
	{
		const t = tokens.alice, a30 = kept('runAAAA-1', 7, 30), a60 = kept('runAAAA-1', 7, 60), b10 = kept('runBBBB-2', 9, 10);
		const empty = await call('descent-run-get', {}, t);
		const p1 = await call('descent-run-put', { run: a30 }, t), g1 = await call('descent-run-get', {}, t);
		A(empty.run === null && empty.rev === 0 && p1.ok && p1.kept === 'write' && p1.rev === 1 && g1.run && g1.run.id === a30.id && g1.run.total === 30 && J(g1.run.save) === J(a30.save), 'server: a run is put and read back exactly', J([empty, p1.kept, g1.run && g1.run.total]));
		const same = await call('descent-run-put', { run: a30 }, t), fwd = await call('descent-run-put', { run: a60 }, t), back = await call('descent-run-put', { run: a30 }, t);
		A(same.ok && same.kept === 'same' && same.rev === 1 && fwd.kept === 'write' && fwd.rev === 2 && back.ok === false && back.kept === 'older' && back.run.total === 60 && row('alice').run.total === 60 && row('alice').rev === 2,
			'server: the same save again writes nothing; further on is kept; a save from behind is refused and answered with the stored run', J([same.kept, fwd.kept, back.kept, row('alice').rev]));
		const no = await call('descent-run-put', { run: b10 }, t), wrong = await call('descent-run-put', { run: b10, over: 'runZZZZ-9' }, t);
		A(no.ok === false && no.kept === 'other' && no.run.id === a60.id && wrong.kept === 'other' && row('alice').run.id === a60.id && row('alice').rev === 2, 'server: another run does not replace it unasked', J([no.kept, wrong.kept]));
		const yes = await call('descent-run-put', { run: b10, over: a60.id }, t);
		A(yes.ok && yes.kept === 'write' && row('alice').run.id === b10.id && row('alice').prev && row('alice').prev.id === a60.id && row('alice').prev.total === 60, 'server: naming the stored run, it does; the replaced run stays one step back', J([yes.kept, row('alice').prev && row('alice').prev.id]));
		const c0 = await call('descent-run-clear', { id: a60.id }, t), c1 = await call('descent-run-clear', { id: b10.id }, t), after = await call('descent-run-get', {}, t), c2 = await call('descent-run-clear', { id: b10.id }, t);
		A(c0.ok && c0.cleared === false && c1.cleared === true && after.run === null && row('alice').prev.id === a60.id && c2.cleared === false, 'server: only the very run that ended is cleared; what was one step back stays', J([c0.cleared, c1.cleared, c2.cleared]));
		const bad = await call('descent-run-put', { run: { ...a30, v: 2 } }, t), junk = await call('descent-run-put', { run: 'x' }, t), guest = await call('descent-run-put', { run: a30 }), bob = await call('descent-run-get', {}, tokens.bob);
		A(bad.error && junk.error && guest.error && bob.run === null && row('alice').run === null, 'server: junk and another format are refused; a guest can not put; one player\'s run is not another\'s', J([bad.error, guest.error]));
		// a stored run of a newer format is never written over
		const future = J({ rev: 9, run: { v: 2, id: 'future-run', what: 'from the future' }, prev: null, updated_at: 1 });
		sqlite.prepare('INSERT OR REPLACE INTO mp_store (key, value, updated_at) VALUES (?, ?, ?)').run('ds:bob:run', future, 1);
		const over = await call('descent-run-put', { run: a30 }, tokens.bob), seen = await call('descent-run-get', {}, tokens.bob);
		A(over.error && !over.ok && J(row('bob')) === future && seen.run === null, 'server: a stored run of a newer format is never written over', J(over));
	}

	// ---------- two devices, one player
	{
		const one = await open('/descent/?seed=7', 'erin');
		const o0 = await synced(one, 1);
		const sent = await one.D(async () => { const d = window.__descent; d.pause(); d.tick(90, 'right'); d.resume(); d.pause(); await d.idle(); return { total: d.run().total, hash: d.hash(), acct: d.runAccount() }; });
		const up = await waitFor(async () => { const r = row('erin'); return r && r.run && r.run.total === sent.total; }, 10000);
		A(o0 && up && sent.acct.known === sent.acct.id && !sent.acct.held && row('erin').run.id === sent.acct.id, 'page: signed in, the run is on the account at a pause, at its exact tick', J([o0, sent.total, row('erin') && row('erin').run && row('erin').run.total]));
		// a second device with nothing on it: the run is there
		const two = await open('/descent/', 'erin');
		const taken = await two.page.waitForFunction(() => window.__descent.state() && !window.__descent.atCamp(), { timeout: 15000 }).then(() => true).catch(() => false);
		const there = await two.D(() => { const d = window.__descent; return { total: d.run().total, hash: d.hash(), paused: d.paused(), title: document.getElementById('ds-pause-title').textContent, note: document.getElementById('ds-pause-note').textContent, acct: d.runAccount(), local: !!localStorage.getItem(d.KEY) }; });
		A(taken && there.total === sent.total && there.hash === sent.hash && there.paused && there.title === 'Welcome back' && /From your account: The Rootworks 1 of 4/.test(there.note) && there.acct.id === sent.acct.id && there.local,
			'page: a second device opens on the same run, at the same tick, the same state (hash for hash), paused', J([taken, there.total, sent.total, there.hash === sent.hash, there.note]));
		// the second device plays on; the first, now behind, can not put its run back
		const on = await two.D(async () => { const d = window.__descent; d.tick(120, 'left'); d.resume(); d.pause(); await d.idle(); return { total: d.run().total, hash: d.hash() }; });
		const up2 = await waitFor(async () => row('erin').run.total === on.total, 10000);
		const stale = await one.D(async () => { const d = window.__descent; d.tick(10, ''); d.resume(); d.pause(); await d.idle(); return { total: d.run().total, acct: d.runAccount(), note: document.getElementById('ds-pause-note').textContent }; });
		A(up2 && on.total === sent.total + 120 && stale.total === sent.total + 10 && row('erin').run.total === on.total && /further on/.test(stale.acct.note), 'page: the device that is behind does not put the run back, and is told the account is further on', J([on.total, stale.total, row('erin').run.total, stale.acct.note]));
		// opened again (at /descent/: a ?seed= link starts a new run), the first device takes the further run
		await one.page.goto(`http://localhost:${PORT}/descent/`, { waitUntil: 'domcontentloaded' }); await one.page.waitForFunction(() => window.__descent && window.__descent.state(), { timeout: 30000 });
		const caught = await one.page.waitForFunction((n) => window.__descent.run().total === n, { timeout: 15000 }, on.total).then(() => true).catch(() => false);
		const again = await one.D(() => { const d = window.__descent; return { hash: d.hash(), paused: d.paused(), prev: !!localStorage.getItem(d.KEY_PREV), note: document.getElementById('ds-pause-note').textContent }; });
		A(caught && again.hash === on.hash && again.paused && again.prev && /From your account/.test(again.note), 'page: reloaded, it takes the further run (hash for hash); its own save went one step back, not away', J([caught, again.hash === on.hash, again.prev]));
		// another run on a third device: both stand, apart
		const three = await open('/descent/?seed=9', 'erin');
		const s3 = await synced(three, 1); await idle(three);
		const apart = await acct(three);
		const before = row('erin').run.id;
		await three.D(async () => { const d = window.__descent; d.pause(); d.tick(30, ''); d.resume(); d.pause(); await d.idle(); });
		A(s3 && apart.held && apart.known === before && apart.id !== before && /holds another run/.test(apart.note) && row('erin').run.id === before && row('erin').run.total === on.total, 'page: a device with a different run keeps it on the device; the account\'s run is untouched', J([apart, before]));
		// a new run started there, having been told: it takes the account's place, and the old one is a step back
		const fresh = await three.D(async () => { const d = window.__descent; d.newRun(11); d.pause(); await d.idle(); return d.runAccount(); });
		const swapped = await waitFor(async () => row('erin').run.id === fresh.id, 10000);
		A(swapped && !fresh.held && row('erin').prev && row('erin').prev.id === before && row('erin').run.seed === 11, 'page: a new run started on a device that was shown the account\'s takes its place; the old one is kept a step back', J([fresh, row('erin').run.id, row('erin').prev && row('erin').prev.id]));
		// the run ends: the account no longer holds it
		await three.D(async () => { const d = window.__descent, HM = await import('/descent/js/harm.js'); HM.hurtPlayer(d.state(), 99, HM.SRC.spikes, { kill: true }); d.resume(); });
		const gone = await waitFor(async () => row('erin').run === null, 10000);
		A(gone && row('erin').prev.id === before, 'page: when the run ends it is cleared from the account', J(row('erin').run && row('erin').run.id));
		// a guest: nothing is asked or sent
		const g = await open('/descent/?seed=7', null);
		await g.D(async () => { const d = window.__descent; d.pause(); d.tick(30, ''); d.resume(); d.pause(); await d.idle(); }); await sleep(400);
		const guest = await g.D(() => ({ n: window.__descent.runSynced(), acct: window.__descent.runAccount() }));
		A(guest.n === 0 && guest.acct.known === null && [one, two, three, g].every((t) => t.errors.length === 0), 'page: a guest\'s run stays on the device; no page errors', J([guest, one.errors.slice(0, 2), two.errors.slice(0, 2), three.errors.slice(0, 2)]));
		// finn: an old device save with no id still reaches the account, under a name made from its seed
		const f1 = await open('/descent/?seed=5', 'finn'); await synced(f1, 1);
		const raw = await f1.D(async () => { const d = window.__descent; d.pause(); await d.idle(); const j = JSON.parse(localStorage.getItem(d.KEY)); delete j.id; return JSON.stringify(j); });
		await f1.ctx.close();
		sqlite.prepare('DELETE FROM mp_store WHERE key = ?').run('ds:finn:run');   // (a test's hand: the account as it was before runs were kept on it)
		const f2 = await browser.createBrowserContext().then(async (ctx) => { const page = await ctx.newPage(); const st = (await call('state', {}, tokens.finn)).state || { username: 'finn' }; await page.evaluateOnNewDocument((tok, st, raw) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); if (!localStorage.getItem('magepunk_descent_run_v1')) localStorage.setItem('magepunk_descent_run_v1', raw); } catch { /* ignore */ } }, tokens.finn, st, raw); await page.goto(`http://localhost:${PORT}/descent/`, { waitUntil: 'domcontentloaded' }); await page.waitForFunction(() => window.__descent && window.__descent.state(), { timeout: 30000 }); return { page, D: (fn, ...a) => page.evaluate(fn, ...a) }; });
		const old = await waitFor(async () => { const r = row('finn'); return r && r.run && r.run.seed === 5; }, 10000);
		A(old && row('finn').run.id === RS.runId(5, 0, 0) && (await f2.D(() => window.__descent.runAccount().id)) === RS.runId(5, 0, 0), 'page: a device save from before runs had ids is sent under a name made from its seed', J(row('finn') && row('finn').run && row('finn').run.id));
	}
	// ---------- stars are earned on the account (owner, 2026-12-10; descent/js/starpay.js, server/starpay.mjs)
	{
		const any = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
		const g = await open('/descent/?seed=5', 'gwen');
		const got = await waitFor(() => g.D(() => /^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(window.__descent.ticket())), 10000);
		const tk = await g.D(() => ({ tk: window.__descent.ticket(), kept: JSON.parse(localStorage.getItem('magepunk_descent_ticket_v1') || 'null'), id: window.__descent.runAccount().id }));
		A(got && tk.kept && tk.kept.tk === tk.tk && tk.kept.id === tk.id, 'stars: a signed-in run asks the server for its ticket as it begins, and keeps it beside the run (a reload pays the same run)', J(tk));
		const w0 = await g.D(() => window.__descent.wallet());
		await g.D(async () => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); d.pause(); d.tick(30, 'right'); s.p.gold = 4500; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); });
		const paid = await waitFor(() => g.D(() => { const p = window.__descent.pay(); return !!p && p.state === 'paid'; }), 10000);
		const end = await g.D(() => ({ pay: window.__descent.pay(), text: document.getElementById('ds-end-stars').textContent, line: document.getElementById('ds-end-wallet').textContent, wallet: window.__descent.wallet() }));
		const sp = any('starpay:gwen'), sw = any('stars:gwen');
		A(paid && end.pay.worth === 2 && end.pay.paid === 2 && end.text === '★ 2' && end.wallet === w0 + 2 && end.line.includes(String(w0 + 2)), 'stars: the run ends worth 2 (4,500 gold); the SERVER pays them, and the end panel and the wallet show it', J(end));
		A(sp && sp.by.descent === 2 && sw.e.games0 === 2 && Object.keys(sw.e).join() === 'games0' && Object.keys(sp.runs).length === 1, 'stars: they are on the account, under the server\'s own counter and this run\'s ticket; the device counted none', J([sp && sp.by, sp && Object.keys(sp.runs), sw && sw.e]));
		A(g.errors.length === 0, 'stars: no page errors', J(g.errors.slice(0, 2)));
		await g.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
