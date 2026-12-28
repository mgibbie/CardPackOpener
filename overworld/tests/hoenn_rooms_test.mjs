// hoenn_rooms_test.mjs — three kinds of room whose commands HOENN's import dropped, played with the keys
// (tools/import_hoenn_lost.py):
//   1. the rotating floor tiles of MOSSDEEP GYM and TRICK HOUSE PUZZLE 7 (rotating_tiles.js, ow_tiles.js): the switches
//      did nothing and the statues were not there
//   2. DEWFORD GYM, dark until its trainers are beaten: it was lit
//   3. the walls written in braille (braille.js): pressing A at one said nothing
//   OLD=1 serves the overworld's code as it is on origin/main: it must then fail (OLD=<ref> for another commit)
//   node overworld/tests/hoenn_rooms_test.mjs        (SHOTS=<dir> for screenshots)
import http from 'http';
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const CHROME = process.env.CHROME || ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/opt/chrome/chrome'].find(p => fs.existsSync(p));
const PORT = 9987, SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null, OLD = process.env.OLD === '1' ? 'origin/main' : process.env.OLD;
const swapped = f => OLD && /^overworld\/(\w+\.js|hoenn_lost_data\.json)$/.test(f);
const before = f => { try { return execFileSync('git', ['show', OLD + ':' + f], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { if (await fn()) return true; } catch { } await sleep(120); } return false; }

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.ogg': 'audio/ogg', '.ttf': 'font/ttf' };
const STATE = { username: 'smoke', friendCode: 'SMOKEE', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const mon = (speciesId, level = 60) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 400, atk: 300, def: 300, spa: 300, spd: 300, spe: 300 }, maxHP: 400, curHP: 400, exp: 0, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's608.png', num: 19 });
const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') { for await (const _ of req) { } res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
	if (swapped(u.slice(1))) { const was = before(u.slice(1)); res.writeHead(was ? 200 : 404, { 'content-type': MIME[path.extname(u)] }); res.end(was || 'nf'); return; }
	const f = u === '/' ? '/index.html' : u;
	fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise(r => server.listen(PORT, r));
let browser;
const ready = page => waitFor(() => page.evaluate(() => !!(window.__ow?.world?.current?.layout && window.__ow.battle?.data && !window.__ow.gateReport().loading)), 60000);
const open = async (map, { flags = {}, save = null } = {}) => {
	const page = await (await browser.createBrowserContext()).newPage(); page.errors = [];
	await page.setViewport({ width: 960, height: 640 });
	page.on('pageerror', e => page.errors.push(e.message));
	await page.evaluateOnNewDocument((st, party, flags, save) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 'smoke-token'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party)); localStorage.setItem('magepunk_region', 'hoenn'); localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, ...flags }, vars: {} }));
		if (save) localStorage.setItem('magepunk_pos_v1', JSON.stringify(save));
	}, STATE, [mon('rattata')], flags, save);
	await page.goto(`http://localhost:${PORT}/overworld/index.html${map ? '?map=' + map : ''}`, { waitUntil: 'domcontentloaded' });
	if (!await ready(page)) throw new Error('no boot: ' + map);
	await sleep(1800);
	await settle(page);
	return page;
};
const by = page => page.evaluate(() => { const g = window.__ow.gateReport(); return g.battleActive ? 'battle' : g.blockedBy; });
const settle = async page => { for (let i = 0, idle = 0; i < 90 && idle < 4; i++) { if (await by(page)) { idle = 0; await page.keyboard.press('KeyZ'); } else idle++; await sleep(150); } };
const shoot = async (page, name) => { if (!SHOTS) return; fs.mkdirSync(SHOTS, { recursive: true }); await sleep(300); await page.screenshot({ path: path.join(SHOTS, name + '.png') }); };
const done = async (page, what) => { A(page.errors.length === 0, `no page error ${what}`, page.errors.slice(0, 3)); await page.close(); };
const reload = async page => { await page.goto(`http://localhost:${PORT}/overworld/index.html`, { waitUntil: 'domcontentloaded' }); if (!await ready(page)) throw new Error('no reload'); await sleep(1800); };
const block = async (name, fn) => { try { await fn(); } catch (e) { A(false, `${name}: ${e.message}`, e.stack); } };

// ===== the floor =====
const beatAll = page => page.evaluate(() => { const T = window.__ow.trainers; for (const t of T.list) T.markDefeated(t); });
/** where everybody stands now: { "where the map puts them": [x, y, facing] } */
const people = page => page.evaluate(() => Object.fromEntries([...window.__ow.npcs.list, ...window.__ow.trainers.list].filter(n => n.ev).map(n => [`${n.ev.x},${n.ev.y}`, [n.tx, n.ty, n.facing]])));
const moved = (a, b) => Object.keys(b).filter(k => a[k]?.slice(0, 2).join() !== b[k].slice(0, 2).join()).sort();
const at = page => page.evaluate(() => [window.__ow.player.tx, window.__ow.player.ty].join());
/** walks it with the arrow keys: 'R3' three to the right, '@x,y' the pad stepped on leads there. -> the steps done, and where it stopped */
const walk = (page, way) => page.evaluate(async way => {
	const ow = window.__ow, P = ow.player, KEY = { R: 'ArrowRight', L: 'ArrowLeft', U: 'ArrowUp', D: 'ArrowDown' }, D = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
	const nap = ms => new Promise(r => setTimeout(r, ms)), till = async (f, ms) => { const t0 = performance.now(); while (performance.now() - t0 < ms) { if (f()) return true; await nap(10); } return false; };
	const idle = () => !P.moving && !ow.gateReport().blockedBy && !ow.trainers.engaging && ow.fade.alpha < 0.05 && ow.fade.target === 0 && !ow.cutscene.blocking;
	const key = (type, code) => dispatchEvent(new KeyboardEvent(type, { key: code, code, bubbles: true }));
	let took = 0;
	for (const w of way.split(' ')) {
		if (w[0] === '@') {
			await till(idle, 6000);
			const E = ow.world.current.map.warp_events, out = E.findIndex(e => `${e.x},${e.y}` === w.slice(1)), pad = E[+E[out]?.dest_warp_id];
			const d = pad && Object.keys(D).find(k => P.tx + D[k][0] === pad.x && P.ty + D[k][1] === pad.y);
			if (!d) return { took, stuck: 'no pad by ' + [P.tx, P.ty] + ' for ' + w };
			key('keydown', KEY[d]); await till(() => P.moving, 1500); key('keyup', KEY[d]);
			if (!await till(() => [P.tx, P.ty].join() === w.slice(1) && idle(), 9000)) return { took, stuck: 'pad ' + w, at: [P.tx, P.ty] }; took++; continue; }
		for (let i = 0; i < (+w.slice(1) || 1); i++) {
			await till(idle, 6000);
			const to = [P.tx + D[w[0]][0], P.ty + D[w[0]][1]].join();
			key('keydown', KEY[w[0]]);
			const ok = await till(() => [P.tx, P.ty].join() === to || P.moving, 1500);
			key('keyup', KEY[w[0]]);
			if (!ok) return { took, stuck: w, at: [P.tx, P.ty], by: ow.gateReport().blockedBy };
			took++;
		}
	}
	await till(idle, 6000);
	return { took, at: [P.tx, P.ty] };
}, way);
const stepOn = async (page, x, y) => { await page.evaluate((x, y) => { window.__ow.player.setTile(x, y); window.__ow.checkCoordTrigger(); }, x, y); await sleep(700); };
const SAVE = { map: 'MossdeepCity_Gym', x: 11, y: 4, facing: 'down' };
// the way through, found by search over the pokeemerald rooms (every person in the way, beaten or not)
const MOSSDEEP = 'L U2 L3 U L2 D @20,24 R4 D7 L D L D L D L6 R L R6 U R U R U R U7 L U3 @9,18 L @8,12 U2 D U D U2 L U2 L R L R L R U R U D U D U2 L3 D2 R D R D2 R D U R3 U5 @11,35 R U R U @21,10 U R2 U';
const TRICK7 = 'R2 D R3 U2 R5 U12 L2 R L4 U L2 U2 @13,11 U6 @7,3 R3 U R3';

try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 400000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });

	await block('MOSSDEEP GYM', async () => {
		const page = await open('MossdeepCity_Gym&x=7&y=34');
		await beatAll(page);
		const start = await people(page);
		A(Object.keys(start).length === 36, "all 36 people and statues are in MOSSDEEP GYM's room", Object.keys(start).length);
		A(await page.evaluate(() => window.__ow.player.blocked(11, 34) && window.__ow.player.blocked(12, 33)), 'a statue is in the way');
		await shoot(page, 'tiles-start');
		// one switch
		await stepOn(page, 15, 34);
		const green = await people(page), who = moved(start, green);
		A(who.length > 0 && who.every(k => Math.abs(green[k][0] - start[k][0]) + Math.abs(green[k][1] - start[k][1]) === 1), 'the green switch: everybody on a green arrow goes one tile', who.map(k => [k, green[k]]));
		const LEFT = { right: 'up', up: 'left', left: 'down', down: 'right' };
		A(who.length > 0 && who.every(k => green[k][2] === LEFT[start[k][2]]), '...and turns a quarter to the left', who.map(k => [start[k][2], green[k][2]]));
		A(await page.evaluate(ks => { const l = [...window.__ow.npcs.list, ...window.__ow.trainers.list]; return ks.every(k => { const n = l.find(n => `${n.ev?.x},${n.ev?.y}` === k); return n.px === n.tx * 16 && n.py === n.ty * 16; }); }, who), '...and stands square on it');
		await shoot(page, 'tiles-green');
		// out by the pad at the door's side, and back in from the town
		await page.evaluate(() => window.__ow.moveToMap('MossdeepCity', 38, 9)); await sleep(1200); await settle(page);
		await page.evaluate(() => window.__ow.moveToMap('MossdeepCity_Gym', 7, 34)); await sleep(1200); await settle(page);
		A(who.length > 0 && !moved(start, await people(page)).length, 'walk in again and the room starts over');
		// the whole way, with the keys
		const r = await walk(page, MOSSDEEP);
		A(r.took === 117 && r.at.join() === '23,8', 'the way through to TATE & LIZA can be walked: its switches, its people, its pads', r);
		await shoot(page, 'tiles-end');
		// ...and is kept by a reload
		const end = await people(page);
		A(moved(start, end).length > 5, 'the room is not as it was', moved(start, end));
		await reload(page);
		A(await at(page) === '23,8' && moved(start, end).length > 5 && !moved(end, await people(page)).length, 'a reload leaves everybody where the tiles left them', moved(end, await people(page)));
		// the switch back to the door keeps them too
		await stepOn(page, 21, 6); await sleep(1200); await settle(page);
		A(await at(page) === '7,30' && !moved(end, await people(page)).length, "the pad by TATE & LIZA's leads back to the entrance, the room as it is", await at(page));
		await done(page, 'in MOSSDEEP GYM');
	});
	await block('an older save', async () => {
		const page = await open(null, { save: SAVE });
		A(await at(page) === '7,34' && await page.evaluate(() => window.__ow.world.current.name) === 'MossdeepCity_Gym', 'a save from before the floor moved, in a corner with no way out, starts at the door', await at(page));
		await done(page, 'with an older save');
		const p2 = await open(null, { save: { ...SAVE, tiles: null } });
		A(await at(p2) === '11,4', '...a new one stays where it was', await at(p2));
		await p2.close();
	});
	await block('seen', async () => {
		// a trainer the floor turns towards you
		const page = await open('MossdeepCity_Gym&x=7&y=34');
		const spot = await page.evaluate(async () => {
			const ow = window.__ow, M = await import('/overworld/rotating_tiles.js'), pz = M.tilePuzzleFor(ow.world.current.name), D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
			for (let c = 0; c < 5; c++) for (const g of M.slides(pz, c, ow.trainers.list, (x, y) => ow.world.gridAt(x, y) & 0x3FF)) {
				const [dx, dy] = D[g.facing], x = g.to[0] + dx, y = g.to[1] + dy;
				if (g.who.range > 0 && ow.world.isPassable(x, y) && !ow.player.blocked(x, y)) {
					ow.player.setTile(x, y); if (ow.trainers.checkSight(x, y, ow.player.elev)) { ow.trainers.engagement = null; continue; }
					ow.runScriptLabel('MossdeepCity_Gym_EventScript_' + ['Yellow', 'Blue', 'Green', 'Purple', 'Red'][c] + 'FloorSwitch'); return [c, x, y];
				}
			}
			return null;
		});
		A(spot && await waitFor(async () => (await by(page)) || page.evaluate(() => window.__ow.trainers.engaging), 4000), 'a trainer the floor turns to face you sees you', spot);
		await done(page, 'when seen');
	});
	await block('TRICK HOUSE PUZZLE 7', async () => {
		const page = await open('Route110_TrickHousePuzzle7&x=1&y=20');
		await beatAll(page); await shoot(page, 'trick7');
		const r = await walk(page, TRICK7);
		A(r.took === 52 && r.at.join() === '13,2', 'the way through TRICK HOUSE PUZZLE 7 can be walked', r);
		await done(page, 'in TRICK HOUSE PUZZLE 7');
	});

	// ===== the dark =====
	const sight = page => page.evaluate(async () => (await import('/overworld/ow_render.js')).sightRadius());
	const fight = async (page, who) => {
		let n = 0;
		await page.evaluate(w => window.__ow.runScriptLabel('DewfordTown_Gym_EventScript_' + w, window.__ow.trainers.list.find(t => t.ev.script.endsWith('_' + w)) || null), who);
		for (let i = 0, idle = 0; i < 160 && idle < 5; i++) {
			const b = await by(page); if (!b) { idle++; await sleep(150); continue; } idle = 0;
			if (b === 'battle') { n++; await sleep(900); await page.evaluate(() => window.__ow.battle.finish('victory')); await sleep(900); continue; }
			await page.keyboard.press('KeyZ'); await sleep(170);
		}
		return n;
	};
	await block('DEWFORD GYM', async () => {
		const page = await open('DewfordTown_Gym&x=5&y=26');
		const lit = [await sight(page)]; await shoot(page, 'dewford-0');
		for (const who of ['Takao', 'Jocelyn', 'Laura', 'Brenden', 'Cristian', 'Lilith']) {
			if (await fight(page, who) !== 1) A(false, who + ' battles'); await sleep(900); lit.push(await sight(page));
			if (who === 'Laura') {
				await shoot(page, 'dewford-3');
				await walk(page, 'U'); await reload(page); A(lit[3] !== null && await sight(page) === lit[3], 'a reload leaves it as light as it was', [lit, await sight(page)]);
			}
		}
		A(lit.join() === '24,32,40,48,56,64,72', `DEWFORD GYM is dark, and each trainer beaten lets you see further (${lit.join(', ')})`, lit);
		A(await fight(page, 'Brawly') === 1 && await waitFor(async () => await sight(page) === null, 6000), 'BRAWLY beaten: the lights come on', await sight(page));
		await page.evaluate(() => window.__ow.moveToMap('DewfordTown', 8, 18)); await sleep(1200); await settle(page);
		await page.evaluate(() => window.__ow.moveToMap('DewfordTown_Gym', 5, 26)); await sleep(1200); await settle(page);
		A(await page.evaluate(() => window.__ow.world.current.name) === 'DewfordTown_Gym' && await sight(page) === null && lit[0] === 24, '...and stay on');
		await done(page, 'in DEWFORD GYM');
	});

	// ===== the walls =====
	const readWall = async (page, map, label, shot) => {
		await page.evaluate(async (map, label) => { if (window.__ow.world.current.name !== map) await window.__ow.moveToMap(map, 5, 5); }, map, label); await sleep(900); await settle(page);
		const pages = [];
		await page.evaluate(label => window.__ow.runScriptLabel(label), label);
		for (let i = 0, idle = 0; i < 60 && idle < 4; i++) {
			const v = await page.evaluate(async () => ({ by: window.__ow.gateReport().blockedBy, menu: (await import('/overworld/choice.js')).choiceMenu.open, text: window.__ow.dialog.blocking ? (window.__ow.dialog.pages || []).flat().join('\n') : '' }));
			if (!v.by) { idle++; await sleep(120); continue; } idle = 0;
			if (v.text && pages.at(-1) !== v.text) { pages.push(v.text); if (shot && pages.length === 1) await shoot(page, shot); }
			await page.keyboard.press('KeyZ'); await sleep(150);
		}
		return pages;
	};
	const DOTS = { 1: 'A', 12: 'B', 14: 'C', 145: 'D', 15: 'E', 124: 'F', 1245: 'G', 125: 'H', 24: 'I', 245: 'J', 13: 'K', 123: 'L', 134: 'M', 1345: 'N', 135: 'O', 1234: 'P', 12345: 'Q', 1235: 'R', 234: 'S', 2345: 'T', 136: 'U', 1236: 'V', 2456: 'W', 1346: 'X', 13456: 'Y', 1356: 'Z', 2: ',', 256: '.' };
	const spell = s => s.replace(/[\u2800-\u28ff]/g, c => { const b = c.charCodeAt(0) - 0x2800; return b ? DOTS[[1, 2, 3, 4, 5, 6].filter(d => b >> d - 1 & 1).join('')] || '?' : ' '; }).replace(/\s+/g, ' ').trim();
	await block('the walls', async () => {
		const page = await open('SealedChamber_OuterRoom&x=10&y=18');
		let chart = '';
		for (const n of ['ABC', 'DEF', 'GHI', 'JKL', 'MNO', 'PQRS', 'TUV', 'WXYZ', 'Comma', 'Period']) chart += (await readWall(page, 'SealedChamber_OuterRoom', 'SealedChamber_OuterRoom_EventScript_Braille' + n, n === 'PQRS' && 'braille-chart')).join(' ') + ' ';
		A(spell(chart) === [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ,.'].map(c => c + ' ' + c).join(' '), "the SEALED CHAMBER's outer walls teach every sign, its letter beside it", spell(chart) || chart);
		// pressed at the wall itself, with the keys
		await page.evaluate(() => { const P = window.__ow.player; P.setTile(5, 7); P.facing = 'up'; window.__ow.interact(); }); await sleep(500);
		A(/\u2801 A/.test(await page.evaluate(() => (window.__ow.dialog.pages || []).flat().join(' '))) , 'a press of A at the first one opens it'); await settle(page);
		const walls = [
			['SealedChamber_OuterRoom', 'SealedChamber_OuterRoom_EventScript_BrailleDigHere', /^DIG HERE\.$/],
			['SealedChamber_InnerRoom', 'SealedChamber_InnerRoom_EventScript_BrailleBackWall', /WAILORD.*FIRST.*RELICANTH.*LAST/, 'braille-wall'],
			...[1, 2, 3, 4, 5, 6].map(n => ['SealedChamber_InnerRoom', 'SealedChamber_InnerRoom_EventScript_BrailleStoryPart' + n, /^[A-Z ,.]{8,}$/]),
			['Underwater_SealedChamber', 'Underwater_SealedChamber_EventScript_Braille', /^GO UP HERE\.$/],
			['DesertRuins', 'DesertRuins_EventScript_CaveEntranceMiddle', /TWO.*LEFT.*TWO.*DOWN.*ROCK SMASH/],
			['IslandCave', 'IslandCave_EventScript_CaveEntranceMiddle', /WALL.*AROUND.*ONCE/],
			['AncientTomb', 'AncientTomb_EventScript_CaveEntranceMiddle', /LIGHT.*CENTER/],
			['Hoenn2_AncientTomb', 'AncientTomb_EventScript_CaveEntranceSide', /LIGHT.*CENTER/],
			['MtEmber_RubyPath_B5F', 'MtEmber_RubyPath_B5F_EventScript_BrailleMessage', /^ALL THINGS.*MATTER.*DREAM ON/],
			['SixIsland_RuinValley', 'SixIsland_RuinValley_EventScript_DottedHoleDoor', /CUT$/],
			['SixIsland_DottedHole_B1F', 'SixIsland_DottedHole_B1F_EventScript_BrailleUp', /^UP$/],
			['SixIsland_DottedHole_B2F', 'SixIsland_DottedHole_B2F_EventScript_BrailleLeft', /^LEFT$/],
			['SixIsland_DottedHole_B3F', 'SixIsland_DottedHole_B3F_EventScript_BrailleRight', /^RIGHT$/],
			['SixIsland_DottedHole_B4F', 'SixIsland_DottedHole_B4F_EventScript_BrailleDown', /^DOWN$/],
			['SixIsland_DottedHole_SapphireRoom', 'SixIsland_DottedHole_SapphireRoom_EventScript_BrailleMessage', /BRING TWO.*STONES.*RED.*BLUE/],
			['MtEmber_RubyPath_B4F', 'MtEmber_RubyPath_B4F_EventScript_BrailleABC', /^A A B B C C$/],
		];
		for (const [map, label, says, shot] of walls) {
			const got = (await readWall(page, map, label, shot)).join(' ');
			A(/[\u2801-\u28ff]/.test(got) && says.test(spell(got)), `${label.replace('_EventScript_', ': ')} reads "${spell(got)}"`, got);
		}
		await done(page, 'at the walls');
	});
} catch (e) { A(false, 'harness: ' + e.message, e.stack); }
finally { await browser?.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
