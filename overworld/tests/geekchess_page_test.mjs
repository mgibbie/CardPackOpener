// geekchess_page_test.mjs — Geek Chess's page (geekchess/; Plans/GEEK_CHESS_PLAN.md stage 3). Chrome.
//   * a run opens on the round select; picking Standard starts its match
//   * Passant's frame: the round's plate, its victory conditions, the stats, the board, the badge and coin slots; on a
//     desktop, a phone held upright and a phone on its side, with the board and the panels on screen
//   * a match played by mouse, by touch, by keyboard only and by controller only; the opponent answers from its worker
//   * pointing at a piece shows its card (its moves on a 5 x 5 grid); the conditions count up
//   * promotion asks which piece (and keys choose); a match's end shows Victory or Defeat, and Play again starts anew
//   node overworld/tests/geekchess_page_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9813;
const srv = await guestServer(PORT), br = await launch();
const S = (t) => t.ev(() => { const s = window.__geekchess.state(); return { side: s.side, ply: s.ply, result: s.result, busy: window.__geekchess.busy(), sel: window.__geekchess.sel(), worker: window.__geekchess.workerAnswered }; });
const sqOf = (name) => (Number(name[1]) - 1) * 8 + (name.charCodeAt(0) - 97);
const waitMine = (t) => waitFor(async () => { const s = await S(t); return s.side === 0 && !s.busy && s.ply >= 2; }, 20000);
/** On the round select: Standard, by a click. */
const pickStandard = async (t) => { await t.click('[data-pick="standard"]'); await sleep(300); };
try {
	// ---------- the frame, and a mouse game
	{
		const t = await openGame(br, PORT, 'geekchess', '?seed=5&new=1', { vp: DESKTOP });
		A(await t.ready(), 'the page opens');
		await sleep(400);
		const sel = await t.ev(() => ({ screen: window.__geekchess.screen(), cards: [...document.querySelectorAll('[data-round]')].map((c) => c.dataset.round).join() }));
		A(sel.screen === 'select' && sel.cards === 'standard,challenging,skip', 'a run opens on the round select: Standard, Challenging, Skip', sel);
		await pickStandard(t);
		const frame = await t.ev(() => ['#gc-title', '#gc-info', '#gc-stats', '#gc-board', '#gc-badges', '#gc-coins', '#gc-banner'].map((s) => { const r = document.querySelector(s).getBoundingClientRect(); return [s, Math.round(r.left), Math.round(r.width)]; }));
		const L = (s) => frame.find((f) => f[0] === s);
		A(L('#gc-title')[1] < L('#gc-board')[1] && L('#gc-board')[1] < L('#gc-badges')[1] && frame.every((f) => f[2] > 20), "Passant's three columns: the plate and conditions left, the board centre, badges and coins right", frame);
		const goals = await t.ev(() => [...document.querySelectorAll('[data-goal]')].map((g) => g.dataset.goal + ':' + g.textContent));
		A(goals.length === 4 && /Checkmate/.test(goals[0]) && /Take all but the King/.test(goals[1]) && /Check 6/.test(goals[2]) && /Score \+7/.test(goals[3]), 'the victory conditions are the ruleset\'s four', goals);
		const drawn = await t.ev(() => { const c = document.getElementById('gc-board'), x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; const seen = new Set(); for (let i = 0; i < d.length; i += 4 * 997) seen.add(d[i] >> 4 << 8 | d[i + 1] >> 4 << 4 | d[i + 2] >> 4); return seen.size; });
		A(drawn > 12, `the board is drawn (${drawn} colours sampled)`);
		const [kx, ky] = await t.ev((q) => window.__geekchess.at(q), sqOf('g1'));
		await t.page.mouse.move(kx, ky); await sleep(150);
		const card = await t.ev(() => { const c = document.querySelector('[data-card]'); return c && { type: c.dataset.card, cells: c.querySelectorAll('.grid i').length, marked: c.querySelectorAll('.grid i.mv, .grid i.both').length }; });
		A(card && card.type === 'N' && card.cells === 25 && card.marked === 8, 'pointing at a piece shows its card: a knight, its 8 moves on a 5 x 5 grid', card);
		await t.page.mouse.click(kx, ky); await sleep(120);
		const [cx, cy] = await t.ev((q) => window.__geekchess.at(q), sqOf('f3'));
		await t.page.mouse.click(cx, cy);
		A(await waitMine(t), 'a click on a piece and a click where it goes plays the move; the opponent answers');
		const s1 = await S(t);
		A(s1.worker >= 1, 'the opponent thinks in its worker, off the page\'s thread', s1);
		A(!t.errors.length, 'no page errors', t.errors);
		// promotion: a pawn on the 7th, the square ahead empty
		await t.ev(() => window.__geekchess.load([{ type: 'K', side: 0, x: 4, y: 0 }, { type: 'P', side: 0, x: 0, y: 6 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 7, y: 6 }], 3));
		await sleep(150);
		for (const sq of [sqOf('a7'), sqOf('a8')]) { const [x, y] = await t.ev((q) => window.__geekchess.at(q), sq); await t.page.mouse.click(x, y); await sleep(150); }
		const promo = await t.ev(() => !document.getElementById('gc-promo').hidden && [...document.querySelectorAll('#gc-promo-list button')].map((b) => b.dataset.promo).join());
		A(promo === 'Q,R,B,N', 'a pawn reaching the far row asks what it becomes', promo);
		await t.key('right'); await t.key('confirm'); await sleep(400);
		const promoted = await t.ev(() => Object.values(window.__geekchess.state().pieces).find((p) => p.side === 0 && p.sq === 56));
		A(promoted && promoted.type === 'R', 'and the keys choose (right, then Z: a Rook)', promoted);
		// the end: a mate in one
		await t.ev(() => window.__geekchess.load([{ type: 'K', side: 0, x: 6, y: 5 }, { type: 'Q', side: 0, x: 0, y: 6 }, { type: 'K', side: 1, x: 7, y: 7 }, { type: 'P', side: 1, x: 1, y: 4 }], 4));
		await sleep(150);
		for (const sq of [sqOf('a7'), sqOf('g7')]) { const [x, y] = await t.ev((q) => window.__geekchess.at(q), sq); await t.page.mouse.click(x, y); await sleep(200); }
		await waitFor(() => t.ev(() => !document.getElementById('gc-end').hidden), 3000);   // (the end card waits a moment, so the final position is seen)
		const end = await t.ev(() => ({ open: !document.getElementById('gc-end').hidden, title: document.getElementById('gc-end-title').textContent, why: document.getElementById('gc-end-why').textContent }));
		A(end.open && end.title === 'Victory' && /Checkmate/.test(end.why), 'checkmate ends the match: Victory', end);
		await t.click('#gc-again'); await sleep(300);
		const fresh = await S(t);
		A(!fresh.result && fresh.ply === 0 && await t.ev(() => document.getElementById('gc-end').hidden), 'Play again starts a new match');
		await t.close();
	}
	// ---------- keyboard only
	{
		const t = await openGame(br, PORT, 'geekchess', '?seed=6&new=1', { vp: DESKTOP });
		await t.ready(); await sleep(300);
		const f0 = await t.ev(() => window.__geekchess.focus());
		await t.key('confirm'); await sleep(300);
		A(f0 === 'standard' && await t.ev(() => window.__geekchess.screen()) === 'match', 'keyboard only: the round select opens with Standard in focus; Z picks it', f0);
		await t.key('next');   // the first of your pieces that can move, picked up
		const picked = await S(t);
		await t.key('up');
		let played = false;
		for (let i = 0; i < 12 && !played; i++) { await t.key('confirm'); const s = await S(t); if (s.ply > 0) played = true; else { await t.key('up'); } }
		A(picked.sel >= 0 && played && await waitMine(t), 'keyboard only: E picks up a piece, the arrows aim, Z plays; the opponent answers');
		await t.close();
	}
	// ---------- controller only
	{
		const t = await openGame(br, PORT, 'geekchess', '?seed=7&new=1', { vp: DESKTOP, pad: true });
		await t.ready(); await sleep(400);
		await t.tap('right'); await t.tap('confirm'); await sleep(300);
		const ch = await t.ev(() => window.__geekchess.run().kind);
		A(ch === 'challenging', 'controller only: the d-pad moves to Challenging, A picks it', ch);
		await t.tap('next');
		const picked = await S(t);
		let played = false;
		await t.tap('up');
		for (let i = 0; i < 12 && !played; i++) { await t.tap('confirm'); const s = await S(t); if (s.ply > 0) played = true; else await t.tap('up'); }
		A(picked.sel >= 0 && played && await waitMine(t), 'controller only: R picks up a piece, the d-pad aims, A plays; the opponent answers');
		await t.close();
	}
	// ---------- phones: upright and on their side, by touch
	for (const [name, vp] of [['upright', PORTRAIT], ['on its side', LANDSCAPE]]) {
		const t = await openGame(br, PORT, 'geekchess', '?seed=8&new=1', { vp });
		await t.ready(); await sleep(400);
		{ const [x, y] = await t.center('[data-pick="standard"]'); await t.page.touchscreen.tap(x, y); await sleep(400); }
		const onScreen = await t.ev(() => ['#gc-board', '#gc-title', '#gc-info', '#gc-badges', '#gc-resign'].every((s) => { const r = document.querySelector(s).getBoundingClientRect(); return r.width > 10 && r.height > 10 && r.top >= -1 && r.bottom <= innerHeight + 1 && r.left >= -1 && r.right <= innerWidth + 1; }));
		const wide = await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1);
		A(onScreen && wide, `a phone ${name}: the board and the panels all on screen, nothing sideways to scroll`);
		const labels = await t.ev(() => { const g = window.__geekchess, s = g.state(), [, y] = g.at(0), c = document.getElementById('gc-board').getBoundingClientRect(); return y < c.bottom; });
		for (const sq of [sqOf('g1'), sqOf('f3')]) { const [x, y] = await t.ev((q) => window.__geekchess.at(q), sq); await t.page.touchscreen.tap(x, y); await sleep(150); }
		A(labels && await waitMine(t), `a phone ${name}: tap a piece, tap where it goes; the opponent answers`);
		A(!t.errors.length, `no page errors (${name})`, t.errors);
		await t.close();
	}
} finally { await br.close(); srv.close(); }
C.done();
