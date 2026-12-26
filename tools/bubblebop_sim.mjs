// bubblebop_sim.mjs — plays whole Bubblebop runs with a bot, to tune the blind targets (Plans/BUBBLEBOP_PLAN.md: "tuned
// with a bot that plays whole runs"; owner, 2026-12-11: "tune targets with a bot").
//   node tools/bubblebop_sim.mjs [--runs=100] [--scale=1] [--seed=sim] [--bot=table|real] [--quiet]
//     --scale   every blind's target is multiplied by this (Balatro's own ante scaling knob), to try a tuning
// THE BOT. On the board it pops the path that scores most BY THE HAND TABLE (hand levels counted; what its jokers do is
// not: it does not plan around them). In the shop it buys what a careful player would: a voucher when it can keep $5
// back, jokers while it has room, planets (used at once), Celestial and Buffoon packs, an item to keep; it rerolls
// when rich. Through face-down bubbles it pops a chain of 5 blind. It does not use tarots, spectrals, Bombs or Magnets,
// and never skips a blind. So its win rate is a FLOOR:
// a person who builds around their jokers and uses their items does better.
// --bot=real (the stronger bot; owner, 2026-12-11: "stronger bot first"): of its candidate chains (the best by the hand
// table for each kind of poker hand on the board, up to 5) it TRIES each for real, on a copy of the run replayed from
// its record, and pops the one that beats the blind or scores most WITH ITS JOKERS. About 20 times slower a run.
// It prints the win rate and where the lost runs ended.
import * as E from '../bubblebop/js/solo.js';
import * as Eng from '../bubblebop/js/engine.js';
import { step, nodeHook } from '../overworld/tests/bubblebop_lib.mjs';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const RUNS = +arg('runs', 100), SCALE = +arg('scale', 1), SEED = arg('seed', 'sim'), BOT = arg('bot', 'table'), QUIET = process.argv.includes('--quiet');
Eng._simScale(SCALE);

function shop(S) {
	const v = () => E.view(S), buy = (a) => E.act(S, a).ok;
	// a voucher, when $5 can be kept back
	for (let i = 0; i < (v().vouchers || []).length; i++) if (v().vouchers[i].cost + 5 <= v().dollars) buy({ t: 'voucher', i });
	for (let round = 0; round < 4; round++) {
		// the shop's cards: jokers while there is room, planets (used at once)
		for (let i = 0; i < (v().shopJokers || []).length; i++) {
			const c = v().shopJokers[i]; if (!c || c.cost > v().dollars) continue;
			if (c.set === 'Joker' && v().jokers.length < v().jokerSlots) { if (buy({ t: 'joker', i })) i--; }
			else if (c.set === 'Planet' && v().cards.length < v().cardSlots) { if (buy({ t: 'joker', i })) { buy({ t: 'use', i: v().cards.length - 1 }); i--; } }
		}
		// packs: a planet (the first), a joker (the first there is room for)
		for (let i = 0; i < (v().packs || []).length; i++) {
			const k = v().packs[i]; if (!/Celestial|Buffoon/.test(k.name) || k.cost + 2 > v().dollars) continue;
			if (/Buffoon/.test(k.name) && v().jokers.length >= v().jokerSlots) continue;
			if (!buy({ t: 'pack', i })) continue;
			for (let g = 0; g < 6 && S.phase === 'pack'; g++) { const n = v().pack.cards.length; let took = false; for (let j = 0; j < n && !took; j++) took = buy({ t: 'take', i: j }); if (!took) buy({ t: 'skip' }); }
			i--;
		}
		// an item to keep, a hand for the next blind
		const sh = v().shop || [], ki = sh.findIndex((o) => o.k === 'keep' && !o.sold);
		if (ki >= 0 && sh[ki].price + 6 <= v().dollars) buy({ t: 'buy', i: ki });
		// reroll while rich and there is something to want
		if (v().dollars >= v().reroll + 12 && v().jokers.length < v().jokerSlots) { if (!buy({ t: 'reroll' })) break; } else break;
	}
	const hi = (v().shop || []).findIndex((o) => o.k === 'hand');
	if (hi >= 0 && v().dollars >= 14) buy({ t: 'buy', i: hi });
	buy({ t: 'next' });
}

/**
 * Face-down bubbles (The House, The Mark, The Fish, The Wheel): the suites' bot leaves them out of its paths, which on The
 * House's first board leaves it one bubble at a time. A person pops a long chain blind. So does this: when fewer than 5
 * bubbles are face up, the longest straight run of bubbles in a row is popped, whatever it holds. -> true if it popped
 */
function blindPop(S) {
	const v = E.view(S), up = v.board.flat().filter((c) => c && !c.down).length;
	if (up >= 5) return false;
	const n = Math.min(5, v.chainMax);
	for (let y = 0; y < v.h; y++) for (let x = 0; x + n <= v.w; x++) { const path = []; for (let i = 0; i < n; i++) if (v.board[x + i][y]) path.push([x + i, y]); if (path.length === n && E.act(S, { t: 'pop', path }).ok) { if (S.phase === 'eval') E.act(S, { t: 'cash' }); return true; } }
	return false;
}
// ---- the stronger bot
const RANK = { Ace: 14, King: 13, Queen: 12, Jack: 11 }, rk = (c) => RANK[c.rank] || +c.rank, chip = (c) => (c.rank === 'Ace' ? 11 : RANK[c.rank] ? 10 : +c.rank);
/** The poker hand of up to 5 face-up bubbles and what the hand table pays for it. */
function tableScore(cards, L) {
	const n = cards.length, counts = {}; for (const c of cards) counts[rk(c)] = (counts[rk(c)] || 0) + 1;
	const g = Object.entries(counts).map(([r, k]) => [k, +r]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
	const flush = n === 5 && cards.every((c) => c.suit === cards[0].suit), rs = [...new Set(cards.map(rk))].sort((a, b) => a - b);
	const straight = n === 5 && rs.length === 5 && (rs[4] - rs[0] === 4 || rs.join() === '2,3,4,5,14');
	const sum = (f) => cards.filter(f).reduce((t, c) => t + chip(c), 0), of = (...r) => (c) => r.includes(rk(c));
	let name, chips;
	if (straight && flush) { name = 'Straight Flush'; chips = sum(() => true); }
	else if (g[0][0] === 4) { name = 'Four of a Kind'; chips = sum(of(g[0][1])); }
	else if (g[0][0] === 3 && g[1] && g[1][0] === 2) { name = 'Full House'; chips = sum(() => true); }
	else if (flush) { name = 'Flush'; chips = sum(() => true); }
	else if (straight) { name = 'Straight'; chips = sum(() => true); }
	else if (g[0][0] === 3) { name = 'Three of a Kind'; chips = sum(of(g[0][1])); }
	else if (g[0][0] === 2 && g[1] && g[1][0] === 2) { name = 'Two Pair'; chips = sum(of(g[0][1], g[1][1])); }
	else if (g[0][0] === 2) { name = 'Pair'; chips = sum(of(g[0][1])); }
	else { name = 'High Card'; chips = Math.max(...cards.map(chip)); }
	const b = L[name] || { chips: 0, mult: 1 };
	return { name, score: (b.chips + chips) * b.mult };
}
/** The candidates: the best path by the hand table for each kind of hand, the 5 best kinds. */
function candidates(v) {
	const best = {}, W = v.w, H = v.h, at = (x, y) => (x >= 0 && x < W && y >= 0 && y < H ? v.board[x][y] : null), max = Math.min(5, v.chainMax);
	const rings = (path) => !v.bell || path.some((p) => p[0] === v.bell[0] && p[1] === v.bell[1]);   // (Cerulean Bell)
	const walk = (path, cards) => {
		const t = tableScore(cards, v.handLevels), key = t.name + ':' + cards.length;
		if (rings(path)) if (!best[key] || t.score > best[key].score) best[key] = { score: t.score, path: path.map((p) => p.slice()) };
		if (path.length >= max) return;
		const [x, y] = path[path.length - 1];
		for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { if (!dx && !dy) continue; const c = at(x + dx, y + dy); if (!c || c.down || path.some((p) => p[0] === x + dx && p[1] === y + dy)) continue; path.push([x + dx, y + dy]); cards.push(c); walk(path, cards); path.pop(); cards.pop(); }
	};
	for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) { const c = at(x, y); if (c && !c.down) walk([[x, y]], [c]); }
	return Object.values(best).sort((a, b) => b.score - a.score).slice(0, 5).map((b) => b.path);
}
/** Pop the candidate that does best when it is really popped (on a copy of the run). */
function realPop(S) {
	const v = E.view(S), cands = candidates(v);
	if (!cands.length) return void step(nodeHook(E, S), 'best');
	let pick = cands[0], top = -1;
	if (cands.length > 1) for (const path of cands) {
		const T = E.replay(S.seed, S.acts); if (!T || !E.act(T, { t: 'pop', path }).ok) continue;
		const worth = T.phase === 'lost' ? 0 : T.phase !== 'play' ? 1e15 + path.length : E.view(T).score - v.score + 1;
		if (worth > top) { top = worth; pick = path; }
		if (worth >= 1e15) break;   // (it beats the blind: enough)
	}
	E.act(S, { t: 'pop', path: pick });
	if (S.phase === 'eval') E.act(S, { t: 'cash' });
}

const ends = {}, bosses = {}; let wins = 0, errors = 0; const t0 = Date.now();
for (let k = 0; k < RUNS; k++) {
	const S = E.create(SEED + '-' + k), H = nodeHook(E, S);
	try {
		for (let guard = 0; guard < 6000 && S.phase !== 'lost' && S.phase !== 'won'; guard++) {
			if (S.phase === 'shop') shop(S);
			else if (S.phase === 'pack') E.act(S, { t: 'skip' });
			else if (S.phase === 'play' && blindPop(S)) { /* a chain through face-down bubbles */ }
			else if (S.phase === 'play' && BOT === 'real') realPop(S);
			else step(H, 'best');
		}
	} catch (e) { errors++; if (!QUIET) console.log('  error in run', k, String(e && e.message)); }
	const v = E.view(S);
	if (S.phase === 'won') wins++;
	else { ends[v.ante] = (ends[v.ante] || 0) + 1; if (v.blind && v.blind.boss) bosses[v.blind.name] = (bosses[v.blind.name] || 0) + 1; }
}
const pct = (n) => (100 * n / RUNS).toFixed(0) + '%';
console.log(`Bubblebop sim (${BOT} bot): ${RUNS} runs, targets x${SCALE}, rules revision ${E.RULES_REV}: ${wins} won (${pct(wins)}), ${errors} errors, ${Math.round((Date.now() - t0) / 1000)} s`);
console.log('  lost on ante: ' + [1, 2, 3, 4, 5, 6, 7, 8].map((a) => a + ': ' + pct(ends[a] || 0)).join('   '));
let reach = RUNS; console.log('  reached ante: ' + [1, 2, 3, 4, 5, 6, 7, 8].map((a) => { const s = a + ': ' + pct(reach); reach -= ends[a] || 0; return s; }).join('   '));
if (!QUIET) console.log('  bosses that ended runs: ' + Object.entries(bosses).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([n, c]) => n + ' ' + c).join(', '));
