// pokespire/js/spire2relics.js — THE SECOND SPIRE SET'S KEY ITEMS (Plans/POKESPIRE_SPIRE2_PLAN.md; owner, 2026-12-16:
// "now lets go to slay the spire 2 for new cards and relics. make an equivalent for our game for every one that is missing").
// tools/pokespire/spire2_relics.json is the checklist: a row for each relic of that game and the key item (or held item)
// that answers it here. A row a key item the game had already answers has nothing in this file.
// NAMES (owner, 2026-12-16): "use remaining game items then you can use items from any game mode in this entire project":
// first the overworld game's items that Pokespire had not used (overworld/bag.js), then items of the other games.
// Only what a relic DOES is matched. No name, text or picture of that game is used.
// They are key items as the first set's (relics.js): kept for the run, working for each of your Pokemon. `tier` is how
// they are found; `since` is the rules a run needs to find them.
const turn1 = (fx) => ({ on: 'turnStart', if: { turn: 1 }, fx });
const hand1 = (fx) => ({ on: 'handDrawn', if: { turn: 1 }, fx });   // (once the first hand is drawn)
const turnN = (n, fx) => ({ on: 'turnStart', if: { turn: n }, fx });

export const SPIRE2_KEYS = [
	// ============================================================ batch 7 (rules 23): what a character begins with, and the common, uncommon and rare ones
	...[
		// ---- what that game's characters begin with (and their better forms)
		{ id: 'pokedoll', name: 'Poke Doll', tier: 'common', text: 'At the start of your turn, Stitch 1 (your Doll gains 1 HP; enemy Attacks that get past your Block hit the Doll first).', triggers: [{ on: 'turnStart', fx: [{ op: 'doll', n: 1 }] }] },
		{ id: 'polkadotbow', name: 'Polkadot Bow', tier: 'rare', text: 'At the start of each combat, Stitch 5. At the start of your turn, Stitch 2.', triggers: [turn1([{ op: 'doll', n: 5 }]), { on: 'turnStart', fx: [{ op: 'doll', n: 2 }] }] },
		{ id: 'adamantorb', name: 'Adamant Orb', tier: 'rare', text: 'Gain 2 more energy on the first turn of each combat.', triggers: [turn1([{ op: 'energy', n: 2 }])] },
		{ id: 'machinepart', name: 'Machine Part', tier: 'common', text: 'At the start of each combat, Channel 3 Electric charges.', triggers: [turn1([{ op: 'channel', type: 'Electric' }, { op: 'channel', type: 'Electric' }, { op: 'channel', type: 'Electric' }])] },
		{ id: 'dracoplate', name: 'Draco Plate', tier: 'common', text: 'Draw 2 more cards on each of the first 3 turns of each combat.', passive: [{ mod: 'drawMod', n: 2, firstTurns: 3 }] },
		// ---- common
		{ id: 'goldberry', name: 'Gold Berry', tier: 'common', text: 'Every fight you win pays 15 more Poké Dollars.', run: { fightGold: 15 } },
		{ id: 'pinkbow', name: 'Pink Bow', tier: 'common', text: 'Whenever your Doll attacks, gain 2 Block.', triggers: [{ on: 'attackPlayed', if: { cardDoll: true }, fx: [{ op: 'block', n: 2 }] }] },
		{ id: 'flowermail', name: 'Flower Mail', tier: 'common', text: 'For every 5 cards your Pokémon learn, your team heals 20 HP.', run: { cardHeal: 20 } },
		{ id: 'ironplate', name: 'Iron Plate', tier: 'common', text: 'At the start of each combat, Temper 10 (a Sacred Blade comes to your hand, 10 stronger).', triggers: [hand1([{ op: 'temper', n: 10 }])] },
		{ id: 'flameplate', name: 'Flame Plate', tier: 'common', text: 'At the start of each combat, deal 9 damage to ALL enemies.', triggers: [{ on: 'combatStart', fx: [{ op: 'hurt', n: 9, to: 'allEnemies' }] }] },
		{ id: 'vsrecorder', name: 'Vs. Recorder', tier: 'common', text: 'Every third turn, draw 1 more card.', triggers: [{ on: 'turnStart', if: { turnEvery: 3 }, fx: [{ op: 'drawNext', n: 1 }] }] },
		// ---- uncommon
		{ id: 'dreadplate', name: 'Dread Plate', tier: 'uncommon', text: 'Whenever Hex takes an enemy, heal 3 HP.', passive: [{ mod: 'hexHeal', n: 3 }] },
		{ id: 'coupon1', name: 'Coupon 1', tier: 'uncommon', text: 'Win 25% more Poké Dollars from fights.', run: { moneyMult: 1.25 } },
		{ id: 'workskey', name: 'Works Key', tier: 'uncommon', text: 'At the start of your 2nd turn, gain 2 energy.', triggers: [turnN(2, [{ op: 'energy', n: 2 }])] },
		{ id: 'duskball', name: 'Dusk Ball', tier: 'uncommon', text: 'At the start of each combat, add 3 Shades to your draw pile (a Shade: draw 2 cards, Exhaust).', triggers: [{ on: 'combatStart', fx: [{ op: 'addCard', id: 'tr-shade', n: 3, to: 'draw' }] }] },
		{ id: 'skyplate', name: 'Sky Plate', tier: 'uncommon', text: 'For every 5 energy you spend on cards, gain 10 Block.', triggers: [{ on: 'energySpent', fx: [{ op: 'blockPerSpent', every: 5, n: 10 }] }] },
		{ id: 'eonmail', name: 'Eon Mail', tier: 'uncommon', text: 'Every 5th card you Exhaust in a combat draws 1 card.', triggers: [{ on: 'exhaust', every: 5, fx: [{ op: 'draw', n: 1 }] }] },
		{ id: 'fistplate', name: 'Fist Plate', tier: 'uncommon', text: 'Every third Attack you play in a turn deals 6 damage to a random enemy.', triggers: [{ on: 'attackPlayed', if: { kindCountMod: { kind: 'attack', n: 3 } }, fx: [{ op: 'hurt', n: 6, to: 'random' }] }] },
		{ id: 'mysteryberry', name: 'Mysteryberry', tier: 'uncommon', text: 'Every other fight you win, the card reward has 1 more card: a Power.', run: { powerOffer: true } },
		{ id: 'coupon2', name: 'Coupon 2', tier: 'uncommon', text: 'Whenever a Pokémon of yours learns a card, gain 15 Poké Dollars.', run: { cardGold: 15 } },
		{ id: 'stoneplate', name: 'Stone Plate', tier: 'uncommon', text: 'Your upgraded Attacks deal 3 more damage.', passive: [{ mod: 'upPlus', n: 3 }] },
		{ id: 'shedshell', name: 'Shed Shell', tier: 'uncommon', text: 'If you end your turn with 10 Block or more, deal 6 damage to a random enemy.', triggers: [{ on: 'turnEnd', if: { blockAtLeast: 10 }, fx: [{ op: 'hurt', n: 6, to: 'random' }] }] },
		{ id: 'icicleplate', name: 'Icicle Plate', tier: 'uncommon', text: 'The first Power you play each combat gives 7 Block.', triggers: [{ on: 'cardPlayed', if: { cardKind: 'power' }, once: true, fx: [{ op: 'block', n: 7 }] }] },
		{ id: 'rockincense', name: 'Rock Incense', tier: 'uncommon', text: 'At the start of each combat, deal 15 damage to a random enemy.', triggers: [{ on: 'combatStart', fx: [{ op: 'hurt', n: 15, to: 'random' }] }] },
		{ id: 'bluecard', name: 'Blue Card', tier: 'uncommon', text: 'Whenever you come to an event on the road, your Pokémon heal 5 HP.', run: { eventHeal: 5 } },
		{ id: 'parcel', name: 'Parcel', tier: 'uncommon', text: 'The first time a card of yours makes a card each turn, gain 4 Block.', triggers: [{ on: 'cardMade', if: { oncePerTurn: 'parcel' }, fx: [{ op: 'block', n: 4 }] }] },
		{ id: 'bitterberry', name: 'Bitter Berry', tier: 'uncommon', text: 'A Pokémon of yours that uses its held item gains 3 Strength until the end of the turn.', triggers: [{ on: 'itemUsed', if: { by: 'self' }, fx: [{ op: 'gain', cond: 'strength', n: 3 }, { op: 'gain', cond: 'flex', n: 3 }] }] },
		{ id: 'waveincense', name: 'Wave Incense', tier: 'uncommon', text: 'If you play no Attack in a turn, gain 4 Block.', triggers: [{ on: 'turnEnd', if: { noAttackThisTurn: true }, fx: [{ op: 'block', n: 4 }] }] },
		{ id: 'roseincense', name: 'Rose Incense', tier: 'uncommon', text: 'At the start of your 3rd turn, gain 1 Strength and 1 Dexterity.', triggers: [turnN(3, [{ op: 'gain', cond: 'strength', n: 1 }, { op: 'gain', cond: 'dexterity', n: 1 }])] },
		{ id: 'earthplate', name: 'Earth Plate', tier: 'uncommon', text: 'At the start of each combat, 2 random cards in your draw pile are upgraded for the combat.', triggers: [{ on: 'combatStart', fx: [{ op: 'upgradePile', pile: 'draw', n: 2 }] }] },
		{ id: 'honey', name: 'Honey', tier: 'uncommon', text: 'Whenever you rest at a Pokémon Center, find 2 berries.', run: { restBerries: 2 } },
		{ id: 'splashplate', name: 'Splash Plate', tier: 'uncommon', text: 'Every 10th Skill you play in a combat gives 7 Block.', triggers: [{ on: 'skillPlayed', every: 10, fx: [{ op: 'block', n: 7 }] }] },
		{ id: 'fullincense', name: 'Full Incense', tier: 'uncommon', text: 'The first Block you gain each combat is doubled.', triggers: [{ on: 'blockGained', once: true, fx: [{ op: 'blockPerAmount', per: 1 }] }] },
		// ---- rare
		{ id: 'fullrestore', name: 'Full Restore', tier: 'rare', text: 'A Pokémon of yours can\'t lose more than 20 HP in one round.', passive: [{ mod: 'hpLossCap', n: 20 }] },
		{ id: 'gracidea', name: 'Gracidea', tier: 'rare', text: 'The first hand you draw each combat is upgraded for the combat.', triggers: [hand1([{ op: 'upgradeHand' }])] },
		{ id: 'oldcharm', name: 'Old Charm', tier: 'rare', text: 'At the start of each combat, add 2 random Ethereal cards to your hand.', triggers: [hand1([{ op: 'addCard', pool: { ethereal: true }, n: 2, to: 'hand' }])] },
		{ id: 'pass', name: 'Pass', tier: 'rare', text: 'At the end of your turn, a random card you keep in your hand costs 1 less until it is played.', triggers: [{ on: 'turnEnd', fx: [{ op: 'cheapenKept' }] }] },
		{ id: 'suitekey', name: 'Suite Key', tier: 'rare', text: 'At the start of your 3rd turn, gain 3 energy.', triggers: [turnN(3, [{ op: 'energy', n: 3 }])] },
		{ id: 'bigroot', name: 'Big Root', tier: 'rare', text: 'The first time you lose HP during your turn, heal as much.', triggers: [{ on: 'damaged', if: { duringTurn: true, oncePerTurn: 'bigroot' }, fx: [{ op: 'healAmount' }] }] },
		{ id: 'coupon3', name: 'Coupon 3', tier: 'rare', text: 'Whenever you play a Power, draw 1 card.', triggers: [{ on: 'cardPlayed', if: { cardKind: 'power' }, fx: [{ op: 'draw', n: 1 }] }] },
		{ id: 'psncureberry', name: 'Psncureberry', tier: 'rare', text: 'Whenever you play a Sting, gain 1 Dexterity until the end of the turn.', triggers: [{ on: 'cardPlayed', if: { cardIs: 'sx-sting' }, fx: [{ op: 'gain', cond: 'dexterity', n: 1 }, { op: 'gain', cond: 'dexTemp', n: 1 }] }] },
		{ id: 'meadowplate', name: 'Meadow Plate', tier: 'rare', text: 'Whenever you play a card that costs 2 or more, gain 4 Block.', triggers: [{ on: 'cardPlayed', if: { cardCostAtLeast: 2 }, fx: [{ op: 'block', n: 4 }] }] },
		{ id: 'galactickey', name: 'Galactic Key', tier: 'rare', text: 'Whenever you play a card that costs 3 or more, gain 1 energy.', triggers: [{ on: 'cardPlayed', if: { cardCostAtLeast: 3 }, fx: [{ op: 'energy', n: 1 }] }] },
		{ id: 'silverwing', name: 'Silver Wing', tier: 'rare', text: 'At the end of your turn, gain 1 energy next turn.', triggers: [{ on: 'turnEnd', fx: [{ op: 'gain', cond: 'nextEnergy', n: 1 }] }] },
		{ id: 'gsball', name: 'GS Ball', tier: 'rare', text: 'The 7th charge you Channel each combat deals 30 damage to ALL enemies.', triggers: [{ on: 'channel', every: 7, once: true, fx: [{ op: 'hurt', n: 30, to: 'allEnemies' }] }] },
		{ id: 'lustrousorb', name: 'Lustrous Orb', tier: 'rare', text: 'The first card that costs 2 or more you play each turn gives 1 Strength.', triggers: [{ on: 'cardPlayed', if: { cardCostAtLeast: 2, oncePerTurn: 'lustrousorb' }, fx: [{ op: 'gain', cond: 'strength', n: 1 }] }] },
		{ id: 'pokeblockcase', name: 'Pokeblock Case', tier: 'rare', text: 'At the start of each combat, add 2 random Trainer cards to your hand.', triggers: [hand1([{ op: 'addCard', pool: { trainer: true }, n: 2, to: 'hand' }])] },
		{ id: 'przcureberry', name: 'Przcureberry', tier: 'rare', text: 'At the start of each combat, put 2 cards that cost 0 from your draw pile into your hand.', triggers: [hand1([{ op: 'choose', from: 'draw', n: 2, random: true, then: 'hand', filter: { maxCost: 0 } }])] },
		{ id: 'redscale', name: 'Red Scale', tier: 'rare', text: 'The first time each turn you have played an Attack, a Skill and a Power, gain 1 Strength and 1 Dexterity.', triggers: [{ on: 'cardPlayed', if: { allKinds: true, oncePerTurn: 'redscale' }, fx: [{ op: 'gain', cond: 'strength', n: 1 }, { op: 'gain', cond: 'dexterity', n: 1 }] }] },
		{ id: 'parlyzheal', name: 'Parlyz Heal', tier: 'rare', text: 'An Attack or Skill you play is upgraded for the rest of the combat.', passive: [{ mod: 'upgradePlayed' }] },
		{ id: 'iceheal', name: 'Ice Heal', tier: 'rare', text: 'The first Strength you gain each combat is doubled.', triggers: [{ on: 'statusApplied', if: { cond: 'strength', amountPositive: true }, once: true, fx: [{ op: 'gain', cond: 'same' }] }] },
		{ id: 'healball', name: 'Heal Ball', tier: 'rare', text: 'Up to 10 of your Block is kept from turn to turn.', passive: [{ mod: 'keepBlockUpTo', n: 10 }] },
		{ id: 'dowsingmchn', name: 'Dowsing Mchn', tier: 'rare', text: 'The first Weak, Vulnerable, Frail, status or Hex a card of yours applies each combat is applied twice.', triggers: [{ on: 'debuff', once: true, fx: [{ op: 'apply', cond: 'same', to: 'source' }] }] },
		{ id: 'berry', name: 'Berry', tier: 'rare', text: 'At the start of each combat, add a random card to your hand. It costs 0 this turn.', triggers: [hand1([{ op: 'addCard', to: 'hand', cc: 0 }])] },
		{ id: 'pokeball', name: 'Poke Ball', tier: 'rare', text: 'An elite\'s card reward has 1 more card: a Rare one.', run: { eliteRare: true } },
	].map((k) => ({ ...k, since: 23 })),
].map((k) => ({ ...k, kind: 'key', from: 'spire2', price: k.tier === 'rare' ? 300 : k.tier === 'uncommon' || k.tier === 'shop' ? 240 : 180 }));
