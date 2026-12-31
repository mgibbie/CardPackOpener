// alola_walk_3_test.mjs — ALOLA walked in the running game, with real key presses, walk 3 of 4: ULA'ULA, the AETHER PARADISE by night, and LUSAMINE.
// Starts from the save walk 2 ends with. See alola_walk_1_test.mjs, alola_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/ALOLA as they play, regions_extra.json, sailings.js, flydata.js.
import { K, hour, ride, story, walk } from './alola_walk_lib.mjs';

story('malie', ride('AETHER_PARADISE_FRONT_DOCK', 'LaniDesk', 'MALIE_CITY_PIER', 'Malie City'), 'malie reached', 'garden talk', 'hokulani open', 'sophocles trial');
story('desert', 'guzma lost', 'mudsdale lent', 'acerola trial', ['sharpedo lent', { settle: { pick: [['.', 'Neither']] } }]);
story('potown', 'yungoos taken', 'po door open', ['password told', { settle: { pick: [['BOSS drink', 'Tapu Cocoa'], ['favourite move', 'Poison Jab'], ['like best', 'BOUNSWEET'], ['ready for ANYTHING', 'x']] } }], 'yungoos back', 'brother told', hour(21), w => w.goes({ map: K('MALIE_CITY_CENTER') }, 'into the CENTER, at night'), "ULA'ULA STAMP");
story('works', ride('MALIE_CITY_PIER', 'GladionBoat', 'AETHER_PARADISE_WORKS_QUAY'), 'goods lift', 'works log read', 'beast file read', 'north door');
story('lusamine', 'mansion free', 'squad aside', 'lusamine lost');

walk({ n: 3, port: 8183 });
