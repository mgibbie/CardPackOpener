// ow_diagnostics.js — input diagnostics: openCanvasMenus() and gateReport(), which name every movement gate at once (?owlog=1 traces the rest). Split from main.js.
import { choiceMenu } from './choice.js';
import { phoneMenu } from './phone.js';
import { bikeStep } from './bike_ground.js';
import { battle, cutscene, dialog, evolution, factorySpec, player, pvp, trainers, world } from './ow_core.js';
import { fade, fading } from './ow_fade.js';
import { decoMenu, radioMenu, socialMenu } from './ow_features.js';
import { gcMenu, vfMenu } from './ow_gamecorner.js';
import { heldKeys, tickStats, typingInChat } from './ow_input.js';
import { CANVAS_MENUS, DRAW_ORDER, KEY_ORDER, bagMenu, bpShopMenu, ferryMenu, menuBlocking, menuUp, pcMenu, portalMenu, shopMenu } from './ow_menukeys.js';
import { observe } from '../site/machine.js';
import { cardsMenu, deckSelect, dexMenu, optionsMenu, partyMenu, playerMenu, questMenu, runMenu, startMenu, townMap, trade, trainerCard } from './ow_menustate.js';
import { slotsMenu } from './ow_minigames.js';
import { daycareMenu, halfParty, moveShop, nameRater, tradeMenu } from './ow_music.js';
import { editView } from './ow_render.js';
import { friendsMenu, mailMenu } from './ow_screens.js';
import { S } from './ow_state.js';
import * as Quest from './quest.js';
import { playerRegion } from './ow_progression.js';
import { contestMenu, unownDex } from './ow_venues.js';
import { blender } from './minigames/blender/blender.js';
import { pbCase } from './pokeblock_case.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import {
	dpadDir, rejectedMoves, starterMenu,
} from './main.js';

// ---------- INPUT DIAGNOSTICS (temporary instrumentation) ----------
// Movement has two doors — the keydown/d-pad door (menuBlocking) and the tick's
// own gates — and the headless pumpPlayer hook bypasses BOTH, so "internal
// movement works but the player is frozen" tells you nothing about WHICH gate is
// stuck. gateReport() names every one of them at once. `?owlog=1` also traces
// every movement event, listener attach, and lifecycle transition to the console.
export function openCanvasMenus() {
	const m = CANVAS_MENUS();   // (the one table, ow_menukeys.js)
	return Object.keys(m).filter(k => m[k] && m[k].open);
}
// Which screen is up, as a state machine, declared (site/machine.js: it watches, it changes nothing). Several menus can be
// open at once (one opened over another); what matters is that the one DRAWN on top is the one that TAKES THE KEYS.
const SCREEN = observe('overworld.screen', {
	where: 'overworld/ow_menukeys.js (CANVAS_MENUS, DRAW_ORDER, KEY_ORDER)',
	states: ['no-menu', 'menu'],
	read() {
		const drawn = DRAW_ORDER.find(menuUp), keys = KEY_ORDER.find(menuUp);
		if (!drawn && !keys) return 'no-menu';
		const norm = n => (n === 'choice:over' ? 'choiceMenu' : n === 'shop:script' ? 'shopMenu' : n);
		if (norm(drawn) !== norm(keys)) return `illegal: ${norm(drawn)} is drawn on top but ${norm(keys)} takes the keys`;
		return 'menu';
	},
	detail: () => { const open = openCanvasMenus(); return open.length ? { top: (KEY_ORDER.find(menuUp) || '').replace(':script', '').replace(':over', ''), open } : undefined; },
});
export const checkScreen = () => SCREEN.check();
// The tile the player faces and what a step onto it would hit, in tryMove's
// order. world.isPassable is COLLISION only: deep water is "passable" (a surfer
// crosses it) yet refuses a walker. Two playtest reports (Cerulean Gym,
// 2026-10-16) read "isPassable(8,15)=true, every gate clear" as an invisible wall
// when (8,15) is the gym's pool — gateReport named every gate but not the tile.
const FACE = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] };
export function aheadReport(dir = player.facing) {
	const [dx, dy] = FACE[dir] || [0, 0];
	const x = player.tx + dx, y = player.ty + dy;
	if (!world.current) return { x, y, refusal: null };
	// off the map's edge: the step is a crossing into the map connected there, which the progression gate may refuse.
	// (It read as "open, passable, no refusal", which is how a sealed edge came to be reported as a broken connection.)
	{
		const lay = world.current.layout;
		if (lay && (x < 0 || y < 0 || x >= lay.width || y >= lay.height)) {
			const hit = world.connectionAt?.(x, y), qb = hit ? Quest.blocked(playerRegion(), hit.conn.name, world.current.name) : null;
			return { x, y, behavior: null, passable: !!hit && !qb, water: false, edge: hit ? hit.conn.name : null, refusal: !hit ? 'map edge (nothing connects here)' : qb ? 'sealed: ' + String(qb.msg || 'the way is blocked').split('\n').join(' ') : null };
		}
	}
	const passable = !!world.isPassable(x, y), water = !!world.isSurfable(x, y);
	const step = player.surfing ? null : bikeStep(world, player.tx, player.ty, dx, dy, player.biking), ride = step === 'hop' ? null : step;
	const refusal = (player.surfing ? !(water || passable) : !passable) ? 'wall'
		: !player.surfing && water ? 'water (needs SURF)'
		: player.surfing && dir !== 'down' && world.behaviorAt(x, y) === 0x13 ? 'waterfall'
		: !player.surfing && world.edgeBlocked?.(player.tx, player.ty, dir) || world.wallBetween?.(player.tx, player.ty, dir) ? 'a wall along the edge of the tile'
		: !player.surfing && world.heightBlocked?.(player.tx, player.ty, dir, player.elev) ? `height (you ${player.elev}, there ${world.elevationAt(x, y)})`
		: !player.biking && world.tooSteep?.(x, y, dir) ? 'slope (needs a BIKE)'
		: ride ? ride === 'foot' ? 'rail or bumps (needs a BIKE)' : 'rail (it does not go that way)'
		: world.isCrackedFloor?.(x, y) && !player.biking && !player.canFall?.() ? 'cracked floor'
		: player.blocked && player.blocked(x, y) ? 'object (NPC/trainer/blocker/boulder)'
		: null;
	return { x, y, behavior: world.behaviorAt(x, y), passable, water, refusal };
}
// ...and the same verdict for all four neighbours. Route 107 (bug:1793045962446, re-filed twice): an automated
// tester probed `world.isPassable` on every side of (4,10), read four `true`s and filed "every tile passable, the
// player turns but never steps" — east and north are deep water (passable = collision only), refused without SURF,
// and the step west / south was never in doubt. One look at `around` now names the side that is open.
export function aroundReport() {
	const out = {};
	for (const d of Object.keys(FACE)) { const a = aheadReport(d); out[d] = a.refusal || 'open'; }
	return out;
}
// why the last movement input was accepted or ignored, plus every gate's live value
export function gateReport() {
	const menus = openCanvasMenus();
	const r = {
		// keydown/d-pad door
		typingInChat: typingInChat(),
		activeEl: document.activeElement ? document.activeElement.tagName + (document.activeElement.id ? '#' + document.activeElement.id : '') : null,
		dialog: !!dialog.blocking, evolution: !!evolution.blocking, cutscene: !!cutscene.blocking,
		battle: !!battle.blocking, battleActive: !!battle.active, pvp: !!pvp.blocking,
		factorySpec: !!factorySpec.blocking, canvasMenus: menus, fading: fading(),
		fade: { alpha: fade.alpha, target: fade.target },
		menuBlocking: menuBlocking(),
		// tick gates
		loading: S.loading, hasWorld: !!world.current, editView: !!editView.on,
		starterMenu: !!starterMenu.open, trainersEngaging: !!trainers.engaging,
		tickMoveGate: !(battle.blocking || pvp.blocking || factorySpec.blocking || dialog.blocking
			|| evolution.blocking || starterMenu.open || cutscene.blocking),
		// held-key / movement state
		heldKeys: heldKeys.slice(), dpadDir, runHeld: S.runHeld, wasInBattle: S.wasInBattle,
		rejectedMoves, moveStarveT: Math.round(S.moveStarveT * 100) / 100, rejectStarveT: Math.round(S.rejectStarveT * 100) / 100,
		playerMoving: !!player.moving, moveT: player.moveT, moveOutcome: player.moveOutcome, moveDist: player.moveDist,
		surfing: !!player.surfing, biking: !!player.biking, facing: player.facing,
		tx: player.tx, ty: player.ty, map: world.current ? world.current.name : null,
		ahead: aheadReport(), around: aroundReport(),
		tick: { ...tickStats },
	};
	r.blockedBy = r.typingInChat ? 'typingInChat'
		: r.dialog ? 'dialog' : r.evolution ? 'evolution' : r.cutscene ? 'cutscene'
		: r.battle ? 'battle' : r.pvp ? 'pvp' : r.factorySpec ? 'factorySpec'
		: menus.length ? 'canvasMenu:' + menus.join(',') : r.fading ? 'fading'
		: r.loading ? 'loading' : r.editView ? 'editView'
		: r.trainersEngaging ? 'trainers.engaging' : null;
	return r;
}
