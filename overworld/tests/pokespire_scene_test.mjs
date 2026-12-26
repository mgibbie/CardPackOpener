// Pokespire, G3: A BATTLEFIELD WITH DEPTH (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner, 2026-12-14: "Start building G3").
// A fight's backdrop was one flat vector picture. Each land is now a small pixel scene in layers (pokespire/js/
// scenery.js) that drift at different speeds, with something alive in it, lit by the hour of the run and the weather;
// a Gym's room takes its type's colour.
//   - node: a scene for every land, made from a seed, all of it whole pixels inside its sheet; the hours; the light;
//   - page: one canvas under the Pokemon at the sprites' pixel size, fully painted, alive (it moves), painted again
//     only when the place changes, lit at night and in rain, the Pokemon lit with it, still under "reduce motion".
// View only: the page draws VIEWS (as a spectator's screen does); the run itself is never edited.
//
//   node overworld/tests/pokespire_scene_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8679;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(60); } return false; }

// ---------------------------------------------------------------- node: the pure half
const S = await import('../../pokespire/js/scenery.js');
{
	const W = 684, H = 181, isHex = (c) => /^#[0-9a-f]{6}$/.test(c);
	const scenes = Object.fromEntries(S.LANDS.map((l) => [l, S.sceneOf(l, 'kanto:0:1', W, H, {})]));
	// (the lands the game's places use: every one a stop can name has a scene of its own)
	const themes = fs.readFileSync(path.join(ROOT, 'pokespire/js/themes.js'), 'utf8'), named = [...new Set([...themes.matchAll(/T\('[^']*', '([a-z]+)'\)/g)].map((m) => m[1]).concat(['arena']))];
	A(S.LANDS.length === 19 && named.length >= 10 && named.every((l) => S.LANDS.includes(l)), 'each of the 19 lands has a scene, and every land a place of the game names is one of them', named.filter((l) => !S.LANDS.includes(l)));
	const bad = [];
	for (const [l, sc] of Object.entries(scenes)) {
		const all = sc.layers.flatMap((ly) => ly.rects.map((r) => [r, W + S.MARGIN * 2])).concat(sc.floor.map((r) => [r, W]));
		if (sc.layers.length !== 3 || sc.layers.map((x) => x.depth).join() !== '0,1,2') bad.push(l + ' layers');
		if (sc.bands.length < 4 || !sc.bands.every((b) => isHex(b[2]) && b[1] > 0) || sc.bands[0][0] !== 0 || sc.bands[sc.bands.length - 1][0] + sc.bands[sc.bands.length - 1][1] < sc.horizon) bad.push(l + ' sky');
		for (const [r, wide] of all) if (!(r.length === 5 && r.slice(0, 4).every(Number.isInteger) && isHex(r[4]) && r[0] > -60 && r[0] < wide + 60 && r[1] > -8 && r[1] <= H + 4 && r[2] <= wide + 60 && r[3] <= H + 8)) { bad.push(l + ' rect ' + JSON.stringify(r)); break; }
		if (sc.floor.filter((r) => r[0] === 0 && r[2] === W).reduce((n, r) => n + r[3], 0) < H - sc.horizon) bad.push(l + ' floor has a gap');
		if (!(sc.horizon > H * 0.5 && sc.horizon < H * 0.75) || sc.w !== W || sc.h !== H) bad.push(l + ' horizon');
		if (!sc.life.every((b) => typeof b.kind === 'string' && Number.isFinite(b.x) && Number.isFinite(b.y) && isHex(b.col))) bad.push(l + ' life');
	}
	A(bad.length === 0, 'every scene is three layers over a banded sky and a whole floor, all of it whole pixels in real colours, inside its sheet', bad.slice(0, 4));
	A(new Set(Object.values(scenes).map((sc) => JSON.stringify([sc.bands, sc.layers.map((l) => l.rects.length)]))).size === 19, 'no two lands look the same');
	A(JSON.stringify(S.sceneOf('forest', 'a', W, H, {})) === JSON.stringify(S.sceneOf('forest', 'a', W, H, {})) && JSON.stringify(S.sceneOf('forest', 'a', W, H, {}).layers) !== JSON.stringify(S.sceneOf('forest', 'b', W, H, {}).layers), 'a scene comes from its seed: the same place is the same scene (on the page, for a spectator, in a test), another floor another');
	A(S.sceneOf('nope', 'a', W, H, {}).land === 'meadow' && S.sceneOf('constructor', 'a', W, H, {}).land === 'meadow' && S.recipeOf('__proto__') === S.recipeOf('meadow') && S.coloursOf('nope') === S.LAND.meadow, 'a land that is not one is a meadow (and a made-up name finds nothing odd)');
	A(S.DRIFT[0] < S.DRIFT[1] && S.DRIFT[1] < S.DRIFT[2] && S.DRIFT[2] <= S.MARGIN && scenes.forest.layers.map((l) => l.drift).join() === S.DRIFT.join(), 'the far layer drifts least and the near one most, and none further than its sheet\'s margin');
	A(scenes.forest.life.some((b) => b.kind === 'clouds') && scenes.sea.life.some((b) => b.kind === 'glints') && scenes.volcano.life.some((b) => b.kind === 'embers') && scenes.arena.life.some((b) => b.kind === 'torches') && scenes.citynight.life.filter((b) => b.kind === 'stars').length >= 20, 'something lives in a land: clouds over a forest, glints on the sea, embers over a volcano, torches in an arena, stars over a city at night');
	// a Gym's room
	const plain = S.sceneOf('arena', 'g', W, H, {}), fire = S.sceneOf('arena', 'g', W, H, { tint: '#ee8130' }), water = S.sceneOf('arena', 'g', W, H, { tint: '#6390f0' });
	A(JSON.stringify(plain.layers) !== JSON.stringify(fire.layers) && JSON.stringify(fire.layers) !== JSON.stringify(water.layers) && fire.layers[1].rects.some((r) => r[4] === '#ee8130') && fire.floor.length > plain.floor.length && fire.key !== plain.key && JSON.stringify(S.sceneOf('arena', 'g', W, H, { tint: 'red; drop' })) === JSON.stringify(plain), 'a Gym\'s room takes its type\'s colour (its banners, its stands, lines on its floor); a colour that is not one is ignored');
	// the hour, and the light
	A([0, 1, 2, 3, 4, 5, 6, 7, 8].map(S.hourOf).join() === 'day,day,day,dusk,night,night,dawn,day,day' && S.hourOf(-1) === 'day' && S.hourOf(undefined) === 'day', 'the hour turns as the run goes on: three floors of day, a dusk, two nights, a dawn');
	const day = S.lightOf('forest', 'day', null), night = S.lightOf('forest', 'night', null), dusk = S.lightOf('forest', 'dusk', null), cave = S.lightOf('cave', 'night', null), rain = S.lightOf('forest', 'day', 'rain'), both = S.lightOf('forest', 'night', 'rain');
	A(day.alpha === 0 && day.mons === '' && night.alpha > dusk.alpha && dusk.alpha > 0 && /brightness\(\.8\)/.test(night.mons) && /sepia/.test(dusk.mons) && cave.alpha === 0 && cave.hour === 'day' && rain.alpha > 0 && /brightness/.test(rain.mons) && both.alpha > night.alpha && both.alpha <= 0.5 && [day, night, dusk, rain, both].every((l) => isHex(l.veil)), 'day is unlit; dusk is warm and night dark (the Pokémon with it); underground the hour does nothing; rain dims a day, and a night more, but never past half', { night, both });
	A(S.sceneOf('forest', 'a', W, H, { hour: 'night' }).life.some((b) => b.kind === 'stars') && !S.sceneOf('forest', 'a', W, H, { hour: 'day' }).life.some((b) => b.kind === 'stars') && !S.sceneOf('cave', 'a', W, H, { hour: 'night' }).life.some((b) => b.kind === 'stars'), 'at night the stars come out over a forest, not by day, and never in a cave');
	const L = new S.SceneLayer(null);
	A(L.show(null, { land: 'forest' }) === null && L.stats().frames === 0 && !L.stats().running, 'with no page the layer does nothing and does not fail');
	const src = fs.readFileSync(path.join(ROOT, 'pokespire/js/scenery.js'), 'utf8');
	A(!/\bMath\.random\b|Date\.now|setInterval/.test(src) && !/from '\.\/(combat|run)\.js'/.test(src) && S.SCENE_FPS === 10, 'nothing in it is left to chance or the clock (scenes are seeded), it never touches a fight or a run, and it redraws 10 times a second');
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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `g3_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=g3`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		// (M0: the fight's scene goes over to the graphics chip a moment after the page is up. Everything below is about ONE
		//  scene, so it waits for that first: whichever canvas the scene ends on, it is on it for the whole test.)
		await page.evaluate(() => window.__pokespire.stageReady());
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		// ---- the place behind a screen that is not a fight: the land's own scene, under everything
		// (P8: looked at on the starters' screen. The map is its own land over the whole stage now, with none behind it.)
		A(await waitFor(() => page.evaluate(() => !!document.querySelector('#stage > canvas.ps-stagebg') && !!document.querySelector('.b-pick')), 3000), `[${name}] behind the starters' screen the land is drawn`);
		const bg = await page.evaluate(() => { const c = document.querySelector('#stage > canvas.ps-stagebg'), st = getComputedStyle(c), s = document.getElementById('stage'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let clear = 0; for (let i = 3; i < d.length; i += 4) if (d[i] < 255) clear++; const b = window.__pokespire.backdrop(), btn = document.querySelector('.b-pick').getBoundingClientRect(), top = document.elementFromPoint(btn.left + btn.width / 2, btn.top + btn.height / 2); return { n: document.querySelectorAll('canvas.ps-stagebg').length, w: c.width, cw: s.clientWidth, pe: st.pointerEvents, z: st.zIndex, op: +st.opacity, px: st.imageRendering, hidden: c.getAttribute('aria-hidden'), clear, land: b.land, fps: b.fps, top: !!top && !!top.closest('.b-pick') }; });
		A(bg.n === 1 && Math.abs(bg.w - bg.cw / 2) <= 1 && bg.pe === 'none' && bg.z === '-1' && bg.op === 1 && bg.px === 'pixelated' && bg.hidden === 'true' && bg.clear === 0 && bg.land === 'meadow' && bg.fps <= 5 && bg.top, `[${name}] one canvas, the meadow you set out in (Kanto's Route 1), wholly painted, under everything: it takes no tap and Choose is still what is pressed`, bg);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		A(await page.evaluate(() => !document.querySelector('canvas.ps-scene') && window.__pokespire.scene().frames === 0), `[${name}] on the map there is no scene yet and nothing runs`);
		A(await waitFor(() => page.evaluate(() => !document.querySelector('canvas.ps-stagebg') && !!document.querySelector('.ps-map canvas.ps-mapscene')), 3000), `[${name}] and the map is its own land: none is drawn behind it`);
		await page.evaluate(() => { const Q = window.__pokespire; Q.act(Q.legal().find((a) => a.t === 'go')); });
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene')), 8000), `[${name}] a fight begins, with a scene`);
		A(await page.evaluate(() => !document.querySelector('canvas.ps-stagebg')) && await waitFor(() => page.evaluate(() => !window.__pokespire.backdrop().running), 3000), `[${name}] a fight has its own scene in its arena: none is drawn behind it, and the one behind the map has stopped`);
		const draw = (edit) => page.evaluate((src) => { const Q = window.__pokespire; const v = JSON.parse(JSON.stringify(Q.view())); new Function('v', src)(v); Q.draw(v); return true; }, edit);
		const sc = () => page.evaluate(() => window.__pokespire.scene());
		// (how much of the canvas is painted, and a number that changes when any pixel does)
		// (M0: read through the game: the scene may be on the graphics chip's canvas, which has no 2D picture to read)
		const ink = () => page.evaluate(() => { const c = document.querySelector('canvas.ps-scene'), d = window.__pokespire.scenePixels().data; let clear = 0, sum = 0; for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 255) clear++; sum = (sum + d[i] * 3 + d[i + 1] * 5 + d[i + 2] * 7 + (i & 1023)) % 1000000007; } return { clear, sum, mid: [...d.slice((Math.floor(c.height * 0.3) * c.width + Math.floor(c.width / 2)) * 4, (Math.floor(c.height * 0.3) * c.width + Math.floor(c.width / 2)) * 4 + 3)] }; });

		// ---- the canvas: one, under everything, at the sprites' pixel size, wholly painted
		const lay = await page.evaluate(() => { const ar = document.querySelector('.ps-arena'), cs = ar.querySelectorAll('canvas.ps-scene'), c = cs[0], kids = [...ar.children], st = getComputedStyle(c), a = ar.getBoundingClientRect(), r = c.getBoundingClientRect(); const u = ar.querySelector('.ps-unit .ps-uspr').getBoundingClientRect(), top = document.elementFromPoint(u.left + u.width / 2, u.top + u.height / 2); return { n: cs.length, all: document.querySelectorAll('canvas.ps-scene').length, w: c.width, h: c.height, cw: ar.clientWidth, ch: ar.clientHeight, at: kids.indexOf(c), svg: kids.indexOf(ar.querySelector('svg.ps-backdrop')), unit: kids.findIndex((k) => k.querySelector && k.querySelector('.ps-unit')), fx: kids.indexOf(ar.querySelector('canvas.ps-fxcanvas')), pe: st.pointerEvents, px: st.imageRendering, hidden: c.getAttribute('aria-hidden'), covers: r.left >= a.left - 1 && r.right <= a.right + 1 && r.width > a.width * 0.97, overSprite: top && top.tagName }; });
		A(!!lay && lay.n === 1 && lay.all === 1 && Math.abs(lay.w - lay.cw / 2) <= 1 && Math.abs(lay.h - lay.ch / 2) <= 1 && lay.pe === 'none' && lay.px === 'pixelated' && lay.hidden === 'true' && lay.covers, `[${name}] one canvas covers the arena at half the stage's size (the sprites' pixels); it takes no tap and no reader hears it`, lay);
		A(lay.svg === 0 && lay.at === 1 && lay.at < lay.unit && lay.at < lay.fx && lay.overSprite !== 'CANVAS', `[${name}] it lies right over the old backdrop and under everything else: the Pokémon, the weather, the effects`, lay);
		let s0 = await sc(), i0 = await ink();
		A(s0.land === 'meadow' && s0.w === lay.w && s0.h === lay.h && s0.rects > 500 && s0.life >= 3 && s0.painted === 1 && s0.horizon > s0.h * 0.5 && i0.clear === 0, `[${name}] Route 1: a meadow scene, its ${s0.rects} pieces painted once, and not one pixel of the canvas left clear`, { s0, clear: i0.clear });
		await shot('1_forest');

		// ---- it is alive: frames pass and the picture changes, without being painted again
		A(await waitFor(async () => (await sc()).frames >= s0.frames + 12, 4000), `[${name}] it keeps drawing (10 frames a second)`);
		const i1 = await ink(), s1 = await sc();
		A(i1.sum !== i0.sum && s1.painted === 1 && s1.running && i1.clear === 0, `[${name}] the picture has moved (drift, clouds), with nothing painted again and no gap opening at an edge`, { a: i0.sum, b: i1.sum });
		const fps = await (async () => { const a = (await sc()).frames; await sleep(1000); return (await sc()).frames - a; })();
		A(fps >= 5 && fps <= 13, `[${name}] at about 10 frames a second, not 60 (${fps} in a second)`, fps);

		// ---- drawn again as the fight goes on: the same scene, not painted again
		await draw('');
		await draw(`const foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp = Math.max(1, foe.hp - 3);`);
		let s = await sc();
		A(s.painted === 1 && s.key === s0.key && await page.evaluate(() => document.querySelectorAll('canvas.ps-scene').length === 1 && document.querySelector('.ps-arena').children[1].classList.contains('ps-scene')), `[${name}] each frame of the fight keeps the one canvas and the one painting`, s.painted);

		// ---- the hour: night falls on a later floor, on the scene and on the Pokémon in it
		await draw(`v.floor = 4;`);
		s = await sc();
		const nightInk = await ink();
		const lit = await page.evaluate(() => { const ar = document.querySelector('.ps-arena'); return { hour: ar.dataset.hour, v: ar.style.getPropertyValue('--g3-light'), mon: getComputedStyle(ar.querySelector('.ps-unit .ps-mon')).filter, plate: getComputedStyle(ar.querySelector('.ps-plate')).filter }; });
		A(s.hour === 'night' && s.alpha > 0.3 && s.key !== s0.key && s.painted === 2 && lit.hour === 'night' && /brightness\(0?\.8\)/.test(lit.mon) && lit.plate === 'none' && (nightInk.mid[0] + nightInk.mid[1] + nightInk.mid[2]) < (i0.mid[0] + i0.mid[1] + i0.mid[2]) - 60 && nightInk.clear === 0, `[${name}] on floor 4 it is night: the sky is dark, the Pokémon are dimmed with it, and their plates stay as bright as ever`, { s: [s.hour, s.alpha], lit, mid: [i0.mid, nightInk.mid] });
		await shot('2_night');
		await draw(`v.floor = 3;`);
		s = await sc();
		A(s.hour === 'dusk' && /sepia/.test(s.mons) && await page.evaluate(() => document.querySelector('.ps-arena').dataset.hour === 'dusk'), `[${name}] on floor 3 it is dusk, warm`, [s.hour, s.mons]);
		await shot('3_dusk');

		// ---- the weather lights it too, with the place unchanged
		await draw(`v.floor = 0;`);
		const dry = await sc();
		await draw(`v.floor = 0; v.combat.field = Object.assign({}, v.combat.field, { weather: 'rain' });`);
		s = await sc();
		A(dry.alpha === 0 && dry.mons === '' && s.alpha > 0 && s.key === dry.key && s.painted === dry.painted && /brightness/.test(s.mons), `[${name}] rain dims the same scene and the Pokémon in it, without painting it again`, [dry.alpha, s.alpha, s.mons]);
		await draw(`v.floor = 0;`);

		// ---- a Gym's room in its type's colour
		await draw(`v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)';`);
		const rock = await sc(), rockInk = await ink();
		await draw(`v.fight.type = 'gym'; v.fight.who = 'Gym Leader Misty (Water)';`);
		const water = await sc(), waterInk = await ink();
		A(rock.land === 'arena' && water.land === 'arena' && rock.key !== water.key && rockInk.sum !== waterInk.sum && rock.hour === 'day' && rockInk.clear === 0 && waterInk.clear === 0 && rock.life >= 2, `[${name}] a Gym is fought in an arena, in its type's colour: Brock's room is not Misty's; indoors the hour does nothing`, [rock.key, water.key]);
		await shot('4_gym');
		await page.evaluate(() => window.__pokespire.redraw());

		// ---- nothing is in a tap's way, and the fight is still yours
		A(await page.evaluate(() => { const Q = window.__pokespire, c = document.querySelector('canvas.ps-scene'), r = c.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height * 0.3); return top !== c && Q.legal().length > 0 && Q.view().phase === 'combat' && document.documentElement.scrollWidth <= innerWidth + 1; }), `[${name}] the scene never takes a tap, the fight is still yours to play, and nothing spills off the screen`);

		// ---- reduce motion: painted, lit, and left alone
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
		await sleep(250);
		await draw(`v.floor = 4;`);
		const a0 = await sc(), ia = await ink();
		await sleep(700);
		const a1 = await sc(), ib = await ink();
		A(a0.still && !a1.running && a1.frames === a0.frames && ia.sum === ib.sum && ia.clear === 0 && a1.hour === 'night' && await page.evaluate(() => getComputedStyle(document.querySelector('canvas.ps-scene')).display !== 'none'), `[${name}] with "reduce motion" the scene is painted and lit but does not move, and no timer runs`, [a0.frames, a1.frames]);
		await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'no-preference' }]);
		await sleep(250);
		A(await waitFor(async () => { const z = await sc(); return !z.still && z.frames > a1.frames; }, 3000), `[${name}] turned back off, it moves again`);

		// ---- leaving the fight: it stops
		await page.evaluate(() => window.__pokespire.redraw());
		await draw(`v.phase = 'map'; v.combat = null; v.fight = null;`);
		A(await waitFor(async () => !(await sc()).running, 3000) && await page.evaluate(() => !document.querySelector('canvas.ps-scene')), `[${name}] off the fight's screen the scene is gone and its timer stops`);
		await page.evaluate(() => window.__pokespire.redraw());
		A(await waitFor(async () => (await sc()).running, 3000), `[${name}] back in the fight it runs again`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
