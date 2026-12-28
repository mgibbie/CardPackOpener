// Pokespire, M0: THE STAGE RENDERER (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "Start building M0").
// The fight's scene is drawn by the graphics chip (pokespire/js/stage3d.js) from the same data the 2D canvas used, to
// the same picture. Nothing should look different; what is checked is that it is truly the chip drawing, that the
// picture truly matches, that it is cheap (the owner: "new look cant need a graphics card"), and that every way it
// can fail lands back on the 2D canvas by itself.
//   - no page: a layer starts on the 2D canvas, stays there (saying why) when the 3D library cannot load or the chip
//     cannot start, and still paints;
//   - a fight on a wide screen and on a phone: one canvas, drawn in 3D, at the scene's own small size, in at most 9
//     draw calls; the same pixels as the 2D canvas (by day, at night, in rain, in a Gym's colour); it moves; a frame
//     costs little, also with the processor slowed four times; Still holds it;
//   - falling back: asked to, and when the chip loses its picture; the fight goes on, on the 2D canvas, looking the same;
//   - ?stage=classic never fetches the 3D library at all.
//
//   node overworld/tests/pokespire_stage3d_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8694;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- no page: the layer by itself
{
	const M = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/stage3d.js')).href);
	const S = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/scenery.js')).href);
	const calls = []; const ctx = { globalAlpha: 1, fillStyle: '', fillRect(...a) { calls.push(a); }, drawImage() { calls.push('img'); }, clearRect() {} };
	const fakeCanvas = () => ({ width: 0, height: 0, className: '', style: {}, dataset: {}, setAttribute() {}, addEventListener() {}, getContext: () => ctx, isConnected: true, parentNode: null });
	const doc = { createElement: fakeCanvas };
	const L = new M.StageLayer(doc);
	A(L instanceof S.SceneLayer && L.mode === 'classic' && L.flat === L.canvas && L.stats().renderer === 'classic', 'a stage layer is a scene layer, and starts on the 2D canvas');
	const noLib = await L.upgrade({ load: async () => { throw new Error('offline'); } });
	A(noLib === false && L.mode === 'classic' && /offline/.test(L.why) && L.canvas === L.flat, 'if the 3D library cannot be fetched it stays on the 2D canvas and says why', L.why);
	const noChip = await L.upgrade({ load: async () => ({ WebGLRenderer: class { constructor() { throw new Error('no WebGL here'); } } }) });
	A(noChip === false && L.mode === 'classic' && /could not start/.test(L.why) && /no WebGL here/.test(L.why), 'if the graphics chip cannot start it stays on the 2D canvas and says why', L.why);
	// (no graphics chip: main's gate, 2026-12-14. A name that says the processor is drawing keeps the 2D canvas.)
	A(M.softwareChip('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)') && M.softwareChip('llvmpipe (LLVM 15.0.7, 256 bits)') && M.softwareChip('Microsoft Basic Render Driver') && M.softwareChip('Software Rasterizer')
		&& !M.softwareChip('ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11 vs_5_0 ps_5_0, D3D11)') && !M.softwareChip('Apple GPU') && !M.softwareChip('Adreno (TM) 610') && !M.softwareChip('Mali-G52') && !M.softwareChip('') && !M.softwareChip(null), 'the processor drawing in software is known by its name; a real chip, or one that will not say, is not taken for it');
	let made = 0, thrown = 0;
	const softLib = async () => ({ WebGLRenderer: class { constructor() { made++; } dispose() { thrown++; } getContext() { return { RENDERER: 1, getExtension: () => null, getParameter: () => 'llvmpipe (LLVM 15.0.7, 256 bits)' }; } } });
	const noReal = await L.upgrade({ load: softLib });
	A(noReal === false && L.mode === 'classic' && L.canvas === L.flat && /no graphics chip/.test(L.why) && /llvmpipe/.test(L.why) && L.stats().chip.startsWith('llvmpipe') && made === 1 && thrown === 1, 'where the processor would have to draw the 3D picture it stays on the 2D canvas, says why, and lets the 3D one go', L.why);
	L.scene = S.sceneOf('forest', 'm0', 700, 450, {}); L.paint(); calls.length = 0; L.draw();
	A(calls.filter((c) => c === 'img').length === 5 && calls.length > 5, 'and on the 2D canvas it still paints the scene: five sheets and what lives in it', calls.length);
	A(M.FRAME_BUDGET_MS <= 8 && /three\.module/.test(M.THREE_URL), 'a frame\'s budget is a phone\'s (' + M.FRAME_BUDGET_MS + ' ms), and the 3D library is the one the site already has');
	// what lives in a scene is painted by the same two methods on both canvases
	const sc = S.sceneOf('meadow', 'm0', 700, 450, { hour: 'night' }), P = new S.SceneLayer(doc); P.scene = sc;
	calls.length = 0; P.lifeBehind(ctx, 3); const behind = calls.length; calls.length = 0; P.lifeBetween(ctx, 3); const between = calls.length;
	A(behind > 20 && between >= 15, 'what lives behind the far land (stars, clouds) and between the middle and the near (the windmill\'s sails) is painted by the layer\'s own two methods', [behind, between]);
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const fetched = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (/three\.module/.test(u)) fetched.push(req.headers.referer || '');
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--enable-unsafe-swiftshader'] });
try {
	const toFight = async (page, q) => {
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=m0${q || '&stage=3d'}`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		const up = await page.evaluate(() => window.__pokespire.stageReady());
		// (M1 gave the forest depth, which is its own test's business, pokespire_depth_test. This one is about the chip drawing
		//  the SAME picture as the 2D canvas, so it draws every land flat.)
		await page.evaluate(() => window.__pokespire.stageDepth(false));
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene')), 8000);
		await sleep(900);
		return up;
	};
	const sc = (page) => page.evaluate(() => window.__pokespire.scene());
	const canvases = (page) => page.evaluate(() => [...document.querySelectorAll('.ps-arena canvas.ps-scene')].map((c) => ({ r: c.dataset.renderer || '2d', w: c.width, h: c.height, cw: c.offsetWidth, ch: c.offsetHeight, px: getComputedStyle(c).imageRendering, pe: getComputedStyle(c).pointerEvents, gl: !!(c.getContext('webgl2') || c.getContext('webgl')) })));
	const ink = (page) => page.evaluate(() => { const p = window.__pokespire.scenePixels(); let clear = 0, sum = 0; for (let i = 0; i < p.data.length; i += 4) { if (p.data[i + 3] < 255) clear++; sum += p.data[i] + p.data[i + 1] + p.data[i + 2]; } return { clear, mean: sum / (p.data.length / 4) / 3, n: p.data.length / 4 }; });

	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const up = await toFight(page);
		const s0 = await sc(page), cv = await canvases(page), st = await page.evaluate(() => ({ w: document.getElementById('stage').clientWidth, h: document.getElementById('stage').clientHeight }));
		A(up === true && s0.renderer === '3d' && s0.why === '', `[${name}] the fight's scene has gone over to the graphics chip`, { up, renderer: s0.renderer, why: s0.why });
		A(cv.length === 1 && cv[0].r === '3d' && cv[0].gl && cv[0].px === 'pixelated' && cv[0].pe === 'none', `[${name}] there is one scene canvas in the arena and it is the chip's, shown crisp, taking no press`, cv);
		A(cv[0].w === Math.round(st.w / 2) && cv[0].h === Math.round(st.h / 2) && cv[0].cw === st.w && cv[0].ch === st.h && cv[0].w * cv[0].h <= (1760 * 900) / 4,   /* (polish 4: the stage's long side is 1400 to 1760 now, the screen's shape) */ `[${name}] it draws at the scene's own small size (${cv[0].w} by ${cv[0].h}: a quarter of the stage's pixels) and the page scales it up`, cv[0]);
		A(s0.planes === 8 && s0.calls > 0 && s0.calls <= 9, `[${name}] the scene is 8 planes, drawn in ${s0.calls} calls`, { planes: s0.planes, calls: s0.calls });

		// ---- the same picture as the 2D canvas
		const draw = (src) => page.evaluate((s) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); new Function('v', s)(v); P.draw(v); }, src);
		const diff = async (label, src) => { if (src) { await draw(src); await sleep(350); } const d = await page.evaluate(() => window.__pokespire.stageDiff(4)), s = await sc(page), k = await ink(page); return { label, ...d, land: s.land, hour: s.hour, alpha: s.alpha, clear: k.clear }; };
		const looks = [await diff('by day')];
		looks.push(await diff('at night', `v.floor = 4;`));
		looks.push(await diff('in rain', `v.floor = 0; v.combat.field = Object.assign({}, v.combat.field, { weather: 'rain' });`));
		looks.push(await diff('a Gym', `v.floor = 0; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)';`));
		A(looks.every((d) => d && d.n > 100000 && d.off === 0 && d.worst <= 4 && d.clear === 0), `[${name}] it is the SAME picture as the 2D canvas, every pixel within 4 of 255, by day, at night, in rain and in a Gym`, looks);
		A(looks[1].hour === 'night' && looks[1].alpha > 0 && looks[2].alpha > 0 && new Set(looks.map((d) => d.land)).size >= 2, `[${name}] (those four are different pictures: the night's and the rain's veils are on, and the Gym is another land)`, looks.map((d) => [d.label, d.land, d.hour, d.alpha]));
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(300);

		// ---- it moves, and a frame is cheap
		const a0 = await sc(page); await sleep(1500); const a1 = await sc(page);
		A(a1.frames > a0.frames + 3 && a1.drawn > a0.drawn + 3 && a1.running, `[${name}] it moves: ${a1.drawn - a0.drawn} frames drawn in a second and a half`, [a0.drawn, a1.drawn]);
		// (a steady frame: the frames between two readings, so the first frame's one-time sending of the sheets is not counted.
		//  The budget is a phone's. A machine with NO graphics chip, as the build machines are, draws 3D in software: it is
		//  held to five times the budget, and the line says which it was.)
		const chip = await page.evaluate(() => { const c = document.querySelector('.ps-arena canvas.ps-scene'), gl = c.getContext('webgl2') || c.getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : 'unknown'; });
		const soft = /swiftshader|llvmpipe|software|basic render/i.test(chip), budget = soft ? 30 : 6;
		const steady = (a1.drawMs * a1.drawn - a0.drawMs * a0.drawn) / Math.max(1, a1.drawn - a0.drawn);
		A(steady > 0 && steady <= budget, `[${name}] a steady frame costs ${steady.toFixed(2)} ms (budget ${budget} ms; drawn by: ${chip.slice(0, 70)}${soft ? ', in software' : ''})`, { steady, first: a1.drawMax });
		const cdp = await page.createCDPSession();
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
		const b0 = await sc(page); await sleep(1500); const b1 = await sc(page);
		await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
		const slow = (b1.drawMs * b1.drawn - b0.drawMs * b0.drawn) / Math.max(1, b1.drawn - b0.drawn);
		A(b1.drawn > b0.drawn + 3 && slow <= (soft ? 80 : 24), `[${name}] with the processor slowed four times it still moves, at ${slow.toFixed(2)} ms a frame (budget ${soft ? 80 : 24} ms${soft ? ', in software' : ''}; a frame has 100 ms to spend)`, { frames: b1.drawn - b0.drawn, slow });

		// ---- Still holds it
		await page.evaluate(() => window.__pokespire.setQuality('still')); await sleep(300);
		const q0 = await sc(page); await sleep(700); const q1 = await sc(page);
		A(q1.still && q1.drawn === q0.drawn && q1.renderer === '3d', `[${name}] on the Still setting the chip draws once and holds`, [q0.drawn, q1.drawn]);
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(300);

		// ---- asked to fall back: the fight goes on, on the 2D canvas, looking the same
		const before = await ink(page);
		await page.evaluate(() => window.__pokespire.stageDown('a test asked')); await sleep(300);
		const s1 = await sc(page), cv1 = await canvases(page), after = await ink(page);
		A(s1.renderer === 'classic' && s1.why === 'a test asked' && cv1.length === 1 && cv1[0].r === '2d' && !cv1[0].gl && cv1[0].w === cv[0].w && cv1[0].h === cv[0].h, `[${name}] asked to fall back, the scene is on the 2D canvas: one canvas, the same size`, { s: [s1.renderer, s1.why], cv1 });
		A(after.clear === 0 && Math.abs(after.mean - before.mean) < 3 && (await page.evaluate(() => window.__pokespire.view().phase)) === 'combat', `[${name}] and the fight goes on, looking the same`, [before.mean, after.mean]);
		const c0 = await sc(page); await sleep(600); const c1 = await sc(page);
		A(c1.frames > c0.frames + 2, `[${name}] still moving there`);
		// (no graphics chip: told the processor is drawing, it stays on the 2D canvas; asked to go over anyway, it does)
		const SOFT = 'ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)';
		const kept = await page.evaluate(async (chip) => { const P = window.__pokespire, ok = await P.stageUp({ chip, soft: false }), s = P.scene(); return { ok, r: s.renderer, why: s.why, canvases: document.querySelectorAll('.ps-arena canvas.ps-scene').length }; }, SOFT);
		A(kept.ok === false && kept.r === 'classic' && /no graphics chip/.test(kept.why) && kept.canvases === 1, `[${name}] with no graphics chip (the processor drawing) it stays on the 2D canvas and says why`, kept);
		const c2 = await sc(page); await sleep(500); const c3 = await sc(page);
		A(c3.frames > c2.frames + 2 && (await page.evaluate(() => window.__pokespire.view().phase)) === 'combat', `[${name}] and the fight goes on there, moving`);
		A(await page.evaluate((chip) => window.__pokespire.stageUp({ chip, soft: true }), SOFT) === true && (await sc(page)).renderer === '3d' && (await canvases(page))[0].r === '3d', `[${name}] and it goes back over to the chip when asked`);

		// ---- the chip loses its picture: back to the 2D canvas by itself
		const lost = await page.evaluate(() => { const c = document.querySelector('.ps-arena canvas.ps-scene'), gl = c.getContext('webgl2') || c.getContext('webgl'), ext = gl && gl.getExtension('WEBGL_lose_context'); if (!ext) return false; ext.loseContext(); return true; });
		A(lost && await waitFor(async () => (await sc(page)).renderer === 'classic', 4000), `[${name}] when the chip drops the picture the scene falls back by itself`, await sc(page).then((s) => [s.renderer, s.why]));
		const s2 = await sc(page), cv2 = await canvases(page), k2 = await ink(page);
		A(/dropped the picture/.test(s2.why) && cv2.length === 1 && cv2[0].r === '2d' && k2.clear === 0 && Math.abs(k2.mean - before.mean) < 3, `[${name}] to one whole 2D picture, the same as before, saying why`, { why: s2.why, mean: [before.mean, k2.mean] });
		// (and the fight can still be played)
		const played = await page.evaluate(() => { const P = window.__pokespire, a = (P.legal() || []).find((x) => x.t === 'fight'); if (!a) return null; const n = P.record().acts.length; P.act(a); return P.record().acts.length > n; });
		A(played === true, `[${name}] and the fight can still be played`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}

	// ---- ?stage=classic: the 2D canvas, and the 3D library never fetched
	{
		const n0 = fetched.length;
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport({ width: 1600, height: 900, deviceScaleFactor: 1 });
		const up = await toFight(page, '&stage=classic');
		const s = await sc(page), cv = await canvases(page);
		A(up === false && s.renderer === 'classic' && /stage=classic/.test(s.why) && cv.length === 1 && cv[0].r === '2d', '?stage=classic keeps the fight on the 2D canvas, and says so', [s.renderer, s.why]);
		A(fetched.length === n0 && n0 === 2, 'and never fetches the 3D library; the two pages that did use it fetched it once each', { n0, now: fetched.length });
		const f0 = await sc(page); await sleep(500); const f1 = await sc(page);
		A(f1.frames > f0.frames + 1 && f1.drawn === 0, 'and the 2D canvas animates as it always did');
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
