// rainbowpets_art_test.mjs — the maker's own pictures in the game (owner with Daniel Espinoza, 2026-12-08: the game may
// use his card images, Color Cards and playmats; "color cards are a quarter of the size of the pet cards").
//   * every Pet of the roster has its card's picture, and its second form's where it has a second form;
//   * artlist.js (what the page asks for) is exactly the files that are there, and is the tool's own output;
//   * the tool reads the maker's file names ("Banini.2.jpg", "Sevensisters.2.jpg", "Lightningball.1.jpg");
//   * a Pet with no card image is still drawn in code; the pictures are small enough to ship in the repo.
// Pure: node only, no network.   node overworld/tests/rainbowpets_art_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const T = await imp('tools/rainbowpets_art.mjs'), { PETS, ROSTER } = await imp('rainbowpets/js/pets.js'), { ART } = await imp('rainbowpets/js/artlist.js'), ARTJS = await imp('rainbowpets/js/art.js');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;
const DIR = path.join(ROOT, 'rainbowpets/art'), has = (f) => fs.existsSync(path.join(DIR, f)) && fs.statSync(path.join(DIR, f)).size > 500;

// ---------- the roster's pictures
{
	const missing = ROSTER.filter((p) => !ART[p.id] || (p.alt && ART[p.id] < 2) || (!p.alt && ART[p.id] !== 1));
	A(ROSTER.length === 12 && missing.length === 0, 'each of the 12 Pets in the game has its card\'s picture, and its second form\'s where it has one', missing.map((p) => p.name));
	const want = Object.entries(ART).flatMap(([id, n]) => [id, ...(n > 1 ? [id + '_2'] : [])].flatMap((b) => [`pets/${b}.webp`, `pets/${b}_art.webp`]));
	const there = fs.readdirSync(path.join(DIR, 'pets')).map((f) => 'pets/' + f).sort();
	A(J(want.slice().sort()) === J(there) && want.every(has) && want.length === 42, `artlist.js is exactly the ${there.length} files there (the whole card and the drawing on it, for each of 21 cards)`, [want.length, there.length]);
	A(Object.keys(ART).every((id) => PETS.some((p) => p.id === id)) && fs.readFileSync(path.join(ROOT, 'rainbowpets/js/artlist.js'), 'utf8').replace(/\r\n/g, '\n') === T.listJs(ART), 'artlist.js is the tool\'s own output (not edited by hand), and every id in it is a Pet');
	A(['R', 'O', 'Y', 'G', 'B', 'P', 'W', 'K', 'N', 'back'].every((c) => has(`colors/${c}.webp`)) && has('mats/canvas.webp') && has('mats/palette.webp'), 'the 8 Color Cards, the Newspaper and the card back; the Canvas and Palette mats');
	const size = (d) => fs.readdirSync(path.join(DIR, d)).reduce((a, f) => a + fs.statSync(path.join(DIR, d, f)).size, 0);
	const total = size('pets') + size('colors') + size('mats');
	A(total < 3 * 1024 * 1024, `the pictures are small enough to ship with the game (${Math.round(total / 1024)} KB, under 3 MB)`, total);
	A(T.COLOR_W * 2 === T.CARD_W, 'a Color Card is made half as wide as a Pet card: a quarter of its size');
}
// ---------- the tool reads the maker's file names
{
	A(J(T.readName('Banini.2.jpg')) === J({ name: 'banini', form: 2 }) && J(T.readName('Beeza.jpg')) === J({ name: 'beeza', form: 1 }) && J(T.readName('Cosmo.1.jpg')) === J({ name: 'cosmo', form: 1 }) && T.readName('0.Generic_card_back.jpg') === null && T.readName('notes.txt') === null, 'a card file: "Name.jpg", "Name.1.jpg" (first form), "Name.2.jpg" (second); anything else is skipped');
	const pet = (f) => { const p = T.petOf(T.readName(f).name, PETS); return p && p.name; };
	A(pet('Lightningball.1.jpg') === 'Lightning Ball' && pet('Sevensister.1.jpg') === 'Seven Sisters' && pet('Sevensisters.2.jpg') === 'Seven Sisters' && pet('Sunset.2.jpg') === 'Sunset' && T.petOf('nobody', PETS) === null, 'the Pet a file is of, by its name without spaces (and the 2 spellings of Seven Sisters); a name that is no Pet is nobody');
	A(T.COLOR_FILE.Red === 'R' && T.COLOR_FILE.Black === 'K' && T.COLOR_FILE.Newspaper === 'N' && T.COLOR_FILE['Color.Back'] === 'back' && Object.keys(T.COLOR_FILE).length === 10, 'the Color Card files, by the game\'s color letters');
}
// ---------- what the page draws
{
	const pic = ARTJS.petPic('p3', 3, 0, '#888'), pic2 = ARTJS.petPic('p3', 3, 1, '#888'), none = ARTJS.petPic('p2', 2, 0, '#888'), gone = ARTJS.petPic('p1', 1, 1, '#888');
	A(/<img class="rp-pet-img" src="[^"]*\/art\/pets\/p3_art\.webp"/.test(pic) && /pets\/p3_2_art\.webp/.test(pic2), 'a Pet with a card image is drawn as the drawing on its card; transformed, as its second form\'s');
	A(/^<svg/.test(none) && /^<svg/.test(gone) && !ARTJS.hasArt('p2', 0) && !ARTJS.hasArt('p1', 1) && ARTJS.hasArt('p41', 1), 'one with no card image (Watermelon Friends; a form it does not have) is still drawn in code');
	A(/wiped/.test(ARTJS.petPic('p3', 3, 0, '#888', { wiped: true })) && /art\/pets\/p13_2\.webp$/.test(ARTJS.cardUrl('p13', 1)) && ARTJS.cardUrl('p2', 0) === null && /art\/colors\/N\.webp$/.test(ARTJS.colorUrl('N')), 'a wiped-out Pet is marked; the whole card and a Color Card have their own pictures');
	A(ARTJS.cardUrl('p18', 1).endsWith('art/pets/p18_2.webp?v=2') && ARTJS.cardUrl('p18', 0).endsWith('art/pets/p18.webp'), 'a card the maker printed again (Rainbow Star, 2026-12-09) has a new address, so the old picture is not shown from a cache');
}
// ---------- every swatch has its shape (as on the maker's cards and Canvas mat)
{
	const want = { R: 'diamond', O: 'arrowhead', Y: 'circle', G: 'clover', B: 'moon', P: 'drop', W: 'bell', K: 'fan' };
	A(J(ARTJS.SWATCH_SHAPE_NAME) === J(want) && Object.keys(want).every((c) => ARTJS.SWATCH_SHAPE[c] && new RegExp(`data-shape="${want[c]}"`).test(ARTJS.shapeSvg(c)) && /^<img class="rp-shape"/.test(ARTJS.shapeSvg(c))) && new Set(Object.values(ARTJS.SWATCH_SHAPE)).size === 8 && ARTJS.shapeSvg('N') === '', 'each of the 8 swatches has a shape of its own: diamond, arrowhead, circle, clover, moon, drop, bell, fan (a Newspaper has none)');
	// THE MAKER'S ICONS (Dan, 2026-12-10; tools/rainbowpets_icons.mjs). The owner's call: Full where a swatch is large, Flat where small
	{
		const UI = path.join(ROOT, 'rainbowpets/art/ui'), have = (f) => fs.existsSync(path.join(UI, f)) && fs.statSync(path.join(UI, f)).size > 800;
		const all = Object.keys(want).every((c) => have('icon_flat_' + c + '.webp') && have('icon_full_' + c + '.webp'));
		const pick = Object.keys(want).every((c) => new RegExp('src="art/ui/icon_flat_' + c + '\\.webp\\?v=\\d+"').test(ARTJS.shapeSvg(c, 16)) && /data-kind="flat"/.test(ARTJS.shapeSvg(c, 16)) && new RegExp('src="art/ui/icon_full_' + c + '\\.webp\\?v=\\d+"').test(ARTJS.shapeSvg(c, 48)) && /data-kind="full"/.test(ARTJS.shapeSvg(c, 48)));
		A(all && pick && ARTJS.iconKind(27) === 'flat' && ARTJS.iconKind(28) === 'full', 'the maker\'s icons: all 8 swatches have a Flat and a Full picture in the game; a small swatch (16 px) is drawn Flat and a large one (48 px) Full');
		A(have('logo.webp') && have('logo_600.webp') && have('logo_bw.webp') && /art\/ui\/logo\.webp/.test(ARTJS.logoUrl(1200)) && /art\/ui\/logo_600\.webp/.test(ARTJS.logoUrl(600)) && fs.statSync(path.join(ROOT, 'site/og/rainbowpets.jpg')).size > 15000, 'the maker\'s logo is in the game at 2 sizes (and in black), and is the picture a shared link shows');
	}
}
// ---------- the mats are the table (owner, 2026-12-08: yes to the maker's Palette and Canvas mats as the table)
{
	A(has('mats/canvas_mat.webp') && has('mats/palette_mat.webp') && T.MAT_CUT.canvas.length === 4 && T.MAT_CUT.palette.every((v) => v > 0 && v < 1) && /mats\/canvas_mat\.webp$/.test(ARTJS.matUrl('canvas_mat')), 'the cuts of the 2 mats the table shows are there: the Canvas mat without its surround, the palette of the Palette mat with its 3 card slots');
}
// ---------- its own look (owner, 2026-12-10): the paint splats are drawn by a tool, and the font's licence ships with it
{
	const SP = await imp('tools/rainbowpets_splats.mjs');
	const lf = (x) => x.split('\r\n').join('\n');
	const drift = Object.entries(SP.FILES).filter(([name, make]) => !fs.existsSync(path.join(DIR, 'ui', name)) || lf(fs.readFileSync(path.join(DIR, 'ui', name), 'utf8')) !== make()).map(([name]) => name);
	A(Object.keys(SP.FILES).length === 5 && drift.length === 0 && SP.splat(11) === SP.splat(11) && SP.splat(11) !== SP.splat(12), 'the 3 splats and 2 brush strokes of the studio are the tool\'s own output (the same seed draws the same splat)', drift);
	const font = path.join(ROOT, 'rainbowpets/fonts');
	A(fs.statSync(path.join(font, 'fredoka.woff2')).size > 10000 && /SIL OPEN FONT LICENSE/i.test(fs.readFileSync(path.join(font, 'OFL.txt'), 'utf8')), 'the rounded font ships with its licence (SIL Open Font License)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
