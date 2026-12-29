// regions_extra.js — THE REGIONS PAST SINNOH, one table for the whole engine (regions_extra.json): a list of the
// region.json files tools/regionkit writes, a row a region. Read once at boot, before the first map. A row's
//   region   its name (map ids are MAP_<REGION>_...)        stem   its files' first word       after   whose Champion opens it
//   open     true: players see it. Until then only its rules are known (its badges, its field moves, the region its
//            maps are in), so that whoever builds it can walk it; no ferry, no fly page, no page in the badge case
//   arrive   { map, file, x, y, captain, label }  where the S.S. ANNE puts you ashore (sailings.js)
//   badges   [{ name, flag, leader }] in order, more than eight or fewer as well: the badge is yours once the story sets `flag`
//   gates    { surf: 6 } a field move that asks for that many of its badges; without it, none: you come as a champion
//   fly      [{ name, map, x, y, dot: [col, row], px: [x, y] }]  its page of the fly map (dot and px can be left out)
//   image    { file, w, h }  the page's picture, under data/
import * as Badges from './badges.js';
import { getJSON } from './engine.js';
import * as Fly from './flydata.js';
import { SAILINGS } from './sailings.js';

export const EXTRA_REGIONS = [];
/** The open ones that have badges: a page each in the badge case. */
export const badgePages = () => EXTRA_REGIONS.filter(r => r.open && (r.badges || []).length);

/** Take one row in; `getFlag` reads the story's flags. */
export function addRegion(row, getFlag) {
	if (EXTRA_REGIONS.some(r => r.region === row.region) || !Badges.registerRegion(row, getFlag)) return false;
	EXTRA_REGIONS.push(row);
	if (!row.open) return true;
	if ((row.fly || []).length) Fly.addFlyPage(row);
	const a = row.arrive;
	if (a) SAILINGS.push({ region: row.region, after: row.after || 'SINNOH', label: a.label, map: a.map, file: a.file, x: a.x, y: a.y, captain: a.captain || [a.x, a.y] });
	return true;
}

export async function init(getFlag) {
	try {
		for (const row of await getJSON(new URL('./regions_extra.json', import.meta.url).href)) addRegion(row, getFlag);   // (the boot waits for it: a stalled or lost request is tried again)
	} catch (e) { console.warn('regions_extra.json failed to load: the regions past SINNOH are not listed', e); }
}
