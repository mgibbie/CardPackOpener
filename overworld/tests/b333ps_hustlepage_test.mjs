// b333ps_hustlepage_test.mjs — b333ps simulator, on the page: the hustle (Plans/B333PS_HUSTLE_PLAN.md), stage by stage.
//   stage 11   the Backpack screen: from the phone; what he carries and what is in the boot; move, drop (twice);
//              keyboard, controller and touch; the boot only by the car; kept when the page is reloaded
//   stage 17   the songs: the YARYAR starters, the phone's Music list, a friend picked up and a song with him recorded
//   stage 16   the studio: Sokin books a session; the falling-block game by keyboard and controller; the 24th bar is a song
//   stage 14   selling: a sample at a door, the text on Messages, a counter-offer, the hand-over, the money
//   stage 13   the grow room at his own door: set up a pot, fill, plant, water, watch it grow, harvest, pack; sleeping
//   stage 12   the people he buys from: the act button talks at their door; buying pays and gives; walking away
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
const PORT = 9717;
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
	if (process.env.SLOW) await page.emulateCPUThrottling(Number(process.env.SLOW));   // (to try the test as a slow machine would run it)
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
	// (not a fixed wait: a press is taken up when the game next draws, and a slow test machine draws a few frames a second)
	t.settle = (n = 4) => page.evaluate((n) => new Promise((done) => { const C = window.__b333psCity, f0 = C.frames().frames, t0 = performance.now(); const look = () => (C.frames().frames >= f0 + n || performance.now() - t0 > 4000 ? done() : setTimeout(look, 15)); look(); }), n);
	// (every message the game pops up, kept: another may come over it before the test looks)
	await page.evaluate(() => { window.__pops = []; const el = document.getElementById('b3-pop'); new MutationObserver(() => { const s = el.textContent; if (s && window.__pops[window.__pops.length - 1] !== s) window.__pops.push(s); }).observe(el, { childList: true, characterData: true, subtree: true }); });
	t.pops = () => page.evaluate(() => window.__pops.slice());
	return t;
}
try {
	const d = await open({ width: 1280, height: 720 });
	await d.settle();
	const read = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-pack'); return { open: C.backpack.isOpen(), kit: C.kit(), heads: [...el.querySelectorAll('.b3-pack-h')].map((h) => h.textContent), rows: [...el.querySelectorAll('.b3-pack-row')].map((r) => r.closest('.b3-pack-sec').dataset.where + '|' + r.querySelector('b').textContent + '|' + [...r.querySelectorAll('button')].map((b) => b.textContent + (b.disabled ? '(off)' : '')).join(',')), notes: [...el.querySelectorAll('.b3-ph-none')].map((p) => p.textContent), note: el.querySelector('.b3-note').textContent, focus: (el.querySelector('.b3-focus') || {}).textContent, modal: C.place.modal() }; });
	// ---------- from the phone
	await d.page.keyboard.press('KeyE');
	await waitFor(() => d.F(() => window.__b333psCity.phone.isOpen()), 4000);
	const ph = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].filter((x) => !x.hidden).map((b) => b.textContent));
	await d.F(() => document.querySelector('#b3-phone .b3-ph-bag').click());
	const p0 = await read(), phoneShut = await d.F(() => !window.__b333psCity.phone.isOpen());
	A(ph[0] === 'Messages' && ph[1] === 'Backpack' && ph.includes('Call it a day') && ph.indexOf('Call it a day') === ph.length - 2 && p0.open && phoneShut && p0.modal && p0.heads.join('|') === 'On you · 0 of 8|In the boot · 0 of 12' && p0.notes.join('|') === 'Nothing on you.|The boot is empty.' && p0.focus === 'Put it away', 'the phone has a Backpack button; it opens the Backpack: nothing on him, an empty boot', J([ph, p0.heads, p0.notes]));
	// ---------- things in it: move to the boot, and back; only what fits
	await d.F(() => { const C = window.__b333psCity; C.give('seed:ogkush', 13); C.give('soil', 2); C.give('seed:gdp', 8, 'boot'); });
	await d.settle();
	const p1 = await read();
	A(p1.rows.join(' / ') === 'inv|OG Kush seed ×10|To the boot,Drop / inv|OG Kush seed ×3|To the boot,Drop / inv|Bag of soil ×2|To the boot,Drop / boot|Granddaddy Purple seed ×8|Carry,Drop' && p1.heads[0] === 'On you · 3 of 8' && p1.kit.byBoot, 'what he has is listed by name and number, each with a way to the boot (or to him) and a way to drop it', J(p1.rows));
	// keyboard: Down to the second row's "To the boot", Z
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowDown');
	const f2 = (await read()).focus; await d.page.keyboard.press('KeyZ'); await d.settle();
	const p2 = await read();
	A(f2 === 'To the boot' && p2.kit.inv.length === 2 && J(p2.kit.boot) === J([{ id: 'seed:gdp', n: 8 }, { id: 'seed:ogkush', n: 3 }]) && p2.heads.join('|') === 'On you · 2 of 8|In the boot · 2 of 12', 'Down and Z: the three seeds go to the boot', J(p2.kit));
	// the controller (Nintendo layout: the right face button confirms): on the first row's button now
	await d.F(() => { const b = [...document.querySelectorAll('#b3-pack button')]; b.forEach((x) => x.classList.remove('b3-focus')); });
	for (let i = 0; i < 12; i++) await d.page.keyboard.press('ArrowUp');
	await d.pad(1, true); await d.settle(); await d.pad(1, false); await d.settle();
	const p3 = await read();
	A(p3.kit.inv.length === 1 && p3.kit.inv[0].id === 'soil' && J(p3.kit.boot) === J([{ id: 'seed:gdp', n: 8 }, { id: 'seed:ogkush', n: 10 }, { id: 'seed:ogkush', n: 3 }]), 'the controller\'s right face button presses it too: ten more seeds in the boot', J(p3.kit));
	// drop is pressed twice
	await d.F(() => document.querySelector('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="drop"]').click()); await d.settle();
	const p4 = await read();
	await d.F(() => document.querySelector('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="drop"]').click()); await d.settle();
	const p5 = await read();
	A(p4.kit.inv.length === 1 && p4.rows[0] === 'inv|Bag of soil ×2|To the boot,Sure?' && p5.kit.inv.length === 0 && p5.note === 'Dropped: Bag of soil ×2', 'Drop asks once ("Sure?") and the second press drops it', J([p4.rows[0], p5.note]));
	// ---------- the boot is by the car: on foot and away from it, it cannot be reached
	await d.page.keyboard.press('KeyX');
	const shut = await read();
	await d.F(() => { const C = window.__b333psCity; C.give('baggie', 5); C.getOut(); });
	await waitFor(() => d.F(() => !!window.__b333psCity.state().foot), 4000); await d.settle();
	const near = await d.F(() => window.__b333psCity.kit().byBoot);
	await d.F(() => { const C = window.__b333psCity, p = C.car.pose(); C.walker.put(p.x + 12, p.z + 9, 0); });
	await waitFor(() => d.F(() => !window.__b333psCity.kit().byBoot), 4000);
	await d.F(() => window.__b333psCity.backpack.open()); await d.settle();
	const far = await read();
	A(!shut.open && !shut.modal && near && !far.kit.byBoot && far.notes.includes('Go to the car to reach the boot.') && far.rows.length === 1 && far.rows[0] === 'inv|Baggies ×5|To the boot(off),Drop', 'X puts it away; standing by the car the boot is in reach; away from it, it is not, and nothing can be put in it', J(far));
	await d.F(() => { const C = window.__b333psCity; C.backpack.close(); C.getIn(); });
	// ---------- stage 12: the people he buys from. On foot at Gus's door the act button talks; buying pays and gives
	const sh = await d.F(() => { const C = window.__b333psCity; return { shops: C.shops, wallet: C.purse(), figures: C.shops.length }; });
	await d.F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'hardware'); C.orders.earned = 50; C.getOut(); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Gus'), 4000);
	const prompt = await d.F(() => ({ near: window.__b333psCity.place.near(window.__b333psCity.walker), wallet: window.__b333psCity.purse() }));
	await d.page.keyboard.press('KeyZ');
	const talking = await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const readTalk = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-talk'); return { open: C.talkBox.isOpen(), who: el.querySelector('.b3-talk-who').textContent, says: el.querySelector('.b3-talk-says').textContent, picks: [...el.querySelectorAll('.b3-talk-pick')].map((b) => b.textContent), focus: (el.querySelector('.b3-focus') || {}).textContent, told: el.querySelector('.b3-talk-told').textContent, wallet: C.purse(), spent: C.spent(), kit: C.kit().inv, modal: C.place.modal() }; });
	const t0 = await readTalk();
	A(sh.shops.length === 8 && sh.shops.filter((q) => /^store:pawtucket:/.test(q.id)).length === 5 && sh.wallet === 0 && prompt.near === 'Talk to Gus' && prompt.wallet === 50 && talking && t0.who === 'Gus' && /Bucket Hardware/.test(t0.says) && t0.picks.length === 5 && t0.focus === 'Growing gear' && t0.modal, 'eight people to deal with on the home map (the first three, and five shops spread over it); on foot at Gus\'s door the button says "Talk to Gus", and Z talks to him', J([prompt, t0]));
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const t1 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await d.settle();
	await d.page.keyboard.press('ArrowDown'); await d.pad(1, true); await d.settle(); await d.pad(1, false); await d.settle();
	const t2 = await readTalk();
	A(/You have \$50/.test(t1.says) && t1.picks[0] === 'Bag of soil · $6' && t2.spent === 21 && t2.wallet === 29 && J(t2.kit.slice(-2)) === J([{ id: 'soil', n: 1 }, { id: 'pot', n: 1 }]) && t2.told === 'Bought: Plant pot' && /You have \$29/.test(t2.says) && t2.focus === 'Plant pot · $15', 'Z buys a bag of soil, Down and the controller buy a pot: $21 spent, both in the backpack, and he is still at the counter', J(t2));
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowUp'); await d.page.keyboard.press('KeyZ'); await d.settle(); await d.page.keyboard.press('KeyZ'); await d.settle();
	const t3 = await readTalk();
	A(t3.spent === 36 && t3.wallet === 14 && t3.picks[1] === 'Plant pot · $15 (Not enough money)' && t3.told === 'Not enough money', 'a second pot leaves $14; the third is marked "Not enough money" and pressing it buys nothing', J(t3));
	await d.page.keyboard.press('KeyX');
	const t4 = await readTalk();
	await d.F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'seeds'); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Ray-Ray'), 4000);
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	await d.F(() => document.querySelector('#b3-talk .b3-talk-pick').click()); await d.settle();
	const t5 = await readTalk();
	await d.F(() => { [...document.querySelectorAll('#b3-talk .b3-talk-pick')].find((b) => /^OG Kush seed/.test(b.textContent)).click(); }); await d.settle();
	const t6 = await readTalk();
	await d.F(() => { const C = window.__b333psCity; C.talkBox.close(); C.getIn(); });
	A(!t4.open && !t4.modal && t5.who === 'Ray-Ray' && t5.picks.includes('OG Kush seed · $12') && t5.picks.includes('Bucket Haze seed · $12') && !t5.picks.some((p) => /^GG4/.test(p)) && t6.spent === 48 && t6.kit.some((s) => s.id === 'seed:ogkush' && s.n === 1), 'X walks away; Ray-Ray sells a seed of each strain a new driver may have, and a click buys one', J([t5.picks, t6.spent]));
	// ---------- stage 13: the grow room. On foot at his own door the act button opens it; fill, plant, water, harvest, pack
	const g0 = await d.F(() => { const C = window.__b333psCity, h = C.places.home.door; C.give('can', 1); C.give('baggie', 6); C.getOut(); C.walker.put(h.x, h.z, 0); return C.grow(); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Grow room'), 4000);
	const gPrompt = await d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker));
	await d.page.keyboard.press('KeyZ');
	const gOpen = await waitFor(() => d.F(() => window.__b333psCity.growRoom.isOpen()), 4000);
	const readGrow = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-grow'); return { open: C.growRoom.isOpen(), head: el.querySelector('.b3-grow-head span').textContent, pots: [...el.querySelectorAll('.b3-grow-pot')].map((r) => r.dataset.stage + '|' + r.querySelector('b').textContent + '|' + r.querySelector('.b3-pack-what span').textContent + '|' + [...r.querySelectorAll('button')].map((b) => b.textContent).join(',')), buds: [...el.querySelectorAll('.b3-grow-buds')].map((r) => r.querySelector('b').textContent + '|' + [...r.querySelectorAll('button')].map((b) => b.textContent).join(',')), note: el.querySelector('.b3-note').textContent, focus: (el.querySelector('.b3-focus') || {}).textContent, grow: C.grow(), kit: C.kit().inv, modal: C.place.modal() }; });
	const g1 = await readGrow();
	A(g0.pots === 2 && gPrompt === 'Grow room' && gOpen && g1.modal && g1.head === 'Pots: 2 of 8' && g1.pots.length === 2 && g1.pots[0] === 'empty|Pot 1|An empty pot.|Fill with soil' && g1.focus === 'Set up a pot', 'on foot at his own door the button says "Grow room", and Z opens it: two empty pots (and the pots he bought can be set up)', J(g1.pots));
	await d.page.keyboard.press('KeyZ'); await d.settle(); await d.page.keyboard.press('KeyZ'); await d.settle();   // set up the two pots from Gus
	const gSet = await readGrow(); await d.page.keyboard.press('KeyZ'); await d.settle();                // fill pot 1 (the focus is on it)
	const g2 = await readGrow();
	await d.pad(1, true); await d.settle(); await d.pad(1, false); await d.settle();                       // plant (the controller): the focus stays on pot 1's button
	const g3 = await readGrow();
	A(gSet.focus === 'Fill with soil' && g2.head === 'Pots: 4 of 8' && g2.pots[0] === 'soil|Pot 1|Soil, waiting for a seed.|Plant OG Kush,Throw out' && g2.focus === 'Plant OG Kush' && g3.pots[0].startsWith('growing|Pot 1 · OG Kush|0% grown · dry! It wants water') && g3.grow.beds[0].strain === 'ogkush' && !g3.kit.some((s) => s.id === 'seed:ogkush' || s.id === 'soil' || s.id === 'pot'), 'Z sets up the two pots and fills pot 1 with soil; the controller plants the OG Kush seed: each thing is used up, and it wants water', J([g2.pots[0], g3.pots[0]]));
	await d.F(() => document.querySelector('#b3-grow .b3-grow-pot[data-i="0"] button[data-do="water"]').click());
	await waitFor(() => d.F(() => window.__b333psCity.grow().beds[0].g > 20), 6000);
	const g4 = await readGrow();
	A(g4.grow.beds[0].g > 20 && g4.grow.beds[0].wet < 3.2 * 3600 && /^growing\|Pot 1 · OG Kush\|\d+% grown · Good\|Throw out$/.test(g4.pots[0]), 'watered, it grows by itself as he watches (the day\'s clock), and no longer asks for water', J(g4.pots[0]));
	await d.F(() => { const C = window.__b333psCity, g = C.grow(); g.beds[0].g = 8 * 3600; C.grow(g); }); await d.settle();
	const g5 = await readGrow();
	await d.F(() => document.querySelector('#b3-grow button[data-do="harvest"]').click()); await d.settle();
	const g6 = await readGrow();
	A(g5.pots[0] === 'ripe|Pot 1 · OG Kush|Ripe: Good. Cut it.|Harvest' && g6.pots[0].startsWith('empty|') && g6.note === 'Harvested: 4 of OG Kush (Good)' && g6.buds.length === 1 && g6.buds[0] === 'OG Kush buds (Good) ×4|Bag one,Bag them all' && g6.kit.some((s) => s.id === 'bud:ogkush:2' && s.n === 4), 'ripe, it is cut: four of OG Kush (Good) in the backpack, the pot empty, and the packing rows appear', J([g5.pots[0], g6.buds]));
	await d.F(() => document.querySelector('#b3-grow button[data-do="bagall"]').click()); await d.settle();
	const g7 = await readGrow();
	await d.page.keyboard.press('KeyX');
	const g8 = await readGrow();
	await d.F(() => window.__b333psCity.getIn());
	A(g7.note === 'Packed 4 bags' && g7.buds.length === 0 && g7.kit.some((s) => s.id === 'bag:ogkush:2' && s.n === 4) && g7.kit.some((s) => s.id === 'baggie' && s.n === 7) && !g8.open && !g8.modal, '"Bag them all" packs the four into baggies (four baggies used); X leaves', J(g7.kit));
	// ---------- stage 14: selling. A sample at a door wins a customer; they text; he answers; he hands it over at their door
	const who14 = await d.F(async () => { const C = window.__b333psCity, DL = await import('/b333ps/js/deals.js'); const p = C.people().find((q) => { const t = DL.tasteOf(q); return t.prospect && t.standard <= 2; }); C.getOut(); C.walker.put(p.door.x, p.door.z, 0); return { id: p.id, first: p.first, name: p.name, address: p.address, happy: C.happy()[p.id] == null ? 50 : C.happy()[p.id], purse: C.purse() }; });
	await waitFor(() => d.F((f) => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Knock: ' + f, who14.first), 4000);
	const kPrompt = await d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker));
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const k0 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const k1 = await readTalk(), c1 = await d.F(() => window.__b333psCity.deals());
	await d.page.keyboard.press('KeyZ'); await d.settle();
	A(kPrompt === 'Knock: ' + who14.first && k0.who === who14.name && k0.picks[0] === 'A free sample: OG Kush, a bag (Good)' && k0.picks.length === 2 && k1.told === who14.first + ' is a customer now' && c1.cust[who14.id] === 0 && k1.kit.some((s) => s.id === 'bag:ogkush:2' && s.n === 3) && !(await readTalk()).open, 'at a stranger\'s door the button says "Knock"; Z offers a bag as a free sample, and they are a customer', J([k0.picks, k1.told]));
	// their text, on the phone's Messages
	await d.F((id) => { const C = window.__b333psCity; C.deals({ cust: { [id]: 0 }, open: [{ id: 1, who: id, strain: 'ogkush', n: 2, min: 0, pay: 50, left: 2400 }], wait: 30000, n: 1 }); C.phone.open(); }, who14.id);
	await d.settle();
	const mBtn = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].filter((x) => !x.hidden).map((b) => b.textContent));
	const dots = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-alert')].map((b) => b.textContent + '|' + getComputedStyle(b, '::after').backgroundColor));
	A(J(dots) === J(['Messages (1)|rgb(255, 77, 77)']), 'a text waiting puts a red dot on the Messages tile, and on no other', J(dots));
	await d.F(() => document.querySelector('#b3-phone .b3-ph-msgs').click()); await d.settle();
	const readMsgs = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-msgs'); return { open: C.messages.isOpen(), head: el.querySelector('.b3-ph-none').textContent, rows: [...el.querySelectorAll('.b3-msg')].map((r) => [...r.querySelectorAll('.b3-pack-what > *')].map((x) => x.textContent).join('|') + '||' + [...r.querySelectorAll('button')].map((b) => b.textContent).join(',')), note: el.querySelector('.b3-note').textContent, focus: (el.querySelector('.b3-focus') || {}).textContent, deals: C.deals(), modal: C.place.modal() }; });
	const m0 = await readMsgs();
	A(mBtn[0] === 'Messages (1)' && mBtn[1] === 'Backpack' && mBtn.indexOf('Call it a day') === mBtn.length - 2 && m0.open && m0.modal && m0.head === '1 customer. They text when they want something.' && m0.rows.length === 1 && m0.rows[0].startsWith(who14.name + ' · ' + who14.address + '|2 bags of OG Kush · $50.00|Answer within ') && m0.rows[0].endsWith('||Yes,Ask for more,No') && m0.focus === 'Yes', 'the phone\'s Messages button counts the texts waiting; the text says who, where, what, how much and how long he has to answer', J([mBtn, m0.rows]));
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('KeyZ'); await d.settle();
	const m1 = await readMsgs();
	await d.page.keyboard.press('ArrowUp'); await d.pad(1, true); await d.settle(); await d.pad(1, false); await d.settle();
	const m2 = await readMsgs();
	await d.page.keyboard.press('KeyX');
	A(m1.deals.open[0].countered && (m1.deals.open[0].pay === 60 || m1.deals.open[0].pay === 50) && /They will pay|No more than/.test(m1.note) && !m1.rows[0].includes('Ask for more') && m2.deals.open[0].on && /Deliver within \d:\d\d/.test(m2.rows[0]) && m2.rows[0].includes('You have it on you.') && m2.rows[0].endsWith('||') && !(await readMsgs()).open, 'Down and Z ask for more (once: they say yes or no); the controller says Yes: it is on, with minutes to deliver, and he has it on him', J([m1.note, m2.rows]));
	// at their door again: hand it over
	const price = m2.deals.open[0].pay;
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const h0 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const h1 = await readTalk(), sold = await d.F((id) => { const C = window.__b333psCity; return { made: C.made(), n: C.sold(), purse: C.purse(), deals: C.deals(), happy: C.happy()[id] }; }, who14.id);
	await d.F(() => { const C = window.__b333psCity; C.talkBox.close(); });
	A(h0.picks[0] === 'Hand over 2 bags of OG Kush · $' + price.toFixed(2) && h1.told === 'Sold: +$' + price.toFixed(2) && sold.made === price && sold.n === 1 && sold.purse === who14.purse + price && sold.deals.open.length === 0 && sold.deals.cust[who14.id] === 1 && sold.happy > who14.happy && h1.kit.some((s) => s.id === 'bag:ogkush:2' && s.n === 1), 'at their door he hands over the two bags: paid, the order done, one bag left, and they are happier', J([h0.picks, sold]));
	// and a text comes by itself, as the day's clock runs
	await d.F((id) => { const C = window.__b333psCity; C.deals({ cust: { [id]: 1 }, open: [], wait: 20, n: 1 }); }, who14.id);
	const texted = await waitFor(() => d.F(() => window.__b333psCity.deals().open.length === 1), 8000), popped = (await d.pops()).filter((p) => p.startsWith('Text from ')).pop() || '';
	await d.F(() => { const C = window.__b333psCity; const g = C.deals(); g.open = []; g.wait = 90000; C.deals(g); C.getIn(); });
	A(texted && popped.startsWith('Text from ' + who14.first + ': '), 'left to itself, a customer who lives here texts an order ("' + popped + '")');
	// ---------- stage 16: the studio. Sokin books a session; the falling-block game; 24 bars is a song
	await d.F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'studio'); C.orders.earned += 100; C.getOut(); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Sokin'), 4000);
	const st0 = await d.F(() => ({ cut: window.__b333psCity.cut(), spent: window.__b333psCity.spent() }));
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const dz = await readTalk();
	await d.page.keyboard.press('KeyZ');
	const inBooth = await waitFor(() => d.F(() => window.__b333psCity.booth.isOpen() && !window.__b333psCity.talkBox.isOpen()), 4000);
	const readBooth = () => d.F(() => { const C = window.__b333psCity, G = C.booth.game, el = document.getElementById('b3-booth'); return { open: C.booth.isOpen(), bars: el.querySelector('.b3-booth-bars').textContent, note: el.querySelector('.b3-note').textContent, quit: el.querySelector('.b3-booth-quit').textContent, x: G && G.piece ? G.piece.x : null, r: G && G.piece ? G.piece.r : null, k: G && G.piece ? G.piece.k : null, t: G ? G.t : 0, filled: G ? G.board.flat().filter(Boolean).length : 0, won: !!(G && G.won), over: !!(G && G.over), modal: C.place.modal(), drawn: (() => { const cv = el.querySelector('.b3-booth-cv'), px = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < px.length; i += 16) if (px[i] > 120 || px[i + 1] > 120 || px[i + 2] > 120) n++; return n; })() }; });
	const b0 = await readBooth();
	A(dz.who === 'Sokin' && dz.picks[0] === 'Book a session · $40' && inBooth && b0.modal && b0.bars === 'Bar 0 of 24' && b0.x !== null && b0.drawn > 20 && (await d.F(() => window.__b333psCity.spent())) === st0.spent + 40, 'Sokin books a session for $40 and The Booth opens: an empty tape, a piece falling, "Bar 0 of 24"', J(b0));
	await d.page.keyboard.press('ArrowLeft'); await d.page.keyboard.press('ArrowLeft'); const b1 = await readBooth();
	await d.page.keyboard.press('ArrowRight'); const b2 = await readBooth();
	await d.page.keyboard.press('KeyZ'); const b3 = await readBooth();
	await d.pad(1, true); await d.settle(); await d.pad(1, false); await d.settle(); const b3b = await readBooth();
	await d.page.keyboard.press('ArrowUp'); await d.settle(); const b4 = await readBooth();
	A(b1.x === b0.x - 2 && b2.x === b1.x + 1 && b3.r === 1 && b3b.r === 2 && b4.filled >= 3 && b4.t > b0.t && (b4.k !== b0.k || b4.filled > 0), 'Left, Left and Right move it; Z and the controller turn it; Up drops it, and the next piece comes; the tape runs by itself', J([b0.x, b1.x, b2.x, b3.r, b3b.r, b4.filled]));
	// cancel asks first; then a won session: the last bar is laid by a real drop
	await d.page.keyboard.press('KeyX'); const q1 = await readBooth();
	A(q1.open && q1.quit === 'Sure? The take is lost', 'X asks before walking out: the take would be lost');
	await d.F(() => { const G = window.__b333psCity.booth.game; G.board.forEach((row) => row.fill(0)); const land = G.cells({ ...G.piece, y: G.shadow() }), low = Math.max(...land.map((c) => c[1])), holes = land.filter((c) => c[1] === low).map((c) => c[0]); G.bars = 23; G.board[19] = Array.from({ length: 10 }, (q, x) => (holes.includes(x) ? 0 : 1)); });
	await d.page.keyboard.press('ArrowUp');
	const wonIt = await waitFor(() => d.F(() => window.__b333psCity.booth.game && window.__b333psCity.booth.game.won && document.querySelector('#b3-booth .b3-booth-quit').textContent === 'Leave the booth' && document.querySelector('#b3-booth .b3-booth-bars').textContent === 'Bar 24 of 24'), 4000), b5 = await readBooth();
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const st1 = await d.F(() => ({ cut: window.__b333psCity.cut(), open: window.__b333psCity.booth.isOpen(), modal: window.__b333psCity.place.modal(), pops: window.__pops.slice() }));
	await d.F(() => window.__b333psCity.getIn());
	A(wonIt && b5.bars === 'Bar 24 of 24' && /That's a wrap/.test(b5.note) && b5.quit === 'Leave the booth' && st1.cut === st0.cut + 1 && !st1.open && !st1.modal && st1.pops.some((p) => /^Recorded: ".+"$/.test(p)), 'the 24th bar: "That\'s a wrap", and leaving the booth he has a song recorded', J([b5, st1]));
	// ---------- stage 17: the songs. The starters; the Music list; a friend is picked up and a song with them recorded
	const sg0 = await d.F(() => window.__b333psCity.songs());
	await d.F(() => { const C = window.__b333psCity; C.phone.open(); }); await d.settle();
	const footNow = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].filter((x) => !x.hidden).map((b) => b.textContent.replace(/ \(\d+\)$/, '')));
	await d.F(() => document.querySelector('#b3-phone .b3-ph-music').click()); await d.settle();
	const ml = await d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-music'); return { open: C.musicList.isOpen(), head: el.querySelector('.b3-ph-none').textContent, songs: [...el.querySelectorAll('.b3-song b')].map((b) => b.textContent), friends: [...el.querySelectorAll('.b3-friend')].map((r) => r.querySelector('b').textContent + '|' + r.querySelector('span').textContent), modal: C.place.modal() }; });
	// the car's music: off here (the test has the site's sounds off); the switch turns it on and a song is picked
	const r0 = await d.F(() => ({ ...window.__b333psCity.radio.state(), bar: [...document.querySelectorAll('#b3-music .b3-music-bar button')].map((b) => b.textContent), now: document.querySelector('#b3-music .b3-music-now').textContent, focus: (document.querySelector('#b3-music .b3-focus') || {}).textContent }));
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const r1 = await d.F(() => ({ ...window.__b333psCity.radio.state(), label: document.querySelector('#b3-music .b3-music-on').textContent }));
	// (read in the same breath as the tap: there are no song files on a test machine, so the radio soon skips on)
	const r2 = await d.F(() => { const C = window.__b333psCity; [...document.querySelectorAll('#b3-music .b3-song')].find((b) => /^MONEYBALL/.test(b.textContent)).click(); C.musicList.frame(); return { ...C.radio.state(), marked: [...document.querySelectorAll('#b3-music .b3-song-on b')].map((b) => b.textContent) }; });
	await d.F(() => document.querySelector('#b3-music .b3-music-on').click()); await d.settle();
	const r3 = await d.F(() => ({ ...window.__b333psCity.radio.state(), kept: JSON.parse(localStorage.getItem('b333ps_music_v1')), paused: window.__b333psCity.radioEl.paused }));
	A(!r0.on && J(r0.bar) === J(['Music: off', 'Back', 'Next']) && r0.now === 'The music is off.' && r0.focus === 'Music: off' && r1.on && r1.label === 'Music: on' && r1.now && r1.have === 8 && r2.title === 'MONEYBALL' && r2.url.startsWith('/b333ps/audio/') && r2.url.endsWith('.m4a') && J(r2.marked) === J(['MONEYBALL']) && !r3.on && r3.paused && r3.kept.on === false, 'the Music screen has the switch, Back and Next: Z turns the music on, a tap on a song plays that one (marked in the list), and the switch turns it off and is kept', J([r0, r1, r2.url, r3.kept]));
	await d.page.keyboard.press('KeyX');
	A(sg0.all === 172 && sg0.starters.length === 7 && sg0.starters.includes('MONEYBALL') && sg0.got.length === 8 && sg0.recorded.length === 1 && J(footNow) === J(['Messages', 'Backpack', 'Music', 'Shop', 'Inventory', 'Map', 'Regulars', 'Call it a day', 'Put it away']) && ml.open && ml.modal && /^8 of 172 songs\. Record the rest at The Booth: 83 of his own, and 81 with friends he has to bring along\.$/.test(ml.head) && ml.songs.length === 8 && ml.songs.includes('TheFiverDriver') && ml.friends.length === 3 && ml.friends[0] === 'Hearteyez|77 songs to record' && !(await d.F(() => window.__b333psCity.musicList.isOpen())), 'he has the seven YARYAR songs and the one he recorded; the phone\'s Music lists them, what is left, and the three friends to bring', J([ml.head, ml.friends.slice(0, 2), footNow]));
	const fr = sg0.artists.find((a) => a.name === 'Hearteyez');
	await d.F((a) => { const C = window.__b333psCity; C.orders.earned += 60; C.getOut(); C.walker.put(a.door.x, a.door.z, 0); }, fr);
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Hearteyez'), 4000);
	const seen = await waitFor(() => d.F(() => window.__b333psCity.songs().artists.find((a) => a.name === 'Hearteyez').shown), 4000), farOnes = await d.F(() => window.__b333psCity.songs().artists.filter((a) => a.shown).length);
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const f0 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const f1 = await readTalk(), sg1 = await d.F(() => window.__b333psCity.songs());
	await d.page.keyboard.press('KeyX'); await d.settle();
	const gone = await d.F(() => ({ near: window.__b333psCity.place.near(window.__b333psCity.walker), shown: window.__b333psCity.songs().artists.find((a) => a.name === 'Hearteyez').shown }));
	A(seen && farOnes <= 3 && f0.who === 'Hearteyez' && /still got 77 to lay down/.test(f0.says) && f0.picks[0] === 'Come to the studio with me' && f1.told === 'Hearteyez is riding with you' && J(sg1.crew) === J(['Hearteyez']) && sg1.next && J(sg1.next.feat) === J(['Hearteyez']) && !gone.shown && gone.near !== 'Talk to Hearteyez', 'on foot at a friend\'s door: "Talk to Hearteyez"; asked, he rides along and is no longer standing there; the next session would record one with him on it', J([f0.says, sg1.crew, sg1.next]));
	await d.F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'studio'); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Sokin'), 4000);
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	const dz2 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.booth.isOpen()), 4000);
	await d.F(() => { const G = window.__b333psCity.booth.game; const land = G.cells({ ...G.piece, y: G.shadow() }), low = Math.max(...land.map((c) => c[1])), holes = land.filter((c) => c[1] === low).map((c) => c[0]); G.bars = 23; G.board[19] = Array.from({ length: 10 }, (q, x) => (holes.includes(x) ? 0 : 1)); });
	await d.page.keyboard.press('ArrowUp');
	await waitFor(() => d.F(() => window.__b333psCity.booth.game && window.__b333psCity.booth.game.won && document.querySelector('#b3-booth .b3-booth-quit').textContent === 'Leave the booth'), 4000);
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const sg2 = await d.F(() => ({ ...window.__b333psCity.songs(), pops: window.__pops.slice() }));
	await d.F(() => window.__b333psCity.getIn());
	A(dz2.says.includes('I see you brought Hearteyez.') && dz2.says.includes('Next on the board: "' + sg1.next.title + '", with Hearteyez.') && sg2.got.length === 9 && sg2.recorded.includes(sg1.next.id) && sg2.pops.includes('Recorded: "' + sg1.next.title + '" with Hearteyez') && J(sg2.crew) === J(['Hearteyez']) && sg2.artists.find((a) => a.name === 'Hearteyez').left === 76, 'Sokin sees who he brought and names the song; the session won, that song is his, and there are 76 left with him', J([dz2.says, sg2.pops.slice(-3)]));
	// ---------- kept: reload the page and it is all still there
	const tape0 = await d.F(() => { const C = window.__b333psCity; C.booth.open(777); const G = C.booth.game; G.press('left'); G.press('drop'); for (let i = 0; i < 30; i++) G.tick(); G.press('drop'); for (let i = 0; i < 30; i++) G.tick(); return JSON.stringify([G.board, G.piece.k, G.next, G.bars]); });
	const before = await d.F(() => { const C = window.__b333psCity; C.keepStay(); return C.kit(); }), growBefore = await d.F(() => window.__b333psCity.grow()), dealBefore = await d.F(() => ({ deals: window.__b333psCity.deals(), made: window.__b333psCity.made() }));
	await d.page.reload({ waitUntil: 'domcontentloaded' });
	await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 });
	const backIn = await waitFor(() => d.F(() => window.__b333psCity.booth.isOpen() && !!window.__b333psCity.booth.game), 8000);
	const tape1 = await d.F(() => { const C = window.__b333psCity, G = C.booth.game, s = JSON.stringify([G.board, G.piece.k, G.next, G.bars]); C.booth.close(); C.keepStay(); return s; });
	A(backIn && tape1 === tape0, 'a studio session in hand is still in hand after a reload: the same blocks down, the same piece falling and the same one next', tape1.slice(-12));
	const after = await d.F(() => window.__b333psCity.kit()), spentAfter = await d.F(() => window.__b333psCity.spent()), cutAfter = await d.F(() => window.__b333psCity.cut()), songsAfter = await d.F(() => window.__b333psCity.songs()), growAfter = await d.F(() => window.__b333psCity.grow()), dealAfter = await d.F(() => ({ deals: window.__b333psCity.deals(), made: window.__b333psCity.made() }));
	A(J(after.inv) === J(before.inv) && J(after.boot) === J(before.boot) && after.boot.length === 3 && after.inv.length === before.inv.length && after.inv.length >= 3 && spentAfter === 128 && cutAfter === 2 && J(songsAfter.crew) === J(['Hearteyez']) && songsAfter.recorded.length === 2 && J(growAfter) === J(growBefore) && growAfter.pots === 4 && J(dealAfter.deals.cust) === J(dealBefore.deals.cust) && dealAfter.made === dealBefore.made && dealAfter.made >= 50, 'the page reloaded: what he carried, the boot, the pots, his customers, and what he has spent and made today are still there', J(after));
	// ---------- sleeping: the shopping comes off his money once, the pots are saved, and a watered plant grew in the night
	await d.F(() => { const C = window.__b333psCity; C.calm(); C.grow({ pots: 3, beds: [{ strain: 'bucket', g: 100, wet: 3 * 3600, dry: 0 }, null, null] }); C.orders.now = null; C.orders.callIt(); });
	await waitFor(() => d.F(() => { const n = window.__b333psCity.orders.now; return !!n && n.maggie === true; }), 30000);
	await d.F(() => { const C = window.__b333psCity, n = C.orders.now; C.place.act(n.from.door); C.place.act(C.places.home.door); });
	await waitFor(() => d.F(() => window.__b333psCity.dayOpen()), 30000);
	const dayRows = await d.F(() => [...document.querySelectorAll('#b3-day-rows tr')].map((tr) => tr.children[0].textContent + '|' + tr.children[1].textContent)), spentBefore = await d.F(() => window.__b333psCity.spent());
	await d.F(() => document.getElementById('b3-day-sleep').click());
	await waitFor(() => d.F(() => !window.__b333psCity.dayOpen()), 8000);
	const slept = await d.F(() => { const C = window.__b333psCity, s = JSON.parse(localStorage.getItem('b333ps_save_v1')); return { spent: C.spent(), purse: C.purse(), cash: s.cash, day: s.day, grow: s.grow, deal: s.deal, songs: s.songs, crew: C.songs().crew, made: C.made(), sold: C.sold(), xp: s.xp, live: C.grow(), inv: s.inv.length, boot: s.boot.length }; });
	A(spentBefore === 128 && dayRows.includes('Spent at the shops|-$128.00') && slept.songs.length === 2 && slept.crew.length === 0 && dayRows.some((r) => /^The hustle \(1 sale\)\|\+\$\d+\.\d\d$/.test(r)) && dayRows.some((r) => /^Experience\|\+\d+$/.test(r) && +r.split('+')[1] === slept.xp && slept.xp >= 4) && slept.sold === 0 && Object.keys(slept.deal.cust).length === 1 && slept.made === 0 && slept.spent === 0 && slept.day === 2 && slept.purse === slept.cash && slept.cash >= 0, 'the day\'s screen shows what was spent at the shops; slept on, it is taken off once and tomorrow starts with nothing spent', J([dayRows, slept]));
	A(slept.grow.pots === 3 && slept.grow.beds[0].strain === 'bucket' && slept.grow.beds[0].g > 100 + 0.25 * 8 * 3600 && slept.live.beds[0].g >= slept.grow.beds[0].g && slept.inv === after.inv.length && slept.boot === 3, 'the save has the pots, the backpack and the boot; the watered plant grew in the night', J(slept.grow.beds[0]));
	// ---------- the operation (ops.js): once he has sold ten times by hand, growers and dealers work for him on the clock
	const op0 = await d.F(() => { const C = window.__b333psCity; C.phone.open(); C.phone.frame(); const b = document.querySelector('#b3-phone .b3-ph-ops'), foot = [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].filter((x) => !x.hidden).map((x) => x.textContent.replace(/ \(\d+\)$/, '')); C.phone.close(); C.opsBox.open(); const locked = document.querySelector('#b3-ops .b3-ops-body').textContent; C.opsBox.close(); return { hidden: b.hidden, foot, locked, ups: document.querySelectorAll('#b3-ops .b3-ops-up').length }; });
	A(op0.hidden && !op0.foot.includes('Operation') && /Make 10 sales by hand first: 1 so far/.test(op0.locked) && op0.ups === 0, 'with one sale made, nobody works for him yet: no Operation on the phone, and its screen says how many sales to go', J(op0));
	let clock = 1800000000000;
	await d.F((t) => { const C = window.__b333psCity, D = C.deals(); for (const k of Object.keys(D.cust)) D.cust[k] = 10; C.deals(D); window.__opsT = t; C.opsClock(() => window.__opsT); C.opsWork(); C.ops().safe = 900; }, clock);
	const purse0 = await d.F(() => window.__b333psCity.purse());
	await d.F(() => { const C = window.__b333psCity; C.phone.open(); C.phone.frame(); }); await d.settle();
	const foot1 = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].filter((x) => !x.hidden).map((x) => x.textContent.replace(/ \(\d+\)$/, '')));
	await d.F(() => document.querySelector('#b3-phone .b3-ph-ops').click()); await d.settle();
	const op1 = await d.F(() => ({ open: window.__b333psCity.opsBox.isOpen(), modal: window.__b333psCity.place.modal(), rate: document.querySelector('#b3-ops .b3-ops-rate').textContent, safe: document.querySelector('#b3-ops .b3-ops-safe').textContent, ups: [...document.querySelectorAll('#b3-ops .b3-ops-up')].map((r) => r.dataset.id + ':' + r.querySelector('button').textContent) }));
	A(J(foot1.slice(-4)) === J(['Operation', 'Regulars', 'Call it a day', 'Put it away']) && op1.open && op1.modal && op1.rate === 'Hire a grower and a dealer to start' && J(op1.ups) === J(['growers:$300', 'pots:$150', 'skill:$500', 'dealers:$300', 'reach:$200', 'terms:$400', 'safe:$200']), 'ten sales made: Operation is on the phone (Call it a day still second to last), and its screen lists seven things to spend on', J([foot1, op1]));
	// the keys work it: Z collects the safe (the first button); Down to "Hire a grower", Z; three more Down to "Hire a dealer", Z
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const purse1 = await d.F(() => window.__b333psCity.purse());
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('KeyZ'); await d.settle();
	for (let k = 0; k < 3; k++) await d.page.keyboard.press('ArrowDown');
	await d.page.keyboard.press('KeyZ'); await d.settle();
	const op2 = await d.F(() => ({ lv: window.__b333psCity.ops().lv, purse: window.__b333psCity.purse(), rate: document.querySelector('#b3-ops .b3-ops-rate').textContent, short: document.querySelector('#b3-ops .b3-ops-short').textContent, ups: [...document.querySelectorAll('#b3-ops .b3-ops-up')].map((r) => r.querySelector('button').textContent), made: window.__b333psCity.made(), sold: window.__b333psCity.sold() }));
	A(purse1 === purse0 + 900 && op2.lv.growers === 1 && op2.lv.dealers === 1 && op2.purse === purse1 - 600 && /^Earning \$\d+\.\d\d a minute$/.test(op2.rate) && op2.rate !== 'Earning $0.00 a minute' && op2.short === 'Growers and dealers are matched.' && op2.ups[0] === '$510' && op2.ups[3] === '$510' && op2.made === 900 && op2.sold === 0, 'Z empties the safe into his pocket; a grower and a dealer hired with the keys: it earns by the minute, and the next of each costs more', J(op2));
	// ten minutes of the clock: bags grown and sold, money in the safe; a day of it: the safe is full and they stop
	clock += 10 * 60000; await d.F((t) => { window.__opsT = t; window.__b333psCity.opsWork(); }, clock); await d.settle();
	const op3 = await d.F(() => ({ safe: window.__b333psCity.ops().safe, says: document.querySelector('#b3-ops .b3-ops-safe').textContent }));
	clock += 24 * 3600000; await d.F((t) => { window.__opsT = t; window.__b333psCity.opsWork(); }, clock); await d.settle();
	const op4 = await d.F(() => ({ safe: window.__b333psCity.ops().safe, says: document.querySelector('#b3-ops .b3-ops-safe').textContent, stash: document.querySelector('#b3-ops .b3-ops-stash').textContent }));
	A(op3.safe > 5 && op3.safe < 250 && op3.says === 'Safe: $' + op3.safe.toFixed(2) + ' of $250.00' && op4.safe === 250 && /full: the dealers have stopped/.test(op4.says) && /^Stash: 40 of 40 bags \(full: the growers have stopped\)$/.test(op4.stash), 'ten minutes on, there is money in the safe; a day on, the safe is full and the dealers have stopped, then the stash and the growers', J([op3, op4]));
	// the buzz: his own work speeds theirs
	const bz = await d.F(() => { const C = window.__b333psCity, q = (s) => document.querySelector('#b3-ops ' + s).textContent, r0 = q('.b3-ops-rate'), none = q('.b3-ops-buzz'); const left = C.opsBuzz('delivery'); C.opsBox.frame(); return { r0, none, left, r1: q('.b3-ops-rate'), says: q('.b3-ops-buzz'), buzz: C.ops().buzz - window.__opsT }; });
	const perMin = (t) => Number(t.replace('Earning $', '').replace(' a minute', ''));
	A(bz.none.startsWith('No buzz.') && bz.left === 3 && bz.buzz === 180000 && bz.says === 'Buzz: everyone works at double speed for 3 more minutes' && Math.abs(perMin(bz.r1) - 2 * perMin(bz.r0)) < 0.011 && perMin(bz.r0) > 0, 'an order delivered: three minutes of buzz, and the screen shows the operation earning double', J(bz));
	// the safe is full: the phone says so. Then the next town: everything a quarter bigger
	const town = await d.F(() => {
		const C = window.__b333psCity; C.opsBox.close(); C.phone.open(); C.phone.frame(); const label = document.querySelector('#b3-phone .b3-ph-ops').textContent; C.phone.close(); C.opsBox.open();
		const row = () => document.querySelector('#b3-ops .b3-ops-town'), before = row().textContent, towns0 = document.querySelector('#b3-ops .b3-ops-towns').textContent;
		row().querySelector('button').click(); const poor = C.ops().towns, said = document.querySelector('#b3-ops .b3-note').textContent;
		C.ops().safe = 4000; document.querySelector('#b3-ops .b3-ops-collect').click(); const purse = C.purse();
		row().querySelector('button').click(); C.opsBox.frame();
		return { label, before, towns0, poor, said, towns: C.ops().towns, paid: purse - C.purse(), after: row().textContent, towns1: document.querySelector('#b3-ops .b3-ops-towns').textContent, safe: document.querySelector('#b3-ops .b3-ops-safe').textContent, stash: document.querySelector('#b3-ops .b3-ops-stash').textContent };
	});
	A(town.label === 'Operation (safe full)' && town.before.startsWith('Move into Central Falls · town 2 of 39') && town.before.endsWith('$3,000') && town.towns0 === 'Working one town: Pawtucket' && town.poor === 0 && town.said.startsWith('Not enough money: it is $3,000') && town.towns === 1 && town.paid === 3000 && town.after.startsWith('Move into Providence · town 3 of 39') && town.after.endsWith('$4,200') && town.towns1 === 'Working 2 towns, the newest Central Falls' && town.safe.endsWith(' of $312.50') && town.stash.endsWith(' of 50 bags'), 'a full safe shows on the phone; the next town cannot be had without the money, and with it the operation is in Central Falls: the safe and the stash hold a quarter more, and Providence is next', J(town));
	// X shuts it; a reload keeps it all (and counts the time the page was away)
	await d.page.keyboard.press('KeyX'); await d.settle();
	const shutOps = await d.F(() => { const C = window.__b333psCity; C.ops().safe = 100; C.keepStay(); return !C.opsBox.isOpen() && !C.place.modal(); });
	await d.page.reload({ waitUntil: 'domcontentloaded' });
	await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 });
	const op5 = await d.F(() => window.__b333psCity.ops());
	A(shutOps && op5.lv.growers === 1 && op5.lv.dealers === 1 && op5.towns === 1 && op5.safe === 100 && op5.stash === 40 && op5.at > 0 && op5.at < 1800000000000 + 26 * 3600000 && d.errors.length === 0, 'X shuts it; reloaded, the operation is as it was left (a clock that reads earlier than its last look owes nothing)', J([op5, d.errors]));
	// ---------- stage 15: mixing, in the grow room (mix.js): a bag, and what is stirred into it
	const mx = await d.F(() => {
		const C = window.__b333psCity, el = document.getElementById('b3-grow'), row = (id) => el.querySelector('.b3-grow-mix[data-id="' + id + '"]'), has = (id) => (C.kit().inv.find((q) => q.id === id) || { n: 0 }).n;
		const gave = C.give('bag:gdp:2', 3); C.growRoom.open(); C.growRoom.frame();
		const none = !!el.querySelector('.b3-grow-nomix'), plain = row('bag:gdp:2').querySelector('.b3-pack-what span').textContent, noBtn = row('bag:gdp:2').querySelectorAll('button').length;
		const got = [C.give('honey', 2), C.give('syrup', 1)]; C.growRoom.frame();
		const btns = [...row('bag:gdp:2').querySelectorAll('button')].map((b) => b.textContent), head = [...el.querySelectorAll('.b3-pack-h')].map((h) => h.textContent).find((t) => /^Mixing/.test(t));
		row('bag:gdp:2').querySelector('button[data-mixer=honey]').click(); C.growRoom.frame();
		const note = el.querySelector('.b3-note').textContent, after = [has('bag:gdp:2'), has('bag:gdp:2:ak'), has('honey')], mixed = row('bag:gdp:2:ak'), says = mixed.querySelector('.b3-pack-what').textContent, next = [...mixed.querySelectorAll('button')].map((b) => b.textContent);
		mixed.querySelector('button[data-mixer=syrup]').click(); C.growRoom.frame();
		const last = [has('bag:gdp:2:ak'), has('bag:gdp:2:fhk'), has('syrup')], focus = !!el.querySelector('.b3-focus'); C.growRoom.close();
		return { gave, none, plain, noBtn, got, btns, head, note, after, says, next, last, focus };
	});
	A(mx.gave === 3 && mx.none && mx.noBtn === 0 && mx.plain === 'Unmixed. In it: Dreamy' && J(mx.got) === J([2, 1]) && J(mx.btns) === J(['Coffee syrup → Wired, Dreamy', 'Honey → Mellow, Dreamy']) && mx.head === 'Mixing · 1 coffee syrup, 2 honey', 'the grow room lists his bags to mix: with nothing to mix in it says where to get it; with honey and syrup, each is a button that says what the bag would become', J(mx));
	A(mx.note === 'Mixed 2: Mellow, Dreamy' && J(mx.after) === J([1, 2, 0]) && mx.says === 'Granddaddy Purple (Good) ×2Mellow, Dreamy · sells for 36% more' && J(mx.next) === J(['Coffee syrup → Chatty, Wired, Dreamy']) && J(mx.last) === J([1, 1, 0]) && mx.focus, 'honey goes into as many bags as there is honey for; syrup on top of it turns the Mellow to Chatty', J([mx.note, mx.after, mx.says, mx.next, mx.last]));
	// ---------- the phone's Shop (store.js): bought anywhere, left in a box at his door; a vehicle is his at once
	const sp0 = await d.F(() => { const C = window.__b333psCity; C.orders.earned += 400; C.phone.open(); C.phone.frame(); const dot0 = document.querySelector('#b3-phone .b3-ph-shop').classList.contains('b3-ph-alert'); document.querySelector('#b3-phone .b3-ph-shop').click(); const el = document.getElementById('b3-store'); return { dot0, open: C.store.isOpen(), phone: C.phone.isOpen(), modal: C.place.modal(), tabs: [...el.querySelectorAll('.b3-store-tab')].map((t) => t.textContent), on: (el.querySelector('.b3-store-on') || {}).textContent, focus: (el.querySelector('.b3-focus') || {}).dataset.id, first: el.querySelector('.b3-store-row').textContent, cash: el.querySelector('.b3-store-cash').textContent, box: el.querySelector('.b3-store-box').textContent, wallet: C.purse(), crate: C.box() }; });
	A(!sp0.dot0 && sp0.open && !sp0.phone && sp0.modal && J(sp0.tabs) === J(['Growing gear', 'Bags and jars', 'To mix in', 'Seeds', 'Vehicles', 'Delivery gear']) && sp0.on === 'Growing gear' && sp0.focus === 'soil' && sp0.first === 'Bag of soilFills one pot.' + '$' + '6' && sp0.cash === 'You have ' + '$' + Math.floor(sp0.wallet).toLocaleString('en-US') && sp0.box === 'What you buy is left in a box at your door.' && sp0.crate.hold.length === 0 && !sp0.crate.shown, 'the phone has a Shop: six shelves, his money, and where what he buys will be', J(sp0));
	await d.page.keyboard.press('KeyZ'); await d.settle(); await d.page.keyboard.press('ArrowRight'); await d.settle();
	const spR = await d.F(() => { const el = document.getElementById('b3-store'); return [(el.querySelector('.b3-focus') || {}).dataset.id, (el.querySelector('.b3-store-on') || {}).textContent]; });
	await d.page.keyboard.press('KeyZ'); await d.settle(); await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowLeft'); await d.settle();
	const sp1 = await d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-store'); return { focus: (el.querySelector('.b3-focus') || {}).dataset.id, note: el.querySelector('.b3-note').textContent, box: el.querySelector('.b3-store-box').textContent, crate: C.box(), wallet: C.purse() }; });
	A(J(spR) === J(['baggie', 'Bags and jars']) && sp1.focus === 'soil' && sp1.note === 'Bought: 10 Baggies. It is in the box at your door' && J(sp1.crate.hold) === J([{ id: 'soil', n: 1 }, { id: 'baggie', n: 10 }]) && sp1.crate.shown && sp1.box === 'In the box at your door: 11 things (Bag of soil, Baggies)' && sp1.wallet === sp0.wallet - 11, 'Z buys the thing the focus is on, Right goes to the next shelf and Left back: soil and ten baggies are in the box at his door, and paid for', J([spR, sp1]));
	const sp2 = await d.F(() => { const C = window.__b333psCity, before = C.save().owned.slice(), w0 = C.purse(); const locked = C.storeBuy('super'), got = C.storeBuy('board'), again = C.storeBuy('board'), junk = C.storeBuy('nothing'); C.store.frame(); const row = document.querySelector('#b3-store .b3-store-row[data-id=board]'); return { before, locked, got, again, junk, owned: C.save().owned, bought: C.bought(), paid: w0 - C.purse(), state: row.dataset.state, btn: row.querySelector('button').textContent, off: row.querySelector('button').disabled }; });
	A(!sp2.before.includes('board') && !sp2.locked.ok && /^Needs /.test(sp2.locked.said) && sp2.got.ok && sp2.got.said === 'Bought: Skateboard. Pick it in the garage tonight' && !sp2.again.ok && sp2.again.said === 'You have it' && !sp2.junk.ok && sp2.owned.includes('board') && J(sp2.bought) === J(['board']) && sp2.paid === 20 && sp2.state === 'owned' && sp2.btn === 'Yours' && sp2.off, 'a vehicle bought on the phone is his at once, once; one his rank has not reached is not for sale', J(sp2));
	// the box: on foot beside it, Act empties it into his hands
	await d.page.keyboard.press('KeyX'); await d.settle();
	const bx0 = await d.F(() => { const C = window.__b333psCity, b = C.box(); C.getOut(); C.walker.put(b.at.x, b.at.z - 0.9, 0); return { shut: !C.store.isOpen() }; });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Pick up the box'), 4000);
	const bx1 = await d.F(() => { const C = window.__b333psCity, has = (id) => C.kit().inv.filter((q) => q.id === id).reduce((n, q) => n + q.n, 0), was = [has('soil'), has('baggie')], near = C.place.near(C.walker); C.place.act(C.walker); return { near, was, now: [has('soil'), has('baggie')], crate: C.box(), after: C.place.near(C.walker), pop: document.getElementById('b3-pop').textContent }; });
	await d.settle(); const bx2 = await d.F(() => window.__b333psCity.box().shown);
	A(bx0.shut && bx1.near === 'Pick up the box' && bx1.now[0] + bx1.now[1] > bx1.was[0] + bx1.was[1] && bx1.now[0] - bx1.was[0] + bx1.now[1] - bx1.was[1] + bx1.crate.hold.reduce((n, q) => n + q.n, 0) === 11 && /^Picked up \d+ things?/.test(bx1.pop) && (bx1.crate.hold.length === 0 ? !bx2 && bx1.after !== 'Pick up the box' : bx2), 'beside the box the button says "Pick up the box", and it goes into his backpack (what will not fit stays in the box); empty, the box is gone', J(bx1));
	// reloaded in the middle of the day: the box, the skateboard and what was spent are as they were
	const keep0 = await d.F(() => { const C = window.__b333psCity; C.storeBuy('can'); C.keepStay(); return { crate: C.box().hold, spent: C.spent() }; });
	await d.page.reload({ waitUntil: 'domcontentloaded' });
	await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 });
	const keep1 = await d.F(() => { const C = window.__b333psCity; return { crate: C.box().hold, shown: C.box().shown, spent: C.spent(), owned: C.save().owned, bought: C.bought() }; });
	A(J(keep1.crate) === J(keep0.crate) && keep1.crate.some((q) => q.id === 'can') && keep1.shown && keep1.spent === keep0.spent && keep1.owned.includes('board') && J(keep1.bought) === J(['board']), 'reloaded in the middle of the day: the box, the skateboard and what he spent are as they were', J([keep0, keep1]));
	// ---------- the phone's Inventory, signed out (locker.js; signed in, on the real server: b333ps_watchpage_test)
	const lk = await d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-locker'); C.give('honey', 1); C.phone.open(); C.phone.frame(); document.querySelector('#b3-phone .b3-ph-inv').click(); const notes = () => [...el.querySelectorAll('.b3-ph-none')].map((p) => p.textContent), open = C.locker.isOpen(), n0 = notes(), on = C.lockerNet.on(); const send = el.querySelector('.b3-pack-sec[data-where=inv] .b3-locker-row[data-id=honey] button'); send.click(); const sent = C.parcels().send, heads = [...el.querySelectorAll('.b3-pack-h')].map((h) => h.textContent); el.querySelector('.b3-pack-sec[data-where=send] button').click(); const back = C.parcels().send; return { open, on, n0, sent, heads, back, has: C.kit().inv.some((q) => q.id === 'honey'), modal: C.place.modal(), phone: C.phone.isOpen() }; });
	await d.page.keyboard.press('KeyX'); await d.settle();
	A(lk.open && !lk.phone && lk.modal && !lk.on && /^Sign in on the home page/.test(lk.n0[0]) && J(lk.sent) === J([{ id: 'honey', n: 1 }]) && lk.heads.includes('Leaving when you sleep') && lk.back.length === 0 && lk.has && !(await d.F(() => window.__b333psCity.locker.isOpen())), 'the phone has an Inventory: signed out, it says to sign in; a thing can still be put in the parcel and taken back; X puts it away', J(lk));
	A(d.errors.length === 0, 'and no errors', J(d.errors.slice(0, 3)));
	await d.ctx.close();
	// ---------- a phone: it opens by touch and fits the screen
	for (const [name, vp] of [['upright', { width: 390, height: 844, isMobile: true, hasTouch: true }], ['on its side', { width: 844, height: 390, isMobile: true, hasTouch: true }]]) {
		const m = await open(vp);
		await m.F(() => { const C = window.__b333psCity; C.give('seed:hopest', 4); C.give('jar:gg4:3', 2); C.give('soil', 1, 'boot'); });
		await m.page.tap('#b3-phone-btn'); await waitFor(() => m.F(() => window.__b333psCity.phone.isOpen()), 4000);
		await m.F(() => document.querySelector('#b3-phone .b3-ph-bag').scrollIntoView({ block: 'center' })); await m.settle();
		await m.page.tap('#b3-phone .b3-ph-bag'); const opened = await waitFor(() => m.F(() => window.__b333psCity.backpack.isOpen()), 4000); await m.settle();
		await m.shot('hustle_pack_' + (vp.width > vp.height ? 'side' : 'upright'));
		const box = await m.F(() => { const r = document.querySelector('#b3-pack .b3-pack').getBoundingClientRect(), bs = [...document.querySelectorAll('#b3-pack button')].map((b) => b.getBoundingClientRect()); return { l: r.left, r: r.right, vw: innerWidth, small: bs.filter((b) => b.height < 38).length, wide: bs.every((b) => b.left >= 0 && b.right <= innerWidth + 0.5) }; });
		await m.page.tap('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="move"]'); await m.settle();
		const moved = await m.F(() => window.__b333psCity.kit());
		A(opened && box.l >= 0 && box.r <= box.vw + 0.5 && box.small === 0 && box.wide && moved.inv.length === 1 && moved.boot.length === 2 && m.errors.length === 0, 'a phone ' + name + ': the Backpack opens by touch, fits across the screen with buttons big enough to press, and a tap moves a stack to the boot', J([box, moved, m.errors.slice(0, 2)]));
		await m.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
