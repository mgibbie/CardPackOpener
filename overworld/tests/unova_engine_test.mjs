// unova_engine_test.mjs — UNOVA's side of the engine: every op, special and map field its scripts and maps use.
//   * the ops: `flagvar`, a menu's `b`, a battle that may be lost, a shop with a list and prices of its own
//   * every `Unova...` special (overworld/ow_unova.js), through the menus and by the keys a player has
//   * people who keep hours, trainers beaten by a flag, what they say after, people dressed by a var, falling boulders
//   * the state the story starts from: laid down once, also in an old save
//   * levels: nobody in UNOVA is more than 2 above your strongest
//   * and without the new fields all of it is as it was
// No browser: the whole game boots in node, on a page that is only a stand-in, and is stepped by hand. The scripts are
// made up here, so nothing depends on what the importer writes.
//   node overworld/tests/unova_engine_test.mjs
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
	Image: class { constructor() { this.width = this.height = this.naturalWidth = this.naturalHeight = 64; this.complete = true; this.dataset = {}; } set src(v) { setTimeout(() => this.onload?.({}), 0); } addEventListener(k, f) { if (k === 'load') setTimeout(f, 0); } decode() { return Promise.resolve(); } },
};
for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
const odd = [];
process.on('unhandledRejection', e => odd.push(String(e?.stack || e).slice(0, 300)));
// an old save, from before UNOVA
localStorage.setItem('magepunk_region', 'kanto');
localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true }, vars: { VAR_KEPT: 7 } }));

const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];   // (nothing of the page is open over the game)
const { S } = await import('../ow_state.js');
for (let i = 0; i < 800 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, cutscene, dialog, encounters, evolution, items, npcs, player, trainers, world } = await import('../ow_core.js');
const Story = await import('../events.js'), Bag = await import('../bag.js'), Clock = await import('../clock.js'), Phone = await import('../phone.js');
const { checkOnFrame, runScriptLabel } = await import('../ow_story.js');
const { canvasMenuOpen, pcMenu, pressKey, shopMenu } = await import('../ow_menukeys.js');
const { shopStockNow } = await import('../ow_pvp.js');
const { applyMapFixups, refreshMapContent } = await import('../ow_transitions.js');
const U = await import('../ow_unova.js'), Init = await import('../unova_init_events.js');
const { choiceMenu } = await import('../choice.js'), { radioMenu } = await import('../ow_features.js');
const { daycareMenu, partyPick } = await import('../ow_music.js'), { optionsMenu, townMap } = await import('../ow_menustate.js'), Fly = await import('../flydata.js'), Badges = await import('../badges.js'), { LOCKED_WARPS } = await import('../locked_warps_data.js');
const { syncFlaggedObjects } = await import('../ow_objsync.js'), Time = await import('../time_events.js');
const { interact } = await import('../ow_input.js'), Scaling = await import('../ow_scaling.js');
const { crystalTrainerHeader } = await import('../crystal_trainers.js');
const Prog = await import('../ow_progression.js');
const { objectGfx } = await import('../npcs.js'), { itemsOwns } = await import('../items.js');
const { buildMon } = await import('../battle.js');

A(!S.loading && world.current?.name === 'UnovaNuvemaTown' && battle.data?.species, 'the game boots on a map of UNOVA', [S.loading, world.current?.name]);
starterMenu.open = false;
const mon = (id, level, more = {}) => Object.assign(buildMon(id, level, battle.data), more);
S.party = [mon('pikachu', 40, { friend: 90 }), mon('snorlax', 30, { friend: 220 })];

// ===== a player =====
const V = v => Story.getVar(v), flag = f => Story.getFlag(f);
let said = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
/** Step whatever is running to its end: text is read on, and a menu gets the next of `keys` (or runs it, a function). */
async function go(keys = [], turns = 400) {
	const left = [...keys];
	for (let i = 0; i < turns && (cutscene.blocking || dialog.blocking || (canvasMenuOpen() && left.length)); i++) {
		cutscene.update(0.1); dialog.update(9);
		if (dialog.blocking) { pressKey('z'); continue; }
		if ((canvasMenuOpen() || evolution.blocking) && left.length) { const k = left.shift(); if (typeof k === 'function') k(); else pressKey(k); }
		await sleep(canvasMenuOpen() ? 1 : 8);
	}
	const over = !cutscene.blocking && !canvasMenuOpen();
	if (!over) { cutscene.stop(); dialog.pages = null; S.scriptMenu = false; for (const m of [shopMenu, pcMenu, partyPick, choiceMenu, radioMenu, daycareMenu, optionsMenu]) m.open = false; }
	return over;
}
Story.setVar('VAR_SCENE_UnovaAshore', 1);   // (the captain has met you: their scene would hold the controls whenever HUMILAU is loaded here)
/** Run a script. True when it came to its end by itself. */
async function play(ops, keys = [], labels = {}) {
	S.mapScripts = { ...labels, Un_Test: ops };
	said = [];
	if (!runScriptLabel('Un_Test', null)) throw new Error('the script did not start');
	return go(keys);
}
const END = { op: 'end' }, special = (name, more = {}) => ({ op: 'special', name, ...more }), mark = value => ({ op: 'setvar', var: 'VAR_T_GOT', value });
const real = { now: Date.now, random: Math.random, fetch: globalThis.fetch };
const tomorrow = async fn => { Date.now = () => real.now() + 86400000; try { return await fn(); } finally { Date.now = real.now; } };
const rolls = async (r, fn) => { Math.random = () => r; try { return await fn(); } finally { Math.random = real.random; } };

// ===== 1. the ops =====
Story.setFlag('EVENT_UNOVA_T1'); Story.clearFlag('EVENT_UNOVA_T2');
await play([{ op: 'flagvar', flag: 'EVENT_UNOVA_T1', store: 'VAR_T_A' }, { op: 'flagvar', flag: 'EVENT_UNOVA_T2', store: 'VAR_T_B' }, { op: 'flagvar', flag: 'EVENT_UNOVA_T1', store: 'VAR_RESULT' }, END]);
A(V('VAR_T_A') === 1 && V('VAR_T_B') === 0 && V('VAR_RESULT') === 1, 'flagvar: 1 for a flag that is set, else 0, into the var it names');

S.mapStrings = { ONE: 'ONE', TWO: 'TWO' };
const menu = more => [{ op: 'menupush', text: 'ONE', id: 1 }, { op: 'menupush', text: 'TWO', id: 2 }, { op: 'menu', ...more }, mark(1), END];
A(await play(menu({ b: 0 }), ['ArrowDown', 'z']) && V('VAR_RESULT') === 2, 'menu: the second line answers its id', V('VAR_RESULT'));
A(await play(menu({ b: 0 }), ['x']) && V('VAR_RESULT') === 0, 'menu with `b`: left with X, it answers that', V('VAR_RESULT'));
A(await play(menu({}), ['x', 'z']) && V('VAR_RESULT') === 1, 'menu without `b`: X does nothing, as ever', V('VAR_RESULT'));
A(await play(menu({ ignoreB: false }), ['x']) && V('VAR_RESULT') === 127, '...or answers 127 where the script lets you leave, as ever', V('VAR_RESULT'));

const wallet = n => Bag.setPurse({ money: n });
const mart = more => [{ op: 'openmart', ...more }, mark(5), END];
{
	const own = { items: ['ITEM_POTION', 'ITEM_NUGGET', 'ITEM_ANTIDOTE'], prices: { ITEM_POTION: 777, ITEM_NUGGET: 4500 } };
	wallet(20000); Story.setVar('VAR_T_GOT', 0);
	const seen = {}, nuggets = Bag.count('nugget'), potions = Bag.count('potion'), note = k => () => { seen[k] = Bag.getMoney(); };
	const over = await play(mart(own), [() => { seen.stock = shopStockNow().slice(); }, 'z', note('m1'), 'ArrowDown', 'z', note('m2'), 'z', note('m3'), () => { seen.flash = shopMenu.flash; }, 'ArrowDown', 'z', note('m4'), 'x']);
	A(over && seen.stock?.join() === 'potion,nugget,antidote' && V('VAR_T_GOT') === 5, 'openmart with `items`: it sells that list, in that order, and the script goes on after', seen);
	A(seen.m1 === 20000 - 777 && Bag.count('potion') === potions + 1, '...at its own prices', seen);
	A(seen.m2 === seen.m1 - 4500 && seen.m3 === seen.m2 && Bag.count('nugget') === nuggets + 1 && /tomorrow/i.test(JSON.stringify(seen.flash)), 'a price below what we buy it back for is good once a day (no money machine)', seen);
	A(seen.m4 === seen.m3 - Bag.ITEMS.antidote.price, 'what has no price of its own costs what it always does', seen);
	A(!shopMenu.only && !shopMenu.prices, 'the list is forgotten when the counter closes');
	await tomorrow(() => play(mart(own), ['ArrowDown', 'z', 'x']));
	A(Bag.count('nugget') === nuggets + 2, '...and there is another the next day', Bag.count('nugget') - nuggets);
	wallet(100);
	await play(mart(own), ['z', 'x']);
	A(Bag.getMoney() === 100, 'nobody buys what they cannot pay', Bag.getMoney());
	S.mapStrings = { Un_Text_T: 'HELLO THERE' };
	await play(mart({ ...own, greet: 'Un_Text_T' }), ['x']);
	A(said[0] === 'HELLO THERE', '`greet` is said before the counter opens', said);
	let std = []; await play(mart({}), [() => { std = shopStockNow().slice(); }, 'x']);
	A(std.length > 5 && std.includes('potion') && !std.includes('nugget'), 'openmart without `items`: the usual shop', std);
}

// a battle that may be lost
S.trainerTeams.UNOVA_TEST_ONE = { name: 'ONE', class: 'Youngster', party: [{ s: 'rattata', l: 5 }, { s: 'pidgey', l: 9, item: 'leftovers', shiny: true }] };
S.trainerTeams.UNOVA_TEST_BOSS = { name: 'BOSS', class: 'Youngster', boss: true, party: [{ s: 'rattata', l: 5 }, { s: 'pidgey', l: 9 }] };
S.mapStrings = { Un_Text_Win: 'W', Un_Text_Lose: 'L' };
let fight = null, outcome = 'victory';
battle.startTrainer = (party, foes, info, onEnd) => {
	setTimeout(() => { fight = { foes, info, end: { ...battle.endSpec } }; if (outcome === 'defeat') for (const m of party) m.curHP = 0; onEnd(outcome); }, 5);
	return true;
};
{
	const duel = more => [{ op: 'trainerbattle', args: ['TRAINER_UNOVA_TEST_ONE', 'Un_Text_Win'], ...more }, mark(9), END];
	const fought = async (more, how) => {
		outcome = how; Story.setVar('VAR_T_GOT', 0); Story.setVar('VAR_RESULT', 55); S.party.forEach(m => { m.curHP = 1; });
		await play(duel(more));
		return { r: V('VAR_RESULT'), on: V('VAR_T_GOT') === 9, said: said.join('|'), healed: S.party.every(m => m.curHP === m.maxHP), map: world.current.name, end: fight?.end };
	};
	const w = await fought({ canLose: true, lose: 'Un_Text_Lose' }, 'victory'), l = await fought({ canLose: true, lose: 'Un_Text_Lose' }, 'defeat');
	A(w.r === 0 && w.on && w.said === 'W', 'a battle that may be lost: 0 when you won, the win text, and on', w);
	A(l.r === 1 && l.on && l.said === 'L' && l.healed && l.map === 'UnovaNuvemaTown', '...1 when you lost: the other text, your team is healed, no white-out, and on', l);
	A(l.end?.canLose === true, '...and a battle resumed after a reload knows it too', l.end);
	const n = await fought({ canLose: true, lose: null }, 'defeat');
	A(n.r === 1 && n.on && n.said === '', '...with nothing to say, nothing is said', n);
	const old = await fought({}, 'victory');
	A(old.r === 1 && old.on && old.said === 'W' && !old.end?.canLose, 'without canLose a win is 1, as ever', old);
	const white = await fought({}, 'defeat');
	A(!white.on, '...and a loss stops the script', white);
	await sleep(600); for (let i = 0; i < 200 && S.loading; i++) await sleep(20);
	dialog.pages = null; cutscene.stop();
	if (world.current.name !== 'UnovaNuvemaTown') { await world.load('UnovaNuvemaTown'); await refreshMapContent('UnovaNuvemaTown'); }
	dialog.pages = null; cutscene.stop();
}

// ===== 2. levels, and the wild =====
{
	S.party.forEach(m => { m.curHP = m.maxHP; });
	const levels = async id => { outcome = 'victory'; await play([{ op: 'trainerbattle', args: [id] }, END]); return fight.foes.map(m => m.level).join(); };
	A(await levels('TRAINER_UNOVA_TEST_ONE') === '40,41', "a trainer's team stands at your strongest, its ace 1 above", fight.foes.map(m => m.level));
	A(fight.foes[1].heldItem === 'leftovers' && fight.foes[1].shiny === true && !fight.foes[0].heldItem && !fight.foes[0].shiny, '...holding what its team says, and shiny where it says so');
	A(await levels('TRAINER_UNOVA_TEST_BOSS') === '41,42' && fight.info.boss === true, "a boss's 1 above, its ace 2", fight.foes.map(m => m.level));
	const wild = Array.from({ length: 80 }, () => Scaling.wildEncounterLevel(5));
	A(Math.min(...wild) === 40 && Math.max(...wild) === 42, 'wild ones are 0 to 2 above', [...new Set(wild)]);
	const id = world.current.map.id; world.current.map.id = 'MAP_PALLET_TOWN';
	A(!Scaling.inUnova() && Scaling.wildEncounterLevel(5) === 5, '...only on a map of UNOVA: KANTO keeps its own', Scaling.wildEncounterLevel(5));
	world.current.map.id = id; A(Scaling.inUnova(), '(which this is)');
	// a list of the source's own stands as it is written: no night dwellers of ours, no ice
	const list = { rate: 100, raw: true, slots: [{ id: 'rattata', w: 100, min: 5, max: 5 }] }, was = encounters.data[id], at = world.behaviorAt;
	encounters.data[id] = { land: list, fishing: list };
	const met = new Set(); for (let i = 0; i < 200; i++) met.add(encounters.fish(id, 'super')?.id);
	A([...met].join() === 'rattata', "a `raw` list is the source's: nothing of ours is put over it", [...met]);
	if (was) encounters.data[id] = was; else delete encounters.data[id];
	world.behaviorAt = at;
}

// ===== 2b. coming ashore, and the doors its scripts shut =====
{
	const J = f => JSON.parse(fs.readFileSync(new URL('../../' + f, import.meta.url), 'utf8')), row = J('overworld/regions_extra.json').find(r => r.region === 'UNOVA'), { arrive } = row, back = world.current.name;
	await world.load(arrive.file); await refreshMapContent(arrive.file);
	const seen = new Set([arrive.x + ',' + arrive.y]), doors = new Set(), todo = [[arrive.x, arrive.y]];
	while (todo.length) {
		const [x, y] = todo.pop(), w = world.warpAt(x, y); if (w) { doors.add(w.dest_map); continue; }
		for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = `${x + i},${y + j}`; if (!seen.has(k) && world.isPassable(x + i, y + j) && !world.isSurfable(x + i, y + j)) { seen.add(k); todo.push([x + i, y + j]); } }
	}
	const [cx, cy] = arrive.captain, open = (x, y) => world.isPassable(x, y) && !world.isSurfable(x, y) && !world.warpAt(x, y);
	A(open(arrive.x, arrive.y) && open(cx, cy) && Math.abs(cx - arrive.x) + Math.abs(cy - arrive.y) <= 3 && seen.has(arrive.captain.join()) && ['MARLONS_HOUSE', 'HUMILAU_GYM', 'HUMILAU_POKECENTER_1F'].every(n => doors.has('MAP_UNOVA_' + n)), 'where the ship puts you ashore, the captain, the CENTER, the first house and the GYM can be walked to', [...doors]);
	const wrong = [], list = Object.entries(LOCKED_WARPS).filter(([m]) => /^Unova/.test(m));
	for (const [m, cells] of list) {
		await world.load(m);
		const blocks = []; JSON.stringify(J(`overworld/data/scripts/${m}.json`), (k, v) => { if (v?.op === 'changeblock') blocks.push(v); return v; });
		for (const c of cells) {
			const [x, y] = c.split(',').map(Number), g = world.current.layout.map, was = g[y][x], door = () => { const b = world.behaviorAt(x, y); return b >= 0x60 && b <= 0x6e; };
			const vals = [was, ...blocks.flatMap(o => o.cells.flatMap((v, q) => v != null && o.x + (q & 1) === x && o.y + (q >> 1) === y ? [v] : []))], got = new Set();
			for (const v of vals) { g[y][x] = v; const open = world.isPassable(x, y); got.add(open); if (open !== (!(v & 0xC00) || door())) wrong.push([m, c, v]); }
			g[y][x] = was; if (got.size !== 2) wrong.push([m, c, 'never shut, or never open']);
		}
	}
	// (four of the story's maps, and the three with a way to a legendary: MISTRALTON CAVE, PINWHEEL FOREST, VICTORY ROAD)
	A(list.length === 7 && !wrong.length, 'a door a script shuts is a wall until a script opens it: ' + list.map(([m, c]) => m + ' ' + c.length).join(', '), wrong);
	await world.load(back); await refreshMapContent(back);
}

// ===== 3. the specials =====
const answer = async (name, more, keys) => { Story.setVar('VAR_RESULT', 99); return await play([special(name, more), END], keys) ? V('VAR_RESULT') : 'stuck'; };
const buffer = async n => { const s = said; S.mapStrings = { Un_Text_B: `<{STR_VAR_${n}}>` }; await play([{ op: 'msg', text: 'Un_Text_B' }, END]); const r = said[0]; said = s; return r; };
{   // menus of the game, under a script, by keys alone
	const seen = {}, under = (name, more, keys, got) => play([special(name, more), mark(got), END], [() => { seen[name] = { pc: pcMenu.open, radio: radioMenu.open, day: daycareMenu.open, credits: optionsMenu.open && optionsMenu.mode, map: townMap.open && townMap.viewOnly && Fly.REGION_ORDER[townMap.region], held: cutscene.blocking && V('VAR_T_GOT') !== got }; }, ...keys]).then(ok => ok && V('VAR_T_GOT') === got && seen[name]?.held);
	A(await under('UnovaPC', {}, ['x', 'x', 'x'], 11) && seen.UnovaPC.pc, 'UnovaPC: the storage PC opens, takes keys, and the script waits for it', seen.UnovaPC);
	A(await under('UnovaRadio', { channel: 'MAPRADIO_POKEMON_CHANNEL' }, ['x', 'x'], 12) && seen.UnovaRadio.radio, 'UnovaRadio: the radio', seen.UnovaRadio);
	A(await under('UnovaDayCare', {}, ['x', 'x', 'x'], 13) && seen.UnovaDayCare.day, 'UnovaDayCare: the DAY CARE', seen.UnovaDayCare);
	A(await under('UnovaCredits', {}, ['z', 'x', 'x'], 14) && seen.UnovaCredits.credits === 'credits' && !optionsMenu.open, 'UnovaCredits: the credits, and then the script again', seen.UnovaCredits);
	A(!S.scriptMenu, 'and afterwards a running script has the keys again');
	S.mapScripts = { Un_Test: [{ op: 'wait', frames: 9999 }, END] }; runScriptLabel('Un_Test', null); pressKey('Enter');
	A(!canvasMenuOpen(), 'a script with no such menu up still swallows every key'); cutscene.stop();
	A(await under('UnovaTownMap', {}, ['x'], 15) && seen.UnovaTownMap.map === 'unova' && !townMap.open, "UnovaTownMap: UNOVA's page of the town map, to look at", seen.UnovaTownMap);
	const page = Fly.FLY.unova; delete Fly.FLY.unova;
	A(await play([special('UnovaTownMap'), END]) && /NUVEMA TOWN/.test(said[0]), '...and while it has no page, a line that says where you are', said);
	Fly.FLY.unova = page;
}
const [PIKA, LAX] = S.party, egg = mon('togepi', 5, { isEgg: true });
A(await answer('UnovaShowMon', {}, ['ArrowDown', 'z']) === Story.resolveValue('SPECIES_SNORLAX') && await buffer(1) === '<SNORLAX>', 'UnovaShowMon: the one you point at, its name in the first buffer', V('VAR_RESULT'));
{
	const isIt = async s => { await play([special('UnovaShowMon'), { op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: s }, label: 'Un_Yes' }, mark(0), END], ['ArrowDown', 'z'], { Un_Yes: [mark(1), END] }); return V('VAR_T_GOT'); };
	A(await isIt('SPECIES_SNORLAX') === 1 && await isIt('SPECIES_MEW') === 0, '...and a script can compare it with a species');
}
A(await answer('UnovaShowMon', {}, ['x']) === 0, '...0 when you will not');
A(await answer('UnovaHiddenPower', {}, ['z']) === 2 && await buffer(1) === '<PIKACHU>' && await buffer(2) === `<${battle.hiddenPowerTypeOf(PIKA).toUpperCase()}>`, 'UnovaHiddenPower: its name, then the type', [V('VAR_RESULT'), await buffer(1), await buffer(2)]);
A(await answer('UnovaHiddenPower', {}, ['x']) === 0, '...0 when you will not');
S.party = [PIKA, LAX, egg];
const EGG = ['ArrowDown', 'ArrowDown', 'z'];
A(await answer('UnovaHiddenPower', {}, EGG) === 1, '...1 for an EGG', V('VAR_RESULT'));
A(await answer('UnovaShowMon', {}, EGG) === 0, 'an EGG is nobody to show', V('VAR_RESULT'));
PIKA.ivs = { hp: 31, atk: 3, def: 10, spa: 20, spd: 27, spe: 0 };
await answer('UnovaDVChecker', {}, ['z']);
A(/HP: 31 of 31, perfect/.test(said.join()) && /SPEED: 0 of 31, poor/.test(said.join()), 'UnovaDVChecker: says what it was born with, stat by stat', said);
A(await answer('UnovaDVChecker', {}, ['x']) === 99 && said.length === 1, '...or lets you go');
A(await answer('UnovaHaircut', {}, EGG) === 1 && await answer('UnovaHaircut', {}, ['x']) === 0, 'UnovaHaircut: 1 for an EGG, 0 when you will not');
{
	const tries = [];
	for (const r of [0.1, 0.4, 0.9]) { PIKA.friend = 90; tries.push([await rolls(r, () => answer('UnovaHaircut', {}, ['z'])), PIKA.friend]); }
	A(JSON.stringify(tries) === '[[2,91],[3,93],[4,100]]', '...2, 3 or 4, each happier than the last', tries);
	PIKA.friend = 254; await rolls(0.9, () => answer('UnovaHaircut', {}, ['z']));
	A(PIKA.friend === 255, '...never above 255', PIKA.friend);
}
PIKA.evs = { hp: 0, atk: 100, def: 0, spa: 0, spd: 0, spe: 0 };
A(await answer('UnovaStatExp', { stat: 'atk', need: 100 }, ['z']) === 0 && !said.length, 'UnovaStatExp: 0 when it has trained enough', [V('VAR_RESULT'), said]);
A(![0, 99, 'stuck'].includes(await answer('UnovaStatExp', { stat: 'atk', need: 101 }, ['z'])) && said.length === 1 && ![0, 99, 'stuck'].includes(await answer('UnovaStatExp', { stat: 'spe', need: 1 }, ['x'])), '...anything else when not, and it says so');
PIKA.friend = 123;
A(await answer('UnovaHappiness') === 123 && await buffer(1) === '<PIKACHU>', "UnovaHappiness: the first one's, its name in the first buffer");
A(await answer('UnovaHasSpecies', { species: 'SPECIES_SNORLAX' }) === 1 && await answer('UnovaHasSpecies', { species: 'SPECIES_MEW' }) === 0 && await answer('UnovaHasSpecies', { species: 'SPECIES_TOGEPI' }) === 0, 'UnovaHasSpecies: with you or not (an EGG is not)');
{   // moves
	const known = () => PIKA.moves.map(m => m.id).join();
	PIKA.moves = ['tackle', 'growl'].map(id => ({ id, name: battle.data.moves[id].name, pp: 5, maxPp: 5 }));
	await answer('UnovaMoveDeleter', {}, ['z', 'ArrowDown', 'z']);
	A(known() === 'tackle', 'UnovaMoveDeleter: the move you point at is gone', known());
	await answer('UnovaMoveDeleter', {}, ['z']);
	A(known() === 'tackle' && said.length === 1, '...but never its last');
	const tutor = { move: 'MOVE_THUNDERBOLT' };
	A(await answer('UnovaMoveTutor', tutor, ['x']) === 1 && known() === 'tackle', 'UnovaMoveTutor: 1 when it is not taught', [V('VAR_RESULT'), known()]);
	A(await answer('UnovaMoveTutor', tutor, ['z']) === 0 && known() === 'tackle,thunderbolt', '...0 when it is', [V('VAR_RESULT'), known()]);
	PIKA.moves = PIKA.moves.slice(0, 1);
	const back = await answer('UnovaMoveReminder', {}, ['z', 'z', 'z', 'z']);
	A(back === 0 && PIKA.moves.length === 2, 'UnovaMoveReminder: 0 when it learned one again', [back, known()]);
	A(await answer('UnovaMoveReminder', {}, ['x']) === 1 && !Object.hasOwn(cutscene, 'resume'), '...1 when not', V('VAR_RESULT'));
	A(await answer('UnovaMoveReminder', {}, ['z', 'x', 'x', 'x']) === 1 && PIKA.moves.length === 2 && !Object.hasOwn(cutscene, 'resume'), '...also when you back out of the list', [V('VAR_RESULT'), known()]);
}
await answer('UnovaNameRater', {}, ['x']);
A(said.length === 1, 'UnovaNameRater: backing out is a line of its own', said);
await answer('UnovaNameRater', {}, EGG);
A(said.length === 1 && /EGG/.test(said[0]), '...an EGG has no name to change', said);

{   // grottoes
	const list = Array.from({ length: 16 }, (_, i) => ['ITEM_POTION', 'ITEM_ANTIDOTE', 'ITEM_NUGGET', 'ITEM_PEARL'][i % 4]), g = { id: 'T1', items: list };
	A(await answer('UnovaGrotto', g) === 1 && list.includes(V('VAR_UNOVA_ITEM')), 'UnovaGrotto: something is there, by its symbol', V('VAR_UNOVA_ITEM'));
	const it = V('VAR_UNOVA_ITEM'), n = Bag.count(Story.itemId(it));
	A(await buffer(1) === `<${Bag.ITEMS[Story.itemId(it)].name.toUpperCase()}>`, '...its name in the first buffer', await buffer(1));
	let same = true; for (let i = 0; i < 12; i++) { await answer('UnovaGrotto', g); same &&= V('VAR_UNOVA_ITEM') === it; }
	A(same, '...the same one until you take it');
	await play([{ op: 'give', item: 'VAR_UNOVA_ITEM' }, special('UnovaGrottoTaken', { id: 'T1' }), END]);
	A(Bag.count(Story.itemId(it)) === n + 1, '...and a script gives it by that var', [it, n, Bag.count(Story.itemId(it))]);
	A(await answer('UnovaGrotto', g) === 0 && await answer('UnovaGrotto', { ...g, id: 'T2' }) === 1, 'UnovaGrottoTaken: nothing more there today, but in another there is');
	A(await tomorrow(() => answer('UnovaGrotto', g)) === 1, '...and something again the next day');
}
const bit = { morning: 1, day: 2, night: 4 }[Clock.phase()];
A(await answer('UnovaTime', { mask: bit }) === 1 && await answer('UnovaTime', { mask: 7 ^ bit }) === 0 && await answer('UnovaTime', { mask: 7 }) === 1, "UnovaTime: by the game's clock");
A(await answer('UnovaWeekday') === new Date().getDay(), 'UnovaWeekday: Sunday is 0');
A(await answer('UnovaBadgeCount') === 0, 'UnovaBadgeCount: none yet');
for (const f of ['ENGINE_UNOVA_TOXICBADGE', 'ENGINE_UNOVA_WAVEBADGE', 'ENGINE_ZEPHYRBADGE']) Story.setFlag(f);
A(await answer('UnovaBadgeCount') === 2 && U.UNOVA_BADGES.length === 8, "...then UNOVA's own, nobody else's");
{
	const t0 = real.now(); await play([special('UnovaQuake', { frames: 12 }), mark(21), END]);
	A(V('VAR_T_GOT') === 21 && real.now() - t0 >= 180, 'UnovaQuake: shakes, and the script waits for it', real.now() - t0);
}
S.party.forEach(m => { m.curHP = 1; });
A(!Badges.isChampion('UNOVA') && Badges.isExtraRegion('UNOVA'), 'UNOVA has a table of badges, and no Champion yet');
await play([special('UnovaHallOfFame'), END]);
A(Badges.isChampion('UNOVA'), 'UnovaHallOfFame: its League is won');
A(PIKA.curHP === PIKA.maxHP && /PIKACHU, Lv 40/.test(said.join()) && !/TOGEPI/.test(said.join()), 'UnovaHallOfFame: your team is written down and healed (no EGG)', said);
A(await play([special('UnovaNoSuchThing'), mark(22), END]) && V('VAR_T_GOT') === 22, 'a special nobody knows holds nothing up');

// ===== 4. calls to come =====
{
	const asked = [], map = world.current.map, was = { id: map.id, type: map.map_type };
	globalThis.fetch = async u => { asked.push(String(u)); return /UnovaCalls/.test(u) ? new Response(JSON.stringify(/scripts/.test(u) ? { Un_Call_TEST: [{ op: 'msg', text: 'Un_Text_Ring' }, END] } : { Un_Text_Ring: 'RING' })) : real.fetch(u); };
	S.mapScripts = {}; S.mapStrings = {};
	A(!U.checkUnovaCall() && !asked.length, 'no call is due: nothing rings, nothing is fetched', asked);
	await play([special('UnovaCall', { call: 'TEST' }), END]);
	map.map_type = 'MAP_TYPE_INDOOR'; U.checkUnovaCall(); await sleep(60);
	A(!cutscene.blocking && V('VAR_UNOVA_CALL') === 'TEST', 'a call waits while you are indoors');
	map.map_type = 'MAP_TYPE_TOWN'; map.id = 'MAP_ROUTE1'; U.checkUnovaCall(); await sleep(60);
	A(!cutscene.blocking && V('VAR_UNOVA_CALL') === 'TEST' && !asked.length, '...and outside UNOVA');
	map.id = was.id; said = [];
	U.checkUnovaCall(); for (let i = 0; i < 50 && !cutscene.blocking; i++) await sleep(10);
	await go();
	A(said.join() === 'RING' && V('VAR_UNOVA_CALL') === 0 && !U.checkUnovaCall(), 'outdoors, with nothing else going on, it rings, once', [said, asked]);
	await play([special('UnovaCall', { call: 'TEST' }), special('UnovaCall', { call: 'NONE' }), END]);
	A(V('VAR_UNOVA_CALL') === 0, 'NONE takes it back');
	map.map_type = was.type; globalThis.fetch = real.fetch;
}

// ===== 5. the people on the map =====
const map = world.current.map, evs0 = map.object_events, boulders0 = map._boulders;
const person = more => ({ type: 'object', local_id: 'T', graphics_id: 'OBJ_EVENT_GFX_BOY_1', x: 3, y: 3, elevation: 3, movement_type: 'MOVEMENT_TYPE_FACE_DOWN', movement_range_x: 0, movement_range_y: 0, trainer_type: 'TRAINER_TYPE_NONE', trainer_sight_or_berry_tree_id: '0', script: 'Un_Test', flag: '0', ...more });
const stand = async (...evs) => { map.object_events = evs; await npcs.loadForMap(); await trainers.loadForMap(); items.loadForMap(); };
const at = (x, y) => { player.tx = x; player.ty = y; player.x = player.px = x * 16; player.y = player.py = y * 16; };
const home = [player.tx, player.ty];
{
	const h = Clock.hour(), T = Story.timeMatches, w = n => (h + n + 24) % 24, off = 7 ^ bit;
	A(T({}) && T(person()) && !Story.objectHiddenByFlag(person()), 'a person without hours is always there');
	A(T({ hours: [w(-1), w(1)] }) && T({ hours: [h, w(2)] }) && T({ hours: [w(-2), h] }) && !T({ hours: [w(2), w(4)] }) && !T({ hours: [w(-4), w(-2)] }), '`hours` counts both ends, past midnight too');
	A(T({ time_mask: bit }) && !T({ time_mask: off }) && Story.objectHiddenByFlag(person({ time_mask: off })), '`time_mask` is by the time of day');
	A(Story.objectHiddenByFlag(person({ time_mask: bit, flag: 'EVENT_UNOVA_T1' })), '...and its flag hides it still');
	await stand(person(), person({ local_id: 'N', x: 5, time_mask: off }));
	const there = () => npcs.list.filter(n => !n.hidden).map(n => n.ev.local_id).sort().join();
	A(there() === 'T', 'who is not there at this hour is not placed', there());
	// ...and one goes and another comes while you stand there, but only out of sight
	const here = person({ local_id: 'H', x: 3, y: 3, time_mask: bit }), later = person({ local_id: 'L', x: 4, y: 3, time_mask: off });
	await stand(here, later, person({ local_id: 'P', x: 5, y: 3 }));
	const turn = to => { here.time_mask = to; later.time_mask = 7 ^ to; };
	turn(off); at(3, 4); syncFlaggedObjects(); await sleep(80);
	A(there() === 'H,P', 'the hour turns: nobody goes or comes in plain sight', there());
	at(60, 60); syncFlaggedObjects(); await sleep(80);
	A(there() === 'L,P', '...out of sight one goes and the other comes', there());
	turn(bit); syncFlaggedObjects(); await sleep(80);
	A(there() === 'H,P', '...and back again', there());
	at(...home);
}
{   // dressed by a var
	Story.setVar('VAR_OBJ_GFX_ID_UN3', 'OBJ_EVENT_GFX_UNOVA_BIANCA'); Story.setVar('VAR_OBJ_GFX_ID_3', 'OBJ_EVENT_GFX_BOY_2'); Story.setVar('VAR_OBJ_GFX_ID_UN6', 0);
	A(objectGfx({ graphics_id: 'OBJ_EVENT_GFX_VAR_UN3' }) === 'OBJ_EVENT_GFX_UNOVA_BIANCA' && objectGfx({ graphics_id: 'OBJ_EVENT_GFX_VAR_3' }) === 'OBJ_EVENT_GFX_BOY_2' && objectGfx({ graphics_id: 'OBJ_EVENT_GFX_BOY_1' }) === 'OBJ_EVENT_GFX_BOY_1', 'VAR_UN0..UN6 wear what their var names, VAR_0..VAR_F as before');
	await stand(person({ graphics_id: 'OBJ_EVENT_GFX_VAR_UN3' }), person({ local_id: 'O', x: 4, graphics_id: 'OBJ_EVENT_GFX_VAR_UN6' }), person({ local_id: 'W', x: 5, graphics_id: 'OBJ_EVENT_GFX_VAR_UN3', trainer_type: 'TRAINER_TYPE_NORMAL', trainer_sight_or_berry_tree_id: '2', script: 'Un_TrainerW' }));
	A(npcs.list.map(n => n.ev.local_id).join() === 'T' && trainers.list.map(t => t.ev.local_id).join() === 'W', 'a person and a trainer are drawn so; one whose var names nobody is not', [npcs.list.map(n => n.ev.local_id), trainers.list.map(t => t.ev.local_id)]);
	const faces = fs.readdirSync(path.join(D, 'people')).filter(f => /^unova_.*\.png$/.test(f)).map(f => 'OBJ_EVENT_GFX_' + f.slice(0, -4).toUpperCase());
	const lost = []; for (const g of faces) if (itemsOwns(g) || !await npcs.build(person({ graphics_id: g }))) lost.push(g);
	A(faces.length > 40 && !lost.length, `each of the ${faces.length} pictures of UNOVA's people draws a person`, lost);
}

// ===== 6. trainers =====
{
	const tr = person({ local_id: 'TR', trainer_type: 'TRAINER_TYPE_NORMAL', trainer_sight_or_berry_tree_id: '3', script: 'Un_TrainerTest', beat: 'EVENT_UNOVA_GYM_BEATEN' }), plain = person({ local_id: 'PL', x: 6, trainer_type: 'TRAINER_TYPE_NORMAL', trainer_sight_or_berry_tree_id: '3', script: 'Un_TrainerPlain' });
	Story.clearFlag('EVENT_UNOVA_GYM_BEATEN'); await stand(tr, plain);
	const [a, b] = ['TR', 'PL'].map(id => trainers.list.find(t => t.ev.local_id === id));
	A(a && b && !trainers.isDefeated(a) && !trainers.isDefeated(b), 'two trainers, neither beaten');
	Story.setFlag('EVENT_UNOVA_GYM_BEATEN');
	A(trainers.isDefeated(a) && !trainers.isDefeated(b), "`beat`: the leader's flag beats the gym's trainers, and nobody else");
	A(!crystalTrainerHeader(world, 'Un_TrainerTest'), "a UNOVA label is no header of JOHTO's");
	const labels = { Un_TrainerTest: [{ op: 'setvar', var: 'VAR_T_WHO', value: 1 }, { op: 'trainerbattle', args: ['TRAINER_UNOVA_TEST_ONE'] }, END], 'Un_TrainerTest.__after': [{ op: 'setvar', var: 'VAR_T_WHO', value: 2 }, END] };
	at(3, 4); player.facing = 'up'; player.dir = 'up'; player.moving = false; if (a.elev !== undefined) player.elev = a.elev;
	S.mapScripts = { ...labels }; Story.setVar('VAR_T_WHO', 0); said = []; interact(); await go();
	A(V('VAR_T_WHO') === 2, 'talking to a beaten one runs `<label>.__after`', [V('VAR_T_WHO'), said]);
	delete S.mapScripts['Un_TrainerTest.__after']; Story.setVar('VAR_T_WHO', 0); interact(); await go();
	A(V('VAR_T_WHO') !== 2, '...and without one, what it always did', V('VAR_T_WHO'));
	// the first meeting: its script, the battle, and from then on it is beaten
	at(6, 4); S.mapScripts = { Un_TrainerPlain: labels.Un_TrainerTest, 'Un_TrainerPlain.__after': labels['Un_TrainerTest.__after'] };
	outcome = 'victory'; fight = null; Story.setVar('VAR_T_WHO', 0); interact(); for (let i = 0; i < 100 && !fight; i++) { trainers.update?.(0.1); await go(); await sleep(5); }
	A(V('VAR_T_WHO') === 1 && fight && trainers.isDefeated(b), 'the first meeting runs `<label>`, and winning beats it', [V('VAR_T_WHO'), !!fight, trainers.isDefeated(b)]);
	interact(); await go(); A(V('VAR_T_WHO') === 2, '...and then it has its other line', V('VAR_T_WHO'));
	// `<label>.Script` is what it says when talked to: it must not play by itself after the win, nor on the next visit (Route 1's maid did)
	S.mapScripts['Un_TrainerPlain.Script'] = [{ op: 'setvar', var: 'VAR_T_WHO', value: 3 }, END]; Story.setVar('VAR_T_WHO', 0);
	Prog.runPostBattleScript('Un_TrainerPlain', b); await go(); A(V('VAR_T_WHO') === 0, 'a win does not play `<label>.Script` a second time', V('VAR_T_WHO'));
	Prog.catchUpPostBattleScripts(); await go(); A(V('VAR_T_WHO') === 0, '...and neither does coming back to the map', V('VAR_T_WHO'));
	delete S.mapScripts['Un_TrainerPlain.__after']; Prog.catchUpPostBattleScripts(); await go();
	A(V('VAR_T_WHO') === 3, "...while JOHTO's, which have no `.__after`, still catch up", V('VAR_T_WHO'));
	at(...home);
}

// ===== a map's first scene =====
{
	const scene = v => { S.mapScripts = { __map__: { onFrame: [{ var: v, value: 0, label: 'Un_Enter' }] }, Un_Enter: [{ op: 'setvar', var: 'VAR_T_SCENE', value: 1 }, { op: 'setvar', var: v, value: 1 }, END] }; Story.setVar('VAR_T_SCENE', 0); checkOnFrame(); };
	scene('VAR_SCENE_UnovaTestRoom'); await go(); A(V('VAR_T_SCENE') === 1, "UNOVA's scene 0 plays on the first visit, though nothing ever set its var", V('VAR_T_SCENE'));
	Story.setVar('VAR_T_SCENE', 0); checkOnFrame(); await go(); A(V('VAR_T_SCENE') === 0, '...once', V('VAR_T_SCENE'));
	scene('VAR_SCENE_TestRoom'); await go(); A(V('VAR_T_SCENE') === 0, "JOHTO's stays asleep, as it always did", V('VAR_T_SCENE'));
	S.mapScripts = {};
}

// ===== 7. boulders and balls =====
{
	const rock = person({ local_id: 'ROCK_A', graphics_id: 'OBJ_EVENT_GFX_PUSHABLE_BOULDER', script: '0x0', flag: 'EVENT_UNOVA_ROCK_A' }), other = { ...rock, local_id: 'ROCK_B', y: 8, flag: 'EVENT_UNOVA_ROCK_B' };
	const was = { isPassable: world.isPassable, isSurfable: world.isSurfable, blocked: player.blocked };
	world.isPassable = () => true; world.isSurfable = () => false; player.blocked = () => false; S.strengthActive = true;
	for (const r of [rock, other]) Story.clearFlag(r.flag);
	await stand(rock, other);
	map._boulders = [{ x: 5, y: 3, who: 'ROCK_A', flag: 'EVENT_UNOVA_ROCK_A', label: 'Un_Fell' }, { x: 4, y: 8, who: 'ROCK_A', flag: 'EVENT_UNOVA_WRONG', label: 'Un_Fell' }];
	S.mapScripts = { Un_Fell: [{ op: 'addvar', var: 'VAR_T_FELL', value: 1 }, END] }; Story.setVar('VAR_T_FELL', 0);
	const push = (x, y) => { at(x - 1, y); player.moving = false; return player.pushBoulder(x, y, 1, 0); }, rocks = () => items.fieldObjs.length;
	A(rocks() === 2 && push(3, 3) && rocks() === 2 && !flag('EVENT_UNOVA_ROCK_A'), 'a boulder pushed onto plain floor just moves', items.fieldObjs);
	await go(); push(4, 3); await go(); await sleep(400); await go();
	A(rocks() === 1 && flag('EVENT_UNOVA_ROCK_A') && V('VAR_T_FELL') === 1, '`_boulders`: onto its hole it is gone, its flag set, and its script has run', [rocks(), flag('EVENT_UNOVA_ROCK_A'), V('VAR_T_FELL')]);
	push(3, 8); await go(); await sleep(400);
	A(rocks() === 1 && !flag('EVENT_UNOVA_WRONG') && V('VAR_T_FELL') === 1, 'another boulder on that spot does nothing: it is not its hole');
	items.loadForMap(); A(rocks() === 1, 'come back later: it is still gone', rocks());
	Object.assign(world, { isPassable: was.isPassable, isSurfable: was.isSurfable }); player.blocked = was.blocked; S.strengthActive = false; delete map._boulders;
	at(...home);
	await stand(person({ local_id: 'BALL', graphics_id: 'OBJ_EVENT_GFX_ITEM_BALL', script: 'Un_BallScript' }));
	S.mapScripts = { Un_BallScript: [mark(31), END] };
	at(3, 4); player.facing = 'up'; interact(); await go();
	A(V('VAR_T_GOT') === 31, 'a ball with a script of its own runs it', [V('VAR_T_GOT'), said, items.balls]);
	at(...home);
}
map.object_events = evs0; if (boulders0) map._boulders = boulders0;

// ===== 8. the start =====
{
	A(flag('UNOVA_BEGUN') && V('VAR_KEPT') === 7 && flag('intro_done'), 'the start is laid down on the way in, and what the save held is kept');
	A(Init.UNOVA_INIT_EVENTS.every(f => /^(EVENT|ENGINE)_/.test(f)) && Object.keys(Init.UNOVA_INIT_VARS).every(v => /^VAR_/.test(v)), `(its lists: ${Init.UNOVA_INIT_EVENTS.length} flags, ${Object.keys(Init.UNOVA_INIT_VARS).length} vars)`);
	Story.setVar('VAR_T_OLD', 3); Story.seedStory(['EVENT_UNOVA_SEED'], { VAR_T_OLD: 9, VAR_T_NEW: 4 });
	A(flag('EVENT_UNOVA_SEED') && V('VAR_T_OLD') === 3 && V('VAR_T_NEW') === 4, 'a var that already holds something keeps it');
	const first = Init.UNOVA_INIT_EVENTS[0]; if (first) Story.clearFlag(first);
	applyMapFixups('UnovaNuvemaTown');
	A(!U.seedUnova() && (!first || !flag(first)), 'never a second time: what the story has changed since stays');
	Story.clearFlag('UNOVA_BEGUN'); applyMapFixups('PalletTown', { boot: true }); A(!flag('UNOVA_BEGUN'), 'and not on the way anywhere else');
	applyMapFixups('UnovaNuvemaTown', { boot: true }); A(flag('UNOVA_BEGUN') && (!first || flag(first)), 'a save that resumes in UNOVA has it too');
}

// ===== 9. day by day, and the phone =====
{
	const F = Time.UNOVA_DAILY_FLAGS, day = Time.localDay();
	A(F.length === new Set(F).size && F.every(f => /^ENGINE_UNOVA_[A-Z0-9_]+$/.test(f)) && !F.some(f => /BADGE$|FLYPOINT/.test(f)), `${F.length} flags last a day, no badge among them`, F);
	Phone.givePhone(); dialog.pages = null;
	const key = 'UNOVA:YOUNGSTER_DAN';
	await play([special('PhoneHasContact', { contact: key, store: 'VAR_T_A' }), special('PhoneRegister', { contact: key }), special('PhoneHasContact', { contact: key, store: 'VAR_T_B' }), END]);
	A(V('VAR_T_A') === 0 && V('VAR_T_B') === 1 && Phone.isRegistered(key), 'a trainer of UNOVA can be put in the phone', [V('VAR_T_A'), V('VAR_T_B')]);
	const dan = Phone.phoneContacts().find(c => c.key === key), call = async () => { said = []; Phone.callContact(dan); for (let i = 0; i < 100 && !said.length; i++) await sleep(10); await go(); return said.join(); };
	Time.updateDailyFlags(day);
	const one = await call(), ready = flag('ENGINE_UNOVA_DAN_READY_FOR_REMATCH'), two = await call(); Story.clearFlag('ENGINE_UNOVA_DAN_READY_FOR_REMATCH'); const three = await call();
	A(dan && ready && one !== two && two !== three && /DAN/.test(one), 'call one: they want a rematch, then wait for it, then are done for the day', [one, two, three]);
	Time.updateDailyFlags(day + 1);
	A(!flag('ENGINE_UNOVA_DAN') && flag('ENGINE_UNOVA_TOXICBADGE'), 'the next day they may ask again, and the badge is still yours');
	Phone.register('UNOVA:MOM'); A(Phone.phoneContacts().filter(c => c.key.endsWith('MOM')).length === 1, 'MOM (in UNOVA your HOST) is in it once');
	A(!Phone.contactFor('NOWHERE:NOBODY') && Phone.register('NOWHERE:NOBODY') === 'known' && !Phone.isRegistered('NOWHERE:NOBODY'), 'a number nobody has is no number');
}

A(!odd.length, 'nothing went wrong behind the scenes', odd.slice(0, 3));
console.log(`\n${fail ? 'FAIL' : 'PASS'}  ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
