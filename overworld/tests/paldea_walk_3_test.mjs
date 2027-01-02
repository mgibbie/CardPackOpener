// paldea_walk_3_test.mjs — PALDEA walked in the running game, with real key presses, walk 3 of 12: the STONY CLIFF TITAN, BRASSIUS and the SCHEDAR SQUAD.
// Starts from the save walk 2 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('cliff', 'klawf bested', 'herb two eaten');
story('brassius', 'sunflora home', 'brassius bested');
story('schedar', 'schedar gate won', 'schedar left');

walk({ n: 3, port: 8303 });
