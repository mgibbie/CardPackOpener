// starpay_solo_page_test.mjs — STARS ARE EARNED ON THE ACCOUNT, in a real browser, for the solo runs (owner, 2026-12-10;
// server/starpay.mjs). A signed-in painter's page against the REAL server handler over sqlite:
//   * Marblefall (its own page code): New Run asks the server for the run's seed; the run is played; when it is over the
//     server plays it again and pays the account, and the end screen says "+5 ★"; the device counted nothing itself;
//   * a run on a seed that was typed in is practice: it plays the same and the end screen says it pays no stars;
//   * Inkwell (the shared solo-run page code, site/solorun.js; the server replays it with the dictionary): New Run takes
//     the server's seed too, and its run goes to the server when it ends.
// (A guest's run pays nothing and says to sign in: each game's own page test. The server's checks: starpay_server_test.)
//   node overworld/tests/starpay_solo_page_test.mjs
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';
import * as MF from '../../marblefall/js/engine.js';

process.env.MP_GC_RATE = '0';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 9847;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 600) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }

// (what the server reads from the site itself, to play an Inkwell or Shadow Circuit run again: here, this checkout's files)
const MP_STATIC = async (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { const r = st.run(...b); return { meta: { changes: r.changes } }; }, async all() { return { results: st.all(...b) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-starpay-page-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let apiN = 0;
const api = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.3.' + (1 + (apiN >> 8 & 0xff)) + '.' + (1 + (apiN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB, MP_STATIC })).json();
const dbRow = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.txt': 'text/plain', '.woff2': 'font/woff2' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) {
		let raw = ''; for await (const c of req) raw += c;
		if (!req.headers.authorization || u !== '/api/mp') { res.writeHead(401, { 'content-type': 'application/json' }); res.end('{"error":"not logged in"}'); return; }
		try { const r = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.2.0.' + (req.socket.remotePort % 250 + 1), authorization: req.headers.authorization }, body: raw }), { MP_DB, MP_STATIC }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); }
		catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
	const USER = 'solopainter', tok = (await api('register', { username: USER, password: 'solo-page-pass' })).token, state = (await api('state', {}, tok)).state || { username: USER };
	const open = async (url, hook) => {
		const ctx = await browser.createBrowserContext(), page = await ctx.newPage(), errors = [];
		await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
		page.on('pageerror', (e) => errors.push(e.message));
		await page.evaluateOnNewDocument((tok, st) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('micatro_music', '0'); localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } catch { /* ignore */ } }, tok, state);
		await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
		const ok = await waitFor(() => page.evaluate((hook) => !!(window[hook] && window[hook].ready), hook), 30000);
		return { ctx, page, errors, ok };
	};

	// ---------------- Marblefall: a run that pays
	{
		const t = await open('/marblefall/', '__marblefall');
		A(t.ok, 'Marblefall: the page is ready (signed in)');
		await t.page.evaluate(() => window.__marblefall.newRun());
		A(await waitFor(() => t.page.evaluate(() => !!window.__marblefall.S), 8000), 'New Run: a run begins');
		const seed = await t.page.evaluate(() => window.__marblefall.S.seed);
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(seed), 'its seed is the server\'s (asked for when the run began)', seed);
		/** One drop: the best slot while on level 1, the worst after (so the run clears 1 level and is then lost). */
		const drop = () => t.page.evaluate(() => { const G = window.__marblefall, E = G.E, S = G.S; G.skip(); if (!S) return 'gone'; if (S.phase === 'shop') { G.act({ t: 'next' }); G.skip(); return G.S ? G.S.phase : 'gone'; } if (S.phase !== 'play') return S.phase; const best = S.level === 1; let pick = 0, val = best ? -1 : Infinity; for (let s = 0; s < E.SLOTS; s++) { const d = E.simulate(S.board, S.charms, s, E.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (best ? d.score > val : d.score < val) { val = d.score; pick = s; } } G.act({ t: 'drop', slot: pick }); G.skip(); return G.S ? G.S.phase : 'gone'; });
		let ph = 'play'; for (let i = 0; i < 60 && (ph === 'play' || ph === 'shop'); i++) ph = await drop();
		A(ph === 'lost' || ph === 'won', 'the run is played to its end (1 level cleared, then lost)', ph);
		A(await waitFor(() => t.page.evaluate(() => { const e = document.getElementById('mf-over-stars'); return !!e && e.dataset.pay === 'paid'; }), 10000), 'the end screen waits for the server, which answers: paid');
		const end = await t.page.evaluate(() => ({ text: document.getElementById('mf-over-stars').textContent, wallet: window.__marblefall.wallet(), shown: document.getElementById('mf-over-wallet').textContent, level: window.__marblefall.S ? window.__marblefall.S.level : null }));
		const acct = dbRow('starpay:' + USER), wal = dbRow('stars:' + USER);
		A(end.text === `+${MF.STARS.PER_LEVEL} ★` && end.wallet === MF.STARS.PER_LEVEL && end.shown === String(MF.STARS.PER_LEVEL), `the server played the run again and paid ${MF.STARS.PER_LEVEL} stars for its 1 cleared level; the end screen and the wallet show them`, end);
		A(acct && acct.by.marblefall === MF.STARS.PER_LEVEL && wal.e.games0 === MF.STARS.PER_LEVEL && Object.keys(wal.e).join() === 'games0', 'the stars are on the ACCOUNT under the server\'s own counter; this device counted none itself', { by: acct && acct.by, e: wal && wal.e });
		// a seed that was typed in: practice
		await t.page.evaluate(() => { document.querySelectorAll('.bal-modal-bg, .mf-modal-bg').forEach((e) => e.remove()); return window.__marblefall.newRun('my-lucky-seed'); });
		await sleep(300);
		ph = 'play'; for (let i = 0; i < 60 && (ph === 'play' || ph === 'shop'); i++) ph = await drop();
		A(await waitFor(() => t.page.evaluate(() => { const e = document.getElementById('mf-over-stars'); return !!e && e.dataset.pay === 'practice'; }), 10000), 'a run on a seed that was typed in is played the same, and the server calls it practice');
		const pr = await t.page.evaluate(() => ({ text: document.getElementById('mf-over-stars').textContent, wallet: window.__marblefall.wallet() }));
		A(pr.text === 'practice run: no stars' && pr.wallet === MF.STARS.PER_LEVEL && dbRow('starpay:' + USER).total === MF.STARS.PER_LEVEL, 'its end screen says so, and nothing was paid for it', pr);
		A(!t.errors.length, 'Marblefall: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
	// ---------------- Inkwell: the shared solo-run page code (the server replays it with the dictionary)
	{
		const t = await open('/inkwell/', '__inkwell');
		A(t.ok, 'Inkwell: the page is ready (signed in)');
		await t.page.evaluate(() => window.__inkwell.newRun());
		A(await waitFor(() => t.page.evaluate(() => !!window.__inkwell.S), 8000), 'New Run: a run begins');
		const seed = await t.page.evaluate(() => window.__inkwell.S.seed), runs0 = Object.keys(dbRow('starpay:' + USER).runs).length;
		A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(seed), 'its seed is the server\'s too', seed);
		await t.page.evaluate(() => window.__inkwell.newRun());   // (given up: the run that was going is ended, and sent)
		A(await waitFor(() => Object.keys(dbRow('starpay:' + USER).runs).length === runs0 + 1, 8000), 'a run given up is sent to the server as its one result (nothing cleared: 0 stars, and that run is done)');
		const acct = dbRow('starpay:' + USER);
		A(!acct.by.inkwell && acct.total === MF.STARS.PER_LEVEL && await t.page.evaluate(() => window.__inkwell.wallet()) === MF.STARS.PER_LEVEL, 'it paid nothing, and the wallet on this page is the account\'s (the 5 stars from Marblefall)', acct.by);
		A(!t.errors.length, 'Inkwell: no page errors', t.errors.slice(0, 3));
		await t.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { if (browser) await browser.close(); server.close(); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
