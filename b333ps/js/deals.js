// b333ps/js/deals.js — selling. (Plans/B333PS_HUSTLE_PLAN.md section 6: "Winning one: talk to them at their door and
// offer a sample... Orders: by text... Accept, counter or refuse. Deliver by hand at their door.") No DOM, no three.js:
// the rules. The people are the game's sixty (people.js); what is sold is items.js; a node test reads all of it.
//
//   tasteOf(person) -> { prospect (would they ever buy), standard (the least quality they take, 0..2), budget (what they
//       pay, of the going price), likes [strain, strain], fx [effect, effect] (the effects they like: a mixed bag
//       with one in it is worth MIX.LIKED times as much more to them, mix.js) }        the same for a person every time
//   freshDeals() / readDeals(j) -> DEALS { cust: { personId: deals done }, open: [ORDER], wait (ticks to the next text), n (orders ever) }
//   An ORDER: { id, who (person id), strain ('' : anything), n (bags), min (quality), pay ($), left (ticks), on (accepted), countered }
//   sample(deals, person, itemId) -> { ok, won, said }     a bag given away at their door: a prospect who is given
//       something good enough becomes a customer (the caller takes the bag from him when ok)
//   tick(deals, people, step, r, n = 1, at = '') -> [{ k: 'text' | 'gone', order }]     n ticks pass: a customer (of the
//       people given: all sixty, since 2026-12-07) may text an order; one who lives on another map than `at` gets an
//       order marked away, with DEAL.AWAY times as long to deliver; an order nobody answered, or an accepted one that ran out of time, goes (and they mind)
//   answer(deals, id, 'yes' | 'no' | 'counter', r) -> { ok, said, order }      counter: ask DEAL.COUNTER times the money, once
//   fits(order, hold) -> [{ id, n }] | null       what of his would fill it (the least good that is good enough first)
//   handOver(deals, order, hold) -> { ok, why, hold, pay, extra, loved }        at their door: the bags go, the money comes.
//       pay is what was agreed and, on top (extra), what the mixing in the bags is worth to them (mix.js worthOf);
//       loved: the effects in what they got that they like, by name
//   priceOf(strain, quality) -> what a bag of it sells for
// DEALS is changed in place by sample / tick / answer / handOver (it is the live thing); a hold never is.
// Every number here is a first guess: nobody has played with any of it.
import { rng } from './rig.js';
import { STRAINS, strainOf, itemOf, QUALITY } from './items.js';
import { count, take } from './inventory.js';
import { EFFECTS, effectOf } from './items.js';
import { worthOf } from './mix.js';

const F = Object.freeze;
export const DEAL = F({
	PROSPECT: 0.75,                    // the share of people who would ever buy
	QUALITY: F([0.7, 0.9, 1, 1.25]),   // what a bag's quality does to its price
	EVERY: F([45 * 60, 100 * 60]),     // ticks between texts
	OPEN: 3,                           // orders that can be waiting at once
	ASK: 40 * 60,                      // ticks a text waits for an answer
	WINDOW: F([170 * 60, 280 * 60]),   // ticks to deliver an accepted order
	COUNTER: 1.2, COUNTER_ODDS: 0.55,  // a counter-offer asks this much more, and is taken this often (more by an old customer)
	AWAY: 2,                           // an order from another map has this many times as long to deliver
	LIKED: 1.15,                       // they pay this much more for a strain they like
	HAPPY: F({ sample: 4, done: 6, gone: -8, refused: -1 }),
});
const quarter = (n) => Math.round(n * 4) / 4;
export const priceOf = (strain, q) => { const s = typeof strain === 'string' ? strainOf(strain) : strain; return s ? quarter(s.base * DEAL.QUALITY[Math.max(0, Math.min(3, q | 0))]) : 0; };

export function tasteOf(person) {
	const r = rng(9001 + person.id * 131), prospect = r() < DEAL.PROSPECT, standard = Math.min(2, Math.floor(r() * 3 * (0.5 + person.id % 3 * 0.25))), budget = Math.round((0.85 + r() * 0.4) * 20) / 20;
	const a = STRAINS[Math.floor(r() * STRAINS.length)]; let b = a; while (b === a) b = STRAINS[Math.floor(r() * STRAINS.length)];
	const x = EFFECTS[Math.floor(r() * EFFECTS.length)]; let y = x; while (y === x) y = EFFECTS[Math.floor(r() * EFFECTS.length)];   // (drawn after the rest: who buys, and what they like to smoke, are as they were)
	return F({ prospect, standard, budget, likes: F([a.id, b.id]), fx: F([x.id, y.id]) });
}

export const freshDeals = () => ({ cust: {}, open: [], wait: DEAL.EVERY[0], n: 0 });
export function readDeals(j) {
	const out = freshDeals();
	if (!j || typeof j !== 'object' || Array.isArray(j)) return out;
	if (j.cust && typeof j.cust === 'object' && !Array.isArray(j.cust)) for (const k of Object.keys(j.cust).slice(0, 80)) { const id = Number(k), v = j.cust[k]; if (Number.isInteger(id) && id >= 0 && id < 60 && String(id) === k && Number.isInteger(v) && v >= 0) out.cust[id] = Math.min(1e6, v); }
	const int = (v, lo, hi) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.floor(v))) : lo);
	if (Array.isArray(j.open)) for (const o of j.open.slice(0, DEAL.OPEN)) {
		if (!o || typeof o !== 'object' || !Number.isInteger(o.who) || out.cust[o.who] == null || (o.strain !== '' && !strainOf(o.strain)) || !(o.pay > 0) || !(o.pay < 1e5)) continue;
		out.open.push({ id: int(o.id, 1, 1e9), who: o.who, strain: o.strain, n: int(o.n, 1, 5), min: int(o.min, 0, 3), pay: quarter(o.pay), left: int(o.left, 0, DEAL.WINDOW[1] * (o.away ? DEAL.AWAY : 1)), on: !!o.on, countered: !!o.countered, ...(o.away ? { away: true } : {}) });
	}
	out.wait = int(j.wait, 0, DEAL.EVERY[1]); out.n = int(j.n, 0, 1e9);
	return out;
}

export function sample(deals, person, itemId) {
	const it = itemOf(itemId), t = tasteOf(person);
	if (!it || it.kind !== 'product' || !itemId.startsWith('bag:')) return { ok: false, won: false, said: 'That is not a sample.' };
	if (deals.cust[person.id] != null) return { ok: false, won: false, said: 'I\'m already buying from you. Text me.' };
	if (!t.prospect) return { ok: true, won: false, said: 'Free? Sure. But I\'m not looking to buy, kid.' };
	const loved = [...(it.fx || '')].filter((e) => t.fx.includes(e));   // (something in it they like: they will take it a grade worse)
	if (it.quality < t.standard - (loved.length ? 1 : 0)) return { ok: true, won: false, said: 'Hm. This is ' + QUALITY[it.quality].toLowerCase() + '. Come back with something better.' };
	deals.cust[person.id] = 0;
	return { ok: true, won: true, said: (loved.length ? 'Ooh. ' + effectOf(loved[0]).name + '. That is my kind of thing. ' : '') + (t.likes.includes(it.strain) ? strainOf(it.strain).name + '? That\'s my favourite. ' : 'Okay, that\'s nice. ') + 'I\'ll text you.' };
}

export function tick(deals, people, step, r, n = 1, at = '') {
	const out = [];
	for (const o of deals.open.slice()) { o.left -= n; if (o.left <= 0) { deals.open.splice(deals.open.indexOf(o), 1); out.push({ k: 'gone', order: o }); } }
	deals.wait -= n;
	if (deals.wait > 0) return out;
	deals.wait = Math.round(DEAL.EVERY[0] + r() * (DEAL.EVERY[1] - DEAL.EVERY[0]));
	const here = people.filter((p) => deals.cust[p.id] != null && !deals.open.some((o) => o.who === p.id));
	if (!here.length || deals.open.length >= DEAL.OPEN) return out;
	const p = here[Math.floor(r() * here.length)], t = tasteOf(p), can = STRAINS.filter((s) => s.step <= step);
	// (what they ask for: a strain they like, if he could grow it; else whatever he has)
	const liked = t.likes.filter((id) => can.some((s) => s.id === id)), strain = liked.length && r() < 0.6 ? liked[Math.floor(r() * liked.length)] : '';
	const bags = 1 + Math.floor(r() * (2 + Math.min(2, deals.cust[p.id] / 3))), base = strain ? strainOf(strain).base * DEAL.LIKED : can.reduce((m, s) => Math.min(m, s.base), Infinity);
	const order = { id: ++deals.n, who: p.id, strain, n: bags, min: t.standard, pay: quarter(base * DEAL.QUALITY[Math.max(1, t.standard)] * bags * t.budget), left: DEAL.ASK, on: false, countered: false, ...(at && p.region && p.region !== at ? { away: true } : {}) };
	deals.open.push(order); out.push({ k: 'text', order });
	return out;
}

export function answer(deals, id, what, r) {
	const o = deals.open.find((q) => q.id === id);
	if (!o || o.on) return { ok: false, said: '', order: null };
	if (what === 'no') { deals.open.splice(deals.open.indexOf(o), 1); return { ok: true, said: 'Told them no.', order: o }; }
	if (what === 'counter') {
		if (o.countered) return { ok: false, said: 'You already asked for more.', order: o };
		o.countered = true;
		if (r() < Math.min(0.9, DEAL.COUNTER_ODDS + 0.05 * (deals.cust[o.who] || 0))) { o.pay = quarter(o.pay * DEAL.COUNTER); return { ok: true, said: 'They will pay $' + o.pay.toFixed(2) + '.', order: o }; }
		return { ok: true, said: 'No more than they said.', order: o };
	}
	if (what === 'yes') { o.on = true; o.left = Math.round((DEAL.WINDOW[0] + r() * (DEAL.WINDOW[1] - DEAL.WINDOW[0])) * (o.away ? DEAL.AWAY : 1)); return { ok: true, said: 'On. Take it to their door.', order: o }; }
	return { ok: false, said: '', order: o };
}

export function fits(order, hold) {
	// bags of the strain asked for (or of any, the cheapest first), the least good that is good enough first
	const stacks = hold.map((s) => ({ s, it: itemOf(s.id) })).filter((q) => q.it && q.it.kind === 'product' && q.s.id.startsWith('bag:') && q.it.quality >= order.min && (!order.strain || q.it.strain === order.strain));
	const kinds = [...new Set(stacks.map((q) => q.s.id))].sort((a, b) => { const A = itemOf(a), B = itemOf(b); return strainOf(A.strain).base - strainOf(B.strain).base || A.quality - B.quality || worthOf(b) - worthOf(a) || (a < b ? -1 : 1); });   // (and of two alike, the better mixed first: the mixing is paid for)
	const out = []; let need = order.n;
	for (const id of kinds) { if (!need) break; const n = Math.min(need, count(hold, id)); if (n) { out.push({ id, n }); need -= n; } }
	return need ? null : out;
}

const people60 = (id) => (Number.isInteger(id) && id >= 0 ? { id } : null);   // (a taste needs only who it is)
export function handOver(deals, order, hold) {
	const o = deals.open.find((q) => q.id === order.id);
	if (!o || !o.on) return { ok: false, why: 'They are not waiting on anything', hold, pay: 0 };
	const give = fits(o, hold);
	if (!give) return { ok: false, why: 'You do not have what they asked for', hold, pay: 0 };
	let left = hold; for (const g of give) left = take(left, g.id, g.n).hold;
	const p = people60(o.who), likes = p ? tasteOf(p).fx : [], extra = quarter(give.reduce((sum, g) => sum + priceOf(itemOf(g.id).strain, itemOf(g.id).quality) * worthOf(g.id, likes) * g.n, 0));
	const loved = [...new Set(give.flatMap((g) => [...(itemOf(g.id).fx || '')]))].filter((e) => likes.includes(e)).map((e) => effectOf(e).name);
	deals.open.splice(deals.open.indexOf(o), 1); deals.cust[o.who] = (deals.cust[o.who] || 0) + 1;
	return { ok: true, why: '', hold: left, pay: quarter(o.pay + extra), extra, loved };
}

/** An order, as a text reads: "2 bags of OG Kush (OK or better)". */
export const sayOrder = (o) => o.n + (o.n === 1 ? ' bag of ' : ' bags of ') + (o.strain ? strainOf(o.strain).name : 'anything') + (o.min > 0 ? ' (' + QUALITY[o.min] + ' or better)' : '');
