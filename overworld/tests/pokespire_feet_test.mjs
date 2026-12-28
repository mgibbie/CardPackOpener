// pokespire_feet_test.mjs — FEET ON THE GROUND (owner, 2026-12-16, with a picture of a phone: "Quaxly is kinda
// floating. Can you fix this type of thing for all mons").
// A sprite's picture often has empty rows under the Pokemon's feet, more for some than for others, and it was the
// picture's bottom edge that stood on the platform: Quaxly (seen from behind) hung well above its own. Now each picture
// is read once and set down by its empty rows, so the lowest thing drawn of EVERY Pokemon is on its platform's line.
//   - Quaxly, seen from behind and from the front, and a spread of other species from the whole list, in real fights:
//     the lowest drawn row of each sprite is within 2 px of the line its platform is built on (the test reads the
//     picture's pixels itself, by its own count);
//   - a sprite with nothing empty under it stays where it was;
//   - the shadow and the 3D scene read where the sprite is laid out, and that is what moves;
//   - on a desktop, a phone upright and a phone on its side;
//   - in the 3D forest (owner, 2026-12-28: "Yamper is floating move the sprite down"), where there is no platform and
//     only the shadow says where the ground is: it begins at the feet, in the picture itself, not at the end of the
//     picture's empty rows. (Yamper's shadow lay 27 rows of its picture below it.)
//   - and out of a fight (an event, a Center, a catch), the shadow is under the Pokemon's middle, not off to its left.
// View only.
//
//   node overworld/tests/pokespire_feet_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8716;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.svg': 'image/svg+xml' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows'] });

/** A fight shown with these species: yours (seen from behind) and the enemies (from the front). The species are the
 *  test's; nothing else of the fight is touched. Then, for each sprite: where its lowest drawn row is on the screen (by
 *  the test's own reading of the picture) against the line its platform is built on. */
const show = (page, mine, foes) => page.evaluate(async (mine, foes) => {
	const P = window.__pokespire, E = P.engine, wait = (ms) => new Promise((r) => setTimeout(r, ms));
	const R = P.run();
	if (R.phase !== 'combat') { R.phase = 'map'; R.pending = null; const n = R.map.rows.flat().find((x) => x.type === 'fight'); E.arriveForTest(R, { ...n }); }
	const you = R.combat.units.filter((u) => u.side === 'you'), them = R.combat.units.filter((u) => u.side === 'foe');
	you.forEach((u, i) => { if (mine[i]) { u.species = mine[i]; u.fainted = false; u.gone = false; u.hp = u.maxHp; } });
	them.forEach((u, i) => { if (foes[i]) { u.species = foes[i]; u.fainted = false; u.gone = false; u.hp = u.maxHp; } });
	P.refresh();
	// (every picture loaded and set down)
	for (let i = 0; i < 100; i++) { const ims = [...document.querySelectorAll('.ps-arena img.ps-uspr')]; if (ims.length && ims.every((im) => im.complete && im.naturalWidth && im.dataset.foot != null)) break; await wait(60); }
	await wait(500);
	const pad = (im) => { const w = im.naturalWidth, h = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, w, h).data; for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) return h - 1 - y; return 0; };
	return [...document.querySelectorAll('.ps-arena .ps-unit')].filter((u) => !u.classList.contains('fainted') && !u.classList.contains('gone')).map((u) => {
		const im = u.querySelector('img.ps-uspr'), mon = u.querySelector('.ps-mon'), plat = u.querySelector('.ps-platform');
		if (!im || !im.naturalWidth) return { none: true, src: im && im.getAttribute('src') };
		// (as it is laid out, whatever it is playing: its place in the stage's own pixels, then onto the screen)
		const st = document.getElementById('stage'), k = st.getBoundingClientRect().width / st.offsetWidth;
		const top = (el) => { let y = 0; for (let e = el; e && e !== st; e = e.offsetParent) y += e.offsetTop; return y; };
		const empty = pad(im), per = im.offsetHeight / Math.max(im.naturalWidth, im.naturalHeight);
		const feet = top(im) + im.offsetHeight - empty * per, line = top(mon) + mon.offsetHeight, pr = plat ? { t: top(plat), b: top(plat) + plat.offsetHeight } : null;
		// (one that flies or floats keeps what its picture left under it, between a twentieth and a tenth of the picture)
		const flies = u.dataset.hover === '1', air = flies ? Math.max(P.hoverLeast * im.offsetHeight, Math.min(empty * per, P.hover * im.offsetHeight)) : 0;
		return { flies, air: Math.round(air * k * 10) / 10, src: im.getAttribute('src').split('/').pop(), side: u.classList.contains('side-you') ? 'you' : 'foe', empty, of: im.naturalHeight, emptyPx: Math.round(empty * per * k * 10) / 10, off: Math.round((feet - line) * k * 10) / 10, was: Math.round((top(im) - parseFloat(im.style.top || 0) + im.offsetHeight - empty * per - line) * k * 10) / 10, onPlat: !!pr && feet >= pr.t - 1 && feet <= pr.b + 1, set: parseFloat(im.style.top) || 0, foot: +im.dataset.foot };
	});
}, mine, foes);

try {
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['landscape', { width: 844, height: 390, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(`http://localhost:${PORT}/pokespire/`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		const all = await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms)); P.newRun(''); for (let i = 0; i < 100 && !(P.view() && P.view().phase === 'starter'); i++) await wait(50); P.act({ t: 'pick', i: 0 }); await wait(300); const S = (await import('/pokespire/js/species.js')).SPECIES; return Object.keys(S).filter((k) => S[k].p); });
		A(all.includes('quaxly') && all.length > 800, `[${name}] (${all.length} species have a sprite)`);

		// ================================================= QUAXLY, AS IN THE OWNER'S PICTURE
		const q = await show(page, ['quaxly'], ['quaxly']);
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `feet_${name}_quaxly.png`) });
		const back = q.find((u) => u.side === 'you'), front = q.find((u) => u.side === 'foe');
		A(back && back.empty > 0 && back.was < -4, `[${name}] Quaxly's picture from behind has ${back && back.empty} empty rows of ${back && back.of} under its feet: it hung ${back && -back.was} px over its platform's line`, back);
		A(back && !back.flies && Math.abs(back.off) <= 2 && back.onPlat && back.set > 0, `[${name}] now its feet are on the line (${back && back.off} px off), on its platform`, back);
		A(front && Math.abs(front.off) <= 2 && front.onPlat, `[${name}] and the one seen from the front stands on its own (${front && front.off} px off)`, front);

		// ================================================= A SPREAD OF THE WHOLE LIST
		const step = Math.max(1, Math.floor(all.length / (name === 'desktop' ? 48 : 16)));
		const sample = all.filter((_, i) => i % step === (name === 'desktop' ? 0 : name === 'portrait' ? 3 : 7));
		const seen = [];
		for (let i = 0; i < sample.length; i += 2) seen.push(...(await show(page, [sample[i]], [sample[i + 1] || sample[0]])));
		const real = seen.filter((u) => !u.none);
		const offLine = real.filter((u) => Math.abs(u.off + u.air) > 2 || (!u.flies && !u.onPlat)), floated = real.filter((u) => u.was < -2);
		A(real.length >= sample.length - 2 && offLine.length === 0, `[${name}] ${real.length} more sprites (every ${step}th species, from behind and from the front): each one's lowest drawn row is within 2 px of its platform's line (of its hover's height, for one that flies)`, offLine.slice(0, 5));
		A(floated.length >= 3, `[${name}] ${floated.length} of them hung in the air before (the most: ${Math.max(0, ...real.map((u) => -u.was))} px)`, floated.length);
		// ---- the ones that fly or float keep some air under them (owner: "let flying mons keep some hover height")
		const S2 = await page.evaluate(async () => { const S = (await import('/pokespire/js/species.js')).SPECIES; return Object.keys(S).filter((k) => S[k].p && ((S[k].t || []).includes('Flying') || (S[k].a || []).includes('levitate'))); });
		const fl = [];
		for (let i = 0; i < 12; i += 2) fl.push(...(await show(page, [S2[(i * 17 + 3) % S2.length]], [S2[(i * 17 + 20) % S2.length]])));
		if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `feet_${name}_flyers.png`) });
		const fr = fl.filter((u) => !u.none), high = fr.filter((u) => u.air > 2), box = await page.evaluate(() => { const im = document.querySelector('.ps-arena img.ps-uspr'), st = document.getElementById('stage'); return im.offsetHeight * (st.getBoundingClientRect().width / st.offsetWidth); });
		A(S2.length > 80 && fr.length >= 10 && fr.every((u) => u.flies), `[${name}] ${S2.length} species fly or float (Flying-type, or Levitate); ${fr.length} of them shown`, fr.filter((u) => !u.flies).map((u) => u.src));
		A(high.length === fr.length && fr.every((u) => Math.abs(u.off + u.air) <= 2), `[${name}] every one of them is off the ground: ${Math.min(...fr.map((u) => u.air))} to ${Math.max(...fr.map((u) => u.air))} px over its platform's line`, fr.map((u) => [u.src, u.off, u.air]));
		A(fr.every((u) => u.air >= box * 0.05 - 1 && u.air <= box * 0.1 + 1) && fr.some((u) => u.emptyPx > box * 0.1 + 2), `[${name}] between a twentieth and a tenth of the sprite (${Math.round(box * 0.05)} to ${Math.round(box * 0.1)} px), however much its picture left under it`, fr.map((u) => [u.src, u.air, u.emptyPx]));
		const flat = real.filter((u) => u.empty === 0 && !u.flies);
		A(flat.every((u) => u.set === 0 && u.foot === 0), `[${name}] the ${flat.length} that do not fly and have nothing empty under them stay where they were`, flat.filter((u) => u.set !== 0).slice(0, 3));

		// ---- the shadow and the scene follow: they read where the sprite is laid out
		if (name === 'desktop') {
			const sc = await page.evaluate(() => { const P = window.__pokespire, im = document.querySelector('.ps-arena .side-you img.ps-uspr'), st = P.stage ? P.stage() : null; let y = 0; for (let e = im; e && !e.classList.contains('ps-arena'); e = e.offsetParent) y += e.offsetTop; return { set: parseFloat(im.style.top) || 0, laid: y, rel: getComputedStyle(im).position, st: !!st }; });
			A(sc.rel === 'relative', `[${name}] it is the sprite's own place that moves (what its shadow and the 3D scene read), not a picture drawn elsewhere`, sc);
		}
		A(errors.length === 0, `[${name}] no errors on the page`, errors.slice(0, 3));
		await page.close();
	}
	// ================================================= THE 3D FOREST: THE SHADOW BEGINS AT THE FEET
	for (const [name, vp] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['portrait', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message));
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=m2&stage=3d`, { waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
		// (a run of rules 31: its first fight is in Viridian Forest, the lit 3D land)
		await page.evaluate(async () => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } const P = window.__pokespire; await P.stageReady(); await P.newRun('kanto'); P.run().rev = 31; });
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await page.evaluate(() => { const P = window.__pokespire; P.act(P.legal().find((a) => a.t === 'go')); });
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && !!document.querySelector('.ps-arena canvas.ps-scene')), 8000);
		await sleep(900);
		/** How far below the lowest drawn row of your Pokemon its shadow begins, in the scene's own rows, by the picture:
		 *  what changes when the shadows are put away, and what changes when the sprites are. */
		const gap = async (sp) => {
			await show(page, [sp], ['rattata']);
			await waitFor(() => page.evaluate(() => { const s = window.__pokespire.scene(); return !!s.light && s.light.shadows.some((m) => m.id === 0) && s.sprites.some((m) => m.id === 0); }), 5000);
			return page.evaluate(async () => {
				const P = window.__pokespire, wait = (ms) => new Promise((r) => setTimeout(r, ms));
				const im = document.querySelector('.ps-arena .side-you img.ps-uspr'), u = im.closest('.ps-unit');
				let x = 0; for (let e = im; e && !e.classList.contains('ps-arena'); e = e.offsetParent) x += e.offsetLeft;
				im.style.animation = 'none';   // (its idle bob would lift it a pixel or two)
				// (each picture is of the same moment, the camera at rest: only what is put away differs)
				const snap = async (fx) => { P.stageFx(fx); await wait(250); P.stageHold(0); P.stageAt(0); return P.scenePixels(); };
				const bare = await snap({ shadows: false, sprites: false }), mon = await snap({ shadows: false, sprites: true }), shade = await snap({ shadows: true, sprites: false });
				P.stageFx({ shadows: true, sprites: true });
				// (its own columns only: the enemy's are elsewhere on a wide screen)
				const x0 = Math.max(0, Math.floor(x / 2)), x1 = Math.min(bare.w, Math.ceil((x + im.offsetWidth) / 2));
				const rows = (p) => { const out = []; for (let y = 0; y < p.h; y++) { let n = 0; for (let c = x0; c < x1; c++) { const i = (y * p.w + c) * 4; if (Math.abs(p.data[i] - bare.data[i]) + Math.abs(p.data[i + 1] - bare.data[i + 1]) + Math.abs(p.data[i + 2] - bare.data[i + 2]) > 9) n++; } if (n) out.push(y); } return out; };
				const m = rows(mon), s = rows(shade), k = im.offsetHeight / 2;
				return { src: im.getAttribute('src').split('/').pop(), grounded: u.classList.contains('grounded'), feet: m[m.length - 1], shadow: s[0], gap: s[0] - m[m.length - 1], air: Math.round((+im.dataset.air || 0) * k * 10) / 10, empty: Math.round((+im.dataset.foot || 0) * k * 10) / 10 };
			});
		};
		const y = await gap('yamper');
		if (SHOTS) { await sleep(400); await page.screenshot({ path: path.join(SHOTS, `feet_${name}_forest.png`) }); }
		A(y.grounded && y.empty > 20 && Math.abs(y.gap - 1) <= 3, `[${name}] in the 3D forest Yamper's shadow begins at its feet (${y.gap} rows below its lowest; its picture has ${y.empty} empty rows there)`, y);
		const more = []; for (const sp of ['quaxly', 'pikachu', 'bulbasaur', 'snorlax']) more.push(await gap(sp));
		A(more.every((g) => g.grounded && Math.abs(g.gap - 1) <= 3), `[${name}] and so do ${more.length} others' (${more.map((g) => g.gap).join(', ')} rows)`, more);
		const fly = await gap('pidgey');
		A(fly.grounded && fly.air > 2 && Math.abs(fly.gap - 1 - fly.air) <= 3, `[${name}] Pidgey, which flies, has its shadow on the ground just under it (${fly.gap} rows down, its hover is ${fly.air})`, fly);
		// ---- out of a fight: its shadow under its middle, its feet on it
		for (const [ph, box, spr] of [['event', '.ps-evmon', '.ps-evspr'], ['rest', '.ps-restmon', '.ps-restspr'], ['reward', '.ps-rwwild', '.ps-rwspr']]) {
			const g = await page.evaluate(async (ph, box, spr) => {
				const P = window.__pokespire, E = P.engine, R = P.run(), wait = (ms) => new Promise((r) => setTimeout(r, ms));
				R.combat = null; R.phase = 'map'; R.pending = null; R.team[0].species = 'yamper'; R.team[0].hp = R.team[0].maxHp;
				if (ph === 'reward') { R.phase = 'reward'; R.pending = { reward: { cards: [], catch: [{ species: 'yamper', level: 5 }] } }; } else E.arriveForTest(R, { ...R.map.rows.flat().find((x) => x.type === ph) });
				P.refresh();
				for (let i = 0; i < 60; i++) { const im = document.querySelector(box + ' ' + spr); if (im && im.complete && im.naturalWidth) break; await wait(50); }
				await wait(300);
				const b = document.querySelector(box), im = b && b.querySelector(spr), sh = b && b.querySelector('.ps-shadow'); if (!im || !sh) return { none: P.view().phase };
				const w = im.naturalWidth, hh = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = hh; const c = cv.getContext('2d'); c.drawImage(im, 0, 0); const px = c.getImageData(0, 0, w, hh).data;
				let low = 0; for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) low = y;
				// (as laid out: it breathes and sways)
				const feet = im.offsetTop + im.offsetHeight - (hh - 1 - low) * im.offsetHeight / Math.max(w, hh);
				return { off: Math.round(sh.offsetLeft + sh.offsetWidth / 2 - im.offsetLeft - im.offsetWidth / 2), feet: Math.round(feet), top: sh.offsetTop, bottom: sh.offsetTop + sh.offsetHeight };
			}, ph, box, spr);
			if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `feet_${name}_${ph}.png`) });
			A(Math.abs(g.off) <= 2 && g.feet >= g.top && g.feet <= g.bottom, `[${name}] ${ph}: Yamper stands on its own shadow (its middle ${g.off} px from the shadow's)`, g);
		}
		A(errors.length === 0, `[${name}] no errors in the forest`, errors.slice(0, 3));
		await page.close();
	}
} finally {
	await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
