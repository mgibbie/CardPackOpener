// tools/rainbowpets_gen_pets.mjs — writes rainbowpets/js/pets.js from the owner's Rainbow Pets sheet.
//   node tools/rainbowpets_gen_pets.mjs            (downloads the sheet's Starters and Gen 3 tabs, writes pets.js)
//   node tools/rainbowpets_gen_pets.mjs --check    (the same, but only says what would change)
//
// The Starters tab gives the 42 Pets (numbers 1-42, kept in order). The Gen 3 tab gives Pet Powers: a Gen 3 Pet that
// shares a Starter's name lends that Starter its powers (and its second form); one that does not is added after them
// (43 on), in sheet order.
//
// A power's COLOR BANNER and TYPE: THE SHEET WINS. If the sheet has a column for them (for power 1 of a form: "P1 Banner",
// "P1 Color" / "Colour" or "Power 1 Color", and "P1 Type" or "Power 1 Type"; the same with 2; and again after the second
// "Pet Name" for the transformed side), a filled cell is used as it is. Only where the sheet says nothing is the value
// taken from ASSUMED below (owner 2026-11-28: "make assumptions for color banner and type"; then "if the sheet gives each
// power's colour and type use that"). Each power records which of its two it had to assume: `assumed: ['banner', 'type']`.
// Banner cells: a color letter or name (R, red, …), or "none" / "any" / "always" for no banner. Type cells: Quick,
// Constant, If/Then.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = '12Q740cV8ZELmOIAugUmjp2mAscBjWrmmuJEJGmDLOOI';
const TABS = { starters: 1329886457, gen3: 390341559 };
const OUT = path.join(ROOT, 'rainbowpets/js/pets.js');

// power name -> [type, banner]. type: quick | constant | ifthen. banner: a Canvas color, or null (always on).
// How they were picked: a Quick power's banner is a color 1 paint away and NOT the Pet's printed color (so it does not go
// off at the start); a power whose text already has its own condition ("If ... :") or that only makes sense at once
// after a transform has no banner; If/Then = the text has "If ...:", Constant = a lasting "can't" / "can", else Quick.
export const ASSUMED = {
	'Healing Sting': ['quick', 'R'], 'Health Care': ['constant', 'B'],
	'Darkness': ['ifthen', null], 'Helping Spores': ['quick', 'P'],
	'Normal Fire': ['quick', 'R'], 'Magic Fire': ['quick', 'P'], 'Magic Force Field': ['quick', null],
	'Healing Powers': ['quick', 'B'], 'Upstander': ['ifthen', 'P'],
	'Sweet Scent': ['ifthen', 'R'], 'Sunny Day': ['constant', 'O'],
	'Love Bomb': ['quick', 'G'], 'Teleportation': ['quick', 'B'], 'Sushi Bomb': ['quick', 'R'], 'Bamboo Sword': ['quick', 'O'],
	'Cloud Walk': ['quick', 'G'], 'Little footprints': ['ifthen', 'B'],
	'Ice Power': ['quick', 'B'], 'Egg Shell': ['ifthen', 'P'],
	'Earth Protector': ['ifthen', 'G'], 'Dino Might': ['quick', 'P'],   // (Mega Dino is orange + green: either spot since rules rev 2)
	'Training Food Wizards': ['quick', 'G'], 'Ultimate Potion': ['quick', 'B'],
	'Hide': ['quick', 'G'], 'Secret Dance': ['ifthen', null],
	'Colorful Light': ['quick', 'R'], 'Sundown': ['quick', 'Y'], 'Shadow Sneak': ['constant', null], 'Dark Star Pattern': ['constant', 'P'],
	'Floating Carrot': ['quick', 'R'], 'Fly Around': ['constant', 'Y'],
	'Electric Force Field': ['ifthen', 'G'], 'Lightning Strike': ['quick', 'Y'], 'Bubble Charge': ['quick', null], 'Lightning Shield': ['ifthen', null],
};

/** A CSV text -> rows of cells (quotes, doubled quotes and newlines inside quotes). */
export function parseCsv(text) {
	const rows = []; let row = [], cell = '', q = false;
	for (let i = 0; i < text.length; i++) {
		const ch = text[i];
		if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; continue; }
		if (ch === '"') q = true;
		else if (ch === ',') { row.push(cell); cell = ''; }
		else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
		else cell += ch;
	}
	if (cell || row.length) { row.push(cell); rows.push(row); }
	return rows;
}

const COLOR_WORD = { r: 'R', red: 'R', o: 'O', orange: 'O', y: 'Y', yellow: 'Y', g: 'G', green: 'G', b: 'B', blue: 'B', p: 'P', purple: 'P', violet: 'P' };
const NO_BANNER = /^(none|no|any|always|no colou?r|any colou?r|-|—)$/i;
/** A banner cell: undefined (says nothing), null (no banner), or a Canvas color letter. A cell it cannot read throws. */
export function readBanner(cell) {
	const s = String(cell || '').trim();
	if (!s) return undefined;
	if (NO_BANNER.test(s)) return null;
	const c = COLOR_WORD[s.toLowerCase()];
	if (!c) throw new Error(`a banner the generator cannot read: "${s}" (use a Canvas color, or "none")`);
	return c;
}
/** A type cell: undefined (says nothing), or quick | constant | ifthen. A cell it cannot read throws. */
export function readType(cell) {
	const s = String(cell || '').trim().toLowerCase().replace(/[\s/_-]+/g, '');
	if (!s) return undefined;
	if (s === 'quick') return 'quick';
	if (s === 'constant') return 'constant';
	if (s === 'ifthen' || s === 'if') return 'ifthen';
	throw new Error(`a type the generator cannot read: "${cell}" (use Quick, Constant or If/Then)`);
}

/** Where things are in a tab, from its header: each side's columns, and the banner / type columns if the sheet has them. */
export function layout(header) {
	const H = header.map((x) => String(x || '').trim());
	const names = H.map((x, i) => (/^pet name$/i.test(x) ? i : -1)).filter((i) => i >= 0);
	const sides = names.map((start, s) => {
		const end = s + 1 < names.length ? names[s + 1] : H.length;
		const find = (re) => { for (let i = start; i < end; i++) if (re.test(H[i])) return i; return -1; };
		const col = (re) => find(re);
		return {
			name: start, form: col(/^form$/i), c1: col(/^colou?r 1$/i), c2: col(/^colou?r 2$/i), desc: col(/^description$/i),
			by: s === 0 ? col(/^creator$/i) : -1,
			powers: [1, 2].map((k) => ({
				name: col(new RegExp(`^power ${k}$`, 'i')), text: col(new RegExp(`^p(?:ower)? ?${k} effect$`, 'i')),
				banner: col(new RegExp(`^p(?:ower)? ?${k} (?:banner|colou?r)$`, 'i')), type: col(new RegExp(`^p(?:ower)? ?${k} type$`, 'i')),
			})),
		};
	});
	return sides;
}

const clean = (s) => String(s || '').trim().replace(/;t\b/g, "'t").replace(/beause/g, 'because').replace(/’/g, "'");
const keyOf = (name) => { const w = name.match(/[A-Za-z]+/g) || []; return w[0].toLowerCase() + w.slice(1).map((x) => x[0].toUpperCase() + x.slice(1).toLowerCase()).join(''); };
const at = (r, i) => (i >= 0 ? r[i] : '');

/** One form's powers: the sheet's banner and type where it gives them, else ASSUMED (noted in `assumed`). */
function powersOf(r, side, from) {
	const out = [];
	for (const pc of side.powers) {
		const name = clean(at(r, pc.name)), text = clean(at(r, pc.text));
		if (!name) continue;
		const sheetBanner = readBanner(at(r, pc.banner)), sheetType = readType(at(r, pc.type));
		const guess = ASSUMED[name];
		if ((sheetBanner === undefined || sheetType === undefined) && !guess) throw new Error(`${from}: the sheet has no banner/type for "${name}" and ASSUMED has none either`);
		const p = { key: keyOf(name), name, text, type: sheetType !== undefined ? sheetType : guess[0], banner: sheetBanner !== undefined ? sheetBanner : guess[1] };
		if (/transform/i.test(text)) p.transform = true;
		const assumed = [...(sheetBanner === undefined ? ['banner'] : []), ...(sheetType === undefined ? ['type'] : [])];
		if (assumed.length) p.assumed = assumed;
		out.push(p);
	}
	return out;
}
function petOf(r, L) {
	const [a, b] = L;
	const p = { name: clean(at(r, a.name)), by: clean(at(r, a.by)), form: parseInt(at(r, a.form) || '0', 10) || 0, c: [at(r, a.c1).trim(), at(r, a.c2).trim()] };
	const pw = powersOf(r, a, p.name);
	if (pw.length) p.powers = pw;
	if (clean(at(r, a.desc))) p.blurb = clean(at(r, a.desc));
	if (b && clean(at(r, b.name))) {
		const alt = { name: clean(at(r, b.name)), c: [at(r, b.c1).trim(), at(r, b.c2).trim()], powers: powersOf(r, b, clean(at(r, b.name))) };
		if (clean(at(r, b.desc))) alt.blurb = clean(at(r, b.desc));
		p.alt = alt;
	}
	return p;
}

/** The two tabs (rows, header first) -> { pets, notes }. */
export function buildPets(starterRows, gen3Rows) {
	const LS = layout(starterRows[0]), L3 = layout(gen3Rows[0]);
	const starters = starterRows.slice(1).filter((r) => clean(at(r, LS[0].name))).map((r) => petOf(r, LS));
	const gen3 = gen3Rows.slice(1).filter((r) => clean(at(r, L3[0].name)) && clean(at(r, L3[0].powers[0].name))).map((r) => petOf(r, L3));
	const byName = new Map(starters.map((p) => [p.name, p])), notes = [];
	for (const g of gen3) {
		const s = byName.get(g.name);
		if (!s) { starters.push(g); continue; }
		// (the Starter keeps its number and printed colors; it gains the powers, its second form and its blurb)
		if (s.c.join() !== g.c.join() || s.by !== g.by) notes.push(`${g.name}: Gen 3 says ${g.by} ${g.c.join('+')}, Starters ${s.by} ${s.c.join('+')}; kept the Starter's`);
		s.powers = g.powers;
		if (g.alt) s.alt = g.alt;
		if (g.blurb) s.blurb = g.blurb;
	}
	for (const p of starters) for (const c of [...p.c, ...(p.alt ? p.alt.c : [])]) if (!/^[ROYGBPWK]$/.test(c)) throw new Error(`${p.name}: a bad color ${JSON.stringify(c)}`);
	return { pets: starters.map((p, i) => ({ n: i + 1, ...p })), notes };
}

// (the same text the Python generator wrote: ", " and ": " between items, so a regeneration diffs only what changed)
const pyJson = (v) => (Array.isArray(v) ? '[' + v.map(pyJson).join(', ') + ']'
	: v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + pyJson(x)).join(', ') + '}'
	: JSON.stringify(v));
export function petsJs(pets) {
	const head = `// pets.js — the Rainbow Pets (game by Daniel Espinoza). One row of the owner's sheet each: its number, its name, the
// young artist who made it (\`by\`), and its two printed color symbols. R O Y G B P are the rainbow; W is white, K black.
// \`powers\` are the full game's Pet Powers (played with the Pet Powers option): { key, name, text, type: quick | constant |
// ifthen, banner: the color that turns it on (null: always on), transform?, assumed? }. \`alt\` is a 2-sided Pet's other form.
// A power's banner and type are the sheet's where it gives them; where it does not, they are ASSUMED and \`assumed\` says
// which (['banner', 'type']). GENERATED by tools/rainbowpets_gen_pets.mjs from the sheet (Starters + Gen 3 tabs); never
// edit a row by hand.
`;
	return head + 'export const PETS = Object.freeze([\n' + pets.map((p) => '\t' + pyJson(p) + ',').join('\n')
		+ "\n].map((p) => Object.freeze({ ...p, id: 'p' + p.n })));\nexport const petById = (id) => PETS.find((p) => p.id === id) || null;\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const tab = async (gid) => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=${gid}`); if (!r.ok) throw new Error('the sheet: ' + r.status); return parseCsv(await r.text()); };
	const [st, g3] = [await tab(TABS.starters), await tab(TABS.gen3)];
	const { pets, notes } = buildPets(st, g3);
	const text = petsJs(pets), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
	const all = pets.flatMap((p) => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
	const fromSheet = all.filter((x) => !x.assumed).length, partly = all.filter((x) => x.assumed && x.assumed.length === 1).length;
	console.log(`${pets.length} pets; ${pets.filter((p) => p.powers).length} with powers; ${all.length} powers: ${fromSheet} banner + type from the sheet, ${partly} one of them, ${all.length - fromSheet - partly} assumed`);
	for (const n of notes) console.log('note: ' + n);
	if (process.argv.includes('--check')) console.log(text === old ? 'pets.js is up to date' : 'pets.js would change');
	else if (text !== old) { fs.writeFileSync(OUT, text); console.log('wrote ' + path.relative(ROOT, OUT)); }
	else console.log('pets.js is up to date');
}
