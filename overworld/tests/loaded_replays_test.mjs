// loaded_replays_test.mjs — a finished Loaded run watched again (/loaded/?replay=<seed>.<actions>, moment links, the
// replay library). The suite itself is solo_game_suites.mjs replaySuite.
//   node overworld/tests/loaded_replays_test.mjs
import * as E from '../../loaded/js/engine.js';
import { sig } from './loaded_lib.mjs';
import { replaySuite } from './solo_game_suites.mjs';

// a run: level 1 cleared with rolls, the shop used (a loaded die swapped in), level 2 lost on turns scored as they fell
let S = null;
for (let g = 0; g < 200 && !S; g++) {
	const R = E.create('replay-' + g);
	while (R.phase === 'play') {
		const cnt = {}; R.shown.forEach((x) => { cnt[x] = (cnt[x] || 0) + 1; });
		const top = +Object.entries(cnt).sort((a, b) => b[1] - a[1] || b[0] - a[0])[0][0], again = [0, 1, 2, 3, 4].filter((i) => R.shown[i] !== top);
		if (R.rolls > 0 && again.length) E.act(R, { t: 'roll', dice: again }); else E.act(R, { t: 'score' });
	}
	if (R.phase !== 'shop') continue;
	R.offers.forEach((o, i) => { if (o && R.coins >= o.price) E.act(R, o.t === 'die' ? { t: 'buy', i, at: 2 } : { t: 'buy', i }); });
	E.act(R, { t: 'next' });
	while (R.phase === 'play') { while (R.rolls > 0 && E.findCombo(R.shown).id !== 'none') E.act(R, { t: 'roll', dice: E.findCombo(R.shown).used.slice(0, 1) }); E.act(R, { t: 'score' }); }
	if (R.phase === 'lost' && /b/.test(R.acts)) S = R;
}
await replaySuite({ id: 'loaded', name: 'Loaded', port: 9882, E, run: { seed: S.seed, acts: S.acts }, sig, refuse: { t: 'score' } });
