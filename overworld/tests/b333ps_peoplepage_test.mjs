// b333ps_peoplepage_test.mjs — b333ps simulator, on the page: the people who order, and the whole map.
// (Owner, 2026-12-03. The rules are b333ps_people_test; this is what the player sees and presses.)
//   the phone      an offer names who it is for and their address, shows how happy they are as a bar and a word, and
//                  a heart when it is from a place they like
//   at the door    whoever ordered stands there as themselves (person.js): their own look, waving
//   on time        handing it over says how they feel now; they are happier, they tipped, and the phone shows it
//   the whole map  a tap on the corner map, Q, or the controller's left shoulder opens it; the car coasts while it is
//                  up; the same again (or X / B, or a tap) puts it away. It names the restaurants and whose order it is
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
const PORT = 9713;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(80); } return false; }
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
async function open(vp) {
	const ctx = await browser.createBrowserContext(), page = await ctx.newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource|api\//i.test(m.text())) errors.push('console: ' + m.text()); });
	await page.evaluateOnNewDocument(() => {
		try { localStorage.setItem('micatro_sfx', '0'); } catch (e) { /* ignore */ }
		const pad = { id: 'Pro Controller (STANDARD GAMEPAD Vendor: 057e)', index: 0, connected: true, mapping: 'standard', timestamp: 0, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0, touched: false })) };
		window.__owFakePads = [pad]; window.__pad = pad;
	});
	await page.goto(`http://localhost:${PORT}/b333ps/city.html`, { waitUntil: 'domcontentloaded' });
	await page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 }); await page.evaluate(() => window.__b333psCity.calm());   // (tickets and weather have their own test: b333ps_lawpage_test)
	const t = { ctx, page, errors, F: (fn, ...a) => page.evaluate(fn, ...a), state: () => page.evaluate(() => window.__b333psCity.state()), shot: async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, name + '.png') }); } };
	t.going = (v, ms = 25000) => waitFor(async () => (await t.state()).speed >= v, ms);
	t.pad = (b, on, value) => page.evaluate((b, on, value) => { window.__pad.buttons[b] = { pressed: on, value: on ? (value == null ? 1 : value) : 0, touched: on }; window.__pad.timestamp++; }, b, on, value);
	return t;
}

try {
	const d = await open({ width: 1280, height: 720 });
	await sleep(400);
	// ---------- the phone
	await d.page.keyboard.press('KeyE');
	await waitFor(() => d.F(() => window.__b333psCity.phone.isOpen()), 4000);
	const ph = await d.F(() => {
		const C = window.__b333psCity, O = C.orders;
		return { people: C.people().length, cards: [...document.querySelectorAll('#b3-phone .b3-ph-card')].map((c, i) => { const o = O.offers[i], w = c.querySelector('.b3-ph-who'), bar = c.querySelector('.b3-ph-bar i'); return { what: c.querySelector('.b3-ph-what').textContent, name: o.to.who.name, address: o.to.address, happy: w && Number(w.dataset.happy), word: w && w.textContent, width: bar && bar.style.width, fav: o.to.who.favs.includes(C.places.restaurants.indexOf(o.from)), bar: bar ? bar.getBoundingClientRect().width : 0 }; }) };
	});
	A(ph.people === 30 && ph.cards.length === 2 && ph.cards.every((c) => c.what.includes(c.name + ', ' + c.address) && /^\d+ /.test(c.address)), 'each offer on the phone says who it is for and their address (' + (ph.cards[0] && ph.cards[0].what) + ')', J(ph));
	A(ph.cards.every((c) => c.happy === 50 && c.width === '50%' && /^Fine/.test(c.word) && c.bar > 20 && /favourite/.test(c.word) === c.fav), 'and how happy they are with him: a bar half full and "Fine" to begin with; a heart when it is from a place they like', J(ph.cards));
	await d.shot('people_phone');
	// ---------- at the door: whoever ordered, as themselves
	const who = await d.F(() => { const C = window.__b333psCity, O = C.orders, p = C.car.pose(); const n = O.accept(O.offers[0].id, { x: p.x, z: p.z }); C.phone.close(); return { id: n.to.who.id, name: n.to.who.name, look: n.to.who.look, first: n.to.who.first, pay: n.pay }; });
	await sleep(300);
	const fig = await d.F(() => { const C = window.__b333psCity, a0 = C.scene.getObjectByProperty('uuid', C.scene.uuid) && C.customer(); return a0; });
	const arm0 = await d.F(() => { const C = window.__b333psCity; let arm = null; C.scene.traverse((m) => { if (m.userData && m.userData.look && !m.userData.shop && m.children.length === 2) arm = m.children[1].rotation.z; }); return arm; });
	await sleep(250);
	const arm1 = await d.F(() => { const C = window.__b333psCity; let arm = null; C.scene.traverse((m) => { if (m.userData && m.userData.look && !m.userData.shop && m.children.length === 2) arm = m.children[1].rotation.z; }); return arm; });
	// everyone has two hands (owner, 2026-12-09: "Why Sokin only have 1 hand": the hand of the arm that waves had been lost into a comment, for every figure)
	const hands = await d.F(() => { const C = window.__b333psCity, out = []; C.scene.traverse((m) => { if (!(m.userData && m.userData.look && m.children.length === 2)) return; const skin = new C.THREE.Color(m.userData.look.skin), near = (g, y0, y1) => { const p = g.attributes.position, c = g.attributes.color; let n = 0; for (let i = 0; i < p.count; i++) if (p.getY(i) > y0 && p.getY(i) < y1 && Math.abs(c.getX(i) - skin.r) + Math.abs(c.getY(i) - skin.g) + Math.abs(c.getZ(i) - skin.b) < 0.01) n++; return n; }; out.push([m.userData.shop || 'someone', near(m.children[0].geometry, 0.76, 0.9), near(m.children[1].geometry, 0.48, 0.6)]); }); return out; });
	A(hands.length >= 4 && hands.some((h) => h[0] === 'studio') && hands.every((h) => h[1] > 20 && h[2] > 20), 'every figure standing in the town has two hands, the studio’s Sokin among them (' + hands.length + ' figures)', J(hands.filter((h) => !(h[1] > 20 && h[2] > 20)).slice(0, 5)));
	A(fig.shown && fig.who === who.id && fig.meshes === 2 && fig.parts >= 14 && fig.look.skin === who.look.skin && fig.look.hair === who.look.hair && fig.look.style === who.look.style && fig.look.top === who.look.top, who.name + ' stands at the door as themselves: their own skin, hair and clothes, drawn in two meshes', J(fig));
	A(arm0 !== null && arm1 !== null && arm0 !== arm1, 'and waves', J([arm0, arm1]));
	// ---------- on time: happier, and a tip
	const got = await d.F(() => { const C = window.__b333psCity, O = C.orders, n = O.now, cash0 = C.cash(); C.place.act(n.from.door); const said = C.place.act(n.to.door); return { said, happy: C.happy(), cash: C.cash() - cash0 }; });
	const gift = Math.round(who.pay * 0.3 * 0.5 * 4) / 4;
	A(got.happy[who.id] === 58 && got.said.includes(who.first + ' is fine ▲') && got.said.includes('(tip $' + gift.toFixed(2) + ')') && Math.abs(got.cash - (Math.round(who.pay * 1.5 * 4) / 4 + gift)) < 1e-9, 'handed over on time: "' + got.said + '". They are happier (50 to 58) and tipped $' + gift.toFixed(2), J(got));
	// (the next offer from the same person shows it)
	const again = await d.F((id) => { const C = window.__b333psCity, O = C.orders, me = C.people().find((p) => p.id === id); O.offers.length = 0; O.offersIn([{ id: 900, f: me.favs[0], b: me.b, c: me.id, pay: 8, life: 3000 }]); C.phone.open(); C.phone.frame(); const w = document.querySelector('#b3-phone .b3-ph-who'); const out = { happy: Number(w.dataset.happy), width: w.querySelector('i').style.width, word: w.textContent }; C.phone.close(); return out; }, who.id);
	A(again.happy === 58 && again.width === '58%' && /♥/.test(again.word), 'and their next order shows it on the phone: 58, from a favourite', J(again));
	// (regression, 2026-12-07: an offer that came or went while the phone was out moved the focus to another button)
	const stays = await d.F((id) => { const C = window.__b333psCity, O = C.orders, me = C.people().find((p) => p.id === id), f = () => (document.querySelector('#b3-phone .b3-focus') || {}).textContent; C.phone.open(); C.phone.frame(); C.phone.action('down', {}); const tile = f(), isTile = document.querySelector('#b3-phone .b3-focus').classList.contains('b3-ph-app'); O.offersIn([{ id: 900, f: me.favs[0], b: me.b, c: me.id, pay: 8, life: 3000 }, { id: 901, f: me.favs[1], b: me.b, c: me.id, pay: 9, life: 3000 }]); C.phone.frame(); const came = [O.offers.length, f()]; O.offersIn([{ id: 900, f: me.favs[0], b: me.b, c: me.id, pay: 8, life: 3000 }]); C.phone.frame(); const went = [O.offers.length, f()]; C.phone.action('up', {}); const up = f(); C.phone.close(); return { tile, isTile, came, went, up }; }, who.id);
	A(stays.isTile && stays.came[0] === 2 && stays.came[1] === stays.tile && stays.went[0] === 1 && stays.went[1] === stays.tile && stays.up === 'Accept', 'an offer that comes or goes while the phone is out leaves the focus on the button it was on', J(stays));

	// ---------- the whole map
	const mapBox = await d.F(() => { const r = document.getElementById('b3-map').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
	const big = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-bigmap'), c = C.bigMap.canvas, r = c.getBoundingClientRect(); let green = 0, tones = new Set(); if (!el.hidden && c.width) { const px = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < px.length; i += 16) { tones.add((px[i] >> 5) + ',' + (px[i + 1] >> 5) + ',' + (px[i + 2] >> 5)); if (px[i] < 120 && px[i + 1] > 220 && px[i + 2] > 100 && px[i + 2] < 180) green++; } } return { open: C.bigMap.isOpen(), hidden: el.hidden, w: r.width, h: r.height, vw: innerWidth, vh: innerHeight, green, tones: tones.size, note: el.querySelector('p').textContent, input: C.input() }; });
	await d.F(() => { const C = window.__b333psCity, O = C.orders, p = C.car.pose(); O.accept(O.offers[0].id, { x: p.x, z: p.z }); });
	await d.page.mouse.click(mapBox.x, mapBox.y);
	await waitFor(async () => (await big()).open, 4000); await sleep(200);
	const m1 = await big();
	A(m1.open && !m1.hidden && m1.w > 500 && m1.w <= m1.vw && m1.h <= m1.vh && m1.h > m1.w * 0.8 && m1.tones >= 5 && m1.green > 0 && /Pawtucket/.test(m1.note), 'a click on the corner map opens the whole map: it fills the screen\'s height (' + Math.round(m1.w) + ' px across), with the streets, the restaurants and the order\'s stop in green', J(m1));
	await d.page.keyboard.down('ArrowUp'); await sleep(150);
	const held = await big(); await d.page.keyboard.up('ArrowUp');
	A(held.open && held.input.gas === 0 && held.input.steer === 0, 'while it is up the pedals do nothing: the car coasts', J(held.input));
	await d.shot('people_map');
	await d.page.mouse.click(640, 360); await waitFor(async () => !(await big()).open, 4000);
	const m2 = await big();
	await d.page.keyboard.press('KeyQ'); await waitFor(async () => (await big()).open, 4000); const m3 = await big();
	await d.page.keyboard.press('KeyX'); await waitFor(async () => !(await big()).open, 4000); const m4 = await big();
	A(!m2.open && m2.hidden && m3.open && !m4.open, 'a click puts it away; Q opens it and X puts it away', J([m2.open, m3.open, m4.open]));
	await d.pad(4, true); await waitFor(async () => (await big()).open, 4000); await d.pad(4, false); await sleep(400); const m5 = await big();
	await d.pad(4, true); await waitFor(async () => !(await big()).open, 4000); await d.pad(4, false); await sleep(400); const m6 = await big();
	A(m5.open && !m6.open, 'a controller\'s left shoulder opens it and puts it away', J([m5.open, m6.open]));
	A((await d.F(() => window.__b333psCity.phone.isOpen())) === false && d.errors.length === 0, 'the phone stayed shut through all of that, and there were no errors', J(d.errors.slice(0, 3)));
	// ---------- the Regulars screen of the phone: everyone who orders on this map, and what he has made of them
	await d.F(() => { const C = window.__b333psCity; C.phone.open(); document.querySelector('#b3-phone .b3-ph-people').click(); });
	const readPeople = () => d.F(() => { const C = window.__b333psCity, O = C.orders; return { up: C.phone.regulars(), open: C.phone.isOpen(), head: (document.querySelector('#b3-phone .b3-ph-none') || {}).textContent, button: document.querySelector('#b3-phone .b3-ph-people').textContent, focus: (document.querySelector('#b3-phone .b3-focus') || {}).textContent, at: [...document.querySelectorAll('#b3-phone .b3-ph-person')].findIndex((r) => r.classList.contains('b3-ph-at')), offers: document.querySelectorAll('#b3-phone .b3-ph-card:not(.b3-ph-person)').length, met: Object.keys(O.happy).length, rows: [...document.querySelectorAll('#b3-phone .b3-ph-person')].map((r) => { const p = O.people.find((q) => String(q.id) === r.dataset.id); return { id: p.id, happy: Number(r.dataset.happy), is: O.happyOf(p.id), name: r.querySelector('b').textContent === p.name, address: r.querySelector('.b3-ph-what').textContent === p.address, favs: r.querySelector('.b3-ph-favs').textContent, want: '♥ ' + p.favs.map((i) => C.places.restaurants[i].name).join(', '), says: r.querySelector('.b3-ph-who span:last-child').textContent, bar: r.querySelector('.b3-ph-bar i').style.width }; }) }; });
	const rg = await readPeople();
	await d.shot('people_regulars');
	A(rg.up && rg.rows.length === 30 && rg.offers === 0 && rg.head === '30 people order here · ' + rg.met + ' you have delivered to' && rg.met >= 1 && rg.button === 'Back to the orders' && rg.focus === 'Back to the orders', 'Regulars on the phone: the thirty people of this map, and how many of them he has delivered to', J({ n: rg.rows.length, head: rg.head, button: rg.button, focus: rg.focus }));
	A(rg.rows.every((r) => r.name && r.address && r.favs === r.want && r.favs.split(', ').length === 3 && r.happy === r.is && r.bar === r.happy + '%') && rg.rows.every((r, i) => !i || rg.rows[i - 1].happy >= r.happy), 'each has their name, their address, their three favourite places and their happiness as a bar; the happiest come first', J(rg.rows.slice(0, 3)));
	const metRow = rg.rows.find((r) => !/^Not met yet/.test(r.says)), newRow = rg.rows.find((r) => /^Not met yet/.test(r.says));
	A(metRow && newRow && /tips [0-9]+%$/.test(metRow.says) && newRow.says === 'Not met yet · tips 15%' && newRow.happy === 50, 'someone delivered to has a word for how they feel and what they tip; the others say "Not met yet"', J([metRow, newRow]));
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowUp');
	const rg2 = await readPeople();
	await d.page.keyboard.press('KeyX');
	const rg3 = await readPeople();
	A(rg.at === 0 && rg2.at === 1 && rg2.up && rg3.open && !rg3.up && rg3.rows.length === 0 && rg3.button === 'Regulars', 'Down and Up go through the people; cancel goes back to the orders with the phone still out', J({ at: [rg.at, rg2.at], up: rg3.up, open: rg3.open, button: rg3.button }));
	await d.F(() => { const C = window.__b333psCity; C.phone.regulars(true); });
	await d.page.keyboard.press('KeyZ');
	const rg4 = await readPeople();
	await d.F(() => window.__b333psCity.phone.close());
	A(rg4.open && !rg4.up, 'confirm on "Back to the orders" goes back too', J({ up: rg4.up, open: rg4.open }));
	await d.ctx.close();

	// ---------- a phone: a tap on the corner map opens it, and it fits the screen; a tap puts it away
	for (const vp of [{ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, { width: 844, height: 390, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }]) {
		const m = await open(vp), name = vp.width > vp.height ? 'on its side' : 'upright';
		await sleep(300);
		await m.page.tap('#b3-map');
		const opened = await waitFor(() => m.F(() => window.__b333psCity.bigMap.isOpen()), 4000); await sleep(200);
		const box = await m.F(() => { const c = window.__b333psCity.bigMap.canvas.getBoundingClientRect(), p = document.querySelector('#b3-bigmap p').getBoundingClientRect(); return { l: c.left, t: c.top, r: c.right, b: c.bottom, pb: p.bottom, pt: p.top, vw: innerWidth, vh: innerHeight }; });
		await m.shot('people_map_' + (vp.width > vp.height ? 'side' : 'upright'));
		await m.page.tap('#b3-bigmap');
		const shut = await waitFor(() => m.F(() => !window.__b333psCity.bigMap.isOpen()), 4000);
		A(opened && shut && box.l >= 0 && box.t >= 0 && box.r <= box.vw && box.b <= box.vh && box.pb <= box.vh && box.pt >= box.b - 1 && Math.min(box.r - box.l, box.b - box.t) > Math.min(box.vw, box.vh) * 0.7, 'a phone ' + name + ': a tap on the corner map opens the whole map, all of it on the screen with its line under it; a tap puts it away', J(box));
		await m.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }


await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
