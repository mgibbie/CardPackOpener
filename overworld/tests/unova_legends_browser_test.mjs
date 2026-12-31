// unova_legends_browser_test.mjs — UNOVA's thirteen legendaries in a real browser, by its keys.
//   1. VICTINI from beginning to end: the pier, the boat, the lighthouse, hide and seek; the game closed in the battle and
//      opened again; run away, met again, caught, gone for good; and the boat home
//   2. the boat again, by touch alone
//   3. the wall of VICTORY ROAD, and TERRAKION behind it
//   4. the storm on ROUTE 7, and after it TORNADUS in the rain on its road
//   5. the other nine: each comes out by its own scene, and its battle is on the screen at the right level
//   6. the gaps in the trees (ROUTE 14 with its sign, RUMINATION FIELD), there and back
// No page error in any of it. What each battle sets and leaves is unova_legends_test.mjs's (the whole game in node).
//   node overworld/tests/unova_legends_browser_test.mjs        (SHOTS=<dir>: also saves screenshots;
//        OWDATA_OVER=<folder>: files there are served before overworld/data's)
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const CHROME = process.env.CHROME || ['/opt/chrome/chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'].find(p => fs.existsSync(p));
const PORT = 9791, SHOTS = process.env.SHOTS || '', OVER = process.env.OWDATA_OVER || '', ONLY = process.env.ONLY || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const waitFor = async (f, ms = 10000) => { for (const t = Date.now(); Date.now() - t < ms; await sleep(60)) { try { const v = await f(); if (v) return v; } catch {} } return false; };

// ===== the site, and the page =====
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' };
const STATE = { username: 'unovalegend', friendCode: 'UNOVA1', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const fileOf = u => { const d = /^\/overworld\/data\/(.+)$/.exec(u), o = d && OVER && path.join(OVER, d[1]); return o && fs.existsSync(o) ? o : path.join(ROOT, u); };
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch {}
		res.writeHead(200, { 'content-type': 'application/json' });
		return res.end(JSON.stringify(b.action === 'ow-load' ? { ow: null } : b.action === 'ow-save' ? { ok: true } : { ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null }));
	}
	fs.readFile(fileOf(u), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(u)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
const mon = (speciesId, num, moves) => ({
	speciesId, name: speciesId.toUpperCase(), num, sprite: `s${num}.png`, level: 80, gender: 'M', friend: 70, types: ['Psychic'], ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
	stats: { hp: 900, atk: 300, def: 400, spa: 300, spd: 400, spe: 900 }, maxHP: 900, curHP: 900, exp: 512000, moves: moves.map(id => ({ id, name: id.toUpperCase(), pp: 30, maxPp: 30 })),
});
const TEAM = [mon('mewtwo', 150, ['psychic', 'surf']), mon('wailord', 321, ['surf'])];
let browser, page, ctx;
const errors = [];
const M = (f, ...a) => page.evaluate(f, ...a);
const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await page.screenshot({ path: path.join(SHOTS, `${n}.png`) }); } };
const loaded = map => waitFor(() => M(m => { const O = window.__ow; return !!(O?.battle?.data && O.world.current && (!m || O.world.current.name === m) && !O.gateReport().loading); }, map), 60000);
/** a new game on `map`, with these flags of the story */
async function boot(map, x, y, flags = [], { vars = {}, touch = false } = {}) {
	if (ctx) await ctx.close();
	ctx = await browser.createBrowserContext(); page = await ctx.newPage();
	await page.setViewport(touch ? { width: 390, height: 844, hasTouch: true, isMobile: true, deviceScaleFactor: 2 } : { width: 960, height: 640 });
	page.on('pageerror', e => errors.push(`${map}: ${e.message}`));
	await page.evaluateOnNewDocument((st, party, flags, vars) => {
		if (sessionStorage.getItem('seeded')) return;
		sessionStorage.setItem('seeded', '1'); localStorage.clear();
		const put = (k, v) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
		put('magepunk_mp_token_v1', 't'); put('magepunk_mp_state_v1', st); put('magepunk_party_v1', party); put('magepunk_region', 'JOHTO');
		put('magepunk_bag_v1', { masterball: 9, pokeball: 20 }); put('magepunk_repel_v1', '99999'); put('magepunk_settings', { textSpeed: 'instant', battleAnim: 'off' });
		put('magepunk_story', { flags: { intro_done: true, intro_started: true, intro_greeted: true, rival_tier0_done: true, UNOVA_BEGUN: true, ...Object.fromEntries(flags.map(f => [f, true])) }, vars });
	}, STATE, TEAM, flags, vars);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}&x=${x}&y=${y}`, { waitUntil: 'domcontentloaded' });
	await loaded(map); await sleep(700);
}
const at = () => M(() => { const O = window.__ow; return `${O.world.current?.name} ${O.player.tx},${O.player.ty}`; });
const foe = () => M(() => { const a = window.__ow.battle.active; return a && a.foe ? { species: a.foe.speciesId, level: a.foe.level, phase: a.phase } : null; });
const flag = f => M(f => !!JSON.parse(localStorage.getItem('magepunk_story') || '{}').flags?.[f], f);
const here = () => M(() => window.__ow.legendariesHere().map(e => e.species));
const doing = () => M(() => {
	const O = window.__ow, f = O.fade || { alpha: 0, target: 0 };
	if (O.battle.active) return 'battle';
	if (O.dialog.blocking) return 'box';
	if (O.gateReport().canvasMenus.length) return 'menu';
	return O.cutscene.blocking || O.battle.blocking || O.gateReport().loading || O.player.moving || f.alpha > 0.001 || f.target > 0.001 || O.gateReport().blockedBy ? 'busy' : 'free';
});
/** Z through everything that is said, until a battle has begun or the walk has gone on for a while. `name`: the last box
 *  before a battle is kept as a picture. */
async function through({ name = '', key = null, ms = 60000 } = {}) {
	const said = [];
	for (let t = Date.now(), calm = 0; Date.now() - t < ms && calm < 10;) {
		const d = await doing();
		if (d === 'battle') return { end: 'battle', said };
		if (d === 'free') { calm++; await sleep(70); continue; }
		calm = 0;
		if (d === 'menu') { if (name) { await sleep(150); await shot(name + '-choice'); } if (key) await key(); else await page.keyboard.press('KeyZ'); await sleep(250); continue; }
		if (d === 'box') {
			const page_ = await M(() => (window.__ow.dialog.pages || []).flat(3).join(' '));
			if (page_ && said.at(-1) !== page_) { said.push(page_); if (name) { await sleep(120); await shot(name); } }
			if (key) await key(); else await page.keyboard.press('KeyZ');
		}
		await sleep(70);
	}
	return { end: await doing(), said };
}
const KEY = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' };
/** one real step (or a turn, or a bump) */
async function step(dir) {
	const a = await at();
	await page.keyboard.down(KEY[dir]);
	await waitFor(async () => (await at()) !== a || (await doing()) !== 'free', 420);
	await page.keyboard.up(KEY[dir]);
	await waitFor(async () => (await doing()) !== 'busy', 8000); await sleep(40);
}
/** walk there by the keys; stops where a scene begins */
async function walk(x, y) {
	const map = (await at()).split(' ')[0];
	for (let i = 0; i < 90; i++) {
		await waitFor(async () => (await doing()) !== 'busy', 8000);
		const [m, p] = (await at()).split(' ');
		if (m !== map || p === `${x},${y}`) return true;
		if ((await doing()) !== 'free') return true;
		const dir = await M((tx, ty) => {
			const O = window.__ow, P = O.player, W = O.world, seen = new Map([[P.tx + ',' + P.ty, null]]), q = [[P.tx, P.ty]];
			const ok = (x, y) => (x === tx && y === ty) || (W.isPassable(x, y) && !W.isSurfable(x, y) && !O.npcs.npcBlocks?.(x, y, P.elev) && !O.legendariesHere().some(e => e.x === x && e.y === y) && !W.warpAt(x, y));
			while (q.length && !seen.has(tx + ',' + ty)) {
				const [x, y] = q.shift();
				for (const [d, dx, dy] of [['up', 0, -1], ['down', 0, 1], ['left', -1, 0], ['right', 1, 0]]) {
					const [nx, ny] = dx && W.stairStep(x, y, d) || [x + dx, y + dy], k = nx + ',' + ny;
					if (seen.has(k) || !ok(nx, ny) || (nx === x + dx && ny === y + dy && (W.edgeBlocked(x, y, d) || W.wallBetween(x, y, d)))) continue; seen.set(k, [x + ',' + y, d]); q.push([nx, ny]);
				}
			}
			let k = tx + ',' + ty, first = null;
			while (seen.get(k)) [k, first] = seen.get(k);
			return first;
		}, x, y);
		if (!dir) return false;
		await step(dir);
	}
	return false;
}
/** walk to a square, look that way and press Z */
async function use(x, y, dir, opts) { const w = await walk(x, y); await step(dir); await page.keyboard.press('KeyZ'); await sleep(250); const r = await through(opts); return { ...r, walked: w }; }
/** through a door: onto its square, and on in its direction where it is a stair or a mat; then the map behind it */
async function door(x, y, dir, map) {
	await walk(x, y); await sleep(300);
	if ((await doing()) === 'free' && !(await at()).startsWith(map)) await step(dir);
	await loaded(map); await sleep(400); await through();
	return (await at()).startsWith(map + ' ');
}
/** go to somebody who walks about, and speak to them. `act(key)`: how a direction or Z is given */
async function talk(id, opts, act = k => page.keyboard.press(k)) {
	for (let i = 0; i < 12; i++) {
		const [dx, dy] = await M(id => { const O = window.__ow, n = O.npcs.list.find(n => n.ev?.local_id === id); return [n.tx - O.player.tx, n.ty - O.player.ty]; }, id);
		if (Math.abs(dx) + Math.abs(dy) === 1) {
			const dir = dx > 0 ? 'right' : dx < 0 ? 'left' : dy > 0 ? 'down' : 'up';
			await act(KEY[dir]); await sleep(120); await act('KeyZ'); await sleep(250);
			const r = await through(opts); if (r.said.length) return r;
		} else {
			const to = await M((id, D) => { const O = window.__ow, n = O.npcs.list.find(n => n.ev?.local_id === id); return D.map(([x, y]) => [n.tx + x, n.ty + y]).find(([x, y]) => O.world.isPassable(x, y) && !O.world.isSurfable(x, y)); }, id, [[0, -1], [-1, 0], [1, 0], [0, 1]]);
			if (to) await walk(...to);
		}
		await sleep(150);
	}
	return { end: 'nobody', said: [] };
}
/** put the player down somewhere else (a road that is not walked here) */
async function go(map, x, y) { await M((m, x, y) => window.__ow.moveToMap(m, x, y), map, x, y); await loaded(map); await sleep(500); await waitFor(async () => (await doing()) !== 'busy', 5000); }
// ===== in battle =====
const menu = () => M(async () => {
	const O = window.__ow;
	for (const t = Date.now(); Date.now() - t < 25000;) { const a = O.battle.active; if (!a) return 'over'; if (a.phase === 'menu') return 'menu'; if (a.phase === 'msg') O.battle.key('z'); await new Promise(r => setTimeout(r, 40)); }
	return 'stuck: ' + O.battle.active?.phase;
});
async function met(species, over, r) {
	const f = await foe();
	A(r.end === 'battle' && f?.species === species && f.level === 80 + over, `${species.toUpperCase()}: the battle begins, at level ${80 + over}`, [r, f, await at()]);
	if (f) { await menu(); await sleep(400); await shot(species + '-battle'); }
}
const away = async () => { await menu(); await M(() => { const B = window.__ow.battle; B.active.menuIdx = 3; B.key('z'); }); await waitFor(async () => { await M(() => { const a = window.__ow.battle.active; if (a?.phase === 'msg') window.__ow.battle.key('z'); }); return !(await foe()); }, 20000); return through(); };
/** a MASTER BALL, no nickname */
async function caught() {
	await menu(); await M(() => window.__ow.battle.useItem('masterball'));
	for (const t = Date.now(); Date.now() - t < 30000;) {
		const d = await doing(); if (d === 'free') break;
		if (d === 'battle') await M(() => { const a = window.__ow.battle.active; if (a && a.phase !== 'menu') window.__ow.battle.key(/msg/.test(a.phase) ? 'z' : 'x'); }); else await page.keyboard.press('KeyX');
		await sleep(80);
	}
	return through();
}
const MET = (...s) => s.map(x => 'EVENT_UNOVA_MET_' + x), LEAGUE = 'EVENT_UNOVA_BEAT_POKEMON_LEAGUE';
const want = n => !ONLY || ONLY.split(',').includes(String(n));

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });

	// ===== 1. VICTINI, from the pier and back =====
	if (want(1)) {
		await boot('UnovaCasteliaCitySouth', 52, 15, ['ENGINE_UNOVA_INSECTBADGE']);
		let r = await through(); r = await talk('CASTELIACITYSOUTH_SAILOR', { name: 'victini-pier' });
		A((await at()) === 'UnovaLibertyGarden 4,14' && r.said.length, 'the SAILOR on the pier takes you to LIBERTY GARDEN', [await at(), r]);
		await shot('victini-garden');
		A(await door(16, 7, 'up', 'UnovaLibertyLighthouse'), 'the lighthouse is open', await at());
		await shot('victini-lighthouse');
		A(await door(5, 5, 'left', 'UnovaLibertyCellar'), 'and has a cellar', await at());
		A(!(await here()).length, 'where nobody is to be seen');
		await walk(9, 1); r = await through({ name: 'victini-giggle' });
		A(r.said.length, 'but somebody giggles', r);
		for (const [x, y, dir, what] of [[4, 2, 'up', 'toy-box'], [1, 2, 'left', 'bed'], [8, 8, 'right', 'plant']]) { r = await use(x, y, dir, { name: 'victini-' + what }); A(r.walked && r.said.length, `the ${what.replace('-', ' ')}: something moves`, [r, await at()]); }
		await met('victini', 1, r);
		A(await flag('EVENT_UNOVA_MET_VICTINI'), 'the save knows that you have met');
		// the game closed in the battle, and opened again
		await sleep(600);
		await page.goto(`http://localhost:${PORT}/overworld/index.html`, { waitUntil: 'domcontentloaded' });
		const back = await waitFor(async () => { const f = await foe(); return f?.species === 'victini' && f; }, 60000);
		A(back && back.level === 81, 'the game closed in the battle: it is there again when you come back', back);
		await away();
		A((await at()).startsWith('UnovaLibertyCellar') && (await here()).includes('victini'), 'run away, and VICTINI is still in the cellar', [await at(), await here()]);
		await shot('victini-stands');
		r = await use(4, 6, 'up', {});
		await met('victini', 1, r);
		await caught();
		const got = await M(() => ({ dex: JSON.parse(localStorage.getItem('magepunk_dex_v1') || '{}').caught || [], flag: !!JSON.parse(localStorage.getItem('magepunk_story')).flags.legend_caught_victini }));
		A(got.dex.includes('victini') && got.flag && !(await here()).length, 'caught: it is in the DEX, and the cellar is empty', [got, await here()]);
		await sleep(400); await page.reload({ waitUntil: 'domcontentloaded' }); await loaded(); await sleep(900); await through();
		A(!(await here()).length && !(await foe()), '...and stays empty when the game is opened again', [await at(), await here()]);
		A(await door(9, 0, 'up', 'UnovaLibertyLighthouse') && await door(4, 11, 'down', 'UnovaLibertyGarden'), 'up the stair and out', await at());
		await talk('LIBERTY_SAILOR', {});
		A((await at()) === 'UnovaCasteliaCitySouth 51,16', 'and the boat goes home', await at());
	}

	// ===== 2. the boat by touch =====
	if (want(2)) {
		await boot('UnovaCasteliaCitySouth', 52, 16, ['ENGINE_UNOVA_INSECTBADGE'], { touch: true }); await through();
		const tap = async id => { const b = await M(id => { const r = document.getElementById(id).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id); await page.touchscreen.tap(...b); await sleep(150); };
		const PAD = { ArrowUp: 't-up', ArrowDown: 't-down', ArrowLeft: 't-left', ArrowRight: 't-right', KeyZ: 't-a' };
		await talk('CASTELIACITYSOUTH_SAILOR', { name: 'touch-boat', key: () => tap('t-a') }, k => tap(PAD[k]));
		A((await at()) === 'UnovaLibertyGarden 4,14', 'by touch alone the SAILOR takes you across too', await at());
	}

	// ===== 3. VICTORY ROAD =====
	if (want(3)) {
		await boot('UnovaVictoryRoadCave3F', 9, 16, MET('COBALION')); await through();
		let r = await use(9, 15, 'up', { name: 'terrakion-wall' });
		await shot('terrakion-door');
		A(r.said.length && await M(() => !!window.__ow.world.warpAt(9, 14)), 'VICTORY ROAD: the wall that knocks gives', r);
		A(await door(9, 14, 'up', 'UnovaTrialChamber') && (await here()).includes('terrakion'), 'and TERRAKION stands behind it', [await at(), await here()]);
		r = await use(5, 4, 'up', { name: 'terrakion-meet' }); await met('terrakion', 1, r);
	}

	// ===== 4. the storm =====
	if (want(4)) {
		await boot('UnovaRoute7', 16, 23, ['EVENT_UNOVA_SKYLA_RETURNED']); await through();
		await shot('storm-before');
		await step('down'); await sleep(200);
		const r = await through({ name: 'storm-scene' });
		A(r.said.length && await flag('EVENT_UNOVA_STORM_SEEN'), 'ROUTE 7: the storm breaks over you, and two clouds part', r);
		await go('UnovaRoute7House', 3, 5); await through();
		const roads = await M(() => { const s = window.__ow.roamState(); return [s.tornadus?.map, s.thundurus?.map]; });
		A(roads.every(m => /^UnovaRoute/.test(m || '')), 'both are on the roads of UNOVA from then on', roads);
		// a visit anywhere but to their own road rolls the roads again: until TORNADUS is on this one (the house is on ROUTE 7 too, and would leave him over its north)
		const sky = () => M(() => JSON.parse(localStorage.getItem('magepunk_pos_v1') || '{}').sky);
		const there = () => M(() => { const s = window.__ow.roamState(); return s.tornadus.map === 'UnovaRoute7' && s.thundurus.map !== 'UnovaRoute7'; });
		let found = false;
		for (let i = 0; i < 60 && !found; i++) { await go('UnovaPledgeGrove', 8, 17); await go('UnovaRoute7', 10, 7); found = await there(); }
		A(found && (await sky()) === 'RAIN', 'where TORNADUS is, it rains', [found, await sky()]);
		await sleep(700); await shot('tornadus-rain');
		await M(() => { window.__ow.startRoamerBattle('tornadus'); }); await sleep(400);
		await met('tornadus', 1, await through());
		await away();
		await M(() => { const s = window.__ow.roamState(); s.thundurus.map = 'UnovaRoute7'; localStorage.setItem('magepunk_roamers_v1', JSON.stringify(s)); window.__ow.startRoamerBattle('thundurus'); }); await sleep(400);
		await met('thundurus', 1, await through());
	}

	// ===== 5. the others, each by its own scene =====
	const OTHERS = [
		['cobalion', 1, 'UnovaGuidanceChamber', 7, 12, [], {}, () => use(7, 5, 'up', { name: 'cobalion-meet' }).then(async r => r.end === 'battle' ? r : use(7, 4, 'up', { name: 'cobalion-meet' }))],
		['virizion', 1, 'UnovaRuminationField', 7, 16, MET('COBALION'), {}, async () => {
			let r; await step('up'); r = await through({ name: 'virizion-glimpse-1' }); await walk(7, 13); r = await through({ name: 'virizion-glimpse-2' });
			// (it runs from one who comes too near; one who stands still in the middle it lets come)
			await walk(7, 9); r = await through({ name: 'virizion-meet' }); return r;
		}],
		['keldeo', 1, 'UnovaPledgeGrove', 8, 17, MET('COBALION', 'TERRAKION', 'VIRIZION'), {}, async () => { await shot('keldeo-grove'); await walk(8, 11); return through({ name: 'keldeo-duel' }); }],
		['landorus', 1, 'UnovaAbundantShrine', 17, 10, MET('TORNADUS', 'THUNDURUS'), {}, () => use(11, 6, 'up', { name: 'landorus-shrine' })],
		['reshiram', 2, 'UnovaDragonspiralTowerRoof', 8, 15, [LEAGUE, 'EVENT_UNOVA_GOT_DRAGON_STONES', 'EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER', ...['DRAYDEN', 'ZINZOLIN', 'JUNIPER', 'SHADOW_1', 'SHADOW_2', 'GENESECT_1', 'GENESECT_2'].map(s => 'EVENT_UNOVA_DRAGONSPIRAL_TOWER_ROOF_' + s)], { VAR_SCENE_UnovaDragonspiralTowerRoof: 1 }, async () => {
			await step('up'); const r = await through({ name: 'reshiram-stone' }); return r.end === 'battle' ? r : use(8, 5, 'up', { name: 'reshiram-meet' });
		}],
		['kyurem', 1, 'UnovaGiantChasmB1F', 5, 36, [LEAGUE], {}, async () => { await shot('kyurem-outside'); await go('UnovaGiantChasmRooms', 7, 7); await through({ name: 'kyurem-room' }); await shot('kyurem-cold'); return use(7, 5, 'up', { name: 'kyurem-meet' }); }],
		['meloetta', 1, 'UnovaNimbasaParkRunway', 4, 8, ['EVENT_UNOVA_OPENED_NIMBASA_RUNWAY', 'EVENT_UNOVA_NIMBASA_PARK_RUNWAY_CHEREN', 'EVENT_UNOVA_NIMBASA_PARK_GRUNTS', 'EVENT_UNOVA_SONG_ASKED', 'EVENT_UNOVA_SONG_1', 'EVENT_UNOVA_SONG_2', 'EVENT_UNOVA_SONG_3', 'EVENT_UNOVA_SONG_WHOLE'], {}, async () => { const r = await through({ name: 'meloetta-song' }); return r.end === 'battle' ? r : use(4, 4, 'up', { name: 'meloetta-meet' }); }],
		['genesect', 1, 'UnovaTwistMountainGenesectRoom', 7, 6, [LEAGUE, 'EVENT_UNOVA_OPENED_TWIST_MOUNTAIN'], {}, () => use(7, 4, 'up', { name: 'genesect-meet' })],
	];
	for (const [species, over, map, x, y, flags, vars, play] of OTHERS) if (want(5) || want(species)) { await boot(map, x, y, flags, { vars }); await met(species, over, await play()); }

	// ===== 6. through the gaps in the trees, there and back =====
	if (want(6)) {
		await boot('UnovaRoute14', 7, 24, []); await through();
		const r = await use(4, 25, 'up', { name: 'route14-sign' });
		A(r.walked && r.said.join(' ').includes('ABUNDANT SHRINE'), 'ROUTE 14: the sign beside the gap is read', r);
		await walk(1, 22); await shot('route14-gap');
		const inside = await door(0, 22, 'left', 'UnovaAbundantShrine');
		A(inside, 'and the gap leads to the shrine', await at());
		await walk(11, 7); await shot('shrine-room');
		A(inside && await door(19, 10, 'right', 'UnovaRoute14'), '...and back', await at());
		await boot('UnovaRuminationField', 7, 13, MET('COBALION', 'VIRIZION'), { vars: { VAR_SCENE_UnovaRuminationField: 2 } }); await through(); await shot('rumination-out');
		const out = await door(7, 16, 'down', 'UnovaPinwheelForest');
		A(out, 'RUMINATION FIELD: down the earth path, and you are in PINWHEEL FOREST', await at());
		await shot('pinwheel-gap');
		A(out && await door(15, 5, 'up', 'UnovaRuminationField'), '...and back', await at());
	}

	A(!errors.length, 'no page error anywhere', errors);
} catch (e) { A(false, 'nothing broke on the way', e.stack); }
finally { await browser?.close(); server.close(); }
console.log(`\nunova_legends_browser: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
