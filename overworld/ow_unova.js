// ow_unova.js — UNOVA's script specials (tools/import_unova_scripts.py writes them as `special Unova…`), the state its
// story starts from, and the phone calls its scenes leave to come.
//
// runUnovaSpecial(name, set, op) is asked by ow_story.js runSpecial for any `Unova…` name. 'wait' pauses the script until
// it goes on by itself, null means done, undefined that the name is not one of these. Answers go to VAR_RESULT as the
// source's one result byte has them; names go to STR_VAR_1..3, its three buffers.
import * as Bag from './bag.js';
import * as Clock from './clock.js';
import * as Story from './events.js';
import { battle, cutscene, dialog, world } from './ow_core.js';
import { MULTI_B_PRESSED, startChoice } from './choice.js';
import { getJSON } from './engine.js';
import { unovaMoveTutor } from './move_tutor.js';
import { openCredits } from './ow_credits.js';
import { openRadio, radioMenu } from './ow_features.js';
import { canvasMenuOpen, pcMenu } from './ow_menukeys.js';
import { optionsMenu } from './ow_menustate.js';
import { openDaycare } from './ow_music.js';
import { monCalled, openPartyPick, runPartySpecial } from './ow_partypick.js';
import { recordHallOfFame } from './ow_progression.js';
import { startScreenShake } from './ow_render.js';
import { promptRename } from './ow_screens.js';
import { runScriptLabel, specialWait } from './ow_story.js';
import { S } from './ow_state.js';
import { healParty, leadMon, saveParty } from './party.js';
import * as Dex from './pokedex.js';
import { sfx } from './sound.js';
import { localDay } from './time_events.js';
import { UNOVA_INIT_EVENTS, UNOVA_INIT_VARS } from './unova_init_events.js';
import { starterMenu } from './main.js';

const squash = s => String(s || '').toLowerCase().replace(/^species_/, '').replace(/[^a-z0-9]/g, '');
const isEgg = m => !!(m && (m.isEgg || m.egg));
const friendOf = m => m.friend ?? 70;
const party = () => (S.party || []).filter(Boolean);

// ---------- the start ----------
// What a new game of the source has set before its first step (who is not there yet, whose picture stands for whom).
// Once per save, on the way into UNOVA for the first time: before any of its people are placed.
const BEGUN = 'UNOVA_BEGUN';
export function seedUnova() {
	if (Story.getFlag(BEGUN)) return false;
	Story.seedStory([...UNOVA_INIT_EVENTS, BEGUN], UNOVA_INIT_VARS);
	return true;
}

// ---------- pausing the script ----------
const tell = text => { dialog.open(text, () => cutscene.resume()); return 'wait'; };
/** Ask for one of the team; then(mon, slot) answers (null when you back out) or returns 'wait' to go on by itself. */
function ask(opts, then) {
	return openPartyPick({ ...opts, onPick: i => { if (then(i < 0 ? null : S.party[i], i) !== 'wait') cutscene.resume(); } })
		|| then(null, -1) || null;
}
/** Hold the script while a menu of the game (the PC, the radio...) is up; `open` brings it up. S.scriptMenu lets that menu
 *  take its keys under the script. A menu may close for a line of its own and come back, so it is over once nothing has
 *  been up twice in a row. */
export function menuUnderScript(open, then) {
	const cur = cutscene.cur;
	S.scriptMenu = true;
	open();
	let quiet = 0;
	const look = () => {
		if (cur && cutscene.cur !== cur) { S.scriptMenu = false; return; }   // the script was stopped
		quiet = canvasMenuOpen() || dialog.blocking ? 0 : quiet + 1;
		if (quiet < 2) { setTimeout(look, 50); return; }
		S.scriptMenu = false;
		if (then?.() !== 'wait' && cur) cutscene.resume();
	};
	setTimeout(look, 50);
	return 'wait';
}

// ---------- people who do something with a POKeMON ----------
// the CASTELIA massage: the chance of each answer the script tells apart, and what it is worth by how close you are
const MASSAGE = [[0.3, 2, [1, 1, 1]], [0.5, 3, [3, 3, 1]], [1, 4, [10, 10, 4]]];
function haircut(set) {
	return ask({ title: 'A MASSAGE FOR WHICH ONE?', list: 'GROOM' }, mon => {
		if (!mon || isEgg(mon)) return void set(mon ? 1 : 0);
		const roll = Math.random(), [, answer, by] = MASSAGE.find(r => roll < r[0]) || MASSAGE.at(-1), f = friendOf(mon);
		mon.friend = Math.min(255, f + by[f < 100 ? 0 : f < 200 ? 1 : 2]);
		saveParty(S.party);
		Story.setStrVarText(1, monCalled(mon));
		set(answer);
	});
}
function hiddenPower(set) {
	return ask({ title: 'SHOW WHICH ONE?', list: 'HIDDEN_POWER' }, mon => {
		if (!mon || isEgg(mon)) return void set(mon ? 1 : 0);
		Story.setStrVarText(1, monCalled(mon));
		Story.setStrVarText(2, String(battle.hiddenPowerTypeOf(mon) || 'normal').toUpperCase());
		set(2);
	});
}
const GENES = [['hp', 'HP'], ['atk', 'ATTACK'], ['def', 'DEFENSE'], ['spa', 'SP. ATK'], ['spd', 'SP. DEF'], ['spe', 'SPEED']];
export const geneWord = v => v >= 31 ? 'perfect' : v >= 26 ? 'superb' : v >= 16 ? 'good' : v >= 6 ? 'fair' : 'poor';
function dvChecker() {
	return ask({ title: 'LOOK AT WHICH ONE?', list: 'GENES' }, mon => {
		if (!mon) return tell('No? Then I will put my notes away.');
		if (isEgg(mon)) return tell('An EGG keeps its secrets.\nCome back once it has hatched.');
		const rows = GENES.map(([k, word]) => { const v = mon.ivs?.[k] ?? 0; return `${word}: ${v} of 31, ${geneWord(v)}`; });
		return tell(`What ${monCalled(mon)} was born with...\n\n${rows.slice(0, 3).join('\n')}\n\n${rows.slice(3).join('\n')}`);
	});
}
// the three who give a held item to someone with a well trained POKeMON: 0 it will do, anything else it will not
const TRAINED = { hp: 'HP', atk: 'ATTACK', def: 'DEFENSE', spa: 'SP. ATK', spd: 'SP. DEF', spe: 'SPEED' };
function statExp(op, set) {
	return ask({ title: 'SHOW WHICH ONE?', list: 'STAT_EXP' }, mon => {
		if (mon && !isEgg(mon) && (mon.evs?.[op.stat] || 0) >= (+op.need || 0)) { Story.setStrVarText(1, monCalled(mon)); return void set(0); }
		set(255);
		if (!mon) return tell('Nobody to show me? Another time, then.');
		if (isEgg(mon)) return tell('An EGG has not trained a day in its life!');
		return tell(`${monCalled(mon)}'s ${TRAINED[op.stat] || 'training'} is not there yet.\n\nTrain it some more, and show me again.`);
	});
}
function nameRater() {
	return ask({ title: 'RENAME WHICH ONE?', list: 'NAME_RATER' }, mon => {
		if (!mon) return tell('Nobody today? Come back whenever a name feels wrong.');
		if (isEgg(mon)) return tell('That is an EGG. It needs a shell more than a name.');
		const was = monCalled(mon);
		promptRename(mon).catch(e => console.error('[nickname]', e)).then(() => {
			const now = monCalled(mon);
			tell(now === was ? `${was} it stays. It suits the POKeMON.` : `From today it is called ${now}.\nA better name than before!`);
		});
		return 'wait';
	});
}
function moveDeleter() {
	return ask({ title: 'WHO SHOULD FORGET?', list: 'FORGET' }, mon => {
		if (!mon) return tell('Nothing to forget? Then remember it well.');
		if (isEgg(mon)) return tell('An EGG knows no moves at all.');
		const moves = mon.moves || [], name = m => battle.data?.moves?.[m.id]?.name || m.name;
		if (moves.length < 2) return tell(`${monCalled(mon)} knows only one move. It had better keep it.`);
		startChoice({
			options: [...moves.map(name), 'CANCEL'], ignoreB: false, list: 'FORGET_MOVE', promptText: `${monCalled(mon)} should forget...`,
			onPick: i => {
				if (i === MULTI_B_PRESSED || i >= moves.length) return tell('Nothing to forget? Then remember it well.');
				const gone = name(moves[i]);
				moves.splice(i, 1);
				saveParty(S.party);
				return tell(`There! ${monCalled(mon)} has forgotten ${gone}.`);
			},
		});
		return 'wait';
	});
}
// 0 it learned one again, 1 it did not
function moveReminder(set) {
	const cur = cutscene.cur;
	return ask({ title: 'REMIND WHICH ONE?', list: 'RELEARN', note: m => (isEgg(m) ? '' : null) }, (mon, i) => {
		set(1);
		if (!mon || isEgg(mon)) return undefined;
		Story.setVar('VAR_0x8004', i);
		if (runPartySpecial('TeachMoveRelearnerMove', set) !== 'wait') return tell(`There is nothing ${monCalled(mon)} could remember.`);
		// (that special answers in VAR_0x8004 and lets the script go on itself: turn its answer round in time)
		const resume = cutscene.resume;
		cutscene.resume = function (...a) {
			delete cutscene.resume;
			if (cutscene.cur === cur) set(Story.getVar('VAR_0x8004') ? 0 : 1);
			return resume.apply(this, a);
		};
		return 'wait';
	});
}
function showMon(set) {
	return ask({ title: 'SHOW WHICH ONE?', list: 'SHOW' }, mon => {
		if (!mon || isEgg(mon)) return void set(0);
		Story.setStrVarText(1, String(battle.data?.species?.[mon.speciesId]?.name || mon.name).toUpperCase());
		Story.setVar('VAR_RESULT', Story.resolveValue('SPECIES_' + String(mon.speciesId).toUpperCase()));
	});
}

// what the first of your team turns into, and how: CHEREN tells you on the phone. -1 an egg, 0 it does not, 1 by level, 2 with
// an item, 3 when it is happy (4, held while it levels: nothing here evolves that way), 5 to 7 three with an answer of their own
const EVO_OWN = { kirlia: 5, snorunt: 6, eevee: 7 };
function evoAdvice(set) {
	const mon = party()[0], names = battle.data?.species || {};
	if (!mon || isEgg(mon)) return void set(-1);
	Story.setStrVarText(1, monCalled(mon));
	if (EVO_OWN[mon.speciesId]) return void set(EVO_OWN[mon.speciesId]);
	const e = (battle.data?.extra?.[mon.speciesId]?.evos || []).find(v => names[v.target] && !v.region && !/_/.test(v.target) && /^(level|item|friendship)$/.test(v.type));
	if (!e) return void set(0);
	Story.setStrVarText(2, e.type === 'item' ? String(Bag.ITEMS[e.param]?.name || e.param).toUpperCase() : String(e.param));
	Story.setStrVarText(3, String(names[e.target].name).toUpperCase());
	Story.setVar('VAR_UNOVA_EVO_WHEN', e.time === 'day' ? 2 : e.time === 'night' ? 3 : 1);
	set({ level: 1, item: 2, friendship: 3 }[e.type]);
}

// ---------- hidden grottoes ----------
// One of sixteen things lies in each; it is the same one until you take it, and there is another the next day.
const grottoItem = id => `VAR_UNOVA_GROTTO_${id}`, grottoDay = id => `VAR_UNOVA_GROTTO_DAY_${id}`;
function grotto(op, set) {
	if (Story.getVar(grottoDay(op.id)) === localDay()) return void set(0);
	const list = op.items || [];
	let item = Story.getVar(grottoItem(op.id));
	if (!list.includes(item)) {
		item = list[Math.floor(Math.random() * list.length)];
		if (!item) return void set(0);
		Story.setVar(grottoItem(op.id), item);
	}
	Story.setVar('VAR_UNOVA_ITEM', item);
	Story.setStrVarText(1, String(Bag.ITEMS[Story.itemId(item)]?.name || placeName(item).replace(/^ITEM /, '')).toUpperCase());
	set(1);
}
function grottoTaken(op) {
	Story.setVar(grottoDay(op.id), localDay());
	Story.setVar(grottoItem(op.id), 0);
}

// ---------- the TOWN MAP on a wall ----------
// UNOVA has no page in the town map menu yet, so a poster says where you are and what lies next to it.
const placeName = id => String(id || '').replace(/^MAP(SEC)?_UNOVA_/, '').replace(/_/g, ' ');
function townMapText() {
	const map = world.current?.map || {}, here = placeName(/_/.test(map.region_map_section || '') ? map.region_map_section : map.id);
	const way = { up: 'north', down: 'south', left: 'west', right: 'east' };
	const near = (map.connections || []).filter(c => /^MAP_UNOVA_/.test(c.map) && way[c.direction]).map(c => `${placeName(c.map)} to the ${way[c.direction]}`);
	return `A map of the UNOVA region.\n\nYou are at ${here}.` + (near.length ? `\n\n${near.join('\n')}` : '');
}

// ---------- the HALL OF FAME ----------
function hallOfFame() {
	const team = party().filter(m => !isEgg(m));
	recordHallOfFame('UNOVA', team);
	healParty(S.party);
	saveParty(S.party);
	sfx('fanfare_badge');
	return tell(`UNOVA's HALL OF FAME opens its book, and your team is written into it:\n\n${team.map(m => `${monCalled(m)}, Lv ${m.level}`).join('\n')}`);
}

// ---------- phone calls to come ----------
const CALL = 'VAR_UNOVA_CALL', ANYWHERE = new Set(['CHEREN_NIMBASA']);
let calls = null, dialing = false;
async function loadCalls() {
	if (calls) return calls;
	const [scr, str] = await Promise.all(['scripts', 'strings'].map(d => getJSON(`data/${d}/UnovaCalls.json`)));
	return (calls = { scr, str: str || {} });
}
function callWaiting() {
	const call = Story.getVar(CALL);
	if (!call || typeof call !== 'string' || S.loading || cutscene.blocking || battle.blocking || dialog.blocking || starterMenu.open || canvasMenuOpen()) return null;
	if (!S.party || !leadMon(S.party) || !/^MAP_UNOVA_/.test(world.current?.map?.id || '')) return null;
	return ANYWHERE.has(call) || /^MAP_TYPE_(TOWN|CITY|ROUTE)$/.test(world.current.map.map_type || '') ? call : null;
}
/** After a step: a call that is due rings, if nothing else is going on. True when it does. */
export function checkUnovaCall() {
	const call = callWaiting();
	if (!call) return false;
	if (!calls) {   // the first one: fetch them, and ring if you are still standing about
		if (!dialing) { dialing = true; loadCalls().then(() => { dialing = false; checkUnovaCall(); }, e => { dialing = false; console.warn('[unova] calls', e); }); }
		return false;
	}
	const label = 'Un_Call_' + call;
	Story.setVar(CALL, 0);
	if (!calls.scr[label]) { console.warn('[unova] no such call:', call); return false; }
	return talkOnPhone(label);
}
function talkOnPhone(label) {
	S.mapScripts = { ...calls.scr, ...S.mapScripts };
	S.mapStrings = { ...calls.str, ...S.mapStrings };
	sfx('notice');
	return runScriptLabel(label);
}
/** You ring somebody of UNOVA (phone.js): what they say is a script too. False when there is none to run. */
export async function ringUnova(id) {
	try { await loadCalls(); } catch (e) { console.warn('[unova] calls', e); return false; }
	const label = 'Un_Callee_' + id;
	if (!calls.scr[label] || cutscene.blocking || battle.blocking || dialog.blocking) return false;
	return talkOnPhone(label);
}

// ---------- the hub ----------
export const UNOVA_BADGES = ['TOXIC', 'BASIC', 'INSECT', 'GARNISH', 'JET', 'LEGEND', 'SPOOKY', 'WAVE'];
export const unovaBadgeCount = () => UNOVA_BADGES.filter(b => Story.getFlag(`ENGINE_UNOVA_${b}BADGE`)).length;
const PHASE_BIT = { morning: 1, day: 2, night: 4 };
const RADIO_ROW = { MAPRADIO_POKEMON_CHANNEL: 1, MAPRADIO_OAKS_POKEMON_TALK: 1, MAPRADIO_POKEMON_MUSIC: 0, MAPRADIO_LUCKY_CHANNEL: 3 };
export function runUnovaSpecial(name, set, op = {}) {
	switch (name) {
		// --- menus of ours ---
		case 'UnovaPC': return menuUnderScript(() => { sfx('pc_on'); Object.assign(pcMenu, { open: true, side: 0, idx: 0 }); });
		case 'UnovaRadio': return menuUnderScript(() => { openRadio(); radioMenu.idx = RADIO_ROW[op.channel] ?? 0; });
		case 'UnovaDayCare': set(1); return menuUnderScript(openDaycare);   // (1: the man stays where he is)
		case 'UnovaCredits': return menuUnderScript(() => openCredits(optionsMenu));
		case 'UnovaTownMap': return tell(townMapText());
		// --- one of your team ---
		case 'UnovaNameRater': return nameRater();
		case 'UnovaMoveReminder': return moveReminder(set);
		case 'UnovaMoveDeleter': return moveDeleter();
		case 'UnovaMoveTutor': return unovaMoveTutor(op.move) || null;
		case 'UnovaShowMon': return showMon(set);
		case 'UnovaHiddenPower': return hiddenPower(set);
		case 'UnovaDVChecker': return dvChecker();
		case 'UnovaHaircut': return haircut(set);
		case 'UnovaStatExp': return statExp(op, set);
		case 'UnovaHasSpecies': set(party().some(m => !isEgg(m) && squash(m.speciesId) === squash(op.species)) ? 1 : 0); return null;
		case 'UnovaHappiness': {
			const m = party()[0];
			if (m) Story.setStrVarText(1, monCalled(m));
			set(m ? friendOf(m) : 0);
			return null;
		}
		case 'UnovaEvoAdvice': evoAdvice(set); return null;
		// --- the world ---
		case 'UnovaDexCount': {
			const n = Dex.counts();
			Story.setStrVarText(1, String(n.seen));
			Story.setStrVarText(2, String(n.caught));
			set(n.caught);
			return null;
		}
		case 'UnovaGrotto': grotto(op, set); return null;
		case 'UnovaGrottoTaken': grottoTaken(op); return null;
		case 'UnovaTime': set(PHASE_BIT[Clock.phase()] & op.mask ? 1 : 0); return null;
		case 'UnovaWeekday': set(new Date().getDay()); return null;
		case 'UnovaBadgeCount': set(unovaBadgeCount()); return null;
		case 'UnovaQuake': { const ms = Math.max(1, op.frames | 0) * 1000 / 60; startScreenShake(ms, 0, 2, 50); return specialWait(ms); }
		case 'UnovaCall': Story.setVar(CALL, !op.call || op.call === 'NONE' ? 0 : op.call); return null;
		case 'UnovaHallOfFame': return hallOfFame();
	}
	return undefined;
}
