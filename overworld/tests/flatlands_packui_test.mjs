// flatlands_packui_test.mjs — Flatlands stage 2: the pack's screen (/flatlands/, js/packui.js), in a real browser.
//   - keyboard only: V opens it; the arrows walk the slots, the buttons and the recipes; Z picks a slot and Z on
//     another moves the stack; Z on a recipe makes it; C makes all; X lets go, then closes. While it is open the
//     world goes on and the body stands still.
//   - mouse: a click picks, a click moves; a right click sends armour straight on; Sort; ½ takes half; Bin asks twice
//   - controller only: Y opens, the d-pad walks, A presses, B closes
//   - touch only: the bag button opens it; taps pick and move; a tap on a recipe makes it; Close
//   - a chest: Use on it in the world opens the pack with the chest beside it; a quick move puts a stack in; closing
//     the screen shuts the chest
//   - what was done there is in the tape: after a reload the game is on exactly the same state
//   - the screen fits a phone, landscape and upright
//   SHOTS=<dir> writes screenshots.   node overworld/tests/flatlands_packui_test.mjs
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
const PORT = 9695;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const BTN = { cancel: 0, confirm: 1, context: 2, secondary: 3, start: 9, up: 12, down: 13, left: 14, right: 15 };

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'] });

/** Opens the page on seed 7 with these things in the pack (a test's hand, put in before the tape starts). */
async function open(vp, kit, ctx) {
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
	await page.goto(`http://localhost:${PORT}/flatlands/?seed=7&calm=1`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__flatlands && window.__flatlands.state() && window.__flatlands.state().p.mode === 'ground', { timeout: 20000 });
	await page.evaluate(async (kit) => { const f = window.__flatlands, IT = await import('/flatlands/js/items.js'); for (const [k, n] of kit) IT.give(f.state().inv, k, n); f.run().keyframe(); f.save(); }, kit || []);
	const t = { ctx, page, errors };
	t.F = (fn, ...a) => page.evaluate(fn, ...a);
	t.st = () => page.evaluate(() => { const f = window.__flatlands, s = f.state(), n = (k) => s.inv.reduce((a, x) => a + (x && x.k === k ? x.n : 0), 0); const fo = document.querySelector('#fl-pack .fl-focus'); return { open: f.pack.isOpen(), shown: !document.getElementById('fl-pack').hidden, t: s.t, x: s.p.x, torch: n('torch'), wood: n('wood'), platform: n('platform'), dirt: n('dirt'), inv: s.inv.map((x) => (x ? x.k + ':' + x.n : '')), equip: s.equip.map((x) => (x ? x.k : '')), chest: s.open, sel: f.pack.selected(), focus: fo ? (fo.dataset.id != null ? 's' + fo.dataset.id : fo.dataset.r != null ? 'r' + fo.dataset.r : fo.id) : '', title: [...document.querySelectorAll('#fl-pack .fl-pack-title')].map((e) => e.textContent), info: (document.querySelector('#fl-pack .fl-info') || {}).textContent, paused: f.paused(), pending: f.pending() }; });
	t.pad = (b, on) => page.evaluate((b, on) => { window.__pad.buttons[b] = { pressed: on, value: on ? 1 : 0, touched: on }; window.__pad.timestamp++; }, b, on);
	t.frames = (n = 3) => page.evaluate((n) => new Promise((r) => { let k = 0; const f = () => (++k >= n ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); }), n);
	t.key = async (code, n = 1) => { for (let i = 0; i < n; i++) { await page.keyboard.press(code); await t.frames(2); } };
	t.press = async (b) => { await t.pad(b, true); await t.frames(4); await t.pad(b, false); await t.frames(3); };
	t.shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	t.at = (sel) => page.evaluate((s) => { const b = document.querySelector(s).getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
	return t;
}
const slot = (id) => `#fl-pack .fl-slot[data-id="${id}"]`, rec = (out) => `#fl-pack .fl-rec[data-r="${out}"]`;

try {
	// ---------- 1. keyboard only
	{
		const t = await open({ width: 1280, height: 800 }, [['wood', 20], ['dirt', 30]]);
		const R = await t.F(async () => { const C = await import('/flatlands/js/craft.js'); return { torch: C.RECIPES.findIndex((r) => r.out === 'torch'), platform: C.RECIPES.findIndex((r) => r.out === 'platform') }; });
		const s0 = await t.st();
		await t.key('KeyV');
		const o = await t.st();
		await t.shot('pack_desktop');
		A(!s0.open && o.open && o.shown && o.focus === 's0' && J(o.title) === J(['Pack', 'Make']) && /Worn pick/.test(o.info) && !o.paused, 'keyboard: V opens the pack: the first slot is in focus and says what it holds', J([o.open, o.focus, o.title, o.info]));
		await t.page.keyboard.down('ArrowRight'); await sleep(250); await t.page.keyboard.up('ArrowRight'); await t.frames(3);
		const still = await t.st();
		A(still.t > o.t && still.x === o.x && still.open, 'while it is open the world goes on and the body stands still (the arrows walk the slots)', J([o.t, still.t, o.x, still.x]));
		// Z on the dirt, Z on an empty slot further down: the stack moves
		const dirtAt = o.inv.findIndex((x) => x.startsWith('dirt')), sFrom = await t.st();
		const walkTo = async (want) => { for (let i = 0; i < 40; i++) { const f = (await t.st()).focus; if (f === want) return true; const cur = f.startsWith('s') ? Number(f.slice(1)) : 0, tg = Number(want.slice(1)); const dx = (tg % 10) - (cur % 10), dy = Math.floor(tg / 10) - Math.floor(cur / 10); await t.key(dy > 0 ? 'ArrowDown' : dy < 0 ? 'ArrowUp' : dx > 0 ? 'ArrowRight' : 'ArrowLeft'); } return false; };
		const reached = await walkTo('s' + dirtAt);
		await t.key('KeyZ'); const picked = await t.st();
		const reached2 = await walkTo('s35'); await t.key('KeyZ'); await t.frames(4);
		const moved = await t.st();
		A(reached && reached2 && picked.sel === dirtAt && moved.sel === -1 && moved.inv[35] === 'dirt:30' && moved.inv[dirtAt] === '' && sFrom.inv[35] === '', 'the arrows walk the slots; Z picks the dirt, Z on another slot moves it there', J([reached, picked.sel, moved.inv[35]]));
		// to the recipes: right from the pack's edge
		let onRec = false; for (let i = 0; i < 14 && !onRec; i++) { await t.key('ArrowRight'); onRec = (await t.st()).focus.startsWith('r'); }
		let guard = 0; while ((await t.st()).focus !== 'r' + R.torch && guard++ < 12) await t.key('ArrowUp');
		const onTorch = await t.st();
		await t.key('KeyZ'); await t.frames(4); const made = await t.st();
		await t.key('ArrowDown'); const onPlat = (await t.st()).focus; await t.key('KeyC'); await t.frames(4); const all = await t.st();
		A(onRec && onTorch.focus === 'r' + R.torch && /needs 1 wood/.test(onTorch.info) && made.torch === s0.torch + 4 && made.wood === 19 && onPlat === 'r' + R.platform && all.wood === 0 && all.platform === s0.platform + 38, 'right of the pack are the recipes: Z makes one (4 torches from 1 wood), C makes all that can be made', J([onTorch.focus, onTorch.info, made.torch, all.wood, all.platform]));
		for (let i = 0; i < 6 && !(await t.st()).focus.startsWith('s'); i++) await t.key('ArrowLeft');
		await walkTo('s0'); await t.key('KeyZ'); const held = (await t.st()).sel; await t.key('KeyX'); const let1 = await t.st(); await t.key('KeyX'); await t.frames(3);
		const shut = await t.st();
		A(held >= 0 && let1.sel === -1 && let1.open && !shut.open && !shut.shown, 'X lets go of a picked slot, then closes the pack', J([held, let1.sel, let1.open, shut.open]));
		await t.page.keyboard.down('ArrowRight'); await sleep(300); await t.page.keyboard.up('ArrowRight');
		A((await t.st()).x > shut.x && t.errors.length === 0, 'closed, the arrows move the body again; no errors', t.errors.slice(0, 2).join(' | '));

		// ---------- 2. the tape: a reload lands on the same state
		const saved = await t.F(() => { const f = window.__flatlands; f.pause(); f.tick(30, ''); f.save(); return { hash: f.hash(), t: f.state().t }; });
		await t.page.reload({ waitUntil: 'domcontentloaded' });
		await t.page.waitForFunction(() => window.__flatlands && window.__flatlands.state(), { timeout: 20000 });
		const after = await t.F(() => { const f = window.__flatlands, s = f.state(); return { hash: f.hash(), t: s.t, drift: f.resumed() && f.resumed().drift, slot35: s.inv[35] && s.inv[35].k, platform: s.inv.reduce((a, x) => a + (x && x.k === 'platform' ? x.n : 0), 0) }; });
		A(after.hash === saved.hash && after.t === saved.t && after.drift === null && after.slot35 === 'dirt' && after.platform === 58, 'what was done in the pack is in the tape: after a reload the game is on exactly the same state', J([saved, after]));
		await t.page.close();
	}

	// ---------- 3. mouse
	{
		const t = await open({ width: 1280, height: 800 }, [['copper_helm', 1], ['stone', 40], ['wood', 3], ['cloud_jar', 1], ['swift_boots', 1], ['hook_vine', 1]]);
		await t.key('KeyV');
		const o = await t.st(), helm = o.inv.findIndex((x) => x.startsWith('copper_helm')), stone = o.inv.findIndex((x) => x.startsWith('stone'));
		await t.page.mouse.click(...await t.at(slot(helm)), { button: 'right' }); await t.frames(5);
		const worn = await t.st();
		await t.page.mouse.click(...await t.at(slot(60))); await t.page.mouse.click(...await t.at(slot(40))); await t.frames(5);
		const off = await t.st();
		A(worn.equip[0] === 'copper_helm' && worn.inv[helm] === '' && off.equip[0] === '' && off.inv[40] === 'copper_helm:1', 'mouse: a right click sends armour straight on; a click on it and a click on a slot takes it off again', J([worn.equip, off.inv[40]]));
		// accessories and the hook go straight on too, each to its own kind of slot
		for (const k of ['cloud_jar', 'swift_boots', 'hook_vine']) { const at = (await t.st()).inv.findIndex((x) => x.startsWith(k)); await t.page.mouse.click(...await t.at(slot(at)), { button: 'right' }); await t.frames(5); }
		const geared = await t.st(), says = await t.F(() => { const b = document.querySelector('#fl-pack .fl-slot[data-id="63"]'); b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return document.querySelector('#fl-pack .fl-info').textContent; });
		A(geared.equip[3] === 'cloud_jar' && geared.equip[4] === 'swift_boots' && geared.equip[8] === 'hook_vine' && /second jump/.test(says), 'mouse: a right click puts accessories in the accessory slots and the hook in its own; the line under the pack says what one does', J([geared.equip, says]));
		await t.page.mouse.click(...await t.at('#fl-half')); await t.page.mouse.click(...await t.at(slot(stone))); await t.page.mouse.click(...await t.at(slot(50))); await t.frames(5);
		const halved = await t.st();
		await t.page.mouse.click(...await t.at('#fl-sort')); await t.frames(5);
		const sorted = await t.st();
		A(halved.inv[50] === 'stone:20' && halved.inv[stone] === 'stone:20' && sorted.inv.slice(10).filter((x) => x).length === 2 && sorted.inv[stone] === 'stone:20' && sorted.inv.slice(10).some((x) => x === 'stone:20'), 'mouse: ½ then a move takes half the stack; Sort tidies the pack and leaves the hotbar', J([halved.inv[50], sorted.inv.slice(10).filter((x) => x)]));
		const woodAt = sorted.inv.findIndex((x) => x.startsWith('wood'));
		await t.page.mouse.click(...await t.at(slot(woodAt))); await t.page.mouse.click(...await t.at('#fl-bin')); await t.frames(3);
		const armed = await t.F(() => document.getElementById('fl-bin').textContent), kept = (await t.st()).wood;
		await t.page.mouse.click(...await t.at('#fl-bin')); await t.frames(5);
		A(armed === 'Sure?' && kept === 3 && (await t.st()).wood === 0, 'mouse: Bin asks twice before a stack is thrown away', J([armed, kept]));
		await t.page.mouse.click(...await t.at('#fl-home')); await t.frames(3);
		const home = await t.F(() => document.querySelector('#fl-pack .fl-info').textContent);
		A(/^Not a home yet. It is not closed in/.test(home) && /The Wayfarer is looking for a home.$/.test(home), 'mouse: Home? says why where you stand is no home, and who is waiting for one', home);
		await t.page.mouse.click(...await t.at('#fl-pack-close')); await t.frames(3);
		A(!(await t.st()).open && t.errors.length === 0, 'mouse: Close closes; no errors', t.errors.slice(0, 2).join(' | '));

		// ---------- 4. a chest in the world
		const put = await t.F(async () => {
			const f = window.__flatlands, s = f.state(), E = f.E, TL = await import('/flatlands/js/tiles.js');
			const fx = Math.floor((s.p.x + E.M.W / 2) / 4096) + 2, fy = Math.floor((s.p.y + E.M.H - 1) / 4096);
			let y = fy; while ((s.tiles.get(fx, y) & 255) !== 0) y--;   // (the first open tile over the ground, two columns ahead)
			while ((s.tiles.get(fx, y + 1) & 255) === 0) y++;
			E.setTile(s, fx, y, TL.K.chest); f.run().keyframe();
			const r = document.getElementById('fl-canvas').getBoundingClientRect();
			return { x: fx, y, px: r.left + (fx * 16 + 8 - s.cam.x) * r.width / 640, py: r.top + (y * 16 + 8 - s.cam.y) * r.height / 360, cell: y * s.w + fx };
		});
		await t.frames(20);
		await t.page.mouse.move(put.px, put.py); await t.frames(3);
		await t.page.mouse.click(put.px, put.py, { button: 'right' }); await t.frames(8);
		const co = await t.st();
		await t.shot('pack_chest');
		const stoneNow = co.inv.findIndex((x) => x.startsWith('stone'));
		await t.page.mouse.click(...await t.at(slot(stoneNow)), { button: 'right' }); await t.frames(5);
		const inChest = await t.F((cell) => { const c = window.__flatlands.state().chests[cell]; return c && c[0] ? c[0].k + ':' + c[0].n : ''; }, put.cell);
		await t.key('KeyX'); await t.frames(6);
		const closed = await t.st();
		A(co.open && co.chest === put.cell && J(co.title) === J(['Pack', 'Chest']) && inChest === 'stone:20' && !closed.open && closed.chest === -1 && t.errors.length === 0, 'a chest: a right click on it in the world opens the pack with the chest beside it; a quick move puts a stack in; closing the screen shuts the chest', J([co.open, co.chest, co.title, inChest, closed.chest, t.errors.slice(0, 2)]));
		await t.page.close();
	}

	// ---------- 5. controller only
	{
		const t = await open({ width: 1280, height: 800 }, [['wood', 5]]);
		const s0 = await t.st();
		await t.press(BTN.context);
		const o = await t.st();
		await t.press(BTN.right); const f1 = (await t.st()).focus; await t.press(BTN.down); const f2 = (await t.st()).focus;
		for (let i = 0; i < 14 && !(await t.st()).focus.startsWith('r'); i++) await t.press(BTN.right);
		for (let i = 0; i < 8 && (await t.st()).focus !== 'r0'; i++) await t.press(BTN.up);
		const onRec = (await t.st()).focus;
		await t.press(BTN.confirm); await t.frames(4);
		const made = await t.st();
		await t.press(BTN.cancel); await t.frames(3);
		A(o.open && f1 === 's1' && f2 === 's11' && onRec === 'r0' && made.torch === s0.torch + 4 && !(await t.st()).open && t.errors.length === 0, 'controller: Y opens the pack, the d-pad walks it, A makes the torches, B closes; no errors', J([o.open, f1, f2, onRec, made.torch, t.errors.slice(0, 2)]));
		await t.page.close();
	}

	// ---------- 6. touch only: phone landscape and upright
	for (const [name, vp] of [['landscape', { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }], ['portrait', { width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]]) {
		const t = await open(vp, [['wood', 6], ['dirt', 9]]);
		const s0 = await t.st();
		await t.page.touchscreen.tap(...await t.at('#fl-pack-btn')); await t.frames(6);
		const o = await t.st();
		const lay = await t.F(() => { const p = document.querySelector('#fl-pack .fl-pack-panel').getBoundingClientRect(), b = document.querySelector('#fl-pack-close').getBoundingClientRect(), sl = document.querySelector('#fl-pack .fl-slot').getBoundingClientRect(); return { w: innerWidth, h: innerHeight, panel: [p.left, p.top, p.right, p.bottom], close: [b.left, b.top, b.right, b.bottom], slot: sl.width, scroll: document.documentElement.scrollWidth }; });
		await t.shot('pack_phone_' + name);
		A(o.open && lay.panel[0] >= 0 && lay.panel[2] <= lay.w + 0.5 && lay.panel[1] >= 0 && lay.panel[3] <= lay.h + 0.5 && lay.scroll <= lay.w && lay.slot >= 28, `touch (${name}): the bag button opens the pack, and it fits the screen (slots ${Math.round(lay.slot)} px)`, J(lay));
		const dirtAt = o.inv.findIndex((x) => x.startsWith('dirt'));
		await t.page.touchscreen.tap(...await t.at(slot(dirtAt))); await t.frames(3);
		await t.page.touchscreen.tap(...await t.at(slot(25))); await t.frames(5);
		const moved = await t.st();
		await t.F(() => document.querySelector('#fl-pack .fl-rec[data-r="0"]').scrollIntoView({ block: 'center' })); await t.frames(3);
		await t.page.touchscreen.tap(...await t.at(rec(0))); await t.frames(5);
		const made = await t.st();
		await t.F(() => document.getElementById('fl-pack-close').scrollIntoView({ block: 'center' })); await t.frames(3);
		await t.page.touchscreen.tap(...await t.at('#fl-pack-close')); await t.frames(4);
		A(moved.inv[25] === 'dirt:9' && made.torch === s0.torch + 4 && made.wood === 5 && !(await t.st()).open && t.errors.length === 0, `touch (${name}): a tap picks and a tap moves; a tap on a recipe makes it; Close closes; no errors`, J([moved.inv[25], made.torch, made.wood, t.errors.slice(0, 2)]));
		await t.page.close();
	}
	// ---------- 6. someone to talk to: the Wayfarer's side of the screen, then the Trader's (buying with a click, selling with a right click)
	{
		const t = await open({ width: 1280, height: 800 }, [['wood', 5], ['coin', 30], ['copperleaf', 6]]);
		// (the two of them stood beside you, at night so they keep still: how they come to be there is flatlands_npc_test's)
		const stood = await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.skip += E.DAY / 2 + 3600;
			for (const [k, dx] of [['wayfarer', 2], ['trader', -2]]) s.folk.push({ k, hx: -1, hy: -1, x: s.p.x + dx * 4096, y: s.p.y + (E.M.H - E.N.H), vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 });
			const c = E.bodyCentre(s.p), on = (i) => ({ tx: Math.floor(((s.folk[i].x >> 8) + 6) / 16), ty: Math.floor(((s.folk[i].y >> 8) + 13) / 16) });
			f.tick(2, ''); f.tick(1, 'use', on(0)); f.tick(1, '', on(0));
			return { talk: s.talk, c: c.x };
		});
		await t.frames(4);
		const way = await t.F(() => ({ open: window.__flatlands.pack.isOpen(), title: document.querySelector('#fl-pack .fl-pack-side .fl-pack-title').textContent, say: document.querySelector('#fl-pack .fl-say').textContent, uses: document.querySelector('#fl-pack .fl-uses').textContent, buys: document.querySelectorAll('#fl-pack .fl-rec[data-b]').length }));
		A(stood.talk === 0 && way.open && way.title === 'The Wayfarer' && /workbench/.test(way.say) && /Pick a thing/.test(way.uses) && way.buys === 0, 'Use on the Wayfarer opens the pack with their side of it: a tip, and nothing for sale', J([stood, way]));
		const woodAt = (await t.st()).inv.findIndex((x) => x.startsWith('wood'));
		await t.page.mouse.click(...await t.at(slot(woodAt))); await t.frames(4);
		const uses = await t.F(() => ({ head: document.querySelector('#fl-pack .fl-uses').textContent, rows: [...document.querySelectorAll('#fl-pack .fl-use .fl-rec-name')].map((e) => e.textContent) }));
		A(uses.head === 'Wood goes into:' && uses.rows.length >= 8 && uses.rows.includes('Workbench') && uses.rows.some((r) => r.startsWith('Torch')), 'a thing picked in the pack: the Wayfarer lists what is made with it (' + uses.rows.length + ' for wood)', J(uses));
		await t.page.mouse.click(...await t.at('#fl-pack-close')); await t.frames(4);
		const shut = await t.F(() => { const f = window.__flatlands; f.tick(1, ''); return { talk: f.state().talk, open: f.pack.isOpen() }; });
		A(shut.talk === -1 && !shut.open, 'Close ends the talk');
		// the Trader
		await t.F(() => { const f = window.__flatlands, s = f.state(), on = { tx: Math.floor(((s.folk[1].x >> 8) + 6) / 16), ty: Math.floor(((s.folk[1].y >> 8) + 13) / 16) }; f.tick(1, '', on); f.tick(1, 'use', on); f.tick(1, '', on); });
		await t.frames(4);
		const shop = await t.F(() => ({ title: document.querySelector('#fl-pack .fl-pack-side .fl-pack-title').textContent, coins: document.querySelector('#fl-pack .fl-coins').textContent, lines: [...document.querySelectorAll('#fl-pack .fl-rec[data-b] .fl-rec-name')].map((e) => e.textContent), torch: [...document.querySelectorAll('#fl-pack .fl-rec[data-b]')].findIndex((e) => e.querySelector('.fl-rec-name').textContent === 'Torch') }));
		A(shop.title === 'The Trader' && shop.coins === 'You have 30 coins.' && shop.lines.length === 9 && shop.torch === 0, 'Use on the Trader: their goods, each with its price, and your coins', J(shop));
		const b0 = await t.st(), coins0 = await t.F(() => window.__flatlands.state().inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0));
		await t.page.mouse.click(...await t.at('#fl-pack .fl-rec[data-b="0"]')); await t.frames(5);
		const b1 = await t.st(), coins1 = await t.F(() => window.__flatlands.state().inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0));
		A(b1.torch === b0.torch + 1 && coins1 === coins0 - 3, 'mouse: a click on a line buys one (a torch for 3 coins)', J([b0.torch, b1.torch, coins0, coins1]));
		const oreAt = b1.inv.findIndex((x) => x.startsWith('copperleaf'));
		const hint = await t.F((sel) => { const b = document.querySelector(sel); b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return document.querySelector('#fl-pack .fl-info').textContent; }, slot(oreAt));
		await t.page.mouse.click(...await t.at(slot(oreAt)), { button: 'right' }); await t.frames(5);
		const coins2 = await t.F(() => window.__flatlands.state().inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0)), b2 = await t.st();
		A(/sells for 3 each/.test(hint) && coins2 === coins1 + 18 && !b2.inv.some((x) => x.startsWith('copperleaf')) && (await t.F(() => document.querySelector('#fl-pack .fl-coins').textContent)) === 'You have ' + coins2 + ' coins.', 'mouse: the line under the pack says what a thing sells for; a right click sells the stack (6 ore for 18)', J([hint, coins1, coins2]));
		// the keys: walk to a line of the stock and buy ten
		await t.F(() => document.querySelector('#fl-pack .fl-rec[data-b="0"]').click()); await t.frames(3);
		const c3 = await t.F(() => window.__flatlands.state().inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0));
		await t.key('KeyC'); await t.frames(4);
		const c4 = await t.F(() => window.__flatlands.state().inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0)), foc = (await t.st());
		A(c3 - c4 === 30 && t.errors.length === 0, 'keys: C on a line buys ten (30 coins of torches); no errors', J([c3, c4, t.errors.slice(0, 2)]));
		void foc;
		await t.page.close();
	}
	// ---------- 7. the Smith: a weapon's modifier is on its line, and Reforge rolls it again for coins
	{
		const t = await open({ width: 1280, height: 800 }, [['coin', 200]]);
		await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.skip += E.DAY / 2 + 3600;
			s.inv[30] = { k: 'sword_iron', n: 1, m: 'broken' };
			s.folk.push({ k: 'smith', hx: -1, hy: -1, x: s.p.x + 2 * 4096, y: s.p.y + (E.M.H - E.N.H), vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 });
			const on = { tx: Math.floor(((s.folk[0].x >> 8) + 6) / 16), ty: Math.floor(((s.folk[0].y >> 8) + 13) / 16) };
			f.tick(2, ''); f.tick(1, 'use', on); f.tick(1, '', on);
		});
		await t.frames(4);
		const hint = await t.F((sel) => { const b = document.querySelector(sel); b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return document.querySelector('#fl-pack .fl-info').textContent; }, slot(30));
		A(/^Broken ironbark sword: 12 damage, 4% crit, -20% damage, blade/.test(hint), 'a weapon\'s line says its modifier, its damage as modified and its crit chance', hint);
		const before = await t.F(() => ({ title: document.querySelector('#fl-pack .fl-pack-side .fl-pack-title').textContent, ask: document.querySelector('#fl-pack .fl-uses').textContent, btn: !!document.querySelector('#fl-pack .fl-rec[data-f]'), stock: document.querySelectorAll('#fl-pack .fl-rec[data-b]').length }));
		await t.page.mouse.click(...await t.at(slot(30))); await t.frames(4);
		const offered = await t.F(() => { const b = document.querySelector('#fl-pack .fl-rec[data-f]'); return b ? { name: b.querySelector('.fl-rec-name').textContent, cost: b.querySelector('.fl-rec-need').textContent, ask: document.querySelector('#fl-pack .fl-uses').textContent } : null; });
		A(before.title === 'The Smith' && /Pick a weapon/.test(before.ask) && !before.btn && before.stock === 4 && offered && offered.name === 'Reforge' && offered.cost === '36 coins' && /broken ironbark sword/.test(offered.ask), 'talking to the Smith: pick a weapon in the pack and Reforge is offered, with its price', J([before, offered]));
		await t.page.mouse.click(...await t.at('#fl-pack .fl-rec[data-f]')); await t.frames(6);
		const after = await t.F(() => { const s = window.__flatlands.state(); return { m: s.inv[30].m || '', coins: s.inv.reduce((n, x) => n + (x && x.k === 'coin' ? x.n : 0), 0), still: !!document.querySelector('#fl-pack .fl-rec[data-f]'), sel: window.__flatlands.pack.selected() }; });
		A(after.m !== 'broken' && after.coins === 164 && after.still && after.sel === 30 && t.errors.length === 0, 'a click on Reforge: 36 coins, another modifier, and the weapon stays picked to go again; no errors', J([after, t.errors.slice(0, 2)]));
		await t.page.close();
	}
	// ---------- 8. the Tinkerer: what the pack can make is offered, and a click makes it
	{
		const t = await open({ width: 1280, height: 800 }, [['coin', 100], ['swift_boots', 1], ['dash_boots', 1]]);
		await t.F(() => {
			const f = window.__flatlands, s = f.state(), E = f.E;
			s.skip += E.DAY / 2 + 3600;
			s.folk.push({ k: 'tinkerer', hx: -1, hy: -1, x: s.p.x + 2 * 4096, y: s.p.y + (E.M.H - E.N.H), vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 });
			const on = { tx: Math.floor(((s.folk[0].x >> 8) + 6) / 16), ty: Math.floor(((s.folk[0].y >> 8) + 13) / 16) };
			f.tick(2, ''); f.tick(1, 'use', on); f.tick(1, '', on);
		});
		await t.frames(4);
		const offered = await t.F(() => { const b = document.querySelector('#fl-pack .fl-rec[data-c]'); return { title: document.querySelector('#fl-pack .fl-pack-side .fl-pack-title').textContent, say: document.querySelector('#fl-pack .fl-say').textContent, name: b && b.querySelector('.fl-rec-name').textContent, need: b && b.querySelector('.fl-rec-need').textContent }; });
		A(offered.title === 'The Tinkerer' && /made one/.test(offered.say) && offered.name === 'Stormstriders' && /Swift boots and dash boots, 60 coins/.test(offered.need), 'talking to the Tinkerer with swift boots and dash boots in the pack: stormstriders are offered, with what they take', J(offered));
		await t.page.mouse.click(...await t.at('#fl-pack .fl-rec[data-c]')); await t.frames(6);
		const made = await t.F(() => { const s = window.__flatlands.state(), n = (k) => s.inv.reduce((a, x) => a + (x && x.k === k ? x.n : 0), 0); const at = s.inv.findIndex((x) => x && x.k === 'stormstriders'); const b = document.querySelector('#fl-pack .fl-slot[data-id="' + at + '"]'); b.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return { storm: n('stormstriders'), swift: n('swift_boots'), dash: n('dash_boots'), coins: n('coin'), still: !!document.querySelector('#fl-pack .fl-rec[data-c]'), hint: document.querySelector('#fl-pack .fl-info').textContent, note: document.querySelector('#fl-pack .fl-uses').textContent }; });
		A(made.storm === 1 && made.swift === 0 && made.dash === 0 && made.coins === 40 && !made.still && /^Stormstriders: you run a quarter faster, tap a direction twice to dash, accessory/.test(made.hint) && /Bring me two of these/.test(made.note) && t.errors.length === 0, 'a click: 60 coins, one accessory where there were two, and its line says what both did; no errors', J([made, t.errors.slice(0, 2)]));
		await t.page.close();
	}
} catch (e) {
	fail++; console.log('FAIL: the suite threw: ' + (e && e.stack || e));
} finally {
	await browser.close(); server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
