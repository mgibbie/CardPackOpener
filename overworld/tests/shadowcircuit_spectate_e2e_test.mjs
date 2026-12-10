// shadowcircuit_spectate_e2e_test.mjs — Shadow Circuit through the real server handler. First the shadows themselves
// (shadows-fight, server/shadows.mjs): a player is handed a team someone else fielded at the same point of a run, never
// their own, and leaves theirs behind (up to 3 are handed over: the player picks one). Then a friend watching a live run (publish-shadowcircuit / shadowcircuit-state):
// solo_game_suites.mjs spectateSuite.
//   node overworld/tests/shadowcircuit_spectate_e2e_test.mjs
import { counter, realServer } from './solo_game_lib.mjs';
import { E, sig, step, one, shopBuy } from './shadowcircuit_lib.mjs';
import { spectateSuite } from './solo_game_suites.mjs';
import { SHADOWS, packTeam, packTrainers } from '../../server/shadows.mjs';

{
	const T = counter(), A = T.A, J = JSON.stringify;
	const { server, call, tokens, register } = await realServer(9904);
	for (const n of ['ann', 'ben', 'cal', 'dee', 'eve', 'ivy', 'ian']) await register(n);
	const V = 3, t1 = [{ r: 5, lv: 1 }, { r: 900, lv: 2 }], t2 = [{ r: 7, lv: 3 }], t3 = [{ r: 1, lv: 1 }, { r: 2, lv: 1 }, { r: 3, lv: 1 }], ten = Array.from({ length: 10 }, (_, i) => ({ r: 20 + i, lv: 1 + (i % 3) }));
	const ask = (who, o) => call('shadows-fight', { v: V, w: 0, ...o }, tokens[who]);
	const a = await ask('ann', { team: t1, tr: [1, 19], tn: [0, 63] });
	A(a.ok && J(a.foes) === '[]', 'the first player at a level is handed no shadow (the page offers its 3 house teams)', a);
	const b = await ask('ben', { team: t2 });
	A(b.ok && b.foes.length === 1 && J(b.foes[0]) === J({ team: t1, tr: [1, 19], tn: [0, 63], by: 'ann' }), "the next is handed the first one's team, its trainers, and whose shadow it is", b);
	{   // a shadow's monsters keep the items they hold
		const held = [{ r: 5, lv: 2, it: 14 }, { r: 6, lv: 1 }];
		A(JSON.stringify(packTeam(held)) === '[[5,2,14],[6,1]]' && packTeam([{ r: 5, lv: 1, it: 32 }]) === null && packTeam([{ r: 5, lv: 1, it: -1 }]) === null && packTeam([{ r: 5, lv: 1, it: 'a' }]) === null, 'a team may name the item each unit holds (0 to 31)');
		const ih = await ask('ivy', { team: held, w: 5 }), ig = await ask('ian', { team: t1, w: 5 });
		A(ih.ok && ig.ok && ig.foes.length === 1 && J(ig.foes[0].team) === J(held), 'a shadow is handed on with the items its monsters hold', ig);
	}
	const a2 = await ask('ann', { team: t3, tr: [] });
	A(a2.foes.length === 1 && a2.foes[0].by === 'ben' && J(a2.foes[0].team) === J(t2) && J(a2.foes[0].tr) === '[]', 'a player is never handed their own shadow', a2);
	await ask('cal', { team: ten, tr: [0, 1, 2, 3, 4] });
	const d = await ask('dee', { team: t1 });
	A(d.foes.length === 3 && new Set(d.foes.map((f) => f.by)).size === 3 && d.foes.every((f) => ['ann', 'ben', 'cal'].includes(f.by)) && J(d.foes.find((f) => f.by === 'ann').team) === J(t3) && J(d.foes.find((f) => f.by === 'cal').team) === J(ten) && d.foes.find((f) => f.by === 'cal').tr.length === 5, "with enough players there are 3 to pick from, each another player's (their newest team; a team of 10 with 5 trainers is kept whole)", d.foes.map((f) => f.by));
	const e = await ask('eve', { team: t1 });
	A(e.foes.length === 3 && !e.foes.some((f) => f.by === 'eve'), 'never more than 3 are handed over');
	const other = await call('shadows-fight', { v: V, w: 12, team: t1 }, tokens.cal);
	A(other.ok && other.foes.length === 0, 'another level (12 won) has its own shadows');
	const v4 = await call('shadows-fight', { v: 4, w: 0, team: t1 }, tokens.cal);
	A(v4.ok && v4.foes.length === 0, 'teams of another format of the game are kept apart (a unit is a place in a roster, a trainer a place in a list)');
	A(d.foes.every((f) => E.cleanTeam(f.team) && E.cleanTrainers(f.tr.map((n) => (E.TRAINERS[n] || {}).id))), 'what the server hands over are teams and trainers the game accepts');
	A(d.foes.every((f) => E.cleanNums(f.tn, f.tr.length)) && J(d.foes.find((f) => f.by === 'cal').tn) === '[0,0,0,0,0]', 'each trainer comes with its number (none sent: 0)');
	for (const bad of [{ tr: [1, 2], tn: [1] }, { tr: [1], tn: [64] }, { tr: [1], tn: [-1] }, { tr: [1], tn: [1.5] }, { tr: [1], tn: 'x' }, { tr: [], tn: [1] }]) A(!!(await ask('eve', { team: t1, ...bad })).error, 'refused: trainer numbers ' + J(bad.tn) + ' for ' + bad.tr.length + ' trainers');
	// refusals
	A(!!(await call('shadows-fight', { v: V, w: 0, team: t1 })).error, 'a guest gets no shadow (and leaves none)');
	for (const [bad, why] of [[{ w: 0, team: t1 }, 'no format named'], [{ v: 0, w: 0, team: t1 }, 'format 0'], [{ v: V, w: 24, team: t1 }, '24 levels won'], [{ v: V, w: -1, team: t1 }, 'a negative count'], [{ v: V, w: 0, team: [] }, 'an empty team'], [{ v: V, w: 0, team: Array(11).fill({ r: 1, lv: 1 }) }, '11 monsters'], [{ v: V, w: 0, team: [{ r: 1, lv: 4 }] }, 'level 4'], [{ v: V, w: 0, team: [{ r: 99999, lv: 1 }] }, 'a monster off the roster'], [{ v: V, w: 0, team: [{ r: '1', lv: 1 }] }, 'text for a number'], [{ v: V, w: 0, team: 'x' }, 'no team at all'],
		[{ v: V, w: 0, team: t1, tr: [1, 1] }, 'a trainer twice'], [{ v: V, w: 0, team: t1, tr: [0, 1, 2, 3, 4, 5] }, '6 trainers'], [{ v: V, w: 0, team: t1, tr: [64] }, 'a trainer off the list'], [{ v: V, w: 0, team: t1, tr: 'misty' }, 'text for the trainers']])
		A(!!(await call('shadows-fight', bad, tokens.ann)).error, 'refused: ' + why);
	A(packTeam([{ r: 1, lv: 1, name: '<b>' }]).join() === '1,1' && packTrainers([3, 7]).join() === '3,7' && packTrainers(undefined).length === 0, 'only the numbers of a team are kept');
	// the row keeps the last KEEP teams
	const names = []; for (let i = 0; i < SHADOWS.KEEP + 4; i++) { const n = 'gh' + i; await register(n); names.push(n); await call('shadows-fight', { v: V, w: 20, team: [{ r: i, lv: 1 }] }, tokens[n]); }
	// (ann asks 8 times, 3 teams each: a player may ask 30 times a minute, and she has asked a few times above)
	const kept = new Set(names.slice(-SHADOWS.KEEP)), seen = new Set(); let strays = 0;
	for (let i = 0; i < 8; i++) { const r = await call('shadows-fight', { v: V, w: 20, team: t1 }, tokens.ann); for (const f of r.foes || []) { seen.add(f.by); if (!kept.has(f.by)) strays++; } }
	A(seen.size >= 10 && strays === 0 && !seen.has('gh0') && !seen.has('ann'), 'a level keeps its last ' + SHADOWS.KEEP + ' teams: the oldest drop off, and any of the rest may be offered', [...seen].length);
	let refused = 0; for (let i = 0; i < 30; i++) if ((await call('shadows-fight', { v: V, w: 20, team: t1 }, tokens.ann)).error) refused++;
	A(refused >= 5, 'asking far more often than a run could is refused (30 a minute)', refused);
	server.close();
	if (T.fail) T.done();
	console.log(T.pass + ' shadow checks passed');
}
await spectateSuite({ id: 'shadowcircuit', name: 'Shadow Circuit', port: 9903, E, seed: 'watch-1', sig, step, one, shopBuy, refuse: { t: 'reroll' }, lostText: 'Out of hearts' });
