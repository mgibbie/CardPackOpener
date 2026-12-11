// bubblebop_replays_test.mjs — a finished Bubblebop run watched again (/bubblebop/?replay=<seed>.<actions>, moment
// links, the replay library). The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/bubblebop_replays_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import { sig, step, one, shopBuy, jokerBuy, nodeHook } from './bubblebop_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: a Magnet, the Small Blind beaten by the best chains, a joker bought if the run can pay for one, the shop used, a Bomb on the Big Blind, then lost on it
const S = E.create('replay-1'), G = nodeHook(E, S);
one(G);
for (let i = 0; i < 40 && step(G, 'best') === 'play'; i++) { /* to the shop */ }
jokerBuy(G); shopBuy(G); E.act(S, { t: 'next' }); E.act(S, { t: 'blind' }); E.act(S, { t: 'bomb', at: [3, 3] });
for (let i = 0; i < 60 && step(G, 'worst') === 'play'; i++) { /* out of hands */ }
await replaySuite({ id: 'bubblebop', name: 'Bubblebop', port: 9864, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'pop', path: [[0, 0]] } });
