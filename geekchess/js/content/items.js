// geekchess/js/content/items.js — BADGES: passive items, as data (Plans/GEEK_CHESS_PLAN.md section 3: Balatro-style ordered
// hooks). A badge held by a side sits in that side's slot list (state.items[side] = [{ k, vars }]); at each MATCH CONTEXT
// the engine asks every held badge, in slot order, and each RETURNS effects (it never changes the state itself):
//   matchStart   { state, side }
//   turnStart    { state, side }                 the holder's turn begins
//   capture      { state, side, by, victim }      a piece of the holder's took one (victim: the taken piece's record)
//   lost         { state, side, by, victim }      a piece of the holder's was taken
//   turnEnd      { state, side }
// Effects: terrain.js's and engine.js applyEffects's (slots, remove, var, status, spawn, transform, mod, recruit, terrain,
// modRandom, transformRandom, spawnRandom, terrainRandom, shuffle, freezeAround, random, retrigger, itemVar).
// RUN hooks (run.js) are on `run`: { roundEnd(run) -> gold, rerollStart: n, fullSale: true }.
// rarity: common $3, uncommon $4, rare $5, epic $6 (Passant's prices; Geek Chess's own names and words, the owner 2026-12-22).
// boss: a curse a boss holds (never in a shop): its hooks fire for the boss's side.
import { GAMBITS } from './gambits.js';
import { GBOSS_ITEMS } from './gbosses.js';
import { RELICS } from './relics.js';
export const RARITY = Object.freeze({ common: { price: 3, weight: 60 }, uncommon: { price: 4, weight: 25 }, rare: { price: 5, weight: 12 }, epic: { price: 6, weight: 3 } });
export const ITEMS = Object.freeze({
	momentum: {
		name: 'Momentum', rarity: 'epic', text: 'The first time you take a piece each turn, take another action.',
		turnStart: (c) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 0 }],
		capture: (c) => (c.vars.used ? [] : [{ k: 'slots', n: 1 }, { k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 1 }]),
	},
	bounty: { name: 'Bounty', rarity: 'common', text: 'Gain 1 gold for each piece you take, 2 if it was worth 5 or more.', capture: (c) => [{ k: 'var', side: c.side, key: 'gold', add: c.victim.value >= 5 ? 2 : 1 }] },
	martyr: { name: 'Martyr', rarity: 'uncommon', text: 'When one of your pawns is taken, the taker is frozen for 1 turn.', lost: (c) => (c.victim.type === 'P' && c.by ? [{ k: 'status', id: c.by.id, s: 'frozen', turns: 1 }] : []) },
	lucky: { name: 'Lucky', rarity: 'common', text: 'Each time you take a piece: a 1 in 2 chance of 3 gold.', capture: (c) => [{ k: 'random', n: 2, then: (v) => (v ? [{ k: 'var', side: c.side, key: 'gold', add: 3 }] : []) }] },
	echo: { name: 'Echo', rarity: 'rare', text: 'Whenever Bounty pays, it pays again (once).', capture: () => [{ k: 'retrigger', item: 'bounty' }] },
	spoils: { name: 'Spoils of War', rarity: 'common', text: 'The first piece you take in a match (not a King) joins your army, if it has room.', capture: (c) => (c.vars.used || c.victim.type === 'K' ? [] : [{ k: 'recruit', side: c.side, type: c.victim.type }, { k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 1 }]) },
	commission: { name: 'Field Commission', rarity: 'uncommon', text: 'At match start a square in the middle of the board is marked. Move one of your pieces there and it becomes a piece worth 3 or 4 more.', matchStart: (c) => [{ k: 'terrainRandom', side: c.side, rows: [2, 3, 4, 5], t: { k: 'commission', side: c.side } }] },
	gilded: { name: 'Gilded Pawn', rarity: 'uncommon', text: 'At match start one of your pawns turns golden: worth 1 gold if it is still on the board when you win.', matchStart: (c) => [{ k: 'modRandom', side: c.side, mod: 'golden', n: 1 }] },
	archery: { name: 'Archery Range', rarity: 'rare', text: 'At match start one of your pawns becomes an Archer for the match.', matchStart: (c) => [{ k: 'transformRandom', side: c.side, from: 'P', to: 'archer', n: 1 }] },
	reinforce: { name: 'Reinforcements', rarity: 'common', text: 'At match start a pawn joins you on your second rank, if there is room.', matchStart: (c) => [{ k: 'spawnRandom', side: c.side, type: 'P', rows: [1] }] },
	permafrost: { name: 'Permafrost', rarity: 'rare', text: 'When one of your knights takes, their pieces next to where it lands are frozen for 1 turn.', capture: (c) => (c.by.type === 'N' ? [{ k: 'freezeAround', sq: c.victim.sq, side: 1 - c.side, turns: 1 }] : []) },
	interest: { name: 'Compound Interest', rarity: 'common', text: 'At the end of each round you win: 1 gold for every 5 you hold, up to 10.', run: { roundEnd: (run) => Math.min(10, Math.floor(run.money / 5)) } },
	bargain: { name: 'Bargain Hunter', rarity: 'common', text: 'Rerolls in the shop start at 0 gold.', run: { rerollStart: 0 } },
	flipper: { name: 'Flipper', rarity: 'common', text: 'The first thing you sell after each match sells for its full price.', run: { fullSale: true } },
	// ---- boss curses (held by the boss's side)
	shattered: { name: 'Shattered Glass', boss: 1, text: 'When your pieces take, they become unstable: a 1 in 3 chance to break after each capture.', lost: (c) => (c.by ? [{ k: 'mod', id: c.by.id, mod: 'unstable' }] : []) },
	shuffle: { name: 'Scramble', boss: 1, text: 'At the start of the match your pieces (not your King) are shuffled.', matchStart: (c) => [{ k: 'shuffle', side: 1 - c.side }] },
	unrest: { name: 'Unrest', boss: 1, text: 'At the start of the match 3 of your pieces become unstable, for this match.', matchStart: (c) => [{ k: 'modRandom', side: 1 - c.side, mod: 'unstable', n: 3 }] },
	hirelings: { name: 'Hirelings', boss: 1, text: 'At the start of the match 5 of your pieces become mercenaries: each costs 1 gold of your reward if it is still on the board when you win.', matchStart: (c) => [{ k: 'modRandom', side: 1 - c.side, mod: 'mercenary', n: 5 }] },
	twincrowns: { name: 'Twin Crowns', boss: 1, text: 'They have two Kings. There is no check until only one is left: take one first.' },
	dragon: { name: 'Dragon Throne', boss: 1, text: 'Their King is a Dragon King: it moves as a queen.' },
	bloodline: { name: 'Bloodline', boss: 1, text: 'They have a Vampire: it moves two squares any way, and becomes the piece it takes.' },
	stampede: { name: 'Stampede', boss: 1, text: 'They have a Buffalo: it leaps as a knight and as a camel.' },
	// ---- the Gambonanza-like run's gambits (content/gambits.js) and bosses (content/gbosses.js)
	...GAMBITS,
	...GBOSS_ITEMS,
	...RELICS,   // (the Rookery-like run's relics: content/relics.js)
});
/** The badges a shop may offer (not the boss curses). */
export const SHOP_BADGES = Object.freeze(Object.keys(ITEMS).filter((k) => !ITEMS[k].boss && !ITEMS[k].gambit && !ITEMS[k].relic && ITEMS[k].rarity));
export const priceOf = (k) => RARITY[ITEMS[k].rarity].price;
