// pokespire/js/monsters.js — POKESPIRE'S MONSTERS (Plans/POKESPIRE_PLAN.md, stage 2). Pure: the same species, level and
// seed always give the same deck.
//
// The owner's rulings (2026-12-13):
//   - an enemy has no exact deck: "it should be probability based to keep the experiences variable". Each fight deals it a
//     new deck from its moveset. The level-up moves it would know at that level are the likeliest, its other learnable
//     moves (TM, tutor, egg, later level-up) are rarer, and the strongest of those are rarer still at low levels;
//   - a set starter deck only when you start as a Pokemon or catch it: the 4 moves it would know at that level, copies of
//     its attacks and a Guard (Block), 10 cards. Every one of a species starts the same;
//   - health is set by balancing, not by base stats (hpFor; tuned with tools/pokespire_sim.mjs).
import { SPECIES, MOVE_IDS } from './species.js';
import { CARD, ABILITY } from './combat.js';

export const MONSTERS_REV = 1;
export const STARTER_SIZE = 10;
/** Cards in an enemy's dealt deck, by rank. */
export const DECK_SIZE = { normal: 8, elite: 10, boss: 12 };
/** No more than this many copies of one card in a dealt deck. */
export const MAX_COPIES = 3;

export const speciesOf = (id) => SPECIES[id] || null;
const mv = (i) => MOVE_IDS[i];
/** Its level-up moves in learning order: [[level, move id], ...]. */
export function levelUp(id) {
	const s = speciesOf(id), out = [];
	if (!s) return out;
	for (let i = 0; i < s.l.length; i += 2) out.push([s.l[i], mv(s.l[i + 1])]);
	return out;
}
/** Every other move it can learn (TM, tutor, egg). */
export const otherMoves = (id) => (speciesOf(id)?.o || []).map(mv);

/** The (up to) 4 moves it knows at this level, as in Pokemon: the last 4 level-up moves learned at or below it. */
export function knownAt(id, level) {
	const out = [];
	for (const [L, m] of levelUp(id)) {
		if (L > level) break;
		const i = out.indexOf(m);
		if (i >= 0) out.splice(i, 1);
		out.push(m);
	}
	const known = out.slice(-4);
	if (!known.length) { const first = levelUp(id)[0]; if (first) known.push(first[1]); }
	return known;
}

const isAttack = (m) => CARD.get(m)?.kind === 'attack';
/** An attack for a Pokemon that knows none yet (Magikarp, Abra): its first level-up attack, else its cheapest learnable one, else Struggle. */
function firstAttack(id) {
	const lv = levelUp(id).map(([, m]) => m).find(isAttack);
	if (lv) return lv;
	const o = otherMoves(id).filter(isAttack).sort((a, b) => CARD.get(a).cost - CARD.get(b).cost || (a < b ? -1 : 1));
	return o[0] || 'struggle';
}

/** Its ability for a starter or a catch: the first it has (a page may let the player see it; enemies roll one). */
export const firstAbility = (id) => (speciesOf(id)?.a || [])[0] || null;

/**
 * The set starter deck (10 cards): the 4 moves it knows, one of each Skill, a Guard, and copies of its attacks for the rest,
 * shared out from the cheapest up. A Pokemon that knows no attack yet also gets its first one.
 */
export function starterDeck(id, level) {
	const known = knownAt(id, level);
	if (!known.some(isAttack)) {
		const a = firstAttack(id);
		if (known.length >= 4) known.shift();
		known.push(a);
	}
	const skills = known.filter((m) => !isAttack(m));
	const attacks = known.filter(isAttack).sort((a, b) => CARD.get(a).cost - CARD.get(b).cost);
	const deck = [...skills, 'guard'];
	const copies = new Map(attacks.map((a) => [a, 0]));
	for (let i = 0; deck.length + [...copies.values()].reduce((x, y) => x + y, 0) < STARTER_SIZE; i++) {
		const a = attacks[i % attacks.length];
		copies.set(a, copies.get(a) + 1);
	}
	for (const a of attacks) for (let k = 0; k < copies.get(a); k++) deck.push(a);
	return deck;
}

// ---------------------------------------------------------------- an enemy's odds
/**
 * The share of the odds each group gets, so a Pokemon with sixty TM moves still mostly plays the moves it knows: the moves
 * it knows now, its earlier level-up moves, and every other move it can learn (TM, tutor, egg, later level-up). A group it
 * has none of passes its share to the others.
 */
export const W = { known: 0.55, learned: 0.2, other: 0.25 };
/** How much rarer a strong card (cost 2, cost 3) is among the moves it doesn't know yet, at this level. */
export function strongFactor(cost, level) {
	if (cost >= 3) return Math.min(1, Math.max(0.1, level / 50));
	if (cost === 2) return Math.min(1, Math.max(0.25, 0.25 + level / 40));
	return 1;
}
/** Every card it may be dealt at this level, with its weight: [{ id, w }], likeliest first. */
export function moveWeights(id, level) {
	const known = new Set(knownAt(id, level));
	const group = new Map();   // move -> [group, factor within it]
	const put = (m, g, f) => { if (CARD.has(m) && !group.has(m)) group.set(m, [g, f]); };
	for (const m of known) put(m, 'known', 1);
	for (const [L, m] of levelUp(id)) if (L <= level) put(m, 'learned', 1);
	const strong = (m) => strongFactor(CARD.get(m).cost, level);
	for (const [, m] of levelUp(id)) put(m, 'other', CARD.has(m) ? strong(m) : 0);
	for (const m of otherMoves(id)) put(m, 'other', CARD.has(m) ? strong(m) : 0);
	const tot = { known: 0, learned: 0, other: 0 };
	for (const [g, f] of group.values()) tot[g] += f;
	const share = Object.keys(W).filter((g) => tot[g] > 0).reduce((a, g) => a + W[g], 0) || 1;
	return [...group].map(([m, [g, f]]) => ({ id: m, w: (W[g] / share) * (f / tot[g]) }))
		.sort((a, b) => b.w - a.w || (a.id < b.id ? -1 : 1));
}

function rng(seed) {
	let s = seed >>> 0 || 1;
	return () => {
		let t = (s = (s + 0x6d2b79f5) >>> 0);
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}
function weighted(r, list) {
	const tot = list.reduce((a, x) => a + x.w, 0);
	let x = r() * tot;
	for (const it of list) { x -= it.w; if (x < 0) return it; }
	return list[list.length - 1];
}

/**
 * A new deck for one fight, dealt from its odds: DECK_SIZE[rank] cards, at most MAX_COPIES of one (unless it has too few
 * moves for that), and each card dealt
 * halves that card's odds (so a deck repeats a few cards but not one card over and over). At least a third are attacks.
 */
export function dealDeck(id, level, rank = 'normal', seed = 1) {
	const r = rng(seed);
	const size = DECK_SIZE[rank] || DECK_SIZE.normal;
	const pool = moveWeights(id, level).map((x) => ({ ...x }));
	if (!pool.length) return Array(size).fill('struggle');
	const deck = [], n = new Map();
	while (deck.length < size) {
		// (a Pokemon with too few moves to fill a deck at MAX_COPIES each gets more copies: Blipbug knows only Struggle Bug)
		const open = pool.filter((x) => (n.get(x.id) || 0) < MAX_COPIES);
		const it = weighted(r, open.length ? open : pool);
		deck.push(it.id);
		n.set(it.id, (n.get(it.id) || 0) + 1);
		it.w /= 2;
	}
	const need = Math.ceil(size / 3);
	let atk = deck.filter(isAttack).length;
	if (atk < need) {
		const attacks = moveWeights(id, level).filter((x) => isAttack(x.id));
		if (!attacks.length) attacks.push({ id: firstAttack(id), w: 1 });
		for (let i = deck.length - 1; i >= 0 && atk < need; i--) {
			if (isAttack(deck[i])) continue;
			const open = attacks.filter((x) => (n.get(x.id) || 0) < MAX_COPIES);
			const it = weighted(r, open.length ? open : attacks);
			n.set(deck[i], n.get(deck[i]) - 1);
			n.set(it.id, (n.get(it.id) || 0) + 1);
			deck[i] = it.id;
			atk++;
		}
	}
	return deck;
}

// ---------------------------------------------------------------- health, by balance (the owner: not by base stats)
/**
 * Max HP at a level. Card damage doesn't grow with level (Tackle is 6 for anyone), only the cards do, so HP grows slowly.
 * The numbers are tuned by tools/pokespire_sim.mjs (Plans/POKESPIRE_PLAN.md section 5 says what they aim for).
 */
export const HP = { you: [36, 0.6], normal: [30, 0.6], elite: [60, 1.0], boss: [105, 1.8] };
export function hpFor(level, who = 'normal') {
	const [base, per] = HP[who] || HP.normal;
	return Math.round(base + per * Math.max(1, level));
}

// ---------------------------------------------------------------- units for a combat (combat.js newCombat's opts)
/** Your Pokemon: its starter deck (or the deck it has built in the run), its first ability, your HP. */
export function makeYou(id, level, o = {}) {
	const s = speciesOf(id);
	if (!s) throw new Error('no species ' + id);
	const maxHp = o.maxHp ?? hpFor(level, 'you');
	return { species: id, name: s.n, types: s.t.slice(), level, maxHp, hp: o.hp ?? maxHp, deck: (o.deck || starterDeck(id, level)).slice(), ability: o.ability ?? firstAbility(id), item: o.item || null };
}
/** An enemy for one fight: a deck dealt from its odds and a rolled ability, both from the seed. */
export function makeFoe(id, level, rank = 'normal', seed = 1, o = {}) {
	const s = speciesOf(id);
	if (!s) throw new Error('no species ' + id);
	const ab = (s.a || []).filter((a) => ABILITY.has(a));
	const r = rng(seed ^ 0x9e3779b9);
	const maxHp = o.maxHp ?? hpFor(level, rank);
	return { species: id, name: s.n, types: s.t.slice(), level, rank, maxHp, deck: dealDeck(id, level, rank, seed), ability: ab.length ? ab[Math.floor(r() * ab.length)] : null, item: o.item || null };
}
