// hisui_walk_1_test.mjs — HISUI walked in the running game, with real key presses, walk 1 of 8: from the pier of VERMILION to the first star.
// It starts as a Champion would. See hisui_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/HISUI as they play, regions_extra.json, sailings.js, flydata.js.
import { A, K, leg, story, walk } from './hisui_walk_lib.mjs';

leg('arrive', async (w, at) => {
	await w.again(); await w.eyes();
	A(at.map === 'MAP_SSANNE_EXTERIOR', 'the pier of VERMILION, as a Champion would stand on it', at.map);
	await w.sail([30, 16], 'Prelude Beach', 'the sailor of the S.S. ANNE takes you to HISUI');
	A(w.at.map === K('PRELUDE_BEACH'), 'you stand on PRELUDE BEACH', w.where());
});
story('beach', 'laventon met', 'three caught', 'cyllene met');
story('village', ['starter chosen', { pick: [['CYNDAQUIL', 1]] }], 'east gate open', 'kamado met', 'bridge free');
story('fields', 'mai met', 'kricketune calm', 'clans agreed');
story('woods', 'arena path open', 'WOODS STAR');

walk({ n: 1, port: 8201 });
