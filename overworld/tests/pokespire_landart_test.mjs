// Pokespire: more pixel art for the lands that were weakest when all 19 were looked at side by side
// (owner, 2026-12-14: "Continue with more pixel art").
//   - the SEA's battle scene was water and nothing else: an island with a lighthouse and palms, rocks off it and a
//     boat stand on its far line (at twice the pixel), with foam and rocks the swell breaks on nearer;
//   - the CASTLE's was one bare wall: towers with roofs and flags, lit slits and a gatehouse with a portcullis
//     (at twice the pixel), a low rampart with pennants before it, and torches;
//   - the maps of the STONE lands were bare speckle: they are paved, in courses whose joints break from row to row;
//     the sea's map has small islands;
//   - the TALL GRASS was the same green on snow and on sand: it is the colour of what grows where it stands.
// No page: the scenes are built by the game's own modules and read as rectangles.
//
//   node overworld/tests/pokespire_landart_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); } };
const load = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const S = await load('pokespire/js/scenery.js'), M = await load('pokespire/js/mapscene.js'), P = await load('pokespire/js/places.js');
const W = 700, H = 450;
const whole = (rects) => rects.every((r) => r.slice(0, 4).every(Number.isInteger) && typeof r[4] === 'string');
const has = (rects, col) => rects.filter((r) => r[4] === col);

// ---- every land still builds, in whole pixels
{
	const all = S.LANDS.map((l) => S.sceneOf(l, 'art', W, H, {}));
	A(all.length === 19 && all.every((s) => s.layers.length === 3 && s.layers.every((y) => whole(y.rects)) && whole(s.floor)), 'all 19 lands still build their battle scene in whole pixels', all.filter((s) => !s.layers.every((y) => whole(y.rects))).map((s) => s.land));
	const maps = S.LANDS.map((l) => M.mapSceneOf(l, 'art', W, H, [], [], {}));
	A(maps.every((m) => whole(m.ground) && whole(m.things.filter((r) => r[4] !== 'rgba'))), 'and their maps');
}

// ---- the sea
{
	const sea = S.sceneOf('sea', 'art', W, H, {}), far = sea.layers[0].rects, mid = sea.layers[1].rects, g = sea.horizon;
	A(S.recipeOf('sea').far === 'isles' && S.recipeOf('sea').mid === 'swell', 'the sea is made of an island line and a swell');
	const tower = has(far, '#f4f4f4'), bands = has(far, '#d8503c'), lamp = has(far, '#ffe86a'), green = [...has(far, '#8ac86a'), ...has(far, '#5aa050'), ...has(far, '#4a8a48')], sand = has(far, '#f0e0a8'), palms = has(far, '#3f8a44'), sail = has(far, '#f8f8f8'), hull = has(far, '#7a4a2a');
	A(tower.length === 1 && bands.length >= 3 && lamp.length === 1 && lamp[0][1] < tower[0][1] && tower[0][3] >= 24, 'a lighthouse stands on it: a white tower with red bands and its lamp on top, drawn large (twice the pixel)', { tower: tower[0], lamp: lamp[0] });
	A(green.length === 8 && sand.length === 1 && palms.length === 3 && Math.max(...green.map((r) => r[2])) >= 80 && green.every((r) => r[1] + r[3] <= g && r[0] >= 0 && r[0] + r[2] <= sea.w + 2 * S.MARGIN), 'on a green island with a strand of sand and three palms, wide enough to be seen, above the waterline', { w: Math.max(...green.map((r) => r[2])) });
	A(sail.length === 8 && hull.length === 1 && Math.abs((hull[0][0] + hull[0][2] / 2) - (green[7][0] + green[7][2] / 2)) > 150, 'a boat with a white sail is out on the other side of the water', { hull: hull[0] });
	A(far.filter((r) => r[4] === '#5a6478').length === 3 && [...tower, ...bands, ...green, ...sail, ...hull].every((r) => r[2] % 2 === 0 && r[3] % 2 === 0), 'with three rocks off the island; all of it in doubled pixels');
	const foam = has(mid, '#ffffff'), rocks = has(mid, '#4a5468');
	A(foam.length > 20 && rocks.length >= 6 && foam.every((r) => r[1] >= g - 3) && rocks.every((r) => r[1] <= g + 6), 'nearer, crests of foam and rocks the swell breaks on', { foam: foam.length, rocks: rocks.length });
	const night = S.sceneOf('sea', 'art', W, H, { hour: 'night' }).layers[0].rects;
	A(has(night, '#fff6a0').length === 1 && night.filter((r) => /^rgba\(255, 246, 160/.test(r[4])).length === 2 && !far.some((r) => /^rgba\(255, 246, 160/.test(r[4])), 'at night the lighthouse throws its beam both ways; by day it does not');
	A(JSON.stringify(S.sceneOf('sea', 'art', W, H, {}).layers) === JSON.stringify(sea.layers) && JSON.stringify(S.sceneOf('sea', 'other', W, H, {}).layers[0]) !== JSON.stringify(sea.layers[0]), 'the same sea for the same stop, and another stop has its island elsewhere');
}

// ---- the castle
{
	const castle = S.sceneOf('castle', 'art', W, H, {}), far = castle.layers[0].rects, mid = castle.layers[1].rects, g = castle.horizon, R = S.recipeOf('castle');
	A(R.far === 'keep' && R.mid === 'ramparts' && R.life.includes('torches') && castle.life.some((b) => b.kind === 'torches'), 'the castle is a keep behind a rampart, with torches');
	const flags = has(far, '#d8503c'), poles = has(far, '#9a9aa8'), hole = has(far, '#1a1428'), bars = has(far, '#5a5a6a'), lit = has(far, '#f0d890');
	A(poles.length >= 5 && flags.length === poles.length && poles.every((p) => p[1] < g - 70 && p[2] === 2), `${poles.length} towers stand on the wall, each with a flag on a pole well above it (drawn large)`, poles.map((p) => g - p[1]));
	const arch = hole.filter((r) => r[2] >= 12 && r[1] + r[3] >= g).sort((a, b) => b[2] * b[3] - a[2] * a[3])[0];
	A(!!arch && arch[2] === 28 && arch[3] >= 30 && Math.abs(arch[0] + arch[2] / 2 - (castle.w + 2 * S.MARGIN) / 2) <= 4 && bars.filter((b) => b[2] === 2 && b[3] > 30).length >= 4 && bars.filter((b) => b[3] === 2 && b[2] === 28).length === 2, 'a gatehouse stands at the middle: a dark arch down to the ground, with a portcullis of upright and cross bars in it', arch);
	A(lit.length >= 3 && hole.filter((r) => r[2] === 4 && r[3] === 8).length >= 2, 'some of the slits in the towers are lit and some are dark');
	A(far.every((r) => r[0] % 2 === 0 && r[2] % 2 === 0 && r[3] % 2 === 0 && r[1] + r[3] <= g + 2) && Math.max(...far.map((r) => r[0] + r[2])) >= castle.w + 2 * S.MARGIN - 2, 'the keep is drawn in doubled pixels, stands on the ground line, and runs the whole width');
	const pennants = mid.filter((r) => ['#d8503c', '#3a78c8', '#f0c040'].includes(r[4]) && r[2] === 8);
	A(pennants.length >= 5 && new Set(pennants.map((r) => r[4])).size >= 2 && mid.some((r) => r[2] >= castle.w), 'before it a low rampart runs across, with pennants of more than one colour along it', pennants.length);
	const night = S.sceneOf('castle', 'art', W, H, { hour: 'night' }).layers[0].rects;
	A(has(night, '#ffd86a').length >= 3 && has(night, '#f0d890').length === 0, 'at night its lit slits burn brighter');
}

// ---- the maps: paving, and the sea's islands
{
	const joints = (land) => { const m = M.mapSceneOf(land, 'art', W, H, [], [], {}); const rows = m.ground.filter((r) => r[0] === 0 && r[2] === W && r[3] === 1); const ups = m.ground.filter((r) => r[2] === 1 && r[3] >= 8); return { rows: rows.length, ups: ups.length, xs: [...new Set(ups.slice(0, 80).map((r) => r[0] % 24))].length }; };
	const paved = M.PAVED.map((l) => [l, joints(l)]), bare = ['forest', 'sea', 'desert', 'snow'].map((l) => [l, joints(l)]);
	A(M.PAVED.join() === 'castle,league,arena,city,citynight' && paved.every(([, j]) => j.rows >= 60 && j.ups > 400 && j.xs > 1), 'the five stone lands are paved: courses of slabs right across the map, their joints breaking from row to row', paved);
	A(bare.every(([, j]) => j.rows === 0 && j.ups === 0), 'and no other land is', bare);
	const sea = M.mapSceneOf('sea', 'art', W, H, [], [], {}), sand = sea.things.filter((r) => r[4] === '#f0dc9a'), palms = sea.things.filter((r) => r[4] === '#7a4a2a');
	A(M.standsOf('sea').some(([what]) => what === 'isle') && sand.length > 30 && sea.things.some((r) => r[4] === '#6ab85a') && palms.length >= 1 && M.mapSceneOf('forest', 'art', W, H, [], [], {}).things.every((r) => r[4] !== '#f0dc9a'), 'the sea\'s map has small islands of sand round green, a palm on the larger ones', { sand: sand.length, palms: palms.length });
	const node = { r: 0, c: 0, type: 'fight', x: 350, y: 225 };
	const near = M.mapSceneOf('sea', 'art', W, H, [node], [], {}).things.filter((r) => r[4] === '#f0dc9a' && Math.hypot(r[0] + r[2] / 2 - node.x, r[1] - node.y) < 10);
	A(near.length === 0, 'and none of them lies on a node');
}

// ---- the tall grass, in the colour of its land
{
	const of = (land) => P.placeOf('grass', W, H, 'art', { land });
	const cols = (p) => new Set(p.rects.map((r) => r[4]));
	const green = cols(of('forest')), frost = cols(of('snow')), dry = cols(of('desert')), gold = cols(of('autumn')), ash = cols(of('volcano'));
	const none = (a, b) => [...a].every((c) => !b.has(c));
	A(green.has('#3f9a48') && frost.has('#b4d2e2') && dry.has('#c8b060') && gold.has('#c8903a') && ash.has('#7a6a5a') && none(frost, green) && none(dry, green) && none(gold, green) && none(frost, dry), 'tall grass is green in a forest, frosted on snow, dry on sand, gold in autumn, ashen by a volcano: no colour shared between them');
	A(P.grassOf('nowhere') === P.GRASS.green && P.grassOf('meadow') === P.GRASS.green && P.grassOf('coast') === P.GRASS.dry && Object.values(P.GRASS).every((g) => g.length === 3 && g.every((c) => /^#[0-9a-f]{6}$/.test(c))), 'a land with no grass of its own has green; every kind is a blade, a shade and a lit colour');
	const a = of('snow'), b = of('snow'), c = of('forest');
	A(JSON.stringify(a.rects) === JSON.stringify(b.rects) && a.key !== c.key && /snow/.test(a.key) && a.rects.length === c.rects.length && a.rects.every((r, i) => r[0] === c.rects[i][0] && r[1] === c.rects[i][1] && r[3] === c.rects[i][3]), 'the field is the same field on every land (the same blades in the same places): only its colours change, and its key says which');
	A(green.size === 8 && frost.size === 8 && a.life.every((l) => frost.has(l.col)), 'three rows of tone (far duller, near brighter; the far and middle rows share their shade), and the blades that sway are the field\'s own colours', [green.size, frost.size]);
	const t0 = P.tuftStrip('forest'), t1 = P.tuftStrip('snow');
	A(t0.rects.length === t1.rects.length && t0.rects.every((r, i) => r.slice(0, 4).join() === t1.rects[i].slice(0, 4).join()) && t1.rects.every((r) => frost.has(r[4])) && t0.rects.every((r) => green.has(r[4])) && JSON.stringify(P.tuftStrip()) === JSON.stringify(t0), 'the strip of grass before a wild Pokémon\'s feet is that land\'s grass too');
}

// ---- the second batch: the city, the League's hall, the arena, the cave (each at a tall, a wide and a SHORT scene)
{
	const SIZES = [[700, 450], [684, 181], [380, 700]];
	const inside = ['cave', 'city', 'citynight', 'league', 'arena'].flatMap((l) => SIZES.map(([w, h]) => { const sc = S.sceneOf(l, 'art', w, h, {}); return [l, w, h, sc.layers.flatMap((y) => y.rects).filter((r) => !(r.slice(0, 4).every(Number.isInteger) && /^#[0-9a-f]{6}$/i.test(r[4]) && r[1] > -8 && r[2] > 0 && r[3] > 0)).length]; }));
	A(inside.every((x) => x[3] === 0), 'the five scenes drawn again are whole pixels in real colours, with nothing above the top, at a wide, a short and a tall screen', inside.filter((x) => x[3]));
	// the city: a tower over the skyline, and a street of shops before it
	for (const land of ['city', 'citynight']) {
		const sc = S.sceneOf(land, 'art', W, H, {}), far = sc.layers[0].rects, mid = sc.layers[1].rects, g = sc.horizon, R = S.recipeOf(land), night = land === 'citynight';
		const mast = has(far, '#9a9aa8'), light = has(far, '#ff5a4a');
		A(R.far === 'downtown' && R.mid === 'street' && mast.length === 1 && light.length === 1 && light[0][1] < mast[0][1] && g - light[0][1] > 90, `[${land}] one tower stands over the skyline, with a mast and a red light on top`, { mast: mast[0], light: light[0] });
		const doors = mid.filter((r) => r[2] === 8 && r[3] === 14), knobs = has(mid, '#f0c040'), posts = mid.filter((r) => r[4] === '#3a3a4a' && r[2] === 2 && r[3] >= 30), awn = mid.filter((r) => r[2] === 4 && r[3] === 6);
		A(doors.length >= 8 && knobs.length === doors.length && awn.length > 60 && new Set(awn.map((r) => r[4])).size >= 4 && posts.length >= 2 && mid.every((r) => r[0] % 2 === 0 && r[2] % 2 === 0 && r[3] % 2 === 0), `[${land}] before it a street of ${doors.length} shops, each with a door and a striped awning, and lamp-posts between them, in doubled pixels`, { doors: doors.length, awn: awn.length, posts: posts.length });
		const lamps = has(mid, '#fff6a0'), glass = has(mid, '#bfe0f4');
		A(night ? lamps.length === posts.length && lamps.length >= 2 && glass.length === 0 : lamps.length === 0 && glass.length > 20, `[${land}] ${night ? 'its lamps are lit and its windows glow' : 'by day its windows are glass and its lamps are out'}`, { lamps: lamps.length, glass: glass.length });
	}
	// the League: windows of coloured glass, a great door at the head of its steps, pillars either side
	{
		const sc = S.sceneOf('league', 'art', W, H, {}), far = sc.layers[0].rects, g = sc.horizon, cx = (sc.w + 2 * S.MARGIN) / 2, gold = has(far, '#c8a84a');
		const frames = gold.filter((r) => r[2] === 12 && r[3] > g * 0.4), door = far.filter((r) => r[2] === 44 && r[1] + r[3] >= g)[0], pillars = far.filter((r) => r[1] === 6 && r[3] === g - 8 && r[2] >= 6);
		A(S.recipeOf('league').far === 'hall' && frames.length >= 8 && !!door && door[3] >= 70 && Math.abs(door[0] + 22 - cx) <= 1, 'the League\'s hall has tall windows framed in gold and a great door at its middle', { frames: frames.length, door });
		A(pillars.length >= 8 && pillars.every((p) => p[0] + p[2] < door[0] - 8 || p[0] > door[0] + 52) && frames.every((f) => Math.abs(f[0] + 6 - cx) > 30), 'its pillars and windows stand either side of the door, none before it', pillars.map((p) => p[0]));
		const tinted = S.sceneOf('league', 'art', W, H, { tint: '#ee8130' }).layers[0].rects, plain = far;
		A(JSON.stringify(tinted) !== JSON.stringify(plain) && tinted.length === plain.length, 'a League room in a type\'s colour wears it over the door');
	}
	// the arena: a great screen over the stands, and floodlights
	{
		const sc = S.sceneOf('arena', 'art', W, H, { tint: '#6390f0' }), far = sc.layers[0].rects, g = sc.horizon, cx = (sc.w + 2 * S.MARGIN) / 2;
		const frame = far.filter((r) => r[4] === '#20202e' && r[2] === 146)[0], lamps = has(far, '#fff6c8'), white = has(far, '#ffffff'), sides = far.filter((r) => r[4] === '#6390f0' && r[2] === 16);
		A(S.recipeOf('arena').far === 'stadium' && !!frame && frame[3] >= 40 && Math.abs(frame[0] + 73 - cx) <= 1 && frame[1] + frame[3] < g - 30 && white.length === 12 && sides.length === 1,   /* (polish 3: the V is 7 rects, two arms and a point, + the S's 5; it was 3, a U) */ 'the arena has a great screen over its stands: two sides and a "VS" between them, in the Gym\'s colour', { frame, sides: sides.length });
		A(lamps.length === 16 && new Set(lamps.map((r) => r[0] < cx ? 'l' : 'r')).size === 2 && lamps.every((r) => r[1] < frame[1] + frame[3]), 'and a bank of floodlights at either end, above the crowd', lamps.length);
		A(JSON.stringify(S.sceneOf('arena', 'art', W, H, {}).layers[0].rects) !== JSON.stringify(far), 'another Gym\'s arena shows another colour on its screen');
	}
	// the cave: columns, a way on, and crystals
	{
		const sc = S.sceneOf('cave', 'art', W, H, {}), far = sc.layers[0].rects, g = sc.horizon;
		const hues = ['#6ad8f0', '#9a7af0', '#f07ad8'], shards = far.filter((r) => hues.includes(r[4])), full = new Set(far.filter((r) => r[1] === 0 && r[3] === 2 && r[2] >= 13).map((r) => r[0] + (r[2] >> 1))), reach = far.filter((r) => r[3] === 2 && r[1] >= g - 2 && r[2] >= 13);
		const dark = far.filter((r) => r[2] === 36 && r[3] === 34)[0];
		A(S.recipeOf('cave').far === 'cavern' && shards.length > 40 && new Set(shards.map((r) => r[4])).size >= 2 && shards.every((r) => r[2] % 2 === 0 && r[3] === 2 && r[1] <= g + 2 && r[1] > g - 40), 'crystals of more than one colour grow from the cave\'s floor, in doubled pixels', { shards: shards.length });
		A(full.size >= 3 && reach.length >= 3, 'columns of stone run from its roof to its floor', [full.size, reach.length]);
		A(!!dark && dark[1] + dark[3] >= g && shards.every((r) => r[0] + r[2] < dark[0] - 10 || r[0] > dark[0] + 46), 'and a dark way on opens in the far wall, with no crystal growing in it', dark);
	}
}

// ---- the third batch: a landmark of its own for each of the twelve natural lands
{
	const NATURAL = ['forest', 'meadow', 'coast', 'volcano', 'snow', 'desert', 'marsh', 'mountain', 'autumn', 'rainforest', 'tropical', 'graveyard'];
	A(Object.keys(S.LANDMARKS).sort().join() === [...NATURAL].sort().join() && S.LANDS.filter((l) => !NATURAL.includes(l)).every((l) => S.landmarkOf(l, 'art', 728, 281) === null), 'each of the twelve natural lands has a landmark, and the seven built lands (which have their own buildings now) have none');
	const marks = NATURAL.map((l) => S.landmarkOf(l, 'art', 728, 281));
	A(marks.every((m) => m.rects.length >= 16 && m.rects.every((r) => r.slice(0, 4).every(Number.isInteger) && /^#[0-9a-f]{6}$/.test(r[4]) && r[2] > 0 && r[3] > 0 && r[0] % 2 === m.x % 2 && r[2] % 2 === 0 && r[3] % 2 === 0)), 'a landmark is 16 or more rectangles in real colours, in doubled pixels', marks.map((m) => [m.land, m.rects.length]));
	const span = (m) => ({ l: Math.min(...m.rects.map((r) => r[0])), r: Math.max(...m.rects.map((r) => r[0] + r[2])), t: Math.min(...m.rects.map((r) => r[1])), b: Math.max(...m.rects.map((r) => r[1] + r[3])) });
	A(marks.every((m) => { const s = span(m); return m.x >= 728 * 0.4 && m.x <= 728 * 0.6 && s.b >= 281 && s.b <= 281 + 6 && 281 - s.t >= 36 && 281 - s.t <= 90 && s.r - s.l >= 60 && s.r - s.l <= 180; }), 'it stands where the ground begins, in the middle of the scene between the two sides, tall enough to be seen (36 to 90) and no wider than 180', marks.map((m) => { const s = span(m); return [m.land, 281 - s.t, s.r - s.l]; }));
	A(NATURAL.every((l) => span(S.landmarkOf(l, 'art', 712, 114)).t > -8), 'and it fits the shortest scene: none stands out of the top of it');
	const sig = marks.map((m) => [...new Set(m.rects.map((r) => r[4]))].sort().join());
	A(new Set(sig).size === 12, 'no two lands have the same landmark');
	A(NATURAL.every((l) => JSON.stringify(S.landmarkOf(l, 'art', 728, 281)) === JSON.stringify(marks[NATURAL.indexOf(l)])) && NATURAL.some((l) => S.landmarkOf(l, 'other', 728, 281).x !== marks[NATURAL.indexOf(l)].x), 'the same stop has it in the same place, and another stop elsewhere');
	// (it is IN the scene: on the middle layer, and nothing else of the scene moved to make room for it)
	const inScene = NATURAL.map((l) => { const sc = S.sceneOf(l, 'art', W, H, {}), m = S.landmarkOf(l, 'art', sc.w + 2 * S.MARGIN, sc.horizon + 2), mid = sc.layers[1].rects; return m.rects.every((r, i) => JSON.stringify(mid[mid.length - m.rects.length + i]) === JSON.stringify(r)); });
	A(inScene.every(Boolean), 'each is drawn in its land\'s scene, on the middle layer, over what already stood there');
	const lit = (l, col) => { const m = S.landmarkOf(l, 'art', 728, 281); return m.rects.some((r) => r[4] === col) || !!(m.life && m.life.frames.some((fr) => fr.some((r) => r[4] === col))); };
	A(lit('snow', '#ffd86a') && lit('mountain', '#ffd86a') && lit('graveyard', '#ffd86a') && lit('rainforest', '#bfe8f4') && lit('volcano', '#e8602a') && lit('meadow', '#f4f0e0') && lit('desert', '#4a9a58') && lit('tropical', '#c8a040'), 'a lit window in the snow\'s cabin and the mountain\'s hut, a lantern at the graveyard\'s gate, falling water in the rainforest, lava by the volcano, sails on the meadow\'s windmill, a cactus in the desert, thatch on the tropical hut');
}

// ---- the fourth batch: the landmarks move
{
	const LIVE = Object.keys(S.LANDMARK_LIFE), STILL = ['desert', 'tropical'];
	A(LIVE.length === 10 && LIVE.every((l) => S.LANDMARKS[l]) && STILL.every((l) => S.LANDMARKS[l] && !S.LANDMARK_LIFE[l] && S.landmarkOf(l, 'art', 728, 281).life === null), 'ten of the twelve landmarks have a part that moves; the desert\'s and the tropical shore\'s stand still', LIVE);
	const marks = LIVE.map((l) => S.landmarkOf(l, 'art', 728, 281));
	const box = (m) => ({ l: Math.min(...m.rects.map((r) => r[0])) - 24, r: Math.max(...m.rects.map((r) => r[0] + r[2])) + 24, t: Math.min(...m.rects.map((r) => r[1])) - 40 });
	A(marks.every((m) => m.life.frames.length >= 2 && m.life.every >= 2 && m.life.every <= 6 && m.life.frames[0].length >= 1 && m.life.frames.every((fr) => fr.every((r) => r.slice(0, 4).every(Number.isInteger) && /^#[0-9a-f]{6}$/.test(r[4]) && r[2] > 0 && r[3] > 0 && r[2] % 2 === 0 && r[3] % 2 === 0))), 'a moving part is two or more frames of rectangles in real colours and doubled pixels, each held 2 to 6 frames; the first frame (what a still scene shows) is never empty', marks.map((m) => [m.land, m.life.frames.map((fr) => fr.length), m.life.every]));
	A(marks.every((m) => { const b = box(m); return m.life.frames.every((fr) => fr.every((r) => r[0] >= b.l && r[0] + r[2] <= b.r && r[1] >= b.t && r[1] + r[3] <= 281 + 6 && r[1] > -8)); }), 'it stays on or just over its landmark: nothing flies off across the scene');
	A(marks.every((m) => new Set(m.life.frames.map((fr) => JSON.stringify(fr))).size === m.life.frames.length), 'and no two of its frames are the same: it does move');
	// the windmill: a plus, then a cross, four arms and four sails each time, about one hub
	{
		const m = S.landmarkOf('meadow', 'art', 728, 281), [plus, cross] = m.life.frames, hubs = [plus, cross].map((fr) => fr.filter((r) => r[4] === '#5a3a20'));
		const arms = (fr) => fr.filter((r) => r[4] === '#8a6a48'), sails = (fr) => fr.filter((r) => r[4] === '#f4f0e0');
		A(arms(plus).length === 2 && arms(plus).some((r) => r[3] === 60) && arms(plus).some((r) => r[2] === 64) && sails(plus).length === 4 && arms(cross).length === 28 && sails(cross).length === 20 && hubs.every((h) => h.length === 1) && JSON.stringify(hubs[0]) === JSON.stringify(hubs[1]), 'the windmill\'s sails stand as a plus and then as a cross, about the same hub');
		const quad = (fr) => { const [hx, hy] = [hubs[0][0][0] + 4, hubs[0][0][1] + 4]; return new Set(sails(fr).map((r) => (r[0] + r[2] / 2 > hx ? 'E' : 'W') + (r[1] + r[3] / 2 > hy ? 'S' : 'N'))).size; };
		A(quad(plus) === 4 && quad(cross) === 4 && !m.rects.some((r) => r[4] === '#f4f0e0' || r[4] === '#8a6a48'), 'with a sail in every quarter both times, and none left painted on the still tower behind them');
	}
	// what was moved out of a still drawing is not also painted in it (it would be seen twice)
	A(['volcano', 'snow', 'mountain'].every((l) => { const m = S.landmarkOf(l, 'art', 728, 281), f0 = new Set(m.life.frames[0].map((r) => r.join())); return !m.rects.some((r) => f0.has(r.join())); }), 'the volcano\'s smoke, the cabin\'s smoke and the mountain\'s flags are drawn once: by their moving part, not also in the still drawing');
	// in the scene: one moving part for a land that has one, none for the rest, and it rides the middle layer
	const bits = S.LANDS.map((l) => [l, S.sceneOf(l, 'art', W, H, {}).life.filter((b) => b.kind === 'frames')]);
	A(bits.every(([l, b]) => b.length === (LIVE.includes(l) ? 1 : 0) && b.every((x) => Number.isFinite(x.x) && Number.isFinite(x.y) && /^#[0-9a-f]{6}$/.test(x.col) && x.frames.length >= 2 && x.every >= 2)), 'each of those ten scenes carries its landmark\'s moving part, and no other scene carries one', bits.filter(([, b]) => b.length).map(([l]) => l));
	const sc = S.sceneOf('meadow', 'art', W, H, {}), m = S.landmarkOf('meadow', 'art', sc.w + 2 * S.MARGIN, sc.horizon + 2), bit = sc.life.find((b) => b.kind === 'frames');
	A(JSON.stringify(bit.frames) === JSON.stringify(m.life.frames) && bit.x === m.x, 'placed with the landmark it belongs to');
	// the layer draws the frame for the moment: a fake canvas records what was filled
	{
		const calls = []; const ctx = { globalAlpha: 1, fillStyle: '', fillRect(x, y, w, h) { calls.push([this.fillStyle, x, y, w, h]); }, drawImage() {}, clearRect() {} };
		const fakeCanvas = () => ({ width: 0, height: 0, className: '', style: {}, dataset: {}, setAttribute() {}, getContext: () => ctx, isConnected: true });
		const layer = new S.SceneLayer({ createElement: fakeCanvas });
		layer.scene = sc; layer.back = fakeCanvas(); layer.ground = fakeCanvas(); layer.sheets = [fakeCanvas(), fakeCanvas(), fakeCanvas()]; layer.light = null;
		const sails = (t) => { calls.length = 0; layer.t = t; layer.draw(); return calls.filter((c) => c[0] === '#f4f0e0').length; };
		const a0 = sails(0), a1 = sails(bit.every), a2 = sails(bit.every * 2);
		layer.still = true; const held = sails(bit.every);
		A(a0 === 4 && a1 === 20 && a2 === 4 && held === 4, 'the layer paints the plus, then the cross, then the plus again; held still, it paints the plus', [a0, a1, a2, held]);
	}
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
