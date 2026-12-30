// unova_legends_walk_test.mjs — the ways to UNOVA's legendaries (tools/unova_rooms.py, tools/unova_own_legends.py), walked.
//   1. each of the eight rooms: the way in, the way back, a square to stand on beside its legendary, and no other way out
//   2. the doors that a scene lays are walls until then, and open after it (and still when you come back)
//   3. the storm on ROUTE 7 cannot be walked round
//   4. the people we put into the source's maps stand in nobody's way
//   5. no tall grass without POKeMON in it; the shrine's fields, the sign at its gap, the earth of the way out
//   6. the steps this suite takes are the player's
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/unova_legends_walk_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import { A, Home, J, anew, checkCoordTrigger, enter, finish, flag, go, items, person, player, press, reach, said, sleep, talk, walk, world } from './unova_node_boot.mjs';

const met = (...names) => names.map(n => 'EVENT_UNOVA_MET_' + n), here = () => `${world.current.name} ${player.tx},${player.ty}`;
const beside = (seen, x, y) => [[0, 1], [1, 0], [-1, 0], [0, -1]].some(([dx, dy]) => seen.has(`${x + dx},${y + dy}`));
/** where a square leads: a door's other end, or what its scene does */
async function through(x, y) {
	const w = world.warpAt(x, y);
	if (w) { const to = w.dest_map.replace('MAP_', ''), n = +w.dest_warp_id; return { map: to, n }; }
	player.moving = false; player.setTile(x, y); checkCoordTrigger(); await sleep(3); await go(); return here();
}
const INDEX = J('map_index.json'), fileOf = id => INDEX[/^MAP_/.test(id) ? id : 'MAP_' + id];

// ===== 1. the rooms, from the map next door and back =====
// [room, the neighbour, a square of the neighbour that the road reaches, the way's squares there, the same way's squares in the room, what must have happened]
const FELL = 'EVENT_UNOVA_MISTRALTON_CAVE_3F_BOULDER_1';   // MISTRALTON CAVE 3F: a boulder pushed down fills the hole on the way N
const DOORS = [
	['UnovaGuidanceChamber', 'UnovaMistraltonCave3F', [15, 22], [[5, 1]], [[7, 13]], [FELL]],
	['UnovaTrialChamber', 'UnovaVictoryRoadCave3F', [9, 15], [[9, 14]], [[5, 9]], met('COBALION')],
	['UnovaRuminationField', 'UnovaPinwheelForest', [37, 6], [[15, 5], [16, 5]], [[7, 16], [8, 16]], met('COBALION')],
	['UnovaPledgeGrove', 'UnovaFloccesyTown', [15, 26], [[24, 0], [25, 0]], [[8, 19], [9, 19]], []],
	['UnovaAbundantShrine', 'UnovaRoute14', [31, 2], [[0, 22], [0, 23]], [[19, 10], [19, 11]], []],
	['UnovaLibertyCellar', 'UnovaLibertyLighthouse', [4, 10], [[5, 4], [5, 5]], [[9, 0]], []],
	['UnovaLibertyLighthouse', 'UnovaLibertyGarden', [4, 14], [[16, 7]], [[4, 11], [5, 11]], []],
];
const legendOf = file => Object.entries(Home.UNOVA_LEGENDS).find(([m]) => fileOf(m) === file)?.[1];
for (const [room, next, from, there, back, flags] of DOORS) {
	anew(flags); await enter(next, ...from); await go();
	if (room === 'UnovaTrialChamber') await press(9, 14, [], [[0, 1, 'up']]);
	const road = reach(...from), name = room.slice(5);
	A(there.every(([x, y]) => road.has(`${x},${y}`)), `${name}: the way in is reached from the road through ${next.slice(5)}`, there);
	const arrive = [];
	for (const [x, y] of there) {
		await enter(next, ...from); await go();
		const to = await through(x, y);
		if (typeof to === 'string') arrive.push(to);
		else { await enter(room, 1, 1); const d = world.current.map.warp_events[to.n]; arrive.push(`${fileOf(to.map)} ${d.x},${d.y}`); }
	}
	A(arrive.every(s => s.startsWith(room + ' ')), `${name}: ...and leads there`, arrive);
	const [x0, y0] = arrive[0].split(' ')[1].split(',').map(Number);
	await enter(room, x0, y0); await go();
	const inside = reach(x0, y0), e = legendOf(room);
	A(arrive.every(s => inside.has(s.split(' ')[1])) && back.every(([x, y]) => inside.has(`${x},${y}`)), `${name}: the way back is reached from where you come in`, [arrive, back]);
	if (e) A(beside(inside, e.x, e.y), `${name}: you can stand beside ${e.species.toUpperCase()}`);
	if (e) A(reach(x0, y0, (a, b) => a === e.x && b === e.y).size >= inside.size - 1, `${name}: ...and it cuts nothing off`);
	// every way out: its doors, its joins to other maps, its scenes that carry you off
	const doors = (world.current.map.warp_events || []).map(w => fileOf(w.dest_map));
	const carried = (world.current.map.coord_events || []).filter(c => /Leave/.test(c.script)).map(c => `${c.x},${c.y}`);
	const allowed = room === 'UnovaLibertyLighthouse' ? [next, 'UnovaLibertyCellar'] : [next];
	A(!(world.current.map.connections || []).length && doors.every(d => allowed.includes(d)) && carried.every(c => back.some(b => b.join() === c)), `${name}: and there is no other way out`, [doors, carried]);
	const home = [];
	for (const [x, y] of back) {
		await enter(room, x0, y0); await go();
		const to = await through(x, y);
		if (typeof to === 'string') home.push(to); else { await enter(next, ...from); await go(); const d = world.current.map.warp_events[to.n]; home.push(next === fileOf(to.map) ? `${next} ${d.x},${d.y}` : 'elsewhere: ' + to.map); }
	}
	A(home.every(s => s.startsWith(next + ' ')), `${name}: out again you are in ${next.slice(5)}`, home);
	await enter(next, ...home[0].split(' ')[1].split(',').map(Number)); await go();
	const on = reach(player.tx, player.ty);
	A(on.has(from.join()) && home.every(s => on.has(s.split(' ')[1])) && !world.current.map.coord_events.some(c => /^Un_To/.test(c.script || '') && home.includes(`${next} ${c.x},${c.y}`)), `${name}: ...on the road, and not on the way in again`, home);
}
// COBALION's way takes STRENGTH, as the cave always did: the boulder stands above the hole, and you can get behind it
{
	anew([]); await enter('UnovaMistraltonCave3F', 15, 22); await go();
	const r = reach(15, 22), rock = person('MISTRALTONCAVE3F_BOULDER_1') || items.fieldObjAt(15, 10);
	A(!r.has('5,1') && r.has('15,9') && !!rock && walk(15, 9, 'down')?.join() === '15,10' && walk(15, 10, 'down')?.join() === '15,11' && world.warpAt(15, 12), 'GuidanceChamber: shut off by the hole at first, with its boulder two pushes away', [r.has('5,1'), r.has('15,9'), !!rock]);
}
// the island: only the boat, both ways
{
	anew(['ENGINE_UNOVA_INSECTBADGE']); await enter('UnovaCasteliaCitySouth', 52, 16); await go(); await talk('CASTELIACITYSOUTH_SAILOR');
	A(here() === 'UnovaLibertyGarden 4,14', 'LIBERTY GARDEN: the boat takes you there', here());
	const isle = reach(4, 14); A(isle.has('16,7') && beside(isle, 3, 15) && !(world.current.map.connections || []).length && world.current.map.warp_events.length === 1, 'LIBERTY GARDEN: to the lighthouse, back to the SAILOR, and nowhere else');
	await talk('LIBERTY_SAILOR');
	A(here() === 'UnovaCasteliaCitySouth 51,16', '...and back to the pier', here());
	A(reach(51, 16).has('32,8') && world.isPassable(51, 16), '...from where CASTELIA is a walk away');
	anew([]); await enter('UnovaCasteliaCitySouth', 52, 16); await go(); await talk('CASTELIACITYSOUTH_SAILOR');
	A(here().startsWith('UnovaCasteliaCitySouth') && said.length, 'no boat before the INSECT BADGE, but the SAILOR has a word', [here(), said]);
}
// the three that need no new room
for (const [file, x, y, sp] of [['UnovaGiantChasmRooms', 7, 6, 'kyurem'], ['UnovaNimbasaParkRunway', 4, 24, 'meloetta'], ['UnovaTwistMountainGenesectRoom', 7, 6, 'genesect'], ['UnovaDragonspiralTowerRoof', 8, 15, 'reshiram'], ['UnovaDragonspiralTowerRoof', 8, 15, 'zekrom']]) {
	anew(['EVENT_UNOVA_OPENED_NIMBASA_RUNWAY', 'EVENT_UNOVA_NIMBASA_PARK_RUNWAY_CHEREN', 'EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER']); await enter(file, x, y); await go();
	const e = Home.unovaLegend(sp);
	A(beside(reach(x, y), e.x, e.y), `${sp.toUpperCase()}: you can stand beside it on ${file.slice(5)}`);
	// (it stops you, homeLegendAt: nothing may lie behind it)
	const all = reach(x, y), past = reach(x, y, (a, b) => a === e.x && b === e.y);
	A(past.size >= all.size - 1, `${sp.toUpperCase()}: ...and it cuts nothing off`, [...all].filter(k => !past.has(k)));
}

// ===== 2. shut until its scene =====
{
	const word = (m, x, y) => m.layout.map[y][x];
	for (const [file, doors] of [['UnovaVictoryRoadCave3F', [[9, 14]]], ['UnovaPinwheelForest', [[15, 5], [16, 5]]], ['UnovaMistraltonCave3F', [[5, 1]]]]) {
		const map = J(`maps/${file}_map.json`), m = { layout: J(`layouts/${map.layout}.json`) };
		A(doors.every(([x, y]) => { const w = map.warp_events.find(w => w.x === x && w.y === y); return w?.on?.length === 1 && w.on[0] !== word(m, x, y) && word(m, x, y) >= 1024; }), `${file.slice(5)}: as the map is drawn, its new door is a wall and leads nowhere`, doors.map(([x, y]) => word(m, x, y)));
	}
	anew(met('COBALION')); await enter('UnovaVictoryRoadCave3F', 9, 15); await go(); await press(9, 14, [], [[0, 1, 'up']]);
	A(world.isPassable(9, 14) && !!world.warpAt(9, 14) && flag('EVENT_UNOVA_LEGEND_TERRAKION'), 'VICTORY ROAD: the wall gives');
	await enter('UnovaRoute7House', 3, 5); await go(); await enter('UnovaVictoryRoadCave3F', 9, 15); await go();
	A(!!world.warpAt(9, 14), '...and is still open when you come back');
}

// ===== 3. the storm =====
{
	anew(['EVENT_UNOVA_SKYLA_RETURNED']); await enter('UnovaRoute7', 10, 6); await go();
	const row = (world.current.map.coord_events || []).filter(c => c.script === 'Un_StormFirstSight').map(c => `${c.x},${c.y}`);
	const free = reach(10, 6), round = reach(10, 6, (x, y) => row.includes(`${x},${y}`)), S_ = [...free].filter(k => +k.split(',')[1] > 24);
	A(row.length === 6 && S_.length > 100 && !S_.some(k => round.has(k)), 'ROUTE 7: from the TOWER to the S and back there is no way round the storm', [row.length, S_.length, S_.filter(k => round.has(k)).slice(0, 5)]);
	A(free.has('5,28'), "ROUTE 7: the house is on the road");
}

// ===== 4. our people are in nobody's way =====
for (const [file, who, x, y] of [['UnovaVictoryRoadCave3F', 'VICTORYROADCAVE3F_HIKER', 9, 16], ['UnovaPinwheelForest', 'PINWHEELFOREST_DEER_WOMAN', 37, 6], ['UnovaRoute7House', 'R7HOUSE_WOMAN', 3, 6]]) {
	anew(met('COBALION')); await enter(file, x, y); await go();
	const n = person(who), all = reach(x, y), past = reach(x, y, (a, b) => a === n?.tx && b === n?.ty);
	A(!!n && past.size === all.size - 1, `${who}: all the floor is still reached past them`, [all.size, past.size]);
	A(n && beside(past, n.tx, n.ty), '...and they can be spoken to');
	const signs = (world.current.map.bg_events || []).filter(b => b.script && b.type === 'sign');
	A(signs.every(b => !beside(all, b.x, b.y) || signs.some(c => c.script === b.script && beside(past, c.x, c.y))), '...and no sign is lost behind them');
}

// ===== 5. what the ground says =====
{
	const mapOf = file => J(`layouts/${J(`maps/${file}_map.json`).layout}.json`).map, at = (m, x, y) => m[y][x] & 0x3FF;
	// tall grass promises wild POKeMON, and these rooms have none
	for (const room of ['UnovaGuidanceChamber', 'UnovaTrialChamber', 'UnovaRuminationField', 'UnovaPledgeGrove', 'UnovaAbundantShrine', 'UnovaLibertyGarden', 'UnovaLibertyLighthouse', 'UnovaLibertyCellar']) {
		await enter(room, 1, 1); const L = world.current.layout, grass = [];
		for (let y = 0; y < L.height; y++) for (let x = 0; x < L.width; x++) if (world.isTallGrass(x, y)) grass.push(`${x},${y}`);
		A(!grass.length, `${room.slice(5)}: no tall grass where nothing lives in it`, [grass.length, grass.slice(0, 5)]);
	}
	// the shrine's fields after the rain: one wet square for each dry one, and none that lay there before
	const S_ = mapOf('UnovaAbundantShrine'), laid = J('scripts/UnovaAbundantShrine.json').Un_AbundantPlots.filter(o => o.op === 'changeblock'), before = new Set(S_.flat().map(w => w & 0x3FF)), wet = new Map();
	for (const o of laid) o.cells.forEach((w, i) => { const dry = at(S_, o.x + i % 2, o.y + (i >> 1)); wet.set(dry, (wet.get(dry) || new Set()).add(w & 0x3FF)); });
	A(laid.length === 8 && wet.size === 8 && [...wet.values()].every(s => s.size === 1 && !before.has([...s][0])), 'ABUNDANT SHRINE: the wet fields are the wet squares of the dry ones', [...wet].map(([d, s]) => [d, ...s]));
	for (const x of [10, 11]) { anew([]); await enter('UnovaAbundantShrine', x, 7); await go(); said.length = 0; await press(x, 5, [], [[0, 1, 'up']]); A(said.length && !world.isPassable(x, 5), `ABUNDANT SHRINE: the shrine answers from ${x},6`, said); }
	// the gap of ROUTE 14 has a sign beside it
	anew([]); await enter('UnovaRoute14', 31, 2); await go();
	const road = reach(31, 2);
	A(!world.isPassable(4, 24) && [[4, 23], [5, 24], [4, 25], [0, 22], [0, 23]].every(p => road.has(p.join())), 'ROUTE 14: the sign stands beside the way, not in it', [...road].filter(k => +k.split(',')[0] < 6 && +k.split(',')[1] > 19));
	said.length = 0; await press(4, 24, [], [[0, 1, 'up']]);
	A(said.join(' ').includes('ABUNDANT SHRINE'), 'and says where the gap leads', said);
	// the way out of RUMINATION FIELD is the path itself, not a gate
	const R = mapOf('UnovaRuminationField'), path = at(R, 7, 14);
	A([14, 15, 16, 17].every(y => at(R, 7, y) === path && at(R, 8, y) === path), 'RUMINATION FIELD: the earth path runs on to the way out', R.slice(14).map(r => r.slice(6, 10).map(w => w & 0x3FF)));
}

// ===== 6. this suite walks as the player does =====
{
	const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
	let steps = 0; const wrong = [];
	for (const [file, x0, y0] of [['UnovaMistraltonCave1F', 4, 3], ['UnovaMistraltonCave3F', 15, 22], ['UnovaVictoryRoadCave3F', 9, 15], ['UnovaRoute7', 10, 6], ['UnovaGuidanceChamber', 7, 12], ['UnovaPinwheelForest', 15, 7]]) {
		await enter(file, x0, y0); await go();
		for (const k of reach(x0, y0)) for (const dir of Object.keys(DIR)) {
			const [x, y] = k.split(',').map(Number), to = walk(x, y, dir), was = player.blocked;
			if (world.warpAt(x, y) || to && (to[0] < 0 || to[1] < 0 || to[0] >= world.current.layout.width || to[1] >= world.current.layout.height)) continue;
			player.setTile(x, y); player.surfing = false; player.blocked = null; player.moveOutcome = null; player.tryMove(dir); player.blocked = was;
			const went = player.moving ? [player.tx, player.ty] : null; steps++;
			if (String(went) !== String(to)) wrong.push([file, k, dir, to, went, player.moveOutcome]);
			player.moving = false;
		}
	}
	A(steps > 2000 && !wrong.length, 'every step this suite takes is one the player can take, and the other way round', [steps, wrong.length, wrong.slice(0, 6)]);
	await enter('UnovaMistraltonCave1F', 4, 3); await go();
	A(world.isPassable(4, 4) && !walk(4, 3, 'down'), 'MISTRALTON CAVE 1F: from (4,3) nobody steps down to (4,4), open as it is: there is an edge between them', walk(4, 3, 'down'));
}
finish('unova_legends_walk');
