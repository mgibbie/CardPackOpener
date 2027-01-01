// regions_extra.js — THE REGIONS PAST SINNOH, one table for the whole engine (regions_extra.json): a list of the
// region.json files tools/regionkit writes, a row a region. Read once at boot, before the first map. A row's
//   region   its name (map ids are MAP_<REGION>_...)        stem   its files' first word       after   whose Champion opens it
//   open     true: players see it. Until then only its rules are known (its badges, its field moves, the region its
//            maps are in), so that whoever builds it can walk it; no ferry, no fly page, no page in the badge case
//   arrive   { map, file, x, y, captain, label }  where the S.S. ANNE puts you ashore (sailings.js)
//   needs    { file, key } a data file (under data/) and what must be in it: the data is a site of its own and can be older
//            than this code. Without it the region stays shut, whatever `open` says
//   badges   [{ name, flag, leader }] in order, more than eight or fewer as well: the badge is yours once the story sets `flag`
//   gates    { surf: 6 } a field move that asks for that many of its badges; without it, none: you come as a champion
//            or { surf: { flag, name } }: it waits for that flag of the story, and `name` is what the player still lacks
//   fly      [{ name, map, x, y, dot: [col, row], px: [x, y] }]  its page of the fly map (dot and px can be left out)
//   image    { file, w, h }  the page's picture, under data/
//   first    [{ until, text }]  its first errands, before any badge: the NEXT line says each until the story holds its flag `until` (ow_postgame.js)
//   story    [{ until, text }]  the same for a region whose road is a story and not its badges: every step up to its crown (HISUI)
//   last     [{ until, text }]  the same for its Champion, while in that region: what its story still holds after the League
// (a badge's `town` can be left out: with it the NEXT line names the leader who is up and where)
import * as Badges from './badges.js';
import { getJSON } from './engine.js';
import * as Fly from './flydata.js';
import { SAILINGS } from './sailings.js';

export const EXTRA_REGIONS = [];
let flagOf = () => false;   // the story's flags
/** The open ones that have badges: a page each in the badge case, from when you may sail there, or have been. */
export const badgePages = () => EXTRA_REGIONS.filter(r => r.open && (r.badges || []).length
	&& (Badges.isChampion(r.after || 'SINNOH') || Badges.isChampion(r.region) || Badges.count(r.region) > 0 || flagOf(r.region + '_BEGUN')));
/** The row of the region a map's file lies in, or null. */
export const rowOf = file => EXTRA_REGIONS.find(e => String(file || '').startsWith(e.stem)) || null;
/** Whether a friend's visit is no way in to this map: past SINNOH every way on hangs on a badge, and a visit sets you down
 *  beyond them all. Only that region's Champion, who has been everywhere, may be taken there. -> the region, or null */
export function shutToVisits(file) {
	const r = rowOf(file);
	return r && !Badges.isChampion(r.region) ? r.region : null;
}

/** Whether players are let into it: its row says so, and its data is there. */
export const regionOpen = name => EXTRA_REGIONS.some(r => r.region === name && r.open);

/** Take one row in; `getFlag` reads the story's flags. */
export function addRegion(row, getFlag) {
	if (EXTRA_REGIONS.some(r => r.region === row.region) || !Badges.registerRegion(row, getFlag)) return false;
	EXTRA_REGIONS.push(row); flagOf = getFlag || flagOf;
	if (!row.open) return true;
	if ((row.fly || []).length) Fly.addFlyPage(row);
	const a = row.arrive;
	if (a && !SAILINGS.some(s => s.region === row.region)) SAILINGS.push({ region: row.region, after: row.after || 'SINNOH', label: a.label, map: a.map, file: a.file, x: a.x, y: a.y, captain: a.captain || [a.x, a.y] });
	return true;
}

async function dataThere({ file, key }) {
	try { return key in await getJSON('data/' + file); } catch (e) { return false; }
}
export async function init(getFlag) {
	try {
		for (const row of await getJSON(new URL('./regions_extra.json', import.meta.url).href)) {   // (the boot waits for it: a stalled or lost request is tried again)
			if (row.open && row.needs && !await dataThere(row.needs)) { console.warn(row.region + ' stays shut: its data is not there yet', row.needs.file); row.open = false; }
			addRegion(row, getFlag);
		}
	} catch (e) { console.warn('regions_extra.json failed to load: the regions past SINNOH are not listed', e); }
}
