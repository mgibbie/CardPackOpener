// tools/rainbowpets_art.mjs — makes the game's pictures from the maker's own files (Daniel Espinoza's "Magepunk RP" folder:
// Starter Pets, Color Cards, Playmats; he said the game may use them, 2026-12-08).
//   node tools/rainbowpets_art.mjs <the downloaded folder>
// <folder>/starters/*.jpg   one card image a Pet form: "Banini.1.jpg" (first form), "Banini.2.jpg" (second), "Beeza.jpg"
// <folder>/colors/*.png     the Color Cards (Red.png ... Black.png, Newspaper.png, Color.Back.png)
// <folder>/mats/*           Canvas.png, Palette.jpg
// Writes rainbowpets/art/: pets/p<n>[_2].webp (the whole card), pets/p<n>[_2]_art.webp (the drawing on it, for the small
// tiles), colors/<letter>.webp (a Color Card is a quarter of a Pet card: half its width), mats/*.webp; and
// rainbowpets/js/artlist.js, the list of what there is (a Pet with no card image is still drawn in code: art.js).
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { createRequire } from 'module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'rainbowpets/art');
// (the files' own names for the Pets, where they are not the Pet's name without its spaces)
export const FILE_NAME = { lightningball: 'Lightning Ball', sevensister: 'Seven Sisters', sevensisters: 'Seven Sisters' };
export const COLOR_FILE = { Red: 'R', Orange: 'O', Yellow: 'Y', Green: 'G', Blue: 'B', Purple: 'P', White: 'W', Black: 'K', Newspaper: 'N', 'Color.Back': 'back' };
export const CARD_W = 420, ART_W = 260, COLOR_W = CARD_W / 2;
// (where the drawing is on a 825 x 1125 card: inside its frame)
// (the part of each mat the table shows: left, top, width, height, as fractions of the file)
export const MAT_CUT = { canvas: [268 / 2000, 58 / 1294, 1464 / 2000, 1178 / 1294], palette: [470 / 2000, 40 / 1294, 1250 / 2000, 660 / 1294] };
export const ART_BOX = { left: 100, top: 186, width: 626, height: 364 };

/** "Banini.2.jpg" -> { name: 'banini', form: 2 }; "Beeza.jpg" -> { name: 'beeza', form: 1 }; not a card -> null. */
export function readName(file) {
	const m = /^([A-Za-z]+)(?:\.([12]))?\.jpe?g$/.exec(file);
	return m ? { name: m[1].toLowerCase(), form: m[2] === '2' ? 2 : 1 } : null;
}
/** The Pet a card file is of, among `pets` ([{ n, name }]) -> the Pet, or null. */
export function petOf(fileName, pets) {
	const want = (FILE_NAME[fileName] || fileName).toLowerCase().replace(/[^a-z]/g, '');
	return pets.find((p) => p.name.toLowerCase().replace(/[^a-z]/g, '') === want) || null;
}
export function listJs(list) {
	return `// artlist.js — the Pets that have their card's picture (the maker's card images; made by tools/rainbowpets_art.mjs, never by
// hand): Pet id -> how many of its forms have one (1, or 2 with its second form). The others are drawn in code (art.js).
export const ART = Object.freeze(${JSON.stringify(list)});
`;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
	const SRC = process.argv[2];
	if (!SRC || !fs.existsSync(path.join(SRC, 'starters'))) { console.error('usage: node tools/rainbowpets_art.mjs <folder with starters/, colors/, mats/>'); process.exit(1); }
	const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
	const { PETS } = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/pets.js')).href);
	for (const d of ['pets', 'colors', 'mats']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
	// (a folder of only NEW cards adds to the list: the Pets already pictured keep theirs. 2026-12-19, the second printing)
	const { ART: had } = await import(pathToFileURL(path.join(ROOT, 'rainbowpets/js/artlist.js')).href);
	const list = { ...had }; let bytes = 0;
	const put = async (img, to, q = 80) => { await img.webp({ quality: q }).toFile(to); bytes += fs.statSync(to).size; };
	for (const f of fs.readdirSync(path.join(SRC, 'starters')).sort()) {
		const r = readName(f), pet = r && petOf(r.name, PETS);
		if (!pet) { console.log('skipped ' + f); continue; }
		const src = path.join(SRC, 'starters', f), meta = await sharp(src).metadata(), k = meta.width / 825;
		const base = 'p' + pet.n + (r.form === 2 ? '_2' : '');
		await put(sharp(src).resize({ width: CARD_W }), path.join(OUT, 'pets', base + '.webp'), 82);
		const box = { left: Math.round(ART_BOX.left * k), top: Math.round(ART_BOX.top * k), width: Math.round(ART_BOX.width * k), height: Math.round(ART_BOX.height * k) };
		await put(sharp(src).extract(box).resize({ width: ART_W }), path.join(OUT, 'pets', base + '_art.webp'), 78);
		list['p' + pet.n] = Math.max(list['p' + pet.n] || 0, r.form);
	}
	for (const f of (fs.existsSync(path.join(SRC, 'colors')) ? fs.readdirSync(path.join(SRC, 'colors')) : []).sort()) {
		const c = COLOR_FILE[f.replace(/\.png$/i, '')];
		if (c) await put(sharp(path.join(SRC, 'colors', f)).resize({ width: COLOR_W }), path.join(OUT, 'colors', c + '.webp'), 82);
	}
	// the table's own cuts of the mats (fractions of the file): the Canvas mat without its black surround, and the Palette
	// mat's palette, from its name down to the foot of its 3 card slots
	for (const [f, to, w, box] of [['Canvas.png', 'canvas_mat.webp', 1100, MAT_CUT.canvas], ['Palette.jpg', 'palette_mat.webp', 900, MAT_CUT.palette]]) {
		const src = path.join(SRC, 'mats', f); if (!fs.existsSync(src)) continue;
		const m = await sharp(src).metadata();
		await put(sharp(src).extract({ left: Math.round(box[0] * m.width), top: Math.round(box[1] * m.height), width: Math.round(box[2] * m.width), height: Math.round(box[3] * m.height) }).resize({ width: w }), path.join(OUT, 'mats', to), 74);
	}
	for (const [f, to, w] of [['Canvas.png', 'canvas.webp', 1200], ['Palette.jpg', 'palette.webp', 1200]]) if (fs.existsSync(path.join(SRC, 'mats', f))) await put(sharp(path.join(SRC, 'mats', f)).resize({ width: w }), path.join(OUT, 'mats', to), 72);
	const sorted = Object.fromEntries(Object.keys(list).sort((a, b) => +a.slice(1) - +b.slice(1)).map((k) => [k, list[k]]));
	fs.writeFileSync(path.join(ROOT, 'rainbowpets/js/artlist.js'), listJs(sorted));
	console.log(`${Object.keys(sorted).length} Pets (${Object.values(sorted).reduce((a, b) => a + b, 0)} cards), ${Math.round(bytes / 1024)} KB in rainbowpets/art`);
}
