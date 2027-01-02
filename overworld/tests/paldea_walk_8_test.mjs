// paldea_walk_8_test.mjs — PALDEA walked in the running game, with real key presses, walk 8 of 12: the ZERO GATE, AREA ZERO and the cup.
// Starts from the save walk 7 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { K, story, walk } from './paldea_walk_lib.mjs';

story('gate', 'four met', 'dropped');
// (the plates of light in the stations would carry the walker up and out again, so it is told to go on foot)
const on = (map, what) => w => w.goes({ map: K(map) }, what);
story('one', 'landed', 'lock one open');
story('two', on('AREA_ZERO_MIDDLE', 'down to the two falls'), 'school talked', 'book found', 'lock two open');
story('three', on('AREA_ZERO_LOW', 'down to the dark lake'), 'parents talked', 'lock three open');
story('four', on('CRYSTAL_CAVERN', 'into the crystal cavern'), 'rivals talked', 'lock four open');
story('lab', 'waves held', 'copy bested', 'four home');
story('cup', 'cup won', 'trip drawn');

walk({ n: 8, port: 8308 });
