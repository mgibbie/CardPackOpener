// geekchess/js/content/gbosses.js — the Gambonanza-like run's BOSSES: the fifth game of each stage. Each is a boss item
// (held by the boss's side: its hooks fire for that side) and maybe a rule the run applies (grun.js): lock (your Stock is
// locked for the game), hideFoe (their pieces are hidden while you set up), scramble (yours are shuffled and hidden).
// Every boss game also has one ELITE piece (taken only last). Same powers as the game studied; Geek Chess's own names
// and words.
export const GBOSS_ITEMS = Object.freeze({
	masquerade: { name: 'The Masquerade', boss: 1, gboss: 1, text: 'A mask hangs over the board: light on odd turns, dark on even ones. Take a piece on a square of the mask\'s colour and that square falls, with your piece on it.',
		// (the square falls as their turn begins, once your piece has moved onto it)
		lost: (c) => (c.by && c.by.side !== c.side && ((c.victim.sq % c.state.w) + Math.floor(c.victim.sq / c.state.w)) % 2 === (c.state.turn % 2 === 1 ? 1 : 0) ? [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'fall', set: c.victim.sq + 1 }] : []),
		turnStart: (c) => (c.vars.fall ? [{ k: 'hole', sq: c.vars.fall - 1 }, { k: 'itemVar', side: c.side, slot: c.slot, key: 'fall', set: 0 }] : []) },
	fandancer: { name: 'The Fan Dancer', boss: 1, gboss: 1, text: 'Their pieces hide behind fans while you set up.', run: { hideFoe: 1 } },
	glitch: { name: 'The Glitch', boss: 1, gboss: 1, text: 'While you set up, your pieces are shuffled and their faces scrambled.', run: { scramble: 1 } },
	jailer: { name: 'The Jailer', boss: 1, gboss: 1, text: 'Your Stock is locked for the whole game.', run: { lock: 1 } },
	clockmaker: { name: 'The Clockmaker', boss: 1, gboss: 1, text: 'Two of their pieces are frozen in time: they can not be taken until you have waited three times.', matchStart: (c) => [{ k: 'modRandom', side: c.side, mod: 'stasis', v: 3, n: 2, not: 'elite' }] },
	hexer: { name: 'The Hexer', boss: 1, gboss: 1, text: 'Five Hex squares appear across the middle of the board: a piece that moves onto one becomes a pawn.', matchStart: () => [1, 2, 3, 4, 5].map(() => ({ k: 'terrainRandom', side: 0, rows: [1, 2, 3], t: { k: 'hex' } })) },
	devourer: { name: 'The Devourer', boss: 1, gboss: 1, text: 'Each time it takes one of your pieces, a random piece in your Stock is destroyed.', capture: (c) => [{ k: 'unstock', side: 1 - c.side }] },
});
export const GBOSSES = Object.freeze(Object.keys(GBOSS_ITEMS));
