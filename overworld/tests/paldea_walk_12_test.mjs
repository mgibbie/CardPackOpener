// paldea_walk_12_test.mjs — PALDEA walked in the running game, with real key presses, walk 12 of 12: the UNDERDEPTHS and the last chapter.
// Starts from the save walk 11 ends with. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { K, ride, story, through, walk } from './paldea_walk_lib.mjs';

// (the plates of light in the stations would carry the walker up and out again, so it is told to go on foot)
const on = (map, what) => w => w.goes({ map: K(map) }, what);
story('down', ride('BLUEBERRY_DECK', 'MateMate', 'CABO_POCO'), through('ZERO_GATE_HALL', 10, 7, 'AREA_ZERO_TOP'), on('AREA_ZERO_MIDDLE', 'down to the two falls'), on('AREA_ZERO_LOW', 'down to the dark lake'), on('CRYSTAL_CAVERN', 'into the crystal cavern'), 'descent begun', 'kieran bested deep');
story('tortoise', 'terapagos loose', 'terapagos calm');
story('window', ride('CABO_POCO', 'MateMate', 'KITAKAMI_ROAD'), 'window opened');
story('letter', ride('KITAKAMI_ROAD', 'DriverDriver', 'CABO_POCO'), 'letter read', ride('CABO_POCO', 'MateMate', 'KITAKAMI_ROAD'), 'plush seen');
story('dance', 'town dancing', 'street held', 'elders awake');
story('friends', 'friends awake', 'nemona freed');
story('end', 'pecharunt caught');

walk({ n: 12, port: 8312 });
