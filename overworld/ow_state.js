// ow_state.js — the overworld's shared mutable state (Plans/MAIN_JS_SPLIT_PLAN.md, phase 2).
//
// These were top-level `let`s in main.js that many sections read AND reassign.
// ES module imports are read-only, so a module split out of main.js couldn't
// reassign an exported `let`. They live on one object instead, and any module
// that imports S reads and writes the same state.
//
// Initial values are still assigned in main.js at the spot each `let` used to
// be (tools/codemod_state.mjs did the rewrite), so evaluation order is unchanged;
// the fields here only document what exists.
export const S = {
	party: undefined,             // the player's party (array of mons), null until loaded
	loading: undefined,           // true while a map load is in flight
	menuUi: undefined,            // tappable rects rebuilt each canvas-menu draw: {id, x, y, w, h}
	menuHover: undefined,         // id of the hovered menu rect
	mpAccount: undefined,         // { username, friendCode, ... } once loaded
	friends: undefined,           // last friends-poll result
	visiting: undefined,          // { username, sprite } while roaming a friend's world
	mapScripts: undefined,        // the current map's transpiled scripts
	lastBattleOutcome: undefined, // B_OUTCOME_* of the last battle, for GetBattleOutcome
	trainerTeams: undefined,      // canonical TRAINER_id -> {class, party}
	mailWaiting: undefined,       // async matches waiting on ME (START-menu badge); written by ow_pvp.js
	fluteState: undefined,        // the glass-workshop flute in use (Route 113); written by ow_menukeys.js
	hillLost: undefined,          // you lost upstairs in TRAINER HILL and the attendant hasn't said so yet; trainer_hill.js
	hillRun: undefined,           // the Trainer Hill run in progress ({ start, beatenSet, guards }) or null; ow_minigames.js
	tilesAt: undefined,           // where a rotating-tile room's people stand: { map, at: { 'x,y': [tx, ty, facing] } }; ow_tiles.js
	castle: undefined,            // the castle battlefield you stand on and how it stands: { map, s }, null anywhere else; ow_castles.js
	sky: undefined,               // the weather over this map, by its decomp name ('RAIN', 'ROUTE119_CYCLE'); ow_weather.js
	scriptMenu: undefined,        // a menu of the game is up under a paused script and takes its keys; ow_unova.js
	lastTalkedNpc: undefined,     // the NPC the current script was started from (VAR_LAST_TALKED)
	multiPicks: undefined,        // party indices picked for a multi battle (ChooseHalfPartyForBattle), else null
};
