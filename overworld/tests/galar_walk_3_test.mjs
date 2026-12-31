// galar_walk_3_test.mjs — GALAR walked in the running game, with real key presses, walk 3 of 6: the snow, SPIKEMUTH and the DRAGON BADGE.
// Starts from the save walk 2 ends with. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { story, through, walk } from './galar_walk_lib.mjs';

story('rock', 'hop steady', 'ROCK BADGE', 'snowdrift gone', 'bath battle');
story('dark', 'bike floats', 'marnie path', 'shutter raised', 'DARK BADGE');
story('dragon', 'vault won', 'DRAGON BADGE', 'sonia professor');
story('wyndon', through('HAMMERLOCKE_EAST_STATION', 10, 6, 'WHITE_HILL_STATION'), 'wyndon reached', 'semis won');

walk({ n: 3, port: 8193 });
