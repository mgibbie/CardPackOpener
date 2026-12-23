// geekchess/js/content/boosts.js — BOOSTS: permanent upgrades to how every piece of one type moves (the Rookery-like run's;
// engine.js reads them: newMatch's boosts = [{ type: [keys] }, {}]). Same mechanics and rarities as the game studied
// (Desktop/Research/geekchess); every name and word here is Geek Chess's own (the owner, 2026-12-22).
//   piece        the type it upgrades
//   betza        the extra moves it gives (betza.js; the piece's own moves stay)
//   jump1        its slides may also jump one piece right next to it (and only such a piece)
//   teleport     it may also move to any empty square
//   shapeshift   it may also move as any piece next to it moves (either side's; not a King; boosts not counted)
//   pylon        (on pawns) the side's other pieces may teleport to empty squares next to its pawns
//   moveEnergy / captureEnergy   energy gained when a piece of that type moves / takes
//   undying      a piece of that type, taken, comes back to its reserve
//   cost         energy a move made only through this boost costs (0: free)
//   rarity       common | uncommon | rare (special: given only by events)
const B = (piece, rarity, name, text, how) => Object.freeze({ piece, rarity, name, text, cost: 0, ...how });
export const BOOSTS = Object.freeze({
	// ---- pawns
	sprintpawn: B('P', 'common', 'Sprinter Pawn', 'Moves one square further forward.', { betza: 'fmW2' }),
	sparkpawn: B('P', 'common', 'Spark Pawn', 'Gain 4 energy when a pawn takes.', { captureEnergy: 4 }),
	pikepawn: B('P', 'common', 'Pike Pawn', 'Can also take one square straight ahead.', { betza: 'fcW' }),
	lancepawn: B('P', 'uncommon', 'Lance Pawn', 'Can take (but not move) up to two squares diagonally forward.', { betza: 'fcF2' }),
	crosspawn: B('P', 'uncommon', 'Cross Pawn', 'Can also move diagonally forward, or take straight ahead.', { betza: 'fmFfcW' }),
	sidepawn: B('P', 'uncommon', 'Sidestep Pawn', 'Can move or take up to two squares sideways.', { betza: 'sW2' }),
	wingpawn: B('P', 'rare', 'Winged Pawn', 'Can move or take forward as a knight does.', { betza: 'fN' }),
	jetpawn: B('P', 'rare', 'Jet Pawn', 'Can move (but not take) any distance forward.', { betza: 'fmR' }),
	guardpawn: B('P', 'rare', 'Guard Pawn', 'Can take (but not move) on any square next to it.', { betza: 'cK' }),
	beaconpawn: B('P', 'rare', 'Beacon Pawn', 'Your other pieces can teleport to empty squares next to your pawns.', { pylon: 1 }),
	dynamopawn: B('P', 'rare', 'Dynamo Pawn', 'Gain 2 energy when a pawn moves.', { moveEnergy: 2 }),
	// ---- knights
	footknight: B('N', 'common', 'Foot Knight', 'Can also move or take forward as a pawn does.', { betza: 'fmWfcF' }),
	chargeknight: B('N', 'common', 'Charging Knight', 'Can leap one or two squares straight forward, moving or taking.', { betza: 'fWfD' }),
	brawlknight: B('N', 'common', 'Brawler Knight', 'Can move or take one square straight.', { betza: 'W' }),
	tuskknight: B('N', 'uncommon', 'Tusker Knight', 'Can leap exactly two squares diagonally.', { betza: 'A' }),
	vaultknight: B('N', 'uncommon', 'Vaulting Knight', 'Can leap exactly two squares straight.', { betza: 'D' }),
	slantknight: B('N', 'uncommon', 'Slanting Knight', 'Can move or take one square diagonally.', { betza: 'F' }),
	coilknight: B('N', 'uncommon', 'Coiled Knight', 'Gain 1 energy when a knight moves.', { moveEnergy: 1 }),
	ringknight: B('N', 'rare', 'Ring Knight', 'Can move or take on any square two away.', { betza: 'DNA' }),
	crownknight: B('N', 'rare', 'Crowned Knight', 'Can move or take on any square next to it.', { betza: 'K' }),
	sparkknight: B('N', 'rare', 'Spark Knight', 'Gain 4 energy when a knight takes.', { captureEnergy: 4 }),
	mimicknight: B('N', 'rare', 'Mimic Knight', 'Can also move or take as any piece next to it does.', { shapeshift: 1 }),
	ghostknight: B('N', 'special', 'Revenant Knight', 'A knight of yours that is taken comes back to your reinforcements.', { undying: 1 }),
	// ---- bishops
	sweepbishop: B('B', 'common', 'Sweeping Bishop', 'Can move or take up to two squares left or right.', { betza: 'sW2' }),
	hopbishop: B('B', 'common', 'Hopping Bishop', 'Can jump a piece right next to it (only one right next to it).', { jump1: 1 }),
	ramBishop: B('B', 'common', 'Battering Bishop', 'Can move or take forward as a knight does.', { betza: 'fN' }),
	vaultbishop: B('B', 'common', 'Vaulting Bishop', 'Can leap exactly two squares straight.', { betza: 'D' }),
	prowbishop: B('B', 'uncommon', 'Prow Bishop', 'Can move or take any distance straight forward.', { betza: 'fR' }),
	brawlbishop: B('B', 'uncommon', 'Brawler Bishop', 'Can move or take one square straight.', { betza: 'W' }),
	coilbishop: B('B', 'uncommon', 'Coiled Bishop', 'Gain 1 energy when a bishop moves.', { moveEnergy: 1 }),
	riderbishop: B('B', 'rare', 'Rider Bishop', 'Can also move or take as a knight.', { betza: 'N' }),
	sparkbishop: B('B', 'rare', 'Spark Bishop', 'Gain 4 energy when a bishop takes.', { captureEnergy: 4 }),
	mimicbishop: B('B', 'rare', 'Mimic Bishop', 'Can also move or take as any piece next to it does.', { shapeshift: 1 }),
	compassbishop: B('B', 'rare', 'Compass Bishop', 'Can move or take up to two squares straight in any direction.', { betza: 'W2' }),
	ghostbishop: B('B', 'special', 'Revenant Bishop', 'A bishop of yours that is taken comes back to your reinforcements.', { undying: 1 }),
	// ---- rooks
	ramrook: B('R', 'common', 'Battering Rook', 'Can move or take forward as a knight does.', { betza: 'fN' }),
	tuskrook: B('R', 'common', 'Tusker Rook', 'Can leap exactly two squares diagonally.', { betza: 'A' }),
	hoprook: B('R', 'common', 'Hopping Rook', 'Can jump a piece right next to it (only one right next to it).', { jump1: 1 }),
	prowrook: B('R', 'uncommon', 'Prow Rook', 'Can move or take diagonally forward any distance.', { betza: 'fB' }),
	coilrook: B('R', 'uncommon', 'Coiled Rook', 'Gain 1 energy when a rook moves.', { moveEnergy: 1 }),
	wyrmrook: B('R', 'uncommon', 'Wyrm Rook', 'Can move or take one square diagonally.', { betza: 'F' }),
	sparkrook: B('R', 'rare', 'Spark Rook', 'Gain 4 energy when a rook takes.', { captureEnergy: 4 }),
	mimicrook: B('R', 'rare', 'Mimic Rook', 'Can also move or take as any piece next to it does.', { shapeshift: 1 }),
	riderrook: B('R', 'rare', 'Rider Rook', 'Can also move or take as a knight.', { betza: 'N' }),
	slantrook: B('R', 'rare', 'Slanting Rook', 'Can move or take up to two squares diagonally.', { betza: 'F2' }),
	ghostrook: B('R', 'special', 'Revenant Rook', 'A rook of yours that is taken comes back to your reinforcements.', { undying: 1 }),
	// ---- queens
	hopqueen: B('Q', 'common', 'Hopping Queen', 'Can jump a piece right next to it (only one right next to it).', { jump1: 1 }),
	ramqueen: B('Q', 'common', 'Battering Queen', 'Can move or take forward as a knight does.', { betza: 'fN' }),
	riderqueen: B('Q', 'uncommon', 'Rider Queen', 'Can also move or take as a knight.', { betza: 'N' }),
	coilqueen: B('Q', 'uncommon', 'Coiled Queen', 'Gain 1 energy when a queen moves.', { moveEnergy: 1 }),
	blinkqueen: B('Q', 'rare', 'Blink Queen', 'Can teleport to any empty square.', { teleport: 1 }),
	sparkqueen: B('Q', 'rare', 'Spark Queen', 'Gain 4 energy when a queen takes.', { captureEnergy: 4 }),
});
export const BOOSTS_OF = (type) => Object.keys(BOOSTS).filter((k) => BOOSTS[k].piece === type);
