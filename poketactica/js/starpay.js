// poketactica/js/starpay.js — STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs).
//
// Poketactica counts no stars on the device. What it earns is paid by the server and the page takes in the wallet it
// is handed:
//   a battle                                             sent with its own record: the server plays it again and works
//                                                        out its stars (a ticket pays once; a day's limit stays);
//   a Tower Defense run, a Mystery Maze run              reported with a TICKET the server gave beforehand (one ticket
//                                                        pays once), within a run's most and a day's limit;
//   a milestone                                          paid by its id, the server's own value for it, once an account;
//   a daily task                                         paid by its id, the server's own value, once a day.
// A guest earns nothing, and is told so.
import * as Stars from '/site/stars.js';

const whole = (v) => Math.max(0, Math.floor(+v) || 0);

/** A ticket for the next thing that pays ('' when not signed in, or with no network). */
export async function ticket(call, signed) {
	if (!signed) return '';
	try { const r = await call('stars-seed', { game: 'tactica' }); return r && typeof r.seed === 'string' ? r.seed : ''; } catch (e) { return ''; }
}
const answer = (r, worth) => {
	if (!r) return { state: 'no', worth, paid: 0, why: 'you seem to be offline' };
	if (r.wallet) Stars.absorb(r.wallet);
	if (r.error) return { state: 'no', worth, paid: 0, why: String(r.error) };
	return { state: 'paid', worth, paid: whole(r.paid), already: !!r.already };
};
/** Reports what a finished battle or run earned. -> { state: 'none' | 'guest' | 'paid' | 'no', worth, paid, why } */
export async function claimRun(call, signed, tk, worth, battle = null) {
	worth = whole(worth);
	if (!worth) return { state: 'none', worth, paid: 0 };
	if (!signed) return { state: 'guest', worth, paid: 0 };
	if (!tk) tk = await ticket(call, signed);
	if (!tk) return { state: 'no', worth, paid: 0, why: 'you seem to be offline' };
	// A BATTLE IS REFEREED (owner, 2026-12-10): it is sent with its own record (replay.js) and what it was (a Story map, a
	// Dungeon floor ...); the server builds that place's battle again, plays the record, and works out the stars itself.
	// Tower Defense and Mystery Maze runs are still reported by their stars alone.
	let code = ''; if (battle && battle.pack) { try { code = await battle.pack(); } catch (e) { code = ''; } }
	const body = code ? { game: 'tactica', kind: 'battle', seed: tk, stars: worth, code, what: battle.what } : { game: 'tactica', kind: 'run', seed: tk, stars: worth };
	let r = null; try { r = await call('stars-earn', body); } catch (e) { r = null; }
	return answer(r, worth);
}
/** Claims a milestone ('goal') or one of a day's tasks ('daily'). The server knows what each pays. */
export async function claimGoal(call, signed, kind, id, day, worth) {
	worth = whole(worth);
	if (!signed) return { state: 'guest', worth, paid: 0 };
	let r = null; try { r = await call('stars-earn', { game: 'tactica', kind, id, day }); } catch (e) { r = null; }
	return answer(r, worth);
}
/** What a result screen says about a run's stars. */
export function words(pay, extra = '') {
	if (!pay || pay.state === 'none') return '';
	if (pay.state === 'wait') return '+' + pay.worth + ' ★ …';
	if (pay.state === 'guest') return 'Sign in to earn stars: this was worth ' + pay.worth + ' ★';
	if (pay.state === 'no') return 'Not paid (' + pay.worth + ' ★): ' + pay.why;
	return '+' + pay.paid + ' ★ banked' + (pay.paid < pay.worth ? ' (of ' + pay.worth + ': the rest was paid before, or is over the limit for one run or for today)' : extra) + ' · ★ ' + Stars.stars() + ' in your star wallet';
}
