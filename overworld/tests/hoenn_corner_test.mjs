// hoenn_corner_test.mjs — MAUVILLE's Game Corner, played (hoenn_lost.js, hoenn_lost_data.json, tools/import_hoenn_lost.py).
//
// 2026-12-28: HOENN's importer skipped the commands for coins, slot machines and dolls. Its twelve slot machines did
// nothing, the TM and doll clerks were covered by the coin clerk's menu and would have taken no coins, the girl's doll and
// the 20 coins never came. A price written as a name (COINS_PRICE_50, MAGIKARP_PRICE) was read as 0 by gen_multichoice.mjs,
// so ROUTE 4's MAGIKARP cost nothing, and "TM32" ran into its price ("TM321,500 COINS").
//   1. data: no price of 0, no menu row whose name runs into its price, every restored command one events.js runs
//   2. the real room, with the keys: each slot machine, both prize clerks (enough coins, too few), the coin clerk, the gifts
//   OLD=1 serves the changed files as they are on origin/main: it must then fail
//   node overworld/tests/hoenn_corner_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9985, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = !!process.env.OLD;
const CHANGED = new Set(['main.js', 'ow_transitions.js', 'services.js', 'hoenn_lost_data.json', 'multichoice_data.json'].map(f => 'overworld/' + f));
const atMain = f => { try { return execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const read = f => JSON.parse(OLD && CHANGED.has(f) ? atMain(f) || '{"patches":{}}' : fs.readFileSync(path.join(ROOT, f), 'utf8'));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

// ===== 1. data =====
const lost = read('overworld/hoenn_lost_data.json').patches, menus = read('overworld/multichoice_data.json').patches, sinnoh = read('overworld/sinnoh_lost_data.json').patches;
{
	const events = fs.readFileSync(path.join(ROOT, 'overworld/events.js'), 'utf8'), ops = new Set(Object.values(lost).flatMap(m => Object.values(m).flat()).map(o => o.op));
	A(ops.size > 8 && [...ops].every(o => events.includes(`case '${o}'`)), 'every command laid back is one the game runs', [...ops].filter(o => !events.includes(`case '${o}'`)));
	const all = [menus, lost, sinnoh].flatMap(t => Object.entries(t).flatMap(([s, m]) => Object.entries(m).flatMap(([l, v]) => v.map(o => [s, l, o]))));
	const free = all.filter(([, , o]) => /^(check|remove)money$|^(give|take)coins$/.test(o.op) && !(o.amount > 0 || /^VAR_/.test(o.amount)));
	A(!free.length, 'nothing is sold for 0', free.map(f => f.slice(0, 2)));
	const run = all.filter(([, , o]) => o.op === 'multichoice' && o.options.some(t => /^TM\d\d\S|[A-Z]\d[\d,]* COINS|\S¥/.test(t)));
	A(!run.length, "no menu row's name runs into its price", run.map(([s, , o]) => [s, o.options[0]]));
	const carp = (menus.Route4_PokemonCenter_1F?.Route4_PokemonCenter_1F_EventScript_PayForMagikarp || []).find(o => o.op === 'removemoney');
	A(carp?.amount === 500, "ROUTE 4's MAGIKARP costs its ¥500", carp);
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
			localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
			localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, ...flags }, vars: vars }));
		}, STATE, party, flags, vars);
		await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
		if (!await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world && window.__ow.world.current && window.__ow.battle && window.__ow.battle.data)), 60000)) return null;
		await sleep(1800);
		await page.evaluate(async (bag, money, coins) => {
			const B = await import('/overworld/bag.js'); for (const [k, n] of Object.entries(bag)) B.addItem(k, n);
			B.setPurse({ money, coins });
		}, bag, money, coins);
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
			await page.keyboard.press('KeyZ'); await sleep(200);
		}
		return { ...seen, end: await look(page) };
	};
	const done = async (page, what) => { A(page.errors.length === 0, `no page error ${what}`, page.errors.slice(0, 3)); await page.close(); };

	const HALL = 'MauvilleCity_GameCorner';
	const purse = (page, money, coins) => page.evaluate(async (money, coins) => { (await import('/overworld/bag.js')).setPurse({ money, coins }); }, money, coins);
	/** Stand on a tile, face something, press Z. */
	const at = (page, x, y, facing) => async () => {
		await page.evaluate((x, y, f) => { const P = window.__ow.player; P.tx = x; P.ty = y; P.x = P.px = x * 16; P.y = P.py = y * 16; P.facing = f; P.moving = false; }, x, y, facing);
		await sleep(150); await page.keyboard.press('KeyZ'); await sleep(350);
	};

	// --- the floor's twelve slot machines ---
	const map = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/maps/MauvilleCity_GameCorner_map.json'), 'utf8'));
	const machines = map.bg_events.filter(e => /SlotMachine/.test(e.script)).map(e => ({ x: +e.x, y: +e.y, east: /EAST/.test(e.player_facing_dir) }));
	{
		const page = await open(HALL, [mon('rattata')], { coins: 30, bag: { coincase: 1 } });
		const shut = [];
		for (const [i, m] of machines.entries()) {
			const r = await play(page, at(page, m.x + (m.east ? -1 : 1), m.y, m.east ? 'right' : 'left'), { steps: 30, shot: i ? null : 'machine' });
			if (!r.slots || r.end.by) shut.push([m.x, m.y, r.slots, r.end.by, r.says[0]]);
		}
		A(machines.length === 12 && !shut.length, 'each of the 12 machines on the floor opens the reels, and leaving gives you back your feet', shut);
		// one spin, for real: the bet is paid
		await at(page, 1, 6, 'right')();
		await page.keyboard.press('KeyZ'); await sleep(200);
		const paid = (await look(page)).purse.coins;
		for (let i = 0; i < 3; i++) { await page.keyboard.press('KeyZ'); await sleep(200); }
		await page.keyboard.press('KeyX'); await sleep(400);
		A(paid === 29 && !(await look(page)).by, 'a spin costs its bet', [paid, (await look(page)).by]);
		await done(page, 'on the floor');
	}
	// --- without a COIN CASE ---
	{
		const page = await open(HALL, [mon('rattata')]);
		const r = await play(page, at(page, 1, 6, 'right'), { steps: 30 });
		A(!r.slots && /COIN CASE/i.test(r.says.join(' ')) && !r.end.by, 'without a COIN CASE a machine says so', r.says);
		await done(page, 'without a case');
	}
	// --- the prize clerks, over their counter ---
	{
		const page = await open(HALL, [mon('rattata')], { coins: 900, bag: { coincase: 1 } });
		let r = await play(page, at(page, 14, 4, 'up'), { pick: [1, 'x'], shot: 'dolls' }), v = await look(page);
		A(r.menus[0]?.options[1] === 'TORCHIC DOLL 1,000 COINS', 'the doll clerk lists the dolls', r.menus[0] || r.says);
		A(v.purse.coins === 900 && !(await story(page)).flags.own_decor_torchic_doll && !v.by, '900 coins do not buy one', v.purse);
		await purse(page, 0, 2600);
		r = await play(page, at(page, 14, 4, 'up'), { pick: [1, 'x'] }); v = await look(page);
		A(v.purse.coins === 1600 && (await story(page)).flags.own_decor_torchic_doll && !v.by, 'a TORCHIC DOLL is 1000 coins, and yours', [v.purse, r.says]);
		r = await play(page, at(page, 13, 4, 'up'), { pick: [0, 'x'], shot: 'tms' }); v = await look(page);
		A(r.menus[0]?.options[0] === 'TM32 1,500 COINS' && v.purse.coins === 100 && v.bag.tmdoubleteam === 1 && !v.by, 'the TM clerk sells TM32 for 1500', [v.purse, r.menus[0] || r.says, Object.keys(v.bag)]);
		r = await play(page, at(page, 13, 4, 'up'), { pick: [1, 'x'] }); v = await look(page);
		A(v.purse.coins === 100 && !v.bag.tmpsychic && !v.by, '...and TM29 not for the 100 left', [v.purse, r.says]);
		await done(page, 'at the prize counter');
	}
	// --- the coin clerk: the port's own desk still, and the original's script under it pays out too ---
	{
		const page = await open(HALL, [mon('rattata')], { money: 1500, bag: { coincase: 1 } });
		await at(page, 11, 4, 'up')(); await sleep(400);
		A(await page.evaluate(() => window.__ow.gcMenu.open), "the coin clerk opens the port's desk (VOLTORB FLIP, coins, prizes)");
		await page.keyboard.press('KeyX'); await sleep(300);
		const buy = l => play(page, () => page.evaluate(l => { window.__ow.runScriptLabel(l, null); }, 'MauvilleCity_GameCorner_EventScript_' + l));
		await buy('Buy50Coins'); let v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, 'fifty coins cost ¥1000 in its script', v.purse);
		await buy('Buy50Coins'); v = await look(page);
		A(v.purse.coins === 50 && v.purse.money === 500, '...and ¥500 buys none', v.purse);
		await done(page, 'at the coin counter');
	}
	// --- the two who give you something ---
	{
		const page = await open(HALL, [mon('rattata')], { bag: { coincase: 1 }, vars: { VAR_STARTER_MON: 2 } });
		const ev = n => map.object_events.find(o => o.script.endsWith('_' + n)), beside = n => { const o = ev(n); return () => page.evaluate(l => { window.__ow.runScriptLabel(l, null); }, o.script); };
		let r = await play(page, beside('Girl')), v = await look(page), st = await story(page);
		A(st.flags.own_decor_mudkip_doll && st.flags.FLAG_RECEIVED_STARTER_DOLL && !v.by, 'the girl gives the doll of your own starter', r.says);
		r = await play(page, beside('PokefanM')); v = await look(page);
		A(v.purse.coins === 20 && !v.by, 'the man at the end gives his last 20 coins', [v.purse, r.says]);
		await purse(page, 0, 0); await play(page, beside('PokefanM'));
		A((await look(page)).purse.coins === 0, '...once');
		await done(page, 'with the gifts');
	}
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
