// b333ps_itempics_test.mjs — b333ps simulator: a picture beside everything he can carry, buy or grow (b333ps/js/itemart.js).
// Owner, 2026-12-26: the design wiki's item drawings go into the game. Checked: every id of the game has a drawing of its
// own; the Backpack, the Shop, the Inventory, the grow room, the people he buys from and the day's end all show them; the
// words on the buttons are what they were; and the lists still work by keyboard, controller and touch, with nothing off the side.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.SHOTS || null, PORT = 9735;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const imp = (f) => import(pathToFileURL(path.resolve(ROOT, f)).href);

// ---------- every thing the game names has a drawing, and no two kinds of thing the same one
{
	const { STRAINS } = await imp('b333ps/js/items.js'), { VEHICLES, GEAR } = await imp('b333ps/js/garage.js'), { STOCK } = await imp('b333ps/js/shops.js'), { drawItem, drawPlant, STRAIN } = await imp('b333ps/js/itemart.js');
	const pen = () => { const log = []; const c = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { log.push(String(k) + a.map((x) => (typeof x === 'number' ? x.toFixed(1) : '')).join()); }), set: (t, k, v) => { t[k] = v; log.push(String(k) + '=' + v); return true; } }); return { c, log }; };
	const drawn = (id) => { const p = pen(), ok = drawItem(p.c, id); return ok && p.log.filter((x) => /^(fill|stroke)/.test(x)).length > 2 ? p.log.join('|') : ''; };
	const ids = [...STOCK.grow, ...STOCK.pack, ...STOCK.mix, ...VEHICLES.map((v) => v.id), ...GEAR.map((g) => g.id), ...STRAINS.flatMap((s) => ['seed:' + s.id, 'bud:' + s.id + ':1', 'bag:' + s.id + ':2', 'jar:' + s.id + ':3'])];
	const all = ids.map(drawn), bare = ids.filter((id, i) => !all[i]);
	A(ids.length >= 11 + 11 + STRAINS.length * 4 && bare.length === 0 && new Set(all).size === ids.length && STRAINS.every((s) => STRAIN[s.id]), ids.length + ' things: all of them have a picture, and every one is different', J(bare));
	A(drawn('bag:gdp:2:ak') === drawn('bag:gdp:0') && drawn('nothing') === '' && drawn('bag:nobody:1') === '' && drawn('constructor') === '', 'a mixed bag is drawn as its strain\'s bag; a thing there is none of has no picture', '');
	const at = ['empty', 'soil', 0.1, 0.5, 0.9, 'ripe'].map((s) => { const p = pen(); drawPlant(p.c, s, 'gdp'); return p.log.join('|'); }), dry = pen(); drawPlant(dry.c, 0.5, 'gdp', true);
	A(new Set([...at, dry.log.join('|')]).size === 7, 'a pot looks different empty, with soil, at three heights, dry, and ripe');
	const wiki = fs.readFileSync(path.join(ROOT, 'designwiki/games/b333ps_art.js'), 'utf8');
	A(/from '\/b333ps\/js\/itemart\.js'/.test(wiki) && !/const DRAW\b/.test(wiki), 'the design wiki draws them from the game\'s own file, not a copy');
}

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
try {
	const page = await browser.newPage(), errors = [], F = (fn, ...a) => page.evaluate(fn, ...a);
	page.on('pageerror', (e) => errors.push(e.message));
	await page.setViewport({ width: 1280, height: 720 });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
		/** The rows of a screen: each one's words, its picture's name, and whether the picture has anything on it and where it sits. */
		window.__rows = (box, row) => [...document.querySelectorAll(box + ' ' + row)].map((r) => {
			const pics = [...r.querySelectorAll('canvas.b3-pic')], p = pics.find((x) => x.parentNode === r) || (r.matches('button') ? pics[0] : null), R = r.getBoundingClientRect(), b = r.querySelector('b');
			const inked = (cv) => { const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n / (cv.width * cv.height); };
			const q = p && p.getBoundingClientRect(), w = b && b.getBoundingClientRect();
			return { id: r.dataset.id || '', text: (b || r).textContent, pic: p ? p.dataset.pic : '', ink: p ? Math.round(inked(p) * 100) / 100 : 0, size: q ? Math.round(q.width) : 0, before: !!(q && (!w || (q.right <= w.left + 1 && q.top < w.bottom))), quiet: pics.every((x) => x.getAttribute('aria-hidden') === 'true'), inside: R.left >= 0 && R.right <= innerWidth + 1 && r.scrollWidth <= r.clientWidth + 1 && (!w || (b.parentNode.getBoundingClientRect().width >= 130 && [...r.querySelectorAll('button')].every((x) => { const X = x.getBoundingClientRect(), T = b.parentNode.getBoundingClientRect(); return X.left >= T.right - 1 || X.top >= T.bottom - 1; }))) && [...r.querySelectorAll('button')].every((x) => x.getBoundingClientRect().right <= R.right + 1), onButtons: [...r.querySelectorAll('button canvas.b3-pic')].map((x) => x.dataset.pic) };
		});
	});
	const settle = (n = 4) => F((n) => new Promise((done) => { const C = window.__b333psCity, f0 = C.frames().frames, t0 = performance.now(); const look = () => (C.frames().frames >= f0 + n || performance.now() - t0 > 4000 ? done() : setTimeout(look, 15)); look(); }), n);
	const shot = async (name) => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
	const rows = (box, row) => F((b, r) => window.__rows(b, r), box, row);
	const good = (r, size = 48) => r.pic !== '' && r.ink > 0.08 && r.size === size && r.before && r.quiet && r.inside;
	// (a page made into a phone, or back, loads again: so it is asked for afresh each time, with the same things on him)
	const start = async (vp) => {
		await page.goto('about:blank'); await page.setViewport(vp); await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
		await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 }); await F(() => window.__b333psCity.calm());
		await F(() => { const C = window.__b333psCity; if (C.kit().inv.length) return; C.give('seed:gdp', 2); C.give('seed:gansett', 1); C.give('bud:quahog:2', 7); C.give('bag:maui:3', 3); C.give('honey', 2); C.give('syrup', 1); C.give('baggie', 5); C.give('jar', 2); C.orders.earned += 400; });
	};
	await start({ width: 1280, height: 720 });

	// ---------- the Backpack
	const open = async (what) => { await F((w) => { const C = window.__b333psCity; for (const k of ['backpack', 'store', 'locker', 'growRoom']) C[k].close(); C[w].open(); C[w].frame(); }, what); await settle(); };
	await open('backpack'); const bp = await rows('#b3-pack', '.b3-pack-row'); await shot('bag');
	A(bp.length === 8 && bp.every((r) => good(r) && r.pic === r.id) && bp[0].text === 'Granddaddy Purple seed ×2', 'the Backpack: a picture before the name of each of the eight things on him', J(bp.filter((r) => !good(r)).concat(bp[0])));
	await page.keyboard.press('ArrowDown'); await settle(); const k1 = await F(() => [...document.querySelectorAll('#b3-pack button')].findIndex((b) => b.classList.contains('b3-focus')));
	await F(() => { window.__pad.buttons[13] = { pressed: true, value: 1, touched: true }; window.__pad.timestamp++; }); await settle(3); await F(() => { window.__pad.buttons[13] = { pressed: false, value: 0, touched: false }; window.__pad.timestamp++; }); await settle(3);
	const k2 = await F(() => [...document.querySelectorAll('#b3-pack button')].findIndex((b) => b.classList.contains('b3-focus')));
	A(k1 >= 1 && k2 > k1, 'the keyboard and the controller still move down its buttons', J([k1, k2]));

	// ---------- the Shop
	await open('store'); const st = await rows('#b3-store', '.b3-store-row'); await shot('shop');
	A(st.length === 24 && st.every((r) => good(r) && r.pic === r.id) && ['soil', 'baggie', 'honey', 'seed:bucket', 'hatch', 'super', 'moped', 'cords'].every((id) => st.some((r) => r.id === id)), 'the Shop: all ' + st.length + ' things for sale have theirs, the vehicles and the delivery gear too', J(st.filter((r) => !good(r) || r.pic !== r.id)));
	await F(() => { const b = document.querySelector('#b3-store .b3-store-shelf[data-shelf=rides]'); b.scrollIntoView(); }); await shot('shop_rides');

	// ---------- the Inventory
	await open('locker'); const lk = await rows('#b3-locker', '.b3-locker-row'); await shot('inventory');
	A(lk.length === 8 && lk.every((r) => good(r) && r.pic === r.id), 'the Inventory: the same', J(lk.filter((r) => !good(r))));

	// ---------- the grow room: each pot as it stands, the buds, the bags, and what goes into them on its button
	const pots = () => F(() => { const C = window.__b333psCity; C.grow({ pots: 6, beds: [null, { strain: '', g: 0, wet: 0, dry: 0 }, { strain: 'gdp', g: 3600, wet: 9e3, dry: 0 }, { strain: 'gansett', g: 2 * 3600, wet: 0, dry: 0 }, { strain: 'gdp', g: 1e9, wet: 0, dry: 0 }, null] }); });
	await pots(); await open('growRoom'); const gr = await rows('#b3-grow', '.b3-pack-row'); await shot('grow');
	A(gr.length === 8 && gr.every((r) => good(r)) && J(gr.slice(0, 6).map((r) => r.pic)) === J(['empty', 'soil', 'plant', 'plant', 'ripe', 'empty']) && gr[6].pic === 'bud:quahog:2' && gr[7].pic === 'bag:maui:3', 'the grow room: six pots as they stand, the buds to pack and the bag to mix', J(gr.map((r) => [r.pic, r.ink, r.size, r.before, r.inside])));
	A(J(gr[1].onButtons) === J(['seed:gdp', 'seed:gansett']) && J([...gr[7].onButtons].sort()) === J(['honey', 'syrup']), 'a button that plants a seed or stirs something in shows the seed, or the thing', J([gr[1].onButtons, gr[7].onButtons]));
	const lab = await F(() => [...document.querySelectorAll('#b3-grow [data-do=plant]')].map((b) => b.textContent)); A(J(lab) === J(['Plant Granddaddy Purple', 'Plant Gansett Gold']), 'and says what it said', J(lab));

	// ---------- the people he buys from
	await F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'hardware'); C.growRoom.close(); C.getOut(); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Gus'), 4000); await settle(6); await page.keyboard.press('KeyZ');
	await waitFor(() => F(() => window.__b333psCity.talkBox.isOpen()), 4000); const hi = await rows('#b3-talk', '.b3-talk-pick'); await F(() => document.querySelector('#b3-talk .b3-talk-pick').click()); await settle();
	const tk = await rows('#b3-talk', '.b3-talk-pick'); await shot('gus');
	A(hi.every((r) => r.pic === '') && J(tk.map((r) => r.pic)) === J(['soil', 'pot', 'can', '']) && tk.slice(0, 3).every((r) => good(r, 30)) && /^Bag of soil · \$/.test(tk[0].text), 'Gus\'s growing gear: soil, a pot and a watering can are drawn on the buttons that buy them, and plain talk has none', J(tk));

	// ---------- a phone, held upright: by touch, nothing off the side
	await F(() => window.__b333psCity.talkBox.close()); await start({ width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await settle();
	const bad = [];
	for (const [w, box, row] of [['backpack', '#b3-pack', '.b3-pack-row'], ['store', '#b3-store', '.b3-store-row'], ['locker', '#b3-locker', '.b3-locker-row'], ['growRoom', '#b3-grow', '.b3-pack-row']]) { if (w === 'growRoom') await pots(); await open(w); for (const r of await rows(box, row)) if (!good(r)) bad.push([w, r]); await shot('phone_' + w); }
	A(bad.length === 0, 'on an upright phone every row of all four still has its picture beside the name, and nothing runs off the side', J(bad.slice(0, 4)));
	await open('backpack'); const n0 = await F(() => window.__b333psCity.kit().inv.length);
	for (let i = 0; i < 2; i++) { const at = await F(() => { const b = document.querySelector('#b3-pack [data-do=drop]'); b.scrollIntoView({ block: 'center' }); const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); await page.touchscreen.tap(...at); await settle(); }
	const n1 = await F(() => [window.__b333psCity.kit().inv.length, document.querySelectorAll('#b3-pack .b3-pack-sec[data-where=inv] .b3-pic').length]);
	A(n0 === 8 && J(n1) === J([7, 7]), 'and a thumb still drops a thing, in two taps', J([n0, n1]));

	// ---------- the day's end: what is in the garage
	await start({ width: 1280, height: 720 }); await F(() => { const C = window.__b333psCity; C.orders.now = null; C.orders.callIt(); });
	await waitFor(() => F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true; }), 6000);
	await F(() => { const C = window.__b333psCity; C.place.act(C.orders.now.from.door); C.place.act(C.places.home.door); }); const day = await waitFor(() => F(() => window.__b333psCity.dayOpen()), 5000);
	const dy = await rows('#b3-day', '.b3-shop-row'); await shot('garage');
	A(day && dy.length === 11 && dy.every((r) => good(r)) && new Set(dy.map((r) => r.pic)).size === 11, 'the garage at the day\'s end: eight things to ride and three to fit, all drawn', J(dy.filter((r) => !good(r))));
	A(errors.length === 0, 'no page errors', J(errors));
} catch (e) { A(false, 'the page test ran to its end', e && e.stack); } finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
