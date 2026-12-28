// roulette_test.mjs — the ROULETTE tables of MAUVILLE's Game Corner (`special PlayRoulette`).
//
// 2026-12-28: both tables said "..." when read: their scripts were never exported, and the minigame was not built. It is
// pokeemerald src/roulette.c, frame for frame (minigames/roulette/roulette_engine.js, ow_roulette.js).
//   1. the rules: the wheel's twelve slots, what each bet pays as the board fills, the coins taken and paid
//   2. the ball: over 1,560 throws it always rests on an empty slot, one with none beside it is freed by a SHROOMISH or a
//      TAILLOW to the slot they chose, and the board is wiped after six
//   3. the real tables, with the keys and by touch: no COIN CASE, too few coins, a bet at each table, leaving
//   node overworld/tests/roulette_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9243, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

const { RouletteEngine, SLOTS, TEXT, slotOf, squaresOf } = await import(pathToFileURL(path.join(ROOT, 'overworld/minigames/roulette/roulette_engine.js')).href);
const dice = seed => { let s = seed * 7919 + 1; return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) >> 8 & 0xffff; };
const purse = v => ({ v, get() { return this.v; }, set(n) { this.v = n; } });
const until = (e, done, press, max = 20000) => { let n = 0; while (!done() && n++ < max) { if (press) press(); e.step(); } return n < max; };
// from the first question to the first bet
const seat = o => { const e = new RouletteEngine(o); until(e, () => e.st === 'bet' || e.done, () => { if (e.ui) e.press('A'); }); return e; };

// ===== 1. the rules =====
{
	A(new Set(SLOTS).size === 12 && SLOTS.slice(0, 4).join() === '6,12,18,9', 'the wheel has each of the twelve squares once: orange WYNAUT, green AZURILL, purple SKITTY, orange MAKUHITA...', SLOTS);
	A([squaresOf(2), squaresOf(10), squaresOf(13)].map(s => s.join()).join(' ') === '7,12,17 11,12,13,14 13', 'a column is three squares, a row four');
	const e = seat({ bank: purse(50), rng: dice(1) });
	const pays = () => [1, 5, 6].map(s => e.multiplier(s)).join();
	A(pays() === '4,3,12', 'an empty board pays x4 a POKéMON, x3 a colour, x12 a square', pays());
	const hit = sq => { e.ballNum++; e.recordHit(slotOf(sq)); };
	hit(6); A(pays() === '6,4,0', '...and more as its squares fill: x6, x4, and nothing for the one taken', pays());
	hit(11); hit(7); A(pays() === '12,6,0', '...x12, x6', pays());
	hit(16); A(e.multiplier(1) === 0 && e.isHit(1), '...a full column pays nothing and cannot be bet on');
	hit(8); hit(9); A(e.multiplier(5) === 0 && e.isHit(5), '...nor a full row');
	e.pick(); A(e.sel === 12, 'the cursor starts on the first empty square: green, once orange is full', e.sel);
	e.sel = 5; e.press('A'); e.step(); A(e.st === 'bet' && e.coins === 50, 'betting on a full row is refused, and takes nothing', [e.st, e.coins]);
	e.sel = 11; for (const [k, want] of [['UP', 6], ['UP', 1], ['UP', 16], ['DOWN', 1], ['LEFT', 4], ['RIGHT', 1]]) { e.press(k); e.step(); if (e.sel !== want) { A(false, `the cursor: ${k} goes to ${want}`, e.sel); } }
	e.sel = 6; e.press('LEFT'); e.step(); e.press('UP'); e.step(); A(e.sel === 15, 'the cursor wraps, and skips the empty corner', e.sel);
}
for (const t of [0, 1]) {
	const min = [1, 3][t], bank = purse(20), e = seat({ table: t, bank, rng: dice(3) });
	e.sel = 5; e.press('A'); e.step(); e.step();   // orange, x3
	A(bank.v === 20 - min && e.mult === 3, `table ${t + 1}: a bet takes ${min} coin${t ? 's' : ''} at once`, bank.v);
	until(e, () => e.st === 'result');
	const before = bank.v, won = squaresOf(5).includes(e.square);
	until(e, () => e.st === 'askAgain' || e.st === 'again', () => { if (e.ui?.kind === 'wait') e.press('A'); });
	A(e.won === won && bank.v === before + (won ? 3 * min : 0), `table ${t + 1}: the ball lands on ${e.square}: ${won ? 'x3 is paid' : 'nothing is paid'}`, bank.v);
}
for (const t of [0, 1]) {   // a sure win: bet on the square the same dice are known to pick
	const probe = seat({ table: t, bank: purse(20), rng: dice(5) }); probe.press('A'); until(probe, () => probe.st === 'result');
	const bank = purse(20), e = seat({ table: t, bank, rng: dice(5) });
	e.sel = probe.square; e.press('A'); until(e, () => e.st === 'result'); e.step();
	A(e.text === TEXT.jackpot, `table ${t + 1}: the very square is a jackpot`, [e.text, e.square, probe.square]);
	const from = bank.v; until(e, () => e.st === 'askAgain' || e.st === 'again', () => { if (e.ui?.kind === 'wait') e.press('A'); });
	A(bank.v - from === 12 * [1, 3][t], `table ${t + 1}: and pays ${12 * [1, 3][t]} coins`, bank.v - from);
}
{
	const e = new RouletteEngine({ table: 1, bank: purse(2) }); e.press('A'); e.step(); A(e.text === TEXT.poor, 'two coins are not enough for the 3-coin table'); e.press('A'); e.step(); e.step(); A(e.done, '...and that is the end of it');
	const f = seat({ bank: purse(1), rng: dice(2) }); f.sel = 6; f.press('A'); until(f, () => f.done, () => { if (f.ui?.kind === 'wait') f.press('A'); });
	A(f.done && (f.bank.v === 0 || f.won || f.st === 'again'), 'out of coins, the table sends you away', [f.bank.v, f.text]);
}

// ===== 2. the ball =====
{
	const freed = {}; let balls = 0, full = 0, astray = 0, stuck = 0, wiped = 0, hung = null, big = 0, ownBet = [0, 0], json = 0;
	for (let game = 0; game < 120 && !hung; game++) {
		let e = new RouletteEngine({ table: game & 1, bank: purse(5000), rng: dice(game), hour: [5, 12, 20][game % 3], party: game % 4 }), plan = null, down = 0, f = 0;
		while (down < 13) {
			const st = e.balls[e.cur].st, was = e.hits.length;
			if (['wait', 'ask', 'again'].includes(e.st) || (e.st === 'bet' && e.n > 3)) e.press('A');
			e.step();
			if (was && !e.hits.length) wiped++;
			const b = e.balls[e.cur];
			if (b.st === 'stuck' && st !== 'stuck') {
				stuck++; plan = (e.stuckSlot + b.to) % 12;
				const who = `${e.useTaillow ? 'TAILLOW' : 'SHROOMISH'}, table ${e.table + 1}`; freed[who] = (freed[who] || 0) + 1;
				if (e.party === 3) ownBet[+squaresOf(e.bet).includes(SLOTS[plan])]++;
			}
			if (e.mon && !(f % 50)) {   // what a friend watching is sent
				const s = JSON.stringify(e, (k, v) => (typeof v === 'function' ? undefined : v)); big = Math.max(big, s.length); json++;
				if (/null,null|NaN/.test(s)) hung = 'a snapshot lost something';
			}
			if (b.st === 'landed' && st !== 'landed') { if (e.isHit(SLOTS[e.hitSlot])) full++; if (plan != null && e.hitSlot !== plan) astray++; plan = null; down++; balls++; }
			if (++f > 100000) { hung = [game, e.st, b, e.mon]; break; }
		}
	}
	A(!hung && balls === 1560, `${balls} balls thrown, every one came to rest`, hung);
	A(!full, '...on an empty slot each time', full);
	A(stuck > 40 && Object.keys(freed).length === 4 && !astray, `${stuck} had nowhere to go: a POKéMON came for each and put it where it meant to`, { freed, astray });
	A(wiped === 240, 'the board is wiped after every sixth ball', wiped);
	A(json > 50 && big < 11500, `the state is plain data small enough to send to a friend watching (${big} characters at most)`, big);
}

// ===== 3. the real tables =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = speciesId => ({ speciesId, name: speciesId.toUpperCase(), level: 30, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 90, atk: 60, def: 60, spa: 60, spd: 60, spe: 60 }, maxHP: 90, curHP: 90, exp: 27000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's19.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(), errors = [];
	await page.setViewport({ width: 960, height: 640 });
	page.on('pageerror', e => errors.push(e.message));
	await page.evaluateOnNewDocument((st, party) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 't'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant' }));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true }, vars: {} }));
	}, STATE, [mon('shroomish'), mon('rattata')]);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=MauvilleCity_GameCorner&x=13&y=7`, { waitUntil: 'domcontentloaded' });
	A(await waitFor(() => page.evaluate(() => !!(window.__ow?.battle?.data && window.__ow.world.current?.name === 'MauvilleCity_GameCorner')), 60000), "MAUVILLE's Game Corner loads");
	await sleep(1500);
	const W = (f, ...a) => page.evaluate(f, ...a);
	const look = () => W(() => { const o = window.__ow, r = o.roulette, g = r.engine, d = o.dialog; return { open: r.open, table: g?.table, st: g?.st, ui: g?.ui?.kind, text: g?.text, sel: g?.sel, party: g?.party, square: g?.square, coins: +localStorage.getItem('magepunk_coins_v1'), says: d.blocking ? (d.pages || []).map(p => [].concat(p).join('\n')).join('\n') : null, busy: d.blocking || o.cutscene.blocking }; });
	const key = async k => { await page.keyboard.press(k); await sleep(70); };
	const run = n => W(n => window.__ow.stepRoulette(n), n);
	const purseOf = (coins, bag) => W(async (coins, bag) => { const B = await import('/overworld/bag.js'); if (bag && !B.count('coincase')) B.addItem('coincase', 1); const c = B.getCoins(); if (c < coins) B.addCoins(coins - c); else if (c > coins) B.spendCoins(c - coins); }, coins, bag);
	const read = async (x, y, facing) => {
		await W((x, y, f) => { Object.assign(window.__ow.player, { tx: x, ty: y, x: x * 16, y: y * 16, px: x * 16, py: y * 16, facing: f }); }, x, y, facing);
		await key('z'); await waitFor(async () => (await look()).busy, 4000); await sleep(150);
		return look();
	};
	const settle = async () => { for (let i = 0; i < 40; i++) { const s = await look(); if (!s.busy && !s.open) return true; if (s.says) await key('z'); await sleep(80); } return false; };
	const shot = async n => { if (SHOTS) { await sleep(120); await page.screenshot({ path: path.join(SHOTS, `roulette_${n}.png`) }); } };

	let s = await read(13, 7, 'right');
	A(!s.open && /COIN CASE/.test(s.says || ''), 'no COIN CASE: the table says so', s);
	A(await settle(), '...and lets you go');
	await purseOf(2, true);
	await W(() => { window.__ow.roulette.manual = true; });
	s = await read(20, 7, 'left');
	A(s.open && s.table === 1 && s.ui === 'yesno', 'the right-hand table takes 3 coins a ball', s);
	await key('z'); await run(2); s = await look();
	A(s.text === TEXT.poor, '...which two coins do not cover', s);
	await key('z'); await run(4);
	A(await settle(), '...so the game ends');

	// table 1, to a win, with the keys
	await purseOf(40, true);
	s = await read(13, 7, 'right');
	A(s.open && s.table === 0 && s.text === TEXT.ask(1) && s.party === 1, 'the left-hand table takes 1; it sees the SHROOMISH you brought', s);
	await shot('ask');
	await key('z'); await run(1); await key('z'); await run(20); s = await look();
	A(s.ui === 'bet' && s.sel === 6, 'YES, then the board', s);
	await shot('board');
	await key('ArrowDown'); await run(1); await key('ArrowLeft'); await run(1); s = await look();
	A(s.sel === 10, 'the arrows move the cursor (down, left: the green row)', s);
	await shot('row');
	await key('z'); await run(2); s = await look();
	A(s.coins === 39, 'A bets: one coin', s);
	await run(120); await shot('rolling');
	const until = (test, max = 4000) => W(new Function('max', `const r = window.__ow.roulette; for (let i = 0; i < max && r.engine; i++) { const g = r.engine; if (${test}) return true; window.__ow.stepRoulette(1); } return false;`), max);
	A(await until("g.st === 'result'"), 'the ball comes to rest'); await run(4); s = await look();
	const green = s.square >= 11 && s.square <= 14;
	A(s.text === (green ? TEXT.hit : TEXT.miss), 'the table says how it went', s);
	await shot('result');
	for (let i = 0; i < 12 && (await look()).st !== 'again'; i++) { await until("g.ui || g.st === 'again'"); if ((await look()).ui === 'wait') { await key('z'); await run(1); } await until("g.ui || g.st === 'again'"); }
	s = await look();
	A(s.st === 'again' && s.coins === 39 + (green ? 3 : 0), 'the coins are right, and it asks for another ball', s);
	// the picture with each helper at work (no slot free but a few, so the ball sticks)
	for (const [who, name] of [[0, 'shroomish'], [1, 'taillow']]) {
		const seen = await W(async who => {
			const { RouletteEngine } = await import('/overworld/minigames/roulette/roulette_engine.js'), r = window.__ow.roulette, real = r.engine;
			for (let seed = 1; seed < 400; seed++) {
				let x = seed * 7919; const g = new RouletteEngine({ table: seed & 1, rng: () => (x = (x * 1103515245 + 12345) & 0x7fffffff) >> 8 & 0xffff });
				for (let i = 0; i < 12000; i++) {
					if (['wait', 'ask', 'again'].includes(g.st) || (g.st === 'bet' && g.n > 3)) g.press('A');
					g.step();
					const m = g.mon; if (m && g.useTaillow === who && (who ? m.st === 'lift' && m.n === 20 : m.st === 'exit' && m.n === 8)) { r.keep = real; r.engine = g; return true; }
				}
			}
			return false;
		}, who);
		A(seen, `a ${name.toUpperCase()} at work`); await shot(name);
		await W(() => { const r = window.__ow.roulette; r.engine = r.keep; delete r.keep; });
	}
	// touch: NO, by the buttons on the screen
	const tap = id => W(async id => { const { S } = await import('/overworld/ow_state.js'), c = document.getElementById('screen'), b = S.menuUi.find(b => b.id === id); if (!b) return null; const r = c.getBoundingClientRect(); return { x: r.left + (b.x + b.w / 2) * r.width / c.width, y: r.top + (b.y + b.h / 2) * r.height / c.height }; }, id);
	await sleep(200);
	const down = await tap('slkey:ArrowDown'), a = await tap('slkey:z');
	await page.mouse.click(down.x, down.y); await sleep(100); await page.mouse.click(a.x, a.y); await sleep(100); await run(3);
	A(!(await look()).open, 'tapping ▼ then A answers NO and leaves the table', await look());
	A(await settle(), '...back in the room');
	const at = () => W(() => [window.__ow.player.tx, window.__ow.player.ty]), was = await at();
	await page.keyboard.down('ArrowDown'); await sleep(500); await page.keyboard.up('ArrowDown'); await sleep(400);
	A((await at())[1] > was[1], '...where you can walk again', [was, await at()]);
	// in real time, on a phone
	await W(() => { window.__ow.roulette.manual = false; });
	await page.setViewport({ width: 390, height: 780 }); await sleep(500);
	s = await read(20, 7, 'left'); await key('z'); await sleep(200); await key('z'); await sleep(500);
	A((await look()).ui === 'bet', 'the 3-coin table plays in real time', await look());
	const seen = await W(async () => { const { S } = await import('/overworld/ow_state.js'), c = document.getElementById('screen'), b = S.menuUi.filter(b => /^slkey/.test(b.id)); return b.length === 6 && b.every(b => b.x >= 0 && b.x + b.w <= c.width); });
	A(seen, 'all six buttons fit a phone');
	await shot('phone');
	await key('z'); A(await waitFor(async () => (await look()).coins === s.coins - 3, 3000), '...and takes 3 coins', await look());
	const guard = await W(() => window.mpLeaveGuard());
	A(guard.state !== 'safe', 'leaving the game now asks first: the bet is on the table', guard);
	A(!errors.length, 'no page errors', errors.slice(0, 3));
} catch (e) {
	A(false, 'harness crashed: ' + (e && e.stack || e));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
