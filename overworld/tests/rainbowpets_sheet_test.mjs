// rainbowpets_sheet_test.mjs — the Rainbow Pets sheet reader (tools/rainbowpets_gen_pets.mjs), which writes pets.js.
// OWNER 2026-11-28: "if the sheet gives each power's colour and type, use that". So:
//   * where the sheet has banner / type columns (P1 Banner, P1 Color, Power 1 Colour, P1 Type, …; for both sides of a
//     2-sided Pet), a filled cell is used, and the power is not marked assumed;
//   * a power with only one of them filled is marked as assuming the other;
//   * "none" / "any" is an explicit "no banner" from the sheet; an unreadable cell stops the generator (no silent guess);
//   * where the sheet has no columns at all (as now), every banner and type is ASSUMED, and marked so;
//   * the pet symbol columns (Color 1, Color 2) are never read as a banner.
// And the committed pets.js is exactly what the generator writes for its own data (nobody edited it by hand).
// Pure: node only, no network.   node overworld/tests/rainbowpets_sheet_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const G = await import(pathToFileURL(path.join(ROOT, 'tools/rainbowpets_gen_pets.mjs')).href);
const { PETS } = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/pets.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const throws = (f) => { try { f(); return null; } catch (e) { return e.message; } };

// the sheet's real header (both tabs), and the same with banner / type columns added after each effect
const SIDE = ['Pet Name', 'Form', 'Color 1', 'Color 2', 'Power 1', 'P1 Effect', 'Power 2', 'P2 Effect', 'Description'];
const HEAD = ['#', 'Pet Name', 'Creator', ...SIDE.slice(1), ...SIDE];
const SIDE_B = ['Pet Name', 'Form', 'Color 1', 'Color 2', 'Power 1', 'P1 Effect', 'P1 Banner', 'P1 Type', 'Power 2', 'P2 Effect', 'Power 2 Colour', 'Power 2 Type', 'Description'];
const HEAD_B = ['#', 'Pet Name', 'Creator', ...SIDE_B.slice(1), ...SIDE_B];
const STARTERS = [HEAD, ['1', 'Beeza', 'Kai', '1', 'R', 'B', 'Healing Sting', 'Heal 1 wiped-out Pet.', 'Health Care', "Pets can't be wiped out.", 'A bee.', '', '', '', '', '', '', '', '', ''],
	['2', 'Sunset', 'Martin', '1', 'R', 'Y', '', '', '', '', '', '', '', '', '', '', '', '', '', '']];
// Gen 3 with the columns: Sunset gives both of Colorful Light's, only Sundown's type, and Luna's side gives Shadow Sneak "none"
const sunsetB = ['12', 'Sunset', 'Martin', '1', 'R', 'Y', 'Colorful Light', 'Move 1 of your wiped-out pets onto your palette, then paint that pet.', 'Purple', 'If/Then', 'Sundown', 'Transform!', '', 'constant', 'A sea serpent.',
	'Luna', '2', 'B', 'P', 'Shadow Sneak', 'Luna can move to the Canvas at any time, if possible.', 'none', '', 'Dark Star Pattern', "Your pets that painted with black can't be wiped out.", 'G', 'Quick', 'At night.'];
const GEN3_B = [HEAD_B, sunsetB];
const GEN3 = [HEAD, ['12', 'Sunset', 'Martin', '1', 'R', 'Y', 'Colorful Light', 'Move 1 of your wiped-out pets onto your palette, then paint that pet.', 'Sundown', 'Transform!', 'A sea serpent.',
	'Luna', '2', 'B', 'P', 'Shadow Sneak', 'Luna can move to the Canvas at any time, if possible.', 'Dark Star Pattern', "Your pets that painted with black can't be wiped out.", 'At night.']];

// ---------- the CSV reader
{
	const rows = G.parseCsv('a,"b, c","say ""hi""",d\r\n1,"two\nlines",3\n');
	A(J(rows) === J([['a', 'b, c', 'say "hi"', 'd'], ['1', 'two\nlines', '3']]), 'CSV: quoted commas, doubled quotes, a newline inside quotes, CRLF and LF rows', rows);
}
// ---------- no banner / type columns (the sheet today): every one assumed, and marked
{
	const { pets } = G.buildPets(STARTERS, GEN3);
	const sun = pets.find((p) => p.name === 'Sunset'), all = [...sun.powers, ...sun.alt.powers];
	A(all.every((x) => J(x.assumed) === J(['banner', 'type']) && x.type === G.ASSUMED[x.name][0] && x.banner === G.ASSUMED[x.name][1]), 'no columns: each banner and type is the assumption, marked assumed: [banner, type]', all);
	A(J(sun.c) === J(['R', 'Y']) && sun.alt.name === 'Luna' && J(sun.alt.c) === J(['B', 'P']), 'the Pet\'s printed symbols (Color 1, Color 2) and its other side are read as before');
}
// ---------- with the columns: the sheet wins
{
	const { pets } = G.buildPets(STARTERS, GEN3_B);
	const sun = pets.find((p) => p.name === 'Sunset'), [cl, sd] = sun.powers, [ss, ds] = sun.alt.powers;
	A(cl.banner === 'P' && cl.type === 'ifthen' && !cl.assumed, 'both filled ("Purple", "If/Then"): the sheet\'s banner and type are used, nothing assumed (the assumption was red, Quick)', cl);
	A(sd.type === 'constant' && sd.banner === G.ASSUMED.Sundown[1] && J(sd.assumed) === J(['banner']), 'only the type filled ("Power 2 Type"): the sheet\'s type; the banner assumed, and marked so', sd);
	A(ss.banner === null && ss.type === G.ASSUMED['Shadow Sneak'][0] && J(ss.assumed) === J(['type']), '"none" is the sheet saying "no banner" (not assumed); the empty type is assumed', ss);
	A(ds.banner === 'G' && ds.type === 'quick' && !ds.assumed, 'the transformed side reads its own columns ("G", "Quick")', ds);
	A(sd.transform === true && cl.key === 'colorfulLight', 'the rest of the power is read as before (its key, a transform)');
}
// ---------- what the reader accepts, and what stops it
{
	A(['R', 'red', 'RED', ' Orange ', 'y', 'green', 'Blue', 'violet', 'purple'].map(G.readBanner).join('') === 'RRROYGBPP', 'a banner: a letter or a color name, any case');
	A(['none', 'Any', 'always', 'no color', 'any colour', '-'].every((s) => G.readBanner(s) === null) && G.readBanner('') === undefined && G.readBanner('  ') === undefined, 'no banner: "none", "any", "always"…; an empty cell says nothing');
	A(G.readType('Quick') === 'quick' && G.readType('constant') === 'constant' && G.readType('If/Then') === 'ifthen' && G.readType('if then') === 'ifthen' && G.readType('IF-THEN') === 'ifthen' && G.readType('') === undefined, 'a type: Quick, Constant, If/Then (any spelling of it)');
	A(/cannot read: "teal"/.test(throws(() => G.readBanner('teal')) || '') && /cannot read: "Sometimes"/.test(throws(() => G.readType('Sometimes')) || ''), 'a cell it cannot read stops the generator, naming it (no silent guess)');
	const bad = [HEAD_B, sunsetB.map((c, i) => (i === 8 ? 'White' : c))];
	A(/cannot read: "White"/.test(throws(() => G.buildPets(STARTERS, bad)) || ''), '...a white banner too: only the 6 Canvas colors can be a banner');
	const novel = [HEAD, ['50', 'Newpet', 'Kid', '0', 'R', 'Y', 'Brand New Power', 'Does a thing.', '', '', '', '', '', '', '', '', '', '', '', '']];
	A(/no banner\/type for "Brand New Power" and ASSUMED has none/.test(throws(() => G.buildPets(STARTERS, novel)) || ''), 'a new power with no columns and no assumption stops it too');
	const given = [HEAD_B, ['50', 'Newpet', 'Kid', '0', 'R', 'Y', 'Brand New Power', 'Does a thing.', 'orange', 'quick', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']];
	const np = G.buildPets(STARTERS, given).pets.find((p) => p.name === 'Newpet');
	A(np && np.n === 3 && np.powers[0].banner === 'O' && np.powers[0].type === 'quick' && !np.powers[0].assumed, '...but one the sheet fully describes needs no assumption', np);
	const L = G.layout(HEAD_B);
	A(L[0].c1 === 4 && L[0].powers[0].banner === 8 && L[0].powers[1].banner === 12 && L[1].powers[0].banner > L[1].name, 'the banner columns are found per side, and "Color 1" stays the Pet\'s symbol', L);
}
// ---------- the committed pets.js
{
	const src = fs.readFileSync(path.join(ROOT, 'rainbowpets/js/pets.js'), 'utf8').replace(/\r\n/g, '\n');
	const plain = PETS.map(({ id, ...p }) => p);
	A(G.petsJs(plain) === src, 'pets.js is exactly the generator\'s output (it was not edited by hand)');
	const all = PETS.flatMap((p) => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
	A(all.length === 35 && all.every((x) => !x.assumed || (x.assumed.length && x.assumed.every((w) => w === 'banner' || w === 'type'))), `every one of its ${all.length} powers says which of its banner and type is assumed (${all.filter((x) => x.assumed).length} today)`);
	A(all.every((x) => !x.assumed || (x.assumed.includes('type') ? x.type === G.ASSUMED[x.name][0] : true) && (x.assumed.includes('banner') ? x.banner === G.ASSUMED[x.name][1] : true)), 'and each assumed value is the generator\'s ASSUMED table');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
