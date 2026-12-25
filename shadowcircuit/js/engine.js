// engine.js — Shadow Circuit's rules (owner, 2026-12-09: a single-player auto-battler against "shadow" teams saved from
// other players' runs; its fights are Poketactica battles; then: "Instead of being 8 levels let's have it be 8 sets of 3
// levels. Let's make it so you can go up to 10 pokemon. Let's add trainers as jokers/charms. When u go to the next
// level you should get to pick from 3 opponents."). Pure and deterministic from a seed, the data it is given and the
// teams it is told to fight: no DOM, no clock, no Math.random.
//
// A run is 24 LEVELS in 8 SETS of 3. Before a level you buy monsters and line them up (3 places in set 1, one more each
// set, 10 in set 8) and hire TRAINERS (up to 5: standing rules, as Balatro's jokers are). Then you fight one team: the
// page offers 3 to pick from (other players' shadows at the same level, or house teams) and tells the engine the one
// picked. THE FIGHT IS A POKETACTICA BATTLE (a watched match, the computer on both seats; 6 figurines of a team on the
// board at a time, the rest in reserve). The third level of a set is a BOSS: whoever you pick fights some levels higher,
// and beating it pays more. A lost fight costs 1 of 3 hearts and the level is fought again. Win all 24 to clear the run.
//
//   setData(data, rows, version)  Poketactica's data ({species, abilities, extra, moves, shapes}) and the roster
//   create(seed) -> S             act(S, action) -> {ok, error?, battle?}     view(S) / label(S)
//   fightSetup(mine, foe, o)      the Poketactica setup of a fight       simulate(mine, foe, bseed, o) -> its result
//   fightRecipe(last)             the Poketactica recipe of a fight, for its page to show (?auto=)
//   houseTeam(seed, level, k) / houseTrainers(seed, level, k)   the 3 teams offered when no shadow is on hand (k: 0..2)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'buy', i, at?} {t:'sell', at} {t:'move', a, b} {t:'train', at} {t:'hire', i} {t:'fire', i} {t:'reroll'}
//            {t:'fight', foe:[{r, lv}], ft?:[trainer id], fn?:[its number], by?}
// A unit is {r: its place in the roster, lv: 1..3}. A run's recipe is its seed and its actions packed as text (S.acts):
// 'b'+offer+slot, 'k'+offer (kept for the next shop, or let go), 'g'+offer+slot (a merge), 'i'+item offer+slot (an item given), 's'+slot, 'm'+a+b, 't'+slot, 'h'+offer, 'x'+trainer, 'r', 'f'+n+(r, r, lv)*n+m+(trainer, its number)*m. The team
// fought and its trainers are part of the recipe, so a replay needs nothing from the server.
import * as B from '../../poketactica/js/engine/battle.js';
import { arenaById, arenaSetup } from '../../poketactica/js/arenas.js';
import { makeFigurine, battleStats } from '../../poketactica/js/figurine.js';
import { recipeOf } from '../../poketactica/js/replay.js';
import { mergeTune, tuneSay } from '../../poketactica/js/engine/tune.js';
import { goodName, HELD } from '../../poketactica/js/goods.js';
import { STATUS_IMMUNE } from '../../overworld/rules/status.js';
import { makeRng } from '../../overworld/rules/rng.js';

export const RULES_REV = 7;     // 7: 5 more trainers, about what came after the first 27 (items, merges, the rules of bosses): Brendan, May, Wallace, N, Leon; 6: every boss has a RULE of its own (12 of them, 8 drawn for a run from its seed), and fights fewer levels higher; 5: trainers change the battle itself (Poketactica's tune: tiles walked, HP, damage, stat stages, a status, a held item), not only levels; 4: every trainer has a rule of its own (27 of them; a trainer carries a number into a fight); 3: 24 levels in 8 sets, teams of 10, trainers, bosses, a pick of 3 opponents; 2: a fight is a Poketactica battle; 1: a line fight of this file's own
// The Poketactica rules a fight is played by. Poketactica keeps every older revision of its rules playable (a battle
// made at rev N replays by rev N), so this stays put when Poketactica's rules move on: a run's replay stays the same.
// Raising it is a change to THIS game's rules: bump RULES_REV with it.
export const PT_REV = 13;
export const SETS = 8, PER_SET = 3, LEVELS = SETS * PER_SET;   // 24 fights to win
export const HEARTS = 3, SLOTS = 10, OFFERS = 5, TRAINER_OFFERS = 2, MAX_TRAINERS = 5, REROLL = 1, START_COINS = 10, ROUND_COINS = 8, WIN_COINS = 2, BOSS_COINS = 6, MAX_LV = 3, CHOICES = 3;
export const FIG_LEVEL = Object.freeze([0, 20, 32, 45]);   // a unit's level (1 to 3) as a Poketactica figurine's
export const ARENAS = Object.freeze(['duel-hill', 'duel-moat', 'duel-prism']);   // one level on the first, the next on the second...
export const STEPS_MAX = 400;   // (a match is called on HP at Poketactica's round cap, 30 rounds: 60 phases)
export const STARS = Object.freeze({ PER_LEVEL: 2, WIN: 12 });   // 60 for a cleared run, as before
export const starsFor = (S) => S.wins * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0);
export const setOf = (level) => Math.min(SETS, Math.ceil(level / PER_SET));
export const stageOf = (level) => ((level - 1) % PER_SET) + 1;
export const isBoss = (level) => stageOf(level) === PER_SET;
/** How many levels higher a boss's team fights (set 1: 2 ... set 8: 9). */
export const bossBonus = (level) => (isBoss(level) ? 1 + setOf(level) : 0);

// ---------- trainers: the standing rules a player hires (their place in this list names them in a recipe: add at the end) ----------
// Owner, 2026-12-10: "the trainer designs are bad and generic. look at the plethora of varied effects that the jokers in
// balatro/micatro have or the charms in pair of pears. that is the level of design they need". So each trainer has a
// rule of its own: some count what is on your team, some care where a monster stands, some grow over the run, some weaken
// the enemy, some pay coins, one copies another.
//   fight(c)  how many levels higher the unit c.u (place c.i of the line c.team) fights. c.n: the trainer's NUMBER.
//   malus(c)  how many levels LOWER the enemy unit c.u (place c.i of the enemy line c.team) fights. c.own: the holder's line.
//   tune(c)   what ELSE it changes about the unit c.u in the battle itself (Poketactica's tune, poketactica/js/engine/tune.js:
//             { move, jump, hp, deal, take, boosts, status, crit }), and `held`: an item it is handed to hold.
//   hex(c)    the same, for the ENEMY unit c.u (place c.i of the enemy line c.team). c.own: the holder's line.
//   num(S)    the trainer's number when a fight starts (0 to 63): whatever of the RUN its rule reads (coins held, fights
//             lost, a count it keeps). A fight is given the numbers with the trainers, so a shadow's trainers work for
//             whoever fights it exactly as they did for their owner.
//   now(n)    what the number makes of the rule right now, for the table ("now +8").
//   of        the types it is about (a house team hires trainers that suit it)
const typesOf = (u) => ROSTER[u.r].types;
const isT = (u, ...ts) => ts.some((x) => typesOf(u).includes(x));
const cnt = (team, ...ts) => team.filter((u) => isT(u, ...ts)).length;
const STAR3 = '\u2605\u2605\u2605', STAR1 = '\u2605';
export const TRAINERS = Object.freeze([
	{ id: 'brock', name: 'Brock', price: 6, of: ['Rock', 'Ground'], text: 'The first monster in your line has 15% more HP for each Rock or Ground monster on your team',
		tune: (c) => (c.i === 0 && cnt(c.team, 'Rock', 'Ground') ? { hp: 100 + 15 * cnt(c.team, 'Rock', 'Ground') } : null) },
	{ id: 'misty', name: 'Misty', price: 6, of: ['Water'], text: 'Water monsters fight 2 levels higher for each Water monster on your team',
		fight: (c) => (isT(c.u, 'Water') ? 2 * cnt(c.team, 'Water') : 0) },
	{ id: 'surge', name: 'Lt. Surge', price: 6, of: ['Electric'], text: 'Electric monsters walk 2 tiles further, and deal 10% more damage for each boss you have beaten',
		num: (S) => Math.floor(S.wins / PER_SET), now: (n) => 'now +' + 10 * n + '% damage', tune: (c) => (isT(c.u, 'Electric') ? { move: 2, deal: 100 + 10 * c.n } : null) },
	{ id: 'erika', name: 'Erika', price: 5, of: ['Grass'], text: 'Grass monsters fight 1 level higher for every 2 coins you hold when a fight starts (10 at most)',
		num: (S) => Math.min(10, Math.floor(S.coins / 2)), now: (n) => 'now +' + n, fight: (c) => (isT(c.u, 'Grass') ? c.n : 0) },
	{ id: 'koga', name: 'Koga', price: 6, of: ['Poison'], text: 'Poison monsters fight 5 levels higher. The first enemies in line start the fight poisoned: one for each Poison monster on your team',
		fight: (c) => (isT(c.u, 'Poison') ? 5 : 0), hex: (c) => (c.i < cnt(c.own, 'Poison') ? { status: 'psn' } : null) },
	{ id: 'sabrina', name: 'Sabrina', price: 5, of: ['Psychic'], text: 'Psychic monsters fight 4 levels higher for each empty place on your team',
		num: (S) => capFor(S.level) - S.team.filter(Boolean).length, now: (n) => 'now +' + 4 * n, fight: (c) => (isT(c.u, 'Psychic') ? 4 * c.n : 0) },
	{ id: 'blaine', name: 'Blaine', price: 6, of: ['Fire'], text: 'Fire monsters fight 2 levels higher for each different type on your team',
		fight: (c) => (isT(c.u, 'Fire') ? 2 * new Set(c.team.flatMap(typesOf)).size : 0) },
	{ id: 'lance', name: 'Lance', price: 8, of: ['Dragon'], text: 'Monsters at ' + STAR3 + ' fight 6 levels higher. Dragon monsters fight 6 levels higher',
		fight: (c) => (c.u.lv >= MAX_LV ? 6 : 0) + (isT(c.u, 'Dragon') ? 6 : 0) },
	{ id: 'bruno', name: 'Bruno', price: 6, of: ['Fighting'], text: 'Fighting monsters start a fight with +1 Attack for each ' + STAR1 + ' they have',
		tune: (c) => (isT(c.u, 'Fighting') ? { boosts: { atk: c.u.lv } } : null) },
	{ id: 'agatha', name: 'Agatha', price: 5, of: ['Ghost'], text: 'Ghost monsters fight 1 level higher for each monster you have sold this run (15 at most)',
		num: (S) => Math.min(15, S.sold), now: (n) => 'now +' + n, fight: (c) => (isT(c.u, 'Ghost') ? c.n : 0) },
	{ id: 'lorelei', name: 'Lorelei', price: 7, of: ['Ice'], text: 'Ice monsters fight 6 levels higher. The last enemy in line starts the fight frozen',
		fight: (c) => (isT(c.u, 'Ice') ? 6 : 0), hex: (c) => (c.i === c.team.length - 1 ? { status: 'frz' } : null) },
	{ id: 'falkner', name: 'Falkner', price: 6, of: ['Flying'], text: 'Flying monsters walk 2 tiles further. The last monster in your line fights 8 levels higher',
		fight: (c) => (c.i === c.team.length - 1 ? 8 : 0), tune: (c) => (isT(c.u, 'Flying') ? { move: 2 } : null) },
	{ id: 'bugsy', name: 'Bugsy', price: 5, of: ['Bug'], text: 'Bug monsters fight 8 levels higher. Monsters at ' + STAR1 + ' fight 3 levels higher',
		fight: (c) => (isT(c.u, 'Bug') ? 8 : 0) + (c.u.lv === 1 ? 3 : 0) },
	{ id: 'whitney', name: 'Whitney', price: 5, of: ['Normal'], text: 'Normal monsters fight 4 levels higher, and 4 more for each fight you have lost this run',
		num: (S) => Math.min(63, S.losses), now: (n) => 'now +' + (4 + 4 * n), fight: (c) => (isT(c.u, 'Normal') ? 4 + 4 * c.n : 0) },
	{ id: 'jasmine', name: 'Jasmine', price: 6, of: ['Steel'], text: 'Steel monsters take 25% less damage. A monster next to a Steel monster in line takes 15% less',
		tune: (c) => { const st = isT(c.u, 'Steel'), by = [c.team[c.i - 1], c.team[c.i + 1]].some((v) => v && isT(v, 'Steel')); return st || by ? { take: (st ? 75 : 100) * (by ? 85 : 100) / 100 } : null; } },
	{ id: 'karen', name: 'Karen', price: 6, of: ['Dark'], text: 'Dark monsters land critical hits more often. Monsters that cost 2 coins fight 8 levels higher',
		fight: (c) => (ROSTER[c.u.r].price === 2 ? 8 : 0), tune: (c) => (isT(c.u, 'Dark') ? { crit: true } : null) },
	{ id: 'valerie', name: 'Valerie', price: 6, of: ['Fairy'], text: 'Fairy monsters fight 6 levels higher. After a win: 1 coin for each Fairy monster on your team',
		fight: (c) => (isT(c.u, 'Fairy') ? 6 : 0) },
	{ id: 'blue', name: 'Blue', price: 8, text: 'Copies what the trainer hired just before him does in a fight' },
	{ id: 'red', name: 'Red', price: 7, text: 'With 3 monsters or fewer on your team, each fights 10 levels higher',
		fight: (c) => (c.team.length <= 3 ? 10 : 0) },
	{ id: 'giovanni', name: 'Giovanni', price: 7, text: 'After a fight: 1 coin for each enemy your team knocked out (6 at most)' },
	{ id: 'oak', name: 'Prof. Oak', price: 6, text: 'The shop shows 7 monsters. 1 coin each time you buy a kind of monster for the first time this run' },
	{ id: 'joy', name: 'Nurse Joy', price: 7, text: 'Beating a boss gives back 1 heart (3 at most). Your monsters hold Leftover Clay: each heals 1/16 of its HP at the end of its turns',
		tune: () => ({ held: 'leftovers' }) },
	{ id: 'bill', name: 'Bill', price: 5, text: 'The first reroll of every shop is free. A sold monster gives back all the coins spent on it' },
	{ id: 'daycare', name: 'Day-Care Couple', price: 6, text: 'Training costs 1 coin less. Beating a boss trains the first monster in your line that is not at ' + STAR3 + ', free' },
	{ id: 'silver', name: 'Silver', price: 7, text: 'Beating a boss: its first monster joins your team at ' + STAR1 + ', if there is a place' },
	{ id: 'cynthia', name: 'Cynthia', price: 8, text: 'All your monsters fight 1 level higher, for good, each time you win a fight with none of yours knocked out',
		num: (S) => Math.min(63, S.tn.cynthia | 0), now: (n) => 'now +' + n, fight: (c) => c.n },
	{ id: 'steven', name: 'Steven', price: 6, text: 'After a fight: 1 coin for every 5 coins you hold (5 at most)' },
	// (rules 7: about items and the rules of bosses)
	{ id: 'brendan', name: 'Brendan', price: 6, text: 'Monsters that hold an item you bought fight 4 levels higher',
		fight: (c) => (c.u.it != null ? 4 : 0) },
	{ id: 'may', name: 'May', price: 6, text: 'The shop offers 3 items, each for 1 coin less' },
	{ id: 'wallace', name: 'Wallace', price: 7, text: 'Beating a boss: the first monster in your line that holds nothing is handed an item, free' },
	{ id: 'n', name: 'N', price: 8, text: 'Bosses fight by no rule of their own' },
	{ id: 'leon', name: 'Leon', price: 6, text: 'Against a boss, your monsters deal 20% more damage',
		num: (S) => (isBoss(S.level) ? 1 : 0), now: (n) => (n ? 'the boss is next: +20% now' : ''), tune: (c) => (c.n ? { deal: 120 } : null) },
].map(Object.freeze));
export const trainer = (id) => TRAINERS.find((t) => t.id === id) || null;
const TRAINER_AT = Object.fromEntries(TRAINERS.map((t, i) => [t.id, i]));
/** A list of trainers as the engine takes it: up to 5 known ones, none twice. null when it is not one. */
export function cleanTrainers(list) {
	if (list == null) return [];
	if (!Array.isArray(list) || list.length > MAX_TRAINERS || new Set(list).size !== list.length || !list.every((id) => typeof id === 'string' && TRAINER_AT[id] != null)) return null;
	return list.slice();
}
/** Those trainers' numbers as the engine takes them: one whole number from 0 to 63 each (none given: all 0). null when they are not that. */
export function cleanNums(nums, count) {
	if (nums == null) return Array(count).fill(0);
	if (!Array.isArray(nums) || nums.length !== count || !nums.every((n) => Number.isInteger(n) && n >= 0 && n <= 63)) return null;
	return nums.slice();
}
/** The numbers a run's trainers would carry into a fight now (in the order they were hired). */
export const trainerNums = (S) => S.trainers.map((id) => { const t = trainer(id); return t && t.num ? Math.max(0, Math.min(63, t.num(S) | 0)) : 0; });
/** What a trainer's number makes of its rule right now ('' when it has nothing to say). */
export const trainerNow = (id, n) => { const t = trainer(id); return t && t.now ? t.now(n | 0) : ''; };
/**
 * How many levels higher (lower, when negative) each unit of the line `team` fights: its own trainers `tr` (their
 * numbers `nums`) raise it, the other side's (`otr`, `onums`, whose line is `other`) may lower it. Blue stands in for the
 * trainer hired just before him.
 */
export function lineBonus(team, tr = [], nums = [], other = [], otr = [], onums = []) {
	const out = team.map(() => 0);
	const each = (list, ns, fn) => list.forEach((id, k) => {
		let t = trainer(id), n = ns[k] | 0;
		if (id === 'blue') { if (k === 0) return; t = trainer(list[k - 1]); n = ns[k - 1] | 0; }
		if (t) fn(t, n);
	});
	each(tr, nums, (t, n) => { if (t.fight) team.forEach((u, i) => { out[i] += t.fight({ u, i, team, n }) | 0; }); });
	each(otr, onums, (t, n) => { if (t.malus) team.forEach((u, i) => { out[i] -= t.malus({ u, i, team, own: other, n }) | 0; }); });
	return out;
}

/**
 * What ELSE each unit of the line `team` is given for the battle (the same arguments as lineBonus): [{ tune, held }], a
 * Poketactica tune (null: none) and an item to hold (null: none). Its own trainers' tune() and the other side's hex().
 */
export function lineRigs(team, tr = [], nums = [], other = [], otr = [], onums = []) {
	const out = team.map(() => ({ tune: null, held: null }));
	const each = (list, ns, fn) => list.forEach((id, k) => {
		let t = trainer(id), n = ns[k] | 0;
		if (id === 'blue') { if (k === 0) return; t = trainer(list[k - 1]); n = ns[k - 1] | 0; }
		if (t) fn(t, n);
	});
	const put = (i, r) => { if (!r) return; if (r.held && !out[i].held && team[i].it == null) out[i].held = r.held;   /* (a monster with an item of its own keeps it) */ out[i].tune = mergeTune(out[i].tune, r); };
	each(tr, nums, (t, n) => { if (t.tune) team.forEach((u, i) => put(i, t.tune({ u, i, team, n }))); });
	each(otr, onums, (t, n) => { if (t.hex) team.forEach((u, i) => put(i, t.hex({ u, i, team, own: other, n }))); });
	return out;
}
/** Does the unit's type shrug a status off (Poison and Steel are never poisoned, Fire never burned ...)? The battle's own rule. */
export const shrugs = (u, st) => !!u && (STATUS_IMMUNE[st] || []).some((t) => ROSTER[u.r].types.includes(t));
/**
 * A rig in words, for the page: ['+2 Move', 'Starts poisoned', 'Holds Leftover Clay' ...]. u: the unit it is on, when the
 * page knows it: a status its type shrugs off is then left out (the battle refuses it; the rig itself still carries it).
 */
export const rigSay = (r, u) => (r ? [...tuneSay(r.tune && r.tune.status && u && shrugs(u, r.tune.status) ? { ...r.tune, status: null } : r.tune), ...(r.held ? ['Holds ' + goodName(r.held)] : [])] : []);

// ---------- items: what a monster may HOLD (Poketactica's held items; one each) ----------
// The shop offers 2 a visit. An item is bought ONTO a monster (the one it held before is thrown away), stays with it when
// it is merged or trained, and goes with it when it is sold. Its place in this list names it in a recipe and in a shadow
// (15 at most: it shares a character with the unit's level. Add at the end).
// Their offers are drawn from a stream of their own (the seed, the fights so far, the rerolls of this shop), so the
// monsters and trainers a seed offers are what they were before there were items.
export const ITEMS = Object.freeze([
	['leftovers', 4], ['sitrusberry', 3], ['lumberry', 3], ['choiceband', 5], ['choicespecs', 5], ['choicescarf', 4], ['lifeorb', 5], ['expertbelt', 3],
	['focussash', 4], ['rockyhelmet', 4], ['shellbell', 3], ['brightpowder', 3], ['scopelens', 3], ['assaultvest', 4], ['weaknesspolicy', 3],
].map(([id, price], i) => Object.freeze({ i, id, price, name: HELD[id].name, text: HELD[id].text })));
export const ITEM_OFFERS = 2;
export const item = (i) => (Number.isInteger(i) && ITEMS[i]) || null;
function makeItems(S) {
	const rnd = rngFrom(hash('items:' + S.seed + ':' + S.n + ':' + S.rerolls)), pool = ITEMS.slice(), out = [];
	const may = S.trainers.includes('may');   // (May: a third item, each 1 coin less)
	for (let k = 0; k < ITEM_OFFERS + (may ? 1 : 0); k++) { const t = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; out.push({ it: t.i, price: t.price - (may ? 1 : 0) }); }
	S.items = out;
}

// ---------- bosses: the rule each set's boss fights by (as a boss blind's) ----------
// A run draws 8 of these from its seed, one a set, none twice: the boss of a set is known from the set's first shop, so a
// team can be built for it. Whoever you pick to fight on a boss level fights by it.
//   mine(c)  a Poketactica tune for YOUR unit c.u (place c.i of your line c.team)     foe(c)  ... for the boss's unit
//   lv(c)    levels the boss's unit c.u fights higher, on top of every boss's
export const BOSS_RULES = Object.freeze([
	{ id: 'headwind', name: 'The Headwind', text: 'Your monsters walk 1 tile less', mine: () => ({ move: -1 }) },
	{ id: 'thickhide', name: 'The Thick Hide', text: 'Its monsters take 20% less damage', foe: () => ({ take: 80 }) },
	{ id: 'ambush', name: 'The Ambush', text: 'Your first monster starts the fight asleep', mine: (c) => (c.i === 0 ? { status: 'slp' } : null) },
	{ id: 'frenzy', name: 'The Frenzy', text: 'Its monsters deal 20% more damage', foe: () => ({ deal: 120 }) },
	{ id: 'miasma', name: 'The Miasma', text: 'Your first 2 monsters start the fight poisoned', mine: (c) => (c.i < 2 ? { status: 'psn' } : null) },
	{ id: 'bulwark', name: 'The Bulwark', text: 'Its first monster has twice the HP', foe: (c) => (c.i === 0 ? { hp: 200 } : null) },
	{ id: 'quickstep', name: 'The Quickstep', text: 'Its monsters walk 2 tiles further', foe: () => ({ move: 2 }) },
	{ id: 'sharpeyes', name: 'The Sharp Eyes', text: 'Its monsters land critical hits more often', foe: () => ({ crit: true }) },
	{ id: 'stagefright', name: 'The Stage Fright', text: 'Your monsters at ' + STAR1 + ' start the fight with \u22121 Attack and \u22121 Sp. Atk', mine: (c) => (c.u.lv === 1 ? { boosts: { atk: -1, spa: -1 } } : null) },
	{ id: 'laststand', name: 'The Last Stand', text: 'Its last monster fights 10 levels higher', lv: (c) => (c.i === c.team.length - 1 ? 10 : 0) },
	{ id: 'static', name: 'The Static', text: 'Your last monster starts the fight paralysed', mine: (c) => (c.i === c.team.length - 1 ? { status: 'par' } : null) },
	{ id: 'heavyair', name: 'The Heavy Air', text: 'Your monsters deal 15% less damage', mine: () => ({ deal: 85 }) },
].map(Object.freeze));
export const bossRuleById = (id) => BOSS_RULES.find((b) => b.id === id) || null;
/** The rule of the boss of the set that `level` is in, for a run of this seed (the same seed: the same 8 bosses in the same order). */
export function bossRule(seed, level) {
	const rnd = rngFrom(hash('bosses:' + seed)), pool = BOSS_RULES.slice();
	let out = null;
	for (let k = 0; k < setOf(level); k++) out = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
	return out;
}
/** What a boss's rule does to the two lines of a fight: { a: [tune | null] (yours), b: [tune | null] (its), lv: [levels its units fight higher] }. */
export function bossRigs(id, mine, foe) {
	const R = bossRuleById(id);
	return { a: mine.map((u, i) => (R && R.mine ? R.mine({ u, i, team: mine }) || null : null)), b: foe.map((u, i) => (R && R.foe ? R.foe({ u, i, team: foe }) || null : null)), lv: foe.map((u, i) => (R && R.lv ? R.lv({ u, i, team: foe }) | 0 : 0)) };
}
/** Rigs (lineRigs') with a boss's tunes put on top. */
export const withBoss = (rigs, tunes) => rigs.map((r, i) => ({ tune: mergeTune(r.tune, tunes[i]), held: r.held }));

// ---------- the data and the roster ----------
let DATA = null, ROSTER = null, ROSTER_V = 0, BY_TIER = null;
const FIGS = new Map(), FIGHTS = new Map();
/** data: Poketactica's; rows: [species key, tier] */
export function setData(data, rows, version) {
	DATA = data;
	ROSTER = rows.map((r, i) => { const s = data.species[r[0]]; return s ? Object.freeze({ i, key: r[0], name: s.name, sprite: s.sprite, types: Object.freeze(s.types.slice()), tier: r[1], price: r[1] + 1 }) : null; });
	if (ROSTER.some((m) => !m)) { ROSTER = null; throw new Error('the roster names a species the data does not have'); }
	ROSTER_V = version | 0;
	BY_TIER = [[], [], [], [], [], []]; for (const m of ROSTER) BY_TIER[m.tier].push(m.i);
	FIGS.clear(); FIGHTS.clear();
}
export const rosterVersion = () => ROSTER_V;
export const ROSTER_VERSION = 2;   // the file this build ships: shadowcircuit/data/roster_v2.json
export const mon = (r) => (ROSTER && ROSTER[r]) || null;
export const rosterSize = () => (ROSTER ? ROSTER.length : 0);
export const dataOf = () => DATA;

// ---------- numbers ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const rngFrom = (seed) => { let s = seed >>> 0; return () => { const [a, v] = next(s); s = a; return v; }; };
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** A team as the engine takes it: 1 to 10 units {r, lv, it?}, each a real monster at level 1 to 3 (it: the item it holds, its place in ITEMS). null when it is not one. */
export function cleanTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SLOTS || !ROSTER) return null;
	const out = [];
	for (const u of t) { if (!u || !Number.isInteger(u.r) || u.r < 0 || u.r >= ROSTER.length || !Number.isInteger(u.lv) || u.lv < 1 || u.lv > MAX_LV || (u.it != null && !item(u.it))) return null; out.push(u.it != null ? { r: u.r, lv: u.lv, it: u.it } : { r: u.r, lv: u.lv }); }
	return out;
}

// ---------- a fight: a Poketactica battle ----------
/**
 * A unit as a Poketactica figurine, `bonus` levels higher (its trainers', a boss's). The same monster at the same level
 * is the same figurine for everybody (its ability and moves come from its species and level alone), so a shadow fights
 * exactly as its owner's team did.
 */
export function figurine(u, bonus = 0) {
	const level = Math.max(5, FIG_LEVEL[u.lv] + (bonus | 0)), k = u.r + ':' + level;   // (an enemy's trainers may lower it: never below 5)
	if (!FIGS.has(k)) FIGS.set(k, makeFigurine(ROSTER[u.r].key, level, makeRng('shadowcircuit:' + ROSTER[u.r].key + ':' + level), DATA, { id: 'sc-' + ROSTER[u.r].key + '-' + level, shinyRate: 0 }));
	return FIGS.get(k);
}
/** A figurine's numbers in a battle (Poketactica's own): {maxHP, atk, def, spa, spd, spe, move, jump, sp, types}. */
export const statsOf = (u, bonus = 0) => battleStats(figurine(u, bonus), DATA);
export const arenaFor = (round) => ARENAS[(Math.max(1, round) - 1) % ARENAS.length];
const fightOpts = (o) => { const mt = o.mt || [], ft = o.ft || []; return { round: Math.max(1, o.round | 0), mt, mn: cleanNums(o.mn, mt.length) || Array(mt.length).fill(0), ft, fn: cleanNums(o.fn, ft.length) || Array(ft.length).fill(0), boss: o.boss | 0, br: bossRuleById(o.br) ? o.br : null }; };
/**
 * The Poketactica setup of a fight. o: {round, mt: my trainers, mn: their numbers, ft: the foe's, fn: theirs, boss: the levels a boss adds to the foe, br: the boss's rule (its id)}.
 * Seat a is `mine`, seat b is `foe`, each in the order it is lined up (the first deploys first; past 6 they wait in reserve).
 */
export function fightSetup(mine, foe, o) {
	const { round, mt, mn, ft, fn, boss, br } = fightOpts(o), BR = bossRigs(br, mine, foe);
	const team = (t, side, bonus, extra, rigs) => t.map((u, i) => ({ ...JSON.parse(JSON.stringify(figurine(u, bonus[i] + extra))), id: side + i + '-' + ROSTER[u.r].key, ...(rigs[i].tune ? { tune: rigs[i].tune } : {}), ...(u.it != null ? { held: ITEMS[u.it].id } : rigs[i].held ? { held: rigs[i].held } : {}) }));   // (its own copy: a battle may write on a figurine)
	const setup = { ...arenaSetup(arenaById(arenaFor(round)), [{ team: team(mine, 'a', lineBonus(mine, mt, mn, foe, ft, fn), 0, withBoss(lineRigs(mine, mt, mn, foe, ft, fn), BR.a)), cpu: true }, { team: team(foe, 'b', lineBonus(foe, ft, fn, mine, mt, mn).map((n, i) => n + BR.lv[i]), boss, withBoss(lineRigs(foe, ft, fn, mine, mt, mn), BR.b)), cpu: true }]), rev: PT_REV };
	setup.pvp.step = true;
	return setup;
}
/**
 * A whole fight, by Poketactica's rules. bseed: the fight's own seed (text). -> {win, winner: 'a' | 'b', steps, turns}
 * steps: how many computer phases were played ({t:'cpu'} actions): with the seed and the setup, the battle's recipe.
 */
export function simulate(mine, foe, bseed, o) {
	const O = fightOpts(o), line = (t) => t.map((u) => u.r + ':' + u.lv + (u.it != null ? ':' + u.it : '')).join(',');
	const key = [bseed, O.round, O.boss, O.br || '', O.mt.join('+'), O.mn.join('+'), O.ft.join('+'), O.fn.join('+'), line(mine), line(foe)].join('|');
	if (FIGHTS.has(key)) return JSON.parse(JSON.stringify(FIGHTS.get(key)));
	const S = B.newBattle(bseed, fightSetup(mine, foe, O), DATA);
	let steps = 0;
	while (!S.over && steps < STEPS_MAX) { if (!B.act(S, { t: 'cpu' }, DATA).ok) break; steps++; }
	const winner = S.pvp.winner === 'a' ? 'a' : 'b';   // (a match that somehow has no winner is not a win)
	const res = { win: winner === 'a' && !!S.over, winner, steps, turns: S.turn, report: reportOf(S) };
	if (FIGHTS.size > 400) FIGHTS.clear();
	FIGHTS.set(key, res);
	return JSON.parse(JSON.stringify(res));
}
/**
 * What each figurine did in a finished battle, read from its log: {a: [[damage dealt, foes knocked out, 1 if it was still
 * standing, 1 if it ever took the field]...], b: [...]}, each side in the order it was lined up.
 */
function reportOf(S) {
	const at = {}, out = { a: [], b: [] };
	for (const u of S.units) if (out[u.side]) { at[u.uid] = [u.side, out[u.side].length]; out[u.side].push([0, 0, u.hp > 0 ? 1 : 0, u.x != null || u.hp <= 0 ? 1 : 0]); }
	for (const e of S.log) {
		if (e.t === 'hit' && at[e.uid] && e.dmg > 0) out[at[e.uid][0]][at[e.uid][1]][0] += e.dmg;
		else if (e.t === 'ko' && at[e.by]) out[at[e.by][0]][at[e.by][1]][1]++;
		if ((e.t === 'deploy' || e.t === 'move') && at[e.uid]) out[at[e.uid][0]][at[e.uid][1]][3] = 1;
	}
	return out;
}
// ---------- practice bouts and the BOUNTY ----------
// The 3 teams offered at a level paid the same whichever was picked, so the weakest was always the pick. Now each is
// SCOUTED: the fight is tried PRACTICE times with other seeds (the real one has its own, so its result is not given away),
// and a team that wins some of those bouts carries a bounty, paid for beating it: BOUNTY[bouts you won].
// The bounty of the team picked is written into the fight's action ('F' + bounty in a recipe; 'f', the fights recorded
// before this, carry none), so a replay does not scout again.
export const PRACTICE = 5, BOUNTY = Object.freeze([5, 4, 3, 2, 1, 0]), BOUNTY_MAX = 5;   // (1 coin for each practice bout you lost. Measured on a bot: it won the real fight 96% of the time after 5 of 5, 81% after 4, 73% after 3, 38% after 2, 27% after 1, never after 0)
/** How many of PRACTICE practice bouts `mine` wins against the k-th team offered. o: the fight's (fightOf(S), with the foe's ft and fn). */
export function practice(mine, foe, bseed, o, k = 0) {
	let wins = 0;
	for (let j = 0; j < PRACTICE; j++) if (simulate(mine, foe, 'p' + hash('practice:' + bseed + ':' + k + ':' + j).toString(36), o).win) wins++;
	return wins;
}
/** The Poketactica recipe of a fight a view holds (last: {mine, foe, mt, mn, ft, fn, boss, bseed, round, steps, by?}), for its page to play (?auto=). */
export function fightRecipe(last) {
	const setup = fightSetup(last.mine, last.foe, last);
	return recipeOf(last.bseed, setup, Array.from({ length: last.steps }, () => ({ t: 'cpu' })), { label: 'Level ' + last.level + (last.boss ? ' · BOSS' : '') + ' · you (blue) against ' + (last.by ? last.by + "'s shadow" : 'the house team'), names: { a: 'Your team', b: last.by ? last.by + "'s team" : 'The house team' } });
}

// ---------- a run ----------
export const TIER_ODDS = [[70, 25, 5, 0, 0], [50, 32, 15, 3, 0], [38, 32, 21, 8, 1], [28, 30, 25, 13, 4], [20, 27, 27, 18, 8], [15, 23, 28, 22, 12], [10, 20, 29, 25, 16], [8, 16, 28, 28, 20]];
const oddsFor = (level) => TIER_ODDS[setOf(level) - 1];
export const capFor = (level) => Math.min(SLOTS, 2 + setOf(level));   // 3 places in set 1, one more each set, 10 in set 8
const pickTier = (rnd, level) => { const w = oddsFor(level); let x = rnd() * 100; for (let t = 0; t < 5; t++) { x -= w[t]; if (x < 0) return t + 1; } return 1; };
const pickMon = (rnd, level) => { const pool = BY_TIER[pickTier(rnd, level)]; return pool[Math.floor(rnd() * pool.length)]; };
const has = (S, id) => S.trainers.includes(id);
export const offersFor = (S) => OFFERS + (has(S, 'oak') ? 2 : 0);
function makeOffers(S) {
	const kept = S.keep != null ? S.offers[S.keep] : null;   // (the monster kept from the shop before: it takes the first place of the new one)
	const out = []; for (let i = 0; i < offersFor(S); i++) { const r = pickMon(() => roll(S), S.level); out.push({ r, price: ROSTER[r].price }); }
	if (kept) { out[0] = kept; S.keep = 0; } else S.keep = null;
	S.offers = out;
	const free = TRAINERS.filter((t) => !S.trainers.includes(t.id)), hire = [];
	for (let i = 0; i < TRAINER_OFFERS && free.length; i++) { const t = free.splice(Math.floor(roll(S) * free.length), 1)[0]; hire.push({ id: t.id, price: t.price }); }
	S.hire = hire;
	makeItems(S);
}
// What a house team is worth, tuned on a bot's runs (2026-12-10): the bosses of sets 1 and 2 were the hardest fights of a
// run (56% and 54% won) while an ordinary level from set 3 on was never lost. So those 2 bosses field a smaller team, and
// ordinary levels field 8% more for each set past the second. (A house team is written into a run's recipe when it is
// fought, so this changes no recorded run.)
export const HOUSE_EARLY_BOSS = 0.8, HOUSE_LATE = 0.08;
/**
 * One of the 3 teams offered at a level when no shadow is on hand (k: 0, 1, 2): the same for the same seed, level and k,
 * and worth about what a player could field by then.
 */
export function houseTeam(seed, level, k = 0) {
	const rnd = rngFrom(hash('house:' + seed + ':' + level + ':' + k));
	let budget = (1 + 4.5 * level) * (isBoss(level) && setOf(level) <= 2 ? HOUSE_EARLY_BOSS : 1) * (isBoss(level) ? 1 : 1 + HOUSE_LATE * Math.max(0, setOf(level) - 2));
	const team = [], cap = capFor(level);
	for (let n = 0; n < 60 && team.length < cap; n++) { const r = pickMon(rnd, level); if (ROSTER[r].price <= budget * 0.6 + 2 && ROSTER[r].price <= budget && !team.some((u) => u.r === r)) { team.push({ r, lv: 1 }); budget -= ROSTER[r].price; } }
	if (!team.length) team.push({ r: BY_TIER[1][Math.floor(rnd() * BY_TIER[1].length)], lv: 1 });
	for (let n = 0; n < 40; n++) { const u = team[Math.floor(rnd() * team.length)], cost = ROSTER[u.r].price * u.lv; if (u.lv < MAX_LV && cost <= budget) { u.lv++; budget -= cost; } }
	// (from set 4 a house team's monsters hold items: 1 of them, and 2 from set 7)
	for (let n = Math.floor((setOf(level) - 1) / 3), tries = 0; n > 0 && tries < 20; tries++) { const u = team[Math.floor(rnd() * team.length)], it = Math.floor(rnd() * ITEMS.length); if (u.it == null) { u.it = it; n--; } }
	return team;
}
/** That house team's trainers: none in the first 2 sets, then 1, then 2 (ones that suit its monsters when there are any). */
export function houseTrainers(seed, level, k = 0) {
	const n = Math.min(2, Math.floor((setOf(level) - 1) / 2)), out = [];
	if (!n) return out;
	const rnd = rngFrom(hash('housetr:' + seed + ':' + level + ':' + k)), team = houseTeam(seed, level, k);
	const fit = TRAINERS.filter((t) => t.of && team.some((u) => ROSTER[u.r].types.some((x) => t.of.includes(x))));
	const pool = fit.length ? fit : TRAINERS.filter((t) => t.of);
	for (let i = 0; i < n && pool.length; i++) out.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
	return out;
}
/** ... and the numbers they carry: what a player at that level would plausibly have (a few coins held, a few monsters sold, a full team, no loss). */
export function houseNums(seed, level, k = 0) {
	const set = setOf(level);
	return houseTrainers(seed, level, k).map((id) => (id === 'surge' ? Math.floor((level - 1) / PER_SET) : id === 'erika' ? 4 : id === 'agatha' ? Math.min(15, 2 * set) : 0));
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s || !ROSTER) return null;
	const S = { v: 1, rev: RULES_REV, roster: ROSTER_V, seed: s, level: 1, phase: 'shop', round: 1, wins: 0, losses: 0, hearts: HEARTS, coins: START_COINS, team: Array(SLOTS).fill(null), trainers: [], tn: {}, sold: 0, dex: [],
		offers: [], hire: [], items: [], keep: null, rerolls: 0, total: 0, n: 0, rs: hash('shadowcircuit:' + s), acts: '', last: null };
	makeOffers(S);
	return S;
}
/** The seed of the fight a run would have now (its round's). */
export const fightSeed = (S) => 'sc-' + hash('fight:' + S.seed + ':' + S.round).toString(36);
/** A rough measure of a line's strength with these trainers (their numbers; a boss's levels): the sum of its figurines' numbers, over 10. For the choice of 3 teams. */
export function power(team, trainers = [], extra = 0, nums = []) {
	let n = 0;
	const bonus = lineBonus(team, trainers, nums), rigs = lineRigs(team, trainers, nums);
	team.forEach((u, i) => { const s = statsOf(u, bonus[i] + extra); if (rigs[i].tune && rigs[i].tune.hp) s.maxHP = Math.floor(s.maxHP * rigs[i].tune.hp / 100); n += s.maxHP + s.atk + s.def + s.spa + s.spd + s.spe; });
	return Math.round(n / 10);
}
/** Where on a team (a run's, or its view's) a shop monster of kind r would be merged: its highest monster of that kind below the top level. -1: nowhere. */
export function mergeTarget(S, r) {
	let best = -1;
	S.team.forEach((u, k) => { if (u && u.r === r && u.lv < MAX_LV && k < capFor(S.level) && (best < 0 || u.lv > S.team[best].lv)) best = k; });
	return best;
}
export const teamOf = (S) => S.team.filter(Boolean).map((u) => (u.it != null ? { r: u.r, lv: u.lv, it: u.it } : { r: u.r, lv: u.lv }));
export const trainCost = (u, S) => (u.lv >= MAX_LV ? null : Math.max(1, ROSTER[u.r].price * u.lv - (S && has(S, 'daycare') ? 1 : 0)));
/** What selling a unit gives back: half of what was spent on it (all of it with Bill). S: the run, or its view. */
export const sellValue = (u, S) => (S && S.trainers.includes('bill') ? u.spent : Math.floor(u.spent / 2));
export const rerollCost = (S) => (has(S, 'bill') && S.rerolls === 0 ? 0 : REROLL);
/** What the fight a run is about to have would be given: {round, mt, mn, boss} (the foe's trainers come with the foe). */
export const fightOf = (S) => ({ round: S.round, mt: S.trainers.slice(), mn: trainerNums(S), boss: bossBonus(S.level), br: isBoss(S.level) && !has(S, 'n') ? bossRule(S.seed, S.level).id : null });   // (N: bosses fight by no rule)

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (S.phase !== 'shop') return no('not now');
	const cap = capFor(S.level), slot = (x) => Number.isInteger(x) && x >= 0 && x < cap;
	if (a.t === 'buy') {
		const i = a.i, o = S.offers[i];
		if (!Number.isInteger(i) || !o) return no('nothing there');
		const at = a.at == null ? S.team.findIndex((u, k) => !u && k < cap) : a.at;
		if (!slot(at)) return no(a.at == null ? 'your team is full: sell a monster first' : 'no such place on your team');
		if (S.team[at]) return no('that place is taken');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; S.team[at] = { r: o.r, lv: 1, spent: o.price }; S.offers[i] = null; if (S.keep === i) S.keep = null; S.acts += 'b' + A64[i] + A64[at];
		const fresh = !S.dex.includes(o.r);   // (Prof. Oak pays for a kind of monster not bought before in this run)
		if (fresh) { S.dex.push(o.r); if (has(S, 'oak')) S.coins += 1; }
		return { ok: true, at, fresh: fresh && has(S, 'oak') };
	}
	// KEEP: one monster of the shop is kept: it is still there after a reroll and in the next shop, until it is bought or
	// let go (asked again of the same one). One at a time. (A new action: runs recorded before it have none.)
	if (a.t === 'keep') {
		const i = a.i;
		if (!Number.isInteger(i) || !S.offers[i]) return no('nothing there');
		S.keep = S.keep === i ? null : i; S.acts += 'k' + A64[i];
		return { ok: true, kept: S.keep === i };
	}
	// MERGE: a shop monster of a kind you already have is fed to yours, which goes up a star for the shop price (training
	// it from 2 stars to 3 costs twice that). It needs no free place. (A new action: runs recorded before it have none.)
	if (a.t === 'merge') {
		const i = a.i, o = S.offers[i];
		if (!Number.isInteger(i) || !o) return no('nothing there');
		const at = a.at == null ? mergeTarget(S, o.r) : a.at, u = slot(at) ? S.team[at] : null;
		if (!u || u.r !== o.r) return no('you have no monster of that kind');
		if (u.lv >= MAX_LV) return no('it is at its top level');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; u.spent += o.price; u.lv++; S.offers[i] = null; if (S.keep === i) S.keep = null; S.acts += 'g' + A64[i] + A64[at];
		return { ok: true, at };
	}
	// GIVE: an item of the shop is bought onto one of your monsters (what it held before is thrown away)
	if (a.t === 'give') {
		const i = a.i, o = S.items[i], u = slot(a.at) ? S.team[a.at] : null;
		if (!Number.isInteger(i) || !o) return no('nothing there');
		if (!u) return no('pick one of your monsters to hold it');
		if (u.it === o.it) return no('it already holds one');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; u.spent += o.price; u.it = o.it; S.items[i] = null; S.acts += 'i' + A64[i] + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'sell') {
		if (!slot(a.at) || !S.team[a.at]) return no('nothing there');
		S.coins += sellValue(S.team[a.at], S); S.team[a.at] = null; S.sold++; S.acts += 's' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'move') {
		if (!slot(a.a) || !slot(a.b) || a.a === a.b) return no('no such place on your team');
		if (!S.team[a.a] && !S.team[a.b]) return no('nothing there');
		[S.team[a.a], S.team[a.b]] = [S.team[a.b], S.team[a.a]]; S.acts += 'm' + A64[a.a] + A64[a.b];
		return { ok: true };
	}
	if (a.t === 'train') {
		const u = slot(a.at) ? S.team[a.at] : null;
		if (!u) return no('nothing there');
		const cost = trainCost(u, S);
		if (cost == null) return no('it is at its top level');
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; u.spent += cost; u.lv++; S.acts += 't' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'hire') {
		const i = a.i, o = S.hire[i];
		if (!Number.isInteger(i) || !o) return no('nobody there');
		if (S.trainers.length >= MAX_TRAINERS) return no('you have ' + MAX_TRAINERS + ' trainers: let one go first');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; S.trainers.push(o.id); S.hire[i] = null; S.acts += 'h' + A64[i];
		return { ok: true };
	}
	if (a.t === 'fire') {
		const i = a.i, id = Number.isInteger(i) ? S.trainers[i] : null;
		if (!id) return no('nobody there');
		S.trainers.splice(i, 1); delete S.tn[id]; S.coins += Math.floor(trainer(id).price / 2); S.acts += 'x' + A64[i];   // (a count a trainer kept leaves with them)
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'fight') {
		const mine = teamOf(S), foe = cleanTeam(a.foe), ft = cleanTrainers(a.ft), fn = ft ? cleanNums(a.fn, ft.length) : null;
		if (!mine.length) return no('put a monster on your team first');
		if (!foe || !ft || !fn) return no('that is not a team');
		const stake = a.bounty == null ? 0 : a.bounty;   // (the bounty on the team picked: paid for beating it)
		if (!Number.isInteger(stake) || stake < 0 || stake > BOUNTY_MAX) return no('that is not a bounty');
		const bseed = fightSeed(S), level = S.level, boss = bossBonus(level), br = boss && !has(S, 'n') ? bossRule(S.seed, level).id : null, o = { round: S.round, mt: S.trainers.slice(), mn: trainerNums(S), ft, fn, boss, br };
		const b = simulate(mine, foe, bseed, o);
		S.n++;
		S.acts += (stake ? 'F' + A64[stake] : 'f') + A64[foe.length] + foe.map((u) => A64[u.r >> 6] + A64[u.r & 63] + A64[u.lv + (u.it != null ? (u.it + 1) << 2 : 0)]).join('') + A64[ft.length] + ft.map((id, k) => A64[TRAINER_AT[id]] + A64[fn[k]]).join('');
		const by = typeof a.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(a.by) ? a.by : '';
		// what the trainers pay (pay: [[trainer, coins]], for the table to tell)
		let coins = ROUND_COINS, healed = 0, joined = null, trained = null, handed = null;
		const pay = [], give = (id, n) => { if (has(S, id) && n > 0) { pay.push([id, n]); coins += n; } };
		give('giovanni', Math.min(6, b.report.a.reduce((n, r) => n + r[1], 0)));
		give('steven', Math.min(5, Math.floor(S.coins / 5)));
		if (b.win) {
			S.wins++; S.total = S.wins; coins += WIN_COINS + (boss ? BOSS_COINS : 0) + stake;
			give('valerie', mine.filter((u) => ROSTER[u.r].types.includes('Fairy')).length);
			if (has(S, 'cynthia') && b.report.a.every((r) => r[2])) S.tn.cynthia = (S.tn.cynthia | 0) + 1;
			if (boss && has(S, 'joy') && S.hearts < HEARTS) { S.hearts++; healed = 1; }
		} else { S.losses++; S.hearts--; }
		S.level = Math.min(LEVELS, S.wins + 1);
		if (b.win && boss && S.wins < LEVELS) {
			if (has(S, 'daycare')) { const at = S.team.findIndex((u) => u && u.lv < MAX_LV); if (at >= 0) { S.team[at].lv++; trained = at; } }
			if (has(S, 'wallace')) { const at = S.team.findIndex((u) => u && u.it == null); if (at >= 0) { const it = Math.floor(rngFrom(hash('wallace:' + S.seed + ':' + S.n))() * ITEMS.length); S.team[at].it = it; handed = { at, it }; } }
			if (has(S, 'silver')) { const at = S.team.findIndex((u, k) => !u && k < capFor(S.level)); if (at >= 0) { S.team[at] = { r: foe[0].r, lv: 1, spent: 0 }; joined = { at, r: foe[0].r }; if (!S.dex.includes(foe[0].r)) S.dex.push(foe[0].r); } }
		}
		S.last = { n: S.n, round: S.round, level, set: setOf(level), stage: stageOf(level), boss, br, mine, foe, mt: o.mt, mn: o.mn, ft, fn, bseed, steps: b.steps, turns: b.turns, report: b.report, arena: arenaFor(S.round), win: b.win, by, coins, pay, stake, bounty: b.win ? stake : 0, healed, joined, trained, handed, wins: S.wins, hearts: S.hearts };
		if (S.wins >= LEVELS) S.phase = 'won';
		else if (S.hearts <= 0) S.phase = 'lost';
		else { S.round++; S.coins += coins; S.rerolls = 0; makeOffers(S); }
		return { ok: true, battle: b };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): not the seed, nor the shops to come. A fight is shown by Poketactica's page from fightRecipe(last). */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, roster: S.roster, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, round: S.round, wins: S.wins, losses: S.losses, hearts: S.hearts,
		set: setOf(S.level), stage: stageOf(S.level), boss: bossBonus(S.level), bossRule: (({ id, name, text }) => ({ id, name, text, off: has(S, 'n') }))(bossRule(S.seed, S.level)), coins: S.coins, cap: capFor(S.level), team: S.team.map((u) => (u ? { ...u } : null)), trainers: S.trainers.slice(), tn: trainerNums(S), sold: S.sold,
		offers: S.offers.map((o) => (o ? { ...o } : null)), items: S.items.map((o) => (o ? { ...o } : null)), keep: S.keep == null ? null : S.keep, hire: S.hire.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), total: S.total, n: S.n,
		last: S.last ? { ...S.last, mine: S.last.mine.map((u) => ({ ...u })), foe: S.last.foe.map((u) => ({ ...u })), mt: S.last.mt.slice(), mn: S.last.mn.slice(), ft: S.last.ft.slice(), fn: S.last.fn.slice(), pay: S.last.pay.map((x) => x.slice()), joined: S.last.joined ? { ...S.last.joined } : null, handed: S.last.handed ? { ...S.last.handed } : null, report: S.last.report ? JSON.parse(JSON.stringify(S.last.report)) : null } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + ' · set ' + setOf(S.level) + (isBoss(S.level) ? ' boss' : '') + ' · ' + S.hearts + (S.hearts === 1 ? ' heart' : ' hearts');
}
export const serialize = (S) => JSON.parse(JSON.stringify(S));
export function restore(o) {
	if (!o || typeof o !== 'object' || o.v !== 1 || o.rev !== RULES_REV || !cleanSeed(o.seed) || typeof o.acts !== 'string' || o.roster !== ROSTER_V) return null;
	const S = replay(o.seed, o.acts);   // a save is trusted only as far as its recipe replays
	if (!S || S.phase !== o.phase || S.level !== o.level || S.round !== o.round || S.coins !== o.coins) return null;
	if (S.last && o.last && typeof o.last.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(o.last.by)) S.last.by = o.last.by;   // (whose shadow it was is not in the recipe)
	return S;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'b') a = { t: 'buy', i: idx(), at: idx() };
		else if (c === 'g') a = { t: 'merge', i: idx(), at: idx() };
		else if (c === 'k') a = { t: 'keep', i: idx() };
		else if (c === 'i') a = { t: 'give', i: idx(), at: idx() };
		else if (c === 's') a = { t: 'sell', at: idx() };
		else if (c === 'm') a = { t: 'move', a: idx(), b: idx() };
		else if (c === 't') a = { t: 'train', at: idx() };
		else if (c === 'h') a = { t: 'hire', i: idx() };
		else if (c === 'x') a = { t: 'fire', i: idx() };
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 'f' || c === 'F') {
			const bounty = c === 'F' ? idx() : 0;
			const cnt = idx(), foe = []; for (let i = 0; i < cnt; i++) { const hi = idx(), lo = idx(), lv = idx(); foe.push(lv >> 2 ? { r: hi * 64 + lo, lv: lv & 3, it: (lv >> 2) - 1 } : { r: hi * 64 + lo, lv }); }
			const m = idx(), ft = [], fn = []; for (let i = 0; i < m; i++) { const t = TRAINERS[idx()]; ft.push(t ? t.id : '?'); fn.push(idx()); }
			a = { t: 'fight', foe, ft, fn, bounty };
		}
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
