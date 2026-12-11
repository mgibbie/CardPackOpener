// bubblebop_jokers2_test.mjs — BUBBLEBOP'S MAPPED JOKERS (stage 2, batch 2): the 25 whose Balatro text speaks of
// discards, of cards held in hand or of hand size, read on the board by the plan's glossary:
//   a discard            a tool used (a Bomb's cleared bubbles are the cards discarded; a Magnet discards none)
//   cards held in hand   the ring: the bubbles round the chain
//   hand size            the longest chain (hand size - 3: 5 at the start; never under 4)
// Each of the 25 is played here and what it does is checked against the same run without it.
//   node overworld/tests/bubblebop_jokers2_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const FACES = ['Jack', 'Queen', 'King'];
const NOM = (r) => (r === 'Ace' ? 11 : FACES.includes(r) ? 10 : +r), ID = (r) => ({ Ace: 14, King: 13, Queen: 12, Jack: 11 }[r] || +r);
const SEED = 'map-1';
/** A run on SEED with these jokers held, its first blind taken. */
// (runs of rules revision 7, where a tool used was a discard and Bomb and Magnet shared 3 charges: those rules must
// still play. Under the inventory the Bomb alone is the discard: bubblebop_items_test.mjs plays these jokers there.)
const run = (keys = [], seed = SEED) => { const S = E.create(seed, 7), js = keys.map(give); E.act(S, { t: 'blind' }); return { S, js, G: nodeHook(E, S) }; };
const cells = (v) => { const out = []; for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) if (v.board[x][y]) out.push([x, y]); return out; };
const around = (v, [x, y], self) => { const out = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy && !self) continue; const c = (v.board[x + dx] || [])[y + dy]; if (c) out.push(c); } return out; };
/** What one chain scores with these jokers held (`first` is done before it, in the run with and the run without). */
const pop = (keys, path, first) => { const r = run(keys); if (first) first(r.S); const s0 = E.view(r.S).score; return E.act(r.S, { t: 'pop', path }).ok ? E.view(r.S).score - s0 : null; };
const text = (c) => E.view({ seed: SEED, acts: Eng.recipe().acts }) && Eng.view().jokers.find((j) => j.id === c.sort_id).text;

try {
	const V0 = E.view(run().S);
	const mapped = Object.entries(JOKERS).filter(([, j]) => j.kind === 'mapped');
	A(mapped.length === 25 && mapped.every(([k, j]) => live(k) && j.batch === 2 && j.text), 'the 25 mapped jokers are live (batch 2), each with its own text for the board');
	{
		const r = run(mapped.map(([k]) => k).slice(0, 5)), v = E.view(r.S);
		A(v.jokers.every((j) => j.text.startsWith(JOKERS[j.key].text)) && /each Bomb you have left/.test(v.jokers.find((j) => j.key === 'j_banner').text), 'a mapped joker reads as the plan words it (Banner: "+30 Chips for each Bomb you have left")', v.jokers.map((j) => j.text));
	}

	// ---- the chain
	{
		const P3 = [[0, 0], [1, 0], [2, 0]], P4 = [[0, 0], [1, 0], [2, 0], [3, 0]];
		const m3 = E.preview(run().S, P3).base.mult, b3 = pop([], P3), b4 = pop([], P4);
		A(pop(['j_half'], P3) === b3 / m3 * (m3 + 20) && pop(['j_half'], P4) === b4, 'Half Joker: +20 Mult on a chain of 3 bubbles, nothing on a chain of 4', [b3, pop(['j_half'], P3), b4]);
		A(pop(['j_stencil'], P3) === b3 * 5 && pop(['j_stencil', 'j_half'], P3) === b3 / m3 * (m3 * 4 + 20), 'Joker Stencil: X1 Mult for each empty joker slot and itself (X5 alone; X4 with one other joker)', [b3, pop(['j_stencil'], P3)]);
		A(pop(['j_banner'], P3) === (b3 / m3 + 90) * m3, 'Banner: +30 Chips for each tool charge left (3 at the start: +90)');
		const used = (S) => { E.act(S, { t: 'magnet', a: [5, 5], b: [6, 6] }); E.act(S, { t: 'magnet', a: [5, 5], b: [6, 6] }); E.act(S, { t: 'magnet', a: [4, 5], b: [4, 6] }); };
		const b3u = pop([], P3, used);
		A(pop(['j_mystic_summit'], P3) === b3 && pop(['j_mystic_summit'], P3, used) === b3u / m3 * (m3 + 15) && pop(['j_banner'], P3, used) === b3u, 'Mystic Summit: +15 Mult once no tool charge is left (three Magnets used), nothing before; Banner then adds nothing');
		A(pop(['j_ice_cream'], P3) === (b3 / m3 + 100) * m3, 'Ice Cream: +100 Chips on the first chain');
		A(pop(['j_stuntman'], P3) === (b3 / m3 + 250) * m3, 'Stuntman: +250 Chips');
	}

	// ---- the ring is the hand held
	{
		const one = (keys, c, first) => pop(keys, [c], first);
		const pick = (f) => cells(V0).map((c) => [c, f(around(V0, c))]).sort((a, b) => b[1] - a[1])[0];
		const [kc, kn] = pick((ring) => ring.filter((c) => c.rank === 'King').length), base = one([], kc), nom = NOM(V0.board[kc[0]][kc[1]].rank);
		A(kn >= 1 && base === 5 + nom && one(['j_baron'], kc) === Math.floor(base * Math.pow(1.5, kn)), `Baron: each King in the ring gives X1.5 Mult (a bubble with ${kn} King${kn > 1 ? 's' : ''} round it: ${base} becomes ${Math.floor(base * Math.pow(1.5, kn))})`, [kn, base, one(['j_baron'], kc)]);
		A(one(['j_mime', 'j_baron'], kc) === Math.floor(base * Math.pow(1.5, 2 * kn)), 'Mime: the ring\'s abilities are retriggered (Baron\'s Kings count twice)', [one(['j_mime', 'j_baron'], kc)]);
		const [qc, qn] = pick((ring) => ring.filter((c) => c.rank === 'Queen').length), qb = one([], qc);
		A(qn >= 1 && one(['j_shoot_the_moon'], qc) === qb * (1 + 13 * qn), `Shoot the Moon: each Queen in the ring gives +13 Mult (${qn} of them)`, [qn, qb, one(['j_shoot_the_moon'], qc)]);
		const corner = [0, 0], ring = around(V0, corner), low = ring.slice().sort((a, b) => ID(a.rank) - ID(b.rank))[0], cb = one([], corner);
		A(ring.length === 3 && one(['j_raised_fist'], corner) === cb * (1 + 2 * NOM(low.rank)), `Raised Fist: double the rank of the lowest bubble in the ring is added to Mult (a corner bubble has 3 round it; the lowest is a ${low.rank})`, [cb, one(['j_raised_fist'], corner), low.rank]);
		const [fc, fn] = pick((ring) => ring.filter((c) => FACES.includes(c.rank)).length);
		const park = (keys) => { const r = run(keys); Eng._G().GAME.probabilities.normal = 2; const d0 = E.view(r.S).dollars; E.act(r.S, { t: 'pop', path: [fc] }); return E.view(r.S).dollars - d0; };
		A(fn >= 2 && park([]) === 0 && park(['j_reserved_parking']) === fn, `Reserved Parking: each face bubble in the ring may give $1 (with the odds made certain for the test: $${fn} for ${fn} face bubbles)`, [fn, park(['j_reserved_parking'])]);
	}

	// ---- the longest chain is the hand size
	{
		const cm = (keys) => E.view(run(keys).S).chainMax, tools = (keys) => E.view(run(keys).S).tools, hands = (keys) => E.view(run(keys).S).hands;
		A(cm([]) === 5 && cm(['j_juggler']) === 6 && cm(['j_troubadour']) === 7 && cm(['j_turtle_bean']) === 10, 'Juggler: chains of up to 6. Troubadour: up to 7. Turtle Bean: up to 10', [cm(['j_juggler']), cm(['j_troubadour']), cm(['j_turtle_bean'])]);
		A(hands([]) === 4 && hands(['j_troubadour']) === 3, 'Troubadour: -1 hand each round');
		A(cm(['j_merry_andy']) === 4 && tools(['j_merry_andy']) === 6, 'Merry Andy: +3 tool charges each round, chains of up to 4');
		A(cm(['j_stuntman']) === 4 && cm(['j_stuntman', 'j_merry_andy']) === 4 && cm(['j_stuntman', 'j_juggler']) === 4 && cm(['j_stuntman', 'j_troubadour']) === 5, 'Stuntman: -2 chain length, but a chain is never under 4 (with Merry Andy as well: still 4; with Troubadour: 5)');
		A(tools(['j_drunkard']) === 4, 'Drunkard: +1 tool charge each round');
		A(hands(['j_burglar']) === 7 && tools(['j_burglar']) === 0, 'Burglar: +3 hands and no tool charges when a blind is taken');
		// Turtle Bean shrinks by 1 a round; a chain of 7 with it scores its best 5
		const r = run(['j_turtle_bean']), P = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], [6, 0]], pv = E.preview(r.S, P);
		A(pv.ok && pv.n === 7 && pv.spare.length === 2 && E.act(r.S, { t: 'pop', path: P }).ok && E.view(r.S).discard === 7, 'with Turtle Bean a chain of 7 is popped: its best 5 are the hand (' + pv.hand + '), the other 2 pop unscored');
		for (let i = 0; i < 30 && r.S.phase === 'play'; i++) step(r.G, 'best');
		if (r.S.phase === 'eval') E.act(r.S, { t: 'cash' });
		E.act(r.S, { t: 'next' }); E.act(r.S, { t: 'blind' });
		A(r.S.level === 2 && E.view(r.S).chainMax === 9, 'Turtle Bean: one shorter the next round (9)', [r.S.phase, r.S.level, E.view(r.S).chainMax]);
	}

	// ---- a tool used is a discard; a Bomb's bubbles are the cards discarded
	{
		const byBomb = (f) => cells(V0).map((c) => [c, f(around(V0, c, true))]).sort((a, b) => b[1] - a[1]);
		const [fc, fn] = byBomb((cs) => cs.filter((c) => FACES.includes(c.rank)).length)[0], few = byBomb((cs) => cs.filter((c) => FACES.includes(c.rank)).length).pop();
		const bombMoney = (keys, at) => { const r = run(keys), d0 = E.view(r.S).dollars; E.act(r.S, { t: 'bomb', at }); return E.view(r.S).dollars - d0; };
		A(fn >= 3 && few[1] < 3 && bombMoney(['j_faceless'], fc) === 5 && bombMoney(['j_faceless'], few[0]) === 0 && bombMoney([], fc) === 0, `Faceless Joker: $5 when one Bomb clears 3 or more face bubbles (${fn} here), nothing for fewer`, [fn, few[1]]);
		{
			const r = run(['j_mail']), id = Eng._G().GAME.current_round.mail_card.id, v = E.view(r.S);
			const [mc, mn] = cells(v).map((c) => [c, around(v, c, true).filter((x) => ID(x.rank) === id).length]).sort((a, b) => b[1] - a[1])[0], d0 = v.dollars;
			E.act(r.S, { t: 'bomb', at: mc });
			A(mn >= 1 && E.view(r.S).dollars - d0 === 5 * mn, `Mail-In Rebate: $5 for each bubble of the round's rank a Bomb clears (${mn} of them: $${5 * mn})`, [mn, E.view(r.S).dollars - d0]);
		}
		{
			const r = run(['j_castle']), suit = Eng._G().GAME.current_round.castle_card.suit, v = E.view(r.S);
			const [cc, cn] = cells(v).map((c) => [c, around(v, c, true).filter((x) => x.suit === suit).length]).sort((a, b) => b[1] - a[1])[0];
			E.act(r.S, { t: 'bomb', at: cc });
			A(cn >= 1 && r.js[0].ability.extra.chips === 3 * cn && new RegExp('Currently \\+' + 3 * cn + ' Chips').test(E.view(r.S).jokers[0].text), `Castle: +3 Chips for each bubble of the round's suit a Bomb clears (${cn} ${suit}: +${3 * cn}), and its text counts them`, [cn, r.js[0].ability.extra.chips, E.view(r.S).jokers[0].text]);
		}
		{
			const r = run(['j_ramen', 'j_yorick', 'j_hit_the_road']), v = E.view(r.S), jacks = around(v, [3, 3], true).filter((c) => c.rank === 'Jack').length;
			E.act(r.S, { t: 'magnet', a: [0, 0], b: [1, 1] });
			const x0 = r.js[0].ability.x_mult;
			E.act(r.S, { t: 'bomb', at: [3, 3] });
			A(x0 === 2 && Math.abs(r.js[0].ability.x_mult - (2 - 0.09)) < 1e-9, 'Ramen: X2 Mult, less X0.01 for each bubble a Bomb clears (9: X1.91); a Magnet clears none', [x0, r.js[0].ability.x_mult]);
			A(Math.abs(r.js[2].ability.x_mult - (1 + 0.5 * jacks)) < 1e-9, `Hit the Road: X0.5 Mult for each Jack a Bomb clears this round (${jacks} in that Bomb)`, [jacks, r.js[2].ability.x_mult]);
			const r2 = run(['j_drunkard', 'j_yorick']); E.act(r2.S, { t: 'bomb', at: [1, 1] }); E.act(r2.S, { t: 'bomb', at: [5, 1] });
			const before = r2.js[1].ability.x_mult; E.act(r2.S, { t: 'bomb', at: [3, 2] });
			A(before === 1 && r2.js[1].ability.x_mult === 2, 'Yorick: X1 Mult for every 23 bubbles Bombs clear (18 after two Bombs: nothing yet; 27 after the third: X2)', [before, r2.js[1].ability.x_mult]);
		}
		{
			const r = run(['j_green_joker']); E.act(r.S, { t: 'pop', path: [[0, 0]] }); E.act(r.S, { t: 'pop', path: [[1, 0]] });
			const m2 = r.js[0].ability.mult; E.act(r.S, { t: 'magnet', a: [3, 3], b: [4, 4] }); const m1 = r.js[0].ability.mult; E.act(r.S, { t: 'bomb', at: [5, 5] });
			A(m2 === 2 && m1 === 1 && r.js[0].ability.mult === 0, 'Green Joker: +1 Mult a hand played, -1 a tool used (a Magnet as well as a Bomb)', [m2, m1, r.js[0].ability.mult]);
		}
		{
			// Delayed Gratification: $2 a tool charge when no tool was used in the round
			const end = (keys, tool) => { const r = run(keys); if (tool) E.act(r.S, { t: 'magnet', a: [5, 5], b: [6, 6] }); for (let i = 0; i < 30 && r.S.phase === 'play'; i++) step(r.G, 'best'); const ph = r.S.phase; if (ph === 'eval') E.act(r.S, { t: 'cash' }); return [ph, E.view(r.S).dollars]; };
			const a = end([]), b = end(['j_delayed_grat']), c = end([], true), d = end(['j_delayed_grat'], true);
			A(b[1] === a[1] + 6 && d[1] === c[1], 'Delayed Gratification: $2 for each of the 3 tool charges when the blind is beaten with no tool used; nothing once a Magnet was', [a, b, c, d]);
		}
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
