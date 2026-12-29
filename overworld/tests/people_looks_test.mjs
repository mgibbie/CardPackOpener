// EVERYBODY LOOKS LIKE THEMSELVES (2026-12-29): seventy kinds of people had no picture and drew as the same man, or as the
// same cooltrainer when they battled: MAXIE, ARCHIE, HOENN's Elite Four, the rivals, WALLY, eight of JOHTO's gym leaders,
// its Elite Four, KURT, every sage. This walks every object on every map the way npcs.js and trainers.js do and fails if
// one falls back to the man, or if a picture named is not there. Then a browser stands in three of those rooms.
import fs from 'fs';
import path from 'path';
import http from 'http';
import { fileURLToPath, pathToFileURL } from 'url';
const OW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), ROOT = path.resolve(OW, '..');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); } };
globalThis.localStorage ??= { getItem: () => null, setItem() {}, removeItem() {} };
const imp = f => import(pathToFileURL(path.join(OW, f)).href);
const T = await imp('trainers.js'), N = await imp('npcs.js'), I = await imp('items.js'), L = await imp('people_looks.js'), Daycare = await imp('daycare.js');
const J = f => JSON.parse(fs.readFileSync(path.join(OW, f), 'utf8'));
const gfx = J('data/gfx_map.json'), people = new Set(fs.readdirSync(path.join(OW, 'data/people'))), mons = new Set(fs.readdirSync(path.join(OW, 'data/pokemon_ow')));
const size = f => { const b = fs.readFileSync(path.join(OW, f)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const npcs = new N.NPCs({}, null); npcs.owSpecies = new Set(J('pokemon_ow_index.json'));

// the props npcs.js leaves out, read from npcs.js itself so the two cannot drift
const PROP = new RegExp(/if \([^\n]*?\/(POKEDEX\|TRUCK[^/]*)\/\.test\(look/.exec(fs.readFileSync(path.join(OW, 'npcs.js'), 'utf8'))[1]);
// -> the picture one object draws with, null where it is not drawn as a person or a POKéMON, or '?...' for a stranger
function pictureOf(ev, mapId) {
	const trainer = T.isTrainerEvent(ev);
	if (!trainer && I.itemsOwns(ev.graphics_id)) return null;
	const look = L.lookId(ev, mapId);
	if (look === null) return null;
	if (!trainer) {
		if (L.THINGS[look]) return L.THINGS[look][0];
		if (/TRICK_HOUSE_STATUE$/.test(look) || PROP.test(look)) return null;
		const s = npcs.speciesOf(look);
		if (s) return `data/pokemon_ow/${s}.png`;
		if (/_DAY_CARE_MON_/.test(ev.graphics_id)) return null;
	}
	if (T.hasExtraArt(look)) return T.spritePath(look, trainer);
	const file = T.peopleFile(gfx, look);
	return people.has(file) ? `data/people/${file}` : '?' + look;
}
const maps = fs.readdirSync(path.join(OW, 'data/maps')).filter(f => f.endsWith('_map.json')).map(f => J('data/maps/' + f));
// UNOVA's seven who change their looks (npcs.js objectGfx): the look they start with, and every one a script gives them
const { UNOVA_INIT_VARS } = await imp('unova_init_events.js'), dressed = {};
for (const [v, g] of Object.entries(UNOVA_INIT_VARS)) (dressed[v.replace('VAR_OBJ_GFX_ID_', 'OBJ_EVENT_GFX_VAR_')] ??= new Set()).add(g);
for (const f of fs.readdirSync(path.join(OW, 'data/scripts')).filter(f => f.startsWith('Unova')))
	for (const [, n, g] of fs.readFileSync(path.join(OW, 'data/scripts', f), 'utf8').matchAll(/"var":s*"VAR_OBJ_GFX_ID_(UNd)",s*"value":s*"(w+)"/g)) dressed['OBJ_EVENT_GFX_VAR_' + n].add(g);
const wears = ev => (dressed[ev.graphics_id] ? [...dressed[ev.graphics_id]].map(graphics_id => ({ ...ev, graphics_id })) : [ev]);
const strangers = {}, missing = new Set(), by = {};
let seen = 0;
for (const m of maps) for (const ev of (m.object_events || []).flatMap(wears)) {
	// '0' and the invisible ones are places a script talks from, not people
	if (!ev.graphics_id || ev.graphics_id === '0' || /INVISIBLE/.test(ev.movement_type || '')) continue;
	const p = pictureOf(ev, m.id);
	if (!p) continue;
	seen++;
	if (p[0] === '?') (strangers[p.slice(1)] ??= []).push(m.id); else if (!fs.existsSync(path.join(OW, p))) missing.add(p);
	(by[m.id] ??= []).push([ev, p.replace(/^.*\//, '').replace('.png', '')]);
}
A(seen > 7000 && !Object.keys(strangers).length, `none of the ${seen} people and POKéMON on ${maps.length} maps is a stranger`, strangers);
A(!missing.size, 'every picture they ask for is there', [...missing]);
for (const id of L.EXTRA_ART) {
	const f = T.spritePath(id, false), [w, h] = size(f);
	if (h < 16 || w < 16 || w % 16) A(false, `${f} is a row of 16-wide frames`, [w, h]);
}
A(Object.values(T.GFX_ALIAS).every(f => people.has(f)), 'every borrowed picture is a real file', Object.entries(T.GFX_ALIAS).filter(([, f]) => !people.has(f)));

const at = (map, script) => (by['MAP_' + map] || []).filter(([ev]) => (ev.script || '') === script || ev.flag === script).map(([, p]) => p).join();
for (const [map, script, want] of [
	['VIOLET_GYM', 'VioletGymFalknerScript', 'falkner'], ['OLIVINE_GYM', 'OlivineGymJasmineScript', 'sinnoh_jasmine'], ['SILVER_CAVE_ROOM_3', 'Red', 'red_normal'],
	['EVER_GRANDE_CITY_DRAKES_ROOM', 'EverGrandeCity_DrakesRoom_EventScript_Drake', 'drake'], ['MT_CHIMNEY', 'MtChimney_EventScript_Maxie', 'maxie'],
	['BURNED_TOWER_1F', 'BurnedTower1FEusineScript', 'eusine'], ['ROUTE_40', 'TrainerSwimmermSimon', 'swimmer_m_water'], ['ROUTE_37', 'TrainerTwinsAnnandanne1', 'little_girl'],
	['ILEX_FOREST', 'IlexForestFarfetchdScript', 'farfetchd'], ['ROUTE_30', 'EVENT_ROUTE_30_BATTLE', 'youngster,rattata,pidgey'], ['OLIVINE_LIGHTHOUSE_6F', 'OlivineLighthouseAmphy', 'ampharos'],
	['UNION_CAVE_B2F', 'UnionCaveLapras', 'lapras'], ['CHARCOAL_KILN', 'CharcoalKilnFarfetchd', 'farfetchd'], ['JOHKANTO_VERMILION_CITY', 'VermilionSnorlax', 'snorlax'],
	['JOHKANTO_CERULEAN_TRADE_SPEECH_HOUSE', 'CeruleanTradeSpeechHouseRhydonScript', 'kangaskhan'], ['TEAM_ROCKET_BASE_B2F', 'RocketElectrode1', 'electrode'],
	['DANCE_THEATER', 'DanceTheaterRhydon', 'rhydon'], ['MT_EMBER_RUBY_PATH_B5F', 'MtEmber_RubyPath_B5F_EventScript_Ruby', 'ruby'], ['ROUTE_36', 'SudowoodoScript', 'sudowoodo'],
]) { const got = at(map, script); A(got === want, `${map}: ${script} is ${want}`, got); }
const pen = n => pictureOf({ graphics_id: 'OBJ_EVENT_GFX_DAY_CARE_MON_' + n }, 'MAP_ROUTE_34');
Daycare.get().slots[0] = null; Daycare.get().slots[1] = { speciesId: 'mareep' };
A(pen(1) === null && pen(2) === 'data/pokemon_ow/mareep.png', "ROUTE 34's pens hold what you left at the DAY CARE, and nothing when you left nothing", [pen(1), pen(2)]);
const bare = Object.entries(J('data/species_battle.json')).find(([id, d]) => d.num <= 0 && !npcs.speciesOf(`SPECIES(${id.toUpperCase()})`))[0];
Daycare.get().slots[1] = { speciesId: bare };
A(bare && pen(2) === null, `...and never a man where a fakemon (${bare}) has no picture to stand there with`, pen(2));
Daycare.get().slots[1] = null;

// ---------- in the game ----------
const puppeteer = (await import('puppeteer-core')).default;
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png' };
const STATE = { username: 'looks', friendCode: 'LOOKS', decks: [], collection: {}, packs: 0, packInbox: 0, stats: { runs: 0, wins: 0 } };
const server = http.createServer((req, res) => {
	const u = decodeURIComponent(req.url.split('?')[0]);
	if (u.startsWith('/api/')) { res.setHeader('content-type', 'application/json'); return res.end(JSON.stringify({ ok: true, ow: null, state: STATE, friends: [], challenges: [] })); }
	const f = path.join(ROOT, u.endsWith('/') ? u + 'index.html' : u);
	if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.statusCode = 404; return res.end(); }
	res.setHeader('content-type', MIME[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/overworld/index.html`;
let browser;
try {
	browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', protocolTimeout: 240000, args: ['--no-sandbox', '--enable-unsafe-swiftshader', '--mute-audio'] });
	const page = await browser.newPage(); await page.setViewport({ width: 960, height: 640 });
	page.on('pageerror', e => console.log('PAGE:', e.message));
	await page.evaluateOnNewDocument(st => {
		localStorage.setItem('magepunk_region', 'KANTO'); localStorage.setItem('magepunk_badges_v1', '{"badges":{},"champion":{}}');
		localStorage.setItem('magepunk_mp_token_v1', 't'); localStorage.setItem('magepunk_mp_state_v1', JSON.stringify(st));
		localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_done: true, story_seeded: true, intro_started: true, intro_greeted: true }, vars: {} }));
	}, STATE);
	for (const [map, x, y, id, want] of [
		['OlivineLighthouse6F', 8, 10, /MONSTER/, 'ampharos'], ['JohKantoVermilionCity', 33, 12, /BIG_SNORLAX/, 'snorlax'],
		['MtEmber_RubyPath_B5F', 5, 7, /RUBY/, 'ruby'], ['EverGrandeCity_DrakesRoom', 6, 9, /DRAKE/, 'drake'], ['VioletGym', 5, 5, /FALKNER/, 'falkner'],
	]) {
		const m = J(`data/maps/${map}_map.json`);
		await page.goto(`${base}?map=${map}&x=${x}&y=${y}&nosync=1`, { waitUntil: 'domcontentloaded' });
		await page.waitForFunction(n => window.__ow?.battle?.data && window.__ow.world?.current?.map?.id === n && !window.__ow.S?.loading && window.__ow.npcs?.list, { timeout: 90000 }, m.id);
		await new Promise(r => setTimeout(r, 800));
		const got = await page.evaluate(src => { const o = window.__ow, r = new RegExp(src), n = [...o.npcs.list, ...o.trainers.list].find(n => r.test(n.ev?.graphics_id || '')); return n && (n.img?.dataset?.src || n.img?.src || '').replace(/^.*\//, '').replace(/\.png.*$/, ''); }, id.source);
		A(got === want, `${m.name}: ${want} stands there`, got);
		if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, `looks_${want}.png`) });
	}
} catch (e) { A(false, 'browser part', String(e.stack || e)); } finally { await browser?.close(); server.close(); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
