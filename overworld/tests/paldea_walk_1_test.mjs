// paldea_walk_1_test.mjs — PALDEA walked in the running game, with real key presses, walk 1 of 12: from the pier of VERMILION to the treasure hunt.
// It starts as a Champion would. See paldea_walk_lib.mjs and kalos_walk_lib.mjs (how to run a part of it).
// Covers the places of tools/regions/PALDEA as they play, regions_extra.json, sailings.js, flydata.js.
import { A, K, leg, story, walk } from './paldea_walk_lib.mjs';

leg('arrive', async (w, at) => {
	await w.again(); await w.eyes();
	A(at.map === 'MAP_SSANNE_EXTERIOR', 'the pier of VERMILION, as a Champion would stand on it', at.map);
	await w.sail([30, 16], 'Cabo Poco', 'the sailor of the S.S. ANNE takes you to PALDEA');
	A(w.at.map === K('CABO_POCO'), 'you stand on the beach of CABO POCO', w.where());
});
story('home', 'landlady met', ['book chosen', { pick: [] }], ['starter chosen', { pick: [] }], 'nemona bested once');
story('path', 'cry heard', 'ride fed', 'lane mended', 'ball given');
story('valley', 'ride ridden', 'nemona bested twice', 'orb given');
story('academy', 'recruits bested', 'clavell greeted', 'class seen', 'arven asked', 'cassiopeia rang', 'hunt begun');

walk({ n: 1, port: 8301 });
