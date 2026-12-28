// species_names.js: three species' names in the data hold an escape spelled out as letters (Farfetch'd is written with
// a backslash and "u2019" where the apostrophe goes; so are Sirfetch'd and Flabébé). Read as it stands the game says
// "FARFETCH\U2019D". No imports: every game that loads species_battle.json reads this too.
const ESC = /\\u([0-9a-f]{4})/gi;
export const speciesName = name => (name ? String(name).replace(ESC, (_, h) => String.fromCharCode(parseInt(h, 16))).normalize('NFC').replace(/’/g, "'") : name);
export function nameSpecies(species) {
	for (const s of Object.values(species || {})) if (s && s.name && s.name.includes('\\')) s.name = speciesName(s.name);
	return species;
}
