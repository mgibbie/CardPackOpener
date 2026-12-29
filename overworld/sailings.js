// sailings.js — THE S.S. ANNE'S REGIONS (the owner, 2026-12-29: "All the post game regions plus Sinnoh should be
// reachable by boat from Kanto ... From all the post game regions you can sail back to Kanto", "Use the SS Anne just
// add more travel options"). One row a region: a new region adds its row here and everything else follows: the
// S.S. ANNE lists it, and its captain stands in its arrival town, by the water or not.
//   region   its name in badges.js
//   after    whose Champion must be beaten first: JohKanto's for Sinnoh, Sinnoh's for every region after it
//   label    the ferry menu's row, and the welcome line
//   map/file its arrival town; x, y where you step ashore; captain the tile the captain stands on
//   script   a script of that map that is the captain's talk, where they have words of their own (else: the ferry menu)
// (The regions past Sinnoh have theirs in regions_extra.json, and regions_extra.js adds them here once they are open. A row
// written here as well, UNOVA's with its captain's talk, is the one that counts; it is offered only once the region is open.)
export const SAILINGS = [
	// PROF. ROWAN's lab, where Sinnoh's story starts; the captain is on Sandgem's east side
	{ region: 'SINNOH', after: 'JOHKANTO', label: 'Sandgem Town (Sinnoh)', map: 'MAP_SINNOH_SANDGEM_TOWN', file: 'SinnohSandgemTown', x: 12, y: 11, captain: [28, 11] },
	// the south shore: the captain at the water's edge below you, on neither the way to MARLON's house nor the way to ROUTE 13
	{ region: 'UNOVA', after: 'SINNOH', label: 'Humilau City (Unova)', map: 'MAP_UNOVA_HUMILAU_CITY', file: 'UnovaHumilauCity', x: 9, y: 33, captain: [9, 34], script: 'Un_HumilauCaptainScript' },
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
