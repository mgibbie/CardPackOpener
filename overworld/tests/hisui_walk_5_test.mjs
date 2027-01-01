// hisui_walk_5_test.mjs — HISUI walked in the running game, with real key presses, walk 5 of 8: three lakes, a chain, and the end of the sky.
// Starts from the save walk 4 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('lakes', 'plume held', 'fang held', 'claw held', 'red chain made');
story('peak', 'portal open', 'commander yielded', 'first dragon calm');
story('ball', 'ore taken', 'origin ball made', 'sky healed');

walk({ n: 5, port: 8205 });
