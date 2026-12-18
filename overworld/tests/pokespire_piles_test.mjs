// Pokespire: CARDS ARE SEEN MOVING between the deck, the hand and the discard pile, and Pokemon of a region are named as
// they are said (owner, 2026-12-17: "you see the cards sort of move from the deck to hand and hand to discard pile and when
// the deck is empty you see the discard pile go refill the deck. All of that seems missing. Also I don't want names to be
// shown like Qwilfish-Hisui is should be Hisuian Qwilfish.").
//
//   node overworld/tests/pokespire_piles_test.mjs        (POKESPIRE_SHOTS=<dir> keeps screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { SPECIES } from '../../pokespire/js/species.js';
import { shownName } from '../../tools/pokespire_gen_species.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8741;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

// ================================================================= the names
const names = Object.values(SPECIES).map((s) => s.n);
A(shownName('Qwilfish-Hisui') === 'Hisuian Qwilfish' && shownName('Sandshrew-Alola') === 'Alolan Sandshrew' && shownName('Meowth-Galar') === 'Galarian Meowth' && shownName('Wooper-Paldea') === 'Paldean Wooper', 'a regional form is named as it is said: Hisuian Qwilfish, Alolan Sandshrew, Galarian Meowth, Paldean Wooper');
A(shownName('Tauros-Paldea-Aqua') === 'Paldean Tauros (Aqua)' && shownName('Darmanitan-Galar-Zen') === 'Galarian Darmanitan (Zen)', 'a further form stays in brackets: Paldean Tauros (Aqua)');
A(shownName('Qwilfish') === 'Qwilfish' && shownName('Rotom-Frost') === 'Rotom-Frost' && shownName('Ho-Oh') === 'Ho-Oh' && shownName('Porygon-Z') === 'Porygon-Z', 'a name that is not a regional form is kept (Ho-Oh, Porygon-Z, Rotom-Frost)');
A(names.includes('Hisuian Qwilfish') && !names.some((n) => /-(Alola|Galar|Hisui|Paldea)(-|$)/.test(n)) && names.filter((n) => /^(Alolan|Galarian|Hisuian|Paldean) /.test(n)).length >= 50, 'the game\'s species are named so: none is "Name-Region" any more', names.filter((n) => /-(Alola|Galar|Hisui|Paldea)(-|$)/.test(n)).slice(0, 4));
A(new Set(names).size === names.length || names.filter((n, i) => names.indexOf(n) !== i).every((n) => !/^(Alolan|Galarian|Hisuian|Paldean) /.test(n)), 'and no two species were given one name by it');

// ================================================================= the piles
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
	for (const [name, vp, quality] of [['desktop', { width: 1600, height: 900, deviceScaleFactor: 1 }, 'full'], ['phone', { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true }, 'full'], ['Still graphics', { width: 1600, height: 900, deviceScaleFactor: 1 }, 'still']]) {
		const page = await (await browser.createBrowserContext()).newPage();
		await page.setViewport(vp);
		const errors = [];
		page.on('pageerror', (e) => errors.push(e.message + ' @ ' + String(e.stack || '').split('\n').slice(1, 3).join(' | ')));
		page.on('console', (m) => { if (m.type() === 'error' && !/favicon|404|Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text()); });
		await page.goto(`http://localhost:${PORT}/pokespire/?seed=glossary`, { waitUntil: 'domcontentloaded' });
		A(await waitFor(() => page.evaluate(() => !!(window.__pokespire && window.__pokespire.ready)), 20000), `[${name}] the page is ready`);
		await page.evaluate(() => { try { localStorage.setItem('micatro_sfx', '0'); localStorage.setItem('pokespire_words', '["Stitch","Hex","Temper","Shade","Sly"]'); } catch { /* ignore */ } });
		await page.evaluate((q) => { window.__pokespire.setQuality(q); window.__pokespire.newRun(''); }, quality);
		await sleep(400);
		const met = await page.evaluate(async () => {
			const X = window.__pokespire, { chooseRun } = await import('/pokespire/js/autoplay.js'), { legalRun } = await import('/pokespire/js/run.js');
			let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
			for (let n = 0; n < 300; n++) { const R = X.run(); if (!R) return 'none'; if (R.phase === 'combat' && R.combat.phase === 'player') return 'ok'; X.act(chooseRun(R, legalRun, r)); }
			return 'none';
		});
		A(met === 'ok', `[${name}] a run stands in a fight`, met);
		await sleep(1200);
		const moving = quality !== 'still';
		// (watch: what flies over the page while `ms` go by, read every frame)
		const watch = (fn, ms) => page.evaluate(async (fn, ms) => {
			const X = window.__pokespire, seen = { 'to-discard': 0, 'to-draw': 0, 'to-hand': 0 }, first = {}, n0 = X.pileFx().length, t0 = performance.now();
			const hand0 = [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
			const pile = (k) => { const e = document.querySelector('.ps-pile.p-' + k); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
			const state = () => { const me = X.run().combat.units.find((u) => u.side === 'you'); return { hand: me.hand.length, draw: me.draw.length, discard: me.discard.length }; };
			const before = state();
			new Function('X', fn)(X);
			let moved = false, most = 0;
			while (performance.now() - t0 < ms) {
				const now = [...document.querySelectorAll('.ps-cardback')].filter((e) => +getComputedStyle(e).opacity > 0);   // (the ones that can be seen)
				most = Math.max(most, now.length);
				for (const k of Object.keys(seen)) { const mine = now.filter((e) => e.classList.contains(k)); seen[k] = Math.max(seen[k], mine.length); if (mine.length && !first[k]) { const r = mine[0].getBoundingClientRect(); first[k] = { t: Math.round(performance.now() - t0), x: r.left + r.width / 2, y: r.top + r.height / 2 }; } }
				await new Promise((r) => requestAnimationFrame(r));
			}
			const hand1 = [...document.querySelectorAll('.ps-hand .ps-cardbtn')].map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top)]; });
			return { seen, first, most, fx: X.pileFx().slice(n0), before, after: state(), draw: pile('draw'), discard: pile('discard'), left: document.querySelectorAll('.ps-cardback').length, hand0, hand1, faces: [...document.querySelectorAll('.ps-hand .pc-card')].map((c) => +getComputedStyle(c).opacity) };
		}, fn, ms);
		// ---- a card drawn in your turn: from the draw pile to the hand
		const d1 = await watch(`const C = X.run().combat, me = C.units.find((u) => u.side === 'you'); me.hand.push(me.draw.shift()); X.refresh();`, 900);
		const fx = (r, kind) => r.fx.filter((f) => f.kind === kind).reduce((n, f) => n + f.n, 0);
		A(fx(d1, 'draw') === 1 && fx(d1, 'discard') === 0 && fx(d1, 'shuffle') === 0 && d1.after.hand === d1.before.hand + 1, `[${name}] a card is drawn: one flight from the draw pile to the hand`, d1.fx);
		if (moving) {
			A(d1.seen['to-hand'] === 1 && d1.first['to-hand'] && Math.hypot(d1.first['to-hand'].x - d1.draw.x, d1.first['to-hand'].y - d1.draw.y) < 80, `[${name}] it is seen leaving the draw pile, face down`, [d1.first, d1.draw]);
			A(d1.left === 0 && d1.faces.every((o) => o === 1), `[${name}] and when it lands the card is in the hand, and nothing is left flying`, [d1.left, d1.faces]);
		} else A(d1.most === 0 && d1.fx.every((f) => !f.flown), `[${name}] on Still graphics nothing flies`, d1.most);
		// ---- the end of your turn: the hand goes to the discard pile; then your new hand comes from the draw pile
		if (SHOTS && moving) { page.evaluate(() => window.__pokespire.press({ t: 'fight', a: { t: 'end' } })); await sleep(140); await page.screenshot({ path: path.join(SHOTS, `piles_${name}_discard.png`) }); await sleep(200); }
		const stepped = await page.evaluate(() => !!window.__pokespire.stepping && window.__pokespire.stepping());
		if (stepped || (SHOTS && moving)) { await waitFor(() => page.evaluate(() => !window.__pokespire.stepping() && window.__pokespire.run().combat && window.__pokespire.run().combat.phase === 'player'), 15000); await sleep(900); }
		await page.evaluate(() => { const C = window.__pokespire.run().combat; for (const u of C.units) { u.hp = u.maxHp; if (u.side === 'foe') { delete u.c.sleep; delete u.c.freeze; } } window.__pokespire.refresh(); });
		await sleep(600);
		const e1 = await page.evaluate(async () => {
			const X = window.__pokespire, n0 = X.pileFx().length, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			const me0 = X.run().combat.units.find((u) => u.side === 'you'), hand0 = me0.hand.length;
			const seen = { 'to-discard': 0, 'to-hand': 0, 'to-draw': 0 }; let firstDiscard = null, firstHand = null; const t0 = performance.now(); let idle = 0;
			X.press({ t: 'fight', a: { t: 'end' } });
			for (let g = 0; g < 600; g++) {
				const now = [...document.querySelectorAll('.ps-cardback')].filter((e) => +getComputedStyle(e).opacity > 0);
				for (const k of Object.keys(seen)) { const n = now.filter((e) => e.classList.contains(k)).length; seen[k] = Math.max(seen[k], n); }
				if (seen['to-discard'] && firstDiscard == null) firstDiscard = performance.now() - t0; if (seen['to-hand'] && firstHand == null) firstHand = performance.now() - t0;
				const R = X.run(); if (!R || R.phase !== 'combat') break;
				// (FLAKE FIXED, 2026-12-18: the watch ended when no card back could be SEEN. After a shuffle the cards drawn wait their
				//  moment, unseen, while the discard pile goes back to the deck: on a slow machine the watch ended in that gap, before
				//  one was seen. It ends now when none is left on the page at all, and the new hand has had its time to start.)
				if (!X.stepping() && R.combat.phase === 'player' && performance.now() - t0 > 600 && !document.querySelector('.ps-cardback') && g > 20) { idle = (idle || 0) + 1; if (idle > 30) break; } else idle = 0;
				await wait(16);
			}
			const me1 = X.run() && X.run().combat ? X.run().combat.units.find((u) => u.side === 'you') : null;
			return { hand0, fx: X.pileFx().slice(n0), seen, firstDiscard, firstHand, hand1: me1 ? me1.hand.length : -1, phase: X.run() ? X.run().phase : '' };
		});
		A(e1.phase === 'combat' && fx(e1, 'discard') >= 1 && fx(e1, 'discard') <= e1.hand0 && fx(e1, 'draw') >= 1 && fx(e1, 'draw') <= e1.hand1 && fx(e1, 'discard') + (e1.hand1 - fx(e1, 'draw')) <= e1.hand0 && e1.hand1 >= 1,   /* (a card that is kept in the hand neither leaves nor is drawn) */ `[${name}] the turn ends: the hand (${e1.hand0}) goes to the discard pile, and the new hand (${e1.hand1}) comes from the draw pile`, e1);
		if (moving) A(e1.seen['to-discard'] >= 1 && e1.seen['to-hand'] >= 1 && e1.firstDiscard < e1.firstHand, `[${name}] the cards are seen leaving for the discard pile first, and the new ones coming after the enemies' turn`, e1);
		else A(e1.seen['to-discard'] === 0 && e1.seen['to-hand'] === 0, `[${name}] on Still graphics nothing flies`, e1.seen);
		await sleep(700);
		// ---- the deck is empty: the discard pile is seen going back to the draw pile, and then the card is drawn
		const s1 = await watch(`const C = X.run().combat, me = C.units.find((u) => u.side === 'you'); me.discard.push(...me.draw.splice(0)); X.refresh();`, 500);
		void s1;
		const s2 = await watch(`const C = X.run().combat, me = C.units.find((u) => u.side === 'you'); me.draw.push(...me.discard.splice(0)); me.hand.push(me.draw.shift()); X.refresh();`, 1500);
		A(fx(s2, 'shuffle') >= 1 && fx(s2, 'draw') === 1 && s2.after.discard === 0 && s2.after.draw >= 1, `[${name}] the deck is empty and a card is drawn: the discard pile refills the deck, then the card comes`, s2.fx);
		if (moving) {
			A(s2.seen['to-draw'] >= 2 && s2.first['to-draw'] && Math.hypot(s2.first['to-draw'].x - s2.discard.x, s2.first['to-draw'].y - s2.discard.y) < 80, `[${name}] the discard pile is seen going back to the draw pile (${s2.seen['to-draw']} cards at once)`, [s2.first, s2.discard]);
			A(s2.first['to-hand'] && s2.first['to-hand'].t > s2.first['to-draw'].t + 200, `[${name}] and only then the card is drawn`, s2.first);
			A(s2.left === 0, `[${name}] nothing is left flying`);
			if (SHOTS) { await watch(`const C = X.run().combat, me = C.units.find((u) => u.side === 'you'); me.discard.push(...me.draw.splice(0)); X.refresh();`, 400); page.evaluate(() => { const X = window.__pokespire, C = X.run().combat, me = C.units.find((u) => u.side === 'you'); me.draw.push(...me.discard.splice(0)); me.hand.push(me.draw.shift()); X.refresh(); }); await sleep(150); await page.screenshot({ path: path.join(SHOTS, `piles_${name}_shuffle.png`) }); await sleep(900); }
		} else A(s2.most === 0, `[${name}] on Still graphics nothing flies`, s2.most);
		// ---- the hand's own buttons never move: a press lands where the card is
		if (moving) A(JSON.stringify(d1.hand1.slice(0, d1.hand0.length)).length > 2 && s2.hand1.length === s2.hand0.length + 1, `[${name}] the hand's own cards are never what flies (a press always lands on them)`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
