// b333ps_citypage_test.mjs — b333ps simulator, stage 1: Pawtucket's page (b333ps/city.html), in a real browser.
//   it loads the road map, lays the city out, draws it, and says whose map data it is
//   the dashboard names the street you are on; the corner map shows the streets round you, with the stop on it
//   there is traffic: other cars on the streets, moving, drawn
//   an order: out of the car, up to the restaurant's door (its name is on a sign), Act picks it up; at the customer's
//   door Act hands it over, it is rated and paid, and the next comes up
//   the car drives off down Main Street on the keys, on a controller and by touch (the same shell as the test lot)
//   the whole city is drawn in a few dozen calls, and a frame's drawing is quick
//   it fits a phone, upright and on its side
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_citypage_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9697;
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
async function open(vp) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	});
	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 });
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a), state: () => page.evaluate(() => window.__b333psCity.state()), shot: async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
	t.going = (v, ms = 25000) => waitFor(async () => (await t.state()).speed >= v, ms);
	t.pad = (b, on, value) => page.evaluate((b, on, value) => { window.__pad.buttons[b] = { pressed: on, value: on ? (value == null ? 1 : value) : 0, touched: on }; window.__pad.timestamp++; }, b, on, value);
	return t;
}

try {
	const d = await open({ width: 1280, height: 720 });
	await sleep(500);
	const c = await d.F(() => {
		const C = window.__b333psCity, map = document.getElementById('b3-map'), g = map.getContext('2d'), px = g.getImageData(0, 0, map.width, map.height).data, tones = new Set(); let green = 0;
		for (let i = 0; i < px.length; i += 4) { tones.add((px[i] >> 4) + ',' + (px[i + 1] >> 4) + ',' + (px[i + 2] >> 4)); if (px[i] < 120 && px[i + 1] > 220 && px[i + 2] > 100 && px[i + 2] < 180) green++; }
		const gl = C.renderer.getContext();
		return { buildings: C.plan.buildings.length, edges: C.roads.edges.length, colliders: C.colliders, task: document.getElementById('b3-task').textContent, credit: document.getElementById('b3-credit').textContent, tones: tones.size, green, lost: gl.isContextLost(), f: C.frames(), title: document.title, s: C.state() };
	});
	A(c.buildings > 1200 && c.edges > 300 && c.colliders > c.buildings + 4 + (await d.F(() => window.__b333psCity.plan.walls.length)) && !c.lost && c.s.grounded === 4 && d.errors.length === 0, `Pawtucket loads: ${c.edges} stretches of road, ${c.buildings} buildings, every one solid, the car on its wheels; no errors`, J([c.buildings, c.edges, c.colliders, d.errors.slice(0, 3)]));
	A(/^Main Street · Uber Eats: pick up .* at /.test(c.task) && /OpenStreetMap contributors/.test(c.credit) && /Pawtucket/.test(c.title), 'the dashboard names the street (Main Street) and the order to pick up, and the page credits the map data to OpenStreetMap contributors', J([c.task, c.credit]));
	A(c.tones >= 4 && c.green > 20, 'the corner map shows the streets round you and the green stop', J([c.tones, c.green]));
	A(c.f.calls < 60 && c.f.triangles > 40000, `the whole city is drawn in ${c.f.calls} calls (${c.f.triangles} triangles)`, J(c.f));
	await d.shot('city_start');

	// ---------- the other cars
	const t0 = await d.F(() => window.__b333psCity.traffic.cars.map((q) => [q.id, q.x, q.z]));
	await sleep(2500);
	const t1 = await d.F(() => { const C = window.__b333psCity, drawn = C.scene.children.filter((m) => m.isInstancedMesh && m.count > 0 && m.count <= 40 && m.instanceMatrix.count === 40).map((m) => m.count); return { cars: C.traffic.cars.map((q) => [q.id, q.x, q.z, q.v]), drawn }; });
	const moved = t1.cars.filter((q) => { const was = t0.find((w) => w[0] === q[0]); return was && Math.hypot(q[1] - was[1], q[2] - was[2]) > 3; }).length;
	A(t0.length >= 20 && moved >= 10 && t1.drawn.length === 2 && t1.drawn.every((n) => n === t1.cars.length), `there is traffic: ${t1.cars.length} other cars on the streets, ${moved} of them on the move in the first seconds, each drawn`, J([t0.length, moved, t1.drawn]));

	// ---------- the keys: off down Main Street; the street's name changes as you go
	const s0 = await d.state();
	await d.page.keyboard.down('ArrowUp'); await d.going(12);
	const s1 = await d.state();
	A(s1.speed >= 12 && Math.hypot(s1.x - s0.x, s1.z - s0.z) > 4, 'keys: Up drives off down the street', J([s1.speed, s1.x - s0.x, s1.z - s0.z]));
	await d.shot('city_drive');
	await d.page.keyboard.up('ArrowUp');
	const names = new Set([await d.F(() => window.__b333psCity.street())]);
	// (a test's clock: put down on three other streets, the dashboard says each)
	for (const name of ['Broadway', 'East Avenue', 'Exchange Street']) {
		await d.F((name) => { const C = window.__b333psCity, e = C.roads.edges.find((q) => q.name === name && q.len > 30), p = e.pts[Math.floor(e.pts.length / 2)]; C.car.place(p[0], 0.9, p[1], 0); }, name);
		await waitFor(() => d.F((name) => document.getElementById('b3-task').textContent.startsWith(name + ' ·'), name), 6000);
		names.add(await d.F(() => document.getElementById('b3-task').textContent.split(' · ')[0]));
	}
	A(names.has('Broadway') && names.has('East Avenue') && names.has('Exchange Street'), 'put down on Broadway, East Avenue and Exchange Street, the dashboard names each', J([...names]));
	await d.page.keyboard.press('KeyC'); await waitFor(async () => Math.hypot((await d.state()).x - s0.x, (await d.state()).z - s0.z) < 3, 5000);
	A(Math.hypot((await d.state()).x - s0.x, (await d.state()).z - s0.z) < 3, 'C puts the car back on Main Street');
	// ---------- people on the pavements: drawn, and one leaps clear of the car and shouts
	const pd = await d.F(() => { const C = window.__b333psCity; return { n: C.peds.peds.length, drawn: C.scene.children.filter((m) => m.isInstancedMesh && m.count === C.peds.peds.length && m.instanceMatrix.count === 32).length }; });
	await d.F(() => { const C = window.__b333psCity, R = C.roads, p = C.peds.peds[0], E = R.edges[p.e]; const P = C.nearest(p.x, p.z, 30); let dx = P.dx, dz = P.dz; C.car.place(p.x - dx * 7, 0.9, p.z - dz * 7, Math.atan2(dx, dz)); C.car.body.setLinvel({ x: dx * 14, y: 0, z: dz * 14 }, true); });
	const leapt = await waitFor(() => d.F(() => window.__b333psCity.peds.stats.leaps >= 1), 8000);
	const shout = await d.F(() => document.getElementById('b3-pop').textContent);
	A(pd.n >= 20 && pd.drawn === 3 && leapt && shout.length > 3, `${pd.n} people walk the pavements; the car driven at one makes them leap clear and shout ("${shout.trim()}")`, J([pd, leapt, shout]));
	await d.F(() => { const C = window.__b333psCity, s = C.plan.start; C.car.place(s.x, 0.9, s.z, s.yaw); });

	// ---------- an order, carried on foot from the restaurant's door to the customer's
	const o0 = await d.F(() => { const C = window.__b333psCity, n = C.orders.now, b = C.plan.buildings[n.from.b]; return { from: n.from.name, signs: C.scene.children.filter((m) => m.isMesh && m.material.map && m.geometry.type === 'PlaneGeometry').length, restaurants: C.places.restaurants.length, door: n.from.door, yaw: b.yaw, to: n.to.door, toYaw: C.plan.buildings[n.to.b].yaw, home: C.places.home.street }; });
	A(o0.signs === o0.restaurants + 1 && o0.restaurants >= 12 && !!o0.home, `${o0.restaurants} restaurants each have their name on a sign over the door, and Beeps and Maggie's home (on ${o0.home}) has its own`, J([o0.signs, o0.restaurants]));
	// (a test's clock: the car is put at the kerb by the restaurant; then he gets out and walks to the door)
	const kerb = (door, yaw, back) => ({ x: door.x - Math.sin(yaw) * back, z: door.z - Math.cos(yaw) * back });
	await d.F((p, yaw) => { window.__b333psCity.car.place(p.x, 0.9, p.z, yaw + Math.PI / 2); }, kerb(o0.door, o0.yaw, 9.5), o0.yaw);
	await waitFor(async () => Math.abs((await d.state()).speed) < 0.5, 5000);
	await d.page.keyboard.press('KeyV');
	await waitFor(async () => (await d.state()).mode === 'foot', 4000);
	await d.F((door, yaw) => { window.__b333psCity.walker.put(door.x - Math.sin(yaw) * 3.5, door.z - Math.cos(yaw) * 3.5, yaw); }, o0.door, o0.yaw);   // facing the door, a few steps off
	const farWord = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Act'), 4000);
	await d.page.keyboard.down('ArrowUp');
	const atDoor = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Pick up'), 10000);
	await d.page.keyboard.up('ArrowUp');
	await d.shot('city_pickup');
	await d.page.keyboard.press('KeyZ');
	const picked = await waitFor(() => d.F(() => window.__b333psCity.orders.now.got === true), 4000);
	const p1 = await d.F(() => ({ pop: document.getElementById('b3-pop').textContent, task: document.getElementById('b3-task').textContent, bag: window.__b333psCity.beeps.parts.foreR.children.some((m) => m.visible && m.geometry.type === 'BoxGeometry' && m.material.color.getHexString() === '06c167') }));
	A(farWord && atDoor && picked && /Picked up at /.test(p1.pop) && p1.pop.includes(o0.from) && / · Take .* to the door on /.test(p1.task) && p1.bag, `out of the car and up to ${o0.from}'s door: the button says "Pick up"; Z takes the bag (it is in his hand), and the dashboard says whose door it goes to`, J([farWord, atDoor, picked, p1]));
	await d.F((door, yaw) => { const C = window.__b333psCity; C.walker.put(door.x - Math.sin(yaw) * 3.5, door.z - Math.cos(yaw) * 3.5, yaw); }, o0.to, o0.toYaw);
	await d.page.keyboard.down('ArrowUp');
	const atCust = await waitFor(() => d.F(() => document.querySelector('.b3-tb-drift').textContent === 'Hand over'), 10000);
	await d.page.keyboard.up('ArrowUp');
	await d.shot('city_handover');
	const tips0 = await d.F(() => window.__b333psCity.tips());
	await d.page.keyboard.press('KeyZ');
	const delivered = await waitFor(async () => (await d.state()).done === 1, 4000);
	const p2 = await d.F(() => ({ pop: document.getElementById('b3-pop').textContent, tips: window.__b333psCity.tips(), n: window.__b333psCity.orders.now.n, got: window.__b333psCity.orders.now.got, task: document.getElementById('b3-task').textContent }));
	await waitFor(() => d.F(() => !window.__b333psCity.beeps.parts.foreR.children.some((m) => m.visible && m.material.color && m.material.color.getHexString() === '06c167')), 3000);
	A(atCust && delivered && /Speedy|Normal|Slow/.test(p2.pop) && p2.tips > tips0 && p2.n === 2 && !p2.got && /1 delivered/.test(p2.task), `at the customer's door the button says "Hand over"; Z delivers it (${p2.pop.trim()}), it pays, and the next order comes up`, J([atCust, delivered, p2, tips0]));
	await d.page.keyboard.press('KeyC'); await waitFor(async () => (await d.state()).mode === 'drive', 4000);
	// the panel is the lot's, with the city's name on it
	await d.page.keyboard.press('Enter');
	const p = await d.F(() => ({ open: !document.getElementById('b3-panel').hidden, title: document.getElementById('b3-panel-title').textContent, boxes: document.querySelectorAll('#b3-tune input').length }));
	await d.page.keyboard.press('KeyX');
	A(p.open && p.title === 'Pawtucket' && p.boxes > 30 && (await d.F(() => document.getElementById('b3-panel').hidden)), 'Enter opens the panel of the car\'s numbers here too; X closes it');
	// a controller
	await d.page.keyboard.press('KeyC'); await sleep(200);
	await d.pad(7, true, 1); const padGo = await d.going(8); await d.pad(7, false);
	A(padGo && (await d.F(() => window.__b333psCity.source())) === 'pad' && d.errors.length === 0, 'a controller\'s right trigger drives it; no errors', J(d.errors.slice(0, 2)));
	const perf = await d.F(() => window.__b333psCity.frames());
	console.log(`      (drawing a frame took ${perf.drawMs.toFixed(1)} ms on this machine's software renderer; ${perf.slow} of ${perf.frames} frames over 12 ms)`);
	await d.ctx.close();

	// ---------- a phone, on its side and upright
	for (const [name, vp] of [['on its side', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['upright', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const m = await open(vp);
		const lay = await m.F(() => { const r = (sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: q.left, y: q.top, r: q.right, b: q.bottom, w: q.width, h: q.height }; }; return { map: r('#b3-map'), wheel: r('#b3-wheel'), gas: r('.b3-tb-gas'), drift: r('.b3-tb-drift'), task: r('#b3-task'), menu: r('#b3-menu-btn'), credit: r('#b3-credit'), vw: innerWidth, vh: innerHeight, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
		const apart = (a, b) => a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y, on = (q) => q.x >= 0 && q.y >= 0 && q.r <= lay.vw + 0.5 && q.b <= lay.vh + 0.5;
		A(lay.wide && [lay.map, lay.wheel, lay.gas, lay.drift, lay.menu].every(on) && apart(lay.map, lay.wheel) && apart(lay.map, lay.task) && apart(lay.map, lay.menu) && apart(lay.wheel, lay.drift) && lay.map.w >= 100, `phone ${name}: the map, the wheel and the pedals are all on the screen and clear of each other`, J(lay));
		const cdp = await m.page.createCDPSession(), gas = { x: lay.gas.x + lay.gas.w / 2, y: lay.gas.y + lay.gas.h / 2, id: 1 };
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [gas] });
		const went = await m.going(6);
		await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
		A(went && m.errors.length === 0, `phone ${name}: a thumb on Gas drives off; no errors`, J(m.errors.slice(0, 2)));
		await m.shot('city_phone_' + (vp.width > vp.height ? 'side' : 'upright'));
		await m.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
