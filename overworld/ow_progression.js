// ow_progression.js — progression: the sealed champions, badges + the Elite Four gate + the champion crown, cross-region tier rewards, the Grand Champion finale, the level curve and the level cap.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import { grantKeyStone } from './ow_mega.js';
import { phoneAfterVictory } from './phone.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import * as Story from './events.js';
import { Journal } from './journal.js';
import { battle, cutscene, dialog, evolution, hud, trainers, world } from './ow_core.js';
import { resetEliteFour, whiteOut } from './ow_places.js';
import { hoennEliteAfter } from './elite_four_scripts.js';
import { syncOverworldAchievements } from './ow_saves.js';
import { startCutscene } from './ow_scaling.js';
import { S } from './ow_state.js';
import { runScriptLabel, syncStoryVars } from './ow_story.js';
import { healParty, saveParty } from './party.js';
import * as Dex from './pokedex.js';
import { SINNOH_LEGENDS, sinnohDoneFlag } from './ow_sinnoh.js';
import { LEGENDARY_ENCOUNTERS } from './ow_legendaries.js';
import { returnUnovaRoamers } from './ow_features.js';
import { returnFaintedKalos } from './ow_kalos_legends.js';
import { returnFaintedAlola } from './ow_alola_legends.js';
import { returnFaintedPaldea } from './ow_paldea_legends.js';
import * as Quest from './quest.js';
import { safeLoad, safeSave, safeSaveStr } from './safestore.js';
import { sfx } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { battleWeatherNow } from './ow_weather.js';
import { partnerBattle } from './sinnoh_partners.js';
import { figTrainer } from './ow_figurine.js';
import { moveToMap } from './ow_transitions.js';
import {
	refreshObjective, scriptIsDisplayOnly,
} from './main.js';

// ---------- the sealed champions ----------
// BLUE and WALLACE both ship with `script: "0x0"`, so Trainers.claims() never
// spawned them. Their battle lived only in an onFrame scene gated on VAR_TEMP_1
// — and checkOnFrame skips a value-0 entry whose var was never SET, while the
// only scripts that set VAR_TEMP_1 are the champion's own EnterRoom and the Hall
// of Fame. Chicken-and-egg: two of three regions could never be completed, which
// sealed the ENTIRE post-game (Battle Frontier, 9 legendaries, 4 ferry islands,
// the Grand Champion finale). Johto only worked because Lance's object carries a
// real script.
//
// Seeding VAR_TEMP_1 was the wrong lever: it is a decomp SCRATCH var, and arming
// it globally would wake unrelated scenes — most of Hoenn's dormant onFrame set
// is Battle Frontier state machinery that must stay inert. So instead we hand
// each object the roster script that already exists for it, which routes the
// fight through the ordinary trainer pipeline exactly like Lance.
const KANTO_STARTERS = ['bulbasaur', 'charmander', 'squirtle'];
// Kanto's champion is your rival, and his team is built to counter YOUR starter,
// so the roster comes in three variants. Saves made before the starter was
// recorded fall back to whichever Kanto starter the dex says you caught.
function kantoChampionScript() {
	const saved = localStorage.getItem('magepunk_starter');
	const id = KANTO_STARTERS.includes(saved) ? saved
		: KANTO_STARTERS.find(s => Dex.isCaught(s)) || KANTO_STARTERS[0];
	return 'PokemonLeague_ChampionsRoom_EventScript_Battle' + id[0].toUpperCase() + id.slice(1);
}
const SEALED_TRAINERS = {
	MAP_POKEMON_LEAGUE_CHAMPIONS_ROOM: { OBJ_EVENT_GFX_BLUE: kantoChampionScript },
	MAP_EVER_GRANDE_CITY_CHAMPIONS_ROOM: {
		OBJ_EVENT_GFX_WALLACE: () => 'EverGrandeCity_ChampionsRoom_EventScript_Wallace',
	},
};
trainers.repairScript = (ev, mapId) => {
	if (!ev || (ev.script && ev.script !== '0x0')) return; // never overwrite a real script
	const pick = SEALED_TRAINERS[mapId]?.[ev.graphics_id];
	if (pick) ev.script = pick();
};

export function startTrainerBattle(t, foeParty, info) {
	for (const m of foeParty) Dex.markSeen(m.speciesId);
	if (!info.weather) info.weather = battleWeatherNow();   // the route's own sky
	const pal = partnerBattle();   // (SINNOH: whoever walks with you)
	if (pal) info.partner = pal.partner;
	battle.endSpec = { kind: 'trainer', script: t?.ev?.script || null, money: info.money || 0, ...pal?.end };
	const onEnd = result => {
		if (result === 'victory') {
			trainers.markDefeated(t);
			if (info.beatEvent) Story.setFlag(info.beatEvent);   // a Crystal trainer header's EVENT_BEAT_*
			// the prize is paid by battle.awardPrize(), at the moment it is announced —
			// this used to be the ONLY path that paid, which is why scripted trainers,
			// villains and rivals all showed a prize and credited nothing
			saveParty(S.party);
			// (a gym leader beaten for the first time: their ace's Poketactica figurine; any other trainer: 1 in 20, one of their team's)
			const gi = Badges.scriptInfo(t?.ev?.script), firstGym = !!(gi && gi.kind === 'gym' && !Badges.has(badgeSliceFor(gi.region), gi.id));
			onTrainerDefeated(t.ev.script); // gym badge / champion crown (before evo so the badge dialog shows)
			figTrainer(foeParty, battle.data, firstGym);
			evolution.check(S.party, battle.data);
			runPostBattleScript(t.ev.script, t);   // the beat Crystal keeps in <script>.Script
			phoneAfterVictory(t, info);   // a phone trainer offers their number / a rematch moves up a tier
		} else if (result === 'defeat') {
			whiteOut();
		}
	};
	battle.startTrainer(pal ? pal.party : S.party, foeParty, info, pal ? pal.after(onEnd) : onEnd);
}

// ---------- progression: badges, the Elite Four gate, the champion crown ----------
// HMs and the League gate by the player's chosen region; a badge is awarded for
// the region the beaten Gym Leader belongs to (from the battle-script name).
export function playerRegion() { return Badges.regionKey(localStorage.getItem('magepunk_region')); }

// a JOHTO save beating a crystal-Kanto (JohKanto) gym fills the post-game JOHKANTO
// badge slice (toward a 16-badge total + RED), NOT the standalone-Kanto game's badges
// JohKanto's gyms ARE Crystal's Kanto gyms, so their scripts map to KANTO badges
// in GYM_SCRIPT. Which slice a win actually counts for is decided by the MAP.
//
// This used to also require `playerRegion() === 'JOHTO'` — which records where you
// STARTED, not where you are. A Kanto or Hoenn starter who walked into JohKanto
// re-earned Kanto badges they already had, and `count('JOHKANTO')` stayed 0
// forever. That is not cosmetic: the postgame level cap above 100 is keyed on
// JohKanto's badge count, so for two starters in three the ladder to 255 could
// never begin. The map id is unambiguous on its own.
export function badgeSliceFor(region) {
	if (region === 'KANTO' && /^MAP_JOHKANTO/.test(world.current?.map?.id || '')) return 'JOHKANTO';
	return region;
}

// If `script` is an Elite Four/Champion battle and the player is short of that
// region's 8 badges, returns the block message; otherwise null (battle proceeds).
export function leagueGateMessage(script) {
	const info = Badges.scriptInfo(script);
	if (!info || (info.kind !== 'elite' && info.kind !== 'champion')) return null;
	const need = Badges.badgesUntilLeague(info.region);
	if (need <= 0) return null;
	return `The POKeMON LEAGUE is only open to trainers who\nhave earned all 8 badges.\n\nYou still need ${need} more.`;
}

// ---------- cross-region tier rewards ----------
// Clearing gym N in the LAST of the three regions advances the shared tier (globalTier);
// that milestone grants a scaling reward, once per tier. Items are all real bag.js ids.
export const TIER_REWARDS = {
	// the AMULET COIN lands at tier 1 on purpose: it doubles prize money, so it
	// has to arrive early to be worth anything. price: 0 means "not for sale"
	// here (same as the Master Ball and Lucky Egg), so a reward is its only route.
	1: { money: 1500, items: [['greatball', 5], ['amuletcoin', 1]], label: '$1500 + 5 GREAT BALLS + an AMULET COIN' },
	2: { money: 2000, items: [['hyperpotion', 5]], label: '$2000 + 5 HYPER POTIONS' },
	3: { money: 2500, items: [['rarecandy', 1]], label: '$2500 + a RARE CANDY' },
	4: { money: 3000, items: [['ultraball', 5]], label: '$3000 + 5 ULTRA BALLS' },
	5: { money: 3500, items: [['leftovers', 1]], label: '$3500 + LEFTOVERS' },
	6: { money: 4500, items: [['focussash', 1]], label: '$4500 + a FOCUS SASH' },
	7: { money: 6000, items: [['lifeorb', 1]], label: '$6000 + a LIFE ORB' },
	8: { money: 10000, items: [['rarecandy', 2], ['maxrevive', 3]], label: '$10000 + 2 RARE CANDIES + 3 MAX REVIVES' },
};
// grant the reward for a just-completed tier (once). Returns the reward label, or null.
export function grantTierReward(tier) {
	if (Story.getFlag('tier_reward_' + tier)) return null;
	Story.setFlag('tier_reward_' + tier);
	const r = TIER_REWARDS[tier];
	if (!r) return null;
	if (r.money) Bag.earn(r.money);
	for (const [id, n] of (r.items || [])) Bag.addItem(id, n);
	syncOverworldAchievements(); // the tier milestone feeds the profile achievements
	return r.label;
}
export function showTierRewardDialog(tier) {
	const lbl = grantTierReward(tier);
	// clearing a tier everywhere is exactly what lifts the level cap, so say so
	// here rather than letting the player discover it mid-battle
	const cap = refreshLevelCap();
	const capLine = `\n\nLEVEL CAP raised to Lv${cap}!`;
	if (lbl) dialog.open(`TIER ${tier} COMPLETE!\n\nEvery region has cleared its GYM ${tier} — the circuit opens up!\n\nReward: ${lbl}${capLine}`);
	else dialog.open(`TIER ${tier} COMPLETE!\n\nEvery region has cleared its GYM ${tier}.${capLine}`);
}

// ---------- Grand Champion finale ----------
// Becoming CHAMPION of all three shared regions is the top of the whole spine. Grant the
// capstone (once) and, when it happens live, play a finale cutscene.
export function grantGrandChampionReward() {
	if (Story.getFlag('grand_champion')) return false;
	Story.setFlag('grand_champion');
	// the KANTO of old opens the way Crystal opens it: ELM's S.S. TICKET, the S.S. AQUA
	// from OLIVINE, and only later (the POWER PLANT's MACHINE PART) the MAGNET TRAIN
	applyJohtoHallOfFame();
	Bag.earn(50000);
	Bag.addItem('rarecandy', 3);
	Bag.addItem('maxrevive', 3);
	Bag.addItem('goldtrophy', 1); Bag.registerName('goldtrophy', 'GOLD TROPHY');
	syncOverworldAchievements(); // surfaces the Grand Champion achievement on the profile
	return true;
}
// pokecrystal maps/HallOfFame.asm, the flags its Hall of Fame sets on the way to the
// credits. The port crowns its champions natively and never ran that script, so
// EVENT_BEAT_ELITE_FOUR never came on — and PROF. ELM (ElmsLab ProfElmScript) gives
// the S.S. TICKET only once it has. Under the owner rule (2026-10-12) the KANTO of
// old is the GRAND CHAMPION's, so this runs on that crown, not the JOHTO one alone.
// EVENT_RED_IN_MT_SILVER is left alone: RED's spawn is the port's own (main.js
// trainers.spawnFlagged — JohKanto's eight badges). Idempotent; a save already Grand
// Champion gets it on load (main.js).
export function applyJohtoHallOfFame() {
	if (Story.getFlag('EVENT_BEAT_ELITE_FOUR')) return false;
	Story.setFlag('EVENT_BEAT_ELITE_FOUR');
	Story.setFlag('EVENT_TELEPORT_GUY');
	Story.setFlag('EVENT_RIVAL_SPROUT_TOWER');
	Story.setFlag('EVENT_OLIVINE_PORT_SPRITES_BEFORE_HALL_OF_FAME');
	Story.clearFlag('EVENT_OLIVINE_PORT_SPRITES_AFTER_HALL_OF_FAME');
	Story.setVar('VAR_SCENE_SproutTower3F', 1); // setmapscene SPROUT_TOWER_3F, SCENE_SPROUTTOWER3F_NOOP (crystal_scenes.js)
	// never sailed? the ports stand at their ASK_ENTER_SHIP scene, as in Crystal at this
	// point (older saves were seeded at 1, LEAVE_SHIP — the sailor then refused to board)
	if (!Story.getFlag('EVENT_FAST_SHIP_FIRST_TIME')) { Story.setVar('VAR_SCENE_OlivinePort', 0); Story.setVar('VAR_SCENE_VermilionPort', 0); }
	return true;
}
export function grandChampionFinale(cb) {
	if (!grantGrandChampionReward()) { cb && cb(); return; } // already crowned — just continue
	const you = localStorage.getItem('magepunk_name') || 'You';
	startCutscene([
		{ op: 'say', text: '. . . . . . . . .' },
		{ op: 'say', text: 'CHAMPION of KANTO. CHAMPION of JOHTO. CHAMPION of HOENN.' },
		{ op: 'say', text: 'No trainer has ever held all three crowns at once — until now.' },
		{ op: 'say', text: `You are hereby named the GRAND CHAMPION of all three regions, ${you}!` },
		{ op: 'say', text: 'Received the GOLD TROPHY, 3 RARE CANDIES,\n3 MAX REVIVES, and $50000!' },
		// HallOfFame.asm's `specialphonecall SPECIALCALL_SSTICKET`: ELM rings (ElmPhoneGiftText)
		{ op: 'say', text: 'Ring ring... It\'s PROF. ELM!' },
		{ op: 'say', text: `Hello, ${you}?\nI have something here for you.` },
		{ op: 'say', text: 'Could you swing by my LAB?\nSee you later!' },
		{ op: 'say', text: 'The KANTO of old opens to you at last —\nthe S.S. AQUA sails there from OLIVINE.' },
	], cb);
}

// ---------- level-curve tune (interleave) ----------
// Vanilla gym-leader levels differ a lot at the same badge index (e.g. tier-7 Blaine L47 vs
// Pryce L31). Under the cross-region interleave you face all three same-tier gyms at one
// party level, so the laggards play as trivial pushovers. Raise each shared-region gym
// leader's team to a per-tier FLOOR (shift the whole team up; never lowers) so same-tier
// gyms are comparable. Applied once to the loaded roster data → every build path sees it.
// JohKanto (the Gen-2 Kanto dupes) is excluded.
// index = tier (the (tier+1)th gym). Lives in badges.js because the level cap is
// read off the same numbers — see Badges.levelCap.
export const TIER_LEVEL_FLOOR = Badges.TIER_LEVEL_FLOOR;

// ---------- level cap ----------
// Capped at the tier you have cleared in EVERY region at once, so you cannot
// out-level the world by racing one region ahead. Recomputed rather than stored:
// it is a pure function of the badges you hold.
export function levelCapNow() { return Badges.levelCap(Quest.globalTier()); }
// keep the battle engine's clamp in step with the badges (boot + every badge)
export function refreshLevelCap() { battle.levelCap = levelCapNow(); return battle.levelCap; }
// which regions are holding the cap down, phrased for a dialog
export function levelCapHint() {
	const tier = Quest.globalTier();
	if (tier >= 8) return 'Every gym in all three regions is behind you — the cap is off.';
	const behind = Quest.laggingRegions().map(r => r[0] + r.slice(1).toLowerCase());
	const nth = ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'][tier];
	return `Beat the ${nth} gym in ${behind.join(' and ')} to raise it to Lv${Badges.nextLevelCap(tier)}.`;
}
export function applyGymLevelFloors() {
	const rosters = trainers.data && trainers.data.rosters;
	if (!rosters) return;
	for (const region of Quest.SHARED) {
		Quest.GYMS[region].forEach((g, tier) => {
			const floor = TIER_LEVEL_FLOOR[tier] || 0;
			const leader = g.leader.toUpperCase().replace(/\s+/g, ' ').trim();
			for (const key of Object.keys(rosters)) {
				const v = rosters[key];
				if (!v || !v.party || !v.party.length || !/Gym Leader/i.test(v.class || '')) continue;
				if (/johkanto/i.test(key)) continue; // exclude the Gen-2 Kanto leader dupes
				if ((v.name || '').toUpperCase().replace(/\s+/g, ' ').trim() !== leader) continue;
				const bump = floor - Math.max(...v.party.map(p => p.l | 0));
				if (bump > 0) for (const p of v.party) p.l = (p.l | 0) + bump;
			}
		});
	}
}

// Called on any trainer victory. Gym Leaders award their badge; the Champion
// crowns you and rolls the Hall of Fame. Ordinary trainers do nothing here.
// A TRAINER'S POST-BATTLE BEAT LIVES IN A SEPARATE LABEL, AND NOTHING RAN IT.
//
// Crystal keeps what happens after you win in `<script>.Script`, alongside the
// trainer's own label. This port's plain battle path (startTrainerBattle, and
// the resume handler) only ever marked the trainer defeated — so every one of
// those beats was dead. Reported as "the last Slowpoke Well grunt's post-battle
// script never runs": beating him ends the battle and nothing else happens, so
// EVENT_CLEARED_SLOWPOKE_WELL is never set, Kurt never gives the Lure Ball, and
// Johto stops at Azalea. There is not even a `TrainerGruntM1` engage label for
// that grunt — only `TrainerGruntM1.Script` — which is why nothing reached it.
//
// 322 trainers carry a .Script; 35 do more than print text and 29 of those carry
// a story beat. Mostly the Johto phone-number registrations (Joey, Wade, Ralph
// and friends asking for your number), plus the Slowpoke Well, Sage Koji, and
// one item gift on Route 34.
//
// Display-only .Scripts are skipped: the defeat line is already shown from
// info.defeatText, and running them would just repeat it. Same classifier the
// sign_texts shadowing fix uses — a script earns the A press by doing something.
// DONE vs ATTEMPTS. Shipped as a plain "attempted" set, which burned a beat the
// moment anything interrupted it: a tester opened the TOWN MAP mid-scene, the
// watchdog stopped the cutscene 30s later, and the Slowpoke Well beat was marked
// forever with EVENT_CLEARED_SLOWPOKE_WELL still unset — the save had no path
// left to Bugsy. Marking on attempt bought loop-safety at the price of a
// permanent softlock, which is the wrong trade.
//
// So: `done` is written when the beat actually COMPLETES, and `tries` is the
// loop guard. A scene that dies partway is retried on the next map entry, and a
// beat that genuinely cannot run gives up after MAX_POSTBATTLE_TRIES.
const POSTBATTLE_KEY = 'magepunk_postbattle_v1';
const MAX_POSTBATTLE_TRIES = 3;
function postBattleStore() {
	try {
		const raw = JSON.parse(localStorage.getItem(POSTBATTLE_KEY) || '{}');
		// migrate the shipped array form: those keys were "attempted", and the ones
		// whose beat never landed deserve their retries back
		if (Array.isArray(raw)) return { done: [], tries: Object.fromEntries(raw.map(k => [k, 1])) };
		return { done: Array.isArray(raw.done) ? raw.done : [], tries: raw.tries && typeof raw.tries === 'object' ? raw.tries : {} };
	} catch (e) { return { done: [], tries: {} }; }
}
function postBattleSave(st) { safeSaveStr(POSTBATTLE_KEY, JSON.stringify(st)); }
function postBattleDone() { return new Set(postBattleStore().done); }
function markPostBattleTry(key) {
	if (!key) return 0;
	const st = postBattleStore();
	st.tries[key] = (st.tries[key] || 0) + 1;
	postBattleSave(st);
	return st.tries[key];
}
function markPostBattleDone(key) {
	if (!key) return;
	const st = postBattleStore();
	if (!st.done.includes(key)) st.done.push(key);
	postBattleSave(st);
}

export function runPostBattleScript(script, t, keyOverride) {
	if (!script || cutscene.blocking) return false;
	const elite = hoennEliteAfter(script);   // (HOENN's Elite Four: the door behind them opens)
	if (elite && S.mapScripts[elite.label]) return runScriptLabel(elite.label, t || null);
	if (S.mapScripts[script + '.__after']) return false;   // (UNOVA's trainers run their own script to its end; `.Script` is what is said later)
	const label = script + '.Script';
	const ops = S.mapScripts[label];
	if (!Array.isArray(ops) || scriptIsDisplayOnly(ops)) return false;
	const key = keyOverride || (t ? trainers.keyOf(t) : script);
	markPostBattleTry(key);                 // the loop guard, not the completion mark
	postBattlePending = key;                // (before it runs: a reload in the middle goes on with it, ow_scenekeep.js)
	let ran = false;
	// (one that breaks off at once is not pending either: the next scene to end would have been taken for it)
	try { ran = runScriptLabel(label, t || null); } catch (e) { postBattlePending = null; throw e; }
	// Completion is what counts. cutscene.run's onDone fires only when the scene
	// reaches its end — a scene that is stopped partway never calls it, so the beat
	// stays un-done and the next map entry picks it up again.
	if (!ran) postBattlePending = null;
	return ran;
}
// set while a post-battle beat is on screen; cleared by the cutscene finishing
let postBattlePending = null;
export const postBattleDue = () => postBattlePending;
export function setPostBattleDue(key) { postBattlePending = key; }
// ARMED ON MAP ENTRY, FIRED WHEN IDLE. The catch-up used to run once, at the
// instant of map entry, and give up if anything else was on screen — an
// onTransition/onFrame scene, a slow load. It also was not on the boot path at
// all, so the first entry after a page load never ran it (reported: "it ran on
// the second entry"). Now map entry just arms it, and the tick fires it the
// first frame nothing else owns the screen.
S.postBattleCatchUpArmed = false;

// ONE-TIME REPAIRS for saves written while a bug was live. Each entry is a
// condition that proves the story already moved past a beat, and the flags that
// beat should have left behind. Applied at boot; idempotent, so no marker needed.
const SAVE_REPAIRS = [
	// hideobj persisted only EVENT_* flags until 2026-09-23, so Wally and his
	// uncle reappeared outside the Mauville gym after being beaten — Wally on the
	// only tile south of the door. The beat's own hides are the missing flags.
	{ when: 'FLAG_DEFEATED_WALLY_MAUVILLE', set: ['FLAG_HIDE_MAUVILLE_CITY_WALLY', 'FLAG_HIDE_MAUVILLE_CITY_WALLYS_UNCLE'] },
	// The Meteor Falls scene stays rested (see RESTED_SCENE_OUTCOMES in ow_story.js),
	// so saves that went through Meteor Falls before 2026-09-25 never got its
	// outcomes, and the Route 112 cable-car guards never left. Meeting Prof. Cozmo
	// proves the save was inside Meteor Falls, where the scene plays.
	{ when: 'FLAG_MET_PROF_COZMO', set: ['FLAG_HIDE_METEOR_FALLS_TEAM_MAGMA', 'FLAG_HIDE_METEOR_FALLS_TEAM_AQUA',
		'FLAG_HIDE_ROUTE_112_TEAM_MAGMA', 'FLAG_MET_ARCHIE_METEOR_FALLS', 'FLAG_HIDE_FALLARBOR_TOWN_BATTLE_TENT_SCOTT'] },
	// UNOVA's LEADERS: the badge used to come after the box that tells of it, so a page closed at that box left a LEADER
	// beaten for good and a badge nobody could give (tools/import_unova_scripts.py one_breath now gives it first).
	// BURGH's also sends CHEREN to the streets of CASTELIA
	...[['MARLON', 'WAVE'], ['SHAUNTAL', 'SPOOKY'], ['BURGH', 'INSECT'], ['ROXIE', 'TOXIC'], ['CHEREN', 'BASIC'], ['CILAN', 'GARNISH'], ['SKYLA', 'JET'], ['DRAYDEN', 'LEGEND']]
		.map(([leader, badge]) => ({ when: 'EVENT_UNOVA_BEAT_' + leader, set: ['ENGINE_UNOVA_' + badge + 'BADGE'], vars: leader === 'BURGH' ? { VAR_SCENE_UnovaCasteliaCityStreets: 1 } : {} })),
];
export function repairSaves() {
	for (const r of SAVE_REPAIRS) {
		if (!Story.getFlag(r.when)) continue;
		for (const f of r.set) if (!Story.getFlag(f)) { Story.setFlag(f); console.warn('[save-repair]', r.when, '->', f); }
		for (const [v, n] of Object.entries(r.vars || {})) if (!Story.getVar(v)) { Story.setVar(v, n); console.warn('[save-repair]', r.when, '->', v, n); }   // (only one never set)
	}
}
// The watchdog stopping a beat is the ENVIRONMENT failing, not the beat — on a
// slow device it used to happen every run. Charging that as a try would still
// burn the beat after three reloads, so a watchdog kill hands the try back.
export function refundPostBattleTry() {
	if (!postBattlePending) return;
	const st = postBattleStore();
	if (st.tries[postBattlePending] > 0) st.tries[postBattlePending]--;
	postBattleSave(st);
	postBattlePending = null;
}
export function notePostBattleFinished() {
	if (postBattlePending) { markPostBattleDone(postBattlePending); postBattlePending = null; }
}

// RECOVERY, for saves that won the battle before any of this existed.
//
// The reporter's save has all four Slowpoke Well grunts beaten and the beat
// unrun, and a beaten trainer cannot be talked to again — trainers.js drops them
// from collision so they can't wall a corridor, so you walk straight over the
// tile. Without this they would be stuck at Azalea for good.
//
// Keyed on an explicit "this beat has been attempted" marker rather than
// inferring from the script's own flags. Inference looked tempting and is wrong:
// most of these scripts are the Johto phone registrations, whose setflag sits
// inside a branch you can decline — so "its flag is unset" is a permanent state
// for a script that DID run, and the catch-up would re-fire on every single map
// entry forever.
// Every trainer on this map, INCLUDING the hidden ones, keyed exactly as
// trainers.keyOf keyed them when they were beaten.
//
// The catch-up used to walk trainers.list — which drops any trainer whose object
// flag hides it. A post-battle beat typically hides its own grunts first thing
// (the Slowpoke Well beat's opening hideobjs set EVENT_SLOWPOKE_WELL_ROCKETS), so
// a beat cut short after that point could never be caught up again: the trainer
// it belongs to had vanished from the only list the catch-up looked at. Keys are
// recomputed over the whole map because the duplicate-sprite suffix ("@5,2")
// depends on how many trainers share a sprite — which changes once some are
// hidden, and would otherwise stop matching the defeated key already saved.
function allTrainersOnMap() {
	const map = world.current?.map;
	if (!map) return [];
	const evs = (map.object_events || []).filter(ev => trainers.claims(ev));
	const n = new Map();
	for (const ev of evs) { const b = trainers.baseKeyOf({ ev }); n.set(b, (n.get(b) || 0) + 1); }
	return evs.map(ev => {
		const b = trainers.baseKeyOf({ ev });
		const key = n.get(b) > 1 ? `${map.id}:${b}@${ev.x},${ev.y}` : `${map.id}:${b}`;
		return { t: trainers.list.find(x => x.ev === ev) || { ev, tx: +ev.x, ty: +ev.y }, key };
	});
}

// A GYM LEADER BEATEN WHOSE DEFEAT SCRIPT NEVER RAN. Until the resume fix in
// ow_battleresume.js ('strainer'), a leader's battle that spanned a reload landed
// the win and the badge and dropped the rest of the leader's script — the
// `trainerbattle ..., <Leader>Defeated` label that sets FLAG_DEFEATED_<GYM>, the
// city's story var and the TM. Remytest's save holds the STONE and DYNAMO badges
// with Roxanne and Wattson beaten and neither defeat flag set, so the Devon Goods
// chain (VAR_RUSTBORO_CITY_STATE 1) could never start (2026-11-06). On entering
// the gym, run that label once: it is the same script the win would have run, and
// it sets its own FLAG_DEFEATED_* first thing, so it cannot run twice.
// Only a gym leader the save has beaten, only while the flag that label sets is
// still unset.
export function gymDefeatLabelOf(script) {
	const ops = script && S.mapScripts[script];
	if (!Array.isArray(ops)) return null;
	const tb = ops.find(o => o && o.op === 'trainerbattle');
	const post = tb && (tb.args || []).find(x => /_EventScript_/.test(x));
	const body = post && S.mapScripts[post];
	if (!Array.isArray(body)) return null;
	const set = body.find(o => o && o.op === 'setflag' && /^FLAG_DEFEATED_/.test(o.flag || ''));
	return set ? { label: post, flag: set.flag } : null;
}
function catchUpGymDefeat() {
	const st = postBattleStore();
	for (const { t, key } of allTrainersOnMap()) {
		const script = t.ev && t.ev.script;
		if (!script || !trainers.defeated.has(key)) continue;
		if (Badges.scriptInfo(script)?.kind !== 'gym') continue;
		const d = gymDefeatLabelOf(script);
		if (!d || Story.getStoredFlag(d.flag)) continue;
		const tryKey = 'gymdefeat:' + key;
		if ((st.tries[tryKey] || 0) >= MAX_POSTBATTLE_TRIES) continue;
		markPostBattleTry(tryKey);
		console.warn('[gym-defeat] catching up', d.label, '(', d.flag, 'was never set )');
		Story.setVar('VAR_RESULT', 1);
		if (runScriptLabel(d.label, t.ev && trainers.list.includes(t) ? t : null)) return true;
	}
	return false;
}

export function catchUpPostBattleScripts() {
	if (cutscene.blocking || dialog.blocking || battle.blocking) return;
	if (catchUpGymDefeat()) return;
	const st = postBattleStore();
	const done = new Set(st.done);
	for (const { t, key } of allTrainersOnMap()) {
		const script = t.ev && t.ev.script;
		if (!script || !trainers.defeated.has(key)) continue;
		if (done.has(key)) continue;
		if (S.mapScripts[script + '.__after']) continue;   // (UNOVA's: see runPostBattleScript)
		if ((st.tries[key] || 0) >= MAX_POSTBATTLE_TRIES) continue;   // give up, don't loop
		const ops = S.mapScripts[script + '.Script'];
		if (!Array.isArray(ops) || scriptIsDisplayOnly(ops)) continue;
		if (runPostBattleScript(script, t, key)) return;   // at most one per map entry
		markPostBattleTry(key);                            // unrunnable right now: burn a try
	}
}

// a gym badge earned: the ledger, the journal, the shared tier and its reward,
// the level cap, VAR_BADGES, the 8th leader's KEY STONE, and (unless the
// script's own speech announces it) the toast
function awardGymBadge(info, silent) {
	const slice = badgeSliceFor(info.region);
	const beforeTier = Quest.globalTier();
	const earned = Badges.earn(slice, info.id);
	if (earned) { Journal.add(`Earned the ${info.name}`); sfx('fanfare_badge'); }
	// did this badge push the SHARED tier up (i.e. was this the last region to clear it)?
	const tierUp = (earned && Quest.globalTier() > beforeTier) ? Quest.globalTier() : 0;
	refreshLevelCap(); // the cap is a function of the badges; keep the engine in step
	syncStoryVars();   // ...and so is VAR_BADGES, which the Victory Road gate reads
	// the 8th badge's leader also hands over the KEY STONE (Mega Evolution)
	const keyStone = earned ? grantKeyStone(slice, info.id) : null;
	if (keyStone && silent) hud.textContent = keyStone.slice(0, keyStone.indexOf('!') + 1);
	if (earned && !silent) {
		const n = Badges.count(slice);
		dialog.open(slice === 'SINNOH'
			? `You earned the ${info.name}!\n\nSINNOH badges: ${n}/8`
				+ (n >= 8 ? '\n\nWith all 8 badges, the SINNOH POKeMON LEAGUE\nawaits beyond Victory Road!' : '')
			: slice === 'JOHKANTO'
			?`You earned the ${info.name}!\n\nKANTO badges: ${n}/8`
				+ (n >= 8 ? '\n\nAll 16 badges! They say the strongest\ntrainer waits atop MT SILVER...' : '')
			: `You earned the ${info.name}!\n\nBadges: ${n}/8`
				// the League approach waits on the shared tier (Quest.blocked and the
				// Route 22 / 26 / Ever Grande guards): promise it only once every region is there
				+ (n >= 8 ? (Quest.globalTier() >= 8 ? '\n\nWith all 8 badges, the POKeMON LEAGUE\nnow awaits beyond Victory Road!'
					: '\n\nThe POKeMON LEAGUE opens once EVERY\nregion has cleared GYM 8.') : ''),
			() => {
				const tier = tierUp ? () => showTierRewardDialog(tierUp) : undefined; // chain the tier reward after the badge toast
				if (keyStone) dialog.open(keyStone, tier); else tier?.();
			});
	} else if (tierUp) {
		// scripted (silent) win: grant quietly with a HUD line
		const lbl = grantTierReward(tierUp);
		if (lbl) hud.textContent = `TIER ${tierUp} cleared in every region!  ${lbl}`;
	}
}

// ...and the badge a CEREMONY hands over: the script's own `setflag` (Clair's
// RISING BADGE at the Dragon Shrine). Silent: the script announces it. A save that
// already holds the badge (it used to come with her win) earns nothing twice.
Story.setScriptSetFlagHook(flag => {
	const info = Badges.scriptInfo(Badges.ceremonyScriptFor(flag));
	if (!info || info.kind !== 'gym') return;
	awardGymBadge(info, true);
	refreshObjective();
	syncOverworldAchievements();
});

export function onTrainerDefeated(script, opts) {
	// RED at Mt Silver. He keeps his own silence rather than a synthetic toast, but
	// he is JOHKANTO's CHAMPION and no longer returns early — the league path below
	// is what calls Badges.crown(), and the level cap's last step to 255 is gated on
	// exactly that crown. Returning here left the ladder stuck at 240 forever.
	if (script === 'Red') {
		const fresh = !Story.getFlag('beat_red');
		Story.setFlag('beat_red');
		if (fresh) {
			Journal.add('Defeated RED at the summit of MT SILVER');
			syncOverworldAchievements();
			// the CAPSTONE. The hardest fight in the game (lead+3/+5, up to Lv255)
			// used to pay a flag and silence, while the Grand Champion got $50k and
			// a trophy — the reward ladder ended before the summit it pointed at.
			Bag.earn(100000);
			Bag.addItem('rarecandy', 10);
			Bag.addItem('redscap', 1); Bag.registerName('redscap', "RED'S CAP");
		}
		if (fresh && !(opts && opts.silent)) dialog.open('. . . . . . . . .\n\nRED says nothing, and turns back to the mountain.\n\nHe leaves his CAP at your feet.\nYou have bested the strongest trainer of all.\n\n(Received $100000, 10 RARE CANDIES, and RED\'S CAP!)');
		opts = { ...(opts || {}), silent: true };   // his silence IS the speech
	}
	const info = Badges.scriptInfo(script);
	if (!info) return;
	// a scripted battle plays the leader's own authentic speech (which already
	// announces the badge), so record it silently and skip the synthetic toast
	const silent = !!(opts && opts.silent);
	if (info.kind === 'gym') {
		// CLAIR: the badge waits for the Dragon Shrine ceremony (badges.js
		// BADGE_BY_CEREMONY) — her win only sends you to Dragon's Den
		if (Badges.BADGE_BY_CEREMONY[script]) { refreshObjective(); return; }
		awardGymBadge(info, silent);
	} else if (info.kind === 'champion') {
		const fresh = Badges.crown(info.region);
		if (fresh) Journal.add(`Became the ${info.region} Champion!`);
		// becoming JOHTO Champion opens the legendary-bird tower hunt (the HO-OH/LUGIA
		// wings). The MAGNET TRAIN's power — the way to the KANTO of old — now comes
		// back only with the GRAND CHAMPION crown (owner rule 2026-10-12; see
		// grantGrandChampionReward and johkanto_gate.js).
		if (info.region === 'JOHTO') {
			if (fresh) {
				Bag.addItem('rainbowwing'); Bag.registerName('rainbowwing', 'RAINBOW WING');
				Bag.addItem('silverwing'); Bag.registerName('silverwing', 'SILVER WING');
			}
		}
		// a win inside the decomp's own League script (FRLG: ChampionsRoom walk-in →
		// Oak → the HALL OF FAME): that script still has the room to walk and Oak to
		// hear; its `special EnterHallOfFame` closes the run (closeHallOfFame)
		if ((opts && opts.deferFinish) || HALL_OF_FAME_ROOMS.has(world.current?.name)) {
			pendingHallOfFame = { region: info.region, fresh };
			watchPendingHallOfFame();
			refreshObjective();
			return;
		}
		const finish = () => closeHallOfFame(info.region, fresh);
		if (!silent) {
			const region = info.region.charAt(0) + info.region.slice(1).toLowerCase();
			dialog.open(`You defeated the CHAMPION!\n\n. . .\n\nYou and your POKeMON are the new\n${region} CHAMPION!`,
				() => dialog.open('*  HALL OF FAME  *\n\nYour team is recorded for all time.'
					+ (fresh ? '' : '\n\n(You have cleared this League before.)'), finish));
		} else finish();
		return; // finish() calls refreshObjective when the Hall of Fame closes
	}
	refreshObjective(); // the quest stage just advanced
	syncOverworldAchievements(); // a gym badge (and maybe a full 8/16-badge circuit) may have unlocked
}

// The Champion fell inside the decomp's League script; the HALL OF FAME closes it.
let pendingHallOfFame = null;
// Champion's rooms whose decomp script walks on to a HALL OF FAME (FRLG Gary,
// Emerald Wallace). Crystal's Lance closes at once, as before.
const HALL_OF_FAME_ROOMS = new Set(['PokemonLeague_ChampionsRoom', 'EverGrandeCity_ChampionsRoom', 'Hoenn2_EverGrandeCity_ChampionsRoom', 'SinnohPokemonLeague_ChampionRoom']);
// The safety net: if the script ends without reaching a Hall of Fame (the native
// talk-to-Gary path is just the battle), or the Hall of Fame scene never fires,
// close the run anyway — a crowned champion must never be left in the League.
let hofWatch = 0;
function watchPendingHallOfFame() {
	const id = ++hofWatch;
	let idleSince = 0;
	const tick = () => {
		if (id !== hofWatch || !pendingHallOfFame) return;
		if (cutscene.blocking || battle.blocking || dialog.blocking) { idleSince = 0; setTimeout(tick, 250); return; }
		if (!idleSince) idleSince = Date.now();
		const inHof = !!HALL_OF_FAME_REGION[world.current?.name];
		// leave the Hall of Fame's own scene time to start (and call its special)
		if (Date.now() - idleSince < (inHof ? 8000 : 1500)) { setTimeout(tick, 250); return; }
		const p = pendingHallOfFame; pendingHallOfFame = null;
		closeHallOfFame(p.region, p.fresh);
	};
	setTimeout(tick, 250);
}
// record the team, heal, and warp home — otherwise the player is stranded in the
// Champion's Room / Hall of Fame (the decomp's credits roll and title-screen return
// were never ported). This is what makes the post-game reachable at all.
// A LEGENDARY KNOCKED OUT COMES BACK (owner, 2026-11-12). A placed legendary that faints is gone, the same flag a catch
// sets, so one slip (a critical hit, poison taking the last HP) cost the player that POKeMON for the whole save: a
// tester's ZAPDOS, with a catch-them-all goal. Each time you enter a HALL OF FAME, every legendary whose encounter is
// spent but which you have never caught is there again. One you caught stays caught (the POKeDEX is the proof); one
// you have not met yet is untouched. Only the encounter's own flag is cleared: no decomp flag, no object (KALOS's and ALOLA's apart).
export function returnFaintedLegendaries() {
	const back = [], seen = new Set();
	for (const v of Object.values(LEGENDARY_ENCOUNTERS)) for (const e of Array.isArray(v) ? v : [v]) {
		if (!e || !e.flag || seen.has(e.flag)) continue;
		seen.add(e.flag);   // (a legendary with a lair in two regions shares one flag: once)
		if (Story.getFlag(e.flag) && !Dex.isCaught(e.species)) { Story.clearFlag(e.flag); if (e.ko) Story.clearFlag(e.ko); back.push(e.species); }
	}
	back.push(...returnUnovaRoamers());   // (UNOVA's two brothers are on the roads: ow_features.js)
	back.push(...returnFaintedAlola(), ...returnFaintedPaldea());
	back.push(...returnFaintedKalos());   // (KALOS's five are its maps' own people, who come out again: ow_kalos_legends.js)
	// (SINNOH's are met by scripts, each with its own flag. ROTOM too: its room is shut without it)
	for (const sp of [...SINNOH_LEGENDS, 'rotom']) if (Story.getFlag(sinnohDoneFlag(sp)) && !Dex.isCaught(sp)) { Story.clearFlag(sinnohDoneFlag(sp)); if (!back.includes(sp)) back.push(sp); }
	if (back.length) Journal.add(back.length === 1 ? `Word is that ${String(back[0]).toUpperCase()} has been seen again.` : `Word is that ${back.length} legendary POKeMON you drove off have been seen again.`);
	return back;
}
export function closeHallOfFame(region, fresh) {
	if (fresh) recordHallOfFame(region, S.party);
	resetEliteFour(); // the HALL OF FAME resets the League run (both decomps)
	try { returnFaintedLegendaries(); } catch (e) { console.warn('[legend] return failed', e); }
	healParty(S.party); saveParty(S.party);
	const home = homeOf(region);
	const goHome = () => { if (home) moveToMap(home); refreshObjective(); syncOverworldAchievements(); };
	// the third League just fell -> the GRAND CHAMPION finale, then warp home
	// (SINNOH comes after it: its own crown does not play it again)
	if (region !== 'SINNOH' && Quest.SHARED.every(r => Badges.isChampion(r))) grandChampionFinale(goHome);
	else goHome();
}
// `special EnterHallOfFame` (FRLG PokemonLeague_HallOfFame, Emerald
// EverGrandeCity_HallOfFame): the region whose Champion just fell — the pending win,
// else the League this Hall of Fame belongs to (crowned now if a path missed it)
const HALL_OF_FAME_REGION = { PokemonLeague_HallOfFame: 'KANTO', EverGrandeCity_HallOfFame: 'HOENN', Hoenn2_EverGrandeCity_HallOfFame: 'HOENN', SinnohPokemonLeague_HallOfFameRoom: 'SINNOH' };
// where a region's Champion goes home to (SINNOH is reached, never started from: quest.js START has no row for it)
const homeOf = region => Quest.START[region] || (region === 'SINNOH' ? 'SinnohTwinleafTown' : null);
export function enterHallOfFame(mapName) {
	hofWatch++; // the scene reached its special: the safety net stands down
	const p = pendingHallOfFame; pendingHallOfFame = null;
	const region = p?.region || HALL_OF_FAME_REGION[mapName];
	if (!region) return false;
	const crowned = Badges.crown(region);
	if (crowned) Journal.add(`Became the ${region} Champion!`);
	closeHallOfFame(region, (p && p.fresh) || crowned);
	return true;
}

// A save that beat the Champion before the decomp path was crowned (FRLG sets
// FLAG_DEFEATED_CHAMP in the Champion's room script, then nothing recorded it —
// playtest 2026-10-12, Gary beaten twice) heals on load: crowned silently, the
// team recorded, and a player left in the HALL OF FAME (or still in the Champion's
// room of the run that just got crowned) is sent home. No fight is replayed.
export function healUnrecordedChampions() {
	let healed = null;
	if (Story.getStoredFlag('FLAG_DEFEATED_CHAMP') && !Badges.isChampion('KANTO')) {
		Badges.crown('KANTO');
		Journal.add('Became the KANTO Champion!');
		recordHallOfFame('KANTO', S.party);
		healed = 'KANTO';
	}
	const here = world.current?.name;
	const region = HALL_OF_FAME_REGION[here] || (healed && HALL_OF_FAME_ROOMS.has(here) ? healed : null);
	if (region && Badges.isChampion(region)) {
		resetEliteFour();
		healParty(S.party); saveParty(S.party);
		const home = homeOf(region);
		if (home) moveToMap(home);
	}
	if (healed) { hud.textContent = `You are the ${healed} CHAMPION! Your HALL OF FAME team is recorded.`; refreshObjective(); }
	return healed;
}

// snapshot the winning team into the Hall of Fame log (magepunk_hof)
export function recordHallOfFame(region, roster) {
	try {
		const hof = safeLoad('magepunk_hof', []);
		const team = (roster || []).filter(Boolean).map(m => ({ species: m.speciesId, name: m.name, level: m.level }));
		hof.push({ region, date: Date.now(), team });
		safeSave('magepunk_hof', hof.slice(-20)); // keep the last 20 clears
	} catch { }
}
