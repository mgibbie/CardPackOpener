// unova_story_test.mjs — UNOVA's way in and its story, from the S.S. ANNE to the HALL OF FAME.
//   1. the sailing: its row, where it puts you ashore, the captain (in nobody's way) and what they say, the way home to KANTO
//   2. the arrival: met once; a save that already has its starter, or one from before the captain was there, is not met again
//   3. the starter: with a place in the team, with a full team (to the BOX), with no room anywhere; once, whatever you press next
//   4. the host at the door, from either tile; what they say after the League; their number in the phone
//   5. our own lines are in the data, and fit the text box
//   6. the mends: the CHAMPION's room both times round, the corners of ledges, CUT trees, a move's own badge, CHEREN's gym,
//      phone calls that queue, the black round a room, CAITLIN, BIANCA's count; scenes on a doorstep and on a map's first
//      row, no way out of a cave over its mouth, a wall between two maps from both sides
//   7. the HALL OF FAME: UNOVA's Champion, once for each win, and where you wake up
//   8. a page closed in the middle of a scene and opened again: nothing lost, nobody shut in; and what else the mends hold
//   9. a choke point after every gym: nobody goes on without that leader's badge, by no way round, not with the page closed
//      while the scene speaks, nor by a visit to a friend; and no older save is shut in
// No browser: the whole game boots in node on a stand-in page and runs the real scripts of the real maps.
//   node overworld/tests/unova_story_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import { resolveObjectURL } from 'buffer';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const OW = path.resolve(HERE, '..'), D = path.join(OW, 'data'), OVER = process.env.OWDATA_OVER || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra !== undefined ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const dataFile = f => { const o = OVER && path.join(OVER, f); return o && fs.existsSync(o) ? o : path.join(D, f); };
const J = f => JSON.parse(fs.readFileSync(dataFile(f), 'utf8'));

// ===== the page that is not there (as unova_engine_test.mjs) =====
const el = () => new Proxy(function () {}, {
	get: (t, k) => k === Symbol.toPrimitive ? () => 0 : k === Symbol.iterator ? function* () {} : k === 'then' ? undefined : k in t && k !== 'name' && k !== 'length' ? t[k] : (t[k] = el()),
	set: (t, k, v) => { t[k] = v; return true; }, apply: () => el(), construct: () => el(),
});
const store = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => { m.set(k, String(v)); }, removeItem: k => { m.delete(k); }, key: i => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() }; };
const Quiet = class { observe() {} disconnect() {} };
const fromDisk = async url => {
	const u = String(url).split('?')[0], f = u.startsWith('file:') ? fileURLToPath(u) : u.startsWith('data/') ? dataFile(u.slice(5)) : path.join(OW, u);
	return !/^(https?:|\/)/.test(u) && fs.existsSync(f) && fs.statSync(f).isFile() ? new Response(fs.readFileSync(f)) : new Response('null', { status: 404 });
};
// how big a picture is: a tileset's says how many of its tiles are its own, and so what each tile does
const sizeOf = async url => {
	const b = url.startsWith('blob:') ? Buffer.from(await resolveObjectURL(url)?.arrayBuffer() || []) : Buffer.from(await (await fromDisk(url)).arrayBuffer());
	return b.length > 24 && b.readUInt32BE(12) === 0x49484452 ? [b.readUInt32BE(16), b.readUInt32BE(20)] : [64, 64];
};
const page = {
	window: globalThis, document: el(), history: el(), localStorage: store(), sessionStorage: store(),
	location: { href: 'http://localhost/overworld/', origin: 'http://localhost', protocol: 'http:', host: 'localhost', hostname: 'localhost', pathname: '/overworld/', search: '?map=SSAnne_Exterior', hash: '', reload() {}, assign() {}, replace() {} },
	addEventListener() {}, removeEventListener() {}, requestAnimationFrame: () => 0, matchMedia: () => ({ matches: false, addEventListener() {} }),
	innerWidth: 800, innerHeight: 600, devicePixelRatio: 1, MutationObserver: Quiet, ResizeObserver: Quiet, IntersectionObserver: Quiet, fetch: fromDisk,
	Image: class { constructor() { this.width = this.height = this.naturalWidth = this.naturalHeight = 64; this.complete = true; this.dataset = {}; } set src(v) { sizeOf(String(v)).then(([w, h]) => { this.width = this.naturalWidth = w; this.height = this.naturalHeight = h; this.onload?.({}); }); } addEventListener(k, f) { if (k === 'load') setTimeout(f, 0); } decode() { return Promise.resolve(); } },
};
for (const [k, value] of Object.entries(page)) Object.defineProperty(globalThis, k, { value, writable: true, configurable: true });
const odd = [];
process.on('unhandledRejection', e => odd.push(String(e?.stack || e).slice(0, 300)));
// a save from before UNOVA
localStorage.setItem('magepunk_region', 'kanto');
localStorage.setItem('magepunk_story', JSON.stringify({ flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true }, vars: {} }));

const { starterMenu } = await import('../main.js');
document.querySelector = document.getElementById = () => null; document.querySelectorAll = () => [];
const { S } = await import('../ow_state.js');
for (let i = 0; i < 800 && S.loading !== false; i++) await sleep(25);
await sleep(300);
const { battle, blockers, cutscene, dialog, evolution, items, npcs, player, services, trainers, world } = await import('../ow_core.js');
const Story = await import('../events.js'), Bag = await import('../bag.js'), Badges = await import('../badges.js'), Phone = await import('../phone.js'), Dex = await import('../pokedex.js');
const { checkCoordTrigger, checkOnFrame, nationalDexEnabled, runMapSetupScripts, runScriptLabel } = await import('../ow_story.js');
const { canvasMenuOpen, ferryDests, ferryMenu, getBox, pcMenu, pressKey, setBox, setSail, PC_BOXES, PC_BOX_CAP } = await import('../ow_menukeys.js');
const { loadMapScripts, moveToMap } = await import('../ow_transitions.js');
const { fade } = await import('../ow_fade.js');
const { HOME_PORT, SAILINGS, captainAt } = await import('../sailings.js');
const U = await import('../ow_unova.js');
const { interact } = await import('../ow_input.js');
const { freeBoxedIn, obstacleHint, useFieldMove } = await import('../ow_fieldmoves.js');
const { leaveGuard } = await import('../ow_leaveguard.js');
const { BLOCKERS } = await import('../blockers.js');
const { repairSaves } = await import('../ow_progression.js');
const { LEGENDARY_ENCOUNTERS } = await import('../ow_legendaries.js');
const { resumeSavedBattle, resumeScriptAfterBattle } = await import('../ow_battleresume.js');
const { drawFollower, setFollowerSpecies } = await import('../ow_follower.js');
const { battleThemeRole } = await import('../ow_music.js');
const { postgameLevel } = await import('../ow_rings.js');
const { safeLoad } = await import('../safestore.js');
const { buildMon } = await import('../battle.js');

A(!S.loading && world.current?.name === 'SSAnne_Exterior' && battle.data?.species, 'the game boots at the port of VERMILION', [S.loading, world.current?.name]);
starterMenu.open = false;
// from here on the screen's own clock is ours: a fade is over at once
globalThis.requestAnimationFrame = f => { fade.alpha = fade.target; return setTimeout(f, 0); };
const mon = (id, level, more = {}) => Object.assign(buildMon(id, level, battle.data), more);
const team = n => ['pikachu', 'snorlax', 'gengar', 'dragonite', 'alakazam', 'lapras'].slice(0, n).map((id, i) => mon(id, 70 - i));
const V = v => Story.getVar(v), flag = f => Story.getFlag(f);
let said = [];
const reallyOpen = dialog.open.bind(dialog);
dialog.open = (text, ...r) => { said.push(text); return reallyOpen(text, ...r); };
let fights = [];
battle.startTrainer = (party, foes, info, onEnd) => { setTimeout(() => { fights.push(info?.trainerId || info?.id || info?.name || foes.map(f => f.speciesId).join()); onEnd('victory'); }, 3); return true; };
battle.start = (party, species, level, onEnd) => { setTimeout(() => { fights.push(species + ' Lv ' + level); onEnd('victory'); }, 3); return true; };

/** Everything that runs, to its end. A yes-or-no question gets the next of `answers` (else yes); a menu is left with X. */
async function go(answers = [], secs = 8) {
	const left = [...answers], until = Date.now() + secs * 1000;
	for (let still = 0; Date.now() < until && still < 6;) {
		if (S.loading || cutscene.blocking || dialog.blocking || canvasMenuOpen()) still = 0; else { still++; await sleep(4); continue; }
		player.moving = false;
		cutscene.update(0.5); dialog.update(99);
		if (dialog.blocking) pressKey(/^Z = Yes/.test(said.at(-1)) && left.length ? left.shift() : 'z');
		else if (canvasMenuOpen()) pressKey(left.length ? left.shift() : 'x');
		await new Promise(setImmediate);
	}
	const over = !cutscene.blocking && !dialog.blocking && !canvasMenuOpen() && !S.loading;
	if (!over) { odd.push(`stuck on ${world.current.name}: ${S.lastScriptLabel} ${JSON.stringify(cutscene.cur?.sub?.kind)}`); cutscene.stop(); dialog.pages = null; }
	return over;
}
/** A new save of UNOVA: none of its flags, vars, badges; a team of n. */
function anew(n = 1) {
	for (const f of [...KNOWN.flags]) Story.clearFlag(f);
	// never written, as in a real one: a 0 that was written lets a scene start that would not start for a player
	const st = JSON.parse(localStorage.getItem('magepunk_story') || '{}'); for (const v of KNOWN.vars) delete st.vars?.[v];
	localStorage.setItem('magepunk_story', JSON.stringify(st)); const w = console.warn; console.warn = () => {}; Story.reloadStory(); console.warn = w;   // (it says so when a save changed under it)
	Story.clearFlag('UNOVA_BEGUN');
	items.collected.clear(); localStorage.removeItem('magepunk_phone_v1'); Phone._resetForTest(); Phone.givePhone();
	S.party = team(n); setBox([]); said = []; fights = [];
}
// every flag and var UNOVA's scripts name
const KNOWN = { flags: new Set(), vars: new Set(['VAR_UNOVA_CALL', 'VAR_SCENE_UnovaAshore', 'VAR_UNOVA_HOST_CHAMPION']) };
const scripts = {};
const INDEX = J('map_index.json'), FILES = Object.values(INDEX).filter(f => /^Unova/.test(f));
for (const f of FILES) for (const kind of ['scripts/' + f, `maps/${f}_map`]) { try { const t = fs.readFileSync(dataFile(kind + '.json'), 'utf8'); if (kind.startsWith('s')) scripts[f] = JSON.parse(t); for (const m of t.matchAll(/"((?:EVENT|ENGINE)_(?:UNOVA|TEMPORARY)[A-Z0-9_]*)"/g)) KNOWN.flags.add(m[1]); for (const m of t.matchAll(/"(VAR_SCENE_Unova\w+)"/g)) KNOWN.vars.add(m[1]); } catch { } }
const enter = async (file, x, y) => { said = []; await moveToMap(file, x, y); };
const seen = id => [...npcs.list, ...items.balls].find(n => n.ev?.local_id === id && !n.hidden);
const own = JSON.parse(fs.readFileSync(path.join(OW, '../tools/unova_lines.json'), 'utf8'));
const STR = {};
for (const f of [...FILES, 'UnovaCalls']) { try { Object.assign(STR, J(`strings/${f}.json`)); } catch { } }
/** a line by its label: ours, or (what we did not write is in the data only) the source's */
const line = k => own['Un_Text_' + k]?.join('\n\n') || STR['Un_Text_' + k];
const norm = t => String(t || '').replace(/\s+/g, ' ').replace(/\{\w+\}|PLAYER/g, '').trim();
const heard = k => { const w = norm(line(k)).slice(0, 24); return !!w && said.some(s => norm(s).includes(w)); };

// ===== 1. the sailing =====
const row = SAILINGS.find(s => s.region === 'UNOVA');
{
	A(SAILINGS.filter(s => s.region === 'UNOVA').length === 1 && row.after === 'SINNOH' && row.map === 'MAP_UNOVA_HUMILAU_CITY' && captainAt(row.map) === row, 'one sailing to HUMILAU CITY, behind SINNOH', row);
	const dest = () => ferryDests().find(d => d.file === 'UnovaHumilauCity');
	A(world.current.name === HOME_PORT && !dest(), 'the S.S. ANNE does not offer it before SINNOH has its Champion');
	for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
	A(!!dest(), "...and does once SINNOH's League is won", ferryDests().map(d => d.file));
	anew(6);
	await setSail(dest()); const holding = cutscene.blocking || dialog.blocking;
	A(holding && await go() && world.current.name === 'UnovaHumilauCity' && player.tx === row.x && player.ty === row.y, 'the ship puts you ashore where its row says', [world.current.name, player.tx, player.ty]);
	A(heard('HumilauCaptainArrivalText') && said.length === 1 && V('VAR_SCENE_UnovaAshore') === 1, 'the captain has a word for you as you come ashore, and nothing talks over it', said);
	A(flag('UNOVA_BEGUN') && flag('ENGINE_UNOVA_FLYPOINT_HUMILAU'), 'the state its story starts from is laid down, and HUMILAU is a place to fly to');
	// on foot: every tile that can be reached with the captain standing there, and the same without them
	const [cx, cy] = row.captain, dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
	const dry = (x, y) => world.isPassable(x, y) && !world.isSurfable(x, y);
	const reach = shut => { const s = new Set([row.x + ',' + row.y]), todo = [[row.x, row.y]]; while (todo.length) { const [x, y] = todo.pop(); for (const [i, j] of dirs) { const k = `${x + i},${y + j}`; if (!s.has(k) && k !== shut && dry(x + i, y + j)) { s.add(k); todo.push([x + i, y + j]); } } } return s; };
	const all = reach(''), round = reach(`${cx},${cy}`);
	A(all.has(`${cx},${cy}`) && !world.warpAt(cx, cy) && !world.warpAt(row.x, row.y), 'the captain and you stand on ground that can be stood on');
	A(round.size === all.size - 1 && round.size > 100, `the captain is in nobody's way: the other ${round.size} tiles can all be walked to round them`, [all.size, round.size]);
	A(![...npcs.list, ...items.balls].some(n => [[cx, cy], [row.x, row.y]].some(([x, y]) => (n.ev ? +n.ev.x : n.tx) === x && (n.ev ? +n.ev.y : n.ty) === y)), 'nobody of the town has that place');
	A(services.kindAt(cx, cy) === 'ferry' && services.blocks(cx, cy), 'they are there', services.spec);
	const near = npcs.list.find(n => n.wander && Math.abs(n.homeX - cx) <= n.rangeX && Math.abs(n.homeY - cy) <= n.rangeY);
	A(near && npcs.occupied(cx, cy, near) && !npcs.occupied(cx + 1, cy, near), 'and whoever strolls about beside them does not walk onto their place', near?.ev?.local_id);
	// what they say
	player.setTile(cx, cy - 1); player.facing = 'down'; said = [];
	interact(); await sleep(5);
	A(S.lastScriptLabel === 'Un_HumilauCaptainScript' && !ferryMenu.open, 'spoken to, they have words of their own, not the ferry menu', S.lastScriptLabel);
	await go(['x']);
	A(heard('HumilauCaptainText') && heard('HumilauCaptainNoText') && world.current.name === 'UnovaHumilauCity', 'a no: you stay', said);
	said = []; interact(); await go(['z']);
	A(heard('HumilauCaptainYesText') && world.current.name === HOME_PORT, 'a yes: the S.S. ANNE takes you home to VERMILION', [world.current.name, said]);
	A(said.at(-1)?.includes('Welcome to'), '...and says so on arrival', said);
	Story.setFlag('EVENT_UNOVA_BEAT_POKEMON_LEAGUE');
	await enter(row.file, row.x, row.y); await go(); said = [];
	player.setTile(cx, cy - 1); player.facing = 'down'; interact(); await go(['x']);
	A(heard('HumilauCaptainChampionText') && !heard('HumilauCaptainText'), "they have heard when you are UNOVA's Champion", said);
}

// ===== 2. the arrival, for every kind of save =====
{
	anew(6);
	await enter(row.file, row.x, row.y); await go();
	const first = said.length; await enter(row.file, row.x, row.y); await go();
	A(first === 1 && said.length === 0, 'you are met once, not each time you come back', [first, said]);
	anew(6); Story.setFlag('UNOVA_BEGUN'); Story.setFlag('EVENT_UNOVA_GOT_SNIVY'); Story.setFlag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM'); Story.setVar('VAR_SCENE_UnovaHumilauCity', 1);
	await enter(row.file, row.x, row.y); await go();
	A(!said.length && V('VAR_SCENE_UnovaAshore') === 1, 'a save from before, its starter already chosen, is not met as a newcomer', said);
	const keep = [...KNOWN.flags].filter(flag).join();
	U.seedUnova();
	A([...KNOWN.flags].filter(flag).join() === keep, '...and nothing it has done is laid down again');
}

{
	anew(1); await enter('UnovaHumilauCity', 9, 16); await go(); Story.clearFlag('national_dex_enabled');
	A(!Badges.isChampion('UNOVA') && nationalDexEnabled(), "the POKeDEX has every region's POKeMON in UNOVA, before its League is won", [Badges.isChampion('UNOVA')]);
}
// ===== 3. the starter =====
const HOUSE = 'UnovaMarlonsHouse', balls = [['SNIVY', 3], ['TEPIG', 4], ['OSHAWOTT', 5]];
const arrive = async n => { anew(n); await enter(HOUSE, 4, 6); await go(); said = []; };
const reachFor = async (x, answers) => { player.setTile(x, 3); player.facing = 'up'; said = []; interact(); return go(answers); };
{
	await enter(HOUSE, 4, 6);   // (its scene is met the first time only)
	await arrive(3);
	A(V('VAR_SCENE_UnovaMarlonsHouse') === 1 && !!seen('MARLONS_WIFE'), "MARLON's wife asks you to choose", [V('VAR_SCENE_UnovaMarlonsHouse'), player.tx, player.ty]);
	await reachFor(3, ['x']);
	A(S.party.length === 3 && !flag('EVENT_UNOVA_GOT_SNIVY') && seen('MARLONS_HOUSE_POKE_BALL1'), 'a no leaves the ball on the table', said);
	for (const [name, x] of balls) {
		await arrive(3);
		const ok = await reachFor(x), got = S.party[3];
		A(ok && S.party.length === 4 && got.speciesId === name.toLowerCase() && !getBox().length && flag('EVENT_UNOVA_GOT_' + name) && flag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM') && !heard('StarterToBoxText'), `${name} joins a team that has a place`, [S.party.map(m => m.speciesId), said]);
		A(got.level === postgameLevel() && got.level >= 40, `...as strong as UNOVA is for that team (Lv ${got.level})`, [got.level, postgameLevel()]);
		A(V('VAR_SCENE_UnovaMarlonsHouse') === 2 && V('VAR_SCENE_UnovaHumilauCity') === 1 && Bag.count('townmap') >= 0 && flag('EVENT_UNOVA_GIVEN_MARLONS_HOUSE_TOWN_MAP'), '...and the way is open, with a TOWN MAP');
		const left = balls.filter(b => b[0] !== name)[0];
		await reachFor(left[1]);
		A(S.party.length === 4 && !getBox().length, '...a second ball gives nothing', said);
		await enter(HOUSE, 4, 6); await go();
		A(!balls.some(([m], i) => m === name && seen('MARLONS_HOUSE_POKE_BALL' + (i + 1))), '...and the chosen one is gone from the table when you come back');
	}
	await arrive(6);
	A(await reachFor(4) && S.party.length === 6 && getBox().length === 1 && getBox()[0].speciesId === 'tepig' && heard('StarterToBoxText'), 'with a full team it goes to the BOX, and they say so', [S.party.length, getBox().map(m => m?.speciesId), said]);
	A(flag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM') && V('VAR_SCENE_UnovaHumilauCity') === 1, '...and the story goes on');
	// closed at the first line after the yes: it is yours, once, and the next word with anybody goes on from there
	await arrive(6);
	player.setTile(4, 3); player.facing = 'up'; interact();
	for (let i = 0; i < 300 && !heard('StarterToBoxText'); i++) { cutscene.update(0.5); dialog.update(99); if (dialog.blocking) pressKey('z'); await sleep(1); }
	const written = safeLoad('magepunk_box_v1', []).length === 1 && flag('EVENT_UNOVA_GOT_TEPIG');
	cutscene.stop(); dialog.pages = null;
	await enter(HOUSE, 4, 6); await go(); await reachFor(3);
	A(written && getBox().length === 1 && heard('WifeText_Directions') && flag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM'), 'a game closed in the middle has given one, and goes on from there', [written, getBox().length, said]);
	// no room anywhere
	anew(6); setBox(Array.from({ length: PC_BOXES * PC_BOX_CAP }, () => ({ speciesId: 'rattata', name: 'RATTATA', level: 3 })));
	await enter(HOUSE, 4, 6); await go(); await reachFor(5);
	A(heard('StarterBoxesFullText') && !flag('EVENT_UNOVA_GOT_OSHAWOTT') && getBox().length === PC_BOXES * PC_BOX_CAP && S.party.length === 6, 'with no room anywhere nothing is given and nothing lost', said);
	player.setTile(4, 7); said = []; checkCoordTrigger(); await go();
	A(heard('StarterBoxesFullText') && player.ty === 7, '...you may leave the house to make room', [said, player.ty]);
	await enter('UnovaHumilauCity', 9, 16); await go();
	A(!seen('HUMILAUCITY_PC_BLOCKER'), "...and nobody stands before the POKeMON CENTER's PC");
	anew(6); await enter('UnovaHumilauCity', 9, 16); await go();
	A(!!seen('HUMILAUCITY_PC_BLOCKER'), '(with room, they do until you have chosen)');
}

// ===== 4. the host =====
{
	const HOST = 'UnovaPlayersHouse1F', MOM = 'PLAYERSHOUSE1F_MOM1';
	for (const x of [6, 7]) {
		anew(6);
		await enter(HOST, x, 6); const at = () => { const n = seen(MOM); return n && [n.tx, n.ty].join(); }, from = at();
		player.setTile(x, 6); said = [];
		const met = checkCoordTrigger(); await go();
		A(met && heard('MarlonLookingForYouText') && flag('ENGINE_UNOVA_POKEGEAR') && V('VAR_SCENE_UnovaPlayersHouse1F') === 1 && Phone.isRegistered('UNOVA:MOM'), `coming in at (${x},6) your host meets you, and gives you their number`, [met, said]);
		const back = at(); said = []; player.setTile(x, 6); const twice = checkCoordTrigger();
		A(back === from && !twice, '...goes back to where they stood, and does not do it again', [from, back, twice]);
	}
	const first = () => Phone.phoneContacts()[0];
	A(first().name === 'HOST' && first().place === 'HUMILAU CITY' && first().key === 'MOM', 'in UNOVA the first number is your HOST', first());
	Phone.givePhone();
	await enter(HOST, 7, 5); await go();
	A(!said.length, 'before the League they say nothing by themselves', said);
	Story.setFlag('EVENT_UNOVA_BEAT_POKEMON_LEAGUE');
	await enter(HOST, 7, 5); await go(); const once = heard('HostChampionText') && said.length === 1;
	await enter(HOST, 7, 5); await go();
	A(once && !said.length, "after the League they have a word for UNOVA's Champion, once", said);
	await enter(HOME_PORT); await go();
	A(first().name === 'MOM', 'and at home the first number is MOM again', first());
}

// ===== 5. our own words =====
{
	const missing = [];
	for (const [k, pages] of Object.entries(own)) if (STR[k] !== pages.join('\n\n')) missing.push(k);
	A(Object.keys(own).length >= 150 && !missing.length, `${Object.keys(own).length} lines of our own are what the data says`, missing.slice(0, 12));
	// as dialog.js breaks them: 36 letters to a line, two lines to a page
	const wide = [], names = t => t.replace(/\{PLAYER\}/g, 'ABCDEFGHIJKL').replace(/\{STR_VAR_\d\}/g, 'MASTER BALL');
	for (const [k, pages] of Object.entries(own)) for (const p of pages) {
		dialog.open(names(p)); const lines = dialog.pages.flat();
		if (lines.some(l => l.length > 36) || dialog.pages.some(q => q.length > 2) || names(p).split('\n').length > 2 || dialog.pages.length > 1) wide.push([k, dialog.pages]);
		dialog.pages = null;
	}
	A(!wide.length, 'every page of them is one box: two lines of 36 letters', wide.slice(0, 5));
	A(!Object.values(own).flat().some(t => /\bMOM\b/.test(t)), 'nobody in them calls the host your MOM');
}

// ===== 6. the mends =====
{   // the CHAMPION's room: the first time through, and again as Champion
	const ROOM = 'UnovaChampionsRoom';
	for (const [scene, what] of [[0, 'the first time'], [1, 'after a defeat'], [2, 'as Champion, again']]) {
		anew(6); Story.setFlag('EVENT_UNOVA_GOT_TEPIG'); Story.setFlag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM'); Story.setVar('VAR_SCENE_UnovaChampionsRoom', scene); if (scene === 2) Story.setFlag('EVENT_UNOVA_BEAT_POKEMON_LEAGUE');
		U.seedUnova(); Story.setVar('VAR_SCENE_UnovaHallOfFame', 1);
		S.party[1].curHP = 1; Object.assign(S.party[2], { curHP: 0, status: 'par' });
		const gone = Object.values(LEGENDARY_ENCOUNTERS).flat().find(e => e?.flag && !Dex.isCaught(e.species)).flag; Story.setFlag(gone);
		const hof = safeLoad('magepunk_hof', []).length, maps = [], load = world.load.bind(world), walked = [];
		world.load = f => { maps.push(f); return load(f); };
		const put = Object.getOwnPropertyDescriptor(player, 'tx');
		await enter(ROOM, 7, 18);
		let tx = player.tx, ty = player.ty; const watch = setInterval(() => { if (player.tx !== tx || player.ty !== ty) { tx = player.tx; ty = player.ty; walked.push([world.current.name, tx, ty, world.current.name === ROOM && !world.isPassable(tx, ty) && !world.warpAt(tx, ty)]); } }, 0);
		const over = await go([], 25); clearInterval(watch); world.load = load; void put;
		A(over && maps.includes('UnovaHallOfFame') && flag('EVENT_UNOVA_BEAT_POKEMON_LEAGUE'), `the CHAMPION beaten ${what}: the HALL OF FAME`, [maps, world.current.name, player.tx, player.ty, fights]);
		A(!walked.some(w => w[3]), '...and on the way you walk through no wall', walked.filter(w => w[3]));
		A(safeLoad('magepunk_hof', []).length === hof + 1 && safeLoad('magepunk_hof', []).at(-1).region === 'UNOVA' && Badges.isChampion('UNOVA'), "...UNOVA's own line in its book, UNOVA's Champion");
		A(world.current.name === 'UnovaPlayersHouse2F' && player.tx === 3 && player.ty === 3 && !player.hidden && S.party.length === 6 && S.party.every(m => m.curHP === m.maxHP && !m.status), '...and you wake up in your room in HUMILAU, everybody well', [world.current.name, player.tx, player.ty, player.hidden, S.party.map(m => [m.curHP, m.maxHP, m.status])]);
		A(!flag(gone), '...and a legendary POKeMON you had knocked out is there again', gone);
		// (2 is the CHAMPION who waits: left on the scene after the credits, the next climb ended in bed, with nobody fought)
		A(V('VAR_SCENE_UnovaChampionsRoom') === 2, '...and the CHAMPION waits up there for the next climb', V('VAR_SCENE_UnovaChampionsRoom'));
		if (scene === 0) A(!flag('EVENT_UNOVA_ASPERTIA_CITY_BLOCKER') && String(V('VAR_UNOVA_CALL')).includes('BIANCA_MEMBERS_CARD'), '...and what comes after the League is on its way: a call about the MEMBERS CARD', V('VAR_UNOVA_CALL'));
	}
}
{   // the corners of ledges
	const at = [];
	for (const [f, x, y] of [['UnovaSeasideCave1F', 4, 16], ['UnovaSeasideCave1F', 14, 16], ['UnovaGiantChasmB1F', 17, 16], ['UnovaHumilauCity', 7, 30]]) {
		await enter(f, x, y); cutscene.stop(); dialog.pages = null; at.push([world.behaviorAt(x, y), ...['down', 'left', 'right', 'up'].map(d => world.isLedge(x, y, d))]);
	}
	A(at.some(a => a[0] === 0xEC) && at.some(a => a[0] === 0xED) && at.every(([b, d, l, r, u]) => (b === 0xEC || b === 0xED) && d && !u && r === (b === 0xEC) && l === (b === 0xED)), 'the corner of a ledge, the right one and the left, is left downwards or off its side, and never climbed', at);
}
/** One step as the key makes it: what came of it, and the script it set off. */
async function step(dir) {
	S.lastScriptLabel = null; player.tryMove(dir); const out = player.moveOutcome;
	for (let i = 0; i < 80 && player.moving; i++) player.update(0.05, null, false);
	for (let i = 0; i < 40 && !S.lastScriptLabel && (S.loading || i < 10); i++) await sleep(5);
	const label = S.lastScriptLabel; await go(); return [out, label, world.current.name, player.tx, player.ty];
}
{   // a scene on the doorstep comes before the door
	const got = [];
	for (const [f, x, y, d, v, n, label, to] of [['UnovaMarlonsHouse', 4, 6, 'down', 'VAR_SCENE_UnovaMarlonsHouse', 1, 'Un_MarlonsHouseTryToLeaveScript', 'UnovaMarlonsHouse'], ['UnovaMarlonsHouse', 5, 6, 'down', 'VAR_SCENE_UnovaMarlonsHouse', 1, 'Un_MarlonsHouseTryToLeaveScript', 'UnovaMarlonsHouse'],
		['UnovaRoute23West', 52, 5, 'up', 'VAR_SCENE_UnovaRoute23West', 0, 'Un_R23Badge7Script', 'UnovaRoute23West'], ['UnovaSeasideCave1F', 5, 32, 'down', 'VAR_SCENE_UnovaSeasideCave1F', 0, 'Un_SeasideCaveUpperFloorScript', 'UnovaUndellaTown']]) {
		anew(6); U.seedUnova(); if (n) Story.setVar(v, n); await enter(f, x, y); await go();
		const r = await step(d); if (r[1] !== label || r[2] !== to) got.push([f, x, y, d, r]);
	}
	A(!got.length, "MARLON's house, the last badge check and SEASIDE CAVE: the scene on the doorstep is played, and then the door, where the scene lets you through", got);
	anew(6); U.seedUnova(); Story.setVar('VAR_SCENE_UnovaMarlonsHouse', 2); await enter('UnovaMarlonsHouse', 4, 6); await go();
	const out = await step('down'); A(out[2] === 'UnovaHumilauCity', '...and where there is none, the door is a door', out);
}
{   // ...and so does one on the first row of a map you walk into
	const got = [];
	for (const [f, x, y, d, label] of [['UnovaRoute19', -1, 19, 'right', 'Un_FloccesyTownJuniperScript2'], ['UnovaNacreneOutskirt', -1, 9, 'right', 'Un_NacreneCityLenoraScript2']]) {
		anew(6); U.seedUnova(); const w = J('layouts/' + J(`maps/${f}_map.json`).layout + '.json').width;
		await enter(f, x < 0 ? w - 1 : x, y); await go(); const r = await step(d); if (r[1] !== label) got.push([f, w - 1, y, r]);
	}
	A(!got.length, 'FLOCCESY TOWN and NACRENE CITY: whoever waits at the edge of town is met on the first step into it', got);
}
{   // a cave's mouth leads out by its door and no other way; a wall where two maps meet is one from both
	const got = [];
	for (const [f, x, y, d] of [['UnovaGiantChasm1F', 15, 3, 'up'], ['UnovaRoute8', 14, 21, 'down'], ['UnovaIcirrusCitySouth', 30, 0, 'up']]) {
		anew(6); U.seedUnova(); await enter(f, x, y); await go(); const r = await step(d); if (r[0] !== 'bump') got.push([f, x, y, d, r]);
	}
	A(!got.length, 'nobody climbs out over the mouth of GIANT CHASM, or up the cliff between ROUTE 8 and ICIRRUS CITY', got);
}
{   // the black round a room is no floor
	const open = [];
	for (const [f, x, y] of [['UnovaCasteliaBridgeGate', 0, 8], ['UnovaCasteliaBridgeGate', 3, 8], ['UnovaMistraltonAirport', 7, 3], ['UnovaP2Lab', 21, 8], ['UnovaVirbankComplexB2F', 1, 1]]) {
		await enter(f, x, y); await go();
		if (world.current.name !== f || world.isPassable(x, y)) open.push([f, x, y, world.current.name]);
	}
	A(!open.length, 'nobody walks off the edge of a room into the black', open);
}
{   // CUT trees
	const bad = [];
	for (const [f, x, y] of [['UnovaRoute2', 14, 8], ['UnovaRoute13', 7, 41], ['UnovaRoute16', 25, 20], ['UnovaRoute23West', 34, 7], ['UnovaRoute23West', 6, 13], ['UnovaLostlornForest', 14, 9], ['UnovaPinwheelForest', 24, 37], ['UnovaDreamyard', 13, 16], ['UnovaVictoryRoadGrove', 6, 13]]) {
		await enter(f, x, y + 1); await go();
		const o = items.fieldObjAt(x, y); if (o?.kind !== 'cut') bad.push([f, x, y, o?.kind]);
	}
	A(!bad.length, 'a tree CUT can fell is one, on nine places of UNOVA', bad);
}
{   // a move asks for the badge its giver named, not for a number of them
	anew(6); await enter('UnovaHumilauCity', 9, 16); await go();
	const want = { flash: 'wave', cut: 'spooky', fly: 'toxic', strength: 'basic', surf: 'garnish', waterfall: 'jet', whirlpool: 'jet' };
	const none = Object.entries(want).filter(([hm, b]) => Badges.badgeWanted('UNOVA', hm)?.id !== b);
	A(!none.length, 'UNOVA: each field move names its own badge', none);
	for (const b of ['legend', 'insect', 'toxic', 'wave']) Badges.earn('UNOVA', b);
	A(Badges.badgeWanted('UNOVA', 'surf')?.id === 'garnish' && Badges.badgeWanted('UNOVA', 'cut')?.id === 'spooky' && !Badges.badgeWanted('UNOVA', 'flash'), 'four others are not that badge', Badges.badgeWanted('UNOVA', 'surf'));
	S.party[0].moves.push({ id: 'cut', name: 'Cut', pp: 30 });
	A(/SPOOKY/i.test(obstacleHint('cut')), 'a tree tells the team that knows CUT which one', obstacleHint('cut'));
	Badges.earn('UNOVA', 'garnish');
	A(!Badges.badgeWanted('UNOVA', 'surf') && Badges.badgeWanted('UNOVA', 'strength')?.id === 'basic', '...and with it the move is yours');
	A(['cut', 'fly', 'surf', 'strength'].every(h => !!Badges.badgeWanted('KANTO', h) === (Badges.hmReq('KANTO', h) > Badges.count('KANTO'))), 'in the older regions it is still their number that counts');
}
{   // CHEREN's gym cannot be shut for good
	const B = 'EVENT_UNOVA_ASPERTIA_CITY_BLOCKER', city = async () => { await enter('UnovaAspertiaCity', 20, 20); await go(); return !!seen('ASPERTIACITY_BLOCKER'); };
	anew(6); U.seedUnova(); Story.clearFlag(B);
	const before = await city();
	Story.setFlag('EVENT_UNOVA_BEAT_VIRBANK_COMPLEX_BRONIUS'); Story.clearFlag(B);
	const after = await city();
	Story.setFlag('ENGINE_UNOVA_BASICBADGE'); Story.clearFlag(B);
	A(before && !after && await city(), "the child before CHEREN's gym: there until BRONIUS is beaten, never between that and the badge, and back with it", [before, after]);
}
{   // two calls left before you are next outdoors
	anew(6); await enter('UnovaHumilauPokecenter1F', 5, 5); await go(); said = [];
	S.mapScripts = { ...S.mapScripts, Un_Test: [{ op: 'special', name: 'UnovaCall', call: 'BIANCA_P2' }, { op: 'special', name: 'UnovaCall', call: 'CHEREN_MISTRALTON' }, { op: 'special', name: 'UnovaCall', call: 'BIANCA_P2' }, { op: 'end' }] };
	runScriptLabel('Un_Test', null); await go();
	const n = String(V('VAR_UNOVA_CALL')).split(' ').length;
	Story.setVar('VAR_SCENE_UnovaAshore', 1);
	await enter('UnovaRoute13', 20, 20); await go();
	const rung = [];
	for (let i = 0; i < 60 && V('VAR_UNOVA_CALL'); i++) { if (U.checkUnovaCall() || cutscene.blocking) { rung.push(S.lastScriptLabel); await go(); } await sleep(10); }
	A(n === 2 && rung.join() === 'Un_Call_BIANCA_P2,Un_Call_CHEREN_MISTRALTON' && !V('VAR_UNOVA_CALL'), 'two calls that wait both ring, in their order, each once', [n, rung, V('VAR_UNOVA_CALL')]);
	Story.setVar('VAR_UNOVA_CALL', 'BIANCA_P2'); U.checkUnovaCall();
	const mid = cutscene.blocking; cutscene.stop(); dialog.pages = null;
	A(mid && V('VAR_UNOVA_CALL') === 'BIANCA_P2', 'a call cut off in the middle is not lost: it rings again', V('VAR_UNOVA_CALL'));
	Story.setVar('VAR_UNOVA_CALL', 0);
}
{   // CAITLIN
	const say = scripts.UnovaMembersRoom['Un_MembersRoom_MapScripts.Sunday'], q = say.find(o => o.op === 'branch');
	anew(6); U.seedUnova(); await enter('UnovaMembersRoom', 5, 5); await go();
	const who = async () => { S.mapScripts = scripts.UnovaMembersRoom; runScriptLabel('Un_MembersRoom_MapScripts.Sunday', null); await go(); return ['MARLON', 'CAITLIN'].filter(n => { const o = seen('MEMBERSROOM_' + n); return o && !o.hidden; }).join(); };
	const a = await who(); Story.setFlag('EVENT_UNOVA_BEAT_CYNTHIA'); const b = await who();
	A(a === 'MARLON' && b === 'CAITLIN', 'the MEMBERS ROOM on a Sunday: MARLON, and CAITLIN once CYNTHIA is beaten', [a, b, q?.cond]);
}
{   // BIANCA counts what UNOVA has
	const sp = battle.data.species, un = Object.keys(sp).filter(id => sp[id].num >= 494 && sp[id].num <= 649 && !sp[id].region);
	const count = async () => { runScriptLabel('Un_Test', null); await go(); return V('VAR_RESULT'); };
	S.mapScripts = { ...S.mapScripts, Un_Test: [{ op: 'special', name: 'UnovaDexCount' }, { op: 'end' }] };
	for (const id of Object.keys(sp).filter(id => sp[id].num < 100 && !sp[id].region)) Dex.markCaught(id);
	const c0 = await count(), base = un.filter(id => Dex.isCaught?.(id)).length;
	for (const id of un) Dex.markCaught(id);
	A(c0 <= Math.round(250 * Math.max(base, 6) / 156) && await count() === 250, 'a hundred POKeMON of KANTO are not an answer to her, all of UNOVA is', [c0, V('VAR_RESULT'), un.length]);
}

// ===== 8. the page closed in the middle, and opened again =====
/** Everything that runs, up to the first moment that `there()` holds. */
async function until(there, secs = 8) {
	const end = Date.now() + secs * 1000;
	while (!there() && Date.now() < end) {
		player.moving = false;
		cutscene.update(0.5); dialog.update(99);
		if (there()) break;
		if (dialog.blocking) pressKey('z'); else if (canvasMenuOpen()) pressKey('x');
		await new Promise(setImmediate);
	}
	return there();
}
/** The page closes here and is opened again: what the save holds, taken up in the order of main.js's boot (which is held to it below). */
async function reload(story = () => {}) {
	cutscene.stop(); dialog.pages = null; battle.endSpec = null;
	for (let i = 0; i < 200 && S.loading; i++) await sleep(5);
	const w = console.warn; console.warn = () => {}; Story.reloadStory();
	const at = safeLoad('magepunk_pos_v1', null); said = [];
	await world.load(at.map); player.hidden = false; player.moving = false; player.setTile(at.x, at.y);
	repairSaves(); U.freeStranded();
	Story.clearTempFlags();
	await npcs.loadForMap(); await trainers.loadForMap(); npcs.list = npcs.list.filter(n => !trainers.list.some(t => t.ev === n.ev)); items.loadForMap();
	await loadMapScripts(world.current.name); await runMapSetupScripts(true); checkOnFrame();
	const resumed = await story(); console.warn = w;
	if (!resumed) freeBoxedIn();
	await go();
	return [world.current.name, player.tx, player.ty];
}
/** the tiles you can walk to from where you stand */
function reach() {
	const seenAt = new Set([player.tx + ',' + player.ty]), todo = [[player.tx, player.ty]];
	for (const [x, y] of todo) for (const [dir, [dx, dy]] of Object.entries({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] })) {
		const k = (x + dx) + ',' + (y + dy);
		if (!seenAt.has(k) && world.isPassable(x + dx, y + dy) && !player.blocked?.(x + dx, y + dy) && !world.edgeBlocked(x, y, dir) && !world.wallBetween(x, y, dir)) { seenAt.add(k); todo.push([x + dx, y + dy]); }
	}
	return seenAt;
}
{   // main.js does it in that order
	const boot = fs.readFileSync(path.join(OW, 'main.js'), 'utf8'), at = ['resumeTiles(saved)', 'repairSaves();', 'freeStranded();', 'npcs.loadForMap()', 'runMapSetupScripts(true)', 'checkOnFrame();', 'resumeSavedBattle();', 'if (!battleResumed) freeBoxedIn();'].map((s, i, all) => boot.indexOf(s, i ? boot.indexOf(all[i - 1]) : 0));
	A(at.every((n, i) => n > 0 && (!i || n > at[i - 1])), 'the page takes a save up in this order: its repairs, whoever a scene had shut in, the people, the map, its scenes, the battle, whoever cannot take a step', at);
}
const LEADERS = { MARLON: ['HumilauGym', 'WAVE'], SHAUNTAL: ['LentimasGym', 'SPOOKY'], BURGH: ['CasteliaGym', 'INSECT'], ROXIE: ['VirbankGym', 'TOXIC'], CHEREN: ['AspertiaGym', 'BASIC'], CILAN: ['StriatonGym', 'GARNISH'], SKYLA: ['MistraltonGym1F', 'JET'], DRAYDEN: ['OpelucidGym', 'LEGEND'] };
{   // a badge cannot be lost
	const lost = [], twice = [];
	for (const [leader, [gym, badge]] of Object.entries(LEADERS)) {
		const f = 'Unova' + gym, own1 = Object.keys(scripts[f]).find(l => l.endsWith(leader[0] + leader.slice(1).toLowerCase() + 'Script'));
		anew(3); U.seedUnova(); await enter(f, player.tx, player.ty); player.hidden = false; await go();
		runScriptLabel(own1, null);
		const box = 'Received' + badge[0] + badge.slice(1).toLowerCase() + 'BadgeText';
		if (!await until(() => dialog.blocking && heard(box))) { lost.push([leader, 'the box is never shown', said.slice(-2)]); cutscene.stop(); dialog.pages = null; continue; }
		cutscene.stop(); dialog.pages = null;   // the page closes on `received the badge`
		if (!flag('EVENT_UNOVA_BEAT_' + leader) || !flag(`ENGINE_UNOVA_${badge}BADGE`) || !Badges.has('UNOVA', badge.toLowerCase())) lost.push([leader, flag('EVENT_UNOVA_BEAT_' + leader), flag(`ENGINE_UNOVA_${badge}BADGE`)]);
		if (leader === 'BURGH' && V('VAR_SCENE_UnovaCasteliaCityStreets') !== 1) lost.push([leader, 'CHEREN does not come']);
		fights = []; runScriptLabel(own1, null); await go(); if (fights.length) twice.push(leader);
	}
	A(!lost.length, 'a LEADER is beaten and the page closes at the box that tells of the badge: the badge is yours, from all eight', lost);
	A(!twice.length, '...and none of them fights you twice', twice);
	const late = [];
	for (const [leader, [, badge]] of Object.entries(LEADERS)) {
		anew(1); Story.setFlag('EVENT_UNOVA_BEAT_' + leader); const w = console.warn; console.warn = () => {}; repairSaves(); console.warn = w;
		if (Object.values(LEADERS).filter(l => flag(`ENGINE_UNOVA_${l[1]}BADGE`)).map(l => l[1]).join() !== badge) late.push(leader);
		if (leader === 'BURGH' && V('VAR_SCENE_UnovaCasteliaCityStreets') !== 1) late.push('BURGH: CHEREN');
	}
	Story.setVar('VAR_SCENE_UnovaCasteliaCityStreets', 2); repairSaves();
	A(!late.length && V('VAR_SCENE_UnovaCasteliaCityStreets') === 2, 'a save whose badge was lost that way has it when it is loaded, and nobody else has', late);
}
{   // what a scene or a person gives is given once
	const early = [];
	for (const f of FILES) for (const [l, ops] of Object.entries(scripts[f] || {})) if (Array.isArray(ops)) ops.forEach((o, i) => {
		if (!['give', 'givemon', 'giveegg'].includes(o.op)) return;
		let told = false;
		for (const p of ops.slice(i + 1)) {
			if (p.op === 'msg') told = true;
			else if (p.op === 'setflag' || p.op === 'takeitem' || p.op === 'removemoney') { if (told) { early.push(l); break; } }
			else if (!['buffer', 'wait', 'setvar'].includes(p.op) && !(p.op === 'branch' && p.cond.var === 'VAR_RESULT' && p.cond.value === 0)) break;
		}
	});
	A(!early.length, 'no gift of UNOVA is told of before the save knows that you have had it', [early.length, early.slice(0, 6)]);
	anew(1); U.seedUnova(); await enter('UnovaAspertiaCity', 20, 20); await go();
	const n0 = Bag.count('scopelens');
	const talk = () => runScriptLabel('Un_AspertiaCityScopeGuyScript', null);
	talk(); const got = await until(() => dialog.blocking && Bag.count('scopelens') > n0); cutscene.stop(); dialog.pages = null;
	talk(); await go();
	A(got && Bag.count('scopelens') === n0 + 1, 'closed at the box with the SCOPE LENS, and asked again: there is one', [n0, Bag.count('scopelens')]);
}
{   // the League shuts its doors behind you, and the reload is on the right side of them
	const out = [], old = [];
	for (const [f, x, y, gx, gy] of [['UnovaPkmnLeagueMain', 13, 19, 10, 6], ['UnovaPkmnLeagueMain', 14, 19, 10, 6], ['UnovaMarshalsRoom', 7, 13, 7, 5], ['UnovaGrimsleysRoom', 7, 13, 7, 5], ['UnovaElesasRoom', 7, 13, 7, 5], ['UnovaColresssRoom', 7, 13, 7, 5]]) {
		anew(6); U.seedUnova(); await enter(f, x, y); await go();
		const end = [player.tx, player.ty], v = V('VAR_SCENE_' + f), at = await reload(), r = reach();
		if (!v || at.join() !== [f, ...end].join() || !r.has(gx + ',' + gy)) out.push([f, x, v, end, at, r.size]);
		// a save the page had closed on before that: the place is the door's
		localStorage.setItem('magepunk_pos_v1', JSON.stringify({ ...safeLoad('magepunk_pos_v1', {}), map: f, x, y }));
		const was = await reload(); if (!reach().has(gx + ',' + gy)) old.push([f, x, was]);
	}
	A(!out.length, 'loaded again after the walk into the League and each of its four rooms: you stand where it ended, with the way on open', out);
	A(!old.length, '...and a save that was caught in the door before is put there too', old);
	anew(6); U.seedUnova(); await enter('UnovaMarshalsRoom', 7, 13); cutscene.stop();
	const again = await reload(); A(again.join() === 'UnovaMarshalsRoom,7,6' && V('VAR_SCENE_UnovaMarshalsRoom') === 1, '...and closed in the middle of the walk, it is walked again', again);
}
{   // the WORLD TOURNAMENT's first room, whose door has a wall in front of it
	const ROOM = 'UnovaPWTQualifierRoom', left = at => at[0] !== ROOM;
	anew(6); U.seedUnova(); await enter(ROOM, 0, 5);
	const specs = [], fight = battle.startTrainer; battle.startTrainer = (...a) => { const ok = fight(...a); queueMicrotask(() => specs.push(JSON.parse(JSON.stringify(battle.endSpec || null)))); return ok; };
	const won = await until(() => V('VAR_SCENE_UnovaPWTQualifierRoom') === 1, 15); battle.startTrainer = fight;
	const a = await reload();
	A(won && left(a), 'the qualifiers won, and the page closed on the way out: you come out of the room', a);
	// closed in the middle of the first battle, and won after the reload
	A(specs.length === 2 && specs[0]?.at?.[0] === 9 && specs[1]?.at?.[0] === 9, '...and a battle there knows where the scene had you', specs.map(s => s?.at));
	const foe = mon('pikachu', 5);
	anew(6); U.seedUnova(); await enter(ROOM, 0, 5); fights = [];
	localStorage.setItem('magepunk_battle_v1', JSON.stringify({ id: 'test', map: ROOM, end: specs[0], snap: { isTrainer: true, foe, foes: [foe], info: {} } }));
	const b = await reload(resumeSavedBattle);
	A(left(b) && flag('EVENT_UNOVA_FINISHED_PWT_QUALIFIER') && fights.length === 2, '...so a page closed in the first battle goes on from it, to the second and out at the door, and not from the start', [b, fights]);
	// what follows a battle leaves you in the middle of a room
	anew(6); U.seedUnova(); await enter('UnovaMarshalsRoom', 7, 13); cutscene.stop();
	resumeScriptAfterBattle({ map: 'UnovaMarshalsRoom', rest: [], frames: [{ label: '__tbresume__', i: 0 }], at: [7, 6, 'up'] }, null); await go();
	const kept = safeLoad('magepunk_pos_v1', {}); A(kept.map === 'UnovaMarshalsRoom' && kept.x === 7 && kept.y === 6, '...and the place such a scene ends in is the one that is saved', [kept.map, kept.x, kept.y]);
}
{   // the ferry's crossing
	const got = [];
	for (const [f, x, y] of [['UnovaCasteliaPort', 0, 2], ['UnovaVirbankPort', 9, 2]]) {
		anew(6); U.seedUnova(); Story.setVar('VAR_SCENE_' + f, 1); await enter(f, x, y); await go();
		const end = [player.tx, player.ty], at = await reload();
		if (V('VAR_SCENE_' + f) !== 0 || at.join() !== [f, ...end].join() || end[0] === x) got.push([f, end, at]);
		localStorage.setItem('magepunk_pos_v1', JSON.stringify({ ...safeLoad('magepunk_pos_v1', {}), map: f, x, y }));
		const was = await reload(); if (was[1] === x) got.push([f, 'an older save', was]);
	}
	A(!got.length, 'loaded again after the ferry, either way: you stand on the quay, not on the gangway', got);
}
{   // what a CHAMPION of KANTO may have in the BAG is not what UNOVA gives
	for (const it of ['ITEM_S_S_TICKET', 'ITEM_PASS', 'ITEM_LIFT_KEY', 'ITEM_MEMBERS_CARD']) if (!Bag.count(Story.itemId(it))) Bag.addItem(Story.itemId(it), 1);
	const got = [];
	for (const [f, l, no, yes, given] of [['UnovaVirbankPort', 'Un_VirbankPortFerryManScript', 'VirbankPortNoTicketText', 'VirbankPortHaveTicketText', 'EVENT_UNOVA_VIRBANK_COMPLEX_OUTSIDE_FERRY_TICKET'],
		['UnovaCasteliaPort', 'Un_CasteliaPortFerryManScript', 'CasteliaPortNoTicketText', 'CasteliaPortHaveTicketText', 'EVENT_UNOVA_VIRBANK_COMPLEX_OUTSIDE_FERRY_TICKET'],
		['UnovaNimbasaSubway', 'Un_NimbasaSubwayOfficerScript', 'NimbasaSubwayNoPassText', 'NimbasaSubwayHavePassText', 'EVENT_UNOVA_GIVEN_NIMBASA_PARK_OUTSIDE_PASS'],
		['UnovaAspertiaSubway', 'Un_AspertiaSubwayOfficerScript', 'AspertiaSubwayNoPassText', 'AspertiaSubwayHavePassText', 'EVENT_UNOVA_GIVEN_NIMBASA_PARK_OUTSIDE_PASS'],
		['UnovaShoppingMallNine', 'Un_MallMemberScript', 'MallNotMemberText', 'MallMemberText', 'EVENT_UNOVA_GOT_MEMBERS_CARD'],
		['UnovaVirbankComplexElevator', 'Un_VirbankComplexElevatorScript', 'VirbankComplexElevatorNoKeyText', null, 'EVENT_UNOVA_GIVEN_VIRBANK_COMPLEX_OUTSIDE_LIFT_KEY']]) {
		anew(6); U.seedUnova(); await enter(f, player.tx, player.ty); player.hidden = false; await go(); said = [];
		runScriptLabel(l, null); await go(); if (!heard(no)) got.push([l, 'without it', said]);
		Story.setFlag(given); said = []; runScriptLabel(l, null); await until(() => !cutscene.blocking || canvasMenuOpen() || (yes && heard(yes))); const menu = canvasMenuOpen();
		if (yes ? !heard(yes) : !menu || heard(no)) got.push([l, 'with it', said]);
		cutscene.stop(); dialog.pages = null; if (menu) pressKey('x'); player.hidden = false; await go();
	}
	A(!got.length, 'the ferry, the TUBELINE, the SHOPPING MALL and the lift of VIRBANK COMPLEX ask for what UNOVA gave you, not for what you brought', got);
}
{   // the lead POKeMON, after a door
	anew(6); U.seedUnova(); await enter('UnovaHumilauPokecenter1F', 5, 5); await go(); setFollowerSpecies('pikachu');
	const f = window.__ow.follower, drawn = () => { let n = 0; const c = new Proxy({}, { get: (t, k) => k === 'drawImage' ? () => { n++; } : k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; } }); drawFollower(c, 0, 0); return n; }, drawnAt = by => { f.ty = player.ty + by; const n = drawn(); f.ty = player.ty; return n; };
	for (let i = 0; i < 40 && !drawnAt(1); i++) await sleep(25);
	Object.assign(f, { tx: player.tx, ty: player.ty, moving: false }); const onYou = drawn();
	Object.assign(f, { ty: player.ty + 1 }); const beside = drawn();
	Object.assign(f, { ty: player.ty, moving: true }); const walking = drawn(); f.moving = false;
	A(onYou === 0 && beside === 1 && walking === 1, 'the POKeMON that follows you does not stand on top of you after a door, and is there from the first step', [onYou, beside, walking]);
}
{   // the music of a fight
	const role = n => battleThemeRole({ isTrainer: true, info: { displayName: n } });
	A(role('Plasma Sage Rood') === 'evilboss' && role('Galactic Boss Cyrus') === role('Plasma Sage Rood'), "a sage of TEAM PLASMA fights to a boss's music", [role('Plasma Sage Rood'), role('Galactic Boss Cyrus')]);
}
{   // the code can be there before the data
	const { init, EXTRA_REGIONS, regionOpen } = await import('../regions_extra.js'), { getJSON } = await import('../engine.js');
	// (the table as the game holds it: read once, and kept)
	const rows = [...EXTRA_REGIONS], w = console.warn, table = await getJSON(new URL('../regions_extra.json', import.meta.url).href), asIs = table.map(r => ({ ...r }));
	const boot = async key => {
		EXTRA_REGIONS.length = 0; console.warn = () => {};
		table.forEach((r, i) => Object.assign(r, asIs[i], r.region === 'UNOVA' && { open: true, needs: { ...asIs[i].needs, key } }));
		await init(f => Story.getFlag(f)); await moveToMap(HOME_PORT); await go(); console.warn = w; return [regionOpen('UNOVA'), ferryDests().some(d => d.file === 'UnovaHumilauCity')];
	};
	const key = table.find(r => r.region === 'UNOVA').needs?.key, old = await boot('Un_NotThereYet'), now = await boot(key);
	EXTRA_REGIONS.splice(0, EXTRA_REGIONS.length, ...rows);
	A(old.join() === 'false,false', 'the site has the new code and the old data: no ship sails to UNOVA', old);
	A(now.join() === 'true,true', "...and with the captain's script in the data it does", now);
}
{   // ...and the music table in the browser can be a day older than UNOVA
	const { bgmTick } = await import('../ow_music.js'), Music = await import('../ow_music.js'), net = globalThis.fetch, asked = [];
	const old = Object.fromEntries(Object.entries(Music.musicMap).filter(([k]) => !/^MAP_UNOVA/.test(k)));
	for (const k of Object.keys(Music.musicMap)) if (!(k in old)) delete Music.musicMap[k];
	globalThis.fetch = async (u, o) => { if (/music_map/.test(String(u))) asked.push(String(u)); return net(u, o); };
	await enter('SSAnne_Exterior'); await go(); bgmTick(); const before = asked.length;
	await enter('UnovaHumilauCity', 9, 16); await go(); for (let i = 0; i < 100 && !Music.musicMap.MAP_UNOVA_HUMILAU_CITY; i++) await sleep(5);
	for (let i = 0; i < 5; i++) { bgmTick(); await sleep(2); }
	globalThis.fetch = net;
	A(before === 0 && asked.length === 1 && /\?r=\d+$/.test(asked[0]) && !!Music.musicMap.MAP_UNOVA_HUMILAU_CITY && Music.musicMap.MAP_PALLET_TOWN, 'a browser that kept the music table from before UNOVA asks for it again there, once, past what it kept: UNOVA has its music', [before, asked, Music.musicMap.MAP_UNOVA_HUMILAU_CITY]);
}
{   // our words for the source's slips
	const slips = /\b(PLAMSA|TRANSCIEVER|knowledgable|aready|TOUNAMENT|contruction|EMPOREUM|artifical|irresistable|renowed|FLOCESSY|comptible|clowining)\b|lab om|\b(I'll be)\s+\2\b/, bad = Object.entries(STR).filter(([, t]) => slips.test(t)).map(([k]) => k);
	A(Object.keys(STR).length > 1000 && !bad.length, 'no line of UNOVA has one of the slips we know of', bad);
	const guru = norm(line('UndellaPokecenterFishingGuruText')).match(/\d+/g) || [];
	A(guru.every(n => +n === PC_BOX_CAP), 'what they say about the BOXES in UNDELLA TOWN is so', guru);
	const clay = ['2ndDraw', '3rdDraw', '2ndSemi', 'FinalRound'].filter(k => !/CHAMPION \{PLAYER\}/.test(STR[`Un_Text_PwtBackRoomClay${k}Text`]));
	A(!clay.length, 'CLAY calls you what you are, at every draw', clay);
}

// ===== 9. a choke point after every gym: nobody goes on without that leader's badge (owner, 2026-12-29) =====
const PATH = ['MARLON', 'SHAUNTAL', 'BURGH', 'ROXIE', 'CHEREN', 'CILAN', 'SKYLA', 'DRAYDEN'], badgeOf = leader => LEADERS[leader][1];
const LIFTKEY = 'EVENT_UNOVA_GIVEN_VIRBANK_COMPLEX_OUTSIDE_LIFT_KEY', BRIDGE = 'VAR_SCENE_UnovaCasteliaBridgeGate', TOWER = 'EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER';
const beat = leader => { Story.setFlag('EVENT_UNOVA_BEAT_' + leader); Story.setFlag(`ENGINE_UNOVA_${badgeOf(leader)}BADGE`); };
/** a champion of other regions in UNOVA: a team that knows every field move, the older regions' items, and the badges of the first n leaders */
function visitor(n) {
	anew(6); localStorage.removeItem('magepunk_badges_v1'); Badges._reset(); U.seedUnova();
	for (const id of ['cut', 'surf', 'waterfall', 'strength']) S.party[0].moves.push({ id, name: id, pp: 15 });
	for (const it of ['ITEM_S_S_TICKET', 'ITEM_PASS', 'ITEM_LIFT_KEY', 'ITEM_MEMBERS_CARD']) if (!Bag.count(Story.itemId(it))) Bag.addItem(Story.itemId(it), 1);
	PATH.slice(0, n).forEach(beat);
	player.surfing = player.biking = false; player.hidden = false; said = [];
}
const WAYS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
/** Every tile of this map you come to from where you stand, by the game's own step; and by CUT, SURF and WATERFALL as far as the badges go.
 *  In doubt it lets you by: whatever can be moved (a boulder, a ball) is out of the way, and the stairs from one part of the map to another
 *  are taken. Tiles in `stops` send you back, so nothing is reached over them. */
function roam(stops = []) {
	const can = hm => !Badges.badgeWanted('UNOVA', hm), M = world.current.map, been = new Set(), all = new Set(), todo = [];
	const shut = new Set(stops.map(String)), hooks = {};
	for (const h of ['onBump', 'onHop', 'onBlockedCracked', 'onTooSteep', 'onNeedsBike']) { hooks[h] = player[h]; player[h] = null; }
	const balls = items.balls; items.balls = [];
	for (const o of [...items.fieldObjs]) if (o.kind === 'boulder') items.removeFieldObj(o);
	const add = (x, y, surf) => {
		const k = [x, y, !!surf, player.elev].join(); if (shut.has(x + ',' + y) || been.has(k)) return;
		been.add(k); all.add(x + ',' + y); todo.push([x, y, !!surf, player.elev]);
	};
	const from = [player.tx, player.ty]; add(...from, player.surfing);
	for (const [x, y, surf, elev] of todo) {
		const put = () => { player.setTile(x, y); player.surfing = surf; player.elev = elev; player.biking = false; };
		const w = world.warpAt(x, y); if (w?.dest_map === M.id) { const to = M.warp_events[+w.dest_warp_id]; if (to) { player.elev = 0; add(+to.x, +to.y, false); } }
		for (const [dir, [dx, dy]] of Object.entries(WAYS)) {
			put(); player.tryMove(dir);
			if (player.moving) { player.moving = false; player.updateElevation(); add(player.tx, player.ty, player.surfing && world.isSurfable(player.tx, player.ty)); continue; }
			let nx = x + dx, ny = y + dy;
			if (!surf && can('surf') && world.isSurfable(nx, ny)) add(nx, ny, true);
			if (can('cut') && items.fieldObjAt(nx, ny)?.kind === 'cut') add(nx, ny, false);
			if (surf && can('waterfall') && world.behaviorAt(nx, ny) === 0x13) { while (world.behaviorAt(nx, ny) === 0x13) { nx += dx; ny += dy; } add(nx, ny, world.isSurfable(nx, ny)); }
		}
	}
	Object.assign(player, hooks); items.balls = balls; player.surfing = false; player.setTile(...from);
	return all;
}
/** ...and again from every tile whose scene moves the map itself (a bridge up or down), once that has been played */
async function roamAll(stops) {
	const all = roam(stops), done = new Set(), f = world.current.name;
	for (;;) {
		const e = (world.current.map.coord_events || []).find(c => all.has(c.x + ',' + c.y) && !done.has(c.x + ',' + c.y) && scripts[f][c.script]?.some(o => o.op === 'changeblock'));
		if (!e) return all;
		done.add(e.x + ',' + e.y); player.setTile(+e.x, +e.y); runScriptLabel(e.script, null); await go(); for (const k of roam(stops)) all.add(k);
	}
}
const CASE = (l, f, from, to, more) => ({ l, f: 'Unova' + f, from, to: [to].flat().map(t => 'MAP_UNOVA_' + t), stops: [], ...more });
const CHOKES = [
	CASE('MARLON', 'UndellaTown', [25, 8], 'REVERSAL_MOUNTAIN_B1F', { stops: [[4, 9]], before: () => Story.setVar('VAR_SCENE_UnovaUndellaTown', 1) }),
	CASE('SHAUNTAL', 'LostlornForest', [36, 5], 'ROUTE_16_LOSTLORN_GATE', { move: ['cut', 14, 10, 'up'] }),
	CASE('BURGH', 'NimbasaParkOutside', [4, 9], ['NIMBASA_PARK_COASTER_ROOM', 'NIMBASA_PARK_RUNWAY'], { stops: [[7, 9]],
		opens: async () => { Story.setVar('VAR_SCENE_UnovaCasteliaCityStreets', 1); await enter('UnovaCasteliaCityStreets', 4, 16); runScriptLabel('Un_CherenAppears', null); await go(); } }),
	CASE('CHEREN', 'CasteliaBridgeGate', [2, 6], 'SKYARROW_BRIDGE', { stops: [[6, 3], [6, 4]] }),
	CASE('CILAN', 'Route1', [20, 2], 'ROUTE_1_R_17_GATE', { move: ['surf', null] }),
	CASE('CILAN', 'Route17', [38, 28], 'P2_LAB_ENTRANCE', { move: ['surf', null] }),
	CASE('SKYLA', 'SeasideCaveB1F', [13, 12], 'SEASIDE_CAVE_B2F', { move: ['waterfall', 13, 8, 'up'] }),
	CASE('DRAYDEN', 'Route23West', [64, 10], 'VICTORY_ROAD_ENTRANCE_SOUTH_RIGHT', { stops: [[52, 4], [53, 4]] }),
];
{   // held by what stands there: the tiles that send you back, the moves that are refused; and with the badge, open
	const past = [], shut = [], round = [], none = [];
	for (const c of CHOKES) {
		const n = PATH.indexOf(c.l), at = async k => { visitor(k); c.before?.(); if (k > n) await c.opens?.(); await enter(c.f, ...c.from); await go(); said = []; };
		const ends = () => world.current.map.warp_events.filter(w => c.to.includes(w.dest_map)).map(w => w.x + ',' + w.y);
		// a step on to it, from every side you can come from; twice, for the second time is another
		const tread = async (k, x, y) => {
			await at(k); const near = roam(c.stops), out = [];
			for (const [dir, [dx, dy]] of Object.entries(WAYS)) if (near.has((x - dx) + ',' + (y - dy))) for (let i = 0; i < 2; i++) {
				await at(k); player.setTile(x - dx, y - dy); player.tryMove(dir); if (!player.moving) continue; player.setTile(x - dx, y - dy);
				for (let j = 0; j <= i; j++) { if (world.current.name !== c.f) break; player.setTile(x - dx, y - dy); await step(dir); }
				out.push(world.current.name === c.f && near.has(player.tx + ',' + player.ty) && !(player.tx === x && player.ty === y));
			}
			return out;
		};
		for (const [x, y] of c.stops) {
			const a = await tread(n, x, y), b = await tread(n + 1, x, y);
			if (!a.length || a.includes(false)) past.push([c.l, c.f, x, y, a]);
			if (!b.length || b.includes(true)) shut.push([c.l, c.f, x, y, b]);
		}
		if (c.move) for (const k of [n, n + 1]) {
			let [hm, x, y, dir] = c.move; await at(k);
			if (x == null) for (const t of roam()) { const [a, b] = t.split(',').map(Number); dir = Object.keys(WAYS).find(d => world.isSurfable(a + WAYS[d][0], b + WAYS[d][1]) && !world.isSurfable(a, b)); if (dir) { x = a; y = b; break; } }
			await at(k); player.setTile(x, y); player.facing = dir; const [fx, fy] = [x + WAYS[dir][0], y + WAYS[dir][1]], tree = () => items.fieldObjAt(fx, fy)?.kind === 'cut';
			const had = hm === 'cut' ? tree() : hm === 'surf' ? world.isSurfable(fx, fy) : player.surfing && world.behaviorAt(fx, fy) === 0x13;
			useFieldMove(hm, S.party[0]); await go();
			const did = hm === 'cut' ? !tree() : hm === 'surf' ? player.surfing : player.ty < 6, told = said.some(s => norm(s).includes('until you have the ' + badgeOf(c.l)) || /until you have the/i.test(s) && s.toUpperCase().includes(badgeOf(c.l)));
			if (!had) none.push([c.l, c.f, hm, x, y, dir]); if (k === n && (did || !told)) past.push([c.l, c.f, hm, x, y, said]); if (k > n && !did) shut.push([c.l, c.f, hm, x, y, said]);
		}
		await at(n); const r = await roamAll(c.stops), over = ends().filter(k => r.has(k)); if (over.length || r.size < 5 || !ends().length) round.push([c.l, c.f, r.size, over]);
		await at(n + 1); const o = await roamAll([]); if (!ends().some(k => o.has(k))) none.push([c.l, c.f, 'never', o.size]);
		if (process.env.SHOW) console.log(c.l, c.f, r.size, '->', o.size, ends().join(' '));
	}
	// the page closed while the scene speaks, and opened again: your place was saved on the tile itself
	const slipped = [], silent = [], leaves = [];
	for (const c of CHOKES) for (const [x, y] of c.stops) for (const [dir, [dx, dy]] of Object.entries(WAYS)) for (const late of [false, true]) {
		const n = PATH.indexOf(c.l), at = async () => { visitor(n); c.before?.(); await enter(c.f, ...c.from); await go(); };
		await at(); const near = roam(c.stops); if (!near.has((x - dx) + ',' + (y - dy))) continue;
		player.setTile(x - dx, y - dy); player.tryMove(dir); if (!player.moving) continue;
		for (let i = 0; i < 80 && player.moving; i++) player.update(0.05, null, false);
		if (!await until(() => cutscene.blocking && (!late || dialog.blocking))) { silent.push([c.l, x, y, dir]); continue; }
		if (leaveGuard().state !== 'block') leaves.push([c.l, x, y]);
		const r = await reload(), here = r[1] + ',' + r[2];
		if (r[0] !== c.f || !near.has(here) || c.stops.some(s => s.join() === here)) slipped.push([c.l, dir, late, r]);
	}
	A(!silent.length && !slipped.length, '...and with the page closed while it speaks, and opened again, you are still before it', [silent, slipped]);
	A(!leaves.length, '...nor does the Games switcher take you away from it', leaves);
	A(!past.length, "a leader's way on is shut without their badge: the tile sends you back, the move is refused, whatever you brought and however often you try", past);
	A(!shut.length, '...and with it, it is open', shut);
	A(!round.length, '...with no way round on that map, by land or by water', round);
	A(!none.length, '...and it is the way: with the badge you come through', none);
}
{   // a visit to a friend is no way past them either
	const { savePos } = await import('../ow_input.js'), { applyFriends, visitWorld, leaveVisit } = await import('../ow_pvp.js'), { hasFlyPoint } = await import('../ow_transitions.js'), places = await import('../ow_places.js'), { healPoint } = places;
	const net = globalThis.fetch; let there;
	globalThis.fetch = async (u, o) => /api\/mp/.test(String(u)) ? new Response(JSON.stringify({ ok: true, presence: there, friends: [] })) : net(u, o);
	const CITY = 'MAP_UNOVA_OPELUCID_CITY', f = { username: 'f' };
	const all = () => JSON.stringify([world.current.name, player.tx, player.ty, safeLoad('magepunk_pos_v1', null), safeLoad('magepunk_flypoints', []), healPoint(), JSON.parse(localStorage.getItem('magepunk_story')), S.visiting, world.lastWarpSource, S.dynamicWarp, places.lastOutdoor]);
	const home = async () => { visitor(0); await enter('UnovaHumilauCity', 9, 16); await go(); if (hasFlyPoint(CITY)) throw new Error('OPELUCID CITY is known already'); return all(); };
	const odd1 = [];
	for (const [map, x, y] of [['UnovaOpelucidCity', 33, 25], ['UnovaOpelucidPokecenter1F', 5, 5]]) {
		there = { map, x, y }; const before = await home(); await visitWorld(f); const told = said.some(s => /f is in UNOVA/.test(s)); await go();
		if (S.visiting) { await leaveVisit(); await go(); }
		if (all() !== before || !told || hasFlyPoint(CITY)) odd1.push([map, told, all().slice(0, 300)]);
	}
	A(!odd1.length, 'a friend is in OPELUCID CITY: without the crown of UNOVA you are not taken there, and nothing of your save changes', odd1);
	// from a friend's world in an older region, on whose heels you would come to UNOVA
	const old = [], EON = 'magepunk_flypoints';
	for (const how of ['follow', 'exit', 'closed']) {
		await enter('PalletTown', 8, 12); await go(); visitor(0); localStorage.setItem(EON, '["MAP_PALLET_TOWN"]');
		await enter('UnovaHumilauPokecenter1F', 5, 5); await go(); if (hasFlyPoint('MAP_CERULEAN_CITY')) old.push([how, 'CERULEAN CITY is known already']);
		world.lastWarpSource = { map: 'MAP_UNOVA_HUMILAU_CITY', warp: 1 }; S.dynamicWarp = { map: 'MAP_UNOVA_HUMILAU_CITY', x: 9, y: 16 }; savePos(); const before = all();
		there = { map: 'CeruleanCity', x: 22, y: 20 }; await visitWorld(f); await go(); places.noteOutdoor();   // (where an ESCAPE ROPE goes)
		await applyFriends({ friends: [{ username: 'f', online: true, map: 'CeruleanCity_PokemonCenter_1F', x: 7, y: 5 }] }); await go(); S.friends = [];
		world.lastWarpSource = { map: 'MAP_CERULEAN_CITY', warp: 0 }; S.dynamicWarp = null;   // (in by a door, there)
		const visit = [world.current.name, S.visiting?.username].join(); places.noteHealPoint(); savePos();
		if (how === 'follow') { said = []; await applyFriends({ friends: [{ username: 'f', online: true, map: 'UnovaOpelucidCity', x: 33, y: 25 }] }); await go(); S.friends = []; if (!said.some(s => /went on to UNOVA/.test(s))) old.push([how, said]); }
		if (how === 'exit') await leaveVisit();
		if (how === 'closed') { S.visiting = null; await reload(); ({ back: world.lastWarpSource, dyn: S.dynamicWarp } = safeLoad('magepunk_pos_v1', null)); }   // (a new page knows only what was saved)
		await go(); if (visit !== 'CeruleanCity_PokemonCenter_1F,f' || all() !== before) old.push([how, visit, all().split(',').filter(x => !before.includes(x)), before.split(',').filter(x => !all().includes(x))]);
	}
	A(!old.length, "after a visit you stand where you were, by EXIT, by a friend who goes on to UNOVA and with the page closed; the place you wake up and the places you fly to are your own, and so are the doors that lead back", old);
	visitor(8); Badges.crown('UNOVA'); there = { map: 'UnovaOpelucidCity', x: 33, y: 25 }; await enter('UnovaHumilauCity', 9, 16); await go();
	await visitWorld(f); await go(); const champ = [world.current.name, S.visiting?.username].join(); await leaveVisit(); await go();
	A(champ === 'UnovaOpelucidCity,f' && world.current.name === 'UnovaHumilauCity' && !S.visiting, "UNOVA's Champion is taken there, and home again", [champ, world.current.name]);
	there = { map: 'NoSuchPlace', x: 1, y: 1 }; const w = console.warn; console.warn = () => {}; await visitWorld(f); await go(); console.warn = w;
	const save1 = safeLoad('magepunk_pos_v1', null); player.setTile(10, 16); savePos(); const save2 = safeLoad('magepunk_pos_v1', null);
	A(!S.visiting && world.current.name === 'UnovaHumilauCity' && save2.x === 10 && save1.x !== 10, 'a friend whose map does not load: you stay, and your steps are still saved', [S.visiting, world.current.name, save1, save2]);
	localStorage.removeItem('magepunk_badges_v1'); Badges._reset();
	globalThis.fetch = net;
}
{   // the move itself asks for its own badge, not for so many
	visitor(5); beat('SKYLA'); await enter('UnovaRoute17', 38, 28); await go();
	let spot = null; for (const t of roam()) { const [a, b] = t.split(',').map(Number), d = Object.keys(WAYS).find(k => world.isSurfable(a + WAYS[k][0], b + WAYS[k][1]) && !world.isSurfable(a, b)); if (d) { spot = [a, b, d]; break; } }
	const surf = async () => { player.surfing = false; player.setTile(spot[0], spot[1]); player.facing = spot[2]; said = []; useFieldMove('surf', S.party[0]); await go(); const on = player.surfing; player.surfing = false; return [on, said.some(s => /until you have the garnish/i.test(norm(s)))].join(); };
	const guard = async () => { const M = world.current.map.id, was = BLOCKERS[M]; BLOCKERS[M] = [{ id: 'test', cond: { hm: 'surf' }, sprite: { kind: 'person', img: 'gym_guy' }, tx: 1, ty: 1, solid: [[1, 1]], msg: '' }]; blockers.loadForMap(); const on = blockers.blocks(1, 1); if (was) BLOCKERS[M] = was; else delete BLOCKERS[M]; blockers.loadForMap(); return !!on; };
	const six = Badges.count('UNOVA'), no = [await surf(), await guard()].join(); beat('CILAN'); const yes = [await surf(), await guard()].join();
	A(spot && six === 6 && no === 'false,true,true' && yes === 'true,false,false', 'six badges of UNOVA, and not the GARNISHBADGE: SURF is refused and names it, and whoever stands there till you can SURF stays; with it the water is yours', [spot, six, no, yes]);
}
{   // a way out over a ledge is a way out
	const MAP = 'UnovaSeasideCave1F'; visitor(8); await enter(MAP, 5, 30); await go();
	const L = world.current.layout, free = (x, y) => world.isPassable(x, y) && !world.isSurfable(x, y); let at = null;
	for (let y = 1; y < L.height - 2 && !at; y++) for (let x = 1; x < L.width - 1 && !at; x++) if (free(x, y) && !free(x, y + 1) && free(x, y + 2) && world.isLedge(x, y, 'down') && !world.warpAt(x, y)) at = [x, y];
	const blocked = player.blocked, warpAt = world.warpAt, door = world.current.map.warp_events[0];
	const boxed = async land => { player.setTile(...at); player.blocked = (x, y) => !(land && x === at[0] && y === at[1] + 2); world.warpAt = (x, y) => x === at[0] && y === at[1] ? door : null; let r; try { r = freeBoxedIn(); } finally { player.blocked = blocked; world.warpAt = warpAt; } await go(); for (let i = 0; i < 100 && S.loading; i++) await sleep(5); return [r, world.current.name === MAP].join(); };
	player.setTile(...at); player.tryMove('down'); const hop = player.moveOutcome; player.moving = false;
	const jump = at && await boxed(true), shut = at && await boxed(false);
	A(hop === 'hop' && jump === 'false,true' && shut === 'true,false', 'opened again on a tile whose only way out is a jump down a ledge, you stay; with that shut as well its door opens', [at, hop, jump, shut]);
}
{   // ROXIE's: the key to the lift
	const YARD = 'UnovaVirbankComplexOutside', LIFT = 'UnovaVirbankComplexElevator', KEY = 'liftkey', cheren = () => seen('VIRBANKCOMPLEXOUTSIDE_CHEREN');
	const word = async () => { player.setTile(5, 31); player.facing = 'up'; said = []; await interact(); await go(); };
	const lift = async () => { await enter(LIFT, 2, 2); await go(); said = []; runScriptLabel('Un_VirbankComplexElevatorScript', null); await until(() => !cutscene.blocking || canvasMenuOpen()); const menu = canvasMenuOpen(); cutscene.stop(); dialog.pages = null; if (menu) pressKey('x'); await go(); return [menu, heard('VirbankComplexElevatorNoKeyText')].join(); };
	visitor(3); await enter(YARD, 15, 5); await go();
	const n0 = Bag.count(KEY), got = [];
	for (let i = 0; i < 2; i++) { await word(); got.push([heard('ComplexCherenBadgeFirstText'), flag(LIFTKEY), Bag.count(KEY) - n0, !!cheren(), cheren()?.tx, cheren()?.ty].join()); }
	A(n0 > 0 && got.every(g => g === 'true,false,0,true,5,30'), "CHEREN keeps the LIFT KEY as long as you have no TOXICBADGE: he says so, as often as you ask, and stays where he stands", got);
	const no = await lift(); A(no === 'false,true', "...and the lift does not go, whatever key you brought", no);
	beat('ROXIE'); await enter(YARD, 15, 5); await go(); await word();
	const then = [heard('ComplexCherenBadgeFirstText'), flag(LIFTKEY), Bag.count(KEY) - n0, !!cheren()].join(), up = await lift();
	await enter(YARD, 15, 5); await go();
	A(then === 'false,true,1,false' && up === 'true,false' && !cheren(), '...with the badge he gives it to you, goes, and the lift takes you down, though you asked him before', [then, up, !!cheren()]);
	// the floors below have no other door
	const FLOOR = /^MAP_UNOVA_VIRBANK_COMPLEX_B\dF$/, doors = [];
	for (const f of FILES) {
		const m = J(`maps/${f}_map.json`); if (FLOOR.test(m.id)) continue;
		if ((m.warp_events || []).some(w => FLOOR.test(w.dest_map)) || (m.connections || []).some(c => FLOOR.test(c.map))) doors.push(f);
		if (Object.entries(scripts[f] || {}).some(([l, ops]) => Array.isArray(ops) && ops.some(o => FLOOR.test(o.map || '')) && !(f === LIFT && /^Un_VirbankComplexElevatorScript\.__floor/.test(l)))) doors.push(f + ' script');
	}
	A(!doors.length, '...and the lift is the only way down', doors);
	// a save that has the key from before
	visitor(3); Story.setFlag(LIFTKEY); await enter(YARD, 15, 5); await go(); const here = !!cheren(), n1 = Bag.count(KEY); await word();
	const old = [here, heard('ComplexCherenBadgeFirstText'), !!cheren(), Bag.count(KEY) - n1, flag(LIFTKEY)].join(), goes = await lift();
	A(old === 'true,false,false,0,true' && goes === 'true,false', '...and a save that has the LIFT KEY without the badge keeps it: CHEREN goes on his way, the lift goes', [old, goes]);
	await enter('UnovaVirbankComplexB1F', 7, 1); await go(); const below = await reload();
	A(below[0] === 'UnovaVirbankComplexB1F' && roam().has('7,0') && await lift() === 'true,false', '...and is not shut in below', below);
}
{   // CHEREN's: the bridge
	const GATE = 'UnovaCasteliaBridgeGate', due = () => String(V('VAR_UNOVA_CALL') || '');
	const cross = async (x, y, dir = 'right') => { await enter(GATE, dir === 'right' ? x - 1 : x + 1, y); await go(); await step(dir); return [player.tx, player.ty].join(); };
	const ask = async () => { said = []; S.mapScripts = { ...S.mapScripts, ...J('scripts/UnovaCalls.json') }; S.mapStrings = { ...S.mapStrings, ...J('strings/UnovaCalls.json') }; runScriptLabel('Un_BiancaPhoneCalleeScript', null); await go(); return [heard('BiancaPhoneAspertiaGymText'), heard('BiancaPhoneNuvemaText')].join(); };
	visitor(4); Story.setFlag(LIFTKEY); await enter('UnovaVirbankComplexB1F', 9, 9); await go(); fights = [];
	runScriptLabel('Un_VirbankComplexBroniusScript', null); await go();
	const beaten = flag('EVENT_UNOVA_BEAT_VIRBANK_COMPLEX_BRONIUS') && fights.length === 1, call = due(), back = [await cross(6, 3), await cross(6, 4), await cross(6, 3)], says = await ask();
	A(beaten && !call && back.join(' ') === '5,3 5,4 5,3', 'BRONIUS beaten: no call, and SKYARROW BRIDGE is shut as before', [beaten, call, back]);
	A(says === 'true,false', '...and BIANCA, when you ring her, says that CHEREN waits for you', [says, said]);
	await enter('UnovaAspertiaGym', player.tx, player.ty); player.hidden = false; await go(); runScriptLabel('Un_AspertiaGymCherenScript', null);
	const told = await until(() => dialog.blocking && heard('ReceivedBasicBadgeText')); cutscene.stop(); dialog.pages = null;   // the page closes on `received the badge`
	A(told && due() === 'BIANCA_VIRBANK', "...and with CHEREN's badge her call about the bridge is due, whenever the page closes", [told, due()]);
	await enter('UnovaRoute20', 20, 10); await go();
	const rung = []; for (let i = 0; i < 60; i++) { if (U.checkUnovaCall() || cutscene.blocking) { rung.push(S.lastScriptLabel); await go(); } else if (!due()) break; await sleep(10); }
	for (let i = 0; i < 5; i++) { if (U.checkUnovaCall()) rung.push('again'); await sleep(10); }
	const v = V(BRIDGE), free = [await cross(6, 3), await cross(6, 4)], now = await ask();
	A(rung.join() === 'Un_Call_BIANCA_VIRBANK' && v === 1 && free.join(' ') === '6,3 6,4', '...it rings once, and both tiles let you by', [rung, v, free]);
	A(now === 'false,true', '...and from then on she sends you to the bridge and NUVEMA TOWN', [now, said]);
	// the call lost
	visitor(5); const lost = [V(BRIDGE), due()], way = [await cross(6, 3), await cross(6, 4)];
	A(!lost[0] && !lost[1] && way.join(' ') === '6,3 6,4', 'the BASICBADGE opens the bridge, whatever became of the call', [lost, way]);
	// a save from before that is past it without the badge
	visitor(4); Story.setVar(BRIDGE, 1); await enter('UnovaSkyarrowBridge', 20, 5); await go(); const on = [world.current.name, player.tx, player.ty].join(), again = (await reload()).join();
	const ways = [await cross(6, 3, 'left'), await cross(6, 4, 'left'), await cross(6, 3), await cross(6, 4)];
	A(on === again && ways.join(' ') === '6,3 6,4 6,3 6,4', 'a save that is over the bridge without the BASICBADGE stays there, and goes both ways', [on, again, ways]);
	visitor(4); const home = [await cross(6, 3, 'left'), await cross(6, 4, 'left')]; await enter(GATE, 7, 13); await go(); const all = roam([]);
	A(home.join(' ') === '5,3 5,4' && all.has('2,7'), '...and if it never heard the call, the officers only send it on to CASTELIA CITY', [home, all.size]);
}
{   // DRAYDEN's own door: IRIS
	const CITY = 'UnovaOpelucidCity', IRIS = 'EVENT_UNOVA_OPELUCID_CITY_IRIS', SCENE = 'VAR_SCENE_UnovaOpelucidCity', at = () => { const o = seen('OPELUCIDCITY_IRIS'); return o ? [o.tx, o.ty].join() : 'gone'; };
	visitor(7); await enter(CITY, 48, 26); await go();
	const first = at(), r = roam();   // (nobody has welcomed you yet; FLY would set you down W of that line)
	A(first === '17,6' && r.has('16,7') && !r.has('17,5') && !V(SCENE), "IRIS stands before DRAYDEN's gym from your first step into OPELUCID CITY", [first, r.size, r.has('17,5')]);
	const line = [40, 26]; player.setTile(41, 26); const met = await step('left'), after = at();
	A(met[1] === 'Un_OpelucidCityIrisScript2' && V(SCENE) === 1 && after === '17,6' && !roam().has('17,5'), '...she still welcomes you, and goes back to it', [met, V(SCENE), after]);
	visitor(7); Story.setFlag(TOWER); Story.setFlag(IRIS); await enter(CITY, 48, 26); await go(); player.setTile(line[0] + 1, line[1]); const past = await step('left');
	A(!past[1] && past[3] === 40 && at() === 'gone' && roam().has('17,5'), 'DRAGONSPIRAL TOWER done before you met her here: no welcome any more, and the gym is open', [past, at()]);
	visitor(7); Story.setFlag(TOWER); Story.clearFlag(IRIS); Story.setVar(SCENE, 1); await enter(CITY, 33, 25); await go();
	A(at() === 'gone' && roam().has('17,5'), '...and a save that she had shut out of the gym for good has it open the next time it comes', at());
}

A(!odd.length, 'nothing went wrong behind the scenes', odd.slice(0, 6));
console.log(`\n${fail ? 'FAIL' : 'PASS'}  ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
