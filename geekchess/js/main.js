// geekchess/js/main.js — Geek Chess's page (Plans/GEEK_CHESS_PLAN.md stages 3-4): the Passant-like RUN in Passant's three-column
// frame. Screens: the round select (Standard / Challenging / Skip, or the Boss), a match, the round's winnings, the shop, a
// pack, the end of the run. Your army's 2 x 8 setup board shows under the round select and the shop (tap two squares to swap).
// Played by mouse or touch, keyboard or controller (site/input.js): on the board, arrows / d-pad aim a cursor, Z / A picks up
// and plays, X / B lets go, Q / E or L / R jump between your pieces, C / X (the top button) picks a coin; on the other screens
// the arrows / d-pad move between the buttons and Z / A presses. The rules are the engine's (engine.js, run.js); this file
// shows them and asks them. The run is saved as its seed and its log (localStorage), and resumed by replaying it.
//   test hook: window.__geekchess   input: window.__geekchessInput
import * as E from './engine.js';
import * as RUNS from './run.js';
import { choose, LEVELS } from './ai.js';
import { PIECES } from './content/pieces.js';
import { firstMatch } from './content/rulesets.js';
import { ITEMS } from './content/items.js';
import { COINS } from './content/coins.js';
import { makeView, moveDiagram, drawPiece } from './draw.js';
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';
import * as Stars from '/site/stars.js';
import * as net from './net.js';
import { clipStart, copyClip } from '/site/clip.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const LEVEL = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get('level') ?? 1)));
const SAVE = 'geekchess_run_v1', REPLAYS = 'magepunk_geekchess_replays_v1';   // (REPLAYS: this device's last runs, for the site's replay library)
// what this page is: a run (normal), a friend's run watched live (?spectate=<user>), or a finished run played back (?replay=<seed>.<record>&t=<step>)
const SPECTATE = params.get('spectate'), REPLAY = RUNS.parseReplay(params.get('replay'));
const MODE = SPECTATE ? 'spectate' : REPLAY ? 'replay' : 'normal';
const view = makeView($('gc-board'));
let RUN = null, S = null, practice = false, legal = [], sel = -1, cursor = 12, showCursor = false, hover = -1, last = null, busy = false, thinkId = 0;
let moving = null, flashes = [], promo = null, coinSel = -1, cell = null, picked = null, focusEl = null, info = null, seenWin = '';
// stars (stage 6): a run that pays is begun with the server's seed; when it ends its record is sent and the server pays it
let paid = false, pay = null;   // pay: { state: 'sending' | 'paid' | 'guest' | 'practice' | 'error', stars?, error? }

// ---------------------------------------------------------------- the run
function save() { try { if (RUN && !practice) localStorage.setItem(SAVE, JSON.stringify({ seed: RUN.seedStr, level: RUN.level, log: RUN.log, paid, pay: pay && pay.state === 'paid' ? pay : null })); } catch { /* private mode */ } }
/** A new run: signed in, on a seed the server gives (so the run pays); else, or offline, on one of its own (practice). */
async function newRun(seed) {
	let s = seed, server = false;
	if (s === undefined && net.isLoggedIn()) { try { const r = await net.call('stars-seed', { game: 'geekchess' }); if (r && r.seed) { s = r.seed; server = true; } } catch { /* offline: practice */ } }
	if (s === undefined) s = (Date.now() % 1000000) + 1;
	RUN = RUNS.newRun({ seed: s, level: LEVEL }); practice = false; seenWin = ''; paid = server; pay = null; save(); enter(); startBroadcast();
}
// ---------------------------------------------------------------- live: friends watch the run (presence 'geekchess:<label>')
let publisher = null, ended = null;
const strip = (m) => (m ? { ...m, log: [], events: [], rng: 0 } : null);   // (a watcher is not sent the match's dice: its stream would foretell the rolls)
function snapshot() {
	if (!RUN) return null;
	const r = RUN;
	return { v: 1, run: { phase: r.phase, stage: r.stage, round: r.round, money: r.money, won: r.won, bosses: r.bosses, badges: r.badges, coins: r.match ? r.match.coins[0] : r.coins, roster: r.roster, kind: r.kind, boss: r.boss, level: r.level, last: r.last }, match: strip(S && !practice ? S : null) };
}
const labelOf = () => (!RUN ? '' : RUN.phase === 'won' ? 'won the run' : RUN.phase === 'lost' ? `out at stage ${RUN.stage}` : `stage ${RUN.stage}, ${title().toLowerCase()}`);
const betOf = () => (!RUN ? null : { run: RUN.seedStr, prog: RUN.won, res: RUN.phase === 'won' ? 'win' : RUN.phase === 'lost' ? 'lose' : null });   // (prog: matches won; betting closes at server/bets.mjs MARK)
function startBroadcast() {
	if (MODE !== 'normal' || practice) return;
	if (publisher) publisher.stop();
	ended = null;
	publisher = net.startPublisher(() => (ended ? ended.view : snapshot()), () => (ended ? ended.label : labelOf()), { bet: () => (ended ? ended.bet : betOf()) });
}
/** The run is over: its last push (with its replay link), and this device's list of runs. */
function runEnded() {
	if (MODE !== 'normal' || !RUN || ended) return;
	const won = RUN.phase === 'won', param = RUNS.replayParam(RUN);
	ended = { view: snapshot(), label: labelOf(), bet: betOf() };
	if (publisher) { const p = publisher; setTimeout(() => p.finish({ won, replay: param }).catch(() => {}), 1200); }
	try { const list = JSON.parse(localStorage.getItem(REPLAYS) || '[]').filter((x) => x && x.p !== param); list.unshift({ p: param, won, stage: RUN.stage, wins: RUN.won, when: Date.now() }); localStorage.setItem(REPLAYS, JSON.stringify(list.slice(0, 10))); } catch { /* full */ }
}
function resume() {
	try { const j = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (j && j.seed && Array.isArray(j.log)) { RUN = RUNS.replayRun({ seed: /^\d+$/.test(String(j.seed)) ? Number(j.seed) : j.seed, log: j.log, level: j.level ?? 1 }); practice = false; seenWin = 'w' + RUN.won; paid = !!j.paid; pay = j.pay || null; return true; } } catch { /* a broken save: a new run */ }
	return false;
}
/** A run-level action (a pick, a buy ...): the next run, saved, its screen shown; the keys' focus stays where it was (the same
 *  control, or its neighbour), so a player buying with a pad does not lose their place. */
function runAct(a) {
	if (MODE !== 'normal') return;
	const keep = focusKey();
	RUN = RUNS.runAct(RUN, a); save(); info = null; enter();
	if (keep && RUN.phase === 'shop') { const list = navigable(), same = list.find((b) => b.dataset[keep[0]] === keep[1]); setFocus(same || list.find((b) => b.dataset.buy !== undefined) || focusEl); }
}
const FOCUS_KEYS = ['buy', 'reroll', 'pawn', 'next', 'cell', 'take', 'pick', 'badge', 'coin'];
const focusKey = () => { if (!focusEl) return null; const k = FOCUS_KEYS.find((x) => focusEl.dataset[x] !== undefined); return k ? [k, focusEl.dataset[k]] : null; };
/** Shows the screen the run is on. */
function enter() {
	if (MODE !== 'normal') return watchShow();
	thinkId++;   // (an opponent's reply still on its way belongs to the screen that was: it is dropped)
	busy = false; sel = -1; coinSel = -1; promo = null; cell = null; picked = null; moving = null;
	S = practice ? S : RUN && RUN.phase === 'match' ? RUN.match : null;
	if (S) { legal = E.actions(S); const k = Object.values(S.pieces).find((p) => p.side === 0 && PIECES[p.type].royal); cursor = k ? k.sq : 12; last = null; }
	for (const id of ['gc-select', 'gc-shop', 'gc-pack']) $(id).hidden = true;
	$('gc-board').hidden = !S; $('gc-banner').hidden = !S; $('gc-army').hidden = practice || !RUN || !['select', 'shop'].includes(RUN.phase);
	$('gc-promo').hidden = true; $('gc-end').hidden = true; $('gc-win').hidden = true;
	if (!practice && RUN) {
		if (RUN.phase === 'select') selectScreen();
		else if (RUN.phase === 'shop') { shopScreen(); if (RUN.last && RUN.last.won && seenWin !== 'w' + RUN.won) winnings('w' + RUN.won); }   // (once per match won)
		else if (RUN.phase === 'pack') packScreen();
		else if (RUN.phase === 'won' || RUN.phase === 'lost') { endScreen(); claim(); runEnded(); }
	}
	setupBoard(); slots(); panels(); focusFirst();
}
const title = () => (practice ? 'Practice' : !RUN ? '' : RUN.phase === 'shop' ? 'Shop' : RUN.phase === 'pack' ? 'Pack' : RUN.phase === 'select' ? (RUN.round === 3 ? 'Boss' : 'Round Select') : RUN.phase === 'match' ? (RUN.round === 3 ? 'Boss Round' : 'Round ' + RUN.round) : RUN.phase === 'won' ? 'Victory' : 'Run over');

// ---------------------------------------------------------------- the screens
function pieceCanvas(type, side, size = 40) {
	const c = document.createElement('canvas'), d = window.devicePixelRatio || 1;
	c.width = Math.round(size * d); c.height = Math.round(size * 1.25 * d); c.style.width = size + 'px'; c.style.height = size * 1.25 + 'px';
	drawPiece(c.getContext('2d'), type, side, size * d / 2, size * 1.18 * d, size * 0.86 * d);
	return c;
}
/** An enemy army's two back ranks, small. */
function armyPreview(army) {
	const g = document.createElement('div'); g.className = 'gc-mini';
	for (const y of [7, 6]) for (let x = 0; x < 8; x++) { const i = document.createElement('i'); const p = army.find((q) => q.x === x && q.y === y); if (p) i.appendChild(pieceCanvas(p.type, 1, 20)); i.className = (x + y) % 2 ? 'l' : 'd'; g.appendChild(i); }
	return g;
}
function button(text, cls, onClick, attrs = {}) {
	const b = document.createElement('button'); b.type = 'button'; b.className = 'bal-btn ' + cls; b.textContent = text; b.dataset.nav = ''; b.onclick = (e) => { e.stopPropagation(); onClick(); };
	for (const [k, v] of Object.entries(attrs)) b.dataset[k] = v;
	return b;
}
function selectScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	const cards = RUN.offers.boss ? [RUN.offers.boss] : [RUN.offers.standard, RUN.offers.challenging, RUN.offers.skip];
	for (const o of cards) {
		const c = document.createElement('div'); c.className = 'gc-round ' + o.kind; c.dataset.round = o.kind;
		const name = { standard: 'Standard', challenging: 'Challenging', skip: 'Skip Round', boss: 'Boss' }[o.kind];
		c.innerHTML = `<h3>${name}</h3>`;
		if (o.army) {
			c.appendChild(armyPreview(o.army));
			c.insertAdjacentHTML('beforeend', `<p>Difficulty <b>${RUNS.difficulty(o.army)}</b></p><p>Reward <b class="money">$${o.reward}</b></p>`);
			if (o.badge) c.insertAdjacentHTML('beforeend', `<p class="gc-boss" data-boss="${o.badge}"><b>${ITEMS[o.badge].name}</b>: ${ITEMS[o.badge].text}</p>`);
		} else c.insertAdjacentHTML('beforeend', '<p class="gc-skip">Take a pack instead: one of three things, free. No reward and no shop this round.</p>');
		c.appendChild(button('Select', o.kind === 'challenging' ? 'bal-red' : o.kind === 'skip' ? 'bal-purple' : o.kind === 'boss' ? 'bal-orange' : 'bal-green', () => { sfx.press(); runAct({ k: 'pick', kind: o.kind }); }, { pick: o.kind }));
		el.appendChild(c);
	}
}
const offerLabel = (o) => (o.what === 'piece' ? PIECES[o.type].name : o.what === 'badge' ? ITEMS[o.key].name : COINS[o.key].name);
const offerText = (o) => (o.what === 'piece' ? `A ${PIECES[o.type].name}, value ${PIECES[o.type].value}: it joins your army.` : o.what === 'badge' ? `${ITEMS[o.key].text} (${ITEMS[o.key].rarity})` : COINS[o.key].text);
const initials = (name) => name.split(/\s+/).filter((w) => /^[A-Z]/.test(w)).map((w) => w[0]).join('').slice(0, 2) || name.slice(0, 2);
function offerIcon(o) {
	if (o.what === 'piece') return pieceCanvas(o.type, 0, 40);
	const i = document.createElement('span'); i.className = 'gc-icon ' + (o.what === 'badge' ? 'badge ' + ITEMS[o.key].rarity : 'coin'); i.textContent = initials(offerLabel(o)); return i;
}
function shopScreen() {
	const el = $('gc-shop'); el.hidden = false; el.innerHTML = '';
	const acts = RUNS.runActions(RUN), can = (k, i) => acts.some((a) => a.k === k && (i === undefined || a.i === i));
	const row = (cls) => { const r = document.createElement('div'); r.className = 'gc-shop-row ' + cls; el.appendChild(r); return r; };
	const top = row('items'), bar = row('bar'), mid = row('pieces');
	RUN.shop.offers.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer' + (o ? '' : ' sold'); box.dataset.offer = i;
		if (o) {
			box.appendChild(offerIcon(o));
			box.insertAdjacentHTML('beforeend', `<p>${offerLabel(o)}</p><span class="gc-price">$${o.price}</span>`);
			const b = button('Buy', 'bal-green', () => { sfx.coin(); runAct({ k: 'buy', i }); }, { buy: i });
			b.disabled = !can('buy', i);
			b.onmouseenter = box.onmouseenter = () => { info = { title: offerLabel(o), text: offerText(o) }; panels(); };
			box.appendChild(b);
		} else box.insertAdjacentHTML('beforeend', '<p>Sold</p>');
		(i < 4 ? top : mid).appendChild(box);
	});
	const re = button(`Re-roll $${RUNS.rerollCost(RUN)}`, 'bal-blue', () => { sfx.press(); runAct({ k: 'reroll' }); }, { reroll: '' }); re.disabled = !can('reroll');
	const pawn = button(`Emergency Pawn $${RUNS.RUN.EMERGENCY}`, 'bal-grey', () => { sfx.coin(); runAct({ k: 'pawn' }); }, { pawn: '' }); pawn.disabled = !can('pawn');
	const next = button('Next Round →', 'bal-orange', () => { sfx.press(); runAct({ k: 'next' }); }, { next: '' });
	bar.append(re, pawn, next);
}
function packScreen() {
	const el = $('gc-pack'); el.hidden = false; el.innerHTML = '<h3>Choose one</h3>';
	const r = document.createElement('div'); r.className = 'gc-shop-row items'; el.appendChild(r);
	RUN.pack.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer'; box.dataset.packItem = i;
		box.appendChild(offerIcon(o)); box.insertAdjacentHTML('beforeend', `<p>${offerLabel(o)}</p>`);
		const b = button('Take', 'bal-green', () => { sfx.press(); runAct({ k: 'pack', i }); }, { take: i });
		b.onmouseenter = box.onmouseenter = () => { info = { title: offerLabel(o), text: offerText(o) }; panels(); };
		box.appendChild(b); r.appendChild(box);
	});
	el.appendChild(button('Take nothing', 'bal-grey', () => { sfx.back(); runAct({ k: 'pack', i: -1 }); }, { take: -1 }));
}
function winnings(key) {
	seenWin = key;
	const L = RUN.last;
	$('gc-win-lines').innerHTML = L.lines.map(([k, v]) => `<div class="gc-stat">${k} <b class="${v < 0 ? 'bad' : 'money'}">${v < 0 ? '-' : ''}$${Math.abs(v)}</b></div>`).join('') + `<div class="gc-stat total">Total reward <b class="money">$${L.total}</b></div>`;
	$('gc-win').hidden = false;
	sfx.coin();
}
function endScreen() {
	const won = RUN.phase === 'won';
	$('gc-end-title').textContent = won ? 'You won the run' : 'Run over';
	$('gc-end-why').textContent = won ? `All ${RUNS.RUN.STAGES} stages cleared.` : `Stage ${RUN.stage}, ${RUN.round === 3 ? 'the boss' : 'round ' + RUN.round}: ${whyText(RUN.last ? RUN.last.why : '')}`;
	$('gc-again').textContent = 'New run';
	$('gc-end').hidden = false;
	showPay();
	endLinks(RUNS.replayParam(RUN));
	if (won) sfx.win();
}
/** The end card's replay buttons: watch the run back, or copy its link. */
function endLinks(param) {
	const box = $('gc-end-links'); if (!box) return;
	box.innerHTML = '';
	const url = location.origin + '/geekchess/?replay=' + param;
	box.append(button('Watch replay', 'bal-blue', () => { location.href = url; }, { watchReplay: '' }), button('Copy replay link', 'bal-orange', async () => { window.__lastReplayLink = url; try { await navigator.clipboard.writeText(url); } catch { /* no clipboard */ } sfx.press(); }, { copyReplay: '' }));
}
/** The run is over: send its record (once); the server replays it and pays. */
async function claim() {
	if (pay && (pay.state === 'paid' || pay.state === 'sending')) return showPay();
	if (!net.isLoggedIn()) { pay = { state: 'guest' }; return showPay(); }
	if (!paid) { pay = { state: 'practice' }; return showPay(); }
	pay = { state: 'sending' }; showPay();
	let r = null;
	try { r = await net.call('stars-earn', { game: 'geekchess', seed: RUN.seedStr, acts: RUNS.encode(RUN) }); } catch (e) { r = { error: String((e && e.message) || e) }; }
	if (r && r.wallet) Stars.absorb(r.wallet);
	pay = r && !r.error ? { state: 'paid', stars: r.paid || 0 } : { state: 'error', error: (r && r.error) || 'no answer' };
	save(); showPay(); panels();
}
function showPay() {
	const el = $('gc-end-pay'); if (!el) return;
	const worth = RUNS.starsFor(RUN);
	el.dataset.pay = pay ? pay.state : '';
	el.innerHTML = !pay ? '' : pay.state === 'paid' ? `<b class="money">+${pay.stars} ★</b> paid into your wallet (★ ${Stars.stars()})` : pay.state === 'sending' ? `This run is worth ${worth} ★: sending it to be checked…` : pay.state === 'guest' ? `This run would be worth ${worth} ★. Sign in to earn stars.` : pay.state === 'practice' ? 'A practice run (not begun with the server): no stars.' : `No stars: ${pay.error}`;
}
/** Your army's setup board (tap a piece, then a square: they swap). */
function setupBoard() {
	const el = $('gc-setup'); el.innerHTML = '';
	if (!RUN || practice) return;
	for (const y of [1, 0]) for (let x = 0; x < 8; x++) {
		const b = document.createElement('button'); b.type = 'button'; b.className = 'gc-cell ' + ((x + y) % 2 ? 'l' : 'd') + (cell && cell[0] === x && cell[1] === y ? ' chosen' : ''); b.dataset.nav = ''; b.dataset.cell = x + ',' + y;
		const p = RUN.roster.find((q) => q.x === x && q.y === y);
		if (p) { b.appendChild(pieceCanvas(p.type, 0, 30)); b.onmouseenter = () => { info = { title: PIECES[p.type].name, text: `Value ${PIECES[p.type].value}.` + (Object.keys(p.mods || {}).length ? ' ' + Object.keys(p.mods).join(', ') + '.' : '') }; panels(); }; }
		b.onclick = () => cellTap(x, y);
		el.appendChild(b);
	}
}
function cellTap(x, y) {
	if (MODE !== 'normal') return;
	const p = RUN.roster.find((q) => q.x === x && q.y === y);
	if (!cell) { if (p) { cell = [x, y]; picked = { what: 'piece', i: RUN.roster.indexOf(p) }; sfx.select(); } }
	else if (cell[0] === x && cell[1] === y) { cell = null; picked = null; }
	else { const from = cell; cell = null; picked = null; try { const key = x + ',' + y; runAct({ k: 'arrange', from, to: [x, y] }); sfx.card(); setFocus(navigable().find((b) => b.dataset.cell === key) || focusEl); return; } catch { sfx.error(); } }
	const key = x + ',' + y; setupBoard(); panels(); setFocus(navigable().find((b) => b.dataset.cell === key) || null);
}
/** The badge and coin slots: owned ones show; in a match a coin is chosen to use; in the shop, to sell. */
function slots() {
	const badges = RUN && !practice ? RUN.badges : [], coins = S ? S.coins[0] : RUN && !practice ? RUN.coins : [];
	$('gc-badge-n').textContent = `${badges.length}/${RUNS.RUN.BADGES}`; $('gc-coin-n').textContent = `${coins.length}/${RUNS.RUN.COINS}`;
	const fill = (id, list, what) => {
		const el = $(id); el.innerHTML = '';
		for (let i = 0; i < 4; i++) {
			const k = list[i], b = document.createElement(k ? 'button' : 'i');
			if (k) {
				const D = what === 'badge' ? ITEMS[k] : COINS[k];
				b.type = 'button'; b.dataset.nav = ''; b.dataset[what] = i;
				b.className = 'gc-slot ' + (what === 'badge' ? 'badge ' + D.rarity : 'coin') + ((what === 'coin' && coinSel === i) || (picked && picked.what === what && picked.i === i) ? ' chosen' : '');
				b.textContent = initials(D.name);
				b.onmouseenter = () => { info = { title: D.name, text: D.text }; panels(); };
				b.onclick = () => slotTap(what, i);
			}
			el.appendChild(b);
		}
	};
	fill('gc-badges', badges, 'badge'); fill('gc-coins', coins, 'coin');
}
function slotTap(what, i) {
	if (MODE !== 'normal' && !(RUN && RUN.badges)) return;
	if (MODE !== 'normal') { const k = (what === 'badge' ? RUN.badges : RUN.coins)[i]; if (k) { const D = what === 'badge' ? ITEMS[k] : COINS[k]; info = { title: D.name, text: D.text }; panels(); } return; }
	if (S && what === 'coin' && !busy && S.side === 0 && !S.result) { coinSel = coinSel === i ? -1 : i; sel = -1; sfx.select(); }
	else if (RUN && RUN.phase === 'shop') { picked = picked && picked.what === what && picked.i === i ? null : { what, i }; cell = null; sfx.select(); setupBoard(); }
	const list = what === 'badge' ? RUN.badges : S ? S.coins[0] : RUN.coins, k = list[i];
	if (k) { const D = what === 'badge' ? ITEMS[k] : COINS[k]; info = { title: D.name, text: D.text }; }
	slots(); panels(); setFocus(navigable().find((b) => b.dataset[what] === String(i)) || null);
}

// ---------------------------------------------------------------- the match
const mineAt = (sq) => { const id = S.board[sq]; return id && S.pieces[id].side === 0 ? S.pieces[id] : null; };
const targetsOf = (id) => legal.filter((a) => a.k === 'move' && a.id === id);
const hitSq = (a) => (a.cap ? a.capSq : a.to);
function boardTap(sq) {
	if (MODE !== 'normal') return;
	if (!S || busy || S.result || promo || sq < 0) return;
	if (coinSel >= 0) {   // a coin chosen: its target
		const a = legal.find((x) => x.k === 'use' && x.slot === coinSel && x.target === sq);
		if (a) return play(a);
		sfx.error(); return;
	}
	const p = mineAt(sq);
	if (sel >= 0) {
		const opts = targetsOf(S.board[sel]).filter((a) => hitSq(a) === sq || a.to === sq);
		if (opts.length) { if (opts.length > 1 && opts.every((a) => a.promo)) return openPromo(opts); return play(opts[0]); }
	}
	if (p && targetsOf(p.id).length) { sel = sq; sfx.select(); } else if (p) { sel = -1; sfx.error(); } else sel = -1;
	panels();
}
function play(a) {
	busy = true; sel = -1; coinSel = -1; promo = null; $('gc-promo').hidden = true;
	const p = a.k === 'move' ? S.pieces[a.id] : null;
	if (p && !a.stay) moving = { id: a.id, from: a.from, to: a.to, type: p.type, side: p.side, t0: performance.now(), t: 0 };
	const after = () => {
		moving = null;
		const next = E.act(S, a);   // (the match as it stands after, for the page; the run keeps its own)
		if (!practice) { RUN = RUNS.runAct(RUN, { k: 'move', a }); save(); }
		S = next; legal = E.actions(S);
		if (a.k === 'move') last = { from: a.from, to: a.stay ? a.capSq : a.to };
		if (a.cap) { flashes.push({ sq: a.capSq, t0: performance.now() }); sfx.chips(); } else sfx.card();
		slots(); panels();
		if (S.result) return setTimeout(matchOver, 650);
		if (S.side === 1) return think();
		busy = false; panels();
	};
	if (moving) setTimeout(after, 170); else after();
}
let worker = null;
try { worker = new Worker(new URL('./ai_worker.js', import.meta.url), { type: 'module' }); } catch { worker = null; }
function think() {
	busy = true;
	// (in a run: the run's own level and seed formula, so the server's check thinks the same move; in practice, the page's)
	const id = ++thinkId, t0 = performance.now(), opts = !practice && RUN && RUN.match ? { level: RUN.level, seed: RUNS.aiSeed(RUN) } : { level: LEVEL, seed: (1 + S.ply * 7919) >>> 0 };
	const done = (a) => { if (id !== thinkId || !a) return; setTimeout(() => { if (id === thinkId) play(a); }, Math.max(0, 380 - (performance.now() - t0))); };
	if (worker) {
		worker.onmessage = (e) => { if (e.data.id === id) { hook.workerAnswered++; done(e.data.action); } };
		worker.onerror = () => { worker = null; done(choose(S, opts)); };
		worker.postMessage({ id, state: S, level: opts.level, seed: opts.seed });
	} else setTimeout(() => done(choose(S, opts)), 20);
}
/** A match over: in a run, its next screen; in practice, the end card. */
function matchOver() {
	if (!practice) { enter(); return; }
	const won = S.result.winner === 0;
	$('gc-end-title').textContent = won ? 'Victory' : S.result.winner === -1 ? 'A draw' : 'Defeat';
	$('gc-end-why').textContent = whyText(S.result.why);
	$('gc-again').textContent = 'Play again';
	$('gc-end').hidden = false; busy = true;
	if (won) sfx.win(); else sfx.error();
	panels(); focusFirst();
}
const whyText = (why) => ({ checkmate: 'Checkmate.', stalemate: 'No move left.', 'all but the king taken': 'All but the King taken.', 'out of turns': 'Out of turns.', resigned: 'You resigned.', 'royal captured': 'A King was taken.' }[why] || (why ? why[0].toUpperCase() + why.slice(1) + '.' : ''));
function openPromo(opts) {
	promo = { opts, i: 0 };
	const list = $('gc-promo-list'); list.innerHTML = '';
	opts.forEach((a, i) => { const b = button(PIECES[a.promo].name, 'bal-blue', () => play(a), { promo: a.promo }); if (!i) b.classList.add('focus'); list.appendChild(b); });
	$('gc-promo').hidden = false; sfx.open();
}
function promoFocus(d) { if (!promo) return; promo.i = (promo.i + d + promo.opts.length) % promo.opts.length; [...$('gc-promo-list').children].forEach((b, i) => b.classList.toggle('focus', i === promo.i)); }

// ---------------------------------------------------------------- the panels
function panels() {
	$('gc-title').textContent = title();
	$('gc-title').className = 'gc-plate' + (RUN && !practice && RUN.round === 3 && ['select', 'match'].includes(RUN.phase) ? ' boss' : '') + (RUN && !practice && RUN.phase === 'shop' ? ' shop' : '');
	if (S) {
		const banner = $('gc-banner');
		banner.textContent = S.result ? 'Match over' : coinSel >= 0 ? 'Choose a piece for the coin' : S.side === 0 ? 'Your turn' : 'Enemy turn';
		banner.className = S.result ? 'over' : S.side === 0 ? 'you' : 'foe';
	}
	const el = $('gc-info');
	const look = S ? (hover >= 0 && S.board[hover] ? hover : showCursor && S.board[cursor] ? cursor : sel) : -1;
	if (S && look >= 0 && S.board[look]) el.innerHTML = cardHTML(S.pieces[S.board[look]]);
	else if (info) el.innerHTML = `<div class="gc-card" data-info><h4>${info.title}</h4><p>${info.text}</p></div>`;
	else if (S) el.innerHTML = '<h3>Victory Conditions</h3>' + goalsHTML();
	else el.innerHTML = runInfoHTML();
	const stats = [];
	if (RUN && !practice) stats.push(['Stage', `${RUN.stage}/${RUNS.RUN.STAGES}`], ['Money', `<b class="money">$${RUN.money}</b>`], ['Stars', `<b class="money">★ ${Stars.stars()}</b>`, 'opt']);
	if (S) { const sc = E.score(S, 0); stats.push(['Turn', S.turn], ['Score', `<b class="${sc > 0 ? 'good' : sc < 0 ? 'bad' : ''}">${sc > 0 ? '+' : ''}${sc}</b>`]); }
	stats.push(['Opponent', LEVELS[RUN && !practice ? RUN.level : LEVEL].name, 'opt']);
	$('gc-stats').innerHTML = stats.map(([k, v, opt]) => `<div class="gc-stat${opt ? ' opt' : ''}">${k} <b>${v}</b></div>`).join('');   // (opt: left out where room is short)
	// the left button: Resign in a match; Sell what is chosen in the shop
	const lb = $('gc-resign');
	if (RUN && !practice && RUN.phase === 'shop' && picked) { const royal = picked.what === 'piece' && PIECES[RUN.roster[picked.i].type].royal; lb.textContent = royal ? 'Kings can not be sold' : `Sell $${RUNS.sellValue(RUN, picked.what, picked.i)}`; lb.className = 'bal-btn bal-orange'; lb.disabled = royal; lb.hidden = false; }
	else { lb.textContent = 'Resign'; lb.className = 'bal-btn bal-red'; lb.disabled = false; lb.hidden = !S || !!S.result; }
	$('gc-hint').textContent = S ? 'Tap a piece, then where it goes. Tap a coin, then a piece, to use it. Keys: arrows aim, Z plays, X lets go, Q / E jump between your pieces, C picks a coin.' : 'Arrows or the d-pad move between buttons; Z / A presses; X / B lets go.';
}
function runInfoHTML() {
	if (!RUN) return '';
	if (RUN.phase === 'shop') return '<h3>Shop</h3><p class="gc-note">Buy, sell, or move your pieces on the setup board. Tap a badge, a coin or a piece, then Sell.</p>';
	if (RUN.phase === 'select') return `<h3>Stage ${RUN.stage}</h3><p class="gc-note">${RUN.round === 3 ? 'The boss: its badge changes the rules.' : 'Choose your opponent. A harder one pays more; skipping gives a pack, but no reward and no shop.'}</p>`;
	if (RUN.phase === 'pack') return '<h3>A pack</h3><p class="gc-note">Take one of three things, or nothing.</p>';
	return '';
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
		else if (g.k === 'captureAll') text = 'Take every piece';
		else if (g.k === 'royalCaptured') { if (R.check) return ''; text = 'Take the King'; }   // (with check, taking a King is the twin-crowns rule, not a condition to show)
		else return '';
		return `<div class="gc-goal${done ? ' done' : ''}" data-goal="${g.k}"><span class="dot"></span>${text}${prog ? `<span class="prog">${prog}</span>` : ''}</div>`;
	}).join('');
}
function cardHTML(p) {
	const D = PIECES[p.type], dia = moveDiagram(p.type, E), key = (v) => v.join(',');
	const mv = new Set(dia.moves.map(key)), cp = new Set(dia.captures.map(key));
	let cells = '';
	for (let y = 2; y >= -2; y--) for (let x = -2; x <= 2; x++) { const k = key([x, y]), c = !x && !y ? 'me' : mv.has(k) && cp.has(k) ? 'both' : mv.has(k) ? 'mv' : cp.has(k) ? 'cp' : ''; cells += `<i class="${c}"></i>`; }
	const MOD = { golden: 'Golden: worth 1 gold if still on the board when you win.', mercenary: 'Mercenary: costs 1 gold of the reward if still on the board when you win.', unstable: 'Unstable: a 1 in 3 chance to break after taking.', rainbow: 'Rainbow: taken, it leaves a lesser piece behind.' };
	const rules = [D.royal && 'If it is taken, or checkmated, you lose.', D.shoots && 'Takes without moving: it stays on its square.', D.becomesVictim && 'Becomes the piece it takes.', D.promotes && 'Promotes on the far row.', D.pawnlike && 'Two squares on its first move.', D.castles && 'Can castle.', p.status.frozen && 'Frozen: it can not move or take.', ...Object.keys(p.mods || {}).map((m) => MOD[m])].filter(Boolean);
	return `<div class="gc-card" data-card="${p.type}"><h4>${D.name}${p.side === 1 ? ' <small>(theirs)</small>' : ''}</h4><div class="grid">${cells}</div>${rules.map((r) => `<p>${r}</p>`).join('')}<p>Value <span class="value">${D.value}</span></p></div>`;
}

// ---------------------------------------------------------------- input
$('gc-board').addEventListener('pointerdown', (e) => { showCursor = false; const sq = view.squareAt(e.clientX, e.clientY); if (sq >= 0) cursor = sq; boardTap(sq); });
$('gc-board').addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const sq = view.squareAt(e.clientX, e.clientY); if (sq !== hover) { hover = sq; panels(); } });
$('gc-board').addEventListener('pointerleave', () => { hover = -1; panels(); });
$('gc-resign').addEventListener('click', () => {
	if (RUN && !practice && RUN.phase === 'shop' && picked) { sfx.coin(); const p = picked; picked = null; runAct({ k: 'sell', what: p.what, i: p.i }); return; }
	if (!S || S.result) return;
	thinkId++;
	if (practice) { S = { ...S, result: { winner: 1, why: 'resigned' } }; matchOver(); return; }
	runAct({ k: 'resign' });
});
$('gc-win-go').addEventListener('click', () => { $('gc-win').hidden = true; sfx.press(); focusFirst(); });
$('gc-again').addEventListener('click', () => { if (practice) { startPractice(practiceSetup, (practiceSeed * 1103515245 + 12345) >>> 0); return; } newRun(); });
sfx.wire(document);
/** The buttons that can be reached by keys on the screen now (the topmost open modal's, if one is open). */
function navigable() {
	const modal = [...document.querySelectorAll('.gc-modal')].find((m) => !m.hidden);
	return [...(modal || document).querySelectorAll('[data-nav]')].filter((b) => !b.disabled && !b.hidden && b.offsetParent !== null && !b.closest('[hidden]'));
}
function setFocus(el) { if (focusEl) focusEl.classList.remove('focus'); focusEl = el; if (el) { el.classList.add('focus'); if (el.onmouseenter) el.onmouseenter(); } }
function focusFirst() { const list = navigable(); setFocus(list.find((b) => b.dataset.pick || b.dataset.next !== undefined || b.dataset.take !== undefined || b.id === 'gc-win-go' || b.id === 'gc-again') || list[0] || null); }
function moveFocus(dx, dy) {
	const list = navigable(); if (!list.length) return;
	if (!focusEl || !list.includes(focusEl)) { setFocus(list[0]); return; }
	const r = focusEl.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
	let best = null, bd = Infinity;
	for (const b of list) {
		if (b === focusEl) continue;
		const q = b.getBoundingClientRect(), x = q.left + q.width / 2 - cx, y = q.top + q.height / 2 - cy;
		const along = dx ? x * dx : y * dy, across = dx ? Math.abs(y) : Math.abs(x);
		if (along <= 4) continue;
		const d = along + across * 2.5;
		if (d < bd) { bd = d; best = b; }
	}
	if (best) { setFocus(best); sfx.hover(); }
}
function step(dx, dy) { const x = cursor % S.w, y = (cursor - x) / S.w; cursor = Math.max(0, Math.min(S.h - 1, y + dy)) * S.w + Math.max(0, Math.min(S.w - 1, x + dx)); }
function cycle(d) {
	const mine = [...new Set(legal.filter((a) => a.k === 'move').map((a) => S.pieces[a.id].sq))].sort((a, b) => a - b);
	if (!mine.length) return;
	const i = mine.indexOf(sel >= 0 ? sel : cursor);
	cursor = mine[(i + d + mine.length) % mine.length]; sel = cursor;
}
const onBoard = () => S && !S.result && !$('gc-board').hidden && [...document.querySelectorAll('.gc-modal')].every((m) => m.hidden);
window.__geekchessInput = startInput({
	pad: true,
	onAction(action) {
		if (promo) {
			if (action === 'left' || action === 'up' || action === 'prev') promoFocus(-1);
			else if (action === 'right' || action === 'down' || action === 'next') promoFocus(1);
			else if (action === 'confirm') play(promo.opts[promo.i]);
			else if (action === 'cancel') { promo = null; $('gc-promo').hidden = true; sfx.back(); }
			return true;
		}
		if (MODE === 'replay') {
			if (action === 'left' || action === 'prev') { replayPlay(false); replayTo(RP.k - 1); } else if (action === 'right' || action === 'next') { replayPlay(false); replayTo(RP.k + 1); } else if (action === 'confirm') replayPlay(!RP.playing); else return false;
			return true;
		}
		if (MODE === 'spectate') return false;
		if (onBoard()) {
			showCursor = true;
			if (action === 'up') step(0, 1); else if (action === 'down') step(0, -1); else if (action === 'left') step(-1, 0); else if (action === 'right') step(1, 0);
			else if (action === 'confirm') boardTap(cursor);
			else if (action === 'cancel') { if (sel >= 0 || coinSel >= 0) sfx.back(); sel = -1; coinSel = -1; slots(); }
			else if (action === 'prev') cycle(-1); else if (action === 'next') cycle(1);
			else if (action === 'secondary') { const c = S.coins[0]; if (c.length && S.side === 0 && !busy) { coinSel = coinSel + 1 < c.length ? coinSel + 1 : -1; sel = -1; slots(); sfx.select(); } }   // (C / the top button: the next coin, then none)
			else return false;
			panels(); return true;
		}
		if (action === 'up') moveFocus(0, -1); else if (action === 'down') moveFocus(0, 1); else if (action === 'left' || action === 'prev') moveFocus(-1, 0); else if (action === 'right' || action === 'next') moveFocus(1, 0);
		else if (action === 'confirm') { if (focusEl) focusEl.click(); }
		else if (action === 'cancel') { cell = null; picked = null; setupBoard(); slots(); panels(); focusFirst(); sfx.back(); }
		else return false;
		return true;
	},
});

// ---------------------------------------------------------------- drawing
function frame(now) {
	if (S && !$('gc-board').hidden) {
		if (moving) moving.t = Math.min(1, (now - moving.t0) / 160);
		flashes = flashes.filter((f) => now - f.t0 < 420);
		const targets = coinSel >= 0 ? legal.filter((a) => a.k === 'use' && a.slot === coinSel).map((a) => ({ to: a.target, cap: 1, capSq: a.target })) : sel >= 0 && S.board[sel] ? targetsOf(S.board[sel]) : [];
		view.draw(S, { sel, targets, cursor, showCursor, last, theme: RUN && !practice ? (RUN.stage - 1) % 4 : 0, hide: moving && moving.id, moving: moving && { ...moving }, flash: flashes.map((f) => ({ sq: f.sq, t: (now - f.t0) / 420 })) });
	}
	requestAnimationFrame(frame);
}
// ---------------------------------------------------------------- watching (spectate and replay): nothing can be changed
function watchShow() {
	busy = true; sel = -1; coinSel = -1;
	for (const id of ['gc-select', 'gc-shop', 'gc-pack']) $(id).hidden = true;
	$('gc-promo').hidden = true; $('gc-win').hidden = true; $('gc-army').hidden = true;
	$('gc-board').hidden = !S; $('gc-banner').hidden = !S;
	if (S) legal = [];
	const note = $('gc-select');
	if (!S && RUN) {
		note.hidden = false;
		const what = { select: 'Choosing the next round', shop: 'In the shop', pack: 'Opening a pack', won: 'Won the run!', lost: 'The run is over' }[RUN.phase] || '';
		note.innerHTML = `<div class="gc-round watch" data-watch="${RUN.phase}"><h3>${what}</h3><p>Stage ${RUN.stage} of ${RUNS.RUN.STAGES} · ${RUN.won} matches won · <b class="money">$${RUN.money}</b></p></div>`;
	} else if (!RUN) { note.hidden = false; note.innerHTML = `<div class="gc-round watch"><h3>${MODE === 'spectate' ? 'Waiting for ' + SPECTATE + '…' : 'This replay will not play'}</h3></div>`; }
	setupBoard(); slots(); panels();
	$('gc-resign').hidden = true;
	const banner = $('gc-banner');
	if (S && MODE === 'spectate') { banner.textContent = S.result ? 'Match over' : S.side === 0 ? `${SPECTATE}'s turn` : 'Enemy turn'; }
	if (MODE === 'replay') replayBar();
}
let specStatus = '';
function startSpectating() {
	net.startSpectate(SPECTATE, {
		onSnapshot: (snap) => {
			if (!snap || snap.v !== 1 || !snap.run) return;
			RUN = { ...snap.run, log: [] }; S = snap.match || null;
			if (S && S.pieces) { const k = Object.values(S.pieces).find((p) => p.side === 0 && PIECES[p.type].royal); cursor = k ? k.sq : 12; }
			watchShow();
		},
		onStatus: (st, meta) => { specStatus = st; hook.spectateStatus = st; if (meta && meta.replay) hook.spectateReplay = meta.replay; },
	});
	watchShow();
}
const RP = { k: 0, total: 0, tokens: [], timer: 0, playing: false };
function startReplay() {
	const [lv, body] = REPLAY.record.split('|');
	RP.tokens = body ? body.split('.') : []; RP.total = RP.tokens.length; RP.level = Number(lv);
	try { RUNS.replayRecord(REPLAY.seed, REPLAY.record); } catch { RUN = null; S = null; watchShow(); return; }
	replayTo(clipStart(RP.total) || 0);
}
/** Shows the run as it stood after `k` of its actions. */
function replayTo(k) {
	k = Math.max(0, Math.min(RP.total, k | 0));
	let r;
	if (RP.run && k === RP.k + 1) r = RUNS.runAct(RP.run, RUNS.decodeToken(RP.run, RP.tokens[RP.k]));
	else { r = RUNS.newRun({ seed: REPLAY.seed, level: RP.level }); for (let i = 0; i < k; i++) r = RUNS.runAct(r, RUNS.decodeToken(r, RP.tokens[i])); }
	RP.run = r; RP.k = k; RUN = r; S = r.match;
	watchShow();
}
function replayPlay(on) { RP.playing = on; clearInterval(RP.timer); if (on) RP.timer = setInterval(() => { if (RP.k >= RP.total) return replayPlay(false); replayTo(RP.k + 1); }, 550); replayBar(); }
function replayBar() {
	let bar = $('gc-replay');
	if (!bar) { bar = document.createElement('div'); bar.id = 'gc-replay'; bar.className = 'gc-shop-row bar'; $('gc-centre').appendChild(bar); }
	bar.innerHTML = '';
	bar.append(
		button('⏮', 'bal-grey', () => { replayPlay(false); replayTo(0); }, { rp: 'start' }),
		button('◀', 'bal-grey', () => { replayPlay(false); replayTo(RP.k - 1); }, { rp: 'back' }),
		button(RP.playing ? '⏸' : '▶', 'bal-blue', () => replayPlay(!RP.playing), { rp: 'play' }),
		button('▶|', 'bal-grey', () => { replayPlay(false); replayTo(RP.k + 1); }, { rp: 'step' }),
		button('⏭', 'bal-grey', () => { replayPlay(false); replayTo(RP.total); }, { rp: 'end' }),
		button('🔗 Moment', 'bal-orange', async () => { await copyClip(RP.k); sfx.press(); }, { rp: 'clip' }),
	);
	bar.insertAdjacentHTML('beforeend', `<span class="gc-rp-at" data-rp-at>${RP.k} / ${RP.total}</span>`);
}

// ---------------------------------------------------------------- practice: a lone match (tests)
let practiceSetup = null, practiceSeed = 1;
function startPractice(setup, seed = 1) {
	practice = true; practiceSetup = setup; practiceSeed = seed;
	S = E.newMatch({ rules: 'passant', setup, seed });
	enter();
}
if (MODE === 'spectate') startSpectating();
else if (MODE === 'replay') startReplay();
else if (params.get('practice') === '1') startPractice(firstMatch(), Number(params.get('seed')) || 1);   // (?practice=1: a lone match, the board at once)
else if (params.get('new') === '1' || !resume()) newRun(params.get('seed') ? Number(params.get('seed')) : undefined); else { enter(); if (RUN && (RUN.phase === 'won' || RUN.phase === 'lost')) runEnded(); else startBroadcast(); }   // (?seed= : a practice run on that seed)
if (net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).then(() => panels()).catch(() => {});
requestAnimationFrame(frame);
const hook = window.__geekchess = {
	get ready() { return !!RUN || practice || MODE !== 'normal'; },
	mode: MODE, spectateStatus: '', spectateReplay: null, replayAt: () => RP.k, replayTotal: () => RP.total, replayTo: (k) => replayTo(k),   // (a signed-in run waits for its seed from the server)
	workerAnswered: 0, level: LEVEL, pay: () => pay, wallet: () => Stars.stars(), record: () => RUNS.encode(RUN),
	run: () => RUN, state: () => S, legal: () => legal, sel: () => sel, cursor: () => cursor, busy: () => busy,
	focus: () => focusEl && (focusEl.dataset.pick || focusEl.dataset.cell || focusEl.id || focusEl.textContent),
	screen: () => (practice ? 'practice' : RUN.phase) + (!$('gc-win').hidden ? '+winnings' : ''),
	choose: (sq) => boardTap(sq), act: (a) => runAct(a), newRun: (seed) => newRun(seed),
	load: (setup, seed = 1) => startPractice(setup, seed),
	/** Plays your side of the match with the strongest AI (tests). */
	autoplay: () => { if (S && S.side === 0 && !busy && !S.result) play(choose(S, { level: 3, seed: S.ply + 1 })); },
	at: (sq) => { const g = view.geometry(), r = $('gc-board').getBoundingClientRect(), x = sq % S.w, y = (sq - x) / S.w; return [r.left + (g.x0 + (x + 0.5) * g.tile) / g.dpr, r.top + (g.y0 + (S.h - 1 - y + 0.5) * g.rowH) / g.dpr]; },
};
