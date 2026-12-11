// bubblebop_items_test.mjs — BUBBLEBOP'S INVENTORY (owner, 2026-12-11; Plans/BUBBLEBOP_PLAN.md section 7b).
//   "an inventory, not just a bomb and magnet button ... so I can add more single use items over time ... however many
//    bombs or magnets you have should be replenished each blind"
//   - each item has its own stock, refilled at every blind; a run starts with 1 Bomb and 2 Magnets
//   - the Bomb is the discard (its bubbles are the cards discarded, Bombs in stock are the discards left); the Magnet is not
//   - the shop sells an item for the next blind only ($1) and an item to keep for the run ($5)
//   - a run begun before the inventory still has its shared pool of 3 tool charges
//   node overworld/tests/bubblebop_items_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
// (THE RUNS HERE ARE PLAYED ON RULES REVISION 14: the inventory as it was before a run had a deck. From revision 15 the
// Red Deck gives a second Bomb: bubblebop_decks_test.mjs.)
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const blind = (keys = [], seed = 'inv-1') => { const S = E.create(seed, 14), js = keys.map(give); E.act(S, { t: 'blind' }); return { S, js, H: nodeHook(E, S) }; };
const item = (S, id) => E.view(S).items.find((i) => i.id === id);
const stock = (S) => E.view(S).items.map((i) => i.id + ' ' + i.left + '/' + i.own).join(', ');
const toShop = (r) => { for (let i = 0; i < 40 && step(r.H, 'best') !== 'shop'; i++) { /* the blind */ } return r.S.phase === 'shop'; };
const MAG = { t: 'magnet', a: [5, 5], b: [6, 6] }, P3 = [[0, 0], [1, 0], [2, 0]];
const pop = (keys, first) => { const r = blind(keys); if (first) first(r.S); const s0 = E.view(r.S).score; E.act(r.S, { t: 'pop', path: P3 }); return E.view(r.S).score - s0; };

try {
	// ---- the stock
	{
		const ids = Object.keys(Eng.ITEMS);
		A(ids.join() === 'bomb,magnet' && Eng.ITEMS.bomb.start === 1 && Eng.ITEMS.magnet.start === 2 && ids.every((id) => Eng.ITEMS[id].once === 1 && Eng.ITEMS[id].keep === 5 && Eng.ITEMS[id].name && Eng.ITEMS[id].text && Eng.ITEMS[id].cells >= 1), 'the items: a Bomb (1 to start) and a Magnet (2 to start), each $1 for one blind and $5 to keep, each with its name, its words and how many bubbles it takes');
		const { S } = blind(), v = E.view(S);
		A(stock(S) === 'bomb 1/1, magnet 2/2' && v.items.every((i) => i.name && i.text && !i.shared && i.next === 0) && v.items[0].cells === 1 && v.items[1].cells === 2 && v.items[1].touch === true, 'a blind begins with 1 Bomb and 2 Magnets; the view lists each item with how many are left and how many come back', v.items);
		const b1 = E.act(S, { t: 'bomb', at: [3, 3] }), b2 = E.act(S, { t: 'bomb', at: [1, 1] });
		A(b1.ok && !b2.ok && /no Bomb left/.test(b2.error) && stock(S) === 'bomb 0/1, magnet 2/2', 'the Bomb is used once; a second is refused; the Magnets are untouched', [b2, stock(S)]);
		const m1 = E.act(S, MAG), m2 = E.act(S, MAG), m3 = E.act(S, MAG);
		A(m1.ok && m2.ok && !m3.ok && /no Magnet left/.test(m3.error) && stock(S) === 'bomb 0/1, magnet 0/2' && E.view(S).hands === 4, 'the two Magnets are used; a third is refused (no hand is spent by an item)', [m3, stock(S)]);
		const r = blind(); E.act(r.S, { t: 'bomb', at: [3, 3] }); E.act(r.S, MAG);
		A(toShop(r) && E.act(r.S, { t: 'next' }).ok && E.act(r.S, { t: 'blind' }).ok && stock(r.S) === 'bomb 1/1, magnet 2/2', 'at the next blind the stock is back: 1 Bomb, 2 Magnets', stock(r.S));
	}

	// ---- the Bomb is the discard; the Magnet is not
	{
		const m3 = E.preview(blind().S, P3).base.mult, base = pop([]), bomb = (S) => E.act(S, { t: 'bomb', at: [5, 5] }), mag = (S) => { E.act(S, MAG); E.act(S, MAG); };
		const baseB = pop([], bomb), baseM = pop([], mag);
		A(pop(['j_banner']) === (base / m3 + 30) * m3 && pop(['j_banner'], mag) === (baseM / m3 + 30) * m3 && pop(['j_banner'], bomb) === baseB, 'Banner: +30 Chips for each Bomb left (1: +30; the same with both Magnets used; nothing once the Bomb is used)', [base, pop(['j_banner'])]);
		A(pop(['j_mystic_summit']) === base && pop(['j_mystic_summit'], mag) === baseM && pop(['j_mystic_summit'], bomb) === baseB / m3 * (m3 + 15), 'Mystic Summit: +15 Mult when no Bomb is left (not for Magnets used)');
		const st = (keys) => stock(blind(keys).S);
		A(st(['j_drunkard']) === 'bomb 2/2, magnet 2/2' && st(['j_merry_andy']) === 'bomb 4/4, magnet 2/2' && st(['j_burglar']) === 'bomb 0/1, magnet 2/2' && E.view(blind(['j_burglar']).S).hands === 7, 'Drunkard: +1 Bomb each round. Merry Andy: +3 Bombs. Burglar: +3 hands and no Bombs (the Magnets stay)', [st(['j_drunkard']), st(['j_merry_andy']), st(['j_burglar'])]);
		const g = blind(['j_green_joker']); E.act(g.S, { t: 'pop', path: [[0, 0]] }); E.act(g.S, { t: 'pop', path: [[1, 0]] });
		const a = g.js[0].ability.mult; E.act(g.S, MAG); const b = g.js[0].ability.mult; E.act(g.S, { t: 'bomb', at: [5, 5] });
		A(a === 2 && b === 2 && g.js[0].ability.mult === 1, 'Green Joker: +1 Mult a hand played, -1 a Bomb used; a Magnet costs it nothing', [a, b, g.js[0].ability.mult]);
		const end = (keys, first) => { const r = blind(keys); if (first) first(r.S); for (let i = 0; i < 30 && r.S.phase === 'play'; i++) step(r.H, 'best'); if (r.S.phase === 'eval') E.act(r.S, { t: 'cash' }); return E.view(r.S).dollars; };
		A(end(['j_delayed_grat']) === end([]) + 2 && end(['j_delayed_grat'], mag) === end([], mag) + 2 && end(['j_delayed_grat'], bomb) === end([], bomb), 'Delayed Gratification: $2 for the Bomb unused at the end of the round (Magnets used or not); nothing once the Bomb was used', [end([]), end(['j_delayed_grat'])]);
		const t = blind(['j_trading']); E.act(t.S, MAG); const d0 = E.view(t.S).dollars; E.act(t.S, { t: 'bomb', at: [3, 3] });
		A(E.view(t.S).dollars === d0 + 3 && G().playing_cards.length === 51, 'Trading Card: the first Bomb of the round destroys its centre bubble for $3, a Magnet used before it or not');
		const u = blind(['j_burnt']); E.act(u.S, MAG); E.act(u.S, { t: 'bomb', at: [3, 3] });
		A(Object.values(E.view(u.S).handLevels).filter((h) => h.level === 2).length === 1, 'Burnt Joker: the first Bomb of the round levels a hand up, a Magnet used before it or not');
		// The Water: no discards is no Bombs
		const w = E.create('tune-0', 14), WH = nodeHook(E, w); G().GAME.round_resets.blind_choices.Boss = 'bl_water';
		for (let i = 0; i < 200 && !(w.phase === 'blind' && w.level === 3); i++) { if (w.phase === 'shop') E.act(w, { t: 'next' }); else step(WH, 'best'); if (w.phase === 'lost') break; }
		E.act(w, { t: 'blind' });
		A(E.view(w).blind.name === 'The Water' && stock(w) === 'bomb 0/1, magnet 2/2' && !E.act(w, { t: 'bomb', at: [3, 3] }).ok && E.act(w, MAG).ok, 'The Water (it starts with 0 discards): no Bomb for that blind; the Magnets are there', stock(w));
	}

	// ---- the shop: an item for the next blind, an item to keep
	{
		const kinds = new Set(), seen = { once: new Set(), keep: new Set() };
		for (let k = 0; k < 12; k++) { const r = blind([], 'inv-' + k); toShop(r); const sh = E.view(r.S).shop; kinds.add(sh.map((o) => o.k).join()); sh.forEach((o) => { if (seen[o.k]) seen[o.k].add(o.item + o.price); }); }
		A([...kinds].join() === 'hand,once,keep' && [...seen.once].every((x) => /^(bomb|magnet)1$/.test(x)) && [...seen.keep].every((x) => /^(bomb|magnet)5$/.test(x)) && seen.once.size === 2 && seen.keep.size === 2, 'every shop offers +1 hand, an item for the next blind ($1) and an item to keep ($5); which items, the seed says (over 12 shops both are met as each)', [[...kinds], [...seen.once], [...seen.keep]]);
		// with the test's money: both offers bought
		const r = blind(); toShop(r); G().GAME.dollars = 30;
		const sh = E.view(r.S).shop, oi = sh.findIndex((o) => o.k === 'once'), ki = sh.findIndex((o) => o.k === 'keep'), once = sh[oi].item, keep = sh[ki].item;
		const b1 = E.act(r.S, { t: 'buy', i: oi }), b2 = E.act(r.S, { t: 'buy', i: oi }), k1 = E.act(r.S, { t: 'buy', i: ki }), k2 = E.act(r.S, { t: 'buy', i: ki });
		A(b1.ok && b2.ok && k1.ok && !k2.ok && E.view(r.S).dollars === 30 - 1 - 1 - 5 && item(r.S, once).next === 2 && item(r.S, keep).own === Eng.ITEMS[keep].start + 1 && E.view(r.S).shop[ki].sold, `bought: 2 ${once}s for the next blind ($1 each: it can be bought again), and a ${keep} to keep ($5, once a shop)`, [E.view(r.S).dollars, E.view(r.S).items]);
		E.act(r.S, { t: 'next' }); E.act(r.S, { t: 'blind' });
		const want = (id) => Eng.ITEMS[id].start + (id === keep ? 1 : 0), now = (id) => want(id) + (id === once ? 2 : 0);
		A(item(r.S, 'bomb').left === now('bomb') && item(r.S, 'magnet').left === now('magnet') && item(r.S, once).next === 0, 'the next blind begins with them: ' + stock(r.S), stock(r.S));
		toShop(r); E.act(r.S, { t: 'next' }); E.act(r.S, { t: 'blind' });
		A(r.S.phase === 'play' && item(r.S, 'bomb').left === want('bomb') && item(r.S, 'magnet').left === want('magnet'), 'the blind after: the one-blind copies are gone, the kept one is still there (' + stock(r.S) + ')', stock(r.S));
	}
	{
		// the record, with the run's own money ($1 is always there after a blind)
		const r = blind([], 'inv-2'); E.act(r.S, MAG); toShop(r);
		const oi = E.view(r.S).shop.findIndex((o) => o.k === 'once'), id = E.view(r.S).shop[oi].item;
		E.act(r.S, { t: 'buy', i: oi }); E.act(r.S, { t: 'next' }); E.act(r.S, { t: 'blind' }); E.act(r.S, MAG);
		const R = E.replay(r.S.seed, r.S.acts);
		A(R && JSON.stringify(E.view(R).items) === JSON.stringify(E.view(r.S).items) && JSON.stringify(E.view(R).board) === JSON.stringify(E.view(r.S).board) && item(r.S, id).left >= Eng.ITEMS[id].start, 'a run that used and bought items replays from its record to the same stock and board', r.S.acts);
	}

	// ---- a run begun before the inventory
	{
		const S = E.create('inv-1', 7); E.act(S, { t: 'blind' });
		const v = E.view(S);
		A(v.rev === 7 && v.items.every((i) => i.shared && i.left === 3 && i.own === 3) && E.act(S, MAG).ok && E.view(S).items.every((i) => i.left === 2) && E.act(S, { t: 'bomb', at: [3, 3] }).ok && E.act(S, MAG).ok && !E.act(S, MAG).ok, 'a run of revision 7 keeps its one pool of 3 tool charges: the view shows both items drawing on it, and any 3 uses empty it');
		const H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the blind */ }
		A(E.view(S).shop.map((o) => o.k).join() === 'hand,tool', 'and its shop still sells "+1 tool charge"');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
