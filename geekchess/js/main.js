// geekchess/js/main.js — Geek Chess's page (Plans/GEEK_CHESS_PLAN.md stages 3-5): a run in Passant's three-column frame, of
// either ruleset (a first visit picks one; ?new=1 starts a Passant-like run, ?new=1&mode=gambit a Gambonanza-like one).
// Passant-like screens: the round select (Standard / Challenging / Skip, or the Boss), a match, the round's winnings, the
// shop, a pack, the end of the run. Gambonanza-like (grun.js): the formation, a game, its winnings, the shop with its tokens,
// a square's placement, the end. Your army's 2 x 8 setup board shows under the round select and the shop (tap two squares to swap).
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
import * as GR from './grun.js';
import { GAMBITS } from './content/gambits.js';
import { TERRAIN } from './content/terrain.js';
import * as RR from './rrun.js';
import { BOOSTS } from './content/boosts.js';
import { RELICS } from './content/relics.js';
import { POTIONS } from './content/potions.js';
import * as UR from './urun.js';
import { LADDERS } from './content/ladders.js';
import { UNITS, FACTIONS as UFACTIONS } from './content/units.js';
import { UGAMBITS, RULER_UPGRADES as UPGRADES, START_DECKS as USTART } from './content/usurp.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const LEVEL = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get('level') ?? 1)));
const SAVE = 'geekchess_run_v1', REPLAYS = 'magepunk_geekchess_replays_v1';   // (REPLAYS: this device's last runs, for the site's replay library)
// what this page is: a run (normal), a friend's run watched live (?spectate=<user>), or a finished run played back (?replay=<seed>.<record>&t=<step>)
const SPECTATE = params.get('spectate'), REPLAY = RUNS.parseReplay(params.get('replay'));
const MODE = SPECTATE ? 'spectate' : REPLAY ? 'replay' : 'normal';
const RULESET = ['gambit', 'rook', 'usurp'].includes(params.get('mode')) ? params.get('mode') : 'passant';   // (?mode=gambit | rook: a new run is Gambonanza-like | Rookery-like)
const view = makeView($('gc-board'));
let RUN = null, S = null, practice = false, legal = [], sel = -1, cursor = 12, showCursor = false, hover = -1, last = null, busy = false, thinkId = 0;
let moving = null, flashes = [], promo = null, coinSel = -1, cell = null, picked = null, focusEl = null, info = null, seenWin = '';
let gsel = -1, stockSel = -1, notice = '', noticeT = 0, picking = false;   // (Gambonanza-like: the formation's chosen piece, the Stock's; a banner notice; the ruleset picker)
// stars (stage 6): a run that pays is begun with the server's seed; when it ends its record is sent and the server pays it
let paid = false, pay = null;   // pay: { state: 'sending' | 'paid' | 'guest' | 'practice' | 'error', stars?, error? }

// ---------------------------------------------------------------- the run
function save() { try { if (RUN && !practice) localStorage.setItem(SAVE, JSON.stringify({ seed: RUN.seedStr, level: RUN.level, mode: RUN.mode || 'passant', ladder: RUN.ladder || 0, log: RUN.log, paid, pay: pay && pay.state === 'paid' ? pay : null })); } catch { /* private mode */ } }
/** A new run: signed in, on a seed the server gives (so the run pays); else, or offline, on one of its own (practice). */
async function newRun(seed, mode = (RUN && RUN.mode) || RULESET, ladder = (RUN && RUN.mode === mode && RUN.ladder) || 0) {
	let s = seed, server = false;
	if (s === undefined && net.isLoggedIn()) { try { const r = await net.call('stars-seed', { game: 'geekchess' }); if (r && r.seed) { s = r.seed; server = true; } } catch { /* offline: practice */ } }
	if (s === undefined) s = (Date.now() % 1000000) + 1;
	RUN = RUNS.newRun({ seed: s, level: LEVEL, mode, ladder }); practice = false; picking = false; seenWin = ''; paid = server; pay = null; save(); enter(); startBroadcast();
}
// ---------------------------------------------------------------- live: friends watch the run (presence 'geekchess:<label>')
let publisher = null, ended = null;
const strip = (m) => (m ? { ...m, log: [], events: [], rng: 0 } : null);   // (a watcher is not sent the match's dice: its stream would foretell the rolls)
function snapshot() {
	if (!RUN) return null;
	const r = RUN;
	return { v: 1, run: { deck: r.deck, gambits: r.gambits, upgrades: r.upgrades, queue: r.queue, offer: r.offer, act: r.act, node: r.node, gold: r.gold, shield: r.shield, relics: r.relics, boosts: r.boosts, potions: r.potions, fight: r.fight, slots: r.slots, mode: r.mode, phase: r.phase, stage: r.stage, round: r.round, game: r.game, money: r.money, won: r.won, bosses: r.bosses, badges: r.badges, coins: r.match ? r.match.coins[0] : r.coins, roster: r.roster, kind: r.kind, boss: r.boss, level: r.level, last: r.last, cap: r.cap, strikes: r.strikes, gambits: r.gambits, foe: r.foe, tiles: r.tiles }, match: strip(S && !practice ? S : null) };
}
const where = () => (RUN.mode === 'rook' ? `act ${RUN.act}` : RUN.mode === 'usurp' ? `round ${RUN.round}` : `stage ${RUN.stage}`);
const labelOf = () => (!RUN ? '' : RUN.phase === 'won' ? 'won the run' : RUN.phase === 'lost' ? `out at ${where()}` : `${where()}, ${title().toLowerCase()}`);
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
	try { const list = JSON.parse(localStorage.getItem(REPLAYS) || '[]').filter((x) => x && x.p !== param); list.unshift({ p: param, won, stage: RUN.stage || RUN.act || RUN.round, wins: RUN.won, when: Date.now() }); localStorage.setItem(REPLAYS, JSON.stringify(list.slice(0, 10))); } catch { /* full */ }
}
function resume() {
	try { const j = JSON.parse(localStorage.getItem(SAVE) || 'null'); if (j && j.seed && Array.isArray(j.log)) { RUN = RUNS.replayRun({ seed: /^\d+$/.test(String(j.seed)) ? Number(j.seed) : j.seed, log: j.log, level: j.level ?? 1, mode: j.mode || 'passant', ladder: j.ladder || 0 }); practice = false; seenWin = 'w' + RUN.won; paid = !!j.paid; pay = j.pay || null; return true; } } catch { /* a broken save: a new run */ }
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
const FOCUS_KEYS = ['buy', 'tok', 'reroll', 'upgrade', 'slot', 'pawn', 'next', 'cell', 'gstock', 'stockBox', 'rto', 'rpiece', 'ucard', 'hand', 'take', 'pick', 'choose', 'badge', 'gambit', 'relic', 'coin', 'go'];
const focusKey = () => { if (!focusEl) return null; const k = FOCUS_KEYS.find((x) => focusEl.dataset[x] !== undefined); return k ? [k, focusEl.dataset[k]] : null; };
/** Shows the screen the run is on. */
function enter() {
	if (MODE !== 'normal') return watchShow();
	if (picking) return pickerScreen();
	thinkId++;   // (an opponent's reply still on its way belongs to the screen that was: it is dropped)
	busy = false; sel = -1; coinSel = -1; promo = null; cell = null; picked = null; moving = null; gsel = -1; stockSel = -1; handSel = -1;
	S = practice ? S : RUN && (RUN.phase === 'match' || RUN.phase === 'fight') ? RUN.match : null;   // (a Rookery-like run's is a 'fight')
	if (S) { legal = E.actions(S); const k = Object.values(S.pieces).find((p) => p.side === 0 && PIECES[p.type].royal) || Object.values(S.pieces).find((p) => p.side === 0); cursor = k ? k.sq : 12; last = null; }
	for (const id of ['gc-select', 'gc-shop', 'gc-pack']) $(id).hidden = true;
	$('gc-board').hidden = !S; $('gc-banner').hidden = !S; $('gc-army').hidden = practice || !RUN || !(RUN.mode === 'gambit' ? ['formation', 'shop'] : RUN.mode === 'rook' ? ['shop'] : RUN.mode === 'usurp' ? ['offer', 'next'] : ['select', 'shop']).includes(RUN.phase);
	$('gc-promo').hidden = true; $('gc-end').hidden = true; $('gc-win').hidden = true;
	if (!practice && RUN) {
		if (RUN.mode === 'gambit') gEnter();
		else if (RUN.mode === 'rook') rEnter();
		else if (RUN.mode === 'usurp') uEnter();
		else if (RUN.phase === 'select') selectScreen();
		else if (RUN.phase === 'shop') { shopScreen(); if (RUN.last && RUN.last.won && seenWin !== 'w' + RUN.won) winnings('w' + RUN.won); }   // (once per match won)
		else if (RUN.phase === 'pack') packScreen();
		else if (RUN.phase === 'won' || RUN.phase === 'lost') { endScreen(); claim(); runEnded(); }
	}
	$('gc-army').querySelector('h3').innerHTML = isU() ? 'Your deck <small>' + (RUN.phase === 'offer' && RUN.offer.kind === 'draft' ? 'tap a card to remove it' : RUN.deck.length + ' cards') + '</small>' : isR() ? 'Your army <small>tap a piece, then where it goes</small>' : !isG() ? 'Your army <small>tap two squares to swap</small>' : RUN.phase === 'shop' ? 'Your pieces <small>tap one, then Sell</small>' : 'Your pieces <small>tap a piece, then a cell or the Stock</small>';
	setupBoard(); slots(); panels(); focusFirst();
}
const title = () => (practice ? 'Practice' : !RUN ? 'Geek Chess' : RUN.mode === 'gambit' ? gTitle() : RUN.mode === 'rook' ? rTitle() : RUN.mode === 'usurp' ? uTitle() : RUN.phase === 'shop' ? 'Shop' : RUN.phase === 'pack' ? 'Pack' : RUN.phase === 'select' ? (RUN.round === 3 ? 'Boss' : 'Round Select') : RUN.phase === 'match' ? (RUN.round === 3 ? 'Boss Round' : 'Round ' + RUN.round) : RUN.phase === 'won' ? 'Victory' : 'Run over');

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
	if (isR()) {   // (a Rookery-like fight: its gold, what came with it; then the reward screen)
		$('gc-win').querySelector('h2').textContent = 'Fight Won'; $('gc-win-go').textContent = 'Choose your reward';
		$('gc-win-lines').innerHTML = RUN.last.lines.map(([k, v]) => `<div class="gc-stat">${k} <b class="money">${v ? '+' + v + ' gold' : '✓'}</b></div>`).join('');
		$('gc-win').hidden = false; sfx.coin(); return;
	}
	$('gc-win').querySelector('h2').textContent = isG() ? 'Game Winnings' : 'Round Winnings'; $('gc-win-go').textContent = 'Proceed to shop';
	const L = RUN.last;
	$('gc-win-lines').innerHTML = L.lines.map(([k, v]) => `<div class="gc-stat">${k} <b class="${v < 0 ? 'bad' : 'money'}">${v < 0 ? '-' : ''}$${Math.abs(v)}</b></div>`).join('') + `<div class="gc-stat total">Total reward <b class="money">$${L.total}</b></div>`;
	$('gc-win').hidden = false;
	sfx.coin();
}
function endScreen() {
	const won = RUN.phase === 'won';
	$('gc-end-title').textContent = won ? 'You won the run' : 'Run over';
	const why = RUN.last ? RUN.last.why : '';
	$('gc-end-why').textContent = won && isU() ? 'All ten rounds won: the throne is yours.' : !won && isU() ? `Round ${RUN.round}: ${whyText(why)}` : won && isR() ? 'All three acts cleared.' : won ? `All ${RUNS.RUN.STAGES} stages cleared.` : isR() ? `Act ${RUN.act}${RUN.fight && RUN.fight.kind === 'boss' ? ', the boss' : ''}: ${whyText(why)}` : isG() ? `Stage ${RUN.stage}, ${RUN.boss ? 'the boss' : 'game ' + RUN.game}: ${why === 'all captured' ? 'All your pieces were taken.' : whyText(why)}` : `Stage ${RUN.stage}, ${RUN.round === 3 ? 'the boss' : 'round ' + RUN.round}: ${whyText(why)}`;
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
	box.append(button('Watch replay', 'bal-blue', () => { location.href = url; }, { watchReplay: '' }), button('Copy replay link', 'bal-orange', async () => { window.__lastReplayLink = url; try { await navigator.clipboard.writeText(url); } catch { /* no clipboard */ } sfx.press(); }, { copyReplay: '' }),
		button('Change ruleset', 'bal-purple', () => { sfx.press(); picking = true; RUN = null; S = null; enter(); }, { ruleset: '' }));
	if (RUN && RUNS.runActions(RUN).some((x) => x.k === 'endless')) box.prepend(button('Keep going (Endless)', 'bal-green', () => { sfx.press(); RUN = RUNS.runAct(RUN, { k: 'endless' }); save(); ended = null; startBroadcast(); enter(); }, { endless: '' }));   // (Endless: on against harder opponents; the stars stay those of the win)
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
	if (isG()) { $('gc-setup').classList.remove('r'); return gSetupBoard(); }
	if (isR()) return rSetupBoard();
	if (isU()) return uSetupBoard();
	const el = $('gc-setup'); el.innerHTML = ''; el.classList.remove('g', 'r');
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
	$('gc-extra').hidden = true; $('gc-hand').hidden = true;
	if (isR()) return rSlots();
	if (isU()) return uSlots();
	if (isG()) return gSlots();
	$('gc-badge-h').textContent = 'Badges'; $('gc-coin-h').textContent = 'Coins'; $('gc-badges').classList.remove('five'); $('gc-coins').classList.remove('stock');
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

// ---------------------------------------------------------------- the ruleset picker (a first visit; Change ruleset)
// ---------------------------------------------------------------- the ladders (content/ladders.js): the levels your account has open
// (the server's 'stars-earned' says, from the runs it has checked; a guest has the base level only)
let ladderOpen = { passant: 0, gambit: 0, rook: 0, usurp: 0 };
const ladderPick = {};
function ladderPicker(mode) {
	const L = LADDERS[mode], open = ladderOpen[mode] || 0, w = document.createElement('div'); w.className = 'gc-ladder'; w.dataset.ladder = mode;
	const show = () => {
		const n = Math.min(ladderPick[mode] || 0, open);
		w.innerHTML = '';
		const down = button('◀', 'bal-grey', () => { ladderPick[mode] = Math.max(0, n - 1); sfx.press(); show(); }, { ladderDown: mode }), up = button('▶', 'bal-grey', () => { ladderPick[mode] = Math.min(open, n + 1); sfx.press(); show(); }, { ladderUp: mode });
		down.disabled = n <= 0; up.disabled = n >= open;
		const lab = document.createElement('span'); lab.className = 'gc-ladder-at'; lab.dataset.ladderAt = String(n);
		lab.innerHTML = n ? `<b>${L.name} ${n}</b> ${L.levels.slice(0, n).map((x) => x.name).join(' · ')}` : `<b>${L.name} 0</b> the base game${open ? '' : ' (win a run to open the next)'}`;
		w.append(down, lab, up);
		if (n) w.title = L.levels.slice(0, n).map((x) => x.text).join(' ');
	};
	show();
	return w;
}
function pickerScreen() {
	for (const id of ['gc-select', 'gc-shop', 'gc-pack', 'gc-army']) $(id).hidden = true;
	$('gc-board').hidden = true; $('gc-banner').hidden = true; $('gc-end').hidden = true; $('gc-win').hidden = true; $('gc-promo').hidden = true;
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	const RULES = [
		{ mode: 'passant', name: 'Passant-like', text: 'Checkmate on an 8 × 8 board, with special squares, badges and coins. Before each round choose Standard, Challenging or Skip. Five stages, a boss at the end of each.' },
		{ mode: 'usurp', name: 'Usurper-like', text: 'Only the two Rulers start. Each turn draw three cards, deploy one next to your Ruler for its Power, then move a piece. Four factions, gambits, a draft after every round; ten rounds, one loss ends it.' },
		{ mode: 'rook', name: 'Rookery-like', text: 'No check: take their King before the turns run out. Energy pays for drops and boosted moves; relics give bonus moves; a heart shield takes one loss. Three acts, a boss at the end of each.' },
		{ mode: 'gambit', name: 'Gambonanza-like', text: 'No check: take every piece. Set up on a small board that grows, land pieces from your Stock, wait, and outlast the Crumble. Gambits, tokens and a shop; five stages of five games.' },
	];
	for (const r of RULES) {
		const c = document.createElement('div'); c.className = 'gc-round ruleset'; c.dataset.ruleset = r.mode;
		c.innerHTML = `<h3>${r.name}</h3><p>${r.text}</p>`;
		c.appendChild(ladderPicker(r.mode));
		c.appendChild(button('Play', r.mode === 'gambit' ? 'bal-purple' : 'bal-green', () => { sfx.press(); newRun(params.get('seed') ? Number(params.get('seed')) : undefined, r.mode, ladderPick[r.mode] || 0); }, { pickRuleset: r.mode }));   // (?seed= : a practice run on that seed)
		el.appendChild(c);
	}
	slots(); panels(); focusFirst();
}

// ---------------------------------------------------------------- the Gambonanza-like run's screens (grun.js)
const isG = () => !!(RUN && !practice && RUN.mode === 'gambit');
const bossRule = (k) => !!(RUN && RUN.boss && ITEMS[RUN.boss].run && ITEMS[RUN.boss].run[k]);
const gTitle = () => ({ formation: RUN.boss ? 'Boss Game' : 'Game ' + RUN.game, match: RUN.boss ? 'Boss Game' : 'Game ' + RUN.game, shop: 'Shop', token: 'Token', tile: 'Place a Square', won: 'Victory', lost: 'Run over' }[RUN.phase] || '');
function gEnter() {
	const ph = RUN.phase;
	if (ph === 'formation') { formationScreen(); if (RUN.last && RUN.last.again && seenWin !== 'p' + RUN.log.length) strikeNote(); }
	else if (ph === 'shop') { gShopScreen(); if (RUN.last && RUN.last.won && seenWin !== 'w' + RUN.won) winnings('w' + RUN.won); }
	else if (ph === 'token') tokenScreen();
	else if (ph === 'tile') tileScreen();
	else if (ph === 'won' || ph === 'lost') { endScreen(); claim(); runEnded(); }
}
/** Before a game: who you face (unless The Fan Dancer hides them), the boss's rule, your count against the cap, and Go. */
function formationScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	const [w, h] = GR.boardSize(RUN), placed = RUN.roster.filter((p) => p.at).length, cap = GR.capOf(RUN);
	const c = document.createElement('div'); c.className = 'gc-round gform' + (RUN.boss ? ' boss' : ''); c.dataset.formation = RUN.game;
	c.innerHTML = `<h3>${RUN.boss ? ITEMS[RUN.boss].name : `Stage ${RUN.stage} · Game ${RUN.game}`}</h3>`;
	c.appendChild(foePreview(w, h, bossRule('hideFoe')));
	if (RUN.boss) c.insertAdjacentHTML('beforeend', `<p class="gc-boss" data-boss="${RUN.boss}">${ITEMS[RUN.boss].text}</p>`);
	c.insertAdjacentHTML('beforeend', `<p>Board <b>${w} × ${h}</b> · On the board <b data-placed>${placed}/${cap}</b>${RUN.strikes ? ` · Stalemates <b class="bad">${RUN.strikes}/${GR.strikesOf(RUN)}</b>` : ''}</p>`);
	const go = button('Go!', 'bal-green', () => { sfx.press(); runAct({ k: 'go' }); }, { go: '' });
	go.disabled = !RUNS.runActions(RUN).some((a) => a.k === 'go');
	c.appendChild(go);
	el.appendChild(c);
}
/** The opponent's two rows, small (fans over them while they are hidden). */
function foePreview(w, h, hidden) {
	const g = document.createElement('div'); g.className = 'gc-mini'; g.style.gridTemplateColumns = `repeat(${w}, auto)`; g.dataset.foe = hidden ? 'hidden' : 'shown';
	for (const y of [h - 1, h - 2]) for (let x = 0; x < w; x++) {
		const i = document.createElement('i'), p = RUN.foe.find((q) => q.x === x && q.y === y);
		i.className = (x + y) % 2 ? 'l' : 'd';
		if (p && hidden) { i.textContent = '?'; i.classList.add('fan'); }
		else if (p) { i.appendChild(pieceCanvas(p.type, 1, 20)); if (p.mods && p.mods.elite) i.classList.add('elite'); }
		g.appendChild(i);
	}
	return g;
}
/** Your two rows and your Stock (the formation: tap a piece, then a cell or the Stock; the shop: tap one to sell it). */
function gSetupBoard() {
	const el = $('gc-setup'); el.innerHTML = '';
	if (!RUN || !['formation', 'shop'].includes(RUN.phase)) return;
	const [w] = GR.boardSize(RUN), scr = RUN.phase === 'formation' && bossRule('scramble');
	el.classList.add('g'); el.style.setProperty('--cols', w);
	const chosen = (i) => (RUN.phase === 'shop' ? !!(picked && picked.what === 'piece' && picked.i === i) : gsel === i);
	const face = (b, p) => {
		if (scr) { b.textContent = '?'; b.classList.add('scrambled'); } else b.appendChild(pieceCanvas(p.type, 0, 30));
		b.onmouseenter = () => { info = scr ? { title: 'A scrambled piece', text: 'The Glitch hides your pieces while you set up.' } : { title: PIECES[p.type].name, text: `Sells for $${GR.sellPiece(p)}.` }; panels(); };
	};
	for (const y of [1, 0]) for (let x = 0; x < w; x++) {
		const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.cell = x + ',' + y;
		const i = RUN.roster.findIndex((q) => q.at && q.at[0] === x && q.at[1] === y);
		b.className = 'gc-cell ' + ((x + y) % 2 ? 'l' : 'd') + (i >= 0 && chosen(i) ? ' chosen' : '');
		if (i >= 0) face(b, RUN.roster[i]);
		b.onclick = () => gCellTap(x, y);
		el.appendChild(b);
	}
	const row = document.createElement('div'); row.className = 'gc-stock-row';
	const box = document.createElement('button'); box.type = 'button'; box.dataset.nav = ''; box.dataset.stockBox = ''; box.className = 'gc-stock-box';
	box.textContent = `Stock ${RUN.roster.filter((p) => !p.at).length}/${GR.stockOf(RUN)}`;
	box.onmouseenter = () => { info = { title: 'Your Stock', text: 'Pieces here wait off the board; during a game, land one on your first two rows (your whole turn). In the setup, choose a piece on the board, then the Stock, to send it here.' }; panels(); };
	box.onclick = () => gStockTap(-1);
	row.appendChild(box);
	RUN.roster.forEach((p, i) => {
		if (p.at) return;
		const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.gstock = i; b.className = 'gc-cell stock' + (chosen(i) ? ' chosen' : '');
		face(b, p); b.onclick = () => gStockTap(i);
		row.appendChild(b);
	});
	el.appendChild(row);
}
function gCellTap(x, y) {
	if (MODE !== 'normal') return;
	const i = RUN.roster.findIndex((q) => q.at && q.at[0] === x && q.at[1] === y), key = x + ',' + y;
	if (RUN.phase === 'shop') { picked = i >= 0 && !(picked && picked.what === 'piece' && picked.i === i) ? { what: 'piece', i } : null; if (i >= 0) sfx.select(); gSlots(); }
	else if (RUN.phase === 'formation') {
		if (gsel >= 0 && gsel !== i) {
			const a = RUNS.runActions(RUN).find((o) => o.k === 'place' && o.i === gsel && o.at[0] === x && o.at[1] === y);
			gsel = -1;
			if (a) { sfx.card(); runAct(a); setFocus(navigable().find((b) => b.dataset.cell === key) || focusEl); return; }
			sfx.error();   // (from the Stock onto an empty cell, at the cap: no room)
		} else if (gsel >= 0) gsel = -1;
		else if (i >= 0) { gsel = i; sfx.select(); }
	}
	gSetupBoard(); panels(); setFocus(navigable().find((b) => b.dataset.cell === key) || null);
}
function gStockTap(i) {
	if (MODE !== 'normal') return;
	if (RUN.phase === 'shop') { if (i >= 0) { picked = picked && picked.what === 'piece' && picked.i === i ? null : { what: 'piece', i }; sfx.select(); gSlots(); } }
	else if (RUN.phase === 'formation') {
		if (i === -1 && gsel >= 0 && RUN.roster[gsel].at) { const a = { k: 'stock', i: gsel }; gsel = -1; sfx.card(); runAct(a); setFocus(navigable().find((b) => b.dataset.stockBox !== undefined) || focusEl); return; }
		gsel = i >= 0 && gsel !== i ? i : -1;
		if (i >= 0) sfx.select();
	}
	gSetupBoard(); panels();
	setFocus(navigable().find((b) => (i >= 0 ? b.dataset.gstock === String(i) : b.dataset.stockBox !== undefined)) || null);
}
const gLabel = (o) => (o.what === 'piece' ? PIECES[o.type].name : o.what === 'gambit' ? GAMBITS[o.key].name : o.what === 'token' ? GR.GRUN.TOKENS[o.key].name : '');
const TOKEN_TEXT = {
	gambit: 'Open it: a rarity is rolled, then choose one of 3 gambits of that rarity (or none).', piece1: 'A random piece.', piece2: 'Choose one of 2 random pieces.', piece3: 'Choose one of 3 random pieces.',
	tile1: 'Choose one of 2 special squares, then where it goes on your board: it stays for the rest of the run.', tile2: 'Choose one of 3 special squares, then where it goes on your board: it stays for the rest of the run.',
};
const gText = (o) => (o.what === 'piece' ? `A ${PIECES[o.type].name}: it joins you (in your Stock when the board is full).` : o.what === 'gambit' ? `${GAMBITS[o.key].text} (${GAMBITS[o.key].rarity})` : TOKEN_TEXT[o.key]);
function gIcon(o) {
	if (o.what === 'piece') return pieceCanvas(o.type, 0, 40);
	const i = document.createElement('span'); i.className = 'gc-icon ' + (o.what === 'gambit' ? 'badge g-' + GAMBITS[o.key].rarity : 'token ' + o.key.replace(/\d/, '')); i.textContent = initials(gLabel(o));
	return i;
}
function gShopScreen() {
	const el = $('gc-shop'); el.hidden = false; el.innerHTML = '';
	const acts = RUNS.runActions(RUN), can = (k, i) => acts.some((a) => a.k === k && (i === undefined || a.i === i));
	const row = (cls) => { const r = document.createElement('div'); r.className = 'gc-shop-row ' + cls; el.appendChild(r); return r; };
	const items = row('items'), tokens = row('items tokens'), bar = row('bar');
	const offer = (o, i, into, k, attr) => {
		const box = document.createElement('div'); box.className = 'gc-offer' + (o ? '' : ' sold'); box.dataset[attr] = i;
		if (o) {
			box.appendChild(gIcon(o));
			box.insertAdjacentHTML('beforeend', `<p>${gLabel(o)}</p><span class="gc-price">$${o.price}</span>`);
			const b = button('Buy', 'bal-green', () => { sfx.coin(); runAct({ k, i }); }, { [k === 'buy' ? 'buy' : 'tok']: i });
			b.disabled = !can(k, i);
			b.onmouseenter = box.onmouseenter = () => { info = { title: gLabel(o), text: gText(o) }; panels(); };
			box.appendChild(b);
		} else box.insertAdjacentHTML('beforeend', '<p>Sold</p>');
		into.appendChild(box);
	};
	RUN.shop.items.forEach((o, i) => offer(o, i, items, 'buy', 'offer'));
	RUN.shop.tokens.forEach((o, i) => offer(o, i, tokens, 'token', 'tokenOffer'));
	const re = button(`Re-roll $${GR.rerollCost(RUN)}`, 'bal-blue', () => { sfx.press(); runAct({ k: 'reroll' }); }, { reroll: '' }); re.disabled = !can('reroll');
	const cap = GR.capOf(RUN);
	const up = button(cap >= GR.GRUN.CAP_MAX ? 'Cap at most' : `Cap ${cap}→${cap + 1} $${GR.upgradeCost(RUN)}`, 'bal-purple', () => { sfx.coin(); runAct({ k: 'upgrade' }); }, { upgrade: '' }); up.disabled = !can('upgrade');
	up.onmouseenter = () => { info = { title: 'Raise your cap', text: `One more piece may stand on the board (now ${cap}, at most ${GR.GRUN.CAP_MAX}).` }; panels(); };
	const next = button('Next Game →', 'bal-orange', () => { sfx.press(); runAct({ k: 'next' }); }, { next: '' });
	bar.append(re, up, next);
}
function tokenScreen() {
	const el = $('gc-pack'); el.hidden = false;
	const T = RUN.token;
	el.innerHTML = `<h3>${T.kind === 'gambit' ? `A ${T.rarity} capsule: choose one` : T.kind === 'piece' ? 'Choose a piece' : 'Choose a square'}</h3>`;
	const r = document.createElement('div'); r.className = 'gc-shop-row items'; el.appendChild(r);
	T.offers.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer'; box.dataset.packItem = i;
		if (T.kind === 'tile') {
			const ic = document.createElement('span'); ic.className = 'gc-icon tile t-' + o; ic.textContent = initials(TERRAIN[o].name); box.appendChild(ic);
			box.insertAdjacentHTML('beforeend', `<p>${TERRAIN[o].name}</p>`);
			box.onmouseenter = () => { info = { title: TERRAIN[o].name, text: TERRAIN[o].text }; panels(); };
		} else {
			box.appendChild(gIcon(o)); box.insertAdjacentHTML('beforeend', `<p>${gLabel(o)}</p>`);
			box.onmouseenter = () => { info = { title: gLabel(o), text: gText(o) }; panels(); };
		}
		const b = button('Take', 'bal-green', () => { sfx.press(); runAct({ k: 'take', i }); }, { take: i });
		b.onmouseenter = box.onmouseenter;
		box.appendChild(b); r.appendChild(box);
	});
	if (T.kind === 'gambit') el.appendChild(button("Don't take", 'bal-grey', () => { sfx.back(); runAct({ k: 'take', i: -1 }); }, { take: -1 }));
}
/** A special square taken from a token: where it goes (any square of the board; it stays all run). */
function tileScreen() {
	const el = $('gc-pack'); el.hidden = false;
	const [w, h] = GR.boardSize(RUN), T = TERRAIN[RUN.tile];
	el.innerHTML = `<h3>Where does the ${T.name} go?</h3><p class="gc-note">${T.text} It stays on your board for the rest of the run.</p>`;
	const g = document.createElement('div'); g.className = 'gc-setup g tiles'; g.style.setProperty('--cols', w);
	for (let y = h - 1; y >= 0; y--) for (let x = 0; x < w; x++) {
		const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.tcell = x + ',' + y; b.className = 'gc-cell ' + ((x + y) % 2 ? 'l' : 'd');
		const t = RUN.tiles.find((q) => q.x === x && q.y === y);
		if (t) { b.textContent = initials(TERRAIN[t.k].name); b.classList.add('t-' + t.k); b.onmouseenter = () => { info = { title: TERRAIN[t.k].name + ' (it would be replaced)', text: TERRAIN[t.k].text }; panels(); }; }
		b.onclick = () => { sfx.card(); runAct({ k: 'tile', at: [x, y] }); };
		g.appendChild(b);
	}
	el.appendChild(g);
}
function strikeNote() {
	seenWin = 'p' + RUN.log.length;
	$('gc-win').querySelector('h2').textContent = 'Stalemate';
	$('gc-win-lines').innerHTML = `<p class="gc-strike">You had no move left: stalemate ${RUN.strikes} of ${GR.strikesOf(RUN)}. The game starts again from the setup.</p>`;
	$('gc-win-go').textContent = 'Try again';
	$('gc-win').hidden = false;
	sfx.error();
}
/** The right column: your gambits (5 slots), and your Stock (in a game: choose a piece, then where it lands). */
function gSlots() {
	$('gc-badge-h').textContent = 'Gambits'; $('gc-coin-h').textContent = 'Stock';
	const gs = RUN.gambits, el = $('gc-badges');
	$('gc-badge-n').textContent = `${gs.length}/${GR.GRUN.SLOTS}`;
	el.innerHTML = ''; el.classList.add('five');
	for (let i = 0; i < GR.GRUN.SLOTS; i++) {
		const g = gs[i], b = document.createElement(g ? 'button' : 'i');
		if (g) {
			const D = GAMBITS[g.k];
			b.type = 'button'; b.dataset.nav = ''; b.dataset.gambit = i;
			b.className = 'gc-slot badge g-' + D.rarity + (picked && picked.what === 'gambit' && picked.i === i ? ' chosen' : '');
			b.textContent = initials(D.name);
			b.onmouseenter = () => { info = { title: D.name, text: `${D.text} (${D.rarity}; sells for $${GR.sellGambit(g)})` }; panels(); };
			b.onclick = () => {
				if (MODE === 'normal' && RUN.phase === 'shop') { picked = picked && picked.what === 'gambit' && picked.i === i ? null : { what: 'gambit', i }; gSetupBoard(); sfx.select(); }
				b.onmouseenter(); gSlots(); panels(); setFocus(navigable().find((x) => x.dataset.gambit === String(i)) || null);
			};
		}
		el.appendChild(b);
	}
	const st = S ? S.reserve[0] : RUN.roster.filter((p) => !p.at), ce = $('gc-coins');
	$('gc-coin-n').textContent = `${st.length}/${GR.stockOf(RUN)}`;
	ce.innerHTML = ''; ce.classList.add('stock');
	st.forEach((r, i) => {
		const type = S ? E.resType(r) : r.type, mods = (typeof r === 'string' ? null : r.mods) || {};
		const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.stock = i;
		b.className = 'gc-slot stockp' + (stockSel === i ? ' chosen' : '') + (mods.phantom ? ' ghost' : '');
		b.appendChild(pieceCanvas(type, 0, 26));
		b.onmouseenter = () => { info = { title: PIECES[type].name + (mods.phantom ? ' (a ghost)' : ''), text: !S ? 'It waits in your Stock, to land during a game.' : S.locked[0] ? 'Your Stock is locked this game.' : 'Choose it, then a square of your first two rows, to land it there (your whole turn).' }; panels(); };
		b.onclick = () => {
			if (S && MODE === 'normal' && !busy && S.side === 0 && !S.result && dropsOf(i).length) { stockSel = stockSel === i ? -1 : i; sel = -1; sfx.select(); }
			b.onmouseenter(); gSlots(); panels();
		};
		ce.appendChild(b);
	});
}
const modKeys = (m) => Object.keys(m || {}).sort().join();
/** The landings open for the Stock's i-th piece. */
function dropsOf(i) {
	const r = S && S.reserve[0][i];
	if (r === undefined || r === null) return [];
	const t = E.resType(r), mk = modKeys(typeof r === 'string' ? null : r.mods);
	return legal.filter((a) => a.k === 'drop' && a.type === t && modKeys(a.mods) === mk);
}
const waitsLeft = () => (S ? S.rules.turn.waits + (S.vars[0].waits || 0) - S.waits[0] : 0);
const canWait = () => !!(isG() && S && !S.result && !busy && S.side === 0 && legal.some((a) => a.k === 'wait'));
function waitButton() {
	if (isU()) { const b = $('gc-wait'), show = !!S && !S.result && S.side === 0 && S.phase === 'buy'; b.hidden = !show; if (show) { b.textContent = 'Skip deploying'; b.disabled = busy; } return; }   // (the buy phase may be skipped)
	if (isR()) { const b = $('gc-wait'), show = !!S && !S.result && !!S.offer && S.side === 0; b.hidden = !show; if (show) { b.textContent = 'Skip the bonus move'; b.disabled = busy; } return; }   // (a Rookery-like bonus move may be declined)
	const b = $('gc-wait'), show = isG() && !!S && !S.result;
	b.hidden = !show;
	if (show) { b.textContent = `Wait (${waitsLeft()} left)`; b.disabled = !canWait(); }
}
function gStats(stats) {   // (the first two show on a phone held upright: money, and the Crumble in a game or the stage between)
	const money = ['Money', `<b class="money">$${RUN.money}</b>`], stage = ['Stage', `${RUN.stage}/${GR.GRUN.STAGES}`], game = ['Game', `${RUN.game}/${GR.GRUN.GAMES}`];
	if (S) { const C = S.rules.crumble; stats.push(money, ['Crumble', `<b class="${S.calm >= C.at ? 'bad' : ''}" data-crumble>${Math.min(S.calm, C.at)}/${C.at}</b>`], stage, game, ['Waits', `${waitsLeft()} left`]); }
	else stats.push(stage, money, game, ['Cap', `${GR.capOf(RUN)}`]);
	stats.push(['Stars', `<b class="money">★ ${Stars.stars()}</b>`, 'opt']);
	if (RUN.strikes) stats.push(['Stalemates', `<b class="bad">${RUN.strikes}/${GR.strikesOf(RUN)}</b>`]);
}
function crumbleNote() {
	const C = S.rules.crumble;
	return `<p class="gc-note" data-crumble-note>${S.calm >= C.at ? 'The board is crumbling: the red squares fall at the end of the turn. Take a piece to stop it.' : `Crumble: ${C.at - S.calm} more turn${C.at - S.calm === 1 ? '' : 's'} without a capture and the board starts to fall.`}</p>`;
}
function gRunInfo() {
	if (RUN.phase === 'formation') return `<h3>Set up</h3><p class="gc-note">Up to ${GR.capOf(RUN)} pieces on your first two rows; the rest wait in your Stock, to land during the game. Tap a piece, then a cell; tap the Stock to send one back. Then Go!</p>`;
	if (RUN.phase === 'shop') return '<h3>Shop</h3><p class="gc-note">Buy gambits, pieces and tokens, or raise your cap. Tap one of your pieces or gambits, then Sell.</p>';
	if (RUN.phase === 'token') return '<h3>A token</h3><p class="gc-note">Choose what you take.</p>';
	if (RUN.phase === 'tile') return '<h3>A special square</h3><p class="gc-note">Choose where it goes. It stays on your board all run.</p>';
	return '';
}

// ---------------------------------------------------------------- the Rookery-like run's screens (rrun.js)
const isR = () => !!(RUN && !practice && RUN.mode === 'rook');
const rTitle = () => ({ start: 'Choose a Relic', boost0: 'Choose a Boost', shop: 'Shop', fight: RUN.fight && RUN.fight.kind === 'boss' ? 'Boss' : RUN.fight && RUN.fight.kind === 'elite' ? 'Elite Fight' : 'Fight', reward: 'Reward', event: 'Event', won: 'Victory', lost: 'Run over' }[RUN.phase] || '');
const rName = (o) => (o.what === 'piece' ? PIECES[o.type].name : o.what === 'pawns2' ? 'Two Pawns' : o.what === 'boost' ? BOOSTS[o.key].name : o.what === 'relic' ? RELICS[o.key].name : o.what === 'potion' ? POTIONS[o.key].name : o.what === 'gold' ? `${o.n} gold` : o.what === 'squad' ? 'Squad Slot' : o.what === 'reserve' ? 'Reinforcement Slot' : o.what === 'heal' ? 'Mend the Shield' : '');
const rText = (o) => (o.what === 'piece' ? `A ${PIECES[o.type].name.toLowerCase()} joins your army.` : o.what === 'pawns2' ? 'Two pawns join your army.' : o.what === 'boost' ? `${PIECES[BOOSTS[o.key].piece].name}s: ${BOOSTS[o.key].text} (${BOOSTS[o.key].rarity}; it replaces a ${PIECES[BOOSTS[o.key].piece].name.toLowerCase()} boost you have)` : o.what === 'relic' ? `${RELICS[o.key].text} (${RELICS[o.key].rarity})` : o.what === 'potion' ? `${POTIONS[o.key].text} (${POTIONS[o.key].fast ? 'instant' : 'it is your move'})` : o.what === 'gold' ? 'Take the gold instead.' : o.what === 'squad' ? 'One more piece (not a pawn) may start on the board.' : o.what === 'reserve' ? 'One more piece may wait to be dropped.' : o.what === 'heal' ? 'Your heart shield is whole again: it will take one lost fight.' : '');
function rIcon(o) {
	if (o.what === 'piece' || o.what === 'pawns2') return pieceCanvas(o.what === 'pawns2' ? 'P' : o.type, 0, 40);
	if (o.what === 'boost') { const w = document.createElement('span'); w.className = 'gc-icon boost r-' + BOOSTS[o.key].rarity; w.appendChild(pieceCanvas(BOOSTS[o.key].piece, 0, 30)); return w; }
	const i = document.createElement('span'); i.className = 'gc-icon ' + (o.what === 'relic' ? 'badge r-' + RELICS[o.key].rarity : o.what === 'potion' ? 'coin potion' : 'token ' + o.what); i.textContent = o.what === 'gold' ? '$' : initials(rName(o)); return i;
}
function rEnter() {
	const ph = RUN.phase;
	if (ph === 'start') rStartScreen();
	else if (ph === 'boost0' || ph === 'reward') { rRewardScreen(); if (ph === 'reward' && RUN.last && RUN.last.won && seenWin !== 'w' + RUN.won) winnings('w' + RUN.won); }
	else if (ph === 'shop') { rShopScreen(); if (RUN.last && RUN.last.shielded && seenWin !== 's' + RUN.log.length) shieldNote(); }
	else if (ph === 'event') rEventScreen();
	else if (ph === 'won' || ph === 'lost') { endScreen(); claim(); runEnded(); }
}
/** The start: choose one of the five starting relics. */
function rStartScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	RUN.start.relics.forEach((k, i) => {
		const c = document.createElement('div'); c.className = 'gc-round relic'; c.dataset.relic = k;
		c.innerHTML = `<h3>${RELICS[k].name}</h3><p>${RELICS[k].text}</p>`;
		c.appendChild(button('Take', 'bal-green', () => { sfx.press(); runAct({ k: 'starter', i }); }, { pick: k }));
		c.onmouseenter = () => { info = { title: RELICS[k].name, text: RELICS[k].text }; panels(); };
		el.appendChild(c);
	});
}
/** A reward (or the first boost): one of the offers, or nothing. */
function rRewardScreen() {
	const el = $('gc-pack'); el.hidden = false;
	el.innerHTML = `<h3>${RUN.phase === 'boost0' ? 'Choose a boost' : 'Choose your reward'}</h3>`;
	const r = document.createElement('div'); r.className = 'gc-shop-row items'; el.appendChild(r);
	RUN.reward.offers.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer'; box.dataset.packItem = i;
		box.appendChild(rIcon(o)); box.insertAdjacentHTML('beforeend', `<p>${rName(o)}</p>`);
		box.onmouseenter = () => { info = { title: rName(o), text: rText(o) }; panels(); };
		const b = button('Take', 'bal-green', () => { sfx.press(); runAct({ k: 'take', i }); }, { take: i }); b.onmouseenter = box.onmouseenter;
		box.appendChild(b); r.appendChild(box);
	});
	el.appendChild(button('Take nothing', 'bal-grey', () => { sfx.back(); runAct({ k: 'take', i: -1 }); }, { take: -1 }));
}
function rShopScreen() {
	const el = $('gc-shop'); el.hidden = false; el.innerHTML = '';
	const acts = RUNS.runActions(RUN), can = (k, x) => acts.some((a) => a.k === k && (x === undefined || a.i === x || a.what === x));
	const row = (cls) => { const r = document.createElement('div'); r.className = 'gc-shop-row ' + cls; el.appendChild(r); return r; };
	const items = row('items'), bar = row('bar');
	RUN.shop.items.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer' + (o ? '' : ' sold'); box.dataset.offer = i;
		if (o) {
			box.appendChild(rIcon(o)); box.insertAdjacentHTML('beforeend', `<p>${rName(o)}</p><span class="gc-price">${o.price} g</span>`);
			const b = button('Buy', 'bal-green', () => { sfx.coin(); runAct({ k: 'buy', i }); }, { buy: i }); b.disabled = !can('buy', i);
			b.onmouseenter = box.onmouseenter = () => { info = { title: rName(o), text: rText(o) }; panels(); };
			box.appendChild(b);
		} else box.insertAdjacentHTML('beforeend', '<p>Sold</p>');
		items.appendChild(box);
	});
	for (const [what, label] of [['squad', 'Squad slot'], ['reserve', 'Reinforcement slot'], ['relic', 'Relic slot']]) {
		const b = button(`${label} ${RR.slotPrice(RUN, what)} g`, 'bal-purple', () => { sfx.coin(); runAct({ k: 'slot', what }); }, { slot: what });
		b.disabled = !can('slot', what); b.onmouseenter = () => { info = { title: label, text: rText({ what: what === 'relic' ? 'relic-slot' : what }) || 'One more relic may be carried.' }; panels(); };
		bar.appendChild(b);
	}
	bar.appendChild(button(RR.RRUN.NODES[RUN.node + 1] === 'boss' || (RUN.node + 1 >= RR.RRUN.NODES.length) ? 'To the fight →' : RR.RRUN.NODES[RUN.node + 1] === 'event' ? 'Onward →' : 'To the fight →', 'bal-orange', () => { sfx.press(); runAct({ k: 'next' }); }, { next: '' }));
}
function rEventScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	const c = document.createElement('div'); c.className = 'gc-round event'; c.dataset.event = RUN.event.key;
	c.innerHTML = `<h3>${RUN.event.name}</h3><p>${RUN.event.text}</p>`;
	RUN.event.choices.forEach((ch, i) => { const b = button(ch.text, ch.ok ? 'bal-blue' : 'bal-grey', () => { sfx.press(); runAct({ k: 'choose', i }); }, { choose: i }); b.disabled = !ch.ok; c.appendChild(b); });
	el.appendChild(c);
}
function shieldNote() {
	seenWin = 's' + RUN.log.length;
	$('gc-win').querySelector('h2').textContent = 'Heart shield broken';
	$('gc-win-lines').innerHTML = `<p class="gc-strike">You lost that fight (${whyText(RUN.last.why).replace(/\.$/, '').toLowerCase()}), but your heart shield took the blow. Your consumables are back. The next loss ends the run.</p>`;
	$('gc-win-go').textContent = 'Go on';
	$('gc-win').hidden = false; sfx.error();
}
/** Your army between fights: the squad, the reinforcements and the bench (tap a piece, then where it goes). */
function rSetupBoard() {
	const el = $('gc-setup'); el.innerHTML = ''; el.classList.remove('g'); el.classList.add('r');
	if (RUN.phase !== 'shop') return;
	const S2 = RR.slotsOf(RUN);
	const box = (to, label, count) => {
		const sec = document.createElement('div'); sec.className = 'gc-cont'; sec.dataset.cont = to;
		const h = document.createElement('button'); h.type = 'button'; h.dataset.nav = ''; h.dataset.rto = to; h.className = 'gc-stock-box'; h.textContent = `${label} ${count}`;
		h.onmouseenter = () => { info = { title: label, text: { squad: 'These start every fight on the board: all your pawns, and one piece (not a pawn) a slot.', reserve: 'These wait off the board: drop one during a fight on any empty square for 1 energy (your move).', bench: 'These sit out the fights.' }[to] }; panels(); };
		h.onclick = () => rPut(to);
		sec.appendChild(h);
		RUN.roster.forEach((p, i) => {
			if (p.at !== to) return;
			const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.rpiece = i; b.className = 'gc-cell stock' + (picked && picked.what === 'piece' && picked.i === i ? ' chosen' : '');
			b.appendChild(pieceCanvas(p.type, 0, 26));
			b.onmouseenter = () => { info = { title: PIECES[p.type].name, text: RUN.boosts[p.type] ? 'Boost: ' + BOOSTS[RUN.boosts[p.type]].name + ' — ' + BOOSTS[RUN.boosts[p.type]].text : 'No boost.' }; panels(); };
			b.onclick = () => { if (MODE !== 'normal') return; picked = picked && picked.what === 'piece' && picked.i === i ? null : { what: 'piece', i }; sfx.select(); rSetupBoard(); rSlots(); panels(); setFocus(navigable().find((x) => x.dataset.rpiece === String(i)) || null); };
			sec.appendChild(b);
		});
		el.appendChild(sec);
	};
	const sq = inC('squad');
	box('squad', 'Squad', `${sq.filter((p) => p.type !== 'P').length + 1}/${S2.squad}`);
	box('reserve', 'Reinforcements', `${inC('reserve').length}/${S2.reserve}`);
	box('bench', 'Bench', `${inC('bench').length}`);
}
const inC = (c) => RUN.roster.filter((p) => p.at === c);
function rPut(to) {
	if (MODE !== 'normal' || !picked || picked.what !== 'piece') { sfx.error(); return; }
	const a = RUNS.runActions(RUN).find((x) => x.k === 'put' && x.i === picked.i && x.to === to);
	if (!a) { sfx.error(); return; }
	picked = null; sfx.card(); runAct(a);
	setFocus(navigable().find((b) => b.dataset.rto === to) || focusEl);
}
/** The right column: your relics, your consumables (tap one: on nothing, it is used; else choose its target), your reinforcements. */
function rSlots() {
	const S2 = RR.slotsOf(RUN);
	$('gc-badge-h').textContent = 'Relics'; $('gc-coin-h').textContent = 'Consumables';
	$('gc-badge-n').textContent = `${RUN.relics.length}/${S2.relic}`;
	const el = $('gc-badges'); el.innerHTML = ''; el.classList.add('five');
	for (let i = 0; i < Math.max(S2.relic, RUN.relics.length); i++) {
		const x = RUN.relics[i], b = document.createElement(x ? 'button' : 'i');
		if (x) {
			const D = RELICS[x.k], sv = S && S.items[0] ? S.items[0].find((s2) => s2.k === x.k) : null, pk = sv && sv.vars.pick ? ['P', 'N', 'B', 'R', 'Q', 'K'][sv.vars.pick - 1] : null;
			b.type = 'button'; b.dataset.nav = ''; b.dataset.relic = i; b.className = 'gc-slot badge r-' + D.rarity + (picked && picked.what === 'relic' && picked.i === i ? ' chosen' : '');
			b.textContent = initials(D.name);
			b.onmouseenter = () => { info = { title: D.name, text: D.text + (pk ? ` (now: ${PIECES[pk].name})` : '') }; panels(); };
			b.onclick = () => { if (MODE === 'normal' && RUN.phase === 'shop') { picked = picked && picked.what === 'relic' && picked.i === i ? null : { what: 'relic', i }; sfx.select(); rSetupBoard(); } b.onmouseenter(); rSlots(); panels(); setFocus(navigable().find((y) => y.dataset.relic === String(i)) || null); };
		}
		el.appendChild(b);
	}
	const pots = S ? S.coins[0] : RUN.potions, ce = $('gc-coins');
	$('gc-coin-n').textContent = `${pots.length}/${S2.potion}`;
	ce.innerHTML = ''; ce.classList.remove('stock');
	for (let i = 0; i < Math.max(4, pots.length); i++) {
		const k = pots[i], b = document.createElement(k ? 'button' : 'i');
		if (k) {
			const D = POTIONS[k];
			b.type = 'button'; b.dataset.nav = ''; b.dataset.coin = i; b.className = 'gc-slot coin potion' + (coinSel === i ? ' chosen' : '');
			b.textContent = initials(D.name);
			b.onmouseenter = () => { info = { title: D.name, text: `${D.text} (${D.fast ? 'instant' : 'it is your move'})` }; panels(); };
			b.onclick = () => rPotionTap(i);
		}
		ce.appendChild(b);
	}
	// the reinforcements, in a fight: choose one, then a square
	const box = $('gc-extra'), list = $('gc-extra-list');
	box.hidden = !S;
	if (S) {
		$('gc-extra-n').textContent = `${S.reserve[0].length}/${S2.reserve}`;
		list.innerHTML = '';
		S.reserve[0].forEach((r, i) => {
			const type = E.resType(r), b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.stock = i;
			b.className = 'gc-slot stockp' + (stockSel === i ? ' chosen' : '');
			b.appendChild(pieceCanvas(type, 0, 26));
			b.onmouseenter = () => { info = { title: PIECES[type].name, text: 'Choose it, then any empty square, to drop it there: 1 energy, and it is your move.' }; panels(); };
			b.onclick = () => { if (S && MODE === 'normal' && !busy && S.side === 0 && !S.result && dropsOf(i).length) { stockSel = stockSel === i ? -1 : i; sel = -1; coinSel = -1; sfx.select(); } else b.onmouseenter(); rSlots(); panels(); };
			list.appendChild(b);
		});
	}
}
function rPotionTap(i) {
	const k = (S ? S.coins[0] : RUN.potions)[i], D = POTIONS[k];
	info = { title: D.name, text: D.text };
	if (MODE === 'normal' && S && !busy && S.side === 0 && !S.result && !S.offer) {
		const now = legal.find((a) => a.k === 'use' && a.slot === i && a.target === -1);
		if (now) { sfx.press(); play(now); return; }   // (a consumable used on nothing: at once)
		if (legal.some((a) => a.k === 'use' && a.slot === i)) { coinSel = coinSel === i ? -1 : i; sel = -1; stockSel = -1; sfx.select(); } else sfx.error();
	}
	rSlots(); panels();
}
const turnsLeft = () => { const g = S && S.rules.goals.find((x) => x.k === 'turnLimit'); return g ? Math.max(0, g.n - S.turn + 1) : null; };
function rStats(stats) {   // (the first two show on a phone held upright)
	if (S) {
		const t = turnsLeft();
		stats.push(['Energy', `<b class="energy" data-energy>${S.vars[0].energy || 0}</b>`], ['Turns left', `<b class="${t <= 5 ? 'bad' : ''}" data-turns>${t}</b>`]);
	}
	stats.push(['Gold', `<b class="money">${RUN.gold}</b>`], ['Act', `${RUN.act}/${RR.RRUN.ACTS}`], ['Shield', RUN.shield ? '<b class="good">♥ whole</b>' : '<b class="bad">broken</b>'], ['Stars', `<b class="money">★ ${Stars.stars()}</b>`, 'opt']);
}
const canDecline = () => !!(isR() && S && !S.result && !busy && S.side === 0 && S.offer);
function rRunInfo() {
	if (RUN.phase === 'start') return '<h3>A new run</h3><p class="gc-note">Choose a starting relic: it shapes how you earn energy. Energy pays for drops and boosted moves; it starts at 3 every fight.</p>';
	if (RUN.phase === 'boost0') return '<h3>A boost</h3><p class="gc-note">A boost gives every piece of one kind new moves. Boosted moves cost 1 energy.</p>';
	if (RUN.phase === 'shop') return '<h3>Shop</h3><p class="gc-note">Buy, buy slots, or move your pieces between your squad, reinforcements and bench (tap a piece, then where it goes). Tap a relic, then Let go, to drop it.</p>';
	if (RUN.phase === 'reward') return '<h3>Reward</h3><p class="gc-note">Choose one.</p>';
	if (RUN.phase === 'event') return '<h3>Event</h3><p class="gc-note">Choose what you do.</p>';
	return '';
}

// ---------------------------------------------------------------- the Usurper-like run's screens (urun.js)
const isU = () => !!(RUN && !practice && RUN.mode === 'usurp');
let handSel = -1;   // (the hand card chosen to deploy)
const uTitle = () => ({ deck: 'Choose a Deck', offer: RUN.offer && { gambit: 'Choose a Gambit', regent: 'Choose a Reward', ruler: 'Upgrade Your Ruler', draft: 'Card Draft' }[RUN.offer.kind], next: 'Round ' + RUN.round, match: 'Round ' + RUN.round, won: 'Throne Claimed', lost: 'Run over' }[RUN.phase] || '');
const unitText = (type) => { const base = type.replace(/_p$/, ''), u = UNITS[base]; if (!u) return PIECES[type] ? PIECES[type].name : type; return `${UFACTIONS[u.faction].name}${u.elite ? ', elite' : ''}${type.endsWith('_p') ? ', promoted' : ''}. ${UFACTIONS[u.faction].text}`; };
function uEnter() {
	const ph = RUN.phase;
	if (ph === 'deck') uDeckScreen();
	else if (ph === 'offer') { uOfferScreen(); if (RUN.last && RUN.last.won && seenWin !== 'w' + RUN.won) uRoundWon(); }
	else if (ph === 'next') uNextScreen();
	else if (ph === 'won' || ph === 'lost') { endScreen(); claim(); runEnded(); }
}
function uDeckScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	for (const [key, cards] of Object.entries(USTART)) {
		const F = UFACTIONS[key], c = document.createElement('div'); c.className = 'gc-round udeck'; c.dataset.udeck = key;
		c.innerHTML = `<h3>${F.name}</h3><p>${F.text}</p>`;
		const row = document.createElement('div'); row.className = 'gc-ucards';
		for (const t of cards) row.appendChild(uCard({ type: t, cost: UNITS[t].cost, res: UNITS[t].res }, 30));
		c.appendChild(row);
		c.appendChild(button('Take this deck', 'bal-green', () => { sfx.press(); runAct({ k: 'deck', key }); }, { pick: key }));
		el.appendChild(c);
	}
}
/** A card: its piece, its cost (top left) and its Reserves (bottom right). */
function uCard(c, size = 34) {
	const w = document.createElement('span'); w.className = 'gc-ucard' + (c.type.endsWith('_p') ? ' promo' : '') + (UNITS[c.type.replace(/_p$/, '')] && UNITS[c.type.replace(/_p$/, '')].elite ? ' elite' : '');
	w.appendChild(pieceCanvas(c.type, 0, size));
	w.insertAdjacentHTML('beforeend', `<b class="cost">${c.cost}</b><b class="res">${c.res}</b>`);
	return w;
}
function uOfferScreen() {
	const el = $('gc-pack'); el.hidden = false; const O = RUN.offer;
	el.innerHTML = `<h3>${{ gambit: 'Choose a gambit', regent: 'Choose a reward', ruler: 'Upgrade your Ruler', draft: 'Add a card (or remove one of yours, below)' }[O.kind]}</h3>`;
	const r = document.createElement('div'); r.className = 'gc-shop-row items'; el.appendChild(r);
	O.options.forEach((o, i) => {
		const box = document.createElement('div'); box.className = 'gc-offer'; box.dataset.packItem = i;
		let name = '', text = '';
		if (O.kind === 'gambit') { name = UGAMBITS[o].name; text = UGAMBITS[o].text; const ic = document.createElement('span'); ic.className = 'gc-icon badge g-epic'; ic.textContent = initials(name); box.appendChild(ic); }
		else if (O.kind === 'ruler') { name = UPGRADES[o].name; text = UPGRADES[o].text; box.appendChild(tileGrid(UPGRADES[o])); }
		else if (O.kind === 'draft') { name = PIECES[o].name; text = unitText(o); box.appendChild(uCard({ type: o, cost: UNITS[o].cost, res: UNITS[o].res }, 40)); }
		else { const c = o.what === 'recruit' ? { type: o.type, cost: UNITS[o.type].cost, res: UNITS[o.type].res } : RUN.deck[o.i]; name = o.what === 'recruit' ? `Recruit: ${PIECES[o.type].name}` : o.what === 'upgrade' ? `Upgrade: ${PIECES[c.type].name}` : `Promote: ${PIECES[c.type].name}`; text = o.what === 'recruit' ? 'An elite unit joins your deck.' : o.what === 'upgrade' ? `It costs 1 less Power (${c.cost} → ${Math.max(0, c.cost - 1)}).` : 'It moves further: its promoted form.'; box.appendChild(uCard(o.what === 'promote' ? { ...c, type: c.type + '_p' } : c, 40)); }
		box.insertAdjacentHTML('beforeend', `<p>${name}</p>`);
		box.onmouseenter = () => { info = { title: name, text }; panels(); };
		const b = button(O.kind === 'draft' ? 'Add' : 'Choose', 'bal-green', () => { sfx.press(); runAct(O.kind === 'draft' ? { k: 'add', i } : { k: 'pick', i }); }, { take: i });
		b.onmouseenter = box.onmouseenter; box.appendChild(b); r.appendChild(box);
	});
}
/** A Ruler upgrade's squares, small (the Ruler in the middle). */
function tileGrid(U) {
	const g = document.createElement('div'); g.className = 'gc-tiles';
	const on = new Set(U.tiles.map((t) => t.join(',')));
	for (let y = 2; y >= -2; y--) for (let x = -2; x <= 2; x++) { const i = document.createElement('i'); i.className = !x && !y ? 'me' : on.has(x + ',' + y) ? U.kind : ''; g.appendChild(i); }
	return g;
}
function uNextScreen() {
	const el = $('gc-select'); el.hidden = false; el.innerHTML = '';
	const o = UR.foeOf(RUN), c = document.createElement('div'); c.className = 'gc-round unext' + (o.kind === 'lord' || o.kind === 'final' ? ' boss' : ''); c.dataset.unext = o.kind;
	const tier = RUN.round === 10 ? 3 : Math.ceil(RUN.round / 3), pw = UR.URUN.FOE_POWER[RUN.round === 10 ? 3 : tier - 1];
	c.innerHTML = `<h3>Round ${RUN.round}: ${UR.foeName(o)}</h3><p class="gc-boss">${UR.foeText(o)}</p><p>Their Power: <b>${pw[0]}</b> to start, <b>+${pw[1]}</b> a turn</p>`;
	c.appendChild(button('Fight!', 'bal-orange', () => { sfx.press(); runAct({ k: 'go' }); }, { go: '' }));
	el.appendChild(c);
}
function uRoundWon() {
	seenWin = 'w' + RUN.won;
	$('gc-win').querySelector('h2').textContent = 'Round Won';
	$('gc-win-lines').innerHTML = `<p class="gc-strike">${RUN.last.foe} is beaten. ${RUN.round - 1} of 10.</p>`;
	$('gc-win-go').textContent = 'Continue';
	$('gc-win').hidden = false; sfx.coin();
}
/** Your deck (the draft: tap one to remove it). */
function uSetupBoard() {
	const el = $('gc-setup'); el.innerHTML = ''; el.classList.remove('g'); el.classList.add('r');
	if (!['offer', 'next'].includes(RUN.phase)) return;
	const row = document.createElement('div'); row.className = 'gc-cont';
	const canRemove = RUN.phase === 'offer' && RUN.offer.kind === 'draft' && RUN.deck.length > 1;
	RUN.deck.forEach((c, i) => {
		const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.dataset.ucard = i; b.className = 'gc-cell stock ucardbtn';
		b.appendChild(uCard(c, 26));
		b.onmouseenter = () => { info = { title: PIECES[c.type].name + ` (${c.cost} Power, ${c.res} Reserves)`, text: unitText(c.type) + (canRemove ? ' Tap to remove it from your deck.' : '') }; panels(); };
		b.onclick = () => { if (MODE !== 'normal') return; if (canRemove) { sfx.back(); runAct({ k: 'remove', i }); } else b.onmouseenter(); };
		row.appendChild(b);
	});
	el.appendChild(row);
}
/** The right column: your gambits, and in a match your hand (tap a card, then a square next to your Ruler). */
function uSlots() {
	$('gc-badge-h').textContent = 'Gambits'; $('gc-coin-h').textContent = S ? 'Hand' : 'Ruler upgrades';
	const el = $('gc-badges'); el.innerHTML = ''; el.classList.add('five');
	$('gc-badge-n').textContent = `${RUN.gambits.length}/3`;
	for (let i = 0; i < 3; i++) {
		const k = RUN.gambits[i], b = document.createElement(k ? 'button' : 'i');
		if (k) { const D = UGAMBITS[k]; b.type = 'button'; b.dataset.nav = ''; b.dataset.gambit = i; b.className = 'gc-slot badge g-epic'; b.textContent = initials(D.name); b.onmouseenter = () => { info = { title: D.name, text: D.text }; panels(); }; b.onclick = () => { b.onmouseenter(); }; }
		el.appendChild(b);
	}
	// the right column: your Ruler upgrades; your HAND is a fan of cards under the board (the owner, 2026-12-23: "my hand of cards
	// to look more like a hand of cards like how it is in Battlecards")
	const ce = $('gc-coins'); ce.innerHTML = ''; ce.classList.remove('stock');
	$('gc-coin-h').textContent = 'Ruler upgrades'; $('gc-coin-n').textContent = `${RUN.upgrades.length}`;
	for (const k of RUN.upgrades) { const b = document.createElement('button'); b.type = 'button'; b.dataset.nav = ''; b.className = 'gc-slot badge g-rare'; b.textContent = initials(UPGRADES[k].name); b.onmouseenter = () => { info = { title: UPGRADES[k].name, text: UPGRADES[k].text }; panels(); }; ce.appendChild(b); }
	uHand();
}
/** Your hand, fanned under the board as Battlecards' is: each card its unit, its Power cost, its name, how it moves, its
 *  Reserves. Hover lifts a card; tap one (it rises), then a square next to your Ruler to deploy it. A card you can not pay
 *  for is dimmed. */
function uHand() {
	const el = $('gc-hand');
	el.hidden = !S;
	if (!S) return;
	el.innerHTML = '';
	const d = S.decks[0], n = d.hand.length, buy = S.side === 0 && S.phase === 'buy' && !S.result;
	el.dataset.state = !n ? 'empty' : buy ? 'buy' : 'wait';
	if (!n) { el.insertAdjacentHTML('beforeend', `<p class="gc-hand-note">${S.side === 0 && S.phase === 'move' ? 'Your hand is played out: move a piece. You draw 3 next turn.' : 'You draw 3 cards at the start of your turn.'} <span>Deck ${d.draw.length} · Discard ${d.discard.length}</span></p>`); return; }
	d.hand.forEach((ci, h) => {
		const c = d.cards[ci], base = c.type.replace(/_p$/, ''), U = UNITS[base], can = buy && legal.some((a) => a.k === 'deploy' && a.h === h);
		const b = document.createElement('button'); b.type = 'button'; b.dataset.hand = h;
		b.className = 'gc-hcard f-' + (U ? U.faction : 'realm') + (handSel === h ? ' chosen' : '') + (can ? '' : ' dear') + (c.type.endsWith('_p') ? ' promo' : '') + (U && U.elite ? ' elite' : '');
		b.style.setProperty('--i', String(h - (n - 1) / 2));
		const dia = moveDiagram(c.type, E), key = (v) => v.join(','), mv = new Set(dia.moves.map(key)), cp = new Set(dia.captures.map(key));
		let grid = '';
		for (let y = 2; y >= -2; y--) for (let x = -2; x <= 2; x++) { const k = key([x, y]); grid += `<i class="${!x && !y ? 'me' : mv.has(k) && cp.has(k) ? 'both' : mv.has(k) ? 'mv' : cp.has(k) ? 'cp' : ''}"></i>`; }
		b.innerHTML = `<b class="gem">${c.cost}</b><span class="nm">${PIECES[c.type].name}</span><span class="art"></span><span class="mini">${grid}</span><b class="rs" title="Reserves">×${c.res}</b>`;
		b.querySelector('.art').appendChild(pieceCanvas(c.type, 0, 40));
		b.onmouseenter = () => { info = { title: `${PIECES[c.type].name}: ${c.cost} Power, ${c.res} Reserves`, text: unitText(c.type) + (can ? ' Tap it, then a square next to your Ruler, to deploy it.' : c.cost > (S.vars[0].power || 0) ? ` You have ${S.vars[0].power || 0} Power.` : '') }; panels(); };
		b.onclick = () => { if (MODE === 'normal' && !busy && can) { handSel = handSel === h ? -1 : h; sel = -1; sfx.select(); } else { b.onmouseenter(); sfx.error(); } uHand(); panels(); };
		el.appendChild(b);
	});
}
const deploysOf = (h) => legal.filter((a) => a.k === 'deploy' && a.h === h);
function uStats(stats) {   // (the first two show on a phone held upright)
	if (S) {
		stats.push(['Power', `<b class="energy" data-power>${S.vars[0].power || 0}</b>`], ['Phase', S.phase === 'buy' ? 'Deploy' : 'Move']);
		const d = S.decks[0];
		stats.push(['Deck', `${d.draw.length} to draw`], ['Their Power', `${S.vars[1].power || 0}`]);
		if (S.warn && S.warn.length && S.otc >= 0) stats.push(['Overtime', `<b class="bad" data-overtime>${S.otc}</b>`]);
		else stats.push(['Overtime in', `${Math.max(0, S.rules.overtime.at - S.half)}`]);
	}
	stats.push(['Round', `${RUN.round}/10`], ['Stars', `<b class="money">★ ${Stars.stars()}</b>`, 'opt']);
}
const canSkip = () => !!(isU() && S && !S.result && !busy && S.side === 0 && S.phase === 'buy');
function uRunInfo() {
	if (RUN.phase === 'deck') return '<h3>A new run</h3><p class="gc-note">Choose your deck: six cards of one faction. Each turn you draw three; deploy one next to your Ruler for its Power, then move a piece. Take their Ruler to win.</p>';
	if (RUN.phase === 'offer') return `<h3>${uTitle()}</h3><p class="gc-note">${RUN.offer.kind === 'draft' ? 'Add one of the three cards — or tap one of your own cards below to remove it.' : 'Choose one.'}</p>`;
	if (RUN.phase === 'next') return '<h3>Next opponent</h3><p class="gc-note">One loss ends the run. Your cards\' Reserves are full again.</p>';
	return '';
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
	if (handSel >= 0) {   // a hand card chosen: where it is deployed
		const a = deploysOf(handSel).find((x) => x.to === sq);
		if (a) return play(a);
		handSel = -1; slots();
	}
	if (stockSel >= 0) {   // a piece of your Stock chosen: where it lands
		const a = dropsOf(stockSel).find((x) => x.to === sq);
		if (a) return play(a);
		stockSel = -1; slots();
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
	busy = true; sel = -1; coinSel = -1; stockSel = -1; handSel = -1; promo = null; $('gc-promo').hidden = true;
	const p = a.k === 'move' ? S.pieces[a.id] : null;
	if (p && !a.stay) moving = { id: a.id, from: a.from, to: a.to, type: p.type, side: p.side, t0: performance.now(), t: 0 };
	const after = () => {
		moving = null;
		const next = E.act(S, a);   // (the match as it stands after, for the page; the run keeps its own)
		if (!practice) { RUN = RUNS.runAct(RUN, { k: 'move', a }); save(); }
		S = next; legal = E.actions(S);
		const sk = S.events.find((e) => e.k === 'skipped'), fell = S.events.some((e) => e.k === 'fell');
		const big = { struck: 'A marked unit is struck down!', marked: 'One of your units is marked!', risen: 'Your fallen unit rises — for them!', stolen: 'A card is stolen from your hand!', abducted: 'A piece is beamed away!', plague: 'A piece dies of the plague!', atomic: 'Boom!', undying: 'It comes back to your reinforcements!', infected: 'A piece falls ill!', turned: 'A piece changes sides!' }, ev = S.events.find((e) => big[e.k]);
		if (sk || fell || ev) { notice = sk ? (sk.side === 1 ? 'Their turn is skipped!' : 'Your turn is skipped!') : fell ? 'A piece falls!' : big[ev.k]; noticeT = performance.now(); setTimeout(panels, 1600); }
		if (a.k === 'move') last = { from: a.from, to: a.stay ? a.capSq : a.to };
		if (a.cap) { flashes.push({ sq: a.capSq, t0: performance.now() }); sfx.chips(); } else sfx.card();
		slots(); panels();
		if (S.result) return setTimeout(matchOver, 650);
		if (S.side === 1) return think();
		if (isU() && S.phase === 'move' && legal.length === 1 && legal[0].k === 'pass') return setTimeout(() => play(legal[0]), 300);   // (nothing to move: the turn passes)
		busy = false; panels();
	};
	if (moving) setTimeout(after, 170); else after();
}
let worker = null;
try { worker = new Worker(new URL('./ai_worker.js', import.meta.url), { type: 'module' }); } catch { worker = null; }
function think() {
	busy = true;
	// (in a run: the run's own level and seed formula, so the server's check thinks the same move; in practice, the page's)
	const id = ++thinkId, t0 = performance.now(), opts = !practice && RUN && RUN.match ? { level: RUNS.foeLevel(RUN), seed: RUNS.aiSeed(RUN) } : { level: LEVEL, seed: (1 + S.ply * 7919) >>> 0 };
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
		banner.textContent = S.result ? 'Match over' : notice && performance.now() - noticeT < 1500 ? notice : isU() && S.side === 0 ? (S.phase === 'buy' ? (handSel >= 0 ? 'Choose where to deploy it' : 'Deploy a card, or skip') : 'Move a piece') : S.offer && S.side === 0 ? (S.offer.cost ? `Bonus move: ${S.offer.cost} energy (or skip it)` : 'A free bonus move (or skip it)') : coinSel >= 0 ? (isR() ? 'Choose its target' : 'Choose a piece for the coin') : stockSel >= 0 ? 'Choose where it lands' : S.side === 0 ? 'Your turn' : 'Enemy turn';
		banner.className = S.result ? 'over' : S.side === 0 ? 'you' : 'foe';
	}
	const el = $('gc-info');
	const look = S ? (hover >= 0 && S.board[hover] ? hover : showCursor && S.board[cursor] ? cursor : sel) : -1;
	if (S && look >= 0 && S.board[look]) el.innerHTML = cardHTML(S.pieces[S.board[look]]);
	else if (info) el.innerHTML = `<div class="gc-card" data-info><h4>${info.title}</h4><p>${info.text}</p></div>`;
	else if (S) el.innerHTML = '<h3>Victory Conditions</h3>' + goalsHTML() + (isG() ? crumbleNote() : '');
	else el.innerHTML = runInfoHTML();
	const stats = [];
	if (isG()) gStats(stats);
	else if (isR()) rStats(stats);
	else if (isU()) uStats(stats);
	else {
		if (RUN && !practice) stats.push(['Stage', `${RUN.stage}/${RUNS.RUN.STAGES}`], ['Money', `<b class="money">$${RUN.money}</b>`], ['Stars', `<b class="money">★ ${Stars.stars()}</b>`, 'opt']);
		if (S) { const sc = E.score(S, 0); stats.push(['Turn', S.turn], ['Score', `<b class="${sc > 0 ? 'good' : sc < 0 ? 'bad' : ''}">${sc > 0 ? '+' : ''}${sc}</b>`]); }
	}
	if (RUN && !practice && RUN.ladder) stats.push([LADDERS[RUN.mode || 'passant'].name, `<b class="bad" data-ladder-level>${RUN.ladder}</b>`, 'opt']);
	stats.push(['Opponent', LEVELS[RUN && !practice ? RUNS.foeLevel(RUN) : LEVEL].name, 'opt']);
	$('gc-stats').innerHTML = stats.map(([k, v, opt]) => `<div class="gc-stat${opt ? ' opt' : ''}">${k} <b>${v}</b></div>`).join('');   // (opt: left out where room is short)
	// the left button: Resign in a match; Sell what is chosen in the shop
	const lb = $('gc-resign');
	if (isR() && RUN.phase === 'shop' && picked && picked.what === 'relic') { lb.textContent = 'Let go'; lb.className = 'bal-btn bal-orange'; lb.disabled = false; lb.hidden = false; }
	else if ((isR() || isU()) && !S) lb.hidden = true;
	else if (isG() && RUN.phase === 'shop' && picked) { lb.textContent = `Sell $${picked.what === 'piece' ? GR.sellPiece(RUN.roster[picked.i]) : GR.sellGambit(RUN.gambits[picked.i])}`; lb.className = 'bal-btn bal-orange'; lb.disabled = false; lb.hidden = false; }
	else if (RUN && !practice && RUN.phase === 'shop' && picked) { const royal = picked.what === 'piece' && PIECES[RUN.roster[picked.i].type].royal; lb.textContent = royal ? 'Kings can not be sold' : `Sell $${RUNS.sellValue(RUN, picked.what, picked.i)}`; lb.className = 'bal-btn bal-orange'; lb.disabled = royal; lb.hidden = false; }
	else { lb.textContent = 'Resign'; lb.className = 'bal-btn bal-red'; lb.disabled = false; lb.hidden = !S || !!S.result; }
	waitButton();
	$('gc-hint').textContent = S && isU() ? 'Each turn: tap a card in your hand, then a square next to your Ruler, to deploy it (or Skip); then move a piece. Keys: arrows aim, Z plays, X lets go, Q / E jump between your pieces, C picks a card, V skips deploying.' : S && isR() ? 'Tap a piece, then where it goes. Tap a reinforcement, then any empty square, to drop it (1 energy). Tap a consumable to use it (then its target). Keys: arrows aim, Z plays, X lets go, Q / E jump between your pieces, C picks a reinforcement, V skips a bonus move.' : S && isG() ? 'Tap a piece, then where it goes. Tap a Stock piece, then a square of your first two rows, to land it. Keys: arrows aim, Z plays, X lets go, Q / E jump between your pieces, C picks a Stock piece, V waits.' : S ? 'Tap a piece, then where it goes. Tap a coin, then a piece, to use it. Keys: arrows aim, Z plays, X lets go, Q / E jump between your pieces, C picks a coin.' : 'Arrows or the d-pad move between buttons; Z / A presses; X / B lets go.';
}
function runInfoHTML() {
	if (picking || !RUN) return '<h3>Geek Chess</h3><p class="gc-note">A chess roguelike. Choose a ruleset: each is its own run, with its own shop and bosses.</p>';
	if (isG()) return gRunInfo();
	if (isR()) return rRunInfo();
	if (isU()) return uRunInfo();
	if (RUN.phase === 'shop') return '<h3>Shop</h3><p class="gc-note">Buy, sell, or move your pieces on the setup board. Tap a badge, a coin or a piece, then Sell.</p>';
	if (RUN.phase === 'select') return `<h3>Stage ${RUN.stage}</h3><p class="gc-note">${RUN.round === 3 ? 'The boss: its badge changes the rules.' : 'Choose your opponent. A harder one pays more; skipping gives a pack, but no reward and no shop.'}</p>`;
	if (RUN.phase === 'pack') return '<h3>A pack</h3><p class="gc-note">Take one of three things, or nothing.</p>';
	return '';
}
function goalsHTML() {
	const R = S.rules, foeNon = Object.values(S.pieces).filter((p) => p.side === 1 && !PIECES[p.type].royal).length;
	return R.goals.filter((g) => !g.side || g.side === 'both' || g.side === 0 || g.k === 'extinct').map((g) => {
		const won = S.result && S.result.winner === 0;
		let text = '', prog = '', done = false;
		if (g.k === 'checkmate') { text = 'Checkmate'; done = won && S.result.why === 'checkmate'; }
		else if (g.k === 'wipeNonRoyal') { text = 'Take all but the King'; prog = foeNon + ' left'; done = foeNon === 0; }
		else if (g.k === 'checksInRow') { text = `Check ${g.n} turns in a row`; prog = `${S.checks[0]}/${g.n}`; done = S.checks[0] >= g.n; }
		else if (g.k === 'leadHeld') { text = `Score +${g.n} for ${g.turns} turns`; prog = `${S.lead[0]}/${g.turns}`; done = S.lead[0] >= g.turns; }
		else if (g.k === 'captureAll') text = 'Take every piece';
		else if (g.k === 'extinct') { const left = Object.values(S.pieces).filter((p) => p.side === g.side && p.type === g.type).length; text = `Take every ${PIECES[g.type].name.toLowerCase()}`; prog = left + ' left'; done = !left; }
		else if (g.k === 'turnLimit') { text = 'Turns left'; prog = String(Math.max(0, g.n - S.turn + 1)); }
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
	const MOD = { atomic: 'Atomic: when it takes, it and every piece round it are destroyed.', undying: 'Undying: taken, it comes back to its reinforcements.', cloaked: 'Cloaked: to them it is a duck (they can not take it); it can not harm a King.', infected: `Ill: it dies in ${p.mods.infected} turns, and spreads the illness.`, phantom: 'Ghost: it fades after the game, and sells for nothing.', elite: 'Elite: it can only be taken last.', stasis: `Frozen in time: it can not be taken until you have waited ${p.mods.stasis} more time${p.mods.stasis === 1 ? '' : 's'}.`, promoted: 'Promoted: a pawn again after the game.',
		golden: isG() ? 'Golden: $2 at the end of a game you win, then plain again.' : 'Golden: worth 1 gold if still on the board when you win.', mercenary: 'Mercenary: costs 1 gold of the reward if still on the board when you win.', unstable: 'Unstable: a 1 in 3 chance to break after taking.', rainbow: 'Rainbow: taken, it leaves a lesser piece behind.' };
	const rules = [D.royal && 'If it is taken, or checkmated, you lose.', D.shoots && 'Takes without moving: it stays on its square.', D.becomesVictim && 'Becomes the piece it takes.', D.promotes && 'Promotes on the far row.', D.pawnlike && 'Two squares on its first move.', D.castles && 'Can castle.', p.status.frozen && (isG() ? 'Snared: it can not move this turn.' : 'Frozen: it can not move or take.'), p.status.shield && 'Shielded: it can not be taken.', p.status.teleport && 'It may teleport this turn.', p.status.undying && 'Undying until its next turn.', ...(((S && S.boosts && S.boosts[p.side] && S.boosts[p.side][p.type]) || []).map((bk) => BOOSTS[bk] ? `${BOOSTS[bk].name}: ${BOOSTS[bk].text}` : '')), p.status.blessed && 'Haloed: taken now, it comes back to its Stock.', ...Object.keys(p.mods || {}).map((m) => MOD[m])].filter(Boolean);
	return `<div class="gc-card" data-card="${p.type}"><h4>${D.name}${p.side === 1 ? ' <small>(theirs)</small>' : ''}</h4><div class="grid">${cells}</div>${rules.map((r) => `<p>${r}</p>`).join('')}<p>Value <span class="value">${D.value}</span></p></div>`;
}

// ---------------------------------------------------------------- input
$('gc-board').addEventListener('pointerdown', (e) => { showCursor = false; const sq = view.squareAt(e.clientX, e.clientY); if (sq >= 0) cursor = sq; boardTap(sq); });
$('gc-board').addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const sq = view.squareAt(e.clientX, e.clientY); if (sq !== hover) { hover = sq; panels(); } });
$('gc-board').addEventListener('pointerleave', () => { hover = -1; panels(); });
$('gc-wait').addEventListener('click', () => { if (canWait()) { sfx.press(); play({ k: 'wait' }); } else if (canDecline()) { sfx.back(); play({ k: 'decline' }); } else if (canSkip()) { sfx.press(); play({ k: 'skip' }); } });
$('gc-resign').addEventListener('click', () => {
	if (isR() && RUN.phase === 'shop' && picked && picked.what === 'relic') { sfx.back(); const p = picked; picked = null; runAct({ k: 'discard', i: p.i }); return; }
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
function focusFirst() { const list = navigable(); setFocus(list.find((b) => b.dataset.pick || b.dataset.pickRuleset || b.dataset.go !== undefined || b.dataset.next !== undefined || b.dataset.take !== undefined || b.id === 'gc-win-go' || b.id === 'gc-again') || list[0] || null); }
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
			else if (action === 'secondary' && isU()) { const n = S.decks[0].hand.length; if (n && S.side === 0 && S.phase === 'buy' && !busy) { let i = handSel; do { i = i + 1 < n ? i + 1 : -1; } while (i >= 0 && !deploysOf(i).length); handSel = i; sel = -1; slots(); sfx.select(); } }   // (C: the next card that can be deployed)
			else if (action === 'context' && isU()) { if (canSkip()) { sfx.press(); play({ k: 'skip' }); } }   // (V: skip deploying)
			else if (action === 'secondary' && (isG() || isR())) { const n = S.reserve[0].length; if (n && S.side === 0 && !busy) { let i = stockSel; do { i = i + 1 < n ? i + 1 : -1; } while (i >= 0 && !dropsOf(i).length); stockSel = i; sel = -1; slots(); sfx.select(); } }   // (C: the next Stock piece that can land, then none)
			else if (action === 'context' && isG()) { if (canWait()) { sfx.press(); play({ k: 'wait' }); } }   // (V: wait)
			else if (action === 'context' && isR()) { if (canDecline()) { sfx.back(); play({ k: 'decline' }); } }   // (V: skip a bonus move)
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
		const targets = handSel >= 0 ? deploysOf(handSel).map((a) => ({ to: a.to })) : stockSel >= 0 ? dropsOf(stockSel).map((a) => ({ to: a.to })) : coinSel >= 0 ? legal.filter((a) => a.k === 'use' && a.slot === coinSel).map((a) => ({ to: a.target, cap: 1, capSq: a.target })) : sel >= 0 && S.board[sel] ? targetsOf(S.board[sel]) : [];
		view.draw(S, { sel, targets, cursor, showCursor, last, theme: RUN && !practice ? ((RUN.stage || RUN.act || Math.ceil((RUN.round || 1) / 3)) - 1) % 4 : 0, hide: moving && moving.id, moving: moving && { ...moving }, flash: flashes.map((f) => ({ sq: f.sq, t: (now - f.t0) / 420 })) });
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
		const what = { deck: 'Choosing a deck', offer: 'Choosing a reward', next: 'Facing the next opponent', start: 'Choosing a relic', boost0: 'Choosing a boost', reward: 'Choosing a reward', event: 'At an event', select: 'Choosing the next round', formation: 'Setting up', shop: 'In the shop', pack: 'Opening a pack', token: 'Opening a token', tile: 'Placing a square', won: 'Won the run!', lost: 'The run is over' }[RUN.phase] || '';
		note.innerHTML = `<div class="gc-round watch" data-watch="${RUN.phase}"><h3>${what}</h3><p>${RUN.mode === 'usurp' ? `Round ${RUN.round} of 10` : RUN.mode === 'rook' ? `Act ${RUN.act} of 3` : `Stage ${RUN.stage} of ${RUNS.RUN.STAGES}`}${RUN.mode === 'gambit' ? ' · game ' + RUN.game : ''} · ${RUN.won} ${RUN.mode === 'gambit' ? 'games' : RUN.mode === 'rook' ? 'fights' : RUN.mode === 'usurp' ? 'rounds' : 'matches'} won${RUN.mode === 'usurp' ? '' : ` · <b class="money">${RUN.mode === 'rook' ? RUN.gold + ' gold' : '$' + RUN.money}</b>`}</p></div>`;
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
	RP.tokens = body ? body.split('.') : []; RP.total = RP.tokens.length; { const H = RUNS.parseHead(lv); RP.level = H.level; RP.mode = H.mode; RP.ladder = H.ladder; }
	try { RUNS.replayRecord(REPLAY.seed, REPLAY.record); } catch { RUN = null; S = null; watchShow(); return; }
	replayTo(clipStart(RP.total) || 0);
}
/** Shows the run as it stood after `k` of its actions. */
function replayTo(k) {
	k = Math.max(0, Math.min(RP.total, k | 0));
	let r;
	if (RP.run && k === RP.k + 1) r = RUNS.runAct(RP.run, RUNS.decodeToken(RP.run, RP.tokens[RP.k]));
	else { r = RUNS.newRun({ seed: REPLAY.seed, level: RP.level, mode: RP.mode, ladder: RP.ladder }); for (let i = 0; i < k; i++) r = RUNS.runAct(r, RUNS.decodeToken(r, RP.tokens[i])); }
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
else if (params.get('new') === '1') newRun(params.get('seed') ? Number(params.get('seed')) : undefined, RULESET);
else if (!resume()) { picking = true; enter(); }   // (a first visit: choose a ruleset)
else { enter(); if (RUN && (RUN.phase === 'won' || RUN.phase === 'lost')) runEnded(); else startBroadcast(); }   // (?seed= : a practice run on that seed)
if (net.isLoggedIn()) Stars.sync((a, b) => net.call(a, b)).then(() => panels()).catch(() => {});
if (net.isLoggedIn()) net.call('stars-earned', {}).then((r) => { if (r && r.levels && r.levels.geekchess) { ladderOpen = { ...ladderOpen, ...r.levels.geekchess }; if (picking) enter(); } }).catch(() => {});   // (the ladder levels this account has open)
requestAnimationFrame(frame);
const hook = window.__geekchess = {
	get ready() { return !!RUN || practice || picking || MODE !== 'normal'; },
	ladderOpen: () => ladderOpen,
	gsel: () => gsel, stockSel: () => stockSel, picking: () => picking,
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
