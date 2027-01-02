// kalos_engine_test.mjs — KALOS opened: everything the engine does for it, on its real maps, scripts and teams.
//   * the S.S. ANNE there and back, the first step ashore, and how the list reads with seven regions
//   * the NEXT line (alone, and beside UNOVA in either order), the quest log, the badge page, the fly page, the dex page
//   * where you wake up; a friend is no way in; its HALL OF FAME crowns KALOS and nobody else
//   * names, music, signs read from the tile you stand on, doors to the north, scenes on doorsteps and map edges
//   * who Mega Evolves, and when; INVER's four teams
// No browser: the game boots in node, on a page that is only a stand-in.
//   node overworld/tests/kalos_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OW = path.resolve(HERE, '..'), D = path.join(OW, 'data');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra !== undefined ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));

// ===== the page that is not there =====
const el = () => new Proxy(function () {}, {
	get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k === 'length' ? 0 : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = el()),
	set: (t, k, v) => { t[k] = v; return true; }, apply: () => el(), construct: () => el(),
});
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() }; };
const Quiet = class { observe() {} disconnect() {} };
const fromDisk = async url => {
	const u = String(url).split('?')[0], f = u.startsWith('file:') ? fileURLToPath(u) : u.startsWith('data/') ? path.join(D, u.slice(5)) : path.join(OW, u);
	return !/^(https?:|\/)/.test(u) && fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response('null', { status: 404 });
};
const page = {
	window: globalThis, document: el(), history: el(), localStorage: store(), sessionStorage: store(),
	location: { href: 'http://localhost/overworld/', origin: 'http://localhost', protocol: 'http:', host: 'localhost', hostname: 'localhost', pathname: '/overworld/', search: '?map=SSAnne_Exterior', hash: '', reload() {}, assign() {}, replace() {} },
	addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
	innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, MutationObserver: Quiet, ResizeObserver: Quiet, IntersectionObserver: Quiet, fetch: fromDisk,
	Image: class {
		constructor() { this.width = this.height = this.naturalWidth = this.naturalHeight = 64; this.complete = true; this.dataset = {}; }
		set src(v) {   // (as big as the picture is: a sheet's size says how many tiles it has)
			const f = path.join(OW, String(v).split('?')[0]), b = /\.png$/.test(f) && fs.existsSync(f) && fs.readFileSync(f);
			if (b) { this.width = this.naturalWidth = b.readUInt32BE(16); this.height = this.naturalHeight = b.readUInt32BE(20); }
			setTimeout(() => this.onload?.({}), 0);
		}
		addEventListener(k, f) { if (k === 'load') setTimeout(f, 0); }
		decode() { return Promise.resolve(); }
	},
};
for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
URL.createObjectURL = undefined;   // (then a picture is asked for by its own name)
const odd = [];
process.on('unhandledRejection', e => odd.push(String(e?.stack || e).slice(0, 300)));
localStorage.setItem('magepunk_region', 'kanto');
localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true }, vars: { VAR_KEPT: 7 } }));

const json = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
if (!fs.existsSync(path.join(D, 'scripts/KalosVanivilleTown.json'))) { console.log("FAIL: KALOS's data is not in overworld/data"); process.exit(1); }

const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];
const { S } = await import('../ow_state.js');
for (let i = 0; i < 800 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, cutscene, dialog, npcs, player, world } = await import('../ow_core.js');
const Story = await import('../events.js'), Bag = await import('../bag.js'), Badges = await import('../badges.js'), Fly = await import('../flydata.js');
const { hasFlyPoint, placeName, refreshMapContent } = await import('../ow_transitions.js'), { runScriptLabel } = await import('../ow_story.js');
const { canvasMenuOpen, ferryDests, ferryMenu, pressKey } = await import('../ow_menukeys.js');
const { healPoint, whiteOut } = await import('../ow_places.js'), Loop = await import('../ow_loop.js'), Fade = await import('../ow_fade.js');
const { heldKeys, interact } = await import('../ow_input.js'), { bgmGame } = await import('../ow_music.js'), Screens = await import('../ow_screens.js');
const { postgameLog, postgameObjective } = await import('../ow_postgame.js');
const Extra = await import('../regions_extra.js'), { SAILINGS, captainAt, offeredFrom } = await import('../sailings.js');
const { applyFriends, leaveVisit, visitWorld } = await import('../ow_pvp.js');
const { armTrainerMega } = await import('../mega.js'), { buildMon } = await import('../battle.js');
starterMenu.open = false;
A(!S.loading && world.current?.name === 'SSAnne_Exterior', 'the game boots at VERMILION HARBOR', [S.loading, world.current?.name]);
S.party = [Object.assign(buildMon('snorlax', 60, battle.data), { friend: 90 })];

const flag = f => Story.getFlag(f), stop = () => { cutscene.stop(); dialog.pages = null; S.scriptMenu = false; };
const KA = Extra.EXTRA_REGIONS.find(r => r.region === 'KALOS');
const maps = Object.values(json('map_index.json')).map(v => v.file || v.name || v).filter(n => /^Kalos/.test(n)).map(n => json(`maps/${n}_map.json`));
// (the screen darkens at once)
globalThis.requestAnimationFrame = f => { if (f === Loop.tick) return 0; Fade.fade.alpha = Fade.fade.target; return setTimeout(() => f(performance.now()), 0); };
let said = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
async function until(done, turns = 1500) {
	for (let i = 0; i < turns && !done(); i++) {
		cutscene.update(0.1); dialog.update(9);
		if (dialog.blocking) pressKey('z');
		await sleep(2);
	}
	return !!done();
}
/** Arrive on a map, as a door brings you: no scene is waited for. */
async function visit(name, x = 1, y = 1) {
	stop();
	await world.load(name); player.setTile(x, y); player.moving = false; player.surfing = false;
	await refreshMapContent(name); await sleep(1); stop();
}
const crown = (...rs) => { for (const r of rs) Badges.crown(r); };
const uncrown = () => { localStorage.removeItem('magepunk_badges_v1'); Badges._reset(); };
const earn = n => KA.badges.forEach((b, i) => Story[i < n ? 'setFlag' : 'clearFlag'](b.flag));
const labels = () => ferryDests().map(d => d.label);
/** Choose the row named `re` from the captain's list by the keys, and sail. */
async function sail(re, map) {
	ferryMenu.list = null; ferryMenu.open = true; ferryMenu.idx = 0;
	for (let i = 0; i < 40 && !re.test(ferryDests()[ferryMenu.idx].label); i++) pressKey('ArrowDown');
	const row = ferryDests()[ferryMenu.idx].label;
	pressKey('z'); await until(() => world.current.name === map && !S.loading && !dialog.blocking);
	return row;
}

// ===== 1. the boat, and the first step ashore =====
{
	A(KA?.open && Extra.regionOpen('KALOS'), "KALOS's row is open, and its data is there", KA?.open);
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN');
	A(!labels().some(l => /Kalos/.test(l)), "before SINNOH's League the S.S. ANNE does not name it", labels());
	crown('SINNOH'); Story.setFlag('beat_red');
	A(labels().filter(l => /\((Kalos|Unova)\)/.test(l)).join() === 'Humilau City (Unova),Vaniville Town (Kalos)', "after it, KALOS stands beside UNOVA, whichever you take first", labels());
	A(!flag('KALOS_BEGUN') && !hasFlyPoint(KA.arrive.map), 'KALOS is not begun', [flag('KALOS_BEGUN')]);
	localStorage.removeItem('magepunk_healpoint_v1');
	const n = S.party.length, row = await sail(/Kalos/, KA.arrive.file); await until(() => !cutscene.blocking && !dialog.blocking);
	A(/Vaniville/.test(row) && world.current.name === 'KalosVanivilleTown' && Math.abs(player.tx - KA.arrive.x) + Math.abs(player.ty - KA.arrive.y) <= 1 && /^GRACE: There you are/.test(said[0] || ''), 'the S.S. ANNE sets you ashore at VANIVILLE, where GRACE is waiting', [row, world.current.name, player.tx, player.ty, said]);
	A(S.party.length === n && S.party[0].speciesId === 'snorlax', 'and your team comes along');
	A(flag('KALOS_BEGUN') && !flag('UNOVA_BEGUN'), 'it is begun, and UNOVA is not', [flag('KALOS_BEGUN'), flag('UNOVA_BEGUN')]);
	const hp = healPoint();
	A(hp?.map === 'KalosVanivilleTown' && hp.x === player.tx && hp.y === player.ty, 'until you find a CENTER you wake up where you landed', hp);
	A(hasFlyPoint(KA.arrive.map), 'and VANIVILLE is a place to FLY to');

	// the captain stands there, and takes you home
	const cap = captainAt(KA.arrive.map), [cx, cy] = KA.arrive.captain, dir = [['up', 0, 1], ['down', 0, -1], ['left', 1, 0], ['right', -1, 0]].find(([, dx, dy]) => world.isPassable(cx + dx, cy + dy) && !player.blocked?.(cx + dx, cy + dy));
	ferryMenu.open = false; player.setTile(cx + dir[1], cy + dir[2]); player.facing = dir[0]; interact(); await until(() => ferryMenu.open, 200);
	A(cap?.region === 'KALOS' && ferryMenu.open, 'talk to the captain, and the list opens', [cap, ferryMenu.open, said.at(-1)]);
	A(labels().some(l => /Vermilion/.test(l)) && !labels().some(l => /Kalos/.test(l)), 'VERMILION is on it, KALOS is not', labels());
	await sail(/Vermilion/, 'SSAnne_Exterior');
	A(world.current.name === 'SSAnne_Exterior', 'and the captain sails back to KANTO', world.current.name);
	Story.setFlag('T_KEPT'); const h = healPoint(); await visit('KalosRoute2', 5, 5);
	A(healPoint().map === h.map && healPoint().x === h.x, 'the second time ashore changes nothing of where you wake up', healPoint());
}
{   // seven regions on the list
	const row = (n, i) => ({ region: n, after: 'SINNOH', label: `Harbor (${n})`, map: `MAP_${n}_HARBOR`, file: n + 'Harbor', x: 1, y: 1, captain: [2, 1], requires: () => true });
	const more = ['RANSEI'].map(row), at = SAILINGS.length;
	await visit('SSAnne_Exterior'); const was = ferryDests().length;
	Badges.registerRegion && more.forEach(m => { SAILINGS.push(m); Extra.EXTRA_REGIONS.push({ region: m.region, open: true, stem: m.file, badges: [], arrive: { ...m }, after: 'SINNOH' }); });
	const all = labels(), i = all.findIndex(l => /Kalos/.test(l)), end = all.findIndex(l => /RANSEI/.test(l));
	A(all.length === was + 1 && end === i + 5 && /Seagallop/.test(all[end + 1]), 'with seven regions past SINNOH they stand together, before the islands', all);
	ferryMenu.open = true; ferryMenu.idx = 0; const seen = new Set();
	for (let k = 0; k < all.length; k++) { seen.add(ferryDests()[ferryMenu.idx].label); pressKey('ArrowDown'); }
	A(seen.size === all.length && ferryMenu.idx === 0, 'and the keys come past every one of them', [...seen]);
	pressKey('x');
	const next = postgameObjective();
	A(/New lands are open/.test(next) && /VANIVILLE TOWN in KALOS/.test(next) === !flag('KALOS_BEGUN') || /KALOS/.test(next), '(the NEXT line has room for them)', next);
	SAILINGS.length = at; Extra.EXTRA_REGIONS.splice(-1);
	const { FERRY_DESTS } = await import('../ow_menukeys.js'); for (const m of more) FERRY_DESTS.splice(FERRY_DESTS.findIndex(d => d.sailing === m), 1);
}

// ===== 2. the NEXT line, the quest log, and the pages =====
{
	const FIRST = ['FLAG_KALOS_EV_FIRST_NIGHT_OVER', 'FLAG_KALOS_EV_STARTER_CHOSEN', 'FLAG_KALOS_EV_LETTER_READ'];
	await visit('SSAnne_Exterior');
	Story.clearFlag('KALOS_BEGUN');
	const both = postgameObjective(); crown('UNOVA'); const alone = postgameObjective();
	A(/New lands are open/.test(both) && /HUMILAU CITY in UNOVA, VANIVILLE TOWN in KALOS, HAU'OLI MARINA in ALOLA, HULBURY in GALAR, PRELUDE BEACH in HISUI and CABO POCO in PALDEA\./.test(both), 'all open: the NEXT line names each', both);
	A(/New lands are open/.test(alone) && /VANIVILLE TOWN in KALOS/.test(alone) && !/HUMILAU|sails to [^.]*UNOVA/.test(alone) && /legendary POKeMON are still out there/.test(alone), "with UNOVA won it names KALOS, and still says how the hunt stands", alone);
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH');
	Story.setFlag('KALOS_BEGUN'); for (const f of FIRST) Story.clearFlag(f); earn(0);
	const steps = [];
	for (const f of FIRST) { steps.push(postgameObjective()); Story.setFlag(f); }
	A(/bed for you/.test(steps[0]) && /AQUACORDE/.test(steps[1]) && /letter/.test(steps[2]), 'ashore it says the first errands, one after the other', steps);
	const gyms = [];
	for (let n = 0; n <= 8; n++) { earn(n); gyms.push(postgameObjective()); }
	A(KA.badges.every((b, n) => gyms[n].includes(`${8 - n} of its GYMS remain. Next: ${b.leader.toUpperCase()}, ${b.town.toUpperCase()}.`)), 'then its eight leaders and their towns, in the order of its walls', gyms);
	A(/All 8 KALOS badges! The KALOS POKeMON LEAGUE/.test(gyms[8]), 'then its League', gyms[8]);
	// and both begun: the one you are in
	Story.setFlag('UNOVA_BEGUN'); earn(2);
	await visit('KalosRoute2', 5, 5); const inK = postgameObjective(); await visit('UnovaNuvemaTown', 5, 5); const inU = postgameObjective();
	A(/KALOS awaits/.test(inK) && !/KALOS/.test(inU), 'with UNOVA begun as well, it speaks of the one you stand in', [inK, inU]);
	Story.clearFlag('UNOVA_BEGUN');
	const log = () => postgameLog().filter(r => /^(KALOS|UNOVA)/.test(r.label)).map(r => `${r.label} [${r.state}]`);
	const l1 = log(); crown('KALOS'); const l2 = log();
	A(l1.join('; ') === 'UNOVA: S.S. ANNE, VERMILION HARBOR [current]; KALOS: 2/8 BADGES [current]' && /KALOS: CHAMPION \[done\]/.test(l2.join()), 'the quest log has a row for each', [l1, l2]);
	const won = postgameObjective(); A(/HUMILAU CITY in UNOVA/.test(won) && !/VANIVILLE|KALOS awaits/.test(won) && /in UNOVA, in KALOS, in ALOLA, in GALAR, in HISUI and in PALDEA \(/.test(won), "KALOS won first: it points on to UNOVA, and KALOS is named only for the legendaries that hide there", won);
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN'); earn(0); Story.clearFlag('KALOS_BEGUN');
	const shut = Extra.badgePages().map(r => r.region); crown('SINNOH'); const open = Extra.badgePages().map(r => r.region); earn(3);
	A(!shut.includes('KALOS') && open.includes('KALOS') && Badges.list('KALOS').length === 8 && Badges.count('KALOS') === 3 && Badges.count('UNOVA') === 0, 'its page of badges: there once you may sail, eight on it, and its own only', [shut, open, Badges.count('KALOS'), Badges.count('UNOVA')]);
	const art = KA.badges.filter((b, i) => { const id = Badges.list('KALOS')[i].id; return !id; });
	A(!art.length, 'each badge has an id of its own', art);
	earn(0);
}
{   // FLY
	const page = Fly.FLY.kalos, png = path.join(D, KA.image.file), size = fs.existsSync(png) ? fs.readFileSync(png) : null;
	A(page && Fly.REGION_ORDER.includes('kalos') && size && size.readUInt32BE(16) === KA.image.w && size.readUInt32BE(20) === KA.image.h, 'a page of the fly map with a picture as big as it says', [!!page, KA.image]);
	const by = new Map(maps.map(m => [m.id, m])), bad = [];
	for (const f of KA.fly) {
		const m = by.get(f.map); if (!m) { bad.push(f.map + ' is no map'); continue; }
		if (/INDOOR|UNDERGROUND/.test(m.map_type)) bad.push(f.map + ' is indoors');
		await visit(m.name, f.x, f.y);
		if (!world.isPassable(f.x, f.y) || world.isSurfable(f.x, f.y) || player.blocked?.(f.x, f.y) || world.warpAt(f.x, f.y)) bad.push(`${f.map} ${f.x},${f.y} is no ground to land on`);
		if (!(f.px[0] > 0 && f.px[0] < KA.image.w && f.px[1] > 0 && f.px[1] < KA.image.h)) bad.push(f.map + ' lies off the picture');
	}
	A(KA.fly.length === 18 && new Set(KA.fly.map(f => f.px.join())).size === 18 && !bad.length, 'eighteen towns, each a dot of its own on the picture and free ground to land on', bad);
	A(Fly.regionPage('MAP_KALOS_ROUTE_4', 'kanto') === 'kalos', 'the map opens on it in KALOS');
	const dex = Screens.DEX_REGIONS.find(r => r[0] === 'KALOS'); A(dex?.[1](650) && dex[1](721) && !dex[1](722) && !dex[1](649), 'the dex has a page for KALOS, 650 to 721');
}

// ===== 3. waking up, and visits =====
{
	const lost = async () => { said = []; whiteOut(); await sleep(1); return healPoint(); };
	localStorage.removeItem('magepunk_healpoint_v1');
	const cen = 'KalosSantaluneCity_Center', nurse = maps.find(q => q.name === cen).object_events.find(o => /NURSE/.test(o.graphics_id));
	await visit(cen, +nurse.x, +nurse.y + 2); player.facing = 'up'; S.party[0].curHP = 1; interact(); await until(() => healPoint()?.map === cen && !cutscene.blocking && !dialog.blocking, 600); const hp = healPoint();
	A(hp?.map === cen && S.party[0].curHP === S.party[0].maxHP, 'let a nurse of KALOS see to your team, and that is where you wake up', [hp, S.party[0].curHP, said.slice(-3)]);
	const beds = maps.filter(q => /Cent(er|re)/.test(q.name)).flatMap(q => q.object_events.filter(o => /NURSE/.test(o.graphics_id)).map(o => [q.name, o.script])), dry = beds.filter(([n, l]) => !json(`scripts/${n}.json`)[l]?.some(o => o.name === 'SetHealPoint'));
	A(beds.length >= 15 && !dry.length, `so do all ${beds.length} nurses`, dry);
	stop(); await visit('KalosRoute4', 5, 5); const on = await lost(); await until(() => world.current.name === cen && !S.loading && !dialog.blocking);
	A(on?.map === cen && world.current.name === cen, 'beaten on ROUTE 4 you wake up there, not in KANTO', [on, world.current.name]);
	A(/scurried back to the POKeMON CENTER of SANTALUNE CITY\.\.\./.test(said.join(' ').replace(/\s+/g, ' ')), 'and are told so by the name of the place, not of its file', said);
	const { saidPlace = String } = await import('../ow_places.js'), names = { KalosVanivilleTown: 'VANIVILLE TOWN', PewterCity_PokemonCenter_1F: 'the POKeMON CENTER of PEWTER CITY', UnovaLentimasPokecenter1F: 'the POKeMON CENTER of LENTIMAS', SinnohTwinleafTown: 'TWINLEAF TOWN', KalosAnistarCity_CenterHouse: 'ANISTAR CITY CENTER HOUSE', PalletTown_PlayersHouse_1F: 'PALLET TOWN PLAYERS HOUSE 1F' };
	A(Object.entries(names).every(([k, v]) => saidPlace(k) === v), 'whatever region it lies in', Object.keys(names).map(saidPlace));
	stop();
}
{	// a scene on a square: the step onto it is not saved, so its end must be, or a page closed there puts you a step back
	const { savePos } = await import('../ow_input.js'), kept = () => { const p = JSON.parse(localStorage.getItem('magepunk_pos_v1')); return [p.x, p.y]; };
	await visit('KalosParfumPalaceGarden', 7, 18); savePos(); player.setTile(7, 17); const was = kept();
	S.mapScripts = { Ka_Test: [{ op: 'setflag', flag: 'T_SCENE' }, { op: 'end' }] }; runScriptLabel('Ka_Test', null); await until(() => !cutscene.blocking && !dialog.blocking);
	A(flag('T_SCENE') && was[1] === 18 && kept().join() === '7,17', 'a scene that ends where it began saves that square', [was, kept()]);
}
{
	const net = globalThis.fetch, f = { username: 'pal' }; let there = { map: 'KalosSnowbelleCity', x: 47, y: 21 };
	globalThis.fetch = async (u, o) => /api\/mp/.test(String(u)) ? new Response(JSON.stringify({ ok: true, presence: there, friends: [] })) : net(u, o);
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH'); Story.clearFlag('KALOS_BEGUN'); earn(0);
	const all = () => JSON.stringify([world.current.name, player.tx, player.ty, localStorage.getItem('magepunk_pos_v1'), localStorage.getItem('magepunk_flypoints'), healPoint(), flag('KALOS_BEGUN'), S.visiting]);
	await visit('PalletTown', 8, 12); const { savePos } = await import('../ow_input.js'); savePos();
	const before = all(); said = []; await visitWorld(f); const told = said.some(s => /pal is in KALOS/.test(s)); await until(() => !dialog.blocking);
	A(told && all() === before, 'a friend is in SNOWBELLE CITY: without the crown of KALOS you are not taken there', [told, all(), before]);
	crown('UNOVA'); said = []; await visitWorld(f); stop(); A(all() === before, "...and UNOVA's crown is not KALOS's", all());
	// following one who sails there
	there = { map: 'CeruleanCity', x: 22, y: 20 }; await visitWorld(f); stop(); said = [];
	await applyFriends({ friends: [{ username: 'pal', online: true, map: 'KalosSnowbelleCity', x: 47, y: 21 }] }); await until(() => !dialog.blocking); S.friends = [];
	A(said.some(s => /went on to KALOS/.test(s)) && !S.visiting && world.current.name === 'PalletTown' && !flag('KALOS_BEGUN'), '...nor by following one who goes on to it', [said, world.current.name]);
	there = { map: 'KalosSnowbelleCity', x: 47, y: 21 }; crown('KALOS'); await visitWorld(f); stop(); const in_ = [world.current.name, S.visiting?.username].join();
	const begun = flag('KALOS_BEGUN'); await leaveVisit(); stop();
	A(in_ === 'KalosSnowbelleCity,pal' && world.current.name === 'PalletTown' && !begun, "KALOS's Champion is taken there and home again, and a visit is no first step ashore", [in_, begun, world.current.name]);
	globalThis.fetch = net; uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH');
}

// ===== 4. the HALL OF FAME =====
{
	const hall = 'KalosPokemonLeague_HallOfFame', ops = Object.values(json(`scripts/${hall}.json`)).flat().filter(o => o?.name === 'UnovaHallOfFame');
	A(ops.length && ops.every(o => o.region === 'KALOS'), "the League's last scene tells the HALL OF FAME that it is KALOS's", ops);
	await visit(hall, 9, 10); S.party[0].curHP = 1; said = [];
	S.mapScripts = { Ka_Test: [ops[0], { op: 'end' }] }; runScriptLabel('Ka_Test', null); await until(() => !cutscene.blocking && !dialog.blocking);
	A(Badges.isChampion('KALOS') && !Badges.isChampion('UNOVA'), 'it crowns the Champion of KALOS, and not of UNOVA', [Badges.isChampion('KALOS'), Badges.isChampion('UNOVA')]);
	A(S.party[0].curHP === S.party[0].maxHP && said.some(s => /^KALOS's HALL OF FAME/.test(s) && /SNORLAX, Lv 60/.test(s)), 'your team is written down, and healed', said);
	A(/KALOS/.test(JSON.stringify({ ...Object.fromEntries([...Array(localStorage.length)].map((_, i) => [localStorage.key(i), localStorage.getItem(localStorage.key(i))]).filter(([k]) => /hall|hof|fame/i.test(k))) })), 'and the book keeps whose it was');
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH');
}

// ===== 5. names, music, signs, doors =====
{
	const odd1 = maps.filter(m => !m.title || /^kalos/i.test(m.title) && !/^KalosKalosPowerPlant/.test(m.name)).map(m => m.name);
	A(maps.length > 300 && !odd1.length, `${maps.length} maps have a name for the banner, none with the region before it (the KALOS POWER PLANT is called that)`, odd1);
	await visit('KalosRoute2', 5, 5); const r2 = placeName(); await visit('KalosSantaluneCity', 32, 37); const sc = placeName();
	A(/^route 2$/i.test(r2) && /^santalune city$/i.test(sc), 'ROUTE 2 is no KALOS ROUTE 2', [r2, sc]);
	const at = world.current, off = maps.filter(m => { world.current = { ...at, map: m }; return bgmGame() !== 'sinnoh'; }).map(m => m.name); world.current = at;
	A(!off.length, "its fights play SINNOH's themes, whatever tune the map has from another region", off); await visit('PalletTown', 8, 12); A(bgmGame() !== 'sinnoh', "...and KANTO's its own", bgmGame());
	const music = json('music_map.json'), mute = maps.filter(m => !music[m.id]).map(m => m.name);
	A(!mute.length, 'every map has a track', mute.slice(0, 9));
	const tune = n => music[maps.find(m => m.name === n).id], gyms = maps.filter(m => /_Gym|PrismTower_/.test(m.name) && !/^emerald_MUS_GYM$/.test(music[m.id])).map(m => m.name);
	A(!gyms.length && tune('KalosFrostCavern_1F') === tune('KalosGlitteringCave_Passages'), 'a gym has the tune of a gym, a cave of a cave', gyms);
	const towns = maps.filter(m => /TOWN|CITY|ROUTE/.test(m.map_type)), away = maps.filter(m => /_(\w*House(2F)?|\w*Gate|Boutique|Hotel\w+)$/.test(m.name) && !/Scary/.test(m.name)).filter(m => { const t = towns.find(q => m.name.startsWith(q.name + '_')); return t && music[t.id] !== music[m.id]; }).map(m => m.name);
	A(!away.length, 'and a house plays on what its town plays', away);
}
{   // a sign on the tile you stand on
	const m = maps.find(q => q.name === 'KalosVanivilleTown'), s = m.bg_events.find(e => e.script.endsWith('SignTownSign'));
	const read = async (name, x, y, lab) => {
		await visit(name, 1, 1); npcs.list = []; player.setTile(x, y); const at = world.current.map.bg_events; world.current.map.bg_events = [{ type: 'sign', x, y, script: lab }];
		const dirs = []; for (const d of ['up', 'down', 'left', 'right']) { player.facing = d; said = []; interact(); if (said.length) dirs.push(d); stop(); } world.current.map.bg_events = at; return dirs.length;
	};
	const here = await read('KalosVanivilleTown', +s.x + 1, +s.y + 2, s.script), old = await read('PalletTown', 8, 12, 'PalletTown_EventScript_TownSign');
	A(here > 0, 'a sign on the tile you stand on is read in KALOS', here);
	A(old === 0, '...and in the older regions a sign is faced, as ever', old);
}
{   // the doors to the north: whoever holds UP through them is not put out again
	const run = async (held, ms, done = () => false) => { const names = [world.current.name]; heldKeys.length = 0; if (held) heldKeys.push(held); for (const t = performance.now(); performance.now() - t < ms && !done(); await sleep(16)) { Loop.tick(performance.now()); if (names.at(-1) !== world.current.name) names.push(world.current.name); if (dialog.blocking) dialog.pages = null; if (cutscene.blocking) cutscene.stop(); } heldKeys.length = 0; if (names.at(-1) !== world.current.name) names.push(world.current.name); return names; };
	const bad = [], doors = [['KalosLumioseCitySouthBoulevardEast', 62, 24, 'Route4Gate'], ['KalosLumioseCitySouthBoulevardWest', 6, 24, 'Route5Gate'], ['KalosRoute14', 38, 60, 'Route14Gate'], ['KalosAnistarCity', 10, 36, 'Route18Gate']];
	for (const [from, x, y, to] of doors) {
		await visit(from, x, y); npcs.list = []; player.facing = 'up'; await run(null, 60);
		const was = await run('up', 5000, () => world.current.name.endsWith(to) && !S.loading), more = await run('up', 2200); if (!was.at(-1).endsWith(to)) { bad.push([from, 'the door was not reached', was, player.tx, player.ty, S.loading]); continue; }
		if (more.length !== 1) bad.push([from, 'put out again', more]);
	}
	A(!bad.length, 'the doors to the north keep you inside while the key is still held', bad);
	await run(null, 100); const back = await run('up', 4000, () => !world.current.name.endsWith('Gate') && !S.loading);
	A(back.length === 2 && !back[1].endsWith('Gate'), '...and let you out once it is pressed anew', back);
}
{   // scenes on a doorstep, and on the row you come in by
	const walk = async (dir, done) => { heldKeys.length = 0; heldKeys.push(dir); for (const t = performance.now(); performance.now() - t < 5000 && !done(); await sleep(16)) { Loop.tick(performance.now()); } heldKeys.length = 0; };
	const settle = async () => { for (let i = 0; i < 300 && (S.loading || cutscene.blocking || dialog.blocking || player.moving); i++) { if (dialog.blocking) { dialog.update(9); pressKey('z'); } Loop.tick(performance.now()); await sleep(16); } };
	Story.clearFlag('FLAG_KALOS_EV_KORRINA_MET'); await visit('KalosRoute11', 0, 17); npcs.list = []; player.facing = 'left'; said = [];
	await walk('left', () => dialog.blocking); const at = [world.current.name, player.tx]; await settle();
	A(at.join() === 'KalosGeosengeTown,44' && said.length && player.tx === 43, "come over the edge of the map on to a scene's row, and it plays (GEOSENGE TOWN's gate)", [at, said, player.tx]);
	Story.setFlag('FLAG_KALOS_BADGE_1'); await visit('KalosSantaluneCity_Gym', 13, 3); npcs.list = []; player.facing = 'up'; await walk('up', () => S.loading || world.current.name !== 'KalosSantaluneCity_Gym'); await settle();
	A(world.current.name === 'KalosSantaluneCity_GymWebHall', 'step on a door that is a scene, and it takes you in (behind the great photograph, once the BUG BADGE is won)', [world.current.name, player.tx, player.ty]);
	// (the kit leaves the door itself dead where a scene lies on it; a door that is alive too waits for its scene)
	await visit('KalosSantaluneCity_Gym', 13, 3); npcs.list = []; const door = world.warps.find(w => w.x === 13 && w.y === 2), dead = door.inert; door.inert = false; player.facing = 'up';
	await walk('up', () => S.loading || player.ty !== 3); await settle(); door.inert = dead;
	A(world.current.name === 'KalosSantaluneCity_GymWebHall', '...and the scene comes before the door it lies on', [world.current.name, player.tx, player.ty]); earn(0);
}
{	// who comes up to you in a scene stops on your POKeMON's square, and must be seen there
	const F = await import('../ow_follower.js'), held = { npcs: npcs.list, party: S.party };
	S.party = [buildMon('lucario', 40, battle.data)]; npcs.list = []; F.setFollowerSpecies('lucario'); F.follower.tx = player.tx; F.follower.ty = player.ty + 1;
	let drawn = 0; const ctx = { drawImage: () => drawn++, save() {}, restore() {}, translate() {}, scale() {} }, look = async () => { drawn = 0; await until(() => (F.drawFollower(ctx, 0, 0), drawn), 100); return drawn; };
	const alone = await look(), one = { tx: F.follower.tx, ty: F.follower.ty, hidden: false }; npcs.list = [one]; const under = await look(); one.hidden = true; const gone = await look();
	A(alone && !under && gone, 'your POKeMON makes room for whoever stands on its square, and only for them', [alone, under, gone]);
	// where a scene walks you it comes along (SANTALUNE FOREST's last clearing: seven steps)
	for (const f of ['A_TWIG_CRACKS', 'RUNNING_FEET']) Story.setFlag('FLAG_KALOS_SCENE_SANTALUNE_FOREST_' + f);
	await visit('KalosSantaluneForest', 14, 6); F.setFollowerSpecies('lucario'); F.updateFollower(0); const label = Object.keys(json('scripts/KalosSantaluneForest.json')).find(k => /SceneAllFive_At8$/.test(k));
	runScriptLabel(label, null); let far = 0; for (let i = 0; i < 4000 && (i < 5 || cutscene.blocking || dialog.blocking); i++) { if (dialog.blocking) { dialog.update(9); pressKey('z'); } Loop.tick(performance.now()); far = Math.max(far, Math.abs(F.follower.tx - player.tx) + Math.abs(F.follower.ty - player.ty)); await sleep(4); }
	A(player.tx < 10 && far < 3, '...and where a scene walks you, it walks along', [player.tx, player.ty, F.follower.tx, F.follower.ty, far]);
	npcs.list = held.npcs; S.party = held.party; F.refreshFollower();
}

// ===== 6. who Mega Evolves, and INVER =====
{
	const teams = json('trainer_teams.json'), of = re => Object.entries(teams).filter(([k]) => /^KALOS_/.test(k) && re.test(k));
	const arm = ([, t]) => { const p = t.party.map(m => Object.assign(buildMon(m.s, 50, battle.data), m.item ? { heldItem: m.item } : {})); return armTrainerMega(t.name, p)?.speciesId || null; };
	const S1 = of(/^KALOS_KILOUDE_CITY_SERENA/).map(arm), S0 = of(/SERENA/).filter(([k, t]) => t.name === 'SERENA' && !/KILOUDE/.test(k)).map(arm);
	A(S1.length === 6 && S1.every(s => s === 'absol'), "SERENA's ABSOL Mega Evolves in KILOUDE, the first time and every day, whatever your starter", S1);
	A(S0.length > 20 && S0.every(s => s === null), '...and in none of her fights before', S0);
	const L = of(/_LYSANDRE_/).filter(([, t]) => t.name === 'LYSANDRE'), who = L.filter(e => arm(e)).map(([k]) => k);
	A(L.length === 3 && who.length === 1 && /BASEMENT/.test(who[0]), "LYSANDRE's GYARADOS only in his last", who);
	const K1 = of(/KORRINA/).filter(e => e[1].name === 'KORRINA' && arm(e)).map(([k]) => k), D1 = of(/DIANTHA/).map(arm);
	A(K1.length === 2 && K1.some(k => /ROOF/.test(k)) && D1.length === 4 && D1.every(s => s === 'gardevoir'), "KORRINA's LUCARIO on the tower's roof and at the CHATEAU; DIANTHA's GARDEVOIR always", [K1, D1]);
	// in the battle itself: by the KEY STONE
	const fight = async has => { if (has) Bag.addItem('keystone', 1); const [, t] = of(/KILOUDE_CITY_SERENA_ONCE/)[0], foes = t.party.map(m => Object.assign(buildMon(m.s, 60, battle.data), { heldItem: m.item })), info = { displayName: 'SERENA' }; battle.startTrainer(S.party, foes, info, () => {}); for (let i = 0; i < 200 && !battle.active; i++) await sleep(10); const is = [!!battle.active, !!info.megaOK].join(); battle.active = null; battle._starting = false; return is; };
	const without = Bag.count('keystone') ? 'the bag has one already' : await fight(false), with_ = await fight(true);
	A(without === 'true,false' && with_ === 'true,true', 'and it takes your KEY STONE', [without, with_]);
}
{
	const met = new Set(), real = battle.startTrainer, rnd = Math.random; let fight = null;
	battle.startTrainer = (party, foes, info, end) => { fight = foes.map(m => m.speciesId).join('+'); setTimeout(() => end('win'), 5); return true; };
	const file = 'KalosRoute18_InverseHouse', label = Object.keys(json(`scripts/${file}.json`)).find(k => /Inver_Talk$/.test(k));
	for (const r of [0.1, 0.3, 0.6, 0.9]) {
		await visit(file, 4, 6); Story.setVar('VAR_KALOS_DAY_ROUTE_18_INVERSE_HOUSE_INVER_REMATCH', 0); Story.setVar('VAR_DAYS', 9); fight = null;
		Math.random = () => r; runScriptLabel(label, null); await until(() => fight, 700); Math.random = rnd; await sleep(12); await until(() => !cutscene.blocking && !dialog.blocking); met.add(fight); stop();
	}
	battle.startTrainer = real;
	A(met.size === 4 && !met.has(null), 'INVER draws one of four teams a day', [...met]);
}
// ===== 7. a ball that comes and goes while you stand there =====
{
	const { items } = await import('../ow_core.js'), { syncFlaggedObjects } = await import('../ow_objsync.js');
	const HID = 'FLAG_TEMP_KALOS_ROUTE_13_THE_PASS_PASS', GOT = 'FLAG_KALOS_EV_PLANT_PASS', there = () => !!items.scriptedAt(43, 24);
	Story.clearFlag(GOT); await visit('KalosRoute13', 42, 24);
	const before = there(); Story.clearFlag(HID); player.setTile(5, 45); syncFlaggedObjects(); const far = there(); player.setTile(42, 24); syncFlaggedObjects();
	A(!before && !far && there(), 'ROUTE 13: the pass that flew off the GRUNT lies by the big stone at once, not only when you come back', [before, far, there()]);
	player.facing = 'right'; interact(); await until(() => flag(GOT) && !cutscene.blocking && !dialog.blocking); await sleep(5);
	A(flag(GOT) && !there(), 'and once taken it lies there no more', [flag(GOT), there()]);
	Story.clearFlag(GOT);
	// a TRAINER whose hour comes while you stand there: the masters of the SUSHI HIGH ROLLER, called up by paying at the door
	// (only people came on; the five one had just paid 500000 for were not there until one left and came back)
	const { trainers } = await import('../ow_core.js'), SUSHI = 'KalosLumioseCityRougePlaza_SushiHighRoller', SEAT = 'FLAG_KALOS_EV_SUSHI_SEATED', masters = () => trainers.list.filter(t => !t.hidden && /_Sushi$|Sushi\d$/.test(t.ev.script)).length;
	Story.clearFlag(SEAT); await visit(SUSHI, 6, 7);
	const none = masters(), theirs = (world.current.map.object_events || []).filter(o => /Sushi\d$/.test(o.script)); for (const o of theirs) Story.clearFlag(o.flag);
	syncFlaggedObjects(); await until(() => masters() >= theirs.length); syncFlaggedObjects(); await sleep(5);
	A(none === 0 && theirs.length === 5 && masters() === 5, 'the five masters one has paid for stand there at once, each of them once', [none, theirs.length, masters()]);
	for (const o of theirs) Story.setFlag(o.flag); player.setTile(60, 60); syncFlaggedObjects(); const gone = masters(); for (const o of theirs) Story.clearFlag(o.flag); player.setTile(6, 7); syncFlaggedObjects();
	A(gone === 0 && masters() === 5, 'and one sent off comes back when called again', [gone, masters()]);
	stop();
}
// ===== 8. what the menus say =====
{
	const { sctx, hud } = await import('../ow_core.js'), M = await import('../ow_menus.js'), { startChoice } = await import('../choice.js');
	const { shopMenu } = await import('../ow_menukeys.js'), { questMenu, trainerCard } = await import('../ow_menustate.js'), { keyHints, padHints } = await import('../ow_gamepad.js'), { choiceMenu } = await import('../choice.js');
	const W = 720, H = 480, size = () => +(String(sctx.font).match(/([\d.]+)px/)?.[1] || 14);
	sctx.measureText = s => ({ width: String(s).length * size() * 0.5 });
	let ink = []; sctx.fillText = (s, x, y) => ink.push({ s: String(s), x, y, w: String(s).length * size() * 0.5, h: size() });
	const drawn = f => { ink = []; f(W, H); const seen = new Set(); return ink.filter(t => !seen.has(t.s) && seen.add(t.s)); };   // (a shadow is the same words again)
	const ui = id => S.menuUi.find(b => b.id === id);

	// a question that must be answered shows no way out; one that may be left does
	await visit('KalosRoute2', 5, 5);
	const ask = ignoreB => { startChoice({ options: ['FENNEKIN', 'FROAKIE'], ignoreB, promptText: 'Which one?' }); const t = drawn(M.drawChoiceMenu).map(i => i.s).join(' | '), out = [!!ui('close'), /X cancels/.test(t), /back/.test(padHints() + keyHints())]; choiceMenu.open = false; return out.join(); };
	const must = ask(true), may = ask(false);
	A(must === 'false,false,false' && may === 'true,true,true', 'a question that must be answered shows no CLOSE and no way back; another does', [must, may]);

	// over the counter
	const counter = async (map, only) => { await visit(map, 2, 2); Object.assign(shopMenu, { only, mode: 'buy', idx: 0, flash: null, prices: null }); const t = drawn(M.drawShopMenu); shopMenu.only = null; return [t[0].s, t.find(i => /^Money/.test(i.s)), ui('shopmode:buy')]; };
	const own = ['potion'], shops = {};
	for (const m of ['KalosLumioseCityVernalAvenue_StoneEmporium', 'KalosAnistarCity_Boutique', 'KalosCoumarineCity', 'KalosSantaluneCity_Center']) shops[m] = await counter(m, own);
	const std = await counter('KalosSantaluneCity_Center', null), [, money, tab] = std;
	A(Object.values(shops).map(s => s[0]).join() === 'STONE EMPORIUM,BOUTIQUE,SHOP,POKE MART' && std[0] === 'POKE MART', "a shop with goods of its own is called what it is, a CENTER's counter the POKe MART", Object.values(shops).map(s => s[0]));
	A(money.y + 2 <= tab.y && tab.y + tab.h <= ui('buy:0').y, 'and the money stands clear of BUY and SELL', [money.y, tab.y, tab.h, ui('buy:0').y]);

	// yes and no, by the buttons in your hands
	const list = document.body.classList, was = list.contains, said1 = () => { stop(); dialog.open('Fly there?\n\nZ = Yes   X = No', () => {}); const t = dialog.pages.flat().join(' '); stop(); return t; };
	list.contains = () => false; const keys = said1(); list.contains = k => k === 'touch'; const glass = said1(); list.contains = was;
	A(/Z = Yes +X = No/.test(keys) && /A = Yes +B = No/.test(glass), 'a question names the keys on a keyboard, and A and B on a touch screen', [keys, glass]);
	Story.setFlag('KALOS_BEGUN'); const src = fs.readFileSync(path.join(OW, 'ow_music.js'), 'utf8');
	A(/dialog\.open\(`Fly to \$\{t\.name\}\?\\nZ = Yes {4}X = No`/.test(src), 'and FLY says how to answer');

	// arrows in a menu of its own are not "blocked"
	{
		const main = await import('../main.js'); document.activeElement = null; questMenu.open = true; hud.textContent = '-'; S.rejectStarveT = 0;
		for (let i = 0; i < 400 && S.rejectStarveT < 7.9; i++) { main.noteRejectedMove(); Loop.tick(performance.now()); S.rejectStarveT += 0.1; await sleep(1); }
		for (let i = 0; i < 12; i++) { main.noteRejectedMove(); S.rejectStarveT += 0.2; Loop.tick(performance.now()); await sleep(2); }
		A(S.rejectStarveT < 7 && !/blocked by/.test(String(hud.textContent)), 'scroll a menu as long as you like: nobody calls it a fault', [S.rejectStarveT, String(hud.textContent)]); questMenu.open = false;
	}

	// the TRAINER CARD: everything on it, KALOS's badges too
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH'); Story.setFlag('beat_red'); Story.setFlag('KALOS_BEGUN'); earn(3); await visit('KalosVanivilleTown', 20, 20);
	localStorage.setItem('magepunk_frontier_symbols', JSON.stringify({ tower: 'gold' }));
	trainerCard.open = true; const card = drawn(M.drawTrainerCard); trainerCard.open = false; localStorage.removeItem('magepunk_frontier_symbols');
	const foot = card.filter(t => /^(LEGENDS|FRONTIER SYMBOLS|TO$|PY$)/.test(t.s));
	const rows = card.filter(t => /^(KAN|JOH|HOE|OLD|SIN|UNO|KAL)\*?$/.test(t.s)), left = card.filter(t => /^(NAME|ID No\.|REGION|GYM TIER|LEVEL CAP|OBJECTIVE|MONEY|TIME|POKeDEX|SHINIES|FRONTIER|PARTY|PLAYTIME)$/.test(t.s));
	const out = [...rows, ...left, ...foot].filter(t => t.y > 380 - 8 || t.y - t.h < 90);   // (the card is 90 to 380 of 480)
	A(left.length === 13 && foot.length === 4 && !out.length && rows.map(t => t.s).join() === 'KAN*,JOH*,HOE*,OLD*,SIN*,UNO,KAL', "all thirteen lines of the TRAINER CARD stand on it, and a row of badges for every region you may sail to", [rows.map(t => t.s), foot.length, out]);
	A(rows.every((t, i) => !i || t.y - rows[i - 1].y >= 11) && left.every((t, i) => !i || t.y - left[i - 1].y >= 15), 'and none on another', rows.map(t => t.y));

	// the quest page
	questMenu.open = true; questMenu.page = 0; questMenu.idx = 0;
	const q = drawn(M.drawQuest), qRows = M.questRows(), at = re => qRows.findIndex(r => re.test(r)), next = q.filter(t => t.y > 62 && t.y < ui('quest:0').y), whole = next.map(t => t.s).join(' ');
	A(q[0].s === 'KALOS — 3/8 BADGES' && qRows.slice(0, 9).filter(r => /^\[x\]/.test(r)).length === 3 && /^\[>\] KORRINA|^\[>\] RAMOS|^\[>\] /.test(qRows[3]) && /KALOS POKeMON LEAGUE/.test(qRows[8]), 'in KALOS the quest log is of KALOS: its badges, its eight leaders, its League', [q[0].s, qRows.slice(0, 10)]);
	A(whole === ('NEXT: ' + postgameObjective()).replace(/\s+/g, ' ') && next.every((t, i) => t.x + t.w <= W - 20 && (!i || t.y - next[i - 1].y >= t.h)), 'the NEXT line stands there whole, over as many lines as it takes', next);
	A(at(/OLD KANTO/) > 0 && at(/BEYOND SINNOH/) > at(/OLD KANTO/) && at(/^\[.\] KALOS: /) > at(/BEYOND SINNOH/) && at(/^\[.\] UNOVA: /) > at(/BEYOND SINNOH/), 'KALOS and UNOVA are no part of the old KANTO', qRows);
	for (let i = 0; i < qRows.length - 1; i++) pressKey('ArrowDown'); drawn(M.drawQuest);
	A(questMenu.idx === qRows.length - 1 && ui('quest:' + (qRows.length - 1))?.y + 44 <= H - 8, 'and the keys come down to its last row', [questMenu.idx, qRows.length]);
	await visit('PalletTown', 8, 12); questMenu.idx = 0; A(drawn(M.drawQuest)[0].s === 'KANTO — GYM TIER ' + (await import('../quest.js')).globalTier() + '/8' && !M.questRows().some(r => /VIOLA/.test(r)), '...and at home it is of home', M.questRows().slice(0, 3));
	questMenu.open = false; uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH'); earn(0);
	// rooms are called what their doors are called
	const plain = maps.filter(m => /\b(Graces|Rivals|Healers|Traders|Tutors|Sycamores|Cassiuss|Cafes?)\b/.test(m.title)).map(m => m.title);
	A(!plain.length && maps.some(m => /Grace's House/.test(m.title)) && maps.some(m => m.name === 'KalosVanivilleTown_GracesHouse'), "a house is GRACE'S on the banner, and its map keeps its name", plain);
}
A(!odd.length, 'nothing went wrong behind the scenes', odd.slice(0, 3));
console.log(`\nkalos_engine_test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
