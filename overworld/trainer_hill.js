// trainer_hill.js — TRAINER HILL's entrance (Route 111), as the original has it.
//
// Its scripts all arrived, minus the Hill's own commands (`trainerhill_start`, `trainerhill_getstatus`...), so the whole
// building was switched off: you walked past the attendant, the Time Board was dark, the lift let you out behind the
// counter without a word, and losing upstairs left you standing on the floor you lost on. Here each command is put back
// where the original gives it. The climb itself, its guards and its prizes are ow_minigames.js's.
import * as Story from './events.js';
import { cutscene, dialog, world } from './ow_core.js';
import { hillBestTimes, hillTimeStr, HILL_MODES, startHillRun } from './ow_minigames.js';
import { S } from './ow_state.js';

const E = 'TrainerHill_Entrance_EventScript_';
/** The Hill's scenes that play (the rest of the building's are ow_minigames.js's own). */
export const HILL_SCENES = new Set([E + 'EntryTrigger', E + 'ExitChallenge', E + 'ExitElevator', 'TrainerHill_Elevator_EventScript_EnterElevator']);

const cmd = fn => ({ op: 'special', name: 'TrainerHill', fn });
const MAP = 'TrainerHill_Entrance_';
/** One label with commands laid back in: [what comes after it, the command], each before the first op that `at` accepts. */
function lay(scripts, label, ...puts) {
	if (!Array.isArray(scripts[label])) return;
	const ops = [...scripts[label]];
	for (const [at, ...add] of puts) { const i = ops.findIndex(at); if (i >= 0) ops.splice(i, 0, ...add); }
	scripts[label] = ops;
}
const to = tail => o => o.op === 'branch' && o.label === E + tail;
const ends = o => o.op === 'end';
export function withHill(stem, scripts) {
	if (stem !== 'TrainerHill_Entrance') return scripts;
	lay(scripts, MAP + 'OnTransition', [ends, cmd('arrive'), { op: 'getplayerxy', x: 'VAR_TEMP_D', y: 'VAR_RESULT' },
		{ op: 'branch', kind: 'call', cond: { var: 'VAR_TEMP_D', cmp: 'eq', value: 17 }, label: E + 'OpenCounterDoor' }]);
	lay(scripts, E + 'ExitChallenge', [to('ExitChallengeLost'), cmd('getstatus')]);
	lay(scripts, E + 'EntryTrigger', [to('SaveGame'), cmd('getsaved')], [to('AllFloorsUsed'), cmd('allfloorsused')]);
	lay(scripts, E + 'ChooseChallenge', [o => o.op === 'setvar' && o.var === 'VAR_TRAINER_HILL_IS_ACTIVE', cmd('setmode')], [o => o.op === 'release', cmd('start')]);
	// (its last line runs on into the next label, which the importer cut)
	const last = scripts[E + 'AllFloorsUsed'];
	if (Array.isArray(last) && last.at(-1)?.op !== 'goto') scripts[E + 'AllFloorsUsed'] = [...last, { op: 'goto', label: E + 'AskChallengeTrainers' }];
	// The Hill has always been open to everybody here, League or no League: nobody says it is still being got ready.
	const open = l => { if (Array.isArray(scripts[E + l])) scripts[E + l] = scripts[E + l].filter(o => !(o.op === 'branch' && o.cond?.flag === 'FLAG_SYS_GAME_CLEAR')); };
	['EntryTrigger', 'Man', 'Girl'].forEach(open);
	return scripts;
}

let mode = 0;
const tell = text => { dialog.open(text, () => cutscene.resume()); return 'wait'; };
/** null: done, nothing to wait for. undefined: not the Hill's. */
export function runHillSpecial(name, set, op) {
	if (name === 'ShowTrainerHillRecords' && world.current?.name === 'TrainerHill_Entrance') {
		const best = hillBestTimes();
		return tell(`TRAINER HILL TIME BOARD\n\n${HILL_MODES.map((m, i) => `${m}: ${best[i] ? hillTimeStr(best[i]) : '-:--'}`).join('\n')}`);
	}
	if (name !== 'TrainerHill') return undefined;
	switch (op?.fn) {
		case 'arrive': if (!S.hillRun) Story.setVar('VAR_TRAINER_HILL_IS_ACTIVE', 0); break;   // (no climb under way: the attendant stops you again)
		case 'getstatus': set(S.hillLost ? 0 : 2); S.hillLost = false; break;
		case 'getsaved': case 'allfloorsused': set(1); break;   // (the game saves itself; every floor has its guards)
		case 'setmode': mode = Story.getVar('VAR_RESULT'); break;
		case 'start': startHillRun(mode); break;
		default: break;
	}
	return null;
}
