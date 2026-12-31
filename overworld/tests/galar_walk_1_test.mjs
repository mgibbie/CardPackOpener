// galar_walk_1_test.mjs — GALAR walked in the running game, with real key presses, walk 1 of 6: from the pier of VERMILION to ROSE's table in HULBURY.
// It starts as a Champion would. See galar_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/GALAR as they play, regions_extra.json, sailings.js, flydata.js.
import { A, K, leg, story, train, walk } from './galar_walk_lib.mjs';

leg('arrive', async (w, at) => {
	await w.again(); await w.eyes();
	A(at.map === 'MAP_SSANNE_EXTERIOR', 'the pier of VERMILION, as a Champion would stand on it', at.map);
	await w.sail([30, 16], 'Hulbury', 'the sailor of the S.S. ANNE takes you to GALAR');
	A(w.at.map === K('HULBURY'), 'you stand on the pier in HULBURY', w.where());
	await w.flies('HAMMERLOCKE', K('HAMMERLOCKE'), true);
});
story('starter', 'sonia met', train('Hulbury', 'Wedgehurst'), 'leon met', ['starter chosen', { settle: { pick: [['GROOKEY', 0]] } }], 'garden fought');
story('wood', 'wood seen', 'trains open');
story('season', train('Wedgehurst', 'Meetup Spot'), 'signed up', 'inn cleared', 'season open');
story('grass', 'stars given', 'yamper followed', 'GRASS BADGE');
story('water', 'bike given', 'nessa fetched', 'blue one', 'red turned', 'blue two', 'yellow turned', 'WATER BADGE', 'rose dinner');

walk({ n: 1, port: 8191 });
