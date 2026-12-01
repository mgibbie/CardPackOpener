// flatlands/js/main.js — Flatlands' page: the loop, the ways to play, pause, and resume at the exact moment.
// (Plans/FLATLANDS_PLAN.md sections 8 and 11. The rules are engine.js; this file only feeds it input words and draws it.)
//
//   keyboard          site/input.js (the house map: Z or Space jump, X use, Q / E hotbar, Enter pause); 1 .. 0 pick a slot
//   mouse             the cursor is the mouse; the left button uses; the wheel turns the hotbar
//   controller        the left stick moves, A jumps, B or the right trigger uses, L / R turn the hotbar; the right stick
//                     aims the cursor
//   the pack          V / Y / the bag button opens it (packui.js); a chest opened in the world opens it too. While it
//                     is open the world goes on, the body stands, and what is done there goes in as action words
//   touch             a thumb pad and Jump / Use buttons; a finger on the view uses the thing in hand there; a tap on
//                     the hotbar picks a slot
//   the cursor        from the mouse, the right stick or a finger; otherwise the smart cursor (aim.js)
//   one tick          the buttons held + the cursor -> one input word -> Run.tick (site/plat/tape.js): recorded, stepped
//   saving            the tape about once a second and on leaving; a new keyframe every 30 s. On load the tape is
//                     replayed with no drawing and the game opens PAUSED on the same tick.
//
// Test hook: window.__flatlands (state(), paused(), tick(n, names, at), save(), hash(), newWorld(seed) ...).
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { Run, hashJSON } from '/site/plat/tape.js';
import { freshSeed } from '/site/plat/rng.js';
import * as E from './engine.js';
import { smartAim } from './aim.js';
import { makeRenderer } from './draw.js';
import { makePackUI } from './packui.js';
import * as Stars from '/site/stars.js';
import { makeRecorder, keepReplay, SESSION_TICKS } from './replay.js';

const KEY = 'magepunk_flatlands_v1', KEY_PREV = 'magepunk_flatlands_prev_v1';
const TICK_MS = 1000 / 60, SAVE_EVERY = 60, KEY_EVERY = 1800;
const $ = (id) => document.getElementById(id);
const canvas = $('fl-canvas'), R = makeRenderer(canvas);
const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------- the game, and its save
let run = null, paused = false, resumed = null;   // resumed: { drift } when this page load picked a game back up
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };

function save() { if (run) { lsSet(KEY, JSON.stringify({ v: 1, at: Date.now(), save: run.save() })); payMarks(); } }
function newWorld(seed, opts) {
	const old = lsGet(KEY);
	if (old) lsSet(KEY_PREV, old);   // the world before stays one step back: nothing is thrown away
	run = new Run(E.ENGINE, E.newGame(seed == null ? freshSeed() : seed, opts));
	resumed = null;
	save();
	recStart(); goLive();
}
function load() {
	const raw = lsGet(KEY);
	if (!raw) return false;
	try {
		const j = JSON.parse(raw);
		if (!j || j.v !== 1) throw new Error('a save of format ' + (j && j.v));
		const res = Run.resume(E.ENGINE, j.save);
		run = res.run;
		resumed = { drift: res.drift };
		recStart();
		if (res.drift) {   // the replay did not match the guard: a determinism bug. The game carried on from the guard.
			console.warn('[flatlands] resume drift', res.drift);
			try { if (window.reportErr) window.reportErr('flatlands resume drift at tick ' + res.drift.t, 'flatlands/js/main.js'); } catch (e) { /* best-effort */ }
		}
		return true;
	} catch (e) {
		console.warn('[flatlands] could not resume the saved world', e);
		lsSet(KEY_PREV, raw);   // keep what was there; never throw a save away
		return false;
	}
}

// ---------------------------------------------------------------- stars: a milestone pays once per account (marks.js)
// A guest's are kept on the device; a signed-in player's on the account too (flatlands-marks), and only what the
// account did not have yet is paid. Nothing is paid until it is known which of the two you are.
const PAID_KEY = 'magepunk_flatlands_marks_v1';
let net = null, netTried = false, paying = false, markCount = -1;
const paidMarks = () => { try { const j = JSON.parse(lsGet(PAID_KEY) || '[]'); return Array.isArray(j) ? j.filter((k) => E.MARKS[k]) : []; } catch (e) { return []; } };
function toast(text) {
	const el = $('fl-toast'); if (!el) return;
	el.textContent = text; el.hidden = false; el.classList.remove('fl-toast-in'); void el.offsetWidth; el.classList.add('fl-toast-in');
	clearTimeout(toast.t); toast.t = setTimeout(() => { el.hidden = true; }, 5000);
}
async function payMarks() {
	if (paying || !run || !netTried) return;
	const have = paidMarks(), due = Object.keys(run.state.marks).filter((k) => E.MARKS[k] && !have.includes(k));
	if (!due.length) return;
	paying = true;
	try {
		let pay = due, all = [...have, ...due];
		const account = !!(net && net.isLoggedIn());
		if (account) {
			const r = await net.call('flatlands-marks', { marks: all });
			if (!r || !r.ok || !Array.isArray(r.added)) return;   // (not now: it is asked again at the next save)
			pay = due.filter((k) => r.added.includes(k)); all = [...new Set([...all, ...r.marks])];
		}
		lsSet(PAID_KEY, JSON.stringify(all.sort()));
		const n = pay.reduce((sum, k) => sum + E.MARKS[k].stars, 0);
		if (n > 0) {
			Stars.earn(n); sfx.coin();
			toast('★ +' + n + ' stars — ' + pay.map((k) => E.MARKS[k].name).join(', '));
			if (account) Stars.sync((a, b) => net.call(a, b)).catch(() => {});
		}
		showWallet();
	} catch (e) { /* the network: asked again at the next save */ } finally { paying = false; }
}
function showWallet() { const el = $('fl-wallet'); if (el) el.textContent = '★ ' + Stars.stars() + ' stars'; }
import('./net.js').then((m) => { net = m; goLive(); }).catch(() => {}).then(() => { netTried = true; payMarks(); });

// ---------------------------------------------------------------- replays (replay.js): the session, and each fight with the Hart
// The session's recording holds the last 15 to 30 minutes: a second one starts at 15 and takes over at 30.
let session = null, nextSession = null, fight = null, lastReplay = '';
function recStart() { session = run ? makeRecorder(E, run.state, 'session') : null; nextSession = null; fight = null; }
function recBefore(w) {   // (before the tick: the word belongs to every recording that has begun)
	if (session) session.tape.push(w);
	if (nextSession) nextSession.tape.push(w);
	if (fight) fight.rec.tape.push(w);
}
function recAfter() {
	const s = run.state, hart = E.hartOf(s);
	if (session && session.tape.length >= SESSION_TICKS / 2 && !nextSession) nextSession = makeRecorder(E, s, 'session');
	if (session && session.tape.length >= SESSION_TICKS) { session = nextSession; nextSession = null; }
	if (hart && !fight) fight = { rec: makeRecorder(E, s, 'hart'), id: 'h' + s.seed + '-' + s.t, beaten: s.beaten.hart || 0, tail: -1, res: null, prog: 0 };
	if (!fight) return;
	if (hart) fight.prog = Math.floor((E.HART.HP - Math.max(0, hart.hp)) * 10 / E.HART.HP);
	else if (fight.tail < 0) { fight.tail = 150; fight.res = (s.beaten.hart || 0) > fight.beaten ? 'win' : 'lose'; if (fight.res === 'win') fight.prog = 10; }   // (it is over: two and a half seconds more are kept)
	else if (--fight.tail === 0) {
		lastReplay = keepReplay(fight.rec, { won: fight.res === 'win', text: fight.res === 'win' ? 'the Bramble Hart, beaten' : 'the Bramble Hart' }) || lastReplay;
		if (lastReplay) toast('The fight is kept as a replay (in the pause menu).');
		lastFight = { id: fight.id, prog: fight.prog, res: fight.res, at: performance.now() }; fight = null; showReplayLink();
	}
}
function showReplayLink() { const a = $('fl-last'); if (a) { a.hidden = !lastReplay; a.href = '/flatlands/?replay=' + lastReplay; } }

// ---------------------------------------------------------------- live: friends watch, and bet on a fight with the Hart
// The view is the run's keyframe and the tape since it: a watcher runs the same rules on it (watch.js). A market opens
// on each fight with the Hart: prog is its lost health in tenths (bets close at 2, server/bets.mjs MARK), and it is
// won when the Hart is beaten, lost when you fall or it leaves.
let publisher = null, lastFight = null;
const liveLabel = () => (E.place(run.state) + (E.hartOf(run.state) ? ' · the Bramble Hart' : '')).slice(0, 48);
function betReport() {
	const f = fight || (lastFight && performance.now() - lastFight.at < 90000 ? lastFight : null);   // (a result is told for a while after: the server must hear it)
	return f ? { run: f.id, prog: f.prog, res: f.res || null } : null;
}
function goLive() {
	if (publisher) { publisher.stop(); publisher = null; }
	if (!net || !net.isLoggedIn() || !run) return;
	publisher = net.startPublisher(() => ({ v: 1, s: { key: run.key, tape: run.tape.encode(), t: run.t } }), liveLabel, { bet: betReport });
}
addEventListener('pagehide', () => { if (publisher) { const p = publisher; publisher = null; p.finish({ won: false, replay: null }).catch(() => {}); } });

// ---------------------------------------------------------------- input: one word a tick
const ACTION_BUTTON = { up: 'up', down: 'down', left: 'left', right: 'right', confirm: 'jump', cancel: 'use', secondary: 'hook', prev: 'prev', next: 'next', select: 'heal' };   // (Select drinks a healing draught: the d-pad is movement)
const extra = new Set();   // buttons held by something other than site/input.js: Space, the mouse, the trigger, the touch controls
const latch = new Set();   // buttons pressed since the last tick: a tap shorter than a tick (1/60 s) still counts once
let slotPick = 0;          // a hotbar slot picked since the last tick (1 .. 10)
let source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
// the cursor: 'mouse' | 'stick' | 'touch' give a place (view px); 'smart' asks aim.js
const cursor = { mode: 'smart', vx: 0, vy: 0 };
const inp = startInput({
	pad: true,
	own: ['Space', 'KeyH', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0'],
	onAction(action, info) {
		const pad = !!(info && info.source === 'pad');
		source = pad ? 'pad' : 'keys';
		if (cursor.mode !== 'mouse' || pad) cursor.mode = 'smart';
		if (paused) return menuAction(action);
		if (pack.isOpen()) return pack.action(action);
		if (action === 'menu') { pause(); return true; }
		if (action === 'context') { pack.open(); sfx.play('button'); return true; }
		if (!(action in ACTION_BUTTON)) return false;
		if (!(info && info.repeat)) latch.add(ACTION_BUTTON[action]);
		return true;
	},
});
window.__flatlandsInput = inp;
// the pack's screen: what is done there waits here and goes in one action word a tick
const pending = [];
const pack = makePackUI({ root: $('fl-pack'), state: () => run.state, send: (w) => pending.push(w), sfx, onClose: () => { if (run.state.open >= 0 || run.state.talk >= 0) pending.push(E.act(E.OPS.CLOSE)); extra.clear(); latch.clear(); } });
$('fl-pack-btn').addEventListener('click', () => { sfx.play('button'); if (paused) return; if (pack.isOpen()) pack.close(); else pack.open(); });
addEventListener('keydown', (e) => {
	if (e.repeat || paused || pack.isOpen() || e.ctrlKey || e.metaKey || e.altKey) return;
	if (e.code === 'Space') { e.preventDefault(); extra.add('key:jump'); latch.add('jump'); source = 'keys'; }
	if (e.code === 'KeyH') { latch.add('heal'); source = 'keys'; }
	const d = /^Digit(\d)$/.exec(e.code);
	if (d) { slotPick = d[1] === '0' ? 10 : Number(d[1]); source = 'keys'; }
});
addEventListener('keyup', (e) => { if (e.code === 'Space') extra.delete('key:jump'); });
addEventListener('blur', () => extra.clear());

/** A place on the page -> the view's pixels. */
function toView(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * E.VIEW_W / r.width, y: (e.clientY - r.top) * E.VIEW_H / r.height }; }
canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const v = toView(e); cursor.mode = 'mouse'; cursor.vx = v.x; cursor.vy = v.y; });
canvas.addEventListener('pointerdown', (e) => {
	const v = toView(e);
	if (paused || pack.isOpen()) return;
	if (e.pointerType === 'mouse') {
		if (e.button !== 0 && e.button !== 2) return;
		e.preventDefault(); source = 'keys'; cursor.mode = 'mouse'; cursor.vx = v.x; cursor.vy = v.y;
		if (e.button === 2) { latch.add('alt'); return; }   // (the right button works what is under the cursor)
		const slot = R.hotbarSlot(v.x, v.y);
		if (slot >= 0) { slotPick = slot + 1; return; }
		extra.add('mouse:use'); latch.add('use');
		return;
	}
	e.preventDefault(); source = 'touch'; touchOn();
	const slot = R.hotbarSlot(v.x, v.y);
	if (slot >= 0) { slotPick = slot + 1; sfx.play('button', 1.2, 0.5); return; }
	cursor.mode = 'touch'; cursor.vx = v.x; cursor.vy = v.y; cursor.id = e.pointerId;
	try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* older browsers */ }
	extra.add('finger:use'); latch.add('use');
});
canvas.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse' && cursor.mode === 'touch' && e.pointerId === cursor.id) { const v = toView(e); cursor.vx = v.x; cursor.vy = v.y; } });
const fingerUp = (e) => { if (e.pointerType === 'mouse') { if (e.button === 0) extra.delete('mouse:use'); return; } if (e.pointerId === cursor.id) { extra.delete('finger:use'); cursor.mode = 'smart'; cursor.id = null; } };
canvas.addEventListener('pointerup', fingerUp); canvas.addEventListener('pointercancel', fingerUp);
addEventListener('pointerup', (e) => { if (e.pointerType === 'mouse' && e.button === 0) extra.delete('mouse:use'); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => { if (paused || pack.isOpen()) return; e.preventDefault(); latch.add(e.deltaY > 0 ? 'next' : 'prev'); }, { passive: false });

/** The controller's right stick and right trigger (site/gamepad.js gives the buttons and the left stick). */
function padAim() {
	const pads = window.__owFakePads || (navigator.getGamepads ? [...navigator.getGamepads()] : []);
	for (const p of pads) {
		if (!p || !p.connected) continue;
		const x = p.axes[2] || 0, y = p.axes[3] || 0, m = Math.hypot(x, y);
		if (p.buttons[7] && p.buttons[7].pressed) { if (!extra.has('pad:use')) latch.add('use'); extra.add('pad:use'); source = 'pad'; } else extra.delete('pad:use');
		if (m > 0.3) { source = 'pad'; cursor.mode = 'stick'; cursor.sx = x / Math.max(1, m); cursor.sy = y / Math.max(1, m); return; }
	}
	if (cursor.mode === 'stick') cursor.mode = 'smart';
}
function word() {
	if (pending.length) return pending.shift();
	padAim();
	if (pack.isOpen()) { latch.clear(); slotPick = 0; return E.IN.pack({ ax: run.state.aim.x, ay: run.state.aim.y }); }   // (the body stands while the pack is open)
	const held = {};
	for (const a of Object.keys(ACTION_BUTTON)) if (inp.held(a)) held[ACTION_BUTTON[a]] = true;
	for (const b of extra) held[b.slice(b.indexOf(':') + 1)] = true;
	for (const b of latch) held[b] = true;
	latch.clear();
	const s = run.state, c = E.bodyCentre(s.p);
	let ax, ay;
	if (cursor.mode === 'mouse' || cursor.mode === 'touch') { ax = cursor.vx + s.cam.x - c.x; ay = cursor.vy + s.cam.y - c.y; }
	else if (cursor.mode === 'stick') { ax = cursor.sx * E.R.REACH * 0.92; ay = cursor.sy * E.R.REACH * 0.92; }
	else { const a = smartAim(s, { x: (held.right ? 1 : 0) - (held.left ? 1 : 0), y: (held.down ? 1 : 0) - (held.up ? 1 : 0) }); ax = a.ax; ay = a.ay; }
	// (the hook, thrown with no mouse: the way pushed, or up and ahead)
	if (held.hook && cursor.mode === 'smart') { const hx = (held.right ? 1 : 0) - (held.left ? 1 : 0), hy = (held.down ? 1 : 0) - (held.up ? 1 : 0); ax = hx || hy ? hx * 90 : s.p.face * 60; ay = hx || hy ? hy * 90 : -80; }
	const slot = slotPick; slotPick = 0;
	return E.IN.pack({ held, slot, ax, ay });
}

function tick(w) {
	const was = run.state.open, spoke = run.state.talk;
	recBefore(w);
	run.tick(w);
	recAfter();
	const reached = Object.keys(run.state.marks).length;
	if (reached !== markCount) { markCount = reached; payMarks(); }   // a milestone: its stars
	if (((run.state.open >= 0 && was < 0) || (run.state.talk >= 0 && spoke < 0)) && !pack.isOpen()) pack.open();   // a chest was opened in the world, or someone spoken to
	if (run.t >= KEY_EVERY) { run.keyframe(); save(); }   // (a keyframe is small: the seed and the chunks that changed)
	else if (run.total % SAVE_EVERY === 0) save();
}

// ---------------------------------------------------------------- pause
const overlay = $('fl-pause'), mainCol = $('fl-pause-main'), help = $('fl-help');
let focus = 0;
const menuButtons = () => [...(help.hidden ? mainCol : help).querySelectorAll('button')];
function setFocus(i) { const b = menuButtons(); focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('fl-focus', k === focus)); }
function pause(note) { showWallet(); showReplayLink();
	if (paused) return;
	paused = true; extra.clear(); latch.clear(); pack.close(); save();
	$('fl-pause-title').textContent = note ? 'Welcome back' : 'Paused';
	$('fl-pause-note').textContent = note || '';
	help.hidden = true; mainCol.hidden = false;
	overlay.hidden = false; setFocus(0);
}
function resume() { if (!paused) return; paused = false; overlay.hidden = true; acc = 0; last = performance.now(); }
function menuAction(action) {
	if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'confirm') { const b = menuButtons()[focus]; if (b) b.click(); return true; }
	if (action === 'cancel' || action === 'menu') { if (!help.hidden) $('fl-help-back').click(); else { sfx.play('cancel'); resume(); } return true; }
	return true;
}
$('fl-resume').addEventListener('click', resume);
$('fl-how').addEventListener('click', () => { help.hidden = false; mainCol.hidden = true; setFocus(0); });
$('fl-help-back').addEventListener('click', () => { help.hidden = true; mainCol.hidden = false; setFocus(1); });
let sure = false;
$('fl-new').addEventListener('click', () => {
	const b = $('fl-new');
	if (!sure) { sure = true; b.textContent = 'Leave this world? Press again'; return; }
	sure = false; b.textContent = 'New world';
	newWorld(); resume();
});
overlay.addEventListener('click', () => { if (document.activeElement !== $('fl-new')) { sure = false; $('fl-new').textContent = 'New world'; } }, true);
$('fl-keep').addEventListener('click', () => {
	const id = keepReplay(session, { text: E.place(run.state) });
	if (id) { lastReplay = id; showReplayLink(); }
	$('fl-pause-note').textContent = id ? 'Kept: the last ' + Math.max(1, Math.round(session.tape.length / 3600)) + ' min of this session.' : 'There is nothing to keep yet, or no room on this device.';
});
sfx.wire(overlay);
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } });
addEventListener('pagehide', save);
addEventListener('mp-switcher-open', () => pause());
// leaving loses nothing (the game resumes on the same tick), but the switcher still asks
window.mpLeaveGuard = () => (run ? { state: 'confirm', message: 'Your world is saved at this exact moment.', beforeLeave: async () => save() } : { state: 'safe' });

// ---------------------------------------------------------------- touch controls
function touchOn() { if (document.body.classList.contains('fl-touch-on')) return; document.body.classList.add('fl-touch-on'); fit(); }
if (matchMedia('(pointer: coarse)').matches) touchOn();
for (const b of document.querySelectorAll('.fl-tb[data-b]')) {
	const name = b.dataset.b;
	const down = (e) => { e.preventDefault(); source = 'touch'; if (cursor.mode !== 'touch') cursor.mode = 'smart'; if (!paused && !pack.isOpen()) { extra.add('btn:' + name); latch.add(name); } b.classList.add('fl-down'); };
	const up = (e) => { e.preventDefault(); extra.delete('btn:' + name); b.classList.remove('fl-down'); };
	b.addEventListener('pointerdown', down); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
}
$('fl-menu-btn').addEventListener('click', () => { sfx.play('button'); if (paused) resume(); else pause(); });
{
	// the thumb pad: where the thumb is from the middle picks up to two directions
	const stick = $('fl-stick'), nub = $('fl-nub');
	let id = null;
	const DIRS = ['left', 'right', 'up', 'down'];
	const set = (e) => {
		const r = stick.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), dead = r.width * 0.16;
		for (const d of DIRS) extra.delete('pad:' + d);
		if (paused) return;
		if (dx < -dead) extra.add('pad:left'); else if (dx > dead) extra.add('pad:right');
		if (dy < -dead * 1.9) extra.add('pad:up'); else if (dy > dead * 1.9) extra.add('pad:down');
		const m = Math.hypot(dx, dy) || 1, lim = r.width * 0.3, k = Math.min(1, lim / m);
		nub.style.transform = `translate(${dx * k}px, ${dy * k}px)`;
	};
	stick.addEventListener('pointerdown', (e) => { e.preventDefault(); source = 'touch'; id = e.pointerId; try { stick.setPointerCapture(id); } catch (err) { /* older browsers */ } set(e); });
	stick.addEventListener('pointermove', (e) => { if (e.pointerId === id) set(e); });
	const end = (e) => { if (e.pointerId !== id) return; id = null; for (const d of DIRS) extra.delete('pad:' + d); nub.style.transform = ''; };
	stick.addEventListener('pointerup', end); stick.addEventListener('pointercancel', end);
}

// ---------------------------------------------------------------- the loop
function fit() {
	const upright = innerHeight > innerWidth && document.body.classList.contains('fl-touch-on');
	R.resize(innerWidth, upright ? Math.floor(innerHeight * 0.5) : innerHeight, devicePixelRatio || 1);
}
addEventListener('resize', fit);
let acc = 0, last = performance.now(), frames = 0, slow = 0;
function frame(now) {
	const dt = Math.min(250, now - last); last = now;
	if (!paused) {
		acc += dt;
		let n = 0;
		while (acc >= TICK_MS && n < 5) { tick(word()); acc -= TICK_MS; n++; }
		if (n === 5) acc = 0;   // fell behind (a tab coming back): do not sprint to catch up
	}
	const t0 = performance.now();
	R.draw(run.state, { time: now, cursor: !paused && !pack.isOpen() });
	pack.frame();
	frames++; if (performance.now() - t0 > 12) slow++;
	requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot
const seedParam = params.get('seed');
if (seedParam != null && /^\d+$/.test(seedParam)) { newWorld(Number(seedParam) >>> 0, { calm: params.get('calm') === '1' }); try { history.replaceState(null, '', location.pathname); } catch (e) { /* a reload then starts that seed again */ } }
else if (load()) pause('Your world is exactly where you left it.');
else newWorld();
fit();
loadFont();
window.__flatlands = {
	E, state: () => run.state, run: () => run, paused: () => paused, resumed: () => resumed, pause, resume, save, newWorld,
	hash: () => hashJSON(E.snapshot(run.state)), word, scale: () => R.scale(), source: () => source, cursor: () => cursor.mode,
	frames: () => ({ frames, slow, redraws: R.redraws() }),
	draw: () => R.draw(run.state, { time: performance.now(), cursor: true }),
	pack, pending: () => pending.length,
	wallet: () => Stars.stars(), paidMarks, payMarks, net: () => net,
	lastReplay: () => lastReplay, recording: () => ({ session: session ? session.tape.length : 0, fight: fight ? fight.rec.tape.length : 0 }), bet: betReport, publisher: () => publisher, label: liveLabel,
	/** Sends action words now (a test's clock). */
	act(...words) { for (const w of words) tick(w); },
	/** Steps n ticks holding these buttons, the cursor on a tile (a test's clock; the page's own loop should be paused). */
	tick(n, names, at) {
		const held = Object.fromEntries(String(names || '').split(' ').filter(Boolean).map((b) => [b, true]));
		for (let i = 0; i < n; i++) { const c = E.bodyCentre(run.state.p); tick(E.IN.pack({ held, ax: at ? at.tx * 16 + 8 - c.x : 0, ay: at ? at.ty * 16 + 8 - c.y : 0 })); }
	},
	KEY, KEY_PREV,
};
requestAnimationFrame(frame);
