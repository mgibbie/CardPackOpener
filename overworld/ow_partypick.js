// ow_partypick.js — "Which POKéMON?": one picker for everyone in the three regions who asks you to choose one of your
// team, and what they then do with the one you chose (Emerald's/FireRed's src/party_menu.c + field_specials.c, Crystal's
// SelectMonFromParty and the events that call it).
//
// Until 2026-12-28 only the Battle Frontier really asked. Everywhere else `ChoosePartyMon` answered "nobody" or "the
// first one" without a word: the move reminders, the FUCHSIA move deleter, the LAVENDER name rater, DAISY's grooming, the
// GOLDENROD haircuts, BILL's grandfather, the size measurers and the seer did nothing, and a nickname for a gift
// POKéMON was asked about and never typed.
//
// The picker itself is a canvas menu like the multi-battle pick (its state is ow_music.js partyPick, its screen
// ow_menus.js drawPartyPick). It opens UNDER the paused script, which goes on when a choice is made.
import * as Story from './events.js';
import { MULTI_B_PRESSED, startChoice } from './choice.js';
import { teachMove } from './move_tutor.js';
import { battle, cutscene, dialog } from './ow_core.js';
import { getBox, setBox } from './ow_menukeys.js';
import { partyPick } from './ow_music.js';
import { promptRename, relearnable } from './ow_screens.js';
import { S } from './ow_state.js';
import { saveParty } from './party.js';
import { cry } from './sound.js';
import { ensurePersonality } from './time_events.js';

const NOTHING_CHOSEN = 255, MAX_MON_MOVES = 4, SPECIES_EGG = 412;
export const monCalled = m => (m.isEgg || m.egg) ? 'EGG' : m.nickname || m.name;
const isEgg = m => !!(m && (m.isEgg || m.egg));
const friendOf = m => m.friend ?? 70;

// ---------- the picker ----------
/** Ask for one of the team. `note(mon)` is a word at the row's right; `onPick(slot)` gets -1 when you back out. */
export function openPartyPick({ title = 'WHICH POKeMON?', prompt = 'Z chooses  -  X cancels', list = '', note = null, idx = 0, onPick }) {
	const n = (S.party || []).length;
	if (!n) return undefined;   // nobody to choose: the caller answers for itself
	Object.assign(partyPick, { open: true, idx: Math.min(idx, n - 1), title, prompt, list, notes: S.party.map(m => note?.(m) || ''), onPick });
	return 'wait';
}
function choose(slot) {
	const f = partyPick.onPick;
	partyPick.open = false; partyPick.onPick = null;
	f?.(slot);
}
export function partyPickKey(k) {
	const n = (S.party || []).length;
	if (k === 'ArrowUp') partyPick.idx = (partyPick.idx + n - 1) % n;
	if (k === 'ArrowDown') partyPick.idx = (partyPick.idx + 1) % n;
	if (k === 'z' || k === 'Enter') choose(partyPick.idx);
	else if (k === 'x' || k === 'Escape') choose(-1);
}

// ---------- what the scripts ask ----------
const tell = text => { dialog.open(text, () => cutscene.resume()); return 'wait'; };
const slot = () => { const v = Number(Story.getVar('VAR_0x8004')); return Number.isInteger(v) ? v : -1; };
const picked = () => (S.party || [])[slot()];
const numOf = m => battle.data?.species?.[m.speciesId]?.num || m.num || 0;
/** Ask, then go on with the script; `then(mon, slot)` answers (null when you back out), or returns 'wait' to go on later. */
function ask(opts, then) {
	return openPartyPick({ ...opts, onPick: i => { if (then(i < 0 ? null : S.party[i], i) !== 'wait') cutscene.resume(); } })
		|| (then(null, -1) === 'wait' ? 'wait' : undefined);
}
/** A species as the scripts write it: 'SPECIES_MAGIKARP', or a number of the dex. */
function speciesAsked(v) {
	if (typeof v === 'string') return Story.speciesId(v);
	const all = battle.data?.species || {};
	return v > 0 ? Object.keys(all).find(id => all[id].num === v) || null : null;
}
// "not yours" the way the port knows it: it was traded for, or carries another trainer's name
const outsider = m => !!(m && (m.traded || m.otName));

// GetLeadMonFriendshipScore: 0..6 (field_specials.c), which every caller compares against
export const friendshipScore = f => f >= 255 ? 6 : f >= 200 ? 5 : f >= 150 ? 4 : f >= 100 ? 3 : f >= 50 ? 2 : f >= 1 ? 1 : 0;
/** Friendship by how close you already are: under 100, under 200, and over. */
function befriend(mon, by) {
	const f = friendOf(mon);
	mon.friend = Math.min(255, f + by[f < 100 ? 0 : f < 200 ? 1 : 2]);
	saveParty(S.party);
}

// The GOLDENROD haircut brothers and Crystal's DAISY (data/events/happiness_probabilities.asm): the chance of each of the
// three results the script tells apart (2, 3, 4), and what each is worth
const GROOMERS = {
	OlderHaircutBrother: [[0.3, 2, [1, 1, 1]], [0.8, 3, [3, 3, 1]], [1, 4, [5, 5, 2]]],
	YoungerHaircutBrother: [[0.6, 2, [1, 1, 1]], [0.9, 3, [3, 3, 1]], [1, 4, [10, 10, 4]]],
	DaisysGrooming: [[1, 2, [3, 3, 1]]],
};
function groom(who, set) {
	return ask({ title: who === 'DaisysGrooming' ? 'GROOM WHICH ONE?' : 'WHOSE HAIRCUT?', list: 'GROOM' }, mon => {
		if (!mon) return void set(0);
		if (isEgg(mon)) return void set(1);
		const roll = Math.random(), [, answer, by] = GROOMERS[who].find(r => roll < r[0]) || GROOMERS[who].at(-1);
		Story.setStrVarText(1, monCalled(mon));
		befriend(mon, by);
		set(answer);
	});
}

// ---------- the measurers ----------
// How big THIS one is: its own from the day it was caught (its personality and IVs), between 0.3 and 1.7 of the species'
// height, and nearly always close to 1. Kept in tenths of an inch.
const HEIGHTS = { magikarp: 0.9, heracross: 1.5, seedot: 0.5, lotad: 0.5 };   // metres
const INCHES = 39.37;
export function monSize(mon) {
	if (ensurePersonality(mon)) saveParty(S.party);
	let h = mon.personality >>> 0;
	for (const k of ['hp', 'atk', 'def', 'spe', 'spa', 'spd']) h = Math.imul(h ^ ((mon.ivs?.[k] ?? 0) + 1), 0x9E3779B1) >>> 0;
	h = (h ^ (h >>> 15)) & 0xFFFF;
	const x = 2 * h / 0xFFFF - 1;
	return Math.round((HEIGHTS[mon.speciesId] || 1) * INCHES * 10 * (1 + 0.7 * x * x * x));
}
const inches = tenths => (tenths / 10).toFixed(1);
const recordVar = sp => 'VAR_MP_SIZE_' + sp.toUpperCase();
const recordOf = sp => Story.getVar(recordVar(sp)) || Math.round(HEIGHTS[sp] * INCHES * 10);
function recordInfo(sp) {
	Story.setStrVarText(2, Story.getVar(recordVar(sp) + '_WHO') || 'MARCO');   // (the brothers' signs name who holds it)
	Story.setStrVarText(3, inches(recordOf(sp)));
}
// 1 it is not one, 2 smaller, 3 a new record, 4 exactly as big (the brothers of SOOTOPOLIS don't tell 4 from 2)
function compareSize(sp, tie, who) {
	const mon = S.party?.[Number(Story.getVar('VAR_RESULT'))];
	if (!mon || isEgg(mon) || mon.speciesId !== sp) return 1;
	const size = monSize(mon), best = recordOf(sp);
	Story.setStrVarText(2, inches(size));
	Story.setStrVarText(3, inches(best));
	if (size === best) return tie;
	if (size < best) return 2;
	Story.setVar(recordVar(sp), size);
	Story.setVar(recordVar(sp) + '_WHO', who);
	return 3;
}
// Crystal's LAKE OF RAGE fisherman measures in feet and inches, against his own record (3 feet 6)
const LAKE_RECORD = 420, feet = t => { const whole = Math.round(t / 10); return `${Math.floor(whole / 12)} feet ${whole % 12} inches`; };
function lakeMagikarp(set) {
	return ask({ title: 'MEASURE WHICH ONE?', list: 'LAKE_MAGIKARP' }, mon => {
		if (!mon) return void set(1);
		if (isEgg(mon) || mon.speciesId !== 'magikarp') return void set(0);
		const size = monSize(mon), best = Story.getVar('VAR_MP_SIZE_LAKE') || LAKE_RECORD;
		if (size > best) Story.setVar('VAR_MP_SIZE_LAKE', size);
		set(size > best ? 3 : 2);
		return tell(`Hold still... There!\n\nYour MAGIKARP is ${feet(size)} long.\nThe best I have measured is ${feet(best)}.`);
	});
}

// ---------- the seer and the photographer ----------
const SEEN = [[200, 'I see great trust. It would follow you anywhere.'], [100, 'I see a bond that grows with every step you take.'], [0, 'I see a heart still making up its mind about you.']];
function pokeSeer() {
	dialog.open('I see all. I know all...\n\nShow me a POKéMON, and I will tell you what you share.', () => {
		if (ask({ title: 'SHOW HER WHICH ONE?', list: 'SEER' }, mon => {
			if (!mon) return tell('You would rather not know?\n\nThat, too, I saw coming.');
			if (isEgg(mon)) return tell('An EGG... Its story has not begun.\nEven I cannot read a blank page.');
			const who = monCalled(mon);
			return tell(`${who}...\n\n${outsider(mon) ? `It came to you from ${mon.otName ? `the hands of ${mon.otName}` : 'another TRAINER'}.` : 'It has known no TRAINER but you.'}\nIt has come as far as level ${mon.level}.\n\n${SEEN.find(r => friendOf(mon) >= r[0])[1]}`);
		}) !== 'wait') cutscene.resume();
	});
	return 'wait';
}
function photoStudio() {
	return ask({ title: 'PHOTOGRAPH WHICH ONE?', list: 'PHOTO' }, mon => {
		if (!mon) return tell('No photo? Come back when you feel like smiling.');
		if (isEgg(mon)) return tell('An EGG has no good side. Or they are all good...\n\nBring it back once it has hatched!');
		cry(mon.speciesId);
		return tell(`Closer together... ${monCalled(mon)}, look this way...\n\nCLICK!\n\nBeautiful. That one goes up on my wall!`);
	});
}

// ---------- names ----------
let renamed = 0;   // NameRaterWasNicknameChanged
async function rename(mon, save) {
	const was = monCalled(mon);
	try { await promptRename(mon); save?.(); } catch (e) { console.error('[nickname]', e); }
	renamed = monCalled(mon) === was ? 0 : 1;
	Story.setVar('VAR_RESULT', renamed);
	cutscene.resume();
}

// ---------- moves ----------
const moveName = m => battle.data?.moves?.[m?.id]?.name || m?.name || '';
function relearnMove() {
	const mon = picked(), can = mon && !isEgg(mon) ? relearnable(mon) : [];
	const answer = ok => { Story.setVar('VAR_0x8004', ok ? 1 : 0); cutscene.resume(); };
	if (!can.length) { Story.setVar('VAR_0x8004', 0); return undefined; }
	const again = () => startChoice({
		options: [...can.map(id => battle.data.moves[id].name), 'CANCEL'], ignoreB: false, list: 'RELEARN_MOVE',
		promptText: `Which move should ${monCalled(mon)} remember?`,
		onPick: i => i === MULTI_B_PRESSED || i >= can.length ? answer(false) : teachMove(mon, can[i], () => answer(true), again),
	});
	return again();
}
function selectMoveToForget() {
	const mon = picked(), n = mon?.moves?.length || 0;
	const answer = i => { Story.setVar('VAR_0x8005', i); };
	if (!n) return void answer(MAX_MON_MOVES);
	return startChoice({
		options: [...mon.moves.map(moveName), 'CANCEL'], ignoreB: false, list: 'FORGET_MOVE', promptText: `${monCalled(mon)} should forget...`,
		onPick: i => { answer(i === MULTI_B_PRESSED || i >= n ? MAX_MON_MOVES : i); cutscene.resume(); },
	});
}

// ---------- the hub ----------
const SIZE_OF = { Magikarp: ['magikarp', 4], Heracross: ['heracross', 4], Seedot: ['seedot', 2], Lotad: ['lotad', 2] };
/** One special of a script: 'wait' (it will go on by itself), null (done), or undefined (not one of these). */
export function runPartySpecial(name, set, playerName = 'PLAYER') {
	const size = /^(?:Get|Compare)(Magikarp|Heracross|Seedot|Lotad)Size(?:RecordInfo)?$/.exec(name || '');
	if (size) {
		const [sp, tie] = SIZE_OF[size[1]];
		if (/^Get/.test(name)) recordInfo(sp); else Story.setVar('VAR_RESULT', compareSize(sp, tie, playerName));
		return null;
	}
	if (GROOMERS[name]) return groom(name, set) || null;
	const mon = picked();
	switch (name) {
		// --- choosing ---
		case 'ChoosePartyMon':
			return ask({ list: 'PARTY' }, (m, i) => { Story.setVar('VAR_0x8004', m ? i : NOTHING_CHOSEN); }) || null;
		case 'ChooseMonForMoveRelearner':
			return ask({ title: 'REMIND WHICH ONE?', list: 'RELEARN', note: m => isEgg(m) ? '' : relearnable(m).length ? 'ABLE' : 'NOTHING TO RELEARN' }, (m, i) => {
				Story.setVar('VAR_0x8004', m ? i : NOTHING_CHOSEN);
				Story.setVar('VAR_0x8005', m && !isEgg(m) ? relearnable(m).length : 0);
			}) || null;
		// --- about the one you chose ---
		case 'GetPartyMonSpecies': case 'ScriptGetPartyMonSpecies': set(!mon ? 0 : isEgg(mon) ? SPECIES_EGG : 1); return null;   // (the scripts only ask "is it an EGG?")
		case 'IsSelectedMonEgg': set(isEgg(mon) ? 1 : 0); return null;
		case 'IsMonOTIDNotPlayers': case 'IsMonOTNameNotPlayers': case 'MonOTNameNotPlayer': set(outsider(mon) ? 1 : 0); return null;
		case 'BufferMonNickname': if (mon) Story.setStrVarText(1, monCalled(mon)); return null;
		case 'GetNumMovesSelectedMonHas': set(mon?.moves?.length || 0); return null;
		// --- about the team ---
		case 'GetLeadMonFriendship': case 'GetLeadMonFriendshipScore': set(S.party?.[0] ? friendshipScore(friendOf(S.party[0])) : 0); return null;
		case 'DoesPlayerPartyContainSpecies': case 'PlayerPartyContainsSpeciesWithPlayerID': {
			const sp = speciesAsked(Story.getVar('VAR_0x8004')), own = name !== 'DoesPlayerPartyContainSpecies';
			set(sp && (S.party || []).some(m => m.speciesId === sp && !isEgg(m) && !(own && outsider(m))) ? 1 : 0);
			return null;
		}
		case 'FindPartyMonThatSpecies': {   // Crystal: the dex number in the script var, answered there
			const num = Number(Story.getVar('VAR_RESULT'));
			set((S.party || []).some(m => !isEgg(m) && numOf(m) === num) ? 1 : 0);
			return null;
		}
		// --- moves ---
		case 'TeachMoveRelearnerMove': return relearnMove() || null;
		case 'SelectMoveDeleterMove': return selectMoveToForget() || null;
		case 'BufferMoveDeleterNicknameAndMove':
			if (mon) { Story.setStrVarText(1, monCalled(mon)); Story.setStrVarText(2, moveName(mon.moves[Number(Story.getVar('VAR_0x8005'))] || mon.moves[0])); }
			return null;
		case 'MoveDeleterForgetMove': {
			const i = Number(Story.getVar('VAR_0x8005'));
			if (mon?.moves?.length > 1 && mon.moves[i]) { mon.moves.splice(i, 1); saveParty(S.party); }
			return null;
		}
		// --- names ---
		case 'ChangePokemonNickname': if (!mon || isEgg(mon)) { renamed = 0; return null; } rename(mon); return 'wait';
		case 'ChangeBoxPokemonNickname': {   // the gift that went to the PC: the newest one there
			const box = getBox(), last = box.at(-1);
			if (!last || isEgg(last)) return null;
			rename(last, () => setBox(box));
			return 'wait';
		}
		case 'NameRaterWasNicknameChanged': set(renamed); return null;
		// --- people ---
		case 'DaisyMassageServices':
			if (mon) befriend(mon, [3, 3, 3]);
			Story.setVar('VAR_MASSAGE_COOLDOWN_STEP_COUNTER', 0);
			return null;
		case 'BillsGrandfather':
			return ask({ title: 'SHOW HIM WHICH ONE?', list: 'BILLS_GRANDPA' }, m => {
				if (m && !isEgg(m)) Story.setStrVarText(1, String(battle.data?.species?.[m.speciesId]?.name || m.name).toUpperCase());
				set(m && !isEgg(m) ? numOf(m) : 0);
			}) || null;
		case 'CheckMagikarpLength': return lakeMagikarp(set) || null;
		case 'PokeSeer': return pokeSeer();
		case 'PhotoStudio': return photoStudio() || null;
	}
	return undefined;
}

// ---------- DAISY's 500 steps ----------
// She grooms one POKéMON every 500 steps once you are the CHAMPION. The count goes into the story in tens: every write of a
// story var is a save.
const REST = 500, BATCH = 10;
let walked = 0;
export function massageStep() {
	if (!Story.getFlag('FLAG_SYS_GAME_CLEAR') || ++walked < BATCH) return;
	const n = Number(Story.getVar('VAR_MASSAGE_COOLDOWN_STEP_COUNTER')) || 0;
	if (n < REST) Story.setVar('VAR_MASSAGE_COOLDOWN_STEP_COUNTER', Math.min(REST, n + walked));
	walked = 0;
}

// ---------- what the import lost in the maps' own scripts and texts ----------
/** TWO ISLAND's move maniac takes two TINYMUSHROOMs: one is not enough to be asked for them. */
export function pickPatches(stem, scr = {}) {
	const label = 'TwoIsland_House_EventScript_CheckPlayerHasMushrooms';
	if (stem !== 'TwoIsland_House' || !scr[label]) return {};
	return { [label]: scr[label].map(o => o.op === 'hasitem' && o.item === 'ITEM_TINY_MUSHROOM' ? { ...o, count: 2 } : o) };
}
const NAMED = {   // Crystal's texts that began with the POKéMON's name, or had it in the middle
	GoldenrodUnderground: ['HaircutBrosText_SlightlyHappier', 'HaircutBrosText_Happier', 'HaircutBrosText_MuchHappier'],
	JohKantoBluesHouse: ['GroomedMonLooksContentText'],
};
export function pickStrings(stem, str = {}) {
	const out = {};
	for (const k of NAMED[stem] || []) if (/^looks/.test(str[k] || '')) out[k] = '{STR_VAR_1} ' + str[k];
	const shown = stem === 'JohKantoBillsHouse' && str.BillsGrandpaShownPokemonText;
	if (shown) out.BillsGrandpaShownPokemonText = shown.replace('@', '{STR_VAR_1}');
	// this one came through twice over, the first time in the text's old colours
	const done = 'PalletTown_RivalsHouse_Text_ThereYouGoAllDone', at = str[done]?.indexOf('{FONT_NORMAL}');
	if (stem === 'PalletTown_RivalsHouse' && at > 0) out[done] = str[done].slice(at);
	return out;
}
