// weather_test.mjs — the sky over the overworld (ow_weather.js): which weather a map, a mark on the ground, a script and
// the day bring, what is drawn for it, what a battle there gets, and that it survives a reload.
//   node overworld/tests/weather_test.mjs
// Six routes had weather by a hand-made table; SNOWPOINT had no snow and MT. PYRE no fog, HOENN's rain and ash began and
// ended with the map instead of where the game marks it, and a desert battle got a weather the engine did not know.
import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import puppeteer from 'puppeteer-core';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const PORT = 8889;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif' };
const STATE = { username: 'wx', friendCode: 'WX0000', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

function startServer() {
	const server = http.createServer((req, res) => {
		const u = decodeURIComponent(req.url.split('?')[0]);
		if (u === '/api/mp') { res.writeHead(200, { 'content-type': 'application/json' }); res.end(JSON.stringify({ ok: true, state: STATE, friends: [], challenges: [], match: null, presence: null })); return; }
		const f = u.endsWith('/') ? u + 'index.html' : u;
		fs.readFile(path.join(ROOT, f), (e, d) => { if (e) { res.writeHead(404); res.end('nf'); return; } res.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); res.end(d); });
	});
	return new Promise(r => server.listen(PORT, () => r(server)));
}
async function waitFor(fn, ms) { const t0 = Date.now(); while (Date.now() - t0 < ms) { try { const v = await fn(); if (v) return v; } catch { } await sleep(120); } return false; }

async function bootMap(browser, map) {
	const page = await browser.newPage();
	await page.setViewport({ width: 960, height: 640, deviceScaleFactor: 1 });
	await page.evaluateOnNewDocument(st => {
		localStorage.setItem('magepunk_mp_token_v1', 'wx');
		localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_region', 'hoenn');
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, intro_started: true, story_seeded: true, FLAG_ADVENTURE_STARTED: true, FLAG_GOT_FIRST_POKEMON: true, FLAG_SYS_POKEDEX_GET: true }, vars: {} }));
		localStorage.setItem('magepunk_party_v1', JSON.stringify([{ speciesId: 'mudkip', name: 'MUDKIP', level: 14, gender: 'M', ability: 'Torrent', types: ['Water'], ivs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 }, stats: { hp: 45, atk: 30, def: 28, spa: 32, spd: 30, spe: 34 }, maxHP: 45, curHP: 45, exp: 2744, num: 258, sprite: 'mudkip.png', moves: [{ id: 'tackle', name: 'Tackle', pp: 35, maxPp: 35 }] }]));
	}, STATE);
	await page.goto(`http://localhost:${PORT}/overworld/index.html?map=${map}`, { waitUntil: 'domcontentloaded' });
	const ok = await waitFor(() => page.evaluate(() => !!(window.__ow && window.__ow.world?.current?.layout && window.__ow.weatherFx)), 30000);
	if (!ok) return { page, ok: false };
	for (let i = 0; i < 20; i++) { const b = await page.evaluate(() => { if (window.__ow.dialog.blocking) { window.__ow.dialog.key('z'); return true; } return false; }); if (!b) break; await sleep(150); }
	await sleep(1000); // let the particle system spin up
	return { page, ok: true };
}

// go there, let the map's scripts and the fade have their say, and read the sky
const go = (page, map, x, y) => page.evaluate(async (m, a, b) => { const o = window.__ow; if (o.dialog.blocking) o.dialog.close?.(); await o.moveToMap(m, a, b); }, map, x, y);
const sky = page => page.evaluate(() => ({ sky: window.__ow.mapWeatherNow(), battle: window.__ow.battleWeatherNow(), type: window.__ow.weatherFx.type, parts: window.__ow.weatherFx.parts.length }));
// stand on a tile as a step would leave you there
const stepOn = (page, x, y) => page.evaluate((a, b) => { window.__ow.player.setTile(a, b); window.__ow.checkCoordTrigger(); return window.__ow.mapWeatherNow(); }, x, y);
// the clock, `n` days into the four-day cycle
const setDay = (page, n) => page.evaluate(async d => {
	const T = await import('/overworld/time_events.js');
	window.__now = window.__now || Date.now; const real = window.__now.bind(Date);
	const off = (((d - T.localDay(real())) % 4) + 4) % 4;
	Date.now = () => real() + off * 86400000;
}, n);

(async () => {
	const server = await startServer();
	const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl'] });
	const errs = [];
	try {
		const { page, ok } = await bootMap(browser, 'Route101');
		page.on('pageerror', e => errs.push(e.message));
		A(ok, 'Route101 (clear): booted');
		{ const r = await sky(page); A(!r.sky && !r.type, 'Route101: no weather on a clear route', JSON.stringify(r)); }

		// ---- a map's own weather, what it looks like and what a battle there gets
		const OWN = [
			['SinnohSnowpointCity', 'snow', 'hail'], ['SinnohRoute217', 'snow', 'hail'], ['SinnohRoute212_South', 'rain', 'rain'],
			['SinnohRoute228', 'sandstorm', 'sand'], ['SinnohRoute229', 'clouds', null], ['MtPyre_Summit', 'fog', null], ['PokemonTower_5F', 'fog', null],
			['MtChimney', 'ash', null], ['Underwater_Route124', 'bubbles', null], ['PetalburgWoods', 'shade', null], ['SilverCaveOutside', 'hail', 'hail'],
		];
		for (const [map, look, fight] of OWN) {
			await go(page, map);
			const r = (await waitFor(async () => { const q = await sky(page); return q.type === look && q; }, 6000)) || await sky(page);
			A(r.sky === look && r.type === look && r.battle === fight, `${map}: ${look}, and ${fight || 'no weather'} in a battle`, JSON.stringify(r));
		}

		// ---- the particles live, and move
		await go(page, 'SinnohSnowpointCity'); await sleep(1200);
		const moved = await page.evaluate(async () => {
			const p0 = window.__ow.weatherFx.parts.slice(0, 5).map(p => p.y);
			await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
			return p0.length === 5 && p0.some((y, i) => Math.abs(y - window.__ow.weatherFx.parts[i].y) > 0.01);
		});
		A(moved, 'the snow falls');
		await go(page, 'SinnohSnowpointCity_Mart');
		A(!(await sky(page)).sky, 'and none of it falls indoors');

		// ---- the marks on the ground (coord_events of type 'weather')
		await go(page, 'Route113', 5, 12);
		A((await sky(page)).sky === null, 'ROUTE 113: clear at its west end');
		A(await stepOn(page, 19, 12) === 'ash', 'ROUTE 113: ash from x=19 on');
		A(await stepOn(page, 14, 12) === null, 'ROUTE 113: and clear again on the way back');
		await go(page, 'Route113', 50, 10);
		A((await sky(page)).sky === 'ash', 'ROUTE 113: arriving in the middle of it, ash (CheckSetAshWeather)');
		await go(page, 'Route120', 28, 40);
		A((await sky(page)).sky === 'rain', 'ROUTE 120: rain in the middle', JSON.stringify(await page.evaluate(() => [window.__ow.player.tx, window.__ow.player.ty, window.__ow.S?.sky])));
		A(await stepOn(page, 36, 63) === 'clouds', 'ROUTE 120: cloud at the south');
		await go(page, 'Route120', 28, 8);
		A((await sky(page)).sky === null, 'ROUTE 120: clear at the north');

		// ---- scripts: ROUTE 111's desert, MT. PYRE's fog, SOOTOPOLIS under the downpour
		await go(page, 'Route111', 20, 120);
		A((await sky(page)).sky === null, 'ROUTE 111: clear by MAUVILLE');
		await go(page, 'Route111', 20, 60);
		{ const r = await sky(page); A(r.sky === 'sandstorm' && r.battle === 'sand', 'ROUTE 111: a sandstorm in the desert', JSON.stringify(r)); }
		const trig = await page.evaluate(() => { const e = window.__ow.world.current.map.coord_events; const at = n => e.find(q => q.script === `Route111_EventScript_${n}Trigger`); return [at('Sun'), at('Sandstorm')].map(q => [+q.x, +q.y]); });
		A(await stepOn(page, ...trig[0]) === null, 'ROUTE 111: over the line out of the desert, clear');
		A(await stepOn(page, ...trig[1]) === 'sandstorm', 'ROUTE 111: and back in, sand');
		await go(page, 'MtPyre_Exterior', 20, 5);
		A((await sky(page)).sky === 'fog', 'MT. PYRE: fog on the way down from the summit');
		await go(page, 'MtPyre_Exterior', 20, 30);
		A((await sky(page)).sky === null, 'MT. PYRE: none at its foot');

		// ---- the four-day cycles
		const cycle = [];
		for (let d = 0; d < 4; d++) { await setDay(page, d); await go(page, 'Route119', 20, 60); cycle.push(await stepOn(page, 29, 13)); }
		A(JSON.stringify(cycle) === JSON.stringify([null, 'rain', 'storm', 'rain']), 'ROUTE 119: clear, rain, thunder, rain, a day each', JSON.stringify(cycle));
		A(await stepOn(page, 35, 8) === null, 'ROUTE 119: clear by FORTREE whatever the day');
		await setDay(page, 2);
		await go(page, 'Route119_WeatherInstitute_1F');
		await page.evaluate(async () => { const w = window.__ow; w.world.lastWarpSource = { name: w.world.current.name, tx: 1, ty: 1, mapType: 'MAP_TYPE_INDOOR' }; });
		await go(page, 'Route119', 6, 33);
		A((await sky(page)).sky === 'storm', 'ROUTE 119: out of the WEATHER INSTITUTE into the rain belt');

		// ---- the looks: each sky laid over plain grey, and measured
		const look = async (map, x, y, name) => {
			await go(page, map, x, y); if (name) await page.evaluate(n => window.__ow.setSky(n), name);
			await waitFor(() => page.evaluate(() => { const f = window.__ow.weatherFx; return f.type === window.__ow.mapWeatherNow() && f.fade === 1; }), 8000);
			return page.evaluate(async () => {
				const { drawWeather } = await import('/overworld/ow_render.js'), parts = window.__ow.weatherFx.parts.splice(0);   // (no bubbles: the water itself)
				const W = 240, H = 160, c = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = c.getContext('2d');
				g.fillStyle = '#969696'; g.fillRect(0, 0, W, H); drawWeather(g); window.__ow.weatherFx.parts.push(...parts);
				const d = g.getImageData(0, 0, W, H).data; let r = 0, b = 0, lo = 255, hi = 0, step = 0;
				for (let i = 0; i < d.length; i += 4) { r += d[i]; b += d[i + 2]; lo = Math.min(lo, d[i]); hi = Math.max(hi, d[i]); if ((i / 4) % W) step = Math.max(step, Math.abs(d[i] - d[i - 4])); }
				return { red: Math.round(r / W / H), blue: Math.round(b / W / H), lo, hi, step };
			});
		};
		const sea = await look('Underwater_Route124', 20, 20), fog = await look('MtPyre_Exterior', 20, 5), cloud = await look('Route120', 28, 70, 'WEATHER_SUNNY_CLOUDS');
		A(sea.blue - sea.red > 40 && sea.red > 40, 'under water everything is the blue of the sea, and can still be made out', JSON.stringify(sea));
		A(fog.hi - fog.lo > 15 && fog.step <= 6, 'fog: one shade runs into the next, no contour lines', JSON.stringify(fog));
		A(cloud.hi - cloud.lo > 70, 'clouds stand out, their shadow under them', JSON.stringify(cloud));

		// ---- battle
		await go(page, 'Route111', 20, 60);
		await page.evaluate(() => { window.__ow.startWildBattle({ id: 'sandshrew', level: 10 }, false); });
		const fought = await waitFor(() => page.evaluate(() => { const w = window.__ow.battle.active?.weather; return w && { kind: w.kind, forever: w.turns === Infinity }; }), 8000);
		A(fought?.kind === 'sand' && fought.forever, "a battle in the desert is fought in the engine's own sandstorm, so it hurts and it helps", JSON.stringify(fought));
		await page.close();

		// ---- a reload in the rain is in the rain
		{
			// (its own storage: the battle above is saved, and would be resumed)
			const { page: p2 } = await bootMap(await browser.createBrowserContext(), 'Route120&x=28&y=40');
			await p2.evaluate(async () => { await window.__ow.moveToMap('Route120', 28, 8); window.__ow.setSky('WEATHER_RAIN'); });
			await p2.goto(`http://localhost:${PORT}/overworld/index.html`, { waitUntil: 'domcontentloaded' });
			await waitFor(() => p2.evaluate(() => !!window.__ow?.weatherFx?.type), 30000);
			const r = await p2.evaluate(() => ({ map: window.__ow.world.current.name, sky: window.__ow.mapWeatherNow(), type: window.__ow.weatherFx.type }));
			A(r.map === 'Route120' && r.sky === 'rain' && r.type === 'rain', 'the saved sky stands after a reload', JSON.stringify(r));
			// the WEATHER FX setting
			await p2.evaluate(async () => { (await import('/overworld/settings.js')).set('weather', false); });
			// (the page is moments old: a slow machine may not draw a frame for a while)
			const off = await waitFor(() => p2.evaluate(() => window.__ow.weatherFx.type === null), 8000);
			A(off, 'WEATHER FX = OFF clears it', JSON.stringify(await p2.evaluate(async () => { const o = window.__ow, g = o.gateReport(); return { type: o.weatherFx.type, on: (await import('/overworld/settings.js')).get('weather'), sinceDrawn: performance.now() - o.weatherFx.last, frames: g.tick, by: g.blockedBy }; })));
			await p2.close();
		}
		A(!errs.length, 'no page errors', errs.slice(0, 3).join(' | '));
	} catch (e) { A(false, 'harness crashed: ' + e.message); console.error(e); }
	finally { await browser.close(); server.close(); }
	console.log(`\n${pass} passed, ${fail} failed`);
	process.exit(fail ? 1 : 0);
})();
