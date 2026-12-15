// pokespire/js/spirecards.js — THE SPIRE SET (Plans/POKESPIRE_SPIRE_PLAN.md, S5; owner, 2026-12-15: "some equivalent of
// every slay the spire card ... you can use the items & the moves from pocket enhanced to add this content").
// tools/pokespire/spire_map.json is the checklist: a row for each card of that game and the Pokespire card that answers
// it. Where one of the game's own moves already did the job, that move IS the answer and nothing is here. What is here:
//   TRAINER cards (`trainer: true`): any Pokemon may add one. Named after Pocket Enhanced's Items, Supporters and Stadiums.
//   ATTACKS: named after Pocket Enhanced attacks; a Pokemon may be offered one of ITS OWN TYPE (owner, 2026-12-15: "By type").
//   STATUS cards: junk that other cards and enemies put into a deck for one fight.
// Only what a card DOES is matched. No name, text or picture of that game is used; the numbers are that game's, since a
// plain attack is worth the same here (6 damage for 1 energy).
// A run is offered these only from rules 5 on (run.js cardOffer). `r` is how often: C common, U uncommon, R rare.

const T = (id, name, cost, r, text, o = {}) => ({ id: 'tr-' + id, name, type: 'Normal', kind: 'skill', cost, target: 'self', fx: [], cat: 'Status', tags: [], text, set: 'spire', trainer: true, r, from: 'spire', ...o });
const P = (id, name, cost, r, text, o = {}) => T(id, name, cost, r, text, { kind: 'power', ...o });
const A = (id, name, type, cost, r, text, o = {}) => ({ id: 'sx-' + id, name, type, kind: 'attack', cost, target: 'enemy', fx: [], cat: 'Physical', tags: [], text, set: 'spire', r, from: 'spire', ...o });
const S = (id, name, text, o = {}) => ({ id: 'st-' + id, name, type: 'Normal', kind: 'status', cost: 0, target: 'self', fx: [], cat: 'Status', tags: [], text, set: 'spire', r: 'S', from: 'spire', ...o });
const notAttack = { notKind: 'attack' };

export const SPIRE_CARDS = [
	// ------------------------------------------------------------ status cards
	S('bruise', 'Bruise', 'Unplayable.', { unplayable: true }),
	S('daze', 'Daze', 'Unplayable. Ethereal.', { unplayable: true, ethereal: true }),
	S('singe', 'Singe', 'Unplayable. At the end of your turn, lose 2 HP.', { unplayable: true, hooks: { turnEnd: [{ op: 'loseHp', n: 2 }] } }),
	S('goo', 'Goo', 'Exhaust.', { cost: 1, exhaust: true }),
	S('drained', 'Drained', 'Unplayable. Ethereal. When you draw this, lose 1 energy.', { unplayable: true, ethereal: true, hooks: { drawn: [{ op: 'energy', n: -1 }] } }),

	// ------------------------------------------------------------ batch 1: Trainer cards
	T('rarecandy', 'Rare Candy', 1, 'C', 'Gain 5 Block. Upgrade a card in your hand for this combat.', { fx: [{ op: 'block', n: 5 }, { op: 'choose', from: 'hand', n: 1, then: 'upgrade', filter: { canUp: true }, title: 'Upgrade 1 card' }] }),
	T('barry', 'Barry', 0, 'C', 'Gain 2 Strength. At the end of your turn, lose 2 Strength.', { fx: [{ op: 'gain', cond: 'strength', n: 2 }, { op: 'gain', cond: 'flex', n: 2 }], upgrade: { fx: [{ op: 'gain', cond: 'strength', n: 4 }, { op: 'gain', cond: 'flex', n: 4 }], text: 'Gain 4 Strength. At the end of your turn, lose 4 Strength.', mark: '4' } }),
	T('prankspinner', 'Prank Spinner', 1, 'C', 'Play the top card of your deck and Exhaust it.', { fx: [{ op: 'choose', from: 'draw', look: 1, all: true, then: 'play', exhaust: true }] }),
	T('blue', 'Blue', 1, 'C', 'Gain 8 Block. Draw 1 card.', { fx: [{ op: 'block', n: 8 }, { op: 'draw', n: 1 }] }),
	T('brock', 'Brock', 1, 'C', 'Gain 7 Block. Exhaust a random card in your hand.', { fx: [{ op: 'block', n: 7 }, { op: 'choose', from: 'hand', n: 1, random: true, then: 'exhaust' }] }),
	T('orderpad', 'Order Pad', 0, 'C', 'Draw 1 card. Put a card from your hand on top of your deck. Exhaust.', { exhaust: true, fx: [{ op: 'draw', n: 1 }, { op: 'choose', from: 'hand', n: 1, then: 'drawTop' }] }),
	T('professorsresearch', "Professor's Research", 0, 'U', 'Draw 3 cards. You can\'t draw more cards this turn.', { fx: [{ op: 'draw', n: 3 }, { op: 'gain', cond: 'noDraw', n: 1 }] }),
	T('teamrocketgrunt', 'Team Rocket Grunt', 0, 'U', 'Lose 3 HP. Gain 2 energy.', { fx: [{ op: 'payHp', n: 3 }, { op: 'energy', n: 2 }] }),
	T('flamepatch', 'Flame Patch', 1, 'U', 'Exhaust 1 card in your hand. Draw 2 cards.', { fx: [{ op: 'choose', from: 'hand', n: 1, then: 'exhaust' }, { op: 'draw', n: 2 }] }),
	P('blaine', 'Blaine', 1, 'U', 'At the end of your turn, lose 1 HP and deal 5 damage to ALL enemies.', { triggers: [{ on: 'turnEnd', fx: [{ op: 'payHp', n: 1 }, { op: 'hurt', n: 5, to: 'allEnemies', type: 'Fire' }] }] }),
	P('morty', 'Morty', 2, 'U', 'Whenever a card is Exhausted, draw 1 card.', { triggers: [{ on: 'exhaust', fx: [{ op: 'draw', n: 1 }] }] }),
	T('nastynotice', 'Nasty Notice', 1, 'U', 'The target loses 2 Strength. Exhaust.', { target: 'enemy', exhaust: true, fx: [{ op: 'apply', cond: 'strength', n: -2, to: 'target' }] }),
	T('serena', 'Serena', 1, 'U', 'Add a copy of an Attack or Power in your hand to your hand.', { fx: [{ op: 'choose', from: 'hand', n: 1, then: 'copy', filter: { kind: ['attack', 'power'] }, title: 'Copy 1 card' }] }),
	T('beastwall', 'Beast Wall', 2, 'U', 'Double your Block.', { fx: [{ op: 'blockMult', x: 2 }] }),
	P('quickgrowextract', 'Quick-Grow Extract', 1, 'U', 'Whenever you draw a status card or a curse, draw 1 card.', { triggers: [{ on: 'draw', if: { cardKind: ['status', 'curse'] }, fx: [{ op: 'draw', n: 1 }] }] }),
	P('acerola', 'Acerola', 1, 'U', 'Whenever a card is Exhausted, gain 3 Block.', { triggers: [{ on: 'exhaust', fx: [{ op: 'block', n: 3 }] }] }),
	P('kiawe', 'Kiawe', 1, 'U', 'Whenever you draw a status card or a curse, deal 6 damage to ALL enemies.', { triggers: [{ on: 'draw', if: { cardKind: ['status', 'curse'] }, fx: [{ op: 'hurt', n: 6, to: 'allEnemies', type: 'Fire' }] }] }),
	T('jasmine', 'Jasmine', 2, 'U', 'Gain 12 Block. Until your next turn, an enemy that attacks you takes 4 damage.', { fx: [{ op: 'block', n: 12 }, { op: 'gain', cond: 'thorns', n: 4 }] }),
	T('fantina', 'Fantina', 1, 'U', 'Ethereal. Gain 10 Block.', { ethereal: true, fx: [{ op: 'block', n: 10 }] }),
	T('juggler', 'Juggler', 1, 'U', 'Add a random Attack to your hand. It costs 0 this turn. Exhaust.', { exhaust: true, fx: [{ op: 'addCard', pool: { kind: 'attack' }, to: 'hand', cc: 0 }] }),
	P('giovanni', 'Giovanni', 1, 'U', 'Gain 2 Strength.', { fx: [{ op: 'gain', cond: 'strength', n: 2 }] }),
	T('guzma', 'Guzma', 0, 'U', 'Apply 1 Weak to ALL enemies. Exhaust.', { target: 'allEnemies', exhaust: true, fx: [{ op: 'apply', cond: 'weak', n: 1, to: 'target' }] }),
	P('adaman', 'Adaman', 1, 'U', 'At the end of your turn, gain 3 Block.', { triggers: [{ on: 'turnEnd', fx: [{ op: 'block', n: 3 }] }] }),
	T('hiker', 'Hiker', 1, 'U', 'Add 2 Bruises to your hand. Gain 15 Block.', { fx: [{ op: 'addCard', id: 'st-bruise', to: 'hand', n: 2 }, { op: 'block', n: 15 }] }),
	T('hala', 'Hala', 0, 'U', 'This turn, whenever you play an Attack, gain 3 Block.', { fx: [{ op: 'gain', cond: 'rageBlock', n: 3 }] }),
	P('silver', 'Silver', 1, 'U', 'Whenever you lose HP from a card, gain 1 Strength.', { triggers: [{ on: 'hpCost', fx: [{ op: 'gain', cond: 'strength', n: 1 }] }] }),
	T('fieldblower', 'Field Blower', 1, 'U', 'Exhaust every card in your hand that is not an Attack. Gain 5 Block for each.', { fx: [{ op: 'choose', from: 'hand', all: true, then: 'exhaust', filter: notAttack, per: [{ op: 'block', n: 5 }] }] }),
	T('electricgenerator', 'Electric Generator', 1, 'U', 'Gain 2 energy. Exhaust.', { exhaust: true, fx: [{ op: 'energy', n: 2 }] }),
	T('looker', 'Looker', 1, 'U', 'Gain 5 Block. If this card is Exhausted, gain 2 energy.', { fx: [{ op: 'block', n: 5 }], hooks: { exhausted: [{ op: 'energy', n: 2 }] } }),
	T('cyrus', 'Cyrus', 2, 'U', 'Apply 3 Weak and 3 Vulnerable to ALL enemies. Exhaust.', { target: 'allEnemies', exhaust: true, fx: [{ op: 'apply', cond: 'weak', n: 3, to: 'target' }, { op: 'apply', cond: 'vulnerable', n: 3, to: 'target' }] }),
	T('handscope', 'Hand Scope', 1, 'U', 'If the target intends to attack, gain 3 Strength.', { target: 'enemy', fx: [{ op: 'gain', cond: 'strength', n: 3, if: { targetAttacks: true } }] }),
	P('arenaofantiquity', 'Arena of Antiquity', 3, 'R', 'Your Block is no longer removed at the start of your turn.', { passive: [{ mod: 'keepBlock' }] }),
	P('piers', 'Piers', 0, 'R', 'Gain 2 Vulnerable. At the start of each turn, gain 1 more energy.', { fx: [{ op: 'gain', cond: 'vulnerable', n: 2 }], passive: [{ mod: 'energyMod', n: 1 }] }),
	P('gladion', 'Gladion', 0, 'R', 'At the start of your turn, lose 1 HP and draw 1 card.', { triggers: [{ on: 'turnStart', fx: [{ op: 'payHp', n: 1 }, { op: 'draw', n: 1 }] }] }),
	P('lusamine', 'Lusamine', 3, 'R', 'Your Skills cost 0. Whenever you play a Skill, Exhaust it.', { passive: [{ mod: 'costSet', kind: 'skill', n: 0 }, { mod: 'exhaustKind', kind: 'skill' }] }),
	P('red', 'Red', 3, 'R', 'At the start of your turn, gain 2 Strength.', { triggers: [{ on: 'turnStart', fx: [{ op: 'gain', cond: 'strength', n: 2 }] }] }),
	T('ltsurge', 'Lt. Surge', 1, 'R', 'This turn, your next Attack is played twice.', { fx: [{ op: 'gain', cond: 'doubleAttack', n: 1 }] }),
	T('fishingnet', 'Fishing Net', 1, 'R', 'Put a card from your Exhaust pile into your hand. Exhaust.', { exhaust: true, fx: [{ op: 'choose', from: 'exhaust', n: 1, then: 'hand', title: 'Take 1 card back' }] }),
	T('maxrepel', 'Max Repel', 2, 'R', 'Gain 30 Block. Exhaust.', { exhaust: true, fx: [{ op: 'block', n: 30 }] }),
	P('whitney', 'Whitney', 2, 'R', 'Whenever you gain Block, deal 5 damage to a random enemy.', { triggers: [{ on: 'blockGained', fx: [{ op: 'hurt', n: 5, to: 'random' }] }] }),
	T('cynthia', 'Cynthia', 1, 'R', 'Double your Strength. Exhaust.', { exhaust: true, fx: [{ op: 'condMult', cond: 'strength', x: 2 }] }),
	T('teamgalacticgrunt', 'Team Galactic Grunt', 0, 'R', 'Lose 6 HP. Gain 2 energy. Draw 3 cards. Exhaust.', { exhaust: true, fx: [{ op: 'payHp', n: 6 }, { op: 'energy', n: 2 }, { op: 'draw', n: 3 }] }),

	// ------------------------------------------------------------ batch 1: attacks, learned by type
	A('wildtackle', 'Wild Tackle', 'Normal', 0, 'C', 'Deal 6 damage. Add a copy of this card to your discard pile.', { fx: [{ op: 'dmg', n: 6 }, { op: 'addCard', id: 'sx-wildtackle', to: 'discard' }] }),
	A('guardpress', 'Guard Press', 'Steel', 1, 'C', 'Deal damage equal to your Block.', { fx: [{ op: 'dmgFromBlock' }] }),
	A('confront', 'Confront', 'Fighting', 0, 'C', 'Can only be played if every other card in your hand is an Attack. Deal 14 damage.', { playIf: { handOnly: 'attack' }, fx: [{ op: 'dmg', n: 14 }] }),
	A('headbuttbounce', 'Headbutt Bounce', 'Normal', 1, 'C', 'Deal 9 damage. Put a card from your discard pile on top of your deck.', { fx: [{ op: 'dmg', n: 9 }, { op: 'choose', from: 'discard', n: 1, then: 'drawTop' }] }),
	A('heavyimpact', 'Heavy Impact', 'Rock', 2, 'C', 'Deal 14 damage. Strength counts 3 times for this card.', { fx: [{ op: 'dmg', n: 14, strMult: 3 }] }),
	A('hammerin', 'Hammer In', 'Steel', 1, 'C', 'Gain 5 Block. Deal 5 damage.', { fx: [{ op: 'block', n: 5 }, { op: 'dmg', n: 5 }] }),
	A('groupbeatdown', 'Group Beatdown', 'Dark', 2, 'C', 'Deal 6 damage, +2 for each plain 1-cost Attack in your deck.', { fx: [{ op: 'dmgPerBasic', n: 6, per: 2 }] }),
	A('pierce', 'Pierce', 'Bug', 1, 'C', 'Deal 9 damage. Draw 1 card.', { fx: [{ op: 'dmg', n: 9 }, { op: 'draw', n: 1 }] }),
	A('spinningattack', 'Spinning Attack', 'Flying', 1, 'C', 'Deal 3 damage to a random enemy 3 times.', { target: 'randomEnemy', fx: [{ op: 'dmgRandom', n: 3, times: 3 }] }),
	A('staticshock', 'Static Shock', 'Electric', 1, 'C', 'Deal 4 damage to ALL enemies. Apply 1 Vulnerable to ALL enemies.', { target: 'allEnemies', cat: 'Special', fx: [{ op: 'dmg', n: 4 }, { op: 'apply', cond: 'vulnerable', n: 1, to: 'target' }] }),
	A('dashattack', 'Dash Attack', 'Normal', 1, 'C', 'Deal 12 damage. Shuffle a Bruise into your deck.', { fx: [{ op: 'dmg', n: 12 }, { op: 'addCard', id: 'st-bruise', to: 'draw' }] }),
	A('bloodfang', 'Blood Fang', 'Dark', 4, 'U', 'Costs 1 less for each time you lost HP this combat. Deal 18 damage.', { costLessPer: 'hpLosses', fx: [{ op: 'dmg', n: 18 }] }),
	A('ragingthunder', 'Raging Thunder', 'Electric', 2, 'U', 'Ethereal. Deal 20 damage.', { ethereal: true, cat: 'Special', fx: [{ op: 'dmg', n: 20 }] }),
	A('smashkick', 'Smash Kick', 'Fighting', 1, 'U', 'Deal 5 damage. If the target is Vulnerable, gain 1 energy and draw 1 card.', { fx: [{ op: 'dmg', n: 5 }, { op: 'energy', n: 1, if: { targetHas: 'vulnerable' } }, { op: 'draw', n: 1, if: { targetHas: 'vulnerable' } }] }),
	A('infernoonrush', 'Inferno Onrush', 'Fire', 1, 'U', 'Lose 2 HP. Deal 15 damage.', { fx: [{ op: 'payHp', n: 2 }, { op: 'dmg', n: 15 }] }),
	A('knucklepunch', 'Knuckle Punch', 'Fighting', 1, 'U', 'Deal 2 damage 4 times. Exhaust.', { exhaust: true, fx: [{ op: 'dmg', n: 2, hits: 4 }] }),
	A('rollingtackle', 'Rolling Tackle', 'Normal', 0, 'U', 'Deal 7 damage. Shuffle a Daze into your deck.', { fx: [{ op: 'dmg', n: 7 }, { op: 'addCard', id: 'st-daze', to: 'draw' }] }),
	A('searingflame', 'Searing Flame', 'Fire', 2, 'U', 'Deal 12 damage.', { cat: 'Special', fx: [{ op: 'dmg', n: 12 }], upgrade: { fx: [{ op: 'dmg', n: 20 }], text: 'Deal 20 damage.', mark: '20' } }),   // (that game's card can be upgraded over and over; here its one upgrade is a large one)
	A('soulshot', 'Soul Shot', 'Ghost', 2, 'U', 'Exhaust every card in your hand that is not an Attack. Deal 16 damage.', { cat: 'Special', fx: [{ op: 'choose', from: 'hand', all: true, then: 'exhaust', filter: notAttack }, { op: 'dmg', n: 16 }] }),
	A('corkscrewpunch', 'Corkscrew Punch', 'Fighting', 2, 'U', 'Deal 13 damage. Apply 1 Weak. Apply 1 Vulnerable.', { fx: [{ op: 'dmg', n: 13 }, { op: 'apply', cond: 'weak', n: 1, to: 'target' }, { op: 'apply', cond: 'vulnerable', n: 1, to: 'target' }] }),
	A('spinstorm', 'Spin Storm', 'Flying', 'X', 'U', 'Deal 5 damage to ALL enemies X times.', { target: 'allEnemies', cat: 'Special', fx: [{ op: 'x', fx: [{ op: 'dmg', n: 5 }] }] }),
	A('gnaw', 'Gnaw', 'Normal', 1, 'R', 'Deal 10 damage. If this knocks the target out, raise your max HP by 3 for the run. Exhaust.', { exhaust: true, fx: [{ op: 'dmg', n: 10, feed: 3 }] }),
	A('combustion', 'Combustion', 'Fire', 2, 'R', 'Exhaust every other card in your hand. Deal 7 damage for each. Exhaust.', { exhaust: true, cat: 'Special', fx: [{ op: 'choose', from: 'hand', all: true, then: 'exhaust', per: [{ op: 'dmg', n: 7 }] }] }),
	A('heatblast', 'Heat Blast', 'Fire', 2, 'R', 'Deal 21 damage to ALL enemies. Add a Singe to your discard pile.', { target: 'allEnemies', cat: 'Special', fx: [{ op: 'dmg', n: 21 }, { op: 'addCard', id: 'st-singe', to: 'discard' }] }),
	A('spiraldrain', 'Spiral Drain', 'Grass', 2, 'R', 'Deal 4 damage to ALL enemies. Heal for the damage dealt. Exhaust.', { target: 'allEnemies', exhaust: true, cat: 'Special', tags: ['heal'], fx: [{ op: 'dmg', n: 4 }, { op: 'drain', pct: 1 }] }),
];
/** The Trainer cards and the new attacks a run may be offered (not the status cards). */
export const SPIRE_OFFERED = SPIRE_CARDS.filter((c) => c.r !== 'S');
/** How often a card of each rarity is offered, against the others. */
export const SPIRE_ODDS = { C: 6, U: 3, R: 1 };
