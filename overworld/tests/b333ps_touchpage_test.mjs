// b333ps_touchpage_test.mjs — b333ps simulator on a phone, by touch (b333ps/city.html; shell.js and css/lot.css).
// Regression (owner, 2026-12-02, playing on an iPhone): "I keep selecting/highlighting the text inside the buttons...
// also there needs to be a way to reverse." A pedal held down made the phone highlight its word and offer Copy, which
// also let go of the pedal: so the brake, which is reverse when held with the car stopped, never got to reverse.
//   nothing selects   no pedal, button or dashboard text can be selected; a long press brings no menu and starts no
//                     selection; a touch on a pedal is not handed to the browser. The boxes of numbers still take typing
//   reverse           stopped, the brake pedal says "Reverse"; held, the car backs up; moving forwards it says "Brake"
//   room for the line  (the same day, from screenshots at a phone's size) with an order in hand the dashboard's line is long.
//                     Upright it was squeezed into half the screen's width, five lines deep, over the map, and Back to
//                     start sat on the money; on its side it ran under Back to start. Now nothing on the dashboard is
//                     on anything else, either way up
//   his car           (owner, the same day: "Beeps drives a silver Yaris with a black hood") the car a new save starts
//                     in is silver, with a black hood over its nose. It was teal
//                     (the next day: "Make the car look more like" it) and it has that car's shape: the hood slopes
//                     down to the nose, the windscreen leans back, the hatch leans in under a lip, the bumpers are
//                     silver, the tail lights are tall on the corners, and it has mirrors and silver hubcaps. It was
//                     the same box as every other car
//   the panel         its notes were one paragraph, 45 lines deep on a phone, with Drive under all of it. Now Drive is
//                     the first thing on it, the notes are short with a head each, and a controller's Down brings a
//                     button further down into view
//   on foot           (owner, 2026-12-03, on the iPhone: "Why does he still control like a car outside the car") out of
//                     the car there were still Gas and Back up pedals, a speedometer and a wheel that only turned him.
//                     Now the pedals and the speed are gone, the wheel is a round stick, and he walks the way it is pushed
//   node overworld/tests/b333ps_touchpage_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 9705;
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
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

try {
	const page = await browser.newPage();
	await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ } });
	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => !!window.__b333psCity && window.__b333psCity.frames().frames > 3), 90000), 'the page loads on a phone');
	await page.evaluate(() => window.__b333psCity.calm());
	const F = (fn, ...a) => page.evaluate(fn, ...a);
	// a finger on the gas shows the touch controls
	const gas = await page.$('.b3-tb-gas'), gb = await gas.boundingBox();
	await page.touchscreen.touchStart(gb.x + gb.width / 2, gb.y + gb.height / 2); await sleep(200); await page.touchscreen.touchEnd();
	A(await F(() => document.body.classList.contains('b3-touch-on')), 'a finger on Gas brings up the touch controls');

	// ---------- nothing selects
	const sel = await F(() => {
		const ids = ['.b3-tb-gas', '.b3-tb-brake', '.b3-tb-drift', '#b3-wheel', '#b3-phone-btn', '#b3-out-btn', '#b3-menu-btn', '#b3-back-btn', '#b3-task', '#b3-tips', '#b3-mph', '#b3-credit'];
		const out = {};
		for (const q of ids) { const el = document.querySelector(q), cs = getComputedStyle(el); out[q] = [cs.userSelect || cs.webkitUserSelect, cs.webkitTouchCallout || '(unsupported here)']; }
		// try to select a pedal's word, as a long press does
		const g = document.querySelector('.b3-tb-gas'), s = getSelection(); s.removeAllRanges(); const r = document.createRange(); r.selectNodeContents(g); s.addRange(r);
		const picked = s.toString(); s.removeAllRanges();
		return { out, picked };
	});
	A(Object.values(sel.out).every((v) => v[0] === 'none') && sel.picked === '', 'no pedal, button or dashboard text can be selected (a pedal\'s word, selected by force, comes back empty)', J(sel));
	const events = await F(() => {
		const fire = (el, type, init) => { const e = new Event(type, { bubbles: true, cancelable: true, ...init }); el.dispatchEvent(e); return e.defaultPrevented; };
		const g = document.querySelector('.b3-tb-brake'), box = document.querySelector('#b3-tune input') || (() => { const i = document.createElement('input'); document.body.append(i); return i; })();
		return { menu: fire(g, 'contextmenu'), menuHud: fire(document.getElementById('b3-task'), 'contextmenu'), start: fire(g, 'selectstart'), touch: fire(g, 'touchstart'), wheel: fire(document.getElementById('b3-wheel'), 'touchstart'), inMenu: fire(box, 'contextmenu'), inStart: fire(box, 'selectstart'), inSel: getComputedStyle(box).userSelect || getComputedStyle(box).webkitUserSelect };
	});
	A(events.menu && events.menuHud && events.start && events.touch && events.wheel, 'a long press on a pedal brings no menu and starts no selection, and the touch is not handed to the browser', J(events));
	A(!events.inMenu && !events.inStart && events.inSel !== 'none', 'a box of numbers still takes a selection and its menu: it is typed into', J(events));

	// ---------- reverse
	await F(() => { const C = window.__b333psCity; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); });
	await waitFor(() => F(() => document.querySelector('.b3-tb-brake').textContent === 'Reverse'), 10000);
	const stopped = await F(() => ({ word: document.querySelector('.b3-tb-brake').textContent, label: document.querySelector('.b3-tb-brake').getAttribute('aria-label'), speed: window.__b333psCity.state().speed }));
	A(stopped.word === 'Reverse' && stopped.label === 'Reverse' && Math.abs(stopped.speed) < 0.6, 'stopped, the brake pedal says "Reverse"', J(stopped));
	const br = await page.$('.b3-tb-brake'), bb = await br.boundingBox(), at0 = await F(() => { const C = window.__b333psCity, p = C.car.pose(), s = C.plan.start; return (p.x - s.x) * Math.sin(s.yaw) + (p.z - s.z) * Math.cos(s.yaw); });
	await page.touchscreen.touchStart(bb.x + bb.width / 2, bb.y + bb.height / 2);
	const backing = await waitFor(() => F(() => window.__b333psCity.state().speed < -3), 30000);
	const held = await F(() => ({ down: document.querySelector('.b3-tb-brake').classList.contains('b3-down'), word: document.querySelector('.b3-tb-brake').textContent, picked: getSelection().toString() }));
	await page.touchscreen.touchEnd();
	const at1 = await F(() => { const C = window.__b333psCity, p = C.car.pose(), s = C.plan.start; return (p.x - s.x) * Math.sin(s.yaw) + (p.z - s.z) * Math.cos(s.yaw); });
	A(backing && held.down && held.word === 'Reverse' && held.picked === '' && at1 < at0 - 1, 'a finger held on it: the car backs up (' + (at0 - at1).toFixed(1) + ' m), the pedal stays down, and nothing is selected', J([held, at0, at1]));
	await F(() => { const C = window.__b333psCity, s = C.plan.start; C.car.place(s.x, 0.9, s.z, s.yaw); C.car.body.setLinvel({ x: Math.sin(s.yaw) * 12, y: 0, z: Math.cos(s.yaw) * 12 }, true); });
	const fwd = await waitFor(() => F(() => window.__b333psCity.state().speed > 4 && document.querySelector('.b3-tb-brake').textContent === 'Brake'), 10000);
	A(fwd, 'going forwards it says "Brake" again');
	// ---------- room for the dashboard's line
	await F(() => { const C = window.__b333psCity, O = C.orders, p = C.car.pose(), you = { x: p.x, z: p.z }; C.car.place(C.plan.start.x, 0.9, C.plan.start.z, C.plan.start.yaw); for (let i = 0; i < 4000 && !O.offers.length; i++) O.tick(you); const n = O.accept(O.offers[0].id, you); n.got = true; n.tip = 2.5; });
	for (const [name, w, h] of [['upright', 390, 844], ['on its side', 844, 390], ['small and on its side', 667, 375]]) {
		await page.setViewport({ width: w, height: h, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
		await waitFor(() => F((w) => innerWidth === w && /tip .2.50/.test(document.getElementById('b3-task').textContent), w), 10000);
		const f0 = await F(() => window.__b333psCity.frames().frames); await waitFor(() => F((f) => window.__b333psCity.frames().frames > f + 2, f0), 10000);
		const lay = await F(() => {
			const r = (sel) => { const q = document.querySelector(sel).getBoundingClientRect(); return { x: Math.round(q.left), y: Math.round(q.top), r: Math.round(q.right), b: Math.round(q.bottom) }; };
			const pop = document.getElementById('b3-pop'); pop.textContent = 'Cancelled! You eat it  -$3.50'; pop.classList.add('b3-on');   // (what the game says in the middle of the screen: a long one)
			return { pop: r('#b3-pop'), task: r('#b3-task'), map: r('#b3-map'), tips: r('#b3-tips'), back: r('#b3-back-btn'), menu: r('#b3-menu-btn'), phone: r('#b3-phone-btn'), out: r('#b3-out-btn'), wheel: r('#b3-wheel'), gas: r('.b3-tb-gas'), drift: r('.b3-tb-drift'), w: innerWidth, h: innerHeight, lines: Math.round(document.getElementById('b3-task').getBoundingClientRect().height / parseFloat(getComputedStyle(document.getElementById('b3-task')).lineHeight)), text: document.getElementById('b3-task').textContent };
		});
		const apart = (a, b) => a.r <= b.x || b.r <= a.x || a.b <= b.y || b.b <= a.y, on = (q) => q.x >= 0 && q.y >= 0 && q.r <= lay.w && q.b <= lay.h;
		const things = ['pop', 'task', 'map', 'tips', 'back', 'menu', 'phone', 'out', 'wheel', 'gas', 'drift'], hits = [];
		for (let i = 0; i < things.length; i++) for (let k = i + 1; k < things.length; k++) if (!apart(lay[things[i]], lay[things[k]])) hits.push(things[i] + ' on ' + things[k]);
		A(hits.length === 0 && things.every((t) => on(lay[t])) && lay.lines <= 7, 'a phone ' + name + ', an order in hand: the line across the top (' + lay.lines + ' lines), what the game says, the map, the money, the buttons and the pedals are all on the screen, none on another', J([hits, lay]));
	}
	// ---------- his car
	const his = await F(() => {
		const C = window.__b333psCity, hex = (m) => '#' + m.material.color.getHexString(), lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) + (n >> 8 & 255) + (n & 255)) / 3; }, sat = (h) => { const n = parseInt(h.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255]; return Math.max(...c) - Math.min(...c); };
		const parts = C.carMesh.userData.parts || C.carMesh.children.map((m) => ({ c: hex(m), part: m.userData.part || '', z: m.position.z, y: m.position.y, w: m.geometry.parameters.width, d: m.geometry.parameters.depth }));   // (his own car is drawn as one mesh a colour, and says what its boxes are)
		const tub = parts[0], hood = parts.find((p) => p.part === 'hood'), top = Math.max(...parts.filter((p) => p.z > 0.6 && p.part !== 'hood' && p.w > 1).map((p) => p.y));
		return { ride: C.ride().id, look: C.ride().look, tub: tub.c, tubLum: lum(tub.c), tubSat: sat(tub.c), hood, hoodLum: hood ? lum(hood.c) : -1, top, half: C.car.tune.hz };
	});
	A(his.ride === 'hatch' && his.tubLum > 150 && his.tubSat < 25, 'the car a new save starts in is silver (' + his.tub + ')', J(his));
	A(his.hood && his.hoodLum < 40 && his.hood.w > 1.2 && his.hood.d > 0.6 && his.hood.z > 0.6 && his.hood.z < his.half && his.hood.y > his.top, 'with a black hood: over the nose, in front of the windscreen, on top of the bodywork', J(his));
	const shape = await F(async () => { const drawn = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
		const C = window.__b333psCity, hex = (m) => '#' + m.material.color.getHexString(), by = (n) => (C.carMesh.userData.parts || []).filter((p) => p.part === n);
		const start = C.ride().id; C.setRide({ id: 'sedan', look: { kind: 'car', colour: '#7a1f2b' }, tune: {} }); await drawn();
		const other = { parts: (C.carMesh.userData.parts || []).length, meshes: C.carMesh.children.length, caps: C.wheelMesh.filter((m) => m.children[0].visible).length };
		C.setRide({ id: start, look: { kind: 'car', colour: '#c6cbd1', hood: '#16181b', own: true }, tune: {} }); await drawn();
		return { hood: by('hood'), screen: by('windscreen'), hatch: by('hatch'), bumper: by('bumper'), mirror: by('mirror'), head: by('headlight'), tail: by('taillight'), lip: by('lip'), caps: C.wheelMesh.filter((m) => m.children[0].visible).length, tub: C.carMesh.userData.parts[0].c, meshes: C.carMesh.children.length, other };
	}).catch((e) => ({ err: String(e) }));
	await sleep(400);
	A(!shape.err && shape.hood.length === 1 && shape.hood[0].rx > 0.1 && shape.screen.length === 1 && shape.screen[0].rx > 0.5 && shape.hatch.length === 1 && shape.hatch[0].rx < -0.5 && shape.lip.length === 1, 'his car has a hatchback\'s shape: the hood slopes down to the nose, the windscreen leans back, the hatch leans in under the roof\'s lip', J(shape));
	A(!shape.err && shape.bumper.length === 2 && shape.bumper.every((b) => b.c === shape.tub) && shape.mirror.length === 2 && shape.head.length === 2 && shape.tail.length === 2 && shape.tail.every((t) => t.h > t.w && Math.abs(t.x) > 0.6) && shape.caps === 4 && shape.meshes <= 10, 'silver bumpers, two mirrors, headlights on the corners, tall tail lights and four silver hubcaps (drawn as ' + shape.meshes + ' meshes)', J(shape));
	A(!shape.err && shape.other.parts === 0 && shape.other.meshes > 5 && shape.other.caps === 0, 'another car is not drawn as his (no hubcaps, none of his parts)', J(shape.other));
	// ---------- on foot he is not a car
	await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
	await waitFor(() => F(() => innerWidth === 390), 10000);
	await F(() => { const C = window.__b333psCity; C.car.place(C.car.pose().x, 0.9, C.car.pose().z, C.car.heading()); });
	await waitFor(() => F(() => Math.abs(window.__b333psCity.car.speed) < 0.5), 8000);
	A(await F(() => window.__b333psCity.getOut()), 'Beeps gets out of the car');
	await sleep(900);
	const shown = (sel) => F((s) => { const el = document.querySelector(s), q = el.getBoundingClientRect(); return getComputedStyle(el).display !== 'none' && q.width > 0; }, sel);
	const footUi = { gas: await shown('.b3-tb-gas'), brake: await shown('.b3-tb-brake'), speed: await shown('#b3-speed'), meter: await shown('#b3-meter'), act: await shown('.b3-tb-drift') };
	A(!footUi.gas && !footUi.brake && !footUi.speed && !footUi.meter && footUi.act, 'on foot there are no pedals, no speedometer and no boost meter: only the stick and Act', J(footUi));
	const stick = await F(() => { const q = document.getElementById('b3-wheel').getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2, w: q.width, h: q.height, in: q.left >= 0 && q.bottom <= innerHeight }; });
	A(Math.abs(stick.w - stick.h) < 2 && stick.w > 110 && stick.in, 'the wheel is a round stick now (' + Math.round(stick.w) + ' by ' + Math.round(stick.h) + ')', J(stick));
	const seen = () => F(() => { const C = window.__b333psCity, f = C.state().foot, c = C.camera.position; return { x: f.x, z: f.z, cx: c.x, cz: c.z }; });
	const push = async (dx, dy) => {
		const a = await seen(), fl = Math.hypot(a.x - a.cx, a.z - a.cz), fx = (a.x - a.cx) / fl, fz = (a.z - a.cz) / fl;
		await page.touchscreen.touchStart(stick.x, stick.y); await page.touchscreen.touchMove(stick.x + dx, stick.y + dy);
		const t0 = await F(() => window.__b333psCity.orders.clock);
		await waitFor(() => F((t) => window.__b333psCity.orders.clock - t >= 50, t0), 20000);
		const b = await seen(); await page.touchscreen.touchEnd(); await sleep(300);
		const mx = b.x - a.x, mz = b.z - a.z;
		return { fwd: mx * fx + mz * fz, right: -mx * fz + mz * fx };
	};
	const wl = await push(-60, 0);
	A(wl.right < -1.5 && Math.abs(wl.fwd) < Math.abs(wl.right), 'the stick pushed left: he walks to the left of the screen (' + (-wl.right).toFixed(1) + ' m), not round on the spot', J(wl));
	const wd = await push(0, 60);
	A(wd.fwd < -1.5, 'the stick pulled down: he walks back towards the camera (' + (-wd.fwd).toFixed(1) + ' m)', J(wd));
	const wu = await push(0, -60);
	A(wu.fwd > 1.5, 'the stick pushed up: he walks away from it (' + wu.fwd.toFixed(1) + ' m)', J(wu));
	await F(() => { const C = window.__b333psCity, f = C.state().foot; C.car.place(f.x, 0.9, f.z + 2, C.car.heading()); });
	await waitFor(() => F(() => window.__b333psCity.getIn()), 8000); await sleep(500);
	const carUi = { gas: await shown('.b3-tb-gas'), brake: await shown('.b3-tb-brake'), speed: await shown('#b3-speed'), mode: await F(() => window.__b333psCity.state().mode), wheel: await F(() => { const q = document.getElementById('b3-wheel').getBoundingClientRect(); return q.width > q.height + 10; }) };
	A(carUi.mode === 'drive' && carUi.gas && carUi.brake && carUi.speed && carUi.wheel, 'back in the car, the pedals, the speed and the wheel are back', J(carUi));
	// ---------- the panel
	await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
	await waitFor(() => F(() => innerWidth === 390), 10000);
	await F(() => window.__b333psCity.openPanel());
	const pan = await F(() => {
		const r = (el) => { const q = el.getBoundingClientRect(); return { y: Math.round(q.top), b: Math.round(q.bottom), h: q.height }; };
		const notes = [...document.querySelectorAll('#b3-how p')], lh = notes.length ? parseFloat(getComputedStyle(notes[0]).lineHeight) : 20;
		return { drive: r(document.getElementById('b3-close')), together: r(document.getElementById('b3-coop-open')), h: innerHeight, notes: notes.length, heads: notes.filter((p) => p.firstElementChild && p.firstElementChild.tagName === 'B').length, deepest: Math.max(0, ...notes.map((p) => Math.round(r(p).h / lh))), wall: Math.max(0, ...[...document.querySelectorAll('#b3-panel .b3-note')].map((p) => Math.round(r(p).h / 20))), focus: document.querySelector('#b3-panel .b3-focus').id };
	});
	A(pan.drive.y >= 0 && pan.drive.b < pan.h / 2 && pan.together.b < pan.h / 2 && pan.focus === 'b3-close', 'the panel on a phone: Drive is at the top of it, in hand, with Play together under it', J(pan));
	A(pan.notes >= 8 && pan.heads === pan.notes && pan.deepest <= 12 && pan.wall <= 6, 'its notes are ' + pan.notes + ' short ones, each with a head (the longest ' + pan.deepest + ' lines); nothing on it is a wall of words', J(pan));
	await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await sleep(500);
	const low = await F(() => { const box = document.querySelector('#b3-panel .b3-panel').getBoundingClientRect(), f = document.querySelector('#b3-panel .b3-focus'), q = f.getBoundingClientRect(); return { id: f.id, in: q.top >= box.top - 1 && q.bottom <= Math.min(box.bottom, innerHeight) + 1, y: q.top, b: q.bottom }; });
	A(low.id !== 'b3-close' && low.in, 'Down moves to a button further down the panel, and the panel scrolls it into view (' + low.id + ')', J(low));
	await F(() => window.__b333psCity.closePanel());
	A(errors.length === 0, 'no page errors', J(errors.slice(0, 3)));
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close(); server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
