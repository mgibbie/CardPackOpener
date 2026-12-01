// flatlands_room_test.mjs — is this a room someone could live in? (flatlands/js/room.js; Plans/FLATLANDS_PLAN.md
// stage 5's test: "the room-validity test (every failing reason named)")
// Node only.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { E, TL, game, checker, J } from './flatlands_lib.mjs';

const RM = await import(pathToFileURL(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../flatlands/js/room.js')).href);
const A = checker(), K = TL.K;

// a house: 10 x 6 inside (60 tiles), walled behind, with a door, a torch, a table and a chair
const HOUSE = [
	'..............',
	'..............',
	'.############.',
	'.#++++++++++#.',
	'.#++++++++++#.',
	'.#++++++++++#.',
	'.#++++++++++#.',
	'.#++++++++++#.',
	'.#E+++++++++#.',
	'.############.',
];
function house(change) {
	const s = game(HOUSE); E.setWall(s, 2, 8, TL.WL.stone);
	E.setTile(s, 1, 7, K.door); E.setTile(s, 1, 8, K.door);
	E.setTile(s, 5, 4, K.torch); E.setTile(s, 4, 8, K.table); E.setTile(s, 6, 8, K.chair);
	if (change) change(s);
	return s;
}
const why = (s, x = 3, y = 6) => RM.roomAt(s, x, y).why.join(' ');

{
	const s = house(), r = RM.roomAt(s, 3, 6);
	A(r.ok && r.why.length === 0 && r.size === 60, 'a closed room of 6 by 10 with a wall behind, a door, a light, a table and a chair is a home', J(r.why) + ' ' + r.size);
	A(r.id === 3 * s.w + 2 && RM.roomAt(s, 11, 8).id === r.id && RM.roomAt(s, 7, 3).id === r.id, 'asked from anywhere inside, it is the same room');
	A(r.door && r.door.x === 1 && r.stand && r.stand.y === 8 && s.tiles.get(r.stand.x, 8) === 0, 'it knows its door, and a floor inside to stand on', J([r.door, r.stand]));
	const h0 = s.tiles.hash(), w0 = s.walls.hash(), snap = J(E.snapshot(s));
	RM.roomAt(s, 3, 6);
	A(s.tiles.hash() === h0 && s.walls.hash() === w0 && J(E.snapshot(s)) === snap, 'asking changes nothing');
}
// ---------------------------------------------------------------- every reason, each alone
A(why(house(), 1, 2) === 'rock', 'rock: the place asked about is inside rock');
A(why(house((s) => E.setTile(s, 12, 5, 0))) === 'open', 'open: a hole in its side (the sky is not a room)', why(house((s) => E.setTile(s, 12, 5, 0))));
A(why(house((s) => { for (let x = 2; x <= 11; x++) E.setTile(s, x, 3, K.stone); })) === 'small', 'small: 50 tiles of space is not enough');
A(why(house((s) => E.setWall(s, 9, 5, 0))) === 'wall', 'wall: one tile with no wall behind');
A(why(house((s) => { E.setTile(s, 1, 7, K.stone); E.setTile(s, 1, 8, K.stone); })) === 'door', 'door: no door in its sides');
A(why(house((s) => E.setTile(s, 5, 4, 0))) === 'light', 'light: no light inside');
A(why(house((s) => E.setTile(s, 4, 8, 0))) === 'table', 'table: no table');
A(why(house((s) => E.setTile(s, 6, 8, 0))) === 'chair', 'chair: no chair');
A(why(house((s) => { for (let x = 2; x <= 11; x++) for (const k of [K.table, K.chair, K.torch, K.lantern]) if (s.tiles.get(x, 8) === 0) { E.setTile(s, x, 8, K.barrel); break; } })) === 'floor', 'floor: nowhere inside to stand (the floor is all furniture)');
{
	const s = house((g) => { E.setTile(g, 5, 4, 0); E.setTile(g, 4, 8, 0); E.setTile(g, 6, 8, 0); E.setWall(g, 3, 3, 0); E.setTile(g, 1, 7, K.stone); E.setTile(g, 1, 8, K.stone); });
	A(why(s) === 'wall door light table chair', 'a bare box is told everything it lacks, in order', why(s));
	A(RM.roomAt(s, 3, 6).why.every((k) => typeof RM.WHY[k] === 'string' && RM.WHY[k].length > 8), 'and every reason has its words');
}
// ---------------------------------------------------------------- what counts
{
	A(why(house((s) => { E.setTile(s, 4, 8, K.workbench); E.setTile(s, 6, 8, K.bench); E.setTile(s, 5, 4, K.candle); })) === '', 'a workbench is a table, a bench is a chair, a candle is a light');
	A(why(house((s) => { E.setTile(s, 1, 7, K.door_open); E.setTile(s, 1, 8, K.door_open); })) === '', 'an open door is still a door: the room is closed in');
	A(why(house((s) => { for (let x = 4; x <= 8; x++) E.setTile(s, x, 2, K.platform); })) === '', 'boards in the roof close it too (a hatch)');
	const two = house((s) => { for (let y = 3; y <= 8; y++) E.setTile(s, 7, y, K.stone); });
	A(RM.roomAt(two, 3, 6).id !== RM.roomAt(two, 9, 6).id && why(two, 3, 6) === 'small' && why(two, 9, 6).startsWith('small'), 'a wall down the middle makes two rooms, each too small');
	const big = game(Array.from({ length: 40 }, (_, y) => (y === 0 || y === 39 ? '#'.repeat(40) : '#' + (y === 38 ? 'E' : '+') + '+'.repeat(37) + '#')));
	A(RM.roomAt(big, 5, 5).why.includes('open') && RM.roomAt(big, 5, 5).size <= RM.ROOM.MAX, 'a hall past ' + RM.ROOM.MAX + ' tiles is a cavern, not a room (and the asking stops there)');
}
// ---------------------------------------------------------------- built by hand, with what the pack makes
{
	const s = game(['................', '................', '................', '................', '................', '................', '................', '................', '.E..............', '################']);
	const r0 = RM.roomAt(s, 5, 8);
	A(r0.why[0] === 'open', 'open ground is not a room');
	// walls of wood, a roof, a back wall, then the furniture
	for (let y = 2; y <= 8; y++) { E.setTile(s, 2, y, K.plank); E.setTile(s, 13, y, K.plank); }
	for (let x = 2; x <= 13; x++) E.setTile(s, x, 2, K.plank);
	A(why(s, 5, 8) === 'wall door light table chair' && RM.roomAt(s, 5, 8).size === 60, 'a wooden box on the ground: closed in and big enough, lacking the rest', why(s, 5, 8));
	for (let y = 3; y <= 8; y++) for (let x = 3; x <= 12; x++) E.setWall(s, x, y, TL.WL.plank);
	E.setTile(s, 2, 7, K.door); E.setTile(s, 2, 8, K.door);
	E.setTile(s, 6, 5, K.torch); E.setTile(s, 8, 8, K.table); E.setTile(s, 9, 8, K.chair);
	A(RM.roomAt(s, 5, 8).ok, 'walled behind, with a door, a torch, a table and a chair: a home');
}
A.done();
