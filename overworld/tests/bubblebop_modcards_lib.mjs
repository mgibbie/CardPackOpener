// bubblebop_modcards_lib.mjs — EVERY CARD OF THE POKERMON FAMILY IS PLAYED on the board (Plans/BUBBLEBOP_MODS_PLAN.md,
// stage 2: "a test plays every card"). The family is 1,239 jokers and about 80 consumables, so the work is cut into
// parts, one suite each (bubblebop_modcards_<i>_test.mjs), to stay inside the gate's 300 s a suite.
//   a joker        is given to a run before its first blind, which is then played: a Magnet, a Bomb, chains by the suites'
//                  bot until the blind is beaten or lost, the cash-out. Nothing may throw; every card of the deck must be
//                  in one place after every action; the joker must read in words (no markup, no leftover "discard" or
//                  "hand size": the glossary).
//   a consumable   is made in the card slots during a blind and used: as it is, then on a bubble picked, then on three.
//                  Nothing may throw, and no card may go missing. (Whether it CAN be used is the card's own rule.)
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { add_joker, create_card, E_MANAGER, P_CENTERS } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

export const FAMILY = ['pokermon', 'nacho', 'pokermonplus'];
/** Every card of the mods `family` (part `part` of `parts`), then `runs` whole runs by the bot with them on. */
export async function playPart(part, parts, family = FAMILY, runs = 0) {
	let pass = 0, fail = 0;
	const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 900) : '')); } };
	const G = () => Eng._G();
	try {
		await E.loadMods(family);
		const FAMILY = [...new Set(family.flatMap((id) => [...E.modList().find((m) => m.id === id).requires, id]))];   // (with the mods they need)
		const all = family.flatMap((id) => Eng.modCards(id)), mine = all.filter((k, i) => i % parts === part - 1);
		const jokers = mine.filter((k) => P_CENTERS[k].set === 'Joker'), cons = mine.filter((k) => P_CENTERS[k].set !== 'Joker');
		const threw = [], lost = [], words = [], gone = [];
		const whole = (S) => { const v = E.view(S); return S.phase !== 'play' || v.board.flat().filter(Boolean).length + v.deck + v.discard === G().playing_cards.length; };
		for (const key of jokers) {
			try {
				const S = E.create('card-' + key.slice(-8), undefined, { mods: FAMILY }), H = nodeHook(E, S);
				add_joker(key); E_MANAGER.flush();
				const j = E.view(S).jokers.find((x) => x.key === key);
				// (a few are not jokers to hold: a form that leaves at once, a marker of the mod's own. They are played all the same.)
				if (!j) gone.push(key);
				else if (!j.name || /[{}]/.test(j.text) || /\bdiscards?\b|hand size|held in hand/i.test(j.text)) words.push(key + ': ' + j.text.slice(0, 80));
				E.act(S, { t: 'blind' }); if (!whole(S)) lost.push(key + ' (after the deal)');
				E.act(S, { t: 'magnet', a: [0, 0], b: [1, 1] }); E.act(S, { t: 'bomb', at: [5, 5] }); if (!whole(S)) lost.push(key + ' (after a Bomb)');
				for (let i = 0; i < 14 && S.phase === 'play'; i++) { step(H, 'best'); if (!whole(S)) { lost.push(key + ' (after a chain)'); break; } }
				if (S.phase === 'eval') E.act(S, { t: 'cash' });
				while (S.phase === 'pack') E.act(S, { t: 'skip' });
			} catch (e) { threw.push(key + ': ' + String(e && e.stack).split('\n').slice(0, 2).join(' | ').slice(0, 200)); }
		}
		A(threw.length === 0, `part ${part}/${parts}: ${jokers.length} jokers each play a blind (a Magnet, a Bomb, chains, the cash-out) without an error`, threw.slice(0, 6));
		A(lost.length === 0, 'with each of them held, every card of the deck stays in one place', lost.slice(0, 6));
		A(words.length === 0, 'each reads in the board\'s words: a name, plain text, no "discard", "hand size" or "held in hand"' + (gone.length ? ' (' + gone.length + ' are not jokers to hold and leave at once: ' + gone.join(', ') + ')' : ''), words.slice(0, 8));
		const cthrew = [], clost = []; let used = 0;
		for (const key of cons) {
			try {
				const S = E.create('cons-' + key.slice(-8), undefined, { mods: FAMILY }); add_joker(FAMILY.includes('pokermon') ? 'j_poke_pikachu' : 'j_joker'); E_MANAGER.flush(); E.act(S, { t: 'blind' });
				const mk = () => { const c = create_card(P_CENTERS[key].set, G().consumeables, null, null, null, null, key); c.add_to_deck(); G().consumeables.emplace(c); E_MANAGER.flush(); };
				mk(); const item = E.view(S).cards[0];
				let ok = E.act(S, { t: 'use', i: 0, ...(item.pick ? { cells: [[1, 1], [2, 2], [3, 3], [4, 4]].slice(0, Math.max(item.pick.min, Math.min(item.pick.max, 2))) } : {}) }).ok;
				if (!ok && !item.pick) ok = E.act(S, { t: 'use', i: 0, cells: [[1, 1]] }).ok || E.act(S, { t: 'use', i: 0, cells: [[1, 1], [2, 2], [3, 3]] }).ok || E.act(S, { t: 'use', i: 0, joker: 0 }).ok;
				if (ok) used++;
				if (!whole(S)) clost.push(key);
				E.act(S, { t: 'pop', path: [[0, 0]] }); if (!whole(S)) clost.push(key + ' (after a chain)');
			} catch (e) { cthrew.push(key + ': ' + String(e && e.stack).split('\n').slice(0, 2).join(' | ').slice(0, 200)); }
		}
		if (cons.length) A(cthrew.length === 0 && clost.length === 0, `${cons.length} consumables (Items, Energy, Spectrals, ...) are each used during a blind, as they are or on bubbles picked or on a joker: no error, no card gone missing (${used} of them could be used there)`, [...cthrew, ...clost].slice(0, 6));
		// whole runs by the bot with the mods on: their jokers, cards, packs and vouchers bought and used
		if (runs) {
			const bad = [], ends = [];
			for (let k = 0; k < runs; k++) {
				const S = E.create('orun-' + family[0] + '-' + k, undefined, { pages: k % 2 === 0, mods: FAMILY }), H = nodeHook(E, S);
				try {
					for (let g = 0; g < 2500 && S.phase !== 'lost' && S.phase !== 'won'; g++) {
						const v = E.view(S);
						if (S.phase === 'shop') {
							for (let i = 0; i < (E.view(S).vouchers || []).length; i++) if (E.view(S).vouchers[i].cost + 4 <= E.view(S).dollars) E.act(S, { t: 'voucher', i });
							for (let i = 0; i < (E.view(S).shopJokers || []).length; i++) { const c = E.view(S).shopJokers[i]; if (c.cost <= E.view(S).dollars) E.act(S, { t: 'joker', i }); }
							for (let i = E.view(S).cards.length - 1; i >= 0; i--) E.act(S, { t: 'use', i });
							const pk = E.view(S).packs || []; if (pk.length && pk[0].cost + 3 <= E.view(S).dollars && E.act(S, { t: 'pack', i: 0 }).ok) { for (let q = 0; q < 8 && S.phase === 'pack'; q++) { const pc = E.view(S).pack.cards; let took = false; for (let j = 0; j < pc.length && !took; j++) took = E.act(S, { t: 'take', i: j, ...(pc[j].pick ? { cells: [[1, 0], [3, 0]].slice(0, Math.max(pc[j].pick.min, 1)) } : {}) }).ok || (!!pc[j].keep && E.act(S, { t: 'keep', i: j }).ok); if (!took) E.act(S, { t: 'skip' }); } }
							if (S.phase === 'shop') E.act(S, { t: 'next' });
							continue;
						}
						if (!whole(S)) { bad.push(S.seed + ': cards out of place with ' + v.jokers.map((j) => j.name).join(', ')); break; }
						const before = S.acts.length, ph = S.phase; step(H, 'best');
						if (S.acts.length === before && S.phase === ph) { bad.push(S.seed + ': stuck in ' + ph); break; }
					}
					ends.push(E.view(S).ante);
					const R = E.replay(S.seed, S.acts); if (!R || R.phase !== S.phase || R.level !== S.level || E.view(R).dollars !== E.view(S).dollars) bad.push(S.seed + ': replay differs');
				} catch (e) { bad.push(S.seed + ': ' + String(e && e.stack).split('\n').slice(0, 2).join(' | ').slice(0, 220)); }
			}
			A(bad.length === 0, `${runs} whole runs with ${family.join(', ')} on (jokers, cards, packs and vouchers bought and used): no run stuck, every card in one place, every run replays (they ended on antes ${ends.join(', ')})`, bad.slice(0, 6));
		}
	} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
	console.log(`\n${pass} passed, ${fail} failed`);
	process.exit(fail ? 1 : 0);
}
