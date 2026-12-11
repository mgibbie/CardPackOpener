// b333ps_lot_test.mjs — b333ps simulator, stage 0: the test lot's page (b333ps/lot.html), in a real browser.
//   it loads, draws, and the car sits on the lot
//   keyboard alone: gas, steer, drift, the launch, back on the lot
//   a controller alone: the stick steers as far as it is pushed, the triggers are the pedals, A drifts
//   touch alone (a phone, upright and on its side): the wheel and the pedals
//   the panel: Enter / Start / the button; the keys work it; a number changed there changes the car at once, is kept
//   on the device, and can be copied or thrown away
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_lot_test.mjs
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
const PORT = 9693;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const BTN = { cancel: 0, confirm: 1, context: 2, secondary: 3, lt: 6, rt: 7, start: 9 };

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });

async function open(vp, seed) {
	const ctx = await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument((seed) => {
		try { localStorage.setItem('micatro_sfx', '0'); if (seed) localStorage.setItem('b333ps_lot_tune_v1', seed); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
		window.__clip = ''; try { Object.defineProperty(navigator, 'clipboard', { value: { writeText: async (t) => { window.__clip = t; } }, configurable: true }); } catch (e) { /* ignore */ }
	}, seed || '');
	await page.goto(`http://localhost:${PORT}/b333ps/lot.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psLot && window.__b333psLot.frames().frames > 3, { timeout: 40000 });
	const t = { ctx, page, errors };
	t.F = (fn, ...a) => page.evaluate(fn, ...a);
	t.state = () => page.evaluate(() => window.__b333psLot.state());
	t.pad = (b, on, value) => page.evaluate((b, on, value) => { window.__pad.buttons[b] = { pressed: on, value: on ? (value == null ? 1 : value) : 0, touched: on }; window.__pad.timestamp++; }, b, on, value);
	t.stick = (x) => page.evaluate((x) => { window.__pad.axes[0] = x; window.__pad.timestamp++; }, x);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	/** Waits for the car to be going at least this fast (m/s; backwards if negative). */
	t.going = (v, ms = 20000) => waitFor(async () => { const s = await t.state(); return v < 0 ? s.speed <= v : s.speed >= v; }, ms);
	/** Holds a controller button until something is so, then lets it go. */
	t.padUntil = async (b, fn, ms = 8000) => { await t.pad(b, true); const ok = await waitFor(fn, ms); await t.pad(b, false); await sleep(120); return ok; };
	t.home = () => page.evaluate(() => { const L = window.__b333psLot; L.car.place(L.lot.start.x, 0.9, L.lot.start.z, 0); });
	return t;
}

try {
	// ---------- it loads and draws
	const d = await open({ width: 1280, height: 720 });
	await sleep(600);
	const s0 = await d.state();
	const drawn = await d.F(() => { const c = document.getElementById('b3-canvas'), g = c.getContext('webgl2') || c.getContext('webgl'); return { w: c.width, h: c.height, cw: c.clientWidth, sharp: window.__b333psLot.frames().sharp, soft: window.__b333psLot.frames().soft, lost: g ? g.isContextLost() : true, hud: document.getElementById('b3-mph').textContent, task: document.getElementById('b3-task').textContent, touch: document.body.classList.contains('b3-touch-on') }; });
	A(s0.grounded === 4 && Math.abs(s0.speed) < 0.3 && drawn.cw >= 1280 && Math.abs(drawn.w - Math.floor(1280 * drawn.sharp)) <= 1 && drawn.sharp >= 0.45 && drawn.sharp <= (drawn.soft ? 0.6 : 1) && !drawn.lost && drawn.hud === '0' && /Stop on the green mark/.test(drawn.task) && !drawn.touch && d.errors.length === 0, 'the lot loads: the car sits on it, the view is drawn, the dashboard reads 0 mph, and there are no errors', J([s0, drawn, d.errors.slice(0, 3)]));
	await d.shot('lot_start');

	// ---------- keyboard alone
	await d.page.keyboard.down('ArrowUp'); await d.going(9);
	const k1 = await d.state();
	await d.page.keyboard.down('ArrowRight'); await waitFor(async () => (await d.state()).heading < k1.heading - 0.3, 15000); await d.page.keyboard.up('ArrowRight');
	const k2 = await d.state();
	A(k1.speed > 8 && k1.z > s0.z + 3 && k2.x < k1.x - 0.4 && k2.heading < k1.heading - 0.2, 'keys: Up is the gas, Right steers right', J([k1.speed, k1.z - s0.z, k2.x - k1.x, k2.heading]));
	await d.going(16);
	await d.page.keyboard.down('ArrowLeft'); await d.page.keyboard.down('KeyZ');
	const drifted = await waitFor(async () => (await d.state()).drift, 8000);
	await waitFor(async () => (await d.state()).charge > 0.5, 15000); await d.shot('lot_drift');
	const charged = (await d.state()).charge;
	await d.page.keyboard.up('KeyZ'); await d.page.keyboard.up('ArrowLeft');
	const boosted = await waitFor(async () => (await d.state()).boost > 0, 8000);
	const said = await d.F(() => document.getElementById('b3-pop').textContent);
	A(drifted && charged > 0.3 && boosted && /Boost|Drift/.test(said), 'keys: Z held in a turn drifts and stores a boost; let go, it boosts and says so', J([drifted, charged, boosted, said]));
	await d.page.keyboard.up('ArrowUp');
	await d.page.keyboard.press('KeyC'); await waitFor(async () => Math.abs((await d.state()).z + 20) < 2, 5000);
	const homeS = await d.state();
	A(Math.abs(homeS.x) < 1 && Math.abs(homeS.z + 20) < 2 && Math.abs(homeS.speed) < 1, 'keys: C puts the car back where it started', J(homeS));
	await waitFor(async () => Math.abs((await d.state()).speed) < 0.3, 8000);
	await d.page.keyboard.down('ArrowDown'); await d.page.keyboard.down('ArrowUp'); await waitFor(async () => (await d.state()).rev > 0.6, 15000);
	const rev = await d.state();
	await d.page.keyboard.up('ArrowDown');
	const launched = await waitFor(async () => (await d.state()).boost > 0, 8000);
	await d.going(8); await d.page.keyboard.up('ArrowUp');
	A(rev.rev > 0.4 && Math.abs(rev.speed) < 0.5 && launched, 'keys: Down and Up together rev it on the spot; Down let go launches it', J([rev.rev, rev.speed, launched]));
	await d.page.keyboard.down('Space'); const spaceIn = await waitFor(() => d.F(() => window.__b333psLot.input().drift === true), 3000); await d.page.keyboard.up('Space');
	A(spaceIn === true, 'keys: Space is Drift too');

	// ---------- stuck, and the ways out
	await d.F(() => { const L = window.__b333psLot; L.car.place(-61, 0.9, -110, 0); });   // nose to a block's wall
	await sleep(300);
	await d.page.keyboard.down('ArrowUp');
	const rescued = await waitFor(() => d.F(() => window.__b333psLot.rescues() >= 1), 25000);
	await d.page.keyboard.up('ArrowUp');
	const after = await d.state(), told = await d.F(() => document.getElementById('b3-pop').textContent);
	A(rescued && /Stuck/.test(told) && after.grounded === 4, 'gas held against a wall, going nowhere: after a moment the car is put back where it was last driving freely, and says so', J([rescued, told, after]));
	await d.shot('lot_ramp');
	await d.page.click('#b3-back-btn'); await waitFor(async () => Math.abs((await d.state()).z + 20) < 2, 5000);
	const viaBtn = await d.state();
	A(Math.abs(viaBtn.x) < 1 && Math.abs(viaBtn.z + 20) < 2, 'the Back to start button puts the car back too (a phone has no C key)', J(viaBtn));
	await d.F(() => { const L = window.__b333psLot; L.car.place(0, 0.9, 100, Math.PI); });   // behind the first ramp's high end, facing it
	await sleep(200);
	await d.page.keyboard.down('ArrowUp'); await waitFor(async () => (await d.state()).z < 86, 15000); await sleep(400); await d.page.keyboard.up('ArrowUp');
	const atRamp = await d.state();
	await d.page.keyboard.down('ArrowDown'); const backed = await waitFor(async () => (await d.state()).z > atRamp.z + 6, 20000); await d.page.keyboard.up('ArrowDown');
	A(atRamp.y > 0.6 && backed, 'driven into the back of a ramp, the car is stopped by it (not jammed under it), and Down held backs it away', J([atRamp, backed]));
	await d.page.keyboard.press('KeyC'); await sleep(200);

	// ---------- the panel
	await d.page.keyboard.press('Enter');
	const p1 = await d.F(() => ({ open: !document.getElementById('b3-panel').hidden, paused: window.__b333psLot.paused(), boxes: document.querySelectorAll('#b3-tune input').length, keys: Object.keys(window.__b333psLot.TUNE).length, focus: (document.querySelector('.b3-focus') || {}).id }));
	const z0 = (await d.state()).z; await sleep(400); const z1 = (await d.state()).z;
	await d.page.keyboard.press('ArrowDown'); const f1 = await d.F(() => document.querySelector('.b3-focus').id);
	A(p1.open && p1.paused && p1.boxes === p1.keys && p1.boxes > 30 && p1.focus === 'b3-close' && f1 === 'b3-copy' && z1 === z0, 'Enter opens the panel: the car waits, every number has a box, and the arrows move between the buttons', J([p1, f1]));
	await d.F(() => { const b = document.querySelector('#b3-tune input[data-k="top"]'); b.value = '16'; b.dispatchEvent(new Event('change')); });
	await d.page.keyboard.press('KeyZ');   // (confirm, on Copy the numbers)
	await sleep(150);
	const copied = await d.F(() => ({ clip: window.__clip, note: document.getElementById('b3-panel-note').textContent, kept: localStorage.getItem('b333ps_lot_tune_v1'), changed: document.querySelectorAll('#b3-tune label.b3-changed').length }));
	A(copied.clip === '{"top":16}' && /Copied/.test(copied.note) && copied.kept === '{"top":16}' && copied.changed === 1, 'a number changed there is marked, kept on the device, and "Copy the numbers" copies just what was changed', J(copied));
	await d.page.keyboard.press('KeyX');   // (cancel closes it)
	await d.home();
	await d.page.keyboard.down('KeyW'); await d.going(13); await sleep(1500);
	const slowTop = await d.state(); await d.page.keyboard.up('KeyW');
	A(!(await d.F(() => window.__b333psLot.paused())) && slowTop.speed > 12 && slowTop.speed < 17, 'X closes it, and the car has the new top speed at once (W is the gas too)', J(slowTop.speed));
	await d.page.click('#b3-menu-btn'); await d.page.click('#b3-reset'); const ask = await d.F(() => document.getElementById('b3-reset').textContent); await d.page.click('#b3-reset');
	const back = await d.F(() => ({ mine: window.__b333psLot.mine(), top: window.__b333psLot.tune().top, kept: localStorage.getItem('b333ps_lot_tune_v1') }));
	A(/Press again/.test(ask) && J(back.mine) === '{}' && back.top === 38 && back.kept === '{}', 'the Tune button opens it too; "Back to my first numbers" asks twice, then throws the changes away', J([ask, back]));
	await d.page.click('#b3-close');
	A(d.errors.length === 0, 'no errors on the desktop page', d.errors.slice(0, 3).join(' | '));
	await d.ctx.close();

	// ---------- a controller alone; numbers kept from before are picked up
	const c = await open({ width: 1280, height: 720 }, '{"top":30,"nonsense":5,"grip":"x"}');
	A(J(await c.F(() => window.__b333psLot.mine())) === '{"top":30}', 'numbers kept on the device are picked up when the page opens (and only real ones)');
	await c.pad(BTN.rt, true, 1); await c.going(9);
	const g1 = await c.state();
	await c.stick(0.5); await sleep(150); const half = await c.F(() => window.__b333psLot.input().steer); await c.stick(1); await sleep(150); const full = await c.F(() => window.__b333psLot.input().steer);
	await waitFor(async () => (await c.state()).heading < g1.heading - 0.3, 15000); await c.stick(0);
	const g2 = await c.state();
	A(g1.speed > 8 && half > 0.4 && half < 0.6 && full === 1 && g2.heading < g1.heading - 0.15 && (await c.F(() => window.__b333psLot.source())) === 'pad', 'controller: the right trigger is the gas, and the stick steers as far as it is pushed (half is half)', J([g1.speed, half, full, g2.heading - g1.heading]));
	await c.going(16);
	await c.stick(-1); await c.pad(BTN.confirm, true);
	const padDrift = await waitFor(async () => (await c.state()).drift, 8000);
	await waitFor(async () => (await c.state()).charge > 0.5, 15000); await c.pad(BTN.confirm, false); await c.stick(0);
	const padBoost = await waitFor(async () => (await c.state()).boost > 0, 8000);
	await c.pad(BTN.rt, false);
	await c.pad(BTN.lt, true, 1);
	const stopped = await c.going(-1, 30000);
	await c.pad(BTN.lt, false);
	A(padDrift && padBoost && stopped, 'controller: A (the right face button) drifts and boosts; the left trigger brakes, then reverses');
	await c.padUntil(BTN.secondary, async () => Math.abs((await c.state()).z + 20) < 2);
	const padHome = await c.state();
	const padPanel = await c.padUntil(BTN.start, () => c.F(() => !document.getElementById('b3-panel').hidden));
	const padClosed = await c.padUntil(BTN.cancel, () => c.F(() => document.getElementById('b3-panel').hidden));
	A(Math.abs(padHome.z + 20) < 2 && padPanel && padClosed && c.errors.length === 0, 'controller: X (the top button) puts the car back, Start opens the panel and B closes it; no errors', J([padHome.z, padPanel, padClosed, c.errors.slice(0, 2)]));
	await c.ctx.close();

	// ---------- touch alone, on a phone: on its side and upright
	for (const [name, vp] of [['on its side', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['upright', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const m = await open(vp);
		const lay = await m.F(() => { const r = (id) => { const b = document.getElementById(id) || document.querySelector(id); const q = b.getBoundingClientRect(); return { x: q.left, y: q.top, w: q.width, h: q.height, r: q.right, b: q.bottom }; }; return { on: document.body.classList.contains('b3-touch-on'), wheel: r('b3-wheel'), gas: r('.b3-tb-gas'), brake: r('.b3-tb-brake'), drift: r('.b3-tb-drift'), menu: r('b3-menu-btn'), vw: innerWidth, vh: innerHeight }; });
		const inside = (q) => q.x >= 0 && q.y >= 0 && q.r <= lay.vw + 0.5 && q.b <= lay.vh + 0.5 && q.w >= 56 && q.h >= 44;
		A(lay.on && [lay.wheel, lay.gas, lay.brake, lay.drift].every(inside) && lay.wheel.r < lay.drift.x && lay.menu.w > 40, `phone ${name}: the wheel and the three pedals are on the screen, big enough for a thumb, and do not overlap`, J(lay));
		const cdp = await m.page.createCDPSession();
		const touchAt = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map((p, i) => ({ x: p.x, y: p.y, id: p.id == null ? i : p.id })) });
		const mid = (q) => ({ x: q.x + q.w / 2, y: q.y + q.h / 2 });
		const gas = { ...mid(lay.gas), id: 1 }, wheelMid = { ...mid(lay.wheel), id: 2 }, wheelRight = { x: lay.wheel.r - 12, y: wheelMid.y, id: 2 };
		await touchAt('touchStart', [gas]); await m.going(7);
		const t1 = await m.state();
		await touchAt('touchStart', [gas, wheelMid]); await touchAt('touchMove', [gas, wheelRight]); await sleep(150);
		const steer = await m.F(() => window.__b333psLot.input().steer); await waitFor(async () => (await m.state()).heading < t1.heading - 0.3, 15000);
		const t2 = await m.state();
		await touchAt('touchEnd', []); await sleep(150);
		const let0 = await m.F(() => window.__b333psLot.input());
		A(t1.speed > 6 && steer > 0.8 && t2.heading < t1.heading - 0.15 && let0.steer === 0 && let0.gas === 0 && (await m.F(() => window.__b333psLot.source())) === 'touch', `phone ${name}: a thumb on Gas goes; a second thumb dragging the wheel steers; lifting them lets go`, J([t1.speed, steer, t2.heading - t1.heading, let0]));
		const brake = { ...mid(lay.brake), id: 3 }, drift = { ...mid(lay.drift), id: 4 };
		await touchAt('touchStart', [brake]); await sleep(120); const b1 = await m.F(() => window.__b333psLot.input().brake); await touchAt('touchEnd', []);
		await touchAt('touchStart', [drift]); await sleep(120); const d1 = await m.F(() => window.__b333psLot.input().drift); await touchAt('touchEnd', []);
		await m.page.tap('#b3-menu-btn'); const open1 = await m.F(() => !document.getElementById('b3-panel').hidden);
		const fits = await m.F(() => { const p = document.querySelector('.b3-panel').getBoundingClientRect(); return p.left >= 0 && p.right <= innerWidth + 0.5 && document.documentElement.scrollWidth <= innerWidth + 1; });
		await m.page.tap('#b3-close');
		A(b1 === 1 && d1 === true && open1 && fits && (await m.F(() => document.getElementById('b3-panel').hidden)) && m.errors.length === 0, `phone ${name}: Brake and Drift work; Tune opens the panel, which fits the screen; Drive closes it; no errors`, J([b1, d1, open1, fits, m.errors.slice(0, 2)]));
		await m.shot('lot_phone_' + (vp.width > vp.height ? 'side' : 'upright'));
		await m.ctx.close();
	}
	// ---------- what the tyres leave, and the brake lamps (fx.js; owner, 2026-12-03: "continue to graphically improve")
	{
		const d = await open({ width: 1280, height: 720 });
		const fx0 = await d.F(() => ({ ...window.__b333psLot.fx.count(), lamps: window.__b333psLot.brakeLamps() }));
		await d.page.keyboard.down('ArrowUp'); await waitFor(async () => (await d.state()).speed > 14, 20000);
		const rolling = await d.F(() => window.__b333psLot.fx.count());
		await d.page.keyboard.down('ArrowRight'); await d.page.keyboard.down('Space');
		const drifting = await waitFor(() => d.F(() => { const L = window.__b333psLot; return L.state().drift && L.fx.count().marks > 6 && L.fx.count().puffs > 3; }), 8000);
		const mid = await d.F(() => { const L = window.__b333psLot, c = L.fx.count(), a = L.fx.marks.geometry.attributes.position; return { ...c, y: a.getY(0), smoke: L.fx.smoke.count, calls: L.frames().calls }; });
		await d.shot('lot_drift_smoke');
		await d.page.keyboard.up('Space'); await d.page.keyboard.up('ArrowRight');
		await waitFor(async () => (await d.state()).speed > 12 && !(await d.state()).drift, 20000);
		const lit0 = await d.F(() => window.__b333psLot.brakeLamps().on);
		await d.page.keyboard.up('ArrowUp'); await d.page.keyboard.down('KeyX');
		const lit = await waitFor(() => d.F(() => window.__b333psLot.brakeLamps().on && window.__b333psLot.state().speed > 1), 4000);
		await waitFor(async () => (await d.state()).speed < 0.3, 15000); await sleep(200);
		const stopped = await d.F(() => window.__b333psLot.brakeLamps().on);
		await d.page.keyboard.up('KeyX');
		const gone = await waitFor(() => d.F(() => window.__b333psLot.fx.count().puffs === 0), 6000), after = await d.F(() => window.__b333psLot.fx.count());
		A(fx0.marks === 0 && fx0.puffs === 0 && rolling.marks === 0 && rolling.puffs === 0, 'driving straight leaves nothing behind', J([fx0, rolling]));
		A(drifting && mid.marks > 6 && mid.smoke > 0 && mid.y > 0.05 && mid.y < 0.07, 'a drift lays black marks on the ground behind the back wheels and throws up smoke (' + mid.marks + ' marks, ' + mid.puffs + ' puffs in the air)', J(mid));
		A(gone && after.kept === Math.min(after.marks, 260) && after.kept > 6, 'the smoke clears in a moment; the marks stay on the road (the newest ' + 260 + ' of them)', J(after));
		A(fx0.lamps.fits && fx0.lamps.quads === 2 && !fx0.lamps.on && !lit0 && lit && !stopped, 'his car has two brake lamps: dark while he drives, lit while he brakes, dark again at a stop (where the pedal is reverse)', J([fx0.lamps, lit0, lit, stopped]));
		// the sound of it (engine.js): THERE IS NO ENGINE SOUND (owner, 2026-12-10). With the site's sounds on and the pedal down the
		// car gathers speed in silence: no note, no volume
		const quiet = await d.F(() => window.__b333psLot.engine());
		await d.F(() => { localStorage.setItem('micatro_sfx', '1'); });
		await d.page.keyboard.down('ArrowUp');
		const moving = await waitFor(() => d.F(() => Math.abs(window.__b333psLot.car.speed) > 6 && !window.__b333psLot.engine().muted), 8000), loud = await d.F(() => window.__b333psLot.engine()), heard = moving && loud.vol === 0 && loud.hz === 0;
		await d.page.keyboard.up('ArrowUp');
		await d.F(() => { localStorage.setItem('micatro_sfx', '0'); });
		const hushed = await waitFor(() => d.F(() => { const e = window.__b333psLot.engine(); return e.muted && e.vol === 0 && e.skid === 0; }), 4000);
		A(quiet.muted && quiet.vol === 0 && !quiet.live && heard && hushed, 'no engine sound: silent with the sounds of the site off, and with them on the car drives off under the pedal without a note (volume 0, pitch 0); off again, all is muted', J([quiet, loud]));
		A(d.errors.length === 0, 'and no errors', J(d.errors.slice(0, 3)));
		await d.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
