// paldea_walk_9_test.mjs — PALDEA walked in the running game, with real key presses, walk 9 of 12: the trip to KITAKAMI, the three signs, the festival and the crystal.
// Starts from the save walk 8 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { ride, story, walk } from './paldea_walk_lib.mjs';

story('trip', ride('CABO_POCO', 'MateMate', 'KITAKAMI_ROAD'), 'briar met', 'carmine bested once');
story('pairs', 'pairs drawn', 'kieran bested once');
story('signs', 'sign one read', 'sign two read', 'sign three read');
story('den', 'kieran bested twice');
story('festival', 'festival lit', 'ogre seen', 'tale told');
story('crystal', 'carmine bested twice', 'shard found');

walk({ n: 9, port: 8309 });
