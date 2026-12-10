// descent_coop_test.mjs — Descent stage 10, part 3: playing together, in two real browsers, on the real API handler
// and the relay (server/relay/dev.mjs: the room the Cloudflare Worker wraps).
//   the door  a guest is asked to sign in; a signed-in player gets Make a room / Join with a code, worked by the keys
//   the room  the maker is shown the code and the link; a second player opening the link is listed; only the host can start
//   the run   the host starts: both pages play ONE run (the same state at every tick compared); each sees the other's
//             adventurer move; keyboard on one page, a controller on the other, and the touch buttons
//   the menu  it does not stop the run
//   a drop    one page's socket closes: the other is told who is away; the page joins again by itself and is level
//   the end   the run's stars are paid to each player once; back in the room the host can start another
//   the camp  the camp's menu has the way in
//   SHOTS=<dir> writes screenshots.   node overworld/tests/descent_coop_test.mjs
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
const PORT = 8685, RELAY = 8686, RELAY_URL = 'ws://localhost:' + RELAY;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }

// ---------- the real handler over sqlite, the pages, and the relay ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-descent-coop-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const { startRelay } = await import(pathToFileURL(path.join(ROOT, 'server/relay/dev.mjs')).href);
const relay = await startRelay({ port: RELAY, site: 'http://localhost:' + PORT });
const tokens = {};
for (const n of ['alice', 'bob']) tokens[n] = (await call('register', { username: n, password: 'descent-coop-pass' })).token;

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, vp) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp || { width: 1100, height: 700 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	const st = who ? (await call('state', {}, tokens[who])).state || { username: who } : null;
	await page.evaluateOnNewDocument((tok, st) => {
		try { localStorage.setItem('micatro_sfx', '0'); if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); } } catch { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	}, who ? tokens[who] : null, st);
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, who };
	t.D = (fn, ...a) => page.evaluate(fn, ...a);
	t.panel = () => page.evaluate(() => { const o = document.getElementById('ds-coop'); return o && !o.hidden ? { title: o.querySelector('h2').textContent, text: o.innerText, buttons: [...o.querySelectorAll('button, a.bal-btn')].map((b) => [b.id || b.textContent, !!b.disabled]), focus: (o.querySelector('.ds-focus') || {}).id || (o.querySelector('.ds-focus') || {}).textContent || '' } : null; });
	t.hook = (fn, ...a) => page.evaluate(fn, ...a);
	t.pad = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.me = () => page.evaluate(() => { const c = window.__descentCoop, s = c.state(), ss = c.session(); return s ? { phase: c.phase(), seat: c.seat(), t: ss.t, n: s.team.length, xs: s.team.map((m) => m.p.x), modes: s.team.map((m) => m.p.mode), status: c.status(), away: [...ss.away], level: ss.level(), shown: c.shown(), run: s.phase } : { phase: c.phase() }; });
	return t;
}
const Q = '&relay=' + encodeURIComponent(RELAY_URL);

try {
	// ---------- the door
	const guest = await open('/descent/?coop=1' + Q, null);
	await waitFor(async () => !!(await guest.panel()), 15000);
	const gp = await guest.panel();
	A(gp && /Sign in/.test(gp.text) && gp.buttons.length === 2 && guest.errors.length === 0, 'the door: a guest is asked to sign in', J([gp && gp.text, guest.errors.slice(0, 2)]));
	await guest.ctx.close();

	const alice = await open('/descent/?coop=1&seed=7' + Q, 'alice');   // (seed 7: there is room to run right of the entrance)
	await waitFor(async () => { const p = await alice.panel(); return p && p.buttons.some((b) => b[0] === 'ds-coop-make'); }, 15000);
	const door = await alice.panel();
	await alice.page.keyboard.press('ArrowDown'); const f1 = (await alice.panel()).focus;
	await alice.page.keyboard.press('ArrowUp'); const f0 = (await alice.panel()).focus;
	A(door && door.title === 'Play together' && J(door.buttons.map((b) => b[0])) === J(['ds-coop-make', 'ds-coop-join', 'Back to camp']) && f1 === 'ds-coop-join' && f0 === 'ds-coop-make', 'the door: Make a room / Join with a code / Back, and the arrows move between them', J([door && door.buttons, f1, f0]));

	// ---------- the room
	await alice.page.keyboard.press('KeyZ');
	await waitFor(async () => (await alice.hook(() => window.__descentCoop.phase())) === 'room' && !!(await alice.hook(() => window.__descentCoop.lobby())), 15000);
	const code = await alice.hook(() => window.__descentCoop.code()), room1 = await alice.panel(), url = await alice.D(() => location.search);
	A(/^[A-HJKMNP-Z2-9]{5}$/.test(code) && room1 && room1.text.includes('Room ' + code) && room1.text.includes('/descent/?room=' + code) && /alice/.test(room1.text) && /Waiting for someone/.test(room1.text) && url.includes('room=' + code), 'the room: the maker is shown the code and the link to send; the address is the room\'s', J([code, room1 && room1.text.slice(0, 160)]));
	A(room1.buttons.find((b) => b[0] === 'ds-coop-start')[1] === true, 'the room: alone, the host can not start');
	const bob = await open('/descent/?room=' + code + Q, 'bob');
	await waitFor(async () => { const l = await alice.hook(() => window.__descentCoop.lobby()); return l && l.who.length === 2; }, 15000);
	await waitFor(async () => { const p = await bob.panel(); return p && /Waiting for alice/.test(p.text); }, 8000);
	const ra = await alice.panel(), rb = await bob.panel();
	await alice.shot('room');
	A(ra && /alice/.test(ra.text) && /bob/.test(ra.text) && ra.buttons.find((b) => b[0] === 'ds-coop-start')[1] === false && /2 players/.test(ra.text), 'the room: a second player opens the link and is listed; the host can start now', J(ra && ra.text));
	A(rb && /Waiting for alice to start/.test(rb.text) && !rb.buttons.some((b) => b[0] === 'ds-coop-start') && /\(you\)/.test(rb.text), 'the room: only the host has Start', J(rb && rb.buttons));

	// ---------- the run
	await alice.hook(() => { window.__descentCoop.marks.on = true; }); await bob.hook(() => { window.__descentCoop.marks.on = true; });
	const startAt = (await alice.panel()).buttons.findIndex((b) => b[0] === 'ds-coop-start');
	for (let i = 0; i < startAt; i++) await alice.page.keyboard.press('ArrowDown');
	await alice.page.keyboard.press('KeyZ');
	await waitFor(async () => (await alice.me()).phase === 'run' && (await bob.me()).phase === 'run', 15000);
	await waitFor(async () => (await alice.me()).t > 60 && (await bob.me()).t > 60, 15000);
	const a0 = await alice.me(), b0 = await bob.me();
	A(a0.n === 2 && b0.n === 2 && a0.seat === 0 && b0.seat === 1 && (await alice.hook(() => window.__descentCoop.state().seed)) === 7 && (await alice.panel()) === null && (await bob.panel()) === null, 'the run: the host starts with the keys: both pages are in a run of 2, each on their own seat', J([a0, b0]));
	// keyboard on alice's page: her adventurer moves on both
	await alice.page.bringToFront();
	await alice.page.keyboard.down('ArrowRight'); await sleep(900); await alice.page.keyboard.up('ArrowRight');
	await sleep(500);
	const a1 = await alice.me(), b1 = await bob.me();
	A(a1.xs[0] > a0.xs[0] + 20 * 256 && b1.xs[0] > b0.xs[0] + 20 * 256 && Math.abs(b1.xs[1] - b0.xs[1]) < 256, 'the run: keyboard: alice runs right, on her page and on bob\'s (bob stands)', J([a0.xs, a1.xs, b1.xs]));
	// a controller on bob's page (it reads pads only while it is the page in front)
	await bob.page.bringToFront();
	await bob.pad(15, true); await sleep(900); await bob.pad(15, false);
	await sleep(500);
	const a2 = await alice.me(), b2 = await bob.me();
	A(b2.xs[1] > b1.xs[1] + 20 * 256 && a2.xs[1] > a1.xs[1] + 20 * 256, 'the run: controller: bob runs right with the d-pad, on his page and on alice\'s', J([b1.xs, b2.xs, a2.xs]));
	// the touch Jump button on bob's page
	const jb = await bob.D(() => { document.body.classList.add('ds-touch-on'); const r = document.querySelector('.ds-tb[data-b="jump"]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
	let jumped = false;
	await bob.D((x, y) => { const b = document.querySelector('.ds-tb[data-b="jump"]'); b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, pointerId: 5, clientX: x, clientY: y })); }, jb[0], jb[1]);
	for (let i = 0; i < 25 && !jumped; i++) { await sleep(40); jumped = (await bob.me()).modes[1] === 'air' || (await alice.me()).modes[1] === 'air'; }
	await bob.D(() => document.querySelector('.ds-tb[data-b="jump"]').dispatchEvent(new PointerEvent('pointerup', { bubbles: true, cancelable: true, pointerId: 5 })));
	A(jumped, 'the run: touch: bob\'s Jump button makes his adventurer jump');
	await sleep(600);
	const cmp = async () => { const ma = await alice.hook(() => [...window.__descentCoop.marks]), mb = new Map(await bob.hook(() => [...window.__descentCoop.marks])); let same = 0, n = 0; for (const [t, h] of ma) if (mb.has(t)) { n++; if (mb.get(t) === h) same++; } return [same, n]; };
	const c1 = await cmp();
	A(c1[1] >= 5 && c1[0] === c1[1], 'the run: at every tick compared (' + c1[1] + ') both pages hold the same state', J(c1));
	await alice.shot('run_alice'); await bob.shot('run_bob');
	const drawn = await alice.D(() => { const v = window.__descentCoop.view(); return { mates: v.mates.length, mine: v.me, layer: v.layer }; });
	A(drawn.mates === 1 && drawn.mine === 0 && alice.errors.length === 0 && bob.errors.length === 0, 'the run: each page draws its own adventurer and the other as a mate; no errors', J([drawn, alice.errors.slice(0, 2), bob.errors.slice(0, 2)]));

	// ---------- the menu does not stop the run
	await alice.page.bringToFront();
	const tb = (await bob.me()).t;
	await alice.page.keyboard.press('Enter');
	await sleep(700);
	const menu = await alice.panel(), tb2 = (await bob.me()).t;
	await alice.page.keyboard.press('KeyX'); await sleep(150);
	A(menu && /does not stop/.test(menu.text) && tb2 > tb + 20 && (await alice.panel()) === null, 'the menu: Enter opens it, the run goes on meanwhile, and X closes it', J([menu && menu.text, tb, tb2]));

	// ---------- a drop, and joining again
	await bob.hook(() => window.__descentCoop.socket().close());
	const told = await waitFor(async () => (await alice.me()).away[1] >= 0, 6000), said = (await alice.me()).status;
	const back = await waitFor(async () => { const a = await alice.me(), b = await bob.me(); return a.away[1] === -1 && b.phase === 'run' && b.level && Math.abs(a.t - b.t) < 60; }, 20000);
	A(told && /bob is away/.test(said), 'a drop: the other page is told who is away', said);
	await sleep(1500);
	const c2 = await cmp(), a3 = await alice.me(), b3 = await bob.me();
	A(back && c2[1] > c1[1] && c2[0] === c2[1] && b3.t > b2.t, 'a drop: the page joins again by itself, catches up, and both hold the same state (' + c2[1] + ' ticks compared)', J([back, c2, a3.t, b3.t, b3.status]));

	// ---------- the end
	const before = await alice.D(async () => (await import('/site/stars.js')).stars());
	for (const p of [alice, bob]) await p.hook(() => { const s = window.__descentCoop.state(); s.team[0].p.gold = 4200; s.level = 3; s.phase = 'dead'; s.death = { level: 3, t: 1, total: s.total, text: 'Ended by a test.' }; });
	await waitFor(async () => (await alice.me()).phase === 'end' && (await bob.me()).phase === 'end', 8000);
	await waitFor(async () => (await alice.D(async () => (await import('/site/stars.js')).stars())) === before + 4 && /Stars: ★ 4\n/.test((await bob.panel()).text), 8000);   // (the server answers each of them)
	const ea = await alice.panel(), eb = await bob.panel(), after = await alice.D(async () => (await import('/site/stars.js')).stars());
	await alice.shot('end');
	A(ea && ea.title === 'The run is over' && /Stars: ★ 4/.test(ea.text) && /4,200 together/.test(ea.text) && after === before + 4 && eb && /Stars: ★ 4/.test(eb.text), 'the end: the run\'s stars (2 levels + 4,200 gold: 4) are paid to each player, by the server, on their own account', J([eb && eb.text, ea && ea.text, before, after]));
	await sleep(600);
	A((await alice.D(async () => (await import('/site/stars.js')).stars())) === after, 'the end: and paid once');
	await alice.page.bringToFront();
	await alice.page.keyboard.press('KeyZ');   // Back to the room
	await waitFor(async () => { const p = await alice.panel(); return p && p.buttons.some((b) => b[0] === 'ds-coop-start' && !b[1]); }, 8000);
	const again = await alice.panel();
	A(again && /Room /.test(again.text) && /bob/.test(again.text), 'the end: back in the room, the host can start another', J(again && again.buttons));
	await alice.ctx.close(); await bob.ctx.close();

	// ---------- the camp's menu has the way in
	const camp = await open('/descent/', null);
	await waitFor(() => camp.D(() => !!window.__descent), 15000);
	const way = await camp.D(() => { const a = document.getElementById('ds-coop-btn'); return { shown: !a.hidden && !document.getElementById('ds-pause').hidden, href: a.getAttribute('href'), text: a.textContent }; });
	A(way.shown && way.href === '/descent/?coop=1' && way.text === 'Play together', 'the camp: its menu has Play together', J(way));
	await camp.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
await relay.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
