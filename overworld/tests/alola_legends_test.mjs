// alola_legends_test.mjs — ALOLA's eighteen at home, and out of HOOPA's rings (ow_alola_legends.js).
//   1. no ring holds one of them; the ladder and the roster count each once; every row's flags are ones that the scripts set
//   2. one of a kind, met in ALOLA: fled, caught, fainted, back after a HALL OF FAME
//   3. ...caught in a ring before: not there; only knocked out in one: there
//   4. the two of the story, TAPU KOKO and NECROZMA, caught in a ring: a word instead of a battle, and the story goes on
//   5. NECROZMA fainted before the League: it lies in the crater again for a CHAMPION
//   6. the beasts: a ring's catch takes nothing from the hunt or from their worlds; one that fainted comes back
//   7. MELTAN, then MELMETAL
//   8. the NEXT line, the log and the hints
//   9. a battle saved before you caught it in the other place
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/alola_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import {
	A, Badges, D, Dex, J, S, LEGENDARY_ENCOUNTERS, POSTGAME_LEGENDS, Postgame, Story, anew, battle, dataFile, enter, fights, finish, flag, fromRing, go, legendariesHere,
	mon, next, person, player, reload, resumeSavedBattle, returnFaintedLegendaries, said, story, talk, world,
} from './unova_node_boot.mjs';

const Home = await import('../ow_alola_legends.js').catch(() => ({ ALOLA_HOME: [] }));
const { legendsCaught } = await import('../legendaries_postgame.js');
const { setHour } = await import('../clock.js');
const { hud } = await import('../ow_core.js');
const ALL = ['tapukoko', 'tapulele', 'tapubulu', 'tapufini', 'nihilego', 'buzzwole', 'pheromosa', 'xurkitree', 'celesteela', 'kartana', 'guzzlord', 'necrozma', 'magearna', 'marshadow',
	'stakataka', 'blacephalon', 'zeraora', 'melmetal'], X = s => s.toUpperCase();
const EV = f => 'FLAG_ALOLA_EV_' + f, GONE = f => 'FLAG_ALOLA_GONE_' + f, CAUGHT = s => 'legend_caught_' + s, KO = s => 'EVENT_ALOLA_FAINTED_' + X(s);
const heard = part => said.some(s => String(s).replace(/\s+/g, ' ').includes(part));
const fought = s => fights.filter(f => f.species === s).length;

// every map of ALOLA: its people with a legendary's battle, and every flag its scripts know
const files = Object.entries(J('map_index.json')).filter(([, f]) => /^Alola/.test(f)), KNOWN = new Set(['ALOLA_BEGUN']), SET = new Set(), VARS = new Set();
for (const [, f] of files) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	let t; try { t = fs.readFileSync(dataFile(kind + '.json'), 'utf8'); } catch { continue; }
	for (const m of t.matchAll(/"((?:FLAG|LOCALID)_ALOLA_[A-Z0-9_]+)"/g)) KNOWN.add(m[1]);
	for (const m of t.matchAll(/"op":\s*"setflag",\s*"flag":\s*"(\w+)"/g)) SET.add(m[1]);
	for (const m of t.matchAll(/"(VAR_\w*ALOLA\w*)"/gi)) VARS.add(m[1]);
}
A(KNOWN.size > 500 && fs.existsSync(D), "ALOLA's scripts are here", KNOWN.size);
for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
Story.setFlag('beat_red'); Story.setFlag('sinnoh_starter_given');
function alola(flags = [], { caught = [], sailed = true } = {}) {
	anew(flags, { caught: [] });
	const st = JSON.parse(localStorage.getItem('magepunk_story'));
	for (const f of [...KNOWN, ...ALL.flatMap(s => [CAUGHT(s), KO(s)]), 'UNOVA_BEGUN', 'KALOS_BEGUN']) if (!flags.includes(f)) delete st.flags[f];
	for (const v of VARS) delete st.vars?.[v];
	if (sailed) st.flags.ALOLA_BEGUN = true;
	story(JSON.stringify(st));
	const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')), rest = l => (l || []).filter(s => !ALL.includes(s) && s !== 'meltan');
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: rest(dex.seen), caught: rest(dex.caught) })); Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	hud.textContent = '';
}
/** where one stands: [map file, the end of its name there, the save in which it stands there] */
const CH = EV('ALOLA_CHAMPION'), AT = {
	tapukoko: ['AlolaRuinsOfConflict_Altar', 'RUINS_OF_CONFLICT_ALTAR_TAPUKOKO', [CH, EV('KOKO_MET')]],
	tapulele: ['AlolaRuinsOfLife_Altar', 'RUINS_OF_LIFE_ALTAR_TAPULELE', [CH]],
	tapubulu: ['AlolaRuinsOfAbundance_Altar', 'RUINS_OF_ABUNDANCE_ALTAR_TAPUBULU', [CH]],
	tapufini: ['AlolaRuinsOfHope_Altar', 'RUINS_OF_HOPE_ALTAR_TAPUFINI', [CH]],
	magearna: ['AlolaSeafolkVillage_BoatBuildersWorkshop', 'SEAFOLK_VILLAGE_BOAT_BUILDERS_WORKSHOP_MAGEARNA', [CH]],
	marshadow: ['AlolaThriftyMegamart_BackRoom', 'THRIFTY_MEGAMART_BACK_ROOM_MARSHADOW', [CH]],
	zeraora: ['AlolaBlushMountain_PowerStation', 'BLUSH_MOUNTAIN_POWER_STATION_ZERAORA', [CH]],
	melmetal: ['AlolaOuterCape_RecyclingPlant', 'OUTER_CAPE_RECYCLING_PLANT_MELMETAL', [CH, EV('MELTAN_MET')]],
};
const CRATER = ['AlolaMountLanakila_Crater', 'MOUNT_LANAKILA_CRATER_NECROZMA'], again = [CRATER[0], CRATER[1] + '_AGAIN'];
const spot = ([map, id]) => { const o = J(`maps/${map}_map.json`).object_events.find(e => e.local_id === 'LOCALID_ALOLA_' + id); return o ? [o.x, o.y] : [5, 5]; };
const see = at => person('LOCALID_ALOLA_' + at[1]);
const visit = async at => { const [x, y] = spot(at); await enter(at[0], x, y + 2); await go(); said.length = fights.length = 0; };
const meet = async (at, result) => { next.result = result; if (see(at)) await talk('LOCALID_ALOLA_' + at[1]); next.result = 'escaped'; };
/** a night for MARSHADOW, who only comes in one */
const night = () => setHour(23), day = () => setHour(13);

// ===== 1 =====
{
	const all = Object.values(LEGENDARY_ENCOUNTERS).flat(), rows = Object.values(POSTGAME_LEGENDS).flat();
	A(!all.some(e => ALL.includes(e.species)), 'none of the eighteen stands in a ring any more', all.filter(e => ALL.includes(e.species)).map(e => e.species));
	A(rows.length === 4 && rows.every(e => e.ring), 'the other 4 rings stay', rows.length);
	A(Home.ALOLA_HOME.map(e => e.species).sort().join() === [...ALL].sort().join() && Home.ALOLA_HOME.every(e => e.flag === CAUGHT(e.species) && battle.data.species[e.species]?.num === e.dex), "each keeps its ring's own flag");
	const roster = Postgame.legendRoster(); A(ALL.every(s => roster.filter(r => r === s).length === 1), 'the roster has each of them once');
	alola(); const n = legendsCaught(); for (const s of ALL) Story.setFlag(CAUGHT(s)); A(legendsCaught() === n + 18, 'and they still count on the ladder', [n, legendsCaught()]);
	const maps = new Set(files.map(([id]) => id)), bad = Home.ALOLA_HOME.flatMap(e => [...e.maps.filter(m => !maps.has(m)), ...e.gone.filter(f => !SET.has(f)), ...(e.story && !SET.has(EV(e.story)) ? [e.story] : [])]);
	A(!bad.length, 'every map in the table is there, and every flag in it is one that a script sets', bad);
	// (every script battle with one of them is in the table, so none is met without its flag; LUSAMINE's stand-in cannot be caught)
	const loose = files.flatMap(([id, f]) => { let t = ''; try { t = fs.readFileSync(dataFile(`scripts/${f}.json`), 'utf8'); } catch { /* none */ } return [...t.matchAll(/"op":\s*"wildbattle",\s*"species":\s*"(\w+)"[^}]*/g)].filter(m => !/noCatch/.test(m[0]) && ALL.includes(m[1]) && !Home.alolaLegendAt(id, m[1])).map(m => f + ' ' + m[1]); });
	A(!loose.length, 'and no battle with one of them is missing from it', loose);
	alola([], { sailed: false }); await enter('MtMoon_1F', 45, 38); await go(); A(!legendariesHere().length, "GUZZLORD's old ring in MT MOON is gone");
}

// ===== 2 and 3 =====
for (const [s, at] of Object.entries(AT)) {
	if (s === 'marshadow') { alola(at[2]); day(); await visit(at); A(!see(at), 'MARSHADOW: not by day'); night(); }
	alola(at[2].filter(f => f !== CH)); if (s !== 'melmetal') { await visit(at); A(!see(at), `${X(s)}: not there before the League is won`); }
	alola(at[2]); await visit(at); A(!!see(at), `${X(s)}: there after`);
	await meet(at, 'escaped'); A(fought(s) === 1 && fights[0].opts.boss && !flag(CAUGHT(s)) && !!see(at), `${X(s)}: fled from, it stays`, [fights.map(f => f.species), said]);
	await meet(at, 'caught'); A(Dex.isCaught(s) && flag(CAUGHT(s)) && flag(GONE(at[1])) && !flag(KO(s)) && !see(at), `${X(s)}: caught, and every flag knows it`, [Dex.isCaught(s), flag(CAUGHT(s)), flag(GONE(at[1]))]);
	returnFaintedLegendaries(); await visit(at); A(!see(at), `${X(s)}: ...and does not come back`);
	alola(at[2]); await visit(at); await meet(at, 'victory');
	A(flag(CAUGHT(s)) && flag(KO(s)) && !see(at) && /back after your next HALL OF FAME/.test(hud.textContent), `${X(s)}: fainted, gone, and it says when it comes back`, String(hud.textContent));
	const back = returnFaintedLegendaries(); await visit(at); A(back.includes(s) && !!see(at) && !flag(CAUGHT(s)), `${X(s)}: a HALL OF FAME later it stands there again`, back);
	alola([...at[2], ...fromRing(s), ...(s === 'tapukoko' ? [EV('KOKO_DONE')] : [])], { caught: [s] }); await visit(at); A(!see(at), `${X(s)} caught in a ring: its place is empty`);
	alola([...at[2], ...fromRing(s)]); await visit(at); await meet(at, 'caught'); A(fought(s) === 1 && Dex.isCaught(s), `${X(s)} only knocked out in a ring: it is met here`);
}
day();

// ===== 4 =====
{
	const at = AT.tapukoko;
	alola([...at[2], ...fromRing('tapukoko')], { caught: ['tapukoko'] }); await visit(at); A(!!see(at), 'TAPU KOKO from a ring, the night of the feast: it stands at the altar all the same');
	await meet(at, 'caught'); A(!fights.length && heard('It wants no fight') && flag(EV('KOKO_DONE')) && !see(at), '...knows yours, and the night goes on to the morning', said);
	alola([EV('GLADION_WAVED'), ...fromRing('necrozma')], { caught: ['necrozma'] }); await visit(CRATER); A(!!see(CRATER), 'NECROZMA from a ring: it lies in the crater all the same');
	await meet(CRATER, 'caught'); A(!fights.length && heard('Somebody has come out of the dark') && flag(EV('CRATER_FREE')) && !see(CRATER), '...looks at yours, and the way to the League is open', said);
	Story.setFlag(CH); await visit(again); A(!see(again), '...and it does not lie there again afterwards');
}

// ===== 5 =====
{
	alola([EV('GLADION_WAVED')]); await visit(CRATER); await meet(CRATER, 'victory');
	A(fought('necrozma') === 1 && flag(EV('CRATER_FREE')) && flag(KO('necrozma')), 'NECROZMA fainted in the crater: the way is open');
	await enter('AlolaRoute1', 5, 5); await go(); Story.setFlag(CH); await visit(again); A(!see(again), '...it is gone until the HALL OF FAME');
	const back = returnFaintedLegendaries(); await visit(again); A(back.includes('necrozma') && !!see(again) && !see(CRATER) && flag(EV('CRATER_FREE')), '...then it lies there again, and the way stays open', back);
	await meet(again, 'caught'); A(Dex.isCaught('necrozma') && !see(again), '...to be caught'); returnFaintedLegendaries(); await visit(again); A(!see(again), '...once');
	alola([EV('GLADION_WAVED')]); await visit(CRATER); await meet(CRATER, 'caught'); Story.setFlag(CH); returnFaintedLegendaries(); await visit(again); A(Dex.isCaught('necrozma') && !see(again), 'NECROZMA caught in the crater is not met twice');
}

// ===== 6 =====
for (const e of Home.ALOLA_HOME.filter(b => b.many)) {
	const s = e.species, own = e.maps[1] || e.maps[0], file = files.find(([id]) => id === own)?.[1], at = [file, own.slice(10) + '_' + X(s)], open = [CH, EV('LIGHT_BACK'), EV('FEAST_OVER')];
	alola([...open, ...fromRing(s)], { caught: [s] }); await visit(at);
	A(!!see(at), `${X(s)} caught in a ring: another one is in ${file}`); await meet(at, 'victory');
	A(fought(s) === 1 && !see(at), `${X(s)}: ...and it fights`, said);
	alola(open); await visit(at); await meet(at, 'victory'); A(flag(KO(s)) && !see(at), `${X(s)} fainted`);
	const back = returnFaintedLegendaries(); await visit(at); A(back.includes(s) && !!see(at), `${X(s)}: ...back after a HALL OF FAME`, back);
	await meet(at, 'caught'); A(Dex.isCaught(s) && !see(at), `${X(s)}: ...and caught`);
}

// ===== 7 =====
for (const result of ['caught', 'victory', 'escaped']) {
	const small = ['AlolaOuterCape_RecyclingPlant', 'OUTER_CAPE_RECYCLING_PLANT_MELTAN'];
	alola([CH]); await visit(small); A(!!see(small) && !see(AT.melmetal), 'MELTAN first'); await meet(small, result); A(fought('meltan') === 1 && !see(small) === (result !== 'escaped'), `...${result}`);
	await visit(small); A(!!see(AT.melmetal) === (result !== 'escaped') && !!see(small) === (result === 'escaped'), result === 'escaped' ? '...still there' : '...and next time a MELMETAL');
}

// ===== 8 =====
{
	const line = () => Postgame.postgameObjective(), log = () => Postgame.postgameLog().map(r => r.label);
	alola([], { sailed: false }); await enter('NewBarkTown', 5, 5); await go();
	A(/in KALOS, in ALOLA, in GALAR, in HISUI and in PALDEA \(/.test(line()) && !log().some(l => /LEGENDS OF ALOLA/.test(l)), 'not yet in ALOLA: the NEXT line says that some hide there', line());
	alola(); A(!Home.alolaHints().length && log().includes('LEGENDS OF ALOLA — 0/18'), 'just begun: a row, and no hint', Home.alolaHints());
	alola([EV('GLADION_WAVED')]); A(Home.alolaHints().join().includes('MOUNT LANAKILA'), 'before the crater: a hint of it', Home.alolaHints());
	alola([CH, EV('KOKO_MET'), EV('ACEROLA_TRIAL'), EV('CRATER_FREE'), EV('ANABEL_TRIED')]); Badges.crown('ALOLA'); await enter('AlolaRoute1', 5, 5); await go();
	const h = Home.alolaHints(); A(['CONFLICT', 'LIFE', 'ABUNDANCE', 'HOPE', 'SEAFOLK', 'MEGAMART', 'BLUSH', "DIGLETT'S"].every(w => h.join().includes(w)), 'a CHAMPION has a hint for each that is open', h);
	A(h.some(t => line().includes(t)) && log().filter(l => h.includes(l)).length === 5, '...the first in the NEXT line, five in the log', [line(), log().slice(-7)]);
	await visit(AT.tapulele); await meet(AT.tapulele, 'caught'); A(!Home.alolaHints().join().includes('RUINS OF LIFE') && log().includes('LEGENDS OF ALOLA — 1/18'), 'one caught: its hint is gone, and the row counts it');
	const evs = new Set([...fs.readFileSync(new URL('../ow_alola_legends.js', import.meta.url), 'utf8').matchAll(/ev\('([A-Z_]+)'\)/g)].map(m => m[1])), un = [...evs].filter(f => !SET.has(EV(f)));
	A(!un.length, 'every event the hints ask about is one that a script sets', un);
	const metFlags = [...fs.readFileSync(new URL('../ow_alola_legends.js', import.meta.url), 'utf8').matchAll(/hunt\('([A-Z_]+)', '([A-Z_]+)'/g)].flatMap(m => [m[1], m[2]]).filter(f => !SET.has(EV(f)));
	A(!metFlags.length, "...also those of ANABEL's hunt", metFlags);
	alola([CH], { caught: ALL }); A(!Home.alolaHints().length && Postgame.postgameLog().find(r => /OF ALOLA/.test(r.label))?.state === 'done' && !/ALOLA/.test(line()), 'all eighteen: done, and not named any more', line());
}

// ===== 9 =====
{
	const put = (map, s, end) => localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'old' + Math.random(), map, end, snap: { foe: mon(s, 92), isTrainer: false } }));
	const mine = s => S.party.filter(m => m.speciesId === s).length + JSON.parse(localStorage.getItem('magepunk_box_v1') || '[]').filter(m => m?.speciesId === s).length;
	const resume = async () => { next.result = 'caught'; await reload(() => resumeSavedBattle()); await go(); next.result = 'escaped'; };
	const at = AT.zeraora; alola(at[2]); await visit(at); await meet(at, 'escaped'); const end = fights[0].end;
	A(end.legendFlag === CAUGHT('zeraora') && end.ko === KO('zeraora'), 'a page closed in its battle knows whose it is', end);
	await visit(at); put(at[0], 'zeraora', end); await resume(); A(Dex.isCaught('zeraora') && flag(CAUGHT('zeraora')) && fought('zeraora') === 1, '...and goes on from there');
	alola([...at[2], ...fromRing('zeraora')], { caught: ['zeraora'] }); await visit(at); let had = mine('zeraora'); put(at[0], 'zeraora', end); await resume();
	A(!fought('zeraora') && mine('zeraora') === had && heard('It wants no fight'), 'ZERAORA caught in a ring since: no second one, a word instead', said);
	alola([EV('GLADION_WAVED')]); await visit(CRATER); await meet(CRATER, 'escaped'); const dark = fights[0].end;
	alola([EV('GLADION_WAVED'), ...fromRing('necrozma')], { caught: ['necrozma'] }); await visit(CRATER); put(CRATER[0], 'necrozma', dark); await resume();
	A(!fought('necrozma') && flag(EV('CRATER_FREE')), 'NECROZMA in the crater, the same: and the way opens');
	alola([CH]); await enter('MtMoon_1F', 45, 38); await go(); fights.length = 0; put('MtMoon_1F', 'guzzlord', { kind: 'legendary', species: 'guzzlord', flag: CAUGHT('guzzlord') }); await resume();
	A(fought('guzzlord') === 1 && flag(CAUGHT('guzzlord')), "a battle in GUZZLORD's ring, saved before: it goes on");
}
finish('alola_legends_test');
