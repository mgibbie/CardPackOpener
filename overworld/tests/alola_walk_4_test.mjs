// alola_walk_4_test.mjs — ALOLA walked in the running game, with real key presses, walk 4 of 4: PONI, the light, the League, RAINBOW ROCKET and the beasts.
// Starts from the save walk 3 ends with. See alola_walk_1_test.mjs, alola_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/ALOLA as they play, regions_extra.json, sailings.js, flydata.js.
import { fly, inOrder, ride, story, through, walk } from './alola_walk_lib.mjs';

const RIGHT = 'ROCKETS_CASTLE_RIGHT_WING';   // (its flowers light up in the order in which they are to be pressed)
story('seafolk', 'poni reached', 'hapu kahuna', ride('SEAFOLK_VILLAGE', 'Chief$', 'EXEGGUTOR_ISLAND'), 'flute found', ride('EXEGGUTOR_ISLAND', 'ChiefBoat', 'SEAFOLK_VILLAGE'), 'last grunts gone', 'machamp lent');
story('canyon', 'squad test', 'canyon trial', 'sky black', through('ALTAR_OF_THE_SUNNE', 12, 8, 'ULTRA_MEGALOPOLIS'), 'light back');
story('petals', 'mina petal', fly('ROUTE_2', 'SEAFOLK_VILLAGE'), 'ilima petal', fly('LUSH_JUNGLE_SOUTH'), 'mallow petal', fly('WELA_VOLCANO_PARK'), 'kiawe petal', fly('MOUNT_HOKULANI_TOP', 'WELA_VOLCANO_PARK'), 'sophocles petal', fly('AETHER_HOUSE', 'MOUNT_HOKULANI_TOP'), 'nanu petal', fly('SEAFOLK_VILLAGE'), 'mina trial', fly('EXEGGUTOR_ISLAND', 'SEAFOLK_VILLAGE'), 'PONI STAMP');
story('league', fly('TAPU_VILLAGE'), 'gladion waved', 'crater free', 'four beaten', 'alola champion', 'feast over');
story('castle', fly('SEAFOLK_VILLAGE', 'HAUOLI_MARINA'), 'squad home', fly('AETHER_PARADISE_FRONT_DOCK', 'PONI_GROVE'), 'coat taken off', through('AETHER_PARADISE_1F', 21, 4, 'ROCKETS_CASTLE_COURT'), 'castle open', 'archie lost',
	inOrder(RIGHT, 'first flowers right', [5, 19], [2, 19], [8, 19]), inOrder(RIGHT, 'second flowers right', [21, 21], [21, 18], [25, 20], [17, 21]),
	inOrder(RIGHT, 'third flowers right', [38, 20], [38, 23], [34, 20], [38, 18], [42, 20]), inOrder(RIGHT, 'fourth flowers right', [39, 8], [39, 5], [37, 10], [43, 6], [35, 6], [41, 10]), 'maxie lost', 'lysandre lost', 'cyrus lost', 'ghetsis lost', 'giovanni lost');
story('beasts', ride('AETHER_PARADISE_FRONT_DOCK', 'LaniDesk', 'HAUOLI_MARINA', "Hau'oli"), 'looker called', fly('ROUTE_8_WEST', 'HAUOLI_OUTSKIRTS'), 'anabel tried', 'nihilego caught up',
	fly('ROUTE_2', 'ROUTE_9'), 'second call', 'buzzwole caught up', 'pheromosa caught up', fly('ROUTE_8_WEST', 'ROUTE_3'), 'third call', 'xurkitree caught up',
	fly('TAPU_VILLAGE', 'LUSH_JUNGLE_EAST'), 'fourth call', 'kartana caught up', fly('MALIE_CITY', 'ROUTE_17'), 'celesteela caught up', fly('SEAFOLK_VILLAGE', 'MALIE_GARDEN'), 'guzzlord caught up', 'red blue met');

walk({ n: 4, port: 8184, end: true });
