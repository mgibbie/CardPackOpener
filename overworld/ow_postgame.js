// ow_postgame.js — the postgame arc as guidance: JohKanto's gyms, the legendary hunt's counter (it starts when SINNOH is won: ow_rings.js) and rumors, and the objective / quest-log rows that point at them (split from main.js).
import * as Badges from './badges.js';
import { GYM_LINE } from './blockers.js';
import { SHARED_REGIONS, johKantoOpen } from './johkanto_gate.js';
import * as Story from './events.js';
import { battle } from './ow_core.js';
import { LEGENDARY_ENCOUNTERS } from './ow_legendaries.js';
import { SINNOH_ROSTER } from './ow_sinnoh.js';
import { UNOVA_THIRTEEN, openHints, unovaLegendsCaught } from './ow_unova_legends.js';
import * as Dex from './pokedex.js';
import * as Fly from './flydata.js';

// ---------- the postgame arc, as guidance ----------
// The content exists (JohKanto's 8 gyms, the Mt Silver league, SINNOH, then the legendaries); this is the layer that TELLS the player so. Lives here rather
// than quest.js because it reads the legendary registry, which is main's.
// In the order the guards of blockers.js hold (the owner, 2026-12-29), not the order of the badge case
const JOHKANTO_GYMS = GYM_LINE.JOHKANTO;
// the first of them still unbeaten: whatever a save took out of turn, the guards leave this one open
const nextJohkanto = () => JOHKANTO_GYMS.find(([, , badge]) => !Badges.has('JOHKANTO', badge));
// every legendary the game holds: the placed ones (a map may hold several: an array) and SINNOH's, met by its scripts
export function legendRoster() {
	return [...new Set([...Object.values(LEGENDARY_ENCOUNTERS).flat().map(e => e.species), ...SINNOH_ROSTER, ...UNOVA_THIRTEEN.map(e => e.species)])];
}
export function legendStats() {
	const species = legendRoster();
	return { caught: species.filter(s => Dex.isCaught(s)).length, total: species.length };
}
// one uncaught legend's lair, as a rumor: only one that is standing there now (its gate open, and not already beaten)
function legendRumor() {
	const entry = Object.entries(LEGENDARY_ENCOUNTERS).flatMap(([map, v]) => [v].flat().map(e => [map, e]))
		.find(([, e]) => !e.home && !Dex.isCaught(e.species) && !Story.getFlag(e.flag) && (!e.requires || e.requires()));
	if (!entry) return openHints()[0] || null;
	const pretty = entry[0].replace(/^MAP_(JOHKANTO_)?/, '').replace(/_/g, ' ');
	return `Rumor places ${(battle.data?.species?.[entry[1].species]?.name || entry[1].species).toUpperCase()} in ${pretty}.`;
}
export function postgameObjective() {
	// JohKanto — the postgame — opens on the GRAND CHAMPION crown (johkanto_gate.js)
	if (!johKantoOpen()) {
		if (!SHARED_REGIONS.some(r => Badges.isChampion(r))) return null;
		const left = SHARED_REGIONS.filter(r => !Badges.isChampion(r));
		return `Champion! Now conquer the ${left.join(' and ')} POKeMON LEAGUE${left.length > 1 ? 'S' : ''} — only the GRAND CHAMPION may travel to the KANTO of old.`;
	}
	const jk = Badges.count('JOHKANTO');
	if (!Story.getFlag('beat_red')) {
		if (jk >= 8) return 'All 16 badges! The silent trainer RED waits at the summit of MT SILVER.';
		// the way in is Crystal's: ELM's S.S. TICKET, the S.S. AQUA, and the MAGNET
		// TRAIN only once the POWER PLANT runs again (and the COPYCAT's PASS). Once ashore at VERMILION it is the first gym
		const ashore = Story.getFlag('EVENT_FAST_SHIP_FIRST_TIME') || Story.getFlag('EVENT_RESTORED_POWER_TO_KANTO');
		if (jk === 0 && !ashore && !Story.getFlag('EVENT_GOT_SS_TICKET_FROM_ELM'))
			return 'PROF. ELM has something for you in NEW BARK TOWN — then the S.S. AQUA sails from OLIVINE to the KANTO of old.';
		if (jk === 0 && !ashore)
			return 'The S.S. AQUA sails from OLIVINE PORT to the KANTO of old (Mondays and Fridays). Show the sailor your S.S. TICKET.';
		const [leader, town] = nextJohkanto();
		// MISTY stays away until the POWER PLANT runs again, BLUE until you have met him on CINNABAR
		const where = leader === 'MISTY' && !Story.getFlag('EVENT_RETURNED_MACHINE_PART') ? 'The POWER PLANT on ROUTE 10 needs help before MISTY comes back to CERULEAN CITY.'
			: leader === 'BLUE' && Story.getFlag('EVENT_VIRIDIAN_GYM_BLUE') ? 'BLUE is away from his GYM in VIRIDIAN CITY. Look for him on CINNABAR ISLAND.' : `Next: ${leader}, ${town}.`;
		return `The KANTO of old awaits — ${8 - jk} of its GYMS remain. ${where}`;
	}
	// SINNOH opens on that crown: until its League is won it is where the game points
	if (!Badges.isChampion('SINNOH')) {
		const sn = Badges.count('SINNOH');
		if (!Story.getFlag('sinnoh_starter_given')) return 'RED has fallen. A new land is open: any FERRY now sails to SANDGEM TOWN in SINNOH, where PROF. ROWAN is expecting you.';
		return sn >= 8 ? 'All 8 SINNOH badges! The SINNOH POKeMON LEAGUE waits beyond Victory Road.' : `SINNOH awaits: ${8 - sn} of its GYMS remain.`;
	}
	// UNOVA opens on SINNOH's, once its row says so (regions_extra.json), and is next
	if (Badges.isExtraRegion('UNOVA') && Fly.FLY.unova && !Badges.isChampion('UNOVA')) {
		const un = Badges.count('UNOVA');
		if (!Story.getFlag('UNOVA_BEGUN')) return `A new land is open: from VERMILION HARBOR the S.S. ANNE now sails to HUMILAU CITY in UNOVA. ${huntLine()}`;   // (the hunt goes on until you sail)
		if (un >= 8) return 'All 8 UNOVA badges! The UNOVA POKeMON LEAGUE waits beyond Victory Road.';
		return un || Story.getFlag('EVENT_UNOVA_GOT_A_POKEMON_FROM_ELM') ? `UNOVA awaits: ${8 - un} of its GYMS remain.` : 'You are ashore in UNOVA. MARLON, who runs the GYM in HUMILAU CITY, lives by the water: call at the house.';
	}
	return huntLine() || 'Every League is won and every legend is caught. The world is yours to wander.';
}
// the legendaries still out there, and where one is ('' once all are caught)
function huntLine() {
	const { caught, total } = legendStats();
	if (caught >= total) return '';
	const own = Story.getFlag('UNOVA_BEGUN') && openHints()[0];   // (UNOVA's are met there, each its own way)
	return `${total - caught} legendary POKeMON are still out there, in HOOPA's rings and in UNOVA (${caught}/${total}). ${own || legendRumor() || ''}`;
}
// quest-log rows for the same arc (appended to the region log by drawQuest)
export function postgameLog() {
	if (!johKantoOpen()) return [];
	const jk = Badges.count('JOHKANTO');
	const next = nextJohkanto();
	const rows = JOHKANTO_GYMS.map(row => ({
		label: `${row[0]} — ${row[1]}`,
		state: Badges.has('JOHKANTO', row[2]) ? 'done' : (row === next ? 'current' : 'locked'),
	}));
	rows.push({ label: 'RED — MT SILVER', state: Story.getFlag('beat_red') ? 'done' : (jk >= 8 ? 'current' : 'locked') });
	const { caught, total } = legendStats();
	rows.push({ label: `LEGENDS — ${caught}/${total}`, state: caught >= total ? 'done' : (Badges.isChampion('SINNOH') ? 'current' : 'locked') });
	if (Story.getFlag('UNOVA_BEGUN')) {
		const n = unovaLegendsCaught();
		rows.push({ label: `LEGENDS OF UNOVA — ${n}/13`, state: n >= 13 ? 'done' : 'current' });
		for (const label of openHints().slice(0, 4)) rows.push({ label, state: 'current' });
	}
	return rows;
}
