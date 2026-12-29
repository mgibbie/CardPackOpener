// unova_battles_test.mjs — UNOVA's teams and wild tables (tools/import_unova_battles.py), as the game reads them.
//   * counts: teams, POKeMON, held items, hand-written movesets, shinies, bosses; grass, water and fishing tables
//   * every trainer a script or a map fights has a team, and every team is fought by someone (but eight)
//   * every species, move and item is one the battle engine knows, and every team can really be built at Lv 100
//   * the fight itself: a leader's team comes out with its items and moves, and wins and loses like any other
//   * wild tables: weights add up, each stands on a map that has the grass or the water, and only its own POKeMON come out
// The levels in the data say who is the strongest of a team; the real ones are your strongest + 0 to 2 (unova_engine_test).
// No browser.
//   node overworld/tests/unova_battles_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const D = path.resolve(HERE, '../data');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 900) : '')); } };
const J = f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'));
globalThis.fetch = async url => { const f = path.join(D, String(url).replace(/^data\//, '')); return fs.existsSync(f) ? new Response(fs.readFileSync(f)) : new Response('', { status: 404 }); };
const Bag = await import('../bag.js');
const { Battle, buildMon } = await import('../battle.js');
const { Encounters, moreRows } = await import('../encounters.js');

const every = J('trainer_teams.json'), wilds = J('encounters.json'), index = J('map_index.json');
const ids = Object.keys(every).filter(k => /^UNOVA_/.test(k)), teams = ids.map(id => ({ id, ...every[id] }));
const mons = teams.flatMap(t => t.party.map(m => ({ ...m, team: t.id })));
const sum = (l, f) => l.reduce((n, x) => n + f(x), 0);

// ===== 1. counts =====
const COUNTS = {
	teams: [teams.length, 483], 'POKeMON in them': [mons.length, 1256], 'that hold something': [mons.filter(m => m.item).length, 268],
	'with moves the source wrote by hand': [mons.filter(m => m.moves).length, 446], 'shiny ones': [mons.filter(m => m.shiny).length, 18],
	'teams of a boss': [teams.filter(t => t.boss).length, 78],
};
for (const [what, [got, want]] of Object.entries(COUNTS)) A(got === want, `${want} ${what}`, `got ${got}`);
const LEADERS = ['ROXIE', 'CHEREN', 'BURGH', 'CILAN', 'SKYLA', 'DRAYDEN', 'SHAUNTAL', 'MARLON'];
A(LEADERS.every(l => [1, 2].every(n => every[`UNOVA_${l}_${l}${n}`]?.boss)), 'the eight leaders are bosses, first meeting and rematch');
A(['MARSHAL_MARSHAL1', 'GRIMSLEY_GRIMSLEY1', 'ELESA_ELESA1', 'COLRESS_COLRESS1', 'N_N1', 'GENESIS_GENESIS1', 'IRIS_IRIS1', 'CYNTHIA_CYNTHIA1'].every(k => every['UNOVA_' + k]?.boss), 'so are the Elite Four and the famous');
A(!teams.some(t => t.boss && /Youngster|Lass|Hiker/.test(t.class)), 'and nobody met on a road is');

// ===== 2. who fights them =====
const stems = fs.readdirSync(path.join(D, 'maps')).filter(f => /^Unova.*_map\.json$/.test(f)).map(f => f.slice(0, -9));
const asked = new Set();
for (const s of [...stems, 'UnovaCalls']) for (const m of fs.readFileSync(path.join(D, 'scripts', s + '.json'), 'utf8').matchAll(/"TRAINER_(UNOVA_\w+)"/g)) asked.add(m[1]);
A([...asked].every(k => every[k]), 'every trainer a script fights has a team', [...asked].filter(k => !every[k]));
// (HILDA and ROSA wait for a girl, and our hero is a boy; the source itself never puts the other two on their maps)
const UNMET = /^UNOVA_(HILDA_HILDA|ROSA_ROSA)_(SNIVY|TEPIG|OSHAWOTT)$|^UNOVA_HIKER_D_HIKER_MISTRALTON_CAVE_2$|^UNOVA_SCHOOL_KIDF_SCHOOL_KIDF_REVERSAL$/;
const unmet = ids.filter(k => !asked.has(k));
A(unmet.length === 8 && unmet.every(k => UNMET.test(k)), 'and every team but eight known ones is fought by someone', unmet);

// ===== 3. the engine knows them =====
const B = new Battle();
await B.init();
const data = B.data;
const lost = { species: [], moves: [], items: [], size: [], levels: [] };
for (const t of teams) {
	if (t.party.length < 1 || t.party.length > 6) lost.size.push(t.id);
	for (const m of t.party) {
		if (!data.species[m.s]) lost.species.push(`${t.id} ${m.s}`);
		for (const v of m.moves || []) if (!data.moves[v]) lost.moves.push(`${t.id} ${v}`);
		if ((m.moves || []).length > 4 || m.moves?.length === 0) lost.moves.push(`${t.id} ${m.moves.length} moves`);
		if (m.item && !Bag.ITEMS[m.item]) lost.items.push(`${t.id} ${m.item}`);
		if (!(m.l >= 1 && m.l <= 100)) lost.levels.push(`${t.id} ${m.l}`);
	}
	if (!t.class || !t.name || /[<>@_#]/.test(t.class + t.name)) lost.size.push(`${t.id}: ${t.class} ${t.name}`);
}
for (const [k, l] of Object.entries(lost)) A(!l.length, `teams: no ${k} the game does not know`, l);
const empty = mons.filter(m => { const x = buildMon(m.s, 100, data); return !x || !(x.maxHP > 0) || !x.moves?.length || x.level !== 100; });
A(!empty.length, 'each of them can be built at Lv 100, with moves', empty.map(m => `${m.team} ${m.s}`));
const useless = mons.filter(m => (m.moves || []).length && m.moves.every(v => data.moves[v].category === 'Status') && m.moves.length === 4);
A(!useless.length, 'nobody came with four moves that cannot hurt', useless.map(m => `${m.team} ${m.s}`));

// ===== 4. a leader's team, in a real battle =====
globalThis.Image = class { set src(_) { setTimeout(() => this.onerror && this.onerror(new Error('no pictures here')), 0); } };
B._loadSprite = null;
{
	const t = every.UNOVA_MARLON_MARLON1;
	const foes = t.party.map(m => { const x = buildMon(m.s, 50, data); if (m.item) x.heldItem = m.item; if (m.moves) x.moves = m.moves.map(id => ({ id, name: data.moves[id].name, pp: 10, maxPp: 10 })); return x; });
	const me = buildMon('zekrom', 100, data);
	me.moves = [{ id: 'thunderbolt', name: 'THUNDERBOLT', pp: 99, maxPp: 99 }];
	Object.assign(me.stats, { spa: 9999, spe: 9999 });
	let result = null;
	await B.startTrainer([me], foes, { displayName: t.class + ' ' + t.name, name: t.name, reward: 0, boss: true }, r => { result = r; });
	const held = foes.filter(f => f.heldItem).length;
	A(B.active && foes.length === t.party.length && held === t.party.filter(m => m.item).length, "a leader's battle starts, with everything the team holds", { n: foes.length, held });
	for (let i = 0; i < 6000 && !result; i++) { B.update?.(0.25); if (i % 2) B.key('z'); if (i % 200 === 0) await new Promise(r => setTimeout(r, 0)); }
	A(result === 'victory' && foes.every(f => f.curHP === 0), '...and it can be won, to the last of them', { result, left: foes.map(f => f.curHP) });
}

// ===== 5. the wild =====
const maps = Object.keys(wilds).filter(k => /^MAP_UNOVA_/.test(k));
const tables = kind => maps.filter(m => wilds[m][kind]).map(m => ({ map: m, ...wilds[m][kind] }));
const land = tables('land'), water = tables('water'), fishing = tables('fishing');
A(maps.length === 101 && land.length === 80 && water.length === 38 && fishing.length === 56, '101 maps with wild POKeMON: 80 with grass or a cave floor, 38 with water, 56 to fish in', [maps.length, land.length, water.length, fishing.length]);
A(maps.every(m => index[m]), 'each of them is a map', maps.filter(m => !index[m]));
A(land.every(t => t.slots.length === 10 && sum(t.slots, s => s.w) === 100) && water.every(t => t.slots.length === 3 && sum(t.slots, s => s.w) === 100), 'every slot table adds up to 100');
A(fishing.every(t => t.slots.length === 10 && [[0, 2], [2, 5], [5, 10]].every(([a, b]) => sum(t.slots.slice(a, b), s => s.w) === 256)), 'and each rod has its own share of the ten fishing slots');
A([...land, ...water, ...fishing].every(t => t.raw && t.rate > 0 && t.rate <= 100 && t.slots.every(s => data.species[s.id] && s.min > 0 && s.max >= s.min)), 'every one of them is a POKeMON we have, at a sane level and rate');
{
	const enc = new Encounters(); enc.data = wilds;
	const odd = [];
	for (const t of [...land, ...water]) for (const phase of ['morning', 'day', 'night']) for (let i = 0; i < 12; i++) {
		const kind = land.includes(t) ? 'land' : 'water', got = enc.pick(t.map, kind, phase);
		if (!got || ![...t.slots, ...moreRows(t.map, kind, phase)].some(s => s.id === got.id)) odd.push(`${t.map} ${phase} ${got?.id}`);
	}
	A(!odd.length, 'only what the table and its rarer rows (encounters_more.js) list comes out, by day and by night (no night guests from other regions)', odd);
	const dry = fishing.filter(t => [1, 2, 3].some(rod => !enc.fish(t.map, rod)));
	A(!dry.length, 'every rod catches something wherever there is a fishing table', dry.map(t => t.map));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
