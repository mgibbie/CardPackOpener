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
// Banner cells: a BLEND's name (Saffron, Sky, …), its two swatches ("OY", "orange + yellow"), one color (red = 2 reds),
// or "none" / "any" / "always" for no banner. Type cells: Quick, Constant, If/Then.
//
// A BANNER IS A BLEND (the game's maker, 2026-12-08): both of the Pet's swatches, exactly. It is written as the two
// swatch letters in R O Y G B P W K order ('OY' Saffron, 'BW' Sky, 'YY' Yellow), or null for no banner.
//
// THE PRINTED CARDS WIN over the sheet and over ASSUMED (the maker, same day: the card images are the final word where
// they differ): CARDS below is what the Starter cards print for the powers this game has. Nothing of theirs is assumed.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SHEET = '12Q740cV8ZELmOIAugUmjp2mAscBjWrmmuJEJGmDLOOI';
const TABS = { starters: 1329886457, gen3: 390341559 };
const OUT = path.join(ROOT, 'rainbowpets/js/pets.js');
// Slips of the keyboard in the sheet's descriptions, put right as they are read (the sheet is the maker's and is not
// ours to edit): [as typed, as meant]. Add to this when a new one turns up; the generator says which it used.
const TYPOS = [['raound', 'around']];
const spelledUsed = new Set();
const spelled = (t) => TYPOS.reduce((x, [bad, good]) => (x.includes(bad) ? (spelledUsed.add(bad + ' -> ' + good), x.split(bad).join(good)) : x), t);

// What the printed Starter cards say (the maker's card images, read 2026-12-08): power name -> [type, banner, text].
export const CARDS = {
	'Healing Sting': ['quick', 'BW', 'Heal 1 wiped-out pet.'], 'Health Care': ['constant', 'YW', "Pets can't be wiped out."],
	'Colorful Light': ['quick', 'OY', 'Move 1 of your wiped-out pets onto your Palette, then paint that pet.'], 'Sundown': ['quick', 'BP', 'Transform Sunset into Luna!'],
	'Shadow Sneak': ['constant', null, 'Luna can move to the Canvas at any time, if possible.'], 'Dark Star Pattern': ['constant', null, "Your pets that are painted with black can't be wiped out."],
	'Electric Force Field': ['ifthen', 'YW', 'If a pet throws a color at Narbubble: scrap that color.'], 'Lightning Strike': ['quick', 'PW', 'Scrap 1 color from a pet, then transform Narbubble!'],
	'Bubble Charge': ['quick', 'PW', "Take all the colors from each Rival's scrap pile and paint Bubbleshield with them."], 'Lightning Shield': ['ifthen', null, 'If Bubbleshield is wiped out: throw all of his colors at other pets.'],
	// (since rules rev 4: the powers of Mia, Seven Sisters / Blob and Banini / Golden Banini, as their cards print them. The
	// 4th item is the rev a power is played from: a match begun before it replays without it.)
	'Flying Friend': ['quick', 'BW', 'Heal 1 wiped-out pet.', 4], 'Lightning Glow': ['constant', 'YY', 'Your Rivals play with their hands revealed.', 4],
	'Four Seasons': ['quick', 'GG', 'Draw cards until you have 4 in your hand.', 4], 'Rainy Season': ['quick', 'GB', 'Transform Seven Sisters into Blob!', 4],
	'Boiling Water': ['ifthen', null, 'If Blob is on the Canvas and another pet moves to the Canvas: that pet is wiped out.', 4],
	'Flutter By': ['quick', 'YG', "Draw 1 card and reveal it. Your pets can't be splatted by that color until your next turn.", 4], 'Peel Press': ['quick', 'YY', 'Transform Banini into Golden Banini!', 4],
	'Solid Gold Armor': ['ifthen', 'YY', 'If a pet throws a color at Banini: scrap that color.', 4],
	// (since rules rev 5: Poppy / Sunshine Poppy, Palee, Lightning Ball / Rainbow Star)
	'Playtime': ['quick', 'RO', 'Move a color from 1 pet to another pet.', 5], 'Here Comes the Sun': ['quick', 'OY', 'Transform Poppy into Sunshine Poppy!', 5],
	'Flower Shield': ['constant', null, "Rival pets can't make you or your pets scrap any cards.", 5],
	'Petal Fly': ['ifthen', null, 'If Palee is painted: she can move to the Canvas at any time, if possible.', 5],
	'Soak Up the Sun': ['ifthen', null, 'If Palee is not painted at the end of your turn: take 1 color from your scrap pile and paint Palee with it.', 5],
	'Super Lightning Strike': ['quick', 'RY', 'Choose 1 player. Scrap 1 color from 2 of their pets.', 5], 'Thunder Clouds': ['quick', 'BK', 'Transform Lightning Ball into Rainbow Star!', 5],
	'Make Hearts': ['quick', 'RO', 'Take 1 color from your scrap pile and paint a pet with it.', 5],
	'Rainbow World': ['ifthen', null, 'If you have at least 1 red, orange, yellow, green, blue, and purple card in your hand: you win the game!', 5],
	// (since rules rev 6: Furball / Rockball, Cosmo / Baaz, Crinkle / Crokle. The card prints "ROCK STAR!"; the sheet, "Rock Star".)
	'Shy Smile': ['quick', 'YG', "Draw 1 card and reveal it. Your Rivals can't paint with that color until your next turn.", 6], 'Rock Star': ['quick', 'OY', 'Transform Furball into Rockball!', 6],
	'Thud': ['constant', null, 'Rockball can only be wiped out by being splatted with orange.', 6], 'Coast is Clear': ['quick', 'GB', 'Transform Rockball into Furball!', 6],
	'Hide Away': ['constant', null, "Cosmo can't move or throw colors.", 6], 'Found You!': ['ifthen', null, 'If Cosmo is splatted: transform Cosmo into Baaz!', 6],
	'Throw Hands': ['quick', 'RB', 'Move 1 pet off the Canvas. If that pet has any color cards on it, it is wiped out.', 6], 'Car Crash': ['ifthen', null, 'If Baaz moves to the Canvas: move 1 other pet off the Canvas.', 6],
	'Switchmo': ['quick', 'OP', 'Choose 2 pets. They swap colors with each other.', 6], 'Painto': ['quick', 'RP', 'Paint 1 pet, then transform Crinkle into Crokle!', 6],
	'Blowboom': ['quick', 'RP', 'Move all pets off the Canvas.', 6], 'Topow': ['ifthen', null, 'If another pet tries to cover Crokle: Crokle covers that pet instead.', 6],
};

/** A printed power by its name, however the sheet cases it -> [the card's name for it, its entry] or [name, undefined]. */
export const cardOf = (name) => { const k = Object.keys(CARDS).find((x) => x.toLowerCase() === String(name).toLowerCase()); return k ? [k, CARDS[k]] : [name, undefined]; };
// A printed card whose row the sheet does not have yet: the Pet's powers, and its second side, as the card images read.
export const PRINTED = {
	'Lightning Ball': { powers: ['Super Lightning Strike', 'Thunder Clouds'], blurb: 'Lightning forms in its hands. It can make stormy weather to play around in.',
		alt: { name: 'Rainbow Star', c: ['R', 'B'], powers: ['Make Hearts', 'Rainbow World'], blurb: 'It makes bright colors and sends them flying all around, making people feel happy.' } },
	'Cosmo': { powers: ['Hide Away', 'Found You!'], blurb: 'This scaredy-cat hides from everyone, but if someone finds him, he transforms.',
		alt: { name: 'Baaz', c: ['R', 'B'], powers: ['Throw Hands', 'Car Crash'], blurb: 'This guy is super aggro.' } },
	'Crinkle': { powers: ['Switchmo', 'Painto'], blurb: 'Crinkle is a cute pet, but give it plenty of space or else it gets aggressive.',
		alt: { name: 'Crokle', c: ['R', 'P'], powers: ['Blowboom', 'Topow'], blurb: 'This pet is super powerful. It can fly up to space, then dive down at extreme speeds.' } },
};

// power name -> [type, banner]. type: quick | constant | ifthen. banner: ONE color (read as 2 of it: 'R' is the blend Red), or null (always on).
// (These were guessed before the maker said a banner is a blend; they stand, as 2 of the color, until each card is printed.)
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

const ORDER = 'ROYGBPWK';
export const pairOf = (a, b) => (ORDER.indexOf(a) <= ORDER.indexOf(b) ? a + b : b + a);
// (the maker's chart, Color.Combos: every pair of swatches has a name. Orange, Green and Purple are each TWO blends: the
// chart's red + yellow, and 2 oranges; the cards print both (Seven Sisters' Green is 2 greens, Baaz's Purple is red +
// blue). So those three names alone are not read: the cell must say which.)
const TWO_WAYS = { orange: 'red + yellow', green: 'yellow + blue', purple: 'red + blue' };
export const BLENDS = { red: 'RR', yellow: 'YY', blue: 'BB', white: 'WW', black: 'KK',
	scarlet: 'RO', saffron: 'OY', lime: 'YG', turquoise: 'GB', indigo: 'BP', magenta: 'RP', russet: 'OP', olive: 'OG', slate: 'GP',
	pink: 'RW', peach: 'OW', buttermilk: 'YW', celadon: 'GW', sky: 'BW', lavender: 'PW',
	maroon: 'RK', brown: 'OK', hazel: 'YK', forest: 'GK', midnight: 'BK', eggplant: 'PK', grey: 'WK', gray: 'WK' };
const COLOR_WORD = { r: 'R', red: 'R', o: 'O', orange: 'O', y: 'Y', yellow: 'Y', g: 'G', green: 'G', b: 'B', blue: 'B', p: 'P', purple: 'P', violet: 'P', w: 'W', white: 'W', k: 'K', black: 'K' };
const NO_BANNER = /^(none|no|any|always|no colou?r|any colou?r|-|—)$/i;
/** A banner cell: undefined (says nothing), null (no banner), or a blend ('OY'). A cell it cannot read throws.
 *  "Orange", "Green" and "Purple" alone are not read (each is 2 blends): write "orange + orange" or "red + yellow". */
export function readBanner(cell) {
	const s = String(cell || '').trim();
	if (!s) return undefined;
	if (NO_BANNER.test(s)) return null;
	const low = s.toLowerCase();
	if (TWO_WAYS[low]) throw new Error(`a banner the generator cannot read: "${s}" is 2 blends (say "${low} + ${low}" or "${TWO_WAYS[low]}")`);
	if (BLENDS[low]) return pairOf(BLENDS[low][0], BLENDS[low][1]);
	const two = low.split(/\s*(?:\+|&|\/|,|\band\b)\s*/).filter(Boolean);
	if (two.length === 2 && two.every((w) => COLOR_WORD[w])) return pairOf(COLOR_WORD[two[0]], COLOR_WORD[two[1]]);
	if (/^[roygbpwk]{2}$/.test(low)) return pairOf(low[0].toUpperCase(), low[1].toUpperCase());
	if (COLOR_WORD[low]) return COLOR_WORD[low] + COLOR_WORD[low];
	throw new Error(`a banner the generator cannot read: "${s}" (use a blend's name, 2 colors, or "none")`);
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
			name: start, form: col(/^form$/i), c1: col(/^(?:colou?r|swatch) 1$/i), c2: col(/^(?:colou?r|swatch) 2$/i), desc: col(/^description$/i),
			by: s === 0 ? col(/^creator$/i) : -1,
			// (the maker's mark, in the unnamed column beside the name: "D" = this Pet's card is done)
			done: s === 0 && H[start + 1] === '' ? start + 1 : -1,
			powers: [1, 2].map((k) => ({
				name: col(new RegExp(`^power ${k}$`, 'i')), text: col(new RegExp(`^p(?:ower)? ?${k} effect$`, 'i')),
				banner: col(new RegExp(`^p(?:ower)? ?${k} (?:banner|colou?r|blend)$`, 'i')), type: col(new RegExp(`^p(?:ower)? ?${k} type$`, 'i')),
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
		const [cardName, card] = cardOf(name);   // (the sheet may spell it "Soak up the Sun")
		if (card) { const p = { key: keyOf(cardName), name: cardName, text: card[2] || text, type: card[0], banner: card[1] }; if (/transform/i.test(p.text)) p.transform = true; if (card[3]) p.since = card[3]; out.push(p); continue; }
		const sheetBanner = readBanner(at(r, pc.banner)), sheetType = readType(at(r, pc.type));
		const guess = ASSUMED[name] && [ASSUMED[name][0], ASSUMED[name][1] && ASSUMED[name][1] + ASSUMED[name][1]];
		if ((sheetBanner === undefined || sheetType === undefined) && !guess) throw new Error(`${from}: the sheet has no banner/type for "${name}" and ASSUMED has none either`);
		const p = { key: keyOf(name), name, text, type: sheetType !== undefined ? sheetType : guess[0], banner: sheetBanner !== undefined ? sheetBanner : guess[1] };
		if (/transform/i.test(text)) p.transform = true;
		const assumed = [...(sheetBanner === undefined ? ['banner'] : []), ...(sheetType === undefined ? ['type'] : [])];
		if (assumed.length) p.assumed = assumed;
		out.push(p);
	}
	return out;
}
// Pets whose printed powers this game does not play yet (their effects are not built): they are dealt without powers,
// as before, until they are. Take a name out of here when its effects are in rules.js and its powers in CARDS.
export const NOT_BUILT = [];   // (all 12 are built)
function petOf(r, L) {
	const [a, b] = L;
	const p = { name: clean(at(r, a.name)), by: clean(at(r, a.by)), form: parseInt(at(r, a.form) || '0', 10) || 0, c: [at(r, a.c1).trim(), at(r, a.c2).trim()] };
	if (String(at(r, a.done)).trim()) p.done = true;   // (any mark: the maker writes "D" done, "C" checked, "i" in progress; all 12 are the game)
	if (NOT_BUILT.includes(p.name)) return p;
	const pw = powersOf(r, a, p.name);
	if (pw.length) p.powers = pw;
	// (a Pet whose card is printed but whose row the sheet has not filled in yet: its powers, and its other side, from PRINTED)
	const pr = !pw.length && PRINTED[p.name];
	if (pr) {
		const made = (names) => names.map((n) => { const c = CARDS[n], x = { key: keyOf(n), name: n, text: c[2], type: c[0], banner: c[1] }; if (/transform/i.test(x.text)) x.transform = true; if (c[3]) x.since = c[3]; return x; });
		p.powers = made(pr.powers);
		if (pr.alt) { p.alt = { name: pr.alt.name, c: pr.alt.c.slice(), powers: made(pr.alt.powers), blurb: pr.alt.blurb }; p.alt.since = Math.min(...p.alt.powers.map((x) => x.since)); }
		if (pr.blurb && !p.blurb) p.blurb = pr.blurb;
		return p;
	}
	if (clean(at(r, a.desc))) p.blurb = spelled(clean(at(r, a.desc)));
	if (b && clean(at(r, b.name))) {
		const alt = { name: clean(at(r, b.name)), c: [at(r, b.c1).trim(), at(r, b.c2).trim()], powers: powersOf(r, b, clean(at(r, b.name))) };
		if (clean(at(r, b.desc))) alt.blurb = spelled(clean(at(r, b.desc)));
		if (alt.powers.length && alt.powers.every((x) => x.since)) alt.since = Math.min(...alt.powers.map((x) => x.since));   // (a second form that came with its powers)
		p.alt = alt;
	}
	return p;
}

/**
 * The two tabs (rows, header first) -> { pets, notes }.
 * `was`: the Pets as last shipped ([{ n, name, … }]). A PET KEEPS ITS NUMBER FOR EVER (teams, replays and saves hold
 * 'p' + n): one already known keeps the number it had, wherever its row now is; a new one takes the next free number; one
 * the sheet no longer has stays as it was (noted), till the owner says to drop it. Without `was`: numbered in sheet order.
 */
export function buildPets(starterRows, gen3Rows, was = null) {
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
	if (!was) return { pets: starters.map((p, i) => ({ n: i + 1, ...p })), notes };
	const old = new Map(was.map((p) => [p.name, p])); let next = Math.max(0, ...was.map((p) => p.n)) + 1;
	const pets = starters.map((p) => ({ n: old.has(p.name) ? old.get(p.name).n : next++, ...p }));
	for (const p of pets) if (!old.has(p.name)) notes.push(`${p.name}: new, number ${p.n}`);
	for (const o of was) if (!pets.some((p) => p.name === o.name)) { const { id, ...keep } = o; pets.push(JSON.parse(JSON.stringify(keep))); notes.push(`${o.name} (number ${o.n}): not on the sheet any more; kept as it was`); }
	return { pets: pets.sort((a, b) => a.n - b.n), notes };
}

// (the same text the Python generator wrote: ", " and ": " between items, so a regeneration diffs only what changed)
const pyJson = (v) => (Array.isArray(v) ? '[' + v.map(pyJson).join(', ') + ']'
	: v && typeof v === 'object' ? '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + pyJson(x)).join(', ') + '}'
	: JSON.stringify(v));
export function petsJs(pets) {
	const head = `// pets.js — the Rainbow Pets (game by Daniel Espinoza). One row of the owner's sheet each: its number, its name, the
// young artist who made it (\`by\`), and its two printed color symbols. R O Y G B P are the rainbow; W is white, K black.
// \`powers\` are the full game's Pet Powers (played with the Pet Powers option): { key, name, text, type: quick | constant |
// ifthen, banner: the BLEND that turns it on, its 2 swatches ('OY'; null: always on), transform?, assumed? }. \`alt\` is a
// 2-sided Pet's other form. A power's banner and type are the printed card's where there is one, else the sheet's; where
// neither says, they are ASSUMED and \`assumed\` says which (['banner', 'type']). (pets_rev2.js: the Pets as they were.) GENERATED by tools/rainbowpets_gen_pets.mjs from the sheet (Starters + Gen 3 tabs); never
// edit a row by hand.
`;
	return head + 'export const PETS = Object.freeze([\n' + pets.map((p) => '\t' + pyJson(p) + ',').join('\n')
		+ "\n].map((p) => Object.freeze({ ...p, id: 'p' + p.n })));\nexport const petById = (id) => PETS.find((p) => p.id === id) || null;\n"
		// (`done`: the maker's mark on the sheet, this Pet's card is finished. ROSTER, the Pets with it, is THE GAME: the owner
		// with the maker, 2026-12-08, "lets just do 12"; the Pets with no finished card, and their assumed powers, are off.)
		+ "// THE GAME'S PETS: the ones whose card is done. The picker, the computers and the server deal only from these; PETS keeps\n// every Pet under its number, for the matches recorded with them.\nexport const ROSTER = Object.freeze(PETS.filter((p) => p.done));\n";
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const tab = async (gid) => { const r = await fetch(`https://docs.google.com/spreadsheets/d/${SHEET}/export?format=csv&gid=${gid}`); if (!r.ok) throw new Error('the sheet: ' + r.status); return parseCsv(await r.text()); };
	const [st, g3] = [await tab(TABS.starters), await tab(TABS.gen3)];
	const { PETS_REV2 } = await import('../rainbowpets/js/pets_rev2.js');   // (the numbers every Pet has had since it shipped)
	const { pets, notes } = buildPets(st, g3, PETS_REV2);
	if (pets.filter((p) => p.done).length < 6) throw new Error('the sheet marks fewer than 6 Pets (a letter beside the name): not enough for one team');
	const text = petsJs(pets), old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
	const all = pets.flatMap((p) => [...(p.powers || []), ...((p.alt && p.alt.powers) || [])]);
	const fromSheet = all.filter((x) => !x.assumed).length, partly = all.filter((x) => x.assumed && x.assumed.length === 1).length;
	for (const t of spelledUsed) console.log('note: spelling put right in a description: ' + t);
	console.log(`${pets.length} pets; ${pets.filter((p) => p.powers).length} with powers; ${all.length} powers: ${fromSheet} banner + type from the sheet, ${partly} one of them, ${all.length - fromSheet - partly} assumed`);
	for (const n of notes) console.log('note: ' + n);
	if (process.argv.includes('--check')) console.log(text === old ? 'pets.js is up to date' : 'pets.js would change');
	else if (text !== old) { fs.writeFileSync(OUT, text); console.log('wrote ' + path.relative(ROOT, OUT)); }
	else console.log('pets.js is up to date');
}
