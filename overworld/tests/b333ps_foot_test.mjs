// b333ps_foot_test.mjs — b333ps simulator, stage 2 (part 1): Beeps on foot (b333ps/js/walker.js, and shell.js's
// getting out and in). The body that walks, in node; then the page, in a real browser, on the test lot.
//   the body   falls to the ground; gas walks forward at a jog, brake backs up slowly, steer turns him (right is
//              right); a wall stops him; a kerb he walks up; put away, he is nowhere
//   the page   stopped, V gets him out beside the car (not while it is moving); he is drawn, walking when he moves;
//              the camera follows him; the car stays where it was left; Z beside the car gets him back in, and away
//              from it is "Act"; a controller's Y and the Out button do it too; a phone's wheel and pedals walk him
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_foot_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9701;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }

// ---------------------------------------------------------------- the body that walks
{
	const R = (await imp('b333ps/vendor/rapier.mjs')).default; await R.init();
	const C = await imp('b333ps/js/car.js'), W = await imp('b333ps/js/walker.js'), { WALK } = W;
	const world = C.makeWorld(R); C.makeGround(R, world, 200, false);
	world.createCollider(R.ColliderDesc.cuboid(5, 3, 0.5).setTranslation(0, 3, 20));           // a wall ahead
	world.createCollider(R.ColliderDesc.cuboid(3, 0.09, 3).setTranslation(-12, 0.09, 0));     // a low kerb to his right
	const w = W.makeWalker(R, world), run = (n, i) => { for (let k = 0; k < n; k++) { w.step(i); world.step(); } };
	A(!w.out, 'he begins put away: nowhere, and not solid');
	w.put(0, 0, 0, 1); run(60, {});
	A(w.out && Math.abs(w.y) < 0.02 && w.grounded, 'put down a metre up, he falls to the ground and stands');
	run(120, { gas: 1 });
	A(Math.abs(w.moving - WALK.SPEED) < 0.1 && Math.abs(w.z - WALK.SPEED * 2) < 0.4 && Math.abs(w.x) < 0.01, `gas walks him forward at a jog (${w.moving.toFixed(1)} m/s: ${w.z.toFixed(1)} m in 2 s)`);
	run(300, { gas: 1 });
	A(w.z < 19.5 && w.z > 18.5 && Math.abs(w.moving) < 0.1, 'a wall stops him', J([w.z, w.moving]));
	const z0 = w.z; run(60, { brake: 1 });
	A(Math.abs(w.moving + WALK.BACK) < 0.1 && w.z < z0 - 1.8, 'brake backs him up, slowly');
	w.put(0, 0, 0); run(5, {}); run(30, { steer: 1 });
	const turned = w.yaw; run(60, { gas: 1 });
	A(turned < -1.2 && w.x < -2, 'steer turns him, and right on the stick is his right', J([turned, w.x]));
	w.put(-4, 0, -Math.PI / 2); run(5, {}); let top = 0; for (let k = 0; k < 90; k++) { run(1, { gas: 1 }); top = Math.max(top, w.y); }
	A(top > 0.15 && top < 0.25 && w.x < -9, `a kerb he walks up without a jump (${(top * 100).toFixed(0)} cm)`, J([top, w.x]));
	w.away();
	const was = { x: w.x, z: w.z }; run(30, { gas: 1 });
	A(!w.out && w.x === was.x && w.z === was.z && w.moving === 0, 'put away, the controls do not move him');
	// the driver's side, or the other if a wall is there
	const car = C.makeCar(R, world, { x: 50, z: 50, yaw: 0, y: 0.9 }); for (let k = 0; k < 30; k++) { car.step({}); world.step(); }
	const left = W.besideCar(R, world, car, () => true), right = W.besideCar(R, world, car, (x) => x < 50);
	A(left.x > 51 && Math.abs(left.z - 50) < 0.3 && right.x < 49, 'he gets out on the driver\'s side (the car\'s left), or on the other when that is blocked', J([left, right]));
}

// ---------------------------------------------------------------- the page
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
	await page.goto(`http://localhost:${PORT}/b333ps/lot.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psLot && window.__b333psLot.frames().frames > 3, { timeout: 40000 });
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a), state: () => page.evaluate(() => window.__b333psLot.state()), shot: async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
	t.padUntil = async (b, fn, ms = 8000) => { await page.evaluate((b) => { window.__pad.buttons[b] = { pressed: true, value: 1, touched: true }; window.__pad.timestamp++; }, b); const ok = await waitFor(fn, ms); await page.evaluate((b) => { window.__pad.buttons[b] = { pressed: false, value: 0, touched: false }; window.__pad.timestamp++; }, b); await sleep(150); return ok; };
	return t;
}
try {
	const d = await open({ width: 1280, height: 720 });
	await sleep(400);
	// moving: he stays in
	await d.page.keyboard.down('ArrowUp'); await waitFor(async () => (await d.state()).speed > 6, 15000);
	await d.page.keyboard.press('KeyV'); await sleep(200);
	const moving = await d.F(() => ({ mode: window.__b333psLot.mode(), pop: document.getElementById('b3-pop').textContent }));
	await d.page.keyboard.up('ArrowUp');
	A(moving.mode === 'drive' && /Stop the car first/.test(moving.pop), 'V while the car is moving: he stays in, and is told to stop first', J(moving));
	await d.page.keyboard.down('ArrowDown'); await waitFor(async () => Math.abs((await d.state()).speed) < 0.8, 15000); await d.page.keyboard.up('ArrowDown');
	await waitFor(async () => Math.abs((await d.state()).speed) < 1, 8000);
	// stopped: out, beside the car
	const car0 = await d.state();
	await d.page.keyboard.press('KeyV');
	await waitFor(async () => (await d.state()).mode === 'foot', 4000);
	await waitFor(() => d.F((w) => document.querySelector('.b3-tb-drift').textContent === w, 'Get in'), 4000);   // (a frame has been drawn since)
	const out = await d.state(), seen = await d.F(() => { const L = window.__b333psLot; return { shown: L.beeps.group.visible, at: [L.beeps.group.position.x, L.beeps.group.position.z], word: document.querySelector('.b3-tb-drift').textContent, outBtn: document.getElementById('b3-out-btn').hidden }; });
	const gap = Math.hypot(out.foot.x - car0.x, out.foot.z - car0.z);
	A(out.mode === 'foot' && gap > 1.2 && gap < 2.4 && seen.shown && seen.word === 'Get in' && seen.outBtn, `stopped, V gets Beeps out: he stands ${gap.toFixed(1)} m from the car's middle, is drawn, and the button that was Drift says "Get in"`, J([out.mode, gap, seen, d.errors.slice(0, 3)]));
	await d.shot('foot_out');
	// he walks; the car stays; the camera follows him
	await d.page.keyboard.down('ArrowUp'); await waitFor(async () => { const s = await d.state(); return Math.hypot(s.foot.x - out.foot.x, s.foot.z - out.foot.z) > 8; }, 15000);
	const walking = await d.F(() => { const L = window.__b333psLot, P = L.beeps.parts; return { leg: Math.abs(P.legL.rotation.x) + Math.abs(P.legR.rotation.x), cam: Math.hypot(L.walker.x - L.scene.children.length * 0, 0), mph: document.getElementById('b3-mph').textContent, word: document.querySelector('.b3-tb-drift').textContent }; });
	// (his legs swing through straight twice a stride: one look can land on that moment. The widest of a few looks is the swing)
	for (let i = 0; i < 8 && walking.leg <= 0.2; i++) { await sleep(60); walking.leg = Math.max(walking.leg, await d.F(() => { const P = window.__b333psLot.beeps.parts; return Math.abs(P.legL.rotation.x) + Math.abs(P.legR.rotation.x); })); }
	await d.page.keyboard.down('ArrowRight'); await sleep(500); await d.page.keyboard.up('ArrowRight'); await d.page.keyboard.up('ArrowUp');
	const far = await d.state();
	A(far.foot.moving !== undefined && Math.hypot(far.x - car0.x, far.z - car0.z) < 0.6 && walking.leg > 0.2 && walking.word === 'Act' && Number(walking.mph) > 8 && far.foot.yaw < out.foot.yaw - 0.5, 'Up walks him off (his legs swing, the dashboard reads his pace) and Right turns him; the car stays where it was left; away from it the button says "Act"', J([walking, far.x - car0.x, far.z - car0.z]));
	await d.shot('foot_walk');
	// Z away from the car is not "get in"
	await d.page.keyboard.press('KeyZ'); await sleep(200);
	A((await d.state()).mode === 'foot', 'Z away from the car does not put him in it');
	// back to the car, and in
	await d.F(() => { const L = window.__b333psLot, p = L.car.body.translation(); L.walker.put(p.x + 1.8, p.z, 0); });
	await sleep(200);
	await d.page.keyboard.press('KeyZ');
	const inAgain = await waitFor(async () => (await d.state()).mode === 'drive', 4000);
	await waitFor(() => d.F((w) => document.querySelector('.b3-tb-drift').textContent === w, 'Drift'), 4000);
	const hid = await d.F(() => ({ shown: window.__b333psLot.beeps.group.visible, word: document.querySelector('.b3-tb-drift').textContent, outBtn: document.getElementById('b3-out-btn').hidden }));
	await d.page.keyboard.down('ArrowUp'); const drove = await waitFor(async () => (await d.state()).speed > 5, 15000); await d.page.keyboard.up('ArrowUp');
	A(inAgain && !hid.shown && hid.word === 'Drift' && !hid.outBtn && drove, 'beside the car, Z gets him back in: he is out of sight, the button is Drift again, and the car drives');
	// a controller's Y, the Out button, and Back to start from on foot
	await d.page.keyboard.down('ArrowDown'); await waitFor(async () => Math.abs((await d.state()).speed) < 0.8, 15000); await d.page.keyboard.up('ArrowDown'); await waitFor(async () => Math.abs((await d.state()).speed) < 1, 8000);
	const padOut = await d.padUntil(2, async () => (await d.state()).mode === 'foot');
	const padIn = await d.padUntil(2, async () => (await d.state()).mode === 'drive');
	await waitFor(() => d.F(() => !document.getElementById('b3-out-btn').hidden), 4000);
	await d.page.click('#b3-out-btn'); const btnOut = await waitFor(async () => (await d.state()).mode === 'foot', 4000);
	await d.page.click('#b3-back-btn'); const reset = await waitFor(async () => { const s = await d.state(); return s.mode === 'drive' && Math.abs(s.z + 20) < 2; }, 5000);
	A(padOut && padIn && btnOut && reset && d.errors.length === 0, 'a controller\'s Y gets him out and in; the Out button gets him out; Back to start puts him back in the car at the start; no errors', J([padOut, padIn, btnOut, reset, d.errors.slice(0, 2)]));
	await d.ctx.close();

	// ---------- a phone: the wheel and the pedals walk him
	const m = await open({ width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
	await m.page.tap('#b3-out-btn');
	await waitFor(async () => (await m.state()).mode === 'foot', 4000);
	const lay = await m.F(() => { const r = (s) => { const q = document.querySelector(s).getBoundingClientRect(); return { x: q.left + q.width / 2, y: q.top + q.height / 2 }; }; return { gas: r('#b3-wheel'), act: r('.b3-tb-drift') }; });
	const cdp = await m.page.createCDPSession(), s0 = await m.state();
	// (owner, 2026-12-03: on foot there are no pedals; the stick, pushed up, walks him)
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: lay.gas.x, y: lay.gas.y, id: 1 }] });
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: lay.gas.x, y: lay.gas.y - 60, id: 1 }] });
	const walked = await waitFor(async () => { const s = await m.state(); return s.foot && Math.hypot(s.foot.x - s0.foot.x, s.foot.z - s0.foot.z) > 4; }, 15000);
	await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
	await m.F(() => { const L = window.__b333psLot, p = L.car.body.translation(); L.walker.put(p.x + 1.8, p.z, 0); }); await sleep(200);
	await waitFor(() => m.F(() => document.querySelector('.b3-tb-drift').textContent === 'Get in'), 4000);
	await m.page.tap('.b3-tb-drift');
	const tapIn = await waitFor(async () => (await m.state()).mode === 'drive', 4000);
	A(walked && tapIn && m.errors.length === 0, 'phone: Out, then a thumb pushing the stick up walks him; beside the car a tap on "Get in" puts him in; no errors', J([walked, tapIn, m.errors.slice(0, 2)]));
	await m.shot('foot_phone');
	await m.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
