// gen_designwiki.mjs — rebuild the design-wiki data (designwiki/data/*.json) from the LIVE
// web-game data (overworld/data/*), so the wiki reflects the current game: repaired fakemon
// movesets/abilities, day/night wild encounters, and the fakemon now on trainers.
//
// Regenerates pokemon.json, moves.json, abilities.json in full, and REFRESHES regions.json in
// place — reusing the existing region/map/trainer skeleton but pulling every encounter table
// and trainer team from the current data. Ability descriptions are carried over from the
// existing abilities.json (the game data has none).
//   node tools/gen_designwiki.mjs   (from the repo root)
import fs from 'fs';
import path from 'path';
import { nameAbilities } from '../overworld/ability_names.js';

const DATA = path.resolve('overworld/data');
const WIKI = path.resolve('designwiki/data');
const rd = f => JSON.parse(fs.readFileSync(path.join(DATA, f), 'utf8'));
const S = rd('species_battle.json'), AB = nameAbilities(rd('species_abilities.json')), EX = rd('species_extra.json');
const MV = rd('moves_battle.json'), ENC = rd('encounters.json'), ROST = rd('trainers.json').rosters;
const DN = (await import('../overworld/encounters_daynight.js')).DAYNIGHT;
const FREM = (await import('../overworld/encounters_frem_night.js')).FREM_NIGHT;
const MORE = (await import('../overworld/encounters_more.js')).MORE;
const abName = id => (AB._names && AB._names[id]) || id.replace(/(^|[-_])(\w)/g, (_, s, c) => (s ? ' ' : '') + c.toUpperCase());
const speciesIds = Object.keys(S);

// ---------- pokemon.json ----------
const pokemon = {};
for (const id of speciesIds) {
	const s = S[id];
	pokemon[id] = {
		id, num: s.num || 0, name: s.name || abName(id), sprite: s.sprite || '',
		types: s.types || [], baseStats: s.baseStats || {}, battleScale: s.battleScale || 1,
		abilities: (Array.isArray(AB[id]) ? AB[id] : []).map(abName),
		levelUpLearnset: s.learnset || [],
		learnset: (EX[id] && EX[id].learn) || [],
	};
}

// ---------- moves.json (with a reverse learnedBy index) ----------
const moves = {};
for (const id of Object.keys(MV)) {
	if (id.startsWith('_')) continue;
	const m = MV[id];
	moves[id] = { name: m.name || id, category: m.category || 'Status', basePower: m.power || 0, accuracy: typeof m.acc === 'number' ? m.acc : 100, type: m.type || 'Normal', pp: m.pp || 0, priority: m.priority || 0, learnedBy: [] };
}
for (const id of speciesIds) {
	const num = S[id].num || 0;
	for (const [lv, mv] of (S[id].learnset || [])) if (moves[mv]) moves[mv].learnedBy.push({ pokemon: id, how: 'Lv ' + lv, num });
	for (const mv of ((EX[id] && EX[id].learn) || [])) if (moves[mv] && !moves[mv].learnedBy.some(e => e.pokemon === id)) moves[mv].learnedBy.push({ pokemon: id, how: 'TM/Egg', num });
}

// ---------- abilities.json (carry descriptions over; rebuild the pokemon index) ----------
const oldAb = JSON.parse(fs.readFileSync(path.join(WIKI, 'abilities.json'), 'utf8'));
const desc = {}; for (const k in oldAb) if (oldAb[k] && oldAb[k].description) desc[k] = oldAb[k].description;
const abIndex = {};
for (const id of speciesIds) for (const a of (Array.isArray(AB[id]) ? AB[id] : [])) (abIndex[a] = abIndex[a] || []).push(id);
const abilities = {};
for (const a of Object.keys(abIndex).sort()) abilities[a] = { id: a, name: abName(a), description: desc[a] || '', pokemon: abIndex[a] };

// ---------- regions.json (refresh encounters + trainer teams in the existing skeleton) ----------
const regions = JSON.parse(fs.readFileSync(path.join(WIKI, 'regions.json'), 'utf8'));
const slotMap = arr => (arr || []).map(s => ({ species: s.id, minLevel: s.min, maxLevel: s.max, weight: s.w }));
function encountersFor(mapId) {
	const out = [];
	const base = ENC[mapId] || {};
	for (const method of ['land', 'water', 'fishing', 'rock_smash']) if (base[method]?.slots?.length) out.push({ method, rate: base[method].rate || 0, slots: slotMap(base[method].slots) });
	const landRate = base.land?.rate || 10;
	// authentic Johto/JohKanto per-time grass tables
	if (DN[mapId]?.land) for (const ph of ['morning', 'day', 'night']) if (DN[mapId].land[ph]?.length) out.push({ method: 'grass (' + ph + ')', rate: landRate, slots: slotMap(DN[mapId].land[ph]) });
	// FireRed/Emerald fakemon night list
	if (FREM[mapId]?.land?.night?.length) out.push({ method: 'grass (night)', rate: landRate, slots: slotMap(FREM[mapId].land.night) });
	// the rarer ones beside those tables (their weight is a percent of the place's rolls)
	const ROD = { 1: 'old rod', 2: 'good rod', 3: 'super rod' }, name = { land: 'grass', water: 'water', fishing: 'fishing', rock_smash: 'rock_smash', headbutt: 'headbutt', bug_contest: 'bug-catching contest' };
	for (const kind of Object.keys(name)) {
		const by = {};
		for (const s of MORE[mapId]?.[kind] || []) (by[[s.rod ? ROD[s.rod] : name[kind], 'rare', s.time === 'day' ? 'by day' : s.time === 'night' ? 'at night' : ''].filter(Boolean).join(', ')] ||= []).push(s);
		for (const how of Object.keys(by)) out.push({ method: how, rate: base[kind]?.rate || landRate, slots: slotMap(by[how]) });
	}
	return out;
}
for (const r in regions) for (const mapId in regions[r].maps) {
	const m = regions[r].maps[mapId];
	m.encounters = encountersFor(mapId);
	m.trainers = (m.trainers || []).map(t => {
		const ro = ROST[t.script];
		return ro ? { script: t.script, name: ro.name || t.name, class: ro.class || t.class, party: (ro.party || []).map(p => ({ species: p.s, level: p.l })) } : t;
	});
}

// match the repo's existing formatting: pokemon/moves/abilities minified, regions pretty
fs.writeFileSync(path.join(WIKI, 'pokemon.json'), JSON.stringify(pokemon));
fs.writeFileSync(path.join(WIKI, 'moves.json'), JSON.stringify(moves));
fs.writeFileSync(path.join(WIKI, 'abilities.json'), JSON.stringify(abilities));
fs.writeFileSync(path.join(WIKI, 'regions.json'), JSON.stringify(regions, null, 1));
console.log(`Wrote designwiki/data: ${speciesIds.length} pokemon, ${Object.keys(moves).length} moves, ${Object.keys(abilities).length} abilities, ${Object.keys(regions).length} regions.`);

// ---------- sprites ----------
// The wiki serves its own copy of the sprite files (it is deployed as a static
// site, and overworld/data is a separate Pages project). Nothing kept the two in
// step, so every sprite added since the folder was first populated 404s and the
// wiki's onerror handler quietly removes the image — which is how 101 alternate
// forms ended up showing their BASE species' art: pokemon.json pointed at the
// base sprite, and the form sprite was not there to point at anyway.
// Copy anything referenced but missing, so the folder can never drift again.
{
	const SPR_SRC = path.join(DATA, 'pokemon');
	const SPR_DST = path.resolve('designwiki/sprites');
	fs.mkdirSync(SPR_DST, { recursive: true });
	const want = new Set(Object.values(pokemon).map(p => p.sprite).filter(Boolean));
	let copied = 0, absent = 0;
	// ...and REFRESH a copy whose art changed under the same name (107 form fronts
	// were minisprites, replaced in place by tools/gen_form_sprites.py) — copying
	// only missing files left the wiki on the old art forever.
	for (const f of want) {
		const dst = path.join(SPR_DST, f);
		const src = path.join(SPR_SRC, f);
		if (!fs.existsSync(src)) { absent++; continue; }
		if (fs.existsSync(dst) && fs.readFileSync(src).equals(fs.readFileSync(dst))) continue;
		fs.copyFileSync(src, dst);
		copied++;
	}
	console.log(`Sprites: ${want.size} referenced, ${copied} copied in or refreshed, ${absent} with no source art.`);
}
