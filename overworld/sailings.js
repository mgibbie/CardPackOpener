// sailings.js — THE S.S. ANNE'S REGIONS (the owner, 2026-12-29: "All the post game regions plus Sinnoh should be
// reachable by boat from Kanto ... From all the post game regions you can sail back to Kanto", "Use the SS Anne just
// add more travel options"). One row a region: a new region adds its row here and everything else follows: the
// S.S. ANNE lists it, and its captain stands in its arrival town, by the water or not.
//   region   its name in badges.js
//   after    whose Champion must be beaten first: JohKanto's for Sinnoh, Sinnoh's for every region after it
//   label    the ferry menu's row, and the welcome line
// (The regions past Sinnoh have theirs in regions_extra.json: regions_extra.js adds them here once they are open.)
//   map/file its arrival town; x, y where you step ashore; captain the tile the captain stands on
export const SAILINGS = [
	// PROF. ROWAN's lab, where Sinnoh's story starts; the captain is on Sandgem's east side
	{ region: 'SINNOH', after: 'JOHKANTO', label: 'Sandgem Town (Sinnoh)', map: 'MAP_SINNOH_SANDGEM_TOWN', file: 'SinnohSandgemTown', x: 12, y: 11, captain: [28, 11] },
];

export const HOME_PORT = 'SSAnne_Exterior';   // Vermilion Harbor, where the S.S. ANNE lies
// the regions past Sinnoh sail to and from Kanto only
export const isPostgame = s => !!s && s.after === 'SINNOH';
export const captainAt = mapId => SAILINGS.find(s => s.map === mapId) || null;

// Which of the ferry's rows a dock offers. `here` = the map you stand on (its file name).
export function offeredFrom(here, rows) {
	const post = isPostgame(SAILINGS.find(s => s.file === here));
	return rows.filter(d => {
		if (d.file === here) return false;
		if (post) return d.file === HOME_PORT;   // (a captain past Sinnoh sails home)
		if (d.sailing && isPostgame(d.sailing) && here !== HOME_PORT) return false;
		return !d.requires || d.requires();
	});
}
