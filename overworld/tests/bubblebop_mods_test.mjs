// bubblebop_mods_test.mjs — BUBBLEBOP WITH MICATRO'S MODS (Plans/BUBBLEBOP_MODS_PLAN.md, stage 2: the Pokermon family).
//   - a run is begun with mods that are loaded; its record's head names them and the cards switched off in each
//   - a card switched off is never sold nor dealt from a pack
//   - a mod's cards say the board's words (the glossary); the Mods menu's catalogue lists them
//   - Energy and Items act on the leftmost joker that fits, or on the joker named; some on bubbles picked
//   - a mod's own packs open like the others; a card of one may be kept
//   - a run with a mod on is practice (it pays no stars); a record whose mods are not loaded does not replay
//   node overworld/tests/bubblebop_mods_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { glossary } from '../../bubblebop/js/glossary.js';
import '../../bubblebop/js/modsource.js';
import { add_joker, create_card, E_MANAGER, P_CENTERS } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
const mk = (key) => { const c = create_card(P_CENTERS[key].set, G().consumeables, null, null, null, null, key); c.add_to_deck(); G().consumeables.emplace(c); E_MANAGER.flush(); return c; };
const FAMILY = ['pokermon', 'nacho', 'pokermonplus'];

try {
	// ---- before a mod is loaded
	{
		A(E.modList().length >= 15 && FAMILY.every((id) => E.modList().some((m) => m.id === id && m.name && m.description)) && E.modList().find((m) => m.id === 'nacho').requires.join() === 'pokermon' && !E.modList().some((m) => m.id === 'jokertoggle'), 'the Mods menu\'s list: Micatro\'s mods, each with its name and what it adds; Nacho\'s needs Pokermon');
		let threw = false; try { E.create('m-1', undefined, { mods: ['pokermon'] }); } catch (e) { threw = true; }
		A(threw && E.replay('m-1', 'vODBAAA') === null && E.modsOf('vODBAAA').join() === 'pokermon' && E.practiceRun('vODBAAA') && !E.practiceRun('vOB') && !E.practiceRun('vNB'), 'a run cannot be begun, nor a record replayed, with a mod that is not loaded; a record\'s head says which mods it needs, and that it is practice');
	}
	const got = await E.loadMods(['nacho', 'pokermonplus']);
	A(got.join() === 'pokermon,nacho,pokermonplus' && E.modsLoaded().join() === got.join(), 'loading Nacho\'s and Pokermon+ loads Pokermon first (they need it)');

	// ---- the record's head; the cards switched off
	{
		const cards = Eng.modCards('pokermon'), off = { pokermon: [cards[10], cards[900]] };
		const S = E.create('m-1', undefined, { pages: false, mods: FAMILY, off }), v = E.view(S);
		A(cards.length > 1100 && S.acts.startsWith('v' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[E.RULES_REV] + 'CD') && v.opts.mods.join() === FAMILY.join() && v.opts.off.pokermon.join() === off.pokermon.join() && v.opts.pages === false, 'a run begun with the three mods says so in its record\'s head, with the 2 cards switched off', S.acts);
		const R = E.replay('m-1', S.acts);
		A(R && JSON.stringify(E.view(R).opts) === JSON.stringify(v.opts), 'the head replays to the same mods and switches');
		const plainRun = E.create('m-1');
		A(plainRun.acts.length === 3 && E.view(plainRun).opts.mods.length === 0, 'a run with no mod is as short as before');
		const old = E.create('m-1', 13, { mods: FAMILY });
		A(E.view(old).opts.mods.length === 0 && old.acts === 'vNA', 'a run of revision 13 has no mods, whatever is asked');
	}
	{
		// every Pokermon joker of the first 300 switched off: none of them is ever in a shop
		const cards = Eng.modCards('pokermon'), offKeys = cards.filter((k) => P_CENTERS[k].set === 'Joker').slice(0, 300), offSet = new Set(offKeys), seen = new Set(); let sold = [];
		for (let k = 0; k < 6; k++) {
			const S = E.create('moff-' + k, undefined, { mods: ['pokermon'], off: { pokermon: offKeys } }), H = nodeHook(E, S);
			for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind */ }
			for (let n = 0; n < 25 && S.phase === 'shop'; n++) { E.view(S).shopJokers.forEach((j) => { seen.add(j.key); if (offSet.has(j.key)) sold.push(j.key); }); G().GAME.dollars = 99; if (!E.act(S, { t: 'reroll' }).ok) break; }
		}
		const modSeen = [...seen].filter((k) => P_CENTERS[k].mod === 'pokermon');
		A(sold.length === 0 && modSeen.length > 40, 'with 300 Pokermon jokers switched off, 150 rerolled shops sold ' + modSeen.length + ' different Pokermon cards and none of the 300', sold.slice(0, 5));
	}

	// ---- the board's words
	{
		A(glossary('+1 discard Gains +1 Mult if hand is played when 0 discards remaining').text === '+1 Bomb Gains +1 Mult if hand is played when 0 Bombs left' && glossary('+1 hand size Earn $1 for each Queen held in hand').text === '+1 chain length Earn $1 for each Queen in the ring' && glossary('1 in 3 chance for each discarded Enhanced card to become a Glass card').text === '1 in 3 chance for each Enhanced bubble a Bomb clears to become a Glass card' && !glossary('+4 Mult').changed, 'the glossary: a discard is a Bomb, a discarded card a bubble a Bomb clears, hand size chain length, held in hand the ring');
		const S = E.create('m-2', undefined, { mods: ['pokermon'] }); give('j_poke_charmander'); give('j_poke_bulbasaur');
		const js = E.view(S).jokers;
		A(/^\+1 Bomb Gains \+1 Mult if hand is played when 0 Bombs left/.test(js[0].text) && /^\+1 chain length Earn \$1 for each .* in the ring/.test(js[1].text) && js.every((j) => j.mod === 'pokermon'), 'Charmander and Bulbasaur read in the board\'s words: ' + js[0].text, js.map((j) => j.text));
		E.act(S, { t: 'blind' });
		A(E.view(S).items[0].left === 3 && E.view(S).chainMax === 6, 'and play by them: Charmander\'s +1 discard is one more Bomb (3, with the Red Deck\'s), Bulbasaur\'s +1 hand size a chain of 6');
		const cat = E.modCatalog('pokermon');
		A(cat.length === Eng.modCards('pokermon').length && cat.every((c) => c.key && c.name && c.set) && cat.find((c) => c.key === 'j_poke_charmander').text.startsWith('+1 Bomb') && new Set(cat.map((c) => c.set)).has('Item') && cat.filter((c) => c.set === 'Joker').every((c) => c.text.length > 3), 'the Mods menu\'s catalogue of Pokermon: ' + cat.length + ' cards (jokers, Items, Energy, ...), each with its name and its words for the board', cat.filter((c) => c.set === 'Joker' && c.text.length <= 3).slice(0, 3));
		A(E.replay(S.seed, S.acts) !== null, '(reading the catalogue does not lose the run in hand: it is rebuilt from its record)');
	}

	// ---- Energy and Items
	{
		const S = E.create('m-3', undefined, { mods: ['pokermon'] }); const a = give('j_poke_pikachu'), b = give('j_poke_raichu');
		const en = (j) => (j.ability.extra && j.ability.extra.energy_count) | 0 || (j.ability.energy_count | 0);
		mk('c_poke_lightning_energy'); const r1 = E.act(S, { t: 'use', i: 0 });
		mk('c_poke_lightning_energy'); const r2 = E.act(S, { t: 'use', i: 0, joker: 1 });
		A(r1.ok && r2.ok && en(a) === 1 && en(b) === 1 && E.view(S).cards.length === 0, 'a Lightning Energy energizes the leftmost Lightning joker (Pikachu); used on the joker named, that one (Raichu)', [en(a), en(b)]);
		mk('c_poke_water_energy'); const r3 = E.act(S, { t: 'use', i: 0 }), r4 = E.act(S, { t: 'use', i: 0, joker: 5 });
		A(!r3.ok && !r4.ok && E.view(S).cards.length === 1, 'a Water Energy has no Water joker to act on: it is not used; nor on a joker that is not there');
		const R = E.replay(S.seed, S.acts);
		A(R === null || E.view(R).jokers.length === 0, '(the test\'s own cards are not in a record)');
		// an Item on bubbles picked: Fire Stone (up to 4 selected cards become Mult cards, 1 is destroyed)
		const T = E.create('m-4', undefined, { mods: ['pokermon'] }); E.act(T, { t: 'blind' }); mk('c_poke_firestone');
		const it = E.view(T).cards[0], cells = [[0, 0], [2, 2], [4, 4], [6, 6]], r5 = E.act(T, { t: 'use', i: 0, cells });
		const after = cells.map(([x, y]) => E.view(T).board[x][y]).filter(Boolean);
		A(it.pick && it.pick.max === 4 && /picked bubbles/.test(it.text) && r5.ok && G().playing_cards.length === 51 && after.filter((c) => c.enh === 'Mult').length >= 3, 'Fire Stone is used on 4 bubbles picked: they become Mult bubbles and 1 is destroyed (51 cards)', [it, G().playing_cards.length]);
		// an Item that acts on "each card in hand": the bubbles picked are its hand
		mk('c_poke_leafstone'); const leaf = E.view(T).cards[0], r6 = E.act(T, { t: 'use', i: 0 }), r7 = E.act(T, { t: 'use', i: 0, cells: [[1, 1], [1, 2], [1, 3]] });
		A(!leaf.pick && !r6.ok && r7.ok && E.view(T).cards.length === 0, 'Leaf Stone ("each card in hand") cannot be used on nothing; used on bubbles picked, they are its hand', [r6, r7]);
	}

	// ---- THE OWNER'S RULINGS on the Pokermon table (2026-12-11)
	{
		// 1. a card is "drawn" only when its bubble drops in after the deal (Taillow: +4 Mult when you draw an Ace)
		const S = E.create('m-5', undefined, { mods: ['pokermon'] }); const tail = give('j_poke_taillow'); E.act(S, { t: 'blind' });
		const dealt = tail.ability.extra && tail.ability.extra.mult !== undefined ? tail.ability.extra.mult : tail.ability.mult;
		const deck = G().deck.cards, ace = Eng._R().byId; let moved = false;
		// (an Ace of the board is put on top of the draw pile in place of its top card: the test's layout)
		{ const R = Eng._R(); for (let x = 0; x < 7 && !moved; x++) for (let y = 0; y < 7 && !moved; y++) { const c = R.byId.get(R.board[x][y]); if (c.base.value === 'Ace' && !(x <= 1 && y === 0)) { const top = deck[deck.length - 1]; R.area.remove_card(c); R.byId.delete(c.sort_id); G().deck.remove_card(top); R.area.emplace(top); R.byId.set(top.sort_id, top); R.board[x][y] = top.sort_id; G().deck.cards.push(c); c.area = G().deck; moved = true; } } }
		const before = E.view(S).jokers[0].text;
		E.act(S, { t: 'pop', path: [[0, 0]] });
		const after = E.view(S).jokers[0].text, num = (t) => +((t.match(/Currently \+(\d+) Mult/) || [0, -1])[1]);
		A(moved && num(before) === 0 && num(after) === 4 && (dealt | 0) === 0, 'cards drawn: the deal of the board draws nothing (Taillow stays at +0 with every Ace dealt); an Ace that DROPS IN after a chain is drawn (+4 Mult)', [before, after]);
		// 3. leftmost held = the ring bubble furthest left on the board (Mr. Mime retriggers the leftmost card held 3 more times)
		const mime = (keys, steelAt) => { const T = E.create('m-6', undefined, { mods: ['pokermon'] }); keys.forEach(give); E.act(T, { t: 'blind' }); const R = Eng._R(); R.byId.get(R.board[steelAt[0]][steelAt[1]]).set_ability(P_CENTERS.m_steel); const s0 = E.view(T).score; E.act(T, { t: 'pop', path: [[3, 3]] }); return E.view(T).score - s0; };
		const plainPop = (() => { const T = E.create('m-6', undefined, { mods: ['pokermon'] }); E.act(T, { t: 'blind' }); E.act(T, { t: 'pop', path: [[3, 3]] }); return E.view(T).score; })();
		const leftSteel = mime(['j_poke_mrmime'], [2, 2]), rightSteel = mime(['j_poke_mrmime'], [4, 4]), noMime = mime([], [2, 2]);
		A(noMime === Math.floor(plainPop * 1.5) && rightSteel === Math.floor(plainPop * 1.5) && leftSteel === Math.floor(plainPop * Math.pow(1.5, 4)), 'the leftmost card held is the ring bubble furthest left on the board: Mr. Mime retriggers a Steel bubble at the left edge of the ring 3 more times (X1.5 four times over), and not one at its right edge', [plainPop, noMime, rightSteel, leftSteel]);
		// 4. "draws 1 extra card" is +1 chain length: Cottonee for the first chain of a round, Minccino from a Bomb until the next chain
		const C = E.create('m-7', undefined, { mods: ['pokermon'] }); give('j_poke_cottonee'); E.act(C, { t: 'blind' });
		const c1 = E.view(C).chainMax; E.act(C, { t: 'pop', path: [[0, 0]] }); const c2 = E.view(C).chainMax;
		A(c1 === 7 && c2 === 6, 'Cottonee (+1 hand size, and "the first hand drawn each round draws 1 extra card"): a chain of up to 7 for the first chain of the round, 6 after', [c1, c2]);
		const M = E.create('m-8', undefined, { mods: ['pokermon'] }); give('j_poke_minccino'); E.act(M, { t: 'blind' });
		const m0 = E.view(M).chainMax; E.act(M, { t: 'bomb', at: [5, 5] }); const m1 = E.view(M).chainMax; E.act(M, { t: 'pop', path: [[0, 0]] }); const m2 = E.view(M).chainMax;
		A(m0 === 5 && m1 === 6 && m2 === 5, 'Minccino ("each discard draws 1 extra card"): a Bomb used gives +1 chain length until your next chain', [m0, m1, m2]);
		// 3b. Beartic: the bubble frozen at the end of a round is dealt onto the next board for certain, and gives X1.5 in the ring
		let bearDealt = 0, bearTried = 0; const bearAt = new Set();   // (it is the first bubble dealt: the same cell in every run)
		for (const seed of ['bear-1', 'bear-2', 'bear-3', 'bear-4']) {
			const B = E.create(seed, undefined, { mods: ['pokermon'] }), H = nodeHook(E, B); give('j_poke_beartic'); E.act(B, { t: 'blind' });
			for (let i = 0; i < 20 && B.phase === 'play'; i++) step(H, 'best');
			if (B.phase !== 'eval' && B.phase !== 'shop') continue;
			const fz = G().playing_cards.filter((c) => c.ability.poke_frozen !== undefined); if (fz.length !== 1) continue;
			if (B.phase === 'eval') E.act(B, { t: 'cash' }); while (B.phase === 'pack') E.act(B, { t: 'skip' }); E.act(B, { t: 'next' }); if (B.phase !== 'blind') continue;
			E.act(B, { t: 'blind' }); bearTried++; const bd = Eng._R().board; let at = ''; for (let x = 0; x < 7; x++) for (let y = 0; y < 7; y++) if (bd[x][y] === fz[0].sort_id) at = x + ',' + y; bearAt.add(at); if (at && fz[0].ability.poke_frozen !== undefined) bearDealt++;
		}
		A(bearTried >= 3 && bearDealt === bearTried && bearAt.size === 1, 'Beartic: the bubble it froze at the end of a round is on the next board, still frozen, every time (' + bearDealt + ' of ' + bearTried + ' runs)', [bearTried, bearDealt]);
		const N = E.create('m-8'); E.act(N, { t: 'blind' }); E.act(N, { t: 'bomb', at: [5, 5] });
		A(E.view(N).chainMax === 5, 'none of it in a run with no mod');
	}

	// ---- a mod's own packs; keeping a card
	{
		let P = null, name = '';
		for (let k = 0; k < 60 && !P; k++) { const S = E.create('mp-' + k, undefined, { mods: ['pokermon'] }), H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* */ } const pi = (E.view(S).packs || []).findIndex((p) => p.mod === 'pokermon'); if (pi >= 0) { G().GAME.dollars = 99; name = E.view(S).packs[pi].name; if (E.act(S, { t: 'pack', i: pi }).ok) P = S; } }
		const v = P && E.view(P);
		A(P && P.phase === 'pack' && v.pack.cards.length >= 2 && v.pack.cards.every((c) => c.name && c.set), 'a Pokermon pack (' + name + ') is bought and opens: ' + (v && v.pack.cards.map((c) => c.set + ' ' + c.name).join(', ')));
		const ki = v.pack.cards.findIndex((c) => c.keep), kc = v.pack.cards[ki >= 0 ? ki : 0];
		const r = ki >= 0 ? E.act(P, { t: 'keep', i: ki }) : E.act(P, { t: 'take', i: 0 });
		while (P.phase === 'pack') E.act(P, { t: 'skip' });
		A(r.ok && P.phase === 'shop' && (ki < 0 || E.view(P).cards.some((c) => c.key === kc.key)), ki >= 0 ? 'a card of it is kept: ' + kc.name + ' is in your card slots' : 'a card of it is taken', [r, E.view(P).cards.map((c) => c.name)]);
		const R = E.replay(P.seed, P.acts);
		A(R && E.view(R).phase === 'shop' && JSON.stringify(E.view(R).cards.map((c) => c.key)) === JSON.stringify(E.view(P).cards.map((c) => c.key)), 'and the run replays from its record to the same cards');
	}

	// ---- whole runs with the family on
	{
		const bad = []; let ends = [];
		for (let k = 0; k < 8; k++) {
			const S = E.create('mrun-' + k, undefined, { pages: true, mods: FAMILY }), H = nodeHook(E, S);
			for (let g = 0; g < 2500 && S.phase !== 'lost' && S.phase !== 'won'; g++) {
				const v = E.view(S);
				if (S.phase === 'shop') {
					for (let i = 0; i < (E.view(S).shopJokers || []).length; i++) { const c = E.view(S).shopJokers[i]; if (c.cost <= E.view(S).dollars) E.act(S, { t: 'joker', i }); }
					for (let i = E.view(S).cards.length - 1; i >= 0; i--) E.act(S, { t: 'use', i });
					const pk = E.view(S).packs || []; if (pk.length && pk[0].cost + 3 <= E.view(S).dollars && E.act(S, { t: 'pack', i: 0 }).ok) { for (let q = 0; q < 8 && S.phase === 'pack'; q++) { const pc = E.view(S).pack.cards; let took = false; for (let j = 0; j < pc.length && !took; j++) took = E.act(S, { t: 'take', i: j, ...(pc[j].pick ? { cells: [[1, 0], [3, 0]].slice(0, Math.max(pc[j].pick.min, 1)) } : {}) }).ok || (!!pc[j].keep && E.act(S, { t: 'keep', i: j }).ok); if (!took) E.act(S, { t: 'skip' }); } }
					if (S.phase === 'shop') E.act(S, { t: 'next' });
					continue;
				}
				if (S.phase === 'play' && v.board.flat().filter(Boolean).length + v.deck + v.discard !== G().playing_cards.length) { bad.push('mrun-' + k + ': cards out of place with ' + v.jokers.map((j) => j.name).join(', ')); break; }
				const before = S.acts.length, ph = S.phase; step(H, 'best');
				if (S.acts.length === before && S.phase === ph) { bad.push('mrun-' + k + ': stuck in ' + ph); break; }
			}
			ends.push(E.view(S).ante);
			const R = E.replay(S.seed, S.acts); if (!R || R.phase !== S.phase || R.level !== S.level || E.view(R).dollars !== E.view(S).dollars) bad.push('mrun-' + k + ': replay differs');
		}
		A(bad.length === 0, '8 whole runs with Pokermon, Nacho\'s and Pokermon+ on (their jokers, Items, Energy and packs bought and used): no run stuck, every card in one place, every run replays (they ended on antes ' + ends.join(', ') + ')', bad);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
