// rotating_tiles.js — pokeemerald's rotating floor tiles (src/rotating_tile_puzzle.c): MOSSDEEP GYM and TRICK HOUSE
// PUZZLE 7.
//
// The floor has squares of four arrows in five colours, and a switch for each colour. Step on one and everybody who
// stands on an arrow of that colour, person or statue, slides one tile the way it points and turns a quarter to the
// left. The way through is made of where you leave them. The switches ran an empty script here (their commands were
// dropped with the import), and the statues were not drawn: both rooms were open floor.
//
// STATE. Where everybody stands lasts while you are in the room. The room's own warp pads keep it
// (DoMossdeepGymWarp does not load the objects again), and so does a saved game: put back to the start, MOSSDEEP's
// room has no way through, and a few of its corners no way out. Walking in from outside starts it over.
const COLOURS = 5;   // yellow, blue, green, purple, red, eight metatiles each; the first four are the arrows
const ARROWS = ['right', 'down', 'left', 'up'];
const STEP = { right: [1, 0], down: [0, 1], left: [-1, 0], up: [0, -1] };
const TURN = { right: 'up', up: 'left', left: 'down', down: 'right' };

// the first of the forty metatiles, and the tile you come in on
const PUZZLES = {
	MossdeepCity_Gym: { base: 0x250, door: [7, 34] },
	Route110_TrickHousePuzzle7: { base: 0x298, door: [1, 20] },
};
export const tilePuzzleFor = map => PUZZLES[String(map).replace(/^Hoenn2_/, '')] || null;

// which arrow a metatile is -> { colour, way }, or null for the rest of the floor
export function arrowOf(puzzle, metatile) {
	const t = metatile - puzzle.base;
	return t >= 0 && t < COLOURS * 8 && t % 8 < 4 ? { colour: t >> 3, way: ARROWS[t % 8] } : null;
}

// a switch: who goes where. `at(x, y)` is the metatile there. -> [{ who, from, to, facing }]
export function slides(puzzle, colour, people, at) {
	const out = [];
	for (const who of people) {
		const a = arrowOf(puzzle, at(who.tx, who.ty));
		if (!a || a.colour !== colour) continue;
		const [dx, dy] = STEP[a.way];
		out.push({ who, from: [who.tx, who.ty], to: [who.tx + dx, who.ty + dy], facing: TURN[who.facing] || who.facing });
	}
	return out;
}
