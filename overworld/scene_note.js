// scene_note.js — when a half-done scene is written down, and what of it.
//
// EVERYTHING IS SAVED AS IT HAPPENS, A SCENE IS NOT. An item goes into the bag's own key the moment it is given, a flag into
// the story's; the script that did it lives only in memory. So a script that gives something, says so in a box and sets its
// "given" flag after the box gave it a second time to whoever closed the page at that box, and one that sets the flag first
// and gives after the box never gave it at all (hundreds of scripts, in every region: overworld/tests/scene_note_test.mjs).
//
// So the running script leaves a note (events.js Cutscene._mark, kept inside the story itself): before each thing that waits
// for the player or the clock, once something lasting has been done and as long as something lasting is still to come, where it
// stands is saved with the flags, and the next load goes on from there (ow_scenekeep.js). A scene that has done nothing yet
// plays again from its start, one that has nothing left to do is over: both as they always were.
import { SCENE_SET } from './crystal_scenes.js';

/** Ops the script may wait at, that is, where a page can be closed. */
export const STOPS = new Set(['say', 'msg', 'move', 'wait', 'emote', 'black', 'prompt', 'multichoice', 'menu', 'openmart', 'decormart',
	'special', 'slots', 'wildbattle', '__battle', '__wontext', '__outcometext', 'showobj', 'partner', 'flashlevel', 'rotatetiles']);
/** ...and those that are screens of their own, which may do their thing long before they hand back. */
export const SCREENS = new Set(['special', 'openmart', 'decormart', 'slots']);

const TEMP_FLAG = /^(FLAG_TEMP_|EVENT_TEMPORARY_)/;
export const isTempFlag = f => TEMP_FLAG.test(f);
/** The vars a script counts with, gone (or meaningless) once it is over. */
export const isScratchVar = v => /^VAR_(RESULT|0x8|TEMP_|LAST_|FACING)/.test(v) || !/^(VAR_|w[A-Z])/.test(v);

// Specials that only ask, count or show. Whatever is not known to be one of these is taken to leave something behind.
const LOOKS = new RegExp('^(' + [
	'(Script_)?(Is|Has|Should|Does|Count|Compare|Buffer)', 'Script_?Get', 'InitElevator', 'Get(?!MysteryGiftItem)', 'Check(?!PokeMail|MagikarpLength|ForLuckyNumberWinners)',
	'Draw', 'Show', 'Shake', '(Script_)?Fade', 'Play(?!ers)', 'Close', 'Remove(?!Money|Item)', 'Display', 'Print', 'Refresh', 'Animate', 'Disable',
	'SpawnCameraObject', 'OffsetCamera', 'QuestLog', 'DoPC', 'DoWatering', 'DoSealed', 'DoOrb', 'DoLottery', 'DoDome', 'Script_SetHelp', 'RestartMapMusic', 'WaitWeather',
	'SavePlayerParty$', 'LoadPlayerParty$', 'SetSeenMon$', 'PhoneHasContact$', 'StatExp', 'HiddenPower', 'DVChecker',
	'Unova(Time|Weekday|BadgeCount|LegendMet|LegendGone|Quake|RoomForMon|DexCount|Happiness|TownMap|PC|Radio|HasSpecies|EvoAdvice|Grotto)$',
	'DayOfWeek', 'HoneyReady', 'Restaurant(Variant|Setup|Couple)', 'MaidTarget', 'BattlegroundMsg', 'AddBattleTurns', 'PartyHas', 'RotomAppliance', 'DailyOutbreak',
	'LeadMonIsCute', 'PartyMaxRibbons', 'UnownFormsCount', 'RandomFossil', 'MarshBinoculars', 'NewsPressPick', 'MapChanged', 'LoadCounterpartMon', 'StartCatchTutorial',
].join('|') + ')');
// ...and those that heal, or note where you wake up: worth finishing, but to do again as often as you like
const CARES = /^(HealPlayerParty|HealParty|SetHealPoint|SetRespawn)/;
// ...and those that let the player choose, or leave it
const ASKS = /^(Script_)?(Choose|Select|Ask)|Menu$|Multichoice|PickMon|YesNo/;

const LASTING = new Set(['give', 'takeitem', 'givemon', 'giveegg', 'givemoney', 'removemoney', 'givecoins', 'takecoins', 'givedecor', 'finditem',
	'settrainerflag', 'cleartrainerflag', 'hideobj', 'showobj', 'partner', 'partnerleave', 'wildbattle', '__battle', 'trainerbattle', 'battle2']);
/** ...of which these only write out the ops of their battle (events.js __tb__), which come next. */
export const BATTLES_TO_COME = new Set(['trainerbattle', 'battle2']);
/** Ops whose work is in the story store (events.js looks whether it changed). */
export const STORY_OPS = new Set(['hideobj', 'showobj', 'setflag', 'clearflag', 'flagvar', 'setvar', 'addvar', 'subvar', 'copyvar']);

/** Has this op, once done, left something in the save? */
export function lasts(op) {
	switch (op.op) {
		case 'setflag': case 'clearflag': return !isTempFlag(op.flag || '');
		case 'setvar': case 'addvar': case 'subvar': return !isScratchVar(op.var || '');
		case 'copyvar': return !isScratchVar(op.dst || '');
		case 'flagvar': return !isScratchVar(op.store || 'VAR_RESULT');
		case 'special': return !LOOKS.test(op.name || '') && !CARES.test(op.name || '');
		default: return LASTING.has(op.op);
	}
}
// ...and is it something a scene still owes? (being healed, or taken somewhere, is too)
const owed = op => lasts(op) || op.op === 'warp' || op.op === 'warpxy' || op.op === 'warpcheck' || (op.op === 'special' && CARES.test(op.name || ''));
const chooses = op => op.op === 'prompt' || op.op === 'multichoice' || op.op === 'menu' || (op.op === 'special' && ASKS.test(op.name || ''));

const HIT = 2, FALLS = 1, ENDS = 0;   // something lasting comes / the ops run out / the script ends, and nothing lasting came
/**
 * Does the script still owe something from here? Where the player chooses, only what comes WHATEVER is chosen counts: a page
 * closed at "Would you like another?" is a "no", which is an ending the script has itself. Elsewhere one way that leads to
 * something is enough (nobody has seen yet which it will be).
 * `frames`: [{ ops, i, asCall }], innermost last.
 */
export function owesMore(program, stubs, frames) {
	const target = l => (Array.isArray(program[l]) ? program[l] : stubs?.[l]) || null;
	const asked = new Map();
	const asksIn = (ops, i) => ops.slice(i).some(chooses);
	function walk(ops, i, chosen, deep) {
		const key = i * 4 + (chosen ? 2 : 0) + (deep ? 1 : 0);
		let mine = asked.get(ops); if (!mine) asked.set(ops, mine = new Map());
		if (mine.has(key)) return mine.get(key);
		mine.set(key, null);   // (a way back to where we are adds nothing)
		const r = look(ops, i, chosen, deep); mine.set(key, r);
		return r;
	}
	const enter = (label, chosen, deep) => { const ops = target(label); return SCENE_SET[label] ? HIT : walk(ops, 0, chosen, deep); };
	function look(ops, i, chosen, deep) {
		for (; i < ops.length; i++) {
			const op = ops[i];
			if (chooses(op)) { chosen = true; continue; }
			if (owed(op)) return HIT;
			switch (op.op) {
				case 'end': return deep && program.__crystalEnd ? FALLS : ENDS;
				case 'return': return FALLS;
				case 'goto': if (target(op.label)) return enter(op.label, chosen, deep); break;
				case 'call': {
					if (!target(op.label)) break;
					const v = enter(op.label, chosen, true);
					if (v !== FALLS) return v;
					chosen = chosen || asksIn(target(op.label), 0);
					break;
				}
				case 'branch': {
					if (!target(op.label)) break;
					const rest = walk(ops, i + 1, chosen, deep);
					let there = enter(op.label, chosen, op.kind === 'call' ? true : deep);
					if (op.kind === 'call' && there === FALLS) there = rest;
					if (there == null || rest == null) return there == null ? rest : there;
					return chosen && op.cond?.var != null ? Math.min(there, rest) : Math.max(there, rest);
				}
				default:
			}
		}
		return FALLS;
	}
	let chosen = false;
	for (let k = frames.length - 1; k >= 0; k--) {
		const f = frames[k], v = walk(f.ops, f.i, chosen, k > 0);
		if (v === HIT) return true;
		if (v !== FALLS) {   // the script ended here: only what it interrupted goes on (callLabel)
			while (k >= 0 && !frames[k].asCall) k--;
			if (k < 0) return false;
		}
		chosen = chosen || asksIn(f.ops, f.i);
	}
	return false;
}

/** Where to take a scene up again that stops at the innermost frame's op: a question from the box that asks it. */
export function takeUpAt({ ops, i }) {
	const op = ops[i]?.op;
	if (op !== 'prompt' && op !== 'multichoice' && op !== 'menu') return i;
	let k = i - 1;
	while (k >= 0 && (ops[k].op === 'waitmsg' || ops[k].op === 'closemsg')) k--;
	return k >= 0 && (ops[k].op === 'msg' || ops[k].op === 'say') ? k : i;
}

/** The frames as a save can hold them: by label where the ops have one, spelled out where they do not. */
export function packFrames(program, stubs, frames) {
	return frames.map(({ ops, i, asCall }) => {
		const label = [program, stubs].map(p => Object.keys(p).find(l => p[l] === ops)).find(Boolean);
		const f = label && !label.startsWith('__') ? { label, i, n: ops.length, op: ops[i]?.op || null } : { ops, i, ...(label === '__tb__' && { tb: true }) };
		if (asCall) f.asCall = true;
		return f;
	});
}
/** ...and back. null: the script is no longer the one the note was taken of. */
export function unpackFrames(program, stubs, packed) {
	const out = [];
	for (const f of Array.isArray(packed) ? packed : []) {
		const ops = f.label ? (Array.isArray(program[f.label]) ? program[f.label] : stubs[f.label]) : f.ops;
		if (!Array.isArray(ops) || !(f.i >= 0) || (f.label && (ops.length !== f.n || (ops[f.i]?.op || null) !== f.op))) return null;
		if (f.tb) program.__tb__ = ops;   // (a battle in it looks for its own rest there: ow_story.js strainerContinuation)
		out.push({ ops, i: f.i, ...(f.asCall && { asCall: true }) });
	}
	return out.length ? out : null;
}
