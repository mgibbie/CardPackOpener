// descent/js/coopmode.js — Descent, played together (plan stage 10): /descent/?coop=1 and /descent/?room=<CODE>.
//
// 2 to 4 players, each in their own browser, play ONE run. Only buttons are sent (lockstep.js); every browser runs
// the whole game (coop.js), so all see the same cave. The relay (server/relay/) passes the buttons on.
//
//   SIGN IN     a room is made and joined by an account (the site's API gives each member a seat and a ticket)
//   THE ROOM    its code and a link to share; who is here; the host (the lowest seat here) starts the run
//   THE RUN     your adventurer is the one the camera follows. The others are drawn with their names. Nothing is
//               shared: your hearts, gold, bombs and ropes are your own. The first to open the way down takes everyone.
//               If you die you watch a partner until the next level, and come back there on 1 heart.
//   A DROP      if the connection is lost the page joins again by itself: it is handed the run and catches up.
//   THE END     when all are out, or the Gearmaw falls: the run's stars are paid to each player.
//
// The menu (Enter / Start / the pause button) does NOT stop the run: the others play on.
// ?seed=<n> on the host's page picks the cave (as /descent/?seed= does solo).
// Not here yet: live spectating, replays and bets of a co-op run; the Codex and the camp do not count it.
//
// Test hook: window.__descentCoop (phase(), state(), seat(), view(), session(), lobby(), code(), socket(), mask(), status()).
import { keyLabel } from '/site/input.js';
import { askText } from '/site/osk.js';
import { sfx } from '/site/ui/sfx.js';
import { loadFont } from '/site/ui/canvas.js';
import { hashJSON } from '/site/plat/tape.js';
import { freshSeed } from '/site/plat/rng.js';
import * as Stars from '/site/stars.js';
import * as SP from './starpay.js';   // stars are earned on the account: the server pays a run
import * as E from './engine.js';
import { makeRenderer, held } from './draw.js';
import { makeControls } from './controls.js';
import { promptFor } from './prompt.js';
import { loadCamp } from './camp.js';
import { CREW } from './crew.js';
import { CoopRun } from './coop.js';

const TICK_MS = 1000 / 60;
const RELAY_LIVE = 'wss://magepunk-relay.mgibbie.workers.dev';
const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const clock = (ticks) => { const sec = Math.floor(ticks / 60); return Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0'); };
const WHY = { alone: 'A run needs at least 2 players here.', host: 'Only the host can start the run.', playing: 'A run is already under way.', key: 'This room would not let you in. Join it again from its link.' };

export async function start(params) {
	const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
	const relay = (local && (params.get('relay') || lsGet('magepunk_descent_relay'))) || RELAY_LIVE;   // (a local page may name a local relay: server/relay/dev.mjs)
	const canvas = $('ds-canvas'), R = makeRenderer(canvas), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
	const fit = () => {
		const how = held(document.body.classList.contains('ds-touch-on'));
		document.body.classList.toggle('ds-up', how === 'up'); document.body.classList.toggle('ds-side', how === 'side');
		R.resize(innerWidth, how === 'up' ? Math.floor((innerHeight - 56) * 0.6) : innerHeight, devicePixelRatio || 1, how);
	};
	addEventListener('resize', fit);
	loadFont();

	// ---------------------------------------------------------------- a panel: a title, lines, and buttons the keys work
	const overlay = el('div', 'ds-overlay'), box = el('div', 'bal-panel ds-panel');
	overlay.id = 'ds-coop'; overlay.hidden = true; overlay.append(box); document.body.append(overlay);
	box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
	sfx.wire(overlay);
	let focus = 0, shown = '', onBack = null;
	const buttons = () => [...box.querySelectorAll('button:not([disabled]), a.bal-btn')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('ds-focus', k === focus)); };
	/** Shows a panel. lines: strings (or [text, class]); items: [{ text, cls, go, off, href }]. back: what Swing / B does. */
	function panel(name, title, lines, items, back) {
		const keep = shown === name ? focus : 0;
		shown = name; onBack = back || null;
		box.textContent = '';
		box.append(el('h2', 'bal-h2', title));
		for (const l of lines) box.append(Array.isArray(l) ? el('p', l[1], l[0]) : el('p', 'ds-note', l));
		const col = el('div', 'ds-col');
		for (const it of items) {
			const b = it.href ? el('a', 'bal-btn ' + (it.cls || 'bal-blue'), it.text) : el('button', 'bal-btn ' + (it.cls || 'bal-blue'), it.text);
			if (it.href) b.href = it.href; else { b.disabled = !!it.off; b.addEventListener('click', () => it.go()); }
			if (it.id) b.id = it.id;
			col.append(b);
		}
		box.append(col);
		overlay.hidden = false;
		setFocus(Math.min(keep, Math.max(0, buttons().length - 1)));
	}
	const hide = () => { overlay.hidden = true; shown = ''; onBack = null; };
	function menuAction(action) {
		if (action === 'up' || action === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
		if (action === 'down' || action === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
		if (action === 'confirm') { const b = buttons()[focus]; if (b) b.click(); return true; }
		if (action === 'cancel' || action === 'menu') { if (onBack) onBack(); return true; }
		return false;
	}

	// ---------------------------------------------------------------- state
	let net = null, source = matchMedia('(pointer: coarse)').matches ? 'touch' : 'keys';
	let code = (params.get('room') || '').toUpperCase(), seat = -1, key = '', ws = null, lobby = null, phase = 'boot', note = '', wantOpen = false, tries = 0, paid = false, leaving = false, tk = '', pay = null;
	const co = new CoopRun(E, hashJSON, (msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); });
	const controls = makeControls(E, {
		menu(action) {
			if (!overlay.hidden) return menuAction(action);
			if (action === 'menu' && phase === 'run') { showMenu(); return true; }
			return undefined;
		},
		paused: () => !overlay.hidden, fit, source: (v) => { source = v; },
	});
	$('ds-menu-btn').addEventListener('click', () => { sfx.play('button'); if (phase !== 'run') return; if (shown === 'menu') hide(); else showMenu(); });
	fit();
	const myChar = () => { const c = loadCamp({ get: lsGet, set: () => false }).camp; return c && c.char >= 0 && c.char <= 3 ? c.char : 0; };
	const nameOf = (i) => (co.info && co.info.names[i]) || 'P' + (i + 1);
	const link = () => location.origin + '/descent/?room=' + code;
	const seedParam = /^\d+$/.test(params.get('seed') || '') ? Number(params.get('seed')) >>> 0 : null;   // (the host's page: ?seed= picks the cave, as it does solo)

	// ---------------------------------------------------------------- the screens before a run
	function showSignIn() {
		phase = 'signin';
		panel('signin', 'Play together', ['Sign in to make or join a room. A room is for 2 to 4 players.'], [
			{ text: 'Sign in', cls: 'bal-green', href: '/login/?next=' + encodeURIComponent(location.pathname + location.search) },
			{ text: 'Back to camp', cls: 'bal-back', href: '/descent/' },
		], () => { location.href = '/descent/'; });
	}
	function showDoor(msg) {
		phase = 'door';
		panel('door', 'Play together', [msg || '2 to 4 players, each on their own screen, in one run. Make a room and send its link, or join one with its code.'], [
			{ text: 'Make a room', cls: 'bal-green', id: 'ds-coop-make', go: make },
			{ text: 'Join with a code', cls: 'bal-blue', id: 'ds-coop-join', go: async () => { const v = await askText({ title: 'The room\'s code (5 letters)', maxLength: 5, upper: true }); if (v) join(String(v).trim().toUpperCase()); } },
			{ text: 'Back to camp', cls: 'bal-back', href: '/descent/' },
		], () => { location.href = '/descent/'; });
	}
	async function make() {
		panel('wait', 'Play together', ['Making a room…'], []);
		const r = await net.call('descent-coop-create', { char: myChar() }).catch(() => null);
		if (!r || !r.ok) { showDoor('The room could not be made. Try again.'); return; }
		enter(r);
	}
	async function join(c) {
		panel('wait', 'Play together', ['Joining ' + c + '…'], []);
		const r = await net.call('descent-coop-join', { code: c, char: myChar() }).catch(() => null);
		if (!r || !r.ok) { showDoor(r && /full/.test(r.error || '') ? 'That room is full (4 players).' : 'There is no room with the code ' + c + '.'); return; }
		enter(r);
	}
	function enter(r) {
		code = r.code; seat = r.seat; key = r.key;
		try { history.replaceState(null, '', '/descent/?room=' + code + (params.get('relay') ? '&relay=' + encodeURIComponent(params.get('relay')) : '')); } catch (e) { /* a sandboxed frame */ }
		wantOpen = true; tries = 0;
		open();
	}

	// ---------------------------------------------------------------- the wire
	function open() {
		if (!wantOpen || (ws && ws.readyState <= 1)) return;
		const sock = new WebSocket(relay + '/room/' + code);
		ws = sock;
		sock.addEventListener('open', () => { tries = 0; sock.send(JSON.stringify({ k: 'join', seat, key })); });
		sock.addEventListener('message', (ev) => {
			if (sock !== ws) return;
			let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
			if (msg.k === 'lobby') { lobby = msg; if (phase !== 'run' && phase !== 'end') showRoom(); }
			else if (msg.k === 'no') { note = WHY[msg.why] || 'That was refused.'; if (msg.why === 'key') { wantOpen = false; showDoor(note); } else if (phase === 'room') showRoom(); }
			else if (msg.k === 'run') { co.begin(msg); paid = false; pay = null; tk = ''; SP.ticket(net).then((t) => { if (!tk) tk = t; }); phase = 'run'; note = ''; hide(); acc = 0; last = performance.now(); }
			else co.receive(msg);
		});
		sock.addEventListener('close', () => {
			if (sock !== ws) return;
			ws = null;
			if (!wantOpen || leaving) return;
			// the wire dropped: join again (the relay hands the run back). Not while the page is hidden: nothing is drawn or pressed then.
			if (phase === 'room') panel('wait', 'Room ' + code, ['The connection dropped. Joining again…'], [{ text: 'Back to camp', cls: 'bal-back', href: '/descent/' }]);
			if (!document.hidden) setTimeout(open, Math.min(4000, 400 * ++tries));
		});
	}
	addEventListener('visibilitychange', () => { if (!document.hidden && wantOpen && !ws) open(); });
	const say = (msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); };

	function showRoom() {
		phase = 'room';
		const who = (lobby && lobby.who) || [], host = who.length ? Math.min(...who.map((w) => w.seat)) : 0, mine = lobby ? lobby.you : seat, hostName = (who.find((w) => w.seat === host) || {}).name || 'the host';
		const lines = [['Room ' + code, 'ds-recap'], 'Send this link to the others: ' + link()];
		for (const w of who) lines.push([(w.seat === host ? '★ ' : '') + w.name + ' · ' + (CREW[w.char] ? CREW[w.char].name : 'The Delver') + (w.seat === mine ? ' (you)' : ''), 'ds-note ds-coop-who']);
		if (lobby && lobby.run) lines.push('A run is under way without you. You can join the next one.');
		else if (mine !== host) lines.push('Waiting for ' + hostName + ' to start.');
		else if (who.length < 2) lines.push('Waiting for someone to join.');
		if (note) lines.push([note, 'ds-note ds-coop-note']);
		const items = [];
		if (mine === host && !(lobby && lobby.run)) items.push({ text: 'Start the run (' + who.length + ' players)', cls: 'bal-green', id: 'ds-coop-start', off: who.length < 2, go: () => { note = ''; say({ k: 'start', seed: seedParam != null ? seedParam : freshSeed(), rev: E.RULES_REV }); } });
		items.push({ text: 'Copy the link', cls: 'bal-blue', id: 'ds-coop-copy', go: async () => { try { await navigator.clipboard.writeText(link()); note = 'Link copied.'; } catch (e) { note = 'Copy it from the line above.'; } showRoom(); } });
		items.push({ text: 'Leave the room', cls: 'bal-back', id: 'ds-coop-leave', go: leave });
		panel('room', 'Play together', lines, items, null);
	}
	function leave() { leaving = true; wantOpen = false; try { if (ws) ws.close(); } catch (e) { /* closed */ } location.href = '/descent/'; }
	function showMenu() {
		panel('menu', 'Room ' + code, ['The run does not stop: the others play on.'], [
			{ text: 'Back to the run', cls: 'bal-green', id: 'ds-coop-back', go: hide },
			{ text: 'Leave the room', cls: 'bal-red', id: 'ds-coop-leave', go: leave },
		], hide);
	}

	// ---------------------------------------------------------------- the end
	function showEnd() {
		phase = 'end';
		const s = co.state, me = s.team[co.seat], won = s.phase === 'won', gold = s.team.reduce((n, t) => n + t.p.gold, 0);
		// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10): each player reports the run with their own ticket; the server pays
		const showPay = () => { const e = document.querySelector('.ds-coop-stars'), w = document.querySelector('.ds-coop-wallet'); if (e && pay) { e.textContent = 'Stars: ' + SP.words(pay); e.dataset.pay = pay.state; } if (w) w.textContent = 'You have ' + Stars.stars().toLocaleString('en') + ' stars.'; };
		if (!paid) { paid = true; const mine = pay = { state: 'wait', worth: E.stars(s) }; SP.claim(net, tk, mine.worth).then((r) => { Object.assign(mine, r); if (pay === mine) showPay(); }); tk = ''; }
		sfx.play(won ? 'chips1' : 'cancel');
		const lines = [[won ? E.BOSS_NAME + ' is beaten.' : (me.death && me.death.text) || (s.death && s.death.text) || 'Everyone is out.', 'ds-recap'],
			'Reached: ' + E.place(s) + ' · ' + clock(s.total),
			'Gold: ' + gold.toLocaleString('en') + ' together (' + s.team.map((t, i) => nameOf(i) + ' ' + t.p.gold.toLocaleString('en')).join(', ') + ')',
			['Stars: ' + SP.words(pay), 'ds-note ds-coop-stars'], ['You have ' + Stars.stars().toLocaleString('en') + ' stars.', 'ds-coop-wallet']];
		panel('end', won ? 'You won' : 'The run is over', lines, [
			{ text: 'Back to the room', cls: 'bal-green', id: 'ds-coop-room', go: () => { note = ''; showRoom(); } },
			{ text: 'Back to camp', cls: 'bal-back', id: 'ds-coop-camp', go: leave },
		], null);
	}

	// ---------------------------------------------------------------- the loop
	let acc = 0, last = performance.now();
	const marks = new Map();   // (a test's: tick -> the state's hash, kept while marks.on)
	/** Whose eyes: mine, or (while I am out) the first partner still standing. */
	const eyes = () => { const s = co.state; if (!s.team[co.seat].out) return co.seat; const i = s.team.findIndex((t) => !t.out); return i < 0 ? co.seat : i; };
	function status() {
		const ss = co.session, s = co.state;
		if (!ss) return '';
		if (ss.desync >= 0) return 'Out of step with the others. This run can not go on.';
		if (ss.broken) return 'The connection broke the run: ' + ss.broken + '.';
		if (!ws || ws.readyState !== 1) return 'Connection lost. Joining again…';
		if (!ss.level()) return 'Catching up…';
		if (co.waiting > 40) { const late = []; for (let i = 0; i < ss.n; i++) if (i !== ss.seat && !ss.has(i, ss.t)) late.push(nameOf(i)); return 'Waiting for ' + (late.join(', ') || 'the others') + '…'; }
		if (s.team[co.seat].out) return 'You are out until the next level. Watching ' + nameOf(eyes()) + '.';
		const gone = []; for (let i = 0; i < ss.n; i++) if (ss.away[i] >= 0) gone.push(nameOf(i));
		return gone.length ? gone.join(', ') + (gone.length > 1 ? ' are' : ' is') + ' away.' : '';
	}
	function frame(now) {
		const dt = Math.min(250, now - last); last = now;
		if (phase === 'run' && co.session) {
			acc += dt;
			let n = 0;
			while (acc >= TICK_MS && n < 5) { co.frame(overlay.hidden ? controls.mask() : 0); acc -= TICK_MS; n++; if (marks.on && co.session.t % 20 === 0 && !marks.has(co.session.t)) marks.set(co.session.t, hashJSON(E.snapshot(co.state))); }
			if (n === 5) acc = 0;
			if (co.over || co.ended) { if (co.state.phase === 'play') { phase = 'room'; note = 'The run was ended.'; showRoom(); } else showEnd(); }
		}
		if (co.state && (phase === 'run' || phase === 'end')) {
			const v = E.viewOf(co.state, eyes()), mine = eyes() === co.seat, pr = mine && overlay.hidden && !v.confirm ? promptFor(v, source) : { text: '', door: false };
			$('ds-buttons').querySelector('[data-b="door"]').hidden = !pr.door;
			R.draw(v, { time: now, prompt: pr.text, calm, names: co.info.names, banner: phase === 'run' ? status() : '', yes: source === 'touch' ? 'Jump' : source === 'pad' ? 'A' : keyLabel('confirm'), no: source === 'touch' ? 'Swing' : source === 'pad' ? 'B' : keyLabel('cancel') });
		} else R.clear();
		requestAnimationFrame(frame);
	}
	window.mpLeaveGuard = () => (phase === 'run' ? { state: 'confirm', message: 'You will leave the run. You can come back to the room by its link.' } : { state: 'ok' });
	window.__descentCoop = { E, phase: () => phase, state: () => co.state, seat: () => co.seat, view: () => (co.state ? E.viewOf(co.state, eyes()) : null), session: () => co.session, co, lobby: () => lobby, code: () => code, marks, socket: () => ws, mask: controls.mask, status, shown: () => shown, hash: () => (co.state ? hashJSON(E.snapshot(co.state)) : 0), relay };
	requestAnimationFrame(frame);

	// ---------------------------------------------------------------- boot
	try { net = await import('./net.js'); } catch (e) { net = null; }
	if (!net || !net.isLoggedIn()) { showSignIn(); return; }
	if (/^[A-HJKMNP-Z2-9]{5}$/.test(code)) join(code); else showDoor(code ? 'There is no room with the code ' + code + '.' : '');
}
