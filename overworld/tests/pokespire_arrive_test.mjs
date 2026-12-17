// Pokespire, polish round 2, stage 5: CARDS ARRIVING (Plans/POKESPIRE_POLISH2_PLAN.md; owner, 2026-12-17).
//   - a card an effect makes flies from the Pokemon that made it (yours or an enemy's) to the pile or the hand it goes to,
//     and the pile's count ticks as it lands; a status card or a curse comes in the warning colour;
//   - a card that is Exhausted burns away to the Exhaust pile; a card turned into another flips where it lies;
//   - the engine says, for an action, the cards it made and moved (actMoves): nothing kept in the state, no rule changed.
// The plan's four cases: an enemy's status card; a Shade; a card turned into another; three at once.
//
//   node overworld/tests/pokespire_arrive_test.mjs
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';
import { act, actMoves, newCombat } from '../../pokespire/js/combat.js';
import * as Run from '../../pokespire/js/run.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const SHOTS = process.env.POKESPIRE_SHOTS || null;
const PORT = 8736;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { /* retry */ } await sleep(30); } return false; }

// ================================================================= the engine: what an action made and moved
{
	void newCombat;
	let R = Run.newRun({ seed: 'arrive' }); let x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300 && !(R.phase === 'combat' && R.combat.phase === 'player'); n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r));
	const S = R.combat, me = S.units.find((u) => u.side === 'you'), foe = S.units.find((u) => u.side === 'foe');
	me.energy = 5; me.hand[0].id = 'tr-shadesnatch'; delete me.hand[0].cc;
	const a = { t: 'play', u: me.uid, h: 0, tgt: foe.uid };
	const before = JSON.stringify(S), plain = act(S, a), M = actMoves(S, a);
	A(JSON.stringify(S) === before && JSON.stringify(M.S) === JSON.stringify(plain), 'actMoves plays the same step as act, keeps nothing in the state, and leaves the fight it was given alone');
	A(M.moves.length === 3 && M.moves.every((m) => m.how === 'made' && m.id === 'tr-shade' && m.to === 'draw' && m.uid === me.uid && m.f === 0), 'three Shades: three cards made, to the draw pile of the one that played', M.moves);
	A(actMoves(S, a).moves.length === 3 && act(S, a) && true, 'and asking again says the same (nothing is left over between two asks)');
}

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
		await sleep(900);
		// (play: the hand's first card is made `id` and played through the page; what flew is read at once, and the page a moment later)
		const play = (id, prep = '') => page.evaluate(async (id, prep) => {
			const X = window.__pokespire, C = X.run().combat, me = C.units.find((u) => u.side === 'you'), foe = C.units.find((u) => u.side === 'foe' && !u.fainted);
			for (const u of C.units) { u.hp = u.maxHp; }
			while (me.hand.length < 3) me.hand.push({ k: ++C.k, id: 'tr-guard' });
			me.hand[0].id = id; delete me.hand[0].cc; me.energy = 5;
			if (prep) new Function('me', 'foe', 'C', prep)(me, foe, C);
			X.refresh();
			const n0 = X.arrivals().length, draw0 = +(document.querySelector('.ps-pile.p-draw') || { dataset: {} }).dataset.n;
			const L = X.legal(), a = L.find((x) => x.t === 'fight' && x.a.t === 'play' && x.a.h === 0);
			if (!a) return { err: 'no play' };
			X.press(a);
			const fly = [...document.querySelectorAll('.ps-flycard')].map((e) => ({ text: e.textContent, warn: e.classList.contains('warn'), how: [...e.classList].find((c) => c.startsWith('how-')), x: parseFloat(e.style.left), y: parseFloat(e.style.top) }));
			const mon = document.querySelector('.ps-unit.side-you .ps-mon').getBoundingClientRect(), hand = document.querySelector('.ps-hand').getBoundingClientRect();
			return { got: X.arrivals().slice(n0), fly, draw0, draw1: +(document.querySelector('.ps-pile.p-draw') || { dataset: {} }).dataset.n, me: me.uid, mon: { x: mon.left + mon.width / 2, y: mon.top + mon.height / 2 }, hand: { x: hand.left + hand.width / 2, y: hand.top + hand.height / 2 }, flips: document.querySelectorAll('.ps-hand .ps-cardbtn.fx-flip').length };
		}, id, prep);
		const near = (p, q) => p && q && Math.abs(p.x - q.x) < 3 && Math.abs(p.y - q.y) < 3;
		const moving = quality !== 'still';
		// ---- a Shade
		let p = await play('tr-shadowwarden');
		if (!moving) A(p.got && p.got.length === 0 && p.fly.length === 0 && p.draw1 === p.draw0 + 1, `[${name}] on Still graphics nothing flies; the card is in the pile all the same`, p);
		else A(p.got && p.got.length === 1 && p.got[0].id === 'tr-shade' && p.got[0].how === 'made' && p.got[0].to === 'draw' && p.got[0].dest === 'draw' && p.got[0].by === p.me && !p.got[0].warn && p.draw1 === p.draw0 + 1, `[${name}] a Shade: one card to the draw pile, from the Pokemon that made it; the pile has one more`, p);
		if (moving) {
			A(p.got[0].flown && p.fly.length === 1 && p.fly[0].text === 'Shade' && !p.fly[0].warn && near(p.fly[0], p.mon), `[${name}] it flies, small, from that Pokemon`, p.fly);
			A(await waitFor(() => page.evaluate(() => !!document.querySelector('.ps-pile.p-draw.tick')), 1500), `[${name}] and the pile's count ticks as it lands`);
			if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `arrive_${name}_shade.png`) });
			A(await waitFor(() => page.evaluate(() => !document.querySelector('.ps-flycard') && !document.querySelector('.ps-pile.tick')), 2500), `[${name}] then nothing of it is left on the page`);
		}
		if (!moving) { A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3)); await page.close(); continue; }
		// ---- three at once
		p = await play('tr-shadesnatch');
		A(p.got && p.got.length === 3 && p.got.every((g) => g.id === 'tr-shade' && g.to === 'draw') && p.draw1 === p.draw0 + 3, `[${name}] three at once: three cards, and the pile has three more`, p.got);
		if (moving) {
			const delays = await page.evaluate(() => [...document.querySelectorAll('.ps-flycard')].map((e) => (e.getAnimations()[0] ? e.getAnimations()[0].effect.getTiming().delay : -1)));
			A(p.fly.length === 3 && delays.join() === '0,110,220', `[${name}] they fly one after another`, delays);
		}
		await sleep(900);
		// ---- a card that is Exhausted burns away (the Shade itself: "Draw 2 cards. Exhaust.")
		p = await play('tr-shade');
		const ex = (p.got || []).find((g) => g.how === 'exhaust');
		A(ex && ex.id === 'tr-shade' && ex.to === 'exhaust', `[${name}] a card that is Exhausted is seen leaving for the Exhaust pile`, p.got);
		if (moving) A(p.fly.some((f) => f.how === 'how-exhaust' && near(f, p.hand)), `[${name}] it burns away from the hand`, p.fly);
		await sleep(900);
		// ---- a card turned into another flips where it lies
		p = await play('tr-upgradekit', `me.hand[1].id = 'st-mindhaze'; delete me.hand[1].cc;`);
		const fl = (p.got || []).find((g) => g.how === 'flip');
		A(fl && fl.id === 'tr-charcoalchip' && fl.dest === 'hand', `[${name}] a status card turned into another: it is seen where it lies`, p.got);
		if (moving) A(fl.flown && p.flips === 1, `[${name}] and that card flips in the hand`, p.flips);
		await sleep(700);
		// ---- an enemy's status card: in the warning colour, from the enemy
		const foeTurn = await page.evaluate(async () => {
			const X = window.__pokespire, C = X.run().combat, wait = (ms) => new Promise((r) => setTimeout(r, ms));
			for (const u of C.units) { u.hp = u.maxHp; if (u.side === 'you') u.block = 99; }
			const foe = C.units.find((u) => u.side === 'foe' && !u.fainted);
			if (!foe.intent || !foe.intent.inst) return { err: 'no intent' };
			for (const pile of [foe.hand, foe.draw, foe.discard]) for (const x of pile) if (x.k === foe.intent.inst.k) x.id = 'fo-mindfog';
			foe.intent.inst.id = 'fo-mindfog'; foe.intent.id = 'fo-mindfog';
			X.refresh();
			const n0 = X.arrivals().length;
			X.press(X.legal().find((x) => x.t === 'fight' && x.a.t === 'end'));
			let got = [], fly = [];
			for (let i = 0; i < 60 && !got.length; i++) { got = X.arrivals().slice(n0); fly = [...document.querySelectorAll('.ps-flycard')].map((e) => ({ text: e.textContent, warn: e.classList.contains('warn'), x: parseFloat(e.style.left), y: parseFloat(e.style.top) })); if (!got.length) await wait(30); }
			const el = document.querySelector('.ps-unit[data-uid="' + foe.uid + '"] .ps-mon'), mon = el ? el.getBoundingClientRect() : null;
			return { got, fly, foe: foe.uid, mon: mon ? { x: mon.left + mon.width / 2, y: mon.top + mon.height / 2 } : null, draws: X.run().combat.units.find((u) => u.side === 'you').draw.concat(X.run().combat.units.find((u) => u.side === 'you').hand).some((x) => x.id === 'st-mindhaze') };
		});
		if (moving) {
			const g = (foeTurn.got || [])[0];
			A(g && g.id === 'st-mindhaze' && g.how === 'made' && g.to === 'draw' && g.by === foeTurn.foe && g.warn && foeTurn.draws, `[${name}] an enemy's card puts a status card in your draw pile: it is shown, as the enemy's doing`, foeTurn);
			A(foeTurn.fly.length === 1 && foeTurn.fly[0].warn && foeTurn.fly[0].text === 'Mind Haze' && near(foeTurn.fly[0], foeTurn.mon), `[${name}] it flies from the enemy, in the warning colour`, foeTurn.fly);
		} else A(foeTurn.draws && (foeTurn.got || []).length === 0, `[${name}] on Still graphics the enemies' turn is not stepped through, and nothing flies; the card is in your pile all the same`, foeTurn);
		await sleep(1500);
		A(!(await page.evaluate(() => !!document.querySelector('.ps-flycard'))), `[${name}] nothing is left flying`);
		A(errors.length === 0, `[${name}] no page errors`, errors.slice(0, 3));
		await page.close();
	}
} finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
