// ow_transitions.js — map transitions: moveToMap/warpTo/flyTo, per-map script loading, Fly points (split from main.js).
import { choicePatches, sharedChoicePatches } from './choice.js';
import { applyFallthrough } from './fallthrough.js';
import { applySubvarFix } from './subvar_fix.js';
import { scriptVarPatches } from './crystal_scriptvar.js';
import { mapLayoutPatches } from './maplayout.js';
import { hoennPatches } from './hoenn_lost.js';
import { inTower, towerPatches } from './trainer_tower.js';
import { withHill } from './trainer_hill.js';
import { sinnohBorrowed, sinnohPatches, sinnohStrings } from './sinnoh_lost.js';
import { kalosPatches, kalosStrings } from './ow_kalos_legends.js';
import { phoneScriptOverrides } from './phone.js';
import { frontierStrings, withFrontier } from './ow_frontier_town.js';
import { pickPatches, pickStrings } from './ow_partypick.js';
import { getImage, getJSON } from './engine.js';
import { fellInSeafoam, isHole } from './forced_moves.js';
import * as Story from './events.js';
import * as Badges from './badges.js';
import * as Fly from './flydata.js';
import { arcade, battle, blockers, cutscene, dialog, encounters, hud, items, npcs, player, portals, services, trainers, world } from './ow_core.js';
import { stampDecor } from './ow_decor.js';
import { roamersOnMapChange, shoalFixup } from './ow_features.js';
import { silphDoorsApply, syncBikeFlags } from './ow_fieldmoves.js';
import { refreshFollower } from './ow_follower.js';
import { partnerNow } from './sinnoh_partners.js';
import { POS_KEY, savePos } from './ow_input.js';
import { checkAwakeningTrigger } from './ow_legendaries.js';
import { hillPrepFloor } from './ow_minigames.js';
import { syncMapBgm } from './ow_music.js';
import { checkSafariGate, noteHealPoint, noteOutdoor, reconcileMirageFossils } from './ow_places.js';
import { playerRegion } from './ow_progression.js';
import { setFlashLevel, showAreaBanner } from './ow_render.js';
import { S } from './ow_state.js';
import { arriveSky } from './ow_weather.js';
import { arriveTiles } from './ow_tiles.js';
import { castle } from './ow_castles.js';
import { checkIntroTrigger, checkOnFrame, checkRivalTrigger, checkVillainTrigger, runMapSetupScripts } from './ow_story.js';
import { seedUnova } from './ow_unova.js';
import { rowOf } from './regions_extra.js';
import { bugContestLeftPark, trickHouseOpenDoors } from './ow_venues.js';
import * as Quest from './quest.js';
import { safeLoad, safeSave } from './safestore.js';
import { loadMapRegions, syncRegionToMap } from './region_sync.js';
import { GATE_TEXT, blocksEntry } from './johkanto_gate.js';
import { applySailFix } from './sail_fix.js';
import { sfx } from './sound.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { fadeTo } from './ow_fade.js';
import {
	refreshObjective, sharedScripts,
} from './main.js';

// ---------- map transitions ----------
// per-map ported scripts + resolved text (lazy-loaded, cached)
// (cells that change with the story, all of them SINNOH's: sinnoh_mapfix.js. GAME_CLEAR by name: a map is read before you stand
// on it, and read while the region is still the last one, or none, the flag answers for that one)
world.flagSet = f => f === 'FLAG_SYS_GAME_CLEAR' ? Badges.isChampion('SINNOH') : !!Story.getFlag(f);
S.mapStrings = {}; S.mapScripts = {};
const scriptCache = new Map();
// what the banner calls a place: its `title`; on a map of UNOVA, whose names are file names, its section of the region (the
// floors of a cave share one, so the banner is not slid in again at each); else its name
const areaTitle = m => m.title || (/^MAPSEC_UNOVA_(.+)$/.exec(m.region_map_section || '')?.[1] || '').replace(/_/g, ' ') || m.name;
export async function loadMapScripts(stem) {
	S.mapScripts = {}; S.mapStrings = {};
	Story.setScriptMap(stem, !!world.current?.map?._crystal_tileset);   // its file-scoped `.equ` constants (and Crystal's own NUM_BADGES)
	syncBikeFlags();             // before its scripts read FLAG_GOT_BICYCLE / FLAG_GOT_POKE_FLUTE (Cycling Road gates, SNORLAX)
	if (!stem) return;
	if (!scriptCache.has(stem)) {
		const scr = await getJSON(`data/scripts/${stem}.json`).catch(() => null);
		let str = await getJSON(`data/strings/${stem}.json`).catch(() => ({}));
		// Emerald keeps a building's text in its 1F file: the Lavaridge Gym B1F
		// trainers' lines are LavaridgeTown_Gym_1F's. A floor map reads its 1F's
		// strings UNDER its own, so a label it names but does not define resolves
		// (their intros showed "...").
		const first = stem.replace(/_(B\d+F|\d+F)$/, '_1F');
		if (first !== stem) str = { ...(await getJSON(`data/strings/${first}.json`).catch(() => ({}))), ...str };
		// ...and the TRAINER TOWER and TRAINER HILL keep all of theirs in the lobby's
		const lobby = inTower(stem) ? 'TrainerTower_Lobby' : /^TrainerHill_/.test(stem) ? 'TrainerHill_Entrance' : stem;
		if (lobby !== stem) str = { ...(await getJSON(`data/strings/${lobby}.json`).catch(() => ({}))), ...str };
		const lent = await sinnohBorrowed(stem, getJSON, choicePatches);   // (Hoenn's own words, where a SINNOH script goes on into a Hoenn map's)
		scriptCache.set(stem, { scr: { ...lent.scr, ...scr }, str: { ...lent.str, ...str } });
	}
	const c = scriptCache.get(stem);
	// Both decomps keep script bodies OUTSIDE the map file — in data/scripts/*.inc,
	// in event_scripts.s, and in another map's file when several maps share one
	// (every Silph Co floor points at one door script; the Dotted Hole's basements
	// at 1F's). The engine loads exactly ONE map's file, so all of that resolved to
	// nothing and the object was mute. sharedScripts is the recovered table — the
	// FireRed/Emerald counterpart of crystal_stds.js.
	//
	// Merged UNDER the map's own labels, so a map that defines a label keeps its
	// own version; the shared copy is only ever a fallback. Merging here rather
	// than at each call site means runScriptLabel, `goto` and `call` all resolve
	// through it without knowing it exists.
	// + each label's restored multichoice (choice.js; a map's own copy still wins
	// over the shared one) + the PHONE's restored trainer scripts
	// + the decomp's label fall-through (fallthrough.js: the leaders' TMs)
	S.mapScripts = applySubvarFix(applyFallthrough(stem, applySailFix(withFrontier(stem, { ...sharedScripts, ...sharedChoicePatches(), ...(c.scr || {}), ...scriptVarPatches(stem), ...choicePatches(stem), ...pickPatches(stem, c.scr || {}), ...hoennPatches(stem), ...mapLayoutPatches(stem), ...towerPatches(stem), ...sinnohPatches(stem, c.scr || {}), ...kalosPatches(stem, c.scr || {}), ...phoneScriptOverrides(stem) })), !!world.current?.map?._crystal_tileset));
	S.mapStrings = { ...(c.str || {}), ...pickStrings(stem, c.str || {}), ...sinnohStrings(stem), ...kalosStrings(stem), ...frontierStrings(stem) };
	withHill(stem, S.mapScripts);   // TRAINER HILL's own commands
	// SINNOH: someone who joined you on another map still has what they say there
	const pal = partnerNow();
	if (pal?.script && pal.map && pal.map !== stem && !S.mapScripts[pal.script]) {
		const [scr, str] = await Promise.all([getJSON(`data/scripts/${pal.map}.json`).catch(() => ({})), getJSON(`data/strings/${pal.map}.json`).catch(() => ({}))]);
		S.mapScripts = { ...scr, ...S.mapScripts };
		S.mapStrings = { ...str, ...sinnohStrings(pal.map), ...S.mapStrings };
	}
	items.scriptsRead(S.mapScripts);
}

// fire-and-forget: warm the sprites a battle on THIS map would need (party
// back-sprites + the local encounter table's fronts) so a wild encounter
// doesn't stall on cold sprite fetches with the screen frozen. getImage
// memoizes, so battle start() finds these already resolved.
function warmBattleSprites() {
	try {
		const warm = f => { if (f) getImage(`data/pokemon/${f}`).catch(() => {}); };
		for (const m of S.party || []) if (m?.sprite) warm(m.sprite.replace(/\.(png|gif)$/, '-b.$1'));
		const groups = encounters.data?.[world.current?.map?.id] || {};
		const ids = new Set();
		for (const kind of ['land', 'water']) for (const s of groups[kind]?.slots || []) if (s.id != null) ids.add(s.id);
		let n = 0;
		for (const id of ids) { if (n++ >= 12) break; warm(battle.data?.species?.[id]?.sprite); }
	} catch { /* prefetch is best-effort */ }
}

// whoever strolls about does not walk onto a service's own people (services.js draws them; they are not in npcs.list)
npcs.taken = (tx, ty) => services.blocks(tx, ty);

// the per-map fix-ups a map needs every time it loads — on entry (refreshMapContent)
// AND on boot, which loads the saved map directly and used to skip them: a game
// resumed in Shoal Cave's high-tide Inner Room had none of its eight exits
// (playtest 2026-10-08); a resumed Silph floor / Trainer Hill floor
// likewise came back with its doors shut or its guards missing. The Trick House's
// door-opening is entry-only: on a boot the puzzle's own setup script lays its doors
// out (trickhouse3_test), and clearing their collision first undid that.
/** Your first step into a region past SINNOH, noted for good (<REGION>_BEGUN: its page of badges, the NEXT line). */
function firstAshore(label) {
	const r = rowOf(label);
	if (r?.region === 'UNOVA' || /^Unova/.test(label || '')) return seedUnova();   // (its story starts from a state of its own)
	if (!r || S.visiting || Story.getFlag(r.region + '_BEGUN')) return false;
	Story.setFlag(r.region + '_BEGUN');
	return true;
}
export function applyMapFixups(label, { boot = false } = {}) {
	if (!boot) trickHouseOpenDoors(label);
	if (firstAshore(label)) noteHealPoint();   // (before its people are placed: who is not there yet; and until a CENTER is found you wake up where you landed)
	shoalFixup(label);
	silphDoorsApply(label);
	castle.arrive();      // a castle's battlefield starts over, unless a save goes on there (ow_castles.js)
	stampDecor({ boot });   // the SECRET BASE's and the bedroom's decorations (ow_decor.js)
	hillPrepFloor(label); // must precede npcs.loadForMap — it injects the guards
	try { reconcileMirageFossils(); } catch (e) { console.warn('[mirage] fossil carry-over failed', e); }
}
/** What the place you stand in is called (`title`: its own name, without its region's). */
export const placeName = () => (world.current?.map ? areaTitle(world.current.map) : '') || '';
export async function refreshMapContent(label, fell = false) {
	await syncRegionToMap(world.current.name);   // before anything below reads the region
	setFlashLevel(0);   // a dark gym's own dark stays in the gym (its ON_TRANSITION sets it again)
	arriveSky();        // the new map's own weather, which its scripts may change below
	arriveTiles();      // a rotating-tile room starts over, unless you never left it
	S.strengthActive = false; S.strengthHinted = false; // STRENGTH must be re-used per map
	applyMapFixups(label);
	bugContestLeftPark(world.current.map.id);   // Fly / Dig / Rope out of the park ends it
	roamersOnMapChange();
	S.radioTune = null; S.radioStation = null; // leaving the room switches the radio off; map track resumes
	if (!/^SecretBase_/.test(label || '')) S.baseCtx = null; // left the base

	// the real games wipe the TEMP flag range on every map transition, BEFORE the
	// map's objects spawn (Emerald/FRLG ClearTempFieldEventData; Crystal HandleNewMap ->
	// ResetMapBufferEventFlags) — objects hidden by a temp flag (DRAGON SHRINE's elders,
	// the Cable Club friends) read the cleared value
	Story.clearTempFlags();
	await npcs.loadForMap();
	await trainers.loadForMap();
	npcs.list = npcs.list.filter(n => !trainers.list.some(t => t.ev === n.ev));
	services.loadForMap();
	arcade.loadForMap();
	blockers.loadForMap();
	portals.loadForMap();
	items.loadForMap();
	noteOutdoor();
	if (world.current.map._spawn) noteHealPoint();   // UNOVA's rule: walking into a CENTER is enough to wake up there
	await loadMapScripts(world.current.name);
	hud.textContent = placeName() || label;
	// classic sliding area-name banner on entering a new OUTDOOR area (not buildings)
	if (world.current.map.map_type !== 'MAP_TYPE_INDOOR' && !world.current.map.indoor) showAreaBanner(placeName());
	// arriving on a Fly-destination map registers it so you can fly back later
	if (!S.visiting) markFlyPoint(world.current.map.id);   // (not a town you only see on a visit to a friend)
	savePos();
	S.loading = false;
	refreshFollower();
	warmBattleSprites();
	// run this map's ON_TRANSITION script (story vars, scene setup), then check
	// for an ON_FRAME auto-cutscene now that the map is set up. Guard the ported
	// plot triggers: a throwing story script must not break map entry itself
	// (the map is already loaded + loading cleared above).
	await runMapSetupScripts(false, { travel: true });
	if (fell) fellInSeafoam(world, player, Story);
	try { checkOnFrame(); } catch (e) { console.warn('[plot] onFrame failed', e); if (cutscene.blocking) cutscene.stop(); }
	// a post-battle beat that was won before the game could run it (see above)
	S.postBattleCatchUpArmed = true;   // fired by the tick once the screen is free (see there)
	// a partyless new-game player who has reached the region's lab: run the
	// professor greeting + on-screen starter pick (Fork B authentic open)
	try { checkIntroTrigger(); } catch (e) { console.warn('[intro] trigger failed', e); }
	// villain-arc boss confrontation on entering an evil-team location
	try { checkVillainTrigger(); } catch (e) { console.warn('[villain] trigger failed', e); if (cutscene.blocking) cutscene.stop(); }
	// the recurring cross-region rival intercepts you at the current tier's gym town
	try { checkRivalTrigger(); } catch (e) { console.warn('[rival] trigger failed', e); if (cutscene.blocking) cutscene.stop(); }
	// Hoenn legendary-awakening beats (post-climax): KYOGRE/GROUDON clash -> RAYQUAZA
	try { checkAwakeningTrigger(); } catch (e) { console.warn('[awakening] trigger failed', e); if (cutscene.blocking) cutscene.stop(); }
	// the safari PA speaks the moment you cross into (or out of) the zone
	try { checkSafariGate(); } catch (e) { console.warn('[safari] gate check failed', e); }
	syncMapBgm();
	refreshObjective();
}

// visited Fly points (magepunk_flypoints); a town unlocks when you first stand on it
let flyPoints = null;
function loadFlyPoints() {
	if (flyPoints) return flyPoints;
	const fp = safeLoad('magepunk_flypoints', []);
	flyPoints = new Set(Array.isArray(fp) ? fp : []);
	return flyPoints;
}
export function markFlyPoint(mapId) {
	if (!mapId || !Fly.REGION_OF[mapId] || S.visiting) return;   // (not by way of a friend's world: ow_pvp.js)
	const fp = loadFlyPoints();
	if (fp.has(mapId)) return;
	fp.add(mapId);
	safeSave('magepunk_flypoints', [...fp]);
}
export function hasFlyPoint(mapId) { return loadFlyPoints().has(mapId); }

// nearest walkable tile to a preferred spot (spiral search)
// the landing searches stay on the current map: off its edge, gridAt reads the
// CONNECTED map's cells, and a tile there passes isPassable — the stranded watchdog
// once moved a diver at Underwater_Route128 (26,0) to (29,-3), outside its layout
// (2026-10-08, Instinct)
const inMap = (x, y) => { const l = world.current?.layout; return !!l && x >= 0 && y >= 0 && x < l.width && y < l.height; };
export function findLanding(px, py) {
	for (let r = 0; r < 14; r++) {
		for (let dy = -r; dy <= r; dy++) {
			for (let dx = -r; dx <= r; dx++) {
				if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
				const x = px + dx, y = py + dy;
				if (!inMap(x, y)) continue;   // a connected map's cell is passable, but not a place to stand on THIS one
				if (world.isPassable(x, y) && !world.isSurfable(x, y)) return [x, y];
			}
		}
	}
	return [px, py];
}
// nearest SURFABLE (water) tile to a preferred spot — used when emerging into a
// lake whose underwater twin is a different size (Sootopolis), so the same-tile
// clamp wouldn't land on water
export function findSurfLanding(px, py) {
	for (let r = 0; r < 24; r++) {
		for (let dy = -r; dy <= r; dy++) {
			for (let dx = -r; dx <= r; dx++) {
				if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
				const x = px + dx, y = py + dy;
				if (inMap(x, y) && world.isSurfable(x, y)) return [x, y];
			}
		}
	}
	return [px, py];
}

// direct travel (region select, ferries): land near the map's center
// load-guard: on any load failure world.load leaves world.current on the old
// (valid) map — this.current is only reassigned after a full successful render —
// so the player just stays put. Clear loading + kill any wedged cutscene so the
// game never freezes on a bad warp/connection.
export function afterLoadError(where, err) {
	console.warn(`[load-guard] ${where} failed`, err);
	S.loading = false;
	if (cutscene.blocking) cutscene.stop();
	hud.textContent = "Couldn't load that area — try again.";
	try { globalThis.reportErr && globalThis.reportErr(`load failed: ${where}: ${String(err && err.message || err).slice(0, 160)}`, 'ow_transitions'); } catch (e) {}
}

// JohKanto opens only to the GRAND CHAMPION (johkanto_gate.js). The doors into it are
// solid, so a refusal here is the backstop for the other ways in: a scripted warp (the
// MAGNET TRAIN) and Fly. moveToMap stays ungated: in play it only follows a heal point,
// the last outdoor spot (Dig / Escape Rope), the ferry or a friend's visit (gated in
// ow_pvp.js), none of which can lead into a shut JohKanto — and tests use it to jump.
async function refuseJohKanto(destFile) {
	await loadMapRegions();
	if (!blocksEntry(world.current?.name, destFile)) return false;
	console.warn('[johkanto-gate] refused', world.current?.name, '->', destFile);
	if (cutscene.blocking) cutscene.stop();
	S.loading = false;
	dialog.open(GATE_TEXT);
	return true;
}

export async function moveToMap(file, px, py) {
	await fadeTo(1);              // dip to black before the swap (fades in below)
	S.loading = true;
	try {
		await world.load(file);
		const cx = px ?? Math.floor(world.current.layout.width / 2);
		const cy = py ?? Math.floor(world.current.layout.height / 2);
		player.setTile(...findLanding(cx, cy));
		player.surfing = false;
		await refreshMapContent(file);
	} catch (e) { afterLoadError('moveToMap ' + file, e); }
	fadeTo(0);                    // reveal the new map
}

export async function warpTo(mapId, destWarpId, destX, destY) {
	// MAP_DYNAMIC: wherever the last setdynamicwarp pointed (Lilycove's elevator
	// sets the floor you chose). Used once; with none set, the unknown-dest path
	// below returns you where you came from, as it always has.
	if (mapId === 'MAP_DYNAMIC' && S.dynamicWarp) {
		const d = S.dynamicWarp; S.dynamicWarp = null;
		// by warp id, or by tile (`setdynamicwarp MAP, x, y` names no warp: a null
		// id lets the x,y win over the map's first warp)
		return warpTo(d.map, d.warp, d.x ?? undefined, d.y ?? undefined);
	}
	const file = world.fileFor(mapId);
	// An unresolvable destination used to just warn and return, leaving the player
	// standing on the warp tile. That is a SOFTLOCK wherever every exit is
	// unresolvable and there is no connection to walk out through — six elevators
	// (Silph Co, Rocket Hideout, Trainer Tower, Celadon/Lilycove dept stores,
	// Marine Cave) trapped you for good, since Fly is blocked indoors and Escape
	// Rope does nothing. backWarp() puts you back where you came from, and falls
	// back to the region's start town if even that is unknown.
	if (!file) {
		console.warn('unknown warp dest', mapId, '- returning the player instead of stranding them');
		await backWarp();
		return;
	}
	if (await refuseJohKanto(file)) return;
	sfx('door');
	// mapType: the map you warped from (Emerald's GetLastUsedWarpMapType: Shoal
	// Cave's tide only turns when you come in from outdoors)
	const fell = isHole(world, player.tx, player.ty);
	const source = { name: world.current.name, tx: player.tx, ty: player.ty, mapType: world.current.map?.map_type || null };
	// the door being used, for the arrival rule below
	const srcMapId = world.current.map?.id, srcWarp = world.warps.findIndex(w => w.x === player.tx && w.y === player.ty);
	await fadeTo(1);             // dip to black as the door opens (fades in below)
	S.loading = true;
	try {
		await world.load(file);
		let idx = parseInt(destWarpId, 10);
		const lay = world.current.layout;
		const hasXY = Number.isInteger(destX) && Number.isInteger(destY) && destX >= 0 && destY >= 0
			&& destX < lay.width && destY < lay.height;
		// A scripted warp to a COORDINATE (the decomp's two-arg form) lands exactly
		// there. A door index wins when it names a real door; the coordinate is the
		// fallback — the decomp's own rule for its three-arg form.
		const inBounds = (x, y) => x >= 0 && y >= 0 && x < lay.width && y < lay.height;
		// upstream puts some exit doors one row past the edge (Safari rest houses,
		// Slateport harbor): fine, as long as a walkable tile inside touches them
		const reachable = p => p && (inBounds(p.x, p.y)
			|| [[0, 1], [0, -1], [1, 0], [-1, 0]].some(([dx, dy]) => inBounds(p.x + dx, p.y + dy) && world.isPassable(p.x + dx, p.y + dy)));
		const w = (!isNaN(idx) && idx >= 0 && world.warps[idx]) || null;
		// A door with no way INTO the map means its events and layout disagree (Rock
		// Tunnel once served Crystal's 30x36 layout under FireRed's 48x40 events, and
		// Route 10's south door dropped you at (18,37), sealed in the void). Never
		// land there: go back through the door you came from.
		if (w && !reachable(w) && !hasXY) {
			console.warn(`warp ${mapId}#${destWarpId} lands outside ${lay.width}x${lay.height} at (${w.x},${w.y}) — returning the player`);
			world.lastWarpSource = source;
			await backWarp();
			fadeTo(0);
			return;
		}
		if (w && reachable(w)) player.setTile(w.x, w.y);
		else if (hasXY) player.setTile(destX, destY);
		else if (world.warps[0]) player.setTile(world.warps[0].x, world.warps[0].y);
		else player.setTile(Math.floor(world.current.layout.width / 2), Math.floor(world.current.layout.height / 2));
		// Gen 3's arrival rule (field_control_avatar.c SetupWarp): landing on a door
		// whose own exit is MAP_DYNAMIC remembers the door you came through, so that
		// exit leads back out the same way — Terra Cave from Route 116 returns you to
		// Route 116. Script setdynamicwarps (elevators) still set it their own way.
		if (w && w.dest_map === 'MAP_DYNAMIC' && srcMapId && srcWarp >= 0)
			S.dynamicWarp = { map: srcMapId, warp: srcWarp, x: source.tx, y: source.ty };
		world.lastWarpSource = source;
		await refreshMapContent(file, fell);
	} catch (e) { afterLoadError('warpTo ' + mapId, e); }
	fadeTo(0);                   // reveal the destination
}

// Fly: warp straight to a town's landing tile (no warp-index lookup)
export async function flyTo(mapId, tx, ty) {
	const file = world.fileFor(mapId);
	if (!file) { console.warn('unknown fly dest', mapId); return; }
	if (await refuseJohKanto(file)) return;
	S.loading = true;
	player.surfing = false;
	try {
		await world.load(file);
		const lay = world.current.layout;
		const cx = Math.min(Math.max(0, tx), lay.width - 1);
		const cy = Math.min(Math.max(0, ty), lay.height - 1);
		player.setTile(...findLanding(cx, cy));
		await refreshMapContent(file);
	} catch (e) { afterLoadError('flyTo ' + mapId, e); }
}

// A Crystal -1 warp means "put me back where I came from". The source is
// remembered in memory and now also persisted with the save position — but this
// must NEVER be able to do nothing, because the maps that use it (Pokecenter2F,
// the dept-store elevators, the Fast Ship) have no other way out. If the source
// is somehow missing, fall back to the region's start town: a big hop, but the
// alternative is being sealed in a room forever.
export async function backWarp() {
	// in-memory source first, then the one saved alongside the position (this is
	// what survives a reload)
	const src = world.lastWarpSource || safeLoad(POS_KEY, null)?.back || null;
	// src.name is a map FILE stem (what world.load takes) — not a MAP_ id, so it
	// must not be validated through fileFor(), which maps ids TO stems.
	if (src?.name) {
		S.loading = true;
		try {
			await world.load(src.name);
			player.setTile(src.tx, src.ty);
			await refreshMapContent(src.name);
			world.lastWarpSource = null; // spent
			return;
		} catch (e) { console.warn('backWarp ' + src.name + ' failed, using the fallback', e); }
	}
	// last resort — a failed or missing source must never leave the player sealed in
	hud.textContent = 'You found your own way out.';
	await moveToMap(Quest.START[playerRegion()] || 'PalletTown');
}



