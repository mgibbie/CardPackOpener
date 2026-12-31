// kalos_walk_4_test.mjs — KALOS walked in the running game, with real key presses: from the gate of ANISTAR to the League, DIANTHA
// and the parade, and what opens after it: the other of the two at GEOSENGE, ZYGARDE, DIANCIE, VOLCANION, the train to KILOUDE, the
// MAISON, the SAFARI, LOOKER, and the ship back to KANTO. Every scene begins and ends, every road is shut until the fight
// before it is won (also when the game was closed right there), a lost fight is still to do, and nobody can be left standing.
// It starts from fixtures/kalos_walk_3.json. How to run a part of it: kalos_walk_lib.mjs.
// Covers the places of tools/regions/KALOS as they play (the last of four walks), regions_extra.json, sailings.js, flydata.js.
import { A, K, EV, SCENE, leg, walk } from './kalos_walk_lib.mjs';

const PLAYED = (map, n) => `FLAG_KALOS_SCENE_${map}_${n}`;   // (a scene that begins when you come in, or when you talk to somebody)
const near = re => ({ limit: m => re.test(m) });   // only by these maps: every way round in the whole region is walked once for each choke, not each time it is tried
const ASIDE = /^(AZ: (\.\.\. It is you|Three thousand years\. I looked)|SEDNA: (EMMA|Everybody asks|Is there bread))/;   // meant for FLOETTE above, and for EMMA beside you
const NO = q => ({ settle: { pick: [[q, 'x']] } });   // (X says no; without it every question is answered yes)

leg('route18', async w => {
	const r = K('ROUTE_18'), t = n => K('TERMINUS_CAVE_' + n);
	await w.goes({ map: r }, 'out to ROUTE 18');
	await w.chat(r); await w.chat(r + '_INVERSE_HOUSE');
	await w.goes({ map: t('B2F') }, 'down into the old mine');
	await w.cannot('get to the bottom of the mine yet', { map: t('B3F') }, near(/TERMINUS/));
	await w.speak(t('B2F'), 'Coralie', 'CORALIE, who bars it, can be asked why');
	for (const m of ['2F_RIGHT', '1F', '2F_LEFT', 'B1F', 'B2F']) await w.chat(t(m));
});

leg('couriway', async w => {
	const c = K('COURIWAY_TOWN'), step = { map: c, x: 28, y: [23, 26] }, talk = EV('COURIWAY_BRIDGE_TALK');
	await w.loses(step, talk, 'SYCAMORE on the bridge');
	await w.stood('LYSANDRE was my friend', 'you look at SYCAMORE, and he at you');
	await w.rest('COURIWAY_TOWN');
	await w.closesIn(step, talk, 'SYCAMORE on the bridge');
	await w.gets(EV('COURIWAY_QUIZ_WON'), () => w.talk(c + '_HOTEL_COURIWAY', 'GentlemanQuiz', { settle: { pick: [['never hurt', 'The water']] } }), 'what falls all day');
	await w.gets(EV('STARTER_GUESSED'), () => w.talk(c + '_SOUTH_HOUSE', 'OldWomanStarter', { settle: { pick: [['Which one', 'FROAKIE']] } }), 'the first one from the box');
	await w.chat(c); for (const h of ['HOTEL_COURIWAY', 'HOTEL_COURIWAY_2F', 'SOUTH_HOUSE', 'CENTER']) await w.chat(c + '_' + h); await w.chat(K('COURIWAY_STATION'));
});

leg('bridge', async w => {
	const r = K('ROUTE_19'), sb = K('SNOWBELLE_CITY'), who = () => w.battles.filter(b => b.trainer).at(-1)?.name;
	const three = [['SHAUNA', 41, 'SHAUNA_ON_THE_BRIDGE'], ['TIERNO', 33, 'TIERNO_ON_THE_BRIDGE'], ['TREVOR', 26, 'THREE_FRIENDS_BEATEN']];
	await w.goes({ map: r, x: 44, y: [7, 8] }, 'over the marsh of ROUTE 19 to the long bridge');
	await w.reload();
	for (const [name, x, ev] of three) {   // whoever would get over to SNOWBELLE has to fight each of them: a lost fight, and it is all still to do
		await w.loses({ map: sb }, EV(ev), `the way over the bridge leads to ${name}`); A(who()?.includes(name), `it was ${name}`, who());
		if (name === 'SHAUNA') { await w.stood('We heard about GEOSENGE', 'you look at SHAUNA, and she at you'); await w.closesIn({ map: sb }, EV(ev), 'SHAUNA on the bridge'); } else { await w.stood({ TIERNO: 'Feel how the planks', TREVOR: 'my pages are wet' }[name], `you look at ${name}, and he at you`); await w.gets(EV(ev), { map: r, x, y: [7, 8] }, name + ' on the bridge'); }
	}
	A(await w.has('hm7'), 'the HM for WATERFALL from them');
	await w.chat(r);
	await w.goes({ map: sb }, 'into the snow of SNOWBELLE CITY');
	await w.reload();
});

leg('woods', async w => {
	const sb = K('SNOWBELLE_CITY'), v = K('POKEMON_VILLAGE'), gym = sb + '_GYM', met = EV('WULFRIC_MET');
	await w.rest('SNOWBELLE_CITY');
	await w.choke("get into the gym while its leader is away", { map: gym });
	await w.cannot('leave SNOWBELLE for ROUTE 21', { map: K('ROUTE_21') }, near(/SNOWBELLE|ROUTE_21/));
	await w.chat(sb); for (const h of ['BOUTIQUE', 'NORTH_HOUSE', 'NORTH_HOUSE_2F', 'SOUTH_WEST_HOUSE', 'NORTH_WEST_HOUSE', 'CENTER']) await w.chat(sb + '_' + h);
	await w.goes({ map: K('ROUTE_20') }, 'into the WINDING WOODS');
	await w.chat(K('ROUTE_20'));
	await w.goes({ map: v }, 'out of the woods, to a village without a house');
	await w.cannot('get into the cave of the village', { map: K('UNKNOWN_DUNGEON') }, near(/VILLAGE|UNKNOWN/));
	await w.gets(met, () => w.talk(v, 'Wulfric'), 'WULFRIC among his friends');
	await w.chat(v); await w.chat(v + '_HUT');
	await w.reload();
});

leg('wulfric', async w => {
	const sb = K('SNOWBELLE_CITY'), gym = sb + '_GYM', badge = 'FLAG_KALOS_BADGE_8', he = o => w.talk(gym, 'Wulfric', { max: 600, ...o });
	await w.goes({ map: sb }, 'back through the woods');
	await w.choke('leave SNOWBELLE for ROUTE 21 without the badge', { map: K('ROUTE_21') });
	await w.goes({ map: gym }, 'into the gym: somebody is at home again');
	for (const [n, x, y] of [['BLUE', 8, 27], ['GOLD', 5, 19], ['PINK', 22, 12], ['GREEN', 5, 12]]) {
		await w.cannot(`get up to WULFRIC before the ${n.toLowerCase()} floors have turned`, { map: gym, x: 13, y: 5 }, near(/SNOWBELLE_CITY_GYM/));
		await w.gets(EV(n + '_FLOOR_TURNED'), () => w.look(gym, x, y), `the ${n.toLowerCase()} floors turn`); await w.shot('ice_' + n.toLowerCase());
	}
	await w.loses(o => he({ settle: o }), badge, 'WULFRIC');
	await w.badge(gym, 'Wulfric', 8, 'iceberg', 'WULFRIC');
	await w.chat(gym, /Shannon|SwitchPink/);   // (with all four turned you only get back to those two by the yellow switch; kalos_story_test shows that nobody is ever locked in)
	await w.goes({ map: K('ROUTE_21') }, 'the west gate lets you out to ROUTE 21');
	await w.chat(K('ROUTE_21')); await w.chat(K('ROUTE_21_DRACO_TUTORS_HOUSE'));
});

leg('early', async w => {   // what opens with the League, tried just before it
	const st = K('LUMIOSE_STATION');
	await w.flies('KILOUDE CITY', K('KILOUDE_CITY'), true);
	await w.flies('SHALOUR CITY', K('SHALOUR_CITY')); await w.goes({ map: K('REFLECTION_CAVE_B3F') }, 'down to the deepest floor of the REFLECTION CAVE');
	A(await w.page.evaluate(() => !window.__ow.npcs.list.some(n => /Diancie/i.test(n.ev?.local_id || ''))), 'and nobody sits there yet');
	await w.flies('LUMIOSE CITY', K('LUMIOSE_CITY_SOUTH_BOULEVARD_EAST')); await w.goes({ map: st }, 'to the station');
	await w.choke('get to a train for KILOUDE', { map: K('KILOUDE_CITY_STATION') }, near(/LUMIOSE_STATION|KILOUDE/));
	await w.cannot('get to the floor that is on no plan', { map: K('LYSANDRE_LABS_HIDDEN_FLOOR') }, near(/LYSANDRE|MAGENTA|LUMIOSE_(CITY|STATION)/));
	await w.goes({ map: K('LUMIOSE_CITY_NORTH_BOULEVARD_WEST') }, 'out into the street'); await w.reload();
});

leg('victory', async w => {
	await w.flies('SNOWBELLE CITY', K('SNOWBELLE_CITY'));
	const v = n => K('VICTORY_ROAD_' + n), up = { map: v('ROOM_3') }, won = EV('LEDGE_FIGHT_WON');
	await w.goes({ map: v('GATE') }, 'over the hill of ROUTE 21 to the gate house');
	await w.gets(SCENE('VICTORY_ROAD_GATE', 'THE_EIGHT_LIGHTS'), { map: v('GATE'), x: 8, y: 3 }, 'eight lights'); await w.shot('eight_lights');
	await w.chat(v('GATE'));
	await w.goes({ map: v('ROOM_1') }, 'up the stairs'); await w.chat(v('ROOM_1'));
	await w.goes({ map: v('OUTSIDE_WEST') }, 'out on the west side'); await w.chat(v('OUTSIDE_WEST'));
	await w.goes({ map: v('ROOM_2') }, 'the second cave'); await w.chat(v('ROOM_2'));
	await w.goes({ map: v('OUTSIDE_EAST'), x: 13, y: 12 }, 'out on the ledge, by everybody who stands there');
	await w.loses(up, won, 'the only way on leads by SERENA, on the ledge');
	await w.stood('I knew your steps', 'you look at SERENA, and she at you');
	await w.goes({ map: v('OUTSIDE_EAST'), x: 13, y: 12 }, 'up there again'); await w.closesIn(up, won, 'SERENA on the ledge');
	await w.chat(v('OUTSIDE_EAST'));
	await w.goes(up, 'on into the third cave'); await w.chat(v('ROOM_3')); await w.chat(v('OUTSIDE_FAR_EAST')); await w.chat(v('ROOM_4'));
	await w.goes({ map: K('POKEMON_LEAGUE') }, 'out before the POKéMON LEAGUE');
	await w.reload();
});

leg('league', async w => {
	const l = K('POKEMON_LEAGUE'), hall = l + '_HALL', four = [['BLAZING', 'MALVA'], ['FLOOD', 'SIEBOLD'], ['IRONWORKS', 'WIKSTROM'], ['DRAGONMARK', 'DRASNA']];
	await w.rest('POKEMON_LEAGUE'); await w.chat(l); await w.chat(l + '_CENTER');
	await w.goes({ map: hall }, 'into the hall of the four seals'); await w.chat(hall);
	for (const [room, name] of four) {
		await w.cannot(`get to DIANTHA before ${name} is beaten`, { map: l + '_RADIANT_CHAMBER' }, near(/LEAGUE_(HALL|RADIANT)/));
		const m = `${l}_${room}_CHAMBER`, key = `trainer_beaten_KALOS_POKEMON_LEAGUE_${room}_CHAMBER_${name}`, he = o => w.talk(m, name[0] + name.slice(1).toLowerCase(), { max: 600, ...o });
		if (name === 'MALVA') await w.loses(o => he({ settle: o }), key, name);
		await w.gets(key, he, `${name} beaten: a seal burns`); await w.shot('seal_' + name.toLowerCase());
	}
	await w.gets(PLAYED('POKEMON_LEAGUE_HALL', 'THE_FIFTH_DOOR'), { map: hall }, 'the fifth door opens'); await w.shot('fifth_door');
	await w.reload();
});

leg('champion', async w => {
	const l = K('POKEMON_LEAGUE'), room = l + '_RADIANT_CHAMBER', done = EV('KALOS_CHAMPION'), she = o => w.talk(room, 'Diantha', { max: 600, ...o }), plaza = K('LUMIOSE_CITY_CENTRICO_PLAZA');
	await w.cannot('get into the last room before her', { map: l + '_HALL_OF_FAME' }, near(/LEAGUE/));
	await w.loses(o => she({ settle: o }), done, 'DIANTHA');
	await w.closesIn(she, done, 'DIANTHA');
	A(await w.knows(PLAYED('POKEMON_LEAGUE_HALL_OF_FAME', 'THE_NAMES_OF_KALOS')), 'the names of KALOS', w.says.slice(-6));
	A(await w.knows(PLAYED('LUMIOSE_CITY_CENTRICO_PLAZA', 'THE_PARADE')) && w.at.map === plaza, 'the parade', w.where()); await w.shot('parade');
	await w.reload();
});

leg('parade', async w => {
	const plaza = K('LUMIOSE_CITY_CENTRICO_PLAZA'), over = EV('PARADE_OVER'), az = o => w.talk(plaza, 'AzParade', o);
	w.aside = ASIDE;
	await w.chat(plaza, /AzParade/);
	await w.closesIn(az, over, 'AZ asks what a trainer is', { win: 'defeat' });
	A(w.at.map === K('VANIVILLE_TOWN_GRACES_HOUSE_2F'), 'and you wake in your own bed, whether you won or lost', w.where());
	await w.gets(PLAYED('VANIVILLE_TOWN_GRACES_HOUSE', 'THE_MORNING_AFTER'), { map: K('VANIVILLE_TOWN_GRACES_HOUSE') }, 'the morning after');
	await w.stood('No bird today', 'you look at GRACE, and she at you');
	await w.reload();
	await w.goes({ map: K('VANIVILLE_TOWN') }, 'out of the door');
	await w.chat(K('VANIVILLE_TOWN'));
});

leg('legends', async w => {
	const gone = (map, who) => `FLAG_KALOS_GONE_${map}_${who}`, last = () => w.battles.at(-1), g = K('GEOSENGE_TOWN');
	const meets = async (map, who, name, word) => {   // it stands and waits: a fight as with a boss, and afterwards it is gone, also after closing the game
		const flag = gone(map, name);
		await w.gets(flag, () => w.talk(K(map), who, { max: 600 }), word); const b = last();
		A(b && !b.trainer && b.foes[0][0] === name.toLowerCase() && b.foes[0][1] >= b.lead, `${name} at the level of your best or above`, b);
	};
	await w.flies('GEOSENGE TOWN', g); await w.goes({ map: g, x: 25, y: 13 }, 'to the scar in the middle of GEOSENGE'); await w.shot('other_of_the_two');
	const other = (await w.knows(EV('YVELTAL_WOKEN'))) ? 'XERNEAS' : 'YVELTAL';
	await meets('GEOSENGE_TOWN', other[0] + other.slice(1).toLowerCase(), other, `${other}, the other of the two`); await w.reload();
	A((await w.look(g, 21, 13)).ok, 'the planks over the scar are read', w.where());
	await w.chat(g);
	await w.flies('SHALOUR CITY', K('SHALOUR_CITY')); await w.goes({ map: K('REFLECTION_CAVE_B3F') }, 'down to the deepest floor of the REFLECTION CAVE'); await w.shot('diancie');
	await meets('REFLECTION_CAVE_B3F', 'Diancie', 'DIANCIE', 'DIANCIE among her guards'); await w.chat(K('REFLECTION_CAVE_B3F'));
	await w.goes({ map: K('KALOS_POWER_PLANT_REACTOR') }, 'to the reactor of the POWER PLANT'); await w.shot('volcanion');
	await meets('KALOS_POWER_PLANT_REACTOR', 'Volcanion', 'VOLCANION', 'VOLCANION on the bridge'); await w.chat(K('KALOS_POWER_PLANT_REACTOR'));
	await w.goes({ map: K('ROUTE_13') }, 'out again'); await w.flies('COURIWAY TOWN', K('COURIWAY_TOWN')); await w.goes({ map: K('TERMINUS_CAVE_B3F') }, 'CORALIE steps aside: down to the bottom of the mine'); await w.shot('zygarde');
	await meets('TERMINUS_CAVE_B3F', 'Zygarde', 'ZYGARDE', 'ZYGARDE'); await w.chat(K('TERMINUS_CAVE_B2F')); await w.reload();
});

leg('caves', async w => {
	const u = K('UNKNOWN_DUNGEON'), den = K('SEA_SPIRITS_DEN'), last = () => w.battles.at(-1);
	await w.flies('SNOWBELLE CITY', K('SNOWBELLE_CITY'));
	await w.goes({ map: u }, 'into the cave of the village'); A(await w.knows(PLAYED('UNKNOWN_DUNGEON', 'SOMETHING_IN_THE_HEAD')), 'something in the head', w.says.slice(-3));
	await w.gets(EV('CAVE_GUEST_GONE'), { map: u, x: [8, 9], y: 12 }, 'the voice in the dark'); A(last()?.foes[0][0] === 'kaijupiter', 'the guest of the cave', last()); await w.shot('unknown_dungeon');
	await w.gets('FLAG_KALOS_ITEM_UNKNOWN_DUNGEON_MEWTWONITEX', () => w.talk(u, 'BallMewtwonitex'), 'the first stone');
	await w.gets('FLAG_KALOS_ITEM_UNKNOWN_DUNGEON_MEWTWONITEY', () => w.talk(u, 'BallMewtwonitey'), 'and the second'); await w.chat(u);
	await w.flies('SHALOUR CITY', K('SHALOUR_CITY')); await w.goes({ map: den }, 'into the den of the north islet');
	await w.gets(EV('SINGER_MET'), { map: den, x: 8, y: 8 }, 'the singer in the pool'); A(last()?.foes[0][0] === 'mermeidon', 'who sang', last()); await w.chat(den); await w.chat(K('AZURE_BAY'));
	await w.reload();
});

leg('train', async w => {
	const st = K('LUMIOSE_STATION'), city = K('KILOUDE_CITY'), pass = EV('TMV_PASS');
	await w.flies('LUMIOSE CITY', K('LUMIOSE_CITY_SOUTH_BOULEVARD_EAST'));
	await w.goes({ map: st }, 'to the station'); A(await w.knows(pass), 'the first pass, from SYCAMORE and his two', w.says.slice(-4)); await w.shot('station');
	await w.chat(st);
	await w.goes({ map: city + '_STATION' }, 'through the gates and into the train'); await w.chat(city + '_STATION', null, { pick: [['.', 'traveller']] });
	await w.goes({ map: city }, 'out into KILOUDE CITY'); await w.shot('kiloude');
	await w.rest('KILOUDE_CITY'); await w.chat(city); for (const h of ['CENTER', 'CENTER_HOUSE', 'NORTH_WEST_HOUSE', 'SOUTH_EAST_HOUSE', 'SOUTH_HOUSE']) await w.chat(city + '_' + h);
	await w.reload();
});

leg('maison', async w => {
	const m = K('BATTLE_MAISON'), stage = m + '_STAGE', city = K('KILOUDE_CITY'), carpet = { map: stage, x: [7, 9], y: 9 }, fights = () => w.battles.filter(b => b.map === stage).length;
	await w.goes({ map: m }, 'into the BATTLE MAISON'); await w.chat(m, /Noble|Garcon(Doubles|Triples)/);
	const rounds = [['NobleMSingles', 'NITA'], ['GarconDoubles', 'EVELYN'], ['GarconTriples', 'DANA'], ['NobleMRotation', 'MORGAN']];
	for (const [clerk, sister] of rounds) {
		const n = fights(), on = EV('MAISON_' + { NITA: 'SINGLES', EVELYN: 'DOUBLES', DANA: 'TRIPLES', MORGAN: 'ROTATION' }[sister]);
		await w.gets(on, () => w.talk(m, clerk), `${sister}: up the carpet`);
		if (sister === 'NITA') { await w.loses(carpet, EV('NITA_DONE'), 'NITA on her stage'); await w.goes({ map: m }, 'back into the hall'); if (!(await w.knows(on))) await w.speak(m, clerk, 'asked again'); await w.closesIn(carpet, EV('NITA_DONE'), 'NITA on her stage'); }
		else { await w.gets(EV(sister + '_DONE'), carpet, `${sister}, after two others`); A(fights() - n === 3, 'three fights', fights() - n); }
		A(!(await w.knows(on)), 'the round is over'); await w.shot('stage_' + sister.toLowerCase());
	}
	for (const [clerk, sister] of rounds) { await w.speak(m, clerk, `${sister}'s grand round`); await w.gets(EV(sister + '_BOWED'), carpet, `${sister} bows`); }
	await w.speak(m, 'NobleFFriends', 'the round for friends'); const n = fights(); await w.goes(carpet, 'up with a friend', { until: () => fights() > n }).catch(() => { }); A(fights() > n, 'a round with SHAUNA', w.says.slice(-4));
	await w.chat(m);
	await w.gets(EV('ABSOLITE_GIVEN'), () => w.talk(city, 'SerenaNorth', { max: 600 }), 'SERENA at the north end'); await w.stood('SERENA', 'you look at her, and she at you').catch(() => { });
	await w.reload(); await w.chat(city, /Serena/);
	await w.speak(city, 'SerenaDaily', 'and once a day again');
});

leg('safari', async w => {
	const hut = K('FRIEND_SAFARI_HUT'), meadow = n => K(`FRIEND_SAFARI_${n}_MEADOW`);
	await w.goes({ map: hut }, 'to the hut of the FRIEND SAFARI'); await w.chat(hut); await w.shot('safari_hut');
	const all = ['FIRE', 'SHADE', 'NORMAL', 'WATER', 'GRASS', 'ELECTRIC', 'ICE', 'FIGHTING', 'POISON', 'EARTH', 'FLYING', 'PSYCHIC', 'BUG', 'ROCK', 'GHOST', 'DRAGON', 'STEEL', 'FAIRY'];
	for (const n of process.env.ALL ? all : all.slice(0, 2)) { await w.goes({ map: meadow(n) }, `out to the ${n} meadow`); await w.chat(meadow(n)); await w.shot('meadow_' + n.toLowerCase()); }
	await w.goes({ map: K('KILOUDE_CITY') }, 'back to KILOUDE');
	await w.flies('ANISTAR CITY', K('ANISTAR_CITY'));
	await w.gets(EV('RING_STRONGER'), () => w.talk(K('ANISTAR_CITY'), 'Gurkinn'), 'what the SUNDIAL gives'); await w.shot('sundial'); await w.chat(K('ANISTAR_CITY'));
	await w.reload();
});

leg('looker', async w => {
	const l = n => K('LUMIOSE_CITY_' + n), bureau = l('ROUGE_PLAZA_LOOKER_BUREAU'), alley = { map: l('SOUTH_BOULEVARD_WEST'), x: [29, 32], y: 7 };
	await w.flies('LUMIOSE CITY', l('SOUTH_BOULEVARD_EAST')); await w.settle(); A(await w.knows(EV('LOOKER_CALLS')), 'a call as you come into the city', w.says.slice(-3));
	await w.speak(l('ROUGE_PLAZA'), 'MelchiorSushiDoor', 'MELCHIOR before his restaurant'); await w.chat(l('ROUGE_PLAZA'));
	await w.goes({ map: bureau }, 'to the bureau'); A(await w.knows(EV('BUREAU_MET')), 'LOOKER in his bureau', w.says.slice(-3)); await w.shot('bureau');
	for (const [n, map] of [['TOWER', K('PRISM_TOWER_1F')], ['HERBORISTE', l('VERNAL_AVENUE_HERBORISTE')], ['MUSEUM', K('LUMIOSE_MUSEUM_1F')], ['HOTEL', K('HOTEL_RICHISSIME_LOBBY')], ['CENTER', l('NORTH_BOULEVARD_EAST_CENTER')]])
		await w.gets(EV('TICKET_' + n), () => w.talk(map, 'TourGuideTicket'), `the ticket of the ${n.toLowerCase()}`);
	await w.gets(EV('CASE_ONE_CLOSED'), () => w.talk(bureau, 'LookerBureau'), 'five tickets: the first case');
	await w.loses(alley, EV('CASE_TWO_CLOSED'), 'the girl in the alley'); await w.closesIn(alley, EV('CASE_TWO_CLOSED'), 'the girl in the alley'); await w.shot('alley');
	await w.reload();
});

leg('cases', async w => {
	w.aside = ASIDE;
	const l = n => K('LUMIOSE_CITY_' + n), bureau = l('ROUGE_PLAZA_LOOKER_BUREAU'), st = K('LUMIOSE_STATION'), hotel = K('HOTEL_RICHISSIME_LOBBY'), won = (m, n) => `trainer_beaten_KALOS_${m}_${n}`;
	await w.gets(EV('THIRD_CASE_TOLD'), { map: bureau }, 'three at one table: the third case'); await w.chat(bureau, /Emma/);
	for (const n of ['Nix', 'Eris']) await w.speak(st, n + 'Station', n.toUpperCase() + ' of the gang', { max: 600 });
	await w.gets(EV('CASE_THREE_CLOSED'), () => w.talk(st, 'SednaHead', { max: 600 }), 'bread from yesterday');  await w.shot('gang'); await w.chat(st);
	await w.gets(EV('FOURTH_CASE_TOLD'), { map: bureau }, 'a name on a wall: the fourth case');
	await w.gets(PLAYED('LUMIOSE_MUSEUM_3F', 'THE_WET_PAINT'), { map: K('LUMIOSE_MUSEUM_3F') }, 'the wet paint');
	await w.gets(EV('WALL_GUARD_UNMASKED'), () => w.talk(K('LUMIOSE_MUSEUM_3F'), 'GuardFalse', { max: 600 }), 'the guard without a shadow'); await w.shot('wet_paint'); await w.chat(K('LUMIOSE_MUSEUM_3F'));
	await w.speak(hotel, 'ChalmersButler', 'CHALMERS, the butler', { max: 600 }); await w.gets(EV('CASE_FOUR_CLOSED'), () => w.talk(hotel, 'ForeignLadyFalse', { max: 600 }), 'a lady who smells of paint'); await w.shot('lady'); await w.chat(hotel);
	await w.gets(EV('FIFTH_CASE_TOLD'), { map: bureau }, 'the empty bed: the fifth case');
	await w.cannot('get to the floor that is on no plan', { map: K('LYSANDRE_LABS_HIDDEN_FLOOR') }, near(/LYSANDRE|MAGENTA/));
	await w.gets(EV('HIDDEN_LIFT_OPEN'), () => w.talk(K('HOTEL_RICHISSIME_5F'), 'MalvaHotel', { max: 600 }), 'the woman in red glasses');
	await w.reload();
});

leg('emma', async w => {
	const h = K('LYSANDRE_LABS_HIDDEN_FLOOR'), five = EV('CASE_FIVE_CLOSED'), step = { map: h, x: [10, 17], y: 9 }, bureau = K('LUMIOSE_CITY_ROUGE_PLAZA_LOOKER_BUREAU');
	await w.goes({ map: h }, 'down the lift to the right');
	// (JUSTUS and NIX once stood behind the row of tiles that begins the scene: nobody could meet them)
	for (const g of ['Justus', 'Nix']) await w.gets('trainer_beaten_KALOS_LYSANDRE_LABS_HIDDEN_FLOOR_' + (g === 'Nix' ? 'NIX_LAB' : 'JUSTUS_NECK'), () => w.talk(h, g), g.toUpperCase() + ' stands before EMMA, and can be fought');
	await w.chat(h, /Essentia|Xerosic|EmmaL|ReadNotes[ABC]|ReadStand/); await w.reload();
	await w.loses(step, five, 'wake up, EMMA'); await w.goes({ map: h }, 'down there again');
	await w.closesIn(step, five, 'wake up, EMMA'); await w.shot('emma_awake'); await w.chat(h);
	await w.gets(EV('XEROSIC_SWEEPS'), () => w.talk(bureau, 'EmmaDaily', { max: 600 }), 'EMMA, awake, in her own bureau'); await w.shot('emma_bureau'); await w.chat(bureau);
	await w.gets('trainer_beaten_KALOS_LYSANDRE_LABS_HIDDEN_FLOOR_XEROSIC_LATER', () => w.talk(h, 'XerosicLater', { max: 600 }), 'XEROSIC sweeps up');
	await w.reload();
});

leg('home', async w => {
	await w.goes({ map: K('LUMIOSE_CITY_MAGENTA_PLAZA') }, 'up into the daylight');
	await w.flies('VANIVILLE TOWN', K('VANIVILLE_TOWN'));
	await w.sail([12, 7], 'Vermilion', 'the captain takes you back to KANTO'); A(!/KALOS/.test(w.at.map), 'in KANTO', w.where());
	await w.reload();
	await w.sail([32, 12], 'Vaniville', 'and to KALOS again whenever you like'); A(w.at.map === K('VANIVILLE_TOWN'), 'at VANIVILLE', w.where());
});

walk({ n: 4, port: 9946, end: true });
