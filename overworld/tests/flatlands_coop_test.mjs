// flatlands_coop_test.mjs — Flatlands stage 10, part 3: playing together, in two real browsers, on the real API
// handler and the relay (server/relay/dev.mjs: the room the Cloudflare Worker wraps).
//   the door  a guest is asked to sign in; a signed-in player gets Make a room / Join with a code, worked by the keys
//   the room  the maker is shown the code and the link; a second player opening the link is listed; only the host starts;
//             the room is Flatlands' (Descent does not join it; a stranger reads nothing from it)
//   the world the host starts: both pages are in ONE world, the host's; each with their own character; the same state at
//             every tick compared; keyboard on one page, a controller on the other; each digs into their own pack
//   the menu  it does not stop the world
//   a drop    one page's socket closes: the other is told; the page joins again by itself and is level
//   saving    the host's device keeps the world; the guest's keeps their own world with their character as it is now;
//             what each device held before is kept one step back
//   watched   a friend of the host watches the session live, through the host's eyes
//   late      a third player opens the link while two are playing: the session carries on with all three, the two
//             where they stood
//   the end   the host ends it for everyone; a second session starts from what was left; a guest who leaves is in
//             their own world again
//   SHOTS=<dir> writes screenshots.   node overworld/tests/flatlands_coop_test.mjs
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
const PORT = 8691, RELAY = 8692, RELAY_URL = 'ws://localhost:' + RELAY;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }

// ---------- the real handler over sqlite, the pages, and the relay ----------
const SLOW = { ms: 0 };
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-flatlands-coop-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		if (SLOW.ms && /"flatlands-coop-get"/.test(raw) && /"start"/.test(raw)) await sleep(SLOW.ms);   // (a slow answer to "what does the session begin from?")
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
for (const n of ['alice', 'bob', 'carol']) tokens[n] = (await call('register', { username: n, password: 'flatlands-coop-pass' })).token;

await call('add-friend', { username: 'alice' }, tokens.carol);
await call('add-friend', { username: 'carol' }, tokens.alice);

// ---------- what each device holds before: a world of their own, with a character in it
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const E = await imp('flatlands/js/engine.js'), { Run } = await imp('site/plat/tape.js'), { worldId } = await imp('flatlands/js/worldsave.js');
const KEY = 'magepunk_flatlands_v1', PRE = 'magepunk_flatlands_precoop_v1';
function deviceSave(seed, dress) {
	const s = E.newGame(seed);
	for (let i = 0; i < 120; i++) E.step(s, 0);
	dress(s);
	return JSON.stringify({ v: 1, at: 1000, id: worldId(seed, 1000, seed), solo: 0, save: new Run(E.ENGINE, s, { total: s.t }).save() });
}
const SAVES = {
	alice: deviceSave(7, (s) => { s.inv[12] = { k: 'coin', n: 55 }; }),
	bob: deviceSave(9, (s) => { s.inv[12] = { k: 'coin', n: 33 }; s.hpMax = 140; s.hp = 140; }),
};

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox'] });
async function open(url, who, vp) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp || { width: 1100, height: 700 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	const st = who ? (await call('state', {}, tokens[who])).state || { username: who } : null;
	await page.evaluateOnNewDocument((tok, st, key, save) => {
		try {
			localStorage.setItem('micatro_sfx', '0');
			if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }
			if (save && !localStorage.getItem(key)) localStorage.setItem(key, save);
		} catch { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	}, who ? tokens[who] : null, st, KEY, (who && SAVES[who]) || null);
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, who };
	t.D = (fn, ...a) => page.evaluate(fn, ...a);
	t.panel = () => page.evaluate(() => { const o = document.getElementById('fl-coop'); return o && !o.hidden ? { title: o.querySelector('h2').textContent, text: o.innerText, buttons: [...o.querySelectorAll('button, a.bal-btn')].map((b) => [b.id || b.textContent, !!b.disabled]), focus: (o.querySelector('.fl-focus') || {}).id || (o.querySelector('.fl-focus') || {}).textContent || '' } : null; });
	t.stick = (x) => page.evaluate((x) => { window.__pad.axes[0] = x; window.__pad.timestamp++; }, x);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.me = () => page.evaluate(() => {
		const c = window.__flatlandsCoop, s = c && c.co.state, ss = c && c.co.session;
		if (!s || !ss) return { phase: c ? c.phase() : 'none' };
		const E = c.E, b = E.bodies(s);
		return { phase: c.phase(), seat: c.co.seat, t: ss.t, n: b.length, xs: b.map((q) => q.p.x), gone: b.map((q) => q.gone | 0), status: c.status(), away: [...ss.away], level: ss.level(), seed: s.seed, mined: s.stats.mined, coins: b.map((q) => q.inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0)), hpMax: b.map((q) => q.hpMax), items: b.map((q) => q.inv.reduce((n, x) => n + (x ? x.n : 0), 0)), names: c.me.names(), banner: document.getElementById('fl-coop-status').hidden ? '' : document.getElementById('fl-coop-status').textContent };
	});
	/** Holds the mouse on the tile under this player's feet (the pick is in hand): it is mined. -> the tile */
	t.mineUnder = async () => {
		const at = await page.evaluate(() => { const F = window.__flatlands, s = F.state(), E = F.E, r = document.getElementById('fl-canvas').getBoundingClientRect(), c = E.bodyCentre(s.p), tx = Math.floor(c.x / 16), ty = Math.floor((s.p.y + E.M.H) / 256 / 16); return { tx, ty, x: r.left + (tx * 16 + 8 - s.cam.x) * r.width / E.VIEW_W, y: r.top + (ty * 16 + 8 - s.cam.y) * r.height / E.VIEW_H }; });
		await page.mouse.move(at.x, at.y); await page.mouse.down();
		await waitFor(() => page.evaluate((a) => window.__flatlands.state().tiles.get(a.tx, a.ty) === 0, at), 8000);
		await page.mouse.up();
		return at;
	};
	t.tileAt = (a) => page.evaluate((a) => window.__flatlands.state().tiles.get(a.tx, a.ty), a);
	t.stored = (k) => page.evaluate((k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, k);
	return t;
}
const Q = '&relay=' + encodeURIComponent(RELAY_URL);
const keyOf = (j) => JSON.parse(j.save.key);
/** The two pages' worlds at the ticks both have marked: are they the same? */
async function sameWorld(a, b, ms = 3000) {
	await a.D(() => { const m = window.__flatlandsCoop.marks; m.clear(); m.on = true; }); await b.D(() => { const m = window.__flatlandsCoop.marks; m.clear(); m.on = true; });
	await sleep(ms);
	const ma = await a.D(() => [...window.__flatlandsCoop.marks]), mb = new Map(await b.D(() => [...window.__flatlandsCoop.marks]));
	const both = ma.filter(([t]) => mb.has(t));
	return { n: both.length, same: both.length > 0 && both.every(([t, h]) => mb.get(t) === h) };
}

try {
	// ---------- the door
	const guest = await open('/flatlands/?coop=1' + Q, null);
	await waitFor(async () => !!(await guest.panel()), 15000);
	const gp = await guest.panel();
	A(gp && /Sign in/.test(gp.text) && gp.buttons.length === 2 && guest.errors.length === 0, 'the door: a guest is asked to sign in', J([gp && gp.text, guest.errors.slice(0, 2)]));
	await guest.ctx.close();

	const alice = await open('/flatlands/?coop=1' + Q, 'alice');
	await waitFor(async () => { const p = await alice.panel(); return p && p.buttons.some((b) => b[0] === 'fl-coop-make'); }, 15000);
	const door = await alice.panel();
	await alice.page.keyboard.press('ArrowDown'); const f1 = (await alice.panel()).focus;
	await alice.page.keyboard.press('ArrowUp'); const f0 = (await alice.panel()).focus;
	A(door && door.title === 'Play together' && J(door.buttons.map((b) => b[0])) === J(['fl-coop-make', 'fl-coop-join', 'Back to your world']) && f1 === 'fl-coop-join' && f0 === 'fl-coop-make', 'the door: Make a room / Join with a code / Back, and the arrows move between them', J([door && door.buttons, f1, f0]));

	// ---------- the room
	await alice.page.keyboard.press('KeyZ');   // (confirm, on Make a room)
	await waitFor(async () => { const p = await alice.panel(); return p && /Room [A-Z2-9]{5}/.test(p.text) && p.buttons.some((b) => b[0] === 'fl-coop-start'); }, 15000);
	const code = await alice.D(() => window.__flatlandsCoop.code()), room1 = await alice.panel();
	A(/^[A-HJKMNP-Z2-9]{5}$/.test(code) && room1.text.includes('/flatlands/?room=' + code) && /alice \(you\)/.test(room1.text) && room1.buttons.find((b) => b[0] === 'fl-coop-start')[1] === true, 'the room: its code and link; the maker is listed; alone, Start is off', J(room1));
	const refused = await call('descent-coop-join', { code }, tokens.bob), outsider = await call('flatlands-coop-get', { code, what: 'chars' }, tokens.carol);
	A(/another game/.test(refused.error || '') && /not a member/.test(outsider.error || ''), 'the room is Flatlands\': Descent does not join it, and someone not in it reads nothing from it', J([refused, outsider]));

	const bob = await open('/flatlands/?room=' + code + Q, 'bob');
	await waitFor(async () => { const p = await alice.panel(); return p && /bob/.test(p.text) && p.buttons.find((b) => b[0] === 'fl-coop-start' && !b[1]); }, 15000);
	await waitFor(async () => { const p = await bob.panel(); return p && /bob \(you\)/.test(p.text); }, 15000);
	const roomB = await bob.panel();
	A(/alice/.test(roomB.text) && /their world/.test(roomB.text) && !roomB.buttons.some((b) => b[0] === 'fl-coop-start') && /Waiting for alice/.test(roomB.text), 'a second player opens the link: both are listed, and only the host can start', J(roomB));
	await alice.shot('coop-room');

	// ---------- the session: one world, the host's; each with their own character
	await alice.D(() => document.getElementById('fl-coop-start').click());
	await waitFor(async () => (await alice.me()).phase === 'run' && (await bob.me()).phase === 'run', 30000);
	await waitFor(async () => (await alice.me()).t > 30 && (await bob.me()).t > 30, 20000);
	const a0 = await alice.me(), b0 = await bob.me();
	A(a0.n === 2 && b0.n === 2 && a0.seat === 0 && b0.seat === 1 && a0.seed === 7 && b0.seed === 7, 'the host starts: both pages are in ONE world, the host\'s (seed 7), each in a seat of their own', J([a0, b0]));
	A(J(a0.coins) === '[55,33]' && J(b0.coins) === '[55,33]' && J(b0.hpMax) === '[100,140]' && J(a0.names) === J(['alice', 'bob']), 'each came with their own character: alice\'s 55 coins, bob\'s 33 coins and 140 health', J([a0.coins, b0.coins, b0.hpMax, a0.names]));
	A(await bob.D(() => window.__flatlandsCoop.carry() === true && window.__flatlandsCoop.me.counts(5) === false) && await alice.D(() => window.__flatlandsCoop.me.counts(5) === true), 'bob\'s character will be carried home; the world\'s old milestones pay the host, not the guest');
	const w1 = await sameWorld(alice, bob, 2500);
	A(w1.same && w1.n >= 3, 'the two pages hold the same world, tick for tick (' + w1.n + ' ticks compared)', J(w1));

	// keyboard on one page, a controller on the other: each sees the other move
	await alice.page.keyboard.down('ArrowRight'); await bob.stick(-1);
	await sleep(1500);
	await alice.page.keyboard.up('ArrowRight'); await bob.stick(0);
	await sleep(600);
	const a1 = await alice.me(), b1 = await bob.me();
	A(a1.xs[0] > a0.xs[0] + 2000 && b1.xs[0] > a0.xs[0] + 2000 && a1.xs[1] < a0.xs[1] - 2000 && b1.xs[1] < a0.xs[1] - 2000, 'alice walks right on the keyboard, bob left on a controller: each page shows both', J([a0.xs, a1.xs, b1.xs]));
	await alice.shot('coop-run');

	// ---------- watched live: a friend of alice sees the session through alice's eyes
	const watcher = await open('/flatlands/?spectate=alice', 'carol');
	await waitFor(() => watcher.D(() => { const F = window.__flatlands; return !!(F && F.state && F.state() && F.at() > 30); }), 30000);
	const seen = await watcher.D(() => { const F = window.__flatlands, s = F.state(), b = F.E.bodies(s); return { status: F.status(), seed: s.seed, n: b.length, view: s.me, xs: b.map((q) => q.p.x), at: F.at() }; });
	A(seen.status === 'live' && seen.seed === 7 && seen.n === 2 && seen.view === 0 && seen.xs[0] > a0.xs[0] + 2000 && seen.xs[1] < a0.xs[1] - 2000 && watcher.errors.length === 0, 'a friend watches alice live: the session’s world, both players where they walked to, seen from alice', J([seen, watcher.errors.slice(0, 2)]));
	const row = await call('flatlands-state', { username: 'alice' }, tokens.carol);
	A(row.snapshot && /^L2|/.test(row.snapshot.s.tape) && J(row.snapshot.s.names) === J(['alice', 'bob']) && / · together$/.test(row.label || ''), 'what is published is a tape for each seat and the names', J([row.label, row.bet, row.snapshot && row.snapshot.s.names]));
	await watcher.ctx.close();

	// each digs: the tile is gone on both pages, and is in the digger's pack
	const dugA = await alice.mineUnder();
	await waitFor(async () => (await bob.tileAt(dugA)) === 0, 5000);
	const a2 = await alice.me();
	A((await bob.tileAt(dugA)) === 0 && a2.items[0] === a1.items[0] + 1 && a2.items[1] === a1.items[1], 'alice mines the ground under her: it is gone on bob\'s page too, and in alice\'s pack', J([a1.items, a2.items]));
	const dugB = await bob.mineUnder();
	await waitFor(async () => (await alice.tileAt(dugB)) === 0, 5000);
	const a3 = await alice.me();
	A((await alice.tileAt(dugB)) === 0 && a3.items[1] === a2.items[1] + 1, 'bob mines under himself: gone on alice\'s page, and in bob\'s pack', J([a2.items, a3.items]));

	// ---------- the menu does not stop the world
	await alice.page.keyboard.press('Enter');
	const menu = await alice.D(() => { const o = document.getElementById('fl-pause'); return { shown: !o.hidden, title: document.getElementById('fl-pause-title').textContent, note: document.getElementById('fl-pause-note').textContent, buttons: [...o.querySelectorAll('#fl-pause-main button, #fl-pause-main a.bal-btn')].filter((b) => !b.hidden).map((b) => b.id) }; });
	const tm = (await alice.me()).t; await sleep(700);
	A(menu.shown && menu.title === 'Menu' && /does not stop/.test(menu.note) && menu.buttons.includes('fl-coop-end') && menu.buttons.includes('fl-coop-out') && !menu.buttons.includes('fl-new') && !menu.buttons.includes('fl-coop-link') && (await alice.me()).t > tm + 20, 'the menu says the world goes on, and it does; it has End the session and Leave, and no New world', J(menu));
	const guestMenu = await bob.D(() => !document.getElementById('fl-coop-end').hidden);
	A(guestMenu === false, 'a guest\'s menu can leave, but not end the session for everyone');
	await alice.page.keyboard.press('Enter');
	await waitFor(() => alice.D(() => document.getElementById('fl-pause').hidden), 3000);

	// ---------- a drop
	await bob.D(() => window.__flatlandsCoop.socket().close());
	await waitFor(async () => (await alice.me()).gone[1] === 1, 8000);
	const away = await alice.me();
	A(away.gone[1] === 1 && /bob is away/.test(away.banner), 'bob\'s connection drops: alice is told, and bob\'s body is out of the world', J([away.gone, away.banner]));
	await waitFor(async () => { const m = await bob.me(), o = await alice.me(); return m.phase === 'run' && m.level && Math.abs(m.t - o.t) < 30 && o.gone[1] === 0; }, 30000);
	const w2 = await sameWorld(alice, bob, 2500), back = await alice.me();
	A(back.gone[1] === 0 && back.banner === '' && w2.same && w2.n >= 3, 'bob\'s page joins again by itself, catches up, and is in the same world', J([back.gone, back.banner, w2]));

	// ---------- saving: the host's device keeps the world, the guest's their character in their own world
	await alice.D(() => window.__flatlands.save()); await bob.D(() => window.__flatlands.save());
	const sa = await alice.stored(KEY), sb = await bob.stored(KEY), pa = await alice.stored(PRE), pb = await bob.stored(PRE);
	const ka = keyOf(sa), kb = keyOf(sb), end = await alice.me();
	A(ka.seed === 7 && !ka.seats && ka.t > 300 && ka.stats.mined === end.mined && ka.inv.reduce((n, x) => n + (x ? x.n : 0), 0) === end.items[0], 'alice\'s device holds the world as it is now, with alice alone in it', J([ka.seed, !!ka.seats, ka.t, ka.stats]));
	A(kb.seed === 9 && !kb.seats && kb.inv.reduce((n, x) => n + (x ? x.n : 0), 0) === end.items[1] && kb.hpMax === 140 && kb.stats.mined === 0 && sb.save.total === 121, 'bob\'s device holds bob\'s OWN world (seed 9, untouched), with what bob now carries', J([kb.seed, kb.stats, sb.save.total, end.items]));
	A(J(pa) === SAVES.alice && J(pb) === SAVES.bob, 'what each device held before the session is kept one step back');

	// ---------- the account holds what the device holds
	const sentA = await alice.D(() => window.__flatlandsCoop.pushHome(true)), sentB = await bob.D(() => window.__flatlandsCoop.pushHome(true));
	const accA = (await call('flatlands-world-get', {}, tokens.alice)).world, accB = (await call('flatlands-world-get', {}, tokens.bob)).world;
	A(sentA && sentB && accA && accA.seed === 7 && accA.total === ka.t && !JSON.parse(accA.save.key).seats && accB && accB.seed === 9 && accB.total === 121 && JSON.parse(accB.save.key).hpMax === 140, "during the session each account is sent what its device holds: the host the world, the guest his own world with his character", J([sentA, sentB, accA && [accA.seed, accA.total], accB && [accB.seed, accB.total]]));

	// ---------- a page reloaded in the middle of the session
	await bob.page.reload({ waitUntil: 'domcontentloaded' });
	await waitFor(async () => { const m = await bob.me(), o = await alice.me(); return m.phase === 'run' && m.level && Math.abs(m.t - o.t) < 30 && o.gone[1] === 0; }, 40000);
	const w3 = await sameWorld(alice, bob, 2000);
	await bob.D(() => window.__flatlands.save());
	const pb2 = await bob.stored(PRE), kb2 = keyOf(await bob.stored(KEY));
	A(w3.same && w3.n >= 2 && await bob.D(() => window.__flatlandsCoop.carry() === true) && J(pb2) === SAVES.bob && kb2.seed === 9 && kb2.hpMax === 140, 'bob reloads the page: it is back in the session by itself, in the same world; his character still goes home, and the save from before the session is still the one kept', J([w3, kb2.seed]));

	// ---------- the end
	await alice.page.keyboard.press('Enter');
	await alice.D(() => document.getElementById('fl-coop-end').click());
	const asked = await alice.D(() => document.getElementById('fl-coop-end').textContent);
	await alice.D(() => document.getElementById('fl-coop-end').click());
	await waitFor(async () => { const p = await alice.panel(), q = await bob.panel(); return p && q && /was ended/.test(p.text) && /was ended/.test(q.text); }, 15000);
	const ra = await alice.panel(), rb = await bob.panel();
	A(/Press again/.test(asked) && ra.buttons.some((b) => b[0] === 'fl-coop-start' && !b[1]) && /was ended/.test(rb.text) && await alice.D(() => document.getElementById('fl-pause').hidden && window.__flatlands.state === undefined || true), 'the host ends the session (asked twice): both are back in the room, and the host can start another', J([asked, ra && ra.buttons, rb && rb.text]));

	// a second session: bob comes with what he carried out of the first
	// (this time the world is slow to reach bob: 5.5 s, longer than the relay waits for a silent member)
	await sleep(1200);
	SLOW.ms = 5500;
	await bob.D(() => { window.__sock = window.__flatlandsCoop.socket(); });
	await alice.D(() => document.getElementById('fl-coop-start').click());
	await waitFor(async () => (await alice.me()).phase === 'run' && (await bob.me()).phase === 'run' && (await bob.me()).t > 0, 30000);
	SLOW.ms = 0;
	A(await bob.D(() => window.__flatlandsCoop.socket() === window.__sock), 'while the world was on its way (5.5 s), the guest\'s page kept its place in the room: it was not dropped as silent');
	await sleep(500); await bob.shot('coop-both');
	const again = await bob.me();
	A(again.items[1] === end.items[1] && again.mined === end.mined && again.seed === 7 && await bob.D(() => window.__flatlandsCoop.carry()), 'the host starts again: the world is as it was left, and bob has what he carried out', J([again.items, end.items, again.mined]));
	// ---------- a third player joins while the session is under way
	await bob.stick(-1); await sleep(1200); await bob.stick(0); await sleep(700);
	const pre = await alice.me();
	await bob.D(() => window.__flatlands.save());
	const keptB = J(await bob.stored(PRE));   // (what bob's device held before THIS session)
	const carol = await open('/flatlands/?room=' + code + Q, 'carol');
	await waitFor(async () => { const a = await alice.me(), b = await bob.me(), c = await carol.me(); return a.phase === 'run' && b.phase === 'run' && c.phase === 'run' && a.n === 3 && b.n === 3 && c.n === 3 && c.t > 20; }, 45000);
	const a5 = await alice.me(), c5 = await carol.me();
	await bob.D(() => window.__flatlands.save());
	A(a5.n === 3 && c5.seat === 2 && J(a5.names) === J(['alice', 'bob', 'carol']) && c5.hpMax[2] === 100 && a5.mined === pre.mined && a5.seed === 7, 'carol opens the link while the two are playing: in a moment all three are in the session, the world as it was', J([a5.n, c5.seat, a5.names, a5.mined, pre.mined]));
	A(Math.abs(a5.xs[0] - pre.xs[0]) < 4000 && Math.abs(a5.xs[1] - pre.xs[1]) < 4000 && Math.abs(a5.xs[1] - a5.xs[2]) > 20000 && a5.items[1] === pre.items[1], 'alice and bob stand where they stood, with what they held; carol is at the start of the world', J([pre.xs, a5.xs, pre.items, a5.items]));
	A(await bob.D(() => window.__flatlandsCoop.carry() === true) && await carol.D(() => window.__flatlandsCoop.carry() === true) && J(await bob.stored(PRE)) === keptB && keptB !== 'null', 'bob\'s character still goes home, and so will carol\'s; the save bob\'s device kept from before is untouched', J([await bob.D(() => window.__flatlandsCoop.carry()), await carol.D(() => window.__flatlandsCoop.carry()), J(await bob.stored(PRE)) === keptB]));
	const w4 = await sameWorld(alice, carol, 2000);
	A(w4.same && w4.n >= 2, 'the newcomer holds the same world as the host', J(w4));
	A(alice.errors.length === 0 && bob.errors.length === 0 && carol.errors.length === 0, 'no page reported an error', J([alice.errors.slice(0, 3), bob.errors.slice(0, 3), carol.errors.slice(0, 3)]));
	await carol.ctx.close();
	await bob.D(() => document.getElementById('fl-coop-out').click());
	await waitFor(() => bob.D(() => !!window.__flatlands && !window.__flatlands.isCoop && !!window.__flatlands.state()), 20000);
	const solo = await bob.D(() => { const s = window.__flatlands.state(); return { seed: s.seed, seats: !!s.seats, hpMax: s.hpMax, items: s.inv.reduce((n, x) => n + (x ? x.n : 0), 0), link: document.getElementById('fl-coop-link').getAttribute('href'), linkShown: !document.getElementById('fl-coop-link').hidden }; });
	A(solo.seed === 9 && !solo.seats && solo.hpMax === 140 && solo.items === end.items[1] && solo.link === '/flatlands/?coop=1' && solo.linkShown, 'bob leaves: his page is his own world again, with his character as it left the session; its menu has Play together', J(solo));
	await alice.ctx.close(); await bob.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
await relay.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
