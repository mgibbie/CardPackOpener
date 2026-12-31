// alola_engine_test.mjs — ALOLA opened: what the engine does for it, on its real maps, scripts and pictures.
//   1. the boat: named beside UNOVA and KALOS after SINNOH's League, ashore at HAU'OLI, begun, a captain who takes you home
//   2. the NEXT line, the quest log, its page of stamps, the FLY map and the dex
//   3. LAPRAS and MACHAMP are lent: no water and no boulder before the story hands them over
//   4. where you wake up; its HALL OF FAME crowns ALOLA and nobody else
//   5. every map has a name, a tune, and every person of it a picture (MARSHADOW was taken for a shadow and never came)
// (The story itself: alola_story_test, alola_walk_1..4_test. The legendaries: alola_legends_test.)
//   node overworld/tests/alola_engine_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import path from 'path';
import {
	A, Badges, D, J, OW, S, Postgame, Story, anew, cutscene, dataFile, dialog, enter, finish, flag, go, player, press, said, step, world,
} from './unova_node_boot.mjs';

const Extra = await import('../regions_extra.js'), Fly = await import('../flydata.js'), Screens = await import('../ow_screens.js');
const { hasFlyPoint, placeName } = await import('../ow_transitions.js'), { runScriptLabel } = await import('../ow_story.js');
const { ferryDests, ferryMenu, pressKey } = await import('../ow_menukeys.js'), { healPoint, whiteOut, saidPlace } = await import('../ow_places.js');
const { npcs } = await import('../ow_core.js'), { captainAt } = await import('../sailings.js');
const AL = Extra.EXTRA_REGIONS.find(r => r.region === 'ALOLA'), maps = Object.values(J('map_index.json')).filter(n => /^Alola/.test(n)).map(n => J(`maps/${n}_map.json`));
const crown = (...rs) => { for (const r of rs) Badges.crown(r); }, uncrown = () => { localStorage.removeItem('magepunk_badges_v1'); Badges._reset(); };
const earn = n => AL.badges.forEach((b, i) => Story[i < n ? 'setFlag' : 'clearFlag'](b.flag)), labels = () => ferryDests().map(d => d.label);
const sleep = ms => new Promise(r => setTimeout(r, ms)), until = async done => { for (let i = 0; i < 800 && !done(); i++) { await sleep(4); if (dialog.blocking || cutscene.blocking) await go(); } return !!done(); };
async function sail(re, map) {
	ferryMenu.list = null; ferryMenu.open = true; ferryMenu.idx = 0;
	for (let i = 0; i < 40 && !re.test(ferryDests()[ferryMenu.idx].label); i++) pressKey('ArrowDown');
	pressKey('z'); await until(() => world.current.name === map && !S.loading); await go();
}

// ===== 1 =====
{
	A(AL?.open && Extra.regionOpen('ALOLA'), "ALOLA's row is open, and its data is there", AL?.open);
	anew([]); for (const r of ['UNOVA', 'KALOS', 'ALOLA']) Story.clearFlag(r + '_BEGUN');
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN'); await enter('SSAnne_Exterior', 1, 1); await go();
	A(!labels().some(l => /Alola/.test(l)), "before SINNOH's League the S.S. ANNE does not name it", labels());
	crown('SINNOH'); Story.setFlag('beat_red');
	A(labels().filter(l => /\((Kalos|Unova|Alola)\)/.test(l)).join() === "Humilau City (Unova),Vaniville Town (Kalos),Hau'oli Marina (Alola)", 'after it, it stands beside UNOVA and KALOS', labels());
	const next = Postgame.postgameObjective(); A(/New lands are open/.test(next) && /HAU'OLI MARINA in ALOLA/.test(next), 'and the NEXT line names it', next);
	localStorage.removeItem('magepunk_healpoint_v1'); const team = S.party.map(m => m.speciesId).join(); said.length = 0;
	await sail(/Alola/, AL.arrive.file);
	A(world.current.name === 'AlolaHauoliMarina' && flag('ALOLA_BEGUN') && !flag('KALOS_BEGUN') && S.party.map(m => m.speciesId).join() === team, "ashore at HAU'OLI with your team, and only ALOLA is begun", [world.current.name, said.slice(0, 3)]);
	const hp = healPoint(); await step(26, 13); A(said.some(s => /KUKUI/.test(s)) && flag('FLAG_ALOLA_EV_KUKUI_MET'), 'one step down the gangway and KUKUI is there', said.slice(0, 4));
	A(hp?.map === 'AlolaHauoliMarina' && hasFlyPoint(AL.arrive.map), 'you wake up there until you find a CENTER, and may FLY there', healPoint());
	A(captainAt(AL.arrive.map)?.region === 'ALOLA' && labels().some(l => /Vermilion/.test(l)) && !labels().some(l => /Alola/.test(l)), 'the captain of the S.S. ANNE stands there too: home is on the list, ALOLA is not', labels());
	await sail(/Vermilion/, 'SSAnne_Exterior'); A(world.current.name === 'SSAnne_Exterior', 'and takes you home', world.current.name);
}

// ===== 2 =====
{
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH'); Story.setFlag('ALOLA_BEGUN'); for (const f of AL.first) Story.clearFlag(f.until); earn(0);
	const steps = AL.first.map(f => { const s = Postgame.postgameObjective(); Story.setFlag(f.until); return s; });
	A(steps.every((s, i) => s === AL.first[i].text), 'ashore it says the first errands, one after the other', steps);
	const kahunas = [0, 1, 2, 3, 4].map(n => { earn(n); return Postgame.postgameObjective(); });
	A(AL.badges.every((b, n) => kahunas[n] === `ALOLA awaits: ${4 - n} of its KAHUNAS remain. Next: ${b.leader.toUpperCase()}, ${b.town.toUpperCase()}.`), 'then its four kahunas (it has no gyms), in order', kahunas);
	A(kahunas[4] === 'All 4 ALOLA stamps! The ALOLA POKeMON LEAGUE waits on top of MOUNT LANAKILA.', 'then its League', kahunas[4]);
	earn(2); const row = Postgame.postgameLog().find(r => /^ALOLA/.test(r.label)); crown('ALOLA'); const won = Postgame.postgameLog().find(r => /^ALOLA/.test(r.label));
	A(row?.label === 'ALOLA: 2/4 STAMPS' && won?.label === 'ALOLA: CHAMPION' && won.state === 'done', 'the quest log has a row for it', [row, won]);
	const ids = Badges.list('ALOLA').map(b => b.id), art = ids.filter(id => !fs.existsSync(path.join(OW, `fx/badges/alola_${id}.png`)));
	A(Extra.badgePages().some(r => r.region === 'ALOLA') && ids.length === 4 && Badges.count('ALOLA') === 2 && !art.length, 'a page of four stamps, each with its picture', [ids, art]);
	earn(0); uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH');

	const png = fs.readFileSync(dataFile(AL.image.file)), by = new Map(maps.map(m => [m.id, m])), bad = [];
	A(Fly.FLY.alola && png.readUInt32BE(16) === AL.image.w && png.readUInt32BE(20) === AL.image.h, 'a page of the FLY map with a picture as big as it says', AL.image);
	for (const f of AL.fly) {
		const m = by.get(f.map); if (!m) { bad.push(f.map + ' is no map'); continue; }
		if (/INDOOR|UNDERGROUND/.test(m.map_type) && !/FrontDock/.test(m.name)) bad.push(f.map + ' is indoors');
		await world.load(m.name);   // (the dock of the PARADISE has a roof: you may land in it, and leave by its boats)
		if (!world.isPassable(f.x, f.y) || world.isSurfable(f.x, f.y) || world.warpAt(f.x, f.y) || (m.object_events || []).some(o => o.x === f.x && o.y === f.y && (!o.flag || o.flag === '0'))) bad.push(`${f.map} ${f.x},${f.y} is no ground to land on`);
		if (!(f.px[0] > 0 && f.px[0] < AL.image.w && f.px[1] > 0 && f.px[1] < AL.image.h)) bad.push(f.map + ' lies off the picture');
	}
	A(AL.fly.length === 39 && new Set(AL.fly.map(f => f.px.join())).size === 39 && !bad.length, 'thirty-nine places, each a dot of its own and free ground to land on', [AL.fly.length, bad]);
	A(Fly.regionPage('MAP_ALOLA_ROUTE_4', 'kanto') === 'alola', 'the map opens on it in ALOLA');
	const dex = Screens.DEX_REGIONS.find(r => r[0] === 'ALOLA'), rest = Screens.DEX_REGIONS.find(r => r[0] === 'OTHER'); A(dex?.[1](722) && dex[1](809) && !dex[1](810) && !dex[1](721) && !rest[1](809) && !rest[1](810) && Screens.DEX_REGIONS.find(r => r[0] === 'GALAR')[1](810), 'the dex has a page for ALOLA, 722 to 809');
}

// ===== 3 =====
for (const [move, ev, who] of [['surf', 'LANA_TRIAL', /LAPRAS/], ['strength', 'MACHAMP_LENT', /MACHAMP/]]) {
	Story.clearFlag('FLAG_ALOLA_EV_' + ev); const before = Badges.badgeWanted('ALOLA', move);
	Story.setFlag('FLAG_ALOLA_EV_' + ev); const after = Badges.badgeWanted('ALOLA', move);
	A(before && who.test(JSON.stringify(before)) && !after, `${move.toUpperCase()} waits for the one who is lent to you`, [before, after]);
}

// ===== 4 =====
{
	const beds = maps.filter(q => /Center$/.test(q.name)).flatMap(q => (q.object_events || []).filter(o => /NURSE/.test(o.graphics_id)).map(o => [q.name, o])), dry = beds.filter(([n, o]) => !J(`scripts/${n}.json`)[o.script]?.some(q => q.name === 'SetHealPoint')).map(b => b[0]);
	A(beds.length >= 14 && !dry.length, `all ${beds.length} nurses give you a bed to wake up in`, dry);
	const [cen, nurse] = beds.find(([n]) => n === 'AlolaRoute2_Center'); await enter(cen, +nurse.x, +nurse.y + 2); await go(); S.party[0].curHP = 1; player.facing = 'up';
	await press(+nurse.x, +nurse.y + 1, [], [[0, 1, 'up']]); A(healPoint()?.map === cen && S.party[0].curHP === S.party[0].maxHP, 'the one of ROUTE 2 heals you, and that is where you wake up', [healPoint(), said.slice(-2)]);
	await enter('AlolaRoute3', 5, 5); await go(); whiteOut(); await until(() => world.current.name === cen && !S.loading); A(world.current.name === cen, 'beaten on ROUTE 3 you wake up there', world.current.name);
	A(saidPlace('AlolaIkiTown') === 'IKI TOWN' && saidPlace('AlolaRoute2_Center') === 'the POKeMON CENTER of ROUTE 2', 'places are called by their names, not their files', [saidPlace('AlolaIkiTown'), saidPlace('AlolaRoute2_Center')]);

	const hall = 'AlolaPokemonLeague_HubThroneRoomHallOfFame', ops = Object.values(J(`scripts/${hall}.json`)).flat().filter(o => o?.name === 'UnovaHallOfFame');
	A(ops.length && ops.every(o => o.region === 'ALOLA'), "the League's last scene tells the HALL OF FAME whose it is", ops);
	await world.load(hall); player.setTile(5, 5); S.mapScripts = { Al_Test: [ops[0], { op: 'end' }] }; said.length = 0; S.party[0].curHP = 1; runScriptLabel('Al_Test', null); await go();
	A(Badges.isChampion('ALOLA') && !Badges.isChampion('KALOS') && !Badges.isChampion('UNOVA') && said.some(s => /^ALOLA's HALL OF FAME/.test(s)) && S.party[0].curHP === S.party[0].maxHP, 'it crowns the Champion of ALOLA and of nowhere else, and heals your team', said);
	uncrown(); crown('KANTO', 'JOHTO', 'HOENN', 'SINNOH');
}

// ===== 5 =====
{
	const music = J('music_map.json'), odd = maps.filter(m => !m.title || /^alola/i.test(m.title)).map(m => m.name), mute = maps.filter(m => !music[m.id]).map(m => m.name);
	A(maps.length === 345 && !odd.length && !mute.length, `${maps.length} maps, each with a name for the banner and a tune`, [odd, mute]);
	await enter('AlolaRoute2', 23, 12); await go(); A(/^route 2$/i.test(placeName()), 'ROUTE 2 is no ALOLA ROUTE 2', placeName());
	// everybody a map puts out has a look and stands there
	const seen = new Map(); for (const m of maps) for (const o of m.object_events || []) if (o.graphics_id && !/_WATER$/.test(o.graphics_id) && !seen.has(o.graphics_id)) seen.set(o.graphics_id, o);
	const none = []; for (const [g, o] of seen) if (!/ITEM_BALL|BOULDER|CUT_TREE|SMASH|BREAKABLE_ROCK|BERRY_TREE|TREE/.test(g) && !(await npcs.build({ ...o, flag: '0' }).catch(() => null))) none.push(g);
	A(seen.size > 100 && !none.length, `${seen.size} looks, and somebody is drawn for every one`, none);
}
finish('alola_engine_test');
