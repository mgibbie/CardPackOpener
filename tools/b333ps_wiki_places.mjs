// tools/b333ps_wiki_places.mjs — writes designwiki/games/b333ps_places.js: where the b333ps simulator's landmarks,
// shopkeepers and friends stand, read off the towns the game itself plans. The wiki's list of pages has to be known as
// its module loads, and planning three towns in the browser takes seconds; so it is written down here, and
// overworld/tests/designwiki_b333ps_test.mjs fails when a town has moved on without it.
//   node tools/b333ps_wiki_places.mjs            rewrites the file
//   import { places, source } from …             what it holds, and its text
import fs from 'node:fs';
import { pathToFileURL } from 'node:url';
import { planCity } from '../b333ps/js/citymap.js';
import { REGIONS } from '../b333ps/js/regions.js';
import { loadRoads } from '../b333ps/js/roads.js';
import { planPlaces, doorOf } from '../b333ps/js/orders.js';
import { roster, settle } from '../b333ps/js/people.js';
import { planShops, planStores } from '../b333ps/js/shops.js';
import { catalogue, planArtists } from '../b333ps/js/songs.js';

const root = new URL('../', import.meta.url), json = (p) => JSON.parse(fs.readFileSync(new URL(p, root), 'utf8'));
const slug = (s) => s.toLowerCase().replace(/[’'.]/g, '').replace(/^the /, '').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const r1 = (x) => Math.round(x * 10) / 10, r3 = (x) => Math.round(x * 1000) / 1000;

export function places() {
	const songs = catalogue(json('b333ps/data/songs.json')), marks = [], shops = [], friends = [];
	for (const region of Object.keys(REGIONS)) {
		const raw = json('b333ps/data/' + region + '.json'), R = loadRoads(raw), plan = planCity(R, 401, REGIONS[region].city), P = planPlaces(R, plan), home = region === 'pawtucket';
		const people = settle(roster(), region, plan, P, doorOf).map((q) => q.b), first = home ? planShops(plan, P, people) : [], artists = home ? planArtists(songs, plan, P, [...people, ...first.map((q) => q.b)]) : [];
		const stores = planStores(plan, P, [...people, ...first.map((q) => q.b), ...artists.map((q) => q.b)], region, first.map((q) => q.door));
		const eats = new Set(P.restaurants.map((q) => q.b)), here = [...plan.buildings, ...plan.props];
		for (const b of here) {
			if (!b.model || eats.has(plan.buildings.indexOf(b))) continue;   // (a landmark that is somebody's restaurant is on the restaurants' pages)
			marks.push({ region, name: b.name, kind: b.kind, model: b.model, tone: b.tone || 0, x: r1(b.x), z: r1(b.z), hx: r1(b.hx), hy: r1(b.hy), hz: r1(b.hz), ...(b.span ? { span: b.span } : {}), ...(b.road ? { road: b.road } : {}) });
		}
		for (const q of raw.landmarks || []) if (!here.some((b) => b.name === q.name)) marks.push({ region, name: q.name, x: r1(q.x), z: r1(q.z) });
		for (const q of [...first, ...stores]) shops.push({ id: q.id.replace(/:/g, '-'), region, who: q.who, title: q.title, says: q.says, stock: [...(q.stock || [])], x: r1(q.door.x), z: r1(q.door.z), sex: q.sex, look: q.look });
		for (const q of artists) friends.push({ id: slug(q.name), region, name: q.name, x: r1(q.door.x), z: r1(q.door.z), sex: q.sex, look: q.look });
	}
	const times = new Map(); for (const q of marks) times.set(slug(q.name), (times.get(slug(q.name)) || 0) + 1);
	return { LANDMARKS: marks.map((q) => ({ id: slug(q.name) + (times.get(slug(q.name)) > 1 ? '-' + q.region : ''), ...q })), SHOPS: shops, FRIENDS: friends };
}
const tidy = (v) => JSON.stringify(v, (k, x) => (typeof x === 'number' ? r3(x) : x));
export function source() {
	const all = places();
	return ['// designwiki/games/b333ps_places.js — WRITTEN BY tools/b333ps_wiki_places.mjs: do not edit, run it again.',
		'// The landmarks, shopkeepers and friends of the b333ps simulator, and where they stand on its maps.',
		...Object.entries(all).map(([k, l]) => 'export const ' + k + ' = [\n' + l.map((q) => '  ' + tidy(q) + ',').join('\n') + '\n];'), ''].join('\n');
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	const out = new URL('designwiki/games/b333ps_places.js', root), s = source();
	fs.writeFileSync(out, s); const n = places();
	console.log(Object.entries(n).map(([k, l]) => k + ' ' + l.length).join(', ') + ', ' + s.length + ' bytes');
}
