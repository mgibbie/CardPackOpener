// paldea_walk_2_test.mjs — PALDEA walked in the running game, with real key presses, walk 2 of 12: KATY, the OPEN SKY TITAN and the SEGIN SQUAD.
// Starts from the save walk 1 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('katy', 'olive rolled', 'katy bested');
story('sky', 'bombirdier bested', 'herb one eaten');
story('segin', 'segin gate won', 'segin left');

walk({ n: 2, port: 8302 });
