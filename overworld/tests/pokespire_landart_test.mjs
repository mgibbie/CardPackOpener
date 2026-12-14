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

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
