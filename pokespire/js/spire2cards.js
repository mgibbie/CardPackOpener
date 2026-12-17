// pokespire/js/spire2cards.js — THE SECOND SPIRE SET (Plans/POKESPIRE_SPIRE2_PLAN.md; owner, 2026-12-16: "now lets go to
// slay the spire 2 for new cards and relics. make an equivalent for our game for every one that is missing").
// tools/pokespire/spire2_map.json is the checklist: a row for each card of that game and the Pokespire card that answers
// it. A row the first set (spirecards.js) or one of the game's own moves already answers has nothing here. What is here:
//   TRAINER cards (`trainer: true`): any Pokemon may add one.
//   ATTACKS: a Pokemon may be offered one of ITS OWN TYPE.
//   cards other cards make (`r: 'S'`): never offered by themselves.
// NAMES (owner, 2026-12-16): a Poketactica item's name, or a name made as a VARIATION ON A NAME ALREADY USED in the
// project (it shares a word with one). Never a Pocket Enhanced attack's name: "those will eventually become real moves".
// (`set` is 'spire', as the first set's: everything that tells a Spire card from one of the game's own moves reads it. `from` says which set.)
// Only what a card DOES is matched. No name, text or picture of that game is used.
// A run is offered these only from the rules its batch says (`since`).

const T = (id, name, cost, r, text, o = {}) => ({ id: 'tr-' + id, name, type: 'Normal', kind: 'skill', cost, target: 'self', fx: [], cat: 'Status', tags: [], text, set: 'spire', trainer: true, r, from: 'spire2', ...o });
const P = (id, name, cost, r, text, o = {}) => T(id, name, cost, r, text, { kind: 'power', ...o });
const A = (id, name, type, cost, r, text, o = {}) => ({ id: 'sx-' + id, name, type, kind: 'attack', cost, target: 'enemy', fx: [], cat: 'Physical', tags: [], text, set: 'spire', r, from: 'spire2', ...o });

export const SPIRE2_CARDS = [
	// ============================================================ batch 1: the first character's 50 (offered from rules 17)
	...[
		// ------------------------------------------------------------ Trainer cards
		T('assaultpadding', 'Assault Padding', 2, 'C', 'Lose 2 HP. Gain 16 Block.', { fx: [{ op: 'payHp', n: 2 }, { op: 'block', n: 16 }] }),
		T('blackvisor', 'Black Visor', 1, 'C', 'Gain 6 Block. Apply 1 Vulnerable.', { target: 'enemy', fx: [{ op: 'block', n: 6 }, { op: 'apply', cond: 'vulnerable', n: 1, to: 'target' }] }),
		T('sharpnib', 'Sharp Nib', 1, 'C', 'Apply 3 Vulnerable. Exhaust.', { target: 'enemy', exhaust: true, fx: [{ op: 'apply', cond: 'vulnerable', n: 3, to: 'target' }] }),
		T('musclewrap', 'Muscle Wrap', 2, 'U', 'Another of your Pokémon gains 5 Strength (this one, if it stands alone).', { fx: [{ op: 'gain', cond: 'strength', n: 5, to: 'ally' }] }),
		T('protectorshell', 'Protector Shell', 1, 'U', 'Gain 4 Block. Until your next turn, take half damage from Vulnerable enemies.', { fx: [{ op: 'block', n: 4 }, { op: 'gain', cond: 'colossus', n: 1 }] }),
		P('blacksash', 'Black Sash', 1, 'U', 'Vulnerable enemies take 25% more damage from you.', { passive: [{ mod: 'vulnPlus', n: 0.25 }], upgrade: { passive: [{ mod: 'vulnPlus', n: 0.5 }], text: 'Vulnerable enemies take 50% more damage from you.', mark: '50%' } }),
		T('shellchime', 'Shell Chime', 0, 'U', 'Lose 1 HP. Another of your Pokémon gains Block equal to your Block (alone, nothing more happens). Exhaust.', { exhaust: true, fx: [{ op: 'payHp', n: 1 }, { op: 'blockFromOwn', to: 'ally' }] }),
		T('spellsticker', 'Spell Sticker', 1, 'U', 'Draw 2 cards. If this card is Exhausted, gain 2 energy.', { fx: [{ op: 'draw', n: 2 }], hooks: { exhausted: [{ op: 'energy', n: 2 }] } }),
		T('scopesight', 'Scope Sight', 1, 'U', 'Gain 8 Block. If you Exhausted a card this turn, gain 8 more.', { fx: [{ op: 'block', n: 8 }, { op: 'block', n: 8, if: { exhaustedThisTurn: true } }] }),
		T('rockycap', 'Rocky Cap', 3, 'U', 'Gain 15 Block, +5 for each Strength you have.', { fx: [{ op: 'blockPerCond', n: 15, cond: 'strength', per: 5 }], upgrade: { fx: [{ op: 'blockPerCond', n: 16, cond: 'strength', per: 8 }], text: 'Gain 16 Block, +8 for each Strength you have.', mark: '+8' } }),
		T('leppabead', 'Leppa Bead', 1, 'U', 'Gain 3 energy. Exhaust.', { exhaust: true, fx: [{ op: 'energy', n: 3 }] }),
		P('firepaint', 'Fire Paint', 1, 'U', 'At the start of your turn, lose 1 HP. Whenever a card or a Power costs you HP, deal 6 damage to ALL enemies.', { triggers: [{ on: 'turnStart', fx: [{ op: 'payHp', n: 1 }] }, { on: 'hpCost', fx: [{ op: 'hurt', n: 6, to: 'allEnemies', type: 'Fire' }] }] }),
		P('linkingstring', 'Linking String', 1, 'U', 'Each turn, add a copy of the third Attack you play to your hand.', { triggers: [{ on: 'attackPlayed', if: { attackNth: 3 }, fx: [{ op: 'addCard', from: 'trigger', to: 'hand' }] }] }),
		P('dragoncharm', 'Dragon Charm', 2, 'U', 'At the end of your turn, play 1 random Attack from your hand against a random enemy.', { triggers: [{ on: 'turnEnd', fx: [{ op: 'choose', from: 'hand', n: 1, random: true, then: 'play', filter: { kind: 'attack' } }] }] }),
		P('hardpebble', 'Hard Pebble', 1, 'U', 'Gain 4 Plating.', { fx: [{ op: 'gain', cond: 'plated', n: 4 }] }),
		P('twistedwire', 'Twisted Wire', 1, 'U', 'Whenever you apply Vulnerable, draw 1 card.', { triggers: [{ on: 'debuff', if: { cond: 'vulnerable' }, fx: [{ op: 'draw', n: 1 }] }] }),
		P('expertstrap', 'Expert Strap', 1, 'R', 'At the start of your turn, put a random Attack from your discard pile into your hand and upgrade it.', { triggers: [{ on: 'turnStart', fx: [{ op: 'fetchUp', kind: 'attack' }] }] }),
		T('charcoalstick', 'Charcoal Stick', 0, 'R', 'Lose 1 HP. Exhaust 1 card in your hand. Gain 1 Strength.', { fx: [{ op: 'payHp', n: 1 }, { op: 'choose', from: 'hand', n: 1, then: 'exhaust' }, { op: 'gain', cond: 'strength', n: 1 }] }),
		T('pullcord', 'Pull Cord', 'X', 'R', 'Play the top X cards of your deck.', { fx: [{ op: 'x', fx: [{ op: 'choose', from: 'draw', look: 1, all: true, then: 'play' }] }], upgrade: { fx: [{ op: 'x', plus: 1, fx: [{ op: 'choose', from: 'draw', look: 1, all: true, then: 'play' }] }], text: 'Play the top X+1 cards of your deck.', mark: 'X+1' } }),
		P('silkribbon', 'Silk Ribbon', 1, 'R', 'At the start of your turn, lose 1 HP and gain 7 Block.', { triggers: [{ on: 'turnStart', fx: [{ op: 'payHp', n: 1 }, { op: 'block', n: 7 }] }] }),
		T('choicebandana', 'Choice Bandana', 1, 'R', 'Apply 1 Vulnerable. Gain 1 Strength for each Vulnerable on the target. Exhaust.', { target: 'enemy', exhaust: true, fx: [{ op: 'apply', cond: 'vulnerable', n: 1, to: 'target' }, { op: 'gainPerTargetCond', cond: 'strength', of: 'vulnerable', per: 1 }] }),
		P('magmakit', 'Magma Kit', 2, 'R', 'Whenever you draw a plain 1-cost Attack, it is played against a random enemy.', { triggers: [{ on: 'draw', if: { drawnBasic: true }, fx: [{ op: 'playDrawn' }] }] }),
		T('sitrusbead', 'Sitrus Bead', 2, 'R', 'Heal 10 HP. Exhaust.', { exhaust: true, tags: ['heal'], fx: [{ op: 'heal', n: 10 }] }),
		T('kingsbase', "King's Base", 0, 'R', 'Turn every Attack in your hand into a Rock Tumble.', { fx: [{ op: 'transformHand', kind: 'attack', into: 'sx-rocktumble' }], upgrade: { fx: [{ op: 'transformHand', kind: 'attack', into: 'sx-rocktumble+' }], text: 'Turn every Attack in your hand into an upgraded Rock Tumble.', mark: 'upgraded' } }),
		P('sunpaint', 'Sun Paint', 2, 'R', 'At the start of each turn, gain 1 more energy.', { passive: [{ mod: 'energyMod', n: 1 }] }),
		T('dubiouskit', 'Dubious Kit', 1, 'R', 'Exhaust your hand. Add 1 random card to your hand for each card Exhausted.', { fx: [{ op: 'choose', from: 'hand', all: true, then: 'exhaust', per: [{ op: 'addCard', pool: {}, to: 'hand' }] }] }),
		P('metalingot', 'Metal Ingot', 1, 'R', 'You take 50% more damage from enemies. Your other Pokémon take 50% less.', { passive: [{ mod: 'takenMult', x: 1.5 }, { mod: 'allyTakenMult', x: 0.5 }] }),
		P('eviolitechip', 'Eviolite Chip', 2, 'R', 'The first time a card gives you Block each turn, it gives double.', { passive: [{ mod: 'firstBlockDouble' }] }),

		// ------------------------------------------------------------ attacks, learned by type
		A('bloodswipe', 'Blood Swipe', 'Dark', 1, 'C', 'Lose 1 HP. Deal 9 damage to ALL enemies.', { target: 'allEnemies', fx: [{ op: 'payHp', n: 1 }, { op: 'dmg', n: 9 }] }),
		A('scorchingfang', 'Scorching Fang', 'Fire', 2, 'C', 'Deal 18 damage. Exhaust 1 random card in your hand.', { fx: [{ op: 'dmg', n: 18 }, { op: 'choose', from: 'hand', n: 1, random: true, then: 'exhaust' }] }),
		A('moltenpunch', 'Molten Punch', 'Fire', 1, 'C', 'Deal 10 damage. Double the target\'s Vulnerable. Exhaust.', { exhaust: true, fx: [{ op: 'dmg', n: 10 }, { op: 'condMult', cond: 'vulnerable', x: 2, to: 'target' }] }),
		A('powerupkick', 'Power-Up Kick', 'Fighting', 1, 'C', 'Deal 7 damage. Gain 3 Strength. At the end of your turn, lose 3 Strength.', { fx: [{ op: 'dmg', n: 7 }, { op: 'gain', cond: 'strength', n: 3 }, { op: 'gain', cond: 'flex', n: 3 }] }),
		A('emberclaw', 'Ember Claw', 'Fire', 1, 'U', 'Deal 6 damage, +3 for each card in your Exhaust pile.', { fx: [{ op: 'dmgPerPile', n: 6, pile: 'exhaust', per: 3 }], upgrade: { fx: [{ op: 'dmgPerPile', n: 6, pile: 'exhaust', per: 4 }], text: 'Deal 6 damage, +4 for each card in your Exhaust pile.', mark: '+4' } }),
		A('suckerjab', 'Sucker Jab', 'Dark', 0, 'U', 'Deal 4 damage, +2 for each Vulnerable on the target.', { fx: [{ op: 'dmg', n: 4 }, { op: 'dmgPerCond', cond: 'vulnerable', on: 'target', n: 2 }] }),
		A('crossslash', 'Cross Slash', 'Steel', 1, 'U', 'Deal 8 damage. If the target is Vulnerable, deal 8 damage again.', { fx: [{ op: 'dmg', n: 8 }, { op: 'dmg', n: 8, if: { targetHas: 'vulnerable' } }] }),
		A('tauntingpunch', 'Taunting Punch', 'Fighting', 2, 'U', 'Deal 5 damage twice. Gain 3 Strength. The target gains 1 Strength.', { fx: [{ op: 'dmg', n: 5, hits: 2 }, { op: 'gain', cond: 'strength', n: 3 }, { op: 'apply', cond: 'strength', n: 1, to: 'target' }] }),
		A('echoinghowl', 'Echoing Howl', 'Ghost', 3, 'U', 'Deal 18 damage to ALL enemies. At the end of your turn, if this is in your Exhaust pile, it happens again.', { target: 'allEnemies', cat: 'Special', haunts: true, fx: [{ op: 'dmg', n: 18 }] }),
		A('rallyingtackle', 'Rallying Tackle', 'Normal', 0, 'U', 'Deal 9 damage. Add a copy of this card to the discard pile of each of your Pokémon.', { fx: [{ op: 'dmg', n: 9 }, { op: 'addCard', id: 'sx-rallyingtackle', to: 'discard', who: 'team' }] }),
		A('pilferingclaw', 'Pilfering Claw', 'Dark', 1, 'U', 'Deal 6 damage. Draw cards until you draw one that is not an Attack.', { fx: [{ op: 'dmg', n: 6 }, { op: 'drawUntil', kind: 'attack' }] }),
		A('vengefulfang', 'Vengeful Fang', 'Ghost', 0, 'U', 'Deal 5 damage. If you lost HP this turn, deal 5 damage again.', { fx: [{ op: 'dmg', n: 5 }, { op: 'dmg', n: 5, if: { lostHpThisTurn: true } }] }),
		A('heavystomp', 'Heavy Stomp', 'Ground', 3, 'U', 'Costs 1 less for each Attack you played this turn. Deal 12 damage to ALL enemies.', { target: 'allEnemies', costLessPer: 'attacksTurn', fx: [{ op: 'dmg', n: 12 }] }),
		A('relentlessslam', 'Relentless Slam', 'Normal', 2, 'U', 'Deal 14 damage. Your next Attack costs 0.', { fx: [{ op: 'dmg', n: 14 }, { op: 'gain', cond: 'freeAttack', n: 1 }] }),
		A('blazingwave', 'Blazing Wave', 'Fire', 1, 'R', 'Deal 2 damage to ALL enemies 4 times.', { target: 'allEnemies', cat: 'Special', fx: [{ op: 'dmg', n: 2, hits: 4 }], upgrade: { fx: [{ op: 'dmg', n: 2, hits: 5 }], text: 'Deal 2 damage to ALL enemies 5 times.', mark: '5 times' } }),
		A('crushingbite', 'Crushing Bite', 'Dark', 3, 'R', 'Deal 20 damage. The target loses 10 Strength until the end of its turn.', { fx: [{ op: 'dmg', n: 20 }, { op: 'sap', n: 10, to: 'target' }] }),
		A('midnightslash', 'Midnight Slash', 'Dark', 12, 'R', 'Costs 1 less for each card Exhausted this combat by any of your Pokémon. Deal 60 damage.', { costLessPer: 'exhaustedTeam', fx: [{ op: 'dmg', n: 60 }] }),
		A('lastreckoning', 'Last Reckoning', 'Ghost', 0, 'R', 'Can only be played with 3 or more cards in your Exhaust pile. Deal 18 damage to ALL enemies.', { target: 'allEnemies', cat: 'Special', playIf: { exhaustAtLeast: 3 }, fx: [{ op: 'dmg', n: 18 }] }),
		A('rendingclaw', 'Rending Claw', 'Dragon', 2, 'R', 'Deal 5 damage, once and once more for each time you lost HP this combat.', { fx: [{ op: 'dmgHitsPerCtr', n: 5, ctr: 'hpLosses' }] }),
		A('thrashingtail', 'Thrashing Tail', 'Dragon', 1, 'R', 'Deal 4 damage twice. Exhaust a random Attack in your hand and add its damage to this card for the combat.', { fx: [{ op: 'dmgAbsorb', n: 4, hits: 2 }] }),
		A('shatteringpunch', 'Shattering Punch', 'Fighting', 1, 'R', 'Deal 20 damage. Apply 5 Vulnerable.', { fx: [{ op: 'dmg', n: 20 }, { op: 'apply', cond: 'vulnerable', n: 5, to: 'target' }] }),
		// (a card another card makes: never offered by itself)
		A('rocktumble', 'Rock Tumble', 'Rock', 1, 'S', 'Deal 20 damage.', { fx: [{ op: 'dmg', n: 20 }] }),
	].map((c) => ({ ...c, since: 17 })),
	// ============================================================ batch 2: the second character's 43 (offered from rules 18)
	// SLY: a Sly card that an effect discards from your hand is played at once, for nothing.
	...[
		// (cards other cards make: never offered by themselves)
		A('inksting', 'Ink Sting', 'Dark', 0, 'S', 'Deal 4 damage. Apply 1 Weak. Exhaust.', { exhaust: true, fx: [{ op: 'dmg', n: 4 }, { op: 'apply', cond: 'weak', n: 1, to: 'target' }] }),

		// ------------------------------------------------------------ Trainer cards
		T('focusthread', 'Focus Thread', 0, 'C', 'Gain 2 Dexterity. At the end of your turn, lose 2 Dexterity.', { fx: [{ op: 'gain', cond: 'dexterity', n: 2 }, { op: 'gain', cond: 'dexTemp', n: 2 }], upgrade: { fx: [{ op: 'gain', cond: 'dexterity', n: 4 }, { op: 'gain', cond: 'dexTemp', n: 4 }], text: 'Gain 4 Dexterity. At the end of your turn, lose 4 Dexterity.', mark: '4' } }),
		T('poisonpin', 'Poison Pin', 2, 'C', 'Retain. Apply 7 Poison.', { target: 'enemy', retain: true, fx: [{ op: 'apply', cond: 'poison', n: 7, to: 'target' }] }),
		T('whippedputty', 'Whipped Putty', 2, 'C', 'Sly. Gain 6 Block.', { sly: true, fx: [{ op: 'block', n: 6 }] }),
		T('stitchingkit', 'Stitching Kit', 2, 'U', 'Add 2 Stings to the hand of each of your Pokémon.', { fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 2, who: 'team' }], upgrade: { fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 3, who: 'team' }], text: 'Add 3 Stings to the hand of each of your Pokémon.', mark: '3' } }),
		T('duskpaint', 'Dusk Paint', 1, 'U', 'If the target is Poisoned, apply 9 Poison.', { target: 'enemy', fx: [{ op: 'apply', cond: 'poison', n: 9, to: 'target', if: { targetHas: 'poison' } }] }),
		T('blackglue', 'Black Glue', 0, 'U', 'This turn, the Attacks of another of your Pokémon that get through apply 3 Poison (this one\'s, if it stands alone).', { fx: [{ op: 'gain', cond: 'concoct', n: 3, to: 'ally' }] }),
		T('wideloupe', 'Wide Loupe', 0, 'U', 'Remove the target\'s Block and its ward. Apply 2 Vulnerable. Exhaust.', { target: 'enemy', exhaust: true, fx: [{ op: 'loseBlock', n: 999 }, { op: 'removeCond', cond: 'ward', to: 'target' }, { op: 'apply', cond: 'vulnerable', n: 2, to: 'target' }] }),
		T('silverglitter', 'Silver Glitter', 0, 'U', 'Retain. Another of your Pokémon gains 6 Dexterity until the end of your turn (this one, if it stands alone).', { retain: true, fx: [{ op: 'gain', cond: 'dexterity', n: 6, to: 'ally' }, { op: 'gain', cond: 'dexTemp', n: 6, to: 'ally' }], upgrade: { fx: [{ op: 'gain', cond: 'dexterity', n: 9, to: 'ally' }, { op: 'gain', cond: 'dexTemp', n: 9, to: 'ally' }], text: 'Retain. Another of your Pokémon gains 9 Dexterity until the end of your turn (this one, if it stands alone).', mark: '9' } }),
		T('toymagnet', 'Toy Magnet', 1, 'U', 'Gain 7 Block. A Skill in your hand is Sly this turn.', { fx: [{ op: 'block', n: 7 }, { op: 'choose', from: 'hand', n: 1, then: 'sly', filter: { kind: 'skill' }, title: 'Make 1 Skill Sly' }] }),
		T('moonpaint', 'Moon Paint', 2, 'U', 'Apply 4 Poison and 1 Weak to ALL enemies.', { target: 'allEnemies', fx: [{ op: 'apply', cond: 'poison', n: 4, to: 'target' }, { op: 'apply', cond: 'weak', n: 1, to: 'target' }] }),
		T('razorclawpart', 'Razor Claw Part', 0, 'U', 'Discard 2 cards. Add 2 Stings to your hand.', { fx: [{ op: 'choose', from: 'hand', n: 2, then: 'discard' }, { op: 'addCard', id: 'sx-sting', to: 'hand', n: 2 }], upgrade: { fx: [{ op: 'choose', from: 'hand', n: 2, then: 'discard' }, { op: 'addCard', id: 'sx-sting+', to: 'hand', n: 2 }], text: 'Discard 2 cards. Add 2 upgraded Stings to your hand.', mark: 'upgraded' } }),
		T('brightglitter', 'Bright Glitter', 1, 'U', 'Gain Block equal to the Poison on ALL enemies. Exhaust.', { exhaust: true, fx: [{ op: 'blockPerFoeCond', cond: 'poison' }] }),
		T('luckycapsule', 'Lucky Capsule', 0, 'U', 'Next turn, gain 1 energy.', { fx: [{ op: 'gain', cond: 'nextEnergy', n: 1 }], upgrade: { fx: [{ op: 'gain', cond: 'nextEnergy', n: 2 }], text: 'Next turn, gain 2 energy.', mark: '2' } }),
		T('razorfangpart', 'Razor Fang Part', 2, 'U', 'Add 3 Stings to your hand. This card costs 1 less for the rest of the combat.', { fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 3 }, { op: 'cheapenSelf', n: 1 }], upgrade: { fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 4 }, { op: 'cheapenSelf', n: 1 }], text: 'Add 4 Stings to your hand. This card costs 1 less for the rest of the combat.', mark: '4' } }),
		T('deepseatoothpart', 'Deep Sea Tooth Part', 1, 'R', 'Add 2 Ink Stings to your hand.', { fx: [{ op: 'addCard', id: 'sx-inksting', to: 'hand', n: 2 }], upgrade: { fx: [{ op: 'addCard', id: 'sx-inksting', to: 'hand', n: 3 }], text: 'Add 3 Ink Stings to your hand.', mark: '3' } }),
		T('waterpaint', 'Water Paint', 1, 'R', 'This turn, whenever you draw a card, apply 2 Poison to ALL enemies.', { fx: [{ op: 'gain', cond: 'corrode', n: 2 }] }),
		T('choicegoggles', 'Choice Goggles', 2, 'R', 'This turn, the target takes double damage from the Attacks of your other Pokémon.', { target: 'enemy', fx: [{ op: 'flank' }], upgrade: { fx: [{ op: 'flank' }, { op: 'draw', n: 1 }], text: 'This turn, the target takes double damage from the Attacks of your other Pokémon. Draw 1 card.', mark: 'Draw 1 card.' } }),
		T('reaperfelt', 'Reaper Felt', 2, 'R', 'Play every Sting in your Exhaust pile on the target.', { target: 'enemy', fx: [{ op: 'playFromExhaust', id: 'sx-sting' }], upgrade: { fx: [{ op: 'playFromExhaust', id: 'sx-sting', up: true }], text: 'Play every Sting in your Exhaust pile on the target, upgraded.', mark: 'upgraded' } }),
		T('maliciousplating', 'Malicious Plating', 3, 'R', 'Apply 9 Poison to ALL enemies. Their Poison is counted at once.', { target: 'allEnemies', fx: [{ op: 'apply', cond: 'poison', n: 9, to: 'target' }, { op: 'poisonNow', to: 'target' }] }),
		T('shinypaint', 'Shiny Paint', 1, 'R', 'Discard your hand. Next turn, your Attacks deal double damage.', { fx: [{ op: 'choose', from: 'hand', all: true, then: 'discard' }, { op: 'gain', cond: 'doubleNext', n: 1 }], upgrade: { fx: [{ op: 'choose', from: 'hand', all: true, then: 'discard' }, { op: 'gain', cond: 'doubleNext', n: 1 }, { op: 'block', n: 4 }], text: 'Discard your hand. Next turn, your Attacks deal double damage. Gain 4 Block.', mark: 'Gain 4 Block.' } }),
		T('mysticdroplet', 'Mystic Droplet', 1, 'R', 'This turn, all Block you gain is doubled.', { fx: [{ op: 'gain', cond: 'meld', n: 1 }], upgrade: { fx: [{ op: 'gain', cond: 'meld', n: 1 }, { op: 'draw', n: 1 }], text: 'This turn, all Block you gain is doubled. Draw 1 card.', mark: 'Draw 1 card.' } }),
		P('miraclebud', 'Miracle Bud', 1, 'U', 'Poison on enemies is counted 1 more time each turn.', { passive: [{ mod: 'poisonExtra', n: 1 }], upgrade: { passive: [{ mod: 'poisonExtra', n: 2 }], text: 'Poison on enemies is counted 2 more times each turn.', mark: '2 more times' } }),
		P('focusknot', 'Focus Knot', 1, 'U', 'Stings stay in your hand at the end of your turn. The first Sting you play each turn deals 9 more damage.', { passive: [{ mod: 'retainCard', id: 'sx-sting' }, { mod: 'firstPlus', id: 'sx-sting', n: 9 }] }),
		P('thunderpaint', 'Thunder Paint', 2, 'U', 'Whenever you draw a card during your turn, deal 2 damage to ALL enemies.', { triggers: [{ on: 'draw', if: { duringTurn: true }, fx: [{ op: 'hurt', n: 2, to: 'allEnemies', type: 'Electric' }] }] }),
		P('basesand', 'Base Sand', 3, 'R', 'Sly. Gain 1 Dexterity. An enemy that attacks you takes 4 damage.', { sly: true, fx: [{ op: 'gain', cond: 'dexterity', n: 1 }], passive: [{ mod: 'thorns', n: 4 }] }),
		P('prismdecal', 'Prism Decal', 2, 'R', 'Your Stings hit ALL enemies. Add 4 Stings to your hand.', { fx: [{ op: 'addCard', id: 'sx-sting', to: 'hand', n: 4 }], passive: [{ mod: 'hitsAll', id: 'sx-sting' }] }),
		P('wisemonocle', 'Wise Monocle', 2, 'R', 'A Skill you play becomes Sly for the rest of the combat.', { passive: [{ mod: 'skillsSly' }] }),
		P('dragondecal', 'Dragon Decal', 3, 'R', 'Whenever you play a card, deal 4 damage to a random enemy.', { triggers: [{ on: 'cardPlayed', fx: [{ op: 'hurt', n: 4, to: 'random', type: 'Dragon' }] }] }),
		P('sachetcharm', 'Sachet Charm', 2, 'R', 'Sly. Whenever another of your Pokémon plays an Attack, gain 1 Block.', { sly: true, passive: [{ mod: 'allyAttackBlock', n: 1 }] }),
		P('weaknesswarranty', 'Weakness Warranty', 2, 'R', 'Weak enemies take 50% more damage from your Attacks.', { passive: [{ mod: 'weakPrey' }] }),

		// ------------------------------------------------------------ attacks, learned by type
		A('flipkick', 'Flip Kick', 'Flying', 1, 'C', 'Sly. Deal 7 damage to ALL enemies.', { target: 'allEnemies', sly: true, fx: [{ op: 'dmg', n: 7 }] }),
		A('openingsting', 'Opening Sting', 'Bug', 1, 'C', 'Deal 3 damage. Add 2 Stings to your hand.', { fx: [{ op: 'dmg', n: 3 }, { op: 'addCard', id: 'sx-sting', to: 'hand', n: 2 }] }),
		A('bulletrebound', 'Bullet Rebound', 'Steel', 2, 'C', 'Sly. Deal 3 damage to a random enemy 4 times.', { target: 'randomEnemy', sly: true, fx: [{ op: 'dmgRandom', n: 3, times: 4 }], upgrade: { fx: [{ op: 'dmgRandom', n: 3, times: 5 }], text: 'Sly. Deal 3 damage to a random enemy 5 times.', mark: '5 times' } }),
		A('chainslash', 'Chain Slash', 'Dark', 1, 'U', 'Deal 10 damage to ALL enemies. Do it again each time it knocks an enemy out.', { target: 'allEnemies', fx: [{ op: 'dmgAllRepeat', n: 10 }], upgrade: { fx: [{ op: 'dmgAllRepeat', n: 13 }], text: 'Deal 13 damage to ALL enemies. Do it again each time it knocks an enemy out.', mark: '13' } }),
		A('grimfang', 'Grim Fang', 'Dark', 1, 'U', 'Deal 9 damage, +4 for each card you discarded this turn.', { fx: [{ op: 'dmgPlusTurn', n: 9, t: 'discarded', per: 4 }], upgrade: { fx: [{ op: 'dmgPlusTurn', n: 9, t: 'discarded', per: 5 }], text: 'Deal 9 damage, +5 for each card you discarded this turn.', mark: '+5' } }),
		A('pinpointneedle', 'Pinpoint Needle', 'Bug', 3, 'U', 'Costs 1 less for each Skill you played this turn. Deal 15 damage.', { costLessPer: 'skillsTurn', fx: [{ op: 'dmg', n: 15 }] }),
		A('ambushfang', 'Ambush Fang', 'Dark', 2, 'U', 'Deal 14 damage. Your next Skill this turn costs 0.', { fx: [{ op: 'dmg', n: 14 }, { op: 'gain', cond: 'freeSkill', n: 1 }] }),
		A('preciseslash', 'Precise Slash', 'Steel', 0, 'U', 'Deal 13 damage, 2 less for each other card in your hand.', { fx: [{ op: 'dmgMinusHand', n: 13, per: 2 }], upgrade: { fx: [{ op: 'dmgMinusHand', n: 16, per: 2 }], text: 'Deal 16 damage, 2 less for each other card in your hand.', mark: '16' } }),
		A('stranglingbind', 'Strangling Bind', 'Grass', 1, 'U', 'Deal 8 damage. This turn, whenever you play a card, the target loses 2 HP.', { hooks: { setsChoke: true }, fx: [{ op: 'dmg', n: 8 }, { op: 'apply', cond: 'choke', n: 2, to: 'target' }] }),
		A('silentslash', 'Silent Slash', 'Dark', 0, 'R', 'Innate. Deal 10 damage. Apply 1 Vulnerable. Exhaust.', { innate: true, exhaust: true, fx: [{ op: 'dmg', n: 10 }, { op: 'apply', cond: 'vulnerable', n: 1, to: 'target' }] }),
		A('tallysting', 'Tally Sting', 'Bug', 3, 'R', 'Deal 1 damage, +1 for each card you have drawn this combat.', { fx: [{ op: 'dmgPlusCtr', n: 1, ctr: 'drawn' }], upgrade: { fx: [{ op: 'dmgPlusCtr', n: 6, ctr: 'drawn' }], text: 'Deal 6 damage, +1 for each card you have drawn this combat.', mark: '6' } }),
		A('huntersfang', "Hunter's Fang", 'Dark', 1, 'R', 'Deal 10 damage. If this knocks the target out, choose from 1 more card after this combat. Exhaust.', { exhaust: true, fx: [{ op: 'dmg', n: 10, onKill: [{ op: 'rewardChoices', n: 1 }] }] }),
		A('quellingblow', 'Quelling Blow', 'Fighting', 0, 'R', 'Innate. Deal 11 damage. Apply 3 Weak.', { innate: true, fx: [{ op: 'dmg', n: 11 }, { op: 'apply', cond: 'weak', n: 3, to: 'target' }] }),
	].map((c) => ({ ...c, since: 18 })),
];
/** The Trainer cards and the new attacks a run may be offered (not the cards other cards make). */
export const SPIRE2_OFFERED = SPIRE2_CARDS.filter((c) => c.r !== 'S');
