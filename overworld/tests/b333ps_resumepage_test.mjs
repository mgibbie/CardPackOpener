// b333ps_resumepage_test.mjs — b333ps simulator: a page that is reloaded, closed or dropped by a phone opens where the
// day was (b333ps/city.html; city.js keepStay, regions.js STAY, orders.js keep / resume).
// Before this only a slept day was kept: reloading in the middle of one began it again, with the order in hand, the
// day's money and the deliveries gone.
//   a new game     nothing kept: the day begins in the middle of town, and nothing is said of a day left
//   in the middle  an order picked up, the car driven off, money earned: the page is hidden (as a phone does) and
//                  reloaded. The car is where it was; the order is in hand with its clock; the money and the counts
//                  are the same; the dashboard says so
//   leaving        going to another game keeps the day first, so the switcher does not ask
//   the day's end  home, the day's screen up, reloaded: the screen is up again with the same total; Sleep keeps it
//   the next day   after sleeping, a reload is the new day, with nothing of the old one
//   node overworld/tests/b333ps_resumepage_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 9706;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(100); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

try {
	const page = await browser.newPage();
	await page.setViewport({ width: 1000, height: 640 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
	const F = (fn, ...a) => page.evaluate(fn, ...a);
	const ready = () => waitFor(() => F(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3), 90000);
	const load = async () => { await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' }); const ok = await ready(); await F(() => window.__b333psCity.calm()); return ok; };
	const read = () => F(() => { const C = window.__b333psCity, O = C.orders, p = C.car.pose(), n = O.now; return { x: p.x, z: p.z, y: p.y, heading: C.car.heading(), region: C.region, cash: C.cash(), done: O.done, earned: O.earned, fines: O.fines, clock: O.clock, resumed: C.resumed, day: C.save().day, dayOpen: C.dayOpen(), called: O.called, over: O.over, mode: C.state().mode, now: n ? { from: n.from.name, b: n.to.b, got: n.got, ticks: n.ticks, par: n.par, pay: n.pay, tip: n.tip, maggie: !!n.maggie } : null, task: document.getElementById('b3-task').textContent, pop: document.getElementById('b3-pop').textContent }; });

	// ---------- a new game
	A(await load(), 'the page loads');
	const s0 = await read(), mid = await F(() => window.__b333psCity.plan.start);
	A(s0.resumed === false && Math.hypot(s0.x - mid.x, s0.z - mid.z) < 3 && s0.done === 0 && !s0.now && s0.cash === 0, 'a new game: the day begins in the middle of town, with nothing kept', J(s0));

	// ---------- in the middle of a day
	// one delivery; a ticket; then an order picked up, a tip on it, and the car driven to a street some way off
	const there = await F(() => {
		const C = window.__b333psCity, O = C.orders, p = C.car.pose(), you = { x: p.x, z: p.z };
		const go = () => { for (let i = 0; i < 4000 && !O.offers.length; i++) O.tick(you); return O.accept(O.offers[0].id, you); };
		const a = go(); C.place.act(a.from.door); C.place.act(a.to.door);
		const b = go(); C.place.act(b.from.door); O.tip(1.25);
		// a place on a road, a few hundred metres from the middle of town, facing along the road
		const e = C.roads.edges.find((q) => q.cls >= 2 && q.cls <= 4 && q.len > 60 && Math.hypot(q.pts[0][0] - p.x, q.pts[0][1] - p.z) > 180 && Math.hypot(q.pts[0][0] - p.x, q.pts[0][1] - p.z) < 420);
		const [x0, z0] = e.pts[0], [x1, z1] = e.pts[1], len = Math.hypot(x1 - x0, z1 - z0), at = { x: x0 + (x1 - x0) / len * 14, z: z0 + (z1 - z0) / len * 14, yaw: Math.atan2(x1 - x0, z1 - z0) };
		C.car.place(at.x, 0.9, at.z, at.yaw);
		return at;
	});
	await waitFor(() => F(() => window.__b333psCity.car.pose().y < 1.2 && Math.abs(window.__b333psCity.car.speed) < 0.3), 15000);
	const c0 = await F(() => window.__b333psCity.orders.clock);
	await waitFor(() => F((c) => window.__b333psCity.orders.clock > c + 150, c0), 60000);   // (two seconds of the game's own clock: it keeps itself as it goes)
	const kept0 = await F(() => JSON.parse(localStorage.getItem('b333ps_day_v1') || 'null'));
	A(kept0 && kept0.r === 'pawtucket' && kept0.carried.done === 1 && kept0.carried.here.now && kept0.carried.here.now.got === 1 && Math.hypot(kept0.at[0] - there.x, kept0.at[1] - there.z) < 4, 'as the day goes it is kept in this browser every two seconds: where the car is, the order in hand, the day so far', J(kept0));
	// the phone hides the page (and may drop it): the day is kept at that moment
	await F(() => { localStorage.removeItem('b333ps_day_v1'); dispatchEvent(new Event('pagehide')); });
	const before = await read(), kept1 = await F(() => JSON.parse(localStorage.getItem('b333ps_day_v1') || 'null'));
	A(kept1 && kept1.carried.here.now.ticks === before.now.ticks && kept1.cash === before.cash, 'the page hidden or left: the day is kept at that moment');
	const guard = await F(() => window.mpLeaveGuard());
	A(guard.state === 'safe', 'going to another game: the day is kept first, so the Games switcher does not ask', J(guard));
	A(before.done === 1 && before.cash > 0 && before.now && before.now.got && before.now.tip === 1.25, '(one delivered, $' + before.cash.toFixed(2) + ' in hand, a bag in the car with a $1.25 tip)', J(before));

	A(await load(), 'reloaded: the page loads');
	await waitFor(() => F(() => window.__b333psCity.car.pose().y < 1.3), 15000);
	const after = await read();
	A(after.resumed === true && after.region === 'pawtucket' && Math.hypot(after.x - before.x, after.z - before.z) < 2.5 && Math.abs(Math.atan2(Math.sin(after.heading - before.heading), Math.cos(after.heading - before.heading))) < 0.2 && after.y > 0.2 && after.y < 1.3, 'the car is where it was, facing the way it faced, on its wheels (' + Math.hypot(after.x - before.x, after.z - before.z).toFixed(2) + ' m off)', J([before.x, before.z, after.x, after.z, after.y]));
	A(after.now && after.now.from === before.now.from && after.now.b === before.now.b && after.now.got === true && after.now.pay === before.now.pay && after.now.tip === 1.25 && after.now.par === before.now.par && after.now.ticks >= before.now.ticks && after.now.ticks < before.now.ticks + 1200, 'the order is in hand: the same restaurant and door, the bag picked up, its tip, its clock going on from where it was', J([before.now, after.now]));
	A(after.cash === before.cash && after.done === 1 && after.earned === before.earned && after.clock >= before.clock, 'the day\'s money and deliveries are the same', J([before.cash, after.cash, after.done]));
	A(/Take .* to [A-Z][a-z]+ [A-Z][a-z]+, \d+ \S/.test(after.task) && /1 delivered/.test(after.task), 'the dashboard reads on: "' + after.task + '"');
	A(await waitFor(() => F(() => /where you left it/.test(document.getElementById('b3-pop').textContent)), 8000), 'and the player is told: "' + (await F(() => document.getElementById('b3-pop').textContent)) + '"');
	// handing it over still pays
	const paid = await F(() => { const C = window.__b333psCity, n = C.orders.now, was = C.cash(); const said = C.place.act(n.to.door); return { said, got: C.cash() - was, done: C.orders.done }; });
	A(paid.done === 2 && paid.got > 1.25 && /\+\$/.test(paid.said), 'handed over at its door, it pays: "' + paid.said + '"', J(paid));

	// ---------- the day's end
	await F(() => window.__b333psCity.orders.callIt());
	await waitFor(() => F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie; }), 20000);
	await F(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); });
	await F(() => dispatchEvent(new Event('pagehide')));
	A(await load(), 'reloaded with Maggie\'s order in the car: the page loads');
	const mg = await read();
	A(mg.called && mg.now && mg.now.maggie && mg.now.got && mg.done === 2 && /Take Maggie/.test(mg.task), 'Maggie\'s order is still in the car, and the day still called: "' + mg.task + '"', J(mg));
	await F(() => { const C = window.__b333psCity; C.place.act(C.places.home.door); });
	A(await waitFor(() => F(() => window.__b333psCity.dayOpen()), 20000), 'home: the day\'s screen');
	const rows = () => F(() => [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => tr.children[0].textContent + '=' + tr.children[1].textContent));
	const r0 = await rows(), p0 = await F(() => window.__b333psCity.pending());
	A(await load(), 'reloaded on the day\'s screen: the page loads');
	A(await waitFor(() => F(() => window.__b333psCity.dayOpen()), 20000), 'the day\'s screen is up again');
	const r1 = await rows(), p1 = await F(() => window.__b333psCity.pending()), o1 = await read();
	A(J(r1) === J(r0) && p1.cash === p0.cash && p1.xp === p0.xp && o1.over && o1.day === 1, 'with the same day on it: ' + r1.filter((r) => /^The day|^Delivered|^Experience/.test(r)).join(', '), J([r0, r1]));
	await F(() => document.getElementById('b3-day-sleep').click());
	await waitFor(() => F(() => !window.__b333psCity.dayOpen()), 10000);
	const slept = await F(() => ({ save: JSON.parse(localStorage.getItem('b333ps_save_v1')), stay: JSON.parse(localStorage.getItem('b333ps_day_v1')), cash: window.__b333psCity.cash() }));
	A(slept.save.day === 2 && slept.save.cash === p0.cash && slept.save.delivered === 2 && slept.stay.day === 2 && slept.stay.carried.done === 0 && !slept.stay.carried.home, 'Sleep keeps the career ($' + slept.save.cash.toFixed(2) + ', day 2), and what is kept of the day is now the new day', J(slept));

	// ---------- the next day
	A(await load(), 'reloaded after sleeping: the page loads');
	const d2 = await read();
	A(d2.day === 2 && !d2.dayOpen && d2.done === 0 && !d2.now && !d2.called && !d2.over && d2.cash === p0.cash, 'it is day 2, with nothing of day 1 in it and every dollar there', J(d2));
	// a kept day of another day is not taken up
	await F(() => { const s = JSON.parse(localStorage.getItem('b333ps_day_v1')); s.day = 1; s.cash = 9999; s.carried.done = 50; localStorage.setItem('b333ps_day_v1', JSON.stringify(s)); });
	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' }); await ready();
	const stale = await read();
	A(stale.cash === p0.cash && stale.done === 0 && stale.resumed === false, 'a kept day that is not this save\'s day is not taken up', J([stale.cash, stale.done]));
	A(errors.length === 0, 'no page errors', J(errors.slice(0, 3)));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
