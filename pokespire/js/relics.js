// pokespire/js/relics.js — BADGES AND KEY ITEMS, Pokespire's relics (owner, 2026-12-13: "Badges & Key Items can be like
// Relics"): kept for the whole run, never held, never used up. A relic's `passive` / `triggers` (the ability cards'
// words) are in play on every one of your Pokemon in every fight; its `run` effect changes the run itself (run.js reads
// it). The list and the badge names are Pokespire's own; the owner may correct any.

/** A Gym's badge, by the Leader's type: your team's attacks of that type deal 20% more, and you take 20% less from them. */
export const BADGE_NAME = {
	Normal: 'Common Badge', Fire: 'Cinder Badge', Water: 'Tide Badge', Grass: 'Sprout Badge', Electric: 'Spark Badge',
	Ice: 'Frost Badge', Fighting: 'Fist Badge', Poison: 'Venom Badge', Ground: 'Dune Badge', Flying: 'Gale Badge',
	Psychic: 'Psyche Badge', Bug: 'Chitin Badge', Rock: 'Bedrock Badge', Ghost: 'Shade Badge', Dragon: 'Wyrm Badge',
	Dark: 'Dusk Badge', Steel: 'Anvil Badge', Fairy: 'Pixie Badge',
};
export function badgeOf(type) {
	return {
		id: 'badge-' + type.toLowerCase(), name: BADGE_NAME[type], kind: 'badge', type,
		text: `Your ${type} attacks deal 20% more, and ${type} attacks deal 20% less to you.`,
		passive: [{ mod: 'dmgMult', x: 1.2, type }, { mod: 'takenMult', x: 0.8, type }],
	};
}

/** Key items: found in treasure, sometimes from elites, and sold at Poke Marts. */
export const KEY_ITEMS = [
	{ id: 'amuletcoin', name: 'Amulet Coin', text: 'Win 50% more Poké Dollars from fights.', run: { moneyMult: 1.5 } },
	{ id: 'expshare', name: 'Exp. Share', text: 'Your fainted Pokémon gain levels from a win too.', run: { faintedLevel: true } },
	{ id: 'shinycharm', name: 'Shiny Charm', text: 'Card rewards offer 4 cards instead of 3.', run: { extraCards: 1 } },
	{ id: 'pokeradar', name: 'Poké Radar', text: 'Tall grass shows 4 Pokémon instead of 3.', run: { extraGrass: 1 } },
	{ id: 'itemfinder', name: 'Itemfinder', text: 'Every third fight you win, find a berry.', run: { itemfinder: 3 } },
	{ id: 'berrypouch', name: 'Berry Pouch', text: 'A berry your Pokémon eats in a fight is back afterwards.', run: { keepBerries: true } },
	{ id: 'coincase', name: 'Coin Case', text: 'Everything at a Poké Mart costs 20% less.', run: { shopMult: 0.8 } },
	{ id: 'townmap', name: 'Town Map', text: 'Pokémon Centers heal 50% instead of 30%.', run: { restHeal: 0.5 } },
	{ id: 'pokeflute', name: 'Poké Flute', text: 'Your Pokémon can\'t fall Asleep.', passive: [{ mod: 'noCond', cond: 'sleep' }] },
	{ id: 'silphscope', name: 'Silph Scope', text: 'At the start of a fight, every enemy is Identified (it loses its type immunities).', triggers: [{ on: 'combatStart', fx: [{ op: 'apply', cond: 'identified', n: 99, to: 'allEnemies' }] }] },
	{ id: 'runningshoes', name: 'Running Shoes', text: 'Draw 1 more card on the first turn of each fight.', passive: [{ mod: 'drawMod', n: 1, firstTurns: 1 }] },
	{ id: 'bicycle', name: 'Bicycle', text: 'Gain 1 more energy on the first turn of each fight.', triggers: [{ on: 'turnStart', if: { turn: 1 }, fx: [{ op: 'energy', n: 1 }] }] },
].map((k) => ({ ...k, kind: 'key', price: 180 }));
export const KEY = new Map(KEY_ITEMS.map((k) => [k.id, k]));

/** The run effect of this kind from the relics R holds (a number: multiplied or added; true/false). */
export function runFx(relics, key) {
	const all = (relics || []).map((r) => (r.kind === 'key' ? KEY.get(r.id) : r)).filter((r) => r && r.run && r.run[key] != null).map((r) => r.run[key]);
	if (!all.length) return null;
	if (typeof all[0] === 'boolean') return true;
	if (/Mult$/.test(key)) return all.reduce((a, b) => a * b, 1);
	if (key === 'restHeal' || key === 'itemfinder') return Math.max(...all);
	return all.reduce((a, b) => a + b, 0);
}
