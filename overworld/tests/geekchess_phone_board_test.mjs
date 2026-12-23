// geekchess_phone_board_test.mjs — on a phone the BOARD KEEPS ITS SIZE (the owner, 2026-12-23: "the grid should not resize on
// phone when I go to make a move. It is jarring"). Fixed here: in portrait the board took whatever height the panels under it
// left, and a piece's card (shown when you pick one up) made them taller. In Chrome, held upright and sideways, for a
// Passant-like match and a Rookery-like fight (the busiest panels): the board's box is the same before, while a piece is
// picked up, and after the move.
//   node overworld/tests/geekchess_phone_board_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9820;
const srv = await guestServer(PORT), br = await launch();
const box = (t) => t.ev(() => { const r = document.getElementById('gc-board').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)].join(','); });
try {
	for (const [vpName, vp] of [['upright', PORTRAIT], ['sideways', LANDSCAPE]]) {
		for (const [what, q] of [['a Passant-like match', '?practice=1&seed=5'], ['a Rookery-like fight', '?new=1&mode=rook&seed=5&level=0'], ['a Usurper-like match (its hand under the board)', '?new=1&mode=usurp&seed=5&level=0']]) {
			const t = await openGame(br, PORT, 'geekchess', q, { vp });
			await t.ready(); await sleep(400);
			if (q.includes('rook')) { await t.click('[data-pick]'); await sleep(300); await t.click('[data-take="0"]'); await sleep(300); await t.click('[data-next]'); await sleep(700); }
			if (q.includes('usurp')) {   // (deploy a card, so a piece can move: the hand empties as it is played)
				await t.click('[data-pick="realm"]'); await sleep(300); await t.click('[data-take="0"]'); await sleep(300); await t.click('[data-go]'); await sleep(700);
				const b0 = await box(t);
				const h = await t.ev(() => window.__geekchess.legal().find((x) => x.k === 'deploy').h);
				await t.click(`[data-hand="${h}"]`); await sleep(200);
				const to = await t.ev((hh) => window.__geekchess.legal().find((x) => x.k === 'deploy' && x.h === hh).to, h);
				await t.ev((sq) => window.__geekchess.choose(sq), to); await sleep(700);
				A(b0 === (await box(t)), `${vpName}, ${what}: the board keeps its size as a card is chosen and played`, [b0, await box(t)]);
			}
			const before = await box(t);
			// pick up a piece that can move (its card shows), then make the move
			const a = await t.ev(() => window.__geekchess.legal().find((x) => x.k === 'move'));
			await t.ev((sq) => window.__geekchess.choose(sq), a.from); await sleep(300);
			const held = await box(t);
			await t.ev((sq) => window.__geekchess.choose(sq), a.to); await sleep(900);
			await waitFor(() => t.ev(() => !window.__geekchess.busy()), 8000);
			const after = await box(t);
			A(before === held && held === after, `${vpName}, ${what}: the board keeps its size and place (before, holding a piece, after the move)`, [before, held, after]);
			A(!t.errors.length, `${vpName}, ${what}: no page errors`, t.errors);
			await t.close();
		}
	}
} finally { await br.close(); srv.close(); }
C.done();
