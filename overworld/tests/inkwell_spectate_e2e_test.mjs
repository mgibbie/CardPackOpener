// inkwell_spectate_e2e_test.mjs — a friend watches a live Inkwell run through the real server handler
// (publish-inkwell / inkwell-state): solo_game_suites.mjs spectateSuite.
//   node overworld/tests/inkwell_spectate_e2e_test.mjs
import { E, sig, step, one, shopBuy } from './inkwell_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';

await spectateSuite({ id: 'inkwell', name: 'Inkwell', port: 9873, E, seed: 'watch-1', sig, step, one, shopBuy, refuse: { t: 'skip' }, lostText: 'Out of words' });
