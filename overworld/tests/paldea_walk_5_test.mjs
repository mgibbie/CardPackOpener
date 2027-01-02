// paldea_walk_5_test.mjs — PALDEA walked in the running game, with real key presses, walk 5 of 12: KOFU, LARRY, the desert and TULIP.
// Starts from the save walk 4 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('kofu', 'wallet carried', 'seaweed won', 'kofu bested');
story('larry', 'dish ordered', 'larry bested', 'nemona bested four times', 'geeta spoke');
story('desert', 'tracks followed', 'quaking bested', 'herb four eaten');
story('tulip', 'poses held', 'tulip bested', 'pass given');

walk({ n: 5, port: 8305 });
