// galar_legends_test.mjs — GALAR's seven at home (ow_galar_legends.js), for a player who may have met them in HOOPA's rings before.
//   1. the table: every map, flag and event in it is one that the scripts know; the roster counts each once
//   2. fled: it stays; caught: one, and no second; beaten: it comes along, one, and it is not said to come back later
//   3. caught in a ring before: those that nothing waits for are not there; the others know yours, the story goes on, and no second is given
//   4. only knocked out in a ring: it is met here
//   5. the log and the hints
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/galar_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import { A, Badges, Dex, J, S, LEGENDARY_ENCOUNTERS, POSTGAME_LEGENDS, Postgame, Story, anew, battle, count, dataFile, enter, fights, flag, fromRing, go, next, odd, person, said, story, talk } from './unova_node_boot.mjs';

const Home = await import('../ow_galar_legends.js');
const { legendsCaught } = await import('../legendaries_postgame.js');
const { hud } = await import('../ow_core.js'), { getBox } = await import('../ow_menukeys.js');
const ALL = Home.GALAR_HOME.map(e => e.species), EV = f => 'FLAG_GALAR_EV_' + f, CAUGHT = s => 'legend_caught_' + s;
const heard = part => said.some(s => String(s).replace(/\s+/g, ' ').includes(part));
const fought = s => fights.filter(f => f.species === s && !f.opts.noCatch).length;
const owned = s => [...S.party, ...getBox()].filter(m => m?.speciesId === s).length;

const files = Object.entries(J('map_index.json')).filter(([, f]) => /^Galar/.test(f)), KNOWN = new Set(), SET = new Set(), VARS = new Set();
if (!files.some(([, f]) => fs.existsSync(dataFile(`scripts/${f}.json`)))) { console.log("GALAR's scripts are not in overworld/data yet (it is still shut): nothing to test. OWDATA_OVER=<a compiled GALAR> tests it before that."); process.exit(0); }
let text = '';
for (const [, f] of files) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	let t; try { t = fs.readFileSync(dataFile(kind + '.json'), 'utf8'); } catch { continue; }
	text += t;
	for (const m of t.matchAll(/"((?:FLAG|LOCALID)_GALAR_[A-Z0-9_]+)"/g)) KNOWN.add(m[1]);
	for (const m of t.matchAll(/"op":\s*"setflag",\s*"flag":\s*"(\w+)"/g)) SET.add(m[1]);
	for (const m of t.matchAll(/"(VAR_\w*GALAR\w*)"/gi)) VARS.add(m[1]);
}
A(files.length > 250 && KNOWN.size > 500, "GALAR's scripts are here", [files.length, KNOWN.size]);
for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
Story.setFlag('beat_red'); Story.setFlag('sinnoh_starter_given');
function galar(flags = [], { caught = [] } = {}) {
	anew(flags, { caught: [] });
	const st = JSON.parse(localStorage.getItem('magepunk_story'));
	for (const f of [...KNOWN, ...ALL.map(CAUGHT), 'UNOVA_BEGUN', 'KALOS_BEGUN', 'ALOLA_BEGUN']) if (!flags.includes(f)) delete st.flags[f];
	for (const v of VARS) delete st.vars?.[v];
	st.flags.GALAR_BEGUN = true;
	story(JSON.stringify(st));
	const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')), rest = l => (l || []).filter(s => !ALL.includes(s));
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: rest(dex.seen), caught: rest(dex.caught) })); Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	for (let i = S.party.length; i--;) if (ALL.includes(S.party[i]?.speciesId)) S.party.splice(i, 1);
	const box = getBox(); for (let i = box.length; i--;) if (ALL.includes(box[i]?.speciesId)) box.splice(i, 1);
	hud.textContent = '';
}
/** [map file, the one you talk to, the save in which it stands there, the event that its scene ends with] */
const AT = {
	eternatus: null,   // (its battle is a scene that starts by itself: galar_walk_2_test.mjs plays it; here: its row, and part 3's word)
	zacian: ['GalarTowerSummit', 'HOP_ROOF', ['SKY_CLEAR', 'PLANT_CLEARED'], 'ROOF_CALM'],
	zarude: ['GalarForestOfFocus', 'ZARUDE_VINES', ['UNIFORMS_BACK'], 'ZARUDE_MET'],
	regieleki: ['GalarSplitDecisionRuins', 'LEFT_STONE', ['ICE_STILL'], 'ELEKI_MET'],
	regidrago: ['GalarSplitDecisionRuins', 'RIGHT_STONE', ['ICE_STILL'], 'DRAGO_MET'],
	glastrier: ['GalarSnowslideSlope', 'HORSE_HOME', ['KING_RIDES'], 'ICE_HORSE'],
	spectrier: ['GalarOldCemetery', 'HORSE_HOME', ['KING_RIDES'], 'SHADE_HORSE'],
};
const idOf = ([map, end]) => J(`maps/${map}_map.json`).object_events.map(e => e.local_id).find(l => String(l).endsWith('_' + end));
const see = at => person(idOf(at));
const visit = async at => { const o = J(`maps/${at[0]}_map.json`).object_events.find(e => e.local_id === idOf(at)); await enter(at[0], o.x, o.y + 2); await go(); said.length = fights.length = 0; };
const meet = async (at, result) => { next.result = result; if (see(at)) { await talk(idOf(at)); await go(); } next.result = 'escaped'; };

// ===== 1 =====
{
	const maps = new Set(files.map(([id]) => id)), given = new Set([...text.matchAll(/"flag":\s*"(FLAG_GALAR_GOT_\w+)"/g)].map(m => m[1]));
	const bad = Home.GALAR_HOME.flatMap(e => [...e.maps.filter(m => !maps.has(m)), ...(e.species !== 'zarude' && !given.has(e.gift) ? [e.gift] : []), ...(e.gone && !SET.has(EV(e.gone)) ? [e.gone] : []), ...(battle.data.species[e.species]?.num === e.dex ? [] : [e.species])]);
	A(ALL.length === 7 && !bad.length, 'every map, gift and event in the table is one that the scripts know', bad);
	A(!ALL.includes('zamazenta') && !/"species":\s*"SPECIES_ZAMAZENTA"/.test(text), 'ZAMAZENTA is not given in GALAR, and not in the table: its ring keeps it');
	const rings = Object.values(LEGENDARY_ENCOUNTERS).flat().map(e => e.species), rows = Object.values(POSTGAME_LEGENDS).flat();
	A(!rings.some(r => ALL.includes(r)) && rows.length === 32 && rings.filter(r => r === 'zamazenta').length === 1, 'none of the seven stands in a ring any more; the other 32 rings stay, ZAMAZENTA\'s too', [rows.length, rings.filter(r => ALL.includes(r))]);
	galar(); const n = legendsCaught(); Story.setFlag(CAUGHT('eternatus')); A(legendsCaught() === n + 1, 'one caught in a ring before still counts');
	const roster = Postgame.legendRoster(); A(ALL.every(s => roster.filter(r => r === s).length === 1), 'the roster has each of them once');
	A(AT && Object.values(AT).every(at => !at || idOf(at)), 'everybody this test talks to is on the maps', Object.values(AT).filter(at => at && !idOf(at)));
}

// ===== 2, 3 and 4 =====
for (const [s, at] of Object.entries(AT)) {
	if (!at) continue;
	const X = s.toUpperCase(), way = at[2].map(EV), done = EV(at[3]), row = Home.galarLegend(s);
	galar([]); await visit(at); A(!see(at), `${X}: not there before its time`);
	galar(way); await visit(at); A(!!see(at), `${X}: there when its way is open`);
	await meet(at, 'escaped'); A(fought(s) === 1 && !flag(done) && !flag(CAUGHT(s)) && !owned(s), `${X}: fled from, it stays`, [fights.map(f => f.species), said.slice(-3)]);
	await visit(at); A(!!see(at), `${X}: ...and is there again`);
	await meet(at, 'caught'); A(flag(done) && flag(CAUGHT(s)) && Dex.isCaught(s) && owned(s) === 1, `${X}: caught, one of it`, [flag(done), flag(CAUGHT(s)), Dex.isCaught(s), owned(s)]);
	galar(way); await visit(at); await meet(at, 'victory');
	A(flag(done) && flag(CAUGHT(s)) && Dex.isCaught(s) && owned(s) === 1 && !/HALL OF FAME/.test(hud.textContent), `${X}: beaten, it comes along, one of it, and nobody says that it comes back`, [flag(done), Dex.isCaught(s), owned(s), String(hud.textContent)]);
	await visit(at); A(!see(at), `${X}: ...and it does not stand there any more`);

	galar([...way, ...fromRing(s)], { caught: [s] }); await visit(at);
	if (row.gone) A(!see(at) && flag(done), `${X} caught in a ring: its place is empty`);
	else {
		await meet(at, 'caught');
		A(!fought(s) && heard('that travels with you') && flag(done) && !owned(s), `${X} caught in a ring: it knows yours, the story goes on, and no second is given`, [fought(s), flag(done), owned(s), said.slice(0, 4)]);
	}
	galar([...way, ...fromRing(s)]); await visit(at); await meet(at, 'caught'); A(fought(s) === 1 && owned(s) === 1, `${X} only knocked out in a ring: it is met here`, [fought(s), owned(s)]);
}

// ===== 5 =====
{
	const label = () => Postgame.postgameLog().map(r => r.label);
	galar([EV('ICE_STILL')]); A(label().some(l => l === 'LEGENDS OF GALAR — 0/7') && label().some(l => /Yellow plates/.test(l)) && !label().some(l => /horse/.test(l)), 'the log counts them, and names only those whose way is open', label());
	galar([EV('ICE_STILL'), ...fromRing('regieleki')], { caught: ['regieleki'] }); A(label().some(l => l === 'LEGENDS OF GALAR — 1/7') && !label().some(l => /Yellow plates/.test(l)), '...and one that you have is counted, not looked for', label());
}
// ===== 6: the NEXT line after the League =====
{
	const { EXTRA_REGIONS } = await import('../regions_extra.js'), row = EXTRA_REGIONS.find(r => r.region === 'GALAR'), next = () => Postgame.postgameObjective();
	A(row.last.every(e => SET.has(e.until) && e.text.length < 170), 'every errand after the League waits for a flag that a script sets', row.last.filter(e => !SET.has(e.until) || e.text.length >= 170).map(e => e.until));
	Story.setFlag('beat_red'); galar([EV('GALAR_CHAMPION')]); await visit(AT.zarude); const before = next(); Badges.crown('GALAR');
	A(!row.last.some(e => e.text === before) && next() === row.last[0].text, "GALAR's Champion is told, while in GALAR, what its story still holds", [before, next()]);
	Story.setFlag(row.last[0].until); A(next() === row.last[1].text, '...one thing after the other', next());
	for (const e of row.last) Story.setFlag(e.until); A(!row.last.some(e => e.text === next()), '...until all of it is done', next());
}
A(!odd.length, 'nothing went wrong on the way', odd.slice(0, 4));
console.log(`galar_legends: ${count.pass} passed, ${count.fail} failed`);
process.exit(count.fail ? 1 : 0);
