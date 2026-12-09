// inkwell_replays_test.mjs — a finished Inkwell run watched again (/inkwell/?replay=<seed>.<actions>, moment links, the
// replay library). The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/inkwell_replays_test.mjs
import { E, best, sig } from './inkwell_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: level 1 cleared with redraws and words, the shop used, level 2 lost on skipped words
const S = E.create('replay-1');
E.act(S, { t: 'swap', at: [0, 1] });
while (S.phase === 'play') { const b = best(S, 6); E.act(S, b ? { t: 'play', at: b.at } : { t: 'skip' }); }
S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, { t: 'buy', i }); });
E.act(S, { t: 'next' });
{ const b = best(S, 3); E.act(S, { t: 'play', at: b.at }); }
while (S.phase === 'play') E.act(S, { t: 'skip' });
await replaySuite({ id: 'inkwell', name: 'Inkwell', port: 9872, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'skip' } });
