// Pokespire: WHAT A CARD'S WORDS MEAN, BESIDE IT, and cards that can be READ (a tester, 2026-12-18, on a Steam Deck: "There should
// be like descriptions of keywords when you hover over the card and its hard to read cards rn").
//   * words.js tipsOfCard: a card's keywords, and the statuses its words name ("Apply 2 Paralysis"), each once
//   * at a Steam Deck's 1280 x 800, every card resting in the hand has its words on the screen (the fan hung them off the bottom),
//     and no card of the hand covers a Pokemon
//   * the card in question lifts and grows to 1.3 times its size
//   * a box beside it, by mouse, by the keyboard's ring and by a finger's first tap: each of its words and what it means, on the
//     screen and clear of the card; none for a card with no such words; gone when the mouse leaves
//   * the shop (the same tester: "when you buy Cards in the shop it doesn't tell you what Pokemon they're for"): each card for sale
//     has a bright plate (its foot) with that Pokemon's sprite and name, large enough to see, and its price
//   node overworld/tests/pokespire_cardtips_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { tipsOfCard, wordsOfCard } from '../../pokespire/js/words.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8766;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(40); } return false; }

// ================================================================= the words
const names = (t) => tipsOfCard({ text: t }).map((w) => w.name);
A(JSON.stringify(names('Apply 1 Weak.')) === '["Weak"]', 'a keyword: "Apply 1 Weak." has Weak');
A(JSON.stringify(names('Apply 2 Paralysis. Exhaust.')) === '["Exhaust","Paralysis"]', 'a status its words name that no keyword explains: Paralysis, after the keyword Exhaust', names('Apply 2 Paralysis. Exhaust.'));
A(JSON.stringify(names('Gain 5 Block. Gains 2 Regen.')) === '["Block","Regen"]', 'Block and Regen');
A(names('Apply 3 Weak and 1 Weak.').length === 1, 'each word once');
A(names('Deal 6 damage.').length === 0, 'a card with no such words has none');
A(tipsOfCard({ text: 'Apply 1 Weak.' })[0].text === wordsOfCard({ text: 'Weak' })[0].text, "a keyword's box says what the glossary says");

// ================================================================= the page
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ttf': 'font/ttf', '.ogg': 'audio/ogg', '.webp': 'image/webp' };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req); res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 180000, args: ['--no-sandbox', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'] });
async function fight(vp) {
	const page = await (await browser.createBrowserContext()).newPage();
	await page.setViewport(vp);
	const errors = [];
	page.on('pageerror', (e) => errors.push(e.message));
	await page.goto(`http://localhost:${PORT}/pokespire/?seed=cardtips`, { waitUntil: 'domcontentloaded' });
	await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000);
	await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } window.__pokespire.newRun(''); });
	await sleep(400);
	const met = await page.evaluate(async () => {
		const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
		let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
		for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
		return 'none';
	});
	await waitFor(() => page.evaluate(() => document.querySelectorAll('.ps-hand .pc-card').length >= 3), 8000);
	await sleep(1500);
	return { page, errors, met };
}
// (which cards of the hand have words to explain, and which have none)
const handInfo = (page) => page.evaluate(async () => { const { tipsOfCard } = await import('/pokespire/js/words.js'), { CARD } = window.__pokespire.cards ? { CARD: null } : { CARD: null }; return [...document.querySelectorAll('.ps-hand .pc-card')].map((c) => ({ id: c.dataset.card, text: c.querySelector('.pc-text') ? c.querySelector('.pc-text').textContent : '' })).map((x) => ({ ...x, words: tipsOfCard({ text: x.text }).map((w) => w.name) })); });
const rect = (page, sel, i) => page.evaluate((sel, i) => { const e = document.querySelectorAll(sel)[i]; if (!e) return null; const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, w: r.width, h: r.height }; }, sel, i);
const clear = (a, b) => a.right <= b.left + 1 || b.right <= a.left + 1 || a.bottom <= b.top + 1 || b.bottom <= a.top + 1;
const inView = (b, vp) => b.left >= 0 && b.top >= 0 && b.right <= vp.width + 1 && b.bottom <= vp.height + 1;

try {
	// ---- a Steam Deck: 1280 x 800, a mouse (its trackpad) and the keyboard
	const vp = { width: 1280, height: 800, deviceScaleFactor: 1 };
	const { page, errors, met } = await fight(vp);
	A(met === 'ok', '[deck] a run stands in a fight', met);
	const n = await page.evaluate(() => document.querySelectorAll('.ps-hand .pc-card').length);
	const texts = [];
	// (the words themselves, line by line, not the box they sit in)
	for (let i = 0; i < n; i++) texts.push(await page.evaluate((i) => { const t = document.querySelectorAll('.ps-hand .pc-card .pc-text')[i], g = document.createRange(); g.selectNodeContents(t); const rs = [...g.getClientRects()].filter((r) => r.width > 1); return { bottom: Math.max(...rs.map((r) => r.bottom)), lines: rs.length }; }, i));
	const worst = Math.max(...texts.map((t) => t.bottom));
	A(texts.every((t) => t.bottom <= vp.height), `[deck] every card resting in the hand has its words on the screen (the lowest ends at ${Math.round(worst)} of ${vp.height})`, texts.map((t) => Math.round(t.bottom)));
	const cards = []; for (let i = 0; i < n; i++) cards.push(await rect(page, '.ps-hand .pc-card', i));
	// (a card over a Pokemon's picture: any of its drawn pixels, not the transparent box round it, under a card of the hand)
	const covered = await page.evaluate(() => {
		const cards = [...document.querySelectorAll('.ps-hand .pc-card')].map((c) => c.getBoundingClientRect()), out = [];
		for (const im of document.querySelectorAll('.ps-unit img.ps-uspr')) {
			const r = im.getBoundingClientRect(); if (!im.naturalWidth || r.width < 8) continue;
			const cv = document.createElement('canvas'); cv.width = Math.round(r.width); cv.height = Math.round(r.height);
			const g = cv.getContext('2d'); g.drawImage(im, 0, 0, cv.width, cv.height); const px = g.getImageData(0, 0, cv.width, cv.height).data;
			let n = 0;
			for (let y = 0; y < cv.height; y += 2) for (let x = 0; x < cv.width; x += 2) { if (px[(y * cv.width + x) * 4 + 3] < 40) continue; const X = r.left + x, Y = r.top + y; if (cards.some((c) => X >= c.left && X <= c.right && Y >= c.top && Y <= c.bottom)) n++; }
			out.push({ src: im.getAttribute('src').split('/').pop(), n });
		}
		return out;
	});
	A(covered.length >= 2 && covered.every((u) => u.n === 0), "[deck] no card of the hand covers any of a Pokemon's drawn pixels", covered);
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'cardtips_deck_rest.png') });

	const info = await handInfo(page);
	const withWords = info.findIndex((x) => x.words.length), noWords = info.findIndex((x) => !x.words.length);
	A(withWords >= 0, '[deck] a card in the hand has words to explain', info);
	// (the mouse onto that card, near its foot, where the fan's place stays put as the face lifts)
	const b0 = cards[withWords], rest = await page.evaluate((i) => { const c = document.querySelectorAll('.ps-hand .pc-card')[i], st = document.getElementById('stage'); return c.offsetHeight * st.getBoundingClientRect().width / st.offsetWidth; }, withWords);
	await page.mouse.move(b0.left + b0.w / 2, b0.bottom - 24);
	await waitFor(() => page.evaluate(() => !!window.__pokespire.tips()), 3000); await sleep(300);
	let tips = await page.evaluate(() => window.__pokespire.tips());
	const lifted = await rect(page, '.ps-hand .pc-card', withWords);
	A(lifted.h >= rest * 1.28, `[deck] the card the mouse is on lifts and grows (${Math.round(rest)} -> ${Math.round(lifted.h)} px tall)`);
	A(tips && tips.card === info[withWords].id && JSON.stringify(tips.words) === JSON.stringify(info[withWords].words), `[deck] a box beside it for each of its words: ${tips && tips.words.join(', ')}`, tips);
	A(tips && inView(tips.box, vp) && clear(tips.box, lifted), '[deck] on the screen, and clear of the card', tips && tips.box);
	const said = await page.evaluate(() => document.querySelector('.ps-ctip span').textContent);
	A(said.length > 20 && said === tipsOfCardText(info[withWords].words[0]), '[deck] saying what the word means', said);
	if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'cardtips_deck_hover.png') });
	if (noWords >= 0) {
		const b1 = cards[noWords]; await page.mouse.move(b1.left + b1.w / 2, b1.bottom - 24); await sleep(500);
		A(!(await page.evaluate(() => window.__pokespire.tips())), `[deck] none for a card with no such words (${info[noWords].id})`);
	}
	await page.mouse.move(640, 140); await sleep(400);
	A(!(await page.evaluate(() => window.__pokespire.tips())), '[deck] gone when the mouse leaves the cards');
	// ---- the keyboard's ring (the Deck's buttons are a pad: the same ring)
	let byKey = null;
	for (let i = 0; i < 24 && !byKey; i++) {
		await page.keyboard.press(i < 2 ? 'ArrowDown' : 'ArrowRight'); await sleep(120);
		const t = await page.evaluate(() => { const f = window.__pokespire.focus(), c = f && (f.matches('.pc-card') ? f : f.querySelector('.pc-card[data-card]')); return { on: c ? c.dataset.card : null, tips: window.__pokespire.tips() }; });
		if (t.on && t.tips) byKey = t;
	}
	A(byKey && byKey.tips.card === byKey.on, `[deck] the keyboard's ring on a card: its box (${byKey && byKey.on}: ${byKey && byKey.tips.words.join(', ')})`, byKey);
	// ---- the shop
	await page.evaluate(() => { const P = window.__pokespire, v = JSON.parse(JSON.stringify(P.view())); v.phase = 'shop'; v.combat = null; v.money = 240; v.pending = { shop: { stock: [{ kind: 'card', id: 'tackle', m: 0, price: 60 }, { kind: 'card', id: 'growl', m: 0, price: 75 }, { kind: 'item', id: 'leftovers', price: 90 }] } }; P.draw(v); });
	await waitFor(() => page.evaluate(() => document.querySelectorAll('.ps-cardbtn.b-buy').length === 2), 4000);
	const shop = await page.evaluate(() => { const st = document.getElementById('stage'), k = st.getBoundingClientRect().width / st.offsetWidth, lead = window.__pokespire.view().team[0].name; return { lead, cards: [...document.querySelectorAll('.ps-cardbtn.b-buy')].map((b) => { const p = b.querySelector('.ps-for'), c = b.querySelector('.pc-card'), t = b.querySelector('.ps-ctag'); const pr = p && p.getBoundingClientRect(), cr = c.getBoundingClientRect(); return { name: p ? p.dataset.for : null, text: p ? p.textContent : '', sprite: !!(p && p.querySelector('img')), px: p ? parseFloat(getComputedStyle(p).fontSize) * k : 0, above: pr ? pr.top >= cr.top && pr.bottom <= cr.bottom + 1 : false, tag: t ? t.textContent : null }; }) }; });
	A(shop.cards.every((c) => c.name === shop.lead && c.text.includes('For ' + shop.lead) && c.sprite), `[shop] each card for sale says which Pokemon it is for, with its sprite: "For ${shop.lead}"`, shop.cards);
	A(shop.cards.every((c) => c.above && c.px >= 13), '[shop] on a bright plate in the card, large enough to read on a Deck (at least 13 screen px)', shop.cards.map((c) => [c.above, Math.round(c.px)]));
	A(JSON.stringify(shop.cards.map((c) => c.tag)) === '["$60","$75"]', '[shop] and its price on a tag', shop.cards.map((c) => c.tag));
	if (SHOTS) { await sleep(900); await page.screenshot({ path: path.join(SHOTS, 'cardtips_shop.png') }); }
	A(errors.length === 0, '[deck] no page errors', errors.slice(0, 3));
	await page.close();

	// ---- a phone, by finger: the first tap picks a card (it lifts), and its box is there
	{
		const pv = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
		const ph = await fight(pv);
		const inf = await handInfo(ph.page), i = inf.findIndex((x) => x.words.length);
		A(i >= 0, '[phone] a card in the hand has words to explain');
		const c = await rect(ph.page, '.ps-hand .pc-card', i);
		await ph.page.touchscreen.tap(c.left + c.w / 2, c.bottom - 20);
		await waitFor(() => ph.page.evaluate(() => !!window.__pokespire.tips()), 3000); await sleep(300);
		const t = await ph.page.evaluate(() => window.__pokespire.tips());
		A(t && t.card === inf[i].id && inView(t.box, pv), `[phone] the first tap picks it and its box is on the screen (${t && t.words.join(', ')})`, t && t.box);
		A(await ph.page.evaluate(() => !!document.querySelector('.ps-cardbtn.picked')), '[phone] (and the card is picked, not played)');
		if (SHOTS) await ph.page.screenshot({ path: path.join(SHOTS, 'cardtips_phone.png') });
		A(ph.errors.length === 0, '[phone] no page errors', ph.errors.slice(0, 3));
		await ph.page.close();
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
finally { await browser.close(); server.close(); }
function tipsOfCardText(name) { return tipsOfCard({ text: name }).find((w) => w.name === name).text; }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
