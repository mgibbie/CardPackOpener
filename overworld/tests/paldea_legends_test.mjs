// paldea_legends_test.mjs — PALDEA's thirty-two at home (ow_paldea_legends.js), for a player who may have met them in HOOPA's rings before.
//   1. the table: maps, gifts, events and the scripts' own flags are ones that the scripts know
//   2. whoever stands somewhere: not before its time; fled: it stays; caught: one of it, and it is gone; beaten: gone, and back after a HALL OF FAME
//   3. caught in a ring: its place is empty. Only knocked out there: it is met here
//   4. whoever comes along: had from a ring, no second is given (the flags of its gift are set beforehand); otherwise none of them is
//   5. the log, the errands, and nobody you have to find is hidden by what stands before them
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/paldea_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import { readPng } from '../../tools/sprites/png.mjs';
import { A, Badges, Dex, J, S, Story, anew, count, dataFile, enter, fights, flag, fromRing, go, next, odd, person, press, returnFaintedLegendaries, said, story, talk } from './unova_node_boot.mjs';

const Home = await import('../ow_paldea_legends.js');
const { getBox } = await import('../ow_menukeys.js');
const EV = f => 'FLAG_PALDEA_EV_' + f, HOME = Home.PALDEA_HOME, STAND = HOME.filter(e => e.gone), COME = HOME.filter(e => !e.gone);
const files = Object.entries(J('map_index.json')).filter(([, f]) => /^Paldea/.test(f)), SET = new Set(); let text = '';
if (!fs.existsSync(dataFile('scripts/PaldeaCaboPoco.json'))) { console.log("PALDEA's scripts are not in overworld/data yet (it is still shut): nothing to test. OWDATA_OVER=<a compiled PALDEA> tests it before that."); process.exit(0); }
const KNOWN = new Set(), VARS = new Set();
for (const [, f] of files) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	let t; try { t = fs.readFileSync(dataFile(kind + '.json'), 'utf8'); } catch { continue; }
	text += t;
	for (const m of t.matchAll(/"((?:FLAG|LOCALID)_(?:TEMP_)?PALDEA_[A-Z0-9_]+)"/g)) KNOWN.add(m[1]);
	for (const m of t.matchAll(/"op":\s*"setflag",\s*"flag":\s*"(\w+)"/g)) SET.add(m[1]);
	for (const m of t.matchAll(/"(VAR_\w*PALDEA\w*)"/gi)) VARS.add(m[1]);
}
for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
Story.setFlag('beat_red'); Story.setFlag('sinnoh_starter_given');
const of = s => [...S.party, ...getBox()].filter(m => m?.speciesId === s).length, fought = s => fights.filter(f => f.species === s).length, ALL = new Set(HOME.map(e => e.species));
function paldea(flags = [], caught = []) {
	anew(flags, { caught: [] });
	const st = JSON.parse(localStorage.getItem('magepunk_story'));
	for (const f of [...KNOWN, ...HOME.flatMap(e => [e.flag, e.ko])]) if (f && !flags.includes(f)) delete st.flags[f];
	for (const v of VARS) delete st.vars?.[v];
	st.flags.PALDEA_BEGUN = true; story(JSON.stringify(st));
	const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')), rest = l => (l || []).filter(s => !ALL.has(s));
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: rest(dex.seen), caught: rest(dex.caught) })); Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	for (const l of [S.party, getBox()]) for (let i = l.length; i--;) if (ALL.has(l[i]?.speciesId)) l.splice(i, 1);
}
const fileOf = new Map(files), maps = files.map(([, f]) => [f, J(`maps/${f}_map.json`)]), lay = m => J(`layouts/${m.layout}.json`);

// ===== 1 =====
A(files.length > 250 && HOME.length === 32 && new Set(HOME.map(e => e.species)).size === 32, 'thirty-two of them, and PALDEA has its maps', [files.length, HOME.length]);
{
	const bad = HOME.flatMap(e => [...e.maps.filter(m => !fileOf.has(m)), ...[e.gone, ...e.gifts, e.after && EV(e.after)].filter(f => f && !SET.has(f))]);
	A(!bad.length, 'the table names maps, gifts and events that the scripts know', bad);
	const given = [...new Set([...text.matchAll(/"flag":\s*"(FLAG_PALDEA_GOT_\w+_GIVE_POKEMON_\w+)"/g)].map(m => m[1]))].filter(f => ALL.has(f.split('_GIVE_POKEMON_')[1].toLowerCase())), have = COME.flatMap(e => e.gifts);
	A(given.length === have.length && given.every(f => have.includes(f)), 'every gift of one of them is in the table', given.filter(f => !have.includes(f)));
}

// ===== 2 and 3 =====
for (const e of STAND) {
	const f = fileOf.get(e.maps[0]), id = e.gone.replace('FLAG_PALDEA_GONE_', 'LOCALID_PALDEA_'), it = J(`maps/${f}_map.json`).object_events.find(o => o.local_id === id), N = e.name, W = [EV(e.after), ...({ okidogi: [EV('CORNERSTONE_HELD')], munkidori: [EV('WELLSPRING_HELD')], fezandipiti: [EV('HEARTHFLAME_HELD')] }[e.species] || [])];
	if (!it) { A(false, `${N} stands on ${f}`, id); continue; }
	const visit = async () => { await enter(f, +it.x, +it.y + 1); await go(); said.length = fights.length = 0; }, here = () => !!person(id);
	const meet = async result => { next.result = result; if (here()) { const n = person(id); await press(n.tx, n.ty, ['z'], e.species === 'munkidori' ? [[0, -1, 'down']] : undefined); await go(); }   // (MUNKIDORI sits with its back to the pond)
		 next.result = 'escaped'; };
	const why = [], is = (ok, what) => { if (!ok) why.push(what); };
	if (!/SHRINE/.test(e.maps[0])) { paldea(); await visit(); is(!here(), 'there before its time'); }   // (a shrine's own door is what opens late)
	paldea(W); await visit(); is(here() && Home.paldeaHint(e.species) === e.hint, 'not there in its time, or no hint');
	await meet('escaped'); await visit(); is(here() && !flag(e.flag) && !of(e.species), 'fled from, it did not stay');
	await meet('caught'); await visit(); is(!here() && flag(e.flag) && Dex.isCaught(e.species) && of(e.species) === 1 && !Home.paldeaHint(e.species), 'caught: not exactly one, or still there');
	returnFaintedLegendaries(); await visit(); is(!here(), 'caught, and back after a HALL OF FAME');
	paldea(W); await visit(); await meet('victory'); await visit(); is(!here() && flag(e.ko) && !of(e.species) && !Home.paldeaHint(e.species), 'beaten, and still there');
	const back = returnFaintedLegendaries(); await visit(); is(back.includes(e.species) && here(), 'beaten: not back after a HALL OF FAME');
	paldea([...W, ...fromRing(e.species)], [e.species]); await visit(); is(!here(), 'caught in a ring, and here too');
	paldea([...W, ...fromRing(e.species)]); await visit(); is(here(), 'knocked out in a ring: not met here'); await meet('caught'); is(of(e.species) === 1, 'knocked out in a ring: not to be caught here');
	A(!why.length, `${N}: met, fled from, caught, beaten and back, known from a ring`, why);
}

// ===== 4 =====
for (const e of COME) {
	const f = fileOf.get(e.maps[0]), m = J(`maps/${f}_map.json`), w = m.warp_events[0] || { x: 5, y: 5 };
	paldea([...fromRing(e.species)], [e.species]); await enter(f, +w.x, +w.y); await go(); const had = e.gifts.every(g => flag(g));
	paldea([...fromRing(e.species)]); await enter(f, +w.x, +w.y); await go(); const not = e.gifts.some(g => flag(g));
	paldea(); await enter(f, +w.x, +w.y); await go();
	A(had && !not && !e.gifts.some(g => flag(g)), `${e.name}: had from a ring, no second; only knocked out there, or never met: it comes along`, [had, not]);
}
{
	const E = Home.paldeaLegend('ogerpon'), f = fileOf.get(E.maps[0]), W = [EV('KIERAN_BESTED_FOUR_TIMES'), EV('TOWN_TOLD')], id = J(`maps/${f}_map.json`).object_events.find(o => /OGERPON/.test(o.graphics_id)), visit = async () => { await enter(f, +id.x, +id.y + 2); await go(); said.length = fights.length = 0; };
	paldea(W); await visit(); next.result = 'victory'; await talk(id.local_id, ['z']); await go(); next.result = 'escaped';
	A(flag(EV('OGERPON_WON')) && of('ogerpon') === 1 && fought('ogerpon') === 4, 'OGERPON tries you four times and goes with you, one of her', [of('ogerpon'), fought('ogerpon')]);
}

// ===== 5 =====
{
	paldea([EV('FOUR_HOME')]); A(Home.paldeaHints().length === 12, 'the log has a line for each of the twelve in AREA ZERO', Home.paldeaHints().length);
	const row = J('../regions_extra.json').find?.(r => r.region === 'PALDEA') || JSON.parse(fs.readFileSync(new URL('../regions_extra.json', import.meta.url), 'utf8')).find(r => r.region === 'PALDEA');
	const bad = [...row.story, ...row.last].filter(e => !SET.has(e.until) || e.text.length >= 170);
	A(row.story.length > 30 && row.last.length > 30 && !bad.length, 'every NEXT line waits for a flag that a script sets', bad.map(e => `${e.until} ${e.text.length}`));
	const blank = row.fly.filter(p => !fileOf.has(p.map)); A(row.fly.length > 30 && !blank.length, 'every place to fly to is a map', blank.map(p => p.map));
}
{
	const snake = n => n.replace('gTileset_', '').replace(/(?<=[a-z0-9])(?=[A-Z])/g, '_').toLowerCase();
	const sheets = new Map(), side = (n, prim) => { const k = n + prim; if (!sheets.has(k)) { const p = readPng(dataFile(`tilesets/emerald_${snake(n)}_tiles.png`)); sheets.set(k, { p, m: J(`tilesets/emerald_${prim ? 'primary' : 'secondary'}_${snake(n)}_metatiles.json`) }); } return sheets.get(k); };
	// the share of a standing person (16 x 24, feet on the tile) under the layer that is drawn over people
	const hidden = (l, x, y) => {
		const P = side(l.primary_tileset, true), X = side(l.secondary_tileset, false), cap = (P.p.h / 16 / 8) * (P.p.w / 8); let n = 0;
		for (let r = 0; r < 2; r++) {
			const v = l.map[y - 1 + r]?.[x] & 1023, [s, i] = v < cap ? [P, v] : [X, v - cap], t = s.m.metatiles[i]; if (!t || ((s.m.attributes[i] >>> 29) & 3) === 1) continue;
			for (let j = 0; j < 4; j++) { const q = t[4 + j]; if (!q || (!r && j < 2)) continue; const id = q & 1023, [sh, k] = id < cap ? [P.p, id] : [X.p, id - cap], c = sh.w / 8, x0 = k % c * 8, y0 = Math.floor(k / c) * 8; for (let a = 0; a < 64; a++) if (sh.d[((y0 + (a >> 3)) * sh.w + x0 + (a & 7)) * 4 + 3]) n++; }
		}
		return n / 384;
	};
	const green = maps.filter(([, m]) => m.map_type === 'MAP_TYPE_UNDERGROUND').filter(([, m]) => { const l = lay(m), c = l.map[0][0] & 1023; return l.border.flat().some(v => (v & 1023) !== c); }).map(([f]) => f);
	A(!green.length, 'what lies outside a cave is as dark as its own corner', green);
	const lost = maps.flatMap(([f, m]) => { const l = lay(m); return m.object_events.filter(o => !/ITEM_BALL/.test(o.graphics_id) && +o.y > 0 && hidden(l, +o.x, +o.y) > .45).map(o => `${f} ${o.local_id?.slice(15)} ${o.x},${o.y}`); });
	A(!lost.length, 'nobody stands behind a tree, a roof or an arch where you cannot see them', lost);
}
A(!odd.length, 'nothing went wrong on the way', odd.slice(0, 4));
console.log(`paldea_legends: ${count.pass} passed, ${count.fail} failed`);
process.exit(count.fail ? 1 : 0);
