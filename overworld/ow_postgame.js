// ow_postgame.js — the postgame arc as guidance: JohKanto's gyms, the legendary hunt's counter (it starts when SINNOH is won: ow_rings.js) and rumors, and the objective / quest-log rows that point at them (split from main.js).
import * as Badges from './badges.js';
import { GYM_LINE } from './blockers.js';
import { SHARED_REGIONS, johKantoOpen } from './johkanto_gate.js';
import * as Story from './events.js';
import { battle, world } from './ow_core.js';
import { ALOLA_HOME, alolaHints, alolaLegendsCaught } from './ow_alola_legends.js';
import { GALAR_HOME, galarHints, galarLegendsCaught } from './ow_galar_legends.js';
import { HISUI_HOME, hisuiHints, hisuiLegendsCaught } from './ow_hisui_legends.js';
import { PALDEA_HOME, paldeaHints, paldeaLegendsCaught } from './ow_paldea_legends.js';
import { KALOS_FIVE, kalosHints, kalosLegendsCaught } from './ow_kalos_legends.js';
import { LEGENDARY_ENCOUNTERS } from './ow_legendaries.js';
import { SINNOH_ROSTER } from './ow_sinnoh.js';
import { UNOVA_THIRTEEN, openHints, unovaLegendsCaught } from './ow_unova_legends.js';
import * as Dex from './pokedex.js';
import { EXTRA_REGIONS } from './regions_extra.js';

// ---------- the postgame arc, as guidance ----------
// The content exists (JohKanto's 8 gyms, the Mt Silver league, SINNOH, then the legendaries); this is the layer that TELLS the player so. Lives here rather
// than quest.js because it reads the legendary registry, which is main's.
// In the order the guards of blockers.js hold (the owner, 2026-12-29), not the order of the badge case
const JOHKANTO_GYMS = GYM_LINE.JOHKANTO;
// the first of them still unbeaten: whatever a save took out of turn, the guards leave this one open
const nextJohkanto = () => JOHKANTO_GYMS.find(([, , badge]) => !Badges.has('JOHKANTO', badge));
// every legendary the game holds: the placed ones (a map may hold several: an array), and SINNOH's, UNOVA's, KALOS's and ALOLA's, met there
const paldeaHome = () => (EXTRA_REGIONS.some(r => r.region === 'PALDEA') ? PALDEA_HOME : []);   // (they count once it can be reached)
export function legendRoster() {
	return [...new Set([...Object.values(LEGENDARY_ENCOUNTERS).flat().map(e => e.species), ...SINNOH_ROSTER, ...UNOVA_THIRTEEN.map(e => e.species), ...KALOS_FIVE.map(e => e.species), ...ALOLA_HOME.map(e => e.species), ...GALAR_HOME.map(e => e.species), ...HISUI_HOME.map(e => e.species), ...paldeaHome().map(e => e.species)])];
}
export function legendStats() {
	const species = legendRoster();
	return { caught: species.filter(s => Dex.isCaught(s)).length, total: species.length };
}
// one uncaught legend's lair, as a rumor: only one that is standing there now (its gate open, and not already beaten)
function legendRumor() {
	const entry = Object.entries(LEGENDARY_ENCOUNTERS).flatMap(([map, v]) => [v].flat().map(e => [map, e]))
		.find(([, e]) => !e.home && !Dex.isCaught(e.species) && !Story.getFlag(e.flag) && (!e.requires || e.requires()));
	if (!entry) return openHints()[0] || kalosHints()[0] || alolaHints()[0] || galarHints()[0] || hisuiHints()[0] || paldeaHints()[0] || null;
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
	// the regions past it (regions_extra.json) open on SINNOH's, and are played in any order: the one you are in comes first,
	// then one you have begun, then the ones the S.S. ANNE would take you to. (The hunt goes on until you sail.)
	const open = landsAhead(), here = world.current?.name || '';
	const on = open.filter(begun).sort((a, b) => here.startsWith(b.stem) - here.startsWith(a.stem))[0];
	if (on && here.startsWith(on.stem)) return landLine(on);
	// (a region whose story goes on after its League tells you what is next while you are there)
	const errand = EXTRA_REGIONS.find(r => r.last && here.startsWith(r.stem) && Badges.isChampion(r.region))?.last.find(e => !Story.getFlag(e.until));
	if (errand) return errand.text;
	if (on) return landLine(on);
	if (open.length) {
		const to = open.map(r => `${townOf(r)} in ${r.region}`);
		return `${to.length > 1 ? 'New lands are' : 'A new land is'} open: from VERMILION HARBOR the S.S. ANNE now sails to ${to.length > 1 ? `${to.slice(0, -1).join(', ')} and ${to.at(-1)}` : to[0]}. ${huntLine()}`;
	}
	return huntLine() || 'Every League is won and every legend is caught. The world is yours to wander.';
}
// ---------- the regions past SINNOH ----------
const begun = r => Story.getFlag(r.region + '_BEGUN');
const landsAhead = () => EXTRA_REGIONS.filter(r => r.open && r.arrive && Badges.isChampion(r.after || 'SINNOH') && !Badges.isChampion(r.region));
const townOf = r => r.arrive.label.replace(/\s*\(.*\)$/, '').toUpperCase();
/** Where the one you are in points: its first errands, its GYMS one by one, its League. */
function landLine(r) {
	const list = Badges.list(r.region), left = list.filter(b => !b.earned).length;
	const step = (r.story || []).find(e => !Story.getFlag(e.until));   // (a region that goes by its story and not by its badges)
	if (step) return step.text;
	if (!left) return `All ${list.length} ${r.region} ${r.marks || 'badges'}! The ${r.region} POKeMON LEAGUE waits ${r.league || 'beyond Victory Road'}.`;
	const errand = left === list.length && (r.first || []).find(e => !Story.getFlag(e.until));
	if (errand) return errand.text;
	const up = r.badges[list.findIndex(b => !b.earned)];
	return `${r.region} awaits: ${left} of its ${r.walls || 'GYMS'} remain.${up.town ? ` Next: ${up.leader.toUpperCase()}, ${up.town.toUpperCase()}.` : ''}`;
}
// ...", in HOOPA's rings, in UNOVA, in KALOS, in ALOLA, in GALAR, in HISUI and in PALDEA": only the places that still hide one you have not caught
function whereabouts() {
	const some = list => list.some(e => !Dex.isCaught(e.species));
	const at = [
		some(Object.values(LEGENDARY_ENCOUNTERS).flat().filter(e => e.ring)) && "HOOPA's rings",
		some(UNOVA_THIRTEEN) && 'UNOVA', some(KALOS_FIVE) && 'KALOS', some(ALOLA_HOME) && 'ALOLA', some(GALAR_HOME) && 'GALAR', some(HISUI_HOME) && 'HISUI', some(paldeaHome()) && 'PALDEA',
	].filter(Boolean).map(p => 'in ' + p);
	return at.length ? `, ${at.slice(0, -1).join(', ')}${at.length > 1 ? ' and ' : ''}${at.at(-1)}` : '';
}
// the legendaries still out there, and where one is ('' once all are caught)
function huntLine() {
	const { caught, total } = legendStats();
	if (caught >= total) return '';
	// UNOVA's, KALOS's, ALOLA's, GALAR's, HISUI's and PALDEA's are met there, each its own way: a region you have begun gives its hint, the one you are in first
	const hints = [['Unova', 'UNOVA_BEGUN', openHints], ['Kalos', 'KALOS_BEGUN', kalosHints], ['Alola', 'ALOLA_BEGUN', alolaHints], ['Galar', 'GALAR_BEGUN', galarHints], ['Hisui', 'HISUI_BEGUN', hisuiHints], ['Paldea', 'PALDEA_BEGUN', paldeaHints]].filter(([, on]) => Story.getFlag(on));
	hints.sort((a, b) => (world.current?.name || '').startsWith(b[0]) - (world.current?.name || '').startsWith(a[0]));
	const own = hints.map(([, , open]) => open()[0]).find(Boolean);
	return `${total - caught} legendary POKeMON are still out there${whereabouts()} (${caught}/${total}). ${own || legendRumor() || ''}`;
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
	// a row for each region past SINNOH that is open, whichever you take first
	if (Badges.isChampion('SINNOH')) for (const r of EXTRA_REGIONS.filter(e => e.open)) {
		const won = Badges.isChampion(r.region), n = Badges.count(r.region), of = Badges.list(r.region).length;
		rows.push({ label: won ? `${r.region}: CHAMPION` : begun(r) ? `${r.region}: ${n}/${of} ${(r.marks || 'badges').toUpperCase()}` : `${r.region}: S.S. ANNE, VERMILION HARBOR`, state: won ? 'done' : 'current', past: true });
	}
	const { caught, total } = legendStats();
	rows.push({ label: `LEGENDS — ${caught}/${total}`, state: caught >= total ? 'done' : (Badges.isChampion('SINNOH') ? 'current' : 'locked'), past: Badges.isChampion('SINNOH') });
	if (Story.getFlag('UNOVA_BEGUN')) {
		const n = unovaLegendsCaught();
		rows.push({ label: `LEGENDS OF UNOVA — ${n}/13`, state: n >= 13 ? 'done' : 'current', past: true });
		for (const label of openHints().slice(0, 4)) rows.push({ label, state: 'current', past: true });
	}
	if (Story.getFlag('KALOS_BEGUN')) {
		const n = kalosLegendsCaught(), of = KALOS_FIVE.length;
		rows.push({ label: `LEGENDS OF KALOS — ${n}/${of}`, state: n >= of ? 'done' : 'current', past: true });
		for (const label of kalosHints()) rows.push({ label, state: 'current', past: true });
	}
	if (Story.getFlag('ALOLA_BEGUN')) {
		const n = alolaLegendsCaught(), of = ALOLA_HOME.length;
		rows.push({ label: `LEGENDS OF ALOLA — ${n}/${of}`, state: n >= of ? 'done' : 'current', past: true });
		for (const label of alolaHints().slice(0, 5)) rows.push({ label, state: 'current', past: true });
	}
	if (Story.getFlag('GALAR_BEGUN')) {
		const n = galarLegendsCaught(), of = GALAR_HOME.length;
		rows.push({ label: `LEGENDS OF GALAR — ${n}/${of}`, state: n >= of ? 'done' : 'current', past: true });
		for (const label of galarHints()) rows.push({ label, state: 'current', past: true });
	}
	if (Story.getFlag('HISUI_BEGUN')) {
		const n = hisuiLegendsCaught(), of = HISUI_HOME.length;
		rows.push({ label: `LEGENDS OF HISUI — ${n}/${of}`, state: n >= of ? 'done' : 'current', past: true });
		for (const label of hisuiHints()) rows.push({ label, state: 'current', past: true });
	}
	if (Story.getFlag('PALDEA_BEGUN')) {
		const n = paldeaLegendsCaught(), of = PALDEA_HOME.length;
		rows.push({ label: `LEGENDS OF PALDEA — ${n}/${of}`, state: n >= of ? 'done' : 'current', past: true });
		for (const label of paldeaHints()) rows.push({ label, state: 'current', past: true });
	}
	return rows;
}
