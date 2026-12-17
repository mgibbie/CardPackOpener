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
	// ============================================================ batch 8 (rules 24): the Mart's own, and the ones events give
	// (that game's Enchantments are upgrades here; its teas work for the next combats; a `???` relic there is the weaker copy of another)
	...[
		// ---- sold at Poke Marts only
		{ id: 'hm04strength', name: 'HM04 Strength', text: 'A Pokémon of yours that holds no item starts each combat with 2 Dexterity.', triggers: [{ on: 'combatStart', if: { hasItem: false }, fx: [{ op: 'gain', cond: 'dexterity', n: 2 }] }] },
		{ id: 'hm03surf', name: 'HM03 Surf', text: 'Gain 2 less energy on the first turn of each combat, and 1 more on every other turn.', passive: [{ mod: 'energyMod', n: 1 }], triggers: [turn1([{ op: 'energy', n: -3 }])] },
		{ id: 'tmflamethrower', name: 'TM Flamethrower', text: 'The first Skill you Exhaust each combat: a copy of it comes to your hand.', triggers: [{ on: 'exhaust', if: { cardKind: 'skill' }, once: true, fx: [{ op: 'addCard', from: 'trigger', to: 'hand' }] }] },
		{ id: 'bottlecap', name: 'Bottle Cap', text: 'Every card reward has 1 more card: a Trainer card.', run: { trainerOffer: true } },
		{ id: 'megastone', name: 'Mega Stone', text: 'Whenever a fight pays you Poké Dollars, each of your Pokémon gains 1 max HP.', run: { goldMaxHp: 1 } },
		{ id: 'tmshadowball', name: 'TM Shadow Ball', text: 'Your plain 1-cost Attacks and Block cards are Ethereal.', passive: [{ mod: 'basicEthereal' }] },
		{ id: 'tmxscissor', name: 'TM X-Scissor', text: 'When you get this, 3 random Attacks of your Pokémon are upgraded.', gain: { upgrade: { n: 3, kind: 'attack' } } },
		{ id: 'tmcalmmind', name: 'TM Calm Mind', text: 'When you get this, 3 random Skills of your Pokémon are upgraded.', gain: { upgrade: { n: 3, kind: 'skill' } } },
		{ id: 'tmicebeam', name: 'TM Ice Beam', text: 'After a combat in which none of your Pokémon lost HP, the cards of the reward are upgraded.', run: { flawlessUpgrade: true } },
		{ id: 'tmroost', name: 'TM Roost', text: 'When you rest at a Pokémon Center, a random card of your Pokémon is upgraded too.', run: { restUpgrade: 1 } },
		{ id: 'tmflashcannon', name: 'TM Flash Cannon', text: 'Your first upgraded Attack each turn deals 9 more damage.', passive: [{ mod: 'upPlusFirst', n: 9 }] },
		{ id: 'tmdragonclaw', name: 'TM Dragon Claw', text: 'When you get this, a random Attack of your Pokémon is upgraded, and one is kept ready (it starts each combat in the hand).', gain: { upgrade: { n: 1, kind: 'attack' }, bottle: 'attack' } },
		{ id: 'hm05flash', name: 'HM05 Flash', text: 'Your hand is kept on the first turn of each combat.', triggers: [hand1([{ op: 'keepHand' }])] },
		{ id: 'tmnastyplot', name: 'TM Nasty Plot', text: 'When you get this, a random Skill of your Pokémon is upgraded, and one is kept ready (it starts each combat in the hand).', gain: { upgrade: { n: 1, kind: 'skill' }, bottle: 'skill' } },
		{ id: 'tmearthquake', name: 'TM Earthquake', text: 'If you end your turn with no cards in your hand, deal 20 damage to ALL enemies.', triggers: [{ on: 'turnEnd', if: { handAtMost: 0 }, fx: [{ op: 'hurt', n: 20, to: 'allEnemies' }] }] },
		{ id: 'tmdarkpulse', name: 'TM Dark Pulse', text: 'An enemy with no more HP than Hex deals half damage to you.', passive: [{ mod: 'hexWeak' }] },
		{ id: 'thickclub', name: 'Thick Club', text: 'Your Helping Strikes and Helping Dives deal double damage, and your Helping Guards give double Block.', passive: [{ mod: 'helperDouble' }] },
		{ id: 'tmdazzlinggleam', name: 'TM Dazzling Gleam', text: 'A random card of every card reward is upgraded.', run: { rewardUpgrade: true } },
	].map((k) => ({ ...k, tier: 'shop', since: 24 })),
	...[
		// ---- from events
		{ id: 'tmprotect', name: 'TM Protect', text: 'Start each combat with 4 Block.', triggers: [turn1([{ op: 'block', n: 4 }])] },
		{ id: 'leek', name: 'Leek', text: 'When you get this, each of your Pokémon gains 10 max HP. Draw 2 fewer cards on the first turn of each combat.', gain: { maxHp: 10 }, passive: [{ mod: 'drawMod', n: -2, firstTurns: 1 }] },
		{ id: 'tmsubstitute', name: 'TM Substitute', text: 'Whenever a Pokémon of yours takes a card from a reward, it learns a second copy.', run: { cardCopy: true } },
		{ id: 'mysteryberryjuice', name: 'Mystery Berry Juice', text: 'At the start of each combat, heal 1 HP.', triggers: [turn1([{ op: 'heal', n: 1 }])] },
		{ id: 'energizedberryjuice', name: 'Energized Berry Juice', text: 'In your next combat, the first hand you draw is upgraded for the combat.', gain: { tea: { up: 1 } }, run: {} },
		{ id: 'hm02fly', name: 'HM02 Fly', text: 'When you get this, a Pokémon of yours learns Swooping Dive (deal 14 damage, for 0).', gain: { card: 'sx-swoopingdive' }, run: {} },
		{ id: 'tmaerialace', name: 'TM Aerial Ace', text: 'Whenever you play an Attack, gain 1 Block.', triggers: [{ on: 'attackPlayed', fx: [{ op: 'block', n: 1 }] }] },
		{ id: 'tmbulkup', name: 'TM Bulk Up', text: 'In each of your next 5 combats, start with 2 Strength.', gain: { tea: { str: 5 } }, run: {} },
		{ id: 'ghostlyberryjuice', name: 'Ghostly Berry Juice', text: 'Whenever you Exhaust a card, deal 1 damage to a random enemy.', triggers: [{ on: 'exhaust', fx: [{ op: 'hurt', n: 1, to: 'random' }] }] },
		{ id: 'tmsludgebomb', name: 'TM Sludge Bomb', text: 'When you get this, each of your Pokémon loses 15 HP (never its last), and 2 random cards are upgraded.', gain: { loseHp: 15, upgradeAny: 2 }, run: {} },
		{ id: 'teraorb', name: 'Tera Orb', text: 'A card that gives Block is upgraded when a Pokémon of yours learns it.', run: { upgradeBlock: true } },
		{ id: 'tmenergyball', name: 'TM Energy Ball', text: 'Every 5th turn, gain 1 energy.', triggers: [{ on: 'turnStart', if: { turnEvery: 5 }, fx: [{ op: 'energy', n: 1 }] }] },
		{ id: 'occultberryjuice', name: 'Occult Berry Juice', text: 'At the start of your turn, the last Attack you played happens again.', triggers: [{ on: 'turnStart', fx: [{ op: 'replayLastAttack' }] }] },
		{ id: 'starryberryjuice', name: 'Starry Berry Juice', text: 'When you get this, each of your Pokémon heals 10% of its max HP.', gain: { healPct: 0.1 }, run: {} },
		{ id: 'tmwillowisp', name: 'TM Will-O-Wisp', text: 'Whenever you play a Power, deal 8 damage to ALL enemies.', triggers: [{ on: 'cardPlayed', if: { cardKind: 'power' }, fx: [{ op: 'hurt', n: 8, to: 'allEnemies' }] }] },
		{ id: 'mangocharm', name: 'Mango Charm', text: 'When you get this, each of your Pokémon gains 3 max HP.', gain: { maxHp: 3 }, run: {} },
		{ id: 'tmstealthrock', name: 'TM Stealth Rock', text: 'At the start of your turn, deal damage equal to the number of the turn to ALL enemies.', triggers: [{ on: 'turnStart', fx: [{ op: 'hurtTurn' }] }] },
		{ id: 'hm06rocksmash', name: 'HM06 Rock Smash', text: 'If you end your turn with no Block, gain 3 Block.', triggers: [{ on: 'turnEnd', if: { noBlock: true }, fx: [{ op: 'block', n: 3 }] }] },
		{ id: 'tmwaterpulse', name: 'TM Water Pulse', text: 'Every 4th turn, draw 2 more cards.', triggers: [{ on: 'turnStart', if: { turnEvery: 4 }, fx: [{ op: 'drawNext', n: 2 }] }] },
		{ id: 'tmtoxic', name: 'TM Toxic', text: 'At the start of each combat, lose 4 HP.', triggers: [turn1([{ op: 'loseHp', n: 4 }])] },
		{ id: 'tmthunderwave', name: 'TM Thunder Wave', text: 'Start each combat Confused: what your cards cost is random.', triggers: [turn1([{ op: 'gain', cond: 'confusion', n: 99 }])] },
		{ id: 'tmbrickbreak', name: 'TM Brick Break', text: 'Your plain 1-cost Attacks deal 1 more damage.', passive: [{ mod: 'basicPlus', n: 1 }] },
		{ id: 'tmswordsdance', name: 'TM Swords Dance', text: 'Start each combat with 3 Strength.', triggers: [turn1([{ op: 'gain', cond: 'strength', n: 3 }])] },
		{ id: 'tmrockslide', name: 'TM Rock Slide', text: 'It does nothing, until you have beaten 5 elites with it: then it becomes the TM Swords Dance (start each combat with 3 Strength).', evolve: { elites: 5, into: 'tmswordsdance' }, run: {} },
		{ id: 'hm08dive', name: 'HM08 Dive', text: 'In your next combat, 2 Daze are shuffled into your draw pile.', gain: { tea: { daze: 1 } }, run: {} },
		{ id: 'fan', name: 'Fan', text: 'A poor copy of something better. It does nothing.', run: {} },
		{ id: 'hm07waterfall', name: 'HM07 Waterfall', text: 'After a visit to a Pokémon Center, start the next combat with 1 more energy.', run: { afterRestEnergy: 1 } },
		{ id: 'fridge', name: 'Fridge', text: 'A thank-you from a shop. It does nothing.', run: {} },
		{ id: 'itemizedberryjuice', name: 'Itemized Berry Juice', text: 'After 5 combats you win with it, it gives you 3 random key items.', evolve: { wins: 5, keys: 3 }, run: {} },
	].map((k) => ({ ...k, tier: 'event', since: 24 })),
].map((k) => ({ ...k, kind: 'key', from: 'spire2', price: k.tier === 'rare' ? 300 : k.tier === 'uncommon' || k.tier === 'shop' ? 240 : 180 }));
