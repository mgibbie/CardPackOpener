// events.js — story progression: a persisted flag/var store plus a cutscene
// interpreter. Cutscenes are opcode lists (data) — hand-authored or transpiled
// from the decomp map scripts. The interpreter is label-addressable with a call
// stack, so ported scripts' goto/call/return control flow works. While a
// cutscene runs it freezes player input and drives NPC/player movement + text.
import { safeLoad, safeSave } from './safestore.js';
import { STD_OF, STD_TEXT } from './crystal_stds.js';
import { SCENE_SET } from './crystal_scenes.js';
import { brailleText } from './braille.js';
import * as Clock from './clock.js';
import { BATTLES_TO_COME, STORY_OPS, STOPS, SCREENS, isScratchVar, isTempFlag, lasts, owesMore, packFrames, takeUpAt, unpackFrames } from './scene_note.js';
import { CRYSTAL_CONSTANTS, ITEM_NUMBERS, MAP_CONSTANTS, SCRIPT_CONSTANTS } from './script_constants.js';
const KEY = 'magepunk_story';
const META = 16;
const STEP_TIME = { walk: 0.22, slow: 0.32, fast: 0.13, slide: 0.10, jump: 0.24, face: 0, noop: 0 };
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };

// THE STORY STORE. It used to be read ONCE at import, and every setFlag/setVar/
// clearFlag wrote that whole cached object back. A cache older than storage —
// another tab, storage restored after this module loaded, the hydrate's "adopt
// the newer server copy, then reload" window — therefore replaced the newer story
// on its next write, silently and without a revision bump. The next boot saw a
// same-revision divergence, kept the damaged local copy and published it
// (instinctloretest0918, 2026-10-01: 21 earned flags gone, Fortree badge through
// Maxie). Now:
//   * every write re-reads storage first and applies ITS ONE CHANGE on top of
//     what is there (a rebase, not a merge: sets and clears both keep meaning);
//   * a write that changes nothing writes nothing;
//   * another tab's write refreshes this tab's cache (the `storage` event).
// See overworld/tests/story_rollback_test.mjs.
const fresh = () => ({ flags: {}, vars: {} });
function parse(raw) {
	if (raw == null) return null;
	try { const d = JSON.parse(raw); return (d && typeof d === 'object' && d.flags && d.vars) ? d : null; } catch (e) { return null; }
}
function readRaw() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
function load() {
	const d = safeLoad(KEY, null);
	if (!d || typeof d !== 'object') return fresh();
	if (!d.flags || typeof d.flags !== 'object') d.flags = {};
	if (!d.vars || typeof d.vars !== 'object') d.vars = {};
	return d;
}
let store = load();
let storeRaw = readRaw();          // the stored text this cache was read from
export let storyRebases = 0;       // writes that found storage newer than the cache (diagnostics)
// re-read when storage no longer holds what this cache was built from
function sync() {
	const raw = readRaw();
	if (raw === storeRaw) return;
	const d = parse(raw);
	if (raw != null && !d) return;   // unreadable: keep ours rather than adopt garbage
	store = d || fresh();
	storeRaw = raw;
	storyRebases++;
	try { console.warn('[story] storage was newer than this page\'s cache — rebased'); } catch (e) {}
}
// one change, applied to the CURRENT stored story
function mutate(fn) {
	sync();
	const before = JSON.stringify(store);
	fn(store);
	const after = JSON.stringify(store);
	if (after === before) return;    // nothing changed: no write, no revision churn
	if (safeSave(KEY, store)) storeRaw = readRaw();
}
// reload the cache from storage (after a hydrate/import rewrote it in this tab)
export function reloadStory() { storeRaw = undefined; sync(); }
if (typeof addEventListener === 'function') {
	addEventListener('storage', e => { if (e.key === KEY || e.key === null) sync(); });
}

// FLAG_BADGE01_GET..FLAG_BADGE08_GET are ONE set of names shared by two games:
// FireRed's Kanto gyms set them for Boulder..Earth, Emerald's (and Hoenn2's) for
// Stone..Rain. In one story store they collide — 2026-10-02, Instinct's Kanto Soul
// badge (FLAG_BADGE05_GET) told Hoenn's scripts they held Balance, Norman's. So a
// read of a badge flag is answered from the badges actually held, for the region
// of the map being played (ow_story.js installs the resolver); null = no answer
// there (Crystal maps use ENGINE_ flags; neutral maps) -> the stored flag, as before.
// Writes still land in the store, so nothing a script set is ever lost.
let badgeFlagResolver = null;
export function setBadgeFlagResolver(fn) { badgeFlagResolver = typeof fn === 'function' ? fn : null; }
const BADGE_FLAG_RE = /^FLAG_BADGE0([1-8])_GET$/;
// Crystal's ENGINE_<NAME>BADGE (ENGINE_FOGBADGE...) is set by the gym's own
// script — a badge earned any other way (a native gym victory, a cross-region
// tier, a repair) never set it, and the Tin Tower sage told a player holding the
// FOG BADGE it was missing (2026-10-07). A held badge answers true; otherwise the
// stored flag stands, so nothing a script set is lost.
let engineBadgeResolver = null;
export function setEngineBadgeResolver(fn) { engineBadgeResolver = typeof fn === 'function' ? fn : null; }
const ENGINE_BADGE_RE = /^ENGINE_([A-Z]+)BADGE$/;
// FLAG_SYS_GAME_CLEAR is shared by FireRed and Emerald, but here each region has
// its own League: answer it from the champion crown of the region you stand in
// (a stored true still counts), so clearing KANTO never reads as HOENN cleared
// FLAG_SYS_NATIONAL_DEX: SINNOH's scripts ask it, and only its own upgrade answers there (ow_story.js). null: the stored value
let nationalDexResolver = null;
export function setNationalDexResolver(fn) { nationalDexResolver = typeof fn === 'function' ? fn : null; }
let gameClearResolver = null;
export function setGameClearResolver(fn) { gameClearResolver = typeof fn === 'function' ? fn : null; }
// A var the port DERIVES must not also be counted by the scripts' `addvar`: the
// resolver answers the value an `addvar V, n` should leave (null = add as usual).
// VAR_PETALBURG_GYM_STATE is the one (ow_story.js petalburgAddVar).
let addVarResolver = null;
export function setAddVarResolver(fn) { addVarResolver = typeof fn === 'function' ? fn : null; }
// A script's `setflag` that MEANS something beyond the flag: Crystal's Dragon
// Shrine ceremony awards the RISING BADGE with `setflag ENGINE_RISINGBADGE`
// (badges.js BADGE_BY_CEREMONY; ow_progression.js installs the hook). Script ops
// only — a save import or repair writing the flag awards nothing by itself.
let scriptSetFlagHook = null;
export function setScriptSetFlagHook(fn) { scriptSetFlagHook = typeof fn === 'function' ? fn : null; }
export function getFlag(f) {
	if (f === 'FLAG_SYS_GAME_CLEAR' && gameClearResolver) {
		try { const r = gameClearResolver(); if (r != null) return !!r; } catch (e) { /* fall back to the store */ }
	}
	if (f === 'FLAG_SYS_NATIONAL_DEX' && nationalDexResolver) {
		try { const r = nationalDexResolver(); if (r != null) return !!r; } catch (e) { /* fall back to the store */ }
	}
	if (badgeFlagResolver) {
		const m = BADGE_FLAG_RE.exec(f);
		if (m) { try { const r = badgeFlagResolver(+m[1]); if (r != null) return !!r; } catch (e) { /* fall back to the store */ } }
	}
	if (engineBadgeResolver) {
		const m = ENGINE_BADGE_RE.exec(f);
		if (m) { try { if (engineBadgeResolver(m[1].toLowerCase())) return true; } catch (e) { /* fall back to the store */ } }
	}
	return !!store.flags[f];
}
// the flag exactly as stored, with no badge-flag answer (save/sync code and tests
// that check what the story store itself holds)
export function getStoredFlag(f) { return !!store.flags[f]; }
// (each checks the CURRENT stored value first, so a no-op costs no serialising)
export function setFlag(f) { sync(); if (store.flags[f] === true) return; mutate(s => { s.flags[f] = true; }); }
export function clearFlag(f) { sync(); if (!(f in store.flags)) return; mutate(s => { delete s.flags[f]; }); }
// a var that stands for something the game keeps elsewhere (ash.js): `get` is given the stored value, `set` runs beside the store
const mirrors = {};
export function mirrorVar(v, { get, set }) { mirrors[v] = { get, set }; }
export const getStoredVar = v => store.vars[v] || 0;
export function getVar(v) { const m = mirrors[v]?.get; return m ? m(store.vars[v] || 0) : store.vars[v] || 0; }
export function hasVar(v) { return Object.prototype.hasOwnProperty.call(store.vars, v); }
export function setVar(v, val) { mirrors[v]?.set?.(val); sync(); if (Object.prototype.hasOwnProperty.call(store.vars, v) && store.vars[v] === val) return; mutate(s => { s.vars[v] = val; }); }
/** Lay a region's start down in one write: its flags, and those of its vars that hold nothing yet. */
export function seedStory(flags, vars = {}) {
	mutate(s => {
		for (const f of flags) s.flags[f] = true;
		for (const [v, val] of Object.entries(vars)) if (!Object.prototype.hasOwnProperty.call(s.vars, v)) s.vars[v] = val;
	});
}
// THE HALF-DONE SCENE (scene_note.js): where a script stands that has done something lasting and has more to do. It is kept in
// the story itself, so that it is saved with the flags in one write, travels with them, and goes when they go.
export function savedScene() { sync(); return store.scene || null; }
export function saveScene(note) { mutate(s => { s.scene = note; }); }
export function dropScene() { if (store.scene) mutate(s => { delete s.scene; }); }
/** The scene's own counters, exactly as `note` has them: what the map's setup has done to them since is undone. */
export function layScratch(note, { answers = true } = {}) {
	mutate(s => {
		for (const f of Object.keys(s.flags)) if (isTempFlag(f)) delete s.flags[f];
		for (const f of note.temp || []) s.flags[f] = true;
		for (const [v, n] of Object.entries(note.vars || {})) if (answers || !/^VAR_(RESULT|0x8)/.test(v)) s.vars[v] = n;
	});
	Object.assign(strVars, note.str || {});
}
/** The story without its counters and without the note: what a scene changes for good. */
export const lastingStory = () => { sync(); return JSON.stringify([Object.keys(store.flags).filter(f => !isTempFlag(f)).sort(), Object.entries(store.vars).filter(([v]) => !isScratchVar(v)).sort(([a], [b]) => (a < b ? -1 : 1))]); };
const scratch = () => ({ temp: Object.keys(store.flags).filter(isTempFlag), vars: Object.fromEntries(Object.entries(store.vars).filter(([v]) => isScratchVar(v))), str: { ...strVars } });
export function resetStory() { store = fresh(); if (safeSave(KEY, store)) storeRaw = readRaw(); }

// ---------- object visibility ----------
// Crystal hides an object_event while its event flag is SET, and shows it while
// clear (engine/overworld/map_objects_2.asm, CheckObjectFlag: CHECK_FLAG, then
// `jr nz, .masked`; a flag of -1 means "always appear"). `clearevent` is how a
// set-piece delivers its cast.
//
// This port hid an object that had a flag AT ALL, whichever way the flag pointed
// — so every story NPC in the Crystal regions was deleted from the game for
// good. MISTY and the whole Cerulean Gym, and BLUE and his Viridian Gym guide,
// were among them, which made two Gen-2 Kanto badges UNOBTAINABLE and left RED
// sealed behind a gate wanting eight badges that could only ever reach six.
//
// FireRed and Emerald work the same way, and their starting state is simpler than
// Crystal's: `InitEventData` memsets every flag to zero, so most objects start
// VISIBLE — the villain grunts at Mt Chimney, the Rockets in Silph Co and the Magma
// hideout really are present when you first walk in. The exception is the short
// list EventScript_ResetAllMapFlags then SETS (the credits cast, the waiting
// rivals, scene-only villains): new_game_flags.js; seedNewGameFlags applies the
// part no script ever clears (the rest is cleared by scenes this port skips).
// (Crystal is the odd one out: its InitializeEventsScript explicitly SETS ~124
// events, which is why that one needed crystal_init_events.js.)
//
// TWO FAMILIES STAY HIDDEN, because the systems that would place them do not
// exist here. Their flags being clear does not mean "show it" — it means "the
// player owns none of these yet", and the real game fills the object in from a
// var at runtime:
//   FLAG_DECORATION_*        384 objects, the furniture in your bedroom and in
//                            secret bases. Their graphics is OBJ_EVENT_GFX_VAR_0..F
//                            — a placeholder resolved from a var by the decoration
//                            system. Revealed, they would be a room full of
//                            furniture nobody owns, drawn from an unresolved sprite.
//   FLAG_HIDE_SECRET_BASE_*  the secret-base trainer, same placeholder graphics.
// Same call crystal_stds.js made about Strength boulders: do not hand an object to
// a system that is not there to receive it.
// systems this port doesn't model, so their objects stay hidden: secret-base
// decorations, and the invisible-until-Devon-Scope KECLEON bridge obstacles
// (a chameleon is meant to be unseen — showing it as a lone standing mon/man is wrong)
const UNMODELLED_SYSTEM = /^FLAG_DECORATION_|^FLAG_HIDE_SECRET_BASE|^FLAG_HIDE_.*KECLEON/;

// Some people keep hours (UNOVA's object events): `hours: [from, to]` counts both ends and may run past midnight,
// `time_mask` is morning 1 | day 2 | night 4, by the game's own clock. Neither field: always there.
const PHASE_BIT = { morning: 1, day: 2, night: 4 };
export function timeMatches(ev) {
	if (Array.isArray(ev?.hours)) {
		const [a, b] = ev.hours, h = Clock.hour();
		return a === b || (a < b ? h >= a && h <= b : h >= a || h <= b);
	}
	return !ev?.time_mask || !!(PHASE_BIT[Clock.phase()] & ev.time_mask);
}
export function objectHiddenByFlag(ev, _crystal) {
	if (!timeMatches(ev)) return true;
	const f = ev && ev.flag;
	if (!f || f === '0') return false;        // no flag: always visible
	if (UNMODELLED_SYSTEM.test(f)) return true;
	return getFlag(f);                        // hidden only while the flag is SET
}

// The real games wipe the TEMP flag range on every map transition
// (ClearTempFieldEventData, called from overworld.c). Ours persists everything to
// localStorage, so a FLAG_TEMP_* a cutscene set to hide someone mid-scene would
// keep them hidden for the rest of the save. 409 objects ride on that range —
// mostly HM obstacles, which items.js owns, but the scripts branch on them too.
export function clearTempFlags() {
	let n = 0;
	mutate(store => {   // the same rebase-then-write as every other story change
	// Crystal's own temporary range too: HandleNewMap -> ResetMapBufferEventFlags zeroes
	// the first byte of wEventFlags, i.e. EVENT_TEMPORARY_UNTIL_MAP_RELOAD_1..8, on every
	// new map. Kept forever here, the S.S. AQUA sailor's "already rode" check
	// (EVENT_TEMPORARY_UNTIL_MAP_RELOAD_1) refused every voyage after one walk-off scene
	// (playtest 2026-10-13), and DRAGON SHRINE's elders stayed hidden.
	for (const k of Object.keys(store.flags)) if (/^FLAG_TEMP_/.test(k) || /^EVENT_TEMPORARY_UNTIL_MAP_RELOAD_[1-8]$/.test(k)) { delete store.flags[k]; n++; }
	// ...and the TEMP VARS. The decomp's ClearTempFieldEventData wipes
	// VAR_TEMP_0..F on every map load too; this port kept them forever, so a value
	// one map wrote gated coord triggers on every map after it. Reported: the
	// Mauville gym switches are coord_events gated on VAR_TEMP_0 == 0, and
	// VAR_TEMP_0 held junk the Vermilion gym had written — so no switch worked.
	//
	// Also sweep var keys that are not VAR_ names at all. The port only ever writes
	// VAR_* vars; anything else is an unresolved `.equ` alias the transpile stored
	// literally (SWITCH1_ID, TRASH_CAN_ID ...), fixed at the source by
	// tools/fix_script_equ.mjs, whose leftovers would otherwise sit in saves.
	// Crystal's saved WRAM bytes are vars too (wFarfetchdPosition, wMooMooBerries,
	// the rematch counts — tools/gen_crystal_scriptvar.mjs restores their
	// loadmem/writemem): they must outlive a map change, or the Ilex Forest
	// FARFETCH'D forgot where it ran to and MOOMOO every BERRY it ate (2026-10-07).
	for (const k of Object.keys(store.vars)) if (/^VAR_TEMP_/.test(k) || !/^(VAR_|w[A-Z])/.test(k)) { delete store.vars[k]; n++; }
	});
	return n;
}

// resolve a symbolic value (a var name, TRUE/FALSE, or a literal number)
// How a battle ended, as the decomp scripts name it (include/constants/battle.h).
// 188 branches across the ported scripts compare VAR_RESULT against these, and
// every one of them was dead: the symbol fell through to `Number(v)` -> NaN ->
// the raw string, so a numeric VAR_RESULT could never equal it. That was
// invisible while no scripted battle recorded an outcome; now that static wild
// battles run for real, the post-battle branches need to resolve.
const B_OUTCOME = {
	B_OUTCOME_WON: 1, B_OUTCOME_LOST: 2, B_OUTCOME_DREW: 3, B_OUTCOME_RAN: 4,
	B_OUTCOME_PLAYER_TELEPORTED: 5, B_OUTCOME_MON_FLED: 6, B_OUTCOME_CAUGHT: 7,
	B_OUTCOME_NO_SAFARI_BALLS: 8, B_OUTCOME_FORFEITED: 9, B_OUTCOME_MON_TELEPORTED: 10,
};
// The loaded map's `.equ` table (script_constants.js MAP_CONSTANTS). A decomp
// map file can name its own constants — `.equ REQUIRED_OWNED_MONS, 20` — and the
// same name means something else in another file, so they can't go global.
let mapConstants = null;
// ...and, on a Crystal map, Crystal's own value for a name the decomps define
// differently: NUM_BADGES is 16 there (Johto + Kanto), 8 in FRLG/Emerald
let crystalMap = false;
export function setScriptMap(stem, crystal = false) { mapConstants = (stem && MAP_CONSTANTS[stem]) || null; crystalMap = !!crystal; }
export function resolveValue(v) {
	if (typeof v === 'number') return v;
	if (v === 'TRUE') return 1;
	if (v === 'FALSE') return 0;
	// FireRed/Emerald compare VAR_RESULT against YES/NO after a MSGBOX_YESNO
	// question (NO = 0, YES = 1 in both decomps). Without these the restored
	// prompts would all be inert: `1 === 'YES'` is false, so every branch would
	// take the wrong path — a dead payload wearing the shape of a fix.
	if (v === 'YES') return 1;
	if (v === 'NO') return 0;
	// Every other named constant the decomps compare against — DIR_EAST, SATURDAY,
	// PARTY_SIZE, MON_GIVEN_TO_PARTY and 196 more. Without these the value stayed a
	// STRING, so `cmp(2, 'eq', 'DIR_EAST')` compared a number to text and was false
	// forever: 1,464 comparisons that could never be true, every one of those
	// branches taking the same path whatever the game state.
	// the running map's file-scoped `.equ`s first (Route 10's REQUIRED_OWNED_MONS)
	if (typeof v === 'string' && mapConstants && mapConstants[v] !== undefined) return mapConstants[v];
	if (typeof v === 'string' && crystalMap && CRYSTAL_CONSTANTS[v] !== undefined) return CRYSTAL_CONSTANTS[v];
	if (typeof v === 'string' && SCRIPT_CONSTANTS[v] !== undefined) return SCRIPT_CONSTANTS[v];
	if (typeof v === 'string' && B_OUTCOME[v] !== undefined) return B_OUTCOME[v];
	if (typeof v === 'string' && /^VAR_/.test(v)) return getVar(v);
	const n = Number(v);
	return isNaN(n) ? v : n;
}
// A value op (random / addvar) needs a NUMBER. An operand symbol nothing defines
// used to fall through as a string — `random` silently gave 0 and `addvar`
// glued text onto the var — so Route 114's berry man handed over no berry and
// said "The BAG is full" (2026-10-05). Now it's loud (once per symbol) and the
// var is left alone rather than corrupted. Add the symbol to
// tools/gen_script_constants.mjs (it's in tools/audit_unresolved_constants.mjs).
const _warnedOperands = new Set();
function numericOperand(v, op) {
	const n = resolveValue(v);
	if (typeof n === 'number' && Number.isFinite(n)) return n;
	if (!_warnedOperands.has(v)) { _warnedOperands.add(v); try { console.warn(`[script] ${op}: unresolved operand ${JSON.stringify(v)} — not a number; skipped`); } catch (e) {} }
	return null;
}
function cmp(a, op, b) {
	switch (op) {
		case 'eq': return a === b; case 'ne': return a !== b;
		case 'lt': return a < b; case 'le': return a <= b;
		case 'gt': return a > b; case 'ge': return a >= b;
	}
	return false;
}

// ctx bridges a cutscene to the game. Fields used:
//   dialog, player, npcById(localId), talker (the NPC being talked to, or null),
//   strings (label->string), playerName, giveItem, takeItem, giveMon, healParty,
//   warp(map, warpId), setMetatile, hideObj, showObj, setObjXy, startTrainer,
//   special(name, store), hud
// The decomp keeps a library of shared scripts (Common_EventScript_*) that the
// transpile never emitted, so ~500 jumps across the three regions point at
// nothing. Dangling jumps are survivable now (see the `goto` case), but the
// most common ones carry real meaning, so give them a body rather than let the
// script skip a beat the player should see.
const COMMON_STUBS = {
	Common_EventScript_NopReturn: [{ op: 'return' }],
	EventScript_Return: [{ op: 'return' }],
	EventScript_ReleaseEnd: [{ op: 'release' }, { op: 'end' }],
	Common_EventScript_ShowBagIsFull: [{ op: 'msg', text: 'There is no room left in your BAG.' }, { op: 'return' }],
	// ({STR_VAR_2}: the decoration)
	Common_EventScript_NoRoomForDecor: [{ op: 'msg', text: 'There is no room left to store the {STR_VAR_2}. It will be kept here for you.' }, { op: 'release' }, { op: 'end' }],
	Common_EventScript_BagIsFull: [{ op: 'msg', text: 'There is no room left in your BAG.' }, { op: 'return' }],
	// cosmetic text-window plumbing with nothing to show here
	EventScript_RestorePrevTextColor: [{ op: 'return' }],
	Common_EventScript_SaveGame: [{ op: 'return' }],
	// link-cable rooms: this port has its own multiplayer, so these are inert
	CableClub_EventScript_TradeCenter: [{ op: 'return' }],
	CableClub_EventScript_RecordCorner: [{ op: 'return' }],
	CableClub_EventScript_Colosseum: [{ op: 'return' }],
	// the Sevii harbors' SEAGALLOP (pokefirered data/scripts/seagallop.inc): its
	// destination menu and the crossing are specials no map file carries, so the
	// sailor asked "Where do you want to sail?" and the script ended there. The
	// port's own menu (ow_menukeys.js openSeagallopMenu) asks and sails.
	EventScript_ChooseDestFromOneIsland: [{ op: 'special', name: 'SeagallopMenu' }, { op: 'release' }, { op: 'end' }],
	EventScript_ChooseDestFromTwoIsland: [{ op: 'special', name: 'SeagallopMenu' }, { op: 'release' }, { op: 'end' }],
	EventScript_ChooseDestFromIsland: [{ op: 'special', name: 'SeagallopMenu' }, { op: 'release' }, { op: 'end' }],
	// ...and the rest of seagallop.inc, which VERMILION's sailor (and Bill, on
	// CINNABAR / ONE ISLAND) `goto`s into. Missing, a TRI-PASS holder picked ONE
	// ISLAND from the restored multichoice and the script just ended: the menu
	// closed and nobody sailed (bug:1792554627432, 2026-10-20). The shape is the
	// decomp's: SailTo*2 picks VAR_0x8006, SailToDest says the departure line,
	// SetSail crosses — DoSeagallopFerryScene becomes a coordinate warp to
	// sSeagallopSpawnTable's tile (special SeagallopSetSail arms it, ow_menukeys.js).
	// The page-1 menu (RAINBOW PASS) is the port's own SEAGALLOP menu, as above.
	EventScript_SailToVermilion2: [{ op: 'setvar', var: 'VAR_0x8006', value: 0 }, { op: 'goto', label: 'EventScript_SailToDest' }],
	EventScript_SailToOneIsland2: [{ op: 'setvar', var: 'VAR_0x8006', value: 1 }, { op: 'goto', label: 'EventScript_SailToDest' }],
	EventScript_SailToTwoIsland2: [{ op: 'setvar', var: 'VAR_0x8006', value: 2 }, { op: 'goto', label: 'EventScript_SailToDest' }],
	EventScript_SailToThreeIsland2: [{ op: 'setvar', var: 'VAR_0x8006', value: 3 }, { op: 'goto', label: 'EventScript_SailToDest' }],
	// (`setvar VAR_0x8004, SEAGALLOP_VERMILION_CITY` stores the symbol: no table has it)
	EventScript_SailToDest: [
		{ op: 'branch', kind: 'goto', cond: { var: 'VAR_0x8004', cmp: 'eq', value: 'SEAGALLOP_VERMILION_CITY' }, label: 'EventScript_DepartingVermilion' },
		{ op: 'branch', kind: 'goto', cond: { var: 'VAR_0x8004', cmp: 'eq', value: 0 }, label: 'EventScript_DepartingVermilion' },
		{ op: 'goto', label: 'EventScript_SetSail' }],
	EventScript_DepartingVermilion: [{ op: 'msg', text: 'VermilionCity_Text_Seagallop7Departing' }, { op: 'goto', label: 'EventScript_SetSail' }],
	EventScript_SetSail: [
		{ op: 'closemsg' },
		{ op: 'special', name: 'SeagallopSetSail' },
		{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: 0 }, label: 'EventScript_CancelSail' },
		{ op: 'warp', map: 'MAP_DYNAMIC', coord: true }],
	EventScript_CancelSail: [{ op: 'release' }, { op: 'end' }],
	EventScript_SeviiDestinationsPage1: [{ op: 'special', name: 'SeagallopMenu' }, { op: 'release' }, { op: 'end' }],
	// the ticket checks' answers (VermilionCity_EventScript_CheckHas*Ticket)
	EventScript_SetResultTrue: [{ op: 'setvar', var: 'VAR_RESULT', value: 1 }, { op: 'return' }],
	EventScript_SetResultFalse: [{ op: 'setvar', var: 'VAR_RESULT', value: 0 }, { op: 'return' }],
	// a static legendary you failed to catch, and the clean-up that removes it
	// from the map afterwards
	Common_EventScript_LegendaryFlewAway: [{ op: 'msg', text: 'The POKeMON flew away!' }, { op: 'return' }],
	// pokeemerald event_scripts.s: fade, `removeobject VAR_LAST_TALKED`, release,
	// end. As a bare return the beaten static never left: the Frontier SUDOWOODO
	// set FLAG_DEFEATED_SUDOWOODO and went on standing in the Artisan Cave
	// channel (its hide flag is what removeobject sets — ow_cutscenes hideObj).
	Common_EventScript_RemoveStaticPokemon: [{ op: 'hideobj', who: 'VAR_LAST_TALKED' }, { op: 'release' }, { op: 'end' }],
	// "Give it a nickname?" YES (pokeemerald gift_pokemon.inc, pokefirered pokemon names): no map file carries these, so
	// no gift POKeMON could be named. To the party it is the last one there; to the PC, the newest (ow_partypick.js).
	...Object.fromEntries(['', 'Common_'].flatMap(p => [
		[p + 'EventScript_GetGiftMonPartySlot', [{ op: 'getpartysize' }, { op: 'addvar', var: 'VAR_RESULT', value: -1 }, { op: 'copyvar', dst: 'VAR_0x8004', src: 'VAR_RESULT' }, { op: 'return' }]],
		[p + 'EventScript_NameReceivedBoxMon', [{ op: 'special', name: 'ChangeBoxPokemonNickname' }, { op: 'return' }]],
	])),
	EventScript_ChangePokemonNickname: [{ op: 'special', name: 'ChangePokemonNickname' }, { op: 'return' }],
	Common_EventScript_NameReceivedPartyMon: [{ op: 'special', name: 'ChangePokemonNickname' }, { op: 'return' }],
	// the CENTERs' happiness checker (HappinessCheckScript below)
	'HappinessCheckScript.warming': [{ op: 'msg', text: 'It is getting used to you. Keep walking together!' }, { op: 'end' }],
	'HappinessCheckScript.wary': [{ op: 'msg', text: 'Hmm... It keeps its distance from you. Be kind to it, all right?' }, { op: 'end' }],
	// engine plumbing with no counterpart here: fanfares,
	// rival sprite selection, the trendy-phrase and Briney/weather bookkeeping
	Common_EventScript_PlayGymBadgeFanfare: [{ op: 'return' }],
	Common_EventScript_SetupRivalGfxId: [{ op: 'return' }],
	Common_EventScript_BufferTrendyPhrase: [{ op: 'return' }],
	Common_EventScript_UpdateBrineyLocation: [{ op: 'return' }],
	Common_EventScript_SetAbnormalWeather: [{ op: 'return' }],
	// a nurse reached through the shared script rather than the port's own
	// counter NPC still has to actually heal you
	Common_EventScript_PkmnCenterNurse: [{ op: 'special', name: 'HealPlayerParty' },
		{ op: 'msg', text: 'We restored your POKeMON to full health.' }, { op: 'return' }],
	EventScript_PkmnCenterNurse: [{ op: 'special', name: 'HealPlayerParty' },
		{ op: 'msg', text: 'We restored your POKeMON to full health.' }, { op: 'return' }],
};

// ---------- Crystal's shared scripts ----------
// Crystal factors its common NPCs through `jumpstd <StdScript>`, and the
// transpiler emits nothing for that op — so a label whose whole body is one
// jumpstd vanished from the script file and 237 objects and signs across Gen-2
// Kanto and Johto did nothing at all when talked to. Every bookshelf, every
// POKeMON CENTER and MART sign, every trash can, the Game Corner coin vendor.
//
// This is the same idea as COMMON_STUBS above, for the other decomp. The text
// ones come straight from pokecrystal's std_text.asm (crystal_stds.js); the rest
// are behavioural and get a body here.
const STD_BODY = {
	// the healing itself is a service tile (services.js), so talking to the nurse
	// from anywhere else just gets her line
	PokecenterNurseScript: [{ op: 'special', name: 'HealPlayerParty' },
		{ op: 'msg', text: 'We hope to see you again!' }, { op: 'end' }],
	// Crystal's button is a sound and nothing else; say something rather than
	// leave a dead tile
	ElevatorButtonScript: [{ op: 'msg', text: 'The ELEVATOR button is lit.' }, { op: 'end' }],
	// (std_scripts.asm: under 50, under 150, and over; until 2026-12-28 everybody's POKeMON was happy)
	HappinessCheckScript: [{ op: 'special', name: 'GetFirstPokemonHappiness', store: 'VAR_RESULT' },
		{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'lt', value: 50 }, label: 'HappinessCheckScript.wary' },
		{ op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'lt', value: 150 }, label: 'HappinessCheckScript.warming' },
		{ op: 'msg', text: 'Your POKeMON looks happy to be with you!' }, { op: 'end' }],
	GameCornerCoinVendorScript: [{ op: 'msg', text: 'Care to buy some COINS for the GAME CORNER?' }, { op: 'end' }],
	Radio2Script: [{ op: 'msg', text: 'The RADIO is playing a cheerful POKeMON march.' }, { op: 'end' }],
	// StrengthBoulderScript / SmashRockScript are deliberately absent: those
	// objects are handled as HM field obstacles by items.js off their graphics_id,
	// which is the mechanism that actually moves and breaks them. Giving them a
	// talk script here would put a message in front of the HM prompt.
};
// the ops for a label the map script does not have, or null
export function crystalStd(label) {
	const std = STD_OF[label];
	if (!std) return null;
	if (STD_BODY[std]) return STD_BODY[std];
	const text = STD_TEXT[std];
	return text ? [{ op: 'msg', text }, { op: 'end' }] : null;
}

// ---------- Crystal scenes ----------
// A "scene" is Crystal's per-map story state, and its coord_events gate on it.
// Scripts move it with `setscene` / `setmapscene`, and THE TRANSPILER EMITS
// NEITHER — 163 scene ops across 85 maps, all dropped, so no scene in the game
// could ever arm or advance. Misty's date and the Power Plant guard's phone call
// both sit at scene 1 and were unreachable; Johto's scene-0 beats could never
// switch themselves off, which is what PLOT_ONESHOT was working around.
//
// crystal_scenes.js is the recovered table, keyed by the label the op sat in and
// lowered to the VAR_SCENE_<Map> vars coord_events already read. Applied on entry
// to a label — precise rather than approximate, because the transpiler keeps the
// decomp's sub-labels, so a setscene inside a conditional is keyed to its own
// `.Branch` and only fires when that branch is actually taken.
function applyScenes(label) {
	const sets = SCENE_SET[label];
	if (!sets) return false;
	for (const [v, n] of sets) setVar(v, n);
	return true;
}

export class Cutscene {
	constructor() { this.cur = null; }
	get blocking() { return this.cur != null; }

	// hand-authored linear list: run it as a one-label program
	start(steps, ctx, onDone) {
		if (this.cur?.ctx?.keep) dropScene();   // (a scene this one takes the place of)
		if (ctx?.keep) ctx.keep = null;   // (whoever wrote it finishes it: it is not on any map's list)
		this.run({ __entry__: steps }, '__entry__', ctx, onDone);
	}

	// run a label-addressable program (the transpiled map scripts)
	run(program, entryLabel, ctx, onDone) {
		const ops = program[entryLabel];
		if (!ops) { onDone?.(); return; }
		const did = applyScenes(entryLabel) || !!ctx?.keep?.did;
		this.cur = { program, ctx, onDone, frames: [{ ops, i: 0 }], sub: null, did };
		this._enter();
	}

	// Where the running script stands, by LABEL (frames hold op arrays, which a
	// save can't carry): [{ label, i }], innermost last. `skip` steps the
	// innermost frame past the op being executed — a static battle bookmarks the
	// op AFTER its wildbattle, so a reload can finish the encounter's script.
	bookmark(skip = 0) {
		const c = this.cur;
		if (!c || !c.frames.length) return null;
		const labelOf = ops => Object.keys(c.program).find(k => c.program[k] === ops) || Object.keys(COMMON_STUBS).find(k => COMMON_STUBS[k] === ops);
		const frames = c.frames.map((f, n) => ({ label: labelOf(f.ops), i: f.i + (n === c.frames.length - 1 ? skip : 0) }));
		return frames.every(f => f.label) ? frames : null;
	}
	// Push `label` as a CALL on the paused script, so it runs first when the script
	// resumes and the script carries on after it — the GBA running a map's
	// ON_RESUME script on the return from a battle, before the script that started
	// the battle continues past `dowildbattle`. Only a label of the running program.
	callLabel(label) {
		const c = this.cur;
		const ops = c && c.program && c.program[label];
		if (!Array.isArray(ops)) return false;
		if (applyScenes(label)) c.did = true;
		c.frames.push({ ops, i: 0, asCall: true });   // its `end` returns here (see 'end')
		return true;
	}
	// the labels of the running script's frames, innermost last — the ones that
	// can be named (a trainerbattle's expanded sub-sequence can't, and bookmark()
	// returns nothing at all then)
	runningLabels() {
		const c = this.cur;
		if (!c || !c.frames.length) return [];
		return c.frames.map(f => Object.keys(c.program).find(k => c.program[k] === f.ops)).filter(Boolean);
	}
	// re-enter a bookmarked script (ow_battleresume: a static battle resumed after
	// a reload runs its post-battle branch — the fought flag, the object removed)
	// (`did`: it had done something already, which a battle always is; see _mark)
	runFrom(program, frames, ctx, onDone, did = true) {
		const fr = (frames || []).map(f => ({ ops: program[f.label] || COMMON_STUBS[f.label], i: f.i | 0 }));
		if (!fr.length || fr.some(f => !f.ops)) return false;
		this.cur = { program, ctx, onDone, frames: fr, sub: null, did };
		this._enter();
		return true;
	}

	// THE NOTE OF A HALF-DONE SCENE (scene_note.js says why and when). `ctx.keep` (ow_scenekeep.js) knows the people and the
	// place; a script without one (a map's own setup, a scene of the game's own) neither leaves a note nor takes one away.
	// Called before every op that may wait; `next`: that op has done its thing already, go on after it (`said`: with this box).
	_mark(next = false, said = null) {
		const c = this.cur, keep = c?.ctx?.keep;
		if (!keep) return;
		const frames = c.frames.map(f => ({ ...f }));
		const top = frames[frames.length - 1], op = top.ops[top.i], screen = !next && SCREENS.has(op?.op);
		if (screen) keep.look(c.did || lasts(op));
		if (next) top.i++; else top.i = takeUpAt(top);
		const first = !c.did && screen && lasts(op);   // (its first deed is this screen's own: only if that was done is there anything to go on with)
		if (first) { frames[frames.length - 1].i++; if (!owesMore(c.program, COMMON_STUBS, frames)) { dropScene(); return; } frames[frames.length - 1].i--; }
		else if (!c.did || !(keep.due?.() || owesMore(c.program, COMMON_STUBS, frames))) { dropScene(); return; }
		if (said != null) frames.push({ ops: [{ op: 'msg', text: said }], i: 0 });
		keep.write({ frames: packFrames(c.program, COMMON_STUBS, frames), ...scratch(), ...(c.menu && { menu: c.menu }), ...(first && { first }) }, screen);
	}
	/** Go on from a note. `past`: the screen it stood at had done its thing. false: the script is not the one it was taken of. */
	takeUp(program, note, ctx, onDone, past = false) {
		const frames = note.first && !past ? null : unpackFrames(program, COMMON_STUBS, note.frames);
		if (!frames) return false;
		if (past) frames[frames.length - 1].i++;
		layScratch(note, { answers: !past });
		this.cur = { program, ctx, onDone, frames, sub: null, did: true, ...(note.menu && { menu: note.menu }) };
		if (note.black) ctx.black?.(true, this.cur);
		this._enter();
		return true;
	}

	// A scene that ends mid-step must hand its actors back in a sane state.
	//
	// The `move` driver animates px/py from the SCENE's own from/to and merely
	// BORROWS actor.moving as a flag — it never sets actor.moveFrom/moveTo. A step
	// that runs to completion clears the flag itself (p >= 1 makes `p < 1` false),
	// but an INTERRUPTED scene left moving=true with both arrays still null, and the
	// actor's own update() dereferences them on the very next frame. That threw
	// every frame from then on, which killed the draw loop: the screen froze on its
	// last painted frame while the rest of the world kept ticking. Reported twice.
	//
	// stop() has a dozen callers — every trigger's catch block, both battle-loss
	// paths, and the ON_TRANSITION bail, which fires on EVERY entry to a map whose
	// transition script contains an applymovement.
	_releaseActors() {
		const set = this.cur && this.cur.movedActors;
		if (!set) return;
		for (const a of set) {
			if (a) a.emote = null;
			if (!a || typeof a.moving !== 'boolean') continue;
			a.moving = false;
			if (typeof a.jumping === 'boolean') a.jumping = false;
			if (typeof a.tx === 'number' && typeof a.ty === 'number') { a.px = a.tx * META; a.py = a.ty * META; }
			a.moveFrom = null; a.moveTo = null; a.moveT = 0;
		}
		set.clear();
	}
	stop() { this._releaseActors(); const ctx = this.cur?.ctx; this.cur = null; if (ctx?.keep) dropScene(); ctx?.stopped?.(); }
	_finish() { this._releaseActors(); const cb = this.cur?.onDone; if (this.cur?.ctx?.keep) dropScene(); this.cur = null; cb?.(); }

	_frame() { const f = this.cur.frames; return f[f.length - 1]; }

	// advance the cursor past the current op, popping finished frames
	_advance() {
		const c = this.cur;
		if (!c) return;
		if (c.frames.length) this._frame().i++;
		while (c.frames.length && this._frame().i >= this._frame().ops.length) c.frames.pop();
	}

	// jump (replace current frame's ops) or call (push a frame) to a label
	_goto(label, isCall) {
		const ops = this.cur.program[label] || COMMON_STUBS[label];
		if (!ops) return false;
		if (applyScenes(label)) this.cur.did = true;
		if (isCall) this.cur.frames.push({ ops, i: 0 });
		else { const fr = this._frame(); fr.ops = ops; fr.i = 0; }
		return true;
	}

	_actor(who) {
		const ctx = this.cur.ctx;
		// The Crystal scripts say plain `PLAYER` where FireRed/Emerald say
		// LOCALID_PLAYER — 281 ops, every one of them a move or a face on the player
		// during a cutscene, and all of them silently no-ops until now. The Slowpoke
		// Well beat's `face PLAYER right` is one of them. SINNOH's say OBJ_EVENT_ID_PLAYER: the guards of the CYCLING
		// ROAD and a dozen other scenes that push you back a step pushed nobody.
		if (who === 'LOCALID_PLAYER' || who === 'OBJ_EVENT_ID_PLAYER' || who === 'PLAYER' || who === 'player' || who == null) return ctx.player;
		return ctx.npcById?.(who) || null;
	}

	// A step that throws ends its scene there and then (it used to hold the keys until the watchdog came, 20 s later).
	// The error goes on to whoever started the step, as before.
	_enter() { try { this._run(); } catch (e) { this.cur?.ctx?.broke?.(); throw e; } }

	// iterative interpreter: run instant ops until one waits (msg/move/wait) or
	// the program ends. Control flow mutates the frame stack; never recurses.
	_run() {
		let guard = 0;
		while (this.cur && guard++ < 100000) {
			const c = this.cur;
			if (!c.frames.length) return this._finish();
			const fr = this._frame();
			if (fr.i >= fr.ops.length) { c.frames.pop(); continue; }
			const op = fr.ops[fr.i];
			const ctx = c.ctx;
			if (c.wrote !== undefined) { if (c.wrote !== storeRaw) c.did = true; c.wrote = undefined; }
			if (STOPS.has(op.op)) this._mark();
			if (!c.did && lasts(op)) { if (STORY_OPS.has(op.op)) c.wrote = storeRaw; else if (!BATTLES_TO_COME.has(op.op)) c.did = true; }   // (a flag set that was set already is nothing done)
			switch (op.op) {
				case 'lock': case 'release': case 'waitmove': case 'waitmsg':
				case 'closemsg': case 'waitstate': case 'fade': break;
				case 'faceplayer': if (ctx.talker && ctx.player) ctx.talker.facing = opposite(ctx.player.facing); break;
				case 'face': { const a = this._actor(op.who); if (a && DIRS[op.dir]) a.facing = op.dir; break; }
				case 'setflag': setFlag(op.flag); if (scriptSetFlagHook) { try { scriptSetFlagHook(op.flag); } catch (e) { console.warn('[story] setflag hook failed', op.flag, e); } } break;
				case 'clearflag': clearFlag(op.flag); break;
				// a flag read into a var (UNOVA's checkevent whose answer more than one test uses)
				case 'flagvar': setVar(op.store || 'VAR_RESULT', getFlag(op.flag) ? 1 : 0); break;
				case 'setvar': setVar(op.var, resolveValue(op.value)); break;
				case 'addvar': {
					const n = numericOperand(op.value, 'addvar');
					if (n === null) break;
					let r = null;
					if (addVarResolver) { try { r = addVarResolver(op.var, n); } catch (e) { r = null; } }
					setVar(op.var, r != null ? r : getVar(op.var) + n);
					break;
				}
				// a decomp `subvar` whose operand is a symbol (subvar_fix.js restores these;
				// the transpile had turned them into addvars — the Glass Workshop GAVE ash)
				case 'subvar': { const n = numericOperand(op.value, 'subvar'); if (n !== null) setVar(op.var, getVar(op.var) - n); break; }
				case 'copyvar': setVar(op.dst, resolveValue(op.src)); break;
				case 'setrespawn': break;
				// giveitem / additem answer in VAR_RESULT (TRUE = it went in the bag), and the
				// scripts branch on it straight away: the Rocket Hideout SILPH SCOPE / LIFT
				// KEY read FALSE and said "Too bad! The BAG is full…" while handing it over
				case 'give': { const g = giveArgs(op); if (g.id) ctx.giveItem?.(g.id, g.n); setVar('VAR_RESULT', g.id ? 1 : 0); break; }
				case 'takeitem': { const g = giveArgs(op); if (g.id) ctx.takeItem?.(g.id, g.n); break; }
				// `givemon` answers into VAR_RESULT — the script after it says something
				// different when the mon went to a BOX because your party was full, and
				// 28 branches read that. Nothing wrote it, so they all took the party arm.
				case 'givemon': {
					const full = (ctx.partyCount?.() ?? 0) >= 6;
					// a named gift (Crystal givepoke's nickname/OT args, givepokemail's MAIL)
					const extra = op.nickname || op.otName || op.item ? { nickname: op.nickname, otName: op.otName, otId: op.otId, item: op.item ? itemId(op.item) : null, mail: op.mail } : null;
					// (no level of its own, 0: in the regions past SINNOH it comes at your strongest's)
					ctx.giveMon?.(speciesId(op.species), resolveValue(op.level) || ctx.postgameLevel?.() || 5, extra);
					setVar('VAR_RESULT', full ? 1 : 0);   // MON_GIVEN_TO_PC : MON_GIVEN_TO_PARTY
					break;
				}
				// an EGG gift (Crystal's `giveegg`) — the mon arrives unhatched, so it
				// goes to the party/box as an egg with a step counter, not as a Pokémon
				case 'giveegg': ctx.giveEgg?.(speciesId(op.species), resolveValue(op.level) || ctx.postgameLevel?.() || 5); break;
				// a STATIC wild battle: Snorlax in the road, the Sudowoodo posing as a
				// tree, the Rocket-base Voltorb. Both transpilers lost these — FireRed's
				// `setwildbattle`/`dowildbattle` vanished outright and Crystal's
				// `loadwildmon`/`startbattle` became a `trainerbattle` with no trainer —
				// so the scripts ran the whole encounter and simply never fought. It
				// blocks like a trainer battle, because the script reads the outcome
				// afterwards and branches on it.
				// (`boss`: a legendary of the regions past SINNOH, as high as a gym leader's best)
				case 'wildbattle':
					if (ctx.wildBattle?.(speciesId(op.species), resolveValue(op.level) || 5, op.noCatch || op.noRun || op.boss ? { noCatch: !!op.noCatch, noRun: !!op.noRun, boss: !!op.boss } : undefined) === 'wait') {
						this._advance(); c.sub = { kind: 'battle' }; return;
					}
					break;
				case 'hideobj': { const a = this._actor(op.who); if (a) a.hidden = true; ctx.hideObj?.(op.who); break; }
				case 'showobj': { const a = this._actor(op.who); if (a) a.hidden = false; if (ctx.showObj?.(op.who) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; } break; }
				case 'setobjxy': ctx.setObjXy?.(op.who, resolveValue(op.x), resolveValue(op.y)); break;
				// SINNOH: someone walks and fights with you (sinnoh_partners.js)
				case 'partner': if (ctx.joinPartner?.(op.who, op.partner, op.script) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; } break;
				case 'partnerleave': ctx.leavePartner?.(); break;
				case 'haspartner': setVar('VAR_RESULT', ctx.hasPartner?.() ? 1 : 0); break;
				case 'facepartner': ctx.facePartner?.(); break;
			// script-run marts (department-store floors, the Battle Frontier mart,
			// most Johto/Kanto clerks): the transpile dropped the decomp's item-list
			// pointer, so this opens the standard shop. Waits like a message so the
			// rest of the clerk's script resumes when the counter closes.
			// (it says which label opened it: that clerk's own goods are added, overworld/mart_extras.js)
			case 'openmart': {
				const top = c.frames && c.frames[c.frames.length - 1], at = top ? Object.keys(c.program).find(k => c.program[k] === top.ops) || null : null;
				// (or it has a list of its own, and then the shop sells that and nothing else)
				const own = op.items ? { items: op.items.map(itemId).filter(Boolean), prices: op.prices ? Object.fromEntries(Object.entries(op.prices).map(([k, n]) => [itemId(k), +n])) : null, greet: op.greet ? resolveText(ctx, op.greet) : null } : null;
				if (ctx.openMart?.(at, own) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
				break;
			}
				// Emerald's pokemartdecoration: the clerk's own list of decorations (ow_decor.js), waited for in the same way
				case 'decormart': if (ctx.decorMart?.(op.items) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; } break;
				case 'setmetatile': ctx.setMetatile?.(op.x, op.y, op.tile, op.impassable); break;
				// Crystal changeblock, restored by tools/gen_crystal_scriptvar.mjs as the
				// block's four converted grid cells at its 16px origin
				case 'changeblock': ctx.changeBlock?.(op); break;
				// Crystal's yes/no box. It writes its answer where the following
				// iftrue/iffalse reads it, so it lowers onto VAR_RESULT and the ordinary
				// var branch. Default YES before asking, so a context with no prompt
				// (a headless harness) takes the agreed path deterministically rather
				// than silently refusing — refusing is what the old mistranspile did,
				// and it is why the BICYCLE and the SUPER ROD could never be obtained.
				// restored by tools/gen_multichoice.mjs (the transpile dropped them):
				// money gates that never checked or charged, and elevator exits
				// (a Crystal one — `crystal: true`, from tools/gen_crystal_scriptvar.mjs — answers
				// HAVE_MORE 0 / HAVE_AMOUNT 1 / HAVE_LESS 2, like checkcoins below)
				case 'checkmoney': {
					const have = ctx.money?.() ?? 0, need = +op.amount || 0;
					setVar('VAR_RESULT', op.crystal ? (have > need ? 0 : have === need ? 1 : 2) : have >= need ? 1 : 0);
					break;
				}
				case 'removemoney': ctx.spendMoney?.(+op.amount || 0); break;
				// `settrainerflag` / `cleartrainerflag` (restored by tools/gen_multichoice.mjs):
				// a gym leader's win marks the gym's trainers beaten (set_gym_trainers.inc)
				case 'settrainerflag': ctx.setTrainerFlag?.(op.trainer, true); break;
				case 'cleartrainerflag': ctx.setTrainerFlag?.(op.trainer, false); break;
				// FRLG/Emerald `getpartysize` (restored by tools/gen_multichoice.mjs): the
				// gift scripts compare it against PARTY_SIZE to refuse a full party
				case 'getpartysize': setVar('VAR_RESULT', ctx.partyCount?.() ?? 0); break;
				// Crystal's Game Corner coins (restored by tools/gen_crystal_scriptvar.mjs):
				// checkcoins answers HAVE_MORE 0 / HAVE_AMOUNT 1 / HAVE_LESS 2, like checkmoney
				case 'checkcoins': { const have = ctx.coins?.() ?? 0, need = numericOperand(op.amount, op.op) || 0; setVar('VAR_RESULT', have > need ? 0 : have === need ? 1 : 2); break; }
				// (an amount may be a var: CELADON's prize clerks keep the price in VAR_TEMP_2)
				case 'takecoins': ctx.spendCoins?.(numericOperand(op.amount, op.op) || 0); break;
				case 'givecoins': ctx.giveCoins?.(numericOperand(op.amount, op.op) || 0); break;
				case 'setdynamicwarp': ctx.setDynamicWarp?.(op); break;
				// `setmaplayoutindex`, restored by tools/gen_maplayout.mjs (maplayout.js):
				// the map's setup applies it once the script returns
				case 'setmaplayout': ctx.setMapLayout?.(op.layout); break;
				// bufferspeciesname / bufferitemname / buffernumberstring / buffermovename
				// (restored by tools/gen_multichoice.mjs): fill the {STR_VAR_n} a later
				// message prints — "PLAYER received the {STR_VAR_1} from the KARATE MASTER."
				// bufferleadmonspeciesname: the lead's SPECIES ("Oh? Your VENOMOTH…", Slateport)
				case 'buffer': setStrVar(op.dst, op.kind === 'leadspecies' ? (ctx.leadMonSpeciesName?.() ?? null) : op.kind === 'string' ? resolveText(ctx, op.src) : bufferText(op)); break;
				// FireRed/Emerald multichoice (restored by tools/gen_multichoice.mjs): the
				// menu WAITS for the player; the pick lands in VAR_RESULT before the
				// switch that follows reads it. No UI -> no answer is invented.
				case 'multichoice':
					if (ctx.multichoice?.(op) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
					break;
				// ---- the commands SINNOH's source adds (tools/sinnoh_transpile.py) ----
				// `dynmultipush` / `dynmultistack`: a menu built line by line, each line answering its own number
				case 'menupush': (c.menu = c.menu || []).push({ text: op.text, id: resolveValue(op.id) }); break;
				case 'menu': {
					const lines = c.menu || []; c.menu = null;
					const onPick = v => { setVar('VAR_RESULT', lines[v] ? lines[v].id : op.b != null ? resolveValue(op.b) : v); this.resume(); };   // (`b`: the answer when it is left with B)
					if (ctx.multichoice?.({ options: lines.map(l => resolveText(ctx, l.text)), ignoreB: op.b != null ? false : op.ignoreB, prompt: op.prompt, onPick }) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
					break;
				}
				// how far you can see in a dark gym; animated, the script waits for the light to grow
				case 'flashlevel':
					if (!op.animate) { ctx.setFlashLevel?.(op.level); break; }
					if (ctx.animateFlash?.(op.level) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
					break;
				// a floor switch: whoever stands on its colour is carried along (ow_tiles.js)
				case 'rotatetiles':
					if (ctx.rotateTiles?.(op.colour) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
					break;
				case 'setweather': ctx.setSky?.(op.weather); break;
				case 'coincount': setVar(op.store, ctx.coins?.() ?? 0); break;
				case 'slots': if (ctx.slots?.() === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; } break;
				case 'getplayerxy': setVar(op.x, ctx.player?.tx ?? 0); setVar(op.y, ctx.player?.ty ?? 0); break;
				case 'gettime': { const d = new Date(); setVar('VAR_0x8000', d.getHours()); setVar('VAR_0x8001', d.getMinutes()); setVar('VAR_0x8002', d.getSeconds()); break; }
				// `finditem`: an item lying there, given with its own line
				case 'finditem': {
					const g = giveArgs(op); setVar('VAR_RESULT', g.id ? 1 : 0); if (!g.id) break;
					ctx.giveItem?.(g.id, g.n);
					const line = normalizeText(`{PLAYER} found ${g.n > 1 ? g.n + ' ' : 'one '}${bufferText({ kind: 'item', src: op.item })}!`, ctx);
					this._mark(true, line);
					ctx.dialog.open(line); this._advance(); c.sub = { kind: 'say' }; return;
				}
				case 'decorspace': setVar('VAR_RESULT', 1); break;   // (a decoration is owned or not: there is always room)
				case 'givedecor': {
					const d = /^VAR_/.test(op.decor) ? getVar(op.decor) : op.decor, ok = /^DECOR_/.test(d); setVar('VAR_RESULT', ok ? 1 : 0); if (!ok) break;
					ctx.giveDecor?.(d);
					if (!op.say) break;
					const line = normalizeText(`{PLAYER} obtained the ${symbolName(d, /^DECOR_/)}!`, ctx);
					this._mark(true, line);
					ctx.dialog.open(line); this._advance(); c.sub = { kind: 'say' }; return;
				}
				// `multi_2_vs_2` / `multi_fixed_2_vs_2`: two trainers at once, each with a line for losing
				// (`whoA`, `whoB`: their objects on the map; both are beaten, whichever of them you spoke to)
				case 'battle2':
					this._advance();
					c.program.__tb__ = [{ op: '__battle', trainer: op.a, with: op.b, whoA: op.whoA, whoB: op.whoB, partner: op.partner }, { op: '__wontext', text: op.loseA }, { op: '__wontext', text: op.loseB }, { op: 'return' }].filter(o => o.op !== '__wontext' || o.text);
					this._goto('__tb__', true);
					continue;
				case 'prompt':
					setVar('VAR_RESULT', 1);
					if (ctx.prompt?.() === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; }
					break;
				// FireRed/Emerald's `checkitem`, which answers into VAR_RESULT for the
				// `compare VAR_RESULT` that follows. It was unhandled entirely, so that
				// comparison read whatever the last script had left in the var — an item
				// gate could pass with an empty bag, or refuse with a full one.
				case 'hasitem': setVar(op.store || 'VAR_RESULT', ctx.hasItem?.(itemId(op.item), Math.max(1, +resolveValue(op.count) || 1)) ? 1 : 0); break;
				// `random N` picks 0..N-1 into VAR_RESULT — the Game Corner's chatter,
				// the Trick House prizes. Dropped before, so the branch after it read a
				// stale var and always took one arm.
				case 'random': {
					const n = numericOperand(op.max, 'random');
					setVar('VAR_RESULT', Number.isFinite(n) && n > 0 ? Math.floor(Math.random() * n) : 0);
					break;
				}
				case 'special':
					if (ctx.special?.(op.name, op.store, op) === 'wait') {
						if (this.cur === c && ctx.keep?.moved()) this._mark(true);   // (it gave first, and is only telling now)
						this._advance(); c.sub = { kind: 'special' }; return;
					}
					break;
				// A jump to a label this map doesn't define used to `continue`
				// without advancing — the same op re-ran until the loop guard
				// tripped, and the cutscene was left blocking FOREVER (a hard
				// freeze: input is swallowed while a cutscene runs). The
				// transpile leaves ~500 of these, mostly shared Common_* labels
				// that never got emitted. Treat a dangling jump as a no-op and
				// carry on with the rest of the script.
				case 'goto': if (!this._goto(op.label, false)) this._advance(); continue;
				case 'call': this._advance(); this._goto(op.label, true); continue;
				case 'return': if (c.frames.length) c.frames.pop(); continue;
				// Crystal: `end` in a called label returns to the caller (fallthrough.js)
				case 'end': {
					if (c.program.__crystalEnd && c.frames.length > 1) { c.frames.pop(); continue; }
					// a script pushed by callLabel (a map's ON_RESUME) ends back into the
					// script it interrupted, not the whole scene
					let k = c.frames.length - 1;
					while (k >= 0 && !c.frames[k].asCall) k--;
					if (k >= 0) { c.frames.length = k; continue; }
					return this._finish();
				}
				case 'branch': {
					let hit;
					// `checkitem X` -> an ITEM condition. It used to transpile to a
					// byte-identical copy of the preceding `checkevent`, which the first
					// branch had already consumed, so the test was provably unreachable
					// and every "do you have item X" gate in the game was dead.
					if (op.cond.item != null) hit = !!ctx.hasItem?.(itemId(op.cond.item)) === !!op.cond.state;
					else if (op.cond.flag != null) hit = getFlag(op.cond.flag) === !!op.cond.state;
					// `goto_if_defeated TRAINER_X` / `goto_if_not_defeated` (FireRed/Emerald),
					// restored by tools/gen_multichoice.mjs: the transpile dropped all 79, so
					// Mt. Ember's two Rocket grunts never knew they had lost (bug:1792263054606)
					else if (op.cond.trainer != null) hit = !!ctx.trainerDefeated?.(op.cond.trainer) === !!op.cond.state;
					else hit = cmp(getVar(op.cond.var), op.cond.cmp, resolveValue(op.cond.value));
					if (op.cond.var === 'VAR_RESULT') ctx.noteCompare?.(op.cond, hit);   // multichoice instrumentation
					if (hit) {
						if (op.kind === 'call') { this._advance(); this._goto(op.label, true); }
						else if (!this._goto(op.label, false)) this._advance(); // dangling: don't spin
						continue;
					}
					break;
				}
				// The transpile mangles two warp shapes. Some lost the MAP_ prefix
				// (VERMILION_PORT) — fileFor() tolerates that. Others had their map
				// and warp-id SWAPPED, leaving a direction constant in `map` and the
				// real destination in `warp` (`warp UP, HALL_OF_FAME`); that stranded
				// the Fast Ship gangways, Lance's room and the Bug Contest gates.
				// Land on a COORDINATE rather than a warp index. Dewford's five warps
				// are all building doors, so a ferry arrival has nowhere to point; this
				// bridges to flyTo, which already nudges to the nearest standable tile.
				// Crystal `warpcheck`: take the warp under the player, if any (the Ruins of
				// Alph puzzle's floor opening drops you into the inner chamber)
				case 'warpcheck': if (ctx.warpCheck?.()) return this._finish(); break;
				case 'warpxy': {
					ctx.warpXy?.(op.map, op.x, op.y);
					return this._finish();
				}
				case 'warp': {
					let map = op.map, id = resolveValue(op.warp) || 0;
					// Crystal's `warp NONE, 0, 0` reloads the current map in place
					// (Script_warp .not_ok -> MAPSETUP_BADWARP keeps map and position)
					if (map === 'NONE' && op.coord) { ctx.reloadMap?.(); return this._finish(); }
					if (WARP_NOT_A_MAP.test(String(map))) {
						if (typeof op.warp !== 'string' || WARP_NOT_A_MAP.test(op.warp)) return this._finish();
						map = op.warp; id = 0;
					}
					// x/y were restored from the decomp by tools/fix_script_warps.mjs: the
					// transpile kept only the first warp arg, so `warp MAP, 13, 51` (a
					// COORDINATE) had shipped as door 13. `coord` marks a pure coordinate
					// warp; a door+coord warp carries x/y as the fallback only.
					const wx = op.x != null ? resolveValue(op.x) : null, wy = op.y != null ? resolveValue(op.y) : null;
					ctx.warp?.(map, op.coord ? -1 : id, wx, wy);
					return this._finish();
				}
				case 'trainerbattle': {
					// trainerbattle_single is self-contained: intro text -> battle ->
					// (on win) defeat text -> optional post-battle script. Expand it
					// into a sub-sequence and run that.
					const a = op.args || [];
					// What an argument IS, not what it is called: SINNOH's source names some defeat lines like scripts
					// ("GalacticHQ_4F_EventScript_SNCyrus_Defeat" is text). Taken for the post-battle script, the
					// battle ended in a `goto` to a label that is no script, and the rest of the scene (Cyrus's
					// speech, the MASTER BALL, the story moving on) never ran. A name with no script of its own that
					// the map's text does hold is a text.
					const isText = x => /_Text_/.test(x) || (typeof x === 'string' && /_EventScript_/.test(x) && !Array.isArray(c.program?.[x])
						&& ((ctx.strings && ctx.strings[x] != null) || (ctx.common && ctx.common[x] != null)));
					const texts = a.filter(isText);
					const post = a.find(x => /_EventScript_/.test(x) && !isText(x));
					const seq = [];
					// `trainerbattle_no_intro TRAINER, DEFEAT_TEXT` (174 battles — scripted
					// fights whose challenge is the script's own msgbox) carries ONE text,
					// and it is the DEFEAT line. Shown as an intro, the Slateport Museum
					// grunts said "Awaaaah! A kid beat me!" before the fight began
					// (2026-11-02, Instinct). Every form with an intro also has a defeat
					// text, so one text is always the no-intro form.
					const noIntro = texts.length === 1;
					const intro = noIntro ? null : texts[0];
					const defeat = noIntro ? texts[0] : texts[1];
					if (intro) seq.push({ op: 'msg', text: intro });
					// the TRAINER, not the battle form: most layouts lead with the
					// trainer, but `trainerbattle TRAINER_BATTLE_CONTINUE_SCRIPT,
					// TRAINER_JEFF, LOCALID_JEFF, ...` (Lavaridge Gym, 20 uses) leads with
					// the mode, and passing that built a fallback team (2026-09-30)
					const tid = /^TRAINER_BATTLE_/.test(a[0] || '') ? (a.find(x => /^TRAINER_(?!BATTLE_)/.test(x)) || a[0]) : a[0];
					// `canLose` (UNOVA): losing is an outcome too, the script goes on either way with 0 won / 1 lost
					// op.partner: a TRAINER_ id who fights at your side in this one battle
					seq.push({ op: '__battle', trainer: tid, ...(op.canLose && { canLose: true }), ...(op.partner && { partner: op.partner }) });
					if (op.canLose) seq.push({ op: '__outcometext', win: defeat || null, lose: op.lose || null });
					else if (defeat) seq.push({ op: '__wontext', text: defeat });
					// a CONTINUE_SCRIPT battle goes ON to its post script and never comes
					// back; if that label is not loaded here, the script ends rather than
					// fall back into the after-battle line meant for a LATER talk
					if (post) seq.push({ op: 'goto', label: post }, { op: 'end' });
					seq.push({ op: 'return' });
					this._advance();
					c.program.__tb__ = seq; // held by reference once pushed (safe to overwrite)
					this._goto('__tb__', true);
					continue;
				}
				case '__battle':
					if (op.canLose) setVar('VAR_RESULT', 0);
					if (ctx.startBattle?.(op.trainer, op.with, !!op.canLose, { whoA: op.whoA, whoB: op.whoB, partner: op.partner }) === 'wait') { this._advance(); c.sub = { kind: 'battle' }; return; }
					break;
				case '__wontext':
					// only shown after a win; on a loss the script was already stopped
					if (getVar('VAR_RESULT') === 1) { ctx.dialog.open(resolveText(ctx, op.text)); this._advance(); c.sub = { kind: 'say' }; return; }
					break;
				case '__outcometext': {
					const text = getVar('VAR_RESULT') === 0 ? op.win : op.lose;
					if (text) { ctx.dialog.open(resolveText(ctx, text)); this._advance(); c.sub = { kind: 'say' }; return; }
					break;
				}
				case 'say': case 'msg': ctx.dialog.open(resolveText(ctx, op.text)); this._advance(); c.sub = { kind: 'say' }; return;
				case 'move': { const plan = this._planGroup(op); if (plan) { this._advance(); c.sub = plan; return; } break; }
				case 'wait': this._advance(); c.sub = { kind: 'wait', left: (op.frames || 16) / 60 }; return;
				// ---- a scene's own means (the regions past SINNOH; tools/regionkit writes them) ----
				// something over somebody's head for a moment: "!", "?", "heart", "..."
				case 'emote': {
					const a = this._actor(op.who); if (!a) break;
					a.emote = EMOTES[op.kind] || '!'; this._borrow(a);
					this._advance(); c.sub = { kind: 'emote', actor: a, left: 0.6 }; return;
				}
				case 'music': ctx.sceneMusic?.(op.id || null); break;   // (none: the map's own again)
				case 'sound': if (op.id) ctx.sound?.(op.id); break;
				case 'black': if (!ctx.black) break; ctx.black(!!op.on, c); this._advance(); c.sub = { kind: 'wait', left: 0.25 }; return;
				// a battle in the middle of a scene, finished after a reload: everybody back to where they stood (ow_battleresume.js)
				case 'stageback': if (ctx.stageBack?.(op.stage) === 'wait') { this._advance(); c.sub = { kind: 'special' }; return; } break;
				case 'givemoney': ctx.giveMoney?.(numericOperand(op.amount, op.op) || 0); break;
				case 'checkplayergender': setVar(op.store || 'VAR_RESULT', ctx.playerGender?.() ? 1 : 0); break;
				default: break;
			}
			this._advance();
		}
		// Safety net: if we ever burn the whole budget, END the scene instead of
		// returning while still holding `blocking` — a stuck cutscene swallows
		// all input, which strands the player with no way out but a reload.
		if (this.cur && guard >= 100000) {
			console.warn('[plot] script exceeded its op budget — releasing the player');
			this._finish();
		}
	}

	// a wait finished — resume the interpreter (cursor is already past the op)
	_resume() { const c = this.cur; if (c) { c.sub = null; this._enter(); } }

	// SINNOH's scenes walk their actors to a tile ("to 12,7", "up to the player") instead of spelling the steps out
	// (the source's sn_walkto macros; tools/stage_sinnoh.py writes each as one applymovement named Sn…). The steps
	// are worked out here, when the scene gets there: across, then down, from wherever the actor stands. Like every
	// scripted walk it has no collision, and it never steps onto the player (update() holds that tile).
	_snSteps(op) {
		const m = /^Sn(PathPlayer|PathVars|Path|Face)(?:_(.*))?$/.exec(op.movement || '');
		if (!m) return undefined;
		const ctx = this.cur.ctx, pl = ctx.player;
		const who = op.who === 'OBJ_EVENT_ID_PLAYER' ? pl : op.who === 'VAR_LAST_TALKED' ? (ctx.talker || this._actor(op.who)) : this._actor(op.who);
		const dirTo = (a, b) => { const dx = b.tx - a.tx, dy = b.ty - a.ty; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : dy < 0 ? 'up' : null); };
		if (m[1] === 'Face') {   // the player turns to the actor
			const other = m[2] === 'VAR_LAST_TALKED' ? ctx.talker : this._actor(m[2]);
			const d = other && pl && dirTo(pl, other);
			return { actor: pl, steps: d ? [{ dir: d, mode: 'face' }] : [] };
		}
		if (!who) return { actor: null, steps: [] };
		const num = v => (/^VAR_/.test(v) ? getVar(v) : parseInt(v, 10) || 0);
		let tx, ty, face = '0';
		if (m[1] === 'PathPlayer') {
			if (!pl || who === pl) return { actor: who, steps: [] };
			// the tile beside the player that is nearest the actor
			const spots = Object.values(DIRS).map(([dx, dy]) => [pl.tx + dx, pl.ty + dy]);
			spots.sort((a, b) => (Math.abs(a[0] - who.tx) + Math.abs(a[1] - who.ty)) - (Math.abs(b[0] - who.tx) + Math.abs(b[1] - who.ty)));
			[tx, ty] = spots[0]; face = '5';
		} else if (m[1] === 'PathVars') { tx = getVar('VAR_0x8008'); ty = getVar('VAR_0x8009'); face = m[2] || '0'; }
		else { const p = (m[2] || '').split('_'); tx = num(p[0]); ty = num(p[1]); face = p.slice(2).join('_') || '0'; }
		const steps = [];
		const dx = tx - who.tx, dy = ty - who.ty;
		for (let i = 0; i < Math.abs(dx); i++) steps.push({ dir: dx > 0 ? 'right' : 'left', mode: 'walk' });
		for (let i = 0; i < Math.abs(dy); i++) steps.push({ dir: dy > 0 ? 'down' : 'up', mode: 'walk' });
		const FACE = { 1: 'down', 2: 'up', 3: 'left', 4: 'right', DIR_SOUTH: 'down', DIR_NORTH: 'up', DIR_WEST: 'left', DIR_EAST: 'right' };
		if (FACE[face]) steps.push({ dir: FACE[face], mode: 'face' });
		else if ((face === '5' || face === 'SN_FACE_PLAYER') && pl && who !== pl) { const d = dirTo({ tx, ty }, pl); if (d) steps.push({ dir: d, mode: 'face' }); }
		return { actor: who, steps };
	}

	// whom this scene has moved or marked, to be handed back as they were (_releaseActors)
	_borrow(a) { const c = this.cur; (c.movedActors || (c.movedActors = new Set())).add(a); }

	// `also`: [{who, steps}], others who walk in the same op, all at once; it is over when the last of them is there.
	// The player first: whoever follows may take the tile the player is leaving.
	_planGroup(op) {
		const plans = [op, ...(op.also || [])].map(o => this._planMove(o)).filter(Boolean);
		if (plans.length < 2) return plans[0] || null;
		const pl = this.cur.ctx.player;
		return { kind: 'moves', plans: plans.sort((a, b) => (b.actor === pl) - (a.actor === pl)), k: 0, left: 0 };
	}

	_planMove(op) {
		const sn = this._snSteps(op);
		if (sn !== undefined) return sn.actor && sn.steps.length ? { kind: 'move', actor: sn.actor, steps: sn.steps, k: 0, from: null } : null;
		const actor = this._actor(op.who);
		if (!actor) return null;
		let steps = op.steps && op.steps.flatMap(rawStep);
		if (!steps && COMMON_MOVEMENTS[op.movement]) steps = COMMON_MOVEMENTS[op.movement];
		if (!steps && op.path) steps = op.path.map(d => ({ dir: d, mode: 'walk' }));
		if (!steps && op.dir && op.count) steps = Array(op.count).fill({ dir: op.dir, mode: 'walk' });
		if (!steps || !steps.length) return null;
		return { kind: 'move', actor, steps, k: 0, from: null };
	}

	update(dt) { try { this._step(dt); } catch (e) { this.cur?.ctx?.broke?.(); throw e; } }
	_step(dt) {
		const c = this.cur;
		if (!c || !c.sub) return;
		const s = c.sub;
		if (s.kind === 'say') { if (!c.ctx.dialog.blocking) this._resume(); return; }
		if (s.kind === 'special' || s.kind === 'battle') return; // resumed via resume()
		if (s.kind === 'wait') { s.left -= dt; if (s.left <= 0) this._resume(); return; }
		if (s.kind === 'emote') { s.left -= dt; if (s.left <= 0) { s.actor.emote = null; this._resume(); } return; }
		if (s.kind === 'moves') {
			for (const w of s.plans) if (!w.done && this._walk(w, dt, s.plans)) w.done = true;
			s.k = s.plans.reduce((n, w) => n + w.k, 0); s.left = s.plans.reduce((n, w) => n + (w.t || 0), 0);   // (what the stall watch looks at, ow_loop.js)
			if (s.plans.every(w => w.done)) this._resume();
			return;
		}
		if (s.kind === 'move' && this._walk(s, dt)) this._resume();
	}

	// one actor's plan, a frame further; true when it is through
	_walk(s, dt, group) {
		const c = this.cur;
		{
			const actor = s.actor;
			if (s.from == null) {
				if (s.k >= s.steps.length) return true;
				const st = s.steps[s.k];
				if (st.mode === 'face') { if (DIRS[st.dir]) actor.facing = st.dir; s.k++; return; }
				if (st.mode === 'noop') { s.k++; return; }
				if (st.mode === 'delay') { s.from = 'delay'; s.t = 0; s.dur = (st.frames || 8) / 60; return; }
				if (st.mode === 'invisible') { actor.hidden = st.v; s.k++; return; }
				if (st.mode === 'jump' && !st.dir) { s.from = 'hop'; s.t = 0; return; }   // on the spot
				const [dx, dy] = DIRS[st.dir] || [0, 0];
				// only ever a real direction: a step with none used to set facing to
				// undefined, and the next Z press (ow_input interact) or an NPC's walk
				// frame (npcs.js draw) crashed on it — live error reports, 2026-09-30/10-01
				if (DIRS[st.dir]) actor.facing = st.dir;
				else { s.k++; return; }
				// A scripted walk has NO collision — the decomp scripts assume the player
				// is standing exactly where the scene expects. Ours can be anywhere when
				// a post-battle script fires, so an approach/exit walk could step an NPC
				// straight ONTO the player and leave them overlapped permanently (reported
				// after Brock's TM scene: reloading kept the victory and the overlap).
				// Hold the tile instead: the actor keeps its new facing and the script
				// moves on, which is what "walk up to the player" meant anyway.
				{
					const pl = c.ctx && c.ctx.player;
					if (pl && actor !== pl && actor.tx + dx === pl.tx && actor.ty + dy === pl.ty) {
						const his = group && group.find(w => w.actor === pl && !w.done);
						if (!his) { s.k++; return; }
						if (!Array.isArray(his.to) || !Array.isArray(his.from) || (his.to[0] === pl.tx && his.to[1] === pl.ty)) return;   // (he is about to leave it: wait)
					}
				}
				s.from = [actor.tx, actor.ty];
				s.to = [actor.tx + dx, actor.ty + dy];
				s.t = 0; s.dur = STEP_TIME[st.mode] || STEP_TIME.walk;
				if (typeof actor.stepParity === 'number') actor.stepParity ^= 1;
				return;
			}
			if (s.from === 'delay') { s.t += dt; if (s.t >= s.dur) { s.k++; s.from = null; } return; }
			if (s.from === 'hop') {
				this._borrow(actor);
				s.t = Math.min(1, s.t + dt / HOP_TIME);
				const up = s.t < 1;
				if (typeof actor.jumping === 'boolean') { actor.jumping = up; actor.moveT = up ? s.t : 0; }   // (the player: engine.js draws the arc)
				else actor.py = actor.ty * META - (up ? Math.round(Math.sin(s.t * Math.PI) * 8) : 0);
				if (!up) { s.k++; s.from = null; }
				return;
			}
			if (!Array.isArray(s.from) || !Array.isArray(s.to)) { s.k++; s.from = null; return; } // malformed step: skip, never throw mid-scene
			s.t += dt / (s.dur || STEP_TIME.walk);
			const p = Math.min(1, s.t);
			actor.px = s.from[0] * META + (s.to[0] - s.from[0]) * META * p;
			actor.py = s.from[1] * META + (s.to[1] - s.from[1]) * META * p;
			// borrowing the actor's own flag: remember whom we borrowed it from, so an
			// interrupted scene can hand it back instead of stranding them (_releaseActors)
			if (typeof actor.moving === 'boolean') {
				actor.moving = p < 1;
				if (p < 1) this._borrow(actor);
			}
			if (p >= 1) {
				actor.tx = s.to[0]; actor.ty = s.to[1];
				actor.px = actor.tx * META; actor.py = actor.ty * META;
				actor.updateElevation?.();   // (the player's: led up a cliff, you stand at its height)
				s.k++; s.from = null;
				if (s.k >= s.steps.length) return true;
			}
		}
	}

	// a special/trainerbattle that returned 'wait' resumes here when ready
	resume() { if (this.cur && this.cur.sub && (this.cur.sub.kind === 'special' || this.cur.sub.kind === 'battle')) this._resume(); }
}

// The movement transpile kept 233 macros it could not express as { mode:'raw',
// macro } — no `dir`. Those reached the walk code and set the actor's facing to
// undefined (see update()). Translate the ones that mean a direction; the rest
// (affine / anim / ground-effect toggles, scripted walk_to_* routes) do nothing.

// The decomps' shared Common_Movement_* (data/scripts/movement.inc) arrive by NAME
// only — the transpile inlines a map's own movements, not these — so a script that
// used one moved nothing. The walks, turns and delays (the emotes and face_player
// stay as they were). FireRed's Elite Four walk-in is Common_Movement_WalkUp5
// through the room's closed entry (door audit, 2026-10-07).
const walkN = (dir, n) => Array.from({ length: n }, () => ({ dir, mode: 'walk' }));
const COMMON_MOVEMENTS = {
	Common_Movement_WalkUp: walkN('up', 1), Common_Movement_WalkUp2: walkN('up', 2),
	Common_Movement_WalkDown: walkN('down', 1), Common_Movement_WalkLeft: walkN('left', 1), Common_Movement_WalkRight: walkN('right', 1),
	Common_Movement_WalkUp4: walkN('up', 4), Common_Movement_WalkUp5: walkN('up', 5),
	Common_Movement_Delay32: [{ mode: 'delay', frames: 32 }], Common_Movement_Delay48: [{ mode: 'delay', frames: 48 }],
	Common_Movement_FaceRight: [{ mode: 'face', dir: 'right' }], Common_Movement_FaceDown: [{ mode: 'face', dir: 'down' }],
	Common_Movement_FaceLeft: [{ mode: 'face', dir: 'left' }], Common_Movement_FaceUp: [{ mode: 'face', dir: 'up' }],
	Common_Movement_WalkInPlaceLeft: [{ mode: 'face', dir: 'left' }], Common_Movement_WalkInPlaceRight: [{ mode: 'face', dir: 'right' }],
	Common_Movement_WalkInPlaceDown: [{ mode: 'face', dir: 'down' }],
	Common_Movement_WalkInPlaceFasterLeft: [{ mode: 'face', dir: 'left' }], Common_Movement_WalkInPlaceFasterUp: [{ mode: 'face', dir: 'up' }],
	Common_Movement_WalkInPlaceFasterRight: [{ mode: 'face', dir: 'right' }], Common_Movement_WalkInPlaceFasterDown: [{ mode: 'face', dir: 'down' }],
};

// what may stand over somebody's head, and the words for it
const EMOTES = { '!': '!', exclaim: '!', '?': '?', question: '?', heart: 'heart', '...': '...', dots: '...' };
const HOP_TIME = 0.27;   // a jump on the spot (jump_in_place: 16 frames)

function rawStep(st) {
	if (!st || st.mode !== 'raw') return [st];
	const m = String(st.macro || '');
	let r;
	if ((r = /^jump_in_place_(up|down|left|right)$/.exec(m))) return [{ mode: 'face', dir: r[1] }];
	if ((r = /^(?:walk_(up|down|left|right)(?:_start)?_affine|jump_(up|down|left|right)|ride_water_current_(up|down|left|right))$/.exec(m))) return [{ mode: 'walk', dir: r[1] || r[2] || r[3] }];
	if ((r = /^walk_slow_diag_(north|south)(east|west)$/.exec(m))) {
		return [{ mode: 'slow', dir: r[1] === 'north' ? 'up' : 'down' }, { mode: 'slow', dir: r[2] === 'east' ? 'right' : 'left' }];
	}
	return [{ mode: 'noop' }];
}

function opposite(dir) { return { up: 'down', down: 'up', left: 'right', right: 'left' }[dir] || 'down'; }

// resolve a msg's text: the map's own strings first, then the shared common
// map (cross-map / gText labels), else the literal (hand-authored). Substitute
// the common {PLAYER}/{RIVAL} tokens.
// Everything the ported scripts hand to the dialog box goes through here: NPC
// speech (via resolveText) and signposts alike, so a display quirk is fixed in
// one place. Exported for the sign path, which looks its text up directly.
export function normalizeText(s, ctx = {}) {
	if (typeof s !== 'string') return '...';
	s = s.replace(/\{PLAYER\}/g, ctx.playerName || 'PLAYER')
		.replace(/\{RIVAL\}/g, ctx.rivalName || 'RIVAL')
		.replace(/\{STR_VAR_([123])\}/g, (m, n) => strVars[n] || '')   // what a `buffer` op put there
		.replace(/\{POKEBLOCK\}/g, 'POKéBLOCK')   // Emerald's charmap macro (the blender, the case, the feeders)
		.replace(/\{[^{}]*\}/g, '')          // drop any remaining control token, incl. arg'd ones like {PAUSE 0x56}
		// pokecrystal's charmap prints "#" as POKé, so the ported Johto strings
		// are full of "#MON" / "#DEX" / "# BALL". Expand before the é fold below.
		.replace(/#/g, 'POKé')
		// pokecrystal splices a runtime buffer in at '@' (the caught POKeMON's
		// name, a minute count, the day of the week). Nothing fills those here,
		// so they reached the player as a bare "@" — "Ah, so that is @?". Read
		// them as an elision rather than a glitch character.
		.replace(/@+/g, '...')
		.replace(/é/g, 'e').replace(/É/g, 'E') // POKéMON -> POKeMON, to match the game's font/convention
		.replace(/[ \t]+\n/g, '\n')          // trailing spaces left by a stripped inline code
		.replace(/\n{3,}/g, '\n\n');         // collapse gaps left where a code stood alone on a line
	s = s.trim();
	// the transpile dropped a leading name placeholder on a handful of lines,
	// leaving them opening on punctuation ("!\n\nUse these on your POKeDEX
	// quest!"). Put the name back rather than show the bare mark.
	// (one mark alone: SINNOH opens a line on '???:', '...' or '?!', and its '!' of a bite is a line of its own)
	if (/^[!,.?;:](?![!,.?;:])/.test(s) && !/^!\n(?!\n)/.test(s)) s = (ctx.playerName || 'PLAYER') + s;
	return s || '...';
}

// Directions and NONE are not destinations; they mark a warp whose fields the
// transpile shuffled (see the 'warp' case).
const WARP_NOT_A_MAP = /^(UP|DOWN|LEFT|RIGHT|NONE)$/;

// A `msg` whose label is in neither the map's strings nor _common used to fall
// through to the label ITSELF, so the NPC stood there and said
// "RadioTower1FLuckyNumberManDotDotDotText" out loud. Anything that still looks
// like an identifier — a dangling label, or a runtime buffer like gStringVar4
// that only the real GBA engine could fill — becomes an ellipsis instead. Most
// of these are silent-by-design lines anyway (Red's stare, the Dragon Shrine
// elder, the Lucky Number man's "...").
const LOOKS_LIKE_A_LABEL = /^[A-Za-z_.][A-Za-z0-9_.]*$/;
function resolveText(ctx, ref) {
	let s = ref;
	const wall = typeof ref === 'string' && brailleText(ref);   // one written in dots
	if (wall) return wall;
	if (ctx.strings && ctx.strings[ref] != null) s = ctx.strings[ref];
	else if (ctx.common && ctx.common[ref] != null) s = ctx.common[ref];
	else if (typeof ref === 'string' && LOOKS_LIKE_A_LABEL.test(ref)) return '...';
	if (typeof s !== 'string') return '...';
	return normalizeText(s, ctx);
}

// Resolve a give/takeitem's real (item, count). The transpile SWAPPED the two
// fields for the "…and here's the message about it" macro — 37 of them (Erika's
// TM19, Misty's TM03, the Coin Case, the fossils…) carry the message label in
// `item` and the actual ITEM_ symbol in `count`. Detect that and swap back;
// otherwise read them straight. A count that isn't a number resolves to 1.
function giveArgs(op) {
	const swapped = typeof op.count === 'string' && /^ITEM_/.test(op.count);
	const id = itemId(swapped ? op.count : op.item);
	const n = swapped ? 1 : (Number.isFinite(+op.count) && +op.count > 0 ? +op.count : 1);
	return { id, n };
}

// ITEM_POKE_BALL -> pokeball ; SPECIES_BULBASAUR -> bulbasaur.
// Two malformed shapes still reach here:
//   • a TEXT label where the item belongs and NO usable count (the label spells
//     the item out, so recover it from "…Received<Thing>From…");
//   • a VAR_ symbol (a runtime-computed item, 24 of them) — unresolvable
//     statically, so hand back null and let the caller skip the give entirely.
let itemByNum = null;
// number -> ITEM_ name: every item the decomps number (ITEM_NUMBERS), so a COMPUTED
// item — FIRST_BERRY_INDEX + a random offset — can be named; first name wins
const ITEM_BY_NUM = () => itemByNum || (itemByNum = (() => {
	const m = {};
	for (const [k, v] of [...Object.entries(SCRIPT_CONSTANTS).filter(([k]) => /^ITEM_/.test(k)), ...Object.entries(ITEM_NUMBERS)]) if (!(v in m)) m[v] = k;
	return m;
})());
export function itemId(sym) {
	if (typeof sym !== 'string') return sym;
	// A runtime item. The script sets the var to the real ITEM_ symbol immediately
	// before handing it over — every Game Corner prize and the Dojo reward work
	// this way — so read the var back instead of dropping the give on the floor.
	if (/^VAR_/.test(sym)) {
		const v = getVar(sym);
		if (typeof v === 'string' && /^ITEM_/.test(v)) return itemId(v);
		// a symbol script_constants knows was stored as its number (Lilycove's
		// vending machine: setvar VAR_TEMP_0, ITEM_FRESH_WATER -> 26): name it back
		if (typeof v === 'number' && v > 0) { const k = ITEM_BY_NUM()[v]; return k ? itemId(k) : null; }
		return null;
	}
	// Placeholders the real engine fills from a table at run time — there is no
	// item behind the name, so hand back nothing rather than inventing one.
	if (/^(ITEM_FROM_MEM|REWARD_ITEM)$/.test(sym)) return null;
	if (/_Text_/.test(sym)) {
		const m = /(?:Received|Recovered|Obtained|Found)(?:A)?([A-Za-z0-9]+?)(?:From|By|$)/
			.exec(sym.split('_Text_')[1] || '');
		return m ? m[1].toLowerCase().replace(/[^a-z0-9]/g, '') : null;
	}
	return sym.replace(/^ITEM_/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
// ---------- the STR_VAR buffers ----------
// The GBA engine's gStringVar1-3: `buffer*` commands write a name or number into
// one, and a later message prints it as {STR_VAR_n}. The transpile dropped every
// buffer command, so each of those 924 placeholders printed as nothing —
// "PLAYER received the  from the KARATE MASTER." (2026-10-02, Instinct). Like
// the real buffers they hold whatever was last written, for the session.
const strVars = {};
function setStrVar(dst, text) {
	const m = /STR_VAR_([123])/.exec(dst || '');
	if (m && text != null) strVars[m[1]] = text;
}
export function getStrVar(n) { return strVars[n] || ''; }
// a special that buffers a name itself (GetPokeblockFeederInFront -> STR_VAR_1)
export function setStrVarText(n, text) { if (n >= 1 && n <= 3 && text != null) strVars[n] = String(text); }
// SPECIES_HITMONLEE -> "HITMONLEE", ITEM_POKE_BALL -> "POKE BALL" (the game's
// upper-case names), with the few that need punctuation spelled out
const SYMBOL_NAMES = { MR_MIME: 'MR. MIME', MIME_JR: 'MIME JR.', NIDORAN_F: 'NIDORAN♀', NIDORAN_M: 'NIDORAN♂', FARFETCHD: "FARFETCH'D", HO_OH: 'HO-OH', PORYGON_Z: 'PORYGON-Z' };
function symbolName(sym, prefix) {
	const k = String(sym).replace(prefix, '');
	return SYMBOL_NAMES[k] || k.replace(/_/g, ' ');
}
const STD_STRINGS = {
	STDSTRING_BOULDER_BADGE: 'BOULDERBADGE', STDSTRING_CASCADE_BADGE: 'CASCADEBADGE', STDSTRING_THUNDER_BADGE: 'THUNDERBADGE',
	STDSTRING_RAINBOW_BADGE: 'RAINBOWBADGE', STDSTRING_SOUL_BADGE: 'SOULBADGE', STDSTRING_MARSH_BADGE: 'MARSHBADGE',
	STDSTRING_VOLCANO_BADGE: 'VOLCANOBADGE', STDSTRING_EARTH_BADGE: 'EARTHBADGE',
	STDSTRING_ITEMS: 'ITEMS', STDSTRING_KEY_ITEMS: 'KEY ITEMS', STDSTRING_POKEBALLS: 'POKé BALLS', STDSTRING_TMHMS: 'TMs & HMs',
	STDSTRING_BERRIES: 'BERRIES', STDSTRING_COINS: 'COINS', STDSTRING_ITEMS_POCKET: 'ITEMS POCKET',
	STDSTRING_KEY_ITEMS_POCKET: 'KEY ITEMS POCKET', STDSTRING_POKEBALLS_POCKET: 'POKé BALLS POCKET',
	STDSTRING_TM_CASE: 'TM CASE', STDSTRING_BERRY_POUCH: 'BERRY POUCH',
};
// a species script_constants knows is stored in a var as its number (CELADON's prize POKéMON): name it back, as items are
const speciesSymbol = v => typeof v === 'number' && v > 0 ? Object.keys(SCRIPT_CONSTANTS).find(k => /^SPECIES_/.test(k) && SCRIPT_CONSTANTS[k] === v) : v;
function bufferText(op) {
	let v = op.src;
	if (typeof v === 'string' && /^VAR_/.test(v)) v = getVar(v);
	switch (op.kind) {
		case 'species':
			v = speciesSymbol(v);
			if (typeof v === 'string' && /^SPECIES_/.test(v)) return symbolName(v, /^SPECIES_/);
			return null;   // a number with no table here: leave the buffer as it was
		case 'item': case 'itemplural': {
			if (typeof v === 'number') v = ITEM_BY_NUM()[v];
			if (typeof v !== 'string' || !/^ITEM_/.test(v)) return null;
			const n = symbolName(v, /^ITEM_/);
			return op.kind === 'itemplural' && !/S$/.test(n) ? n + 'S' : n;
		}
		case 'move': return typeof v === 'string' && /^MOVE_/.test(v) ? symbolName(v, /^MOVE_/) : null;
		case 'decor': return typeof v === 'string' && /^DECOR_/.test(v) ? symbolName(v, /^DECOR_/) : null;
		case 'number': { const n = resolveValue(v); return Number.isFinite(+n) ? String(+n) : null; }
		// bufferstdstring: FireRed's fixed strings (script_menu.c gStdStringPtrs)
		case 'std': return typeof v === 'string' && /^STDSTRING_/.test(v) ? (STD_STRINGS[v] || symbolName(v, /^STDSTRING_/)) : null;
	}
	return null;
}
export function speciesId(sym) {
	if (typeof sym !== 'string') return sym;
	// Same runtime-symbol trick as items: the Game Corner's Abra/Clefairy/Dratini/
	// Scyther/Porygon/Pinsir counter and Saffron's Dojo both pick the species into
	// a var first, so `givemon VAR_TEMP_1` has to read it back or hand over nothing.
	if (/^VAR_/.test(sym)) {
		const v = speciesSymbol(getVar(sym));
		return (typeof v === 'string' && /^SPECIES_/.test(v)) ? speciesId(v) : null;
	}
	return sym.replace(/^SPECIES_/, '').toLowerCase().replace(/[^a-z0-9]/g, '');
}
