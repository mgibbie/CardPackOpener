// galar_walk_5_test.mjs — GALAR walked in the running game, with real key presses, walk 5 of 6: the ISLE OF ARMOR.
// Starts from the save walk 4 ends with. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { clerk, story, walk } from './galar_walk_lib.mjs';

story('isle', clerk('Wedgehurst', 'LucyArmor', 'ARMOR_STATION'), 'station rival', 'dojo uniform');
story('trials', 'uniforms back', 'mushrooms found', 'soup cooked', 'kubfu given');
story('tower', 'urshifu risen');
story('honey', 'petilil home', 'honey found', 'crown pass');

walk({ n: 5, port: 8195 });
