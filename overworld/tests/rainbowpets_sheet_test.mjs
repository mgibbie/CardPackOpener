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
const two = (c) => (c ? c + c : c);   // (an assumed banner is one color: the blend of 2 of it)
const throws = (f) => { try { f(); return null; } catch (e) { return e.message; } };

// the sheet's real header (both tabs), and the same with banner / type columns added after each effect
const SIDE = ['Pet Name', 'Form', 'Color 1', 'Color 2', 'Power 1', 'P1 Effect', 'Power 2', 'P2 Effect', 'Description'];
const HEAD = ['#', 'Pet Name', 'Creator', ...SIDE.slice(1), ...SIDE];
const SIDE_B = ['Pet Name', 'Form', 'Color 1', 'Color 2', 'Power 1', 'P1 Effect', 'P1 Banner', 'P1 Type', 'Power 2', 'P2 Effect', 'Power 2 Colour', 'Power 2 Type', 'Description'];
const HEAD_B = ['#', 'Pet Name', 'Creator', ...SIDE_B.slice(1), ...SIDE_B];
const STARTERS = [HEAD, ['1', 'Beeza', 'Kai', '1', 'R', 'B', 'Healing Sting', 'Heal 1 wiped-out Pet.', 'Health Care', "Pets can't be wiped out.", 'A bee.', '', '', '', '', '', '', '', '', ''],
	['2', 'Sushpan', 'Claire', '1', 'R', 'Y', '', '', '', '', '', '', '', '', '', '', '', '', '', '']];
// Gen 3 with the columns: Sushpan gives both of Love Bomb's, only Teleportation's type, and Sushfang's side gives Sushi Bomb "none"
const sushB = ['12', 'Sushpan', 'Claire', '1', 'R', 'Y', 'Love Bomb', 'Move 1 of your wiped-out pets onto your palette, then paint that pet.', 'Magenta', 'If/Then', 'Teleportation', 'Transform!', '', 'constant', 'A sea serpent.',
	'Sushfang', '2', 'B', 'P', 'Sushi Bomb', 'Luna can move to the Canvas at any time, if possible.', 'none', '', 'Bamboo Sword', "Your pets that painted with black can't be wiped out.", 'G', 'Quick', 'At night.'];
const GEN3_B = [HEAD_B, sushB];
const GEN3 = [HEAD, ['12', 'Sushpan', 'Claire', '1', 'R', 'Y', 'Love Bomb', 'Move 1 of your wiped-out pets onto your palette, then paint that pet.', 'Teleportation', 'Transform!', 'A sea serpent.',
	'Sushfang', '2', 'B', 'P', 'Sushi Bomb', 'Luna can move to the Canvas at any time, if possible.', 'Bamboo Sword', "Your pets that painted with black can't be wiped out.", 'At night.']];

// ---------- the CSV reader
{
	const rows = G.parseCsv('a,"b, c","say ""hi""",d\r\n1,"two\nlines",3\n');
	A(J(rows) === J([['a', 'b, c', 'say "hi"', 'd'], ['1', 'two\nlines', '3']]), 'CSV: quoted commas, doubled quotes, a newline inside quotes, CRLF and LF rows', rows);
}
// ---------- no banner / type columns (the sheet today): every one assumed, and marked
{
	const { pets } = G.buildPets(STARTERS, GEN3);
	const sun = pets.find((p) => p.name === 'Sushpan'), all = [...sun.powers, ...sun.alt.powers];
	A(all.every((x) => J(x.assumed) === J(['banner', 'type']) && x.type === G.ASSUMED[x.name][0] && x.banner === two(G.ASSUMED[x.name][1])), 'no columns: each banner and type is the assumption (its one color, twice), marked assumed: [banner, type]', all);
	A(J(sun.c) === J(['R', 'Y']) && sun.alt.name === 'Sushfang' && J(sun.alt.c) === J(['B', 'P']), 'the Pet\'s printed symbols (Color 1, Color 2) and its other side are read as before');
}
// ---------- with the columns: the sheet wins
{
	const { pets } = G.buildPets(STARTERS, GEN3_B);
	const sun = pets.find((p) => p.name === 'Sushpan'), [cl, sd] = sun.powers, [ss, ds] = sun.alt.powers;
	A(cl.banner === 'RP' && cl.type === 'ifthen' && !cl.assumed, 'both filled ("Magenta", "If/Then"): the sheet\'s banner and type are used, nothing assumed (Magenta is the blend red + purple; the assumption was green, Quick)', cl);
	A(sd.type === 'constant' && sd.banner === G.ASSUMED.Teleportation[1] + G.ASSUMED.Teleportation[1] && J(sd.assumed) === J(['banner']), 'only the type filled ("Power 2 Type"): the sheet\'s type; the banner assumed, and marked so', sd);
	A(ss.banner === null && ss.type === G.ASSUMED['Sushi Bomb'][0] && J(ss.assumed) === J(['type']), '"none" is the sheet saying "no banner" (not assumed); the empty type is assumed', ss);
	A(ds.banner === 'GG' && ds.type === 'quick' && !ds.assumed, 'the transformed side reads its own columns ("G", "Quick")', ds);
	A(sd.transform === true && cl.key === 'loveBomb', 'the rest of the power is read as before (its key, a transform)');
}
// ---------- what the reader accepts, and what stops it
{
	A(['R', 'red', 'RED', ' o ', 'y', 'Blue', 'violet', 'p'].map(G.readBanner).join(' ') === 'RR RR RR OO YY BB PP PP', 'a banner: one swatch (a letter, or red / yellow / blue / violet) is 2 of it, any case');
	A(['Orange', 'green', 'PURPLE'].every((w) => /is 2 blends/.test(throws(() => G.readBanner(w)) || '')), '"Orange", "Green", "Purple" alone stop it: each is 2 blends on the cards (red + yellow, or 2 oranges), the cell must say which');
	// (the game's maker, 2026-12-08: a banner is a blend; his sheet now writes them by name: "sky", "buttermilk", "celadon")
	A(['sky', 'Buttermilk', 'CELADON', 'Saffron', 'indigo', 'lavender', 'midnight', 'grey'].map(G.readBanner).join(' ') === 'BW YW GW OY BP PW BK WK' && ['OY', 'yo', 'orange + yellow', 'Yellow & Orange', 'white/blue', 'OO'].map(G.readBanner).join(' ') === 'OY OY OY OY BW OO', 'a blend by its name, or by its 2 swatches in either order (always written in R O Y G B P W K order)');
	A(Object.keys(G.BLENDS).length === 28 && new Set(Object.values(G.BLENDS).map((x) => G.pairOf(x[0], x[1]))).size === 27 && G.pairOf('W', 'B') === 'BW', 'the generator knows the 27 blends with a name of their own, from the maker\'s chart (grey spelt both ways)');
	A(['none', 'Any', 'always', 'no color', 'any colour', '-'].every((s) => G.readBanner(s) === null) && G.readBanner('') === undefined && G.readBanner('  ') === undefined, 'no banner: "none", "any", "always"…; an empty cell says nothing');
	A(G.readType('Quick') === 'quick' && G.readType('constant') === 'constant' && G.readType('If/Then') === 'ifthen' && G.readType('if then') === 'ifthen' && G.readType('IF-THEN') === 'ifthen' && G.readType('') === undefined, 'a type: Quick, Constant, If/Then (any spelling of it)');
	A(/cannot read: "teal"/.test(throws(() => G.readBanner('teal')) || '') && /cannot read: "Sometimes"/.test(throws(() => G.readType('Sometimes')) || ''), 'a cell it cannot read stops the generator, naming it (no silent guess)');
	const bad = [HEAD_B, sushB.map((c, i) => (i === 8 ? 'White' : c))];
	A(G.buildPets(STARTERS, bad).pets.find((p) => p.name === 'Sushpan').powers[0].banner === 'WW' && /cannot read: "teal"/.test(throws(() => G.buildPets(STARTERS, [HEAD_B, sushB.map((c, i) => (i === 8 ? 'teal' : c))])) || ''), 'white and black can be on a banner now; a word that is no blend still stops it');
	const novel = [HEAD, ['50', 'Newpet', 'Kid', '0', 'R', 'Y', 'Brand New Power', 'Does a thing.', '', '', '', '', '', '', '', '', '', '', '', '']];
	A(/no banner\/type for "Brand New Power" and ASSUMED has none/.test(throws(() => G.buildPets(STARTERS, novel)) || ''), 'a new power with no columns and no assumption stops it too');
	const given = [HEAD_B, ['50', 'Newpet', 'Kid', '0', 'R', 'Y', 'Brand New Power', 'Does a thing.', 'saffron', 'quick', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '']];
	const np = G.buildPets(STARTERS, given).pets.find((p) => p.name === 'Newpet');
	A(np && np.n === 3 && np.powers[0].banner === 'OY' && np.powers[0].type === 'quick' && !np.powers[0].assumed, '...but one the sheet fully describes needs no assumption', np);
	const L = G.layout(HEAD_B);
	A(L[0].c1 === 4 && L[0].powers[0].banner === 8 && L[0].powers[1].banner === 12 && L[1].powers[0].banner > L[1].name, 'the banner columns are found per side, and "Color 1" stays the Pet\'s symbol', L);
}
// ---------- the printed cards win; a Pet keeps its number; the Pets not built yet
{
	// (the maker, 2026-12-08: the card images are the final word where they differ from the sheet)
	const head = ['#', 'Pet Name', '', 'Creator', 'Form', 'Swatch 1', 'Swatch 2', 'Power 1', 'P1 Color', 'P1 Effect', 'Power 2', 'P2 Color', 'P2 Effect', 'Description', 'Pet Name', 'Form', 'Color 1', 'Color 2', 'Power 1', 'P1 Color', 'P1 Effect', 'Power 2', 'P2 Color', 'P2 Effect', 'Description'];
	const pad = (r) => [...r, ...Array(head.length - r.length).fill('')];
	const live = [head, pad(['1', 'Beeza', 'D', 'Kai', '1', 'R', 'B', 'Healing Sting', 'celadon', 'Heal 1 wiped-out Pet.', 'Health Care', '', "Pets can't be wiped out.", 'A bee.']),
		pad(['3', 'Furball', 'D', 'Izzy', '1', 'G', 'B', 'Shy Smile', 'celadon', 'Draw 1 card and reveal it.', 'Rock Star', '', 'Transform Furball into Rockball!', 'A ball.', 'Rockball', '2', 'K', 'W', 'Thud', '', 'Only orange.', 'Coast is Clear', '', 'Transform Rockball into Furball!', 'A rock.']),
		pad(['', 'Brandnew', '', 'Kid', '0', 'R', 'Y'])];
	const was = [{ n: 1, name: 'Beeza', c: ['R', 'B'] }, { n: 2, name: 'Gone Pet', by: 'Kid', form: 0, c: ['G', 'P'], id: 'p2' }, { n: 3, name: 'Furball', c: ['G', 'B'] }, { n: 9, name: 'Sushpan', c: ['G', 'W'] }];
	const { pets, notes } = G.buildPets(live, GEN3, was, {}), by = (n) => pets.find((p) => p.name === n);   // ({}: the sheet's rows alone, without the second printing)
	const [hs, hc] = by('Beeza').powers;
	A(J(by('Beeza').c) === J(['R', 'B']) && hs.banner === 'BW' && hs.type === 'quick' && !hs.assumed && hc.banner === 'YW' && hc.type === 'constant' && !hc.assumed && hs.text === 'Heal 1 wiped-out pet.', 'the sheet as it is now ("Swatch 1", a "P1 Color" column): Beeza\'s powers are the printed card\'s (Sky, Buttermilk), whatever the sheet says ("celadon")', [hs, hc]);
	A(Object.entries(G.CARDS).every(([, v]) => ['quick', 'constant', 'ifthen'].includes(v[0]) && (v[1] === null || G.pairOf(v[1][0], v[1][1]) === v[1]) && v[2]), 'every printed power has its type, its blend (or none) and its text');
	A(by('Beeza').n === 1 && by('Furball').n === 3 && by('Sushpan').n === 9 && by('Brandnew').n === 10 && by('Gone Pet').n === 2 && !('id' in by('Gone Pet')) && J(pets.map((p) => p.n)) === J([1, 2, 3, 9, 10]), 'a Pet keeps its number for ever (teams and replays hold it): known ones theirs, a new one the next free, one gone from the sheet stays as it was', pets.map((p) => p.n + ' ' + p.name));
	A(by('Beeza').done === true && by('Furball').done === true && !('done' in by('Brandnew')) && !('done' in by('Gone Pet')) && !G.buildPets(STARTERS, GEN3, null, {}).pets.some((p) => p.done) && /export const ROSTER = Object.freeze\(PETS.filter\(\(p\) => p.done\)\);/.test(G.petsJs(pets)), 'the mark of the maker ("D" in the unnamed column beside the name) is read as done: the roster is the Pets with it');
	A(notes.some((x) => /Gone Pet \(number 2\): not on the sheet any more/.test(x)) && notes.some((x) => /Brandnew: new, number 10/.test(x)), 'and the generator says so', notes);
	G.NOT_BUILT.push('Furball'); const held = G.buildPets(live, GEN3, was, {}).pets.find((p) => p.name === 'Furball'); G.NOT_BUILT.pop();
	A(by('Furball').powers.length === 2 && by('Furball').alt.name === 'Rockball' && by('Furball').done && !held.done && held.soon === true && !held.powers && J(held.c) === J(['G', 'B']), 'a Pet whose powers are not built yet is not the game: no mark of done (so not in ROSTER), marked soon, no powers dealt', held);
	A(J(G.buildPets(STARTERS, GEN3, null, {}).pets.map((p) => p.n)) === J([1, 2]), 'without the old list: numbered in sheet order, as before');
}
// ---------- the committed pets.js
{
	const src = fs.readFileSync(path.join(ROOT, 'rainbowpets/js/pets.js'), 'utf8').replace(/\r\n/g, '\n');
	const plain = PETS.map(({ id, ...p }) => p);
	A(G.petsJs(plain) === src, 'pets.js is exactly the generator\'s output (it was not edited by hand)');
	const all = PETS.flatMap((p) => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
	const soon = PETS.filter((p) => p.soon);
	A(PETS.length === 62 && PETS.every((p, i) => p.n === i + 1) && PETS[1].name === 'Watermelon Friends' && J(soon.map((p) => p.name).sort()) === J(G.NOT_BUILT.slice().sort()) && soon.every((p) => !p.done && p.powers && p.powers.length >= 1) && G.BUILT_SET2.every((n) => PETS.find((p) => p.name === n).done && !PETS.find((p) => p.name === n).soon), "all 62 Pets under their own numbers (Watermelon Friends, gone from the sheet, too); the second printing's are there with their printed powers: the ones built are the game, the others marked soon, not done", soon.map((p) => p.n + ' ' + p.name));
	const set2 = (n) => PETS.find((p) => p.name === n);
	A(set2('Fuzzybear').n === 23 && set2('Snaboom').n === 25 && set2('Otis').n === 28 && set2('Roller').n === 29 && set2('Good Morning').n === 40 && set2('Raiyofo').n === 50 && set2('White Out').n === 62 && PETS.filter((p) => p.name === 'Snaboom').length === 1, 'the Pets the sheet already had keep their numbers (Fuzzybear 23 ... Good Morning 40), Snaboom, on the sheet twice, is one Pet, the new ones follow from 50');
	A(J(set2('Pom-Pow').alt.powers.map((x) => [x.key, x.name])) === J([['lightningStrikeLighter', 'Lightning Strike'], ['cosmicSpell', 'Cosmic Spell']]) && set2('Narbubble').powers.some((x) => x.key === 'lightningStrike'), "Lighter's Lightning Strike has its own key (Narbubble has one of the same name), and shows the printed name");
	A(set2('Crimson Knight').powers[0].banner === 'RY' && set2('Sword of Ragnorok').powers[1].banner === 'OO' && set2('Umber').alt.powers[1].banner === 'WK' && set2('Fuzzybear').alt.powers[1].banner === 'RB', "a banner is read off its 2 swatch symbols: Crimson Knight's Orange is red + yellow, Sword of Ragnorok's is 2 oranges, Omni's Grey is black + white");
	const cardFor = (x) => G.CARDS[Object.keys(G.CARDS).find((k) => G.shownName(k) === x.name && G.CARDS[k][2] === x.text)];
	A(all.length === 130 && all.filter((x) => !x.assumed).length === 113 && PETS.filter((p) => p.done).every((p) => p.powers && p.powers.length === (p.name === 'The Scammer' ? 1 : 2) && p.powers.every((x) => !x.assumed)) && all.filter((x) => !x.assumed).every((x) => cardFor(x) && x.type === cardFor(x)[0] && x.banner === cardFor(x)[1] && x.text === cardFor(x)[2]) && all.every((x) => !x.assumed || (x.assumed.length && x.assumed.every((w) => w === 'banner' || w === 'type'))), `every one of its ${all.length} powers says which of its banner and type is assumed (${all.filter((x) => x.assumed).length} today)`);
	A(all.every((x) => !x.assumed || (x.assumed.includes('type') ? x.type === G.ASSUMED[x.name][0] : true) && (x.assumed.includes('banner') ? x.banner === two(G.ASSUMED[x.name][1]) : true)), 'and each assumed value is the generator\'s ASSUMED table');
}
// ---------- descriptions (the maker filled more of them in on his sheet, seen 2026-12-14)
{
	const roster = PETS.filter((p) => p.done), forms = roster.flatMap((p) => [p, p.alt].filter(Boolean));
	const of = (n) => (forms.find((f) => f.name === n) || {}).blurb || '';
	A(roster.length >= 12 && /scaredy-cat/.test(of('Cosmo')) && /stormy weather/.test(of('Lightning Ball')) && /plenty of space/.test(of('Crinkle')), 'Cosmo, Lightning Ball and Crinkle have the descriptions the maker wrote for them');
	A(forms.every((f) => !f.blurb || (f.blurb.length > 10 && /[.!?]["”]?$/.test(f.blurb))) && forms.filter((f) => f.blurb).length >= 20, 'every description a roster Pet or its second form has is a finished sentence', forms.filter((f) => !f.blurb).map((f) => f.name));
	A(!JSON.stringify(PETS).includes('raound') && /all around/.test(of('Rainbow Star')), 'a slip of the keyboard in the sheet ("raound") is put right as it is read, not shipped');
	const row = (desc) => [HEAD, ['77', 'Typo Pet', 'Kid', '1', 'R', 'Y', '', '', '', '', desc, '', '', '', '', '', '', '', '', '']];   // (as the Starters tab is read: a head row, then a Pet with only a description)
	const made = G.buildPets(row('It flies all raound the room.'), GEN3).pets.find((p) => p.name === 'Typo Pet');
	A(!!made && made.blurb === 'It flies all around the room.', 'the reader corrects it for any Pet, from the sheet\'s own Description column', made && made.blurb);
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
