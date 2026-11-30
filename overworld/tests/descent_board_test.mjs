// descent_board_test.mjs — Descent stage 7, part 4: the leaderboards, over the REAL server handler (server/mp.mjs,
// bundled like the dev server, over sqlite), then in a real browser.
//   server    run-score 'descent' keeps each player's best run by gold (then a win, then the level); a worse run does
//             not replace it; 'descent_tunnel' is its own board; bad numbers are refused; a guest can not post
//   page      a signed-in run that ends is posted to the right board (a tunnel run to the tunnel board; an abandoned
//             run to neither); the camp's Leaderboard page lists the board, marks you, and switches boards by keyboard;
//             a guest is told to sign in and shown their best on the device
//   node overworld/tests/descent_board_test.mjs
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
const PORT = 8673;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(150); } return false; }

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-board-')), 'mp.bundle.mjs');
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

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, camp) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 800 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	const st = who ? ((await call('state', {}, tokens[who])).state || { username: who }) : null;
	await page.evaluateOnNewDocument((tok, st, camp) => { try { localStorage.setItem('micatro_sfx', '0'); if (camp) localStorage.setItem('magepunk_descent_camp_v1', camp); if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } } catch { /* ignore */ } }, who ? tokens[who] : null, st, camp || '');
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__descent, { timeout: 30000 });
	const t = { ctx, page, errors, D: (fn, ...a) => page.evaluate(fn, ...a) };
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	return t;
}
const board = () => ({ shown: !document.getElementById('ds-list').hidden, tabs: [...document.querySelectorAll('#ds-list-rows button')].map((b) => b.textContent + (b.classList.contains('bal-green') ? '*' : '')), rows: [...document.querySelectorAll('.ds-board-row')].map((r) => r.textContent + (r.classList.contains('ds-board-me') ? ' (me)' : '')), notes: [...document.querySelectorAll('.ds-board p')].map((p) => p.textContent).join(' | '), focus: (document.querySelector('#ds-list .ds-focus') || {}).textContent });
const die = async (gold) => { const d = window.__descent, s = d.state(), HM = await import('/descent/js/harm.js'); d.pause(); s.p.gold = gold; HM.hurtPlayer(s, 99, HM.SRC.spikes, { kill: true }); d.resume(); await new Promise((r) => setTimeout(r, 400)); return { ended: d.ended(), level: s.level }; };

try {
	// ---------- the server
	const a1 = await call('run-score', { mode: 'descent', gold: 5000, level: 4, won: false, who: 1 }, tokens.alice);
	const b1 = await call('run-score', { mode: 'descent', gold: 9000, level: 3, won: false, who: 0 }, tokens.bob);
	const a2 = await call('run-score', { mode: 'descent', gold: 3000, level: 9, won: false }, tokens.alice);
	A(a1.ok && a1.better && a1.rank === 1 && b1.rank === 1 && a2.ok && !a2.better && a2.best.gold === 5000 && a2.rank === 2, 'server: a player\'s best run is kept by gold; a worse run does not replace it', J([a1, b1.rank, a2]));
	const c1 = await call('run-score', { mode: 'descent', gold: 9000, level: 11, won: true, who: 3 }, tokens.carol);
	const top = await call('run-leaderboard', { mode: 'descent' }, tokens.alice);
	A(c1.rank === 1 && top.top.map((e) => e.name).join() === 'carol,bob,alice' && top.top[0].won === true && top.top[0].who === 3 && top.you.rank === 3 && top.you.gold === 5000, 'server: the board is by gold, then a win; it says where you stand', J(top));
	const t1 = await call('run-score', { mode: 'descent_tunnel', gold: 20000, level: 7, won: false }, tokens.alice);
	const tun = await call('run-leaderboard', { mode: 'descent_tunnel' }, tokens.bob), full = await call('run-leaderboard', { mode: 'descent' }, tokens.bob);
	A(t1.rank === 1 && tun.top.length === 1 && tun.top[0].name === 'alice' && tun.you === null && full.top[0].name === 'carol' && full.top.length === 3, 'server: tunnel runs have their own board, and do not touch the full one', J([tun, full.top.map((e) => e.name)]));
	const bad = [await call('run-score', { mode: 'descent', gold: -1, level: 2 }, tokens.bob), await call('run-score', { mode: 'descent', gold: 9e9, level: 2 }, tokens.bob), await call('run-score', { mode: 'descent', gold: 100, level: 13 }, tokens.bob), await call('run-score', { mode: 'descent', gold: '100', level: 2 }, tokens.bob), await call('run-score', { mode: 'descent', gold: 100, level: 2 })];
	const after = await call('run-leaderboard', { mode: 'descent' }, tokens.bob);
	A(bad.every((r) => r.error) && after.you.gold === 9000 && after.top.length === 3, 'server: gold or a level out of range is refused, and so is a guest; the board is unchanged', J(bad.map((r) => r.error)));
	const odd = await call('run-score', { mode: 'descent', gold: 9500, level: 2, won: 'yes', who: 9 }, tokens.bob);
	A(odd.best.won === false && odd.best.who === 0 && odd.rank === 1, 'server: a win must be a true win, and an unknown adventurer is the Delver', J(odd.best));

	// ---------- the page: dave plays signed in
	tokens.dave = (await call('register', { username: 'dave', password: 'descent-e2e-pass' })).token;
	const d = await open('/descent/?seed=7', 'dave');
	await d.page.waitForFunction(() => window.__descent.live(), { timeout: 15000 }).catch(() => {});
	const end = await d.D(die, 12000);
	const posted = await waitFor(async () => ((await call('run-leaderboard', { mode: 'descent' }, tokens.dave)).you || {}).gold === 12000, 8000);
	const now = await call('run-leaderboard', { mode: 'descent' }, tokens.dave);
	A(end.ended && posted && now.top[0].name === 'dave' && now.you.rank === 1 && now.you.level === 1, 'page: a signed-in run that ends is posted to the full board', J([end, now.you]));
	// to camp, the Leaderboard page by keyboard
	await d.D(() => document.getElementById('ds-end-camp').click()); await d.frames(2);
	const where = await d.D(() => [...document.querySelectorAll('#ds-pause-main button:not([hidden])')].map((b) => b.id));
	for (let i = 0; i < where.indexOf('ds-board-btn'); i++) await d.page.keyboard.press('ArrowDown');
	await d.page.keyboard.press('KeyZ');
	await d.page.waitForFunction(() => document.querySelectorAll('.ds-board-row').length > 0, { timeout: 8000 }).catch(() => {});
	const page1 = await d.D(board);
	if (SHOTS) await d.page.screenshot({ path: path.join(SHOTS, 'board.png') });
	A(where.includes('ds-board-btn') && page1.shown && page1.tabs.join() === 'Full runs*,Tunnel runs' && page1.rows.length === 4 && /^1\. dave · 12,000 gold/.test(page1.rows[0]) && /\(me\)$/.test(page1.rows[0]) && /Reached level 1 as the Delver/.test(page1.rows[0]) && /2\. bob · 9,500 gold/.test(page1.rows[1]) && /Beat the Gearmaw as the Wanderer/.test(page1.rows[2]) && /You are number 1 with 12,000 gold/.test(page1.notes) && page1.focus === 'Full runs', 'page: the camp\'s Leaderboard (by keyboard) lists the full board, marks you, and says where you stand', J(page1));
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('KeyZ');
	await d.page.waitForFunction(() => /alice/.test((document.querySelector('.ds-board') || {}).textContent || ''), { timeout: 8000 }).catch(() => {});
	const page2 = await d.D(board);
	A(page2.tabs.join() === 'Full runs,Tunnel runs*' && page2.rows.length === 1 && /^1\. alice · 20,000 gold/.test(page2.rows[0]) && /Finish a run to be on it/.test(page2.notes) && page2.focus === 'Tunnel runs', 'page: Tunnel runs is the other board', J(page2));
	await d.page.keyboard.press('KeyX'); await d.frames(2);
	const backAt = await d.D(() => (document.querySelector('#ds-pause .ds-focus') || {}).id);
	A(backAt === 'ds-board-btn', 'page: Back returns to the camp\'s menu, on Leaderboard', String(backAt));
	// an abandoned run is not a score
	await d.D(() => document.getElementById('ds-new').click()); await d.frames(3);
	await d.D(() => { const w = window.__descent, s = w.state(); w.pause(); s.p.gold = 99000; s.bank = { levels: 1, gold: 99000 }; const b = document.getElementById('ds-to-camp'); b.click(); b.click(); });
	await sleep(1200);
	const still = await call('run-leaderboard', { mode: 'descent' }, tokens.dave);
	A(still.you.gold === 12000, 'page: an abandoned run is not posted', J(still.you));
	// a tunnel run goes to the tunnel board
	const e = await open('/descent/', 'dave', J({ v: 1, seen: {}, dig: { gold: 0, pots: 3, open: 3 } }));
	await e.frames(3);
	await e.D(() => { document.getElementById('ds-dig-btn').click(); document.querySelector('#ds-list-rows button[data-tunnel="2forge"]').click(); });
	await e.frames(3);
	await e.D(die, 7000);
	const tp = await waitFor(async () => ((await call('run-leaderboard', { mode: 'descent_tunnel' }, tokens.dave)).you || {}).gold === 7000, 8000);
	const fullNow = await call('run-leaderboard', { mode: 'descent' }, tokens.dave), tunNow = await call('run-leaderboard', { mode: 'descent_tunnel' }, tokens.dave);
	A(tp && tunNow.you.level === 5 && tunNow.top.map((x) => x.name).join() === 'alice,dave' && fullNow.you.gold === 12000, 'page: a tunnel run is posted to the tunnel board only', J([tunNow.you, fullNow.you]));
	// a guest
	const g = await open('/descent/', null, J({ v: 1, seen: {}, best: { gold: 4200, level: 3, short: 0 } }));
	await g.frames(3);
	await g.D(() => document.getElementById('ds-board-btn').click()); await g.frames(3);
	const guest = await g.D(board);
	A(guest.shown && guest.rows.length === 0 && /Sign in to see the board/.test(guest.notes) && /4,200 gold/.test(guest.notes), 'page: a guest is told to sign in, and shown their best on this device', J(guest));
	A(d.errors.length === 0 && e.errors.length === 0 && g.errors.length === 0, 'page: no errors', J([d.errors.slice(0, 2), e.errors.slice(0, 2), g.errors.slice(0, 2)]));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
