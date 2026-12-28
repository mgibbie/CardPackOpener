// hoenn_ice_test.mjs — the ice of SOOTOPOLIS GYM, walked (gym_ice.js), in HOENN and in its second-region twin.
//
// 2026-12-28: the import dropped the step command that cracks the floor, so the gym's puzzle was plain ground and frozen
// stairs you could walk up: straight from the door to JUAN. Snowpoint's (the same room, sinnoh_functions_test.mjs) had
// been built for SINNOH only.
//   you begin with the ice whole and the stairs shut; a square cracks underfoot; a cracked one drops you to the floor
//   below; that floor leads back up; every square once opens a room's stair; a reload keeps no half-cracked count; the
//   last stair leads to JUAN; from JUAN you can always walk out
//   OLD=1 serves the changed files as they are on origin/main: it must then fail
//   node overworld/tests/hoenn_ice_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9984, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = !!process.env.OLD;
const CHANGED = new Set(['gym_ice.js', 'snowpoint_ice.js', 'gym_puzzles.js', 'ow_fieldmoves.js', 'ow_story.js'].map(f => 'overworld/' + f));
const atMain = f => { try { return execFileSync('git', ['show', 'origin/main:' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

// ===== in the game =====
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

	const shoot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(400); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
	const settle = page => play(page, async () => { });
	/** Take these steps as a held direction key would; stops when one is refused, or the map changes. -> where you are */
	const walk = (page, dirs) => page.evaluate(async dirs => {
		const ow = window.__ow, tick = () => new Promise(r => setTimeout(r, 15)), map = ow.world.current.map.id, idle = async () => { for (let i = 0; i < 400 && (ow.player.moving || ow.gateReport().blockedBy); i++) await tick(); };
		let took = 0;
		await idle();
		for (const d of dirs) {
			const at = ow.player.tx + ',' + ow.player.ty;
			ow.player.tryMove(d); await tick(); await idle();
			if (ow.world.current.map.id !== map) break;
			if (ow.player.tx + ',' + ow.player.ty === at) break;
			took++;
		}
		return { took, map: ow.world.current.map.id, at: [ow.player.tx, ow.player.ty] };
	}, dirs);
	const tiles = (page, list) => page.evaluate(list => list.map(([x, y]) => window.__ow.world.current.layout.map[y][x] & 0x3FF), list);
	const count = page => page.evaluate(async () => (await import('/overworld/events.js')).getVar('VAR_ICE_STEP_COUNT'));

	const WHOLE = [0x20D, 0x215], CRACKED = 0x20E, SHUT = 0x20F, OPEN = 0x207;
	const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
	const L = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/layouts/LAYOUT_SOOTOPOLIS_CITY_GYM_1F.json'), 'utf8')).map;
	/** A room solved: one walk from the stair below that touches every square once and ends under the next stair. */
	const solve = (from, top) => {
		const ice = (x, y) => WHOLE.includes(L[y][x] & 0x3FF), room = new Set(), flood = [[from[0], from[1] - 1]];
		while (flood.length) { const [x, y] = flood.pop(), k = x + ',' + y; if (room.has(k) || !ice(x, y) || y < top) continue; room.add(k); for (const [dx, dy] of Object.values(DIR)) flood.push([x + dx, y + dy]); }
		const been = new Set(), out = [], nb = (x, y) => Object.entries(DIR).map(([d, [dx, dy]]) => [d, x + dx, y + dy]).filter(([, a, b]) => room.has(a + ',' + b) && !been.has(a + ',' + b));
		const step = (x, y) => {
			been.add(x + ',' + y);
			if (been.size === room.size && x === 8 && y === top) return true;
			for (const [d, a, b] of nb(x, y).sort((p, q) => nb(p[1], p[2]).length - nb(q[1], q[2]).length)) { out.push(d); if (step(a, b)) return true; out.pop(); }
			been.delete(x + ',' + y); return false;
		};
		return step(from[0], from[1] - 1) ? ['up', ...out] : null;
	};
	const rooms = [solve([8, 20], 17), solve([8, 15], 12), solve([8, 10], 6)], tops = [[8, 17], [8, 12], [8, 6]], stairs = [[[8, 15], [8, 16]], [[8, 10], [8, 11]], [[8, 4], [8, 5]]];
	A(rooms.every(Boolean) && rooms.map(r => r.length).join() === '7,19,38', 'each of the three rooms can be walked with every square touched once', rooms.map(r => r && r.length));
	const fresh = async page => await count(page) === 1 && (await tiles(page, stairs.flat())).every(t => t === SHUT) && (await tiles(page, [[8, 19], [8, 18], [8, 17]])).every(t => WHOLE.includes(t));
	const UP3 = ['up', 'up', 'up', 'up', 'up', 'up'];

	for (const [where, map, below] of [['HOENN', 'SootopolisCity_Gym_1F', 'MAP_SOOTOPOLIS_CITY_GYM_B1F'], ['the twin', 'Hoenn2_SootopolisCity_Gym_1F', 'MAP_HOENN2_SOOTOPOLIS_CITY_GYM_B1F']]) {
		try {
			const page = await open(map + '&x=8&y=22', [mon('rattata')]);
			A(await fresh(page), `${where}: you begin with the ice whole and the stairs frozen`, [await count(page), await tiles(page, stairs.flat())]);
			// straight up the middle: the stair refuses, and the way back breaks
			let r = await walk(page, UP3);
			A(r.at.join() === '8,17' && (await tiles(page, [[8, 19], [8, 18], [8, 17]])).every(t => t === CRACKED), `${where}: the squares crack underfoot, and a frozen stair cannot be climbed`, r);
			await shoot(page, 'cracked-' + map);
			await walk(page, ['down']); await sleep(1500); await settle(page);
			let at = await look(page);
			A(at.map === below, `${where}: a cracked square breaks and drops you to the floor below`, [at.map, at.at]);
			await shoot(page, 'below-' + map);
			// the floor below: down its stairs (never up), to the ladder by the door
			if (at.map === below) {
				await page.evaluate(() => window.__ow.player.setTile(8, 19));
				r = await walk(page, ['down', 'down', 'up']);
				A(r.at.join() === '8,22', `${where}: ...whose own stairs carry you to their foot, and only go down`, r);
				await page.evaluate(() => window.__ow.player.setTile(11, 23));
				await walk(page, ['up']); await sleep(1800); await settle(page);
				at = await look(page);
				A(at.map === below.replace('B1F', '1F') && await fresh(page), `${where}: its ladder leads back up, to whole ice`, [at.map, at.at, await count(page)]);
			}
			// ...and solved
			await page.evaluate(() => window.__ow.player.setTile(8, 20));
			for (const [i, room] of rooms.entries()) {
				r = await walk(page, room); await sleep(1200); await settle(page);
				A(r.at.join() === tops[i].join() && (await tiles(page, stairs[i])).every(t => t === OPEN), `${where}, room ${i + 1}: every square cracked once, and its stair opens`, [r, await count(page), await tiles(page, stairs[i])]);
				if (i === 2) await shoot(page, 'solved-' + map);
				r = await walk(page, ['up', 'up']);
				A(r.took === 2, `${where}, room ${i + 1}: ...and can be climbed`, r);
			}
			r = await walk(page, ['up', 'up']);
			A(r.at.join() === '8,3', `${where}: the last stair leads up to JUAN`, r);
			const talk = await play(page, async () => { await page.keyboard.press('KeyZ'); await sleep(500); }, { steps: 60 });
			A(talk.battles.length === 1 && /JUAN/i.test(talk.battles[0].name), `${where}: ...who battles you`, [talk.battles, talk.says.slice(0, 2)]);
			A((await story(page)).flags.FLAG_BADGE08_GET, `${where}: ...and gives the badge`);
			await page.evaluate(() => window.__ow.player.setTile(8, 4));
			r = await walk(page, ['down', 'down', 'down']); await sleep(1500); await settle(page); at = await look(page);
			A(at.map === below, `${where}: walking back down, the cracked ice lets you out by the floor below`, [r, at.map, at.at]);
			await done(page, 'on the ice (' + where + ')');
		} catch (e) { A(false, where + ': ran to its end', e.message); }
	}

	// --- a reload half-way: the ice whole, the count begun again, never a room that cannot be solved ---
	{
		const page = await open('SootopolisCity_Gym_1F&x=8&y=22', [mon('rattata')]);
		await walk(page, UP3);
		await page.evaluate(() => window.__ow.save && window.__ow.save()); await sleep(600);
		await page.reload({ waitUntil: 'domcontentloaded' });
		await waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current && window.__ow.battle?.data)), 60000); await sleep(1800); await settle(page);
		A(await fresh(page), 'a reload lays the ice whole and begins the count again', [await count(page), await look(page).then(v => [v.map, v.at])]);
		await done(page, 'after a reload');
	}
} finally { if (browser) await browser.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
