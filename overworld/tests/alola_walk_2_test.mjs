// alola_walk_2_test.mjs — ALOLA walked in the running game, with real key presses, walk 2 of 4: AKALA, and the first visit to the AETHER PARADISE.
// Starts from the save walk 1 ends with. See alola_walk_1_test.mjs, alola_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/ALOLA as they play, regions_extra.json, sailings.js, flydata.js.
import { ride, story, walk } from './alola_walk_lib.mjs';

story('brooklet', 'akala reached', 'ranch lent', 'gladion met', 'lana trial');
story('wela', 'royal fought', 'kiawe trial');
story('jungle', 'mallow trial', 'burnet heard', 'plumeria lost', 'AKALA STAMP');
story('paradise', 'list signed', 'faba asked', ride('HANO_GRAND_RESORT', 'FabaBoat', 'AETHER_PARADISE_FRONT_DOCK'), 'paradise visited');

walk({ n: 2, port: 8182 });
