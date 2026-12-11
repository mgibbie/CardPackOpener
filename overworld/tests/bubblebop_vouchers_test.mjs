// bubblebop_vouchers_test.mjs — BUBBLEBOP'S VOUCHERS (stage 4 of Plans/BUBBLEBOP_PLAN.md, part 1). Micatro's own 32,
// one on the shop's shelf an ante. What is Bubblebop's: buying one is an action of the run's record; the ones that speak
// of discards and hand size are read by the glossary (a discard is a Bomb, hand size is the longest chain); Director's
// Cut and Retcon reroll the boss from the blind screen; with Magic Trick a playing card in the shop joins the deck.
//   node overworld/tests/bubblebop_vouchers_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { create_card, E_MANAGER, P_CENTERS } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const toShop = (seed = 'vo-1', rich = 0, rev) => { const S = E.create(seed, rev || 14), H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ } if (rich) G().GAME.dollars = rich; return S; };
/** Put a voucher of the test's choosing on the shop's shelf (in place of what was there), and buy it. */
const redeem = (S, key) => { for (const c of G().shop_vouchers.cards.slice()) { G().shop_vouchers.remove_card(c); } const c = create_card('Voucher', G().shop_vouchers, null, null, null, null, key); G().shop_vouchers.emplace(c); E_MANAGER.flush(); G().GAME.dollars = Math.max(G().GAME.dollars, 99); const item = E.view(S).vouchers[0]; return { r: E.act(S, { t: 'voucher', i: 0 }), item }; };
const nextBlind = (S) => { E.act(S, { t: 'next' }); E.act(S, { t: 'blind' }); return E.view(S); };
const items = (v) => v.items.map((i) => i.id + i.left).join();
const ALL = Object.keys(P_CENTERS).filter((k) => P_CENTERS[k].set === 'Voucher' && !P_CENTERS[k].mod);

try {
	// ---- the shelf
	{
		const S = toShop('vo-1'), v = E.view(S);
		A(v.vouchers.length === 1 && v.vouchers[0].set === 'Voucher' && v.vouchers[0].cost === 10 && v.vouchers[0].text.length > 8 && !/[{}]/.test(v.vouchers[0].text) && v.owned.length === 0, 'the shop has a voucher on its shelf: its name, what it does, $10 (' + v.vouchers[0].name + ')', v.vouchers);
		const poor = v.dollars < 10 ? E.act(S, { t: 'voucher', i: 0 }) : { ok: false, error: 'not enough money' };
		G().GAME.dollars = 99; const key = v.vouchers[0].key, r = E.act(S, { t: 'voucher', i: 0 }), v2 = E.view(S);
		A(!poor.ok && /money/.test(poor.error) && r.ok && v2.dollars === 89 && v2.vouchers.length === 0 && v2.owned.length === 1 && v2.owned[0].key === key && !E.act(S, { t: 'voucher', i: 0 }).ok, 'without $10 it is not bought; bought, it is yours for the run and the shelf is empty', [poor, v2.owned]);
	}
	{
		// with the run's own money (a second blind's worth), and the record
		let done = null;
		for (let k = 0; k < 30 && !done; k++) { const S = E.create('vorec-' + k), H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* */ } E.act(S, { t: 'next' }); for (let i = 0; i < 40 && S.phase !== 'shop' && S.phase !== 'lost'; i++) step(H, 'best'); if (S.phase === 'shop' && E.view(S).dollars >= 10 && E.act(S, { t: 'voucher', i: 0 }).ok) { E.act(S, { t: 'next' }); done = S; } }
		const R = done && E.replay(done.seed, done.acts);
		A(R && JSON.stringify(E.view(R).owned) === JSON.stringify(E.view(done).owned) && E.view(R).owned.length === 1 && E.view(R).dollars === E.view(done).dollars && /w/.test(done.acts), 'a run that bought a voucher with its own money replays from its record to the same voucher and money', done && done.acts);
	}

	// ---- all 32 are redeemed without trouble, each with its words
	{
		const S = toShop('vo-1', 99), bad = [], order = [...ALL].sort((a, b) => (P_CENTERS[a].requires ? 1 : 0) - (P_CENTERS[b].requires ? 1 : 0));
		for (const key of order) { const x = redeem(S, key); if (!x.r.ok || !x.item.name || x.item.text.length < 6) bad.push([key, x.r.error]); }
		A(ALL.length === 32 && bad.length === 0 && E.view(S).owned.length === 32, 'all 32 vouchers are redeemed, each with a name and words (the second of a pair after the first)', bad);
	}

	// ---- the glossary: a discard is a Bomb, hand size is the longest chain
	{
		let S = toShop('vo-1', 99); const w = redeem(S, 'v_wasteful'); let v = nextBlind(S);
		A(w.item.text === 'Permanently gain +1 Bomb each round' && items(v) === 'bomb2,magnet2', 'Wasteful: +1 Bomb each round (2 Bombs at the next blind; the Magnets as they were)', [w.item.text, items(v)]);
		S = toShop('vo-1', 99); redeem(S, 'v_wasteful'); const rc = redeem(S, 'v_recyclomancy'); v = nextBlind(S);
		A(rc.item.text === 'Permanently gain +1 Bomb each round' && items(v) === 'bomb3,magnet2', 'Recyclomancy: one more (3 Bombs)');
		S = toShop('vo-1', 99); const pb = redeem(S, 'v_paint_brush'); v = nextBlind(S);
		A(pb.item.text === '+1 chain length' && v.chainMax === 6 && E.act(S, { t: 'pop', path: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]] }).ok, 'Paint Brush: +1 chain length (a chain of 6 is popped)', [pb.item.text, v.chainMax]);
		S = toShop('vo-1', 99); redeem(S, 'v_paint_brush'); const pl = redeem(S, 'v_palette'); v = nextBlind(S);
		A(pl.item.text === '+1 chain length' && v.chainMax === 7, 'Palette: one more (7)');
		S = toShop('vo-1', 99); const pg = redeem(S, 'v_petroglyph'), ante0 = E.view(S).ante; v = nextBlind(S);
		A(pg.item.text === '-1 Ante, -1 Bomb each round' && items(v) === 'bomb0,magnet2', 'Petroglyph: -1 ante, and no Bomb each round (it had 1)', [pg.item.text, ante0, v.ante, items(v)]);
		S = toShop('vo-1', 99); redeem(S, 'v_grabber'); v = nextBlind(S); const h1 = v.hands;
		S = toShop('vo-1', 99); redeem(S, 'v_grabber'); redeem(S, 'v_nacho_tong'); v = nextBlind(S);
		A(h1 === 5 && v.hands === 6, 'Grabber: +1 hand each round (5). Nacho Tong: one more (6)');
	}

	// ---- the shop ones
	{
		let S = toShop('vo-1', 99); redeem(S, 'v_crystal_ball'); redeem(S, 'v_blank'); redeem(S, 'v_antimatter');
		A(E.view(S).cardSlots === 3 && E.view(S).jokerSlots === 6, 'Crystal Ball: a third card slot. Antimatter (after Blank): a sixth joker slot');
		S = toShop('vo-1', 99); const r0 = E.view(S).reroll; redeem(S, 'v_reroll_surplus');
		A(E.view(S).reroll === r0 - 2, 'Reroll Surplus: rerolls cost $2 less', [r0, E.view(S).reroll]);
		S = toShop('vo-1', 99); redeem(S, 'v_overstock_norm'); G().GAME.dollars = 99; E.act(S, { t: 'reroll' });
		A(E.view(S).shopJokers.length === 3, 'Overstock: the shop has a third card slot');
		S = toShop('vo-1', 99); const c0 = E.view(S).shopJokers.map((j) => j.cost); redeem(S, 'v_clearance_sale'); const c1 = E.view(S).shopJokers.map((j) => j.cost);
		A(c1.every((c, i) => c <= c0[i]) && c1.some((c, i) => c < c0[i]), 'Clearance Sale: everything in the shop is 25% off', [c0, c1]);
		// Magic Trick: a playing card in the shop joins the deck
		S = toShop('vo-1', 99); redeem(S, 'v_magic_trick'); let at = -1;
		for (let n = 0; n < 60 && at < 0; n++) { G().GAME.dollars = 99; E.act(S, { t: 'reroll' }); at = E.view(S).shopJokers.findIndex((j) => j.set === 'Card'); }
		const card = at >= 0 ? E.view(S).shopJokers[at] : null, ok = at >= 0 && E.act(S, { t: 'joker', i: at }).ok;
		A(ok && card.face && card.face.rank && G().playing_cards.length === 53 && E.view(S).deck === 53 && E.view(S).cards.length === 0, 'Magic Trick: the shop may hold a playing card; bought, it joins your deck (53 cards), not your card slots', card);
	}

	// ---- the boss reroll
	{
		let S = toShop('vo-1', 99);
		A(E.view(S).boss.name && E.view(S).boss.reroll === null, 'the view names the boss of the ante; without a voucher it cannot be rerolled');
		redeem(S, 'v_directors_cut'); E.act(S, { t: 'next' });
		const b0 = E.view(S).boss, d0 = E.view(S).dollars, r = E.act(S, { t: 'boss' }), b1 = E.view(S).boss, again = E.act(S, { t: 'boss' });
		A(S.phase === 'blind' && b0.reroll === 10 && r.ok && b1.name && b1.name !== b0.name && E.view(S).dollars === d0 - 10 && b1.reroll === null && !again.ok, "Director's Cut: the boss of the ante is rerolled for $10, once an ante (" + b0.name + ' became ' + b1.name + ')', [b0, b1, again]);
		S = toShop('vo-1', 99); redeem(S, 'v_directors_cut'); redeem(S, 'v_retcon'); G().GAME.dollars = 99; E.act(S, { t: 'next' });
		const names = new Set([E.view(S).boss.name]); let n = 0; while (n < 3 && E.act(S, { t: 'boss' }).ok) { names.add(E.view(S).boss.name); n++; }
		A(n === 3 && names.size >= 3 && E.view(S).boss.reroll === 10 && E.act(S, { t: 'blind' }).ok, 'Retcon: again and again, while the $10 is there', [...names]);
		const R = toShop('vo-1'); E.act(R, { t: 'next' });
		A(!E.act(R, { t: 'boss' }).ok, 'no voucher, no reroll');
	}

	// ---- STARS: a run is worth 100 at the most, though Hieroglyph and Petroglyph let it beat more than 24 blinds
	{
		const S = toShop('vo-1', 99), one = E.starsFor(S);
		Eng._R().beaten = 24; const full = E.starsFor(S); Eng._R().beaten = 31; const over = E.starsFor(S);
		G().GAME.won = true; const won = E.starsFor(S); G().GAME.won = false;
		A(one === 3 && full === 72 && over === 72 && won === 100, '3 stars a blind for the first 24 blinds beaten and 28 for the win: 100 at the most, however many blinds a run with Hieroglyph beats', [one, full, over, won]);
	}

	// ---- a run begun under the earlier rules
	{
		const S = toShop('vo-1', 99, 8), v = E.view(S);
		A(v.rev === 8 && v.vouchers === null && !E.act(S, { t: 'voucher', i: 0 }).ok && v.owned.length === 0 && Eng.decode('vJBwAq') && Eng.decode('vJBwAq').length === 3, 'a run of revision 8 has no voucher for sale; a newer record holds the buying of one and a boss reroll');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
