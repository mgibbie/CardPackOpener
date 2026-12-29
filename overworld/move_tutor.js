// move_tutor.js — the move tutors teach: FireRed/Emerald `special
// ChooseMonForMoveTutor`, Crystal `special MoveTutor` (Goldenrod City).
//
// 2026-10-05, Instinct: the Cinnabar Metronome tutor did nothing. Its map
// script jumps into pokefirered's shared move_tutors.inc, whose six goto-only
// tutors were never brought over (restored now through missing_labels_data.json),
// and every tutor — the ones that WERE present too — teaches through
// `special ChooseMonForMoveTutor`, which the engine never implemented, so no
// tutor could teach anything.
//
// The script sets VAR_0x8005 to the MOVETUTOR_* constant (left as its name, or
// its FireRed number), shows "Which POKeMON?", and calls this. We open a party
// pick (ABLE / NOT ABLE / LEARNED, like the party screen), then — at four moves —
// which move to forget, and answer VAR_RESULT = TRUE when a move was taught,
// FALSE when the player backed out; the script sets the one-use FLAG_TUTOR_*.
import { startChoice, MULTI_B_PRESSED } from './choice.js';
import * as Story from './events.js';
import { battle, cutscene, dialog } from './ow_core.js';
import { canLearn } from './ow_menukeys.js';
import { openPartyPick } from './ow_partypick.js';
import { S } from './ow_state.js';
import { saveParty } from './party.js';

// pokefirered include/constants/moves.h MOVETUTOR_* order
const FRLG_TUTORS = ['megapunch', 'swordsdance', 'megakick', 'bodyslam', 'doubleedge', 'counter', 'seismictoss', 'mimic',
	'metronome', 'softboiled', 'dreameater', 'thunderwave', 'explosion', 'rockslide', 'substitute', 'frenzyplant', 'blastburn', 'hydrocannon'];

// VAR_0x8005 -> a move id: FireRed 'MOVETUTOR_SOFT_BOILED' or 9 -> 'softboiled';
// Emerald 'TUTOR_MOVE_FURY_CUTTER' -> 'furycutter' (the same special); SINNOH's tutors name the move itself, 'MOVE_AIR_CUTTER'
export function tutorMove(v) {
	if (typeof v === 'number' || /^\d+$/.test(String(v))) return FRLG_TUTORS[+v] || null;
	const m = /^(?:MOVE_?TUTOR|TUTOR_MOVE|MOVE)_(.+)$/.exec(String(v || ''));
	return m ? m[1].toLowerCase().replace(/_/g, '') : null;
}

// FireRed/Emerald answer TRUE when a move was taught; Crystal's `special MoveTutor`
// answers FALSE when taught and -1 when the player backed out (move_tutor.asm)
const FRLG_RESULT = ok => (ok ? 1 : 0);
const CRYSTAL_RESULT = ok => (ok ? 0 : -1);
let result = FRLG_RESULT;
function finish(ok) {
	Story.setVar('VAR_RESULT', result(ok));
	cutscene.resume();
}

export function chooseMonForMoveTutor() {
	result = FRLG_RESULT;
	const mid = tutorMove(Story.getVar('VAR_0x8005'));
	const party = S.party || [];
	if (!mid || !battle.data?.moves?.[mid] || !party.length) { Story.setVar('VAR_RESULT', 0); return; }
	pickMon(mid);
	return 'wait';
}

// Crystal: the Goldenrod City tutor (Wednesdays and Saturdays, after the Elite
// Four, 4000 coins) does `setval MOVETUTOR_*` then `special MoveTutor`; the move is
// in the SCRIPT VAR (VAR_RESULT here). pokecrystal constants/script_constants.asm.
const CRYSTAL_TUTORS = [null, 'flamethrower', 'thunderbolt', 'icebeam'];
export function crystalMoveTutor() {
	result = CRYSTAL_RESULT;
	const mid = CRYSTAL_TUTORS[+Story.getVar('VAR_RESULT')] || null;
	const party = S.party || [];
	if (!mid || !battle.data?.moves?.[mid] || !party.length) { Story.setVar('VAR_RESULT', -1); return; }
	pickMon(mid);
	return 'wait';
}

// UNOVA's (DRIFTVEIL): the script names the move, and is told 0 taught, 1 not
export function unovaMoveTutor(move) {
	result = ok => (ok ? 0 : 1);
	const mid = tutorMove(move);
	if (!mid || !battle.data?.moves?.[mid] || !(S.party || []).length) { Story.setVar('VAR_RESULT', 1); return; }
	pickMon(mid);
	return 'wait';
}

function pickMon(mid, idx = 0) {
	const info = battle.data.moves[mid];
	openPartyPick({
		title: `TEACH ${info.name.toUpperCase()}`, prompt: 'To which POKeMON?   Z chooses  -  X cancels', list: 'MOVE_TUTOR', idx,
		note: m => m.moves.some(x => x.id === mid) ? 'LEARNED' : canLearn(m, mid) ? 'ABLE' : 'NOT ABLE',
		onPick: i => {
			if (i < 0) return finish(false);
			const mon = S.party[i], name = mon.nickname || mon.name, again = () => pickMon(mid, i);
			if (mon.moves.some(x => x.id === mid)) return dialog.open(`${name} already knows ${info.name}.`, again);
			if (!canLearn(mon, mid)) return dialog.open(`${name} can't learn ${info.name}.`, again);
			teachMove(mon, mid, () => finish(true), again);
		},
	});
}

/** `mon` learns a move, forgetting one of four for it: `done()` once it knows it, `back()` when you keep the four. */
export function teachMove(mon, mid, done, back) {
	const info = battle.data.moves[mid], name = mon.nickname || mon.name;
	const learnt = { id: mid, name: info.name, pp: info.pp, maxPp: info.pp };
	if (mon.moves.length < 4) {
		mon.moves.push(learnt);
		saveParty(S.party);
		return dialog.open(`${name} learned ${info.name}!`, done);
	}
	return startChoice({
		options: [...mon.moves.map(x => x.name), 'STOP LEARNING'], ignoreB: false, list: 'MOVE_TUTOR_FORGET',
		promptText: `${name} already knows four moves. Forget which move for ${info.name}?`,
		onPick: j => {
			if (j === MULTI_B_PRESSED || j >= mon.moves.length) return dialog.open(`${name} did not learn ${info.name}.`, back);
			const old = mon.moves[j];
			mon.moves[j] = learnt;
			saveParty(S.party);
			dialog.open(`1, 2, and... Poof!\n${name} forgot ${old.name}.\nAnd...\n${name} learned ${info.name}!`, done);
		},
	});
}
