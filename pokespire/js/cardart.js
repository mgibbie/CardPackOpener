// pokespire/js/cardart.js — THE CARDS' ART (owner, 2026-12-13: "The cards should look beautiful"; "code-drawn now,
// painted later"). Every card gets a picture drawn here as an SVG: a sky in its type's colours, the type's own motif
// (flames, waves, leaves, bolts, crystals...), and a figure for what the move does (a slash, a beam, fangs, a fist, sound
// rings, a shield, a heal...), with details placed from the card's id, so two cards of a type never look the same and a
// card always looks the same. Pure: artSVG(card) is a string, no DOM, so it is the same on the page, for a spectator and
// in a test.
//
// PAINTED ART replaces a card's drawing: put <id>.webp (or .jpg / .png) in pokespire/art/ and list it in
// pokespire/art/index.json ({ "cards": { "<id>": "<file>" } }); paintedSrc(id) then gives its address and the page shows
// that image in the same frame (as Battlecards' art index does).

/** Each type's colours: [deep, mid, light, spark]. */
export const TYPE_ART = {
	// (polish 3, stage 3: Normal's own warm colours, peach and cream. Its olive-grey made every Normal card a grey sketch, and a
	//  hand of them looked like one card over and over. Still apart from Ground's ochre and Fighting's red.)
	Normal: ['#5a3428', '#d49a78', '#f6d4bc', '#fff4ea'], Fire: ['#5a1408', '#e8501c', '#ffb347', '#fff1a8'],
	Water: ['#0b2a66', '#2f6fe0', '#7fc4ff', '#e2f6ff'], Grass: ['#113d1a', '#3f9a3c', '#9be36b', '#f0ffc4'],
	Electric: ['#4a3a00', '#e0b400', '#ffe95a', '#ffffe0'], Ice: ['#12405a', '#4fb7cc', '#bdf2f4', '#ffffff'],
	Fighting: ['#4a0d0b', '#c22e28', '#f08a5c', '#ffe1c4'], Poison: ['#2e0d3a', '#8f3aa3', '#d38ae0', '#f7d6ff'],
	Ground: ['#4a3312', '#b98a3c', '#ecd08a', '#fff3cc'], Flying: ['#2a2f6a', '#7d8ff0', '#c9d4ff', '#ffffff'],
	Psychic: ['#5a0f38', '#f0457f', '#ff9fc2', '#ffe3ef'], Bug: ['#2c3a05', '#8fa512', '#d3e25a', '#f8ffc0'],
	Rock: ['#3a3214', '#9a8a3a', '#d8c98a', '#fff6d0'], Ghost: ['#1c1238', '#5c4592', '#a892e0', '#e8dcff'],
	Dragon: ['#150a5a', '#5a32e8', '#a58cff', '#e6dcff'], Dark: ['#120e0c', '#4a3a30', '#8a7466', '#e0cfc0'],
	Steel: ['#2a2d3a', '#8d90a8', '#d3d5e6', '#ffffff'], Fairy: ['#5a1f44', '#d96fa8', '#ffc0dd', '#fff0f8'],
};

function rng(seed) {
	let s = 2166136261;
	for (const ch of String(seed)) { s ^= ch.charCodeAt(0); s = Math.imul(s, 16777619); }
	s >>>= 0;
	return () => { let t = (s = (s + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f1 = (n) => Math.round(n * 10) / 10;
const W = 160, H = 96;

// ---------------------------------------------------------------- each type's motif (behind the figure)
const MOTIF = {
	Fire: (r, c) => many(7, (i) => { const x = 8 + i * 24 + r() * 10, h = 26 + r() * 34; return `<path d="M${f1(x - 11)} ${H} Q${f1(x - 13)} ${f1(H - h * 0.5)} ${f1(x)} ${f1(H - h)} Q${f1(x + 4)} ${f1(H - h * 0.55)} ${f1(x + 12)} ${H}Z" fill="${i % 2 ? c[2] : c[1]}" opacity=".8"/>`; }),
	Water: (r, c) => many(4, (i) => { const y = 52 + i * 12, a = 5 + r() * 4, o = r() * 20; let d = `M-10 ${y}`; for (let x = -10; x < W + 20; x += 20) d += ` q10 ${f1(-a)} 20 0`; return `<path d="${d} V${H} H-10Z" transform="translate(${f1(-o)} 0)" fill="${i % 2 ? c[1] : c[2]}" opacity="${f1(0.35 + i * 0.15)}"/>`; }),
	Grass: (r, c) => many(11, () => leaf(r() * W, 20 + r() * 70, 7 + r() * 9, r() * 360, r() < 0.5 ? c[2] : c[1])),
	Electric: (r, c) => many(4, () => bolt(r() * W, r() * 20, 30 + r() * 50, r, c[2], 1.6, 0.55)),
	Ice: (r, c) => many(8, () => { const x = r() * W, y = r() * H, s = 5 + r() * 9; return `<path d="M${f1(x)} ${f1(y - s)} L${f1(x + s * 0.5)} ${f1(y)} L${f1(x)} ${f1(y + s)} L${f1(x - s * 0.5)} ${f1(y)}Z" fill="${c[2]}" opacity="${f1(0.3 + r() * 0.45)}"/>`; }),
	Fighting: (r, c) => rays(W / 2, H / 2, 16, 20, 110, c[2], 0.28),
	Poison: (r, c) => many(12, () => { const x = r() * W, y = 30 + r() * 66, s = 2 + r() * 7; return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s)}" fill="${c[2]}" opacity=".45"/><circle cx="${f1(x - s * 0.3)}" cy="${f1(y - s * 0.3)}" r="${f1(s * 0.28)}" fill="${c[3]}" opacity=".8"/>`; }),
	Ground: (r, c) => many(4, (i) => { const y = 54 + i * 11; return `<path d="M0 ${y} L${f1(30 + r() * 20)} ${f1(y - 4 + r() * 8)} L${f1(80 + r() * 20)} ${f1(y - 4 + r() * 8)} L${W} ${f1(y - 3 + r() * 6)} V${H} H0Z" fill="${i % 2 ? c[1] : c[0]}" opacity=".75"/>`; }) + many(3, () => bolt(20 + r() * 120, 58, 34, r, c[0], 1.2, 0.7)),
	Flying: (r, c) => many(5, () => { const y = 12 + r() * 70, x = r() * 60; return `<path d="M${f1(x)} ${f1(y)} q30 ${f1(-10 - r() * 8)} 60 0 t60 0" fill="none" stroke="${c[3]}" stroke-width="${f1(1 + r() * 2)}" stroke-linecap="round" opacity=".5"/>`; }),
	Psychic: (r, c) => many(5, (i) => `<circle cx="${W / 2}" cy="${H / 2}" r="${10 + i * 13}" fill="none" stroke="${c[2]}" stroke-width="1.6" opacity="${f1(0.6 - i * 0.09)}"/>`),
	Bug: (r, c) => { let s = ''; for (let y = 0; y < 6; y++) for (let x = 0; x < 9; x++) s += hex(x * 21 + (y % 2) * 10.5 - 4, y * 18 + 2, 10, c[2], 0.22 + r() * 0.2); return s; },
	Rock: (r, c) => many(7, () => { const x = r() * W, y = 44 + r() * 50, s = 9 + r() * 14; return `<path d="M${f1(x - s)} ${f1(y + s * 0.5)} L${f1(x - s * 0.5)} ${f1(y - s * 0.6)} L${f1(x + s * 0.4)} ${f1(y - s * 0.8)} L${f1(x + s)} ${f1(y + s * 0.4)}Z" fill="${r() < 0.5 ? c[1] : c[0]}" stroke="${c[2]}" stroke-width=".7" opacity=".9"/>`; }),
	Ghost: (r, c) => many(6, () => { const x = r() * W, y = 20 + r() * 60, s = 8 + r() * 10; return `<path d="M${f1(x)} ${f1(y)} q${f1(s)} ${f1(-s)} 0 ${f1(-s * 2)} q${f1(-s * 0.8)} ${f1(s)} 0 ${f1(s * 2)}Z" fill="${c[2]}" opacity=".4"/>`; }),
	Dragon: (r, c) => { let s = ''; for (let y = 0; y < 7; y++) for (let x = 0; x < 10; x++) s += `<path d="M${x * 18 + (y % 2) * 9 - 9} ${y * 14} q9 12 18 0" fill="none" stroke="${c[2]}" stroke-width="1.1" opacity=".35"/>`; return s; },
	Dark: (r, c) => `<circle cx="${f1(110 + r() * 20)}" cy="24" r="15" fill="${c[3]}" opacity=".85"/><circle cx="${f1(117 + r() * 20)}" cy="20" r="14" fill="${c[0]}"/>` + many(6, () => { const x = r() * W, y = 40 + r() * 56; return `<path d="M${f1(x)} ${H} L${f1(x + 5)} ${f1(y)} L${f1(x + 11)} ${H}Z" fill="${c[0]}" opacity=".85"/>`; }),
	Steel: (r, c) => many(3, () => gear(r() * W, r() * H, 12 + r() * 14, c[2], 0.35)) + many(5, (i) => `<path d="M${-20 + i * 40} ${H} l40 -${H}" stroke="${c[3]}" stroke-width="5" opacity=".1"/>`),
	Fairy: (r, c) => many(13, () => star(r() * W, r() * H, 2 + r() * 5, c[3], 0.35 + r() * 0.55)),
	Normal: (r, c) => rays(W / 2, H * 0.62, 14, 0, 120, c[2], 0.22),
};
function many(n, fn) { let s = ''; for (let i = 0; i < n; i++) s += fn(i); return s; }
function leaf(x, y, s, rot, fill) { return `<path d="M0 ${f1(-s)} Q${f1(s * 0.8)} 0 0 ${f1(s)} Q${f1(-s * 0.8)} 0 0 ${f1(-s)}Z" transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})" fill="${fill}" opacity=".7"/>`; }
function bolt(x, y, len, r, col, w = 2, op = 1) { let d = `M${f1(x)} ${f1(y)}`; const n = 4; for (let i = 1; i <= n; i++) d += ` L${f1(x + (r() - 0.5) * 22)} ${f1(y + (len * i) / n)}`; return `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="miter" opacity="${op}"/>`; }
function rays(cx, cy, n, r0, r1, col, op) { let s = ''; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, b = a + Math.PI / n / 1.6; s += `<path d="M${f1(cx + Math.cos(a) * r0)} ${f1(cy + Math.sin(a) * r0)} L${f1(cx + Math.cos(a) * r1)} ${f1(cy + Math.sin(a) * r1)} L${f1(cx + Math.cos(b) * r1)} ${f1(cy + Math.sin(b) * r1)}Z" fill="${col}" opacity="${op}"/>`; } return s; }
function hex(x, y, s, col, op) { let d = ''; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * s) + ' ' + f1(y + Math.sin(a) * s); } return `<path d="${d}Z" fill="none" stroke="${col}" stroke-width="1" opacity="${f1(op)}"/>`; }
function gear(x, y, s, col, op) { let d = ''; const n = 10; for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = i % 2 ? s : s * 0.78; d += (i ? 'L' : 'M') + f1(x + Math.cos(a) * rr) + ' ' + f1(y + Math.sin(a) * rr); } return `<path d="${d}Z" fill="none" stroke="${col}" stroke-width="2.2" opacity="${op}"/><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(s * 0.35)}" fill="none" stroke="${col}" stroke-width="2" opacity="${op}"/>`; }
function star(x, y, s, col, op = 1) { return `<path d="M0 ${f1(-s)} Q0 0 ${f1(s)} 0 Q0 0 0 ${f1(s)} Q0 0 ${f1(-s)} 0 Q0 0 0 ${f1(-s)}Z" transform="translate(${f1(x)} ${f1(y)})" fill="${col}" opacity="${f1(op)}"/>`; }

// ---------------------------------------------------------------- the figure: what the move does
const glow = (id) => `filter="url(#${id}g)"`;
const FIG = {
	slash: (r, c, id, n = 1) => many(n, (i) => { const x = 46 + i * 26 + r() * 8, tilt = -24 + r() * 12; return `<g transform="translate(${f1(x)} 48) rotate(${f1(tilt)})" ${glow(id)}><path d="M-6 -40 Q16 0 -6 40 Q4 0 -6 -40Z" fill="${c[3]}"/><path d="M-6 -40 Q10 0 -6 40" fill="none" stroke="${c[2]}" stroke-width="1.5"/></g>`; }),
	impact: (r, c, id) => `<g ${glow(id)}>${rays(80, 48, 12, 9, 34 + r() * 8, c[3], 0.95)}<circle cx="80" cy="48" r="11" fill="${c[3]}"/><circle cx="80" cy="48" r="20" fill="none" stroke="${c[2]}" stroke-width="2.5"/></g>`,
	fist: (r, c, id) => `<g ${glow(id)}>${rays(84, 46, 10, 20, 44, c[2], 0.9)}<g transform="translate(66 30) rotate(-12)"><rect x="0" y="6" width="34" height="26" rx="7" fill="${c[3]}"/>${many(4, (i) => `<rect x="${1 + i * 8.4}" y="0" width="7.4" height="14" rx="3.5" fill="${c[3]}" stroke="${c[0]}" stroke-width=".8"/>`)}<rect x="-6" y="14" width="12" height="13" rx="5" fill="${c[3]}" stroke="${c[0]}" stroke-width=".8"/></g></g>`,
	fangs: (r, c, id) => `<g ${glow(id)}><path d="M34 12 Q80 34 126 12 L118 22 L108 46 L98 26 L88 50 L80 28 L72 50 L62 26 L52 46 L42 22Z" fill="${c[3]}"/><path d="M34 84 Q80 62 126 84 L118 74 L108 52 L98 70 L88 48 L80 68 L72 48 L62 70 L52 52 L42 74Z" fill="${c[3]}"/></g>`,
	beam: (r, c, id) => `<g ${glow(id)}><path d="M-4 ${f1(86 + r() * 6)} L170 ${f1(2 + r() * 10)} L170 ${f1(34 + r() * 8)} L-4 96Z" fill="${c[2]}" opacity=".85"/><path d="M-4 92 L170 ${f1(12 + r() * 8)} L170 ${f1(24 + r() * 6)} L-4 96Z" fill="${c[3]}"/>${many(5, () => star(20 + r() * 130, 10 + r() * 76, 2 + r() * 3, c[3]))}</g>`,
	orb: (r, c, id) => `<g ${glow(id)}><circle cx="80" cy="48" r="22" fill="${c[2]}"/><circle cx="80" cy="48" r="14" fill="${c[3]}"/>${many(3, (i) => `<ellipse cx="80" cy="48" rx="${30 + i * 7}" ry="${9 + i * 3}" transform="rotate(${f1(r() * 180)} 80 48)" fill="none" stroke="${c[3]}" stroke-width="1.4" opacity=".75"/>`)}</g>`,
	bullet: (r, c, id) => `<g ${glow(id)}>${many(5, (i) => `<path d="M${20 + i * 4} ${f1(34 + i * 6)} h${50 + r() * 20}" stroke="${c[3]}" stroke-width="${f1(1 + r() * 2)}" stroke-linecap="round" opacity=".7"/>`)}<circle cx="106" cy="46" r="17" fill="${c[2]}"/><circle cx="111" cy="41" r="8" fill="${c[3]}"/></g>`,
	sound: (r, c, id) => `<g ${glow(id)} fill="none" stroke-linecap="round">${many(5, (i) => `<path d="M${40 + i * 18} ${28 - i * 5} Q${58 + i * 20} 48 ${40 + i * 18} ${68 + i * 5}" stroke="${c[3]}" stroke-width="${f1(4.2 - i * 0.6)}" opacity="${f1(1 - i * 0.13)}"/>`)}</g><circle cx="30" cy="48" r="7" fill="${c[3]}"/>`,
	wind: (r, c, id) => `<g ${glow(id)} fill="none" stroke="${c[3]}" stroke-linecap="round">${many(4, (i) => { const y = 22 + i * 17; return `<path d="M${f1(10 + r() * 16)} ${y} h${f1(70 + r() * 30)} q16 0 16 -9 t-12 -7" stroke-width="${f1(2.4 + r() * 2)}"/>`; })}</g>`,
	wave: (r, c, id) => `<g ${glow(id)} fill="none" stroke-linecap="round">${many(3, (i) => `<path d="M${6 + i * 6} ${78 - i * 16} Q80 ${f1(6 - i * 10 + r() * 6)} ${154 - i * 6} ${78 - i * 16}" stroke="${i ? c[2] : c[3]}" stroke-width="${6 - i * 1.5}"/>`)}</g>`,
	cross: (r, c, id) => `<g ${glow(id)}><path d="M40 12 L120 84 M120 12 L40 84" stroke="${c[3]}" stroke-width="12" stroke-linecap="round"/><path d="M40 12 L120 84 M120 12 L40 84" stroke="${c[1]}" stroke-width="4" stroke-linecap="round"/></g>`,
	shield: (r, c, id) => `<g ${glow(id)}><path d="M80 10 L114 22 V50 Q114 76 80 88 Q46 76 46 50 V22Z" fill="${c[2]}" stroke="${c[3]}" stroke-width="3.5"/><path d="M80 20 L104 29 V50 Q104 69 80 78Z" fill="${c[3]}" opacity=".55"/></g>`,
	heal: (r, c, id) => `<g ${glow(id)}><path d="M70 22 h20 v16 h16 v20 h-16 v16 h-20 v-16 h-16 v-20 h16Z" fill="${c[3]}" stroke="${c[2]}" stroke-width="2"/>${many(7, () => star(24 + r() * 112, 10 + r() * 76, 2.5 + r() * 3.5, c[3], 0.9))}</g>`,
	up: (r, c, id) => `<g ${glow(id)} fill="none" stroke="${c[3]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${many(3, (i) => `<path d="M52 ${78 - i * 22} L80 ${54 - i * 22} L108 ${78 - i * 22}" opacity="${f1(0.55 + i * 0.22)}"/>`)}</g>`,
	down: (r, c, id) => `<g ${glow(id)} fill="none" stroke="${c[3]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">${many(3, (i) => `<path d="M52 ${18 + i * 22} L80 ${42 + i * 22} L108 ${18 + i * 22}" opacity="${f1(1 - i * 0.22)}"/>`)}</g>`,
	spiral: (r, c, id) => { let d = 'M80 48'; for (let t = 0; t < 26; t++) { const a = t * 0.55, rr = 2 + t * 1.5; d += ` L${f1(80 + Math.cos(a) * rr)} ${f1(48 + Math.sin(a) * rr * 0.9)}`; } return `<path d="${d}" fill="none" stroke="${c[3]}" stroke-width="4.5" stroke-linecap="round" ${glow(id)}/>`; },
	sun: (r, c, id) => `<g ${glow(id)}>${rays(80, 46, 14, 24, 42, c[3], 0.95)}<circle cx="80" cy="46" r="19" fill="${c[3]}"/></g>`,
	rain: (r, c, id) => `<g ${glow(id)}><path d="M44 44 q-14 0 -12 -14 q2 -12 16 -10 q6 -14 24 -10 q14 -8 24 6 q20 0 18 16 q-2 12 -14 12Z" fill="${c[3]}"/>${many(9, () => { const x = 44 + r() * 72, y = 52 + r() * 24; return `<path d="M${f1(x)} ${f1(y)} l-5 13" stroke="${c[2]}" stroke-width="2.6" stroke-linecap="round"/>`; })}</g>`,
	snow: (r, c, id) => `<g ${glow(id)} stroke="${c[3]}" stroke-width="3.4" stroke-linecap="round">${many(3, (i) => `<path d="M80 14 V82" transform="rotate(${i * 60} 80 48)"/><path d="M72 22 L80 30 L88 22 M72 74 L80 66 L88 74" fill="none" transform="rotate(${i * 60} 80 48)"/>`)}</g>`,
	sand: (r, c, id) => `<g ${glow(id)}>${many(5, (i) => `<path d="M${f1(-10 + r() * 20)} ${24 + i * 13} q40 ${f1(-12 + r() * 6)} 80 0 t90 0" fill="none" stroke="${c[3]}" stroke-width="${f1(2 + r() * 3)}" stroke-linecap="round" opacity=".85"/>`)}${many(16, () => `<circle cx="${f1(r() * W)}" cy="${f1(r() * H)}" r="${f1(0.8 + r() * 1.6)}" fill="${c[3]}"/>`)}</g>`,
	spikes: (r, c, id) => `<g ${glow(id)}>${many(6, (i) => { const x = 18 + i * 24, h = 26 + r() * 26; return `<path d="M${x - 9} 90 L${f1(x + (r() - 0.5) * 6)} ${f1(90 - h)} L${x + 9} 90Z" fill="${c[3]}" stroke="${c[1]}" stroke-width="1.4"/>`; })}</g>`,
	cards: (r, c, id) => `<g ${glow(id)}>${many(3, (i) => `<rect x="-13" y="-19" width="26" height="38" rx="4" transform="translate(${62 + i * 18} 50) rotate(${-18 + i * 18})" fill="${c[3]}" stroke="${c[1]}" stroke-width="2"/>`)}</g>`,
	aura: (r, c, id) => `<g ${glow(id)}>${many(3, (i) => `<ellipse cx="80" cy="${66 - i * 14}" rx="${40 - i * 9}" ry="${11 - i * 2}" fill="none" stroke="${c[3]}" stroke-width="3" opacity="${f1(0.6 + i * 0.18)}"/>`)}${star(80, 26, 12, c[3])}</g>`,
	// --- a type's own figure
	flame: (r, c, id) => `<g ${glow(id)}><path d="M80 8 Q104 34 100 56 Q98 82 80 86 Q62 82 60 56 Q58 40 70 28 Q70 42 78 44 Q72 26 80 8Z" fill="${c[2]}"/><path d="M80 34 Q92 50 90 64 Q88 78 80 80 Q72 78 70 64 Q70 54 76 48 Q76 56 80 56 Q78 44 80 34Z" fill="${c[3]}"/>${many(6, () => `<circle cx="${f1(40 + r() * 80)}" cy="${f1(8 + r() * 40)}" r="${f1(1 + r() * 2)}" fill="${c[3]}"/>`)}</g>`,
	bolt: (r, c, id) => `<g ${glow(id)}><path d="M92 4 L58 50 H78 L64 92 L106 40 H84Z" fill="${c[3]}" stroke="${c[2]}" stroke-width="2" stroke-linejoin="round"/>${bolt(30 + r() * 10, 10, 60, r, c[3], 1.6, 0.8)}${bolt(124 + r() * 10, 16, 60, r, c[3], 1.6, 0.8)}</g>`,
	drop: (r, c, id) => `<g ${glow(id)}><path d="M80 8 Q108 48 104 62 Q100 86 80 86 Q60 86 56 62 Q52 48 80 8Z" fill="${c[2]}"/><path d="M70 56 Q66 72 80 78" fill="none" stroke="${c[3]}" stroke-width="4" stroke-linecap="round"/>${many(5, () => { const x = 20 + r() * 120, y = 14 + r() * 66; return `<path d="M${f1(x)} ${f1(y - 5)} q5 7 0 10 q-5 -3 0 -10Z" fill="${c[3]}"/>`; })}</g>`,
	shard: (r, c, id) => `<g ${glow(id)}>${many(5, (i) => { const x = 34 + i * 23, hh = 30 + r() * 40, w = 7 + r() * 5; return `<path d="M${x} ${f1(88 - hh)} L${f1(x + w)} ${f1(88 - hh * 0.3)} L${x} 90 L${f1(x - w)} ${f1(88 - hh * 0.3)}Z" fill="${i % 2 ? c[3] : c[2]}" stroke="${c[3]}" stroke-width="1"/>`; })}</g>`,
	leafstorm: (r, c, id) => `<g ${glow(id)}>${many(9, () => leaf(20 + r() * 120, 12 + r() * 72, 9 + r() * 8, r() * 360, c[3]).replace('opacity=".7"', 'opacity=".95"'))}<path d="M10 80 Q80 20 150 16" fill="none" stroke="${c[3]}" stroke-width="2.5" stroke-linecap="round" opacity=".7"/></g>`,
	boulder: (r, c, id) => `<g ${glow(id)}>${many(3, (i) => { const x = 46 + i * 34 + r() * 8, y = 30 + r() * 30, sz = 15 + r() * 9; return `<path d="M${f1(x - sz)} ${f1(y + sz * 0.4)} L${f1(x - sz * 0.6)} ${f1(y - sz * 0.7)} L${f1(x + sz * 0.3)} ${f1(y - sz)} L${f1(x + sz)} ${f1(y - sz * 0.1)} L${f1(x + sz * 0.5)} ${f1(y + sz * 0.8)}Z" fill="${c[2]}" stroke="${c[3]}" stroke-width="2"/><path d="M${f1(x - sz * 0.4)} ${f1(y - sz * 0.2)} l${f1(sz * 0.6)} ${f1(sz * 0.3)}" stroke="${c[0]}" stroke-width="1.5"/>`; })}</g>`,
	eye: (r, c, id) => `<g ${glow(id)}><path d="M26 48 Q80 4 134 48 Q80 92 26 48Z" fill="${c[3]}"/><circle cx="80" cy="48" r="18" fill="${c[1]}"/><circle cx="80" cy="48" r="8" fill="${c[0]}"/><circle cx="74" cy="42" r="4" fill="${c[3]}"/></g>`,
	wisp: (r, c, id) => `<g ${glow(id)}>${many(3, (i) => { const x = 44 + i * 36, y = 52 - (i === 1 ? 12 : 0), sz = i === 1 ? 20 : 13; return `<path d="M${x} ${f1(y - sz * 1.6)} Q${f1(x + sz * 1.3)} ${y} ${x} ${f1(y + sz)} Q${f1(x - sz * 1.3)} ${y} ${f1(x - sz * 0.3)} ${f1(y - sz * 0.6)} Q${x} ${f1(y - sz * 0.2)} ${x} ${f1(y - sz * 1.6)}Z" fill="${c[3]}"/><circle cx="${x}" cy="${f1(y + sz * 0.2)}" r="${f1(sz * 0.32)}" fill="${c[1]}"/>`; })}</g>`,
	starfall: (r, c, id) => `<g ${glow(id)}>${star(80, 46, 26, c[3])}${many(8, () => star(16 + r() * 128, 8 + r() * 80, 3 + r() * 6, c[3], 0.9))}</g>`,
	sting: (r, c, id) => `<g ${glow(id)}>${many(3, (i) => `<path d="M${18 + i * 10} ${78 - i * 22} L${118 + i * 10} ${34 - i * 10} l-14 -2 l4 14Z" fill="${c[3]}" stroke="${c[2]}" stroke-width="1"/>`)}</g>`,
	streak: (r, c, id) => `<g ${glow(id)}>${many(6, (i) => `<path d="M${f1(4 + r() * 20)} ${f1(60 + i * 5 + r() * 6)} L${f1(96 + r() * 10)} ${f1(30 + i * 3)}" stroke="${i % 2 ? c[2] : c[3]}" stroke-width="${f1(1.5 + r() * 3)}" stroke-linecap="round" opacity=".85"/>`)}<circle cx="112" cy="34" r="16" fill="${c[3]}"/><circle cx="112" cy="34" r="24" fill="none" stroke="${c[2]}" stroke-width="3"/></g>`,
	burst: (r, c, id) => `<g ${glow(id)}>${rays(80, 48, 18, 14, 50, c[2], 0.9)}${rays(80, 48, 9, 6, 34, c[3], 1)}<circle cx="80" cy="48" r="12" fill="${c[3]}"/></g>`,
	skull: (r, c, id) => `<g ${glow(id)}><path d="M80 14 Q112 14 112 44 Q112 58 102 64 V76 H58 V64 Q48 58 48 44 Q48 14 80 14Z" fill="${c[3]}"/><circle cx="68" cy="44" r="8" fill="${c[0]}"/><circle cx="92" cy="44" r="8" fill="${c[0]}"/><path d="M80 52 l-5 9 h10Z" fill="${c[0]}"/><path d="M68 66 v10 M80 66 v10 M92 66 v10" stroke="${c[0]}" stroke-width="2.5"/></g>`,
};

/** A type's own figure (a third of its plain attacks wear it). */
const TYPE_FIG = { Fire: 'flame', Electric: 'bolt', Water: 'drop', Ice: 'shard', Grass: 'leafstorm', Rock: 'boulder', Ground: 'boulder', Psychic: 'eye', Ghost: 'wisp', Fairy: 'starfall', Bug: 'sting', Poison: 'sting', Dragon: 'slash', Dark: 'slash', Flying: 'wind', Steel: 'burst', Fighting: 'fist', Normal: 'streak' };
/** Which figure a card gets (from what it does, never from its name). */
export function figureOf(card) {
	const fx = card.fx || [], tags = card.tags || [], has = (op) => fx.some((f) => f.op === op);
	// (polish 2, stage 8: THE SECOND SET'S OWN IDEAS have figures of their own. By rule, from what the card does, so that a new card
	//  needs no list: a doll, a mark that closes like an eye, a blade with a shine, a wisp, two hands, a coin, a chain, a card fading.)
	{
		const does = JSON.stringify([fx, card.triggers || []]);   // (what it does when played, and what it does from then on)
		if (card.doll || /"op":"doll/.test(does) || /"cond":"nextDoll"/.test(does)) return 'doll';
		if (/"op":"hex/.test(does) || /"cond":"(hex|haunted|omen)"/.test(does)) return 'hexeye';
		if (/"op":"(temper|temperPerHit|dmgBonus|fetchBlade)"/.test(does)) return 'blade';
		if (card.kind === 'attack' && /"id":"tr-shade\+?"/.test(does)) return 'wisp';   // (an attack that leaves a Shade: a wisp flies. A card that is not an attack keeps the figure of what else it does.)
		if (card.kind !== 'attack' && (card.target === 'ally' || /"to":"(ally|team)"/.test(does) || /"op":"(teamEnergy|drawNextTeam|blockShare|mimic)"/.test(does))) return 'hands';
		if (/"op":"(rewardMoney|money)"/.test(does)) return 'coin';   // (not "bank": that is energy kept for the next turn)
		if (card.kind !== 'attack' && card.retain) return 'chain';
		if (card.kind !== 'attack' && card.ethereal) return 'fade';
	}
	if (card.kind === 'power') return 'aura';
	if (card.kind === 'attack') {
		if (tags.includes('ohko') || tags.includes('selfKO')) return 'skull';
		if (tags.includes('punch')) return 'fist';
		if (tags.includes('bite')) return 'fangs';
		if (tags.includes('slicing')) return 'slash';
		if (tags.includes('sound')) return 'sound';
		if (tags.includes('wind')) return 'wind';
		if (tags.includes('pulse')) return 'orb';
		if (tags.includes('bullet')) return 'bullet';
		if (card.target === 'allEnemies') return 'wave';
		if ((fx.find((f) => f.op === 'dmg') || {}).hits > 1) return 'slash';
		// the rest: a third wear their type's own figure, a third their category's, a third its other one
		let h = 0; for (const ch of card.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
		const special = card.cat === 'Special', pick = h % 3;
		if (pick === 0 && TYPE_FIG[card.type]) return TYPE_FIG[card.type];
		if (pick === 1) return special ? 'beam' : 'impact';
		return special ? (h % 2 ? 'orb' : 'burst') : (h % 2 ? 'streak' : 'slash');
	}
	const w = fx.find((f) => f.op === 'weather');
	if (w) return { sun: 'sun', rain: 'rain', snow: 'snow', hail: 'snow', sand: 'sand' }[w.w] || 'sun';
	if (has('hazard')) return 'spikes';
	if (has('block') || has('screen') || fx.some((f) => f.op === 'gain' && ['buffer', 'endure', 'substitute', 'safeguard', 'mist', 'wideguard', 'quickguard'].includes(f.cond))) return 'shield';
	if (has('heal') || has('cure') || tags.includes('heal')) return 'heal';
	if (has('draw') || has('drawNext') || has('playCard') || has('copyCard')) return 'cards';
	if (fx.some((f) => f.op === 'gain' && (f.to || 'self') === 'self')) return 'up';
	if (fx.some((f) => f.op === 'apply' && ['weak', 'vulnerable', 'frail'].includes(f.cond))) return 'down';
	if (has('apply')) return 'spiral';
	if (has('terrain') || has('field')) return 'aura';
	return 'spiral';
}

/** The vector drawing under the pixel one has no figure for the newer ideas: each wears the nearest older one there. */
const SVG_AS = { doll: 'aura', hexeye: 'eye', blade: 'slash', hands: 'up', coin: 'burst', chain: 'shield', fade: 'spiral' };
let uid = 0;
/** The card's picture: an <svg> string (160 x 96, scaled by its frame). */
export function artSVG(card) {
	const c = TYPE_ART[card.type] || TYPE_ART.Normal, r = rng(card.id), id = 'pa' + (uid++).toString(36);
	const fig = figureOf(card), hits = (card.fx || []).find((f) => f.op === 'dmg');
	const sx = f1(20 + r() * 120), sy = f1(10 + r() * 30);
	return `<svg class="ps-art" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true">`
		+ `<defs><radialGradient id="${id}s" cx="${(sx / W).toFixed(3)}" cy="${(sy / H).toFixed(3)}" r="1.1"><stop offset="0" stop-color="${c[2]}"/><stop offset=".45" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[0]}"/></radialGradient>`
		+ `<radialGradient id="${id}v" cx=".5" cy=".5" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>`
		+ `<filter id="${id}g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`
		+ `<rect width="${W}" height="${H}" fill="url(#${id}s)"/>`
		+ `<g class="ps-art-motif">${(MOTIF[card.type] || MOTIF.Normal)(r, c)}</g>`
		+ `<g class="ps-art-fig">${(FIG[fig] || FIG[SVG_AS[fig]] || FIG.spiral)(r, c, id, fig === 'slash' ? Math.min(3, (hits && hits.hits) || (r() < 0.4 ? 2 : 1)) : 1)}</g>`
		+ `<g class="ps-art-dust">${many(6, () => star(r() * W, r() * H, 1 + r() * 2.2, c[3], 0.5 + r() * 0.4))}</g>`
		+ `<rect width="${W}" height="${H}" fill="url(#${id}v)"/></svg>`;
}

// ---------------------------------------------------------------- painted art (replaces the drawing)
let PAINTED = {};
/** Read pokespire/art/index.json once (the page calls it at boot; with no file, every card keeps its drawing). */
export async function loadPainted(base = '/pokespire/art/') {
	try { const res = await fetch(base + 'index.json'); if (!res.ok) return 0; const j = await res.json(); PAINTED = {}; for (const [id, file] of Object.entries((j && j.cards) || {})) if (/^[a-z0-9_-]+\.(webp|jpg|jpeg|png)$/i.test(String(file))) PAINTED[id] = base + file; } catch (e) { PAINTED = {}; }
	return Object.keys(PAINTED).length;
}
export const paintedSrc = (id) => PAINTED[id] || null;
/** The art for a card's frame: its painted image when there is one, else its drawing. */
// (G2: over the drawing, an empty canvas that the page paints the card's PIXEL picture on (cardpix.js, cardpaint.js): it
//  shows once painted, so the drawing is what a card shows until then and wherever a canvas cannot paint. 80 x 48: PIX_W x PIX_H.)
export const pixCanvas = (card) => `<canvas class="ps-pix" width="80" height="48" data-pix="${escH(card.id)}" aria-hidden="true"></canvas>`;
export const artHTML = (card) => (paintedSrc(card.id) ? `<img class="ps-art ps-art-painted" src="${paintedSrc(card.id)}" alt="" loading="lazy">` : artSVG(card) + pixCanvas(card));

// ---------------------------------------------------------------- the whole card (its frame, pokespire/css/card.css)
const escH = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const KIND = { attack: ['⚔', 'Attack'], skill: ['✦', 'Skill'], power: ['❖', 'Power'], curse: ['☠', 'Curse'], status: ['✖', 'Status'] };   // (S4: curses and status cards)
/** A card that costs 3 is foil (it shimmers all the time); every card catches the light when it is pointed at. */
export const isFoil = (card) => card.cost >= 3;
/**
 * A card's FRAME, 1 to 3 (G2, part 2): how grand its frame is drawn. It follows what the card costs to play, as the
 * foil always has: 3 for a foil card (3 energy or more), 2 for one of 2, else 1. A look only: nothing in a fight or a
 * reward reads it.
 */
export const tierOf = (card) => (isFoil(card) ? 3 : card.cost === 2 ? 2 : 1);
/**
 * A card as HTML: the frame in its type's colours, the energy gem, the name, the picture, the kind's ribbon, the type
 * and category, the words. opt: { cost (what it costs now), foot (a line under the words, HTML), cls }.
 */
/** A card's words; on an upgraded card (S3) the words the upgrade changed are marked, to be shown green. */
export function textHTML(card) {
	const t = String(card.text || ''), m = card.up && card.mark ? String(card.mark) : '', at = m && Number.isInteger(card.markAt) ? card.markAt : -1;
	return at >= 0 && t.slice(at, at + m.length) === m ? '<span>' + escH(t.slice(0, at)) + '<b class="pc-up">' + escH(m) + '</b>' + escH(t.slice(at + m.length)) + '</span>' : escH(t);   // (one span: the text box lays its children out side by side)
}
/** How much a card has to say, 0 to 2: its words are set smaller, so the longest still fit their box (a second row of labels takes room too). */
export const wordyOf = (card) => { const n = String(card.text || '').length + (card.cat && card.cat !== 'Status' && card.target === 'allEnemies' ? 30 : 0); return n >= 135 ? 2 : n >= 95 ? 1 : 0; };
export function cardHTML(card, opt = {}) {
	const c = TYPE_ART[card.type] || TYPE_ART.Normal, [ico, kind] = KIND[card.kind] || KIND.skill;
	const cost = opt.cost != null ? opt.cost : card.cost;
	const changed = card.cost !== 'X' && opt.cost !== 'X' && opt.cost != null && card.cost != null && opt.cost !== card.cost ? (opt.cost < card.cost ? ' cheaper' : ' dearer') : '';   // (S4: an X card's cost is all the energy there is, neither cheaper nor dearer)
	return `<div class="pc-card k-${escH(card.kind)}${isFoil(card) ? ' foil' : ''}${card.exhaust ? ' exhausts' : ''}${card.up ? ' up' : ''}${card.unplayable ? ' unplayable' : ''}${card.ethereal ? ' ethereal' : ''} tr-${tierOf(card)}${opt.cls ? ' ' + opt.cls : ''}" data-card="${escH(card.id)}" style="--t0:${c[0]};--t1:${c[1]};--t2:${c[2]};--t3:${c[3]}">`
		+ `<div class="pc-inner"><div class="pc-head"><span class="pc-cost${changed}">${cost == null ? '' : escH(cost)}</span><span class="pc-name">${escH(card.name)}</span></div>`
		+ `<div class="pc-art">${artHTML(card)}<span class="pc-kind"><i>${ico}</i>${kind}</span></div>`
		+ `<div class="pc-line"><span class="pc-type">${escH(card.trainer ? 'Trainer' : card.type || 'Normal')}</span>${card.cat && card.cat !== 'Status' ? `<span class="pc-cat">${escH(card.cat)}</span>` : ''}${card.target === 'allEnemies' ? '<span class="pc-cat">All foes</span>' : ''}${card.exhaust ? '<span class="pc-cat">Exhaust</span>' : ''}</div>`
		+ `<div class="pc-text${['', ' wordy', ' wordier'][wordyOf(card)]}">${textHTML(card)}</div>${opt.foot ? `<div class="pc-foot">${opt.foot}</div>` : ''}</div><div class="pc-sheen"></div></div>`;
}
