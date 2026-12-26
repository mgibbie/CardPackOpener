// b333ps/js/knock.js — what is said at a customer's door. (Plans/B333PS_HUSTLE_PLAN.md section 6.) No DOM: a tree
// (talk.js) made for the person whose door it is, from how things stand with them (deals.js).
//
//   knockTree(person, ctx) -> a tree        ctx { deals, hold() -> what he carries, took(hold) (it is now this),
//       paid(dollars, person), feels(person, by) (their happiness moves) }
//   A stranger can be given a bag as a sample; a customer with an order on can be handed it.
import { sample, handOver, fits, sayOrder, tasteOf, DEAL } from './deals.js';
import { itemOf } from './items.js';
import { take } from './inventory.js';

export function knockTree(person, ctx) {
	const first = person.first || String(person.name || '').split(' ')[0];
	let last = '';
	const isCust = () => ctx.deals.cust[person.id] != null, order = () => ctx.deals.open.find((o) => o.who === person.id && o.on) || null;
	return {
		who: person.name, start: 'door',
		nodes: {
			door: {
				says: () => (order() ? 'You got my stuff? ' + sayOrder(order()) + '.' : isCust() ? 'Beeps! Nothing today. I\'ll text you.' : tasteOf(person).prospect ? 'Yeah? Oh. You\'re the ' + (ctx.app || 'delivery') + ' kid. I didn\'t order anything.' : 'I didn\'t order anything. Is this about my car\'s extended warranty?'),
				choices: () => {
					const out = [], o = order();
					if (o) out.push({ text: 'Hand over ' + sayOrder(o) + ' · $' + o.pay.toFixed(2), to: 'thanks', needs: () => (fits(o, ctx.hold()) ? true : 'You do not have it on you'), does: () => { const got = handOver(ctx.deals, o, ctx.hold()); if (!got.ok) return got.why; ctx.took(got.hold); ctx.paid(got.pay, person); ctx.feels(person, DEAL.HAPPY.done); return 'Sold: +$' + got.pay.toFixed(2) + (got.extra > 0 ? ' ($' + got.extra.toFixed(2) + ' of it for the mix' + (got.loved.length ? ': they love ' + got.loved.join(' and ') : '') + ')' : ''); } });
					if (!isCust()) {
						const bags = [...new Set(ctx.hold().map((s) => s.id).filter((id) => id.startsWith('bag:') && itemOf(id)))].slice(0, 5);
						for (const id of bags) out.push({ text: 'A free sample: ' + itemOf(id).name, to: 'tried', thing: id, does: () => { const got = sample(ctx.deals, person, id); last = got.said; if (got.ok) { ctx.took(take(ctx.hold(), id, 1).hold); if (got.won) ctx.feels(person, DEAL.HAPPY.sample); } return got.won ? first + ' is a customer now' : ''; } });
						if (!bags.length) out.push({ text: 'Offer a free sample', to: 'door', needs: () => 'You have nothing bagged' });
					}
					out.push({ text: o || isCust() ? 'Later, ' + first : 'Sorry, wrong door' });
					return out;
				},
			},
			tried: { says: () => last, choices: [{ text: 'Later, ' + first }] },
			thanks: { says: 'Pleasure doing business. Don\'t tell my landlord.', choices: [{ text: 'Later, ' + first }] },
		},
	};
}
