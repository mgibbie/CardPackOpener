// ow_features.js — Secret Bases, async friend trades (the escrowed mailbox), Shoal Cave tides, roaming legendaries and the Johto RADIO.
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import * as MP from '../battlecards/mpmode.js';
import * as Badges from './badges.js';
import * as Bag from './bag.js';
import * as Clock from './clock.js';
import { META } from './engine.js';
import { Journal } from './journal.js';
import { battle, dialog, evolution, hud, player, world } from './ow_core.js';
import { drawVertical, menuChrome, monRow, optionList } from './ow_menus.js';
import { syncOverworldAchievements } from './ow_saves.js';
import { S } from './ow_state.js';
import { addCaught, leadMon, saveParty } from './party.js';
import * as Dex from './pokedex.js';
import * as Story from './events.js';
import { safeLoad, safeSave, safeSaveStr } from './safestore.js';
import * as TL from './ow_tradelog.js';
import { getBox } from './ow_menukeys.js';
import { sfx } from './sound.js';
import { SHOAL_ITEM_FLAGS, resetShoalItemsIfDue, updatePerDay } from './time_events.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { offerNickname } from './ow_screens.js';
import { whiteOut } from './ow_places.js';
import { dexMilestoneCheck, legendFaintedNotice } from './ow_follower.js';
import { bgmTick } from './ow_music.js';
import { postgameLevel } from './ow_rings.js';
import { setSky, skyAfter } from './ow_weather.js';
import { UNOVA_ROADS, UNOVA_ROAMERS, roadName, spent, unovaRoads } from './ow_unova_legends.js';
import { warpTo } from './ow_transitions.js';
import {
	MP_ON,
} from './main.js';

// ---------- Secret Bases ----------
// Every one of Emerald's REAL base spots survives in the shipped layouts as a
// metatile behavior (0x90-0x9D: red/brown/yellow/blue cave, tree, shrub), so
// detection is mechanical — no hand-placed zones, all ~70 spots work. One base
// per player: claim a spot, decorate it, and FRIENDS who walk up to your spot
// can step inside and see your handiwork (D1: base-save/base-get/base-dir).
const BASE_KEY = 'magepunk_base_v1';
export function myBase() { return safeLoad(BASE_KEY, null); }
export function saveMyBase(b) { safeSave(BASE_KEY, b); if (MP_ON) { try { MP.call('base-save', { spot: b.spot, deco: b.deco || [] }).catch(() => {}); } catch (e) {} } }
// spot key: map file + the LEFT tile of a tree pair, so both halves agree
export function baseSpotKey(fx, fy, behavior) {
	const x = behavior === 0x9C ? fx - 1 : fx;
	return `${world.current?.name}:${x},${fy}`;
}
// whose base is on this spot? friends' claims are cached briefly
let baseDir = null, baseDirAt = 0;
async function fetchBaseDir() {
	if (!MP_ON) return {};
	if (baseDir && Date.now() - baseDirAt < 60000) return baseDir;
	try { baseDir = (await MP.call('base-dir'))?.dir || {}; baseDirAt = Date.now(); } catch (e) { baseDir = baseDir || {}; }
	return baseDir;
}
// the live base room context (whose deco to draw, whether you may edit)
S.baseCtx = null;
export function baseRoomFor(spotKey, behavior) {
	const SNAKE = { 0x90: 'RED_CAVE', 0x92: 'BROWN_CAVE', 0x94: 'YELLOW_CAVE', 0x96: 'TREE', 0x98: 'SHRUB', 0x9A: 'BLUE_CAVE', 0x9C: 'TREE' };
	let h = 0;
	for (const c of spotKey) h = (h * 31 + c.charCodeAt(0)) >>> 0;
	return `MAP_SECRET_BASE_${SNAKE[behavior & ~1] || 'RED_CAVE'}${(h % 4) + 1}`;
}
export async function enterBase(spotKey, behavior, owner) {
	const mine = owner == null;
	let deco = [];
	if (mine) deco = myBase()?.deco || [];
	else {
		try { deco = ((await MP.call('base-get', { user: owner }))?.base?.deco) || []; } catch (e) {}
	}
	S.baseCtx = { mine, owner: owner || null, deco, spot: spotKey };
	await warpTo(baseRoomFor(spotKey, behavior), '0');
	hud.textContent = mine ? 'Your SECRET BASE. Decorate at the PC, or press Z on open floor!' : `${(owner || '').toUpperCase()}'s SECRET BASE!`;
}
export function secretSpotInteract(fx, fy, behavior) {
	const key = baseSpotKey(fx, fy, behavior);
	const mine = myBase();
	if (mine?.spot === key) {
		dialog.open('Your SECRET BASE!\n\nStep inside?   Z = Yes   X = No', d => { if (d !== 'x') enterBase(key, behavior, null); });
		return;
	}
	fetchBaseDir().then(dir => {
		const owner = dir[key];
		if (owner && owner !== (S.mpAccount?.username || '')) {
			dialog.open(`This is ${owner.toUpperCase()}'s SECRET BASE!\n\nPeek inside?   Z = Yes   X = No`, d => { if (d !== 'x') enterBase(key, behavior, owner); });
			return;
		}
		const q = mine
			? `A perfect hollow for a SECRET BASE!\n\nMove your base HERE? Your decorations\ncome along.   Z = Yes   X = No`
			: 'A perfect hollow for a SECRET BASE!\n\nMake this your base?   Z = Yes   X = No';
		dialog.open(q, d => {
			if (d === 'x') return;
			const b = { spot: key, behavior, deco: mine?.deco || [] };
			saveMyBase(b);
			baseDir = null; // the directory changed
			Journal.add('Claimed a SECRET BASE!');
			sfx('levelup');
			enterBase(key, behavior, null);
		});
	});
}
// inside a base: placing, putting away and drawing the decorations is ow_decor.js
export { DECO_ITEMS, baseDecoInteract, decoKey, decoMenu, drawBaseDeco, drawDecoMenu } from './ow_decor.js';

// ---------- async friend trades (mailbox, escrowed) ----------
// Offer a party POKeMON to a friend whether they're online or not: the mon is
// escrowed out of your save the moment the offer sends. They accept with a
// counterpart (which lands in your world as an exactly-once delivery, like a
// gift) or decline (yours comes home the same way).
export const socialMenu = { open: false, mode: 'offermon', friend: null, trades: null, trade: null, idx: 0, flash: null };
function monLine(m) { return `${m.nickname || m.name} Lv${m.level}`; }
export function openTradeOffer(f) {
	if (!S.party || S.party.length < 2) { dialog.open('You need at least two POKeMON to offer one.'); return; }
	socialMenu.open = true; socialMenu.mode = 'offermon'; socialMenu.friend = f; socialMenu.idx = 0; socialMenu.flash = null;
}
export async function openTradeInbox() {
	socialMenu.open = true; socialMenu.mode = 'inbox'; socialMenu.idx = 0; socialMenu.trades = null; socialMenu.flash = null;
	try { socialMenu.trades = (await MP.call('trade-list'))?.trades || []; } catch (e) { socialMenu.trades = []; socialMenu.flash = 'Could not reach the server.'; }
}
// (notes kept in the save: an offer or an accept whose request died is asked again until the server answers, so a
// POKeMON that left the party is either with the server or back in the party, never neither and never both)
const mail = () => TL.readMail(JSON.stringify(safeLoad(TL.MAIL_KEY, {})));
const mailSave = m => safeSave(TL.MAIL_KEY, m);
const callOrNull = async (a, b) => { try { return await MP.call(a, b); } catch (e) { return null; } };
export async function sendTradeOffer(f, monIdx) {
	const mon = S.party[monIdx];
	if (!mon || S.party.length < 2) return;
	const oid = TL.newOid(), m = mail();
	mailSave({ ...m, out: [...m.out, { oid, to: f.username, mon }] });   // the note, then the removal, in one breath
	S.party.splice(monIdx, 1); // escrow: it leaves the save before the offer sends
	saveParty(S.party);
	socialMenu.open = false;
	const r = await callOrNull('trade-offer', { to: f.username, mon, oid });
	if (r && r.ok) {
		mailSave({ ...mail(), out: mail().out.filter(x => x.oid !== oid) });
		Journal.add(`Offered ${monLine(mon)} to ${f.username} in a trade`);
		dialog.open(`Your trade offer is on its way!\n\n${monLine(mon)} will wait with ${f.username}\nuntil they accept or decline.`);
	} else if (TL.heard(r)) {   // the server said no: it comes straight home
		mailSave({ ...mail(), out: mail().out.filter(x => x.oid !== oid) });
		addCaught(S.party, mon); saveParty(S.party);
		dialog.open('The offer could not be sent — ' + r.error + '.\nYour POKeMON is back safe.');
	} else dialog.open(`No answer from the server.\n\n${monLine(mon)} is kept safe: the offer will be sent\nwhen the connection is back.`);
}
/** Offers and accepts whose request died: asked again (on boot, and when the connection returns). */
export async function settleMailTrades() {
	if (!MP_ON) return;
	for (const o of mail().out) {
		// (a page that died after the note and before the removal: the POKeMON never left, so there is nothing to send)
		if (TL.locate([o.mon], S.party, getBox())) { mailSave({ ...mail(), out: mail().out.filter(x => x.oid !== o.oid) }); continue; }
		const r = await callOrNull('trade-offer', { to: o.to, mon: o.mon, oid: o.oid });
		if (!TL.heard(r)) continue;
		mailSave({ ...mail(), out: mail().out.filter(x => x.oid !== o.oid) });
		if (!r.ok) { addCaught(S.party, o.mon); saveParty(S.party); dialog.open(`Your offer to ${o.to} could not be sent — ${r.error}.\n${monLine(o.mon)} is back safe.`); }
	}
	for (const a of mail().acc) {
		if (TL.locate([a.mon], S.party, getBox())) { mailSave({ ...mail(), acc: mail().acc.filter(x => x.id !== a.id) }); continue; }
		const r = await callOrNull('trade-accept', { id: a.id, mon: a.mon });
		if (!TL.heard(r)) continue;
		mailSave({ ...mail(), acc: mail().acc.filter(x => x.id !== a.id) });
		if (r.ok && r.mon) { Dex.markCaught(r.mon.speciesId); dexMilestoneCheck(); addCaught(S.party, r.mon); saveParty(S.party); dialog.open(`Trade complete!\n\n${monLine(r.mon)} arrived from ${a.from}.`); }
		else { addCaught(S.party, a.mon); saveParty(S.party); dialog.open(`The trade with ${a.from} fell through — ${r.error}.\n${monLine(a.mon)} is back safe.`); }
	}
}
export async function acceptTrade(trade, monIdx) {
	const mine = S.party[monIdx];
	if (!mine || S.party.length < 2) return;
	{ const m = mail(); mailSave({ ...m, acc: [...m.acc, { id: trade.id, from: trade.from, mon: mine }] }); }
	S.party.splice(monIdx, 1);
	saveParty(S.party);
	socialMenu.open = false;
	const done = () => mailSave({ ...mail(), acc: mail().acc.filter(x => x.id !== trade.id) });
	try {
		const r = await callOrNull('trade-accept', { id: trade.id, mon: mine });
		if (!TL.heard(r)) { dialog.open(`No answer from the server.\n\n${monLine(mine)} is kept safe: the trade will be finished\nwhen the connection is back.`); return; }
		done();
		if (r?.error) throw new Error(r.error);
		const got = r.mon;
		Dex.markCaught(got.speciesId); dexMilestoneCheck();
		const where = addCaught(S.party, got);
		saveParty(S.party);
		Journal.add(`Traded ${monLine(mine)} to ${trade.from} for ${monLine(got)}!`);
		sfx('levelup');
		dialog.open(`Trade complete!\n\n${monLine(got)} arrived from ${trade.from}${where === 'box' ? ' (sent to the box)' : ''}.\nTake good care of it!`);
	} catch (e) {
		addCaught(S.party, mine); saveParty(S.party);
		dialog.open('The trade fell through — ' + (e?.message || 'no connection') + '.\nYour POKeMON is back safe.');
	}
}
export async function declineTrade(trade) {
	socialMenu.open = false;
	try { await MP.call('trade-decline', { id: trade.id }); dialog.open(`You declined ${trade.from}'s offer.\nTheir POKeMON is on its way home.`); }
	catch (e) { dialog.open('Could not decline right now — try again later.'); }
}
// on boot: accepted/declined counterparts come home, exactly once each
export async function claimTradeDeliveries() {
	if (!MP_ON) return;
	let list = [];
	try { list = (await MP.call('trade-deliveries'))?.deliveries || []; } catch (e) { return; }
	for (const d of list) {
		// taken in first and noted in the save in the same breath, claimed second: a claim whose answer is lost is not a lost POKeMON
		const applied = TL.readApplied(JSON.stringify(safeLoad(TL.APPLIED_KEY, [])));
		const got = d && d.mon ? d : null;
		if (!got) continue;
		if (applied.includes('mail:' + d.id)) { callOrNull('trade-claim', { id: d.id }); continue; }
		safeSave(TL.APPLIED_KEY, [...applied, 'mail:' + d.id].slice(-80));
		Dex.markCaught(got.mon.speciesId); dexMilestoneCheck();
		const where = addCaught(S.party, got.mon);
		saveParty(S.party);
		callOrNull('trade-claim', { id: d.id });
		if (got.returned) {
			dialog.open(`${monLine(got.mon)} came home —\n${got.from} declined the trade.${where === 'box' ? '\n(Sent to the box.)' : ''}`);
		} else {
			Journal.add(`${got.from} accepted the trade — ${monLine(got.mon)} arrived!`);
			dialog.open(`${got.from} accepted your trade!\n\n${monLine(got.mon)} is yours now${where === 'box' ? ' (sent to the box)' : ''}.`);
		}
	}
}
export function socialKey(k) {
	const s = socialMenu;
	if (s.mode === 'inbox') {
		const list = s.trades || [];
		const rows = list.length + 1;
		if (k === 'ArrowUp') s.idx = (s.idx + rows - 1) % rows;
		if (k === 'ArrowDown') s.idx = (s.idx + 1) % rows;
		if (k === 'x' || k === 'Escape') { s.open = false; return; }
		if (k !== 'z' && k !== 'Enter') return;
		if (s.idx >= list.length) { s.open = false; return; }
		const t = list[s.idx];
		dialog.open(`${t.from} offers ${monLine(t.mon)}!\n\nZ = Accept (pick your POKeMON)\nX = Decline (sends theirs home)`, d => {
			if (d === 'x') { declineTrade(t); return; }
			if (!S.party || S.party.length < 2) { dialog.open('You need at least two POKeMON to trade one.'); return; }
			s.mode = 'acceptmon'; s.trade = t; s.idx = 0;
		});
		return;
	}
	// offermon / acceptmon: a party row picker
	if (k === 'ArrowUp') s.idx = (s.idx + S.party.length - 1) % S.party.length;
	if (k === 'ArrowDown') s.idx = (s.idx + 1) % S.party.length;
	if (k === 'x' || k === 'Escape') { s.open = false; return; }
	if (k !== 'z' && k !== 'Enter') return;
	if (!S.party[s.idx]) return;
	if (s.mode === 'offermon') {
		const f = s.friend, mon = S.party[s.idx];
		dialog.open(`Offer ${monLine(mon)} to ${f.username}?\n\nIt leaves your party until they answer.\nZ = Yes   X = No`, d => { if (d !== 'x') sendTradeOffer(f, s.idx); });
	} else if (s.mode === 'acceptmon') {
		const t = s.trade, mine = S.party[s.idx];
		dialog.open(`Trade YOUR ${monLine(mine)} for\n${t.from}'s ${monLine(t.mon)}?\n\nZ = Trade!   X = No`, d => { if (d !== 'x') acceptTrade(t, s.idx); });
	}
}
export function drawSocial(W, H) {
	const u = H / 480;
	const s = socialMenu;
	if (s.mode === 'inbox') {
		const list = s.trades;
		const rows = list == null ? ['(loading…)'] : list.map(t => `${t.from} offers ${monLine(t.mon)}`).concat(['Back']);
		optionList(W, H, u, 'TRADE OFFERS', 'Z: answer an offer', rows, s.idx, 'soc:', s.flash);
		return;
	}
	menuChrome(W, H, u, s.mode === 'offermon' ? `OFFER A TRADE — to ${s.friend?.username}` : `TRADE WITH ${s.trade?.from}`,
		s.mode === 'offermon' ? 'Which POKeMON do you offer?' : `Their ${s.trade ? monLine(s.trade.mon) : ''} — pick yours to send.`);
	S.party.forEach((mo, i) => monRow('socm:' + i, 24 * u, (76 + i * 62) * u, W - 48 * u, 56 * u, mo, s.idx === i, u));
}

// ---------- Shoal Cave tides ----------
// The Clock drives Emerald's real rhythm: LOW tide 3-9 and 15-21, HIGH tide
// otherwise. At high tide the Inner Room swaps to its shipped high-tide layout
// (flooded — Surf country) and the deeper rooms (Stairs/Lower/Ice) are
// underwater outright. The high-tide map shipped as a layout-only shell (no
// warps, even in the decomp — events live on the low map), so its warps are
// injected at load and arrival is re-placed by hand. SHOAL SALT × 4 and SHOAL
// SHELL × 4 hide at the classic dig spots, and the hermit at the entrance trades
// 4 + 4 for his SHELL BELL.
//
// THE TIDE is the hour's (shoalTide) until you walk in from Route 125: then the
// entrance room's ON_TRANSITION (`special UpdateShoalTideFlag`, time_events.js)
// latches it in FLAG_SYS_SHOAL_TIDE, which also lays the entrance room's high-tide
// layout, and it holds until you leave the cave, as on the GBA (shoalTideHere).
// THE ITEMS are Emerald's: each spot's FLAG_RECEIVED_SHOAL_* (time_events.js
// SHOAL_ITEM_FLAGS), the piles drawn by the rooms' ON_LOAD until dug; a new day sets
// FLAG_SYS_SHOAL_ITEM, and the next time you talk to the hermit he puts all eight
// back (ResetShoalItems). Before, a spot stayed dug for the whole save.
const SHOAL_KEY = 'magepunk_shoal_v1';   // the pre-flag record: still written, read as "dug"
export const shoalTide = () => { const h = Clock.hour(); return (h >= 3 && h < 9) || (h >= 15 && h < 21) ? 'low' : 'high'; };
// the tide inside the cave: latched on the way in from outdoors (S.shoalTideLatched)
export const shoalTideHere = () => S.shoalTideLatched ? (Story.getFlag('FLAG_SYS_SHOAL_TIDE') ? 'high' : 'low') : shoalTide();
// which dig spot yields what, by map:x,y (the decomp's ShoalSalt1-4/ShoalShell1-4)
const SHOAL_ITEM_AT = {
	'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:31,8': 'shoalsalt', 'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:14,26': 'shoalsalt',
	'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:41,20': 'shoalshell', 'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:41,10': 'shoalshell',
	'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:6,9': 'shoalshell', 'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:16,13': 'shoalshell',
	'MAP_SHOAL_CAVE_LOW_TIDE_LOWER_ROOM:18,2': 'shoalsalt', 'MAP_SHOAL_CAVE_LOW_TIDE_STAIRS_ROOM:11,11': 'shoalsalt',
};
// the low Inner Room's warp list, mirrored into the high-tide shell at load
const SHOAL_INNER_WARPS = [
	{ x: 34, y: 29, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_ENTRANCE_ROOM', dest_warp_id: '1' },
	{ x: 38, y: 15, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_STAIRS_ROOM', dest_warp_id: '0' },
	{ x: 42, y: 4, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_STAIRS_ROOM', dest_warp_id: '1' },
	{ x: 19, y: 14, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_LOWER_ROOM', dest_warp_id: '0' },
	{ x: 15, y: 19, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_LOWER_ROOM', dest_warp_id: '1' },
	{ x: 30, y: 25, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_LOWER_ROOM', dest_warp_id: '2' },
	{ x: 14, y: 33, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_ENTRANCE_ROOM', dest_warp_id: '2' },
	{ x: 40, y: 33, dest_map: 'MAP_SHOAL_CAVE_LOW_TIDE_ENTRANCE_ROOM', dest_warp_id: '3' },
];
let shoalArrival = null; // set by shoalWarp: where to stand after the shell map loads
// warp overrides: high tide floods the deep rooms and swaps the Inner Room
export function shoalWarp(w) {
	if (shoalTideHere() === 'low') return null;
	if (/SHOAL_CAVE_LOW_TIDE_(STAIRS|LOWER|ICE)_ROOM$/.test(w.dest_map)) {
		dialog.open('Seawater surges through the passage!\n\nThe way down is underwater until the tide\ngoes out. (Low tide: 3-9 and 15-21.)');
		return 'blocked';
	}
	// only the ENTRANCE door swaps you into the flooded room — climbing back UP
	// from a deep room lands in the low layout as a grace (no stranding)
	if (w.dest_map === 'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM' && world.current?.name === 'ShoalCave_LowTideEntranceRoom') {
		const idx = Math.max(0, parseInt(w.dest_warp_id, 10) || 0);
		shoalArrival = [SHOAL_INNER_WARPS[idx]?.x ?? 34, SHOAL_INNER_WARPS[idx]?.y ?? 29];
		return { map: 'MAP_SHOAL_CAVE_HIGH_TIDE_INNER_ROOM', warp: w.dest_warp_id };
	}
	return null;
}
export function shoalFixup(label) {
	if (!/^ShoalCave_/.test(label || '')) S.shoalTideLatched = false;   // out of the cave: the tide is the hour's again
	if (label !== 'ShoalCave_HighTideInnerRoom') { shoalArrival = null; return; }
	for (const wv of SHOAL_INNER_WARPS) {
		if (!world.warps.some(x => x.x === wv.x && x.y === wv.y)) world.warps.push({ ...wv });
	}
	if (shoalArrival) { player.setTile(shoalArrival[0], shoalArrival[1]); shoalArrival = null; }
	// the shell has no scripts: lay the SHELL stones not yet taken, as the low room's
	// ON_LOAD does (ShoalCave_LowTideInnerRoom_EventScript_SetShoalItemMetatiles3..6)
	for (const [key, flag] of Object.entries(SHOAL_ITEM_FLAGS)) {
		if (!/SHELL/.test(flag) || !key.startsWith('MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM:') || shoalDug(key)) continue;
		const [x, y] = key.split(':')[1].split(',').map(Number);
		world.setMetatile(x, y, METATILE_SHOAL_STONE_LARGE, true);
	}
}
const METATILE_SHOAL_PILE_SMALL = 0x35A;                                        // METATILE_Cave_ShoalCave_DirtPile_Small
const METATILE_SHOAL_STONE_LARGE = 0x359, METATILE_SHOAL_STONE_SMALL = 0x35B;   // METATILE_Cave_ShoalCave_BlueStone_*
// a spot is dug while its flag is set; a dig from before the flags counts once
function shoalDug(key) {
	const flag = SHOAL_ITEM_FLAGS[key];
	if (!flag) return false;
	if (Story.getFlag(flag)) return true;
	const st = safeLoad(SHOAL_KEY, { taken: {} });
	if (st.taken?.[key]) { Story.setFlag(flag); return true; }
	return false;
}
export function shoalDig() {
	// the high-tide Inner Room is the low one flooded: one set of spots, one record
	const room = world.current?.map?.id === 'MAP_SHOAL_CAVE_HIGH_TIDE_INNER_ROOM' ? 'MAP_SHOAL_CAVE_LOW_TIDE_INNER_ROOM' : world.current?.map?.id;
	const key = `${room}:${player.tx + ((({ down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] })[player.facing] || [0, 0])[0])},${player.ty + ((({ down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] })[player.facing] || [0, 0])[1])}`;
	const item = SHOAL_ITEM_AT[key];
	if (!item) { dialog.open('Just wet cave rock.'); return; }
	if (shoalDug(key)) { dialog.open('You already dug everything out of this spot.'); return; }
	const st = safeLoad(SHOAL_KEY, { taken: {} });
	st.taken = st.taken || {};
	st.taken[key] = 1;
	safeSave(SHOAL_KEY, st);
	Story.setFlag(SHOAL_ITEM_FLAGS[key]);
	// the pile / stone goes small and walkable, as the decomp's ShoalSalt / ShoalShell scripts
	{
		const [x, y] = key.split(':')[1].split(',').map(Number);
		world.setMetatile(x, y, item === 'shoalsalt' ? METATILE_SHOAL_PILE_SMALL : METATILE_SHOAL_STONE_SMALL, false);
	}
	Bag.addItem(item, 1);
	sfx('item_get');
	dialog.open(`Buried in the ${item === 'shoalsalt' ? 'briny sand' : 'shallows'}...\n\nYou dug up a ${Bag.ITEMS[item].name}!`);
}
export function shoalHermitTalk() {
	// `dotimebasedevents`, then ResetShoalItems once a day has passed
	updatePerDay();
	if (resetShoalItemsIfDue()) { const st = safeLoad(SHOAL_KEY, { taken: {} }); st.taken = {}; safeSave(SHOAL_KEY, st); }
	const salt = Bag.count('shoalsalt'), shell = Bag.count('shoalshell');
	if (salt >= 4 && shell >= 4) {
		dialog.open(`HERMIT: Ooh! ${salt} SHOAL SALT and ${shell} SHOAL SHELL!\nWith 4 of each I can craft my masterpiece.\n\nShall I?   Z = Yes   X = No`, declined => {
			if (declined === 'x') return;
			for (let i = 0; i < 4; i++) { Bag.consume('shoalsalt'); Bag.consume('shoalshell'); }
			Bag.addItem('shellbell', 1);
			sfx('levelup');
			Journal.add('The hermit crafted a SHELL BELL from shoal salt and shells!');
			dialog.open('HERMIT: Grind the salt, polish the shells...\n\nDone! Here — a SHELL BELL! The holder drains\na little life from every hit it lands.');
		});
		return;
	}
	dialog.open(`HERMIT: I craft SHELL BELLS from what this cave\nhides — 4 SHOAL SALT and 4 SHOAL SHELL.\n(You carry ${salt} salt, ${shell} shell.)\n\nSalt lies deep — low tide only. Shells sit in\nthe inner cavern. Dig at the sparkling spots!`);
}
// pokecrystal KurtsHouse.asm Kurt1.GotLureBall -> .CanGiveGSBallToKurt: Kurt's
// GS BALL branch runs when he may take it (EVENT_CAN_GIVE_GS_BALL_TO_KURT) and he
// either has it already (EVENT_GAVE_GS_BALL_TO_KURT) or you carry it. (The checks
// before it, EVENT_TEMPORARY_UNTIL_MAP_RELOAD_1 and EVENT_GAVE_KURT_*_APRICORN,
// belong to the script's own apricorn flow, which kurtTalk replaces: never set.)
export function kurtGSBallDue() {
	return !!Story.getFlag('EVENT_CAN_GIVE_GS_BALL_TO_KURT') && (!!Story.getFlag('EVENT_GAVE_GS_BALL_TO_KURT') || Bag.count('gsball') > 0);
}
export function kurtTalk() {
	const held = Object.keys(Bag.ITEMS).filter(id => Bag.ITEMS[id].kind === 'apricorn' && Bag.count(id) > 0);
	if (!held.length) {
		dialog.open('KURT: I turn APRICORNS into POKe BALLS — my own\nhandiwork, better than store-bought!\n\nAPRICORNS grow on the trees along ROUTE 37\nand ROUTE 42. Bring me any color!');
		return;
	}
	const id = held[0];
	const ball = Bag.ITEMS[id].ball;
	dialog.open(`KURT: Ah, a ${Bag.ITEMS[id].name}! I can craft that into\na ${Bag.ITEMS[ball].name}. (You have ${Bag.count(id)}.)\n\nShall I?   Z = Yes   X = No`, declined => {
		if (declined === 'x') return;
		Bag.consume(id);
		Bag.addItem(ball, 1);
		sfx('levelup');
		dialog.open(`KURT: Hrmph... rrgh... THERE!\n\nOne ${Bag.ITEMS[ball].name}, made the old way!\nBring me more APRICORNS any time.`);
	});
}

// ---------- roaming legendaries ----------
// RAIKOU and ENTEI prowl Johto's routes, LATIOS and LATIAS Hoenn's, once that
// region holds 4 badges. They hop to a new route every map change; on their
// route they can take over a wild encounter — flee-prone (Mean Look holds
// them) and their wounds persist between meetings, the classic chase. Fainting
// one loses it for the save, like the old games.
const ROAM_KEY = 'magepunk_roamers_v1';
export const ROAMERS = {
	raikou: { region: 'JOHTO', level: 40 },
	entei: { region: 'JOHTO', level: 40 },
	latios: { region: 'HOENN', level: 40 },
	latias: { region: 'HOENN', level: 40 },
	// SINNOH's are let loose by its story, not by a badge count: MESPRIT flees its lake, CRESSELIA Fullmoon Island,
	// and PROF. OAK sends word of the three birds after the League (special SinnohAddRoamer, ow_sinnoh.js)
	mesprit: { region: 'SINNOH', level: 50, flag: 'sinnoh_roamer_mesprit' },
	cresselia: { region: 'SINNOH', level: 50, flag: 'sinnoh_roamer_cresselia' },
	articuno: { region: 'SINNOH', level: 60, flag: 'sinnoh_roamer_articuno' },
	zapdos: { region: 'SINNOH', level: 60, flag: 'sinnoh_roamer_zapdos' },
	moltres: { region: 'SINNOH', level: 60, flag: 'sinnoh_roamer_moltres' },
	// UNOVA's quarrelling brothers, from the storm over ROUTE 7 on: each has its own sky where it goes (ow_unova_legends.js)
	...UNOVA_ROAMERS,
};
// (one of UNOVA's that is caught, or fainted since the last HALL OF FAME, is on no road: a ring may have had it before)
const offTheRoads = cfg => !!cfg.home && spent(cfg);
const roadsOf = cfg => cfg.region === 'UNOVA' ? unovaRoads() : ROAM_ROUTES[cfg.region];
export const ROAM_ROUTES = {
	JOHTO: ['Route29', 'Route30', 'Route31', 'Route32', 'Route33', 'Route34', 'Route35', 'Route36', 'Route37', 'Route38', 'Route39', 'Route42', 'Route43', 'Route44', 'Route45', 'Route46'],
	HOENN: ['Route110', 'Route111', 'Route112', 'Route113', 'Route114', 'Route115', 'Route116', 'Route117', 'Route118', 'Route119', 'Route120', 'Route121'],
	SINNOH: ['SinnohRoute201', 'SinnohRoute202', 'SinnohRoute203', 'SinnohRoute204', 'SinnohRoute205_South', 'SinnohRoute206', 'SinnohRoute207', 'SinnohRoute208', 'SinnohRoute209', 'SinnohRoute215', 'SinnohRoute218', 'SinnohRoute221', 'SinnohRoute222'],
	UNOVA: UNOVA_ROADS,   // (all of them; three only once the road goes there: unovaRoads)
};
export function roamState() { return safeLoad(ROAM_KEY, {}); }
function saveRoam(st) { safeSave(ROAM_KEY, st); }
// every map change, each active roamer bolts to a random route of its region. UNOVA's two are never both on one road, and
// the one whose road you are coming onto is still there: the log says where they are (ow_unova_legends.js)
export function roamersOnMapChange() {
	const st = roamState();
	let changed = false;
	for (const [key, cfg] of Object.entries(ROAMERS)) {
		if (st[key]?.down || offTheRoads(cfg)) continue;
		const let_ = cfg.home ? cfg.let : cfg.flag;   // (at home `flag` is the catch's)
		if (let_ ? !Story.getFlag(let_) : (Badges.count(cfg.region) || 0) < 4) continue;
		const other = cfg.home && Object.keys(UNOVA_ROAMERS).find(k => k !== key && st[k] && !st[k].down && !offTheRoads(ROAMERS[k]));
		const taken = other ? roadName(st[other].map) : '';
		const pool = roadsOf(cfg).filter(m => !taken || roadName(m) !== taken);
		const road = cfg.home && st[key] ? roadName(st[key].map) : '';
		if (road && road !== taken && road === roadName(world.current?.name)) continue;
		if (!st[key]) {
			st[key] = { map: pool[Math.floor(Math.random() * pool.length)], hp: null, seen: false };
			Journal.add(`Rumors spread of a strange POKeMON roaming ${cfg.region}...`);
			hud.textContent = `Rumors tell of something powerful roaming ${cfg.region}'s routes...`;
			changed = true;
		} else {
			st[key].map = pool[Math.floor(Math.random() * pool.length)];
			changed = true;
		}
	}
	if (changed) saveRoam(st);
	const sky = ROAMERS[roamerHere()]?.sky;
	if (sky) setSky(sky);
}
export const roamerHere = () => Object.keys(ROAMERS).find(k => {
	const st = roamState()[k];
	return st && !st.down && st.map === world.current?.name && !offTheRoads(ROAMERS[k]);
}) || null;
// a HALL OF FAME: a brother that fainted, and was never caught, is on the roads again (ow_progression.js)
export function returnUnovaRoamers() {
	const st = roamState(), back = [];
	for (const [key, cfg] of Object.entries(UNOVA_ROAMERS)) {
		if (Dex.isCaught(key) || !Story.getFlag(cfg.flag)) continue;
		Story.clearFlag(cfg.flag); Story.clearFlag(cfg.ko);
		if (st[key]?.down) { delete st[key]; saveRoam(st); }
		back.push(key);
	}
	return back;
}
export function roamerEnd(key) {
	return result => {
		const st = roamState();
		if (result === 'caught' && battle.lastCaught) {
			Dex.markCaught(battle.lastCaught.speciesId); dexMilestoneCheck();
			const where = addCaught(S.party, battle.lastCaught);
			hud.textContent = `${battle.lastCaught.name} ${where === 'party' ? 'joined the party!' : 'was sent to the box'}`;
			offerNickname(battle.lastCaught);
			st[key] = { down: true }; saveRoam(st);
			if (ROAMERS[key]?.home) Story.setFlag(ROAMERS[key].flag);
			skyAfter(ROAMERS[key]);
			syncOverworldAchievements();
		} else if (result === 'victory') {
			st[key] = { down: true }; saveRoam(st); // fainted — gone for this save, like the classics
			if (ROAMERS[key]?.home) { Story.setFlag(ROAMERS[key].flag); Story.setFlag(ROAMERS[key].ko); }
			skyAfter(ROAMERS[key]);
			if (ROAMERS[key]?.home) legendFaintedNotice(ROAMERS[key]);   // (UNOVA's are back after a HALL OF FAME, as every legendary)
			else hud.textContent = 'The roaming POKeMON fainted... it will not be seen again.';
			evolution.check(S.party, battle.data);
		} else if (result === 'defeat') {
			whiteOut();
		} else {
			// it bolted (or you ran): its wounds travel with it
			if (st[key] && !st[key].down) {
				st[key].hp = battle.lastFoe?.curHP ?? st[key].hp;
				st[key].status = battle.lastFoe?.status || null;
				saveRoam(st);
			}
			saveParty(S.party);
		}
	};
}
export function startRoamerBattle(key) {
	if (!S.party || !leadMon(S.party) || battle.blocking) return;
	const st = roamState(), cfg = ROAMERS[key];
	Dex.markSeen(key);
	if (cfg.met) Story.setFlag(cfg.met);
	if (st[key]) { st[key].seen = true; saveRoam(st); }
	battle.themeHint = 'legendary';
	battle.endSpec = { kind: 'roamer', roamer: key };
	battle.start(S.party, key, cfg.over ? postgameLevel(cfg.over) : cfg.level, roamerEnd(key), null,
		{ roamer: { hp: st[key]?.hp ?? null, status: st[key]?.status || null }, moves: cfg.moves });
}

// ---------- the Johto RADIO ----------
// Every radio object used to print one static "cheerful march" line. Tune in for
// real: four channels — POKeMON MUSIC (swaps the BGM), OAK'S PKMN TALK (reports
// where the roaming legendaries were last seen), BUENA'S PASSWORD (a daily
// Blue-Point draw with a prize ladder) and the LUCKY CHANNEL (a daily lottery
// against your Trainer ID). Driven as a stateful canvas menu (the gcMenu/shopMenu
// pattern), intercepted in runScriptLabel before the std body would run.
const RADIO_CHANNELS = ['POKeMON MUSIC', "OAK'S PKMN TALK", "BUENA'S PASSWORD", 'LUCKY CHANNEL', 'TURN IT OFF'];
// Crystal's POKé FLUTE station (20.0): only with the EXPN CARD, and only in Kanto
// (this port's Gen-2 Kanto is JOHKANTO). Tuned in beside Vermilion's SNORLAX it
// wakes him — special SnorlaxAwake reads S.radioStation (playtest 2026-10-14).
export const POKE_FLUTE_CHANNEL = 'POKé FLUTE';
const pokeFluteAvailable = () => Story.getFlag('ENGINE_EXPN_CARD') && /^MAP_JOHKANTO_/.test(world.current?.map?.id || '');
export const radioChannels = () => pokeFluteAvailable()
	? [...RADIO_CHANNELS.slice(0, -1), POKE_FLUTE_CHANNEL, RADIO_CHANNELS[RADIO_CHANNELS.length - 1]]
	: RADIO_CHANNELS;
// Crystal's radio-only tunes weren't ported, so real, present city themes stand
// in as "stations" (each key is confirmed live in music_map.json).
const RADIO_STATIONS = [
	{ name: 'POKeMON MARCH', key: 'crystal_MUSIC_GOLDENROD_CITY' },
	{ name: 'POKeMON LULLABY', key: 'crystal_MUSIC_POKEMON_CENTER' },
	{ name: 'UNOWN RADIO', key: 'crystal_MUSIC_ECRUTEAK_CITY' },
];
S.radioTune = null;   // BGM override while a music channel plays; cleared on map change
S.radioStation = null; // which station that is ('POKE_FLUTE' for SnorlaxAwake); cleared with it
export const radioMenu = { open: false, idx: 0, station: 0 };
// deterministic 32-bit FNV-1a — daily draws hash the date so a channel can't be
// re-rolled by tuning in twice
const hashStr = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };

// a stable 5-digit Trainer ID. Derived from the account name (identical across
// devices when signed in), else a once-seeded local id. Zero-padded at display.
export function playerTID() {
	const name = (MP.cachedState?.() || {}).username || localStorage.getItem('magepunk_name') || '';
	if (name) return hashStr(name) % 100000;
	let tid = parseInt(localStorage.getItem('magepunk_tid') || '0', 10);
	if (!tid) { tid = 1 + Math.floor(Math.random() * 99998); safeSaveStr('magepunk_tid', String(tid)); }
	return tid % 100000;
}
export const tidStr = () => String(playerTID()).padStart(5, '0');

export function openRadio() { radioMenu.open = true; radioMenu.idx = 0; sfx('ui_open'); }

// POKeMON MUSIC: cycle to the next station and take over the BGM until you leave
function playRadioStation() {
	const s = RADIO_STATIONS[radioMenu.station % RADIO_STATIONS.length];
	radioMenu.station++;
	S.radioTune = s.key; S.radioStation = 'MUSIC'; bgmTick();   // apply the override immediately
	return `The RADIO tunes to POKeMON MUSIC.  ♪ Now playing: ${s.name} ♪`;
}

// OAK'S PKMN TALK: the roaming-legendary sighting report. The roamer system
// already moves Raikou/Entei/Latios/Latias each map change but nothing announced
// where — this is that missing readout.
export function oakTalkText() {
	const st = roamState();
	const sightings = [];
	for (const key of Object.keys(ROAMERS)) {
		const r = st[key];
		if (!r || r.down || !r.map || offTheRoads(ROAMERS[key])) continue;
		const nm = (battle.data?.species?.[key]?.name || key).toUpperCase();
		sightings.push(`${nm} near ${roadName(r.map)}`);
	}
	if (!sightings.length) return "PROF. OAK'S PKMN TALK: ...and remember, different POKeMON appear by day and by night! Keep exploring, and you'll fill that POKeDEX.";
	return 'PROF. OAK\'S PKMN TALK: We have sighting reports! ' + sightings.join('.  ') + '.  Go get \'em!';
}

// BUENA'S PASSWORD: one tune-in per day earns a Blue Point; crossing a threshold
// on the ladder hands a prize (once each). The daily password itself is flavour.
const BUENA_KEY = 'magepunk_buena_v1';
const BUENA_WORDS = ['LAPRAS', 'PIKACHU', 'MACHOP', 'EEVEE', 'ODDISH', 'SLOWPOKE', 'DIGLETT', 'PIDGEY', 'GEODUDE', 'GENGAR', 'ONIX', 'ABRA', 'MAGIKARP', 'DITTO'];
const BUENA_PRIZES = [ // Blue-Point balance -> a one-time prize when you reach it
	{ at: 3, item: 'pokeball', n: 5 }, { at: 7, item: 'ultraball', n: 3 },
	{ at: 15, item: 'ppup', n: 1 }, { at: 25, item: 'rarecandy', n: 1 }, { at: 40, item: 'maxrevive', n: 2 },
];
export function buenaText() {
	const st = safeLoad(BUENA_KEY, { date: '', points: 0, claimed: 0 });
	const today = new Date().toDateString();
	const word = BUENA_WORDS[hashStr(today) % BUENA_WORDS.length];
	if (st.date === today) return `BUENA'S PASSWORD: Today's password is still "${word}"! You've already tuned in today. (Blue Points: ${st.points})`;
	st.date = today; st.points = (st.points || 0) + 1;
	let msg = `BUENA'S PASSWORD: Today's password is "${word}"! Thanks for listening — +1 Blue Point! (Total: ${st.points})`;
	for (const p of BUENA_PRIZES) {
		if (st.points >= p.at && (st.claimed || 0) < p.at) {
			st.claimed = p.at; Bag.addItem(p.item, p.n);
			msg += `  ★ ${p.at} points reached! BUENA sends you ${p.n}x ${(Bag.ITEMS[p.item]?.name || p.item)}!`;
			break;
		}
	}
	safeSave(BUENA_KEY, st);
	return msg;
}

// LUCKY CHANNEL: the daily Lucky Number Show. Today's number is fixed per date;
// the more trailing digits it shares with your Trainer ID, the bigger the prize.
const LOTTO_KEY = 'magepunk_lottery_v1';
const LOTTO_PRIZES = { 5: ['masterball', 1, 'the GRAND PRIZE — a MASTER BALL'], 4: ['ppup', 1, '2nd prize — a PP UP'], 3: ['rarecandy', 1, '3rd prize — a RARE CANDY'], 2: ['ultraball', 2, '4th prize — 2 ULTRA BALLS'] };
export function luckyText() {
	const st = safeLoad(LOTTO_KEY, { date: '' });
	const today = new Date().toDateString();
	const tid = tidStr();
	if (st.date === today) return `LUCKY CHANNEL: Today's drawing is over! Please come back tomorrow. (Your ID: ${tid})`;
	st.date = today; safeSave(LOTTO_KEY, st);
	const draw = String(hashStr('lotto:' + today) % 100000).padStart(5, '0');
	let match = 0; for (let i = 1; i <= 5; i++) { if (draw.slice(-i) === tid.slice(-i)) match = i; else break; }
	if (match >= 2) { const [item, n, label] = LOTTO_PRIZES[match]; Bag.addItem(item, n); return `LUCKY CHANNEL: Today's Lucky Number is ${draw}! Your ID ${tid} matches the last ${match} digits — you win ${label}!`; }
	return `LUCKY CHANNEL: Today's Lucky Number is ${draw}. Your ID is ${tid}. No match today — better luck tomorrow!`;
}

export function radioKey(k) {
	const chans = radioChannels(), n = chans.length;
	if (k === 'ArrowUp') { radioMenu.idx = (radioMenu.idx + n - 1) % n; return; }
	if (k === 'ArrowDown') { radioMenu.idx = (radioMenu.idx + 1) % n; return; }
	if (k === 'x' || k === 'Escape') { radioMenu.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		const label = chans[radioMenu.idx];
		if (label === 'TURN IT OFF') { S.radioTune = null; S.radioStation = null; bgmTick(); radioMenu.open = false; return; }
		if (label === POKE_FLUTE_CHANNEL) {
			// Crystal's own POKé FLUTE channel song (MUSIC_POKE_FLUTE_CHANNEL, served
			// from bgm_extra/ — sound.js BGM_EXTRA); the station is what SNORLAX hears
			S.radioTune = 'crystal_MUSIC_POKE_FLUTE_CHANNEL'; S.radioStation = 'POKE_FLUTE'; bgmTick();
			radioMenu.open = false;
			dialog.open('The RADIO tunes to the POKé FLUTE.  ♪ A soothing melody plays. ♪', () => { radioMenu.open = true; });
			return;
		}
		const ch = RADIO_CHANNELS.indexOf(label);
		const text = ch === 0 ? playRadioStation() : ch === 1 ? oakTalkText() : ch === 2 ? buenaText() : luckyText();
		radioMenu.open = false;                      // hand off to the dialog...
		dialog.open(text, () => { radioMenu.open = true; }); // ...then reopen so you can keep tuning
	}
}
export function drawRadio(W, H) {
	drawVertical(W, H, H / 480, 'RADIO', 'Tune in — up/down pick, Z listen, X off.', radioChannels(), radioMenu.idx, 'radio');
}
