// b333ps_watchpage_test.mjs — b333ps simulator, stage 9: watched live, stars and the account's save, in real browsers
// on the real API handler.
//   the door     /b333ps/ leads to the game's page and passes on what it was asked; the page has the site's gear
//   signed out   none of the account's code is fetched; the game plays; a day's stars are kept on the device
//   watched      a friend opens the Watch link: the player's car is this page's, where the player is; the dashboard's
//                line, the money and the mark are the player's; on foot, the player is seen walking; nothing on the
//                watcher's page can be pressed, and none of the watcher's own save is read or written
//   a stranger   who is not a friend is told only friends can watch
//   stars        sleeping banks a star for every $10 of the day, and the dollars are kept
//   the account  sleeping keeps the career on the account; a second device takes it up (what it held stays one step
//                back); a device that is further on is not written over; the account never takes an older save
//   leaving      with a day unslept, the Games switcher is told to ask first
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_watchpage_test.mjs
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
const PORT = 9703;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(120); } return false; }
const DY = await import(pathToFileURL(path.join(ROOT, 'b333ps/js/day.js')).href);

// ---------- the real handler over sqlite, and the pages ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; }, async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-b333ps-watch-')), 'mp.bundle.mjs');
buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
const { default: handler } = await import(pathToFileURL(bundle).href);
let ipN = 0;
const call = async (action, body = {}, token) => (await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.5.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB })).json();
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const fetched = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		const request = new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.4.0.' + (req.socket.remotePort % 250 + 1), ...(req.headers.authorization ? { authorization: req.headers.authorization } : {}) }, body: raw });
		try { const r = await handler(request, { MP_DB }); res.writeHead(r.status, { 'content-type': 'application/json' }); res.end(await r.text()); } catch (e) { res.writeHead(500); res.end(JSON.stringify({ error: String(e) })); }
		return;
	}
	fetched.push(u);
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const tokens = {};
for (const n of ['alice', 'carol', 'dave']) tokens[n] = (await call('register', { username: n, password: 'b333ps-watch-pass' })).token;
await call('add-friend', { username: 'alice' }, tokens.carol);
await call('add-friend', { username: 'carol' }, tokens.alice);

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(url, who, save) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport({ width: 1100, height: 700 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	const st = who ? (await call('state', {}, tokens[who])).state || { username: who } : null;
	await page.evaluateOnNewDocument((tok, st, save) => {
		try {
			localStorage.setItem('micatro_sfx', '0');
			if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }
			if (save && !localStorage.getItem('b333ps_save_v1')) localStorage.setItem('b333ps_save_v1', JSON.stringify(save));
		} catch { /* ignore */ }
	}, who ? tokens[who] : null, st, save || null);
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, who };
	t.D = (fn, ...a) => page.evaluate(fn, ...a);
	t.ready = () => waitFor(() => t.D(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3), 90000);
	t.quiet = () => t.D(() => window.__b333psCity.calm());   // (tickets and weather have their own test)
	t.chip = () => t.D(() => document.getElementById('b3-sky').textContent);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	return t;
}
const save = (more) => ({ v: 1, day: 4, cash: 30, xp: 90, delivered: 6, stars: [5, 5, 4], owned: ['hatch'], ride: 'hatch', gear: [], ...more });

try {
	// ---------- the door, and signed out
	fetched.length = 0;
	const guest = await open('/b333ps/?x=1', null);
	A(await guest.ready() && await guest.D(() => location.pathname === '/b333ps/city.html' && location.search === '?x=1'), '/b333ps/ leads to the game\'s page, and passes on what it was asked');
	await guest.quiet();
	const g0 = await guest.D(() => ({ gear: !!document.querySelector('[data-mp-switcher], #mp-topbar, .mp-topbar, .mp-gear'), cloud: window.__b333psCity.cloud(), wallet: window.__b333psCity.wallet(), watchers: window.__b333psCity.watchers(), guard: window.mpLeaveGuard().state, robots: !!document.querySelector('meta[name=robots]') }));
	A(!fetched.some((u) => /b333ps\/js\/net\.js|micatro\/js\/net\.js|battlecards\/chat\.js/.test(u)) && g0.cloud === 'off' && g0.watchers === 0, 'signed out: none of the account\'s code is fetched, and nothing is sent anywhere', J(g0));
	A(g0.gear && g0.guard === 'safe' && !g0.robots, 'the page has the site\'s gear (the Games switcher); with nothing done today, leaving is safe', J(g0));
	// the Games switcher up: the game stands still and draws nothing (its controller is read once a frame, so the frames must be quick)
	const still = await guest.D(async () => { const C = window.__b333psCity, nap = (ms) => new Promise((r) => setTimeout(r, ms)); dispatchEvent(new Event('mp-switcher-open')); await nap(150); const f0 = C.frames().frames, c0 = C.orders.clock; await nap(700); const f1 = C.frames().frames, c1 = C.orders.clock; dispatchEvent(new Event('mp-switcher-close')); await nap(900); return { away: f1 - f0, ticks: c1 - c0, back: C.frames().frames - f1, on: C.orders.clock - c1, flag: C.away() }; });
	A(still.away === 0 && still.ticks === 0 && still.back > 0 && still.on > 0 && still.flag === false, 'while the Games switcher is up the game neither runs nor draws; when it closes, it goes on', J(still));
	// a day of two deliveries, slept, signed out: the stars are kept on this device
	const day = async (t) => t.D(() => {
		const C = window.__b333psCity, O = C.orders, p = C.car.pose();
		for (let k = 0; k < 2; k++) { for (let i = 0; i < 2000 && !O.offers.length; i++) O.tick({ x: p.x, z: p.z }); const n = O.accept(O.offers[0].id, { x: p.x, z: p.z }); C.place.act(n.from.door); C.place.act(n.to.door); }
		const guard = window.mpLeaveGuard(); return { earned: O.earned, done: O.done, cash: C.cash(), guard, kept: (JSON.parse(localStorage.getItem('b333ps_day_v1') || '{}').carried || {}).done };
	});
	const home = async (t) => { await t.D(() => window.__b333psCity.orders.callIt()); await waitFor(() => t.D(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie; }), 20000); await t.D(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(C.places.home.door); }); return waitFor(() => t.D(() => window.__b333psCity.dayOpen()), 20000); };
	const gd = await day(guest);
	A(gd.done === 2 && gd.earned >= 10 && gd.guard.state === 'safe' && gd.kept === 2, 'two deliveries ($' + gd.earned.toFixed(2) + '): leaving now keeps the day in this browser first, so the switcher need not ask', J(gd));
	await home(guest);
	const gRows = await guest.D(() => [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => [tr.children[0].textContent, tr.children[1].textContent])), gTotal = await guest.D(() => window.__b333psCity.pending().cash);
	const starRow = gRows.find((r) => /^Stars \(sign in to earn\)/.test(r[0])), dayTotal = Number(gRows.find((r) => r[0] === 'The day')[1].replace('$', '')), want = DY.starsFor(dayTotal);
	A(starRow && starRow[1] === '+' + want + ' ★' && want >= 1, 'the day\'s screen (a guest): $' + dayTotal.toFixed(2) + ' is worth ' + want + ' star' + (want === 1 ? '' : 's') + ', and the row says to sign in to earn them', J(gRows));
	await guest.D(() => document.getElementById('b3-day-sleep').click());
	await waitFor(() => guest.D(() => !window.__b333psCity.dayOpen()), 10000);
	const g1 = await guest.D(() => ({ wallet: window.__b333psCity.wallet(), cash: window.__b333psCity.cash(), pop: document.getElementById('b3-pop').textContent, guard: window.mpLeaveGuard().state, kept: JSON.parse(localStorage.getItem('b333ps_save_v1')).cash }));
	// (stars are earned on the account, owner 2026-12-10: a guest's day pays none, and says to sign in)
	A(g1.wallet === g0.wallet && g1.cash === gTotal && g1.kept === gTotal && g1.cash >= dayTotal && g1.pop.includes('sign in to earn ' + want + ' ★') && g1.guard === 'safe', 'slept: a guest is paid no stars and told to sign in to earn them; every dollar is still there ("' + g1.pop + '")', J(g1));
	await guest.D(() => document.getElementById('b3-day-sleep').click()); await sleep(300);
	A(await guest.D(() => window.__b333psCity.wallet()) === g1.wallet, 'a day is slept once: pressing again changes nothing');
	await guest.ctx.close();

	// ---------- alice, signed in, drives; carol, her friend, watches
	const alice = await open('/b333ps/city.html', 'alice', save());
	A(await alice.ready(), 'alice\'s page loads');
	await alice.quiet();
	const a0 = await alice.D(() => ({ cloud: window.__b333psCity.cloud(), cash: window.__b333psCity.cash(), day: window.__b333psCity.save().day }));
	A(a0.cloud === 'none' && a0.cash === 30 && a0.day === 4, 'the account holds no save yet: her device\'s is the one', J(a0));
	const carol = await open('/b333ps/?spectate=alice', 'carol', save({ day: 9, cash: 777, xp: 500 }));
	A(await carol.ready() && await carol.D(() => location.pathname === '/b333ps/city.html' && /spectate=alice/.test(location.search)), 'carol opens the Watch link');
	const live = await waitFor(() => carol.D(() => { const w = window.__b333psCity.watching(); return w && w.status === 'live' && w.heard > 2; }), 60000);
	// (alice's page learns it has a watcher from the answer to its NEXT push, and with nobody watching it pushes only every
	// ~10 s: asked the instant carol went live it could still say 0. PR 1785's gate, 2026-12-09, failed here twice with carol
	// live and 23 views heard. It is given the time of a push or two.)
	const known = live && await waitFor(() => alice.D(() => window.__b333psCity.watchers() >= 1), 25000);
	A(live && known, 'she is watching live, and alice\'s page knows someone is', J([await carol.D(() => window.__b333psCity.watching()), await alice.D(() => window.__b333psCity.watchers())]));
	// alice takes an order and drives
	await alice.D(() => { const C = window.__b333psCity, p = C.car.pose(); C.orders.accept(C.orders.offers[0].id, { x: p.x, z: p.z }); });
	await alice.page.keyboard.down('ArrowUp');
	await waitFor(async () => { const p = await alice.D(() => { const C = window.__b333psCity, q = C.car.pose(), s = C.plan.start; return Math.hypot(q.x - s.x, q.z - s.z); }); return p > 45; }, 120000);
	await alice.page.keyboard.up('ArrowUp');
	await waitFor(async () => Math.abs(await alice.D(() => window.__b333psCity.state().speed)) < 0.5, 40000);
	const aAt = await alice.D(() => { const C = window.__b333psCity, q = C.car.pose(); return { x: q.x, z: q.z, task: document.getElementById('b3-task').textContent, cash: C.cash(), mark: C.orders.target() }; });
	const caught = await waitFor(async () => { const q = await carol.D(() => window.__b333psCity.car.pose()); return Math.hypot(q.x - aAt.x, q.z - aAt.z) < 1.5; }, 60000);
	const c1 = await carol.D(() => { const C = window.__b333psCity, q = C.car.pose(), s = C.state(); return { x: q.x, z: q.z, y: q.y, task: document.getElementById('b3-task').textContent, cash: C.cash(), tips: document.getElementById('b3-tips').textContent, chip: document.getElementById('b3-sky').textContent, mark: C.place.target(), mode: s.mode, hidden: ['b3-phone-btn', 'b3-out-btn', 'b3-back-btn', 'b3-menu-btn'].every((id) => getComputedStyle(document.getElementById(id)).display === 'none'), own: JSON.parse(localStorage.getItem('b333ps_save_v1')), prev: localStorage.getItem('b333ps_save_prev_v1') }; });
	A(caught && c1.y > 0.3 && c1.y < 1.3, 'alice drives off and stops: the car on carol\'s screen follows and ends where alice is, on its wheels', J([aAt, c1.x, c1.z, c1.y]));
	// (the line counts an order's seconds down, and alice's is read before carol's car has caught up with hers: the same line a few seconds on. So the count is left out of the comparison)
	const street = (s) => s.split(' · ').slice(1).join(' · ').replace(/[0-9]+ s more/g, '# s more');
	A(street(c1.task) === street(aAt.task) && c1.cash === 30 && /Watching alice/.test(c1.chip) && c1.mark && Math.hypot(c1.mark.x - aAt.mark.x, c1.mark.z - aAt.mark.z) < 1, 'the dashboard\'s line, the money and the green mark are alice\'s; the corner says "Watching alice"', J([c1.task, aAt.task, c1.cash, c1.chip]));
	await carol.shot('watch_carol_sees_alice');
	// nothing on the watcher's page does anything
	await carol.page.keyboard.down('ArrowUp'); await carol.page.keyboard.press('KeyE'); await carol.page.keyboard.press('KeyV'); await sleep(900); await carol.page.keyboard.up('ArrowUp');
	const c2 = await carol.D(() => { const C = window.__b333psCity, q = C.car.pose(); return { x: q.x, z: q.z, phone: C.phone.isOpen(), mode: C.state().mode, done: C.orders.done, now: !!C.orders.now }; });
	A(c1.hidden && Math.hypot(c2.x - aAt.x, c2.z - aAt.z) < 1.5 && !c2.phone && c2.mode === 'drive' && !c2.now, 'the watcher\'s gas, phone and door do nothing, and their buttons are not shown', J(c2));
	A(c1.own.day === 9 && c1.own.cash === 777 && c1.prev === null && await carol.D(() => window.__b333psCity.cloud() === 'off' && window.__b333psCity.coop() === null), 'carol\'s own career is neither read nor written while she watches', J(c1.own));
	// on foot
	await alice.D(() => window.__b333psCity.getOut());
	const afoot = await waitFor(() => carol.D(() => { const C = window.__b333psCity; return C.othersDrawn().figures === 1 && C.others()[0].figure === true && C.othersDrawn().bodies === 0; }), 40000);
	A(afoot, 'alice gets out: carol sees her on foot beside the car');
	// she walks off: carol's camera goes with her, not staying on the parked car
	const walked = await alice.D(() => { const C = window.__b333psCity, p = C.car.pose(), h = C.car.heading(), at = { x: p.x + Math.sin(h) * 26, z: p.z + Math.cos(h) * 26 }; C.walker.put(at.x, at.z, h); return { at, car: { x: p.x, z: p.z } }; });
	const eyed = await waitFor(() => carol.D((w) => { const C = window.__b333psCity, c = C.camera.position, e = C.eye(); return !!e && Math.hypot(e.x - w.at.x, e.z - w.at.z) < 3 && Math.hypot(c.x - w.at.x, c.z - w.at.z) < 9 && Math.hypot(c.x - w.car.x, c.z - w.car.z) > 14; }, walked), 60000);
	A(eyed, 'alice walks 26 m from her car: on carol\'s screen the figure walks there and the camera goes with her', J(await carol.D(() => ({ eye: window.__b333psCity.eye(), cam: window.__b333psCity.camera.position }))));
	await alice.D(() => { const C = window.__b333psCity, p = C.car.pose(); C.walker.put(p.x + 2, p.z, 0); });
	await alice.D(() => window.__b333psCity.getIn());
	A(await waitFor(() => carol.D(() => window.__b333psCity.eye() === null && window.__b333psCity.othersDrawn().figures === 0), 40000), 'she gets back in: the camera is on the car again');

	// ---------- a stranger
	const dave = await open('/b333ps/city.html?spectate=alice', 'dave');
	await dave.ready();
	const no = await waitFor(async () => /only their friends can watch/.test(await dave.chip()), 40000);
	A(no && await dave.D(() => window.__b333psCity.watching().view === null), 'dave, who is not her friend, is told only friends can watch, and sees nothing of her drive', await dave.chip());
	await dave.ctx.close();
	// presence: carol's friends list says where alice is
	const fr = await call('friends', {}, tokens.carol), her = (fr.friends || []).find((f) => f.username === 'alice') || {};
	A(/^b333ps:Pawtucket · [0-9]+ delivered$/.test(her.status || ''), 'alice is on her friends’ lists as driving: her status is "' + her.status + '"', J(her));
	await carol.ctx.close();

	// ---------- stars and the account
	const w0 = await alice.D(() => window.__b333psCity.wallet());
	await alice.D(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(n.to.door); });
	const ad = await day(alice);
	await home(alice);
	const aTotal = Number((await alice.D(() => [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => [tr.children[0].textContent, tr.children[1].textContent]))).find((r) => r[0] === 'The day')[1].replace('$', '')), aStars = DY.starsFor(aTotal);
	await alice.D(() => document.getElementById('b3-day-sleep').click());
	const keptOn = await waitFor(() => alice.D(() => window.__b333psCity.cloud() === 'kept'), 30000);
	// (signed in: the SERVER pays the day's stars, reported with the ticket the day began with)
	const aPaid = await waitFor(() => alice.D(() => { const p = window.__b333psCity.starPay(); return !!p && p.state === 'paid'; }), 15000);
	const a1 = await alice.D(() => ({ wallet: window.__b333psCity.wallet(), save: window.__b333psCity.save(), pay: window.__b333psCity.starPay() }));
	const row = await call('b333ps-save-get', {}, tokens.alice);
	A(ad.done === 3 && aStars >= 1 && aPaid && a1.pay.paid === aStars && a1.wallet === w0 + aStars && a1.save.cash === 30 + aTotal, 'alice sleeps on $' + aTotal.toFixed(2) + ': ' + aStars + ' star' + (aStars === 1 ? '' : 's') + ', and $' + a1.save.cash.toFixed(2) + ' in the game', J(a1));
	A(keptOn && row.rev === 1 && J(row.save) === J(a1.save) && a1.save.day === 5, 'and her career is on her account: day 5', J(row));
	let onAccount = 0;
	const sw = await waitFor(async () => { const r = await call('stars-sync', { wallet: { e: {}, s: {} } }, tokens.alice); onAccount = Object.values((r.wallet && r.wallet.e) || {}).reduce((a, b) => a + b, 0); return onAccount >= aStars; }, 20000);
	A(sw && onAccount === a1.wallet, 'her stars are on her account’s wallet: ' + onAccount, String(onAccount));
	// a second device: nothing on it
	const phone = await open('/b333ps/city.html', 'alice');
	await phone.ready();
	const p0 = await phone.D(() => ({ cloud: window.__b333psCity.cloud(), save: window.__b333psCity.save(), cash: window.__b333psCity.cash(), prev: localStorage.getItem('b333ps_save_prev_v1') }));
	A(p0.cloud === 'taken' && J(p0.save) === J(a1.save) && p0.cash === a1.save.cash && p0.prev === null, 'a second device with nothing on it takes up the account\'s career: day 5, the same money', J(p0));
	await phone.ctx.close();
	// a device with an OLDER career: it takes the account's, and what it held stays one step back
	const old = await open('/b333ps/city.html', 'alice', save({ day: 2, xp: 10, cash: 5 }));
	await old.ready();
	const o0 = await old.D(() => ({ cloud: window.__b333psCity.cloud(), save: window.__b333psCity.save(), prev: JSON.parse(localStorage.getItem('b333ps_save_prev_v1')) }));
	A(o0.cloud === 'taken' && o0.save.day === 5 && o0.prev && o0.prev.day === 2 && o0.prev.cash === 5, 'a device that is behind takes it up too, and keeps what it held one step back', J(o0));
	await old.ctx.close();
	// a device that is FURTHER on: it keeps its own
	const ahead = await open('/b333ps/city.html', 'alice', save({ day: 30, xp: 5000, cash: 1 }));
	await ahead.ready();
	const h0 = await ahead.D(() => ({ cloud: window.__b333psCity.cloud(), save: window.__b333psCity.save(), prev: localStorage.getItem('b333ps_save_prev_v1') }));
	A(h0.cloud === 'device' && h0.save.day === 30 && h0.prev === null, 'a device that is further on keeps its own career', J(h0));
	await ahead.ctx.close();
	// the account itself
	const older = await call('b333ps-save-put', { save: save({ day: 2, xp: 10 }) }, tokens.alice), junk = await call('b333ps-save-put', { save: { v: 1, day: 'x' } }, tokens.alice), none = await call('b333ps-save-put', {}, tokens.alice);
	const further = await call('b333ps-save-put', { save: save({ day: 31, xp: 6000, cash: 2 }) }, tokens.alice), after = await call('b333ps-save-get', {}, tokens.alice), stranger = await call('b333ps-save-get', {}, tokens.dave), anon = await call('b333ps-save-get', {});
	const stored = JSON.parse(sqlite.prepare("SELECT value FROM mp_store WHERE key = 'b3:alice:save'").get().value);
	A(older.ok === false && older.kept === 'further' && older.save.day === 5 && /not a save/.test(junk.error || '') && /not a save/.test(none.error || ''), 'the account does not take an older save (it sends back the one it has), nor something that is not a save', J([older, junk]));
	A(further.ok === true && after.save.day === 31 && after.rev === 2 && stored.prev && stored.prev.day === 5 && stranger.save === null && /not logged in/.test(anon.error || ''), 'it takes one that is further on, keeping the last one step back; another account reads nothing of it; nobody reads it signed out', J([further, after.rev, stored.prev && stored.prev.day, stranger, anon]));

	// ---------- his Inventory on the account (locker.js; owner, 2026-12-07: "all of the items synced with the overall
	// inventory of the game"): a parcel sent from the phone leaves with the day slept on; what he asks back is in the box
	{
		const BAG = 'bag:ogkush:2', dave = await open('/b333ps/city.html', 'dave', save({ day: 3, xp: 50, inv: [{ id: BAG, n: 5 }, { id: 'soil', n: 2 }] }));
		await dave.ready(); await dave.quiet();
		const locker = () => { const r = sqlite.prepare("SELECT value FROM mp_store WHERE key = 'b3:dave:save'").get(); return r ? JSON.parse(r.value) : null; };
		const scr = () => dave.D(() => { const C = window.__b333psCity, el = document.getElementById('b3-locker'); return { open: C.locker.isOpen(), modal: C.place.modal(), heads: [...el.querySelectorAll('.b3-pack-h')].map((h) => h.textContent), rows: [...el.querySelectorAll('.b3-locker-row')].map((r) => r.closest('.b3-pack-sec').dataset.where + '|' + r.querySelector('b').textContent + '|' + r.querySelector('span').textContent + '|' + [...r.querySelectorAll('button')].map((b) => b.textContent).join(',')), notes: [...el.querySelectorAll('.b3-ph-none')].map((p) => p.textContent), note: el.querySelector('.b3-note').textContent, parcels: C.parcels(), inv: C.kit().inv, box: C.box().hold }; });
		await dave.D(() => { const C = window.__b333psCity; C.phone.open(); C.phone.frame(); document.querySelector('#b3-phone .b3-ph-inv').click(); });
		await waitFor(async () => (await scr()).notes.some((t) => /Nothing there yet/.test(t)), 15000);
		const l0 = await scr();
		A(l0.open && l0.modal && l0.heads[0] === 'On your account · 0' && l0.heads[1] === 'On you · 2 of 8' && J(l0.rows) === J(['inv|OG Kush, a bag (Good) ×5|Can be traded, staked or sold for stars.|Send', 'inv|Bag of soil ×2|Can be traded.|Send']), 'the phone has an Inventory: nothing on the account yet, and what is on him can be sent (what he grew is worth stars; soil is only traded)', l0);
		await dave.D(() => document.querySelector('#b3-locker .b3-locker-row[data-id="bag:ogkush:2"] button').click());
		await dave.D(() => document.querySelector('#b3-locker .b3-pack-sec[data-where=inv] .b3-locker-row[data-id=soil] button').click());
		const l1 = await scr();
		await dave.D(() => document.querySelector('#b3-locker .b3-pack-sec[data-where=send] .b3-locker-row[data-id=soil] button').click());
		const l2 = await scr();
		A(l1.heads.includes('Leaving when you sleep') && l1.inv.length === 0 && J(l1.parcels.send) === J([{ id: BAG, n: 5 }, { id: 'soil', n: 2 }]) && l1.note === 'In the parcel. It leaves when you sleep.' && J(l2.parcels.send) === J([{ id: BAG, n: 5 }]) && J(l2.inv) === J([{ id: 'soil', n: 2 }]) && (locker() || {}).locker === undefined, 'Send puts a thing in the parcel, Take back takes it out again; nothing has gone to the account yet', [l1.parcels, l2.parcels, l2.inv]);
		await dave.page.keyboard.press('KeyX');
		// he sleeps on it
		await home(dave);
		await dave.D(() => document.getElementById('b3-day-sleep').click());
		await waitFor(() => dave.D(() => window.__b333psCity.cloud() === 'kept' && window.__b333psCity.parcels().posted.id === ''), 30000);
		const l3 = await dave.D(() => ({ parcels: window.__b333psCity.parcels(), day: window.__b333psCity.save().day })), acct = locker();
		A(l3.day === 4 && l3.parcels.send.length === 0 && l3.parcels.posted.id === '' && acct.locker.hold[BAG] === 5 && acct.locker.sent.length === 1 && acct.save.day === 4 && acct.save.posted.id === '' && J(acct.save.inv) === J([{ id: 'soil', n: 2 }]), 'slept on: the five bags are on his account, the save there is without them, and the game knows the parcel arrived', [l3, acct.locker]);
		// and brings three... all five back to his door
		await dave.D(() => window.__b333psCity.locker.open());
		await waitFor(async () => (await scr()).rows.some((r) => r.startsWith('account|')), 15000);
		const l4 = await scr();
		await dave.D(() => document.querySelector('#b3-locker .b3-pack-sec[data-where=account] button').click());
		await waitFor(() => dave.D(() => window.__b333psCity.box().hold.length > 0), 15000);
		await waitFor(async () => (await scr()).notes.some((t) => /Nothing there yet/.test(t)), 15000);
		const l5 = await scr(), acct2 = locker();
		A(J(l4.rows.filter((r) => r.startsWith('account|'))) === J(['account|OG Kush, a bag (Good) ×5|Can be traded, staked or sold for stars.|Bring to my door']) && l4.heads[0] === 'On your account · 5' && J(l5.box) === J([{ id: BAG, n: 5 }]) && l5.parcels.took.length === 1 && l5.note === 'It is in the box at your door.' && !acct2.locker.hold[BAG] && acct2.locker.out[l5.parcels.took[0]][BAG] === 5, 'the Inventory lists them on his account; "Bring to my door" puts them in the box at once (the account sets them aside until a save says it has them)', [l4.rows, l5.box, acct2.locker]);
		// the account is asked again before he has slept on it (a page loaded again): they are not put in the box twice
		const again = await dave.D(async () => { const C = window.__b333psCity; await C.lockerNet.get(); return { box: C.box().hold, took: C.parcels().took }; });
		A(J(again.box) === J([{ id: BAG, n: 5 }]) && again.took.length === 1, 'asked again, the account still has them set aside, and they are not put in the box a second time', again);
		await dave.D(() => window.__b333psCity.locker.close());
		await home(dave);
		await dave.D(() => document.getElementById('b3-day-sleep').click());
		await waitFor(() => { const r = locker(); return r && r.save.day === 5 && !Object.keys((r.locker || {}).out || {}).length; }, 30000);
		await waitFor(() => dave.D(() => window.__b333psCity.parcels().took.length === 0), 15000);
		const acct3 = locker();
		A(J(acct3.save.box) === J([{ id: BAG, n: 5 }]) && !Object.keys((acct3.locker || {}).out || {}).length && !((acct3.locker || {}).hold || {})[BAG], 'slept on again: the save on the account has them in his box, and the account has let them go', acct3);
		A(dave.errors.length === 0, 'no page errors in any of that', J(dave.errors.slice(0, 4)));
		await dave.ctx.close();
	}
	A(alice.errors.length === 0, 'no page errors', J(alice.errors.slice(0, 4)));
	await alice.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
