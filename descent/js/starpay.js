// descent/js/starpay.js — STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs).
//
// Descent counts no stars on the device. A run that pays is begun with a TICKET from the server (the moment it was asked
// for, signed for this account); when the run is over the page reports what it was worth with that ticket, and the
// server pays the account: once a ticket, within what a run can be worth, within what a run of that length can have
// earned, and within a day's limit (Descent's rules are too long to play again on the server: it is capped, not
// verified). The page then takes in the wallet it is handed. A guest earns nothing, and is told so.
//
// Shared by the solo game (main.js) and co-op (coopmode.js).
import * as Stars from '/site/stars.js';

const TK_KEY = 'magepunk_descent_ticket_v1';
const signedIn = (net) => !!(net && net.isLoggedIn && net.isLoggedIn());

/** A ticket for a run that is beginning ('' for a guest, or with no network: one is asked for again at the end). */
export async function ticket(net) {
	if (!signedIn(net)) return '';
	try { const r = await net.call('stars-seed', { game: 'descent' }); return r && typeof r.seed === 'string' ? r.seed : ''; } catch (e) { return ''; }
}
/** The ticket of the run in progress on this device, kept beside its save (so a reload pays the same run). */
export function keepTicket(runId, tk) { try { localStorage.setItem(TK_KEY, JSON.stringify({ id: String(runId), tk: String(tk) })); } catch (e) { /* no storage: asked again */ } }
export function keptTicket(runId) { try { const j = JSON.parse(localStorage.getItem(TK_KEY) || 'null'); return j && j.id === String(runId) && typeof j.tk === 'string' ? j.tk : ''; } catch (e) { return ''; } }

/** Reports a finished run's stars. -> { state: 'none' | 'guest' | 'paid' | 'no', worth, paid, why } */
export async function claim(net, tk, worth) {
	worth = Math.max(0, Math.floor(+worth) || 0);
	if (!worth) return { state: 'none', worth, paid: 0 };
	if (!signedIn(net)) return { state: 'guest', worth, paid: 0 };
	if (!tk) tk = await ticket(net);
	if (!tk) return { state: 'no', worth, paid: 0, why: 'you seem to be offline' };
	let r = null; try { r = await net.call('stars-earn', { game: 'descent', seed: tk, stars: worth }); } catch (e) { r = null; }
	if (!r) return { state: 'no', worth, paid: 0, why: 'you seem to be offline' };
	if (r.wallet) Stars.absorb(r.wallet);
	if (r.error) return { state: 'no', worth, paid: 0, why: String(r.error) };
	return { state: 'paid', worth, paid: Math.max(0, Math.floor(+r.paid) || 0) };
}
/** What the end of a run says about its stars. */
export function words(pay) {
	if (!pay) return '';
	if (pay.state === 'wait') return '★ ' + pay.worth + ' …';
	if (pay.state === 'none') return '★ 0';
	if (pay.state === 'guest') return 'sign in to earn (worth ' + pay.worth + ' ★)';
	if (pay.state === 'no') return '★ 0 (not paid: ' + pay.why + ')';
	return pay.paid === pay.worth ? '★ ' + pay.paid : '★ ' + pay.paid + ' of ' + pay.worth + ' (the limit for a run this short, or for today)';
}
