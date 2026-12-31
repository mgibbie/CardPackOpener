// npcs.js — overworld NPCs from map object_events: sprites, facing, wander AI,
// collision. Sprite sheets share the player's frame layout (16x32 frames:
// 0 down, 1 up, 2 left stills; 3-8 walk pairs; right = mirrored left).
// Sight-range trainers are excluded here — trainers.js owns them.
import { getJSON, getImage, META, drawOwMon, elevCompatible } from './engine.js';
import { isTrainerEvent, peopleFile, spritePath, entrySprite, adoptLateSprite, sheetFrames, drawSheetFrame } from './trainers.js';
import { itemsOwns } from './items.js';
import { THINGS, lookId } from './people_looks.js';
import { getVar, objectHiddenByFlag } from './events.js';

// a person whose look is a VAR (OBJ_EVENT_GFX_VAR_0..F): SINNOH's scripts dress them on the way in (Dawn or Lucas, the
// restaurant's diners), and UNOVA's own seven (VAR_UN0..UN6). -> the graphics id they wear now, or the event's own
export function objectGfx(ev) {
	const id = ev?.graphics_id || '', m = /^OBJ_EVENT_GFX_VAR_([0-9A-F]|UN[0-6])$/.exec(id);
	if (!m) return id;
	const worn = getVar('VAR_OBJ_GFX_ID_' + m[1]) || (m[1].length === 1 && getVar('VAR_OBJ_GFX_ID_' + parseInt(m[1], 16)));
	return typeof worn === 'string' && worn.startsWith('OBJ_EVENT_GFX_') ? worn : id;
}

const DIRS = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
const NPC_SPEED = 60; // px/s — NPCs stroll

const FACE_OF = {
	MOVEMENT_TYPE_FACE_DOWN: 'down', MOVEMENT_TYPE_FACE_UP: 'up',
	MOVEMENT_TYPE_FACE_LEFT: 'left', MOVEMENT_TYPE_FACE_RIGHT: 'right',
};

function facesFor(movementType) {
	// FACE_DOWN_AND_UP etc. / LOOK_AROUND -> the set of directions to turn among
	const m = movementType.replace('MOVEMENT_TYPE_', '');
	if (m === 'LOOK_AROUND' || m.startsWith('ROTATE')) return ['down', 'up', 'left', 'right'];
	if (m.startsWith('FACE_') && m.includes('_AND_')) {
		return m.replace('FACE_', '').split('_AND_').map(s => s.toLowerCase());
	}
	return null;
}

class NPC {
	constructor(ev, img, isMon = false) {
		this.ev = ev;
		this.img = img;
		this.isMon = isMon; // a Pokémon object_event — drawn via drawOwMon, not the 16x32 people sheet
		this.frames = isMon ? 1 : sheetFrames(img);
		this.homeX = ev.x; this.homeY = ev.y;
		this.tx = ev.x; this.ty = ev.y;
		this.px = ev.x * META; this.py = ev.y * META;
		this.rangeX = Math.max(0, (ev.movement_range_x || 1) - 1);
		this.rangeY = Math.max(0, (ev.movement_range_y || 1) - 1);
		const mt = ev.movement_type || 'MOVEMENT_TYPE_FACE_DOWN';
		this.facing = FACE_OF[mt] || 'down';
		this.turnFaces = facesFor(mt);
		this.wander = mt.includes('WANDER');
		this.axis = mt.includes('LEFT_AND_RIGHT') ? 'x' : mt.includes('UP_AND_DOWN') ? 'y' : null;
		this.moving = false;
		this.moveFrom = null; this.moveTo = null; this.moveT = 0;
		this.timer = 1 + Math.random() * 2;
		this.stepParity = 0;
	}

	canStep(nx, ny, ctx, dir = null) {
		if (Math.abs(nx - this.homeX) > this.rangeX || Math.abs(ny - this.homeY) > this.rangeY) return false;
		if (!ctx.world.isPassable(nx, ny)) return false;
		// cliffs, a bridge's side and walls along a tile's edge hold for them as for you (engine.js)
		const at = ctx.world.elevationAt?.(this.tx, this.ty) || 0, h = at && at !== 15 ? at : Number(this.ev?.elevation) || 0;
		if (dir && (ctx.world.wallBetween?.(this.tx, this.ty, dir) || ctx.world.heightBlocked?.(this.tx, this.ty, dir, h))) return false;
		if (ctx.world.warpAt(nx, ny)) return false; // don't wander into doors
		if (ctx.occupied(nx, ny, this)) return false;
		return true;
	}

	update(dt, ctx) {
		if (this.moving) {
			// `moving` is a flag anyone may set — the cutscene driver borrows it while
			// animating an actor from the scene's own from/to, without ever filling in
			// moveFrom/moveTo. Dereferencing them here on that assumption threw every
			// frame and took the draw loop with it. An actor with nowhere to move to is
			// simply standing on its tile; heal and carry on.
			if (!this.moveTo || !this.moveFrom) {
				this.px = this.tx * META; this.py = this.ty * META;
				this.moving = false; this.moveT = 0;
				return;
			}
			this.moveT += (NPC_SPEED * dt) / META;
			if (this.moveT >= 1) {
				this.px = this.moveTo[0]; this.py = this.moveTo[1];
				this.moving = false;
			} else {
				this.px = this.moveFrom[0] + (this.moveTo[0] - this.moveFrom[0]) * this.moveT;
				this.py = this.moveFrom[1] + (this.moveTo[1] - this.moveFrom[1]) * this.moveT;
			}
			return;
		}
		this.timer -= dt;
		if (this.timer > 0) return;
		this.timer = 1 + Math.random() * 2.5;

		if (this.wander) {
			let dirs = Object.keys(DIRS);
			if (this.axis === 'x') dirs = ['left', 'right'];
			if (this.axis === 'y') dirs = ['up', 'down'];
			const dir = dirs[Math.floor(Math.random() * dirs.length)];
			this.facing = dir;
			const [dx, dy] = DIRS[dir];
			const nx = this.tx + dx, ny = this.ty + dy;
			if (this.canStep(nx, ny, ctx, dir)) {
				this.moveFrom = [this.px, this.py];
				this.moveTo = [nx * META, ny * META];
				this.moveT = 0;
				this.moving = true;
				this.tx = nx; this.ty = ny;
				this.stepParity ^= 1;
			}
		} else if (this.turnFaces) {
			this.facing = this.turnFaces[Math.floor(Math.random() * this.turnFaces.length)];
		}
	}

	// the tiles it stands on: a big doll (Crystal's BIG_OBJECT) fills 2x2 from its corner
	covers(tx, ty) {
		// ...and so does a Crystal BIG_OBJECT on a map (SPRITE_BIG_SNORLAX / BIG_ONIX /
		// BIG_LAPRAS): Vermilion's SNORLAX at (34,8) is a 2x2 body, which is why
		// SnorlaxAwake's "next to it" tiles are (33,8)/(34,10)/(35,10)/(36,8)/(36,9)
		if ((this.deco && this.deco.big) || /_GFX_BIG_|^SPRITE_BIG_/.test(this.ev?.graphics_id || '')) return tx >= this.tx && tx <= this.tx + 1 && ty >= this.ty && ty <= this.ty + 1;
		return this.tx === tx && this.ty === ty;
	}

	draw(ctx2d, camX, camY) {
		if (this.hidden) return; // hidden by a script (removeobject/set_invisible)
		// a decoration: one still picture (FIXED_FACING), drawn 4px up as Crystal's sprites are
		if (this.deco) {
			const d = this.deco;
			ctx2d.drawImage(d.img, d.sx, d.sy, d.w, d.h, Math.round(this.px - (d.left || 0) - camX), Math.round(this.py - (d.up ?? 4) - camY), d.w, d.h);
			return;
		}
		if (this.isMon) {
			// a body two tiles across (VERMILION's SNORLAX) stands in the middle of its four tiles
			const big = /_GFX_BIG_/.test(this.ev?.graphics_id || '') ? META / 2 : 0;
			drawOwMon(ctx2d, this.img, this.px + META / 2 + big, this.py + META + big, camX, camY);
			return;
		}
		const stills = { down: 0, up: 1, left: 2, right: 2 };
		const walks = { down: [3, 4], up: [5, 6], left: [7, 8], right: [7, 8] };
		const f = stills[this.facing] != null ? this.facing : 'down';   // never crash on a bad facing
		let frame = stills[f];
		if (this.moving && this.frames >= 9 && this.moveT < 0.5) frame = walks[f][this.stepParity];
		if (frame >= this.frames) frame = 0;
		drawSheetFrame(ctx2d, this.img, frame, this.px, this.py, camX, camY, this.facing === 'right');
	}
}

export class NPCs {
	constructor(world, player) {
		this.world = world;
		this.player = player;
		this.list = [];
		this.gfx = null;
		this.owSpecies = new Set(); // species with a data/pokemon_ow sprite (so mon object_events draw as the mon, not a generic man)
		// Crystal's variable sprites: the player's-room console / dolls / big doll wear
		// the placed decoration's sprite (decorations.js decoSpriteFor, set by main.js)
		this.decoSprite = null;
	}

	async init() {
		this.gfx = await getJSON('data/gfx_map.json');
		// git-tracked manifest (not under data/) so it deploys with the site
		const ow = await getJSON('pokemon_ow_index.json').catch(() => []);
		this.owSpecies = new Set(Array.isArray(ow) ? ow : []);
	}
	// map an object graphics_id to a Pokémon overworld sprite name, or null
	speciesOf(graphicsId) {
		let s = (graphicsId || '').replace('OBJ_EVENT_GFX_', '').replace(/^SPRITE_/, '').toLowerCase();
		// Crystal's WEIRD_TREE is SUDOWOODO posing as a tree (Route 36). It was dropped
		// as a prop, so the encounter — and the ROCK SMASH TM after it — never existed
		if (s === 'weird_tree' && this.owSpecies.has('sudowoodo')) return 'sudowoodo';
		if (this.owSpecies.has(s)) return s;
		s = s.replace(/_(front|back|side|asleep|still|normal|standing)$/, '');
		if (this.owSpecies.has(s)) return s;
		s = s.replace(/_\d+$/, '');
		if (this.owSpecies.has(s)) return s;
		const j = s.replace(/_/g, ''); // ho_oh -> hooh, nidoran_f -> nidoranf
		return this.owSpecies.has(j) ? j : null;
	}

	// generation-guarded like Trainers.loadForMap: two overlapping loads (the
	// story-overlay heal re-running setup mid-transition) appended every NPC twice
	async loadForMap() {
		const gen = this._loadGen = (this._loadGen || 0) + 1;
		this.list = [];
		// the objects this load left out only because their hide flag was set: a
		// flag that clears while you're here brings them on (ow_objsync.js)
		this.flagSkipped = [];
		const evs = this.world.current.map.object_events || [];
		const crystal = !!this.world.current.map._crystal_tileset;
		await Promise.all(evs.map(async ev => {
			if (ev.type != null && ev.type !== 'object') return; // Emerald maps omit `type` — treat missing as object (else no Hoenn NPCs)
			// Crystal hides a story NPC only while its flag is SET; everything else
			// keeps the old blanket rule. See objectHiddenByFlag.
			if (objectHiddenByFlag(ev, crystal)) { if (gen === this._loadGen && !isTrainerEvent(ev)) this.flagSkipped.push(ev); return; }
			if (isTrainerEvent(ev)) return;                // trainers.js renders these
			// Asked through items.js's OWN predicate rather than a copy of its list.
			// The copy had drifted: it matched CUTTABLE_TREE and BREAKABLE_ROCK but not
			// the CUT_TREE / ROCK_SMASH_ROCK spellings nor Crystal's plain _ROCK, so
			// ~400 obstacles were owned by items.js and unclaimed here. That only stayed
			// invisible while the blanket flag rule hid them anyway; the moment flags
			// are read honestly they would each be drawn TWICE, once as a fake NPC.
			const n = await this.build(ev);
			if (gen !== this._loadGen) return;   // a newer load owns the list now
			if (n && !this.list.some(o => o.ev === ev)) { this.place?.(n); this.list.push(n); }
		}));
		if (gen !== this._loadGen) return;
		// in the map's own order, whichever picture came first: of two on one tile the first is the one
		// you talk to (SLATEPORT's ferry attendant and ARCHIE, who has nothing to say)
		const at = n => { const i = evs.indexOf(n.ev); return i < 0 ? evs.length : i; };
		this.list.sort((a, b) => at(a) - at(b));
	}

	// the NPC for one object_event, or null for what this class doesn't draw
	// (items.js obstacles, props). Shared by loadForMap and spawn.
	async build(ev) {
		if (itemsOwns(ev.graphics_id)) return null;          // items.js draws and drives these
		const worn = /^(Sinnoh|TrainerTower|Unova)/.test(this.world.current?.name || '') ? objectGfx(ev) : ev.graphics_id;
		const look = lookId(ev, this.world.current?.map?.id, worn);   // who that is (people_looks.js)
		const deco = this.decoSprite && this.decoSprite(ev);
		if (deco) { const n = new NPC(ev, deco.img); n.deco = deco; return n; }
		if (look === null) return null;                      // an empty DAY CARE pen
		// RUBY and SAPPHIRE on their pedestals, BIRTH ISLAND's triangle: one still picture, centred on its tile
		if (THINGS[look]) {
			const [file, w] = THINGS[look], img = await getImage(file).catch(() => null);
			if (!img) return null;
			const n = new NPC(ev, img); n.deco = { img, sx: 0, sy: 0, w, h: w, left: (w - META) / 2, up: w - META };
			return n;
		}
		// a scripted FOSSIL object — FireRed's Mt. Moon B2F DOME / HELIX pair, which
		// you choose between after beating MIGUEL — is the decomp's own object with
		// its own script: draw it with the decomp's fossil sprite (fx/fossil.png,
		// from pokefirered's object_events/pics/misc) as one still picture, so
		// facing it runs that script. It used to be skipped as a prop below, which
		// left both fossils invisible and unchoosable. Emerald's Mirage Tower 4F
		// pair and the Desert Underpass fossil run their own scripts the same way
		// now that the tower's specials are ported (mirage.js).
		if (/GFX_FOSSIL$/.test(ev.graphics_id || '') && ev.script && ev.script !== '0x0') {
			const fimg = await getImage('fx/fossil.png').catch(() => null);
			if (fimg) { const n = new NPC(ev, fimg); n.deco = { img: fimg, sx: 0, sy: 0, w: 16, h: 16 }; return n; }
			return null;
		}
		// the statues of MOSSDEEP GYM and TRICK HOUSE PUZZLE 7, which the floor moves about (ow_tiles.js): in the way, so seen
		if (/GFX_TRICK_HOUSE_STATUE$/.test(ev.graphics_id || '')) {
			const img = await getImage('fx/statue.png').catch(() => null);
			if (!img) return null;
			const n = new NPC(ev, img); n.deco = { img, sx: 0, sy: 0, w: 16, h: 32, up: 16 };
			return n;
		}
		// prop objects (cutscene furniture): drawing them with a person-sprite
		// fallback put "guys" on Oak's counter (the two POKEDEX devices) and
		// would park villagers where Littleroot's moving TRUCKs sit
		// ...and the secret-base rooms carry VAR_0..VAR_F decoration
		// placeholders stacked at (0,0..6) — never people. FOSSIL props
		// (Mirage Tower / Desert Underpass) draw through the fossil overlay.
		// non-person props were drawing as a generic "man" (the spritePath fallback):
		// statues (44 of them!), the SS Tidal / Seagallop / Mr Briney's boat, the
		// submarine + Kecleon-bridge shadows, cable car, moving boxes, dolls, etc.
		// Draw nothing rather than a wrong villager.
		if (!/_GFX_UNOVA_/.test(look || '') && /POKEDEX|TRUCK|GFX_VAR_|GFX_FOSSIL|STATUE|SUBMARINE|SS_TIDAL|SS_ANNE|SEAGALLOP|MR_BRINEY|_BOAT|CABLE_CAR|(?<!MAR)SHADOW|MOVING_BOX|BIRCHS_BAG|CLIPBOARD|CONSOLE|TOWN_MAP|OLD_AMBER|_DOLL/.test(look || '')) return null;
		// Pokémon object_events (Kecleon, roamers, dept-store pets, legendaries) were
		// ALSO drawn as a man — render the actual overworld mon sprite instead
		const species = this.speciesOf(look);
		if (species) {
			const { img: mimg, late } = await entrySprite([`data/pokemon_ow/${species}.png`], { mon: true });
			if (mimg) { const n = new NPC(ev, mimg, true); adoptLateSprite(n, late, o => this.drop(o), true); return n; }
		}
		if (/_DAY_CARE_MON_/.test(ev.graphics_id || '')) return null;   // left there, but with no picture to stand in the pen with (most fakemon)
		// Crystal names its graphics SPRITE_X — the fallback only stripped the
		// GBA prefix, so sprite files like fisher.png were probed as
		// sprite_fisher.png, silently emptying whole Johto towns
		// (peopleFile: gfx_map, then the Crystal/Emerald -> FireRed aliases, then the
		// raw name; null for ids with their own people_extra art, e.g. STEVEN)
		// (a stalled sheet gets a stand-in so map entry goes on: trainers.js entrySprite)
		const file = peopleFile(this.gfx, look);
		const { img, late } = await entrySprite([file ? `data/people/${file}` : null, spritePath(look, false)]);
		if (!img) return null;
		const n = new NPC(ev, img);
		adoptLateSprite(n, late, o => this.drop(o));
		return n;
	}

	// FireRed/Emerald `addobject`: TrySpawnObjectEvent spawns the template whatever
	// its hide flag says (the flag is only read on map load), so a scene can bring on
	// an actor its map keeps hidden — the waiting rival, Scott, the credits cast. The
	// object lasts until removeobject or the next load, like the GBA's.
	async spawn(ev) {
		const n = await this.build(ev);
		if (n && !this.list.some(o => o.ev === ev)) { this.place?.(n); this.list.push(n); }
		return n;
	}

	// an object whose late sheet turned out not to exist leaves, as a 404 always meant
	drop(n) { this.list = this.list.filter(o => o !== n); }

	// tile occupied by an NPC (current tile or the one it's stepping into)?
	occupied(tx, ty, self = null) {
		if (this.player && this.player.tx === tx && this.player.ty === ty) return true;
		if (this.taken?.(tx, ty)) return true;   // someone who is no object of the map: a clerk, the S.S. ANNE's captain
		return this.list.some(n => n !== self && n.covers(tx, ty));
	}

	// `elev`: the mover's elevation — an object at an incompatible elevation (under
	// a bridge you're crossing) doesn't block (engine.js elevCompatible)
	npcBlocks(tx, ty, elev = 0) {
		return this.list.some(n => !n.hidden && n.covers(tx, ty) && elevCompatible(elev, Number(n.ev?.elevation) || 0));
	}

	update(dt) {
		const ctx = { world: this.world, occupied: (x, y, s) => this.occupied(x, y, s) };
		for (const n of this.list) n.update(dt, ctx);
	}
}
