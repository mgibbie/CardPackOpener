// sinnoh_partners.js — the people of SINNOH who walk with you for a while and fight at your side: Cheryl through
// ETERNA FOREST, Mira out of WAYWARD CAVE, Riley on IRON ISLAND, Marley through VICTORY ROAD, Buck in STARK MOUNTAIN,
// and Barry, Dawn or Lucas for one battle each (events.js `partner` / `partnerleave` / `haspartner` / `facepartner`).
//
// Who is with you is ONE story variable, so it is in the save like any other: "KEY|what they say|the map they joined on".
// They are with you in SINNOH only: go to another region and they wait for you there.
// While they are:
//   - they walk where your lead POKeMON would (ow_follower.js),
//   - they take the ally slot of every wild and trainer battle, with a team of their own (battle.js `partner`), beside
//     your first three POKeMON that can fight; afterwards everyone is healed,
//   - you cannot SURF, climb a WATERFALL or DIVE.
// Gym and League battles you fight alone. White out and they go back to where you met them.
// Their POKeMON never enter your party, and the three who fight are a VIEW of it: the saved party is never cut down.
import { buildMon, statsFor } from './battle.js';
import * as Story from './events.js';
import { battle, world } from './ow_core.js';
import { inScaledRegion, routeTrainerLevel } from './ow_scaling.js';
import { S } from './ow_state.js';
import { healParty, saveParty } from './party.js';

export const PARTNER_VAR = 'VAR_SINNOH_PARTNER';
const ALONE = /_Gym|PokemonLeague_/;
const YOURS = 3;   // how many of your own fight beside theirs

const BARRY = [['staraptor', 42, 'closecombat aerialace takedown quickattack'], ['heracross', 42, 'closecombat brickbreak nightslash aerialace']];
const RIVAL = [['clefairy', 25, 'metronome gravity wakeupslap sing'], ['kadabra', 25, 'psybeam psychocut reflect lightscreen']];
// the last of the counterpart's team is the starter that beats yours / the one that is left, as each of them has it
const COUNTERPART = {
	TURTWIG: [...RIVAL, ['prinplup', 27, 'bubblebeam metalclaw peck growl']],
	CHIMCHAR: [...RIVAL, ['grotle', 27, 'razorleaf megadrain bite curse']],
	PIPLUP: [...RIVAL, ['monferno', 27, 'flamewheel machpunch furyswipes torment']],
	J_TURTWIG: [['piplup', 13, 'bubble pound']],
	J_CHIMCHAR: [['turtwig', 13, 'absorb tackle']],
	J_PIPLUP: [['chimchar', 13, 'ember scratch']],
};
const person = (name, sheet, iv, team) => ({ name, sheet, iv, team });
// key: name, walking sheet, IVs (all six alike), [species, level, moves]
export const PARTNERS = {
	PARTNER_CHERYL: person('CHERYL', 'data/people/sinnoh_cheryl.png', 31, [['chansey', 20, 'eggbomb refresh softboiled pound']]),
	PARTNER_MIRA: person('MIRA', 'data/people/sinnoh_mira.png', 3, [['kadabra', 26, 'confusion shockwave flash kinesis']]),
	PARTNER_RILEY: person('RILEY', 'people_extra/sinnoh_riley.png', 4, [['lucario', 41, 'metalclaw forcepalm quickattack bonerush']]),
	PARTNER_MARLEY: person('MARLEY', 'data/people/sinnoh_marley.png', 3, [['arcanine', 59, 'extremespeed firefang helpinghand agility']]),
	PARTNER_BUCK: person('BUCK', 'data/people/sinnoh_buck.png', 3, [['claydol', 63, 'psychic ancientpower lightscreen reflect']]),
	PARTNER_BARRY_CHIMCHAR: person('BARRY', 'data/people/sinnoh_barry.png', 24, [...BARRY, ['empoleon', 44, 'aquajet aerialace metalclaw swagger']]),
	PARTNER_BARRY_PIPLUP: person('BARRY', 'data/people/sinnoh_barry.png', 24, [...BARRY, ['torterra', 44, 'gigadrain bite leechseed synthesis']]),
	PARTNER_BARRY_TURTWIG: person('BARRY', 'data/people/sinnoh_barry.png', 24, [...BARRY, ['infernape', 44, 'closecombat punishment flamewheel willowisp']]),
};
for (const who of ['DAWN', 'LUCAS']) for (const [k, team] of Object.entries(COUNTERPART)) {
	PARTNERS[`PARTNER_${who}_${k}`] = person(who, `people_extra/sinnoh_${who.toLowerCase()}.png`, k[1] === '_' ? 3 : 7, team);
}

const inSinnoh = () => /^MAP_SINNOH/.test(world.current?.map?.id || '');
/** Who is with you here: { key, script, map, name, sheet, iv, team }, or null. */
export function partnerNow() {
	const v = Story.getVar(PARTNER_VAR);
	if (!v || typeof v !== 'string' || !inSinnoh()) return null;
	const [key, script, map] = v.split('|');
	return PARTNERS[key] ? { key, script: script || null, map: map || null, ...PARTNERS[key] } : null;
}
export function setPartner(key, script) {
	if (!PARTNERS[key]) { console.warn('[partner] nobody is called', key); return false; }
	Story.setVar(PARTNER_VAR, [key, script || '', world.current?.name || ''].join('|'));
	return true;
}
export function clearPartner() { Story.setVar(PARTNER_VAR, 0); }

// their team, fresh and healthy for each battle
export function partnerParty(p) {
	return p.team.map(([species, level, moves]) => {
		const mon = buildMon(species, inScaledRegion() ? routeTrainerLevel(level) : level, battle.data);
		if (!mon) return null;
		mon.ivs = { hp: p.iv, atk: p.iv, def: p.iv, spa: p.iv, spd: p.iv, spe: p.iv };
		mon.nature = 'hardy';
		mon.stats = statsFor(battle.data.species[species], mon.ivs, mon.level, mon);
		mon.maxHP = mon.curHP = mon.stats.hp;
		mon.moves = moves.split(' ').map(id => {
			const mv = battle.data.moves[id];
			return mv ? { id, name: mv.name, pp: mv.pp, maxPp: mv.pp } : null;
		}).filter(Boolean);
		return mon;
	}).filter(Boolean);
}

/** What a battle that starts now needs for the one beside you, or null when you are alone:
 *  `party` the POKeMON of yours that fight, `partner` for battle.js, `end` to go into battle.endSpec (a reload rebuilds
 *  the same view from it), `after(fn)` the ending with everyone healed first. */
export function partnerBattle() {
	const p = partnerNow();
	if (!p || !S.party || ALONE.test(world.current.name)) return null;
	return besideYou(p.name, partnerParty(p), p.key);
}
/** The same for anyone who fights beside you: his name, his team, and the key a reload knows him by. */
export function besideYou(name, team, key) {
	if (!S.party) return null;
	const picks = S.party.map((m, i) => (m && !m.egg && m.curHP > 0 ? i : -1)).filter(i => i >= 0).slice(0, YOURS);
	if (!team.length || !picks.length) return null;
	return {
		party: picks.map(i => S.party[i]), partner: { name, party: team },
		end: { partner: key, picks }, after: healedFirst,
	};
}
// (a white-out heals on its own)
export const healedFirst = fn => result => {
	if (result !== 'defeat') { healParty(S.party); saveParty(S.party); }
	return fn(result);
};
