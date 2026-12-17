// pokespire/js/figures.js — G4, part 2: EVERY MOVE'S FIGURE, DRAWN (Plans/POKESPIRE_GRAPHICS_PLAN.md; owner,
// 2026-12-14: "Continue building the rest of G4"). The 34 figures a move can wear (movefx.js MOTION) were vector
// shapes moved by CSS. Here each is drawn in the arena's own pixels, on the effect layer (particles.js):
//   - a SHOT's head flies from its user to its target, trailing bits of its type, and a FALL's drops from above;
//   - everything else is a MARK played on the spot: a slash, fangs that close, a ring, a shield, rising plus signs...
//   - the moves most Pokemon learn early have a SIGNATURE: the same figure played their own way (three slashes for
//     Fury Swipes, a boulder that drops for Rock Throw, bits flying back to the user for Absorb).
// Pure: planOf is data, and the draw functions only paint what they are handed. No DOM, nothing of a fight.

/** How many ticks a head is in the air (30 ticks a second). */
export const TRAVEL_TICKS = Object.freeze({ shot: 6, fall: 5 });
/** How long each mark is shown, in ticks. */
export const MARK_LIFE = Object.freeze({ fist: 8, fangs: 10, slash: 9, impact: 8, burst: 10, skull: 14, eye: 12, wave: 12, shield: 14, heal: 16, up: 14, aura: 14, cards: 12, down: 14, spiral: 14, spikes: 12, sun: 14, rain: 14, snow: 14, sand: 14,
	doll: 14, hexeye: 14, blade: 12, hands: 14, coin: 12, chain: 14, fade: 14 });   // (polish 2, stage 8: the second set's own ideas)
/** The figures that fly (their mark is a head). */
export const HEADS = Object.freeze(['beam', 'orb', 'bullet', 'flame', 'drop', 'shard', 'sting', 'wisp', 'streak', 'wind', 'sound', 'leafstorm', 'bolt', 'boulder', 'starfall']);

// A signature changes how a move's figure is played. Any of: mark / head (another figure), travel ('shot' | 'fall' |
// 'none'), ticks, n (how many, one after another), big (its size, 1 = usual), ring (rings that open where it lands),
// rain (bits that fall on the target), pillar (bits that rise from under it), back (bits fly back to the user),
// trail (how thick the trail is, 1 = usual).
export const SIGNATURES = Object.freeze({
	tackle: { ring: 1 }, pound: { mark: 'fist', travel: 'none' }, scratch: { mark: 'slash', travel: 'none', n: 3 }, slash: { n: 2, big: 1.3 }, furyswipes: { n: 3 }, furyattack: { n: 3 }, furycutter: { n: 2 },
	quickattack: { n: 3, ticks: 4 }, headbutt: { mark: 'impact', travel: 'none', big: 1.4, ring: 1 }, takedown: { mark: 'impact', travel: 'none', big: 1.5, ring: 1 }, stomp: { head: 'boulder', travel: 'fall' }, rage: { big: 1.3 }, flail: { n: 2 }, wrap: { mark: 'spiral' },
	bite: { big: 1.3 }, crunch: { big: 1.5, ring: 1 }, pursuit: { n: 2 }, feintattack: { mark: 'slash' }, bugbite: { mark: 'fangs' },
	watergun: { ticks: 7, trail: 2 }, bubble: { ring: 3 }, bubblebeam: { trail: 2, ring: 1 }, waterpulse: { ring: 2 }, aquajet: { head: 'drop', travel: 'shot', ticks: 4 },
	ember: { head: 'flame', trail: 2 }, dragonbreath: { trail: 2, big: 1.2 }, dragonrage: { pillar: 10 },
	absorb: { back: 8 }, megadrain: { back: 12, ring: 1 }, razorleaf: { n: 3 }, magicalleaf: { head: 'leafstorm' },
	thundershock: { n: 2 }, spark: { head: 'bolt', travel: 'fall' },
	confusion: { ring: 2 }, psybeam: { ring: 2 }, astonish: { ring: 1 }, nightshade: { pillar: 10 },
	peck: { ticks: 4 }, gust: { n: 2 }, wingattack: { n: 2 }, icywind: { rain: 8 }, powdersnow: { rain: 10 },
	ancientpower: { rain: 6 }, mudslap: { rain: 6 }, rollout: { head: 'boulder', travel: 'shot' }, rockthrow: { head: 'boulder', travel: 'fall' },
	metalclaw: { mark: 'slash', travel: 'none', n: 3 }, poisonsting: { head: 'sting', travel: 'shot' },
});

/**
 * How a move's figure is played. fig: its figure; motion: how that figure moves (movefx.js MOTION); id: the card's id
 * (for its signature). -> { fig, travel: 'shot' | 'fall' | null, ticks, mark, head, life, n, big, ring, rain, pillar,
 * back, trail, sig }: one of mark / head is set.
 */
export function planOf(fig, motion, id) {
	const S = (id != null && Object.prototype.hasOwnProperty.call(SIGNATURES, id) && SIGNATURES[id]) || null;
	let travel = motion === 'shot' || motion === 'fall' ? motion : null;
	let shape = fig;
	if (S) {
		if (S.mark) { shape = S.mark; if (!S.travel) travel = null; }
		if (S.head) shape = S.head;
		if (S.travel) travel = S.travel === 'none' ? null : S.travel;
	}
	// (a figure that cannot fly is a mark; one that cannot be a mark flies as a shot)
	if (travel && !HEADS.includes(shape)) shape = motion === 'fall' ? 'boulder' : 'orb';
	if (!travel && !MARK_LIFE[shape]) shape = 'impact';
	const n = Math.max(1, Math.min(4, (S && S.n) || 1));
	return {
		fig, travel, ticks: travel ? Math.max(3, Math.min(10, (S && S.ticks) || TRAVEL_TICKS[travel])) : 0,
		mark: travel ? null : shape, head: travel ? shape : null, life: travel ? 0 : MARK_LIFE[shape],
		n, big: Math.max(0.8, Math.min(2, (S && S.big) || 1)), ring: Math.max(0, Math.min(3, (S && S.ring) || 0)), rain: Math.max(0, Math.min(14, (S && S.rain) || 0)),
		pillar: Math.max(0, Math.min(14, (S && S.pillar) || 0)), back: Math.max(0, Math.min(14, (S && S.back) || 0)), trail: Math.max(1, Math.min(3, (S && S.trail) || 1)), sig: !!S,
	};
}
/** How long after a move is used its hit lands: the head's flight (and the wait for the ones before it). */
export const landsAfter = (plan) => (plan.travel ? plan.ticks : 0);

// ---------------------------------------------------------------- painting (g: a 2d canvas context, in its own pixels)
const R = Math.round;
const dot = (g, x, y, s = 1) => g.fillRect(R(x), R(y), s, s);
function line(g, x0, y0, x1, y1, s = 1) {
	x0 = R(x0); y0 = R(y0); x1 = R(x1); y1 = R(y1);
	const dx = Math.abs(x1 - x0), dy = Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
	let e = dx - dy, guard = 0;
	while (guard++ < 2000) { g.fillRect(x0, y0, s, s); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 > -dy) { e -= dy; x0 += sx; } if (e2 < dx) { e += dx; y0 += sy; } }
}
function ring(g, cx, cy, rx, ry = rx, dash = false) {
	const n = Math.max(8, R((rx + ry) * 3.2));
	for (let i = 0; i < n; i++) { if (dash && (i >> 1) % 2) continue; const a = (i / n) * 6.2832; dot(g, cx + Math.cos(a) * rx, cy + Math.sin(a) * ry); }
}
function disc(g, cx, cy, r) { r = Math.max(0, R(r)); for (let y = -r; y <= r; y++) { const w = R(Math.sqrt(r * r - y * y)); g.fillRect(R(cx) - w, R(cy) + y, w * 2 + 1, 1); } }

/**
 * A flying head at (x, y). h: { kind, x0, y0 (where it set out), dir (1 flying right, -1 left), age, big }; cols: the
 * type's three colours, dark to light.
 */
export function drawHead(g, h, x, y, cols) {
	const [c0, c1, c2] = cols, W = '#ffffff', b = h.big || 1, d = h.dir < 0 ? -1 : 1, a = h.age;
	g.globalAlpha = 1;
	switch (h.kind) {
		case 'beam': g.fillStyle = c1; line(g, h.x0, h.y0 - 1, x, y - 1); line(g, h.x0, h.y0 + 1, x, y + 1); g.fillStyle = W; line(g, h.x0, h.y0, x, y); g.fillStyle = c2; disc(g, x, y, 2 * b); break;
		case 'orb': g.fillStyle = c1; disc(g, x, y, 3 * b); g.fillStyle = W; disc(g, x, y, 1 * b); g.fillStyle = c0; dot(g, x - d * 5, y); break;
		case 'bullet': g.fillStyle = c1; g.fillRect(R(x - d * 5), R(y - 1), 4, 2); g.fillStyle = W; g.fillRect(R(x - (d > 0 ? 1 : 2)), R(y - 1), 3, 2); break;
		case 'flame': g.fillStyle = c0; disc(g, x - d * 2, y, 3 * b); g.fillStyle = c1; disc(g, x, y, 3 * b); g.fillStyle = c2; disc(g, x + d, y, 1.6 * b); g.fillStyle = W; dot(g, x + d, y); break;
		case 'drop': g.fillStyle = c1; disc(g, x, y, 3 * b); g.fillStyle = c0; dot(g, x - d * 4, y); dot(g, x - d * 6, y + 1); g.fillStyle = W; dot(g, x - 1, y - 1); break;
		case 'shard': g.fillStyle = c1; line(g, x - d * 6, y, x + d * 2, y); line(g, x - d * 2, y - 2, x - d * 2, y + 2); g.fillStyle = W; line(g, x - d * 2, y, x + d * 3, y); break;
		case 'sting': g.fillStyle = c1; line(g, x - d * 7, y, x - d * 2, y); g.fillStyle = W; line(g, x - d * 2, y, x + d * 3, y); dot(g, x - d * 2, y - 1); dot(g, x - d * 2, y + 1); break;
		case 'wisp': g.fillStyle = c0; disc(g, x, y, 3 * b); g.fillStyle = c1; disc(g, x - d * 3, y + (a % 2), 2); g.fillStyle = c2; dot(g, x + d, y - 1); dot(g, x + d, y + 1); break;
		case 'streak': g.fillStyle = c1; line(g, x - d * 9, y - 3, x - d * 2, y - 3); line(g, x - d * 9, y + 3, x - d * 2, y + 3); g.fillStyle = W; line(g, x - d * 8, y, x + d * 2, y); break;
		case 'wind': g.fillStyle = c2; for (let i = 0; i < 3; i++) { const yy = y - 4 + i * 4, w = Math.sin(a * 0.9 + i) * 2; line(g, x - d * 10, yy + w, x - d * 4, yy - w); line(g, x - d * 4, yy - w, x + d * 1, yy); } break;
		case 'sound': g.fillStyle = c1; for (let i = 0; i < 3; i++) { const hh = 3 + i * 2, xx = x - d * i * 4; line(g, xx, y - hh, xx + d, y - hh + 1); line(g, xx + d, y - hh + 1, xx + d, y + hh - 1); line(g, xx + d, y + hh - 1, xx, y + hh); } break;
		case 'leafstorm': for (let i = 0; i < 5; i++) { const an = a * 0.9 + i * 1.257, lx = x - d * 2 + Math.cos(an) * 5, ly = y + Math.sin(an) * 4; g.fillStyle = i % 2 ? c1 : c2; g.fillRect(R(lx), R(ly), 2, 1); dot(g, lx + 1, ly - 1); } break;
		case 'bolt': { g.fillStyle = a % 2 ? c1 : W; let px = x + 3, py = 0; const segs = 5; for (let i = 1; i <= segs; i++) { const nx = x + (i === segs ? 0 : (i % 2 ? -4 : 4)), ny = (y * i) / segs; line(g, px, py, nx, ny, 1); line(g, px + 1, py, nx + 1, ny, 1); px = nx; py = ny; } break; }
		case 'boulder': { const s = R(6 * b); g.fillStyle = c0; g.fillRect(R(x) - (s >> 1), R(y) - (s >> 1), s, s); g.fillStyle = c1; g.fillRect(R(x) - (s >> 1), R(y) - (s >> 1), s - 2, s - 2); g.fillStyle = c2; dot(g, x - (s >> 1) + 1, y - (s >> 1) + 1); break; }
		case 'starfall': for (let i = 0; i < 4; i++) { const sx = x - 8 + i * 5, sy = y - i * 6; if (sy < -4) continue; g.fillStyle = i % 2 ? c2 : W; g.fillRect(R(sx) - 1, R(sy), 3, 1); g.fillRect(R(sx), R(sy) - 1, 1, 3); } break;
		default: g.fillStyle = c1; disc(g, x, y, 2);
	}
}

/**
 * A mark played on the spot. m: { kind, x, y, age, life, big, dir }; cols: the type's three colours, dark to light.
 * k (its age over its life) runs 0 to 1; a mark is drawn in a few held poses, not smoothly.
 */
export function drawMark(g, m, cols) {
	const [c0, c1, c2] = cols, W = '#ffffff', b = m.big || 1, x = m.x, y = m.y, a = m.age, k = Math.max(0, Math.min(1, a / m.life)), d = m.dir < 0 ? -1 : 1;
	g.globalAlpha = k > 0.8 ? 0.5 : 1;
	switch (m.kind) {
		case 'slash': { const t = Math.min(1, k * 2.6), L = 11 * b, ex = x - d * L + d * 2 * L * t, ey = y - L + 2 * L * t; g.fillStyle = c1; line(g, x - d * L, y - L - 1, ex, ey - 1); line(g, x - d * L, y - L + 1, ex, ey + 1); if (k < 0.65) { g.fillStyle = W; line(g, x - d * L, y - L, ex, ey); } break; }
		case 'fist': { const r = 4 + 10 * k * b; g.fillStyle = c1; for (let i = 0; i < 8; i++) { const an = i * 0.7854; line(g, x + Math.cos(an) * 4, y + Math.sin(an) * 4, x + Math.cos(an) * r, y + Math.sin(an) * r); } if (k < 0.5) { g.fillStyle = W; g.fillRect(R(x) - 2, R(y) - 2, 5, 5); g.fillStyle = c0; dot(g, x - 1, y - 2); dot(g, x + 1, y - 2); } break; }
		case 'fangs': { const t = Math.min(1, k * 2.2), gap = R(10 * b * (1 - t)); for (let i = 0; i < 4; i++) { const tx = x - 8 * b + i * 5 * b; g.fillStyle = W; line(g, tx, y - gap - 6, tx + 2, y - gap - 1); line(g, tx + 4, y - gap - 6, tx + 2, y - gap - 1); line(g, tx, y + gap + 6, tx + 2, y + gap + 1); line(g, tx + 4, y + gap + 6, tx + 2, y + gap + 1); } g.fillStyle = c1; line(g, x - 9 * b, y - gap - 7, x + 10 * b, y - gap - 7); line(g, x - 9 * b, y + gap + 7, x + 10 * b, y + gap + 7); break; }
		case 'impact': { const r = (6 + 8 * k) * b; for (let i = 0; i < 8; i++) { const an = i * 0.7854, rr = i % 2 ? r * 0.6 : r; g.fillStyle = i % 2 ? c2 : W; line(g, x + Math.cos(an) * 2, y + Math.sin(an) * 2, x + Math.cos(an) * rr, y + Math.sin(an) * rr); } if (k < 0.4) { g.fillStyle = W; disc(g, x, y, 2 * b); } break; }
		case 'burst': g.fillStyle = c1; ring(g, x, y, (3 + 13 * k) * b); if (k > 0.2) { g.fillStyle = W; ring(g, x, y, (1 + 9 * k) * b); } break;
		case 'skull': for (let i = 0; i < 3; i++) { const sx = x - 6 + i * 6; g.fillStyle = i === 1 ? c1 : c0; for (let j = 0; j < R(14 * k) + 2; j++) dot(g, sx + Math.sin(j * 0.8 + i) * 1.5, y + 4 - j); } if (k < 0.5) { g.fillStyle = W; dot(g, x - 2, y - 2, 2); dot(g, x + 2, y - 2, 2); } break;
		case 'eye': { const open = Math.sin(Math.min(1, k * 1.3) * 3.1416); g.fillStyle = c1; ring(g, x, y, 10 * b, Math.max(1, 5 * open)); g.fillStyle = c0; disc(g, x, y, Math.max(1, 2 * open)); g.fillStyle = W; dot(g, x - 1, y - 1); break; }
		case 'wave': g.fillStyle = c1; ring(g, x, y + 10, (6 + 14 * k) * b, 2 + 4 * k); g.fillStyle = W; if (k > 0.15) ring(g, x, y + 10, (3 + 10 * k) * b, 1 + 3 * k); break;
		case 'shield': if (k > 0.7 && a % 2) break; g.fillStyle = c1; for (let i = 0; i <= 24; i++) { const an = 3.1416 + (i / 24) * 3.1416; dot(g, x + Math.cos(an) * 13 * b, y + 4 + Math.sin(an) * 13 * b, 2); } g.fillStyle = W; for (let i = 3; i <= 9; i++) { const an = 3.1416 + (i / 24) * 3.1416; dot(g, x + Math.cos(an) * 11 * b, y + 4 + Math.sin(an) * 11 * b); } g.fillStyle = c1; line(g, x - 13 * b, y + 4, x - 13 * b, y + 10); line(g, x + 13 * b, y + 4, x + 13 * b, y + 10); break;
		case 'heal': { const P = [[0, -2], [-8, 4], [8, 2], [-4, -10], [5, -9]]; P.forEach(([ox, oy], i) => { const yy = y + oy - 12 * k, xx = x + ox; g.fillStyle = i % 2 ? '#7dff9a' : W; g.fillRect(R(xx) - 1, R(yy), 3, 1); g.fillRect(R(xx), R(yy) - 1, 1, 3); }); break; }
		case 'up': case 'down': { const s = m.kind === 'up' ? -1 : 1; g.fillStyle = c2; for (let i = 0; i < 3; i++) { const cx = x - 8 + i * 8, cy = y + s * (-8 + 16 * k) + (i === 1 ? -3 * s : 0); line(g, cx - 3, cy, cx, cy + s * 3); line(g, cx + 3, cy, cx, cy + s * 3); line(g, cx, cy + s * 3, cx, cy - s * 5); } break; }
		case 'aura': g.fillStyle = c1; ring(g, x, y, (12 + 2 * Math.sin(a * 0.9)) * b, undefined, true); g.fillStyle = c2; ring(g, x, y, (7 + 2 * Math.cos(a * 0.9)) * b); break;
		case 'cards': for (let i = 0; i < 3; i++) { const cx = x - 8 + i * 8, cy = y - 4 * k - (i === 1 ? 2 : 0); g.fillStyle = W; g.fillRect(R(cx) - 2, R(cy) - 4, 5, 7); g.fillStyle = c1; g.fillRect(R(cx) - 1, R(cy) - 3, 3, 5); g.fillStyle = W; dot(g, cx, cy - 1); } break;
		case 'spiral': for (let i = 0; i < 6; i++) { const an = a * 0.6 + i * 1.047, rr = 14 * b * (1 - k); g.fillStyle = i % 2 ? c1 : W; dot(g, x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.7, 2); } break;
		case 'spikes': { const hgt = R(8 * b * Math.min(1, k * 3)); for (let i = 0; i < 4; i++) { const sx = x - 9 + i * 6; g.fillStyle = c0; line(g, sx - 2, y + 11, sx, y + 11 - hgt); line(g, sx + 2, y + 11, sx, y + 11 - hgt); g.fillStyle = c2; dot(g, sx, y + 11 - hgt); } break; }
		case 'sun': g.fillStyle = '#fff3a6'; disc(g, x, y - 14, 4); g.fillStyle = '#ffd34a'; for (let i = 0; i < 8; i++) { const an = i * 0.7854 + a * 0.2, r0 = 6, r1 = 8 + (a % 2); line(g, x + Math.cos(an) * r0, y - 14 + Math.sin(an) * r0, x + Math.cos(an) * r1, y - 14 + Math.sin(an) * r1); } break;
		case 'rain': g.fillStyle = '#6fb4ff'; for (let i = 0; i < 7; i++) { const rx = x - 12 + i * 4, ry = y - 18 + ((a * 3 + i * 5) % 26); line(g, rx, ry, rx - 1, ry + 3); } break;
		case 'snow': g.fillStyle = '#e8f6ff'; for (let i = 0; i < 7; i++) { const rx = x - 12 + i * 4 + Math.sin(a * 0.5 + i) * 2, ry = y - 18 + ((a + i * 4) % 26); dot(g, rx, ry, i % 2 ? 1 : 2); } break;
		case 'sand': g.fillStyle = '#e2c27a'; for (let i = 0; i < 3; i++) { const yy = y - 8 + i * 6; for (let j = -12; j <= 12; j += 2) dot(g, x + j + ((a * 2) % 4), yy + Math.sin((j + a * 2) * 0.5) * 2); } break;
		// ---- polish 2, stage 8: the figures of the second set's own ideas. Each is drawn on a grid of z pixels (2 on a card's
		//      picture, 1 in a fight), from its middle: P(gx, gy, w, h, colour).
		case 'doll': case 'hexeye': case 'blade': case 'hands': case 'coin': case 'chain': case 'fade': {
			const z = b >= 1.4 ? 2 : 1, P = (gx, gy, w, h, col) => { g.fillStyle = col; g.fillRect(R(x) + gx * z, R(y) + gy * z, w * z, h * z); };
			const SKIN = '#e8d2a8', DARK = '#2a1c18';
			if (m.kind === 'doll') {   // (a stitched doll that hops)
				const hop = -R(2 * Math.sin(Math.min(1, k * 1.4) * 3.1416));
				P(-5, -3 + hop, 2, 3, SKIN); P(3, -3 + hop, 2, 3, SKIN);   // (its arms)
				P(-3, 3 + hop, 2, 3, '#c2a377'); P(1, 3 + hop, 2, 3, '#c2a377');   // (its legs)
				P(-3, -3 + hop, 6, 6, '#c8504a'); P(0, -1 + hop, 2, 2, '#4a78b8'); P(-2, -2 + hop, 1, 1, W);   // (its body, a patch, a button)
				P(-3, -9 + hop, 6, 6, SKIN); P(-2, -10 + hop, 4, 1, SKIN); P(-4, -8 + hop, 1, 4, '#c2a377'); P(3, -8 + hop, 1, 4, '#c2a377');   // (its cloth head)
				P(-2, -7 + hop, 1, 2, DARK); P(1, -7 + hop, 2, 1, DARK); P(1, -6 + hop, 1, 1, DARK); P(-1, -5 + hop, 2, 1, '#8a2f2c');   // (a button eye, a stitched one, its mouth)
			} else if (m.kind === 'hexeye') {   // (a mark that closes like an eye)
				const open = 1 - Math.min(1, k * 1.25), ry = Math.max(1, R(5 * z * open));
				g.fillStyle = '#c77dff'; ring(g, x, y, 8 * z, ry + 1); ring(g, x, y, 8 * z - 1, ry);
				if (open > 0.25) { g.fillStyle = '#2a0d3d'; disc(g, x, y, Math.max(1, R(2 * z * open))); g.fillStyle = W; dot(g, x - z, y - z, z); }
				g.fillStyle = '#c77dff'; for (let n = -2; n <= 2; n++) line(g, x + n * 3 * z, y + ry + 2, x + n * 4 * z, y + ry + 2 + 2 * z, z);   // (its lashes)
			} else if (m.kind === 'blade') {   // (a blade with a shine that runs along it)
				const L = 8 * z;
				g.fillStyle = '#8a93a8'; line(g, x - L + 1, y + L, x + L + 1, y - L, z + 1);
				g.fillStyle = '#dfe6f2'; line(g, x - L, y + L - 1, x + L, y - L - 1, z);
				g.fillStyle = c0; line(g, x - L - z, y + L - 3 * z, x - L + 3 * z, y + L + z, z + 1);   // (the guard)
				g.fillStyle = '#ffd24a'; dot(g, x - L - 2 * z, y + L + z, z + 1);   // (the pommel)
				{ const t = Math.min(1, k * 1.6), sx = x - L + 2 * L * t, sy = y + L - 2 * L * t; g.fillStyle = W; g.fillRect(R(sx) - 2 * z, R(sy), 4 * z + 1, 1); g.fillRect(R(sx), R(sy) - 2 * z, 1, 4 * z + 1); }
			} else if (m.kind === 'hands') {   // (two hands that meet)
				const t = Math.min(1, k * 1.5), gap = R(4 * (1 - t));
				for (const sd of [-1, 1]) { const hx = sd < 0 ? -5 - gap : 1 + gap; P(hx + (sd < 0 ? -3 : 4), -2, 3, 4, c1); P(hx, -2, 4, 4, SKIN); P(hx + (sd < 0 ? 4 : -1), -1, 1, 2, SKIN); P(hx + (sd < 0 ? 1 : 1), -3, 2, 1, SKIN); }
				if (t >= 1) { g.fillStyle = W; for (let n = 0; n < 4; n++) { const an = n * 1.5708 + 0.7854; line(g, x + Math.cos(an) * 3 * z, y - 5 * z + Math.sin(an) * 2 * z, x + Math.cos(an) * 5 * z, y - 5 * z + Math.sin(an) * 3 * z); } }
			} else if (m.kind === 'coin') {   // (a coin that turns)
				const w = Math.abs(Math.cos(k * 3.1416)), r = 4 * z + 1;
				for (let yy = -r; yy <= r; yy++) { const half = R(Math.sqrt(r * r - yy * yy) * Math.max(0.15, w)); g.fillStyle = '#c8901a'; g.fillRect(R(x) - half, R(y) + yy, half * 2 + 1, 1); if (half > 1) { g.fillStyle = '#ffd24a'; g.fillRect(R(x) - half + 1, R(y) + yy, half * 2 - 1, 1); } }
				if (w > 0.5) { g.fillStyle = '#c8901a'; g.fillRect(R(x) - (z > 1 ? 1 : 0), R(y) - 2 * z, z, 4 * z + 1); g.fillStyle = W; dot(g, x - 2 * z, y - 3 * z, z); }
			} else if (m.kind === 'chain') {   // (three links, pulled tight)
				const tug = a % 4 < 2 ? 0 : 1;
				for (let n = -1; n <= 1; n++) { g.fillStyle = n ? '#dfe6f2' : '#ffd24a'; const cx = x + n * 5 * z + (n ? tug * n : 0); ring(g, cx, y, n ? 3 * z + 1 : 2 * z, n ? 2 * z : 3 * z + 1); ring(g, cx, y, (n ? 3 * z + 1 : 2 * z) - 1, (n ? 2 * z : 3 * z + 1) - 1); }
			} else {   // (fade: a card that fades away from its foot)
				const gone = R(12 * Math.min(1, k * 1.2));
				for (let yy = 0; yy < 12; yy++) for (let xx = 0; xx < 8; xx++) {
					const edge = xx === 0 || xx === 7 || yy === 0 || yy === 11, from = 11 - yy;   // (rows from the foot)
					if (from < gone - 3) continue; if (from < gone && (xx + yy + a) % 2) continue;
					P(-4 + xx, -6 + yy, 1, 1, edge ? W : yy < 5 ? c1 : yy === 5 ? W : '#dfe6f2');
				}
			}
			break;
		}
		default: g.fillStyle = c1; ring(g, x, y, 4 + 8 * k);
	}
	g.globalAlpha = 1;
}
