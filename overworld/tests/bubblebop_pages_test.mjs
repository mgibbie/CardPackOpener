// bubblebop_pages_test.mjs — BUBBLEBOP'S PAGES AND A RUN'S SWITCHES (Plans/BUBBLEBOP_MODS_PLAN.md, stage 1).
// Pages are Micatro's rule: after a blind is taken, 1 of 3 Pages must be picked (a kind of card gets an effect for the
// round, the blind's target shifts, there may be a prize). In Bubblebop they are a switch of the Mods menu, on by default
// there, and the switch is in the run's record. Also here: the account's store for the Mods menu (server/bbprefs.mjs).
//   node overworld/tests/bubblebop_pages_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { STATES } from '../../micatro/js/engine/run.js';
import { clean, handleBbprefs, MAX_MODS } from '../../server/bbprefs.mjs';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const ON = { pages: true };
/** Play a run with Pages on until its Pages are offered (taking blinds, beating them, leaving shops). -> S or null */
const toPages = (seed) => { const S = E.create(seed, undefined, ON), H = nodeHook(E, S); for (let g = 0; g < 300 && S.phase !== 'pages'; g++) { if (S.phase === 'lost' || S.phase === 'won') return null; if (S.phase === 'blind') E.act(S, { t: 'blind' }); else if (S.phase === 'shop') E.act(S, { t: 'next' }); else if (S.phase === 'pack') E.act(S, { t: 'skip' }); else step(H, 'best'); } return S.phase === 'pages' ? S : null; };

try {
	// ---- the switch, and the record
	{
		const off = E.create('pg-0'), on = E.create('pg-0', undefined, ON);
		A(off.acts === 'v' + 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[E.RULES_REV] + 'A' && E.view(off).opts.pages === false && on.acts.endsWith('B') && E.view(on).opts.pages === true, 'a run says in the head of its record whether Pages are on (after its rules revision: A off, B on); the engine turns none on unasked', [off.acts, on.acts]);
		let met = 0; for (let k = 0; k < 12; k++) { const S = E.create('pg-' + k), H = nodeHook(E, S); for (let g = 0; g < 60 && S.phase !== 'lost' && S.level < 4; g++) { if (S.phase === 'blind') { E.act(S, { t: 'blind' }); if (S.phase === 'pages') met++; continue; } if (S.phase === 'shop') E.act(S, { t: 'next' }); else step(H, 'best'); } }
		A(met === 0, 'with Pages off no Pages screen is met (12 runs, 3 blinds each)');
		A(E.replay('pg-0', 'vNC') === null && E.replay('pg-0', 'vN') === null && E.replay('pg-0', 'vNB') && E.view(E.replay('pg-0', 'vNB')).opts.pages === true, 'a record replays with its own switch; a head with a switch not known here, or with none, does not replay');
		const old = E.create('pg-0', 12);
		A(old.acts === 'vM' && E.view(old).opts.pages === false, 'a run of revision 12 has no switches in its head, and no Pages');
	}

	// ---- the Pages screen
	{
		let S = null; for (let k = 0; k < 40 && !S; k++) S = toPages('pg-' + k);
		const v = E.view(S);
		A(S && v.pages.length === 3 && v.pages.every((p) => p.name && p.lines.length >= 2 && p.lines.every((l) => !/[{}#]/.test(l)) && /Required score|required score/.test(p.lines.join(' '))) && v.board.flat().filter(Boolean).length === 0, 'after a blind is taken its 3 Pages are offered, each with its name and lines in plain words; no board is dealt yet', v.pages);
		A(!E.act(S, { t: 'pop', path: [[0, 0]] }).ok && !E.act(S, { t: 'blind' }).ok && !E.act(S, { t: 'page', i: 3 }).ok && !E.act(S, { t: 'bomb', at: [3, 3] }).ok, 'one must be picked: no chain, no item, no other blind, no Page that is not there');
		const pick = v.pages[1], pct = +(pick.lines.join(' ').match(/Required score ([+-]\d+)%/) || [0, 0])[1];
		const r = E.act(S, { t: 'page', i: 1 }), w = E.view(S), base = { Small: 1, Big: 1.5, Boss: 2 };
		A(r.ok && S.phase === 'play' && w.page && w.page.name === pick.name && w.page.lines.join() === pick.lines.join() && w.board.flat().filter(Boolean).length === 49 && w.pages === null, 'picked: the blind begins (the board is dealt) and the view keeps the Page in force for the round', w.page);
		const plainTarget = (() => { const T = E.create(S.seed); const H = nodeHook(E, T); for (let g = 0; g < 300 && T.level < S.level; g++) { if (T.phase === 'shop') E.act(T, { t: 'next' }); else step(H, 'best'); if (T.phase === 'lost') break; } if (T.phase === 'eval') E.act(T, { t: 'cash' }); if (T.phase === 'shop') E.act(T, { t: 'next' }); if (T.phase === 'blind') E.act(T, { t: 'blind' }); return E.view(T).blind.chips; })();
		A(Math.abs(w.blind.chips - plainTarget * (1 + pct / 100)) <= 1, 'its "Required score" line shifts the target of this round\'s blind (' + plainTarget + ' ' + (pct >= 0 ? '+' : '') + pct + '% = ' + w.blind.chips + ')', [plainTarget, pct, w.blind.chips]);
		const R = E.replay(S.seed, S.acts);
		A(R && JSON.stringify(E.view(R).board) === JSON.stringify(w.board) && JSON.stringify(E.view(R).page) === JSON.stringify(w.page) && /g/.test(S.acts), 'the pick is in the record, which replays to the same Page and board', S.acts);
	}

	// ---- the board's words; round rules; whole runs
	{
		const lines = new Set(); let runs = 0, bad = [], rules = { chain: null, bombs: null };
		for (let k = 0; k < 30; k++) {
			const S = E.create('pgw-' + k, undefined, ON), H = nodeHook(E, S); runs++;
			for (let g = 0; g < 2500 && S.phase !== 'lost' && S.phase !== 'won'; g++) {
				if (S.phase === 'blind') { E.act(S, { t: 'blind' }); continue; }   // (the suites' bot would pick the first Page itself)
				if (S.phase === 'pages') {
					const ps = E.view(S).pages; ps.forEach((p) => p.lines.forEach((l) => lines.add(l)));
					let i = ps.findIndex((p) => /chain length this round/.test(p.lines.join(' ')) && !rules.chain); if (i >= 0) { const c0 = Eng.chainMax(); E.act(S, { t: 'page', i }); rules.chain = [c0, E.view(S).chainMax, ps[i].lines.find((l) => /Round rule/.test(l))]; continue; }
					i = ps.findIndex((p) => /Round rule: .*Bomb/.test(p.lines.join(' ')) && !rules.bombs); if (i >= 0) { E.act(S, { t: 'page', i }); rules.bombs = [E.view(S).items[0].left, ps[i].lines.find((l) => /Round rule/.test(l))]; continue; }
					E.act(S, { t: 'page', i: 0 });
				} else if (S.phase === 'cut') E.act(S, { t: 'cut', i: 0 });
				else if (S.phase === 'pack') E.act(S, { t: 'skip' });
				else if (S.phase === 'shop') { if (!E.view(S).shop) bad.push('pgw-' + k + ': a shop with no offers'); E.act(S, { t: 'next' }); }
				else step(H, 'best');
				if (S.phase === 'play') { const v = E.view(S); if (v.board.flat().filter(Boolean).length + v.deck + v.discard !== G().playing_cards.length) { bad.push('pgw-' + k + ': cards out of place'); break; } }
			}
			const R = E.replay(S.seed, S.acts); if (!R || R.phase !== S.phase || R.level !== S.level || E.starsFor(R) !== E.starsFor(S)) bad.push('pgw-' + k + ': replay differs');
		}
		A(bad.length === 0, runs + ' whole runs with Pages on: every card in one place, every shop stocked (a pack prize opens after the cash-out, before it), every run replays', bad);
		const all = [...lines];
		A(all.length > 40 && !all.some((l) => /discard|hand size/i.test(l)), 'the Pages\' lines (' + all.length + ' different ones met) say Bomb for discard and chain length for hand size', all.filter((l) => /discard|hand size/i.test(l)));
		A(rules.chain && rules.chain[1] === Math.max(4, rules.chain[0] - 1), 'a Page\'s round rule "-1 chain length this round" shortens the longest chain for that blind (' + (rules.chain && rules.chain.join(' / ')) + ')', rules.chain);
		A(!rules.bombs || typeof rules.bombs[0] === 'number', 'a round rule about Bombs is in force (' + (rules.bombs ? rules.bombs[1] + ': ' + rules.bombs[0] + ' Bombs' : 'none met in these runs') + ')');
	}

	// ---- a prize: remove a card of the deck (the state is put there by the test: the prize is rare)
	{
		const S = E.create('pg-0', undefined, ON), H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') !== 'shop'; i++) { /* the Small Blind (the bot picks a Page if it must) */ }
		G().GAME.page_remove = 1; G().GAME.page_remove_then = STATES.SHOP; G().STATE = STATES.PAGE_REMOVE;
		const v = E.view(S), card = v.cut.cards[5];
		A(S.phase === 'shop' && v.phase === 'cut' && v.cut.n === 1 && v.cut.cards.length === 52 && v.cut.cards[0].suit === 'Spades' && v.cut.cards[0].rank === 'Ace', 'the prize "remove a card": the view lists your deck (by suit, high to low) to pick from', v.cut.cards.slice(0, 3));
		const r = Eng.act({ t: 'cut', i: 5 }), w = Eng.view();
		A(r.ok && w.phase === 'shop' && G().playing_cards.length === 51 && !G().playing_cards.some((c) => c.sort_id === card.id) && !Eng.act({ t: 'cut', i: 0 }).ok && Eng.decode('vNBBdAF')[1].i === 5 && Eng.decode('vNBBdBA')[1].i === 64, 'the card picked leaves the deck for good, and the shop goes on; the record holds which card (a deck may be longer than 64)', [w.phase, G().playing_cards.length]);
	}

	// ---- the account's store for the Mods menu
	{
		const c = clean({ pages: false, mods: ['pokermon', 'pokermon', 'BAD ID', 7, 'nacho'], off: { pokermon: ['j_poke_pikachu', 'j_poke_pikachu', 'no good!', 'c_poke_leftovers'], 'Bad Mod': ['x'], nacho: 'no' }, junk: 1 });
		A(JSON.stringify(c) === JSON.stringify({ v: 1, pages: false, mods: ['pokermon', 'nacho'], off: { pokermon: ['j_poke_pikachu', 'c_poke_leftovers'] }, deck: 'b_red', unlimitedEnergy: false }) && clean(null).pages === true && clean({ mods: Array.from({ length: 99 }, (_, i) => 'm' + i) }).mods.length === MAX_MODS, 'the store keeps only what a Mods menu holds: Pages on or off (on unless said), mod ids, and the cards switched off in each, the deck, Pokermon\'s Unlimited Energy (off unless plainly on); anything else is dropped');
		A(clean({ deck: 'b_painted' }).deck === 'b_painted' && clean({ deck: 'b_mmc_prime' }).deck === 'b_mmc_prime' && clean({ deck: 'Painted Deck!' }).deck === 'b_red' && clean({ deck: 7 }).deck === 'b_red' && clean({}).deck === 'b_red', 'and the deck picked for new runs (a deck\'s key; the Red Deck unless one is named)');
		const rows = new Map(), store = { get: async (k) => rows.get(k) || null, setJSON: async (k, v) => { rows.set(k, JSON.parse(JSON.stringify(v))); } };
		const json = (o, s = 200) => ({ ...o, status: s }), call = (username, body) => handleBbprefs({ action: 'bubblebop-prefs', body, store, username, json, now: 1234 });
		const none = await call('ann', {}), guest = await call('', { set: { pages: false } }), set = await call('ann', { set: { pages: false, mods: ['pokermon'], off: { pokermon: ['j_poke_abra'] } } }), got = await call('ann', {}), other = await call('bob', {});
		A(none.prefs === null && guest.status === 401 && set.prefs.pages === false && set.prefs.at === 1234 && got.prefs.mods.join() === 'pokermon' && got.prefs.off.pokermon.join() === 'j_poke_abra' && other.prefs === null && [...rows.keys()].join() === 'bbprefs:ann', 'an account\'s menu is saved in its own row and read back; a guest has none on the server; another account has its own', [none, guest.status, got, [...rows.keys()]]);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
