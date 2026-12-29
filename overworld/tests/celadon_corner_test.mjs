// celadon_corner_test.mjs — CELADON's Game Corner and Prize Room, played (hoenn_lost.js, tools/import_hoenn_lost.py).
//
// 2026-12-28: the same loss as MAUVILLE's (hoenn_corner_test.mjs). Nineteen slot machines did nothing after YES; three
// gamblers "gave" coins that never came; the coin clerk's own script took the money and gave no coins. In the Prize Room
// the clerk nobody's menu covered gave prizes for free, and all three listed FireRed's and LeafGreen's prizes in one menu
// (the rows and the prizes no longer matching). ROCKET HIDEOUT B1F had lost its barrier to a missing comma in the source.
//   1. data: FireRed's prizes and prices only
//   2. the real rooms, with the keys: every machine, the gifts, the three prize clerks (enough coins, too few), the barrier
//   OLD=1 serves the changed files as they are on origin/main: it must then fail
//   node overworld/tests/celadon_corner_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9986, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = !!process.env.OLD;
const CHANGED = new Set(['main.js', 'ow_transitions.js', 'services.js', 'ow_fieldmoves.js', 'ow_input.js', 'events.js', 'gym_puzzles.js', 'hoenn_lost_data.json'].map(f => 'overworld/' + f));
const atMain = f => { try { return execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const read = f => JSON.parse(OLD && CHANGED.has(f) ? atMain(f) || '{"patches":{}}' : fs.readFileSync(path.join(ROOT, f), 'utf8'));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

// ===== 1. data =====
{
	const room = read('overworld/hoenn_lost_data.json').patches.CeladonCity_GameCorner_PrizeRoom || {}, P = 'CeladonCity_GameCorner_PrizeRoom_EventScript_';
	const menu = l => (room[P + l] || []).find(o => o.op === 'multichoice')?.options;
	A(JSON.stringify(menu('ChoosePrizeMon')) === JSON.stringify(['ABRA 180 COINS', 'CLEFAIRY 500 COINS', 'DRATINI 2,800 COINS', 'SCYTHER 5,500 COINS', 'PORYGON 9,999 COINS', 'NO THANKS']), "the POKéMON clerk lists FireRed's five", menu('ChoosePrizeMon'));
	// each row leads to a label that sets that prize and that price, once
	const off = [];
	for (const list of ['ChoosePrizeMon', 'ChoosePrizeTM', 'ChoosePrizeItem']) for (const [n, row] of (menu(list) || ['?']).entries()) {
		if (row === 'NO THANKS') continue;
		const to = (room[P + list] || []).find(o => o.op === 'branch' && o.cond.value === n)?.label, live = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/scripts/CeladonCity_GameCorner_PrizeRoom.json'), 'utf8'));
		const sets = (room[to] || live[to] || []).filter(o => o.op === 'setvar').map(o => o.value), cost = +(/([\d,]+) COINS/.exec(row)?.[1] || '0').replace(',', '');
		if (sets.length !== 2 || sets[1] !== cost) off.push([list, row, to, sets]);
	}
	A(!off.length, 'every row leads to its own prize at its own price', off);
}

// ===== 2. in the game =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (OLD && CHANGED.has(u.slice(1))) { const was = atMain(u.slice(1)); res.writeHead(was ? 200 : 404, { 'content-type': MIME[path.extname(u)] }); res.end(was || 'nf'); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const open = async (map, party, { flags = {}, vars = {}, bag = {}, money = 0, coins = 0 } = {}) => {
		const page = await (await browser.createBrowserContext()).newPage(); page.errors = [];
		await page.setViewport({ width: 960, height: 640 });
		page.on('pageerror', e => page.errors.push(e.message));
		await page.evaluateOnNewDocument((st, party, flags, vars) => {
			if (localStorage.getItem('magepunk_mp_token_v1')) return;
			localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'kanto'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, ...flags }, vars: vars }));
		}, STATE, party, flags, vars);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
		if (!await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world && window.__ow.world.current && window.__ow.battle && window.__ow.battle.data)), 60000)) return null;
		await sleep(1800);
		await page.evaluate(async (bag, money, coins) => {
			const B = await import('/overworld/bag.js'); for (const [k, n] of Object.entries(bag)) B.addItem(k, n);
			B.setPurse({ money, coins });
		}, bag, money, coins);
		if (bag.coincase) { await page.evaluate(m => window.__ow.moveToMap(m), map); await sleep(800); }   // (a map learns what you carry as it loads)
		// (a town may greet you with a scene of its own: let it end)
		for (let i = 0, idle = 0; i < 90 && idle < 4; i++) { if ((await look(page)).by) { idle = 0; await page.keyboard.press('KeyZ'); } else idle++; await sleep(200); }
		return page;
	};
	const look = page => page.evaluate(async () => {
		const ow = window.__ow, g = ow.gateReport(), c = (await import('/overworld/choice.js')).choiceMenu, B = await import('/overworld/bag.js'), M = await import('/overworld/ow_minigames.js'), a = ow.battle.active;
		return { by: g.battleActive ? 'battle' : g.blockedBy, menu: c.open ? { options: c.options, prompt: c.prompt } : null, slots: M.slotsMenu.open, says: ow.dialog.blocking ? (ow.dialog.pages || []).flat().join(' ') : '', map: ow.world.current.map.id, at: [ow.player.tx, ow.player.ty], purse: B.getPurse(), bag: B.getBag(), party: ow.party.map(m => m.speciesId),
			battle: a ? { name: a.info?.displayName, double: a.double, foes: a.foes.map(m => [m.speciesId, m.level]) } : null };
	});
	const story = page => page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_story') || '{}'));
	/** `start` something, answer its menus with `pick`, win its battles; what was seen on the way. */
	const play = async (page, start, { pick = [], steps = 90, shot = null } = {}) => {
		const seen = { menus: [], battles: [], slots: 0, says: [] }; let idle = 0;
		await start();
		for (let i = 0; i < steps; i++) {
			const v = await look(page);
			if (!v.by) { if (++idle > 5) break; await sleep(150); continue; } idle = 0;
			if (v.menu) {
				seen.menus.push(v.menu); if (shot && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await sleep(300); await page.screenshot({ path: path.join(SHOTS, shot + seen.menus.length + '.png') }); }
				const p = pick.shift() ?? 'x'; if (p !== 'x') for (let k = 0; k < p; k++) { await page.keyboard.press('ArrowDown'); await sleep(90); }
				await page.keyboard.press(p === 'x' ? 'KeyX' : 'KeyZ'); await sleep(250); continue;
			}
			if (v.slots) { seen.slots++; if (shot && SHOTS && seen.slots === 1) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, shot + '.png') }); } await page.keyboard.press('KeyX'); await sleep(250); continue; }
			if (v.by === 'battle') { if (v.battle) seen.battles.push(v.battle); await sleep(900); if (shot && SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await sleep(2500); await page.screenshot({ path: path.join(SHOTS, shot + '.png') }); } await page.evaluate(() => window.__ow.battle.finish('victory')); await sleep(900); continue; }
			if (v.says && seen.says.at(-1) !== v.says) seen.says.push(v.says);
			await page.keyboard.press(/nickname to this/.test(seen.says.slice(-2).join()) && /X = No/.test(v.says) ? 'KeyX' : 'KeyZ'); await sleep(200);   // (no nickname: YES opens the box to type one in)
		}
		return { ...seen, end: await look(page) };
	};
	const done = async (page, what) => { A(page.errors.length === 0, `no page error ${what}`, page.errors.slice(0, 3)); await page.close(); };

	const FLOOR = 'CeladonCity_GameCorner', ROOM = 'CeladonCity_GameCorner_PrizeRoom';
	const purse = (page, money, coins) => page.evaluate(async (money, coins) => { (await import('/overworld/bag.js')).setPurse({ money, coins }); }, money, coins);
	/** Stand on a tile, face something, press Z. */
	const at = (page, x, y, facing) => async () => {
		await page.evaluate((x, y, f) => { const P = window.__ow.player; P.tx = x; P.ty = y; P.x = P.px = x * 16; P.y = P.py = y * 16; P.facing = f; P.moving = false; }, x, y, facing);
		await sleep(150); await page.keyboard.press('KeyZ'); await sleep(350);
	};


	// --- the floor's machines ---
	const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/maps/CeladonCity_GameCorner_map.json'), 'utf8'));
	const all = map.bg_events.filter(e => /SlotMachine/.test(e.script)).map(e => ({ x: +e.x, y: +e.y, east: /EAST/.test(e.player_facing_dir), out: /Unusable/.test(e.script) }));
	{
		const page = await open(FLOOR, [mon('rattata')], { coins: 30, bag: { coincase: 1 } });
		const wrong = [];
		for (const [i, m] of all.entries()) {
			const r = await play(page, at(page, m.x + (m.east ? -1 : 1), m.y, m.east ? 'right' : 'left'), { steps: 30, shot: i ? null : 'machine' });
			if (!!r.slots === m.out || r.end.by || m.out && !r.says.length) wrong.push([m.x, m.y, m.out, r.slots, r.end.by, r.says[0]]);
		}
		A(all.filter(m => !m.out).length === 19 && !wrong.length, 'each of the 19 machines that work opens the reels; the 3 that do not say why', wrong);
		await at(page, 1, 7, 'left')();
		for (let i = 0; i < 12 && !(await look(page)).slots; i++) { await page.keyboard.press('KeyZ'); await sleep(250); }
		await page.keyboard.press('KeyZ'); await sleep(200);
		const paid = (await look(page)).purse.coins;
		for (let i = 0; i < 3; i++) { await page.keyboard.press('KeyZ'); await sleep(200); }
		await page.keyboard.press('KeyX'); await sleep(400);
		A(paid === 29 && !(await look(page)).by, 'a spin costs its bet', [paid, (await look(page)).by]);
		await done(page, 'on the floor');
	}
	{
		const page = await open(FLOOR, [mon('rattata')]);
		let r = await play(page, at(page, 1, 7, 'left'), { steps: 30 });
		A(!r.slots && /COIN CASE/i.test(r.says.join(' ')) && !r.end.by, 'without a COIN CASE a machine says so', r.says);
		r = await play(page, at(page, 5, 7, 'left'), { steps: 30 });
		A((await look(page)).purse.coins === 0 && !(await story(page)).flags.FLAG_GOT_10_COINS_FROM_GAMBLER, '...and nobody hands you coins', r.says);
		await at(page, 6, 4, 'up')(); for (let i = 0; i < 12 && !await page.evaluate(() => window.__ow.gcMenu.open); i++) { await page.keyboard.press('KeyZ'); await sleep(250); }
		await page.keyboard.press('KeyX'); await sleep(300);
		r = await play(page, at(page, 1, 7, 'left'), { steps: 30 });
		A(r.slots, 'the counter gives you a case, and the machines know it at once', r.says);
		await done(page, 'without a case');
	}
	// --- the three who share their coins, once each ---
	{
		const page = await open(FLOOR, [mon('rattata')], { bag: { coincase: 1 } });
		const got = [];
		for (const [x, y, f] of [[4, 8, 'up'], [14, 7, 'left'], [16, 9, 'down']]) for (let twice = 0; twice < 2; twice++) { await play(page, at(page, x, y, f), { steps: 40 }); got.push((await look(page)).purse.coins); }
		A(JSON.stringify(got) === '[10,10,30,30,50,50]', 'the three gamblers give 10, 20 and 20 coins, once each', got);
		// --- the counter: the coin clerk is the port's desk, the one beside them speaks for themself ---
		await at(page, 6, 4, 'up')(); await sleep(400);
		A(await page.evaluate(() => window.__ow.gcMenu.open), "the coin clerk opens the port's desk");
		await page.keyboard.press('KeyX'); await sleep(300);
		const r = await play(page, at(page, 4, 4, 'up'), { steps: 30 });
		A(r.says.length && !(await page.evaluate(() => window.__ow.gcMenu.open)), 'the clerk beside them has their own words', r.says);
		await purse(page, 1500, 0);
		const buy = () => play(page, () => page.evaluate(() => { window.__ow.runScriptLabel('CeladonCity_GameCorner_EventScript_Buy50Coins', null); }));
		await buy(); let v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, "fifty coins cost ¥1000 in the coin clerk's script", v.purse);
		await buy(); v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, '...and ¥500 buys none', v.purse);
		await done(page, 'with the gifts');
	}
	// --- the Prize Room's three clerks, over their counter ---
	{
		const page = await open(ROOM, [mon('rattata')], { coins: 700, bag: { coincase: 1 } });
		const buy = async (x, row, coins, shot) => { if (coins != null) await purse(page, 0, coins); const r = await play(page, at(page, x, 4, 'up'), { pick: [row, 1], shot }); return { r, v: await look(page) }; };
		let { r, v } = await buy(2, 0, 700, 'items');
		A(r.menus[0]?.options[0] === 'SMOKE BALL 800 COINS' && v.purse.coins === 700 && !v.bag.smokeball && !v.by, 'a SMOKE BALL is not free: 700 coins do not buy one', [v.purse, r.menus[0] || r.says]);
		({ r, v } = await buy(2, 0, 1000));
		A(v.purse.coins === 200 && v.bag.smokeball === 1 && !v.by, 'with 1000 it costs 800', [v.purse, r.says, Object.keys(v.bag)]);
		for (const [row, id, cost] of [[0, 'tm13', 4000], [1, 'tm23', 3500], [2, 'tm24', 4000], [3, 'tm30', 4500], [4, 'tm35', 4000]]) {
			({ r, v } = await buy(6, row, 5000, row ? null : 'tms'));
			A(v.purse.coins === 5000 - cost && v.bag[id] === 1 && !v.by, `the TM clerk sells ${id} for ${cost}`, [v.purse, r.menus[0] || r.says, Object.keys(v.bag)]);
		}
		({ r, v } = await buy(4, 0, 179, 'mons'));
		A(v.purse.coins === 179 && v.party.length === 1 && !v.by, 'ABRA is not sold for 179 coins', [v.purse, v.party, r.says]);
		({ r, v } = await buy(4, 0, 200));
		A(v.purse.coins === 20 && v.party[1] === 'abra' && !v.by, '...but for 180', [v.purse, v.party, r.says]);
		({ r, v } = await buy(4, 3, 6000));
		A(v.purse.coins === 500 && v.party[2] === 'scyther' && !v.by, 'the fourth row is SCYTHER, 5500', [v.purse, v.party, r.menus[0], r.says]);
		await done(page, 'in the Prize Room');
	}
	// --- ROCKET HIDEOUT B1F: shut until the grunt by the lift is beaten ---
	{
		const page = await open('RocketHideout_B1F', [mon('rattata')]);
		const walk = async () => { await page.evaluate(() => { const P = window.__ow.player; P.tx = 20; P.ty = 22; P.x = P.px = 320; P.y = P.py = 352; P.facing = 'up'; P.moving = false; }); await page.keyboard.down('ArrowUp'); await sleep(1600); await page.keyboard.up('ArrowUp'); await sleep(300); return page.evaluate(() => window.__ow.player.ty); };
		const before = await walk();
		if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, 'barrier.png') }); }
		await play(page, () => page.evaluate(() => { window.__ow.runScriptLabel('RocketHideout_B1F_EventScript_DefeatedGrunt5', null); }));
		const after = await walk();
		A(before >= 21 && after < 19, 'the barrier stands until its grunt is beaten, and then opens', [before, after]);
		await page.evaluate(() => window.__ow.moveToMap('RocketHideout_B1F')); await sleep(800);
		const again = await walk();
		await page.evaluate(() => { const T = window.__ow.trainers; T.markDefeated(T.list.find(t => /Grunt5$/.test(t.ev?.script))); });   // a win: the record, then their script
		await play(page, () => page.evaluate(() => { window.__ow.runScriptLabel('RocketHideout_B1F_EventScript_DefeatedGrunt5', null); }));
		await page.evaluate(() => window.__ow.moveToMap('RocketHideout_B1F')); await sleep(800);
		A(again >= 21 && await walk() < 19, 'come back with the grunt unbeaten and it is shut again; beaten, it stays open', again);
		await done(page, 'in the hideout');
	}
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
