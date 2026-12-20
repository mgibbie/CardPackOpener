// target_through_card_test.mjs — a target prompt's creature can be picked through the card being played (a Lorequest report,
// 2026-12-03: "when a card with a targeted effect opens the 'Choose a creature for <card>' prompt, picking the target does
// nothing. Neither a click on the target nor a drag-release ending on the target commits it", while a hero target did).
// The card being played is drawn large over the board while its target is chosen, and the pointer's pick returned the first
// mesh under it: that card. Now the card in question is looked through. This drives, per device:
//   - Chandra's Firemaw dragged from the hand onto the board: the "Choose a creature" prompt opens
//   - a click on the enemy creature, standing where the card is drawn: the 3 damage lands on it, the card is played
//   node overworld/tests/bc_target_through_card_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', '/opt/chrome/chrome'].find((p) => fs.existsSync(p));
const PORT = 8874;
const STATE = { username: 'tgtc', friendCode: 'TGTC00', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await fn(); if (v) return v; } catch { /* retry */ } await sleep(150); } return false; }

const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	const f = u.endsWith('/') ? u + 'index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((r) => server.listen(PORT, r));
const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'] });

async function scenario(label, vp, touch) {
	const page = await browser.newPage();
	await page.setViewport(vp);
	const errors = []; page.on('pageerror', (e) => errors.push(e.message));
	await page.evaluateOnNewDocument((st) => { localStorage.setItem('magepunk_mp_token_v1', 'tgtc'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st)); }, STATE);
	await page.goto(`http://localhost:${PORT}/battlecards/index.html?players=2`, { waitUntil: 'domcontentloaded' });
	const booted = await waitFor(() => page.evaluate(() => !!(window.__game && window.__game.state && window.__game.state.players?.length && window.__game.targeting)), 45000);
	A(booted, `[${label}] booted`);
	if (!booted) { await page.close(); return; }
	// the opening mulligan: wait for its "Keep hand", press it, and wait for the screen to go. (It was pressed once after a
	// fixed 2.5 s: when the screen came later the button was not there yet, the mulligan stayed up over the board, and the
	// tap meant for the creature landed on a mulligan card instead: PR 2007's shard 10, 2026-12-19; 2 in 5 runs here.)
	const keepHand = () => page.evaluate(() => { const b = [...document.querySelectorAll('button')].find((x) => /keep hand/i.test(x.textContent) && x.offsetParent); if (!b) return false; b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); b.click(); return true; });
	await waitFor(keepHand, 15000);
	const mullGone = await waitFor(() => page.evaluate(() => ![...document.querySelectorAll('.scry-cell')].some((x) => x.offsetParent)), 8000);
	A(mullGone, `[${label}] the opening mulligan is closed before the test plays`);
	await sleep(400);
	// the fight: Firemaw in hand, one enemy creature (it stands in the middle of their board), plenty of Mana
	const ids = await page.evaluate(() => {
		const g = window.__game, s = g.state, E = g.E, me = s.players[g.HUMAN], foe = s.players[1 - g.HUMAN];
		me.board.length = 0; foe.board.length = 0; me.hand.length = 0;
		const big = Object.values(s.cardsById).find((c) => c && c.type === 'creature' && c.health >= 8 && !c.token && !(c.keywords || []).length && !c.effects && !c.ongoing);
		E.summon(s, 1 - g.HUMAN, big);
		const fm = E.instantiate(s.cardsById.chandra_firemaw, g.HUMAN); fm.zone = 'hand'; me.hand.push(fm);
		me.mana = { cur: 10, max: 10, bonus: 0 };
		s.current = g.HUMAN; s.priority = null; g.pump();
		return { fm: fm.uid, foe: foe.board[0].uid };
	});
	await sleep(1600);
	// the Firemaw dropped on the board right where the enemy creature stands (the report: dragged onto the board): its prompt opens
	await page.evaluate((ids) => { const g = window.__game, p = g.screenPosOf(ids.foe); g.playFromHand(ids.fm, p.x, p.y); }, ids);
	const opened = await waitFor(() => page.evaluate(() => window.__game.targeting.pending), 4000);
	A(opened, `[${label}] played, Firemaw opens its "Choose a creature" prompt`);
	await sleep(700);
	// (is the card being played drawn over the creature? Then this is the case reported)
	const over = await page.evaluate((ids) => { const g = window.__game, p = g.screenPosOf(ids.foe); return g.pickAt ? g.pickAt(p.x, p.y) : null; }, ids);
	console.log(`   (under the creature's middle the pointer first meets: ${over === ids.fm ? 'the card being played' : over === ids.foe ? 'the creature' : over})`);
	const tp = await page.evaluate((u) => window.__game.screenPosOf(u), ids.foe);
	if (touch) await page.touchscreen.tap(tp.x, tp.y); else { await page.mouse.move(tp.x, tp.y); await page.mouse.down(); await sleep(60); await page.mouse.up(); }
	await sleep(1200);
	const r = await page.evaluate((ids) => { const g = window.__game, s = g.state, f = s.players[1 - g.HUMAN].board.find((c) => c.uid === ids.foe); return { dmg: f ? f.damage : null, inHand: s.players[g.HUMAN].hand.some((c) => c.uid === ids.fm), pending: g.targeting.pending }; }, ids);
	A(r.dmg === 3 && !r.inHand && !r.pending, `[${label}] a click on the enemy creature picks it: Firemaw's 3 damage lands on it, the card is played`, JSON.stringify(r));
	// ---- a gone card's mesh left over the hand (the Jace "frozen canvas": a creature gone mid-ability kept its mesh, unseen,
	//      and every click on the hand hit it): a click on the hand card still finds the hand card
	const ghost = await page.evaluate(() => {
		const g = window.__game, s = g.state, E = g.E, me = s.players[g.HUMAN], foe = s.players[1 - g.HUMAN];
		const h = E.instantiate(Object.values(s.cardsById).find((c) => c && c.type === 'creature' && c.cost <= 2 && !c.token), g.HUMAN); h.zone = 'hand'; me.hand.push(h);
		E.summon(s, 1 - g.HUMAN, Object.values(s.cardsById).find((c) => c && c.type === 'creature' && c.health >= 3 && !c.token));
		g.pump();
		return { hand: h.uid, gone: foe.board[foe.board.length - 1].uid };
	});
	await sleep(1200);
	const laid = await page.evaluate((ids) => {
		const g = window.__game, s = g.state, foe = s.players[1 - g.HUMAN];
		foe.board.splice(foe.board.findIndex((c) => c.uid === ids.gone), 1);   // gone from the game, its mesh not cleaned up
		return g.meshOver(ids.gone, ids.hand);
	}, ghost);
	const hp = await page.evaluate((u) => window.__game.screenPosOf(u), ghost.hand);
	const hit = await page.evaluate((p) => window.__game.pickAt(p.x, p.y), hp);
	A(laid && hit === ghost.hand, `[${label}] a gone card's leftover mesh over a hand card: a click there finds the hand card, not the gone one`, JSON.stringify({ laid, hit, hand: ghost.hand, gone: ghost.gone }));
	A(errors.filter((e) => !/Failed to load resource/i.test(e)).length === 0, `[${label}] no uncaught client errors`, errors.slice(0, 2).join(' | '));
	await page.close();
}
try {
	await scenario('desktop-mouse', { width: 1440, height: 900, deviceScaleFactor: 1 }, false);
	await scenario('phone-touch', { width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true }, true);
} catch (e) { A(false, 'harness crashed: ' + e.message); console.error(e); }
finally { await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
