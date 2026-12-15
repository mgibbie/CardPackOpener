// Pokespire, S4 ON THE PAGE (Plans/POKESPIRE_SPIRE_PLAN.md): what the engine's new words look like, and how the player
// answers a card that waits. No card of the game uses them yet, so the test gives its Pokemon a deck of cards made for
// it (the run is edited: nothing here is replayed from a record).
//   - an X card shows "X"; a curse is dimmed, says "Curse" and can't be pressed;
//   - a Pokemon's plate shows the stance it is in and the charges it holds, one square a slot;
//   - a card that says "discard a card" puts ITS cards where the hand was, with what it asks; the turn can't be ended
//     meanwhile; a pick sends the card on; "look at the top 3, discard any" also offers "None of them" / "Done";
//   - all of it by a real mouse, by a real finger, and by keys alone.
//
//   node overworld/tests/pokespire_wordsui_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8701;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(50); } return false; }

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
		page.on('pageerror', (e) => errors.push(e.message));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		const shot = async (n) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `s4_${name}_${n}.png`) }); };
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=s4`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); } catch { /* ignore */ } });
		await page.evaluate(() => window.__pokespire.newRun(''));
		await waitFor(() => page.evaluate(() => { const v = window.__pokespire.view(); return !!v && v.phase === 'starter'; }), 8000);
		await page.evaluate(() => window.__pokespire.act({ t: 'pick', i: 0 }));
		await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'map'), 8000);
		// (the test's own cards, and a deck of them: each of the five is in the first hand)
		await page.evaluate(async () => {
			const { CARD } = await import('/pokespire/js/combat.js');
			const T = (id, o) => CARD.set(id, { id, name: o.name, type: 'Normal', kind: 'skill', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text: o.text || '', innate: true, ...o });
			T('w:surv', { name: 'Brace', text: 'Gain 8 Block. Discard 1 card. Draw 1 card.', fx: [{ op: 'block', n: 8 }, { op: 'choose', from: 'hand', n: 1, then: 'discard' }, { op: 'draw', n: 1 }] });
			T('w:scry', { name: 'Foresee', text: 'Look at the top 3 cards of your deck. Discard any of them.', fx: [{ op: 'choose', from: 'draw', look: 3, n: 3, upTo: true, then: 'discard' }] });
			T('w:x', { name: 'All Out', kind: 'attack', target: 'enemy', cat: 'Physical', cost: 'X', text: 'Deal 5 damage X times.', fx: [{ op: 'x', fx: [{ op: 'dmg', n: 5 }] }] });
			T('w:curse', { name: 'Dread', kind: 'curse', unplayable: true, text: 'Unplayable.' });
			T('w:ch', { name: 'Gather', text: 'Channel 1 Dark and 1 Electric. Enter Rage.', fx: [{ op: 'channel', type: 'Dark' }, { op: 'channel', type: 'Electric' }, { op: 'stance', to: 'rage' }] });
			const X = window.__pokespire;
			X.run().team[0].deck = ['w:surv', 'w:scry', 'w:x', 'w:curse', 'w:ch', 'tackle', 'tackle', 'tackle', 'tackle', 'tackle', 'tackle'];
			X.refresh();
			X.act(X.legal().find((a) => a.t === 'go'));
		});
		A(await waitFor(() => page.evaluate(() => window.__pokespire.view().phase === 'combat' && document.querySelectorAll('.ps-hand .ps-cardbtn').length === 5), 8000), `[${name}] a fight begins with the five cards in hand`);
		await sleep(900);
		const KEY = { confirm: 'KeyZ', up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
		const cardSel = (id) => `.ps-hand .ps-cardbtn:has(.pc-card[data-card="${id}"])`;
		/** A point that is really this button's own (its neighbours in the fan overlap it). */
		const pointOf = (sel) => page.evaluate((s) => { const b = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!b) return null; const r = b.getBoundingClientRect(); for (const fy of [0.3, 0.5, 0.15, 0.7]) for (let fx = 0.1; fx < 0.95; fx += 0.05) { const x = r.left + r.width * fx, y = Math.min(innerHeight - 3, r.top + r.height * fy), t = document.elementFromPoint(x, y); if (t && (t === b || b.contains(t))) return { x, y }; } return null; }, sel);
		/** Press the first live button matching sel with this pass's ONE input. A hand card by finger is tapped twice (pick, then play). */
		const press = async (sel, twice = false) => {
			if (how === 'mouse') { const p = await pointOf(sel); if (!p) return false; await page.mouse.click(p.x, p.y); await sleep(120); return true; }
			if (how === 'touch') { let p = await pointOf(sel); if (!p) return false; await page.touchscreen.tap(p.x, p.y); await sleep(260); if (twice) { p = await pointOf(sel); if (!p) return false; await page.touchscreen.tap(p.x, p.y); await sleep(160); } return true; }
			const onIt = () => page.evaluate((s) => { const f = window.__pokespire.focus(); return !!(f && f.matches(s)); }, sel);
			await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 400);
			if (!(await page.evaluate(() => !!window.__pokespire.focus()))) { await page.keyboard.press(KEY.down); await waitFor(() => page.evaluate(() => !!window.__pokespire.focus()), 1000); }
			for (let i = 0; i < 60 && !(await onIt()); i++) {
				const dir = await page.evaluate((s) => { const f = window.__pokespire.focus(), t = [...document.querySelectorAll(s)].find((x) => !x.disabled && x.getBoundingClientRect().width > 4); if (!f || !t) return null; const a = f.getBoundingClientRect(), b = t.getBoundingClientRect(); const dx = (b.left + b.width / 2) - (a.left + a.width / 2), dy = (b.top + b.height / 2) - (a.top + a.height / 2); return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }, sel);
				if (!dir) return false;
				const before = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				await page.keyboard.press(KEY[dir]); await sleep(60);
				const after = await page.evaluate(() => { const r = window.__pokespire.focus().getBoundingClientRect(); return r.left + ',' + r.top; });
				if (after === before) { await page.keyboard.press(KEY[dir === 'left' || dir === 'right' ? 'down' : 'right']); await sleep(60); }
			}
			if (!(await onIt())) return false;
			await page.keyboard.press(KEY.confirm); await sleep(120);
			return true;
		};
		const st = () => page.evaluate(() => {
			const X = window.__pokespire, v = X.view(), me = v.combat.units.find((u) => u.side === 'you');
			const hand = document.querySelector('.ps-hand'), head = document.querySelector('.ps-choicehead'), end = document.querySelector('.b-end');
			return { pending: v.combat.pending ? { title: v.combat.pending.title, n: v.combat.pending.cards.length } : null, choice: hand.classList.contains('ps-choice'), fan: hand.classList.contains('fan'), head: head ? head.textContent : null,
				cards: [...document.querySelectorAll('.ps-choicerow .ps-cardbtn')].map((b) => ({ id: b.querySelector('.pc-card').dataset.card, off: b.disabled, chosen: b.classList.contains('chosen') })), done: (document.querySelector('.b-choice-done') || { textContent: null }).textContent,
				endOff: end ? end.disabled : null, handN: me.hand.length, discard: me.discard, block: me.block, stance: me.stance, charges: me.charges, inStage: (() => { const s = document.getElementById('stage').getBoundingClientRect(), r = hand.getBoundingClientRect(); return r.left >= s.left - 1 && r.right <= s.right + 1 && r.bottom <= s.bottom + 1 && r.top >= s.top - 1; })() };
		});

		// ---- how the new kinds of card look in the hand
		const look = await page.evaluate(() => { const c = (id) => { const b = document.querySelector(`.ps-hand .ps-cardbtn:has(.pc-card[data-card="${id}"])`), k = b.querySelector('.pc-card'), cost = k.querySelector('.pc-cost'); return { off: b.disabled, cost: cost.textContent, costCls: cost.className, unplayable: k.classList.contains('unplayable'), kind: k.querySelector('.pc-kind').textContent, costShown: getComputedStyle(cost).visibility }; }; return { x: c('w:x'), curse: c('w:curse'), surv: c('w:surv') }; });
		A(look.x.cost === 'X' && !/cheaper|dearer/.test(look.x.costCls) && !look.x.off, `[${name}] an X card shows "X" as its cost`, look.x);
		A(look.curse.off && look.curse.unplayable && /Curse/.test(look.curse.kind) && look.curse.costShown === 'hidden' && !look.surv.unplayable, `[${name}] a curse is marked "Curse", shows no cost, and can't be pressed`, look.curse);

		// ---- a stance and charges on the plate
		A(await press(cardSel('w:ch'), true), `[${name}] the card that channels is played`);
		A(await waitFor(async () => (await st()).stance === 'rage', 3000), `[${name}] and the Pokemon is in Rage`);
		const plate = await page.evaluate(() => { const u = document.querySelector('.ps-arena .ps-unit.side-you'), s = u.querySelector('.ps-stance'), ch = [...u.querySelectorAll('.ps-charge')]; return { stance: s ? s.textContent : null, stanceCls: s ? s.className : '', charges: ch.map((c) => c.className.replace('ps-charge', '').trim() + ':' + c.textContent), w: ch[0] ? ch[0].getBoundingClientRect().width : 0 }; });
		A(plate.stance === 'Rage' && /s-rage/.test(plate.stanceCls), `[${name}] its plate says so`, plate);
		A(plate.charges.join() === 'c-dark:6,c-electric:,empty:' && plate.w > 8, `[${name}] and shows its charges, one square a slot: Dark with what it has stored, Electric, and an empty slot`, plate);
		await shot('1_plate');

		// ---- a card that waits
		const s0 = await st();
		A(await press(cardSel('w:surv'), true), `[${name}] "Gain 8 Block. Discard 1 card. Draw 1 card." is played`);
		A(await waitFor(async () => !!(await st()).pending, 3000), `[${name}] and it waits`);
		await sleep(300);
		const s1 = await st();
		A(s1.choice && !s1.fan && /Brace/.test(s1.head) && /Discard 1 card/.test(s1.head) && s1.cards.length === 3 && s1.cards.every((c) => !c.off) && s1.cards.map((c) => c.id).sort().join() === 'w:curse,w:scry,w:x', `[${name}] where the hand was stand ITS cards (the three others) under what it asks`, s1);
		A(s1.block === s0.block + 8 && s1.endOff === true && s1.inStage && s1.done === null, `[${name}] its first part is done (8 Block), the turn can't be ended meanwhile, and the panel is inside the screen`, { block: s1.block, endOff: s1.endOff, inStage: s1.inStage });
		await shot('2_choose');
		A(await press('.ps-choicerow .ps-cardbtn:has(.pc-card[data-card="w:curse"])'), `[${name}] the curse is picked`);
		A(await waitFor(async () => !(await st()).pending, 3000), `[${name}] and the card goes on`);
		await sleep(300);
		const s2 = await st();
		const inHand = await page.evaluate(() => [...document.querySelectorAll('.ps-hand .ps-cardbtn .pc-card')].map((c) => c.dataset.card));
		A(!s2.choice && s2.fan && s2.endOff === false && !inHand.includes('w:curse') && !inHand.includes('w:surv') && s2.handN === 3 && inHand.length === 3 && s2.discard === s0.discard + 2 + (s0.discard === 0 ? 0 : 0), `[${name}] the hand is back: the curse and the card are in the discard pile, and a card was drawn`, { inHand, discard: s2.discard, was: s0.discard });

		// ---- looking at the top of the deck: any of them, or none
		A(await press(cardSel('w:scry'), true), `[${name}] "Look at the top 3 cards of your deck. Discard any of them." is played`);
		A(await waitFor(async () => !!(await st()).pending, 3000), `[${name}] and it waits`);
		await sleep(300);
		const s3 = await st();
		A(s3.choice && /Discard up to 3 cards/.test(s3.head) && /0 of 3/.test(s3.head) && s3.cards.length === 3 && s3.done === 'None of them', `[${name}] the top three are shown, with "None of them"`, s3);
		A(await press('.ps-choicerow .ps-cardbtn'), `[${name}] one is picked`);
		A(await waitFor(async () => (await st()).cards.filter((c) => c.chosen).length === 1, 3000), `[${name}] and marked`);
		const s4 = await st();
		A(s4.pending && /1 of 3/.test(s4.head) && s4.cards.find((c) => c.chosen).off && s4.cards.filter((c) => !c.off).length === 2 && s4.done === 'Done', `[${name}] it still waits: one of three, that card no longer pressable, the button now says "Done"`, s4);
		await shot('3_scry');
		A(await press('.b-choice-done'), `[${name}] "Done" is pressed`);
		A(await waitFor(async () => !(await st()).pending, 3000), `[${name}] and the fight goes on`);
		const s5 = await st();
		A(s5.fan && s5.discard === s2.discard + 2 && s5.endOff === false, `[${name}] that one card went to the discard pile (with the card played)`, { discard: s5.discard, was: s2.discard });
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
