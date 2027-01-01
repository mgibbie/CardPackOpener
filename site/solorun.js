// site/solorun.js — the shell a single-player RUN game sits in (Inkwell, Loaded, Deepvein: owner, 2026-12-09). Marblefall
// was written first and carries its own copy of this; these games share it, because everything here is the same for
// each of them: the menu, the save, a run's stars, the live broadcast with its bet report, the watch page, the replay
// viewer with its moment links, the dialogs, and the keyboard / controller focus ring. The game supplies its rules
// (a pure engine) and its table.
//
//   startSolo(G) -> ctx
//   G = {
//     id, name, tagline,                 'inkwell', 'Inkwell', one line under the logo
//     publish, state,                    the server actions: 'publish-inkwell', 'inkwell-state'
//     E,                                 the engine: create(seed) act(S,a) view(S) label(S) serialize restore replay(seed,acts,upTo)
//                                        countActions cleanSeed starsFor(S) fmt STARS LEVELS
//     load?: async () => {},             before anything (a dictionary)
//     howTo: () => html,                 the <li> rows of How to Play
//     build(table, ctx),                 make the table's DOM (once per time the board is opened)
//     render(V, ctx),                    draw a view
//     shown?(prev, V, how, ctx),         a new view arrived ('act' | 'step' | 'snapshot'): start an animation if you like
//     busy?() / skip?(),                 an animation is running / end it now. Call ctx.settle() when one ends by itself.
//     titleArt?: { dir, ground, top, wide, tall },   its drawn title screen (site/titleart.js); without one, the plain menu
//     action?(a, info, ctx) -> bool,     a key or pad action on the table in a normal run; false falls to the focus ring
//     navOn?(V) -> bool,                 the focus ring walks the table's [data-f] buttons (a shop)
//     lost(V) -> text,                   the end screen's line for a lost run
//     overStats?(V) -> [[label, value]], extra rows on the end screen
//     best?(S) -> number, bestLabel?,    a lifetime best kept in the save ('Best word')
//     replayStepMs?,                     the pause between a replay's actions on auto (default 700)
//     toast?(msg),                       the table's own toast for a refusal (else the shell's)
//     fullTable?,                        the table has the whole screen: no top bar (Bubblebop, on Micatro's table, has its own HUD)
//   }
//   ctx = { mode, E, el, ui, S, V, act(a), canPlay(), settle(), render(), toast, modal, closeModal, h, btn, esc, sfx, keyLabel }
//
// Storage (on the magepunk_ prefix, so site/account_silo.js keeps each account's own):
//   magepunk_<id>_v1 {v, ts, run, stats}   _prev_v1 (the rollback point)   _bad_v1 (a save that would not parse)
//   magepunk_<id>_replays_v1 [{seed, actions, level, won, total, stars, when}]   (site/replaylib.js DEVICE_LISTS)
import * as Stars from '/site/stars.js';
import { sfx } from '/site/ui/sfx.js';
import { startInput, keyLabel } from '/site/input.js';
import { clipStart, copyClip } from '/site/clip.js';
import * as MP from '/battlecards/mpmode.js';
import { startPublisher as micPublisher, startSpectate as micSpectate } from '/micatro/js/net.js';
import { titleScreen, titleGround } from '/site/titleart.js';

export { sfx, keyLabel };
export const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const btn = (label, cls, fn) => { const b = h('button', 'bal-btn ' + cls, label); b.type = 'button'; b.dataset.f = '1'; b.addEventListener('click', fn); return b; };
const PARAM_RE = /^([A-Za-z0-9_-]{1,24})\.([A-Za-z0-9_-]{1,6000})$/;
export const parseReplayParam = (p) => { const m = PARAM_RE.exec(String(p || '').trim()); return m ? { seed: m[1], actions: m[2] } : null; };

/** This device's save for game `id` (as Pair of Pears' save.js: never wiped, never migrated, a rollback point kept). */
export function makeSave(id) {
	const SAVE_KEY = 'magepunk_' + id + '_v1', PREV_KEY = 'magepunk_' + id + '_prev_v1', BAD_KEY = 'magepunk_' + id + '_bad_v1', REPLAYS_KEY = 'magepunk_' + id + '_replays_v1';
	const raw = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
	const put = (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } };
	let lastWritten = null;
	function readSave() {
		const r = raw(SAVE_KEY);
		if (r == null) return {};
		try { const o = JSON.parse(r); if (o && typeof o === 'object' && !Array.isArray(o)) return o; } catch (e) { /* below */ }
		if (raw(BAD_KEY) !== r) put(BAD_KEY, r);
		return {};
	}
	function write(patch) {
		const r = raw(SAVE_KEY);
		if (r != null && r !== lastWritten) put(PREV_KEY, r);   // not ours: it is the rollback point
		const cur = readSave();
		const next = JSON.stringify({ ...cur, ...patch, v: Math.max(1, +cur.v || 0), ts: Date.now() });
		const ok = put(SAVE_KEY, next);
		if (ok) lastWritten = next;
		return ok;
	}
	const stats = () => { const s = readSave().stats || {}; return { runs: +s.runs || 0, wins: +s.wins || 0, bestLevel: +s.bestLevel || 0, best: +s.best || 0 }; };
	const listReplays = () => { let l = null; try { l = JSON.parse(raw(REPLAYS_KEY) || 'null'); } catch (e) { l = null; } return Array.isArray(l) ? l.filter((x) => x && PARAM_RE.test(String(x.seed) + '.' + String(x.actions))) : []; };
	return {
		SAVE_KEY, PREV_KEY, BAD_KEY, REPLAYS_KEY, readSave, stats, listReplays,
		loadRun() { const s = readSave(); return s.run && typeof s.run === 'object' ? s.run : null; },
		saveRun: (serialized) => write({ run: serialized || null }),
		clearRun: () => write({ run: null }),
		recordRun(level, won, best) { const s = stats(); return write({ stats: { runs: s.runs + 1, wins: s.wins + (won ? 1 : 0), bestLevel: Math.max(s.bestLevel, level | 0), best: Math.max(s.best, Math.floor(+best) || 0) } }); },
		rollback() { const p = raw(PREV_KEY); return p == null ? false : put(SAVE_KEY, p); },
		addReplay(r) {
			if (!r || !PARAM_RE.test(String(r.seed) + '.' + String(r.actions))) return false;
			const list = listReplays().filter((x) => !(x.seed === r.seed && x.actions === r.actions));
			list.unshift({ seed: r.seed, actions: r.actions, level: r.level | 0, won: !!r.won, total: +r.total || 0, stars: +r.stars || 0, when: Date.now() });
			return put(REPLAYS_KEY, JSON.stringify(list.slice(0, 10)));
		},
	};
}

export async function startSolo(G) {
	const E = G.E, SV = makeSave(G.id), HOME = '/' + G.id + '/';
	const params = new URLSearchParams(location.search);
	const SPECTATE = (params.get('spectate') || '').trim().toLowerCase();
	const REPLAY = parseReplayParam(params.get('replay'));
	const MODE = REPLAY ? 'replay' : SPECTATE ? 'spectate' : 'normal';
	const app = document.getElementById('app');
	const net = {
		isLoggedIn: () => MP.hasToken(), call: (action, body) => MP.call(action, body),
		startPublisher: (getSnapshot, getLabel, more = {}) => micPublisher(getSnapshot, getLabel, { ...more, action: G.publish }),
		startSpectate: (username, handlers) => micSpectate(username, { ...handlers, action: G.state }),
	};

	let S = null, V = null, screen = 'menu';
	let publisher = null, specMeta = null, specStatus = 'connecting';
	let paid = false, overShown = false, usedKeys = false;
	const ui = { focus: 0 };
	const RP = { seed: null, actions: null, total: 0, k: 0, auto: false, timer: null };
	const el = {}, modals = [];
	const busy = () => !!(G.busy && G.busy());
	const canPlay = () => MODE === 'normal' && !!S && !busy();

	function toast(msg) { if (screen === 'game' && G.toast) { G.toast(msg); return; } const t = h('div', 'sr-toast', esc(msg)); document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }
	function modal(title, body, { cls = '', onClose } = {}) {
		const m = h('div', 'bal-modal sr-modal ' + cls), box = h('div', 'bal-modal-box');
		if (title) box.appendChild(h('div', 'bal-modal-title', esc(title)));
		box.appendChild(body); m.appendChild(box); document.body.appendChild(m);
		modals.push({ el: m, onClose }); ui.focus = 0; applyFocus();
		return m;
	}
	function closeModal() { const m = modals.pop(); if (!m) return false; m.el.remove(); if (m.onClose) m.onClose(); ui.focus = 0; applyFocus(); return true; }
	const closeAll = () => { while (modals.length) closeModal(); };
	const soundBtn = () => { const b = btn('', 'bal-grey b-sfx', () => { sfx.setEnabled(!sfx.enabled()); b.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); }); b.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); return b; };

	// ---------------------------------------------------------------- the screen
	function build() {
		app.innerHTML = '';
		if (G.titleArt) titleGround(screen === 'menu');
		document.body.classList.toggle('sr-full', screen !== 'menu' && !!G.fullTable);
		if (screen === 'menu') return buildMenu();
		if (!G.fullTable) {
			el.bar = h('div', 'sr-bar');
			el.bar.appendChild(btn('Menu', 'bal-sm bal-orange b-menu', () => pauseMenu()));
			el.bar.appendChild(h('div', 'sr-title bal-shadow', esc(G.name)));
			el.barExtra = h('div', 'sr-bar-extra'); el.bar.appendChild(el.barExtra);
			el.bar.appendChild(h('div', 'sr-wallet', `★ <span class="bal-t-gold" id="sr-stars">${Stars.stars()}</span>`));
			app.appendChild(el.bar);
		}
		el.banner = h('div', 'bal-banner sr-banner'); el.banner.hidden = true; app.appendChild(el.banner);
		el.table = h('div', 'sr-table'); app.appendChild(el.table);
		if (MODE === 'replay') { el.rp = h('div', 'sr-rp'); app.appendChild(el.rp); }
		G.build(el.table, ctx);
	}
	function render() {
		if (screen !== 'game' || !V) return;
		G.render(V, ctx);
		banner(); renderReplayBar(); applyFocus();
	}
	function banner() {
		if (!el.banner) return;
		let t = '';
		if (MODE === 'spectate') t = specStatus === 'live' || specStatus === 'over' ? 'Watching ' + esc(SPECTATE) + (specMeta && specMeta.label ? ' · ' + esc(specMeta.label) : '')
			: specStatus === 'login' ? 'Sign in to watch a friend' : specStatus === 'not-live' ? esc(SPECTATE) + ' is not playing ' + esc(G.name) + ' right now'
			: specStatus === 'forbidden' ? 'You can only watch a friend' : specStatus === 'full' ? 'Too many people are watching' : 'Looking for ' + esc(SPECTATE) + '…';
		else if (MODE === 'replay') t = 'Replay · action ' + RP.k + ' of ' + RP.total;
		el.banner.hidden = !t; el.banner.innerHTML = t;
	}

	// ---------------------------------------------------------------- focus (keyboard and controller)
	function focusables() {
		const root = modals.length ? modals[modals.length - 1].el : app;
		return [...root.querySelectorAll('[data-f]')].filter((b) => !b.disabled && b.offsetParent !== null && (modals.length || screen === 'menu' || !b.closest('.sr-bar, .sr-touch')));
	}
	const navOn = () => modals.length > 0 || screen === 'menu' || MODE !== 'normal' || !!(V && G.navOn && G.navOn(V, ctx));
	function applyFocus() {
		document.querySelectorAll('.is-focus:not([data-keep-focus])').forEach((e) => e.classList.remove('is-focus'));
		if (!navOn() || !usedKeys) return;
		const f = focusables();
		if (!f.length) return;
		ui.focus = Math.max(0, Math.min(f.length - 1, ui.focus));
		f[ui.focus].classList.add('is-focus');
		f[ui.focus].scrollIntoView({ block: 'nearest' });
	}
	function onAction(a, info = {}) {
		usedKeys = true;
		const game = !modals.length && screen === 'game';
		if (game && MODE === 'replay') {
			if (a === 'left') { replayGo(RP.k - 1, true); return true; }
			if (a === 'right') { replayGo(RP.k + 1); return true; }
			if (a === 'confirm' && !info.repeat) { replayAuto(!RP.auto); return true; }
			if (a === 'secondary' && !info.repeat) { copyClip(RP.k).then(() => toast('Link to this moment copied')); return true; }
			if ((a === 'menu' || a === 'cancel') && !info.repeat) { pauseMenu(); return true; }
			return false;
		}
		if (game && MODE === 'normal' && V) {
			if (busy()) { if (a === 'confirm' && !info.repeat) { G.skip && G.skip(); return true; } if (a === 'menu' && !info.repeat) { pauseMenu(); return true; } return ['up', 'down', 'left', 'right'].includes(a); }
			if (G.action && G.action(a, info, ctx)) return true;
			if (!navOn()) { if ((a === 'menu' || a === 'cancel') && !info.repeat) { pauseMenu(); return true; } return ['up', 'down', 'left', 'right'].includes(a); }
		}
		const f = focusables(), n = Math.max(1, f.length);
		if (a === 'up' || a === 'left') { ui.focus = (ui.focus - 1 + n) % n; applyFocus(); return true; }
		if (a === 'down' || a === 'right') { ui.focus = (ui.focus + 1) % n; applyFocus(); return true; }
		if (a === 'confirm' && !info.repeat) { if (f[ui.focus]) f[ui.focus].click(); return true; }
		if (a === 'cancel' && !info.repeat) { if (modals.length) { sfx.back(); closeModal(); } return true; }
		if (a === 'menu' && !info.repeat && screen === 'game' && !modals.length) { pauseMenu(); return true; }
		return false;
	}

	// ---------------------------------------------------------------- playing
	function act(a) {
		if (!canPlay()) return { ok: false, error: 'not now' };
		const r = E.act(S, a);
		if (!r.ok) { sfx.error(); toast(r.error[0].toUpperCase() + r.error.slice(1)); return r; }
		const prev = V;
		V = E.view(S);
		if (S.phase === 'won' || S.phase === 'lost') endRun(); else SV.saveRun(E.serialize(S));
		ui.focus = 0;
		if (G.shown) G.shown(prev, V, 'act', ctx, a, r);
		render();
		if (!busy()) settle();
		return r;
	}
	/** The table has come to rest: the end screen, or (a replay on auto) the next action. */
	function settle() {
		if (screen !== 'game' || !V) return;
		if (busy()) return;
		if ((V.phase === 'won' || V.phase === 'lost') && !overShown && (MODE !== 'replay' || RP.k >= RP.total)) { overShown = true; gameOver(); }
		if (MODE === 'replay' && RP.auto) { clearTimeout(RP.timer); if (RP.k < RP.total) RP.timer = setTimeout(() => replayGo(RP.k + 1), G.replayStepMs || 700); else replayAuto(false); }
	}
	const replayOf = (R) => (R && R.acts && R.acts.length <= 6000 ? R.seed + '.' + R.acts : null);
	function showWallet() { const w = document.getElementById('sr-stars'); if (w) w.textContent = Stars.stars(); }
	// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs). A run that pays is begun with the server's
	// seed (newRun), and when it is over its record is sent: the server plays it again and pays the account. Nothing is
	// counted on this device. A guest's run, and a run on a seed that was typed in or came by a link, is practice.
	let pay = null;   // { worth, state: 'wait' | 'paid' | 'guest' | 'practice' | 'no', paid?, why? }
	const payWords = () => (!pay ? '' : pay.state === 'paid' ? `+${pay.paid} ★` : pay.state === 'wait' ? `+${pay.worth} ★ …` : pay.state === 'guest' ? `sign in to earn (worth ${pay.worth} ★)` : pay.state === 'practice' ? 'practice run: no stars' : `no stars: ${pay.why}`);
	function showPay() { const a = document.getElementById('sr-over-stars'); if (a) { a.textContent = payWords(); a.dataset.pay = pay ? pay.state : ''; } const w = document.getElementById('sr-over-wallet'); if (w) w.textContent = Stars.stars(); showWallet(); }
	async function claimRun(seed, acts, worth) {
		if (!net.isLoggedIn()) { pay = { worth, state: 'guest' }; showPay(); return; }
		pay = { worth, state: 'wait' }; showPay();
		const cleared = S ? Math.max(0, Math.round((worth - (S.phase === 'won' ? E.STARS.WIN : 0)) / E.STARS.PER_LEVEL)) : 0, won = !!S && S.phase === 'won';   // (said too, for the games the server cannot replay)
		let r = null; try { r = await net.call('stars-earn', { game: G.id, seed, acts, cleared, won }); } catch (e) { r = null; }
		if (r && r.wallet) Stars.absorb(r.wallet);
		pay = !r ? { worth, state: 'no', why: 'you seem to be offline' } : r.error ? (/practice/.test(r.error) ? { worth, state: 'practice' } : { worth, state: 'no', why: r.error }) : { worth, state: 'paid', paid: r.already && !r.paid ? 0 : r.paid };
		showPay();
	}
	/** A seed for a run that pays: the server's (a guest, or offline: none, and the run is practice). */
	async function paidSeed() { if (!net.isLoggedIn()) return null; try { const r = await net.call('stars-seed', { game: G.id }); return r && r.seed ? E.cleanSeed(r.seed) : null; } catch (e) { return null; } }
	/** The run is over (won, lost or given up): its stars, its replay, its last broadcast. Once. */
	function endRun() {
		if (!S || paid) return;
		paid = true;
		const won = S.phase === 'won', stars = E.starsFor(S), param = replayOf(S);
		claimRun(S.seed, S.acts, stars);   // (the server plays the run again and pays the account)
		SV.recordRun(won ? E.LEVELS : S.level - 1, won, G.best ? G.best(S) : 0);
		if (param) SV.addReplay({ seed: S.seed, actions: S.acts, level: S.level, won, total: S.total, stars });
		SV.clearRun();
		if (publisher) { const p = publisher; publisher = null; p.endRun(); setTimeout(() => p.finish({ won, replay: param }).catch(() => {}), 1200); }
	}
	function startBroadcast() {
		if (publisher) { publisher.stop(); publisher = null; }
		let ended = null;
		const view = () => (ended ? ended.view : E.view(S));
		const label = () => (ended ? ended.label : E.label(S));
		// spectator bets: the run, how far it is (its level: betting closes at server/bets.mjs MARK), and how it ended
		const bet = () => { if (ended) return ended.bet; if (!S) return null; return { run: E.view(S).run, prog: S.level, res: S.phase === 'won' ? 'win' : S.phase === 'lost' ? 'lose' : null }; };
		publisher = net.startPublisher(view, label, { bet: bet });
		publisher.endRun = () => { if (!ended && S) ended = { view: E.view(S), label: E.label(S), bet: { run: E.view(S).run, prog: S.level, res: S.phase === 'won' ? 'win' : 'lose' } }; };
	}
	function beginRun(run) {
		closeAll();
		S = run; V = E.view(S); paid = false; overShown = false; ui.focus = 0;
		screen = 'game'; build(); render();
		SV.saveRun(E.serialize(S));
		if (over(S)) { endRun(); settle(); return; }
		startBroadcast();
	}
	async function newRun(seed) {
		if (S && !paid) endRun();   // giving a run up pays what it had cleared
		// (a seed that was asked for is practice; else the server's seed, which is the one that pays; else a guest's own)
		const s = E.cleanSeed(seed) || E.cleanSeed(params.get('seed')) || await paidSeed() || Math.random().toString(36).slice(2, 10);
		pay = null;
		beginRun(E.create(s));
	}
	const over = (R) => R.phase === 'won' || R.phase === 'lost';
	/** The run to go on with. A run saved in play that the rules now call over is one too: opening it ends it, and pays it. */
	function savedRun() { const o = SV.loadRun(); const R = o ? E.restore(o) : null; return R && (!over(R) || o.phase !== R.phase) ? R : null; }
	function toMenu() { closeAll(); if (publisher) { publisher.stop(); publisher = null; } if (G.skip) G.skip(); screen = 'menu'; S = null; V = null; build(); }

	// ---------------------------------------------------------------- menus
	function buildMenu() {
		const m = h('div', 'sr-menu');
		m.appendChild(h('div', 'bal-logo', esc(G.name)));
		m.appendChild(h('p', 'bal-muted', esc(G.tagline)));
		const saved = MODE === 'normal' ? savedRun() : null;
		if (saved) m.appendChild(btn('Continue · ' + esc(E.label(saved)), 'bal-lg bal-blue b-continue', () => beginRun(saved)));
		m.appendChild(btn('New Run', 'bal-lg ' + (saved ? 'bal-orange' : 'bal-blue') + ' b-new', () => (saved ? confirmNew() : newRun())));
		m.appendChild(btn('Replays', 'bal-green b-replays', () => replaysList()));
		m.appendChild(btn('How to Play', 'bal-purple b-howto', () => howTo()));
		// (a game may add buttons of its own to its menu: Bubblebop's Mods)
		if (MODE === 'normal' && G.menuExtra) for (const b of [].concat(G.menuExtra({ h, btn, esc, modal, closeModal, toast, sfx, keyLabel, rebuild: build }) || [])) m.appendChild(b);
		m.appendChild(soundBtn());
		const st = SV.stats();
		m.appendChild(h('p', '', `★ <span class="bal-t-gold" id="sr-stars">${Stars.stars()}</span> in your star wallet`));
		m.appendChild(h('p', 'bal-muted sr-stats', `Runs ${st.runs} · Cleared ${st.wins} · Best level ${st.bestLevel}` + (G.bestLabel ? ` · ${esc(G.bestLabel)} ${E.fmt(st.best)}` : '')));
		m.appendChild(h('p', 'bal-muted', `A run pays ${E.STARS.PER_LEVEL} ★ for each level cleared, and ${E.STARS.WIN} ★ more for all ${E.LEVELS}.`));
		app.appendChild(G.titleArt ? titleScreen(m, { alt: G.name, ...G.titleArt }) : m); applyFocus();
	}
	function confirmNew() {
		const b = h('div', 'sr-menu');
		b.appendChild(h('p', '', 'Your run in progress ends here. It pays the stars for the levels it cleared.'));
		const acts = h('div', 'bal-modal-acts');
		acts.appendChild(btn('Start a new run', 'bal-red b-new-yes', () => { const R = savedRun(); if (R) { S = R; paid = false; } newRun(); }));
		acts.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
		b.appendChild(acts); modal('New Run?', b);
	}
	function replaysList() {
		const b = h('div', 'sr-menu'), list = SV.listReplays();
		if (!list.length) b.appendChild(h('p', 'bal-muted', 'No finished runs on this device yet.'));
		for (const r of list) {
			const row = h('div', 'sr-row');
			row.appendChild(h('span', '', (r.won ? 'Cleared' : 'Level ' + r.level) + ' · ' + E.fmt(r.total) + ' · ' + new Date(r.when).toLocaleDateString()));
			row.appendChild(btn('Watch', 'bal-sm bal-green b-rp-watch', () => { location.href = HOME + '?replay=' + r.seed + '.' + r.actions; }));
			b.appendChild(row);
		}
		b.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
		modal('Replays', b);
	}
	function howTo() {
		const b = h('div', 'sr-menu');
		b.appendChild(h('ul', 'sr-howto', G.howTo()));
		b.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
		modal('How to Play', b);
	}
	function pauseMenu() {
		if (modals.length) return;
		const b = h('div', 'sr-menu');
		b.appendChild(btn('Back to the table', 'bal-blue b-resume', () => closeModal()));
		b.appendChild(btn('How to Play', 'bal-purple', () => howTo()));
		b.appendChild(soundBtn());
		b.appendChild(btn(MODE === 'normal' ? 'Save and go to the menu' : G.name + ' menu', 'bal-orange b-tomenu', () => { if (MODE === 'normal') toMenu(); else location.href = HOME; }));
		modal('Paused', b);
	}
	function gameOver() {
		const won = V.phase === 'won', b = h('div', 'sr-menu');
		const cleared = won ? V.levels : V.level - 1;
		b.appendChild(h('p', '', won ? 'Every target beaten.' : esc(G.lost(V))));
		const rows = [['Levels cleared', cleared + '/' + V.levels], ...(G.overStats ? G.overStats(V) : []), ['Stars', `<span class="bal-t-gold" id="sr-over-stars" data-pay="${pay ? pay.state : ''}">${MODE === 'normal' && pay ? esc(payWords()) : '+' + V.stars + ' ★'}</span>`]];
		if (MODE === 'normal') rows.push(['Star wallet', `<span class="bal-t-gold" id="sr-over-wallet">${Stars.stars()}</span>`]);
		b.appendChild(h('div', 'bal-panel bal-flat', rows.map(([l, v]) => `<div class="sr-stat"><span>${esc(l)}</span><b>${v}</b></div>`).join('')));
		const acts = h('div', 'bal-modal-acts');
		const param = MODE === 'normal' ? replayOf(S) : MODE === 'spectate' && specMeta && parseReplayParam(specMeta.replay) ? specMeta.replay : null;
		if (MODE === 'normal') acts.appendChild(btn('New Run', 'bal-blue b-again', () => newRun()));
		if (param) {
			acts.appendChild(btn(MODE === 'spectate' ? 'Watch the full run' : 'Watch replay', 'bal-green b-watch-replay', () => { location.href = HOME + '?replay=' + param; }));
			acts.appendChild(btn('Copy replay link', 'bal-orange b-copy', async () => { const url = location.origin + HOME + '?replay=' + param; try { window.__lastReplayLink = url; await navigator.clipboard.writeText(url); } catch (e) { /* the toast still says so */ } toast('Replay link copied'); }));
		}
		if (MODE === 'replay') acts.appendChild(btn('Watch again', 'bal-green b-rp-again', () => { closeAll(); overShown = false; replayGo(0, true); }));
		acts.appendChild(btn('Menu', 'bal-grey b-over-menu', () => { if (MODE === 'normal') toMenu(); else location.href = HOME; }));
		b.appendChild(acts);
		if (won) sfx.win();
		modal(won ? 'Run cleared!' : (G.lostTitle || 'Run over'), b, { cls: 'sr-over' });
	}

	// ---------------------------------------------------------------- watching a friend (?spectate=)
	function startSpectating() {
		screen = 'game'; V = E.view(E.create('watch')); build(); render();
		net.startSpectate(SPECTATE, {
			onSnapshot: (snap, meta) => {
				if (!snap || snap.v !== 1 || typeof snap.phase !== 'string') return;
				const prev = V, first = !specMeta;
				specMeta = meta; V = snap;
				if (!first && G.shown) G.shown(prev, V, 'snapshot', ctx);
				render();
				if (!busy()) settle();
			},
			onStatus: (s, meta) => {
				specStatus = s; if (meta && meta.seq != null) specMeta = { ...(specMeta || {}), ...meta };
				banner();
				// (the run's replay rides the LAST push, which can land after the end screen is up: it is drawn again with the button)
				if (s === 'over' && !busy() && specMeta) { if (overShown && specMeta.replay && !document.querySelector('.b-watch-replay')) { closeAll(); overShown = false; } settle(); }
			},
		});
	}

	// ---------------------------------------------------------------- a replay (?replay=<seed>.<actions>&t=<action>)
	function startReplay() {
		const total = E.countActions(REPLAY.seed, REPLAY.actions);
		screen = 'game';
		if (total == null) { V = E.view(E.create('watch')); build(); render(); const b = h('div', 'sr-menu'); b.appendChild(btn(G.name + ' menu', 'bal-blue', () => { location.href = HOME; })); modal('This replay will not play', b); return; }
		Object.assign(RP, { seed: REPLAY.seed, actions: REPLAY.actions, total, k: 0 });
		S = E.replay(RP.seed, RP.actions, 0); V = E.view(S); build();
		replayGo(clipStart(total) || 0, true);
	}
	function replayGo(k, instant) {
		k = Math.max(0, Math.min(RP.total, k | 0));
		if (k === RP.k && S && !instant) return;
		const fwd = k === RP.k + 1 && !instant, prev = V;
		clearTimeout(RP.timer); if (G.skip) G.skip();
		if (k < RP.total) { closeAll(); overShown = false; }
		RP.k = k; S = E.replay(RP.seed, RP.actions, k); V = E.view(S);
		if (fwd && G.shown) G.shown(prev, V, 'step', ctx);
		render();
		if (!busy()) settle();
	}
	function replayAuto(on) { RP.auto = !!on; clearTimeout(RP.timer); if (RP.auto && !busy()) { if (RP.k >= RP.total) replayGo(0, true); RP.timer = setTimeout(() => replayGo(RP.k + 1), 300); } renderReplayBar(); }
	function renderReplayBar() {
		if (!el.rp) return;
		el.rp.innerHTML = '';
		el.rp.append(
			btn('⏮', 'bal-sm bal-grey b-rp-first', () => replayGo(0, true)),
			btn('◀', 'bal-sm bal-grey b-rp-back', () => replayGo(RP.k - 1, true)),
			btn(RP.auto ? 'Pause' : 'Play', 'bal-sm bal-blue b-rp-play', () => replayAuto(!RP.auto)),
			btn('▶', 'bal-sm bal-grey b-rp-step', () => replayGo(RP.k + 1)),
			btn('⏭', 'bal-sm bal-grey b-rp-last', () => replayGo(RP.total, true)),
			btn('🔗 Moment', 'bal-sm bal-orange b-rp-clip', async () => { await copyClip(RP.k); toast('Link to this moment copied'); }),
		);
	}

	const ctx = {
		mode: MODE, E, el, ui, G, RP, act, canPlay, settle, render, toast, modal, closeModal, h, btn, esc, sfx, keyLabel, applyFocus,
		newRun: (seed) => newRun(seed), toMenu: () => toMenu(), pauseMenu: () => pauseMenu(),
		get S() { return S; }, get V() { return V; }, get usedKeys() { return usedKeys; },
	};
	const hook = window['__' + G.id] = {
		ready: false, E, mode: MODE, ui, RP, ctx,
		get S() { return S; }, view: () => V, act: (a) => { if (busy() && G.skip) G.skip(); return act(a); },   // (a script or a test acts at once: an animation still playing is ended first)
		 newRun: (seed) => newRun(seed), toMenu, refresh: () => { if (S) V = E.view(S); render(); },
		busy: () => busy(), skip: () => { if (G.skip) G.skip(); }, wallet: () => Stars.stars(), replayTo: (k) => replayGo(k, true), replayAt: () => RP.k, get replayTotal() { return RP.total; },
		action: (a, info) => onAction(a, info),
	};
	sfx.wire(document);
	try { await document.fonts.load('16px m6x11'); } catch (e) { /* the fallback font draws */ }
	if (G.load) await G.load();
	window['__' + G.id + 'Input'] = startInput({ onAction, pad: true });
	if (MODE === 'spectate') startSpectating();
	else if (MODE === 'replay') startReplay();
	else { build(); if (net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).then(showWallet).catch(() => {}); }
	document.getElementById('boot-loading')?.remove();
	hook.ready = true;
	return ctx;
}
