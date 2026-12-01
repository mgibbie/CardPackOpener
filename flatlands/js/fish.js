// flatlands/js/fish.js — fishing. (Plans/FLATLANDS_PLAN.md section 6: "a rod plus bait. Each region and depth has
// its own catch table: food, potion ingredients, crates of loot, and one quest fish a day for the Wayfarer.")
//
// With a fishing rod in hand, Use with the cursor on water within F.CAST tiles casts (one bait is spent). After a
// wait (shorter in rain) there is a bite: Use again within F.BITE ticks lands it. Too soon, or too late, and it is
// gone. Walking off, or taking another thing in hand, reels the line in.
//   s.fish = { st: 0 none | 1 waiting | 2 a bite, tx, ty, t }
// What is caught is rolled from the table of the place the float lies in (the creatures' stream, s.rng).
// The Wayfarer wants one kind of fish a day (which, the seed says): bring one, once a day, for coins.
// Whole numbers only.
import { SUB, fdiv, clamp } from '../../site/plat/fixed.js';
import { mix } from '../../site/plat/rng.js';
import { T, WATER, liquidKind, liquidLevel } from './tiles.js';
import { M } from './move.js';
import { layerAt } from './world.js';
import { ITEMS, give, spend, count } from './items.js';
import { note, DAY, V } from './vitals.js';
import { roll } from './mods.js';
import { weatherAt } from './weather.js';

const TS = T * SUB;
export const F = Object.freeze({ CAST: 9, WAIT: 150, MORE: 240, BITE: 50, LEASH: 13, QUEST_COINS: 30 });
// [item, weight] by where the float lies
export const CATCH = Object.freeze({
	surface: [['minnow', 50], ['silverfin', 22], ['vine', 10], ['crate', 10], ['glowfish', 8]],
	frost: [['silverfin', 45], ['minnow', 25], ['frostcap', 12], ['crate', 12], ['glowfish', 6]],
	mire: [['minnow', 38], ['mirebell', 20], ['glowfish', 20], ['silverfin', 12], ['crate', 10]],
	deep: [['glowfish', 45], ['silverfin', 20], ['crate', 20], ['minnow', 15]],
});
export const QUEST_FISH = Object.freeze(['minnow', 'silverfin', 'glowfish']);
export const newFish = () => ({ fish: { st: 0, tx: 0, ty: 0, t: 0 }, questDay: -1 });

const isWater = (s, x, y) => { const v = s.liquid.get(x, y); return liquidKind(v) === WATER && liquidLevel(v) >= 4; };
const say = (s, text, kind) => note(s, (s.p.x >> 8) + 6, (s.p.y >> 8) - 10, text, kind);
/** Which table a float at tile (tx, ty) fishes from. */
export function tableAt(s, tx, ty) {
	if (!s.world || !s.world.surface) return 'surface';
	const layer = layerAt(s.world, clamp(tx, 0, s.w - 1), ty);
	if (layer !== 'surface' && layer !== 'sky') return 'deep';
	const region = s.world.regionAt(clamp(tx, 0, s.w - 1));
	return region === 'frostmere' ? 'frost' : region === 'mirewood' ? 'mire' : 'surface';
}
function rollCatch(s, table) {
	const lines = CATCH[table], total = lines.reduce((n, [, w]) => n + w, 0);
	let r = roll(s, total);
	for (const [k, w] of lines) { if (r < w) return k; r -= w; }
	return lines[0][0];
}
/** Use was pressed with a rod in hand, the cursor on tile (tx, ty). */
export function useRod(s, tx, ty) {
	const f = s.fish, p = s.p;
	if (f.st === 2) {   // landed
		const k = rollCatch(s, tableAt(s, f.tx, f.ty));
		const left = give(s.inv, k, 1);
		if (left) s.drops.push({ x: fdiv(p.x, TS), y: fdiv(p.y + M.H - 1, TS), k, n: 1 });
		s.stats.caught = (s.stats.caught || 0) + 1;
		say(s, '+1 ' + ITEMS[k].name.toLowerCase(), 'good');
		f.st = 0;
		return true;
	}
	if (f.st === 1) { f.st = 0; say(s, 'Too soon: the line comes in empty', 'hurt'); return true; }
	const cx = fdiv(p.x + (M.W >> 1), TS), cy = fdiv(p.y + (M.H >> 1), TS);
	if (!isWater(s, tx, ty) || Math.abs(tx - cx) > F.CAST || Math.abs(ty - cy) > F.CAST) { say(s, 'Cast onto water, within ' + F.CAST + ' tiles', 'hurt'); return false; }
	if (!spend(s.inv, 'bait', 1)) { say(s, 'No bait', 'hurt'); return false; }
	const rain = weatherAt(s, tx * TS, ty * TS).k === 'rain';
	f.st = 1; f.tx = tx; f.ty = ty; f.t = fdiv(F.WAIT + roll(s, F.MORE), rain ? 2 : 1);
	return true;
}
/** The line's tick. rod: is a fishing rod in hand? */
export function stepFish(s, rod) {
	const f = s.fish;
	if (!f.st) return;
	const p = s.p, cx = fdiv(p.x + (M.W >> 1), TS), cy = fdiv(p.y + (M.H >> 1), TS);
	if (!rod || s.dead > 0 || !isWater(s, f.tx, f.ty) || Math.abs(f.tx - cx) > F.LEASH || Math.abs(f.ty - cy) > F.LEASH) { f.st = 0; return; }   // the line is reeled in
	if (--f.t > 0) return;
	if (f.st === 1) { f.st = 2; f.t = F.BITE; say(s, 'A bite!', 'good'); }
	else { f.st = 0; say(s, 'It got away', 'hurt'); }
}
/** A sodden crate, opened from the hand: coins and something useful. -> true */
export function openCrate(s) {
	const prizes = [['draught', 1], ['torch', 6], ['arrow', 20], ['copper_bar', 3], ['iron_bar', 2], ['rope', 8]], [k, n] = prizes[roll(s, prizes.length)], coins = 15 + roll(s, 46), p = s.p;
	for (const [key, q] of [['coin', coins], [k, n]]) { const left = give(s.inv, key, q); if (left) s.drops.push({ x: fdiv(p.x, TS), y: fdiv(p.y + M.H - 1, TS), k: key, n: left }); }
	say(s, '+' + coins + ' coins, +' + n + ' ' + ITEMS[k].name.toLowerCase(), 'good');
	return true;
}
/** The fish the Wayfarer wants today, and whether today's has been brought. */
export const questDayOf = (s) => fdiv(s.t + s.skip + fdiv(DAY * V.START_HOUR, 24), DAY);
export const questFish = (s) => QUEST_FISH[mix(s.seed, questDayOf(s) + 611953) % QUEST_FISH.length];
export const questOpen = (s) => s.questDay !== questDayOf(s);
/** Gives the Wayfarer today's fish (you are talking to them). -> true if it was taken */
export function giveQuest(s) {
	const who = s.talk >= 0 && s.folk[s.talk] && !s.folk[s.talk].away ? s.folk[s.talk].k : '';
	if (who !== 'wayfarer' || !questOpen(s) || count(s.inv, questFish(s)) < 1) return false;
	spend(s.inv, questFish(s), 1); give(s.inv, 'coin', F.QUEST_COINS);
	s.questDay = questDayOf(s); s.stats.quests = (s.stats.quests || 0) + 1;
	return true;
}
