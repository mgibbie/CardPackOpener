// geekchess_watch_test.mjs — Geek Chess watched live, replayed, clipped and bet on (Plans/GEEK_CHESS_PLAN.md stage 6; the site's
// rule 4), end to end on the REAL server handler (server/mp.mjs over sqlite), in Chrome:
//   * publish-geekchess takes a signed-in runner; a stranger can not read the run; a replay link that is not <seed>.<record>
//     is not kept
//   * alice plays signed in: her presence is 'geekchess:<label>' and bob (her friend) sees her in his live list
//   * bob watches /geekchess/?spectate=alice: his screen follows hers (the round select, then the board), he can change
//     nothing, and he is not sent her seed or the match's dice
//   * the run reports its bet (its run, matches won as progress); its end reaches bob with its replay link
//   * /geekchess/?replay=<param> plays the run back: step by step, by keys, to the end; &t= starts at a moment; the
//     moment's link can be copied; the run is in this device's replay list (site/replaylib.js)
//   node overworld/tests/geekchess_watch_test.mjs
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { counter, sleep, waitFor, realServer, launch, openGame, DESKTOP } from './solo_game_lib.mjs';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const GR = await import(pathToFileURL(path.join(ROOT, 'geekchess/js/run.js')).href);
const PORT = 9819;
const T = counter(), A = T.A;
const { server, call, log, tokens, register } = await realServer(PORT);
for (const n of ['gcalice', 'gcbob', 'gccarol']) await register(n);
await call('add-friend', { username: 'gcalice' }, tokens.gcbob);
await call('add-friend', { username: 'gcbob' }, tokens.gcalice);
const account = async (n) => ({ token: tokens[n], state: (await call('state', {}, tokens[n])).state || { username: n } });
{
	const pub = await call('publish-geekchess', { seq: 1, label: 'stage 1, round select', snapshot: { v: 1 } }, tokens.gccarol);
	const strangers = await call('geekchess-state', { username: 'gccarol' }, tokens.gcalice);
	// (bob's own row, read by his friend alice: a player does not read their own)
	const good = await call('publish-geekchess', { seq: 2, label: 'x', over: true, replay: 'abc1234-0123456789ab.1_r0-m1a' }, tokens.gcbob);
	const kept = (await call('geekchess-state', { username: 'gcbob' }, tokens.gcalice)).replay;
	await call('publish-geekchess', { seq: 3, label: 'x', over: true, replay: 'abc.<script>' }, tokens.gcbob);
	const bad = (await call('geekchess-state', { username: 'gcbob' }, tokens.gcalice)).replay;
	A(pub.ok && strangers.error && /friend/.test(strangers.error) && good.ok && kept === 'abc1234-0123456789ab.1_r0-m1a' && bad !== 'abc.<script>', 'publish-geekchess takes a signed-in runner; a stranger can not read it; only a <seed>.<record> replay link is kept', [pub, strangers.error, kept, bad]);
}
const browser = await launch();
try {
	const alice = await openGame(browser, PORT, 'geekchess', '?new=1&level=0', { vp: DESKTOP, account: await account('gcalice') });
	A(await alice.ready(), 'alice: a run, signed in');
	A(await waitFor(async () => ((await call('live-friends', {}, tokens.gcbob)).live || []).some((f) => f.username === 'gcalice' && f.kind === 'geekchess'), 15000), "bob's live list shows alice playing Geek Chess");
	const fr = ((await call('friends', {}, tokens.gcbob)).friends || []).find((f) => f.username === 'gcalice');
	A(fr && /^geekchess:stage 1, round select/.test(fr.status), "alice's presence is 'geekchess:<her label>'", fr && fr.status);
	const bob = await openGame(browser, PORT, 'geekchess', '?spectate=gcalice', { vp: DESKTOP, account: await account('gcbob') });
	await bob.ready();
	const same = async () => { const a = await alice.ev(() => { const r = window.__geekchess.run(), s = window.__geekchess.state(); return JSON.stringify([r.phase, r.stage, r.round, r.money, s && Object.values(s.pieces).map((p) => p.type + p.sq).sort().join()]); }); return waitFor(async () => (await bob.ev(() => { const r = window.__geekchess.run(), s = window.__geekchess.state(); return r && JSON.stringify([r.phase, r.stage, r.round, r.money, s && Object.values(s.pieces).map((p) => p.type + p.sq).sort().join()]); })) === a, 15000); };
	A(await same() && await bob.ev(() => document.querySelector('[data-watch]').dataset.watch === 'select'), "bob's screen follows alice's: she is choosing a round");
	await alice.click('[data-pick="standard"]'); await sleep(400);
	A(await same() && await bob.ev(() => !document.getElementById('gc-board').hidden), 'she picks Standard: bob sees the board, the same pieces');
	const seed = await alice.ev(() => window.__geekchess.run().seedStr);
	const sent = log.filter((l) => l.action === 'publish-geekchess' && l.auth.includes(tokens.gcalice) && l.body.snapshot).map((l) => JSON.stringify(l.body.snapshot));
	A(sent.length && sent.every((j) => !j.includes(seed) && !/"rng":[1-9]/.test(j)), "what bob is sent carries neither alice's seed nor the match's dice");
	await bob.ev(() => { window.__geekchess.choose(12); window.__geekchess.act({ k: 'resign' }); }); await sleep(400);
	A(await alice.ev(() => window.__geekchess.run().phase) === 'match' && await bob.ev(() => window.__geekchess.mode) === 'spectate', 'a watcher can change nothing');
	const bets = log.filter((l) => l.action === 'publish-geekchess' && l.auth.includes(tokens.gcalice) && l.body.bet).map((l) => l.body.bet);
	A(bets.length && bets.every((b) => b.run === seed && b.prog === 0 && !b.res), 'the run reports its bet: its run, matches won (0) as progress', bets.slice(-1));
	await alice.click('#gc-resign'); await sleep(600);
	const want = GR.replayParam(GR.replayRecord(seed, await alice.ev(() => window.__geekchess.record())));
	A(await waitFor(() => bob.ev((w) => window.__geekchess.spectateReplay === w, want), 15000), "the run's end reaches bob, with its replay link", await bob.ev(() => window.__geekchess.spectateReplay));
	A(await waitFor(() => alice.ev(() => !!document.querySelector('[data-watch-replay]')), 3000), "alice's end card offers Watch replay and Copy replay link");
	const lib = await alice.ev(async () => (await import('/site/replaylib.js')).deviceReplays().filter((r) => r.game === 'geekchess'));
	A(lib.length === 1 && lib[0].id === want, "the run is in this device's replay list", lib);
	await alice.close(); await bob.close();
	// the replay viewer
	const rp = await openGame(browser, PORT, 'geekchess', '?replay=' + want, { vp: DESKTOP });
	await rp.ready(); await sleep(300);
	const total = await rp.ev(() => window.__geekchess.replayTotal());
	A(total >= 2 && await rp.ev(() => window.__geekchess.replayAt()) === 0 && await rp.has('[data-rp="play"]') && await rp.has('[data-rp="clip"]'), `the replay viewer opens at the start of the run (${total} steps), with its controls and a moment's clip button`);
	await rp.click('[data-rp="step"]'); await sleep(200);
	const at1 = await rp.ev(() => [window.__geekchess.replayAt(), window.__geekchess.run().phase]);
	await rp.key('right'); await sleep(200);
	A(at1[0] === 1 && at1[1] === 'match' && await rp.ev(() => window.__geekchess.replayAt()) === 2, 'step by step (a click, then the right arrow): the round picked, the match on its board');
	await rp.click('[data-rp="end"]'); await sleep(300);
	A(await rp.ev(() => [window.__geekchess.replayAt(), window.__geekchess.run().phase].join()) === `${total},lost`, 'to the end: the run as it finished');
	await rp.ev(() => window.__geekchess.replayTo(1)); await sleep(100);
	await rp.page.evaluate(() => { window.__copied = null; navigator.clipboard.writeText = async (t) => { window.__copied = t; }; });
	await rp.click('[data-rp="clip"]'); await sleep(200);
	const clip = await rp.ev(() => window.__copied);
	A(clip && /[?&]t=1\b/.test(clip) && clip.includes('replay='), "the moment's link carries &t=", clip);
	await rp.close();
	const at = await openGame(browser, PORT, 'geekchess', '?replay=' + want + '&t=1', { vp: DESKTOP });
	await at.ready(); await sleep(300);
	A(await at.ev(() => window.__geekchess.replayAt()) === 1, 'and a link with &t=1 opens at that moment');
	await at.close();
} finally { await browser.close(); server.close(); }
T.done();
