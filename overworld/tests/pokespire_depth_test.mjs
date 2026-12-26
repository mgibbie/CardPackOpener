// Pokespire, M1: A WORLD WITH DEPTH (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M1").
// On the forest (the slice: one land first), the fight's scene stops being sheets that slide and becomes a small space
// a camera looks into (pokespire/js/stage3d.js).
//   - no page: the numbers of the space; how far a thing slides for its distance; softening a sheet;
//   - in a forest fight, wide screen and phone: the scene is deep; at rest the sky is the picture it always was and the
//     ground has its five bands; the lands stand at their distances (the far one 3 rows under the horizon, the middle
//     12, the near tufts at the foot of the picture);
//   - the camera sways about the spot the Pokemon stand on: the ground at THEIR distance does not move on the screen,
//     the far land slides one way and the near the other, each by its distance, and the picture truly changes;
//   - the sky holds still; the far land is soft and the middle land sharp;
//   - it is cheap, Still holds it at rest, another land is flat and still the 2D picture, and with the depth turned
//     off the forest is the 2D picture again.
//
//   node overworld/tests/pokespire_depth_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8696;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- no page
const M = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/stage3d.js')).href);
{
	const D = M.DEPTH;
	A(M.DEPTH_LANDS.join() === 'forest', 'the slice: the forest is the one land with depth, until the owner has judged it');
	A(D.F === 600 && D.CAM_H === 36 && D.FAR > D.MID && D.MID > 1 && M.distOfRows(36) === 1 && M.distOfRows(3) === D.FAR && M.distOfRows(12) === D.MID, 'the space: ground 36 rows under the horizon is one lens-length away; the middle land stands 12 rows under it and the far land 3', D);
	const s2 = (d, p) => M.slideAt(d, 2, p);
	A(s2(1, 1) === 0 && s2(D.FAR, 1) > s2(D.MID, 1) && s2(D.MID, 1) > 0 && s2(0.25, 1) < 0 && Math.abs(s2(1e9, 1) - 2) < 1e-6, 'as the camera moves: a thing at the pivot stays put, farther things slide one way (the farthest by the camera\'s own move), nearer things the other', [s2(D.FAR, 1), s2(D.MID, 1), s2(0.25, 1)]);
	A(M.slideAt(0.3, 0.6, 0.3) === 0 && Math.abs(M.slideAt(1e9, D.SWAY * 0.3, 0.3) - D.SWAY) < 1e-6 && Math.abs(M.slideAt(1e9, D.SWAY * 1.1, 1.1) - D.SWAY) < 1e-6, 'and with the pivot nearer (a phone\'s layout) the same holds, the far land still sliding by the sway');
	A(D.SWAY <= 3 && D.FAR_BLUR >= 1 && D.NEAR_BLUR > D.FAR_BLUR && D.HAZE > 0 && D.HAZE < 0.3, 'the sway is small, the near land is softened more than the far, and the haze is light');
	// softening, on a sheet made by hand: one solid red pixel on a clear sheet
	const px = (w, h) => new Uint8ClampedArray(w * h * 4);
	const fake = (w, h, data) => ({ width: w, height: h, _d: data || px(w, h), getContext() { const cv = this; return { drawImage(src) { cv._d.set(src._d); }, getImageData: () => ({ data: cv._d }), putImageData() {} }; } });
	const src = fake(5, 5); src._d.set([255, 0, 0, 255], (2 * 5 + 2) * 4);
	const out = M.softened(src, 1, { createElement: () => fake(5, 5) });
	const at = (x, y) => [...out._d.slice((y * 5 + x) * 4, (y * 5 + x) * 4 + 4)];
	A(at(2, 2)[3] < 255 && at(2, 2)[3] > 10 && at(1, 2)[3] > 0 && at(2, 1)[3] > 0 && at(0, 0)[3] === 0 && at(2, 2)[0] === 255 && at(1, 2)[0] === 255 && at(1, 2)[1] === 0, 'softening spreads a pixel to its neighbours and keeps its colour pure (no dark fringe)', [at(2, 2), at(1, 2), at(0, 0)]);
	const hazed = M.softened(src, 1, { createElement: () => fake(5, 5) }, '#0000ff', 0.5);
	A(hazed._d[(2 * 5 + 2) * 4] < 200 && hazed._d[(2 * 5 + 2) * 4 + 2] > 60, 'and haze pulls its colour toward the sky\'s');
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
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=m1&stage=3d`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const up = await page.evaluate(() => window.__pokespire.stageReady());
		// (M2 lit the forest, which is its own test's business, pokespire_light_test: shafts of light cross the sky and
		//  shadows lie on the ground. This one is about the SPACE: where things stand and how they slide. It looks at the
		//  scene unlit, as M1 left it.)
		await page.evaluate(() => window.__pokespire.stageLight(false));
		// (a run of rules 31: its first fight is in Viridian Forest; since rules 32 Kanto sets out on Route 1, a meadow)
		await page.evaluate(async () => { await window.__pokespire.newRun('kanto'); window.__pokespire.run().rev = 31; });
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene')), 8000);
		await sleep(900);
		const sc = () => page.evaluate(() => window.__pokespire.scene());
		const s0 = await sc();
		A(up === true && s0.renderer === '3d' && s0.land === 'forest' && s0.deep === true && s0.depthOn, `[${name}] a forest fight is drawn by the chip, as a space with depth`, { r: s0.renderer, land: s0.land, deep: s0.deep });
		A(s0.planes >= 8 && s0.calls > 0 && s0.calls <= 10, `[${name}] ${s0.planes} things in it, drawn in ${s0.calls} calls`, { planes: s0.planes, calls: s0.calls });

		// (the page stops the scene's own clock: every picture below is of the same moment, with the camera HELD where the
		//  test asks along its sway, -1 to 1. So nothing differs between two pictures but where the camera stands.)
		await page.evaluate(() => { const P = window.__pokespire; P.setQuality('still'); P.stageAt(0); }); await sleep(200);
		const hold = (along) => page.evaluate((al) => { const P = window.__pokespire, st = P.stageHold(al), p = P.scenePixels(); window.__m1 = window.__m1 || {}; window.__m1[al] = p; return { camX: st.camX, pivot: st.pivot, focusRow: st.focusRow, nearDist: st.nearDist, w: p.w, h: p.h, g: st.horizon }; }, along);
		const R = await hold(0), g = R.g, w = R.w, h = R.h, c = w / 2;
		// (how much of a band of rows differs between two pictures)
		const rowDiff = (ta, tb, y0, y1) => page.evaluate(({ ta, tb, y0, y1 }) => { const a = window.__m1[ta], b = window.__m1[tb]; let n = 0, tot = 0; for (let y = y0; y < y1; y++) for (let x = 0; x < a.w; x++) { const i = (y * a.w + x) * 4; tot++; if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 12) n++; } return n / tot; }, { ta, tb, y0, y1 });
		// (how far a band of rows has slid from picture a to picture b: the shift that best lines them up)
		const slide = (ta, tb, y0, y1) => page.evaluate(({ ta, tb, y0, y1 }) => { const a = window.__m1[ta], b = window.__m1[tb]; let best = 0, bestErr = Infinity; for (let s = -26; s <= 26; s++) { let err = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = 30; x < a.w - 30; x++) { const i = (y * a.w + x) * 4, j = (y * a.w + x + s) * 4; err += Math.abs(a.data[i] - b.data[j]) + Math.abs(a.data[i + 1] - b.data[j + 1]) + Math.abs(a.data[i + 2] - b.data[j + 2]); n++; } if (err / n < bestErr) { bestErr = err / n; best = s; } } return best; }, { ta, tb, y0, y1 });

		// ---- at rest: the picture is whole, the sky is the old sky, and the ground has its bands to the very foot
		const rest = await page.evaluate(({ g, h, w }) => {
			const p = window.__m1[0];
			const most = (y) => { const cc = {}; for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, k = p.data[i] + ',' + p.data[i + 1] + ',' + p.data[i + 2]; cc[k] = (cc[k] || 0) + 1; } return Object.entries(cc).sort((a, b) => b[1] - a[1])[0]; };
			const bands = []; for (let i = 0; i < 5; i++) { const y = Math.min(h - 6, g + Math.round(((h - g) * (i + 0.5)) / 5)); const m = most(y); bands.push([m[0], m[1] / w]); }
			let black = 0; for (let x = 0; x < w; x++) { const i = ((h - 1) * w + x) * 4; if (p.data[i] + p.data[i + 1] + p.data[i + 2] === 0) black++; }
			return { bands, black, skyShare: most(3)[1] / w };
		}, { g, h, w });
		A(rest.black === 0 && new Set(rest.bands.map((b) => b[0])).size === 5 && rest.bands.every((b) => b[1] > 0.6) && rest.skyShare > 0.9, `[${name}] at rest the picture is whole to its last row: a flat sky over a ground of five bands, each mostly its own colour (the rest is flecks)`, rest);
		const sky = await page.evaluate(() => { const P = window.__pokespire, deep = window.__m1[0]; P.stageDepth(false); P.stageAt(0); const flat = P.scenePixels(); P.stageDepth(true); P.stageAt(0); let off = 0, n = 0; const rows = Math.floor(deep.h * 0.3); for (let i = 0; i < rows * deep.w * 4; i += 4) { n++; if (Math.abs(deep.data[i] - flat.data[i]) > 4 || Math.abs(deep.data[i + 1] - flat.data[i + 1]) > 4 || Math.abs(deep.data[i + 2] - flat.data[i + 2]) > 4) off++; } return { off, n }; });
		A(sky.n > 10000 && sky.off <= 6, `[${name}] the sky over the lands is the old picture's sky (${sky.n} pixels, ${sky.off} of them off by more than 4: a cloud's edge)`, sky);

		// ---- where things stand, and where your Pokémon stands
		const point = (d) => page.evaluate((dd) => window.__pokespire.stagePoint(dd), d);
		const near1 = (a, b, by = 0.6) => Math.abs(a - b) < by;
		const feet = await page.evaluate(() => { const ar = document.querySelector('.ps-arena').getBoundingClientRect(), m = document.querySelector('.ps-unit.side-you .ps-mon').getBoundingClientRect(); return (m.bottom - ar.top) / ar.height; });
		A(R.focusRow != null && Math.abs(R.focusRow - feet * h) <= 1 && R.focusRow > g + 16 && Math.abs(R.pivot - M.distOfRows(R.focusRow - g)) < 1e-9, `[${name}] the page told the scene which row your Pokémon's feet are on (${R.focusRow}, ${R.focusRow - g} under the horizon): the camera's pivot is the ground there`, { focusRow: R.focusRow, feet: feet * h, pivot: R.pivot });
		const pts = { far: await point(M.DEPTH.FAR), mid: await point(M.DEPTH.MID), pivot: await point(R.pivot), near: await point(R.nearDist) };
		A(near1(pts.far.y, g + 3) && near1(pts.mid.y, g + 12) && near1(pts.pivot.y, R.focusRow, 1.2) && near1(pts.near.y, h - 1) && Object.values(pts).every((p) => near1(p.x, c)), `[${name}] at rest the far land's foot is 3 rows under the horizon, the middle land's 12, your Pokémon's ground on its own row, and the near tufts' at the foot of the picture`, pts);

		// ---- the camera sways about your Pokémon: its ground stays, the rest slides by its distance
		const L = await hold(-1), Rr = await hold(1), dx = Rr.camX;
		A(Math.abs(dx - M.DEPTH.SWAY * R.pivot) < 1e-6 && Math.abs(L.camX + dx) < 1e-6, `[${name}] the camera moves ${dx.toFixed(2)} each way (the sway, scaled by how near your Pokémon stands)`, [L.camX, Rr.camX]);
		const moved = { far: (await point(M.DEPTH.FAR)).x - c, mid: (await point(M.DEPTH.MID)).x - c, pivot: (await point(R.pivot)).x - c, near: (await point(R.nearDist)).x - c };
		const want = { far: M.slideAt(M.DEPTH.FAR, dx, R.pivot), mid: M.slideAt(M.DEPTH.MID, dx, R.pivot), near: M.slideAt(R.nearDist, dx, R.pivot) };
		A(Math.abs(moved.pivot) < 0.05 && Math.abs(moved.far - want.far) < 0.1 && Math.abs(moved.mid - want.mid) < 0.1 && Math.abs(moved.near - want.near) < 0.4 && moved.far > moved.mid && moved.mid > 0 && moved.near < 0 && moved.far <= M.DEPTH.SWAY + 0.01, `[${name}] the ground under your Pokémon does not move on the screen (${moved.pivot.toFixed(3)} px); the far land slides ${moved.far.toFixed(2)}, the middle ${moved.mid.toFixed(2)}, and the near tufts ${moved.near.toFixed(2)} the other way`, { moved, want });
		// and the picture itself shows it
		const midSlide = await slide(-1, 1, g - 26, g + 6), footSlide = await slide(-1, 1, h - 12, h - 2);
		const footWant = 2 * M.slideAt(M.distOfRows(h - 7 - g), dx, R.pivot);
		A(Math.abs(midSlide - 2 * want.mid) <= 1.5 && midSlide > 0 && footSlide < 0 && Math.abs(footSlide - footWant) <= 3, `[${name}] in the picture, from one end of the sway to the other, the tree line slides ${midSlide} px (${(2 * want.mid).toFixed(1)} by the sums) and the ground at the foot ${footSlide} px the other way (${footWant.toFixed(1)})`, { midSlide, footSlide });
		const atFeet = await rowDiff(-1, 1, R.focusRow - 1, R.focusRow + 2), atFoot = await rowDiff(-1, 1, h - 12, h - 2), skyStill = await rowDiff(-1, 1, 2, Math.floor(g * 0.28)), landMoves = await rowDiff(-1, 1, g - 24, g + 10);
		A(atFeet <= 0.02 && atFoot > atFeet + 0.02, `[${name}] the ground's flecks on your Pokémon's row stay where they are (${(atFeet * 100).toFixed(1)}% of that row changed), while the ground at the foot of the picture moves (${(atFoot * 100).toFixed(1)}%)`, { atFeet, atFoot });
		A(skyStill === 0 && landMoves > 0.02, `[${name}] and the sky holds still while the land moves (${(landMoves * 100).toFixed(1)}% of the land's pixels changed, none of the sky's)`, { skyStill, landMoves });
		if (SHOTS) { for (const [tag, al] of [['rest', 0], ['left', -1], ['right', 1]]) { await hold(al); await page.screenshot({ path: path.join(SHOTS, `m1_${name}_${tag}.png`) }); } }

		// ---- soft focus: the deep picture has many more shades than the flat one (the softened edges of the far and near lands)
		await hold(0);
		const shades = await page.evaluate(() => { const P = window.__pokespire, uniq = (p) => { const s = new Set(); for (let i = 0; i < p.data.length; i += 4) s.add((p.data[i] << 16) | (p.data[i + 1] << 8) | p.data[i + 2]); return s.size; }; const deep = uniq(window.__m1[0]); P.stageDepth(false); P.stageAt(0); const flat = uniq(P.scenePixels()); P.stageDepth(true); P.stageAt(0); return { deep, flat }; });
		A(shades.deep > shades.flat * 3, `[${name}] the far and the near land are in soft focus: the picture runs through ${shades.deep} shades where the flat one has ${shades.flat}`, shades);
		await page.evaluate(() => window.__pokespire.stageHold(null));

		// ---- it is cheap, and Still holds it at rest
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(300);
		const a0 = await sc(); await sleep(1500); const a1 = await sc();
		const chip = await page.evaluate(() => { const cv = document.querySelector('.ps-arena canvas.ps-scene'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : 'unknown'; });
		const softDraw = /swiftshader|llvmpipe|software|basic render/i.test(chip), budget = softDraw ? 30 : M.FRAME_BUDGET_MS;
		const steady = (a1.drawMs * a1.drawn - a0.drawMs * a0.drawn) / Math.max(1, a1.drawn - a0.drawn);
		A(a1.drawn > a0.drawn + 3 && steady > 0 && steady <= budget, `[${name}] it moves, and a steady frame costs ${steady.toFixed(2)} ms (budget ${budget} ms; drawn by: ${chip.slice(0, 60)}${softDraw ? ', in software' : ''})`, { steady, frames: a1.drawn - a0.drawn });
		await page.evaluate(() => window.__pokespire.setQuality('still')); await sleep(300);
		const q = await sc();
		A(q.still && q.camX === 0, `[${name}] on the Still setting the camera is at rest`, { still: q.still, camX: q.camX });
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(200);

		// ---- another land is flat, and is still the 2D picture; with the depth off, so is the forest
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)'; P.draw(v); }); await sleep(350);
		const gym = await sc(), gd = await page.evaluate(() => window.__pokespire.stageDiff(4));
		A(gym.land !== 'forest' && gym.deep === false && gd && gd.off === 0, `[${name}] a Gym (${gym.land}) is not in the slice: it is flat, and the same picture as the 2D canvas`, { land: gym.land, deep: gym.deep, gd });
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(300);
		await page.evaluate(() => window.__pokespire.stageDepth(false)); await sleep(200);
		const off = await sc(), od = await page.evaluate(() => window.__pokespire.stageDiff(4));
		A(off.land === 'forest' && off.deep === false && !off.depthOn && od && od.off === 0, `[${name}] with the depth turned off the forest is flat again: the 2D picture, pixel for pixel`, { deep: off.deep, od });
		await page.evaluate(() => window.__pokespire.stageDepth(true)); await sleep(200);
		A((await sc()).deep === true, `[${name}] and deep again when it is turned back on`);
		// ---- falling back to the 2D canvas still works from a deep scene
		await page.evaluate(() => window.__pokespire.stageDown('a test asked')); await sleep(300);
		const fb = await sc();
		A(fb.renderer === 'classic' && fb.deep === false && (await page.evaluate(() => { const p = window.__pokespire.scenePixels(); let clear = 0; for (let i = 3; i < p.data.length; i += 4) if (p.data[i] < 255) clear++; return clear; })) === 0, `[${name}] from a deep scene it still falls back to one whole 2D picture`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
