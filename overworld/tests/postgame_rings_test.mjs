// postgame_rings_test.mjs — the legendaries with no region of their own come through HOOPA's rings, and only once the
// full game is won (owner, 2026-12-28: "The full game is completed after Sinnoh").
//
//   1. JohKanto's Champion finds no legend at the bottom of Mt Moon, and no scene plays outdoors
//   2. SINNOH's crown: HOOPA lets go of the rings, once, on the next step outdoors
//   3. the legend stands in its ring (drawn), and the battle is 1 level over the strongest of your team; the mightiest are 2 over
//   4. a hand-placed legend keeps its own rule (never under its own level)
//   5. the account's roster of legendaries counts SINNOH's own, met by its scripts
//
// Covers: overworld/ow_rings.js, overworld/legendaries_postgame.js, overworld/ow_legendaries.js, overworld/ow_postgame.js
//   node overworld/tests/postgame_rings_test.mjs            (SHOTS=<dir> saves pictures)
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || [
	'C:/Program Files/Google/Chrome/Application/chrome.exe',
	'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
	'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].find(p => fs.existsSync(p));
const PORT = 9277;
const STATE = { username: 'rings', friendCode: 'RINGS1', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const PARTY = [{
	speciesId: 'lapras', name: 'A', level: 90, gender: 'M', friend: 70, types: ['Water', 'Ice'],
	ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 },
	stats: { hp: 300, atk: 150, def: 150, spa: 150, spd: 150, spe: 150 }, maxHP: 300, curHP: 300,
	exp: 700000, moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }], sprite: 's131.png', num: 131,
}];
const all = ids => Object.fromEntries(ids.map(i => [i, true]));
const BADGES = {
	badges: {
		JOHTO: all(['zephyr', 'hive', 'plain', 'fog', 'storm', 'mineral', 'glacier', 'rising']),
		KANTO: all(['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth']),
		HOENN: all(['stone', 'knuckle', 'dynamo', 'heat', 'balance', 'feather', 'mind', 'rain']),
		JOHKANTO: all(['boulder', 'cascade', 'thunder', 'rainbow', 'soul', 'marsh', 'volcano', 'earth']),
	},
	champion: { JOHTO: true, KANTO: true, HOENN: true, JOHKANTO: true },
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

const server = http.createServer(async (req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u === '/api/mp') {
		let raw = ''; for await (const c of req) raw += c;
		res.writeHead(200, { 'content-type': 'application/json' });
		let b = {}; try { b = JSON.parse(raw || '{}'); } catch (e) {}
		if (b.action === 'ow-load') return res.end(JSON.stringify({ ow: null }));
		if (b.action === 'ow-save') return res.end(JSON.stringify({ ok: true }));
		return res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [] }));
	}
	fs.readFile(path.join(ROOT, u), (e, d) => {
		if (e) { res.writeHead(404); res.end('nf'); return; }
		const t = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png' }[path.extname(u)] || 'application/octet-stream';
		res.writeHead(200, { 'content-type': t }); res.end(d);
	});
});
await new Promise(r => server.listen(PORT, r));

let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader'] });
	const page = await browser.newPage();
	await page.setViewport({ width: 960, height: 720 });
	const errors = []; page.on('pageerror', e => errors.push(String(e.message)));
	await page.evaluateOnNewDocument((st, party, badges) => {
		if (localStorage.getItem('magepunk_mp_token_v1')) return;
		localStorage.setItem('magepunk_mp_token_v1', 't');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_settings', JSON.stringify({ textSpeed: 'instant', battleAnim: 'off' }));
		localStorage.setItem('magepunk_party_v1', JSON.stringify(party));
		localStorage.setItem('magepunk_region', 'JOHTO');
		localStorage.setItem('magepunk_badges_v1', JSON.stringify(badges));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true, beat_red: true, villain_kanto_hideout: true, villain_kanto_silph: true, villain_johto_slowpoke: true, villain_johto_hq: true, villain_hoenn_hideout: true, villain_hoenn_climax: true }, vars: {} }));
	}, STATE, PARTY, BADGES);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=NewBarkTown`, { waitUntil: 'domcontentloaded' });
	for (let i = 0; i < 300 && !(await page.evaluate(() => !!(window.__ow?.battle?.data && window.__ow.world.current)).catch(() => false)); i++) await sleep(100);
	await sleep(1000);
	// a real step, there and back, whichever way is open; then what is on screen
	// (a slow machine may draw too few frames in 330 ms for the player to set off: then every way is tried again)
	const step = async () => {
		for (let round = 0; round < 6; round++) for (const k of ['ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowUp']) {
			const at = await page.evaluate(() => [window.__ow.player.tx, window.__ow.player.ty].join());
			await page.keyboard.down(k); await sleep(330 + 200 * round); await page.keyboard.up(k); await sleep(300);
			if (await page.evaluate(a => [window.__ow.player.tx, window.__ow.player.ty].join() !== a || window.__ow.cutscene.blocking, at)) return;
		}
	};
	const saying = () => page.evaluate(() => window.__ow.cutscene.blocking ? (window.__ow.dialog.pages || []).flat(3).join(' ') : '');
	const go = map => page.evaluate(async m => { await window.__ow.moveToMap(m); }, map).then(() => sleep(700));
	const here = () => page.evaluate(() => window.__ow.legendariesHere().map(e => e.species).join());

	// ===== 1 =====
	await step();
	A(!/ring/.test(await saying()), "1. with four crowns no scene plays: SINNOH is not won", await saying());
	await go('MagmaHideout_4F');
	A(await here() === '', '1. ...and nothing waits in the MAGMA HIDEOUT', await here());

	// ===== 2 =====
	await page.evaluate(() => window.__ow.Badges.crown('SINNOH'));
	await step();
	A(!/ring/.test(await saying()), '2. SINNOH is won, but this is a cave: the sky has to be over you', await saying());
	await go('NewBarkTown');
	await step();
	let told = '';
	for (let i = 0; i < 60 && !(await saying()); i++) await sleep(100);   // the scene opens on the step's landing
	for (let i = 0; i < 40; i++) {
		const t = await saying(); if (!t && told) break;
		if (t && !told.includes(t)) told += t + ' ';
		if (i === 1 && process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'rings-scene.png') });
		await page.keyboard.press('KeyZ'); await sleep(160);
	}
	A(/golden ring/.test(told) && /HOOPA let go of the rings/.test(told), '2. the first step under open sky: HOOPA lets go of the rings', told.slice(0, 200));
	await step(); await step();
	A(!(await saying()), '2. ...once', await saying());

	// ===== 3 =====
	await go('SlowpokeWellB1F');
	A(await here() === '', '3. SLOWPOKE WELL had VIRIZION\'s ring: she lives in UNOVA now', await here());
	const gone = [];   // KALOS's five live in KALOS now: kalos_legends_test.mjs
	for (const [m, x, y] of [['MtMoon_B2F', 24, 38], ['RockTunnel_B1F', 1, 38], ['RockTunnel_1F', 34, 19], ['PokemonMansion_1F', 24, 23], ['GoldenrodGym', 11, 3]]) {
		await go(m);
		gone.push(await page.evaluate((X, Y) => { const O = window.__ow; O.player.setTile(X, Y); O.checkLegendaryTrigger?.(); return O.legendariesHere().length || O.battle.blocking || O.dialog.blocking; }, x, y));
	}
	A(gone.length === 5 && gone.every(g => !g), "3. ...and the five caves that had KALOS's rings are empty", JSON.stringify(gone));
	A(await page.evaluate(() => import('./legendaries_postgame.js').then(m => !m.POSTGAME_LEGENDS.MAP_MT_MOON_1F)), "3. MT MOON had ALOLA's GUZZLORD: he lives there now, alola_legends_test.mjs");
	A(await page.evaluate(() => import('./legendaries_postgame.js').then(m => !m.POSTGAME_LEGENDS.MAP_MAGMA_HIDEOUT_1F && !m.POSTGAME_LEGENDS.MAP_MAGMA_HIDEOUT_2F_2R && m.POSTGAME_LEGENDS.MAP_SILVER_CAVE_ROOM_2.species === 'zamazenta')), '3. ZARUDE lives in GALAR now, galar_legends_test.mjs, and ENAMORUS in HISUI, hisui_legends_test.mjs; ZAMAZENTA keeps its ring');
	A(await page.evaluate(() => import('./legendaries_postgame.js').then(m => Object.keys(m.POSTGAME_LEGENDS).length === 4)), "3. PALDEA's twenty-seven live in PALDEA now, paldea_legends_test.mjs: four rings are left");
	await go('SilverCaveRoom2');
	A(await here() === 'zamazenta', '3. ZAMAZENTA waits in the SILVER CAVE', await here());
	const drawn = await page.evaluate(async () => {
		const O = window.__ow, R = await import('./ow_rings.js');
		const e = O.legendariesHere()[0];
		O.player.setTile(e.x + 2, e.y); await new Promise(r => setTimeout(r, 900));
		const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
		R.drawRing(g, 1, 2, 0, 0);
		const d = g.getImageData(0, 0, 64, 64).data; let gold = 0, sky = 0;
		for (let i = 0; i < d.length; i += 4) if (d[i + 3]) { if (d[i] > 150 && d[i + 2] < 100) gold++; else if (d[i + 2] > d[i + 1] + 20) sky++; }
		return { gold, sky };
	});
	A(drawn.gold > 150 && drawn.sky > 200, '3. its ring is drawn: gold, with another sky inside', JSON.stringify(drawn));
	if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, 'rings-zamazenta.png') });
	const lv = await page.evaluate(async () => {
		const O = window.__ow, b = O.battle, out = {};
		const start = b.start; b.start = (p, sp, level) => { out[sp] = level; };
		const fight = e => { O.startLegendaryBattle(e); for (let i = 0; i < 40 && O.dialog.blocking; i++) O.dialog.key('z'); };
		const T = O.LEGENDARY_ENCOUNTERS;
		fight(T.MAP_SILVER_CAVE_ROOM_2); fight({ ...T.MAP_SILVER_CAVE_ROOM_2, species: 'eternatus', dex: 890, over: 2 });   // (none of the mightiest has a ring any more: ETERNATUS lives in GALAR)
		fight(T.MAP_MARINE_CAVE_END);                        // hand-placed, Lv70
		O.party[0].level = 500; fight(T.MAP_SEVEN_ISLAND_SEVAULT_CANYON);   // nothing passes the last level
		O.party[0].level = 20; fight(T.MAP_POWER_PLANT);     // hand-placed, Lv50: never down
		O.party[0].level = 90; b.start = start;
		return out;
	});
	A(lv.zamazenta === 91 && lv.eternatus === 92 && lv.hoopa === 500, '3. they come 1 over the strongest of your team (Lv90: 91), the mightiest 2 (92), and never past the last level', JSON.stringify(lv));

	// ===== 4 =====
	A(lv.kyogre === 90 && lv.zapdos === 50, "4. a region's own legend meets your strongest, and is never under its own level", JSON.stringify(lv));

	// ===== 5 =====
	const ros = await page.evaluate(async () => {
		const Dex = await import('./pokedex.js'), P = await import('./ow_postgame.js'), S = await import('./ow_saves.js');
		const before = P.legendStats(); for (const s of ['arceus', 'mesprit']) Dex.markCaught(s);
		return { roster: P.legendRoster(), before, after: P.legendStats(), sum: S.overworldSummary().legends };
	});
	A(ros.after.caught === ros.before.caught + 2 && ros.sum.includes('arceus') && ros.sum.includes('mesprit'),
		"5. SINNOH's ARCEUS and MESPRIT count in the hunt and on the account", JSON.stringify(ros));

	A(['raikou', 'entei', 'suicune', 'latias', 'latios'].every(s => ros.roster.includes(s)) && ros.roster.every(Boolean),
		'5. ...and so do the ones who share a map (the three beasts, LATIAS and LATIOS)', String(ros.roster.length));

	A(errors.length === 0, 'no page errors', JSON.stringify(errors.slice(0, 3)));
} catch (e) {
	A(false, 'harness crashed: ' + e.message, String(e.stack).split('\n').slice(1, 3).join(' <- '));
} finally {
	if (browser) await browser.close().catch(() => {});
	server.close();
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
