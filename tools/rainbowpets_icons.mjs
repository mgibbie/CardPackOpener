// tools/rainbowpets_icons.mjs — Rainbow Pets: the maker's swatch icons and logo (Dan, 2026-12-10: "icons uploaded, 2
// different kinds, along with some title card logos"), cut down to what the page loads.
//
//   node tools/rainbowpets_icons.mjs <folder>
// <folder> holds his files as they were uploaded (Drive folder "Icons"):
//   Flat.<color>.icon.PNG  x8   plain, a white edge          -> rainbowpets/art/ui/icon_flat_<L>.webp  (72 px)
//   Full.<Color>.icon.PNG  x8   shaded, a dark outline       -> rainbowpets/art/ui/icon_full_<L>.webp  (144 px)
//   RP.logo.PNG                 the rainbow logo             -> rainbowpets/art/ui/logo.webp (1200 px wide), logo_600.webp
//   RP.logo.bw.PNG              the same in black            -> rainbowpets/art/ui/logo_bw.webp
// and the picture a shared link shows                        -> site/og/rainbowpets.jpg (1200 x 630: the logo on paper)
// File names are matched without regard to case or to the dots. Each picture is trimmed to its own edges first.
// The owner's call on where each kind goes (2026-12-10): Full where a swatch is drawn large, Flat where it is small.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.argv[2];
if (!SRC || !fs.existsSync(SRC)) { console.error('usage: node tools/rainbowpets_icons.mjs <folder with the maker\'s icon and logo files>'); process.exit(1); }
const sharp = createRequire(path.join(ROOT, 'package.json'))('sharp');
const UI = path.join(ROOT, 'rainbowpets/art/ui');
const LETTER = { red: 'R', orange: 'O', yellow: 'Y', green: 'G', blue: 'B', purple: 'P', white: 'W', black: 'K' };
const files = fs.readdirSync(SRC), key = (f) => f.toLowerCase().replace(/[^a-z]/g, '');
const find = (want) => { const f = files.find((x) => key(x).startsWith(want)); if (!f) throw new Error('missing: a file named like ' + want); return path.join(SRC, f); };
const size = (p) => fs.statSync(p).size;
let n = 0, bytes = 0;
const put = async (img, out, opt) => { await (out.endsWith('.jpg') ? img.jpeg({ quality: 86, mozjpeg: true }) : img.webp(opt || { quality: 90, alphaQuality: 100 })).toFile(out); n++; bytes += size(out); };

for (const [color, L] of Object.entries(LETTER)) {
	// (square, the shape centred with a little air: every icon is the same box, so they line up)
	const box = async (src, px) => sharp(await sharp(src).trim().resize({ width: Math.round(px * 0.94), height: Math.round(px * 0.94), fit: 'inside' }).toBuffer())
		.extend({ top: 0, bottom: 0, left: 0, right: 0 }).resize({ width: px, height: px, fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } });
	await put(await box(find('flat' + color + 'icon'), 72), path.join(UI, `icon_flat_${L}.webp`));
	await put(await box(find('full' + color + 'icon'), 144), path.join(UI, `icon_full_${L}.webp`));
}
const logo = await sharp(find('rplogopng')).trim().toBuffer(), bw = await sharp(find('rplogobwpng')).trim().toBuffer();
await put(sharp(logo).resize({ width: 1200 }), path.join(UI, 'logo.webp'), { quality: 88, alphaQuality: 100 });
await put(sharp(logo).resize({ width: 600 }), path.join(UI, 'logo_600.webp'), { quality: 88, alphaQuality: 100 });
await put(sharp(bw).resize({ width: 1200 }), path.join(UI, 'logo_bw.webp'), { quality: 88, alphaQuality: 100 });
// the picture a shared link shows: the logo on the studio's paper
{
	const W = 1200, H = 630, small = await sharp(logo).resize({ width: 980, height: 520, fit: 'inside' }).toBuffer(), m = await sharp(small).metadata();
	await put(sharp({ create: { width: W, height: H, channels: 3, background: '#fbf3e4' } }).composite([{ input: small, left: Math.round((W - m.width) / 2), top: Math.round((H - m.height) / 2) }]), path.join(ROOT, 'site/og/rainbowpets.jpg'));
}
console.log(`${n} pictures written, ${(bytes / 1024).toFixed(0)} KB in all`);
