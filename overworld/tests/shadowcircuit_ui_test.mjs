// shadowcircuit_ui_test.mjs — SHADOW CIRCUIT in a real browser, as a GUEST (every account call refused, so every fight is
// against the house team): the menu, a monster bought, trained, moved and sold, and A FIGHT SHOWN AS A POKETACTICA BATTLE:
// Poketactica's own page in a frame, playing the battle the engine already decided on its 3D board and saying when it is
// over. Played four ways: with the MOUSE on a desktop, by TOUCH on a phone held upright and on its side, with the
// KEYBOARD only and with a CONTROLLER only. Then a finished run paying stars once, its replay kept, a run given up, and
// a reload resuming a run where it stood.
//   node overworld/tests/shadowcircuit_ui_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT, LANDSCAPE } from './solo_game_lib.mjs';
import { E, step } from './shadowcircuit_lib.mjs';

const PORT = 9901;
const T = counter(), A = T.A;
const server = await guestServer(PORT);
const browser = await launch();
const G = (t, fn, ...args) => t.ev(new Function('args', 'return (' + fn.toString() + ')(window.__shadowcircuit, ...args)'), args);
const view = (t) => G(t, (g) => { const v = g.view(); return v && { level: v.level, phase: v.phase, round: v.round, wins: v.wins, hearts: v.hearts, coins: v.coins, team: v.team.map((u) => (u ? u.r + ':' + u.lv : '-')).join(','), trainers: v.trainers.join(), hire: v.hire.map((o) => (o ? o.id : '-')).join(), offers: v.offers.map((o) => (o ? o.r : '-')).join(','), n: v.n, win: v.last ? v.last.win : null }; });
const viewOf = (S) => { const v = E.view(S); return { level: v.level, phase: v.phase, round: v.round, wins: v.wins, hearts: v.hearts, coins: v.coins, team: v.team.map((u) => (u ? u.r + ':' + u.lv : '-')).join(','), trainers: v.trainers.join(), hire: v.hire.map((o) => (o ? o.id : '-')).join(), offers: v.offers.map((o) => (o ? o.r : '-')).join(','), n: v.n, win: v.last ? v.last.win : null }; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const cheapest = (S) => S.offers.map((o, i) => [o, i]).filter((x) => x[0]).sort((a, b) => a[0].price - b[0].price);
const idle = (t) => waitFor(() => G(t, (g) => !g.busy() && !g.table.asking), 30000);

try {
	// ================= the mouse, on a desktop =================
	{
		const S = E.create('ui-mouse');
		const t = await openGame(browser, PORT, 'shadowcircuit', '?seed=ui-mouse');
		A(await t.ready(), 'the page is ready (the roster loaded)');
		A(await t.has('.b-new') && await t.has('.b-howto') && await t.has('.b-replays') && !(await t.has('.b-continue')) && await t.ev(() => document.getElementById('sr-stars').textContent === '0'), 'the menu: New Run, Replays, How to Play, the star wallet (no Continue yet)');
		A(await t.ev(() => getComputedStyle(document.querySelector('.b-new')).fontFamily.includes('m6x11') && document.body.classList.contains('bal-page')), 'it is drawn with the Balatro kit');
		await t.click('.b-howto');
		A(await t.ev(() => /shadow/.test(document.querySelector('.bal-modal').textContent) && /Poketactica battle/.test(document.querySelector('.bal-modal').textContent)), 'How to Play explains shadows, and that a fight is a Poketactica battle');
		await t.click('.bal-modal .bal-back');
		await t.click('.b-new');
		A(await waitFor(() => t.has('.gl-shop'), 3000) && same(await view(t), viewOf(S)) && await t.ev(() => document.querySelectorAll('.b-offer').length) === 5, 'New Run opens the shop the engine opens for that seed: 5 monsters');
		A(await waitFor(() => t.ev(() => [...document.querySelectorAll('.b-offer img')].every((i) => i.complete && i.naturalWidth > 0)), 8000), 'each is drawn with its own sprite');
		A(await t.ev((n) => document.querySelector('.b-offer[data-i="0"] .gl-name').textContent === n, E.mon(S.offers[0].r).name) && await t.ev(() => document.querySelectorAll('.b-slot').length) === 4 && await t.ev(() => document.querySelectorAll('.b-slot.is-locked').length) === 1 && await t.ev(() => document.querySelectorAll('.b-hire-offer').length) === 2 && await t.ev(() => document.querySelector('.b-fight').disabled), 'it is named; 3 places are open and the next is shown locked (it opens in set 2); 2 trainers are for hire; with no team, Fight waits');
		// pick, read, buy
		const [[o0, i0], [o1, i1]] = cheapest(S);
		await t.click(`.b-offer[data-i="${i0}"]`);
		const m0 = E.mon(o0.r);
		A(await t.ev((n, tr) => { const p = document.querySelector('.gl-right .gl-info').textContent; return p.includes(n) && p.includes(tr) && /Its moves/.test(p) && /Level 20/.test(p); }, m0.name, E.dataOf().moves[E.figurine({ r: o0.r, lv: 1 }).equipped[0]].name) && await t.has('.b-buy') && (await view(t)).team === Array(10).fill('-').join(','), 'a click picks a monster: its level, its numbers and its moves are shown, and nothing is bought yet');
		await t.click('.b-buy'); E.act(S, { t: 'buy', i: i0 });
		A(same(await view(t), viewOf(S)) && await t.ev((n) => document.querySelector('.b-slot[data-i="0"] .gl-name').textContent === n, m0.name), 'Buy puts it at the front of the team and takes its price');
		await t.click(`.b-offer[data-i="${i1}"]`); await t.click('.b-buy'); E.act(S, { t: 'buy', i: i1 });
		// move, train, sell
		await t.click('.b-slot[data-i="0"]');
		A(await t.has('.b-train') && await t.has('.b-sell') && await t.has('.b-right') && await t.ev(() => document.querySelector('.b-left').disabled), 'a click on a team monster offers Train, Sell and the 2 ways to move it');
		await t.click('.b-right'); E.act(S, { t: 'move', a: 0, b: 1 });
		A(same(await view(t), viewOf(S)) && (await G(t, (g) => g.table.sel.i)) === 1, 'Move swaps it with its neighbour (it stays picked)');
		if (S.coins >= E.trainCost(S.team[1], S)) {
			await t.click('.b-train'); E.act(S, { t: 'train', at: 1 });
			A(same(await view(t), viewOf(S)) && await t.ev(() => document.querySelector('.b-slot[data-i="1"] .gl-lv').textContent === '★★'), 'Train raises its level: 2 stars');
		}
		await t.click('.b-slot[data-i="0"]'); await t.click('.b-slot[data-i="2"]'); E.act(S, { t: 'move', a: 0, b: 2 });
		A(same(await view(t), viewOf(S)), 'with a monster picked, a click on an empty place moves it there');
		const c0 = S.coins;
		await t.click('.b-reroll'); E.act(S, { t: 'reroll' });
		A(same(await view(t), viewOf(S)) && S.coins === c0 - 1, 'Reroll restocks the shop for 1 coin');
		// a trainer
		await G(t, (g) => { g.S.coins += 12; g.refresh(); }); S.coins += 12;
		const hi = S.hire.findIndex(Boolean), tr = E.trainer(S.hire[hi].id);
		await t.click(`.b-hire-offer[data-i="${hi}"]`);
		A(await t.ev((n, tx) => { const p = document.querySelector('.gl-right .gl-info').textContent; return p.includes(n) && p.includes(tx); }, tr.name, tr.text) && await t.has('.b-hire') && (await view(t)).trainers === '', 'a click picks a trainer for hire: its name and what it does are shown, and nobody is hired yet');
		A(await t.ev(() => [...document.querySelectorAll('.b-hire-offer .gl-tpic, .gl-right .gl-tpic')].every((e) => e.tagName === 'IMG' && e.complete && e.naturalWidth > 0 && e.dataset.portrait) && !document.querySelector('.gl-tbadge')), 'every trainer is shown with its portrait (no initials badge)');
		await t.click('.b-hire'); E.act(S, { t: 'hire', i: hi });
		A(same(await view(t), viewOf(S)) && await t.ev((id, tx) => { const e = document.querySelector('.gl-trainers .b-trainer'); return e && e.dataset.id === id && e.textContent.includes(tx); }, tr.id, tr.text), 'Hire: the trainer joins your trainers, with its rule written out');
		await t.click('.gl-trainers .b-trainer');
		A(await t.has('.b-fire'), 'a click on one of your trainers offers to let it go');
		await t.click('.gl-trainers .b-trainer');
		// fight: a guest is offered the 3 house teams of the level
		const house = [0, 1, 2].map((k) => ({ foe: E.houseTeam(S.seed, S.level, k), ft: E.houseTrainers(S.seed, S.level, k) }));
		const foe = house[1].foe;
		await t.click('.b-speed'); await t.click('.b-speed');   // (4x: the whole battle is watched below)
		await t.click('.b-fight');
		A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => document.querySelectorAll('.gl-pick').length) === 3 && JSON.stringify((await G(t, (g) => g.table.options)).map((o) => o.foe)) === JSON.stringify(house.map((o) => o.foe)) && (await view(t)).n === 0, 'Fight asks you to pick 1 of 3 teams: the 3 house teams of the level (nobody is signed in), and nothing is fought yet');
		A(await t.ev((names) => [...document.querySelectorAll('.gl-pick')].every((c, i) => c.querySelectorAll('.gl-mini').length === names[i].length && [...c.querySelectorAll('.gl-mini img')].every((im, k) => im.title === names[i][k]) && /Lv 20/.test(c.textContent)), house.map((o) => o.foe.map((u) => E.mon(u.r).name))), 'each is shown: its monsters, their levels, its trainers');
		A(await t.ev((mineP, ps) => document.getElementById('gl-mypower').textContent === String(mineP) && [...document.querySelectorAll('.gl-pick')].every((c, i) => c.dataset.power === String(ps[i]) && /Strength/.test(c.querySelector('.gl-pick-power').textContent) && /Stronger than you|Weaker than you|About even/.test(c.textContent)), E.power(E.teamOf(S), S.trainers), house.map((o) => E.power(o.foe, o.ft, E.bossBonus(S.level)))), '... and its strength beside your own, with a word on how they compare');
		// (regression: the line with your own strength took the first cell of the grid, pushing the third team to a row of its own)
		A(await t.ev(() => { const tops = [...document.querySelectorAll('.gl-pick')].map((c) => Math.round(c.getBoundingClientRect().top)); return tops.length === 3 && new Set(tops).size === 1; }), 'on a wide screen the 3 teams stand side by side in one row');
		A(await t.ev(() => [...document.querySelectorAll('.gl-pick-tr .gl-tchip')].every((c) => c.querySelector('img') && c.querySelector('small').textContent.length > 20)), 'a team that brings trainers shows what each of them does');
		await t.click('.b-pick-back');
		A(!(await t.has('.gl-pick-modal')) && (await view(t)).n === 0, 'Back to the shop: nothing is fought');
		await t.click('.b-fight'); await t.click('.b-pick[data-i="1"]');
		const res = E.act(S, { t: 'fight', foe, ft: house[1].ft });
		A(await waitFor(() => G(t, (g) => !!g.table.anim), 5000) && await t.has('.gl-arena iframe') && await waitFor(() => G(t, (g) => /^http.*\/poketactica\/\?auto=/.test(g.table.anim.src) && /speed=4/.test(g.table.anim.src)), 5000) && await t.ev(() => /house team/.test(document.querySelector('.gl-head').textContent)), 'picking a team opens a Poketactica battlefield in the table: its own page, given this battle to play');
		const frame = await waitFor(async () => { const f = t.page.frames().find((x) => /\/poketactica\/\?auto=/.test(x.url())); return f && await f.evaluate(() => !!(window.__poketactica && window.__poketactica.auto && window.__poketactica.auto.ready)); }, 40000);
		const pt = t.page.frames().find((x) => /\/poketactica\/\?auto=/.test(x.url()));
		A(frame && await waitFor(() => G(t, (g) => g.table.anim && g.table.anim.ready), 5000), 'the battlefield opens and tells the table it is ready');
		const mine = S.last.mine, theirs = S.last.foe;
		A(await pt.evaluate((a, b) => { const P = window.__poketactica.P, S = P.S; return document.body.classList.contains('pt-auto') && document.getElementById('rp-bar').hidden && !!document.querySelector('#c') && S.pvp && S.pvp.step === 1 && S.units.filter((u) => u.side === 'a').map((u) => u.species).join() === a && S.units.filter((u) => u.side === 'b').map((u) => u.species).join() === b; }, mine.map((u) => E.mon(u.r).key).join(), theirs.map((u) => E.mon(u.r).key).join()), 'in it: the Poketactica board, with your team on one seat and theirs on the other, no replay bar');
		A(await waitFor(() => pt.evaluate(() => window.__poketactica.replayAt() >= 2 && window.__poketactica.P.S.units.some((u) => u.x != null)), 60000), 'it plays by itself: the computer deploys and moves both teams, phase by phase');
		A(await waitFor(() => t.ev(() => !!document.getElementById('gl-result')), 240000) && await t.ev((w) => document.getElementById('gl-result').textContent === (w ? 'You win!' : 'You lose'), res.battle.win) && await pt.evaluate((w) => window.__poketactica.auto.done && (window.__poketactica.auto.winner === 'a') === w && window.__poketactica.P.S.over === 'done', res.battle.win).catch(() => true), 'left alone it plays to its end; the winner Poketactica names is the one the engine named: ' + (res.battle.win ? 'a win' : 'a loss'));
		A(await idle(t) && !(await t.has('.gl-arena')) && same(await view(t), viewOf(S)) && await t.ev((w) => document.getElementById('gl-last').textContent.startsWith(w ? 'Won' : 'Lost'), res.battle.win), 'then the battlefield closes and the next round is on: the wins, the hearts and the coins are what the engine says', [await view(t), viewOf(S)]);
		A(await t.ev((rep) => { const rows = [...document.querySelectorAll('#gl-report .gl-rep-row')]; const all = [...rep.a, ...rep.b]; return rows.length === all.length && rows.every((r, i) => r.dataset.dmg === String(all[i][0]) && r.dataset.ko === String(all[i][1]) && r.classList.contains('is-out') === !all[i][2] && r.querySelector('img').naturalWidth > 0) && rows.some((r) => parseFloat(r.querySelector('.gl-rep-bar i').style.width) === 100); }, res.battle.report), 'and "Who did what" lists every monster of both teams: its damage (a bar), its knock-outs, whether it fell', res.battle.report);
		await t.click('.b-slot:not([disabled])'); await t.click('.b-sell');
		A((await view(t)).coins > S.coins, 'Sell gives coins back');
		A(!t.errors.length, 'mouse: no page errors', t.errors);
		await t.close();
	}

	// ================= the keyboard only, then a controller only =================
	for (const how of ['key', 'pad']) {
		const name = how === 'pad' ? 'controller' : 'keyboard';
		const S = E.create('ui-' + how);
		const t = await openGame(browser, PORT, 'shadowcircuit', '?seed=ui-' + how, { pad: how === 'pad' });
		await t.ready(); await sleep(300);
		await t.press('down', how); await t.press('up', how);
		A(await t.ev(() => document.querySelector('.is-focus') && document.querySelector('.is-focus').classList.contains('b-new')), `${name}: the menu has a focus ring, on New Run`);
		await t.press('confirm', how);
		A(await waitFor(() => t.has('.gl-shop'), 3000), `${name}: confirm starts a run`);
		// walk the ring to an offer, pick it, buy it
		const walkTo = async (sel) => { for (let i = 0; i < 24; i++) { if (await t.ev((s) => { const f = document.querySelector('.is-focus'); return !!f && f.matches(s); }, sel)) return true; await t.press('right', how); } return false; };
		const [[o0, i0]] = cheapest(S);
		await t.press('right', how);
		A(await walkTo(`.b-offer[data-i="${i0}"]`), `${name}: the ring walks the buttons, to any monster in the shop`);
		await t.press('confirm', how);
		A((await G(t, (g) => g.table.sel)) && await t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-buy'); }), `${name}: confirm picks it, and the ring goes to Buy`);
		await t.press('confirm', how); E.act(S, { t: 'buy', i: i0 });
		A(same(await view(t), viewOf(S)), `${name}: confirm buys it`);
		A(await walkTo('.b-slot[data-i="0"]'), `${name}: the ring reaches the team`);
		await t.press('confirm', how);
		A((await G(t, (g) => g.table.sel.k)) === 'team', `${name}: confirm picks a team monster`);
		await t.press('cancel', how);
		A((await G(t, (g) => g.table.sel)) === null, `${name}: cancel lets it go`);
		const c0 = S.coins;
		if (c0 >= 1) { await t.press('context', how); E.act(S, { t: 'reroll' }); A(same(await view(t), viewOf(S)), `${name}: the reroll button restocks the shop`); }
		await t.press('menu', how);
		A(await t.has('.bal-modal .b-resume'), `${name}: menu pauses`);
		await t.press('cancel', how);
		A(!(await t.has('.bal-modal')), `${name}: cancel closes it`);
		const res = E.act(S, { t: 'fight', foe: E.houseTeam(S.seed, S.level, 0), ft: E.houseTrainers(S.seed, S.level, 0) });
		await t.press('secondary', how);
		A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await waitFor(() => t.ev(() => { const f = document.querySelector('.is-focus'); return !!f && f.classList.contains('b-pick') && f.dataset.i === '0'; }), 3000), `${name}: the fight button opens the choice of 3, the ring on the first team`);
		await t.press('right', how); await t.press('left', how);
		await t.press('confirm', how);
		A(await waitFor(() => G(t, (g) => !!g.table.anim), 5000), `${name}: confirm fights the team under the ring`);
		await t.press('confirm', how);
		A(await idle(t) && same(await view(t), viewOf(S)) && (await view(t)).win === res.battle.win, `${name}: confirm skips the showing; the fight ends as the engine says`, [await view(t), viewOf(S)]);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= touch: a phone upright, and on its side =================
	for (const [name, vp] of [['phone upright', PORTRAIT], ['phone on its side', LANDSCAPE]]) {
		const S = E.create('ui-touch');
		const t = await openGame(browser, PORT, 'shadowcircuit', '?seed=ui-touch', { vp });
		await t.ready();
		A(await t.inView('.b-new'), `${name}: the menu fits`);
		await t.click('.b-new'); await sleep(400);
		A(await t.inView('.gl-team') && await t.inView('.gl-shop') && await t.inView('.b-fight') && await t.inView('.b-reroll') && await t.inView('.b-menu') && await t.ev(() => [...document.querySelectorAll('.b-offer, .b-slot')].every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.width >= 44; })), `${name}: the team, the shop, Reroll and Fight are on the screen without scrolling, every monster big enough to tap`);
		const [[o0, i0]] = cheapest(S);
		await t.click(`.b-offer[data-i="${i0}"]`);
		A(await t.inView('.b-buy'), `${name}: a tap picks a monster and shows Buy`);
		await t.click('.b-buy'); E.act(S, { t: 'buy', i: i0 });
		A(same(await view(t), viewOf(S)), `${name}: Buy buys it`);
		await t.click('.b-slot[data-i="0"]');
		A(await t.inView('.b-sell') && await t.inView('.b-train'), `${name}: a tap on a team monster shows Train and Sell`);
		const res = E.act(S, { t: 'fight', foe: E.houseTeam(S.seed, S.level, 2), ft: E.houseTrainers(S.seed, S.level, 2) });
		await t.click('.b-fight');
		A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => { const b = document.querySelector('.bal-modal-box').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; }) && await t.ev(() => document.querySelectorAll('.b-pick').length) === 3, `${name}: Fight opens the choice of 3 teams, inside the screen`);
		await t.click('.b-pick[data-i="2"]');
		A(await waitFor(() => G(t, (g) => !!g.table.anim), 5000) && await t.inView('.gl-arena') && await t.inView('.b-skip-fight'), `${name}: Fight shows the battlefield on the screen, with a way to skip it`);
		A(await t.ev(() => document.documentElement.scrollWidth <= innerWidth + 1), `${name}: nothing spills off the side`);
		await t.click('.b-skip-fight');
		A(await idle(t) && same(await view(t), viewOf(S)) && (await view(t)).win === res.battle.win, `${name}: Skip closes the battlefield; the fight ends as the engine says (watching it changes nothing)`);
		// (the shell's panels must not lie over each other: site/solorun.css)
		A(await t.ev(() => { const boxes = [...document.querySelectorAll('.gl-left > *, .gl-right > *, .gl-mid')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 2 && r.height > 2); const apart = (p, q) => p.bottom <= q.top + 1 || q.bottom <= p.top + 1 || p.right <= q.left + 1 || q.right <= p.left + 1; return boxes.length >= 3 && boxes.every((p, i) => boxes.every((q, j) => j <= i || apart(p, q))); }), `${name}: no panel lies over another`);
		A(!t.errors.length, `${name}: no page errors`, t.errors);
		await t.close();
	}

	// ================= a finished run: stars once, a replay, no run left over =================
	{
		const t = await openGame(browser, PORT, 'shadowcircuit', '?seed=ui-end');
		await t.ready(); await t.click('.b-new');
		for (let i = 0; i < 6 && (await G(t, step, 'best')) === 'play'; i++) { /* to the first win */ }
		A((await view(t)).wins === 1, '(a first win)');
		const before = await view(t);
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(await t.has('.b-continue') && await t.ev(() => /Level 2/.test(document.querySelector('.b-continue').textContent)), 'after a reload the menu offers Continue, at level 2');
		await t.click('.b-continue');
		A(same(await view(t), before), 'Continue puts the run back exactly as it was (the team, the shop, the coins)');
		let ph = 'play';
		for (let i = 0; i < 6 && ph === 'play'; i++) ph = await G(t, step, 'worst');
		A(ph === 'lost' && await waitFor(() => t.has('.sr-over'), 3000) && await t.ev(() => /Out of hearts/.test(document.querySelector('.sr-over').textContent) && /third loss/.test(document.querySelector('.sr-over').textContent)), 'the third loss: the end screen', ph);
		A(await G(t, (g) => g.wallet()) === 0 && await t.ev(() => { const e = document.getElementById('sr-over-stars'); return e.dataset.pay === 'guest' && e.textContent === 'sign in to earn (worth 2 ★)' && document.getElementById('sr-over-wallet').textContent === '0'; }), 'a guest\'s run pays no stars (they are earned on the account): the end says it was worth 2, and to sign in');
		A(await t.has('.b-watch-replay') && await t.has('.b-copy') && await t.has('.b-again'), 'the end screen offers New Run, Watch replay, Copy replay link');
		A(await t.ev(() => { const tm = document.getElementById('gl-over-team'), tr = document.getElementById('gl-over-trainers'); return !!tm && tm.querySelectorAll('.gl-mini img').length >= 1 && !!tr; }), 'the end screen shows the team and the trainers the run ended with');
		const list = await t.ev(() => JSON.parse(localStorage.getItem('magepunk_shadowcircuit_replays_v1')));
		const R = list && list[0] && E.replay(list[0].seed, list[0].actions);
		A(list.length === 1 && R && R.phase === 'lost' && R.wins === 1 && list[0].stars === 2, 'its replay is kept on this device, and replays to the same end (the teams fought are in it)');
		await t.page.reload({ waitUntil: 'domcontentloaded' }); await t.ready();
		A(!(await t.has('.b-continue')) && await G(t, (g) => g.wallet()) === 0 && await t.ev(() => /Runs 1/.test(document.querySelector('.sr-stats').textContent) && /Most levels 1/.test(document.querySelector('.sr-stats').textContent)), 'a finished run is not offered again and is counted (a guest: still no stars)');
		await t.click('.b-new');
		for (let i = 0; i < 6 && (await G(t, step, 'best')) === 'play'; i++) { /* a win */ }
		await G(t, (g) => g.toMenu());
		await t.click('.b-new');
		A(await t.has('.b-new-yes'), 'New Run over a run in progress asks first');
		await t.click('.b-new-yes');
		A(await G(t, (g) => g.wallet()) === 0 && (await view(t)).round === 1 && await t.ev(() => JSON.parse(localStorage.getItem('magepunk_shadowcircuit_replays_v1')).length) === 2, 'giving a run up ends it and keeps its replay (a guest: no stars)');
		// trainers that change the battle itself (owner, 2026-12-10: "build the Poketactica change for in-battle effects"): the
		// page marks the monsters they change and says how (a run made up on the page: nothing here is saved or fought)
		{
			const at = (key) => { for (let r = 0; r < E.rosterSize(); r++) if (E.mon(r).key === key) return r; return -1; };
			await G(t, (g, rs) => { const S = g.S; S.trainers = ['falkner', 'joy', 'koga']; S.tn = {}; S.team.fill(null); rs.forEach((r, i) => { S.team[i] = { r, lv: 1, spent: 2 }; }); g.refresh(); }, [at('pidgey'), at('ekans'), at('squirtle')]);
			A(await t.ev(() => { const m = [...document.querySelectorAll('.b-slot .gl-rig')]; return m.length === 3 && m.every((x) => x.offsetParent !== null && x.getBoundingClientRect().width > 4) && m[0].title.includes('+2 Move') && m[0].title.includes('Holds Leftover Clay') && !m[1].title.includes('Move') && m[1].title.includes('Holds Leftover Clay'); }), 'a monster its trainers change in the battle is marked, and the mark says how (Falkner: +2 Move for the Flying one; Nurse Joy: Leftover Clay for all)');
			await t.click('.b-slot[data-i="0"]');
			A(await t.ev(() => { const e = document.querySelector('.gl-riginfo'); return !!e && e.textContent.includes('+2 Move') && e.textContent.includes('Holds Leftover Clay'); }), 'picked, its panel spells it out');
			await t.click('.b-slot[data-i="0"]');
			await t.click('.b-fight');
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev((lands) => { const c = [...document.querySelectorAll('.gl-pick')]; return c.length === 3 && lands.some(Boolean) && c.every((x, i) => { const r = x.querySelector('.gl-pick-rigs'), m = x.querySelector('.gl-mini .gl-rig'), said = !!r && r.textContent.includes('Starts poisoned \u00d71') && !!m && m.title.includes('Starts poisoned'); return said === lands[i]; }); }, (await G(t, (g) => g.table.options)).map((o) => !E.shrugs(o.foe[0], 'psn'))), 'the teams offered show what YOUR trainers do to them (Koga: with 1 Poison monster, their first starts poisoned, unless its type shrugs poison off)');
			await t.click('.b-pick-back');
		}
		// MERGE, and what an offered team's trainers do to yours (a run made up on the page: nothing here is saved or fought)
		{
			const at = (key) => { for (let r = 0; r < E.rosterSize(); r++) if (E.mon(r).key === key) return r; return -1; };
			await G(t, (g, rs) => { const S = g.S; S.trainers = []; S.tn = {}; S.coins = 30; S.team.fill(null); S.team[0] = { r: rs[0], lv: 1, spent: 2 }; S.team[1] = { r: rs[1], lv: 1, spent: 2 }; S.offers[0] = { r: rs[0], price: 2 }; S.offers[1] = { r: rs[2], price: 2 }; g.refresh(); }, [at('pidgey'), at('ekans'), at('squirtle')]);
			A(await t.ev(() => { const o = [...document.querySelectorAll('.b-offer')]; return o[0].classList.contains('can-merge') && !!o[0].querySelector('.gl-merge') && !o[1].classList.contains('can-merge'); }), 'a shop monster of a kind you have is marked MERGE');
			await t.click('.b-offer[data-i="1"]');
			A(!(await t.has('.b-merge')) && await t.has('.b-buy'), 'a kind you do not have: Buy only');
			await t.click('.b-offer[data-i="1"]'); await t.click('.b-offer[data-i="0"]');
			A(await t.has('.b-merge') && await t.has('.b-buy') && await t.ev(() => { const m = document.querySelector('.b-merge'), b = document.querySelector('.b-buy'); return !m.disabled && !b.disabled && m.compareDocumentPosition(b) === Node.DOCUMENT_POSITION_FOLLOWING; }), 'a kind you have: Merge is offered, ahead of Buy');
			await t.click('.b-merge');
			A(await G(t, (g) => { const S = g.S; return S.team[0].lv === 2 && S.coins === 28 && S.offers[0] === null && S.team.filter(Boolean).length === 2; }) && await t.ev(() => document.querySelector('.b-slot[data-i="0"] .gl-lv').textContent.length === 2), 'Merge: yours goes up a star for the shop price, and no place is taken');
			// a team whose trainers harm yours says so (Koga, here on every house team)
			await G(t, (g) => { g.table.offer([0, 1, 2].map(() => ({ foe: [{ r: g.S.team[1].r, lv: 1 }], ft: ['koga'], fn: [0], by: '' }))); });
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => [...document.querySelectorAll('.gl-pick')].every((c) => { const x = c.querySelector('.gl-pick-hex'); return x && x.textContent.includes('To your team') && x.textContent.includes('Starts poisoned \u00d71'); })), 'a team whose trainers harm yours says what they do to your team');
			await t.click('.b-pick-back');
			// ITEMS to hold: the shop's 2, and giving one (pick the item, then the monster)
			await G(t, (g) => { const S = g.S; S.coins = 30; S.items = [{ it: 6, price: 5 }, { it: 0, price: 4 }]; g.refresh(); });
			A(await t.ev(() => { const o = [...document.querySelectorAll('.b-item-offer')]; return o.length === 2 && o[0].dataset.id === 'lifeorb' && o[0].textContent.includes('Life Marble') && !!o[0].querySelector('img.gl-item') && o[1].textContent.includes('Leftover Clay'); }), 'the shop offers 2 items to hold, each with its picture, its price and what it does');
			await t.click('.b-item-offer[data-i="0"]');
			A(await t.has('#gl-givehint') && await t.ev(() => document.querySelectorAll('.b-slot.can-hold').length === 2 && document.querySelector('.gl-right .gl-info').textContent.includes('1.3')), 'an item picked: the page asks which monster will hold it, and says what the item does');
			await t.click('.b-slot[data-i="1"]');
			A(await G(t, (g) => g.S.team[1].it === 6 && g.S.coins === 25 && g.S.items[0] === null) && await t.ev(() => { const im = document.querySelector('.b-slot[data-i="1"] img.gl-held'); return !!im && im.dataset.item === 'lifeorb' && im.getBoundingClientRect().width > 6 && !document.getElementById('gl-givehint') && document.querySelector('.gl-holds').textContent.includes('Life Marble'); }), 'a monster picked: it holds the item (its card shows it, its panel says what it does), and the coins are paid');
			await t.click('.b-slot[data-i="1"]');
			await G(t, (g) => { g.table.offer([0, 1, 2].map(() => ({ foe: [{ r: g.S.team[1].r, lv: 1, it: 9 }], ft: [], fn: [], by: '' }))); });
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => [...document.querySelectorAll('.gl-pick')].every((c) => { const im = c.querySelector('.gl-mini img.gl-held'); return !!im && im.dataset.item === 'rockyhelmet' && im.title.includes('Rocky Cap'); })), 'a team offered shows the items its monsters hold');
			await t.click('.b-pick-back');
			// the boss of the set and its rule: named from the first shop, and on the pick of the boss level
			const rule = E.bossRule(await G(t, (g) => g.S.seed), await G(t, (g) => g.S.level));
			A(await t.ev((n, tx) => { const c = document.querySelector('.gl-bosscard'); return !!c && document.getElementById('gl-bossname').textContent === n && c.textContent.includes(tx) && !c.classList.contains('is-now'); }, rule.name, rule.text), 'the shop names the boss of the set and what it fights by, before its level');
			await G(t, (g) => { const S = g.S; S.level = Math.ceil(S.level / 3) * 3; g.refresh(); });
			A(await t.ev(() => document.querySelector('.gl-bosscard').classList.contains('is-now')), 'on the boss level the card says it is now');
			await G(t, (g) => { g.table.offer([0, 1, 2].map(() => ({ foe: [{ r: g.S.team[1].r, lv: 1 }, { r: g.S.team[0].r, lv: 1 }], ft: [], fn: [], by: '' }))); });
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev((n, tx) => document.getElementById('gl-bossrule').textContent === n && document.querySelector('.gl-bossline').textContent.includes(tx), rule.name, rule.text), 'the pick of the boss level says which rule the boss fights by');
			const BR = E.bossRigs(rule.id, [0, 1].map((k) => ({ r: 0, lv: k ? 1 : 2 })), [{ r: 0, lv: 1 }, { r: 0, lv: 1 }]);
			A(await t.ev((mineHit, foeHit) => [...document.querySelectorAll('.gl-pick')].every((c) => (!mineHit || !!c.querySelector('.gl-pick-hex')) && (!foeHit || !!c.querySelector('.gl-pick-rigs'))), BR.a.some(Boolean), BR.b.some(Boolean)), '... and each team shows what the rule does to it, or to yours');
			await t.click('.b-pick-back');
			// SCOUTING: each team offered is tried in practice bouts, and one that beats you carries a bounty
			await G(t, (g) => { const S = g.S; S.team[0] = { r: S.team[0].r, lv: 1, spent: 2 }; g.refresh(); g.table.offer([{ foe: [{ r: g.S.team[0].r, lv: 1 }], ft: [], fn: [], by: '' }, { foe: Array.from({ length: 6 }, () => ({ r: g.S.team[0].r, lv: 3 })), ft: [], fn: [], by: '' }, { foe: [{ r: g.S.team[0].r, lv: 1 }], ft: [], fn: [], by: '' }]); });
			A(await waitFor(() => t.ev(() => [...document.querySelectorAll('.gl-pick')].length === 3 && [...document.querySelectorAll('.gl-pick')].every((c) => c.dataset.wins != null)), 8000), 'the 3 teams offered are scouted (a moment after the pick opens)');
			const sc = await t.ev(() => [...document.querySelectorAll('.gl-pick')].map((c) => ({ wins: +c.dataset.wins, bounty: +c.dataset.bounty, text: c.querySelector('.gl-pick-scout').textContent, mark: !!c.querySelector('.gl-bounty') })));
			A(sc.every((x) => x.bounty === E.BOUNTY[x.wins] && x.text.includes('you won ' + x.wins + ' of 5') && x.mark === x.bounty > 0) && sc[1].wins === 0 && sc[1].bounty === 5 && /Bounty \+5 coins/.test(sc[1].text), 'each says how many practice bouts you won, and the bounty that puts on it (a team far stronger: none won, 5 coins)', sc);
			A(JSON.stringify((await G(t, (g) => g.table.options)).map((o) => [o.wins, o.bounty])) === JSON.stringify(sc.map((x) => [x.wins, x.bounty])), 'the pick is made with what was shown');
			await t.click('.b-pick-back');
			// KEEP: a shop monster is kept for the next shop
			await G(t, (g) => { const S = g.S; S.coins = 30; S.keep = null; g.refresh(); });
			const off = await t.ev(() => [...document.querySelectorAll('.b-offer')].map((b) => +b.dataset.i)[0]);
			await t.click('.b-offer[data-i="' + off + '"]');
			A(await t.has('.b-keep') && await t.ev(() => document.querySelector('.b-keep').textContent.trim() === 'Keep'), 'a shop monster picked: Keep is offered beside Buy');
			await t.click('.b-keep');
			A(await G(t, (g, i) => g.S.keep === i, off) && await t.ev((i) => { const b = document.querySelector('.b-offer[data-i="' + i + '"]'); return b.classList.contains('is-kept') && !!b.querySelector('.gl-kept') && document.querySelector('.b-keep').textContent.trim() === 'Let go'; }, off), 'Keep: its card says KEPT, and the button now lets it go');
			const keptR = await G(t, (g, i) => g.S.offers[i].r, off);
			await t.click('.b-reroll');
			A(await G(t, (g, r) => g.S.keep === 0 && g.S.offers[0].r === r, keptR) && await t.ev(() => document.querySelector('.b-offer[data-i="0"]').classList.contains('is-kept') && document.querySelectorAll('.b-offer.is-kept').length === 1), 'a reroll: the kept monster is still there, first in the new shop');
			await t.click('.b-offer[data-i="0"]'); await t.click('.b-keep');
			A(await G(t, (g) => g.S.keep === null) && !(await t.has('.b-offer.is-kept')), 'Let go: it is kept no longer');
			await t.click('.b-offer[data-i="0"]');
			// the Book: every trainer, boss rule and item, a page at a time (nothing to scroll: keys and a pad read it too)
			await t.click('.b-book');
			A(await waitFor(() => t.has('.gl-book-modal'), 3000) && await t.ev(() => { const l = document.querySelector('.gl-book-list'); return l.dataset.tab === 'trainers' && l.querySelectorAll('.gl-book-row').length === 6 && l.textContent.includes('Brock') && !!l.querySelector('img') && document.querySelector('.b-book-prev').disabled && !document.querySelector('.b-book-next').disabled && /page 1 of 6/.test(document.querySelector('.gl-book-page').textContent) && l.scrollHeight <= l.clientHeight + 2; }), 'the Book opens on the trainers: 6 to a page, each with its portrait, price and rule');
			for (let k = 0; k < 5; k++) await t.click('.b-book-next');
			A(await t.ev(() => { const l = document.querySelector('.gl-book-list'); return l.dataset.page === '5' && l.textContent.includes('Leon') && l.querySelectorAll('.gl-book-row').length === 2 && document.querySelector('.b-book-next').disabled; }), 'its last page holds the last trainers');
			await t.click('.b-book-bosses');
			A(await t.ev((n) => { const l = document.querySelector('.gl-book-list'); return l.dataset.tab === 'bosses' && l.dataset.page === '0' && l.textContent.includes(n) && /12 in all/.test(document.querySelector('.gl-book-page').textContent); }, E.BOSS_RULES[0].name), 'Bosses: the 12 rules a boss may fight by');
			await t.click('.b-book-items');
			A(await t.ev(() => { const l = document.querySelector('.gl-book-list'); return l.dataset.tab === 'items' && l.textContent.includes('Leftover Clay') && !!l.querySelector('img.gl-item') && /15 in all/.test(document.querySelector('.gl-book-page').textContent); }), 'Items: the 15 a monster may hold');
			await t.click('.b-book-close');
			A(!(await t.has('.gl-book-modal')), 'Close shuts it');
			// the picker counts a status only where it lands: Koga's poison is not shown on a Poison type
			await G(t, (g) => { const S = g.S; S.trainers = ['koga']; g.refresh(); g.table.offer([{ foe: [{ r: S.team[1].r, lv: 1 }], ft: [], fn: [], by: '' }, { foe: [{ r: S.team[0].r, lv: 1 }], ft: [], fn: [], by: '' }, { foe: [{ r: S.team[0].r, lv: 1 }], ft: [], fn: [], by: '' }]); });
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => { const c = [...document.querySelectorAll('.gl-pick')]; const said = (x) => { const r = x.querySelector('.gl-pick-rigs'); return !!r && r.textContent.includes('Starts poisoned'); }; return !said(c[0]) && !c[0].querySelector('.gl-mini .gl-rig') && said(c[1]) && said(c[2]); }), 'a team whose first monster is a Poison type is not shown as poisoned by Koga; the others are');
			await t.click('.b-pick-back');
			// N: bosses fight by no rule, and the page says so
			await G(t, (g) => { g.S.trainers = ['n']; g.refresh(); });
			A(await t.has('#gl-bossoff') && await t.ev(() => !!document.querySelector('.gl-bosscard s')), 'with N hired the boss card strikes the rule out');
			await G(t, (g) => { g.table.offer([0, 1, 2].map(() => ({ foe: [{ r: g.S.team[1].r, lv: 1 }], ft: [], fn: [], by: '' }))); });
			A(await waitFor(() => t.has('.gl-pick-modal'), 5000) && await t.ev(() => document.getElementById('gl-bossrule').textContent === 'by no rule' && !document.querySelector('.gl-pick-hex') && !document.querySelector('.gl-pick-rigs')), '... and the pick of the boss level shows no rule on either team');
			await t.click('.b-pick-back');
		}
		A(!t.errors.length, 'end of run: no page errors', t.errors);
		await t.close();
	}
} finally {
	await browser.close();
	server.close();
}
T.done();
