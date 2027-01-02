// hisui_walk_8_test.mjs — HISUI walked in the running game, with real key presses, walk 8 of 8: the small things beside the road.
// Starts from the save walk 7 ends with. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './hisui_walk_lib.mjs';

story('dawn', 'dawn one', 'dawn two', 'dawn three', 'dawn four', 'dawn five', 'dawn six', 'dawn seven', 'dawn seen');
story('wanda', 'wanda one', 'wanda two', 'wanda three', 'wanda four', 'wanda home', 'craig found');
story('small', 'bidoof one', 'bidoof two', 'bidoof three', 'chime one', 'chime two', 'chime three', 'chime four', 'bagin paid', 'psyduck told', 'muffin baked');
story('roads', 'riddle solved', 'spheal one', 'spheal two', 'spheal three', 'spheal home', 'danced', 'piplup fed', 'aipom caught', 'charm found', 'charm returned');

walk({ n: 8, port: 8208, end: true });
