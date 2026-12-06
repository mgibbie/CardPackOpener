// b333ps_hustlepage_test.mjs — b333ps simulator, on the page: the hustle (Plans/B333PS_HUSTLE_PLAN.md), stage by stage.
//   stage 11   the Backpack screen: from the phone; what he carries and what is in the boot; move, drop (twice);
//              keyboard, controller and touch; the boot only by the car; kept when the page is reloaded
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
	await sleep(300);
	const read = () => d.F(() => { const C = window.__b333psCity, el = document.getElementById('b3-pack'); return { open: C.backpack.isOpen(), kit: C.kit(), heads: [...el.querySelectorAll('.b3-pack-h')].map((h) => h.textContent), rows: [...el.querySelectorAll('.b3-pack-row')].map((r) => r.closest('.b3-pack-sec').dataset.where + '|' + r.querySelector('b').textContent + '|' + [...r.querySelectorAll('button')].map((b) => b.textContent + (b.disabled ? '(off)' : '')).join(',')), notes: [...el.querySelectorAll('.b3-ph-none')].map((p) => p.textContent), note: el.querySelector('.b3-note').textContent, focus: (el.querySelector('.b3-focus') || {}).textContent, modal: C.place.modal() }; });
	// ---------- from the phone
	await d.page.keyboard.press('KeyE');
	await waitFor(() => d.F(() => window.__b333psCity.phone.isOpen()), 4000);
	const ph = await d.F(() => [...document.querySelectorAll('#b3-phone .b3-ph-foot button')].map((b) => b.textContent));
	await d.F(() => document.querySelector('#b3-phone .b3-ph-bag').click());
	const p0 = await read(), phoneShut = await d.F(() => !window.__b333psCity.phone.isOpen());
	A(ph[0] === 'Backpack' && ph.includes('Call it a day') && ph.indexOf('Call it a day') === ph.length - 2 && p0.open && phoneShut && p0.modal && p0.heads.join('|') === 'On you · 0 of 8|In the boot · 0 of 12' && p0.notes.join('|') === 'Nothing on you.|The boot is empty.' && p0.focus === 'Put it away', 'the phone has a Backpack button; it opens the Backpack: nothing on him, an empty boot', J([ph, p0.heads, p0.notes]));
	// ---------- things in it: move to the boot, and back; only what fits
	await d.F(() => { const C = window.__b333psCity; C.give('seed:ogkush', 13); C.give('soil', 2); C.give('seed:gdp', 8, 'boot'); });
	await sleep(250);
	const p1 = await read();
	A(p1.rows.join(' / ') === 'inv|OG Kush seed ×10|To the boot,Drop / inv|OG Kush seed ×3|To the boot,Drop / inv|Bag of soil ×2|To the boot,Drop / boot|Granddaddy Purple seed ×8|Carry,Drop' && p1.heads[0] === 'On you · 3 of 8' && p1.kit.byBoot, 'what he has is listed by name and number, each with a way to the boot (or to him) and a way to drop it', J(p1.rows));
	// keyboard: Down to the second row's "To the boot", Z
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowDown');
	const f2 = (await read()).focus; await d.page.keyboard.press('KeyZ'); await sleep(200);
	const p2 = await read();
	A(f2 === 'To the boot' && p2.kit.inv.length === 2 && J(p2.kit.boot) === J([{ id: 'seed:gdp', n: 8 }, { id: 'seed:ogkush', n: 3 }]) && p2.heads.join('|') === 'On you · 2 of 8|In the boot · 2 of 12', 'Down and Z: the three seeds go to the boot', J(p2.kit));
	// the controller (Nintendo layout: the right face button confirms): on the first row's button now
	await d.F(() => { const b = [...document.querySelectorAll('#b3-pack button')]; b.forEach((x) => x.classList.remove('b3-focus')); });
	for (let i = 0; i < 12; i++) await d.page.keyboard.press('ArrowUp');
	await d.pad(1, true); await sleep(200); await d.pad(1, false); await sleep(200);
	const p3 = await read();
	A(p3.kit.inv.length === 1 && p3.kit.inv[0].id === 'soil' && J(p3.kit.boot) === J([{ id: 'seed:gdp', n: 8 }, { id: 'seed:ogkush', n: 10 }, { id: 'seed:ogkush', n: 3 }]), 'the controller\'s right face button presses it too: ten more seeds in the boot', J(p3.kit));
	// drop is pressed twice
	await d.F(() => document.querySelector('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="drop"]').click()); await sleep(150);
	const p4 = await read();
	await d.F(() => document.querySelector('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="drop"]').click()); await sleep(150);
	const p5 = await read();
	A(p4.kit.inv.length === 1 && p4.rows[0] === 'inv|Bag of soil ×2|To the boot,Sure?' && p5.kit.inv.length === 0 && p5.note === 'Dropped: Bag of soil ×2', 'Drop asks once ("Sure?") and the second press drops it', J([p4.rows[0], p5.note]));
	// ---------- the boot is by the car: on foot and away from it, it cannot be reached
	await d.page.keyboard.press('KeyX');
	const shut = await read();
	await d.F(() => { const C = window.__b333psCity; C.give('baggie', 5); C.getOut(); });
	await waitFor(() => d.F(() => !!window.__b333psCity.state().foot), 4000); await sleep(300);
	const near = await d.F(() => window.__b333psCity.kit().byBoot);
	await d.F(() => { const C = window.__b333psCity, p = C.car.pose(); C.walker.put(p.x + 12, p.z + 9, 0); });
	await waitFor(() => d.F(() => !window.__b333psCity.kit().byBoot), 4000);
	await d.F(() => window.__b333psCity.backpack.open()); await sleep(250);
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
	A(sh.shops.length === 2 && sh.wallet === 0 && prompt.near === 'Talk to Gus' && prompt.wallet === 50 && talking && t0.who === 'Gus' && /Bucket Hardware/.test(t0.says) && t0.picks.length === 4 && t0.focus === 'Growing gear' && t0.modal, 'two people to buy from on the home map; on foot at Gus\'s door the button says "Talk to Gus", and Z talks to him', J([prompt, t0]));
	await d.page.keyboard.press('KeyZ'); await sleep(150);
	const t1 = await readTalk();
	await d.page.keyboard.press('KeyZ'); await sleep(150);
	await d.page.keyboard.press('ArrowDown'); await d.pad(1, true); await sleep(200); await d.pad(1, false); await sleep(150);
	const t2 = await readTalk();
	A(/You have \$50/.test(t1.says) && t1.picks[0] === 'Bag of soil · $6' && t2.spent === 21 && t2.wallet === 29 && J(t2.kit.slice(-2)) === J([{ id: 'soil', n: 1 }, { id: 'pot', n: 1 }]) && t2.told === 'Bought: Plant pot' && /You have \$29/.test(t2.says) && t2.focus === 'Plant pot · $15', 'Z buys a bag of soil, Down and the controller buy a pot: $21 spent, both in the backpack, and he is still at the counter', J(t2));
	await d.page.keyboard.press('ArrowDown'); await d.page.keyboard.press('ArrowUp'); await d.page.keyboard.press('KeyZ'); await sleep(150); await d.page.keyboard.press('KeyZ'); await sleep(150);
	const t3 = await readTalk();
	A(t3.spent === 36 && t3.wallet === 14 && t3.picks[1] === 'Plant pot · $15 (Not enough money)' && t3.told === 'Not enough money', 'a second pot leaves $14; the third is marked "Not enough money" and pressing it buys nothing', J(t3));
	await d.page.keyboard.press('KeyX');
	const t4 = await readTalk();
	await d.F(() => { const C = window.__b333psCity, s = C.shops.find((q) => q.id === 'seeds'); C.walker.put(s.door.x, s.door.z, 0); });
	await waitFor(() => d.F(() => window.__b333psCity.place.near(window.__b333psCity.walker) === 'Talk to Ray-Ray'), 4000);
	await d.page.keyboard.press('KeyZ'); await waitFor(() => d.F(() => window.__b333psCity.talkBox.isOpen()), 4000);
	await d.F(() => document.querySelector('#b3-talk .b3-talk-pick').click()); await sleep(150);
	const t5 = await readTalk();
	await d.F(() => { [...document.querySelectorAll('#b3-talk .b3-talk-pick')].find((b) => /^OG Kush seed/.test(b.textContent)).click(); }); await sleep(150);
	const t6 = await readTalk();
	await d.F(() => { const C = window.__b333psCity; C.talkBox.close(); C.getIn(); });
	A(!t4.open && !t4.modal && t5.who === 'Ray-Ray' && t5.picks.includes('OG Kush seed · $12') && t5.picks.includes('Bucket Haze seed · $12') && !t5.picks.some((p) => /^GG4/.test(p)) && t6.spent === 48 && t6.kit.some((s) => s.id === 'seed:ogkush' && s.n === 1), 'X walks away; Ray-Ray sells a seed of each strain a new driver may have, and a click buys one', J([t5.picks, t6.spent]));
	// ---------- kept: reload the page and it is all still there
	const before = await d.F(() => { const C = window.__b333psCity; C.keepStay(); return C.kit(); });
	await d.page.reload({ waitUntil: 'domcontentloaded' });
	await d.page.waitForFunction(() => window.__b333psCity && window.__b333psCity.frames().frames > 3, { timeout: 60000 });
	const after = await d.F(() => window.__b333psCity.kit()), spentAfter = await d.F(() => window.__b333psCity.spent());
	A(J(after.inv) === J(before.inv) && J(after.boot) === J(before.boot) && after.boot.length === 3 && after.inv.length === before.inv.length && after.inv.length >= 4 && spentAfter === 48, 'the page reloaded: what he carried, what was in the boot and what he has spent today are still there', J(after));
	A(d.errors.length === 0, 'and no errors', J(d.errors.slice(0, 3)));
	await d.ctx.close();
	// ---------- a phone: it opens by touch and fits the screen
	for (const [name, vp] of [['upright', { width: 390, height: 844, isMobile: true, hasTouch: true }], ['on its side', { width: 844, height: 390, isMobile: true, hasTouch: true }]]) {
		const m = await open(vp);
		await m.F(() => { const C = window.__b333psCity; C.give('seed:hopest', 4); C.give('jar:gg4:3', 2); C.give('soil', 1, 'boot'); });
		await m.page.tap('#b3-phone-btn'); await waitFor(() => m.F(() => window.__b333psCity.phone.isOpen()), 4000);
		await m.F(() => document.querySelector('#b3-phone .b3-ph-bag').scrollIntoView({ block: 'center' })); await sleep(150);
		await m.page.tap('#b3-phone .b3-ph-bag'); const opened = await waitFor(() => m.F(() => window.__b333psCity.backpack.isOpen()), 4000); await sleep(200);
		await m.shot('hustle_pack_' + (vp.width > vp.height ? 'side' : 'upright'));
		const box = await m.F(() => { const r = document.querySelector('#b3-pack .b3-pack').getBoundingClientRect(), bs = [...document.querySelectorAll('#b3-pack button')].map((b) => b.getBoundingClientRect()); return { l: r.left, r: r.right, vw: innerWidth, small: bs.filter((b) => b.height < 38).length, wide: bs.every((b) => b.left >= 0 && b.right <= innerWidth + 0.5) }; });
		await m.page.tap('#b3-pack .b3-pack-sec[data-where="inv"] button[data-do="move"]'); await sleep(250);
		const moved = await m.F(() => window.__b333psCity.kit());
		A(opened && box.l >= 0 && box.r <= box.vw + 0.5 && box.small === 0 && box.wide && moved.inv.length === 1 && moved.boot.length === 2 && m.errors.length === 0, 'a phone ' + name + ': the Backpack opens by touch, fits across the screen with buttons big enough to press, and a tap moves a stack to the boot', J([box, moved, m.errors.slice(0, 2)]));
		await m.ctx.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }

await browser.close();
server.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
