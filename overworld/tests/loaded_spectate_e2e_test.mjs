// loaded_spectate_e2e_test.mjs — a friend watches a live Loaded run through the real server handler
// (publish-loaded / loaded-state): solo_game_suites.mjs spectateSuite.
//   node overworld/tests/loaded_spectate_e2e_test.mjs
import * as E from '../../loaded/js/engine.js';
import { sig, step, one, shopBuy } from './loaded_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';

// a seed whose run clears level 1 the way the page's 'best' move plays it, then loses level 2 the 'worst' way
const plays = (seed) => {
	const S = E.create(seed);
	E.act(S, { t: 'score' });   // (the suite's first move: one turn scored)
	const best = () => { const cnt = {}; S.shown.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; }); const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], c = E.findCombo(S.shown).id, again = [0, 1, 2, 3, 4].filter((i) => S.shown[i] !== top); if (S.rolls > 0 && again.length && c !== 'straight' && c !== 'house') E.act(S, { t: 'roll', dice: again }); else E.act(S, { t: 'score' }); };
	for (let i = 0; i < 40 && S.phase === 'play'; i++) best();
	if (S.phase !== 'shop') return false;
	S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, o.t === 'die' ? { t: 'buy', i, at: 1 } : { t: 'buy', i }); });
	E.act(S, { t: 'next' });
	while (S.phase === 'play') { while (S.rolls > 0 && E.findCombo(S.shown).id !== 'none') { const c = E.findCombo(S.shown); E.act(S, { t: 'roll', dice: c.used.slice(0, Math.max(1, c.used.length - 1)) }); } E.act(S, { t: 'score' }); }
	return S.phase === 'lost';
};
let seed = null;
for (let g = 0; g < 300 && !seed; g++) if (plays('watch-' + g)) seed = 'watch-' + g;
await spectateSuite({ id: 'loaded', name: 'Loaded', port: 9883, E, seed, sig, step, one, shopBuy, refuse: { t: 'score' }, lostText: 'Out of turns' });
