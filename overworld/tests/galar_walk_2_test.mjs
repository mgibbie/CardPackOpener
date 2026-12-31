// galar_walk_2_test.mjs — GALAR walked in the running game, with real key presses, walk 2 of 6: the mine under the sea of lights, KABU, the WILD AREA, and west to OPAL.
// Starts from the save walk 1 ends with. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './galar_walk_lib.mjs';

story('fire', 'mine cleared', 'FIRE BADGE');
story('wild', 'marnie inn', 'bridge open', 'hammerlocke reached', 'tapestry seen');
story('fighting', 'hop doubted', 'FIGHTING BADGE', 'mural down');
story('fairy', 'FAIRY BADGE', 'opal walked');

walk({ n: 2, port: 8192 });
