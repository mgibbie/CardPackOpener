// geekchess/js/content/rfights.js — the Rookery-like run's FIGHTS and BOSSES (rrun.js builds a fight from these). The fight
// families keep the rules of the game studied (Desktop/Research/geekchess/rookery_rules.md: banned piece types, melting ice,
// a herd with no King, spawners, ducks, close quarters); their boards are Geek Chess's own, made by a generator from the
// fight's difficulty. Names and words are Geek Chess's own.
//   family: { name, text, diff (base difficulty), rules? (merged into the ruleset), noDrops?, herd?, ducks?(layout),
//             close? (they start nearer), acts? }
//   boss:   { name, text, rules: { boss: {...} } | {spawn}, acts?, every?(by act) }
export const FAMILIES = Object.freeze({
	skirmish: { name: 'Skirmish', text: 'A plain fight: take their King.', diff: 8 },
	skirmish2: { name: 'Skirmish', text: 'A plain fight: take their King.', diff: 12 },
	pond: { name: 'Duck Pond', text: 'Ducks sit in the middle of the board: nothing passes them.', diff: 10, ducks: [[3, 3], [4, 3], [3, 4], [4, 4]] },
	river: { name: 'Duck River', text: 'A line of ducks crosses the board, with gaps.', diff: 18, ducks: [[0, 4], [1, 4], [4, 4], [5, 4], [2, 3], [3, 3], [6, 3], [7, 3]] },
	rink: { name: 'Ice Rink', text: 'The ice melts behind every piece that moves: the square it leaves becomes water.', diff: 13, rules: { melt: 1 } },
	nopawns: { name: 'Pawnless Pact', text: 'You may not field or move pawns.', diff: 12, ban: 'P' },
	noknights: { name: 'Horse Ban', text: 'You may not field or move knights.', diff: 14, ban: 'N' },
	nobishops: { name: 'Mitre Ban', text: 'You may not field or move bishops.', diff: 14, ban: 'B' },
	norooks: { name: 'Tower Ban', text: 'You may not field or move rooks.', diff: 17, ban: 'R' },
	noqueens: { name: 'Crown Ban', text: 'You may not field or move queens.', diff: 20, ban: 'Q' },
	hallmonitor: { name: 'Hall Monitor', text: 'No reinforcements: you may not drop pieces.', diff: 13, noDrops: 1 },
	witch: { name: 'Witching Hour', text: 'You may not move the same kind of piece twice running.', diff: 21, rules: { witch: 1 } },
	trend: { name: 'Trendsetter', text: 'They may not move the kind of piece you just moved.', diff: 13, rules: { hipster: 1 } },
	stampede: { name: 'Stampede', text: 'They have no King: take every one of their knights to win.', diff: 14, herd: 1 },
	snakepit: { name: 'Snake Pit', text: 'Your King may not move.', diff: 15, rules: { noMove: { 0: ['K'] } } },
	spores: { name: 'Spore Patch', text: 'A new enemy piece sprouts every 4 turns (you see where a turn ahead).', diff: 11, rules: { spawn: { every: 4, pool: ['N', 'B', 'R'], queenAfter: 10 } } },
	spores2: { name: 'Spore Grove', text: 'A new enemy piece sprouts every 3 turns (you see where a turn ahead).', diff: 19, rules: { spawn: { every: 3, pool: ['N', 'B', 'R'], queenAfter: 10 } } },
	brawl: { name: 'Brawl', text: 'Close quarters: they start right in front of you.', diff: 16, close: 1 },
});
export const BOSSES_R = Object.freeze({
	octo: { name: 'The Octo-Lord', text: 'Every turn it moves one piece of each kind it has.', rules: { boss: { k: 'squid' } } },
	gremlin: { name: 'The Gremlin', text: 'Every other turn it moves twice, and the second move may take your King.', rules: { boss: { k: 'monsta' } } },
	abductor: { name: 'The Abductor', text: 'Every few turns (5, 4, then 3 as the acts go on) it beams away your best piece for the rest of the fight.', rules: { boss: { k: 'alien' } }, every: [5, 4, 3] },
	ratking: { name: 'The Rat King', text: 'Every 4 turns one of your pieces falls ill; 4 turns later it dies, and the illness spreads to your pieces round it.', rules: { boss: { k: 'plague', every: 4, delay: 4 } } },
	quack: { name: 'Professor Quack', text: 'Before each of her moves, her duck flies to a new square.', rules: { boss: { k: 'duck' } }, acts: [1, 2] },
	tidecaller: { name: 'The Tidecaller', text: 'Every few turns (9, 8, then 7) the water rises a rank. Your pieces under it can not move.', rules: { boss: { k: 'tide' } }, every: [9, 8, 7] },
	copycat: { name: 'The Copycat', text: 'You must move to a square of the colour it last moved to (taking its King is always allowed).', rules: { boss: { k: 'simon' } } },
	sensei: { name: 'The Sensei', text: 'The board is split down the middle: your pieces can not cross it. Hers can.', rules: { boss: { k: 'split' } } },
	wyrm: { name: 'The Wyrm', text: 'Your pieces may only move to squares next to another of your pieces.', rules: { boss: { k: 'draco' } }, acts: [2, 3] },
	sporequeen: { name: 'The Spore Queen', text: 'A new enemy piece sprouts every 2 turns.', rules: { spawn: { every: 2, pool: ['N', 'B', 'R'], queenAfter: 10 } }, big: 1 },
});
