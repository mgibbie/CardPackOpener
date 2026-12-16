// pokespire_ui_test.mjs — Pokespire's page (/pokespire/) in a real browser, on a desktop, a portrait phone and a landscape
// phone (Plans/POKESPIRE_PLAN.md stage 5; the house rules, Plans/NEW_GAME_RULES.md):
//   - it boots on Micatro's look with no errors; the menu offers a random region and the 9 story campaigns;
//   - a run is played three ways, each alone: KEYBOARD ONLY (arrows + Z, V ends the turn), CONTROLLER ONLY (d-pad + A, Y)
//     and TOUCH ONLY (taps);
//   - the page offers only what the rules take (every enabled button is one of legalRun's actions);
//   - a reload resumes the run on the exact step; a guest's finished run says to sign in for stars;
//   - the replay viewer plays a finished run, and "Moment" copies a link that opens at that move (&t=).
//   node overworld/tests/pokespire_ui_test.mjs      (screenshots: POKESPIRE_SHOTS=<dir>)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8671;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 500) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

const VIEWPORTS = [
	['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }, 'key'],
	['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'touch'],
	['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'pad'],
];
let replayParam = null;
try {
	for (const [name, vp, how] of VIEWPORTS) {
		const ctx = await browser.createBrowserContext();
		const page = await ctx.newPage();
		await page.evaluateOnNewDocument(() => { try { if (localStorage.getItem('pokespire_mapfold') == null) localStorage.setItem('pokespire_mapfold', '0'); } catch { /* none */ } });   // (map plan, stage 6: an upright phone begins with the plates folded; this suite reads them open)
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.evaluateOnNewDocument(() => {
			try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ }
			const btn = () => ({ pressed: false, value: 0, touched: false });
			window.__fakePad = { id: 'Xbox Wireless Controller (STANDARD GAMEPAD)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, btn) };
			navigator.getGamepads = () => [window.__fakePad];
		});
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}_${n}.png`) }); };
		const ready = () => waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		const view = () => page.evaluate(() => window.__pokespire.view());
		// (the screen the PLAYER is on: a press changes the run at once, and the screen a quarter of a second later, once the bars
		//  have closed over the old one. Until the stage shows the new screen, this says 'changing'.)
		const phase = () => page.evaluate(() => { const P = window.__pokespire, v = P.view(), ph = (v || {}).phase || 'menu'; return (P.closing && P.closing()) || (P.outro && P.outro()) || document.getElementById('stage').dataset.phase !== ph ? 'changing' : ph; });
		const frames = (n) => page.evaluate((k) => new Promise((res) => { const f = () => (k-- > 0 ? requestAnimationFrame(f) : res()); f(); }), n);
		// (site/gamepad.js: the owner's Nintendo layout, the RIGHT face button confirms)
		const PAD = { confirm: 1, cancel: 0, context: 2, secondary: 3, prev: 4, next: 5, select: 8, menu: 9, up: 12, down: 13, left: 14, right: 15 };
		const KEY = { confirm: 'KeyZ', cancel: 'KeyX', secondary: 'KeyC', context: 'KeyV', prev: 'KeyQ', next: 'KeyE', menu: 'Enter', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		// one logical press, by this viewport's ONE input (a key, or a controller button)
		const press = async (a) => {
			if (how === 'key') await page.keyboard.press(KEY[a]);
			else { await page.evaluate((i) => { window.__fakePad.buttons[i].pressed = true; window.__fakePad.buttons[i].value = 1; }, PAD[a]); await frames(3); await sleep(60); await page.evaluate((i) => { window.__fakePad.buttons[i].pressed = false; window.__fakePad.buttons[i].value = 0; }, PAD[a]); await frames(3); await sleep(40); }
			await sleep(40);
		};
		const tap = async (sel) => {
			const r = await page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel);
			if (!r) return false;
			await page.touchscreen.tap(r.x, r.y); await sleep(60);
			return true;
		};
		/** Put the ring on the first live button matching sel and pick it, with this viewport's own input only. */
		const pick = async (sel) => {
			if (how === 'touch') { let ok = await tap(sel); if (ok && /ps-node/.test(sel)) { await sleep(250); ok = await tap(sel); }   /* (map plan, stage 4: a finger's first tap shows the stop, its second goes) */ if (ok && /b-hand/.test(sel)) { await sleep(120); await page.evaluate(() => { const p = document.querySelector('.ps-hand .ps-cardbtn.picked .pc-card'), r = p && p.getBoundingClientRect(); window.__pickedAt = r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; }); const at = await page.evaluate(() => window.__pickedAt); if (at) { await page.touchscreen.tap(at.x, at.y); await sleep(60); } } return ok; }   // (P2: a finger's first tap PICKS a card, its second plays it)
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			// (with no ring showing, the first press only shows it; with one, wait for it to settle on the new screen)
			await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 400);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await press('confirm'); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				// steer toward it: the direction that most closes the distance
				const dir = await page.evaluate((s) => {
					const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4);
					if (!f || !t) return null;
					const a = f.getBoundingClientRect(), b = t.getBoundingClientRect();
					const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2);
					return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
				}, sel);
				if (!dir) return false;
				const before = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await press(dir);
				const after = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				if (after === before) await press(dir === 'left' || dir === 'right' ? 'down' : 'right');   // (blocked that way: step around)
			}
			if (!(await onIt())) return false;
			await press('confirm');
			return true;
		};

		await page.goto(`http://localhost:${PORT}/pokespire/?seed=uitest-${name}`, { waitUntil: 'domcontentloaded' });
		A(await ready(), `[${name}] the page boots`);
		A(await page.evaluate(() => [...document.styleSheets].some((s) => /micatro\.css/.test(s.href || '')) && getComputedStyle(document.querySelector('.btn')).fontFamily.includes('m6x11')), `[${name}] on Micatro's look (its stylesheet, its font, its buttons)`);
		A(await page.evaluate(() => { const r = document.getElementById('stage').getBoundingClientRect(); return r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && r.width > innerWidth * 0.5; }), `[${name}] the stage fits the screen`);
		await shot('1_menu');
		// the campaigns are listed
		A(await pick('.b-campaigns'), `[${name}] (${how}) opens Story campaigns`);
		A(await page.evaluate(() => ['kanto', 'johto', 'hoenn', 'sinnoh', 'unova', 'kalos', 'alola', 'galar', 'paldea'].every((id) => document.querySelector('.b-camp-' + id))), `[${name}] the 9 canon regions are offered`);
		A(await pick('.b-camp-kanto'), `[${name}] (${how}) starts the Kanto campaign`);
		A(await waitFor(async () => (await phase()) === 'starter', 5000) && (await view()).starters.map((s) => s.species).join() === 'bulbasaur,charmander,squirtle', `[${name}] Kanto offers Bulbasaur, Charmander and Squirtle`);
		await shot('2_starter');
		A(await pick('.b-pick'), `[${name}] (${how}) chooses a partner`);
		A(await waitFor(async () => (await phase()) === 'map', 5000), `[${name}] the map is shown`);
		A(await page.evaluate(() => document.querySelectorAll('.ps-node').length > 20 && document.querySelectorAll('.ps-node.can').length >= 2 && !!document.querySelector('.ps-node.t-gym')), `[${name}] the node map: paths to choose from and the Gym at the top`);
		await shot('3_map');
		// the region's own look (themes.js): Kanto's colours, Viridian Forest behind the nodes, Kanto's map, Brock and his Boulder Badge
		A(await page.evaluate(() => document.body.dataset.region === 'kanto' && getComputedStyle(document.body).getPropertyValue('--rg1').trim() === '#d63a3a' && !!document.querySelector('.ps-map svg.ps-backdrop.land-forest') && /Viridian Forest/.test(document.querySelector('.ps-place').textContent)), `[${name}] Kanto looks like Kanto: its red, and Viridian Forest on the road to Pewter City`);
		A(await page.evaluate(() => { const m = document.querySelector('.ps-regionmap'), b = document.querySelector('.ps-boss'); return !!m && m.querySelectorAll('circle').length >= 9 && !!m.querySelector('.now') && /Brock/.test(b.textContent) && /Rock/.test(b.textContent); }), `[${name}] the region's map shows its Gym towns and where you are headed; the Gym ahead is Brock's (Rock)`);
		A(await waitFor(() => page.evaluate(() => { const i = document.querySelector('.ps-node.t-gym img.ps-badge-art'); return !!i && /kanto_boulder.png$/.test(i.src) && i.naturalWidth > 0; }), 5000), `[${name}] the Gym node wears the game's own Boulder Badge art`);
		// every enabled button is a move the rules take: the page can offer nothing else
		A(await page.evaluate(() => { const L = window.__pokespire.legal(); const can = [...document.querySelectorAll('.ps-node.can')].map((e) => +e.dataset.c);   /* (map plan, stage 4: a stop further on can be pointed at, to read it; only these can be entered) */ return can.length > 0 && can.every((c) => L.some((a) => a.t === 'go' && a.c === c)); }), `[${name}] only the nodes the rules allow can be entered`);
		{
			// (regression: a pressed node lost its centring to the kit's .btn:active transform and slid half its size away, so on
			// a phone the click that follows the touch landed on the map behind it and the tap did nothing)
			const at = await page.evaluate(() => { const b = document.querySelector('.ps-node.can').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width }; });
			const cdp = await page.createCDPSession();
			await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
			const { root } = await cdp.send('DOM.getDocument');
			const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '.ps-node.can' });
			await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] });
			await frames(2);
			const held = await page.evaluate((p) => { const n = document.querySelector('.ps-node.can'), q = n.getBoundingClientRect(), e = document.elementFromPoint(p.x, p.y); return { pressed: n.matches(':active'), under: !!(e && e.closest('.ps-node') === n), dx: Math.round(Math.abs(q.left + q.width / 2 - p.x)), dy: Math.round(Math.abs(q.top + q.height / 2 - p.y)) }; }, at);
			await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
			await cdp.detach();
			A(held.pressed && held.under && held.dx <= 2 && held.dy <= 8, `[${name}] a pressed map node stays under the finger (it only dips, as every button does)`, { ...held, w: Math.round(at.w) });
		}
		A(await pick('.ps-node.can'), `[${name}] (${how}) enters a node`);
		A(await waitFor(async () => (await phase()) === 'combat', 5000), `[${name}] a fight begins`);
		await shot('4_fight');
		A(await page.evaluate(() => { const a = document.querySelector('.ps-arena'); const u = [...a.querySelectorAll('.ps-unit')]; return !!a.querySelector('svg.ps-backdrop.land-forest') && u.length >= 2 && u.every((e) => e.querySelector('.ps-platform') && e.querySelector('img.ps-uspr') && e.querySelector('.ps-plate')) && getComputedStyle(a.querySelector('.ps-uspr')).imageRendering === 'pixelated'; }), `[${name}] the Pokémon stand on platforms in Viridian Forest (the game's own sprites, kept crisp)`);
		A(await waitFor(() => page.evaluate(() => [...document.querySelectorAll('.ps-arena img.ps-uspr')].every((i) => i.complete && i.naturalWidth > 0)), 8000), `[${name}] their sprites load`);
		A(await page.evaluate(() => { const c = document.querySelector('.ps-hand .pc-card'); const r = c.getBoundingClientRect(), a = c.querySelector('.pc-art').getBoundingClientRect(); return !!c.querySelector('.pc-cost') && !!c.querySelector('.pc-name') && !!c.querySelector('.pc-kind') && !!c.querySelector('.pc-sheen') && a.width > r.width * 0.7 && a.height > 20; }), `[${name}] a card in hand: its frame, its energy gem, its picture, its kind`);
		A(await page.evaluate(() => !!document.querySelector('.ps-intent') && document.querySelectorAll('.ps-hand .pc-card').length === 5 && document.querySelectorAll('.ps-hand .pc-art svg, .ps-hand .pc-art img').length === 5 && !!document.querySelector('.ps-energy')), `[${name}] the fight shows the enemy's intent, your 5 cards and your energy`);
		// play a card that needs no target choice, by this input alone
		const before = await page.evaluate(() => window.__pokespire.record().acts.length);
		A(await pick('.b-hand:not(:disabled)'), `[${name}] (${how}) plays a card`);
		A(await waitFor(() => page.evaluate((b) => window.__pokespire.record().acts.length > b, before), 4000), `[${name}] the card was played (the record grew)`);
		A(await page.evaluate(() => !!document.querySelector('.ps-unit.side-you.fx-lunge') || !!document.querySelector('.ps-unit.fx-hit .ps-float.dmg') || !!document.querySelector('.ps-unit.fx-block')), `[${name}] playing it is shown: the Pokémon lunges (a hit flashes with its damage, Block glows)`);
		// end the turn: V / Y (or the button, by touch)
		const round = (await view()).combat.round;
		if (how === 'touch') await tap('.b-end'); else await press('context');
		A(await waitFor(async () => { const v = await view(); return v.phase !== 'combat' || v.combat.round > round; }, 4000), `[${name}] (${how}) ends the turn${how === 'touch' ? '' : ' with ' + (how === 'key' ? 'V' : 'Y')}`);
		// the rest of the fight is played by the game's plain player through the page's own act() (the run is never edited:
		// its record must replay to this very state)
		const autoFight = () => page.evaluate(async () => { const { choose } = await import('/pokespire/js/autoplay.js'); const P = window.__pokespire; for (let i = 0; i < 400 && P.run().phase === 'combat'; i++) P.act({ t: 'fight', a: choose(P.run().combat) }); });
		await autoFight();
		// (a first fight is lost now and then: the keyboard / controller / touch checks above are done, so take another seed
		// to the same point through the page's own act())
		for (let k = 1; k <= 8 && (await phase()) !== 'reward'; k++) {
			await page.goto(`http://localhost:${PORT}/pokespire/?seed=uitest-${name}-${k}`, { waitUntil: 'domcontentloaded' });
			await ready();
			await page.evaluate(async () => { const P = window.__pokespire; await P.newRun('kanto'); P.act({ t: 'pick', i: 0 }); P.act(P.legal().find((a) => a.t === 'go')); });
			await autoFight();
		}
		A((await phase()) === 'reward', `[${name}] the fight is won: the reward screen`, await phase());
		await shot('5_reward');
		A(await page.evaluate(() => document.querySelectorAll('.b-take').length === 3 && !!document.querySelector('.b-catch')), `[${name}] it offers 3 cards, or catching the wild Pokémon`);
		A(await pick('.b-catch'), `[${name}] (${how}) catches it`);
		A(await waitFor(async () => (await view()).team.length === 2, 4000), `[${name}] the team has 2 Pokémon`);
		A(await pick('.b-done'), `[${name}] (${how}) continues`);
		A(await waitFor(async () => (await phase()) === 'map', 4000), `[${name}] back on the map`);
		// a reload resumes on the exact step
		const rec0 = await page.evaluate(() => JSON.stringify(window.__pokespire.record())), run0 = await page.evaluate(() => JSON.stringify(window.__pokespire.run()));
		await page.reload({ waitUntil: 'domcontentloaded' });
		await ready();
		A(await pick('.b-continue'), `[${name}] (${how}) after a reload, Continue is offered`);
		A(await waitFor(async () => (await phase()) === 'map', 5000) && (await page.evaluate(() => JSON.stringify(window.__pokespire.record()))) === rec0 && (await page.evaluate(() => JSON.stringify(window.__pokespire.run()))) === run0, `[${name}] the run resumes on the exact step`);
		// the run is played to its end by a player that never plays a card (it only ends its turns): a guest is told to sign in
		await page.evaluate(() => { const P = window.__pokespire; for (let i = 0; i < 3000 && !['won', 'lost'].includes(P.run().phase); i++) { const L = P.legal(), ph = P.run().phase; P.act(ph === 'combat' ? { t: 'fight', a: { t: 'end' } } : L.find((a) => ['go', 'done', 'leave', 'heal'].includes(a.t)) || L[L.length - 1]); } });
		A((await phase()) === 'lost', `[${name}] losing every Pokémon ends the run`, await phase());
		await shot('6_over');
		A(await waitFor(() => page.evaluate(() => /sign in to earn stars/i.test((document.querySelector('.ps-pay') || {}).textContent || '')), 4000), `[${name}] a guest's end screen says to sign in to earn stars (a guest earns nothing)`);
		A(await page.evaluate(() => window.__pokespire.save.loadRun() === null && window.__pokespire.save.replays().length >= 1 && window.__pokespire.save.replays()[0].seed === window.__pokespire.record().seed), `[${name}] the finished run is off the save and in this device's replays`);
		if (!replayParam) replayParam = await page.evaluate(() => { const r = window.__pokespire.save.replays()[0]; return window.__pokespire.save.replayParam(r.seed, r.campaign, r.acts); });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await ctx.close();
	}

	// ---------------- the replay viewer and clips
	{
		const ctx = await browser.createBrowserContext();
		const page = await ctx.newPage();
		await page.evaluateOnNewDocument(() => { try { if (localStorage.getItem('pokespire_mapfold') == null) localStorage.setItem('pokespire_mapfold', '0'); } catch { /* none */ } });   // (map plan, stage 6: an upright phone begins with the plates folded; this suite reads them open)
		await page.setViewport({ width: 1400, height: 900 });
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.evaluateOnNewDocument(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.goto(`http://localhost:${PORT}/pokespire/?replay=${replayParam}`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		const total = await page.evaluate(() => window.__pokespire.replayTotal);
		A(total > 5 && (await page.evaluate(() => window.__pokespire.replayAt())) === 0 && (await page.evaluate(() => window.__pokespire.view().phase)) === 'starter', `the replay viewer opens the run at its start (${total} moves)`);
		A(await page.evaluate(() => window.__pokespire.legal() === null && [...document.querySelectorAll('.ps-main .btn')].every((b) => b.disabled)), 'a replay is read-only: no game button can be pressed');
		await page.click('.b-rp-step'); await sleep(80); await page.click('.b-rp-step'); await sleep(80);
		A((await page.evaluate(() => window.__pokespire.replayAt())) === 2, 'Step moves one move forward');
		await page.evaluate((t) => window.__pokespire.replayTo(t), total);
		A((await page.evaluate(() => window.__pokespire.view().phase)) === 'lost', 'its last move is the run\'s end');
		await page.evaluate(() => window.__pokespire.replayTo(7));
		await page.click('.b-rp-clip'); await sleep(150);
		const clip = await page.evaluate(() => window.__lastClip);
		A(/[?&]t=7(&|$)/.test(clip || '') && (clip || '').includes('replay='), '"Moment" copies a link to this move (&t=7)', clip);
		await page.goto(clip.replace(/^https?:\/\/[^/]+/, `http://localhost:${PORT}`), { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		A((await page.evaluate(() => window.__pokespire.replayAt())) === 7, 'that link opens the replay at that move');
		A(errors.length === 0, 'the replay viewer has no page errors', errors.slice(0, 3));
		await ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
