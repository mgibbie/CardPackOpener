// Pokespire, M2: LIGHT (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M2").
// On the forest (the slice), the scene that M1 made a space is now lit: there is a sun or a moon in its sky by the hour
// of the run, and everything answers to it (pokespire/js/stagelight.js, stage3d.js).
//   - no page: the four hours; lighting a shape from its own pixels (brighter toward the sun, a bright edge on that
//     side and on top, nothing made where there was nothing); a shadow's shape and where it lies on the ground;
//   - in a forest fight, wide screen and phone: by day, at dusk, at night and at dawn the picture is what that hour
//     should be (dark and blue at night, warm at dusk, the ground brighter on the sun's side, the sun or moon in the
//     sky where the sums put it); a Pokemon on the ground throws a shadow away from the sun, longer when the sun is
//     low, and stands on the ground without its disc; shafts and mist; the weather's veil still falls;
//   - it is painted once per hour, costs little, holds on Still, and with the light off is the scene M1 left.
//
//   node overworld/tests/pokespire_light_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8697;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- no page
const SL = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/stagelight.js')).href);
const M = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/stage3d.js')).href);
{
	const L = SL.LIGHTS, luma = (hx) => { const n = parseInt(hx.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
	A(Object.keys(L).join() === 'day,dusk,night,dawn' && SL.lightFor('noon') === L.day && Object.values(L).every((x) => Math.abs(x.sunX) <= 0.4 && x.side > 0 && x.rim > x.side && x.shadow.len > 0 && x.shadow.alpha > 0.1 && x.shadow.alpha < 0.5), 'four hours of light, each with a sun or moon that stays between the two sides of a fight, a lit side, a brighter edge and a shadow');
	A(L.day.amb === '#ffffff' && L.day.disc === null && L.day.glow === 0 && luma(L.night.amb) < luma(L.dusk.amb) && luma(L.dusk.amb) < 255 && luma(L.night.sky) < 100, 'by day the light is white and the sun is too high to be seen; dusk is dimmer and night is dark');
	A(L.dusk.sunX > 0 && L.dawn.sunX < 0 && L.dusk.sunY < 0.2 && L.dawn.sunY < 0.2 && L.night.sunY > 0.5 && L.dusk.disc && L.dawn.disc && L.night.disc, 'the sun sets on one side and rises on the other, low; the moon rides high');
	A(L.dusk.shadow.len > L.dawn.shadow.len * 0.99 && L.dawn.shadow.len > L.night.shadow.len && L.night.shadow.len > L.day.shadow.len && L.dusk.shadow.len >= 3 * L.day.shadow.len, 'shadows are short by day, longer under the moon, and longest when the sun is low', Object.entries(L).map(([k, v]) => [k, v.shadow.len]));
	A(L.night.shafts === 0 && L.day.shafts > 0 && L.dusk.shafts > L.day.shafts && L.day.mist < L.night.mist && SL.SHAFT_LANDS.includes('forest'), 'shafts of light by day and stronger at dusk, none at night; mist thin by day and thick at the cool hours');

	// lighting a shape from its own pixels: a grey block, 7 wide and 3 tall, in the middle of a clear sheet 9 by 5
	const block = () => { const d = new Uint8ClampedArray(9 * 5 * 4); for (let y = 1; y <= 3; y++) for (let x = 1; x <= 7; x++) d.set([120, 120, 120, 255], (y * 9 + x) * 4); return d; };
	const px = (d, x, y) => [...d.slice((y * 9 + x) * 4, (y * 9 + x) * 4 + 4)];
	const fromLeft = SL.lightPixels(block(), 9, 5, { ...L.dusk, sunX: -0.4 }), fromRight = SL.lightPixels(block(), 9, 5, L.dusk);
	A(px(fromLeft, 1, 2)[0] > px(fromLeft, 4, 2)[0] && px(fromLeft, 4, 2)[0] > px(fromLeft, 7, 2)[0] && px(fromLeft, 7, 2)[0] < 120 && px(fromLeft, 1, 2)[0] > 150, 'lit from the left, a shape is brightest at its left end, plain in the middle and darkened at its right end', [px(fromLeft, 1, 2), px(fromLeft, 4, 2), px(fromLeft, 7, 2)]);
	A(px(fromRight, 7, 2)[0] > px(fromRight, 4, 2)[0] && px(fromRight, 4, 2)[0] > px(fromRight, 1, 2)[0] && JSON.stringify(px(fromRight, 7, 2)) === JSON.stringify(px(fromLeft, 1, 2)), 'and lit from the right it is the mirror of that');
	A(px(fromLeft, 4, 1)[0] > px(fromLeft, 4, 2)[0] && px(fromLeft, 4, 3)[0] === px(fromLeft, 4, 2)[0], 'the top of a shape catches the light too; its underside does not', [px(fromLeft, 4, 1), px(fromLeft, 4, 2), px(fromLeft, 4, 3)]);
	A(px(fromLeft, 1, 2)[0] > px(fromLeft, 1, 2)[2] && px(fromLeft, 1, 2)[3] === 255 && px(fromLeft, 0, 2)[3] === 0 && px(fromLeft, 4, 0).every((v) => v === 0), 'the lit edge takes the light\'s own colour (warm at dusk), and nothing is made where there was nothing', px(fromLeft, 1, 2));
	const faint = SL.lightPixels(block(), 9, 5, { ...L.dusk, sunX: -0.4 }, 0.5);
	A(px(faint, 1, 2)[0] < px(fromLeft, 1, 2)[0] && px(faint, 1, 2)[0] > 120, 'a far land takes less of it');
	// a shadow's shape
	const sh = SL.shadePixels(block(), 9, 5);
	A(px(sh, 4, 2).join() === '0,0,0,255' && px(sh, 1, 1)[3] > 60 && px(sh, 1, 1)[3] < 255 && px(sh, 0, 0)[3] > 0 && px(sh, 0, 0)[3] < 80 && sh.every((v, i) => i % 4 === 3 || v === 0), 'what throws a shadow, as the shadow: its own shape, all black, soft at its edges', [px(sh, 4, 2), px(sh, 1, 1), px(sh, 0, 0)]);
	// where a shadow lies
	const day = SL.shadowCorners(0, -600, 40, 96, L.day), dusk = SL.shadowCorners(0, -600, 40, 96, L.dusk), dawn = SL.shadowCorners(0, -600, 40, 96, L.dawn);
	const side = (q) => (q[2][0] + q[3][0]) / 2, tipZ = (q) => q[2][1];
	A(day[0].join() === '-40,-600' && day[1].join() === '40,-600' && tipZ(day) > -600 && tipZ(dusk) > tipZ(day) && side(dusk) < 0 && side(dawn) > 0 && side(day) > 0 && Math.abs(side(dusk)) > Math.abs(side(day)) * 2, 'a shadow starts at the feet and runs toward the camera and away from the sun: to the left at dusk, to the right at dawn, and much farther than by day', { day, dusk });
	A(SL.shadowCorners(0, -60, 10, 400, L.dusk)[2][1] === -24 && Math.abs(side(SL.shadowCorners(0, -60, 10, 400, L.dusk))) < Math.abs(-L.dusk.sunX * 400 * L.dusk.shadow.len), 'and one that would reach the camera stops short of it, cut on its own line');
	const at = SL.discAt(L.dusk, 700, 279), moon = SL.discAt(L.night, 700, 279);
	A(at.x > 350 && at.x < 700 * 0.72 && at.y < 279 && at.y > 279 - 60 && moon.y < 279 - 120 && moon.x > 700 * 0.28 && moon.x < 350, 'the setting sun is in the picture just over the horizon, and the moon high in the sky', { at, moon });
	A(SL.tintHex('#ffffff', '#56669e') === '#56669e' && SL.tintHex('#808080', '#ffffff') === '#808080' && SL.mixHex('#000000', '#ffffff', 0.5) === '#808080', 'a white thing in coloured light is that colour');
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--enable-unsafe-swiftshader'] });
try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=m2&stage=3d`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.stageReady());
		// (a run of rules 31: its first fight is in Viridian Forest; since rules 32 Kanto sets out on Route 1, a meadow)
		await page.evaluate(async () => { await window.__pokespire.newRun('kanto'); window.__pokespire.run().rev = 31; });
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene')), 8000);
		await sleep(900);
		const sc = () => page.evaluate(() => window.__pokespire.scene());
		// (the scene held at one moment, the camera at rest, so two pictures differ only by what the test changed)
		await page.evaluate(() => { const P = window.__pokespire; P.setQuality('still'); P.stageAt(0); P.stageHold(0); });
		const FLOOR = { day: 0, dusk: 3, night: 4, dawn: 6 };
		/** Draw the fight at an hour (and a weather), wait for the scene and its shadows, and measure the picture. */
		const at = async (hour, extra = '') => {
			await page.evaluate(({ fl, extra }) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = fl; new Function('v', extra)(v); P.draw(v); }, { fl: FLOOR[hour], extra });
			await waitFor(async () => { const s = await sc(); return s.hour === hour && s.light && s.light.shadows.length > 0; }, 4000);
			await sleep(150);
			return page.evaluate((hour) => {
				const P = window.__pokespire; P.stageHold(0); const s = P.scene(), p = P.scenePixels(), w = p.w, h = p.h, g = s.horizon;
				window.__m2 = window.__m2 || {}; window.__m2[hour] = p;
				const mean = (x0, y0, x1, y1) => { let r = 0, gg = 0, b = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * w + x) * 4; r += p.data[i]; gg += p.data[i + 1]; b += p.data[i + 2]; n++; } return [r / n, gg / n, b / n]; };
				const lum = (c) => c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11;
				const all = mean(0, 0, w, h), sky = mean(0, 2, w, Math.floor(g * 0.3)), band = [g + Math.round((h - g) * 0.62), g + Math.round((h - g) * 0.74)];
				let clear = 0; for (let i = 3; i < p.data.length; i += 4) if (p.data[i] < 255) clear++;
				return { hour: s.hour, light: s.light, calls: s.calls, painted: s.painted, alpha: s.alpha, w, h, g, clear, lum: lum(all), sky, skyLum: lum(sky), warm: all[0] / Math.max(1, all[2]), left: lum(mean(0, band[0], Math.floor(w / 7), band[1])), right: lum(mean(w - Math.floor(w / 7), band[0], w, band[1])) };
			}, hour);
		};
		const day = await at('day');
		const dom = () => page.evaluate(() => { const ar = document.querySelector('.ps-arena'); return { lit: ar.classList.contains('lit3d'), units: [...ar.querySelectorAll('.ps-unit')].map((u) => ({ side: u.classList.contains('side-you') ? 'you' : 'foe', grounded: u.classList.contains('grounded'), disc: getComputedStyle(u.querySelector('.ps-platform')).visibility, blob: !!u.querySelector('.ps-shadow') && getComputedStyle(u.querySelector('.ps-shadow')).visibility })) }; });
		const d0 = await dom(), grounded = d0.units.filter((u) => u.grounded).length;

		// ---- by day
		A(day.hour === 'day' && day.light && day.light.hour === 'day' && !day.light.disc && day.light.shafts === 4 && day.light.mist && day.light.veil === 0 && day.clear === 0, `[${name}] by day the forest is lit: four shafts of light, a thin mist, no veil over it, the sun too high to see`, day.light);
		A(grounded >= 1 && day.light.shadows.length === grounded && day.light.units === d0.units.length && (name !== 'desktop' || grounded === 2), `[${name}] each Pokémon that stands on the ground throws a shadow (${day.light.shadows.length} of ${d0.units.length})`, { shadows: day.light.shadows.length, units: d0.units });
		A(d0.lit && d0.units.every((u) => (u.grounded ? u.disc === 'hidden' : u.disc === 'visible') && u.blob === 'visible'), `[${name}] and stands on the ground itself: the disc under it is gone, the dark patch at its feet is kept${grounded < d0.units.length ? ' (the enemy, up on its platform, keeps its disc)' : ''}`, d0);

		// ---- the hours
		const dusk = await at('dusk'), night = await at('night'), dawn = await at('dawn');
		A(night.lum < day.lum * 0.62 && night.skyLum < day.skyLum * 0.5 && night.sky[2] > night.sky[0] * 1.3 && night.light.disc && night.light.shafts === 0, `[${name}] at night the picture is dark and blue (${Math.round(night.lum)} against the day's ${Math.round(day.lum)}), the moon is out, and no shafts fall`, { night: night.lum, day: day.lum, sky: night.sky });
		A(dusk.warm > day.warm * 1.2 && dawn.warm > day.warm * 1.05 && dusk.lum < day.lum && dusk.lum > night.lum && dusk.light.disc && dawn.light.disc, `[${name}] dusk is warm and dimmer than day; dawn is warm too, and both show the sun`, { day: day.warm, dusk: dusk.warm, dawn: dawn.warm });
		A(dusk.right > dusk.left * 1.08 && dawn.left > dawn.right * 1.08 && Math.abs(day.left - day.right) < Math.abs(dusk.right - dusk.left) / 3, `[${name}] the ground is brighter on the sun's side: the right at dusk, the left at dawn, and evenly lit by day`, { dusk: [dusk.left, dusk.right], dawn: [dawn.left, dawn.right], day: [day.left, day.right] });
		const discs = await page.evaluate((LS) => { const out = {}; for (const hr of ['dusk', 'night', 'dawn']) { const p = window.__m2[hr], L = LS[hr], x = Math.round(p.w * (0.5 + 0.42 * L.sunX)); const g = Math.round(p.h * 0.62), y = Math.round(g - L.sunY * g * 0.86); let best = 0; for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) { const i = ((y + dy) * p.w + x + dx) * 4, v = p.data[i] + p.data[i + 1] + p.data[i + 2]; if (v > best) best = v; } out[hr] = { x, y, best }; } return out; }, SL.LIGHTS);
		A(Object.values(discs).every((d) => d.best > 600), `[${name}] the sun and the moon are in the sky where the sums put them, bright (a low sun may stand partly behind the trees)`, discs);
		A([dusk, night, dawn].every((x) => x.light.veil === 0 && x.clear === 0) && night.alpha > 0.3, `[${name}] the hour is in the light itself now, not a veil laid over the picture (the flat scene's night veil was ${night.alpha})`);
		if (SHOTS) for (const hr of ['day', 'dusk', 'night', 'dawn']) { await at(hr); await page.screenshot({ path: path.join(SHOTS, `m2_${name}_${hr}.png`) }); }

		// ---- the shadows: away from the sun, longer when it is low, and truly in the picture
		const reach = (x) => { const q = x.light.shadows[0].corners; return { side: (q[2][0] + q[3][0]) / 2 - (q[0][0] + q[1][0]) / 2, fwd: q[2][1] - q[0][1] }; };
		const rDay = reach(day), rDusk = reach(await at('dusk')), rDawn = reach(await at('dawn'));
		A(rDusk.side < 0 && rDawn.side > 0 && rDusk.fwd > rDay.fwd * 2 && rDawn.fwd > rDay.fwd * 2 && rDay.fwd > 0, `[${name}] a shadow runs toward the camera and away from the sun: left at dusk, right at dawn, and over twice as far as by day`, { rDay, rDusk, rDawn });
		await at('dusk');
		const withShadow = await page.evaluate(() => { const p = window.__pokespire.scenePixels(); window.__m2.on = p; return true; });
		await page.evaluate(() => window.__pokespire.stageFx({ shadows: false })); await sleep(250);
		const cmp = await page.evaluate(() => { const P = window.__pokespire; P.stageHold(0); const off = P.scenePixels(), on = window.__m2.on, s = P.scene(); let n = 0, darker = 0; for (let i = 0; i < on.data.length; i += 4) { const a = on.data[i] + on.data[i + 1] + on.data[i + 2], b = off.data[i] + off.data[i + 1] + off.data[i + 2]; if (Math.abs(a - b) > 9) { n++; if (a < b) darker++; } } return { n, darker, shadows: s.light.shadows.length }; });
		A(withShadow && cmp.shadows === 0 && cmp.n > 150 && cmp.darker === cmp.n, `[${name}] and it is in the picture: ${cmp.n} pixels of ground are darker with the shadows than without, and none lighter`, cmp);
		await page.evaluate(() => window.__pokespire.stageFx({ shadows: true })); await sleep(250);

		// ---- the weather's veil still falls
		const rain = await at('night', `v.combat.field = Object.assign({}, v.combat.field, { weather: 'rain' });`);
		A(rain.light.veil > 0.1 && rain.light.veil < rain.alpha && Math.abs(rain.lum - night.lum) > 0.5, `[${name}] in rain at night the weather's own veil is over the lit scene (${rain.light.veil}), not the night's as well`, { veil: rain.light.veil, flatWouldBe: rain.alpha });

		// ---- painted once an hour, not every frame
		const p0 = (await at('day')).painted, p1 = (await at('day')).painted, p2 = (await at('dusk')).painted;
		A(p1 === p0 && p2 === p0 + 1, `[${name}] a scene is painted for its hour once: drawn again at the same hour it is not painted again, and a new hour paints it once`, [p0, p1, p2]);

		// ---- drawn again on every hit, nothing in the scene is made again (PR 1924's gate, 2026-12-14: a new shadow mesh
		//      per drawing threw its program away and rebuilt it, and without a graphics chip the frame fell to 3 a second)
		const made0 = (await sc()).made;
		for (let k = 0; k < 6; k++) { await page.evaluate((k) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; const foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp = Math.max(1, foe.hp - k); P.draw(v); }, k); await sleep(60); }
		const made1 = await sc();
		A(made0 >= 1 && made1.made === made0 && made1.light.shadows.length === grounded, `[${name}] drawn again six times as hits land, the shadows are the same ${made0} meshes moved, none made anew`, { made0, made1: made1.made, shadows: made1.light.shadows.length });

		// ---- and each showing of the fight draws the scene ONCE (the same gate: it was drawn twice, once as it was shown
		//      and again when the shadows were laid, and each picture sends the scene's living sheets to be drawn again)
		const once = [];
		for (let k = 0; k < 4; k++) { const a = (await sc()).drawn; await page.evaluate((k) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; const foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp = Math.max(1, foe.hp - 1 - k); P.draw(v); }, k); await sleep(120); once.push((await sc()).drawn - a); }
		A(once.every((n) => n === 1), `[${name}] each showing of the fight draws the scene once`, once);

		// ---- it is cheap; Still holds what moves
		await page.evaluate(() => { const P = window.__pokespire; P.stageHold(null); P.setQuality('full'); }); await sleep(300);
		const a0 = await sc(); await sleep(1500); const a1 = await sc();
		const chip = await page.evaluate(() => { const cv = document.querySelector('.ps-arena canvas.ps-scene'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : 'unknown'; });
		const softDraw = /swiftshader|llvmpipe|software|basic render/i.test(chip), budget = softDraw ? 30 : M.FRAME_BUDGET_MS;
		const steady = (a1.drawMs * a1.drawn - a0.drawMs * a0.drawn) / Math.max(1, a1.drawn - a0.drawn);
		A(a1.drawn > a0.drawn + 3 && steady > 0 && steady <= budget && a1.calls <= 24, `[${name}] the lit scene is ${a1.calls} draw calls, and a steady frame costs ${steady.toFixed(2)} ms (budget ${budget} ms; drawn by: ${chip.slice(0, 50)}${softDraw ? ', in software' : ''})`, { steady, calls: a1.calls });
		const moving = await page.evaluate(async () => { const P = window.__pokespire; P.stageHold(0); P.stageAt(0); const a = P.scenePixels(); P.stageAt(40); const b = P.scenePixels(); let n = 0; for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 6) n++; P.setQuality('still'); P.stageAt(0); const c = P.scenePixels(); P.stageAt(40); const d = P.scenePixels(); let m = 0; for (let i = 0; i < c.data.length; i += 4) if (c.data[i] !== d.data[i] || c.data[i + 1] !== d.data[i + 1] || c.data[i + 2] !== d.data[i + 2]) m++; P.setQuality('full'); return { n, m }; });
		A(moving.n > 300 && moving.m === 0, `[${name}] the shafts breathe and the mist slides (${moving.n} pixels changed with the camera held), and the Still setting holds them (0 changed)`, moving);

		// ---- with the light off it is the scene M1 left; and another land is still flat and the 2D picture
		await page.evaluate(() => { const P = window.__pokespire; P.stageHold(0); P.stageLight(false); }); await sleep(300);
		const off = await at('night'); const d1 = await dom();
		A(off.light === null && d1.lit === false && d1.units.every((u) => u.disc === 'visible' && !u.grounded), `[${name}] with the light off there is no sun, no shadow, and the Pokémon are back on their discs`, { light: off.light, d1 });
		await page.evaluate(() => window.__pokespire.stageLight(true)); await sleep(300);
		A((await at('day')).light !== null && (await dom()).lit, `[${name}] and lit again when it is turned back on`);
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 0; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)'; P.draw(v); }); await sleep(400);
		const gym = await sc(), gd = await page.evaluate(() => window.__pokespire.stageDiff(4)), d2 = await dom();
		A(gym.land !== 'forest' && gym.deep === false && gym.light === null && gd && gd.off === 0 && !d2.lit && d2.units.every((u) => u.disc === 'visible'), `[${name}] a Gym (${gym.land}) is not in the slice: flat, unlit, its Pokémon on their discs, and the same picture as the 2D canvas`, { land: gym.land, gd, lit: d2.lit });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
