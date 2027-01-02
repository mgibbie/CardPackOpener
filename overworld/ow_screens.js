// ow_screens.js — the START-menu screens and service counters: the menu itself, POKeDEX, friends, mail, quests, the player/trainer menu, deck select and CARDS, the run-mode menu, and the service NPCs (in-game trades, the DAY CARE, the NAME RATER, the move relearner).
// Split out of main.js (Plans/MAIN_JS_SPLIT_PLAN.md, phase 3); cut and paste only.
import { hasPhone, openPhoneMenu } from './phone.js';
import * as MP from '../battlecards/mpmode.js';
import * as Bag from './bag.js';
import { buildMon as battleBuildMon } from './battle.js';
import * as BUI from './ow_menuskin.js';   // the menus' Balatro-style kit (battleui's API; the battle scene keeps battleui.js)
import * as Daycare from './daycare.js';
import * as Story from './events.js';
import { Journal } from './journal.js';
import { battle, dialog, hud, player, sctx } from './ow_core.js';
import { openRadio, openTradeInbox, openTradeOffer } from './ow_features.js';
import { toggleBike } from './ow_fieldmoves.js';
import { bagMenu, canLearn, pcMenu } from './ow_menukeys.js';
import { drawVertical, menuChrome, monRow, questRows } from './ow_menus.js';
import { boosterLabel, enterMatch, leaveVisit, openMailbox, prettyId, sendCardChallenge, sendChallenge, sendMailChallenge, startTrade, visitWorld } from './ow_pvp.js';
import { S } from './ow_state.js';
import { addCaught, saveParty } from './party.js';
import * as Dex from './pokedex.js';
import * as Quest from './quest.js';
import { cry } from './sound.js';
import * as Trades from './trades.js';
// main.js's own declarations (a safe cycle: only used inside functions)
import { savePos } from './ow_input.js';
import * as Badges from './badges.js';
import { startChoice } from './choice.js';
import { openReplays } from './ow_battletape.js';
import { saveBeforeLeave } from './ow_leaveguard.js';
import { levelCapNow, playerRegion } from './ow_progression.js';
import { dexMilestoneCheck } from './ow_follower.js';
import { daycareMenu, daycareOptions, moveShop, nameRater, openTownMap, tradeMenu } from './ow_music.js';
import { PLAYER_MENU_ITEMS, THINGS_TO_DO, TRADE_CATS, TRADE_STEPS, cardsMenu, deckSelect, dexMenu, optionsMenu, partyMenu, playerMenu, questMenu, runMenu, startMenu, trade, trainerCard } from './ow_menustate.js';
import {
	MP_ON,
} from './main.js';
import { askText } from '../site/osk.js';
import { watchHref, micatroActivityLabel, micasurvivorActivityLabel, scoundrelActivityLabel, pearsActivityLabel, pocketActivityLabel, pokechessActivityLabel } from '../site/livewatch.js';

// ---------- in-game NPC trades ----------
// One flow for both dialects (see trades.js for why they broke differently).
// Offer -> pick a party POKeMON -> it must be the species they asked for -> swap.
const monName = id => (battle.data?.species?.[id]?.name || id || '').toUpperCase();
const own = (t, k) => { const s = t && Trades.ownWords(t)[k]; return s ? Story.normalizeText(s, { playerName: localStorage.getItem('magepunk_name') || 'PLAYER' }) : null; };
export function startNpcTrade(trade, talker) {
	if (!S.party || !S.party.length) return;
	if (Story.getFlag(Trades.flagFor(trade.key))) {
		dialog.open(own(trade, 'done') || `How's ${trade.nickname || monName(trade.give)} doing?\n\nI'm glad we traded.`);
		return;
	}
	dialog.open(own(trade, 'ask') || `I have a ${monName(trade.give)}.\n\nWould you trade me ${Trades.wantsAny(trade) ? 'any POKeMON of yours' : `your ${monName(trade.want)}`} for it?`, () => {
		tradeMenu.open = true; tradeMenu.trade = trade; tradeMenu.idx = 0;
		tradeMenu.flash = null; tradeMenu.talker = talker || null;
	});
}
export function npcTradeKey(k) {
	const t = tradeMenu.trade;
	if (k === 'ArrowUp') tradeMenu.idx = (tradeMenu.idx + S.party.length - 1) % S.party.length;
	if (k === 'ArrowDown') tradeMenu.idx = (tradeMenu.idx + 1) % S.party.length;
	if (k === 'x' || k === 'Escape') { tradeMenu.open = false; dialog.open(own(t, 'no') || 'Oh… well, maybe another time.'); return; }
	if (k !== 'z' && k !== 'Enter') return;
	const given = S.party[tradeMenu.idx];
	if (!given || !t) return;
	if (!Trades.accepts(t, given)) {
		tradeMenu.flash = `That's not a ${monName(t.want)}!`;
		return;
	}
	// your last POKeMON would leave you with an empty party mid-overworld
	if (S.party.length <= 1) { tradeMenu.flash = "That's your only POKeMON!"; return; }
	const got = Trades.buildTraded(t, given, battle.data, battleBuildMon);
	if (!got) { tradeMenu.flash = 'Something went wrong…'; return; }
	S.party.splice(tradeMenu.idx, 1);
	S.party.push(got);
	saveParty(S.party);
	Dex.markSeen(got.speciesId); Dex.markCaught(got.speciesId); dexMilestoneCheck();
	Story.setFlag(Trades.flagFor(t.key));
	tradeMenu.open = false;
	dialog.open(`You traded your ${monName(given.speciesId)} for ${got.name}!\n\n${own(t, 'done') || 'Thanks — take good care of it!'}`);
	hud.textContent = `Traded ${monName(given.speciesId)} for ${got.name} (Lv${got.level}).`;
}
export function drawNpcTrade(W, H) {
	const u = H / 480;
	const t = tradeMenu.trade;
	menuChrome(W, H, u, 'TRADE', t ? `Which POKeMON will you give for ${monName(t.give)}?` : '');
	S.party.forEach((m, i) => monRow('trade:' + i, 24 * u, (76 + i * 62) * u, W - 48 * u, 56 * u, m, tradeMenu.idx === i, u));
	if (tradeMenu.flash) {
		sctx.fillStyle = BUI.C.accent;
		sctx.font = `${Math.round(15 * u)}px m6x11plus, monospace`;
		sctx.fillText(tradeMenu.flash, 24 * u, H - 18 * u);
	}
}

export function daycareKey(k) {
	if (daycareMenu.mode === 'deposit') {
		const cands = S.party.filter((m, i) => i > 0 || S.party.length > 1); // keep at least one
		if (k === 'ArrowUp') daycareMenu.idx = (daycareMenu.idx + S.party.length - 1) % S.party.length;
		if (k === 'ArrowDown') daycareMenu.idx = (daycareMenu.idx + 1) % S.party.length;
		if (k === 'x' || k === 'Escape') { daycareMenu.mode = 'main'; daycareMenu.idx = 0; return; }
		if (k === 'z' || k === 'Enter') {
			if (S.party.length <= 1) { daycareMenu.flash = "You can't leave your last POKeMON!"; return; }
			const mon = S.party[daycareMenu.idx];
			if (!mon || !Daycare.canDeposit()) return;
			S.party.splice(daycareMenu.idx, 1);
			Daycare.deposit(mon);
			saveParty(S.party);
			daycareMenu.flash = `Left ${mon.name} at the Day Care.`;
			daycareMenu.mode = 'main'; daycareMenu.idx = 0;
		}
		return;
	}
	const opts = daycareOptions();
	if (k === 'ArrowUp') daycareMenu.idx = (daycareMenu.idx + opts.length - 1) % opts.length;
	if (k === 'ArrowDown') daycareMenu.idx = (daycareMenu.idx + 1) % opts.length;
	if (k === 'x' || k === 'Escape') { daycareMenu.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		const o = opts[daycareMenu.idx];
		if (!o) return;
		if (o.act === 'leave') { daycareMenu.open = false; return; }
		if (o.act === 'deposit') { daycareMenu.mode = 'deposit'; daycareMenu.idx = 0; daycareMenu.flash = null; return; }
		if (o.act === 'withdraw') {
			const info = Daycare.withdrawInfo(o.slot, battle.data, levelCapNow());
			if (!Bag.spend(info.cost)) { daycareMenu.flash = "You don't have enough money!"; return; }
			const mon = Daycare.withdraw(o.slot, battle.data, levelCapNow());
			const where = addCaught(S.party, mon);
			daycareMenu.flash = `Got ${mon.name} back! ${where === 'box' ? '(sent to the box)' : ''}`;
			saveParty(S.party);
			daycareMenu.idx = 0;
		}
		if (o.act === 'egg') {
			const baby = Daycare.collectEgg(battle.data, canLearn); // egg moves filter through TM/level-up compat
			if (baby) {
				Dex.markCaught(baby.speciesId); dexMilestoneCheck();
				const where = addCaught(S.party, baby);
				Journal.add(`The EGG hatched into ${baby.name}!`);
				daycareMenu.flash = `The EGG hatched into ${baby.name}! ${where === 'box' ? '(sent to the box)' : ''}`;
			}
			daycareMenu.idx = 0;
		}
	}
}

// ---- name rater ----
export function nameRaterKey(k) {
	if (k === 'ArrowUp') nameRater.idx = (nameRater.idx + S.party.length - 1) % S.party.length;
	if (k === 'ArrowDown') nameRater.idx = (nameRater.idx + 1) % S.party.length;
	if (k === 'x' || k === 'Escape') { nameRater.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		const mon = S.party[nameRater.idx];
		if (mon) promptRename(mon);
	}
}
// A caught POKeMON could only ever be named by walking to the NAME RATER —
// setNickname existed and nothing but that NPC ever called it. Ask at the moment
// of capture, which is when you actually care and when the games ask.
export function offerNickname(mon) {
	if (!mon) return;
	Journal.add(`Caught ${mon.name} (Lv${mon.level})`); // every catch path funnels through here
	dialog.open(`Give a nickname to ${mon.name}?\n\nZ = Yes   X = No`, declined => {
		if (declined !== 'x') promptRename(mon);
	});
}
// rename on the on-screen keyboard (site/osk.js): cancel leaves the name as it is
export async function promptRename(mon) {
	const speciesName = battle.data.species[mon.speciesId]?.name?.toUpperCase() || mon.name, was = mon.nickname || mon.name;
	const name = await askText({ title: `New name for ${was}? (blank = ${speciesName})`, initial: was, maxLength: 12, upper: true });
	if (name == null) return;
	setNickname(mon, name);
}
export function setNickname(mon, name) {
	const clean = String(name).trim().slice(0, 12);
	const speciesName = battle.data.species[mon.speciesId]?.name?.toUpperCase() || mon.name;
	mon.name = clean || speciesName;
	delete mon.nickname;   // (a gift that came with a name, KENYA or SHUCKIE: the new one takes its place)
	saveParty(S.party);
	nameRater.open = false;
}

// ---- move deleter / reminder ----
export function relearnable(mon) {
	const sp = battle.data.species[mon.speciesId];
	const known = new Set(mon.moves.map(m => m.id));
	const seen = new Set();
	const out = [];
	for (const [lv, id] of (sp?.learnset || [])) {
		if (lv <= mon.level && !known.has(id) && !seen.has(id) && battle.data.moves[id]) {
			seen.add(id); out.push(id);
		}
	}
	return out;
}
export function moveShopKey(k) {
	const m = moveShop;
	if (m.mode === 'main') {
		if (k === 'ArrowUp') m.idx = (m.idx + 1) % 2;
		if (k === 'ArrowDown') m.idx = (m.idx + 1) % 2;
		if (k === 'x' || k === 'Escape') { m.open = false; return; }
		if (k === 'z' || k === 'Enter') { m.mode = m.idx === 0 ? 'pick-delete' : 'pick-relearn'; m.idx = 0; }
		return;
	}
	if (m.mode === 'pick-delete' || m.mode === 'pick-relearn') {
		if (k === 'ArrowUp') m.idx = (m.idx + S.party.length - 1) % S.party.length;
		if (k === 'ArrowDown') m.idx = (m.idx + 1) % S.party.length;
		if (k === 'x' || k === 'Escape') { m.mode = 'main'; m.idx = 0; return; }
		if (k === 'z' || k === 'Enter') {
			m.mon = S.party[m.idx];
			if (m.mode === 'pick-delete') { m.mode = 'delete-move'; m.idx = 0; }
			else { m.list = relearnable(m.mon); m.mode = 'relearn-move'; m.idx = 0; if (!m.list.length) m.flash = `${m.mon.name} has no moves to recall.`; }
		}
		return;
	}
	if (m.mode === 'delete-move') {
		const moves = m.mon.moves;
		if (k === 'ArrowUp') m.idx = (m.idx + moves.length - 1) % moves.length;
		if (k === 'ArrowDown') m.idx = (m.idx + 1) % moves.length;
		if (k === 'x' || k === 'Escape') { m.mode = 'pick-delete'; m.idx = 0; return; }
		if (k === 'z' || k === 'Enter') {
			if (moves.length <= 1) { m.flash = "It can't forget its only move!"; return; }
			const gone = moves.splice(m.idx, 1)[0];
			saveParty(S.party);
			m.flash = `${m.mon.name} forgot ${gone.name}.`;
			m.mode = 'main'; m.idx = 0;
		}
		return;
	}
	if (m.mode === 'relearn-move') {
		const list = m.list || [];
		if (!list.length) { if (k === 'x' || k === 'z' || k === 'Escape' || k === 'Enter') { m.mode = 'main'; m.idx = 0; } return; }
		if (k === 'ArrowUp') m.idx = (m.idx + list.length - 1) % list.length;
		if (k === 'ArrowDown') m.idx = (m.idx + 1) % list.length;
		if (k === 'x' || k === 'Escape') { m.mode = 'pick-relearn'; m.idx = 0; return; }
		if (k === 'z' || k === 'Enter') {
			const id = list[m.idx];
			const info = battle.data.moves[id];
			if (m.mon.moves.length < 4) {
				m.mon.moves.push({ id, name: info.name, pp: info.pp, maxPp: info.pp });
				saveParty(S.party);
				m.flash = `${m.mon.name} recalled ${info.name}!`;
				m.mode = 'main'; m.idx = 0;
			} else {
				bagMenu.forget = { itemId: null, mid: id, mon: m.mon, idx: 0, keepItem: true };
				bagMenu.open = true; bagMenu.picking = false;
				m.open = false;
			}
		}
		return;
	}
}

// full species list for the Pokédex, sorted by dex number (built once)
// dex filters (Batch 6): narrow the 1,751-entry national list by type, region,
// and caught-status — the completionist lens. Cycled by T/R/F in dexKey.
const DEX_TYPES = ['ALL', 'Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
export const DEX_REGIONS = [['ALL', () => true], ['KANTO', n => n >= 1 && n <= 151], ['JOHTO', n => n >= 152 && n <= 251], ['HOENN', n => n >= 252 && n <= 386], ['SINNOH', n => n >= 387 && n <= 493], ['UNOVA', n => n >= 494 && n <= 649], ['KALOS', n => n >= 650 && n <= 721], ['ALOLA', n => n >= 722 && n <= 809], ['GALAR', n => n >= 810 && n <= 898], ['HISUI', n => n >= 899 && n <= 905], ['PALDEA', n => n >= 906 && n <= 1025], ['OTHER', n => n > 1025 || n < 1]];
const DEX_CAUGHT = ['ALL', 'OWNED', 'SEEN', 'MISSING'];
export const DEX_GRID_COLS = 12; // the LIVING DEX completion grid
export function dexAll() {
	if (dexMenu._all) return dexMenu._all;
	const sp = battle.data.species;
	// standard dex (positive nums) first, ascending; fakemon/custom (num <= 0)
	// after, ordered by magnitude so they group sensibly
	const key = n => (n > 0 ? n : 100000 + Math.abs(n || 99999));
	dexMenu._all = Object.keys(sp)
		.map(id => ({ id, num: sp[id].num || 9999, name: sp[id].name, types: sp[id].types || [] }))
		.sort((a, b) => key(a.num) - key(b.num) || a.name.localeCompare(b.name));
	return dexMenu._all;
}
export function dexList() {
	const t = DEX_TYPES[dexMenu.typeI || 0];
	const inRegion = DEX_REGIONS[dexMenu.regionI || 0][1];
	const cf = DEX_CAUGHT[dexMenu.caughtI || 0];
	if (!(dexMenu.typeI || dexMenu.regionI || dexMenu.caughtI)) return dexAll(); // unfiltered: the full list
	return dexAll().filter(e => {
		if (t !== 'ALL' && !e.types.includes(t)) return false;
		if (!inRegion(e.num)) return false;
		if (cf !== 'ALL') {
			const seen = Dex.isSeen(e.id), caught = Dex.isCaught(e.id);
			if (cf === 'OWNED' && !caught) return false;
			if (cf === 'SEEN' && !(seen && !caught)) return false;
			if (cf === 'MISSING' && caught) return false;
		}
		return true;
	});
}
export function dexFilterLabel() {
	return `${DEX_TYPES[dexMenu.typeI || 0]} · ${DEX_REGIONS[dexMenu.regionI || 0][0]} · ${DEX_CAUGHT[dexMenu.caughtI || 0]}`;
}
export const friendsMenu = { open: false, idx: 0 };
// MAIL BATTLES: correspondence Pokémon matches (server-authoritative, played a
// turn at a time whenever each side gets around to it — see async-act in mp.mjs)
export const mailMenu = { open: false, idx: 0, rows: [], loading: false };
S.mailWaiting = 0; // matches waiting on ME, shown as a badge on the START menu

// the FireRed-style START menu (items depend on Test Realm mode)
export function startItems() {
	const items = ['POKeDEX', 'POKeMON', 'CARDS'];
	if (MP_ON) items.push('FRIENDS', S.mailWaiting > 0 ? `MAIL (${S.mailWaiting})` : 'MAIL');
	// BIKE had exactly ONE trigger in the whole game — the `c` key. There is no
	// touch button for it and bike items are kind:'key', which the bag doesn't
	// action, so a phone player could never mount up — and cracked floors are
	// gated on player.biking, which made SKY PILLAR literally impassable on a
	// phone. Hidden while surfing, where toggleBike refuses anyway.
	items.push('BAG');
	if (hasPhone()) items.push('PHONE');
	// Crystal's POKéGEAR RADIO (the RADIO CARD from Goldenrod's quiz): a radio you
	// carry, so the POKé FLUTE station can play beside Vermilion's SNORLAX
	if (Story.getFlag('ENGINE_RADIO_CARD')) items.push('RADIO');
	items.push('TOWN MAP', 'PC');
	if (!player.mounted) items.push(player.biking ? 'ON FOOT' : 'BIKE');
	// GAMES: the site's Games switcher (Home and every game), reachable with the
	// buttons alone — a hold of Esc / Start+Select / the ⚙️ open it too
	items.push('CARD', 'QUEST', 'REPLAYS', 'SAVE', 'OPTION', 'GAMES', 'EXIT');   // (REPLAYS: your battles, to watch again: ow_battletape.js)
	return items;
}
export const cardsItems = () => MP_ON
	? ['GALLERY', 'DECK BUILDER', 'PACKS', 'DUNGEON RUN', 'CARD TRAINERS', 'CHALLENGE FRIEND', 'BACK']
	: ['GALLERY', 'DECK BUILDER', 'PACKS', 'DUNGEON RUN', 'CARD TRAINERS', 'BACK'];
// CARD TRAINERS: this region's Gym Leaders as Pocket Enhanced opponents (pocketenhanced/js/trainers.js). One whose badge
// is earned plays a card match there; a win pays stars once a day. (Owner's improvement list, 2026-11-18, "yes to all".)
export const cardTrainerRows = () => { const r = Badges.regionKey(playerRegion()); return (Badges.BADGES[r] || []).map(b => ({ key: r + ':' + b.id, leader: b.leader, badge: b.name, earned: Badges.has(r, b.id) })); };
// DUNGEON RUN opens a submenu of Battlecards' run modes (the "Climbs" of battlecards/start.html). Its five Lorequest
// modes sit one level down, in LOREQUEST SAGA, so neither list grows past one column (owner's list 5, item 8). The modes
// themselves are not gated; their heroes unlock inside each mode, so every row opens the page as start.html's tile does.
const RUN_MODES = ['OG DUNGEON RUN', 'DALARAN HEIST', 'TOMBS OF TERROR', 'DUELS', 'ARENA', 'LOREQUEST SAGA', 'BACK'];
const LORE_MODES = ['LOREQUEST', 'MIDDLE-EARTH', 'SWORD COAST', 'FINAL FANTASY', 'MULTIVERSE', 'BACK'];
export const runModeItems = () => (runMenu.lore ? LORE_MODES : RUN_MODES);
const CARD_URLS = {
	'GALLERY': 'viewer.html', 'DECK BUILDER': 'deck.html', 'PACKS': 'packs.html',
	'OG DUNGEON RUN': '?dungeon=1', 'DALARAN HEIST': '?heist=1', 'TOMBS OF TERROR': '?tombs=1', 'DUELS': '?duels=1', 'ARENA': '?arena=1',
	'LOREQUEST': '?lorequest=1', 'MIDDLE-EARTH': '?middleearth=1', 'SWORD COAST': '?swordcoast=1', 'FINAL FANTASY': '?finalfantasy=1', 'MULTIVERSE': '?multiverse=1',
};
function openCardPage(label) {
	saveBeforeLeave();   // whoever opens a card page, the position is saved first
	const q = MP_ON ? (label === 'DUNGEON RUN' ? '&mp=1' : '?mp=1') : '';
	const path = CARD_URLS[label];
	location.href = '/battlecards/' + (path.startsWith('?') ? path + (MP_ON ? '&mp=1' : '') : path + (MP_ON ? '?mp=1' : ''));
}

// the site's Games switcher (site/switcher.js) from the START menu. A TAP picks the
// row on pointerdown, so the same tap's click would land on whatever switcher tile
// is now under the finger and leave the page: that one click is swallowed.
function openGamesSwitcher() {
	const eat = e => { e.preventDefault(); e.stopImmediatePropagation(); };
	addEventListener('click', eat, { capture: true, once: true });
	setTimeout(() => removeEventListener('click', eat, { capture: true }), 700);
	window.__mpSwitcher?.open();
}
export function startKey(k) {
	const items = startItems();
	if (k === 'ArrowUp') startMenu.idx = (startMenu.idx + items.length - 1) % items.length;
	if (k === 'ArrowDown') startMenu.idx = (startMenu.idx + 1) % items.length;
	if (k === 'x' || k === 'Escape' || k === 'Enter') { startMenu.open = false; return; }
	if (k === 'z') {
		const it = items[startMenu.idx];
		startMenu.open = false;
		if (it === 'POKeMON') { if (!S.party || !S.party.length) hud.textContent = 'You have no POKeMON yet! Visit the LAB to get one.'; else { partyMenu.open = true; partyMenu.idx = 0; partyMenu.summary = false; } }
		else if (it === 'BAG') { bagMenu.open = true; bagMenu.idx = 0; bagMenu.picking = false; bagMenu.forget = null; bagMenu.ppPick = null; bagMenu.flash = null; }
		else if (it === 'CARDS') { cardsMenu.open = true; cardsMenu.idx = 0; }
		else if (it === 'PHONE') openPhoneMenu();
		else if (it === 'RADIO') { startMenu.open = false; openRadio(); }
		else if (it === 'FRIENDS') { openFriends(); }
		else if (it.startsWith('MAIL')) { openMailbox(); }
		else if (it === 'POKeDEX') { dexMenu.open = true; dexMenu.idx = 0; dexMenu.detail = false; dexMenu.grid = false; }
		else if (it === 'CARD') { trainerCard.open = true; trainerCard.page = 0; }
		else if (it === 'QUEST') { questMenu.open = true; questMenu.idx = 0; questMenu.page = 0; }
		else if (it === 'REPLAYS') openReplays();
		else if (it === 'TOWN MAP') { openTownMap(); }
		else if (it === 'BIKE' || it === 'ON FOOT') { toggleBike(); }
		// the PC was reachable ONLY at a CENTER counter, yet a catch on a full
		// party silently goes to a box you then could not open
		else if (it === 'PC') { pcMenu.open = true; }
		else if (it === 'SAVE') { saveParty(S.party); savePos(); dialog.open('Your journey has been saved.'); }
		else if (it === 'OPTION') { optionsMenu.open = true; optionsMenu.idx = 0; optionsMenu.mode = 'main'; optionsMenu.flash = null; optionsMenu.busy = false; }
		else if (it === 'GAMES') openGamesSwitcher();
		else if (it === 'EXIT' && S.visiting) { leaveVisit(); }
		// EXIT just closes
	}
}

export function questKey(k) {
	// ◄ ► flips between the quest LOG (page 0) and the THINGS TO DO checklist (1)
	if (k === 'ArrowLeft' || k === 'ArrowRight') { questMenu.page = 1 - questMenu.page; questMenu.idx = 0; return; }
	const n = questMenu.page === 1 ? THINGS_TO_DO.length : questRows().length;
	if (k === 'ArrowUp') questMenu.idx = (questMenu.idx + n - 1) % n;
	if (k === 'ArrowDown') questMenu.idx = (questMenu.idx + 1) % n;
	if (k === 'x' || k === 'z' || k === 'Escape' || k === 'Enter') questMenu.open = false;
}

export function playerMenuKey(k) {
	const items = PLAYER_MENU_ITEMS;
	if (k === 'ArrowUp') playerMenu.idx = (playerMenu.idx + items.length - 1) % items.length;
	if (k === 'ArrowDown') playerMenu.idx = (playerMenu.idx + 1) % items.length;
	if (k === 'x' || k === 'Escape') { playerMenu.open = false; return; }
	if (k === 'z' || k === 'Enter') {
		const it = items[playerMenu.idx];
		const who = playerMenu.target;
		playerMenu.open = false;
		if (!who) return;
		const f = S.friends.find(fr => fr.username === who) || { username: who };
		if (it === 'POKeMON BATTLE') sendChallenge(f);
		else if (it === 'MAIL BATTLE') sendMailChallenge(f);
		else if (it === 'CARD BATTLE') sendCardChallenge(f);
		else if (it === 'TRADE') startTrade(f);
		// CANCEL just closes
	}
}
export function drawPlayerMenu(W, H) {
	drawVertical(W, H, H / 480, playerMenu.target || 'PLAYER',
		'Challenge them or offer a trade.', PLAYER_MENU_ITEMS, playerMenu.idx, 'player');
}
// the deck-selection phase: list the account's class decks (10+ cards) and call
// onPick({ classId, count, deck }). Auto-picks when there's only one option.
export async function openDeckSelect(prompt, onPick) {
	let st; try { st = await MP.freshState(); } catch (e) { st = MP.cachedState(); }
	const decks = ((st && st.decks) || [])
		.filter(d => d && Array.isArray(d.cards) && d.cards.length >= 40)
		.map(d => ({ classId: d.classId, count: d.cards.length, deck: d.cards, name: d.name, id: d.id, commander: d.commander || null, companion: d.companion || null }));
	if (!decks.length) { dialog.open('You have no decks :('); return; }
	if (decks.length === 1) { onPick(decks[0]); return; }
	deckSelect.open = true; deckSelect.idx = 0; deckSelect.decks = decks;
	deckSelect.onPick = onPick; deckSelect.prompt = prompt || 'Choose your deck';
}
export function deckSelectKey(k) {
	const n = deckSelect.decks.length;
	if (k === 'ArrowUp') deckSelect.idx = (deckSelect.idx + n - 1) % n;
	if (k === 'ArrowDown') deckSelect.idx = (deckSelect.idx + 1) % n;
	if (k === 'x' || k === 'Escape') { deckSelect.open = false; deckSelect.onPick = null; return; }
	if (k === 'z' || k === 'Enter') {
		const picked = deckSelect.decks[deckSelect.idx], cb = deckSelect.onPick;
		deckSelect.open = false; deckSelect.onPick = null;
		if (cb && picked) cb(picked);
	}
}
export function drawDeckSelect(W, H) {
	const labels = deckSelect.decks.map(d => `${(d.name || d.classId).toUpperCase()}  ·  ${d.classId.replace(/_/g, ' ')} (${d.count})`);
	drawVertical(W, H, H / 480, 'SELECT DECK', deckSelect.prompt, labels, deckSelect.idx, 'deck');
}
/** An offer as lines of text. With its worth (server/trade.mjs `worthA`/`worthB`, site/values.js offerWorth), `out.v[i]`
 *  is what line i is worth in stars and `out.total` what the whole offer is. */
export function offerLines(o, w) {
	const out = [], n = v => (Math.floor(+v) || 0).toLocaleString(), v = [], line = (text, val) => { out.push(text); v.push(val); };
	out.v = v; out.total = w ? w.total || 0 : null;
	if (!o) return out;
	const W = w || { cards: {}, pk: { prints: {}, own: {} }, ms: {}, pokemon: [], items: {} };
	if (o.stars) line(`Stars x${n(o.stars)}`, W.stars);
	if (o.dust) line(`Dust x${n(o.dust)}`, W.dust);
	if (o.gold) line(`Gold x${n(o.gold)}`, W.gold);
	if (o.money) line(`Money $${n(o.money)}`, W.money);
	if (o.coins) line(`Game Corner coins x${n(o.coins)}`, W.coins);
	if (o.ms && o.ms.coins) line(`MicaSurvivor coins x${n(o.ms.coins)}`, (W.ms || {}).coins);
	if (o.ms && o.ms.t1) line(`MicaSurvivor tickets x${n(o.ms.t1)}`, (W.ms || {}).t1);
	if (o.ms && o.ms.t10) line(`MicaSurvivor 10-pull tickets x${n(o.ms.t10)}`, (W.ms || {}).t10);
	for (const [id, c] of Object.entries(o.cards || {})) line(`${prettyId(id)} x${c}`, (W.cards || {})[id]);
	if (o.packs) line(`Card Pack x${o.packs}`, W.packs);
	for (const [id, c] of Object.entries((o.pk && o.pk.prints) || {})) line(`${trade.pkName ? trade.pkName(id) : id} x${c} (Pocket)`, ((W.pk || {}).prints || {})[id]);
	if (o.pk && o.pk.packs) line(`Pocket Pack x${o.pk.packs}`, (W.pk || {}).packs);
	for (const [id, c] of Object.entries((o.pk && o.pk.own) || {})) line(`${boosterLabel(id)} x${c} (Pocket)`, ((W.pk || {}).own || {})[id]);
	// (Poketactica figurines, put up from the Inventory: shown here too, so nobody accepts one unseen)
	(o.fg || []).forEach((f, i) => line(`${prettyId(f.species || 'figurine')} figurine Lv.${f.level}${f.shiny ? ' (shiny)' : ''}`, (W.fg || [])[i]));
	(o.pokemon || []).forEach((m, i) => line(`${m.name} Lv.${m.level}`, (W.pokemon || [])[i]));
	for (const it of (o.items || [])) line(`${Bag.nameOf(it.id)} x${it.count}`, (W.items || {})[it.id]);
	return out;
}
const starsText = v => `${(Math.round(+v) || 0).toLocaleString('en-US')} ★`;
// The trade screen works as the Inventory's trade window does (inventory/inventory.js): my offer on one side of a line,
// the other player's on the other; a side that has locked in is outlined and says so; when both have, a four-second
// countdown; then a link-cable scene while the trade is carried out, and what each received.
export const TRADE_SCENE_MS = 4200;
export function tradeView() {   // (what is on screen now: 'offers' | 'countdown' | 'scene' | 'end')
	if (trade.scene && !(trade.done && performance.now() - trade.scene >= TRADE_SCENE_MS)) return 'scene';
	if (trade.done) return 'end';
	return trade.goAt ? 'countdown' : 'offers';
}
function drawTradeScene(W, H, u) {
	const t = (performance.now() - trade.scene) / 1000, cx = W / 2, cy = H * 0.44, uw = 96 * u, uh = 132 * u, gap = Math.min(W * 0.26, 190 * u);
	const me = (S.mpAccount && S.mpAccount.username) || 'YOU';
	const unit = (x, name) => {
		sctx.fillStyle = BUI.KIT.C.grey; sctx.fillRect(x - uw / 2, cy - uh / 2, uw, uh);
		sctx.fillStyle = BUI.C.dark; sctx.fillRect(x - uw / 2 + 8 * u, cy - uh / 2 + 10 * u, uw - 16 * u, uh * 0.44);
		sctx.fillStyle = BUI.C.green; sctx.font = `${Math.round(14.5 * u)}px m6x11plus, monospace`; sctx.textAlign = 'center'; sctx.fillText(String(name).slice(0, 10), x, cy - uh / 2 + 10 * u + uh * 0.25);
		sctx.fillStyle = BUI.KIT.C.greyD; sctx.fillRect(x - uw / 2 + 12 * u, cy + uh * 0.14, 22 * u, 7 * u); sctx.fillRect(x - uw / 2 + 19.5 * u, cy + uh * 0.14 - 7.5 * u, 7 * u, 22 * u);   // the d-pad
		sctx.fillStyle = BUI.C.red; sctx.beginPath(); sctx.arc(x + uw / 2 - 16 * u, cy + uh * 0.15, 6 * u, 0, 7); sctx.arc(x + uw / 2 - 32 * u, cy + uh * 0.22, 6 * u, 0, 7); sctx.fill();   // A and B
	};
	const xl = cx - gap, xr = cx + gap, x0 = xl + uw / 2, x1 = xr - uw / 2, wy = cy + uh * 0.2;
	// the cable, sagging between the two
	sctx.strokeStyle = BUI.KIT.C.edge; sctx.lineWidth = 4 * u; sctx.beginPath(); sctx.moveTo(x0, wy); sctx.quadraticCurveTo(cx, wy + 34 * u, x1, wy); sctx.stroke();
	unit(xl, me); unit(xr, trade.them);
	// my bundle travels down the cable one way, theirs the other; they pass in the middle
	const at = p => { const q = Math.max(0, Math.min(1, p)); return [x0 + (x1 - x0) * q, wy + 34 * u * 2 * q * (1 - q)]; };
	const ball = (p, col) => { const [bx, by] = at(p); sctx.fillStyle = col; sctx.beginPath(); sctx.arc(bx, by, 7 * u, 0, 7); sctx.fill(); sctx.fillStyle = '#fff'; sctx.beginPath(); sctx.arc(bx - 2 * u, by - 2 * u, 2 * u, 0, 7); sctx.fill(); };
	const p = (t % 2.1) / 2.1;
	ball(p, BUI.C.gold); ball(1 - p, BUI.C.blue);
	sctx.textAlign = 'center'; sctx.fillStyle = '#fff'; sctx.font = `${Math.round(20.3 * u)}px m6x11plus, monospace`;
	sctx.fillText('TRADING' + '.'.repeat(1 + (Math.floor(t * 2) % 3)), cx, cy - uh / 2 - 22 * u);
	sctx.fillStyle = BUI.KIT.C.textSoft; sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`;
	sctx.fillText(trade.phase === 'wait' ? (trade.handing ? 'Handing over…' : trade.status || '') : `${me} and ${trade.them} are trading. Do not close the game.`, cx, cy + uh / 2 + 34 * u);
	sctx.textAlign = 'left';
}
function drawTradeEnd(W, H, u) {
	const t = trade.final || {}, mineSide = trade.role === 'a' ? 'A' : 'B', theirSide = mineSide === 'A' ? 'B' : 'A';
	const got = offerLines(t['offer' + theirSide], t['worth' + theirSide]), gave = offerLines(t['offer' + mineSide], t['worth' + mineSide]);
	sctx.textAlign = 'center'; sctx.fillStyle = BUI.C.green; sctx.font = `${Math.round(23.2 * u)}px m6x11plus, monospace`; sctx.fillText('TRADE COMPLETE!', W / 2, 96 * u);
	sctx.strokeStyle = BUI.C.gold; sctx.lineWidth = 2 * u; sctx.beginPath(); sctx.moveTo(W / 2, 116 * u); sctx.lineTo(W / 2, H - 70 * u); sctx.stroke();
	sctx.textAlign = 'left';
	const col = (x, title, lines) => {
		sctx.font = `${Math.round(15.9 * u)}px m6x11plus, monospace`; sctx.fillStyle = '#fff'; sctx.fillText(title + (lines.total != null ? `  ${starsText(lines.total)}` : ''), x, 130 * u);
		sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`; let y = 148 * u;
		if (!lines.length) { sctx.fillStyle = BUI.C.faint; sctx.fillText('(nothing)', x, y); }
		else for (const [i, ln] of lines.slice(0, 14).entries()) { sctx.fillStyle = BUI.KIT.C.textSoft; sctx.fillText(ln + (lines.v[i] != null ? `  ${starsText(lines.v[i])}` : ''), x, y); y += 13 * u; }
	};
	col(24 * u, 'YOU RECEIVED', got); col(W / 2 + 12 * u, `${trade.them} RECEIVED`, gave);
	sctx.textAlign = 'center'; sctx.fillStyle = BUI.C.dim; sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`; sctx.fillText('Z  close     (POKeMON are in your PC box)', W / 2, H - 40 * u);
	sctx.textAlign = 'left';
	S.menuUi.push({ id: 'trade:0', x: 0, y: 70 * u, w: W, h: H - 70 * u, label: '' });
}
export function drawTrade(W, H) {
	const u = H / 480, view = tradeView();
	menuChrome(W, H, u, 'TRADE — ' + trade.them, view === 'scene' || view === 'end' ? '' : trade.status || '', false);
	sctx.textAlign = 'left';
	if (view === 'scene') { drawTradeScene(W, H, u); return; }
	if (view === 'end') { drawTradeEnd(W, H, u); return; }
	const panel = (x, w, title, offer, locked, worth) => {
		// a side that has locked in is outlined, and says so
		// (the kit's card; a locked side is ringed green)
		BUI.row(sctx, x - 8 * u, 68 * u, w, 130 * u, u, !!locked, false, { r: 8, ring: BUI.C.green });
		sctx.font = `${Math.round(15.9 * u)}px m6x11plus, monospace`;
		sctx.fillStyle = locked ? BUI.C.green : '#fff';
		const lines = offerLines(offer, worth);
		// (the side's worth in stars beside its name: what each offer comes to; each thing's worth at the end of its line)
		sctx.fillText(title + (lines.total != null ? `  ${starsText(lines.total)}` : ''), x, 82 * u);
		if (locked) { sctx.textAlign = 'right'; sctx.font = `${Math.round(11.6 * u)}px m6x11plus, monospace`; sctx.fillText('LOCKED IN', x - 8 * u + w - 6 * u, 82 * u); sctx.textAlign = 'left'; }
		sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`;
		let y = 97 * u;
		if (!lines.length) { sctx.fillStyle = BUI.C.faint; sctx.fillText('(nothing)', x, y); }
		else for (const [i, ln] of lines.slice(0, 8).entries()) {
			sctx.fillStyle = BUI.KIT.C.textSoft; sctx.fillText(ln, x, y);
			if (lines.v[i] != null) { sctx.textAlign = 'right'; sctx.fillStyle = BUI.C.gold; sctx.fillText(starsText(lines.v[i]), x - 8 * u + w - 6 * u, y); sctx.textAlign = 'left'; }
			y += 12.5 * u;
		}
		if (lines.length > 8) { sctx.fillStyle = BUI.C.dim; sctx.textAlign = 'right'; sctx.fillText(`…and ${lines.length - 8} more`, x - 8 * u + w - 6 * u, 194 * u); sctx.textAlign = 'left'; }
	};
	const pw = W / 2 - 28 * u;
	panel(24 * u, pw, 'YOUR OFFER', trade.mine, trade.myAccept, trade.worthMine);
	panel(W / 2 + 20 * u, pw, `${trade.them}'S OFFER`, trade.theirs, trade.theirAccept, trade.worthTheirs);
	// the line between my things and theirs
	sctx.strokeStyle = BUI.C.gold; sctx.lineWidth = 2 * u; sctx.beginPath(); sctx.moveTo(W / 2, 66 * u); sctx.lineTo(W / 2, 200 * u); sctx.stroke();
	if (view === 'countdown') {
		// both locked in: the seconds left, on the line. Either of us can still back out.
		const left = Math.max(1, Math.ceil((trade.goAt - performance.now()) / 1000));
		sctx.fillStyle = BUI.C.dark; sctx.beginPath(); sctx.arc(W / 2, 133 * u, 30 * u, 0, 7); sctx.fill();
		sctx.strokeStyle = BUI.C.gold; sctx.lineWidth = 3 * u; sctx.beginPath(); sctx.arc(W / 2, 133 * u, 30 * u, 0, 7); sctx.stroke();
		sctx.textAlign = 'center'; sctx.fillStyle = BUI.C.gold; sctx.font = `${Math.round(49.3 * u)}px m6x11plus, monospace`; sctx.fillText(String(left), W / 2, 145 * u); sctx.textAlign = 'left';
	}
	// category tabs + hint
	sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`;
	{ const step = Math.min(66 * u, (W - 48 * u) / TRADE_CATS.length); TRADE_CATS.forEach((c, i) => { sctx.fillStyle = i === trade.cat ? BUI.C.gold : BUI.C.dim; sctx.fillText(c, 24 * u + i * step, 212 * u); }); }
	sctx.fillStyle = BUI.C.dim; sctx.font = `${Math.round(10.2 * u)}px m6x11plus, monospace`;
	sctx.fillText('< > category   up/down move   Z add / X remove' + (TRADE_CATS[trade.cat] === 'MONEY' ? `   C amount per press: ${TRADE_STEPS[trade.step].toLocaleString()}` : ''), 24 * u, 224 * u);
	if (TRADE_CATS[trade.cat] === 'MONEY') S.menuUi.push({ id: 'tradestep:0', x: 24 * u, y: 214 * u, w: W - 48 * u, h: 14 * u, label: '' });   // (a tap on the hint changes the amount, for a touch screen)
	TRADE_CATS.forEach((cname, i) => { const step = Math.min(66 * u, (W - 48 * u) / TRADE_CATS.length); S.menuUi.push({ id: 'tradecat:' + i, x: 24 * u + i * step, y: 200 * u, w: step, h: 14 * u, label: '' }); });   // (and a tap on a category goes to it)
	// inventory + action rows
	const rows = trade.rows, listTop = 236 * u, rowH = 19 * u;
	const maxRows = Math.max(1, Math.floor((H - listTop - 10 * u) / rowH));
	const start = Math.max(0, Math.min(trade.idx - (maxRows >> 1), Math.max(0, rows.length - maxRows)));
	for (let vi = 0; vi < Math.min(maxRows, rows.length); vi++) {
		const i = start + vi, r = rows[i]; if (!r) break;
		const y = listTop + vi * rowH, sel = i === trade.idx, bx = 24 * u, bw = W - 48 * u;
		if (sel) BUI.row(sctx, bx, y, bw, rowH - 3 * u, u, true, false, { r: 5 });   // (the kit's selected row: the white cursor ring)
		sctx.fillStyle = r.kind === 'cancel' ? BUI.C.red : r.kind === 'accept' ? BUI.C.green : '#fff';
		sctx.font = `${Math.round(13 * u)}px m6x11plus, monospace`;
		let lab = r.label;
		if (r.owned != null) lab += `   x${(+r.owned || 0).toLocaleString()}` + (r.off ? `  → offering ${(+r.off).toLocaleString()}` : '');
		else if (r.off) lab += '  (offered)';
		sctx.fillText(lab, bx + 8 * u, y + 13 * u);
		S.menuUi.push({ id: 'trade:' + i, x: bx, y, w: bw, h: rowH - 3 * u, label: '' });
	}
}

export function dexKey(k) {
	const list = dexList();
	if (dexMenu.detail) {
		if (k === 'ArrowUp') dexMenu.idx = (dexMenu.idx + list.length - 1) % list.length;
		if (k === 'ArrowDown') dexMenu.idx = (dexMenu.idx + 1) % list.length;
		// 1,366 cries shipped and the dex never played one — Z gives it a voice
		if (k === 'z' || k === 'Enter') { const e = list[dexMenu.idx]; if (e && Dex.isSeen(e.id)) cry(e.id); }
		if (k === 'x' || k === 'Escape') dexMenu.detail = false;
		return;
	}
	// T / R / F cycle the type, region and caught-status filters
	if (k === 't' || k === 'r' || k === 'f') {
		if (k === 't') dexMenu.typeI = ((dexMenu.typeI || 0) + 1) % DEX_TYPES.length;
		if (k === 'r') dexMenu.regionI = ((dexMenu.regionI || 0) + 1) % DEX_REGIONS.length;
		if (k === 'f') dexMenu.caughtI = ((dexMenu.caughtI || 0) + 1) % DEX_CAUGHT.length;
		dexMenu.idx = 0;
		return;
	}
	// G toggles the LIVING DEX grid (a visual completion wall) vs the list
	if (k === 'g') { dexMenu.grid = !dexMenu.grid; return; }
	if (!list.length) { if (k === 'x' || k === 'Escape') dexMenu.open = false; return; }
	// the grid steps a full row (DEX_GRID_COLS) up/down; the list steps a page of 9
	const rowStep = dexMenu.grid ? DEX_GRID_COLS : 9;
	if (dexMenu.grid) {
		if (k === 'ArrowLeft') dexMenu.idx = Math.max(0, dexMenu.idx - 1);
		if (k === 'ArrowRight') dexMenu.idx = Math.min(list.length - 1, dexMenu.idx + 1);
		if (k === 'ArrowUp') dexMenu.idx = Math.max(0, dexMenu.idx - rowStep);
		if (k === 'ArrowDown') dexMenu.idx = Math.min(list.length - 1, dexMenu.idx + rowStep);
	} else {
		if (k === 'ArrowUp') dexMenu.idx = (dexMenu.idx + list.length - 1) % list.length;
		if (k === 'ArrowDown') dexMenu.idx = (dexMenu.idx + 1) % list.length;
		if (k === 'ArrowLeft') dexMenu.idx = Math.max(0, dexMenu.idx - rowStep);
		if (k === 'ArrowRight') dexMenu.idx = Math.min(list.length - 1, dexMenu.idx + rowStep);
	}
	if (k === 'z' || k === 'Enter') { const e = list[dexMenu.idx]; if (e && Dex.isSeen(e.id)) dexMenu.detail = true; }
	if (k === 'x' || k === 'Escape') dexMenu.open = false;
}

export function cardsKey(k) {
	const items = cardsItems();
	if (k === 'ArrowUp') cardsMenu.idx = (cardsMenu.idx + items.length - 1) % items.length;
	if (k === 'ArrowDown') cardsMenu.idx = (cardsMenu.idx + 1) % items.length;
	if (k === 'x' || k === 'Escape') { cardsMenu.open = false; return; }
	if (k === 'z') {
		const it = items[cardsMenu.idx];
		if (it === 'BACK') { cardsMenu.open = false; startMenu.open = true; return; }
		if (it === 'CHALLENGE FRIEND') { cardsMenu.open = false; openFriends('card'); return; }
		if (it === 'DUNGEON RUN') { cardsMenu.open = false; runMenu.open = true; runMenu.idx = 0; runMenu.lore = false; return; }
		if (it === 'CARD TRAINERS') { cardsMenu.open = false; trainerMenu.open = true; trainerMenu.idx = 0; trainerMenu.flash = ''; return; }
		saveParty(S.party); savePos();
		openCardPage(it);
	}
}

export const trainerMenu = { open: false, idx: 0, flash: '' };
export function trainerKey(k) {
	const rows = cardTrainerRows(), n = rows.length + 1;   // (+ BACK)
	if (k === 'ArrowUp') trainerMenu.idx = (trainerMenu.idx + n - 1) % n;
	if (k === 'ArrowDown') trainerMenu.idx = (trainerMenu.idx + 1) % n;
	if (k === 'x' || k === 'Escape') { trainerMenu.open = false; cardsMenu.open = true; return; }
	if (k === 'z' || k === 'Enter') {
		const r = rows[trainerMenu.idx];
		if (!r) { trainerMenu.open = false; cardsMenu.open = true; return; }
		if (!r.earned) { trainerMenu.flash = `Earn the ${r.badge} first.`; return; }
		goCardMatch(r.key);
	}
}
/** Off to Pocket Enhanced for a card match against a Gym Leader (KANTO:boulder), the game saved first. */
export function goCardMatch(key) {
	saveParty(S.party); savePos(); saveBeforeLeave();
	location.href = '/pocketenhanced/?trainer=' + encodeURIComponent(key);
}
// Route trainers who play cards (owner's third improvement list, 2026-11-18): these classes, beaten, offer a match with
// a deck of their strongest Pokémon's type (pocketenhanced/js/trainers.js routeTrainer)
export const CARD_CLASSES = new Set(['Cooltrainer', 'Ace Trainer', 'Super Nerd', 'Pokemaniac', 'Collector', 'School Kid', 'Gamer', 'Scientist']);
const POCKET_TYPE = { Normal: 'Colorless', Flying: 'Colorless', Dragon: 'Colorless', Fire: 'Fire', Water: 'Water', Ice: 'Water', Grass: 'Grass', Bug: 'Grass', Electric: 'Lightning',
	Psychic: 'Psychic', Ghost: 'Psychic', Fairy: 'Psychic', Poison: 'Darkness', Dark: 'Darkness', Fighting: 'Fighting', Rock: 'Fighting', Ground: 'Fighting', Steel: 'Metal' };
/** A beaten route trainer of a card-playing class: CARD MATCH or TALK. -> true when the question was put. */
export function offerRouteMatch(className, displayName, party, talk) {
	if (!CARD_CLASSES.has(className) || !party || !party.length) return false;
	const ace = party.reduce((a, m) => ((m.level || 0) > (a.level || 0) ? m : a), party[0]), type = POCKET_TYPE[(ace.types || [])[0]] || 'Colorless';
	// (the roster spells names in capitals, BROOKE: shown as Brooke)
	const name = String(displayName || className).replace(/[^A-Za-z0-9 .'&é-]/g, '').split(' ').map(w => (w.length > 1 && w === w.toUpperCase() && /[A-Z]/.test(w) ? w[0] + w.slice(1).toLowerCase() : w)).join(' ').slice(0, 40).trim() || className;
	return startChoice({ options: ['CARD MATCH', 'TALK'], default: 1, ignoreB: false, list: 'route_cardmatch', promptText: `${name}: Fancy a game of cards? (Pocket Enhanced. A win pays stars once a day.)`,
		onPick: v => { if (v === 0) goCardMatch(`route:${type}:${name}`); else if (v === 1) talk(); } }) === 'wait';
}
/** A beaten Gym Leader talked to in their gym, their badge earned: CARD MATCH or TALK (owner's second improvement list,
 *  2026-11-18: "Gym Leaders in their gyms ... challenge you at cards"). -> true when the question was put. `talk` runs
 *  what talking to them always did. */
export function offerCardMatch(script, talk) {
	const g = Badges.scriptInfo(script);
	if (!g || g.kind !== 'gym' || !Badges.has(g.region, g.id)) return false;
	if (Badges.isExtraRegion(g.region)) return false;   // (no deck of theirs over there)
	const b = (Badges.BADGES[g.region] || []).find(x => x.id === g.id); if (!b) return false;
	// (TALK is the one picked first: pressing A through a leader's lines must not leave for Pocket Enhanced. 2026-11-18: it
	// did, and a walk through Lavaridge Gym, ecruteak_reach_1109_test, left the overworld at FLANNERY)
	return startChoice({ options: ['CARD MATCH', 'TALK'], default: 1, ignoreB: false, list: 'gym_cardmatch', promptText: `${b.leader}: Up for a card match? (Pocket Enhanced. A win pays stars once a day.)`,
		onPick: v => { if (v === 0) goCardMatch(g.region + ':' + g.id); else if (v === 1) talk(); } }) === 'wait';
}
export function drawTrainerMenu(W, H) {
	const rows = cardTrainerRows(), labels = [...rows.map(r => `${r.leader.toUpperCase()}  ·  ${r.earned ? 'CARD MATCH' : 'earn the ' + r.badge}`), 'BACK'];
	drawVertical(W, H, H / 480, 'CARD TRAINERS', trainerMenu.flash || 'Gym Leaders you have beaten play Pocket Enhanced. A win pays stars once a day.', labels, trainerMenu.idx, 'trainers');
}
// the run-mode submenu: Dungeon / Heist / Tombs / Duels / Arena, and the LOREQUEST SAGA sub-list. B or BACK in the
// sub-list steps back to the run modes (on LOREQUEST SAGA), not all the way out to CARDS.
export function runKey(k) {
	const items = runModeItems();
	const up = () => { runMenu.lore = false; runMenu.idx = RUN_MODES.indexOf('LOREQUEST SAGA'); };
	if (k === 'ArrowUp') runMenu.idx = (runMenu.idx + items.length - 1) % items.length;
	if (k === 'ArrowDown') runMenu.idx = (runMenu.idx + 1) % items.length;
	if (k === 'x' || k === 'Escape') { if (runMenu.lore) { up(); return; } runMenu.open = false; cardsMenu.open = true; return; }
	if (k === 'z') {
		const it = items[runMenu.idx];
		if (it === 'BACK') { if (runMenu.lore) { up(); return; } runMenu.open = false; cardsMenu.open = true; return; }
		if (it === 'LOREQUEST SAGA') { runMenu.lore = true; runMenu.idx = 0; return; }
		saveParty(S.party); savePos();
		openCardPage(it);
	}
}

// ---- friends ----
export const friendsChallenge = { mode: null }; // null | 'card' | 'pokemon'
async function openFriends(challengeType) {
	friendsChallenge.mode = challengeType || null;
	friendsMenu.open = true;
	friendsMenu.idx = 0;
	friendsMenu.badges = null;
	refreshFriendBadges(); // the inbox row fills in as the counts land
	await refreshFriends();
}
// pending battle challenges + trade offers, surfaced as the INBOX badge —
// async PvP existed but nothing TOLD you a challenge was waiting
export async function refreshFriendBadges() {
	if (!MP_ON) { friendsMenu.badges = { ch: 0, tr: 0 }; return; }
	try {
		const [c, t] = await Promise.all([MP.call('challenges'), MP.call('trade-list')]);
		friendsMenu.badges = { ch: (c?.challenges || []).length, tr: (t?.trades || []).length };
	} catch (e) { friendsMenu.badges = { ch: 0, tr: 0 }; }
}
export async function refreshFriends() {
	if (!MP_ON) return;
	const data = await MP.call('friends');
	if (data.friends) { S.friends = data.friends; if (S.mpAccount) S.mpAccount.friendCode = data.friendCode; }
}
export function friendsKey(k) {
	// rows: [Add friend] [Inbox] then each friend
	const rows = 2 + S.friends.length;
	if (k === 'ArrowUp') friendsMenu.idx = (friendsMenu.idx + rows - 1) % rows;
	if (k === 'ArrowDown') friendsMenu.idx = (friendsMenu.idx + 1) % rows;
	if (k === 'x' || k === 'Escape') { friendsMenu.open = false; return; }
	if (k === 'z') {
		if (friendsMenu.idx === 0) { promptAddFriend(); return; }
		if (friendsMenu.idx === 1) { friendsMenu.open = false; openTradeInbox(); return; }
		const f = S.friends[friendsMenu.idx - 2];
		if (!f) return;
		friendAction(f);
	}
}
async function promptAddFriend() {
	const code = ((await askText({ title: 'Enter your friend\'s 6-letter code:', maxLength: 6, charset: 'code' })) || '').toUpperCase().trim();
	if (!/^[A-Z]{6}$/.test(code)) { if (code) dialog.open('That is not a valid 6-letter friend code.'); return; }
	const data = await MP.call('add-friend', { code });
	if (data.error) { dialog.open(data.error); return; }
	await refreshFriends();
	dialog.open(`Added ${data.added} as a friend!`);
}
export function friendAction(f) {
	if (friendsChallenge.mode === 'card') {
		friendsMenu.open = false; friendsChallenge.mode = null;
		if (!f.online) { dialog.open(`${f.username} is offline right now.`); return; }
		sendCardChallenge(f);
		return;
	}
	if (!f.online) {
		// offline is exactly when the ASYNC options matter
		friendsMenu.open = false;
		dialog.open(`${f.username} is offline right now.\n\nZ = Offer a POKeMON trade   X = Cancel`, declined => {
			if (declined !== 'x') openTradeOffer(f);
		});
		return;
	}
	friendsMenu.open = false;
	// battling friend → offer to spectate; otherwise a challenge/visit choice
	if ((f.status || '').startsWith('battling:')) {
		const matchId = f.status.slice('battling:'.length);
		dialog.open(`${f.username} is in a battle!\n\nPress Z to SPECTATE, X to cancel.`, (declined) => {
			if (declined !== 'x') enterMatch(matchId, true);
		});
		return;
	}
	// friend is in a card game → offer to watch it (navigates to Battlecards)
	if ((f.status || '').startsWith('card:')) {
		const mode = f.status.slice('card:'.length);
		const what = mode === 'dungeon' ? 'dungeon run' : 'card battle';
		dialog.open(`${f.username} is in a ${what}!  Z=Watch  X=Cancel`, (declined) => {
			if (declined !== 'x') { saveBeforeLeave(); location.href = '/battlecards/?spectate=' + encodeURIComponent(f.username) + '&mp=1'; }
		});
		return;
	}
	if ((f.status || '').startsWith('factory:')) {
		const label = f.status.slice('factory:'.length) || 'BATTLE FRONTIER';
		dialog.open(`${f.username} is in the ${label}!\n\nZ = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveBeforeLeave(); location.href = '/overworld/?watchfactory=' + encodeURIComponent(f.username) + '&mp=1'; }
		});
		return;
	}
	// friend is playing MICATRO (the poker roguelike at /micatro/) → offer to watch it
	if ((f.status || '').startsWith('micatro:')) {
		const href = watchHref({ username: f.username, kind: 'micatro' });
		const act = micatroActivityLabel(f.region || f.status.slice('micatro:'.length)).toUpperCase();
		dialog.open(`${f.username}: ${act}!\n\nZ = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	// friend is playing SCOUNDREL (/scoundrel/) → offer to watch it
	if ((f.status || '').startsWith('scoundrel:')) {
		const href = watchHref({ username: f.username, kind: 'scoundrel' });
		const act = scoundrelActivityLabel(f.region || f.status.slice('scoundrel:'.length)).toUpperCase();
		dialog.open(`${f.username}: ${act}!

Z = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	// friend is playing PAIR OF PEARS (/pairofpears/) → offer to watch it
	if ((f.status || '').startsWith('pears:')) {
		const href = watchHref({ username: f.username, kind: 'pears' });
		const act = pearsActivityLabel(f.region || f.status.slice('pears:'.length)).toUpperCase();
		dialog.open(`${f.username}: ${act}!

Z = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	// friend is playing POCKET ENHANCED (/pocketenhanced/) → offer to watch it
	if ((f.status || '').startsWith('pocket:')) {
		const href = watchHref({ username: f.username, kind: 'pocket' });
		const act = pocketActivityLabel(f.region || f.status.slice('pocket:'.length)).toUpperCase();
		dialog.open(`${f.username}: ${act}!

Z = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	// friend is playing POKÉCHESS (/overworld/pokechess.html) → offer to watch it
	if ((f.status || '').startsWith('pokechess:')) {
		const href = watchHref({ username: f.username, kind: 'pokechess' });
		const act = pokechessActivityLabel(f.region || f.status.slice('pokechess:'.length)).toUpperCase();
		dialog.open(`${f.username}: ${act}!

Z = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	// friend is in a MICASURVIVOR run (/micasurvivor/, M5 batch 12c) → offer to watch it live
	if ((f.status || '') === 'micasurvivor:run') {
		const href = watchHref({ username: f.username, kind: 'micasurvivor' });
		const act = micasurvivorActivityLabel(f.region).toUpperCase();
		dialog.open(`${f.username}: ${act}!\n\nZ = Watch   X = Cancel`, (declined) => {
			if (declined !== 'x') { saveParty(S.party); savePos(); location.href = href; }
		});
		return;
	}
	dialog.open(`${f.username}:  Z=Battle challenge  X=More…`, (declined) => {
		if (declined !== 'x') { sendChallenge(f); return; }
		// WATCH: follow them read-only, camera on them, their battles shown as they happen (ow_follow.js)
		dialog.open(`${f.username}:  Z=Watch them play  X=More…`, (d1) => {
			if (d1 !== 'x') { saveParty(S.party); savePos(); location.href = watchHref({ username: f.username, kind: 'world' }); return; }
			dialog.open(`${f.username}:  Z=Visit world  X=Offer a trade`, (d2) => {
				if (d2 === 'x') openTradeOffer(f);
				else visitWorld(f);
			});
		});
	});
}
