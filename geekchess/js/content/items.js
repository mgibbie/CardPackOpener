// geekchess/js/content/items.js — passive items, as data (Plans/GEEK_CHESS_PLAN.md section 3: Balatro-style ordered hooks).
// An item held by a side sits in that side's slot list (state.items[side] = [{ k, vars }]); at each CONTEXT the engine
// asks every held item, in slot order, and each RETURNS effects (it never changes the state itself):
//   matchStart   { state, side }
//   turnStart    { state, side }                 the holder's turn begins
//   capture      { state, side, by, victim }      a piece of the holder's took one (victim: the taken piece's record)
//   lost         { state, side, by, victim }      a piece of the holder's was taken
//   turnEnd      { state, side }
// Effects as terrain.js's, plus { k: 'spawn', type, side, sq } and { k: 'transform', id, type }. An item's own numbers live
// in its slot's vars ({ k: 'itemVar', side, slot, key, set|add }). Stage 1 ships a handful, to prove the pipeline; the four
// rulesets' items come with them, under Geek Chess's own names (the owner, 2026-12-22).
export const ITEMS = Object.freeze({
	momentum: {
		name: 'Momentum', text: 'The first time you take a piece each turn, take another action.',
		turnStart: (c) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 0 }],
		capture: (c) => (c.vars.used ? [] : [{ k: 'slots', n: 1 }, { k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 1 }]),
	},
	bounty: { name: 'Bounty', text: 'Gain 1 gold for each piece you take, 2 if it was worth 5 or more.', capture: (c) => [{ k: 'var', side: c.side, key: 'gold', add: c.victim.value >= 5 ? 2 : 1 }] },
	martyr: { name: 'Martyr', text: 'When one of your pawns is taken, the taker is frozen for 1 turn.', lost: (c) => (c.victim.type === 'P' && c.by ? [{ k: 'status', id: c.by.id, s: 'frozen', turns: 1 }] : []) },
	lucky: { name: 'Lucky', text: 'Each time you take a piece: a 1 in 2 chance of 3 gold.', capture: (c) => [{ k: 'random', n: 2, then: (v) => (v ? [{ k: 'var', side: c.side, key: 'gold', add: 3 }] : []) }] },
	echo: { name: 'Echo', text: 'Whenever Bounty pays, it pays again (once).', capture: () => [{ k: 'retrigger', item: 'bounty' }] },
});
