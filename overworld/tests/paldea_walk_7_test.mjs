// paldea_walk_7_test.mjs — PALDEA walked in the running game, with real key presses, walk 7 of 12: the POKeMON LEAGUE and the three ends.
// Starts from the save walk 6 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('league', 'badges counted', 'interview passed', 'four bested', 'geeta bested');
story('ends', 'nemona equal', 'lab open', 'book asked');
story('star', 'clive unmasked', 'clavell bested', 'cassiopeia bested', 'star forgiven', 'professor called');

walk({ n: 7, port: 8307 });
