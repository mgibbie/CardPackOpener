// b333ps_lawpage_test.mjs — b333ps simulator, stage 7: tickets, weather and events, in a real browser
// (b333ps/city.html; law.js and sky.js are the rules, city.js draws them and takes the money).
//   a first day   Pawtucket has its three cameras, the sky is clear, nothing is said in the corner
//   a camera      past it fast: the screen flashes, a fine comes off the dashboard and is counted for the day
//   parking       left in a main street's lane: warned at once, ticketed after the grace; back in the car it is over
//   snow          begins on its tick: it falls, you see less, the tyres hold less, orders pay more; and when it ends
//                 the fog, the light, the sky's colour and the tyres are exactly what they were
//   a speed trap  is announced with its street, a cruiser stands there, it fines, and it packs up
//   a rush        more orders at better pay, and then not
//   the day's end the tickets are a row on its screen and come off what is saved; the morning is dry and clean
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_lawpage_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const SK = await import(pathToFileURL(path.join(ROOT, 'b333ps/js/sky.js')).href), LW = await import(pathToFileURL(path.join(ROOT, 'b333ps/js/law.js')).href);
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9699;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

// a day with snow, a speed trap and a dinner rush in it (the day's number decides: sky.js)
let DAYNO = 2; for (; DAYNO < 600; DAYNO++) { const p = SK.planSky(DAYNO); if (p.spells[0] && p.spells[0].k === 'snow' && p.events.some((e) => e.k === 'trap') && p.events.some((e) => e.k === 'rush')) break; }
const PLAN = SK.planSky(DAYNO), SNOW = PLAN.spells[0], TRAP = PLAN.events.find((e) => e.k === 'trap'), RUSH = PLAN.events.find((e) => e.k === 'rush'), SN = SK.SKY.WEATHER.snow, CLEAR = SK.CLEAR;

try {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport({ width: 1280, height: 720 });
	if (process.env.SLOW) await page.emulateCPUThrottling(Number(process.env.SLOW));   // (to try it as a slow gate runner would run it)
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
	const F = (fn, ...a) => page.evaluate(fn, ...a);
	const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	const ready = (ms = 90000) => waitFor(() => F(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3), ms);
	const popText = () => F(() => document.getElementById('b3-pop').textContent);
	const chip = () => F(() => document.getElementById('b3-sky').textContent);
	/** Wait for the game to run n more ticks (a slow machine's game runs slower than the wall clock). */
	const ticks = async (n) => { const t0 = await F(() => window.__b333psCity.orders.clock); return waitFor(() => F((a) => window.__b333psCity.orders.clock >= a, t0 + n), 30000); };
	const clockTo = (t) => F((t) => { window.__b333psCity.orders.clock = t; }, t);
	const look = () => F(() => { const C = window.__b333psCity; return { ...C.look(), sky: C.sky(), wet: C.wet(), grip: C.car.tune.grip, brake: C.car.tune.brake, opay: C.orders.sky.pay, oslow: C.orders.sky.slow, oevery: C.orders.sky.every }; });
	/** Put the car `back` metres before a spot on a road, facing along it, doing `speed`. */
	const runAt = (spot, back, speed) => F((s, back, speed) => { const C = window.__b333psCity, dx = Math.sin(s.yaw), dz = Math.cos(s.yaw); C.car.place(s.x - dx * back, 0.9, s.z - dz * back, s.yaw); C.car.body.setLinvel({ x: dx * speed, y: 0, z: dz * speed }, true); }, spot, back, speed);

	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	A(await ready(), 'the page loads');

	// ---------- a first day
	await sleep(400);
	const d1 = await F(() => { const C = window.__b333psCity; return { cams: C.cameras.length, streets: C.cameras.map((c) => c.street), sky: C.sky(), look: C.look(), wet: C.wet(), chip: document.getElementById('b3-sky').textContent, spells: C.skyPlan().spells.length, trap: C.law.trap, cruiser: C.cruiser.visible, fines: C.fines(), flash: !!document.getElementById('b3-flash') }; });
	A(d1.cams === 3 && d1.streets.every((s) => s) && d1.flash, 'Pawtucket has three speed cameras, each on a named street', J(d1.streets));
	A(d1.sky.weather === 'clear' && d1.spells === 0 && d1.wet === 1 && d1.look.near === CLEAR.see[0] && d1.look.far === CLEAR.see[1] && d1.look.tint === CLEAR.tint && !d1.look.rain && !d1.look.snow && d1.chip === '' && d1.trap === null && !d1.cruiser && d1.fines === 0, 'day 1: a clear sky, dry tyres, nothing in the corner, no speed trap', J(d1));
	const cam = await F(() => window.__b333psCity.cameras[0]);
	await runAt(cam, 11, 0); await sleep(1600); await shot('law_camera');

	// ---------- a camera, on a day with money to lose
	await F((d) => localStorage.setItem('b333ps_save_v1', JSON.stringify({ v: 1, day: d, cash: 100, xp: 0, delivered: 9, stars: [5, 5, 4], owned: ['hatch'], ride: 'hatch', gear: [] })), DAYNO);
	await page.reload({ waitUntil: 'domcontentloaded' });
	A(await ready() && await F((d) => window.__b333psCity.save().day === d && window.__b333psCity.cash() === 100 && window.__b333psCity.skyPlan().day === d, DAYNO), 'day ' + DAYNO + ' loads, with $100');
	await runAt(cam, 14, 10);
	await sleep(1500);
	A(await F(() => window.__b333psCity.fines() === 0 && window.__b333psCity.cash() === 100), 'past the camera at about 20 mph: nothing');
	await runAt(cam, 60, 0); await ticks(6);
	await runAt(cam, 14, 26);
	const flashed = await waitFor(() => F(() => window.__b333psCity.fines() > 0), 30000), said = await popText();
	const f1 = await F(() => { const C = window.__b333psCity; return { fines: C.fines(), cash: C.cash(), ofines: C.orders.fines, tickets: C.orders.tickets, earned: C.orders.earned }; });
	A(flashed && /^Flash! \d+ in a 25 {2}-\$\d+\.\d\d$/.test(said) && f1.fines >= LW.LAW.FINE && f1.fines <= LW.LAW.FINE_MAX && f1.cash === 100 - f1.fines && f1.ofines === f1.fines && f1.tickets === 1 && f1.earned === 0, 'past it fast: "' + said + '", off the dashboard and counted for the day', J(f1));
	await sleep(1500);
	A(await F(() => window.__b333psCity.fines()) === f1.fines, 'one fine, not one a tick');

	// ---------- parking in the road
	const spot = await F(() => {
		const C = window.__b333psCity, R = C.roads, e = R.edges.find((q) => q.cls === 1 && !q.oneway && q.len > 80), [x0, z0] = e.pts[0], [x1, z1] = e.pts[1], l = Math.hypot(x1 - x0, z1 - z0), dx = (x1 - x0) / l, dz = (z1 - z0) / l, t = Math.min(l / 2, 30);
		const x = x0 + dx * t - dz * e.w / 4, z = z0 + dz * t + dx * e.w / 4; C.car.place(x, 0.9, z, Math.atan2(dx, dz)); return { x, z, street: e.name };
	});
	await sleep(700);
	A(await F(() => window.__b333psCity.getOut()), 'stopped in the lane of ' + spot.street + ', Beeps gets out');
	await waitFor(async () => /^Parked/.test(await popText()), 30000);
	const warned = await popText(), counting = await chip();
	A(warned === 'Parked in the road: a ticket in ' + LW.LAW.GRACE + ' s' && /Ticket in \d+ s/.test(counting), 'at once: "' + warned + '", and the corner counts it down', counting);
	const ticketed = await waitFor(async () => /^Parking ticket/.test(await popText()), (LW.LAW.GRACE + 75) * 1000)   /* (a slow machine's game runs slower than the clock on the wall) */, tk = await popText();
	const f2 = await F(() => { const C = window.__b333psCity; return { fines: C.fines(), cash: C.cash(), tickets: C.orders.tickets }; });
	A(ticketed && tk === 'Parking ticket  -$' + LW.LAW.PARKING.toFixed(2) && f2.fines === f1.fines + LW.LAW.PARKING && f2.cash === 100 - f2.fines && f2.tickets === 2 && await waitFor(async () => !/Ticket in/.test(await chip()), 2000), 'left there: "' + tk + '"', J(f2));
	await shot('law_parking');
	await sleep(1500);
	A(await F(() => window.__b333psCity.fines()) === f2.fines && await F(() => window.__b333psCity.getIn()) && await F(() => window.__b333psCity.mode() === 'drive'), 'no second ticket for the same parking; and he gets back in');

	// ---------- snow
	await clockTo(SNOW.from - 20);
	const began = await waitFor(() => F(() => window.__b333psCity.sky().weather === 'snow'), 30000), snowSaid = await popText();
	await waitFor(() => F((n) => window.__b333psCity.look().far === n && Math.abs(window.__b333psCity.look().dim - 0.95) < 1e-9, SN.see[1]), 60000);
	const chipAt = await F(() => { const r = document.getElementById('b3-sky').getBoundingClientRect(), m = document.getElementById('b3-map').getBoundingClientRect(); return r.top >= m.bottom && r.width > 20; });
	A(chipAt, 'the line in the corner is under the map, not behind it');
	const s1 = await look(), c1 = await chip(), dry = await F(() => ({ grip: window.__b333psCity.tune().grip, brake: window.__b333psCity.tune().brake }));
	A(began && snowSaid === SN.starts, 'the snow begins: "' + snowSaid + '"');
	A(s1.snow && !s1.rain && s1.near === SN.see[0] && s1.far === SN.see[1] && s1.tint === SN.tint.toLowerCase() && s1.lights.every((k) => Math.abs(k - SN.dim) < 0.01), 'it falls, the sky goes white, and you see ' + SN.see[1] + ' m', J(s1));
	A(s1.wet === SN.grip && Math.abs(s1.grip - dry.grip * SN.grip) < 1e-9 && s1.brake < dry.brake && s1.opay === SN.pay && s1.oslow === SN.slow && /^Snow/.test(c1) && c1.includes('pay ×' + SN.pay), 'the tyres hold ' + SN.grip + ' of what they did, the app allows more time, and orders pay ' + SN.pay + ' times: "' + c1 + '"', J([s1.wet, s1.grip, s1.brake, s1.opay]));
	const paid = await F(() => { const C = window.__b333psCity, O = C.orders; O.offers.length = 0; return true; });
	await waitFor(() => F(() => window.__b333psCity.orders.offers.length > 0), 40000);
	await shot('law_snow');
	// (the tune panel still shows the car's own numbers, not the wet ones)
	A(paid && dry.grip === 2.2, 'the car\'s own numbers are untouched: its grip is still ' + dry.grip + ' on the panel');
	await clockTo(SNOW.to - 20);
	const over = await waitFor(() => F(() => window.__b333psCity.sky().weather === 'clear'), 30000), overSaid = await popText();
	const back = await waitFor(() => F((c) => { const L = window.__b333psCity.look(); return L.near === c.see[0] && L.far === c.see[1] && L.tint === c.tint && L.dim === 1; }, CLEAR), 60000);
	const s2 = await look(), c2 = await chip();
	A(over && (overSaid === SN.ends || /Speed trap/.test(overSaid)), 'the snow stops', overSaid);
	A(back && !s2.snow && !s2.rain && s2.lights.every((k) => k === 1) && s2.wet === 1 && s2.grip === dry.grip && s2.brake === dry.brake && s2.oslow === 1 && !/Snow/.test(c2), 'and it leaves nothing behind: the fog, the light, the sky\'s colour and the tyres are exactly what they were', J(s2));

	// ---------- a speed trap
	await clockTo(TRAP.from - 20 < SNOW.to ? Math.max(TRAP.from, SNOW.to) + 5 : TRAP.from - 20);
	const trapped = await waitFor(() => F(() => !!window.__b333psCity.law.trap), 30000);
	const t1 = await F(() => { const C = window.__b333psCity, t = C.law.trap; return { t, vis: C.cruiser.visible, at: [C.cruiser.position.x, C.cruiser.position.z], chip: document.getElementById('b3-sky').textContent, far: Math.min(...C.cameras.map((c) => Math.hypot(c.x - t.x, c.z - t.z))) }; });
	A(trapped && t1.vis && t1.at[0] === t1.t.px && t1.at[1] === t1.t.pz && t1.chip.includes('Speed trap: ' + t1.t.street) && t1.far > 100, 'a speed trap: a cruiser stands by ' + t1.t.street + ', and the corner says where', J(t1));
	const before = await F(() => window.__b333psCity.fines());
	await runAt(t1.t, 12, 0); await sleep(1600); await shot('law_trap');
	await runAt(t1.t, 14, 26);
	const caught = await waitFor(() => F((b) => window.__b333psCity.fines() > b, before), 30000), trapSaid = await popText();
	A(caught && /^Speed trap! \d+ in a 25 {2}-\$/.test(trapSaid) && await F(() => window.__b333psCity.orders.tickets === 3), 'through it fast: "' + trapSaid + '"');
	await clockTo(TRAP.to - 20);
	const gone = await waitFor(() => F(() => window.__b333psCity.law.trap === null && !window.__b333psCity.cruiser.visible), 30000);
	const f3 = await F(() => window.__b333psCity.fines());
	await runAt(t1.t, 14, 26); await sleep(1500);
	A(gone && await F(() => window.__b333psCity.fines()) === f3 && !/Speed trap/.test(await chip()), 'it packs up: the cruiser is gone, and the same pass costs nothing');

	// ---------- a dinner rush
	await clockTo(RUSH.from - 20);
	const rushOn = await waitFor(() => F(() => window.__b333psCity.sky().event === 'rush'), 30000), r1 = await look(), rc = await chip(), want = SK.skyAt(PLAN, RUSH.from + 5);
	A(rushOn && r1.oevery === SK.SKY.EVENTS.rush.every && Math.abs(r1.opay - want.pay) < 1e-9 && r1.opay >= SK.SKY.EVENTS.rush.pay && rc.includes('Dinner rush') && rc.includes('pay ×'), 'a dinner rush: offers come sooner and pay ' + r1.opay + ' times: "' + rc + '"', J(r1));
	await clockTo(RUSH.to - 20);
	const rushOff = await waitFor(() => F(() => window.__b333psCity.sky().event !== 'rush'), 30000), r2 = await look(), want2 = SK.skyAt(PLAN, RUSH.to + 5);
	A(rushOff && r2.oevery === want2.every && Math.abs(r2.opay - want2.pay) < 1e-9 && !/Dinner rush/.test(await chip()), 'and then it is over');

	// ---------- the day's end, in the snow
	await F((t) => { const C = window.__b333psCity; C.orders.clock = t; C.orders.callIt(); }, SNOW.from + 30);
	await waitFor(() => F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true && window.__b333psCity.sky().weather === 'snow'; }), 30000);
	await F(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(C.places.home.door); });
	await waitFor(() => F(() => window.__b333psCity.dayOpen()), 30000);
	const rows = await F(() => [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => [tr.children[0].textContent, tr.children[1].textContent])), fin = await F(() => ({ fines: window.__b333psCity.fines(), pending: window.__b333psCity.pending() }));
	const row = rows.find((r) => /^Tickets/.test(r[0])), dayRow = rows.find((r) => r[0] === 'The day');
	A(row && row[0] === 'Tickets (3)' && row[1] === '-$' + fin.fines.toFixed(2) && dayRow[1] === '-$' + fin.fines.toFixed(2) && fin.pending.cash === 100 - fin.fines, 'the day\'s screen: "Tickets (3)  ' + (row && row[1]) + '", off the day, and off what will be saved', J([rows, fin.pending]));
	await shot('law_day');
	await F(() => document.getElementById('b3-day-sleep').click());
	await waitFor(() => F(() => !window.__b333psCity.dayOpen()), 3000);
	const morning = await popText();
	const clean = await waitFor(() => F((c) => { const C = window.__b333psCity, L = C.look(); return C.sky().weather === 'clear' && L.near === c.see[0] && L.far === c.see[1] && L.tint === c.tint && !L.snow && C.wet() === 1; }, CLEAR), 60000);
	const m = await F(() => { const C = window.__b333psCity; return { day: C.save().day, plan: C.skyPlan().day, cash: C.cash(), kept: JSON.parse(localStorage.getItem('b333ps_save_v1')).cash, fines: C.fines(), ofines: C.orders.fines, tickets: C.orders.tickets, clock: C.orders.clock, trap: C.law.trap, grip: C.car.tune.grip }; });
	A(morning === 'Day ' + (DAYNO + 1) && clean && m.day === DAYNO + 1 && m.plan === DAYNO + 1 && m.cash === 100 - fin.fines && m.kept === m.cash && m.fines === 0 && m.ofines === 0 && m.tickets === 0 && m.clock < 3000 && m.trap === null && m.grip === dry.grip, 'slept in the snow: the morning says only "' + morning + '", and it is dry, clear and clean, with the fines paid', J(m));

	// ---------- calm: what the tests of other things ask for
	await F(() => window.__b333psCity.calm());
	await runAt(cam, 60, 0); await ticks(6); await runAt(cam, 14, 26); await sleep(1500);
	A(await F(() => { const C = window.__b333psCity; return C.fines() === 0 && C.skyPlan().spells.length === 0 && C.skyPlan().events.length === 0; }), 'calm(): no camera fines, and a sky with nothing in it');

	A(errors.length === 0, 'no page errors', J(errors.slice(0, 4)));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
