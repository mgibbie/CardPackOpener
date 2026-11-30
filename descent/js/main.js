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

const KEY = 'magepunk_descent_run_v1', KEY_PREV = 'magepunk_descent_run_prev_v1';
const TICK_MS = 1000 / 60, SAVE_EVERY = 60;
const $ = (id) => document.getElementById(id);
const canvas = $('ds-canvas'), R = makeRenderer(canvas);
const params = new URLSearchParams(location.search);

// ---------------------------------------------------------------- the run, and its save
let run = null, paused = false, resumed = null;   // resumed: { level, drift } when this page load picked a run back up
let full = new Tape();    // every tick of the run since it began (the replay); Run keeps only the tape since its keyframe
let net = null, publisher = null, paid = false, lastReplay = null;
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
const lsDel = (k) => { try { localStorage.removeItem(k); } catch (e) { /* private mode */ } };

function save() {
	if (!run) return;
	if (run.state.phase !== 'play') { lsDel(KEY); return; }   // a finished run has nothing to resume
	lsSet(KEY, JSON.stringify({ v: 1, at: Date.now(), save: run.save(), full: full.encode() }));
}
function newRun(seed) {
	const old = lsGet(KEY);
	if (old) lsSet(KEY_PREV, old);   // the run before stays one step back
	run = new Run(E.ENGINE, E.newRun(seed == null ? freshSeed() : seed));
	resumed = null; full = new Tape(); paid = false; lastReplay = null;
	save();
	goLive();
}
function load() {
	const raw = lsGet(KEY);
	if (!raw) return false;
	try {
		const j = JSON.parse(raw);
		if (!j || j.v !== 1) throw new Error('a save of format ' + (j && j.v));
		const res = Run.resume(E.ENGINE, j.save);
		run = res.run;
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
/** Signed in, the run is published: its save (a keyframe + the tape since), a label, and what bets need. */
function goLive() {
	if (publisher) { try { publisher.stop(); } catch (e) { /* already gone */ } publisher = null; }
	if (!net || !net.isLoggedIn()) return;
	publisher = net.startPublisher(() => ({ v: 1, s: run.save() }), () => E.label(run.state).slice(0, 48), {
		bet: () => ({ run: String(run.state.seed), prog: E.progress(run.state), res: run.state.phase === 'won' ? 'win' : run.state.phase === 'dead' ? 'lose' : null }),
	});
}
import('./net.js').then((m) => { net = m; if (run && run.state.phase === 'play') goLive(); }).catch(() => { /* no account pieces here (a bare test server): the game plays on */ });

// ---------------------------------------------------------------- input: one mask a tick
const ACTION_BUTTON = { up: 'up', down: 'down', left: 'left', right: 'right', confirm: 'jump', cancel: 'swing', secondary: 'bomb', context: 'rope', prev: 'run', next: 'door' };
const touch = new Set();   // buttons held on the touch controls
const latch = new Set();   // buttons pressed since the last tick: a tap shorter than a tick (1/60 s) still counts once
let source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
const inp = startInput({
	pad: true,
	onAction(action, info) {
		source = info && info.source === 'pad' ? 'pad' : 'keys';
		if (ended) { if (action === 'confirm' || action === 'menu') $('ds-again').click(); return true; }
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

function tick(m) {
	if (full && run.state.phase === 'play') full.push(m);
	run.tick(m);
	if (run.state.t === 0 && run.state.phase === 'play') { run.keyframe(); save(); }   // a level began: a new keyframe
	else if (run.total % SAVE_EVERY === 0 || run.state.phase !== 'play') save();
}

// ---------------------------------------------------------------- pause
const overlay = $('ds-pause'), mainCol = $('ds-pause-main'), help = $('ds-help');
let focus = 0;
const menuButtons = () => [...(!$('ds-list').hidden ? $('ds-list') : help.hidden ? mainCol : help).querySelectorAll('button, a.bal-btn')];
function setFocus(i) { const b = menuButtons(); focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('ds-focus', k === focus)); }
function pause(note) {
	if (paused || ended) return;
	paused = true; touch.clear(); latch.clear(); save();
	$('ds-pause-title').textContent = note ? 'Welcome back' : 'Paused';
	$('ds-pause-note').textContent = note || '';
	help.hidden = true; $('ds-list').hidden = true; mainCol.hidden = false;
	overlay.hidden = false; setFocus(0);
}
function resume() { if (!paused) return; paused = false; overlay.hidden = true; acc = 0; last = performance.now(); }
function menuAction(action) {
	if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
	if (action === 'confirm') { const b = menuButtons()[focus]; if (b) b.click(); return true; }
	if (action === 'cancel' || action === 'menu') { if (!help.hidden) $('ds-help-back').click(); else if (!$('ds-list').hidden) $('ds-list-back').click(); else { sfx.play('cancel'); resume(); } return true; }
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
	listBox.hidden = false; mainCol.hidden = true; setFocus(0);
});
$('ds-list-back').addEventListener('click', () => { listBox.hidden = true; mainCol.hidden = false; setFocus(2); });
$('ds-help-back').addEventListener('click', () => { help.hidden = true; mainCol.hidden = false; setFocus(1); });
let sure = false;
$('ds-new').addEventListener('click', () => {
	const b = $('ds-new');
	if (!sure && run.state.phase === 'play') { sure = true; b.textContent = 'Leave this run? Press again'; return; }
	sure = false; b.textContent = 'New run';
	if (run.state.phase === 'play') settle(true);   // abandoned: it pays what it had banked at its last exit
	newRun(); resume();
});
// (a click anywhere else takes the question back. By what was clicked, not by focus: a button is not focused by a click everywhere)
overlay.addEventListener('click', (e) => { if (!(e.target && e.target.closest && e.target.closest('#ds-new'))) { sure = false; $('ds-new').textContent = 'New run'; } }, true);
sfx.wire(overlay);
document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); pause(); } });
addEventListener('pagehide', save);
addEventListener('mp-switcher-open', () => pause());
// leaving loses nothing (the run resumes on the same tick), but the switcher still asks (plan section 10)
window.mpLeaveGuard = () => (run && run.state.phase === 'play' ? { state: 'confirm', message: 'Your run is saved at this exact moment.', beforeLeave: async () => save() } : { state: 'safe' });

// ---------------------------------------------------------------- the end of a run
const endOverlay = $('ds-end');
let ended = false;
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
/** A run is over (finished, or abandoned for a new one): pay its stars once, keep its replay, tell the watchers. */
function settle(abandoned) {
	const s = run.state;
	if (paid) return 0;
	paid = true;
	const n = abandoned ? E.starsBanked(s) : E.stars(s);
	if (n > 0) Stars.earn(n);
	if (net && net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).catch(() => {});
	lastReplay = full && full.length ? keepReplay(s.seed, full, { level: s.level, won: s.phase === 'won', gold: s.p.gold, ticks: s.total, text: abandoned ? 'Abandoned.' : s.phase === 'won' ? E.BOSS_NAME + ' beaten.' : (s.death && s.death.text) || '' }) : null;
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
	$('ds-end-level').textContent = s.level > E.LEVELS ? E.BOSS_NAME : E.AREA + ', level ' + s.level + ' of ' + E.LEVELS;
	$('ds-end-time').textContent = clock(s.total);
	$('ds-end-gold').textContent = s.p.gold.toLocaleString('en');
	$('ds-end-stars').textContent = '★ ' + earned;
	$('ds-end-wallet').textContent = '★ ' + Stars.stars().toLocaleString('en') + ' in your star wallet';
	const watch = $('ds-end-watch'), moment = $('ds-end-moment');
	watch.hidden = !lastReplay; moment.hidden = !lastReplay || s.phase !== 'dead';
	if (lastReplay) { watch.href = '/descent/?replay=' + lastReplay; moment.href = '/descent/?replay=' + lastReplay + '&t=' + Math.max(0, s.total - 240); }   // 4 s before the end
	endOverlay.hidden = false; $('ds-again').classList.add('ds-focus');
	sfx.play(s.phase === 'won' ? 'chips1' : 'cancel');
}
$('ds-again').addEventListener('click', () => { endOverlay.hidden = true; ended = false; newRun(); resume(); acc = 0; last = performance.now(); });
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
	const what = at.kind === 'exit' ? 'Go deeper'
		: at.kind === 'buy' ? (s.p.gold >= at.th.price ? 'Buy ' + TD.ITEMS[at.th.it].name + ' · ' + gold(at.th.price) : TD.ITEMS[at.th.it].name + ' cost ' + gold(at.th.price))
		: at.kind === 'chest' ? 'Open' : at.kind === 'ride' ? 'Ride' : at.kind === 'off' ? 'Get off'
		: s.layer ? 'Step back out' : at.door && at.door.kind === 'stall' ? 'Step behind (a stall)' : 'Step behind';
	return (source === 'touch' ? '🚪' : source === 'pad' ? 'R' : keyLabel('next')) + '  ' + what;
}
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;   // no screen shake
let acc = 0, last = performance.now();
function frame(now) {
	const dt = Math.min(250, now - last); last = now;
	if (!ended && run.state.phase !== 'play') showEnd();
	if (!paused && !ended) {
		acc += dt;
		let n = 0;
		while (acc >= TICK_MS && n < 5) { tick(mask()); acc -= TICK_MS; n++; }
		if (n === 5) acc = 0;   // fell behind (a tab coming back): do not sprint to catch up
	}
	R.draw(run.state, { time: now, prompt: paused || ended || run.state.confirm ? '' : promptText(), calm, yes: source === 'touch' ? 'Jump' : source === 'pad' ? 'A' : keyLabel('confirm'), no: source === 'touch' ? 'Swing' : source === 'pad' ? 'B' : keyLabel('cancel') });
	requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- boot
const seedParam = params.get('seed');
if (seedParam != null && /^\d+$/.test(seedParam)) newRun(Number(seedParam) >>> 0);
else if (load()) pause('You left ' + (resumed.level > E.LEVELS ? 'in the hall of ' + E.BOSS_NAME : 'on level ' + resumed.level + ' of ' + E.LEVELS) + '. Your run is exactly where it was.');
else newRun();
fit();
loadFont();
window.__descent = {
	E, state: () => run.state, run: () => run, paused: () => paused, ended: () => ended, resumed: () => resumed, pause, resume, save, newRun,
	hash: () => hashJSON(E.snapshot(run.state)), mask, scale: () => R.scale(), source: () => source, prompt: () => promptText(),
	wallet: () => Stars.stars(), replays: () => listReplays(), lastReplay: () => lastReplay, live: () => !!publisher, mode: 'play', tape: () => full,
	/** Steps n ticks holding these buttons (a test's clock; the page's own loop should be paused). */
	tick(n, keys) { const m = E.B.pack(Object.fromEntries(String(keys || '').split(' ').filter(Boolean).map((b) => [b, true]))); for (let i = 0; i < n; i++) tick(m); },
	KEY, KEY_PREV,
};
requestAnimationFrame(frame);
