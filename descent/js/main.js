// descent/js/main.js — Descent's page: the loop, the three ways to play, pause, and resume at the exact moment.
// (Plans/DESCENT_PLAN.md sections 10 and 13. The rules are engine.js; this file only feeds it masks and draws it.)
//
//   keyboard + controller   site/input.js (the house map: Z jump, X swing, C bomb, V rope, Q run, E door, Enter pause)
//   touch                   a thumb pad and buttons (index.html #ds-touch), shown on touch screens
//   one tick                the buttons held -> one mask -> Run.tick (site/plat/tape.js): recorded, then stepped
//   saving                  about once a second, when a level starts, and on leaving: a keyframe + the tape since.
//                           On load the tape is replayed with no drawing and the game opens PAUSED on the same tick.
//
//   stars                   paid once when a run ends (engine.js stars()); an abandoned run pays what it had banked at
//                           its last exit. Signed in, the wallet is synced to the account (site/stars.js).
//   live                    signed in, the run is published for friends to watch (net.js: its save, about once a
//                           second while someone watches), with what spectator bets need.
//   replays                 a finished run's seed and tape are kept on this device (replay.js), and offered as a link.
// Test hook: window.__descent (state(), paused(), tick(n, keys), save(), hash(), newRun(seed), wallet(), replays() ...).
import { startInput, keyLabel } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { Run, Tape, hashJSON } from '/site/plat/tape.js';
import * as Stars from '/site/stars.js';
import { keepReplay, listReplays } from './replay.js';
import { freshSeed } from '/site/plat/rng.js';
import * as E from './engine.js';
import { makeRenderer } from './draw.js';
import { thingToPick } from './things.js';
import { TD } from './trade.js';
import { loadCamp, saveCamp, countRun, digWith, digNext, cleanCamp, mergeCamp } from './camp.js';
import { observe, counts, ENTRIES, GROUPS, BY_ID } from './codex.js';
import { CW, CREW } from './crew.js';
import { hintAt } from './course.js';
import { FEEL, Blows } from './feel.js';
import { RUNSAVE_FORMAT, runId, cleanRun, onOpen } from './runsave.js';

const KEY = 'magepunk_descent_run_v1', KEY_PREV = 'magepunk_descent_run_prev_v1';
const TICK_MS = 1000 / 60, SAVE_EVERY = 60, SYNC_EVERY = 1200;   // (the account gets the run every 20 s, at each level and at each pause)
const $ = (id) => document.getElementById(id);
const canvas = $('ds-canvas'), R = makeRenderer(canvas);
const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------- the run, and its save
let run = null, paused = false, resumed = null;   // resumed: { level, drift } when this page load picked a run back up
let full = new Tape();    // every tick of the run since it began (the replay); Run keeps only the tape since its keyframe
let net = null, publisher = null, paid = false, lastReplay = null;
let training = false;     // on the training course: not a run (nothing saved, paid, kept or published)
let atCamp = false;       // between runs: the camp's menu is up and there is no run
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } };

// the camp: what is kept between runs (camp.js). The Codex fills as the run is played.
const campStore = { get: lsGet, set: lsSet };
let { camp, frozen: campFrozen } = loadCamp(campStore);
const keepCamp = () => { if (!campFrozen) saveCamp(campStore, camp); };
/** Signed in, the camp is also the account's: the server merges this camp into its own and answers with both as one. */
let campSyncing = false, campSynced = 0;
function syncCamp() {
	if (!net || !net.isLoggedIn() || campFrozen || campSyncing) return;
	campSyncing = true;
	net.call('descent-camp-put', { camp }).then((r) => {
		const theirs = r && cleanCamp(r.camp);
		if (!theirs) return;
		camp = mergeCamp(camp, theirs); keepCamp(); campSynced++;
		if (atCamp && !mainCol.hidden) showMain();
	}).catch(() => { /* offline: the device's camp stands, and is sent next time */ }).finally(() => { campSyncing = false; });
}

function save() {
	if (!run || training) return;
	if (run.state.phase !== 'play') { lsDel(KEY); return; }   // a finished run has nothing to resume
	lsSet(KEY, JSON.stringify({ v: 1, at: Date.now(), id: thisRun, save: run.save(), full: full ? full.encode() : null }));
}

// ---- the run on the account (runsave.js): signed in, the run is also kept as ds:<user>:run, so another device can
// pick it up at the exact tick. One call at a time, in order (a run that ends is cleared before the next one is sent).
let thisRun = '';            // this run's id
let known = null;            // the id of the run the account holds, as last heard ('' none; null: not asked yet)
let held = false;            // the account holds ANOTHER run: this one stays on this device
let replacing = '';          // a new run started here, knowing of the account's: the id it replaces
let runQueue = Promise.resolve(), putQueued = false, runSynced = 0, accountNote = '';
const later = (fn) => { runQueue = runQueue.then(fn).catch(() => { /* offline: the device's save stands, and is sent next time */ }); return runQueue; };
const keptRun = () => ({ v: RUNSAVE_FORMAT, id: thisRun, seed: run.state.seed, total: run.total, level: run.state.level, at: Date.now(), save: run.save(), full: full ? full.encode() : null });
const sendable = () => !!(net && net.isLoggedIn() && run && !training && run.state.phase === 'play' && known !== null && !held && thisRun);
function pushRun() {
	if (!sendable() || putQueued) return;
	putQueued = true;
	later(async () => {
		putQueued = false;
		if (!sendable()) return;
		const mine = keptRun(), r = await net.call('descent-run-put', { run: mine, over: replacing || undefined });
		if (!r || r.error) return;
		runSynced++;
		if (r.kept === 'write' || r.kept === 'same') { known = mine.id; replacing = ''; return; }
		const theirs = cleanRun(r.run);
		if (!theirs) return;
		known = theirs.id;
		if (r.kept === 'other') { held = true; accountNote = 'Your account holds another run. This one stays on this device.'; }
		else accountNote = 'Your account has this run further on. Reload the page to pick it up.';   // 'older': another device played on
	});
}
/** The run ended (or was abandoned): it is cleared from the account, if the account's run is this one. */
function clearRun(id) {
	if (!net || !net.isLoggedIn() || !id) return;
	later(async () => { const r = await net.call('descent-run-clear', { id }); if (r && r.cleared && known === id) known = ''; });
}
/** Takes the account's run onto this device (the device's own save goes one step back, as always). */
function adopt(theirs) {
	const old = lsGet(KEY);
	if (old) lsSet(KEY_PREV, old);
	lsSet(KEY, JSON.stringify({ v: 1, at: theirs.at, id: theirs.id, save: theirs.save, full: theirs.full }));
	if (publisher) { try { publisher.stop(); } catch (e) { /* already gone */ } publisher = null; }
	if (!load()) { if (old) lsSet(KEY, old); else lsDel(KEY); if (old && !run) load(); return false; }
	atCamp = false; training = false; ended = false; paused = false; endOverlay.hidden = true;
	pause('From your account: ' + E.place(run.state) + ', exactly where you left it.');
	goLive();
	return true;
}
/** When the page opens signed in: what the account holds, against what this device holds (runsave.js onOpen). */
function openRun() {
	if (!net || !net.isLoggedIn() || training) return Promise.resolve();
	return later(async () => {
		const r = await net.call('descent-run-get', {});
		if (!r || r.error) return;
		const theirs = cleanRun(r.run), local = run && !training && run.state.phase === 'play' ? keptRun() : null;
		known = theirs ? theirs.id : '';
		const what = onOpen(local, theirs);
		if (what === 'take') { if (atCamp || paused || !run) adopt(theirs); else accountNote = 'Your account has this run further on. Reload the page to pick it up.'; }
		else if (what === 'keep') { held = true; accountNote = 'Your account holds another run. This one stays on this device.'; if (paused && !atCamp) $('ds-pause-note').textContent = accountNote; }
		runSynced++;
		if (what === 'send') pushRun();
	});
}
/** tunnel: { start: 2 | 3, branch } for a run through one of the digger's tunnels. */
function newRun(seed, tunnel) {
	const old = lsGet(KEY);
	if (old) lsSet(KEY_PREV, old);   // the run before stays one step back
	// who plays, and who lies in this run's crypt: the first adventurer not yet at camp (crew.js)
	const sealed = [1, 2, 3].find((c) => !camp.chars.includes(c)) || 0;
	run = new Run(E.ENGINE, E.newRun(seed == null ? freshSeed() : seed, E.RULES_REV, { char: camp.char, crypt: tunnel ? 0 : sealed, ...(tunnel || {}) }));
	resumed = null; full = new Tape(); paid = false; lastReplay = null; atCamp = false; training = false;
	thisRun = runId(run.state.seed, Date.now(), Math.floor(Math.random() * 0xffffffff));
	if (known) replacing = known;   // (a new run, started on a device that was shown the account's: it takes its place)
	held = false; accountNote = '';
	save();
	goLive();
	pushRun();
}
function load() {
	const raw = lsGet(KEY);
	if (!raw) return false;
	try {
		const j = JSON.parse(raw);
		if (!j || j.v !== 1) throw new Error('a save of format ' + (j && j.v));
		const res = Run.resume(E.ENGINE, j.save);
		run = res.run;
		thisRun = typeof j.id === 'string' && j.id ? j.id : runId(run.state.seed, 0, 0);   // (a save from before runs had ids: one made from its seed, the same every time)
		full = typeof j.full === 'string' ? Tape.decode(j.full) : new Tape();
		if (full.length !== run.total) full = null;   // (a save from before replays: this run has none)
		paid = false; lastReplay = null;
		resumed = { level: run.state.level, drift: res.drift };
		if (res.drift) {   // the replay did not match the guard: a determinism bug. The run carried on from the guard.
			console.warn('[descent] resume drift', res.drift);
			try { if (window.reportErr) window.reportErr('descent resume drift at tick ' + res.drift.t, 'descent/js/main.js'); } catch (e) { /* best-effort */ }
		}
		return true;
	} catch (e) {
		console.warn('[descent] could not resume the saved run', e);
		lsSet(KEY_PREV, raw);   // keep what was there; never throw a save away
		return false;
	}
}

// ---------------------------------------------------------------- live: friends watch, and may bet
/** The training course, from camp (course.js). */
function startCourse() {
	if (publisher) { try { publisher.stop(); } catch (e) { /* already gone */ } publisher = null; }
	run = new Run(E.ENGINE, E.newCourse());
	training = true; atCamp = false; ended = false; resumed = null; full = null; paid = true; lastReplay = null;
}
/** Signed in, the run is published: its save (a keyframe + the tape since), a label, and what bets need. */
function goLive() {
	if (publisher) { try { publisher.stop(); } catch (e) { /* already gone */ } publisher = null; }
	if (!net || !net.isLoggedIn()) return;
	publisher = net.startPublisher(() => ({ v: 1, s: run.save() }), () => E.label(run.state).slice(0, 48), {
		bet: () => ({ run: String(run.state.seed), prog: E.progress(run.state), res: run.state.phase === 'won' ? 'win' : run.state.phase === 'dead' ? 'lose' : null }),
	});
}
import('./net.js').then((m) => { net = m; if (run && run.state.phase === 'play') goLive(); syncCamp(); openRun(); }).catch(() => { /* no account pieces here (a bare test server): the game plays on */ });

// ---------------------------------------------------------------- input: one mask a tick
const ACTION_BUTTON = { up: 'up', down: 'down', left: 'left', right: 'right', confirm: 'jump', cancel: 'swing', secondary: 'bomb', context: 'rope', prev: 'run', next: 'door' };
const touch = new Set();   // buttons held on the touch controls
const latch = new Set();   // buttons pressed since the last tick: a tap shorter than a tick (1/60 s) still counts once
let source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
const inp = startInput({
	pad: true,
	onAction(action, info) {
		source = info && info.source === 'pad' ? 'pad' : 'keys';
		if (ended) return endAction(action);
		if (paused) return menuAction(action);
		if (action === 'menu') { pause(); return true; }
		if (!(action in ACTION_BUTTON)) return false;
		if (!(info && info.repeat)) latch.add(ACTION_BUTTON[action]);
		return true;
	},
});
window.__descentInput = inp;
function mask() {
	const held = {};
	for (const a of Object.keys(ACTION_BUTTON)) if (inp.held(a)) held[ACTION_BUTTON[a]] = true;
	for (const b of touch) held[b] = true;
	for (const b of latch) held[b] = true;
	latch.clear();
	return E.B.pack(held);
}

const STOP_KEY = 'magepunk_descent_hitstop_v1', blows = new Blows();
let hitStop = lsGet(STOP_KEY) !== '0', hold = 0, stops = 0;   // hold: frames the picture still waits (feel.js)
function tick(m) {
	if (full && run.state.phase === 'play') full.push(m);
	blows.mark(run.state);
	run.tick(m);
	if (hitStop && blows.landed(run.state)) { hold = FEEL.HIT_STOP; stops++; }
	if (run.total % 20 === 0 || run.state.phase !== 'play') learn();
	if (run.state.t === 0 && run.state.phase === 'play') { run.keyframe(); save(); pushRun(); }   // a level began: a new keyframe
	else if (run.total % SAVE_EVERY === 0 || run.state.phase !== 'play') save();
	if (run.total % SYNC_EVERY === 0) pushRun();
}

// ---------------------------------------------------------------- pause
const overlay = $('ds-pause'), mainCol = $('ds-pause-main'), help = $('ds-help');
let focus = 0;
const codexBox = $('ds-codex');
const menuButtons = () => [...(!codexBox.hidden ? codexBox : !$('ds-list').hidden ? $('ds-list') : help.hidden ? mainCol : help).querySelectorAll('button:not([hidden]), a.bal-btn')];
function setFocus(i) { const b = menuButtons(); focus = (i + b.length) % b.length; for (const x of overlay.querySelectorAll('.ds-focus')) x.classList.remove('ds-focus'); b.forEach((x, k) => x.classList.toggle('ds-focus', k === focus)); }
function pause(note) {
	if (paused || ended || !run) return;
	paused = true; touch.clear(); latch.clear(); save(); pushRun();
	$('ds-pause-title').textContent = note ? 'Welcome back' : 'Paused';
	$('ds-pause-note').textContent = note || accountNote || '';
	showMain();
	overlay.hidden = false; setFocus(0);
}
/** The menu's first page, as the pause menu or as the camp's. */
function showMain() {
	help.hidden = true; $('ds-list').hidden = true; codexBox.hidden = true; mainCol.hidden = false;
	$('ds-resume').hidden = atCamp; $('ds-to-camp').hidden = atCamp;
	const n = $('ds-new'); n.textContent = atCamp ? 'Start a run' : 'New run'; n.classList.toggle('bal-green', atCamp); n.classList.toggle('bal-red', !atCamp);
	if (atCamp) mainCol.prepend(n); else mainCol.insertBefore(n, $('ds-to-camp'));   // at camp, starting a run comes first
	$('ds-dig-btn').hidden = !atCamp; $('ds-board-btn').hidden = !atCamp; $('ds-train-btn').hidden = !atCamp;
	const who = $('ds-char-btn'); who.hidden = !atCamp; who.textContent = 'Playing: ' + CREW[camp.char].name;
	const c = counts(camp.seen).all; $('ds-codex-btn').textContent = 'Codex · ' + c[0] + ' of ' + c[1];
}
/** Between runs: no run, and the camp's menu. */
function toCamp() {
	if (publisher) { try { publisher.stop(); } catch (e) { /* already gone */ } publisher = null; }
	run = null; atCamp = true; training = false; paused = true; $('ds-hint').hidden = true; $('ds-hint').textContent = ''; ended = false; endOverlay.hidden = true; touch.clear(); latch.clear();
	$('ds-pause-title').textContent = 'Camp';
	$('ds-pause-note').textContent = camp.runs ? camp.runs + (camp.runs === 1 ? ' run' : ' runs') + ' · ' + camp.wins + (camp.wins === 1 ? ' win' : ' wins') + ' · best ' + camp.best.gold.toLocaleString('en') + ' gold' : 'New levels every run, and one life.';
	showMain(); overlay.hidden = false; setFocus(0);
	R.clear();
}
function resume() { if (!paused || !run) return; paused = false; overlay.hidden = true; acc = 0; last = performance.now(); }
function menuAction(action) {
	if (!codexBox.hidden && codexGroup && (action === 'up' || action === 'down')) { overlay.querySelector('.ds-panel').scrollBy(0, action === 'up' ? -80 : 80); return true; }   // a page of the Codex: one button, so the stick scrolls
	if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'confirm') { const b = menuButtons()[focus]; if (b) b.click(); return true; }
	if (action === 'cancel' || action === 'menu') { if (!codexBox.hidden) $('ds-codex-back').click(); else if (!help.hidden) $('ds-help-back').click(); else if (!$('ds-list').hidden) $('ds-list-back').click(); else if (!atCamp) { sfx.play('cancel'); resume(); } return true; }
	return true;
}
$('ds-resume').addEventListener('click', resume);
$('ds-how').addEventListener('click', () => { help.hidden = false; mainCol.hidden = true; setFocus(0); });
const listBox = $('ds-list');
$('ds-replays').addEventListener('click', () => {
	const rows = $('ds-list-rows'); rows.textContent = '';
	const all = listReplays();
	if (!all.length) rows.append(Object.assign(document.createElement('p'), { className: 'ds-note', textContent: 'No runs yet. A run is kept here when it ends.' }));
	for (const r of all.slice(0, 8)) {
		const a = document.createElement('a'); a.className = 'bal-btn bal-blue'; a.href = '/descent/?replay=' + r.p;
		a.textContent = (r.won ? 'Won' : 'Level ' + r.level) + ' · ' + (r.gold || 0).toLocaleString('en') + ' gold · ' + new Date(r.when).toLocaleDateString();
		rows.append(a);
	}
	listBack = 'ds-replays'; listBox.hidden = false; mainCol.hidden = true; setFocus(0);
});
let listBack = 'ds-replays';
const backTo = (id) => { showMain(); setFocus(Math.max(0, menuButtons().indexOf($(id)))); };
$('ds-list-back').addEventListener('click', () => backTo(listBack));
// who to play: the adventurers at camp, and how many are still sealed away
// the boards: the best run of each player, full runs and tunnel runs apart (server/mp.mjs run-score 'descent')
let boardMode = 'descent';
async function showBoard(mode) {
	boardMode = mode;
	const rows = $('ds-list-rows'); rows.textContent = '';
	const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
	const tab = (m, label) => { const b = el('button', 'bal-btn ' + (m === mode ? 'bal-green' : 'bal-blue'), label); b.dataset.board = m; b.addEventListener('click', () => showBoard(m)); rows.append(b); };
	tab('descent', 'Full runs'); tab('descent_tunnel', 'Tunnel runs');
	const box = el('div', 'ds-board', ''); rows.append(box);
	listBack = 'ds-board-btn'; listBox.hidden = false; mainCol.hidden = true; setFocus(mode === 'descent' ? 0 : 1);
	const mine = mode === 'descent' ? camp.best.gold : camp.best.short;
	if (!net || !net.isLoggedIn()) { box.append(el('p', 'ds-note', 'Sign in to see the board and to be on it.'), el('p', 'ds-note', 'Your best on this device: ' + mine.toLocaleString('en') + ' gold.')); return; }
	box.append(el('p', 'ds-note', 'Loading…'));
	let r = null;
	try { r = await net.call('run-leaderboard', { mode }); } catch (e) { r = null; }
	if (boardMode !== mode || listBox.hidden || listBack !== 'ds-board-btn') return;   // (looked away meanwhile)
	box.textContent = '';
	if (!r || !Array.isArray(r.top)) { box.append(el('p', 'ds-note', 'The board can not be reached right now.')); return; }
	if (!r.top.length) box.append(el('p', 'ds-note', 'No one is on this board yet.'));
	const me = net.myName();
	r.top.slice(0, 10).forEach((e, i) => {
		const row = el('div', 'ds-entry ds-board-row' + (e.name === me ? ' ds-board-me' : ''), '');
		row.append(el('div', 'ds-entry-name', (i + 1) + '. ' + e.name + ' · ' + Number(e.gold || 0).toLocaleString('en') + ' gold'), el('div', 'ds-entry-text', (e.won ? 'Beat ' + E.BOSS_NAME.replace(/^The /, 'the ') : 'Reached level ' + e.level) + ' as ' + (CREW[e.who] || CREW[0]).name.replace(/^The /, 'the ')));
		box.append(row);
	});
	if (r.you && r.you.rank) box.append(el('p', 'ds-note', 'You are number ' + r.you.rank + ' with ' + Number(r.you.gold || 0).toLocaleString('en') + ' gold.'));
	else if (r.you) box.append(el('p', 'ds-note', 'Your best: ' + Number(r.you.gold || 0).toLocaleString('en') + ' gold.'));
	else box.append(el('p', 'ds-note', 'Finish a run to be on it.'));
}
$('ds-board-btn').addEventListener('click', () => showBoard('descent'));
$('ds-train-btn').addEventListener('click', () => { startCourse(); paused = true; resume(); });
// the digger: what the next tunnel still needs, and the tunnels that are open
$('ds-dig-btn').addEventListener('click', () => {
	const rows = $('ds-list-rows'); rows.textContent = '';
	const note = (t) => rows.append(Object.assign(document.createElement('p'), { className: 'ds-note', textContent: t }));
	const go = (label, cls, tunnel) => { const b = Object.assign(document.createElement('button'), { className: 'bal-btn ' + cls, textContent: label }); b.dataset.tunnel = tunnel.start + tunnel.branch; b.addEventListener('click', () => { newRun(null, tunnel); paused = true; resume(); }); rows.append(b); };
	if (!camp.seen.digger) { camp.seen.digger = 1; keepCamp(); }
	const open = camp.dig.open, next = digNext(camp);
	if (open & 1) { go('Tunnel to the Drowned Cisterns', 'bal-blue', { start: 2, branch: 'cisterns' }); go('Tunnel to the Ember Forge', 'bal-orange', { start: 2, branch: 'forge' }); }
	if (open & 2) go('Tunnel to the Vaults', 'bal-green', { start: 3, branch: 'cisterns' });
	if (open) note('A tunnel run starts there with 4 hearts, ' + E.SHORT.BOMBS + ' bombs and ' + E.SHORT.ROPES + ' ropes. It pays half stars, and has its own best' + (camp.best.short ? ' (' + camp.best.short.toLocaleString('en') + ' gold).' : '.'));
	if (next) {
		const where = next.n === 1 ? 'the second area' : 'the Vaults';
		note('"I can dig you a tunnel to ' + where + '. Two things."');
		note('Gold: ' + next.gold.toLocaleString('en') + ' of ' + next.cost.toLocaleString('en') + '. The gold of every run you end goes into the fund.');
		note('A pot from above, unbroken, carried down into ' + where + ': ' + (next.pot ? 'done.' : 'not yet.'));
	} else note('"That is as deep as I dig."');
	listBack = 'ds-dig-btn'; listBox.hidden = false; mainCol.hidden = true; setFocus(0);
});
$('ds-char-btn').addEventListener('click', () => {
	const rows = $('ds-list-rows'); rows.textContent = '';
	CREW.forEach((c, i) => {
		const here = camp.chars.includes(i), b = Object.assign(document.createElement('button'), { className: 'bal-btn ' + (here ? (i === camp.char ? 'bal-green' : 'bal-blue') : 'bal-back'), textContent: here ? c.name + (i === camp.char ? ' · playing' : '') : '??? · sealed in a crypt, somewhere in the Rootworks' });
		b.dataset.char = String(i);
		b.addEventListener('click', () => { if (!here) { sfx.play('cancel'); return; } camp.char = i; keepCamp(); syncCamp(); backTo('ds-char-btn'); });
		rows.append(b);
	});
	rows.append(Object.assign(document.createElement('p'), { className: 'ds-note', textContent: 'They all play the same. Only the look differs.' }));
	listBack = 'ds-char-btn'; listBox.hidden = false; mainCol.hidden = true; setFocus(camp.char);
});
const stopBtn = $('ds-stop-btn'), stopLabel = () => { stopBtn.textContent = 'Hit-stop: ' + (hitStop ? 'On' : 'Off'); };
stopBtn.addEventListener('click', () => { hitStop = !hitStop; hold = 0; lsSet(STOP_KEY, hitStop ? '1' : '0'); stopLabel(); });
stopLabel();
$('ds-help-back').addEventListener('click', () => backTo('ds-how'));

// ---------------------------------------------------------------- the Codex
let codexGroup = '';
/** Looks at the run (about 3 times a second) and writes down what is new. */
function learn() {
	if (!run) return;
	const fresh = observe(run.state, camp.seen);
	if (!fresh.length) return;
	keepCamp();
	const t = $('ds-toast'); t.textContent = 'Codex: ' + fresh.map((id) => BY_ID[id].name).join(', '); t.hidden = false;
	clearTimeout(learn.timer); learn.timer = setTimeout(() => { t.hidden = true; }, 2600);
}
function showCodex(group) {
	codexGroup = group || '';
	const rows = $('ds-codex-rows'), c = counts(camp.seen); rows.textContent = '';
	const el = (tag, cls, text) => Object.assign(document.createElement(tag), { className: cls, textContent: text });
	if (!codexGroup) {
		$('ds-codex-title').textContent = 'Codex · ' + c.all[0] + ' of ' + c.all[1];
		for (const [g, name] of GROUPS) { const b = el('button', 'bal-btn bal-blue', name + ' · ' + c[g][0] + ' of ' + c[g][1]); b.dataset.group = g; b.addEventListener('click', () => showCodex(g)); rows.append(b); }
	} else {
		$('ds-codex-title').textContent = GROUPS.find((g) => g[0] === codexGroup)[1] + ' · ' + c[codexGroup][0] + ' of ' + c[codexGroup][1];
		for (const e of ENTRIES) if (e.group === codexGroup) {
			const known = !!camp.seen[e.id], row = el('div', 'ds-entry' + (known ? '' : ' ds-unknown'), '');
			row.append(el('div', 'ds-entry-name', known ? e.name : '???'), el('div', 'ds-entry-text', known ? e.text : 'Not met yet.'));
			rows.append(row);
		}
	}
	mainCol.hidden = true; codexBox.hidden = false; overlay.querySelector('.ds-panel').scrollTop = 0; setFocus(0);
}
$('ds-codex-btn').addEventListener('click', () => showCodex(''));
$('ds-codex-back').addEventListener('click', () => { if (codexGroup) { const g = codexGroup; showCodex(''); setFocus(Math.max(0, GROUPS.findIndex((x) => x[0] === g))); } else backTo('ds-codex-btn'); });
let sureCamp = false;
$('ds-to-camp').addEventListener('click', () => {
	const b = $('ds-to-camp');
	if (!sureCamp && run && run.state.phase === 'play' && !training) { sureCamp = true; b.textContent = 'Leave this run? Press again'; return; }
	sureCamp = false; b.textContent = 'Back to camp';
	if (run && run.state.phase === 'play') { settle(true); lsDel(KEY); }   // abandoned: it pays what it had banked at its last exit
	toCamp();
});
let sure = false;
$('ds-new').addEventListener('click', () => {
	const b = $('ds-new');
	if (!sure && run && run.state.phase === 'play' && !training) { sure = true; b.textContent = 'Leave this run? Press again'; return; }
	sure = false; b.textContent = 'New run';
	if (run && run.state.phase === 'play') settle(true);   // abandoned: it pays what it had banked at its last exit
	newRun(); paused = true; resume();
});
// (a click anywhere else takes the question back. By what was clicked, not by focus: a button is not focused by a click everywhere)
overlay.addEventListener('click', (e) => {
	const on = (id) => e.target && e.target.closest && e.target.closest(id);
	if (!on('#ds-new') && sure) { sure = false; $('ds-new').textContent = 'New run'; }
	if (!on('#ds-to-camp') && sureCamp) { sureCamp = false; $('ds-to-camp').textContent = 'Back to camp'; }
}, true);
sfx.wire(overlay);
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } });
addEventListener('pagehide', save);
addEventListener('mp-switcher-open', () => pause());
// leaving loses nothing (the run resumes on the same tick), but the switcher still asks (plan section 10)
window.mpLeaveGuard = () => (run && run.state.phase === 'play' && !training ? { state: 'confirm', message: 'Your run is saved at this exact moment.', beforeLeave: async () => save() } : { state: 'safe' });

// ---------------------------------------------------------------- the end of a run
const endOverlay = $('ds-end');
let ended = false, freed = 0, dug = [];   // dug: the tunnels this run's gold opened   // freed: who this run brought out of a crypt (0: no one new)
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
/** A run is over (finished, or abandoned for a new one): pay its stars once, keep its replay, tell the watchers. */
function settle(abandoned) {
	const s = run.state;
	if (paid) return 0;
	paid = true;
	if (!training) clearRun(thisRun);   // (over: the account no longer holds it)
	let n = abandoned ? E.starsBanked(s) : E.stars(s);
	freed = 0;
	if (s.rescued && !camp.chars.includes(s.rescued)) { freed = s.rescued; camp.chars.push(freed); n += CW.STARS; }   // out of the crypt and to an exit: they wait at camp now
	if (n > 0) Stars.earn(n);
	dug = digWith(camp, { gold: abandoned ? s.bank.gold : s.p.gold, brought: s.brought });
	learn(); countRun(camp, { won: s.phase === 'won', gold: s.p.gold, level: s.level, short: !!s.start }); keepCamp(); syncCamp();
	if (net && net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).catch(() => {});
	// the boards (signed in): a full run and a tunnel run rank apart. An abandoned run is not a score.
	if (net && net.isLoggedIn() && !abandoned) net.call('run-score', { mode: s.start ? 'descent_tunnel' : 'descent', gold: s.p.gold, level: s.level, won: s.phase === 'won', who: s.char }).catch(() => {});
	lastReplay = full && full.length ? keepReplay(s.seed, full, { level: s.level, won: s.phase === 'won', gold: s.p.gold, ticks: s.total, text: abandoned ? 'Abandoned.' : s.phase === 'won' ? E.BOSS_NAME + ' beaten.' : (s.death && s.death.text) || '' }, s.rev, { char: s.char, crypt: s.crypt, start: s.start, branch: s.branch }) : null;
	if (publisher) { const p = publisher; publisher = null; const shown = !/^local-/.test(String(lastReplay)) ? lastReplay : null; setTimeout(() => p.finish({ won: s.phase === 'won', replay: shown }).catch(() => {}), 600); }
	return n;
}
function showEnd() {
	const s = run.state;
	ended = true; touch.clear(); latch.clear();
	const earned = settle(false);
	save();   // (a finished run has nothing to resume: this clears it)
	$('ds-end-title').textContent = s.phase === 'won' ? E.BOSS_NAME + ' is beaten' : 'You died';
	$('ds-end-recap').textContent = s.phase === 'won' ? 'You climbed out of the Rootworks alive.' : (s.death && s.death.text) || '';
	$('ds-end-level').textContent = E.place(s);
	$('ds-end-time').textContent = clock(s.total);
	$('ds-end-gold').textContent = s.p.gold.toLocaleString('en');
	$('ds-end-stars').textContent = '★ ' + earned;
	$('ds-end-freed').hidden = !freed; $('ds-end-freed').textContent = freed ? CREW[freed].name + ' waits at camp now. ★ ' + CW.STARS + ' of these are for that.' : '';
	const tunnelTo = (n) => (n === 1 ? 'the second area' : 'the Vaults');
	$('ds-end-dig').textContent = (s.start ? 'A tunnel run pays half stars. ' : '') + (dug.length ? 'The digger has opened a tunnel to ' + dug.map(tunnelTo).join(' and to ') + '.' : '');
	$('ds-end-dig').hidden = !$('ds-end-dig').textContent;
	$('ds-end-wallet').textContent = '★ ' + Stars.stars().toLocaleString('en') + ' in your star wallet';
	const watch = $('ds-end-watch'), moment = $('ds-end-moment');
	watch.hidden = !lastReplay; moment.hidden = !lastReplay || s.phase !== 'dead';
	if (lastReplay) { watch.href = '/descent/?replay=' + lastReplay; moment.href = '/descent/?replay=' + lastReplay + '&t=' + Math.max(0, s.total - 240); }   // 4 s before the end
	endOverlay.hidden = false; endFocus(0);
	sfx.play(s.phase === 'won' ? 'chips1' : 'cancel');
}
$('ds-again').addEventListener('click', () => { endOverlay.hidden = true; ended = false; newRun(); paused = true; resume(); });
$('ds-end-camp').addEventListener('click', toCamp);
// the end panel by keys and controller: New run, Camp, and the replay links
let endAt = 0;
const endButtons = () => [...endOverlay.querySelectorAll('button, a.bal-btn:not([hidden])')];
function endFocus(i) { const b = endButtons(); endAt = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('ds-focus', k === endAt)); }
function endAction(action) {
	if (action === 'up' || action === 'left') { endFocus(endAt - 1); sfx.play('button', 1.2, 0.5); }
	else if (action === 'down' || action === 'right') { endFocus(endAt + 1); sfx.play('button', 1.2, 0.5); }
	else if (action === 'confirm') { const b = endButtons()[endAt]; if (b) b.click(); }
	else if (action === 'menu') $('ds-again').click();
	return true;
}
sfx.wire(endOverlay);

// ---------------------------------------------------------------- touch controls
function touchOn() { document.body.classList.add('ds-touch-on'); fit(); }
if (matchMedia('(pointer: coarse)').matches) touchOn();
addEventListener('touchstart', () => { source = 'touch'; touchOn(); }, { passive: true });
for (const b of document.querySelectorAll('.ds-tb[data-b]')) {
	const name = b.dataset.b;
	const down = (e) => { e.preventDefault(); source = 'touch'; if (!paused) { touch.add(name); latch.add(name); } b.classList.add('ds-down'); };
	const up = (e) => { e.preventDefault(); touch.delete(name); b.classList.remove('ds-down'); };
	b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
}
$('ds-menu-btn').addEventListener('click', () => { sfx.play('button'); if (paused) resume(); else pause(); });
{
	// the thumb pad: where the thumb is from the middle picks up to two directions; a double tap toggles Run
	const stick = $('ds-stick'), nub = $('ds-nub');
	let id = null, lastTap = 0, lastDir = '';
	const set = (e) => {
		const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), dead = r.width * 0.16;
		for (const d of ['left', 'right', 'up', 'down']) touch.delete(d);
		if (paused) return '';
		// sideways is easy to hold; up and down want a clearer push, so running does not look or crawl by accident
		if (dx < -dead) touch.add('left'); else if (dx > dead) touch.add('right');
		if (dy < -dead * 1.9) touch.add('up'); else if (dy > dead * 1.9) touch.add('down');
		const m = Math.hypot(dx, dy) || 1, lim = r.width * 0.3, k = Math.min(1, lim / m);
		nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
		return Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
	};
	stick.addEventListener('pointerdown', (e) => {
		e.preventDefault(); source = 'touch'; id = e.pointerId; try { stick.setPointerCapture(id); } catch (err) { /* older browsers */ }
		const dir = set(e), now = performance.now();
		if (dir && dir === lastDir && now - lastTap < 300 && (dir === 'left' || dir === 'right')) { touch.add('run'); setTimeout(() => touch.delete('run'), 60); }
		lastTap = now; lastDir = dir;
	});
	stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
	const end = (e) => { if (e.pointerId !== id) return; id = null; for (const d of ['left', 'right', 'up', 'down']) touch.delete(d); nub.style.transform = ''; };
	stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}

// ---------------------------------------------------------------- the loop
function fit() {
	const upright = innerHeight > innerWidth && document.body.classList.contains('ds-touch-on');
	R.resize(innerWidth, upright ? Math.floor(innerHeight * 0.5) : innerHeight, devicePixelRatio || 1);
}
addEventListener('resize', fit);
function promptText() {
	const at = E.doorAt(run.state);
	$('ds-buttons').querySelector('[data-b="door"]').hidden = !at;
	if (run.state.lock > 0) return '';
	if (!at) {   // something to pick up at your feet (and empty hands)?
		const s = run.state;
		if (s.p.hold || s.p.mode === 'stun' || !thingToPick(s)) return '';
		return (source === 'touch' ? 'Down + Swing' : source === 'pad' ? 'Down + B' : keyLabel('down').split('/')[0] + ' + ' + keyLabel('cancel')) + '  Pick up';
	}
	const s = run.state, gold = (n) => n.toLocaleString('en') + ' gold';
	const what = at.kind === 'exit' ? (at.to === 'archive' ? 'Open the sealed door' : at.to ? 'Go down to ' + E.AREAS[at.to].name.replace(/^The /, 'the ') : 'Go deeper')
		: at.kind === 'sealed' ? 'Sealed'
		: at.kind === 'buy' ? (s.p.gold >= at.th.price ? 'Buy ' + TD.ITEMS[at.th.it].name + ' · ' + gold(at.th.price) : TD.ITEMS[at.th.it].name + ' cost ' + gold(at.th.price))
		: at.kind === 'chest' ? 'Open' : at.kind === 'crypt' ? 'Open the crypt' : at.kind === 'ride' ? 'Ride' : at.kind === 'off' ? 'Get off'
		: s.layer ? 'Step back out' : at.door && at.door.kind === 'stall' ? 'Step behind (a stall)' : 'Step behind';
	return (source === 'touch' ? '🚪' : source === 'pad' ? 'R' : keyLabel('next')) + '  ' + what;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // no screen shake
let acc = 0, last = performance.now();
function frame(now) {
	const dt = Math.min(250, now - last); last = now;
	if (!run) { requestAnimationFrame(frame); return; }   // at camp
	if (training && run.state.phase !== 'play') {   // the course: dying starts it again; the way out leads back to camp
		if (run.state.phase === 'dead') { startCourse(); paused = true; resume(); }
		else { toCamp(); $('ds-pause-note').textContent = 'The course is done. The cave is not so kind.'; requestAnimationFrame(frame); return; }
	}
	if (!ended && run.state.phase !== 'play') showEnd();
	if (!paused && !ended) {
		acc += dt;
		let n = 0;
		while (acc >= TICK_MS && n < 5) { if (hold > 0) hold--; else tick(mask()); acc -= TICK_MS; n++; }   // (a blow just landed: the picture holds)
		if (n === 5) acc = 0;   // fell behind (a tab coming back): do not sprint to catch up
	}
	R.draw(run.state, { time: now, prompt: paused || ended || run.state.confirm ? '' : promptText(), calm, yes: source === 'touch' ? 'Jump' : source === 'pad' ? 'A' : keyLabel('confirm'), no: source === 'touch' ? 'Swing' : source === 'pad' ? 'B' : keyLabel('cancel') });
	const hint = $('ds-hint'), line = training && !paused ? hintAt(Math.floor(run.state.p.x / 256 / 16)) : '';
	if (hint.textContent !== line) { hint.textContent = line; hint.hidden = !line; }
	requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot
const seedParam = params.get('seed');
if (seedParam != null && /^\d+$/.test(seedParam)) newRun(Number(seedParam) >>> 0);
else if (load()) pause('You left in ' + E.place(run.state) + '. Your run is exactly where it was.');
else toCamp();
fit();
loadFont();
window.__descent = {
	E, syncCamp, campSynced: () => campSynced, openRun, pushRun, runSynced: () => runSynced, runAccount: () => ({ id: thisRun, known, held, replacing, note: accountNote }), idle: () => runQueue, digNext: () => digNext(camp), training: () => training, state: () => (run ? run.state : null), run: () => run, atCamp: () => atCamp, toCamp, camp: () => camp, learn, paused: () => paused, ended: () => ended, resumed: () => resumed, pause, resume, save, newRun,
	hash: () => hashJSON(E.snapshot(run.state)), mask, scale: () => R.scale(), source: () => source, prompt: () => (run ? promptText() : ''),
	wallet: () => Stars.stars(), replays: () => listReplays(), lastReplay: () => lastReplay, live: () => !!publisher, mode: 'play', tape: () => full,
	/** Steps n ticks holding these buttons (a test's clock; the page's own loop should be paused). */
	tick(n, keys) { const m = E.B.pack(Object.fromEntries(String(keys || '').split(' ').filter(Boolean).map((b) => [b, true]))); for (let i = 0; i < n; i++) tick(m); },
	KEY, KEY_PREV, hitStop: () => ({ on: hitStop, hold, stops }),
};
requestAnimationFrame(frame);
