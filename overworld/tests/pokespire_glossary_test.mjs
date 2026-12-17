// Pokespire, polish round 2, stage 1: THE GAME'S WORDS ARE EXPLAINED (Plans/POKESPIRE_POLISH2_PLAN.md; owner,
// 2026-12-17: "make a plan to do all of these").
//   - one table (pokespire/js/words.js) has every status the fight engine knows, with a name, what it does in plain
//     words and whether it is good for its holder; and every keyword a card's words use;
//   - a status chip on a Pokemon carries its words (a mouse that points reads them) and shows good or bad by its edge;
//   - the "?" button, a press HELD on a Pokemon, and Backspace open the panel: what is on each Pokemon, and what the
//     words on the cards in sight mean. By mouse, by finger and by keys alone;
//   - the first time a word of the second Spire set is on the screen, a line says what it is, once a device.
//
//   node overworld/tests/pokespire_glossary_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { CARD, CONDS } from '../../pokespire/js/combat.js';
import { statusWord, wordsOfCard, STATUS_KEYS, KEYWORD_NAMES, NOT_SHOWN, NEW_WORDS } from '../../pokespire/js/words.js';
import { SPIRE2_CARDS } from '../../pokespire/js/spire2cards.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8733;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

// ================================================================= the table
const shown = [...CONDS].filter((k) => !NOT_SHOWN.has(k));
const none = shown.filter((k) => { const w = statusWord(k); return !(w.text.length >= 20 && w.name.length >= 3 && [true, false, null].includes(w.good)); });
A(shown.length >= 110 && none.length === 0, `every status the fight engine knows (${shown.length}) has a name, words of 20 letters or more, and "good, bad or it depends"`, none);
A(STATUS_KEYS.every((k) => CONDS.has(k)), 'and the table has no status the engine does not know', STATUS_KEYS.filter((k) => !CONDS.has(k)));
A(new Set(STATUS_KEYS.map((k) => statusWord(k).name)).size === STATUS_KEYS.length, 'no two statuses share a name', STATUS_KEYS.map((k) => statusWord(k).name).filter((n, i, a) => a.indexOf(n) !== i));
A(shown.every((k) => !/\bundefined\b|\bNaN\b/.test(statusWord(k).text) && /[.]$/.test(statusWord(k).text)), 'each one\'s words are a sentence');
A(statusWord('weak').text.includes('25%') && statusWord('vulnerable').text.includes('50%') && statusWord('frail').text.includes('25%') && statusWord('hex').good === false && statusWord('doll').good === true && statusWord('strength').good === true, 'the numbers are the engine\'s: Weak 25%, Vulnerable 50%, Frail 25%');
A(statusWord('empowered:Fire').name === 'Empowered (Fire)' && statusWord('empowered:Fire').text.length > 20 && statusWord('notathing').text === '' && statusWord('notAThing').name === 'Not A Thing', 'a status kept under a longer key is found; one the table does not know still has a name');
// (the keywords)
A(KEYWORD_NAMES.length >= 28 && new Set(KEYWORD_NAMES).size === KEYWORD_NAMES.length, `${KEYWORD_NAMES.length} keywords, none twice`);
const used = new Set(); for (const c of CARD.values()) for (const w of wordsOfCard(c)) used.add(w.name);
A(KEYWORD_NAMES.every((n) => used.has(n)), 'each keyword is used by a card of the game', KEYWORD_NAMES.filter((n) => !used.has(n)));
const w = (id) => wordsOfCard(CARD.get(id)).map((x) => x.name);
A(w('tr-dollguard').includes('Stitch') && w('tr-cursescript').includes('Hex') && w('tr-honedblade').includes('Temper') && w('tr-shadowwarden').includes('Shade') && w('tr-shadowwarden').includes('Block') && w('sx-fadingclaw').includes('Ethereal') && w('sx-reapingslash').includes('Retain') && w('tr-phantomsong').includes('X'), 'a card\'s keywords are found in its words and in what it is: Stitch, Hex, Temper, Shade, Block, Ethereal, Retain, X');
const sly = SPIRE2_CARDS.find((c) => c.sly);
A(sly && wordsOfCard(sly).some((x) => x.name === 'Sly') && wordsOfCard({ text: 'Deal 6 damage.' }).length === 0, 'Sly is found; a card with plain words has none');
const second = SPIRE2_CARDS.filter((c) => /\b(Stitch|Doll|Hex|Temper|Sacred Blade|Shade|Sly)\b/.test(c.text));
A(second.length > 60 && second.every((c) => wordsOfCard(c).some((x) => NEW_WORDS.includes(x.name))), `the ${second.length} cards of the second set that use its new words each have one explained`);

// ================================================================= the page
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
	for (const [name, how, vp] of [['mouse', 'mouse', { width: 1600, height: 900, deviceScaleFactor: 1 }], ['finger', 'touch', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }], ['keys', 'key', { width: 1600, height: 900, deviceScaleFactor: 1 }]]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `glossary_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.removeItem('pokespire_words'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await sleep(400);
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok', `[${name}] a run stands in a fight`, met);
		await sleep(900);
		// (the fight is given things to explain: statuses on both sides, and a card of the second set in the hand)
		await page.evaluate(() => { const X = window.__pokespire, C = X.run().combat, me = C.units.find((u) => u.side === 'you'), foe = C.units.find((u) => u.side === 'foe'); me.c.doll = 5; me.dollMax = 5; me.c.strength = 2; me.c.weak = 1; foe.c.hex = 9; foe.c.vulnerable = 2; me.hand[0].id = 'tr-cursescript'; X.refresh(); });
		await sleep(500);
		const chips = await page.evaluate(() => [...document.querySelectorAll('.ps-unit .ps-cond')].map((c) => ({ k: c.dataset.cond, text: c.textContent.trim(), title: c.title, good: c.classList.contains('w-good'), bad: c.classList.contains('w-bad') })));
		const chip = (k) => chips.find((c) => c.k === k) || {};
		A(chip('hex').text === 'Hex 9' && /no more than its Hex/.test(chip('hex').title) && chip('hex').bad && chip('doll').text === 'Doll 5' && chip('doll').good && /hits the Doll first/.test(chip('doll').title) && chip('vulnerable').bad && /50%/.test(chip('vulnerable').title) && chip('strength').good, `[${name}] each status chip carries its words, and shows good or bad by its edge`, chips);
		const note = await page.evaluate(() => { const t = document.getElementById('ps-toast'); return { text: t && !t.hidden ? t.textContent : '', seen: localStorage.getItem('pokespire_words') }; });
		A(['Stitch: Stitch N gives your Doll N HP. (Press ? for more.)', 'Hex: At the end of its turn, one with no more HP than Hex faints. (Press ? for more.)'].includes(note.text) && /Stitch|Hex/.test(note.seen || ''), `[${name}] the first time a new word is on the screen, a line says what it is`, note);
		await shot('1_fight');
		const KEYS = { confirm: 'KeyZ', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		const press = async (sel) => {
			const at = () => page.evaluate((s) => { const e = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; }, sel);
			if (how !== 'key') { const p = await at(); if (!p) return false; if (how === 'mouse') await page.mouse.click(p.x, p.y); else await page.touchscreen.tap(p.x, p.y); await sleep(120); return true; }
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await page.keyboard.press(KEYS.down); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }, sel);
				if (!dir) return false;
				const was = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await page.keyboard.press(KEYS[dir]); await sleep(60);
				const now = await page.evaluate(() => { const f = window.__pokespire.focus(); if (!f) return ''; const r = f.getBoundingClientRect(); return r.left + ',' + r.top; });
				if (now === was) { await page.keyboard.press(KEYS[dir === 'left' || dir === 'right' ? 'down' : 'right']); await sleep(60); }
			}
			if (!(await onIt())) return false;
			await page.keyboard.press(KEYS.confirm); await sleep(120);
			return true;
		};
		const panel = () => page.evaluate(() => { const m = document.querySelector('.ps-modal.ps-words'); if (!m) return null; const b = m.querySelector('.modal-box').getBoundingClientRect(); return { title: m.querySelector('.ps-mtitle').textContent, heads: [...m.querySelectorAll('.ps-whead')].map((x) => x.textContent), rows: [...m.querySelectorAll('.ps-wrow')].map((x) => x.textContent), inside: b.left >= -1 && b.right <= innerWidth + 1 && b.top >= -1 && b.bottom <= innerHeight + 1, said: window.__pokespire.explained()[0] }; });
		// ---- the "?" button
		A(await press('.b-words'), `[${name}] the "?" button is pressed`);
		A(await waitFor(async () => !!(await panel()), 2000), `[${name}] and the panel opens`);
		let p = await panel();
		A(p && p.title === 'What is this?' && p.heads.length >= 3 && p.heads[p.heads.length - 1] === 'Words on the cards' && p.rows.some((r) => /^Hex 9/.test(r) && /faints/.test(r)) && p.rows.some((r) => /^Doll 5/.test(r)) && p.rows.some((r) => /^Vulnerable 2/.test(r) && /50%/.test(r)) && p.rows.some((r) => /^Hex(?! 9)/.test(r)) && p.inside, `[${name}] it says what is on each Pokemon (Hex 9, Doll 5, Vulnerable 2) and what the words on the cards mean (Hex, from Curse Script), and fits the screen`, p);
		A(p.said.units.length >= 2 && p.said.words.includes('Hex') && p.said.words.includes('Block'), `[${name}] every Pokemon standing is in it, and the keywords of the hand`, p.said);
		await shot('2_panel');
		A(await press('.ps-modal.ps-words .b-back'), `[${name}] Back closes it`);
		A(await waitFor(async () => !(await panel()), 2000), `[${name}] and it is closed`, await page.evaluate(() => ({ modals: document.querySelectorAll('.ps-modal').length, backs: [...document.querySelectorAll('.ps-modal .b-back')].map((b) => { const r = b.getBoundingClientRect(), top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), top && String(top.className).slice(0, 40)]; }) })));
		// ---- one Pokemon: a press that is held (a finger or a mouse); by keys, Backspace opens the whole panel
		if (how === 'key') {
			await page.keyboard.press('Backspace');
			A(await waitFor(async () => !!(await panel()), 2000), `[${name}] Backspace opens the panel too`);
			await page.keyboard.press('KeyX'); await sleep(200);
			A(!(await panel()), `[${name}] and X closes it`);
		} else {
			const at = await page.evaluate(() => { const b = document.querySelector('.ps-unit.side-foe .ps-plate').getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; });
			const acts0 = await page.evaluate(() => window.__pokespire.record().acts.length);
			if (how === 'mouse') { await page.mouse.move(at.x, at.y); await page.mouse.down(); await sleep(700); await page.mouse.up(); } else { await page.touchscreen.touchStart(at.x, at.y); await sleep(700); await page.touchscreen.touchEnd(); }
			A(await waitFor(async () => !!(await panel()), 2000), `[${name}] a press HELD on an enemy opens the panel`);
			p = await panel();
			A(p && /^On /.test(p.title) && p.heads.length === 1 && p.rows.some((r) => /^Hex 9/.test(r)) && !p.rows.some((r) => /^Doll/.test(r)) && (await page.evaluate(() => window.__pokespire.record().acts.length)) === acts0, `[${name}] for that Pokemon alone; and the hold played nothing`, p);
			await shot('3_one');
			A(await press('.ps-modal.ps-words .b-back'), `[${name}] Back closes it`);
		}
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
