// hisui_walk_4_test.mjs — HISUI walked in the running game, with real key presses, walk 4 of 8: the ALABASTER ICELANDS, and the day the sky turns red.
// Starts from the save walk 3 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('snow', 'valley open', 'sabi found', 'braviary won', 'ice brought');
story('tundra', 'TUNDRA STAR', 'cast out');
story('exile', 'thicket open', 'cogita heard');

walk({ n: 4, port: 8204 });
