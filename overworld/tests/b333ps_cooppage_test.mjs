// b333ps_cooppage_test.mjs — b333ps simulator, stage 8: played together, in two real browsers, on the real API handler
// and the relay (server/relay/dev.mjs: the room the Cloudflare Worker wraps).
//   the door    a guest is asked to sign in; a signed-in player gets Make a room / Join with a code, worked by the keys
//   the room    the maker is shown the code and the link, and can drive while waiting; a second player opening the link
//               is in the same city at once (there is no "start"); the room is b333ps's (Descent does not join it)
//   one city    each sees the other's car where it is, with a name over it and a dot on the map; it is solid; out of
//               the car, the other is seen on foot
//   the orders  both phones show the same offers; the guest asks for one and has it, and it is off the host's phone;
//               asked for one the host has just taken, the guest is told someone else took it
//   the sky     the guest has the host's day: when it snows on the host it snows on the guest
//   a drop      one page's wire closes: the other stops seeing it; it joins again by itself
//   leaving     the guest leaves: back to playing alone; the host is told, and their car is gone
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_cooppage_test.mjs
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
const PORT = 9701, RELAY = 9702, RELAY_URL = 'ws://localhost:' + RELAY;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }
const SK = await import(pathToFileURL(path.join(ROOT, 'b333ps/js/sky.js')).href);
let DAYNO = 2; for (; DAYNO < 600; DAYNO++) { const p = SK.planSky(DAYNO); if (p.spells[0] && p.spells[0].k === 'snow') break; }
const SNOW = SK.planSky(DAYNO).spells[0];

// ---------- the real handler over sqlite, the pages, and the relay ----------
const sqlite = new DatabaseSync(':memory:');
sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
const MP_DB = { prepare(sql) { const stmt = sqlite.prepare(sql), bound = []; const api = { bind(...a) { bound.length = 0; bound.push(...a); return api; }, async first() { return stmt.get(...bound) ?? null; }, async run() { return stmt.run(...bound); }, async all() { return { results: stmt.all(...bound) }; } }; return api; }, async batch(list) { const out = []; for (const s of list) out.push(await s.run()); return out; } };
const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-b333ps-coop-')), 'mp.bundle.mjs');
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
for (const n of ['alice', 'bob']) tokens[n] = (await call('register', { username: n, password: 'b333ps-coop-pass' })).token;
const SAVES = { alice: { v: 1, day: DAYNO, cash: 40, xp: 0, delivered: 3, stars: [5, 5], owned: ['hatch'], ride: 'hatch', gear: [] }, bob: { v: 1, day: 1, cash: 7, xp: 0, delivered: 0, stars: [], owned: ['hatch', 'bike'], ride: 'bike', gear: [] } };

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(url, who) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport({ width: 1100, height: 700 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|WebSocket/i.test(m.text())) errors.push('console: ' + m.text()); });
	const st = who ? (await call('state', {}, tokens[who])).state || { username: who } : null;
	await page.evaluateOnNewDocument((tok, st, save) => {
		try {
			localStorage.setItem('micatro_sfx', '0');
			if (tok) { localStorage.setItem('magepunk_mp_token_v1', tok); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }
			if (save && !localStorage.getItem('b333ps_save_v1')) localStorage.setItem('b333ps_save_v1', JSON.stringify(save));
		} catch { /* ignore */ }
	}, who ? tokens[who] : null, st, (who && SAVES[who]) || null);
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	const t = { ctx, page, errors, who };
	t.D = (fn, ...a) => page.evaluate(fn, ...a);
	t.ready = () => waitFor(() => t.D(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3), 90000);
	t.panel = () => t.D(() => { const o = document.getElementById('b3-coop'); return o && !o.hidden ? { title: o.querySelector('h2').textContent, text: o.innerText, buttons: [...o.querySelectorAll('button, a.bal-btn')].map((b) => b.id || b.textContent), focus: (o.querySelector('.b3-focus') || {}).id || (o.querySelector('.b3-focus') || {}).textContent || '' } : null; });
	t.pop = () => t.D(() => document.getElementById('b3-pop').textContent);
	t.others = () => t.D(() => ({ list: window.__b333psCity.others(), drawn: window.__b333psCity.othersDrawn() }));
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.quiet = () => t.D(() => { window.__b333psCity.law.off = true; });   // (tickets have their own test)
	return t;
}
const Q = '&relay=' + encodeURIComponent(RELAY_URL);

try {
	// ---------- the door
	const guest = await open('/b333ps/city.html?coop=1' + Q, null);
	await guest.ready();
	const gp = await guest.panel();
	A(gp && gp.title === 'Play together' && /Sign in/.test(gp.text) && gp.buttons.includes('Sign in') && await guest.D(() => window.__b333psCity.coop().coop === null), 'a guest who asks to play together is asked to sign in', J(gp));
	await guest.ctx.close();

	const alice = await open('/b333ps/city.html?coop=1' + Q, 'alice');
	A(await alice.ready(), 'alice\'s page loads');
	await alice.quiet();
	const door = await alice.panel();
	A(door && door.title === 'Play together' && J(door.buttons) === J(['b3-coop-make', 'b3-coop-join', 'Play alone']) && door.focus === 'b3-coop-make', 'signed in: Make a room, Join with a code, Play alone; the first is in hand', J(door));
	await alice.page.keyboard.press('ArrowDown'); const d2 = await alice.panel(); await alice.page.keyboard.press('ArrowUp');
	await alice.page.keyboard.press('KeyZ');
	await waitFor(async () => { const p = await alice.panel(); return p && /^Room /.test(p.title); }, 40000);
	const room = await alice.panel(), code = await alice.D(() => window.__b333psCoop.code), url = await alice.D(() => location.search);
	A(d2.focus === 'b3-coop-join' && room && room.title === 'Room ' + code && /^[A-HJKMNP-Z2-9]{5}$/.test(code) && room.text.includes('/b333ps/city.html?room=' + code) && /Nobody else is here yet/.test(room.text) && url.startsWith('?room=' + code), 'the keys work it: Down, Up, Z makes a room; it shows its code and link, and the address is the room\'s', J([room, url]));
	await alice.shot('coop_room');
	await alice.page.keyboard.press('KeyZ');   // Drive
	const btn = await alice.D(() => { const b = document.getElementById('b3-room-btn'); return { hidden: b.hidden, text: b.textContent, panel: !document.getElementById('b3-coop').hidden, tune: document.getElementById('b3-coop-open').hidden }; });
	A(!btn.hidden && btn.text === 'Room ' + code && !btn.panel && btn.tune, 'Drive puts the panel away; a Room button stays on the dashboard', J(btn));
	await alice.page.keyboard.down('ArrowUp');
	const drove = await waitFor(async () => (await alice.D(() => window.__b333psCity.state().speed)) > 5, 20000);
	await alice.page.keyboard.up('ArrowUp');
	A(drove && /waiting for someone/.test(await alice.D(() => document.getElementById('b3-sky').textContent)), 'she can drive while she waits; the corner says the room is waiting for someone');
	await alice.D(() => { const C = window.__b333psCity; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); });

	// the room is this game's
	const wrong = await call('descent-coop-join', { code, game: 'descent' }, tokens.bob), wrong2 = await call('descent-coop-join', { code, game: 'flatlands' }, tokens.bob);
	A(/another game/.test(wrong.error || '') && wrong.game === 'b333ps' && /another game/.test(wrong2.error || ''), 'the room is b333ps\'s: a Descent or Flatlands page does not join it', J([wrong, wrong2]));

	// ---------- bob opens the link
	const bob = await open('/b333ps/city.html?room=' + code + Q, 'bob');
	A(await bob.ready(), 'bob opens the link: his page loads');
	await bob.quiet();
	let hello = '';
	const met = await waitFor(async () => { const p = await alice.pop(); if (/is here/.test(p)) hello = p; return !!hello && (await alice.others()).list.length === 1 && (await bob.others()).list.length === 1; }, 30000);
	const ao = await alice.others(), bo = await bob.others();
	A(met && (await bob.panel()) === null && ao.list[0].name === 'bob' && bo.list[0].name === 'alice', 'no "start": bob is in alice\'s city at once, and each has heard of the other', J([ao.list, bo.list]));
	A(hello === 'bob is here', 'alice is told: "' + hello + '"');
	const clear = await alice.D(() => { const r = document.getElementById('b3-room-btn').getBoundingClientRect(), t = document.getElementById('b3-task').getBoundingClientRect(), m = document.getElementById('b3-map').getBoundingClientRect(); return (r.top >= t.bottom || r.bottom <= t.top || r.left >= t.right || r.right <= t.left) && r.left >= m.right; });
	A(clear, 'the Room button stands beside the map, clear of the line across the top');
	// where: put them a street apart, and compare what each sees with where the other is
	await bob.D(() => { const C = window.__b333psCity, s = C.plan.start, dx = Math.sin(s.yaw), dz = Math.cos(s.yaw); C.car.place(s.x + dx * 14, 0.9, s.z + dz * 14, s.yaw); });
	await sleep(1200);
	const where = async (t) => t.D(() => { const p = window.__b333psCity.car.pose(); return { x: p.x, z: p.z }; });
	const bAt = await where(bob), aSees = (await alice.others()), aAt = await where(alice), bSees = await bob.others();
	const off = (o, p) => Math.hypot(o.x - p.x, o.z - p.z);
	A(off(aSees.list[0], bAt) < 0.6 && off(bSees.list[0], aAt) < 0.6, 'each sees the other\'s vehicle where it is (within ' + Math.max(off(aSees.list[0], bAt), off(bSees.list[0], aAt)).toFixed(2) + ' m)', J([aSees.list[0], bAt]));
	A(aSees.list[0].kind === 'bike' && aSees.drawn.bodies === 1 && aSees.drawn.cabs === 0 && aSees.drawn.figures === 1 && aSees.drawn.tags === 1 && aSees.drawn.solid === 1 && bSees.list[0].kind === 'car' && bSees.drawn.cabs === 1 && bSees.drawn.figures === 0 && bSees.drawn.solid === 1, 'bob rides his bicycle and is seen on it; alice is in her car; each has a name over them and is solid', J([aSees.drawn, bSees.drawn]));
	A(/Room .* · 2 here/.test(await alice.D(() => document.getElementById('b3-sky').textContent)), 'the corner says two are here');
	await alice.shot('coop_alice_sees_bob'); await bob.shot('coop_bob_sees_alice');
	// solid: alice drives into bob's bicycle and is stopped by it
	const s0 = await alice.D(() => { const s = window.__b333psCity.plan.start; return { x: s.x, z: s.z, dx: Math.sin(s.yaw), dz: Math.cos(s.yaw) }; });
	/** Gas held until she is 20 m on, or has been going nowhere for a while (a slow machine's game runs slower than the wall clock: this waits on the game's own ticks). How far she got at the furthest. */
	const driveOn = async () => {
		await alice.D(() => { const C = window.__b333psCity; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); });
		await alice.page.keyboard.down('ArrowUp');
		let far = 0; const t0 = await alice.D(() => window.__b333psCity.orders.clock);
		await waitFor(async () => { const p = await where(alice), a = (p.x - s0.x) * s0.dx + (p.z - s0.z) * s0.dz; far = Math.max(far, a); return far > 20 || (await alice.D(() => window.__b333psCity.orders.clock)) - t0 > 360; }, 120000);
		await alice.page.keyboard.up('ArrowUp');
		return far;
	};
	// (on HIS page her car is the solid thing, and it shoves his bicycle along: so she is measured against where he ends up.
	// How FAR she shoves him is not asked: on a slow machine (CI, 2026-12-02) she shoved him 9 m, past the 20 m at which the
	// drive stops, still 2.8 m behind him. Were his bicycle not solid she would be at 20 m with him at 14: 6 m past him)
	const along = await driveOn(), bNow = await where(bob), bAlong = (bNow.x - s0.x) * s0.dx + (bNow.z - s0.z) * s0.dz, aNow = { me: await where(alice), bob: bNow };
	A(along > 2 && bAlong - along > 2 && bAlong - along < 4.5, 'the bicycle is solid: alice, with the gas held, never gets through it (she ends ' + (bAlong - along).toFixed(1) + ' m short of its middle, her bonnet against it)', J(aNow));
	A(bAlong > 14.3, 'and on his page her car is solid too: it has shoved him ' + (bAlong - 14).toFixed(1) + ' m up the road');
	await alice.D(() => { const C = window.__b333psCity; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); });
	// on foot
	await waitFor(async () => Math.abs(await bob.D(() => window.__b333psCity.state().speed)) < 0.5, 40000);
	A(await bob.D(() => window.__b333psCity.getOut()), 'bob gets off');
	const walked = await waitFor(async () => { const o = (await alice.others()).list[0]; return o && o.foot; }, 30000), foot = (await alice.others());
	A(walked && foot.drawn.figures === 1 && Math.hypot(foot.list[0].foot.x - foot.list[0].x, foot.list[0].foot.z - foot.list[0].z) > 0.5, 'alice sees him standing beside it');
	await bob.D(() => window.__b333psCity.getIn());

	// ---------- the orders
	const same = await waitFor(async () => { const a = await alice.D(() => window.__b333psCity.orders.offers.map((o) => o.id + ':' + o.from.name + ':' + o.to.b + ':' + o.pay)), b = await bob.D(() => window.__b333psCity.orders.offers.map((o) => o.id + ':' + o.from.name + ':' + o.to.b + ':' + o.pay)); return a.length >= 2 && J(a) === J(b); }, 40000);
	const roles = [await alice.D(() => window.__b333psCity.orders.follow), await bob.D(() => window.__b333psCity.orders.follow)];
	A(same && J(roles) === J([false, true]), 'both phones show the same offers: alice (the lowest seat here) makes them, bob follows', J(roles));
	// bob accepts one, on his phone, with the keys
	await bob.page.keyboard.press('KeyE');
	await waitFor(() => bob.D(() => window.__b333psCity.phone.isOpen()), 20000);
	const wantId = await bob.D(() => window.__b333psCity.orders.offers[0].id);
	await bob.page.keyboard.press('KeyZ');
	const has = await waitFor(() => bob.D(() => !!window.__b333psCity.orders.now), 30000), bobSaid = await bob.pop();
	const after = await waitFor(async () => !(await alice.D((id) => window.__b333psCity.orders.offers.some((o) => o.id === id), wantId)) && !(await bob.D((id) => window.__b333psCity.orders.offers.some((o) => o.id === id), wantId)), 30000);
	A(has && /^Accepted: /.test(bobSaid) && after && await alice.D(() => window.__b333psCity.orders.now === null), 'bob accepts the first on his phone: he asks, alice\'s page gives it ("' + bobSaid + '"), and it is off both phones; alice has nothing in hand');
	// a race: alice takes one just as bob (who can stack nothing) would ask for it: finish bob's first
	await bob.D(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(n.to.door); });
	await waitFor(async () => (await bob.D(() => window.__b333psCity.orders.offers.length)) > 0 && (await bob.D(() => window.__b333psCity.orders.now === null)), 40000);
	const raceId = await bob.D(() => window.__b333psCity.orders.offers[0].id);
	await alice.D((id) => { const C = window.__b333psCity, p = C.car.pose(); C.orders.accept(id, { x: p.x, z: p.z }); }, raceId);
	const asked = await bob.D((id) => { const C = window.__b333psCity, p = C.car.pose(), got = C.orders.accept(id, { x: p.x, z: p.z }); return got && got.asked; }, raceId);
	const told = await waitFor(async () => /Someone else took that one/.test(await bob.pop()), 30000);
	A(asked === true && told && await bob.D(() => window.__b333psCity.orders.now === null && window.__b333psCity.orders.asked === null) && await alice.D((id) => window.__b333psCity.orders.now.id === id, raceId), 'bob asks for one alice has just taken: "Someone else took that one"; it is hers alone');
	const money = [await alice.D(() => window.__b333psCity.cash()), await bob.D(() => window.__b333psCity.cash()), await bob.D(() => window.__b333psCity.orders.done), await alice.D(() => window.__b333psCity.orders.done)];
	A(money[0] === 40 && money[1] > 7 && money[2] === 1 && money[3] === 0, 'money is each player\'s own: bob was paid for his delivery, alice\'s $40 is untouched', J(money));

	// ---------- the sky
	const days = [await alice.D(() => window.__b333psCity.skyPlan().day), await bob.D(() => window.__b333psCity.skyPlan().day), await bob.D(() => window.__b333psCity.save().day)];
	A(days[0] === DAYNO && days[1] === DAYNO && days[2] === 1, 'bob is on his own day 1, but the sky is the host\'s day ' + DAYNO, J(days));
	await alice.D((t) => { window.__b333psCity.orders.clock = t; }, SNOW.from - 10);
	const snows = await waitFor(async () => (await alice.D(() => window.__b333psCity.sky().weather)) === 'snow' && (await bob.D(() => window.__b333psCity.sky().weather)) === 'snow', 40000);
	// (flaky once, 2026-12-07, with nothing printed: so the tyres are waited for as the sky is, not read once, and what was seen is shown)
	const slips = snows && await waitFor(() => bob.D(() => window.__b333psCity.wet() < 1), 10000);
	A(snows && slips, 'it starts to snow on alice, and on bob at once: his tyres hold less too', J([snows, slips, await alice.D(() => window.__b333psCity.sky().weather), await bob.D(() => [window.__b333psCity.sky().weather, window.__b333psCity.wet()])]));
	await sleep(1500); await bob.shot('coop_snow_for_both');

	// ---------- a drop
	await bob.D(() => window.__b333psCoop.drop());
	const lost = await waitFor(async () => (await alice.others()).list.length === 0, 40000), lostDrawn = (await alice.others()).drawn;
	A(lost && lostDrawn.bodies === 0 && lostDrawn.solid === 0 && lostDrawn.tags === 0, 'bob\'s wire closes: alice stops seeing him, and his bicycle is no longer in her road', J(lostDrawn));
	const again = await waitFor(async () => (await alice.others()).list.length === 1 && (await bob.others()).list.length === 1 && await bob.D(() => window.__b333psCoop.online()), 20000);
	A(again, 'his page joins again by itself, and each sees the other');

	// ---------- the Room button, by touch; leaving
	await bob.D(() => document.getElementById('b3-room-btn').click());
	const rp = await bob.panel();
	A(rp && rp.title === 'Room ' + code && /alice/.test(rp.text) && /bob \(you\)/.test(rp.text) && J(rp.buttons) === J(['b3-coop-drive', 'b3-coop-copy', 'b3-coop-leave']), 'the Room button opens the room: who is here, Drive, Copy the link, Leave the room', J(rp));
	const bobHad = await bob.D(() => ({ cash: window.__b333psCity.cash(), done: window.__b333psCity.orders.done }));
	await bob.D(() => document.getElementById('b3-coop-leave').click());
	const left = await waitFor(async () => (await bob.D(() => location.search)) === '' && await bob.D(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3 && window.__b333psCity.coop() === null), 60000);
	const alone = await waitFor(async () => (await alice.others()).list.length === 0, 40000);
	const aEnd = await alice.D(() => ({ drawn: window.__b333psCity.othersDrawn(), follow: window.__b333psCity.orders.follow, chip: document.getElementById('b3-sky').textContent }));
	A(left && await bob.D((h) => window.__b333psCity.cash() === h.cash && window.__b333psCity.orders.done === h.done && window.__b333psCity.save().cash === 7 && document.getElementById('b3-room-btn').hidden && !document.getElementById('b3-coop-open').hidden, bobHad), 'bob leaves: his page is the game played alone again, with his own save and his day as it was ($' + bobHad.cash.toFixed(2) + ', ' + bobHad.done + ' delivered)', J(bobHad));
	// (and with his bicycle gone from her road, the same drive goes straight through where it stood)
	const through = await driveOn();
	A(through > 20, 'with him gone, the same drive goes ' + through.toFixed(1) + ' m: straight through where his bicycle stood');
	A(alone && aEnd.drawn.solid === 0 && aEnd.follow === false && /waiting for someone/.test(aEnd.chip), 'alice is alone in the room again, and it says so', J(aEnd));

	A(alice.errors.length === 0 && bob.errors.length === 0, 'no page errors', J([alice.errors.slice(0, 3), bob.errors.slice(0, 3)]));
	await alice.ctx.close(); await bob.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
await relay.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
