// pokespire_levelopen_e2e_test.mjs — S7's harder levels, END TO END IN A BROWSER, on a real account.
// The server's rule (a level opens when the run below it is won, played again by the server) and the menu's picker were
// each tested alone; nobody had watched a signed-in account open a level by really winning. Here:
//   the real server handler (server/mp.mjs, over sqlite) behind a static server; a real account; a seed the SERVER issued
//   for it; the run played to its last action (by the game's own better test player, in node: no cheating, the server
//   plays the record again); the PAGE resumes that run and makes the winning move itself. Then:
//     - the server pays the run and says level 1 is open; the page says so ("Level 1 is open") and its menu shows the picker;
//     - a run begun at level 1 carries the level in its record and shows it in the top bar;
//     - the account still has level 1 after a reload (it is the account's, not the device's);
//     - another account, which won nothing, sees no picker.
//
//   node overworld/tests/pokespire_levelopen_e2e_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import puppeteer from 'puppeteer-core';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { chooseRunBetter } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8705;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 600) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }
const lcg = (x) => () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);

// ---------- the real handler over sqlite ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql); const bound = []; const api = { bind(...args) { bound.length = 0; bound.push(...args); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-pokespire-level-')), 'mp.bundle.mjs');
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
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.8.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));

const tokens = {};
for (const n of ['alice', 'bob']) tokens[n] = (await call('register', { username: n, password: 'pokespire-level-pass' })).token;
A(tokens.alice && tokens.bob, 'two real accounts');
const stateOf = async (n) => (await call('state', {}, tokens[n])).state || { username: n };
A(((await call('stars-earned', {}, tokens.alice)).levels || {}).pokespire === 0, 'a new account has no harder level open');

// ---------- a run the server began for alice, played to its last action ----------
// (the better test player wins about four runs in ten: seeds are asked for until one is won. Each is the server's own.)
let won = null, tries = 0;
const t0 = Date.now();
while (!won && tries < 40 && Date.now() - t0 < 240000) {
	tries++;
	const seed = (await call('stars-seed', { game: 'pokespire' }, tokens.alice)).seed;
	if (!seed) break;
	let R = Rec.startRun(seed, '', Run.RUN_REV, 0), acts = Rec.head(Run.RUN_REV, 0), prev = acts, lastAct = null, n = 0;
	const r = lcg(tries * 7919 + 5);
	while (R.phase !== 'won' && R.phase !== 'lost' && n++ < 4000) { const a = chooseRunBetter(R, Run.legalRun, r); prev = acts; lastAct = a; acts += Rec.encode(R, a); R = Run.actRun(R, a); }
	if (R.phase === 'won') won = { seed, acts, before: prev, last: lastAct };
	await sleep(3);   // (the next seed is of a later millisecond)
}
A(!!won, `a run on a seed the server issued was won by the test player (${tries} ${tries === 1 ? 'seed' : 'seeds'}, ${Math.round((Date.now() - t0) / 1000)}s)`);
if (!won) { server.close(); console.log(`\n${pass} passed, ${fail + 1} failed`); process.exit(1); }
A(/-/.test(won.seed) && Rec.levelOf(won.acts) === 0 && Rec.count(won.acts) === Rec.count(won.before) + 1, 'it is a plain run (level 0), one action from its end');

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	const open = async (who, save) => {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 4).map((l) => l.trim().replace(/https?:\/\/[^/]+/, '')).join(' | ')));
		await page.evaluateOnNewDocument((tok, st, sv) => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); if (sv && !localStorage.getItem('magepunk_pokespire_v1')) localStorage.setItem('magepunk_pokespire_v1', sv); } catch { /* ignore */ } }, tokens[who], await stateOf(who), save || null);
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		return { page, errors };
	};
	const shot = async (page, n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `levelopen_${n}.png`) }); };
	const menu = (page) => page.evaluate(() => { const q = (s) => document.querySelector(s); return { row: !!q('.ps-levelrow'), name: q('.ps-levelname') ? q('.ps-levelname').textContent : null, text: q('.ps-leveltext') ? q('.ps-leveltext').textContent : null, lv: window.__pokespire.level(), cont: !!q('.b-continue') }; });

	// ---- alice: the run is resumed in the page, which makes the winning move
	const a = await open('alice', JSON.stringify({ v: 1, ts: Date.now(), run: { seed: won.seed, campaign: '', acts: won.before, paid: false } }));
	await sleep(600);
	const m0 = await menu(a.page);
	A(!m0.row && m0.lv.open === 0 && m0.cont, 'alice, signed in: no level picker yet, and her run can be continued', m0);
	await a.page.click('.b-continue');
	A(await waitFor(() => a.page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase !== 'won' && v.phase !== 'lost'; }), 8000), 'the run is resumed where it stood');
	const lastOk = await a.page.evaluate((act) => { const P = window.__pokespire, same = (x, y) => JSON.stringify(x) === JSON.stringify(y); return P.legal().some((x) => same(x, act)); }, won.last);
	A(lastOk, 'its last action is legal on the page', won.last);
	await a.page.evaluate((act) => window.__pokespire.act(act), won.last);
	A(await waitFor(() => a.page.evaluate(() => window.__pokespire.run().phase === 'won'), 5000), 'the page makes the winning move: Champion');
	A(await waitFor(() => a.page.evaluate(() => { const p = window.__pokespire.pay(); return !!p && p.state !== 'wait'; }), 15000), 'the page sent the run to the server and heard back');
	const pay = await a.page.evaluate(() => { const P = window.__pokespire, t = document.getElementById('ps-toast'); return { pay: P.pay(), level: P.level(), toast: t && !t.hidden ? t.textContent : null }; });
	A(pay.pay.state === 'paid' && pay.pay.paid > 0, `the server played the run again and paid it (${pay.pay.paid} stars)`, pay.pay);
	A(pay.level.open === 1 && pay.pay.opened === 1, 'and said level 1 is open on the account', pay);
	A(/Level 1 is open/.test(pay.toast || ''), 'the page says so: "Level 1 is open"', pay.toast);
	A(await waitFor(() => a.page.evaluate(() => document.getElementById('stage').dataset.phase === 'won'), 5000), 'the end of the run is on the screen');
	await shot(a.page, '1_won');
	const row = sqlite.prepare("SELECT value FROM mp_store WHERE key = 'starpay:alice'").get();
	A(row && JSON.parse(row.value).once.includes('pokespire:level:1'), "the account's row holds the level (pokespire:level:1)");
	A(((await call('stars-earned', {}, tokens.alice)).levels || {}).pokespire === 1 && ((await call('stars-earned', {}, tokens.bob)).levels || {}).pokespire === 0, 'the server says: alice 1, bob 0');

	// ---- the menu: the picker is there; level 1 is chosen with the plus; the run carries it
	await a.page.evaluate(() => window.__pokespire.menu());
	A(await waitFor(async () => (await menu(a.page)).row, 3000), 'back on the menu, the level picker has appeared');
	const m1 = await menu(a.page);
	A(/plain game/i.test(m1.name || '') && /1 harder level open/.test(m1.name || '') && m1.lv.chosen === 0, 'it stands on the plain game, with 1 harder level open', m1.name);
	// (the run that was won said its last word to the watchers 1.5 s after it ended: by then the player is here, at the menu, with no run. It read the run then, and threw.)
	await sleep(1700);
	A(a.errors.length === 0, 'the menu, 1.7 s after the run ended: the last word to the watchers threw nothing', a.errors.slice(0, 3));
	await a.page.click('.b-level-up');
	await sleep(150);
	const m2 = await menu(a.page);
	await shot(a.page, '2_menu');
	A(m2.lv.chosen === 1 && /Level 1 of 1 open/.test(m2.name || '') && (m2.text || '').includes(Run.LEVELS[0]), 'the plus chooses level 1, and what it adds is written', [m2.name, m2.text]);
	await a.page.evaluate(() => window.__pokespire.newRun(''));
	A(await waitFor(() => a.page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000), 'a new run begins');
	const run1 = await a.page.evaluate(() => { const P = window.__pokespire, r = P.record(), b = document.querySelector('.ps-hudlevel'); return { level: P.run().level || 0, view: P.view().level, acts: r.acts, seed: r.seed, badge: b ? b.textContent : null }; });
	await shot(a.page, '3_level1');
	A(run1.level === 1 && run1.view === 1 && Rec.levelOf(run1.acts) === 1 && run1.acts.startsWith(Rec.head(Run.RUN_REV, 1)) && /-/.test(run1.seed), `the run is at level 1, on a seed of the server's, and its record says so (${run1.acts.slice(0, 8)})`, run1);
	A(/Level 1/.test(run1.badge || ''), 'the top bar shows "Level 1"', run1.badge);
	A(a.errors.length === 0, 'no errors on alice\'s page', a.errors.slice(0, 3));

	// ---- the level is the ACCOUNT's: a fresh browser, signed in as alice, has it; bob's has none
	const a2 = await open('alice');
	A(await waitFor(async () => (await menu(a2.page)).row, 6000) && (await menu(a2.page)).lv.open === 1, 'another device signed in as alice shows the picker with level 1 open');
	const b = await open('bob');
	await sleep(1200);
	const mb = await menu(b.page);
	A(!mb.row && mb.lv.open === 0, 'bob, who has won nothing, sees no picker', mb);
	// (and bob cannot start at level 1 by asking the page to: the page keeps to what the server opened)
	const forced = await b.page.evaluate(async () => { const P = window.__pokespire; P.setLevel(1); P.newRun(''); for (let i = 0; i < 80 && !(P.view() && P.view().phase === 'starter'); i++) await new Promise((r) => setTimeout(r, 50)); return { level: P.run().level || 0, chosen: P.level().chosen }; });
	A(forced.level === 0 && forced.chosen === 0, 'bob cannot choose a level his account has not opened', forced);
	A(a2.errors.length === 0 && b.errors.length === 0, 'no errors on the other pages', [...a2.errors, ...b.errors].slice(0, 3));
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
