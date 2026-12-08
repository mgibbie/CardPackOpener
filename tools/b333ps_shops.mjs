// tools/b333ps_shops.mjs — b333ps simulator: the real stores and businesses of each town, from OpenStreetMap (owner,
// 2026-12-08: "Make sure all the stores & businesses are accurate with proper signage even if they are not
// restaurants"). It writes `shops` into the region's map file: [[x, z, name, kind] ...], where each is on the map.
//
//   node tools/b333ps_shops.mjs <region> --fetch        ask Overpass (only the region's bounding box is sent), then write
//   node tools/b333ps_shops.mjs <region> [--raw <file>] write from a kept answer (the default: the temp folder's)
//
// What is kept: a place with a name that is a shop, a bank, a pharmacy, a filling station, somewhere to eat or drink,
// a post office, a car wash, a cinema, a hotel or a gym. What is left out: offices, surgeries and practices (their
// names are often a person's own), and anything with no name. The same answer gives the same list.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { REGIONS } from './b333ps_roads.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SHOPS = Object.freeze({ NAME: 34, SAME: 18 });   // (the longest name kept, in letters; two of one name nearer than this, in metres of game world, are one place)

const SHOP = { supermarket: 'grocery', convenience: 'grocery', greengrocer: 'grocery', butcher: 'grocery', seafood: 'grocery', deli: 'grocery', bakery: 'food', pastry: 'food', confectionery: 'food', coffee: 'food',
	chemist: 'pharmacy', hairdresser: 'salon', beauty: 'salon', tattoo: 'salon', cosmetics: 'salon', massage: 'salon',
	car_repair: 'auto', car: 'auto', car_parts: 'auto', tyres: 'auto', motorcycle: 'auto',
	clothes: 'clothes', shoes: 'clothes', jewelry: 'clothes', tailor: 'clothes', bag: 'clothes', second_hand: 'clothes', charity: 'clothes',
	alcohol: 'liquor', beverages: 'liquor', wine: 'liquor', tobacco: 'liquor', cannabis: 'liquor', e_cigarette: 'liquor',
	laundry: 'laundry', dry_cleaning: 'laundry', hardware: 'hardware', doityourself: 'hardware', paint: 'hardware', trade: 'hardware', garden_centre: 'hardware',
	mobile_phone: 'phone', electronics: 'phone', computer: 'phone', department_store: 'big', variety_store: 'big', wholesale: 'big', furniture: 'big', mall: 'big' };
const AMENITY = { pharmacy: 'pharmacy', bank: 'bank', fuel: 'gas', restaurant: 'food', fast_food: 'food', cafe: 'food', bar: 'food', pub: 'food', ice_cream: 'food', post_office: 'post', car_wash: 'auto', car_rental: 'auto', cinema: 'show', theatre: 'show' };
export const KINDS = Object.freeze([...new Set([...Object.values(SHOP), ...Object.values(AMENITY), 'shop', 'hotel', 'gym'])].sort());
/** What kind of place its tags say it is, or null: not one of ours. */
export function kindOf(t) {
	if (!t || !t.name) return null;
	if (t.shop && t.shop !== 'vacant' && t.shop !== 'no') return SHOP[t.shop] || 'shop';
	if (t.amenity && AMENITY[t.amenity]) return AMENITY[t.amenity];
	if (t.tourism === 'hotel' || t.tourism === 'motel') return 'hotel';
	if (t.leisure === 'fitness_centre') return 'gym';
	return null;
}

const query = (b) => { const box = b.join(','); return `[out:json][timeout:120];(nwr["name"]["shop"](${box});nwr["name"]["amenity"~"^(pharmacy|bank|fuel|restaurant|fast_food|cafe|bar|pub|ice_cream|post_office|car_wash|car_rental|cinema|theatre)$"](${box});nwr["name"]["tourism"~"^(hotel|motel)$"](${box});nwr["name"]["leisure"="fitness_centre"](${box}););out center tags;`; };
async function fetchRaw(region, file) {
	const r = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded', 'user-agent': 'b333ps-road-tool/0.1' }, body: 'data=' + encodeURIComponent(query(REGIONS[region].bbox)) });
	if (!r.ok) throw new Error('Overpass answered ' + r.status);
	fs.writeFileSync(file, await r.text());
}

/** The region's places, from Overpass's answer: [[x, z, name, kind] ...], in the order of their ids. */
export function measure(region, raw) {
	const R = REGIONS[region], [lat0, lon0, lat1, lon1] = R.bbox, latC = (lat0 + lat1) / 2, lonC = (lon0 + lon1) / 2, S = R.scale;
	const kx = Math.cos(latC * Math.PI / 180) * 111320 * S, kz = 110540 * S, out = [];
	for (const e of raw.elements.slice().sort((a, b) => a.id - b.id || (a.type < b.type ? -1 : 1))) {
		const k = kindOf(e.tags); if (!k) continue;
		const at = e.center || e, lat = at.lat, lon = at.lon; if (!(lat > lat0 && lat < lat1 && lon > lon0 && lon < lon1)) continue;
		const name = String(e.tags.name).replace(/\s+/g, ' ').trim(); if (!name || name.length > SHOPS.NAME) continue;
		const x = Math.round((lon - lonC) * kx * 10) / 10, z = Math.round(-(lat - latC) * kz * 10) / 10;
		if (out.some((o) => o[2] === name && Math.hypot(o[0] - x, o[1] - z) < SHOPS.SAME)) continue;
		out.push([x, z, name, k]);
	}
	return out;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const region = process.argv[2];
	if (!REGIONS[region]) { console.error('usage: node tools/b333ps_shops.mjs <' + Object.keys(REGIONS).join('|') + '> [--fetch] [--raw <file>]'); process.exit(1); }
	const rawAt = process.argv.indexOf('--raw'), file = rawAt > 0 ? process.argv[rawAt + 1] : path.join(os.tmpdir(), 'b333ps-shops-' + region + '.json');
	if (process.argv.includes('--fetch')) await fetchRaw(region, file);
	const f = path.join(ROOT, 'b333ps/data', region + '.json'), map = JSON.parse(fs.readFileSync(f, 'utf8'));
	map.shops = measure(region, JSON.parse(fs.readFileSync(file, 'utf8'))); fs.writeFileSync(f, JSON.stringify(map));
	const by = {}; for (const s of map.shops) by[s[3]] = (by[s[3]] || 0) + 1;
	console.log(region + ': ' + map.shops.length + ' places  ' + JSON.stringify(by));
}
