// flatlands/js/watch.js — Flatlands, watched: a friend's live world (?spectate=). (Plans/FLATLANDS_PLAN.md section 10.)
// It runs the game's own engine on the inputs that are being made, so what is shown is exactly what the player sees.
// The player's page publishes a keyframe and the tape since it (a co-op session: a tape for each seat, live.js). This
// page plays that at the game's own speed, a second or two behind, and catches up if it falls further back.
// Flatlands keeps no replays (owner, 2026-12-01).
//
// Test hook: window.__flatlands (state(), mode, at(), total(), status()).
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { Tape, hashJSON } from '/site/plat/tape.js';
import * as E from './engine.js';
import { makeRenderer, held } from './draw.js';
import { decodeTape } from './live.js';

/** A world with several players is seen through the eyes it was recorded (or is being played) from. */
const seeFrom = (s, view) => { if (s.seats) { s.view = Math.max(0, Math.min(s.seats.length - 1, view | 0)); E.focus(s, s.view); } return s; };

const TICK_MS = 1000 / 60;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

export async function start(mode, params) {
	const canvas = $('fl-canvas'), R = makeRenderer(canvas);
	const fit = () => {
		const how = held(matchMedia('(pointer: coarse)').matches);
		document.body.classList.toggle('fl-up', how === 'up'); document.body.classList.toggle('fl-side', how === 'side');
		R.resize(innerWidth, innerHeight - (how === 'up' ? 112 : 56), devicePixelRatio || 1, how);
	};
	addEventListener('resize', fit); fit(); loadFont();
	document.body.classList.add('fl-watching');
	const bar = $('fl-bar'); bar.hidden = false;
	spectate(R, bar, params);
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
