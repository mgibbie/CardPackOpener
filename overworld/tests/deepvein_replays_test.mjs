// deepvein_replays_test.mjs — a finished Deepvein run watched again (/deepvein/?replay=<seed>.<actions>, moment links,
// the replay library). The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/deepvein_replays_test.mjs
import * as E from '../../deepvein/js/engine.js';
import { sig } from './deepvein_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: level 1 cleared (a gas hit and a blast on the way, one ore dug on for), the shop used, level 2 lost out of digs
const S = E.create('replay-1');
const cov = (f) => [...S.wall].map((c, i) => (S.open[i] === '0' && f(c, i) ? i : -1)).filter((i) => i >= 0);
const isOre = (c) => 'csgm'.includes(c);
E.act(S, { t: 'dig', at: cov((c) => c === '*')[0] });
E.act(S, { t: 'blast', at: cov(() => true)[20] });
while (S.phase === 'play' && !S.reached) E.act(S, { t: 'dig', at: cov(isOre)[0] });
E.act(S, { t: 'dig', at: cov(isOre)[0] });
if (S.phase === 'play') E.act(S, { t: 'up' });
S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, { t: 'buy', i }); });
E.act(S, { t: 'next' });
while (S.phase === 'play') { const rocks = cov((c) => c === '.'); E.act(S, { t: 'dig', at: rocks.find((i) => { const c = E.clues(S.wall, S.open, i); return c.gas + c.ore > 0; }) ?? rocks[0] }); }
await replaySuite({ id: 'deepvein', name: 'Deepvein', port: 9892, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'dig', at: 40 } });
