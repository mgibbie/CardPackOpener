// art.js — the Pets drawn in code. The sheet has each Pet's name, artist and colors but no picture, so each is a small
// creature whose body shape, ears, eyes and mouth come from its number (the same Pet always looks the same), filled with
// its TRUE COLOR as it is now: paint it and it changes. When the artists' drawings exist, they replace this.
import { ART } from './artlist.js';
// THE MAKER'S OWN PICTURES (Daniel Espinoza's card images, Color Cards and playmats; he said the game may use them,
// 2026-12-08; made into rainbowpets/art/ by tools/rainbowpets_art.mjs). A Pet with a card image shows the child's
// drawing from it; one without is still drawn in code, below.
const BASE = new URL('../art/', import.meta.url).href;
/** Has this Pet (its second form, f) a card image? */
export const hasArt = (id, f) => (ART[id] || 0) >= (f ? 2 : 1);
/** The whole card's picture, or null. */
// (a card the maker printed again: its picture's address changes, so nobody is shown the old one. Rainbow Star, 2026-12-09:
// Rainbow World's type had been printed Constant)
const REPRINT = { p18_2: 2 };
export const cardUrl = (id, f) => (hasArt(id, f) ? `${BASE}pets/${id}${f ? '_2' : ''}.webp${REPRINT[id + (f ? '_2' : '')] ? '?v=' + REPRINT[id + (f ? '_2' : '')] : ''}` : null);
/** A Color Card's picture (R O Y G B P W K, N the Newspaper, 'back'). */
export const colorUrl = (c) => `${BASE}colors/${c}.webp`;
export const matUrl = (which) => `${BASE}mats/${which}.webp`;
/** A Pet's picture as HTML: the drawing on its card, or (no card image) the creature drawn in code. n: its number. */
export function petPic(id, n, f, hue, { wiped = false, size = 100 } = {}) {
	if (!hasArt(id, f)) return petSvg(n + (f ? 500 : 0), hue, { wiped, size });
	return `<img class="rp-pet-img${wiped ? ' wiped' : ''}" src="${BASE}pets/${id}${f ? '_2' : ''}_art.webp" alt="" width="${size}" height="${Math.round(size * 0.58)}" draggable="false">`;
}
// EVERY SWATCH HAS ITS SHAPE, as on the maker's cards and Canvas mat: red a diamond, orange an arrowhead, yellow a
// circle, green a clover, blue a crescent moon, purple a drop, white a bell, black a fan. Drawn here (not copied from
// his files), so a swatch can be told by its shape as well as its color.
export const SWATCH_SHAPE = Object.freeze({
	R: '<path d="M12 2 L21 12 L12 22 L3 12 Z"/>',
	O: '<path d="M4 3 L21 12 L4 21 L9.5 12 Z"/>',
	Y: '<circle cx="12" cy="12" r="9"/>',
	G: '<path d="M12 12 m-3 -3 a4.6 4.6 0 1 1 6 0 a4.6 4.6 0 1 1 0 6 a4.6 4.6 0 1 1 -6 0 a4.6 4.6 0 1 1 0 -6 Z"/>',
	B: '<path d="M15.5 2.5 A10 10 0 1 0 21.5 15 A7.6 7.6 0 1 1 15.5 2.5 Z"/>',
	P: '<path d="M12 2 C12 2 5 10.5 5 15 A7 7 0 0 0 19 15 C19 10.5 12 2 12 2 Z"/>',
	W: '<path d="M4.5 20.5 Q3.5 8 12 3 Q20.5 8 19.5 20.5 Q15.8 17.6 12 20.5 Q8.2 17.6 4.5 20.5 Z"/>',
	K: '<path d="M12 21.5 L2.5 10.5 A10.5 9 0 0 1 21.5 10.5 Z"/>',
});
export const SWATCH_SHAPE_NAME = Object.freeze({ R: 'diamond', O: 'arrowhead', Y: 'circle', G: 'clover', B: 'moon', P: 'drop', W: 'bell', K: 'fan' });
// THE MAKER'S ICONS (Dan, 2026-12-10; tools/rainbowpets_icons.mjs): each swatch as he drew it, in its own color and
// shape, in two kinds. The owner's call the same day: FULL (shaded, a dark outline) where a swatch is drawn large,
// FLAT (plain, a white edge) where it is small. (SWATCH_SHAPE above stays as the record of the eight shapes.)
export const ICON_V = 1, ICON_FULL_FROM = 28;   // (px: from this size up, the Full icon)
export const iconKind = (size) => (size >= ICON_FULL_FROM ? 'full' : 'flat');
export const iconUrl = (c, kind = 'flat') => `art/ui/icon_${kind === 'full' ? 'full' : 'flat'}_${c}.webp?v=${ICON_V}`;
export const logoUrl = (w = 1200) => `art/ui/logo${w <= 600 ? '_600' : ''}.webp?v=${ICON_V}`;
/** A swatch's icon as an <img> string: the maker's picture of it, which carries both its color and its shape. */
export const shapeSvg = (c, size = 16) => (SWATCH_SHAPE[c] ? `<img class="rp-shape" src="${iconUrl(c, iconKind(size))}" width="${size}" height="${size}" alt="" aria-hidden="true" draggable="false" data-shape="${SWATCH_SHAPE_NAME[c]}" data-kind="${iconKind(size)}">` : '');
const SHAPES = [
	'M50 18 C76 18 88 38 88 60 C88 84 72 96 50 96 C28 96 12 84 12 60 C12 38 24 18 50 18 Z',   // round
	'M50 12 C70 12 80 30 80 56 C80 86 68 98 50 98 C32 98 20 86 20 56 C20 30 30 12 50 12 Z',   // tall
	'M50 30 C82 30 94 48 94 66 C94 86 76 96 50 96 C24 96 6 86 6 66 C6 48 18 30 50 30 Z',      // wide
	'M50 14 L62 40 L90 44 L68 62 L76 92 L50 76 L24 92 L32 62 L10 44 L38 40 Z',                // star
	'M50 16 C66 16 72 28 86 34 C96 52 90 90 50 96 C10 90 4 52 14 34 C28 28 34 16 50 16 Z',   // blob
	'M22 30 C22 20 30 16 50 16 C70 16 78 20 78 30 L84 80 C84 92 72 96 50 96 C28 96 16 92 16 80 Z', // jar
];
const EARS = [
	'',
	'<path d="M28 30 L22 6 L42 22 Z M72 30 L78 6 L58 22 Z" />',                                  // cat
	'<ellipse cx="34" cy="10" rx="7" ry="18" /><ellipse cx="66" cy="10" rx="7" ry="18" />',       // bunny
	'<path d="M34 24 Q24 6 38 2 Q34 14 42 22 Z M66 24 Q76 6 62 2 Q66 14 58 22 Z" />',             // horns
	'<circle cx="50" cy="8" r="6" /><path d="M50 14 L50 22" stroke-width="3" />',                // antenna
	'<circle cx="26" cy="22" r="11" /><circle cx="74" cy="22" r="11" />',                        // bear
];
const MOUTHS = ['M40 72 Q50 82 60 72', 'M42 74 L58 74', 'M40 70 Q50 64 60 70 Q50 80 40 70 Z', 'M44 72 Q50 78 56 72 Q50 84 44 72', 'M38 72 Q44 78 50 72 Q56 78 62 72'];
const hash = (s) => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const darker = (hex, k = 0.72) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
/** An SVG string of the Pet: `n` its number (its shape), `hue` its true color now, `wiped`: drawn grey and crossed. */
export function petSvg(n, hue, { wiped = false, size = 100 } = {}) {
	const h = hash('pet' + n), body = wiped ? '#6d6a72' : hue || '#9a9a9a', edge = darker(body), ink = '#1d1a24';
	const shape = SHAPES[h % SHAPES.length], ears = EARS[(h >>> 4) % EARS.length], mouth = MOUTHS[(h >>> 8) % MOUTHS.length];
	const eyeY = 50 + ((h >>> 12) % 3) * 4, eyeGap = 12 + ((h >>> 14) % 3) * 3, big = (h >>> 16) % 2;
	const eyes = big
		? `<circle cx="${50 - eyeGap}" cy="${eyeY}" r="8" fill="#fff"/><circle cx="${50 + eyeGap}" cy="${eyeY}" r="8" fill="#fff"/><circle cx="${51 - eyeGap}" cy="${eyeY + 1}" r="4" fill="${ink}"/><circle cx="${51 + eyeGap}" cy="${eyeY + 1}" r="4" fill="${ink}"/>`
		: `<circle cx="${50 - eyeGap}" cy="${eyeY}" r="4.5" fill="${ink}"/><circle cx="${50 + eyeGap}" cy="${eyeY}" r="4.5" fill="${ink}"/><circle cx="${49 - eyeGap}" cy="${eyeY - 2}" r="1.5" fill="#fff"/><circle cx="${49 + eyeGap}" cy="${eyeY - 2}" r="1.5" fill="#fff"/>`;
	const cheeks = (h >>> 18) % 2 ? `<circle cx="${50 - eyeGap - 6}" cy="${eyeY + 12}" r="5" fill="#ff8fa8" opacity=".55"/><circle cx="${50 + eyeGap + 6}" cy="${eyeY + 12}" r="5" fill="#ff8fa8" opacity=".55"/>` : '';
	const cross = wiped ? '<path d="M18 18 L82 82 M82 18 L18 82" stroke="#e8403a" stroke-width="8" stroke-linecap="round" opacity=".85"/>' : '';
	return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" class="rp-pet-svg"><g fill="${body}" stroke="${edge}" stroke-width="3" stroke-linejoin="round">${ears}<path d="${shape}"/></g>${eyes}${cheeks}<path d="${mouth}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>${cross}</svg>`;
}
