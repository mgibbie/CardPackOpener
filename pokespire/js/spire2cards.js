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
];
/** The Trainer cards and the new attacks a run may be offered (not the cards other cards make). */
export const SPIRE2_OFFERED = SPIRE2_CARDS.filter((c) => c.r !== 'S');
