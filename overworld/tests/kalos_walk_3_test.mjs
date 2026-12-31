// kalos_walk_3_test.mjs — KALOS walked in the running game, with real key presses: from the north gate of LUMIOSE over the
// swamp, the factory, the snow and the stars to LYSANDRE's last fight under GEOSENGE. Every scene begins and ends, every road is
// shut until the fight before it is won (also when the game was closed right there), a lost fight is still to do, and nobody
// can be left standing.
// It starts from fixtures/kalos_walk_2.json. How to run a part of it: kalos_walk_lib.mjs.
// Covers the places of tools/regions/KALOS as they play (the third of four walks), regions_extra.json, flydata.js.
import { A, K, EV, SCENE, leg, walk } from './kalos_walk_lib.mjs';

const PLAYED = (map, n) => `FLAG_KALOS_SCENE_${map}_${n}`;   // (a scene that begins when you come in, or when you talk to somebody)
const near = re => ({ limit: m => re.test(m) });   // only by these maps: every way round in the whole region is walked once for each choke, not each time it is tried
const NO = q => ({ settle: { pick: [[q, 'x']] } });   // (X says no; without it every question is answered yes)

leg('swamp', async w => {
	const r = K('ROUTE_14'), house = r + '_SCARY_HOUSE';
	await w.loses({ map: r, x: 36, y: 60 }, SCENE('ROUTE_14', 'SERENA_AND_QUILLADIN_BY_THE_FENCE'), 'SERENA by the fence');
	await w.gets(SCENE('ROUTE_14', 'SERENA_AND_QUILLADIN_BY_THE_FENCE'), { map: r, x: 36, y: 60 }, 'SERENA by the fence, with QUILLADIN');
	await w.stood('It moves, and there is no wind', 'you look at SERENA, and she at you');
	await w.gets(SCENE('ROUTE_14', 'SHAUNA_CALLS_YOU_BACK'), { map: r, x: 27, y: 1 }, 'SHAUNA calls you back', NO('Go back'));
	await w.company('We are at the old house', 1, 'SHAUNA has come up to you');
	await w.chat(r, /ShaunaHouse/);
	await w.gets(EV('SCARY_TALE_TOLD'), () => w.talk(r, 'ShaunaHouse'), 'a tale in the dark');
	A(w.at.map === house, 'told indoors', w.where());
	await w.chat(house);
	await w.reload();
});

leg('laverre', async w => {
	const l = K('LAVERRE_CITY'), gym = l + '_GYM', factory = K('POKE_BALL_FACTORY'), badge = 'FLAG_KALOS_BADGE_6';
	await w.goes({ map: l }, 'over the planks to LAVERRE CITY');
	await w.rest('LAVERRE_CITY');
	await w.choke('get to the factory without the badge', { map: factory });
	await w.cannot('leave LAVERRE for ROUTE 15', { map: K('ROUTE_15') }, near(/LAVERRE|ROUTE_15/));
	await w.chat(l); for (const h of ['BOUTIQUE', 'HEALING_CAFE', 'RIBBON_HOUSE', 'EAST_HOUSE', 'FAN_CLUB', 'CENTER']) await w.chat(l + '_' + h);
	await w.goes({ map: gym }, 'into the house of dolls');
	for (const who of ['KaliKali', 'BlossomBlossom', 'KatherineKatherine', 'LinneaLinnea']) await w.speak(gym, who, who.replace(/(.+)\1/, '$1').toUpperCase() + ' behind the golden panels');
	await w.loses(o => w.talk(gym, 'Valerie', { settle: o, max: 600 }), badge, 'VALERIE');
	await w.badge(gym, 'Valerie', 6, 'fairy', 'VALERIE');
	await w.chat(gym);
	await w.gets(EV('FACTORY_NEWS'), { map: l }, 'the news from the factory');
	await w.company('people in red suits inside', 2, 'SHAUNA and TREVOR by you');
	await w.reload();
});

leg('factory', async w => {
	const l = K('LAVERRE_CITY'), f = K('POKE_BALL_FACTORY'), hall = f + '_HALL', office = f + '_OFFICE', free = EV('FACTORY_FREE'), in_ = { map: office };
	await w.choke('leave LAVERRE for ROUTE 15 while the factory is taken', { map: K('ROUTE_15') });
	await w.goes({ map: f, x: 15, y: 24 }, 'the hands let you by to the factory');
	await w.gets(SCENE('POKE_BALL_FACTORY', 'THE_LONG_TALK'), { map: f, x: 15, y: 22 }, 'TREVOR tells the guard about VIVILLON');
	await w.chat(f);
	await w.goes({ map: hall }, 'the door is free');
	await w.cannot('get up to the office before the lever is thrown', { map: office }, near(/FACTORY/));
	await w.chat(hall, /EventScript_.*(Lever|Admin|Grunt)/);
	await w.gets(EV('FACTORY_BELT_TURNED'), async () => { const s = await w.look(hall, 4, 15); return s; }, 'the lever: the belts turn round');
	for (const who of ['GruntEntrance', 'GruntWest', 'GruntNorth', 'GruntEast', 'AdminBelt']) await w.speak(hall, who, who + ' between the belts');
	await w.gets(EV('FACTORY_OFFICE_OPENED'), { map: hall, x: 41, y: 5 }, 'two ladies before a door');
	await w.loses(in_, free, 'CELOSIA and BRYONY');
	await w.stood('SHAUNA is still at the door', 'you look at SERENA, and she at you');
	await w.closesIn(in_, free, 'beside SERENA in the office');
	A(await w.has('masterball'), 'a MASTER BALL for it');
	await w.chat(office); await w.chat(hall); await w.chat(f);
	await w.goes({ map: l + '_ROUTE_15_GATE' }, 'the gate to ROUTE 15 is open');
	await w.chat(l + '_ROUTE_15_GATE');
});

leg('leaves', async w => {
	const r = K('ROUTE_15'), h = K('LOST_HOTEL_NORTH');
	await w.goes({ map: r }, 'into the leaves of ROUTE 15');
	const heap = async (x, y) => { const n = w.battles.length; await w.goes({ map: r, x, y }, `into the heap of leaves at ${x},${y}`); A(w.battles.length > n, 'something was asleep in it', w.says.slice(-3)); };
	await heap(26, 21);
	await w.gets(SCENE('ROUTE_15', 'A_VOICE_ON_THE_BRIDGE'), { map: r, x: 36, y: 21 }, 'a voice on the bridge');
	await w.stood('LYSANDRE: People of KALOS', 'you look at LYSANDRE, and he at you');
	await heap(57, 20); await heap(67, 22);
	await w.chat(r);
	await w.goes({ map: h }, 'down into the LOST HOTEL');
	await w.gets(EV('COSMIC_FLIP_LEARNED'), () => w.talk(h, 'SkaterMBoss'), 'the COSMIC FLIP');
	await w.gets('FLAG_KALOS_ITEM_LOST_HOTEL_NORTH_TMSNARL', { map: h, x: 43, y: 23 }, 'over the hole in the floor');
	await w.chat(h);
});

leg('frost', async w => {
	const d = K('DENDEMILLE_TOWN'), top = K('FROST_CAVERN_3F'), free = EV('ABOMASNOW_FREE'), howls = { map: top, x: [28, 29], y: 14 };
	await w.goes({ map: d }, 'over the last bridge to DENDEMILLE TOWN');
	await w.rest('DENDEMILLE_TOWN');
	await w.gets(SCENE('DENDEMILLE_TOWN', 'TWO_OLD_TALES'), { map: d, x: 20, y: [16, 17] }, 'SYCAMORE and his two old tales');
	await w.gets(SCENE('DENDEMILLE_TOWN', 'THE_KEEPER_CALLS_YOU_BACK'), { map: d, x: 41, y: 36 }, 'the keeper calls you back');
	await w.choke('get to ROUTE 17 without the MAMOSWINE', { map: K('ROUTE_17') });
	await w.chat(d); for (const h of ['MOVE_HOUSE', 'NORTH_EAST_HOUSE', 'SOUTH_WEST_HOUSE', 'WINDMILL', 'CENTER']) await w.chat(d + '_' + h);
	await w.goes({ map: K('FROST_CAVERN') }, 'up to the mouth of the FROST CAVERN');
	await w.chat(K('FROST_CAVERN'));
	await w.goes({ map: K('FROST_CAVERN_1F') }, 'over the ice, and in');
	await w.chat(K('FROST_CAVERN_1F')); await w.chat(K('FROST_CAVERN_2F'));
	await w.goes({ map: top }, 'up the frozen steps');
	await w.speak(top, 'GruntCavern', 'the GRUNT before the cave');
	await w.loses(howls, free, 'MABLE');
	await w.closesIn(howls, free, 'MABLE and what howls up there');
	A(await w.has('abomasite'), 'ABOMASITE out of the snow');
	await w.chat(top); await w.chat(d);
});

leg('mamoswine', async w => {
	const r = K('ROUTE_17'), a = K('ANISTAR_CITY');
	await w.goes({ map: r }, 'the drift is gone: out to ROUTE 17');
	await w.cannot('walk through the snow', { map: a }, near(/ROUTE_17|ANISTAR/));
	await w.chat(r, /Mamoswine/);
	await w.gets(EV('DRIFTS_PLOUGHED'), () => w.talk(r, 'MamoswineWest'), 'up on MAMOSWINE and through the snow');
	A(w.at.map === r && w.at.x > 60, 'down again at the east end', w.where());
	await w.speak(r, 'MamoswineEast', 'back to DENDEMILLE on its back', { settle: { pick: [['Where to|DENDEMILLE', 'DENDEMILLE']] } });
	A(w.at.map === r && w.at.x < 20, 'down at the west end', w.where());
	await w.gets(EV('CORNER_PLOUGHED'), () => w.talk(r, 'MamoswineWest', { settle: { pick: [['Where to|CORNER', 'THE CORNER']] } }), 'by way of the corner in the north-east');
	await w.gets(SCENE('ROUTE_17', 'A_HEAP_OF_FUR'), { map: r, x: 43, y: 13 }, 'a heap of fur');
	await w.gets(SCENE('ROUTE_17', 'A_TREE_IN_THE_ROAD'), { map: r, x: 57, y: 9 }, 'a tree in the road');
	await w.goes({ map: a }, 'through the trench to ANISTAR CITY');
	await w.reload();
});

leg('olympia', async w => {
	const a = K('ANISTAR_CITY'), gym = a + '_GYM', stars = gym + '_STARS', evening = SCENE('ANISTAR_CITY', 'SERENA_AND_CHESNAUGHT_IN_THE_EVENING'), at = { map: a, x: 11, y: [14, 21] }, badge = 'FLAG_KALOS_BADGE_7';
	await w.loses(at, evening, 'SERENA in the evening');
	await w.gets(evening, at, 'SERENA in the evening, with CHESNAUGHT');
	await w.stood('SERENA: I saw MAMOSWINE', 'you look at SERENA, and she at you');
	await w.rest('ANISTAR_CITY');
	await w.choke('leave ANISTAR for ROUTE 18', { map: K('ROUTE_18') });
	await w.chat(a); for (const h of ['BOUTIQUE', 'HEALING_CAFE', 'CENTER_HOUSE', 'SUNDIAL_HOUSE', 'WEST_HOUSE', 'CENTER']) await w.chat(a + '_' + h);
	await w.goes({ map: gym }, "into OLYMPIA's gym");
	await w.gets(SCENE('ANISTAR_CITY_GYM', 'THE_CARPET_FALLS_AWAY'), { map: gym, x: 7, y: [7, 8] }, 'the carpet falls away');
	A(w.at.map === stars, 'among the stars', w.where());
	for (const who of ['Paschal', 'Harry', 'Arthur', 'Arachna', 'Melanie']) await w.speak(stars, who, who.toUpperCase() + ' among the stars');
	await w.chat(stars, /Olympia/);
	await w.loses(o => w.talk(stars, 'Olympia', { settle: o, max: 600 }), badge, 'OLYMPIA');
	await w.goes({ map: stars }, 'back among the stars');
	await w.gets(['#psychic', badge], () => w.talk(stars, 'Olympia', { max: 600 }), 'OLYMPIA beaten: the PSYCHIC BADGE');
	await w.gets(EV('BROADCAST_HEARD'), { map: a }, 'the broadcast: LYSANDRE speaks to KALOS');
	await w.stood('LYSANDRE: People of KALOS', 'you look at LYSANDRE, and he at you'); await w.stood('He drank coffee with us', 'and then at SERENA');
	await w.cannot('leave ANISTAR for ROUTE 18 after the badge', { map: K('ROUTE_18') }, near(/ANISTAR|ROUTE_18/));
	await w.reload(); await w.chat(a);
});

leg('labs', async w => {
	const cafe = K('LYSANDRE_LABS_CAFE'), one = K('LYSANDRE_LABS_B1F'), two = K('LYSANDRE_LABS_B2F'), three = K('LYSANDRE_LABS_B3F'), av = K('LUMIOSE_CITY_AUTUMNAL_AVENUE'), P = (m, n) => PLAYED('LYSANDRE_LABS_' + m, n), host = P('B1F', 'A_HOST_AT_HIS_DOOR'), buttons = P('B3F', 'TWO_BUTTONS');
	await w.flies('LUMIOSE CITY', K('LUMIOSE_CITY_SOUTH_BOULEVARD_EAST'));
	await w.goes({ map: cafe }, 'into the red café');
	await w.cannot('get behind the bookcase', { map: one }, near(/LYSANDRE_LABS/));
	await w.loses(o => w.talk(cafe, 'OrianeFight', { settle: o }), EV('BOOKCASE_OPEN'), 'ORIANE');
	await w.speak(cafe, 'BastienFight', 'BASTIEN, no longer so polite');
	await w.gets(EV('BOOKCASE_OPEN'), () => w.talk(cafe, 'OrianeFight'), 'ORIANE, and the bookcase slides aside');
	await w.chat(cafe);
	await w.loses({ map: one }, host, 'LYSANDRE at his door');
	await w.stood('LYSANDRE: Welcome', 'you look at LYSANDRE, and he at you');
	await w.closesIn({ map: one }, host, 'LYSANDRE at his door');
	await w.gets(SCENE('LYSANDRE_LABS_B1F', 'THE_ORANGE_VISOR'), { map: one, x: 15, y: [28, 29] }, 'ALIANA, and two heroes in masks');
	await w.gets(SCENE('LYSANDRE_LABS_B1F', 'PURPLE_AND_GREEN'), { map: one, x: 36, y: 29 }, 'CELOSIA and BRYONY before the beds');
	await w.stood('BRYONY, look who it is', 'you look at CELOSIA, and she at you');
	await w.cannot('take the lift without its key', { map: two }, near(/LYSANDRE_LABS/));
	await w.gets(EV('LIFT_UNLOCKED'), () => w.talk(one, 'MableLabs'), 'MABLE, and the key to the lift');
	await w.chat(one);
	await w.gets(P('B2F', 'THE_KING_IN_THE_CELL'), { map: two }, 'the king in the cell');
	await w.chat(two);
	await w.loses({ map: three }, buttons, 'XEROSIC');
	await w.gets(buttons, { map: three }, 'XEROSIC and his two buttons');
	await w.chat(three, null, { pick: [['Press the', 'x']] });
	await w.gets(EV('WEAPON_RISEN'), () => w.look(three, 11, 7), 'the blue button: it is the wrong one, as both are');
	await w.reload();
	await w.goes({ map: av }, 'up again and out of the café');
});

leg('hq', async w => {
	const t = K('GEOSENGE_TOWN'), hq = n => K('TEAM_FLARE_SECRET_HQ_' + n), [door, hall] = [hq('ENTRANCE'), hq('CORRIDOR')], S = n => SCENE('TEAM_FLARE_SECRET_HQ_' + n[0], n[1]);
	await w.flies('GEOSENGE TOWN', t);
	await w.page.evaluate(() => window.__feet.frame(90)); await w.settle(); await w.state();
	A(await w.knows(PLAYED('GEOSENGE_TOWN', 'TALLER_THAN_THE_ROOFS')), 'the crystal flower breaks through the street', w.says.slice(-6));
	A(w.at.x === 25 && w.at.y === 11, 'and you have run to where the whole of it can be seen', w.where());
	await w.rest('GEOSENGE_TOWN');
	await w.chat(t);
	await w.goes({ map: door }, 'the stone has slid aside: in by the door in the hill');
	const pairs = [['ENTRANCE', 'THE_MAN_BEFORE_THE_LIFT', door, [5, 10], 6, 'LIFT_CLEARED', 'the man before the lift'], ['CORRIDOR', 'FIRST_PAIR_CHESNAUGHT', hall, 7, [8, 11], 'FIRST_PAIR_BEATEN', 'the first pair, beside SERENA'], ['CORRIDOR', 'SECOND_PAIR_CHESNAUGHT', hall, 24, [14, 17], 'SECOND_PAIR_BEATEN', 'the second pair'], ['CORRIDOR', 'FOUR_NUMBERS', hall, 28, [14, 17], 'CODE_CRACKED', 'four numbers for a steel door'], ['CORRIDOR', 'THIRD_PAIR_CHESNAUGHT', hall, [41, 43], 10, 'THIRD_PAIR_BEATEN', 'the third pair, at the last step']];
	for (const [part, title, map, x, y, ev, what] of pairs) {
		const goal = { map, x, y };
		if (/lift$|third/.test(what)) await w.loses(goal, EV(ev), what);
		if (/first pair/.test(what)) await w.closesIn(goal, EV(ev), what); else await w.gets([EV(ev), S([part, title])], goal, what);
	}
	await w.chat(hall); await w.chat(hq('WEST_LAB')); await w.chat(hq('EAST_LAB'));
	await w.reload();
});

leg('climax', async w => {
	const t = K('GEOSENGE_TOWN'), b = K('TEAM_FLARE_SECRET_HQ_BASEMENT'), last = SCENE('TEAM_FLARE_SECRET_HQ_BASEMENT', 'THE_LAST_OF_LYSANDRE'), over = [last, EV('WEAPON_STOPPED')], he = { map: b, x: 15, y: 13 };
	await w.goes({ map: b }, 'down to the root of the flower');
	for (const who of ['Bryony', 'Celosia', 'Aliana', 'Mable']) await w.speak(b, who + 'Basement', who.toUpperCase() + ' once more');
	await w.loses({ map: b, x: 12, y: [8, 12] }, EV('XERNEAS_WOKEN'), 'XERNEAS');
	await w.stood('XERNEAS has stepped out', 'XERNEAS stands before you, and looks at you');
	await w.closesIn({ map: b, x: 12, y: [8, 12] }, EV('XERNEAS_WOKEN'), 'XERNEAS out of the white tree');
	await w.loses(he, last, 'the last of LYSANDRE');
	await w.closesIn(he, EV('WEAPON_STOPPED'), 'the last of LYSANDRE');
	A(w.at.map === t && over.length === 2 && await w.knows(last), 'out under the open sky of GEOSENGE', w.where());
	await w.gets(SCENE('GEOSENGE_TOWN', 'UNDER_THE_OPEN_SKY'), { map: t, x: 22, y: 8 }, 'everybody breathes');
	await w.cannot('go back into the hill', { map: K('TEAM_FLARE_SECRET_HQ_ENTRANCE') }, near(/GEOSENGE|FLARE/));
	await w.reload(); await w.chat(t);
	await w.flies('ANISTAR CITY', K('ANISTAR_CITY')); await w.chat(K('ANISTAR_CITY'));
	await w.goes({ map: K('ROUTE_18') }, 'and ANISTAR lets you out to ROUTE 18');
	await w.goes({ map: K('ANISTAR_CITY_ROUTE_18_GATE') }, 'back to the gate');
});

walk({ n: 3, port: 9964 });
