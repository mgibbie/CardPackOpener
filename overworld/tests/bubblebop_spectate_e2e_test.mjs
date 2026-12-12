// bubblebop_spectate_e2e_test.mjs — a friend watches a live Bubblebop run through the real server handler
// (publish-bubblebop / bubblebop-state): solo_game_suites.mjs spectateSuite. On top of it: what a watcher is sent
// has neither the run's seed nor the order of the draw pile.
//   node overworld/tests/bubblebop_spectate_e2e_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import { sig, step, one, shopBuy } from './bubblebop_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';

{
	const S = E.create('watch-1'); E.act(S, { t: 'blind' });
	const v = E.view(S), text = JSON.stringify(v);
	if (text.includes('watch-1') || 'seed' in v || !(v.deck === 3) || v.board.flat().filter(Boolean).length !== 49) { console.log('FAIL: the view of a run shows its seed, or not its board'); process.exit(1); }
	console.log('ok  - the view of a run has the 49 bubbles of the board and how many cards are off it (3), but not the seed nor which cards those are');
}
await spectateSuite({ id: 'bubblebop', name: 'Bubblebop', port: 9865, E, seed: 'watch-1', sig, step, one, shopBuy, refuse: { t: 'pop', path: [[0, 0]] }, lostText: 'Run over',
	// (Micatro's shop scene, read-only: its Next Round, Reroll and the items' buttons are there and pressed by no one)
	watchShop: () => !!document.querySelector('.shop-panel') && [...document.querySelectorAll('.shop-panel .btn, .bb-shopitems .btn')].length >= 2 && [...document.querySelectorAll('.shop-panel .btn, .bb-shopitems .btn')].every((b) => b.disabled) });
