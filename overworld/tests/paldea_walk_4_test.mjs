// paldea_walk_4_test.mjs — PALDEA walked in the running game, with real key presses, walk 4 of 12: IONO, the quarry and the NAVI SQUAD.
// Starts from the save walk 3 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('iono', 'nemona bested thrice', 'guest found', 'iono bested');
story('quarry', 'orthworm chased', 'orthworm bested', 'herb three eaten', 'mabosstiff seen');
story('navi', 'navi gate won', 'navi left');

walk({ n: 4, port: 8304 });
