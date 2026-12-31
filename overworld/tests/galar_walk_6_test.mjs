// galar_walk_6_test.mjs — GALAR walked in the running game, with real key presses, walk 6 of 6: the CROWN TUNDRA.
// Starts from the save walk 5 ends with. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { clerk, fly, ride, story, train, walk } from './galar_walk_lib.mjs';

story('tundra', clerk('Fields of Honor Beach', null, 'WEDGEHURST_STATION'), clerk('Wedgehurst', 'GavinTundra', 'CROWN_TUNDRA_STATION'), 'peony lost', 'lair tried', 'clues given');
story('king', 'king awake', 'king remembered', 'seeds given', ['ice carrot', {}], 'horse fled', 'king rides');
story('giants', 'rock still', 'iron still', 'ice still', 'split chosen', 'giant asleep');
story('birds', 'tree fight', ['icebird done', { settle: { pick: [['three is real', 'Wings raised']] } }], ride('CROWN_TUNDRA_STATION', 'RailMCrown$', 'WEDGEHURST_STATION'), train('Wedgehurst', 'Meetup Spot'), 'runbird done',
	fly('WEDGEHURST'), clerk('Wedgehurst', 'LucyArmor', 'ARMOR_STATION'), 'darkbird done',
	clerk('Fields of Honor Beach', null, 'WEDGEHURST_STATION'), clerk('Wedgehurst', 'GavinTundra', 'CROWN_TUNDRA_STATION'), 'doormat note');
story('light', 'light swallowed');

walk({ n: 6, port: 8196, end: true });
