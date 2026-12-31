// trainers.js — trainer NPCs: sight lines, the "!" moment, walk-up, and
// engagement. Rosters come from trainers.json (FireRed decomp + Johto
// pokecrystal + hand-crafted gym leaders); fallback teams from class pools.
import { getJSON, getImage, META, elevCompatible } from './engine.js';
import { MAX_LEVEL } from './badges.js';
import { buildMon } from './battle.js';
import { safeLoad, safeSave } from './safestore.js';
import { getFlag, objectHiddenByFlag } from './events.js';
import { objectGfx } from './npcs.js';
import { TRAINER_GROUP } from './trainer_pairs.js';
import { coverOf, drawCover, hopOf, readyCover, showsTrainer, REVEAL_TIME } from './trainer_cover.js';
import { extraArt, lookId } from './people_looks.js';
import { at as swapAt } from './species_swaps.js';   // the owner's species swaps (trainer:<script>:<slot>, all:<species>)

const FACE_OF = {
	MOVEMENT_TYPE_FACE_DOWN: 'down', MOVEMENT_TYPE_FACE_UP: 'up',
	MOVEMENT_TYPE_FACE_LEFT: 'left', MOVEMENT_TYPE_FACE_RIGHT: 'right',
	MOVEMENT_TYPE_FACE_DOWN_IF_FIELD_MOVES: 'down',
	MOVEMENT_TYPE_FACE_UP_IF_FIELD_MOVES: 'up',
	MOVEMENT_TYPE_FACE_LEFT_IF_FIELD_MOVES: 'left',
	MOVEMENT_TYPE_FACE_RIGHT_IF_FIELD_MOVES: 'right',
};
const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
// seconds an approach may run before it is force-completed. The longest honest
// approach is ~0.9s of "!" plus ~0.16s per tile of sight range, so this is an
// order of magnitude of headroom — it only ever fires on a genuine hang.
const ENGAGE_TIMEOUT = 8;
const DEFEATED_KEY = 'magepunk_defeated_v1';
const REMATCH_KEY = 'magepunk_rematch_v1'; // trainer key -> rematch tier (badges when the VS Seeker re-armed them)

// boss-tier trainers fight with real equipment + the boss AI (see buildBattle;
// exported for main.js's script-battle path, which builds its own info)
export const BOSS_CLASSES = new Set(['Gym Leader', 'Elite Four', 'Champion', 'Rival',
	'Aqua Leader', 'Magma Leader', 'Aqua Admin', 'Magma Admin', 'Galactic Commander', 'Galactic Boss',
	'TRAINER_CLASS_BOSS', 'TRAINER_CLASS_RIVAL_EARLY', 'TRAINER_CLASS_RIVAL_LATE']);
const TYPE_ITEM = {
	Fire: 'charcoal', Water: 'mysticwater', Electric: 'magnet', Grass: 'miracleseed',
	Ice: 'nevermeltice', Fighting: 'blackbelt', Poison: 'poisonbarb', Ground: 'softsand',
	Flying: 'sharpbeak', Psychic: 'twistedspoon', Bug: 'silverpowder', Rock: 'hardstone',
	Ghost: 'spelltag', Dragon: 'dragonfang', Dark: 'blackglasses', Steel: 'metalcoat',
	Normal: 'silkscarf',
};

// The Emerald sprite set was never imported into data/people (served read-only from
// owdata), so Hoenn gym leaders had no sprite and silently failed to spawn — leaving
// Hoenn gyms unbeatable. Their real overworld art now ships in overworld/people_extra/
// (tracked — served by the MAIN deploy, so no owdata push needed). Anything else that
// is still missing a sprite falls back to a generic so an NPC/trainer can never fail
// to render. Returns a full page-relative path.
// STEVEN (Granite Cave, Mossdeep, Meteor Falls...) is the same verbatim pokeemerald
// art; without it he drew as the generic man after a 404 (bug:1792594036709).
// Who has a picture there is people_looks.js's list.
export const hasExtraArt = graphicsId => !!extraArt(graphicsId);
export function spritePath(graphicsId, isTrainer) {
	if (extraArt(graphicsId)) return `people_extra/${extraArt(graphicsId)}.png`;
	return `data/people/${isTrainer ? 'cooltrainer_m.png' : 'man.png'}`;
}
// Crystal / Emerald graphics ids whose person already exists in the FireRed set
// under another name. data/gfx_map.json (owdata) only knows FireRed's own ids, so
// these were requested by their raw name (people/officer.png, people/granny.png —
// bug:1792701740150), 404'd, and drew as the generic man. Every target is a real
// file in data/people; the test checks that.
export const GFX_ALIAS = {
	OBJ_EVENT_GFX_OFFICER: 'policeman.png',
	OBJ_EVENT_GFX_GRANNY: 'old_woman.png',
	OBJ_EVENT_GFX_OLD_MAN: 'old_man_1.png',
	OBJ_EVENT_GFX_GRAMPS: 'old_man_2.png',
	OBJ_EVENT_GFX_SCIENTIST_1: 'scientist.png',
	OBJ_EVENT_GFX_SCIENTIST_2: 'scientist.png',
	OBJ_EVENT_GFX_MART_EMPLOYEE: 'clerk.png',
	OBJ_EVENT_GFX_ROCKET: 'rocket_m.png',
	OBJ_EVENT_GFX_AZALEA_ROCKET: 'rocket_m.png',
	OBJ_EVENT_GFX_ROCKET_GIRL: 'rocket_f.png',
	OBJ_EVENT_GFX_GAMEBOY_KID: 'gba_kid.png',
	OBJ_EVENT_GFX_SWIMMER_GIRL: 'swimmer_f_land.png',
	OBJ_EVENT_GFX_SWIMMER_GUY: 'swimmer_m_land.png',
	OBJ_EVENT_GFX_COOK: 'chef.png',
	OBJ_EVENT_GFX_OAK: 'prof_oak.png',
	OBJ_EVENT_GFX_REDS_MOM: 'mom.png',
	OBJ_EVENT_GFX_SURGE: 'lt_surge.png',
	OBJ_EVENT_GFX_LINK_RECEPTIONIST: 'cable_club_receptionist.png',
	OBJ_EVENT_GFX_STANDING_YOUNGSTER: 'youngster.png',
	OBJ_EVENT_GFX_GYM_GUIDE: 'gym_guy.png',
	OBJ_EVENT_GFX_MAN_1: 'man.png',
	OBJ_EVENT_GFX_TEACHER: 'woman_2.png',
	OBJ_EVENT_GFX_RECEPTIONIST: 'union_room_receptionist.png',
	OBJ_EVENT_GFX_FISHING_GURU: 'balding_man.png',
	OBJ_EVENT_GFX_PHARMACIST: 'scientist.png',
	OBJ_EVENT_GFX_KURT: 'old_man_1.png',
	OBJ_EVENT_GFX_KURT_OUTSIDE: 'old_man_1.png',
	OBJ_EVENT_GFX_COPYCAT: 'little_girl.png',
	OBJ_EVENT_GFX_JASMINE: 'sinnoh_jasmine.png',
	OBJ_EVENT_GFX_RED: 'red_normal.png',
};
// the data/people file to try first for a graphics id (null: go straight to
// spritePath — the id has its own people_extra art, so there is nothing to 404)
export function peopleFile(gfx, graphicsId) {
	if (extraArt(graphicsId)) return null;
	return (gfx && gfx[graphicsId]) || GFX_ALIAS[graphicsId]
		|| (graphicsId || '').replace('OBJ_EVENT_GFX_', '').replace(/^SPRITE_/, '').toLowerCase() + '.png';
}

// all battle-capable trainers, including talk-to ones (sight range 0 — gym
// leaders etc.). npcs.js excludes these; trainers.js renders them.
export function isTrainerEvent(ev) {
	// object_events are always objects; the Emerald (Hoenn) map parser omits the
	// `type` field entirely, so treat a missing type as 'object' (else no Hoenn
	// trainer — gym leaders included — would ever spawn)
	return (ev.type === 'object' || ev.type == null)
		// BURIED: Lavaridge Gym's trainers in the ash. Not counted, they were plain
		// NPCs: a win recorded nothing and the next talk battled again (2026-09-30)
		&& (ev.trainer_type === 'TRAINER_TYPE_NORMAL' || ev.trainer_type === 'TRAINER_TYPE_SEE_ALL_DIRECTIONS' || ev.trainer_type === 'TRAINER_TYPE_BURIED')
		&& ev.script && ev.script !== '0x0';
}

// MAP ENTRY NEVER WAITS ON ONE STALLED SPRITE (bug:1793302854206, 2026-10-29).
// refreshMapContent awaited every object's sheet before it cleared `loading`, and
// the fetch layer gives a stalled download up only after ~54 s of retries — each
// retry a sign of life, so the load watchdog held off to its 75 s cap. Crossing
// from Lavaridge onto Route 112 on a flaky link left the old town on screen, the
// controls dead, for over a minute. Now a sheet gets ENTRY_SPRITE_WAIT_MS: if it is
// not in by then the object is placed with an invisible stand-in sheet (it still
// blocks, talks and battles) and its real sheet is swapped in when it lands. A
// sheet that turns out not to exist removes the object, as a 404 always did.
export const ENTRY_SPRITE_WAIT_MS = 4000;
const LATE = Symbol('late');
// Some forty sheets (the gym leaders, SCOTT, the reporter, ...) kept the green their see-through colour was painted in:
// the person stood in front of a green box. Taken out here, once a sheet. (SINNOH_RILEY's was black, the colour of his
// outline too, so his sheet in people_extra/ is one with it taken out.)
const cleared = new WeakMap(), BOX = [115, 197, 164];
export function clearBox(img) {
	if (cleared.has(img)) return cleared.get(img);
	let out = img;
	try {
		const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
		const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0);
		const is = (d, i) => d[i + 3] === 255 && d[i] === BOX[0] && d[i + 1] === BOX[1] && d[i + 2] === BOX[2];
		if (is(x.getImageData(0, 0, 1, 1).data, 0)) {
			const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
			for (let i = 0; i < d.length; i += 4) if (is(d, i)) d[i + 3] = 0;
			x.putImageData(im, 0, 0);
			c.dataset.src = img.dataset?.src || '';
			out = c;
		}
	} catch (e) { /* no canvas to read (a node test): the sheet as it came */ }
	cleared.set(img, out);
	return out;
}
async function firstImage(urls) {
	for (const u of urls) {
		if (!u) continue;
		const img = await getImage(u).catch(() => null);
		if (img) return clearBox(img);
	}
	return null;
}
function standInSheet(w, h) {
	try { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
	catch (e) { return { width: w, height: h }; }
}
// A sheet's frame: 16x32 for people, 16x16 for small children; nine SQUARE frames side by side for the wide ones
// (SINNOH's POKéMON, 32 or 64 wide, and three of its people; KANTO's BIKERS have a tenth), which were all cut at 16 and drew a sliver of the first.
export function sheetCell(img) {
	const w = img?.width || 0, h = img?.height || 0;
	return h >= 32 && (w === h * 9 || w === h * 10) ? [h, h] : [16, Math.min(32, h || 32)];
}
export const sheetFrames = img => Math.floor((img?.width || 0) / sheetCell(img)[0]);
// one frame, its feet on the tile at (px, py) and centred on it
export function drawSheetFrame(ctx, img, frame, px, py, camX, camY, mirror) {
	const [w, h] = sheetCell(img), x = Math.round(px - camX) + 8, y = Math.round(py - camY) + META - h;
	ctx.save();
	ctx.translate(x, y);
	if (mirror) ctx.scale(-1, 1);
	ctx.drawImage(img, frame * w, 0, w, h, -w / 2, 0, w, h);
	ctx.restore();
}
// { img, late }: `late` is null when `img` is the real sheet (or null: none exists);
// otherwise `img` is a stand-in and `late` resolves to the real sheet or null
export async function entrySprite(urls, { mon = false } = {}) {
	const p = firstImage(urls);
	let timer;
	const t = new Promise(r => { timer = setTimeout(() => r(LATE), ENTRY_SPRITE_WAIT_MS); });
	const got = await Promise.race([p, t]);
	clearTimeout(timer);
	if (got !== LATE) return { img: got, late: null };
	return { img: mon ? standInSheet(32, 32) : standInSheet(144, 32), late: p };
}
// swap a stand-in for the real sheet once it lands (`drop` when there is none)
export function adoptLateSprite(obj, late, drop, mon = false) {
	if (!late) return;
	late.then(img => {
		if (!img) { drop(obj); return; }
		obj.img = img;
		obj.frames = mon ? 1 : sheetFrames(img);
	}, () => drop(obj));
}

class Trainer {
	constructor(ev, img) {
		this.ev = ev;
		this.img = img;
		this.frames = sheetFrames(img);
		this.tx = ev.x; this.ty = ev.y;
		this.px = ev.x * META; this.py = ev.y * META;
		this.facing = FACE_OF[ev.movement_type] || 'down';
		this.range = parseInt(ev.trainer_sight_or_berry_tree_id, 10) || 0;
		this.seeAll = ev.trainer_type === 'TRAINER_TYPE_SEE_ALL_DIRECTIONS' || ev.trainer_type === 'TRAINER_TYPE_BURIED';
		this.cover = coverOf(ev); this.reveal = 0;   // hidden in ash or behind a board until they notice you (trainer_cover.js)
		readyCover(this.cover);
		this.exclaim = 0;
	}

	draw(ctx, camX, camY) {
		if (this.hidden) return;   // removeobject / set_invisible / its hide flag (ow_objsync)
		const stills = { down: 0, up: 1, left: 2, right: 2 };
		let frame = stills[this.facing];
		if (frame >= this.frames) frame = 0;
		const x = Math.round(this.px - camX), y = Math.round(this.py - 16 - camY);
		if (!this.cover || showsTrainer(this.cover, this.reveal)) drawSheetFrame(ctx, this.img, frame, this.px, this.py - (this.cover ? hopOf(this.cover, this.reveal) : 0), camX, camY, this.facing === 'right');
		if (this.cover) drawCover(ctx, this.cover, this.reveal, this.px, this.py, camX, camY);
		if (this.exclaim > 0) drawEmote(ctx, '!', x, y);
	}
}

// the little box over somebody's head (x, y: the top left corner of the sprite): "!", or what a scene shows there
// (events.js `emote`: "?", "heart", "...")
export function drawEmote(ctx, kind, x, y) {
	ctx.fillStyle = '#fff';
	ctx.fillRect(x + 4, y - 11, 8, 10);
	ctx.strokeStyle = '#222';
	ctx.lineWidth = 1;
	ctx.strokeRect(x + 4.5, y - 10.5, 7, 9);
	if (kind === 'heart') {
		ctx.fillStyle = '#e0406a';
		for (const [dx, dy, w] of [[5.5, 0, 2], [8.5, 0, 2], [5, 1, 6], [5, 2, 6], [6, 3, 4], [7, 4, 2]]) ctx.fillRect(x + dx, y - 8 + dy, w, 1);
	} else if (kind === '...') {
		ctx.fillStyle = '#333';
		for (const dx of [5.5, 7.5, 9.5]) ctx.fillRect(x + dx, y - 5, 1, 1);
	} else {
		ctx.fillStyle = kind === '?' ? '#2050b0' : '#c02020';
		ctx.font = 'bold 9px monospace';
		ctx.fillText(kind === '?' ? '?' : '!', x + (kind === '?' ? 5 : 6), y - 3);
	}
}

export class Trainers {
	constructor(world, player) {
		this.world = world;
		this.player = player;
		this.list = [];
		this.data = null;
		this.gfx = null;
		this.engagement = null; // { trainer, phase: 'exclaim'|'reveal'|'walk', t }
		this.onEngage = null;   // set by main.js
		this.spawnFlagged = null; // set by main.js: predicate to un-hide villain-grunt events during a beat
		this.reloadDefeated();
		// another tab (or a sync that rewrote storage without a reload) changed
		// the record: follow it, so this tab never writes an older copy back
		try { addEventListener('storage', e => { if (e.key === DEFEATED_KEY || e.key === REMATCH_KEY || e.key === null) this.reloadDefeated(); }); } catch (e) {}
	}

	// The defeated set lives in localStorage; the in-memory copy is only a
	// cache. It used to be read ONCE at startup and written back WHOLE on every
	// win — so when storage changed underneath it (a hydrate that adopted the
	// server's newer save without reloading the page, a second tab), the next win
	// overwrote the newer record with the stale one (2026-10-03: Instinct's 724
	// victories fell to 629 on beating Norman — exactly the first 628 + Norman).
	// Every change now re-reads storage first and applies only its own delta
	// (rebase-on-write, as the story store does since #624).
	reloadDefeated() {
		const d = safeLoad(DEFEATED_KEY, []); this.defeated = new Set(Array.isArray(d) ? d : []);
		const r = safeLoad(REMATCH_KEY, {}); this.rematch = (r && typeof r === 'object' && !Array.isArray(r)) ? r : {};
	}

	// VS Seeker: re-arm this map's defeated trainers for a rematch. The tier
	// (badge count at re-arm, min 1) sticks to the trainer key and scales
	// buildBattle's levels, so rematches keep pace with the player.
	rearmMap(tier) {
		this.reloadDefeated();   // rebase on the stored record
		let n = 0;
		// a couple re-arms as ONE encounter: every partner's key clears and takes the tier
		const beaten = this.list.filter(t => this.isDefeated(t));
		for (const t of beaten) {
			const key = this.keyOf(t);
			this.defeated.delete(key);
			this.rematch[key] = Math.max(this.rematch[key] || 0, Math.max(1, tier || 0));
			n++;
		}
		if (n) {
			safeSave(DEFEATED_KEY, [...this.defeated]);
			safeSave(REMATCH_KEY, this.rematch);
		}
		return n;
	}

	async init() {
		[this.data, this.gfx] = await Promise.all([
			getJSON('data/trainers.json'),
			getJSON('data/gfx_map.json'),
		]);
	}

	// The save key for "this trainer is beaten".
	//
	// local_id is a SPRITE constant in the Crystal decomps, not a unique object id,
	// so two trainers on one map routinely share it — Violet Gym's Abe and Rod are
	// both VioletGym_SPRITE_YOUNGSTER. They therefore shared ONE defeat key: beating
	// Abe marked Rod beaten too, and Rod's battle became impossible.
	//
	// Disambiguate by coordinates ONLY where a collision actually exists (see
	// _dupBases, rebuilt per map). Every unique trainer keeps exactly the key its
	// save already holds, so no existing progress is invalidated; the colliding ones
	// get a new key, which means a stale shared key stops matching them and both
	// become fightable again — the right outcome, since it is not knowable which one
	// the player actually beat.
	baseKeyOf(t) { return t.ev.local_id || t.ev.script || `${t.ev.x},${t.ev.y}`; }
	keyOf(t) {
		const base = this.baseKeyOf(t);
		const map = this.world.current.map.id;
		return this._dupBases && this._dupBases.has(base)
			? `${map}:${base}@${t.ev.x},${t.ev.y}`
			: `${map}:${base}`;
	}

	// ONE TRAINER, SEVERAL NPCs. A double-battle couple (Route 12's GIA & JES) is two
	// object events whose scripts battle the same decomp trainer id, and the GBA
	// flags defeat by that id. Keys stay per event (saves are unchanged); a group
	// is beaten when ANY member's key is, and a win marks every member — so a save
	// that holds only the partner it was fought from reads the pair as beaten too.
	partnersOf(t) {
		const g = TRAINER_GROUP[t.ev?.script];
		if (!g) return [t];
		const all = this.list.filter(o => TRAINER_GROUP[o.ev?.script] === g);
		return all.includes(t) ? all : [t, ...all];
	}

	// (`beat`, UNOVA: beaten too while that flag is set, as a gym's trainers are by its leader, until the VS Seeker re-arms them)
	isDefeated(t) { return this.partnersOf(t).some(p => this.defeated.has(this.keyOf(p)) || (!!p.ev?.beat && getFlag(p.ev.beat) && !this.rematch[this.keyOf(p)])); }

	markDefeated(t) {
		this.reloadDefeated();   // rebase on the stored record, then add only this win
		for (const p of this.partnersOf(t)) this.defeated.add(this.keyOf(p));
		safeSave(DEFEATED_KEY, [...this.defeated]);
	}

	// battleable = flagged trainer event OR any NPC whose script has a roster
	// entry (gym leaders are TRAINER_TYPE_NONE but script-battled)
	claims(ev) {
		if (isTrainerEvent(ev)) return true;
		return (ev.type === 'object' || ev.type == null) && ev.script && this.data?.rosters?.[ev.script] != null;
	}

	// Overlapping loads (the story-overlay heal re-running a map's setup while a
	// transition is still loading objects; bug:1792868498540) used to BOTH append
	// into the same fresh list: Viridian Forest's five trainers came back as ten,
	// every base id then looked like a collision, the coordinate-suffixed keys no
	// longer matched the save's plain ones, and beaten trainers fought again. Each
	// load now carries a generation; only the newest one may add trainers, and an
	// event is never listed twice.
	async loadForMap() {
		const gen = this._loadGen = (this._loadGen || 0) + 1;
		this.list = [];
		this.flagSkipped = [];   // left out by their hide flag: ow_objsync brings one on when it clears while you stand here
		this._dupBases = null;
		this.engagement = null;
		const evs = this.world.current.map.object_events || [];
		const crystal = !!this.world.current.map._crystal_tileset;
		// a few decomp objects ship with script "0x0" and their battle stranded in
		// an onFrame scene the engine can't arm (see repairScript in main.js).
		// Rewriting ev.script HERE is deliberate: claims(), keyOf() and buildBattle
		// all read ev.script, so one mutation keeps every consumer consistent.
		if (this.repairScript) for (const ev of evs) this.repairScript(ev, this.world.current.map.id);
		await Promise.all(evs.map(async ev => {
			if (!this.claims(ev)) return;
			// hidden story trainers are skipped — EXCEPT villain grunts that the active
			// quest beat wants populating the dungeon (main.js sets spawnFlagged).
			// On CRYSTAL maps "hidden" means the flag is actually SET, not merely
			// present: MISTY and her three gym swimmers, BLUE, and the Route 24 Rocket
			// are all flagged trainers, and treating any flag as permanent removal is
			// what made the Cascade and Earth badges unobtainable.
			const hidden = objectHiddenByFlag(ev, crystal);
			if (hidden && !(this.spawnFlagged && this.spawnFlagged(ev))) { this.flagSkipped.push(ev); return; }
			// "villain" means a story-flagged trainer the ACTIVE quest beat is
			// populating — a Rocket on a hideout floor, not just any flagged NPC. It
			// used to be inferred from `hidden`, which worked only while "hidden" meant
			// "carries a flag at all". Now that a flag is read for its actual state,
			// that inference collapsed: the grunts still spawned (their flags are
			// clear) but stopped being MARKED, so the quest's own crawl looked empty.
			// Say what it means instead of deriving it from a coincidence.
			const storyFlagged = !!(ev.flag && ev.flag !== '0');
			const claimedByBeat = storyFlagged && !!(this.spawnFlagged && this.spawnFlagged(ev));
			await this.build(ev, gen, { claimedByBeat, hidden });
		}));
		if (gen === this._loadGen) this.settleList();
	}
	settleList() {
		this.recomputeDupBases();
		for (const t of this.list) if (t.cover && this.isDefeated(t)) t.cover = null;
	}

	/** One trainer onto this map's list, unless a newer load owns it by then. */
	async build(ev, gen = this._loadGen, { claimedByBeat = false, hidden = false } = {}) {
		// gfx map first, then guess from the id (OBJ_EVENT_GFX_BROCK -> brock.png)
		// (UNOVA dresses a few by a var)
		const look = lookId(ev, this.world.current.map.id, /GFX_VAR_UN/.test(ev.graphics_id || '') ? objectGfx(ev) : ev.graphics_id), file = peopleFile(this.gfx, look);
		// missing sprite (e.g. Hoenn leaders) must NOT hide a battleable trainer —
		// use their real people_extra art, else a generic
		const { img, late } = await entrySprite([file ? `data/people/${file}` : null, spritePath(look, true)]);
		if (gen !== this._loadGen) return;   // a newer load owns the list now
		if (img && !this.list.some(o => o.ev === ev)) {
			const t = new Trainer(ev, img); if (claimedByBeat) t.villain = true;
			if (hidden) t.forceShown = true;   // spawned in spite of its flag: ow_objsync leaves it be
			this.place?.(t);
			this.list.push(t);
			adoptLateSprite(t, late, o => { this.list = this.list.filter(x => x !== o); });
		}
	}

	// which base ids appear more than once on THIS map? Only those need the
	// coordinate suffix, so unique trainers keep the save key they already have.
	// A collision is two DIFFERENT objects (distinct source tiles) sharing a base —
	// Violet Gym's Abe and Rod — never one event that happens to be listed twice.
	recomputeDupBases() {
		const seen = new Map();
		for (const t of this.list) {
			const b = this.baseKeyOf(t);
			if (!seen.has(b)) seen.set(b, new Set());
			seen.get(b).add(`${t.ev.x},${t.ev.y}`);
		}
		this._dupBases = new Set([...seen].filter(([, at]) => at.size > 1).map(([b]) => b));
		return this._dupBases;
	}

	occupied(tx, ty, elev = 0) {
		// a defeated trainer no longer blocks its tile — so a beaten grunt can't wall
		// a dungeon corridor (checkSight already skips defeated, so no re-battle)
		return this.list.some(t => !t.hidden && t.tx === tx && t.ty === ty && !this.isDefeated(t) && elevCompatible(elev, Number(t.ev?.elevation) || 0));
	}

	get engaging() { return this.engagement != null; }

	trainerAt(tx, ty, elev = 0) {
		return this.list.find(t => !t.hidden && t.tx === tx && t.ty === ty && elevCompatible(elev, Number(t.ev?.elevation) || 0)) || null;
	}

	// a stuck approach given up (ow_loop.js's watchdog): nobody is left half out of hiding
	letGo() {
		if (this.engagement) this.engagement.trainer.cover = null;
		this.engagement = null;
	}

	// talk-to engagement (Z in front of any trainer, incl. sight range 0)
	talkTo(t, playerFacing) {
		if (this.engagement) return;
		t.facing = { up: 'down', down: 'up', left: 'right', right: 'left' }[playerFacing] || t.facing;
		if (t.cover) { this.engagement = { trainer: t, phase: 'reveal', t: 0, steps: 0, dir: t.facing }; return; }   // out of hiding first
		this.onEngage?.(t);
	}

	// called when the player finishes a step; true if a trainer spotted them
	checkSight(ptx, pty, elev = 0) {
		if (this.engagement) return true;
		for (const t of this.list) {
			if (t.range <= 0 || t.hidden) continue; // talk-to trainers don't spot you; a removed one sees nothing
			if (!elevCompatible(elev, Number(t.ev?.elevation) || 0)) continue; // below/above the bridge you're on
			if (this.isDefeated(t)) continue;
			const dirs = t.seeAll ? ['down', 'up', 'left', 'right'] : [t.facing];
			for (const dir of dirs) {
				const [dx, dy] = DIRS[dir];
				for (let i = 1; i <= t.range; i++) {
					const cx = t.tx + dx * i, cy = t.ty + dy * i;
					if (cx === ptx && cy === pty) {
						t.facing = dir;
						this.engagement = { trainer: t, phase: 'exclaim', t: 0, steps: i - 1, dir };
						t.exclaim = 0.9;
						return true;
					}
					if (!this.world.isPassable(cx, cy)) break; // wall blocks the view
				}
			}
		}
		return false;
	}

	update(dt) {
		for (const t of this.list) if (t.exclaim > 0) t.exclaim -= dt;
		const e = this.engagement;
		if (!e) return;
		e.t += dt;
		e.life = (e.life || 0) + dt;
		const t = e.trainer;
		// SAFETY NET: main.js gates `player.update` on `engaging`, so an approach
		// that never reaches its hand-off freezes the player COMPLETELY — every
		// input method dead, nothing on screen to explain it, and no way out but a
		// map change. The walk is cosmetic; the battle is the point. If it has not
		// arrived within a generous budget (a full-range approach costs ~2s), force
		// the arrival rather than let it strand the overworld.
		if (e.life > ENGAGE_TIMEOUT) {
			console.warn('[trainers] approach timed out after', e.life.toFixed(1) + 's — forcing the hand-off', { phase: e.phase, steps: e.steps });
			// clear FIRST: unfreezing the player is the point, and it must not depend
			// on the hand-off below succeeding
			this.engagement = null;
			t.cover = null;
			try {
				const d = DIRS[e.dir];
				if (d && Number.isFinite(e.steps)) {
					t.tx += d[0] * e.steps; t.ty += d[1] * e.steps;
					t.px = t.tx * META; t.py = t.ty * META;
				}
				this.onEngage?.(t);
			} catch (err) {
				// a malformed engagement must not also cost the frame it recovers on
				console.warn('[trainers] timed-out approach could not hand off; dropped it', err);
			}
			return;
		}
		if (e.phase === 'exclaim') {
			if (e.t > 0.9) { e.phase = t.cover ? 'reveal' : 'walk'; e.t = 0; }
			return;
		}
		if (e.phase === 'reveal') {
			t.reveal = Math.min(1, e.t / REVEAL_TIME[t.cover]);
			if (t.reveal >= 1) { t.cover = null; e.phase = 'walk'; e.t = 0; }
			return;
		}
		if (e.phase === 'walk') {
			if (e.steps <= 0) {
				// arrived: face the player, hand off to battle
				this.engagement = null;
				this.onEngage?.(t);
				return;
			}
			const [dx, dy] = DIRS[e.dir];
			const speed = META / 0.16; // ~FireRed approach pace
			t.px += dx * speed * dt;
			t.py += dy * speed * dt;
			const targetX = (t.tx + dx) * META, targetY = (t.ty + dy) * META;
			if ((dx && Math.abs(t.px - t.tx * META) >= META) || (dy && Math.abs(t.py - t.ty * META) >= META)) {
				t.tx += dx; t.ty += dy;
				t.px = t.tx * META; t.py = t.ty * META;
				e.steps--;
			}
		}
	}

	// team + display info for a trainer (buildParty/buildInfo port)
	//
	// `levelScale` is set by main.js and is how JOHKANTO stays a fight: its rosters
	// are authored for a team fresh off a League, and the cap now runs to 255. This
	// module has no business knowing about regions or badges, so it just asks.
	buildBattle(t, data) {
		const script = t.ev.script && t.ev.script !== '0x0' ? t.ev.script : null;
		const roster = script ? this.data.rosters[script] : null;
		// `levelScale` is set by main.js and is how JOHKANTO stays a fight. It is told
		// whether this is a BOSS and whether this mon is the ACE, because a gym leader
		// there is levelled off the player rather than off the roster.
		const boss = !!(roster?.class && BOSS_CLASSES.has(roster.class));
		const aceLevel = Math.max(0, ...((roster?.party || []).map(e => e.l || 0)));
		const scale = (l, opts) => Math.max(1, Math.min(MAX_LEVEL, this.levelScale ? this.levelScale(l, opts) : l));
		// VS Seeker rematches climb: +2 levels per rematch tier (badges at re-arm)
		const bump = 2 * (this.rematch[this.keyOf(t)] || 0);
		let party = [];
		const own = new Set();   // whose ability the roster itself names
		if (roster?.party?.length) {
			party = roster.party.map((e, slot) => {
				const sp = swapAt('trainer:' + script + ':' + slot, e.s);
				if (sp !== e.s) e = { s: sp, l: e.l };   // (a swapped member: the new species' own level-up moves, not the old one's set)
				const mon = buildMon(e.s, scale(e.l + bump, { boss, ace: (e.l || 0) >= aceLevel, bump, script }), data);
				if (!mon) return null;
				// authentic movesets / held items when the roster carries them
				// (gen_trainer_movesets.mjs backfills these from the decomps);
				// otherwise buildMon's level-up moveset stands in
				if (e.moves?.length && !bump) { // round 2: skip the fixed low-level moves → higher-level learnset
					const mv = e.moves.map(id => {
						const info = data.moves[id];
						return info ? { id, name: info.name, pp: info.pp, maxPp: info.pp } : null;
					}).filter(Boolean);
					if (mv.length) mon.moves = mv;
				}
				if (e.item) mon.heldItem = e.item;
				if (e.ability) { mon.ability = e.ability; own.add(mon); }
				return mon;
			}).filter(Boolean);
		}
		if (!party.length) {
			const pool = this.data.classPools[t.ev.graphics_id] || this.data.defaultPool;
			const base = this.data.mapLevel[this.world.current.map.id] || 20;
			const n = 1 + Math.floor(Math.random() * 2);
			for (let i = 0; i < n; i++) {
				const s = pool[Math.floor(Math.random() * pool.length)];
				const lv = Math.max(5, scale(base + bump + Math.floor(Math.random() * 7) - 3, { boss: false, script }));
				const mon = buildMon(s, lv, data);
				if (mon) party.push(mon);
			}
		}
		// bosses (leaders, Elite Four, champions, rivals, villain leadership) fight
		// with real equipment: their canonical first-listed ability instead of a
		// random roll, a Sitrus Berry on the ace, a type-boost item on the rest
		if (roster?.class && BOSS_CLASSES.has(roster.class)) {
			const ace = party.reduce((a, m) => (m.level > (a?.level ?? -1) ? m : a), null);
			for (const m of party) {
				const opts = data.abilities?.[m.speciesId];
				if (opts?.length && !own.has(m)) m.ability = opts[0];
				// a roster-supplied (authentic) item always wins over this fallback
				if (!m.heldItem) m.heldItem = m === ace ? 'sitrusberry' : (TYPE_ITEM[m.types[0]] || 'leftovers');
			}
		}
		// ROUND 2 (Batch 6 follow-up): a re-armed boss (rematch) doesn't just gain
		// levels — movesets modernise (the fixed low-level roster moves are skipped
		// above when bump>0) and the squad fills out toward six with extra threats
		// drawn from the leader's class pool, each with its canonical ability + a
		// type item. Ordinary trainers (bump 0, non-boss) are untouched.
		if (bump > 0 && boss && party.length && party.length < 6) {
			const ace = party.reduce((a, m) => (m.level > (a?.level ?? -1) ? m : a), null);
			const pool = this.data.classPools[t.ev.graphics_id] || this.data.defaultPool || [];
			const have = new Set(party.map(m => m.speciesId));
			for (let i = 0; i < pool.length && party.length < 6; i++) {
				const s = pool[i];
				if (have.has(s)) continue;
				const mon = buildMon(s, Math.max(5, (ace?.level || 30) - 2), data);
				if (!mon) continue;
				have.add(s);
				const opts = data.abilities?.[s];
				if (opts?.length) mon.ability = opts[0];
				mon.heldItem = TYPE_ITEM[mon.types[0]] || 'leftovers';
				party.push(mon);
			}
		}
		const className = roster?.class || this.data.classNames[t.ev.graphics_id] || 'Trainer';
		const name = roster?.name || '';
		const displayName = (name ? `${className} ${name}` : className) + (bump ? ' (rematch)' : '');
		const high = Math.max(5, ...party.map(m => m.level));
		return {
			party,
			info: {
				displayName,
				// boss-tier AI: no random wobble, status logic, counter-switches,
				// best-matchup replacements, one potion (battle.js reads this)
				boss: !!(roster?.class && BOSS_CLASSES.has(roster.class)),
				introQuote: roster?.introQuote || null,
				defeatText: roster?.defeatText || `${displayName} was defeated!`,
				money: high * 8,
			},
		};
	}

	draw(ctx, camX, camY) {
		// handled via main's y-sorted sprite list; kept for the ! overlay pass
	}
}
