// shadowcircuit_replays_test.mjs — a finished Shadow Circuit run watched again (/shadowcircuit/?replay=<seed>.<actions>,
// moment links, the replay library). The teams fought are in the recipe, so the replay asks the server for nothing.
// The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/shadowcircuit_replays_test.mjs
import { E, sig, byKey } from './shadowcircuit_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: a team bought, trained and moved; a win against a house team; three losses to a team it cannot beat
const S = E.create('replay-1');
S.offers.map((o, i) => [o, i]).sort((a, b) => a[0].price - b[0].price).forEach(([o, i]) => { if (S.coins >= o.price) E.act(S, { t: 'buy', i }); });
E.act(S, { t: 'move', a: 0, b: 1 });
E.act(S, { t: 'fight', foe: [{ r: byKey('caterpie'), lv: 1 }] });
E.act(S, { t: 'reroll' });
E.act(S, { t: 'train', at: S.team.findIndex(Boolean) });
const wall = [1, 2, 3, 4, 5].map(() => ({ r: byKey('mewtwo'), lv: 3 }));
while (S.phase === 'shop') E.act(S, { t: 'fight', foe: wall });
await replaySuite({ id: 'shadowcircuit', name: 'Shadow Circuit', port: 9902, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'reroll' } });
