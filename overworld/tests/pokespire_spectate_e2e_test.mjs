// pokespire_spectate_e2e_test.mjs — a friend watches a live Pokespire run, and the run is paid, end to end: the REAL
// server handler (server/mp.mjs, bundled like the dev server, over sqlite) behind a static server, headless browsers:
//   alice plays /pokespire/ signed in (publish-pokespire, presence 'pokespire:<label>'), on the SERVER's seed;
//   bob, her friend, watches /pokespire/?spectate=alice (pokespire-state).
// Asserts bob's screen converges on alice's after her moves and is read-only, the live list and presence send a viewer to
// /pokespire/?spectate=alice, a stranger can't watch, the watcher count reaches alice, and when her run ends the server
// replays its record and pays her account its stars (once), while bob is offered the full run's replay.
//   node overworld/tests/pokespire_spectate_e2e_test.mjs
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';
import * as REC from '../../pokespire/js/record.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8673;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql); const bound = []; const api = { bind(...args) { bound.length = 0; bound.push(...args); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-pokespire-e2e-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => {
	const req = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.9.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) });
	return (await handler(req, { MP_DB })).json();
};
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		const ip = req.headers['x-test-ip'] || ('10.8.0.' + (req.socket.remotePort % 250 + 1));
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': ip, ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));

const tokens = {};
for (const n of ['alice', 'bob', 'carol']) tokens[n] = (await call('register', { username: n, password: 'pokespire-e2e-pass' })).token;
await call('add-friend', { username: 'alice' }, tokens.bob);
await call('add-friend', { username: 'bob' }, tokens.alice);
A(tokens.alice && tokens.bob && tokens.carol, 'three real accounts; alice and bob are friends');
const stateOf = async (n) => (await call('state', {}, tokens[n])).state || { username: n };

// ---------- the server actions on their own ----------
{
	const pub = await call('publish-pokespire', { seq: 1, label: 'Kanto · map 1', snapshot: { game: 'pokespire', v: { phase: 'map' } } }, tokens.carol);
	A(pub.ok, 'publish-pokespire accepts a signed-in runner', pub);
	const strangers = await call('pokespire-state', { username: 'carol' }, tokens.alice);
	A(strangers.error && /friend/.test(strangers.error), "a stranger can't read the run (friends only)", strangers);
	A(!!(await call('publish-pokespire', { seq: 1, label: 'x' })).error, 'publishing needs an account');
	A((await call('pears-state', { username: 'carol' }, tokens.carol)).snapshot == null, 'a Pokespire run is its own row (not a Pair of Pears run)');
	const over = await call('publish-pokespire', { seq: 2, label: 'x', over: true, replay: 'abc..0001' }, tokens.carol);
	A(over.ok, 'the last push may carry the run\'s replay link (<seed>.<campaign>.<acts>)', over);
}

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
	const open = async (who, url) => {
		const ctx = await browser.createBrowserContext();
		const page = await ctx.newPage();
		await page.setViewport({ width: 1400, height: 900 });
		const errors = [];
		page.on('pageerror', (e) => errors.push('pageerr: ' + e.message));
		const st = await stateOf(who);
		await page.evaluateOnNewDocument((tok, st) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } catch { /* ignore */ } }, tokens[who], st);
		await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
		return { page, errors };
	};
	const ready = (page) => waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 30000);
	const sig = (page) => page.evaluate(() => { const v = window.__pokespire.view(); return v ? JSON.stringify([v.phase, v.act, v.pos, v.money, v.team.map((m) => [m.species, m.hp, m.level, m.deck.length]), v.combat && v.combat.units.map((u) => [u.uid, u.hp, u.block])]) : null; });

	const alice = await open('alice', '/pokespire/');
	A(await ready(alice.page), 'alice: the page is ready (signed in)');
	await alice.page.evaluate(() => window.__pokespire.newRun('kanto'));
	A(await waitFor(() => alice.page.evaluate(() => !!window.__pokespire.view()), 8000), 'alice starts the Kanto campaign');
	const rec = await alice.page.evaluate(() => window.__pokespire.record());
	A(/^[0-9a-z]{7,10}-[0-9a-f]{12}$/.test(rec.seed), 'her run is begun with the SERVER\'s seed (the run that pays)', rec.seed);
	const live = await waitFor(async () => ((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice' && f.kind === 'pokespire'), 12000);
	A(live, "bob's live list shows alice playing Pokespire (kind 'pokespire')", await call('live-friends', {}, tokens.bob));
	const af = ((await call('friends', {}, tokens.bob)).friends || []).find((f) => f.username === 'alice');
	A(af && /^pokespire:Kanto/.test(af.status), "alice's presence is 'pokespire:Kanto · …'", af);
	A(!((await call('live-friends', {}, tokens.carol)).live || []).some((f) => f.username === 'alice'), "a stranger's live list doesn't show alice");

	const bob = await open('bob', '/pokespire/?spectate=alice');
	A(await ready(bob.page), 'bob: the spectator page is ready');
	A(await waitFor(async () => { const a = await sig(alice.page); return a && (await sig(bob.page)) === a; }, 15000), 'bob sees alice\'s screen (choosing her partner)');
	A(await bob.page.evaluate(() => window.__pokespire.legal() === null && [...document.querySelectorAll('.ps-main .btn')].every((b) => b.disabled)), 'the spectator\'s screen is read-only');
	// alice plays: her partner, a node, a card
	await alice.page.evaluate(() => { const P = window.__pokespire; P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); });
	A(await waitFor(async () => (await sig(bob.page)) === (await sig(alice.page)) && (await bob.page.evaluate(() => window.__pokespire.view().phase)) === 'combat', 15000), 'after her moves bob\'s screen follows her into the fight');
	await alice.page.evaluate(() => { const P = window.__pokespire; const a = P.legal().find((x) => x.t === 'fight' && x.a.t === 'play'); if (a) P.act(a); });
	A(await waitFor(async () => (await sig(bob.page)) === (await sig(alice.page)), 15000), 'and follows each card she plays');
	A(await waitFor(() => alice.page.evaluate(() => /1/.test((document.getElementById('ps-banner') || {}).textContent || '') && !document.getElementById('ps-banner').hidden), 15000), 'alice sees she has 1 watcher');
	const carol = await open('carol', '/pokespire/?spectate=alice');
	await ready(carol.page);
	A(await waitFor(() => carol.page.evaluate(() => /only friends/i.test((document.getElementById('ps-banner') || {}).textContent || '')), 15000) && (await carol.page.evaluate(() => window.__pokespire.view())) === null, 'a stranger who opens the watch link sees nothing ("Only friends can watch")');

	// alice's run is played to its end (the game's plain player, through the page's act): the server pays it
	const w0 = await alice.page.evaluate(() => window.__pokespire.wallet());
	await alice.page.evaluate(async () => {
		const { chooseRun } = await import('/pokespire/js/autoplay.js'); const P = window.__pokespire;
		let x = 12345; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
		for (let i = 0; i < 6000 && !['won', 'lost'].includes(P.run().phase); i++) P.act(chooseRun(P.run(), P.engine.legalRun, r));
	});
	const end = await alice.page.evaluate(() => ({ phase: window.__pokespire.run().phase, rec: window.__pokespire.record() }));
	A(['won', 'lost'].includes(end.phase), 'alice\'s run ends', end.phase);
	const worth = REC.starsFor(REC.replay(end.rec.seed, end.rec.campaign, end.rec.acts).R) + (end.phase === 'won' ? REC.STARS.firstChampion : 0);
	A(await waitFor(() => alice.page.evaluate(() => (window.__pokespire.pay() || {}).state === 'paid'), 20000), 'the server replays her record and pays her account', await alice.page.evaluate(() => window.__pokespire.pay()));
	const paid = await alice.page.evaluate(() => window.__pokespire.pay().paid), w1 = await alice.page.evaluate(() => window.__pokespire.wallet());
	A(paid === worth && w1 === w0 + worth, `she is paid what the run earned (${worth} ★: 2 a fight won, 10 a Gym), into her star wallet`, { paid, worth, w0, w1 });
	const again = await call('stars-earn', { game: 'pokespire', seed: end.rec.seed, campaign: end.rec.campaign, acts: end.rec.acts }, tokens.alice);
	A(again.paid === 0 && again.already, 'the same run sent again is not paid again');
	A(await waitFor(() => alice.page.evaluate(() => /paid to your account/.test((document.querySelector('.ps-pay') || {}).textContent || '')), 5000), 'her end screen says what was paid');
	// bob: the end reaches him, with the full run's replay
	A(await waitFor(() => bob.page.evaluate(() => ['won', 'lost'].includes((window.__pokespire.view() || {}).phase)), 20000), 'the end of the run reaches bob');
	A(await waitFor(async () => !((await call('live-friends', {}, tokens.bob)).live || []).some((f) => f.username === 'alice'), 20000), 'alice drops off the live list');
	const st = await call('pokespire-state', { username: 'alice' }, tokens.bob);
	A(st.over && st.replay === `${end.rec.seed}.${end.rec.campaign}.${end.rec.acts}`, 'the server hands her spectators the run\'s replay link', { over: st.over, replay: String(st.replay).slice(0, 60) });
	A(alice.errors.length === 0 && bob.errors.length === 0, 'no page errors', [...alice.errors, ...bob.errors].slice(0, 3));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
if (browser) await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
