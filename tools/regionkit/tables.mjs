// tables.mjs: what the game already has. Read only.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { key, norm } from './names.mjs';

const json = f => JSON.parse(fs.readFileSync(f, 'utf8'));

/** A word list that finds by norm() and knows what was nearly meant. */
export class Words {
	constructor(kind, rows) { this.kind = kind; this.m = new Map(); this.shown = new Map(); for (const [id, name] of rows) this.add(id, name); }
	add(id, ...names) { for (const n of [id, ...names]) if (n && !this.m.has(norm(n))) { this.m.set(norm(n), id); this.shown.set(norm(n), n); } }
	find(w) { return this.m.get(norm(w)) ?? null; }
	/** [[id, name, ...]] */
	rows() { const by = new Map(); for (const [n, id] of this.m) by.set(id, [...(by.get(id) || [id]), this.shown.get(n)]); return [...by.values()]; }
	near(w) {
		const a = norm(w); let best = null, score = Math.max(2, Math.floor(a.length / 3)) + 1;
		for (const b of this.m.keys()) { if (Math.abs(a.length - b.length) >= score) continue; const d = dist(a, b, score); if (d < score) { score = d; best = b; } }
		return best ? this.shown.get(best) : null;
	}
	/** '; did you mean "X"?' or nothing */
	hint(w) { const n = this.near(w); return n ? `; did you mean "${n}"?` : ''; }
}
function dist(a, b, max) {
	let row = [...Array(b.length + 1).keys()];
	for (let i = 1; i <= a.length; i++) {
		const next = [i];
		for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
		if (Math.min(...next) >= max) return max;
		row = next;
	}
	return row[b.length];
}

export const WEATHER = { none: 'NONE', sunny: 'SUNNY', rain: 'RAIN', thunderstorm: 'RAIN_THUNDERSTORM', downpour: 'DOWNPOUR', snow: 'SNOW', hail: 'HAIL', sandstorm: 'SANDSTORM', ash: 'VOLCANIC_ASH', fog: 'FOG_HORIZONTAL', shade: 'SHADE' };
export const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

// what a picture says of a trainer's class; the rest is read off the file name ("bug_catcher" -> Bug Catcher)
const CLASS_BY_PICTURE = { cooltrainerf: 'Cooltrainer', cooltrainerm: 'Cooltrainer', swimmerfland: 'Swimmer F', swimmerfwater: 'Swimmer F', swimmermland: 'Swimmer M', swimmermwater: 'Swimmer M', fisher: 'Fisherman', blackbelt: 'Black Belt', schoolkidf: 'School Kid', psychicf: 'Psychic', psychicm: 'Psychic', rangerf: 'Pkmn Ranger', rangerm: 'Pkmn Ranger', breederf: 'Pkmn Breeder', breederm: 'Pkmn Breeder', pokefanf: 'Pokefan', pokefanm: 'Pokefan', acetrainerf: 'Ace Trainer', acetrainerm: 'Ace Trainer', pokemaniacfrlg: 'Pokemaniac', cyclistm: 'Cyclist', workerm: 'Worker', workerf: 'Worker' };

/** `more`: folders built like the data folder, for what the game does not have yet: tilesets, layouts, people. */
export async function readTables(dataDir, engineDir, more = []) {
	const D = f => path.join(dataDir, f), E = f => path.join(engineDir, f);
	const T = { dataDir, engineDir, dirs: [...more, dataDir] };
	T.layoutDirs = region => [...(region ? [path.join(region, 'ground', 'layouts')] : []), ...T.dirs.map(d => path.join(d, 'layouts'))];
	const mod = f => import(pathToFileURL(path.resolve(E(f))).href);
	const bag = await mod('bag.js');
	T.itemRows = bag.ITEMS;
	T.items = new Words('item', Object.entries(bag.ITEMS).map(([id, r]) => [id, r.name]));
	T.items.add('pokeball', 'Poke Ball');
	const species = json(D('species_index.json'));
	T.species = new Words('POKeMON', Object.entries(species).map(([id, r]) => [id, r.name]));
	T.speciesRows = species;
	T.abilitiesOf = json(D('species_abilities.json'));
	T.abilities = new Words('ability', [...new Set(Object.values(T.abilitiesOf).flat())].map(a => [a]));
	const moves = json(D('moves_battle.json'));
	T.moves = new Words('move', Object.entries(moves).map(([id, r]) => [id, r.name]));
	// the engine has a TM for every move, named by the move (`tminfestation`)
	for (const [id, r] of Object.entries(moves)) T.items.add('tm' + id, 'TM ' + (r.name || id));
	T.itemName = id => bag.nameOf(id);
	T.itemSym = id => { const tm = /^tm/.test(id) && !T.itemRows[id] && moves[id.slice(2)]; if (tm) { const m = key(tm.name || id.slice(2)); return 'ITEM_TM_' + (norm(m) === id.slice(2) ? m : id.slice(2).toUpperCase()); } const s = key(T.itemRows[id]?.name || ''); return 'ITEM_' + (norm(s) === id ? s : id.toUpperCase()); };
	const people = [...new Set(T.dirs.map(d => path.join(d, 'people')).filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d)))].filter(f => f.endsWith('.png')).map(f => f.slice(0, -4));
	const looks = await mod('people_looks.js');
	T.pictures = new Words('picture', people.map(p => [p.toUpperCase(), p]));
	for (const g of looks.EXTRA_ART) T.pictures.add(g.replace('OBJ_EVENT_GFX_', ''));
	for (const g of Object.keys(looks.THINGS)) T.pictures.add(g.replace('OBJ_EVENT_GFX_', ''));
	T.monPictures = new Words('picture', [...new Set(T.dirs.map(d => path.join(d, 'pokemon_ow')).filter(d => fs.existsSync(d)).flatMap(d => fs.readdirSync(d)))].filter(f => f.endsWith('.png')).map(f => [f.slice(0, -4).toUpperCase()]));
	T.music = new Words('music', [...new Set(Object.values(json(D('music_map.json'))))].filter(v => typeof v === 'string').map(v => [v, v.replace(/^sinnoh_MUS_DPP_|^MUS_/, '')]));
	T.sounds = new Words('sound', (fs.existsSync(D('sounds/sfx')) ? fs.readdirSync(D('sounds/sfx')) : []).filter(f => f.endsWith('.ogg')).map(f => [f.slice(0, -4)]));
	T.mapIndex = json(D('map_index.json'));
	const teams = json(D('trainer_teams.json'));
	T.classes = new Words('class', [...new Set(Object.values(teams).map(t => t.class).filter(Boolean))].map(c => [c]));
	T.classOf = picture => {
		const p = picture.toLowerCase().replace(/^sinnoh_|^unova_/, ''), q = norm(p);
		return CLASS_BY_PICTURE[q] || T.classes.find(p) || T.classes.find(p.replace(/_[fm]$/, '')) || 'Trainer';
	};
	// what a mon may bring from a trade: also things the bag has no row for ("stick")
	T.held = new Words('item', Object.values(json(E('trades.json')).trades).map(t => t.heldItem).filter(h => h && !T.items.find(h)).map(h => [h]));
	/** Every flag the engine or any script names. Read when first asked for. */
	let flags = null, made = null;
	const readFlags = () => {
		if (flags) return; flags = new Words('flag', []); made = new Set();
		const read = (dir, end) => { for (const f of fs.readdirSync(dir)) if (f.endsWith(end)) { const t = fs.readFileSync(path.join(dir, f), 'utf8'); for (const m of t.matchAll(/\bFLAG_\w*(\$\{[^}]*\}\w*)?/g)) if (m[1]) made.add(m[0]); else flags.add(m[0]); } };
		read(engineDir, '.js'); read(D('scripts'), '.json'); read(D('maps'), '.json');
	};
	T.hasFlag = f => { readFlags(); return flags.find(f) === f || [...made].some(m => new RegExp(`^${m.replace(/\$\{[^}]*\}/, '\\w+')}$`).test(f)); };
	T.flagHint = f => flags.hint(f);
	T.price = id => bag.ITEMS[id]?.price || 0;
	T.layoutFile = id => D(`layouts/${id}.json`);
	T.hasLayout = id => /^LAYOUT_/.test(id) && T.layoutDirs().some(d => fs.existsSync(path.join(d, `${id}.json`)));
	return T;
}
export { json };
