// alola_walk_1_test.mjs — ALOLA walked in the running game, with real key presses: from the pier of VERMILION over MELEMELE, to HALA's
// stamp. Every scene begins and ends, each choke turns you back until its fight is won (also when the game was closed right there), a lost
// fight is still to do. How to run a part of it: kalos_walk_lib.mjs; how an event is found and done: alola_walk_lib.mjs.
// Covers the places of tools/regions/ALOLA as they play (the first of four walks), regions_extra.json, sailings.js, flydata.js.
import { A, K, leg, story, walk } from './alola_walk_lib.mjs';

leg('arrive', async (w, at) => {
	await w.again(); await w.eyes();
	A(at.map === 'MAP_SSANNE_EXTERIOR', 'the pier of VERMILION, as a Champion would stand on it', at.map);
	await w.sail([30, 16], "Hau'oli", 'the sailor of the S.S. ANNE takes you to ALOLA');
	A(w.at.map === K('HAUOLI_MARINA'), "you stand on the gangway in HAU'OLI", w.where());
	await w.flies('MALIE', K('MALIE_CITY'), true);
});
story('outskirts', 'kukui met', 'room lent', 'bridge saved', ['starter chosen', { settle: { pick: [['ROWLET', 0]] } }], 'hau fought');
story('festival', 'school done', 'festival fought');
story('hauoli', 'marina cleared', 'tauros gone', 'ilima trial');
story('nebby', 'nebby lost', 'nebby found', 'MELEMELE STAMP');

walk({ n: 1, port: 8181 });
