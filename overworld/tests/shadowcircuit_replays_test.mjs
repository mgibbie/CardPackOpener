// shadowcircuit_replays_test.mjs — a finished Shadow Circuit run watched again (/shadowcircuit/?replay=<seed>.<actions>,
// moment links, the replay library). The teams fought are in the recipe, so the replay asks the server for nothing.
// The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/shadowcircuit_replays_test.mjs
import { E, sig, foeFor } from './shadowcircuit_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: a team bought and moved, a trainer hired; a win against a team with a trainer of its own; a reroll, a monster
// trained; then three losses to a team it cannot beat
const S = E.create('replay-1');
S.offers.map((o, i) => [o, i]).sort((a, b) => a[0].price - b[0].price).forEach(([o, i]) => { if (S.coins >= o.price + 5) E.act(S, { t: 'buy', i }); });
E.act(S, { t: 'hire', i: S.hire.findIndex((o) => o && S.coins >= o.price) });
E.act(S, { t: 'move', a: 0, b: 1 });
E.act(S, { t: 'fight', foe: foeFor(S, true), ft: ['koga'] });
E.act(S, { t: 'reroll' });
E.act(S, { t: 'train', at: S.team.findIndex(Boolean) });
while (S.phase === 'shop') E.act(S, { t: 'fight', foe: foeFor(S, false), ft: ['lance', 'blue'] });
await replaySuite({ id: 'shadowcircuit', name: 'Shadow Circuit', port: 9902, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'reroll' } });
