// flatlands/js/coopmode.js — Flatlands, played together (Plans/FLATLANDS_PLAN.md stage 10): /flatlands/?coop=1 and
// /flatlands/?room=<CODE>. main.js is still the page (the buttons, the view, the pack); this is the room and the wire.
//
// 2 to 4 players, each in their own browser, in ONE world: the host's. Only input words are sent (colock.js); every
// browser runs the whole world, so all see the same one. The relay is Descent's (server/relay/), unchanged.
//
//   SIGN IN      a room is made and joined by an account (the site's API gives each member a seat and a ticket)
//   THE ROOM     its code and a link to share; who is here; the host (the lowest seat here) starts the session
//   THE WORLD    is the host's own, as their device holds it. Each guest comes in with their own CHARACTER (pack, what
//                they wear, health, mana), at the world's start. The host's page makes the session's first state and
//                hands it to the others through the site (flatlands-coop-put / -get).
//   SAVING       the host's device keeps the world (every 30 s, and at the end). A guest's device keeps their
//                character: it goes back into their own world, which is otherwise untouched. Before the first write,
//                the device's save as it was is kept one step back (PRE below).
//   A DROP       the page joins again by itself: the relay hands it a keyframe and the words since, and it catches up.
//                Meanwhile that player's body is out of the world: it does not move and nothing hurts it.
//   THE END      the host ends the session for everyone; anyone may leave. The menu does not stop the world.
//   WATCHED      a session is shown live as a world played alone is (main.js; replay.js Lanes): each player's friends
//                watch through that player's eyes. No replay is kept of it, and no bets are taken on it (owner, 2026-12-01).
//   JOINING LATE the host's page ends the session and starts it again with the newcomer in it (letIn below): everyone
//                else stands where they stood. A second or two's pause.
//
// Test hook: window.__flatlandsCoop.
import { askText } from '/site/osk.js';
import { Run, hashJSON } from '/site/plat/tape.js';
import { freshSeed } from '/site/plat/rng.js';
import { LS } from '/descent/js/lockstep.js';
import { CoopRun, pack } from './colock.js';
import { worldId, WORLDSAVE_FORMAT } from './worldsave.js';

const RELAY_LIVE = 'wss://magepunk-relay.mgibbie.workers.dev';
export const PRE = 'magepunk_flatlands_precoop_v1';      // the device's save as it was before a co-op session first wrote to it
const SESSION = 'magepunk_flatlands_coop_v1';            // { code, id, carry, from, backed }: what this device knows of the session it is in
const WHY = { alone: 'A session needs at least 2 players here.', host: 'Only the host can start.', playing: 'A session is already under way.', key: 'This room would not let you in. Join it again from its link.' };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function start(api) {
	const { E, params, KEY, lsGet, lsSet, sfx, toast } = api;
	const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
	const relay = (local && (params.get('relay') || lsGet('magepunk_flatlands_relay'))) || RELAY_LIVE;   // (a local page may name a local relay: server/relay/dev.mjs)

	// ---------------------------------------------------------------- a panel: a title, lines, and buttons the keys work
	const overlay = el('div', 'fl-overlay'), box = el('div', 'bal-panel fl-panel');
	overlay.id = 'fl-coop'; overlay.hidden = true; overlay.append(box); document.body.append(overlay);
	box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true');
	sfx.wire(overlay);
	const banner = el('div', 'fl-coop-status'); banner.id = 'fl-coop-status'; banner.hidden = true; banner.setAttribute('role', 'status'); document.body.append(banner);
	let focus = 0, shown = '', onBack = null;
	const buttons = () => [...box.querySelectorAll('button:not([disabled]), a.bal-btn')];
	const setFocus = (i) => { const b = buttons(); if (!b.length) return; focus = (i + b.length) % b.length; b.forEach((x, k) => x.classList.toggle('fl-focus', k === focus)); };
	/** Shows a panel. lines: strings (or [text, class]); items: [{ text, cls, go, off, href, id }]. back: what Cancel does. */
	function panel(name, title, lines, items, back) {
		const keep = shown === name ? focus : 0;
		shown = name; onBack = back || null;
		box.textContent = '';
		box.append(el('h2', 'bal-h2', title));
		for (const l of lines) box.append(Array.isArray(l) ? el('p', l[1], l[0]) : el('p', 'fl-note', l));
		const col = el('div', 'fl-col');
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
	function action(a) {
		if (a === 'up' || a === 'left') { setFocus(focus - 1); sfx.play('button', 1.2, 0.5); return true; }
		if (a === 'down' || a === 'right') { setFocus(focus + 1); sfx.play('button', 1.2, 0.5); return true; }
		if (a === 'confirm') { const b = buttons()[focus]; if (b) b.click(); return true; }
		if (a === 'cancel' || a === 'menu') { if (onBack) onBack(); return true; }
		return true;
	}

	// ---------------------------------------------------------------- my own world and character (this device's save)
	// home: { run, id, solo, locked }. locked: the device holds a save this page can not read: it is never written over.
	let home = null, backed = false, myChar = '', lastChar = '';
	function loadHome() {
		const raw = lsGet(KEY);
		if (raw) {
			try {
				const j = JSON.parse(raw);
				if (!j || j.v !== 1) throw new Error('a save of format ' + (j && j.v));
				const res = Run.resume(E.ENGINE, j.save);
				return { run: res.run, id: typeof j.id === 'string' && j.id ? j.id : worldId(res.run.state.seed, j.at || Date.now(), 0), solo: !!j.solo, locked: false };
			} catch (e) { console.warn('[flatlands co-op] this device\'s world could not be read; it is left as it is', e); }
			const run = new Run(E.ENGINE, E.newGame(freshSeed()));
			return { run, id: '', solo: false, locked: true };
		}
		const run = new Run(E.ENGINE, E.newGame(freshSeed()));
		return { run, id: worldId(run.state.seed, Date.now(), Math.floor(Math.random() * 0xffffffff)), solo: false, locked: false };
	}
	function writeHome() {
		if (!home || home.locked) return false;
		if (!backed) { const raw = lsGet(KEY); if (raw) lsSet(PRE, raw); backed = true; if (co.info) remember(); }   // (once a session: what was there stays one step back)
		return lsSet(KEY, JSON.stringify({ v: 1, at: Date.now(), id: home.id, solo: home.solo ? 1 : 0, save: home.run.save() }));
	}
	const charText = (state, seat) => { const c = E.charOf(state, seat); c.hp = Math.max(1, c.hp); return JSON.stringify(c); };
	async function sendChar() {
		myChar = charText(home.run.state, 0);
		const r = await net.call('flatlands-coop-put', { code, what: 'char', char: myChar }).catch(() => null);
		return !!(r && r.ok);
	}

	// ---------------------------------------------------------------- state
	let net = null, code = (params.get('room') || '').toUpperCase(), seat = -1, key = '', ws = null, lobby = null, phase = 'boot', note = '', wantOpen = false, tries = 0, leaving = false;
	let carry = false, from = 0, starting = null;   // starting: the 'run' being begun (what the relay sends meanwhile waits in co.held)
	const co = new CoopRun(E, hashJSON, (msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); });
	const facade = { get state() { return co.state; } };
	co.before = api.before || null; co.after = api.after || null;   // (main.js notes each tick, for what a watcher is sent)
	const say = (msg) => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg)); };
	const nameOf = (i) => (co.info && co.info.names[i]) || 'P' + (i + 1);
	const link = () => location.origin + '/flatlands/?room=' + code;
	const remember = () => lsSet(SESSION, JSON.stringify({ code, id: co.info ? co.info.id : -1, carry, from, backed }));
	const recall = (id) => { try { const j = JSON.parse(lsGet(SESSION) || 'null'); return j && j.code === code && j.id === id ? j : null; } catch (e) { return null; } };

	// ---------------------------------------------------------------- the screens before a session
	function showSignIn() {
		phase = 'signin';
		panel('signin', 'Play together', ['Sign in to make or join a room. A room is for 2 to 4 players, in one world.'], [
			{ text: 'Sign in', cls: 'bal-green', href: '/login/?next=' + encodeURIComponent(location.pathname + location.search) },
			{ text: 'Back to your world', cls: 'bal-back', href: '/flatlands/' },
		], () => { location.href = '/flatlands/'; });
	}
	function showDoor(msg) {
		phase = 'door';
		panel('door', 'Play together', [msg || '2 to 4 players, each on their own screen, in one world: the host\'s. Everyone brings their own character. Make a room and send its link, or join one with its code.'], [
			{ text: 'Make a room', cls: 'bal-green', id: 'fl-coop-make', go: make },
			{ text: 'Join with a code', cls: 'bal-blue', id: 'fl-coop-join', go: async () => { const v = await askText({ title: 'The room\'s code (5 letters)', maxLength: 5, upper: true }); if (v) join(String(v).trim().toUpperCase()); } },
			{ text: 'Back to your world', cls: 'bal-back', href: '/flatlands/' },
		], () => { location.href = '/flatlands/'; });
	}
	async function make() {
		panel('wait', 'Play together', ['Making a room…'], []);
		const r = await net.call('descent-coop-create', { game: 'flatlands' }).catch(() => null);
		if (!r || !r.ok) { showDoor('The room could not be made. Try again.'); return; }
		enter(r);
	}
	async function join(c) {
		panel('wait', 'Play together', ['Joining ' + c + '…'], []);
		const r = await net.call('descent-coop-join', { code: c, game: 'flatlands' }).catch(() => null);
		if (!r || !r.ok) { showDoor(r && /full/.test(r.error || '') ? 'That room is full (4 players).' : r && /another game/.test(r.error || '') ? 'The room ' + c + ' is for another game.' : 'There is no room with the code ' + c + '.'); return; }
		enter(r);
	}
	async function enter(r) {
		code = r.code; seat = r.seat; key = r.key;
		try { history.replaceState(null, '', '/flatlands/?room=' + code + (params.get('relay') ? '&relay=' + encodeURIComponent(params.get('relay')) : '')); } catch (e) { /* a sandboxed frame */ }
		if (!home) home = loadHome();
		if (!(await sendChar())) { showDoor('Your character could not be sent to the room. Try again.'); return; }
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
			if (msg.k === 'lobby') { lobby = msg; if (phase !== 'run' && phase !== 'starting') showRoom(); else letIn(); }
			else if (msg.k === 'no') { note = WHY[msg.why] || 'That was refused.'; if (msg.why === 'key') { wantOpen = false; showDoor(note); } else if (phase === 'room') showRoom(); }
			else if (msg.k === 'run') begin(msg, sock);
			else co.receive(msg);
		});
		sock.addEventListener('close', () => {
			if (sock !== ws) return;
			ws = null; starting = null; co.held = null;
			if (!wantOpen || leaving) return;
			// the wire dropped: join again (the relay hands the session back). Not while the page is hidden.
			if (phase === 'room' || phase === 'starting') panel('wait', 'Room ' + code, ['The connection dropped. Joining again…'], [{ text: 'Back to your world', cls: 'bal-back', href: '/flatlands/' }]);
			if (!document.hidden) setTimeout(open, Math.min(4000, 400 * ++tries));
		});
	}
	addEventListener('visibilitychange', () => { if (!document.hidden && wantOpen && !ws) open(); });

	/** The host's page makes the world a session begins from: the host's own, with a body for each guest. -> JSON text | null */
	async function compose(msg) {
		const r = await net.call('flatlands-coop-get', { code, what: 'chars' }).catch(() => null), chars = (r && r.chars) || [];
		const charOf = (roomSeat) => { let c = null; try { c = JSON.parse(chars[roomSeat]); } catch (e) { c = null; } return c && E.okChar(c) ? c : null; };   // (a character that did not arrive, or is not one: a new one, which that guest's page will not carry home)
		let st, kept = [msg.order[0]];
		const go = admit; admit = null;
		if (go && go.order[0] === msg.order[0]) {
			// someone is being let into a session that was under way: everyone who was in it stands where they stood
			st = E.restore(go.snap);
			const from = msg.order.map((seat) => go.order.indexOf(seat));
			E.reseat(st, from, msg.order.map((seat, i) => (from[i] < 0 ? charOf(seat) : null)));
			kept = msg.order.filter((seat) => go.order.includes(seat));
		} else {
			st = E.restore(E.snapshot(home.run.state));
			for (let i = 1; i < msg.order.length; i++) E.join(st, charOf(msg.order[i]));
		}
		const snap = await pack(JSON.stringify(E.snapshot(st)));
		if (snap.length > LS.SNAP_MAX) return null;
		const put = await net.call('flatlands-coop-put', { code, what: 'start', id: msg.seed, snap, kept }).catch(() => null);
		keptSeats = kept;
		return put && put.ok ? snap : null;
	}
	/** A guest's page (or anyone back before the relay holds a keyframe) takes the session's start from the site. */
	async function fetchStart(msg, sock) {
		for (let i = 0; i < 60 && sock === ws; i++) {
			const r = await net.call('flatlands-coop-get', { code, what: 'start' }).catch(() => null);
			if (r && r.id === msg.seed && typeof r.snap === 'string') { keptSeats = Array.isArray(r.kept) ? r.kept : []; return r.snap; }
			await sleep(400);
		}
		return null;
	}
	async function begin(msg, sock) {
		starting = msg; co.held = null; co.hold(); keptSeats = null;
		// (the relay takes a member who says nothing for 4 s as gone: while the world is fetched, a word a second)
		const beat = setInterval(() => { if (starting === msg && sock === ws) say({ k: 'ping' }); else clearInterval(beat); }, 1000);
		const fresh = !msg.take.snap && msg.take.at === 0;
		if (phase !== 'run') { phase = 'starting'; panel('wait', 'Room ' + code, [msg.you === 0 && fresh ? 'Opening your world to the others…' : 'Fetching the world…'], []); }
		let snap = msg.take.snap;
		if (!snap) {
			const known = recall(msg.seed);
			// (the host's page makes the start once; a host who reloads before the first keyframe fetches it like anyone)
			snap = msg.you === 0 && fresh && !known ? await compose(msg) : await fetchStart(msg, sock);
		}
		if (sock !== ws || starting !== msg) return;   // (the wire dropped meanwhile: the next 'run' begins again)
		if (!snap) {
			starting = null; co.held = null;
			note = msg.you === 0 ? 'This world could not be opened to the others (it may be too big to send, even packed).' : 'The world did not arrive.';
			if (msg.you === 0) say({ k: 'end' });
			phase = 'room'; showRoom();
			return;
		}
		try { await co.open(msg, snap); } catch (e) { console.warn('[flatlands co-op]', e); starting = null; co.held = null; note = 'The world that arrived is not this session\'s.'; phase = 'room'; showRoom(); return; }
		if (sock !== ws || starting !== msg) return;
		starting = null;
		if (!msg.take.snap && co.first()) co.key();   // (the relay keeps it for whoever comes back)
		pushedAt = Date.now();   // (the first send to the account: a minute in)
		const known = recall(msg.seed);
		if (!known) backed = false;   // (a session this device was not in yet: its first write keeps what was here before)
		if (known) { carry = !!known.carry; from = known.from | 0; backed = backed || !!known.backed; }   // (this device was in this session before the page loaded: if it wrote here then, what it held before the session is already kept)
		else if (msg.take.at === 0 && co.seat !== 0 && carried && carried.code === code) {
			// (was I in the session this one carries on from? The start says whose bodies came over; one handed over by the relay does not, so it is asked)
			if (!keptSeats) { const r = await net.call('flatlands-coop-get', { code, what: 'start' }).catch(() => null); keptSeats = r && r.id === msg.seed && Array.isArray(r.kept) ? r.kept : []; }
			const mine = keptSeats.includes(seat);
			carry = mine ? carried.carry : charText(co.state, co.seat) === myChar; from = mine ? carried.from : co.state.t;
			if (mine) backed = carried.backed;   // (the same stay in this world: what the device held before it is already kept)
		}
		else if (msg.take.at === 0) { carry = co.seat === 0 || charText(co.state, co.seat) === myChar; from = co.seat === 0 ? -1 : co.state.t; }   // (the world before its first tick: is the body in my seat the character I sent?)
		else { carry = co.seat === 0; from = co.seat === 0 ? -1 : co.state.t; }   // (back in a session this device has no note of: a guest's character is not carried home)
		remember();
		lastChar = '';
		if (co.seat !== 0 && !carry) toast('Your character did not reach the host in time: what you gather in this session will not be kept.');
		phase = 'run'; note = ''; hide();
		endBtn.hidden = co.seat !== 0; leaveBtn.hidden = false; armed = false; endBtn.textContent = END;
		api.setRun(facade);
	}

	function showRoom() {
		phase = 'room';
		const who = (lobby && lobby.who) || [], host = who.length ? Math.min(...who.map((w) => w.seat)) : 0, mine = lobby ? lobby.you : seat, hostName = (who.find((w) => w.seat === host) || {}).name || 'the host';
		const lines = [['Room ' + code, 'fl-note fl-wallet'], 'Send this link to the others: ' + link()];
		for (const w of who) lines.push([(w.seat === host ? '★ ' : '') + w.name + (w.seat === mine ? ' (you)' : '') + (w.seat === host ? ' · their world' : ''), 'fl-note fl-coop-who']);
		if (lobby && lobby.run) lines.push(mine > host ? 'A session is under way. The host\'s page is letting you in…' : 'A session is under way without you. You can join the next one.');
		else if (mine !== host) lines.push('Waiting for ' + hostName + ' to start. You will bring your own character into their world.');
		else if (who.length < 2) lines.push('Waiting for someone to join.');
		else lines.push('You are the host: the session is played in your world, and your device keeps it.');
		if (home && home.locked) lines.push(['This device holds a world this page can not read. It is left as it is: nothing from this session will be saved here.', 'fl-note fl-coop-note']);
		if (note) lines.push([note, 'fl-note fl-coop-note']);
		const items = [];
		if (mine === host && !(lobby && lobby.run)) items.push({ text: 'Start (' + who.length + ' players)', cls: 'bal-green', id: 'fl-coop-start', off: who.length < 2, go: () => { note = ''; say({ k: 'start', seed: freshSeed() >>> 0, rev: E.RULES_REV }); } });
		items.push({ text: 'Copy the link', cls: 'bal-blue', id: 'fl-coop-copy', go: async () => { try { await navigator.clipboard.writeText(link()); note = 'Link copied.'; } catch (e) { note = 'Copy it from the line above.'; } showRoom(); } });
		items.push({ text: 'Leave the room', cls: 'bal-back', id: 'fl-coop-leave', go: leave });
		panel('room', 'Play together', lines, items, null);
	}
	function leave() {
		save(); leaving = true; wantOpen = false;
		try { if (ws) ws.close(); } catch (e) { /* closed */ }
		// (what is mine goes to the account before the page goes: a moment's wait, no more)
		Promise.race([pushHome(true), sleep(2500)]).catch(() => {}).then(() => { location.href = '/flatlands/'; });
	}
	// ---------------------------------------------------------------- the account: this device's world is kept there too
	// (as solo play does, worldsave.js: fl:<user>:world). The host's is the session's world; a guest's is their own, with
	// their character as it is now. Once a minute while playing, and when a session ends or is left. A practice world
	// (one started from a link's seed) stays on the device, as it does solo.
	let pushing = false, pushedAt = 0, pushedTotal = -1, pushes = 0, toldOther = false;
	async function pushHome(now) {
		if (!net || !home || home.locked || home.solo || !home.id || pushing) return false;
		const st = home.run.state;
		if (st.t === pushedTotal || (!now && Date.now() - pushedAt < 60000)) return false;
		pushing = true; pushedAt = Date.now();
		try {
			const world = { v: WORLDSAVE_FORMAT, id: home.id, seed: st.seed, total: st.t, at: Date.now(), save: { ...home.run.save(), guard: null } };
			const r = await net.call('flatlands-world-put', { world });
			if (r && (r.kept === 'write' || r.kept === 'same')) { pushedTotal = world.total; pushes++; return true; }
			if (r && r.kept === 'other' && !toldOther) { toldOther = true; toast('Your account holds another world. This one stays on this device; choose which to keep from your own world\'s menu.'); }
			return false;
		} catch (e) { return false; } finally { pushing = false; }
	}

	// ---------------------------------------------------------------- saving: the host keeps the world, a guest their character
	function save() {
		if (!co.state || !home || phase !== 'run') return false;
		if (co.seat === 0) {
			const st = E.restore(E.soloOf(E.snapshot(co.state)));
			home.run = new Run(E.ENGINE, st, { total: st.t });
			const ok = writeHome(); pushHome(false);
			return ok;
		}
		if (!carry) return false;
		const text = charText(co.state, co.seat);
		if (text === lastChar) return true;
		lastChar = text;
		if (!E.okChar(JSON.parse(text))) { carry = false; remember(); toast('Your character in this session is not one this game can keep. Your own world is left as it was.'); return false; }   // (never written home unchecked)
		E.setChar(home.run.state, 0, JSON.parse(text));
		home.run.tick(0); home.run.keyframe();   // (a tick on: the world is "further on", so the account takes it over what it holds)
		const ok = writeHome(); pushHome(false);
		return ok;
	}
	/** The session is over (the host ended it, or the wire says so): what is mine is saved, and the room is a room again. */
	function finish(why) {
		save();
		carried = { code, carry, from, backed };
		if (admitting && co.seat === 0 && co.state) admit = { order: co.info.order.slice(), snap: E.snapshot(co.state) };
		api.setRun(null);
		co.state = null; co.session = null;
		endBtn.hidden = true; leaveBtn.hidden = true; banner.hidden = true;
		lsSet(SESSION, 'null');
		pushHome(true);
		note = why; phase = 'room';
		sendChar().catch(() => {});   // (my character as it is now, for the next session)
		if (admitting) {
			// (the session was ended only to let someone in: it starts again at once, everyone where they stood)
			admitting = false;
			panel('wait', 'Room ' + code, ['Letting ' + (joiner || 'someone') + ' in…'], []);
			phase = 'starting';
			setTimeout(() => say({ k: 'start', seed: freshSeed() >>> 0, rev: E.RULES_REV }), 300);
			return;
		}
		showRoom();
	}
	// ---------------------------------------------------------------- someone joins a session that is under way
	// The relay seats a run's players when it starts, so the host's page ends the session and starts it again with the
	// newcomer in it. Everyone else stands where they stood (engine.js reseat); it is a second or two's pause.
	let admitting = false, admit = null, joiner = '', keptSeats = null, carried = null;
	function letIn() {
		if (phase !== 'run' || co.seat !== 0 || admitting || !lobby || !co.info || starting) return;
		const fresh = (lobby.who || []).filter((w) => !co.info.order.includes(w.seat) && w.seat > seat);
		if (!fresh.length) return;
		admitting = true; joiner = fresh.map((w) => w.name).join(', ');
		toast(joiner + (fresh.length > 1 ? ' are' : ' is') + ' joining: a moment\'s pause.');
		setTimeout(() => { if (phase === 'run' && co.seat === 0 && !co.ended) { save(); say({ k: 'end' }); } else admitting = false; }, 1200);
	}

	// ---------------------------------------------------------------- in the menu (main.js's pause panel): the way out
	const END = 'End the session for everyone';
	let armed = false;
	const endBtn = el('button', 'bal-btn bal-red', END), leaveBtn = el('button', 'bal-btn bal-back', 'Leave the session');
	endBtn.id = 'fl-coop-end'; leaveBtn.id = 'fl-coop-out'; endBtn.hidden = true; leaveBtn.hidden = true;
	endBtn.addEventListener('click', () => { if (!armed) { armed = true; endBtn.textContent = 'End it for everyone? Press again'; return; } armed = false; endBtn.textContent = END; save(); say({ k: 'end' }); });
	leaveBtn.addEventListener('click', leave);
	api.pauseCol.append(endBtn, leaveBtn);

	// ---------------------------------------------------------------- what the page asks
	function status() {
		const ss = co.session;
		if (!ss || phase !== 'run') return '';
		if (ss.desync >= 0) return 'Out of step with the others. Leave and join again.';
		if (ss.broken) return 'The connection broke the session: ' + ss.broken + '. Leave and join again.';
		if (!ws || ws.readyState !== 1) return 'Connection lost. Joining again…';
		if (!ss.level()) return 'Catching up…';
		if (co.waiting > 40) { const late = []; for (let i = 0; i < ss.n; i++) if (i !== ss.seat && !ss.has(i, ss.h)) late.push(nameOf(i)); return 'Waiting for ' + (late.join(', ') || 'the others') + '…'; }
		const gone = []; for (let i = 0; i < ss.n; i++) if (ss.away[i] >= 0) gone.push(nameOf(i));
		return gone.length ? gone.join(', ') + (gone.length > 1 ? ' are' : ' is') + ' away.' : '';
	}
	const marks = new Map();   // (a test's: tick -> the world's hash, kept while marks.on)
	const me = {
		shown: () => !overlay.hidden, action,
		running: () => phase === 'run' && !!co.session && !starting,
		frame: (word) => { const n = co.frame(word); if (marks.on && n && co.session.t % 20 === 0 && !marks.has(co.session.t)) marks.set(co.session.t, hashJSON(E.snapshot(co.state))); return n; },
		act: (word) => co.act(word),
		save,
		/** Does a milestone reached at this tick pay me? (The host: any of their world's. A guest: one reached while they are in it.) */
		counts: (tick) => phase === 'run' && (co.seat === 0 || (carry && tick > from)),
		names: () => (co.info ? co.info.names : null),
		/** Once a frame. */
		tend() {
				if (phase === 'run' && co.ended) { finish(admitting ? '' : 'The session was ended.'); return; }
			const text = status();
			if (banner.textContent !== text) banner.textContent = text;
			banner.hidden = !text;
		},
	};
	window.__flatlandsCoop = { E, me, co, marks, letIn, pushHome, pushes: () => pushes, phase: () => phase, code: () => code, seat: () => seat, lobby: () => lobby, socket: () => ws, status, shown: () => shown, home: () => home, carry: () => carry, from: () => from, relay, hash: () => (co.state ? hashJSON(E.snapshot(co.state)) : 0), PRE };

	// ---------------------------------------------------------------- boot
	(async () => {
		try { net = await import('./net.js'); } catch (e) { net = null; }
		if (!net || !net.isLoggedIn()) { showSignIn(); return; }
		if (/^[A-HJKMNP-Z2-9]{5}$/.test(code)) join(code); else showDoor(code ? 'There is no room with the code ' + code + '.' : '');
	})();
	return me;
}
