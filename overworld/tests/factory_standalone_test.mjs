// factory_standalone_test.mjs — the standalone BATTLE FACTORY (/overworld/?factory=1) is battles and nothing else
// (owner, 2026-12-25: "it needs to drop you right into the battles"). From boot to the end of a run it never draws the
// overworld, never talks in the overworld's dialog box and never opens an overworld menu; between battles and at the end
// it has its own screen, worked by keyboard, touch and controller; and it leaves the player's overworld save alone.
//   node overworld/tests/factory_standalone_test.mjs
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg' };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { res.writeHead(200, { 'content-type': 'application/json' }); res.end('{}'); return; }
	fs.readFile(path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(u) || '.html'] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(0, r));
const URL_ = `http://localhost:${server.address().port}/overworld/index.html?factory=1`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

// an overworld save already in this browser: nothing here may change it
const MON = { speciesId: 'metagross', name: 'METAGROSS', level: 60, gender: 'M', ability: 'Clear Body', types: ['Steel', 'Psychic'], ivs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, stats: { hp: 210, atk: 200, def: 180, spa: 150, spd: 150, spe: 130 }, maxHP: 210, curHP: 77, exp: 300000, moves: [{ id: 'meteormash', name: 'Meteor Mash', pp: 3, maxPp: 10 }], num: 376, sprite: 's376.png' };
const SAVE = { magepunk_party_v1: JSON.stringify([MON]), magepunk_pos_v1: JSON.stringify({ map: 'LittlerootTown', x: 8, y: 9, facing: 'down' }), magepunk_playtime: '1234', magepunk_region: 'HOENN' };

/** What the page did, noted from the moment the game exists: world layers drawn, dialogs opened, overworld menus opened. */
const spy = save => {
	try { localStorage.setItem('magepunk_mp_token_v1', 'guest-nouser-token'); if (save && !sessionStorage.seeded) { sessionStorage.seeded = '1'; for (const k in save) localStorage.setItem(k, save[k]); } } catch { }
	const seen = window.__seen = { world: 0, dialogs: [], menus: new Set() };
	let ow;
	Object.defineProperty(window, '__ow', { configurable: true, get: () => ow, set(v) {
		ow = v;
		const draw = v.world.drawLayer, open = v.dialog.open;
		v.world.drawLayer = function (...a) { seen.world++; return draw.apply(this, a); };
		v.dialog.open = function (...a) { seen.dialogs.push(String(a[0]).slice(0, 60)); return open.apply(this, a); };
		setInterval(() => { for (const k of ['startMenu', 'partyMenu', 'bagMenu', 'cardsMenu']) if (v[k]?.open) seen.menus.add(k); }, 15);
	} });
};
const look = p => p.evaluate(() => {
	const f = window.__ow.factoryScreen || {}, shown = id => { const e = document.getElementById(id); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0; };
	return { world: window.__seen.world, dialogs: window.__seen.dialogs, menus: [...window.__seen.menus], battle: !!window.__ow.battle.blocking,
		open: !!f.open, mode: f.mode, idx: f.idx, streak: f.streak, lost: f.lost, symbol: f.symbol, shop: !!window.__ow.bpShopMenu?.open, run: !!window.__ow.frontier.active,
		buttons: [...document.querySelectorAll('.tbtn, #objective')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0).map(e => e.id || e.className), title: document.title };
});
const inBattle = p => p.waitForFunction(() => window.__ow?.battle?.active && window.__ow.battle.active.phase !== 'flash', { timeout: 60000 }).then(() => true, () => false);
const settled = p => p.waitForFunction(() => window.__ow.factoryScreen?.open && !window.__ow.battle.blocking, { timeout: 8000 }).then(() => sleep(120)).then(() => true, () => false);
async function finish(p, result) { if (!await inBattle(p)) return false; await sleep(200); await p.evaluate(r => window.__ow.battle.finish(r), result); return settled(p); }
/** The middle of one of the screen's buttons, in page pixels. */
const at = (p, id) => p.evaluate(id => {
	const m = (window.__ow.menuUi || []).find(b => b.id === id), c = document.getElementById('screen'), r = c.getBoundingClientRect();
	return m ? { x: r.left + (m.x + m.w / 2) * r.width / c.width, y: r.top + (m.y + m.h / 2) * r.height / c.height, w: m.w * r.width / c.width, h: m.h * r.height / c.height, on: m.x >= 0 && m.y >= 0 && m.x + m.w <= c.width + 1 && m.y + m.h <= c.height + 1 } : null;
}, id);

const errors = [];
let browser;
async function open(viewport, save) {
	const ctx = await browser.createBrowserContext(), p = await ctx.newPage();
	await p.setViewport(viewport);
	p.on('pageerror', e => errors.push('pageerr: ' + e.message));
	p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/i.test(m.text())) errors.push('console: ' + m.text().slice(0, 160)); });
	await p.evaluateOnNewDocument(spy, save);
	await p.goto(URL_, { waitUntil: 'domcontentloaded' });
	return { ctx, p };
}
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox'], protocolTimeout: 300000 });

	// ---------- keyboard, with an overworld save in the browser ----------
	{
		const { ctx, p } = await open({ width: 1280, height: 860 }, SAVE);
		A(await inBattle(p), 'boot goes to a battle with no key pressed');
		let s = await look(p);
		A(s.world === 0, 'nothing of the overworld was drawn on the way to the first battle', `world layers drawn: ${s.world}`);
		A(s.dialogs.length === 0, 'and no overworld dialog spoke', JSON.stringify(s.dialogs));
		A(/^Battle Factory/.test(s.title), 'the page is called Battle Factory', s.title);

		await finish(p, 'victory'); s = await look(p);
		A(s.open && s.mode === 'between' && s.streak === 1 && !s.battle, 'a win shows the between-battles screen', JSON.stringify(s));
		for (const k of ['m', 'p', 'b', 'c']) { await p.keyboard.press(k); await sleep(50); }
		s = await look(p);
		A(s.menus.length === 0 && s.open, 'the overworld’s menu keys open nothing', JSON.stringify(s.menus));
		await p.keyboard.press('x'); await sleep(80); s = await look(p);
		A(s.open && s.run && s.idx === 2, 'one press of back only moves to REST: a stray X never ends a streak', JSON.stringify(s));
		await p.keyboard.press('ArrowLeft'); await sleep(50);

		// SWAP: after a win, one of your rentals for one of the team you just beat (owner, 2026-12-25)
		const teams = () => p.evaluate(() => { const o = window.__ow, m = x => ({ id: x.speciesId, lv: x.level, hp: x.curHP, max: x.maxHP, ab: x.ability, nat: x.nature, mv: x.moves.map(v => v.id + v.pp).join() }); return { mine: o.frontier.runParty.map(m), foes: o.factoryScreen.foes.map(m), mode: o.factoryScreen.mode, step: o.factoryScreen.step, idx: o.factoryScreen.idx, card: o.factoryScreen.card }; });
		const before = await teams();
		A(before.foes.length === 3 && before.foes.every(m => m.lv === 50 && m.hp === m.max), 'the beaten team is on offer whole and healed, though its battle is over', JSON.stringify(before.foes));
		await p.keyboard.press('z'); await sleep(80); let t = await teams();
		A(t.mode === 'swap' && t.step === 0, 'SWAP opens the swap', JSON.stringify([t.mode, t.step]));
		if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'factory_swap_give.png') });
		await p.keyboard.press('ArrowRight'); await p.keyboard.press('z'); await sleep(80); t = await teams();
		A(t.step === 1, 'the second rental is the one to give', JSON.stringify([t.mode, t.step]));
		await p.keyboard.press('x'); await sleep(80); t = await teams();
		A(t.step === 0 && t.idx === 1, 'back returns to it', JSON.stringify([t.step, t.idx]));
		await p.keyboard.press('z'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await sleep(80);
		if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'factory_swap_take.png') });
		await p.keyboard.press('z'); await sleep(80); t = await teams();
		A(JSON.stringify(t.mine) === JSON.stringify([before.mine[0], before.foes[2], before.mine[2]]), 'the third of theirs takes its place, exactly as it was shown', JSON.stringify({ mine: t.mine, before }));
		A(t.mode === 'between', 'and the between-battles screen is back', t.mode);
		if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, 'factory_swapped.png') });
		await p.keyboard.press('x'); await sleep(80); s = await look(p);
		A(s.idx === 1, 'one swap a win: SWAP is gone, REST is the second button', JSON.stringify(s));
		await p.keyboard.press('ArrowLeft'); await sleep(50);
		await p.keyboard.press('z'); await inBattle(p);
		A(await p.evaluate(id => window.__ow.battle.active.party[1].speciesId === id, before.foes[2].id), 'the next battle is fought with it');
		await finish(p, 'victory');
		await p.keyboard.press('ArrowRight'); await p.keyboard.press('z'); await sleep(80);
		const kept0 = JSON.stringify((await teams()).mine);
		await p.keyboard.press('x'); await sleep(50); await p.keyboard.press('x'); await sleep(80); t = await teams();
		A(t.mode === 'between' && JSON.stringify(t.mine) === kept0, 'leaving the swap changes nothing', JSON.stringify([t.mode]));

		await p.evaluate(() => { window.__ow.frontier.streak = 5; });
		await p.keyboard.press('z'); await finish(p, 'victory'); s = await look(p);
		A(s.streak === 6 && s.mode === 'between', 'NEXT BATTLE goes on to the next one', JSON.stringify(s));
		await p.keyboard.press('Enter'); await finish(p, 'victory'); s = await look(p);
		A(s.symbol === 'silver' && s.streak === 7, 'battle 7 is the Factory Head, whose symbol the screen shows', JSON.stringify(s));
		t = await teams(); A(t.foes.every(m => m.lv === 50), 'the Factory Head’s level 58 team is offered at the rentals’ level 50', JSON.stringify(t.foes.map(m => m.lv)));
		await p.keyboard.press('z'); await finish(p, 'defeat'); s = await look(p);
		A(s.open && s.mode === 'end' && s.lost && s.streak === 7 && !s.run, 'a loss shows the end screen', JSON.stringify(s));

		await p.keyboard.press('ArrowRight'); await p.keyboard.press('z'); await sleep(150); s = await look(p);
		A(s.shop, 'the BP shop opens from the end screen', JSON.stringify(s));
		await p.keyboard.press('x'); await sleep(150); s = await look(p);
		A(!s.shop && s.open && s.mode === 'end', 'and closing it comes back', JSON.stringify(s));
		await p.keyboard.press('ArrowLeft'); await p.keyboard.press('z');
		A(await inBattle(p), 'PLAY AGAIN goes straight into a new run’s first battle');
		await finish(p, 'victory'); await p.keyboard.press('x'); await sleep(50); await p.keyboard.press('x'); await sleep(200); s = await look(p);
		A(s.open && s.mode === 'end' && !s.lost && s.streak === 1, 'REST ends the run on the end screen', JSON.stringify(s));

		s = await look(p);
		A(s.world === 0, 'the overworld was never drawn in the whole session', `world layers drawn: ${s.world}`);
		A(s.dialogs.length === 0, 'and its dialog box never opened', JSON.stringify(s.dialogs));
		const kept = await p.evaluate(keys => Object.fromEntries(keys.map(k => [k, localStorage.getItem(k)])), Object.keys(SAVE));
		for (const k of Object.keys(SAVE)) A(kept[k] === SAVE[k], `the overworld save is untouched: ${k}`, String(kept[k]).slice(0, 200));
		await p.keyboard.press('x'); await p.keyboard.press('x');
		A(await p.waitForFunction(() => !/overworld/.test(location.pathname), { timeout: 15000 }).then(() => true, () => false), 'LEAVE goes to the home page');
		await ctx.close();
	}

	// ---------- touch, on a phone held either way ----------
	for (const [name, w, h] of [['portrait', 390, 844], ['landscape', 844, 390]]) {
		const { ctx, p } = await open({ width: w, height: h, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }, null);
		const tap = async id => { const q = await at(p, id); if (q) await p.touchscreen.tap(q.x, q.y); await sleep(200); return q; };
		await finish(p, 'victory'); let s = await look(p);
		A(s.open && s.world === 0, `${name} phone: straight to battle, then the between-battles screen`, JSON.stringify(s));
		A(s.buttons.length === 0, `${name} phone: no overworld buttons on the page`, JSON.stringify(s.buttons));
		const next = await at(p, 'fact:0'), rest = await at(p, 'fact:2');
		A(next && rest && next.on && rest.on && Math.min(next.h, rest.h) >= 32, `${name} phone: both buttons are on the screen and big enough to tap`, JSON.stringify({ next, rest }));
		// the swap by touch: a tap on a card reads it out, the wide button gives or takes it
		await tap('fact:1');
		const team = () => p.evaluate(() => ({ mine: window.__ow.frontier.runParty.map(m => m.speciesId), foes: window.__ow.factoryScreen.foes.map(m => m.speciesId), step: window.__ow.factoryScreen.step, card: window.__ow.factoryScreen.card, mode: window.__ow.factoryScreen.mode }));
		const t0 = await team(); await tap('fact:2'); let t1 = await team();
		A(t1.mode === 'swap' && t1.step === 0 && t1.card === 2, `${name} phone: a tap on a rental only reads it out`, JSON.stringify(t1));
		const boxes = []; for (const id of ['fact:0', 'fact:1', 'fact:2', 'fact:3', 'fact:pick']) boxes.push(await at(p, id));
		A(boxes.every(b => b && b.on && Math.min(b.w, b.h) >= 32), `${name} phone: everything in the swap is on the screen and big enough to tap`, JSON.stringify(boxes));
		await tap('fact:pick'); await tap('fact:1');
		if (process.env.SHOTS) await p.screenshot({ path: path.join(process.env.SHOTS, `factory_swap_${name}.png`) });
		await tap('fact:pick'); t1 = await team();
		A(t1.mode === 'between' && t1.mine.join() === [t0.mine[0], t0.mine[1], t0.foes[1]].join(), `${name} phone: the swap by touch`, JSON.stringify([t0, t1]));
		await tap('fact:0'); await finish(p, 'defeat'); s = await look(p);
		A(s.mode === 'end' && s.lost, `${name} phone: NEXT BATTLE by touch`, JSON.stringify(s));
		await tap('fact:1'); s = await look(p); A(s.shop, `${name} phone: the shop by touch`, JSON.stringify(s));
		await p.keyboard.press('x'); await sleep(150);
		await tap('fact:0'); A(await inBattle(p), `${name} phone: PLAY AGAIN by touch`);
		await ctx.close();
	}

	// ---------- controller ----------
	{
		const { ctx, p } = await open({ width: 1280, height: 860 }, null);
		await p.evaluate(() => {
			const buttons = Array.from({ length: 17 }, () => ({ pressed: false, touched: false, value: 0 }));
			const pad = { id: 'Xbox test pad', index: 0, connected: true, mapping: 'standard', axes: [0, 0, 0, 0], buttons, timestamp: 1 };
			navigator.getGamepads = () => [pad, null, null, null];
			window.__press = async i => { buttons[i].pressed = true; buttons[i].value = 1; pad.timestamp++; await new Promise(r => setTimeout(r, 120)); buttons[i].pressed = false; buttons[i].value = 0; pad.timestamp++; await new Promise(r => setTimeout(r, 160)); };
			window.dispatchEvent(Object.assign(new Event('gamepadconnected'), { gamepad: pad }));
		});
		await finish(p, 'victory');
		await p.evaluate(() => window.__press(9)); let s = await look(p);   // Start: the overworld's menu
		A(s.menus.length === 0, 'pad: Start opens no overworld menu', JSON.stringify(s.menus));
		if (s.open) await p.evaluate(() => window.__press(1));   // (the default layout: the right button confirms)
		A(await inBattle(p), 'pad: A takes NEXT BATTLE', JSON.stringify(await look(p)));
		await finish(p, 'victory'); await p.evaluate(() => window.__press(15)); s = await look(p);
		A(s.open && s.idx === 1, 'pad: the d-pad moves between the buttons', JSON.stringify(s));
		const ids = await p.evaluate(() => [window.__ow.frontier.runParty, window.__ow.factoryScreen.foes].map(l => l.map(m => m.speciesId)));
		await p.evaluate(async () => { for (const b of [1, 1, 15, 1]) await window.__press(b); });   // SWAP, give the first, right, take the second
		A((await p.evaluate(() => window.__ow.frontier.runParty.map(m => m.speciesId))).join() === [ids[1][1], ids[0][1], ids[0][2]].join(), 'pad: a whole swap', JSON.stringify([ids, await p.evaluate(() => { const f = window.__ow.factoryScreen; return [f.mode, f.step, f.idx, f.card, f.give, f.swapped, window.__ow.frontier.runParty.map(m => m.speciesId)]; })]));
		await p.evaluate(() => window.__press(15)); s = await look(p);
		await p.evaluate(() => window.__press(1)); s = await look(p);
		A(s.mode === 'end' && s.world === 0, 'pad: A on REST ends the run, still with no overworld', JSON.stringify(s));
		await ctx.close();
	}
	A(errors.length === 0, 'no uncaught client errors', errors.slice(0, 4).join(' | '));
} catch (e) {
	A(false, 'harness crashed: ' + e.message); console.error(e);
} finally {
	if (browser) await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
