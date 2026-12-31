// kalos_walk_2_test.mjs — KALOS walked in the running game, with real key presses: from the rocks above CYLLAGE to CLEMONT's
// badge and the red café in LUMIOSE CITY. Every scene begins and ends, every road is shut until the fight before it is won
// (also when the game was closed right there), a lost fight is still to do, and nobody can be left standing.
// It starts from fixtures/kalos_walk_1.json. How to run a part of it: kalos_walk_lib.mjs.
// Covers the places of tools/regions/KALOS as they play (the second of four walks), regions_extra.json, flydata.js.
import { A, K, EV, SCENE, leg, walk } from './kalos_walk_lib.mjs';

const PLAYED = (map, n) => `FLAG_KALOS_SCENE_${map}_${n}`;   // (a scene that begins when you come in, or when you talk to somebody)

const near = re => ({ limit: m => re.test(m) });   // only by these maps: every way round in the whole region is walked once for each choke, not each time it is tried

leg('geosenge', async w => {
	const g = 'GEOSENGE_TOWN', t = K(g);
	await w.goes({ map: t }, 'past the long stones of ROUTE 10 to GEOSENGE');
	await w.chat(K('ROUTE_10'));
	await w.gets(EV('RED_SUIT_GONE'), { map: t, x: 12, y: 8 }, 'a red suit runs off between the houses');
	await w.speak(t, 'GruntLane', 'and the one he left in the lane');
	await w.rest(g);
	const met = EV('KORRINA_MET'), east = { map: t, x: 41, y: 13 };   // (three HIKERS sit across the way out until she has rolled up)
	await w.loses(east, met, 'KORRINA and her two LUCARIO');
	await w.stood('Fight us, both of them', 'you look at KORRINA, and she at you');
	await w.company('Fight us, both of them', 3, 'her two LUCARIO beside her');
	await w.closesIn(east, met, 'KORRINA before the three HIKERS');
	await w.chat(t); for (const r of ['HOTEL_MARINE_SNOW', 'HOTEL_MARINE_SNOW_2F', 'WEST_CABIN', 'STONE_HOUSE', 'SOUTH_HOUSE', 'CENTER']) await w.chat(K(g + '_' + r));
	await w.reload();
});

leg('mirror', async w => {
	const cave = 'REFLECTION_CAVE_';
	await w.gets(SCENE('ROUTE_11', 'A_CALL_ABOUT_BONDS'), { map: K('ROUTE_11'), x: 3, y: 19 }, 'the professor calls on ROUTE 11');
	await w.stood('SYCAMORE: They study', 'you look at the blue SYCAMORE, and he at you');
	await w.chat(K('ROUTE_11'));
	await w.gets(EV('TIERNO_DANCED'), () => w.talk(K(cave + 'B1F'), 'TiernoMirror'), 'TIERNO dances before the mirror');
	for (const f of ['1F', 'B1F', 'B2F']) await w.chat(K(cave + f));
	await w.goes({ map: K('SHALOUR_CITY') }, 'out of the cave of mirrors to SHALOUR CITY');
	await w.chat(K('SHALOUR_CITY'), /Leopold|Beach$/); for (const r of ['EAST_HOUSE', 'WEST_HOUSE', 'NEXT_WEST_HOUSE', 'BERRY_TRADERS_HOUSE', 'CENTER']) await w.chat(K('SHALOUR_CITY_' + r));
});

leg('tower', async w => {
	await w.rest('SHALOUR_CITY');
	const s = K('SHALOUR_CITY'), t = 'TOWER_OF_MASTERY', hall = K(t + '_1F'), done = EV('TOWER_FIGHT_WON'), serena = o => w.talk(hall, 'SerenaHall', { settle: o });
	await w.choke('get into the gym of SHALOUR before the tower', { map: s + '_GYM' });
	await w.choke('leave SHALOUR for the east without the badge', { map: K('ROUTE_12') });
	await w.goes({ map: K(t) }, 'over the sand to the TOWER OF MASTERY');
	await w.gets(EV('RING_PROMISED'), { map: hall }, 'one ring for five');
	await w.company('Then it is .* or SERENA', 2, 'the friends about you in the hall');
	await w.chat(K(t)); await w.chat(hall, /SerenaHall/); for (const f of ['2F', '3F', '4F']) await w.chat(K(t + '_' + f));
	await w.choke('get into the gym before SERENA was fought', { map: s + '_GYM' });
	await w.loses(serena, done, 'SERENA in the tower');
	await w.closesIn(serena, done, 'the fight for the ring');
	await w.chat(K(t + '_ROOF'));
	await w.reload();
});

leg('korrina', async w => {
	const s = K('SHALOUR_CITY'), gym = s + '_GYM', korrina = o => w.talk(gym, 'Korrina', { settle: o, max: 600 });
	await w.gets(EV('WARM_STONE'), () => w.talk(s, 'TiernoCity'), 'TIERNO has found a warm stone');
	await w.gets(EV('SUN_STONE_FOUND'), () => w.talk(s, 'ClementGym'), 'and the HIKER knows it: a SUN STONE');
	await w.choke('leave SHALOUR with the tower won, but without the badge', { map: K('ROUTE_12') }, near(/SHALOUR|ROUTE_12/));   // (all the ways round were tried in the leg before)
	await w.goes({ map: gym }, 'ODETTE lets you into the gym');
	await w.cannot('get to KORRINA before her four pupils are beaten', { map: gym, x: 13, y: 11, next: true });
	for (const who of ['Shun', 'Dash', 'Kate', 'Rolanda']) await w.speak(gym, who + who, who.toUpperCase() + ' on the ring');
	await w.loses(korrina, 'FLAG_KALOS_BADGE_3', 'KORRINA');
	await w.badge(gym, 'Korrina', 3, 'rumble', 'KORRINA');
	await w.chat(gym);
});

leg('ring', async w => {
	const roof = K('TOWER_OF_MASTERY_ROOF'), yes = { pick: [['LUCARIO wants to come', 'Yes']] };
	await w.loses({ map: roof }, EV('MEGA_RING'), 'KORRINA on the roof');
	await w.closesIn({ map: roof }, EV('MEGA_RING'), 'past the last form, on the roof', yes);
	A(await w.knows(EV('LUCARIO_CAME')), 'LUCARIO comes with you');
	const has = await w.page.evaluate(() => window.__ow.party.map(m => m.speciesId));
	A(has.includes('lucario') || has.length === 6, 'and stands in the team, or in the box when that is full', has);
	await w.chat(roof);
	await w.reload();
});

leg('water', async w => {
	const r = 'ROUTE_12';
	await w.speak(K('SHALOUR_CITY'), 'SerenaGate', 'SERENA at the gate of SHALOUR');
	await w.gets([EV('SURF_GIVEN')], { map: K(r + '_SHALOUR_GATE') }, 'a way over the water');
	await w.company('SURF', 1, 'SERENA by you in the gate house');
	await w.speak(K(r), 'GardenerLapras', 'the man with his LAPRAS', { settle: { pick: [['young one along', 'No']] } });
	await w.speak(K(r), 'ShepherdHerd', 'once round the meadow on a SKIDDO', { settle: { pick: [['one round', 'Yes']] } });
	await w.chat(K(r + '_SHALOUR_GATE')); await w.chat(K(r)); await w.chat(K('BAA_DE_MER_RANCH')); await w.chat(K('AZURE_BAY'));
	if (process.env.ALL) for (const who of ['SwimmerFLand', 'Woman1']) await w.speak(K('SHALOUR_CITY'), who + 'Beach', 'the beach of SHALOUR nobody gets to on foot, ' + who);
	await w.goes({ map: K('COUMARINE_CITY') }, 'over the bay to COUMARINE CITY');
});

leg('coumarine', async w => {
	const c = 'COUMARINE_CITY', done = EV('CLIFF_FIGHT_DONE'), cliff = K(c + '_CLIFF'), lawn = { map: cliff, x: [24, 26], y: 14 };
	await w.chat(K(c)); for (const r of ['HARBOUR_HOUSE', 'HOTEL_COUMARINE', 'HOTEL_COUMARINE_2F']) await w.chat(K(c + '_' + r));
	await w.gets(EV('FLY_GIVEN'), { map: K('SEASIDE_STATION'), x: [7, 9], y: 8 }, 'a film star on the platform, and HM FLY');
	await w.company('DIANTHA', 2, 'DIANTHA and the professor by you');
	await w.chat(K('SEASIDE_STATION'));
	await w.goes({ map: K('HILLCREST_STATION') }, 'up the cliff on the monorail');
	await w.chat(K('HILLCREST_STATION'));
	await w.goes({ map: cliff }, 'and out at the top');
	await w.rest(c + '_CLIFF');
	await w.loses(lawn, done, 'SERENA on the lawn');
	await w.stood('SERENA', 'you look at SERENA, and she at you');
	await w.closesIn(lawn, done, 'the fight on the lawn');
	await w.chat(cliff, /Bertil/); for (const r of ['WEST_HOUSE', 'EAST_HOUSE', 'CENTER']) await w.chat(cliff + '_' + r);
	await w.goes({ map: cliff }, 'out into the open'); await w.flies('SHALOUR CITY', K('SHALOUR_CITY')); await w.flies('COUMARINE CITY', cliff);
	await w.flies('LAVERRE CITY', K('LAVERRE_CITY'), true);
});

leg('ramos', async w => {
	const c = K('COUMARINE_CITY_CLIFF'), gym = c + '_GYM', ramos = o => w.talk(gym, 'Ramos', { settle: o, max: 600 });
	await w.choke('leave COUMARINE for ROUTE 13 without the badge', { map: K('ROUTE_13') });
	await w.loses(ramos, 'FLAG_KALOS_BADGE_4', 'RAMOS');
	await w.badge(gym, 'Ramos', 4, 'plant', 'RAMOS');
	const low = /GymGuy|ChaseChase|MauriceMaurice/; await w.chat(gym, low);
	// down again: the slide from his feet to BROOKE's floor, and there the rope that does not hold
	await w.to({ map: gym, x: 6, y: 18 }, { until: a => a.y > 20 }); A(w.at.map === gym && w.at.x === 6 && w.at.y === 26, 'down the slide, and down the third rope to CHASE', w.where());
	if (process.env.ALL) for (const who of ['GymGuy', 'ChaseChase', 'MauriceMaurice']) await w.speak(gym, who, who + ', at the foot of the ropes');
	await w.gets(SCENE('COUMARINE_CITY_CLIFF', 'A_CALL_FROM_LYSANDRE'), { map: c, x: [24, 26], y: 16 }, 'LYSANDRE calls');
	await w.stood('RAMOS has tended one tree', 'you look at LYSANDRE, and he at you');
});

leg('plant', async w => {
	const r = K('ROUTE_13'), p = 'KALOS_POWER_PLANT_', core = K(p + 'REACTOR'), aliana = o => w.talk(core, 'AlianaReactor', { settle: o, max: 600 });
	await w.gets(PLAYED('ROUTE_13_COUMARINE_GATE', 'TWO_IN_A_HURRY'), { map: K('ROUTE_13_COUMARINE_GATE'), x: 9, y: 5 }, 'SINA and DEXIO in a hurry');
	await w.company('SINA: DEXIO', 2, 'both of them by you');
	await w.goes({ map: r }, 'out into the wind of ROUTE 13');
	await w.choke('get into LUMIOSE while its north is dark', { map: K('LUMIOSE_CITY_MAGENTA_PLAZA') });
	await w.cannot('get into the POWER PLANT without a pass', { map: K(p + 'HALL') }, near(/ROUTE_13|COUMARINE|POWER_PLANT/));
	await w.speak(r, 'GruntPass', 'a red suit who has lost something');
	await w.gets(EV('PLANT_PASS'), () => w.talk(r, 'ThePassPass'), 'THE PASS in the sand');
	await w.chat(K('ROUTE_13_COUMARINE_GATE')); await w.chat(r, /Heap/);
	await w.goes({ map: K(p + 'HALL') }, 'the door of the POWER PLANT opens to it');
	await w.goes({ map: core }, 'through the offices to the reactor');
	for (const who of ['NorthWest', 'NorthEast', 'West', 'East', 'SouthWest', 'SouthEast']) await w.speak(core, 'Grunt' + who, 'a red suit on the ring, ' + who);
	await w.speak(core, 'AdminReactor', 'the ADMIN before the reactor');
	await w.loses(aliana, EV('POWER_BACK'), 'ALIANA');
	await w.choke('get into LUMIOSE while ALIANA holds the plant', { map: K('LUMIOSE_CITY_MAGENTA_PLAZA') }, near(/ROUTE_13|COUMARINE|POWER_PLANT|MAGENTA/));
	await w.closesIn(aliana, EV('POWER_BACK'), 'the lights of KALOS');
	for (const f of ['HALL', 'CORRIDOR', 'CUBICLES', 'REACTOR']) await w.chat(K(p + f));
	await w.gets(EV('AZ_MET'), { map: r, x: [35, 36], y: 26 }, 'a very tall man in the sand');
	await w.company('AZ|flower', 1, 'he stands by you');
	await w.reload();
});

leg('lights', async w => {
	const l = 'LUMIOSE_CITY_', m = l + 'MAGENTA_PLAZA', plaza = K(l + 'CENTRICO_PLAZA');
	await w.goes({ map: K(m) }, 'by the gate of ROUTE 13 into LUMIOSE CITY');
	await w.rest(m);
	await w.chat(K(m + '_ROUTE_13_GATE')); await w.chat(K(m), /Evariste/); await w.chat(K(m + '_CANAL_HOUSE')); await w.chat(K(m + '_CENTER'));
	await w.speak(K(m), 'EvaristeCab', 'a cab, and nowhere to go', { settle: { pick: [['Where to', 'Nowhere']] } });
	// the shutters are up: through every street that was closed in the dark
	await w.lifted(l + 'SOUTH_BOULEVARD_WEST', 14, 17, 'the street to MAGENTA PLAZA'); await w.lifted(l + 'SOUTH_BOULEVARD_WEST', 48, 51, 'the street to ESTIVAL AVENUE');
	await w.lifted(l + 'SOUTH_BOULEVARD_EAST', 70, 73, 'the east side'); await w.lifted(l + 'VERNAL_AVENUE', 14, 19, 'VERNAL AVENUE');
	await w.choke('leave LUMIOSE by the north gate without the badge', { map: K('ROUTE_14') });
	await w.cannot('leave by the gate of ROUTE 16', { map: K('ROUTE_16') }, near(/LUMIOSE|ROUTE_16/));
	for (const r of ['NORTH_BOULEVARD_WEST', 'NORTH_BOULEVARD_EAST', 'ESTIVAL_AVENUE', 'JAUNE_PLAZA', 'HIBERNAL_AVENUE', 'AUTUMNAL_AVENUE', 'ROUGE_PLAZA']) await w.chat(K(l + r), /Cab$|MelchiorSushi/);
	await w.goes({ map: plaza }, 'onto CENTRICO PLAZA');
	await w.cannot('get into PRISM TOWER before CLEMONT opens it', { map: K('PRISM_TOWER_1F') });
	await w.gets(EV('TOWER_LIT'), () => w.talk(plaza, 'ClemontPlaza'), 'the lights of PRISM TOWER');
	await w.company('BONNIE', 2, 'CLEMONT and BONNIE by you');
	await w.chat(plaza);
	await w.reload();
});

leg('clemont', async w => {
	const p = 'PRISM_TOWER_', top = K(p + 'TOP'), clemont = o => w.talk(top, 'ClemontLeader', { settle: o, max: 600 });
	await w.gets(PLAYED(p + '1F', 'THE_QUIZ_BEGINS'), { map: K(p + '1F') }, 'BONNIE\'s quiz begins');
	await w.chat(K(p + '1F'));
	const floors = [['2F', 'FIRST', 'FinnianFinnian', 'ArnoArno'], ['3F', 'SECOND', 'EstelEstel', 'NellyNelly'], ['4F', 'THIRD', 'RicoRico', 'MaximMaxim'], ['5F', 'LAST', 'LydieLydie', 'TaraTara']];
	for (const [i, [f, no, right, wrong]] of floors.entries()) {
		const up = K(p + (floors[i + 1]?.[0] || 'TOP'));
		await w.gets(PLAYED(p + f, no + '_QUESTION'), { map: K(p + f) }, `the lift to ${f}, and a shadow on the screen`);
		await w.speak(K(p + f), wrong, 'a wrong answer'); A(/BZZZT/.test(w.says.slice(-3).join(' ')), 'BZZZT', w.says.slice(-4));
		await (i ? w.cannot('take the lift on a wrong answer', { map: up }) : w.choke('take the lift on a wrong answer', { map: up }));
		await w.speak(K(p + f), right, 'the right one'); A(/DING/.test(w.says.slice(-3).join(' ')), 'DING', w.says.slice(-4));
		await w.chat(K(p + f));
	}
	await w.loses(clemont, 'FLAG_KALOS_BADGE_5', 'CLEMONT');
	await w.badge(top, 'ClemontLeader', 5, 'voltage', 'CLEMONT');
	await w.chat(top);
});

leg('cafe', async w => {
	const a = 'LUMIOSE_CITY_AUTUMNAL_AVENUE', cafe = K('LYSANDRE_LABS_CAFE');
	await w.choke('leave for ROUTE 14 before the red café', { map: K('ROUTE_14') });
	await w.gets([EV('RED_CAFE_TALK'), '@kingsrock'], { map: cafe }, 'the red café, and a stone of a king');
	await w.company('Do you like old stories', 2, 'LYSANDRE and the professor by you');
	await w.chat(cafe); for (const r of ['POKE_BALL_BOUTIQUE', 'JUICE_SHOPPE', 'RESTAURANT_LE_YEAH']) await w.chat(K(a + '_' + r));
	await w.goes({ map: K('ROUTE_14') }, 'FABRICE lets you out to ROUTE 14');
	await w.cannot('leave by the gate of ROUTE 16', { map: K('ROUTE_16') }, near(/LUMIOSE|ROUTE_16/));
	await w.goes({ map: K('LUMIOSE_CITY_ROUGE_PLAZA_ROUTE_14_GATE') }, 'back into the gate house');
	await w.reload();
});

walk({ n: 2, port: 9960 });
