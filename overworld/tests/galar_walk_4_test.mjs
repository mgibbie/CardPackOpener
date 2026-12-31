// galar_walk_4_test.mjs — GALAR walked in the running game, with real key presses, walk 4 of 6: the ROSE TOWER, the darkest day, the League, and the eight towns after it.
// Starts from the save walk 3 ends with. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { story, through, train, walk } from './galar_walk_lib.mjs';

story('tower', 'eric once', 'eric twice', 'key taken', through('WYNDON', 50, 40, 'ROSE_TOWER'), 'oleana lost', 'finals called');
story('darkest', 'sky red', 'relics found', 'rose lost', 'sky clear');
story('league', 'galar champion');
story('heirs', 'relics home', 'heirs lost');
story('calm', train('Wedgehurst', 'Motostoke'), 'turffield calm', 'hulbury calm', 'motostoke calm', train('Motostoke', 'Wedgehurst'), 'lab raided');
story('calmer', train('Wedgehurst', 'Hammerlocke East'), 'stow calm', 'ballonlea calm', 'circhester calm', 'hammerlocke calm', 'roof calm', train('Hammerlocke East', 'Wedgehurst'), 'armor pass');

walk({ n: 4, port: 8194 });
