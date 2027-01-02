// ow_scaling.js — postgame level scaling (JohKanto wilds/trainers relative to your lead) and alternate forms (form changes, form sprites).
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import { isMegaId } from './mega.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import { statsFor } from './battle.js';
import * as Story from './events.js';
import { battle, cutscene, dialog, evolution, hud, world } from './ow_core.js';
import { offerNickname } from './ow_screens.js';
import { S } from './ow_state.js';
import { B_OUTCOME_CAUGHT, B_OUTCOME_LOST, B_OUTCOME_RAN, B_OUTCOME_WON, stageKept } from './ow_story.js';
import { addCaught, leadMon, saveParty } from './party.js';
import * as Dex from './pokedex.js';
import { WILD_BASE } from './encounters_postgame.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { whiteOut } from './ow_places.js';
import { dexMilestoneCheck, legendFaintedNotice, scriptLegendFor } from './ow_follower.js';
import { syncOverworldAchievements } from './ow_saves.js';
import { KALOS_FIVE } from './ow_kalos_legends.js';
import { ALOLA_HOME, knowsYours } from './ow_alola_legends.js';
import { PALDEA_HOME } from './ow_paldea_legends.js';
import { SINNOH_LEGENDS } from './ow_sinnoh.js';
import { spent } from './ow_unova_legends.js';
import { cutsceneCtx } from './ow_cutscenes.js';
import { postgameLevel } from './ow_rings.js';


// ---------- postgame level scaling ----------
// JOHKANTO is the postgame region. Its roster is authored for a team that has
// just won a League — Lv50-78 along the way from gym to gym — but the cap now
// runs to 255, so without this the whole region turns into a formality the moment
// you out-level it, which is exactly the content the coverage work just filled.
//
// The scale is RELATIVE, not a flat "match the player": multiplying keeps the
// gym-order ramp intact, so the first stretch stays easier than the last at every
// player level. And it only ever scales UP, capped by the level cap and by your
// own lead — the region can meet you, never outrun you.
const JOHKANTO_DESIGN_LEVEL = 60;   // the middle of the authored 50-77 band
// Read from the MAP, not the player's saved region: `magepunk_region` is which
// region you started in, and you can walk into JohKanto from either side.
// Unprefixed border maps (Seafoam, Cerulean Cave) are shared with Kanto and are
// deliberately left alone.
export function inJohKanto() { return /^MAP_JOHKANTO_/.test(world.current?.map?.id || ''); }
// SINNOH comes after JohKanto and is scaled by the same rules: its rosters were written for a new game (wild Lv2-55,
// route trainers Lv4-60) and you arrive a Champion. Each scaled region carries the measured span of its own data,
// which is mapped onto the same bands under your lead (see WILD_UNDER_LEAD / ROUTE_UNDER_LEAD below).
export function inSinnoh() { return /^MAP_SINNOH_/.test(world.current?.map?.id || ''); }
const SINNOH_BANDS = { wild: { lo: 2, hi: 55 }, route: { lo: 4, hi: 60 } };
// The regions past SINNOH come after the last League: nothing there has a level of its own. A trainer's team stands at
// your strongest, its ace 1 above; a boss's team 1 above and its ace 2. Never more, a rematch included.
export const POSTGAME_REGIONS = ['UNOVA', 'KALOS', 'ALOLA', 'GALAR', 'HISUI', 'PALDEA', 'RANSEI'];
const POSTGAME_MAP = new RegExp('^MAP_(' + POSTGAME_REGIONS.join('|') + ')_');
export function inPostgame() { return POSTGAME_MAP.test(world.current?.map?.id || ''); }
export function inUnova() { return /^MAP_UNOVA_/.test(world.current?.map?.id || ''); }
export function unovaFoeLevel(boss, ace) { return postgameLevel((boss ? 1 : 0) + (ace ? 1 : 0)); }
// the region whose battles are levelled off your lead, or null
export function scaledRegion() { return inJohKanto() ? 'JOHKANTO' : inSinnoh() ? 'SINNOH' : null; }
export function inScaledRegion() { return !!scaledRegion(); }
function partyLead() { return Math.max(1, ...((S.party || []).filter(Boolean).map(m => m.level || 1)), 1); }
// WILD ENCOUNTERS: a band below the route trainers.
//
// The old relative multiply had two faults. It CLAMPED AT YOUR LEAD, so once you
// were strong every territory from Erika's up pinned flat to the same number and
// the eight-territory ramp — the thing the whole postgame roster is organised
// around — disappeared exactly when the region was supposed to be at its
// hardest. And a wild mon at precisely your lead, on every step through the
// grass, is relentless in a way a route trainer every few screens is not.
//
// So the authored band maps onto a band under your lead, the same way the route
// trainers' does, just lower. That keeps the first gym's routes easier than the
// last one's at every player level, and stacks the region into a readable ladder:
//
//   wild  lead-20..-5   ·   route trainer  lead-12..-2
//   gym   lead+1/+2     ·   elite  +2/+3   ·   champion  +3/+5
//
// 50 and 78 are the measured span of encounters_postgame.js, not a guess. The
// waters with no postgame roster (Celadon, Pallet, Route 12...) and the two caves
// that kept Crystal's names (Mt. Moon, Diglett's Cave) hold its own tables, down
// at Lv2: those start at the level of the stretch their map is on (WILD_BASE), so
// nothing in the endgame region is a Lv2 Goldeen, nor weaker than the map before.
//
// Never DOWN, and deliberately not clamped by the level cap. The cap is keyed on
// badges in the three shared regions and says what you *should* be; your lead
// says what you *are*. Clamping to the cap made a Lv150 party fight Lv20 foes
// whenever the cap had not caught up, which is the opposite of the point.
const WILD_BAND = { lo: 50, hi: 78 };
const WILD_UNDER_LEAD = { weakest: 20, strongest: 5 };
export function wildEncounterLevel(level) {
	if (inPostgame()) return postgameLevel(Math.floor(Math.random() * 3));
	const base = WILD_BASE[world.current?.map?.id] || 0, region = scaledRegion();
	if (!region && !base) return level;   // guarded HERE, not at the call site
	level = Math.max(level, base);
	const lead = partyLead();
	if (lead <= JOHKANTO_DESIGN_LEVEL) return level;
	const band = region === 'SINNOH' ? SINNOH_BANDS.wild : WILD_BAND;
	const t = Math.max(0, Math.min(1, (level - band.lo) / (band.hi - band.lo)));
	const under = WILD_UNDER_LEAD.weakest + t * (WILD_UNDER_LEAD.strongest - WILD_UNDER_LEAD.weakest);
	return Math.max(level, Math.min(lead, Math.round(lead - under)));
}
// A legendary should never be a pushover, wherever it is: lift it toward your
// lead if you have outgrown it, but never past your lead and never DOWN, so
// Articuno at Lv50 is still a wall for a mid-game Kanto team.
export function scaleLegendaryLevel(level) {
	const lead = partyLead();
	return Math.max(level, lead);
}
// A JOHKANTO gym leader is levelled off your strongest POKeMON: the team sits one
// level above it and the ace two. Walk in under-levelled and it is a close fight;
// come back at Lv200 and it is still a close fight. Clamped to MAX_LEVEL so the
// last gyms cannot ask for a level that cannot exist.
// ROUTE TRAINERS sit in a band just under your lead.
//
// The relative scale alone PRESERVES WEAKNESS. JohKanto's 94 route trainers are
// Crystal-era rosters authored Lv23-38, so multiplying by lead/60 puts them at
// Lv58-95 against a Lv150 party — half your level, which is not a fight, and the
// region is meant to be the hardest in the game.
//
// Their ORDERING is worth keeping (a Youngster should still be easier than an Ace
// Trainer), so the authored band is mapped onto a band under your lead rather than
// flattened to a single number. Measured, not guessed: 23 and 38 are the real min
// and max ace levels across those 94.
const ROUTE_BAND = { lo: 23, hi: 38 };
const ROUTE_UNDER_LEAD = { weakest: 12, strongest: 2 };
export function routeTrainerLevel(level) {
	const region = scaledRegion();
	if (!region) return level;   // guarded HERE, not at the call site
	const lead = partyLead();
	if (lead <= JOHKANTO_DESIGN_LEVEL) return level;
	const band = region === 'SINNOH' ? SINNOH_BANDS.route : ROUTE_BAND;
	const t = Math.max(0, Math.min(1, (level - band.lo) / (band.hi - band.lo)));
	const under = ROUTE_UNDER_LEAD.weakest + t * (ROUTE_UNDER_LEAD.strongest - ROUTE_UNDER_LEAD.weakest);
	return Math.max(level, Math.min(lead, Math.round(lead - under)));
}

// gym team / ace, then the league above it. The four elites and the Champion are
// a step up from a gym rather than the same fight again — that is the whole
// shape of a league — but they are the same rule, just further ahead.
const BOSS_OVER_LEAD = { gym: [1, 2], elite: [2, 3], champion: [3, 5] };
export function bossLevelFor(kind, isAce) {
	const [team, ace] = BOSS_OVER_LEAD[kind] || BOSS_OVER_LEAD.gym;
	// (JohKanto's bosses stop where its ladder does, as they always have; Sinnoh's go on to the top of the game)
	const top = scaledRegion() === 'SINNOH' ? Badges.MAX_LEVEL : Badges.JOHKANTO_MAX_LEVEL;
	return Math.min(top, partyLead() + (isAce ? ace : team));
}
// kept as the name the gym work used; a JohKanto gym is the `gym` row above
export function gymLevelFor(isAce) { return bossLevelFor('gym', isAce); }
// Mt Silver is a JOHTO map, so inJohKanto() is false there — the league is
// recognised by its SCRIPT instead, which is also the only thing that can tell
// an elite from a champion.
export function johkantoLeagueKind(script) {
	const info = Badges.scriptInfo(script);
	return (info && (info.region === 'JOHKANTO' || info.region === 'SINNOH') && (info.kind === 'elite' || info.kind === 'champion'))
		? info.kind : null;
}

// ---------- alternate forms ----------
// A form shares its base species' DEX NUMBER — that is the only link the data
// has, since species_battle.json carries no baseSpecies/forme fields. Base first
// (the id without an underscore), then the forms in id order, so cycling is
// stable and always returns you to where you started.
let formIndex = null;
export function formsOf(speciesId) {
	if (!formIndex) {
		formIndex = new Map();
		const byNum = new Map();
		for (const [id, sp] of Object.entries(battle.data.species || {})) {
			if (id.startsWith('_') || !(sp?.num > 0)) continue;
			// a MEGA / PRIMAL is a one-battle form, never one the PRISM may leave a mon in
			if (isMegaId(id) || sp.mega || /_(mega|primal)(_|$)/.test(id)) continue;
			(byNum.get(sp.num) || byNum.set(sp.num, []).get(sp.num)).push(id);
		}
		for (const ids of byNum.values()) {
			if (ids.length < 2) continue;
			const base = ids.filter(i => !i.includes('_')).sort()[0];
			if (!base) continue;                                   // no plain base: not a form family
			const family = [base, ...ids.filter(i => i !== base).sort()];
			for (const id of family) formIndex.set(id, family);
		}
	}
	return formIndex.get(speciesId) || null;
}
// Turn a caught POKeMON into the next form its species has. Everything the mon
// earned — level, IVs, EVs, nature, friendship, nickname, moves — is ITS OWN and
// survives; only what the SPECIES decides is rebuilt.
export function cycleForm(mon) {
	const family = formsOf(mon.speciesId);
	if (!family || family.length < 2) return null;
	const next = family[(family.indexOf(mon.speciesId) + 1) % family.length];
	const sp = battle.data.species[next];
	if (!sp) return null;
	// a nickname is the player's, a species name is not — only replace the latter
	const oldName = (battle.data.species[mon.speciesId]?.name || '').toUpperCase();
	if (!mon.name || mon.name === oldName) mon.name = (sp.name || next).toUpperCase();
	mon.speciesId = next;
	mon.types = [...(sp.types || [])];
	mon.sprite = sp.sprite;
	mon.num = sp.num;
	const dmg = mon.maxHP - mon.curHP;
	mon.stats = statsFor(sp, mon.ivs || { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, mon.level, mon);
	mon.maxHP = mon.stats.hp;
	mon.curHP = Math.max(1, mon.maxHP - dmg);   // keep the wound, not the number
	Dex.markSeen(next); Dex.markCaught(next);
	dexMilestoneCheck();
	return sp.name || next;
}
// A STATIC wild battle started BY A SCRIPT: the Snorlax asleep in the road, the
// Sudowoodo posing as a tree, the Voltorb disguised as a Rocket-base switch.
//
// Both transpilers dropped the battle itself and kept everything around it, so
// these scripts played out in full and never fought: FireRed's `setwildbattle` +
// `dowildbattle` vanished, and Crystal's `loadwildmon` + `startbattle` came
// through as a `trainerbattle` with an empty trainer id. On Route 12 that meant
// using the POKe FLUTE woke the Snorlax, hid it, and moved on — the species was
// catchable nowhere in the game as a result.
//
// Blocks the script like a trainer battle does, and records the real outcome so
// the script's own `GetBattleOutcome` branch works instead of always reading WON.
// a static wild battle's result, as the script reads it (VAR_RESULT /
// GetBattleOutcome). True when the script runs on; a black-out abandons it.
// `legendFlag`: the tile legendary's flag the battle shares (scriptLegendFor),
// set as the tile battle sets it, on a catch or a win. `ko` (KALOS's and ALOLA's): the
// flag of its faint, for one that is back after the next HALL OF FAME. `known`:
// no battle at all, it knew the one you have (theirs too); the script runs on as if won.
export function staticBattleOutcome(result, legendFlag = null, ko = null) {
	if (result === 'known') { S.lastBattleOutcome = B_OUTCOME_WON; Story.setVar('VAR_RESULT', B_OUTCOME_WON); return true; }
	if (legendFlag && (result === 'victory' || (result === 'caught' && battle.lastCaught))) Story.setFlag(legendFlag);
	if (result === 'caught' && battle.lastCaught) {
		Dex.markCaught(battle.lastCaught.speciesId); dexMilestoneCheck();
		const where = addCaught(S.party, battle.lastCaught);
		hud.textContent = `${battle.lastCaught.name} ${where === 'party' ? 'joined the party!' : 'was sent to the box'}`;
		offerNickname(battle.lastCaught);
		if (legendFlag) syncOverworldAchievements();
		S.lastBattleOutcome = B_OUTCOME_CAUGHT;
		Story.setVar('VAR_RESULT', B_OUTCOME_CAUGHT);
		// a CAUGHT static leaves through its map's ON_RESUME, not its script: every
		// Emerald one is `call_if_set FLAG_SYS_CTRL_OBJ_DELETE, ..TryRemove..` ->
		// GetBattleOutcome == CAUGHT -> removeobject VAR_LAST_TALKED, run on the
		// return from battle while the script still holds the flag. This port never
		// runs ON_RESUME after a battle, so a caught Frontier SUDOWOODO stayed in
		// the channel (and came back on every visit). Same rule, here.
		if (Story.getFlag('FLAG_SYS_CTRL_OBJ_DELETE')) cutsceneCtx().hideObj?.('VAR_LAST_TALKED');
		return true;
	}
	if (result === 'victory') {
		if (ko) { Story.setFlag(ko); legendFaintedNotice([...KALOS_FIVE, ...ALOLA_HOME, ...PALDEA_HOME].find(e => e.ko === ko)); }
		S.lastBattleOutcome = B_OUTCOME_WON;
		Story.setVar('VAR_RESULT', B_OUTCOME_WON);
		evolution.check(S.party, battle.data);
		saveParty(S.party);
		return true;
	}
	if (result === 'defeat') {
		// blacked out: heal and abandon the rest of the script, as trainer
		// battles do. Note the static is GONE either way — the decomp scripts
		// set the object's hide flag before the battle, not after, so losing to
		// the Route 12 Snorlax costs you that Snorlax. That is what the original
		// does, and the second one on Route 16 is the game's own second chance.
		S.lastBattleOutcome = B_OUTCOME_LOST;
		Story.setVar('VAR_RESULT', B_OUTCOME_LOST);
		whiteOut();
		cutscene.stop();
		return false;
	}
	// ran / it fled — the decomp scripts treat RAN the same as WON (the
	// encounter is over and the object goes away), so let the script run on
	S.lastBattleOutcome = B_OUTCOME_RAN;
	Story.setVar('VAR_RESULT', B_OUTCOME_RAN);
	saveParty(S.party);
	return true;
}
// THE RETURN FROM A BATTLE RUNS THE MAP'S ON_RESUME SCRIPT (CB2_ReturnToField ->
// RunOnResumeMapScript), BEFORE the script that started the battle goes on past
// `dowildbattle` — while that script still holds FLAG_SYS_SPECIAL_WILD_BATTLE /
// FLAG_SYS_CTRL_OBJ_DELETE. That is where every FireRed/Emerald static encounter
// leaves the map: Route 16's `Route16_OnResume: call_if_set
// FLAG_SYS_SPECIAL_WILD_BATTLE, ..RemoveSnorlax` -> `removeobject VAR_LAST_TALKED`.
// Its own script only sets the hide flag (read on the next map load) and says
// "SNORLAX calmed down and returned to the mountains", so with no ON_RESUME here
// the beaten or fled SNORLAX went on lying across the road — solid, and good for
// another full Lv30 battle — until you left and came back (2026-11-03, Instinct).
// Pushed as a call onto the paused script, so it runs at exactly that point.
export function runOnResumeAfterBattle() {
	const label = S.mapScripts?.__map__?.onResume;
	if (!label || !cutscene.cur || cutscene.cur.program !== S.mapScripts) return false;
	return cutscene.callLabel(label);
}
// which object_event the script came from (VAR_LAST_TALKED: the ball or mon it
// removes). By index: a FireRed item ball has no local_id.
function staticObjIndex() {
	const ev = (cutscene.cur?.ctx?.talker || S.lastTalkedNpc)?.ev;
	const i = ev ? (world.current?.map?.object_events || []).indexOf(ev) : -1;
	return i >= 0 ? i : null;
}
// opts.noCatch (UNOVA's last room): a stand-in nobody can catch, so it is not the legendary of that name you may meet later
// opts.boss (the regions after it): one of a kind, which stands as high as a boss and has a legendary's music
export function startScriptedWildBattle(species, level, opts) {
	if (!species || !battle.data?.species?.[species]) return 'skip';
	if (!S.party || !leadMon(S.party) || battle.blocking) return 'skip';
	// a legendary the tile system also places here shares its flag: once caught
	// or beaten either way, the script's battle doesn't happen (nothing to fight)
	const leg = opts?.noCatch ? null : scriptLegendFor(species);
	// one of KALOS's or ALOLA's, and you have it (from a ring): a word instead of a battle, and the scene goes on as if you had won.
	// (Only a battle of the story comes to this: everywhere else it does not stand there, ow_kalos_legends.js. As RAN, the story would stop there.)
	if (knowsYours(leg)) {
		staticBattleOutcome('known');
		dialog.open(leg.knows, () => cutscene.resume());
		return 'wait';
	}
	if (leg && !leg.knows && spent(leg)) { S.lastBattleOutcome = B_OUTCOME_RAN; return 'skip'; }
	const legend = !!leg || !!opts?.boss || (inUnova() && species === 'genesect') || (inSinnoh() && SINNOH_LEGENDS.includes(species));
	if (inPostgame()) level = legend ? postgameLevel(2) : wildEncounterLevel(level);
	else if (legend) level = scaleLegendaryLevel(level);
	else if (inSinnoh()) level = wildEncounterLevel(level);   // (DRIFLOON, SPIRITOMB, a honey tree's: they stood at Lv 22 where the grass beside them was yours)
	Dex.markSeen(species);
	S.scriptedWildCount = (S.scriptedWildCount || 0) + 1;   // a scripted ball's encounter happened (ow_input runScriptedBall)
	// the script stands just past its wildbattle op: a reload mid-fight resumes
	// the battle AND, once it ends, the rest of that script (ow_battleresume
	// 'static') — the fought flag, the object's removal. A plain wild ending left
	// Power Plant's ELECTRODE item on the floor, unfought (2026-10-06, Instinct).
	const frames = cutscene.bookmark(1);
	battle.endSpec = frames
		? { kind: 'static', map: world.current?.name || null, frames, obj: staticObjIndex(), ...stageKept(), ...(leg ? { legendFlag: leg.flag, ...(leg.knows ? { ko: leg.ko } : {}) } : {}) }
		: { kind: 'wild' };
	if (legend) battle.themeHint = 'legendary';
	battle.start(S.party, species, level, result => {
		if (!staticBattleOutcome(result, leg?.flag, leg?.knows ? leg.ko : null)) return;
		runOnResumeAfterBattle();
		cutscene.resume();
	}, null, opts || {});
	return 'wait';
}
// FireRed's `special StartMarowakBattle` (Pokémon Tower 6F). Unimplemented, it
// did nothing and the script read a STALE VAR_RESULT: with the SILPH SCOPE in the
// bag no battle ever started and the stairs to Mr. Fuji stayed shut (2026-10-03).
// battle_setup.c: with the Scope it's a battle vs MAROWAK Lv30 that can't be
// caught; CB2_EndMarowakBattle then sets VAR_RESULT = FALSE only when the player
// WON (the script calms the spirit and opens the stairs), TRUE otherwise (forced
// back down), and a loss whites out. Without the Scope the GHOST can't be
// identified and you can only run — same as RAN, so VAR_RESULT = TRUE.
export function startMarowakBattle() {
	const scope = Bag.count('silphscope') > 0;
	if (!scope || !S.party || !leadMon(S.party) || battle.blocking || !battle.data?.species?.marowak) {
		Story.setVar('VAR_RESULT', 1);
		return;
	}
	Dex.markSeen('marowak');
	battle.endSpec = { kind: 'wild' };
	battle.start(S.party, 'marowak', 30, result => {
		if (result === 'victory') {
			S.lastBattleOutcome = B_OUTCOME_WON;
			Story.setVar('VAR_RESULT', 0);
			evolution.check(S.party, battle.data);
			saveParty(S.party);
			cutscene.resume();
		} else if (result === 'defeat') {
			S.lastBattleOutcome = B_OUTCOME_LOST;
			Story.setVar('VAR_RESULT', 1);
			whiteOut();
			cutscene.stop();
		} else {
			S.lastBattleOutcome = B_OUTCOME_RAN;
			Story.setVar('VAR_RESULT', 1);
			saveParty(S.party);
			cutscene.resume();
		}
	}, null, { noCatch: true });
	return 'wait';
}
export function startCutscene(steps, onDone) {
	if (cutscene.blocking) return;
	cutscene.start(steps, cutsceneCtx(), onDone);
}
