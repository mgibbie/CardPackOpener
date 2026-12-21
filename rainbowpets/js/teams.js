// teams.js — RAINBOW PETS, a painter's saved teams (owner, 2026-12-10: the "deckbuilder" builds saved teams of 6 Pets;
// the 30-card color deck stays as the game's maker made it). A team is a name and up to 6 Pets in order: the first 3
// start on the Palette, the other 3 wait as Extra Pets. A painter keeps up to MAX_TEAMS. A team is READY when it has 6
// Pets and every one is owned (since 2026-12-13 every Pet in the game is every painter's: collection.js). Which finish a Pet WEARS is the painter's choice for
// that Pet, among the finishes owned of it; it is how the Pet looks on the painter's own screen, nothing else.
// Pure: no page, no storage (save.js keeps them).

export const MAX_TEAMS = 8, NAME_MAX = 18, SIZE = 6;
/** A team's name, made safe: no markup, no control characters, NAME_MAX long; empty becomes "Team <n>". */
export const cleanName = (s, i = 0) => String(s == null ? '' : s).replace(/[\u0000-\u001f\u007f<>&"]/g, '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX).trim() || 'Team ' + (i + 1);
/** A team, made safe: Pets in the game (playable(id)), each once, SIZE at most. */
export function cleanTeam(t, i, playable) {
	const pets = [];
	for (const id of (t && Array.isArray(t.pets) ? t.pets : [])) if (typeof id === 'string' && playable(id) && !pets.includes(id) && pets.length < SIZE) pets.push(id);
	return { name: cleanName(t && t.name, i), pets };
}
export const cleanTeams = (list, playable) => (Array.isArray(list) ? list : []).slice(0, MAX_TEAMS).map((t, i) => cleanTeam(t, i, playable));
/** Can a match be started with it: 6 Pets, all owned (owned: a Set of Pet ids). */
export const ready = (t, owned) => !!t && t.pets.length === SIZE && t.pets.every((id) => owned.has(id));
/** Why not, in words (null: it is ready). */
export function lacks(t, owned, nameOf = (id) => id) {
	const gone = t.pets.filter((id) => !owned.has(id));
	if (gone.length) return gone.map(nameOf).join(', ') + (gone.length > 1 ? ' are' : ' is') + ' not yours yet';
	if (t.pets.length < SIZE) return (SIZE - t.pets.length) + ' more to pick';
	return null;
}
export const add = (t, id) => (t.pets.includes(id) || t.pets.length >= SIZE ? t : { ...t, pets: [...t.pets, id] });
export const remove = (t, id) => ({ ...t, pets: t.pets.filter((x) => x !== id) });
/** A Pet moved one place: dir -1 toward the front (the Palette), +1 toward the back. */
export function move(t, id, dir) {
	const i = t.pets.indexOf(id), j = i + dir;
	if (i < 0 || j < 0 || j >= t.pets.length) return t;
	const pets = t.pets.slice(); [pets[i], pets[j]] = [pets[j], pets[i]];
	return { ...t, pets };
}
/** The finish a Pet wears: the one chosen if it is owned, else the best owned, else Plain. finishes: those owned of it ([0, 2] ...). */
export const wearOf = (wear, id, finishes) => (finishes.includes(wear && wear[id]) ? wear[id] : finishes.length ? finishes[finishes.length - 1] : 0);
/** The next finish to wear, going round the ones owned. */
export const nextWear = (cur, finishes) => (finishes.length ? finishes[(finishes.indexOf(cur) + 1) % finishes.length] : 0);
/** The finishes worn, made safe. fv: the finish format they were written in (collection.js FINISH_V, 2: Plain, Foil, Holo,
 *  Polychrome); written before it (no fv: Plain, Glossy, Rainbow), a Rainbow (2) worn is a Polychrome (3). */
// (no default: a map with no fv IS an old one; the page's own, already read in the 4 finishes, passes 2)
export function cleanWear(w, fv) { const out = {}; if (w && typeof w === 'object') for (const [id, f0] of Object.entries(w)) { const f = !(fv >= 2) && f0 === 2 ? 3 : f0; if (/^p\d{1,3}$/.test(id) && [0, 1, 2, 3].includes(f)) out[id] = f; } return out; }
