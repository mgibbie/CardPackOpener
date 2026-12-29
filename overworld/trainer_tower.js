// trainer_tower.js — SEVEN ISLAND's TRAINER TOWER: eight floors against the clock, in four ways of fighting.
//
// The importer had dropped every command of the Tower's own, so the reception let you walk past, no floor had anybody on
// it and the owner on the roof had nothing to give. `python tools/import_trainer_tower.py` reads the scripts and the
// teams again (trainer_tower_data.json); this is what those commands do (pokefirered/src/trainer_tower.c).
//
// Kept on the save: the climb under way (`run`), and for each way of fighting your best time and whether its prize is
// yours. The clock runs only while you are inside the Tower with the game open, and stops when you speak to the owner.
import * as Bag from './bag.js';
import { buildMon, statsFor } from './battle.js';
import * as Story from './events.js';
import { Journal } from './journal.js';
import { battle, cutscene, dialog, world } from './ow_core.js';
import { S } from './ow_state.js';
import { saveParty } from './party.js';
import * as Dex from './pokedex.js';
import { safeLoad, safeSave } from './safestore.js';

let DATA = null;
export async function loadTrainerTower(getJSON) { DATA = await getJSON('trainer_tower_data.json').catch(() => null); }

// (ON_LOAD opens the counter for whoever steps out of the lift, but runs before ON_TRANSITION has seen where they stand)
const LIFT_DOOR = { TrainerTower_Lobby_OnTransition: [{ op: 'getplayerxy', x: 'VAR_TEMP_D', y: 'VAR_RESULT' },
	{ op: 'branch', kind: 'call', cond: { var: 'VAR_TEMP_D', cmp: 'eq', value: 17 }, label: 'TrainerTower_Lobby_OpenCounterBarrier' }, { op: 'end' }] };
const FLOOR = /^TrainerTower_(\d)F$/;
export const inTower = (name = world.current?.name) => /^TrainerTower_/.test(name || '');
/** The scripts of a Tower map as the original has them. */
export function towerPatches(stem) {
	if (!DATA || !inTower(stem)) return {};
	return stem === 'TrainerTower_Lobby' ? { ...DATA.lobby, ...LIFT_DOOR } : FLOOR.test(stem) ? DATA.floor : stem === 'TrainerTower_Roof' ? DATA.roof : {};
}

// ---------- the climb ----------
const KEY = 'magepunk_trainertower_v1', MODES = ['SINGLE', 'DOUBLE', 'KNOCKOUT', 'MIXED'];
const [SINGLE, DOUBLE, KNOCKOUT] = [0, 1, 2], LONGEST = 60 * 60 * 1000 - 10;   // (59:59.99, as the original's clock)
let mem = null;
/** { run: null | { mode, cleared, ms, lost, owner, checked }, best: [ms|null x4], prize: [bool x4] } */
export function tower() {
	if (mem) return mem;
	const s = safeLoad(KEY, null) || {};
	return mem = { run: s.run || null, best: [0, 1, 2, 3].map(i => s.best?.[i] ?? null), prize: [0, 1, 2, 3].map(i => !!s.prize?.[i]) };
}
const save = () => safeSave(KEY, tower());
const floorsOf = run => DATA?.teams?.[run.mode] || [];
const floorHere = () => { const m = FLOOR.exec(world.current?.name || ''); return m ? m[1] - 1 : -1; };
const teamHere = () => { const run = tower().run; return run ? floorsOf(run)[floorHere()] || null : null; };
/** "3 min. 07.25 sec." is said in three pieces. */
export const clockParts = ms => [Math.floor(ms / 60000), Math.floor(ms / 1000) % 60, Math.floor(ms / 10) % 100].map((n, i) => i ? String(n).padStart(2, '0') : String(n));
const clock = ms => { const [m, s, c] = clockParts(ms); return `${m}:${s}.${c}`; };

let last = 0, saved = 0;
/** Every frame. A frame that took long (the tab was away) counts as a quarter of a second at most. */
export function towerTick(now) {
	const dt = Math.min(250, Math.max(0, now - last)); last = now;
	const run = tower().run;
	if (!run) return;
	if (!inTower()) { tower().run = null; save(); return; }   // walked, flew or roped out: that climb is over
	if (run.owner || run.lost) return;
	run.ms = Math.min(LONGEST, run.ms + dt);
	if (now - saved > 1000 || now < saved) { saved = now; save(); }
}

// ---------- who stands where ----------
// (the four people of a floor are nobody until ON_TRANSITION dresses them: OBJ_EVENT_GFX_VAR_0..3)
const WHO = { [SINGLE]: [1], [DOUBLE]: [0, 3], [KNOCKOUT]: [2, 0, 1] };
function setUpFloor() {
	const run = tower().run, team = teamHere();
	if (!run || !team) return -1;   // (nobody: the floor's script hides all four)
	const kind = ['SINGLES', 'DOUBLES', 'KNOCKOUT'][team.type], n = floorHere() + 1;
	S.pendingLayout = `LAYOUT_TRAINER_TOWER_${n}F${kind === 'SINGLES' ? '' : '_' + kind}`;
	WHO[team.type].forEach((v, i) => Story.setVar('VAR_OBJ_GFX_ID_' + v, 'OBJ_EVENT_GFX_' + team.trainers[i].gfx));
	return team.type;
}

// ---------- what they say ----------
// one voice for each class: [before, beaten, afterwards], and for a pair the second one's own [before, afterwards]
export const LINES = {
	'SAILOR': ['Eight floors and not one porthole!\nI have to fight SOMETHING.', 'Man overboard!', 'You climb like you were born\nin the rigging.'],
	'BUG CATCHER': ['My net does not reach the roof.\nMy bugs do!', 'Squashed!', 'Do you think there are bugs\non the roof? I have to know.'],
	'JUGGLER': ['One clock, two of us, three POKé BALLs.\nWatch closely!', 'I dropped them all!', 'The clock is the one thing\nI never could keep in the air.'],
	'YOUNGSTER': ['I ran up here without stopping!\nLet me... just... breathe. Go!', 'I should have taken a breather!', 'Take the stairs two at a time.\nThat is the whole secret.'],
	'CAMPER': ['I pitched my tent on this floor.\nYou are standing in my kitchen!', 'My tent fell down!', 'Mind the tent pegs on your way up.'],
	'SWIMMER': ['No water anywhere in this tower,\nso I am training my lungs. Ready?', 'I am out of breath!', 'I could swim home faster\nthan I could take those stairs.'],
	'BURGLAR': ['I came for the prize upstairs.\nThe front door was too easy!', 'Caught in the act!', 'I will take the stairs down.\nQuietly.'],
	'POKéMON BREEDER': ['I raised these two on a schedule.\nBattle practice is right now!', 'Nap time, everyone!', 'Yours look well cared for.\nThat is why you won.'],
	'CRUSH GIRL': ['No bell and no rounds.\nWe stop when somebody drops!', 'That was me. I dropped.', 'I am going to train on the stairs\nuntil you come back.'],
	'BLACK BELT': ['The mind climbs first.\nThe fists follow. HAH!', 'My mind tripped!', 'One hundred push-ups a floor.\nIt was not enough.'],
	'BIKER': ['They made me leave my bike outside.\nI have been in a mood ever since!', 'Flat tyre!', 'If they let me ride up,\nI would hold the record.'],
	'CUE BALL': ['See my face in this? No?\nI polished it for nothing, then!', 'Rubbed out!', 'Go on. Before the shine\ngoes to your head.'],
	'HIKER': ['Call these stairs?\nI had a mountain for breakfast!', 'Rock slide!', 'A tower is a mountain\nwith no view until the end.'],
	'PICNICKER': ['I packed lunch for the roof.\nYou are not getting there first!', 'I sat on the sandwiches!', 'Have an apple. You will want it\naround the seventh floor.'],
	'AROMA LADY': ['Breathe in. Calm, is it not?\nThat is when people make mistakes.', 'The scent has gone sour!', 'Lavender for a loss,\nand mint for the climb.'],
	'COOLTRAINER': ['I know your team\'s weak spot already.\nDo you know mine?', 'You knew it!', 'Nothing up here beats\na plan that survives floor three.'],
	'FISHERMAN': ['I have waited hours for a bite.\nAnd here you are!', 'The one that got away!', 'Patience does not help\nagainst a clock, does it?'],
	'GENTLEMAN': ['One ought never to hurry.\nI shall see that you do not!', 'Most brisk of you!', 'The owner is an old friend.\nDo wipe your feet upstairs.'],
	'BEAUTY': ['You ran all this way to see me?\nOh. You are after the record.', 'My hair!', 'Fix your collar\nbefore you meet the owner.'],
	'LASS': ['I told my friends I would stop\neveryone today. Everyone!', 'Do not tell my friends!', 'I will say it was a draw.\nYou will not mind?'],
	'ENGINEER': ['I timed the lift, the stairs and you.\nYou are the slow part!', 'A fault in the works!', 'Shave the corners on the stairs.\nThat is worth four seconds.'],
	'ROCKER': ['This floor has the best echo\nin the SEVII ISLANDS! ONE, TWO...', 'Unplugged!', 'No encore. You have\na clock to catch.'],
	'SCIENTIST': ['My figures say you lose here.\nLet us run the experiment!', 'An outlier!', 'I shall want your times.\nFor science.'],
	'TUBER': ['I float, you sink!\nThat is how it goes!', 'Pssshhh...', 'Can you blow my ring up again?\nI am all out of puff.'],
	'LADY': ['I do not take stairs.\nI had myself carried up here.', 'How very rude!', 'Someone will see you upstairs.\nOh, there is no one. Pity.'],
	'POKéMON RANGER': ['Nobody has gone missing on my floor.\nYou would be the first!', 'I have lost the trail!', 'All clear upstairs.\nKeep to the left on the landing.'],
	'PSYCHIC': ['You will turn left, then lose.\nI have seen it.', 'I had it upside down!', 'I see... a roof. And after it,\nmore stairs. Down.'],
	'SUPER NERD': ['I have beaten this floor\'s record.\nOn paper. Many times!', 'The paper never said that!', 'I am going to need\nmore paper.'],
	'TWINS': ['We counted every step!', 'We lost count!', 'It is a hundred and twelve.', 'And we counted you, too!', 'A hundred and thirteen!'],
	'CRUSH KIN': ['Family training, floor by floor!', 'The family is down!', 'Next time we stretch first.', 'Do not go easy on us!', 'I SAID we should stretch.'],
	'COOL COUPLE': ['We never argue in a battle.', 'We are going to argue about this!', 'That was your idea.', 'Only before it, and afterwards!', 'It was not!'],
	'YOUNG COUPLE': ['This is our third date!', 'This was meant to be romantic!', 'Shall we try the beach next time?', 'It is the only place\nthat was open!', 'I liked it here. Really!'],
	'SIS & BRO': ['Whoever loses carries the towels!', 'We both carry the towels!', 'It is a long way down\nwith wet towels.', 'So we are not going to lose!', 'You take the big one.'],
};
const lineFor = (t, second, kind) => { const l = LINES[t.cls] || LINES.COOLTRAINER; return second && l[3] ? l[kind === 5 ? 4 : 3] : l[kind === 5 ? 2 : 0]; };

// ---------- their teams ----------
const giftMoves = ids => ids.map(id => battle.data.moves[id] && { id, name: battle.data.moves[id].name, pp: battle.data.moves[id].pp, maxPp: battle.data.moves[id].pp }).filter(Boolean);
/** One of theirs, at the level of your strongest, with the nature, EVs, moves and held item it has in the original. */
export function towerMon(e, level) {
	const mon = buildMon(e.s, level, battle.data);
	if (!mon) return null;
	mon.ivs = Object.fromEntries(['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map(k => [k, e.iv]));
	mon.nature = e.nature;
	mon.evs = { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0, ...e.ev };
	const abs = battle.data.abilities?.[e.s] || [];
	if (abs.length) mon.ability = abs[e.slot] || abs[0];
	mon.stats = statsFor(battle.data.species[e.s], mon.ivs, mon.level, mon);
	mon.maxHP = mon.curHP = mon.stats.hp;
	const moves = giftMoves(e.moves);
	if (moves.length) mon.moves = moves;
	if (e.item && Bag.ITEMS[e.item]) mon.heldItem = e.item;   // (three berries of the original are not in this game)
	return mon;
}
const VARS = ['VAR_TEMP_1', 'VAR_TEMP_2', 'VAR_TEMP_3', 'VAR_TEMP_E', 'VAR_TEMP_F'];
function fight() {
	const team = teamHere(), level = Math.max(1, ...(S.party || []).filter(m => !m.isEgg && !m.egg).map(m => m.level || 1));
	const them = !team ? [] : team.type === DOUBLE ? team.trainers : [team.trainers[team.type === KNOCKOUT ? Story.getVar('VAR_TEMP_1') : 0]].filter(Boolean);
	const foes = them.flatMap(t => t.mons.map(e => towerMon(e, level))).filter(Boolean);
	if (!foes.length) { Story.setVar('VAR_RESULT', 1); return undefined; }   // (nobody could be built: never leave you stuck)
	foes.forEach(m => Dex.markSeen(m.speciesId));
	const info = { displayName: `${them[0].cls} ${them[0].name}`, defeatText: (LINES[them[0].cls] || LINES.COOLTRAINER)[1], money: 0, noExp: true, double: team.type === DOUBLE };
	// (where the script stands and what it was counting: a reload in the middle of the battle picks both up again)
	battle.endSpec = { kind: 'tower', map: world.current.name, frames: cutscene.bookmark(1), vars: Object.fromEntries(VARS.filter(v => Story.hasVar(v)).map(v => [v, Story.getVar(v)])) };
	battle.startTrainer(S.party, foes, info, result => { towerOutcome(result); cutscene.resume(); });
	return 'wait';
}
const B_WON = 1, B_LOST = 2;
/** The battle's answer to the script, which itself sees to a loss (your party healed, and back to the lobby). */
export function towerOutcome(result) {
	const won = result === 'victory';
	Story.setVar('VAR_RESULT', won ? B_WON : B_LOST);
	S.lastBattleOutcome = won ? B_WON : B_LOST;
	saveParty(S.party);
}

// ---------- the commands ----------
const tell = text => { dialog.open(text, () => cutscene.resume()); return 'wait'; };
export function recordsBoard() {
	const t = tower();
	return `TRAINER TOWER TIME BOARD\n\n${MODES.map((m, i) => `${m}: ${t.best[i] == null ? '--:--.--' : clock(t.best[i])}`).join('\n')}`;
}
/** null: done, nothing to wait for. undefined: not the Tower's. */
export function runTowerSpecial(name, set, op) {
	if (name === 'ShowBattleRecords' && world.current?.name === 'TrainerTower_Lobby') return tell(recordsBoard());
	if (name !== 'TrainerTower') return undefined;
	const t = tower(), run = t.run, val = v => typeof v === 'string' ? Story.getVar(v) : v | 0;
	switch (op?.fn) {
		case 'initfloor': {
			if (run && floorHere() >= floorsOf(run).length) { S.pendingLayout = 'LAYOUT_TRAINER_TOWER_ROOF'; set(3); break; }
			const kind = setUpFloor(); set(kind < 0 ? 3 : kind); break;
		}
		case 'startchallenge': t.run = { mode: Math.min(3, Story.getVar('VAR_0x8005')), cleared: 0, ms: 0, lost: false, owner: false, checked: false }; save(); break;
		case 'getchallengestatus': if (run?.lost) { t.run = null; save(); set(0); } else set(2); break;
		case 'getbeatchallenge': set(run?.owner ? 1 : 0); break;
		case 'getnumfloors': set(0); break;    // (every floor has someone on it)
		case 'shouldexit': set(run ? 0 : 1); break;   // (a floor with no climb under way: back to the lobby)
		case 'isfloorcleared': set(run && floorHere() === run.cleared ? 0 : 1); break;
		case 'getchallengetype': set(teamHere()?.type ?? 0); break;
		case 'checkdoubles': set((S.party || []).filter(m => m.curHP > 0 && !m.isEgg && !m.egg).length >= 2 ? 0 : 1); break;
		case 'getspeech': {
			// (a pair's second speaker is asked for with no arguments: the two variables say who and when)
			const team = teamHere(), a = op.a || [], kind = val(a.length ? a[0] : 'VAR_0x8005'), who = val(a.length > 1 ? a[1] : 'VAR_0x8006');
			const tr = team && (team.trainers[who] || team.trainers[0]);
			S.mapStrings.gStringVar4 = tr ? lineFor(tr, team.type === DOUBLE && who === 1, kind) : '...';
			break;
		}
		case 'dobattle': return fight();
		case 'clearedfloor':
			if (run && floorHere() === run.cleared) { run.cleared++; save(); }
			Story.setVar('VAR_TEMP_E', 1); Story.setVar('VAR_TEMP_F', 1);   // (nobody on this floor asks again)
			break;
		case 'setlost': if (run) { run.lost = true; save(); } break;
		case 'getownerstate': {
			if (!run) { set(2); break; }
			set(!run.owner ? 0 : t.prize[run.mode] && run.checked ? 2 : 1);
			if (!run.owner) { run.owner = true; save(); Journal.add(`Climbed the Trainer Tower (${MODES[run.mode]}) in ${clock(run.ms)}!`); }
			break;
		}
		case 'giveprize': {
			if (!run || t.prize[run.mode]) { set(2); break; }
			const id = floorsOf(run)[0]?.prize;
			if (!id || !Bag.ITEMS[id]) { set(2); break; }
			Bag.addItem(id, 1); t.prize[run.mode] = true; save();
			Story.setStrVarText(2, Bag.nameOf(id)); set(0); break;
		}
		case 'checkfinaltime':
			if (!run || run.checked) { set(2); break; }
			run.checked = true;
			if (t.best[run.mode] == null || run.ms < t.best[run.mode]) { t.best[run.mode] = run.ms; set(0); } else set(1);
			save(); break;
		case 'gettime': clockParts(run ? run.ms : 0).forEach((s, i) => Story.setStrVarText(i + 1, s)); break;
		default: break;   // resumetimer, encountermusic: the clock looks after itself, and the floor keeps its own music
	}
	return null;
}
