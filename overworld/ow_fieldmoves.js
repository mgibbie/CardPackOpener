// ow_fieldmoves.js — field systems: the Mach Bike, Silph Co locked doors, the Route 113 glass workshop, Dive, and the HM field moves.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as PB from './pokeblock.js';
import { phoneStep } from './phone.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import * as Daycare from './daycare.js';
import { EXTRA_DIVE, diveLinkAt } from './divelinks.js';
import { encounterChance } from './encounters.js';
import { META } from './engine.js';
import { noStepAt, tooFast } from './forced_moves.js';
import * as Story from './events.js';
import { HEADBUTT_MAPS, HEADBUTT_SETS } from './headbutt_data.js';
import { Journal } from './journal.js';
import { battle, blockers, cutscene, dialog, encounters, hud, items, npcs, player, trainers, world } from './ow_core.js';
import { roamerHere, shoalWarp, startRoamerBattle } from './ow_features.js';
import { checkAwakeningTrigger } from './ow_legendaries.js';
import { checkRingScene } from './ow_rings.js';
import { checkUnovaCall } from './ow_unova.js';
import { maybePortalTutorial, tmMoveId } from './ow_menukeys.js';
import { hillWarp } from './ow_minigames.js';
import { spawnStepFx } from './ow_render.js';
import { decorStep } from './ow_decor.js';
import { massageStep } from './ow_partypick.js';
import { ashStep } from './ash.js';
import { S } from './ow_state.js';
import { checkCoordTrigger, checkOnFrame, runChamberWallScene, runScriptLabel, runSpecial } from './ow_story.js';
import { bugContest, bugContestRoll, endBugContest, trickWarp } from './ow_venues.js';
import { saveParty } from './party.js';
import * as Quest from './quest.js';
import { safeLoad, safeSave, safeSaveStr } from './safestore.js';
import { sfx } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { REPEL_KEY, repelWoreOff, savePos } from './ow_input.js';
import { endSafari, lastOutdoor, safari, safariZoneOf, saveSafari, startWildBattle } from './ow_places.js';
import { playerRegion } from './ow_progression.js';
import { checkLegendaryTrigger } from './ow_follower.js';
import { partnerNow } from './sinnoh_partners.js';
import { GATE_TEXT, doorBlocked } from './johkanto_gate.js';
import { openTownMap } from './ow_music.js';
import { partyMenu } from './ow_menustate.js';
import { ruinsFloorClosed, ruinsWallClosed } from './unown_puzzle.js';
import { afterLoadError, backWarp, findLanding, findSurfLanding, moveToMap, refreshMapContent, warpTo } from './ow_transitions.js';
import { bikeGround } from './bike_ground.js';
import { crackedFloorStep, holeWarpFor } from './holes.js';
import { icefallIceStep } from './icefall_ice.js';
import { gymIceStep, iceFloorBelow, icyStairShut, underIce } from './gym_ice.js';
import { mirageTowerDoorClosed } from './mirage.js';
import { checkGateCollision } from './rotating_gates.js';
import { castle } from './ow_castles.js';
import {
	cutMoveOpenDottedHoleDoor, cutMoveRuinValleyCheck, doBrailleDigEffect, doBrailleRegiEffect,
	shouldDoBrailleDigEffect, shouldDoBrailleRegicePuzzle, shouldDoBrailleRegirockEffect, shouldDoBrailleRegisteelEffect,
} from './braille_puzzles.js';


// ---------- Mach Bike ----------
// A free field toggle: faster movement, and the only way across Sky Pillar's
// cracked floors (engine gates those on player.biking). You can't bike on the
// water, so surfing dismounts it.
const BIKES = ['bicycle', 'machbike', 'acrobike'];
export function toggleBike() {
	if (S.loading || player.moving || player.mounted) return;
	// you need to OWN a bike now (getting off always works) — the shops in
	// Goldenrod, Mauville, and Cerulean hand out free promotional ones
	if (!player.biking && !BIKES.some(b => Bag.count(b) > 0)) {
		hud.textContent = "You don't own a BIKE! The shops in GOLDENROD, MAUVILLE, and CERULEAN are running promos.";
		return;
	}
	if (player.biking && bikeGround(world, player.tx, player.ty)) { hud.textContent = 'There is no room to get off here. Ride on to firm ground first.'; return; }
	player.biking = !player.biking;
	const name = Bag.count('machbike') ? 'MACH BIKE' : Bag.count('acrobike') ? 'ACRO BIKE' : 'BICYCLE';
	hud.textContent = player.biking ? `You got on the ${name}!` : `You got off the ${name}.`;
}
// The decomps' "you own a bike" flags. The promo hands the bike over as an ITEM
// only, so the story never learned you had one, and FireRed's Cycling Road gates
// (Route 16 north / Route 18 east: their ON_TRANSITION disables the "You need a
// BICYCLE" trigger only if FLAG_GOT_BICYCLE) turned every rider back, mounted or
// not (2026-10-06, Instinct). Any bike counts in every region, as it does for
// riding. Run on each map load too, so a bike got before this fix counts.
const BIKE_OWNED_FLAGS = ['FLAG_GOT_BICYCLE', 'FLAG_RECEIVED_BIKE', 'EVENT_GOT_BICYCLE'];
// The same gap for the key items the port's native givers hand over (blockers.js
// GIVERS): the decomp's giver sets a flag alongside giveitem, and later scripts
// read the FLAG, not the bag. FireRed's Route 12 / 16 SNORLAX branch on
// FLAG_GOT_POKE_FLUTE, so an owned flute only got "sprawled out in a deep and
// comfortable slumber" (2026-10-07, Instinct). Owning the item sets its flags.
const KEY_ITEM_FLAGS = {
	pokeflute: ['FLAG_GOT_POKE_FLUTE'],               // pokefirered LavenderTown_VolunteerPokemonHouse (MR. FUJI)
	devonscope: ['FLAG_RECEIVED_DEVON_SCOPE'],        // pokeemerald Route120 (STEVEN)
	squirtbottle: ['EVENT_GOT_SQUIRTBOTTLE'],         // pokecrystal GoldenrodFlowerShop
	coincase: ['FLAG_GOT_COIN_CASE'],                 // pokefirered CeladonCity_Restaurant (every Game Corner counter gives one)
};
export function syncBikeFlags() {
	for (const [item, flags] of Object.entries(KEY_ITEM_FLAGS))
		if (Bag.count(item) > 0) for (const f of flags) if (!Story.getFlag(f)) Story.setFlag(f);
	if (!BIKES.some(b => Bag.count(b) > 0)) return;
	for (const f of BIKE_OWNED_FLAGS) if (!Story.getFlag(f)) Story.setFlag(f);
}
// the bike-shop promo: your first bike, on the house
const BIKE_SHOP_STOCK = {
	MAP_GOLDENROD_BIKE_SHOP: ['bicycle', 'GOLDENROD CYCLES'],
	MAP_MAUVILLE_CITY_BIKE_SHOP: ['machbike', "RYDEL'S CYCLES"],
	MAP_CERULEAN_CITY_BIKE_SHOP: ['bicycle', 'the CERULEAN BIKE SHOP'],
};
export function bikeShopTalk() {
	const stock = BIKE_SHOP_STOCK[world.current?.map?.id];
	if (!stock) return;
	const [bike, shopName] = stock;
	syncBikeFlags();   // a bike from before this fix: the story learns it now
	if (BIKES.some(b => Bag.count(b) > 0)) {
		dialog.open(`CLERK: Enjoying the ride? Press C out on the\nroad any time — and tell your friends about\n${shopName}!`);
		return;
	}
	dialog.open(`CLERK: Welcome to ${shopName}!\n\nIt's your lucky day — our grand promotion!\nA free ${Bag.ITEMS[bike].name} for every new rider!\n\nTake it?   Z = Yes   X = No`, d => {
		if (d === 'x') return;
		Bag.addItem(bike, 1);
		syncBikeFlags();
		sfx('item_get');
		Journal.add(`Got a free ${Bag.ITEMS[bike].name} from ${shopName}!`);
		dialog.open(`You received the ${Bag.ITEMS[bike].name}!\n\nPress C outdoors to ride it.`);
	});
}

// ---------- Silph Co locked doors ----------
// FireRed closes these with ON_LOAD scripts our port never ran, so every
// shutter stood open and the CARD KEY (a real item ball on 5F) opened
// nothing. The barrier tiles are harvested from silphco_doors.inc: without
// the key they lock (collision set in place, art untouched); with it, the
// floor's shutters slide open. The 5F key sits OUTSIDE its floor's shutters,
// so the climb can never strand.
export const SILPH_DOORS = {
	SilphCo_2F: [[5, 8], [6, 8], [5, 9], [6, 9], [5, 15], [6, 15], [5, 16], [6, 16]],
	SilphCo_3F: [[9, 11], [10, 11], [9, 12], [10, 12], [9, 13], [10, 13], [20, 11], [21, 11], [20, 12], [21, 12], [20, 13], [21, 13]],
	SilphCo_4F: [[3, 16], [4, 16], [3, 17], [4, 17], [14, 11], [15, 11], [14, 12], [15, 12]],
	SilphCo_5F: [[7, 17], [8, 17], [7, 18], [8, 18], [7, 19], [8, 19], [18, 12], [19, 12], [18, 13], [19, 13], [18, 14], [19, 14]],
	SilphCo_7F: [[11, 8], [12, 8], [11, 9], [12, 9], [24, 7], [25, 7], [24, 8], [25, 8], [25, 13], [26, 13], [25, 14], [26, 14]],
	SilphCo_9F: [[2, 9], [3, 9], [2, 10], [3, 10], [2, 11], [3, 11], [12, 15], [13, 15], [12, 16], [13, 16], [12, 17], [13, 17], [21, 6], [22, 6], [21, 7], [22, 7], [21, 12], [22, 12], [21, 13], [22, 13]],
};
let silphNoted = false;
export function silphDoorsApply(label) {
	const doors = SILPH_DOORS[label];
	const lay = doors && world.current?.layout;
	if (!lay) return;
	const lock = Bag.count('cardkey') === 0;
	for (const [x, y] of doors) {
		if (!lay.map[y]) continue;
		const v = lay.map[y][x] ?? 0;
		lay.map[y][x] = lock ? (v | 0x0C00) : (v & ~0x0C00); // collision bits only
	}
	if (!lock && !silphNoted) { silphNoted = true; hud.textContent = 'Your CARD KEY hums — the floor shutters slide open.'; }
}
export function silphDoorAt(fx, fy) {
	const doors = SILPH_DOORS[world.current?.name];
	return !!doors && doors.some(([x, y]) => x === fx && y === fy);
}

// the reusable field flutes: 250 steps of louder (white) or hushed (black) grass
const FLUTE_KEY = 'magepunk_flute_v1';
S.fluteState = safeLoad(FLUTE_KEY, null) || { mode: null, steps: 0 };
export function saveFlute() { safeSave(FLUTE_KEY, S.fluteState); }

// ---------- Dive ----------
// Dive/emerge are overlay map connections (same footprint, offset 0): plunging
// swaps the surface map for its underwater twin at the same tile, surfacing does
// the reverse. Dive needs a Water-type in the party (same gate as Surf).
// the dive/emerge connection for the current map: the map's own, else a code-level
// link restored in divelinks.js (maps served read-only from owdata)
function diveConn(kind) {
	return (world.current.map.connections || []).find(x => x.direction === kind)
		|| diveLinkAt(EXTRA_DIVE[world.current.name]?.[kind], player.tx, player.ty) || null;
}
export async function diveTo(kind) { // 'dive' (down) | 'emerge' (up)
	const c = diveConn(kind);
	if (!c) return false;
	const file = world.fileFor(c.map);
	if (!file) return false;
	S.loading = true;
	const src = { name: world.current.name, tx: player.tx, ty: player.ty };
	try {
		await world.load(file);
		const lay = world.current.layout;
		if (c.x != null && c.y != null) {
			// explicit landing (size-mismatched twins, e.g. Sootopolis): snap to a
			// valid tile near it and set surfing from what we actually land on
			const [lx, ly] = kind === 'emerge' ? findSurfLanding(c.x, c.y) : findLanding(c.x, c.y);
			player.setTile(lx, ly);
			player.surfing = world.isSurfable(lx, ly);
		} else {
			// same-footprint twin: keep the exact tile, surface -> water / dive -> seabed.
			// Emerald dives only from DEEP WATER, which always lies over open seabed, and
			// surfaces only where the sea above is open (MetatileBehavior_IsUnableToEmerge).
			// The port's tilesets flattened the sea to one behavior, so check the twin's cell
			// instead: a dive at Route 128's north edge (26,0) used to land boxed in on
			// Underwater_Route128 (2026-10-08, Instinct). Refused: back where you were.
			const x = Math.min(src.tx, lay.width - 1), y = Math.min(src.ty, lay.height - 1);
			const ok = kind === 'emerge' ? world.isSurfable(x, y) : world.isPassable(x, y) && !world.isSurfable(x, y);
			if (!ok) {
				await world.load(src.name);
				player.setTile(src.tx, src.ty);
				S.loading = false;
				dialog.open(kind === 'emerge' ? "You can't surface here." : "You can't DIVE here — the water isn't deep enough.");
				return false;
			}
			player.setTile(x, y);
			player.surfing = kind === 'emerge';
		}
		player.biking = false;
		world.lastWarpSource = src;
		await refreshMapContent(file);
	} catch (e) { afterLoadError('diveTo ' + file, e); return false; }
	return true;
}
// ---------- HM field moves ----------
// Faithful trigger: from the PARTY menu you pick a POKeMON that KNOWS the move
// and choose it — and it only does anything where the move applies. Each `use()`
// acts if the current tile/facing is valid, otherwise says why. STRENGTH stays
// "active" for the map so boulders can then be shoved (reset on every map load).
S.strengthActive = false;
function facingTile() {
	const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
	return [player.tx + dx, player.ty + dy, dx, dy];
}
// SOFTBOILED / MILK DRINK afield: the user gives a fifth of its health to the
// most-injured OTHER party member. (The cartridge lets you pick the target; with
// no picker in the field-move flow, "whoever needs it most" is the honest cut.)
function fieldHealTransfer(user, label) {
	const cost = Math.floor(user.maxHP / 5);
	if (user.curHP <= cost) { dialog.open(`${user.name} is too weak to share its health!`); return; }
	const target = (S.party || []).filter(m => m && m !== user && m.curHP > 0 && m.curHP < m.maxHP)
		.sort((a, b) => (a.curHP / a.maxHP) - (b.curHP / b.maxHP))[0];
	if (!target) { dialog.open('No one needs it right now.'); return; }
	user.curHP -= cost;
	target.curHP = Math.min(target.maxHP, target.curHP + cost);
	saveParty(S.party);
	dialog.open(`${user.name} used ${label}!\n\n${target.name} recovered ${cost} HP.`);
}

export const HM_FIELD = {
	// ---- field-utility moves (not HMs — no badge gate; hmReq returns 0) ----
	// Crystal's tree-shaking classic, the last missing encounter modality.
	// Face something solid (a tree, as far as a route cares), slam it, and the
	// harvested treemon tables answer — 10% of shakes read the RARE table,
	// where HERACROSS lives.
	headbutt: { name: 'HEADBUTT', use() {
		const set = HEADBUTT_MAPS[world.current?.name];
		if (!set || !HEADBUTT_SETS[set]) { dialog.open('No sturdy trees around here would\nanswer a HEADBUTT.'); return; }
		const [dx, dy] = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[player.facing] || [0, 1];
		if (world.isPassable(player.tx + dx, player.ty + dy)) { dialog.open('Face a tree first — THEN slam it!'); return; }
		const table = HEADBUTT_SETS[set][Math.random() < 0.1 ? 'rare' : 'common'];
		if (Math.random() < 0.2 || !table.length) { dialog.open('You slammed into the tree...\n\nNothing came out but leaves.'); return; }
		const pick = encounters.headbutt(world.current.map.id, table);
		dialog.open('You slammed into the tree!\n\nSomething dropped out!', () => startWildBattle(pick));
	} },
	sweetscent: { name: 'SWEET SCENT', use() {
		const pick = encounters.pick(world.current.map.id, player.surfing ? 'water' : 'land');
		if (!pick) { dialog.open('The sweet scent drifted away...\n\nNothing came.'); return; }
		dialog.open('A sweet scent fills the air!', () => startWildBattle(pick));
	} },
	teleport: { name: 'TELEPORT', use() {
		// the classic warp-out. This port has no "last Pokemon Center" record, so
		// it goes to the region's home town — stated plainly rather than pretended.
		const home = Quest.START[playerRegion()];
		if (!home || world.current.name === home) { dialog.open("It won't work here."); return; }
		dialog.open('You were whisked away home!', () => moveToMap(home));
	} },
	dig: { name: 'DIG', use() {
		// fldeff_dig.c: under the Sealed Chamber's braille DIG opens the inner room
		// instead of tunnelling out (braille_puzzles.js)
		if (shouldDoBrailleDigEffect()) { doBrailleDigEffect(); dialog.open('DIG was used on the wall...\n\nA hole opened up!'); return; }
		const t = world.current?.map?.map_type || '';
		if (t !== 'MAP_TYPE_UNDERGROUND') { dialog.open('DIG can only tunnel out of caves.'); return; }
		if (!lastOutdoor) { dialog.open("It won't work here."); return; }
		dialog.open('You tunneled back to the surface!', () => moveToMap(lastOutdoor.map, lastOutdoor.x, lastOutdoor.y));
	} },
	softboiled: { name: 'SOFTBOILED', use(mon) {
		fieldHealTransfer(mon, 'SOFTBOILED');
	} },
	milkdrink: { name: 'MILK DRINK', use(mon) {
		fieldHealTransfer(mon, 'MILK DRINK');
	} },
	cut: { name: 'CUT', use() {
		// FireRed SetUpFieldMove_Cut asks CutMoveRuinValleyCheck FIRST: in front of the
		// DOTTED HOLE's braille door, CUT opens it (bug:1792578554394; braille_puzzles.js)
		if (cutMoveRuinValleyCheck()) { cutMoveOpenDottedHoleDoor(); dialog.open('The door was CUT open!'); return; }
		const [fx, fy] = facingTile();
		const o = items.fieldObjAt(fx, fy);
		// clear the tree FIRST, then say so: the removal used to wait for the
		// message's close callback, which any other dialog opened over it drops
		// (Dialog.open replaces onClose) — "The tree was CUT down!" with the tree
		// still standing (playtest 2026-10-15)
		if (o && o.kind === 'cut') { items.removeFieldObj(o); if (o.flag) Story.setFlag(o.flag); dialog.open('The tree was CUT down!'); return; }
		dialog.open("There's nothing here to CUT.");
	} },
	rocksmash: { name: 'ROCK SMASH', use() {
		// Emerald SetUpFieldMove_RockSmash: under the Desert Ruins' braille it opens
		// REGIROCK's chamber (ShouldDoBrailleRegirockEffect; braille_puzzles.js)
		if (shouldDoBrailleRegirockEffect()) { doBrailleRegiEffect('FLAG_SYS_REGIROCK_PUZZLE_COMPLETED'); dialog.open('ROCK SMASH shook the wall...\n\nA hole opened up!'); return; }
		const [fx, fy] = facingTile();
		const o = items.fieldObjAt(fx, fy);
		if (o && o.kind === 'rock') {
			// the rock goes (and its hide flag is set) at once, like CUT's tree; the
			// reunion scene / wild roll still follow the message
			items.removeFieldObj(o);
			if (o.flag) Story.setFlag(o.flag);
			dialog.open('The rock was smashed to bits!', () => {
				// EventScript_SmashRock: `removeobject` sets the rock's hide flag, then
				// TryUpdateRusturfTunnelState — breaking a Rusturf rock arms the reunion
				// scene (Wanda, HM STRENGTH) and skips the wild roll. Neither ran, so the
				// tunnel opened with no scene and no HM (playtest 2026-10-08).
				runSpecial('TryUpdateRusturfTunnelState', 'VAR_RESULT');
				if (Story.getVar('VAR_RESULT') === 1) { checkOnFrame(); return; }
				const grp = encounters.data[world.current.map.id]?.rock_smash;
				if (grp && Math.random() < encounterChance(world.current.map.id, grp.rate)) { const pick = encounters.pick(world.current.map.id, 'rock_smash'); if (pick) startWildBattle(pick); }
			});
			return;
		}
		dialog.open("There's no rock here to SMASH.");
	} },
	strength: { name: 'STRENGTH', use() {
		const near = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => items.fieldObjAt(player.tx + dx, player.ty + dy)?.kind === 'boulder');
		if (!near) { dialog.open("There's nothing here to use STRENGTH on."); return; }
		S.strengthActive = true;
		dialog.open('STRENGTH made it possible to move boulders!');
	} },
	surf: { name: 'SURF', use() {
		if (player.surfing) { dialog.open("You're already on the water."); return; }
		const pal = partnerNow(); if (pal) { dialog.open(`You can't leave ${pal.name} behind!`); return; }
		if (castle.here()) { dialog.open('Not on the field of a lord! Here you walk.'); return; }
		const [fx, fy] = facingTile();
		if (tooFast(world, fx, fy)) { dialog.open('The current is much too fast to SURF here!'); return; }
		// a guard on the shore, or the boat that patrols it (blockers.js), turns a surfer back like anybody else
		const no = blockers.messageAt(fx, fy);
		if (no) { dialog.open(no); return; }
		if (world.isSurfable(fx, fy)) {
			dialog.open('You surfed out onto the water!', () => { player.surfing = true; player.biking = false; player.beginMove(fx, fy, META, true); });
			return;
		}
		dialog.open("You can't SURF here.");
	} },
	waterfall: { name: 'WATERFALL', use() {
		const pal = partnerNow(); if (pal) { dialog.open(`You can't leave ${pal.name} behind!`); return; }
		const [fx, fy, dx, dy] = facingTile();
		if (player.surfing && world.behaviorAt(fx, fy) === 0x13) { // MB_WATERFALL
			let nx = fx, ny = fy;
			while (world.behaviorAt(nx + dx, ny + dy) === 0x13) { nx += dx; ny += dy; }
			const lx = nx + dx, ly = ny + dy;
			if (world.isSurfable(lx, ly) || world.isPassable(lx, ly)) { dialog.open('You climbed the WATERFALL!', () => player.setTile(lx, ly)); return; }
		}
		dialog.open("You can't use WATERFALL here.");
	} },
	// SINNOH: along the hand-holds in a cliff to the ledge at the end of them (sinnoh_mapfix.js `climb`), either way
	rockclimb: { name: 'ROCK CLIMB', use() {
		const [fx, fy, dx, dy] = facingTile();
		const hold = (x, y) => items.fieldObjAt(x, y)?.kind === 'climb';
		if (hold(fx, fy) && !player.surfing) {
			let nx = fx, ny = fy;
			while (hold(nx, ny)) { nx += dx; ny += dy; }
			if (world.isPassable(nx, ny) && !npcs.npcBlocks(nx, ny)) { dialog.open('You climbed the rock face!', () => { player.biking = false; player.setTile(nx, ny); }); return; }
		}
		dialog.open("You can't use ROCK CLIMB here.");
	} },
	dive: { name: 'DIVE', use() {
		const pal = partnerNow(); if (pal) { dialog.open(`You can't leave ${pal.name} behind!`); return; }
		// The Emerald->web tileset flattens all sea to one ocean behavior, so a
		// "valid dive spot" is a map that offers a dive/emerge overlay (map data or
		// a code-restored link like Sootopolis).
		if (diveConn('emerge')) { diveTo('emerge'); return; }
		if (diveConn('dive')) {
			if (!player.surfing) { dialog.open('You need to be out on the water to DIVE.'); return; }
			diveTo('dive'); return;
		}
		dialog.open("You can't DIVE here — the water isn't deep enough.");
	} },
	flash: { name: 'FLASH', use() {
		// Emerald SetUpFieldMove_Flash: at the Ancient Tomb's centre it opens
		// REGISTEEL's chamber (ShouldDoBrailleRegisteelEffect; braille_puzzles.js)
		if (shouldDoBrailleRegisteelEffect()) { doBrailleRegiEffect('FLAG_SYS_REGISTEEL_PUZZLE_COMPLETED'); dialog.open('FLASH lit up the tomb...\n\nA hole opened up!'); return; }
		// SpecialAerodactylChamber: FLASH in the Aerodactyl chamber opens its hidden
		// wall (CheckUseFlash asks it before the darkness check)
		if (world.current.map.id === 'MAP_RUINS_OF_ALPH_AERODACTYL_CHAMBER') {
			Story.setFlag('EVENT_WALL_OPENED_IN_AERODACTYL_CHAMBER');
			dialog.open('FLASH lit up the surroundings!', () => runChamberWallScene());
			return;
		}
		if (world.current.map.requires_flash) { Story.setFlag('flash_' + world.current.map.id); dialog.open('FLASH lit up the surroundings!'); return; }
		dialog.open("It's not dark enough to need FLASH.");
	} },
	fly: { name: 'FLY', use() {
		if (world.current.map.map_type === 'MAP_TYPE_INDOOR') { dialog.open("You can't FLY indoors."); return; }
		openTownMap();
	} },
};
// What Z says on a field obstacle (a cut tree, a smash rock, a boulder): what it is and which move clears it, then
// the NEXT STEP for this player. Two tester "blockers" on 2026-11-13 were a player holding the HM and its badge with no
// POKeMON that knew the move: the old text named the move and nothing else.
const OBSTACLE = {
	tree: { move: 'cut', text: 'A leafy tree grows here.\n\nCUT could clear a path through it.' },
	rock: { move: 'rocksmash', text: 'A rugged rock blocks the way.\n\nROCK SMASH could break it apart.' },
	boulder: { move: 'strength', text: "It's a hefty boulder.\n\nSTRENGTH could push it aside." },
	climb: { move: 'rockclimb', text: 'Hand-holds are worn into the rock face.\n\nROCK CLIMB could get you across.' },
};
export function obstacleHint(kind) {
	const o = OBSTACLE[kind] || OBSTACLE.tree, name = HM_FIELD[o.move].name;
	let next = '';
	try {
		const knower = (S.party || []).find(m => m && (m.moves || []).some(mv => mv && mv.id === o.move));
		const disc = Object.keys(Bag.getBag() || {}).find(id => Bag.count(id) > 0 && tmMoveId(id) === o.move);
		const region = Badges.regionOfMap(world.current?.map?.id, playerRegion());
		const gb = Badges.badgeWanted(region, o.move);
		if (!knower && !disc) next = '';   // (neither the move nor its disc yet: the story will bring it)
		else if (gb) next = `But ${name} can't be used outside of battle\nuntil you have the ${gb.name}.`;
		else if (knower) next = `${knower.name} knows ${name}.\n\nOpen the party menu, choose ${knower.name}\nand pick ${name}.`;
		else next = `You have ${Bag.nameOf(disc)}, but no POKeMON\nin your party knows ${name}.\n\nTeach it from the BAG, then pick ${name}\nfrom the party menu.`;
	} catch (e) { next = ''; }   // (a hint must never break Z)
	return o.text + (next ? '\n\n' + next : '');
}
export function fieldMovesOf(mon) { return (mon?.moves || []).filter(mv => HM_FIELD[mv.id]); }
export function useFieldMove(hmId, mon) {
	partyMenu.open = false; partyMenu.action = null; partyMenu.summary = false;
	// badge gate: an HM can't be used outside battle until you've earned enough of
	// your region's badges (canonical order). The move is still usable in battle.
	// the region you are STANDING in, not the one you started in — see
	// Badges.regionOfMap. HM_GATE.JOHKANTO was unreachable before this.
	const region = Badges.regionOfMap(world.current?.map?.id, playerRegion());
	const gb = Badges.badgeWanted(region, hmId);
	if (gb && !(hmId === 'fly' && Badges.flyEarned())) {
		dialog.open(`Sorry! A new POKeMON LEAGUE rule\nprevents using ${HM_FIELD[hmId]?.name || hmId.toUpperCase()} outside of battle\nuntil you have the ${gb.name}.`);
		return;
	}
	HM_FIELD[hmId]?.use(mon);
}
// build the little action menu shown when you pick a party member
export function openPartyAction(idx) {
	const mon = S.party[idx];
	if (!mon) return;
	const opts = fieldMovesOf(mon).map(mv => ({ label: HM_FIELD[mv.id].name, kind: 'field', hm: mv.id }));
	opts.push({ label: 'SUMMARY', kind: 'summary' });
	if (S.party.length > 1) opts.push({ label: 'SWITCH', kind: 'switch' });
	opts.push({ label: 'CANCEL', kind: 'cancel' });
	partyMenu.action = { mon, monIdx: idx, options: opts, idx: 0 };
}

// re-anchor when the player has walked into a connected map
async function crossConnection(hit) {
	S.loading = true;
	const { conn, lx, ly } = hit;
	try {
		await world.load(conn.name);
		const { swept, spin, elev } = player;
		player.setTile(lx, ly);
		if (world.elevationAt(lx, ly) === 15) player.elev = elev;   // over a bridge, or under it, from one map to the next
		player.swept = swept; player.spin = spin;   // a current runs on over the edge of the map
		await refreshMapContent(conn.name);
		// past SINNOH some scenes lie on the very row you come in by (FLOCCESY TOWN, NACRENE CITY, the floors of ICIRRUS CITY),
		// and no step ends there: the one that brought you ended on the map before
		if (Badges.isExtraRegion(Badges.regionOfMap(world.current.map?.id)) && !cutscene.blocking && !battle.blocking) checkCoordTrigger();
	} catch (e) { afterLoadError('crossConnection ' + conn.name, e); }
}

// nudge the player toward the bike when a cracked floor stops them
// on a map with a floor below, walking onto a crack is allowed: you fall (holes.js)
player.canFall = () => !!holeWarpFor(world.current?.name);
// Fortree Gym / Trick House Puzzle 6: a step into a gate's arm turns it, or is
// stopped by it (rotating_gates.js; asked only once nothing else blocks the step)
player.gateBlocks = (dir, x, y) => checkGateCollision(Story, world.current?.name, dir, x, y,
	(cx, cy) => { const v = world.gridAt(cx, cy); return v == null ? 1 : (v >> 10) & 3; }, { fast: !!player.biking });
player.onTooSteep = () => { hud.textContent = 'The slope is too slippery to climb on foot. A bike could get up it (press V, or BIKE in the START menu).'; };
player.onNeedsBike = (x, y) => { hud.textContent = bikeGround(world, x, y) === 'slope' ? 'The bumps are too steep to climb on foot. A bike could hop them (press V, or BIKE in the START menu).' : 'The rail is too narrow to walk on. A bike could ride along it (press V, or BIKE in the START menu).'; };
player.onBlockedCracked = () => { hud.textContent = 'The floor here is cracked and unstable — a bike could carry you across (press V, or BIKE in the START menu).'; };
player.onHop = () => sfx('ledge');
player.onSpin = () => sfx('flee');   // SE_M_RAZOR_WIND2's stand-in: the port ships no wind
// ONE bump handler: the wall thud (throttled — tryMove fires every held frame)
// plus the authentic blocker line (guard / SNORLAX / grunt) when one is there
let bumpCooldown = 0;
player.onBump = (tx, ty) => {
	const now = performance.now();
	if (now > bumpCooldown) { bumpCooldown = now + 350; sfx('bump'); }
	if (dialog.blocking || !S.party) return;
	if (castle.bump(tx, ty)) return;
	// a door into JohKanto before the GRAND CHAMPION crown (johkanto_gate.js)
	if (doorBlocked(world, tx, ty)) { dialog.open(GATE_TEXT); return; }
	const m = blockers.messageAt(tx, ty);
	if (m) { dialog.open(m); return; }
	if (tryArrowWarpBump()) return;
	// deep water refuses a walker without a word on the GBA too, and a pool edge
	// in a gym reads as "an invisible wall" (Cerulean Gym, two playtest reports
	// 2026-10-16: the walkway north is ONE column, x=9, and both testers pushed
	// north at x=8 and x=10 — open water — while world.isPassable said true).
	if (!player.surfing && world.isSurfable(tx, ty)) hud.textContent = 'Deep water — you can\'t walk on it. SURF would carry you across.';
};

// EventScript_FallDownHole: the player vanishes, SE_FALL, then warphole lands you
// at the same x, y on the floor below
function fallThroughFloor(mapId) {
	const x = player.tx, y = player.ty;
	S.loading = true;
	player.falling = true;
	sfx('ledge');
	setTimeout(async () => {
		try { await warpTo(mapId, null, x, y); }
		finally { player.falling = false; S.loading = false; }
	}, 450);
}

// Snow too deep to walk in: a map's `deepSnow: { areas: [[x0, y0, x1, y1], ..], ride: 'FLAG_..' }` lets a step into it only
// while that flag is set (the scene that puts you on a POKeMON's back sets it; a FLAG_TEMP_ one ends with the map). From
// snow you already stand in, the way out is open: a ride that ended there never holds you.
function deepSnowShut(x, y) {
	const snow = world.current?.map?.deepSnow;
	if (!snow || Story.getFlag(snow.ride)) return false;
	const at = (a, b) => snow.areas.some(([x0, y0, x1, y1]) => a >= x0 && a <= x1 && b >= y0 && b <= y1);
	return at(x, y) && !at(player.tx, player.ty);
}
player.stepRefused = (x, y, dir) => {
	if (castle.refuses(x, y)) return true;
	if (deepSnowShut(x, y)) { hud.textContent = 'The snow is too deep to walk through.'; return true; }
	if (!icyStairShut(world, x, y, dir)) return false;
	hud.textContent = 'The stairs are slick with ice. Crack every square of the floor once to open them.';
	return true;
};

player.onArrive = () => {
	// each completed step accrues Day Care EXP and incubates any egg
	// FLAME BODY / MAGMA ARMOR halve the steps an egg needs — previously
	// battle-only text on 20-odd species
	const swept = noStepAt(world, player.tx, player.ty);   // ice, a current, an arrow...: no step of yours (forced_moves.js)
	if (!swept) Daycare.step(battle.data, () => { hud.textContent = 'The Day Care egg is ready to hatch!'; },
		(S.party || []).some(m => m && m.curHP > 0 && (m.ability === 'flamebody' || m.ability === 'magmaarmor')) ? 2 : 1);
	if (!swept) massageStep();   // DAISY grooms one POKeMON every 500 steps (ow_partypick.js)
	// a cracked floor that gives way (Sky Pillar, Granite Cave, Mirage Tower,
	// Mt. Pyre): drop through to the floor below at the same spot (holes.js)
	const fallTo = crackedFloorStep(world, player);
	if (fallTo) { fallThroughFloor(fallTo); return; }
	// Icefall Cave 1F's thin ice cracks under you; cracked ice breaks, and you drop
	// to B1F at the same spot (icefall_ice.js)
	const ice = icefallIceStep(world, player.tx, player.ty, Story);
	if (ice === 'break') { fallThroughFloor('MAP_FOUR_ISLAND_ICEFALL_CAVE_B1F'); return; }
	if (ice === 'crack') sfx('hit_weak');
	// ...and so does the floor of Sootopolis and Snowpoint Gym, where every square must be cracked once (gym_ice.js)
	const snow = gymIceStep(world, player.tx, player.ty, Story);
	if (snow === 'break') { fallThroughFloor(iceFloorBelow(world)); return; }
	if (snow === 'crack') sfx('hit_weak');
	// a castle's battlefield answers every step: currents, hatches, storms (ow_castles.js)
	if (castle.step()) return;
	// warp tile?
	let w = world.warpAt(player.tx, player.ty);
	// a Ruins of Alph chamber's floor is solid until its UNOWN PUZZLE is solved
	if (ruinsFloorClosed(world.current.name, w)) w = null;
	// ...and its item-room wall stays a wall until it opens
	if (ruinsWallClosed(world.current.name, w)) w = null;
	// ...and Route 111's Mirage Tower door is sand while the tower is not there (mirage.js)
	if (mirageTowerDoorClosed(world.current.name, w)) w = null;
	// an ARROW warp (a cave mouth's MB_*_ARROW_WARP) is taken by heading its way,
	// never by stepping onto it from the side (field_control_avatar.c TryArrowWarp
	// wants the arrow's direction held). Regice's lap runs along Island Cave's
	// bottom row, straight across the exit at (8,29) (bug:1792491795239).
	if (w && arrowWarpDir(player.tx, player.ty) && arrowWarpDir(player.tx, player.ty) !== player.facing) w = null;
	// The regions past SINNOH lay some of their scenes on the doorstep itself (UNOVA: MARLON's house, the last badge check, the UNDELLA mouth of
	// SEASIDE CAVE). The scene comes first; whoever still stands in the door when it is over goes through it.
	if (w && Badges.isExtraRegion(Badges.regionOfMap(world.current.map?.id)) && !cutscene.blocking) {
		const x = player.tx, y = player.ty, map = world.current;
		if (checkCoordTrigger(() => { if (world.current === map && player.tx === x && player.ty === y) enterWarp(w); })) return;
	}
	if (w) { enterWarp(w); return; }
	afterStep();
};
// ...and standing on one, pushing the arrow's way into the wall takes it (once:
// the bump repeats every held frame, and warpTo only sets S.loading after its fade)
let arrowWarpAt = 0;
let sealSaidAt = -1e9;   // (when a sealed map edge last said why: holding the key into it does not repeat the line every step)
// The key that brought you through a door does not take you out again: a gate house's back doorway is entered going up
// and left going up, so whoever still held UP was put out at once. It counts anew once it has been let go (ow_loop.js tick).
export function tryArrowWarpBump() {
	if (S.loading || cutscene.blocking || dialog.blocking || battle.blocking) return false;
	if (performance.now() - arrowWarpAt < 1500) return false;
	const d = arrowWarpDir(player.tx, player.ty);
	if (!d || d !== player.facing || d === player.heldThrough) return false;
	const w = world.warpAt(player.tx, player.ty);
	if (!w || ruinsFloorClosed(world.current.name, w) || ruinsWallClosed(world.current.name, w)) return false;
	arrowWarpAt = performance.now();
	enterWarp(w);
	return true;
}
// Loaded past SINNOH. Your place is saved as you step on to a tile, before its scene: with the page closed while the scene
// spoke, you came back beyond whoever was sending you home, and went on past them. So a scene due on your tile plays now.
// And with no step to take (a door whose tile is walled in, the people of a scene that broke off standing all round you)
// the tile's door opens by itself, for no step means nothing that a step starts.
export function freeBoxedIn() {
	if (S.loading || cutscene.blocking || dialog.blocking || battle.blocking || player.moving || player.surfing) return false;
	if (!Badges.isExtraRegion(Badges.regionOfMap(world.current?.map?.id))) return false;
	if (checkCoordTrigger()) return true;
	const { tx, ty } = player;
	const open = (x, y) => world.isPassable(x, y) && !world.isSurfable(x, y) && !player.blocked?.(x, y);
	const way = Object.entries({ up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }).some(([dir, [dx, dy]]) =>
		((world.isLedge(tx, ty, dir) || world.isLedge(tx + dx, ty + dy, dir)) && open(tx + 2 * dx, ty + 2 * dy))   // (UNOVA's ledges are jumped from the tile itself)
		|| (open(tx + dx, ty + dy) && !world.edgeBlocked(tx, ty, dir) && !world.wallBetween(tx, ty, dir) && !world.heightBlocked(tx, ty, dir, player.elev)));
	if (way) return false;
	const w = world.warpAt(tx, ty);
	if (w) enterWarp(w);
	return !!w;
}
const ARROW_WARPS = { 0x62: 'right', 0x63: 'left', 0x64: 'up', 0x65: 'down' };
function arrowWarpDir(x, y) { return ARROW_WARPS[world.behaviorAt(x, y)] || null; }
function enterWarp(w) {
	player.heldThrough = player.facing;
	{
		const dest = parseInt(w.dest_warp_id, 10);
		if (dest === -1) { backWarp(); return; } // backward warp — never gated
		// POKeMON TOWER 6F: the stairs to 7F are the MAROWAK ghost's to guard. Its two trigger tiles turn you back, but a
		// player already STANDING on one (a save or a reload made while its words were up leaves you there) could step
		// on to the stairs and go up with the ghost never met: MR. FUJI rescued, the scene never played (tester report
		// 2026-11-11). The stairs themselves ask the ghost now: until it is laid to rest they run its script instead.
		if (world.current.name === 'PokemonTower_6F' && /POKEMON_TOWER_7F/.test(w.dest_map || '') && !Story.getVar('VAR_MAP_SCENE_POKEMON_TOWER_6F') && S.mapScripts && S.mapScripts.PokemonTower_6F_EventScript_MarowakGhost) {
			if (!cutscene.blocking) runScriptLabel('PokemonTower_6F_EventScript_MarowakGhost');
			return;
		}
		// TRICK HOUSE doors: the maze exit wants the scroll, the entrance door
		// leads to the CURRENT puzzle, and the End room lets out at the entrance
		const th = trickWarp(w);
		if (th === 'blocked') return;
		if (th) { warpTo(th.map, th.warp); return; }
		// SHOAL CAVE tides: high water floods the deep rooms, swaps the inner room
		const sh = shoalWarp(w);
		if (sh === 'blocked') return;
		if (sh) { warpTo(sh.map, sh.warp); return; }
		// TRAINER HILL: no climb without a run, no stairs past standing guards
		if (hillWarp(w) === 'blocked') return;
		// leaving the park mid-Bug-Contest means the judging happens at the gate
		// (only FROM the park: arriving at a gate from Route 35/36 isn't leaving it)
		if (bugContest.active && world.current.map.id === 'MAP_NATIONAL_PARK' && /NATIONAL_PARK_GATE/.test(w.dest_map)) {
			warpTo(w.dest_map, w.dest_warp_id);
			setTimeout(() => endBugContest(), 700);
			return;
		}
		// strict-corridor / gym-door gate: block entering a map the current stage
		// hasn't unlocked (the player stays on the door tile)
		const destFile = world.fileFor(w.dest_map);
		// Leaving a POKeMON CENTER is never gated: you must always be able to step back
		// out into the town you're standing in. (A portal could drop you in a town above
		// your shared tier; the badge gate then trapped you INSIDE its PC — you'd walk in
		// and never get out. This also frees any save already stuck that way.)
		const leavingPC = /poke\w*center/i.test(world.current.map?.id || world.current.name || '');
		// Nor is climbing back out of an ice gym's cellar: the floor dropped you there, and it has no other way out
		const qb = (destFile && !leavingPC && !underIce(world)) ? Quest.blocked(playerRegion(), destFile, world.current.name) : null;
		if (qb) { maybePortalTutorial(qb); return; } // silent strand backstop — the physical blocker shows the reason
		warpTo(w.dest_map, w.dest_warp_id);
		return;
	}
}
// the rest of a completed step that took no warp
function afterStep() {
	// crossed into a connection?
	const lay = world.current.layout;
	const outside = player.tx < 0 || player.tx >= lay.width || player.ty < 0 || player.ty >= lay.height;
	if (outside) {
		const hit = world.connectionAt(player.tx, player.ty);
		if (hit) {
			// no POKeMON yet (new-game intro): don't wander onto wild routes — bounce
			// back into town and point the player at the lab
			if (!S.party) {
				player.setTile(Math.max(0, Math.min(player.tx, lay.width - 1)), Math.max(0, Math.min(player.ty, lay.height - 1)));
				dialog.open("It's not safe to go out without a POKeMON!\n\nVisit the POKeMON LAB and get your first partner.");
				return;
			}
			// strict-corridor gate: block crossing into an area this quest stage hasn't
			// unlocked yet — bounce the player back inside (backtracking is never gated)
			const qb = Quest.blocked(playerRegion(), hit.conn.name, world.current.name);
			if (qb) {
				// the backstop: where a physical blocker stands on the near side, IT shows the reason and you never get here.
				// Where none does (Route 15's west edge into FUCHSIA CITY), this was a silent bounce: the edge looked open and
				// simply did not work, and a tester filed it as a broken connection (2026-11-12). So the edge says why.
				maybePortalTutorial(qb);
				player.setTile(Math.max(0, Math.min(player.tx, lay.width - 1)), Math.max(0, Math.min(player.ty, lay.height - 1)));
				if (qb.msg && !dialog.blocking && performance.now() - sealSaidAt > 2500) { sealSaidAt = performance.now(); dialog.open(qb.msg); }
				return;
			}
			crossConnection(hit); return;
		}
	}
	// a coord_event trigger on this tile (var-gated) runs its ported story script.
	// Guard it: a throwing plot script must not break stepping onto the tile.
	// The place is saved only if none does: whoever turns you back here (VALOR LAKEFRONT, JUBILIFE's north) stops a STEP onto
	// his tile, so a reload while he speaks must not leave you standing on it, free to walk on. It puts you before it instead.
	try {
		if (!cutscene.blocking && checkCoordTrigger()) { if (!cutscene.blocking) savePos(); return; }
		savePos();
		if (!cutscene.blocking) checkOnFrame();
	} catch (e) { console.warn('[plot] coord/onFrame trigger failed', e); if (cutscene.blocking) cutscene.stop(); }
	// Island Cave: the step that finishes Regice's lap back under the braille opens
	// the wall (field_control_avatar.c -> IslandCave_EventScript_OpenRegiEntrance)
	if (!cutscene.blocking && shouldDoBrailleRegicePuzzle()) { runScriptLabel('IslandCave_EventScript_OpenRegiEntrance'); return; }
	// a due awakening beat on this map (e.g. WALLACE's pointer right after the clash)
	try { if (!cutscene.blocking) checkAwakeningTrigger(); } catch (e) { console.warn('[awakening] step trigger failed', e); if (cutscene.blocking) cutscene.stop(); }
	// SINNOH is won: HOOPA lets go of the rings (ow_rings.js)
	if (checkRingScene()) return;
	// a phone call one of UNOVA's scenes left to come (ow_unova.js)
	if (checkUnovaCall()) return;
	// a static legendary sitting on this tile
	if (!cutscene.blocking && !battle.blocking && checkLegendaryTrigger()) return;
	// trainer sight lines take priority over grass
	if (!battle.blocking && trainers.checkSight(player.tx, player.ty, player.elev)) { sfx('notice'); return; }
	// ice, a current, an arrow tile, a slide: the ground took you here, so nothing below counts it as a step
	if (noStepAt(world, player.tx, player.ty)) { decorStep(); return; }
	// SAFARI GAME: every step in the zone burns the meter, and the step that
	// empties it ends the game on the spot (no encounter on the way out)
	if (safari.on && safariZoneOf(world.current.map.id)) {
		safari.steps--;
		saveSafari();
		PB.feederStep();   // DecrementFeederStepCounters
		if (safari.steps <= 0) { endSafari('PA: Ding-dong! Your SAFARI GAME is over!'); return; }
		if (safari.steps === 50) hud.textContent = 'PA: Only 50 steps left in your SAFARI GAME!';
	}
	// REPEL burns a step, and announces the moment it runs out (that message is
	// the whole reason the item feels responsive)
	if (S.repelSteps > 0) {
		S.repelSteps--;
		safeSaveStr(REPEL_KEY, String(S.repelSteps));
		if (S.repelSteps === 0) repelWoreOff();
	}
	// a playing flute fades with the steps
	if (S.fluteState.steps > 0) {
		S.fluteState.steps--;
		if (S.fluteState.steps === 0) { S.fluteState.mode = null; hud.textContent = "The flute's melody faded away."; }
		saveFlute();
	}
	// ambient step fx: rustle the grass / print the sand under the new tile
	spawnStepFx();
	ashStep();     // the ash comes off the grass, and into the SOOT SACK (ash.js)
	decorStep();   // a mat, a balloon, the slide (ow_decor.js)
	// a PHONE call rings instead of this step's encounter roll (never mid-scene)
	if (phoneStep(battle.blocking || cutscene.blocking || dialog.blocking || trainers.engaging || safari.on)) return;
	// wild encounter?
	if (!battle.blocking) {
		// guard: this runs inside the rAF step loop, where a throw is silent and
		// kills movement outright — `party` is not guaranteed to be populated yet
		const lead = Array.isArray(S.party) ? S.party.find(m => m && m.curHP > 0) : null;
		// CLEANSE TAG: held by the LEAD, it wards off a third of would-be
		// encounters. A ¥1000 buyable whose payload nothing read until now.
		if (Bag.ITEMS[lead?.heldItem]?.held?.cleanseTag && Math.random() < 1 / 3) return;
		// the Bug-Catching Contest swaps in its own bug table while it runs;
		// the BLACK FLUTE hushes normal encounters, the WHITE one doubles them
		const repelLv = S.repelSteps > 0 ? (lead?.level || 0) : 0;
		const rollOnce = () => encounters.roll(world.current.map.id, world, player.tx, player.ty, player.surfing, repelLv);
		const pick = bugContestRoll()
			|| (S.fluteState.mode === 'black' && S.fluteState.steps > 0 ? null
				: rollOnce() || (S.fluteState.mode === 'white' && S.fluteState.steps > 0 ? rollOnce() : null));
		if (pick) {
			// a roamer on this route takes over half of the encounters here
			const roam = roamerHere();
			if (roam && Math.random() < 0.5) { startRoamerBattle(roam); return; }
			startWildBattle(pick);
		}
	}
};

