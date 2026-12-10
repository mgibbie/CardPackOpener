// rainbowpets_learn_test.mjs — the first match (rainbowpets/js/learn.js). Owner, 2026-12-10 (polish step 7): "a short
// scripted match that teaches paint, move, throw and powers by doing". Here, on the rules alone (no page): the lesson's
// match opens on my turn with the cards its steps ask for; at every step the action asked for is legal, and it is the
// ONLY legal action the step takes; Pip's written turns are legal; the throw is never blocked (Pip holds no Newspaper);
// a power fires; and doing what the coach says wins the match with 3 Pets on the Canvas. On a page: rainbowpets_ui_test.
// Pure: node only.   node overworld/tests/rainbowpets_learn_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const R = await imp('rainbowpets/js/rules.js'), L = await imp('rainbowpets/js/learn.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;

// ---------- the match it opens
{
	const S = L.learnMatch(R), V = R.view(S, 'a');
	const hand = S.players[0].hand.map((id) => S.cards[id].c).join(''), pips = S.players[1].hand.map((id) => S.cards[id].c).join('');
	A(S && R.curPlayer(S).seat === 'a' && !S.over && S.rev === R.RP_RULES_REV && S.opts.powers === true, 'the lesson opens on my turn, on the rules of today, with Pet powers on');
	A(hand === 'ROG' && !pips.includes('N'), 'I hold the red, the orange and the green its steps ask for; Pip holds no Newspaper', [hand, pips]);
	A(V.pets.a0.name === 'Sunset' && V.pets.a0.spots.join() === 'O' && V.pets.a1.name === 'Furball' && V.pets.a1.colors.join('') === 'GB' && V.pets.a2.name === 'Seven Sisters' && V.pets.a2.colors.join('') === 'OG' && V.pets.b1.name === 'Narbubble' && V.pets.b1.spots.join() === 'G', 'the Pets are the ones the coach talks about: Sunset can go to orange, Furball is green + blue, Seven Sisters orange + green, Pip\'s Narbubble can go to green');
	const S2 = L.learnMatch(R);
	A(J(R.view(S, 'a')) === J(R.view(S2, 'a')) && J(S.players.map((p) => [p.hand, p.deck])) === J(S2.players.map((p) => [p.hand, p.deck])), 'it is the same match every time');
	const all = (P) => [...P.hand, ...P.deck].length;
	A(all(S.players[0]) === 30 && all(S.players[1]) === 30, 'no card was lost or made putting the cards in order (30 each)', [all(S.players[0]), all(S.players[1])]);
}
// ---------- the steps
{
	const ids = L.STEPS.map((s) => s.id);
	A(L.STEPS.length === 9 && new Set(ids).size === 9 && L.STEPS.every((s) => typeof s.say === 'string' && s.say.length > 30 && s.say.length < 300 && Array.isArray(s.spot) && s.spot.length) && !L.STEPS[0].want && L.STEPS.slice(1).every((s) => typeof s.want === 'function' && typeof s.demo === 'function'), '9 steps: a welcome that is only read, then 8 things to do, each said in a few lines and pointing at something on the table', ids);
	A(/paint/i.test(J(L.STEPS.map((s) => s.say))) && ['move', 'paint', 'pass', 'throw', 'power'].every((k) => ids.includes(k)) && /Newspaper/.test(L.STEPS.find((s) => s.id === 'throw').after) && /clash/i.test(L.STEPS.find((s) => s.id === 'throw').say) && L.DONE.length > 40, 'they teach a move, a paint, a pass, a throw (a clash; the 4 seconds a Newspaper has) and a power');
}
// ---------- played as the coach says
{
	const S = L.learnMatch(R);
	const problems = [], kinds = [];
	let throwPending = null;
	for (const st of L.STEPS) {
		if (!st.want) continue;
		if (R.curPlayer(S).seat !== 'a' || S.over) { problems.push(st.id + ': not my turn'); break; }
		const legal = R.legal(S, 'a'), a = st.demo(S);
		const takes = legal.filter((x) => st.want(x, S));
		// (rules.js lists a paint once for each color in hand: the step must take exactly the 1 action it shows)
		if (!st.want(a, S)) problems.push(st.id + ': the step does not take its own "Show me"');
		if (takes.length !== 1 || J(takes[0]) !== J(a)) problems.push(st.id + ': takes ' + takes.length + ' legal actions');
		if (st.id === 'throw') throwPending = S.players[1].hand.some((id) => S.cards[id].c === 'N');
		const why = R.act(S, 'a', a);
		if (why) { problems.push(st.id + ': ' + why); break; }
		kinds.push(a.t);
		if (S.pending) { problems.push(st.id + ': somebody is asked about a Newspaper'); break; }
		for (const b of st.rival || []) { if (R.curPlayer(S).seat !== 'b') { problems.push(st.id + ': not Pip\'s turn for ' + b.t); break; } const w = R.act(S, 'b', b); if (w) problems.push(st.id + ' (Pip): ' + w); }
	}
	A(problems.length === 0, 'at each step the action asked for is legal and is the only legal action the step takes; Pip\'s written turns are legal', problems);
	A(kinds.join() === 'move,paint,pass,move,paint,throw,paint,move', 'it is 3 turns: move, paint, pass; move, paint, throw; paint, move', kinds);
	const V = R.view(S, 'a'), log = S.log.map((e) => e.t);
	A(S.over && S.over.winner === 'a' && S.over.how === 'canvas' && V.players[0].onCanvas === 3, 'doing what the coach says wins: 3 of my Pets on the Canvas', S.over);
	A(throwPending === false && V.players[1].wiped.includes('b1') && log.includes('wipe'), 'the throw is not blocked and wipes Narbubble out (orange + blue clash)', V.players[1].wiped);
	A(S.log.some((e) => e.t === 'power' && e.uid === 'a2' && e.name === 'Four Seasons') && V.players[0].hand.length === 4, 'Seven Sisters painted green + green fires Four Seasons: I am drawn up to 4 cards', V.players[0].hand.length);
}
// ---------- a step takes nothing else
{
	const S = L.learnMatch(R), move = L.STEPS[1];
	A(!move.want({ t: 'pass' }, S) && !move.want({ t: 'move', pet: 'a1' }, S) && !move.want({ t: 'paint', pet: 'a0', slot: 0, card: S.players[0].hand[0] }, S) && move.want({ t: 'move', pet: 'a0' }, S), 'the first thing to do is to move Sunset: a pass, another Pet or a paint is not it');
	const paint = L.STEPS[2], red = S.players[0].hand.find((id) => S.cards[id].c === 'R'), green = S.players[0].hand.find((id) => S.cards[id].c === 'G');
	A(paint.want({ t: 'paint', pet: 'a1', slot: 0, card: red }, S) && !paint.want({ t: 'paint', pet: 'a1', slot: 1, card: red }, S) && !paint.want({ t: 'paint', pet: 'a1', slot: 0, card: green }, S), 'the paint is the red card on Furball\'s green swatch: not her other swatch, not another card');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
