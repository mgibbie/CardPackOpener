// ow_places.js — place-specific systems: blacking out and heal points, the SAFARI GAME, museum paintings, ruins words, fossils and New Mauville.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as PB from './pokeblock.js';
import * as Story from './events.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import { buildMon as battleBuildMon } from './battle.js';
import { CATS } from './contest.js';
import { META } from './engine.js';
import { Journal } from './journal.js';
import { battle, cutscene, dialog, encounters, evolution, hud, player, world } from './ow_core.js';
import { wildEncounterLevel } from './ow_scaling.js';
import { everywhere as swapEverywhere } from './species_swaps.js';
import { offerNickname } from './ow_screens.js';
import { S } from './ow_state.js';
import { CONTEST_KEY, bugContestCatch, contestProgress, contestSpriteFor, rollUnownLetter } from './ow_venues.js';
import { addCaught, healParty, leadMon, saveParty } from './party.js';
import { battleWeatherNow } from './ow_weather.js';
import * as Dex from './pokedex.js';
import * as Quest from './quest.js';
import { safeLoad, safeSave } from './safestore.js';
import { addDecor, decorOwned } from './hoenn_decor.js';
import { sfx } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { playerRegion } from './ow_progression.js';
import { dexMilestoneCheck, riftSpecies } from './ow_follower.js';
import { clearPartner, partnerBattle } from './sinnoh_partners.js';
import { moveToMap, warpTo } from './ow_transitions.js';


// ---------- blacking out ----------
// Where you wake up after losing. Recorded at a POKeMON CENTER nurse (and at
// MOM's, which heals the same way), persisted so it survives a reload, and
// falling back to the region's home town for a save that has never healed.
const HEAL_KEY = 'magepunk_healpoint_v1';
export function noteHealPoint() {
	if (S.visiting) return;   // a friend's CENTER is no place of yours to wake up in
	safeSave(HEAL_KEY, {
		map: world.current.name, x: player.tx, y: player.ty,
		name: world.current.map?.name || world.current.name,
	});
}
export function healPoint() {
	const hp = safeLoad(HEAL_KEY, null);
	if (hp && hp.map) return hp;
	const home = Quest.START[playerRegion()];
	return home ? { map: home, x: null, y: null, name: home } : null;
}
/** How a place is said out loud: a map's name is its file's (KalosVanivilleTown, PewterCity_PokemonCenter_1F) */
export function saidPlace(name) {
	const m = /^(.*?)_?(?:Pok[eé]mon_?|Poke)?Cent(?:er|re)(?=$|_|\d).*$/i.exec(name), bare = (m && m[1]) || name;
	const said = bare.replace(/^(Paldea|Hisui|Galar|Alola|Kalos|Unova|Sinnoh|Hoenn2|JohKanto)_?(?=[A-Z])/, '').replace(/_/g, ' ').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([a-zA-Z])(\d)/g, '$1 $2').toUpperCase();
	return m && m[1] ? 'the POKeMON CENTER of ' + said : said;
}
// Losing every POKeMON: heal, pay the toll, and wake up at the last centre.
// ONE shared path — nine battle-end handlers each just called healParty() in
// place, which is why losing cost nothing and left you standing where you fell.
// Facility runs (Trainer Hill, the Frontier) deliberately do NOT come here: a
// facility loss ends the run, it does not black you out.
const WHITEOUT_MONEY_FRACTION = 2;   // you lose 1/this of your money (the Gen 1-2 rule)
// EventScript_ResetEliteFour (pokefirered hall_of_fame.inc) / EverGrandeCity_HallOfFame_
// EventScript_ResetEliteFour (pokeemerald): both games run it on a WHITEOUT and at the
// HALL OF FAME, so the next League visit starts at the first room with its walk-in.
// Without it a lost run left the run state at the room you fell in, and the next
// visit re-closed Lorelei's entry with no walk-in — stuck on the entry warp again.
const ELITE_FOUR_RESET = {
	flags: ['FLAG_DEFEATED_LORELEI', 'FLAG_DEFEATED_BRUNO', 'FLAG_DEFEATED_AGATHA', 'FLAG_DEFEATED_LANCE', 'FLAG_DEFEATED_CHAMP',
		'FLAG_DEFEATED_ELITE_4_SIDNEY', 'FLAG_DEFEATED_ELITE_4_PHOEBE', 'FLAG_DEFEATED_ELITE_4_GLACIA', 'FLAG_DEFEATED_ELITE_4_DRAKE',
		'FLAG_SINNOH_DEFEATED_ELITE_4_SIDNEY', 'FLAG_SINNOH_DEFEATED_ELITE_4_PHOEBE', 'FLAG_SINNOH_DEFEATED_ELITE_4_GLACIA', 'FLAG_SINNOH_DEFEATED_ELITE_4_DRAKE'],
	vars: ['VAR_MAP_SCENE_POKEMON_LEAGUE', 'VAR_ELITE_4_STATE', 'VAR_SINNOH_ELITE_4_STATE'],
};
export function resetEliteFour() {
	for (const f of ELITE_FOUR_RESET.flags) if (Story.getFlag(f)) Story.clearFlag(f);
	for (const v of ELITE_FOUR_RESET.vars) if (Story.getVar(v)) Story.setVar(v, 0);
}
// THE LEAGUE'S LOBBY. In FireRed you cannot leave an Elite Four run except by losing (Fly does not work indoors), so
// you only ever stand in the Indigo Plateau POKeMON CENTER between runs. Here Fly works from inside the League, and
// a player who flew out to heal came back through the lobby door onto LORELEI's entry warp with the run still
// "started": her entry stays sealed and the walk-in (scene 0 only) never plays, so they could not go on (tester
// reports 2026-11-11, twice). Crystal has the rule this needs (IndigoPlateauPokecenter1F's PrepareElite4 callback
// resets the rooms whenever you are in the lobby), so KANTO's lobby does the same: arriving there ends any run in
// progress, and the next walk through the door starts one. KANTO's own flags and scene only: HOENN's rooms are open
// (no seal to be shut out by), and its run is not this lobby's to end.
const KANTO_LEAGUE_LOBBY = 'IndigoPlateau_PokemonCenter_1F';
const KANTO_LEAGUE_RUN = { flags: ['FLAG_DEFEATED_LORELEI', 'FLAG_DEFEATED_BRUNO', 'FLAG_DEFEATED_AGATHA', 'FLAG_DEFEATED_LANCE'], vars: ['VAR_MAP_SCENE_POKEMON_LEAGUE'] };   // (not FLAG_DEFEATED_CHAMP: a champion who was never crowned is healed from it on load, ow_progression.js)
/** Arriving on `mapName`: in KANTO's League lobby, a League run in progress is over. -> true if one was reset */
export function leagueLobbyArrival(mapName) {
	if (mapName !== KANTO_LEAGUE_LOBBY) return false;
	let any = false;
	for (const f of KANTO_LEAGUE_RUN.flags) if (Story.getFlag(f)) { Story.clearFlag(f); any = true; }
	for (const v of KANTO_LEAGUE_RUN.vars) if (Story.getVar(v)) { Story.setVar(v, 0); any = true; }
	return any;
}
export function whiteOut() {
	resetEliteFour();
	clearPartner();   // (SINNOH: whoever was with you waits where you met them)
	const lost = Math.floor(Bag.getMoney() / WHITEOUT_MONEY_FRACTION);
	if (lost > 0) Bag.spend(lost);
	healParty(S.party);
	saveParty(S.party);
	const hp = healPoint();
	const where = hp && hp.name ? saidPlace(hp.name) : 'the last POKeMON CENTER';
	const lines = ['You have no POKeMON that can fight!', '', 'You scurried back to ' + where + '...'];
	if (lost > 0) lines.push('', 'You panicked and dropped $' + lost.toLocaleString() + '.');
	dialog.open(lines.join('\n'), () => {
		if (!hp) { hud.textContent = 'Party healed.'; return; }
		if (hp.x == null) moveToMap(hp.map); else moveToMap(hp.map, hp.x, hp.y);
	});
}

export let lastOutdoor = null;
export function noteOutdoor() {
	if (S.visiting) return;
	const t = world.current?.map?.map_type || '';
	if (t !== 'MAP_TYPE_INDOOR' && t !== 'MAP_TYPE_UNDERGROUND' && !world.current?.map?.indoor) {
		lastOutdoor = { map: world.current.name, x: player.tx, y: player.ty };
	}
}

// PICKUP afield: after a wild win, an idle-handed Pickup mon may scoop something
// up — the classic free-items loop, previously battle-only ability text.
const PICKUP_TABLE = ['potion', 'superpotion', 'pokeball', 'greatball', 'ultraball',
	'oranberry', 'sitrusberry', 'revive', 'fullheal', 'rarecandy'];
export function pickupCheck() {
	for (const mon of S.party || []) {
		if (!mon || mon.curHP <= 0 || mon.ability !== 'pickup' || mon.heldItem) continue;
		if (Math.random() >= 0.1) continue;
		const id = PICKUP_TABLE[Math.floor(Math.random() * PICKUP_TABLE.length)];
		mon.heldItem = id;
		hud.textContent = `${mon.name} picked up a ${Bag.ITEMS[id].name}!`;
		saveParty(S.party);
		break;    // one find per battle, like the cartridge
	}
}

// ---------- SAFARI GAME ----------
// The Safari Zones shipped as plain routes: normal battles, no fee, no balls,
// no step meter. Real safari rules now — pay at the door, 30 SAFARI BALLS,
// 600 steps, catch-only battles (battle.js safariBall/Bait/Rock). The session
// persists so a reload mid-game resumes it.
const SAFARI_ZONES = {
	// FireRed's four areas (NORTH was de-dup-renamed KANTO_) enter via Fuchsia
	MAP_SAFARI_ZONE_CENTER: 'fr', MAP_SAFARI_ZONE_EAST: 'fr',
	MAP_SAFARI_ZONE_WEST: 'fr', MAP_KANTO_SAFARI_ZONE_NORTH: 'fr',
	// Emerald's six areas enter via Route 121
	MAP_SAFARI_ZONE_NORTH: 'hoenn', MAP_SAFARI_ZONE_SOUTH: 'hoenn',
	MAP_SAFARI_ZONE_SOUTHWEST: 'hoenn', MAP_SAFARI_ZONE_SOUTHEAST: 'hoenn',
	MAP_SAFARI_ZONE_NORTHWEST: 'hoenn', MAP_SAFARI_ZONE_NORTHEAST: 'hoenn',
};
const SAFARI_GATES = { fr: 'MAP_FUCHSIA_CITY_SAFARI_ZONE_ENTRANCE', hoenn: 'MAP_ROUTE121_SAFARI_ZONE_ENTRANCE' };
const SAFARI_FEE = 500, SAFARI_BALLS = 30;
// safari_zone.c EnterSafariMode: FireRed's counter starts at 600, Emerald's at 500
const SAFARI_STEPS = { fr: 600, hoenn: 500 };
// the decomp gates' own scene vars: FRLG's entrance runs ExitEarly / ExitWarpIn /
// ExitWalkIn off VAR_MAP_SCENE_FUCHSIA_CITY_SAFARI_ZONE_ENTRANCE (2 = a game is
// running), Emerald's off VAR_SAFARI_ZONE_STATE
const SAFARI_SCENE_VARS = ['VAR_MAP_SCENE_FUCHSIA_CITY_SAFARI_ZONE_ENTRANCE', 'VAR_SAFARI_ZONE_STATE'];
export let safari = safeLoad('magepunk_safari_v1', null) || { on: false, zone: null, balls: 0, steps: 0 };
export function safariZoneOf(mapId) { return SAFARI_ZONES[mapId] || null; }
export function saveSafari() { safeSave('magepunk_safari_v1', safari); }
export function endSafari(reason) {
	const zone = safari.zone;
	PB.resetFeeders();   // ClearAllPokeblockFeeders
	safari = { on: false, zone: null, balls: 0, steps: 0 };
	saveSafari();
	// the game this ended is over for the decomp gates too: a scene var left at
	// "running" would greet the warp back with FRLG's "leave early?" prompt
	for (const v of SAFARI_SCENE_VARS) if (Story.getVar(v)) Story.setVar(v, 0);
	if (reason) dialog.open(reason, () => { if (zone) warpTo(SAFARI_GATES[zone], 0); });
}
// the decomp entrance's `special EnterSafariMode` (after its own checkmoney +
// removemoney 500): start the session — 30 SAFARI BALLS and the game's step
// count — without charging again. The zone is the gate's (Fuchsia = FireRed).
export function enterSafariMode() {
	const zone = /FUCHSIA/.test(world.current?.map?.id || '') ? 'fr' : 'hoenn';
	PB.resetFeeders();   // ClearAllPokeblockFeeders
	safari = { on: true, zone, balls: SAFARI_BALLS, steps: SAFARI_STEPS[zone] };
	saveSafari();
}
// `special ExitSafariMode`: the decomp's exit scripts end the game themselves
// (and do their own walking / warping)
export function exitSafariMode() {
	PB.resetFeeders();
	safari = { on: false, zone: null, balls: 0, steps: 0 };
	saveSafari();
}
// on every map entry: offer the game at the zone's doorstep, or end a running
// game the moment the player is neither in a play area nor a zone rest house
export function checkSafariGate() {
	const id = world.current?.map?.id || '';
	const zone = safariZoneOf(id);
	if (zone && !safari.on) {
		if (cutscene.blocking || dialog.blocking) return;
		dialog.open(`PA: Welcome to the SAFARI GAME!\n$${SAFARI_FEE} buys ${SAFARI_BALLS} SAFARI BALLS and ${SAFARI_STEPS[zone]} steps.\n\nZ = Play    X = Walk back out`, key => {
			if (key === 'x') { warpTo(SAFARI_GATES[zone], 0); return; }
			if (!Bag.spend(SAFARI_FEE)) {
				dialog.open("PA: You can't afford the entry fee...", () => warpTo(SAFARI_GATES[zone], 0));
				return;
			}
			safari = { on: true, zone, balls: SAFARI_BALLS, steps: SAFARI_STEPS[zone] };
			PB.resetFeeders();
			saveSafari();
			hud.textContent = `SAFARI GAME start! ${SAFARI_BALLS} balls, ${SAFARI_STEPS[zone]} steps.`;
		});
	} else if (safari.on && !zone && !/REST_HOUSE|SECRET_HOUSE/.test(id)
		// back at FireRed's gate mid-game: its ExitEarly scene asks "leave early?" and
		// either ends the game (ExitSafariMode) or sends you back in with it running
		&& !(id === SAFARI_GATES.fr && Story.getVar(SAFARI_SCENE_VARS[0]) === 2)) {
		// walked out through a gate (or flew away): the game ends quietly
		endSafari(null);
		hud.textContent = 'PA: Thanks for playing the SAFARI GAME!';
	}
}

export function startWildBattle(pick, forceDouble) {
	if (!S.party || !leadMon(S.party)) return;
	// a wild Unown always rolled as the base "unown" (letter A) because no other
	// letter had a species entry. Now each letter is its own species, so pick one
	// at random — A..Z always, and ! / ? once every Ruins puzzle is solved.
	if (pick.id === 'unown') pick = { ...pick, id: rollUnownLetter() };
	// RANSEI RIFT (post-Champion): a slice of wild encounters tears open into
	// the imported fakemon — the only place they appear in the wild
	if (Math.random() < 0.05 && Badges.isChampion?.(playerRegion())) {
		const rift = riftSpecies();
		if (rift) {
			pick = { id: rift, level: pick.level };
			hud.textContent = 'The air crackles — a rift tears open!';
		}
	}
	// the owner's species swaps: "wherever this one appears" also covers the rift and the picks made off the tables
	pick = { ...pick, id: swapEverywhere(pick.id) };
	// JohKanto scales its wilds to the party (wildEncounterLevel). The scaler is
	// region-guarded itself, so this is a no-op everywhere else.
	pick = { ...pick, level: wildEncounterLevel(pick.level) };
	Dex.markSeen(pick.id);
	// SAFARI GAME encounters run catch-only against the LIVE session object
	// (battle.js burns its balls in place); hordes never spawn there
	const inSafari = !!(safari.on && safariZoneOf(world.current.map.id));
	// a slice of grass encounters are horde-style double battles
	// (SINNOH: beside someone who walks with you, always)
	const pal = inSafari ? null : partnerBattle();
	const second = !inSafari && (pal || ((forceDouble || Math.random() < 0.1)
		&& S.party.filter(m => m.curHP > 0).length >= 2))
		? encounters.pick(world.current.map.id) : null;
	if (second) { second.level = wildEncounterLevel(second.level); Dex.markSeen(second.id); }
	battle.endSpec = { kind: 'wild', ...pal?.end };
	const onEnd = result => wildBattleEnd(result, inSafari);
	// special-ball context: how we ran into it (LURE BALL) + dex ownership (REPEAT BALL)
	const catchCtx = { method: pick.method || (player.surfing ? 'surf' : 'walk'), owns: id => Dex.isCaught(id) };
	battle.start(pal ? pal.party : S.party, pick.id, pick.level, pal ? pal.after(onEnd) : onEnd,
		second, { weather: battleWeatherNow(), partner: pal?.partner || null, safari: inSafari ? safari : null, catchCtx,
			// PickWildMonNature: a POKeBLOCK FEEDER within 5 tiles turns 80% of
			// Safari natures toward one that likes its flavor
			pickNature: inSafari ? () => PB.feederNature(PB.feederInRange(world.current.map.id, player.tx, player.ty)) : null });
}

// the standard wild-battle ending — shared by live battles and RESUMED ones
// (a battle abandoned by leaving the page reconstructs this from its endSpec)
export function wildBattleEnd(result, inSafari) {
	if (result === 'defeat') {
		whiteOut();
	} else if (result === 'caught' && battle.lastCaught) {
		// during the Bug-Catching Contest the catch becomes the single kept
		// entry — it joins the party at the judging, not here
		if (!bugContestCatch(battle.lastCaught)) {
			Dex.markCaught(battle.lastCaught.speciesId); dexMilestoneCheck();
			const where = addCaught(S.party, battle.lastCaught);
			hud.textContent = `${battle.lastCaught.name} ${where === 'party' ? 'joined the party!' : 'was sent to the box'}`;
			offerNickname(battle.lastCaught);
		}
	} else {
		saveParty(S.party);
	}
	if (result === 'victory') { evolution.check(S.party, battle.data); pickupCheck(); }
	if (inSafari) {
		saveSafari();   // the battle burned balls on the shared session
		if (safari.balls <= 0) endSafari('PA: You are out of SAFARI BALLS! Your SAFARI GAME is over!');
	}
}

// ---------- museum paintings, ruins words, fossils, New Mauville ----------
// Small one-shot venue events, remembered together in magepunk_events_v1.
const EVENTS_KEY = 'magepunk_events_v1';
export function miscEvents() { return safeLoad(EVENTS_KEY, {}); }
export function saveMiscEvents(e) { safeSave(EVENTS_KEY, e); }

// LILYCOVE MUSEUM 2F — the contest capstone: winning a MASTER rank hangs
// your Pokémon's portrait in its category's frame (recorded at the win;
// older master ribbons on party mons backfill on sight).
export const MUSEUM_PAINTINGS = {
	cool: [[2, 6], [3, 6]], beauty: [[10, 6], [11, 6]], cute: [[18, 6], [19, 6]],
	smart: [[6, 10], [7, 10]], tough: [[14, 10], [15, 10]],
};
export function museumBackfill() {
	const p = contestProgress();
	p.paintings = p.paintings || {};
	let changed = false;
	for (const cat of CATS) {
		if (p.paintings[cat]) continue;
		const holder = (S.party || []).find(m => (m.ribbons || []).includes(`${cat}-master`));
		if (holder) { p.paintings[cat] = { species: holder.speciesId, name: holder.nickname || holder.name }; changed = true; }
	}
	if (changed) safeSave(CONTEST_KEY, p);
	return p.paintings;
}
export function museumPaintTalk(fx, fy) {
	const cat = Object.keys(MUSEUM_PAINTINGS).find(c => MUSEUM_PAINTINGS[c].some(([x, y]) => x === fx && y === fy));
	if (!cat) return;
	const paintings = museumBackfill();
	const art = paintings[cat];
	if (art) {
		const sp = battle.data.species[art.species];
		dialog.open(`"${art.name}" — a masterpiece portrait of the\n${cat.toUpperCase()} MASTER RANK champion.\n\nThe ${(sp?.name || art.species).toUpperCase()} seems to glow with pride.`);
	} else {
		dialog.open(`An empty frame, waiting.\n\nA small card reads: "Reserved for the next\n${cat.toUpperCase()} CONTEST MASTER RANK champion."`);
	}
}
export function museumCuratorTalk() {
	const n = Object.keys(museumBackfill()).length;
	if (n >= 5 && !decorOwned('glass_ornament') && addDecor('glass_ornament')) {
		sfx('item_get');
		Journal.add('The LILYCOVE MUSEUM gave you a GLASS ORNAMENT.');
		dialog.open('CURATOR: All five frames filled... you have given\nthis gallery its golden age. Please, take this\nin thanks!\n\nYou received the GLASS ORNAMENT!\nIt is for your SECRET BASE.');
		return;
	}
	dialog.open(n >= 5
		? 'CURATOR: All five frames filled... you have given\nthis gallery its golden age. Thank you!'
		: `CURATOR: This floor honors CONTEST champions.\n${n} of 5 frames hold a masterpiece so far.\n\nWin a MASTER RANK contest and the artist will\npaint your POKeMON for the gallery!`);
}
// the hung portraits, drawn over the 2F frames
export function drawMuseum(ctx, camX, camY) {
	if (world.current?.name !== 'LilycoveCity_LilycoveMuseum_2F') return;
	const paintings = contestProgress().paintings || {};
	for (const [cat, tiles] of Object.entries(MUSEUM_PAINTINGS)) {
		const art = paintings[cat];
		if (!art) continue;
		const img = contestSpriteFor(art.species);
		if (!img) continue;
		const [x0, y0] = tiles[0];
		const s = Math.min(26 / img.width, 26 / img.height);
		const w = img.width * s, h = img.height * s;
		ctx.imageSmoothingEnabled = false;
		ctx.drawImage(img, (x0 + 1) * META - w / 2 - camX, y0 * META - h + 10 - camY, w, h);
	}
}

// RUINS OF ALPH word rooms — the ancient inscriptions, plus a one-time find
const WORD_ROOMS = {
	RuinsOfAlphKabutoWordRoom: ['kabuto', '"THE SEA PARTED AND CARRIED OUR FRIENDS AWAY."'],
	RuinsOfAlphOmanyteWordRoom: ['omanyte', '"WE SPIRAL DOWN WHERE THE OLD TIDE SLEEPS."'],
	RuinsOfAlphAerodactylWordRoom: ['aerodactyl', '"ONCE THE SKY ITSELF THUNDERED WITH WINGS."'],
	RuinsOfAlphHoOhWordRoom: ['hooh', '"LIGHT DESCENDS ON WINGS OF SEVEN COLORS."'],
};
export function ruinsWordTalk() {
	const entry = WORD_ROOMS[world.current?.name];
	if (!entry) return;
	const [key, text] = entry;
	const ev = miscEvents();
	ev.words = ev.words || {};
	if (ev.words[key]) { dialog.open(`The ancient script crawls across the wall:\n\n${text}`); return; }
	ev.words[key] = 1;
	saveMiscEvents(ev);
	Bag.addItem('starpiece', 1);
	sfx('item_get');
	dialog.open(`The ancient script crawls across the wall:\n\n${text}\n\nSomething glitters in a crack below —\na STAR PIECE!`);
}

// MIRAGE TOWER: take ONE fossil and the other sinks with the tower's rumble —
// it resurfaces in the DESERT UNDERPASS. The FOSSIL MANIAC revives any fossil.
// LEGACY: the native stand-in for the decomp's own fossil scripts, which run now
// that the tower's specials are ported (mirage.js). No zone reaches these any
// more; a save that chose through them is carried over by reconcileMirageFossils.
export function fossilPick(which) {
	const ev = miscEvents();
	if (ev.mirage) { dialog.open('Only crumbled sandstone remains here.'); return; }
	const id = which === 'root' ? 'rootfossil' : 'clawfossil';
	ev.mirage = which;
	saveMiscEvents(ev);
	Bag.addItem(id, 1);
	sfx('item_get');
	Journal.add(`Pried the ${Bag.ITEMS[id].name} from Mirage Tower!`);
	dialog.open(`You pried out the ${Bag.ITEMS[id].name}!\n\nThe tower GROANS — sand pours from the walls,\nand the other fossil sinks out of sight...`);
}
export function fossilUnderpassTalk() {
	const ev = miscEvents();
	if (!ev.mirage) { dialog.open('A fossil is embedded deep in the rock.\nIt won\'t budge... yet.'); return; }
	if (ev.underpass) { dialog.open('The rock face is bare now.'); return; }
	const id = ev.mirage === 'root' ? 'clawfossil' : 'rootfossil';
	ev.underpass = true;
	saveMiscEvents(ev);
	Bag.addItem(id, 1);
	sfx('item_get');
	dialog.open(`The fossil that sank with MIRAGE TOWER —\nwashed down into the underpass!\n\nYou found the ${Bag.ITEMS[id].name}!`);
}
export const FOSSIL_MONS = { rootfossil: 'lileep', clawfossil: 'anorith', helixfossil: 'omanyte', domefossil: 'kabuto', oldamber: 'aerodactyl', skullfossil: 'cranidos', armorfossil: 'shieldon', coverfossil: 'tirtouga', plumefossil: 'archen' };
export function fossilManiacTalk() {
	const held = Object.keys(FOSSIL_MONS).find(id => Bag.count(id) > 0);
	if (!held) {
		dialog.open('FOSSIL MANIAC: Fossils! FOSSILS! I can wake the\nold life sleeping inside one — bring me any\nfossil you dig up!');
		return;
	}
	const species = FOSSIL_MONS[held];
	const name = (battle.data.species[species]?.name || species).toUpperCase();
	dialog.open(`FOSSIL MANIAC: A ${Bag.ITEMS[held].name}!! May I?! The old\nlife inside still dreams — I can WAKE it!\n\nRevive it into ${name}?   Z = Yes   X = No`, d => {
		if (d === 'x') return;
		const mon = battleBuildMon(species, 20, battle.data);
		if (!mon) return;
		Bag.consume(held);
		Dex.markCaught(species); dexMilestoneCheck();
		const where = addCaught(S.party, mon);
		saveParty(S.party);
		sfx('levelup');
		Journal.add(`The Fossil Maniac revived ${name} from the ${Bag.ITEMS[held].name}!`);
		dialog.open(`The machine hums... a heartbeat!\n\n${name} was revived!${where === 'box' ? '\n(Sent to the box.)' : ''}`);
	});
}

// NEW MAUVILLE: the runaway generator, waiting for someone to throw the switch
export function generatorTalk() {
	const ev = miscEvents();
	if (ev.newmauville) { dialog.open('The generator sleeps. The hum is gone.'); return; }
	dialog.open('The generator WHIRS wildly — the whole floor\nvibrates. A heavy switch juts from the console.\n\nThrow it?   Z = Yes   X = No', d => {
		if (d === 'x') return;
		const ev2 = miscEvents();
		ev2.newmauville = true;
		saveMiscEvents(ev2);
		Bag.addItem('thunderstone', 1);
		sfx('levelup');
		Journal.add('Shut down the runaway New Mauville generator!');
		dialog.open('KA-CHUNK. The hum dies to a whisper.\n\nA voice crackles from the intercom:\n"WAHAHA! That racket\'s finally done! WATTSON\nowes you one — take what\'s in the console!"\n\nYou found a THUNDERSTONE!');
	});
}
// A save that took its Mirage Tower fossil through the native stand-in (above)
// has it in miscEvents, not in the decomp's flags. Carry it over once, so the
// tower stays gone and the Underpass fossil is the other one: the tower's event
// is over (VAR_MIRAGE_TOWER_STATE 3, no collapse scene replayed), both tower
// fossils are gone, and the Underpass one is there until it was taken.
export function reconcileMirageFossils() {
	const ev = miscEvents();
	if (ev.mirage !== 'root' && ev.mirage !== 'claw') return false;
	if (Story.getFlag('FLAG_CHOSE_ROOT_FOSSIL') || Story.getFlag('FLAG_CHOSE_CLAW_FOSSIL')) return false;
	Story.setFlag(ev.mirage === 'root' ? 'FLAG_CHOSE_ROOT_FOSSIL' : 'FLAG_CHOSE_CLAW_FOSSIL');
	Story.setFlag('FLAG_HIDE_MIRAGE_TOWER_ROOT_FOSSIL');
	Story.setFlag('FLAG_HIDE_MIRAGE_TOWER_CLAW_FOSSIL');
	if (!Story.getVar('VAR_MIRAGE_TOWER_STATE')) Story.setVar('VAR_MIRAGE_TOWER_STATE', 3);
	if (ev.underpass) Story.setFlag('FLAG_HIDE_DESERT_UNDERPASS_FOSSIL');
	else Story.clearFlag('FLAG_HIDE_DESERT_UNDERPASS_FOSSIL');
	console.info('[mirage] carried the native fossil choice over:', ev.mirage, ev.underpass ? '(underpass taken)' : '');
	return true;
}

