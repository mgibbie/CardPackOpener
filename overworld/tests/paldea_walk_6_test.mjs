// paldea_walk_6_test.mjs — PALDEA walked in the running game, with real key presses, walk 6 of 12: the snow, the last two squads and the lake.
// Starts from the save walk 5 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('ryme', 'nemona bested five times', 'crowd warm', 'ryme bested');
story('grusha', 'piste run', 'grusha bested');
story('ruchbah', 'ruchbah gate won', 'ruchbah left');
story('caph', 'caph gate won', 'caph left');
story('lake', 'dondozo bested', 'mabosstiff well');

walk({ n: 6, port: 8306 });
