// geekchess/js/urun.js — the USURPER-LIKE RUN (Plans/GEEK_CHESS_PLAN.md stage 5; the owner's study of Usurper,
// Desktop/Research/geekchess/usurper_rules.md). Pure and deterministic like run.js (which dispatches here for mode 'usurp'):
//   10 rounds, one match each; one loss ends the run. Rounds 1, 4, 7: a faction's Ruler (its deck tier 1 / 2 / 3); 2, 5, 8:
//   its Regent (the same, with elite units); 3, 6, 9: a Lord (a boss with its own rule); 10: a final boss.
//   You pick a starting deck (6 cards; a faction's Ruler), then a gambit (1 of 2). After every win a DRAFT: add 1 of 3 cards,
//   or remove one; after a Regent first a reward (an elite recruit, a card upgraded: 1 less Power, or a card promoted); after
//   a Lord a Ruler upgrade (1 of 3, kept for the run); after rounds 4 and 7 a gambit (1 of 2). Reserves refill between rounds.
//   Your Power: 2 to start, +1 a turn, at most 9. Theirs by tier: 1 +1, 3 +1, 3 +2; the final boss 5 +2.
//
//   newRun({ seed, level }) -> run       runActions(run)       runAct(run, a) -> the next run
//   a: { k: 'deck', key } | { k: 'pick', i } (a gambit, reward or upgrade) | { k: 'add', i } | { k: 'remove', i }
//      | { k: 'go' } | { k: 'move', a } (a match's action) | { k: 'resign' }
import * as E from './engine.js';
import { UNITS } from './content/units.js';
import { UGAMBITS, RULER_UPGRADES, withUpgrade, factionDeck, mixedDeck, RULERS_U, LORDS, FINALS, START_DECKS, freshCard, promotable } from './content/usurp.js';
import { RULESETS } from './content/rulesets.js';
import { streams, hashStr } from '../../site/plat/rng.js';

/** TUNE: the balance knob (stage 7; tools/geekchess-sim.mjs tries values): the opponent's strength, 1 = as tuned. */
export const TUNE = { foe: 1.25 };   // (the owner, 2026-12-23, option 2: a little stronger — at 1, 4 of 8 simulated runs were won; 1.25 leaves rounds
// 1-3 as they were and gives later opponents about 1 more Power; to be tuned again from real runs)
// ENDLESS (the owner, 2026-12-23: for all four rulesets, no extra stars): a won run may go on ({ k: 'endless' }) against ever
// harder opponents; its stars stay what the run had earned when it was won (run.starsWon).
export const URUN = Object.freeze({
	ROUNDS: 10, POWER: { start: 2, income: 1, cap: 9 }, FOE_POWER: [[1, 1], [3, 1], [3, 2], [5, 2]], STARS: { MATCH: 2, BOSS: 5, WIN: 25 },
});
const rng = (run, name) => streams(run.seed)(name);
const lad = (run, n) => (run.ladder || 0) >= n;   // (the Decrees, content/ladders.js; cumulative)
const kindOf = (round) => (round > 10 ? (round % 3 === 0 ? 'final' : 'lord') : round === 10 ? 'final' : round % 3 === 1 ? 'ruler' : round % 3 === 2 ? 'regent' : 'lord');   // (Endless: Lords, and every third a final boss)
const tierOf = (round) => (round >= 10 ? 4 : Math.ceil(round / 3));

export function newRun({ seed = 1, level = 1, ladder = 0 } = {}) {
	const run = {
		rev: 1, mode: 'usurp', seed: typeof seed === 'string' ? hashStr(seed) : seed >>> 0, seedStr: String(seed), level,
		ladder, round: 1, phase: 'deck', faction: null, deck: [], gambits: [], tiles: {}, upgrades: [], queue: [], offer: null, steps: [],
		match: null, won: 0, bosses: 0, log: [], last: null,
	};
	run.queue = opponents(run);
	return run;
}
/** The ten opponents, rolled for the run: factions for the Rulers and Regents, three different Lords, a final boss. */
function opponents(run) {
	const r = rng(run, 'queue'), facs = ['realm', 'clan', 'arsenal', 'dynasty'], lords = Object.keys(LORDS);
	r.shuffle(lords);
	const out = [];
	for (let round = 1; round <= URUN.ROUNDS; round++) {
		const kind = kindOf(round);
		if (kind === 'ruler') out.push({ kind, faction: facs[r.int(4)] });
		else if (kind === 'regent') out.push({ kind, faction: out[out.length - 1].faction });
		else if (kind === 'lord') out.push({ kind, boss: lords[(round / 3 - 1) | 0] });
		else out.push({ kind, boss: Object.keys(FINALS)[r.int(3)] });
	}
	return out;
}
export const foeOf = (run) => {
	while (run.queue.length < run.round) {   // (Endless: more opponents as the run goes on)
		const round = run.queue.length + 1, r = rng(run, 'queue:' + round), kind = kindOf(round);
		run.queue.push(kind === 'final' ? { kind, boss: Object.keys(FINALS)[r.int(3)] } : { kind, boss: Object.keys(LORDS)[r.int(Object.keys(LORDS).length)] });
	}
	return run.queue[run.round - 1];
};
export const foeName = (o) => (o.kind === 'ruler' ? RULERS_U[o.faction] : o.kind === 'regent' ? RULERS_U[o.faction] + "'s Regent" : (LORDS[o.boss] || FINALS[o.boss]).name);
export const foeText = (o) => (o.kind === 'ruler' ? 'Uses its own faction\'s units.' : o.kind === 'regent' ? 'Uses its faction\'s units, and their elites.' : (LORDS[o.boss] || FINALS[o.boss]).text);

// ---------------------------------------------------------------- actions
export function runActions(run) {
	const out = [];
	if (run.phase === 'won' && !run.endless) out.push({ k: 'endless' });
	if (run.phase === 'deck') Object.keys(START_DECKS).forEach((key) => out.push({ k: 'deck', key }));
	else if (run.phase === 'offer') {
		const o = run.offer;
		if (o.kind === 'draft') { o.options.forEach((_, i) => out.push({ k: 'add', i })); if (run.deck.length > 1 && (!lad(run, 2) || run.lastKind === 'lord')) run.deck.forEach((_, i) => out.push({ k: 'remove', i })); }   // (Decree 2: removing only after a Lord)
		else o.options.forEach((_, i) => out.push({ k: 'pick', i }));
	} else if (run.phase === 'next') out.push({ k: 'go' });
	return out;
}
const same = (x, a) => x.k === a.k && x.i === a.i && x.key === a.key;
export function runAct(prev, a) {
	const run = clone(prev);
	run.log.push(a);
	if (a.k === 'move') { if (run.phase !== 'match') throw new Error('no match on'); run.match = E.act(run.match, a.a); if (run.match.result) settle(run); return run; }
	if (a.k === 'resign') { if (run.phase !== 'match') throw new Error('no match on'); run.match = null; run.phase = 'lost'; run.last = { won: false, why: 'resigned' }; return run; }
	if (!runActions(prev).some((x) => same(x, a))) throw new Error('not now: ' + JSON.stringify(a));
	if (a.k === 'deck') { run.faction = a.key; run.deck = START_DECKS[a.key].map((k) => freshCard(k)); run.steps = ['gambit']; return nextStep(run); }
	if (a.k === 'pick') {
		const o = run.offer, opt = o.options[a.i], r = rng(run, 'apply:' + run.round + ':' + run.log.length);
		if (o.kind === 'gambit') { run.gambits.push(opt); UGAMBITS[opt].apply(run, r); }
		else if (o.kind === 'ruler') { run.tiles = withUpgrade(run.tiles, opt); run.upgrades.push(opt); }
		else if (o.kind === 'regent') {
			if (opt.what === 'recruit') run.deck.push(freshCard(opt.type));
			else if (opt.what === 'upgrade') run.deck[opt.i].cost = Math.max(0, run.deck[opt.i].cost - 1);
			else if (opt.what === 'promote') run.deck[opt.i].type += '_p';
		}
		return nextStep(run);
	}
	if (a.k === 'add') { run.deck.push(freshCard(run.offer.options[a.i])); return nextStep(run); }
	if (a.k === 'remove') { run.deck.splice(a.i, 1); return nextStep(run); }
	if (a.k === 'go') return startMatch(run);
	if (a.k === 'endless') { run.starsWon = starsFor(run); run.endless = 1; for (const c of run.deck) if (!c.noRefill) c.res = c.max; run.round++; run.steps = ['draft']; foeOf(run); return nextStep(run); }
	throw new Error('unknown run action ' + a.k);
}
const clone = (o) => { const { match, ...rest } = o; const c = structuredClone(rest); c.match = match; return c; };
/** The next reward step (a gambit, a Regent's reward, a Ruler upgrade, the draft), or the next opponent. */
function nextStep(run) {
	run.offer = null;
	const step = run.steps.shift();
	if (!step) { run.phase = 'next'; return run; }
	const r = rng(run, 'offer:' + run.round + ':' + step + ':' + run.log.length);
	if (step === 'gambit') {
		const pool = Object.keys(UGAMBITS).filter((k) => !run.gambits.includes(k)), first = run.round === 1 && !run.won;
		const options = first ? ['supplier', 'lender'] : [];
		while (!first && options.length < 2 && pool.length) options.push(pool.splice(r.int(pool.length), 1)[0]);
		run.offer = { kind: 'gambit', options };
	} else if (step === 'regent') {
		const el = Object.values(UNITS).filter((u) => u.elite).map((u) => u.key), up = run.deck.map((c, i) => [c, i]).filter(([c]) => c.cost > 0), pr = run.deck.map((c, i) => [c, i]).filter(([c]) => promotable(c));
		const options = [{ what: 'recruit', type: el[r.int(el.length)] }];
		if (up.length) options.push({ what: 'upgrade', i: up[r.int(up.length)][1] });
		if (pr.length) options.push({ what: 'promote', i: pr[r.int(pr.length)][1] });
		run.offer = { kind: 'regent', options };
	} else if (step === 'ruler') {
		const keys = Object.keys(RULER_UPGRADES), options = [];
		while (options.length < 3) { const k = keys.splice(r.int(keys.length), 1)[0]; options.push(k); }
		run.offer = { kind: 'ruler', options };
	} else {
		const pool = Object.values(UNITS).filter((u) => !u.elite).map((u) => u.key), options = [];
		while (options.length < 3) { const k = pool.splice(r.int(pool.length), 1)[0]; options.push(k); }
		run.offer = { kind: 'draft', options };
	}
	run.phase = 'offer';
	return run;
}
// ---------------------------------------------------------------- a match
function startMatch(run) {
	const o = foeOf(run), tier = tierOf(run.round), r = rng(run, 'match:' + run.round);
	const B = o.boss && (LORDS[o.boss] || FINALS[o.boss]);
	const keys = o.kind === 'final' ? mixedDeck(3, r, 14) : B && B.mixed ? mixedDeck(tier, r) : B ? mixedDeck(tier, r) : factionDeck(o.faction, tier, o.kind === 'regent', r);
	const [fs0, fi0] = URUN.FOE_POWER[Math.min(tier, 4) - 1], fs = Math.round(fs0 * TUNE.foe) + Math.max(0, run.round - URUN.ROUNDS), fi = Math.max(1, Math.round(fi0 * TUNE.foe));   // (TUNE: their power)
	const setup = [{ type: 'K', side: 0, x: 4, y: 0 }];
	const ruler = (B && B.ruler) || 'K';
	if (B && B.twins) setup.push({ type: 'K', side: 1, x: 3, y: 7 }, { type: 'K', side: 1, x: 5, y: 7 });
	else setup.push({ type: ruler, side: 1, x: 4, y: 7 });
	if (B && B.hound) setup.push({ type: 'r_hound', side: 1, x: 4, y: 5, mods: { untouchable: 1 } });
	const mine = run.deck.filter((c) => !c.locked).map((c) => ({ type: c.type, cost: c.cost, res: c.res, wild: c.wild, creep: c.creep }));
	// (Decrees 5 and 9: half, then all, of their units promoted)
	const theirs = keys.map((k, i) => ({ type: UNITS[k].promo && (lad(run, 9) || (lad(run, 5) && i % 2 === 1)) ? k + '_p' : k, cost: UNITS[k].cost, res: UNITS[k].res }));
	const ot = lad(run, 7) ? 16 : lad(run, 6) ? 30 : RULESETS.usurp.overtime.at;   // (Decrees 6 and 7: Overtime sooner)
	const rules = { ...RULESETS.usurp, id: 'usurp', overtime: { ...RULESETS.usurp.overtime, at: ot }, ...(lad(run, 8) ? { checkCost: 1 } : {}), ...(B && B.boss ? { boss: B.boss } : {}) };
	const foeTiles = o.kind === 'regent' && lad(run, 3) ? withUpgrade({}, Object.keys(RULER_UPGRADES)[r.int(Object.keys(RULER_UPGRADES).length)]) : (B && B.tiles) || {};   // (Decree 3: Regents come with a Ruler upgrade)
	run.match = E.newMatch({
		rules, setup, seed: r.next(),
		decks: [{ cards: mine, ...URUN.POWER, start: URUN.POWER.start - (lad(run, 1) ? 1 : 0) }, { cards: theirs, start: fs, income: fi, cap: 99, buys: (B && B.buys) || 1 }],
		rulerTiles: [run.tiles, foeTiles],
	});
	run.matchDeck = run.deck.map((c, i) => (c.locked ? -1 : i)).filter((i) => i >= 0);
	run.phase = 'match';
	return run;
}
function settle(run) {
	const m = run.match, won = m.result.winner === 0, o = foeOf(run);
	// what a match did to your cards: their Reserves spent (refilled after, unless they never refill), a creeping card's cost
	run.matchDeck.forEach((di, j) => { const c = run.deck[di], mc = m.decks[0].cards[j]; if (!c || !mc) return; if (c.creep) c.cost = mc.cost; if (c.noRefill) c.res = mc.res; });
	if (lad(run, 4) && m.decks[0].first !== undefined) { const c = run.deck[run.matchDeck[m.decks[0].first]]; if (c) { c.max--; c.res = Math.min(c.res, c.max); if (c.max <= 0) run.deck.splice(run.deck.indexOf(c), 1); } }   // (Decree 4: the first card played loses a Reserve for good)
	run.lastKind = o.kind;
	run.match = null;
	if (!won) { run.phase = 'lost'; run.last = { won: false, why: m.result.why }; return; }
	run.won++;
	if (o.kind === 'lord' || o.kind === 'final') run.bosses++;
	run.last = { won: true, why: m.result.why, foe: foeName(o) };
	if (run.round >= URUN.ROUNDS && !run.endless) { run.phase = 'won'; return; }
	for (const c of run.deck) { if (!c.noRefill) c.res = c.max; if (c.decay) c.cost = Math.max(0, c.cost - 1); if (c.locked) c.locked = 0; }
	run.steps = [...(o.kind === 'regent' ? ['regent'] : o.kind === 'lord' ? ['ruler'] : []), ...([4, 7].includes(run.round) ? ['gambit'] : []), 'draft'];
	run.round++;
	nextStep(run);
}
export const starsFor = (run) => run.starsWon ?? run.won * URUN.STARS.MATCH + run.bosses * URUN.STARS.BOSS + (run.phase === 'won' ? URUN.STARS.WIN : 0);
