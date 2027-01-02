// paldea_walk_10_test.mjs — PALDEA walked in the running game, with real key presses, walk 10 of 12: the three thieves, OGERPON and the OGRE CLAN.
// Starts from the save walk 9 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { story, walk } from './paldea_walk_lib.mjs';

story('mask', 'three awake');
story('monkey', 'wellspring held');
story('dog', 'cornerstone held');
story('bird', 'hearthflame held');
story('ogerpon', 'town told', 'kieran bested four times', 'ogerpon won');
story('plaque', 'plaque given');
story('clan', 'cut one', 'cut two', 'cut three', 'cut four');
story('clan2', 'cut five', 'cut six', 'cut seven', 'cut eight', 'blueberry asked');

walk({ n: 10, port: 8310 });
