// Pokespire, M3: POKEMON THAT ARE ALIVE (Plans/POKESPIRE_MAX_PLAN.md; owner, 2026-12-14: "continue" after M2).
// On the forest (the slice), a Pokemon that stands on the ground is drawn IN the scene, not laid over it
// (pokespire/js/stage3d.js): lit by the hour, on a mesh that bends, and playing every move the page plays.
//   - no page: reading what the page is playing on a sprite from its style (where, how big, how turned, how much is
//     left of it, how brightly it flashes, whether it is frozen);
//   - in a forest fight, wide screen and phone: each grounded Pokemon is in the scene and the page's own sprite of it
//     is not seen; it is where the page had it; it takes the hour's light, and is never as dark as the land at night;
//     it arrives in a burst of light; a hit moves it, flashes it and leans it, its shadow goes with it; a faint
//     dissolves it; while it moves the scene draws faster, and at rest goes back to its slow pace;
//   - drawn again and again, nothing is made anew; it is cheap; on Still, with the sprites off, and on a land outside
//     the slice, the page's own sprites are back.
//
//   node overworld/tests/pokespire_sprites_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8698;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- no page
const M = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/stage3d.js')).href);
{
	const P = M.poseOf, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e;
	const rest = P('none', '1', 'drop-shadow(rgba(0, 0, 0, 0.25) 0px 3px 0px)');
	A(rest.x === 0 && rest.y === 0 && rest.sx === 1 && rest.sy === 1 && rest.turn === 0 && rest.left === 1 && rest.flash === 0 && rest.dim === 1 && !rest.ice, 'a sprite at rest: where it stands, its own size, upright, all there, not flashing');
	const lunge = P('matrix(0.92, 0, 0, 1.08, 34, -8)', '1', 'none');
	A(lunge.x === 34 && lunge.y === -8 && near(lunge.sx, 0.92) && near(lunge.sy, 1.08) && lunge.turn === 0, 'a strike: moved 34 across and 8 up, stretched');
	const turned = P('matrix(0.866025, 0.5, -0.5, 0.866025, 0, 0)', '1', '');
	A(near(turned.turn, Math.PI / 6, 1e-4) && near(turned.sx, 1, 1e-4) && near(turned.sy, 1, 1e-4), 'a turn is read as a turn, not as a squash');
	A(P('none', '1', 'brightness(1.5)').flash > 0.6 && P('none', '1', 'brightness(0) invert(1)').flash === 1 && P('none', '1', 'brightness(1)').flash === 0, 'a flash on the page (brighter, or turned white) is a flash of light');
	A(P('none', '1', 'brightness(0.72) saturate(0.7)').dim === 0.72 && P('none', '1', 'brightness(0.72)').flash === 0 && P('none', '1', 'brightness(0) invert(1)').dim === 1, 'a dimming (asleep, or going down) is a dimming');
	A(P('none', '0.4', '').left === 0.4 && P('none', '0', '').left === 0 && P('none', '', '').left === 1 && P('none', '7', '').left === 1, 'how much of it is left is the page\'s own fading');
	A(P('none', '1', 'sepia(1) hue-rotate(160deg) saturate(1.7) brightness(1.1)').ice === true, 'a frozen Pokemon is known by the page\'s freezing');
	A(P('matrix(1, 0, 0)', '1', '').x === 0 && P(null, null, null).left === 1 && P('matrix3d(1,0,0,0,0,1,0,0,0,0,1,0,5,6,0,1)', '1', '').x === 0, 'a style it cannot read is a sprite at rest, never an error');
	const S = M.SPRITE;
	A(S.FAST_FPS === 30 && S.BREATH > 0 && S.BREATH < 0.03 && S.SWAY < 0.03 && S.LEAN_MAX <= 0.25 && S.GRID[0] * S.GRID[1] <= 64, 'the moves are small: a breath and a sway of a hundredth or two, a lean of at most a quarter, a mesh of at most 64 squares');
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
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=m3&stage=3d`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.stageReady());
		// (a run of rules 31: its first fight is in Viridian Forest; since rules 32 Kanto sets out on Route 1, a meadow)
		await page.evaluate(async () => { await window.__pokespire.newRun('kanto'); window.__pokespire.run().rev = 31; });
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		const sc = () => page.evaluate(() => window.__pokespire.scene());
		/** Watch the scene's sprites frame by frame for a while (in the page, so nothing is missed between two looks). */
		// (`untilBurstOver`: stop a few frames after the burst of an arrival has ended, however long the fight took to come up)
		const watch = (ms, first = '', untilBurstOver = false) => page.evaluate(async (ms, first, untilBurstOver) => {
			const P = window.__pokespire, out = []; if (first) new Function('P', first)(P); const t0 = performance.now(); let saw = false, after = 0;
			await new Promise((res) => { const f = () => { const s = P.scene(); out.push({ t: performance.now() - t0, drawn: s.drawn, busy: !!s.busy, sp: (s.sprites || []).map((q) => ({ id: q.id, x: q.x, y: q.y, w: q.w, lean: q.lean, flash: q.flash, gone: q.gone, burst: q.burst, px: q.pose ? q.pose.x : 0 })), sh: s.light ? s.light.shadows.map((h) => ({ id: h.id, x: h.corners[0][0] })) : [] }); const now = out[out.length - 1].sp; if (now.some((q) => q.burst)) saw = true; else if (saw && now.length) after++; if (performance.now() - t0 < ms && !(untilBurstOver && after >= 4)) requestAnimationFrame(f); else res(); }; f(); });
			return out;
		}, ms, first, untilBurstOver);
		const dom = () => page.evaluate(() => [...document.querySelectorAll('.ps-arena .ps-unit')].map((u, i) => ({ id: i, side: u.classList.contains('side-you') ? 'you' : 'foe', grounded: u.classList.contains('grounded'), in3d: u.classList.contains('in3d'), seen: getComputedStyle(u.querySelector('img.ps-uspr')).visibility, patch: getComputedStyle(u.querySelector('.ps-shadow')).visibility, anim: getComputedStyle(u.querySelector('img.ps-uspr')).animationName })));

		// ---- it arrives in a burst of light
		const arrive = await watch(9000, "P.act(P.legal().find((a) => a.t === 'go'));", true);
		const withBurst = arrive.filter((f) => f.sp.some((q) => q.burst)), firstFlash = Math.max(0, ...withBurst.slice(0, 3).flatMap((f) => f.sp.map((q) => q.flash))), lastFrame = arrive[arrive.length - 1];
		A(withBurst.length >= 2 && firstFlash > 0.5 && lastFrame.sp.length > 0 && lastFrame.sp.every((q) => !q.burst && q.flash === 0 && q.gone === 0), `[${name}] a Pokémon arrives in a burst of light (flashing ${firstFlash.toFixed(2)} at first), and it is soon over`, { bursts: withBurst.length, firstFlash, last: lastFrame.sp });
		await sleep(700);
		const d0 = await dom(), grounded = d0.filter((u) => u.grounded), s0 = await sc();

		// ---- each grounded Pokemon is in the scene; the page's own sprite of it is not seen, but still plays
		A(s0.land === 'forest' && grounded.length >= 1 && (name !== 'desktop' || grounded.length === 2) && s0.sprites.length === grounded.length && grounded.every((u) => s0.sprites.some((q) => q.id === u.id)), `[${name}] each Pokémon that stands on the ground is drawn in the scene (${s0.sprites.length} of ${d0.length})`, { sprites: s0.sprites.map((q) => q.id), d0 });
		A(d0.every((u) => u.in3d === u.grounded && u.seen === (u.grounded ? 'hidden' : 'visible') && u.patch === u.seen) && d0.every((u) => u.anim && u.anim !== 'none'), `[${name}] the page's own sprite of it is not seen, and still plays its moves for the scene to read${grounded.length < d0.length ? ' (the enemy, up on its platform, is still the page\'s)' : ''}`, d0);

		// ---- it is where the page had it, and nowhere else
		await page.evaluate(() => { const P = window.__pokespire; P.setQuality('full'); P.stageHold(0); P.stageAt(0); });
		const where = await page.evaluate(async () => {
			const P = window.__pokespire, arena = document.querySelector('.ps-arena'), ar = arena.getBoundingClientRect();
			P.stageHold(0); P.stageAt(0); const on = P.scenePixels();
			P.stageFx({ sprites: false, shadows: false }); await new Promise((r) => setTimeout(r, 250)); P.stageHold(0); P.stageAt(0); const off = P.scenePixels();
			const none = { n: P.scene().sprites.length, seen: [...arena.querySelectorAll('.ps-unit')].map((u) => getComputedStyle(u.querySelector('img.ps-uspr')).visibility) };
			P.stageFx({ sprites: true, shadows: false }); await new Promise((r) => setTimeout(r, 250)); P.stageHold(0); P.stageAt(0);
			const kx = 0.5, ky = 0.5;   // (the stage's own pixels are twice the scene's: the scene's picture is not stretched to the arena)
			const boxes = [...arena.querySelectorAll('.ps-unit.in3d img.ps-uspr')].map((im) => { let x = 0, y = 0; for (let e = im; e && e !== arena; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return { x0: x * kx, y0: y * ky, x1: (x + im.offsetWidth) * kx, y1: (y + im.offsetHeight) * ky }; });
			let inside = 0, outside = 0;
			for (let y = 0; y < on.h; y++) for (let x = 0; x < on.w; x++) { const i = (y * on.w + x) * 4; if (Math.abs(on.data[i] - off.data[i]) + Math.abs(on.data[i + 1] - off.data[i + 1]) + Math.abs(on.data[i + 2] - off.data[i + 2]) > 24) { if (boxes.some((b) => x >= b.x0 - 8 && x <= b.x1 + 8 && y >= b.y0 - 8 && y <= b.y1 + 8)) inside++; else outside++; } }
			const area = boxes.reduce((n, b) => n + (b.x1 - b.x0) * (b.y1 - b.y0), 0);
			P.stageFx({ sprites: true, shadows: true });
			return { inside, outside, area: Math.round(area), boxes: boxes.length, none };
		});
		A(where.boxes === grounded.length && where.inside > where.area * 0.2 && where.outside <= where.inside * 0.02, `[${name}] it is drawn where the page had it: ${where.inside} pixels of it inside its own place, ${where.outside} outside`, where);
		A(where.none.n === 0 && where.none.seen.every((v) => v === 'visible'), `[${name}] with the scene's sprites turned off the page's own are seen again`, where.none);
		await sleep(300);

		// ---- it takes the hour's light, and is never as dark as the land at night
		const FLOOR = { day: 0, dusk: 3, night: 4 };
		const lightOf = async (hour) => {
			await page.evaluate((fl) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = fl; P.draw(v); }, FLOOR[hour]);
			await waitFor(async () => { const s = await sc(); return s.hour === hour && s.sprites.length === grounded.length; }, 4000);
			await sleep(700);
			return page.evaluate(async () => {
				const P = window.__pokespire; P.stageHold(0); P.stageAt(0); const on = P.scenePixels();
				P.stageFx({ sprites: false }); await new Promise((r) => setTimeout(r, 200)); P.stageHold(0); P.stageAt(0); const off = P.scenePixels(); P.stageFx({ sprites: true });
				let r = 0, g = 0, b = 0, n = 0, all = 0;
				for (let i = 0; i < on.data.length; i += 4) { all += on.data[i] * 0.3 + on.data[i + 1] * 0.59 + on.data[i + 2] * 0.11; if (Math.abs(on.data[i] - off.data[i]) + Math.abs(on.data[i + 1] - off.data[i + 1]) + Math.abs(on.data[i + 2] - off.data[i + 2]) > 24) { r += on.data[i]; g += on.data[i + 1]; b += on.data[i + 2]; n++; } }
				return { n, lum: (r * 0.3 + g * 0.59 + b * 0.11) / Math.max(1, n), warm: r / Math.max(1, b), land: all / (on.data.length / 4) };
			});
		};
		const day = await lightOf('day'), dusk = await lightOf('dusk'), night = await lightOf('night');
		A(day.n > 200 && night.lum < day.lum * 0.9 && dusk.warm > day.warm * 1.06, `[${name}] the Pokémon takes the hour's light: darker at night (${Math.round(night.lum)} against the day's ${Math.round(day.lum)}), warmer at dusk`, { day, dusk, night });
		A(night.lum / day.lum > (night.land / day.land) + 0.08, `[${name}] and is never as dark as the land at night: it keeps ${(100 * night.lum / day.lum).toFixed(0)}% of its daylight where the picture keeps ${(100 * night.land / day.land).toFixed(0)}%`, { sprite: night.lum / day.lum, land: night.land / day.land });
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `m3_${name}_night.png`) });
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; P.draw(v); });
		await waitFor(async () => (await sc()).hour === 'dusk', 4000);
		await page.evaluate(() => window.__pokespire.stageHold(null)); await sleep(900);

		// ---- at rest the scene keeps its slow pace
		const calm = await watch(1000), calmDraws = calm[calm.length - 1].drawn - calm[0].drawn;
		A(calm.every((f) => !f.busy) && calmDraws >= 6 && calmDraws <= 14, `[${name}] at rest the scene keeps its slow pace (${calmDraws} pictures in a second)`, { calmDraws, busy: calm.filter((f) => f.busy).length });

		// ---- a hit: it is moved, flashed and leaned, its shadow goes with it, and the scene draws faster meanwhile
		const who = grounded.find((u) => u.side === 'foe') || grounded[0];
		const restX = (await sc()).sprites.find((q) => q.id === who.id).x, restSh = (await sc()).light.shadows.find((h) => h.id === who.id).corners[0][0];
		await page.evaluate((side) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; const u = v.combat.units.find((q) => q.side === side); u.hp = Math.max(1, u.hp - Math.ceil(u.maxHp * 0.3)); P.draw(v); }, who.side);
		const hit = await watch(1000), mine = hit.map((f) => f.sp.find((q) => q.id === who.id)).filter(Boolean), sh = hit.map((f) => f.sh.find((h) => h.id === who.id)).filter(Boolean);
		const farthest = Math.max(...mine.map((q) => Math.abs(q.x - restX))), flashed = Math.max(...mine.map((q) => q.flash)), leaned = Math.max(...mine.map((q) => Math.abs(q.lean))), shMoved = Math.max(...sh.map((h) => Math.abs(h.x - restSh)));
		const busyFrames = hit.filter((f) => f.busy), hitDraws = (() => { const a = busyFrames[0], b = busyFrames[busyFrames.length - 1]; return a && b && b.t > a.t ? (b.drawn - a.drawn) / ((b.t - a.t) / 1000) : 0; })();
		A(mine.length === hit.length && farthest > 3 && flashed >= 0.99 && leaned > 0.02 && leaned <= M.SPRITE.LEAN_MAX + 1e-6, `[${name}] a hit knocks the Pokémon in the scene back (${farthest.toFixed(1)} across), flashes it white and leans it (${leaned.toFixed(2)})`, { farthest, flashed, leaned });
		A(shMoved > farthest * 0.6 && shMoved < farthest * 1.6, `[${name}] and its shadow goes with it (${shMoved.toFixed(1)} across)`, { shMoved, farthest });
		const dear = (await sc()).drawMs > M.FRAME_BUDGET_MS;   // (no graphics chip: the picture costs too much to draw 30 times a second)
		A(busyFrames.length >= 5 && (dear ? hitDraws <= 16 : hitDraws >= 17), `[${name}] while it moves the scene draws ${dear ? 'at its own pace still, since a picture is dear here' : 'faster'} (${hitDraws.toFixed(0)} pictures a second, against 10 at rest)`, { busy: busyFrames.length, hitDraws, dear });
		await sleep(700);
		const after = await watch(500), back = (await sc()).sprites.find((q) => q.id === who.id);
		A(after.slice(-5).every((f) => !f.busy) && Math.abs(back.x - restX) < 0.5 && back.flash === 0 && Math.abs(back.lean) < 0.01, `[${name}] then it is back where it stood, upright, and the scene is back to its slow pace`, { x: back.x, restX, lean: back.lean });

		// ---- drawn again and again, nothing is made anew
		const made0 = (await sc()).made;
		for (let k = 0; k < 6; k++) { await page.evaluate((k) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; const foe = v.combat.units.find((u) => u.side === 'foe'); foe.hp = Math.max(1, foe.hp - k); P.draw(v); }, k); await sleep(60); }
		const made1 = await sc();
		A(made0 >= grounded.length && made1.made === made0 && made1.sprites.length === grounded.length, `[${name}] drawn again six times as hits land, the Pokémon are the same meshes moved, none made anew (${made0})`, { made0, made1: made1.made });

		// ---- it is cheap
		await sleep(900);
		const a0 = await sc(); await sleep(1500); const a1 = await sc();
		const chip = await page.evaluate(() => { const cv = document.querySelector('.ps-arena canvas.ps-scene'), gl = cv.getContext('webgl2') || cv.getContext('webgl'), x = gl.getExtension('WEBGL_debug_renderer_info'); return x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : 'unknown'; });
		const softDraw = /swiftshader|llvmpipe|software|basic render/i.test(chip), budget = softDraw ? 30 : M.FRAME_BUDGET_MS;
		const steady = (a1.drawMs * a1.drawn - a0.drawMs * a0.drawn) / Math.max(1, a1.drawn - a0.drawn);
		A(a1.drawn > a0.drawn + 3 && steady > 0 && steady <= budget && a1.calls <= 26, `[${name}] the scene with its Pokémon in it is ${a1.calls} draw calls, and a steady frame costs ${steady.toFixed(2)} ms (budget ${budget} ms; drawn by: ${chip.slice(0, 50)}${softDraw ? ', in software' : ''})`, { steady, calls: a1.calls });

		// ---- a faint dissolves it
		const victim = grounded.find((u) => u.side === 'foe') || grounded[0];
		await page.evaluate((side) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 3; const u = v.combat.units.find((q) => q.side === side); u.hp = 0; u.fainted = true; P.draw(v); }, victim.side);
		const faint = await watch(1800), gone = faint.map((f) => f.sp.find((q) => q.id === victim.id)).filter(Boolean).map((q) => q.gone);
		const partly = gone.filter((g) => g > 0.05 && g < 0.95).length, rising = gone.every((g, i) => i === 0 || g >= gone[i - 1] - 1e-6);
		A(gone.length > 6 && gone[0] === 0 && gone[gone.length - 1] === 1 && partly >= 1 && rising, `[${name}] a faint dissolves it: all there, then going pixel by pixel (${partly} frames part gone), then gone`, { first: gone[0], last: gone[gone.length - 1], partly, rising });
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `m3_${name}_dusk.png`) });
		await page.evaluate(() => window.__pokespire.refresh()); await sleep(900);

		// ---- Still, and a land outside the slice: the page's own sprites
		await page.evaluate(() => window.__pokespire.setQuality('still')); await sleep(400);
		const st = await sc(), dS = await dom();
		A(st.sprites.length === 0 && dS.every((u) => !u.in3d && u.seen === 'visible'), `[${name}] on the Still setting the page's own sprites stand there, as before`, { n: st.sprites.length, dS });
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(500);
		A((await sc()).sprites.length === grounded.length && (await dom()).filter((u) => u.in3d).length === grounded.length, `[${name}] and back on Full they are in the scene again`);
		await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.floor = 0; v.fight.type = 'gym'; v.fight.who = 'Gym Leader Brock (Rock)'; P.draw(v); }); await sleep(500);
		const gym = await sc(), dG = await dom();
		A(gym.land !== 'forest' && gym.deep === false && gym.sprites.length === 0 && dG.every((u) => !u.in3d && u.seen === 'visible'), `[${name}] a Gym (${gym.land}) is not in the slice: its Pokémon are the page's own`, { land: gym.land, n: gym.sprites.length, dG });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
