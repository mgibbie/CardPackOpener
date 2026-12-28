// ow_frontier_town.js — the Battle Frontier outside its seven halls, for HOENN and SINNOH alike: the Exchange Service
// Corner, the lounges (the IV rater, the maniac, the gambler, the nature girl, the two move tutors), the Ranking Hall
// and SCOTT's house. The halls themselves are ow_frontier.js.
//
// The scripts are the maps' own. withFrontier() mends what the import lost in them, and runFrontierSpecial() is the
// functions they call (Emerald's src/field_specials.c), none of which the game had: nothing could be bought, no move
// taught and no record read. Battle Points are one purse (frontier.js), whichever region you are in.
import { MULTI_B_PRESSED, startChoice } from './choice.js';
import * as Story from './events.js';
import * as Frontier from './frontier.js';
import { tutorMove } from './move_tutor.js';
import { battle, cutscene, dialog, world } from './ow_core.js';
import { S } from './ow_state.js';
import { DECOR_MAX, decorId, decorOwned } from './hoenn_decor.js';

const inSinnoh = () => /^MAP_SINNOH_/.test(world.current?.map?.id || '');
const onFrontier = () => /^MAP_(SINNOH_)?BATTLE_FRONTIER_/.test(world.current?.map?.id || '');
const nameOf = m => (m.isEgg || m.egg) ? 'EGG' : m.nickname || m.name;
/** A Frontier var's name in the region you are in. */
const regional = name => inSinnoh() ? name.replace('VAR_', 'VAR_SINNOH_') : name;
/** One of the map's own texts, by the end of its name; the script goes on when it is closed. */
function say(room, tail) {
	const text = S.mapStrings?.[`${inSinnoh() ? 'Sn_' : ''}BattleFrontier_${room}_Text_${tail}`] || S.mapStrings?.[`BattleFrontier_${room}_Text_${tail}`];
	return text ? tell(Story.normalizeText(text)) : undefined;
}
const tell = text => { dialog.open(text, () => cutscene.resume()); return 'wait'; };

// ---------- the scripts ----------
// names the scripts use and nothing defines (`.set` lines in Emerald's map files and its constants)
const NUMBERS = { BET_AMOUNT_5: 5, BET_AMOUNT_10: 10, BET_AMOUNT_15: 15, '(BET_AMOUNT_5 * 2)': 10, '(BET_AMOUNT_10 * 2)': 20, '(BET_AMOUNT_15 * 2)': 30,
	FRONTIER_GAMBLER_WAITING: 0, FRONTIER_GAMBLER_LOST: 3, STAT_HP: 0, STAT_ATK: 1, STAT_DEF: 2, EXCHANGE_CORNER_HOLD_ITEM_CLERK: 3 };
// the prizes SINNOH's clerks sell: every one of their labels came through as a bare jump, with no prize and no price
const doll = s => 'DECOR_' + s + '_DOLL';
const PRIZES = {
	Decor1: { KissPoster: ['DECOR_KISS_POSTER', 16], KissCushion: ['DECOR_KISS_CUSHION', 32], SmoochumDoll: [doll('SMOOCHUM'), 32], TogepiDoll: [doll('TOGEPI'), 48], MeowthDoll: [doll('MEOWTH'), 48],
		ClefairyDoll: [doll('CLEFAIRY'), 48], DittoDoll: [doll('DITTO'), 48], CyndaquilDoll: [doll('CYNDAQUIL'), 80], ChikoritaDoll: [doll('CHIKORITA'), 80], TotodileDoll: [doll('TOTODILE'), 80] },
	Decor2: { LaprasDoll: [doll('LAPRAS'), 128], SnorlaxDoll: [doll('SNORLAX'), 128], VenusaurDoll: [doll('VENUSAUR'), 256], CharizardDoll: [doll('CHARIZARD'), 256], BlastoiseDoll: [doll('BLASTOISE'), 256] },
	Vitamin: { Protein: ['ITEM_PROTEIN', 1], Calcium: ['ITEM_CALCIUM', 1], Iron: ['ITEM_IRON', 1], Zinc: ['ITEM_ZINC', 1], Carbos: ['ITEM_CARBOS', 1], HPUp: ['ITEM_HP_UP', 1] },
	HoldItem: { Leftovers: ['ITEM_LEFTOVERS', 48], WhiteHerb: ['ITEM_WHITE_HERB', 48], QuickClaw: ['ITEM_QUICK_CLAW', 48], MentalHerb: ['ITEM_MENTAL_HERB', 48], Brightpowder: ['ITEM_BRIGHT_POWDER', 64],
		ChoiceBand: ['ITEM_CHOICE_BAND', 64], KingsRock: ['ITEM_KINGS_ROCK', 64], FocusBand: ['ITEM_FOCUS_BAND', 64], ScopeLens: ['ITEM_SCOPE_LENS', 64] },
};
const OWNED_TEXT = 'BattleFrontier_ExchangeServiceCorner_Text_AlreadyOwnDecor';
export const frontierStrings = stem => /^(Sinnoh)?BattleFrontier_ExchangeServiceCorner$/.test(stem) ? { [OWNED_TEXT]: 'Oh, but you have so many of these!\nPlease choose something else.' } : {};

const fns = ops => ops.filter(o => o.op === 'special').map(o => o.name);
/** The scripts of map `stem`, mended where it is one of the Frontier's. */
export function withFrontier(stem, labels) {
	if (!/^(Sinnoh)?BattleFrontier_/.test(stem || '')) return labels;
	syncSymbolFlags();
	const out = { ...labels }, P = /^Sinnoh/.test(stem) ? 'Sn_' : '', at = tail => `${P}${stem.replace(/^Sinnoh/, '')}_EventScript_${tail}`;
	for (const [k, ops] of Object.entries(labels)) if (/BattleFrontier_/.test(k) && Array.isArray(ops)) {
		const was = JSON.stringify(ops), now = was.replace(/"((?:BET_AMOUNT|FRONTIER_GAMBLER|STAT|EXCHANGE_CORNER)_\w+|\(BET_AMOUNT_\d+ \* 2\))"/g, (all, n) => n in NUMBERS ? NUMBERS[n] : all);
		if (now !== was) out[k] = JSON.parse(now);
	}
	const mend = (tail, fn) => { if (Array.isArray(out[at(tail)])) out[at(tail)] = fn(out[at(tail)]); };
	const before = (ops, test, ...add) => { const i = ops.findIndex(test); return i < 0 ? ops : [...ops.slice(0, i), ...add, ...ops.slice(i)]; };
	const special = name => ({ op: 'special', name });

	if (/ExchangeServiceCorner$/.test(stem)) {
		for (const [kind, prizes] of Object.entries(PRIZES)) {
			// (SINNOH's "Is that correct?" keeps its label without the Sn_)
			for (const [tail, [prize, price]] of Object.entries(prizes)) mend(tail, ops => ops.length > 1 ? ops
				: [{ op: 'setvar', var: 'VAR_0x8009', value: prize }, { op: 'setvar', var: 'VAR_0x8008', value: price }, { op: 'goto', label: 'BattleFrontier_ExchangeServiceCorner_EventScript_Purchase' + kind }]);
		}
		// you may own as many of a kind as the counts go; past that it is not sold (it would be paid for and nothing come of it)
		mend('TryGiveDecor', ops => {
			const o = ops.some(x => x.op === 'givedecor') ? ops : before(ops, x => x.op === 'special' && x.name === 'UpdateBattlePointsWindow', { op: 'givedecor', decor: 'VAR_0x8009' });
			return [special('FrontierOwnsDecor'), { op: 'branch', kind: 'goto', cond: { var: 'VAR_RESULT', cmp: 'eq', value: 'TRUE' }, label: at('AlreadyOwnDecor') },
				...(o.some(x => x.op === 'decorspace') ? [] : [{ op: 'decorspace', decor: 'VAR_0x8009' }]), ...o];
		});
		out[at('AlreadyOwnDecor')] = [{ op: 'msg', text: OWNED_TEXT }, { op: 'branch', kind: 'goto', cond: { var: 'VAR_TEMP_2', cmp: 'eq', value: 'EXCHANGE_CORNER_DECOR1_CLERK' }, label: at('ChooseDecor1') }, { op: 'goto', label: at('ChooseDecor2') }];
	}
	// SINNOH's two who look at a POKeMON never asked which
	for (const tail of ['ChooseMonToShowBreeder', 'NatureGirl']) mend(tail, ops => fns(ops).includes('ChoosePartyMon') ? ops : before(ops, o => o.op === 'waitstate', special('ChoosePartyMon')));
	mend('TeachTutorMove', ops => fns(ops).includes('ChooseMonForMoveTutor') ? ops : before(ops, o => o.op === 'waitstate', special('ChooseMonForMoveTutor')));
	// a hall's result boards came through without the call that shows them
	const hall = /BattleFrontier_Battle(\w+)Lobby$/.exec(stem)?.[1].toUpperCase(), singles = hall === 'TOWER' ? '_SINGLES' : '';
	if (hall) for (const [tail, side] of Object.entries({ '': singles, Singles: singles, Doubles: '_DOUBLES', Multis: '_MULTIS', LinkMultis: '_LINK' }))
		mend(`Show${tail}Results`, ops => fns(ops).includes('ShowRankingHallRecordsWindow') ? ops
			: before(ops, o => o.op === 'waitmsg', { op: 'setvar', var: 'VAR_0x8005', value: `RANKING_HALL_${hall}${side}` }, special('ShowRankingHallRecordsWindow')));
	// the maniac and the gambler speak only of what is held here (no link cable, and DOUBLES and MULTIS in the TOWER alone)
	if (/Lounge2$/.test(stem)) mend('GiveAdvice', ops => [special('FrontierManiacSubject'), ...ops]);
	// SCOTT's two shields, for 50 and 100 wins in a row in the TOWER: the count was never read, and HOENN's were never given
	for (const metal of ['Silver', 'Gold']) {
		mend(`CheckGive${metal}Shield`, ops => [special('FrontierTowerStreak'), ...ops]);
		mend(`Give${metal}Shield`, ops => ops.some(o => o.op === 'givedecor') ? ops : before(ops, o => o.op === 'branch', { op: 'givedecor', decor: `DECOR_${metal.toUpperCase()}_SHIELD`, say: true }));
	}
	return out;
}
/** The symbols you hold, as the flags the townspeople's scripts read. */
function syncSymbolFlags() {
	for (const [hall, tier] of Object.entries(Frontier.getSymbols())) {
		if (!Frontier.BRAINS[hall]) continue;
		Story.setFlag(`FLAG_SYS_${hall.toUpperCase()}_SILVER`);
		if (tier === 'gold') Story.setFlag(`FLAG_SYS_${hall.toUpperCase()}_GOLD`);
	}
}

// ---------- the lounges ----------
// FRONTIER_MANIAC_*: the hall he has news of (3 = the TOWER's link rooms, not held here). The TOWER's DOUBLES and
// MULTIS have no Brain to tell of: he has advice for them.
const MANIAC = { 0: ['tower', 'SalonMaiden'], 1: ['towerdoubles'], 2: ['towermultis'], 4: ['dome', 'DomeAce'], 5: ['factory', 'FactoryHead'], 6: ['palace', 'PalaceMaven'], 7: ['arena', 'ArenaTycoon'], 8: ['pike', 'PikeQueen'], 9: ['pyramid', 'PyramidKing'] };
// VAR_FRONTIER_GAMBLER_CHALLENGE: the challenge he wants won, in the order Emerald asks for them (the gaps are the other halls' DOUBLES)
const GAMBLER = { 0: ['tower', 'BattleTowerSingle'], 1: ['towerdoubles', 'BattleTowerDouble'], 2: ['towermultis', 'BattleTowerMulti'], 3: ['dome', 'BattleDomeSingle'], 5: ['factory', 'BattleFactorySingle'], 7: ['palace', 'BattlePalaceSingle'], 9: ['arena', 'BattleArena'], 10: ['pike', 'BattlePike'], 11: ['pyramid', 'BattlePyramid'] };
const held = (table, v, n) => { v = ((v | 0) % n + n) % n; while (!table[v]) v = (v + 1) % n; return v; };
const GAMBLER_WINS = 7;   // (a hall with no last round is won at seven in a row, as one of Emerald's challenges is)
/** A run in hall `id` ended with `streak` wins: a bet riding on that hall is won or lost. */
export function settleGambler(id, streak) {
	if (!onFrontier() || Story.getVar(regional('VAR_FRONTIER_GAMBLER_STATE')) !== 1) return;
	const row = GAMBLER[Story.getVar(regional('VAR_FRONTIER_GAMBLER_SET_CHALLENGE')) | 0], rounds = Frontier.FACILITIES[id]?.rounds;
	if (row?.[0] === id) Story.setVar(regional('VAR_FRONTIER_GAMBLER_STATE'), streak >= (Number.isFinite(rounds) ? rounds : GAMBLER_WINS) ? 2 : 3);
}
function chooseMon() {
	const party = S.party || [], answer = slot => { Story.setVar('VAR_0x8004', slot); cutscene.resume(); };
	startChoice({ options: [...party.map(nameOf), 'CANCEL'], ignoreB: false, list: 'FRONTIER_PARTY', promptText: 'Which POKeMON?',
		onPick: i => answer(i === MULTI_B_PRESSED || i >= party.length ? 255 : i) });
	return 'wait';
}
// include/constants/battle_frontier.h's order of the six (the rater names the best one)
const IV_ORDER = ['hp', 'atk', 'def', 'spe', 'spa', 'spd'];
function rateIVs() {
	const ivs = S.party?.[Story.getVar('VAR_0x8004') | 0]?.ivs || {}, v = IV_ORDER.map(k => ivs[k] | 0), top = Math.max(...v);
	const best = v.map((x, i) => x === top ? i : -1).filter(i => i >= 0);
	Story.setVar('VAR_0x8005', v.reduce((a, b) => a + b, 0));
	Story.setVar('VAR_0x8006', best[Math.floor(Math.random() * best.length)]);
	Story.setVar('VAR_0x8007', top);
}
const SHARED_NATURES = ['Docile', 'Naive', 'Quiet', 'Quirky'];
function natureText() {
	const n = String(S.party?.[Story.getVar('VAR_0x8004') | 0]?.nature || 'Hardy').toLowerCase(), name = n[0].toUpperCase() + n.slice(1);
	return 'NatureGirl' + (SHARED_NATURES.includes(name) ? SHARED_NATURES.join('') : name);
}
// the two tutors, in the order of their lists. HOENN's scripts keep the row and the tutor; SINNOH's name the move themselves.
const TUTORS = [
	['SOFT_BOILED', 'SEISMIC_TOSS', 'DREAM_EATER', 'MEGA_PUNCH', 'MEGA_KICK', 'BODY_SLAM', 'ROCK_SLIDE', 'COUNTER', 'THUNDER_WAVE', 'SWORDS_DANCE'],
	['DEFENSE_CURL', 'SNORE', 'MUD_SLAP', 'SWIFT', 'ICY_WIND', 'ENDURE', 'PSYCH_UP', 'ICE_PUNCH', 'THUNDER_PUNCH', 'FIRE_PUNCH'],
];
function tutorPick() {
	if (inSinnoh()) return String(Story.getVar('VAR_0x8005'));
	return 'MOVE_' + (TUTORS[Story.getVar('VAR_TEMP_FRONTIER_TUTOR_ID') | 0]?.[Story.getVar('VAR_TEMP_FRONTIER_TUTOR_SELECTION') | 0] || '');
}

// ---------- the Ranking Hall ----------
// RANKING_HALL_*: the board you are reading
const BOARDS = { RANKING_HALL_TOWER_SINGLES: 'tower', RANKING_HALL_TOWER_DOUBLES: 'towerdoubles', RANKING_HALL_TOWER_MULTIS: 'towermultis', RANKING_HALL_DOME: 'dome', RANKING_HALL_PALACE: 'palace', RANKING_HALL_ARENA: 'arena', RANKING_HALL_FACTORY: 'factory', RANKING_HALL_PIKE: 'pike', RANKING_HALL_PYRAMID: 'pyramid' };
const BOARD_NUMBER = ['TOWER_SINGLES', 'TOWER_DOUBLES', 'TOWER_MULTIS', 'DOME', 'PALACE', 'ARENA', 'FACTORY', 'PIKE', 'PYRAMID', 'TOWER_LINK'];
export function rankingText(board) {
	const id = BOARDS[typeof board === 'number' ? 'RANKING_HALL_' + BOARD_NUMBER[board] : board], f = Frontier.FACILITIES[id];
	if (!f) return /_DOUBLES$/.test(board) ? 'DOUBLE BATTLES\n\nNo records here: only SINGLE BATTLES are held in this hall. DOUBLE BATTLES are held in the BATTLE TOWER.'
		: 'LINK MULTI BATTLES\n\nNo records here: the link counter is closed.';
	const best = Frontier.bestStreakOf(id), sym = Frontier.getSymbols()[id], brain = Frontier.BRAINS[id], any = Frontier.bestStreak();
	return `${f.name}: YOUR RECORD\n\n${!best ? 'No wins yet.' : Number.isFinite(f.rounds) ? `Best run: ${best} of ${f.rounds} rounds won` : `Best streak: ${best} win${best === 1 ? '' : 's'} in a row`}`
		+ (brain ? `\n${brain.title} ${brain.name}: ${sym ? sym.toUpperCase() + ' SYMBOL won' : 'not beaten yet'}` : '')
		+ (any > best ? `\n\nBest streak in any hall: ${any}` : '');
}

/** One of the town's functions. -> 'wait' (the script goes on later), null (done), or undefined (not one of these) */
export function runFrontierSpecial(name, set) {
	const arg = () => Story.getVar('VAR_0x8004') | 0;
	switch (name) {
		case 'GetFrontierBattlePoints': set(Frontier.getBP()); return null;
		case 'TakeFrontierBattlePoints': Frontier.addBP(-arg()); return null;
		case 'GiveFrontierBattlePoints': Frontier.addBP(arg()); return null;
		// (the points you have stand over each list instead: ow_story.js ShowScrollableMultichoice)
		case 'ShowBattlePointsWindow': case 'UpdateBattlePointsWindow': case 'CloseBattlePointsWindow':
		case 'ShowFrontierExchangeCornerItemIconWindow': case 'CloseFrontierExchangeCornerItemIconWindow': case 'CloseBattleFrontierTutorWindow':
		case 'RemoveRecordsWindow': case 'ScrollRankingHallRecordsWindow':
			return null;
		case 'FrontierOwnsDecor': set(decorOwned(decorId(Story.getVar('VAR_0x8009'))) >= DECOR_MAX ? 1 : 0); return null;
		case 'FrontierTowerStreak': set(Frontier.bestStreakOf('tower')); return null;
		case 'ShowRankingHallRecordsWindow': return tell(rankingText(Story.getVar('VAR_0x8005')));
		case 'BufferBattleFrontierTutorMoveName': Story.setStrVarText(1, (battle.data?.moves?.[tutorMove(tutorPick())]?.name || '').toUpperCase()); return null;
		case 'GetBattleFrontierTutorMoveIndex': Story.setVar('VAR_0x8005', tutorPick()); return null;
		case 'BufferVarsForIVRater': rateIVs(); return null;
		case 'ShowNatureGirlMessage': return say('Lounge5', natureText()) || null;
		case 'FrontierManiacSubject': { const v = regional('VAR_FRONTIER_MANIAC_FACILITY'); Story.setVar(v, held(MANIAC, Story.getVar(v), 10)); return null; }
		case 'ShowFrontierManiacMessage': {
			// he is always one step ahead of you: that there is a Brain, then the team for SILVER, then the one for GOLD
			const [id, who] = MANIAC[held(MANIAC, Story.getVar(regional('VAR_FRONTIER_MANIAC_FACILITY')), 10)], best = Frontier.bestStreakOf(id);
			if (id === 'towermultis') return say('Lounge2', 'MultiBattleAdvice') || null;
			if (id === 'towerdoubles') return say('Lounge2', 'DoubleBattleAdvice' + (best < 21 ? 1 : best < 35 ? 2 : 3)) || null;
			return say('Lounge2', who + (Frontier.getSymbols()[id] ? 'GoldMons' : best ? 'SilverMons' : 'IsThere')) || null;
		}
		case 'ShowFrontierGamblerLookingMessage': {
			const v = held(GAMBLER, Story.getVar(regional('VAR_FRONTIER_GAMBLER_CHALLENGE')), 12);
			Story.setVar(regional('VAR_FRONTIER_GAMBLER_SET_CHALLENGE'), v);
			return say('Lounge3', 'Challenge' + GAMBLER[v][1]) || null;
		}
		case 'ShowFrontierGamblerGoMessage':
			return say('Lounge3', 'GetTo' + GAMBLER[held(GAMBLER, Story.getVar(regional('VAR_FRONTIER_GAMBLER_SET_CHALLENGE')), 12)][1]) || null;
		case 'DoWateringBerryTreeAnim': return null;
		// (elsewhere these two still answer as they did: ow_story.js)
		case 'ChoosePartyMon': return onFrontier() && (S.party || []).length ? chooseMon() : undefined;
		case 'ScriptGetPartyMonSpecies': {
			if (!onFrontier()) return undefined;
			const m = S.party?.[arg()]; set(!m ? 0 : m.isEgg || m.egg ? 412 : 1); return null;
		}
	}
	return undefined;
}
