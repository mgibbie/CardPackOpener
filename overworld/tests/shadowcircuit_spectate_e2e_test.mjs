// shadowcircuit_spectate_e2e_test.mjs — Shadow Circuit through the real server handler. First the shadows themselves
// (shadows-fight, server/shadows.mjs): a player is handed a team someone else fielded at the same point of a run, never
// their own, and leaves theirs behind. Then a friend watching a live run (publish-shadowcircuit / shadowcircuit-state):
// solo_game_suites.mjs spectateSuite.
//   node overworld/tests/shadowcircuit_spectate_e2e_test.mjs
import { counter, realServer } from './solo_game_lib.mjs';
import { E, sig, step, one, shopBuy } from './shadowcircuit_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';
import { SHADOWS, packTeam } from '../../server/shadows.mjs';

{
	const T = counter(), A = T.A, J = JSON.stringify;
	const { server, call, tokens, register } = await realServer(9904);
	for (const n of ['ann', 'ben', 'cal']) await register(n);
	const t1 = [{ r: 5, lv: 1 }, { r: 900, lv: 2 }], t2 = [{ r: 7, lv: 3 }], t3 = [{ r: 1, lv: 1 }, { r: 2, lv: 1 }, { r: 3, lv: 1 }];
	const a = await call('shadows-fight', { w: 0, l: 0, team: t1 }, tokens.ann);
	A(a.ok && a.foe === null && a.by === '', 'the first player at a point of a run meets no shadow (the page fights its house team)', a);
	const b = await call('shadows-fight', { w: 0, l: 0, team: t2 }, tokens.ben);
	A(b.ok && J(b.foe) === J(t1) && b.by === 'ann', "the next is handed the first one's team, and told whose shadow it is", b);
	const a2 = await call('shadows-fight', { w: 0, l: 0, team: t3 }, tokens.ann);
	A(J(a2.foe) === J(t2) && a2.by === 'ben', 'a player never meets their own shadow', a2);
	const c = await call('shadows-fight', { w: 0, l: 0, team: t1 }, tokens.cal);
	A((c.by === 'ann' && J(c.foe) === J(t3)) || (c.by === 'ben' && J(c.foe) === J(t2)), "a player's newest team replaces their older one at that point", c);
	const other = await call('shadows-fight', { w: 3, l: 1, team: t1 }, tokens.cal);
	A(other.ok && other.foe === null, 'another point of a run (3 wins, 1 loss) has its own shadows');
	A(E.cleanTeam(b.foe) && E.cleanTeam(a2.foe), 'what the server hands over is a team the game accepts');
	// refusals
	A(!!(await call('shadows-fight', { w: 0, l: 0, team: t1 })).error, 'a guest gets no shadow (and leaves none)');
	for (const [bad, why] of [[{ w: 8, l: 0, team: t1 }, '8 wins'], [{ w: 0, l: 3, team: t1 }, '3 losses'], [{ w: -1, l: 0, team: t1 }, 'a negative count'], [{ w: 0, l: 0, team: [] }, 'an empty team'], [{ w: 0, l: 0, team: Array(6).fill({ r: 1, lv: 1 }) }, '6 monsters'], [{ w: 0, l: 0, team: [{ r: 1, lv: 4 }] }, 'level 4'], [{ w: 0, l: 0, team: [{ r: 99999, lv: 1 }] }, 'a monster off the roster'], [{ w: 0, l: 0, team: [{ r: '1', lv: 1 }] }, 'text for a number'], [{ w: 0, l: 0, team: 'x' }, 'no team at all']])
		A(!!(await call('shadows-fight', bad, tokens.ann)).error, 'refused: ' + why);
	A(packTeam([{ r: 1, lv: 1, name: '<b>' }]).join() === '1,1', 'only the numbers of a team are kept');
	// the row keeps the last KEEP teams
	const names = []; for (let i = 0; i < SHADOWS.KEEP + 4; i++) { const n = 'gh' + i; await register(n); names.push(n); await call('shadows-fight', { w: 5, l: 2, team: [{ r: i, lv: 1 }] }, tokens[n]); }
	const seen = new Set(); for (let i = 0; i < 150; i++) { const r = await call('shadows-fight', { w: 5, l: 2, team: t1 }, tokens.ann); if (r.by) seen.add(r.by); }
	A(seen.size >= 10 && seen.size <= SHADOWS.KEEP && !seen.has('gh0') && !seen.has('ann') && seen.has('gh' + (SHADOWS.KEEP + 3)), 'a point keeps its last ' + SHADOWS.KEEP + ' teams: the oldest drop off, any of the rest may be met', [...seen].length);
	server.close();
	if (T.fail) T.done();
	console.log(T.pass + ' shadow checks passed');
}
await spectateSuite({ id: 'shadowcircuit', name: 'Shadow Circuit', port: 9903, E, seed: 'watch-1', sig, step, one, shopBuy, refuse: { t: 'reroll' }, lostText: 'Out of hearts' });
