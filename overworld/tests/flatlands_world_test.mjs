// flatlands_world_test.mjs — Flatlands stage 1: the world from a seed (flatlands/js/world.js; Plans/FLATLANDS_PLAN.md
// section 2: "A node test generates 200 worlds and checks each one"). Node only.
//   200 worlds   each passes its own check pass (nothing wrong), and what the plan promises is there: the four regions
//                in order with the Greenreach in the middle, a start on open grass, the Withering well away from it
//                with its 3 hearts, 3 to 5 sky isles, the sunken tower, the Wyrm's lair, ore of tiers 1, 2 and 4,
//                life shards and mana stars enough to reach the caps, chests on floors
//   reach        the Withering's hearts ask no more than a copperleaf pick, the lair no more than an ironbark one
//   liquids      every pool is closed: no liquid stands beside or over open air
//   slopes       a slope sits on solid ground, open above, against the higher ground it leans on
//   exact        a seed makes the same world every time, and seed 1's is PINNED (a saved world is its seed and the
//                changes since: a generator that drifts would break every save)
//   node overworld/tests/flatlands_world_test.mjs [worlds]
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const imp = (f) => import(pathToFileURL(path.resolve(HERE, '../..', f)).href);
const WD = await imp('flatlands/js/world.js'), TL = await imp('flatlands/js/tiles.js');
const { K, KINDS } = TL, { W, H } = WD.WORLD, J = JSON.stringify;
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const hash = (w) => { let h = 0x811c9dc5; for (const arr of [w.tiles, w.walls, w.liquid]) for (let i = 0; i < arr.length; i++) { h ^= arr[i] & 255; h = Math.imul(h, 0x01000193); h ^= arr[i] >>> 8; h = Math.imul(h, 0x01000193); } return h >>> 0; };

const PIN = [3372947525, 884, 139, 70, 2265, 1259, 1111];   // seed 1 on generator 1: [hash, start x, start y, chests, copperleaf cells, the Withering's centre, the lair's x]
const N = Number(process.argv[2]) || 200, t0 = Date.now();
const bad = { problems: [], regions: [], start: [], wither: [], places: [], ore: [], finds: [], reach: [], leaks: [], slopes: [], cells: [] };
const seen = { isles: new Set(), flips: new Set() };
let slowest = 0;
for (let n = 0; n < N; n++) {
	const seed = (n * 2654435761 + 12345) >>> 0, t1 = Date.now(), w = WD.makeWorld(seed);
	slowest = Math.max(slowest, Date.now() - t1);
	const t = (x, y) => w.tiles[y * W + x], k = (x, y) => t(x, y) & 255, liq = (x, y) => w.liquid[y * W + x];
	if (w.problems.length) bad.problems.push(seed + ': ' + w.problems.join('; '));
	// ---- regions
	const keys = w.regions.map((r) => r.key).join(','), mid = w.regions.find((r) => r.key === 'greenreach');
	if ((keys !== 'mirewood,frostmere,greenreach,saltdunes' && keys !== 'saltdunes,greenreach,frostmere,mirewood') || w.regions[0].x0 !== 0 || w.regions[3].x1 !== W || w.regions.some((r, i) => i && r.x0 !== w.regions[i - 1].x1) || w.regions.some((r) => r.x1 - r.x0 < 200)) bad.regions.push(seed + ': ' + J(w.regions));
	seen.flips.add(w.flip); seen.isles.add(w.isles.length);
	// ---- the start
	const s = w.spawn;
	if (!(s.x > mid.x0 + 100 && s.x < mid.x1 - 100) || k(s.x, s.y + 1) !== K.grass || k(s.x, s.y) !== 0 || k(s.x, s.y - 2) !== 0 || Math.abs(w.surface[s.x - 10] - w.surface[s.x + 10]) > 3) bad.start.push(seed + ': ' + J(s));
	// ---- the Withering
	const wi = w.wither, near = Math.min(Math.abs(wi.x0 - s.x), Math.abs(wi.x1 - s.x));
	if (near < 150 || wi.hearts.length !== 3 || wi.hearts.some((h) => k(h.x, h.y) !== K.heart || k(h.x, h.y + 1) !== K.witherstone) || k(wi.core.x, wi.core.y) !== 0 || k(wi.cx, w.surface[wi.cx]) !== K.witherturf) bad.wither.push(seed + ': ' + J(wi));
	// ---- places
	const lair = w.lair, tw = w.tower;
	let lairOpen = 0; for (let y = lair.y; y < lair.y + lair.h; y++) for (let x = lair.x; x < lair.x + lair.w; x++) if (t(x, y) === 0 && !liq(x, y)) lairOpen++;
	if (w.isles.length < 3 || w.isles.length > 5 || w.isles.some((i) => i.y > 90 || k(i.x, i.y) !== K.brick) || lairOpen < lair.w * lair.h * 0.9 || lair.y < WD.WORLD.ASH || w.regionAt(tw.x) !== 'frostmere' || k(tw.x, tw.y + 3) !== K.brick || k(tw.cell.x, tw.cell.y) !== 0 || w.ruins.length !== 5 || w.ashTowers.length !== 3 || !w.lake || w.frozen.length !== 2) bad.places.push(seed + ': ' + J([w.isles.length, lairOpen, tw]));
	// ---- ore, finds
	const c = w.counts;
	if (c.copperleaf < 900 || c.ironbark < 700 || c.emberite < 300 || c.crystal < 20) bad.ore.push(seed + ': ' + J(c));
	const onFloor = (p) => KINDS[k(p.x, p.y + 1)].solid === 1;
	if (w.shards.length < 10 || w.stars.length < 9 || w.chests.length < 40 || !w.chests.every((p) => k(p.x, p.y) === K.chest && onFloor(p)) || !w.shards.every((p) => k(p.x, p.y) === K.shard && onFloor(p)) || !['sky', 'ruin', 'tower', 'cave', 'deep', 'ash'].every((tb) => w.chests.some((p) => p.table === tb))) bad.finds.push(seed + ': ' + J([w.shards.length, w.stars.length, w.chests.length]));
	if (w.reach.hearts > 1 || w.reach.core > 1 || w.reach.lair > 2 || w.reach.tower > 1) bad.reach.push(seed + ': ' + J(w.reach));
	// ---- every cell is something; liquids are closed in; slopes lean on ground
	let leaks = 0, slopes = 0, wrong = 0, odd = 0;
	const open = (x, y) => x >= 0 && x < W && y < H && KINDS[k(x, y)].solid !== 1 && !liq(x, y);
	for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
		const v = t(x, y), kind = v & 255, shape = v >> 8;
		if (kind >= KINDS.length || shape > 3 || w.walls[y * W + x] >= TL.WALLS.length) odd++;
		if (liq(x, y)) { if (KINDS[kind].solid || open(x + 1, y) || open(x - 1, y) || open(x, y + 1) || (liq(x, y) & 15) !== 8) leaks++; }
		if (shape) {
			slopes++;
			const up = shape === TL.SLOPE_R ? x + 1 : x - 1;
			if (!TL.isFullSolid(t(x, y + 1)) || t(x, y - 1) !== 0 || !TL.isFullSolid(t(up, y)) || !KINDS[kind].soil) wrong++;
		}
	}
	if (leaks) bad.leaks.push(seed + ': ' + leaks);
	if (wrong || slopes < 20) bad.slopes.push(seed + ': ' + wrong + ' of ' + slopes);
	if (odd || k(0, H - 1) !== K.bedrock) bad.cells.push(seed + ': ' + odd);
}
const ms = Math.round((Date.now() - t0) / N);
A(!bad.problems.length, `${N} worlds: each passes its own check pass`, bad.problems.slice(0, 5).join(' | '));
A(!bad.regions.length && seen.flips.size === 2, 'the four regions fill the world in order, the Greenreach in the middle; some worlds are mirrored', bad.regions.slice(0, 3).join(' | '));
A(!bad.start.length, 'the start is open, level grass well inside the Greenreach', bad.start.slice(0, 3).join(' | '));
A(!bad.wither.length, 'the Withering is at least 150 tiles from the start, with 3 hearts in their hollows and the Heart\'s chamber', bad.wither.slice(0, 2).join(' | '));
A(!bad.places.length && seen.isles.size === 3, '3 to 5 sky isles (all three counts happen), the lair in the Ashen Depths, the sunken tower in Frostmere, ruins, towers, lakes', bad.places.slice(0, 3).join(' | ') + ' ' + J([...seen.isles]));
A(!bad.ore.length, 'copperleaf, ironbark, emberite and the crystal grotto are there in quantity', bad.ore.slice(0, 3).join(' | '));
A(!bad.finds.length, '10+ life shards, 9+ mana stars, 40+ chests of every table, each on a floor', bad.finds.slice(0, 3).join(' | '));
A(!bad.reach.length, 'reach: the hearts ask at most a copperleaf pick, the lair at most an ironbark one', bad.reach.slice(0, 3).join(' | '));
A(!bad.leaks.length, 'liquids: every pool is full and closed', bad.leaks.slice(0, 5).join(' | '));
A(!bad.slopes.length, 'slopes: each is soft ground on a full block, open above, leaning on the higher ground', bad.slopes.slice(0, 5).join(' | '));
A(!bad.cells.length, 'every cell is a known kind, shape and wall; bedrock at the bottom', bad.cells.slice(0, 3).join(' | '));
A(ms < 600, `a world takes ${ms} ms on average (the slowest ${slowest} ms)`);

// ---------- exact
{
	const a = WD.makeWorld(1), b = WD.makeWorld(1), c = WD.makeWorld(2);
	A(hash(a) === hash(b) && J(a.spawn) === J(b.spawn) && J(a.chests) === J(b.chests) && hash(a) !== hash(c), 'a seed makes the same world every time, and another seed another');
	const pin = [hash(a), a.spawn.x, a.spawn.y, a.chests.length, a.counts.copperleaf, a.wither.cx, a.lair.x];
	A(J(pin) === J(PIN), `seed 1's world is the pinned one (generator ${WD.WORLD.GEN}: a change here breaks every saved world; give the new generator a new GEN)`, J(pin));
	let whole = true; for (const v of [a.spawn.x, a.spawn.y, a.lake.x, a.lake.y, ...a.isles.flatMap((i) => [i.x, i.y, i.w]), ...a.chests.flatMap((p) => [p.x, p.y])]) if (!Number.isSafeInteger(v)) whole = false;
	A(whole && a.gen === WD.WORLD.GEN && a.w === 1800 && a.h === 500, 'the world is 1,800 x 500 tiles, and every place in it a whole number');
	A(WD.layerAt(a, a.spawn.x, 10) === 'sky' && WD.layerAt(a, a.spawn.x, a.spawn.y) === 'surface' && WD.layerAt(a, a.spawn.x, 300) === 'underdeep' && WD.layerAt(a, a.spawn.x, 470) === 'ashen' && a.regionAt(a.spawn.x) === 'greenreach', 'layers going down: sky, surface, the Underdeep, the Ashen Depths');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
