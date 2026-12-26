// Pokespire, P3: A PLACE FOR EVERY STOP (Plans/POKESPIRE_POLISH_PLAN.md; owner, 2026-12-14: "Start building P3").
// A Pokemon Center, a Poke Mart, the tall grass, an event and a reward were a heading and some buttons on a faint
// land. Each is a place now (pokespire/js/places.js):
//   - a Center and a Mart are rooms that fill the screen, with nothing hung behind the top bar;
//   - the tall grass, an event and a reward are out on the stop's own land at full strength: the grass is a field
//     the wild Pokemon stand in at fight size; an event has a bend in the road and what it is about beside it, one
//     prop for every event the run can roll; a reward's cards lie askew on the ground the fight was on;
//   - every place is the same for the same stop, has every choice on the screen where a press reaches it, and holds
//     its few living bits still on the Still setting;
//   - the map's screen is as it was.
// View only: the screens are drawn as VIEWS (as a spectator's screen is); the run is not touched.
//
//   node overworld/tests/pokespire_places_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8690;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ---- the places themselves (no page)
const PL = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/places.js')).href);
{
	const RUN = await import(pathToFileURL(path.join(ROOT, 'pokespire/js/run.js')).href);
	A(Object.keys(RUN.EVENTS).sort().join() === [...PL.EVENT_PROPS].sort().join(), 'there is a prop for every event the run can roll, and none for an event it cannot', Object.keys(RUN.EVENTS));
	const SHAPES = [[700, 450], [380, 700]];
	const cover = (P) => { const g = new Uint8Array(P.w * P.h); for (const [x, y, w, h] of P.rects) for (let yy = Math.max(0, y); yy < Math.min(P.h, y + h); yy++) g.fill(1, yy * P.w + Math.max(0, x), yy * P.w + Math.max(0, Math.min(P.w, x + w))); let n = 0, top = P.h; for (let i = 0; i < g.length; i++) if (g[i]) { n++; if (top === P.h) top = (i / P.w) | 0; } return { share: n / g.length, top }; };
	const kinds = ['center', 'mart', 'grass', ...PL.EVENT_PROPS.map((e) => 'event:' + e)];
	const all = kinds.flatMap((k) => SHAPES.map(([w, h]) => PL.placeOf(k, w, h, 'Kanto:0:3', { hour: 'day', top: 64 })));
	A(all.every((P) => P && P.rects.length > 100 && P.rects.every((r) => r.slice(0, 4).every(Number.isInteger) && typeof r[4] === 'string')), 'every place builds for a wide and a tall screen, in whole pixels', all.map((P) => P && [P.kind, P.rects.length]));
	const rooms = all.filter((P) => PL.ROOMS.includes(P.kind)), outs = all.filter((P) => !PL.ROOMS.includes(P.kind));
	A(rooms.length === 4 && rooms.every((P) => P.opaque && cover(P).share === 1), 'a room fills the whole screen: no land shows through it');
	const oc = outs.map((P) => ({ k: P.kind, w: P.w, ...cover(P), g: PL.groundOf(P.h) }));
	A(outs.every((P) => !P.opaque) && oc.every((c) => c.share < 0.5 && c.top > c.g - 70 * (/event/.test(c.k) ? 2 : 1) && c.top >= c.g * 0.6), 'the grass and an event are drawn ON the land: they leave its sky alone and stand on its ground', oc.map((c) => [c.k, c.w, Math.round(c.share * 100), c.top, c.g]));
	const again = kinds.map((k) => JSON.stringify(PL.placeOf(k, 700, 450, 'Kanto:0:3', { hour: 'day', top: 64 }).rects));
	A(again.every((s, i) => s === JSON.stringify(all[i * 2].rects)), 'the same stop is the same place every time');
	A(JSON.stringify(PL.placeOf('mart', 700, 450, 'Kanto:0:4', { top: 64 }).rects) !== again[1] && JSON.stringify(PL.placeOf('grass', 700, 450, 'Kanto:0:4', {}).rects) !== again[2], 'and another stop is another place (a Mart\'s shelves, a field\'s blades)');
	// (a room hangs nothing behind the top bar: its lamp and its lights are below it, wherever the bar ends)
	const hung = [0, 64, 170].flatMap((top) => ['center', 'mart'].map((k) => { const P = PL.placeOf(k, 380, 700, 's', { top }); return { k, top, glow: Math.min(...P.life.filter((b) => b.kind === 'glow').map((b) => b.y)), key: P.key }; }));
	A(hung.every((x) => x.glow > x.top) && new Set(hung.map((x) => x.key)).size === hung.length, 'a room hangs its lamp and its lights below the top bar, wherever that ends', hung.map((x) => [x.k, x.top, x.glow]));
	const night = PL.placeOf('center', 700, 450, 's', { hour: 'night', top: 64 }), day = PL.placeOf('center', 700, 450, 's', { hour: 'day', top: 64 });
	A(night.life.filter((b) => b.kind === 'blink' && b.col === '#ffffff').length >= 4 && !day.life.some((b) => b.kind === 'blink' && b.col === '#ffffff') && night.key !== day.key && JSON.stringify(night.rects) !== JSON.stringify(day.rects), 'a Center\'s window shows the hour: stars at night, a cloud by day');
	const props = PL.EVENT_PROPS.map((e) => PL.placeOf('event:' + e, 700, 450, 's', {}).prop), tallProps = PL.EVENT_PROPS.map((e) => PL.placeOf('event:' + e, 380, 700, 's', {}).prop);
	A(props.every((p, i) => p.id === PL.EVENT_PROPS[i] && p.rects >= 10 && p.x < 700 * 0.4 && p.y > PL.groundOf(450)) && tallProps.every((p) => p.y > PL.groundOf(700) && p.y < 700 * 0.8 && p.x > 60 && p.x < 320), 'each event has its own prop on the ground: at the left of a wide screen (its choices stand at the right), high on a tall one (they stand at its foot)', props.map((p) => [p.id, p.rects, p.x, p.y]));
	const sets = PL.EVENT_PROPS.map((e) => { const P = PL.placeOf('event:' + e, 700, 450, 's', {}); return JSON.stringify(P.rects.slice(-P.prop.rects).map((r) => r[4])); });
	A(new Set(sets).size === sets.length && PL.placeOf('event:nosuch', 700, 450, 's', {}).prop.id === 'lostitem' && PL.placeOf('nowhere', 700, 450, 's', {}) === null, 'no two props are alike; an event not known gets a dropped pack, and a stop with no place gets none');
	const T = PL.tuftStrip();
	A(T.w === 64 && T.h === 18 && T.rects.length >= 20 && T.rects.every(([x, y, w, h]) => x >= 0 && y >= 0 && x + w <= T.w && y + h === T.h), 'the strip of grass before a Pokémon\'s feet is a tile of blades standing on its lower edge');
}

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
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `p3_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=p3`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun('kanto'));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		await sleep(300);
		const draw = async (src, want) => { await page.evaluate((s) => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); new Function('v', s)(v); P.draw(v); }, src); await waitFor(() => page.evaluate((k) => (window.__pokespire.place().kind || '') === k, want), 3000); await sleep(120); };
		/** What is on the screen: the place, the land behind, and whether each choice is inside the stage and takes a press. */
		const look = (sels) => page.evaluate((list) => { const P = window.__pokespire, st = document.getElementById('stage'), sr = st.getBoundingClientRect(), pc = st.querySelector(':scope > canvas.ps-place'), bg = st.querySelector(':scope > canvas.ps-stagebg'), hud = st.querySelector('.ps-hud').getBoundingClientRect(), head = st.querySelector('.ps-main > .ps-head'), hr = head && head.getBoundingClientRect(); const hit = (e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { in: r.left >= sr.left - 1 && r.right <= sr.right + 1 && r.top >= hud.bottom - 2 && r.bottom <= sr.bottom + 1, hit: !!t && (t === e || e.contains(t)), cx: (r.left + r.width / 2 - sr.left) / sr.width, l: r.left, r: r.right, t: r.top, b: r.bottom }; }; return { phase: st.dataset.phase, place: P.place(), bd: P.backdrop(), k: sr.width / st.offsetWidth, sx: sr.left, sy: sr.top, pc: pc && { w: pc.offsetWidth, h: pc.offsetHeight, cw: pc.width, ch: pc.height, px: getComputedStyle(pc).imageRendering, after: !bg || pc.previousElementSibling === bg, kind: pc.dataset.kind }, bg: bg && getComputedStyle(bg).opacity, sw: st.clientWidth, sh: st.clientHeight, head: hr && hr.top >= hud.bottom - 2, els: list.map((s) => [...document.querySelectorAll(s)].map(hit)) }; }, sels);
		const allOk = (els) => els.every((g) => g.length > 0 && g.every((e) => e.in && e.hit));

		// ---- the map is as it was
		const map = await look([]);
		A(map.phase === 'map' && map.place.kind === null && !map.pc && map.bg === null, `[${name}] on the map no place is drawn (and no land behind it: the map is its own, P8)`, { place: map.place.kind, bg: map.bg });

		// ---- a Pokémon Center: a room
		await draw(`v.phase = 'rest'; v.pending = { rest: true };`, 'center');
		const rest = await look(['.b-heal', '.b-forget-open', '.b-leave']);
		A(rest.phase === 'rest' && rest.place.kind === 'center' && rest.place.opaque && rest.pc && rest.pc.w === rest.sw && rest.pc.h === rest.sh && rest.pc.cw === Math.round(rest.sw / 2) && rest.pc.px === 'pixelated' && rest.bg === null, `[${name}] a Pokémon Center is a room over the whole screen, in the scene's pixels, with no land drawn behind it`, { place: rest.place.kind, pc: rest.pc, bg: rest.bg });
		A(allOk(rest.els) && rest.head && (name !== 'desktop' || rest.els.every((g) => g[0].cx > 0.55)), `[${name}] its three choices are on the screen where a press reaches them${name === 'desktop' ? ', at the right, clear of the counter' : ''}`, rest.els);
		await shot('1_center');

		// ---- a Poké Mart: a room
		await draw(`v.phase = 'shop'; v.money = 240; v.pending = { shop: { stock: [{ kind: 'card', id: 'razorleaf', m: 0, price: 60 }, { kind: 'card', id: 'sleeppowder', m: 0, price: 75 }, { kind: 'item', id: 'leftovers', price: 90 }, { kind: 'key', id: 'amuletcoin', price: 180 }] } };`, 'mart');
		const shop = await look(['.b-buy', '.b-remove-open', '.b-leave']);
		A(shop.place.kind === 'mart' && shop.place.opaque && shop.place.rects > 300 && shop.bg === null && shop.els[0].length === 4 && allOk(shop.els), `[${name}] a Poké Mart is a room of shelves, and its goods, "Forget a card" and Leave are all on the screen`, { place: shop.place.kind, rects: shop.place.rects });
		await shot('2_mart');

		// ---- an event: the stop's own land, a bend in the road, and what the event is about
		const seen = [];
		for (const id of PL.EVENT_PROPS) {
			await draw(`v.phase = 'event'; v.floor = 3; v.pending = { event: '${id}', text: 'A trainer ahead dropped something and has not noticed.', options: [{ label: 'Pick it up and keep it', do: 'take' }, { label: 'Call out and hand it back', do: 'give' }, { label: 'Walk on', do: 'leave' }] };`, 'event:' + id);
			const ev = await look(['.b-choose']);
			const p = ev.place.prop, at = p && { x: ev.sx + p.x * 2 * ev.k, y: ev.sy + (p.y * 2 - 24) * ev.k };
			const under = at && await page.evaluate((q) => { const t = document.elementFromPoint(q.x, q.y); return !!(t && t.closest && t.closest('.btn, .ps-head, .ps-hud, .ps-log')); }, at);
			seen.push({ id, kind: ev.place.kind, prop: p && p.id, bg: ev.bg, pc: !!ev.pc && ev.pc.after, key: ev.bd.key, ok: allOk(ev.els) && ev.els[0].length === 3 && ev.head, under });
			if (id === 'hotspring') await shot('3_event');
		}
		A(seen.every((s) => s.kind === 'event:' + s.id && s.prop === s.id && s.bg === '1' && s.pc && /:3\|/.test(s.key)), `[${name}] each of the 7 events is drawn on its stop's own land, at full strength, with its own prop`, seen.map((s) => [s.id, s.kind, s.bg, s.key]));
		A(seen.every((s) => s.ok && s.under === false), `[${name}] and its choices are on the screen without standing on the prop`, seen.map((s) => [s.id, s.ok, s.under]));

		// ---- its living bits move, and the Still setting holds them
		const f0 = await page.evaluate(() => window.__pokespire.place().frames); await sleep(900); const f1 = await page.evaluate(() => window.__pokespire.place());
		await page.evaluate(() => window.__pokespire.setQuality('still')); await sleep(300);
		const s0 = await page.evaluate(() => window.__pokespire.place()); await sleep(800); const s1 = await page.evaluate(() => window.__pokespire.place());
		A(f1.frames > f0 && f1.awake && f1.life >= 1 && s1.still && !s1.awake && s1.frames === s0.frames, `[${name}] a place's living bits move in steps, and the Still setting holds them`, { moved: f1.frames - f0, still: [s0.frames, s1.frames] });
		await page.evaluate(() => window.__pokespire.setQuality('full')); await sleep(200);

		// ---- the tall grass: the wild Pokémon stand in it at fight size
		await draw(`v.phase = 'grass'; v.floor = 3; v.pending = { grass: [{ species: 'pidgey', level: 4 }, { species: 'caterpie', level: 3 }, { species: 'rattata', level: 4 }] };`, 'grass');
		const gr = await look(['.b-catch', '.b-leave']);
		// (polish 11: its FEET, the lowest thing drawn on its picture, stand in the grass: many pictures are empty below them)
		const wild = await page.evaluate(() => [...document.querySelectorAll('.ps-starter')].map((c) => { const s = c.querySelector('.ps-bigspr'), t = c.querySelector('.ps-tuft'), q = s.getBoundingClientRect(), cv = document.createElement('canvas'), W = cv.width = s.naturalWidth, H = cv.height = s.naturalHeight, g = cv.getContext('2d'); g.drawImage(s, 0, 0); const d = g.getImageData(0, 0, W, H).data; let low = H; while (low > 1 && !d.subarray((low - 1) * W * 4, low * W * 4).some((n, i) => i % 4 === 3 && n > 24)) low--; const r = { left: q.left, right: q.right, bottom: q.top + q.height * low / H }, tr = t.getBoundingClientRect(), st = getComputedStyle(t); return { flies: c.querySelector('.ps-wild').classList.contains('hover'), w: s.offsetWidth, h: s.offsetHeight, feet: r.bottom, tuft: /^url\("data:image\/png/.test(st.backgroundImage), over: tr.bottom >= r.bottom && tr.top < r.bottom && tr.left <= r.left && tr.right >= r.right, px: st.imageRendering, panel: getComputedStyle(c).backgroundColor }; }));
		const floorY = gr.sy + gr.place.band[0] * 2 * gr.k, endY = gr.sy + gr.place.band[1] * 2 * gr.k;   // (the field: from its far blades to its near ones)
		A(gr.place.kind === 'grass' && !gr.place.opaque && gr.bg === '1' && gr.place.rects > 1000 && wild.length === 3 && wild.every((x) => x.w === 192 && x.h === 192 && (x.flies || x.feet > floorY + 10 * gr.k) && x.feet < endY && x.panel === 'rgba(0, 0, 0, 0)'), `[${name}] the tall grass is a field on the stop's land, and the three wild Pokémon stand in it at fight size (192), on no panel`, { field: [Math.round(floorY), Math.round(endY)], wild });
		A(wild.filter((x) => x.flies).length === 1 && wild.every((x) => x.tuft && x.over !== x.flies && x.px === 'pixelated'), `[${name}] a strip of grass stands before each one's feet (Pidgey is in the air over it)`, wild);
		const cb = gr.els[0];
		A(allOk(gr.els) && cb.length === 3 && cb.every((b, i) => i === 0 || b.l >= cb[i - 1].r + 2 || b.t >= cb[i - 1].b), `[${name}] every Catch button and Leave are on the screen, clear of each other`, cb.map((b) => [Math.round(b.l), Math.round(b.r)]));
		await shot('4_grass');

		// ---- a reward: the cards lie askew on the ground the fight was on
		await draw(`v.phase = 'reward'; v.floor = 3; v.pending = { reward: { money: 32, cards: [{ id: 'razorleaf', m: 0 }, { id: 'sleeppowder', m: 0 }, { id: 'solarbeam', m: 0 }], catch: [{ species: 'pidgey', level: 4 }], item: 'oranberry' } };`, '');
		const rw = await look(['.b-take', '.b-catch', '.b-takeitem', '.b-done']);
		const lie = await page.evaluate(() => [...document.querySelectorAll('.ps-offer .ps-cardbtn')].map((b) => ({ rot: getComputedStyle(b).rotate, shadow: /drop-shadow/.test(getComputedStyle(b).filter), w: b.querySelector('.pc-card').offsetWidth })));
		const fightKey = await page.evaluate(() => { const v = window.__pokespire.view(); return v.region.name + ':' + v.act + ':3'; });
		A(rw.phase === 'reward' && rw.place.kind === null && !rw.pc && rw.bg === '1' && rw.bd.key.includes('|' + fightKey + '|'), `[${name}] a reward is on the ground the fight was on (the same land, the same seed), at full strength`, { bg: rw.bg, key: rw.bd.key, fightKey });
		A(lie.length === 3 && lie.every((c) => c.rot !== 'none' && c.rot !== '0deg' && c.shadow) && new Set(lie.map((c) => c.rot)).size === 3 && lie[0].w === (name === 'desktop' ? 214 : 150)   /* (polish 4: 214 on a wide screen, was 176) */ && allOk(rw.els), `[${name}] its cards lie on it, each a little askew with a shadow under it, and every choice is on the screen`, lie);
		if (name === 'desktop') {
			const c0 = rw.els[0][0];
			await page.evaluate(() => { document.querySelector('.ps-offer .ps-cardbtn').disabled = false; });   // (a screen drawn as a view has no moves to make: its cards are off)
			await page.mouse.move((c0.l + c0.r) / 2, (c0.t + c0.b) / 2); await sleep(260);
			A(await page.evaluate(() => getComputedStyle(document.querySelector('.ps-offer .ps-cardbtn')).rotate === '0deg'), `[${name}] a card pointed at straightens`);
			await page.mouse.move(4, 4);
		}
		await shot('5_reward');

		// ---- back to the run: the place leaves with its screen
		await page.evaluate(() => window.__pokespire.redraw()); await sleep(300);
		const back = await look([]);
		A(back.phase === 'map' && back.place.kind === null && !back.pc && back.bg === null && !back.place.awake, `[${name}] back on the map the place is gone and asleep`, { place: back.place.kind, awake: back.place.awake });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
