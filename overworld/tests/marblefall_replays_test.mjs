// marblefall_replays_test.mjs — a finished Marblefall run watched again: /marblefall/?replay=<seed>.<actions> plays the
// run back action by action from its recipe (the table at every step is the engine's), by buttons, by keys and by touch;
// a "moment" link (&t=) opens it at that action; a recipe that breaks a rule is refused; and the site's replay library
// lists this device's runs.
//   node overworld/tests/marblefall_replays_test.mjs
import { counter, sleep, waitFor, guestServer, launch, openGame, PORTRAIT } from './solo_game_lib.mjs';
import * as E from '../../marblefall/js/engine.js';
import * as SV from '../../marblefall/js/save.js';

const PORT = 9862;
const T = counter(), A = T.A;
// a run: level 1 cleared, a peg and whatever else can be afforded bought, level 2 lost
const S = E.create('replay-1');
const slotBy = (how) => { let pick = 0, val = how === 'best' ? -1 : Infinity; for (let s = 0; s < E.SLOTS; s++) { const d = E.simulate(S.board, S.charms, s, E.hash(S.seed + ':' + S.level + ':' + S.drops), { first: S.drops === 0, last: S.left === 1 }); if (how === 'best' ? d.score > val : d.score < val) { val = d.score; pick = s; } } return pick; };
while (S.phase === 'play') E.act(S, { t: 'drop', slot: slotBy('best') });
S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, o.t === 'peg' ? { t: 'buy', i, at: 20 + i } : { t: 'buy', i }); });
E.act(S, { t: 'next' });
while (S.phase === 'play') E.act(S, { t: 'drop', slot: slotBy('worst') });
const PARAM = SV.replayParam(S.seed, S.acts), TOTAL = E.countActions(S.seed, S.acts);
A(S.phase === 'lost' && S.level === 2 && TOTAL >= 7 && /b/.test(S.acts) && SV.parseReplayParam(PARAM).actions === S.acts, 'a run to replay: level 1 cleared, the shop used, level 2 lost (' + TOTAL + ' actions)', [S.phase, S.acts]);
A(SV.parseReplayParam('nodot') === null && SV.parseReplayParam('a.b c') === null, 'a replay link is <seed>.<actions>, letters and digits only');

const server = await guestServer(PORT);
const browser = await launch();
const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, b: v.board, ch: v.charms, n: v.n, left: v.left });
try {
	const t = await openGame(browser, PORT, 'marblefall', '?replay=' + PARAM);
	A(await t.ready() && await t.has('.mf-board canvas') && !(await t.has('.mf-menu .b-new')), 'the replay link opens the board, not the menu');
	A(await t.ev(() => /Replay · action 0 of/.test(document.querySelector('.mf-banner').textContent)) && await t.ev(() => window.__marblefall.replayTotal) === TOTAL, 'it says it is a replay, and how long');
	A(!(await t.has('.b-drop')) && !(await t.has('.b-next')) && await t.ev(() => !window.__marblefall.act({ t: 'drop', slot: 3 }).ok && window.__marblefall.view().n === 0), 'a replay cannot be played: no Drop, and an action is refused');
	let same = true;
	for (let k = 0; k <= TOTAL; k++) { const got = await t.ev((k) => { window.__marblefall.replayTo(k); return window.__marblefall.view(); }, k); if (sig(got) !== sig(E.view(E.replay(S.seed, S.acts, k)))) same = false; }
	A(same, 'at every action the table is the engine\'s for that seed and those actions');
	A(await t.has('.mf-over') && await t.has('.b-rp-again') && !(await t.has('.b-again')), 'at the end: the end screen, with Watch again (no New Run)');
	await t.click('.b-rp-again');
	A(await t.ev(() => window.__marblefall.replayAt()) === 0 && !(await t.has('.mf-over')), 'Watch again starts over');
	// the buttons
	await t.click('.b-rp-step');
	A(await t.ev(() => window.__marblefall.replayAt() === 1 && window.__marblefall.anim()), 'Step shows the next action: a drop falls');
	await t.ev(() => window.__marblefall.skip());
	await t.click('.b-rp-step'); await t.click('.b-rp-back');
	A(await t.ev(() => window.__marblefall.replayAt()) === 1, 'Back goes back one');
	await t.click('.b-rp-last');
	A(await t.ev(() => window.__marblefall.replayAt()) === TOTAL, 'End jumps to the end');
	await t.click('.b-rp-again'); await t.click('.b-rp-step'); await t.ev(() => window.__marblefall.skip()); await t.click('.b-rp-step'); await t.ev(() => window.__marblefall.skip()); await t.click('.b-rp-step'); await t.ev(() => window.__marblefall.skip());
	await t.click('.b-rp-clip');
	const clip = await t.ev(() => window.__lastClip);
	A(/[?&]t=3\b/.test(clip) && clip.includes('replay=' + PARAM), '"Moment" copies a link to this replay at action 3', clip);
	// the keys
	await t.key('right'); await t.ev(() => window.__marblefall.skip()); await t.key('left');
	A(await t.ev(() => window.__marblefall.replayAt()) === 3, 'the keyboard steps forward and back');
	await t.ev(() => { localStorage.setItem('magepunk_marblefall_speed', '4'); document.querySelector('.b-speed').click(); document.querySelector('.b-speed').click(); });
	await t.key('confirm');
	A(await t.ev(() => /Pause/.test(document.querySelector('.b-rp-play').textContent)), 'confirm plays it by itself');
	A(await waitFor(() => t.has('.mf-over'), 60000) && await t.ev(() => window.__marblefall.replayAt()) === TOTAL, 'left alone it plays to the end of the run');
	A(!t.errors.length, 'replay: no page errors', t.errors);
	await t.close();

	// a moment link
	const c = await openGame(browser, PORT, 'marblefall', '?replay=' + PARAM + '&t=3');
	await c.ready();
	A(await c.ev(() => window.__marblefall.replayAt()) === 3 && sig(await c.ev(() => window.__marblefall.view())) === sig(E.view(E.replay(S.seed, S.acts, 3))), 'a moment link opens the replay at that action');
	await c.close();
	const far = await openGame(browser, PORT, 'marblefall', '?replay=' + PARAM + '&t=9999');
	await far.ready();
	A(await far.ev(() => window.__marblefall.replayAt()) === TOTAL, 'a moment past the end is the end');
	await far.close();

	// a phone
	const ph = await openGame(browser, PORT, 'marblefall', '?replay=' + PARAM, { vp: PORTRAIT });
	await ph.ready();
	A(await ph.inView('.mf-board canvas') && await ph.has('.b-rp-step') && await ph.has('.b-rp-clip'), 'on a phone the board and the replay buttons are there');
	await ph.click('.b-rp-step');
	A(await ph.ev(() => window.__marblefall.replayAt()) === 1, 'a tap steps it');
	await ph.close();

	// a recipe that breaks a rule
	const bad = await openGame(browser, PORT, 'marblefall', '?replay=' + S.seed + '.nnnn');
	await bad.ready();
	A(await bad.ev(() => /will not play/.test(document.body.textContent)) && !bad.errors.length, 'a recipe that breaks a rule is refused politely', bad.errors);
	await bad.close();

	// the site's replay library lists this device's runs
	const lib = await openGame(browser, PORT, 'marblefall', '', { storage: { magepunk_marblefall_replays_v1: JSON.stringify([{ seed: S.seed, actions: S.acts, level: 2, won: false, total: S.total, stars: 5, when: 1765000000000 }]) } });
	await lib.ready();
	const rows = await lib.ev(async () => { const L = await import('/site/replaylib.js'); return L.deviceReplays().filter((r) => r.game === 'marblefall').map((r) => ({ ...r, href: L.replayHref(r.game, r.id), name: L.GAME_NAME.marblefall })); });
	A(rows.length === 1 && rows[0].href === '/marblefall/?replay=' + PARAM && rows[0].name === 'Marblefall' && /Level 2/.test(rows[0].label || rows[0].title || JSON.stringify(rows[0])), 'the replay library lists the run, with a link that plays it', rows);
	await lib.click('.b-replays'); await lib.click('.b-rp-watch');
	A(await waitFor(() => lib.ev((p) => location.search.includes('replay=' + p), PARAM), 5000), 'the game\'s own Replays list opens it too');
	await lib.close();
} finally {
	await browser.close();
	server.close();
}
T.done();
