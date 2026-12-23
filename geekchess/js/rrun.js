// geekchess/js/rrun.js — the ROOKERY-LIKE RUN (Plans/GEEK_CHESS_PLAN.md stage 5; the owner's study of The Rookery,
// Desktop/Research/geekchess/rookery_rules.md). Pure and deterministic like run.js (which dispatches here for mode 'rook'):
//   3 acts, each: shop, fight, shop, fight, EVENT, shop, fight, shop, fight, shop, BOSS. A fight is lost by losing your
//   King, having no move, or running out of turns; the HEART SHIELD takes one loss (no reward; the run goes on); a second
//   loss ends the run. A boss won mends a broken shield. Win the third act's boss to win the run.
//   You start with a King, a queen, a rook, two knights, two bishops and five pawns (squad: the pawns and the queen, rook,
//   a bishop and a knight; reinforcements: a bishop and a knight), 200 gold, one consumable, a starting relic (1 of 5)
//   and a boost (1 of 3). Slots: squad 5 (the pawns share one), reinforcements 2, relics 3, consumables 5.
//   Energy: 3 at the start of each fight, never carried over. Drops cost 1 energy (and are your move); boosted moves 1.
//   Losses in a fight are not permanent: the board is set from what you own every fight.
//   After a win: gold (about 50; a boss 150), a consumable, and one of 3: two things of one rarity (common 50 / uncommon 35 /
//   rare 15 in 100, with a pity counter; bosses and elites rare) or some gold. The shop: 3 things (two of the reward kinds,
//   one consumable), slots for sale; no reroll. Fight difficulty: 6 + fights and events so far + the act.
//
//   newRun({ seed, level }) -> run       runActions(run)       runAct(run, a) -> the next run
//   a: { k: 'starter', i } | { k: 'take', i } (-1: none) | { k: 'buy', i } | { k: 'slot', what: 'squad'|'reserve'|'relic' }
//      | { k: 'put', i, to: 'squad'|'reserve'|'bench' } | { k: 'discard', i } (a relic) | { k: 'next' } | { k: 'choose', i }
//      | { k: 'move', a } (a fight's action) | { k: 'resign' }
import * as E from './engine.js';
import { PIECES } from './content/pieces.js';
import { ITEMS } from './content/items.js';
import { RELICS, STARTER_RELICS } from './content/relics.js';
import { BOOSTS } from './content/boosts.js';
import { POTIONS, COMMON_POTIONS } from './content/potions.js';
import { FAMILIES, BOSSES_R } from './content/rfights.js';
import { RULESETS } from './content/rulesets.js';
import { streams, hashStr } from '../../site/plat/rng.js';

/** TUNE: the balance knob (stage 7; tools/geekchess-sim.mjs tries values): the opponent's strength, 1 = as tuned. */
export const TUNE = { foe: 1 };
// ENDLESS (the owner, 2026-12-23: for all four rulesets, no extra stars): a won run may go on ({ k: 'endless' }) against ever
// harder opponents; its stars stay what the run had earned when it was won (run.starsWon).
export const RRUN = Object.freeze({
	ACTS: 3, NODES: ['shop', 'fight', 'shop', 'fight', 'event', 'shop', 'fight', 'shop', 'fight', 'shop', 'boss'],
	GOLD: 200, ENERGY: 3, SLOTS: { squad: 5, reserve: 2, relic: 3, potion: 5 }, MAX: { squad: 15, reserve: 5, pawns: 16 },
	SLOT_PRICE: { squad: 50, reserve: 50, relic: 150 }, BASE: { common: 50, uncommon: 100, rare: 200 }, POTION_PRICE: { common: 32, rare: 64 },
	FIGHT_GOLD: 50, BOSS_GOLD: 150, CHOICE_GOLD: { common: 25, uncommon: 50, rare: 75 }, TURNS: 26, BOSS_TURNS: 60,
	STARS: { MATCH: 2, BOSS: 5, WIN: 25 },
});
const rng = (run, name) => streams(run.seed)(name);
const nodeKey = (run) => `${run.act}:${run.node}`;
const relicRun = (k) => (RELICS[k] && RELICS[k].run) || {};
const sumRun = (run, prop) => run.relics.reduce((a, r) => a + (relicRun(r.k)[prop] || 0), 0);
const hasRun = (run, prop) => run.relics.some((r) => relicRun(r.k)[prop]);
export const slotsOf = (run) => ({ ...run.slots, potion: run.slots.potion + sumRun(run, 'potionSlots') });
const isPawn = (t) => t === 'P';

// ---------------------------------------------------------------- the run
export function newRun({ seed = 1, level = 1, ladder = 0 } = {}) {
	const run = {
		rev: 1, mode: 'rook', seed: typeof seed === 'string' ? hashStr(seed) : seed >>> 0, seedStr: String(seed), level,
		ladder, act: 1, node: -1, phase: 'start', gold: ladder >= 7 ? 100 : RRUN.GOLD, shield: true,   // (ascension 7: 100 gold)
		slots: { ...RRUN.SLOTS, potion: ladder >= 2 ? 3 : RRUN.SLOTS.potion, squad: ladder >= 4 ? 4 : RRUN.SLOTS.squad, reserve: ladder >= 8 ? 1 : RRUN.SLOTS.reserve },   // (ascensions 2, 4, 8)
		roster: [], nextRid: 1, relics: [], boosts: {}, potions: [], match: null, fight: null, shop: null, reward: null, event: null,
		start: null, count: 0, recent: [], seen: [], harder: [], grail: 0, pity: 0, won: 0, bosses: 0, bossesMet: [], log: [], last: null,
	};
	for (const [type, at] of [...(ladder >= 1 ? [] : [['Q', 'squad']]), ['R', 'squad'], ['N', 'squad'], ['B', 'squad'], ['B', 'reserve'], ['N', 'reserve'], ['P', 'squad'], ['P', 'squad'], ['P', 'squad'], ['P', 'squad'], ['P', 'squad']]) run.roster.push({ rid: run.nextRid++, type, at });
	const r = rng(run, 'start');
	run.potions.push(r.pick(COMMON_POTIONS));
	run.start = { relics: STARTER_RELICS.slice() };
	return run;
}
/** The pieces of a container. */
const inC = (run, c) => run.roster.filter((p) => p.at === c);
const squadRoom = (run, type) => (isPawn(type) ? inC(run, 'squad').filter((p) => isPawn(p.type)).length < RRUN.MAX.pawns : inC(run, 'squad').filter((p) => !isPawn(p.type)).length < run.slots.squad - 1);
/** A piece gained: to the squad if it has room, else the reinforcements, else the bench. */
function addPiece(run, type) {
	const at = squadRoom(run, type) ? 'squad' : inC(run, 'reserve').length < run.slots.reserve ? 'reserve' : 'bench';
	run.roster.push({ rid: run.nextRid++, type, at });
}

// ---------------------------------------------------------------- actions
export function runActions(run) {
	const out = [];
	if (run.phase === 'won' && !run.endless) out.push({ k: 'endless' });
	if (run.phase === 'start') run.start.relics.forEach((_, i) => out.push({ k: 'starter', i }));
	else if (run.phase === 'reward' || run.phase === 'boost0') { (run.reward.offers || []).forEach((o, i) => { if (o) out.push({ k: 'take', i }); }); out.push({ k: 'take', i: -1 }); }
	else if (run.phase === 'event') run.event.choices.forEach((c, i) => { if (c.ok) out.push({ k: 'choose', i }); });
	else if (run.phase === 'shop') {
		out.push({ k: 'next' });
		run.shop.items.forEach((o, i) => { if (o && canBuy(run, o)) out.push({ k: 'buy', i }); });
		for (const what of ['squad', 'reserve', 'relic']) if (canSlot(run, what)) out.push({ k: 'slot', what });
		run.roster.forEach((p, i) => { for (const to of ['squad', 'reserve', 'bench']) if (p.at !== to && canPut(run, p, to)) out.push({ k: 'put', i, to }); });
		run.relics.forEach((_, i) => out.push({ k: 'discard', i }));
	}
	return out;
}
const same = (x, a) => x.k === a.k && x.i === a.i && x.what === a.what && x.to === a.to;
function canPut(run, p, to) {
	if (to === 'bench') return true;
	if (to === 'reserve') return inC(run, 'reserve').length < run.slots.reserve;
	return squadRoom(run, p.type);
}
export const slotPrice = (run, what) => Math.round(RRUN.SLOT_PRICE[what] * (1 - sumRun(run, 'shopOff')));
function canSlot(run, what) {
	if (run.gold < slotPrice(run, what)) return false;
	if (what === 'squad') return run.slots.squad < RRUN.MAX.squad;
	if (what === 'reserve') return run.slots.reserve < RRUN.MAX.reserve;
	return true;
}
function canBuy(run, o) {
	if (run.gold < o.price) return false;
	if (o.what === 'relic') return run.relics.length < run.slots.relic && !run.relics.some((r) => r.k === o.key);
	if (o.what === 'potion') return run.potions.length < slotsOf(run).potion;
	return true;
}

export function runAct(prev, a) {
	const run = clone(prev);
	run.log.push(a);
	if (a.k === 'move') { if (run.phase !== 'fight') throw new Error('no fight on'); run.match = E.act(run.match, a.a); if (run.match.result) settle(run); return run; }
	if (a.k === 'resign') { if (run.phase !== 'fight') throw new Error('no fight on'); run.match = { ...run.match, result: { winner: 1, why: 'resigned' } }; settle(run); return run; }
	if (!runActions(prev).some((x) => same(x, a))) throw new Error('not now: ' + JSON.stringify(a));
	if (a.k === 'starter') { gainRelic(run, run.start.relics[a.i]); run.start = null; startBoosts(run); return run; }
	if (a.k === 'take') {
		const o = a.i >= 0 ? run.reward.offers[a.i] : null;
		if (o) gain(run, o);
		const first = run.phase === 'boost0';
		run.reward = null;
		return first ? nextNode(run) : nextNode(run);
	}
	if (a.k === 'choose') { const c = run.event.choices[a.i]; run.event = null; return c.apply(run, rng(run, 'event:' + nodeKey(run) + ':' + a.i)) || nextNode(run); }
	if (a.k === 'buy') { const o = run.shop.items[a.i]; run.gold -= o.price; run.shop.items[a.i] = null; gain(run, o); return run; }
	if (a.k === 'slot') { run.gold -= slotPrice(run, a.what); run.slots[a.what]++; return run; }
	if (a.k === 'put') { run.roster[a.i].at = a.to; return run; }
	if (a.k === 'discard') { const r = run.relics.splice(a.i, 1)[0]; const d = relicRun(r.k).discard; if (d) lose(run, d(run)); return run; }
	if (a.k === 'next') { run.shop = null; return nextNode(run); }
	if (a.k === 'endless') { run.starsWon = starsFor(run); run.endless = 1; run.bossesMet = []; return nextNode(run); }
	throw new Error('unknown run action ' + a.k);
}
const clone = (o) => { const { match, event, ...rest } = o; const c = structuredClone(rest); c.match = match; c.event = event; return c; };

// ---------------------------------------------------------------- the path
function startBoosts(run) {
	const r = rng(run, 'boost0'), offers = [];
	for (let i = 0; i < 3; i++) { const rare = r.chance(1, 3); const b = pickBoost(run, r, rare ? 'rare' : 'uncommon', offers.map((o) => o.key)) || pickBoost(run, r, 'uncommon', offers.map((o) => o.key)); if (b) offers.push({ what: 'boost', key: b }); }
	run.reward = { offers };
	run.phase = 'boost0';
}
/** On to the next node of the act: a shop, a fight, the event or the boss. */
function nextNode(run) {
	run.node++;
	if (run.node >= RRUN.NODES.length) { run.act++; run.node = 0; }
	const kind = RRUN.NODES[run.node];
	run.match = null; run.fight = null;
	if (kind === 'shop') { run.phase = 'shop'; run.shop = { items: shopItems(run) }; return run; }
	if (kind === 'event') return openEvent(run);
	return startFight(run, kind === 'boss' ? 'boss' : 'fight');
}
export const targetOf = (run) => 6 + run.count + run.act;
/** A fight: its family (or boss), its board, its rules, its turn limit. */
function startFight(run, kind) {
	const r = rng(run, 'fight:' + nodeKey(run) + ':' + kind), act = run.act;
	let target = targetOf(run) + (kind === 'elite' ? 3 : 0) + (run.harder.length ? run.harder[0] : 0);
	if (run.harder.length) run.harder = run.harder.slice(1);
	let fam = null, boss = null, turns;
	if (kind === 'boss') {
		const pool = Object.keys(BOSSES_R).filter((k) => !run.bossesMet.includes(k) && (!BOSSES_R[k].acts || BOSSES_R[k].acts.includes(act)));
		boss = r.pick(pool.length ? pool : Object.keys(BOSSES_R));
		run.bossesMet.push(boss);
		turns = RRUN.BOSS_TURNS;
	} else {
		const fams = Object.keys(FAMILIES).filter((k) => !run.recent.includes(FAMILIES[k].name));
		let near = fams.filter((k) => Math.abs(FAMILIES[k].diff - target) <= 2);
		if (!near.length) near = fams.filter((k) => Math.abs(FAMILIES[k].diff - target) <= 4);
		if (!near.length) near = fams.slice().sort((a, b) => Math.abs(FAMILIES[a].diff - target) - Math.abs(FAMILIES[b].diff - target)).slice(0, 3);
		fam = r.pick(near);
		run.recent = [...run.recent, FAMILIES[fam].name].slice(-6);
		turns = Math.max(12, RRUN.TURNS + (act === 1 ? 1 : act === 3 ? -1 : 0) + 3 * Math.max(-3, Math.min(3, FAMILIES[fam].diff - target)));
		turns = Math.ceil(turns * (1 - ((run.ladder || 0) >= 8 ? 0.1 : (run.ladder || 0) >= 3 ? 0.05 : 0)));   // (ascensions 3 and 8: fewer turns)
	}
	run.fight = { kind, family: fam, boss, target, turns };
	run.match = buildMatch(run, r);
	run.phase = 'fight';
	run.potionsBefore = run.potions.slice();
	if (run.match.result) settle(run);
	return run;
}
/** Your squares: the King on e1, pawns along rank 2 (then 3), pieces along rank 1 (then 3, 4); a close fight a rank nearer. */
function myLayout(run) {
	const order = [3, 4, 2, 5, 1, 6, 0, 7], sq = (x, y) => y * 8 + x;
	const pawns = [...order.map((x) => sq(x, 1)), ...order.map((x) => sq(x, 2))];
	const pieces = [...order.filter((x) => x !== 4).map((x) => sq(x, 0)), ...order.map((x) => sq(x, 2)), ...order.map((x) => sq(x, 3))];
	return { king: sq(4, 0), pawns, pieces };
}
/** Their army, worth about 1.4 x the difficulty, round their King on its back ranks (a herd: knights, no King). */
function foeArmy(run, r, F, B) {
	const act = run.act, value0 = B ? (B.big ? 10 : 12) + 12 * act : Math.round(1.4 * Math.max(run.fight.target, F.diff));
	const value = Math.max(1, Math.round(value0 * TUNE.foe));
	const out = [], taken = new Set(), sq = (x, y) => y * 8 + x;
	const free = (rows) => { const list = []; for (const y of rows) for (let x = 0; x < 8; x++) if (!taken.has(sq(x, y))) list.push([x, y]); return list; };
	const put = (type, rows) => { const f = free(rows); if (!f.length) return false; const [x, y] = f[r.int(f.length)]; taken.add(sq(x, y)); out.push({ type, x, y, side: 1 }); return true; };
	const back = F && F.close ? [5, 4] : [7, 6], front = F && F.close ? [4] : [6, 5];
	if (F && F.herd) { for (let i = 0; i < Math.max(3, Math.round(value / 3)); i++) put('N', [7, 6, 5]); return out; }
	const kx = r.pick([4, 6, 2]), ky = back[0];
	taken.add(sq(kx, ky)); out.push({ type: 'K', x: kx, y: ky, side: 1 });
	for (const dx of [-1, 0, 1]) if (kx + dx >= 0 && kx + dx < 8 && r.chance(3, 4)) { taken.add(sq(kx + dx, ky - 1)); out.push({ type: 'P', x: kx + dx, y: ky - 1, side: 1 }); }
	const pool = act === 1 ? ['P', 'N', 'B', 'R'] : ['P', 'N', 'B', 'R', 'Q'];
	let left = value - out.filter((p) => p.type === 'P').length;
	for (let guard = 0; left > 0 && guard < 40; guard++) {
		const fit = pool.filter((t) => PIECES[t].value <= left);
		if (!fit.length) break;
		const t = r.pick(fit);
		if (!put(t, t === 'P' ? front : back.concat(front))) break;
		left -= PIECES[t].value;
	}
	return out;
}
function buildMatch(run, r) {
	const f = run.fight, F = f.family && FAMILIES[f.family], B = f.boss && BOSSES_R[f.boss];
	const ban = F && F.ban, L = myLayout(run), setup = [{ type: 'K', side: 0, x: L.king % 8, y: 0 }];
	const foe = foeArmy(run, r, F, B), used = new Set([L.king, ...foe.map((p) => p.y * 8 + p.x)]);
	const squad = inC(run, 'squad').filter((p) => p.type !== ban);
	const pawns = squad.filter((p) => isPawn(p.type)), pieces = squad.filter((p) => !isPawn(p.type));
	const free = (list) => list.filter((q) => !used.has(q));
	free(L.pawns).slice(0, pawns.length).forEach((q, i) => { used.add(q); setup.push({ type: pawns[i].type, side: 0, x: q % 8, y: Math.floor(q / 8) }); });
	const pq = free(L.pieces).slice(0, pieces.length), order = pieces.map((p) => p.type);
	r.shuffle(order);
	pq.forEach((q, i) => { used.add(q); setup.push({ type: order[i], side: 0, x: q % 8, y: Math.floor(q / 8) }); });
	for (const p of foe) setup.push(p);
	const terrain = {};
	for (const [x, y] of (F && F.ducks) || []) if (!used.has(y * 8 + x)) terrain[y * 8 + x] = { k: 'duck' };
	const extra = { ...((F && F.rules) || {}), ...((B && B.rules) || {}) };
	if (B && B.every) extra.boss = { ...extra.boss, every: B.every[Math.min(run.act, 3) - 1] };
	if (ban) extra.noMove = { 0: [ban] };
	const goals = F && F.herd ? [{ k: 'extinct', type: 'N', side: 1 }, { k: 'royalCaptured' }] : [{ k: 'royalCaptured' }];
	goals.push({ k: 'turnLimit', n: f.turns, side: 0 });
	const rules = { ...RULESETS.rook, id: 'rook', ...extra, goals, drops: F && F.noDrops ? null : RULESETS.rook.drops };
	const boosts = {};
	for (const [t, k] of Object.entries(run.boosts)) boosts[t] = [k];
	const items = run.relics.filter((x) => Object.keys(ITEMS[x.k]).some((h) => h !== 'run' && typeof ITEMS[x.k][h] === 'function')).map((x) => x.k);
	const asc = run.ladder || 0, energy = run.grail > 0 ? 999 : (asc >= 9 ? 0 : asc >= 5 ? 1 : RRUN.ENERGY) + sumRun(run, 'startEnergy');   // (ascensions 5 and 9: less energy)
	return E.newMatch({
		rules, setup, seed: r.next(), terrain, items: [items, []], boosts: [boosts, {}], coins: [run.potions.slice(), []],
		reserve: [inC(run, 'reserve').filter((p) => p.type !== ban).map((p) => p.type), []], stockMax: [run.slots.reserve, 99],
		vars: [{ energy, potionSlots: slotsOf(run).potion }, {}],
	});
}
/** A fight over: a win's rewards; a loss the shield takes (the run goes on), or the end. */
function settle(run) {
	const m = run.match, res = m.result, f = run.fight, v = m.vars[0];
	run.match = null;
	if (run.grail > 0) run.grail--;
	if (res.winner !== 0) {
		if (run.shield) { run.shield = false; run.potions = run.potionsBefore || run.potions; run.last = { won: false, why: res.why, shielded: true }; if (f.kind !== 'boss') run.count++; return nextNode(run); }
		run.phase = 'lost'; run.last = { won: false, why: res.why }; return run;
	}
	run.potions = m.coins[0].slice();
	if (v.goldDouble) run.gold += Math.min(run.gold, 500) * Math.min(1, v.goldDouble);
	if (v.heal) run.shield = true;
	if (f.kind !== 'boss') run.count++;
	run.won++;
	const r = rng(run, 'reward:' + nodeKey(run) + ':' + f.kind);
	const lines = [], gold = Math.round((f.kind === 'boss' ? ((run.ladder || 0) >= 9 ? 75 : RRUN.BOSS_GOLD) : RRUN.FIGHT_GOLD) * (0.85 + 0.3 * r.next() / 4294967296));
	run.gold += gold; lines.push(['Fight gold', gold]);
	const hen = sumRun(run, 'gold'); if (hen) { run.gold += hen; lines.push(['Relics', hen]); }
	if (run.potions.length < slotsOf(run).potion) { const p = r.pick(COMMON_POTIONS); run.potions.push(p); lines.push([POTIONS[p].name, 0]); }
	if (hasRun(run, 'potionAfterFight') && run.potions.length < slotsOf(run).potion) run.potions.push(r.pick(COMMON_POTIONS));
	for (const x of run.relics) { const fe = relicRun(x.k).fightEnd; if (fe) for (const g of fe(run, r)) gain(run, g); }
	if (f.kind === 'boss') { run.bosses++; if (!run.shield) { run.shield = true; lines.push(['Heart shield mended', 0]); } }
	run.last = { won: true, why: res.why, lines, gold };
	if (f.kind === 'boss' && run.act >= RRUN.ACTS && !run.endless) { run.phase = 'won'; return run; }
	run.reward = { offers: rewardOffers(run, r, f.kind === 'boss' || f.kind === 'elite' ? 'rare' : null) };
	run.phase = 'reward';
	return run;
}

// ---------------------------------------------------------------- rewards and the shop
const owns = (run, type) => run.roster.some((p) => p.type === type);
const RANK = { common: 1, uncommon: 2, rare: 3, special: 4 };
function pickBoost(run, r, rarity, not = []) {
	const pool = Object.keys(BOOSTS).filter((k) => BOOSTS[k].rarity === rarity && !not.includes(k) && owns(run, BOOSTS[k].piece) && (!run.boosts[BOOSTS[k].piece] || RANK[BOOSTS[run.boosts[BOOSTS[k].piece]].rarity] < RANK[rarity]));
	return pool.length ? r.pick(pool) : null;
}
/** The weighted pool of one rarity (the study's weights; shop: no slots, shop-only relics allowed). */
function pool(run, rarity, shop) {
	const out = [], full = run.relics.length >= run.slots.relic, pawns = run.roster.filter((p) => isPawn(p.type)).length;
	const relics = (rar) => Object.keys(RELICS).filter((k) => RELICS[k].rarity === rar && !run.relics.some((x) => x.k === k) && (shop ? !RELICS[k].noShop : !RELICS[k].shopOnly));
	const boosts = (rar, w) => Object.keys(BOOSTS).filter((k) => BOOSTS[k].rarity === rar && owns(run, BOOSTS[k].piece) && (!run.boosts[BOOSTS[k].piece] || RANK[BOOSTS[run.boosts[BOOSTS[k].piece]].rarity] < RANK[rar])).map((k) => [{ what: 'boost', key: k }, w]);
	if (rarity === 'common') {
		out.push([{ what: 'piece', type: 'P' }, pawns >= 20 ? 0 : 10], [{ what: 'piece', type: 'N' }, 5], [{ what: 'piece', type: 'B' }, 5]);
		if (!shop) out.push([{ what: 'squad' }, run.slots.squad >= RRUN.MAX.squad ? 0 : 10]);
		out.push(...boosts('common', 1));
	} else if (rarity === 'uncommon') {
		out.push([{ what: 'piece', type: 'R' }, 12], [{ what: 'pawns2' }, pawns >= 20 ? 0 : 12]);
		if (!shop) out.push([{ what: 'reserve' }, run.slots.reserve >= RRUN.MAX.reserve ? 0 : 12]);
		if (!run.shield) out.push([{ what: 'heal' }, 12]);
		out.push(...boosts('uncommon', 1.5), ...relics('uncommon').map((k) => [{ what: 'relic', key: k }, full ? 0.7 : 1]));
	} else {
		out.push([{ what: 'piece', type: 'Q' }, 20], ...boosts('rare', 1), ...relics('rare').map((k) => [{ what: 'relic', key: k }, full ? 0.7 : 1]));
	}
	return out.filter(([, w]) => w > 0);
}
const offerKey = (o) => o.what + ':' + (o.key || o.type || '');
function draw(run, r, rarity, shop, not = []) {
	const p = pool(run, rarity, shop).filter(([o]) => !not.includes(offerKey(o)));
	if (!p.length) return null;
	return { ...p[r.weighted(p.map(([, w]) => w))][0], rarity };
}
function rollRarity(run, r) {
	const c = 0.5 - run.pity, u = c + 0.35, x = r.next() / 4294967296;
	const rarity = x < c ? 'common' : x < u ? 'uncommon' : 'rare';
	run.pity = Math.max(-0.3, Math.min(0.4, run.pity + (rarity === 'common' ? 0.1 : rarity === 'rare' ? -0.3 : 0)));
	return rarity;
}
function rewardOffers(run, r, force) {
	const rarity = force || rollRarity(run, r), a = draw(run, r, rarity, false), b = draw(run, r, rarity, false, a ? [offerKey(a)] : []);
	const gold = Math.round(RRUN.CHOICE_GOLD[rarity] * (0.9 + 0.2 * r.next() / 4294967296));
	return [a, b, { what: 'gold', n: gold, rarity }].filter(Boolean);
}
const priceOf = (run, o, r) => {
	const mod = o.what === 'piece' && (o.type === 'R' || o.type === 'Q') ? -0.25 : (o.what === 'piece' && o.type === 'P') || o.what === 'pawns2' ? -0.15 : 0;
	return Math.max(1, Math.round(RRUN.BASE[o.rarity] * (1 + mod) * (0.9 + 0.2 * r.next() / 4294967296) * (1 - sumRun(run, 'shopOff')) * ((run.ladder || 0) >= 6 ? 1.2 : 1)));   // (ascension 6: dearer)
};
function shopItems(run) {
	const r = rng(run, 'shop:' + nodeKey(run)), first = run.act === 1 && run.node === 0;
	const r1 = first ? 'common' : r.chance(2, 3) ? 'common' : 'uncommon';
	const r2 = first ? 'uncommon' : r1 === 'uncommon' ? 'rare' : r.chance(1, 2) ? 'uncommon' : 'rare';
	const a = draw(run, r, r1, true), b = draw(run, r, r2, true, a ? [offerKey(a)] : []);
	const items = [a, b].map((o) => (o ? { ...o, price: priceOf(run, o, r) } : null));
	const rareP = r.chance(1, 4), keys = Object.keys(POTIONS).filter((k) => POTIONS[k].rarity === (rareP ? 'rare' : 'common'));
	let pk = r.pick(keys), price = hasRun(run, 'freePotions') ? 0 : RRUN.POTION_PRICE[POTIONS[pk].rarity];
	if (price > run.gold && POTIONS[pk].rarity === 'rare') { pk = r.pick(COMMON_POTIONS); price = hasRun(run, 'freePotions') ? 0 : RRUN.POTION_PRICE.common; }
	items.push({ what: 'potion', key: pk, rarity: POTIONS[pk].rarity, price });
	return items;
}
/** Something gained: a piece, two pawns, a boost (it replaces that type's), a relic, a consumable, gold, a slot, the shield. */
function gain(run, o) {
	if (o.what === 'piece') addPiece(run, o.type);
	else if (o.what === 'pawns2') { addPiece(run, 'P'); addPiece(run, 'P'); }
	else if (o.what === 'boost') run.boosts[BOOSTS[o.key].piece] = o.key;
	else if (o.what === 'rareBoost') { const r = rng(run, 'rareboost:' + run.log.length + ':' + Object.keys(run.boosts).length), k = pickBoost(run, r, 'rare'); if (k) run.boosts[BOOSTS[k].piece] = k; }
	else if (o.what === 'relic') gainRelic(run, o.key);
	else if (o.what === 'potion') { if (run.potions.length < slotsOf(run).potion) run.potions.push(o.key); }
	else if (o.what === 'gold') run.gold += o.n;
	else if (o.what === 'squad') run.slots.squad = Math.min(RRUN.MAX.squad, run.slots.squad + (o.n || 1));
	else if (o.what === 'reserve') run.slots.reserve = Math.min(RRUN.MAX.reserve, run.slots.reserve + 1);
	else if (o.what === 'heal') run.shield = true;
}
function gainRelic(run, k) {
	if (run.relics.length >= run.slots.relic || run.relics.some((x) => x.k === k)) return;
	run.relics.push({ k });
	const p = relicRun(k).pickup;
	if (p) for (const g of p(run)) gain(run, g);
}
/** What letting a relic go costs: pieces of a type, or all the gold. */
function lose(run, list) {
	for (const l of list) {
		if (l.lose === 'gold') run.gold = 0;
		else for (let i = 0; i < l.n; i++) { const at = run.roster.findIndex((p) => p.type === l.lose); if (at >= 0) run.roster.splice(at, 1); }
	}
}

// ---------------------------------------------------------------- events (Geek Chess's own)
export const EVENTS = Object.freeze({
	tinker: { name: "The Tinkerer's Bench", text: 'A bench of strange tools, and plans for pieces that move in ways no one has tried.', choices: (run) => [
		{ text: 'Study the plans: a choice of boosts.', ok: true, apply: (run, r) => { const offers = []; for (let i = 0; i < 3; i++) { const b = pickBoost(run, r, 'uncommon', offers.map((o) => o.key)); if (b) offers.push({ what: 'boost', key: b }); } run.reward = { offers }; run.phase = 'reward'; return run; } },
		{ text: 'Tinker with everything: every boost you have is swapped for a random one.', ok: Object.keys(run.boosts).length > 0, apply: (run, r) => { for (const t of Object.keys(run.boosts)) { const pool = Object.keys(BOOSTS).filter((k) => BOOSTS[k].piece === t && BOOSTS[k].rarity !== 'special' && k !== run.boosts[t]); if (pool.length) run.boosts[t] = r.pick(pool); } } },
		{ text: 'Leave.', ok: true, apply: () => {} },
	] },
	well: { name: 'The Wishing Well', text: 'An old well. They say a coin in it buys a wish.', choices: (run) => [
		{ text: 'Throw in 75 gold: a random relic.', ok: run.gold >= 75 && run.relics.length < run.slots.relic, apply: (run, r) => { run.gold -= 75; const pool = Object.keys(RELICS).filter((k) => ['uncommon', 'rare'].includes(RELICS[k].rarity) && !RELICS[k].shopOnly && !run.relics.some((x) => x.k === k)); if (pool.length) gainRelic(run, r.pick(pool)); } },
		{ text: 'Walk on.', ok: true, apply: () => {} },
	] },
	shieldtrader: { name: 'The Shield Collector', text: 'A collector of rare armour eyes your heart shield.', choices: (run) => [
		{ text: 'Trade the shield for two queens (it is gone for good).', ok: run.shield, apply: (run) => { run.shield = false; run.noShield = 1; addPiece(run, 'Q'); addPiece(run, 'Q'); } },
		{ text: 'Trade the shield for a rare boost (it is gone for good).', ok: run.shield, apply: (run) => { run.shield = false; run.noShield = 1; gain(run, { what: 'rareBoost' }); } },
		{ text: 'Keep it.', ok: true, apply: () => {} },
	] },
	recruiter: { name: 'The Recruiting Desk', text: 'A sergeant offers fresh pawns, cheap: 15 gold each.', choices: (run) => [
		{ text: 'Recruit a pawn (15 gold).', ok: run.gold >= 15, apply: (run) => { run.gold -= 15; addPiece(run, 'P'); run.event = makeEvent(run, 'recruiter'); run.phase = 'event'; return run; } },
		{ text: 'That is enough.', ok: true, apply: () => {} },
	] },
	vault: { name: 'The Unwatched Vault', text: 'A vault stands open. Its guard is asleep — for now.', choices: () => [
		{ text: 'Grab 250 gold. Your next two fights will be much harder.', ok: true, apply: (run) => { run.gold += 250; run.harder = [4, 4]; } },
		{ text: 'Tiptoe away. Your next two fights will be a little easier.', ok: true, apply: (run) => { run.harder = [-2, -2]; } },
	] },
	spring: { name: 'The Bubbling Spring', text: 'Clear water bubbles up from the stones.', choices: (run) => [
		{ text: 'Drink: your heart shield is mended.', ok: !run.shield && !run.noShield, apply: (run) => { run.shield = true; } },
		{ text: 'Move on.', ok: true, apply: () => {} },
	] },
	promoter: { name: 'The Promoter', text: '"Five pawns for one queen! Today only!"', choices: (run) => [
		{ text: 'Trade five pawns for a queen.', ok: run.roster.filter((p) => isPawn(p.type)).length >= 5, apply: (run) => { lose(run, [{ lose: 'P', n: 5 }]); addPiece(run, 'Q'); } },
		{ text: 'No, thank you.', ok: true, apply: () => {} },
	] },
	pawnbroker: { name: 'The Pawnbroker', text: 'A dealer who buys anything, at a fair-ish price.', choices: (run) => [
		{ text: 'Sell a rook (100 gold).', ok: run.roster.some((p) => p.type === 'R'), apply: (run) => { lose(run, [{ lose: 'R', n: 1 }]); run.gold += 100; } },
		{ text: 'Sell your last relic (its worth).', ok: run.relics.length > 0, apply: (run) => { const x = run.relics.pop(); run.gold += RRUN.BASE[RELICS[x.k].rarity === 'rare' ? 'rare' : 'uncommon']; const d = relicRun(x.k).discard; if (d) lose(run, d(run)); } },
		{ text: 'Leave.', ok: true, apply: () => {} },
	] },
	elite: { name: 'An Elite Challenger', text: 'A champion blocks the way. Beat them for a rare reward — or slip past.', choices: () => [
		{ text: 'Fight! (a harder fight; a rare reward)', ok: true, apply: (run) => startFight(run, 'elite') },
		{ text: 'Slip past.', ok: true, apply: () => {} },
	] },
	boulder: { name: 'The Rolling Boulder', text: 'A boulder rolls toward three pawns. A stranger offers you a prize — if you take it now.', choices: () => [
		{ text: 'Save the pawns: they join you.', ok: true, apply: (run) => { addPiece(run, 'P'); addPiece(run, 'P'); addPiece(run, 'P'); } },
		{ text: 'Take the prize: the Field Manual.', ok: true, apply: (run) => { gainRelic(run, 'manual'); } },
	] },
	crate: { name: 'The Locked Crate', text: 'A crate with a heavy lock. Something rattles inside.', choices: (run) => [
		{ text: 'Break it with your heart shield: a rare relic.', ok: run.shield && run.relics.length < run.slots.relic, apply: (run, r) => { run.shield = false; const pool = Object.keys(RELICS).filter((k) => RELICS[k].rarity === 'rare' && !RELICS[k].shopOnly && !run.relics.some((x) => x.k === k)); if (pool.length) gainRelic(run, r.pick(pool)); } },
		{ text: 'Break it with a consumable: a rare relic.', ok: run.potions.length > 0 && run.relics.length < run.slots.relic, apply: (run, r) => { run.potions.pop(); const pool = Object.keys(RELICS).filter((k) => RELICS[k].rarity === 'rare' && !RELICS[k].shopOnly && !run.relics.some((x) => x.k === k)); if (pool.length) gainRelic(run, r.pick(pool)); } },
		{ text: 'Leave it.', ok: true, apply: () => {} },
	] },
});
function makeEvent(run, key) { const E2 = EVENTS[key]; return { key, name: E2.name, text: E2.text, choices: E2.choices(run).map((c) => ({ ...c, ok: !!c.ok })) }; }
function openEvent(run) {
	const r = rng(run, 'event:' + nodeKey(run)), left = Object.keys(EVENTS).filter((k) => !run.seen.includes(k));
	const key = r.pick(left.length ? left : Object.keys(EVENTS));
	run.seen.push(key); run.count++;
	run.event = makeEvent(run, key);
	run.phase = 'event';
	return run;
}
export const starsFor = (run) => run.starsWon ?? run.won * RRUN.STARS.MATCH + run.bosses * RRUN.STARS.BOSS + (run.phase === 'won' ? RRUN.STARS.WIN : 0);
