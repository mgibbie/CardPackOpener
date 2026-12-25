// Pokespire, P1: THE FIGHT FILLS THE SCREEN (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Fill the screen",
// then "Start building P1"). The fight was in a box about two fifths of the screen, with small Pokemon. Its arena is
// now the whole stage: the scene runs edge to edge, the Pokemon are half as large again, and the top bar, the hand,
// the piles and End turn float on it. The log is a button.
//   - the arena covers the stage, and its scene and effect layers with it;
//   - the Pokemon are 192 across and stand above the hand, never under it;
//   - everything that floats on the scene can still be pressed (a card, End turn, the Log, the top bar's parts);
//   - a plate is a name, health and orbs: a type is its sign alone until its Pokemon is pointed at or chosen;
//   - off the fight nothing changed: the map keeps its log.
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_fullfight_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8685;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p1_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=p1`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);

		// ---- off the fight nothing changed: the map's screen keeps its log, and says which screen it is
		const onMap = await page.evaluate(() => { const s = document.getElementById('stage'), log = document.querySelector('.ps-log'); return { phase: s.dataset.phase, log: !!log && getComputedStyle(log).display !== 'none' && log.offsetHeight > 20, logBtn: !!document.querySelector('.b-log') }; });
		A(onMap.phase === 'map' && !onMap.log && onMap.logBtn, `[${name}] on the map the stage says "map", and (polish 3, stage 5: "Log button everywhere") the log is a Log button there too`, onMap);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene') && document.querySelectorAll('.ps-hand .pc-card').length >= 3), 8000), `[${name}] a fight begins`);
		await sleep(900);   // (the wipe and the entrances are over)

		// ---- the arena is the whole stage, and its layers with it
		const box = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
		const stage = await box('#stage'), arena = await box('.ps-arena');
		const lay = await page.evaluate(() => { const s = document.getElementById('stage'), a = document.querySelector('.ps-arena'), sc = a.querySelector('canvas.ps-scene'), fx = a.querySelector('canvas.ps-fxcanvas'), st = getComputedStyle(a); return { phase: s.dataset.phase, pos: st.position, border: st.borderTopWidth, z: st.zIndex, sw: s.clientWidth, sh: s.clientHeight, scene: sc && [sc.width, sc.height], fx: fx && [fx.width, fx.height], horizon: window.__pokespire.scene().horizon, bg: !!document.querySelector('canvas.ps-stagebg') }; });
		A(lay.phase === 'combat' && lay.pos === 'absolute' && lay.border === '0px' && Math.abs(arena.l - stage.l) < 1.5 && Math.abs(arena.t - stage.t) < 1.5 && Math.abs(arena.w - stage.w) < 2 && Math.abs(arena.h - stage.h) < 2, `[${name}] the arena has no box: it covers the whole stage, edge to edge`, { stage, arena });
		A(!!lay.scene && Math.abs(lay.scene[0] - lay.sw / 2) <= 1 && Math.abs(lay.scene[1] - lay.sh / 2) <= 1 && !!lay.fx && lay.fx[0] === lay.scene[0] && lay.fx[1] === lay.scene[1] && !lay.bg, `[${name}] its scene and its effects are painted over the whole stage (${lay.scene}), and no second scene is drawn behind`, lay);

		// ---- the Pokémon are half as large again, and stand above the hand
		const fighters = await page.evaluate(() => { const hand = document.querySelector('.ps-hand').getBoundingClientRect(), hud = document.querySelector('.ps-hud').getBoundingClientRect(), k = document.getElementById('stage').getBoundingClientRect().width / document.getElementById('stage').offsetWidth; return [...document.querySelectorAll('.ps-arena .ps-unit')].map((u) => { const s = u.querySelector('.ps-uspr'), r = s.getBoundingClientRect(), p = u.querySelector('.ps-plate').getBoundingClientRect(), sh = u.querySelector('.ps-shadow'); return { side: u.classList.contains('side-you') ? 'you' : 'foe', w: s.offsetWidth, h: s.offsetHeight, px: getComputedStyle(s).imageRendering, feet: r.bottom, cx: r.left + r.width / 2, cy: r.top + r.height / 2, handTop: hand.top, hudBottom: hud.bottom, plateTop: p.top, plateBottom: p.bottom, shadow: sh && sh.offsetWidth, scale: k }; }); });
		A(fighters.length >= 2 && fighters.every((f) => [192, 240].includes(f.w) && f.h === f.w &&   /* (polish 4: 240 when few to a side) */ f.px === 'pixelated' && f.shadow === 132), `[${name}] each Pokémon is drawn 192 across (it was 128; 240 with few to a side, polish 4), sharp, on a shadow to match`, fighters.map((f) => [f.side, f.w, f.h]));
		A(fighters.every((f) => f.feet <= f.handTop + 6 * f.scale && f.plateTop >= f.hudBottom - 2 && f.plateBottom <= f.cy), `[${name}] each stands above the hand and its plate sits under the top bar: nothing floats over a Pokémon`, fighters.map((f) => [f.side, Math.round(f.feet), Math.round(f.handTop), Math.round(f.plateTop), Math.round(f.hudBottom)]));
		const you = fighters.find((f) => f.side === 'you'), foe = fighters.find((f) => f.side === 'foe');
		A(name === 'desktop' ? you.cx < foe.cx - 300 * you.scale : foe.cy < you.cy - 200 * you.scale, `[${name}] ${name === 'desktop' ? 'yours stands on the left and the enemy on the right, far apart' : 'the enemy stands above and yours below'}`, [you.cx, foe.cx, you.cy, foe.cy]);
		await shot('1_fight');

		// ---- what floats on the scene can still be pressed
		const taps = await page.evaluate(() => { const hit = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (t === e || e.contains(t)); }; return { card: hit('.ps-hand .ps-cardbtn'), end: hit('.b-end'), log: hit('.b-log'), hud: hit('.ps-hud .ps-tm'), pile: hit('.ps-pile') }; });
		A(taps.card && taps.end && taps.log && taps.hud && taps.pile, `[${name}] a card, End turn, the Log button, the top bar and the piles are all on top of the scene, where a tap reaches them`, taps);
		const played = await page.evaluate(() => { const P = window.__pokespire, b = document.querySelector('.ps-hand .ps-cardbtn:not(:disabled)'), e0 = P.view().combat.units.find((u) => u.side === 'you').energy, h0 = document.querySelectorAll('.ps-hand .pc-card').length; if (!b) return null; b.click(); const chose = !!document.querySelector('.b-target'); if (chose) document.querySelector('.b-target').click(); const v = P.view(); return { phase: v.phase, spent: !v.combat || v.combat.units.find((u) => u.side === 'you').energy < e0 || document.querySelectorAll('.ps-hand .pc-card').length < h0 }; });
		A(!!played && played.spent, `[${name}] and a card pressed is a card played`, played);
		await sleep(900);

		// ---- the log is a button
		if (await page.evaluate(() => window.__pokespire.view().phase === 'combat')) {
			const logOff = await page.evaluate(() => { const l = document.querySelector('.ps-log'); return !!l && getComputedStyle(l).display === 'none' && l.textContent.length > 0; });
			await page.evaluate(() => document.querySelector('.b-log').click());
			const logOn = await page.evaluate(() => { const l = document.querySelector('.ps-loglist'); return l ? { lines: l.children.length, text: l.textContent, back: !!document.querySelector('.b-back') } : null; });
			A(logOff && !!logOn && logOn.lines >= 1 && /chose|road|Map/i.test(logOn.text) && logOn.back, `[${name}] in a fight the log is not on the screen (its words are still in the page); the Log button opens it, with a way back`, logOn);
			await shot('2_log');
			await page.evaluate(() => document.querySelector('.b-back').click());
			A(await page.evaluate(() => !document.querySelector('.ps-loglist')), `[${name}] and Back closes it`);
		} else { A(true, `[${name}] (the fight ended on the card played)`); A(true, `[${name}] (so the log is not checked here)`); }

		// ---- a plate is a name, health and orbs: a type is its sign alone until its Pokémon is chosen or pointed at
		await page.evaluate(() => window.__pokespire.redraw());
		if (await page.evaluate(() => window.__pokespire.view().phase === 'combat')) {
			const plates = await page.evaluate(() => [...document.querySelectorAll('.ps-arena .ps-unit')].map((u) => { const c = u.querySelector('.ps-utypes .ps-type'), i = c && c.querySelector('.ps-ticon'), p = u.querySelector('.ps-plate'), ar = document.querySelector('.ps-arena').getBoundingClientRect(), r = p.getBoundingClientRect(); return { sel: u.classList.contains('sel'), side: u.classList.contains('side-you') ? 'you' : 'foe', font: c && parseFloat(getComputedStyle(c).fontSize), text: c && c.textContent, icon: i && i.offsetWidth, w: p.offsetWidth, name: !!u.querySelector('.ps-uname').textContent, hp: /^\d+\/\d+$/.test(u.querySelector('.ps-hp span').textContent), inArena: r.left >= ar.left && r.right <= ar.right }; }));
			const mine = plates.find((p) => p.side === 'you'), theirs = plates.find((p) => p.side === 'foe');
			A(plates.every((p) => p.name && p.hp && p.icon === 16 && p.text.length > 2 && p.w <= 210 && p.inArena) && theirs.font === 0 && (!mine.sel || mine.font >= 12), `[${name}] every plate has its name and health; the enemy's type is its sign alone (its name is still in the page for a reader), and the Pokémon whose hand is shown has its types written out`, plates);
			if (name === 'desktop') {
				const fr = await box('.ps-unit.side-foe .ps-plate');
				await page.mouse.move(fr.l + fr.w / 2, fr.t + fr.h / 2);
				await sleep(150);
				A(await page.evaluate(() => parseFloat(getComputedStyle(document.querySelector('.ps-unit.side-foe .ps-utypes .ps-type')).fontSize) >= 12), `[${name}] pointed at, the enemy's types are written out too`);
				await page.mouse.move(4, 4);
			}
		} else { A(true, `[${name}] (the fight ended: plates not checked)`); }

		// ---- the place's name sits under the top bar, and nothing spills
		const who = await page.evaluate(() => { const w = document.querySelector('.ps-arena .ps-who'), h = document.querySelector('.ps-hud'); if (!w || !h) return null; const a = w.getBoundingClientRect(), b = h.getBoundingClientRect(); return { under: a.top >= b.bottom - 2, text: w.textContent, spill: document.documentElement.scrollWidth <= innerWidth + 1 }; });
		A(!who || (who.under && who.text.length > 1 && who.spill), `[${name}] the place's name sits under the top bar, not behind it, and nothing spills off the screen`, who);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
