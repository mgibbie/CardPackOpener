// geekchess/js/content/ladders.js — each ruleset's DIFFICULTY LADDER (the owner, 2026-12-23: "Own ladder per ruleset", in its
// studied game's style, unlocked one level at a time by winning the level below, recorded on the account by the server).
// Levels are cumulative: level n has every rule of the levels below it. The run modules apply them (run.ladder); the rules
// follow the studied games' (Passant's challenge levels, Gambonanza's tiers, The Rookery's ascensions, Usurper's Decrees),
// condensed; the names and words are Geek Chess's own.
export const LADDERS = Object.freeze({
	passant: { name: 'Challenge', levels: [
		{ name: 'Toll', text: 'Every round pays $1 less.' },
		{ name: 'Second Move', text: 'Your opponent moves first.' },
		{ name: 'Shuffled Ranks', text: 'Their back rank is shuffled at the start of every round.' },
		{ name: 'Shelf Life', text: 'A badge sells itself after 6 rounds.' },
		{ name: 'Lasting Losses', text: 'Pieces you lose in a match are gone from your army.' },
		{ name: 'Mate or Bust', text: 'Only checkmate, taking their King, or taking all but their King wins.' },
		{ name: 'Classic Stock', text: 'Only the six standard chess pieces are for sale.' },
		{ name: 'Hard Rounds', text: 'Every round\'s opponent is 15% stronger.' },
	] },
	gambit: { name: 'Tier', levels: [
		{ name: 'Rook Tier', text: 'Prices are 20% higher. Your Stock has 4 rooms. Interest is $1 for every $15.' },
		{ name: 'Knight Tier', text: 'You land pieces only on your first row. You start with 2 pieces. No queens are for sale.' },
		{ name: 'Bishop Tier', text: 'Three squares fall at a time when the board crumbles. Your opponent moves first.' },
		{ name: 'Queen Tier', text: 'Every opponent has a queen. Gambits fade after 5 games.' },
		{ name: 'King Tier', text: 'Two stalemates end the run. The board starts crumbling after 4 quiet turns.' },
	] },
	rook: { name: 'Ascension', levels: [
		{ name: 'Ascension 1', text: 'You start without your queen.' },
		{ name: 'Ascension 2', text: 'You have 3 consumable slots.' },
		{ name: 'Ascension 3', text: 'Fights have 5% fewer turns.' },
		{ name: 'Ascension 4', text: 'You start with 4 squad slots.' },
		{ name: 'Ascension 5', text: 'You start each fight with 1 energy.' },
		{ name: 'Ascension 6', text: 'The shop is 20% dearer.' },
		{ name: 'Ascension 7', text: 'You start with 100 gold.' },
		{ name: 'Ascension 8', text: 'Fights have 10% fewer turns. You have 1 reinforcement slot.' },
		{ name: 'Ascension 9', text: 'You start each fight with no energy. Bosses pay 75 gold.' },
	] },
	usurp: { name: 'Decree', levels: [
		{ name: 'Decree 1', text: 'Your opponents think harder. You start each round with 1 less Power.' },
		{ name: 'Decree 2', text: 'Cards can only be removed after a Lord.' },
		{ name: 'Decree 3', text: 'Regents come with a Ruler upgrade of their own.' },
		{ name: 'Decree 4', text: 'The first card you play each round loses 1 Reserve for good.' },
		{ name: 'Decree 5', text: 'Half their units are promoted.' },
		{ name: 'Decree 6', text: 'Overtime starts on turn 30.' },
		{ name: 'Decree 7', text: 'Overtime starts on turn 16.' },
		{ name: 'Decree 8', text: 'Each check you give costs you 1 Power.' },
		{ name: 'Decree 9', text: 'All their units are promoted.' },
	] },
});
/** The highest ladder level of a ruleset. */
export const ladderMax = (mode) => LADDERS[mode].levels.length;
