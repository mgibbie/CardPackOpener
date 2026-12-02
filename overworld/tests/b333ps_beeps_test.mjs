// b333ps_beeps_test.mjs — b333ps simulator: Beeps and Maggie, the character models made by code (b333ps/js/beeps.js,
// maggie.js, moved by rig.js), and the page the owner looks them over on (b333ps/beeps.html). A browser: the model is three.js meshes.
//   the model   what the owner's photo shows is there: long curly hair in many clumps, a moustache and a chin beard, a
//               printed hoodie, forearms with tattoos, a band on the left wrist, jeans, trainers; feet on the ground
//   the poses   standing, walking (the legs and arms swing, opposite ways), driving (seated, arms forward)
//   the page    drag, keys, a controller and the buttons turn him and change what he does; it fits a phone
//   SHOTS=<dir> writes screenshots.   node overworld/tests/b333ps_beeps_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const PORT = 9696;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(vp) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	});
	await page.goto(`http://localhost:${PORT}/b333ps/beeps.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psBeeps && window.__b333psBeeps.frames() > 3, { timeout: 40000 });
	return { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a), shot: async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
}

try {
	const d = await open({ width: 900, height: 800 });
	// ---------- the model
	const m = await d.F(() => {
		const b = window.__b333psBeeps.beeps, P = b.parts, mats = b.materials, col = (x) => '#' + x.color.getHexString();
		b.pose('stand', 0); b.group.updateMatrixWorld(true);
		let lo = Infinity, hi = -Infinity, meshes = 0; const seen = new Set();
		b.group.traverse((o) => { if (!o.isMesh) return; meshes++; seen.add(o.material); o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); lo = Math.min(lo, bb.min.y); hi = Math.max(hi, bb.max.y); });
		const ys = P.curls.map((c) => c.m.getWorldPosition(c.m.position.clone()).y), shoulder = P.armL.getWorldPosition(P.armL.position.clone()).y;
		const img = mats.hoodie.map && mats.hoodie.map.image, g = img && img.getContext('2d'), px = g ? g.getImageData(0, 0, img.width, img.height).data : [], tones = new Set();
		for (let i = 0; i < px.length; i += 4 * 97) tones.add((px[i] >> 5) + ',' + (px[i + 1] >> 5) + ',' + (px[i + 2] >> 5));
		return { meshes, lo, hi, curls: P.curls.length, below: ys.filter((y) => y < shoulder).length, lowest: Math.min(...ys), shoulder, light: P.curls.filter((c) => c.m.material === mats.hairLight).length,
			parts: ['hips', 'chest', 'head', 'hair', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR'].filter((k) => !P[k]), used: ['hair', 'skin', 'hoodie', 'jeans', 'shoe', 'ink', 'band'].filter((k) => !seen.has(mats[k])),
			print: !!img, tones: tones.size, hair: col(mats.hair), jeans: col(mats.jeans), skin: col(mats.skin), inkL: P.foreL.children.filter((c) => c.material === mats.ink).length, inkR: P.foreR.children.filter((c) => c.material === mats.ink).length, bandL: P.foreL.children.some((c) => c.material === mats.band), bandR: P.foreR.children.some((c) => c.material === mats.band) };
	});
	A(m.parts.length === 0 && m.used.length === 0 && m.meshes > 100, `Beeps is built: ${m.meshes} meshes, every limb there, and hair, skin, hoodie, jeans, trainers, ink and the wristband all used`, J([m.parts, m.used]));
	A(Math.abs(m.lo) < 0.03 && m.hi > 1.7 && m.hi < 2.3, `he stands on the ground and is ${m.hi.toFixed(2)} units tall`, J([m.lo, m.hi]));
	A(m.curls >= 60 && m.below >= 20 && m.lowest < m.shoulder - 0.15 && m.light >= 5, `the hair is long and curly: ${m.curls} clumps, ${m.below} of them below the shoulders, lighter toward the ends`, J([m.curls, m.below, m.lowest, m.shoulder, m.light]));
	A(m.print && m.tones >= 6, 'the hoodie is printed (branches and leaves, drawn by code: ' + m.tones + ' tones)');
	A(m.inkL >= 2 && m.inkR >= 2 && m.inkL > m.inkR && m.bandL && !m.bandR, 'tattoos on both forearms (more on his left), and the band on his left wrist', J([m.inkL, m.inkR, m.bandL, m.bandR]));
	await d.shot('beeps_stand');

	// ---------- Maggie
	await d.page.click('#bp-who');
	const g = await d.F(() => {
		const V = window.__b333psBeeps, b = V.people.maggie, P = b.parts, mats = b.materials, col = (x) => '#' + x.color.getHexString();
		b.pose('stand', 0); b.group.updateMatrixWorld(true); V.people.beeps.pose('stand', 0); V.people.beeps.group.updateMatrixWorld(true);
		const span = (grp) => { let lo = Infinity, hi = -Infinity, n = 0; grp.traverse((o) => { if (!o.isMesh) return; n++; o.geometry.computeBoundingBox(); const bb = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); lo = Math.min(lo, bb.min.y); hi = Math.max(hi, bb.max.y); }); return { lo, hi, n }; };
		const me = span(b.group), him = span(V.people.beeps.group), seen = new Set(); b.group.traverse((o) => { if (o.isMesh) seen.add(o.material); });
		const ys = P.locks.map((m) => m.getWorldPosition(m.position.clone()).y), shoulder = P.armL.getWorldPosition(P.armL.position.clone()).y;
		const img = mats.print && mats.print.map.image, cx = img && img.getContext('2d'), px = cx ? cx.getImageData(0, 0, img.width, img.height).data : []; let inked = 0, orange = 0; for (let i = 0; i < px.length; i += 4) if (px[i + 3] > 128) { inked++; if (px[i] > 200 && px[i + 2] < 120) orange++; }
		let freckles = 0; P.head.traverse((o) => { if (o.isMesh && o.material === mats.freckle) freckles++; });
		return { who: V.who(), shown: b.group.visible && !V.people.beeps.group.visible, me, him, missing: ['hips', 'chest', 'head', 'hair', 'armL', 'armR', 'foreL', 'foreR', 'legL', 'legR', 'shinL', 'shinR', 'bandana', 'pendant', 'ring', 'teeth', 'print'].filter((k) => !P[k]), unused: ['hair', 'skin', 'top', 'bandana', 'gold', 'wire', 'freckle', 'lip', 'shoe'].filter((k) => !seen.has(mats[k])),
			lenses: (P.lenses || []).length, freckles, locks: P.locks.length, below: ys.filter((y) => y < shoulder).length, inked, orange, hair: col(mats.hair), top: col(mats.top), note: document.getElementById('bp-note').textContent, btn: document.getElementById('bp-who').textContent };
	});
	A(g.who === 'maggie' && g.shown && /^Maggie/.test(g.note) && g.btn === 'Show Beeps', 'the Show Maggie button swaps who is on the turntable, and says so', J([g.who, g.shown, g.note, g.btn]));
	A(g.missing.length === 0 && g.unused.length === 0 && g.me.n > 80 && Math.abs(g.me.lo) < 0.03 && g.me.hi < g.him.hi - 0.05, `Maggie is built: ${g.me.n} meshes, standing on the ground, a little shorter than Beeps (${g.me.hi.toFixed(2)} against ${g.him.hi.toFixed(2)})`, J([g.missing, g.unused, g.me, g.him]));
	A(g.lenses === 2 && g.freckles >= 10 && g.locks >= 20 && g.below >= 8, `round glasses, ${g.freckles} freckles, long straight hair past her shoulders under the bandana`, J([g.lenses, g.freckles, g.locks, g.below]));
	A(g.inked > 1500 && g.orange > 400, 'her sweatshirt has its lettering (arched orange capitals over white script, drawn by code)', J([g.inked, g.orange]));
	const gp = await d.F(() => { const b = window.__b333psBeeps.people.maggie, P = b.parts; b.pose('walk', Math.PI / 2 / 8.5); const w = { legL: P.legL.rotation.x, legR: P.legR.rotation.x }; b.pose('drive', 1); return { w, hips: P.hips.position.y, leg: P.legL.rotation.x }; });
	A(gp.w.legL * gp.w.legR < 0 && Math.abs(gp.w.legL) > 0.4 && gp.hips < 0.6 && gp.leg < -1, 'she walks and sits to drive as he does (one rig moves them both)', J(gp));
	await d.shot('maggie_stand');
	await d.page.keyboard.press('KeyV');
	A((await d.F(() => window.__b333psBeeps.who())) === 'beeps', 'V (or C) swaps them from the keys');

	// ---------- the poses
	const p = await d.F(() => {
		const b = window.__b333psBeeps.beeps, P = b.parts, at = (kind, t) => { b.pose(kind, t); return { legL: P.legL.rotation.x, legR: P.legR.rotation.x, armL: P.armL.rotation.x, armR: P.armR.rotation.x, hips: P.hips.position.y, shin: P.shinL.rotation.x, fore: P.foreL.rotation.x }; };
		const quarter = Math.PI / 2 / 8.5;
		return { stand: at('stand', 1), a: at('walk', quarter), b: at('walk', quarter + Math.PI / 8.5), drive: at('drive', 1) };
	});
	A(Math.abs(p.stand.legL) < 0.01 && Math.abs(p.stand.legR) < 0.01 && p.stand.hips > 0.8, 'standing: both legs straight under him');
	A(p.a.legL * p.a.legR < 0 && Math.abs(p.a.legL) > 0.4 && p.a.legL * p.a.armL < 0 && Math.abs(p.b.legL + p.a.legL) < 0.01, 'walking: the legs swing opposite ways, each arm against its leg, and half a stride later they have swapped', J([p.a, p.b]));
	A(p.drive.hips < p.stand.hips - 0.25 && p.drive.legL < -1 && p.drive.shin > 1 && p.drive.armL < -0.8, 'driving: seated, knees bent, arms out to the wheel', J(p.drive));

	// ---------- the page: the mouse, the keys, a controller, the buttons
	const v0 = await d.F(() => window.__b333psBeeps.view());
	await d.page.mouse.move(450, 400); await d.page.mouse.down(); await d.page.mouse.move(600, 400, { steps: 4 }); await d.page.mouse.up();
	const v1 = await d.F(() => ({ ...window.__b333psBeeps.view(), spin: window.__b333psBeeps.spin() }));
	await d.page.mouse.wheel({ deltaY: -300 });
	const v2 = await d.F(() => window.__b333psBeeps.view());
	A(v1.yaw > v0.yaw + 1 && v1.spin === false && v2.dist < v1.dist, 'a drag turns him (and stops the spin); the wheel comes closer', J([v0, v1, v2]));
	await d.page.keyboard.press('KeyE'); const k1 = await d.F(() => window.__b333psBeeps.pose());
	await d.page.keyboard.press('KeyE'); const k2 = await d.F(() => window.__b333psBeeps.pose());
	await d.page.keyboard.press('KeyQ'); const k3 = await d.F(() => window.__b333psBeeps.pose());
	await d.page.keyboard.press('ArrowLeft'); const k4 = await d.F(() => window.__b333psBeeps.view().yaw);
	await d.page.keyboard.press('KeyZ'); const k5 = await d.F(() => window.__b333psBeeps.spin());
	A(k1 === 'walk' && k2 === 'drive' && k3 === 'walk' && k4 < v2.yaw && k5 === true, 'keys: E and Q change what he is doing, Left turns him, Z starts the spin again', J([k1, k2, k3, k4, k5]));
	await d.shot('beeps_walk');
	const press = async (b) => { await d.F((b) => { window.__pad.buttons[b] = { pressed: true, value: 1, touched: true }; window.__pad.timestamp++; }, b); await sleep(160); await d.F((b) => { window.__pad.buttons[b] = { pressed: false, value: 0, touched: false }; window.__pad.timestamp++; }, b); await sleep(120); };
	await press(5);   // R: the next pose
	const padPose = await waitFor(() => d.F(() => window.__b333psBeeps.pose() === 'drive'), 3000);
	await d.page.click('[data-pose="stand"]'); const b1 = await d.F(() => ({ pose: window.__b333psBeeps.pose(), on: document.querySelector('.bp-on').dataset.pose }));
	await d.page.click('#bp-spin'); const b2 = await d.F(() => ({ spin: window.__b333psBeeps.spin(), text: document.getElementById('bp-spin').textContent }));
	A(padPose && b1.pose === 'stand' && b1.on === 'stand' && b2.spin === false && b2.text === 'Spin: off' && d.errors.length === 0, 'a controller\'s R changes the pose; the buttons do too, and say which is on; no errors', J([padPose, b1, b2, d.errors.slice(0, 2)]));
	await d.ctx.close();

	// ---------- a phone
	const ph = await open({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
	const lay = await ph.F(() => { const bs = [...document.querySelectorAll('#bp-bar .bal-btn')].map((b) => b.getBoundingClientRect()); return { fit: bs.every((r) => r.left >= 0 && r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5 && r.height >= 36), rects: bs.map((r) => [Math.round(r.left), Math.round(r.right), Math.round(r.bottom), Math.round(r.height)]), n: bs.length, wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
	await ph.page.tap('[data-pose="walk"]');
	A(lay.fit && lay.n === 5 && lay.wide && (await ph.F(() => window.__b333psBeeps.pose())) === 'walk' && ph.errors.length === 0, 'on a phone the five buttons fit the screen and a tap works them; no errors', J([lay, ph.errors.slice(0, 2)]));
	await ph.shot('beeps_phone');
	const direct = await open({ width: 700, height: 700 }); await direct.page.goto(`http://localhost:${PORT}/b333ps/beeps.html?who=maggie`); await direct.page.waitForFunction(() => window.__b333psBeeps && window.__b333psBeeps.frames() > 3, { timeout: 40000 });
	A((await direct.F(() => window.__b333psBeeps.who())) === 'maggie' && direct.errors.length === 0, '?who=maggie opens on her');
	await direct.ctx.close();
	await ph.ctx.close();
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
