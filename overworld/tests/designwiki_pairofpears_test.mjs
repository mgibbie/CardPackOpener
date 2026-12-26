// designwiki_pairofpears_test.mjs — the design wiki's Pair of Pears pages (designwiki/games/pairofpears.js,
// #/pair-of-pears): the rules, and a page for every fruit, condition, charm and level.
//   1. The page's "Exactly" notes are written from the rules' code (pairofpears/js/pear.js). Each claim is PLAYED
//      here on the real engine, so a rules change that makes a note wrong fails this suite:
//        base pair +2 Berries · mismatch -½ Heart · level clear +2 Hearts · the Pears end the level at once
//        Golden +100 Stars a pair · Fresh +20 Berries · Tart +20 Berries +1 Heart for the first 3 pairs, nothing after
//        Juicy triples · Rotten pays nothing and removes the pair for good · a second copy of a condition adds nothing
//        Sticky stays up and pairs by itself · charms sell for half (6 -> 3, 20 -> 10) · the Egg grows by 5
//        a covered mismatch uses Coconut, then Lime, then Rhubarb · the Olive Charm reads the Hearts the level was finished with
//        Eggplant's 4 Tart Kiwis stay after it is sold · Persimmon saves the run once
//   2. The pages (gamewiki_lib.mjs walks them all): every fruit, condition, charm and level of the engine has one, with the
//      game's own names, texts, costs and sell values, and the numbers under its pictures are the engine's.
//   node overworld/tests/designwiki_pairofpears_test.mjs
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { gameWiki } from './gamewiki_lib.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// ---------- 1. the rules the page states, played on the engine ----------
const J = JSON.stringify;
const P = await import(pathToFileURL(path.join(ROOT, 'pairofpears/js/pear.js')).href);
// a run with exactly these cards (ids 1..n), these charms and these numbers
const C = (fruit, conds = {}) => ({ fruit, conditions: { ...conds } });
function run({ cards, charms = [], hearts = 3, berries = 0, pairsMatched = 0, level = 3, deckConditions = {} }) {
	P.startNewRun();
	const s = P.serialize();
	s.level = level; s.hearts = hearts; s.berries = berries; s.stars = 0;
	s.cards = cards.map((c, i) => ({ id: i + 1, fruit: c.fruit, conditions: c.conditions, faceUp: false, matched: false }));
	s.nextId = cards.length + 1; s.first = null; s.flipBackTimer = 0;
	s.round = { mismatchCount: 0, mismatchesByFruit: {}, fruitMatches: {}, pairsMatched, fruitsRevealed: {}, coconut: 0, lime: 0 };
	s.charm.inventory = [0, 1, 2, 3].map(i => (charms[i] ? { id: charms[i], name: P.CHARMS[charms[i]].name, sellValue: Math.max(1, Math.floor(P.CHARMS[charms[i]].cost * 0.5 + 0.5)) } : null));
	s.charm.deckConditions = deckConditions;
	P.reset();
	if (!P.restore(s)) throw new Error('restore refused');
	return () => P.view();
}
const flip = (...ids) => { for (const id of ids) { P.reveal(id); } };
const settle = () => P.update(1);   // (past the ¾ s flip-back)
const filler = [C('orange'), C('orange'), C('kiwi'), C('kiwi')];   // keeps a level from ending on the pair under test

{ const v = run({ cards: [C('apple'), C('apple'), ...filler] }); flip(1, 2);
	A(v().berries === 2 && v().pairs === 1, 'a plain pair pays +2 Berries', JSON.stringify([v().berries, v().pairs])); }
{ const v = run({ cards: [C('apple'), C('orange'), C('apple'), C('orange')] }); flip(1, 2);
	A(v().hearts === 2.5 && v().busy, 'a mismatch costs ½ Heart and the cards are busy turning back', JSON.stringify([v().hearts, v().busy]));
	A(P.revealRefusal(3) !== null, '...and nothing can be flipped while they turn');
	settle();
	A(v().cards.every(c => !c.up) && P.revealRefusal(3) === null, '...then both are face down again'); }
{ const v = run({ cards: [C('apple'), C('apple')], hearts: 3 }); flip(1, 2);
	A(v().phase === 'clear' && v().hearts === 5, 'clearing a level gives +2 Hearts', JSON.stringify([v().phase, v().hearts])); }
{ const v = run({ cards: [C('pear', { special: 1 }), C('pear', { special: 1 }), C('apple', { fresh: 1 }), C('apple', { fresh: 1 })] }); flip(1, 2);
	A(v().phase === 'clear' && v().berries === 2, 'matching the Pears ends the level at once; the pairs left on the table pay nothing', JSON.stringify([v().phase, v().berries])); }
{ const v = run({ cards: [C('apple', { golden: 1 }), C('apple', { golden: 1 }), ...filler] }); flip(1, 2);
	A(v().stars === 100, 'a Golden pair (both cards Golden) is worth +100 Stars: +50 a card', String(v().stars));
	A(P.COND_INFO.golden.desc === 'Matching this pair grants +50 Stars per card.', '...and its text says per card, as Fresh\'s does', P.COND_INFO.golden.desc); }
{ const v = run({ cards: [C('apple', { fresh: 1 }), C('apple', { fresh: 1 }), ...filler] }); flip(1, 2);
	A(v().berries === 22, 'a Fresh pair pays +20 Berries on top of the +2', String(v().berries)); }
{ const v = run({ cards: [C('apple', { fresh: 2 }), C('apple', { fresh: 2 }), ...filler] }); flip(1, 2);
	A(v().berries === 22, 'a second copy of a condition (×2) adds nothing', String(v().berries)); }
{ const v = run({ cards: [C('apple', { tart: 1 }), C('apple', { tart: 1 }), ...filler], pairsMatched: 2 }); flip(1, 2);
	A(v().berries === 22 && v().hearts === 4, 'Tart, as the 3rd pair of the level: +20 Berries and +1 Heart', JSON.stringify([v().berries, v().hearts])); }
{ const v = run({ cards: [C('apple', { tart: 1 }), C('apple', { tart: 1 }), ...filler], pairsMatched: 3 }); flip(1, 2);
	A(v().berries === 2 && v().hearts === 3, 'Tart, as the 4th pair: nothing', JSON.stringify([v().berries, v().hearts])); }
{ const v = run({ cards: [C('apple', { juicy: 1, fresh: 1 }), C('apple', { juicy: 1, fresh: 1 }), ...filler] }); flip(1, 2);
	A(v().berries === 66, 'Juicy triples what its card earns: (1 + 10) × 3 a card = 66 for a Juicy Fresh pair', String(v().berries)); }
{ const v = run({ cards: [C('apple', { rotten: 1, fresh: 1, golden: 1 }), C('apple', { rotten: 1, fresh: 1, golden: 1 }), ...filler] }); flip(1, 2);
	A(v().berries === 0 && v().stars === 0 && P.serialize().charm.rottenRemoved.apple === 2, 'Rotten: the pair pays nothing, whatever else it carries, and its two cards are removed for the rest of the run', JSON.stringify([v().berries, v().stars, P.serialize().charm.rottenRemoved])); }
{ const v = run({ cards: [C('apple', { sticky: 1 }), C('orange'), C('apple', { sticky: 1 }), C('orange'), C('kiwi'), C('kiwi')] }); flip(1, 2); settle();
	A(v().cards.find(c => c.id === 1).up && !v().cards.find(c => c.id === 2).up, 'a Sticky card stays face up after a mismatch');
	flip(3);
	A(v().pairs === 1 && v().cards.find(c => c.id === 3).m, '...and pairs by itself when its partner is flipped (one flip, no guess)', JSON.stringify(v().pairs)); }
{ const v = run({ cards: [C('apple', { flutter: 1 }), C('apple', { flutter: 1 }), ...filler] }); flip(1, 2);
	const peeked = v().cards.filter(c => c.peek);
	A(peeked.length === 1 && P.serialize().cards.find(c => c.id === peeked[0].id).faceUp === false, 'Flutter shows one face-down card as a peek (it is not face up)', JSON.stringify(peeked));
	settle();
	A(v().cards.every(c => !c.peek), '...for about a second'); }
// charms
{ const v = run({ cards: [C('apple'), C('apple'), ...filler], charms: ['grape'] }); flip(1, 2);
	A(v().berries === 4, 'Grape: +4 Berries a pair', String(v().berries)); }
{ const v = run({ cards: [C('apple'), C('apple'), ...filler], charms: ['manzana'] }); flip(1, 2);
	A(v().hearts === 4.5, 'Manzana: an Apple pair gives +1½ Hearts', String(v().hearts)); }
{ const v = run({ cards: [C('lemon'), C('orange'), C('lemon'), C('orange'), C('kiwi'), C('apple'), C('kiwi'), C('apple')], charms: ['coconut', 'lime', 'rhubarb'], berries: 30 });
	flip(1, 2); settle(); flip(1, 2); settle();
	A(v().hearts === 3 && v().berries === 30, 'covered mismatches use Coconut first: the first 2 of a level are free', JSON.stringify([v().hearts, v().berries]));
	flip(1, 2); settle();
	A(v().hearts === 3 && v().berries === 29, '...then Lime (a Lemon is involved): 1 Berry', JSON.stringify([v().hearts, v().berries]));
	flip(5, 6); settle(); flip(5, 6); settle(); flip(5, 6); settle();   // Kiwi: Lime's 2nd-4th
	flip(2, 8);   // Orange + Apple: Lime no longer applies to them -> Rhubarb (more than 15 Berries)
	A(v().hearts === 3 && v().berries === 21, '...then Rhubarb: 5 Berries', JSON.stringify([v().hearts, v().berries])); }
{ const v = run({ cards: [C('apple'), C('orange'), C('apple'), C('orange')], charms: ['onion'] }); flip(1, 2);
	A(v().hearts === 2.5 && v().berries === 4, 'Onion: +4 Berries for the ½ Heart lost', JSON.stringify([v().hearts, v().berries])); }
{ const v = run({ cards: [C('orange'), C('orange')], charms: ['pumpkin', 'egg', 'crabapple'] }); flip(1, 2);
	A(v().hearts === 6, 'Pumpkin: +1 Heart on top of the +2', String(v().hearts));
	A(v().charms[1].sell === 8, 'Egg: bought at sell value 3, +5 a cleared level', String(v().charms[1].sell));
	A(v().berries === 12, 'Crabapple: +10 Berries when no Apple was flipped', String(v().berries)); }
// Olive reads the Hearts the level was FINISHED with (it used to look after the +2 for clearing, and never triggered)
for (const [h0, on] of [[0.5, true], [1, true], [1.5, false], [3, false]]) {
	const v = run({ cards: [C('orange'), C('orange')], charms: ['olive'], hearts: h0 }); flip(1, 2);
	A(v().hearts === h0 + 2 + (on ? 3 : 0) && v().berries === 2 + (on ? 15 : 0), `Olive: finishing a level on ${h0} Heart${h0 === 1 ? '' : 's'} ${on ? 'gives +3 Hearts and +15 Berries on top of the +2' : 'does not trigger it'}`, JSON.stringify([v().hearts, v().berries])); }
{ const v = run({ cards: [C('orange'), C('orange')], charms: ['olive', 'pumpkin'], hearts: 1 }); flip(1, 2);
	A(v().hearts === 1 + 2 + 1 + 3, 'Olive is not put off by Pumpkin\'s Heart either', String(v().hearts)); }
{ const v = run({ cards: [C('apple'), C('orange'), C('apple'), C('orange')], charms: ['persimmon'], hearts: 0.5, berries: 9 }); flip(1, 2);
	A(v().hearts === 1 && v().berries === 0 && !v().charms.some(Boolean), 'Persimmon: at 0 Hearts you are set to 1 Heart, lose your Berries, and the charm is gone', JSON.stringify([v().hearts, v().berries]));
	settle(); flip(1, 2); flip(1); settle(); flip(1, 2); settle();
	A(v().phase === 'over' || v().hearts === 0, '...once: the next time at 0 Hearts the run is over', JSON.stringify([v().phase, v().hearts])); }
{ // the shop: half price back; Eggplant's Kiwis outlive the charm; a bought condition marks every card of its fruit
	const v = run({ cards: [C('orange'), C('orange')], berries: 60, level: 2 }); flip(1, 2);
	P.continueClear();
	const s = P.serialize();
	s.shop.offers = [{ kind: 'charm', id: 'eggplant', cost: 6 }, { kind: 'charm', id: 'persimmon', cost: 20 }, { kind: 'condition', fruit: 'apple', cond: 'tart', cost: P.CONDITION_COST }, { kind: 'sell' }];
	P.reset(); P.restore(s);
	const b0 = v().berries;
	A(P.buy(0) && P.buy(1) && P.buy(2) && v().berries === b0 - 6 - 20 - 15, 'the shop: a charm costs its price, a condition 15 Berries', String(v().berries));
	A(v().charms[0].sell === 3 && v().charms[1].sell === 10, 'charms sell for half their price (6 -> 3, 20 -> 10)', JSON.stringify(v().charms));
	P.pickCharm(0); P.sellHeld();
	P.nextLevel();
	const deck = P._cards();
	A(deck.filter(c => c.fruit === 'kiwi').length === 2 + 4 && deck.filter(c => c.fruit === 'kiwi' && c.conditions.tart).length === 4, 'Eggplant: 4 Tart Kiwis join every later level, even after the charm is sold', JSON.stringify(deck.filter(c => c.fruit === 'kiwi').map(c => c.conditions)));
	A(deck.filter(c => c.fruit === 'apple').length === 2 && deck.filter(c => c.fruit === 'apple').every(c => c.conditions.tart), 'a bought condition is on every card of its fruit from the next level on');
	A(deck.filter(c => c.fruit === 'pear').every(c => c.conditions.special), 'every Pear is Special'); }
A(P.MAX_LEVEL === 13 && P.MAX_HEARTS === 15 && P.CONDITION_COST === 15 && P.LEVEL_DECKS[0].length === 3, 'the numbers the page quotes: 13 levels, 15 Hearts at most, conditions 15 Berries, level 1 is 3 fruits');

// ---------- what the pages say beyond the notes
const PEAR = { special: 1 };
{ const v = run({ cards: [C('apple'), C('orange'), C('apple'), C('orange')], charms: ['rhubarb'], berries: 15 }); flip(1, 2);
	A(v().hearts === 2.5 && v().berries === 15, 'Rhubarb with exactly 15 Berries does not pay: it needs more than 15', JSON.stringify([v().hearts, v().berries])); }
{ const v = run({ cards: [C('kiwi'), C('orange'), C('kiwi'), C('orange')], charms: ['lime'] }); flip(1, 2);
	A(v().hearts === 2.5, 'Lime with no Berries does not pay', String(v().hearts)); }
{ const v = run({ cards: [C('apple'), C('orange'), C('apple'), C('orange')], charms: ['onion', 'coconut'] }); flip(1, 2);
	A(v().hearts === 3 && v().berries === 0, 'Onion pays nothing for a mismatch that was covered', JSON.stringify([v().hearts, v().berries])); }
{ const v = run({ cards: [C('pear', PEAR), C('pear', PEAR), C('apple'), C('orange'), C('apple'), C('orange')], charms: ['crabapple'] }); flip(3, 4); settle(); flip(1, 2);
	A(v().phase === 'clear' && v().berries === 2, 'Crabapple pays nothing once an Apple was flipped', String(v().berries)); }
{ const v = run({ cards: [C('apple', { golden: 1 }), C('orange', { fresh: 1 }), C('apple', { golden: 1 }), C('orange', { fresh: 1 }), C('kiwi'), C('kiwi')], charms: ['plum'] }); flip(1, 2);
	const c = P._cards();
	A(['golden', 'fresh'].every((k) => c[0].conditions[k] && c[1].conditions[k]) && !c[2].conditions.fresh, 'Plum: a mismatch gives each of the two cards what the other has, and only those two', JSON.stringify(c.slice(0, 3).map((x) => x.conditions)));
	A(!Object.keys(P.serialize().charm.deckConditions).length, '...for this level only: it is no deck boost'); }
{ // rotten Pears end their level, then no level has any; rotten Apples leave Crabapple paying every level
	const next = (cards, charms) => { const v = run({ cards, charms, level: 2 }); flip(1, 2); if (v().phase !== 'clear') flip(3, 4); P.continueClear(); P.nextLevel(); return v; };
	const v = next([C('pear', { special: 1, rotten: 1 }), C('pear', { special: 1, rotten: 1 }), C('orange'), C('orange')], []);
	A(v().level === 3 && !P._cards().some((c) => c.fruit === 'pear') && P._cards().length === P.LEVEL_DECKS[2].length * 2 - 2, 'Rotten Pears are gone from the later levels, which then have to be cleared to the last pair', JSON.stringify(P._cards().map((c) => c.fruit)));
	const w = next([C('apple', { rotten: 1 }), C('apple', { rotten: 1 }), C('orange'), C('orange')], ['crabapple']), b0 = w().berries, byFruit = {};
	A(!P._cards().some((c) => c.fruit === 'apple'), 'Rotten Apples are gone too');
	for (const c of P._cards()) (byFruit[c.fruit] = byFruit[c.fruit] || []).push(c.id);
	const order = Object.keys(byFruit).filter((f) => f !== 'pear').concat('pear'); order.forEach((f) => flip(...byFruit[f]));
	A(w().phase === 'clear' && w().berries === b0 + order.length * 2 + 10, '...and with no Apple to flip Crabapple pays for a level cleared to the last pair', JSON.stringify([b0, w().berries, order.length])); }
for (const [id, only] of [['pineapple', null], ['mango', 'juicy']]) {
	const v = run({ cards: [C('orange'), C('orange')], charms: [id] }); flip(1, 2);
	const got = P.serialize().charm.deckConditions, ks = Object.values(got).flatMap(Object.keys);
	A(v().phase === 'clear' && J(Object.keys(got)) === '["orange"]' && ks.length === 1 && (only ? ks[0] === only : P.CONDITIONS.includes(ks[0])), `${id}: one ${only || 'shop'} condition on a fruit of the level just cleared`, J(got));
}
P.reset();

// ---------- 2. the pages ----------
const sellOf = (id) => String(Math.max(1, Math.floor(P.CHARMS[id].cost * 0.5 + 0.5)));
await gameWiki({
	id: 'pair-of-pears', min: { rules: 13, fruit: 15, conditions: 8, charms: 15, levels: 13 },
	more: async ({ page, A, J, M, go }) => {
		A(!fail, `the rules the pages state hold on the engine (${pass + fail} checks, above)`, fail + ' failed');
		const text = () => page.evaluate(() => document.querySelector('#content').innerText.replace(/\s+/g, ' '));
		const at = async (s, id) => { await go(`#/pair-of-pears/${s}/${id}`); return text(); };
		const same = (a, b) => J([...a].sort()) === J([...b].sort());
		A(same(M.pages.fruit, P.FRUITS) && same(M.pages.conditions, P.COND_ORDER) && same(M.pages.charms, P.CHARM_ORDER) && M.pages.levels.length === P.MAX_LEVEL, 'every fruit, condition, charm and level of the game has a page, and nothing else has');
		const off = [];
		for (const id of P.CHARM_ORDER) { const c = P.CHARMS[id], t = await at('charms', id); if (![c.name, c.desc, 'Exactly: ', `Costs ${c.cost} Berries`, 'Sells for ' + sellOf(id)].every((x) => t.includes(x))) off.push(id); }
		for (const k of P.COND_ORDER) { const c = P.COND_INFO[k], t = await at('conditions', k); if (![c.name, c.desc, 'Exactly: ', ...(k === 'special' ? [] : [`Costs ${P.CONDITION_COST} Berries`])].every((x) => t.includes(x))) off.push(k); }
		for (let n = 1; n <= P.MAX_LEVEL; n++) {
			const d = P.LEVEL_DECKS[n - 1], [c, r] = P.gridFor(d.length * 2), t = await at('levels', n), up = await page.evaluate(() => document.querySelectorAll('.gw-page-art .gw-pp-card').length);
			if (!t.includes(`Cards ${d.length * 2}: ${d.length} pairs`) || !t.includes(`Grid ${c} × ${r}`) || up !== d.length * 2) off.push('level ' + n);
		}
		A(!off.length, "each page has the game's own name, text, cost, sell value and size of table", J(off));
		// what the pictures say is what the engine did
		for (const [s, id, re, why] of [
			['conditions', 'golden', /\+100 Stars/, 'a Golden pair'], ['conditions', 'tart', /0▶22.*0▶2 /, 'Tart early, then late'], ['charms', 'coconut', /nothing changes.*nothing changes.*3▶2½/, 'two free mismatches, then a paid one'],
			['charms', 'grape', /0▶2 .*0▶4 .*0▶12/, 'Grape: 2, 4, and 12 for a Juicy pair'], ['charms', 'rhubarb', /20▶15 .*3▶2½/, 'Rhubarb at 20 Berries, then at 15'], ['charms', 'olive', /1▶6.*1½▶3½/, 'Olive at 1 Heart and at 1½'],
			['charms', 'plum', /0▶2 .*0▶12 /, 'Plum: the pair without it does not have what it would have merged'], ['charms', 'persimmon', /½▶0.*½▶1 .*12▶0/, 'Persimmon'], ['rules', 'covers', /1 free 2 free 3 −1 4 −1 5 −1 6 −1 7 −5 8 −½/, 'who pays, in order'],
		]) { const t = await at(s, id); A(re.test(t.replace(/ ?▶ ?/g, '▶')), `${id}'s pictures: ${why}`, t.slice(0, 700)); }
	},
});
