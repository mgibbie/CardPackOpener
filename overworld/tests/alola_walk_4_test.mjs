// alola_walk_4_test.mjs — ALOLA walked in the running game, with real key presses, walk 4 of 4: PONI, the light, the League, RAINBOW ROCKET and the beasts.
// Starts from the save walk 3 ends with. See alola_walk_1_test.mjs, alola_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/ALOLA as they play, regions_extra.json, sailings.js, flydata.js.
import { fly, ride, story, through, walk } from './alola_walk_lib.mjs';

story('seafolk', 'poni reached', 'hapu kahuna', ride('SEAFOLK_VILLAGE', 'Chief$', 'EXEGGUTOR_ISLAND'), 'flute found', ride('EXEGGUTOR_ISLAND', 'ChiefBoat', 'SEAFOLK_VILLAGE'), 'last grunts gone', 'machamp lent');
story('canyon', 'squad test', 'canyon trial', 'sky black', through('ALTAR_OF_THE_SUNNE', 12, 8, 'ULTRA_MEGALOPOLIS'), 'light back');
story('petals', 'mina petal', fly('HAUOLI_CEMETERY', 'SEAFOLK_VILLAGE'), 'ilima petal', fly('LUSH_JUNGLE_SOUTH'), 'mallow petal', fly('WELA_VOLCANO_PARK'), 'kiawe petal', fly('MOUNT_HOKULANI_TOP', 'WELA_VOLCANO_PARK'), 'sophocles petal', fly('AETHER_HOUSE', 'MOUNT_HOKULANI_TOP'), 'nanu petal', fly('SEAFOLK_VILLAGE'), 'mina trial', 'PONI STAMP');
story('league', fly('MOUNT_LANAKILA', 'SEAFOLK_VILLAGE'), 'gladion waved', 'crater free', 'four beaten', 'alola champion', 'feast over');
story('castle', fly('SEAFOLK_VILLAGE', 'HAUOLI_MARINA'), 'squad home', fly('AETHER_PARADISE_FRONT_DOCK', 'PONI_GROVE'), 'coat taken off', through('AETHER_PARADISE_1F', 21, 4, 'ROCKETS_CASTLE_COURT'), 'castle open', 'archie lost', 'maxie lost', 'lysandre lost', 'cyrus lost', 'ghetsis lost', 'giovanni lost');
story('beasts', 'looker called', 'nihilego caught up', 'second call', 'buzzwole caught up', 'pheromosa caught up', 'third call', 'xurkitree caught up', 'fourth call', 'kartana caught up', 'celesteela caught up', 'guzzlord caught up', 'red blue met');

walk({ n: 4, port: 8184, end: true });
