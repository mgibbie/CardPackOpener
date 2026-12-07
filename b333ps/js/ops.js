// b333ps/js/ops.js — the operation: the part of the hustle that runs without him. (Owner, 2026-12-07: "once you have
// growers & dealers I want to transition into almost like an idle game post game phase where you keep working to
// upgrade your idle earnings from the growing/dealing".) No DOM, no three.js: the rules. opsbox.js is its screen.
//
// How it works. Once he has made OPS.UNLOCK sales by hand, he can hire. GROWERS fill a stash with bags; DEALERS sell
// from the stash and put the money, less their cut, in a safe. He empties the safe himself. It all runs on the real
// clock, whether the game is open or not, but a full safe stops the dealers and a full stash stops the growers: so he
// comes back, collects, and spends it on the next upgrade. What is grown is the best strain his rank can grow, so
// delivering (which is what raises his rank) still raises what the operation earns.
//
//   OPS { UNLOCK, AWAY_MS (the longest stretch counted at once), UP { id: { name, says, max, cost, by } } }
//   freshOps() / readOps(j) -> OPS_STATE { lv { growers, pots, skill, dealers, reach, terms, safe }, stash (bags), safe ($), at (ms, when it was last worked out), total ($ ever collected) }
//   unlocked(deals) -> has he sold enough by hand          salesOf(deals) -> how many
//   strainFor(step) -> the STRAIN the growers grow at his rank
//   rates(ops, step) -> { grown, sold (bags a minute each can do), price ($ a bag), cut (the dealers' share), perMin ($ a minute, at best),
//                         stashCap, safeCap, strain, quality, short ('' | 'growers' | 'dealers': which side holds the other back) }
//   advance(ops, step, now) -> { bags, earned }      works out what happened since ops.at (changes ops)
//   upgrades(ops) -> [{ id, name, says, level, max, cost (null at the top) }]
//   buy(ops, id, wallet) -> { ok, why, cost }        (the caller takes the money)
//   collect(ops, room) -> dollars taken from the safe (no more than room: what his pocket can still hold)
//   THE BUZZ: his own work speeds theirs. Each order he delivers and each sale he makes by hand adds minutes of buzz, and
//   while there is buzz the growers and dealers work at OPS.BUZZ times their pace (the stash and safe hold what they did).
//   buzz(ops, now, what ('delivery' | 'sale')) -> minutes of buzz now left (call advance first)      buzzLeft(ops, now) -> ms
//   rates(ops, step, now) with a now: the pace as it is at that moment, buzz and all
//   TOWNS: the towns the operation can move into after Pawtucket, in order. Each one makes everything a quarter bigger
//   (what is grown, what is sold, the stash, the safe), so the time the safe takes to fill stays the same.
//   townOf(ops) -> { name, cost, n (which town it would be, 2 = the first), of } | null (he is in all of them)
//   moveIn(ops, wallet) -> { ok, why, cost, name }   (the caller takes the money)      townsOf(ops) -> the names he works, Pawtucket first
// Every number here is a first guess: nobody has played with any of it.
import { STRAINS } from './items.js';
import { DEAL, priceOf } from './deals.js';

const F = Object.freeze;
export const OPS = F({
	UNLOCK: 10,                 // sales by hand before anyone will work for him
	AWAY_MS: 12 * 3600 * 1000,  // no more than this is counted in one go
	POT: 0.25,                  // bags a minute from one pot
	POTS: 2,                    // pots a grower starts with
	REACH: 0.5,                 // bags a minute a dealer sells, to start
	CUT: 0.3, CUT_LESS: 0.04,   // the dealers' share, and what each level of better terms takes off it
	STASH: 40,                  // bags the stash holds for each grower (and this many with none)
	SAFE: 250,                  // dollars the safe holds, doubled by each level
	TOWN: 3000, TOWN_BY: 1.4,   // the first town moved into, and how much dearer each next one is
	TOWN_MORE: 1.25,            // what each town multiplies the whole operation by
	HOME: 'Pawtucket',
	BUZZ: 2,                    // how much faster they all work while there is buzz
	BUZZ_MIN: F({ delivery: 3, sale: 2 }),   // minutes of buzz for an order delivered, and for a sale by hand
	BUZZ_MAX: 30,               // the most minutes of buzz he can have ahead of him
	UP: F({
		growers: F({ name: 'Hire a grower', says: 'One more person growing for you.', max: 12, cost: 300, by: 1.7 }),
		pots: F({ name: 'More pots', says: 'One more pot for every grower.', max: 6, cost: 150, by: 1.6 }),
		skill: F({ name: 'Train the growers', says: 'Better bags sell for more.', max: 3, cost: 500, by: 2.5 }),
		dealers: F({ name: 'Hire a dealer', says: 'One more person selling for you.', max: 12, cost: 300, by: 1.7 }),
		reach: F({ name: 'More customers', says: 'Every dealer sells more.', max: 8, cost: 200, by: 1.6 }),
		terms: F({ name: 'Better terms', says: 'The dealers keep less.', max: 5, cost: 400, by: 1.9 }),
		safe: F({ name: 'A bigger safe', says: 'It holds twice as much before the dealers stop.', max: 10, cost: 200, by: 2 }),
	}),
});
// Rhode Island's other 38 cities and towns, roughly outward from Pawtucket.
export const TOWNS = F(['Central Falls', 'Providence', 'East Providence', 'North Providence', 'Lincoln', 'Cumberland', 'Johnston', 'Cranston', 'Smithfield', 'Woonsocket', 'North Smithfield', 'Barrington', 'Warren', 'Bristol', 'Warwick', 'West Warwick', 'Scituate', 'Glocester', 'Burrillville', 'Foster', 'Coventry', 'East Greenwich', 'West Greenwich', 'North Kingstown', 'Exeter', 'Jamestown', 'Portsmouth', 'Middletown', 'Newport', 'Tiverton', 'Little Compton', 'South Kingstown', 'Narragansett', 'Richmond', 'Hopkinton', 'Charlestown', 'Westerly', 'New Shoreham']);
const IDS = Object.keys(OPS.UP), cents = (n) => Math.round(n * 100) / 100;

export const freshOps = () => ({ lv: Object.fromEntries(IDS.map((id) => [id, 0])), towns: 0, buzz: 0, stash: 0, safe: 0, at: 0, total: 0 });
export function readOps(j) {
	const out = freshOps();
	if (!j || typeof j !== 'object' || Array.isArray(j)) return out;
	const num = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo);
	if (j.lv && typeof j.lv === 'object') for (const id of IDS) out.lv[id] = Math.floor(num(j.lv[id], 0, OPS.UP[id].max));
	out.towns = Math.floor(num(j.towns, 0, TOWNS.length));
	out.at = Math.floor(num(j.at, 0, 1e14)); out.buzz = Math.floor(num(j.buzz, 0, 1e14)); out.total = cents(num(j.total, 0, 1e12));
	const caps = capsOf(out); out.stash = Math.round(num(j.stash, 0, caps.stashCap) * 1000) / 1000; out.safe = cents(num(j.safe, 0, caps.safeCap));
	return out;
}
const multOf = (ops) => OPS.TOWN_MORE ** (ops.towns || 0);
const capsOf = (ops) => ({ stashCap: Math.round(OPS.STASH * Math.max(1, ops.lv.growers) * multOf(ops)), safeCap: cents(OPS.SAFE * 2 ** ops.lv.safe * multOf(ops)) });

export const salesOf = (deals) => Object.values((deals && deals.cust) || {}).reduce((n, v) => n + (Number.isInteger(v) && v > 0 ? v : 0), 0);
export const unlocked = (deals) => salesOf(deals) >= OPS.UNLOCK;
export const strainFor = (step) => STRAINS.filter((s) => s.step <= step).reduce((best, s) => (!best || s.base > best.base ? s : best), null) || STRAINS[0];

export const buzzLeft = (ops, now) => (Number.isFinite(now) ? Math.max(0, Math.min(OPS.BUZZ_MAX * 60000, (ops.buzz || 0) - now)) : 0);
export function buzz(ops, now, what) {
	const add = OPS.BUZZ_MIN[what] || 0;
	if (!(add > 0) || !Number.isFinite(now) || now <= 0) return buzzLeft(ops, now) / 60000;
	ops.buzz = Math.floor(Math.min(now + OPS.BUZZ_MAX * 60000, now + buzzLeft(ops, now) + add * 60000));
	return buzzLeft(ops, now) / 60000;
}

export function rates(ops, step, now = 0, pace = now > 0 && buzzLeft(ops, now) > 0 ? OPS.BUZZ : 1) {
	const L = ops.lv, strain = strainFor(step), quality = L.skill, mult = multOf(ops);
	const grown = L.growers * (OPS.POTS + L.pots) * OPS.POT * mult * pace, sold = L.dealers * OPS.REACH * (1 + 0.5 * L.reach) * mult * pace;
	const price = priceOf(strain, quality), cut = Math.max(0, OPS.CUT - OPS.CUT_LESS * L.terms), through = Math.min(grown, sold);
	return { grown, sold, price, cut, mult, pace, perMin: cents(through * price * (1 - cut)), ...capsOf(ops), strain, quality, short: grown === sold || !L.growers || !L.dealers ? (!L.growers ? 'growers' : !L.dealers ? 'dealers' : '') : grown < sold ? 'growers' : 'dealers' };
}

/** What happened between ops.at and now: the growers fill the stash, the dealers sell from it into the safe. */
export function advance(ops, step, now) {
	if (!Number.isFinite(now) || now <= 0) return { bags: 0, earned: 0 };
	if (!ops.at || now < ops.at) { ops.at = Math.floor(now); return { bags: 0, earned: 0 }; }   // (the first look, or a clock put back: nothing is owed)
	// two stretches: the part of it with buzz (they work faster), then the rest
	const span = Math.min(OPS.AWAY_MS, now - ops.at), hot = Math.max(0, Math.min(span, (ops.buzz || 0) - ops.at, OPS.BUZZ_MAX * 60000));
	ops.at = Math.floor(now);
	let bags = 0, earned = 0;
	for (const [ms, pace] of [[hot, OPS.BUZZ], [span - hot, 1]]) if (ms > 0) { const g = stretch(ops, step, ms / 60000, pace); bags += g.bags; earned = cents(earned + g.earned); }
	return { bags, earned };
}
function stretch(ops, step, min, pace) {
	const R = rates(ops, step, 0, pace), each = R.price * (1 - R.cut);
	if (min <= 0 || (!R.grown && !ops.stash)) return { bags: 0, earned: 0 };
	// Selling stops when the safe is full; growing stops when the stash is. Worked out in two stretches: while the
	// stash still has room or bags to spare (it moves at grown - sold), and after it has settled (full or empty).
	const room = each > 0 ? (R.safeCap - ops.safe) / each : 0;   // bags the safe has room for
	let bags = 0, stash = ops.stash, left = min;
	const net = R.grown - R.sold;
	if (R.sold > 0 && room > 0) {
		// stretch 1: the dealers sell flat out for as long as the stash keeps them supplied
		const lasts = net >= 0 ? Infinity : stash / -net, fills = net > 0 ? (R.stashCap - stash) / net : Infinity, t1 = Math.min(left, lasts, fills, room / R.sold);
		bags += R.sold * t1; stash += net * t1; left -= t1;
		// stretch 2: settled. An empty stash: they sell what is grown. A full one: they still sell flat out.
		if (left > 0 && bags < room - 1e-9) { const pace = stash <= 1e-9 ? Math.min(R.grown, R.sold) : R.sold, t2 = Math.min(left, (room - bags) / (pace || Infinity)); if (pace > 0) { bags += pace * t2; stash += (R.grown - pace) * t2; left -= t2; } }
	}
	// whatever time is left, nothing is sold (no dealers, or the safe is full): the growers go on until the stash is full
	if (left > 0) stash += R.grown * left;
	ops.stash = Math.round(Math.max(0, Math.min(R.stashCap, stash)) * 1000) / 1000;
	const earned = cents(Math.min(R.safeCap - ops.safe, bags * each));
	ops.safe = cents(Math.min(R.safeCap, ops.safe + earned));
	return { bags, earned };
}

export const costOf = (ops, id) => { const u = OPS.UP[id]; return !u || ops.lv[id] >= u.max ? null : Math.round(u.cost * u.by ** ops.lv[id] / 5) * 5; };
export const upgrades = (ops) => IDS.map((id) => ({ id, name: OPS.UP[id].name, says: OPS.UP[id].says, level: ops.lv[id], max: OPS.UP[id].max, cost: costOf(ops, id) }));
export function buy(ops, id, wallet) {
	const cost = costOf(ops, id);
	if (!OPS.UP[id]) return { ok: false, why: 'There is no such thing', cost: 0 };
	if (cost == null) return { ok: false, why: 'That is as far as it goes', cost: 0 };
	if (!(wallet >= cost)) return { ok: false, why: 'Not enough money', cost };
	ops.lv[id]++;
	return { ok: true, why: '', cost };
}
export function collect(ops, room = Infinity) { const n = cents(Math.max(0, Math.min(ops.safe, room))); ops.safe = cents(ops.safe - n); ops.total = cents(ops.total + n); return n; }

export const townsOf = (ops) => [OPS.HOME, ...TOWNS.slice(0, ops.towns || 0)];
export const townOf = (ops) => { const k = ops.towns || 0; return k >= TOWNS.length ? null : { name: TOWNS[k], cost: Math.round(OPS.TOWN * OPS.TOWN_BY ** k / 50) * 50, n: k + 2, of: TOWNS.length + 1 }; };
export function moveIn(ops, wallet) {
	const t = townOf(ops);
	if (!t) return { ok: false, why: 'You are in every town in the state', cost: 0, name: '' };
	if (!ops.lv.growers || !ops.lv.dealers) return { ok: false, why: 'Hire a grower and a dealer first', cost: 0, name: t.name };
	if (!(wallet >= t.cost)) return { ok: false, why: 'Not enough money', cost: t.cost, name: t.name };
	ops.towns = (ops.towns || 0) + 1;
	return { ok: true, why: '', cost: t.cost, name: t.name };
}
