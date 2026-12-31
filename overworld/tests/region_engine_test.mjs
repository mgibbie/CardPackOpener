// region_engine_test.mjs — what the engine does for the regions past SINNOH (tools/regionkit writes them; GUIDE.md).
//   node part (no browser: the whole game boots on a page that is only a stand-in, as in unova_engine_test.mjs):
//     levels follow the player in every one of them; a region's table (regions_extra.json) with its badges, fly page and
//     sailing, and that a row which is not open shows nothing; the scene ops; pairs, partners, own words, balls, trees
//   browser part: the kit's sample region, with a scene that uses all of it, is compiled into a temp folder and played
//   node overworld/tests/region_engine_test.mjs [--node | --play] [--shots=dir]
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { compile } from '../../tools/regionkit/compile.mjs';
import { writeOut } from '../../tools/regionkit/merge.mjs';
import { playRegion } from './region_play_lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OW = path.resolve(HERE, '..'), D = path.join(OW, 'data'), argv = process.argv.slice(2);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra !== undefined ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const print = b => b.report.print(b.report.errors);
const TABLE = JSON.parse(fs.readFileSync(path.join(OW, 'regions_extra.json'), 'utf8'));

async function nodePart() {
// ===== the page that is not there =====
const el = () => new Proxy(function () {}, {
	get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = el()),
	set: (t, k, v) => { t[k] = v; return true; }, apply: () => el(), construct: () => el(),
});
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() }; };
const Quiet = class { observe() {} disconnect() {} };
const tableAsked = [];   // (the first request for the table of regions is lost on the way)
const fromDisk = async (url, how) => {
	if (/regions_extra.json/.test(url) && tableAsked.push(how) === 1) throw new TypeError('Failed to fetch');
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
localStorage.setItem('magepunk_region', 'kanto');
localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true }, vars: { VAR_KEPT: 7 } }));
const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];
const { S } = await import('../ow_state.js');
for (let i = 0; i < 800 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, cutscene, dialog, items, npcs, player, trainers, world } = await import('../ow_core.js');
const Story = await import('../events.js'), Bag = await import('../bag.js'), Badges = await import('../badges.js'), Fly = await import('../flydata.js');
const Regions = await import('../regions_extra.js'), Sail = await import('../sailings.js'), Scaling = await import('../ow_scaling.js'), Fade = await import('../ow_fade.js');
const { FERRY_DESTS, canvasMenuOpen, ferryDests, pressKey } = await import('../ow_menukeys.js'), { menuTap } = await import('../ow_menus.js'), { trainerCard } = await import('../ow_menustate.js');
const { nationalDexEnabled, runMapSetupScripts, runScriptLabel } = await import('../ow_story.js'), { refreshMapContent } = await import('../ow_transitions.js');
const { healPoint } = await import('../ow_places.js'), { npcTradeKey, startNpcTrade } = await import('../ow_screens.js'), { HM_FIELD } = await import('../ow_fieldmoves.js');
const { bgmTick } = await import('../ow_music.js'), { BATTLE_SAVE_KEY, resumeSavedBattle } = await import('../ow_battleresume.js');
const { breakScene } = await import('../ow_cutscenes.js'), { ringFrom } = await import('../phone.js'), { heldKeys, interact } = await import('../ow_input.js'), { tick } = await import('../ow_loop.js');
const Trades = await import('../trades.js'), { buildMon } = await import('../battle.js');

A(!S.loading && world.current?.name === 'UnovaNuvemaTown' && battle.data?.species, 'the game boots', [S.loading, world.current?.name]);
A(Story.getVar('VAR_KEPT') === 7, 'an old save loads as it was', Story.getVar('VAR_KEPT'));
A(Object.keys(items.scripts || {}).length > 0 && items.scripts === S.mapScripts, 'the balls of a map know its scripts');
starterMenu.open = false;
const mon = (id, level) => buildMon(id, level, battle.data);
S.party = [mon('pikachu', 40), mon('snorlax', 30)];
const home = world.current.map.id, on = id => { world.current.map.id = id; };
const V = v => Story.getVar(v), flag = f => Story.getFlag(f), END = { op: 'end' };
let said = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
/** A script, stepped to its end; `each` looks on after every step. */
async function play(ops, { each = null, turns = 400, dt = 0.1, talker = null } = {}) {
	S.mapScripts = { Rg_Test: ops };
	said = [];
	if (!runScriptLabel('Rg_Test', talker)) throw new Error('the script did not start');
	for (let i = 0; i < turns && (cutscene.blocking || dialog.blocking); i++) {
		cutscene.update(dt); dialog.update(9); each?.();
		if (dialog.blocking) pressKey('z');
		await sleep(1);
	}
	const over = !cutscene.blocking;
	if (!over) { cutscene.stop(); dialog.pages = null; }
	return over;
}

// ===== E1. levels =====
{
	const gift = async (id, op) => { on(id); const n = S.party.length; await play([op, END]); const got = S.party[n]; S.party.length = n; return got; };
	const wrong = [];
	for (const r of ['UNOVA', 'KALOS', 'ALOLA', 'GALAR', 'HISUI', 'PALDEA', 'RANSEI']) {
		on(`MAP_${r}_SOMEWHERE`);
		const l = { trainer: trainers.levelScale(5, {}), ace: trainers.levelScale(5, { ace: true }), boss: trainers.levelScale(5, { boss: true, ace: true }), wild: Scaling.wildEncounterLevel(3) };
		const g = await gift(`MAP_${r}_SOMEWHERE`, { op: 'givemon', species: 'SPECIES_EEVEE', level: 0 });
		on(`MAP_${r}_SOMEWHERE`);
		if (!Scaling.inPostgame() || l.trainer !== 40 || l.ace !== 41 || l.boss !== 42 || !(l.wild >= 40 && l.wild <= 42) || g?.level !== 40) wrong.push([r, l, g?.level]);
	}
	A(!wrong.length, 'in every region past SINNOH a trainer stands at your strongest, his ace 1 above, a boss 2, the wild 0 to 2, a gift at your strongest', wrong);
	const own = await gift('MAP_KALOS_X', { op: 'givemon', species: 'SPECIES_EEVEE', level: 12 }), old = await gift('MAP_PALLET_TOWN', { op: 'givemon', species: 'SPECIES_EEVEE', level: 0 });
	A(own?.level === 12 && old?.level === 5, 'a gift with a level of its own keeps it, and elsewhere no level is 5, as ever', [own?.level, old?.level]);
	A(!Scaling.inPostgame() && (on('MAP_SINNOH_X'), !Scaling.inPostgame()) && (on('MAP_HOENN2_X'), !Scaling.inPostgame()), 'the regions up to SINNOH keep their own levels');
	await gift('MAP_PALLET_TOWN', { op: 'giveegg', species: 'SPECIES_EEVEE', level: 0 });   // (this one lies at the day care: the next come hatched)
	const egg = await gift('MAP_KALOS_X', { op: 'giveegg', species: 'SPECIES_EEVEE', level: 0 }), oldEgg = await gift('MAP_PALLET_TOWN', { op: 'giveegg', species: 'SPECIES_EEVEE', level: 0 });
	A(egg && oldEgg && egg.level === 40 && oldEgg.level < 40, 'an egg too', [egg?.level, oldEgg?.level]);
	const wild = [], start = battle.start;
	battle.start = (...a) => { wild.push(a); const done = a.find(f => typeof f === 'function'); setTimeout(() => done?.('victory'), 3); return true; };
	for (const more of [{}, { boss: true, noCatch: true }]) { on('MAP_KALOS_X'); await play([{ op: 'wildbattle', species: 'SPECIES_XERNEAS', level: 1, ...more }, END]); await sleep(20); }
	battle.start = start;
	const levels = wild.map(a => a.find(x => typeof x === 'number') ?? a.find(x => x?.level)?.level);
	A(wild.length === 2 && levels[0] >= 40 && levels[0] <= 42 && levels[1] === 42, 'one of a kind (`boss`) stands 2 above your strongest', levels);
	on(home);
}

// ===== E2. where you wake up =====
{
	player.tx = 6; player.ty = 6;
	const map = world.current.map, spawn = map._spawn; delete map._spawn;
	const before = JSON.stringify(healPoint());
	S.party[0].curHP = 1;
	await play([{ op: 'special', name: 'HealPlayerParty' }, END]);
	A(S.party[0].curHP === S.party[0].maxHP && JSON.stringify(healPoint()) === before, 'healing alone does not move the place you wake up', [before, healPoint()]);
	await play([{ op: 'special', name: 'SetHealPoint' }, END]);
	const p = healPoint();
	A(p?.map === 'UnovaNuvemaTown' && (p.x ?? p.tx) === 6 && (p.y ?? p.ty) === 6, 'SetHealPoint does', p);
	if (spawn !== undefined) map._spawn = spawn;
}

// ===== E3, E4. the table of regions =====
{
	const card = (k, want) => { trainerCard.open = true; pressKey(k); A(trainerCard.page === want, `the card, ${Regions.badgePages().length} pages of badges: ${k} turns to page ${want}`, trainerCard.page); };
	const shut = () => { trainerCard.open = false; trainerCard.page = 0; };
	// (UNOVA is open, and what it `needs` may not be in the data this runs on: then it is shut like the rest)
	const there = r => { try { return r.needs.key in JSON.parse(fs.readFileSync(path.join(D, r.needs.file), 'utf8')); } catch (e) { return false; } };
	const LIVE = TABLE.filter(r => r.open && there(r)).map(r => r.region), pages = () => Regions.badgePages().map(r => r.region).join();
	const round = n => { trainerCard.page = 0; for (let p = 1; p <= n; p++) card('ArrowRight', p); card('ArrowRight', 0); };
	// a page of badges is for whoever may sail there, or has been
	{
		const seen = {}, crowns = () => localStorage.getItem('magepunk_badges_v1'), kept = crowns(), back = () => { if (kept == null) localStorage.removeItem('magepunk_badges_v1'); else localStorage.setItem('magepunk_badges_v1', kept); Badges._reset(); };
		for (const r of LIVE) Story.clearFlag(r + '_BEGUN');
		seen.none = pages(); Badges.crown('SINNOH'); seen.champion = pages(); back();
		for (const r of LIVE) Badges.crown(r); seen.crowned = pages(); back();
		const flags = TABLE.filter(r => LIVE.includes(r.region)).map(r => r.badges[0].flag); flags.forEach(f => Story.setFlag(f)); seen.badge = pages(); flags.forEach(f => Story.clearFlag(f));
		for (const r of LIVE) Story.setFlag(r + '_BEGUN'); seen.begun = pages();
		A(seen.none === '' && ['champion', 'crowned', 'badge', 'begun'].every(k => seen[k] === LIVE.join()), 'a page of badges of a region past SINNOH: not for a new player; for SINNOH\'s Champion, and for whoever has set foot there, holds one of its badges or its crown', [LIVE, seen]);
	}
	A(TABLE.length > 0 && TABLE.every(r => !r.open || (r.needs?.file && r.needs.key)), 'a region of the table that is open says which data it needs', TABLE.map(r => [r.region, r.open, r.needs]));
	const index = JSON.parse(fs.readFileSync(path.join(D, 'map_index.json'), 'utf8'));
	// a shut region may be written before its maps are in the data folder: then not ONE of them is there (kalos_story_test holds
	// the row of KALOS against the region as it compiles). Half of a region is always a fault, and so is an open one without maps
	const waits = r => !r.open && !Object.keys(index).some(m => m.startsWith(`MAP_${r.region}_`)), landed = TABLE.filter(r => !waits(r));
	const lost = landed.flatMap(r => [r.arrive, ...(r.fly || [])].filter(p => p && !index[p.map]).map(p => p.map));
	A(landed.length > 0 && !lost.length && landed.every(r => index[r.arrive.map] === r.arrive.file), `every place it names is there${landed.length < TABLE.length ? ` (still to land: ${TABLE.filter(waits).map(r => r.region)})` : ''}`, lost);
	A(Regions.EXTRA_REGIONS.length === TABLE.length && tableAsked.length === 2 && tableAsked.every(o => o?.signal), 'the boot asks for the table again when the line drops, and no request can hang it for good', { listed: Regions.EXTRA_REGIONS.length, asked: tableAsked.length });
	A(TABLE.every(r => Regions.regionOpen(r.region) === LIVE.includes(r.region)) && pages() === LIVE.join() && Fly.REGION_ORDER.join() === ['kanto,sevii,johto,johkanto,hoenn,sinnoh', ...LIVE.map(r => r.toLowerCase())].join(), 'those with their data there are open, with a page of badges and a fly page; nobody sees another', [LIVE, pages(), Fly.REGION_ORDER]);
	round(LIVE.length + 1); shut();
	A(Badges.regionOfMap('MAP_UNOVA_CASTELIA_CITY_SOUTH', 'HOENN') === 'UNOVA' && Badges.regionOfMap('MAP_PETALBURG_CITY', 'HOENN') === 'HOENN' && Badges.regionOfMap('MAP_SINNOH_X', 'HOENN') === 'SINNOH', 'a map past SINNOH is in its own region, the others where they were');
	const gates = TABLE.find(r => r.region === 'UNOVA').gates || {};
	A(['cut', 'surf', 'waterfall', 'fly', 'strength'].every(m => Badges.hmReq('UNOVA', m) === (gates[m] || 0)) && Badges.hmReq('HOENN', 'surf') === 5, 'field moves ask for as many of its badges as its row says, and for none where it says nothing; elsewhere as ever', ['surf', 'waterfall'].map(m => Badges.hmReq('UNOVA', m)));
	A(Badges.count('UNOVA') === 0 && Badges.list('UNOVA').length === 8, 'UNOVA has eight badges, none yours');
	const toxic = TABLE.find(r => r.region === 'UNOVA').badges.find(b => /TOXIC/i.test(b.name));
	await play([{ op: 'setflag', flag: toxic.flag }, END]);
	A(Badges.count('UNOVA') === 1 && Badges.has('UNOVA', 'toxic') && /roxie/i.test(Badges.list('UNOVA').find(b => b.earned)?.leader), 'a badge is yours once the story holds its flag', Badges.list('UNOVA').filter(b => b.earned));
	Story.clearFlag(toxic.flag);

	const row = { region: 'RANSEI', name: 'RANSEI', stem: 'Ransei', after: 'SINNOH', open: false, gates: { surf: 1 }, arrive: { map: 'MAP_RANSEI_PORT', file: 'RanseiPort', x: 3, y: 4, label: 'Port (Ransei)' }, badges: [{ name: 'BUG BADGE', flag: 'FLAG_RANSEI_BADGE_1', leader: 'VIOLA' }, { name: 'CLIFF BADGE', flag: 'FLAG_RANSEI_BADGE_2', leader: 'GRANT' }], fly: [{ name: 'Port', map: 'MAP_RANSEI_PORT', x: 3, y: 4 }] };
	const real = Regions.EXTRA_REGIONS.findIndex(r => r.region === 'RANSEI'); if (real >= 0) Regions.EXTRA_REGIONS.splice(real, 1);   // (its real row, once it has one)
	Regions.addRegion(row, Story.getFlag);
	A(Badges.regionOfMap('MAP_RANSEI_PORT') === 'RANSEI' && Badges.hmReq('RANSEI', 'surf') === 1 && pages() === LIVE.join() && !Fly.REGION_ORDER.includes('ransei') && !Sail.captainAt('MAP_RANSEI_PORT'), 'a row that is shut: its rules hold, and nobody is shown it');
	const mine = Regions.EXTRA_REGIONS.findIndex(r => r.region === 'RANSEI'); if (mine >= 0) Regions.EXTRA_REGIONS.splice(mine, 1);
	Regions.addRegion({ ...row, open: true }, Story.getFlag);
	A(Fly.REGION_ORDER.at(-1) === 'ransei' && Fly.regionPage('MAP_RANSEI_ANYWHERE', 'KANTO') === 'ransei' && Fly.FLY.ransei?.length === 1, 'open, it has its page on the fly map', Fly.REGION_ORDER);
	const name = world.current.name, champ = Badges.isChampion('SINNOH'), at = n => { world.current.name = n; const l = ferryDests().map(d => d.label); world.current.name = name; return l; };
	const before = at('SSAnne_Exterior'); Badges.crown('SINNOH'); const after = at('SSAnne_Exterior'), back = at('RanseiPort');
	A(!champ && !before.includes('Port (Ransei)') && after.includes('Port (Ransei)') && back.length === 1 && FERRY_DESTS.filter(d => d.label === 'Port (Ransei)').length === 1, 'the S.S. ANNE sails there once you are SINNOH\'s Champion, and its captain sails home', { before, after, back });
	A(!!Sail.captainAt('MAP_RANSEI_PORT'), '...he stands at the port');
	Story.setFlag('FLAG_RANSEI_BADGE_1');
	A(pages() === [...LIVE, 'RANSEI'].join() && Badges.list('RANSEI').map(b => b.earned).join() === 'true,false', 'and its badges have a page');
	round(LIVE.length + 2); card('ArrowLeft', LIVE.length + 2);
	trainerCard.page = 0; menuTap('cardpg:right'); const tapped = trainerCard.page; menuTap('cardpg:left');
	A(tapped === 1 && trainerCard.page === 0, 'a finger turns the pages too', [tapped, trainerCard.page]);
	shut();
	on('MAP_RANSEI_PORT'); A(nationalDexEnabled(), 'the national dex is yours there'); on(home);
}

// ===== E5. marks, two at once, a hop =====
const free = () => { const { width, height } = world.current.layout; for (let y = 2; y < height - 4; y++) for (let x = 2; x < width - 6; x++) if ([0, 1, 2, 3, 4].every(i => [0, 1].every(j => world.isPassable(x + i, y + j)))) return [x, y]; };
const [X, Y] = free();
const actor = (id, x, y, script = null) => ({ tx: x, ty: y, px: x * 16, py: y * 16, moving: false, moveT: 0, facing: 'down', hidden: false, ev: { local_id: id, x, y, script } });
{
	const keep = npcs.list, one = actor('RG_ONE', X, Y), two = actor('RG_TWO', X, Y + 1);
	npcs.list = [...keep, one, two];
	const marks = [];
	await play([{ op: 'emote', who: 'RG_ONE', kind: '?' }, { op: 'emote', who: 'RG_ONE', kind: 'heart' }, END], { each: () => { const m = one.emote || ''; if (marks.at(-1) !== m) marks.push(m); } });
	A(marks.filter(Boolean).join() === '?,heart' && !one.emote, 'a mark stands over a head for a moment, and is gone', marks);
	S.mapScripts = { Rg_Test: [{ op: 'emote', who: 'RG_ONE', kind: '!' }, END] }; runScriptLabel('Rg_Test', null); cutscene.update(0.1); const shown = one.emote; cutscene.stop();
	A(shown === '!' && !one.emote, '...also when the scene is broken off', [shown, one.emote]);
	let together = 0, early = 0;
	const walk = n => Array.from({ length: n }, () => ({ dir: 'right' }));
	const over = await play([{ op: 'move', who: 'RG_ONE', steps: walk(2), also: [{ who: 'RG_TWO', steps: walk(4) }] }, { op: 'setvar', var: 'VAR_RG', value: 3 }, END], { dt: 0.03, each: () => { if (one.moving && two.moving) together++; if (V('VAR_RG') === 3 && two.tx !== X + 4) early++; } });
	A(over && together > 3 && !early && one.tx === X + 2 && two.tx === X + 4 && V('VAR_RG') === 3, 'two walk at once, each his own way, and the scene waits for the last', { together, early, one: one.tx - X, two: two.tx - X });
	let up = 0; const at = [one.tx, one.ty];
	await play([{ op: 'move', who: 'RG_ONE', steps: [{ mode: 'jump' }] }, END], { dt: 0.03, each: () => { up = Math.max(up, one.ty * 16 - one.py, one.hop || 0, one.jumpY ? Math.abs(one.jumpY) : 0); } });
	A(up >= 4 && [one.tx, one.ty].join() === at.join() && one.py === one.ty * 16, 'a jump with no direction is a hop on the spot', { up, at, now: [one.tx, one.ty, one.py] });
	npcs.list = keep;
}

// ===== E6. music, sound, black, money =====
{
	Bag.setPurse({ money: 100 });
	await play([{ op: 'music', id: 'some_tune' }, { op: 'givemoney', amount: 250 }, END]);
	A(Bag.getMoney() === 350, 'money is given', Bag.getMoney());
	A(!!S.sceneTune && JSON.stringify(S.sceneTune).includes('some_tune'), 'a scene\'s tune plays on after it, on this map', S.sceneTune);
	await play([{ op: 'music', id: null }, END]);
	A(!S.sceneTune || !JSON.stringify(S.sceneTune).includes('some_tune'), '...until a scene says it is over', S.sceneTune);
	S.sceneTune = { id: 'some_tune', map: home }; bgmTick(); const stays = !!S.sceneTune; S.sceneTune = { id: 'some_tune', map: 'MAP_ELSEWHERE' }; bgmTick();
	A(stays && !S.sceneTune, '...or you leave the map', [stays, S.sceneTune]);
	const heard = []; globalThis.Audio = class { constructor(src) { this.src = src; } cloneNode() { return this; } play() { heard.push(this.src); return Promise.resolve(); } };
	await play([{ op: 'sound', id: 'ding' }, END]);
	A(heard.some(s => /ding/.test(s)), 'a sound is heard', heard);
	const tick = n => { for (let i = 0; i < n; i++) Fade.sceneBlackTick(0.1, cutscene.cur, S.loading); };
	S.mapScripts = { Rg_Test: [{ op: 'black', on: true }, { op: 'wait', frames: 600 }, { op: 'black', on: false }, { op: 'wait', frames: 600 }, END] };
	const scripts = S.mapScripts, go = s => { for (let t = 0; t < s; t += 0.1) { cutscene.update(0.1); tick(1); } };
	runScriptLabel('Rg_Test', null); go(2);
	A(Fade.sceneBlack.alpha === 1 && cutscene.blocking, 'black shuts the picture, and the scene goes on in the dark', Fade.sceneBlack.alpha);
	go(12);
	A(Fade.sceneBlack.alpha === 0 && cutscene.blocking, 'light opens it', Fade.sceneBlack.alpha);
	cutscene.stop();
	runScriptLabel('Rg_Test', null); go(2); cutscene.stop(); tick(9);
	A(Fade.sceneBlack.alpha === 0, 'a scene that is broken off lets go of it', Fade.sceneBlack.alpha);
	let dark = 0;
	await play([{ op: 'black', on: true }, { op: 'wait', frames: 30 }, END], { each: () => { tick(1); dark = Math.max(dark, Fade.sceneBlack.alpha); } }); tick(9);
	A(dark === 1 && Fade.sceneBlack.alpha === 0, 'one that ends without a light, too', [dark, Fade.sceneBlack.alpha]);
	S.mapScripts = scripts; runScriptLabel('Rg_Test', null); go(2); S.mapScripts = { Rg_Other: [{ op: 'wait', frames: 600 }, END] }; cutscene.stop(); runScriptLabel('Rg_Other', null); tick(9);
	A(Fade.sceneBlack.alpha === 0 && cutscene.blocking, '...and when another scene has taken its place', Fade.sceneBlack.alpha);
	cutscene.stop();
}

// ===== E10, E9. pairs, partners, abilities =====
{
	Object.assign(S.trainerTeams, { RG_A: { name: 'IDA', class: 'Lass', party: [{ s: 'shinx', l: 5, ability: 'guts' }] }, RG_B: { name: 'UWE', class: 'Camper', party: [{ s: 'starly', l: 5 }] }, RG_PAL: { name: 'ANNA', class: 'Lass', party: [{ s: 'eevee', l: 5 }, { s: 'snorlax', l: 9 }] } });
	const strings = S.mapStrings; S.mapStrings = { LA: 'A lost', LB: 'B lost', W: 'won' };
	let fight = null, how = 'victory';
	battle.startTrainer = (party, foes, info, onEnd) => { setTimeout(() => { fight = { party, foes, info, end: { ...battle.endSpec } }; onEnd(how); }, 5); return true; };
	const ida = actor('RG_IDA', X, Y, 'S_IDA'), uwe = actor('RG_UWE', X + 1, Y, 'S_UWE');
	const pair = [{ op: 'battle2', a: 'TRAINER_RG_A', b: 'TRAINER_RG_B', loseA: 'LA', loseB: 'LB', whoA: 'RG_IDA', whoB: 'RG_UWE' }, END];
	const keep = trainers.list, stage = () => { trainers.list = [ida, uwe]; on('MAP_KALOS_ROUTE'); };
	stage();
	await play(pair, { talker: uwe });
	A(trainers.isDefeated(ida) && trainers.isDefeated(uwe) && said.join('|') === 'A lost|B lost', 'speak to one of a pair and win: both are beaten', { ida: trainers.isDefeated(ida), uwe: trainers.isDefeated(uwe), said });
	A(fight.info.double && fight.foes.length === 2 && fight.foes.every(m => m.level >= 40) && JSON.stringify(fight.end.scripts2 || '').includes('S_IDA'), '...a fight of two, at your level, and a battle resumed after a reload knows the other one too', { l: fight.foes.map(m => m.level), end: fight.end });
	trainers.defeated.clear(); localStorage.removeItem('magepunk_defeated_v1'); const clean = !trainers.isDefeated(ida) && !trainers.isDefeated(uwe);
	localStorage.setItem(BATTLE_SAVE_KEY, JSON.stringify({ id: 'rg1', map: world.current.name, decided: 'victory', end: fight.end })); resumeSavedBattle(); cutscene.stop(); dialog.pages = null;
	A(clean && trainers.isDefeated(ida) && trainers.isDefeated(uwe), '...and marks both', { clean, ida: trainers.isDefeated(ida), uwe: trainers.isDefeated(uwe) });
	A(fight.foes[0].ability === 'guts', 'a team member with an ability of its own has it', fight.foes[0].ability);
	A(!fight.info.partner, 'nobody stands beside you unasked');
	stage();
	await play([{ op: 'trainerbattle', args: ['TRAINER_RG_A', 'W'], partner: 'TRAINER_RG_PAL' }, END], { talker: ida });
	const pal = fight.info.partner;
	A(/ANNA/.test(pal?.name || '') && pal.party.every(m => m.level >= 40) && JSON.stringify(fight.end).includes('TRAINER_RG_PAL'), 'a friend fights at your side, with a team at your level', { name: pal?.name, l: pal?.party?.map(m => m.level), end: fight.end });
	const rosters = trainers.data.rosters; rosters.S_IDA = { name: 'IDA', class: 'Lass', party: [{ s: 'shinx', l: 5, ability: 'guts' }] };
	A(trainers.buildBattle(ida, battle.data)?.party?.[0]?.ability === 'guts', '...also when they see you first', trainers.buildBattle(ida, battle.data)?.party?.[0]?.ability);
	delete rosters.S_IDA; trainers.list = keep; S.mapStrings = strings; on(home);
}

// ===== a scene that does not come to its end, and one with a battle in the middle and a reload =====
{
	const m = world.current.map, evs = m.object_events, list = npcs.list, at = [player.tx, player.ty, player.facing], spawn = npcs.spawn, real = world.setMetatile, tiles = m._crystal_tileset;
	delete m._crystal_tileset;
	const ev = (id, x, y, flag) => ({ local_id: id, graphics_id: 'OBJ_EVENT_GFX_LASS', x, y, elevation: 3, movement_type: 'MOVEMENT_TYPE_FACE_LEFT', script: '0x0', flag });
	const ann = ev('RG_ANN', X, Y, '0'), pip = ev('RG_PIP', X + 4, Y + 1, 'FLAG_TEMP_RG_PIP');
	const enter = { __map__: { onTransition: 'Rg_Enter' }, Rg_Enter: [{ op: 'setflag', flag: 'FLAG_TEMP_RG_PIP' }, END] };
	const walk = n => Array.from({ length: Math.abs(n) }, () => ({ dir: n < 0 ? 'left' : 'right' }));
	const who = id => npcs.list.find(n => n.ev.local_id === id), spot = n => n && [n.tx - X, n.ty - Y, n.facing, !!n.hidden].join();
	const step = (n, dt = 0.1) => { for (let i = 0; i < n && cutscene.blocking; i++) { try { cutscene.update(dt); } catch (e) { caught.push(e.message); } } }, caught = [];
	const begin = (id = 'MAP_KALOS_ROUTE') => {
		on(id); m.object_events = [ann, pip]; Story.setFlag('FLAG_TEMP_RG_PIP'); S.sceneTune = null; caught.length = 0;
		npcs.list = [{ ...actor('RG_ANN', X, Y), facing: 'left', ev: ann }]; player.setTile(X, Y + 1); player.facing = 'down';
		npcs.spawn = async e => { let n = npcs.list.find(o => o.ev === e); if (!n) npcs.list.push(n = { ...actor(e.local_id, e.x, e.y), ev: e }); return n; };
	};
	const open = [{ op: 'music', id: 'some_tune' }, { op: 'clearflag', flag: 'FLAG_TEMP_RG_PIP' }, { op: 'setobjxy', who: 'RG_PIP', x: X + 3, y: Y + 1 }, { op: 'showobj', who: 'RG_PIP' }, { op: 'move', who: 'RG_ANN', steps: walk(2) }, { op: 'move', who: 'player', steps: walk(1) }, { op: 'face', who: 'RG_ANN', dir: 'down' }, { op: 'black', on: true }];
	const run = async (...ops) => { S.mapScripts = { ...enter, Rg_Test: [...open, ...ops, END] }; runScriptLabel('Rg_Test', null); for (let i = 0; i < 8; i++) { step(6); await sleep(1); } };

	begin(); await run({ op: 'wait', frames: 6000 });
	A(cutscene.blocking && spot(who('RG_ANN')) === '2,0,down,false' && spot(who('RG_PIP')) === '3,1,down,false', 'a scene has walked ANN away and brought PIP on', [spot(who('RG_ANN')), spot(who('RG_PIP'))]);
	breakScene('A scene timed out.');
	A(!cutscene.blocking && spot(who('RG_ANN')) === '0,0,left,false' && who('RG_PIP').hidden && flag('FLAG_TEMP_RG_PIP'), 'broken off, ANN is home again and PIP is gone', [spot(who('RG_ANN')), spot(who('RG_PIP'))]);
	A(!S.sceneTune, '...with its music', S.sceneTune);

	begin(); world.setMetatile = () => { throw new Error('rg broke'); };
	await run({ op: 'wait', frames: 6 }, { op: 'setmetatile', x: X, y: Y, metatile: 1 }, { op: 'wait', frames: 6000 }); world.setMetatile = real;
	A(caught.join() === 'rg broke' && !cutscene.blocking && spot(who('RG_ANN')) === '0,0,left,false' && who('RG_PIP').hidden, 'an error in the middle ends the scene at once, the same way, and is still reported', { caught, on: cutscene.blocking, ann: spot(who('RG_ANN')) });
	cutscene.stop();
	begin(); world.setMetatile = () => { throw new Error('rg broke'); }; S.mapScripts = { ...enter, Rg_Test: [{ op: 'music', id: 'some_tune' }, { op: 'setmetatile', x: X, y: Y, metatile: 1 }, { op: 'wait', frames: 6000 }, END] };
	try { runScriptLabel('Rg_Test', null); } catch (e) { caught.push(e.message); } world.setMetatile = real; await sleep(2);
	A(caught.join() === 'rg broke' && !cutscene.blocking && !S.sceneTune, '...and so does one in its first step', { caught, on: cutscene.blocking, tune: S.sceneTune }); cutscene.stop();
	begin(); S.sceneTune = { id: 'the_one_before', map: m.id }; await run({ op: 'wait', frames: 6000 }); cutscene.stop();
	A(S.sceneTune?.id === 'the_one_before', 'the tune from before it is back', S.sceneTune);
	begin('MAP_PALLET_TOWN'); await run({ op: 'wait', frames: 6000 }); breakScene('A scene timed out.');
	A(spot(who('RG_ANN')) === '2,0,down,false', 'in the regions of before nobody is moved', spot(who('RG_ANN')));

	// won after a reload: the people of the map are at home, those of the scene are not there
	const after = [{ op: 'move', who: 'RG_ANN', steps: walk(-1) }, { op: 'move', who: 'RG_PIP', steps: walk(1) }, { op: 'wait', frames: 6000 }];
	const start = battle.start;
	for (const [name, fight, startOne] of [
		['a trainer', { op: 'trainerbattle', args: ['TRAINER_RG_A', 'W'] }, 'startTrainer'], ['a wild one', { op: 'wildbattle', species: 'SPECIES_EEVEE', level: 5 }, 'start']]) {
		let end = null; battle[startOne] = () => { end = JSON.parse(JSON.stringify(battle.endSpec)); return true; };
		begin(); await run(fight, ...after); cutscene.stop(); dialog.pages = null;
		begin(); player.setTile(X, Y + 1);
		localStorage.setItem(BATTLE_SAVE_KEY, JSON.stringify({ id: 'rg' + startOne, map: world.current.name, decided: 'victory', end })); resumeSavedBattle();
		await sleep(2); Fade.sceneBlackTick(0.1, cutscene.cur, false); const dark = Fade.sceneBlack.alpha, tune = S.sceneTune?.id, you = [player.tx - X, player.ty - Y].join();
		for (let i = 0; i < 40; i++) { if (dialog.blocking) { dialog.update(9); pressKey('z'); } step(3); await sleep(1); }
		A(end?.stage && cutscene.blocking && spot(who('RG_ANN')) === '1,0,left,false' && spot(who('RG_PIP')) === '4,1,right,false' && you === '1,1', `a battle with ${name}, won after a reload: the scene goes on with everybody where they stood`, { stage: end?.stage, ann: spot(who('RG_ANN')), pip: spot(who('RG_PIP')), you });
		A(dark === 1 && tune === 'some_tune', '...in the dark, with its music', [dark, tune]);
		breakScene(''); A(spot(who('RG_ANN')) === '0,0,left,false' && who('RG_PIP').hidden, '...and it can still be broken off', [spot(who('RG_ANN')), spot(who('RG_PIP'))]);
		// a save from before it kept them goes on as it did
		delete end.stage; begin(); localStorage.setItem(BATTLE_SAVE_KEY, JSON.stringify({ id: 'old' + startOne, map: world.current.name, decided: 'victory', end }));
		A(resumeSavedBattle() && cutscene.blocking, '...and a battle saved without them goes on too'); cutscene.stop(); dialog.pages = null;
	}
	battle.start = start; Object.assign(npcs, { list, spawn }); m.object_events = evs; m._crystal_tileset = tiles; player.setTile(at[0], at[1]); player.facing = at[2]; S.sceneTune = null; S.mapScripts = {}; Story.clearFlag('FLAG_TEMP_RG_PIP'); on(home);
	for (let i = 0; i < 9; i++) Fade.sceneBlackTick(0.1, null, false);
}

// ===== E8, E15, E16. trees and balls =====
{
	const m = world.current.map, keep = m.object_events, obj = (g, x, more) => ({ type: 'object', graphics_id: g, x, y: Y, elevation: 3, movement_type: 'MOVEMENT_TYPE_LOOK_AROUND', script: '0x0', flag: '0', ...more });
	const map0 = k => { const v = m[k]; delete m[k]; return v; };
	const load = (...o) => { m.object_events = o; items.loadForMap(); }, cuts = () => items.fieldObjs.filter(o => o.kind === 'cut' && !o.gone).length;
	const tree = f => obj('OBJ_EVENT_GFX_CUTTABLE_TREE', X + 1, { flag: f, script: 'EventScript_CutTree' });
	const cut = () => { player.tx = X; player.ty = Y; player.facing = 'right'; HM_FIELD.cut.use(); dialog.pages = null; };
	load(tree('FLAG_KALOS_TREE_1')); const was = cuts(); cut(); items.loadForMap();
	A(was === 1 && cuts() === 0 && flag('FLAG_KALOS_TREE_1'), 'a tree with a flag of its own stays cut', { was, later: cuts() });
	load(tree('0')); const plainWas = cuts(); cut(); items.loadForMap();
	A(plainWas === 1 && cuts() === 1, 'one without grows back, as ever', [plainWas, cuts()]);

	const it = label => obj('OBJ_EVENT_GFX_ITEM_BALL', X + 1, { script: label, flag: 'FLAG_RG_BALL' }), ball = () => [...items.balls].find(b => b.tx === X + 1);
	Story.setFlag('FLAG_RG_BALL');
	load(it('Rg_EventScript_ItemPotion'));
	const hid = !ball();
	S.mapScripts = { __map__: { onTransition: 'Rg_Enter' }, Rg_Enter: [{ op: 'clearflag', flag: 'FLAG_RG_BALL' }, END] };
	await runMapSetupScripts(false);
	A(hid && !!ball(), 'a ball whose flag the map\'s setup changes is there at once', { hid, now: !!ball() });
	const mid = m.id, hide = { __map__: { onTransition: 'Rg_Enter' }, Rg_Enter: [{ op: 'setflag', flag: 'FLAG_RG_BALL' }, END] }, after = async id => { m.id = id; Story.clearFlag('FLAG_RG_BALL'); load(it('Rg_EventScript_ItemPotion')); S.mapScripts = hide; await runMapSetupScripts(false); m.id = mid; return !!ball(); };
	const stays = [await after(mid), await after('MAP_SINNOH_TURNBACK_CAVE_GIRATINA_ROOM')];
	A(stays.join() === 'false,true', '...or gone at once; in the regions of before it is as it was, the orb of GIRATINA there', stays);

	S.mapScripts = {}; Story.setFlag('FLAG_RG_BALL');
	load({ ...it('Rg_EventScript_ItemPotion'), local_id: 'LOCALID_RG_BALL' }, obj('OBJ_EVENT_GFX_BREAKABLE_ROCK', X + 2));
	const waits = !ball(), rock = items.fieldObjs.find(o => o.kind === 'rock'); rock.gone = true;
	await play([{ op: 'clearflag', flag: 'FLAG_RG_BALL' }, { op: 'showobj', who: 'LOCALID_RG_BALL' }, { op: 'showobj', who: 'LOCALID_RG_BALL' }, END]);
	A(waits && items.balls.filter(b => b.tx === X + 1).length === 1 && items.fieldObjs.includes(rock), 'a scene brings on a ball that was hidden when you came, and leaves the smashed rock smashed', { waits, balls: items.balls.length });

	const kind = ops => { items.scriptsRead({}); load(it('Rg_EventScript_ItemPotion')); items.scriptsRead(ops ? { Rg_EventScript_ItemPotion: ops } : {}); const b = ball(); return b ? !!b.scripted : null; };
	const tiles = map0('_crystal_tileset');   // (NUVEMA has Crystal's tiles, and those maps their own way with balls)
	const kinds = [[{ op: 'finditem', item: 'ITEM_POTION' }, END], null, [{ op: 'finditem', item: 'ITEM_POTION', count: 2 }, END], [{ op: 'msg', text: 'W' }, { op: 'finditem', item: 'ITEM_POTION' }, END]].map(kind);
	A(kinds.join() === 'false,false,true,true', 'a ball named like a potion is one only while its script does no more', kinds);
	m._crystal_tileset = tiles; m.object_events = keep; items.scriptsRead({}); items.loadForMap();
}

// ===== E11, E12, E17. own names, own words =====
{
	const made = [], real = document.createElement, m = world.current.map;
	document.createElement = t => { const e = real(t); made.push(e); return e; };
	const { hud } = await import('../ow_core.js');
	const said0 = () => made.filter(e => e.id === 'area-banner').at(-1)?.textContent;
	m.title = 'Santalune City'; await refreshMapContent('UnovaNuvemaTown'); const titled = said0(), under = hud.textContent;
	ringFrom({ name: 'PIP', cls: '' }); const rings = hud.textContent; while (dialog.blocking) { dialog.update(9); pressKey('z'); }
	A(rings !== under && hud.textContent === under, '...and hanging up the phone puts it back', [rings, hud.textContent]);
	delete m.title; await refreshMapContent('UnovaNuvemaTown'); const stem = said0(); document.createElement = real;
	A(titled === 'SANTALUNE CITY' && stem !== titled, 'the banner says the place\'s own name', [titled, stem]);
	A(under === 'Santalune City' && hud.textContent === 'NUVEMA TOWN' && stem === 'NUVEMA TOWN', '...and so does the line under the screen; a town of UNOVA without one shows its section\'s', [under, hud.textContent]);

	const t = { key: 'RG_TRADE', give: 'eevee', want: 'pikachu', nickname: 'EEVY', ask: 'Mine for yours?', no: 'Pity.', done: 'We are even.' }, plain = { key: 'RG_PLAIN', give: 'eevee', want: 'pikachu', nickname: 'EEVY' };
	const read = () => { for (let i = 0; i < 20 && dialog.blocking; i++) { dialog.update(9); pressKey('z'); } };
	const words = (trade, key) => { said = []; startNpcTrade(trade, null); read(); if (key) { npcTradeKey(key); read(); } return said.join('|'); };
	A(words(t, 'x') === 'Mine for yours?|Pity.', 'a trader has his own words', said);
	A(!/Mine for yours|Pity/.test(words(plain, 'x')) && said.length === 2, '...or the stock ones', said);
	Story.setFlag(Trades.flagFor(t.key)); A(words(t) === 'We are even.', '...also afterwards', said);

	Story.setVar('VAR_RESULT', 9); Story.setVar('VAR_RG_G', 9); await play([{ op: 'checkplayergender' }, { op: 'checkplayergender', store: 'VAR_RG_G' }, END]);
	A(V('VAR_RESULT') === 0 && V('VAR_RG_G') === 0, 'checkplayergender answers: RED is a boy', [V('VAR_RESULT'), V('VAR_RG_G')]);
}

// ===== Route 17's snow, and the back doorway of a gate house =====
{
	const m = world.current.map, keep = m.warp_events, at = [player.tx, player.ty], elev = player.elev, step = d => { player.setTile(X, Y); player.tryMove(d); const o = player.moveOutcome; player.setTile(player.tx, player.ty); return o; };
	const real = { isPassable: world.isPassable, isSurfable: world.isSurfable, behaviorAt: world.behaviorAt, heightBlocked: world.heightBlocked, edgeBlocked: world.edgeBlocked }, own = Object.keys(real).filter(k => Object.hasOwn(world, k));
	Object.assign(world, { isPassable: (x, y) => y === Y || y === Y + 1, isSurfable: () => false, behaviorAt: (x, y) => y === Y && (x === X || x === X + 3) ? 0x64 : 0, heightBlocked: () => false, edgeBlocked: () => false });
	m.deepSnow = { areas: [[X + 1, Y, X + 2, Y + 1]], ride: 'FLAG_TEMP_RG_RIDE' }; Story.clearFlag('FLAG_TEMP_RG_RIDE');
	const foot = [step('right'), step('left')]; Story.setFlag('FLAG_TEMP_RG_RIDE'); const rides = step('right'); Story.clearFlag('FLAG_TEMP_RG_RIDE');
	m.deepSnow.areas = [[X, Y, X + 1, Y]]; const out = [step('right'), step('left')]; delete m.deepSnow;
	A([...foot, rides].join() === 'bump,moved,moved', 'deep snow is shut on foot and open to who rides', [...foot, rides]);
	A(out.join() === 'moved,moved', '...and lets go whoever stands in it', out);

	const door = (x, to) => ({ x, y: Y, elevation: 0, dest_map: m.id, dest_warp_id: String(to) });
	const evs = m.coord_events, warps = world.warps, raf = globalThis.requestAnimationFrame; m.coord_events = []; world.warps = m.warp_events = [door(X, 1), door(X + 3, 0)];
	world.load = async () => {}; globalThis.requestAnimationFrame = f => { Fade.fade.alpha = Fade.fade.target; return setTimeout(() => f(performance.now()), 5); };   // (the map stays; the screen darkens at once)
	const run = async (held, ms) => { const was = []; heldKeys.length = 0; if (held) heldKeys.push(held); for (const t = performance.now(); performance.now() - t < ms; await sleep(16)) { if (was.at(-1) !== player.tx - X) was.push(player.tx - X); } return was.join(); };
	player.setTile(X, Y + 1); player.facing = 'up'; player.biking = false; tick(performance.now());
	const held = await run('up', 2600), let0 = await run(null, 100), again = await run('up', 1200); heldKeys.length = 0;
	A(held === '0,3' && let0 === '3', 'a doorway to the north keeps you, however long you hold UP', [held, let0]);
	A(again === '3,0', '...and UP pressed anew takes you out', again);
	for (const k of Object.keys(real)) if (own.includes(k)) world[k] = real[k]; else delete world[k];
	delete world.load; globalThis.requestAnimationFrame = raf; m.warp_events = keep; m.coord_events = evs; world.warps = warps; player.setTile(...at); player.elev = elev;
}

// ===== a sign on the tile you stand on =====
{
	const m = world.current.map, keep = m.bg_events, list = npcs.list, at = [player.tx, player.ty, player.facing], sign = (x, y, w) => ({ type: 'sign', x, y, elevation: 0, script: `Rg_Sign_${w}` });
	npcs.list = []; player.setTile(X, Y); player.facing = 'up';
	S.mapScripts = Object.fromEntries(['Floor', 'Wall'].map((w, i) => [`Rg_Sign_${w}`, [{ op: 'setvar', var: 'VAR_RG_SIGN', value: i + 1 }, END]]));
	const press = async (...signs) => { m.bg_events = signs; Story.setVar('VAR_RG_SIGN', 0); interact(); for (let i = 0; i < 40 && (cutscene.blocking || dialog.blocking); i++) { cutscene.update(0.1); dialog.update(9); if (dialog.blocking) pressKey('z'); await sleep(1); } return ['', 'Floor', 'Wall'][V('VAR_RG_SIGN')]; };
	const floor = sign(X, Y, 'Floor'), wall = sign(X, Y - 1, 'Wall');
	const heard = [await press(floor), await press(floor, wall), await press(sign(X + 1, Y, 'Floor'))];
	on('MAP_PETALBURG_CITY'); const older = await press(floor); on(home);
	A(heard.join() === 'Floor,Wall,', 'a sign on your own tile is read when nothing before you answers; the one you face comes first', heard);
	A(older === '', '...only past SINNOH', older);
	m.bg_events = keep; npcs.list = list; S.mapScripts = {}; player.setTile(at[0], at[1]); player.facing = at[2];
}

A(!canvasMenuOpen() && !odd.length, 'nothing went wrong behind the scenes', odd.slice(0, 3));
}

// ---------- the real game ----------
async function playPart() {
	const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'region-engine-test-')), KIT = path.join(TMP, 'sample'), OUT = path.join(TMP, 'out');
	try {
		fs.cpSync(path.resolve(HERE, '../../tools/regionkit/sample'), KIT, { recursive: true });
		const swap = (f, ...pairs) => { let t = fs.readFileSync(path.join(KIT, f), 'utf8').replace(/\r\n/g, '\n'); for (const [a, b] of pairs) { if (!t.includes(a)) throw new Error(`${f} has no "${a}"`); t = t.replace(a, () => b); } fs.writeFileSync(path.join(KIT, f), t); };
		swap('places/Route1.txt',
			['\tcut @16,23\n', '\tcut @16,23, stays\n'],
			['\tscene The lost letter ', '\tperson ANNA lass @13,12, faces left\n\t\t"Quiet again."\n\n\tscene The lost letter '],
			['\t\tPIP runs beside you\n', '\t\tPIP ?\n\t\tANNA !\n\t\tANNA and PIP walk to @15,11, @10,7\n\t\tmusic sinnoh_MUS_DPP_LAKE\n\t\tblack\n\t\tPIP "Who put out the light?"\n\t\tlight\n'],
			['\t\tbattle PIP (BURMY, BIDOOF)\n', '\t\tbattle PIP (BURMY, BIDOOF) with ANNA (STARLY)\n'],
			['\t\tset letter found\n', '\t\tset letter found\n\t\tgive money 100\n\t\tANNA goes home\n']);
		const b = await compile(KIT, {});
		A(b.ok, 'the sample, with a scene that uses it all, compiles', print(b));
		if (!b.ok) return;
		writeOut(b, OUT, []);
		// the sample's row, open here and nowhere else; and its name among the regions past SINNOH
		const row = JSON.parse(fs.readFileSync(path.join(OUT, 'region.json'), 'utf8'));
		fs.writeFileSync(path.join(OUT, 'regions_extra.json'), JSON.stringify([...TABLE, { ...row, open: true }]));
		const scaling = fs.readFileSync(path.join(OW, 'ow_scaling.js'), 'utf8'), taught = scaling.replace(/POSTGAME_REGIONS = \[/, "$&'SAMPLE', ");
		if (taught === scaling) throw new Error('ow_scaling.js has no POSTGAME_REGIONS');
		fs.writeFileSync(path.join(OUT, 'ow_scaling.js'), taught);
		const { overlaid, errors } = await playRegion({ out: OUT, shots: argv.find(a => a.startsWith('--shots='))?.slice(8) || null, steps });
		A(overlaid.has('/overworld/regions_extra.json') && overlaid.has('/overworld/ow_scaling.js'), 'the game took the region\'s row from the test');
		A(!errors.length, 'no page error the whole way', errors.slice(0, 5));
	} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
}

async function steps({ page, boot, URL_, at, shot, flag, settle, go, use, person, talk, through }) {
	const strong = () => page.evaluate(() => { for (const m of window.__ow.party) { Object.assign(m.stats, { hp: 900, atk: 900, def: 900, spa: 900, spd: 900, spe: 900 }); m.maxHP = m.curHP = 900; } });
	const door = name => page.evaluate(n => { const w = window.__ow.world.current.map.warp_events.find(e => new RegExp('_' + n + '$').test(e.dest_map)); return [+w.x, +w.y]; }, name);
	let r;
	A(await boot(`${URL_}?map=SampleFernTown&x=10&y=8`), 'the game boots in FERN TOWN'); await settle(); await strong();

	// the nurse, and the place you wake up
	const wake = () => page.evaluate(async () => (await import('./ow_places.js')).healPoint()?.map);
	const before = await wake();
	r = await through(...await door('CENTER'), 'up', 'SampleFernTown_Center');
	r = await go(7, 4); r = await use('up');
	A(before !== 'SampleFernTown_Center' && await wake() === 'SampleFernTown_Center', 'the nurse sets the place you wake up', { before, now: await wake(), said: r.said, at: await at() });

	// the badge case and the fly map
	await page.evaluate(async () => { (await import('./events.js')).setFlag('FLAG_SAMPLE_BADGE_1'); const m = await import('./ow_menustate.js'); m.trainerCard.page = 0; m.trainerCard.open = true; });
	await page.keyboard.press('ArrowRight'); await new Promise(k => setTimeout(k, 500)); await shot('badges');
	const card = await page.evaluate(async () => { const m = await import('./ow_menustate.js'), B = await import('./badges.js'), F = await import('./flydata.js'); return { page: m.trainerCard.page, badges: B.list('SAMPLE').map(b => `${b.name} ${b.leader} ${b.earned}`), fly: F.REGION_ORDER.at(-1), places: F.FLY.sample?.map(t => t.name || t[0]) }; });
	A(card.page === 1 && /^FERN BADGE BRACKEN true$/i.test(card.badges.join()), 'the trainer card has a page with the region\'s badge', card);
	A(card.fly === 'sample' && card.places?.length === 1, 'the fly map has its page', card);
	await page.keyboard.press('x');

	// over the edge into town: the banner
	A(await boot(`${URL_}?map=SampleRoute1&x=10&y=3`), 'on ROUTE 1'); await strong();
	r = await through(10, 0, 'up', 'SampleFernTown');
	const banner = await page.evaluate(() => document.getElementById('area-banner')?.textContent);
	A(r.ok && banner === 'FERN TOWN', "the banner says the place's own name", { banner, r });

	// the scene
	await boot(`${URL_}?map=SampleRoute1&x=10&y=12`); await strong();
	await page.evaluate(async () => {
		const F = await import('./ow_fade.js'), { S } = await import('./ow_state.js'), W = window.__ow, L = window.__log = { marks: [], drawn: [], dark: 0, darkTalk: 0, seen: [], both: 0, tune: null, partner: null };
		const real = CanvasRenderingContext2D.prototype.fillText;
		CanvasRenderingContext2D.prototype.fillText = function (t, ...a) { if (/^[?!]$/.test(t) && !L.drawn.includes(t)) L.drawn.push(t); return real.call(this, t, ...a); };
		const { screen } = await import('./ow_core.js'), light = () => { const p = screen.getContext('2d').getImageData(screen.width / 2, screen.height / 4, 1, 1).data; return p[0] + p[1] + p[2]; };
		const say = W.dialog.open; W.dialog.open = function (...a) { if (F.sceneBlack.alpha === 1) L.darkTalk++; return say.apply(this, a); };   // (at the word itself: a slow machine looks too seldom)
		setInterval(() => {
			const all = [...W.npcs.list, ...W.trainers.list];
			for (const n of all) if (n.emote && !L.marks.includes(n.emote)) L.marks.push(n.emote);
			if (F.sceneBlack.alpha === 1) { L.dark++; L.seen.push(light()); }
			if (all.filter(n => n.moving && /(PIP|ANNA)$/.test(n.ev?.local_id || '')).length === 2) L.both++;
			if (S.sceneTune) L.tune = JSON.stringify(S.sceneTune);
			const a = W.battle.active; if (a?.partner) L.partner = { name: a.partner.name, foe: a.foe?.level };
		}, 15);
	});
	const money = () => page.evaluate(async () => (await import('./bag.js')).getMoney()), had = await money();
	r = await go(10, 8);
	const log = await page.evaluate(async () => ({ ...window.__log, now: (await import('./ow_fade.js')).sceneBlack.alpha }));
	await shot('after');
	A(!r.stuck && JSON.stringify(r.said).includes('Who put out the light?') && await flag('FLAG_SAMPLE_EV_LETTER_FOUND'), 'the scene runs from end to end', r);
	A(log.marks.sort().join() === '!,?' && log.drawn.sort().join() === '!,?' && log.both > 2, 'a mark over each head, and the two set out together', log);
	A(log.dark > 3 && log.seen.at(-1) === 0 && log.darkTalk > 0 && log.now === 0, 'the light goes out, somebody speaks in the dark, and it comes back', log);
	A(/sinnoh_MUS_DPP_LAKE/.test(log.tune || ''), 'the scene has its own music', log.tune);
	A(/ANNA/.test(log.partner?.name || '') && log.partner.foe >= 40, 'ANNA fights at your side, against a team at your level', log.partner);
	A(await money() >= had + 100, 'and there was money in it', [had, await money()]);

	// the pair: the one who did not see you is beaten as well, and talks
	await strong(); r = await go(10, 15); await settle();
	const beaten = await page.evaluate(() => window.__ow.trainers.list.filter(t => /IDA|UWE/.test(t.ev.local_id)).map(t => !!window.__ow.trainers.isDefeated(t)));
	A(beaten.join() === 'true,true', 'beat a pair and both are beaten', { beaten, r, at: await at() });
	const a = await talk('IDA'), u = await talk('UWE');
	A(/still together/.test(JSON.stringify(a.said)) && /Just slower/.test(JSON.stringify(u.said)) && !a.fights?.length && !u.fights?.length, 'each has a word for you after it', [a, u]);

	// the tree
	const trees = () => page.evaluate(() => window.__ow.items.fieldObjs.filter(o => o.kind === 'cut' && !o.gone && o.tx === 16 && o.ty === 23).length);
	A(await boot(`${URL_}?map=SampleRoute1&x=15&y=23`), 'by the tree'); await settle(); const stood = await trees();
	await page.evaluate(async () => { window.__ow.player.facing = 'right'; (await import('./ow_fieldmoves.js')).HM_FIELD.cut.use(); }); await settle(); await new Promise(k => setTimeout(k, 800));
	await boot(`${URL_}?map=SampleRoute1&x=15&y=23`);
	A(stood === 1 && await trees() === 0, 'a tree that stays gone is gone after a reload', { stood, now: await trees() });
}

// (the browser first: the stand-in page of the node part is this process's page from then on)
if (!argv.includes('--node')) await playPart();
if (!argv.includes('--play')) await nodePart();
console.log(`\nregion_engine_test: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
