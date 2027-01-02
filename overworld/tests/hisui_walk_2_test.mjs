// hisui_walk_2_test.mjs — HISUI walked in the running game, with real key presses, walk 2 of 8: the CRIMSON MIRELANDS and the COBALT COASTLANDS.
// Starts from the save walk 1 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('mires', 'calaba asked', 'wall returned', 'ursaluna won', 'arezu found', 'RIDGE STAR');
story('coast', 'coast open', 'palina heard', 'iscan asked', 'ghost seen', 'basculegion won');
story('isles', 'bandits gone', 'ISLES STAR');

walk({ n: 2, port: 8202 });
