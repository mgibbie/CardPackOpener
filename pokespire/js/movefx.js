// Pokespire — a moving effect for every move, and the weather over the arena (Plans/POKESPIRE_PLAN.md, stage 7).
// VIEW ONLY: strings of HTML made from a card (its figure is the one its picture wears, cardart.js figureOf) and from the
// field's weather. Nothing here reads or changes a fight. The motion itself is CSS (pokespire/css/fx.css).
import { figureOf } from './cardart.js';
import { fieldWord } from './words.js';

/** How a figure moves: a 'shot' flies from the attacker to its target, a 'fall' drops from above, a 'strike' lands on
 *  the target, 'self' plays on the one who used the move, 'foe' on the one it is put on, 'field' on the whole arena. */
export const MOTION = {
	beam: 'shot', orb: 'shot', bullet: 'shot', flame: 'shot', drop: 'shot', shard: 'shot', sting: 'shot', wisp: 'shot', streak: 'shot', wind: 'shot', sound: 'shot', leafstorm: 'shot',
	bolt: 'fall', boulder: 'fall', starfall: 'fall',
	fist: 'strike', fangs: 'strike', slash: 'strike', impact: 'strike', burst: 'strike', skull: 'strike', eye: 'strike', wave: 'strike',
	shield: 'self', heal: 'self', up: 'self', aura: 'self', cards: 'self',
	down: 'foe', spiral: 'foe', spikes: 'foe',
	sun: 'field', rain: 'field', snow: 'field', sand: 'field',
	// (polish 2, stage 8: the second set's own ideas. Each is shown where it is played: on its user, or on the enemy it marks.)
	doll: 'self', blade: 'self', hands: 'self', coin: 'self', chain: 'self', fade: 'self', hexeye: 'foe',
};
export const FIGURES = Object.keys(MOTION);

// each figure, drawn in a 100 x 100 box in the move's colour (c) with a white core; a shot is drawn flying to the right
const DRAW = {
	// (polish 2, stage 8)
	doll: (c) => `<rect x="34" y="8" width="32" height="30" fill="#e8d2a8" stroke="#8a6a48" stroke-width="4"/><rect x="40" y="18" width="6" height="8" fill="#2a1c18"/><path d="M54 18 l8 8 m0 -8 l-8 8" stroke="#2a1c18" stroke-width="3"/><rect x="30" y="40" width="40" height="34" fill="${c}" stroke="#fff" stroke-width="3"/><rect x="14" y="42" width="14" height="10" fill="#e8d2a8"/><rect x="72" y="42" width="14" height="10" fill="#e8d2a8"/><rect x="34" y="76" width="12" height="18" fill="#c2a377"/><rect x="54" y="76" width="12" height="18" fill="#c2a377"/>`,
	hexeye: (c) => `<path d="M6 50 Q50 20 94 50 Q50 74 6 50 Z" fill="#2a0d3d" stroke="#c77dff" stroke-width="6"/><circle cx="50" cy="48" r="11" fill="${c}"/><circle cx="50" cy="48" r="5" fill="#fff"/><path d="M22 66 L14 84 M38 72 L34 92 M62 72 L66 92 M78 66 L86 84" stroke="#c77dff" stroke-width="5" stroke-linecap="square"/>`,
	blade: (c) => `<path d="M22 84 L80 12 L90 10 L88 20 L30 92 Z" fill="#dfe6f2" stroke="#8a93a8" stroke-width="3"/><path d="M12 70 L44 96" stroke="${c}" stroke-width="9" stroke-linecap="square"/><rect x="8" y="86" width="10" height="10" fill="#ffd24a"/><path d="M62 28 h14 m-7 -7 v14" stroke="#fff" stroke-width="4"/>`,
	hands: (c) => `<rect x="2" y="38" width="16" height="24" fill="${c}"/><rect x="18" y="36" width="26" height="28" fill="#e8d2a8" stroke="#8a6a48" stroke-width="3"/><rect x="82" y="38" width="16" height="24" fill="${c}"/><rect x="56" y="36" width="26" height="28" fill="#e8d2a8" stroke="#8a6a48" stroke-width="3"/><path d="M50 8 v16 M38 14 l6 12 M62 14 l-6 12" stroke="#fff" stroke-width="4" stroke-linecap="square"/>`,
	coin: (c) => `<circle cx="50" cy="50" r="36" fill="#ffd24a" stroke="#c8901a" stroke-width="7"/><rect x="45" y="28" width="10" height="44" fill="#c8901a"/><circle cx="34" cy="34" r="5" fill="#fff"/><circle cx="50" cy="50" r="46" fill="none" stroke="${c}" stroke-width="3" opacity=".6"/>`,
	chain: (c) => `<ellipse cx="22" cy="50" rx="18" ry="12" fill="none" stroke="#dfe6f2" stroke-width="7"/><ellipse cx="78" cy="50" rx="18" ry="12" fill="none" stroke="#dfe6f2" stroke-width="7"/><ellipse cx="50" cy="50" rx="12" ry="20" fill="none" stroke="${c}" stroke-width="7"/>`,
	fade: (c) => `<path d="M28 8 H72 V62 H28 Z" fill="#fff" stroke="${c}" stroke-width="5"/><rect x="36" y="16" width="28" height="20" fill="${c}"/>${[0, 1, 2, 3, 4].map((i) => `<rect x="${30 + i * 9}" y="${68 + (i % 2) * 8}" width="6" height="6" fill="#fff" opacity=".7"/><rect x="${34 + i * 9}" y="${84 - (i % 2) * 6}" width="5" height="5" fill="${c}" opacity=".5"/>`).join('')}`,
	beam: (c) => `<rect x="0" y="40" width="100" height="20" rx="10" fill="${c}" opacity=".75"/><rect x="0" y="46" width="100" height="8" rx="4" fill="#fff"/><circle cx="92" cy="50" r="14" fill="#fff" opacity=".85"/>`,
	orb: (c) => `<circle cx="60" cy="50" r="26" fill="${c}" opacity=".8"/><circle cx="60" cy="50" r="14" fill="#fff"/><path d="M6 50 L40 40 L40 60 Z" fill="${c}" opacity=".5"/>`,
	bullet: (c) => `<ellipse cx="68" cy="50" rx="22" ry="12" fill="${c}"/><ellipse cx="74" cy="48" rx="9" ry="4" fill="#fff"/><path d="M4 44 H44 M10 56 H46 M0 50 H40" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
	flame: (c) => `<path d="M90 50 C70 22 46 28 22 42 C36 44 34 50 10 54 C34 60 40 66 26 74 C52 80 76 74 90 50 Z" fill="${c}"/><path d="M84 50 C72 38 58 40 46 48 C58 52 58 58 48 62 C62 64 76 60 84 50 Z" fill="#fff" opacity=".85"/>`,
	drop: (c) => `<path d="M92 50 C76 30 54 30 30 50 C54 70 76 70 92 50 Z" fill="${c}"/><ellipse cx="70" cy="45" rx="10" ry="4" fill="#fff" opacity=".8"/><circle cx="18" cy="40" r="5" fill="${c}" opacity=".7"/><circle cx="10" cy="60" r="4" fill="${c}" opacity=".6"/>`,
	shard: (c) => `<path d="M96 50 L60 38 L34 50 L60 62 Z" fill="${c}"/><path d="M96 50 L60 38 L60 50 Z" fill="#fff" opacity=".8"/><path d="M50 24 L30 18 L22 26 Z M52 78 L28 84 L24 74 Z" fill="${c}" opacity=".8"/>`,
	sting: (c) => `<path d="M98 50 L58 42 L58 58 Z" fill="#fff"/><path d="M58 44 H18 M58 56 H18 M58 50 H6" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`,
	wisp: (c) => `<path d="M84 50 C84 30 56 28 50 44 C40 36 22 44 8 40 C20 54 20 60 10 68 C30 64 42 72 52 60 C62 74 84 70 84 50 Z" fill="${c}" opacity=".85"/><circle cx="66" cy="46" r="4" fill="#fff"/><circle cx="76" cy="52" r="3" fill="#fff"/>`,
	streak: (c) => `<path d="M2 34 H70 M14 50 H96 M2 66 H70" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M40 50 H96" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`,
	wind: (c) => `<path d="M4 36 C40 20 70 30 66 44 C62 54 48 46 56 38 M10 62 C50 50 92 56 88 70 C84 80 70 72 78 64" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M0 50 H60" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`,
	sound: (c) => `<path d="M30 30 Q46 50 30 70 M50 20 Q74 50 50 80 M70 10 Q100 50 70 90" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><path d="M50 20 Q74 50 50 80" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
	leafstorm: (c) => [[70, 30, 20], [40, 50, -15], [76, 68, 40], [20, 28, 60], [22, 74, -40]].map(([x, y, a]) => `<path transform="translate(${x} ${y}) rotate(${a})" d="M-14 0 C-6 -10 8 -10 16 0 C8 10 -6 10 -14 0 Z" fill="${c}"/><path transform="translate(${x} ${y}) rotate(${a})" d="M-12 0 H14" stroke="#fff" stroke-width="1.5" opacity=".8"/>`).join(''),
	bolt: (c) => `<path d="M58 0 L30 46 L48 46 L34 100 L74 38 L54 38 Z" fill="${c}"/><path d="M56 12 L40 42 L52 42 L44 76 L64 42 L52 42 Z" fill="#fff"/>`,
	boulder: (c) => `<path d="M26 34 L52 18 L80 30 L88 58 L70 82 L38 84 L16 62 Z" fill="${c}"/><path d="M26 34 L52 18 L80 30 L56 44 Z" fill="#fff" opacity=".45"/><path d="M56 44 L70 82 M56 44 L16 62" stroke="#000" stroke-width="2" opacity=".3"/>`,
	starfall: (c) => [[30, 24, 12], [66, 40, 16], [42, 70, 10], [80, 78, 8]].map(([x, y, r]) => `<path transform="translate(${x} ${y})" d="M0 ${-r} L${r * 0.3} ${-r * 0.3} L${r} 0 L${r * 0.3} ${r * 0.3} L0 ${r} L${-r * 0.3} ${r * 0.3} L${-r} 0 L${-r * 0.3} ${-r * 0.3} Z" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.3}" fill="#fff"/>`).join(''),
	fist: (c) => `<path d="M50 4 L58 30 L84 16 L70 42 L98 50 L70 58 L84 84 L58 70 L50 96 L42 70 L16 84 L30 58 L2 50 L30 42 L16 16 L42 30 Z" fill="${c}" opacity=".85"/><rect x="30" y="36" width="40" height="30" rx="9" fill="#fff"/><path d="M40 36 V50 M50 36 V50 M60 36 V50" stroke="${c}" stroke-width="3"/>`,
	fangs: (c) => `<g class="mf-jaw-top"><path d="M10 0 H90 L82 34 L72 8 L62 40 L50 8 L38 40 L28 8 L18 34 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g><g class="mf-jaw-bot"><path d="M10 100 H90 L82 66 L72 92 L62 60 L50 92 L38 60 L28 92 L18 66 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/></g>`,
	slash: (c) => `<path d="M14 10 Q56 40 84 92" fill="none" stroke="${c}" stroke-width="12" stroke-linecap="round"/><path d="M14 10 Q56 40 84 92" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M40 6 Q76 34 96 70" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".8"/><path d="M4 36 Q36 58 58 96" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" opacity=".8"/>`,
	impact: (c) => `<path d="M50 2 L60 34 L92 18 L72 46 L100 58 L68 62 L78 96 L52 72 L30 98 L32 64 L0 60 L28 44 L10 14 L40 32 Z" fill="${c}"/><path d="M50 26 L56 42 L72 36 L62 50 L76 58 L60 60 L64 76 L52 64 L40 76 L42 60 L26 58 L40 50 L32 36 L44 42 Z" fill="#fff"/>`,
	burst: (c) => `<circle cx="50" cy="50" r="40" fill="none" stroke="${c}" stroke-width="8"/><circle cx="50" cy="50" r="24" fill="${c}" opacity=".7"/><circle cx="50" cy="50" r="12" fill="#fff"/>`,
	skull: (c) => `<path d="M50 10 C24 10 14 30 18 50 C20 60 28 64 30 72 V84 H70 V72 C72 64 80 60 82 50 C86 30 76 10 50 10 Z" fill="#fff" stroke="${c}" stroke-width="4"/><circle cx="37" cy="46" r="9" fill="${c}"/><circle cx="63" cy="46" r="9" fill="${c}"/><path d="M50 56 L45 66 H55 Z M40 74 V84 M50 74 V84 M60 74 V84" fill="${c}" stroke="${c}" stroke-width="3"/>`,
	eye: (c) => `<path d="M4 50 Q50 6 96 50 Q50 94 4 50 Z" fill="#fff" stroke="${c}" stroke-width="5"/><circle cx="50" cy="50" r="19" fill="${c}"/><circle cx="50" cy="50" r="8" fill="#1a1020"/><circle cx="44" cy="44" r="4" fill="#fff"/>`,
	wave: (c) => `<ellipse cx="50" cy="62" rx="48" ry="16" fill="none" stroke="${c}" stroke-width="7"/><ellipse cx="50" cy="62" rx="30" ry="9" fill="none" stroke="#fff" stroke-width="4"/><path d="M50 62 V14 M30 58 L18 26 M70 58 L82 26" stroke="${c}" stroke-width="5" stroke-linecap="round" opacity=".7"/>`,
	shield: (c) => `<path d="M50 6 L88 20 V50 C88 74 70 88 50 96 C30 88 12 74 12 50 V20 Z" fill="${c}" opacity=".55" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M50 20 L74 29 V50 C74 64 64 74 50 80 Z" fill="#fff" opacity=".5"/>`,
	heal: (c) => [[50, 40, 16], [22, 66, 9], [80, 62, 10], [34, 20, 6], [70, 24, 7]].map(([x, y, r]) => `<path d="M${x - r / 3} ${y - r} h${(r * 2) / 3} v${(r * 2) / 3} h${(r * 2) / 3} v${(r * 2) / 3} h${-(r * 2) / 3} v${(r * 2) / 3} h${-(r * 2) / 3} v${-(r * 2) / 3} h${-(r * 2) / 3} v${-(r * 2) / 3} h${(r * 2) / 3} Z" fill="${c}" stroke="#fff" stroke-width="2"/>`).join(''),
	up: (c) => [[24, 60], [50, 40], [76, 60]].map(([x, y]) => `<path d="M${x} ${y - 30} L${x + 16} ${y - 8} H${x + 7} V${y + 26} H${x - 7} V${y - 8} H${x - 16} Z" fill="${c}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`).join(''),
	down: (c) => [[24, 40], [50, 60], [76, 40]].map(([x, y]) => `<path d="M${x} ${y + 30} L${x + 16} ${y + 8} H${x + 7} V${y - 26} H${x - 7} V${y + 8} H${x - 16} Z" fill="${c}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`).join(''),
	aura: (c) => `<circle cx="50" cy="50" r="44" fill="none" stroke="${c}" stroke-width="5"/><circle cx="50" cy="50" r="30" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 8"/><circle cx="50" cy="50" r="16" fill="${c}" opacity=".5"/>`,
	cards: (c) => [-24, 0, 24].map((a) => `<rect transform="rotate(${a} 50 92)" x="34" y="22" width="32" height="46" rx="5" fill="#fff" stroke="${c}" stroke-width="4"/>`).join('') + `<circle cx="50" cy="45" r="7" fill="${c}"/>`,
	spiral: (c) => `<path d="M50 50 m0 -6 a6 6 0 1 1 -6 6 a14 14 0 1 1 14 14 a22 22 0 1 1 -22 -22 a30 30 0 1 1 30 30 a38 38 0 1 1 -38 -38" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/><circle cx="50" cy="50" r="5" fill="#fff"/>`,
	spikes: (c) => [10, 32, 54, 76].map((x) => `<path d="M${x} 92 L${x + 8} 52 L${x + 16} 92 Z" fill="${c}" stroke="#fff" stroke-width="2" stroke-linejoin="round"/>`).join(''),
	sun: () => `<circle cx="50" cy="50" r="20" fill="#fff3a6"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 4 L55 22 H45 Z" fill="#ffd34a"/>`).join('')}`,
	rain: () => `<path d="M20 44 a16 16 0 0 1 30 -8 a14 14 0 0 1 28 6 a10 10 0 0 1 -2 20 H24 a11 11 0 0 1 -4 -18 Z" fill="#dfeaf7"/><path d="M32 70 L26 88 M50 70 L44 88 M68 70 L62 88" stroke="#6fb4ff" stroke-width="5" stroke-linecap="round"/>`,
	snow: () => `${[0, 60, 120].map((a) => `<path transform="rotate(${a} 50 50)" d="M50 8 V92 M50 22 L40 12 M50 22 L60 12 M50 78 L40 88 M50 78 L60 88" stroke="#e8f6ff" stroke-width="5" stroke-linecap="round" fill="none"/>`).join('')}<circle cx="50" cy="50" r="6" fill="#fff"/>`,
	sand: () => `<path d="M4 34 C30 20 60 44 96 30 M4 54 C36 40 60 66 96 50 M4 74 C30 62 64 86 96 70" fill="none" stroke="#e2c27a" stroke-width="7" stroke-linecap="round"/>`,
};

const safeCol = (c) => (/^#[0-9a-fA-F]{3,8}$/.test(String(c || '')) ? c : '#ffffff');
/** The figure and motion of a card's effect: { fig, motion }. */
export function moveFx(card) {
	const fig = card ? figureOf(card) : 'impact';
	return MOTION[fig] ? { fig, motion: MOTION[fig] } : { fig: 'impact', motion: 'strike' };
}
/**
 * One effect as HTML, to put inside the Pokemon it lands on (or the one who used it).
 * fig: a figure; color: the move's type colour; from: 'left' | 'right' (where the attacker stands: a shot flies from
 * there); hits: how many times it lands (a multi-hit move repeats, up to 4).
 */
export function fxHTML(fig, color, from = 'left', hits = 1, opt = null) {
	if (!DRAW[fig]) fig = 'impact';
	const m = MOTION[fig], c = safeCol(color), n = Math.max(1, Math.min(4, hits | 0 || 1));
	const sz = opt && opt.power > 0 ? ' sz-' + sizeOf(opt.power) : '';
	let out = '';
	for (let i = 0; i < n; i++) out += `<svg class="ps-mfx mf-${m} mf-${fig} from-${from === 'right' ? 'right' : 'left'}${sz}" style="animation-delay:${(i * 0.14).toFixed(2)}s" viewBox="0 0 100 100" aria-hidden="true">${DRAW[fig](c)}</svg>`;
	if (opt && opt.type) out += bitsHTML(opt.type, c, (opt.seed || '') + ':' + fig, m === 'shot' || m === 'fall' ? 0.3 : 0.12);
	return out;
}

// ---------------------------------------------------------------- one move is not like another (stage 9)
// The 34 figures are shared, so two things make a move its own: its SIZE grows with its power (3 sizes), and bits of its
// TYPE fly off where it lands (embers from a Fire move, drops from a Water one, feathers from a Flying one...).
/** 1, 2 or 3: how big a move's effect is drawn, by the damage on its card (each hit's times its hits). */
export const sizeOf = (power) => (power >= 16 ? 3 : power >= 8 ? 2 : 1);
/** What a move of each type throws off, drawn in a 20 x 20 box round its middle (10, 10). */
export const BITS = Object.freeze({
	Normal: 'M10 2 L12 8 L18 10 L12 12 L10 18 L8 12 L2 10 L8 8 Z',   // a plain star
	Fire: 'M10 1 C14 6 16 9 14 14 C13 18 7 18 6 14 C5 11 7 9 8 6 C9 8 10 8 10 1 Z',   // an ember
	Water: 'M10 1 C14 7 16 10 16 13 A6 6 0 0 1 4 13 C4 10 6 7 10 1 Z',   // a drop
	Grass: 'M2 10 C6 3 14 3 18 10 C14 17 6 17 2 10 Z M3 10 H17',   // a leaf
	Electric: 'M12 1 L5 11 H9 L7 19 L15 8 H11 Z',   // a spark
	Ice: 'M10 1 L14 10 L10 19 L6 10 Z',   // a crystal
	Fighting: 'M2 6 H18 V10 H2 Z M5 12 H15 V15 H5 Z',   // speed bars
	Poison: 'M10 3 A7 7 0 1 0 10.01 3 Z M7 8 A1.6 1.6 0 1 0 7.01 8 Z',   // a bubble
	Ground: 'M3 14 L7 7 L12 9 L17 6 L18 14 Z',   // a clod
	Flying: 'M2 16 C6 6 12 3 18 2 C16 8 12 14 4 17 Z M4 16 L14 6',   // a feather
	Psychic: 'M10 2 A8 8 0 1 0 10.01 2 Z M10 6 A4 4 0 1 1 9.99 6 Z',   // a ring
	Bug: 'M10 2 L17 6 V14 L10 18 L3 14 V6 Z',   // a cell
	Rock: 'M4 5 L12 2 L18 9 L14 17 L5 16 L2 10 Z',   // a chip
	Ghost: 'M4 17 V9 A6 6 0 0 1 16 9 V17 L13 14 L10 17 L7 14 Z',   // a wisp
	Dragon: 'M2 5 L10 12 L18 5 L18 10 L10 17 L2 10 Z',   // a scale
	Dark: 'M14 2 A9 9 0 1 0 14 18 A7 7 0 1 1 14 2 Z',   // a crescent
	Steel: 'M10 0 L11.5 8.5 L20 10 L11.5 11.5 L10 20 L8.5 11.5 L0 10 L8.5 8.5 Z',   // a glint
	Fairy: 'M10 17 C2 11 2 5 6 4 C8 3.5 10 5 10 7 C10 5 12 3.5 14 4 C18 5 18 11 10 17 Z',   // a heart
});
/** The bits a move of this type throws off, as HTML: 6 of them, each flying its own way (placed from the seed). */
export function bitsHTML(type, color, seed = '', delay = 0.12) {
	if (!BITS[type]) return '';
	const c = safeCol(color), r = rng('bits:' + type + ':' + seed);
	let o = '';
	for (let i = 0; i < 6; i++) {
		const a = (i / 6) * 6.2832 + r() * 0.8, far = 34 + r() * 22;
		o += `<svg class="ps-mbit b-${type}" viewBox="0 0 20 20" aria-hidden="true" style="--dx:${(Math.cos(a) * far).toFixed(0)}px;--dy:${(Math.sin(a) * far * 0.8 - 8).toFixed(0)}px;--rot:${((r() - 0.5) * 300).toFixed(0)}deg;animation-delay:${(delay + r() * 0.08).toFixed(2)}s"><path d="${BITS[type]}" fill="${i % 3 === 2 ? '#fff' : c}" fill-rule="evenodd" stroke="${i % 3 === 2 ? c : '#fff'}" stroke-width="1" stroke-linejoin="round"/></svg>`;
	}
	return o;
}

// ---------------------------------------------------------------- the weather over the arena
/** A plate's icon: one of the page's own 16 x 16 pixel icons (pokespire/icons/<name>.png, tools/pokespire_gen_icons.py). */
const plateIcon = (name) => `<span class="ps-nicon ps-ui" data-icon="${name}" aria-hidden="true" style="background-image:url('/pokespire/icons/${name}.png')"></span>`;
export const WEATHER = {
	sun: { name: 'Harsh sunlight', icon: 'ui_sun', n: 7 },
	rain: { name: 'Rain', icon: 'ui_rain', n: 80 },
	hail: { name: 'Snow', icon: 'ui_hail', n: 34 },
	snow: { name: 'Snow', icon: 'ui_snow', n: 34 },
	sand: { name: 'Sandstorm', icon: 'ui_sand', n: 30 },
};
function rng(seed) { let s = 0; for (const ch of String(seed)) s = (s * 31 + ch.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/**
 * The weather drawn over the arena: a tint and its falling / blowing / shining bits (each placed from the seed, so a
 * frame redrawn looks the same), and a plate naming it with the turns it has left. '' with no weather.
 */
export function weatherHTML(weather, seed = '') {
	const w = weather && WEATHER[weather.w] ? weather.w : null;
	if (!w) return '';
	const W = WEATHER[w], r = rng(w + ':' + seed);
	let bits = '';
	for (let i = 0; i < W.n; i++) bits += `<i style="left:${(r() * 100).toFixed(1)}%;top:${(r() * 100).toFixed(1)}%;animation-delay:-${(r() * 3).toFixed(2)}s;animation-duration:${(0.7 + r() * 0.9).toFixed(2)}s;--s:${(0.6 + r() * 0.9).toFixed(2)}"></i>`;
	const turns = Number.isFinite(weather.turns) ? ` <span class="ps-wturns">${weather.turns | 0}</span>` : '';
	return `<div class="ps-weather w-${w}" data-w="${w}" aria-hidden="true">${bits}</div><div class="ps-wplate w-${w}">${plateIcon(W.icon)} ${W.name}${turns}</div>`;
}

// ---------------------------------------------------------------- the terrain on the arena's floor (stage 8)
export const TERRAIN = {
	electric: { name: 'Electric Terrain', icon: 'node_story', col: '#f7d02c' },
	grassy: { name: 'Grassy Terrain', icon: 'node_grass', col: '#7ac74c' },
	misty: { name: 'Misty Terrain', icon: 'ui_mist', col: '#f0a8d0' },
	psychic: { name: 'Psychic Terrain', icon: 'ui_orb', col: '#c77dff' },
};
const fx1 = (n) => (Math.round(n * 10) / 10).toString();
const TERRAIN_DRAW = {
	// sparks: short zigzags running along the ground
	electric: (r, c) => { let o = ''; for (let i = 0; i < 11; i++) { let x = r() * 380, y = 22 + r() * 70, d = 'M' + fx1(x) + ' ' + fx1(y); for (let k = 0; k < 4; k++) { x += 6 + r() * 9; y += (k % 2 ? -1 : 1) * (5 + r() * 7); d += 'L' + fx1(x) + ' ' + fx1(y); } o += '<path d="' + d + '" fill="none" stroke="' + (i % 3 ? c : '#fffbe0') + '" stroke-width="' + (i % 3 ? 1.6 : 1.1) + '" stroke-linecap="round" stroke-linejoin="round"/>'; } return o; },
	// grass: tufts of blades, taller toward the front
	grassy: (r, c) => { let o = ''; for (let i = 0; i < 46; i++) { const x = r() * 400, y = 24 + r() * 76, hgt = 5 + (y / 100) * 11, lean = (r() - 0.5) * 7; o += '<path d="M' + fx1(x) + ' ' + fx1(y) + 'q' + fx1(lean * 0.3) + ' ' + fx1(-hgt * 0.6) + ' ' + fx1(lean) + ' ' + fx1(-hgt) + '" fill="none" stroke="' + (i % 4 ? c : '#d7f5a8') + '" stroke-width="1.7" stroke-linecap="round"/>'; } return o; },
	// mist: soft banks lying low
	misty: (r, c) => { let o = ''; for (let i = 0; i < 12; i++) o += '<ellipse cx="' + fx1(r() * 400) + '" cy="' + fx1(34 + r() * 60) + '" rx="' + fx1(34 + r() * 50) + '" ry="' + fx1(5 + r() * 7) + '" fill="' + (i % 3 ? c : '#fff') + '" opacity="' + fx1(0.25 + r() * 0.3) + '"/>'; return o; },
	// a strange floor: rings spreading from the middle, and motes
	psychic: (r, c) => { let o = ''; for (let i = 1; i <= 6; i++) o += '<ellipse cx="200" cy="62" rx="' + (i * 34) + '" ry="' + fx1(i * 7.5) + '" fill="none" stroke="' + (i % 2 ? c : '#ffd6f5') + '" stroke-width="1.6" opacity="' + fx1(0.85 - i * 0.09) + '"/>'; for (let i = 0; i < 14; i++) o += '<circle cx="' + fx1(r() * 400) + '" cy="' + fx1(20 + r() * 76) + '" r="' + fx1(0.8 + r() * 1.4) + '" fill="#fff" opacity=".8"/>'; return o; },
};
/**
 * The terrain drawn on the arena's floor (a band along its foot, behind the Pokemon), and a plate naming it with the turns
 * it has left. '' with no terrain. Placed from the seed, so a frame redrawn looks the same.
 */
export function terrainHTML(terrain, seed = '') {
	const t = terrain && TERRAIN[terrain.t] ? terrain.t : null;
	if (!t) return '';
	const T = TERRAIN[t], r = rng(t + ':' + seed);
	const turns = Number.isFinite(terrain.turns) ? ' <span class="ps-wturns">' + (terrain.turns | 0) + '</span>' : '';
	return '<div class="ps-terrain t-' + t + '" data-t="' + t + '" aria-hidden="true"><svg viewBox="0 0 400 100" preserveAspectRatio="none">' + TERRAIN_DRAW[t](r, T.col) + '</svg></div>'
		+ '<div class="ps-tplate t-' + t + '">' + plateIcon(T.icon) + ' ' + T.name + turns + '</div>';
}

// ---------------------------------------------------------------- the rooms (Gravity, Trick Room, Mud Sport...)
/** The rooms that are up ({ gravity: 5 }), on one plate under the weather's and the terrain's; '' with none. Nothing showed them before. */
export function roomsHTML(rooms) {
	const on = Object.keys(rooms || {}).filter((k) => rooms[k] > 0);
	return on.length ? '<div class="ps-rplate" data-rooms="' + on.join(' ') + '">' + plateIcon('ui_orb') + ' ' + on.map((k) => fieldWord(k).name + ' <span class="ps-wturns">' + (rooms[k] | 0) + '</span>').join(' · ') + '</div>' : '';
}

// ---------------------------------------------------------------- a status, worn by the Pokemon that has it (stage 9)
// A status was a word on the Pokemon's plate. Now the Pokemon WEARS it: flames at its feet, bubbles rising, Zs drifting up,
// a block of ice round it. Each is drawn in a 100 x 100 box over the Pokemon; type: whose pitch its sound takes.
export const STATUS = Object.freeze({
	freeze: { name: 'Frozen', col: '#9fe0ff', type: 'Ice' },
	sleep: { name: 'Asleep', col: '#dfe8ff', type: 'Psychic' },
	burn: { name: 'Burned', col: '#ff7a3c', type: 'Fire' },
	toxic: { name: 'Badly poisoned', col: '#8a2fb0', type: 'Poison' },
	poison: { name: 'Poisoned', col: '#b55fd0', type: 'Poison' },
	paralysis: { name: 'Paralyzed', col: '#f7d02c', type: 'Electric' },
	confusion: { name: 'Confused', col: '#ffd34a', type: 'Psychic' },
	seeded: { name: 'Seeded', col: '#7ac74c', type: 'Grass' },
	infatuated: { name: 'Infatuated', col: '#ff7ab0', type: 'Fairy' },
});
const STATUS_DRAW = {
	freeze: (c) => `<path d="M22 30 L50 14 L78 30 L84 78 L62 96 H38 L16 78 Z" fill="${c}" opacity=".42" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M50 14 V40 L22 30 M50 40 L78 30 M50 40 L44 96" fill="none" stroke="#fff" stroke-width="2" opacity=".7"/><path d="M30 44 L36 62" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/>`,
	sleep: (c) => [[58, 34, 9], [70, 20, 12], [84, 4, 15]].map(([x, y, z], i) => `<path class="st-z z${i}" d="M${x} ${y} h${z} l${-z} ${z} h${z}" fill="none" stroke="${c}" stroke-width="${3 + i * 0.5}" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
	burn: (c) => [[20, 97, 1.5], [50, 99, 1.9], [80, 97, 1.5]].map(([x, y, k], i) => `<g class="st-flame f${i}" transform="translate(${x} ${y}) scale(${k})"><path d="M0 0 C-12 -6 -10 -18 -4 -24 C-4 -18 2 -18 0 -30 C10 -22 12 -10 0 0 Z" fill="${c}"/><path d="M0 -2 C-5 -5 -4 -11 0 -15 C4 -11 5 -5 0 -2 Z" fill="#ffe9a0"/></g>`).join(''),
	poison: (c) => [[26, 84, 6], [44, 92, 4], [62, 80, 7], [78, 90, 5]].map(([x, y, q], i) => `<g class="st-bub b${i}"><circle cx="${x}" cy="${y}" r="${q}" fill="${c}" opacity=".8" stroke="#fff" stroke-width="1.5"/><circle cx="${x - q / 3}" cy="${y - q / 3}" r="${q / 4}" fill="#fff"/></g>`).join(''),
	toxic: (c) => [[20, 88, 7], [38, 94, 5], [54, 82, 8], [70, 92, 6], [84, 84, 7]].map(([x, y, q], i) => `<g class="st-bub b${i}"><circle cx="${x}" cy="${y}" r="${q}" fill="${c}" opacity=".9" stroke="#e8b8ff" stroke-width="1.5"/><circle cx="${x - q / 3}" cy="${y - q / 3}" r="${q / 4}" fill="#fff"/></g>`).join('') + `<path d="M40 6 h20 v10 l-4 4 h-12 l-4 -4 Z" fill="#fff" stroke="${c}" stroke-width="2"/><circle cx="46" cy="12" r="2.4" fill="${c}"/><circle cx="54" cy="12" r="2.4" fill="${c}"/>`,
	paralysis: (c) => [[14, 30, 1], [70, 22, -1], [22, 70, -1], [74, 66, 1]].map(([x, y, k], i) => `<path class="st-zap p${i}" d="M${x} ${y} l${8 * k} 6 l${-5 * k} 3 l${9 * k} 7" fill="none" stroke="${i % 2 ? '#fff' : c}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`).join(''),
	confusion: (c) => `<g class="st-orbit">${[0, 120, 240].map((a) => `<path transform="rotate(${a} 50 50) translate(50 8)" d="M0 -8 L2.4 -2.4 L8 0 L2.4 2.4 L0 8 L-2.4 2.4 L-8 0 L-2.4 -2.4 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/>`).join('')}</g>`,
	seeded: (c) => `<path d="M12 96 C20 74 34 70 30 52 M88 96 C80 74 66 70 70 52" fill="none" stroke="${c}" stroke-width="3.5" stroke-linecap="round"/>` + [[30, 52, -30], [70, 52, 30], [20, 78, -60], [80, 78, 60]].map(([x, y, a], i) => `<path class="st-leaf l${i}" transform="translate(${x} ${y}) rotate(${a})" d="M0 0 C-7 -6 -7 -14 0 -20 C7 -14 7 -6 0 0 Z" fill="${c}" stroke="#fff" stroke-width="1.2"/>`).join(''),
	infatuated: (c) => [[24, 30, 1], [50, 14, 1.3], [76, 30, 1]].map(([x, y, k], i) => `<path class="st-heart h${i}" transform="translate(${x} ${y}) scale(${k})" d="M0 8 C-12 0 -10 -9 -5 -9 C-2 -9 0 -7 0 -4 C0 -7 2 -9 5 -9 C10 -9 12 0 0 8 Z" fill="${c}" stroke="#fff" stroke-width="1.4"/>`).join(''),
};
/** The statuses a Pokemon's conditions hold that are worn (in the order they are drawn: the first tints the Pokemon). */
export function statusOf(conds) { return Object.keys(STATUS).filter((k) => conds && conds[k] > 0 && !(k === 'poison' && conds.toxic > 0)); }
/** What a Pokemon with these conditions wears, as HTML to put inside it ('' with none); 3 at most. */
export function statusHTML(conds) {
	return statusOf(conds).slice(0, 3).map((k) => `<svg class="ps-st st-${k}" data-st="${k}" viewBox="0 0 100 100" aria-hidden="true">${STATUS_DRAW[k](STATUS[k].col)}</svg>`).join('');
}

// ---------------------------------------------------------------- the hazards on a side's floor (stage 9)
export const HAZARD = Object.freeze({
	spikes: { name: 'Spikes', max: 3, col: '#c9c2b0' },
	toxicspikes: { name: 'Toxic Spikes', max: 2, col: '#b55fd0' },
	stealthrock: { name: 'Stealth Rock', max: 1, col: '#b8a070' },
	stickyweb: { name: 'Sticky Web', max: 1, col: '#f0f0e0' },
});
const HAZARD_DRAW = {
	// caltrops along the ground: 4 for each layer
	spikes: (n, c, r) => { let o = ''; for (let i = 0; i < 4 * n; i++) { const x = 14 + ((i + 0.5) / (4 * n)) * 272 + (r() - 0.5) * 10, y = 34 + (i % 2) * 7 + r() * 3; o += `<path d="M${fx1(x - 6)} ${fx1(y)} L${fx1(x)} ${fx1(y - 13)} L${fx1(x + 6)} ${fx1(y)} Z" fill="${c}" stroke="#4a463c" stroke-width="1.2" stroke-linejoin="round"/>`; } return o; },
	toxicspikes: (n, c, r) => { let o = ''; for (let i = 0; i < 4 * n; i++) { const x = 26 + ((i + 0.5) / (4 * n)) * 250 + (r() - 0.5) * 10, y = 38 + (i % 2) * 5 + r() * 3; o += `<path d="M${fx1(x - 4)} ${fx1(y)} L${fx1(x)} ${fx1(y - 10)} L${fx1(x + 4)} ${fx1(y)} Z" fill="${c}" stroke="#3a1a4a" stroke-width="1.2" stroke-linejoin="round"/><circle cx="${fx1(x)}" cy="${fx1(y - 12)}" r="1.6" fill="#e8b8ff"/>`; } return o; },
	// pointed stones hanging in the air over the floor
	stealthrock: (n, c, r) => { let o = ''; for (let i = 0; i < 5; i++) { const x = 30 + i * 60 + (r() - 0.5) * 16, y = 12 + r() * 8, q = 7 + r() * 4; o += `<path class="hz-rock" style="animation-delay:-${(r() * 2).toFixed(2)}s" d="M${fx1(x)} ${fx1(y - q)} L${fx1(x + q)} ${fx1(y - 1)} L${fx1(x + q * 0.4)} ${fx1(y + q)} L${fx1(x - q * 0.7)} ${fx1(y + q * 0.6)} L${fx1(x - q)} ${fx1(y - 2)} Z" fill="${c}" stroke="#5a4a2a" stroke-width="1.3" stroke-linejoin="round"/>`; } return o; },
	// a web laid over the floor
	stickyweb: (n, c) => { let o = ''; for (let i = 0; i <= 8; i++) o += `<path d="M150 44 L${i * 37.5} ${i % 2 ? 6 : 14}" stroke="${c}" stroke-width="1.2" opacity=".8"/>`; for (const q of [0.3, 0.6, 0.9]) o += `<path d="M${fx1(150 - 150 * q)} ${fx1(44 - 30 * q)} Q150 ${fx1(44 - 46 * q)} ${fx1(150 + 150 * q)} ${fx1(44 - 30 * q)}" fill="none" stroke="${c}" stroke-width="1.2" opacity=".8"/>`; return o; },
};
/** The hazards laid on one side's floor ({ spikes: 2, stealthrock: 1 }), as HTML with a plate that names them; '' with none. */
export function hazardsHTML(hz, seed = '') {
	const on = Object.keys(HAZARD).filter((k) => hz && hz[k] > 0);
	if (!on.length) return '';
	let o = '', names = [];
	for (const k of on) { const n = Math.min(HAZARD[k].max, hz[k] | 0); o += `<g class="hz-${k}" data-n="${n}">${HAZARD_DRAW[k](n, HAZARD[k].col, rng('hz:' + k + ':' + seed))}</g>`; names.push(HAZARD[k].name + (HAZARD[k].max > 1 ? ' ×' + n : '')); }
	return `<div class="ps-hazards" data-hz="${on.join(' ')}"><svg viewBox="0 0 300 48" preserveAspectRatio="none" aria-hidden="true">${o}</svg><div class="ps-hzname">${names.join(' · ')}</div></div>`;
}

// ---------------------------------------------------------------- the sound of a move (stage 8)
// No new sound files: each effect plays one of the site's own kit sounds (site/ui/sfx.js NAMES, the sounds every button of
// the site already uses), at a pitch of its own. A figure's sound is { n: the kit's sound, p: pitch, v: volume }; a move's
// TYPE shifts the pitch a little (a Fire beam does not sound like an Ice one). Sound only: a fight plays the same with it off.
export const SOUND = Object.freeze({
	// (polish 2, stage 8: the second set's own ideas, by the kit's own sounds)
	doll: { n: 'paper1', p: 0.8, v: 0.55 }, hexeye: { n: 'holo1', p: 0.55, v: 0.45 }, blade: { n: 'slice1', p: 1.35, v: 0.5 }, hands: { n: 'paper1', p: 1.4, v: 0.5 }, coin: { n: 'glass1', p: 1.8, v: 0.35 }, chain: { n: 'glass3', p: 1.3, v: 0.35 }, fade: { n: 'whoosh1', p: 0.7, v: 0.4 },
	// shots
	beam: { n: 'whoosh', p: 1.5, v: 0.55 }, orb: { n: 'holo1', p: 1.2, v: 0.5 }, bullet: { n: 'whoosh1', p: 1.6, v: 0.5 }, flame: { n: 'whoosh2', p: 0.9, v: 0.6 }, drop: { n: 'whoosh1', p: 1.1, v: 0.5 },
	shard: { n: 'glass1', p: 1.4, v: 0.4 }, sting: { n: 'slice1', p: 1.5, v: 0.45 }, wisp: { n: 'holo1', p: 0.7, v: 0.45 }, streak: { n: 'whoosh1', p: 1.3, v: 0.5 }, wind: { n: 'whoosh2', p: 1.2, v: 0.55 },
	sound: { n: 'gong', p: 1.6, v: 0.35 }, leafstorm: { n: 'paper1', p: 1.2, v: 0.6 },
	// falls
	bolt: { n: 'glass3', p: 0.8, v: 0.5 }, boulder: { n: 'explosion1', p: 0.9, v: 0.35 }, starfall: { n: 'polychrome1', p: 1.3, v: 0.45 },
	// strikes
	fist: { n: 'multhit2', p: 0.8, v: 0.6 }, fangs: { n: 'crumple1', p: 1.3, v: 0.6 }, slash: { n: 'slice1', p: 1, v: 0.55 }, impact: { n: 'multhit1', p: 0.9, v: 0.55 }, burst: { n: 'explosion1', p: 1.4, v: 0.3 },
	skull: { n: 'negative', p: 0.6, v: 0.5 }, eye: { n: 'tarot2', p: 0.8, v: 0.5 }, wave: { n: 'timpani', p: 0.7, v: 0.5 },
	// on its user / on its target
	shield: { n: 'foil1', p: 0.9, v: 0.5 }, heal: { n: 'highlight2', p: 1.2, v: 0.5 }, up: { n: 'chips2', p: 1.3, v: 0.5 }, aura: { n: 'gold_seal', p: 1, v: 0.45 }, cards: { n: 'cardFan2', p: 1, v: 0.55 },
	down: { n: 'negative', p: 1.2, v: 0.4 }, spiral: { n: 'tarot1', p: 1.1, v: 0.5 }, spikes: { n: 'glass2', p: 0.8, v: 0.4 },
	// the weather starting, a terrain starting
	sun: { n: 'gold_seal', p: 1.4, v: 0.45 }, rain: { n: 'paper1', p: 0.7, v: 0.6 }, snow: { n: 'glass4', p: 1.5, v: 0.35 }, sand: { n: 'whoosh2', p: 0.6, v: 0.6 }, terrain: { n: 'holo1', p: 0.9, v: 0.5 },
	// what happens to a Pokemon with no move to show for it
	status: { n: 'tarot1', p: 0.8, v: 0.45 }, hazard: { n: 'glass2', p: 0.6, v: 0.4 },
	hurt: { n: 'multhit1', p: 1.3, v: 0.35 }, block: { n: 'foil2', p: 1.1, v: 0.4 }, mend: { n: 'highlight1', p: 1.3, v: 0.4 }, faint: { n: 'timpani', p: 0.5, v: 0.55 },
});
/** How a move's type bends its sound's pitch (a factor). */
export const TYPE_PITCH = Object.freeze({ Normal: 1, Fire: 0.92, Water: 1.04, Grass: 1.08, Electric: 1.22, Ice: 1.3, Fighting: 0.86, Poison: 0.9, Ground: 0.78, Flying: 1.16, Psychic: 1.12, Bug: 1.2, Rock: 0.74, Ghost: 0.82, Dragon: 0.8, Dark: 0.84, Steel: 1.26, Fairy: 1.34 });
/** The sound for a figure (or 'hurt' | 'block' | 'mend' | 'faint' | 'terrain'), in a move's type: { name, pitch, vol } or null. */
export function soundOf(key, type) {
	const s = SOUND[key];
	if (!s) return null;
	return { name: s.n, pitch: +(s.p * (TYPE_PITCH[type] || 1)).toFixed(3), vol: s.v };
}
