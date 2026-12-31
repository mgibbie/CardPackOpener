// ow_music.js — background music (the per-map BGM table, region/time/battle/event overrides, the BGM tick), plus the service-counter menus that followed it in main.js: DAY CARE, NAME RATER, move deleter, the multi-battle party picker, the town map and the options keys.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as Badges from './badges.js';
import * as Clock from './clock.js';
import { Contest } from './contest.js';
import * as Daycare from './daycare.js';
import { getJSON } from './engine.js';
import * as Story from './events.js';
import * as Fly from './flydata.js';
import { battle, cutscene, dialog, player, world } from './ow_core.js';
import { KEYBIND_KEY, KEY_ACTIONS } from './ow_keybinds.js';
import { levelCapNow, playerRegion } from './ow_progression.js';
import { restoreBackup, runSaveAction } from './ow_saves.js';
import { S } from './ow_state.js';
import { contestMenu } from './ow_venues.js';
import { blender } from './minigames/blender/blender.js';
import { safeSave } from './safestore.js';
import * as Settings from './settings.js';
import { bgm, sfx, syncBgmVolume } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { OPTION_ACTIONS, OPTION_KEYS, optionsMenu, townMap } from './ow_menustate.js';
import { creditsKey } from './ow_credits.js';
import { flyTo, hasFlyPoint } from './ow_transitions.js';
import { PAD_ROWS, padSettingPick } from './ow_gamepad.js';
import { BATTLE_THEMES, EVENT_THEMES } from './bgm_themes.js';
import { pick } from '../site/audioswap.js';   // the owner's audio swaps


// ---------- background music ----------
// music_map.json: mapId -> bgm file key (tools/gen_bgm.mjs — the accurate
// per-map songs from Crystal/FireRed/Emerald). Loaded lazily; until it lands
// the world is simply quiet, exactly as it was before music existed.
//
// On top of the map track sit the OVERRIDES, watched every frame by bgmTick:
// battles pick the source game's battle theme (wild/trainer/gym/evil/rival/
// champion/legendary — Crystal even keeps its separate KANTO set for JohKanto
// and its night-wild variant), and surfing/biking play the field themes.
// When an override ends, the map track restarts from the top — exactly what
// the cartridges do.
export let musicMap = null;
// which game's soundtrack governs here: the map's own track says; a map with
// no music falls back to the region
export function bgmGame() {
	// (a Sinnoh map is Sinnoh's whatever its track: its marts, caves and gyms play FireRed's and Emerald's. The regions past
	// it borrow every track they have from the others, so their fights are Sinnoh's too: tools/gen_unova_bgm.mjs)
	const id = world.current?.map?.id || '';
	if (/^MAP_SINNOH_/.test(id) || Badges.isExtraRegion(Badges.regionOfMap(id))) return 'sinnoh';
	const k = musicMap?.[world.current?.map?.id];
	if (k) return k.split('_')[0];
	const r = playerRegion();
	return r === 'KANTO' ? 'firered' : r === 'HOENN' ? 'emerald' : 'crystal';
}
// the role a battle's music plays (a key of BATTLE_THEMES[game]); the owner's audio swaps are per soundtrack and role
export function battleThemeKey(a) {
	const g = BATTLE_THEMES[bgmGame()] ? bgmGame() : 'crystal', role = battleThemeRole(a);
	return pick('ow.theme', g + '.' + role, BATTLE_THEMES[g][role]);
}
export function battleThemeRole(a) {
	const T = BATTLE_THEMES[bgmGame()] || BATTLE_THEMES.crystal;
	const jk = bgmGame() === 'crystal' && (world.current?.map?.id || '').startsWith('MAP_JOHKANTO');
	if (!a.isTrainer) {
		if (battle.themeHint === 'regi') return 'regi';
		if (battle.themeHint === 'legendary') return 'legendary';
		if (jk) return 'kantoWild';
		if (T.wildNight && Clock.phase() === 'night') return 'wildNight';
		return 'wild';
	}
	const n = a.info?.displayName || '';
	if (/Champion/i.test(n)) return 'champion';
	if (/Elite Four/i.test(n)) return 'elite';
	if (/Aqua Leader|Magma Leader|Giovanni|Galactic Boss|Plasma Sage/i.test(n)) return 'evilboss';
	if (/Rocket|Team Aqua|Team Magma|Aqua |Magma |Grunt|Galactic/i.test(n)) return 'evil';
	if (/Rival/i.test(n)) return 'rival';
	if (/^(Gym )?Leader\b/i.test(n)) return jk ? 'kantoGym' : 'gym';
	return jk ? 'kantoTrainer' : 'trainer';
}
let bgmWant = null;
export function bgmTick() {
	if (!musicMap) return;
	askAgain();
	let want;
	if (battle.blocking) {
		const a = battle.active;
		if (!a) return;                        // sprites still loading — hold the current track
		want = battleThemeKey(a);
	} else {
		battle.themeHint = null;               // any finished battle clears its hint
		const g = bgmGame(), T = BATTLE_THEMES[g], id = world.current?.map?.id;
		if (S.sceneTune && S.sceneTune.map !== id) S.sceneTune = null;   // a scene's own tune stays on its map (events.js `music`)
		want = S.sceneTune ? S.sceneTune.id
			: blender.open && blender.music ? pick('ow.event', 'blender', EVENT_THEMES.blender)   // the BERRY BLENDER spins to MUS_CYCLING
			: (contestMenu.open && contestMenu.st) ? pick('ow.event', 'contest', EVENT_THEMES.contest) // the stage theme carries the appeal round
			: S.radioTune ? S.radioTune                // a tuned-in radio takes over the room's music
			: player.surfing ? (T ? pick('ow.theme', g + '.surf', T.surf) : undefined)
			: player.biking ? (T ? pick('ow.theme', g + '.bike', T.bike) : undefined)
			: pick('ow.map', id, musicMap[id] || null);
	}
	// (the owner's audio swaps, site/audioswap.js: the place first — above — then the track wherever it plays)
	if (want) want = pick('ow.bgm', want, want);
	if (want !== bgmWant) { bgmWant = want; bgm(want); }
}
export function syncMapBgm() { bgmTick(); }
const loadMusic = (again = '') => getJSON('data/music_map.json' + again).then(m => { musicMap = m || {}; syncMapBgm(); }).catch(() => { musicMap ||= {}; });
// The table this browser kept may be a day old, and the region you stand in newer than that: no place past SINNOH had its
// music until the next day. A place there with no row has the table asked for again, once.
let asked = false;
function askAgain() {
	const id = world.current?.map?.id;
	if (asked || !id || id in musicMap || !Badges.isExtraRegion(Badges.regionOfMap(id))) return;
	asked = true; loadMusic(`?r=${Date.now()}`);
}
loadMusic();
getJSON('data/contest.json').then(d => Contest.init(d)).catch(() => Contest.init(null));

export function optionsKey(k) {
	const om = optionsMenu;
	if (om.mode === 'controls') {
		if (om.capture) return; // the raw keydown listener owns the capture
		// a controller-button capture: only Esc/X (the keyboard) cancels it
		if (om.padCapture) { if (k === 'x' || k === 'Escape') { om.padCapture = null; om.flash = 'Cancelled.'; } return; }
		// keys, RESET ALL, the controller rows (layout, rumble, buttons, reset), BACK
		const padRows = 2 + PAD_ROWS.length + 1;
		const rows = KEY_ACTIONS.length + 1 + padRows + 1;
		if (k === 'ArrowUp') om.idx = (om.idx + rows - 1) % rows;
		if (k === 'ArrowDown') om.idx = (om.idx + 1) % rows;
		if (k === 'x' || k === 'Escape') { om.mode = 'main'; om.idx = OPTION_KEYS.length + 3; om.flash = null; return; }
		if (k !== 'z' && k !== 'Enter') return;
		if (om.idx === KEY_ACTIONS.length) { // RESET ALL
			S.keyBinds = {}; safeSave(KEYBIND_KEY, S.keyBinds);
			om.flash = 'Every key is back to its default.';
			sfx('ui_select');
			return;
		}
		const j = om.idx - (KEY_ACTIONS.length + 1);
		if (j >= 0 && j < padRows) { om.flash = padSettingPick(j); sfx('ui_select'); return; }
		if (om.idx > KEY_ACTIONS.length) { om.mode = 'main'; om.idx = OPTION_KEYS.length + 3; om.flash = null; return; }
		om.capture = KEY_ACTIONS[om.idx].id;
		om.flash = null;
		return;
	}
	if (om.mode === 'backups') {
		const rows = (om.list || []).length + 1; // + BACK
		if (k === 'ArrowUp') om.idx = (om.idx + rows - 1) % rows;
		if (k === 'ArrowDown') om.idx = (om.idx + 1) % rows;
		if (k === 'x' || k === 'Escape') { om.mode = 'main'; om.idx = 0; om.flash = null; }
		if (k === 'z' || k === 'Enter') {
			if (om.idx >= (om.list || []).length) { om.mode = 'main'; om.idx = 0; om.flash = null; }
			else restoreBackup(om.list[om.idx]);
		}
		return;
	}
	if (om.mode === 'credits') { creditsKey(om, k, OPTION_KEYS.length + OPTION_ACTIONS.findIndex(a => a.id === 'credits')); return; }
	const total = OPTION_KEYS.length + OPTION_ACTIONS.length;
	if (k === 'ArrowUp') om.idx = (om.idx + total - 1) % total;
	if (k === 'ArrowDown') om.idx = (om.idx + 1) % total;
	const act = OPTION_ACTIONS[om.idx - OPTION_KEYS.length];
	if (act) {
		if (k === 'z' || k === 'Enter') runSaveAction(act.id);
	} else {
		if (k === 'ArrowLeft') { Settings.cycle(OPTION_KEYS[om.idx], -1); syncBgmVolume(); }
		if (k === 'ArrowRight' || k === 'z' || k === 'Enter') { Settings.cycle(OPTION_KEYS[om.idx], 1); syncBgmVolume(); }
	}
	if (k === 'x' || k === 'Escape') { om.open = false; om.flash = null; }
}
export const daycareMenu = { open: false, mode: 'main', idx: 0, flash: null };
// in-game NPC trade: the offer, then a party picker (see trades.js)
export const tradeMenu = { open: false, trade: null, idx: 0, flash: null, talker: null };
export const nameRater = { open: false, idx: 0 };
// ChooseHalfPartyForBattle: pick up to 3 for a multi battle, in order
export const halfParty = { open: false, idx: 0, picked: [], flash: null };
// "Which POKeMON?": the party picker of everyone who asks for one (ow_partypick.js)
export const partyPick = { open: false, idx: 0, title: '', prompt: '', list: '', notes: [], onPick: null };
export const moveShop = { open: false, mode: 'main', idx: 0, mon: null, list: null, flash: null };

export function openDaycare() { daycareMenu.open = true; daycareMenu.mode = 'main'; daycareMenu.idx = 0; daycareMenu.flash = null; }
export function openNameRater() { nameRater.open = true; nameRater.idx = 0; }
// Runs UNDER the paused script (the special returns 'wait'); VAR_RESULT is 1 on
// confirm, 0 on cancel — the script loops back to its prompt on 0.
export const halfPartyNeed = () => Math.min(3, (S.party || []).filter(m => m.curHP > 0).length);
export function openHalfParty() {
	if (!halfPartyNeed()) { Story.setVar('VAR_RESULT', 0); return; }
	Object.assign(halfParty, { open: true, idx: 0, picked: [], flash: null });
	return 'wait';
}
function closeHalfParty(ok) {
	halfParty.open = false;
	Story.setVar('VAR_RESULT', ok ? 1 : 0);
	if (!ok) halfParty.picked = [];
	cutscene.resume();
}
export function halfPartyKey(k) {
	const n = S.party.length + 1;   // the mons, then BATTLE
	if (k === 'ArrowUp') halfParty.idx = (halfParty.idx + n - 1) % n;
	if (k === 'ArrowDown') halfParty.idx = (halfParty.idx + 1) % n;
	if (k === 'x' || k === 'Escape') { closeHalfParty(false); return; }
	if (k !== 'z' && k !== 'Enter') return;
	if (halfParty.idx === S.party.length) {
		const need = halfPartyNeed();
		if (halfParty.picked.length === need) closeHalfParty(true);
		else halfParty.flash = `Choose ${need} POKeMON.`;
		return;
	}
	const i = halfParty.idx, mon = S.party[i];
	const at = halfParty.picked.indexOf(i);
	if (at >= 0) { halfParty.picked.splice(at, 1); halfParty.flash = null; return; }
	if (!mon || mon.curHP <= 0) { halfParty.flash = `${mon?.name || 'It'} can't battle.`; return; }
	if (halfParty.picked.length >= halfPartyNeed()) { halfParty.flash = 'Three are already chosen.'; return; }
	halfParty.picked.push(i);
	halfParty.flash = null;
	if (halfParty.picked.length === halfPartyNeed()) halfParty.idx = S.party.length;   // hop to BATTLE
}
export function openMoveShop() { moveShop.open = true; moveShop.mode = 'main'; moveShop.idx = 0; moveShop.mon = null; moveShop.flash = null; }

// open the Town Map to the region of the current map (or the first visited one)
export function openTownMap() {
	townMap.open = true;
	townMap.idx = 0;
	townMap.flash = null;
	townMap.viewOnly = false;   // the player's-room TOWN MAP poster sets it: look, don't fly
	const here = world.current?.map?.id;
	// the page of the region you are IN: a route, a cave or a house is no fly point, and used to open Kanto's
	// page wherever you stood
	const reg = Fly.regionPage(here, localStorage.getItem('magepunk_region'));
	townMap.region = Math.max(0, Fly.REGION_ORDER.indexOf(reg));
	// select the current town if we're standing on one
	const towns = Fly.FLY[Fly.REGION_ORDER[townMap.region]];
	const at = towns.findIndex(t => t.map === here);
	if (at >= 0) townMap.idx = at;
}

export function townKey(k) {
	const region = Fly.REGION_ORDER[townMap.region];
	const towns = Fly.FLY[region];
	if (k === 'ArrowLeft') { townMap.region = (townMap.region + Fly.REGION_ORDER.length - 1) % Fly.REGION_ORDER.length; townMap.idx = 0; return; }
	if (k === 'ArrowRight') { townMap.region = (townMap.region + 1) % Fly.REGION_ORDER.length; townMap.idx = 0; return; }
	if (k === 'ArrowUp') { townMap.idx = (townMap.idx + towns.length - 1) % towns.length; return; }
	if (k === 'ArrowDown') { townMap.idx = (townMap.idx + 1) % towns.length; return; }
	if (k === 'x' || k === 'Escape') { townMap.open = false; return; }
	if ((k === 'z' || k === 'Enter') && townMap.viewOnly) { townMap.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		const t = towns[townMap.idx];
		if (!hasFlyPoint(t.map)) { townMap.flash = "You haven't visited there yet."; return; }
		if (world.current?.map?.id === t.map) { townMap.flash = "You're already here!"; return; }
		townMap.open = false;
		dialog.open(`Fly to ${t.name}?\nZ = Yes    X = No`, (declined) => {
			if (declined !== 'x') flyTo(t.map, t.x, t.y);
		});
	}
}

// ---- daycare ----
// dynamic action list for the daycare front desk
export function daycareOptions() {
	const st = Daycare.get();
	const opts = [];
	st.slots.forEach((m, i) => {
		if (m) {
			const info = Daycare.withdrawInfo(i, battle.data, levelCapNow());
			// say when the cap, not the Day Care, is what stopped them growing
			const capNote = info.capped ? ' — LEVEL CAP' : '';
			opts.push({ label: `Take back ${m.name} (Lv${info.from}→${info.to}, $${info.cost})${capNote}`, act: 'withdraw', slot: i });
		}
	});
	if (Daycare.hasReadyEgg()) opts.push({ label: 'Collect the EGG!', act: 'egg' });
	if (Daycare.canDeposit() && S.party.length > 1) opts.push({ label: 'Leave a POKeMON', act: 'deposit' });
	opts.push({ label: 'See you later', act: 'leave' });
	return opts;
}
