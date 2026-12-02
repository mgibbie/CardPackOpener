// b333ps/js/coopmode.js — played together: the room and the wire. (Plans/B333PS_SIMULATOR_PLAN.md section 8.)
// /b333ps/city.html?coop=1 opens the door (make a room, or join one with its code); ?room=<CODE> walks straight in.
// The rules of playing together are coop.js; city.js draws the others and shares the orders. This is the account, the
// room's panel, and the socket.
//
//   SIGN IN     a room is made and joined by an account (the site's API gives each member a seat and a ticket:
//               descent-coop-create / -join with game 'b333ps'; the relay checks the ticket)
//   THE ROOM    its code and a link to send. There is no "start": whoever is in the room is in the city, and anyone
//               may come or go at any time. Driving to another region reloads the page; it joins again by itself
//   THE WIRE    the relay's `say` (server/relay/room.mjs): what I send goes to every other member as it is
//   A DROP      the page joins again by itself; meanwhile the others stop seeing me, and I them
//
//   const mode = await startCoop({ params, pop, sfx })      (null if this page is not asked to play together)
//   mode.coop       coop.js's object once in the room, else null       mode.take() -> the events heard since last asked
//   mode.modal()    its panel is up        mode.action(action) -> handled        mode.label() -> a line for the corner
// Test hook: window.__b333psCoop.
import { makeCoop } from './coop.js';

const RELAY_LIVE = 'wss://magepunk-relay.mgibbie.workers.dev';
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

export async function startCoop({ params, pop, sfx }) {
	let code = (params.get('room') || '').toUpperCase();
	if (!params.has('coop') && !code) return null;
	const MP = await import('/battlecards/mpmode.js'), { askText } = await import('/site/osk.js');
	const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
	const relay = (local && params.get('relay')) || RELAY_LIVE;   // (a local page may name a local relay: server/relay/dev.mjs)
	const page = location.pathname, solo = () => { location.href = page; };

	// ---------------------------------------------------------------- the panel: a title, lines, and buttons the keys work
	const overlay = el('div', 'b3-overlay'), box = el('div', 'bal-panel b3-panel');
	overlay.id = 'b3-coop'; overlay.hidden = true; overlay.append(box); document.body.append(overlay);
	box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
	sfx.wire(overlay);
	const roomBtn = document.getElementById('b3-room-btn');
	let focus = 0, shown = '', onBack = null;
	const buttons = () => [...box.querySelectorAll('button:not([disabled]), a.bal-btn')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('b3-focus', k === focus)); };
	function panel(name, title, lines, items, back) {
		const keep = shown === name ? focus : 0;
		shown = name; onBack = back || null; box.textContent = '';
		box.append(el('h2', 'bal-h2', title));
		for (const l of lines) box.append(el('p', 'b3-note', l));
		const col = el('div', 'b3-col');
		for (const it of items) {
			const b = it.href ? el('a', 'bal-btn ' + (it.cls || 'bal-blue'), it.text) : el('button', 'bal-btn ' + (it.cls || 'bal-blue'), it.text);
			if (it.href) b.href = it.href; else b.addEventListener('click', () => it.go());
			if (it.id) b.id = it.id;
			col.append(b);
		}
		box.append(col); overlay.hidden = false;
		setFocus(Math.min(keep, Math.max(0, buttons().length - 1)));
	}
	const hide = () => { overlay.hidden = true; shown = ''; onBack = null; };

	// ---------------------------------------------------------------- state
	let seat = -1, key = '', ws = null, lobby = null, wantOpen = false, tries = 0, coop = null, heard = [], wasHere = '';
	const myName = () => (MP.cachedState() && MP.cachedState().username) || 'you';
	const link = () => location.origin + page + '?room=' + code;
	const say = (d) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ k: 'say', d })); };

	// ---------------------------------------------------------------- the screens
	function showSignIn() {
		panel('signin', 'Play together', ['Sign in to make or join a room. A room is for 2 to 4 players, each on their own screen, in one city.'], [
			{ text: 'Sign in', cls: 'bal-green', href: '/login/?next=' + encodeURIComponent(location.pathname + location.search) },
			{ text: 'Play alone', cls: 'bal-back', go: solo },
		], solo);
	}
	function showDoor(msg) {
		panel('door', 'Play together', [msg || '2 to 4 players, each on their own screen, in one city. You see each other drive, you share the orders on offer (one each: nobody takes yours), and the weather is the same for everyone. Your money, rank and save stay your own. Make a room and send its link, or join one with its code.'], [
			{ text: 'Make a room', cls: 'bal-green', id: 'b3-coop-make', go: make },
			{ text: 'Join with a code', cls: 'bal-blue', id: 'b3-coop-join', go: async () => { const v = await askText({ title: 'The room\'s code (5 letters)', maxLength: 5, upper: true }); if (v) join(String(v).trim().toUpperCase()); } },
			{ text: 'Play alone', cls: 'bal-back', go: solo },
		], solo);
	}
	function showRoom() {
		const who = (lobby && lobby.who) || [], others = coop ? coop.peers : [];
		const where = (s) => { const p = others.find((q) => q.seat === s); return p && p.region ? ' · ' + p.region : ''; };
		panel('room', 'Room ' + code, [
			'Send this link, or the code ' + code + ': ' + link(),
			who.length < 2 ? 'Nobody else is here yet. You can drive while you wait.' : 'Here: ' + who.map((w) => w.name + (w.seat === seat ? ' (you)' : where(w.seat))).join(', '),
			ws && ws.readyState === 1 ? '' : 'The connection dropped. Joining again…',
		].filter(Boolean), [
			{ text: 'Drive', cls: 'bal-green', id: 'b3-coop-drive', go: hide },
			{ text: 'Copy the link', cls: 'bal-blue', id: 'b3-coop-copy', go: async () => { try { await navigator.clipboard.writeText(link()); pop('Link copied'); } catch (e) { pop('Copy it from the panel'); } } },
			{ text: 'Leave the room', cls: 'bal-red', id: 'b3-coop-leave', go: leave },
		], hide);
	}
	async function make() {
		panel('wait', 'Play together', ['Making a room…'], []);
		const r = await MP.call('descent-coop-create', { game: 'b333ps' }).catch(() => null);
		if (!r || !r.ok) { showDoor('The room could not be made. Try again.'); return; }
		enter(r, true);
	}
	async function join(c) {
		panel('wait', 'Play together', ['Joining ' + c + '…'], []);
		const r = await MP.call('descent-coop-join', { code: c, game: 'b333ps' }).catch(() => null);
		if (!r || !r.ok) { showDoor(r && /full/.test(r.error || '') ? 'That room is full (4 players).' : r && /another game/.test(r.error || '') ? 'The room ' + c + ' is for another game.' : 'There is no room with the code ' + c + '.'); return; }
		enter(r, false);
	}
	function enter(r, made) {
		code = r.code; seat = r.seat; key = r.key;
		try { history.replaceState(null, '', page + '?room=' + code + (params.get('relay') ? '&relay=' + encodeURIComponent(params.get('relay')) : '')); } catch (e) { /* a sandboxed frame */ }
		coop = makeCoop({ seat, name: myName(), send: say, now: () => performance.now() });
		wantOpen = true; tries = 0; open();
		if (roomBtn) { roomBtn.hidden = false; roomBtn.textContent = 'Room ' + code; }
		if (made) showRoom(); else hide();
	}
	function leave() { wantOpen = false; if (ws) try { ws.close(); } catch (e) { /* closed */ } solo(); }

	// ---------------------------------------------------------------- the wire
	function open() {
		if (!wantOpen || (ws && ws.readyState <= 1)) return;
		const sock = new WebSocket(relay + '/room/' + code);
		ws = sock;
		sock.addEventListener('open', () => { tries = 0; sock.send(JSON.stringify({ k: 'join', seat, key })); });
		sock.addEventListener('message', (ev) => {
			if (sock !== ws) return;
			let msg; try { msg = JSON.parse(ev.data); } catch (e) { return; }
			if (msg.k === 'lobby') {
				lobby = msg; coop.lobby(msg.who);
				const here = (msg.who || []).filter((w) => w.seat !== seat).map((w) => w.name).sort().join(', ');
				if (wasHere && here.length < wasHere.length) pop('Someone left the room'); wasHere = here;
				if (shown === 'room') showRoom();
			} else if (msg.k === 'say') heard.push(...coop.receive(msg.from, msg.d));
			else if (msg.k === 'no' && msg.why === 'key') { wantOpen = false; coop = null; if (roomBtn) roomBtn.hidden = true; showDoor('This room would not let you in. Join it again from its link.'); }
		});
		sock.addEventListener('close', () => {
			if (sock !== ws) return;
			ws = null;
			if (!wantOpen) return;
			if (shown === 'room') showRoom();
			if (!document.hidden) setTimeout(open, Math.min(4000, 400 * ++tries));
		});
	}
	addEventListener('visibilitychange', () => { if (!document.hidden && wantOpen && !ws) open(); });
	if (roomBtn) roomBtn.addEventListener('click', () => { if (overlay.hidden) showRoom(); else hide(); });

	const mode = {
		get coop() { return coop; }, get code() { return code; }, get seat() { return seat; },
		take() { const out = heard; heard = []; return out; },
		modal: () => !overlay.hidden,
		action(a) {
			if (overlay.hidden) return false;
			if (a === 'up' || a === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); }
			else if (a === 'down' || a === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); }
			else if (a === 'confirm') { const b = buttons()[focus]; if (b) b.click(); }
			else if ((a === 'cancel' || a === 'menu') && onBack) onBack();
			return true;
		},
		label() { if (!coop) return ''; const n = coop.peers.length; return 'Room ' + code + ' · ' + (ws && ws.readyState === 1 ? (n ? n + 1 + ' here' : 'waiting for someone') : 'joining again…'); },
		showRoom, hide, online: () => !!ws && ws.readyState === 1, shown: () => shown, lobby: () => lobby, link,
		drop() { if (ws) ws.close(); },   // (a test's: the wire closes as if it had dropped)
	};
	window.__b333psCoop = mode;

	if (!MP.hasToken()) showSignIn();
	else if (code) await join(code);
	else showDoor();
	return mode;
}
