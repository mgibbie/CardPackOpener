// Marblefall — the page. The rules are engine.js (pure); this draws them in the Balatro kit (site/ui/balatro.css, its
// button sounds), reads keyboard / controller / touch through site/input.js, pays stars, and shows a run to friends.
//
//   normal                    : a run on this device -> an action -> render(view) -> friends watch (publish-marblefall)
//   ?spectate=<user>          : read-only; a friend's published views, the same renderer (a drop is re-simulated from
//                               what the view says was on the table, so the watcher sees the same fall)
//   ?replay=<seed>.<actions>  : read-only; a finished run played back action by action (&t= starts at a moment)
//   ?seed=X                   : New Run plays that seed
//
// The table renders ONLY from engine view() objects, so the player, a spectator and a replay draw the same thing.
import * as E from './engine.js';
import * as B from './board.js';
import * as SV from './save.js';
import * as net from './net.js';
import * as Stars from '/site/stars.js';
import { sfx } from '/site/ui/sfx.js';
import { startInput, keyLabel } from '/site/input.js';
import { clipStart, copyClip } from '/site/clip.js';
import { titleScreen, titleGround } from '/site/titleart.js';

const params = new URLSearchParams(location.search);
const SPECTATE = (params.get('spectate') || '').trim().toLowerCase();
const REPLAY = SV.parseReplayParam(params.get('replay'));
const MODE = REPLAY ? 'replay' : SPECTATE ? 'spectate' : 'normal';
const SEED_PARAM = E.cleanSeed(params.get('seed'));
const F = E.FIELD;

const app = document.getElementById('app');
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const btn = (label, cls, fn) => { const b = h('button', 'bal-btn ' + cls, label); b.type = 'button'; b.dataset.f = '1'; b.addEventListener('click', fn); return b; };
const GLYPH = { p: '', c: '+', m: 'M', g: '$', u: '!', x: 'x', s: 'Y', o: '*' };
const multText = (m) => String(Math.round(m * 100) / 100);

let S = null;            // the run on this device (normal), or the replay's run at its current step
let V = null;            // the view on the table
let screen = 'menu';     // 'menu' | 'game'
let anim = null;         // the drop being shown: {last, d, t, end, fired, floats, lit, sparks, binFlash}
let publisher = null, spec = null, specMeta = null, specStatus = 'connecting', inp = null;
let paid = false;        // this run's stars are in the wallet
let overShown = false;
const ui = { aim: 16, focus: 0, place: null, speed: 1 };
try { ui.speed = [1, 2, 4].includes(+localStorage.getItem('magepunk_marblefall_speed')) ? +localStorage.getItem('magepunk_marblefall_speed') : 1; } catch (e) { /* default */ }
const RP = { seed: null, actions: null, total: 0, k: 0, auto: false, timer: null };
const stats = { frames: 0, drops: 0 };
const el = {};
const modals = [];

// ------------------------------------------------------------------ small things
function toast(msg) { const t = h('div', 'mf-toast', esc(msg)); document.body.appendChild(t); setTimeout(() => t.remove(), 1800); }
function modal(title, body, { cls = '', onClose } = {}) {
	const m = h('div', 'bal-modal mf-modal ' + cls), box = h('div', 'bal-modal-box');
	if (title) box.appendChild(h('div', 'bal-modal-title', esc(title)));
	box.appendChild(body); m.appendChild(box); document.body.appendChild(m);
	modals.push({ el: m, onClose }); ui.focus = 0; applyFocus();
	return m;
}
function closeModal() { const m = modals.pop(); if (!m) return false; m.el.remove(); if (m.onClose) m.onClose(); ui.focus = 0; applyFocus(); return true; }
const closeAll = () => { while (modals.length) closeModal(); };
const canPlay = () => MODE === 'normal' && S && !anim;

// ------------------------------------------------------------------ the screen
function build() {
	app.innerHTML = '';
	titleGround(screen === 'menu');
	if (screen === 'menu') return buildMenu();
	const bar = h('div', 'mf-bar');
	bar.appendChild(btn('Menu', 'bal-sm bal-orange b-menu', () => pauseMenu()));
	bar.appendChild(h('div', 'mf-title bal-shadow', 'Marblefall'));
	el.speed = btn('', 'bal-sm bal-grey b-speed', () => setSpeed(ui.speed === 1 ? 2 : ui.speed === 2 ? 4 : 1));
	bar.appendChild(el.speed);
	bar.appendChild(h('div', 'mf-wallet', `★ <span class="bal-t-gold" id="mf-stars">${Stars.stars()}</span>`));
	app.appendChild(bar);
	el.banner = h('div', 'bal-banner mf-banner'); el.banner.hidden = true; app.appendChild(el.banner);
	const table = h('div', 'mf-table');
	el.left = h('div', 'mf-side mf-left'); el.board = h('div', 'mf-board'); el.right = h('div', 'mf-side mf-right');
	el.cv = h('canvas'); el.cv.setAttribute('aria-label', 'The peg board'); el.board.appendChild(el.cv);
	el.touch = h('div', 'mf-touch');
	table.append(el.left, el.board, el.touch, el.right); app.appendChild(table);
	if (MODE === 'replay') { el.rp = h('div', 'mf-rp'); app.appendChild(el.rp); }
	wireCanvas(); setSpeed(ui.speed); fit();
}
function setSpeed(n) { ui.speed = n; if (el.speed) el.speed.textContent = 'Speed ' + n + 'x'; try { localStorage.setItem('magepunk_marblefall_speed', String(n)); } catch (e) { /* not kept */ } }
function fit() {
	if (!el.cv || !el.board) return;
	const r = el.board.getBoundingClientRect(), k = Math.max(0.2, Math.min(r.width / F.W, r.height / F.H));
	const w = Math.floor(F.W * k), hh = Math.floor(F.H * k), dpr = Math.min(2, window.devicePixelRatio || 1);
	el.cv.style.width = w + 'px'; el.cv.style.height = hh + 'px';
	if (el.cv.width !== Math.round(w * dpr)) { el.cv.width = Math.round(w * dpr); el.cv.height = Math.round(hh * dpr); }
	el.k = k * dpr;
}
window.addEventListener('resize', fit);

/** What the side panels show: while a drop is in the air, the table as it was before it landed. */
function hud() {
	if (!anim || !V) return V;
	const L = anim.last;
	if (V.level !== L.level || V.score < L.score) return V;
	return { ...V, phase: 'play', score: V.score - L.score, coins: Math.max(0, V.coins - L.coins - L.pay), left: V.left + 1, offers: [] };
}
function render() {
	if (screen !== 'game' || !V) return;
	const H = hud(), shop = H.phase === 'shop';
	// ---- left: the level, the score, the marbles, the charms
	el.left.innerHTML = '';
	const lv = h('div', 'bal-panel');
	lv.innerHTML = `<div class="mf-stat"><span>Level</span><b id="mf-level">${H.level}<span class="bal-muted">/${H.levels}</span></b></div>
		<div class="mf-stat"><span>Target</span><b class="bal-t-attn" id="mf-target">${E.fmt(H.target)}</b></div>
		<div class="mf-stat"><span>Score</span><b id="mf-score">${E.fmt(H.score)}</b></div>
		<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${Math.min(100, (100 * H.score) / H.target)}%"></div></div>`;
	el.left.appendChild(lv);
	const calc = h('div', 'bal-panel');
	calc.innerHTML = `<div class="mf-calc"><span class="mf-chips" id="mf-chips">0</span><span>x</span><span class="mf-mult" id="mf-mult">1</span></div>`;
	el.left.appendChild(calc);
	el.chips = calc.querySelector('#mf-chips'); el.mult = calc.querySelector('#mf-mult');
	if (!anim && V.last && V.last.level === V.level && V.phase !== 'play') { el.chips.textContent = E.fmt(V.last.chips); el.mult.textContent = multText(V.last.mult); }
	const mb = h('div', 'bal-panel');
	let dots = ''; for (let i = 0; i < H.marbles; i++) dots += `<span class="mf-marble${i < H.left ? '' : ' is-used'}"></span>`;
	mb.innerHTML = `<div class="mf-stat"><span>Marbles</span><span class="mf-marbles" id="mf-marbles" data-left="${H.left}">${dots}</span></div>
		<div class="mf-stat"><span>Coins</span><b class="bal-t-money" id="mf-coins">${H.coins}</b></div>`;
	el.left.appendChild(mb);
	const ch = h('div', 'bal-panel');
	ch.appendChild(h('div', 'mf-stat', `<span>Charms</span><span class="bal-muted">${H.charms.length}/${E.MAX_CHARMS}</span>`));
	const list = h('div', 'mf-charms');
	H.charms.forEach((id, i) => {
		const c = E.CHARMS[id], sell = shop && canPlay();
		const row = h(sell ? 'button' : 'div', 'mf-charm', `<b>${esc(c.name)}${sell ? ` <span class="mf-price">sell +${Math.floor(c.price / 2)}</span>` : ''}</b>${esc(c.text)}`);
		if (sell) { row.type = 'button'; row.dataset.f = '1'; row.dataset.sfx = 'coin'; row.classList.add('b-sell'); row.addEventListener('click', () => act({ t: 'sell', i })); }
		list.appendChild(row);
	});
	if (!H.charms.length) list.appendChild(h('div', 'bal-muted', 'None yet: the shop sells them.'));
	ch.appendChild(list); el.left.appendChild(ch);

	// ---- right: the shop, or what the pegs do
	el.right.innerHTML = '';
	if (shop) {
		const p = h('div', 'bal-panel mf-shop');
		p.appendChild(h('div', 'bal-h3', ui.place ? 'Pick a spot on the board' : 'Shop'));
		H.offers.forEach((o, i) => {
			if (!o) { p.appendChild(h('div', 'mf-offer is-sold')); return; }
			const d = o.t === 'peg' ? E.KINDS[o.id] : E.CHARMS[o.id];
			const b = h('button', 'mf-offer b-offer', `<span class="mf-dot ${o.t === 'charm' ? 'mf-charm-dot' : ''}" style="${o.t === 'peg' ? 'background:' + d.color : ''}">${o.t === 'peg' ? GLYPH[o.id] : '✦'}</span><span><b>${esc(d.name)}</b>${esc(d.text)}</span><span class="mf-price">${o.price}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = 'press';
			if (!canPlay() || H.coins < o.price || ui.place) b.disabled = true;
			if (ui.place && ui.place.i === i) { b.disabled = false; b.classList.add('is-focus'); }
			b.addEventListener('click', () => pickOffer(i));
			p.appendChild(b);
		});
		el.right.appendChild(p);
		if (canPlay()) {
			const acts = h('div', 'mf-acts');
			if (ui.place) {
				acts.appendChild(btn('Put it here', 'bal-green b-place', () => confirmPlace()));
				acts.appendChild(btn('Back', 'bal-back bal-grey b-place-back', () => { ui.place = null; render(); }));
			} else {
				const rr = btn(`Reroll <span class="mf-price">${H.reroll}</span>`, 'bal-orange b-reroll', () => act({ t: 'reroll' })); rr.disabled = H.coins < H.reroll;
				acts.appendChild(rr);
				acts.appendChild(btn('Next level', 'bal-green b-next', () => act({ t: 'next' })));
			}
			el.right.appendChild(acts);
		}
	}
	const lg = h('div', 'bal-panel');
	const kinds = [...new Set(boardNow().split(''))].sort((a, b) => 'pcmguxso'.indexOf(a) - 'pcmguxso'.indexOf(b));
	lg.appendChild(h('div', 'mf-legend', kinds.map((k) => `<span class="mf-dot" style="background:${E.KINDS[k].color}">${GLYPH[k]}</span><span><span class="bal-t-attn">${esc(E.KINDS[k].name)}</span> ${esc(E.KINDS[k].text)}</span>`).join('')));
	el.right.appendChild(lg);
	if (MODE === 'normal') el.right.appendChild(h('div', 'mf-hint', shop
		? (ui.place ? `Arrows move · ${keyLabel('confirm')} puts it there · ${keyLabel('cancel')} goes back` : `Arrows choose · ${keyLabel('confirm')} buys`)
		: `${keyLabel('left')} ${keyLabel('right')} aim · ${keyLabel('confirm')} drops · ${keyLabel('menu')} menu`));

	// ---- touch row (a phone): aim and drop, or place
	el.touch.innerHTML = '';
	if (MODE === 'normal' && H.phase === 'play') {
		const hold = (b, d) => { let t = null; const go = () => { moveAim(d); }; b.addEventListener('pointerdown', () => { clearInterval(t); t = setInterval(go, 90); }); for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => clearInterval(t)); };
		const l = btn('◀', 'bal-grey b-aim-l', () => moveAim(-1)), r = btn('▶', 'bal-grey b-aim-r', () => moveAim(1));
		hold(l, -1); hold(r, 1);
		el.touch.append(l, btn('Drop', 'bal-blue mf-drop b-drop', () => act({ t: 'drop', slot: ui.aim })), r);
	}
	el.touch.style.display = el.touch.children.length ? '' : 'none';
	banner(); renderReplayBar(); applyFocus(); fit();
}
const boardNow = () => (anim ? anim.last.board : V ? V.board : '');
function banner() {
	if (!el.banner) return;
	let t = '';
	if (MODE === 'spectate') t = specStatus === 'live' || specStatus === 'over' ? 'Watching ' + esc(SPECTATE) + (specMeta && specMeta.label ? ' · ' + esc(specMeta.label) : '')
		: specStatus === 'login' ? 'Sign in to watch a friend' : specStatus === 'not-live' ? esc(SPECTATE) + ' is not playing Marblefall right now'
		: specStatus === 'forbidden' ? 'You can only watch a friend' : specStatus === 'full' ? 'Too many people are watching' : 'Looking for ' + esc(SPECTATE) + '…';
	else if (MODE === 'replay') t = 'Replay · action ' + RP.k + ' of ' + RP.total;
	el.banner.hidden = !t; el.banner.innerHTML = t;
}

// ------------------------------------------------------------------ focus (keyboard and controller)
function focusables() {
	const root = modals.length ? modals[modals.length - 1].el : app;
	return [...root.querySelectorAll('[data-f]')].filter((b) => !b.disabled && b.offsetParent !== null && (modals.length || screen === 'menu' || !b.closest('.mf-touch, .mf-bar')));   // (in the shop the ring walks the shop: Menu is the menu key, Speed its own)
}
function applyFocus() {
	document.querySelectorAll('.is-focus').forEach((e) => { if (!(ui.place && e.classList.contains('b-offer'))) e.classList.remove('is-focus'); });
	const navOn = modals.length || screen === 'menu' || (V && hud().phase === 'shop' && !ui.place) || MODE !== 'normal';
	if (!navOn || !usedKeys) return;
	const f = focusables();
	if (!f.length) return;
	ui.focus = Math.max(0, Math.min(f.length - 1, ui.focus));
	f[ui.focus].classList.add('is-focus');
	f[ui.focus].scrollIntoView({ block: 'nearest' });
}
let usedKeys = false;   // the white ring shows once a key or a controller has been used
function moveAim(d) { ui.aim = Math.max(0, Math.min(E.SLOTS - 1, ui.aim + d)); }
function movePlace(dir) {
	const p = E.PEGS[ui.place.at];
	if (dir === 'left' || dir === 'right') { const q = E.PEGS[p.i + (dir === 'left' ? -1 : 1)]; if (q && q.r === p.r) ui.place.at = q.i; return; }
	const r = p.r + (dir === 'up' ? -1 : 1);
	const row = E.PEGS.filter((q) => q.r === r);
	if (row.length) ui.place.at = row.reduce((a, b) => (Math.abs(b.x - p.x - 1) < Math.abs(a.x - p.x - 1) ? b : a)).i;
}
function onAction(a, info = {}) {
	usedKeys = true;
	const dirs = ['up', 'down', 'left', 'right'];
	if (!modals.length && screen === 'game' && MODE === 'replay') {
		if (a === 'left') { replayGo(RP.k - 1, true); return true; }
		if (a === 'right') { replayGo(RP.k + 1); return true; }
		if (a === 'confirm') { replayAuto(!RP.auto); return true; }
		if (a === 'secondary') { copyClip(RP.k).then(() => toast('Link to this moment copied')); return true; }
		if (a === 'menu' || a === 'cancel') { pauseMenu(); return true; }
		return false;
	}
	if (!modals.length && screen === 'game' && MODE === 'normal' && V) {
		if (anim) { if (a === 'confirm' && !info.repeat) { finishAnim(); return true; } if (a === 'menu') { pauseMenu(); return true; } return dirs.includes(a); }
		if (V.phase === 'play') {
			if (a === 'left') { moveAim(-1); return true; }
			if (a === 'right') { moveAim(1); return true; }
			if (a === 'prev') { moveAim(-4); return true; }
			if (a === 'next') { moveAim(4); return true; }
			if (a === 'confirm' && !info.repeat) { act({ t: 'drop', slot: ui.aim }); return true; }
			if (a === 'secondary' && !info.repeat) { setSpeed(ui.speed === 1 ? 2 : ui.speed === 2 ? 4 : 1); return true; }
			if (a === 'menu' || a === 'cancel') { if (!info.repeat) pauseMenu(); return true; }
			return dirs.includes(a);
		}
		if (V.phase === 'shop' && ui.place) {
			if (dirs.includes(a)) { movePlace(a); return true; }
			if (a === 'confirm' && !info.repeat) { confirmPlace(); return true; }
			if (a === 'cancel') { ui.place = null; sfx.back(); render(); return true; }
			return false;
		}
	}
	// a list of buttons: the menu, a dialog, the shop
	const f = focusables();
	if (a === 'up' || a === 'left') { ui.focus = (ui.focus - 1 + Math.max(1, f.length)) % Math.max(1, f.length); applyFocus(); return true; }
	if (a === 'down' || a === 'right') { ui.focus = (ui.focus + 1) % Math.max(1, f.length); applyFocus(); return true; }
	if (a === 'confirm' && !info.repeat) { if (f[ui.focus]) f[ui.focus].click(); return true; }
	if (a === 'cancel' && !info.repeat) { if (modals.length) { sfx.back(); closeModal(); } return true; }
	if (a === 'menu' && !info.repeat && screen === 'game' && !modals.length) { pauseMenu(); return true; }
	return false;
}

// ------------------------------------------------------------------ the board (a canvas, redrawn every frame)
function wireCanvas() {
	const at = (ev) => { const r = el.cv.getBoundingClientRect(); return { x: ((ev.clientX - r.left) / r.width) * F.W, y: ((ev.clientY - r.top) / r.height) * F.H }; };
	const aimTo = (p) => { ui.aim = Math.max(0, Math.min(E.SLOTS - 1, Math.round((p.x - 34) / 10.375))); };
	const pegAt = (p) => { let best = null, bd = 30 * 30; for (const q of E.PEGS) { const d = (q.x - p.x) * (q.x - p.x) + (q.y - p.y) * (q.y - p.y); if (d < bd) { bd = d; best = q.i; } } return best; };
	el.cv.addEventListener('pointermove', (ev) => { if (!canPlay() || !V) return; if (V.phase === 'play' && (ev.pointerType === 'mouse' || ev.buttons)) aimTo(at(ev)); else if (ui.place && ev.pointerType === 'mouse') { const i = pegAt(at(ev)); if (i != null) ui.place.at = i; } });
	el.cv.addEventListener('pointerdown', (ev) => {
		if (anim && MODE === 'normal') { finishAnim(); return; }
		if (!canPlay() || !V) return;
		const p = at(ev);
		if (V.phase === 'play') { aimTo(p); if (ev.pointerType === 'mouse') act({ t: 'drop', slot: ui.aim }); }
		else if (ui.place) { const i = pegAt(p); if (i == null) return; ui.place.at = i; if (ev.pointerType === 'mouse') confirmPlace(); else sfx.select(); }
	});
}
// The pictures of the board (board.js), made once for a canvas size, a level and a board; then only what moves is drawn.
const ART = { k: 0, key: '', still: null, rim: null, drop: null, balls: [], pegs: {} };
function artFor(level, board) {
	if (ART.k !== el.k) { ART.k = el.k; ART.key = ''; ART.pegs = {}; ART.rim = B.bake(B.rim(), el.k); ART.drop = B.bake(B.dropper(), el.k); ART.balls = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => B.bake(B.marble(i), el.k)); }
	const key = level + ':' + (Array.isArray(board) ? board.join('') : board);
	if (ART.key !== key) { ART.key = key; ART.still = B.bake(B.still(level, board, E.PEGS), el.k); }
}
const pegArt = (kd, lit) => ART.pegs[kd + lit] || (ART.pegs[kd + lit] = B.bake(B.peg(kd, lit), el.k));
const put = (g, c, x, y) => g.drawImage(c, x, y, c.width / el.k, c.height / el.k);
function draw(now) {
	const cv = el.cv;
	if (!cv || screen !== 'game' || !V || !cv.width) return;
	stats.frames++;
	const g = cv.getContext('2d'), k = el.k, board = boardNow(), H = hud();
	artFor(H.level, board);
	g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ART.still, 0, 0, cv.width, cv.height);
	g.setTransform(k, 0, 0, k, 0, 0);
	g.textAlign = 'center'; g.textBaseline = 'middle';
	// the pockets: their words, and the one a marble fell in lights up
	const bw = F.W / 5;
	for (let i = 0; i < 5; i++) {
		const Bn = E.BINS[i], lit = anim && anim.binFlash[i] > now ? (anim.binFlash[i] - now) / 260 : 0, x = i * bw + bw / 2;
		if (lit) {
			g.globalAlpha = lit; g.fillStyle = '#fff'; g.fillRect(i * bw + 4, F.BIN_Y + 1, bw - 8, 22);
			g.globalAlpha = lit * 0.3; g.fillStyle = B.binColor(i); g.fillRect(i * bw + 4, F.BIN_Y - 12 - 30 * lit, bw - 8, 12 + 30 * lit); g.globalAlpha = 1;
		}
		g.font = '13px m6x11, monospace'; const t = Bn.k === 'mult' && V.charms.includes('edge') ? 'x3 Mult' : Bn.text;
		g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(t, x + 1, F.BIN_Y + 12); g.fillStyle = lit > 0.5 ? '#1f2a2c' : '#fff'; g.fillText(t, x, F.BIN_Y + 11);
	}
	// a peg touched in this drop glows until the drop is over
	if (anim) for (const i of anim.lit) { const p = E.PEGS[i]; put(g, pegArt(board[i], true), p.x - 10.5, p.y - 10.5); }
	// the peg you are placing
	if (ui.place && V.offers[ui.place.i]) {
		const p = E.PEGS[ui.place.at];
		put(g, pegArt(V.offers[ui.place.i].id, false), p.x - 10.5, p.y - 10.5);
		g.beginPath(); g.arc(p.x, p.y, F.PEG_R + 6 + Math.abs((now % 800) / 400 - 1) * 3, 0, 6.2832); g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
	}
	// the dropper on its rail, and the marble it holds (your aim)
	const aiming = !anim && H.phase === 'play' && MODE === 'normal';
	if (aiming || anim) {
		const x = E.slotX(anim ? anim.last.slot : ui.aim);
		if (aiming) { g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = F.DROP_Y + 14 + ((now / 60) % 8); y < F.ROW_Y - 10; y += 8) g.fillRect(x - 1, y, 2, 3); marble(g, x, F.DROP_Y, 0); }
		put(g, ART.drop, x - B.DROPPER.w / 2, B.DROPPER.y);
	}
	// the drop in the air
	if (anim) {
		for (const b of anim.d.balls) {
			const i = Math.floor(anim.t - b.t0);
			if (i < 0) continue;
			const n = b.path.length / 2, j = Math.min(n - 1, i);
			g.fillStyle = '#56b6ff';
			for (let q = 6; q >= 1; q--) { const z = j - q * 2; if (z >= 0 && i < n + 10) { g.globalAlpha = 0.5 - q * 0.07; g.beginPath(); g.arc(b.path[z * 2], b.path[z * 2 + 1], F.BALL_R * (1 - q * 0.12), 0, 6.2832); g.fill(); } }
			g.globalAlpha = i >= n ? Math.max(0, 1 - (i - n) / 12) : 1;
			marble(g, b.path[j * 2], b.path[j * 2 + 1], Math.floor(j / 4));
			g.globalAlpha = 1;
		}
		for (const s of anim.sparks) {   // chips of light thrown off a peg or out of a pocket: big at once, then smaller
			const a = (now - s.at) / 380; if (a > 1) continue;
			const far = s.r * (1 - (1 - a) * (1 - a)), z = Math.max(1, Math.round(4 * (1 - a)));
			g.fillStyle = a < 0.25 ? '#fff' : s.color;
			for (let q = 0; q < s.n; q++) { const t = s.up ? -Math.PI * (q + 0.5) / s.n : s.turn + (q / s.n) * 6.2832; g.fillRect(Math.round(s.x + Math.cos(t) * far - z / 2), Math.round(s.y + Math.sin(t) * far - z / 2), z, z); }
		}
	}
	g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(ART.rim, 0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, 0);
	if (anim) {
		g.font = '14px m6x11, monospace';
		for (const f of anim.floats) {
			const age = (now - f.at) / 700;
			if (age > 1) continue;
			g.globalAlpha = 1 - age; g.fillStyle = '#000'; g.fillText(f.text, f.x + 1, f.y - age * 22 + 1); g.fillStyle = f.color; g.fillText(f.text, f.x, f.y - age * 22); g.globalAlpha = 1;
		}
	}
}
const marble = (g, x, y, turn) => put(g, ART.balls[((turn % 8) + 8) % 8], x - 9.5, y - 9.5);

// ------------------------------------------------------------------ a drop, shown
function startAnim(last, d) {
	d = d || E.simulate(last.board, last.charms, last.slot, last.ds, { first: last.first, last: last.last });
	const end = Math.max(...d.balls.map((b) => b.t0 + b.path.length / 2)) + 14;
	anim = { last, d, t: 0, end, fired: 0, floats: [], lit: new Set(), sparks: [], binFlash: {}, lastSound: 0 };
	stats.drops++;
}
function stepAnim(now, dt) {
	if (!anim) return;
	anim.t += Math.min(50, dt) * 0.12 * ui.speed;   // 120 steps of the fall a second
	const st = anim.d.steps;
	while (anim.fired < st.length && st[anim.fired].t <= anim.t) {
		const s = st[anim.fired++];
		if (el.chips) { el.chips.textContent = E.fmt(s.chips); el.mult.textContent = multText(s.mult); const e = /Mult|x/.test(s.text) ? el.mult : el.chips; e.classList.remove('mf-bump'); void e.offsetWidth; e.classList.add('mf-bump'); }
		if (s.peg != null) { const p = E.PEGS[s.peg]; anim.lit.add(s.peg); anim.sparks.push({ x: p.x, y: p.y, r: 24, n: 8, turn: anim.fired * 0.4, at: now, color: E.KINDS[anim.last.board[s.peg]].color }); anim.floats.push({ x: p.x, y: p.y - 12, text: s.text, at: now, color: /Mult|x/.test(s.text) ? '#fe5f55' : /coin/.test(s.text) ? '#f3b958' : '#7fd0ff' }); }
		else { anim.binFlash[s.bin] = now + 260; anim.sparks.push({ x: s.bin * (F.W / 5) + F.W / 10, y: F.BIN_Y, r: 46, n: 9, up: true, at: now, color: '#f3cf7a' }); anim.floats.push({ x: s.bin * (F.W / 5) + F.W / 10, y: F.BIN_Y - 8, text: s.text, at: now, color: '#fff' }); }
		if (now - anim.lastSound > 45) { anim.lastSound = now; if (/coin/.test(s.text)) sfx.coin(); else sfx.play('chips1', 0.9 + Math.min(0.8, anim.fired * 0.03), 0.5); }
	}
	if (anim.floats.length > 60) anim.floats.splice(0, anim.floats.length - 60);
	if (anim.sparks.length > 40) anim.sparks.splice(0, anim.sparks.length - 40);
	if (anim.t >= anim.end) finishAnim();
}
function finishAnim() {
	if (!anim) return;
	anim = null;
	render();
	const sc = document.getElementById('mf-score'); if (sc) sc.classList.add('mf-bump');
	if (V.last && V.last.pay) sfx.coin();
	afterStep();
}
/** After the table settles: the end screen, or (a replay on auto) the next action. */
function afterStep() {
	if (V && (V.phase === 'won' || V.phase === 'lost') && !overShown && (MODE !== 'replay' || RP.k >= RP.total)) { overShown = true; gameOver(); }
	if (MODE === 'replay' && RP.auto) { clearTimeout(RP.timer); if (RP.k < RP.total) RP.timer = setTimeout(() => replayGo(RP.k + 1), 500 / ui.speed); else replayAuto(false); }
}

// ------------------------------------------------------------------ playing
function act(a) {
	if (!canPlay()) return { ok: false, error: 'not now' };
	const r = E.act(S, a);
	if (!r.ok) { sfx.error(); toast(r.error[0].toUpperCase() + r.error.slice(1)); return r; }
	ui.place = null;
	V = E.view(S);
	if (S.phase === 'won' || S.phase === 'lost') endRun(); else SV.saveRun(E.serialize(S));
	if (a.t === 'drop') { startAnim(V.last, r.drop); render(); }
	else { if (a.t === 'buy' || a.t === 'sell') sfx.coin(); ui.focus = 0; render(); }
	return r;
}
function pickOffer(i) {
	if (!canPlay() || !V.offers[i]) return;
	if (ui.place && ui.place.i === i) { ui.place = null; render(); return; }
	if (V.offers[i].t === 'charm') { act({ t: 'buy', i }); return; }
	const plain = E.PEGS.find((p) => p.r === 3 && p.c === 3);
	ui.place = { i, at: plain.i }; render();
}
function confirmPlace() { if (ui.place) act({ t: 'buy', i: ui.place.i, at: ui.place.at }); }

const replayOf = (R) => (R && R.acts && R.acts.length <= 6000 ? SV.replayParam(R.seed, R.acts) : null);
// STARS ARE EARNED ON THE ACCOUNT (owner, 2026-12-10; server/starpay.mjs). A run that pays is begun with the server's
// seed (newRun), and when it is over its record is sent: the server plays it again and pays the account. Nothing is
// counted on this device. A guest's run, and a run on a seed that was typed in or came by a link, is practice.
let pay = null;   // { worth, state: 'wait' | 'paid' | 'guest' | 'practice' | 'no', paid?, why? }
const payWords = () => (!pay ? '' : pay.state === 'paid' ? `+${pay.paid} ★` : pay.state === 'wait' ? `+${pay.worth} ★ …` : pay.state === 'guest' ? `sign in to earn (worth ${pay.worth} ★)` : pay.state === 'practice' ? 'practice run: no stars' : `no stars: ${pay.why}`);
function showPay() { const a = document.getElementById('mf-over-stars'); if (a) { a.textContent = payWords(); a.dataset.pay = pay ? pay.state : ''; } const w = document.getElementById('mf-over-wallet'); if (w) w.textContent = Stars.stars(); showWallet(); }
async function claimRun(seed, acts, worth) {
	if (!net.isLoggedIn()) { pay = { worth, state: 'guest' }; showPay(); return; }
	pay = { worth, state: 'wait' }; showPay();
	let r = null; try { r = await net.call('stars-earn', { game: 'marblefall', seed, acts }); } catch (e) { r = null; }
	if (r && r.wallet) Stars.absorb(r.wallet);
	pay = !r ? { worth, state: 'no', why: 'you seem to be offline' } : r.error ? (/practice/.test(r.error) ? { worth, state: 'practice' } : { worth, state: 'no', why: r.error }) : { worth, state: 'paid', paid: r.already && !r.paid ? 0 : r.paid };
	showPay();
}
/** A seed for a run that pays: the server's (a guest, or offline: none, and the run is practice). */
async function paidSeed() { if (!net.isLoggedIn()) return null; try { const r = await net.call('stars-seed', { game: 'marblefall' }); return r && r.seed ? E.cleanSeed(r.seed) : null; } catch (e) { return null; } }
/** The run is over (won, lost or given up): its stars, its replay, its last broadcast. Once. */
function endRun() {
	if (!S || paid) return;
	paid = true;
	const won = S.phase === 'won', stars = E.starsFor(S), param = replayOf(S);
	claimRun(S.seed, S.acts, stars);   // (the server plays the run again and pays the account)
	SV.recordRun(won ? E.LEVELS : S.level - 1, won, S.best);
	if (param) SV.addReplay({ seed: S.seed, actions: S.acts, level: S.level, won, total: S.total, stars });
	SV.clearRun();
	if (publisher) { const p = publisher; publisher = null; p.endRun(); setTimeout(() => p.finish({ won, replay: param }).catch(() => {}), 1200); }
}
function showWallet() { const w = document.getElementById('mf-stars'); if (w) w.textContent = Stars.stars(); }
function startBroadcast() {
	if (publisher) { publisher.stop(); publisher = null; }
	let ended = null;
	const view = () => (ended ? ended.view : E.view(S));
	const label = () => (ended ? ended.label : E.label(S));
	// spectator bets: the run, how far it is (its level: betting closes at server/bets.mjs MARK), and how it ended
	const bet = () => { if (ended) return ended.bet; if (!S) return null; return { run: E.view(S).run, prog: S.level, res: S.phase === 'won' ? 'win' : S.phase === 'lost' ? 'lose' : null }; };
	publisher = net.startPublisher(view, label, { bet });
	publisher.endRun = () => { if (!ended && S) ended = { view: E.view(S), label: E.label(S), bet: { run: E.view(S).run, prog: S.level, res: S.phase === 'won' ? 'win' : 'lose' } }; };
}
function beginRun(run) {
	closeAll();
	S = run; V = E.view(S); paid = false; overShown = false; anim = null; ui.place = null; ui.aim = 16; ui.focus = 0;
	screen = 'game'; build(); render();
	SV.saveRun(E.serialize(S));
	startBroadcast();
}
async function newRun(seed) {
	if (S && !paid && (S.phase === 'play' || S.phase === 'shop')) endRun();   // giving a run up pays what it had cleared
	// (a seed that was asked for is practice; else the server's seed, which is the one that pays; else a guest's own)
	const s = E.cleanSeed(seed) || SEED_PARAM || await paidSeed() || Math.random().toString(36).slice(2, 10);
	pay = null;
	beginRun(E.create(s));
}
function savedRun() { const o = SV.loadRun(); const R = o ? E.restore(o) : null; return R && (R.phase === 'play' || R.phase === 'shop') ? R : null; }

// ------------------------------------------------------------------ menus
function buildMenu() {
	const m = h('div', 'mf-menu');
	m.appendChild(h('div', 'bal-logo', 'Marblefall'));
	m.appendChild(h('p', 'bal-muted', 'Drop marbles. Build your board. Beat 8 targets.'));
	const saved = MODE === 'normal' ? savedRun() : null;
	if (saved) m.appendChild(btn('Continue · ' + esc(E.label(saved)), 'bal-lg bal-blue b-continue', () => beginRun(saved)));
	m.appendChild(btn('New Run', 'bal-lg ' + (saved ? 'bal-orange' : 'bal-blue') + ' b-new', () => (saved ? confirmNew() : newRun())));
	m.appendChild(btn('Replays', 'bal-green b-replays', () => replaysList()));
	m.appendChild(btn('How to Play', 'bal-purple b-howto', () => howTo()));
	const snd = btn('', 'bal-grey b-sfx', () => { sfx.setEnabled(!sfx.enabled()); snd.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); });
	snd.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); m.appendChild(snd);
	const st = SV.stats();
	m.appendChild(h('p', 'mf-wallet-line', `★ <span class="bal-t-gold" id="mf-stars">${Stars.stars()}</span> in your star wallet`));
	m.appendChild(h('p', 'bal-muted', `Runs ${st.runs} · Cleared ${st.wins} · Best level ${st.bestLevel} · Best drop ${E.fmt(st.bestDrop)}`));
	m.appendChild(h('p', 'bal-muted', `A run pays ${E.STARS.PER_LEVEL} ★ for each level cleared, and ${E.STARS.WIN} ★ more for all ${E.LEVELS}.`));
	app.appendChild(titleScreen(m, { dir: '/marblefall/title/', alt: 'Marblefall', ground: [64, 64], wide: [300, 118], tall: [120, 112] })); applyFocus();
}
function confirmNew() {
	const b = h('div', 'mf-menu');
	b.appendChild(h('p', '', 'Your run in progress ends here. It pays the stars for the levels it cleared.'));
	const acts = h('div', 'bal-modal-acts');
	acts.appendChild(btn('Start a new run', 'bal-red b-new-yes', () => { const R = savedRun(); if (R) { S = R; paid = false; } newRun(); }));
	acts.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
	b.appendChild(acts); modal('New Run?', b);
}
function replaysList() {
	const b = h('div', 'mf-menu'), list = SV.listReplays();
	if (!list.length) b.appendChild(h('p', 'bal-muted', 'No finished runs on this device yet.'));
	for (const r of list) {
		const row = h('div', 'mf-row');
		row.appendChild(h('span', '', (r.won ? 'Cleared' : 'Level ' + r.level) + ' · ' + E.fmt(r.total) + ' · ' + new Date(r.when).toLocaleDateString()));
		row.appendChild(btn('Watch', 'bal-sm bal-green b-rp-watch', () => { location.href = '/marblefall/?replay=' + SV.replayParam(r.seed, r.actions); }));
		b.appendChild(row);
	}
	b.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
	modal('Replays', b);
}
function howTo() {
	const b = h('div', 'mf-menu');
	b.appendChild(h('ul', 'mf-howto', `
		<li>Aim the marble along the top and drop it. Every peg it touches adds <span class="bal-t-blue">Chips</span> or <span class="bal-t-red">Mult</span>; the bin it lands in adds more.</li>
		<li>A drop scores <span class="bal-t-blue">Chips</span> x <span class="bal-t-red">Mult</span>. Reach the level's target before your marbles run out.</li>
		<li>Clearing a level pays coins (more for marbles you did not need). Spend them in the shop on new pegs, which go on any spot of the board for the rest of the run, and on charms, which change the rules. You can hold ${E.MAX_CHARMS} charms.</li>
		<li>A peg scores for a marble's first ${3} touches of it in a drop.</li>
		<li>Clear all ${E.LEVELS} levels to win. A run pays stars for every level cleared.</li>
		<li>Keys: ${keyLabel('left')} ${keyLabel('right')} aim, ${keyLabel('prev')} / ${keyLabel('next')} aim faster, ${keyLabel('confirm')} drop or choose, ${keyLabel('cancel')} back, ${keyLabel('secondary')} speed, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`));
	b.appendChild(btn('Back', 'bal-back bal-grey', () => closeModal()));
	modal('How to Play', b);
}
function pauseMenu() {
	if (modals.length) return;
	const b = h('div', 'mf-menu');
	b.appendChild(btn('Back to the board', 'bal-blue b-resume', () => closeModal()));
	b.appendChild(btn('How to Play', 'bal-purple', () => howTo()));
	const snd = btn('', 'bal-grey b-sfx', () => { sfx.setEnabled(!sfx.enabled()); snd.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); });
	snd.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); b.appendChild(snd);
	b.appendChild(btn(MODE === 'normal' ? 'Save and go to the menu' : 'Marblefall menu', 'bal-orange b-tomenu', () => { if (MODE === 'normal') toMenu(); else location.href = '/marblefall/'; }));
	modal('Paused', b);
}
function toMenu() { closeAll(); if (publisher) { publisher.stop(); publisher = null; } anim = null; screen = 'menu'; S = null; V = null; build(); }
function gameOver() {
	const won = V.phase === 'won', b = h('div', 'mf-menu');
	const cleared = won ? V.levels : V.level - 1;
	b.appendChild(h('p', '', won ? 'Every target beaten.' : `Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.`));
	b.appendChild(h('div', 'bal-panel bal-flat', `<div class="mf-stat"><span>Levels cleared</span><b>${cleared}/${V.levels}</b></div>
		<div class="mf-stat"><span>Total score</span><b>${E.fmt(V.total)}</b></div><div class="mf-stat"><span>Best drop</span><b>${E.fmt(V.best)}</b></div>
		<div class="mf-stat"><span>Stars</span><b class="bal-t-gold" id="mf-over-stars" data-pay="${pay ? pay.state : ''}">${MODE === 'normal' && pay ? esc(payWords()) : '+' + V.stars + ' ★'}</b></div>` +
		(MODE === 'normal' ? `<div class="mf-stat"><span>Star wallet</span><b class="bal-t-gold" id="mf-over-wallet">${Stars.stars()}</b></div>` : '')));
	const acts = h('div', 'bal-modal-acts');
	const param = MODE === 'normal' ? replayOf(S) : MODE === 'spectate' && specMeta && SV.parseReplayParam(specMeta.replay) ? specMeta.replay : null;
	if (MODE === 'normal') acts.appendChild(btn('New Run', 'bal-blue b-again', () => newRun()));
	if (param) {
		acts.appendChild(btn(MODE === 'spectate' ? 'Watch the full run' : 'Watch replay', 'bal-green b-watch-replay', () => { location.href = '/marblefall/?replay=' + param; }));
		acts.appendChild(btn('Copy replay link', 'bal-orange b-copy', async () => { const url = location.origin + '/marblefall/?replay=' + param; try { window.__lastReplayLink = url; await navigator.clipboard.writeText(url); } catch (e) { /* shown below */ } toast('Replay link copied'); }));
	}
	if (MODE === 'replay') acts.appendChild(btn('Watch again', 'bal-green b-rp-again', () => { closeAll(); overShown = false; replayGo(0, true); }));
	acts.appendChild(btn('Menu', 'bal-grey b-over-menu', () => { if (MODE === 'normal') toMenu(); else location.href = '/marblefall/'; }));
	b.appendChild(acts);
	if (won) sfx.win();
	modal(won ? 'Run cleared!' : 'Out of marbles', b, { cls: 'mf-over' });
}

// ------------------------------------------------------------------ watching a friend (?spectate=)
function startSpectating() {
	screen = 'game'; V = E.view(E.create('watch')); build(); render();
	spec = net.startSpectate(SPECTATE, {
		onSnapshot: (snap, meta) => {
			if (!snap || snap.v !== 1 || typeof snap.board !== 'string') return;
			const prev = V, first = !specMeta;
			specMeta = meta; V = snap;
			if (!first && V.last && (!prev.last || prev.last.n !== V.last.n)) startAnim(V.last);
			render();
			if (!anim) afterStep();
		},
		onStatus: (s, meta) => { specStatus = s; if (meta && meta.seq != null) specMeta = { ...(specMeta || {}), ...meta }; banner();
			// (the run's replay rides the LAST push, which can land after the end screen is up: it is drawn again with the button)
			if (s === 'over' && !anim && specMeta) { if (overShown && specMeta.replay && !document.querySelector('.b-watch-replay')) { closeAll(); overShown = false; } afterStep(); } },
	});
}

// ------------------------------------------------------------------ a replay (?replay=<seed>.<actions>&t=<action>)
function startReplay() {
	const total = E.countActions(REPLAY.seed, REPLAY.actions);
	screen = 'game';
	if (total == null) { V = E.view(E.create('watch')); build(); render(); modal('This replay will not play', (() => { const b = h('div', 'mf-menu'); b.appendChild(btn('Marblefall menu', 'bal-blue', () => { location.href = '/marblefall/'; })); return b; })()); return; }
	Object.assign(RP, { seed: REPLAY.seed, actions: REPLAY.actions, total, k: 0 });
	S = E.replay(RP.seed, RP.actions, 0); V = E.view(S); build();
	replayGo(clipStart(total) || 0, true);
}
function replayGo(k, instant) {
	k = Math.max(0, Math.min(RP.total, k | 0));
	if (k === RP.k && S && !instant) return;
	const fwd = k === RP.k + 1 && !instant, before = V && V.last ? V.last.n : 0;
	clearTimeout(RP.timer); anim = null;
	if (k < RP.total) { closeAll(); overShown = false; }
	RP.k = k; S = E.replay(RP.seed, RP.actions, k); V = E.view(S);
	if (fwd && V.last && V.last.n !== before) startAnim(V.last);
	render();
	if (!anim) afterStep();
}
function replayAuto(on) { RP.auto = !!on; clearTimeout(RP.timer); if (RP.auto && !anim) { if (RP.k >= RP.total) replayGo(0, true); RP.timer = setTimeout(() => replayGo(RP.k + 1), 300); } renderReplayBar(); }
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

// ------------------------------------------------------------------ the loop, the test hook, boot
let lastNow = performance.now();
function frame(now) {
	const dt = now - lastNow; lastNow = now;
	try { stepAnim(now, dt); draw(now); } catch (e) { console.error(e); }
	requestAnimationFrame(frame);
}
window.__marblefall = {
	ready: false, E, mode: MODE, stats, ui, RP,
	get S() { return S; }, view: () => V, hud: () => hud(), act: (a) => act(a), newRun: (seed) => newRun(seed), toMenu, refresh: () => { if (S) V = E.view(S); render(); },
	anim: () => !!anim, touched: () => (anim ? [...anim.lit] : []), skip: () => finishAnim(), wallet: () => Stars.stars(), replayTo: (k) => replayGo(k, true), replayAt: () => RP.k, get replayTotal() { return RP.total; },
	action: (a, info) => onAction(a, info),
};
async function boot() {
	sfx.wire(document);
	try { await document.fonts.load('16px m6x11'); } catch (e) { /* the fallback font draws */ }
	inp = window.__marblefallInput = startInput({ onAction, pad: true });
	if (MODE === 'spectate') startSpectating();
	else if (MODE === 'replay') startReplay();
	else { build(); if (net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).then(showWallet).catch(() => {}); }
	document.getElementById('boot-loading')?.remove();
	requestAnimationFrame(frame);
	window.__marblefall.ready = true;
}
boot().catch((e) => { console.error(e); const l = document.getElementById('boot-loading'); if (l) l.textContent = 'Marblefall failed to load: ' + e.message; });
