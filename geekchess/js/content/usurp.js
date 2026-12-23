// geekchess/js/content/usurp.js — the Usurper-like run's GAMBITS, RULER UPGRADES, OPPONENTS and starting DECKS. Same effects and
// numbers as the game studied (Desktop/Research/geekchess/usurper_rules.md §1, §4, §5, §6); Geek Chess's own names and words.
import { UNITS, FACTIONS } from './units.js';
const pick = (r, list) => list[r.int(list.length)];
const playable = (deck) => deck.filter((c) => !c.locked);
const any = (r, deck, f = () => true) => { const l = deck.map((c, i) => [c, i]).filter(([c]) => f(c)); return l.length ? l[r.int(l.length)] : null; };
const promotable = (c) => !!UNITS[c.type] && !!UNITS[c.type].promo && !c.type.endsWith('_p');
const promote = (c) => { c.type = c.type + '_p'; };
const freshCard = (key, more = {}) => ({ type: key, cost: UNITS[key].cost, res: UNITS[key].res, max: UNITS[key].res, ...more });
const elites = () => Object.values(UNITS).filter((u) => u.elite).map((u) => u.key);
const ranged = () => Object.values(UNITS).filter((u) => u.faction === 'arsenal' && !u.elite && u.cost >= 2).map((u) => u.key);

// ---------------------------------------------------------------- gambits: chosen 1 of 2, before round 1 and after rounds 4 and 7
// apply(run, r): changes run.deck (cards: { type, cost, res, max, tag?, creep?, decay?, wild?, noRefill?, locked? })
export const UGAMBITS = Object.freeze({
	banker: { name: 'Loan Shark', text: 'A random card in your deck costs 4 Power, and 1 less after each round.', apply: (run, r) => { const x = any(r, run.deck); if (x) { x[0].cost = 4; x[0].decay = 1; x[0].tag = 'banker'; } } },
	bard: { name: 'Jester\'s Juggle', text: 'A random card in your deck costs 1 more Power, and another 1 less.', apply: (run, r) => { const a = any(r, run.deck), b = a && any(r, run.deck, (c) => c !== a[0]); if (a) a[0].cost++; if (b) b[0].cost = Math.max(0, b[0].cost - 1); } },
	beggar: { name: 'Alms Box', text: 'Three random 1-Power cards join your deck: one costs 3, the others nothing.', apply: (run, r) => { const ones = Object.values(UNITS).filter((u) => !u.elite && u.cost === 1).map((u) => u.key); [3, 0, 0].forEach((cost) => run.deck.push(freshCard(pick(r, ones), { cost }))); } },
	blacksmith: { name: 'Hot Iron', text: 'A random card in your deck costs 1 to 4 Power, rolled each time you draw it.', apply: (run, r) => { const x = any(r, run.deck); if (x) { x[0].wild = 1; x[0].tag = 'blacksmith'; } } },
	butcher: { name: 'Cleaver', text: 'A random card leaves your deck; its Reserves are shared out among your other cards.', apply: (run, r) => { const x = any(r, run.deck); if (!x) return; run.deck.splice(x[1], 1); for (let i = 0; i < x[0].max && run.deck.length; i++) { const y = run.deck[r.int(run.deck.length)]; y.max++; y.res++; } } },
	cheater: { name: 'Loaded Dice', text: 'Two copies of a random card in your deck join it.', apply: (run, r) => { const x = any(r, run.deck); if (x) run.deck.push({ ...x[0], tag: undefined }, { ...x[0], tag: undefined }); } },
	dealer: { name: 'Card Shark', text: 'A random card in your deck costs nothing, but 1 more Power for good each time you play it.', apply: (run, r) => { const x = any(r, run.deck); if (x) { x[0].cost = 0; x[0].creep = 1; x[0].tag = 'dealer'; } } },
	devil: { name: 'Bad Bargain', text: 'A random card in your deck costs nothing, but its Reserves no longer refill after a round.', apply: (run, r) => { const x = any(r, run.deck); if (x) { x[0].cost = 0; x[0].noRefill = 1; x[0].tag = 'devil'; } } },
	elite: { name: 'Fast Track', text: 'Two random cards in your deck are promoted, but have only 1 Reserve.', apply: (run, r) => { for (let i = 0; i < 2; i++) { const x = any(r, run.deck, promotable); if (x) { promote(x[0]); x[0].res = x[0].max = 1; } } } },
	farmer: { name: 'Fallow Field', text: 'A random card in your deck costs 2 less Power, but can not be played for one round.', apply: (run, r) => { const x = any(r, run.deck); if (x) { x[0].cost = Math.max(0, x[0].cost - 2); x[0].locked = 1; x[0].tag = 'farmer'; } } },
	huckster: { name: 'Clearance Sale', text: 'Half the cards in your deck leave it; the rest cost 1 less Power.', apply: (run, r) => { const n = Math.floor(run.deck.length / 2); for (let i = 0; i < n; i++) run.deck.splice(r.int(run.deck.length), 1); for (const c of run.deck) c.cost = Math.max(0, c.cost - 1); } },
	jester: { name: 'Wild Card', text: 'A random elite unit joins your deck, with 1 more Power cost and 1 more Reserve.', apply: (run, r) => { const k = pick(r, elites()); run.deck.push(freshCard(k, { cost: UNITS[k].cost + 1, res: UNITS[k].res + 1, max: UNITS[k].res + 1 })); } },
	joker: { name: 'Shuffle Up', text: 'The Reserves of all the cards in your deck are shuffled among them.', apply: (run, r) => { const rs = run.deck.map((c) => c.max); r.shuffle(rs); run.deck.forEach((c, i) => { c.max = c.res = rs[i]; }); } },
	trader: { name: 'Swap Meet', text: 'Two random cards in your deck swap their Power costs.', apply: (run, r) => { const a = any(r, run.deck), b = a && any(r, run.deck, (c) => c !== a[0]); if (a && b) [a[0].cost, b[0].cost] = [b[0].cost, a[0].cost]; } },
	denouncer: { name: 'Demotion', text: 'A random promoted card is demoted, and costs 2 less Power (never nothing).', apply: (run, r) => { const x = any(r, run.deck, (c) => c.type.endsWith('_p')); if (x) { x[0].type = x[0].type.slice(0, -2); x[0].cost = Math.max(1, x[0].cost - 2); } } },
	inventor: { name: 'Tinker\'s Trade', text: 'Two random cards leave your deck; two others are promoted.', apply: (run, r) => { for (let i = 0; i < 2 && run.deck.length > 1; i++) run.deck.splice(r.int(run.deck.length), 1); for (let i = 0; i < 2; i++) { const x = any(r, run.deck, promotable); if (x) promote(x[0]); } } },
	heiress: { name: 'Inheritance', text: 'Your 3 dearest cards leave your deck. A Duchess that costs 1 Power joins it.', apply: (run) => { const order = run.deck.map((c, i) => [c.cost, i]).sort((a, b) => b[0] - a[0] || b[1] - a[1]).slice(0, 3).map((x) => x[1]).sort((a, b) => b - a); for (const i of order) run.deck.splice(i, 1); run.deck.push(freshCard('u_duchess', { cost: 1 })); } },
	smelter: { name: 'Forge', text: 'Your 2-Power units become Anvils.', apply: (run) => { for (const c of run.deck) if (UNITS[c.type.replace(/_p$/, '')] && c.cost === 2 && c.type !== 'u_anvil') { c.type = 'u_anvil'; } } },
	armorer: { name: 'Armoury', text: 'Two of your cards become random ranged units, keeping their Power and Reserves.', apply: (run, r) => { for (let i = 0; i < 2; i++) { const x = any(r, run.deck); if (x) x[0].type = pick(r, ranged()); } } },
	keeper: { name: 'Archive', text: 'Two random cards leave your deck; a Librarian joins it, with their Reserves together.', apply: (run, r) => { let res = 0; for (let i = 0; i < 2 && run.deck.length; i++) res += run.deck.splice(r.int(run.deck.length), 1)[0].max; run.deck.push(freshCard('u_librarian', { res: Math.max(1, res), max: Math.max(1, res) })); } },
	supplier: { name: 'Stockpile', text: 'The dearest card in your deck gains 1 Reserve.', starter: 1, apply: (run) => { const top = run.deck.reduce((b, c) => (!b || c.cost > b.cost ? c : b), null); if (top) { top.max++; top.res++; } } },
	lender: { name: 'Easy Credit', text: 'Your cheapest card costs 1 less Power.', starter: 1, apply: (run) => { const low = run.deck.reduce((b, c) => (!b || c.cost < b.cost ? c : b), null); if (low) low.cost = Math.max(0, low.cost - 1); } },
});

// ---------------------------------------------------------------- Ruler upgrades: chosen 1 of 3 after each Lord (tiles: [dx, dy], +dy forward)
const SETS = {
	backward: [[-1, -2], [1, -2], [-2, -2], [2, -2]], cross: [[0, 2], [0, -2], [2, 0], [-2, 0]], forward: [[0, 2], [-1, 2], [1, 2]],
	horizontal: [[2, 1], [2, -1], [-2, 1], [-2, -1]], vertical: [[1, 2], [-1, 2], [1, -2], [-1, -2]], diagonal: [[2, 2], [2, -2], [-2, 2], [-2, -2]], wide: [[2, 1], [-2, 1], [2, 2], [-2, 2]],
};
const ATTACK = {
	backward: [[0, -2], [1, -2], [-1, -2], [2, -2], [-2, -2]], diagA: [[-2, 2], [-2, 1], [-1, 2], [2, -2], [2, -1], [1, -2]], diagB: [[2, 2], [2, 1], [1, 2], [-2, -2], [-2, -1], [-1, -2]],
	forward: [[1, 2], [-1, 2], [2, 2], [-2, 2]], horizontal: [[2, 0], [-2, 0], [2, 1], [2, -1], [-2, 1], [-2, -1]], vertical: [[0, 2], [0, -2], [1, 2], [-1, 2], [1, -2], [-1, -2]],
};
const NAME = { backward: 'Rearward', cross: 'Cross', forward: 'Vanguard', horizontal: 'Flanks', vertical: 'Columns', diagonal: 'Corners', wide: 'Wings', diagA: 'Left Slant', diagB: 'Right Slant' };
const KIND = { move: ['Stride', 'Your Ruler may also jump to these squares (never taking there).'], place: ['Reach', 'You may also deploy on these squares.'], ranged: ['Volley', 'Your Ruler may also take on these squares without moving.'], attack: ['Pounce', 'Your Ruler may also jump onto these squares to take.'] };
export const RULER_UPGRADES = Object.freeze(Object.fromEntries([
	...['backward', 'cross', 'forward', 'horizontal', 'vertical', 'diagonal'].flatMap((set) => ['move', 'place'].map((kind) => [kind + '_' + set, { kind, tiles: SETS[set] }])),
	...['cross', 'forward', 'horizontal', 'vertical', 'diagonal', 'wide'].map((set) => ['ranged_' + set, { kind: 'ranged', tiles: SETS[set] }]),
	...Object.keys(ATTACK).map((set) => ['attack_' + set, { kind: 'attack', tiles: ATTACK[set] }]),
].map(([k, u]) => { const set = k.split('_')[1]; return [k, Object.freeze({ ...u, name: `${KIND[u.kind][0]}: ${NAME[set]}`, text: KIND[u.kind][1] + ' A new upgrade of a kind replaces the squares it overlaps.' })]; })));
/** A Ruler's tiles after an upgrade: the same kind's squares that overlap are replaced (the study's "overlapped tiles are overridden"). */
export function withUpgrade(tiles, key) {
	const U = RULER_UPGRADES[key], out = { move: [...(tiles.move || [])], place: [...(tiles.place || [])], ranged: [...(tiles.ranged || [])], attack: [...(tiles.attack || [])] };
	const k = (t) => t.join(',');
	const set = new Set(U.tiles.map(k));
	for (const kind of ['move', 'ranged', 'attack']) if (kind !== U.kind && kind !== 'place') out[kind] = out[kind].filter((t) => !set.has(k(t)));   // (a square is one kind of tile at a time; placement sits alongside)
	out[U.kind] = [...out[U.kind].filter((t) => !set.has(k(t))), ...U.tiles];
	return out;
}

// ---------------------------------------------------------------- opponents
// a faction's deck by tier (1-3): its units by cost (the study's King deck: 3 pawns + 2 twos / 4 pawns + 2 twos + a three /
// 4 pawns + 2 twos + a three + 2 fours); a Regent adds the faction's elites
export function factionDeck(fk, tier, regent, r) {
	const us = FACTIONS[fk].units.filter((u) => u[5]), by = (c) => us.filter((u) => u[2] === c).map((u) => u[0]);
	const one = by(1)[0], twos = by(2), threes = by(3), fours = by(4);
	const out = [];
	for (let i = 0; i < (tier === 1 ? 3 : 4); i++) out.push(one);
	out.push(twos[r.int(twos.length)], twos[(r.int(twos.length - 1) + 1) % twos.length] || twos[0]);
	if (tier >= 2) out.push(threes[r.int(threes.length)]);
	if (tier >= 3) out.push(fours[0], fours[0]);
	if (regent) { const el = FACTIONS[fk].units.filter((u) => !u[5]).map((u) => u[0]); out.push(el[0], el[0], el[0]); if (tier >= 2) out.push(el[1]); if (tier >= 3) out.push(el[1]); }
	return out;
}
/** A deck from every faction (the Lords' that use any): tier 1 three 1-Power and four 2-Power; tier 2 two 3-Power and an elite
 *  more; tier 3 a 4-Power and two elites more. The final bosses' a mixed 14. */
export function mixedDeck(tier, r, size = 0) {
	const non = Object.values(UNITS).filter((u) => !u.elite), of = (c) => non.filter((u) => u.cost === c).map((u) => u.key), el = Object.values(UNITS).filter((u) => u.elite).map((u) => u.key);
	const out = [];
	const add = (list, n) => { for (let i = 0; i < n; i++) out.push(list[r.int(list.length)]); };
	if (size) { add(of(1), 4); add(of(2), 4); add(of(3), 3); add(of(4), 2); add(el, 1); return out; }
	add(of(1), 3); add(of(2), 4);
	if (tier >= 2) { add(of(3), 2); add(el, 1); }
	if (tier >= 3) { add(of(4), 1); add(el, 2); }
	return out;
}
export const RULERS_U = Object.freeze({ realm: 'The Monarch of the Realm', clan: 'The Clan Lord', arsenal: 'The Warlord', dynasty: 'The Pharaoh-Queen' });
export const LORDS = Object.freeze({
	admiral: { name: 'The Admiral', text: 'Its Ruler moves only as a knight.', ruler: 'r_captain' },
	vicechancellor: { name: 'The Vice-Chancellor', text: 'Its Ruler moves further (two squares diagonally). It uses units of every faction.', ruler: 'r_chancellor', mixed: 1 },
	warchief: { name: 'The Warchief', text: 'Its Ruler moves further (two squares straight). It uses units of every faction.', ruler: 'r_chieftain', mixed: 1 },
	wanderer: { name: 'The Wanderer', text: 'Its Ruler may also move to, and deploy on, the three squares two ahead of it.', tiles: { move: [[0, 2], [-1, 2], [1, 2]], place: [[0, 2], [-1, 2], [1, 2]] } },
	czarina: { name: 'The Czarina', text: 'Its Ruler can not take by moving, but takes without moving on every square two away.', ruler: 'r_tsar', tiles: { ranged: [[0, 2], [0, -2], [2, 0], [-2, 0], [2, 2], [2, -2], [-2, 2], [-2, -2], [1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [2, -1], [-2, 1], [-2, -1]] } },
	horde: { name: 'The Horde', text: 'It deploys two units a turn, and further from its Ruler.', buys: 2, tiles: { place: [[0, 2], [0, -2], [2, 0], [-2, 0], [2, 2], [2, -2], [-2, 2], [-2, -2]] } },
	sovereign: { name: 'The Sovereign', text: 'Every other turn it marks one of your units: two of its turns later, that unit is struck down.', boss: { k: 'monarch' } },
	gatekeeper: { name: 'The Gatekeeper', text: 'Each turn it bars four of the squares you could deploy on.', boss: { k: 'baron' } },
	heirs: { name: 'The Twin Heirs', text: 'Two Rulers: you must take both.', twins: 1 },
	pouncer: { name: 'The Pouncer', text: 'Its Ruler may also jump onto the eight knight squares round it to take.', tiles: { attack: [[1, 2], [-1, 2], [1, -2], [-1, -2], [2, 1], [-2, 1], [2, -1], [-2, -1]] } },
	houndmaster: { name: 'The Houndmaster', text: 'It has a hound that can not be taken, which hunts you down.', hound: 1 },
	emir: { name: 'The Emir', text: 'Its Ruler may also jump two squares straight to take, and takes without moving two squares diagonally.', tiles: { attack: [[0, 2], [0, -2], [2, 0], [-2, 0]], ranged: [[2, 2], [2, -2], [-2, 2], [-2, -2]] } },
});
export const FINALS = Object.freeze({
	overseer: { name: 'The Overseer', text: 'Its Ruler may also move and take two squares away, straight or diagonally. The last challenge.', tiles: { move: [[0, 2], [0, -2], [2, 0], [-2, 0], [2, 2], [2, -2], [-2, 2], [-2, -2]], attack: [[0, 2], [0, -2], [2, 0], [-2, 0], [2, 2], [2, -2], [-2, 2], [-2, -2]] } },
	despot: { name: 'The Despot', text: 'Each of your units it takes rises again for it on its back rank (once each).', boss: { k: 'tyrant' } },
	pretender: { name: 'The Pretender', text: 'Whenever you skip deploying, it steals a card from your hand.', boss: { k: 'autarch' } },
});
// the starting decks (6 cards each; 2 Power to start, +1 a turn)
export const START_DECKS = Object.freeze({
	realm: ['u_pawn', 'u_pawn', 'u_knight', 'u_bishop', 'u_rook', 'u_queen'],
	clan: ['u_pebble', 'u_pebble', 'u_moonstone', 'u_sunstone', 'u_garnet', 'u_prism'],
	arsenal: ['u_conscript', 'u_conscript', 'u_scout', 'u_bowman', 'u_pikeman', 'u_mortar'],
	dynasty: ['u_laborer', 'u_laborer', 'u_mason', 'u_clerk', 'u_advisor', 'u_beetle'],
});
export { freshCard, promotable, playable };
