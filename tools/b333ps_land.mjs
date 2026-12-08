// tools/b333ps_land.mjs — what the ground is, where it is not street or house. (Owner, 2026-12-08: "Draw those missing
// ponds & continue to improve & add detail to the environment".) The maps had the rivers and nothing else: every pond
// was grass, and a park, a cemetery and a ball field were rows of houses. This reads OpenStreetMap's own outlines:
//   ponds    each piece of water that no river of the map runs through (those are drawn already, as the river)
//   greens   parks, cemeteries, playing fields (with their sport) and woods
// and writes them into the map, at the map's scale, cut off at its edge.
//
//   node tools/b333ps_land.mjs <region> --fetch        ask Overpass for them, then rewrite the map's ponds and greens
//   node tools/b333ps_land.mjs <region> --raw <file>   the same from a file already fetched
// Only `ponds`, `greens`, `rails` and `paths` in b333ps/data/<region>.json are written:
//   ponds  [[x, z, x, z ...] ...]                 each an outline, not closed (its last point joins its first)
//   greens [{ k: 'park' | 'grave' | 'pitch' | 'wood', p: [x, z ...], s?: the sport } ...]   (no names: some parks are named for a business)
//   rails  [{ p: [x, z ...], n: 1 | 2 (two: tracks side by side, drawn as one bed), e?: 1 (wires overhead) } ...]
//          the running lines, not the yards and sidings, nor what is in a tunnel
//   paths  [[x, z ...] ...]   the footpaths and cycle paths of the greens, and every cycle path (no pavements)
// Run it after tools/b333ps_rivers.mjs (it asks the map where its rivers are). Pure: the same raw data and the same
// rivers give the same land. overworld/tests/b333ps_land_test.mjs.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { REGIONS } from './b333ps_roads.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const LAND = Object.freeze({
	PATH: 30,        // metres: a shorter path is left out
	PATHS: 140,      // and no more paths than this in one map (the longest are kept)
	TWIN: 4.5,       // metres: a track this near a longer one, most of its length, is that line's second track
	POND: 70,        // square metres of game world: a smaller piece of water is a puddle, and is left out
	GREEN: { park: 260, grave: 260, pitch: 110, wood: 500 },   // the same, for each kind of green
	FINE: 1.2,       // metres: an outline's corners nearer than this to the line between their neighbours are dropped
	MAX: 90,         // an outline has no more corners than this (the fineness is doubled until it has)
});

const query = (b) => { const box = b.join(','); return `[out:json][timeout:120];(way["natural"="water"](${box});relation["natural"="water"](${box});way["leisure"~"^(park|pitch|golf_course|playground|garden|recreation_ground)$"](${box});relation["leisure"~"^(park|golf_course|recreation_ground)$"](${box});way["landuse"~"^(cemetery|forest|recreation_ground)$"](${box});relation["landuse"~"^(cemetery|forest)$"](${box});way["natural"="wood"](${box});relation["natural"="wood"](${box});way["railway"~"^(rail|light_rail)$"](${box});way["highway"~"^(footway|path|cycleway|pedestrian)$"](${box}););out geom;`; };
async function fetchRaw(region, file) {
	const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'b333ps-road-tool/0.1' }, body: 'data=' + encodeURIComponent(query(REGIONS[region].bbox)) });
	if (!r.ok) throw new Error('Overpass answered ' + r.status);
	fs.writeFileSync(file, await r.text());
}

const r1 = (v) => Math.round(v * 10) / 10;
export const areaOf = (pts) => { let a = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
export const within = (pts, x, z) => { let n = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const a = pts[i], b = pts[j]; if ((a[1] > z) !== (b[1] > z) && a[0] + (z - a[1]) / (b[1] - a[1]) * (b[0] - a[0]) > x) n = !n; } return n; };
/** A closed outline with the corners that add nothing dropped. */
function simplify(pts, tol) {
	if (pts.length < 5) return pts.slice();
	// (cut at its two farthest-apart corners, each half made simple as a line)
	let far = 0, at = 1; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[0][0], pts[i][1] - pts[0][1]); if (d > far) { far = d; at = i; } }
	const line = (L) => {
		const keep = new Uint8Array(L.length); keep[0] = keep[L.length - 1] = 1; const stack = [[0, L.length - 1]];
		while (stack.length) {
			const [a, b] = stack.pop(), A = L[a], B = L[b], dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz) || 1; let worst = 0, k = -1;
			for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - A[0]) * dz - (L[i][1] - A[1]) * dx) / len; if (d > worst) { worst = d; k = i; } }
			if (worst > tol) { keep[k] = 1; stack.push([a, k], [k, b]); }
		}
		return L.filter((p, i) => keep[i]);
	};
	const one = line(pts.slice(0, at + 1)), two = line([...pts.slice(at), pts[0]]);
	return [...one.slice(0, -1), ...two.slice(0, -1)];
}
/** An outline cut off at the map's edge (Sutherland and Hodgman: the map is a rectangle). */
function clip(pts, hx, hz) {
	let out = pts;
	for (const [ax, sign, lim] of [[0, 1, hx], [0, -1, hx], [1, 1, hz], [1, -1, hz]]) {
		const inn = (p) => p[ax] * sign <= lim, src = out; out = [];
		for (let i = 0; i < src.length; i++) {
			const a = src[i], b = src[(i + 1) % src.length], ia = inn(a), ib = inn(b);
			if (ia) out.push(a);
			if (ia !== ib) { const t = (lim * sign - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
		}
		if (out.length < 3) return [];
	}
	return out;
}
/** The outer outlines of a thing on the map: a way's own, or a relation's outer ways joined end to end. */
function ringsOf(e) {
	if (e.type === 'way') return e.geometry && e.geometry.length > 3 ? [e.geometry] : [];
	const parts = (e.members || []).filter((m) => m.type === 'way' && m.geometry && m.role !== 'inner').map((m) => m.geometry.slice()), rings = [], same = (a, b) => Math.abs(a.lat - b.lat) < 1e-7 && Math.abs(a.lon - b.lon) < 1e-7;
	while (parts.length) {
		let ring = parts.shift();
		for (let grew = true; grew && !same(ring[0], ring[ring.length - 1]);) {
			grew = false;
			for (let i = 0; i < parts.length; i++) {
				const p = parts[i], end = ring[ring.length - 1];
				if (same(p[0], end)) ring = ring.concat(p.slice(1)); else if (same(p[p.length - 1], end)) ring = ring.concat(p.slice().reverse().slice(1)); else continue;
				parts.splice(i, 1); grew = true; break;
			}
		}
		if (ring.length > 3 && same(ring[0], ring[ring.length - 1])) rings.push(ring);
	}
	return rings;
}
const kindOf = (t) => (t.natural === 'water' ? 'water' : t.leisure === 'pitch' ? 'pitch' : t.landuse === 'cemetery' ? 'grave' : t.natural === 'wood' || t.landuse === 'forest' ? 'wood' : t.leisure || t.landuse === 'recreation_ground' ? 'park' : null);

/** The raw land of a region, and the map's rivers ([[x, z, ...]]) -> { ponds, greens }, as the map file has them. */
export function measure(region, raw, rivers = []) {
	const R = REGIONS[region], [lat0, lon0, lat1, lon1] = R.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = R.scale;
	const kx = Math.cos(latC * Math.PI / 180) * 111320 * S, kz = 110540 * S, place = (g) => [(g.lon - lonC) * kx, -(g.lat - latC) * kz];
	const hx = (lon1 - lonC) * kx, hz = (lat1 - latC) * kz;
	const riverPts = []; for (const r of rivers) for (let k = 0; k < r.length; k += 2) riverPts.push([r[k], r[k + 1]]);
	const ponds = [], greens = [];
	for (const e of raw.elements.slice().sort((a, b) => a.id - b.id || (a.type < b.type ? -1 : 1))) {
		const k = e.tags ? kindOf(e.tags) : null; if (!k) continue;
		for (const g of ringsOf(e)) {
			const whole = g.slice(0, -1).map(place);
			// (water a river of the map runs through is that river: it is drawn already, as wide as it is)
			if (k === 'water' && (riverPts.some((p) => within(whole, p[0], p[1])) || /^(river|stream|canal|wastewater)$/.test(e.tags.water || ''))) continue;
			let pts = clip(whole, hx - 1, hz - 1); if (pts.length < 3) continue;
			let tol = LAND.FINE, simple = simplify(pts, tol); while (simple.length > LAND.MAX) { tol *= 2; simple = simplify(pts, tol); }
			pts = simple.map((p) => [r1(p[0]), r1(p[1])]).filter((p, i, all) => { const q = all[(i + all.length - 1) % all.length]; return p[0] !== q[0] || p[1] !== q[1]; });
			if (pts.length < 3) continue;
			const area = Math.abs(areaOf(pts));
			if (areaOf(pts) < 0) pts.reverse();   // (every outline goes the same way round)
			if (k === 'water') { if (area >= LAND.POND) ponds.push(pts.flat()); continue; }
			if (area < LAND.GREEN[k]) continue;
			const sport = k === 'pitch' ? String(e.tags.sport || '').split(';')[0].replace(/[^a-z_]/g, '') : '';
			greens.push({ k, p: pts.flat(), ...(sport ? { s: sport } : {}) });
		}
	}
	// ---- the railway: each running line, cut off at the map's edge; a track beside a longer one is its second track
	const inMap = (p) => Math.abs(p[0]) <= hx - 1 && Math.abs(p[1]) <= hz - 1;
	/** Where the stretch from a (on the map) to b (off it) leaves the map. */
	const edgeAt = (a, b) => { let t = 1; for (const [k, lim] of [[0, hx - 1], [1, hz - 1]]) { const d = b[k] - a[k]; if (d > 0) t = Math.min(t, (lim - a[k]) / d); else if (d < 0) t = Math.min(t, (-lim - a[k]) / d); } return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
	const line = (g, tol) => { const runs = []; let run = [], was = null; for (const q of g) { const p = place(q), on = inMap(p); if (on) { if (was && !inMap(was)) run.push(edgeAt(p, was)); run.push(p); } else { if (was && inMap(was)) run.push(edgeAt(was, p)); if (run.length > 1) runs.push(run); run = []; } was = p; } if (run.length > 1) runs.push(run); return runs.map((r) => thin(r, tol)); };
	const thin = (L, tol) => { const keep = new Uint8Array(L.length); keep[0] = keep[L.length - 1] = 1; const stack = [[0, L.length - 1]]; while (stack.length) { const [a, b] = stack.pop(), A = L[a], B = L[b], dx = B[0] - A[0], dz = B[1] - A[1], len = Math.hypot(dx, dz) || 1; let worst = 0, k = -1; for (let i = a + 1; i < b; i++) { const d = Math.abs((L[i][0] - A[0]) * dz - (L[i][1] - A[1]) * dx) / len; if (d > worst) { worst = d; k = i; } } if (worst > tol) { keep[k] = 1; stack.push([a, k], [k, b]); } } return L.filter((p, i) => keep[i]); };
	const lengthOf = (L) => { let s = 0; for (let i = 1; i < L.length; i++) s += Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return s; };
	const toLine = (L, p) => { let best = Infinity; for (let i = 1; i < L.length; i++) { const [x0, z0] = L[i - 1], [x1, z1] = L[i], vx = x1 - x0, vz = z1 - z0, t = Math.max(0, Math.min(1, ((p[0] - x0) * vx + (p[1] - z0) * vz) / (vx * vx + vz * vz || 1))); best = Math.min(best, Math.hypot(p[0] - x0 - vx * t, p[1] - z0 - vz * t)); } return best; };
	const walk = (L, step) => { const out = [L[0]]; for (let i = 1; i < L.length; i++) { const l = Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]), n = Math.max(1, Math.ceil(l / step)); for (let k = 1; k <= n; k++) out.push([L[i - 1][0] + (L[i][0] - L[i - 1][0]) * k / n, L[i - 1][1] + (L[i][1] - L[i - 1][1]) * k / n]); } return out; };
	const ways = raw.elements.filter((e) => e.type === 'way' && e.geometry && e.tags).sort((a, b) => a.id - b.id);
	const tracks = []; for (const e of ways) { const t = e.tags; if (!/^(rail|light_rail)$/.test(t.railway || '') || t.tunnel || /^(yard|siding|spur|crossover)$/.test(t.service || '')) continue; for (const L of line(e.geometry, 0.8)) if (lengthOf(L) > 12) tracks.push({ L, len: lengthOf(L), e: /contact_line|yes/.test(t.electrified || '') }); }
	tracks.sort((a, b) => b.len - a.len);
	const rails = [];
	for (const t of tracks) {
		const pts = walk(t.L, 6); let twin = null;
		for (const r of rails) if (pts.filter((p) => toLine(r.L, p) < LAND.TWIN).length > pts.length * 0.6) { twin = r; break; }
		if (twin) { twin.n = 2; twin.e = twin.e || t.e; } else rails.push({ L: t.L, n: 1, e: t.e });
	}
	// ---- the paths: a footpath or cycle path that is mostly on a green, and every cycle path. Not the pavements
	const onGreen = (p) => greens.some((q) => { const o = []; for (let i = 0; i < q.p.length; i += 2) o.push([q.p[i], q.p[i + 1]]); return within(o, p[0], p[1]); });
	let paths = [];
	for (const e of ways) { const t = e.tags; if (!/^(footway|path|cycleway|pedestrian)$/.test(t.highway || '') || /^(sidewalk|crossing)$/.test(t.footway || '') || t.tunnel || t.area === 'yes') continue; for (const L of line(e.geometry, 0.7)) { const len = lengthOf(L); if (len < LAND.PATH) continue; const pts = walk(L, 8); if (t.highway === 'cycleway' || pts.filter(onGreen).length > pts.length * 0.5) paths.push({ L, len }); } }
	paths = paths.sort((a, b) => b.len - a.len).slice(0, LAND.PATHS);
	const flat = (L) => L.map((p) => [r1(p[0]), r1(p[1])]).flat();
	// (the biggest first: a ball field in a park is laid over the park, not under it)
	const size = (p) => { const pts = []; for (let i = 0; i < p.length; i += 2) pts.push([p[i], p[i + 1]]); return Math.abs(areaOf(pts)); };
	greens.sort((a, b) => (a.k === 'pitch') - (b.k === 'pitch') || size(b.p) - size(a.p));
	return { ponds, greens, rails: rails.map((r) => ({ p: flat(r.L), n: r.n, ...(r.e ? { e: 1 } : {}) })), paths: paths.map((q) => flat(q.L)) };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const region = process.argv[2];
	if (!REGIONS[region]) { console.error('usage: node tools/b333ps_land.mjs <' + Object.keys(REGIONS).join('|') + '> --fetch | --raw <file>'); process.exit(2); }
	const rawAt = process.argv.indexOf('--raw'), file = rawAt > 0 ? process.argv[rawAt + 1] : path.join(os.tmpdir(), 'b333ps-land-' + region + '.json');
	if (process.argv.includes('--fetch')) await fetchRaw(region, file);
	const f = path.join(ROOT, 'b333ps/data', region + '.json'), map = JSON.parse(fs.readFileSync(f, 'utf8')), got = measure(region, JSON.parse(fs.readFileSync(file, 'utf8')), map.rivers || []);
	map.ponds = got.ponds; map.greens = got.greens; map.rails = got.rails; map.paths = got.paths; fs.writeFileSync(f, JSON.stringify(map));
	const n = (k) => got.greens.filter((g) => g.k === k).length;
	console.log(map.name + ': ' + got.ponds.length + ' ponds, ' + n('park') + ' parks, ' + n('grave') + ' cemeteries, ' + n('pitch') + ' playing fields, ' + n('wood') + ' woods, ' + got.rails.length + ' lines of railway (' + got.rails.filter((r) => r.e).length + ' under wires), ' + got.paths.length + ' paths -> ' + path.relative(ROOT, f) + ' (' + Math.round(fs.statSync(f).size / 1024) + ' kB)');
}
