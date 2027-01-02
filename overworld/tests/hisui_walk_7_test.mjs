// hisui_walk_7_test.mjs — HISUI walked in the running game, with real key presses, walk 7 of 8: the winds, the dreams and the gifts of the old land.
// Starts from the save walk 6 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('winds', 'genies told', 'tornadus seen', 'thundurus seen', 'landorus seen', 'enamorus met');
story('gifts', 'gardens sown', 'shaymin met', 'cael asked', 'darkrai met', 'giratina asked', 'giratina met', 'sea legend read');

walk({ n: 7, port: 8207 });
