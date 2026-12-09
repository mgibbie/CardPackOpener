// deepvein_spectate_e2e_test.mjs — a friend watches a live Deepvein run through the real server handler
// (publish-deepvein / deepvein-state): solo_game_suites.mjs spectateSuite. On top of it: the view a watcher is sent
// tells nothing of a covered tile.
//   node overworld/tests/deepvein_spectate_e2e_test.mjs
import * as E from '../../deepvein/js/engine.js';
import { sig, step, one, shopBuy } from './deepvein_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';

{
	const S = E.create('watch-1'), v = JSON.stringify(E.view(S));
	if (v.includes(S.wall) || /"k":"\*"/.test(v) || /"k":"[csgm]"/.test(v)) { console.log('FAIL: the first view of a run shows what is under the rock'); process.exit(1); }
	console.log('ok  - the view of a new run shows no gas and no ore (they are all still covered)');
}
await spectateSuite({ id: 'deepvein', name: 'Deepvein', port: 9893, E, seed: 'watch-1', sig, step, one, shopBuy, refuse: { t: 'dig', at: 40 }, lostText: 'Run over' });
