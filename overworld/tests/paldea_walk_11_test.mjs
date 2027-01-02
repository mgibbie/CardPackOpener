// paldea_walk_11_test.mjs — PALDEA walked in the running game, with real key presses, walk 11 of 12: the BLUEBERRY ACADEMY and its League.
// Starts from the save walk 10 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { ride, story, walk } from './paldea_walk_lib.mjs';

story('sea', ride('KITAKAMI_ROAD', 'DriverDriver', 'CABO_POCO'), ride('CABO_POCO', 'MateMate', 'BLUEBERRY_DECK', 1), 'cyrano met', 'lacey bested once', 'class two seen');
story('savanna', 'carmine told', 'fee paid', 'dish hot', 'crispin bested');
story('coast', 'quiz passed', 'lacey bested twice');
story('plaza', 'carmine bested four times');
story('canyon', 'course run', 'amarys bested');
story('ice', 'borrowed team won', 'drayton bested');
story('champion', 'kieran champion bested', 'disk given');

walk({ n: 11, port: 8311 });
