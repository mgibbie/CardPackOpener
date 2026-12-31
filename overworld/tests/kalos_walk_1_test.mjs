// kalos_walk_1_test.mjs — KALOS walked in the running game, with real key presses: from the pier of VERMILION to GRANT's badge
// in CYLLAGE. Every scene begins and ends, every road is shut until the fight before it is won (also when the game was closed
// right there), a lost fight is still to do, and nobody can be left standing. How to run a part of it: kalos_walk_lib.mjs.
// Covers the places of tools/regions/KALOS as they play (the first of four walks), regions_extra.json, sailings.js, flydata.js.
import { A, K, EV, SCENE, leg, walk } from './kalos_walk_lib.mjs';

leg('arrive', async (w, at) => {
	await w.again(); await w.eyes();
	A(at.map === 'MAP_SSANNE_EXTERIOR', 'the pier of VERMILION, as a Champion of SINNOH would stand on it', at.map);
	await w.sail([30, 16], 'Vaniville', 'the sailor of the S.S. ANNE takes you to KALOS');
	A(w.at.map === K('VANIVILLE_TOWN') && w.says.some(t => /I am GRACE/.test(t)), 'GRACE meets you on the quay of VANIVILLE', w.says.slice(-6));
	await w.sail([12, 7], 'Vermilion', 'the captain there takes you back to KANTO');
	await w.sail([32, 12], 'Vaniville', 'and over again, from where you step ashore');
	await w.choke('leave VANIVILLE before the others have called for you', { map: K('ROUTE_1') });
	await w.flies('CYLLAGE', K('CYLLAGE_CITY'), true);
});

leg('starter', async w => {
	const up = K('VANIVILLE_TOWN_GRACES_HOUSE_2F');
	await w.chat(K('VANIVILLE_TOWN'), /Captain/); await w.chat(K('VANIVILLE_TOWN_GRACES_HOUSE')); await w.chat(K('VANIVILLE_TOWN_RIVALS_HOUSE')); await w.chat(K('VANIVILLE_TOWN_WEST_HOUSE'));
	await w.gets(EV('FIRST_NIGHT_OVER'), () => w.look(up, 1, 4), 'a night in GRACE\'s house');
	await w.reload();
	await w.gets(SCENE('VANIVILLE_TOWN_GRACES_HOUSE_2F', 'STILL_IN_YOUR_PYJAMAS'), { map: K('VANIVILLE_TOWN') }, 'not out of doors in your pyjamas');
	await w.gets(EV('DRESSED'), () => w.look(up, 8, 2), 'dressed before the mirror');
	await w.gets(EV('FRIENDS_CALLED'), { map: K('VANIVILLE_TOWN'), y: [13, 16] }, 'SERENA and SHAUNA at the door');
	await w.gets(SCENE('AQUACORDE_TOWN', 'THE_WOBBLY_CHAIR'), { map: K('AQUACORDE_TOWN') , y: [20, 24] }, 'up ROUTE 1 to AQUACORDE, where SHAUNA runs up to you');
	await w.chat(K('ROUTE_1'));
	await w.cannot('cross the bridge of AQUACORDE before you have the letter', { map: K('ROUTE_2') });
	await w.gets(EV('STARTER_CHOSEN'), { map: K('AQUACORDE_TOWN'), x: 13, y: 19 }, 'three balls on the café table', { settle: { pick: [['taps the table', 'Champ'], ['Which one comes with you', 'FROAKIE']] } });
	const team = await w.page.evaluate(() => window.__ow.party.map(m => m.speciesId));
	A(team.length === 3 && team[2] === 'froakie' && (await w.state()).flags.has(EV('FROAKIE_CHOSEN')), 'FROAKIE comes with you', team);
});

leg('letter', async w => {
	const square = { map: K('AQUACORDE_TOWN'), x: 17, y: 25 };
	await w.choke('cross the bridge of AQUACORDE before the first fight', { map: K('ROUTE_2') });
	await w.loses(square, EV('LETTER_IN_HAND'), 'SHAUNA');
	await w.closesIn(square, EV('LETTER_IN_HAND'), 'SHAUNA');
	await w.choke('cross the bridge with the letter unread', { map: K('ROUTE_2') });
	await w.gets([EV('LETTER_READ'), '@townmap'], { map: K('VANIVILLE_TOWN_GRACES_HOUSE') }, 'GRACE reads the professor\'s letter');
	await w.stood('Back so soon', 'you look at GRACE, and she at you');
	await w.gets(SCENE('ROUTE_2', 'A_CHAMPION_AT_WORK'), { map: K('ROUTE_2'), y: [15, 23] }, 'over the bridge, and a catch on ROUTE 2 for the others to see');
	await w.chat(K('AQUACORDE_TOWN'));
});

leg('forest', async w => {
	const S = 'SANTALUNE_FOREST', f = K(S);
	await w.chat(K('ROUTE_2'));
	await w.gets(SCENE(S, 'RIGHT_BEHIND_YOU'), { map: f, y: [30, 33] }, 'SHAUNA catches up in SANTALUNE FOREST');
	await w.stood('I will go behind', 'you look at SHAUNA, and she at you');
	await w.speak(f, 'Shauna', 'she looks after the team');
	await w.gets(['A_TWIG_CRACKS', 'THE_HALL_OF_LIGHT', 'RUNNING_FEET', 'ALL_FIVE'].map(s => SCENE(S, s)), { map: K('ROUTE_3') }, 'a twig, the light, running feet, and all five at the way out');
	await w.company('TREVOR: I wrote down eleven', 3, 'SHAUNA, TIERNO and TREVOR by you at the way out');
	await w.gets(SCENE('ROUTE_3', 'FOUR_WAYS_FROM_HERE'), { map: K('ROUTE_3'), y: [28, 34] }, 'the five part on ROUTE 3');
	await w.chat(f); await w.chat(K('ROUTE_3'));
});

leg('viola', async w => {
	const c = K('SANTALUNE_CITY'), web = K('SANTALUNE_CITY_GYM_WEB_HALL');
	await w.choke('leave SANTALUNE for the north without the badge', { map: K('ROUTE_4') });
	A(w.at.vars.VAR_KALOS_SCENE_SANTALUNE_CITY_A_REPORTER_IN_A_HURRY === 1, 'ALEXA has run up with her pencils');
	await w.speak(c, 'Rinka', 'RINKA on her skates');
	await w.chat(c, /Rinka/); for (const r of ['BOUTIQUE', 'CAFE', 'WEST_HOUSE', 'FOUNTAIN_WEST_HOUSE', 'FOUNTAIN_EAST_HOUSE', 'SCHOOL', 'GYM']) await w.chat(K('SANTALUNE_CITY_' + r));
	await w.goes({ map: web }, 'down the pole into the web');
	const viola = o => w.talk(web, 'Viola', { settle: o });
	await w.loses(viola, 'FLAG_KALOS_BADGE_1', 'VIOLA');
	await w.goes({ map: web }, 'down the pole again');
	await w.badge(web, 'Viola', 1, 'bug', 'VIOLA');
	await w.goes({ map: K('SANTALUNE_CITY_GYM'), x: 13, y: 3 }, 'out behind her photograph');
	await w.gets([SCENE('SANTALUNE_CITY', 'SOMETHING_FROM_ALEXA'), '@expshare'], { map: K('ROUTE_4') }, 'past ALEXA, with something from her');
	await w.stood('I have something for you', 'you look at ALEXA, and she at you');
});

leg('sycamore', async w => {
	const e = 'LUMIOSE_CITY_SOUTH_BOULEVARD_EAST', lab = K(e + '_SYCAMORES_LAB_3F'), done = EV('PROFESSOR_BEATEN');
	await w.gets(SCENE('ROUTE_4', 'TWO_HELPERS_AT_THE_GATE'), { map: K(e + '_ROUTE_4_GATE') }, 'up ROUTE 4, and two of the professor\'s at the gate');
	await w.chat(K('ROUTE_4')); await w.chat(K('SANTALUNE_CITY'), /Rinka/);
	await w.goes({ map: K(e) }, 'into LUMIOSE CITY');
	A(w.says.some(t => /SINA|DEXIO/.test(t)), 'they show you the way', w.says.slice(-4));
	await w.company('This is it. LUMIOSE CITY', 2, 'SINA and DEXIO at your sides');
	await w.chat(K(e), /Armand/); await w.chat(K(e + '_COIFFURE_CLIPS')); await w.chat(K(e + '_SYCAMORES_LAB_1F')); await w.chat(K(e + '_SYCAMORES_LAB_2F'));
	await w.gets(SCENE('LUMIOSE_CITY_VERNAL_AVENUE', 'THE_INVENTOR_AND_HIS_SISTER'), { map: K('LUMIOSE_CITY_VERNAL_AVENUE'), x: [14, 19], y: 26 }, 'an inventor and his sister on VERNAL AVENUE');
	await w.stood('CLEMONT: BONNIE, one', 'you look at CLEMONT, and he at you');
	await w.chat(K('LUMIOSE_CITY_VERNAL_AVENUE')); await w.chat(K('LUMIOSE_CITY_SOUTH_BOULEVARD_WEST'));
	await w.choke('leave LUMIOSE by the west gate before you have seen the professor', { map: K('ROUTE_5') });
	await w.cannot('get to the north of LUMIOSE in the dark', { map: K('LUMIOSE_CITY_NORTH_BOULEVARD_EAST') });
	await w.shutter('LUMIOSE_CITY_SOUTH_BOULEVARD_WEST', 14, 17, 'the street to MAGENTA PLAZA'); await w.shutter('LUMIOSE_CITY_SOUTH_BOULEVARD_WEST', 48, 51, 'the street beyond');
	await w.shutter('LUMIOSE_CITY_VERNAL_AVENUE', 14, 19, 'VERNAL AVENUE'); await w.shutter('LUMIOSE_CITY_SOUTH_BOULEVARD_EAST', 70, 73, 'the east side');
	await w.loses({ map: lab }, done, 'the professor\'s test');
	await w.closesIn({ map: lab }, done, 'the professor\'s test', { pick: [['Which one comes with you', 'CHARMANDER']] });
	const team = await w.page.evaluate(() => window.__ow.party.map(m => [m.speciesId, m.heldItem || m.item || null]));
	A(team.length === 4 && team[3][0] === 'charmander', 'CHARMANDER comes with you, a stone in its hands', team);
	await w.cannot('leave by the west gate before the café', { map: K('ROUTE_5') });
	A(w.says.some(t => /LYSANDRE/.test(t)), 'on the way out: the man with the red mane');
	await w.company('this is LYSANDRE', 2, 'LYSANDRE and the professor at your sides');
	await w.gets(EV('CAFE_TALK'), { map: K(e + '_CAFE_SOLEIL') }, 'the table by the window in the CAFÉ SOLEIL');
	await w.company('SERENA: I wanted to ask', 1, 'SERENA by you');
	await w.reload();
});

leg('flute', async w => {
	w.afar = /^SHAUNA: (The corner!|Oh no you do not|It turned round)/; // she calls over the hedges of the maze
	const p = 'PARFUM_PALACE', g = K(p + '_GARDEN'), at = (x, y) => ({ map: g, x, y });
	await w.gets(EV('LUCARIO_TOOK_A_LIKING'), { map: K('ROUTE_5') , y: [9, 20] }, 'out by the west gate: KORRINA and her two LUCARIO');
	await w.company('KORRINA: The two of them grew up', 3, 'KORRINA between her two');
	await w.gets(SCENE('ROUTE_5', 'TIERNO_DANCES'), { map: K('CAMPHRIER_TOWN') }, 'TIERNO dances, and fights');
	await w.chat(K('ROUTE_5')); await w.chat(K('CAMPHRIER_TOWN')); for (const r of ['CASSIUSS_HOUSE', 'HOTEL_CAMPHRIER', 'HOTEL_CAMPHRIER_2F', 'NORTH_WEST_HOUSE']) await w.chat(K('CAMPHRIER_TOWN_' + r));
	const west = { map: K('ROUTE_7'), x: [10, 27] };
	await w.choke('cross the bridge of ROUTE 7 with SNORLAX on it', west);
	await w.gets(EV('FLUTE_SOUGHT'), { map: K('SHABBONEAU_CASTLE_1F') }, 'what the lords of SHABBONEAU CASTLE gave away');
	await w.company('SHAUNA: That is sad', 2, 'SHAUNA and the BLACK BELT at your sides');
	await w.chat(K('SHABBONEAU_CASTLE')); await w.chat(K('SHABBONEAU_CASTLE_1F')); await w.chat(K('SHABBONEAU_CASTLE_2F')); await w.chat(K('SHABBONEAU_CASTLE_BEDROOM')); await w.chat(K('ROUTE_6'));
	await w.cannot('pass the golden gate unpaid', { map: K(p + '_1F') });
	await w.gets(EV('PALACE_TOLL_PAID'), () => w.talk(K(p), 'Gatekeeper'), 'the toll of PARFUM PALACE');
	await w.gets(EV('FURFROU_LOST'), { map: K(p + '_1F') }, 'the owner has lost his FURFROU');
	await w.company('That is him', 3, 'the owner, his butler and SHAUNA by you');
	await w.chat(K(p)); await w.chat(K(p + '_1F')); await w.chat(K(p + '_LIBRARY')); await w.chat(K(p + '_BEDROOM')); await w.chat(K(p + '_2F'));
	await w.gets(EV('FURFROU_SEEN'), at(15, 18), 'a white tail in the garden');
	await w.gets(EV('FURFROU_BOLTED'), at(7, 17), 'out by the gap');
	await w.reload();
	await w.gets(EV('GAP_HELD'), () => w.talk(g, 'ShaunaAsks'), 'SHAUNA stands in the gap');
	await w.gets(EV('FURFROU_CORNERED'), at(5, 18), 'into the dead end');
	await w.gets(EV('FURFROU_FOUND'), () => w.talk(g, 'FurfrouDeadEnd'), 'good dog');
	await w.gets(EV('FIREWORKS_READY'), () => w.talk(g, 'OwnerFountain'), 'the owner is happy');
	await w.chat(g);
	await w.gets([EV('FLUTE_WON'), '@pokeflute'], { map: K(p + '_2F'), x: 22, y: 12 }, 'fireworks by day, and the POKé FLUTE');
	await w.company('He has told them to use', 2, 'the owner and SHAUNA by you on the balcony');
});

leg('river', async w => {
	const r7 = K('ROUTE_7'), done = EV('RIVER_FIGHT_DONE'), bank = { map: r7, x: [10, 24], y: [9, 21] };
	await w.cannot('cross the bridge while SNORLAX sleeps', { map: r7, x: [10, 27] });
	await w.gets(EV('SNORLAX_GONE'), () => w.talk(r7, 'Snorlax'), 'the flute wakes SNORLAX');
	await w.loses(bank, done, 'two and two by the river');
	await w.company('In there they fight for', 3, 'SERENA, TIERNO and TREVOR by you');
	await w.closesIn(bank, done, 'with SERENA against TIERNO and TREVOR');
	await w.chat(r7); await w.chat(K('CONNECTING_CAVE'));
	await w.speak(r7, 'LillipupYard', 'the LILLIPUP of the yard can be come up to');
	await w.gets(EV('COASTAL_PAGES_GIVEN'), { map: K('AMBRETTE_TOWN') }, 'through CONNECTING CAVE and down ROUTE 8, with new pages for the POKéDEX');
	await w.company('SINA:', 2, 'SINA and DEXIO by you on the cliff road');
	A(/deep breath/.test((await w.speak(K('ROUTE_8'), 'Woman1Cave', 'the woman at the mouth of the cave')).said.join(' ')), 'and it is she who speaks, not what lies hidden there');
});

leg('fossil', async w => {
	const a = 'AMBRETTE_', mine = K('GLITTERING_CAVE_MINE'), done = EV('FLARE_SENT_HOME'), row = { map: mine, x: 33, y: 12 };
	await w.speak(K(a + 'TOWN'), 'Woman1Smash', 'a garden that was one big rock');
	await w.chat(K(a + 'TOWN')); for (const r of ['HOTEL_AMBRETTE', 'HOTEL_AMBRETTE_2F', 'WEST_HOUSE', 'ROUTE_9_GATE']) await w.chat(K(a + 'TOWN_' + r));
	await w.chat(K('FOSSIL_LAB')); await w.chat(K(a + 'AQUARIUM_1F')); await w.chat(K(a + 'AQUARIUM_B1F'));
	await w.choke('get to CYLLAGE by the beach while red suits dig there', { map: K('CYLLAGE_CITY') });
	await w.gets(EV('SPIKES_BROKEN'), () => w.talk(K('ROUTE_9'), 'RhyhornWest'), 'a ride through three boulders');
	await w.chat(K('ROUTE_9')); await w.chat(K('GLITTERING_CAVE_PASSAGES'));
	await w.goes({ map: mine }, 'through the dark passages into the mine');
	for (const [x, y] of [[10, 15], [21, 11]]) await w.goes({ map: mine, x, y }, 'past a red suit who guards the way');
	await w.loses(row, done, 'two against two in the mine');
	await w.stood('Two of them, two of us', 'SERENA at your side, the two in red before you', true);
	await w.closesIn(row, done, 'with SERENA against two in red');
	await w.gets(EV('CAVE_FREE'), () => w.talk(mine, 'ProfessorCornered', { settle: { pick: [['Which fossil', 'JAW']] } }), 'the professor of the FOSSIL LAB, and one stone of two');
	await w.chat(mine);
	await w.gets(EV('TYRUNT_WOKEN'), () => w.talk(K('FOSSIL_LAB'), 'Reviver'), 'a hundred million years, and TYRUNT opens its eyes');
	await w.goes({ map: K('ROUTE_8'), x: 22, y: 38 }, 'the keeper opens the door to the beach');
	await w.chat(K('ROUTE_8'));
});

const QUIZ = [['cycle road', 'Ring the bell'], ['bicycle need most', 'A good friend'], ['does GRANT love', 'ROCK'], ['inside a FOSSIL', 'A POK'], ['comes after ROUTE 9', 'ROUTE 10']];
leg('grant', async w => {
	const c = K('CYLLAGE_CITY'), gym = c + '_GYM', grant = o => w.talk(gym, 'GrantLeader', { settle: o });
	await w.goes({ map: c }, 'up the beach to CYLLAGE CITY');
	await w.choke('cross the bridge of CYLLAGE without the badge', { map: K('ROUTE_10') });
	await w.gets(EV('RACE_BEGUN'), () => w.talk(c, 'GrantShore'), 'GRANT asks for a race');
	await w.gets([EV('GRANT_AT_THE_TOP')], () => w.talk(c, 'GrantSummit'), 'at the top of the hill');
	await w.chat(c, /Bridge$|FisherBar/); for (const r of ['BICYCLE_SHOP', 'QUIZ_HOUSE', 'MASSAGE_HOUSE', 'BOUTIQUE', 'HOTEL_CYLLAGE', 'HOTEL_CYLLAGE_2F', 'HEALING_CAFE', 'SOUTH_EAST_HOUSE', 'GYM']) await w.chat(c + '_' + r, /GrantLeader/, { pick: QUIZ });
	await w.goes({ map: gym }, 'into the gym');
	await w.loses(grant, 'FLAG_KALOS_BADGE_2', 'GRANT');
	await w.badge(gym, 'GrantLeader', 2, 'cliff', 'GRANT');
	await w.goes({ map: K('ROUTE_10') }, 'over the bridge to ROUTE 10');
	await w.reload();
});

walk({ n: 1, port: 9959 });
