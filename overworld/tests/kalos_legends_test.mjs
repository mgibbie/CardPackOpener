// kalos_legends_test.mjs — KALOS's five legendaries at home, and out of HOOPA's rings (ow_kalos_legends.js).
//   1. no ring holds one of them; HOOPA keeps its own; the ladder and the roster count each once
//   2. met in KALOS: caught, fainted, fled; the ring's flag and the scripts' flags agree
//   3. caught in a ring before: not met again anywhere, and the climax goes on to its end, with one of the two or with both
//   4. only knocked out in a ring: still met in KALOS
//   5. fainted in KALOS: back after a HALL OF FAME, also the one that woke for the climax
//   6. saves of KALOS from before they left the rings, and battles saved then
//   7. the NEXT line, the log and the hints: before KALOS, in it, and when all five are caught
//   8. a battle saved before you caught it in the other place: no second one, and the climax still ends
//   9. in the POKeDEX by a trade only: what the game promises, and the hints
//  10. the three people who speak of one that is not there
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/kalos_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import {
	A, Badges, D, Dex, J, S, LEGENDARY_ENCOUNTERS, POSTGAME_LEGENDS, Postgame, Story, anew, battle, dataFile, enter, fights, finish, flag, fromRing, go, legendariesHere,
	mon, next, person, player, press, reload, resumeSavedBattle, returnFaintedLegendaries, said, step, story, talk, world,
} from './unova_node_boot.mjs';

const Home = await import('../ow_kalos_legends.js').catch(() => ({}));   // (without it every check below says what is missing)
const { legendsCaught, CHAIN_NEED } = await import('../legendaries_postgame.js');
const { hud } = await import('../ow_core.js');
const { legendFaintedNotice } = await import('../ow_follower.js');
const { UNOVA_THIRTEEN, legendHint } = await import('../ow_unova_legends.js');
const FIVE = ['xerneas', 'yveltal', 'zygarde', 'diancie', 'volcanion'], X = s => s.toUpperCase();
const EV = f => 'FLAG_KALOS_EV_' + f, GONE = f => 'FLAG_KALOS_GONE_' + f, CAUGHT = s => 'legend_caught_' + s, KO = s => 'EVENT_KALOS_FAINTED_' + X(s);
const HALL = 'KalosTeamFlareSecretHq_Basement', TOWN = 'KalosGeosengeTown';
/** where each stands once DIANTHA is beaten: its map, its square, the square you come from, its name there, the flag of its place */
const AT = {
	xerneas: [TOWN, 22, 13, 23, 16, 'GEOSENGE_TOWN_XERNEAS'], yveltal: [TOWN, 21, 14, 20, 16, 'GEOSENGE_TOWN_YVELTAL'], zygarde: ['KalosTerminusCave_B3F', 9, 7, 9, 9, 'TERMINUS_CAVE_B3F_ZYGARDE'],
	diancie: ['KalosReflectionCave_B3F', 12, 8, 12, 10, 'REFLECTION_CAVE_B3F_DIANCIE'], volcanion: ['KalosKalosPowerPlant_Reactor', 15, 15, 15, 13, 'KALOS_POWER_PLANT_REACTOR_VOLCANION'],
};
const WAKES = { xerneas: [12, 10], yveltal: [18, 10] };   // where the climax starts, for each
const heard = part => said.some(s => String(s).replace(/\s+/g, ' ').includes(part));
const fought = s => fights.filter(f => f.species === s).length;

// ===== a save in KALOS =====
const KNOWN = { flags: new Set(['KALOS_BEGUN']), vars: new Set() };
for (const f of Object.values(J('map_index.json')).filter(f => /^Kalos/.test(f))) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	try {
		const t = fs.readFileSync(dataFile(kind + '.json'), 'utf8');
		for (const m of t.matchAll(/"(FLAG_KALOS_[A-Z0-9_]+)"/g)) KNOWN.flags.add(m[1]);
		for (const m of t.matchAll(/"(VAR_\w*KALOS\w*)"/gi)) KNOWN.vars.add(m[1]);
	} catch { /* a map without scripts */ }
}
A(KNOWN.flags.size > 300 && fs.existsSync(D), "KALOS's scripts are here", KNOWN.flags.size);
for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
Story.setFlag('beat_red'); Story.setFlag('sinnoh_starter_given');
/** `caught`: in the DEX. Whoever says `sailed: false` has not been to KALOS. */
function kalos(flags = [], { caught = [], sailed = true } = {}) {
	anew(flags, { caught: [] });
	const st = JSON.parse(localStorage.getItem('magepunk_story'));
	for (const f of [...KNOWN.flags, ...FIVE.flatMap(s => [CAUGHT(s), KO(s)]), 'UNOVA_BEGUN']) if (!flags.includes(f)) delete st.flags[f];
	for (const v of KNOWN.vars) delete st.vars?.[v];
	if (sailed) st.flags.KALOS_BEGUN = true;
	story(JSON.stringify(st));
	const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')), rest = l => (l || []).filter(s => !FIVE.includes(s));
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: rest(dex.seen), caught: rest(dex.caught) })); Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	hud.textContent = '';
}
const DONE = woke => [EV(X(woke) + '_WOKEN'), EV('WEAPON_RISEN'), EV('WEAPON_STOPPED'), EV('KALOS_CHAMPION'), EV('POWER_BACK')];
const other = s => s === 'xerneas' ? 'yveltal' : 'xerneas';
/** the save in which this one stands at its place */
const ready = s => DONE(s === 'xerneas' ? 'yveltal' : 'xerneas');
const figure = s => person(`LOCALID_KALOS_${AT[s][5]}`);
const visit = async s => { await enter(AT[s][0], AT[s][3], AT[s][4]); await go(); said.length = fights.length = 0; };
const meet = async (s, result) => { next.result = result; if (figure(s)) await talk(`LOCALID_KALOS_${AT[s][5]}`); next.result = 'escaped'; };
const wake = async (s, result) => { next.result = result; await enter(HALL, WAKES[s][0], WAKES[s][1] + 4); await go(); said.length = fights.length = 0; await step(...WAKES[s]); next.result = 'escaped'; };

// ===== 1. no ring =====
{
	const all = Object.entries(LEGENDARY_ENCOUNTERS).flatMap(([map, v]) => [v].flat().map(e => [e.species, map])), rows = Object.values(POSTGAME_LEGENDS).flat();
	A(!all.some(([s]) => FIVE.includes(s)), 'none of the five stands in a ring any more', all.filter(([s]) => FIVE.includes(s)));
	A(rows.length === 4 && rows.every(e => e.ring), 'the other 4 rings stay', rows.length);
	A(POSTGAME_LEGENDS.MAP_SEVEN_ISLAND_SEVAULT_CANYON?.species === 'hoopa' && all.filter(([s]) => s === 'hoopa').length === 1, 'HOOPA keeps its ring in SEVAULT CANYON');
	A(Home.KALOS_FIVE?.map(e => e.species).join() === FIVE.join() && Home.KALOS_FIVE.every(e => e.flag === CAUGHT(e.species) && battle.data.species[e.species]?.num === e.dex), "each keeps its ring's own flag, in a table of KALOS's", Home.KALOS_FIVE);
	const roster = Postgame.legendRoster();
	A(FIVE.every(s => roster.filter(r => r === s).length === 1) && roster.length === new Set(roster).size, 'the roster of legendaries has each of them once', FIVE.map(s => roster.filter(r => r === s).length));
	kalos(); const n = legendsCaught(); Story.setFlag(CAUGHT('xerneas')); Story.setFlag(CAUGHT('volcanion'));
	A(legendsCaught() === n + 2 && CHAIN_NEED === 8, 'and they still count on the ladder to the mightiest', [n, legendsCaught()]);
	// an old save stands in the cave where one waited: the floor is empty, and pressing or stepping there does nothing
	for (const [s, f, x, y] of [['volcanion', 'MtMoon_B2F', 24, 38], ['xerneas', 'RockTunnel_B1F', 1, 38], ['yveltal', 'RockTunnel_1F', 34, 19], ['zygarde', 'PokemonMansion_1F', 24, 23], ['diancie', 'GoldenrodGym', 11, 3]]) {
		kalos([], { sailed: false }); await enter(f, x, y); await go(); said.length = fights.length = 0;
		player.setTile(x, y); await reload(); await step(x, y);
		A(!legendariesHere().length && !fought(s) && !heard('ring'), `${X(s)}'s old ring in ${f}: gone without a trace, also when you had saved on it`, [legendariesHere().map(e => e.species), said]);
	}
	kalos([], { sailed: false }); await enter('SevenIsland_SevaultCanyon', 0, 9); await go();
	A(legendariesHere().map(e => e.species).join() === 'hoopa', '...while HOOPA waits in its own', legendariesHere().map(e => e.species));
}

// ===== 2. met in KALOS =====
for (const s of FIVE) {
	const stands = async (say, yes) => { await visit(s); A(!!figure(s) === yes, `${X(s)}: ${say}`, npcsHere()); };
	kalos(ready(s).filter(f => f !== EV('KALOS_CHAMPION'))); await visit(s);
	if (s !== 'zygarde') A(!figure(s), `${X(s)}: not there before DIANTHA is beaten`);   // (CORALIE shuts the way to ZYGARDE a floor above)
	kalos(ready(s)); await stands('there after', true);
	await meet(s, 'escaped'); A(fought(s) === 1 && !flag(CAUGHT(s)) && !!figure(s), `${X(s)}: fled from, it stays`, [fights.map(f => f.species), said]);
	A(fights[0]?.opts.boss && fights[0].level === 92, `${X(s)}: 2 over the strongest of the team`, fights[0]);
	await meet(s, 'caught');
	A(Dex.isCaught(s) && flag(CAUGHT(s)) && flag(GONE(AT[s][5])) && !flag(KO(s)) && !figure(s), `${X(s)}: caught in KALOS, and the ring's flag, the POKeDEX and its place all know it`, [Dex.isCaught(s), flag(CAUGHT(s)), flag(GONE(AT[s][5]))]);
	A(Postgame.legendStats().caught >= 1 && Home.kalosLegendsCaught?.() === 1 && Postgame.postgameLog().some(r => r.label === 'LEGENDS OF KALOS — 1/5'), `${X(s)}: ...and so do the total and the log`, Postgame.postgameLog().filter(r => /LEGEND/.test(r.label)));
	await visit(s); A(!figure(s), `${X(s)}: it does not come back`); returnFaintedLegendaries(); await visit(s); A(!figure(s) && flag(CAUGHT(s)), `${X(s)}: ...nor after a HALL OF FAME`);
	kalos(ready(s)); await visit(s); await meet(s, 'victory');
	A(flag(CAUGHT(s)) && flag(KO(s)) && !Dex.isCaught(s) && !figure(s) && /back after your next HALL OF FAME/.test(hud.textContent), `${X(s)}: fainted, gone, and it says when it comes back`, [flag(CAUGHT(s)), flag(KO(s)), String(hud.textContent)]);
	await visit(s); A(!figure(s), `${X(s)}: ...and stays gone until then`);
	const back = returnFaintedLegendaries(); await visit(s);
	A(back.filter(b => b === s).length === 1 && !!figure(s) && !flag(CAUGHT(s)) && !flag(KO(s)), `${X(s)}: a HALL OF FAME later it stands there again`, back);
	await meet(s, 'caught'); A(fought(s) === 1 && Dex.isCaught(s) && !figure(s), `${X(s)}: ...to be caught`);
}
function npcsHere() { return [world.current?.name, FIVE.filter(figure)]; }

// ===== 3. caught in a ring =====
for (const s of FIVE) {
	kalos([...ready(s), ...fromRing(s)], { caught: [s] }); await visit(s);
	A(!figure(s) && flag(GONE(AT[s][5])), `${X(s)} caught in a ring: its place in KALOS is empty`, npcsHere());
	await press(AT[s][1], AT[s][2]); A(!fights.length, `${X(s)}: ...and nothing happens there`, fights.map(f => f.species));
	if (s === 'xerneas' || s === 'yveltal') A(!!figure(other(s)) === false, `${X(s)}: ...and ${X(other(s))}, who woke for the climax, is not there either`);
}
{   // CORALIE, who would say that it lies under you
	kalos([...ready('zygarde'), ...fromRing('zygarde')], { caught: ['zygarde'] }); await enter('KalosTerminusCave_B2F', 23, 23); await go(); said.length = 0;
	await talk('LOCALID_KALOS_TERMINUS_CAVE_B2F_CORALIE');
	A(said.length && !heard('right under us') && heard('The floor is still'), 'CORALIE does not send you to a ZYGARDE you have', said);
	kalos(ready('zygarde')); await enter('KalosTerminusCave_B2F', 23, 23); await go(); said.length = 0;
	await talk('LOCALID_KALOS_TERMINUS_CAVE_B2F_CORALIE'); A(heard('right under us'), '...and does send whoever has none', said);
}
const RISEN = [EV('WEAPON_RISEN')];
for (const [have, say] of [[['xerneas'], 'XERNEAS from a ring'], [['yveltal'], 'YVELTAL from a ring'], [['xerneas', 'yveltal'], 'both from rings']]) for (const s of ['xerneas', 'yveltal']) {
	const mine = have.includes(s);
	kalos([...RISEN, ...fromRing(...have)], { caught: have }); await wake(s, 'caught');
	A(flag(EV(X(s) + '_WOKEN')) && !flag(EV(X(other(s)) + '_WOKEN')) && fought(s) === (mine ? 0 : 1), `the climax with ${say}, waking ${X(s)}: ${mine ? 'no battle, and' : 'its battle, and'} the scene ends as it should`, [fights.map(f => f.species), said]);
	A(heard('The humming in the walls breaks off.') && heard('Only what is stored is left to the weapon now.') && (!mine || heard('It wants no fight')), `...with its words${mine ? ', and why it does not fight' : ''}`, said);
	if (mine) A(said.findIndex(t => /It wants no fight/.test(t)) < said.findIndex(t => /The humming/.test(t)), '...in their order', said);
	// LYSANDRE comes, and the weapon is stopped
	said.length = fights.length = 0; next.result = 'victory'; await step(15, 13); next.result = 'escaped';
	A(said.length > 3, '...and LYSANDRE\'s last scene follows it', said.length);
	// after DIANTHA: the other one stands in the town, unless you have it
	for (const f of ['WEAPON_STOPPED', 'KALOS_CHAMPION']) Story.setFlag(EV(f));
	await visit(other(s));
	A(!!figure(other(s)) === !have.includes(other(s)) && !figure(s), `...and after DIANTHA ${have.includes(other(s)) ? 'nobody stands' : X(other(s)) + ' stands'} in GEOSENGE TOWN`, npcsHere());
	A(FIVE.every(k => Dex.isCaught(k) === (have.includes(k) || k === s)), '...one of each', FIVE.filter(k => Dex.isCaught(k)));
}
{   // the climax as it was, for who has neither; and fled from
	kalos(RISEN); await wake('xerneas', 'escaped');
	A(fought('xerneas') === 1 && !flag(EV('XERNEAS_WOKEN')) && !flag(CAUGHT('xerneas')), 'the climax, fled from: it is asked again', said);
	await step(...WAKES.xerneas); A(fought('xerneas') === 2, '...on the next step', fights.length);
	await wake('xerneas', 'caught'); A(flag(EV('XERNEAS_WOKEN')) && flag(CAUGHT('xerneas')) && Dex.isCaught('xerneas') && !flag(GONE(AT.yveltal[5])), 'caught there it counts, and its brother waits');
}

// ===== 4. knocked out in a ring =====
for (const s of FIVE) {
	kalos([...ready(s), ...fromRing(s)]); await visit(s);
	A(!!figure(s) && !flag(GONE(AT[s][5])), `${X(s)}, knocked out in a ring and never caught: it stands in KALOS`, npcsHere());
	await meet(s, 'caught'); A(fought(s) === 1 && Dex.isCaught(s) && flag(CAUGHT(s)) && !figure(s), `${X(s)}: ...and can be caught`);
}
for (const s of ['xerneas', 'yveltal']) {
	kalos([...RISEN, ...fromRing('xerneas', 'yveltal')]); await wake(s, 'caught');
	A(fought(s) === 1 && Dex.isCaught(s) && flag(EV(X(s) + '_WOKEN')), `${X(s)}, knocked out in a ring: the climax is fought as ever`, said);
}

// ===== 5. fainted in KALOS, for the climax =====
for (const s of ['xerneas', 'yveltal']) {
	kalos(RISEN); await wake(s, 'victory');
	A(flag(CAUGHT(s)) && flag(KO(s)) && flag(EV(X(s) + '_WOKEN')), `${X(s)}, beaten at the climax: met, and not caught`);
	for (const f of ['WEAPON_STOPPED', 'KALOS_CHAMPION']) Story.setFlag(EV(f));
	await visit(s); A(!figure(s) && !!figure(other(s)), `...before the HALL OF FAME the town would have only ${X(other(s))}`, npcsHere());
	const back = returnFaintedLegendaries(); await visit(s);
	A(back.includes(s) && !!figure(s) && !!figure(other(s)), `...after it both stand on the planks of GEOSENGE TOWN`, [back, npcsHere()]);
	await reload(); await visit(s); A(!!figure(s) && !flag(CAUGHT(s)), '...the next day as well');
	await meet(s, 'caught'); A(Dex.isCaught(s) && !figure(s) && !!figure(other(s)), `...each to be caught for itself`, npcsHere());
	await enter(HALL, WAKES[s][0], WAKES[s][1] + 4); await go(); said.length = fights.length = 0; await step(...WAKES[s]); await step(...WAKES[other(s)]);
	A(!fights.length, '...and the base under the town wakes nobody a second time', fights.map(f => f.species));
}

// ===== 6. saves and battles from before =====
{
	for (const s of FIVE) for (const caught of [true, false]) {
		kalos([...ready(s), GONE(AT[s][5]), ...(s === 'zygarde' ? [EV('ZYGARDE_GONE')] : [])], { caught: caught ? [s] : [] }); await enter('KalosRoute2', 5, 5); await go();
		A(flag(CAUGHT(s)) && flag(KO(s)) === !caught, `an older save that ${caught ? 'caught' : 'beat'} ${X(s)} in KALOS: it counts now`, [flag(CAUGHT(s)), flag(KO(s))]);
		if (!caught) { returnFaintedLegendaries(); await visit(s); A(!!figure(s), `...and ${X(s)} is back after a HALL OF FAME`, npcsHere()); }
	}
	for (const s of ['xerneas', 'yveltal']) { kalos([EV(X(s) + '_WOKEN')], { caught: [s] }); await enter('KalosRoute2', 5, 5); await go(); A(flag(CAUGHT(s)) && !flag(KO(s)) && !flag(CAUGHT(other(s))), `...so is the ${X(s)} caught at the climax, and it only`); }
	const text = () => { const st = JSON.parse(localStorage.getItem('magepunk_story')); return JSON.stringify(Object.keys(st.flags).filter(f => st.flags[f]).sort()); };
	const once = text(); Home.joinKalosLegends?.(); A(text() === once, 'joining them a second time changes nothing');
	kalos(fromRing(...FIVE), { caught: FIVE, sailed: false }); await enter('MtMoon_1F', 5, 5); await go();
	A(!Object.keys(JSON.parse(localStorage.getItem('magepunk_story')).flags).some(f => /^FLAG_KALOS/.test(f)), "a save that has never seen KALOS gets none of its flags");

	const save = (map, species, end) => localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'old' + Math.random(), map, end, snap: { foe: mon(species, 92), isTrainer: false } }));
	for (const result of ['caught', 'victory', 'escaped']) {
		kalos([], { sailed: false }); await enter('MtMoon_B2F', 24, 37); await go(); said.length = fights.length = 0;
		save('MtMoon_B2F', 'volcanion', { kind: 'legendary', species: 'volcanion', flag: CAUGHT('volcanion') });
		next.result = result; const took = resumeSavedBattle(); await go(); next.result = 'escaped';
		A(took && fought('volcanion') === 1 && flag(CAUGHT('volcanion')) === (result !== 'escaped') && Dex.isCaught('volcanion') === (result === 'caught'), `a battle in VOLCANION's ring, saved before: it goes on, and ends (${result})`, [took, flag(CAUGHT('volcanion'))]);
		const st = JSON.parse(localStorage.getItem('magepunk_story')); for (const f of ['KALOS_BEGUN', ...ready('volcanion')]) st.flags[f] = true; story(JSON.stringify(st));
		await visit('volcanion'); A(!!figure('volcanion') === (result !== 'caught'), `...and in KALOS it ${result === 'caught' ? 'is not met again' : 'is still to be met'}`);
	}
	// at home, in the middle of its battle: as it was saved before (no flag of the legend's in it), and as it is saved now
	for (const s of ['diancie', 'xerneas']) for (const result of ['caught', 'victory']) for (const old of [true, false]) {
		kalos(ready(s)); await visit(s); await meet(s, 'escaped');
		const end = fights[0]?.end; if (!end) { A(false, `${X(s)}: its battle can be saved`); continue; }
		A(end.legendFlag === CAUGHT(s) && end.ko === KO(s), `${X(s)}: a page closed in its battle knows whose it is`, end);
		if (old) { delete end.legendFlag; delete end.ko; }
		await visit(s); save(AT[s][0], s, end);
		next.result = result; const took = resumeSavedBattle(); const over = await go(); next.result = 'escaped';
		await visit(s);
		A(took && over && !figure(s) && flag(CAUGHT(s)) && flag(KO(s)) === (result === 'victory') && Dex.isCaught(s) === (result === 'caught'), `${X(s)}'s battle taken up after a reload${old ? ' (saved before)' : ''}: ${result}, and all its flags agree`, [took, over, flag(CAUGHT(s)), flag(KO(s))]);
	}
}

// ===== 7. where they are said to be =====
{
	const line = () => Postgame.postgameObjective(), log = () => Postgame.postgameLog().map(r => r.label);
	kalos([], { sailed: false }); await enter('NewBarkTown', 5, 5); await go();
	A(/^.*legendary POKeMON are still out there, in HOOPA's rings, in UNOVA, in KALOS, in ALOLA, in GALAR, in HISUI and in PALDEA \(\d+\/\d+\)\. Rumor places/.test(line()), 'not yet in KALOS: the NEXT line says that some hide there', line());
	A(!FIVE.some(s => line().includes(X(s))) && !log().some(l => /LEGENDS OF KALOS/.test(l)), '...no rumor of a ring holds one of the five, and the log has no row of theirs yet', log());
	kalos(DONE('xerneas')); Badges.crown('KALOS'); Badges.crown('UNOVA'); await enter('KalosRoute2', 5, 5); await go();
	const hints = Home.kalosHints?.() || [];
	A(hints.length === 4 && ['GEOSENGE TOWN', 'CORALIE', 'REFLECTION CAVE', 'POWER PLANT'].every(w => hints.some(h => h.includes(w))), 'CHAMPION of KALOS: a hint for each that is open', hints);
	A(hints.every(h => log().includes(h)) && log().includes('LEGENDS OF KALOS — 0/5'), '...all in the log', log().slice(-8));
	A(hints.some(h => line().includes(h)), '...and the first in the NEXT line', line());
	Story.setFlag('UNOVA_BEGUN'); A(hints.some(h => line().includes(h)), '...in KALOS also when UNOVA has hints of its own', line()); Story.clearFlag('UNOVA_BEGUN');
	const about = { yveltal: 'GEOSENGE', zygarde: 'CORALIE', diancie: 'REFLECTION CAVE', volcanion: 'POWER PLANT' };
	for (const [s, word] of Object.entries(about)) { await visit(s); await meet(s, 'caught'); A(!Home.kalosHints?.().some(h => h.includes(word)), `${X(s)} caught: its hint is gone`, Home.kalosHints?.()); }
	Dex.markCaught('xerneas'); Story.setFlag(CAUGHT('xerneas'));
	const row = Postgame.postgameLog().find(r => /LEGENDS OF KALOS/.test(r.label));
	A(row?.label === 'LEGENDS OF KALOS — 5/5' && row.state === 'done' && !/KALOS/.test(line()) && /HOOPA's rings, in UNOVA, in ALOLA, in GALAR, in HISUI and in PALDEA/.test(line()), 'all five: the row is done, and the NEXT line does not name KALOS any more', [row, line()]);
	kalos(); A(!(Home.kalosHints?.() || ['?']).length, 'KALOS just begun: no hint yet', Home.kalosHints?.());
	kalos(RISEN); A(Home.kalosHints?.().length === 1 && /sleep in the base under GEOSENGE/.test(Home.kalosHints()[0]), 'the weapon has risen: one hint, for the two under the town', Home.kalosHints?.());
	kalos([...DONE('xerneas'), ...fromRing('zygarde', 'diancie')], { caught: ['diancie'] });
	A(Home.kalosHints?.().some(h => /CORALIE/.test(h)) && !Home.kalosHints().some(h => /REFLECTION/.test(h)), 'one knocked out in a ring keeps its hint, one caught there does not', Home.kalosHints?.());
}

// ===== 8. a battle saved before you caught it in the other place =====
{
	const put = (map, species, end, more = {}) => localStorage.setItem('magepunk_battle_v1', JSON.stringify({ v: 1, id: 'old' + Math.random(), map, end, snap: { foe: mon(species, 92), isTrainer: false }, ...more }));
	const mine = s => S.party.filter(m => m.speciesId === s).length + JSON.parse(localStorage.getItem('magepunk_box_v1') || '[]').filter(m => m?.speciesId === s).length;
	const resume = async () => { let took; next.result = 'caught'; await reload(() => { took = resumeSavedBattle(); }); await go(); next.result = 'escaped'; return took; };
	for (const s of FIVE) {
		// caught in KALOS; a battle in its ring was saved
		kalos([...ready(s), GONE(AT[s][5])], { caught: [s] }); await enter('MtMoon_B2F', 24, 37); await go(); said.length = fights.length = 0;
		let had = mine(s); put('MtMoon_B2F', s, { kind: 'legendary', species: s, flag: CAUGHT(s) });
		const took = await resume();
		A(!took && !fought(s) && mine(s) === had && /caught one already/.test(hud.textContent) && !localStorage.getItem('magepunk_battle_v1'), `${X(s)} caught in KALOS, a battle in its ring saved before: no second one, and it says why`, [took, fights.length, mine(s) - had, String(hud.textContent)]);
		// caught in the ring; a battle at its home was saved (before it knew whose it was)
		kalos(ready(s)); await visit(s); await meet(s, 'escaped'); const end = fights[0].end; delete end.legendFlag; delete end.ko;
		kalos([...ready(s), ...fromRing(s)], { caught: [s] }); await visit(s); had = mine(s); put(AT[s][0], s, end);
		await resume();
		A(!fought(s) && mine(s) === had && heard('It wants no fight') && !flag(KO(s)) && flag(GONE(AT[s][5])) && !figure(s), `${X(s)} caught in a ring, a battle at its home saved before: no second one, a word instead`, [fights.length, mine(s) - had, said]);
		said.length = 0; await step(AT[s][3], AT[s][4]); A(!fights.length, '...and you walk on', fights.length);
	}
	// the climax: its scene has to come to its end, or the weapon never stops
	for (const s of ['xerneas', 'yveltal']) for (const old of [true, false]) {
		kalos(RISEN); await wake(s, 'escaped'); const end = fights[0].end; if (old) { delete end.legendFlag; delete end.ko; }
		kalos([...RISEN, ...fromRing(s)], { caught: [s] }); await enter(HALL, ...WAKES[s]); await go(); said.length = fights.length = 0;
		const had = mine(s); put(HALL, s, end); const took = await resume();
		A(took && !fought(s) && mine(s) === had && flag(EV(X(s) + '_WOKEN')) && !flag(KO(s)) && heard('It wants no fight') && heard('Only what is stored is left to the weapon now.'), `the climax with ${X(s)}, saved in its battle${old ? ' before' : ''}, and one caught in a ring since: no second one, and the scene ends`, [took, fought(s), mine(s) - had, flag(EV(X(s) + '_WOKEN')), said]);
		said.length = 0; next.result = 'victory'; await step(15, 13); next.result = 'escaped'; A(said.length > 3, '...and LYSANDRE comes after it', said.length);
	}
	// a ball that held, and the page closed: it is never lost, and not had twice
	for (const [inTeam, say] of [[false, 'it is yours'], [true, 'once']]) {
		kalos(fromRing('volcanion'), { caught: ['volcanion'], sailed: false }); await enter('MtMoon_B2F', 24, 37); await go();
		if (inTeam) S.party.push(mon('volcanion', 92)); const had = mine('volcanion');
		put('MtMoon_B2F', 'volcanion', { kind: 'legendary', species: 'volcanion', flag: CAUGHT('volcanion') }, { decided: 'caught', caught: mon('volcanion', 92) });
		resumeSavedBattle(); await go(); A(mine('volcanion') === 1, `caught, and the page closed ${inTeam ? 'after' : 'before'} it was put away: ${say}`, [had, mine('volcanion')]);
		S.party = S.party.filter(m => m.speciesId !== 'volcanion'); localStorage.removeItem('magepunk_box_v1');
	}
}

// ===== 9. one by a trade: in the POKeDEX, never met =====
{
	for (const s of FIVE) {
		kalos(ready(s), { caught: [s] }); await visit(s); await meet(s, 'victory'); const words = String(hud.textContent); returnFaintedLegendaries(); await visit(s);
		A(/fainted/.test(words) && !/HALL OF FAME/.test(words) && !figure(s), `${X(s)}, had by a trade and beaten: nothing is promised, and it does not come back`, [words, !!figure(s)]);
	}
	const g = UNOVA_THIRTEEN.find(e => e.species === 'genesect'), was = battle.lastFoe; battle.lastFoe = null;
	kalos(); legendFaintedNotice(g); A(/back after your next HALL OF FAME/.test(hud.textContent), "UNOVA's: promised to who has none", String(hud.textContent));
	Dex.markCaught('genesect'); legendFaintedNotice(g); A(/not be seen here again/.test(hud.textContent), '...and not to who has one by a trade', String(hud.textContent));
	battle.lastFoe = was;
	Story.setFlag('EVENT_UNOVA_OPENED_TWIST_MOUNTAIN'); A(legendHint('genesect') === '', '...who gets no hint of it either', legendHint('genesect'));
	kalos(['EVENT_UNOVA_OPENED_TWIST_MOUNTAIN']);
	{ const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')); dex.caught = dex.caught.filter(s => s !== 'genesect'); localStorage.setItem('magepunk_dex_v1', JSON.stringify(dex)); Dex.reloadDex(); }
	A(/TWIST MOUNTAIN/.test(legendHint('genesect')), '...while the other does', legendHint('genesect'));

	kalos(DONE('xerneas'), { caught: FIVE }); Badges.crown('KALOS'); await enter('KalosRoute2', 5, 5); await go();
	const log = Postgame.postgameLog(), row = log.find(r => /LEGENDS OF KALOS/.test(r.label));
	A(row?.state === 'done' && /5\/5/.test(row.label) && !Home.kalosHints().length && !/KALOS|GEOSENGE/.test(Postgame.postgameObjective()), 'all five by trades: the row is done, there is no hint, and the NEXT line does not name KALOS', [row, Home.kalosHints(), Postgame.postgameObjective()]);
}

// ===== 10. the people who speak of one that is not there =====
{
	const ask = async (map, x, y, who) => { await enter(map, x, y); await go(); said.length = 0; await (typeof who === 'string' ? talk(who) : press(...who)); };
	const CORALIE = ['KalosTerminusCave_B2F', 23, 23, 'LOCALID_KALOS_TERMINUS_CAVE_B2F_CORALIE'];
	kalos(); await ask(...CORALIE); A(heard('It is breathing.') && heard('Then I step aside.'), 'CORALIE before DIANTHA is beaten: the floor breathes', said);
	kalos(fromRing('zygarde')); await ask(...CORALIE); A(heard('It is breathing.'), '...also for who only knocked ZYGARDE out in a ring', said);
	kalos(fromRing('zygarde'), { caught: ['zygarde'] }); await ask(...CORALIE);
	A(said.length && !heard('breathing') && heard('It is still now.') && heard('Then I step aside.'), '...and with ZYGARDE from a ring it is still; she keeps the way shut as before', said);

	const POWER = ['KalosKalosPowerPlant_Reactor', 8, 5, [8, 4]];
	kalos(ready('volcanion')); await ask(...POWER); A(heard('There is somebody on the bridge.'), 'the POWER PLANT: somebody is on the bridge', said);
	kalos([...ready('volcanion'), ...fromRing('volcanion')], { caught: ['volcanion'] }); await ask(...POWER);
	A(said.length && !heard('There is somebody') && heard('There is nobody on the bridge.'), '...and with VOLCANION from a ring nobody is', said);

	const MOM = [TOWN, 18, 14, [18, 13]], EMPTY = 'The planks lie empty.', STANDS = 'Something stands on the planks some mornings.';
	for (const woke of ['xerneas', 'yveltal']) {
		const o = other(woke), run = async (flags, caught) => { kalos([...DONE(woke), ...flags], { caught }); await ask(...MOM); };
		await run([], [woke]); A(heard(STANDS) && !heard(EMPTY), `GEOSENGE TOWN after ${X(woke)} woke: something stands on the planks`, said);
		await run(fromRing(o), [woke]); A(heard(STANDS), `...also for who only knocked ${X(o)} out in a ring`, said);
		await run(fromRing(o), [woke, o]); A(heard(EMPTY) && !heard(STANDS), `...and with ${X(o)} from a ring they are empty`, said);
	}
	kalos(RISEN); await wake('xerneas', 'victory'); for (const f of ['WEAPON_STOPPED', 'KALOS_CHAMPION']) Story.setFlag(EV(f));
	await visit('yveltal'); await meet('yveltal', 'caught'); await ask(...MOM); A(heard(EMPTY), 'both met: the planks are empty', said);
	returnFaintedLegendaries(); await ask(...MOM); A(heard(STANDS), '...until a HALL OF FAME brings back the one that fainted', said);
}
finish('kalos_legends_test');
