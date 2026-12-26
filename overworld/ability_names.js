// ability_names.js — the names of the abilities that the game's own table (overworld/data/species_abilities.json,
// `_names`) holds only as an id ('snowwarning') or not at all. Whoever loads that table passes it through
// nameAbilities() first, so every game and the wiki say "Snow Warning". No imports: node tools read this file too.
export const ABILITY_NAMES = Object.freeze(Object.fromEntries([
	'Snow Warning', 'Sticky Hold', 'Stance Change', 'Pickup', 'Defiant', 'Gluttony', 'Water Absorb', 'Blaze', 'Slush Rush',
	'Overcoat', 'Unaware', 'Snow Cloak', 'Anticipation', 'Poison Point', 'As One', 'Anger Point', 'Galvanize', 'Forecast',
	'Zen Mode', 'Gorilla Tactics', 'Tangling Hair', 'Berserk', 'Illusion', 'Aftermath', 'Ice Face', 'Fur Coat', 'Cud Chew',
	'Quick Feet', 'Neutralizing Gas', 'Shields Down', 'Hunger Switch', 'Prism Armor', 'Neuroforce', 'Dancer', 'Zero to Hero',
	'Pastel Veil', 'Surge Surfer', 'Wandering Spirit', 'Quick Draw', 'Curious Medicine', 'Mimicry', 'Misty Surge',
	'Unseen Fist', 'Schooling', 'Aura Break', 'Power Construct', 'Haste', 'Strongmind', 'Sunbeam',
].map((name) => [name.toLowerCase().replace(/ /g, ''), name])));

/** Puts the names above into the table as it was loaded (in place), and gives it back. */
export function nameAbilities(table) {
	if (table) table._names = { ...table._names, ...ABILITY_NAMES };
	return table;
}
