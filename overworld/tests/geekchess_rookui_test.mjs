// geekchess_rookui_test.mjs — the Rookery-like run's screens (geekchess/js/main.js on rrun.js; Plans/GEEK_CHESS_PLAN.md stage 5),
// in Chrome:
//   * the picker offers it; the start: a relic of 5, then a boost of 3
//   * the shop: the army's squad / reinforcements / bench (tap a piece, then where it goes); a slot bought
//   * a fight: energy and turns left shown; a reinforcement dropped (choose it, then a square: 1 energy); a bonus move
//     offered (Antenna Cap) and skipped; a consumable used
//   * a fight won: Fight Won, then the reward screen; the run saved with its ruleset (a reload comes back)
//   * keyboard only and controller only through the start; a phone held upright; its replay link
//   node overworld/tests/geekchess_rookui_test.mjs
import { guestServer, launch, openGame, counter, sleep, waitFor, DESKTOP, PORTRAIT } from './solo_game_lib.mjs';
const C = counter(), A = C.A;
const PORT = 9818;
const srv = await guestServer(PORT), br = await launch();
const R = (t) => t.ev(() => { const r = window.__geekchess.run(); return r && { mode: r.mode, phase: r.phase, act: r.act, node: r.node, gold: r.gold, relics: r.relics.map((x) => x.k), boosts: r.boosts, roster: r.roster.map((p) => ({ type: p.type, at: p.at })), slots: r.slots, potions: r.potions.slice(), won: r.won }; });
const screen = (t) => t.ev(() => window.__geekchess.screen());
try {
	const t = await openGame(br, PORT, 'geekchess', '?level=0&seed=71', { vp: DESKTOP });
	await t.ready(); await sleep(300);
	A(await t.has('[data-pick-ruleset="rook"]'), 'the picker offers the Rookery-like ruleset');
	await t.click('[data-pick-ruleset="rook"]'); await sleep(400);
	let r = await R(t);
	A(r.mode === 'rook' && r.phase === 'start' && (await t.ev(() => document.querySelectorAll('[data-relic]').length)) === 5, 'a Rookery-like run starts: choose one of 5 relics');
	await t.click('[data-pick="antenna"]'); await sleep(400);
	r = await R(t);
	A(r.relics.join() === 'antenna' && r.phase === 'boost0' && await t.has('[data-take="2"]'), 'Antenna Cap taken; then a choice of 3 boosts');
	await t.click('[data-take="0"]'); await sleep(400);
	r = await R(t);
	A(r.phase === 'shop' && Object.keys(r.boosts).length === 1 && await t.has('[data-rto="bench"]'), 'a boost taken; the shop, with your army\'s squad, reinforcements and bench');
	// move a pawn to the bench: tap it, then the Bench
	const pi = r.roster.findIndex((p) => p.type === 'P');
	await t.click(`[data-rpiece="${pi}"]`); await sleep(150); await t.click('[data-rto="bench"]'); await sleep(300);
	r = await R(t);
	A(r.roster[pi].at === 'bench', 'tap a piece, then the Bench: it sits out the fights');
	await t.click(`[data-rpiece="${pi}"]`); await sleep(150); await t.click('[data-rto="squad"]'); await sleep(300);
	A((await R(t)).roster[pi].at === 'squad', 'and back to the squad');
	const g0 = (await R(t)).gold;
	await t.click('[data-slot="squad"]'); await sleep(300);
	r = await R(t);
	A(r.slots.squad === 6 && r.gold === g0 - 50, 'a squad slot bought (50 gold)');
	await t.click('[data-next]'); await sleep(700);
	A((await screen(t)) === 'fight' && await t.ev(() => !!document.querySelector('[data-energy]') && !!document.querySelector('[data-turns]')), 'the fight: energy and turns left shown');
	A(await t.ev(() => document.querySelector('[data-energy]').textContent) === '6', 'Antenna Cap: 6 energy to start');
	// drop a reinforcement
	await t.click('[data-stock="0"]'); await sleep(200);
	const drop = await t.ev(() => { const d = window.__geekchess.legal().find((a) => a.k === 'drop' && a.to === 20); return d && d.to; });
	const [dx, dy] = await t.ev((sq) => window.__geekchess.at(sq), drop);
	await t.page.mouse.click(dx, dy); await sleep(1000);
	A(await t.ev(() => { const s = window.__geekchess.state(); return s.vars[0].energy === 5 && s.reserve[0].length === 1 && !!s.board[20]; }), 'a reinforcement dropped on e3: 1 energy, and it was your move');
	await waitFor(() => t.ev(() => window.__geekchess.state().side === 0 && !window.__geekchess.busy()), 10000);
	// Antenna Cap: move the kind it names; a bonus move is offered; skip it
	const named = await t.ev(() => { const s = window.__geekchess.state(), v = s.items[0][0].vars.pick; return ['P', 'N', 'B', 'R', 'Q', 'K'][v - 1]; });
	const mv = await t.ev((ty) => { const s = window.__geekchess.state(); const a = window.__geekchess.legal().find((x) => x.k === 'move' && s.pieces[x.id].type === ty && !x.cap); return a && a.from; }, named);
	if (mv !== undefined && mv !== null) {
		await t.ev((sq) => window.__geekchess.choose(sq), mv); await sleep(100);
		const to = await t.ev((ty) => { const s = window.__geekchess.state(); const a = window.__geekchess.legal().find((x) => x.k === 'move' && s.pieces[x.id].type === ty && !x.cap); return a.to; }, named);
		await t.ev((sq) => window.__geekchess.choose(sq), to); await sleep(700);
		const off = await t.ev(() => { const s = window.__geekchess.state(); return !!s.offer && !document.getElementById('gc-wait').hidden && /bonus/i.test(document.getElementById('gc-banner').textContent); });
		A(off, `Antenna Cap names the ${named}: moving it offers a bonus move (banner and Skip)`);
		if (off) { await t.click('#gc-wait'); await sleep(900); A(await t.ev(() => !window.__geekchess.state().offer), 'Skip the bonus move: the turn passes'); }
	} else A(true, '(the named kind could not move this time)');
	// win the fight
	for (let i = 0; i < 600; i++) { const s = await screen(t); if (s !== 'fight') break; await t.ev(() => window.__geekchess.autoplay()); await sleep(110); }
	await waitFor(async () => (await screen(t)) !== 'fight', 5000);
	const end = await screen(t);
	if (end.startsWith('reward')) {
		await waitFor(async () => (await screen(t)) === 'reward+winnings', 3000);
		A(await t.ev(() => document.querySelector('#gc-win h2').textContent) === 'Fight Won', 'a fight won: Fight Won, its gold');
		await t.click('#gc-win-go'); await sleep(300);
		A(await t.has('[data-take="0"]') && await t.has('[data-take="-1"]'), 'then the reward: one of the offers, or nothing');
		await t.click('[data-take="-1"]'); await sleep(400);
		r = await R(t);
		A(r.phase === 'shop' && r.node === 2, 'then the next shop');
		await t.page.reload(); await t.ready(); await sleep(600);
		const back = await R(t);
		A(back && back.mode === 'rook' && back.phase === 'shop' && back.node === 2 && back.gold === r.gold, 'a reload comes back to the run, its ruleset and its screen');
	} else A(end === 'shop' || end === 'lost', `(the fight was lost: ${end})`);
	A(!t.errors.length, 'no page errors', t.errors);
	const param = await t.ev(async () => (await import('/geekchess/js/run.js')).replayParam(window.__geekchess.run()));
	await t.close();
	const rp = await openGame(br, PORT, 'geekchess', '?replay=' + param, { vp: DESKTOP });
	await rp.ready(); await sleep(300);
	await rp.click('[data-rp="end"]'); await sleep(500);
	A(/\.0r_/.test(param) && await rp.ev(() => window.__geekchess.run().mode === 'rook'), 'its replay link (…0r_…) plays it back', param.slice(0, 26));
	A(!rp.errors.length, 'no errors in the replay', rp.errors);
	await rp.close();
	// keyboard only, controller only: the start
	for (const how of ['keys', 'pad']) {
		const k = await openGame(br, PORT, 'geekchess', `?new=1&mode=rook&seed=${how === 'pad' ? 72 : 73}&level=0`, { vp: DESKTOP, pad: how === 'pad' });
		await k.ready(); await sleep(400);
		await k.press('confirm', how); await sleep(400);
		A((await R(k)).phase === 'boost0', `${how}: confirm takes the starting relic in focus`);
		await k.press('confirm', how); await sleep(400);
		A((await R(k)).phase === 'shop', `${how}: and the boost`);
		for (let i = 0; i < 10 && (await k.ev(() => !document.querySelector('[data-next].focus'))); i++) await k.press('right', how);
		await k.press('confirm', how); await sleep(700);
		A((await screen(k)) === 'fight', `${how}: right to "To the fight", confirm: the fight`);
		A(!k.errors.length, `${how}: no page errors`, k.errors);
		await k.close();
	}
	const p = await openGame(br, PORT, 'geekchess', '?new=1&mode=rook&seed=74&level=0', { vp: PORTRAIT });
	await p.ready(); await sleep(400);
	const tapOn = async (sel) => { const c = await p.center(sel); await p.page.touchscreen.tap(c[0], c[1]); await sleep(400); };
	await tapOn('[data-pick]'); await tapOn('[data-take="0"]');
	const fit = await p.ev(() => { const vis = (sel) => { const e = document.querySelector(sel); if (!e) return false; const r = e.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; }; return { next: vis('[data-next]'), bench: vis('[data-rto="bench"]'), wide: document.documentElement.scrollWidth <= innerWidth + 1 }; });
	A((await R(p)).phase === 'shop' && fit.next && fit.bench && fit.wide, 'phone: taps through the start; the shop and the army fit (no sideways scroll)', fit);
	A(!p.errors.length, 'phone: no page errors', p.errors);
	await p.close();
} finally { await br.close(); srv.close(); }
C.done();
