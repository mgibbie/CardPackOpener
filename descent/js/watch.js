// descent/js/watch.js — Descent, watched: a replay (?replay=) and a friend's live run (?spectate=).
// (Plans/DESCENT_PLAN.md section 12.) Both run the game's own engine on the buttons that were pressed, so what is
// shown is exactly what the player saw.
//
//   REPLAY    the seed and the whole tape. Play / pause, 1x 2x 4x, a scrubber, and "Copy link to this moment"
//             (site/clip.js: &t=<tick>). Going back rebuilds from the nearest keyframe kept on the way (each level's
//             start, and every 10 s).
//             Keys: Z play / pause · arrows left / right 5 s back / on · Q / E slower / faster · C copy the link · X back
//   SPECTATE  the runner's page publishes its save (a keyframe + the tape since it) about once a second. This page plays
//             that tape at the game's own speed, a second or two behind, and catches up if it falls further back.
//
// Test hook: window.__descent (state(), mode, at(), total(), seek(t), playing(), speed(), status()).
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { clipStart, clipButton, copyClip } from '/site/clip.js';
import { Tape, hashJSON } from '/site/plat/tape.js';
import * as E from './engine.js';
import { makeRenderer, held } from './draw.js';
import { openReplay } from './replay.js';

const TICK_MS = 1000 / 60, KEY_EVERY = 600;
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };

export async function start(mode, params) {
	const canvas = $('ds-canvas'), R = makeRenderer(canvas), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const fit = () => {
		const how = held(matchMedia('(pointer: coarse)').matches);
		document.body.classList.toggle('ds-up', how === 'up'); document.body.classList.toggle('ds-side', how === 'side');
		R.resize(innerWidth, innerHeight - (how === 'up' ? 112 : 56), devicePixelRatio || 1, how);
	};
	addEventListener('resize', fit); fit(); loadFont();
	document.body.classList.add('ds-watching');
	const bar = $('ds-bar'); bar.hidden = false;
	if (mode === 'replay') replay(R, bar, params, calm); else spectate(R, bar, params, calm);
}

// ---------------------------------------------------------------- a replay
function replay(R, bar, params, calm) {
	const rec = openReplay(params.get('replay'));
	if (!rec) { bar.append(el('span', 'ds-bar-note', 'This replay can not be opened here.'), back()); window.__descent = { mode: 'replay', state: () => null, status: () => 'bad' }; return; }
	const { seed, tape } = rec, total = tape.length;
	let s = E.newRun(seed, rec.rev, rec), t = 0, playing = true, speed = 1;   // (on the rules it was played on)
	const keys = [{ t: 0, snap: JSON.stringify(E.snapshot(s)) }];   // where a seek can start from
	const stepTo = (to) => {
		while (t < to && s.phase === 'play') {
			E.step(s, tape.at(t)); t++;
			if ((s.t === 0 || t % KEY_EVERY === 0) && keys[keys.length - 1].t < t) keys.push({ t, snap: JSON.stringify(E.snapshot(s)) });
		}
		if (t < to) t = to;   // (the run ended before the tape did: nothing more happens)
	};
	const seek = (to) => {
		to = Math.max(0, Math.min(total, Math.floor(to)));
		if (to < t) { let k = keys[0]; for (const c of keys) if (c.t <= to) k = c; s = E.restore(JSON.parse(k.snap)); t = k.t; }
		stepTo(to);
	};
	// ---- the bar
	const play = el('button', 'bal-btn bal-green ds-bar-btn', 'Pause'), slow = el('button', 'bal-btn ds-bar-btn', '1x');
	const range = Object.assign(el('input', 'ds-bar-range'), { type: 'range', min: 0, max: total, value: 0, step: 1 }), time = el('span', 'ds-bar-time', '');
	const setPlaying = (on) => { playing = on && t < total; play.textContent = playing ? 'Pause' : t >= total ? 'Again' : 'Play'; };
	play.addEventListener('click', () => { if (t >= total) seek(0); setPlaying(!playing || t === 0); });
	slow.addEventListener('click', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; slow.textContent = speed + 'x'; });
	range.addEventListener('input', () => { seek(+range.value); setPlaying(false); });
	const clip = clipButton(() => t, { className: 'bal-btn bal-orange ds-bar-btn' });
	bar.append(play, slow, range, time, clip, back());
	sfx.wire(bar);
	const first = clipStart(total);
	if (first != null) { seek(first); setPlaying(false); }   // opened at a moment: it waits there
	startInput({
		pad: true,
		onAction(action) {
			if (action === 'confirm') play.click();
			else if (action === 'left' || action === 'right') { seek(t + (action === 'left' ? -300 : 300)); }
			else if (action === 'prev' || action === 'next') slow.click();
			else if (action === 'secondary') clip.click();
			else if (action === 'cancel') location.href = '/descent/';
			else return false;
			return true;
		},
	});
	let acc = 0, last = performance.now();
	const frame = (now) => {
		const dt = Math.min(250, now - last); last = now;
		if (playing) { acc += dt * speed; const n = Math.min(40, Math.floor(acc / TICK_MS)); acc -= n * TICK_MS; if (n) stepTo(Math.min(total, t + n)); if (t >= total) setPlaying(false); }
		range.value = String(t); time.textContent = clock(t) + ' / ' + clock(total);
		R.draw(s, { time: now, prompt: '', calm });
		requestAnimationFrame(frame);
	};
	requestAnimationFrame(frame);
	window.__descent = { E, mode: 'replay', state: () => s, at: () => t, total: () => total, seek: (to) => { seek(to); setPlaying(false); }, playing: () => playing, speed: () => speed, status: () => 'replay', hash: () => hashJSON(E.snapshot(s)), keyframes: () => keys.length, copy: () => copyClip(t) };
}

// ---------------------------------------------------------------- a friend's live run
async function spectate(R, bar, params, calm) {
	const who = String(params.get('spectate') || '').slice(0, 40), note = el('span', 'ds-bar-note', 'Finding ' + who + '…');
	const full = el('a', 'bal-btn bal-green ds-bar-btn', 'Watch the full run'); full.hidden = true;
	bar.append(note, full, back());
	let s = null, t = 0, tape = new Tape(), key = '', status = 'connecting', label = '', over = false;
	const net = await import('./net.js');
	if (!net.isLoggedIn()) { status = 'login'; note.textContent = 'Sign in to watch a friend play.'; }
	else net.startSpectate(who, {
		onSnapshot(snap, meta) {
			if (!snap || !snap.s || typeof snap.s.key !== 'string') return;
			try {
				const fresh = Tape.decode(snap.s.tape);
				if (snap.s.key !== key || fresh.length < t) { s = E.restore(JSON.parse(snap.s.key)); t = 0; key = snap.s.key; }   // a new keyframe (the next level), or a new run
				tape = fresh; label = (meta && meta.label) || label;
			} catch (e) { console.warn('[descent] a snapshot that would not play', e); }
		},
		onStatus(st, info) {
			status = st; over = st === 'over';
			if (info && info.replay && /^[A-Za-z0-9_-]{8,14000}$/.test(info.replay)) { full.href = '/descent/?replay=' + info.replay; full.hidden = false; }
			note.textContent = st === 'live' ? who + ' · ' + (label || 'playing') : st === 'over' ? who + '\'s run is over.' : st === 'not-live' ? who + ' is not playing Descent right now.' : st === 'forbidden' ? 'Only ' + who + '\'s friends can watch.' : st === 'full' ? 'Too many are watching already.' : st === 'login' ? 'Sign in to watch a friend play.' : 'Finding ' + who + '…';
		},
	});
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
			R.draw(s, { time: now, prompt: '', calm });
		}
		requestAnimationFrame(frame);
	};
	requestAnimationFrame(frame);
	window.__descent = { E, mode: 'spectate', state: () => s, at: () => t, total: () => tape.length, status: () => status, over: () => over, hash: () => (s ? hashJSON(E.snapshot(s)) : 0), label: () => label };
}

function back() { const a = el('a', 'bal-btn bal-back ds-bar-btn', 'Play'); a.href = '/descent/'; return a; }
