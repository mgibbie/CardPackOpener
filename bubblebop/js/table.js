// table.js — BUBBLEBOP IS PLAYED ON MICATRO'S OWN TABLE (owner, 2026-12-11: "it looks a lot worse than Micatro in terms of
// UI & menus I want you to make it basically identical. I couldn't even see my jokers. I need to be able to re order them
// & sell them. I need a whole shop scene just like Micatro not a menu").
//
// Micatro's ui/board.js draws the whole table from the engine's own view of the run (engine.js tableView: Micatro's
// view/toView): the HUD with the blind, the score, the hand's Chips x Mult, hands, Bombs (Micatro's discards), money, ante
// and round; the jokers row (drag to reorder, tap for Sell), the card slots (tap for Use / Sell), the blind choice, the
// cash-out, the shop scene (its jokers, voucher and packs, Reroll, Next Round), the packs, the Pages. ui/player.js plays
// each action's UI events on it, so a chain scores as a hand does in Micatro (its cards rise into the play row, the
// jokers fire, the score counts up). Every press on the table ends in one of Bubblebop's own actions (boardAction below):
// a run's record, its replays and its stars are as they were.
//
// THE BOARD OF BUBBLES takes the hand's place: 7 by 7 of Micatro's own card faces (their enhancements, editions and seals
// as Micatro draws them). Under it, where Play Hand / Sort / Discard are, the same row: Pop Hand, the inventory's items
// and the Bomb.
//
// CONTROLS. Touch and mouse: drag across bubbles (or tap them one by one), then Pop Hand (or tap the last bubble again).
// Keys / a controller during a blind: the arrows move a cursor over the board, confirm takes a bubble, cancel takes the
// last one off, secondary pops, context picks an item; PREV (Q, L) hands the keys to Micatro's reticle over the jokers,
// the cards and the buttons (Micatro's ui/pad.js), and PREV again gives them back to the board. Outside a blind the keys
// are Micatro's reticle throughout. Start / Enter: Micatro's pause menu (Run Info, Deck, Options, Main Menu).
import { Board } from '../../micatro/js/ui/board.js';
import { Background, CardFX } from '../../micatro/js/ui/gl.js';
import { loadImages, loadFont, bindModRegistry } from '../../micatro/js/ui/assets.js';
import * as UI from '../../micatro/js/ui/screens.js';
import { Player } from '../../micatro/js/ui/player.js';
import { initPad } from '../../micatro/js/ui/pad.js';
import { sound } from '../../micatro/js/ui/sound.js';
import * as Mods from '../../micatro/js/mods/index.js';
import { h, esc, keyLabel } from '/site/solorun.js';

const W = 7, H = 7;
const ITEM_ART = { bomb: '💣', magnet: '🧲' };
// A BUBBLE (owner, 2026-12-11: "the cards need to go back to being bubbles but way more HD than they were before"): a round,
// glossy bubble drawn by the page at its full size on the table (no picture scaled up): its rank, its suit in the suit's
// colour, its rim in the suit's colour; an enhancement tints it (Gold, Steel, Glass, Stone, Wild, Lucky, Bonus, Mult) with
// a small tag; an edition is its sheen; a seal is a gem on its rim.
const SUIT = { Spades: ['♠', 's'], Hearts: ['♥', 'h'], Clubs: ['♣', 'c'], Diamonds: ['♦', 'd'] };
const RANK = { Ace: 'A', King: 'K', Queen: 'Q', Jack: 'J' };
// (an edition is named on the bubble too, at its top: owner, 2026-12-11)
// (no Negative: only jokers can be Negative, never a bubble: owner, 2026-12-11; engine.js takes it off any bubble)
const EDITION = { foil: 'Foil', holo: 'Holo', polychrome: 'Polychrome' };
const ENH = { Bonus: ['+30', 'bonus'], Mult: ['+4', 'mult'], 'Wild Card': ['Wild', 'wild'], 'Glass Card': ['Glass', 'glass'], 'Steel Card': ['Steel', 'steel'], 'Stone Card': ['Stone', 'stone'], 'Gold Card': ['Gold', 'gold'], 'Lucky Card': ['Lucky', 'lucky'] };
// A BUBBLE'S EDITION, THROUGH MICATRO'S OWN SHADERS (owner, 2026-12-12: "Can you use the same shaders on them from Micatro?"):
// Foil, Holo and Polychrome are Micatro's WebGL ports of Balatro's edition shaders (micatro/js/ui/gl.js CardFX, the passes a
// card takes: plain + foil, plain + holo, polychrome), run each frame over the bubble's body (its own colours, drawn round)
// into a canvas under its gloss, rank and tags. Without WebGL the bubble keeps the CSS sheens (bubblebop.css).
const ED_PX = 96, ED_GL = { foil: 1, holo: 1, polychrome: 1 };
let edFx = null, edRaf = 0, edLast = 0;
const edGL = () => { try { return (edFx || (edFx = new CardFX(ED_PX, ED_PX))).usable(); } catch (e) { return false; } };
const bodies = new Map();
/** The bubble's body as the shaders' texture: its three colours (--c1 lit, --c2 body, --c3 shade) as the CSS draws it, round. */
function bodyFor(o) {
	const probe = document.createElement('i'); probe.style.cssText = 'position:absolute;visibility:hidden;'; o.appendChild(probe);
	const col = ['--c1', '--c2', '--c3'].map((k) => { probe.style.color = `var(${k})`; return getComputedStyle(probe).color; });
	probe.remove();
	const key = col.join('|');
	if (bodies.has(key)) return bodies.get(key);
	const c = document.createElement('canvas'); c.width = c.height = ED_PX; c._ver = 1;
	const g = c.getContext('2d'), S = ED_PX, gr = g.createRadialGradient(0.36 * S, 0.3 * S, 0, 0.36 * S, 0.3 * S, 0.948 * S);
	gr.addColorStop(0, col[0]); gr.addColorStop(0.44, col[1]); gr.addColorStop(0.98, col[2]); gr.addColorStop(1, col[2]);
	g.beginPath(); g.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2); g.fillStyle = gr; g.fill();
	bodies.set(key, c); return c;
}
/** Each bubble with an edition gets its shader canvas (once the board is drawn); the frames run while any is on the board. */
function edAttach() {
	if (!bubblesEl || !edGL()) return;
	for (const o of bubblesEl.querySelectorAll('.bb-orb.ed-foil, .bb-orb.ed-holo, .bb-orb.ed-polychrome')) {
		const ed = ['foil', 'holo', 'polychrome'].find((k) => o.classList.contains('ed-' + k));
		if (!ed || !ED_GL[ed] || o.querySelector(':scope > canvas.bb-glfx')) continue;
		const cv = document.createElement('canvas'); cv.className = 'bb-glfx'; cv.width = cv.height = ED_PX; cv.setAttribute('aria-hidden', 'true');
		const cell = o.parentElement; cv._src = bodyFor(o); cv._ed = ed; cv._ph = ((+cell.dataset.x || 0) * 1.7 + (+cell.dataset.y || 0) * 2.3);
		o.prepend(cv); o.classList.add('gl');
	}
	edFrame();
}
function edFrame() {
	edRaf = 0;
	const list = bubblesEl ? bubblesEl.querySelectorAll('.bb-orb.gl > canvas.bb-glfx') : [];
	if (!list.length || !edGL()) return;
	const now = performance.now() / 1000;
	// (as Micatro's cards: a frame every 33 ms; with reduced motion, one still frame)
	const still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (now - edLast > 0.033 || still) {
		edLast = now;
		for (const cv of list) { try { edFx.render(cv._src, cv, { edition: cv._ed, t: still ? 0 : now, fx: [(still ? 0 : now / 28) + cv._ph, still ? 0 : now] }); } catch (e) { /* the CSS sheen stays under it */ } }
	}
	if (!still) edRaf = requestAnimationFrame(edFrame);
}
/** The bell on Cerulean Bell's ringing bubble (css .bb-bell draws it). */
const BELL = '<i class="bb-bell"></i>';
function orb(c) {
	if (c.down) return h('div', 'bb-orb is-down', '<i class="bb-film"></i><span class="bb-r">?</span>' + (c.bell ? BELL : ''));
	const [glyph, s] = SUIT[c.suit] || ['?', 'x'], enh = ENH[c.enh] || null, stone = c.enh === 'Stone Card';
	const cls = 'bb-orb s-' + s + (enh ? ' e-' + enh[1] : '') + (c.edition ? ' ed-' + String(c.edition).toLowerCase() : '');
	const o = h('div', cls, '<i class="bb-film"></i>' + (stone ? '' : `<span class="bb-r">${RANK[c.rank] || esc(c.rank)}</span><span class="bb-s">${glyph}</span>`) + (c.bell ? BELL : '') + (enh && enh[0] ? `<i class="bb-tag">${enh[0]}</i>` : '') + (c.edition && EDITION[String(c.edition).toLowerCase()] ? `<i class="bb-tag bb-edtag ed-${esc(String(c.edition).toLowerCase())}">${esc(EDITION[String(c.edition).toLowerCase()] || c.edition)}</i>` : '') + (c.seal ? `<i class="bb-seal seal-${esc(String(c.seal).toLowerCase())}"></i>` : '') + (String(c.edition).toLowerCase() === 'polychrome' ? '<i class="bb-poly"></i>' : '') + (EDITION[String(c.edition).toLowerCase()] ? '<i class="bb-spk"></i>' : ''));
	return o;
}
let ctx = null, E = null;
let shell = null, stage = null, board = null, player = null, pad = null, bg = null;
let bubblesEl = null, ctlEl = null, sayEl = null, shopEl = null;
let lastTable = null, pendingUi = null, popFrom = new Map();
let padMode = false;           // during a blind: the keys drive Micatro's reticle (jokers, cards, buttons), not the board's cursor

// ---- the chain being drawn, the cursor, the item in hand, a card's bubbles being picked
let path = [], cursor = [3, 3], tool = '', magnetA = null, drag = null, hover = null, cardPick = null, picks = [], pv = null;
let fresh = new Set(), fell = new Set(), fxTimer = null;

const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
const touches = (a, b) => !same(a, b) && Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1;
const inPath = (c) => path.findIndex((p) => same(p, c));
const inPicks = (c) => picks.findIndex((p) => same(p, c));
const cellAt = (V, c) => (V && V.board && c[0] >= 0 && c[0] < W && c[1] >= 0 && c[1] < H ? V.board[c[0]][c[1]] : null);
const mine = () => ctx && ctx.mode === 'normal';
const playing = (V) => mine() && V && V.phase === 'play' && ctx.canPlay();
/** May the board be touched now? During a blind; and in an open pack while bubbles are picked for one of its cards. */
const boardLive = (V) => playing(V) || (mine() && V && V.phase === 'pack' && tool === 'card' && ctx.canPlay());
const itemOf = (V, id) => ((V && V.items) || []).find((i) => i.id === id) || null;
/** With Shortcut (V.jump), once in a path: the bubble 2 away in a straight line, over a bubble not in the path. */
function steps(V, last, c) {
	if (touches(last, c)) return true;
	if (!V.jump || path.some((q, i) => i && !touches(path[i - 1], q))) return false;
	const dx = c[0] - last[0], dy = c[1] - last[1];
	if (!((Math.abs(dx) === 2 || dx === 0) && (Math.abs(dy) === 2 || dy === 0) && (dx || dy))) return false;
	const mid = [last[0] + dx / 2, last[1] + dy / 2];
	return !!cellAt(V, mid) && inPath(mid) < 0;
}

// ---------------------------------------------------------------- the table, once
/** Micatro's pictures and font (before the first table). */
export async function load() { bindModRegistry(Mods); await Promise.all([loadImages(), loadFont()]); }

export function build(table, c) {
	ctx = c; E = c.E;
	document.body.classList.add('bb-full');
	if (!shell) makeShell();
	table.classList.add('bb-table');
	table.appendChild(shell);
	path = []; tool = ''; magnetA = null; drag = null; pv = null; cursor = [3, 3]; cardPick = null; picks = []; padMode = false;
	lastTable = null; pendingUi = null;
	board.resize();
}
function makeShell() {
	shell = h('div', 'bb-mic');
	const cv = document.createElement('canvas'); cv.id = 'bg'; cv.setAttribute('aria-hidden', 'true');
	const vp = h('div'); vp.id = 'viewport';
	stage = h('div', 'landscape'); stage.id = 'stage';
	vp.appendChild(stage); shell.append(cv, vp);
	document.body.appendChild(shell);   // (in the page while the table is made: the board measures itself)
	bg = new Background(cv);
	const readOnly = ctx.mode !== 'normal';
	// (owner, 2026-12-11: "the joker spot doesn't need to be as big": the jokers and card slots at 70%, the board gets the room)
	board = new Board(stage, bg, { readOnly, onAction: boardAction, onMenu, getPreview: () => previewHud(), onEvent, rowScale: 0.7 });
	player = new Player(board);
	// (an animation over: the board's buttons come back, and the shell may show the end of the run)
	player.onIdle = () => { if (!ctx) return; draw(ctx.V); ctx.settle(); };
	UI.initScreens(stage);
	// (the HUD's Discards are the Bombs)
	const dl = stage.querySelector('.s-discards .stat-l'); if (dl) dl.textContent = 'Bombs';
	// the board of bubbles, its row of buttons, and the line that says what a chain or an item does
	bubblesEl = h('div', 'bb-board'); bubblesEl.setAttribute('role', 'grid'); bubblesEl.setAttribute('aria-label', 'The board of bubbles');
	ctlEl = h('div', 'controls bb-controls');
	sayEl = h('div', 'area-lbl bb-say');
	shopEl = h('div', 'bb-shopitems');
	const before = stage.querySelector('.pop-layer');
	stage.insertBefore(bubblesEl, before); stage.insertBefore(ctlEl, before); stage.insertBefore(sayEl, before);
	bubblesEl.addEventListener('pointerdown', onDown); bubblesEl.addEventListener('pointermove', onMove);
	bubblesEl.addEventListener('pointerup', onUp); bubblesEl.addEventListener('pointercancel', onUp);
	bubblesEl.addEventListener('pointerleave', () => { if (hover) { hover = null; paint(); } });
	// (the table re-lays itself when the window changes: the bubbles and their row go with it)
	const resize = board.resize.bind(board);
	let wasMode = null;
	board.resize = () => { resize(); place(); if (board.mode !== wasMode) { const first = wasMode === null; wasMode = board.mode; if (!first && lastTable && player) { player.push(tableFor(lastTable), [], { jump: true }); if (ctx) draw(ctx.V); } } };
	const overlay = board.renderOverlay.bind(board);
	board.renderOverlay = () => { overlay(); afterOverlay(); };
	pad = initPad({ board, stage, UI, readOnly, onMenu, mainMenu: () => ctx.toMenu(), gate: padGate });
}
/** Do Micatro's reticle and keys have the keyboard and the controller now? (Else the board's cursor, or the shell's dialogs.) */
function padGate() {
	if (!ctx || !board || !shell.isConnected) return false;
	if (document.querySelector('.sr-modal')) return false;              // (the shell's own dialogs: the end of the run)
	if (ctx.mode !== 'normal') return UI.modalOpen();                   // (a replay's keys step it; a watcher's look)
	if (UI.modalOpen()) return true;
	if (performance.now() - boardPressAt < 60) return false;   // (a press the board has just used is not handed on: its action may have ended the blind)
	return !boardKeys();
}
let boardPressAt = -1e9;
/** Are the keys on the board's cursor? (A blind in play, or a pack's bubbles being picked, unless PREV gave them to the reticle.) */
// (by the phase, not by whether a press may act now: while a chain is scored the keys stay the board's, and wait)
const boardKeys = () => { const V = ctx.V; return mine() && !!V && (V.phase === 'play' || (V.phase === 'pack' && tool === 'card' && !!cardPick)) && !padMode; };

// ---------------------------------------------------------------- Micatro's menus
function onMenu(what) {
	const v = board.view;
	if (what === 'runinfo' && v) UI.runInfo(v);
	else if (what === 'deck' && v) UI.deckView(v);
	else if (what === 'options') {
		UI.options({
			speed: player.speed, onSpeed: (s) => player.setSpeed(s),
			onNewRun: ctx.mode === 'normal' ? () => ctx.newRun() : null,
			onMainMenu: () => (ctx.mode === 'normal' ? ctx.toMenu() : (location.href = '/bubblebop/')),
		});
	}
}
function pauseMenu() { UI.pauseMenu({ readOnly: ctx.mode !== 'normal', onMenu, mainMenu: () => (ctx.mode === 'normal' ? ctx.toMenu() : (location.href = '/bubblebop/')) }); }

// ---------------------------------------------------------------- the table's presses, as Bubblebop's actions
const idx = (area, id) => (((board.view && board.view.areas && board.view.areas[area]) || []).findIndex((c) => c.id === id));
const areaOf = (id) => { for (const k of ['jokers', 'consumeables', 'shop_jokers', 'shop_vouchers', 'shop_booster', 'pack_cards']) if (idx(k, id) >= 0) return k; return null; };
function act(a) { const r = ctx.act(a); return r && r.ok ? { ok: true } : { ok: false }; }   // (the shell says why a press was refused)
function boardAction(a) {
	if (ctx.mode !== 'normal') return { ok: false };
	const V = ctx.V, joker = a.joker_targets && a.joker_targets.length ? idx('jokers', a.joker_targets[0]) : -1;
	const withJoker = (o) => (joker >= 0 ? { ...o, joker } : o);
	switch (a.type) {
		case 'select_blind': return act({ t: 'blind' });
		case 'skip_blind': return act({ t: 'pass' });
		case 'reroll_boss': return act({ t: 'boss' });
		case 'pick_page': return act({ t: 'page', i: a.index | 0 });
		case 'page_remove': { const i = ((V.cut && V.cut.cards) || []).findIndex((c) => c.id === a.id); return i < 0 ? { ok: false } : act({ t: 'cut', i }); }
		case 'cash_out': return act({ t: 'cash' });
		case 'next_round': return act({ t: 'next' });
		case 'reroll_shop': return act({ t: 'reroll' });
		case 'skip_booster': return act({ t: 'skip' });
		case 'reserve': { const i = idx('pack_cards', a.id); return i < 0 ? { ok: false } : act({ t: 'keep', i }); }
		case 'sell': {
			const k = areaOf(a.id), i = k ? idx(k, a.id) : -1;
			if (k === 'jokers') return act({ t: 'sell', i });
			if (k === 'consumeables') return act({ t: 'sellc', i });
			return { ok: false };
		}
		case 'buy': {
			const k = areaOf(a.id), i = k ? idx(k, a.id) : -1;
			if (k === 'shop_vouchers') return act({ t: 'voucher', i });
			if (k === 'shop_booster') return act({ t: 'pack', i });
			if (k !== 'shop_jokers') return { ok: false };
			if (!a.use) return act({ t: 'joker', i });
			// BUY & USE. (A card used on bubbles waits for a blind: it is not bought.)
			const c = (V.shopJokers || [])[i];
			if (c && (c.pick || c.area)) { ctx.toast(c.name + ' is used on bubbles: buy it, and use it during a blind'); return { ok: false }; }
			if (V.rev >= E.REV_BUYUSE) return act(withJoker({ t: 'joker', i, use: true }));
			// (a run begun before rules 20 buys it into a card slot, then uses it. The buy's animation is ended first: the
			// shell takes no action while one plays, and the card was only bought)
			const r = act({ t: 'joker', i }), at = ((r.ok && ctx.V.cards) || []).length - 1;
			if (at >= 0) { skip(); act(withJoker({ t: 'use', i: at })); }
			return r;
		}
		case 'use': {
			const k = areaOf(a.id), i = k ? idx(k, a.id) : -1;
			if (k !== 'consumeables' && k !== 'pack_cards') return { ok: false };
			const item = (k === 'pack_cards' ? (V.pack && V.pack.cards) : V.cards || [])[i];
			if (!item) return { ok: false };
			// (a card that changes cards is used on bubbles picked on the board: the board takes the picks, then Use)
			if (item.pick) {
				if (V.phase !== 'play' && !(k === 'pack_cards' && V.phase === 'pack')) { ctx.toast(item.name + ' is used on bubbles: use it during a blind'); return { ok: false }; }
				startPick(k === 'pack_cards' ? 'pack' : 'cards', i, item, joker); return { ok: true };
			}
			// (a mod's card used while a path is drawn acts on the path's bubbles: they are its cards in hand, as Micatro's selected cards)
			if (item.mod && k === 'consumeables' && V.phase === 'play' && path.length) { const cells = path.map((c) => c.slice()); path = []; pv = null; return act(withJoker({ t: 'use', i, cells })); }
			return act(withJoker({ t: k === 'pack_cards' ? 'take' : 'use', i }));
		}
		case 'reorder': {
			if (a.area !== 'jokers') return { ok: false };   // (the card slots keep their order)
			const before = ((board.view && board.view.areas.jokers) || []).map((c) => c.id), want = (a.ids || []).join();
			for (let i = 0; i < before.length; i++) for (let to = 0; to < before.length; to++) {
				if (i === to) continue;
				const t = before.slice(); t.splice(to, 0, t.splice(i, 1)[0]);
				if (t.join() === want) return act({ t: 'move', i, to });
			}
			return { ok: false };
		}
		default: return { ok: false };   // (the hand's own presses: there is no hand, there is the board)
	}
}

// ---------------------------------------------------------------- the board's actions
function refreshPreview() { pv = path.length && ctx.S && mine() ? E.preview(ctx.S, path) : null; }
function setPath(p) { path = p; refreshPreview(); paint(); }
function setTool(t) { tool = t; magnetA = null; path = []; pv = null; hover = null; if (t !== 'card') { cardPick = null; picks = []; } draw(ctx.V); }
function startPick(src, i, item, joker = -1) { if (board) { board.sel = null; board.refreshSelection(); board.hideTip(); } cardPick = { src, i, min: item.pick.min, max: item.pick.max, name: item.name, joker }; picks = []; padMode = false; setTool('card'); }
function usePick() {
	if (!cardPick || picks.length < cardPick.min || picks.length > cardPick.max) { sound.play('cancel'); return; }
	const a = { t: cardPick.src === 'pack' ? 'take' : 'use', i: cardPick.i, cells: picks.map((p) => p.slice()) };
	if (cardPick.joker >= 0) a.joker = cardPick.joker;
	const r = ctx.act(a);
	if (r.ok) { cardPick = null; picks = []; tool = ''; draw(ctx.V); }
}
function pop() {
	if (!path.length || !playing(ctx.V)) return;
	const p = path.slice(); path = []; pv = null;
	const r = ctx.act({ t: 'pop', path: p });
	if (!r.ok) { path = p; refreshPreview(); paint(); }
}
function pick(c) {
	const V = ctx.V;
	if (!boardLive(V) || !cellAt(V, c)) return;
	cursor = c.slice();
	if (tool === 'card') {
		const k = inPicks(c);
		if (k >= 0) picks.splice(k, 1);
		else if (picks.length >= cardPick.max) { sound.play('cancel'); ctx.toast(cardPick.name + ' takes ' + cardPick.max + (cardPick.max === 1 ? ' bubble' : ' bubbles') + ' at the most'); return; }
		else picks.push(c.slice());
		sound.play('cardSlide1', 1, 0.6); draw(V); return;
	}
	if (tool === 'bomb') { const r = ctx.act({ t: 'bomb', at: c }); if (r.ok) setTool(''); return; }
	if (tool === 'magnet') {
		if (!magnetA) { magnetA = c.slice(); sound.play('cardSlide1', 1, 0.6); paint(); return; }
		if (same(magnetA, c)) { magnetA = null; paint(); return; }
		if (!touches(magnetA, c)) { sound.play('cancel'); ctx.toast('A Magnet swaps two bubbles that touch'); return; }
		const r = ctx.act({ t: 'magnet', a: magnetA, b: c }); if (r.ok) setTool(''); return;
	}
	const at = inPath(c);
	if (at === path.length - 1 && path.length) return pop();                       // the last bubble again: pop the chain
	if (at >= 0) { sound.play('cardSlide2', 1, 0.6); return setPath(path.slice(0, at + 1)); }
	if (path.length && steps(V, path[path.length - 1], c)) {
		if (path.length >= V.chainMax) { sound.play('cancel'); ctx.toast('A chain is ' + V.chainMax + ' bubbles at the most'); return; }
		sound.play('cardSlide1', 1, 0.6); return setPath([...path, c.slice()]);
	}
	sound.play('cardSlide1', 1, 0.6); setPath([c.slice()]);
}
function dragOver(c) {
	const V = ctx.V;
	if (!drag || !playing(V) || tool || !cellAt(V, c)) return;
	const last = path[path.length - 1];
	if (same(last, c)) return;
	drag.moved = true;
	if (path.length >= 2 && same(path[path.length - 2], c)) { sound.play('cardSlide2', 1, 0.6); return setPath(path.slice(0, -1)); }
	if (inPath(c) >= 0 || !touches(last, c) || path.length >= V.chainMax) return;
	sound.play('cardSlide1', 1, 0.6); setPath([...path, c.slice()]);
}
/** The cell under a pointer. `strict` (a drag passing over): only near the bubble's middle, so a diagonal drag keeps to its line. */
function cellUnder(ev, strict = false) {
	const r = bubblesEl.getBoundingClientRect(), rows = bubblesEl.classList.contains('is-row') ? 1 : H;
	if (!r.width || !r.height) return null;
	const fx = (ev.clientX - r.left) / (r.width / W), fy = (ev.clientY - r.top) / (r.height / rows), x = Math.floor(fx), yTop = Math.floor(fy);
	if (x < 0 || x >= W || yTop < 0 || yTop >= rows) return null;
	if (strict && Math.hypot(fx - x - 0.5, fy - yTop - 0.5) > 0.35) return null;
	return [x, rows - 1 - yTop];
}
function onDown(ev) {
	const V = ctx.V;
	if (!boardLive(V) || (ev.button != null && ev.button > 0)) return;
	const c = cellUnder(ev); if (!c || !cellAt(V, c)) return;
	ev.preventDefault();
	padMode = false;
	if (tool) { pick(c); return; }
	const at = inPath(c);
	drag = { id: ev.pointerId, moved: false, onLast: at === path.length - 1 && path.length > 0 };
	if (ev.pointerType === 'mouse') { try { bubblesEl.setPointerCapture(ev.pointerId); } catch (e) { /* a synthetic event: no capture */ } }
	if (drag.onLast) return;                                    // (a tap here pops; a drag from here goes on)
	if (at >= 0) { sound.play('cardSlide2', 1, 0.6); setPath(path.slice(0, at + 1)); return; }
	if (path.length && steps(V, path[path.length - 1], c) && path.length < V.chainMax) { sound.play('cardSlide1', 1, 0.6); setPath([...path, c]); return; }
	sound.play('cardSlide1', 1, 0.6); cursor = c.slice(); setPath([c]);
}
function onMove(ev) {
	if (tool && tool !== 'card' && ev.pointerType === 'mouse') { const c = cellUnder(ev); if (!same(c, hover)) { hover = c ? c.slice() : null; paint(); } }
	if (!drag || drag.id !== ev.pointerId) return; const c = cellUnder(ev, true); if (c) dragOver(c);
}
function onUp(ev) {
	if (!drag || drag.id !== ev.pointerId) return;
	const d = drag; drag = null;
	if (d.onLast && !d.moved) pop();
}

// ---------------------------------------------------------------- drawing
/** The HUD's hand box while a chain is drawn: its poker hand, level, Chips and Mult (as Micatro's for the cards picked). */
function previewHud() {
	if (!pv || !pv.ok) return null;
	if (pv.hidden) return { name: '????', level: '?', chips: '?', mult: '?' };
	return pv.base ? { name: pv.hand, level: pv.base.level, chips: pv.base.chips, mult: pv.base.mult } : null;
}
function showPreview() { if (!board || !board.view || (player && !player.idle())) return; board.hudHand(previewHud()); board.renderHandBox(); }

/** Where the bubbles go (stage px): the hand's place on the table, from under the jokers down to the buttons' row. */
function geometry(rows) {
	const R = board.R; if (!R) return null;
	if (rows === 1) {
		const hr = (board.packHand && board.packHand.hand) || R.hand, ch = Math.min(hr.h, board.ch * 0.8, hr.w / W), cw = ch;
		const w = W * cw;
		return { x: hr.x + (hr.w - w) / 2, y: hr.y + (hr.h - ch) / 2, w, h: ch, cw, ch };
	}
	const top = R.jokers.y + R.jokers.h + (board.mode === 'portrait' ? 44 : 46), bottom = R.controls.y - 40;
	const ch = Math.max(30, Math.min((bottom - top) / H, R.hand.w / W)), cw = ch;   // (round bubbles: square cells)
	const w = W * cw, hh = H * ch;
	return { x: R.hand.x + (R.hand.w - w) / 2, y: top + (bottom - top - hh) / 2, w, h: hh, cw, ch };
}
function place() {
	if (!board || !board.R) return;
	const R = board.R;
	ctlEl.style.left = R.controls.x + 'px'; ctlEl.style.top = R.controls.y + 'px'; ctlEl.style.width = R.controls.w + 'px'; ctlEl.style.height = R.controls.h + 'px';
	const rows = bubblesEl.classList.contains('is-row') ? 1 : H, g = geometry(rows);
	if (!g) return;
	Object.assign(bubblesEl.style, { left: g.x + 'px', top: g.y + 'px', width: g.w + 'px', height: g.h + 'px' });
	bubblesEl.style.setProperty('--bw', g.cw + 'px'); bubblesEl.style.setProperty('--bh', g.ch + 'px');
	sayEl.style.left = (R.hand.x + R.hand.w / 2) + 'px'; sayEl.style.top = (g.y + g.h + 6) + 'px';
}
/** After Micatro draws an overlay: the cash-out says Bombs, and the shop's row of items is added. */
function afterOverlay() {
	if (!board || !board.view) return;
	for (const el of board.overlay.querySelectorAll('.eval-row .ev-l')) el.innerHTML = el.innerHTML.replace('Remaining Discards', 'Remaining Bombs');
	const V = ctx && ctx.V;
	if (board.view.state === 'SHOP' && V && V.shop && V.shop.length) drawShopItems(V);
}
/**
 * THE FORESIGHT PANEL (owner, 2026-12-12: "visual foresight indicator", a labelled panel): over Pokermon's Foreseen cards (Micatro
 * draws them face up above the deck: board.js scryRect), "Foresight N", N the cards Foresight shows.
 */
let fsEl = null;
/** On a phone held upright Micatro would lay the Foreseen cards over the board (board.js scryRect sits where the hand is): the
 *  table is handed to Micatro without them there, and the panel shows them as small face-up tokens instead. */
const noScry = new WeakMap();   // (one stand-in a view: the view itself is what is sent to spectators, untouched)
const tableFor = (T) => { if (!T || !board || board.mode !== 'portrait' || !T.areas || !(T.areas.scry || []).length) return T; let t = noScry.get(T); if (!t) noScry.set(T, (t = { ...T, areas: { ...T.areas, scry: [] } })); return t; };
const TOKEN_RANK = { T: '10', J: 'J', Q: 'Q', K: 'K', A: 'A' }, TOKEN_SUIT = { S: ['♠', 's'], H: ['♥', 'h'], C: ['♣', 'c'], D: ['♦', 'd'] };
function token(c) {
	const [s, r] = String(c.front || '').split('_'), su = TOKEN_SUIT[s];
	if (!su || c.center === 'm_stone') return '<i class="bb-ftok s-x">?</i>';
	return `<i class="bb-ftok s-${su[1]}">${TOKEN_RANK[r] || esc(r)}${su[0]}</i>`;
}
function drawForesight(V) {
	const T = V && V.table, n = (T && T.poke && T.poke.scry_amount) || 0, shown = (T && T.areas && T.areas.scry) || [];
	if (!fsEl) { fsEl = h('div', 'area-lbl bb-foresight'); fsEl.setAttribute('role', 'status'); stage.appendChild(fsEl); }
	fsEl.hidden = !(n > 0 && shown.length && board && board.R);
	if (fsEl.hidden) return;
	const phone = board.mode === 'portrait';
	fsEl.classList.toggle('is-chip', phone);
	fsEl.innerHTML = `<span class="bb-eye" aria-hidden="true">👁</span> Foresight <b>${n}</b>` + (phone ? `<span class="bb-ftoks">${shown.map(token).join('')}</span>` : '');
	fsEl.setAttribute('aria-label', `Foresight ${n}: the next ${shown.length === 1 ? 'card' : shown.length + ' cards'} shown above the deck`);
	if (phone) { const R = board.R; fsEl.style.left = (R.hand.x + R.hand.w / 2) + 'px'; fsEl.style.top = (R.jokers.y + R.jokers.h + 4) + 'px'; }
	else { const r = board.scryRect(); fsEl.style.left = (r.x + r.w / 2) + 'px'; fsEl.style.top = Math.max(4, r.y - 40) + 'px'; }
}
/** THE INVENTORY'S OFFERS (Bubblebop's own, beside Micatro's shop): one item for the next blind, or one to keep. */
function drawShopItems(V) {
	shopEl.innerHTML = '';
	shopEl.appendChild(h('div', 'bb-shopitems-l', 'Inventory'));
	const can = ctx.canPlay() && !board.locked;
	V.shop.forEach((o, i) => {
		const it = o.item ? itemOf(V, o.item) : null;
		const name = o.k === 'once' ? `${esc(it ? it.name : o.item)}` : o.k === 'keep' ? `${esc(it ? it.name : o.item)}` : o.k === 'hand' ? '+1 Hand' : o.k === 'level' ? 'Level up ' + esc(o.hand) : '+1 Tool';
		const sub = o.k === 'once' ? 'next blind' : o.k === 'keep' ? 'every blind' : 'next blind';
		const b = h('button', 'btn orange b-offer bb-offer' + (o.sold ? ' is-sold' : ''), `<span class="bb-oart" aria-hidden="true">${ITEM_ART[o.item] || '+'}</span><span class="bb-oname">${name}<small>${sub}</small></span><span class="money">$${o.price}</span>`);
		b.type = 'button'; b.dataset.i = i; b.dataset.pad = '';
		b.title = it ? (o.k === 'once' ? `One more ${it.name} in the next blind only. ${it.text}` : `One more ${it.name} every blind (you own ${it.own}). ${it.text}`) : '';
		b.setAttribute('aria-label', `Buy ${o.k === 'keep' ? 'a ' + (it ? it.name : o.item) + ' to keep' : (it ? it.name : o.item) + ' for the next blind'}, $${o.price}`);
		b.disabled = !can || o.sold || V.dollars < o.price;
		b.addEventListener('click', () => { sound.play('coin1'); ctx.act({ t: 'buy', i }); });
		shopEl.appendChild(b);
	});
	// (beside the shop's panel, over the deck, on a wide screen; under its packs on a phone held upright)
	const R = board.R, ov = R.overlay;
	shopEl.classList.toggle('is-col', board.mode === 'landscape');
	if (board.mode === 'landscape') Object.assign(shopEl.style, { left: (ov.w + 14) + 'px', top: '30px', width: (board.W - 16 - ov.x - ov.w - 14) + 'px', bottom: '' });
	else { const y = Math.min(120 + board.ch + 120 + board.ch + 76, ov.h - 70); Object.assign(shopEl.style, { left: '10px', top: y + 'px', width: (ov.w - 20) + 'px', bottom: '' }); }
	shopEl.style.scale = '';
	board.overlay.appendChild(shopEl);
	// (the column stops above the deck's pile, which it used to cover: higher up, and smaller if it must be)
	if (board.mode === 'landscape') {
		const room = R.deck.y - board.ch / 2 - ov.y - 12, h = shopEl.offsetHeight;
		if (30 + h > room) { const k = Math.min(1, room / h); shopEl.style.top = Math.max(0, room - h * k) + 'px'; shopEl.style.transformOrigin = 'center top'; if (k < 1) shopEl.style.scale = String(k); }
	}
}

function cardData(c) {
	if (!c) return null;
	if (c.down) return { facing: 'back' };
	return { front: c.key, center: c.center || 'c_base', ...(c.edition ? { edition: c.edition } : {}), ...(c.seal ? { seal: c.seal } : {}) };
}
/** The whole board: its bubbles (Micatro's card faces), its row of buttons, its line. */
function draw(V) {
	if (!board || !V) return;
	const live = V.phase === 'play' || (V.phase === 'pack' && V.board && V.board.some((col) => col.some(Boolean)));
	const rowOnly = V.phase === 'pack' && V.board.every((col) => col.slice(1).every((c) => !c));
	bubblesEl.classList.toggle('is-row', rowOnly);
	bubblesEl.hidden = !(live || V.phase === 'lost' || V.phase === 'won') || (V.phase === 'pack' && !V.board.some((col) => col.some(Boolean)));
	bubblesEl.classList.toggle('has-item', !!tool && tool !== 'card');
	bubblesEl.dataset.item = tool && tool !== 'card' ? tool : '';
	bubblesEl.classList.toggle('is-live', boardLive(V));
	bubblesEl.innerHTML = '';
	if (!bubblesEl.hidden) {
		for (let yTop = rowOnly ? H - 1 : 0; yTop < H; yTop++) for (let x = 0; x < W; x++) {
			const y = H - 1 - yTop, c = V.board[x][y];
			const b = h('div', 'bb-cell' + (c ? ' b-bubble' : ' is-empty'));
			b.dataset.x = x; b.dataset.y = y;
			b.style.setProperty('--ph', (-(((x * 0.53 + y * 0.29) % 1) * 3.6)).toFixed(2) + 's');   // (each bubble floats out of step with its neighbours)
			if (c) {
				b.dataset.id = c.id;
				if (fresh.has(c.id)) b.classList.add('is-new'); else if (fell.has(c.id)) b.classList.add('is-fell');
				if (c.down) { b.classList.add('is-down'); b.setAttribute('aria-label', `face-down bubble, column ${x + 1}, row ${y + 1}`); }
				else {
					b.dataset.key = c.key; if (c.enh) b.dataset.enh = c.enh; if (c.seal) b.dataset.seal = c.seal; if (c.edition) b.dataset.edition = c.edition;
					if (c.debuff) b.classList.add('is-debuff');
					const more = [c.enh && c.enh !== 'Default Base' ? c.enh : '', c.seal ? c.seal + ' Seal' : '', c.edition || ''].filter(Boolean).join(', ');
					b.setAttribute('aria-label', `${c.enh === 'Stone Card' ? 'Stone bubble' : c.rank + ' of ' + c.suit}${more ? ' (' + more + ')' : ''}, column ${x + 1}, row ${y + 1}`);
				}
				if (c.bell) { b.classList.add('is-bell'); b.setAttribute('aria-label', 'ringing ' + b.getAttribute('aria-label')); }
				b.setAttribute('role', 'img');
				b.appendChild(orb(c));
			}
			bubblesEl.appendChild(b);
		}
	}
	edAttach();
	place();
	drawForesight(V);
	drawControls(V);
	if (board.view && board.view.state === 'SHOP' && V.shop && V.shop.length && board.overlay.querySelector('.shop-panel')) drawShopItems(V);   // (its buttons live again once an animation is over)
	paint();
}
function drawControls(V) {
	ctlEl.innerHTML = '';
	const pickNow = boardLive(V) && tool === 'card' && cardPick;
	ctlEl.hidden = !(playing(V) || pickNow);
	if (ctlEl.hidden) return;
	const big = (label, cls, fn) => { const b = h('button', 'btn big ' + cls, label); b.type = 'button'; b.addEventListener('click', (e) => { e.stopPropagation(); fn(); }); return b; };
	if (pickNow) {
		const u = big(`Use<br><small>${esc(cardPick.name)}</small>`, 'blue b-usepick', usePick);
		u.disabled = picks.length < cardPick.min || picks.length > cardPick.max;
		const mid = h('div', 'sortbox bb-pickbox', `<div class="sort-l">Pick ${cardPick.min === cardPick.max ? cardPick.max : '1-' + cardPick.max}</div><div class="bb-picked">${picks.length} picked</div>`);
		ctlEl.append(u, mid, big('Cancel', 'red b-cancelpick', () => setTool('')));
		return;
	}
	const popB = big('Pop<br>Hand', 'blue b-pop', pop); popB.disabled = !(pv && pv.ok);
	// (owner, 2026-12-11: "Bomb & magnet are both items": every item is a button of the Inventory box)
	const box = h('div', 'sortbox bb-inv'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Inventory');
	// (owner, 2026-12-12: called the Inventory, not Items: the Pokermon mod has an Item type of consumable)
	box.appendChild(h('div', 'sort-l', 'Inventory'));
	const row = h('div', 'sort-b');
	for (const it of V.items || []) {
		const on = tool === it.id;
		const b = h('button', `btn ${it.id === 'bomb' ? 'red' : 'orange'} b-item b-${it.id}${on ? ' is-on' : ''}`, `<span class="bb-art" aria-hidden="true">${ITEM_ART[it.id] || '?'}</span><span class="bb-count">${it.left}</span>`);
		b.type = 'button'; b.dataset.item = it.id; b.dataset.left = it.left; b.title = it.text; b.disabled = it.left <= 0;
		b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', `${it.name}: ${it.left} left. ${it.text}`);
		b.addEventListener('click', (e) => { e.stopPropagation(); sound.play('button'); padMode = false; setTool(on ? '' : it.id); });
		row.appendChild(b);
	}
	box.appendChild(row);
	// (Undo, in the Discard button's place: the last bubble off the path, or the item put away, as the cancel key does)
	const undo = big('Undo', 'grey b-undo', () => { sound.play('cardSlide2', 1, 0.6); if (tool) setTool(''); else setPath(path.slice(0, -1)); });
	undo.disabled = !path.length && !tool;
	ctlEl.append(popB, box, undo);
}
/** Only what a path or an item changes: the bubbles' marks, the line, Pop Hand, the HUD's hand box. (No rebuild: a drag stays alive.) */
function paint() {
	const V = ctx && ctx.V; if (!V || !bubblesEl) return;
	const spare = new Set(pv && pv.ok && pv.spare ? pv.spare.map((c) => c[0] + ',' + c[1]) : []);
	const keys = boardKeys() && (ctx.usedKeys || false);
	const blast = tool === 'bomb' ? (keys ? cursor : hover) : null;
	drawLink();
	for (const b of bubblesEl.children) {
		if (!b.classList.contains('bb-cell')) continue;
		const c = [+b.dataset.x, +b.dataset.y], k = inPath(c);
		b.classList.toggle('is-path', k >= 0); b.classList.toggle('is-end', k >= 0 && k === path.length - 1);
		// (the bubbles round the path are not lit: owner, 2026-12-12, "I don't like the bubbles around the selected bubble lighting up")
		const pk = tool === 'card' ? inPicks(c) : -1; b.classList.toggle('is-pick', pk >= 0); if (pk >= 0) b.dataset.pick = pk + 1; else delete b.dataset.pick;
		b.classList.toggle('is-spare', spare.has(c[0] + ',' + c[1]));
		b.classList.toggle('is-cursor', keys && same(c, cursor));
		b.classList.toggle('is-magnet', same(magnetA, c));
		b.classList.toggle('is-blast', !!blast && Math.abs(c[0] - blast[0]) <= 1 && Math.abs(c[1] - blast[1]) <= 1);
		if (k >= 0) b.dataset.n = k + 1; else delete b.dataset.n;
	}
	sayEl.innerHTML = say(V);
	const popB = ctlEl.querySelector('.b-pop'); if (popB) popB.disabled = !(pv && pv.ok);
	const un = ctlEl.querySelector('.b-undo'); if (un) un.disabled = !path.length && !tool;
	const pk = ctlEl.querySelector('.bb-picked'); if (pk) pk.textContent = picks.length + ' picked';
	const up = ctlEl.querySelector('.b-usepick'); if (up && cardPick) up.disabled = picks.length < cardPick.min || picks.length > cardPick.max;
	showPreview();
}
/**
 * THE PATH'S LINE: the chain drawn joins its bubbles, one to the next, under them (it shows in the gaps, longest on a
 * diagonal), so a path that turns or crosses diagonally reads at a glance. One SVG in the board, in cells (square).
 */
function drawLink() {
	let svg = bubblesEl.querySelector(':scope > .bb-link');
	if (!svg) { svg = document.createElementNS(SVGNS, 'svg'); svg.setAttribute('class', 'bb-link'); svg.setAttribute('aria-hidden', 'true'); svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('preserveAspectRatio', 'none'); bubblesEl.prepend(svg); }
	const pts = bubblesEl.classList.contains('is-row') || tool ? [] : path.map((c) => `${c[0] + 0.5},${H - 1 - c[1] + 0.5}`);
	svg.innerHTML = pts.length < 2 ? '' : `<polyline class="bb-link-o" points="${pts.join(' ')}"/><polyline class="bb-link-i" points="${pts.join(' ')}"/>`;
	svg.dataset.n = pts.length < 2 ? 0 : pts.length;
}
const SVGNS = 'http://www.w3.org/2000/svg';
function say(V) {
	if (tool === 'card' && cardPick) return `${esc(cardPick.name)}: pick ${cardPick.min === cardPick.max ? cardPick.max : '1 to ' + cardPick.max} ${cardPick.max === 1 ? 'bubble' : 'bubbles'}`;
	if (V.phase !== 'play' || !mine()) return '';
	if (tool === 'bomb') return 'Bomb: pick a bubble. It and the 8 around it are gone for this blind';
	if (tool === 'magnet') return magnetA ? 'Magnet: now a bubble that touches it' : 'Magnet: pick two bubbles that touch, to swap them';
	const bell = !!V.bell && !path.some((c) => same(c, V.bell));   // (Cerulean Bell: the chain has not reached the ringing bubble)
	if (bell && path.length) return 'The chain must include the ringing bubble';
	if (pv && pv.ok && pv.n > 5) return pv.whole ? `All ${pv.n} score (Splash)` : `The best 5 of ${pv.n} score`;
	if (!path.length) return (ctx.usedKeys && !padMode ? `${keyLabel('prev')} jokers · ` : '') + `Draw a path of 1 to ${V.chainMax} bubbles${bell ? ' through the ringing one' : ''}`;
	return '';
}

// ---------------------------------------------------------------- the shell's calls
export function render(V) {
	if (!board || !V) return;
	if (!(V.phase === 'play' || (V.phase === 'pack' && tool === 'card' && cardPick))) { path = []; pv = null; if (tool) tool = ''; magnetA = null; drag = null; cardPick = null; picks = []; }
	picks = picks.filter((c) => cellAt(V, c)); path = path.filter((c) => cellAt(V, c));
	if (V.phase === 'play') refreshPreview();
	const T = V.table;
	if (T && T !== lastTable) {
		lastTable = T;
		const evs = pendingUi; pendingUi = null;
		if (evs && evs.length && board.view) player.push(tableFor(T), evs.filter(keepEvent));
		else player.push(tableFor(T), [], { jump: true });
	}
	draw(V);
}
/** Which of Micatro's events play on this table: not its hand's (there is none: the board is drawn apart). */
const keepEvent = (e) => !(e.type === 'move' && (e.to === 'hand' || e.to === 'bb_board' || e.to === 'deck' || ((e.to === 'scry' || e.from === 'scry') && board.mode === 'portrait'))) && e.type !== 'highlight' && e.type !== 'shuffle';
/** A card rises from its bubble into the play row (Micatro's played hand): its sprite begins where the bubble was. */
function onEvent(ev) {
	if (pad) try { pad.onGameEvent(ev); } catch (e) { /* rumble only */ }
	if (ev.type !== 'move' || ev.to !== 'play' || board.sprites.has(ev.card)) return;
	const from = popFrom.get(ev.card); if (!from) return;
	board.data.set(ev.card, from.d);
	const s = board.spawn(ev.card, 'play', true);
	s.place(from.x, from.y, 0, from.s * 0.55);   // (it comes out of the bubble's burst: smaller than the bubble, growing as it rises)
}
export function shown(prev, V, how, c, a, r) {
	pendingUi = how === 'act' && r && r.ui ? r.ui : null;
	if (!prev || prev.n === V.n) return;
	// where each bubble was (stage px), for the cards that rise from the board into the play row
	popFrom = new Map();
	if (board && board.R && prev.board) {
		const sr = stage.getBoundingClientRect(), k = board.scale || 1;
		for (const el of bubblesEl.querySelectorAll('.b-bubble')) {
			const id = +el.dataset.id, x = +el.dataset.x, y = +el.dataset.y, card = prev.board[x] && prev.board[x][y];
			if (!card || card.down) continue;
			const r0 = el.getBoundingClientRect();
			popFrom.set(id, { x: (r0.left - sr.left + r0.width / 2) / k, y: (r0.top - sr.top + r0.height / 2) / k, s: (r0.height / k) / board.ch, d: { id, ...cardData(card) } });
		}
	}
	path = []; pv = null;
	// what dropped in, and what fell (by the cards' ids), for a moment's animation
	const before = new Map(); if (prev.board) prev.board.forEach((col) => col.forEach((cc, y) => { if (cc) before.set(cc.id, y); }));
	fresh = new Set(); fell = new Set();
	if (V.board && V.phase === 'play') V.board.forEach((col) => col.forEach((cc, y) => { if (!cc) return; if (!before.has(cc.id)) fresh.add(cc.id); else if (before.get(cc.id) !== y) fell.add(cc.id); }));
	clearTimeout(fxTimer); fxTimer = setTimeout(() => { fresh = new Set(); fell = new Set(); }, 500);
	if (a && (a.t === 'pop' || a.t === 'bomb') && prev.board) burstAll(a.t === 'pop' ? a.path : around(a.at), prev);
	if (a && a.t === 'bomb') sound.play('explosion1', 1, 0.5);
	else if (a && a.t === 'magnet') sound.play('whoosh1', 1, 0.6);
}
const around = (c) => { const o = []; if (!c) return o; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) o.push([c[0] + dx, c[1] + dy]); return o; };
/** THE BUBBLES THAT WENT burst where they were: a flash, a ring and a spray of drops, in each one's colour (css .bb-burst). */
function burstAll(cells, prev) {
	if (!board || !stage || !cells || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
	const sr = stage.getBoundingClientRect(), k = board.scale || 1;
	for (const c of cells) {
		const card = prev.board[c[0]] && prev.board[c[0]][c[1]], el = card && bubblesEl.querySelector(`.bb-cell[data-x="${c[0]}"][data-y="${c[1]}"] .bb-orb`);
		if (!el) continue;
		const r = el.getBoundingClientRect(), s = (SUIT[card.suit] || [0, 'x'])[1], d = r.height / k;
		const fx = h('div', 'bb-burst s-' + (card.down || card.enh === 'Stone Card' ? 'x' : s));
		fx.style.setProperty('--d', d + 'px'); fx.style.left = (r.left - sr.left + r.width / 2) / k + 'px'; fx.style.top = (r.top - sr.top + r.height / 2) / k + 'px';
		let html = '<i class="bb-ring"></i>';
		for (let i = 0; i < 9; i++) html += `<i class="bb-drop" style="--a:${(i * 40 + (c[0] * 17 + c[1] * 29) % 40)}deg;--r:${(0.85 + ((i * 7 + c[0]) % 5) * 0.12).toFixed(2)}"></i>`;
		fx.innerHTML = html; stage.appendChild(fx);
		setTimeout(() => fx.remove(), 800);
	}
}
/** A refusal, said as Micatro says one (its red toast, its sound). */
export function toast(msg) { if (!board) return; sound.play('cancel'); board.toast(String(msg)); }
export const busy = () => !!player && !player.idle();
export function skip() { if (!player || player.idle()) return; player.flush(tableFor(lastTable)); if (ctx) draw(ctx.V); }
/** A key or a controller's button on the table in a run of one's own: the board's cursor, or (outside it) Micatro's reticle. */
export function action(a, info) {
	const V = ctx.V;
	if (boardKeys() || (a === 'prev' && padMode && V.phase === 'play')) boardPressAt = performance.now();
	if (!boardLive(V)) {
		// (Micatro's reticle has every key here: ui/pad.js. The shell's own focus ring is not used on the table.)
		return true;
	}
	if (a === 'prev' && !info.repeat) {
		padMode = !padMode; sound.play('button'); paint();
		// (the reticle lands on your first joker, else your first card)
		// (the reticle first catches up on the table, which changed while the board had the keys: else its first press only re-homes it)
		if (padMode && pad) { pad.ensure(); const id = board.areas.jokers[0] != null ? board.areas.jokers[0] : board.areas.consumeables[0]; if (id != null) pad.focusCard(id); }
		return true;
	}
	if (padMode) return true;
	// (opened a moment later: the same press must not reach Micatro's reticle too, which would close it at once)
	if (a === 'menu' && !info.repeat) { setTimeout(pauseMenu, 0); return true; }
	const move = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }[a];
	if (move) { cursor = [Math.max(0, Math.min(W - 1, cursor[0] + move[0])), Math.max(0, Math.min(H - 1, cursor[1] + move[1]))]; paint(); return true; }
	if (info.repeat) return true;
	if (a === 'confirm') { if (cellAt(V, cursor)) pick(cursor); else sound.play('cancel'); return true; }
	if (a === 'cancel') { if (tool) { setTool(''); return true; } if (path.length) { sound.play('cardSlide2', 1, 0.6); setPath(path.slice(0, -1)); } return true; }
	if (a === 'secondary') { if (tool === 'card') usePick(); else if (path.length) pop(); else sound.play('cancel'); return true; }
	if (a === 'context' && tool === 'card') return true;
	if (a === 'context') {
		const have = (V.items || []).filter((i) => i.left > 0).map((i) => i.id), at = have.indexOf(tool);
		if (!have.length) { sound.play('cancel'); ctx.toast('No items left this blind'); } else setTool(at < 0 ? have[0] : at + 1 < have.length ? have[at + 1] : '');
		return true;
	}
	return true;
}
/** (tests) the table's own state, and the centre of a cell on the screen. */
export const testHook = {
	get path() { return path.map((c) => c.slice()); }, get cursor() { return cursor.slice(); }, get tool() { return tool; }, get preview() { return pv; },
	get picks() { return picks.map((c) => c.slice()); }, get cardPick() { return cardPick ? { ...cardPick } : null; }, get padMode() { return padMode; },
	get board() { return board; }, get player() { return player; },
	pick: (c) => pick(c), pop: () => pop(), setTool: (t) => setTool(t), setPath: (p) => setPath(p.map((c) => c.slice())),
	cellXY: (x, y) => { const r = bubblesEl.getBoundingClientRect(), rows = bubblesEl.classList.contains('is-row') ? 1 : H; return [r.left + (x + 0.5) * r.width / W, r.top + (rows - 1 - y + 0.5) * r.height / rows]; },
	/** (tests) the stage-px centre of a table sprite by its card id */
	spriteXY: (id) => { const s = board.sprites.get(id); if (!s) return null; const q = s.el.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; },
};
