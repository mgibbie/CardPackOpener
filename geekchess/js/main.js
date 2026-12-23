// geekchess/js/main.js — Geek Chess's page (Plans/GEEK_CHESS_PLAN.md stage 3): one Passant-like match against the AI, in
// Passant's three-column frame. Played by mouse or touch (tap a piece, tap where it goes), keyboard or controller
// (site/input.js: arrows / d-pad move a cursor, Z / A picks up and puts down, X / B lets go, Q / E or L / R jump between
// your pieces that can move). The rules are the engine's; this file only shows them and asks it.
//   test hook: window.__geekchess   input: window.__geekchessInput
import * as E from './engine.js';
import { choose, LEVELS } from './ai.js';
import { firstMatch } from './content/rulesets.js';
import { PIECES } from './content/pieces.js';
import { makeView, moveDiagram } from './draw.js';
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const LEVEL = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get('level') ?? 1)));
const view = makeView($('gc-board'));
let S = null, seed = 1, legal = [], sel = -1, cursor = 12, showCursor = false, hover = -1, last = null, busy = false, thinkId = 0;
let moving = null, flashes = [], promo = null, endFocus = false;

// ---------------------------------------------------------------- the match
function start(newSeed, setup = firstMatch()) {
	seed = newSeed >>> 0 || 1;
	S = E.newMatch({ rules: 'passant', setup, seed });
	legal = E.actions(S); sel = -1; last = null; busy = false; promo = null; flashes = []; moving = null; thinkId++;
	$('gc-end').hidden = true; $('gc-promo').hidden = true;
	cursor = Object.values(S.pieces).find((p) => p.side === 0 && PIECES[p.type].royal).sq;
	for (const id of ['gc-badges', 'gc-coins']) $(id).innerHTML = '<i></i>'.repeat(4);   // (empty: items come with the run, stage 4)
	panels();
}
const mineAt = (sq) => { const id = S.board[sq]; return id && S.pieces[id].side === 0 ? S.pieces[id] : null; };
const targetsOf = (id) => legal.filter((a) => a.k === 'move' && a.id === id);
const hitSq = (a) => (a.cap && a.stay ? a.capSq : a.cap ? a.capSq : a.to);

/** A square chosen (a tap, a click, Z / A on the cursor). */
function choose_(sq) {
	if (busy || S.result || promo || sq < 0) return;
	const p = mineAt(sq);
	if (sel >= 0) {
		const id = S.board[sel], opts = targetsOf(id).filter((a) => hitSq(a) === sq || a.to === sq);
		if (opts.length) {
			if (opts.length > 1 && opts.every((a) => a.promo)) return openPromo(opts);
			return play(opts[0]);
		}
	}
	if (p && targetsOf(p.id).length) { sel = sq; sfx.select(); }
	else if (p) { sel = -1; sfx.error(); }
	else sel = -1;
	panels();
}
function play(a) {
	busy = true; sel = -1; promo = null; $('gc-promo').hidden = true;
	const p = S.pieces[a.id];
	if (!a.stay) moving = { id: a.id, from: a.from, to: a.to, type: p.type, side: p.side, t: 0, t0: performance.now() };
	const after = () => {
		moving = null;
		S = E.act(S, a);
		last = { from: a.from, to: a.stay ? a.capSq : a.to };
		if (a.cap) { flashes.push({ sq: a.capSq, t0: performance.now() }); sfx.chips(); } else sfx.card();
		legal = E.actions(S);
		panels();
		if (S.result) return end();
		if (S.side === 1) return think();
		busy = false;
		panels();
	};
	if (moving) setTimeout(after, 170); else after();
}
let worker = null;
try { worker = new Worker(new URL('./ai_worker.js', import.meta.url), { type: 'module' }); } catch { worker = null; }
function think() {
	busy = true;
	const id = ++thinkId, t0 = performance.now(), opts = { level: LEVEL, seed: (seed + S.ply * 7919) >>> 0 };
	const done = (a) => { if (id !== thinkId || !a) return; setTimeout(() => { if (id === thinkId) play(a); }, Math.max(0, 380 - (performance.now() - t0))); };
	if (worker) {
		worker.onmessage = (e) => { if (e.data.id === id) { hook.workerAnswered++; done(e.data.action); } };
		worker.onerror = () => { worker = null; done(choose(S, opts)); };
		worker.postMessage({ id, state: S, level: opts.level, seed: opts.seed });
	} else setTimeout(() => done(choose(S, opts)), 20);
}
function end() {
	busy = true;
	const won = S.result.winner === 0;
	$('gc-end-title').textContent = won ? 'Victory' : S.result.winner === -1 ? 'A draw' : 'Defeat';
	$('gc-end-why').textContent = whyText(S.result);
	$('gc-end').hidden = false; endFocus = true;
	if (won) sfx.win(); else sfx.error();
	panels();
}
const whyText = (r) => ({ checkmate: 'Checkmate.', stalemate: r.winner === 0 ? 'They have no move left.' : 'You have no move left.', 'all but the king taken': 'All but the King taken.', 'out of turns': 'Out of turns.' }[r.why] || (r.why[0].toUpperCase() + r.why.slice(1) + '.'));

// ---------------------------------------------------------------- promotion
function openPromo(opts) {
	promo = { opts, i: 0 };
	const list = $('gc-promo-list'); list.innerHTML = '';
	opts.forEach((a, i) => { const b = document.createElement('button'); b.className = 'bal-btn bal-blue'; b.type = 'button'; b.textContent = PIECES[a.promo].name; b.dataset.promo = a.promo; b.onclick = () => play(a); list.appendChild(b); if (!i) b.classList.add('focus'); });
	$('gc-promo').hidden = false;
	sfx.open();
}
function promoFocus(d) { if (!promo) return; promo.i = (promo.i + d + promo.opts.length) % promo.opts.length; [...$('gc-promo-list').children].forEach((b, i) => b.classList.toggle('focus', i === promo.i)); }

// ---------------------------------------------------------------- the panels
function panels() {
	const banner = $('gc-banner');
	banner.textContent = S.result ? 'Match over' : S.side === 0 ? 'Your turn' : 'Enemy turn';
	banner.className = S.result ? 'over' : S.side === 0 ? 'you' : 'foe';
	const look = hover >= 0 && S.board[hover] ? hover : showCursor && S.board[cursor] ? cursor : sel;
	const info = $('gc-info');
	if (look >= 0 && S.board[look]) info.innerHTML = cardHTML(S.pieces[S.board[look]]);
	else info.innerHTML = '<h3>Victory Conditions</h3>' + goalsHTML();
	const sc = E.score(S, 0);
	$('gc-stats').innerHTML = [['Turn', S.turn], ['Score', `<b class="${sc > 0 ? 'good' : sc < 0 ? 'bad' : ''}">${sc > 0 ? '+' : ''}${sc}</b>`], ['Promotion row', S.h], ['Opponent', LEVELS[LEVEL].name]].map(([k, v]) => `<div class="gc-stat">${k} <b>${v}</b></div>`).join('');
	$('gc-hint').textContent = 'Tap a piece, then where it goes. Keys: arrows move, Z picks up and puts down, X lets go, Q / E jump between your pieces.';
}
function goalsHTML() {
	const R = S.rules, foeNon = Object.values(S.pieces).filter((p) => p.side === 1 && !PIECES[p.type].royal).length;
	return R.goals.filter((g) => !g.side || g.side === 'both' || g.side === 0).map((g) => {
		const won = S.result && S.result.winner === 0;
		let text = '', prog = '', done = false;
		if (g.k === 'checkmate') { text = 'Checkmate'; done = won && S.result.why === 'checkmate'; }
		else if (g.k === 'wipeNonRoyal') { text = 'Take all but the King'; prog = foeNon + ' left'; done = foeNon === 0; }
		else if (g.k === 'checksInRow') { text = `Check ${g.n} turns in a row`; prog = `${S.checks[0]}/${g.n}`; done = S.checks[0] >= g.n; }
		else if (g.k === 'leadHeld') { text = `Score +${g.n} for ${g.turns} turns`; prog = `${S.lead[0]}/${g.turns}`; done = S.lead[0] >= g.turns; }
		else if (g.k === 'captureAll') { text = 'Take every piece'; }
		else if (g.k === 'royalCaptured') { if (R.check) return ''; text = 'Take the King'; }   // (with check, taking a King is the twin-crowns rule, not a condition to show)
		else return '';
		return `<div class="gc-goal${done ? ' done' : ''}" data-goal="${g.k}"><span class="dot"></span>${text}${prog ? `<span class="prog">${prog}</span>` : ''}</div>`;
	}).join('');
}
function cardHTML(p) {
	const D = PIECES[p.type], dia = moveDiagram(p.type, E), key = (v) => v.join(',');
	const mv = new Set(dia.moves.map(key)), cp = new Set(dia.captures.map(key));
	let cells = '';
	for (let y = 2; y >= -2; y--) for (let x = -2; x <= 2; x++) {
		const k = key([x, y]), c = !x && !y ? 'me' : mv.has(k) && cp.has(k) ? 'both' : mv.has(k) ? 'mv' : cp.has(k) ? 'cp' : '';
		cells += `<i class="${c}"></i>`;
	}
	const rules = [D.royal && 'If it is taken, or checkmated, you lose.', D.shoots && 'Takes without moving: it stays on its square.', D.promotes && 'Promotes on the far row.', D.pawnlike && 'Two squares on its first move.', D.castles && 'Can castle.'].filter(Boolean);
	return `<div class="gc-card" data-card="${p.type}"><h4>${D.name}${p.side === 1 ? ' <small>(theirs)</small>' : ''}</h4><div class="grid">${cells}</div>${rules.map((r) => `<p>${r}</p>`).join('')}<p>Value <span class="value">${D.value}</span></p></div>`;
}

// ---------------------------------------------------------------- input
$('gc-board').addEventListener('pointerdown', (e) => { showCursor = false; const sq = view.squareAt(e.clientX, e.clientY); if (sq >= 0) cursor = sq; choose_(sq); });
$('gc-board').addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const sq = view.squareAt(e.clientX, e.clientY); if (sq !== hover) { hover = sq; panels(); } });
$('gc-board').addEventListener('pointerleave', () => { hover = -1; panels(); });
$('gc-resign').addEventListener('click', () => { if (S.result) return; S = { ...S, result: { winner: 1, why: 'resigned' } }; thinkId++; end(); });
$('gc-again').addEventListener('click', () => start((seed * 1103515245 + 12345) >>> 0));
sfx.wire(document);
function step(dx, dy) {
	const x = cursor % S.w, y = (cursor - x) / S.w;
	cursor = Math.max(0, Math.min(S.h - 1, y + dy)) * S.w + Math.max(0, Math.min(S.w - 1, x + dx));
}
function cycle(d) {   // Q / E: the next of your pieces that can move
	const mine = [...new Set(legal.filter((a) => a.k === 'move').map((a) => S.pieces[a.id].sq))].sort((a, b) => a - b);
	if (!mine.length) return;
	const i = mine.indexOf(sel >= 0 ? sel : cursor);
	cursor = mine[(i + d + mine.length) % mine.length];
	sel = cursor;
}
window.__geekchessInput = startInput({
	pad: true,
	onAction(action) {
		if (!S) return false;
		if (!$('gc-end').hidden) { if (action === 'confirm' || action === 'menu') { $('gc-again').click(); return true; } return false; }
		if (promo) {
			if (action === 'left' || action === 'up' || action === 'prev') promoFocus(-1);
			else if (action === 'right' || action === 'down' || action === 'next') promoFocus(1);
			else if (action === 'confirm') play(promo.opts[promo.i]);
			else if (action === 'cancel') { promo = null; $('gc-promo').hidden = true; sfx.back(); }
			return true;
		}
		showCursor = true;
		if (action === 'up') step(0, 1); else if (action === 'down') step(0, -1); else if (action === 'left') step(-1, 0); else if (action === 'right') step(1, 0);
		else if (action === 'confirm') choose_(cursor);
		else if (action === 'cancel') { if (sel >= 0) sfx.back(); sel = -1; }
		else if (action === 'prev') cycle(-1); else if (action === 'next') cycle(1);
		else return false;
		panels();
		return true;
	},
});

// ---------------------------------------------------------------- drawing
function frame(now) {
	if (S) {
		if (moving) moving.t = Math.min(1, (now - moving.t0) / 160);
		flashes = flashes.filter((f) => now - f.t0 < 420);
		const targets = sel >= 0 && S.board[sel] ? targetsOf(S.board[sel]) : [];
		view.draw(S, { sel, targets, cursor, showCursor, last, theme: 0, hide: moving && moving.id, moving: moving && { ...moving }, flash: flashes.map((f) => ({ sq: f.sq, t: (now - f.t0) / 420 })) });
	}
	requestAnimationFrame(frame);
}
start(Number(params.get('seed')) || (Date.now() % 1000000) + 1);
requestAnimationFrame(frame);
const hook = window.__geekchess = {
	ready: true, workerAnswered: 0, load: (setup, sd = 1) => start(sd, setup), state: () => S, legal: () => legal, sel: () => sel, cursor: () => cursor, busy: () => busy, level: LEVEL,
	choose: (sq) => choose_(sq), restart: (sd) => start(sd || seed + 1),
	/** Where a square is on the page (client coordinates), for a test's tap. */
	at: (sq) => { const g = view.geometry(), r = $('gc-board').getBoundingClientRect(), x = sq % S.w, y = (sq - x) / S.w; return [r.left + (g.x0 + (x + 0.5) * g.tile) / g.dpr, r.top + (g.y0 + (S.h - 1 - y + 0.5) * g.rowH) / g.dpr]; },
};
