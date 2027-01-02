// unova_legends_test.mjs — UNOVA's thirteen legendaries at home (ow_unova_legends.js, tools/unova_own_legends.py).
//   1. each has one home and no ring; the ladder still counts them
//   2. each is met in its own way, from its scene to the battle: its level, its moves, its flags
//   3. one step too early nothing happens, for each
//   4. a game closed anywhere in a scene: the POKeMON is still to be met
//   5. fled, lost to, fainted (and back after a HALL OF FAME), caught
//   6. a save that caught it in a ring: it is not met again, and what comes after it is open; one that fainted there: it is met
//   7. battles saved before the rings went, and GENESECT's old meeting: they load and end as they did
//   8. the two that roam: their roads, their skies, their wounds
//   9. COBALION's look, the log's hints, the boat, the people who know something
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/unova_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import {
	A, Badges, Dex, Features, Home, J, LEGENDARY_ENCOUNTERS, POSTGAME_LEGENDS, Postgame, S, SCRIPTS, Story, V, anew, battle, enter, fights, finish, flag, fromRing, go, legendariesHere,
	mon, next, odd, person, player, postgameLevel, press, realStart, reload, resumeSavedBattle, returnFaintedLegendaries, runScriptLabel, said, sleep, spy, standing, step, story, talk, team, world,
} from './unova_node_boot.mjs';

A(!S.loading && world.current?.name === 'UnovaNuvemaTown', 'the game boots in UNOVA', world.current?.name);
const { UNOVA_LEGENDS, UNOVA_ROAMERS, UNOVA_THIRTEEN, roadName, spent } = Home;
const THIRTEEN = ['victini', 'cobalion', 'terrakion', 'virizion', 'tornadus', 'thundurus', 'reshiram', 'zekrom', 'landorus', 'kyurem', 'keldeo', 'meloetta', 'genesect'];
const { hud } = await import('../ow_core.js');
const { arriveSky, resumeSky, setSky } = await import('../ow_weather.js'), { startLegendaryBattle } = await import('../ow_follower.js');
const row = Home.unovaLegend, X = s => s.toUpperCase();
const LEAGUE = 'EVENT_UNOVA_BEAT_POKEMON_LEAGUE', SKYLA = 'EVENT_UNOVA_SKYLA_RETURNED', STONES = 'EVENT_UNOVA_GOT_DRAGON_STONES', STORM = 'EVENT_UNOVA_STORM_SEEN';
const met = (...names) => names.map(n => 'EVENT_UNOVA_MET_' + X(n));
const INFER = 'ENGINE_UNOVA_POKEDEX', PASS = 'EVENT_UNOVA_GIVEN_NIMBASA_PARK_OUTSIDE_PASS';   // what opens the way to ROUTE 14, and to FLOCCESY (chokes.json)
const ROOF = 'EVENT_UNOVA_FINISHED_DRAGONSPIRAL_TOWER';
const heard = part => said.some(s => String(s).replace(/\s+/g, ' ').includes(part));

const roofAt = async (answer) => { await enter('UnovaDragonspiralTowerRoof', 8, 15); Story.setVar('VAR_SCENE_UnovaDragonspiralTowerRoof', 1); await go(); await step(8, 14, answer); };
const storm = async species => {
	await enter('UnovaRoute7', 16, 26); await go(); await step(16, 24);
	if (!flag(STORM)) return;
	await enter('UnovaRoute7House', 3, 5); await go();   // (on the roads from the next map on)
	const st = Features.roamState(); if (!st[species]?.map) return;
	st[species].map = 'UnovaRoute7'; localStorage.setItem('magepunk_roamers_v1', JSON.stringify(st));
	Features.startRoamerBattle(species); await go();
};
/** How each is met by a player who does what the place asks. `flags`: what the road has given by then. `early`: the same with
 *  something still missing. `at`: where its battle is met again. */
const WAYS = {
	victini: {
		at: ['UnovaLibertyCellar', 8, 3], flags: ['ENGINE_UNOVA_INSECTBADGE'], early: [],
		async play() { await enter('UnovaLibertyCellar', 9, 0); await go(); await step(9, 1); await press(4, 1); await press(0, 2); await press(9, 8); },
	},
	cobalion: { at: ['UnovaGuidanceChamber', 7, 12], flags: [], early: [], async play() { await enter('UnovaGuidanceChamber', 7, 12); await go(); await press(7, 3); } },
	terrakion: {
		at: ['UnovaTrialChamber', 5, 8], flags: met('cobalion'), early: [[]],
		async play() { await enter('UnovaVictoryRoadCave3F', 9, 15); await go(); await press(9, 14, [], [[0, 1, 'up']]); if (world.warpAt(9, 14)) { await enter('UnovaTrialChamber', 5, 8); await go(); await press(5, 3); } },
	},
	virizion: {
		at: ['UnovaRuminationField', 7, 14], flags: met('cobalion'), early: [[]],
		async play() { await enter('UnovaPinwheelForest', 15, 7); await go(); if (!world.warpAt(15, 5)) return; await enter('UnovaRuminationField', 7, 15); await go(); await step(7, 15); await step(7, 13); await step(7, 9); },
	},
	keldeo: {
		at: ['UnovaPledgeGrove', 8, 17], flags: met('cobalion', 'terrakion', 'virizion'), early: [met('cobalion', 'terrakion'), met('cobalion', 'virizion'), met('terrakion', 'virizion')],
		async play() { await enter('UnovaPledgeGrove', 8, 17); await go(); await press(8, 5); await step(8, 11); },
	},
	tornadus: { roams: true, flags: [SKYLA], early: [[]], play: () => storm('tornadus') },
	thundurus: { roams: true, flags: [SKYLA], early: [[]], play: () => storm('thundurus') },
	landorus: {
		at: ['UnovaAbundantShrine', 17, 10], flags: met('tornadus', 'thundurus'), early: [met('tornadus'), met('thundurus'), []],
		async play() { await enter('UnovaAbundantShrine', 17, 10); await go(); await press(11, 5); },
	},
	reshiram: {
		at: ['UnovaDragonspiralTowerRoof', 8, 7], flags: [LEAGUE, STONES, ROOF], early: [[LEAGUE, ROOF]],
		async play() { await roofAt(['z']); if (standing().includes('reshiram')) await press(8, 4); },
	},
	zekrom: {
		at: ['UnovaDragonspiralTowerRoof', 8, 7], flags: [LEAGUE, STONES, ROOF], early: [[LEAGUE, ROOF]],
		async play() { await roofAt(['ArrowDown', 'z']); if (standing().includes('zekrom')) await press(9, 4); },
	},
	kyurem: {
		at: ['UnovaGiantChasmRooms', 7, 6], flags: [LEAGUE], early: [[]],
		async play() { await enter('UnovaGiantChasmB1F', 5, 35); await go(); await enter('UnovaGiantChasmRooms', 7, 6); await go(); if (standing().length) await press(7, 4); },
	},
	meloetta: {
		at: ['UnovaNimbasaParkRunway', 4, 7], flags: ['EVENT_UNOVA_OPENED_NIMBASA_RUNWAY', 'EVENT_UNOVA_NIMBASA_PARK_RUNWAY_CHEREN', 'EVENT_UNOVA_NIMBASA_PARK_GRUNTS'],
		early: [], async play({ without = '' } = {}) {
			await enter('UnovaNacreneCafe', 5, 6); await go(); await talk('NACRENECAFE_MUSICIAN');
			for (const [f, who, x, y] of [['UnovaStriatonCity', 'STRIATONCITY_LASS', 37, 21], ['UnovaCasteliaCityNorth', 'CASTELIACITYNORTH_LASS2', 22, 21], ['UnovaNimbasaCity', 'NIMBASACITY_LASS', 25, 25]]) if (f !== without) { await enter(f, x, y); await go(); await talk(who); }
			await enter('UnovaNacreneCafe', 5, 6); await go(); await talk('NACRENECAFE_MUSICIAN');
			await enter('UnovaNimbasaParkRunway', 4, 24); await go(); if (standing().length) await press(4, 3);
		},
	},
	genesect: { at: ['UnovaTwistMountainGenesectRoom', 7, 6], flags: [LEAGUE, 'EVENT_UNOVA_OPENED_TWIST_MOUNTAIN'], early: [], async play() { await enter('UnovaTwistMountainGenesectRoom', 7, 6); await go(); await press(7, 3, ['z']); } },
};
/** meet it again where it stands: one line, then the battle */
const again = async species => {
	const way = WAYS[species];
	if (way.roams) { await storm(species); return; }
	await enter(...way.at); await go(); said.length = fights.length = 0;
	if (standing().includes(species)) await press(row(species).x, row(species).y);
};
const fought = species => fights.some(f => f.species === species);

// ===== 1. one home each =====
{
	A(UNOVA_THIRTEEN.length === 13 && THIRTEEN.every(row), 'thirteen rows, one for each', UNOVA_THIRTEEN.map(e => e.species));
	const all = Object.entries(LEGENDARY_ENCOUNTERS).flatMap(([map, v]) => [v].flat().map(e => [e.species, map]));
	const places = s => [...all.filter(([sp]) => sp === s).map(([, m]) => m), ...Object.keys(Features.ROAMERS).filter(k => k === s).map(() => 'roams')];
	A(THIRTEEN.every(s => places(s).length === 1 && (/^MAP_UNOVA_/.test(places(s)[0]) || places(s)[0] === 'roams')), 'each has one place, in UNOVA', THIRTEEN.map(s => [s, places(s)]));
	A(Object.values(POSTGAME_LEGENDS).flat().every(e => !THIRTEEN.includes(e.species)) && Object.keys(POSTGAME_LEGENDS).length === 31, 'and none a ring; the other 31 rings stay', Object.keys(POSTGAME_LEGENDS).length);
	const scripted = Object.entries(SCRIPTS).flatMap(([f, s]) => Object.values(s).flat().filter(o => o?.op === 'wildbattle' && THIRTEEN.some(t => 'SPECIES_' + X(t) === o.species)).map(() => f));
	const story_ = ['UnovaChampionsRoom', 'UnovaDragonspiralTower', 'UnovaTwistMountainGenesectRoom'];
	A(scripted.every(f => story_.some(s => f.startsWith(s))), "no map script has a wild battle with one of them, but the story's GENESECTs", scripted);
	const wild = JSON.stringify(Object.values((await import('../ow_core.js')).world.wild || {}));
	A(!THIRTEEN.some(t => wild.includes('SPECIES_' + X(t))), 'nor does any grass');
	const roster = Postgame.legendRoster();
	A(THIRTEEN.every(s => roster.filter(r => r === s).length === 1), 'the ladder counts each of them once', THIRTEEN.filter(s => roster.filter(r => r === s).length !== 1));
	A(UNOVA_THIRTEEN.every(e => e.flag === 'legend_caught_' + e.species && e.met && e.ko && e.moves.length === 4 && e.moves.every(m => battle.data.moves[m])), "each keeps its ring's own flag, and has four moves the game knows");
}

// ===== 3. one step too early (first: a square that a scene has opened stays open in the loaded map) =====
for (const species of THIRTEEN) for (const flags of WAYS[species].early) {
	anew(flags); await WAYS[species].play();
	A(!fought(species) && !standing().includes(species) && !Features.roamState()[species] && !flag(row(species).met) && !(row(species).shown && flag(row(species).shown)), `${X(species)}: not yet, with only [${flags.map(f => f.replace(/EVENT_UNOVA_|ENGINE_UNOVA_/, '')).join(', ')}]`, [fights, standing()]);
}
{
	anew([]); await enter('UnovaLibertyCellar', 9, 0); await go(); await press(4, 1); await press(5, 1); await press(0, 2); await press(0, 3);
	A(!fights.length && !standing().length, 'VICTINI: the same places looked in again are not a third place', said);
	await enter('UnovaLibertyLighthouse', 5, 5); await enter('UnovaLibertyCellar', 9, 0); await go(); await press(9, 8);
	A(!fights.length, 'VICTINI: out of the room and back, it hides anew');
	await press(0, 2); await press(5, 1);
	A(fought('victini'), '...and the third place is the right one, whichever it is', said);
	for (const without of ['UnovaStriatonCity', 'UnovaCasteliaCityNorth', 'UnovaNimbasaCity']) { anew(WAYS.meloetta.flags); await WAYS.meloetta.play({ without }); A(!fights.length && !flag('EVENT_UNOVA_SONG_WHOLE') && !standing().length, `MELOETTA: not without the bar from ${without.slice(5)}`); }
	anew(WAYS.meloetta.flags.slice(0, 0)); Story.setFlag('EVENT_UNOVA_SONG_WHOLE'); await enter('UnovaNimbasaParkRunway', 4, 24); await go();
	A(!standing().length && !!person('NIMBASAPARKRUNWAY_CHEREN') && !flag(row('meloetta').shown), 'MELOETTA: not on the stage while CHEREN is held there', [standing(), S.lastScriptLabel]);
	anew(WAYS.reshiram.flags); await roofAt(['x']);
	A(!standing().length && said.length, 'the roof: B is no answer', said); await step(9, 14, ['z']); A(standing().join() === 'reshiram', '...and you are asked again', standing());
	await step(8, 14); A(standing().join() === 'reshiram' && !flag(row('zekrom').shown), 'ZEKROM does not come while RESHIRAM still stands there');
	next.result = 'victory'; await press(8, 4); next.result = 'escaped'; said.length = 0; await step(8, 14);
	A(standing().join() === 'zekrom' && !heard('which would you keep'), 'ZEKROM comes when RESHIRAM is settled, and asks nothing', [standing(), said]);
	returnFaintedLegendaries(); A(standing().join() === 'reshiram,zekrom', 'after a HALL OF FAME both can stand there', standing());
	fights.length = 0; await press(9, 4); await press(8, 4); A(fights.map(f => f.species).join() === 'zekrom,reshiram', '...and each answers for itself when you face it', fights.map(f => f.species));
	anew(WAYS.virizion.flags); await enter('UnovaRuminationField', 7, 15); await go(); await step(7, 9, ['x']);
	A(!fights.length && !standing().length, 'VIRIZION: you may say no'); await step(6, 8); A(fought('virizion'), '...and are asked again on the next step');
}

// ===== 2, 5. the meetings, and every end of a battle =====
for (const species of THIRTEEN) {
	const way = WAYS[species], e = row(species), N = X(species);
	anew(way.flags);
	await way.play();
	const f = fights.find(b => b.species === species), before = f && JSON.parse(f.state).flags;
	A(f && f.level === postgameLevel(e.over) && f.level === 90 + (['reshiram', 'zekrom'].includes(species) ? 2 : 1) && JSON.stringify(f.opts.moves) === JSON.stringify(e.moves), `${N}: met, at ${e.over} above your strongest, with its own moves`, [fights.map(b => [b.species, b.level, b.opts]), said.slice(-3)]);
	A(f && (way.roams ? f.end.kind === 'roamer' && f.end.roamer === species : f.end.kind === 'legendary' && f.end.flag === e.flag && f.end.ko === e.ko), `${N}: a reload would take the battle up as its own`, f?.end);
	A(before && before[e.met] && (!e.shown || before[e.shown]) && !before[e.flag] && !before[e.ko], `${N}: it has shown itself and is met before the battle, and nothing else is decided`);
	// fled
	A(!spent(e) && (way.roams || standing().includes(species)), `${N}: fled from, it stays`);
	if (!way.roams) A(player.blocked(e.x, e.y), `${N}: ...and you do not walk through it`);
	said.length = fights.length = 0;
	await again(species);
	A(fought(species) && (way.roams || said.length === 1), `${N}: ...and is met again, with a word and no second scene`, [fights.length, said]);
	// lost
	next.result = 'defeat'; fights.length = 0; await again(species); next.result = 'escaped';
	A(!spent(e) && fights.length === 1, `${N}: lost to, it stays too`);
	// fainted
	next.result = 'victory'; await again(species); next.result = 'escaped';
	A(spent(e) && flag(e.flag) && flag(e.ko) && !Dex.isCaught(species), `${N}: fainted, it is gone`);
	A(/back after your next HALL OF FAME/.test(hud.textContent), `${N}: ...and the game says when it comes back`, String(hud.textContent));
	if (!way.roams) A(!player.blocked(e.x, e.y) || !world.isPassable(e.x, e.y), `${N}: ...and its square is free`);
	fights.length = 0; await again(species); await way.play();
	A(!fought(species) && !standing().includes(species), `${N}: ...and no scene brings it back`, fights.map(b => b.species));
	const back = returnFaintedLegendaries();
	A(back.filter(b => b === species).length === 1 && !spent(e) && !flag(e.ko), `${N}: the next HALL OF FAME does`, back);
	fights.length = 0; await again(species);
	A(fought(species), `${N}: ...where it was`, [world.current.name, standing(), Features.roamState()]);
	// caught
	next.result = 'caught'; await again(species); next.result = 'escaped';
	A(spent(e) && Dex.isCaught(species) && S.party.some(m => m.speciesId === species) && flag(e.flag), `${N}: caught, it is yours`);
	fights.length = 0; const none = returnFaintedLegendaries(); await again(species); await way.play();
	A(!none.includes(species) && !fought(species) && !standing().includes(species), `${N}: ...and never met again, not after a HALL OF FAME either`, [none, fights.map(b => b.species)]);
}

// ===== 4. the game closed anywhere in a scene =====
for (const species of THIRTEEN) {
	const way = WAYS[species];
	anew(way.flags); spy.states = [];
	const at0 = localStorage.getItem('magepunk_story');
	await way.play();
	const states = [...new Set([at0, ...spy.states])]; spy.states = null;
	const lost = [], twice = [];
	for (const [i, text] of states.entries()) {
		localStorage.removeItem('magepunk_roamers_v1'); story(text); fights.length = 0;
		const shown = row(species).shown && flag(row(species).shown);
		if (shown || flag(row(species).met)) await again(species);
		else await way.play();
		if (!fought(species)) lost.push([i, world.current.name, S.lastScriptLabel, said.at(-1)]);
		if (shown && said.length > 1) twice.push([i, said]);
	}
	A(states.length > 1 && !lost.length && !twice.length, `${X(species)}: closed after any of the ${states.length} steps that are saved, it is still met, and nothing is told twice`, [lost, twice]);
}

// ===== 6. saves from the time of the rings =====
{
	for (const species of THIRTEEN) {
		anew([...WAYS[species].flags, ...fromRing(species)], { caught: [species] });
		await WAYS[species].play();
		A(!fought(species) && !standing().includes(species) && !Features.roamState()[species] && !(row(species).shown && flag(row(species).shown)) && Postgame.legendStats().caught >= 1, `${X(species)} caught in a ring: no scene, nobody on the square`, [fights.map(f => f.species), standing(), said.slice(-2)]);
	}
	for (const species of THIRTEEN) {
		anew([...WAYS[species].flags, ...fromRing(species)]);   // its flag is set and nothing caught
		await WAYS[species].play();
		A(fought(species), `${X(species)} driven off in a ring, not caught: met at home`, [said.slice(-3), standing()]);
	}
	anew(fromRing('cobalion'), { caught: ['cobalion'] }); await WAYS.terrakion.play(); A(fought('terrakion'), 'COBALION from a ring opens the way to TERRAKION');
	anew(fromRing('cobalion'), { caught: ['cobalion'] }); await WAYS.virizion.play(); A(fought('virizion'), '...and to VIRIZION');
	const three = ['cobalion', 'terrakion', 'virizion']; anew(fromRing(...three), { caught: three }); await WAYS.keldeo.play(); A(fought('keldeo'), 'all three from rings open KELDEO\'s');
	anew([SKYLA, ...fromRing('tornadus', 'thundurus')], { caught: ['tornadus', 'thundurus'] }); await WAYS.landorus.play(); A(fought('landorus'), "both brothers from rings open LANDORUS's");
	await enter('UnovaRoute7', 16, 26); const sky = S.sky; await go(); await step(16, 24); A(!flag(STORM) && sky !== 'RAIN_THUNDERSTORM', '...and there is no storm on ROUTE 7', [sky, said]);
	anew([SKYLA, ...fromRing('tornadus')], { caught: ['tornadus'] }); await enter('UnovaRoute7', 16, 26); await go(); await step(16, 24); await enter('UnovaRoute7House', 3, 5);
	A(flag(STORM) && Object.keys(Features.roamState()).filter(k => UNOVA_ROAMERS[k]).join() === 'thundurus', 'one brother from a ring: the other still has his storm, and only he roams', Object.keys(Features.roamState()));
	for (const [had, other] of [['reshiram', 'zekrom'], ['zekrom', 'reshiram']]) {
		anew([LEAGUE, STONES, ROOF, ...fromRing(had)], { caught: [had] }); await roofAt([]);
		A(standing().join() === other && !heard('which would you keep'), `${X(had)} from a ring: ${X(other)} comes and asks nothing`, [standing(), said]);
	}
	anew([LEAGUE, ROOF, ...fromRing('reshiram', 'zekrom')], { caught: ['reshiram', 'zekrom'] }); await enter('UnovaNacreneMuseum', 7, 8); await go(); await talk('NACRENEMUSEUM_LENORA', ['x', 'x', 'x']);
	A(!flag(STONES), 'both dragons from rings: LENORA keeps her stones', said);
}

// ===== 7. battles saved before =====
{
	const save = (map, species, end, more = {}) => localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'old' + Math.random(), map, end, snap: { foe: mon(species, 92), isTrainer: false }, ...more }));
	const KEY = Object.values(localStorage.getItem('magepunk_battle_v1') || '') && 'magepunk_battle_v1';
	A(!!KEY, 'the place a battle is saved');
	const RINGS = { victini: 'TinTower_6F', kyurem: 'IcePath_1F', tornadus: 'VictoryRoad_B2F', genesect: 'SafariZone_South', reshiram: 'MtEmber_Exterior', meloetta: 'FieryPath', cobalion: 'SilverCave_Outside' };
	for (const [species, map] of Object.entries(RINGS)) for (const result of ['caught', 'victory', 'escaped']) {
		anew(WAYS[species].flags);
		save(map, species, { kind: 'legendary', species, flag: 'legend_caught_' + species });
		next.result = result; const took = resumeSavedBattle(); await go(); next.result = 'escaped';
		const f = fights[0];
		const right = result === 'caught' ? Dex.isCaught(species) && flag('legend_caught_' + species) && spent(row(species)) : result === 'victory' ? flag('legend_caught_' + species) && !spent(row(species)) : !flag('legend_caught_' + species);
		A(took && f?.species === species && f.opts.restore?.foe.level === 92 && right, `a battle in ${X(species)}'s ring, saved before: it goes on, and ends (${result})`, [took, f?.species, right]);
	}
	// a page closed in the rain of a road: with the brother still there it rains again; with nobody there it does not
	for (const k of ['tornadus', 'thundurus']) {
		anew([STORM]); await enter('UnovaRoute12', 5, 5); await go();
		localStorage.setItem('magepunk_roamers_v1', JSON.stringify({ [k]: { map: 'UnovaRoute12' } })); arriveSky(); resumeSky({ map: 'UnovaRoute12', sky: 'SUNNY' });
		A(Features.roamerHere() === k && S.sky === UNOVA_ROAMERS[k].sky, `closed on ${X(k)}'s road and opened again: he is there, and so is his sky`, [Features.roamerHere(), S.sky]);
	}
	anew([]);
	for (const [name, x, y, sky] of [['UnovaRoute7', 16, 26, undefined], ['UnovaNuvemaTown', 9, 9, 'RAIN']]) {
		await enter(name, x, y); await go(); const fine = S.sky; resumeSky({ map: name, sky: 'RAIN' });
		A(fine !== 'RAIN' && S.sky === (sky || fine), `${name}: closed in the rain, ${sky ? 'it still rains there' : 'the rain has gone on with him'}`, [fine, S.sky]);
	}
	setSky(null);
	// a battle at home, taken up after a reload and won: it is over the same way as without the reload
	for (const species of ['cobalion', 'kyurem']) {
		anew(WAYS[species].flags); const e = row(species); hud.textContent = '';
		save(world.current.name, species, { kind: 'legendary', species, flag: e.flag, ko: e.ko });
		next.result = 'victory'; const took = resumeSavedBattle(); await go(); next.result = 'escaped';
		A(took && spent(e) && flag(e.ko) && /back after your next HALL OF FAME/.test(hud.textContent), `${X(species)}'s battle at home, taken up after a reload and won: gone until a HALL OF FAME, and it says so`, [took, spent(e), String(hud.textContent)]);
	}
	// GENESECT's old meeting: the script itself must be what it was, or the battle would go on at the wrong place in it
	const OLD = [{ op: 'faceplayer' }, { op: 'msg', text: 'Un_Text_TwistMountainGenesectText' }, { op: 'wait', frames: 30 }, { op: 'wildbattle', species: 'SPECIES_GENESECT', level: 60 }, { op: 'hideobj', who: 'TWISTMOUNTAINGENESECTROOM_GENESECT' }, { op: 'return' }];
	A(JSON.stringify(SCRIPTS.UnovaTwistMountainGenesectRoom.Un_TwistMountainGenesectScript) === JSON.stringify(OLD), "GENESECT's old script is kept op for op");
	for (const result of ['caught', 'victory', 'escaped']) {
		anew(WAYS.genesect.flags); await enter('UnovaTwistMountainGenesectRoom', 7, 4); await go();
		save('UnovaTwistMountainGenesectRoom', 'genesect', { kind: 'static', map: 'UnovaTwistMountainGenesectRoom', frames: [{ label: 'Un_TwistMountainGenesectScript', i: 4 }], obj: null });
		next.result = result; const took = resumeSavedBattle(); const over = await go(); next.result = 'escaped';
		A(took && over && flag('EVENT_UNOVA_TWIST_MOUNTAIN_GENESECT') && Dex.isCaught('genesect') === (result === 'caught') && spent(row('genesect')) === (result === 'caught'), `GENESECT's battle saved before: it goes on and ends (${result})`, [took, over, spent(row('genesect'))]);
		fights.length = 0; await WAYS.genesect.play();
		A(fought('genesect') === (result !== 'caught'), result === 'caught' ? '...and it is not met again' : '...and whoever lost it that way meets it again', fights.map(f => f.species));
	}
	anew([...WAYS.genesect.flags, 'EVENT_UNOVA_TWIST_MOUNTAIN_GENESECT'], { caught: ['genesect'] }); await WAYS.genesect.play();
	A(!fights.length && !standing().length && Dex.isCaught('genesect'), 'a GENESECT caught in TWIST MOUNTAIN before the rings went: it is caught');
	// the real battle: the moves it starts with, and the same after a reload
	for (const e of UNOVA_THIRTEEN) {
		battle.active = null; S.party = team(); await realStart(S.party, e.species, postgameLevel(e.over), () => {}, null, { moves: e.moves, ...(UNOVA_ROAMERS[e.species] ? { roamer: { hp: null, status: null } } : {}) });
		const foe = battle.active?.foe, had = foe?.moves.map(m => m.id).join(), pp = foe?.moves.every(m => m.pp > 0);
		const snap = JSON.parse(JSON.stringify(battle.snapshot())); battle.active = null;
		await realStart(S.party, e.species, 1, () => {}, null, { restore: snap, roamer: snap?.roamer });
		const after = battle.active?.foe.moves.map(m => m.id).join(), roams = !UNOVA_ROAMERS[e.species] || !!battle.active?.roamer;
		battle.active = null;
		if (had !== e.moves.join() || after !== had || !pp || !roams) A(false, `${X(e.species)}: its four moves in the real battle, and after a reload`, [had, after, roams]);
	}
	A(battle.active === null, 'the thirteen in the real battle: their own four moves, and the same after a reload; the two that roam still bolt');
	S.party = [mon('snorlax', 5), mon('gengar', 100)]; const high = [postgameLevel(1), postgameLevel(2)]; S.party = [mon('snorlax', Badges.MAX_LEVEL)];
	A(high.join() === '101,102' && [1, 2].every(n => postgameLevel(n) === Badges.MAX_LEVEL), 'the levels follow your strongest, wherever it stands in the team, as far as levels go', [high, postgameLevel(1), postgameLevel(2), Badges.MAX_LEVEL]);
}

// ===== 8. the two that roam =====
{
	const ROADS = ['UnovaRoute6', 'UnovaRoute7', 'UnovaRoute7North', 'UnovaRoute12', 'UnovaRoute14'], LATER = ['UnovaRoute8', 'UnovaRoute9', 'UnovaRoute11'];
	const away = () => world.load('UnovaNuvemaTown');   // (on a road of theirs, the one who is there stays)
	await away();
	const been = async n => { const s = new Set(); for (let i = 0; i < n; i++) { Features.roamersOnMapChange(); for (const k of ['tornadus', 'thundurus']) if (Features.roamState()[k]) s.add(Features.roamState()[k].map); } return [...s].sort().join(); };
	anew([]); Features.roamersOnMapChange(); A(!Features.roamState().tornadus, 'nobody roams UNOVA before the storm');
	anew([STORM]); A(await been(400) === ROADS.sort().join(), 'after it they are on the five roads you have been let onto', await been(1));
	Story.setFlag(ROOF); A(await been(600) === [...ROADS, ...LATER].sort().join(), "...and on three more once DRAGONSPIRAL TOWER is behind you", await been(1));
	// where the log says one is, he still is when you come; and never both on one road, which the log could not tell apart
	const at = k => roadName(Features.roamState()[k].map), change = async name => { await world.load(name); Features.roamersOnMapChange(); };
	let there = 0, moved = 0, together = 0;
	for (let i = 0; i < 150; i++) {
		await change('UnovaNuvemaTown'); together += at('tornadus') === at('thundurus');
		const k = i % 2 ? 'tornadus' : 'thundurus', map = Features.roamState()[k].map, road = at(k);
		if (!Home.legendHint(k).includes(`${X(k)} is over ${road}.`)) A(false, 'the log names his road', Home.legendHint(k));
		await change(map); there += Features.roamerHere() === k; together += at('tornadus') === at('thundurus');
		await change('UnovaNuvemaTown'); moved += Features.roamState()[k].map !== map;
	}
	A(there === 150, 'you go to the road the log names, and he is there', there);
	A(moved > 80, '...and has moved on once you have been elsewhere', moved);
	A(together === 0, 'the two are never on one road', together);
	localStorage.setItem('magepunk_roamers_v1', JSON.stringify({ tornadus: { map: 'UnovaRoute7' }, thundurus: { map: 'UnovaRoute7North' } })); await change('UnovaRoute7North');
	A(Features.roamerHere() === 'thundurus' && at('tornadus') !== 'ROUTE 7', 'a save with both on ROUTE 7: one of them leaves it', Features.roamState());
	await away();
	for (const k of ['tornadus', 'thundurus']) {
		anew([STORM]); const other = k === 'tornadus' ? 'thundurus' : 'tornadus', real = Math.random;
		localStorage.setItem('magepunk_roamers_v1', JSON.stringify({ [k]: { map: 'UnovaRoute12', hp: 40, status: 'par', seen: true }, [other]: { down: true } }));
		try { Math.random = () => 0.7; await enter('UnovaRoute12', 5, 5); } finally { Math.random = real; }   // (the fourth of five roads: ROUTE 12 again)
		A(Features.roamerHere() === k && S.sky === UNOVA_ROAMERS[k].sky, `${X(k)} has its own sky with it`, [S.sky, Features.roamState()]);
		Features.startRoamerBattle(k); await sleep(5); A(fights[0]?.opts.roamer.hp === 40 && fights[0].opts.roamer.status === 'par' && fights[0].level === 91, '...and its wounds', fights[0]?.opts);
	}
	anew([STORM, ...fromRing('tornadus')], { caught: ['tornadus'] }); localStorage.setItem('magepunk_roamers_v1', JSON.stringify({ tornadus: { map: 'UnovaRoute7' } })); await world.load('UnovaRoute7');
	A(Features.roamerHere() === null, 'one that is caught is on no road, whatever was written down');
}

// ===== 8b. the weather one of them brings goes with it =====
{
	const own = () => String(world.current.map.weather).replace('WEATHER_', '');
	for (const species of ['zekrom', 'kyurem']) for (const result of ['caught', 'victory', 'escaped']) for (const again of [false, true]) {
		anew(WAYS[species].flags); await WAYS[species].play(); const e = row(species); Story.setFlag(e.shown);
		await enter(world.current.name, player.tx, player.ty); await go(); const before = S.sky; fights.length = 0; next.result = result;
		if (again) { localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'sky' + Math.random(), map: world.current.name, end: { kind: 'legendary', species, flag: e.flag, ko: e.ko }, snap: { foe: mon(species, 92), isTrainer: false } })); resumeSavedBattle(); }
		else startLegendaryBattle(e, { quiet: true });
		await go(); next.result = 'escaped';
		A(before === e.sky && fights.length === 1 && S.sky === (result === 'escaped' ? e.sky : own()), `${X(species)} ${result}${again ? ', after a reload' : ''}: ${result === 'escaped' ? 'its weather stays with it' : 'its weather is over at once'}`, [before, S.sky, own(), fights.length]);
	}
	anew(WAYS.zekrom.flags); await WAYS.zekrom.play(); Story.setFlag(row('zekrom').shown); await enter('UnovaDragonspiralTowerRoof', 8, 15); await go();
	next.result = 'victory'; startLegendaryBattle(row('reshiram'), { quiet: true }); await go();
	A(S.sky === 'RAIN_THUNDERSTORM', 'RESHIRAM beaten beside ZEKROM: the storm is not its own, and stays', S.sky);
	for (const result of ['victory', 'escaped']) {
		anew([STORM]); await enter('UnovaRoute12', 5, 5); localStorage.setItem('magepunk_roamers_v1', JSON.stringify({ thundurus: { map: 'UnovaRoute12' } })); arriveSky(); resumeSky(null);
		next.result = result; Features.startRoamerBattle('thundurus'); await go();
		A(S.sky === (result === 'victory' ? own() : 'RAIN_THUNDERSTORM'), `THUNDURUS ${result} on ROUTE 12: ${result === 'victory' ? 'the sky clears' : 'it still thunders'}`, S.sky);
	}
	next.result = 'escaped';
}

// ===== 9. COBALION's look, the hints, the boat, the people =====
{
	const lead = () => S.party[0];
	for (const [what, hurt, no] of [['hurt', () => { lead().curHP--; }, true], ['ill', () => { lead().status = 'par'; }, true], ['whole', () => {}, false], ['down, and the next one whole', () => { lead().curHP = 0; }, false], ['down, and the next one hurt', () => { lead().curHP = 0; S.party[1].curHP--; }, true], ['behind an EGG', () => { S.party.unshift({ speciesId: 'togepi', egg: true, level: 1, curHP: 5, maxHP: 9 }); }, false]]) {
		anew([]); hurt(); await WAYS.cobalion.play();
		A(fought('cobalion') === !no && flag(row('cobalion').met) === !no && (!no || heard('will not raise its horn')), `COBALION and a leader who is ${what}: ${no ? 'no battle' : 'a battle'}`, [fights.length, said]);
	}
	const hints = () => Home.openHints().join(' | ');
	anew([]); A(hints() === '', 'a player who has just come ashore gets no hint', hints());
	for (const [flags, part] of [[['ENGINE_UNOVA_INSECTBADGE'], 'SAILOR'], [['ENGINE_UNOVA_BASICBADGE'], 'GUITARIST'], [[SKYLA], 'storm hangs over ROUTE 7'], [[SKYLA], 'MISTRALTON CAVE'], [met('cobalion').concat('ENGINE_UNOVA_BASICBADGE'), 'PINWHEEL FOREST'],
		[met('cobalion').concat('ENGINE_UNOVA_LEGENDBADGE'), 'VICTORY ROAD'], [met('cobalion', 'terrakion', 'virizion').concat(PASS), 'FLOCCESY'], [met('tornadus', 'thundurus').concat(INFER), 'ROUTE 14'], [[LEAGUE], 'LENORA'], [[LEAGUE, STONES], 'DRAGONSPIRAL'], [[LEAGUE], 'LACUNOSA'], [['EVENT_UNOVA_OPENED_TWIST_MOUNTAIN'], 'TWIST MOUNTAIN']]) {
		anew(flags); if (!hints().includes(part)) A(false, `the log leads to ${part}`, hints());
	}
	// catches in HOOPA's rings come before UNOVA's road does: no line names a place the road does not reach yet
	anew([STORM, ...fromRing('tornadus', 'thundurus')], { caught: ['tornadus', 'thundurus'] }); A(!hints().includes('ROUTE 14'), 'both brothers from rings: not a word of ROUTE 14 before the way there is open', hints());
	Story.setFlag(INFER); A(hints().includes('ROUTE 14'), '...and then there is', hints());
	anew(fromRing('cobalion', 'terrakion', 'virizion'), { caught: ['cobalion', 'terrakion', 'virizion'] }); A(!hints().includes('FLOCCESY'), 'the three from rings: not a word of FLOCCESY before the way there is open', hints());
	Story.setFlag(PASS); A(hints().includes('FLOCCESY'), '...and then there is', hints());
	anew([LEAGUE, SKYLA, 'ENGINE_UNOVA_INSECTBADGE', 'ENGINE_UNOVA_BASICBADGE', 'ENGINE_UNOVA_LEGENDBADGE', 'EVENT_UNOVA_OPENED_TWIST_MOUNTAIN', ...fromRing(...THIRTEEN)], { caught: THIRTEEN });
	for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
	A(hints() === '' && Home.unovaLegendsCaught() === 13 && Postgame.postgameLog().some(r => /LEGENDS OF UNOVA . 13\/13/.test(r.label) && r.state === 'done'), 'the log leads to each, and to none that is caught', [hints(), Home.unovaLegendsCaught()]);
	// nobody speaks in compass letters (N is somebody here): not our lines, not the rows', not the log's
	const LETTER = /\b(?:in the|to the|north|the|goes|lives|it|of|,) [NESW]\b(?! (?:opened|had|has|was|is|went|told|said))|\b[ESW] (?:of|end|side|pier)\b|\bN of\b/, ours = Object.entries(J('strings/UnovaRoute7House.json')).concat(...['UnovaRoute7', 'UnovaAldersHouse', 'UnovaMistraltonCave3F', 'UnovaPinwheelForest', 'UnovaVictoryRoadCave3F', 'UnovaAbundantShrine', 'UnovaRoute14', 'UnovaPledgeGrove', 'UnovaLibertyGarden', 'UnovaCasteliaCitySouth'].map(f => Object.entries(J(`strings/${f}.json`))));
	anew([LEAGUE, SKYLA, INFER, PASS, 'ENGINE_UNOVA_INSECTBADGE', 'ENGINE_UNOVA_BASICBADGE', 'ENGINE_UNOVA_LEGENDBADGE', 'EVENT_UNOVA_OPENED_TWIST_MOUNTAIN', ...met('cobalion', 'terrakion', 'virizion', 'tornadus', 'thundurus')]);
	const letters = [...ours, ['the log', hints()], ...UNOVA_THIRTEEN.map(e => [e.species, JSON.stringify(e)])].filter(([, t]) => LETTER.test(String(t).replace(/\s+/g, ' ')));
	A(ours.length > 60 && !letters.length, 'places are told in words, not in compass letters', letters);
	const alder = ours.find(([k]) => k === 'Un_Text_AlderKeldeoText')?.[1];
	A(alder && !/night/.test(alder), 'ALDER names no hour: KELDEO practises at every one', alder);
	// KELDEO stands on the grass before its ring: the word at a second meeting says so
	const kel = row('keldeo'); await enter('UnovaPledgeGrove', 8, 17);
	A(!/(?:in|inside) the ring/.test(JSON.stringify(kel)), 'KELDEO is not said to be in the ring: its square is on the grass beside it', [kel.x, kel.y, world.metatileAt?.(kel.x, kel.y)]);
	// the boat
	anew([]); await enter('UnovaCasteliaCitySouth', 51, 17); await go(); await talk('CASTELIACITYSOUTH_SAILOR', ['z']);
	A(world.current.name === 'UnovaCasteliaCitySouth' && said.length, "the SAILOR says his old words without BURGH's badge", said);
	Story.setFlag('ENGINE_UNOVA_INSECTBADGE'); await talk('CASTELIACITYSOUTH_SAILOR', ['x']); A(world.current.name === 'UnovaCasteliaCitySouth', 'with it he asks, and takes a no');
	await talk('CASTELIACITYSOUTH_SAILOR', ['z']); A(world.current.name === 'UnovaLibertyGarden' && player.tx === 4 && player.ty === 14, '...and a yes: LIBERTY GARDEN', [world.current.name, player.tx, player.ty]);
	await reload(); await go(); A(world.current.name === 'UnovaLibertyGarden', 'a game closed on the island opens on the island');
	const sailor = person('LIBERTYGARDEN_SAILOR') || (await import('../ow_core.js')).npcs.list.find(n => /LibertySailor/.test(n.ev?.script)); await press(sailor.tx, sailor.ty, ['z']);
	A(world.current.name === 'UnovaCasteliaCitySouth' && player.tx === 51 && player.ty === 16, 'and the boat goes back to CASTELIA, and nowhere else', [world.current.name, player.tx, player.ty]);
	Story.setFlag(row('victini').flag); Dex.markCaught('victini'); said.length = 0; await talk('CASTELIACITYSOUTH_SAILOR', ['z']); A(world.current.name === 'UnovaLibertyGarden' && heard('quiet'), 'it still sails when VICTINI is gone', said);
	// LENORA
	anew([]); await enter('UnovaNacreneMuseum', 7, 8); await go(); await talk('NACRENEMUSEUM_LENORA', ['x', 'x']); A(!flag(STONES), 'LENORA has no stones for you before the LEAGUE');
	Story.setFlag(LEAGUE); said.length = 0; await talk('NACRENEMUSEUM_LENORA', ['x', 'x']); const gave = said.join(); A(flag(STONES), '...and gives them after it', said);
	said.length = 0; await talk('NACRENEMUSEUM_LENORA', ['x', 'x']); A(said.join() !== gave && said.length, 'once, and then does her own work again', said);
	// the hum
	anew([]); await enter('UnovaStriatonCity', 37, 21); await go(); await talk('STRIATONCITY_LASS'); const old = said.join(); A(!flag('EVENT_UNOVA_SONG_1') && old, 'nobody hums before the GUITARIST has asked');
	Story.setFlag('EVENT_UNOVA_SONG_ASKED'); said.length = 0; await talk('STRIATONCITY_LASS'); A(flag('EVENT_UNOVA_SONG_1') && said.join() !== old, 'then one does'); said.length = 0; await talk('STRIATONCITY_LASS'); A(said.join() === old, 'once: after it she says her own words again', [said, old]);
	anew([...WAYS.meloetta.flags, ...fromRing('meloetta')], { caught: ['meloetta'] }); await WAYS.meloetta.play(); await enter('UnovaNacreneCafe', 5, 6); await go(); said.length = 0; await talk('NACRENECAFE_MUSICIAN');
	A(flag('EVENT_UNOVA_SONG_WHOLE') && !standing().length && said.length, 'with MELOETTA yours already the song can still be made whole', said);
	// ALDER, the watchers
	anew(WAYS.keldeo.flags); await enter('UnovaPledgeGrove', 8, 17); await go(); A(!person('PLEDGE_COBALION'), 'nobody stands at the trees of the grove as you come in');
	await step(8, 11); A(!!person('PLEDGE_COBALION') && !!person('PLEDGE_TERRAKION') && !!person('PLEDGE_VIRIZION'), 'three watch the duel'); await reload(); await go(); A(!person('PLEDGE_COBALION') && standing().join() === 'keldeo', '...and are gone when you come back; KELDEO is not', standing());
	// CHEREN's square and MELOETTA's are one: a catch must not free him
	anew([...fromRing('meloetta')], { caught: ['meloetta'] }); await enter('UnovaNimbasaParkRunway', 4, 24); await go(); A(!!person('NIMBASAPARKRUNWAY_CHEREN') && !flag('EVENT_UNOVA_NIMBASA_PARK_RUNWAY_CHEREN'), 'MELOETTA from a ring does not take CHEREN off the stage before his part is played');
}
finish('unova_legends');
