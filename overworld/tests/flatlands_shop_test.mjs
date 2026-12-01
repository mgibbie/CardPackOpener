// flatlands_shop_test.mjs — Flatlands: talking to people, buying and selling, herbs and brewing
// (flatlands/js/shop.js, npc.js, pack.js; Plans/FLATLANDS_PLAN.md section 5). Node only.
import { E, TL, IT, WD, world, word, run, pick, checker, hashJSON, J, TS, KINDS } from './flatlands_lib.mjs';

const A = checker(), K = TL.K, { N, STOCK, WORTH, RECIPES, ITEMS } = E;
const coins = (s) => IT.count(s.inv, 'coin'), have = (s, k) => IT.count(s.inv, k);

// n furnished houses side by side (as flatlands_npc_test's): house i's inside is x 2 + 14 i .. 11 + 14 i, y 3 .. 8
function town(n) {
	const rows = [];
	for (let y = 0; y < 10; y++) { let r = ''; for (let i = 0; i < n; i++) r += y < 2 ? '..............' : y === 2 || y === 9 ? '.############.' : '.#' + (y === 8 && i === 0 ? 'E' : '+') + '+++++++++#.'; rows.push(r); }
	const s = E.newGame(1, { world: world(rows), calm: 1 });
	E.setWall(s, 2, 8, TL.WL.stone);
	for (let i = 0; i < n; i++) { const x = 14 * i; E.setTile(s, x + 1, 7, K.door); E.setTile(s, x + 1, 8, K.door); E.setTile(s, x + 5, 4, K.torch); E.setTile(s, x + 4, 8, K.table); E.setTile(s, x + 6, 8, K.chair); }
	return s;
}
/** Stands the body beside a person (it is night: they keep still) and presses Use on them. */
function meet(s, k, names = 'use') {
	const i = s.folk.findIndex((f) => f.k === k), f = s.folk[i];
	s.p.x = f.x - 2 * TS; s.p.y = f.y - 2 * 256; s.p.vx = 0; s.p.vy = 0;
	run(s, '', 3);
	const c = E.bodyCentre(s.p), at = { ax: (f.x >> 8) + 6 - c.x, ay: (f.y >> 8) + 13 - c.y };
	E.step(s, word(s, '', at)); E.step(s, word(s, names, at)); E.step(s, word(s, '', at));
	return i;
}
/** A town with all three at home, at night (nobody walks). */
function settled() {
	const s = town(3);
	run(s, '', N.LOOK);
	IT.give(s.inv, 'coin', N.COINS); for (const k of ['sunpetal', 'dunebloom', 'frostcap', 'mirebell', 'glowmoss']) s.herbs[k] = 1;
	run(s, '', N.LOOK * 2);
	IT.spend(s.inv, 'coin', coins(s));
	s.skip += E.DAY / 2 + 3600;
	run(s, '', 2);
	return s;
}

// ---------------------------------------------------------------- what things are worth
{
	A(STOCK.every((q) => q.price > WORTH[q.k]), 'every price is more than the thing sells for: nothing bought is sold back for gain', J(STOCK.filter((q) => q.price <= WORTH[q.k])));
	const gain = RECIPES.filter((r) => r.out !== 'wood' && r.n * WORTH[r.out] > r.need.reduce((n, [k, q]) => n + WORTH[k] * q, 0));
	A(gain.length === 0 && WORTH.platform === 0, 'nothing made is worth more than what went into it (boards go back to the wood they were: they sell for nothing themselves)', J(gain.map((r) => r.out)));
	const cheapest = (k) => Math.min(...STOCK.filter((q) => q.k === k).map((q) => q.price), Infinity);
	const loop = RECIPES.filter((r) => r.need.every(([k]) => cheapest(k) < Infinity) && r.n * WORTH[r.out] > r.need.reduce((n, [k, q]) => n + cheapest(k) * q, 0));
	A(loop.length === 0, 'and nothing made from bought things sells for more than they cost', J(loop.map((r) => r.out)));
	A(WORTH.coin === 0 && WORTH.shard === 0 && WORTH.pick_worn === 0 && WORTH.copperleaf > WORTH.dirt && WORTH.ironbark > WORTH.copperleaf && WORTH.iron_bar === 3 * WORTH.ironbark, 'coins, life shards and the first tools are not for sale; ore is worth more the deeper it lies; a bar is worth its ore');
	A(Object.keys(ITEMS).every((k) => Number.isInteger(WORTH[k]) && WORTH[k] >= 0), 'every item has a worth, a whole number');
	A(STOCK[0].k === 'torch' && STOCK[0].who === 'trader' && STOCK[7].k === 'draught' && STOCK[7].who === 'herbalist' && STOCK[8].k === 'pot', 'the stock only grows at its end (a line\'s number is in the input tape)');
}
// ---------------------------------------------------------------- talking
{
	const s = settled();
	A(s.folk.length === 3 && s.talk === -1, 'three at home, nobody spoken to');
	const t = meet(s, 'trader');
	A(s.talk === t && E.talkingTo(s) === 'trader', 'Use with the cursor on someone talks to them');
	run(s, '', 30);
	A(s.talk === t, 'the talk lasts while you stand there');
	E.step(s, E.act(E.OPS.CLOSE));
	A(s.talk === -1, 'closing the pack ends it');
	meet(s, 'trader', 'alt');
	A(E.talkingTo(s) === 'trader', 'Alt (a right click) on them talks too');
	s.p.x += (N.HEAR + 3) * TS; run(s, '', 2);
	A(s.talk === -1, 'walking ' + (N.HEAR + 3) + ' tiles off ends it');
	// a weapon in hand is not swung at them
	IT.give(s.inv, 'sword_wood', 1); pick(s, 'sword_wood');
	meet(s, 'trader');
	A(E.talkingTo(s) === 'trader' && s.swing === 0, 'with a sword in hand, Use on someone talks: it is not swung');
	// the smart cursor finds someone just ahead
	E.step(s, E.act(E.OPS.CLOSE));
	const f = s.folk[1]; s.p.face = 1;
	const AIM = await import('../../flatlands/js/aim.js');
	const a = AIM.smartAim(s, { x: 1, y: 0 });
	A(E.folkAt(s, E.bodyCentre(s.p).x + a.ax, E.bodyCentre(s.p).y + a.ay) === 1 && f.k === 'trader', 'with no mouse, the cursor goes to someone just ahead: Use talks to them');
}
// ---------------------------------------------------------------- buying and selling
{
	const s = settled(), torch = STOCK.findIndex((q) => q.k === 'torch'), pot = STOCK.findIndex((q) => q.k === 'pot'), t0 = have(s, 'torch');
	IT.give(s.inv, 'coin', 20);
	E.step(s, E.act(E.OPS.BUY, torch, 2));
	A(coins(s) === 20 && have(s, 'torch') === t0, 'nothing is bought from nobody');
	meet(s, 'trader');
	E.step(s, E.act(E.OPS.BUY, torch, 2));
	A(coins(s) === 20 - 2 * STOCK[torch].price && have(s, 'torch') === t0 + 2 && s.stats.bought === 2, 'talking to the Trader: 2 torches for ' + 2 * STOCK[torch].price + ' coins');
	E.step(s, E.act(E.OPS.BUY, torch, 999));
	A(coins(s) === 20 - 6 * STOCK[torch].price && have(s, 'torch') === t0 + 6 && E.canBuy(s, torch) === 0, 'asked for more than the coins buy, you get what they buy (6 in all, 2 coins left)', J([coins(s), have(s, 'torch')]));
	IT.give(s.inv, 'coin', 100);
	E.step(s, E.act(E.OPS.BUY, pot, 1));
	A(have(s, 'pot') === 0 && E.canBuy(s, pot) === 0, 'the Trader does not sell the Herbalist\'s pot');
	// selling
	IT.give(s.inv, 'copperleaf', 10); IT.give(s.inv, 'iron_bar', 2);
	const c0 = coins(s), ore = s.inv.findIndex((x) => x && x.k === 'copperleaf'), bar = s.inv.findIndex((x) => x && x.k === 'iron_bar'), pk = s.inv.findIndex((x) => x && x.k === 'pick_worn');
	E.step(s, E.act(E.OPS.SELL, ore, 4));
	A(coins(s) === c0 + 4 * WORTH.copperleaf && have(s, 'copperleaf') === 6, '4 copperleaf ore sold for ' + 4 * WORTH.copperleaf);
	E.step(s, E.act(E.OPS.SELL, bar, 999));
	A(coins(s) === c0 + 4 * WORTH.copperleaf + 2 * WORTH.iron_bar && have(s, 'iron_bar') === 0 && s.inv[bar] === null, 'asked to sell more than the stack, the stack is sold');
	const c1 = coins(s);
	E.step(s, E.act(E.OPS.SELL, pk, 1)); E.step(s, E.act(E.OPS.SELL, 59, 1)); E.step(s, E.act(E.OPS.SELL, E.SLOT.EQUIP, 1));
	A(coins(s) === c1 && have(s, 'pick_worn') === 1, 'what nobody buys, an empty slot and what is worn are not sold');
	// the Wayfarer does not trade; the Herbalist does
	meet(s, 'wayfarer');
	E.step(s, E.act(E.OPS.SELL, ore, 1)); E.step(s, E.act(E.OPS.BUY, torch, 1));
	A(E.talkingTo(s) === 'wayfarer' && coins(s) === c1 && !E.trades('wayfarer'), 'the Wayfarer neither buys nor sells');
	meet(s, 'herbalist');
	E.step(s, E.act(E.OPS.BUY, pot, 1)); E.step(s, E.act(E.OPS.SELL, ore, 1));
	A(have(s, 'pot') === 1 && coins(s) === c1 - STOCK[pot].price + WORTH.copperleaf, 'the Herbalist sells the pot, and buys as the Trader does');
	// a full pack
	const full = settled(); meet(full, 'trader'); IT.give(full.inv, 'coin', 50);
	for (let i = 0; i < 60; i++) if (!full.inv[i]) full.inv[i] = { k: 'pick_worn', n: 1 };
	const lantern = STOCK.findIndex((q) => q.k === 'lantern');
	E.step(full, E.act(E.OPS.BUY, lantern, 1));
	A(coins(full) === 50 && E.canBuy(full, lantern) === 0, 'with no room in the pack nothing is bought, and no coin is taken');
	// a struck-down seller
	full.folk[full.talk].away = 1; run(full, '', 1);
	A(full.talk === -1 && E.talkingTo(full) === '', 'a talk ends when they are gone');
}
// ---------------------------------------------------------------- the tape: saved mid-trade, it ends the same
{
	const a = settled(); IT.give(a.inv, 'coin', 200); IT.give(a.inv, 'copperleaf', 30);
	meet(a, 'trader');
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	A(b.talk === a.talk, 'a talk is kept through a save');
	const ore = a.inv.findIndex((x) => x && x.k === 'copperleaf');
	const tape = [E.act(E.OPS.BUY, 0, 5), 0, E.act(E.OPS.SELL, ore, 7), E.act(E.OPS.BUY, 5, 1), 0, E.act(E.OPS.CLOSE), E.act(E.OPS.BUY, 0, 1), 0];
	for (const w of tape) { E.step(a, w); E.step(b, w); }
	A(hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)) && have(a, 'torch') === 15 && have(a, 'lantern') === 1 && have(a, 'copperleaf') === 23, 'the same words give the same pack after a load (and a buy after Close does nothing)', J([have(a, 'torch'), have(a, 'lantern'), have(a, 'copperleaf')]));
	const old = E.snapshot(a); delete old.talk;
	A(E.restore(old).talk === -1, 'a save from before there was talking loads');
}
// ---------------------------------------------------------------- herbs
{
	const w = WD.makeWorld(1), n = {};
	for (let i = 0; i < w.tiles.length; i++) { const k = KINDS[w.tiles[i] & 255]; if (k.herb) n[k.key] = (n[k.key] || 0) + 1; }
	A(['sunpetal', 'dunebloom', 'frostcap', 'mirebell', 'glowmoss', 'emberroot'].every((k) => n[k] >= 5), 'the world grows six herbs, each land its own: ' + J(n));
	const s = E.newGame(1, { calm: 1, world: world(['........', '........', 'E.......', '########']) });
	E.setTile(s, 2, 2, K.sunpetal); E.setTile(s, 3, 2, K.glowmoss); E.setTile(s, 5, 2, K.mirebell);
	pick(s, 'torch');
	E.step(s, word(s, '', { tx: 2, ty: 2 })); E.step(s, word(s, 'use', { tx: 2, ty: 2 })); E.step(s, word(s, '', { tx: 2, ty: 2 }));
	A(s.tiles.get(2, 2) === 0 && have(s, 'sunpetal') === 1 && s.herbs.sunpetal === 1 && have(s, 'torch') === 10, 'Use on a herb picks it, whatever is in hand (a torch is not set down there)');
	pick(s, 'pick_worn');
	run(s, 'use', 40, { tx: 3, ty: 3 });
	A(s.tiles.get(3, 3) === 0 && s.tiles.get(3, 2) === 0 && have(s, 'glowmoss') === 1 && s.herbs.glowmoss === 1, 'the ground mined from under a herb: it comes up too');
	A(E.N && Object.keys(s.herbs).length === 2, 'the kinds gathered are counted (2)');
	const sun = s.inv.findIndex((x) => x && x.k === 'sunpetal'); E.step(s, word(s, '', null, sun + 1));
	E.step(s, word(s, '', { tx: 4, ty: 2 })); E.step(s, word(s, 'use', { tx: 4, ty: 2 }));
	A(KINDS[s.tiles.get(4, 2) & 255].key === 'sunpetal', 'a herb can be set down again');
	// brewing
	IT.give(s.inv, 'sunpetal', 4 - have(s, 'sunpetal')); IT.give(s.inv, 'glowmoss', 2 - have(s, 'glowmoss'));
	const brew = RECIPES.findIndex((r) => r.out === 'draught' && r.at === 'pot');
	E.step(s, E.act(E.OPS.CRAFT, brew, 2));
	A(have(s, 'draught') === 0 && E.canCraft(s, brew) === 0, 'no draught is brewed without a pot');
	E.setTile(s, 1, 2, K.pot);
	E.step(s, E.act(E.OPS.CRAFT, brew, 2));
	A(have(s, 'draught') === 2 && have(s, 'sunpetal') === 0 && have(s, 'glowmoss') === 0, 'beside a brewing pot: 2 sunpetal and a glowmoss make a healing draught (twice)');
	A(RECIPES.filter((r) => r.at === 'pot' && r.out === 'draught').length === 4 && ['sunpetal', 'dunebloom', 'frostcap', 'mirebell', 'glowmoss', 'emberroot'].every((k) => RECIPES.some((r) => r.at === 'pot' && r.need.some(([q]) => q === k))), 'four brews of a draught, and every herb goes into one');
}
// ---------------------------------------------------------------- what the Wayfarer says
{
	const s = settled(), fresh = town(1);
	s.stats.crafted = 9; IT.give(s.inv, 'pick_iron', 1);
	run(fresh, '', N.LOOK);
	const t1 = E.tip(fresh);
	fresh.stats.crafted = 3; const t2 = E.tip(fresh);
	IT.give(fresh.inv, 'pick_copper', 1); const t3 = E.tip(fresh);
	A(/workbench/.test(t1) && /Copperleaf/.test(t2) && /Trader/.test(t3) && new Set([t1, t2, t3, E.tip(s)]).size === 4, 'the Wayfarer\'s tip is the next thing worth knowing: wood, then copperleaf, then the Trader, and on');
}
A.done();
