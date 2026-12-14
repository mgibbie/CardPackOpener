// Pokespire — a moving effect for every move, and the weather over the arena (Plans/POKESPIRE_PLAN.md, stage 7).
// VIEW ONLY: strings of HTML made from a card (its figure is the one its picture wears, cardart.js figureOf) and from the
// field's weather. Nothing here reads or changes a fight. The motion itself is CSS (pokespire/css/fx.css).
import { figureOf } from './cardart.js';

/** How a figure moves: a 'shot' flies from the attacker to its target, a 'fall' drops from above, a 'strike' lands on
 *  the target, 'self' plays on the one who used the move, 'foe' on the one it is put on, 'field' on the whole arena. */
export const MOTION = {
	beam: 'shot', orb: 'shot', bullet: 'shot', flame: 'shot', drop: 'shot', shard: 'shot', sting: 'shot', wisp: 'shot', streak: 'shot', wind: 'shot', sound: 'shot', leafstorm: 'shot',
	bolt: 'fall', boulder: 'fall', starfall: 'fall',
	fist: 'strike', fangs: 'strike', slash: 'strike', impact: 'strike', burst: 'strike', skull: 'strike', eye: 'strike', wave: 'strike',
	shield: 'self', heal: 'self', up: 'self', aura: 'self', cards: 'self',
	down: 'foe', spiral: 'foe', spikes: 'foe',
	sun: 'field', rain: 'field', snow: 'field', sand: 'field',
};
export const FIGURES = Object.keys(MOTION);

// each figure, drawn in a 100 x 100 box in the move's colour (c) with a white core; a shot is drawn flying to the right
const DRAW = {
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
export function fxHTML(fig, color, from = 'left', hits = 1) {
	if (!DRAW[fig]) fig = 'impact';
	const m = MOTION[fig], c = safeCol(color), n = Math.max(1, Math.min(4, hits | 0 || 1));
	let out = '';
	for (let i = 0; i < n; i++) out += `<svg class="ps-mfx mf-${m} mf-${fig} from-${from === 'right' ? 'right' : 'left'}" style="animation-delay:${(i * 0.14).toFixed(2)}s" viewBox="0 0 100 100" aria-hidden="true">${DRAW[fig](c)}</svg>`;
	return out;
}

// ---------------------------------------------------------------- the weather over the arena
export const WEATHER = {
	sun: { name: 'Harsh sunlight', icon: '☀️', n: 7 },
	rain: { name: 'Rain', icon: '🌧️', n: 80 },
	hail: { name: 'Hail', icon: '🌨️', n: 34 },
	snow: { name: 'Snow', icon: '❄️', n: 34 },
	sand: { name: 'Sandstorm', icon: '🌪️', n: 30 },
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
	return `<div class="ps-weather w-${w}" data-w="${w}" aria-hidden="true">${bits}</div><div class="ps-wplate w-${w}">${W.icon} ${W.name}${turns}</div>`;
}

// ---------------------------------------------------------------- the terrain on the arena's floor (stage 8)
export const TERRAIN = {
	electric: { name: 'Electric Terrain', icon: '⚡', col: '#f7d02c' },
	grassy: { name: 'Grassy Terrain', icon: '🌿', col: '#7ac74c' },
	misty: { name: 'Misty Terrain', icon: '🌫️', col: '#f0a8d0' },
	psychic: { name: 'Psychic Terrain', icon: '🔮', col: '#c77dff' },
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
		+ '<div class="ps-tplate t-' + t + '">' + T.icon + ' ' + T.name + turns + '</div>';
}

// ---------------------------------------------------------------- the sound of a move (stage 8)
// No new sound files: each effect plays one of the site's own kit sounds (site/ui/sfx.js NAMES, the sounds every button of
// the site already uses), at a pitch of its own. A figure's sound is { n: the kit's sound, p: pitch, v: volume }; a move's
// TYPE shifts the pitch a little (a Fire beam does not sound like an Ice one). Sound only: a fight plays the same with it off.
export const SOUND = Object.freeze({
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
