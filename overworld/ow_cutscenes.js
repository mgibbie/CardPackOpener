// / ow_cutscenes.js — cutscenes: the script-runner context (cutsceneCtx) and NPC lookup by local id (split from main.js).
import { noteCompare, startChoice } from './choice.js';
import * as Bag from './bag.js';
import * as Daycare from './daycare.js';
import { META } from './engine.js';
import * as Story from './events.js';
import { battle, cutscene, dialog, hud, items, npcs, player, trainers, world } from './ow_core.js';
import { crystalObjectEvent } from './crystal_object_consts.js';
import { decoFlag } from './decorations.js';
import { addDecor, decorId } from './hoenn_decor.js';
import { openDecorShop } from './ow_decor.js';
import { dexMilestoneCheck, facePerson, followAsPerson, refreshFollower } from './ow_follower.js';
import { clearPartner, PARTNERS, partnerNow, setPartner } from './sinnoh_partners.js';
import { buildMonForGift } from './ow_gamecorner.js';
import { shopMenu } from './ow_menukeys.js';
import { sceneBlack, setSceneBlack } from './ow_fade.js';
import { byName, sfx } from './sound.js';
import { slotsMenu } from './ow_minigames.js';
import { MART_EXTRAS } from './mart_extras.js';
import { animateFlash, setFlashLevel } from './ow_render.js';
import { setSky } from './ow_weather.js';
import { rotateTiles } from './ow_tiles.js';
import { inPostgame, startScriptedWildBattle } from './ow_scaling.js';
import { postgameLevel } from './ow_rings.js';
import { sceneKeep } from './ow_scenekeep.js';
import { S } from './ow_state.js';
import { inMapSetup, mapSetupAgain, runSpecial, setTrainerBeaten, specialWait, startScriptedBattle, trainerBeaten } from './ow_story.js';
import { flyTo, moveToMap, warpTo } from './ow_transitions.js';
import { addCaught, healParty, saveParty } from './party.js';
import * as Dex from './pokedex.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import {
	commonStrings,
} from './main.js';

// ---------- cutscenes ----------
// where a script put someone who is not on the map yet (`setobjectxyperm` before `addobject`), for this visit
let placed = { map: null, at: {} };
export const placedHere = () => { if (placed.map !== world.current) placed = { map: world.current, at: {} }; return placed.at; };
function putObj(n, x, y) { n.tx = x; n.ty = y; n.px = x * META; n.py = y * META; }
// find an on-map NPC by its object_event local_id (for scripted movement)
// THE SCRIPTS AND THE MAP DATA NAME THE SAME OBJECT DIFFERENTLY.
//
// A transpiled script says `hideobj KURTSHOUSE_KURT1` — the decomp's constant.
// The map's object_event carries local_id `KurtsHouse_SPRITE_KURT`. npcById was
// an exact match, so every one of those resolved to null and the op silently did
// nothing: 1224 references across the game, which is why Kurt kept standing in
// his house after walking out, and why story NPCs all over Johto never appeared,
// moved or left.
//
// Nothing here invents an object. If the map genuinely has no such object the
// answer is still null and the op stays the no-op it already was — which is the
// correct outcome for the ~300 references (AZALEATOWN_RIVAL and friends) whose
// object simply is not in this port's map data.
const normObjId = s => String(s == null ? '' : s).toUpperCase().replace(/_SPRITE_/g, '_').replace(/[^A-Z0-9]/g, '');
S.lastTalkedNpc = null;   // VAR_LAST_TALKED: literally "the object you just talked to"

export function npcById(localId) {
	if (localId == null) return null;
	// Trainers are NOT in npcs.list — trainers.js owns them (npcs.js skips any
	// isTrainerEvent). A script that hides or moves a trainer is common: the four
	// Slowpoke Well grunts are trainers, and hiding them is what sets
	// EVENT_SLOWPOKE_WELL_ROCKETS and clears the Azalea gym doorway. Searching one
	// list found none of them.
	// ...and neither are the SCRIPTED item balls (items.js owns every ball): an
	// Electrode's `removeobject VAR_LAST_TALKED` must find the ball it came from
	const list = [...(npcs.list || []), ...((trainers && trainers.list) || []), ...((items && items.scriptedBalls && items.scriptedBalls()) || [])];
	// 1. the map's own id, which is what a correctly-named reference uses
	const exact = list.find(n => n.ev && n.ev.local_id === localId);
	if (exact) return exact;

	// 2. VAR_LAST_TALKED — 193 references, all of them "this one, the one in front
	//    of you". The decomp keeps it in a var; we keep it on the side.
	if (localId === 'VAR_LAST_TALKED') return S.lastTalkedNpc && list.includes(S.lastTalkedNpc) ? S.lastTalkedNpc : null;

	// 3. a raw object INDEX into the map's object_events (Battle Dome uses 0/2/4/6)
	if (typeof localId === 'number' || /^\d+$/.test(String(localId))) {
		const evs = world.current?.map?.object_events || [];
		const ev = evs[+localId];
		return (ev && list.find(n => n.ev === ev)) || null;
	}

	// 4. the decomp constant vs the map's local_id. Normalising both sides
	//    (upper-case, drop _SPRITE_, drop punctuation) reconciles 372 of them.
	const want = normObjId(localId);
	if (!want) return null;
	const same = list.filter(n => n.ev && normObjId(n.ev.local_id) === want);
	if (same.length) return same[0];

	// 5. a trailing index picks the Nth object sharing one local_id — KURTSHOUSE_KURT1
	//    and KURTSHOUSE_KURT2 are both `KurtsHouse_SPRITE_KURT`, in map order.
	//    Another 261. A bare stem with no index means the first.
	const m = want.match(/^(.*?)(\d+)$/);
	if (m) {
		const stem = list.filter(n => n.ev && normObjId(n.ev.local_id) === m[1]);
		const i = +m[2];
		// STRICT on the range. Every one of the 261 references this resolves today
		// is in range, so clamping would be dead code — and the only thing a clamp
		// could ever do is silently act on the WRONG NPC. Out of range stays null,
		// which is exactly the no-op these references already were.
		if (i >= 1 && i <= stem.length) return stem[i - 1];
	}
	// 6. Crystal: the constant is an INDEX into the map's objects (object_const_def).
	//    A role-named constant matches no sprite name — GOLDENRODCITY_MOVETUTOR is a
	//    POKEFAN_M — so the move tutor could never `appear`.
	const ev = crystalObjectEvent(world.current?.map, localId);
	if (ev) return list.find(n => n.ev === ev) || null;
	return null;
}
// A scene that did not come to its end: an error in it, or the watchdog (ow_loop.js). It is over at once, and its people
// are back at their places, so that it can be played again from the start.
export function breakScene(msg) {
	const ctx = cutscene.cur?.ctx;
	cutscene.stop();
	hud.textContent = msg;
	ctx?.offStage?.();
}
// Whom a scene in a region past SINNOH has had to do with, on the map it began on: what offStage() sends home, and what a
// battle in the middle of the scene keeps for a reload (stageNow -> endSpec.stage -> events.js `stageback`).
const HOME_FACE = { UP: 'up', LEFT: 'left', RIGHT: 'right' };
function sceneStage() {
	const map = world.current, met = new Set(), here = () => world.current === map;
	return {
		meet: n => { if (n?.ev) met.add(n); return n; },
		home() {
			if (!here() || !met.size) return;
			placed = { map: null, at: {} };
			for (const n of met) { putObj(n, +n.ev.x, +n.ev.y); n.facing = HOME_FACE[/_FACE_(UP|LEFT|RIGHT)$/.exec(n.ev.movement_type || '')?.[1]] || 'down'; n.forceShown = false; }
			mapSetupAgain();   // (who is there at all, and where, is what the map says on the way in)
			for (const n of met) if (!n.forceShown) n.hidden = n.flagHidden = Story.objectHiddenByFlag(n.ev);
		},
		now(tune) {
			const black = sceneBlack.target === 1 && sceneBlack.owner === cutscene.cur;
			if (!here() || !(met.size || black || tune)) return null;
			const at = {}; for (const n of met) if (n.ev.local_id) at[n.ev.local_id] = [n.tx, n.ty, n.facing, !!n.hidden];
			return { you: [player.tx, player.ty, player.facing], at, black, tune: tune || null };
		},
		back(st, hide) {
			const late = [], put = (n, x, y, facing) => {
				n.hidden = n.flagHidden = false; n.forceShown = true; putObj(n, x, y); n.facing = facing; met.add(n);
				if (/^FLAG_TEMP_/.test(n.ev.flag || '')) Story.clearFlag(n.ev.flag);
			};
			for (const [who, [x, y, facing, gone]] of Object.entries(st.at || {})) {
				const n = npcById(who), ev = !n && (world.current?.map?.object_events || []).find(o => o.local_id === who);
				if (gone) hide(who); else if (n) put(n, x, y, facing);
				else if (ev) late.push(npcs.spawn(ev).then(sp => { if (sp) put(sp, x, y, facing); }).catch(() => null));
			}
			if (st.you) { player.setTile(st.you[0], st.you[1]); player.facing = st.you[2]; }
			if (st.black) { setSceneBlack(true, cutscene.cur); sceneBlack.alpha = 1; }
			return late;
		},
	};
}
// the bridge a running cutscene uses to touch the game
export function cutsceneCtx(talker, scriptLabel) {
	const stage = inPostgame() && !inMapSetup() ? sceneStage() : null;
	const tune = { was: null, now: undefined };   // the tune this scene has put on, and the one before it
	const sceneMusic = id => {
		if (tune.now === undefined) tune.was = S.sceneTune || null;
		S.sceneTune = tune.now = id ? { id, map: world.current?.map?.id } : null;
	};
	const keep = sceneKeep({ talker, scriptLabel, tune: () => (tune.now?.id && S.sceneTune === tune.now ? tune.now.id : null) });
	const meet = n => { stage?.meet(n); keep?.meet(n); return n; };
	return {
		dialog, player, npcById: stage || keep ? who => meet(npcById(who)) : npcById, talker: talker || null,
		keep,   // what a reload in the middle needs (ow_scenekeep.js)
		// broken off (the map's own setup is stopped by whoever ran it)
		broke: () => { if (!inMapSetup()) breakScene('A scene broke off.'); },
		stopped: () => { if (tune.now !== undefined && (S.sceneTune || null) === tune.now) S.sceneTune = tune.was; },
		offStage: () => stage?.home(),
		stageNow: () => stage?.now(tune.now?.id && S.sceneTune === tune.now ? tune.now.id : null) || null,
		stageBack(st) {
			const late = stage && st ? stage.back(st, this.hideObj) : [];
			if (stage && st?.tune) sceneMusic(st.tune);
			if (!late.length) return undefined;
			Promise.all(late).then(() => cutscene.resume());
			return 'wait';
		},
		scriptLabel: scriptLabel || null,
		strings: S.mapStrings,
		common: commonStrings,
		playerName: (localStorage.getItem('magepunk_name') || 'PLAYER'),
		// (SINNOH's rival is BARRY, whatever you called KANTO's)
		rivalName: /^MAP_SINNOH_/.test(world.current?.map?.id || '') ? 'BARRY' : (localStorage.getItem('magepunk_rival') || 'GARY'),
		giveItem: (id, n) => { Bag.addItem(id, n); Bag.registerName(id, (id || '').toUpperCase()); },
		takeItem: (id, n = 1) => { for (let k = 0; k < n; k++) if (!Bag.consume(id)) break; },
		// `checkitem` — the condition behind every item turn-in in the Crystal
		// scripts (the MACHINE PART, the LOST ITEM, the PASS, the BICYCLE check).
		hasItem: (id, n = 1) => !!id && Bag.count(id) >= n,
		partyCount: () => (S.party || []).length,   // givemon reports party-vs-box into VAR_RESULT
		// Crystal's yes/no box, answered with the closing key the way every other
		// prompt in this port is (Z = yes, X = no), stored where the branch reads it.
		prompt: () => {
			dialog.open('Z = Yes    X = No', k => {
				Story.setVar('VAR_RESULT', k === 'x' ? 0 : 1);
				cutscene.resume();
			});
			return 'wait';
		},
		// what a gift with no level of its own comes at: your strongest's in a region past SINNOH, elsewhere nothing
		postgameLevel: () => (inPostgame() ? postgameLevel(0) : 0),
		giveMon: (species, level, extra) => {
			const mon = battle.data.species[species] && buildMonForGift(species, level);
			// RANDY's KENYA: nickname, the giver as OT, and the MAIL it carries
			if (mon && extra) {
				if (extra.nickname) mon.nickname = extra.nickname;
				if (extra.otName) { mon.otName = extra.otName; if (extra.otId != null) mon.otId = extra.otId; }
				if (extra.item) mon.heldItem = extra.item;
				if (extra.mail) mon.mail = extra.mail;
			}
			if (mon) { Dex.markCaught(species); dexMilestoneCheck(); addCaught(S.party, mon); saveParty(S.party); }
		},
		// Crystal's `giveegg`. Elm's aide hands over the TOGEPI EGG in the Violet
		// POKeMON CENTER; the op was dropped in transpile (along with the `scall`
		// body that announced it), so the aide's whole scene played and nothing
		// changed hands — TOGEPI and TOGETIC were obtainable nowhere.
		giveEgg: (species, level) => {
			if (!battle.data.species[species]) return;
			if (Daycare.giftEgg(species)) {
				hud.textContent = 'You received an EGG! It is at the DAY CARE — walk to hatch it.';
				return;
			}
			// the Day Care egg slot is busy with a bred egg; hand over the POKeMON
			// itself rather than dropping the gift on the floor
			const mon = buildMonForGift(species, level);
			if (mon) { Dex.markCaught(species); dexMilestoneCheck(); addCaught(S.party, mon); saveParty(S.party); }
		},
		healParty: () => healParty(S.party),
		warp: (mapId, warpId, x, y) => warpTo(mapId, warpId, x, y),
		// `warp NONE, 0, 0` (Script_warp's MAPSETUP_BADWARP): reload this map where
		// you stand — PlayersHouse2F's PC after the decorations changed
		reloadMap: () => moveToMap(world.current.name, player.tx, player.ty),
		warpCheck: () => { const w = world.warpAt(player.tx, player.ty); if (!w) return false; warpTo(w.dest_map, w.dest_warp_id); return true; },
		// a ferry arrival lands on a tile, not a door (see sail_fix.js)
		warpXy: (mapId, x, y) => flyTo(mapId, x, y),
		setObjXy: (who, x, y) => { const n = npcById(who); meet(n); if (n) putObj(n, x, y); else placedHere()[who] = [x, y]; },
		// SINNOH: this person walks with you from here on, and is no longer one of the map's (sinnoh_partners.js)
		joinPartner: (who, key, script) => {
			const n = npcById(who), at = n ? [n.tx, n.ty] : [];
			if (!setPartner(key, script)) return;
			if (n) { meet(n); n.hidden = true; const f = n.ev?.flag; if (f && f !== '0') Story.setFlag(f); }
			followAsPerson(partnerNow() || PARTNERS[key], ...at);
		},
		leavePartner: () => { clearPartner(); refreshFollower(); },
		hasPartner: () => !!partnerNow(),
		facePartner: () => facePerson(),
		// Hiding an object SETS ITS OWN FLAG, in all three decomps — that is how the
		// hide survives a reload and how other maps learn about it. pokeemerald
		// RemoveObjectEventByLocalIdAndMap (src/event_object_movement.c:1389) does
		// FlagSet(GetObjectEventFlagIdByObjectEventId(...)) before removing the
		// object; Crystal's `disappear` does the same.
		//
		// This used to write EVENT_* (Crystal) flags only, on the stated belief that
		// FireRed/Emerald scripts set their FLAG_HIDE_* explicitly alongside
		// removeobject. That belief was wrong, and a playtester found the cost:
		// Wally, beaten outside the Mauville gym, hid for the rest of that visit and
		// then stood on the only tile south of the gym door on the next load — a
		// hard softlock for anyone without Fly. Every FR/E removeobject-only hide had
		// the same "comes back on reload" bug.
		//
		// SHOWING is not symmetric. Crystal's `appear` clears the flag; FR/E's
		// `addobject` does not (their scripts `clearflag` explicitly first), so only
		// Crystal's EVENT_* flags are cleared here. Decoration / secret-base objects
		// are driven by systems this port does not model and are left alone.
		hideObj: who => {
			const n = npcById(who); if (!n) return;
			meet(n);
			n.hidden = true;
			const f = n.ev && n.ev.flag;
			if (f && f !== '0' && !/^FLAG_DECORATION_|^FLAG_HIDE_SECRET_BASE/.test(f)) Story.setFlag(f);
		},
		showObj: who => {
			// Crystal's `appear` clears the object's event flag. An object that is
			// hidden right now was never loaded into npcs.list, so look it up in the
			// map's object_events too — or `appear` could never bring back anyone who
			// starts hidden (the Goldenrod move tutor). runMapSetupScripts reloads the
			// objects when a flag changes their visibility.
			const n = npcById(who);
			const ev = n ? n.ev : ((world.current?.map?.object_events || []).find(o => o.local_id === who) || crystalObjectEvent(world.current?.map, who));
			// shown by the script whatever its flag says: ow_objsync must not take it back
			if (n) { n.hidden = false; n.flagHidden = false; n.forceShown = true; meet(n); }
			const f = ev && ev.flag;
			if (f && /^EVENT_/.test(f)) Story.clearFlag(f);
			if (!n && ev && /ITEM_BALL|POKE_BALL/.test(ev.graphics_id || '')) { items.showBall(ev); return; }
			// FR/E `addobject` spawns the object even while its hide flag is set (the
			// flag is read on map load only) — the scene-only actors new_game_flags.js
			// keeps hidden: spawn it for this visit and hold the script until it stands
			// (UNOVA's `appear` in the middle of a scene does the same; while a map is being set up the reload brings them)
			const unova = /^MAP_UNOVA_/.test(world.current?.map?.id || '') && !inMapSetup();
			if (!n && ev && (unova || (!world.current?.map?._crystal_tileset && f && /^FLAG_/.test(f)))) {
				npcs.spawn(ev).catch(() => null).then(sp => { if (sp) { sp.forceShown = true; meet(sp); const at = placedHere()[who]; if (at) putObj(sp, ...at); } cutscene.resume(); });
				return 'wait';
			}
		},
		setMetatile: (x, y, tile, impassable) => world.setMetatile(x, y, tile, impassable), // tile edits: not yet applied to the web layout
		changeBlock: op => {
			const c = op.cells || [];
			[[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([dx, dy], q) => {
				if (c[q] != null) world.setGridValue(op.x + dx, op.y + dy, c[q]);
				if (op.walls) world.setSideWall(op.x + dx, op.y + dy, op.walls[q]);   // (UNOVA: the new block's own edges)
			});
		},
		startBattle: (trainerId, other, canLose, extra) => startScriptedBattle(trainerId, scriptLabel, talker, other, canLose, extra),
		trainerDefeated: trainerId => trainerBeaten(trainerId),          // goto_if_defeated (events.js)
		setTrainerFlag: (trainerId, on) => setTrainerBeaten(trainerId, on), // settrainerflag / cleartrainerflag
		wildBattle: (species, level, opts) => startScriptedWildBattle(species, level, opts),
		// a clerk's `openmart`: raise the standard shop counter and hold the script
		// until it closes (shopKey resumes the cutscene on exit)
		openMart: (label, own) => {
			shopMenu.idx = 0; shopMenu.mode = 'buy'; shopMenu.flash = null;
			shopMenu.fromScript = true;
			shopMenu.extra = (label && MART_EXTRAS[label]) || [];   // (this clerk's own goods the standard shop lacks)
			shopMenu.only = own?.items || null; shopMenu.prices = own?.prices || null;   // (or a list of its own, UNOVA's)
			if (own?.greet) dialog.open(own.greet, () => { shopMenu.open = true; });   // said first, then the counter
			else shopMenu.open = true;
			return 'wait';
		},
		decorMart: items => openDecorShop(items),   // Emerald's decoration clerks
		special: (name, store, op) => runSpecial(name, store, op), // handlers write `store`; unknown -> 0
		multichoice: op => startChoice(op),          // the restored FireRed/Emerald menu (choice.js)
		money: () => Bag.getMoney(),
		spendMoney: n => { Bag.spend(n); },
		giveMoney: n => { Bag.earn(n); },
		sound: byName,
		// a scene's own tune, until it says otherwise or you leave the map (ow_music.js bgmTick)
		sceneMusic,
		black: (on, owner) => setSceneBlack(on, owner),
		// `checkplayergender`: 1 for a girl. There is one look in this game, RED's; if a second one is ever to be
		// chosen, this is where the scripts ask for it
		playerGender: () => 0,
		coins: () => Bag.getCoins(),                  // Crystal checkcoins / takecoins
		spendCoins: n => { Bag.spendCoins(n); },
		giveCoins: n => { Bag.addCoins(n); },
		// a Game Corner machine: the slots open, and the script goes on when you leave them
		slots: () => { slotsMenu.open = true; slotsMenu.game = null; slotsMenu.msg = null; slotsMenu.fromScript = true; return 'wait'; },
		setFlashLevel: level => setFlashLevel(level),                    // Veilstone Gym's dark (ow_render.js)
		setSky,                                                          // `setweather` (ow_weather.js)
		rotateTiles: colour => { const r = rotateTiles(colour); return r ? specialWait(r.ms, r.then) : undefined; },
		animateFlash: level => specialWait(animateFlash(level)),
		// a decoration from SINNOH: yours for good, and where CRYSTAL has the same doll it stands in that room too
		giveDecor: d => { const id = decorId(d); if (id) addDecor(id); Story.setFlag('own_' + d.toLowerCase()); const f = decoFlag(d.replace(/^DECOR_/, 'DECO_')); if (f) Story.setFlag(f); },
		// the next MAP_DYNAMIC warp goes here (an elevator's floor, set by its script)
		// setmaplayoutindex: runMapSetupScripts swaps it in (World.setLayout)
		setMapLayout: id => { S.pendingLayout = id; },
		// bufferleadmonspeciesname: the first non-egg party member's species name
		leadMonSpeciesName: () => {
			const m = (S.party || []).find(m => !(m.isEgg || m.egg));
			return m ? String(battle.data?.species?.[m.speciesId]?.name || m.speciesId || '').toUpperCase() : null;
		},
		setDynamicWarp: op => { S.dynamicWarp = { map: op.map, warp: op.warp ?? null, x: op.x ?? null, y: op.y ?? null }; },
		noteCompare: (cond, hit) => noteCompare(cond, hit),
		hud: msg => { hud.textContent = msg; },
	};
}
