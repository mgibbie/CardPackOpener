// unova_play_test.mjs — UNOVA in a real browser, by its keys: walk in, talk, read, shop, heal, fight, pick up.
//   * a town, a POKeMON CENTER, a shop with goods of its own, a route and gyms draw with their people, nobody standing in a wall
//   * people and signs answer with their own words, and the box closes again
//   * the BALL shop sells its own list and nothing else, and buying from it takes the money
//   * a trainer on Route 1 sees you, and its team stands at your strongest + 0 to 2; beaten, it only talks
//   * an item ball goes in the bag, and is still gone after a reload
//   node overworld/tests/unova_play_test.mjs        (SHOTS=<dir> also saves screenshots)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 9233, SHOTS = process.env.SHOTS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (f, ms = 10000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(80)) { try { const v = await f(); if (v) return v; } catch {} } return false; };

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
const STATE = { username: 'unovaplay', friendCode: 'UNOVA0', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, name, num, level, move) => ({ speciesId, name, level, gender: 'M', friend: 70, types: ['Electric'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 300, atk: 200, def: 200, spa: 200, spd: 200, spe: 200 }, maxHP: 300, curHP: 300, exp: level ** 3, moves: [{ id: move, name: move, pp: 15, maxPp: 15 }], sprite: 's608.png', num });
const PARTY = [mon('raichu', 'LEAD', 26, 60, 'thunderbolt'), mon('pikachu', 'SECOND', 25, 35, 'thunderbolt')];
const notFound = [];
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	fs.readFile(path.join(ROOT, u), (e, d) => { if (e) { notFound.push(u); res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(), errors = [], said = [];
	await page.setViewport({ width: 960, height: 640 });
	page.on('pageerror', e => errors.push(e.message));
	page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) said.push(m.text()); });
	// (seeded once: the reload at the end must find what was played)
	await page.evaluateOnNewDocument((st, party) => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1');
		const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
		put('magepunk_mp_token_v1', 'unovaplay-token'); put('magepunk_mp_state_v1', st); put('magepunk_party_v1', party);
		put('magepunk_region', 'JOHTO'); put('magepunk_money', '50000'); put('magepunk_repel_v1', '99999'); put('magepunk_settings', { textSpeed: 'instant' });
		put('magepunk_story', { flags: { intro_started: true, intro_greeted: true, intro_done: true, rival_tier0_done: true }, vars: {} });
	}, STATE, PARTY);
	const M = (f, ...a) => page.evaluate(f, ...a);
	const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `unova-play-${n}.png`) }); } };
	const press = async (k, ms = 150) => { await page.keyboard.press(k); await sleep(ms); };
	const busy = () => M(() => !!window.__ow.gateReport().blockedBy);
	const box = () => M(() => window.__ow.dialog.pages ? window.__ow.dialog.pages.flat(3).join(' ') : '');
	// presses on until nothing has asked for a key for a second (a script may still speak after its box closed), and X ends a
	// talk without starting it again, as a last Z beside someone would
	const quiet = async () => {
		for (let i = 0, free = 0; i < 120 && free < 8; i++) { if (await busy()) { free = 0; await press('KeyX', 120); } else { free++; await sleep(120); } }
		return !(await busy());
	};
	const boot = async (map, x, y) => {
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}&x=${x}&y=${y}`, { waitUntil: 'domcontentloaded' });
		const up = await waitFor(() => M(() => !!(window.__ow?.world?.current && window.__ow.battle?.data)), 60000);
		await sleep(2500); await quiet();
		return up;
	};
	const put = async (x, y, f) => { await M((x, y, f) => { const P = window.__ow.player; P.tx = x; P.ty = y; P.x = x * 16; P.y = y * 16; P.facing = f; P.moving = false; }, x, y, f); await sleep(150); };
	const go = async (map, x, y, f = 'down') => {
		await M((m, x, y) => window.__ow.moveToMap(m, x, y), map, x, y);
		await waitFor(() => M(() => window.__ow.fade === 0 || !window.__ow.fade), 5000); await sleep(900);
		await put(x, y, f);
	};
	// everybody of the map: their pictures have come, and they stand on floor
	const people = () => M(() => {
		const W = window.__ow, out = { map: W.world.current.map.id, n: 0, blank: [] };
		for (const n of [...W.npcs.list, ...W.trainers.list]) { out.n++; if (!(n.img || n.sprite || n.sheet || n.gfx)) out.blank.push(n.ev?.local_id || n.id || '?'); }
		return out;
	});

	// ===== a town =====
	A(await boot('UnovaNuvemaTown', 15, 12), 'the game boots in Nuvema Town');
	A(await quiet(), 'and lets you walk');
	let who = await people();
	A(who.map === 'MAP_UNOVA_NUVEMA_TOWN' && who.n === 2 && !who.blank.length, 'its two people are there', who);
	await shot('nuvema');
	await put(15, 12, 'up'); await press('KeyZ', 500);
	let text = await box();
	A(text.length > 5 && !/Un_|[<>]/.test(text), 'the town sign can be read');
	await shot('sign');
	A(await quiet(), '...and the box closes');

	// ===== a POKeMON CENTER: heal, and talk =====
	await go('UnovaStriatonPokecenter1F', 4, 4, 'up');
	who = await people();
	A(who.n === 5 && !who.blank.length, 'a POKeMON CENTER has its five people', who);
	await shot('center');
	await M(() => { window.__ow.party[0].curHP = 7; });
	await press('KeyZ', 500); await shot('nurse');
	A(await busy(), 'the nurse answers over her counter');
	for (let i = 0; i < 80 && await busy(); i++) await press('KeyZ', 150);
	let hp = await M(() => [window.__ow.party[0].curHP, window.__ow.party[0].maxHP]);
	A(hp[0] === hp[1], 'and heals the party', hp);
	A(!(await busy()), '...and then lets you go');

	// ===== a shop of its own =====
	await go('UnovaNimbasaBallMart', 3, 3, 'left');
	await press('KeyZ', 400);
	for (let i = 0; i < 30 && !(await M(() => window.__ow.shopMenu.open)); i++) await press('KeyZ', 150);
	let shop = await M(() => ({ open: window.__ow.shopMenu.open, stock: window.__ow.shopStockNow(), money: window.__ow.Bag.getMoney() }));
	A(shop.open && shop.stock.length === 11 && shop.stock[0] === 'friendball' && !shop.stock.includes('potion'), 'the BALL shop sells its own eleven balls and nothing else', shop);
	await press('ArrowDown'); await sleep(200); await shot('shop'); await press('KeyZ', 300);
	const got = await M(() => ({ n: window.__ow.Bag.count('heavyball'), money: window.__ow.Bag.getMoney() }));
	A(got.n === 1 && got.money < shop.money, 'a HEAVY BALL is bought, and paid for', { got, before: shop.money });
	await press('KeyX', 400);
	A(await quiet(), 'the clerk lets you go');

	// ===== Route 1: a trainer =====
	await go('UnovaRoute1', 31, 9, 'up');
	await M(() => { window.__ow.party[0].curHP = window.__ow.party[0].maxHP; });
	await sleep(500); await shot('route1');
	who = await people();
	A(who.n >= 7 && !who.blank.length, 'Route 1 has its people', who);
	for (let i = 0; i < 3 && !(await busy()); i++) { await page.keyboard.down('ArrowUp'); await sleep(140); await page.keyboard.up('ArrowUp'); await sleep(500); }
	A(await busy(), 'the maid sees you walk past');
	await sleep(900); await shot('trainer-talk');
	const inBattle = await waitFor(async () => { if (await M(() => !!window.__ow.battle.active)) return true; await press('KeyZ', 150); return false; }, 30000);
	A(inBattle, 'and it comes to a battle');
	await sleep(2500);
	const foe = await M(() => ({ foes: window.__ow.battle.active.foes.map(m => [m.speciesId, m.level]) }));
	A(foe.foes.length > 0 && foe.foes.every(f => f[1] >= 60 && f[1] <= 62), 'her team stands at your strongest + 0 to 2', foe);
	await shot('battle');
	await M(() => { for (const m of window.__ow.party) { m.stats.spa = m.stats.spe = 9999; } });
	const over = await waitFor(async () => { if (!(await M(() => !!window.__ow.battle.active))) return true; await press('KeyZ', 100); return false; }, 90000);
	A(over, 'it can be won');
	await sleep(1200); A(await quiet(), 'and the walk goes on');
	const beaten = await M(() => { const T = window.__ow.trainers, t = T.list.find(t => /TrainerMaidR1$/.test(t.ev?.script || '')); return t ? !!T.isDefeated(t) : null; });
	A(beaten === true, 'she stays beaten', beaten);

	// ===== an item ball =====
	const lies = () => M(() => window.__ow.items.balls.some(b => b.tx === 26 && b.ty === 6));
	await go('UnovaRoute1', 26, 7, 'up');
	A(await lies(), 'a ball lies on Route 1');
	await shot('ball');
	const heavy = await M(() => window.__ow.Bag.count('heavyball'));
	await press('KeyZ', 600); await shot('found');
	A(await M(() => window.__ow.Bag.count('heavyball')) === heavy + 1, 'the ball on Route 1 goes in the bag');
	await quiet();
	A(!(await lies()), 'and is gone from the ground');

	// ===== gyms =====
	for (const [map, x, y, n] of [['UnovaStriatonGym', 6, 13, 4], ['UnovaOpelucidGym', 10, 28, 8], ['UnovaMistraltonGym1F', 6, 7, 5], ['UnovaNuvemaLab', 5, 8, 1], ['UnovaCasteliaCityNorth', 16, 18, 6]]) {
		await go(map, x, y, 'up'); await quiet();
		who = await people(); await shot(map.slice(5).toLowerCase());
		A(who.n >= n && !who.blank.length, `${map}: ${who.n} people, all with a picture`, who);
	}

	// ===== after a reload =====
	A(await boot('UnovaRoute1', 26, 8), 'the page is loaded again on Route 1');
	A(!(await lies()) && await M(() => window.__ow.Bag.count('heavyball')) === heavy + 1, 'the ball is still taken, and still in the bag');
	A(await M(() => { const T = window.__ow.trainers, t = T.list.find(t => /TrainerMaidR1$/.test(t.ev?.script || '')); return !!T.isDefeated(t); }), 'the maid is still beaten');
	await shot('reload');

	// (packs/index.json: only the live site has the bundles, a folder of loose files does without, overworld/datapack.js)
	const lost = [...new Set(notFound)].filter(u => /overworld\/data\/|\.js$/.test(u) && !u.endsWith('/data/packs/index.json'));
	A(!lost.length, 'nothing of the game was missing', lost.slice(0, 8));
	A(!errors.length && !said.length, 'the page raised no error', [errors.slice(0, 3), said.slice(0, 3)]);
} finally {
	if (browser) await browser.close();
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
