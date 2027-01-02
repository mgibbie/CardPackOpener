// castle_puzzles.js — the battlefields of RANSEI's castles (Plans/regions/RANSEI.md, 5.2 and part 3): the rules alone.
//
// Each field is drawn in its still state, and all of its ground can be walked. What stands, moves and throws you about
// is added here, as pieces over the map: no tile is changed, and a map with no row in PUZZLES knows nothing of any of it.
// No random numbers, no clock: a field moves only when you do, so a puzzle plays the same each time, a saved one goes on
// where it was, and overworld/tests/castle_puzzles_test.mjs can walk every state of it. The drawing, the keys and the
// saving are in ow_castles.js.
//
// A row:
//   start()               the field as you find it (plain JSON: it is saved with your place)
//   solid(s, x, y)        does a piece stand there now?
//   step(s, c)            you have stepped onto c.x, c.y, going c.dir
//   bump(s, c)            you walk into the solid tile c.x, c.y
//   press(s, c)           A, facing the tile c.x, c.y
//   refuse(s, from, to)   a step between two open tiles that cannot be taken: what is said, or nothing
//   done(s)               is the lord's door open?      gate   the tile before it, shut till then
//   pieces(s)             what to draw: { p: the picture, x, y, flat: on the ground, id: it glides from place to place, .. }
//   cells(s)              [x, y, a, b]: the tile x, y wears the ground of the tile a, b for now
//   hide, floor           what the map shows and the puzzle moves itself: those corners (x0, y0, x1, y1) wear the floor, or the
//                         ground of the tile named after them, and can be walked
//   wet(x, y)             water that is waded, or dry, whenever it does not stand in the way
// c.free(x, y): can the ground itself be walked there; c.resists(type): does the POKéMON that walks first shrug that type off.
// step, bump and press change `s` and return a list of what happens:
//   { to: [x, y], how }   you are set down there    { sfx }    { say } a box    { hud } a line above the map
const DIR = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const at = (list, x, y) => list.findIndex(p => p[0] === x && p[1] === y);
const inside = ([x0, y0, x1, y1], x, y) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
const row = (y, x0, x1) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);
const col = (x, y0, y1) => Array.from({ length: y1 - y0 + 1 }, (_, i) => [x, y0 + i]);
const stand = (p, x, y, more) => ({ p, x, y, ...more }), flat = (p, x, y, more) => ({ p, x, y, flat: true, ...more });
const bit = (v, i) => (v >> i) & 1;

// ---------- IGNIS: pillars of lava, jars of cold water ----------
// Four rows of pillars. A jar puts out or calls up two or three of them, always the same ones, and the two arms change places each time
// you come back over the middle of the cross.
export const IGNIS = {
	rows: [col(9, 12, 14), col(20, 12, 14), row(8, 13, 16), row(7, 13, 16)],   // west arm, east arm, the way north twice
	jars: [[3, 10], [26, 10], [3, 17], [26, 17]],
	flips: [0b1001, 0b0111, 0b0101, 0b0011], up: 0b1010, middle: [13, 9, 16, 17],
};
const ignis = {
	gate: null,
	start: () => ({ up: IGNIS.up, in: 1 }),
	solid: (s, x, y) => IGNIS.rows.some((r, i) => bit(s.up, i) && at(r, x, y) >= 0),
	step(s, c) {
		const now = inside(IGNIS.middle, c.x, c.y) ? 1 : 0, came = now && !s.in && c.y >= 12 && c.y <= 14;
		if (c.y >= 18) s.in = 1; else s.in = now;
		if (!came) return [];
		s.up = (s.up & 12) | bit(s.up, 0) << 1 | bit(s.up, 1);
		return [{ sfx: 'door' }, { hud: 'The pillars move: the fire has crossed to the other arm.' }];
	},
	bump: (s, c) => at(IGNIS.jars, c.x, c.y) < 0 ? [{ hud: 'A pillar of lava. Cold water would put it out.' }] : [],
	press(s, c) {
		const j = at(IGNIS.jars, c.x, c.y);
		if (j < 0) return null;
		s.up ^= IGNIS.flips[j];
		return [{ sfx: 'hit_weak' }, { hud: 'The jar tips. Steam! Where there was fire there is none, and the other way about.' }];
	},
	done: s => !(s.up & 12),
	pieces: s => IGNIS.rows.flatMap((r, i) => r.map(([x, y]) => bit(s.up, i) ? stand('pillar', x, y) : flat('ember', x, y))),
};

// ---------- GREENLEAF: banners, tunnels of grass, a bridge of vines ----------
// Two of the three posts stand behind hedges: only a heap of grass leads in. The bridge folds and unfolds at every step on its plate.
export const GREENLEAF = {
	posts: [[6, 8], [21, 8], [6, 22]],
	hedge: [...row(10, 4, 8), ...col(8, 6, 9), ...row(10, 19, 23), ...col(19, 6, 9)],
	heaps: [[[9, 19], [6, 9]], [[18, 20], [21, 9]], [[9, 10], [17, 9]]],
	folds: [13, 14, 15].flatMap(y => row(y, 12, 14)), plates: [...row(17, 12, 14), ...row(11, 12, 14)], gate: [13, 6],
};
GREENLEAF.out = { '9,19': [9, 20], '6,9': [7, 9], '18,20': [18, 21], '21,9': [20, 9], '9,10': [9, 11], '17,9': [17, 10] };
const greenleaf = {
	gate: GREENLEAF.gate,
	start: () => ({ flags: 0, open: 1 }),
	solid: (s, x, y) => at(GREENLEAF.hedge, x, y) >= 0 || (!s.open && at(GREENLEAF.folds, x, y) >= 0) || GREENLEAF.heaps.some(h => at(h, x, y) >= 0),
	step(s, c) {
		if (at(GREENLEAF.plates, c.x, c.y) < 0) return [];
		s.open ^= 1;
		return [{ sfx: 'door' }, { hud: s.open ? 'The vines stretch across the ditch.' : 'The vines fold up.' }];
	},
	bump(s, c) {
		if (at(GREENLEAF.folds, c.x, c.y) >= 0) return [{ hud: 'The bridge of vines is folded up.' }];
		for (const h of GREENLEAF.heaps) {
			const i = at(h, c.x, c.y);
			if (i >= 0) return [{ sfx: 'ledge' }, { to: GREENLEAF.out[h[1 - i]], how: 'tunnel' }];
		}
		return [];
	},
	press(s, c) {
		const i = at(GREENLEAF.posts, c.x, c.y);
		if (i < 0) return greenleaf.bump(s, c);
		if (bit(s.flags, i)) return [{ hud: 'Your flag flies here.' }];
		s.flags |= 1 << i;
		return [{ sfx: 'item_get' }, { hud: s.flags === 7 ? 'Your flag flies on all three posts. The hedge before the door draws back.' : 'You raise your flag.' }];
	},
	done: s => s.flags === 7,
	pieces: s => [...GREENLEAF.hedge.map(([x, y]) => stand(y === 10 ? 'hedge_h' : 'hedge_v', x, y)), ...[[6, 9], [21, 9]].map(([x, y]) => stand('heap', x, y)),   // (the other four are on the map)
		
		...GREENLEAF.plates.map(([x, y]) => flat('plate', x, y)), ...(s.open ? GREENLEAF.folds.map(([x, y]) => flat('vines', x, y)) : []),
		...GREENLEAF.posts.flatMap(([x, y], i) => bit(s.flags, i) ? [stand('flag', x, y)] : [])],
	cells: s => s.open ? [] : GREENLEAF.folds.map(([x, y]) => [x, y, 8, 14]),
};

// ---------- FONTAINE: two dams, three heights of water ----------
// High, the river lets nobody in; gone, its bed is too deep to climb out of on the far side. Low, you wade, and every step
// in it carries you two tiles down the stream. The far bank has one gap in its stakes: go upstream first.
export const FONTAINE = { wheels: [[8, 16], [20, 16]], gap: 11, drift: 2, ashore: [26, 16], broken: [[14, 11], [15, 11], [14, 12], [15, 12]] };
const wet = (x, y) => (y >= 11 && y <= 14 && (x < 13 || x > 16)) || (y === 10 && (x < 5 || x > 24)) || (y === 15 && x > 23);
FONTAINE.stakes = [...row(9, 2, 4), ...row(10, 5, 12), ...row(10, 17, 24), ...row(9, 25, 27)].filter(([x]) => x !== FONTAINE.gap);
const RIVER = Array.from({ length: 6 }, (_, j) => row(10 + j, 0, 29)).flat().filter(([x, y]) => wet(x, y));
/** Which of its sides and corners are bank: the water's picture stops there. (The bridge lies over the river, and the river runs on past the map.) */
const river = (x, y) => wet(x, y) || x < 0 || x > 29 || (x > 12 && x < 17 && y >= 11 && y <= 14);
export const bankOf = (x, y) => {
	const sides = [['n', 0, -1], ['s', 0, 1], ['w', -1, 0], ['e', 1, 0]].filter(([, a, b]) => !river(x + a, y + b)).map(([k]) => k).join('');
	return sides || [['cnw', -1, -1], ['cne', 1, -1], ['csw', -1, 1], ['cse', 1, 1]].filter(([, a, b]) => !river(x + a, y + b)).map(([k]) => k).join('') || 'mid';
};
const fontaine = {
	gate: null, wet,
	start: () => ({ open: 0 }),
	height: s => 2 - bit(s.open, 0) - bit(s.open, 1),
	solid: (s, x, y) => (wet(x, y) && fontaine.height(s) === 2) || at(FONTAINE.wheels, x, y) >= 0 || at(FONTAINE.stakes, x, y) >= 0 || at(FONTAINE.broken, x, y) >= 0,
	step(s, c) {
		if (!wet(c.x, c.y) || fontaine.height(s) !== 1) return [];
		let x = c.x;
		for (let i = 0; i < FONTAINE.drift && wet(x + 1, c.y) && c.free(x + 1, c.y); i++) x++;
		if (x > 27) return [{ sfx: 'flee' }, { to: FONTAINE.ashore, how: 'drift' }, { hud: 'The river carries you off and washes you up on the south bank.' }];
		return x === c.x ? [] : [{ to: [x, c.y], how: 'drift' }];
	},
	bump: (s, c) => wet(c.x, c.y) ? [{ hud: 'The river is high and wild. Nobody could wade it.' }] : at(FONTAINE.stakes, c.x, c.y) >= 0 ? [{ hud: 'Sharp stakes. There is one gap in them.' }] : at(FONTAINE.broken, c.x, c.y) >= 0 ? [{ hud: 'The flood has torn the planks away.' }] : [],
	press(s, c) {
		const i = at(FONTAINE.wheels, c.x, c.y);
		if (i < 0) return null;
		s.open ^= 1 << i;
		return [{ sfx: 'door' }, { hud: ['The river is gone. Its bed lies bare.', 'The river runs low. One could wade it, but it pulls.', 'The river runs high.'][fontaine.height(s)] }];
	},
	refuse: (s, from, to) => fontaine.height(s) === 0 && wet(...from) && !wet(...to) && to[1] < from[1] ? 'The bank is too high to climb from the bare bed.' : null,
	done: () => true,
	pieces: s => [...(fontaine.height(s) < 2 ? RIVER.map(([x, y]) => flat((fontaine.height(s) ? 'low_' : 'bed_') + bankOf(x, y), x, y)) : []),
		...(fontaine.height(s) < 2 ? FONTAINE.broken.map(([x, y]) => flat(fontaine.height(s) ? 'low_mid' : 'bed_mid', x, y)) : []),   // (and under the torn bridge)
		...(fontaine.height(s) === 1 ? RIVER.filter(([x, y]) => bankOf(x, y) === 'mid').map(([x, y]) => flat('gleam', x, y)) : []),
		...FONTAINE.stakes.map(([x, y]) => stand('stakes', x, y)), ...FONTAINE.wheels.map(([x, y], i) => stand('wheel' + bit(s.open, i), x, y))],
	cells: () => FONTAINE.broken.map(([x, y]) => [x, y, 8, 12]),
};

// ---------- VIOLIGHT: buttons and coloured current ----------
// A ring of current lies round each button. A button turns the rings of its colours on or off. Step on a live one and it
// throws you back to the road. The door opens when no ring is live.
export const VIOLIGHT = { buttons: [[11, 12], [18, 12], [11, 20], [18, 20]], flips: [0b1110, 0b0100, 0b0001, 0b0111], live: 0b1101, out: [14, 26], gate: [14, 6] };
const ring = i => { const [x, y] = VIOLIGHT.buttons[i]; return [-1, 0, 1].flatMap(b => [-1, 0, 1].map(a => [x + a, y + b])).filter(([a, b]) => a !== x || b !== y); };
const RINGS = [0, 1, 2, 3].map(ring);
const violight = {
	gate: VIOLIGHT.gate,
	start: () => ({ live: VIOLIGHT.live }),
	solid: () => false,
	step(s, c) {
		if (RINGS.some((r, i) => bit(s.live, i) && at(r, c.x, c.y) >= 0)) return [{ sfx: 'hit_super' }, { to: VIOLIGHT.out, how: 'zap' }, { hud: 'The current throws you back to the road!' }];
		const i = at(VIOLIGHT.buttons, c.x, c.y);
		if (i < 0) return [];
		s.live ^= VIOLIGHT.flips[i];
		return [{ sfx: 'door' }, { hud: s.live ? 'The button clicks. The current changes its way.' : 'The last of the current dies away. The door is open.' }];
	},
	bump: () => [], press: () => null,
	done: s => !s.live,
	pieces: s => RINGS.flatMap((r, i) => r.map(([x, y]) => flat(bit(s.live, i) ? 'current' : 'wire', x, y, { tint: i }))),
};

// ---------- CHRYSALIA: balls and paper screens ----------
// Push a ball and it rolls until something stops it. It bursts a paper screen and lies in the hole; a ball that bursts
// nothing is brought back by the bamboo pipe. Three screens, each of which hides the way to the next.
export const CHRYSALIA = {
	balls: [[5, 20], [19, 21]], screens: [[4, 14], [4, 9], [18, 9]], cages: [[8, 13], [7, 17], [9, 9], [15, 11]], out: [12, 27], gate: [12, 6],
	hide: [[5, 20, 6, 21], [19, 21, 20, 22], [4, 14, 7, 15], [4, 9, 7, 10], [18, 9, 21, 10]],
};
const over = ([x, y], w, h, a, b) => a >= x && a < x + w && b >= y && b < y + h;
const chrysalia = {
	gate: CHRYSALIA.gate, hide: CHRYSALIA.hide, floor: [5, 24],
	start: () => ({ balls: CHRYSALIA.balls.map(b => [...b]), burst: 0 }),
	solid: (s, x, y) => s.balls.some(b => over(b, 2, 2, x, y)) || CHRYSALIA.screens.some((p, i) => !bit(s.burst, i) && over(p, 4, 2, x, y)),
	step: (s, c) => at(CHRYSALIA.cages, c.x, c.y) >= 0 ? [{ sfx: 'door' }, { to: CHRYSALIA.out, how: 'cage' }, { hud: 'A cage drops on you! They carry you back to the start.' }] : [],
	bump(s, c) {
		const i = s.balls.findIndex(b => over(b, 2, 2, c.x, c.y));
		if (i < 0) return [{ hud: 'A paper screen. Something round and heavy would go through it.' }];
		const [dx, dy] = DIR[c.dir], from = [...s.balls[i]], cells = ([x, y]) => [[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]];
		let hit = -1, [x, y] = from;
		for (;;) {
			const next = cells([x + dx, y + dy]);
			hit = CHRYSALIA.screens.findIndex((p, k) => !bit(s.burst, k) && next.some(([a, b]) => over(p, 4, 2, a, b)));
			if (hit >= 0 || !next.every(([a, b]) => c.free(a, b) && !s.balls.some((o, k) => k !== i && over(o, 2, 2, a, b)))) break;
			x += dx; y += dy;
		}
		const roll = { roll: i, from, via: [x, y] };
		if (hit >= 0) {
			s.burst |= 1 << hit;
			s.balls[i] = [x + 2 * dx, y + 2 * dy];   // (it comes to rest in the hole)
			return [{ sfx: 'ledge' }, { ...roll, via: s.balls[i] }, { hud: s.burst === 7 ? 'The last screen is down. The way to the lord is open.' : 'The ball goes straight through the paper!' }];
		}
		s.balls[i] = [...CHRYSALIA.balls[i]];
		return [{ sfx: 'ledge' }, roll, { hud: 'The bamboo tips, and the ball is back where it lay.' }];
	},
	press: (s, c) => chrysalia.solid(s, c.x, c.y) ? chrysalia.bump(s, c) : null,
	done: s => s.burst === 7,
	pieces: s => [...CHRYSALIA.cages.map(([x, y]) => flat('trap', x, y)), ...s.balls.map(([x, y], i) => stand('ball', x, y + 1, { id: i, up: 1 })),
		...CHRYSALIA.screens.flatMap(([x, y], i) => bit(s.burst, i) ? [stand('torn', x, y + 1)] : [stand('screen', x, y + 1)])],
};

// ---------- PUGILIS: wrestlers on their lines, and a bell ----------
// Each wrestler walks his line, a tile for every step of yours, and shoves you a tile on. Shoved into something, you are
// out of the ring: back to the start, and the bell is still again. Ring one bell from all four sides.
export const PUGILIS = {
	lines: [[[5, 8], [14, 8]], [[8, 7], [8, 16]], [[16, 11], [7, 11]], [[15, 16], [15, 7]], [[7, 14], [16, 14]]],
	bells: [[5, 5], [17, 5]], out: [11, 21], gate: [11, 6],
};
const lineAt = ([[x0, y0], [x1, y1]], t) => {
	const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)), k = ((t % (2 * n)) + 2 * n) % (2 * n), i = k < n ? k : 2 * n - k, back = k >= n ? -1 : 1;
	const dx = Math.sign(x1 - x0), dy = Math.sign(y1 - y0);
	return { x: x0 + dx * i, y: y0 + dy * i, dx: dx * back, dy: dy * back };   // (where he goes next, too)
};
const PUGILIS_BEAT = PUGILIS.lines.map(([a, b]) => 2 * Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1]))).reduce((a, b) => { const g = (p, q) => q ? g(q, p % q) : p; return a * b / g(a, b); });
const wrestlers = s => PUGILIS.lines.map(l => lineAt(l, s.t));
const pugilis = {
	gate: PUGILIS.gate,
	start: () => ({ t: 0, rung: [0, 0] }),
	solid: (s, x, y) => wrestlers(s).some(w => w.x === x && w.y === y),
	step(s, c) {
		const was = wrestlers(s);
		s.t = (s.t + 1) % PUGILIS_BEAT;
		const i = wrestlers(s).findIndex(w => w.x === c.x && w.y === c.y);
		if (i < 0) return [];
		return pugilis.shove(s, c, c.x + was[i].dx, c.y + was[i].dy);
	},
	shove(s, c, x, y) {
		if (c.free(x, y) && !stands(pugilis, s, x, y)) return [{ sfx: 'bump' }, { to: [x, y], how: 'shove' }];
		s.rung = [0, 0];
		return [{ sfx: 'hit_super' }, { to: PUGILIS.out, how: 'throw' }, { hud: 'Out of the ring! You start again, and so does the count of the bell.' }];
	},
	bump(s, c) {
		if (!pugilis.solid(s, c.x, c.y)) return [];
		const [dx, dy] = DIR[c.dir];
		return pugilis.shove(s, c, c.x - 2 * dx, c.y - 2 * dy);
	},
	press(s, c) {
		const i = PUGILIS.bells.findIndex(b => over(b, 2, 2, c.x, c.y));
		if (i < 0) return null;
		const side = ['up', 'down', 'left', 'right'].indexOf(c.dir);
		if (bit(s.rung[i], side)) return [{ hud: 'You have rung it from this side.' }];
		s.rung[1 - i] = 0;   // (one bell, all four sides)
		s.rung[i] |= 1 << side;
		const n = [0, 1, 2, 3].filter(k => bit(s.rung[i], k)).length;
		return [{ sfx: 'item_get' }, { hud: n === 4 ? 'GONG! From all four sides. The lord steps down from the door.' : `GONG! ${n} of its four sides.` }];
	},
	done: s => s.rung.includes(15),
	pieces: s => wrestlers(s).map((w, i) => stand('wrestler', w.x, w.y, { id: i, face: w.dx > 0 ? 'right' : w.dx < 0 ? 'left' : w.dy < 0 ? 'up' : 'down' })),
};

// ---------- TERRERA: lifts and sandstorms ----------
// Every tenth step the storm blows from the west, and only something solid at your west side keeps you on your feet. Else
// you wake at the last oasis you passed. A lift goes up only while the other two are down, and carries you to its banner.
export const TERRERA = {
	lifts: [[6, 10], [24, 10], [18, 21]], beat: 10, up: 1, oases: [[[6, 17, 13, 22], [13, 19]], [[20, 12, 25, 17], [20, 14]]], out: [15, 25], gate: [15, 6],
};
const terrera = {
	gate: TERRERA.gate,
	start: () => ({ wind: 0, up: TERRERA.up, flags: 0, oasis: -1 }),
	solid: () => false,
	step(s, c) {
		const o = TERRERA.oases.findIndex(([r]) => inside(r, c.x, c.y));
		if (o >= 0) s.oasis = o;
		s.wind = (s.wind + 1) % TERRERA.beat;
		if (!s.wind && c.free(c.x - 1, c.y)) return [{ sfx: 'flee' }, { to: s.oasis < 0 ? TERRERA.out : TERRERA.oases[s.oasis][1], how: 'blow' }, { hud: 'The storm takes you off your feet!' }];
		const i = at(TERRERA.lifts, c.x, c.y), out = s.wind ? [] : [{ sfx: 'flee' }, { hud: 'The storm howls past. You keep your feet.' }];
		if (i >= 0 && s.up !== i) {
			s.up = i; s.flags |= 1 << i;
			return [{ sfx: 'door' }, { hud: s.flags === 7 ? 'You take the third banner. The way to SHINGEN is open.' : 'The lift carries you up. The banner is yours, and the other lifts are down.' }];
		}
		return out.length ? out : s.wind === TERRERA.beat - 3 ? [{ hud: 'The wind is rising. Find something to stand behind, on its east side.' }] : [];
	},
	bump: () => [], press: () => null,
	done: s => s.flags === 7,
	pieces: s => TERRERA.lifts.flatMap(([x, y], i) => [...(s.up === i ? [stand('raised', x, y + 1)] : []), ...(bit(s.flags, i) ? [flat('taken', x, y)] : [])]),
};

// ---------- ILLUSIO: plates whose partners change ----------
// Three plates stand outside and three on the great platforms. After every jump a chime gives each outer plate its next
// partner. A platform lights up when a plate sets you down on it, and goes out when one does so again.
export const ILLUSIO = { outer: [[28, 8], [3, 8], [28, 26]], great: [[8, 17], [24, 17], [15, 17]], chime: 1, gate: [15, 7] };
const illusio = {
	gate: ILLUSIO.gate,
	start: () => ({ lit: 0, k: ILLUSIO.chime }),
	solid: () => false,
	step(s, c) {
		const o = at(ILLUSIO.outer, c.x, c.y), g = at(ILLUSIO.great, c.x, c.y);
		if (o < 0 && g < 0) return [];
		const to = o >= 0 ? ILLUSIO.great[(o + s.k) % 3] : ILLUSIO.outer[(g - s.k + 3) % 3];
		if (o >= 0) s.lit ^= 1 << (o + s.k) % 3;
		s.k = (s.k + 1) % 3;
		return [{ sfx: 'flee' }, { to, how: 'warp' }, { hud: s.lit === 7 ? 'All three platforms shine. The way to KENSHIN is open.' : 'A chime: the plates have changed their partners.' }];
	},
	bump: () => [], press: () => null,
	done: s => s.lit === 7,
	pieces: s => [...ILLUSIO.outer.map(([x, y], i) => flat('glow', x, y, { tint: (i + s.k) % 3 })), ...ILLUSIO.great.map(([x, y], i) => flat('glow', x, y, { tint: i, lit: bit(s.lit, i) }))],
};

// ---------- CRAGSPUR: boulders and grooves ----------
// A boulder goes a tile at a push, and down a stair by itself. At the foot of the right stair lies a switch, and the gate
// it works opens. The heaps give another boulder when one is stuck.
export const CRAGSPUR = {
	heads: [[18, [5, 6, 20]], [12, [8, 9, 24, 25]]], boulders: [[13, 18], [13, 12]], switches: [[20, 23], [9, 18]],
	gates: [[[24, 15], [25, 15]], [[5, 9], [6, 9]]], shut: [[20, 9], [21, 9]], heaps: [[11, 16], [11, 10], [21, 10], [5, 3]],
};
const cragspur = {
	gate: null,
	start: () => ({ at: CRAGSPUR.boulders.map(b => [...b]), open: 0 }),
	solid: (s, x, y) => at(s.at, x, y) >= 0 || at(CRAGSPUR.shut, x, y) >= 0 || CRAGSPUR.gates.some((g, i) => !bit(s.open, i) && at(g, x, y) >= 0),
	step: () => [],
	bump(s, c) {
		const i = at(s.at, c.x, c.y);
		if (i < 0) return at(CRAGSPUR.gates.flat(), c.x, c.y) >= 0 || at(CRAGSPUR.shut, c.x, c.y) >= 0 ? [{ hud: 'A gate of boulders, worked by a switch somewhere below.' }] : [];
		if (bit(s.open, i)) return [{ hud: 'It lies fast on its switch.' }];
		const [dx, dy] = DIR[c.dir], open = (x, y) => c.free(x, y) && !cragspur.solid(s, x, y);
		let x = c.x + dx, y = c.y + dy;
		if (!open(x, y)) return [{ hud: 'It will not go that way.' }];
		const from = [c.x, c.y];
		if (!CRAGSPUR.heads.some(([hy, xs]) => y === hy && xs.includes(x))) { s.at[i] = [x, y]; return [{ sfx: 'bump' }, { roll: i, from, via: [x, y] }]; }
		s.at[i] = [-9, -9];
		while (open(x, y + 1)) y++;
		if (at(CRAGSPUR.switches, x, y) === i) {
			s.at[i] = [x, y]; s.open |= 1 << i;
			return [{ sfx: 'ledge' }, { roll: i, from, via: [x, y] }, { hud: 'The boulder thunders down on to the switch. A gate grinds open!' }];
		}
		s.at[i] = [...CRAGSPUR.boulders[i]];
		return [{ sfx: 'ledge' }, { roll: i, from, via: [x, y] }, { hud: 'Nothing lies at the foot of that groove. Another boulder rolls off the heap.' }];
	},
	press(s, c) {
		if (cragspur.solid(s, c.x, c.y)) return cragspur.bump(s, c);
		if (!CRAGSPUR.heaps.some(h => over(h, 3, 2, c.x, c.y))) return null;
		if (at(CRAGSPUR.boulders, c.x - DIR[c.dir][0], c.y - DIR[c.dir][1]) >= 0) return [{ hud: 'You stand where the next boulder would lie.' }];
		s.at = s.at.map((p, i) => bit(s.open, i) ? p : [...CRAGSPUR.boulders[i]]);
		return [{ sfx: 'ledge' }, { hud: 'You pull at the heap, and a boulder rolls back to its place.' }];
	},
	done: () => true,
	pieces: s => [...CRAGSPUR.switches.map(([x, y]) => flat('plate', x, y)), ...CRAGSPUR.heads.flatMap(([y, xs]) => xs.map(x => flat('groove', x, y))),
		...s.at.map(([x, y], i) => stand('boulder', x, y, { id: i })), ...CRAGSPUR.shut.map(([x, y]) => stand('boulder', x, y)),
		...CRAGSPUR.gates.flatMap((g, i) => bit(s.open, i) ? [] : g.map(([x, y]) => stand('boulder', x, y)))],
};

// ---------- YAKSHA: a dark hall and five presents ----------
// Two presents open the two locks of the door, two drop you in the cell, and one is a ZORUA, who shuts what you opened and
// changes the presents about. Only the true ones throw a shadow. Every dead lantern you light lets you see further.
export const YAKSHA = {
	boxes: [[12, 12], [16, 15], [23, 24], [14, 22], [5, 26]], what: ['cell', 'lock', 'fox', 'lock', 'cell'], lamps: [[24, 6], [5, 19], [24, 14], [17, 24], [6, 10], [16, 18]],
	bars: [[10, 2], [10, 3], [9, 4]], cell: [6, 3], tunnel: [2, 2], out: [14, 26], gate: [14, 6],
};
const yaksha = {
	gate: YAKSHA.gate, shade: .7,   // (a cave's dark is .94: here one is to make out the lanterns still to be lit)
	start: () => ({ what: [...YAKSHA.what], open: 0, lit: 0 }),
	dark: s => Math.max(0, 6 - [0, 1, 2, 3, 4, 5].filter(i => bit(s.lit, i)).length),
	solid: (s, x, y) => at(YAKSHA.bars, x, y) >= 0,
	step: (s, c) => at([YAKSHA.tunnel], c.x, c.y) >= 0 ? [{ sfx: 'ledge' }, { to: YAKSHA.out, how: 'tunnel' }] : [],
	bump: (s, c) => at(YAKSHA.bars, c.x, c.y) >= 0 ? [{ hud: 'Bars. There is grass in the corner of the cell, and a draught comes out of it.' }] : [],
	press(s, c) {
		const l = at(YAKSHA.lamps, c.x, c.y), i = at(YAKSHA.boxes, c.x, c.y);
		if (l >= 0) { if (bit(s.lit, l)) return [{ hud: 'It burns well.' }]; s.lit |= 1 << l; return [{ sfx: 'item_get' }, { hud: 'You light the lantern. The dark draws back a little.' }]; }
		if (i < 0) return null;
		if (bit(s.open, i)) return [{ hud: 'An empty box.' }];
		if (s.what[i] === 'cell') return [{ sfx: 'hit_super' }, { to: YAKSHA.cell, how: 'fall' }, { hud: 'The floor opens! You are in the cell.' }];
		if (s.what[i] === 'fox') {
			s.open = 0; s.what.push(s.what.shift());
			return [{ sfx: 'flee' }, { hud: 'A ZORUA! It laughs, shuts every box and changes them about.' }];
		}
		s.open |= 1 << i;
		return [{ sfx: 'door' }, { hud: yaksha.done(s) ? 'A second lock falls open. The door is free.' : 'A lock falls open somewhere ahead.' }];
	},
	done: s => s.what.every((w, i) => w !== 'lock' || bit(s.open, i)),
	pieces: s => [...YAKSHA.bars.map(([x, y]) => stand('bars', x, y)), flat('grass', ...YAKSHA.tunnel), ...YAKSHA.lamps.flatMap(([x, y], i) => bit(s.lit, i) ? [stand('lantern', x, y)] : []),
		...YAKSHA.boxes.flatMap(([x, y], i) => bit(s.open, i) ? [stand('opened', x, y)] : s.what[i] === 'lock' ? [flat('shadow', x, y + 1)] : [])],
};

// ---------- VIPERIA: sixteen rooms and their hatches ----------
// The gaps in the palisade are shut but for a few. Every hatch drops you beside the next hatch of its own colour.
export const VIPERIA = {
	hatches: { violet: [[4, 24], [5, 13], [3, 7]], green: [[17, 7], [15, 14], [10, 23]], brass: [[11, 13], [9, 18], [16, 17]], grey: [[21, 23], [23, 18], [24, 8]] },
	gaps: [[[4, 6]], [[14, 6]], [[22, 6]], [[7, 8]], [[19, 9]], [[4, 11]], [[10, 11]], [[16, 11]], [[13, 14]], [[5, 16]], [[23, 16]], [[7, 18]], [[19, 18]], [[10, 21]], [[17, 21]], [[22, 21]], [[7, 24]], [[13, 24]], [[19, 24]]],
	open: [0, 2, 5, 6, 12, 16],
};
const HATCH = Object.values(VIPERIA.hatches);
const viperia = {
	gate: null,
	start: () => ({}),
	solid: (s, x, y) => VIPERIA.gaps.some((g, i) => !VIPERIA.open.includes(i) && at(g, x, y) >= 0),
	step(s, c) {
		for (const h of HATCH) { const i = at(h, c.x, c.y); if (i >= 0) { const [x, y] = h[(i + 1) % h.length]; return [{ sfx: 'ledge' }, { to: [x, y + 1], how: 'fall' }]; } }
		return [];
	},
	bump: () => [{ hud: 'The palisade is whole here. There must be another way.' }], press: () => null,
	done: () => true,
	pieces: () => VIPERIA.gaps.flatMap((g, i) => VIPERIA.open.includes(i) ? [] : g.map(([x, y]) => stand([6, 11, 16, 21].includes(y) ? 'pales_h' : 'pales_v', x, y))),
};

// ---------- AVIA: springboards and one lever ----------
// A board throws you the way its arrow points, to the next islet there. The lever turns every arrow a quarter to the right.
export const AVIA = {
	isles: { A1: [5, 10], A2: [13, 9], A3: [24, 10], B1: [4, 18], B2: [14, 19], B3: [23, 19], C1: [4, 27], C2: [14, 28], C3: [25, 27] },
	boards: { A1: [2, 7], A3: [22, 8], B1: [6, 16], B2: [12, 16], B3: [26, 17], C1: [2, 25], C2: [16, 25], C3: [22, 25] },
	arrows: { A1: 0, A3: 2, B1: 0, B2: 0, B3: 1, C1: 2, C2: 3, C3: 0 }, lever: [14, 25],
	cut: [[[14, 13], [15, 13]], [[24, 13], [25, 13]], [[4, 22], [5, 22]], [[19, 17], [20, 17], [19, 18], [20, 18]]],   // (one bridge is left, on the east side)
};
const WAY = ['up', 'right', 'down', 'left'];
const boardAt = (x, y) => Object.keys(AVIA.boards).find(k => over(AVIA.boards[k], 2, 2, x, y));
const avia = {
	gate: null,
	start: () => ({ turn: 0 }),
	solid: (s, x, y) => AVIA.cut.some(c => at(c, x, y) >= 0),
	fly(s, k) {
		const [dx, dy] = DIR[WAY[(AVIA.arrows[k] + s.turn) % 4]], r = 'ABC'.indexOf(k[0]) + dy, q = +k[1] + dx;
		return AVIA.isles['ABC'[r] + q] || null;
	},
	step(s, c) {
		const k = boardAt(c.x, c.y);
		if (!k) return [];
		const to = avia.fly(s, k);
		return to ? [{ sfx: 'ledge' }, { to, how: 'spring' }] : [{ sfx: 'ledge' }, { to: AVIA.isles[k], how: 'spring' }, { hud: 'Nothing but cloud that way. The wind puts you back.' }];
	},
	bump: () => [{ hud: 'The bridge is out. Clouds drift where it hung.' }],
	press(s, c) {
		if (at([AVIA.lever], c.x, c.y) < 0) return null;
		s.turn = (s.turn + 1) % 4;
		return [{ sfx: 'door' }, { hud: 'Every arrow turns a quarter to the right.' }];
	},
	done: () => true,
	pieces: s => Object.entries(AVIA.boards).map(([k, [x, y]]) => flat('arrow' + (AVIA.arrows[k] + s.turn) % 4, x, y)),
	cells: () => AVIA.cut.flatMap(c => c.map(([x, y]) => [x, y, 0, 13])),
};

// ---------- VALORA: cogs and cameras ----------
// A red cog raises or lowers the red pillars, a blue one the blue, a gold one both. Two cameras turn with your steps, and
// whoever stands in the beam is carried out.
export const VALORA = {
	cogs: [[[5, 11], 3], [[26, 11], 1], [[5, 22], 2], [[26, 22], 3], [[15, 14], 1]],
	pillars: [[...row(8, 13, 18), ...col(12, 14, 15), ...col(19, 14, 15), [15, 22], [16, 22], ...col(23, 9, 10), ...col(8, 9, 10), ...row(17, 20, 22)], [...row(7, 13, 18), ...row(13, 9, 11), [2, 17]]],
	up: 1, cams: [[[10, 19], 0], [[21, 11], 2]], beam: 3, out: [15, 25],
};
const beamOf = (i, t) => { const [[x, y], from] = VALORA.cams[i], [dx, dy] = DIR[WAY[(from + t) % 4]]; return Array.from({ length: VALORA.beam }, (_, k) => [x + dx * (k + 1), y + dy * (k + 1)]); };
const valora = {
	gate: null,
	start: () => ({ up: VALORA.up, t: 0 }),
	solid: (s, x, y) => VALORA.pillars.some((p, i) => bit(s.up, i) && at(p, x, y) >= 0) || VALORA.cams.some(([p]) => p[0] === x && p[1] === y),
	step(s, c) {
		s.t = (s.t + 1) % 4;
		if (VALORA.cams.some((_, i) => at(beamOf(i, s.t), c.x, c.y) >= 0)) return [{ sfx: 'hit_super' }, { to: VALORA.out, how: 'fall' }, { hud: 'A camera has you! An arm of steel carries you out.' }];
		const cog = VALORA.cogs.find(([p]) => p[0] === c.x && p[1] === c.y);
		if (!cog) return [];
		s.up ^= cog[1];
		return [{ sfx: 'door' }, { hud: 'The cog turns under you. Somewhere pillars rise and sink.' }];
	},
	bump: () => [{ hud: 'A pillar of steel. A cog of its colour moves it.' }], press: () => null,
	done: () => true,
	pieces: s => [...VALORA.pillars.flatMap((p, i) => p.map(([x, y]) => bit(s.up, i) ? stand('post' + i, x, y) : flat('socket' + i, x, y))),
		...VALORA.cams.flatMap(([[x, y]], i) => [stand('camera', x, y), ...beamOf(i, s.t).map(([a, b]) => flat('beam', a, b))])],
};

// ---------- SPECTRA: statues that move unseen ----------
// Each statue comes a tile nearer with every step you take, unless you face it. One that reaches you takes you back to the
// gate, and the flames go back to their places. Catch the four flames and the door opens.
export const SPECTRA = { statues: [[8, 9], [17, 9], [7, 15], [18, 15]], flames: [[12, 15], [10, 18], [15, 19], [13, 21]], out: [12, 27], gate: [12, 6],
	hide: [[8, 7, 9, 7, 4, 11], [16, 7, 17, 7, 4, 11], [8, 8, 9, 9], [16, 8, 17, 9], [7, 13, 8, 15], [17, 13, 18, 15]] };
const seen = (c, [x, y]) => { const [dx, dy] = DIR[c.dir], rx = x - c.x, ry = y - c.y, along = rx * dx + ry * dy; return along > 0 && Math.abs(dx ? ry : rx) <= along; };
const spectra = {
	gate: SPECTRA.gate, hide: SPECTRA.hide, floor: [12, 11],
	start: () => ({ at: SPECTRA.statues.map(p => [...p]), got: 0 }),
	solid: (s, x, y) => at(s.at, x, y) >= 0,
	step(s, c) {
		for (let i = 0; i < s.at.length; i++) {
			const [x, y] = s.at[i];
			if (seen(c, s.at[i])) continue;
			const rx = c.x - x, ry = c.y - y, ways = Math.abs(rx) >= Math.abs(ry) ? [[Math.sign(rx), 0], [0, Math.sign(ry)]] : [[0, Math.sign(ry)], [Math.sign(rx), 0]];
			const w = ways.find(([a, b]) => (a || b) && c.free(x + a, y + b) && at(s.at, x + a, y + b) < 0);
			if (w) s.at[i] = [x + w[0], y + w[1]];
		}
		return at(s.at, c.x, c.y) < 0 ? [] : spectra.caught(s);
	},
	caught(s) {
		s.at = SPECTRA.statues.map(p => [...p]); s.got = 0;
		return [{ sfx: 'hit_super' }, { to: SPECTRA.out, how: 'fade' }, { hud: 'Cold stone hands... You are back at the gate, and the flames have flown.' }];
	},
	bump: s => spectra.caught(s),
	press(s, c) {
		const i = at(SPECTRA.flames, c.x, c.y);
		if (i < 0) return null;
		if (bit(s.got, i)) return [{ hud: 'The flame is gone from here.' }];
		s.got |= 1 << i;
		return [{ sfx: 'item_get' }, { hud: s.got === 15 ? 'The last flame is yours. A door opens in the dark.' : 'The flame goes into your lantern.' }];
	},
	done: s => s.got === 15,
	pieces: s => s.at.map(([x, y], i) => stand('statue', x, y, { id: i })),
	cells: s => SPECTRA.flames.flatMap(([x, y], i) => bit(s.got, i) ? [[x, y, 12, 11], [x, y - 1, 12, 11]] : []),
};

// ---------- NIXTORM: ice, needles, cracked floes ----------
// The lake is ice, and one slides on it until something stops one (forced_moves.js). A floe bears you once: it cracks, and
// the second time it breaks and you climb out on the south bank, where the lake freezes over anew.
export const NIXTORM = {
	shut: [[2, 14], [3, 14], [30, 14], [31, 14]], needles: [[22, 15], [14, 10], [18, 13], [16, 19], [25, 14]], lake: [4, 9, 29, 20], out: [16, 22], gate: null,
	floes: [[[8, 11], [9, 11], [8, 12], [9, 12]], [[16, 11], [17, 11], [16, 12]], [[24, 12], [25, 12], [24, 13], [25, 13]], [[12, 15], [13, 15], [13, 16]], [[6, 16], [7, 16], [6, 17], [7, 17]],
		[[20, 17], [21, 17], [20, 18], [21, 18]], [[26, 17], [27, 17], [26, 18], [27, 18]]],
};
const nixtorm = {
	gate: null,
	start: () => ({ cracked: 0, on: -1 }),   // (on: the floe under your feet: it holds until you leave it)
	solid: (s, x, y) => at(NIXTORM.shut, x, y) >= 0 || at(NIXTORM.needles, x, y) >= 0,
	step(s, c) {
		const i = NIXTORM.floes.findIndex(f => at(f, c.x, c.y) >= 0), same = i === s.on;
		s.on = i;
		if (i < 0 || same) return [];
		if (!bit(s.cracked, i)) { s.cracked |= 1 << i; return [{ sfx: 'hit_weak' }]; }
		s.cracked = 0; s.on = -1;
		return [{ sfx: 'hit_super' }, { to: NIXTORM.out, how: 'fall' }, { hud: 'The floe breaks! You climb out on the south bank, blue with cold.' }];
	},
	bump: () => [], press: () => null,
	done: () => true,
	pieces: s => [...NIXTORM.shut, ...NIXTORM.needles].map(([x, y]) => stand('needle', x, y)).concat(NIXTORM.floes.flatMap((f, i) => bit(s.cracked, i) ? f.map(([x, y]) => flat('crack', x, y)) : [])),
};

// ---------- DRAGNOR: five bands of light ----------
// Two colours to a band, one for each half, and the gold road between belongs to both. The lights run over the rows with your
// steps; where one strikes, you are back at the foot of the band. White heals. A POKéMON walking first that resists a colour makes it safe.
export const DRAGNOR = {
	bands: [[28, 'white', 'gold'], [23, 'violet', 'white'], [18, 'blue', 'violet'], [13, 'red', 'blue'], [8, 'gold', 'red']],
	types: { gold: 'Electric', red: 'Fire', blue: 'Water', violet: 'Psychic' }, beat: 4, gate: null,
};
/** The colours that strike a tile at beat t. */
export function dragnorLights(t, x, y) {
	const b = DRAGNOR.bands.findIndex(([y0]) => y >= y0 && y < y0 + 4);
	if (b < 0 || x < 1 || x > 18) return [];
	const [y0, left, right] = DRAGNOR.bands[b], r = y - y0, out = [];
	if (x <= 10 && ((r + t) & 3) < 2) out.push(left);
	if (x >= 8 && ((r - t + b + 8) & 3) < 2) out.push(right);
	return out;
}
const dragnor = {
	gate: null,
	start: () => ({ t: 0 }),
	solid: () => false,
	step(s, c) {
		s.t = (s.t + 1) % DRAGNOR.beat;
		const hit = dragnorLights(s.t, c.x, c.y).find(k => k !== 'white' && !c.resists(DRAGNOR.types[k]));
		if (!hit) return [];
		const b = DRAGNOR.bands.find(([y0]) => c.y >= y0 && c.y < y0 + 4);
		return [{ sfx: 'hit_super' }, { to: [9, b[0] + 4], how: 'zap' }, { hud: `The ${hit} light strikes! A POKéMON that resists ${DRAGNOR.types[hit].toUpperCase()} would not feel it.` }];
	},
	bump: () => [], press: () => null,
	done: () => true,
	pieces: s => DRAGNOR.bands.flatMap(([y0]) => [0, 1, 2, 3].flatMap(r => row(y0 + r, 1, r === 2 ? 16 : 18).flatMap(([x, y]) => dragnorLights(s.t, x, y).map(k => flat('light', x, y, { tint: k }))))),
};

/** Where you stand when you come in, a tile from the way out. */
const ENTRY = { Ignis: [14, 22], Greenleaf: [13, 26], Fontaine: [14, 22], Violight: [14, 28], Chrysalia: [12, 28], Pugilis: [11, 22], Terrera: [15, 26], Illusio: [15, 30], Cragspur: [14, 24], Yaksha: [14, 28], Viperia: [13, 26], Avia: [14, 32], Valora: [15, 26], Spectra: [12, 28], Nixtorm: [16, 26], Dragnor: [9, 34] };
export const entryOf = map => ENTRY[map.slice(6, -12)];
/** The story sets it when the lord has lost: the field is then as its map draws it, with nothing in the way. */
export const wonFlag = map => `FLAG_RANSEI_${map.slice(6, -12).toUpperCase()}_FIELD_WON`;
/** The fields, by the name of their map. */
export const PUZZLES = Object.fromEntries(Object.entries({ Ignis: ignis, Greenleaf: greenleaf, Fontaine: fontaine, Violight: violight, Chrysalia: chrysalia, Pugilis: pugilis, Terrera: terrera, Illusio: illusio, Cragspur: cragspur,
	Yaksha: yaksha, Viperia: viperia, Avia: avia, Valora: valora, Spectra: spectra, Nixtorm: nixtorm, Dragnor: dragnor }).map(([k, p]) => [`Ransei${k}Castle_Field`, p]));
export const puzzleFor = map => Object.hasOwn(PUZZLES, map || '') ? PUZZLES[map] : null;
/** Does anything of the puzzle stand on that tile (the shut door counted)? */
export const stands = (p, s, x, y) => p.solid(s, x, y) || (!!p.gate && p.gate[0] === x && p.gate[1] === y && !p.done(s));
