// sinnoh_sealed_test.mjs — the ways into SINNOH's four sealed places, and its legendaries met by the rules every other
// region has (Plans/SINNOH_PLAN.md stage 6; the owner's answers of 2026-12-27).
//   1. REGIROCK and REGICE: a carved door that asks for a type at the head of the party. All three Regis wait for the
//      CHAMPION: REGISTEEL's room on IRON ISLAND stood open from the sixth badge.
//   2. ARCEUS: DIALGA, PALKIA and GIRATINA caught -> CELESTIC TOWN's elder gives the AZURE FLUTE -> SPEAR PILLAR.
//   3. ROTOM's room: a ROTOM shown to PROF. ROWAN -> the SECRET KEY (not CINNABAR's) -> the GALACTIC building's blank wall.
//   4. each is met at the level of the party's best, and one that fainted uncaught is back after the next HALL OF FAME.
//      FUNCS=<commit> plays on the overworld's code as it was there (FUNCS=origin/main before this: it must then fail)
//   node overworld/tests/sinnoh_sealed_test.mjs
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { startGame, Walker, ROOT } from './sinnoh_walk_lib.mjs';
import * as Bag from '../bag.js';

const PORT = 9955, OFF = process.env.FUNCS || '', ONLY = process.env.ONLY || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + JSON.stringify(extra).slice(0, 900) : '')); } return !!c; };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data', f), 'utf8')), S = n => 'MAP_SINNOH_' + n;
A(Bag.ITEMS.secretkey?.name === 'SECRET KEY' && Bag.ITEMS.rotomkey?.name === 'SECRET KEY' && Bag.ITEMS.azureflute?.name === 'AZURE FLUTE', 'the bag knows the AZURE FLUTE, and ROWAN\'s key apart from CINNABAR\'s');

const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 }), SP = J('species_battle.json').species || J('species_battle.json');
const mon = (speciesId, level, moves = ['surf']) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: SP[speciesId].types, ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 900, atk: 600, def: 600, spa: 600, spd: 600, spe: 600 }, maxHP: 900, curHP: 900, exp: 0, moves: moves.map(mv), sprite: SP[speciesId].sprite, num: SP[speciesId].num });
const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const FLAGS = { FLAG_SN_HIDE_CEL_CYRUS: true, FLAG_SN_HIDE_CEL_PAINT_CYN: true, intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true };
const play = async (name, at, { party, bag = {}, vars = {}, flags = {} }, run) => {
	if (ONLY && !name.includes(ONLY)) return;
	console.log('--- ' + name);
	const g = await startGame({ port: PORT, party, at, region: 'johkanto', story: { flags: { ...FLAGS, ...flags }, vars: { VAR_SINNOH_STORY: 40, ...vars } }, badges: ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO'], bag, serve: OFF ? u => (/^\/overworld\/[\w-]+\.(js|json)$/.test(u) ? old(u.slice(1)) ?? 'export default 0' : null) : null });
	try {
		const w = new Walker(g, { log: process.env.LOG ? console.log : () => { }, moves: {} }); await w.settle();
		w.crown = async () => { await g.page.evaluate(async () => (await import('/overworld/badges.js')).crown('SINNOH')); w.snaps.clear(); w.shut.clear(); };
		w.caught = (...ids) => g.page.evaluate(ids => ids.forEach(i => window.__ow.Dex.markCaught(i)), ids);
		w.has = id => g.page.evaluate(async id => (await import('/overworld/bag.js')).count(id), id);
		w.tries = async (map, x, y, settle = {}) => { w.says.length = 0; const r = await w.talk(map, 'no one at all', { at: [x, y], settle, limit: m => m === map }); return r.ok ? w.says.join(' ') : r.why; };
		w.enter = async (map, from) => { w.snaps.clear(); w.shut.clear(); const r = await w.to({ map }, { limit: m => [map, from].includes(m) }); return r.ok; };
		await g.page.evaluate(async () => { const b = await import('/overworld/badges.js'); for (const x of b.BADGES.SINNOH) b.earn('SINNOH', x.id ?? x); });
		await w.state(); await run(w, g.page); A(!g.page.errors.length, 'nothing threw', g.page.errors.slice(0, 4));
	} catch (e) { A(false, 'played to the end', e.stack); } finally { await g.close(); }
};
/** Meet the one in this room; it faints. Then it is gone, until the next HALL OF FAME. */
async function meets(w, page, map, who, species, out) {
	const n = w.battles.length, r = await w.talk(map, who), b = w.battles[n];
	A(r.ok && b?.foes[0]?.[0] === species && b.foes[0][1] === b.lead, `${species.toUpperCase()}, at the level of the party's best`, [r.why, b, w.says.slice(-3)]);
	const again = async () => { await w.to({ map: out }, { limit: m => [map, out].includes(m) }); await w.enter(map, out); return w.feet('find', who); };
	A(!(await again()), 'fainted: not there on coming back');
	const back = await page.evaluate(() => window.__ow.returnFaintedLegendaries());
	A(back.includes(species) && await again(), 'and there again after the next HALL OF FAME', back);
	await w.caught(species); await w.talk(map, who); await page.evaluate(() => window.__ow.returnFaintedLegendaries());
	A(!(await again()), 'one that was caught does not come back');
}

// ===== 1. the Regis =====
const DOORS = [
	{ regi: 'regirock', here: S('ROUTE228'), at: { map: 'SinnohRoute228', x: 13, y: 9 }, door: [13, 7], room: S('ROCK_PEAK_RUINS'), right: 'golem' },
	{ regi: 'regice', here: S('MT_CORONET_1F_NORTH_ROOM2'), at: { map: 'SinnohMtCoronet_1F_North_Room2', x: 9, y: 4 }, door: [9, 1], room: S('ICEBERG_RUINS'), right: 'glaceon' },
	{ regi: 'registeel', here: S('IRON_ISLAND_B3F'), at: { map: 'SinnohIronIsland_B3F', x: 15, y: 5 }, door: [15, 2], room: S('IRON_RUINS'), right: null },
];
for (const d of DOORS) await play(d.regi, d.at, { party: [mon('snorlax', 255), mon(d.right || 'golem', 240)] }, async (w, page) => {
	const swap = () => page.evaluate(() => { window.__ow.party.reverse(); });
	if (d.right) await swap();
	A(/door of/i.test(await w.tries(d.here, ...d.door)) && !(await w.enter(d.room, d.here)), 'before the LEAGUE: a door with a line on it, and it is shut, whoever leads', [w.at.map, w.says.slice(-3)]);
	await w.crown();
	if (d.right) {
		await swap(); await w.tries(d.here, ...d.door);
		A(/does not move/.test(w.says.join()) && !(await w.enter(d.room, d.here)), 'a CHAMPION with SNORLAX at the head of the party: it does not move', w.says.slice(-3));
		await swap(); await w.tries(d.here, ...d.door);
		A(/slides back/.test(w.says.join()), `and it moves aside for ${d.right.toUpperCase()}`, w.says.slice(-3));
	} else await w.again();
	A(await w.enter(d.room, d.here), 'the way in is open', [w.at.map, w.at.x, w.at.y]);
	const o = await w.to({ map: d.here }, { limit: m => [d.room, d.here].includes(m) }); A(o.ok && Math.abs(w.at.x - d.door[0]) <= 1 && w.at.y - d.door[1] <= 1, 'and out again in front of that door', [o.why, w.at]);
	await w.again(); A(await w.enter(d.room, d.here), 'it stays open after closing the game');
	await meets(w, page, d.room, '_SN' + d.regi.toUpperCase(), d.regi, d.here);
});

// ===== 2. the HALL OF ORIGIN =====
await play('flute', { map: 'SinnohCelesticTown_Ruins', x: 10, y: 18 }, { party: [mon('snorlax', 255)], flags: { FLAG_SN_RECEIVED_HM_SURF: true } }, async (w, page) => {
	const elder = async () => { w.says.length = 0; await w.talk(S('CELESTIC_TOWN_RUINS'), 'SNElder'); return w.says.join(' '); };
	await w.caught('dialga', 'palkia', 'giratina');
	A(!/FLUTE/.test(await elder()) && !(await w.has('azureflute')), 'not a CHAMPION: the elder says what the elder always said', w.says);
	await w.crown();
	A(/AZURE FLUTE/.test(await elder()) && await w.has('azureflute') === 1, 'a CHAMPION who has caught the three is given the AZURE FLUTE', w.says);
	A(/SPEAR PILLAR/.test(await elder()) && await w.has('azureflute') === 1, 'once; and told again where to play it', w.says);
});
await play('two of three', { map: 'SinnohCelesticTown_Ruins', x: 10, y: 18 }, { party: [mon('snorlax', 255)], flags: { FLAG_SN_RECEIVED_HM_SURF: true } }, async w => {
	await w.caught('dialga', 'palkia'); await w.crown(); w.says.length = 0; await w.talk(S('CELESTIC_TOWN_RUINS'), 'SNElder');
	A(/all three/.test(w.says.join(' ')) && !(await w.has('azureflute')), 'two of the three: the elder says what is missing, and keeps the flute', w.says);
});
await play('arceus', { map: 'SinnohSpearPillar', x: 14, y: 8 }, { party: [mon('snorlax', 255)] }, async (w, page) => {
	const here = S('SPEAR_PILLAR'), hall = S('HALL_OF_ORIGIN'); await w.crown();
	A(/nothing but sky/.test(await w.tries(here, 14, 4)) && !(await w.enter(hall, here)), 'the top of SPEAR PILLAR without the flute: nothing but sky', w.says);
	await page.evaluate(async () => (await import('/overworld/bag.js')).addItem('azureflute', 1));
	await w.tries(here, 14, 4, { pick: [['FLUTE', 'x']] });
	A(/Play the AZURE FLUTE/.test(w.says.join(' ')) && !(await w.enter(hall, here)), 'with it: asked whether to play. No: nothing comes', w.says);
	await w.tries(here, 14, 4);
	A(/stair of light has come down/i.test(w.says.join(' ')), 'played: a stair of light comes down', w.says);
	A(await w.enter(hall, here), 'and it leads to the HALL OF ORIGIN', w.at);
	const o = await w.to({ map: here }, { limit: m => [here, hall].includes(m) }); A(o.ok && w.at.y < 8, 'the way out is the top of the stair again', w.at);
	await w.enter(hall, here); await meets(w, page, hall, 'ARCEUS', 'arceus', here);
});

// ===== 3. ROTOM's room =====
await play('rowan', { map: 'SinnohLittlerootTown_ProfessorBirchsLab', x: 6, y: 6 }, { party: [mon('snorlax', 255), mon('rotom', 60)] }, async w => {
	const rowan = async () => { w.says.length = 0; await w.talk(S('LITTLEROOT_TOWN_PROFESSOR_BIRCHS_LAB'), 'EventScript_Rowan'); return w.says.join(' '); };
	A(!/ROTOM/.test(await rowan()) && !(await w.has('rotomkey')), 'not a CHAMPION: PROF. ROWAN says nothing of ROTOM', w.says);
	await w.crown(); A(/SECRET KEY|this key/.test(await rowan()) && await w.has('rotomkey') === 1, 'a CHAMPION with a ROTOM: the SECRET KEY', w.says);
	A(!/blank wall/.test(await rowan()) && await w.has('rotomkey') === 1, 'once; then he asks after the POKeDEX as before', w.says);
});
await play('wall', { map: 'SinnohEternaCity_GalacticBuilding_1F', x: 7, y: 5 }, { party: [mon('rotom', 255)], bag: { secretkey: 1 } }, async (w, page) => {
	const here = S('ETERNA_CITY_GALACTIC_BUILDING_1F'), room = S('ETERNA_CITY_GALACTIC_BUILDING_ROTOMS_ROOM'); await w.crown();
	A(/blank wall/i.test(await w.tries(here, 7, 1)) && !(await w.enter(room, here)), 'CINNABAR\'s SECRET KEY does not open the wall', w.says);
	await page.evaluate(async () => (await import('/overworld/bag.js')).addItem('rotomkey', 1));
	A(/slid open/.test(await w.tries(here, 7, 1)) && await w.enter(room, here), 'PROF. ROWAN\'s does, and the room is behind it', [w.says, w.at]);
	const o = await w.to({ map: here }, { limit: m => [here, room].includes(m) }); A(o.ok && w.at.y <= 3 && Math.abs(w.at.x - 7) <= 1, 'and out again at the wall', w.at);
});

// ===== 4. PROF. OAK waits for all 210 seen, and one of them is only in a book =====
await play('book', { map: 'SinnohPokemonMansion_Office', x: 9, y: 8 }, { party: [mon('snorlax', 255)] }, async (w, page) => {
	const here = S('POKEMON_MANSION_OFFICE'), dex = () => page.evaluate(async () => { const { SINNOH_DEX, sinnohDexCounts } = await import('/overworld/sinnoh_dex.js'), sp = window.__ow.battle.data.species;
		return { n: sinnohDexCounts(sp).seen, left: [...SINNOH_DEX].filter(n => !Object.keys(sp).some(i => sp[i].num === n && window.__ow.Dex.isSeen(i))) }; });
	await page.evaluate(async () => { const { SINNOH_DEX } = await import('/overworld/sinnoh_dex.js'), sp = window.__ow.battle.data.species; for (const i in sp) if (SINNOH_DEX.has(sp[i].num) && !['manaphy', 'mesprit'].includes(i)) window.__ow.Dex.markSeen(i); });
	await w.tries(here, 9, 6, { pick: [['read it', 'x']] }); A((await dex()).left.includes(490), 'the book, left shut: MANAPHY is not seen', await dex());
	await w.tries(here, 9, 6); A(/MANAPHY/.test(w.says.join(' ')) && !(await dex()).left.includes(490), "Mr. BACKLOT's book, read: MANAPHY is seen", [w.says, await dex()]);
	await page.evaluate(async () => (await import('/overworld/ow_sinnoh.js')).runSinnohSpecial('SinnohAddRoamer__MESPRIT__50', () => { }));
	A((await dex()).n === 210, 'MESPRIT, who fled before your eyes, is seen: all 210', await dex());
	await page.evaluate(async () => (await import('/overworld/ow_sinnoh.js')).runSinnohSpecial('SinnohAddRoamer__ZAPDOS__60', () => { }));
	A(!(await page.evaluate(() => window.__ow.Dex.isSeen('zapdos'))), 'a bird PROF. OAK only told of is not');
});
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
