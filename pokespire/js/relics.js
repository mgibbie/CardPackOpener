// pokespire/js/relics.js — BADGES AND KEY ITEMS, Pokespire's relics (owner, 2026-12-13: "Badges & Key Items can be like
// Relics"): kept for the whole run, never held, never used up. A relic's `passive` / `triggers` (the ability cards'
// words) are in play on every one of your Pokemon in every fight; its `run` effect changes the run itself (run.js reads
// it). The list and the badge names are Pokespire's own; the owner may correct any.
import { SPIRE2_KEYS } from './spire2relics.js';
export { SPIRE2_KEYS };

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
	// ---- batch 2 (found from rules 11): the uncommon ones
	...[
		{ id: 'duskstone', name: 'Dusk Stone', text: 'Your Pokémon can play curses: it costs 1 HP and the curse is Exhausted.', passive: [{ mod: 'playCurses' }] },
		{ id: 'ruby', name: 'Ruby', text: 'When you get this, a random Attack of your team is kept ready: it is in its Pokémon\'s first hand of each combat.', gain: { bottle: 'attack' } },
		{ id: 'sapphire', name: 'Sapphire', text: 'When you get this, a random Skill of your team is kept ready: it is in its Pokémon\'s first hand of each combat.', gain: { bottle: 'skill' } },
		{ id: 'dawnstone', name: 'Dawn Stone', text: 'When you get this, a random Power of your team is kept ready: it is in its Pokémon\'s first hand of each combat.', gain: { bottle: 'power' } },
		{ id: 'heartscale', name: 'Heart Scale', text: 'Whenever a Pokémon of yours gets a curse, it gains 6 max HP.', run: { curseMaxHp: 6 } },
		{ id: 'whippeddream', name: 'Whipped Dream', text: 'On entering a Pokémon Center, each Pokémon heals 3 HP for every 5 cards in its deck.', run: { restDeckHeal: 3 } },
		{ id: 'icestone', name: 'Ice Stone', text: 'A Power a Pokémon of yours learns is learned upgraded.', run: { upgradePower: true } },
		{ id: 'sunstone', name: 'Sun Stone', text: 'An Attack a Pokémon of yours learns is learned upgraded.', run: { upgradeAttack: true } },
		{ id: 'moonstone', name: 'Moon Stone', text: 'A Skill a Pokémon of yours learns is learned upgraded.', run: { upgradeSkill: true } },
		{ id: 'ragecandybar', name: 'Ragecandybar', text: 'Whenever an enemy is knocked out, gain 1 energy and draw 1 card.', triggers: [{ on: 'enemyDies', fx: [{ op: 'energy', n: 1 }, { op: 'draw', n: 1 }] }] },
		{ id: 'deepseascale', name: 'Deepseascale', text: 'At the start of your second turn, gain 14 Block.', triggers: [{ on: 'turnStart', if: { turn: 2 }, fx: [{ op: 'block', n: 14 }] }] },
		{ id: 'sootsack', name: 'Soot Sack', text: 'Every 10 cards you play, draw 1 card.', triggers: [{ on: 'cardPlayed', every: 10, fx: [{ op: 'draw', n: 1 }] }] },
		{ id: 'bluescarf', name: 'Blue Scarf', text: 'Every third Attack you play in one turn gives 1 Dexterity.', triggers: [{ on: 'attackPlayed', if: { kindCountMod: { kind: 'attack', n: 3 } }, fx: [{ op: 'gain', cond: 'dexterity', n: 1 }] }] },
		{ id: 'cardkey', name: 'Card Key', text: 'Every third Skill you play in one turn deals 5 damage to ALL enemies.', triggers: [{ on: 'skillPlayed', if: { kindCountMod: { kind: 'skill', n: 3 } }, fx: [{ op: 'hurt', n: 5, to: 'allEnemies' }] }] },
		{ id: 'luxuryball', name: 'Luxury Ball', text: 'The next 2 treasures you find hold 2 key items.', gain: { doubleChests: 2 } },
		{ id: 'bigmushroom', name: 'Big Mushroom', text: 'A Pokémon at half its HP or less at the end of a combat heals 12 HP.', triggers: [{ on: 'combatEnd', if: { hpAtMost: 0.5 }, fx: [{ op: 'heal', n: 12 }] }] },
		{ id: 'meteorite', name: 'Meteorite', text: 'At the start of your turn, deal 3 damage to ALL enemies.', triggers: [{ on: 'turnStart', fx: [{ op: 'hurt', n: 3, to: 'allEnemies' }] }] },
		{ id: 'abilitycapsule', name: 'Ability Capsule', text: 'Whenever you play a Power, a random card in your hand costs 0 this turn.', triggers: [{ on: 'cardPlayed', if: { cardKind: 'power' }, fx: [{ op: 'choose', from: 'hand', n: 1, random: true, then: 'cost0' }] }] },
		{ id: 'yellowscarf', name: 'Yellow Scarf', text: 'Every third Attack you play in one turn gives 4 Block.', triggers: [{ on: 'attackPlayed', if: { kindCountMod: { kind: 'attack', n: 3 } }, fx: [{ op: 'block', n: 4 }] }] },
		{ id: 'maxrevive', name: 'Max Revive', text: 'At the start of a combat with a Gym Leader or the Champion, heal 25 HP.', triggers: [{ on: 'turnStart', if: { turn: 1, bossFight: true }, fx: [{ op: 'heal', n: 25 }] }] },
		{ id: 'tartapple', name: 'Tart Apple', text: 'When you get this, each of your Pokémon gains 10 max HP.', gain: { maxHp: 10 } },
		{ id: 'luckypunch', name: 'Lucky Punch', text: 'Every third Attack you play in one turn gives 1 Strength.', triggers: [{ on: 'attackPlayed', if: { kindCountMod: { kind: 'attack', n: 3 } }, fx: [{ op: 'gain', cond: 'strength', n: 1 }] }] },
		{ id: 'shoalshell', name: 'Shoal Shell', text: 'When cards are offered, you may give them up: each of your Pokémon gains 2 max HP instead.', run: { hpForCard: 2 } },
		{ id: 'teachytv', name: 'Teachy TV', text: 'Your plain 1-cost Attacks deal 3 more damage.', passive: [{ mod: 'basicPlus', n: 3 }] },
		{ id: 'timerball', name: 'Timer Ball', text: 'Every third time a Pokémon of yours shuffles its deck, it gains 2 energy.', triggers: [{ on: 'shuffle', every: 3, fx: [{ op: 'energy', n: 2 }] }] },
		{ id: 'wailmerpail', name: 'Wailmer Pail', text: 'You find a berry after every fight you win.', run: { berryEachWin: true } },
		{ id: 'weaknesspolicy', name: 'Weakness Policy', text: 'Your Attacks deal 75% more to a Vulnerable enemy, not 50%.', passive: [{ mod: 'vulnPlus', n: 0.25 }] },
		{ id: 'chippedpot', name: 'Chipped Pot', text: 'Whenever a Pokémon of yours loses HP, it gains 3 Block at the start of its next turn.', triggers: [{ on: 'damaged', fx: [{ op: 'gain', cond: 'nextBlock', n: 3 }] }] },
		{ id: 'deepseatooth', name: 'Deepseatooth', text: 'Start each combat with 3 Stings in your hand.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 3 }] }] },
		{ id: 'pinkscarf', name: 'Pink Scarf', text: 'A Weak enemy deals 40% less to you, not 25%.', passive: [{ mod: 'weakPlus', n: 0.15 }] },
		{ id: 'linkingcord', name: 'Linking Cord', text: 'At the end of your turn, your first charge acts once more.', triggers: [{ on: 'turnEnd', fx: [{ op: 'pulse' }] }] },
		{ id: 'maliciousarmor', name: 'Malicious Armor', text: 'At the start of each combat, Channel 1 Dark charge.', triggers: [turn1([{ op: 'channel', type: 'Dark' }])] },
		{ id: 'greenscarf', name: 'Green Scarf', text: 'Whenever you play an Attack, gain 1 Dexterity until the end of the turn.', triggers: [{ on: 'attackPlayed', fx: [{ op: 'gain', cond: 'dexterity', n: 1 }, { op: 'gain', cond: 'dexTemp', n: 1 }] }] },
		{ id: 'seaincense', name: 'Sea Incense', text: 'Start each combat in Calm.', triggers: [turn1([{ op: 'stance', to: 'calm' }])] },
	].map((k) => ({ ...k, tier: 'uncommon', since: 11 })),
	// ---- batch 3 (found from rules 12): the rare ones
	...[
		{ id: 'hyperpotion', name: 'Hyper Potion', text: 'Whenever you play a Power, heal 2 HP.', triggers: [{ on: 'cardPlayed', if: { cardKind: 'power' }, fx: [{ op: 'heal', n: 2 }] }] },
		{ id: 'auspiciousarmor', name: 'Auspicious Armor', text: 'At the start of your turn you lose 15 Block, not all of it.', passive: [{ mod: 'keepBlockBut', n: 15 }] },
		{ id: 'oldseamap', name: 'Old Sea Map', text: 'At the start of your third turn, gain 18 Block.', triggers: [{ on: 'turnStart', if: { turn: 3 }, fx: [{ op: 'block', n: 18 }] }] },
		{ id: 'energypowder', name: 'Energy Powder', text: 'Whenever a card of yours is Exhausted, add a random card to your hand.', triggers: [{ on: 'exhaust', fx: [{ op: 'addCard', pool: {}, to: 'hand' }] }] },
		{ id: 'magmaemblem', name: 'Magma Emblem', text: 'At the start of each combat, gain 1 Strength for each curse in your deck.', triggers: [{ on: 'combatStart', fx: [{ op: 'curseStrength', n: 1 }] }] },
		{ id: 'revive', name: 'Revive', text: 'The first time you would lose HP each combat, you lose none.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'buffer', n: 1 }] }] },
		{ id: 'tripass', name: 'Tri-Pass', text: 'At the start of each combat, discard any cards of your hand, then draw that many.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'choose', from: 'hand', n: 10, upTo: true, then: 'discard', per: [{ op: 'draw', n: 1 }] }] }] },
		{ id: 'awakening', name: 'Awakening', text: 'Your Pokémon can\'t be made Weak.', passive: [{ mod: 'noCond', cond: 'weak' }] },
		{ id: 'secretpotion', name: 'Secret Potion', text: 'Your Pokémon can\'t be made Frail.', passive: [{ mod: 'noCond', cond: 'frail' }] },
		{ id: 'machbike', name: 'Mach Bike', text: 'At a Pokémon Center you may train instead of resting: your Pokémon start each combat with 1 more Strength (3 times at most).', run: { restTrain: 3 } },
		{ id: 'unremarkableteacup', name: 'Unremarkable Teacup', text: 'Energy you do not spend is kept for your next turn.', passive: [{ mod: 'keepEnergy' }] },
		{ id: 'sachet', name: 'Sachet', text: 'Every sixth turn, gain 1 Intangible.', triggers: [{ on: 'turnStart', every: 6, fx: [{ op: 'gain', cond: 'intangible', n: 1 }] }] },
		{ id: 'syrupyapple', name: 'Syrupy Apple', text: 'When you get this, each of your Pokémon gains 14 max HP.', gain: { maxHp: 14 } },
		{ id: 'dexcrown', name: 'Dex Crown', text: 'When you get this, gain 300 Poké Dollars.', gain: { money: 300 } },
		{ id: 'contestpass', name: 'Contest Pass', text: 'At a Pokémon Center you may forget one card and still rest, upgrade or train.', run: { forgetFree: true } },
		{ id: 'vsseeker', name: 'Vs. Seeker', text: 'If you play 3 cards or fewer in a turn, draw 3 more cards next turn.', triggers: [{ on: 'turnEnd', if: { playedAtMost: 3 }, fx: [{ op: 'drawNext', n: 3 }] }] },
		{ id: 'friendball', name: 'Friend Ball', text: 'After a fight with wild Pokémon, a second set of cards is offered once you take a card.', run: { secondCard: true } },
		{ id: 'scanner', name: 'Scanner', text: 'At a Pokémon Center you may search instead of resting: you find a key item.', run: { restDig: true } },
		{ id: 'thunderstone', name: 'Thunder Stone', text: 'At the end of your seventh turn, deal 52 damage to ALL enemies.', triggers: [{ on: 'turnEnd', if: { turn: 7 }, fx: [{ op: 'hurt', n: 52, to: 'allEnemies' }] }] },
		{ id: 'galaricacuff', name: 'Galarica Cuff', text: 'Start each combat with 4 Plating: gain that much Block at the end of your turn. An attack that gets through wears 1 off.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'plated', n: 4 }] }] },
		{ id: 'shinystone', name: 'Shiny Stone', text: 'An enemy attack that would cost you 5 HP or less costs you 1.', passive: [{ mod: 'smallHits' }] },
		{ id: 'electirizer', name: 'Electirizer', text: 'Whenever you would lose HP, lose 1 less.', passive: [{ mod: 'hpLossMinus', n: 1 }] },
		{ id: 'acrobike', name: 'Acro Bike', text: 'Whenever a Pokémon of yours has no cards in hand in your turn, it draws a card.', passive: [{ mod: 'topUp' }] },
		{ id: 'fastball', name: 'Fast Ball', text: 'Three times, you may go to any stop of the next row, whatever the paths.', gain: { wings: 3 } },
		{ id: 'xspecial', name: 'X Special', text: 'Whenever you apply Vulnerable, also apply 1 Weak.', passive: [{ mod: 'vulnAlsoWeak' }] },
		{ id: 'yellowshard', name: 'Yellow Shard', text: 'Whenever a card of yours is Exhausted, deal 3 damage to ALL enemies.', triggers: [{ on: 'exhaust', fx: [{ op: 'hurt', n: 3, to: 'allEnemies' }] }] },
		{ id: 'leafstone', name: 'Leaf Stone', text: 'Healing in a combat heals 50% more.', passive: [{ mod: 'healMult', x: 1.5 }] },
		{ id: 'devonscope', name: 'Devon Scope', text: 'When an enemy is knocked out, its Poison moves to a random enemy.', triggers: [{ on: 'enemyDies', fx: [{ op: 'movePoison' }] }] },
		{ id: 'blueshard', name: 'Blue Shard', text: 'Whenever you discard a card in your turn, deal 3 damage to a random enemy.', triggers: [{ on: 'discard', fx: [{ op: 'hurt', n: 3, to: 'random' }] }] },
		{ id: 'greenshard', name: 'Green Shard', text: 'Whenever you discard a card in your turn, gain 3 Block.', triggers: [{ on: 'discard', fx: [{ op: 'block', n: 3 }] }] },
		{ id: 'levelball', name: 'Level Ball', text: 'If you lost HP since your last turn began, every charge of yours acts at the start of your turn.', triggers: [{ on: 'turnStart', if: { hurtLastTurn: true }, fx: [{ op: 'pulseAll' }] }] },
		{ id: 'premierball', name: 'Premier Ball', text: 'At the end of your turn, gain 1 Block for each card in your hand.', triggers: [{ on: 'turnEnd', fx: [{ op: 'blockPerHand', n: 1 }] }] },
		{ id: 'gogoggles', name: 'Go-Goggles', text: 'Whenever you look at the top cards of your deck, look at 2 more.', passive: [{ mod: 'scryPlus', n: 2 }] },
	].map((k) => ({ ...k, tier: 'rare', since: 12 })),
	// ---- batch 4 (rules 13): the boss ones. Never found on the road or sold: one of three is offered after each Gym.
	...[
		{ id: 'adamantmint', name: 'Adamant Mint', text: 'When you get this, 3 random cards of your team become other moves, upgraded.', gain: { transform: 3 } },
		{ id: 'galaricawreath', name: 'Galarica Wreath', text: 'Elite enemies drop 2 key items.', run: { eliteKeys: true } },
		{ id: 'alolacharm', name: 'Alola Charm', text: 'Gain 1 more energy each turn. Card rewards offer 2 fewer cards.', passive: [{ mod: 'energyMod', n: 1 }], run: { extraCards: -2 } },
		{ id: 'rainbowpass', name: 'Rainbow Pass', text: 'When you get this, you get a curse and 3 key items.', gain: { bell: 3 } },
		{ id: 'redapricorn', name: 'Red Apricorn', text: 'Gain 1 more energy each turn. You can no longer rest at a Pokémon Center.', passive: [{ mod: 'energyMod', n: 1 }], run: { noRest: true } },
		{ id: 'basementkey', name: 'Basement Key', text: 'Gain 1 more energy each turn. Every treasure comes with a curse.', passive: [{ mod: 'energyMod', n: 1 }], run: { chestCurse: true } },
		{ id: 'moonball', name: 'Moon Ball', text: 'Gain 1 more energy each turn. You can no longer gain Poké Dollars.', passive: [{ mod: 'energyMod', n: 1 }], run: { noMoney: true } },
		{ id: 'sportball', name: 'Sport Ball', text: 'When you get this, 2 random cards of your team are forgotten.', gain: { removeCards: 2 } },
		{ id: 'blkapricorn', name: 'Blk Apricorn', text: 'Gain 1 more energy each turn. You can no longer upgrade cards at a Pokémon Center.', passive: [{ mod: 'energyMod', n: 1 }], run: { noUpgrade: true } },
		{ id: 'modestmint', name: 'Modest Mint', text: 'When you get this, every plain 1-cost Attack and plain 1-cost Block card of your team becomes another move.', gain: { transformBasics: true } },
		{ id: 'galarcharm', name: 'Galar Charm', text: 'Gain 1 more energy each turn. ALL enemies start each combat with 1 Strength.', passive: [{ mod: 'energyMod', n: 1 }], triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'strength', n: 1, to: 'allEnemies' }] }] },
		{ id: 'hisuicharm', name: 'Hisui Charm', text: 'Gain 1 more energy each turn. You can no longer see what the enemies intend.', passive: [{ mod: 'energyMod', n: 1 }, { mod: 'hideIntents' }] },
		{ id: 'secretkey', name: 'Secret Key', text: 'At the end of your turn you keep your hand.', passive: [{ mod: 'retain', n: 'all' }] },
		{ id: 'revivalherb', name: 'Revival Herb', text: 'Berries do twice as much.', passive: [{ mod: 'berryMult', x: 2 }] },
		{ id: 'ssticket', name: 'S.S. Ticket', text: 'In combats with elites, Gym Leaders and the League, gain 1 more energy each turn.', triggers: [{ on: 'turnStart', if: { eliteOrBoss: true }, fx: [{ op: 'energy', n: 1 }] }] },
		{ id: 'greatball', name: 'Great Ball', text: 'Draw 2 more cards each turn. Every card you draw costs 0 to 3 at random.', passive: [{ mod: 'drawMod', n: 2 }, { mod: 'randomCosts' }] },
		{ id: 'waterstone', name: 'Water Stone', text: 'Gain 1 more energy each turn. You find no more berries.', passive: [{ mod: 'energyMod', n: 1 }], run: { noBerries: true } },
		{ id: 'devongoods', name: 'Devon Goods', text: 'When you get this: a berry, 50 Poké Dollars, 5 max HP for each Pokémon, a new card and an upgraded card.', gain: { house: true } },
		{ id: 'eviolite', name: 'Eviolite', text: 'Gain 1 more energy each turn. Each Pokémon can play no more than 6 cards a turn.', passive: [{ mod: 'energyMod', n: 1 }, { mod: 'cardLimit', n: 6 }] },
		{ id: 'luckyegg', name: 'Lucky Egg', text: 'At the end of each combat, heal 12 HP.', triggers: [{ on: 'combatEnd', fx: [{ op: 'heal', n: 12 }] }] },
		{ id: 'pnkapricorn', name: 'Pnk Apricorn', text: 'Gain 1 more energy each turn. Start each combat with 2 Bruises in your deck.', passive: [{ mod: 'energyMod', n: 1 }], triggers: [{ on: 'combatStart', fx: [{ op: 'addCard', id: 'st-bruise', to: 'draw', n: 2 }] }] },
		{ id: 'bluapricorn', name: 'Blu Apricorn', text: 'Whenever you lose HP, draw 1 card.', triggers: [{ on: 'damaged', fx: [{ op: 'draw', n: 1 }] }] },
		{ id: 'ylwapricorn', name: 'Ylw Apricorn', text: 'Draw 1 more card each turn.', passive: [{ mod: 'drawMod', n: 1 }] },
		{ id: 'jollymint', name: 'Jolly Mint', text: 'Your Attacks that cost 0 deal 4 more damage.', passive: [{ mod: 'zeroPlus', n: 4 }] },
		{ id: 'timidmint', name: 'Timid Mint', text: 'The first time you discard a card each turn, gain 1 energy.', triggers: [{ on: 'discard', if: { firstDiscard: true }, fx: [{ op: 'energy', n: 1 }] }] },
		{ id: 'diveball', name: 'Dive Ball', text: 'If you end your turn with an empty charge slot, Channel 1 Ice charge.', triggers: [{ on: 'turnEnd', if: { emptySlot: true }, fx: [{ op: 'channel', type: 'Ice' }] }] },
		{ id: 'liftkey', name: 'Lift Key', text: 'Every second turn, gain 1 charge slot.', triggers: [{ on: 'turnStart', every: 2, fx: [{ op: 'slots', n: 1 }] }] },
		{ id: 'shoalsalt', name: 'Shoal Salt', text: 'At the start of each combat, Channel 1 Psychic charge.', triggers: [turn1([{ op: 'channel', type: 'Psychic' }])] },
		{ id: 'ultraball', name: 'Ultra Ball', text: 'At the start of each combat, add 3 Elixirs to your hand.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'addCard', id: 'tr-elixir', to: 'hand', n: 3 }] }] },
		{ id: 'loveball', name: 'Love Ball', text: 'Whenever you leave Calm, gain 1 more energy.', triggers: [{ on: 'stanceChange', if: { stanceFrom: 'calm' }, fx: [{ op: 'energy', n: 1 }] }] },
	].map((k) => ({ ...k, tier: 'boss', since: 13 })),
	// ---- batch 5 (rules 14): the ones only a Poke Mart sells (its own slot), and the ones only an event on the road gives
	...[
		{ id: 'leppaberry', name: 'Leppa Berry', text: 'When you get this, you get 5 random berries.', gain: { berries: 5 } },
		{ id: 'carefulmint', name: 'Careful Mint', text: 'Your cards that cost X count 2 more.', passive: [{ mod: 'xPlus', n: 2 }] },
		{ id: 'protectiveponcho', name: 'Protective Poncho', text: 'At the start of each combat, gain 1 Ward: the next harmful condition is turned away.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'ward', n: 1 }] }] },
		{ id: 'glittermail', name: 'Glitter Mail', text: 'When you get this, a random card of your team is copied into its deck.', gain: { copyCard: 1 } },
		{ id: 'harbormail', name: 'Harbor Mail', text: 'You see the next 3 cards each of your Pokémon will draw.', passive: [{ mod: 'seeDraw' }] },
		{ id: 'hm1', name: 'HM01 Cut', text: 'Whenever you break an enemy\'s Block, apply 2 Vulnerable.', passive: [{ mod: 'breakVuln', n: 2 }] },
		{ id: 'figyberry', name: 'Figy Berry', text: 'When you get this, each of your Pokémon gains 7 max HP and heals fully.', gain: { maxHp: 7, healAll: true } },
		{ id: 'persimberry', name: 'Persim Berry', text: 'Your Pokémon can play status cards: the card is Exhausted.', passive: [{ mod: 'playStatus' }] },
		{ id: 'orangemail', name: 'Orange Mail', text: 'Everything at a Poké Mart costs half.', run: { shopMult: 0.5 } },
		{ id: 'iapapaberry', name: 'Iapapa Berry', text: 'When you have played an Attack, a Skill and a Power in one turn, lose every debuff and status.', triggers: [{ on: 'cardPlayed', if: { allKinds: true }, fx: [{ op: 'cleanseOnce' }] }] },
		{ id: 'tmthunderbolt', name: 'TM Thunderbolt', text: 'When you get this, your team learns 5 cards.', gain: { cards: 5 } },
		{ id: 'beadmail', name: 'Bead Mail', text: 'New Attacks offered to a Pokémon may be of any type.', run: { anyType: true } },
		{ id: 'elegantcape', name: 'Elegant Cape', text: 'Start each combat with an elite with 2 Strength.', triggers: [{ on: 'combatStart', if: { eliteFight: true }, fx: [{ op: 'gain', cond: 'strength', n: 2 }] }] },
		{ id: 'woodmail', name: 'Wood Mail', text: 'A card of yours that would be Exhausted is discarded instead, half the time.', passive: [{ mod: 'spoon' }] },
		{ id: 'steelapron', name: 'Steel Apron', text: 'Whenever a Pokémon of yours shuffles its deck, it gains 6 Block.', triggers: [{ on: 'shuffle', fx: [{ op: 'block', n: 6 }] }] },
		{ id: 'mechmail', name: 'Mech Mail', text: 'At the start of each combat, choose 1 of 3 Trainer cards to add to your hand.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'discover', n: 3, pool: { trainer: true } }] }] },
		{ id: 'spelonberry', name: 'Spelon Berry', text: 'At the start of your turn, gain 2 Strength, and ALL enemies gain 1 Strength.', triggers: [{ on: 'turnStart', fx: [{ op: 'gain', cond: 'strength', n: 2 }, { op: 'apply', cond: 'strength', n: 1, to: 'allEnemies' }] }] },
		{ id: 'shadowmail', name: 'Shadow Mail', text: 'At the start of each combat, apply 4 Poison to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'poison', n: 4, to: 'allEnemies' }] }] },
		{ id: 'bigairballoon', name: 'Big Air Balloon', text: 'Start each combat with 3 more charge slots.', triggers: [turn1([{ op: 'slots', n: 3 }])] },
		{ id: 'wavemail', name: 'Wave Mail', text: 'After a Pokémon of yours shuffles its deck, once its hand is drawn it looks at the top 3 cards of its deck: discard any of them.', triggers: [{ on: 'shuffle', fx: [{ op: 'gain', cond: 'scryDue', n: 1 }] }, { on: 'handDrawn', if: { selfCond: 'scryDue' }, fx: [{ op: 'removeCond', cond: 'scryDue' }, { op: 'choose', from: 'draw', look: 3, n: 3, upTo: true, then: 'discard', scry: true }] }] },
	].map((k) => ({ ...k, tier: 'shop', since: 14 })),
	...[
		{ id: 'grnapricorn', name: 'Grn Apricorn', text: 'Whenever you gain Poké Dollars, each of your Pokémon heals 5 HP.', run: { goldHeal: 5 } },
		{ id: 'giantcape', name: 'Giant Cape', text: 'It does nothing. It looks grand.', run: {} },
		{ id: 'tropicmail', name: 'Tropic Mail', text: 'At the start of each combat, add a random Power to your hand. It costs 0 this turn.', triggers: [{ on: 'handDrawn', if: { turn: 1 }, fx: [{ op: 'addCard', pool: { kind: 'power' }, to: 'hand', cc: 0 }] }] },
		{ id: 'starfberry', name: 'Starf Berry', text: 'After each combat you win, each of your Pokémon gains 1 max HP.', run: { winMaxHp: 1 } },
		{ id: 'durinberry', name: 'Durin Berry', text: 'Your Pokémon start each combat with 1 Weak.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'weak', n: 1 }] }] },
		{ id: 'belueberry', name: 'Belue Berry', text: 'Your Pokémon can no longer be healed.', passive: [{ mod: 'noHeal' }], run: { noHeal: true } },
		{ id: 'lansatberry', name: 'Lansat Berry', text: 'Start each combat with 3 Strength that is lost at the end of your turn.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'strength', n: 3 }, { op: 'gain', cond: 'flex', n: 3 }] }] },
		{ id: 'room1key', name: 'Room 1 Key', text: 'Rare cards are offered three times as often.', run: { rareMult: 3 } },
		{ id: 'room2key', name: 'Room 2 Key', text: 'The next treasure you find holds no key item and no item.', gain: { emptyChests: 1 } },
		{ id: 'enigmaberry', name: 'Enigma Berry', text: 'The first Attack costing 2 or more you play each turn happens twice. When you get this, you get a curse.', passive: [{ mod: 'echoBig' }], gain: { curse: true } },
		{ id: 'inflatableboat', name: 'Inflatable Boat', text: 'When you get this: the enemies of your next 3 combats have 1 HP.', gain: { weakFoes: 3 } },
		{ id: 'room4key', name: 'Room 4 Key', text: 'At the start of your turn, choose 1 of 3 cards to shuffle into your deck.', triggers: [{ on: 'handDrawn', fx: [{ op: 'discover', n: 3, pool: {}, to: 'draw' }] }] },
		{ id: 'pamtreberry', name: 'Pamtre Berry', text: 'A Vulnerable Pokémon of yours takes 25% more, not 50%.', passive: [{ mod: 'vulnLess', n: 0.25 }] },
		{ id: 'leafcape', name: 'Leaf Cape', text: 'At the start of each combat, apply 1 Weak to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'weak', n: 1, to: 'allEnemies' }] }] },
		{ id: 'razzberry', name: 'Razz Berry', text: 'It does nothing. It is unpleasant.', run: {} },
		{ id: 'whtapricorn', name: 'Wht Apricorn', text: 'Whenever you come to an event on the road, gain 50 Poké Dollars.', run: { eventGold: 50 } },
		{ id: 'room6key', name: 'Room 6 Key', text: 'At the start of your turn, a random card in your hand is upgraded for the rest of the combat.', triggers: [{ on: 'handDrawn', fx: [{ op: 'upgradeHandRandom' }] }] },
		{ id: 'watmelberry', name: 'Watmel Berry', text: 'It does nothing. Collect as many as you can.', run: {} },
	].map((k) => ({ ...k, tier: 'event', since: 14 })),
].map((k) => ({ ...k, kind: 'key', since: k.since || 10, price: k.tier === 'rare' ? 300 : k.tier === 'uncommon' || k.tier === 'shop' ? 240 : 180 }));
/** How often a key item of each tier is found, against the others (the other tiers are never found at random). */
export const KEY_ODDS = { common: 5, uncommon: 3, rare: 1 };
/** Both Spire sets' key items (the second set's are in spire2relics.js). */
export const ALL_SPIRE_KEYS = [...SPIRE_KEYS, ...SPIRE2_KEYS];
/** Rules 31 (owner, 2026-12-17: "evolving should also give a relic": "A new one of its own type"): THE CRESTS, one a type. A
 *  Pokemon that evolves gives the crest of its new form's type. They are found no other way (tier 'evolve' is in no pool). */
export const CRESTS = [
	{ id: 'plaincrest', name: 'Plain Crest', tier: 'evolve', type: 'Normal', since: 31, text: 'When you get this, each of your Pokémon gains 6 max HP.', gain: { maxHp: 6 } },
	{ id: 'embercrest', name: 'Ember Crest', tier: 'evolve', type: 'Fire', since: 31, text: 'At the start of each combat, apply 2 Burn to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'burn', n: 2, to: 'allEnemies' }] }] },
	{ id: 'tidecrest', name: 'Tide Crest', tier: 'evolve', type: 'Water', since: 31, text: 'At the start of each combat, gain 3 Regen.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'regen', n: 3 }] }] },
	{ id: 'sproutcrest', name: 'Sprout Crest', tier: 'evolve', type: 'Grass', since: 31, text: 'At the start of each combat, ALL enemies are Seeded for 2 turns.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'seeded', n: 2, to: 'allEnemies' }] }] },
	{ id: 'sparkcrest', name: 'Spark Crest', tier: 'evolve', type: 'Electric', since: 31, text: 'Start each combat with 1 more energy.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'nextEnergy', n: 1 }] }] },
	{ id: 'frostcrest', name: 'Frost Crest', tier: 'evolve', type: 'Ice', since: 31, text: 'At the start of each combat, apply 2 Frail to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'frail', n: 2, to: 'allEnemies' }] }] },
	{ id: 'fistcrest', name: 'Fist Crest', tier: 'evolve', type: 'Fighting', since: 31, text: 'At the start of each combat, gain 1 Strength.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'strength', n: 1 }] }] },
	{ id: 'venomcrest', name: 'Venom Crest', tier: 'evolve', type: 'Poison', since: 31, text: 'At the start of each combat, apply 3 Poison to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'poison', n: 3, to: 'allEnemies' }] }] },
	{ id: 'dunecrest', name: 'Dune Crest', tier: 'evolve', type: 'Ground', since: 31, text: 'Start each combat with 6 Block.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'nextBlock', n: 6 }] }] },
	{ id: 'galecrest', name: 'Gale Crest', tier: 'evolve', type: 'Flying', since: 31, text: 'At the start of each combat, gain 1 Dexterity.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'dexterity', n: 1 }] }] },
	{ id: 'mindcrest', name: 'Mind Crest', tier: 'evolve', type: 'Psychic', since: 31, text: 'At the start of each combat, apply 1 Weak to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'weak', n: 1, to: 'allEnemies' }] }] },
	{ id: 'swarmcrest', name: 'Swarm Crest', tier: 'evolve', type: 'Bug', since: 31, text: 'Your first Attack each combat deals 6 more damage.', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'vigor', n: 6 }] }] },
	{ id: 'stonecrest', name: 'Stone Crest', tier: 'evolve', type: 'Rock', since: 31, text: 'At the start of each combat, gain 3 Plating (Block each turn; a hit that gets through wears 1 off).', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'plated', n: 3 }] }] },
	{ id: 'shadecrest', name: 'Shade Crest', tier: 'evolve', type: 'Ghost', since: 31, text: 'At the start of each combat, apply 4 Hex to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'hex', n: 4, to: 'allEnemies' }] }] },
	{ id: 'drakecrest', name: 'Drake Crest', tier: 'evolve', type: 'Dragon', since: 31, text: 'At the start of each combat, gain 1 Focus (the next Attack deals 50% more).', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'focus', n: 1 }] }] },
	{ id: 'nightcrest', name: 'Night Crest', tier: 'evolve', type: 'Dark', since: 31, text: 'At the start of each combat, apply 1 Vulnerable to ALL enemies.', triggers: [{ on: 'combatStart', if: { once: true }, fx: [{ op: 'apply', cond: 'vulnerable', n: 1, to: 'allEnemies' }] }] },
	{ id: 'ironcrest', name: 'Iron Crest', tier: 'evolve', type: 'Steel', since: 31, text: 'At the start of each combat, gain 2 lasting Plating (2 Block at the end of each turn).', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'plating', n: 2 }] }] },
	{ id: 'charmcrest', name: 'Charm Crest', tier: 'evolve', type: 'Fairy', since: 31, text: 'At the start of each combat, gain 1 Ward (the next harmful status is turned away).', triggers: [{ on: 'combatStart', fx: [{ op: 'gain', cond: 'ward', n: 1 }] }] },
];
export const crestOf = (type) => CRESTS.find((k) => k.type === type) || null;
export const KEY = new Map([...KEY_ITEMS, ...ALL_SPIRE_KEYS, ...CRESTS].map((k) => [k.id, k]));

/** The run effect of this kind from the relics R holds (a number: multiplied or added; true/false). */
export function runFx(relics, key) {
	const all = (relics || []).map((r) => (r.kind === 'key' ? KEY.get(r.id) : r)).filter((r) => r && r.run && r.run[key] != null).map((r) => r.run[key]);
	if (!all.length) return null;
	if (typeof all[0] === 'boolean') return true;
	if (/Mult$/.test(key)) return all.reduce((a, b) => a * b, 1);
	if (key === 'restHeal' || key === 'itemfinder') return Math.max(...all);
	return all.reduce((a, b) => a + b, 0);
}
