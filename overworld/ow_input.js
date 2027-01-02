// ow_input.js — keyboard input: held-key tracking, the movement gates, the run button, and the item/repel helpers bound to input.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import { megaNpcTalk } from './ow_mega.js';
import { MART_EXTRAS } from './mart_extras.js';
import { phoneTalkDefeated } from './phone.js';
import * as Bag from './bag.js';
import * as Badges from './badges.js';
import { elevCompatible } from './engine.js';
import { tooFast } from './forced_moves.js';
import { Contest } from './contest.js';
import { crystalTrainerHeader } from './crystal_trainers.js';
import * as Story from './events.js';
import * as Frontier from './frontier.js';
import { arcade, battle, blockers, cutscene, dialog, hud, items, npcs, player, portals, services, trainers, world } from './ow_core.js';
import { baseDecoInteract, kurtGSBallDue, kurtTalk, secretSpotInteract, shoalDig, shoalHermitTalk } from './ow_features.js';
import { bikeShopTalk, obstacleHint, silphDoorAt, syncBikeFlags } from './ow_fieldmoves.js';
import { FACILITY_LOBBIES, counterHolds, frontier, startFacility } from './ow_frontier.js';
import { bagMenu, ferryMenu, menuBlocking, openBpShop, pcMenu, portalMenu, shopMenu } from './ow_menukeys.js';
import { hillGuardAt, hillPrizeTalk, hillReceptionTalk, startHillBattle } from './ow_minigames.js';
import { captainAt } from './sailings.js';
import { S } from './ow_state.js';
import { runScriptLabel } from './ow_story.js';
import { dollCounterTalk } from './dept_dolls.js';
import { bugOfficerTalk, trickEndTalk, trickMasterTalk, trickScrollFind } from './ow_venues.js';
import { contestReception } from './contest_ui.js';
import { healParty, saveParty } from './party.js';
import { safeSave, safeSaveStr } from './safestore.js';
import { sfx } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { fossilManiacTalk, fossilPick, fossilUnderpassTalk, generatorTalk, lastOutdoor, museumCuratorTalk, museumPaintTalk, noteHealPoint, ruinsWordTalk, safariZoneOf } from './ow_places.js';
import { gcMenu } from './ow_gamecorner.js';
import { facePerson, legendariesHere, personAt, startLegendaryBattle } from './ow_follower.js';
import { partnerNow } from './sinnoh_partners.js';
import { openDaycare, openMoveShop, openNameRater, openTownMap } from './ow_music.js';
import { DAYCARE_MAPS, DELETER_MAPS, MOM_SCRIPTS, NAMERATER_MAPS, ghostAt, momTalk, playerMenu } from './ow_menustate.js';
import { moveToMap, warpTo } from './ow_transitions.js';
import { cutsceneCtx } from './ow_cutscenes.js';
import { gateReport } from './ow_diagnostics.js';
import { crystalSignsFor } from './crystal_callbacks.js';
import {
	MP_ON, noteRejectedMove, scriptIsDisplayOnly, signTexts,
} from './main.js';
import { oskOpen } from '../site/osk.js';
import { actionForKey, isTyping } from '../site/input.js';
import { offerCardMatch, offerRouteMatch } from './ow_screens.js';
import { offerCardRequest } from './ow_cardrequest.js';
import { castle } from './ow_castles.js';

const MB_COUNTER = 0x80;   // metatile behavior: a shop/desk counter you talk across
const MB_PC = 0x83;        // metatile behavior: the storage PC (FRLG + Emerald)
const MB_POKEBLOCK_FEEDER = 0x87;   // Emerald's Safari Zone feeders

// ---------- input ----------
// INPUT DIAGNOSTICS (temporary instrumentation): `?owlog=1` traces every
// movement event, listener attach, and lifecycle transition. See gateReport().
export const INPUT_TRACE = new URLSearchParams(location.search).has('owlog');
S.lastBlockedBy = '(boot)';
export function owlog(...a) { if (INPUT_TRACE) console.log('[owinput]', ...a); }
// The gate flags only explain a freeze the game KNOWS about. A subsystem that
// throws every frame freezes the player with every flag clear, so count how far
// down the tick we actually get.
export const tickStats = { frames: 0, playerUpdates: 0, reachedMoveBlock: 0, lastError: null, errors: 0 };
addEventListener('error', e => { tickStats.errors++; tickStats.lastError = String(e.message || e.error); });
addEventListener('unhandledrejection', e => { tickStats.errors++; tickStats.lastError = 'unhandled rejection: ' + String(e.reason && e.reason.message || e.reason); });
// Movement by PHYSICAL key (KeyboardEvent.code, through site/input.js): Shift and
// Caps Lock never change what W/A/S/D mean. The old map was keyed on e.key, so
// Shift+W ('W') never walked (Shift+WASD couldn't run) and a W pressed before
// Shift came up as 'W', missed the map and left the player walking.
export const KEYMAP = {
	ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
	w: 'up', s: 'down', a: 'left', d: 'right',
};
const DIRS = new Set(['up', 'down', 'left', 'right']);
// the direction a key event means, or null (modifier chords: none on keydown)
export const dirOfKey = e => { const a = actionForKey(e); return DIRS.has(a) ? a : null; };
// keyup: a modifier pressed meanwhile must still let go
const dirOfKeyUp = e => dirOfKey({ code: e.code, key: e.key });
export const heldKeys = [];
// A TAP THAT NEVER REACHES A FRAME. Movement reads heldKeys once per tick, so a
// key pressed AND released between two ticks was never seen at all: no turn, no
// step, no refusal — every gate clear and nothing happening. A 60fps desktop
// loses most zero-length taps (an automated tester's key press, a JS-dispatched
// key); a slow browser (playtest cloud browsers run at a few fps) loses nearly
// every ordinary one. Reported as "movement fully wedged" on Route 107
// (bug:1793024785335): the taps toward the sand were all dropped, the ones that
// landed faced the sea. The press is latched here and the tick delivers it once
// (ow_loop.js), unless the key is still held by then (held keys walk as before)
// or something else owned the screen at that moment.
export function latchTap(dir) { S.tapDir = dir; }
S.tapDir = null;
S.wasInBattle = false; // when a battle ends, flush held keys so we don't take a stray step out of it
S.runHeld = false; // Shift or X held on the keyboard, holding B on touch / a controller
// The keyboard's two run keys: Shift, and X (the B button, held — as on a pad
// and the touch B). Either one keeps running; letting go of one doesn't stop the other.
const runKeys = new Set();
const isShift = e => e.key === 'Shift' || e.code === 'ShiftLeft' || e.code === 'ShiftRight';
const isRunX = e => !e.ctrlKey && !e.metaKey && !e.altKey && actionForKey(e) === 'cancel';
// while typing in the chat box (or any text field, textarea or dropdown), keys
// belong to the field, not the game; a focused checkbox or button is NOT typing
// (it used to freeze the game). While the on-screen keyboard is up, it owns every key.
export const typingInChat = () => oskOpen() || isTyping();
addEventListener('keydown', e => {
	if (typingInChat()) { if (dirOfKey(e)) owlog('keydown IGNORED', e.key, 'reason=typingInChat'); return; }
	if (isShift(e) || isRunX(e)) { runKeys.add(isShift(e) ? 'shift' : 'x'); S.runHeld = true; }
	// while a menu/dialog/battle is open, arrows navigate options — don't also
	// queue overworld movement (that made the player walk while browsing menus)
	const dir = dirOfKey(e);
	if (menuBlocking()) {
		if (dir) { e.preventDefault(); noteRejectedMove(); if (INPUT_TRACE) owlog('keydown IGNORED', e.key, 'reason=' + gateReport().blockedBy); }
		return;
	}
	if (dir) {
		e.preventDefault();
		if (!heldKeys.includes(dir)) heldKeys.unshift(dir);
		latchTap(dir);
		owlog('keydown ACCEPTED', e.key, '->', dir, 'held=' + heldKeys.join('|'));
	}
});
addEventListener('keyup', e => {
	if (isShift(e) || actionForKey({ code: e.code, key: e.key }) === 'cancel') {
		runKeys.delete(isShift(e) ? 'shift' : 'x');
		if (!runKeys.size) S.runHeld = false;
	}
	const dir = dirOfKeyUp(e);
	if (dir) {
		const i = heldKeys.indexOf(dir);
		if (i >= 0) heldKeys.splice(i, 1);
		owlog('keyup', e.key, '->', dir, 'held=' + heldKeys.join('|'));
	}
});
// Leaving the tab mid-walk used to leave the arrow HELD: its keyup never
// arrives, so the player kept walking on return. Blur / a hidden tab let go of
// every held direction and the run key (the gamepad core does the same).
const letGoOfKeys = () => { heldKeys.length = 0; S.tapDir = null; S.runHeld = false; runKeys.clear(); };
addEventListener('blur', letGoOfKeys);
document.addEventListener('visibilitychange', () => { if (document.hidden) letGoOfKeys(); });
owlog('listeners attached: keydown/keyup (movement)');

// where you are, so a return visit resumes there (URL params still win)
export const POS_KEY = 'magepunk_pos_v1';
// REPEL steps remaining. Persisted so it survives a reload mid-cave, and read by
// the step handler + encounters.roll. Nothing read the repel items before this.
export const REPEL_KEY = 'magepunk_repel_v1';
export const REPEL_LAST_KEY = 'magepunk_repellast'; // which repel kind was last used, for the wear-off re-offer
S.repelSteps = Math.max(0, parseInt(localStorage.getItem(REPEL_KEY), 10) || 0);
export function setRepel(n) { S.repelSteps = Math.max(0, n | 0); safeSaveStr(REPEL_KEY, String(S.repelSteps)); }
// the gadget key-items (Escape Rope / Itemfinder / Town Map), inert since
// day one. Returns true when the id was one of them (handled or refused).
export function useGadget(id) {
	if (id === 'escaperope') {
		if ((world.current?.map?.map_type || '') !== 'MAP_TYPE_UNDERGROUND' || !lastOutdoor) {
			bagMenu.flash = 'Nothing to escape from here.';
			return true;
		}
		Bag.consume(id);
		bagMenu.open = false;
		// SpecialKabutoChamber: a rope used in the Kabuto chamber opens its hidden
		// wall for the next visit
		if (world.current?.map?.id === 'MAP_RUINS_OF_ALPH_KABUTO_CHAMBER') Story.setFlag('EVENT_WALL_OPENED_IN_KABUTO_CHAMBER');
		dialog.open('You climbed the ESCAPE ROPE\nback to the open air!', () => moveToMap(lastOutdoor.map, lastOutdoor.x, lastOutdoor.y));
		return true;
	}
	if (id === 'itemfinder') {
		const hidden = items.balls.filter(b => b.hidden);
		if (!hidden.length) { sfx('ui_denied'); bagMenu.flash = 'The ITEMFINDER stays silent. Nothing buried here.'; return true; }
		let best = hidden[0], bd = Infinity;
		for (const b of hidden) { const d = Math.abs(b.tx - player.tx) + Math.abs(b.ty - player.ty); if (d < bd) { bd = d; best = b; } }
		const dx = best.tx - player.tx, dy = best.ty - player.ty;
		sfx('notice');
		bagMenu.flash = bd === 0 ? "BEEP BEEP BEEP! It's right under you!"
			: `BEEP! Something is buried to the ${[dy < 0 ? 'north' : dy > 0 ? 'south' : '', dx > 0 ? 'east' : dx < 0 ? 'west' : ''].filter(Boolean).join('-')}${bd <= 6 ? ' — close by!' : '.'}`;
		return true;
	}
	if (id === 'townmap') { bagMenu.open = false; openTownMap(); return true; }
	if (useWateringItem(id)) return true;
	// the AZURE FLUTE at the top of SPEAR PILLAR, the SECRET KEY at the wall it opens: as pressing A there does
	if (KEY_SIGNS[id]) {
		const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
		if (signAt(player.tx + dx, player.ty + dy)?.script === KEY_SIGNS[id]) { bagMenu.open = false; runScriptLabel(KEY_SIGNS[id]); }
		else { sfx('ui_denied'); bagMenu.flash = "This isn't the time to use that!"; }
		return true;
	}
	return false;
}
const KEY_SIGNS = { azureflute: 'SpearPillar_EventScript_SNStairOfLight', rotomkey: 'EternaCity_GalacticBuilding_1F_EventScript_SNBlankWall' };
const signAt = (x, y) => (world.current?.map?.bg_events || []).find(e => e.script && +e.x === x && +e.y === y);   // (HOENN's secret base spots are signs too, with nothing to read)

// ---------- watering the odd tree (WAILMER PAIL / SQUIRTBOTTLE) ----------
// On cartridge the SUDOWOODO is watered from the BAG, in native code, not by a
// script: pokeemerald item_use.c ItemUseOutOfBattle_WailmerPail ->
// TryToWaterSudowoodo (the object one step ahead has OBJ_EVENT_GFX_SUDOWOODO) ->
// ScriptContext_SetupScript(BattleFrontier_OutsideEast_EventScript_WaterSudowoodo),
// else TryToWaterBerryTree, else Dad's "not the time" line. pokecrystal's
// SQUIRTBOTTLE does the same from engine/events/squirtbottle.asm into Route 36's
// exported WateredWeirdTreeScript. The transpiler only ever sees the scripts, so
// the watering label shipped with nothing able to call it and the WAILMER PAIL
// was inert: the Frontier SUDOWOODO could never be cleared, sealing the surf
// channel to ARTISAN CAVE (playtest 2026-10-15). Route 36 still worked only
// because Crystal's TALK script also checks for the SQUIRTBOTTLE.
//   from: start the label at this op (Route 36's .Fight opens with the question
//         its lost yes/no asked; WateredWeirdTreeScript begins one op later)
//   ask:  talking to it with the item in the bag offers to use it (Crystal's
//         talk-script flow, given to the Frontier tree as well)
const WATER_TARGETS = [
	{ item: 'wailmerpail', gfx: 'OBJ_EVENT_GFX_SUDOWOODO', label: 'BattleFrontier_OutsideEast_EventScript_WaterSudowoodo', ask: true },
	{ item: 'wailmerpail', gfx: 'OBJ_EVENT_GFX_SUDOWOODO', label: 'Sn_BattleFrontier_OutsideEast_EventScript_WaterSudowoodo', ask: true },
	{ item: 'squirtbottle', script: 'SudowoodoScript', label: 'SudowoodoScript.Fight', from: 1 },
];
function facedObject() {
	const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
	const fx = player.tx + dx, fy = player.ty + dy;
	return npcs.list.find(n => !n.hidden && (n.covers ? n.covers(fx, fy) : n.tx === fx && n.ty === fy)
		&& elevCompatible(player.elev, Number(n.ev?.elevation) || 0)) || null;
}
export function waterTargetFor(npc, item = null) {
	if (!npc || !npc.ev || npc.hidden) return null;
	return WATER_TARGETS.find(t => (!item || t.item === item)
		&& (t.gfx ? npc.ev.graphics_id === t.gfx : npc.ev.script === t.script)
		&& S.mapScripts?.[t.label]) || null;
}
function waterObject(npc, t) {
	if (!t.from) return runScriptLabel(t.label, npc);
	if (cutscene.blocking) return false;
	S.lastTalkedNpc = npc;
	S.lastScriptLabel = t.label;
	return cutscene.runFrom(S.mapScripts, [{ label: t.label, i: t.from }], cutsceneCtx(npc, t.label), undefined, false);
}
export function useWateringItem(id) {
	if (!WATER_TARGETS.some(t => t.item === id)) return false;
	const npc = facedObject();
	const t = waterTargetFor(npc, id);
	if (t) {
		bagMenu.open = false;
		if (!waterObject(npc, t)) dialog.open('...');
		return true;
	}
	// a berry tree: this port grows berries on a fixed 24h timer (items.js), so
	// there is no yield for the water to raise — but the pail is not ignored
	if (id === 'wailmerpail') {
		const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
		const tree = (items.liveTrees?.() || items.trees || []).find(tr => tr.tx === player.tx + dx && tr.ty === player.ty + dy);
		if (tree) { bagMenu.open = false; dialog.open(`You watered the ${tree.name.toUpperCase()} tree.\n\nIt looks refreshed!`); return true; }
	}
	sfx('ui_denied');
	bagMenu.flash = "This isn't the time to use that!";
	return true;
}
// talking to the tree with the right item in the bag: offer it (X just pokes it)
function offerWatering(npc) {
	const t = waterTargetFor(npc);
	if (!t || !t.ask || Bag.count(t.item) < 1) return false;
	const name = Bag.ITEMS[t.item]?.name || t.item.toUpperCase();
	dialog.open(`It's an odd tree. Its leaves look parched...\nUse the ${name}?\n\nZ = Yes   X = No`, k => {
		if (k === 'x') runScriptLabel(npc.ev.script, npc);
		else if (!waterObject(npc, t)) dialog.open('...');
	});
	return true;
}

// the gen-5 nicety: when a repel runs out and the bag holds another of the same
// kind, offer it on the spot instead of making the player dig through the bag
export function repelWoreOff() {
	const id = localStorage.getItem(REPEL_LAST_KEY);
	const item = id && Bag.ITEMS[id];
	if (!item || item.kind !== 'repel' || Bag.count(id) < 1) {
		hud.textContent = 'REPEL\'s effect wore off...';
		return;
	}
	dialog.open(`REPEL's effect wore off...\nUse another ${item.name}? (${Bag.count(id)} left)\n\nZ = Yes   X = No`, declined => {
		if (declined === 'x') return;
		Bag.consume(id);
		setRepel(item.steps || 100);
		hud.textContent = `${item.name} is working again. (${item.steps} steps)`;
	});
}
// standalone Battle Factory mini-game (?factory=1 from the home page): rentals only,
// no save/party needed — and it must never write over a real overworld save
S.factoryStandalone = false;
export function savePos() {
	if (S.factoryStandalone) return; // the mini-game never persists position
	if (S.visiting) return; // in a friend's world: your own place is the one you left (ow_pvp.js visitWorld)
	if (window.__followTest) return; // the follower-test arena must never become your saved position
	// `back` rides along because a few Crystal maps leave by a -1 "return to
	// where you came from" warp (Pokecenter2F, the dept-store elevators, the Fast
	// Ship). That source lived only in memory, so reloading inside one of them
	// left backWarp() with nothing to go back TO and the exit silently did
	// nothing — you were sealed in. See backWarp's fallback for the second net.
	safeSave(POS_KEY, placeNow());
}
/** Where you stand, as it is saved. (The note above goes for `back`.) */
export function placeNow() {
	return {
		map: world.current.name, x: player.tx, y: player.ty,
		back: world.lastWarpSource || null,
		// where a MAP_DYNAMIC exit leads (Terra Cave's way out): a reload inside
		// must still know it, or the exit falls back to whatever door came last
		dyn: S.dynamicWarp || null,
		sky: S.sky || null,   // the weather you stand in (ow_weather.js)
		// the height you stand at: over a bridge or under it. A place saved without one is older than HOENN's cliffs (engine.js asBefore)
		h: world.asBefore() ? undefined : player.elev,
		tiles: S.tilesAt || null,   // ...and who the rotating tiles have moved (ow_tiles.js)
		castle: castle.kept() || undefined,   // ...and how a castle's battlefield stands, on one (ow_castles.js)
	};
}
// the `msg` right after a script's first trainerbattle: what an already-beaten
// trainer says (the decomp's trainerbattle skips the battle once beaten)
// What talking to a beaten trainer does: the cartridge's `trainerbattle` falls through
// to the script's next line. Usually that is the post-battle `msg`, but every Hoenn
// trainer with a rematch first asks `specialvar VAR_RESULT, ShouldTryRematchBattle`
// (151 scripts), and the gym leaders branch on their TM flag before the line
// (Brawly: `goto_if_unset FLAG_RECEIVED_TM_BULK_UP`). Only a bare `msg` was
// followed, so all of those quoted the roster's battle-end line instead: a beaten
// BRAWLY said "Dude, you've got me beat. I never thought I'd lose here." on every
// talk, which read as a defeat line for a fight that never happened
// (bug:1793134540285). Walk the fall-through: the rematch question answers no
// (rematches come from the VS Seeker re-arm), a flag test is evaluated — taken,
// it names the label to run (the TM a leader still owes); not taken, read on.
// { line } | { label } | null
function postBattleAction(label) {
	const ops = label && S.mapScripts[label];
	if (!Array.isArray(ops)) return null;
	const i = ops.findIndex(o => o.op === 'trainerbattle' || o.op === 'battle2');
	if (i < 0) return null;
	let rematchVar = null;
	for (let j = i + 1; j < ops.length && j < i + 8; j++) {
		const o = ops[j];
		if (o.op === 'special' && o.name === 'ShouldTryRematchBattle') { rematchVar = o.store || 'VAR_RESULT'; continue; }
		if (o.op === 'branch' && rematchVar && o.cond?.var === rematchVar) continue;
		if (o.op === 'branch' && o.kind === 'goto' && o.cond?.flag != null && o.cond.item == null) {
			if (Story.getFlag(o.cond.flag) === !!o.cond.state) return S.mapScripts[o.label] ? { label: o.label } : null;
			continue;
		}
		// (a pair's script goes on elsewhere after the fight)
		if (o.op === 'goto' && ops[i].op === 'battle2') return S.mapScripts[o.label] ? { label: o.label } : null;
		if (o.op === 'msg') {
			// (the line is followed by the story going on: an item handed over, a flag, someone leaving. A beaten trainer whose
			//  script stopped after the battle (a battle resumed after a reload marks the win and ends there) must still do it:
			//  the Rusturf Tunnel grunt kept the DEVON GOODS for good, 2026-11-18 (remytest). Run the rest, from this line on.)
			if (storyFollows(ops, j)) { const k = label + '__afterBattle'; S.mapScripts[k] = ops.slice(j); return { label: k }; }
			const raw = (S.mapStrings && S.mapStrings[o.text]) || null;
			return raw ? { line: Story.normalizeText(raw, cutsceneCtx()) } : null;
		}
		return null;
	}
	return null;
}
// after a beaten trainer's line, is there a story step the script has NOT yet taken (until it ends)? A flag it sets that is
// still clear. Once that step is done the line alone is said, so nothing is handed over twice (34 scripts go on after the
// line: Giovanni, Steven, Sage Li's HM05...; only those whose flag is still clear run).
function storyFollows(ops, from) {
	for (let j = from + 1; j < ops.length; j++) {
		const o = ops[j];
		if (o.op === 'end' || o.op === 'return') return false;
		if (o.op === 'setflag' && o.flag && !Story.getFlag(o.flag)) return true;
	}
	return false;
}
// does this script branch on an EVENT_BEAT_* flag before its first battle? Then
// it handles an already-beaten talk itself (never re-fights)
function guardsOwnBeat(ops) {
	if (!Array.isArray(ops)) return false;
	for (const o of ops) {
		if (o.op === 'trainerbattle' || o.op === 'battle2') return false;
		if (o.op === 'branch' && o.kind === 'goto' && o.cond && /^EVENT_BEAT_/.test(o.cond.flag || '') && o.cond.state === true) return true;
	}
	return false;
}
// A SCRIPTED ball (items.js): run its own script with the ball as the talked-to
// object, so the script's `removeobject VAR_LAST_TALKED` takes it away. A static
// encounter (Aqua Hideout / Power Plant ELECTRODE, New Mauville VOLTORB) is gone
// after the battle whatever the outcome: WON/RAN remove it in the script itself;
// CAUGHT is removed by the decomp's map OnResume, which this port has no hook
// for, and a loss still costs it — so any encounter it starts hides it here too.
function runScriptedBall(sb) {
	if (!S.mapScripts[sb.script]) { console.warn('[items] no script for scripted ball', sb.script); return; }
	const n0 = S.scriptedWildCount || 0;
	if (!runScriptLabel(sb.script, sb)) return;
	const watch = () => {
		if (cutscene.blocking || battle.blocking || dialog.blocking) { requestAnimationFrame(watch); return; }
		if ((S.scriptedWildCount || 0) > n0 && !sb.hidden) {
			sb.hidden = true;
			const f = sb.ev && sb.ev.flag;
			if (f && f !== '0') Story.setFlag(f);
		}
		if (sb.ev && Story.objectHiddenByFlag(sb.ev)) sb.hidden = true;   // (its script set its flag and took nothing away: you have it, it does not lie there still)
	};
	requestAnimationFrame(watch);
}

// the sign at (x, y), read aloud; false when there is none
function readSign(x, y) {
	for (const ev of [...(world.current.map.bg_events || []), ...crystalSignsFor(world.current.name)]) {
		if (+ev.x !== x || +ev.y !== y) continue;
		if (ev.facing && ev.facing !== player.facing) continue;   // Crystal BGEVENT_UP etc.
		if (ev.flag && Story.getFlag(ev.flag) !== !!ev.flagSet) continue;   // Crystal BGEVENT_IFSET / IFNOTSET
		const lab = ev.script && ev.script !== '0x0' ? ev.script : null;
		const scr = lab ? S.mapScripts[lab] : null;
		// THE SCRIPT WINS WHENEVER IT DOES MORE THAN PRINT A LINE.
		//
		// sign_texts.json is a TEXT DUMP: it holds the `msg` a script would have
		// shown. That is a faithful stand-in for a plain sign, and a lie for anything
		// that branches, takes an item or sets a flag. Checking it FIRST — and
		// returning — meant 373 scripted bg_events across the three regions never ran
		// at all: the Abandoned Ship door puzzles, the gym statues, and
		// Route25_SeaCottage_EventScript_Computer, whose Cell Separator sets
		// FLAG_HELPED_BILL_IN_SEA_COTTAGE and is the ONLY source of the S.S. Ticket.
		// Reported as "the PC only ever says 'TELEPORTER is displayed on the PC
		// monitor'" — which is precisely the fallback line the dump captured, served
		// in place of the script that was supposed to decide whether to show it.
		//
		// The other 1038 are genuinely display-only, and keep the cheaper dump.
		if (scr && !scriptIsDisplayOnly(scr)) {
			// These 373 have never executed for a player. If one throws, degrade to
			// the old behaviour rather than eating the A press.
			try {
				runScriptLabel(lab);
				// Some of these are machinery this port has no implementation for, so the
				// script runs and produces nothing at all.
				if (!dialog.blocking && !cutscene.blocking) dialog.open(signTexts[lab] ? Story.normalizeText(signTexts[lab], cutsceneCtx()) : '...');
				return true;
			} catch (e) {
				console.warn('[bg_event] script failed, falling back to its sign text', lab, e);
			}
		}
		if (signTexts[lab]) {
			// same normalizer NPC speech uses, so a sign never shows a raw "#"
			dialog.open(Story.normalizeText(signTexts[lab], cutsceneCtx()));
			return true;
		}
		// A scripted bg_event with no entry in sign_texts.json used to fall
		// straight through and say NOTHING — 381 of them across 84 maps, including
		// every department-store elevator button and every Game Corner machine.
		// The map's own script usually has the label; run it the same way an NPC's
		// script runs, and let runScriptLabel's own fallback handle a dead label
		// (it says "..." rather than freezing).
		if (scr) {
			runScriptLabel(lab);
			if (!dialog.blocking && !cutscene.blocking) dialog.open('...');
			return true;
		}
		// Neither text nor a script label. Say "..." rather than nothing, which is
		// exactly what an NPC with an unresolvable script already does: pressing A
		// must always acknowledge that something is there.
		// runScriptLabel still gets first refusal: it answers labels that have no
		// body of their own — every std radio (KurtsHouseRadio opens the RADIO menu)
		// and Crystal's jumpstd objects — and returns false only for a dead label.
		if (ev.script && ev.script !== '0x0') { if (!runScriptLabel(lab)) dialog.open('...'); return true; }
	}
	return false;
}

// Z in front of something: services, talk-to trainers (incl. gym leaders), signs
let cardMatchAsked = false;   // (TALK after the card-match question: talk as always, without asking again)
export function interact() {
	if (player.moving || trainers.engaging) return;
	// a facing that isn't a direction must not crash Z (it did — live reports)
	const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
	const fx = player.tx + dx, fy = player.ty + dy;
	// another player standing on the faced tile — challenge them or offer a trade
	if (MP_ON) { const who = ghostAt(fx, fy); if (who) { playerMenu.open = true; playerMenu.idx = 0; playerMenu.target = who; return; } }
	// a SCRIPTED ball (an Electrode / Voltorb in disguise, a gift POKeMON, a key
	// item): run its own authored script, with it as the talked-to object
	const sb = items.scriptedAt(fx, fy);
	if (sb) { runScriptedBall(sb); return; }
	// item balls / berry trees / hidden items (facing tile, then standing tile).
	// A PERSON on the faced tile is talked to, not searched under: Emerald hides
	// the Trick House NUGGET on the very tile the Trick Master stands on, and
	// checking items first made the first Z dig it up instead of claiming the
	// puzzle reward (objects come before bg events on cartridge).
	const personFaced = npcs.list.some(n => n.tx === fx && n.ty === fy);
	if (!personFaced && castle.press(fx, fy)) return;   // a wheel, a jar, a bell of a castle's battlefield (ow_castles.js)
	const found = items.interactAt(fx, fy, { skipHidden: personFaced }) || items.interactAt(player.tx, player.ty);
	if (found) { sfx('item_get'); dialog.open(found); return; }
	// field obstacles: point the player at the right HM (used from the party menu)
	const fo = items.fieldObjAt(fx, fy);
	if (fo) {
		dialog.open(obstacleHint(fo.kind));   // (what it is, the move that clears it, and this player's next step)
		return;
	}
	// a static legendary on the faced tile — walk up and challenge it
	// (a map may hold several: UNOVA's two dragons stand side by side)
	const leg = legendariesHere().find(l => l.x === fx && l.y === fy);
	if (leg) { startLegendaryBattle(leg); return; }
	// a Silph Co shutter with no CARD KEY in the bag
	if (silphDoorAt(fx, fy) && !Bag.count('cardkey')) {
		dialog.open('A heavy security shutter bars the way.\nThe card reader blinks RED.\n\nIt wants a CARD KEY.');
		return;
	}
	// a SECRET BASE spot in the rock/tree/shrub face (Emerald's behaviors survive
	// in the layouts, so all ~70 real spots work), or decorating inside your own
	{
		const bb = world.behaviorAt(fx, fy);
		if (bb >= 0x90 && bb <= 0x9D && !signAt(fx, fy)) { secretSpotInteract(fx, fy, bb); return; }
	}
	// a HILL GUARD blocking a Trainer Hill floor
	{
		const hg = hillGuardAt(fx, fy);
		if (hg) { startHillBattle(hg.key, hg.i); return; }
	}
	if (baseDecoInteract(fx, fy)) return;
	// MT. PYRE's old couple keep the Primal ORBS for Hoenn's Champion (ow_mega.js)
	if (megaNpcTalk(fx, fy)) return;
	// a service desk is talked to ACROSS ITS COUNTER the same way as the NPC below
	// (the Trainer Hill attendant at (11,6) sits behind (10,6); with the zone only
	// answering its own tiles, sign-up could never be reached — playtest 2026-10-08)
	let svc = services.kindAt(fx, fy)
		|| (world.behaviorAt(fx, fy) === MB_COUNTER ? services.kindAt(fx + dx, fy + dy) : null);
	// the harbors' ferry answers on EVERY tile (the dockside, the attendant); it must
	// not swallow the harbor's other people — Captain Stern's SCANNER trade at Slateport
	// never ran (playtest 2026-10-08). Facing anyone whose script isn't a ferry hand's,
	// their own script runs instead.
	// FRLG/Emerald open the storage PC from the metatile itself (MB_PC 0x83 in both:
	// field_control_avatar.c -> EventScript_PC), not from a fixed tile — Emerald's
	// Centers put the machine at (10,1), where the FR_CENTERS zone at (12,2) never
	// answered (Pacifidlog/Slateport, playtest 2026-10-12). A bg_event on the tile
	// (a bedroom PC, a secret base's) wins, as the decomp checks those first.
	if (!svc && !world.current?.map?._crystal_tileset && world.behaviorAt(fx, fy) === MB_PC
		&& !(world.current?.map?.bg_events || []).some(b => b.x === fx && b.y === fy)) svc = 'pc';
	if (svc === 'ferry') {
		// (somebody with nothing to say, script 0x0, answers for nobody: Slateport's ARCHIE stands on the attendant's own
		// tile, and the list's order is the order the pictures came in)
		const who = npcs.list.find(n => n.ev?.script && n.ev.script !== '0x0' && (n.covers ? n.covers(fx, fy) : n.tx === fx && n.ty === fy));
		if (who && who.ev?.script && !/Ferry|Gangway|Sailor/i.test(who.ev.script)) svc = null;
		// OLIVINE PORT is Crystal's own harbor: its sailors ARE the S.S. AQUA's crew,
		// with the decomp's boarding script (ticket check, the trip). The ferry's
		// "a sailor is a ferry hand" rule swallowed them, so a ticket holder only ever
		// got the generic FERRY menu (playtest 2026-10-13). On a Crystal map a faced
		// object whose script is loaded runs it; the dockside still offers the ferry.
		else if (who && who.ev?.script && world.current?.map?._crystal_tileset && S.mapScripts?.[who.ev.script]) svc = null;
	}
	if (svc === 'nurse') {
		dialog.open('Welcome to the POKEMON CENTER!\n\nWe restored your POKEMON\nto full health. See you again!', () => { sfx('heal'); healParty(S.party); noteHealPoint(); });
		return;
	}
	if (svc === 'pc') { sfx('pc_on'); pcMenu.open = true; pcMenu.side = 0; pcMenu.idx = 0; return; }
	if (svc === 'shop') {
		// (the clerk faced: its own goods from its decomp list, overworld/mart_extras.js, beside the standard stock)
		const clerk = npcs.list.find(n => (n.covers ? n.covers(fx, fy) : n.tx === fx && n.ty === fy));
		shopMenu.open = true; shopMenu.idx = 0; shopMenu.mode = 'buy'; shopMenu.flash = null; shopMenu.fromScript = false; shopMenu.only = null; shopMenu.prices = null;
		shopMenu.extra = (clerk && clerk.ev && MART_EXTRAS[clerk.ev.script]) || [];
		return;
	}
	if (svc === 'ferry') {
		const cap = captainAt(world.current.map.id);
		if (cap?.script && S.mapScripts?.[cap.script]) { runScriptLabel(cap.script); return; }   // (a captain with words of their own)
		ferryMenu.list = null; ferryMenu.open = true; ferryMenu.idx = 0; return;
	}
	if (svc === 'bugcontest') { bugOfficerTalk(); return; }
	if (svc === 'bikeshop') { bikeShopTalk(); return; }
	if (svc === 'dollcounter') { dollCounterTalk(); return; }
	if (svc === 'museumpaint') { museumPaintTalk(fx, fy); return; }
	if (svc === 'museumcurator') { museumCuratorTalk(); return; }
	if (svc === 'ruinsword') { ruinsWordTalk(); return; }
	if (svc === 'fossilroot') { fossilPick('root'); return; }
	if (svc === 'fossilclaw') { fossilPick('claw'); return; }
	if (svc === 'fossilunder') { fossilUnderpassTalk(); return; }
	if (svc === 'fossilmaniac') { fossilManiacTalk(); return; }
	if (svc === 'generator') { generatorTalk(); return; }
	if (svc === 'trainerhill') { hillReceptionTalk(); return; }
	if (svc === 'hillprize') { hillPrizeTalk(); return; }
	if (svc === 'hillelevator') {
		dialog.open('ATTENDANT: Riding down to the entrance!\n\nZ = Ride   X = Stay', d => { if (d !== 'x') warpTo('MAP_TRAINER_HILL_ENTRANCE', '2'); });
		return;
	}
	if (svc === 'shoalspot') { shoalDig(); return; }
	if (svc === 'shoalhermit') { shoalHermitTalk(); return; }
	// KURT IS A STORY NPC BEFORE HE IS A SERVICE.
	//
	// The services.js 'kurt' zone covers Kurt1's tile (3,2) with no gating, so the
	// native apricorn counter answered every A press and his map script never ran.
	// Kurt1 is the beat that sets EVENT_AZALEA_TOWN_SLOWPOKETAIL_ROCKET and walks
	// him out of the house — so the Slowpoke Well guard never left, and Azalea,
	// the well, the Lure Ball and Bugsy's gym chain were all unreachable. Reported
	// with a call stack showing kurtTalk() reached straight from interact(), with
	// runScriptLabel never called.
	//
	// Kurt1 itself branches on EVENT_KURT_GAVE_YOU_LURE_BALL before anything else,
	// which is precisely where the counter should take over — so gate on the same
	// flag and let the script own him until then. Checked per press rather than at
	// map load, so the counter works the moment he hands the ball over.
	//
	// This is deliberately narrow. An audit of every service zone found 93 sitting
	// on an NPC with a real script, and all but Kurt are the port's own native
	// implementations (nurses, marts, the contest lobby, the Trick House) where
	// shadowing the script is the whole point. Kurt is the only one whose script
	// carries a story beat: setflag + move + hideobj.
	//
	// ...and the counter steps aside again for the GS BALL (Crystal's Celebi lead-in).
	// Kurt1's .GotLureBall reaches .CanGiveGSBallToKurt once EVENT_CAN_GIVE_GS_BALL_TO_KURT
	// is set (the Goldenrod POKeMON CENTER gave you the ball), and it is his script
	// that takes the ball, sets the daily ENGINE_KURT_MAKING_BALLS, and the next day
	// sends him running to ILEX FOREST. Kurt2 (at his workbench while he makes it)
	// says "I'm checking it now". kurtGSBallDue() is that branch's own test; with no
	// GS BALL business the counter answers exactly as before.
	if (svc === 'kurt' && Story.getFlag('EVENT_KURT_GAVE_YOU_LURE_BALL') && !kurtGSBallDue()) { kurtTalk(); return; }
	if (svc === 'trickmaster') { trickMasterTalk(); return; }
	if (svc === 'trickscroll') { trickScrollFind(); return; }
	if (svc === 'trickend') { trickEndTalk(); return; }
	if (svc === 'contest') {
		if (!S.party.length) { dialog.open('You need a POKeMON to enter a Contest!'); return; }
		// LilycoveCity_ContestLobby_EventScript_ContestReceptionist (contest_ui.js)
		contestReception();
		return;
	}
	if (svc === 'gamecorner') {
		const openHub = () => { gcMenu.open = true; gcMenu.mode = 'hub'; gcMenu.idx = 0; gcMenu.flash = null; };
		if (!Bag.count('coincase')) {
			Bag.addItem('coincase'); syncBikeFlags();   // (CELADON's machines and clerks ask the flag)
			dialog.open('Welcome to the GAME CORNER!\n\nFirst visit? Here — a COIN CASE,\non the house!', openHub);
		} else openHub();
		return;
	}
	// arcade boxes: Route 1 launches PokéChess; Pallet Town's launches Pair of Pears;
	// the Celadon Game Corner's MICATRO cabinet launches /micatro/; the Pewter Museum's
	// MICASURVIVOR cabinet launches /micasurvivor/ (its back link returns here)
	const arc = arcade.kindAt(fx, fy);
	if (arc === 'pokechess') {
		dialog.open('Do you want to play\nPOKéCHESS?', (k) => {
			if (k !== 'x') { saveParty(S.party); savePos(); location.href = 'pokechess.html' + (MP_ON ? '?mp=1' : ''); }
		});
		return;
	}
	if (arc === 'pears') {
		dialog.open('Do you want to play a\nPAIR OF PEARS?', (k) => {
			if (k !== 'x') { saveParty(S.party); savePos(); location.href = '/pairofpears/?direct=1'; }
		});
		return;
	}
	if (arc === 'micatro') {
		dialog.open("It's a MICATRO cabinet!\nPlay?", (k) => {
			if (k !== 'x') { saveParty(S.party); savePos(); location.href = '/micatro/?direct=1'; }
		});
		return;
	}
	if (arc === 'pocket') {
		dialog.open('A card table for\nPOCKET ENHANCED! Play?', (k) => {
			if (k !== 'x') { saveParty(S.party); savePos(); location.href = '/pocketenhanced/?direct=1'; }
		});
		return;
	}
	if (arc === 'micasurvivor') {
		dialog.open("It's a MICASURVIVOR cabinet!\nPlay?", (k) => {
			if (k !== 'x') { saveParty(S.party); savePos(); location.href = '/micasurvivor/?direct=1'; }
		});
		return;
	}
	// BATTLE FRONTIER reception counter — start that facility's challenge
	const lobby = FACILITY_LOBBIES[world.current.map.id];
	if (lobby && !frontier.active && lobby.tiles.some(([x, y]) => x === fx && y === fy)) {
		const id = counterHolds(lobby, fx, fy), cfg = Frontier.FACILITIES[id];
		if (!cfg) { dialog.open('This counter is for LINK MULTI BATTLES, four trainers joined by link cables. It is closed.\n\nThe counter to the left has MULTI BATTLES with a partner from the TOWER.'); return; }
		dialog.open(`Welcome to the ${cfg.name}!\n\n${cfg.about ? cfg.about + '\n\n' : ''}Battle for BP — you have ${Frontier.getBP()} BP.\n\nTake the challenge?   Z = Yes   X = No`, declined => {
			if (declined !== 'x') startFacility(id);
		});
		return;
	}
	if (lobby && !frontier.active && lobby.bp && lobby.bp.some(([x, y]) => x === fx && y === fy)) {
		dialog.open(`BP EXCHANGE\n\nWelcome! You have ${Frontier.getBP()} BP to spend.\n\nZ = Shop   X = Leave`, declined => {
			if (declined !== 'x') openBpShop(null);
		});
		return;
	}
	// inter-region PORTAL pad — open the destination menu (fly to another region's
	// same-tier gym town). Also try the tile the player stands on (pads render beside
	// the PC, so you'll usually be facing or on one).
	const portal = portals.at(fx, fy) || portals.at(player.tx, player.ty);
	if (portal) { portalMenu.open = true; portalMenu.idx = 0; portalMenu.dests = portal.dests; portalMenu.town = null; return; }
	// authentic progression obstacle: a giver hands over its key item; a blocker
	// (guard / SNORLAX / grunt) turns you back with its themed line
	if (blockers.giverAt(fx, fy)) { const m = blockers.grantAt(fx, fy); if (m) dialog.open(m); return; }
	const blk = blockers.kindAt(fx, fy);
	if (blk) { dialog.open(blockers.messageAt(fx, fy)); return; }
	// SINNOH: the person who walks with you
	const pal = partnerNow();
	if (pal && !player.surfing && personAt(fx, fy)) {
		facePerson();
		if (!pal.script || !runScriptLabel(pal.script)) dialog.open(`${pal.name}: I'm right behind you!`);
		return;
	}
	// water's edge: SURF carries you across (used from the party menu)
	if (!player.surfing && tooFast(world, fx, fy)) { dialog.open('The current is much too fast to SURF here!'); return; }
	if (!player.surfing && world.isSurfable(fx, fy)) {
		dialog.open(pal ? `The water is a deep blue...\n\nYou can't leave ${pal.name} behind!` : 'The water is a deep blue...\n\nSURF would carry you across.');
		return;
	}
	const t = trainers.trainerAt(fx, fy, player.elev);
	if (t) {
		if (trainers.isDefeated(t)) {
			// a beaten Gym Leader whose badge is earned: a card match first, if wanted (TALK: all of the below, as always)
			const talkAgain = () => { cardMatchAsked = true; try { interact(); } finally { cardMatchAsked = false; } };
			if (!cardMatchAsked && offerCardMatch(t.ev.script, talkAgain)) return;
			// a beaten trainer of a card-playing class (a Cooltrainer, a Super Nerd...): a card match first, if wanted
			if (!cardMatchAsked) { const roster = trainers.data && trainers.data.rosters ? trainers.data.rosters[t.ev.script] : null; if (roster && roster.class) { let b = null; try { b = trainers.buildBattle(t, battle.data); } catch (e) { b = null; } if (b && offerRouteMatch(roster.class, (b.info.displayName || '').replace(/ \(rematch\)$/, ''), b.party, talkAgain)) return; } }
			// a beaten Hoenn/Kanto PHONE trainer: register, rematch, or their line
			if (phoneTalkDefeated(t)) return;
			// UNOVA writes what is said after the battle under a label of its own
			const after = t.ev.script + '.__after';
			if (S.mapScripts[after] && runScriptLabel(after, t)) return;
			// a Crystal trainer header's loaded script IS its after-battle
			// continuation (Olivia's line, Dana's phone number and rematch): run it
			const hdr = crystalTrainerHeader(world, t.ev.script);
			if (hdr && S.mapScripts[t.ev.script] && runScriptLabel(t.ev.script, t)) return;
			// a Crystal LEADER's full script checks its own beat event before the
			// battle (`checkevent EVENT_BEAT_JASMINE / iftrue .FightDone`): talking
			// again is how the TM is collected, so run it rather than quote the
			// roster (2026-10-02: Jasmine's TM23 IRON TAIL could never be had)
			if (guardsOwnBeat(S.mapScripts[t.ev.script]) && runScriptLabel(t.ev.script, t)) return;
			// Emerald/FireRed: an already-beaten trainer's `trainerbattle` skips to
			// the next line, which is their post-battle line (Jeff: "...")
			const post = postBattleAction(t.ev.script);
			if (post?.line) { dialog.open(post.line); return; }
			if (post?.label && runScriptLabel(post.label, t)) return;
			const { info } = trainers.buildBattle(t, battle.data);
			dialog.open(info.defeatText);
		} else {
			trainers.talkTo(t, player.facing);
		}
		return;
	}
	if (readSign(fx, fy)) return;
	// a Safari Zone POKeBLOCK FEEDER (MB_POKEBLOCK_FEEDER, field_control_avatar.c):
	// EventScript_PokeBlockFeeder (pokeblock_data.json) places or reports the block
	if (world.behaviorAt(fx, fy) === MB_POKEBLOCK_FEEDER && safariZoneOf(world.current.map.id)
		&& runScriptLabel('EventScript_PokeBlockFeeder')) return;
	// face-to-face NPC: have them turn toward the player
	// ACROSS A COUNTER: with nobody on the faced tile and that tile a counter
	// (MB_COUNTER, 0x80 in both FRLG and Emerald), the GBA talks to whoever stands
	// one tile beyond (field_control_avatar.c). Without it the Celadon store
	// clerks behind their counters could not be spoken to at all.
	// only someone at a compatible elevation (not under the bridge you stand on)
	const atElev = n => elevCompatible(player.elev, Number(n.ev?.elevation) || 0);
	// ...and never one a script or its hide flag took away (removeobject, ow_objsync):
	// it isn't drawn and doesn't block, so it must not answer either
	const npc = npcs.list.find(n => !n.hidden && (n.covers ? n.covers(fx, fy) : n.tx === fx && n.ty === fy) && atElev(n))
		|| (world.behaviorAt(fx, fy) === MB_COUNTER ? npcs.list.find(n => !n.hidden && n.tx === fx + dx && n.ty === fy + dy) : null);
	if (npc) {
		npc.facing = { up: 'down', down: 'up', left: 'right', right: 'left' }[player.facing] || npc.facing;
		// single-purpose service buildings: talking to the attendant runs it
		const mid = world.current.map.id;
		if (DAYCARE_MAPS.has(mid)) {
			// Crystal's Day-Care Man gives the ODD EGG the first time you talk to him;
			// the native service used to swallow that conversation, so it never came
			if (npc.ev?.script === 'DayCareManScript_Inside' && !Story.getFlag('EVENT_GOT_ODD_EGG')
				&& runScriptLabel(npc.ev.script, npc)) return;
			openDaycare(); return;
		}
		if (NAMERATER_MAPS.has(mid)) { openNameRater(); return; }
		// SINNOH puts these attendants in rooms they share with other people (the Name Rater is in an Eterna flat),
		// and gives them Hoenn's script names, which live in Hoenn maps Sinnoh does not have: so the person, not
		// the room, is the service
		if (/^MAP_SINNOH_/.test(mid)) {
			const sc = npc.ev?.script || '';
			if (/_EventScript_Daycare(Woman|Man)$/.test(sc)) { openDaycare(); return; }
			if (/_EventScript_NameRater$/.test(sc)) { openNameRater(); return; }
			if (/_EventScript_SNMove(Relearner|Deleter)$/.test(sc)) { openMoveShop(); return; }
		}
		if (DELETER_MAPS.has(mid)) { openMoveShop(); return; }
		// MOM heals the party in all three games — the op that does it never
		// survived the transpile, so she chatted without tucking anyone in.
		// (During the intro her original script still runs its story beats.)
		if (npc.ev && MOM_SCRIPTS.has(npc.ev.script) && Story.getFlag('intro_done')) { momTalk(); return; }
		// the odd tree, with its WAILMER PAIL in the bag: offer to water it
		if (offerWatering(npc)) return;
		// someone in a Pokémon Center who collects Pocket Enhanced cards: GIVE IT / TALK (ow_cardrequest.js)
		if (!cardMatchAsked && offerCardRequest(npc, () => { cardMatchAsked = true; try { interact(); } finally { cardMatchAsked = false; } })) return;
		// ported story script for this NPC (dialogue/movement/flags)
		if (npc.ev && npc.ev.script && runScriptLabel(npc.ev.script, npc)) return;
	}
	// nothing there answers: the sign on the tile you stand on (KALOS has many: a view, a floor plate, a shelf read from the tile before it).
	// Only past SINNOH: the older regions' signs were made to be faced.
	if (!npc && Badges.isExtraRegion(Badges.regionOfMap(world.current.map.id))) readSign(player.tx, player.ty);
}
