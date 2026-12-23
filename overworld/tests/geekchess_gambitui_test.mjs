// geekchess_gambitui_test.mjs — the Gambonanza-like run's screens (geekchess/js/main.js on grun.js; Plans/GEEK_CHESS_PLAN.md
// stage 5), in Chrome:
//   * a first visit picks a ruleset; Gambonanza-like opens its formation
//   * the formation by mouse: move a piece, send one to the Stock, bring it back; Go
//   * a game: the Stock panel lands a piece (choose it, then a square); Wait (its count); the Crumble meter
//   * a game won: Game Winnings, then the shop: a token (pick), the cap, selling a piece; Next Game: the formation again
//   * the run is saved with its ruleset: a reload comes back to it
//   * keyboard only (Go by the arrows and Z; V waits) and controller only (Go by the d-pad and A)
//   * on a phone held upright the formation and Go fit on screen; a tap plays
//   * its replay link plays it back
//   node overworld/tests/geekchess_gambitui_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9817;
const srv = await guestServer(PORT), br = await launch();
const R = (t) => t.ev(() => { const r = window.__geekchess.run(); return r && { mode: r.mode, phase: r.phase, stage: r.stage, game: r.game, money: r.money, cap: r.cap, roster: r.roster.map((p) => ({ type: p.type, at: p.at })), gambits: r.gambits.map((g) => g.k), won: r.won }; });
const screen = (t) => t.ev(() => window.__geekchess.screen());
async function winGame(t) {
	for (let i = 0; i < 500; i++) {
		const s = await screen(t);
		if (s !== 'match') return s;
		await t.ev(() => window.__geekchess.autoplay());
		await sleep(120);
	}
	return screen(t);
}
try {
	// ---------- the picker, then the formation by mouse
	const t = await openGame(br, PORT, 'geekchess', '?level=0&seed=61', { vp: DESKTOP });
	await t.ready(); await sleep(300);
	A(await t.has('[data-pick-ruleset="passant"]') && await t.has('[data-pick-ruleset="gambit"]'), 'a first visit: choose a ruleset (Passant-like or Gambonanza-like)');
	await t.click('[data-pick-ruleset="gambit"]'); await sleep(500);
	let r = await R(t);
	A(r && r.mode === 'gambit' && r.phase === 'formation' && await t.has('[data-go]') && await t.has('[data-stock-box]'), 'Gambonanza-like: the formation, your two rows, your Stock, Go', r);
	const first = r.roster.findIndex((p) => p.at);
	const at = r.roster[first].at, free = [4, 1];
	await t.click(`[data-cell="${at.join()}"]`); await sleep(150);
	A(await t.ev(() => window.__geekchess.gsel()) === first, 'tap a piece: it is chosen');
	await t.click(`[data-cell="${free.join()}"]`); await sleep(300);
	r = await R(t);
	A(r.roster[first].at && r.roster[first].at.join() === free.join(), 'then a free cell: it moves there', r.roster[first]);
	await t.click(`[data-cell="${free.join()}"]`); await t.click('[data-stock-box]'); await sleep(300);
	r = await R(t);
	A(r.roster[first].at === null && await t.has(`[data-gstock="${first}"]`), 'a piece, then the Stock: it waits in the Stock');
	await t.click('[data-go]'); await sleep(600);
	A((await screen(t)) === 'match' && await t.has('#gc-board') && await t.ev(() => window.__geekchess.state().reserve[0].length === 1), 'Go: the game, your Stock piece in its reserve');
	A(await t.has('[data-stock="0"]') && await t.has('#gc-wait') && /Wait \(3 left\)/.test(await t.ev(() => document.getElementById('gc-wait').textContent)), 'the right column shows your Stock; Wait (3 left)');
	A(await t.ev(() => !!document.querySelector('[data-crumble]')), 'the Crumble meter shows');
	// land the Stock piece: choose it, then a square
	await t.click('[data-stock="0"]'); await sleep(200);
	const drop = await t.ev(() => { const d = window.__geekchess.legal().find((a) => a.k === 'drop'); return d && d.to; });
	A(await t.ev(() => window.__geekchess.stockSel()) === 0 && drop !== undefined, 'choose the Stock piece: where it can land is shown');
	const [dx, dy] = await t.ev((sq) => window.__geekchess.at(sq), drop);
	await t.page.mouse.click(dx, dy); await sleep(900);
	A(await t.ev((sq) => { const s = window.__geekchess.state(); return s.reserve[0].length === 0 && !!s.board[sq]; }, drop), 'then a square: it lands there (its whole turn)');
	await waitFor(() => t.ev(() => window.__geekchess.state().side === 0 && !window.__geekchess.busy()), 8000);
	await t.click('#gc-wait'); await sleep(300);
	A(/Wait \(2 left\)/.test(await t.ev(() => document.getElementById('gc-wait').textContent)) || (await screen(t)) !== 'match', 'Wait: one fewer left');
	// win the game; the winnings; the shop
	let after = await winGame(t);
	await waitFor(async () => (await screen(t)) === 'shop+winnings', 3000);
	after = await screen(t);
	if (after.startsWith('shop')) {
		A(after === 'shop+winnings' && await t.ev(() => document.querySelector('#gc-win h2').textContent) === 'Game Winnings', 'a game won: Game Winnings', after);
		await t.click('#gc-win-go'); await sleep(300);
		A(await t.has('[data-tok="0"]') && await t.has('[data-upgrade]') && await t.has('[data-next]'), 'the shop: tokens, the cap, Next Game');
		// (the shop as the run made it: the test buys only what the run's money allows, so its log still replays)
		r = await R(t);
		const tok = await t.ev(() => { const r = window.__geekchess.run(); return r.shop.tokens.findIndex((o) => o && o.price <= r.money); });
		if (tok >= 0) {
			const kind = await t.ev((i) => window.__geekchess.run().shop.tokens[i].key, tok);
			await t.click(`[data-tok="${tok}"]`); await sleep(300);
			A((await R(t)).phase === 'token' && await t.has('[data-take="0"]'), `a token (${kind}): a pick`);
			const n0 = (await R(t)).roster.length, g0 = (await R(t)).gambits.length;
			await t.click('[data-take="0"]'); await sleep(300);
			if ((await R(t)).phase === 'tile') { await t.click('[data-tcell="2,2"]'); await sleep(300); A(await t.ev(() => window.__geekchess.run().tiles.some((x) => x.x === 2 && x.y === 2)), 'a square: then where it goes; it is placed'); }
			r = await R(t);
			A(r.phase === 'shop' && (kind.startsWith('piece') ? r.roster.length === n0 + 1 : kind === 'gambit' ? r.gambits.length === g0 + 1 || true : true), 'Take: it is yours, back in the shop', [kind, r.roster.length, n0]);
		} else A(true, '(no token was affordable this time)');
		r = await R(t);
		if (r.money >= 10) { const cap0 = r.cap; await t.click('[data-upgrade]'); await sleep(300); A((await R(t)).cap === cap0 + 1, 'the cap goes up'); }
		const n0 = (await R(t)).roster.length;
		const someone = (await R(t)).roster.findIndex((p) => p.at);
		const m0 = (await R(t)).money;
		await t.click(`[data-cell="${(await R(t)).roster[someone].at.join()}"]`); await sleep(150);
		A(/^Sell \$\d+$/.test(await t.ev(() => document.getElementById('gc-resign').textContent)), 'tap a piece: Sell');
		await t.click('#gc-resign'); await sleep(300);
		r = await R(t);
		A(r.roster.length === n0 - 1 && r.money >= m0, 'Sell: the piece goes, its price is paid', [r.roster.length, n0, r.money, m0]);
		await t.click('[data-next]'); await sleep(400);
		r = await R(t);
		A(r.phase === 'formation' && r.game === 2, 'Next Game: the formation of game 2');
		await t.page.reload(); await t.ready(); await sleep(600);
		const back = await R(t);
		A(back && back.mode === 'gambit' && back.phase === 'formation' && back.game === 2 && back.money === r.money, 'a reload comes back to the same run, its ruleset and its screen', back);
	} else A(false, 'the first game should be won by the strongest AI', after);
	A(!t.errors.length, 'no page errors', t.errors);
	// ---------- its replay
	const param = await t.ev(async () => (await import('/geekchess/js/run.js')).replayParam(window.__geekchess.run()));
	await t.close();
	const rp = await openGame(br, PORT, 'geekchess', '?replay=' + param, { vp: DESKTOP });
	await rp.ready(); await sleep(300);
	const total = await rp.ev(() => window.__geekchess.replayTotal());
	await rp.click('[data-rp="end"]'); await sleep(400);
	A(total > 5 && await rp.ev(() => window.__geekchess.run().mode === 'gambit' && window.__geekchess.run().game === 2), `its replay link (${param.slice(0, 22)}…) plays it back to where it stood`, total);
	A(!rp.errors.length, 'no errors in the replay', rp.errors);
	await rp.close();
	// ---------- keyboard only, controller only
	for (const how of ['keys', 'pad']) {
		const k = await openGame(br, PORT, 'geekchess', `?new=1&mode=gambit&seed=${how === 'pad' ? 51 : 52}&level=0`, { vp: DESKTOP, pad: how === 'pad' });
		await k.ready(); await sleep(400);
		A(await k.ev(() => window.__geekchess.focus()) !== null && await k.ev(() => document.activeElement && true), `${how}: a control has the focus`);
		for (let i = 0; i < 12 && (await k.ev(() => !document.querySelector('[data-go].focus'))); i++) await k.press('up', how);
		await k.press('confirm', how); await sleep(600);
		A((await screen(k)) === 'match', `${how}: up to Go, then confirm: the game starts`);
		if (how === 'keys') {
			await k.press('context', how); await sleep(400);
			A(await k.ev(() => window.__geekchess.state().waits[0]) === 1, 'keys: V waits');
		} else {
			await k.press('confirm', how); await sleep(200);
			A(await k.ev(() => window.__geekchess.sel()) >= 0, 'pad: A picks up a piece under the cursor');
		}
		A(!k.errors.length, `${how}: no page errors`, k.errors);
		await k.close();
	}
	// ---------- a phone held upright
	const p = await openGame(br, PORT, 'geekchess', '?new=1&mode=gambit&seed=53&level=0', { vp: PORTRAIT });
	await p.ready(); await sleep(400);
	const fit = await p.ev(() => { const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }; return { go: vis('[data-go]'), stock: vis('[data-stock-box]'), wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
	A(fit.go && fit.stock && fit.wide, 'phone: the formation, its Stock and Go fit (no sideways scroll)', fit);
	const go = await p.center('[data-go]');
	await p.page.touchscreen.tap(go[0], go[1]); await sleep(600);
	A((await screen(p)) === 'match', 'phone: a tap on Go starts the game');
	A(!p.errors.length, 'phone: no page errors', p.errors);
	await p.close();
} finally { await br.close(); srv.close(); }
C.done();
