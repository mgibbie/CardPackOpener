// unova_walk_test.mjs — UNOVA played in order with real key presses, from the S.S. ANNE in VERMILION to the Hall of Fame and
// home again (Plans/regions/UNOVA.md; the walker itself is sinnoh_walk_lib.mjs, the order of the story is what it checks).
//   LEG=<name>       only that leg, from the save the leg before it left in SAVES
//   FROM=<name>      from that leg on
//   PART=1|2|all     half the road, or all of it in one (the gate plays the halves side by side: this file is the first, to
//                    STRENGTH and the PWT; unova_walk_2_test.mjs the second, from the save committed for it)
//   HALF=1           write that save again at the end of the first half (fixtures/unova_walk_half.json)
//   SAVES=<dir>      keep the save at the end of every leg there (and read them for LEG / FROM)
//   LOG=1            say everything that is said and fought
//   OWDATA_OVER=<dir> data files that wait to be copied over overworld/data lie over the ones there
//   SHOTS=<dir>      pictures of the great moments
// Covers ow_unova.js, sailings.js, flydata.js, unova_lines.json and what tools/import_unova.py and unova_own.py make.
import fs from 'fs';
import path from 'path';
import { startGame, Walker, ROOT } from './sinnoh_walk_lib.mjs';
import { loadMap } from '../../tools/audit_tile_reach.mjs';

const PART = process.env.PART || (process.env.LEG || process.env.FROM ? 'all' : '1'), PORT = PART === '2' ? 9958 : 9957, SAVES = process.env.SAVES || null, LOG = !!process.env.LOG, OVER = process.env.OWDATA_OVER ? path.resolve(process.env.OWDATA_OVER) : null;
let pass = 0, fail = 0, walking = false;   // (a step that fails ends the walk: nothing after it could be right)
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 1200) : '')); if (walking) throw new Error('STOP'); } return !!c; };
const U = n => 'MAP_UNOVA_' + n;
const E = n => 'EVENT_UNOVA_' + n;
const data = (...rel) => { const own = OVER && path.join(OVER, ...rel); return JSON.parse(fs.readFileSync(own && fs.existsSync(own) ? own : path.join(ROOT, 'overworld/data', ...rel), 'utf8')); };

// A Champion of the regions before it, at the level they come at, whose party can learn every field move
const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 });
const SPECIES = data('species_battle.json'), OWN = id => { const s = (SPECIES.species || SPECIES)[id]; return { sprite: s.sprite, num: s.num }; };
const mon = (speciesId, level, moves) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 900, atk: 600, def: 600, spa: 600, spd: 600, spe: 600 }, maxHP: 900, curHP: 900, exp: 0, moves: moves.map(mv), ...OWN(speciesId) });
const PARTY = [mon('lapras', 255, ['surf', 'waterfall', 'whirlpool', 'strength']), mon('rhyperior', 250, ['flash', 'rocksmash', 'fly', 'cut'])];
// the badge each field move asks for here (badges.js HM_BADGE)
const MOVES = { cut: 'spooky', surf: 'garnish', boulder: 'basic', waterfall: 'jet' };

const LEGS = [];
const leg = (name, run) => LEGS.push({ name, run });

// ---------- the road ----------
leg('arrive', async (w, at) => {
	await w.again();   // (a first load completes the made-up save: it marks JOHTO's HALL OF FAME as been to)
	A(at.map === 'MAP_SSANNE_EXTERIOR' && !at.flags.has('UNOVA_BEGUN') && !at.badges, 'on the pier of VERMILION, UNOVA never seen', at.map);
	await w.sail([30, 16], 'Humilau', 'the sailor of the S.S. ANNE takes you to UNOVA');
	const s = await w.state();
	A(s.map === U('HUMILAU_CITY') && s.x === 9 && s.y === 33 && s.flags.has('UNOVA_BEGUN'), 'ashore on the south shore of HUMILAU CITY', [s.map, s.x, s.y]);
	await w.shot('arrival');
	await w.pose('captain', () => window.__ow.dialog.blocking);
	const l = await w.speak(U('HUMILAU_CITY'), 'no one at all', 'the captain on the shore', { at: [9, 34], settle: { pick: [['.', 'x']] } });
	A(l.said.length > 0 && (await w.state()).map === U('HUMILAU_CITY'), 'has words of their own, and lets you stay', l.said);
});
leg('starter', async w => {
	const H = U('HUMILAU_CITY'), M = U('MARLONS_HOUSE');
	await w.cannot('leave HUMILAU by the west before you have a POKeMON of MARLON\'s', { map: U('ROUTE_22') });
	await w.cannot('take the tube to UNDELLA TOWN', { map: U('UNDELLA_TOWN') }, { limit: m => m !== U('ROUTE_22') });
	await w.cannot('enter HUMILAU GYM', { map: U('HUMILAU_GYM') });
	await w.goes({ map: M }, 'MARLON\'s house, and MARLON\'s wife');
	await w.pose('starter', () => window.__ow.dialog.blocking && /SNIVY/i.test((window.__ow.dialog.pages || []).flat().join(' ')));
	await w.cannot('walk out without one', { map: H });
	await w.gets([E('GOT_SNIVY'), E('GOT_A_POKEMON_FROM_ELM')], () => w.talk(M, 'SnivyPokeBallScript'), 'SNIVY out of its ball');
	await w.goes({ map: H }, 'and out of the door');
});
leg('wave', async w => {
	const cave = U('GIANT_CHASM_1F'), R13 = U('ROUTE_13'), R12 = U('ROUTE_12');
	await w.gets('VAR_SCENE_UnovaGiantChasm1F=1', { map: cave, x: 13, y: 17 }, 'INFER in the GIANT CHASM');
	await w.goes({ map: R13 }, 'through it, to ROUTE 13');
	await w.cannot('go on south past the four on ROUTE 13 without a POKeDEX', { map: U('UNDELLA_TOWN') }, { limit: m => m !== R12 });
	await w.gets(['ENGINE_UNOVA_POKEDEX', 'VAR_SCENE_UnovaRoute12=1'], { map: U('ROUTE_12_VILLAGE_BRIDGE_GATE') }, 'INFER\'s first battle on ROUTE 12, and a POKeDEX');
	A(w.battles.at(-1)?.map === R12 && w.battles.at(-1).trainer, 'it was a battle', w.battles.at(-1));
	await w.cannot('cross VILLAGE BRIDGE yet', { map: U('VILLAGE_BRIDGE') });
	await w.gets(E('MET_MARLON_IN_UNDELLA'), { map: U('UNDELLA_TOWN') }, 'the four of ROUTE 13 are gone; MARLON in UNDELLA TOWN', { max: 500 });
	A(w.at.flags.has(E('GOT_BIANCAS_NUMBER')), 'and PROF. BIANCA has rung on the way');
	await w.cannot('enter REVERSAL MOUNTAIN without MARLON\'s badge', { map: U('REVERSAL_MOUNTAIN_1F') }, { limit: m => m !== R13 });
	await w.goes({ map: U('HUMILAU_CITY') }, 'the tube to HUMILAU CITY is open', { limit: m => m !== U('ROUTE_13') });
	await w.badge(U('HUMILAU_GYM'), 'HumilauGymMarlonScript', 'wave', 'MARLON');
	await w.shot('gym');
});
leg('spooky', async w => {
	await w.gets('VAR_SCENE_UnovaUndellaTown=2', { map: U('REVERSAL_MOUNTAIN_1F') }, 'the way to REVERSAL MOUNTAIN');
	await w.cannot('go through it past the grunt', { map: U('LENTIMAS_OUTSKIRTS') });
	await w.gets(E('REVERSAL_MOUNTAIN_GRUNT'), () => w.talk(U('REVERSAL_MOUNTAIN_1F'), 'ReversalGruntScript'), 'the grunt in REVERSAL MOUNTAIN');
	await w.goes({ map: U('LENTIMAS_TOWN') }, 'over it to LENTIMAS TOWN');
	await w.cannot('cut the tree in LOSTLORN FOREST yet', { map: U('ROUTE_16') });
	await w.badge(U('LENTIMAS_GYM'), 'LentimasGymShauntalScript', 'spooky', 'SHAUNTAL');
});
leg('cut', async w => {
	const R = U('STRANGE_HOUSE_ROOMS');
	await w.goes({ map: U('STRANGE_HOUSE_1F') }, 'the STRANGE HOUSE');
	await w.cannot('come at HM CUT before the story of the house is known', { map: R, x: 20, y: 3, next: true }, { settle: { pick: [['.', 'x']] } });
	// something in each room moves the furniture, and with it the doors that can be come at
	for (const [room, x, y, scene] of [[3, 4, 15, 2], [1, 1, 5, 3], [2, 41, 5, 5]]) await w.gets('VAR_SCENE_UnovaStrangeHouse1F=' + scene, () => w.look(R, x, y), `something moves: room ${room} of the STRANGE HOUSE`);
	await w.gets(E('GOT_HM01_CUT'), () => w.talk(R, 'StrangeHouseHMCut'), 'HM CUT from the STRANGE HOUSE');
});
leg('insect', async w => {
	const F = U('LOSTLORN_FOREST');
	await w.goes({ map: F, x: 5, y: 27 }, 'the tree in LOSTLORN FOREST falls, and the grunts behind it');
	await w.gets('VAR_SCENE_UnovaLostlornForest=2', { map: F, x: 10, y: 36 }, 'INFER again');
	await w.goes({ map: U('ROUTE_16') }, 'out of the forest');
	await w.goes({ map: U('NIMBASA_CITY') }, 'ROUTE 16, and NIMBASA CITY');
	await w.cannot('enter NIMBASA PARK yet', { map: U('NIMBASA_PARK_COASTER_ROOM') });
	await w.goes({ map: U('CASTELIA_CITY_NORTH') }, 'ROUTE 4, and CASTELIA CITY');
	await w.badge(U('CASTELIA_GYM'), 'CasteliaGymBurghScript', 'insect', 'BURGH', async () => {
		const G = U('CASTELIA_GYM');
		await w.gets(E('CASTELIA_GYM_OPEN_1'), { map: G, x: 2, y: 27 }, 'the first cocoon opens');
		await w.gets(E('CASTELIA_GYM_OPEN_2'), { map: G, x: 10, y: 15 }, 'the second cocoon opens');
		await w.goes({ map: G, x: 10, y: 14 }, 'down through its door', { until: s => s.y > 36 });   // (its way on is laid as the map is come into)
	});
	await w.gets('VAR_SCENE_UnovaNimbasaParkOutside=1', { map: U('CASTELIA_CITY_STREETS'), x: 4, y: 20 }, 'CHEREN, outside the gym');
	await w.cannot('cross SKYARROW BRIDGE yet', { map: U('SKYARROW_BRIDGE') });
});
leg('park', async w => {
	const P = U('NIMBASA_PARK_OUTSIDE'), C = U('NIMBASA_PARK_COASTER_ROOM'), B = U('NIMBASA_PARK_BASEMENT');
	await w.gets('VAR_SCENE_UnovaNimbasaParkOutside=3', { map: P }, 'CHEREN clears the way into NIMBASA PARK');
	await w.goes({ map: U('NIMBASA_PARK_RUNWAY') }, 'the runway');
	await w.cannot('go down under the runway yet', { map: B });
	await w.goes({ map: C }, 'the coaster\'s hall');
	await w.gets('VAR_SCENE_UnovaNimbasaParkCoasterRoom=1', () => w.look(C, 23, 21), 'the switch that moves the coaster');
	await w.gets(E('CRASHED_COASTER'), () => w.look(C, 37, 3), 'the switch that has it crash');
	await w.cannot('come at the last switch while the coaster stands in the way', { map: C, x: 27, y: 13, next: true });
	await w.gets('VAR_SCENE_UnovaNimbasaParkCoasterRoom=0', () => w.look(C, 23, 21), 'the coaster moved back');
	await w.gets(E('OPENED_NIMBASA_RUNWAY'), () => w.look(C, 27, 13), 'the switch that opens the runway\'s stairs');
	await w.gets('VAR_SCENE_UnovaNimbasaParkBasement=1', { map: B, x: 6, y: [2, 3] }, 'INFER a third time');
	await w.gets(['VAR_SCENE_UnovaNimbasaParkBasement=2', '@pass'], { map: B, x: [4, 5], y: 16 }, 'NEO TEAM PLASMA under the park, and the PASS of the subway');
});
leg('toxic', async w => {
	const S = U('NIMBASA_SUBWAY'), O = U('VIRBANK_COMPLEX_OUTSIDE'), L = U('VIRBANK_COMPLEX_ELEVATOR');
	await w.goes({ map: S }, 'the subway of NIMBASA CITY');
	await w.speak(S, 'NimbasaSubwayOfficerScript', 'the PASS shown at the gate');
	await w.goes({ map: U('ASPERTIA_SUBWAY'), x: 11, y: 6 }, 'the train to ASPERTIA CITY, and out at the gate there', { until: s => s.map === U('ASPERTIA_SUBWAY') && s.y > 9 });
	await w.goes({ map: U('ASPERTIA_CITY') }, 'up to the street');
	await w.cannot('enter ASPERTIA GYM yet: CHEREN is away', { map: U('ASPERTIA_GYM') });
	await w.gets('VAR_SCENE_UnovaFloccesyTown=1', { map: U('ROUTE_20') }, 'PROF. JUNIPER in FLOCCESY TOWN');
	await w.goes({ map: U('VIRBANK_CITY') }, 'VIRBANK CITY');
	// (the works of VIRBANK CITY are for whoever has beaten ROXIE)
	await w.goes({ map: O }, 'the works of VIRBANK CITY, before the gym');
	await w.goes({ map: O, x: 6, y: 38 }, 'up the stairs');
	const { said } = await w.speak(O, 'VirbankComplexOutsideCherenScript', 'CHEREN, by the wall');
	A(said.join(' ').includes('TOXICBADGE') && !(await w.has('liftkey')), 'he wants to see the TOXICBADGE first, and keeps the LIFT KEY', said);
	await w.goes({ map: L }, 'the lift'); await w.look(L, 3, 0, { settle: { pick: [['.', 1]] } });
	await w.cannot('go below without ROXIE', { map: U('VIRBANK_COMPLEX_B1F') });
	await w.badge(U('VIRBANK_GYM'), 'VirbankGymRoxieScript', 'toxic', 'ROXIE');
});
leg('ticket', async w => {
	const O = U('VIRBANK_COMPLEX_OUTSIDE'), B1 = U('VIRBANK_COMPLEX_B1F'), B2 = U('VIRBANK_COMPLEX_B2F'), L = U('VIRBANK_COMPLEX_ELEVATOR');
	await w.goes({ map: O }, 'the works of VIRBANK CITY');
	await w.goes({ map: L }, 'its lift'); await w.look(L, 3, 0, { settle: { pick: [['.', 2]] } });
	await w.cannot('take it down without its key', { map: B2 });
	await w.goes({ map: O, x: 6, y: 38 }, 'up the stairs: what was a wall is a bridge');
	await w.gets('@liftkey', () => w.talk(O, 'VirbankComplexOutsideCherenScript'), 'CHEREN has the LIFT KEY');
	await w.goes({ map: L }, 'the lift'); await w.look(L, 3, 0, { settle: { pick: [['.', 2]] } });
	await w.goes({ map: B2 }, 'goes down');
	await w.cannot('enter the room in the middle', { map: B1, x: 9, y: 8 });
	for (const [i, x, y] of [[3, 16, 11], [4, 16, 17], [1, 4, 11], [2, 4, 17]])   // (each moves the stairs, so there is an order)
		await w.gets(E('VIRBANK_COMPLEX_B2F_SWITCH' + i), { map: B2, x, y }, `switch ${i} of the works`);
	await w.gets([E('BEAT_VIRBANK_COMPLEX_BRONIUS'), E('ASPERTIA_CITY_BLOCKER'), E('GIVEN_VIRBANK_COMPLEX_B1_F_HM_FLY')], { map: B1, x: 9, y: [8, 9] }, 'BRONIUS of NEO TEAM PLASMA, and HM FLY');
	await w.goes({ map: L }, 'the lift again'); await w.look(L, 3, 0, { settle: { pick: [['.', 0]] } });
	await w.gets('@ssticket', { map: O, x: 22, y: 12 }, 'the S.S. TICKET lies in the yard');
});
leg('basic', async w => {
	// (the S.S. TICKET takes you to CASTELIA CITY, but the bridge there is for whoever has beaten CHEREN)
	await w.goes({ map: U('VIRBANK_PORT') }, 'the port of VIRBANK CITY, before the gym');
	await w.speak(U('VIRBANK_PORT'), 'VirbankPortFerryManScript', 'the ferry to CASTELIA CITY');
	await w.goes({ map: U('CASTELIA_BRIDGE_GATE') }, 'the gate before SKYARROW BRIDGE');
	await w.cannot('cross SKYARROW BRIDGE before CHEREN is beaten', { map: U('SKYARROW_BRIDGE') });
	await w.goes({ map: U('CASTELIA_PORT') }, 'back to the port');
	await w.speak(U('CASTELIA_PORT'), 'CasteliaPortFerryManScript', 'the ferry back');
	await w.goes({ map: U('ASPERTIA_CITY') }, 'back to ASPERTIA CITY');
	await w.badge(U('ASPERTIA_GYM'), 'AspertiaGymCherenScript', 'basic', 'CHEREN');
});
leg('bridge', async w => {
	const P = U('VIRBANK_PORT'), F = U('PINWHEEL_FOREST');
	await w.goes({ map: P }, 'the port of VIRBANK CITY');
	await w.speak(P, 'VirbankPortFerryManScript', 'the ferry, by the S.S. TICKET');
	A(w.at.map === U('CASTELIA_PORT'), 'takes you to CASTELIA CITY', w.where());
	await w.goes({ map: U('SKYARROW_BRIDGE') }, 'SKYARROW BRIDGE is open');
	await w.gets(E('BEAT_INFER_4'), { map: F, x: 8, y: [26, 27] }, 'INFER a fourth time, in PINWHEEL FOREST');
});
leg('garnish', async w => {
	const F = U('PINWHEEL_FOREST'), G = U('STRIATON_GYM');
	await w.cannot('pass the officers of PINWHEEL FOREST', { map: U('PINWHEEL_BRIDGE_GATE') }, { limit: m => m === F });
	await w.gets('VAR_SCENE_UnovaNacreneCity=1', { map: U('NACRENE_CITY') }, 'LENORA in NACRENE CITY: the museum robbed');
	await w.goes({ map: U('STRIATON_CITY') }, 'ROUTE 3, and STRIATON CITY');
	await w.badge(G, 'StriatonGymCilanScript', 'garnish', 'CILAN', async () => {
		await w.cannot('come at CILAN yet', { map: G, x: 6, y: 2 });
		await w.gets(E('STRIATON_GYM_SWITCH_1'), () => w.talk(G, 'StriatonGymBartender2Script'), 'the first switch: ask at the bar');
		await w.gets(E('STRIATON_GYM_SWITCH_2'), () => w.look(G, 13, 17), 'the second switch, in the can');
		await w.cannot('come at CILAN with two of three', { map: G, x: 6, y: 2 });
		await w.gets(E('STRIATON_GYM_SWITCH_3'), () => w.look(G, 3, 6), 'the third switch, under a table: the door opens');
	});
});
leg('surf', async w => {
	const T = U('ACCUMULA_TOWN');
	await w.goes({ map: T }, 'ACCUMULA TOWN');
	await w.cannot('go down ROUTE 1 past the crowd', { map: U('ROUTE_1') });
	await w.gets(['@datadisk', E('ACCUMULA_TOWN_BLOCKERS')], () => w.talk(T, 'AccumulaTownRyokuScript'), 'RYOKU has the DATA DISK, and the crowd leaves');
	await w.goes({ map: U('NUVEMA_TOWN') }, 'ROUTE 1, and NUVEMA TOWN');
	await w.gets([E('GIVEN_NUVEMA_LAB_HM_SURF'), 'VAR_SCENE_UnovaNuvemaLab=1'], { map: U('NUVEMA_LAB'), x: [2, 3], y: 9 }, 'the professors, and HM SURF');
	await w.goes({ map: U('NACRENE_MUSEUM') }, 'back to the museum of NACRENE CITY');
	await w.gets(E('RETURNED_DATA_DISK'), () => w.talk(U('NACRENE_MUSEUM'), 'NacreneMuseumLenoraScript'), 'the DATA DISK is LENORA\'s again');
	A(!(await w.has('datadisk')), 'and out of the bag');
	await w.goes({ map: U('PINWHEEL_BRIDGE_GATE') }, 'the officers of PINWHEEL FOREST are gone');
});
leg('p2lab', async w => {
	const I = U('P2_LAB_ENTRANCE'), L = U('P2_LAB');
	await w.gets('VAR_SCENE_UnovaP2LabEntrance=2', { map: I, x: 8, y: 3 }, 'over the water of ROUTE 17 to the P2 LAB: PROF. JUNIPER');
	await w.goes({ map: L }, 'in');
	await w.cannot('come at GORM: the doors', { map: L, x: 6, y: [2, 3] });
	for (const [i, [x, y]] of [[2, 40], [22, 26], [14, 16], [22, 10], [16, 8]].entries()) { const r = await w.look(L, x, y, { settle: { pick: [['.', 0]] } }); A(r.ok, `the doors move: machine ${i + 1} of 5`, { ...r, at: w.where() }); }
	await w.gets('VAR_SCENE_UnovaP2Lab=1', { map: L, x: 6, y: [2, 3] }, 'GORM of NEO TEAM PLASMA');
});
leg('strength', async w => {
	const S = U('CASTELIA_SEWERS'), P = U('PWT_OUTSIDE');
	await w.gets(E('CASTELIA_SEWER_BLOCKER'), { map: U('ROUTE_1') }, 'PROF. BIANCA rings about the sewers');
	await w.goes({ map: S }, 'down into the sewers of CASTELIA CITY');
	await w.cannot('come at the ball behind the water', { map: S, x: 41, y: 31, next: true });
	await w.gets(E('CASTELIA_SEWER_WATER'), () => w.look(U('CASTELIA_SEWERS_ROOMS'), 28, 1), 'the wheel that moves the water');
	await w.gets(E('CASTELIA_SEWERS_HM_STRENGTH'), { map: S, x: 41, y: 31 }, 'HM STRENGTH');
	await w.goes({ map: U('RELIC_PASSAGE_FRONT') }, 'past a boulder to RELIC PASSAGE');
	await w.goes({ map: U('RELIC_PASSAGE_BACK') }, 'through it');
	await w.gets('VAR_SCENE_UnovaPWTOutside=1', { map: P, x: 8, y: 13 }, 'and out by the PWT: CHEREN and PROF. BIANCA');
	await w.cannot('leave for DRIFTVEIL CITY\'s bridge', { map: U('DRIFTVEIL_BRIDGE_GATE') });
});
leg('pwt', async w => {
	const I = U('PWT_INSIDE');
	A(!(await w.knows(E('ASPERTIA_CITY_BLOCKER'))), 'CHEREN is home in ASPERTIA CITY again, or on their way');
	await w.gets(E('FINISHED_PWT_QUALIFIER'), () => w.talk(I, 'PwtBlockerScript', { settle: { pick: [['.', 0]] } }), 'the qualifier');
	const R = { map: U('PWT_BATTLE_ROOM') };   // (between two rounds you stand in the back room, and walk in yourself)
	await w.gets(E('PWT_BEAT_BIANCA'), R, 'the tournament: PROF. BIANCA');
	await w.gets(E('PWT_BEAT_INFER'), R, 'INFER');
	await w.gets([E('FINISHED_PWT'), E('GIVEN_PWTBACK_ROOM_MASTER_BALL'), E('GIVEN_DRIFTVEIL_SHELTER_HM_WATERFALL'), 'VAR_SCENE_UnovaDriftveilShelter=1'], R, 'the final, a MASTER BALL, and ROOD with HM WATERFALL in their shelter');
	await w.gets(['VAR_SCENE_UnovaDriftveilBridgeGate=1', 'VAR_SCENE_UnovaRoute5BridgeGate=1'], { map: U('DRIFTVEIL_BRIDGE_GATE'), x: 5, y: [4, 5] }, 'the drawbridge comes down');
	await w.goes({ map: U('ROUTE_5') }, 'and is a way to ROUTE 5');
});
leg('jet', async w => {
	const M = U('MISTRALTON_CITY'), G = U('MISTRALTON_GYM_1F');
	await w.goes({ map: M }, 'ROUTE 6, CHARGESTONE CAVE, and MISTRALTON CITY');
	await w.cannot('enter the gym: SKYLA is away', { map: G });
	await w.gets('VAR_SCENE_UnovaMistraltonCity=1', () => w.talk(U('CELESTIAL_TOWER_1F'), 'CelestialTowerSkylaScript'), 'SKYLA in CELESTIAL TOWER');
	await w.badge(G, 'MistraltonGymSkylaScript', 'jet', 'SKYLA', async () => {
		await w.cannot('come at SKYLA before the fans are down', { map: G, x: 6, y: 6 });
		// each fan in its shaft blows you up to the next; two have to come down from the floor above first
		for (const [f, n] of [[1, 1], [2, 1], [1, 2], [1, 3], [2, 2], [1, 4]]) await w.falls(U(`MISTRALTON_GYM_${f}F`), `MISTRALTONGYM${f}F_FAN_${n}`, `fan ${n} of floor ${f} falls`);
	});
	await w.gets(['@boardingpass', E('GIVEN_MISTRALTON_CITY_BOARDINGPASS')], { map: M, x: 23, y: 24 }, 'CHEREN rings, and SKYLA has a BOARDING PASS');
	await w.goes({ map: M, x: 6, y: 9 }, 'SKYLA lets you go');
	await w.reload();
});

// 27: SEASIDE CAVE: five boulders into their pits, ZINZOLIN on the ice below; VILLAGE BRIDGE is mended
leg('seaside', async w => {
	const B = U('SEASIDE_CAVE_B1F');
	await w.cannot('cross VILLAGE BRIDGE before SEASIDE CAVE', { map: U('VILLAGE_BRIDGE') });
	await w.cannot('come down to the ice of SEASIDE CAVE past the boulders', { map: U('SEASIDE_CAVE_B2F') });
	await w.gets(E('SEASIDE_CAVE_LOWER_FLOOR'), { map: U('SEASIDE_CAVE_1F'), x: 8, y: 19 }, 'in SEASIDE CAVE, and under its bridge');
	await w.goes({ map: B }, 'down into SEASIDE CAVE');
	for (let i = 1; i <= 5; i++) await w.falls(B, `SEASIDECAVEB1F_BOULDER_${i}`, `boulder ${i} of SEASIDE CAVE falls`, i === 3 ? [[15, 13]] : []);
	await w.gets(['VAR_SCENE_UnovaSeasideCaveChamber=1', 'VAR_SCENE_UnovaRoute12VillageBridgeGate=1'], { map: U('SEASIDE_CAVE_CHAMBER'), x: [6, 7], y: 9 }, 'ZINZOLIN at the bottom of SEASIDE CAVE');
});
// 28: over VILLAGE BRIDGE to OPELUCID CITY, where IRIS keeps the gym's door
leg('opelucid', async w => {
	const O = U('OPELUCID_CITY');
	await w.goes({ map: U('ROUTE_11') }, 'over VILLAGE BRIDGE to ROUTE 11');
	await w.gets('VAR_SCENE_UnovaOpelucidCity=1', { map: O, x: 40, y: [25, 27] }, 'IRIS bids you welcome to OPELUCID CITY');
	await w.cannot('enter OPELUCID GYM: IRIS stands before it', { map: U('OPELUCID_GYM') });
});
// 29-30: DRAGONSPIRAL TOWER: the elders, INFER, and what ZINZOLIN does on the roof
leg('dragonspiral', async w => {
	await w.gets('VAR_SCENE_UnovaDragonspiralTower1F=1', { map: U('DRAGONSPIRAL_TOWER_1F') }, 'DRAYDEN at the foot of DRAGONSPIRAL TOWER');
	await w.cannot('come up DRAGONSPIRAL TOWER past its boulder', { map: U('DRAGONSPIRAL_TOWER_3F') });
	await w.gets(E('DRAGONSPIRAL_TOWER_UPPER_LEVEL'), { map: U('DRAGONSPIRAL_TOWER_2F'), x: 15, y: 10 }, 'on top of its beams');
	await w.falls(U('DRAGONSPIRAL_TOWER_2F'), 'DRAGONSPIRALTOWER2F_BOULDER', 'the boulder of DRAGONSPIRAL TOWER falls');
	await w.gets('VAR_SCENE_UnovaDragonspiralTower6F=1', { map: U('DRAGONSPIRAL_TOWER_ROOF') }, 'INFER beaten under the roof');
	await w.pose('roof', () => /TowerRoof/.test(window.__ow.world.current.name) && window.__ow.dialog.blocking);
	await w.gets(['@dragonfang', 'VAR_SCENE_UnovaDragonspiralTowerRoof=1', E('FINISHED_DRAGONSPIRAL_TOWER')], { map: U('DRAGONSPIRAL_TOWER_ROOF'), x: [8, 9], y: 14 }, 'ZINZOLIN on the roof of DRAGONSPIRAL TOWER, and a DRAGON FANG');
});
// 31: DRAYDEN has gone home to the gym
leg('legend', async w => {
	await w.goes({ map: U('ICIRRUS_CITY_SOUTH'), x: 29, y: 8 }, "down off ICIRRUS CITY's walkway");
	await w.badge(U('OPELUCID_GYM'), 'OpelucidGymDraydenScript', 'legend', 'DRAYDEN');
});

// 32: ROUTE 23: the gate and six officers, a badge each
leg('officers', async w => {
	const R = U('ROUTE_23_EAST'), S = 'VAR_SCENE_UnovaRoute23East=';
	await w.officer('wave', 'VAR_SCENE_UnovaRoute23Gate=1', { map: U('ROUTE_23_GATE'), x: 5, y: [4, 5] });
	await w.officer('spooky', S + 1, { map: R, x: [13, 15], y: 35 });
	await w.officer('insect', S + 2, { map: R, x: [14, 15], y: 30 });
	await w.officer('toxic', S + 3, { map: R, x: 23, y: [26, 27] });
	await w.officer('basic', S + 4, { map: R, x: 23, y: 20 });
	await w.officer('garnish', S + 5, { map: R, x: [13, 14], y: 12 });
	await w.officer('jet', S + 6, { map: R, x: 4, y: 11 });
});
// 33: the west of it: five boulders, and the last officer before VICTORY ROAD
leg('route23', async w => {
	const R = U('ROUTE_23_WEST');
	await w.goes({ map: R }, 'on to the west of ROUTE 23');
	for (let i = 1; i <= 5; i++) await w.falls(R, `R23WEST_BOULDER_${i}`, `boulder ${i} of ROUTE 23 falls`);
	await w.officer('legend', 'VAR_SCENE_UnovaRoute23West=1', { map: R, x: [52, 53], y: 4 });
});
// 34: VICTORY ROAD
leg('victory', async w => {
	const C1 = U('VICTORY_ROAD_CAVE_1F'), C2 = U('VICTORY_ROAD_CAVE_2F'), O2 = U('VICTORY_ROAD_OUTDOOR_2F');
	await w.goes({ map: U('VICTORY_ROAD_ENTRANCE_NORTH') }, 'past the eight badges to VICTORY ROAD');
	for (const i of [1, 2]) await w.falls(C1, `VICTORYROADCAVE1F_BOULDER_${i}`, `boulder ${i} of the ruins falls`);
	for (const i of [1, 2]) await w.falls(C2, `VICTORYROADCAVE2F_BOULDER_${i}`, `boulder ${i} of the cave falls`);
	await w.falls(O2, 'VICTORYROADOUTDOOR2F_BOULDER', 'the boulder of the open falls');
	await w.goes({ map: U('PKMN_LEAGUE_ENTRANCE') }, 'through VICTORY ROAD to the POKéMON LEAGUE');
});
const fourOf = async (w, order) => {   // (any order will do)
	const M = U('PKMN_LEAGUE_MAIN');
	for (const [i, who] of order.entries()) {
		const room = U(who + 'S_ROOM'); await w.goes({ map: M }, i ? 'back out by the door that opened' : 'into the hall of the ELITE FOUR');
		await w.look(M, 13, 11); A(w.at.map === M, `the way to the CHAMPION is shut with ${4 - i} of the four to go`, w.where());
		await w.goes({ map: room }, `into the room of ${who}`);
		await w.gets([E('BEAT_ELITE_FOUR_' + who), ...(i === 3 ? ['VAR_SCENE_UnovaPkmnLeagueMain=2'] : [])], () => w.talk(room, 'EliteFour'), `${who} beaten`);
	}
	await w.goes({ map: M }, 'all four beaten');
};
leg('four', async w => {
	await w.gets(['VAR_SCENE_UnovaPkmnLeagueEntrance=1', '@tmearthquake'], { map: U('PKMN_LEAGUE_ENTRANCE'), x: [13, 14], y: 15 }, 'the rival before the LEAGUE');
	await fourOf(w, ['MARSHAL', 'GRIMSLEY', 'COLRESS', 'ELESA']);
});
leg('champion', async w => {
	const M = U('PKMN_LEAGUE_MAIN'), RE = U('CHAMPIONS_ROOM_ENTRANCE'), H = U('PLAYERS_HOUSE_2F');
	await w.look(M, 13, 11); A(w.at.map === RE, 'the machine takes you up', w.where());
	await w.pose('champion', () => window.__ow.battle.active && window.__ow.battle.active.isTrainer && /JUNIPER/i.test(window.__ow.battle.active.info?.displayName || ''));
	await w.pose('halloffame', () => /HallOfFame/.test(window.__ow.world.current.name) && /opens its book/.test((window.__ow.dialog.pages || []).flat().join(' ')));
	const crowned = () => w.page.evaluate(async () => (await import('/overworld/badges.js')).isChampion('UNOVA'));
	A(!(await crowned()), 'no CHAMPION of UNOVA yet');
	// (one scene leads to the next, from the last door to your own bed)
	await w.gets(['VAR_SCENE_UnovaChampionsRoomEntrance=1', E('BEAT_GENESIS_PROJECT'), E('BEAT_POKEMON_LEAGUE'), 'VAR_SCENE_UnovaHallOfFame=1'], { map: RE, x: 7, y: 6 }, 'the last scene, the CHAMPION and the HALL OF FAME');
	const last = w.battles.slice(-3).map(b => [b.trainer, b.foes.length]);
	A(last.length === 3 && last[0][0] && !last[1][0] && last[2][0] && last[2][1] === 6, 'three fights one after the other: the PROJECT, its GENESECT and the CHAMPION', w.battles.slice(-3));
	A(w.says.some(t => /HALL OF FAME opens its book/.test(t)), 'the team is written into the book', w.says.slice(-3));
	A(await crowned(), 'CHAMPION of UNOVA');
	A(w.at.map === H && w.at.x === 3 && w.at.y === 3, 'and you wake in your own bed', w.where());
});
leg('home', async w => {
	const H = U('HUMILAU_CITY');
	await w.reload();
	await w.goes({ map: H }, 'out of the house');
	await w.shot('champion_humilau');
	const said = w.says.length, l = await w.speak(H, 'no one at all', 'the captain, a CHAMPION before them', { at: [9, 34] });
	A(w.at.map === 'MAP_SSANNE_EXTERIOR', 'they sail you home to VERMILION', [w.where(), l.said, said]);
	await w.goes({ map: 'MAP_VERMILION_CITY' }, 'into VERMILION CITY');
	await w.flies('Opelucid City', U('OPELUCID_CITY'));
	await w.flies('Vermilion City', 'MAP_VERMILION_CITY');
	await w.flies('Humilau City', H);
	await w.goes({ map: H, x: [12, 20], y: [24, 32] }, 'a walk through HUMILAU CITY');
	A(!w.at.vars.VAR_UNOVA_CALL, 'the call about the MEMBERS CARD has come', w.at.vars.VAR_UNOVA_CALL);
});
leg('again', async w => {   // the LEAGUE fills up again, and the CHAMPION waits
	const RE = U('CHAMPIONS_ROOM_ENTRANCE'), M = U('PKMN_LEAGUE_MAIN'), n = w.battles.length;
	await w.flies('Pokemon League', U('PKMN_LEAGUE_ENTRANCE'));
	await fourOf(w, ['COLRESS', 'ELESA', 'MARSHAL', 'GRIMSLEY']);
	await w.look(M, 13, 11); A(w.at.map === RE, 'the machine takes you up again', w.where());
	await w.gets('VAR_SCENE_UnovaHallOfFame=1', { map: U('CHAMPIONS_ROOM') }, 'the CHAMPION beaten a second time');
	const last = w.battles.slice(n).filter(b => b.trainer);
	A(last.length === 5 && /JUNIPER/.test(last[4].name), 'five fights this time: the PROJECT is gone', last.map(b => b.name));
	A(w.at.map === U('PLAYERS_HOUSE_2F'), 'and home to bed', w.where());
});

// ---------- run ----------
const HALFWAY = LEGS.findIndex(l => l.name === 'strength') + 1, HALF = path.join(ROOT, 'overworld/tests/fixtures/unova_walk_half.json');
const only = process.env.LEG, from = process.env.FROM || only;
const first = from ? LEGS.findIndex(l => l.name === from) : PART === '2' ? HALFWAY : 0;
if (first < 0) throw new Error('no such leg: ' + from);
const file = n => path.join(SAVES, n + '.json');
const saved = first > 0 ? JSON.parse(fs.readFileSync(from ? file(LEGS[first - 1].name) : HALF, 'utf8')) : null;
/** What the story of a save has come to: its scenes, its badges, the things it needs. (Who was fought on the way may differ.) */
const cameTo = s => {
	const st = JSON.parse(s.magepunk_story), bag = JSON.parse(s.magepunk_bag_v1);
	return [JSON.parse(s.magepunk_pos_v1).map, ...Object.entries(st.vars).filter(([k, v]) => /^VAR_SCENE_Unova/.test(k) && +v).map(x => x.join('=')).sort(),
		...Object.keys(JSON.parse(s.magepunk_badges_v1).badges.UNOVA).sort(), ...Object.keys(bag).filter(k => /^(hm|pass|ssticket|liftkey|datadisk)/.test(k)).sort()].join(' ');
};
// what a changeblock of a map's scripts can open: a wall in the file is not one for good (as audit_tile_reach.mjs counts it)
const opened = m => {
	if (m.opened) return m.opened;
	m.opened = new Set();
	let own = {}; try { own = data('scripts', m.name + '.json'); } catch { /* a map without scripts */ }
	const walk = v => { if (Array.isArray(v)) v.forEach(walk); else if (v && typeof v === 'object') { if (v.op === 'changeblock') (v.cells || []).forEach((c, q) => { if (c != null && !(c & 0xC00)) m.opened.add((v.x + (q & 1)) + ',' + (v.y + (q >> 1))); }); else Object.values(v).forEach(walk); } };
	walk(own); return m.opened;
};
class Unova extends Walker {
	async state() {
		const s = await super.state(), [vars, flags] = JSON.parse(s.sign);
		s.flags = new Set(flags); s.vars = Object.fromEntries(vars); return s;
	}
	can(move) { if (move === 'ball') return true; if (move === 'boulder' && this.noShove) return false; return !!this.at?.own?.includes(this.moves[move]); }
	cell(m, x, y) { const c = super.cell(m, x, y); return !c || c[0] || this.snaps.has(m.id) || !m.id.startsWith('MAP_UNOVA_') || !opened(m).has(x + ',' + y) ? c : [1, c[1], c[2], c[3]]; }
	/** (a door that is only there once a script has laid it: gone to, and seen) */
	warps(m) { return this.snaps.has(m.id) || !m.id.startsWith('MAP_UNOVA_') ? super.warps(m) : m.warps; }
	/** A flag, 'VAR=1', '#badge' or '@item': is it so? */
	async knows(k) { const s = this.at; return k[0] === '#' ? s.own.includes(k.slice(1)) : k[0] === '@' ? this.has(k.slice(1)) : k.includes('=') ? String(s.vars[k.split('=')[0]] ?? 0) === k.split('=')[1] : s.flags.has(k); }
	async has(item) { return this.page.evaluate(async i => (await import('/overworld/bag.js')).count(i) > 0, item); }
	where() { const s = this.at; return s && [s.map, s.x, s.y]; }
	/** Do it, and these must be so after it that were not before. */
	async gets(keys, how, what, opts = {}) {
		keys = [].concat(keys); await this.state();
		const had = []; for (const k of keys) if (await this.knows(k)) had.push(k);
		A(!had.length, `not yet: ${what}`, { had });
		const r = typeof how === 'function' ? await how() : await this.to(how, { until: keys.every(k => k[0] === '@') ? undefined : s => keys.every(k => k[0] === '@' || (k[0] === '#' ? s.own.includes(k.slice(1)) : k.includes('=') ? String(s.vars[k.split('=')[0]] ?? 0) === k.split('=')[1] : s.flags.has(k))), ...opts });
		if (r && !r.ok && process.env.FLOOD) await this.flood();
		await this.settle(); await this.state();
		const not = []; for (const k of keys) if (!(await this.knows(k))) not.push(k);
		return A(!not.length, `${what} (${keys.join(', ')})`, { not, why: r?.why, at: this.where(), said: this.says.slice(-4), shut: [...this.shut.keys()].slice(0, 12) });
	}
	/** Every way there is shut: tried, and turned back. */
	async cannot(what, goal, opts = {}) {
		const r = await this.to(goal, opts);
		return A(!r.ok && r.why === 'no way', 'cannot ' + what, { at: r.at && [r.at.map, r.at.x, r.at.y], why: r.why, said: r.said.slice(-2) });
	}
	/** An officer who asks for a badge: without it (taken off for a moment) you are sent back, with it you pass. */
	async officer(id, key, goal) {
		const flag = 'ENGINE_UNOVA_' + id.toUpperCase() + 'BADGE', put = on => this.page.evaluate(async (f, on) => { const ev = await import('/overworld/events.js'); (on ? ev.setFlag : ev.clearFlag)(f); }, flag, on);
		await put(false); const r = await this.to(goal, { max: 60 }); await this.state(); await put(true);
		A(!r.ok && r.why === 'no way' && !(await this.knows(key)), `the officer sends you back without the ${id.toUpperCase()} BADGE`, { why: r.why, at: this.where(), said: r.said.slice(-3) });
		this.shut.clear(); this.snaps.clear();
		await this.gets(key, goal, `the officer lets you by with the ${id.toUpperCase()} BADGE`);
	}
	async goes(goal, what, opts = {}) { const r = await this.to(goal, opts); if (!r.ok && process.env.FLOOD) await this.flood(); return A(r.ok, what, { why: r.why, at: r.at && [r.at.map, r.at.x, r.at.y], said: r.said.slice(-3), shut: [...this.shut.keys()].slice(0, 12) }); }
	/** (for whoever mends a leg: what of this map can be come at from here, drawn) */
	async flood() {
		console.log('tiles', process.env.FLOOD, await this.page.evaluate(s => s.split(';').map(c => { const [x, y] = c.split(','); return c + '=' + (window.__ow.world.current.layout.map[y]?.[x] & 0xFFF); }).join(' '), process.env.FLOOD), 'as planned', process.env.FLOOD.split(';').map(c => c + '=' + JSON.stringify(this.cell(loadMap(this.at.map), ...c.split(',').map(Number)))).join(' '), JSON.stringify(this.warps(loadMap(this.at.map))));
		const been = new Set(), m = loadMap(this.at.map), L = m.layout; this.plan((id, x, y) => { if (id === m.id) been.add(x + ',' + y); return false; }, { limit: id => id === m.id });
		for (let y = 0; y < L.height; y++) console.log(String(y).padStart(3) + ' ' + Array.from({ length: L.width }, (_, x) => { const c = this.cell(m, x, y); return x === this.at.x && y === this.at.y ? '@' : c[3] ? 'N' : c[2] ? c[2][0] : been.has(x + ',' + y) ? '+' : c[0] ? '.' : '#'; }).join(''));
		const far = new Set(); this.plan(id => { far.add(id.replace('MAP_UNOVA_', '')); return false; }); console.log('maps', [...far].join(' '));
	}
	/** A boulder (or one of SKYLA's fans) into its hole. */
	async falls(map, who, what, by) { const r = await this.drop(map, who, { by }); if (!r.ok && process.env.FLOOD) await this.flood(); return A(r.ok, what, { why: r.why, at: this.where(), said: this.says.slice(-3) }); }
	async speak(map, who, what, opts) { const r = await this.talk(map, who, opts); A(r.ok, what, { why: r.why, at: this.where() }); return { ...r, said: r.said || [] }; }
	/** Read what is on a wall or a table: stand by it, turn to it, press Z. */
	async look(map, x, y, opts = {}) {
		const sign = loadMap(map).map.bg_events?.find(b => b.x === x && b.y === y);   // (some are read from below only)
		const r = await this.to(sign?.facing === 'up' ? { map, x, y: y + 1 } : { map, x, y, next: true }, opts); if (!r.ok) return r;
		const d = Object.entries({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }).find(([, [i, j]]) => this.at.x + i === x && this.at.y + j === y)[0];
		const l = await this.feet('talk', d, opts.settle || {}); this.note(l); this.snaps.delete(map); await this.settle(); await this.state(); return { ok: !l.silent, why: l.silent ? 'nothing to read' : 'read' };
	}
	/** A gym: its door, everyone on the way, the leader by hand; the badge must be new. */
	async badge(gym, who, id, name, by = null) {
		await this.goes({ map: gym }, `into ${name}'s gym`);
		if (by) await by();   // (what has to be done in there first)
		await this.gets(['#' + id, 'ENGINE_UNOVA_' + id.toUpperCase() + 'BADGE'], () => this.talk(gym, who, { max: 600 }), `${name} beaten: the ${id.toUpperCase()} BADGE`);
		const b = this.battles.filter(b => b.trainer).at(-1); A(b?.map === gym && b.foes.length >= 2, `${name} fought with a team`, b);
	}
	/** Ask a sailor at `spot`, find the row of the ferry's list and take it: by keys, for it is a drawn menu. */
	async sail(spot, row, what) {
		const map = this.at.map, r = await this.to({ map, x: spot[0], y: spot[1], next: true });
		const d = r.ok && Object.entries({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }).find(([, [x, y]]) => this.at.x + x === spot[0] && this.at.y + y === spot[1])[0];
		const got = r.ok && await this.page.evaluate(async (d, row) => {
			const F = window.__feet, M = await import('/overworld/ow_menukeys.js'); await F.turn(d); await F.tap('z', 3);
			for (let i = 0; i < 60 && !M.ferryMenu.open; i++) await F.tap('z', 3);
			const rows = M.ferryMenu.open ? M.ferryDests().map(x => x.label) : [], to = rows.findIndex(x => x.includes(row));
			if (to < 0) return { rows };
			for (let i = 0; i < 40 && M.ferryMenu.idx !== to; i++) await F.tap('down', 2);
			await F.tap('z', 4); return { rows, to };
		}, d, row);
		await this.settle(); await this.state();
		return A(got && got.to >= 0 && this.at.map !== map, what, { r: r.why, got, at: this.where() });
	}
	/** FLY, and the FLY MAP by keys: turned to the page the place is on, down to the place, and yes. */
	async flies(place, map) {
		const was = this.at.map, got = await this.page.evaluate(async map => {
			const F = window.__feet, { townMap: t } = await import('/overworld/ow_menustate.js'), { FLY, REGION_ORDER } = await import('/overworld/flydata.js');
			const page = REGION_ORDER.findIndex(r => FLY[r].some(p => p.map === map)), idx = page < 0 ? -1 : FLY[REGION_ORDER[page]].findIndex(p => p.map === map);
			await F.move('fly'); if (!t.open || idx < 0) return { open: t.open, page, idx };
			for (let i = 0; i < 20 && t.region !== page; i++) await F.tap('right', 3);
			for (let i = 0; i < 60 && t.idx !== idx; i++) await F.tap(t.idx < idx ? 'down' : 'up', 2);
			const at = [t.region, t.idx]; await F.tap('z', 4); return { at, page, idx, flash: t.flash };
		}, map);
		await this.settle(); await this.state(); this.snaps.clear();
		return A(was !== map && this.at.map === map, `FLY from ${was.replace(/^MAP_/, '')} to ${place}`, { got, at: this.where(), said: this.says.slice(-3) });
	}
	/** A picture (SHOTS) of the first moment this is so: the walk stands still for it. */
	async pose(name, when) {
		if (!process.env.SHOTS) return;
		const p = this.page;
		await p.evaluate((name, when) => { const is = new Function('return (' + when + ')()'), look = () => { if (is()) window.__hold = name; else requestAnimationFrame(look); }; look(); }, name, String(when));
		p.waitForFunction(n => window.__hold === n, { timeout: 120000 }, name).then(() => new Promise(r => setTimeout(r, 900))).then(() => this.shot(name)).catch(() => { }).then(() => p.evaluate(() => { window.__hold = false; })).catch(() => { });
	}
	/** Saved, closed and opened again: the same place, the same story. */
	async reload() { const r = await this.again(), k = s => [s.map, s.x, s.y, s.own.length, s.sign]; return A(JSON.stringify(k(r.was)) === JSON.stringify(k(r.now)), `closed and opened again with ${r.was.badges} badges: nothing lost`, { was: k(r.was).slice(0, 4), now: k(r.now).slice(0, 4) }); }
}
const t0 = Date.now(), g = await startGame({
	serve: OVER ? u => { const f = u.startsWith('/overworld/data/') && path.join(OVER, u.slice(16)); return f && fs.existsSync(f) ? fs.readFileSync(f) : null; } : null,
	port: PORT, party: PARTY, at: { map: 'SSAnne_Exterior', x: 30, y: 20 }, region: 'kanto', saved, shots: process.env.SHOTS ? path.resolve(process.env.SHOTS) : null,
	badges: ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH'],
	story: { flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true }, vars: {} },
	bag: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => ['hm' + i, 1])),
});
if (process.env.TRACE) await g.page.evaluate(() => { const p = window.__ow.player, old = p.onArrive; p.onArrive = () => { console.log('@' + window.__ow.world.current.name + ' ' + p.tx + ',' + p.ty); old(); }; });
if (process.env.TRACE) g.page.on('console', m => m.text()[0] === '@' && console.log(m.text()));
const w = new Unova(g, { log: LOG ? console.log : () => { }, moves: MOVES, region: 'UNOVA' });
try {
	for (const l of LEGS.slice(first, only ? first + 1 : PART === '1' ? HALFWAY : undefined)) {
		const t = Date.now(), n = w.stats.steps; console.log('--- ' + l.name);
		walking = true; await w.settle(); await l.run(w, await w.state()); walking = false;
		console.log(`    ${((Date.now() - t) / 1000).toFixed(0)} s, ${w.stats.steps - n} steps, ${w.at.badges} badges, ${w.at.map} ${w.at.x},${w.at.y}`);
		if (SAVES) { fs.mkdirSync(SAVES, { recursive: true }); fs.writeFileSync(file(l.name), JSON.stringify(await g.save())); }
	}
	if (PART === '1') {
		const s = await g.save(), keep = ['story', 'party_v1', 'bag_v1', 'badges_v1', 'pos_v1', 'flypoints', 'defeated_v1', 'collected_v1', 'dex_v1', 'region', 'settings', 'healpoint_v1', 'roamers_v1', 'phone_v1', 'ow_rev', 'mp_token_v1', 'mp_state_v1', 'local_owner_v1'].map(k => 'magepunk_' + k);
		if (process.env.HALF) fs.writeFileSync(HALF, JSON.stringify(Object.fromEntries(keep.filter(k => k in s).map(k => [k, s[k]])), null, '\t') + '\n');
		const has = cameTo(s), kept = cameTo(JSON.parse(fs.readFileSync(HALF, 'utf8')));
		A(has === kept, 'the second half starts from just where this one ends', { has, kept });
	}
	const odd = w.says.filter(t => /PLAYER[?]{2}|[?]{4}|[{]|undefined|null/.test(t));
	A(!odd.length, 'nothing said has a hole in it', [...new Set(odd)].slice(0, 6));
	const stock = w.battles.filter(b => b.trainer && b.name === 'Trainer' && b.foes.map(f => f[0]).join() === 'spearow,rattata');
	A(!stock.length, 'no trainer met has the stock team of someone whose script is missing', stock.slice(0, 5).map(b => [b.map, b.foes]));
	const far = w.battles.filter(b => b.trainer).flatMap(b => b.foes.filter(([, l]) => !(l >= b.lead - 12 && l <= b.lead + 5)).map(f => [b.name, f, b.lead, b.map]));
	A(!far.length, `the ${w.battles.filter(b => b.trainer).length} trainers met are at the level of the party's best (12 below to 5 above)`, far.slice(0, 8));
	A(!g.page.errors.length, 'nothing threw', g.page.errors.slice(0, 5));
} catch (e) { walking = false; if (e.message !== 'STOP') A(false, 'the walk went to its end', e.stack); console.log('    stopped on ' + w.at?.map + ' ' + w.at?.x + ',' + w.at?.y); await w.shot('stopped').catch(() => { }); } finally { await g.close(); }
console.log(`${pass} passed, ${fail} failed  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
process.exit(fail ? 1 : 0);
