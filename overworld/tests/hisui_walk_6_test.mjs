// hisui_walk_6_test.mjs — HISUI walked in the running game, with real key presses, walk 6 of 8: the plates, and who has been waiting for them.
// Starts from the save walk 5 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('plates', 'queen bowed', 'lakes again', 'heatran calm', 'cresselia calm', 'regigigas calm');
story('last', 'pier match done', 'cogita tested', 'true face', 'flute woken', 'arceus met');

walk({ n: 6, port: 8206 });
