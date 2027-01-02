// b333ps/js/homes.js — the ordinary buildings: what a street of houses, or a row of shops, really looks like in each
// part of each town. (Owner, 2026-12-07: "greater fidelity to actual Rhode Island. I want the buildings to look closer
// to truth".) No DOM, no three.js. citymap.js asks this what stands where and how big it is; scenery.js has it drawn
// (with shapes.js's shapes, as the landmarks are). What each neighbourhood is built of was looked up with the
// landmarks: Plans/B333PS_LANDMARKS.md, "ordinary building stock".
//
// A building keeps its KIND, which is what the game's rules read: 'decker' is somewhere people live (orders are
// delivered to it, customers live in it) and 'shop' is a place of business. Its STYLE is what it looks like:
//   homes   decker     a triple-decker: three flats one over another, three porches stacked up its front, a bay beside them
//           two        a two-family house, its gable end to the street, a porch on each floor
//           cottage    a storey and a half, gable to the street (the mill towns' workers' cottage)
//           bungalow   low, its broad front gable carried forward over a porch (1920s)
//           cape       a Cape: one storey under a steep roof, the door in the middle, sometimes dormers (1950s)
//           ranch      one long low storey under a shallow hipped roof, a garage door at one end (1950s-60s)
//           colonial   two and a half storeys of clapboard side-on to the street, a big chimney (Benefit Street)
//           victorian  a big house with a gabled bay, a corner tower and a porch (Broadway, Quality Hill)
//           brick      a brick or half-timbered house of the 1920s-30s (Oak Hill)
//   shops   block      a brick block at the pavement, shop below and rooms over, a cornice at its flat roof
//           strip      one storey with a sign band and a glass front, set back (the avenues' plazas)
//           office     a tall office block of stone or glass (downtown Providence)
//           loft       a brick factory of big windows, flat-roofed (the Jewelry District, the mill streets)
//   STOCK[region] { homes, shops, zones: [{ at (a landmark's name), r, homes?, shops? }] }   each a list of [style, share]
//   styleAt(R, stock, kind, x, z, pick (0..1)) -> the style of a building of that kind standing there
//   sizeOf(style, r, { downtown, tall }) -> { wide, deep, floors, gap, back }   (r: a random 0..1 source; back: how far
//       behind the pavement it stands; gap: the least space to the next)
//   tallOf(b, floor) -> how high its walls are      drawHome(S, b, floor) -> draws it; returns { door: 1 | 0 }
export const HOMES = Object.freeze(['decker', 'two', 'cottage', 'bungalow', 'cape', 'ranch', 'colonial', 'victorian', 'brick']);
export const SHOPS = Object.freeze(['block', 'strip', 'office', 'loft']);

const VINYL = ['#e9e4d6', '#e6d9a8', '#c9ced4', '#d9c9a8', '#b9cfe0', '#c3d6b8', '#f2f0e8', '#d8c0b0'];
const OLD = ['#c9a23a', '#9a3f32', '#8a929a', '#efe9d8', '#f4f2ea', '#8a9a7a', '#8a6a4e', '#9aa7b0'];
const PAINTED = ['#a04040', '#5a8068', '#c09a4a', '#5a7a9c', '#e6dcc0', '#8a6a8a', '#8a9a7a', '#c9b08a'];
const BRICKS = ['#a4553d', '#8c4a3a', '#b0745a', '#9c5540', '#cdb383', '#a85e48'];
const STONE = ['#c9bfa6', '#b9b5aa', '#d6ccb0', '#a8948a', '#cfc8b6', '#bdbab2'], GLASSY = ['#8fb5c9', '#7fa3b8', '#9fc3d6', '#6f93a8'];
const ROOFS = ['#5b5f66', '#6b4f43', '#4a4d52', '#5a4a3c'], TRIM = '#f4f1e8', GLASS = '#2c3644', DOORS = ['#5a3a28', '#3d4a5c', '#6b2f2a', '#2f4a3a', '#26292d'];

export const STOCK = Object.freeze({
	// Pawtucket: three-deckers and two-families through the mill neighbourhoods, big old houses on Quality Hill,
	// brick and Tudor houses on Oak Hill, bungalows toward the edges; brick blocks downtown
	pawtucket: {
		homes: [['decker', 5], ['two', 4], ['cottage', 2], ['bungalow', 1]], shops: [['block', 5], ['strip', 1]],
		zones: [
			{ at: 'The Pitcher-Goff House', r: 230, homes: [['victorian', 5], ['colonial', 2], ['two', 2]] },
			{ at: 'Shea High', r: 280, homes: [['brick', 4], ['colonial', 2], ['bungalow', 2], ['cape', 1]] },
			{ at: 'The Hope Webbing mill', r: 260, homes: [['decker', 6], ['two', 2]], shops: [['loft', 3], ['block', 2]] },
			{ at: 'The Jenckes Spinning mills', r: 200, homes: [['decker', 6], ['cottage', 2]], shops: [['loft', 3], ['block', 2]] },
			{ at: 'Fire Station No. 4', r: 260, homes: [['two', 5], ['decker', 4]] },
			{ at: 'McCoy Stadium (the old site)', r: 260, homes: [['bungalow', 4], ['two', 3], ['cape', 2]] },
		],
	},
	// Providence: three-deckers on Federal Hill, Smith Hill and the West End; clapboard colonials on College Hill;
	// big painted Victorians on Broadway; small old houses and two-families in Fox Point; stone and glass downtown
	providence: {
		homes: [['decker', 6], ['two', 3], ['cottage', 1]], shops: [['block', 6]],
		zones: [
			{ at: 'Kennedy Plaza', r: 300, shops: [['office', 5], ['block', 3]] },
			{ at: 'Grace Church', r: 170, shops: [['block', 6], ['office', 1]] },
			{ at: 'The Innovation Center', r: 230, homes: [['two', 2], ['decker', 2]], shops: [['loft', 1]] },   // (all lofts: the district's new parks, land.js, took a good many of the sites a loft had room on)
			{ at: 'The Old State House', r: 210, homes: [['colonial', 8], ['victorian', 1]] },
			{ at: 'The Athenaeum', r: 200, homes: [['colonial', 7], ['brick', 2]] },
			{ at: 'Brown University', r: 300, homes: [['colonial', 4], ['victorian', 3], ['brick', 2]] },
			{ at: 'Central Congregational Church', r: 260, homes: [['victorian', 4], ['colonial', 3], ['brick', 2]] },
			{ at: 'Hope High', r: 260, homes: [['victorian', 3], ['colonial', 3], ['two', 2]] },
			{ at: "St. Joseph's Church", r: 250, homes: [['colonial', 3], ['two', 4], ['decker', 2], ['cottage', 2]] },
			{ at: 'Barnaby Castle', r: 210, homes: [['victorian', 7], ['decker', 2]] },
			{ at: 'The fountain in DePasquale Square', r: 200, homes: [['decker', 7], ['two', 3]] },
			{ at: 'The Church of the Holy Ghost', r: 220, homes: [['decker', 7], ['two', 3]] },
			{ at: 'The Cranston Street Armory', r: 250, homes: [['victorian', 4], ['decker', 4], ['two', 2]] },
			{ at: 'Rhode Island Hospital', r: 230, shops: [['office', 2], ['block', 3], ['loft', 2]] },
		],
	},
	// East Providence: capes and ranches over Kent Heights and the east; two-families, cottages and bungalows in
	// Watchemoket by the river; one-storey plazas along the avenues, a few brick blocks by City Hall
	eastprov: {
		homes: [['cape', 4], ['ranch', 3], ['bungalow', 2], ['two', 2]], shops: [['strip', 6], ['block', 1]],
		zones: [
			{ at: "Oddfellows' Hall", r: 330, homes: [['two', 4], ['cottage', 3], ['bungalow', 2], ['victorian', 1], ['decker', 1]], shops: [['block', 3], ['strip', 2]] },
			{ at: 'City Hall', r: 240, homes: [['two', 4], ['bungalow', 3], ['victorian', 1], ['cottage', 2]], shops: [['block', 4], ['strip', 2]] },
			{ at: 'The Kent Heights water tanks', r: 480, homes: [['cape', 5], ['ranch', 5]] },
			{ at: 'Wayland Manor', r: 300, homes: [['victorian', 3], ['colonial', 2], ['decker', 3], ['two', 2]], shops: [['block', 5]] },
			{ at: "Brown's boathouse", r: 220, homes: [['decker', 4], ['two', 3], ['colonial', 2]], shops: [['block', 4]] },
		],
	},
});

/** One of a list of [style, share], by a number 0..1. */
const pickOf = (list, pick) => { let tot = 0; for (const q of list) tot += q[1]; let at = pick * tot; for (const q of list) { at -= q[1]; if (at < 0) return q[0]; } return list[list.length - 1][0]; };
export function styleAt(R, stock, kind, x, z, pick) {
	const what = kind === 'shop' ? 'shops' : 'homes';
	if (!stock) return kind === 'shop' ? 'block' : 'decker';
	// (the nearest zone it is inside that has something to say about this kind; else the town's own mix)
	let best = null, bestD = Infinity;
	for (const zn of stock.zones || []) { if (!zn[what]) continue; const l = R.landmarks.find((q) => q.name === zn.at); if (!l) continue; const d = Math.hypot(x - l.x, z - l.z) / zn.r; if (d < 1 && d < bestD) { best = zn; bestD = d; } }
	return pickOf((best || stock)[what], pick);
}

export function sizeOf(style, r, { downtown = false, tall = 4 } = {}) {
	switch (style) {
		case 'two': return { wide: 7.6 + r() * 1.6, deep: 10.5 + r() * 2.5, floors: 2, gap: 1.6 + r() * 3, back: 0 };
		case 'cottage': return { wide: 6.6 + r() * 1.4, deep: 8.5 + r() * 2, floors: 1, gap: 2 + r() * 3.5, back: 0.5 };
		case 'bungalow': return { wide: 7.6 + r() * 1.6, deep: 10 + r() * 2, floors: 1, gap: 2.5 + r() * 4, back: 1.5 };
		case 'cape': return { wide: 9 + r() * 2, deep: 7 + r() * 1.2, floors: 1, gap: 4 + r() * 6, back: 2.4 + r() * 1.5 };
		case 'ranch': return { wide: 13 + r() * 3, deep: 7.4 + r() * 1.2, floors: 1, gap: 4 + r() * 6, back: 2.4 + r() * 1.5 };
		case 'colonial': return { wide: 9.5 + r() * 2.5, deep: 7.4 + r() * 1.6, floors: 2, gap: 1.2 + r() * 2.6, back: 0 };
		case 'victorian': return { wide: 9.5 + r() * 2, deep: 10.5 + r() * 2.5, floors: 2, gap: 3 + r() * 5, back: 2 + r() * 2 };
		case 'brick': return { wide: 10 + r() * 2.5, deep: 8 + r() * 1.5, floors: 2, gap: 4 + r() * 5, back: 2.4 + r() * 1.5 };
		case 'strip': return { wide: 14 + r() * 10, deep: 10 + r() * 4, floors: 1, gap: 3 + r() * 8, back: 4 };   // (its cars park in front of it)
		case 'office': return { wide: 13 + r() * 9, deep: 11 + r() * 6, floors: 3 + Math.floor(r() * 3) + (downtown ? Math.floor(r() * tall) : 0), gap: 1.6 + r() * 1.5, back: 0 };
		case 'loft': return { wide: 16 + r() * 12, deep: 11 + r() * 5, floors: 3 + Math.floor(r() * 3), gap: 2 + r() * 4, back: 0 };
		case 'block': return { wide: 10 + r() * 9, deep: 10 + r() * 6, floors: 1 + Math.floor(r() * 2) + (downtown ? Math.floor(r() * tall) : 0), gap: 1.6 + r() * (downtown ? 1.5 : 5), back: 0 };
		default: return { wide: 8 + r() * 2.5, deep: 11 + r() * 3, floors: 3, gap: 1.6 + r() * 5, back: 0 };   // (a triple-decker)
	}
}

/** How high its walls are (its roof is above that): what scenery.js throws its shadow by. */
export const tallOf = (b) => b.hy * 2;

// (few faces: there are a thousand porches. A post is two flat faces, seen from the street and from the side; a deck
// is its top, its underside and its front edge)
const post = (S, x, z, y0, h, w = 0.16) => S.pane(x, y0, z - w / 2, w / 2, h).pane(x + (x < 0 ? -w / 2 : w / 2), y0, z, w / 2, h, x < 0 ? -1 : 1, 0);
const deckOf = (S, cx, y, cz, hx, t, hz) => S.plate([[cx - hx, cz - hz], [cx + hx, cz - hz], [cx + hx, cz + hz], [cx - hx, cz + hz]], y + t).plate([[cx - hx, cz - hz], [cx + hx, cz - hz], [cx + hx, cz + hz], [cx - hx, cz + hz]], y, true).pane(cx, y, cz - hz, hx, t);
/** A porch: a deck and its roof on posts, across x0..x1, from the wall at z = zw out to z = zw - deep. */
function porch(S, x0, x1, zw, deep, y, h, { rail = true, roof = true, posts = true, col = TRIM, deck = '#9a968c' } = {}) {
	const cx = (x0 + x1) / 2, hx = (x1 - x0) / 2, cz = zw - deep / 2;
	S.paint(deck); deckOf(S, cx, y, cz, hx, 0.18, deep / 2);
	S.paint(col); if (posts) { post(S, x0 + 0.1, zw - deep + 0.1, y, h); post(S, x1 - 0.1, zw - deep + 0.1, y, h); }
	if (rail) S.pane(cx, y + 0.18, zw - deep + 0.02, hx, 0.75);
	if (roof) deckOf(S, cx, y + h, cz, hx + 0.12, 0.16, deep / 2 + 0.12);
}

/** Draws an ordinary building in its style. -> { door: did it draw a front door } */
export function drawHome(S, b) {
	const hx = b.hx, hz = b.hz, h = b.hy * 2, t = b.tone || 0, t2 = Math.floor(Math.abs(b.x) + Math.abs(b.z)) % 97, roof = ROOFS[(t + t2) % ROOFS.length], door = DOORS[(t * 3 + t2) % DOORS.length];
	const win = { bay: 2.7, floor: h / Math.max(1, Math.round(h / 3.3)) };
	const doorAt = (x, z, w = 0.5, hh = 2.1) => { S.paint(TRIM).pane(x, 0, z - 0.05, w + 0.14, hh + 0.16); S.paint(door).pane(x, 0, z - 0.09, w, hh); };
	switch (b.style) {
		case 'decker': {
			// three flats: the house itself stands back behind its porches; a bay runs up beside them
			const wall = VINYL[(t + t2) % VINYL.length], d = 1.9, px = hx * 0.24, flat = (t + t2) % 3 !== 0;
			S.paint(wall).block(0, 0, d / 2, hx, h, hz - d / 2, win).block((px + hx) / 2, 0, -hz + d / 2 + 0.02, (hx - px) / 2, h, d / 2, { bay: 2.2, floor: win.floor });
			if (flat) { S.paint(TRIM).slab(0, h, 0, hx + 0.3, 0.3, hz + 0.3); S.paint(roof).slab(0, h + 0.3, 0, hx, 0.1, hz); } else { S.paint(roof).hip(0, h, 0, hx, hz, 1.9, 0.55, 0.4); }
			for (let f = 0; f < 3; f++) porch(S, -hx + 0.05, px - 0.1, -hz + d, d - 0.05, f * win.floor + 0.25, win.floor - 0.4, { roof: f === 2, rail: f > 0, posts: false });
			S.paint(TRIM); post(S, -hx + 0.15, -hz + 0.15, 0, h - 0.1); post(S, px - 0.2, -hz + 0.15, 0, h - 0.1);
			doorAt((-hx + px) / 2, -hz + d); return { door: 1 };
		}
		case 'two': {
			const wall = VINYL[(t * 3 + t2) % VINYL.length], d = 1.7, up = hx * 0.75;
			S.paint(wall).block(0, 0, d / 2, hx, h, hz - d / 2, win); S.paint(roof).gable(0, h, 0, hx, hz, up, { along: 'z', over: 0.35, wall });
			S.paint(GLASS).pane(0, h + up * 0.25, -hz + d - 0.03, 0.5, 0.9);
			for (let f = 0; f < 2; f++) porch(S, -hx + 0.05, hx - 0.05, -hz + d, d - 0.05, f * win.floor + 0.25, win.floor - 0.4, { rail: f > 0, roof: f === 1, posts: false });
			S.paint(TRIM); post(S, -hx + 0.15, -hz + 0.15, 0, h - 0.1); post(S, hx - 0.15, -hz + 0.15, 0, h - 0.1);
			doorAt(-hx * 0.45, -hz + d); return { door: 1 };
		}
		case 'cottage': {
			const wall = VINYL[(t * 5 + t2) % VINYL.length], up = hx * 0.95;
			S.paint(wall).block(0, 0, 0, hx, h, hz, win); S.paint(roof).gable(0, h, 0, hx, hz, up, { along: 'z', over: 0.3, wall }); S.paint(GLASS).pane(0, h + up * 0.2, -hz - 0.03, 0.45, 1);
			S.paint(TRIM).slab(-hx * 0.4, 2.5, -hz - 0.5, 0.9, 0.12, 0.5); S.paint('#8c4a3a').slab(hx * 0.3, h + up * 0.5, hz * 0.2, 0.3, up * 0.6 + 0.7, 0.3);
			doorAt(-hx * 0.4, -hz); return { door: 1 };
		}
		case 'bungalow': {
			// a broad front gable, drawn forward over the porch
			const wall = VINYL[(t * 7 + t2) % VINYL.length], d = 2.1, up = hx * 0.62;
			S.paint(wall).block(0, 0, d / 2, hx, h, hz - d / 2, win); S.paint(roof).gable(0, h, 0, hx, hz, up, { along: 'z', over: 0.5, wall });
			S.paint('#9a968c').slab(0, 0, -hz + d / 2, hx, 0.3, d / 2); S.paint(TRIM); for (const sx of [-1, 1]) post(S, sx * (hx - 0.3), -hz + 0.3, 0.3, h - 0.3, 0.44); S.pane(0, 0.3, -hz + 0.06, hx - 0.5, 0.7);
			S.paint('#8c4a3a').slab(hx * 0.5, h, hz * 0.3, 0.35, up * 0.5 + 0.9, 0.35);
			doorAt(0, -hz + d); return { door: 1 };
		}
		case 'cape': {
			const wall = [...VINYL, '#8a7a66', '#a9b3a0'][(t * 3 + t2) % 10], up = hz * 0.95;
			S.paint(wall).block(0, 0, 0, hx, h, hz, { bay: 2.6, floor: h }); S.paint(roof).gable(0, h, 0, hx, hz, up, { along: 'x', over: 0.3, wall });
			if ((t + t2) % 2) for (const sx of [-1, 1]) { S.paint(wall).slab(sx * hx * 0.5, h + up * 0.3, -hz * 0.55, 0.7, 1.1, 0.5); S.paint(GLASS).pane(sx * hx * 0.5, h + up * 0.3 + 0.15, -hz * 0.55 - 0.52, 0.42, 0.75); S.paint(roof).gable(sx * hx * 0.5, h + up * 0.3 + 1.1, -hz * 0.55, 0.7, 0.5, 0.5, { along: 'z', over: 0.12, wall }); }
			S.paint('#8c4a3a').slab(hx * ((t % 3) - 1) * 0.5, h + up * 0.6, 0, 0.4, up * 0.4 + 0.9, 0.4); S.paint('#9a968c').slab(0, 0, -hz - 0.4, 0.8, 0.2, 0.4);
			doorAt(0, -hz); return { door: 1 };
		}
		case 'ranch': {
			const wall = [...VINYL, '#b0745a', '#a9b3a0'][(t * 7 + t2) % 10], g = t % 2 ? 1 : -1;
			S.paint(wall).block(0, 0, 0, hx, h, hz, { bay: 3.2, floor: h }); S.paint(roof).hip(0, h, 0, hx, hz, 1.7, 0.8, 0.5);
			S.paint('#e9e6dc').pane(g * (hx - 1.7), 0, -hz - 0.04, 1.35, 2.1); S.paint(GLASS).pane(-g * hx * 0.45, 0.8, -hz - 0.04, 1.3, 1.4);
			S.paint('#8c4a3a').slab(-g * hx * 0.2, h, hz * 0.3, 0.5, 2.2, 0.35); S.paint('#9a968c').slab(-g * 0.4, 0, -hz - 0.45, 0.7, 0.16, 0.45);
			doorAt(-g * 0.4, -hz); return { door: 1 };
		}
		case 'colonial': {
			const wall = OLD[(t * 3 + t2) % OLD.length], up = hz * 0.78, gambrel = (t + t2) % 5 === 0;
			S.paint(wall).block(0, 0, 0, hx, h, hz, { bay: 2.3, floor: win.floor });
			if (gambrel) { S.paint(roof).taper(0, h, 0, hx + 0.25, hz + 0.25, up * 0.6, hx + 0.25, hz * 0.55).gable(0, h + up * 0.6, 0, hx, hz * 0.55, up * 0.4, { along: 'x', over: 0.25, wall }); } else S.paint(roof).gable(0, h, 0, hx, hz, up, { along: 'x', over: 0.3, wall });
			S.paint('#8c4a3a'); if ((t + t2) % 2) S.slab(0, h + up * 0.5, 0, 0.65, up * 0.5 + 1.1, 0.65); else for (const sx of [-1, 1]) S.slab(sx * (hx - 0.6), h, 0, 0.4, up * 0.45 + 1.2, 0.5);
			S.paint(TRIM).pane(0, 0, -hz - 0.08, 0.95, 2.75).gable(0, 2.75, -hz - 0.1, 0.95, 0.1, 0.45, { along: 'z', over: 0.1, wall: TRIM }); S.paint(door).pane(0, 0, -hz - 0.14, 0.5, 2.15); S.paint('#8f8a80').slab(0, 0, -hz - 0.5, 0.9, 0.3, 0.4);
			return { door: 1 };
		}
		case 'victorian': {
			const wall = PAINTED[(t * 3 + t2) % PAINTED.length], trim = (t + t2) % 3 ? TRIM : '#e6dcc0', d = 1.9, up = hz * 0.55, side = t % 2 ? 1 : -1, bx = side * hx * 0.45;
			S.paint(wall).block(0, 0, d / 2, hx, h, hz - d / 2, win); S.paint(roof).gable(0, h, d / 2, hx, hz - d / 2, up, { along: 'x', over: 0.35, wall });
			S.paint(wall).block(bx, 0, -hz + d / 2 + 0.02, hx * 0.42, h, d / 2, { bay: 1.9, floor: win.floor }); S.paint(roof).gable(bx, h, -hz * 0.35, hx * 0.42, hz * 0.65, up * 0.95, { along: 'z', over: 0.3, wall }); S.paint(trim).pane(bx, h + up * 0.2, -hz - 0.04, 0.4, 0.8);
			S.paint(wall).cyl(-side * (hx - 1.2), 0, -hz + 1.25, 1.2, h + 1.2, 6, 1.2, { bay: 1.3, floor: win.floor }); S.paint(roof).cone(-side * (hx - 1.2), h + 1.2, -hz + 1.25, 1.5, 2.6, 6);
			porch(S, Math.min(-side * (hx - 2.4), bx - side * hx * 0.42), Math.max(-side * (hx - 2.4), bx - side * hx * 0.42), -hz + d, d - 0.1, 0.3, 2.7, { col: trim });
			doorAt(-side * hx * 0.15, -hz + d); return { door: 1 };
		}
		case 'brick': {
			const tudor = (t + t2) % 3 === 0, wall = tudor ? '#e6dcc0' : BRICKS[(t + t2) % 4], up = hz * 0.9, side = t % 2 ? 1 : -1;
			S.paint(tudor ? BRICKS[t % 4] : wall).block(0, 0, 0, hx, h / 2, hz, { bay: 2.6, floor: h / 2 }); S.paint(wall).block(0, h / 2, 0, hx, h / 2, hz, { bay: 2.6, floor: h / 2 }); S.paint('#4a4d52').gable(0, h, 0, hx, hz, up, { along: 'x', over: 0.3, wall });
			S.paint(wall).block(side * hx * 0.5, 0, -hz - 0.5, hx * 0.3, h * 0.8, 0.5, { bay: 2, floor: h * 0.4 }); S.paint('#4a4d52').gable(side * hx * 0.5, h * 0.8, -hz * 0.5, hx * 0.3, hz * 0.5 + 0.5, hx * 0.36, { along: 'z', over: 0.2, wall });
			if (tudor) { S.paint('#4a3a30'); for (const dx of [-0.6, 0, 0.6]) S.pane(side * hx * 0.5 + dx * hx * 0.4, h / 2, -hz - 1.03, 0.07, h * 0.3); S.pane(side * hx * 0.5, h / 2, -hz - 1.03, hx * 0.3, 0.12); }
			S.paint('#8c4a3a').slab(-side * (hx - 0.5), h, 0, 0.5, up * 0.5 + 1.4, 0.6);
			doorAt(-side * hx * 0.2, -hz, 0.5, 2.1); return { door: 1 };
		}
		case 'strip': {
			// a plaza: plain walls, a deep sign band along the top of the front, glass under it, a walk in front
			const wall = ['#d9d2c0', '#c9c2b0', '#b9b5aa', '#e2dccb', '#cdb383', '#b0745a'][(t + t2) % 6], band = ['#8a2f2a', '#2e5f8a', '#3d6f4a', '#4a4d52', '#b98a3a', '#6b4a6a'][(t * 5 + t2) % 6];
			S.paint(wall).slab(0, 0, 0, hx, h, hz); S.paint('#3b3f46').slab(0, h, 0, hx - 0.2, 0.12, hz - 0.2);
			S.paint(GLASS).pane(0, 0.3, -hz - 0.04, hx - 0.5, 2.5); S.show(-hx + 0.5, hx - 0.5, 0.3, 2.8, 0.06, { units: 2 }); S.paint(band).slab(0, 2.9, -hz - 0.3, hx + 0.1, h - 2.4, 0.34); S.paint('#d8dce2'); const n = Math.max(2, Math.round(hx / 2.6)); for (let i = 0; i <= n; i++) S.pane(-hx + 0.3 + i * (hx * 2 - 0.6) / n, 0, -hz - 0.08, 0.08, 2.9);
			return { door: 0 };
		}
		case 'office': {
			const glass = (t + t2) % 3 === 0, wall = glass ? GLASSY[(t + t2) % GLASSY.length] : STONE[(t * 3 + t2) % STONE.length];
			S.paint(glass ? '#3c4046' : wall).block(0, 0, 0, hx, 4.4, hz, { bay: 3.2, floor: 4.4 }); S.paint(wall).block(0, 4.4, 0, hx, h - 4.4, hz, { bay: glass ? 1.7 : 2.4, floor: 3.3 });
			S.paint(glass ? '#c9ced4' : '#e2dccb').slab(0, h, 0, hx + (glass ? 0.05 : 0.35), glass ? 0.3 : 0.7, hz + (glass ? 0.05 : 0.35)); S.paint('#7b8087').slab(hx * 0.2, h + (glass ? 0.3 : 0.7), 0, hx * 0.35, 1.5, hz * 0.4);
			S.paint(GLASS).pane(0, 0.2, -hz - 0.04, hx * 0.5, 3.4); return { door: 0 };
		}
		case 'loft': {
			const wall = BRICKS[(t * 5 + t2) % BRICKS.length];
			S.paint(wall).block(0, 0, 0, hx, h, hz, { bay: 2.2, floor: h / Math.max(1, Math.round(h / 4)) }); S.paint('#d6ccb0').slab(0, h, 0, hx + 0.2, 0.35, hz + 0.2); S.paint('#3b3f46').slab(0, h + 0.35, 0, hx - 0.3, 0.1, hz - 0.3);
			if ((t + t2) % 2) { S.paint(wall).block(hx * 0.6, h, 0, 1.8, 3.4, 1.8, { bay: 3.6, floor: 3.4 }); S.paint('#4a4d52').hip(hx * 0.6, h + 3.4, 0, 1.8, 1.8, 1.4, 0, 0.2); } else { S.paint('#6b4a32').cyl(-hx * 0.5, h + 1.2, hz * 0.3, 1.3, 2.2, 8); S.paint('#3b3f46').cone(-hx * 0.5, h + 3.4, hz * 0.3, 1.4, 0.7, 8); for (const [dx, dz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) post(S, -hx * 0.5 + dx * 0.9, hz * 0.3 + dz * 0.9, h + 0.35, 0.9, 0.12); }
			doorAt(0, -hz, 0.7, 2.4); return { door: 1 };
		}
		default: return null;   // ('block', or a building with no style: scenery.js draws it as it always has)
	}
}
