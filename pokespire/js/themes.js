// pokespire/js/themes.js — HOW EACH REGION LOOKS (owner, 2026-12-13: "I want each region to look meaningfully different in
// a flavorful & canonically correct way"). View only: nothing here changes a run. For each canon region: its colours and
// trim, the place each of its maps crosses on the way to that Gym (Kanto: Viridian Forest, Mt. Moon, the S.S. Anne's
// harbour...), the kind of land that is (its backdrop in a fight and behind the map), its Gym towns where they lie on
// the region's own map, and its badges (the real badge art where the game has it). A random region gets a theme made from
// its name. Pure: every function returns strings.

import { BADGES } from './campaigns.js';

// ---------------------------------------------------------------- the canon regions
// stops: [the place this map crosses, its land] x 8, then the League. towns: [x, y] on the region's map (0-100, north up).
const T = (place, land) => ({ place, land });
export const REGIONS = {
	kanto: {
		motto: 'The first journey', pal: ['#7a1420', '#d63a3a', '#f4e9d8', '#ffd36b'], sea: '#2b5fa8', land: '#6fae5a',
		stops: [T('Viridian Forest', 'forest'), T('Mt. Moon', 'cave'), T('Vermilion Harbor', 'coast'), T('Celadon City', 'city'), T('Safari Zone', 'meadow'), T('Silph Co.', 'citynight'), T('Cinnabar Island', 'volcano'), T('Viridian City', 'mountain'), T('Indigo Plateau', 'league')],
		towns: [[24, 24], [62, 18], [60, 62], [42, 40], [52, 86], [60, 40], [20, 94], [24, 60], [8, 16]],
		shape: ['M6 10 L30 6 L70 8 L88 14 L92 40 L84 60 L70 70 L62 90 L44 92 L36 70 L16 72 L8 50Z', 'M14 88 L26 88 L26 98 L14 98Z'],
		badgeArt: 'kanto',
	},
	johto: {
		motto: 'Gold leaves and old towers', pal: ['#5a3a10', '#c9962b', '#f6ecd0', '#e8e8f0'], sea: '#33609a', land: '#b8a24a',
		stops: [T('Sprout Tower', 'autumn'), T('Union Cave', 'cave'), T('Ilex Forest', 'forest'), T('The Burned Tower', 'autumn'), T('The Whirl Islands', 'sea'), T('Olivine Lighthouse', 'coast'), T('The Lake of Rage', 'marsh'), T('The Ice Path', 'snow'), T('Indigo Plateau', 'league')],
		towns: [[68, 34], [48, 84], [36, 58], [42, 26], [8, 64], [20, 42], [74, 22], [92, 32], [98, 62]],
		shape: ['M14 30 L30 14 L60 10 L96 18 L98 70 L80 74 L62 92 L40 92 L30 70 L16 60Z', 'M2 56 L12 56 L12 72 L2 72Z'],
		badgeArt: 'johto',
	},
	hoenn: {
		motto: 'Land, sea and sky', pal: ['#0c4a4a', '#1fa38a', '#e8f6ee', '#ff7a4a'], sea: '#1f6fb8', land: '#5fb86a',
		stops: [T('Petalburg Woods', 'forest'), T('Granite Cave', 'cave'), T('Mauville City', 'city'), T('Mt. Chimney', 'volcano'), T('Route 102', 'meadow'), T('Route 119', 'rainforest'), T('Mossdeep Sea', 'sea'), T('The Cave of Origin', 'sea'), T('Ever Grande City', 'league')],
		towns: [[10, 48], [16, 90], [40, 52], [30, 34], [12, 68], [58, 22], [90, 40], [76, 58], [96, 74]],
		shape: ['M4 30 L24 14 L52 10 L66 18 L62 40 L52 60 L40 70 L22 80 L8 74Z', 'M10 86 L22 86 L22 96 L10 96Z', 'M84 34 L96 34 L96 46 L84 46Z', 'M70 52 L82 52 L82 64 L70 64Z', 'M90 68 L100 68 L100 80 L90 80Z'],
		badgeArt: 'hoenn',
	},
	sinnoh: {
		motto: 'Under Mt. Coronet', pal: ['#1c2c5a', '#4a78c8', '#eef2fa', '#c8d4e8'], sea: '#2a5a9a', land: '#6a9a78',
		stops: [T('Oreburgh Mine', 'cave'), T('Eterna Forest', 'forest'), T('Mt. Coronet', 'mountain'), T('The Great Marsh', 'marsh'), T('The Lost Tower', 'graveyard'), T('Iron Island', 'coast'), T('Route 217', 'snow'), T('Vista Lighthouse', 'coast'), T('The Pokémon League', 'league')],
		towns: [[30, 74], [30, 34], [72, 48], [68, 80], [52, 62], [8, 58], [44, 6], [92, 72], [90, 40]],
		shape: ['M12 40 L30 20 L40 2 L52 4 L60 24 L88 30 L98 60 L90 84 L60 90 L30 86 L14 70Z', 'M2 52 L10 52 L10 64 L2 64Z'],
		badgeArt: 'sinnoh',
	},
	unova: {
		motto: 'Steel bridges and bright lights', pal: ['#16181c', '#4a5568', '#f2f4f6', '#3ab0ff'], sea: '#2f5a8a', land: '#7a9a6a',
		stops: [T('The Dreamyard', 'meadow'), T('Wellspring Cave', 'cave'), T('Skyarrow Bridge', 'city'), T('The Desert Resort', 'desert'), T('The Driftveil Drawbridge', 'coast'), T('Chargestone Cave', 'cave'), T('Twist Mountain', 'snow'), T('The Tubeline Bridge', 'citynight'), T('Victory Road', 'league')],
		towns: [[72, 72], [58, 82], [46, 92], [46, 62], [28, 62], [20, 40], [32, 18], [62, 22], [78, 10]],
		shape: ['M14 30 L30 8 L70 4 L88 14 L90 60 L80 80 L56 96 L36 96 L22 76 L12 56Z'],
	},
	kalos: {
		motto: 'Beauty, in three colours', pal: ['#1a2a6a', '#3f6fd8', '#fbf4e6', '#e8b84a'], sea: '#3a6ab0', land: '#8ab86a',
		stops: [T('Santalune Forest', 'forest'), T('Glittering Cave', 'cave'), T('The Tower of Mastery', 'coast'), T('Azure Bay', 'coast'), T('Lumiose City', 'citynight'), T('Route 14', 'marsh'), T('Frost Cavern', 'snow'), T('Winding Woods', 'snow'), T('The Pokémon League', 'castle')],
		towns: [[52, 72], [16, 62], [28, 30], [56, 22], [52, 50], [72, 30], [88, 52], [72, 86], [72, 64]],
		shape: ['M50 4 L64 22 L92 30 L96 56 L80 70 L80 94 L56 88 L40 96 L26 76 L6 66 L14 40 L30 22Z'],
	},
	alola: {
		motto: 'Four islands under the sun', pal: ['#0a4a5a', '#18a8b8', '#fff6e0', '#ff8a3a'], sea: '#18a0c8', land: '#6cc86a',
		stops: [T('Verdant Cavern', 'cave'), T('Iki Town', 'tropical'), T('Brooklet Hill', 'tropical'), T('Wela Volcano Park', 'volcano'), T('Lush Jungle', 'rainforest'), T('The Ruins of Life', 'coast'), T('Mount Hokulani', 'mountain'), T('The Abandoned Megamart', 'graveyard'), T('Mount Lanakila', 'snow')],
		towns: [[16, 30], [24, 20], [54, 20], [62, 12], [66, 26], [54, 34], [78, 62], [70, 76], [84, 70]],
		shape: ['M8 16 L28 10 L32 30 L16 38Z', 'M46 8 L70 6 L74 30 L52 40Z', 'M62 54 L92 56 L90 84 L66 86Z', 'M14 62 L36 58 L40 82 L20 88Z'],
	},
	galar: {
		motto: 'Stadium lights', pal: ['#3a0f4a', '#8a2be2', '#f6eefc', '#e8364a'], sea: '#3a5a9a', land: '#7ab068',
		stops: [T('Turffield', 'meadow'), T('Hulbury', 'coast'), T('Motostoke', 'city'), T('Route 6', 'desert'), T('Glimwood Tangle', 'forest'), T('Circhester', 'snow'), T('Spikemuth', 'citynight'), T('Hammerlocke', 'castle'), T('Wyndon Stadium', 'league')],
		towns: [[30, 80], [66, 78], [48, 70], [22, 50], [16, 40], [68, 34], [88, 40], [48, 46], [48, 10]],
		shape: ['M38 2 L60 2 L72 20 L94 34 L88 50 L70 56 L76 84 L56 98 L36 96 L22 84 L28 62 L8 48 L16 30 L34 22Z'],
	},
	paldea: {
		motto: 'A treasure hunt', pal: ['#5a1410', '#d8442a', '#fbf0dc', '#7a3ad8'], sea: '#2f72b0', land: '#9ab85a',
		stops: [T('The Cortondo olive groves', 'meadow'), T('Artazon', 'meadow'), T('Levincia', 'citynight'), T('The Asado Desert', 'desert'), T('Medali', 'city'), T('Montenevera', 'snow'), T('Alfornada', 'mountain'), T('Glaseado Mountain', 'snow'), T('The Pokémon League', 'castle')],
		towns: [[38, 72], [66, 68], [86, 48], [20, 44], [36, 36], [60, 16], [20, 90], [52, 24], [40, 60]],
		shape: ['M30 8 L60 4 L84 18 L96 44 L90 70 L70 90 L44 96 L20 96 L8 72 L6 44 L14 22Z'], crater: [50, 48],
	},
};

/** The badge files the game has (overworld/fx/badges/<region>_<name>.png). */
export function badgeArt(campaign, i) {
	const Rg = REGIONS[campaign], b = (BADGES[campaign] || [])[i];
	return Rg && Rg.badgeArt && b ? `/overworld/fx/badges/${Rg.badgeArt}_${b.replace(/ Badge$/, '').toLowerCase()}.png` : null;
}
/** Alola's "badges" are Z-Crystals: drawn as a crystal. */
export const isCrystal = (campaign) => campaign === 'alola';

// ---------------------------------------------------------------- a random region's theme, from its name
const LANDS = ['forest', 'meadow', 'coast', 'cave', 'city', 'desert', 'marsh', 'mountain', 'snow', 'volcano', 'rainforest', 'tropical', 'autumn', 'sea', 'graveyard'];
const PALS = [['#3a1a5a', '#8a4ad8', '#f4ecfc', '#ffd36b'], ['#0f3a2a', '#2fa86a', '#eafaf0', '#ffb347'], ['#4a1a10', '#d8602a', '#fcf0e0', '#4ac8d8'], ['#10304a', '#2a8ad8', '#eaf4fc', '#ff6a8a'],
	['#4a3a10', '#c8a02a', '#fcf6e0', '#d84a6a'], ['#2a2a3a', '#6a7a9a', '#f0f2f8', '#6affc8'], ['#4a1030', '#d83a8a', '#fcecf4', '#6ad8ff']];
function hash(s) { let h = 2166136261; for (const ch of String(s)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rnd(seed) { let s = hash(seed); return () => { let t = (s = (s + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const f1 = (n) => Math.round(n * 10) / 10;
function randomRegion(name, towns) {
	const r = rnd(name), pal = PALS[Math.floor(r() * PALS.length)];
	const lands = LANDS.slice().sort(() => r() - 0.5);
	const stops = (towns || []).map((t, i) => T('The road to ' + t, lands[i % lands.length]));
	stops.push(T('The Pokémon League', 'league'));
	// a coastline: a ring of points around the middle, and the Gym towns along a path from south to north
	const pts = []; for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, rad = 34 + r() * 14; pts.push([f1(50 + Math.cos(a) * rad), f1(50 + Math.sin(a) * rad * 0.95)]); }
	const n = stops.length;
	return { motto: 'An unknown region', pal, sea: '#2f62a8', land: ['#6fae5a', '#b8a24a', '#7ab068', '#9ab85a'][Math.floor(r() * 4)], stops,
		towns: stops.map((_, i) => [f1(30 + r() * 40), f1(84 - (i / Math.max(1, n - 1)) * 68)]), shape: ['M' + pts.map((p) => p.join(' ')).join(' L') + 'Z'], random: true };
}
/** The theme of the region a view shows (viewRun's region and campaign). */
export function themeOf(v) {
	if (!v || !v.region) return REGIONS.kanto;
	return (v.campaign && REGIONS[v.campaign]) || randomRegion(v.region.name, v.region.towns);
}
/** Where the run is now: { place, land } (a Gym, the Elite Four and the Champion are fought indoors). A campaign since
 *  rules 32 crosses its region's real places (viewRun's place); an older run and a random region have the map's one stop. */
export function stopOf(v) {
	const th = themeOf(v), s = v.place ? { place: v.place.name, land: v.place.land } : th.stops[Math.min(v.act || 0, th.stops.length - 1)] || T('', 'meadow');
	const t = v.fight && v.fight.type;
	if (t === 'gym' || t === 'e4' || t === 'champion') return { place: s.place, land: 'arena' };
	return s;
}

// ---------------------------------------------------------------- the backdrops (a land, drawn)
// sky top, sky bottom, far, ground top, ground bottom, platform
const LAND = {
	forest: ['#7fd0e8', '#d8f4d0', '#2f7a3c', '#3f9a4a', '#256a30', '#8ad06a'], cave: ['#1a1626', '#3a2f4a', '#2a2238', '#4a3f5a', '#2a2234', '#7a6a9a'],
	sea: ['#4aa8e8', '#c8ecff', '#2f7ac8', '#2a78c8', '#134a8a', '#bfe6ff'], coast: ['#6ac0f0', '#fdf0d0', '#2f86c8', '#e8d49a', '#c8aa6a', '#f4e4b0'],
	city: ['#8ac8f0', '#e8f0f8', '#5a6a80', '#8a8f9a', '#5a5f6a', '#c8ccd4'], citynight: ['#0c1030', '#3a2a5a', '#161a3a', '#2a2c40', '#161828', '#6a6ea0'],
	volcano: ['#3a0c08', '#e8602a', '#4a1a10', '#5a3020', '#2a1410', '#c86a3a'], snow: ['#a8c8e8', '#f4faff', '#c8d8e8', '#f0f6fc', '#c0d0e0', '#ffffff'],
	desert: ['#f0b860', '#fde8b0', '#d8a050', '#e8c070', '#c89a4a', '#f8dc98'], meadow: ['#6ac0f4', '#e4f8d8', '#5aa850', '#6ac05a', '#3f8a3c', '#a8e080'],
	marsh: ['#5a7a70', '#b8c8a8', '#3a5a48', '#4a6a50', '#2a4a38', '#8aa880'], mountain: ['#6aa0e0', '#e0ecf8', '#6a7a90', '#8a8a7a', '#5a5a50', '#b8b8a8'],
	autumn: ['#f0a860', '#fde4b8', '#c8502a', '#c88a3a', '#8a5a20', '#f0c070'], rainforest: ['#4aa890', '#c8f0c0', '#1a6a3a', '#2a8a4a', '#144a2a', '#6ac870'],
	tropical: ['#3ab8f0', '#fff0c0', '#18a8b8', '#f4dc98', '#d8b870', '#fff0c0'], graveyard: ['#1a1430', '#4a3a6a', '#2a2244', '#3a3450', '#1e1a2e', '#6a6090'],
	castle: ['#4a5a9a', '#d8d0e8', '#5a5a78', '#7a7488', '#4a4458', '#b0a8c0'], league: ['#1a1440', '#6a4aa8', '#2a2058', '#4a3a78', '#2a2048', '#c8a84a'],
	arena: ['#1c1c2c', '#3a3a58', '#2a2a40', '#5a5a70', '#3a3a4c', '#c8c8d8'],
};
const W = 400, H = 200, G = 128;   // (the ground line)
const many = (n, fn) => { let s = ''; for (let i = 0; i < n; i++) s += fn(i); return s; };
const tree = (x, y, s, col) => `<path d="M${f1(x)} ${f1(y - s * 2.2)} L${f1(x + s * 0.8)} ${f1(y - s * 0.4)} H${f1(x + s * 0.2)} V${f1(y)} H${f1(x - s * 0.2)} V${f1(y - s * 0.4)} H${f1(x - s * 0.8)}Z" fill="${col}"/>`;
const round = (x, y, s, col) => `<circle cx="${f1(x)}" cy="${f1(y - s * 1.2)}" r="${f1(s)}" fill="${col}"/><rect x="${f1(x - s * 0.15)}" y="${f1(y - s * 0.6)}" width="${f1(s * 0.3)}" height="${f1(s * 0.6)}" fill="#5a3a20"/>`;
const hills = (r, y, amp, col, op = 1) => { let d = `M0 ${H}`; for (let x = 0; x <= W; x += 40) d += ` L${x} ${f1(y - r() * amp)}`; return `<path d="${d} L${W} ${H}Z" fill="${col}" opacity="${op}"/>`; };
const peaks = (r, y, amp, col, cap) => many(5, (i) => { const x = i * 100 - 20 + r() * 40, h = amp * (0.6 + r() * 0.6); return `<path d="M${f1(x - h)} ${y} L${f1(x)} ${f1(y - h)} L${f1(x + h)} ${y}Z" fill="${col}"/>` + (cap ? `<path d="M${f1(x - h * 0.28)} ${f1(y - h * 0.72)} L${f1(x)} ${f1(y - h)} L${f1(x + h * 0.28)} ${f1(y - h * 0.72)} L${f1(x + h * 0.1)} ${f1(y - h * 0.62)} L${f1(x - h * 0.08)} ${f1(y - h * 0.7)}Z" fill="${cap}"/>` : ''); });
const skyline = (r, y, col, lit) => many(16, (i) => { const x = i * 26 - 6, w = 18 + r() * 10, h = 24 + r() * 60; return `<rect x="${f1(x)}" y="${f1(y - h)}" width="${f1(w)}" height="${f1(h)}" fill="${col}"/>` + many(Math.floor(h / 12), (k) => (r() < 0.6 ? `<rect x="${f1(x + 3 + (k % 2) * (w - 10))}" y="${f1(y - h + 5 + k * 10)}" width="4" height="5" fill="${lit}" opacity="${f1(0.5 + r() * 0.5)}"/>` : '')); });
const sun = (x, y, s, col) => `<circle cx="${x}" cy="${y}" r="${s * 1.8}" fill="${col}" opacity=".25"/><circle cx="${x}" cy="${y}" r="${s}" fill="${col}"/>`;
const cloud = (x, y, s) => `<g fill="#fff" opacity=".85"><ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(s * 2)}" ry="${f1(s * 0.7)}"/><ellipse cx="${f1(x - s * 0.6)}" cy="${f1(y - s * 0.5)}" rx="${f1(s)}" ry="${f1(s * 0.7)}"/><ellipse cx="${f1(x + s * 0.5)}" cy="${f1(y - s * 0.6)}" rx="${f1(s * 0.9)}" ry="${f1(s * 0.7)}"/></g>`;
const dots = (r, n, col, y0, y1, s = 1.4) => many(n, () => `<circle cx="${f1(r() * W)}" cy="${f1(y0 + r() * (y1 - y0))}" r="${f1(0.5 + r() * s)}" fill="${col}" opacity="${f1(0.4 + r() * 0.6)}"/>`);
const palm = (x, y, s) => `<path d="M${x} ${y} q${s * 0.3} ${-s} ${s * 0.1} ${-s * 2}" fill="none" stroke="#6a4a2a" stroke-width="${f1(s * 0.22)}"/>` + many(5, (i) => `<path d="M${f1(x + s * 0.1)} ${f1(y - s * 2)} q${f1((i - 2) * s * 0.7)} ${f1(-s * 0.6)} ${f1((i - 2) * s * 1.1)} ${f1(s * 0.3)}" fill="none" stroke="#2a9a4a" stroke-width="${f1(s * 0.22)}" stroke-linecap="round"/>`);
const SCENE = {
	forest: (r, c) => `<rect y="${G - 22}" width="${W}" height="30" fill="#1f5a2c"/>` + many(14, (i) => tree(i * 30 + r() * 14, G + 2, 20 + r() * 12, '#256a34')) + many(10, (i) => tree(i * 42 + r() * 20, G + 10, 28 + r() * 14, c[2])),
	meadow: (r, c) => cloud(70 + r() * 40, 30, 14) + cloud(280 + r() * 60, 44, 11) + hills(r, G - 4, 26, c[2], 0.8) + many(6, (i) => round(30 + i * 68 + r() * 20, G + 4, 9 + r() * 5, '#3f9a4a')),
	cave: (r, c) => many(12, (i) => { const x = i * 36 + r() * 16, h = 20 + r() * 50; return `<path d="M${f1(x - 9)} 0 L${f1(x)} ${f1(h)} L${f1(x + 9)} 0Z" fill="${c[2]}"/>`; }) + many(9, () => { const x = r() * W, y = 60 + r() * 70; return `<path d="M${f1(x)} ${f1(y - 7)} l4 7 l-4 7 l-4 -7Z" fill="#9ad8ff" opacity=".7"/>`; }) + hills(r, G, 10, c[2]),
	sea: (r, c) => sun(300 + r() * 50, 40, 16, '#fff6c0') + cloud(90, 36, 12) + `<rect y="${G - 30}" width="${W}" height="40" fill="${c[2]}"/>` + many(10, () => `<path d="M${f1(r() * W)} ${f1(G - 26 + r() * 30)} h${f1(14 + r() * 20)}" stroke="#fff" stroke-width="1.6" opacity=".6"/>`),
	coast: (r, c) => sun(320, 36, 14, '#fff6c0') + `<rect y="${G - 34}" width="${W}" height="40" fill="${c[2]}"/>` + `<path d="M0 ${G - 60} L50 ${G - 70} L90 ${G - 40} L110 ${G} H0Z" fill="#8a7a5a"/><rect x="26" y="${G - 112}" width="14" height="46" fill="#f4f4f4"/><path d="M22 ${G - 112} h22 l-11 -12Z" fill="#d83a3a"/><rect x="26" y="${G - 96}" width="14" height="8" fill="#d83a3a"/>` + cloud(200 + r() * 60, 40, 11),
	city: (r, c) => cloud(80, 30, 12) + skyline(r, G + 2, c[2], '#fff6c0'),
	citynight: (r, c) => dots(r, 40, '#fff', 0, 70, 1) + skyline(r, G + 2, c[2], ['#ffe86a', '#6affea', '#ff6ad8'][Math.floor(r() * 3)]),
	volcano: (r, c) => `<path d="M90 ${G} L170 34 L196 34 L300 ${G}Z" fill="${c[2]}"/><path d="M170 34 L196 34 L204 60 L186 52 L176 70 L164 50Z" fill="#ff8a2a"/><ellipse cx="183" cy="30" rx="40" ry="16" fill="#ffb347" opacity=".35"/>` + dots(r, 30, '#ffd36b', 0, 110, 1.6),
	snow: (r, c) => peaks(r, G + 2, 70, '#9ab0c8', '#fff') + many(8, (i) => tree(20 + i * 50 + r() * 20, G + 6, 16 + r() * 8, '#4a7a6a')) + dots(r, 60, '#fff', 0, H, 1.6),
	desert: (r, c) => sun(310, 40, 18, '#fff2b0') + hills(r, G - 6, 30, c[2], 0.9) + many(4, (i) => { const x = 50 + i * 90 + r() * 30; return `<path d="M${f1(x)} ${G + 6} v-26 M${f1(x)} ${G - 8} h-8 v-10 M${f1(x)} ${G - 12} h8 v-8" fill="none" stroke="#4a8a4a" stroke-width="5" stroke-linecap="round"/>`; }),
	marsh: (r, c) => hills(r, G - 8, 18, c[2], 0.7) + `<rect y="${G - 6}" width="${W}" height="80" fill="#3a5a58" opacity=".7"/>` + many(26, () => { const x = r() * W; return `<path d="M${f1(x)} ${G + 20} q${f1(-3 + r() * 6)} -18 0 ${f1(-26 - r() * 16)}" fill="none" stroke="#6a8a4a" stroke-width="2"/>`; }) + many(4, (i) => `<ellipse cx="${f1(40 + i * 100 + r() * 30)}" cy="${f1(G - 14 + r() * 10)}" rx="60" ry="7" fill="#fff" opacity=".18"/>`),
	mountain: (r, c) => cloud(60, 34, 12) + peaks(r, G + 2, 86, c[2], '#f4f8fc'),
	autumn: (r, c) => `<g transform="translate(${f1(250 + r() * 60)} ${G - 78})">${many(4, (i) => `<path d="M${-26 + i * 4} ${i * 20 + 14} h${52 - i * 8} l8 8 h${-68 + i * 8}Z" fill="#5a2a1a"/><rect x="${-18 + i * 3}" y="${i * 20 + 22}" width="${36 - i * 6}" height="12" fill="#c8a070"/>`)}</g>` + many(9, (i) => round(10 + i * 46 + r() * 18, G + 6, 12 + r() * 7, ['#e8602a', '#f0a02a', '#c83a2a'][i % 3])),
	rainforest: (r, c) => many(9, (i) => round(i * 48 + r() * 20, G + 4, 22 + r() * 10, '#1a6a3a')) + many(12, () => { const x = r() * W; return `<path d="M${f1(x)} 0 q${f1(-6 + r() * 12)} 30 0 ${f1(40 + r() * 50)}" fill="none" stroke="#2a8a4a" stroke-width="2.4"/>`; }) + many(7, (i) => `<path d="M${i * 62 + r() * 20} ${G + 14} q14 -40 40 -34 q-10 14 -40 34Z" fill="#2aa85a"/>`),
	tropical: (r, c) => sun(70, 38, 18, '#fff2b0') + `<rect y="${G - 30}" width="${W}" height="36" fill="${c[2]}"/>` + palm(310 + r() * 30, G + 10, 20) + palm(40 + r() * 20, G + 12, 16) + cloud(220, 34, 10),
	graveyard: (r, c) => `<circle cx="${f1(300 + r() * 40)}" cy="40" r="20" fill="#f4f0d8" opacity=".9"/>` + many(9, (i) => { const x = 20 + i * 44 + r() * 14, h = 16 + r() * 12; return `<path d="M${f1(x - 7)} ${G + 6} v${f1(-h)} q7 -9 14 0 v${f1(h)}Z" fill="#5a5470"/>`; }) + many(4, (i) => `<ellipse cx="${f1(60 + i * 100)}" cy="${G + 4}" rx="70" ry="8" fill="#b8a8e8" opacity=".2"/>`),
	castle: (r, c) => cloud(70, 30, 12) + `<g fill="${c[2]}"><rect x="90" y="${G - 60}" width="220" height="64"/><rect x="70" y="${G - 96}" width="36" height="100"/><rect x="294" y="${G - 96}" width="36" height="100"/><rect x="180" y="${G - 110}" width="40" height="114"/>${many(11, (i) => `<rect x="${90 + i * 20}" y="${G - 68}" width="10" height="8"/>`)}<path d="M66 ${G - 96} h44 l-22 -22Z M290 ${G - 96} h44 l-22 -22Z M176 ${G - 110} h48 l-24 -26Z" fill="#8a3a4a"/></g><rect x="190" y="${G - 30}" width="20" height="34" rx="10" fill="#2a2030"/>`,
	league: (r, c) => many(7, (i) => `<rect x="${20 + i * 60}" y="20" width="16" height="${G - 14}" fill="${c[2]}"/><rect x="${14 + i * 60}" y="14" width="28" height="8" fill="#c8a84a"/>`) + `<path d="M0 ${G} H${W} V${G - 8} H0Z" fill="#c8a84a"/>` + dots(r, 24, '#ffe8a0', 0, 60, 1.4) + many(3, (i) => `<path d="M${100 + i * 100} 0 l-30 ${G} h60Z" fill="#fff" opacity=".06"/>`),
	arena: (r, c) => many(40, (i) => `<circle cx="${f1((i % 20) * 21 + 4)}" cy="${f1(50 + Math.floor(i / 20) * 16 + r() * 4)}" r="5" fill="${['#e8a0a0', '#a0c8e8', '#e8e0a0', '#b0e8a8'][i % 4]}" opacity=".45"/>`) + `<rect y="78" width="${W}" height="${G - 78}" fill="${c[2]}"/>` + many(4, (i) => `<path d="M${60 + i * 94} 0 l-34 ${G} h68Z" fill="#fff" opacity=".07"/>`) + `<ellipse cx="200" cy="${G + 34}" rx="120" ry="26" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/><path d="M80 ${G + 34} h240" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="200" cy="${G + 34}" r="12" fill="none" stroke="#fff" stroke-width="3" opacity=".5"/>`,
};
let uid = 0;
/** A land's backdrop as an <svg> string. tint: a colour the arena takes (a Gym's type). seed: what places the details. */
export function backdropSVG(land, seed = '', tint = null) {
	const c = LAND[land] || LAND.meadow, r = rnd(land + ':' + seed), id = 'bd' + (uid++).toString(36);
	const far = tint && land === 'arena' ? tint : c[2];
	return `<svg class="ps-backdrop land-${land}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient><linearGradient id="${id}g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[3]}"/><stop offset="1" stop-color="${c[4]}"/></linearGradient></defs>`
		+ `<rect width="${W}" height="${G + 4}" fill="url(#${id}s)"/>${(SCENE[land] || SCENE.meadow)(r, [c[0], c[1], far, c[3], c[4]])}`
		+ (`<rect y="${G}" width="${W}" height="${H - G}" fill="url(#${id}g)"/>` + many(14, () => `<path d="M${f1(r() * W)} ${f1(G + 6 + r() * (H - G - 8))} h${f1(8 + r() * 22)}" stroke="#000" stroke-width="1.4" opacity=".1"/>`))
		+ `</svg>`;
}
/** The colour of the platform a Pokemon stands on, on this land. */
export const platformOf = (land) => (LAND[land] || LAND.meadow)[5];

// ---------------------------------------------------------------- the region's own map (its Gym towns where they lie)
/**
 * The region as a small map: its land in its sea, a road through its Gym towns in order, the towns won (gold), the one
 * the run is walking to (pulsing) and the ones ahead. v: viewRun's view.
 */
export function regionMapSVG(v) {
	const th = themeOf(v), act = v.act || 0;
	const pts = th.towns, n = pts.length;
	let road = ''; for (let i = 0; i < n; i++) road += (i ? ' L' : 'M') + pts[i][0] + ' ' + pts[i][1];
	return `<svg class="ps-regionmap" viewBox="-4 -4 108 108" aria-hidden="true"><rect x="-4" y="-4" width="108" height="108" rx="8" fill="${th.sea}"/>`
		+ many(7, (i) => `<path d="M${-4 + (i * 37) % 100} ${8 + i * 14} q6 -4 12 0 t12 0" fill="none" stroke="#fff" stroke-width=".8" opacity=".25"/>`)
		+ th.shape.map((d) => `<path d="${d}" fill="${th.land}" stroke="#fff8" stroke-width="1.2" stroke-linejoin="round"/>`).join('')
		+ (th.crater ? `<circle cx="${th.crater[0]}" cy="${th.crater[1]}" r="9" fill="#5a4a6a" stroke="#fff8" stroke-width="1"/>` : '')
		+ `<path d="${road}" fill="none" stroke="#fff" stroke-width="1.6" stroke-dasharray="3 2.4" stroke-linejoin="round" opacity=".85"/>`
		+ pts.map(([x, y], i) => { const done = i < act, now = i === act, last = i === n - 1; return `<g class="${now ? 'now' : done ? 'done' : 'ahead'}"><circle cx="${x}" cy="${y}" r="${last ? 4.6 : 3.6}" fill="${done ? '#ffd36b' : now ? '#fff' : '#22303a'}" stroke="${now ? th.pal[1] : '#fff'}" stroke-width="${now ? 2 : 1}"/>${last ? `<path d="M${x - 2} ${y + 1} l2 -3.4 l2 3.4Z" fill="${done ? '#8a5a00' : '#c8a84a'}"/>` : ''}</g>`; }).join('')
		+ `</svg>`;
}
/** A badge (or a Z-Crystal) drawn in a type's colour, for the regions whose badge art the game doesn't have. */
export function badgeSVG(col, crystal) {
	return crystal
		? `<svg class="ps-badge-art" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L34 20 L20 37 L6 20Z" fill="${col}" stroke="#fff" stroke-width="2"/><path d="M20 3 L26 20 L20 37 L14 20Z" fill="#fff" opacity=".4"/></svg>`
		: `<svg class="ps-badge-art" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 3 L33 10 V24 L20 37 L7 24 V10Z" fill="${col}" stroke="#fff" stroke-width="2"/><path d="M20 9 L28 13 V22 L20 30Z" fill="#fff" opacity=".4"/><circle cx="20" cy="18" r="4" fill="#fff"/></svg>`;
}
