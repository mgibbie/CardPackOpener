// hisui_legends_test.mjs — HISUI's own, ENAMORUS (ow_hisui_legends.js), for a player who may have met her in HOOPA's ring before, and the
// pictures of its maps that only the data shows.
//   1. the table: map, gift and event are ones that the scripts know
//   2. fled: she stays; caught: one, and no second; beaten: she comes along, one
//   3. caught in a ring before: she waits for the other three winds, then no second is given; only knocked out there: she is met here
//   4. the log, and the errands after the last STAR
//   5. outside a cave or a room it is dark (29 of them had a border of green trees), and nobody you have to find is hidden by what stands before them
// No browser: the whole game in node (unova_node_boot.mjs).
//   node overworld/tests/hisui_legends_test.mjs        (OWDATA_OVER=<folder>: files there are used before overworld/data's)
import fs from 'fs';
import { readPng } from '../../tools/sprites/png.mjs';
import { A, Badges, Dex, J, S, Postgame, Story, anew, count, dataFile, enter, fights, flag, fromRing, go, next, odd, person, said, story, talk } from './unova_node_boot.mjs';

const Home = await import('../ow_hisui_legends.js');
const { getBox } = await import('../ow_menukeys.js');
const EV = f => 'FLAG_HISUI_EV_' + f, E = Home.HISUI_HOME[0], CAUGHT = E.flag, WINDS = ['TORNADUS_SEEN', 'THUNDURUS_SEEN', 'LANDORUS_SEEN'].map(EV), WAY = ['SKY_HEALED', 'GENIES_TOLD'].map(EV).concat(WINDS);
const files = Object.entries(J('map_index.json')).filter(([, f]) => /^Hisui/.test(f)), SET = new Set(); let text = '';
if (!files.some(([, f]) => fs.existsSync(dataFile(`scripts/${f}.json`)))) { console.log("HISUI's scripts are not in overworld/data yet (it is still shut): nothing to test. OWDATA_OVER=<a compiled HISUI> tests it before that."); process.exit(0); }
const KNOWN = new Set(), VARS = new Set();
for (const [, f] of files) for (const kind of ['scripts/' + f, `maps/${f}_map`]) {
	let t; try { t = fs.readFileSync(dataFile(kind + '.json'), 'utf8'); } catch { continue; }
	text += t;
	for (const m of t.matchAll(/"((?:FLAG|LOCALID)_(?:TEMP_)?HISUI_[A-Z0-9_]+)"/g)) KNOWN.add(m[1]);
	for (const m of t.matchAll(/"op":\s*"setflag",\s*"flag":\s*"(\w+)"/g)) SET.add(m[1]);
	for (const m of t.matchAll(/"(VAR_\w*HISUI\w*)"/gi)) VARS.add(m[1]);
}
for (const r of ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH']) Badges.crown(r);
Story.setFlag('beat_red'); Story.setFlag('sinnoh_starter_given');
const owned = () => [...S.party, ...getBox()].filter(m => m?.speciesId === 'enamorus').length, fought = () => fights.filter(f => f.species === 'enamorus').length;
function hisui(flags = [], caught = []) {
	anew(flags, { caught: [] });
	const st = JSON.parse(localStorage.getItem('magepunk_story'));
	for (const f of [...KNOWN, CAUGHT]) if (!flags.includes(f)) delete st.flags[f];
	for (const v of VARS) delete st.vars?.[v];
	st.flags.HISUI_BEGUN = true; story(JSON.stringify(st));
	const dex = JSON.parse(localStorage.getItem('magepunk_dex_v1')), rest = l => (l || []).filter(s => s !== 'enamorus');
	localStorage.setItem('magepunk_dex_v1', JSON.stringify({ seen: rest(dex.seen), caught: rest(dex.caught) })); Dex.reloadDex();
	for (const s of caught) Dex.markCaught(s);
	for (const l of [S.party, getBox()]) for (let i = l.length; i--;) if (l[i]?.speciesId === 'enamorus') l.splice(i, 1);
}
const MAP = files.find(([id]) => id === E.maps[0])[1], HER = J(`maps/${MAP}_map.json`).object_events.find(o => /ENAMORUS/.test(o.graphics_id));
const visit = async () => { await enter(MAP, +HER.x, +HER.y + 2); await go(); said.length = fights.length = 0; };
const meet = async result => { next.result = result; if (person(HER.local_id)) { await talk(HER.local_id, ['z']); await go(); } next.result = 'escaped'; };

// ===== 1 =====
A(files.length === 168 && [...text.matchAll(/"flag":\s*"(FLAG_HISUI_GOT_\w+)"/g)].some(m => m[1] === E.gift) && SET.has(EV(E.gone)) && WINDS.every(f => SET.has(f)), 'the table names a map, a gift and events that the scripts know', [files.length]);

// ===== 2 =====
hisui(); await visit(); A(!person(HER.local_id), 'ENAMORUS: not there before her time');
hisui(WAY); await visit(); A(!!person(HER.local_id), 'ENAMORUS: there when the other three winds are drawn');
await meet('escaped'); A(fought() === 1 && !flag(EV(E.gone)) && !flag(CAUGHT) && !owned(), 'ENAMORUS: fled from, she stays', [fought(), owned()]);
await visit(); await meet('caught'); A(flag(EV(E.gone)) && flag(CAUGHT) && Dex.isCaught('enamorus') && owned() === 1, 'ENAMORUS: caught, one of her', [flag(EV(E.gone)), flag(CAUGHT), owned()]);
await visit(); A(!person(HER.local_id), 'ENAMORUS: ...and she does not sit there any more');
hisui(WAY); await visit(); await meet('victory'); A(flag(EV(E.gone)) && flag(CAUGHT) && Dex.isCaught('enamorus') && owned() === 1, 'ENAMORUS: beaten, she comes along, one of her', [flag(EV(E.gone)), flag(CAUGHT), owned()]);

// ===== 3 =====
hisui([...WAY.slice(0, 4), ...fromRing('enamorus')], ['enamorus']); await visit(); A(!flag(EV(E.gone)), 'caught in a ring: COGITA\'s page still waits for the other three winds');
hisui([...WAY, ...fromRing('enamorus')], ['enamorus']); await visit(); await meet('caught'); A(!fought() && flag(EV(E.gone)) && !owned(), '...then it is full, and no second is given', [fought(), flag(EV(E.gone)), owned()]);
hisui([...WAY, ...fromRing('enamorus')]); await visit(); await meet('caught'); A(fought() === 1 && owned() === 1, 'only knocked out in a ring: she is met here', [fought(), owned()]);

// ===== 4 =====
{
	hisui(WAY); A(Home.hisuiHints().length === 1, 'the log says where the fourth wind blows'); Dex.markCaught('enamorus'); A(!Home.hisuiHints().length && Home.hisuiLegendsCaught() === 1, '...and counts her when you have her');
	const { EXTRA_REGIONS } = await import('../regions_extra.js'), row = EXTRA_REGIONS.find(r => r.region === 'HISUI');
	const bad = [...row.story, ...row.last].filter(e => !SET.has(e.until) || e.text.length >= 170);
	A(row.story.length > 30 && row.last.length > 8 && !bad.length, 'every NEXT line waits for a flag that a script sets', bad.map(e => e.until));
}

// ===== 5 =====
{
	const lay = m => J(`layouts/${m.layout}.json`), snake = n => n.replace('gTileset_', '').replace(/(?<=[a-z0-9])(?=[A-Z])/g, '_').toLowerCase();
	const green = [], maps = files.map(([, f]) => [f, J(`maps/${f}_map.json`)]);
	for (const [f, m] of maps) if (m.map_type === 'MAP_TYPE_UNDERGROUND') { const l = lay(m), c = l.map[0][0] & 1023; if (l.border.flat().some(v => (v & 1023) !== c)) green.push(f); }
	A(!green.length, 'what lies outside a cave is as dark as its own corner', green);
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
	const lost = maps.flatMap(([f, m]) => { const l = lay(m); return m.object_events.filter(o => /HISUI_(?!WISP)/.test(o.graphics_id) && +o.y > 0 && hidden(l, +o.x, +o.y) > .45).map(o => `${f} ${o.local_id.slice(14)} ${o.x},${o.y}`); });
	A(!lost.length, 'nobody stands behind a tree, a roof or an arch where you cannot see them', lost);
}
A(!odd.length, 'nothing went wrong on the way', odd.slice(0, 4));
console.log(`hisui_legends: ${count.pass} passed, ${count.fail} failed`);
process.exit(count.fail ? 1 : 0);
