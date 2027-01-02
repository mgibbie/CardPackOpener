// flatlands_page_test.mjs — Flatlands' page (/flatlands/), stage 1, in a real browser.
//   - it boots with no errors on the site kit and draws the world (sky, ground, the hotbar) at a whole-number scale;
//     the page is not indexed yet
//   - keyboard only: an arrow runs, Z and Space jump, X with Down digs under the feet (the smart cursor finds the
//     tile), 1 .. 0 and Q / E turn the hotbar, Enter pauses and the keys work the menu
//   - mouse: the cursor is the mouse, the left button mines the tile under it, the wheel turns the hotbar, a click
//     on the hotbar picks a slot; a block is put down where the mouse points
//   - controller only (Nintendo layout: the RIGHT face button jumps): the d-pad runs, A jumps, B uses, the right
//     stick aims the cursor, the right trigger uses, R turns the hotbar, Start pauses
//   - touch only, phone landscape and upright: the thumb pad runs, Jump jumps, Use digs, a finger on the view mines
//     the tile under it, a tap on the hotbar picks a slot, the gear pauses; nothing is wider than the screen
//   - EXACT RESUME: play, reload, and the game opens paused on the very same state (hash for hash, the dug hole and
//     all); ?seed= starts a new world and keeps the old save one step back
//   - drawing is cached: a still view redraws no chunk and a mined tile only its own; a tick of the rules is cheap
//     (a whole frame's cost depends on the machine's graphics: tools/flatlands_perf.mjs measures it)
//   - stage 3: health is drawn; H, Select and the heart button drink a draught; a death is shown, then you wake
//   - creatures are drawn; with keys alone a sword finds the one beside you and kills it
//   - the hook: Up + C with keys alone, its own button on touch; Jump lets go
//   SHOTS=<dir> writes screenshots.   node overworld/tests/flatlands_page_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9691;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const BTN = { cancel: 0, confirm: 1, context: 2, secondary: 3, l: 4, r: 5, rt: 7, select: 8, start: 9, up: 12, down: 13, left: 14, right: 15 };

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });

async function open(url, vp, ctx) {
	ctx = ctx || await browser.createBrowserContext();
	const page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', e => errors.push(e.message));
	page.on('console', m => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	});
	await page.goto(`http://localhost:${PORT}${url}`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__flatlands && window.__flatlands.state(), { timeout: 20000 });
	const t = { ctx, page, errors };
	t.F = (fn, ...a) => page.evaluate(fn, ...a);
	t.st = () => page.evaluate(() => { const f = window.__flatlands, s = f.state(), E = f.E; return { x: s.p.x, y: s.p.y, vy: s.p.vy, mode: s.p.mode, t: s.t, sel: s.sel, paused: f.paused(), seed: s.seed, mined: s.stats.mined, placed: s.stats.placed, aim: { ...s.aim }, cursor: f.cursor(), source: f.source(), feet: { x: Math.floor((s.p.x + E.M.W / 2) / 4096), y: Math.floor((s.p.y + E.M.H - 1) / 4096) } }; });
	t.pad = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.axes = (x, y) => page.evaluate((x, y) => { window.__pad.axes[2] = x; window.__pad.axes[3] = y; window.__pad.timestamp++; }, x, y);
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.settled = () => page.waitForFunction(() => window.__flatlands.state().p.mode === 'ground' && window.__flatlands.state().t > 5, { timeout: 8000 }).catch(() => {});
	/** Where a tile's middle is on the page (CSS px). */
	t.tilePx = (tx, ty) => page.evaluate((tx, ty) => { const f = window.__flatlands, s = f.state(), r = document.getElementById('fl-canvas').getBoundingClientRect(); return [r.left + (tx * 16 + 8 - s.cam.x) * r.width / 640, r.top + (ty * 16 + 8 - s.cam.y) * r.width / 640]; }, tx, ty);
	/** Where a hotbar slot's middle is on the page (CSS px). */
	t.slotPx = (i) => page.evaluate((i) => { const r = document.getElementById('fl-canvas').getBoundingClientRect(); const b = document.body.classList, c = r.width / 640, z = Math.max(1, 34 / (24 * c)) * c, u = r.width / 360;
		if (b.contains('fl-up')) return [r.left + (6 + i * 35 + 16) * u, r.top + 360 * c + 24 * u];   // (a phone held upright: the line of slots is in the strip under the view)
		const k = b.contains('fl-side') ? z : c; return [r.left + (6 + i * 26 + 12) * k, r.top + 18 * k]; }, i);
	return t;
}
const centre = (page, sel) => page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2, b.width, b.height, b.y, b.bottom]; }, sel);
/** A tile to mine near the body: the first that is not air, two columns ahead, from the feet's row down. */
const near = (t) => t.F(() => { const f = window.__flatlands, s = f.state(), E = f.E, fx = Math.floor((s.p.x + E.M.W / 2) / 4096) + 2, fy = Math.floor((s.p.y + E.M.H - 1) / 4096); for (let y = fy; y <= fy + 3; y++) if (s.tiles.get(fx, y) & 255) return { x: fx, y }; return { x: fx, y: fy + 1 }; });
const kindAt = (t, tx, ty) => t.F((tx, ty) => window.__flatlands.state().tiles.get(tx, ty) & 255, tx, ty);

try {
	// ---------- 1. boot, the look
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 1280, height: 800 });
		await t.settled(); await t.frames(20);
		const look = await t.F(() => {
			const c = document.getElementById('fl-canvas'), ctx = c.getContext('2d'), d = ctx.getImageData(0, 0, c.width, c.height).data, seen = new Set();
			for (let i = 0; i < d.length; i += 4 * 37) seen.add((d[i] >> 3) + ',' + (d[i + 1] >> 3) + ',' + (d[i + 2] >> 3));
			const k = window.__flatlands.scale(), sky = ctx.getImageData(c.width - 40 * k, 60 * k, 1, 1).data, bar = ctx.getImageData(18 * k, 9 * k, 1, 1).data;
			const r = c.getBoundingClientRect(), cs = getComputedStyle(document.body), robots = document.querySelector('meta[name="robots"]');
			return { w: c.width, h: c.height, k, colours: seen.size, sky: [...sky], bar: [...bar], cssW: r.width, cssH: r.height, kit: document.body.classList.contains('bal-page'), bg: cs.backgroundImage, font: [...document.fonts].some((f) => /m6x11/.test(f.family)), touchShown: getComputedStyle(document.getElementById('fl-touch')).display, robots: robots && robots.content };
		});
		await t.shot('desktop');
		A(t.errors.length === 0 && look.kit && look.font && look.bg === 'none', 'boot: no errors, on the site kit (its font; the canvas is not on the felt)', J([t.errors.slice(0, 2), look.kit, look.font, look.bg]));
		A(look.k >= 2 && look.w === 640 * look.k && look.h === 360 * look.k && look.cssW <= 1280 && look.cssH <= 800 && Math.abs(look.cssW / look.cssH - 16 / 9) < 0.01, 'boot: the 640 x 360 view at a whole-number scale, fitted to the window', J(look));
		A(look.colours > 40 && look.sky[2] > 180 && look.sky[2] > look.sky[0] && look.bar[0] > 200 && look.bar[1] > 200, 'boot: the world is drawn: a blue morning sky, the ground, the hotbar with its first slot lit', J([look.colours, look.sky, look.bar]));
		A(look.touchShown === 'none' && !look.robots, 'boot: no touch controls with a mouse; the page is listed, so nothing tells a search engine to stay away');

		// ---------- 2. keyboard only
		const s0 = await t.st();
		await t.page.keyboard.down('ArrowRight'); await sleep(450); await t.page.keyboard.up('ArrowRight');
		const s1 = await t.st(); await t.settled(); await sleep(250);
		await t.page.keyboard.down('KeyZ'); await sleep(140); const air = await t.st(); await t.page.keyboard.up('KeyZ');
		await t.settled();
		await t.page.keyboard.down('Space'); await sleep(140); const air2 = await t.st(); await t.page.keyboard.up('Space');
		await t.settled();
		A(s0.seed === 7 && s1.x > s0.x && s1.t > s0.t && air.mode === 'air' && air2.mode === 'air', 'keyboard: an arrow runs, Z jumps, and so does Space', J([s0.x, s1.x, air.mode, air2.mode]));
		const d0 = await t.st();
		await t.page.keyboard.down('ArrowDown'); await t.page.keyboard.down('KeyX'); await sleep(1500); const dig = await t.st(); await t.page.keyboard.up('KeyX'); await t.page.keyboard.up('ArrowDown');
		await t.settled();
		const d1 = await t.st();
		await t.shot('desktop_dug');
		A(d1.mined > d0.mined && d1.y > d0.y && dig.cursor === 'smart' && dig.aim.ok === 1 && dig.aim.ty > dig.feet.y - 1, 'keyboard: Down + X digs under the feet with no mouse: the smart cursor finds the tile, and the body sinks into the hole', J([d0.mined, d1.mined, d0.y, d1.y, dig.cursor, dig.aim]));
		await t.page.keyboard.press('Digit3'); await t.frames(3); const k3 = (await t.st()).sel;
		await t.page.keyboard.press('KeyE'); await t.frames(3); const k4 = (await t.st()).sel;
		await t.page.keyboard.press('KeyQ'); await t.frames(3); await t.page.keyboard.press('KeyQ'); await t.frames(3); const k2 = (await t.st()).sel;
		await t.page.keyboard.press('Digit0'); await t.frames(3); const k10 = (await t.st()).sel;
		await t.page.keyboard.press('Digit1'); await t.frames(3);
		A(k3 === 2 && k4 === 3 && k2 === 1 && k10 === 9 && (await t.st()).sel === 0, 'keyboard: 1 .. 0 pick a hotbar slot, E the next, Q the one before', J([k3, k4, k2, k10]));
		await t.page.keyboard.press('Enter'); await t.frames(3);
		const p0 = await t.st(); await sleep(300); const p1 = await t.st();
		const menu = await t.F(() => ({ shown: !document.getElementById('fl-pause').hidden, focus: document.querySelector('.fl-focus') && document.querySelector('.fl-focus').id, title: document.getElementById('fl-pause-title').textContent }));
		await t.shot('desktop_paused');
		await t.page.keyboard.press('ArrowDown'); await t.frames(2);
		const f2 = await t.F(() => document.querySelector('.fl-focus').id);
		await t.page.keyboard.press('KeyZ'); await t.frames(2);
		const helpOpen = await t.F(() => !document.getElementById('fl-help').hidden);
		await t.page.keyboard.press('KeyX'); await t.frames(2);
		const helpShut = await t.F(() => document.getElementById('fl-help').hidden && !document.getElementById('fl-pause').hidden);
		await t.page.keyboard.press('Enter'); await t.frames(3);
		const p2 = await t.st(); await sleep(200); const p3 = await t.st();
		A(p0.paused && p1.t === p0.t && menu.shown && menu.focus === 'fl-resume' && menu.title === 'Paused' && f2 === 'fl-how' && helpOpen && helpShut && !p2.paused && p3.t > p2.t, 'keyboard: Enter pauses (nothing moves); the arrows and Z work the menu, X goes back, Enter resumes', J([p0.paused, p1.t - p0.t, menu, f2, helpOpen, helpShut, p2.paused]));

		// ---------- 3. mouse
		await t.frames(40);
		const m0 = await t.st(), target = await near(t);
		const before = await kindAt(t, target.x, target.y);
		const [mx, my] = await t.tilePx(target.x, target.y);
		await t.page.mouse.move(mx, my); await t.frames(3);
		const hover = await t.st();
		await t.page.mouse.down(); await sleep(900); await t.page.mouse.up(); await t.frames(3);
		const m1 = await t.st(), after = await kindAt(t, target.x, target.y);
		A(hover.cursor === 'mouse' && hover.aim.tx === target.x && hover.aim.ty === target.y && before !== 0 && after === 0 && m1.mined > m0.mined, 'mouse: the cursor is the mouse, and the left button mines the tile under it', J([hover.cursor, hover.aim, target, before, after]));
		await t.page.mouse.wheel({ deltaY: 100 }); await t.frames(3); const w1 = (await t.st()).sel;
		await t.page.mouse.wheel({ deltaY: -100 }); await t.frames(3); const w0 = (await t.st()).sel;
		const dirtSlot = await t.F(() => window.__flatlands.state().inv.findIndex((x) => x && x.k === 'dirt'));
		const [hx, hy] = await t.slotPx(dirtSlot);
		await t.page.mouse.click(hx, hy); await t.frames(3);
		const picked = await t.st();
		await t.page.mouse.move(mx, my); await t.frames(2); await t.page.mouse.down(); await sleep(250); await t.page.mouse.up(); await t.frames(3);
		const put = await t.st(), back = await kindAt(t, target.x, target.y);
		A(w1 === 1 && w0 === 0 && dirtSlot >= 0 && picked.sel === dirtSlot && picked.mined === m1.mined && back !== 0 && put.placed === m1.placed + 1, 'mouse: the wheel turns the hotbar, a click on a slot picks it (and mines nothing), and the dirt goes back where the mouse points', J([w1, w0, dirtSlot, picked.sel, back, put.placed]));
		await t.page.keyboard.press('Digit1'); await t.frames(2);
		A(t.errors.length === 0, 'keyboard and mouse: still no errors', t.errors.slice(0, 2).join(' | '));

		// ---------- 4. exact resume: play on the test's own clock, save, reload
		const saved = await t.F(() => { const f = window.__flatlands; f.pause(); f.tick(240, 'right jump'); f.tick(180, 'left'); f.tick(2000, 'right use', null); f.tick(301, 'left'); f.save(); return { hash: f.hash(), t: f.state().t, mined: f.state().stats.mined, raw: localStorage.getItem(f.KEY).length }; });
		await t.page.reload({ waitUntil: 'domcontentloaded' });
		await t.page.waitForFunction(() => window.__flatlands && window.__flatlands.state(), { timeout: 20000 });
		const after2 = await t.F(() => { const f = window.__flatlands; return { hash: f.hash(), t: f.state().t, paused: f.paused(), seed: f.state().seed, drift: f.resumed() && f.resumed().drift, title: document.getElementById('fl-pause-title').textContent, mined: f.state().stats.mined }; });
		await t.shot('desktop_resumed');
		A(after2.hash === saved.hash && after2.t === saved.t && after2.seed === 7 && after2.mined === saved.mined && saved.mined > 2, 'resume: after a reload the game is on exactly the same state (hash for hash, every hole dug)', J([saved, after2]));
		A(after2.paused && after2.drift === null && after2.title === 'Welcome back' && saved.raw < 200000, `resume: it opens paused, with no drift; the save is ${Math.round(saved.raw / 1024)} KB`, J(after2));
		const g = await open('/flatlands/?seed=9&calm=1', { width: 1280, height: 800 }, t.ctx);
		const fresh = await g.F(() => { const f = window.__flatlands; return { seed: f.state().seed, t: f.state().t, prev: !!localStorage.getItem(f.KEY_PREV), paused: f.paused() }; });
		A(fresh.seed === 9 && fresh.t < 600 && fresh.prev && !fresh.paused, '?seed= starts a new world, and the world before is kept one step back', J(fresh));
		await g.page.close(); await t.page.close();
	}

	// ---------- 5. controller only
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 1280, height: 800 });
		await t.settled();
		const s0 = await t.st();
		await t.pad(BTN.right, true); await sleep(450); await t.pad(BTN.right, false);
		const s1 = await t.st(); await t.settled(); await sleep(250);
		await t.pad(BTN.confirm, true); await sleep(140); const air = await t.st(); await t.pad(BTN.confirm, false);
		await t.settled();
		A(s1.x > s0.x && air.mode === 'air' && air.source === 'pad', 'controller: the d-pad runs and A (the right face button) jumps', J([s0.x, s1.x, air.mode, air.source]));
		const d0 = await t.st();
		await t.pad(BTN.down, true); await t.pad(BTN.cancel, true); await sleep(1300); await t.pad(BTN.cancel, false); await t.pad(BTN.down, false);
		await t.settled();
		const d1 = await t.st();
		A(d1.mined > d0.mined && d1.y > d0.y, 'controller: Down + B digs under the feet', J([d0.mined, d1.mined]));
		await t.axes(1, 0); await t.frames(4); const right = await t.st();
		await t.axes(0, 1); await t.frames(4); const down = await t.st();
		await t.pad(BTN.rt, true); await sleep(1300); await t.pad(BTN.rt, false); await t.axes(0, 0); await t.frames(4);
		const d2 = await t.st();
		A(right.cursor === 'stick' && right.aim.tx > right.feet.x && down.cursor === 'stick' && down.aim.ty > down.feet.y && down.aim.ok === 1 && d2.mined > d1.mined && d2.cursor === 'smart', 'controller: the right stick aims the cursor, the right trigger uses; let go, the smart cursor is back', J([right.cursor, right.aim, down.aim, d1.mined, d2.mined, d2.cursor]));
		await t.pad(BTN.r, true); await t.frames(4); await t.pad(BTN.r, false); await t.frames(3); const r1 = (await t.st()).sel;
		await t.pad(BTN.l, true); await t.frames(4); await t.pad(BTN.l, false); await t.frames(3); const r0 = (await t.st()).sel;
		await t.pad(BTN.start, true); await t.frames(4); await t.pad(BTN.start, false); await t.frames(3);
		const paused = (await t.st()).paused;
		await t.pad(BTN.confirm, true); await t.frames(4); await t.pad(BTN.confirm, false); await t.frames(3);
		A(r1 === 1 && r0 === 0 && paused && !(await t.st()).paused && t.errors.length === 0, 'controller: R and L turn the hotbar, Start pauses, A resumes; no errors', J([r1, r0, paused, t.errors.slice(0, 2)]));
		await t.page.close();
	}

	// ---------- 6. touch only: phone landscape and upright
	for (const [name, vp] of [['landscape', { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['portrait', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const t = await open('/flatlands/?seed=7&calm=1', vp);
		await t.settled(); await t.frames(10);
		const lay = await t.F(() => { const r = (id) => document.getElementById(id).getBoundingClientRect(), c = r('fl-canvas'), st = r('fl-stick'), b = r('fl-buttons'); return { shown: getComputedStyle(document.getElementById('fl-touch')).display, canvas: [c.left, c.top, c.right, c.bottom], stick: [st.left, st.top, st.right, st.bottom], buttons: [b.left, b.top, b.right, b.bottom], w: innerWidth, h: innerHeight, scroll: document.documentElement.scrollWidth, k: window.__flatlands.scale() }; });
		await t.shot('phone_' + name);
		A(lay.shown === 'block' && lay.scroll <= lay.w && lay.canvas[2] <= lay.w + 0.5 && lay.canvas[0] >= -0.5 && lay.stick[0] >= 0 && lay.buttons[2] <= lay.w && lay.buttons[3] <= lay.h && lay.k >= 1, `touch (${name}): the touch controls are shown and nothing is wider than the screen`, J(lay));
		if (name === 'portrait') A(lay.stick[1] >= lay.canvas[3] - 1 && lay.buttons[1] >= lay.canvas[3] - 1, 'touch (portrait): the controls sit under the view', J([lay.canvas, lay.stick, lay.buttons]));
		const s0 = await t.st();
		const [sx, sy, sw] = await centre(t.page, '#fl-stick');
		await t.page.touchscreen.touchStart(sx + sw * 0.32, sy); await sleep(450); await t.page.touchscreen.touchEnd(); await t.frames(3);
		const s1 = await t.st(); await t.settled(); await sleep(250);
		const [jx, jy] = await centre(t.page, '.fl-tb-jump');
		await t.page.touchscreen.touchStart(jx, jy); await sleep(140); const air = await t.st(); await t.page.touchscreen.touchEnd();
		await t.settled();
		A(s1.x > s0.x && air.mode === 'air' && air.source === 'touch', `touch (${name}): the thumb pad runs and Jump jumps`, J([s0.x, s1.x, air.mode, air.source]));
		// a finger on the view mines the tile under it
		await t.frames(40);   // (the view has stopped gliding)
		const m0 = await t.st(), target = await near(t), was = await kindAt(t, target.x, target.y);
		const [tx, ty] = await t.tilePx(target.x, target.y);
		await t.page.touchscreen.touchStart(tx, ty); await sleep(250); const held = await t.st(); await sleep(700); await t.page.touchscreen.touchEnd(); await t.frames(3);
		const m1 = await t.st(), now = await kindAt(t, target.x, target.y);
		A(held.cursor === 'touch' && held.aim.tx === target.x && held.aim.ty === target.y && was !== 0 && now === 0 && m1.mined === m0.mined + 1 && m1.cursor === 'smart', `touch (${name}): a finger on the view mines the tile under it`, J([held.cursor, held.aim, target, was, now]));
		// the Use button digs with the smart cursor; a tap on the hotbar picks a slot; the gear pauses
		const [ux, uy] = await centre(t.page, '.fl-tb-use');
		await t.page.touchscreen.touchStart(ux, uy); await sleep(450); await sleep(450); await t.page.touchscreen.touchEnd(); await t.frames(3);
		const m2 = await t.st();
		const [hx, hy] = await t.slotPx(2);
		await t.page.touchscreen.tap(hx, hy); await t.frames(4);
		const sel = await t.st();
		const [nx, ny] = await centre(t.page, '.fl-tb-next');
		await t.page.touchscreen.tap(nx, ny); await t.frames(4);
		const sel2 = (await t.st()).sel;
		const [gx, gy] = await centre(t.page, '#fl-menu-btn');
		await t.page.touchscreen.tap(gx, gy); await t.frames(4);
		const paused = (await t.st()).paused;
		const [rx, ry] = await centre(t.page, '#fl-resume');
		await t.page.touchscreen.tap(rx, ry); await t.frames(4);
		A(m2.mined > m1.mined && sel.sel === 2 && sel.mined === m2.mined && sel2 === 3 && paused && !(await t.st()).paused && t.errors.length === 0, `touch (${name}): Use digs, a tap on the hotbar picks a slot, ▶ the next, the gear pauses and Resume resumes; no errors`, J([m1.mined, m2.mined, sel.sel, sel2, paused, t.errors.slice(0, 2)]));
		await t.page.close();
	}

	// ---------- 7. drawing is cached: a still view redraws no chunk, a mined tile only its own; a tick is cheap
	// (How long a whole frame takes depends on the machine's graphics: tools/flatlands_perf.mjs measures that.)
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 844, height: 390, deviceScaleFactor: 3 });
		await t.settled(); await t.frames(30);
		const cost = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E; f.pause();
			for (let i = 0; i < 30; i++) { f.tick(1, ''); f.draw(); }
			const r0 = f.frames().redraws; for (let i = 0; i < 60; i++) { f.tick(1, ''); f.draw(); } const still = f.frames().redraws - r0;
			const ty = Math.floor((s.p.y + E.M.H) / 4096), x0 = Math.floor(s.p.x / 4096) + 2, mined0 = s.stats.mined;
			let y = ty; while ((s.tiles.get(x0, y) & 255) === 0) y++;
			const r1 = f.frames().redraws; for (let i = 0; i < 40 && s.stats.mined === mined0; i++) { f.tick(1, 'use', { tx: x0, ty: y }); f.draw(); } f.draw(); const dug = f.frames().redraws - r1;
			const ms = []; for (let i = 0; i < 300; i++) { const t0 = performance.now(); f.tick(1, i % 40 < 20 ? 'right' : 'right jump'); ms.push(performance.now() - t0); } ms.sort((p, q) => p - q);
			return { still, dug, mined: s.stats.mined - mined0, tick: ms[150], k: f.scale() };
		});
		A(cost.k === 3.25 && cost.still === 0 && cost.mined === 1 && cost.dug >= 1 && cost.dug <= 6 && cost.tick < 4, `drawing is cached: a still view redraws no chunk, a mined tile redraws ${cost.dug}; a tick of the rules takes ${cost.tick.toFixed(2)} ms`, J(cost));
		// ---------- 7b. liquid let go in view: it flows on the page, is drawn as it goes, and costs nothing once still
		const wet = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E, v0 = E.volume(s)[1];
			const tx = Math.floor(s.p.x / 4096) + 4, ty = Math.floor(s.p.y / 4096) - 3;
			for (let x = tx; x < tx + 3; x++) for (let y = ty; y < ty + 2; y++) if (!s.tiles.get(x, y)) E.setLiquid(s, x, y, 16 + 8);   // water, full
			const put = E.volume(s)[1] - v0, r0 = f.frames().redraws;
			let n = 0; while (s.flow.size && n < 3000) { f.tick(1, ''); f.draw(); n++; }
			const flowing = f.frames().redraws - r0, r1 = f.frames().redraws;
			for (let i = 0; i < 30; i++) { f.tick(1, ''); f.draw(); }
			return { put, kept: E.volume(s)[1] - v0, n, flowing, after: f.frames().redraws - r1, left: s.flow.size, up: s.liquid.get(tx, ty) };
		});
		A(wet.put >= 16 && wet.kept === wet.put && wet.left === 0 && wet.n > 4 && wet.up === 0 && wet.flowing >= 2 && wet.after === 0, `water let go in the air falls and comes to rest (${wet.n} ticks), drawn as it goes (${wet.flowing} chunk redraws), and a still pool redraws nothing`, J(wet));
		// ---------- 7c. a home built round you: the Wayfarer moves in, and is drawn
		const folk = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E, K = (k) => E.ITEMS[k].place;
			const px = Math.floor(s.p.x / 4096), fy = Math.floor((s.p.y + E.M.H - 1) / 4096), x0 = px - 5, x1 = px + 6, y0 = fy - 6;
			for (let y = y0; y <= fy + 1; y++) for (let x = x0; x <= x1; x++) { const edge = x === x0 || x === x1 || y === y0 || y === fy + 1; E.setTile(s, x, y, edge ? K('wood') : 0); if (!edge) { E.setWall(s, x, y, 9); E.setLiquid(s, x, y, 0); } }
			E.setTile(s, x0, fy, K('door')); E.setTile(s, x0, fy - 1, K('door')); E.setTile(s, px + 2, fy - 3, K('torch')); E.setTile(s, px + 3, fy, K('table')); E.setTile(s, px + 4, fy, K('chair'));
			const before = s.folk.length; f.tick(E.N.LOOK, ''); f.draw();
			const who = s.folk[0];
			return { before, n: s.folk.length, k: who && who.k, room: E.housing(s).who, inside: who && who.x > x0 * 4096 && who.x < x1 * 4096 };
		});
		A(folk.before === 0 && folk.n === 1 && folk.k === 'wayfarer' && folk.room === 'The Wayfarer' && folk.inside && t.errors.length === 0, 'a home built round you on the page: the Wayfarer moves in and is drawn, with no errors', J(folk) + t.errors.slice(0, 2).join(' | '));
		await t.page.close();
	}
	// ---------- 7d. the Bramble Hart, called on the page: it comes, thorns fly, and all of it is drawn
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 1280, height: 720 });
		await t.settled(); await t.frames(10);
		const boss = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E; f.pause();
			s.hp = s.hpMax = 9999;
			const m = E.callHart(s, E.spawnMob);
			if (!m) return { came: false };
			m.x = s.p.x + 5 * 4096; m.y = s.p.y - 12 * 256; m.st = 'volley'; m.cd = E.HART.REAR;
			f.tick(E.HART.REAR - 6, ''); f.draw();
			const mid = { thorns: s.thorns.length, st: m.st };
			f.tick(30, ''); f.draw();
			return { came: true, mid, hp: m.hp, here: !!E.hartOf(s), hurt: 9999 - s.hp };
		});
		A(boss.came && boss.mid.thorns === 5 && boss.here && t.errors.length === 0, 'the Bramble Hart called on the page: it comes, throws its thorns, and is drawn, with no errors', J(boss) + t.errors.slice(0, 2).join(' | '));
		// the Blight Heart beside you, a familiar out, the wings worn: all drawn
		const heart = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.mobs = []; s.thorns = [];
			const m = E.callBlight(s, E.spawnMob, Math.floor(s.p.x / 4096) + 6, Math.floor((s.p.y + E.M.H - 1) / 4096));
			m.cd = 3; E.callPet(s, 'moonmoth'); s.equip[3] = { k: 'wings_gilded', n: 1 };
			f.tick(8, ''); f.draw();
			return { bolts: s.thorns.length, pets: s.pets.length, boss: E.bossOf(s) && E.bossOf(s).k, label: f.label() };
		});
		A(heart.bolts >= 6 && heart.pets === 1 && heart.boss === 'blightheart' && /Blight Heart/.test(heart.label) && t.errors.length === 0, 'the Blight Heart on the page: its ring of bolts, a familiar and the wings are drawn, and the live label names it; no errors', J(heart) + t.errors.slice(0, 2).join(' | '));
		// the Ashen Wyrm, risen beside you: head and coils are drawn as it swims
		const wyrm = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.mobs = []; s.thorns = []; s.pets = [];
			const m = E.callWyrm(s, E.spawnMob, Math.floor(s.p.x / 4096) + 4, Math.floor(s.p.y / 4096) + 6);
			for (let i = 0; i < 120; i++) { f.tick(1, ''); if (i % 20 === 0) f.draw(); }
			f.draw();
			return { coils: s.mobs.filter((q) => q.k === 'wyrmbody').length, boss: E.bossOf(s) && E.bossOf(s).k, trail: m.trail.length, label: f.label() };
		});
		A(wyrm.coils === 9 && wyrm.boss === 'wyrm' && wyrm.trail > 100 && /Ashen Wyrm/.test(wyrm.label) && t.errors.length === 0, 'the Ashen Wyrm on the page: head and coils are drawn as it swims, and the live label names it; no errors', J(wyrm) + t.errors.slice(0, 2).join(' | '));
		// rain, a sandless wind, a line in the water: all drawn, and the clock's line names the weather
		const sky = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E, skip0 = s.skip, SP = E.DAY / E.WX.SPELLS, out = {};
			const label = () => { const h = E.hour(s); void h; return E.weatherAt(s, s.p.x, s.p.y).k; };
			for (const kind of ['rain', 'wind']) { s.skip = skip0; const s0 = E.spellOf(s); for (let i = 1; i < 400; i++) if (E.spellAt(s.seed, s0 + i).k === kind) { s.skip = skip0 + i * SP; break; } f.draw(); out[kind] = label(); }
			s.skip = skip0;
			const tx = Math.floor(s.p.x / 4096) + 2, ty = Math.floor(s.p.y / 4096);
			E.setTile(s, tx, ty, 0); E.setLiquid(s, tx, ty, 24); s.flow.clear();
			s.inv[0] = { k: 'fishing_rod', n: 1 }; s.inv[1] = { k: 'bait', n: 5 };
			f.tick(1, '', { tx, ty }); f.tick(1, 'use', { tx, ty }); f.tick(1, '', { tx, ty }); f.draw();
			out.fish = s.fish.st; s.fish.t = 1; f.tick(2, '', { tx, ty }); f.draw(); out.bite = s.fish.st;
			return out;
		});
		A(sky.rain === 'rain' && sky.wind === 'wind' && sky.fish === 1 && sky.bite === 2 && t.errors.length === 0, 'rain and wind on the page, a line cast and a bite: all drawn, with no errors', J(sky) + t.errors.slice(0, 2).join(' | '));
		// slain: the Turning's screen (the tale so far), then the world goes on
		const turn = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E, m = E.wyrmOf(s);
			document.getElementById('fl-pause').hidden = true;
			m.safe = 0; E.hitMob(s, m, 99999, 1); f.tick(2, '');
			const el = document.getElementById('fl-turn');
			return { turned: s.turned, shown: !el.hidden, title: document.getElementById('fl-turn-title').textContent, stats: document.getElementById('fl-turn-stats').textContent, paused: f.paused() };
		});
		await t.page.keyboard.press('KeyZ'); await t.frames(4);
		const on = await t.F(() => ({ shown: !document.getElementById('fl-turn').hidden, paused: window.__flatlands.paused(), toast: document.getElementById('fl-toast').textContent }));
		A(turn.turned === 1 && turn.shown && turn.title === 'The world has turned' && /minutes in this world/.test(turn.stats) && turn.paused && !on.shown && !on.paused && t.errors.length === 0, 'the Wyrm slain on the page: the Turning\'s screen tells the tale so far; Z plays on, the world unpaused; no errors', J([turn, on]) + t.errors.slice(0, 2).join(' | '));
		await t.page.close();
	}
	// ---------- 7e. the map: M shows what you have seen, a pixel a tile; the rest is dark
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 1280, height: 720 });
		await t.settled(); await t.frames(10);
		const walked = await t.F(() => { const f = window.__flatlands, s = f.state(); f.pause(); const n0 = s.seen.size; f.tick(600, 'right'); document.getElementById('fl-pause').hidden = true; return { n0, n1: s.seen.size, chunks: s.tiles.chunks.length }; });
		await t.F(() => window.__flatlands.resume()); await t.frames(3);
		await t.page.keyboard.press('KeyM'); await t.frames(4);
		const shown = await t.F(() => {
			const f = window.__flatlands, c = document.getElementById('fl-map-canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
			let lit = 0, red = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] > 40 || d[i + 1] > 40 || d[i + 2] > 40) lit++; if (d[i] > 230 && d[i + 1] < 100 && d[i + 2] < 100) red++; }
			return { open: !document.getElementById('fl-map').hidden, paused: f.paused(), lit, total: d.length / 4, red, note: document.getElementById('fl-map-note').textContent };
		});
		A(walked.n0 >= 4 && walked.n1 > walked.n0 && walked.n1 < walked.chunks / 20, 'the view marks what it shows as seen: ' + walked.n0 + ' chunks at the start, ' + walked.n1 + ' after a walk (of ' + walked.chunks + ')', J(walked));
		A(shown.open && shown.paused && shown.lit > 3000 && shown.lit < shown.total * 0.9 && shown.red >= 20 && /^You have seen \d+% of this world\./.test(shown.note), 'M opens the map: what was seen is drawn (' + shown.lit + ' pixels lit of ' + shown.total + '), the rest is dark, and you are the red mark', J(shown));
		await t.page.keyboard.press('KeyM'); await t.frames(3);
		const shut = await t.F(() => ({ open: !document.getElementById('fl-map').hidden, paused: window.__flatlands.paused() }));
		await t.page.keyboard.press('Enter'); await t.frames(3);
		await t.F(() => document.getElementById('fl-map-btn').click()); await t.frames(3);
		const viaMenu = await t.F(() => !document.getElementById('fl-map').hidden && document.getElementById('fl-pause').hidden);
		await t.page.keyboard.press('KeyX'); await t.frames(3);
		const back = await t.F(() => ({ open: !document.getElementById('fl-map').hidden, paused: window.__flatlands.paused() }));
		A(!shut.open && !shut.paused && viaMenu && !back.open && !back.paused && t.errors.length === 0, 'M closes it and the world goes on; the pause menu\'s Map opens it too, and X closes it; no errors', J([shut, viaMenu, back]) + t.errors.slice(0, 2).join(' | '));
		const kept = await t.F(() => { const f = window.__flatlands, E = f.E, s = f.state(), b = E.restore(JSON.parse(JSON.stringify(E.snapshot(s)))); return b.seen.size === s.seen.size; });
		A(kept, 'what you have seen is kept through a save');
		await t.page.close();
	}
	// ---------- 8. stage 3: health is drawn; H, Select and the heart button drink a draught; a death is shown, then you wake
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
		await t.settled();
		const hurt = (n) => t.F(async (n) => { const f = window.__flatlands, s = f.state(), IT = await import('/flatlands/js/items.js'); if (!s.inv.some((x) => x && x.k === 'draught')) IT.give(s.inv, 'draught', 5); s.safe = 0; s.sick = 0; f.E.hurt(s, n, 'was tested', 0, true); f.run().keyframe(); return s.hp; }, n);
		const bar = () => t.F(() => { const c = document.getElementById('fl-canvas'), k = window.__flatlands.scale() * Math.max(1, 34 / (24 * c.getBoundingClientRect().width / 640)), d = c.getContext('2d').getImageData(8 * k, 50 * k, 110 * k, 8 * k).data; let red = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] < 120) red++; return red / (d.length / 4); });
		await t.frames(4); const fullBar = await bar();
		const h0 = await hurt(60); await t.frames(50); const lowBar = await bar();
		A(h0 === 40 && fullBar > 0.9 && lowBar > 0.3 && lowBar < 0.5, 'health is drawn: a full bar, and 40 of 100 after a blow of 60', J([h0, fullBar, lowBar]));
		await t.page.keyboard.press('KeyH'); await t.frames(4); const k1 = await t.F(() => window.__flatlands.state().hp);
		await hurt(60); await t.pad(BTN.select, true); await t.frames(4); await t.pad(BTN.select, false); await t.frames(3); const k2 = await t.F(() => window.__flatlands.state().hp);
		const k2before = k2 - 50; await hurt(1);
		const [hx, hy] = await centre(t.page, '.fl-tb-heal');
		const before3 = await t.F(() => window.__flatlands.state().hp);
		await t.page.touchscreen.tap(hx, hy); await t.frames(5); const k3 = await t.F(() => window.__flatlands.state().hp);
		A(k1 >= 90 && k1 <= 92 && k2before >= 28 && k2 >= 80 && k3 > before3, 'H, Select on a controller and the heart button each drink a healing draught', J([k1, k2, before3, k3]));
		await hurt(999); await t.frames(20);
		const dead = await t.F(() => { const f = window.__flatlands, s = f.state(), c = document.getElementById('fl-canvas'), k = f.scale(), d = c.getContext('2d').getImageData(200 * k, 160 * k, 240 * k, 30 * k).data; let lit = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 230 && d[i + 1] > 110 && d[i + 1] < 170) lit++; return { dead: s.dead, why: s.why, lit }; });
		await t.shot('phone_dead');
		await sleep(3300);
		const woke = await t.st(), hp = await t.F(() => window.__flatlands.state().hp), home = await t.F(() => window.__flatlands.state().spawn.x);
		A(dead.dead > 0 && dead.why === 'was tested' && dead.lit > 40 && hp === 50 && woke.feet.x === home && t.errors.length === 0, 'a death is shown in words over the view; three seconds later you wake where the world began, on half health; no errors', J([dead, hp, woke.feet, home, t.errors.slice(0, 2)]));
		await t.page.close();
	}
	// ---------- 9. stage 3: creatures are drawn; with keys alone a sword finds the one beside you and kills it
	{
		const t = await open('/flatlands/?seed=7&calm=1', { width: 1280, height: 800 });
		await t.settled();
		const set = await t.F(async () => {
			const f = window.__flatlands, s = f.state(), E = f.E, IT = await import('/flatlands/js/items.js');
			IT.give(s.inv, 'sword_iron', 1); const at = s.inv.findIndex((x) => x && x.k === 'sword_iron');
			const fx = Math.floor((s.p.x + E.M.W / 2) / 4096), fy = Math.floor((s.p.y + E.M.H - 1) / 4096);
			const m = E.spawnMob(s, 'deepgrub', fx - 2, fy); E.spawnMob(s, 'snowmoth', fx + 6, fy - 5); E.spawnMob(s, 'gloamhound', fx + 9, fy - 1); E.spawnMob(s, 'mossback', fx + 12, fy - 1);
			for (const q of s.mobs) q.cd = 99999;   // (they stand for the picture)
			s.safe = 100000; f.run().keyframe();
			return { slot: at + 1, id: m.id, hp: m.hp };
		});
		await t.page.keyboard.press('Digit' + (set.slot % 10)); await t.frames(20);
		await t.shot('desktop_creatures');
		const seen = await t.F(() => { const c = document.getElementById('fl-canvas'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let grub = 0, hound = 0; for (let i = 0; i < d.length; i += 4) { if (d[i] === 185 && d[i + 1] === 165 && d[i + 2] === 138) grub++; if (d[i] === 74 && d[i + 1] === 68 && d[i + 2] === 112) hound++; } return { grub, hound }; });
		await t.F((id) => { const f = window.__flatlands, s = f.state(); s.mobs = s.mobs.filter((q) => q.id === id); f.run().keyframe(); }, set.id);   // (the others have been seen: only the grub is fought)
		await t.page.keyboard.down('KeyX'); await sleep(3200); await t.page.keyboard.up('KeyX'); await t.frames(4);
		const after = await t.F((id) => { const f = window.__flatlands, s = f.state(), m = s.mobs.find((q) => q.id === id); return { alive: !!m, hp: m ? m.hp : 0, slain: s.stats.slain, pile: s.drops.filter((d) => d.k === 'coin').length, face: s.p.face, cursor: f.cursor() }; }, set.id);
		A(seen.grub > 30 && seen.hound > 30 && !after.alive && after.slain === 1 && after.pile >= 1 && after.face === -1 && after.cursor === 'smart' && t.errors.length === 0, 'creatures are drawn; holding X with a sword turns to the deepgrub behind you and kills it (the smart cursor finds it); it leaves coins; no errors', J([seen, after, t.errors.slice(0, 2)]));
		await t.page.close();
	}
	// ---------- 10. stage 3: the hook with keys alone, and with its button on touch
	for (const [name, vp] of [['keys', { width: 1280, height: 800 }], ['touch', { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const t = await open('/flatlands/?seed=7&calm=1', vp);
		await t.settled();
		const set = await t.F(async () => {
			const f = window.__flatlands, s = f.state(), E = f.E, TL = await import('/flatlands/js/tiles.js');
			s.equip[8] = { k: 'hook_vine', n: 1 };
			const fx = Math.floor((s.p.x + E.M.W / 2) / 4096), fy = Math.floor((s.p.y + E.M.H - 1) / 4096);
			for (let x = fx - 8; x <= fx + 8; x++) E.setTile(s, x, fy - 8, TL.K.stone);   // a roof to bite, 7 tiles overhead
			f.run().keyframe();
			return { y: s.p.y, roof: fy - 8 };
		});
		if (name === 'keys') { await t.page.keyboard.down('ArrowUp'); await t.page.keyboard.press('KeyC'); await t.page.keyboard.up('ArrowUp'); }
		else { const [hx, hy] = await centre(t.page, '.fl-tb-hook'); await t.page.touchscreen.tap(hx, hy); }
		await sleep(900);
		const up = await t.F(() => { const s = window.__flatlands.state(); return { y: s.p.y, st: s.hook.st, ty: s.hook.ty, vy: s.p.vy }; });
		await t.shot('hook_' + name);
		if (name === 'keys') await t.page.keyboard.press('KeyZ'); else { const [jx, jy] = await centre(t.page, '.fl-tb-jump'); await t.page.touchscreen.tap(jx, jy); }
		await t.frames(6);
		const off = await t.F(() => window.__flatlands.state().hook.st);
		A(up.st === 2 && up.ty === set.roof && up.y < set.y - 4 * 4096 && off === 0 && t.errors.length === 0, name === 'keys' ? 'the hook with keys alone: Up + C throws it straight up, it bites the roof and reels you there; Z lets go; no errors' : 'the hook on touch: its button throws it up and ahead, it bites and reels you up; Jump lets go; no errors', J([set, up, off, t.errors.slice(0, 2)]));
		await t.page.close();
	}
} catch (e) {
	fail++; console.log('FAIL: the suite threw: ' + (e && e.stack || e));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
