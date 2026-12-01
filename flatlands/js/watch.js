// flatlands/js/watch.js — Flatlands, watched: a replay (?replay=) and a friend's live world (?spectate=).
// (Plans/FLATLANDS_PLAN.md section 10.) Both run the game's own engine on the inputs that were made, so what is
// shown is exactly what the player saw.
//
//   REPLAY    where the world stood and every input word since (replay.js). Play / pause, 1x 2x 4x, a scrubber, and
//             "Copy link to this moment" (site/clip.js: &t=<tick>). Going back rebuilds from the nearest keyframe
//             kept on the way (every 30 s).
//             Keys: Z play / pause · arrows left / right 5 s back / on · Q / E slower / faster · C copy the link · X back
//   SPECTATE  the player's page publishes a keyframe and the tape since it. This page plays that tape at the game's
//             own speed, a second or two behind, and catches up if it falls further back.
//
// Test hook: window.__flatlands (state(), mode, at(), total(), seek(t), playing(), speed(), status()).
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { clipStart, clipButton, copyClip } from '/site/clip.js';
import { Tape, hashJSON } from '/site/plat/tape.js';
import * as E from './engine.js';
import { makeRenderer } from './draw.js';
import { openReplay, replayLabel, decodeTape } from './replay.js';

/** A world with several players is seen through the eyes it was recorded (or is being played) from. */
const seeFrom = (s, view) => { if (s.seats) { s.view = Math.max(0, Math.min(s.seats.length - 1, view | 0)); E.focus(s, s.view); } return s; };

const TICK_MS = 1000 / 60, KEY_EVERY = 1800;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

export async function start(mode, params) {
	const canvas = $('fl-canvas'), R = makeRenderer(canvas);
	const fit = () => R.resize(innerWidth, innerHeight - 56, devicePixelRatio || 1);
	addEventListener('resize', fit); fit(); loadFont();
	document.body.classList.add('fl-watching');
	const bar = $('fl-bar'); bar.hidden = false;
	if (mode === 'replay') replay(R, bar, params); else spectate(R, bar, params);
}

// ---------------------------------------------------------------- a replay
function replay(R, bar, params) {
	const rec = openReplay(params.get('replay'));
	if (!rec) { bar.append(el('span', 'fl-bar-note', 'This replay is not on this device. A replay is kept where it was played.'), back()); window.__flatlands = { mode: 'replay', state: () => null, status: () => 'bad' }; return; }
	const { tape } = rec, total = tape.length;
	let s = E.restore(JSON.parse(rec.key)), t = 0, playing = true, speed = 1;
	const keys = [{ t: 0, snap: rec.key }];   // where a seek can start from
	const stepTo = (to) => {
		while (t < to) {
			E.step(s, tape.at(t)); t++;
			if (t % KEY_EVERY === 0 && keys[keys.length - 1].t < t) keys.push({ t, snap: JSON.stringify(E.snapshot(s)) });
		}
	};
	const seek = (to) => {
		to = Math.max(0, Math.min(total, Math.floor(to)));
		if (to < t) { let k = keys[0]; for (const c of keys) if (c.t <= to) k = c; s = E.restore(JSON.parse(k.snap)); t = k.t; }
		stepTo(to);
	};
	// ---- the bar
	const play = el('button', 'bal-btn bal-green fl-bar-btn', 'Pause'), slow = el('button', 'bal-btn fl-bar-btn', '1x');
	const range = Object.assign(el('input', 'fl-bar-range'), { type: 'range', min: 0, max: total, value: 0, step: 1 }), time = el('span', 'fl-bar-time', '');
	range.setAttribute('aria-label', 'Where in the replay');
	const setPlaying = (on) => { playing = on && t < total; play.textContent = playing ? 'Pause' : t >= total ? 'Again' : 'Play'; };
	play.addEventListener('click', () => { if (t >= total) seek(0); setPlaying(!playing || t === 0); });
	slow.addEventListener('click', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; slow.textContent = speed + 'x'; });
	range.addEventListener('input', () => { seek(+range.value); setPlaying(false); });
	const clip = clipButton(() => t, { className: 'bal-btn bal-orange fl-bar-btn' });
	// (a replay is the input: on rules newer than it was played on, what it shows may differ from what happened)
	const stale = (rec.rules || 1) !== E.RULES_REV;
	bar.append(el('span', 'fl-bar-note', replayLabel(rec) + (stale ? ' · played on older rules: it may not match' : '')), play, slow, range, time, clip, back());
	sfx.wire(bar);
	const first = clipStart(total);
	if (first != null) { seek(first); setPlaying(false); }   // opened at a moment: it waits there
	window.__flatlandsInput = startInput({
		pad: true,
		onAction(action) {
			if (action === 'confirm') play.click();
			else if (action === 'left' || action === 'right') { seek(t + (action === 'left' ? -300 : 300)); }
			else if (action === 'prev' || action === 'next') slow.click();
			else if (action === 'secondary') clip.click();
			else if (action === 'cancel') location.href = '/flatlands/';
			else return false;
			return true;
		},
	});
	let acc = 0, last = performance.now();
	const frame = (now) => {
		const dt = Math.min(250, now - last); last = now;
		if (playing) { acc += dt * speed; const n = Math.min(40, Math.floor(acc / TICK_MS)); acc -= n * TICK_MS; if (n) stepTo(Math.min(total, t + n)); if (t >= total) setPlaying(false); }
		range.value = String(t); time.textContent = clock(t) + ' / ' + clock(total);
		R.draw(s, { time: now, cursor: false });
		requestAnimationFrame(frame);
	};
	requestAnimationFrame(frame);
	window.__flatlands = { E, mode: 'replay', state: () => s, at: () => t, total: () => total, seek: (to) => { seek(to); setPlaying(false); }, playing: () => playing, speed: () => speed, status: () => 'replay', hash: () => hashJSON(E.snapshot(s)), keyframes: () => keys.length, copy: () => copyClip(t), about: () => ({ kind: rec.kind, won: rec.won, ticks: rec.ticks, stale }) };
}

// ---------------------------------------------------------------- a friend's live world
async function spectate(R, bar, params) {
	const who = String(params.get('spectate') || '').slice(0, 40), note = el('span', 'fl-bar-note', 'Finding ' + who + '…');
	bar.append(note, back());
	let s = null, t = 0, tape = new Tape(), key = '', status = 'connecting', label = '', over = false, names = null;
	const net = await import('./net.js');
	if (!net.isLoggedIn()) { status = 'login'; note.textContent = 'Sign in to watch a friend play.'; }
	else net.startSpectate(who, {
		onSnapshot(snap, meta) {
			if (!snap || !snap.s || typeof snap.s.key !== 'string') return;
			try {
				const fresh = decodeTape(snap.s.tape);   // (a tape, or a co-op session's: one for each seat)
				if (snap.s.key !== key || fresh.length < t) { s = seeFrom(E.restore(JSON.parse(snap.s.key)), snap.s.view); t = 0; key = snap.s.key; }
				names = Array.isArray(snap.s.names) ? snap.s.names.map((x) => String(x).slice(0, 40)) : null;   // a new keyframe (every 30 s), or another world
				tape = fresh; label = (meta && meta.label) || label;
			} catch (e) { console.warn('[flatlands] a snapshot that would not play', e); }
		},
		onStatus(st) {
			status = st; over = st === 'over';
			note.textContent = st === 'live' ? who + ' · ' + (label || 'playing') : st === 'over' ? who + ' has stopped playing.' : st === 'not-live' ? who + ' is not playing Flatlands right now.' : st === 'forbidden' ? 'Only ' + who + '\'s friends can watch.' : st === 'full' ? 'Too many are watching already.' : st === 'login' ? 'Sign in to watch a friend play.' : 'Finding ' + who + '…';
		},
	});
	window.__flatlandsInput = startInput({ pad: true, onAction(action) { if (action === 'cancel') { location.href = '/flatlands/'; return true; } return false; } });
	let acc = 0, last = performance.now();
	const frame = (now) => {
		const dt = Math.min(250, now - last); last = now;
		if (s) {
			acc += dt;
			let n = Math.floor(acc / TICK_MS); acc -= n * TICK_MS;
			const behind = tape.length - t;
			if (behind > 240) n = behind;   // far behind (a tab that slept): jump to now
			else if (behind > 150) n *= 2;  // drifting back: catch up at double speed
			for (; n > 0 && t < tape.length; n--) { E.step(s, tape.at(t)); t++; }
			R.draw(s, { time: now, cursor: false, names });
		}
		requestAnimationFrame(frame);
	};
	requestAnimationFrame(frame);
	window.__flatlands = { E, mode: 'spectate', state: () => s, at: () => t, total: () => tape.length, status: () => status, over: () => over, hash: () => (s ? hashJSON(E.snapshot(s)) : 0), label: () => label };
}

function back() { const a = el('a', 'bal-btn bal-back fl-bar-btn', 'Play'); a.href = '/flatlands/'; return a; }
