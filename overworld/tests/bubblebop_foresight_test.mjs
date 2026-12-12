// bubblebop_foresight_test.mjs — FORESIGHT ON THE BOARD (owner, 2026-12-12). Pokermon's "+N Foresight" shows the top N cards of
// the draw pile, scored like cards held in hand; with 49 of 52 cards on the board that pile is 3 cards at most and empty
// after the first chain, so every Foresight joker went quiet. The owner's ruling: popped cards "return", for Foresight only
// (the board never refills from them), and "a visual foresight indicator": a labelled Foresight panel.
//   - from revision 16 the Foreseen cards go on past the draw pile into the popped cards, in an order fixed by the seed
//   - Uxie (X1.3 Mult a Foreseen card) still pays once the draw pile is empty; in a run of revision 15 it does not, as before
//   - the board never refills from the popped cards; a record replays to the same Foreseen cards
//   - the page: "Foresight N" over the Foreseen cards above the deck, on a desktop and a phone
//   node overworld/tests/bubblebop_foresight_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import { G as PG, idle } from './bubblebop_ui_lib.mjs';

const T = counter(), A = T.A;
const G = () => Eng._G();
const scry = (S) => (E.view(S).table.areas.scry || []).map((c) => c.front);
/** A run of revision `rev` with Pokermon and Uxie (+2 Foresight): the blind taken, then single bubbles of the bottom row popped. */
function play(rev, pops) {
	const S = E.create('fs-1', rev, { pages: false, mods: ['pokermon'] });
	E.act(S, { t: 'blind' });
	add_joker('j_poke_uxie'); E_MANAGER.flush();
	const out = [];
	for (let i = 0; i < pops; i++) { const before = E.view(S).score; E.act(S, { t: 'pop', path: [[i, 0]] }); const v = E.view(S); out.push({ gain: v.score - before, deck: v.deck, scry: scry(S), board: v.board.flat().filter(Boolean).length }); }
	return { S, out };
}

try {
	await E.loadMods(['pokermon']);
	A(E.RULES_REV >= 16, 'the rules are at revision 16 or later (from 16 Foresight reads on into the popped cards)', E.RULES_REV);
	// ---- revision 16: the Foreseen cards go on into the popped cards
	{
		const { S, out } = play(16, 3);
		A(G().GAME.scry_amount === 2 && out[2].deck === 0 && out.every((o) => o.scry.length === 2), 'with Uxie (+2 Foresight), 2 cards are Foreseen after every pop, also once the draw pile is empty (3 pops: the pile of 3 is gone)', out);
		const popped = G().discard.cards.map((c) => c.config.card.key);
		A(out[2].scry.every((k) => popped.includes(k)), 'once the draw pile is empty, the Foreseen cards are popped cards (from the discard pile)', [out[2].scry, popped]);
		// (a Bomb, which is not a hand: the blind goes on)
		E.act(S, { t: 'bomb', at: [3, 3] });
		const vb = E.view(S);
		A(out[2].board === 49 && vb.phase === 'play' && vb.board.flat().filter(Boolean).length === 40 && vb.deck === 0 && scry(S).length === 2, 'the board never refills from the popped cards: the 3 cards of the draw pile dropped in; a Bomb then leaves 9 gaps, and Foresight still shows 2', [out[2].board, vb.phase, vb.deck, scry(S)]);
		A(JSON.stringify(play(16, 3).out[2].scry) === JSON.stringify(out[2].scry), 'the same run played again shows the same Foreseen cards (their order is the seed\'s, no random draw)');
	}
	// ---- Uxie pays on them; a run of revision 15 is as it was
	{
		const now = play(16, 4).out, old = play(15, 4).out;
		A(old[2].deck === 0 && old[2].scry.length === 0 && now[2].scry.length === 2, 'revision 15 (as before): no Foreseen card once the pile is empty; revision 16: 2', [old[2].scry, now[2].scry]);
		A(now[3].gain > old[3].gain * 1.5, `Uxie's X1.3 a Foreseen card pays on the 4th pop (pile empty): ${now[3].gain} against ${old[3].gain} in revision 15`, [now[3], old[3]]);
		A(now[0].gain === old[0].gain, 'while the draw pile lasts both revisions score alike', [now[0].gain, old[0].gain]);
	}
	// ---- the page: the labelled panel
	const PORT = 9872, server = await guestServer(PORT), browser = await launch();
	try {
		for (const [vp, tag] of [[undefined, 'desktop'], [PORTRAIT, 'phone']]) {
			const t = await openGame(browser, PORT, 'bubblebop', '?seed=fs-2', { vp, storage: { magepunk_bubblebop_mods_v1: JSON.stringify({ pages: false, mods: ['pokermon'], off: {} }), micatro_sfx: '0' } });
			await t.ready(); await t.click('.b-new'); await idle(t, 30000);
			A(await t.ev(() => !document.querySelector('.bb-foresight') || document.querySelector('.bb-foresight').hidden), `${tag}: no Foresight: no panel`);
			await PG(t, (g) => g.act({ t: 'blind' })); await idle(t);
			await t.ev(async () => { const C = await import('/micatro/js/engine/core.js'); C.add_joker('j_poke_uxie'); C.E_MANAGER.flush(); window.__bubblebop.refresh(); });
			await idle(t); await sleep(600);
			const p = await t.ev(() => {
				const l = document.querySelector('.bb-foresight'), ids = window.__bubblebop.table.board.areas.scry || [];
				if (!l || l.hidden) return { label: null };
				const lr = l.getBoundingClientRect(), cards = ids.map((id) => document.querySelector(`.card[data-id="${id}"]`)).filter(Boolean).map((e) => e.getBoundingClientRect());
				const top = Math.min(...cards.map((r) => r.top)), left = Math.min(...cards.map((r) => r.left)), right = Math.max(...cards.map((r) => r.right));
				return { label: l.textContent.replace(/\s+/g, ' ').trim(), n: cards.length, above: lr.bottom <= top + 2, over: lr.right > left && lr.left < right, inView: lr.top >= 0 && lr.right <= innerWidth && lr.left >= 0 };
			});
			if (!vp) A(p.label && /Foresight 2$/.test(p.label) && p.n === 2 && p.above && p.over && p.inView, `${tag}: with Uxie, "Foresight 2" labels the 2 Foreseen cards shown face up above the deck`, p);
			else {
				// (on a phone Micatro lays them where the hand is, which is the board here: a chip of tokens over the board instead)
				const q = await t.ev(() => {
					const l = document.querySelector('.bb-foresight'), b = document.querySelector('.bb-board').getBoundingClientRect(), lr = l.getBoundingClientRect();
					const toks = [...l.querySelectorAll('.bb-ftok')].map((x) => x.textContent), sprites = (window.__bubblebop.table.board.areas.scry || []).length;
					return { label: l.textContent.replace(/\s+/g, ' ').trim(), toks, sprites, clear: lr.bottom <= b.top + 1, inView: lr.top >= 0 && lr.left >= 0 && lr.right <= innerWidth };
				});
				const want = await PG(t, (g) => (g.view().table.areas.scry || []).map((c) => c.front));
				A(/^👁? ?Foresight 2/.test(q.label) && q.toks.length === 2 && want.length === 2 && q.sprites === 0 && q.clear && q.inView, `${tag}: with Uxie, a "Foresight 2" chip over the board shows the 2 Foreseen cards as small tokens (${q.toks.join(' ')}); no card is laid over the bubbles`, { q, want });
			}
			A(t.errors.length === 0, `${tag}: no page errors`, t.errors.slice(0, 3));
			await t.close();
		}
	} finally { await browser.close(); server.close(); }
} catch (e) { A(false, 'the suite threw', e && e.stack); }
T.done();
