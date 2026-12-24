// Pokespire, G8: SPEED AND OPTIONS (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G8").
// One switch over all the motion the graphics stages added (pokespire/js/quality.js): Full, Lighter, Still. The
// device's own "reduce motion" is Still. On Full, a device that cannot keep up is moved to Lighter by itself, once.
//   - node: the level in force, the step of the button, what each level asks for, the watch on the time between
//     frames (slow for long enough fires once; a stall is not slowness), the switch with a pretend store;
//   - page: the button on the menu steps and is kept on the device; Lighter halves the bits in the air, redraws the
//     scene half as often, holds the cards still and wipes nothing; Still stops everything; a slow device is moved
//     down once and told, a level the player chose is never changed; and the fight keeps a steady frame under a
//     throttled processor.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_quality_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8684;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---------------------------------------------------------------- node
const Q = await import('../../pokespire/js/quality.js');
{
	A(Q.LEVELS.join() === 'full,light,still' && Q.LEVEL_NAME.full === 'Full' && Q.LEVEL_NAME.light === 'Lighter' && Q.LEVEL_NAME.still === 'Still' && Q.KEY === 'pokespire_quality', 'three levels: Full, Lighter, Still');
	A(Q.levelOf(null, false) === 'full' && Q.levelOf('light', false) === 'light' && Q.levelOf('still', false) === 'still' && Q.levelOf('nope', false) === 'full' && Q.levelOf('constructor', false) === 'full' && Q.levelOf('full', true) === 'still' && Q.levelOf('light', true) === 'still', 'the level is the one kept, Full when nothing (or nonsense) is kept, and Still whenever the device asks for reduced motion');
	A(Q.nextLevel('full') === 'light' && Q.nextLevel('light') === 'still' && Q.nextLevel('still') === 'full' && Q.nextLevel('nope') === 'light', 'the button steps Full, Lighter, Still, and round again');
	const B = Q.BUDGET;
	A(B.full.particles === 1 && B.light.particles === 0.5 && B.full.sceneFps === 10 && B.light.sceneFps === 5 && B.full.cardsAlive && !B.light.cardsAlive && B.full.wipes && !B.light.wipes && B.full.tilt && !B.light.tilt && !B.full.still && !B.light.still && B.still.still && Object.isFrozen(B) && Object.isFrozen(B.light), 'Lighter asks for half the bits, half the redraws, still cards, no wipe and no lean; only Still stops everything');
	// the watch
	const w = Q.slowWatch({ limit: 26, need: 90 });
	let fired = 0; for (let i = 0; i < 600; i++) if (w.feed(16.7)) fired++;
	A(fired === 0 && w.stats().run === 0 && Math.abs(w.stats().ema - 16.7) < 0.2, '600 frames at 60 a second: nothing is slow');
	for (let i = 0; i < 400; i++) if (w.feed(40)) fired++;
	A(fired === 1 && w.stats().fired, 'then 400 frames at 25 a second: it says so, once');
	for (let i = 0; i < 400; i++) if (w.feed(60)) fired++;
	A(fired === 1, 'and never again, however slow it stays');
	const w2 = Q.slowWatch({ limit: 26, need: 90 });
	let f2 = 0; for (let i = 0; i < 2000; i++) if (w2.feed(i % 60 === 0 ? 300 : 16.7)) f2++;
	A(f2 === 0, 'a hitch now and then (one long frame a second) is not a slow device');
	const w3 = Q.slowWatch({ limit: 26, need: 90, stall: 400 });
	let f3 = 0; for (let i = 0; i < 300; i++) if (w3.feed(i % 2 ? 5000 : 16.7)) f3++; for (const g of [0, -5, NaN]) if (w3.feed(g)) f3++;
	A(f3 === 0 && w3.stats().frames === 150, 'a stall (the tab was hidden) is skipped, and so is a gap that is no time at all');
	const w4 = Q.slowWatch({ limit: 26, need: 90 });
	let at = -1; for (let i = 0; i < 400 && at < 0; i++) if (w4.feed(40)) at = i;
	A(at + 1 >= 90 && at < 140, 'slowness has to last: about 4 seconds of it before the level drops (' + (at + 1) + ' frames)', at);
	// the switch, with a pretend store and a pretend "reduce motion"
	const mem = new Map(), store = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)) }, seen = [];
	const mq = { matches: false, fns: [], addEventListener(_, fn) { this.fns.push(fn); } };
	const S = Q.startQuality({ store, mq, apply: (l, b) => seen.push([l, b.particles]) });
	A(S.level() === 'full' && !S.chosen() && !S.auto() && seen.length === 1 && seen[0].join() === 'full,1', 'a device with nothing kept starts on Full, which nobody chose');
	A(S.slow() === true && S.level() === 'light' && S.auto() && !S.chosen() && !mem.has(Q.KEY) && seen[seen.length - 1][0] === 'light', 'slow on a Full nobody chose: moved to Lighter, for this visit only (nothing is kept)');
	A(S.slow() === false && S.level() === 'light', 'slow again: it is not moved further');
	A(S.set('full') === 'full' && S.chosen() && !S.auto() && mem.get(Q.KEY) === 'full' && S.slow() === false && S.level() === 'full', 'the player picks Full: it is kept on the device, and a slow device is NOT moved off a level someone chose');
	A(S.next() === 'light' && S.next() === 'still' && S.still() && S.next() === 'full' && mem.get(Q.KEY) === 'full' && S.set('nope') === 'full', 'the button steps through the three; a level that is not one changes nothing');
	mq.matches = true; mq.fns.forEach((fn) => fn());
	A(S.level() === 'still' && S.still() && seen[seen.length - 1][0] === 'still' && mem.get(Q.KEY) === 'full', 'the device turns "reduce motion" on: Still at once, whatever is kept');
	mq.matches = false; mq.fns.forEach((fn) => fn());
	A(S.level() === 'full', 'and off again: back to what was kept');
	const S2 = Q.startQuality({ store: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }, apply() {} });
	A(S2.level() === 'full' && S2.set('light') === 'light' && S2.level() === 'light', 'a device that will not keep anything still works: the level holds for the visit');
	A(Q.startQuality({ store: { getItem: () => 'light', setItem() {} }, apply() {} }).chosen(), 'a level found kept on the device is one someone chose');
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/quality.js'), 'utf8');
	A(!/\bMath\.random\b|Date\.now|setInterval|document\.|window\./.test(src), 'the switch itself touches no page and no clock: it is handed what it needs');
}

// ---------------------------------------------------------------- the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g8`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const q = () => page.evaluate(() => window.__pokespire.quality());

		// ---- the menu: a Graphics button beside Sound and Volume, that steps and is kept (polish 3, stage 5: in the Options pop-up
		//      the title's Options plate opens)
		await waitFor(() => page.evaluate(() => !!document.querySelector('.b-options')), 8000); await page.evaluate(() => document.querySelector('.b-options').click());
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('.b-quality')), 8000), `[${name}] the menu's Options have a Graphics button`);
		const b0 = await page.evaluate(() => { const b = document.querySelector('.b-quality'), v = document.querySelector('.b-vol'); return { text: b.textContent, tag: b.tagName, title: b.title, after: !!v && !!(v.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING), cls: document.documentElement.className, kept: localStorage.getItem('pokespire_quality') }; });
		const q0 = await q();
		A(b0.text === 'Graphics: Full' && b0.tag === 'BUTTON' && /Lighter/.test(b0.title) && b0.after && /q-full/.test(b0.cls) && b0.kept === null && q0.level === 'full' && !q0.chosen && !q0.auto, `[${name}] it says Full, after Volume, and nothing is kept yet: Full is where a device starts`, b0);
		const steps = [];
		for (let i = 0; i < 3; i++) { await page.evaluate(() => document.querySelector('.b-quality').click()); steps.push(await page.evaluate(() => [document.querySelector('.b-quality').textContent, localStorage.getItem('pokespire_quality'), document.documentElement.dataset.quality, [...document.documentElement.classList].filter((c) => /^q-/.test(c)).join()])); }
		A(steps.map((s) => s[0]).join() === 'Graphics: Lighter,Graphics: Still,Graphics: Full' && steps.map((s) => s[1]).join() === 'light,still,full' && steps.map((s) => s[2]).join() === 'light,still,full' && steps.map((s) => s[3]).join() === 'q-light,q-still,q-full' && (await q()).chosen, `[${name}] each press steps it (Lighter, Still, Full again); the device keeps it and the page wears it, one level at a time`, steps);
		// (a fresh visit with nothing kept, for the rest)
		await page.evaluate(() => localStorage.removeItem('pokespire_quality'));
		await page.reload({ waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene') && document.querySelectorAll('.ps-hand canvas.ps-pix.on').length >= 3), 8000), `[${name}] a fight begins, on Full`);
		const draw = (edit) => page.evaluate((src) => { const P = window.__pokespire; const v = JSON.parse(JSON.stringify(P.view())); new Function('v', src)(v); P.draw(v); return true; }, edit);
		const U = `const foe = v.combat.units.find((u) => u.side === 'foe'), me = v.combat.units.find((u) => u.side === 'you');`;
		const idle = () => waitFor(async () => { const s = await page.evaluate(() => window.__pokespire.fx()); return s.parts === 0 && !s.running; }, 5000);
		const burst = async () => { await idle(); await draw(''); await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.3));`); const s = await page.evaluate(() => window.__pokespire.fx()); await idle(); return s.log[s.log.length - 1][2]; };

		// ---- Full: everything
		const full = { bits: await burst(), fx: await page.evaluate(() => window.__pokespire.fx().share), scene: await page.evaluate(() => window.__pokespire.scene().fps), cards: await page.evaluate(() => window.__pokespire.cards()) };
		A(full.fx === 1 && full.scene === 10 && full.bits >= 12 && full.cards.alive >= 3 && !full.cards.still, `[${name}] Full: every bit of a burst (${full.bits}), a scene redrawn 10 times a second, the hand alive`, full);

		// ---- the frame holds under a slow processor (4 times slower), with the scene alive and bursts in the air
		const cdp = await page.createCDPSession();
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
		const frames = await page.evaluate(async (src) => { const P = window.__pokespire; const gaps = []; let last = 0, on = true; const tick = (t) => { if (last) gaps.push(t - last); last = t; if (on) requestAnimationFrame(tick); }; requestAnimationFrame(tick); const t0 = performance.now(); let k = 0; while (performance.now() - t0 < 1600) { const v = JSON.parse(JSON.stringify(P.view())); if (k++ % 2) new Function('v', src)(v); P.draw(v); await new Promise((r) => setTimeout(r, 180)); } on = false; gaps.sort((a, b) => a - b); return { n: gaps.length, median: gaps[gaps.length >> 1], p90: gaps[Math.floor(gaps.length * 0.9)] }; }, U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.3)); me.hp = Math.max(1, me.hp - Math.ceil(me.maxHp * 0.3));`);
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
		A(frames.n >= 20 && frames.median <= 34, `[${name}] with the processor 4 times slower and hits landing 5 times a second, the middle frame takes ${frames.median && frames.median.toFixed(1)} ms (30 a second or better; 9 in 10 within ${frames.p90 && frames.p90.toFixed(0)} ms)`, frames);
		await page.evaluate(() => window.__pokespire.redraw());
		await idle();

		// ---- a slow device on a Full nobody chose: moved to Lighter, once, and told
		const moved = await page.evaluate(() => { const P = window.__pokespire, a = P.feedGap(16.7, 300), b = P.feedGap(40, 200), t = document.getElementById('ps-toast'); return { a, b, q: P.quality(), toast: t ? t.textContent : '', kept: localStorage.getItem('pokespire_quality'), cls: document.documentElement.className }; });
		A(moved.a === false && moved.b === true && moved.q.level === 'light' && moved.q.auto && !moved.q.chosen && /Lighter/.test(moved.toast) && /Options/.test(moved.toast) && moved.kept === null && /q-light/.test(moved.cls), `[${name}] 300 fast frames change nothing; 200 slow ones move Full to Lighter, say so, and keep nothing on the device`, moved);
		A(await page.evaluate(() => window.__pokespire.feedGap(60, 400)) === false && (await q()).level === 'light', `[${name}] staying slow does not move it again`);

		// ---- Lighter: the same look with less in motion
		await page.evaluate(() => window.__pokespire.redraw());
		const light = { bits: await burst(), fx: await page.evaluate(() => window.__pokespire.fx().share), scene: await page.evaluate(() => window.__pokespire.scene()), cards: await page.evaluate(() => window.__pokespire.cards()) };
		A(light.fx === 0.5 && light.bits < full.bits && light.bits >= Math.floor(full.bits / 2) - 1 && light.scene.fps === 5 && light.scene.running && !light.scene.still && light.cards.alive === 0 && light.cards.painted >= 3, `[${name}] Lighter: half the bits (${light.bits} of ${full.bits}), a scene still alive but redrawn 5 times a second, cards painted but still`, { bits: light.bits, fps: light.scene.fps, alive: light.cards.alive });
		const lightLook = await page.evaluate(() => { const P = window.__pokespire, n0 = P.wipes().length, v = JSON.parse(JSON.stringify(P.view())); v.phase = 'reward'; v.combat = null; v.pending = { reward: { money: 5, cards: [{ id: 'ember', m: 0 }], item: null, key: null, catch: [], took: false, tookItem: false, tookKey: false } }; P.draw(v); const out = { wipe: !!document.querySelector('.ps-wipe'), wipes: P.wipes().length - n0 }; P.redraw(); const sh = document.querySelector('.ps-shadow'), cv = document.querySelector('canvas.ps-fxcanvas'), spr = document.querySelector('.ps-unit .ps-uspr'); out.shadow = sh && getComputedStyle(sh).animationName; out.canvas = cv && getComputedStyle(cv).display; out.sprite = spr && getComputedStyle(spr).animationName; return out; });
		A(!lightLook.wipe && lightLook.wipes === 0 && lightLook.shadow === 'none' && lightLook.canvas !== 'none' && /ps-idle|g1-/.test(lightLook.sprite), `[${name}] and on Lighter a change of screen is not wiped and shadows hold still, while the Pokémon still breathe and the effects still play`, lightLook);

		// ---- Still: nothing moves, chosen by hand
		await page.evaluate(() => window.__pokespire.setQuality('still'));
		await page.evaluate(() => window.__pokespire.redraw());
		await draw('');
		await draw(U + `foe.hp = Math.max(1, foe.hp - Math.ceil(foe.maxHp * 0.3)); me.energy = Math.max(0, me.energy - 1);`);
		const st = await page.evaluate(() => { const P = window.__pokespire, g = (sel) => { const e = document.querySelector(sel); return e ? getComputedStyle(e) : null; }; const spr = g('.ps-unit.side-foe .ps-uspr'), cv = g('canvas.ps-fxcanvas'), orb = g('.ps-orb'), hp = g('.ps-hpf'), fl = document.querySelector('.ps-unit.side-foe .ps-float.dmg'); return { q: P.quality(), fx: P.fx(), scene: P.scene(), cards: P.cards(), sprite: spr && spr.animationName, canvas: cv && cv.display, orb: orb && orb.animationName, hp: hp && hp.transitionDuration, num: fl && fl.textContent, kept: localStorage.getItem('pokespire_quality'), cls: document.documentElement.className }; });
		A(st.q.level === 'still' && st.q.chosen && st.kept === 'still' && /q-still/.test(st.cls) && st.fx.still && st.fx.parts === 0 && !st.fx.running && st.scene.still && !st.scene.running && st.cards.alive === 0 && st.sprite === 'none' && st.canvas === 'none' && st.orb === 'none' && st.hp === '0s' && /^-\d+$/.test(st.num || ''), `[${name}] Still (picked by hand, no device setting): no bits, no scene motion, no sprite or orb or HP-bar motion; the number still says what was lost`, { sprite: st.sprite, canvas: st.canvas, orb: st.orb, num: st.num });
		A(await page.evaluate(() => window.__pokespire.feedGap(60, 400)) === false && (await q()).level === 'still', `[${name}] a level the player chose is never changed for them, however slow the device`);

		// ---- kept across a visit; and the device's own "reduce motion" is Still whatever is kept
		await page.evaluate(() => window.__pokespire.setQuality('light'));
		await page.reload({ waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		const again = await q();
		A(again.level === 'light' && again.chosen && await page.evaluate(() => document.documentElement.classList.contains('q-light')), `[${name}] the next visit opens on the level that was kept (Lighter)`, again);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(150);
		A((await q()).level === 'still' && await page.evaluate(() => document.documentElement.classList.contains('q-still') && localStorage.getItem('pokespire_quality') === 'light'), `[${name}] the device asks for reduced motion: Still at once, and what was kept is left alone`);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await sleep(150);
		A((await q()).level === 'light', `[${name}] and when it stops asking, Lighter again`);
		await page.evaluate(() => localStorage.removeItem('pokespire_quality'));
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
