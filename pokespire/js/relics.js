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

// ---------------------------------------------------------------- S6: THE SPIRE RELICS (Plans/POKESPIRE_SPIRE_PLAN.md)
// tools/pokespire/spire_relics.json is the checklist: a row for each relic of that game and what answers it here. Where
// a key item or a held item the game had already did the job, that IS the answer. The rest are these key items: kept for
// the run, never held, working for the whole team (each of your Pokemon has the effect). Named after Pocket Enhanced's
// Tools first, then after items of the overworld game (owner, 2026-12-15). No name or text of that game is used.
// A run finds them only from rules 10 on. `tier` is how they are found: common, uncommon and rare from elites, treasure
// and Marts; the others in their own ways. `run` changes the run (run.js reads it), `gain` happens once when it is picked up.
const turn1 = (fx) => ({ on: 'turnStart', if: { turn: 1 }, fx });
export const SPIRE_KEYS = [
	// ---- batch 1: what a character begins with, and the common ones
	{ id: 'rescuescarf', name: 'Rescue Scarf', tier: 'common', text: 'At the end of each combat, heal 6 HP.', triggers: [{ on: 'combatEnd', fx: [{ op: 'heal', n: 6 }] }] },
	{ id: 'luckymittens', name: 'Lucky Mittens', tier: 'common', text: 'Draw 2 more cards on the first turn of each combat.', passive: [{ mod: 'drawMod', n: 2, firstTurns: 1 }] },
	{ id: 'futureboosterenergycapsule', name: 'Future Booster Energy Capsule', tier: 'common', text: 'At the start of each combat, Channel 1 Electric charge.', triggers: [turn1([{ op: 'channel', type: 'Electric' }])] },
	{ id: 'ancientboosterenergycapsule', name: 'Ancient Booster Energy Capsule', tier: 'common', text: 'At the start of each combat, add an Elixir to your hand.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'addCard', id: 'tr-elixir', to: 'hand' }] }] },
	{ id: 'lightball', name: 'Light Ball', tier: 'common', text: 'Your first Attack each combat deals 8 more damage.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'vigor', n: 8 }] }] },
	{ id: 'heavyhelmet', name: 'Heavy Helmet', tier: 'common', text: 'Start each combat with 10 Block.', triggers: [turn1([{ op: 'block', n: 10 }])] },
	{ id: 'masterpieceteacup', name: 'Masterpiece Teacup', tier: 'common', text: 'After a visit to a Pokémon Center, start the next combat with 2 more energy.', run: { afterRestEnergy: 2 } },
	{ id: 'deceptiveneedle', name: 'Deceptive Needle', tier: 'common', text: 'If you play no Attack in a turn, gain 1 energy next turn.', triggers: [{ on: 'turnEnd', if: { noAttackThisTurn: true }, fx: [{ op: 'gain', cond: 'nextEnergy', n: 1 }] }] },
	{ id: 'darkpendant', name: 'Dark Pendant', tier: 'common', text: 'At the start of each combat, apply 1 Vulnerable to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'vulnerable', n: 1, to: 'allEnemies' }] }] },
	{ id: 'berryjuice', name: 'Berry Juice', tier: 'common', text: 'At the start of each combat, heal 2 HP.', triggers: [turn1([{ op: 'heal', n: 2 }])] },
	{ id: 'memorylight', name: 'Memory Light', tier: 'common', text: 'The first time you lose HP each combat, draw 3 cards.', triggers: [{ on: 'damaged', once: true, fx: [{ op: 'draw', n: 3 }] }] },
	{ id: 'pearl', name: 'Pearl', tier: 'common', text: 'Whenever a Pokémon of yours learns a card, gain 9 Poké Dollars.', run: { cardGold: 9 } },
	{ id: 'lunarwing', name: 'Lunar Wing', tier: 'common', text: 'When you rest at a Pokémon Center, you may also take a card.', run: { restCards: true } },
	{ id: 'superrepel', name: 'Super Repel', tier: 'common', text: 'No wild Pokémon ambush you on the road.', run: { noAmbush: true } },
	{ id: 'bigpearl', name: 'Big Pearl', tier: 'common', text: 'Gain 12 Poké Dollars at each stop. It stops for good once you buy anything at a Poké Mart.', run: { bank: 12 } },
	{ id: 'oldgateau', name: 'Old Gateau', tier: 'common', text: 'Whenever you enter a Poké Mart, your Pokémon heal 15 HP.', run: { shopHeal: 15 } },
	{ id: 'electricalcord', name: 'Electrical Cord', tier: 'common', text: 'Every 10 Attacks you play, gain 1 energy.', triggers: [{ on: 'attackPlayed', every: 10, fx: [{ op: 'energy', n: 1 }] }] },
	{ id: 'ovalstone', name: 'Oval Stone', tier: 'common', text: 'At the start of each combat, gain 1 Dexterity.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'dexterity', n: 1 }] }] },
	{ id: 'clearveil', name: 'Clear Veil', tier: 'common', text: 'The next 2 curses you would get are turned away.', gain: { curseWards: 2 } },
	{ id: 'metalcorebarrier', name: 'Metal Core Barrier', tier: 'common', text: 'If you end your turn with no Block, gain 6 Block.', triggers: [{ on: 'turnEnd', if: { noBlock: true }, fx: [{ op: 'block', n: 6 }] }] },
	{ id: 'insectplate', name: 'Insect Plate', tier: 'common', text: 'Elite enemies have 25% less HP.', run: { eliteHpMult: 0.75 } },
	{ id: 'bikevoucher', name: 'Bike Voucher', tier: 'common', text: 'Removing a card at a Poké Mart always costs 50 Poké Dollars.', run: { removePrice: 50 } },
	{ id: 'sweetapple', name: 'Sweet Apple', tier: 'common', text: 'When you get this, each of your Pokémon gains 7 max HP.', gain: { maxHp: 7 } },
	{ id: 'heavydutyboots', name: 'Heavy-Duty Boots', tier: 'common', text: 'An Attack of yours that would deal 4 damage or less deals 5.', passive: [{ mod: 'minDmg', n: 5 }] },
	{ id: 'storagekey', name: 'Storage Key', tier: 'common', text: 'Every fourth event on the road also holds treasure.', run: { eventTreasure: 4 } },
	{ id: 'smallballoon', name: 'Small Balloon', tier: 'common', text: 'Whenever a Pokémon of yours eats a berry, it heals 5 HP.', triggers: [{ on: 'itemUsed', fx: [{ op: 'heal', n: 5 }] }] },
	{ id: 'beastite', name: 'Beastite', tier: 'common', text: 'At the start of each combat, gain 1 Strength.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'strength', n: 1 }] }] },
	{ id: 'powderjar', name: 'Powder Jar', tier: 'common', text: 'When you get this, 2 random Skills of your team are upgraded.', gain: { upgrade: { kind: 'skill', n: 2 } } },
	{ id: 'dragonscale', name: 'Dragon Scale', tier: 'common', text: 'When you get this, 2 random Attacks of your team are upgraded.', gain: { upgrade: { kind: 'attack', n: 2 } } },
	{ id: 'redshard', name: 'Red Shard', tier: 'common', text: 'The first time a Pokémon of yours falls to half its HP or less in a combat, it gains 3 Strength.', triggers: [{ on: 'lowHp', once: true, fx: [{ op: 'gain', cond: 'strength', n: 3 }] }] },
	{ id: 'toxicplate', name: 'Toxic Plate', tier: 'common', text: 'Whenever you apply Poison, apply 1 more.', passive: [{ mod: 'condPlus', cond: 'poison', n: 1 }] },
	{ id: 'zapplate', name: 'Zap Plate', tier: 'common', text: 'Start each combat with 1 Surge (each of your charges does 1 more).', triggers: [{ on: 'combatStart', fx: [{ op: 'surgeAdd', n: 1 }] }] },
	{ id: 'mindplate', name: 'Mind Plate', tier: 'common', text: 'At the start of your turn, gain 1 Mantra.', triggers: [{ on: 'turnStart', fx: [{ op: 'mantra', n: 1 }] }] },
].map((k) => ({ ...k, kind: 'key', since: 10, price: k.tier === 'rare' ? 300 : k.tier === 'uncommon' ? 240 : 180 }));
/** How often a key item of each tier is found, against the others (the other tiers are never found at random). */
export const KEY_ODDS = { common: 5, uncommon: 3, rare: 1 };
export const KEY = new Map([...KEY_ITEMS, ...SPIRE_KEYS].map((k) => [k.id, k]));

/** The run effect of this kind from the relics R holds (a number: multiplied or added; true/false). */
export function runFx(relics, key) {
	const all = (relics || []).map((r) => (r.kind === 'key' ? KEY.get(r.id) : r)).filter((r) => r && r.run && r.run[key] != null).map((r) => r.run[key]);
	if (!all.length) return null;
	if (typeof all[0] === 'boolean') return true;
	if (/Mult$/.test(key)) return all.reduce((a, b) => a * b, 1);
	if (key === 'restHeal' || key === 'itemfinder') return Math.max(...all);
	return all.reduce((a, b) => a + b, 0);
}
