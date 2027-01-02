// hisui_walk_3_test.mjs — HISUI walked in the running game, with real key presses, walk 3 of 8: the CORONET HIGHLANDS.
// Starts from the save walk 2 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('cave', 'cave open', 'quarry open', 'sneasler won');
story('hollow', 'stairs free', 'HOLLOW STAR', 'akari ready');

walk({ n: 3, port: 8203 });
