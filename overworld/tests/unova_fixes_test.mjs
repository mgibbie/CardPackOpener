// unova_fixes_test.mjs — bugs found by the review of UNOVA, each with the test that would have caught it:
//   * a warp is only one while its block is: filled holes, doors not built yet, the gym's fans, squares you only land on
//   * the POKeDEX is asked for (Route 13, the shops), and is not yours before Route 12
//   * beaten in UNOVA you wake up in UNOVA
//   * the last battle has no way out: not RUN, not a move, not a BALL, not a reload
//   * a rod's second chance, and what a scene hands over is handed over once
//   * a keyboard on the screen is no stuck scene
// No browser: the game boots in node, on a page that is only a stand-in, and walks the REAL maps.
//   node overworld/tests/unova_fixes_test.mjs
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
	get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = el()),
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
	location: { href: 'http://localhost/overworld/', origin: 'http://localhost', protocol: 'http:', host: 'localhost', hostname: 'localhost', pathname: '/overworld/', search: '?map=UnovaNuvemaTown', hash: '', reload() {}, assign() {}, replace() {} },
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

const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];
const { S } = await import('../ow_state.js');
for (let i = 0; i < 800 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, cutscene, dialog, encounters, items, npcs, player, world } = await import('../ow_core.js');
const Story = await import('../events.js'), Bag = await import('../bag.js');
const { refreshMapContent } = await import('../ow_transitions.js'), { runScriptLabel } = await import('../ow_story.js');
const { bagEntries, bagMenu, canvasMenuOpen, pressKey, shopMenu, BAG_POCKETS } = await import('../ow_menukeys.js');
const { healPoint, whiteOut } = await import('../ow_places.js'), Loop = await import('../ow_loop.js');
const { resumeSavedBattle } = await import('../ow_battleresume.js'), Scaling = await import('../ow_scaling.js');
const { shopStockNow } = await import('../ow_pvp.js');
const { buildMon } = await import('../battle.js'), { askText, oskOpen } = await import('../../site/osk.js');
starterMenu.open = false;
A(!S.loading && world.current?.name === 'UnovaNuvemaTown', 'the game boots on a map of UNOVA');

const flag = f => Story.getFlag(f), json = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
const UN = fs.readdirSync(path.join(D, 'maps')).filter(f => /^Unova.*_map\.json$/.test(f)).map(f => json('maps/' + f));
const mapOf = n => UN.find(m => m.name === 'Unova' + n);
S.party = [Object.assign(buildMon('snorlax', 60, battle.data), { friend: 90 })];
const stop = () => { cutscene.stop(); dialog.pages = null; S.scriptMenu = false; };
/** Arrive on a map, as a door brings you: no scene is waited for. */
async function visit(name, x = 1, y = 1) {
	stop();
	await world.load('Unova' + name); player.setTile(x, y); player.moving = false; player.surfing = false;
	await refreshMapContent('Unova' + name); await sleep(1); stop();
}
let said = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
/** Read on until `done()`; true when it came to that. */
async function until(done, turns = 1500) {
	for (let i = 0; i < turns && !done(); i++) {
		cutscene.update(0.1); dialog.update(9);
		if (dialog.blocking) pressKey('z');
		await sleep(2);
	}
	return !!done();
}
const rolls = async (r, fn) => { const real = Math.random; Math.random = () => r; try { return await fn(); } finally { Math.random = real; } };
const D4 = [[0, 1, 'down'], [0, -1, 'up'], [-1, 0, 'left'], [1, 0, 'right']];
/** Every square you can walk to from here without taking a door. */
function reach(x0, y0) {
	const seen = new Set([x0 + ',' + y0]), todo = [[x0, y0]], { width: w, height: h } = world.current.layout;
	while (todo.length) {
		const [x, y] = todo.pop();
		for (const [dx, dy] of D4) {
			const x1 = x + dx, y1 = y + dy, k = x1 + ',' + y1;
			if (seen.has(k) || x1 < 0 || y1 < 0 || x1 >= w || y1 >= h || !world.isPassable(x1, y1, x, y) || world.isSurfable(x1, y1) || world.warpAt(x1, y1)) continue;
			seen.add(k); todo.push([x1, y1]);
		}
	}
	return seen;
}

// ===== 1. a warp is one while its block is =====
{
	const bad = [], left = [];
	let holes = 0;
	for (const m of UN) for (const b of m._boulders || []) {
		const n = m.name.slice(5), here = () => world.warpAt(b.x, b.y), warp = m.warp_events.find(e => e.x === b.x && e.y === b.y);
		if (!warp?.on) { left.push(`${n} ${b.x},${b.y}`); continue; }   // (it falls right through and leaves the hole as it was, or a hole that only drops boulders)
		holes++;
		if (m.name === 'UnovaMistraltonGym1F') continue;   // (its holes become fans: below)
		Story.clearFlag(b.flag);
		await visit(n); if (!here()) bad.push(`${n} ${b.x},${b.y}: an open hole must drop you`);
		Story.setFlag(b.flag);
		await visit(n);
		if (here() || !world.isPassable(b.x, b.y) || b.who && items.fieldObjs.some(o => o.who === b.who)) bad.push(`${n} ${b.x},${b.y}: filled, and still a hole`);
		Story.clearFlag(b.flag);
		await visit(n); if (!here()) bad.push(`${n} ${b.x},${b.y}: the ground is not back`);
	}
	A(holes === 34 && !bad.length, `${holes} holes for boulders: each drops you while it is open, and is floor once it is filled`, bad.length ? bad : holes);
	A(left.sort().join('; ') === 'MistraltonGym2F 13,15; MistraltonGym2F 5,7; Route2 7,34', '(3 more stay what they are)', left);
}
{
	const boulder = mapOf('Dreamyard')._boulders[0], [dx, dy] = [10, 21], door = mapOf('Dreamyard').warp_events[0];
	Story.clearFlag(boulder.flag); await visit('Dreamyard'); const before = reach(door.x, door.y).size;
	Story.setFlag(boulder.flag); await visit('Dreamyard'); const there = reach(door.x, door.y);
	A(there.has(dx + ',' + dy) && there.size > before + 100, `DREAMYARD: over the filled hole lies the rest of it (${before} squares, then ${there.size})`, [before, there.size]);
	Story.clearFlag(boulder.flag);
	// and at once, without leaving the room: the boulder falls, its script lays the floor (or the fan)
	const live = [];
	for (const [n, x, y] of [['Dreamyard', dx, dy], ['MistraltonGym1F', 4, 11]]) {
		const b = mapOf(n)._boulders.find(o => o.x === x && o.y === y);
		Story.clearFlag(b.flag); await visit(n); const first = !!world.warpAt(x, y);
		runScriptLabel(b.label, null); await until(() => !cutscene.blocking && !dialog.blocking);
		live.push(first, !!world.warpAt(x, y)); Story.clearFlag(b.flag);
	}
	A(live.join() === 'true,false,false,true', '...the moment the boulder falls: a hole is floor, a fan is a way up', live);
}
{
	// [map, square, what opens it]
	const doors = [['IcirrusCitySouth', 4, 13, ['EVENT_UNOVA_OPENED_TWIST_MOUNTAIN']], ['UndellaTown', 11, 7, ['EVENT_UNOVA_BEAT_POKEMON_LEAGUE']], ['NimbasaParkRunway', 3, 2, ['EVENT_UNOVA_OPENED_NIMBASA_RUNWAY']],
		['CasteliaGym', 2, 38, ['EVENT_UNOVA_CASTELIA_GYM_OPEN_2']], ['CasteliaGym', 12, 38, ['EVENT_UNOVA_CASTELIA_GYM_OPEN_1', 'EVENT_UNOVA_CASTELIA_GYM_OPEN_2']], ['CasteliaGym', 8, 39, ['EVENT_UNOVA_CASTELIA_GYM_OPEN_1']],
		...[[4, 11], [12, 7], [3, 3], [6, 2]].map(([x, y], i) => ['MistraltonGym1F', x, y, [`EVENT_UNOVA_MISTRALTON_GYM_1F_FAN_${i + 1}${i % 2 ? '_IN_PIT' : ''}`]]),
		...['COLRESS', 'ELESA', 'GRIMSLEY', 'MARSHAL'].map(w => [{ COLRESS: 'ColresssRoom', ELESA: 'ElesasRoom', GRIMSLEY: 'GrimsleysRoom', MARSHAL: 'MarshalsRoom' }[w], 9, 5, ['EVENT_UNOVA_BEAT_ELITE_FOUR_' + w], 1])];
	const bad = [];
	for (const [n, x, y, flags, scene] of doors) {
		const read = async () => { if (scene) Story.setVar('VAR_SCENE_Unova' + n, scene); await visit(n); return !!world.warpAt(x, y); };
		for (const f of flags) Story.clearFlag(f);
		const shut = await read();
		for (const f of flags) Story.setFlag(f);
		const open = await read();
		for (const f of flags) Story.clearFlag(f);
		const again = await read();
		if (shut || !open || again) bad.push(`${n} ${x},${y}: ${[shut, open, again]}`);
	}
	A(!bad.length, `${doors.length} doors a story builds are doors from then on, and not before`, bad);
	const land = [];
	for (const m of UN) m.warp_events.forEach((e, i) => { if (e.dest_map === m.id && +e.dest_warp_id === i && !e.inert) land.push(`${m.name} #${i}`); });
	A(!land.length, 'a warp that only leads to itself is a place to land, not one to be caught by', land);
}

// ===== 2. the POKeDEX =====
const lines = n => json(`scripts/Unova${n}.json`);
{
	const dex = 'ENGINE_UNOVA_POKEDEX', text = JSON.stringify;
	const askers = UN.filter(m => text(lines(m.name.slice(5))).includes(`"flag":"${dex}"`)).map(m => m.name.slice(5));
	A(askers.length >= 20 && ['Route13', 'Route12', 'LacunosaTown', 'PlayersHouse1F', 'PlayersNeighborsHouse'].every(n => askers.includes(n)), `${askers.length} maps ask for the POKeDEX`, askers);
	A(UN.every(m => !text(lines(m.name.slice(5))).includes('"ENGINE_POKEDEX"')), '...and none for a flag nobody ever sets');
	Story.clearFlag(dex); await visit('Route13'); const hides = mapOf('Route13').object_events.filter(o => o.flag !== '0').map(o => o.local_id), up = () => npcs.list.filter(n => !n.hidden).map(n => n.ev.local_id).join();
	const without = up();
	Story.setFlag(dex); await visit('Route13'); const withIt = up();
	A(without !== withIt && without.length > withIt.length, 'Route 13 is barred until you have it', { hides, without, withIt });
	// the shop that sells three things to a stranger
	const shops = [];
	for (const has of [false, true]) {
		Story[has ? 'setFlag' : 'clearFlag'](dex);
		await visit('AspertiaPokecenter1F');
		runScriptLabel('Un_ScalingMartScript', null);
		if (!await until(() => shopMenu.open)) shops.push('no shop');
		shops.push(shopStockNow().join()); shopMenu.open = false; shopMenu.only = null; stop();
	}
	A(shops[0] === 'potion,antidote,parlyzheal' && shops[1] === 'pokeball,potion,antidote,parlyzheal', 'a shop has no BALLS for who has no POKeDEX', shops);
	Story.clearFlag(dex);
}

// ===== 3. where you wake up =====
{
	const lost = async () => { said = []; whiteOut(); await sleep(1); return healPoint(); };
	localStorage.removeItem('magepunk_healpoint_v1');
	await visit('StriatonPokecenter1F', 4, 5);
	let hp = await lost();
	A(hp?.map === 'UnovaStriatonPokecenter1F' && hp.x === 4 && hp.y === 5, 'walk into a CENTER of UNOVA, and that is where you wake up', hp);
	stop(); await visit('NuvemaTown', 5, 5); await visit('Route1', 31, 9);
	hp = await lost();
	A(hp?.map === 'UnovaStriatonPokecenter1F', '...and not on the road you fell on', hp);
	stop();
	await visit('AspertiaPokecenter1F', 3, 3); player.setTile(5, 4);
	S.party[0].curHP = 1; S.mapScripts = { Un_Nurse: [{ op: 'special', name: 'HealParty' }, { op: 'return' }] };
	runScriptLabel('Un_Nurse', null); await until(() => !cutscene.blocking);
	hp = healPoint();
	A(S.party[0].curHP === S.party[0].maxHP && hp.map === 'UnovaAspertiaPokecenter1F' && hp.x === 5 && hp.y === 4, 'a nurse heals, and you wake up in front of her', hp);
	await visit('PlayersHouse1F', 3, 3); runScriptLabel('Un_Nurse', null);
	A(healPoint().map === 'UnovaAspertiaPokecenter1F', 'a house is no CENTER', healPoint());
	// all the way: the words read, the screen faded, the map loaded
	let clock = performance.now();
	globalThis.requestAnimationFrame = f => f === Loop.tick ? 0 : setTimeout(f, 0);
	await visit('Route1', 31, 9); await lost();
	for (let i = 0; i < 900 && !(world.current.name === 'UnovaAspertiaPokecenter1F' && !S.loading); i++) { if (dialog.blocking) pressKey('z'); Loop.tick(clock += 50); await sleep(3); }
	A(world.current.name === 'UnovaAspertiaPokecenter1F' && player.tx === 5 && player.ty === 4 && S.party[0].curHP === S.party[0].maxHP, 'beaten on Route 1 you come to in UNOVA', [world.current.name, player.tx, player.ty]);
	globalThis.requestAnimationFrame = () => 0;
	stop();
	// who has just come and seen no CENTER yet; what he slept in before is far away
	localStorage.setItem('magepunk_healpoint_v1', JSON.stringify({ map: 'PalletTown', x: 6, y: 8 })); Story.clearFlag('UNOVA_BEGUN');
	await visit('NuvemaTown', 5, 5);
	A(healPoint().map === 'UnovaNuvemaTown', 'and before the first CENTER, where you first set foot', healPoint());
	const centres = UN.filter(m => m._spawn).map(m => m.name.slice(5));
	A(centres.length === 19 && UN.filter(m => /Pokecenter1F$/.test(m.name)).every(m => m._spawn) && centres.includes('PWTInside'), `${centres.length} CENTERS to wake up in`, centres);
}

// ===== 4. the last battle has no way out =====
/** Read a battle on until it asks what you do (or it is over). */
function toMenu() {
	const lines = [];
	for (let i = 0; i < 4000 && battle.active && battle.active.phase !== 'menu' && battle.active.phase !== 'done'; i++) {
		battle.update(0.1);
		if (battle.active?.msg && battle.active.msg !== lines[lines.length - 1]) lines.push(battle.active.msg);
	}
	return lines;
}
const over = () => { battle.active = null; };
{
	const last = Object.values(lines('ChampionsRoom')).filter(Array.isArray).flat().find(o => o.op === 'wildbattle');
	A(last?.noCatch === true && last.noRun === true, "the CHAMPION'S ROOM: the script itself says nobody leaves", last);
	const others = UN.flatMap(m => Object.values(lines(m.name.slice(5))).filter(Array.isArray).flat().filter(o => o.op === 'wildbattle' && (o.noRun || o.noCatch)).map(() => m.name));
	A(others.join() === 'UnovaChampionsRoom', '...and no other script does', others);
	await visit('ChampionsRoom', 7, 15);
	Bag.addItem('ultraball', 3 - Bag.count('ultraball'));
	const begin = async opts => { over(); S.party[0].curHP = S.party[0].maxHP; Scaling.startScriptedWildBattle('genesect', 70, opts); for (let i = 0; i < 200 && !battle.active; i++) await sleep(5); toMenu(); return battle.active; };
	const all = { noCatch: true, noRun: true };
	const tries = async (how, opts, wants) => {
		const a = await begin(opts); if (!a) return 'no battle';
		const turns = a.turnCount || 0, hp = a.me.curHP, balls = Bag.count('ultraball');
		how(a); const read = toMenu();
		const now = { gone: !battle.active || battle.active.phase === 'done' || battle.active.decided === 'escaped', turn: (battle.active?.turnCount || 0) !== turns || battle.active?.me.curHP !== hp, balls: balls - Bag.count('ultraball') };
		return { now, read, ok: Object.entries(wants).every(([k, v]) => now[k] === v) };
	};
	const run = b => { b.me.stats.spe = 999; b.menuIdx = 3; battle.key('z'); }, ball = () => battle.useItem('ultraball');
	let t = await tries(run, all, { gone: false, turn: false });
	A(t.ok, 'RUN: no, and it costs no turn', t);
	t = await tries(run, undefined, { gone: true });
	A(t.ok, '(from any other you do run)', t);
	t = await tries(ball, all, { gone: false, turn: false, balls: 0 });
	A(t.ok, 'a BALL stays in the BAG', t);
	t = await tries(b => { b.foe.stats.atk = b.foe.stats.spa = 1; ball(); }, { noCatch: true }, { gone: false, balls: 1 });   // (it hits back: weak, or now and then your one POKéMON faints)
	A(t.ok, "(a ghost's, the MAROWAK of Kanto, is spent, as ever)", t);
	const move = id => b => { const m = { id, name: battle.data.moves[id].name, pp: 5, maxPp: 5 }; b.me.moves = [m]; b.me.stats.spe = 999; battle.startQueue(() => battle.resolveTurn(m)); };
	const left = [], stay = [];
	for (const id of ['roar', 'whirlwind', 'teleport']) {
		t = await rolls(0.3, () => tries(move(id), all, { gone: false })); if (!t.ok) left.push(id, t);
		t = await rolls(0.3, () => tries(move(id), undefined, { gone: true })); if (!t.ok) stay.push(id, t);
	}
	A(!left.length, 'ROAR, WHIRLWIND, TELEPORT: they fail', left);
	A(!stay.length, '(and end any other)', stay);

	// a reload in the middle of it
	await begin(all);
	const snap = JSON.parse(JSON.stringify(battle.snapshot()));
	A(snap.noCatch === true && snap.noRun === true, 'the saved battle knows it', [snap.noCatch, snap.noRun]);
	over();
	localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'again', snap, end: { kind: 'wild' }, map: world.current.name }));
	const back = resumeSavedBattle();
	for (let i = 0; i < 200 && !battle.active; i++) await sleep(5);
	toMenu();
	A(back && battle.active?.noRun === true && battle.active.noCatch === true, '...and is the same one after a reload', [back, battle.active?.noRun]);
	run(battle.active); toMenu();
	A(battle.active && battle.active.phase === 'menu', '...with no way out of it either', battle.active?.phase);
	over(); await begin(undefined);
	const plain = battle.snapshot(); A(!plain.noRun && !plain.noCatch, '(another battle has no such thing)'); over();
}

// ===== 5. a rod's second chance =====
{
	await visit('Route19', 1, 1);
	const waters = encounters.data.MAP_UNOVA_ROUTE_19?.fishing; let spot = null;
	for (let y = 1; y < world.current.layout.height && !spot; y++) for (let x = 1; x < world.current.layout.width && !spot; x++) if (world.isPassable(x, y) && !world.isSurfable(x, y)) { const d = D4.find(([dx, dy]) => world.isSurfable(x + dx, y + dy)); if (d) spot = [x, y, d[2]]; }
	A(waters?.rate < waters?.upto && spot, 'Route 19 has water to fish in, and a chance beyond the fish', [waters?.rate, waters?.upto, spot]);
	player.setTile(spot[0], spot[1]); player.facing = spot[2];
	const things = ['pearl', 'bigpearl', 'heartscale'], got = [];
	const cast = async (rod, luck) => {
		const had = things.map(i => Bag.count(i)); said = [];
		if (!Bag.count(rod)) Bag.addItem(rod);
		bagMenu.open = true; bagMenu.picking = false;
		bagMenu.pocket = BAG_POCKETS.findIndex(p => p.test(Bag.ITEMS[rod], rod)); bagMenu.idx = bagEntries().findIndex(([id]) => id === rod);
		await rolls(luck, () => pressKey('z'));
		const what = things.filter((i, n) => Bag.count(i) === had[n] + 1).join();
		const bite = said.some(s => /bite/.test(s)); stop(); bagMenu.open = false;
		return what || (bite ? 'fish' : 'nothing');
	};
	const mid = (waters.rate + waters.upto) / 200;
	for (const rod of ['oldrod', 'goodrod', 'superrod']) got.push(await cast(rod, mid));
	A(got.join() === things.join(), 'each rod brings up a thing of its own', got);
	const rest = [await cast('superrod', 0.05), await cast('superrod', waters.rate / 100 - 0.01), await cast('superrod', waters.upto / 100 + 0.01)];
	A(rest.join() === 'fish,fish,nothing', 'below that a fish, above it nothing', rest);
	const odd = Object.entries(encounters.data).filter(([k, v]) => k.startsWith('MAP_UNOVA_') && v.fishing && !(v.fishing.rate < v.fishing.upto && v.fishing.finds?.length === 3 && v.fishing.finds.every(i => Bag.ITEMS[i])));
	A(!odd.length, 'every water of UNOVA has its three things', odd.map(o => o[0]));
}

// ===== 6. given once =====
{
	const has = () => Bag.count('masterball'), given = 'EVENT_UNOVA_GIVEN_PWTBACK_ROOM_MASTER_BALL', scene = 'Un_PWTBackRoom_MapScripts.PwtBackAfterWin3';
	Story.clearFlag(given); const start = has(), seen = [];
	for (let i = 0; i < 3; i++) {                       // the page is closed right after the gift: the scene starts over
		await visit('PWTBackRoom', 4, 8);
		runScriptLabel(scene, null);
		await until(() => flag(given) && (has() > start) && (i === 0 || dialog.blocking), 600);
		for (let n = 0; n < 40; n++) { cutscene.update(0.1); dialog.update(9); if (dialog.blocking) pressKey('z'); await sleep(2); }
		seen.push(has() - start); stop();
	}
	A(seen.join() === '1,1,1' && flag(given), 'a scene broken off after its gift and played again gives nothing twice', seen);
	// every scene that starts by itself, the ones no player can hold back
	const again = [];
	for (const m of UN) {
		const s = lines(m.name.slice(5)), roots = [...(s.__map__?.onFrame || []).map(o => o.label), ...(m.coord_events || []).map(c => c.script)];
		const todo = roots.filter(r => s[r]), seen = new Set(todo);
		while (todo.length) {
			const l = todo.pop();
			for (const o of s[l]) {
				if (/^give/.test(o.op) && !/\.__give\d+$/.test(l)) again.push(l);
				if (o.label && s[o.label] && !seen.has(o.label)) { seen.add(o.label); todo.push(o.label); }
			}
		}
	}
	A(!again.length, 'no scene that starts by itself gives a thing without noting it down', again);
}

// ===== 7. a keyboard on the screen =====
{
	stop(); starterMenu.open = false; battle.active = null;
	S.mapScripts = { Un_Still: [{ op: 'special', name: 'Un_TestStill' }, { op: 'return' }] };
	let clock = performance.now();
	const wait = secs => { for (let i = 0; i < secs * 20; i++) Loop.tick(clock += 50); };
	const still = () => { stop(); cutscene.run(S.mapScripts, 'Un_Still', { special: () => 'wait' }); wait(0.1); return cutscene.blocking; };
	A(still(), 'a scene waits', cutscene.blocking);
	wait(40);
	A(!cutscene.blocking, 'one that waits for nothing is stopped');
	askText({ title: 'NAME' });
	A(oskOpen() && still(), 'a scene waits for a name');
	wait(120);
	A(cutscene.blocking, '...for as long as you need to think of one');
	stop();
}

A(!odd.length, 'and nothing broke on the way', odd);
console.log(`
unova_fixes: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
