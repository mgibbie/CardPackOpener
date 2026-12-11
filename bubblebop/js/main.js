// Bubblebop — the page: the board of bubbles on the shared run-game shell (site/solorun.js: the menu, the save, the
// stars, the live broadcast as 'publish-bubblebop' with its bet report, the watch page, the replay viewer). The rules
// are engine.js (a Micatro run played on a board), through solo.js. Plans/BUBBLEBOP_PLAN.md.
//
// DRAWING A PATH, three ways, and a chain is never played by accident:
//   touch / mouse   drag across bubbles (a bubble is taken when the finger is within 70% of its cell, so a diagonal drag
//                   does not clip the ones beside it); dragging back onto the bubble before takes the last one off.
//                   Lifting the finger keeps the path and shows its poker hand. Tapping bubbles one at a time builds the
//                   same path. POP plays it; so does a tap on the path's last bubble.
//   keys / a pad    the arrows move a cursor over the board; confirm takes the bubble under it (when it touches the end
//                   of the path, else it starts a new path there); cancel takes the last one off; secondary (X on a pad,
//                   C on the keys) pops the chain; context (Y, V) switches tool: off, Magnet, Bomb.
//   tools           Magnet: pick two touching bubbles. Bomb: pick a bubble; it and its 8 neighbours go.
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same board from the engine's view, read-only
import * as E from './solo.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';
import * as Prefs from './prefs.js';
import './modsource.js';   // (Micatro's mods, handed to the engine: the server never loads this file)

const W = E.W, H = E.H;
let ctx = null;
const el = {};
let path = [];                 // the chain being drawn: [[x, y], ...]
let cursor = [3, 3];           // the cell the keys are on
let tool = '';                 // '' | 'magnet' | 'bomb'
let magnetA = null;            // the Magnet's first bubble
let drag = null;               // a pointer drawing a path: { id, moved, startedOnLast }
// PICKING BUBBLES FOR A CARD (a tarot that changes cards): tool is 'card', cardPick says which card and how many bubbles
// it takes, picks are the cells in the order picked. Any bubbles may be picked: they need not touch.
// THE INVENTORY (owner, 2026-12-11): a row of slots under the board, one for each item, with its picture and how many
// are left this blind. Picking a slot makes the cursor that item (tool is the item's id) until it is used or put away.
// The items, their stock and how many bubbles each takes are the engine's (ITEMS, the view's `items`): a new item needs
// only its picture here, and its line in useItem below if it does more than act on the bubbles picked.
const ITEM_ART = { bomb: '💣', magnet: '🧲' };
const itemOf = (V, id) => ((V && V.items) || []).find((i) => i.id === id) || null;
let hover = null;              // the bubble under the mouse (an item shows where it would land)
let cardPick = null;           // { src: 'cards' (yours) | 'pack' (the open pack), i, min, max, name }
let picks = [];
let fresh = new Set(), fell = new Set(), fxTimer = null;   // bubbles that just dropped in / just fell (their ids)
let pv = null;                 // what the path would be (engine preview): { ok, hand, base, ring, ... }

const SUIT = { Spades: ['♠', 's'], Hearts: ['♥', 'h'], Clubs: ['♣', 'c'], Diamonds: ['♦', 'd'] };
const RANK = { Ace: 'A', King: 'K', Queen: 'Q', Jack: 'J' };
const rankOf = (c) => RANK[c.rank] || String(c.rank);
const same = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
const touches = (a, b) => !same(a, b) && Math.abs(a[0] - b[0]) <= 1 && Math.abs(a[1] - b[1]) <= 1;
/**
 * May the path go on from its last bubble to `c`? To a bubble that touches it; or, with Shortcut held (V.jump), once in
 * a path, to the bubble 2 away in a straight line, over a bubble that is not in the path. (A jump is made by a tap, a
 * click or the keys: a drag would take the bubble in between.)
 */
function steps(V, last, c) {
	if (touches(last, c)) return true;
	if (!V.jump || path.some((q, i) => i && !touches(path[i - 1], q))) return false;
	const dx = c[0] - last[0], dy = c[1] - last[1];
	if (!((Math.abs(dx) === 2 || dx === 0) && (Math.abs(dy) === 2 || dy === 0) && (dx || dy))) return false;
	const mid = [last[0] + dx / 2, last[1] + dy / 2];
	return !!cellAt(V, mid) && inPath(mid) < 0;
}
/** What a bubble carries besides its card: [short tag, words] of its enhancement; its seal; its edition. */
const ENH = { Bonus: ['+30', 'Bonus'], Mult: ['+4', 'Mult'], 'Wild Card': ['Wild', 'Wild'], 'Glass Card': ['Glass', 'Glass'], 'Steel Card': ['Steel', 'Steel'], 'Stone Card': ['Stone', 'Stone'], 'Gold Card': ['Gold', 'Gold'], 'Lucky Card': ['Lucky', 'Lucky'] };
const inPath = (c) => path.findIndex((p) => same(p, c));
const playing = (V) => ctx.mode === 'normal' && V.phase === 'play' && ctx.canPlay();
/** May the board be touched now? During a blind; and in an open pack while bubbles are picked for one of its cards. */
const boardLive = (V) => playing(V) || (ctx.mode === 'normal' && V.phase === 'pack' && tool === 'card' && ctx.canPlay());
const inPicks = (c) => picks.findIndex((p) => same(p, c));
const cellAt = (V, c) => (c[0] >= 0 && c[0] < W && c[1] >= 0 && c[1] < H ? V.board[c[0]][c[1]] : null);

function build(table, c) {
	ctx = c;
	table.classList.add('bb-table');
	el.left = h('div', 'bb-side bb-left'); el.mid = h('div', 'bb-mid'); el.right = h('div', 'bb-side bb-right');
	table.append(el.left, el.mid, el.right);
	path = []; tool = ''; magnetA = null; drag = null; pv = null; cursor = [3, 3];
}
function refreshPreview() { pv = path.length && ctx.S && ctx.mode === 'normal' ? E.preview(ctx.S, path) : null; }
function setPath(p) { path = p; refreshPreview(); paint(); }
function setTool(t) { tool = t; magnetA = null; path = []; pv = null; hover = null; if (t !== 'card') { cardPick = null; picks = []; } ctx.render(); }
/** Begin picking bubbles for a card: yours (`src` 'cards') or one of the open pack's ('pack'). */
function startPick(src, i, item) { cardPick = { src, i, min: item.pick.min, max: item.pick.max, name: item.name }; picks = []; setTool('card'); }
function usePick() {
	if (!cardPick || picks.length < cardPick.min || picks.length > cardPick.max) { sfx.error(); return; }
	const r = ctx.act({ t: cardPick.src === 'pack' ? 'take' : 'use', i: cardPick.i, cells: picks.map((p) => p.slice()) });
	if (r.ok) { cardPick = null; picks = []; tool = ''; ctx.render(); }
}

// ---------------------------------------------------------------- playing
function pop() {
	if (!path.length || !playing(ctx.V)) return;
	const p = path.slice(); path = []; pv = null;
	const r = ctx.act({ t: 'pop', path: p });
	if (!r.ok) { path = p; refreshPreview(); ctx.render(); }
}
/** A bubble was picked (a tap, a click, or confirm on the cursor). */
function pick(c) {
	const V = ctx.V;
	if (!boardLive(V) || !cellAt(V, c)) return;
	cursor = c.slice();
	if (tool === 'card') {
		const k = inPicks(c);
		if (k >= 0) picks.splice(k, 1);
		else if (picks.length >= cardPick.max) { sfx.error(); ctx.toast(cardPick.name + ' takes ' + cardPick.max + (cardPick.max === 1 ? ' bubble' : ' bubbles') + ' at the most'); return; }
		else picks.push(c.slice());
		sfx.select(); ctx.render(); return;
	}
	if (tool === 'bomb') { const r = ctx.act({ t: 'bomb', at: c }); if (r.ok) setTool(''); return; }
	if (tool === 'magnet') {
		if (!magnetA) { magnetA = c.slice(); sfx.select(); paint(); return; }
		if (same(magnetA, c)) { magnetA = null; paint(); return; }
		if (!touches(magnetA, c)) { sfx.error(); ctx.toast('A Magnet swaps two bubbles that touch'); return; }
		const r = ctx.act({ t: 'magnet', a: magnetA, b: c }); if (r.ok) setTool(''); return;
	}
	const at = inPath(c);
	if (at === path.length - 1 && path.length) return pop();                       // the last bubble again: pop the chain
	if (at >= 0) { sfx.select(); return setPath(path.slice(0, at + 1)); }           // an earlier one: back to it
	if (path.length && steps(V, path[path.length - 1], c)) {
		if (path.length >= V.chainMax) { sfx.error(); ctx.toast('A chain is ' + V.chainMax + ' bubbles at the most'); return; }
		sfx.select(); return setPath([...path, c.slice()]);
	}
	sfx.select(); setPath([c.slice()]);                                              // somewhere else: a new path
}
/** A drag moved onto cell `c`. */
function dragOver(c) {
	const V = ctx.V;
	if (!drag || !playing(V) || tool || !cellAt(V, c)) return;
	const last = path[path.length - 1];
	if (same(last, c)) return;
	drag.moved = true;
	if (path.length >= 2 && same(path[path.length - 2], c)) { sfx.select(); return setPath(path.slice(0, -1)); }   // back onto the one before: undo
	if (inPath(c) >= 0 || !touches(last, c) || path.length >= V.chainMax) return;
	sfx.select(); setPath([...path, c.slice()]);
}
/**
 * The cell under a pointer. `strict` (a drag passing over): only within a circle of 70% of the cell's size round its
 * centre, so a diagonal drag does not take the bubbles beside its line. A press or a tap takes the whole cell.
 */
function cellUnder(ev, strict = false) {
	const b = el.board; if (!b) return null;
	const r = b.getBoundingClientRect(), cs = r.width / W;
	const fx = (ev.clientX - r.left) / cs, fy = (ev.clientY - r.top) / cs, x = Math.floor(fx), yTop = Math.floor(fy);
	// (rows: the 7 of a blind's board; 1 when an open pack shows only the row it dealt)
	const rows = b.classList.contains('is-row') ? 1 : H;
	if (x < 0 || x >= W || yTop < 0 || yTop >= rows) return null;
	if (strict && Math.hypot(fx - x - 0.5, fy - yTop - 0.5) > 0.35) return null;
	return [x, rows - 1 - yTop];
}
function onDown(ev) {
	const V = ctx.V;
	if (!boardLive(V) || (ev.button != null && ev.button > 0)) return;
	const c = cellUnder(ev); if (!c || !cellAt(V, c)) return;
	ev.preventDefault();
	if (tool) { pick(c); return; }
	const at = inPath(c);
	drag = { id: ev.pointerId, moved: false, onLast: at === path.length - 1 && path.length > 0 };
	// (a mouse drag is held when it leaves the board. A finger is not: its events already stay with the bubble it went down on,
	// and a board that has held a finger swallows the tap that comes straight after, on Pop: bubblebop_ui_test.)
	if (ev.pointerType === 'mouse') { try { el.board.setPointerCapture(ev.pointerId); } catch (e) { /* a synthetic event: no capture */ } }
	if (drag.onLast) return;                                    // (a tap here pops; a drag from here goes on)
	if (at >= 0) { sfx.select(); setPath(path.slice(0, at + 1)); return; }
	if (path.length && steps(V, path[path.length - 1], c) && path.length < V.chainMax) { sfx.select(); setPath([...path, c]); return; }
	sfx.select(); cursor = c.slice(); setPath([c]);
}
function onMove(ev) {
	// (an item in hand follows the mouse: the Bomb shows the 3 x 3 it would clear)
	if (tool && tool !== 'card' && ev.pointerType === 'mouse') { const c = cellUnder(ev); if (!same(c, hover)) { hover = c ? c.slice() : null; paint(); } }
	if (!drag || drag.id !== ev.pointerId) return; const c = cellUnder(ev, true); if (c) dragOver(c);
}
function onUp(ev) {
	if (!drag || drag.id !== ev.pointerId) return;
	const d = drag; drag = null;
	if (d.onLast && !d.moved) pop();
}

/**
 * The buttons under the board answer a finger on its release, not on the browser's click: a tap that comes soon after a
 * drag across the board reaches the button as a press and a release, but Chrome makes no click of it (bubblebop_ui_test,
 * "Pop plays the chain"). The click that does come for an ordinary tap is then let pass unheard, WHEREVER it lands: the
 * press may have redrawn the page (a tarot used from a pack closes the pack and shows the shop), and the browser's click
 * comes a moment later at the same spot, on whatever is there now (or does not come at all). It once pressed the shop's "Next blind" that way
 * (bubblebop_shop_ui_test, "the pack moves on"). One click is swallowed, for under half a second.
 */
let fingerAt = 0;                // when a finger last pressed a button and its own click is still to come
let fingerSynth = false, fingerXY = [0, 0];         // (the click this page makes itself, to answer the press)
document.addEventListener('click', (ev) => {
	if (fingerSynth || !fingerAt) return;
	// (only the press's own click: soon after it, and at the spot the finger was. The browser may send none at all, when the
	// button pressed is gone from the page by then; a tap on another button meanwhile is that button's, and is let through.)
	const mine = performance.now() - fingerAt <= 450 && Math.abs(ev.clientX - fingerXY[0]) <= 24 && Math.abs(ev.clientY - fingerXY[1]) <= 24; fingerAt = 0;
	if (mine) { ev.stopPropagation(); ev.preventDefault(); }
}, true);
function fingerPress(box) {
	let down = null;
	box.addEventListener('pointerdown', (ev) => { down = ev.pointerType === 'touch' ? { id: ev.pointerId, b: ev.target.closest('button') } : null; });
	box.addEventListener('pointerup', (ev) => {
		const d = down; down = null;
		if (!d || d.id !== ev.pointerId || !d.b || d.b.disabled) return;
		const r = d.b.getBoundingClientRect();
		if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) return;   // (the finger slid off it)
		fingerAt = performance.now(); fingerXY = [ev.clientX, ev.clientY]; fingerSynth = true; try { d.b.click(); } finally { fingerSynth = false; }
	});
	box.addEventListener('pointercancel', () => { down = null; });
}

// ---------------------------------------------------------------- drawing
function say(V) {
	if (tool === 'card' && cardPick) return `<b class="bb-hand">${esc(cardPick.name)}</b> pick ${cardPick.min === cardPick.max ? cardPick.max : '1 to ' + cardPick.max} ${cardPick.max === 1 ? 'bubble' : 'bubbles'} <span class="bal-muted">· ${picks.length} picked</span>`;
	if (V.phase !== 'play') return '';
	if (tool === 'bomb') return 'Bomb: pick a bubble. It and the 8 around it are gone for this blind.';
	if (tool === 'magnet') return magnetA ? 'Magnet: now a bubble that touches it.' : 'Magnet: pick two bubbles that touch, to swap them.';
	if (pv && pv.ok && pv.hidden) return `<b class="bb-hand">?????</b> <span class="bal-muted">a face-down bubble: the hand shows when it pops</span>`;
	const extra = pv && pv.ok && pv.n > 5 ? ` <span class="bal-muted">· ${pv.whole ? 'all ' + pv.n + ' score (Splash)' : 'best 5 of ' + pv.n}</span>` : '';
	if (pv && pv.ok) return `<b class="bb-hand">${esc(pv.hand)}</b>${extra} <span class="bal-t-blue">${pv.base ? pv.base.chips : ''}</span> x <span class="bal-t-red">${pv.base ? pv.base.mult : ''}</span> <span class="bal-muted">+ the bubbles' chips${pv.ring.length ? ' · ' + pv.ring.length + ' around it' : ''}</span>`;
	if (V.last) return `${esc(V.last.hand)}: <span class="bal-t-attn">+${E.fmt(V.last.total)}</span>`;
	return ctx.mode === 'normal' ? 'Draw a path of 1 to ' + V.chainMax + ' bubbles that touch.' : '';
}
/** Only what a path or a tool changes: the bubbles' marks and the line above the board. (No rebuild: a drag stays alive.) */
function paint() {
	const V = ctx.V; if (!el.board || !V) return;
	const ring = new Set(pv && pv.ok ? pv.ring.map((c) => c[0] + ',' + c[1]) : []);
	const spare = new Set(pv && pv.ok && pv.spare ? pv.spare.map((c) => c[0] + ',' + c[1]) : []);
	const blast = tool === 'bomb' ? (ctx.usedKeys ? cursor : hover) : null;
	for (const b of el.board.children) {
		const c = [+b.dataset.x, +b.dataset.y], k = inPath(c);
		b.classList.toggle('is-path', k >= 0); b.classList.toggle('is-end', k >= 0 && k === path.length - 1);
		b.classList.toggle('is-ring', ring.has(c[0] + ',' + c[1]));
		const pk = tool === 'card' ? inPicks(c) : -1; b.classList.toggle('is-pick', pk >= 0); if (pk >= 0) b.dataset.pick = pk + 1; else delete b.dataset.pick;
		b.classList.toggle('is-spare', spare.has(c[0] + ',' + c[1]));   // (in a chain longer than 5: not one of its best 5)
		b.classList.toggle('is-cursor', !!ctx.usedKeys && playing(V) && same(c, cursor));
		b.classList.toggle('is-magnet', same(magnetA, c));
		b.classList.toggle('is-blast', !!blast && Math.abs(c[0] - blast[0]) <= 1 && Math.abs(c[1] - blast[1]) <= 1);
		if (k >= 0) b.dataset.n = k + 1; else delete b.dataset.n;
	}
	if (el.say) el.say.innerHTML = say(V);
	if (el.pop) { el.pop.disabled = !(pv && pv.ok); el.pop.innerHTML = pv && pv.ok ? `Pop <span class="bb-pophand">${pv.hidden ? '?????' : esc(pv.hand)}</span> <span class="bal-key">${keyLabel('secondary')}</span>` : `Pop <span class="bal-key">${keyLabel('secondary')}</span>`; }
	if (el.undo) el.undo.disabled = !path.length && !tool;
}
const stat = (label, id, value, cls = '') => `<div class="sr-stat"><span>${label}</span><b class="${cls}" id="${id}">${value}</b></div>`;
function render(V) {
	const play = V.phase === 'play', can = ctx.canPlay(), mine = ctx.mode === 'normal';
	if (!play && !(V.phase === 'pack' && tool === 'card' && cardPick)) { path = []; pv = null; tool = ''; magnetA = null; drag = null; cardPick = null; picks = []; }
	picks = picks.filter((c) => cellAt(V, c));
	path = path.filter((c) => cellAt(V, c)); if (play) refreshPreview();

	// ---- left: the blind, the score, what is left
	el.left.innerHTML = '';
	const target = V.blind.chips || 0;
	el.left.appendChild(h('div', 'bal-panel', `<div class="bb-blind ${V.blind.boss ? 'is-boss' : ''}" id="bb-blind">${esc(V.blind.name || 'Next blind')}</div>${V.page ? `<div class="bb-pagenote" id="bb-page"><b>${esc(V.page.name)}</b> ${V.page.lines.map(esc).join(' · ')}</div>` : ''}
		${stat('Ante', 'bb-ante', `${V.ante}<span class="bal-muted">/${V.antes}</span>`)}
		${stat('Target', 'bb-target', target ? E.fmt(target) : '—', 'bal-t-attn')}
		${stat('Score', 'bb-score', E.fmt(V.score))}
		<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${target ? Math.min(100, (100 * V.score) / target) : 0}%"></div></div>`));
	el.left.appendChild(h('div', 'bal-panel', `${stat('Hands', 'bb-hands', V.hands, 'bal-t-blue')}${stat('Money', 'bb-money', '$' + V.dollars, 'bal-t-money')}
		${stat('On the board', 'bb-count', V.board.flat().filter(Boolean).length)}${stat('Draw pile', 'bb-deck', V.deck)}${stat('Popped', 'bb-gone', V.discard)}`));

	// ---- the middle
	el.mid.innerHTML = ''; el.board = null; el.say = null; el.pop = null; el.undo = null;
	// ---- your jokers: a strip of their names. Any of them (or Q / L) opens the dialog that reads, sells and moves them.
	{
		const strip = h('div', 'bb-jokers'), js = V.jokers || [];
		const cs = V.cards || [];
		const open = btn(`Jokers <span class="bal-muted">${js.length}/${V.jokerSlots || 5}</span>${cs.length ? ` · Cards <span class="bal-muted">${cs.length}/${V.cardSlots || 2}</span>` : ''} <span class="bal-key">${keyLabel('prev')}</span>`, 'bal-grey b-jokers', () => jokersDialog());
		delete open.dataset.f;   // (not a stop of the focus ring: the keys and a pad open it with their own button)
		strip.appendChild(open);
		js.forEach((j, i) => { const b = h('button', 'bb-joker b-myjoker r' + j.rarity + (j.debuff ? ' is-debuff' : ''), esc(j.name)); b.type = 'button'; b.dataset.i = i; b.title = j.text; b.addEventListener('click', () => jokersDialog(i)); strip.appendChild(b); });
		cs.forEach((c, i) => { const b = h('button', 'bb-joker b-mycard is-card', esc(c.name)); b.type = 'button'; b.dataset.i = i; b.title = c.text; b.addEventListener('click', () => jokersDialog(0)); strip.appendChild(b); });
		el.mid.appendChild(strip);
	}
	if (V.phase === 'blind') {
		const p = h('div', 'bal-panel bb-card');
		p.appendChild(h('div', 'bal-h3', `Ante ${V.ante} of ${V.antes}`));
		p.appendChild(h('div', 'bb-blind ' + (V.blind.boss ? 'is-boss' : ''), esc(V.blind.name || 'Blind')));
		p.appendChild(h('p', 'bal-muted', `A fresh board of ${W * H} bubbles from your 52 cards. What you pop or bomb is gone until the next blind.`));
		if (can) p.appendChild(btn('Play this blind', 'bal-blue b-blind', () => ctx.act({ t: 'blind' })));
		if (V.tag) {
			p.appendChild(h('p', 'bb-tagnote', `Or skip it for the <b>${esc(V.tag.name)}</b>: <span class="bal-muted">${esc(V.tag.text)}</span>`));
			if (can) p.appendChild(btn('Skip this blind', 'bal-grey b-pass', () => ctx.act({ t: 'pass' })));
		}
		if ((V.tags || []).length) p.appendChild(h('p', 'bal-muted bb-tagsheld', 'Tags held: ' + V.tags.map((t) => `<span class="bb-set bb-tset" title="${esc(t.text)}">${esc(t.name)}</span>`).join(' ')));
		if (V.boss && V.boss.name && !V.blind.boss) p.appendChild(h('p', 'bal-muted bb-bossnote', `Boss of this ante: <b>${esc(V.boss.name)}</b>`));
		if (can && V.boss && V.boss.reroll != null) { const r = btn(`Reroll the boss <span class="bb-price">$${V.boss.reroll}</span>`, 'bal-red b-bossreroll', () => ctx.act({ t: 'boss' })); r.dataset.sfx = 'coin'; if (V.dollars < V.boss.reroll) r.disabled = true; p.appendChild(r); }
		el.mid.appendChild(p);
	} else if (V.phase === 'pages') {
		const p = h('div', 'bal-panel bb-card bb-shop bb-pages');
		p.appendChild(h('div', 'bal-h3', 'Pick a Page'));
		p.appendChild(h('p', 'bal-muted', 'One of these is in force for this blind.'));
		(V.pages || []).forEach((g, i) => {
			const b = h('button', 'bb-offer b-page t' + g.tier, `<span><b>${esc(g.name)}</b>${g.lines.map((l) => `<small>${esc(l)}</small>`).join('')}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i;
			if (!can) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'page', i }));
			p.appendChild(b);
		});
		el.mid.appendChild(p);
	} else if (V.phase === 'cut') {
		const p = h('div', 'bal-panel bb-card bb-cut'), k = V.cut || { n: 0, cards: [] };
		p.appendChild(h('div', 'bal-h3', 'Your prize: remove a card'));
		p.appendChild(h('p', 'bal-muted', `Pick ${k.n === 1 ? 'a card' : k.n + ' cards'} of your deck to remove for good.`));
		const grid = h('div', 'bb-cutgrid');
		k.cards.forEach((c, i) => {
			const [glyph, s] = SUIT[c.suit] || ['?', 'x'], stone = c.enh === 'Stone Card';
			const b = h('button', 'bb-cutcard b-cut s-' + s, stone ? 'Stone' : `${rankOf(c)}${glyph}`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.setAttribute('aria-label', stone ? 'Stone card' : `${c.rank} of ${c.suit}`);
			if (!can) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'cut', i }));
			grid.appendChild(b);
		});
		p.appendChild(grid); el.mid.appendChild(p);
	} else if (V.phase === 'eval') {
		const p = h('div', 'bal-panel bb-card');
		p.appendChild(h('div', 'bal-h3', esc(V.blind.name) + ' beaten'));
		p.appendChild(h('p', '', `<span class="bal-t-attn">${E.fmt(V.score)}</span> of ${E.fmt(target)}${V.last ? ` · the last chain was a ${esc(V.last.hand)}` : ''}`));
		if (can) p.appendChild(btn('Cash out', 'bal-gold b-cash', () => ctx.act({ t: 'cash' })));
		el.mid.appendChild(p);
	} else if (V.phase === 'pack') {
		const p = h('div', 'bal-panel bb-card bb-shop bb-pack'), k = V.pack || { cards: [], picks: 0 }, room = (V.jokers || []).length < (V.jokerSlots || 5);
		p.appendChild(h('div', 'bal-h3', 'Booster pack'));
		p.appendChild(h('p', 'bal-muted', `Choose ${k.picks} of these ${k.cards.length}, or skip.`));
		k.cards.forEach((c, i) => {
			const joker = c.set === 'Joker';
			const b = h('button', 'bb-offer b-take r' + (c.rarity | 0) + (joker ? '' : ' is-card'), `<span><b>${esc(c.name)}${joker ? '' : ` <i class="bb-set">${esc(c.set)}</i>`}</b><small>${esc(c.text)}</small></span><span class="bb-price">${joker ? 'Take' : 'Use'}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.key = c.key;
			if (!can || (joker && !room)) b.disabled = true;
			if (can && joker && !room) b.title = 'No room: there is no free joker slot';
			if (c.pick) b.querySelector('.bb-price').textContent = 'Pick';
			b.addEventListener('click', () => { if (c.pick) startPick('pack', i, c); else { const r = ctx.act({ t: 'take', i }); if (!r.ok && r.error) ctx.toast(r.error); } });
			p.appendChild(b);
			// (a mod's pack card may be kept in your card slots for later: Pokermon's Pocket packs)
			if (c.keep && can) { const kb = btn(`Keep ${esc(c.name)}`, 'bal-grey b-keep', () => { const r = ctx.act({ t: 'keep', i }); if (!r.ok && r.error) ctx.toast(r.error); }); kb.dataset.i = i; p.appendChild(kb); }
		});
		if (can) p.appendChild(btn('Skip', 'bal-grey b-skip', () => ctx.act({ t: 'skip' })));
		// (while bubbles are picked for one of its cards, the pack's list makes way for its board)
		if (!(tool === 'card' && cardPick)) el.mid.appendChild(p);
	} else if (V.phase === 'shop') {
		const p = h('div', 'bal-panel bb-card bb-shop');
		p.appendChild(h('div', 'bal-h3', 'Shop'));
		const room = (V.jokers || []).length < (V.jokerSlots || 5);
		(V.shopJokers || []).forEach((j, i) => {
			const planet = j.set && j.set !== 'Joker', fits = planet ? (V.cards || []).length < (V.cardSlots || 2) : room;
			const b = h('button', 'bb-offer b-joker r' + j.rarity + (planet ? ' is-card' : ''), `<span><b>${esc(j.name)}${planet ? ` <i class="bb-set">${esc(j.set)}</i>` : ''}</b><small>${esc(j.text)}</small></span><span class="bb-price">$${j.cost}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.key = j.key; b.dataset.set = j.set || 'Joker'; b.dataset.sfx = 'coin';
			if (!can || V.dollars < j.cost || !fits) b.disabled = true;
			if (can && !fits) b.title = planet ? 'No room: use or sell a card first' : 'No room: sell a joker first';
			b.addEventListener('click', () => ctx.act({ t: 'joker', i }));
			p.appendChild(b);
		});
		(V.vouchers || []).forEach((k, i) => {
			const b = h('button', 'bb-offer b-voucher is-voucher', `<span><b>${esc(k.name)} <i class="bb-set bb-vset">Voucher</i></b><small>${esc(k.text)}</small></span><span class="bb-price">$${k.cost}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.key = k.key; b.dataset.sfx = 'coin';
			if (!can || V.dollars < k.cost) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'voucher', i }));
			p.appendChild(b);
		});
		(V.packs || []).forEach((k, i) => {
			const b = h('button', 'bb-offer b-pack', `<span><b>${esc(k.name)}</b><small>${esc(k.text)}</small></span><span class="bb-price">$${k.cost}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.key = k.key; b.dataset.sfx = 'coin';
			if (!can || V.dollars < k.cost) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'pack', i }));
			p.appendChild(b);
		});
		if (can && V.reroll != null) { const r = btn(`Reroll <span class="bb-price">$${V.reroll}</span>`, 'bal-green b-reroll', () => ctx.act({ t: 'reroll' })); r.dataset.sfx = 'coin'; if (V.dollars < V.reroll) r.disabled = true; p.appendChild(r); }
		(V.shop || []).forEach((o, i) => {
			const it = o.item ? itemOf(V, o.item) : null, art = o.item ? (ITEM_ART[o.item] || '') + ' ' : '';
			const name = o.k === 'level' ? `Level up ${esc(o.hand)}` : o.k === 'hand' ? '+1 hand next blind' : o.k === 'once' ? `${art}${esc(it.name)}, for the next blind` : o.k === 'keep' ? `${art}${esc(it.name)}, to keep` : '+1 tool charge next blind';
			const text = o.k === 'level' ? `now level ${(V.handLevels[o.hand] || {}).level || 1}` : o.k === 'hand' ? `bought: ${V.bonus.hands}` : o.k === 'once' ? `one more ${esc(it.name)} in the next blind only (bought: ${it.next})` : o.k === 'keep' ? `one more ${esc(it.name)} every blind (you own ${it.own})` : `bought: ${V.bonus.tools}`;
			const b = h('button', 'bb-offer b-offer' + (o.sold ? ' is-sold' : ''), `<span><b>${name}</b><small>${text}</small></span><span class="bb-price">$${o.price}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = 'coin';
			if (!can || o.sold || V.dollars < o.price) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'buy', i }));
			p.appendChild(b);
		});
		if (can) p.appendChild(btn('Next blind', 'bal-green b-next', () => ctx.act({ t: 'next' })));
		el.mid.appendChild(p);
	}
	// ---- the board: during a blind (and at a run's end); and under an open pack that dealt one to pick from
	if (!['blind', 'eval', 'shop', 'pack', 'pages', 'cut'].includes(V.phase) || (V.phase === 'pack' && V.board.some((col) => col.some(Boolean)))) {
		el.say = h('div', 'bb-say'); el.mid.appendChild(el.say);
		const board = h('div', 'bb-board'); el.board = board;
		if (tool && tool !== 'card') board.classList.add('has-item', 'item-' + tool);
		board.addEventListener('pointerleave', () => { if (hover) { hover = null; paint(); } });
		// (an open pack's board is the one row it dealt: only that row is drawn)
		const rowOnly = V.phase === 'pack' && V.board.every((col) => col.slice(1).every((c) => !c));
		if (rowOnly) board.classList.add('is-row');
		for (let yTop = rowOnly ? H - 1 : 0; yTop < H; yTop++) for (let x = 0; x < W; x++) {
			const y = H - 1 - yTop, c = V.board[x][y];
			const b = h('div', 'bb-cell' + (c ? ' b-bubble' : ' is-empty'));
			b.dataset.x = x; b.dataset.y = y;
			if (c && c.down) {
				// (face-down: the blind hides what it is until it is popped)
				b.classList.add('is-down'); b.dataset.id = c.id;
				if (fresh.has(c.id)) b.classList.add('is-new'); else if (fell.has(c.id)) b.classList.add('is-fell');
				b.innerHTML = '<span class="bb-rank">?</span>';
				b.setAttribute('role', 'img'); b.setAttribute('aria-label', `face-down bubble, column ${x + 1}, row ${y + 1}`);
			} else if (c) {
				const [glyph, s] = SUIT[c.suit] || ['?', 'x'];
				b.classList.add('s-' + s); b.dataset.id = c.id; b.dataset.key = c.key;
				if (fresh.has(c.id)) b.classList.add('is-new'); else if (fell.has(c.id)) b.classList.add('is-fell');
				if (c.debuff) b.classList.add('is-debuff');
				const enh = ENH[c.enh] || null, stone = c.enh === 'Stone Card';
				// (a Stone bubble has no rank or suit; any other carries its enhancement as a small tag, its seal as a dot)
				b.innerHTML = (stone ? '<span class="bb-rank bb-stone">Stone</span>' : `<span class="bb-rank">${rankOf(c)}</span><span class="bb-suit">${glyph}</span>`) + (enh && !stone ? `<span class="bb-tag">${enh[0]}</span>` : '') + (c.seal ? `<span class="bb-seal seal-${esc(String(c.seal).toLowerCase())}"></span>` : '');
				if (stone) { b.classList.remove('s-' + s); b.classList.add('is-stone'); }
				if (c.enh) b.dataset.enh = c.enh; if (c.seal) b.dataset.seal = c.seal; if (c.edition) { b.dataset.edition = c.edition; b.classList.add('ed-' + c.edition); }
				const more = [enh && !stone ? enh[1] : '', c.seal ? c.seal + ' Seal' : '', c.edition ? c.edition : ''].filter(Boolean).join(', ');
				b.setAttribute('role', 'img'); b.setAttribute('aria-label', `${stone ? 'Stone bubble' : c.rank + ' of ' + c.suit}${more ? ' (' + more + ')' : ''}, column ${x + 1}, row ${y + 1}`);
			}
			board.appendChild(b);
		}
		if (mine) { board.addEventListener('pointerdown', onDown); board.addEventListener('pointermove', onMove); board.addEventListener('pointerup', onUp); board.addEventListener('pointercancel', onUp); }
		el.mid.appendChild(board);
		if (boardLive(V) && tool === 'card' && cardPick) {
			// (picking bubbles for a card: Use it on them, or put it back)
			const acts = h('div', 'bb-acts');
			fingerPress(acts);
			const u = btn(`Use ${esc(cardPick.name)} <span class="bal-key">${keyLabel('secondary')}</span>`, 'bal-blue b-usepick', usePick);
			u.disabled = picks.length < cardPick.min || picks.length > cardPick.max;
			acts.append(u, btn(`Cancel <span class="bal-key">${keyLabel('cancel')}</span>`, 'bal-grey b-cancelpick', () => setTool('')));
			el.mid.appendChild(acts);
		} else if (playing(V)) {
			const acts = h('div', 'bb-acts');
			fingerPress(acts);
			el.pop = btn('Pop', 'bal-blue b-pop', pop); el.pop.dataset.sfx = 'none';
			el.undo = btn(`Undo <span class="bal-key">${keyLabel('cancel')}</span>`, 'bal-grey b-undo', () => { if (tool) setTool(''); else setPath(path.slice(0, -1)); });
			acts.append(el.pop, el.undo);
			// the inventory: a slot an item
			const inv = h('div', 'bb-inv'); inv.setAttribute('role', 'group'); inv.setAttribute('aria-label', 'Inventory');
			(V.items || []).forEach((it, k) => {
				const b = btn(`<span class="bb-art" aria-hidden="true">${ITEM_ART[it.id] || '?'}</span><span class="bb-iname">${esc(it.name)}</span><span class="bb-count">${it.left}</span>${k === 0 ? ` <span class="bal-key">${keyLabel('context')}</span>` : ''}`, 'bb-slot b-item b-' + it.id + (tool === it.id ? ' is-on' : ''), () => setTool(tool === it.id ? '' : it.id));
				b.dataset.item = it.id; b.dataset.left = it.left; b.title = it.text; b.disabled = it.left <= 0;
				b.setAttribute('aria-pressed', tool === it.id); b.setAttribute('aria-label', `${it.name}: ${it.left} left. ${it.text}`);
				inv.appendChild(b);
			});
			acts.append(inv);
			el.mid.appendChild(acts);
		}
		paint();
	}

	// ---- right: the poker hands and their levels
	el.right.innerHTML = '';
	const hands = h('div', 'bal-panel bb-hands');
	hands.appendChild(h('div', 'bal-h3', 'Poker hands'));
	for (const [name, l] of Object.entries(V.handLevels || {}).reverse()) {
		hands.appendChild(h('div', 'bb-handrow' + (pv && pv.ok && pv.hand === name ? ' is-now' : ''), `<span>${esc(name)} <span class="bal-muted">lv ${l.level}</span></span><span><span class="bal-t-blue">${l.chips}</span> x <span class="bal-t-red">${l.mult}</span></span>`));
	}
	el.right.appendChild(hands);
	if (mine && play) el.right.appendChild(h('div', 'bb-hint', `Arrows move · ${keyLabel('confirm')} take a bubble · ${keyLabel('cancel')} undo · ${keyLabel('secondary')} pop · ${keyLabel('context')} items · ${keyLabel('menu')} menu`));
}
function shown(prev, V, how) {
	if (!prev || prev.n === V.n) return;
	path = []; pv = null;
	// what dropped in, and what fell (by the cards' ids), for a moment's animation
	const before = new Map(); if (prev.board) prev.board.forEach((col, x) => col.forEach((c, y) => { if (c) before.set(c.id, y); }));
	fresh = new Set(); fell = new Set();
	if (V.board && V.phase === 'play') V.board.forEach((col) => col.forEach((c, y) => { if (!c) return; if (!before.has(c.id)) fresh.add(c.id); else if (before.get(c.id) !== y) fell.add(c.id); }));
	clearTimeout(fxTimer); fxTimer = setTimeout(() => { fresh = new Set(); fell = new Set(); }, 450);
	if (how === 'act' || how === 'step') {
		if (V.last && (!prev.last || prev.score !== V.score || prev.hands !== V.hands) && V.hands !== prev.hands) sfx.play('chips1', 1 + Math.min(1, (V.last.n || 1) * 0.12), 0.7);
		else if (((V.items || []).reduce((t, i) => t + i.left, 0)) < ((prev.items || []).reduce((t, i) => t + i.left, 0))) sfx.play('cardSlide1', 0.8, 0.6);
		if (V.phase === 'eval' && prev.phase === 'play') setTimeout(() => sfx.coin(), 250);
	}
}
/**
 * YOUR JOKERS, to read, sell and move (they act from left to right). One dialog for every control: a tap on the strip,
 * Q on the keys, L on a pad; inside it the focus ring walks the buttons. `at` is the joker to start on.
 */
function jokersDialog(at = 0) {
	const V = ctx.V, js = (V && V.jokers) || [], can = ctx.canPlay() && (V.phase === 'play' || V.phase === 'blind' || V.phase === 'shop');
	const body = h('div', 'bb-jdlg');
	const cards = (V && V.cards) || [];
	// (the deck this run is played on, from revision 15)
	if (V && V.runDeck) body.appendChild(h('p', 'bal-muted bb-rundeck', `<b>${esc(V.runDeck.name)}</b> · ${esc(V.runDeck.text)}`));
	if (!js.length) body.appendChild(h('p', 'bal-muted', 'No jokers yet. The shop after each blind sells them.'));
	const again = (i) => { ctx.closeModal(); if ((ctx.V.jokers || []).length || (ctx.V.cards || []).length) jokersDialog(Math.max(0, Math.min(i, Math.max(0, (ctx.V.jokers || []).length - 1)))); };
	js.forEach((j, i) => {
		const row = h('div', 'bb-jrow r' + j.rarity, `<div class="bb-jtext"><b>${i + 1}. ${esc(j.name)}</b><small>${esc(j.text)}</small></div>`), acts = h('div', 'bb-jacts');
		if (can) {
			const l = btn('◀', 'bal-grey b-jleft', () => { if (ctx.act({ t: 'move', i, to: i - 1 }).ok) again(i - 1); }), r = btn('▶', 'bal-grey b-jright', () => { if (ctx.act({ t: 'move', i, to: i + 1 }).ok) again(i + 1); });
			l.disabled = i === 0; r.disabled = i === js.length - 1; l.setAttribute('aria-label', 'Move ' + j.name + ' left'); r.setAttribute('aria-label', 'Move ' + j.name + ' right');
			const s = btn(`Sell $${j.sell}`, 'bal-red b-sell', () => { if (ctx.act({ t: 'sell', i }).ok) again(i); }); s.dataset.sfx = 'coin'; s.dataset.i = i;
			acts.appendChild(l); acts.appendChild(r); acts.appendChild(s);
		}
		row.appendChild(acts); body.appendChild(row);
	});
	// YOUR CARDS (planets for now): use one (its poker hand goes up a level) or sell it
	if (cards.length) body.appendChild(h('div', 'bal-h3 bb-jhead', `Cards ${cards.length}/${(V && V.cardSlots) || 2}`));
	cards.forEach((c, i) => {
		const row = h('div', 'bb-jrow is-card', `<div class="bb-jtext"><b>${esc(c.name)} <i class="bb-set">${esc(c.set)}</i></b><small>${esc(c.text)}</small></div>`), acts = h('div', 'bb-jacts');
		if (can) {
			const u = btn(c.pick ? 'Use on bubbles' : 'Use', 'bal-blue b-use', () => {
				if (!c.pick) { const r = ctx.act({ t: 'use', i }); if (r.ok) { if (c.area) ctx.closeModal(); else again(0); } else if (r.error) ctx.toast(r.error); return; }
				if (ctx.V.phase !== 'play') { sfx.error(); ctx.toast(c.name + ' is used on bubbles: use it during a blind'); return; }
				ctx.closeModal(); startPick('cards', i, c);
			}); u.dataset.i = i;
			const s = btn(`Sell $${c.sell}`, 'bal-red b-sellc', () => { if (ctx.act({ t: 'sellc', i }).ok) again(0); }); s.dataset.sfx = 'coin'; s.dataset.i = i;
			acts.appendChild(u);
			if (c.mod && !c.pick) {
				// (a mod's card: on the joker you choose (it acts on the leftmost that fits otherwise), or on bubbles you pick)
				if (js.length) { const oj = btn('On a joker', 'bal-purple b-use-joker', () => { ctx.closeModal(); chooseJoker(i, c); }); oj.dataset.i = i; acts.appendChild(oj); }
				if (V.phase === 'play') { const ob = btn('On bubbles', 'bal-purple b-use-bubbles', () => { ctx.closeModal(); startPick('cards', i, { ...c, pick: { min: 1, max: 8 } }); }); ob.dataset.i = i; acts.appendChild(ob); }
			}
			acts.appendChild(s);
		}
		row.appendChild(acts); body.appendChild(row);
	});
	if (V && V.tags && V.tags.length) { body.appendChild(h('div', 'bal-h3 bb-jhead', 'Tags')); V.tags.forEach((t) => body.appendChild(h('div', 'bb-jrow is-tag', `<div class="bb-jtext"><b>${esc(t.name)}</b><small>${esc(t.text)}</small></div>`))); }
	if (V && V.owned && V.owned.length) { body.appendChild(h('div', 'bal-h3 bb-jhead', 'Vouchers')); body.appendChild(h('p', 'bb-owned', V.owned.map((o) => `<span class="bb-set bb-vset">${esc(o.name)}</span>`).join(' '))); }
	const foot = h('div', 'bal-modal-acts'); foot.appendChild(btn('Back', 'bal-orange bal-back', () => ctx.closeModal())); body.appendChild(foot);
	ctx.modal('Jokers ' + js.length + '/' + ((V && V.jokerSlots) || 5), body, { cls: 'bb-jmodal' });
	// (start on the joker that was picked: its Sell button, or the first button there is)
	const fs = [...body.querySelectorAll('[data-f]')].filter((b) => !b.disabled), want = body.querySelector(`.b-sell[data-i="${at}"]`), k = fs.indexOf(want);
	if (k > 0) { ctx.ui.focus = k; ctx.applyFocus(); }
}
/** Which joker is a card used on? (A mod's Energy and Items act on a joker: the leftmost that fits, or the one chosen here.) */
function chooseJoker(i, c) {
	const V = ctx.V, body = h('div', 'bb-jdlg');
	body.appendChild(h('p', 'bal-muted', esc(c.text)));
	(V.jokers || []).forEach((j, at) => { const b = btn(`${at + 1}. ${esc(j.name)}`, 'bal-blue b-onjoker', () => { const r = ctx.act({ t: 'use', i, joker: at }); ctx.closeModal(); if (!r.ok && r.error) ctx.toast(r.error); else jokersDialog(at); }); b.dataset.j = at; body.appendChild(b); });
	const foot = h('div', 'bal-modal-acts'); foot.appendChild(btn('Back', 'bal-orange bal-back', () => { ctx.closeModal(); jokersDialog(0); })); body.appendChild(foot);
	ctx.modal('Use ' + c.name + ' on', body, { cls: 'bb-jmodal bb-onjoker' });
}
function action(a, info) {
	const V = ctx.V;
	if (a === 'prev' && !info.repeat && (V.phase === 'play' || V.phase === 'blind' || V.phase === 'shop')) { sfx.select(); jokersDialog(); return true; }
	if (!boardLive(V)) return false;
	const move = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }[a];
	if (move) { cursor = [Math.max(0, Math.min(W - 1, cursor[0] + move[0])), Math.max(0, Math.min(H - 1, cursor[1] + move[1]))]; paint(); return true; }
	if (info.repeat) return true;
	if (a === 'confirm') { if (cellAt(V, cursor)) pick(cursor); else sfx.error(); return true; }
	if (a === 'cancel') { if (tool) { setTool(''); return true; } if (path.length) { sfx.select(); setPath(path.slice(0, -1)); return true; } return false; }
	if (a === 'secondary') { if (tool === 'card') usePick(); else if (pv && pv.ok) pop(); else sfx.error(); return true; }
	if (a === 'context' && tool === 'card') return true;
	if (a === 'context') {
		// (the inventory's button: the next item you have any of, then none)
		const have = (V.items || []).filter((i) => i.left > 0).map((i) => i.id), at = have.indexOf(tool);
		if (!have.length) { sfx.error(); ctx.toast('No items left this blind'); } else setTool(at < 0 ? have[0] : at + 1 < have.length ? have[at + 1] : '');
		return true;
	}
	return false;
}

/** The decks new runs may be played on now: Balatro's, and those of the mods that are on (and loaded). */
const decksNow = () => E.decksFor(Prefs.get().mods.filter((id) => E.modsLoaded().includes(id)));
/** The deck the next run is played on: the one picked, or the Red Deck if it cannot be played on now (its mod was turned off). */
const deckNow = () => { const list = decksNow(); return list.find((d) => d.key === Prefs.get().deck) || list[0]; };
/** The menu's Deck button says the deck the next run is played on (however its dialog was closed). */
function syncDeckBtn() { const b = document.querySelector('.b-deck'); if (b) b.textContent = 'Deck: ' + deckNow().name; }
/**
 * THE DECK PICKER (owner, 2026-12-11: "add a deck picker"; every deck is open from the start; the Red Deck is the
 * default). Balatro's fifteen decks, then the decks of the mods that are on, 4 to a page, each with its picture, its
 * words for the board and a Pick button. The pick is the player's (prefs.js: on the account); a run already begun
 * keeps its deck.
 */
function deckMenu(k, pageAt) {
	const list = decksNow(), cur = deckNow().key, pages = Math.max(1, Math.ceil(list.length / MODS_PER));
	const at = Math.max(0, Math.min(pageAt === undefined ? Math.floor(list.findIndex((d) => d.key === cur) / MODS_PER) : pageAt, pages - 1));
	const body = k.h('div', 'bb-mods bb-decks');
	body.appendChild(k.h('p', 'bal-muted', 'The deck your next runs are played on. A run already begun keeps its deck.' + (list.some((d) => d.mod) ? ' A mod\'s deck is played with its mod on, so that run is practice.' : '')));
	list.slice(at * MODS_PER, at * MODS_PER + MODS_PER).forEach((d) => {
		const on = d.key === cur, r = k.h('div', 'bb-modrow b-deck-row' + (on ? ' is-on' : ''), `<span class="bb-artslot" data-deck="${k.esc(d.key)}"></span><div class="bb-jtext"><b>${k.esc(d.name)}</b><small>${k.esc(d.text)}</small></div>`);
		const b = k.btn(on ? 'Picked' : 'Pick', (on ? 'bal-green' : 'bal-blue') + ' b-deck-pick', () => { Prefs.set({ deck: d.key }); k.closeModal(); deckMenu(k, at); });
		b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.setAttribute('aria-label', (on ? 'Picked: ' : 'Pick ') + d.name); b.dataset.deck = d.key;
		r.appendChild(b); body.appendChild(r);
	});
	const foot = k.h('div', 'bal-modal-acts');
	const prev = k.btn('◀', 'bal-grey b-decks-prev', () => { k.closeModal(); deckMenu(k, at - 1); }), next = k.btn('▶', 'bal-grey b-decks-next', () => { k.closeModal(); deckMenu(k, at + 1); }); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
	foot.append(prev, k.h('span', 'bb-pageno bb-deckspageno', `${at + 1} / ${pages}`), next);
	foot.appendChild(k.btn('Back', 'bal-orange bal-back', () => k.closeModal())); body.appendChild(foot);
	k.modal('Deck', body, { cls: 'bb-modsmodal bb-decksmodal', onClose: syncDeckBtn });
	(cardArtMod || (cardArtMod = import('./cardart.js'))).then((A) => { for (const s of body.querySelectorAll('.bb-artslot')) { if (s.firstChild) continue; const cv = A.deckArt(s.dataset.deck); if (cv) s.appendChild(cv); } }).catch(() => { /* no pictures: the list is whole without them */ });
}

/**
 * THE MODS MENU (Plans/BUBBLEBOP_MODS_PLAN.md). Its frame: the list of what can be switched for the runs to come. For now
 * that is Pages; the mods themselves join this list. The choices are the player's (prefs.js: on the account).
 */
function modsMenu(k, pageAt) {
	const body = k.h('div', 'bb-mods'), p = Prefs.get(), rows = [];
	const again = () => { k.closeModal(); modsMenu(k, at); };
	body.appendChild(k.h('p', 'bal-muted', 'What your next runs are played with. A run already begun keeps what it began with. A run with a mod on is practice: it earns no stars.'));
	const sw = (on, cls, label, fn) => { const b = k.btn(on ? 'On' : 'Off', (on ? 'bal-green' : 'bal-grey') + ' ' + cls, fn); b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-label', label); return b; };
	const row = k.h('div', 'bb-modrow', `<div class="bb-jtext"><b>Pages</b><small>After you take a blind, pick 1 of 3 Pages: a kind of card gets an effect for that round, the blind's target shifts, and there may be a prize.</small></div>`);
	row.appendChild(sw(p.pages, 'b-mod-pages', 'Pages', () => { Prefs.set({ pages: !Prefs.get().pages }); again(); }));
	rows.push(row);
	// THE MODS (owner, 2026-12-11: "turn on a mod but then also go into it and turn off a specific joker or consumable"): the
	// ones adapted for the board. A mod that needs another turns it on with it; turning one off turns off those that need it.
	for (const m of E.modList().filter((x) => ADAPTED.includes(x.id))) {
		const on = p.mods.includes(m.id), offN = (p.off[m.id] || []).length;
		const r = k.h('div', 'bb-modrow' + (on ? ' is-on' : ''), `<div class="bb-jtext"><b>${k.esc(m.name)}</b><small>${k.esc(m.description)}</small><small class="bal-muted">${k.esc(m.by)}${m.size ? ' · ' + k.esc(m.size) : ''}${m.requires.length ? ' · needs ' + m.requires.map((x) => k.esc((E.modList().find((y) => y.id === x) || { name: x }).name)).join(', ') : ''}${on && offN ? ' · ' + offN + ' switched off' : ''}</small></div>`);
		const acts = k.h('div', 'bb-jacts');
		if (on && E.modCards(m.id).length) { const c = k.btn('Cards', 'bal-blue b-mod-cards', () => { k.closeModal(); modCards(k, m, 0, 0, at); }); c.dataset.mod = m.id; acts.appendChild(c); }
		const t = sw(on, 'b-mod', m.name, async () => {
			const cur = Prefs.get().mods.slice();
			if (on) { const drop = new Set([m.id]); let grew = true; while (grew) { grew = false; for (const x of E.modList()) if (cur.includes(x.id) && !drop.has(x.id) && x.requires.some((q) => drop.has(q))) { drop.add(x.id); grew = true; } } Prefs.set({ mods: cur.filter((x) => !drop.has(x)) }); again(); return; }
			t.textContent = 'Loading…'; t.disabled = true;
			try { const got = await E.loadMods([m.id]); Prefs.set({ mods: [...new Set([...cur, ...got])] }); } catch (e) { k.toast('That mod could not be loaded: try again'); }
			again();
		});
		t.dataset.mod = m.id; acts.appendChild(t); r.appendChild(acts); rows.push(r);
	}
	// (the list turns its pages: Pages and the Pokermon family on the first, then the other mods, 4 rows a page)
	const pages = Math.max(1, Math.ceil(rows.length / MODS_PER)), at = Math.max(0, Math.min(pageAt | 0, pages - 1));
	rows.slice(at * MODS_PER, at * MODS_PER + MODS_PER).forEach((r) => body.appendChild(r));
	const foot = k.h('div', 'bal-modal-acts');
	if (pages > 1) { const prev = k.btn('◀', 'bal-grey b-mods-prev', () => { k.closeModal(); modsMenu(k, at - 1); }), next = k.btn('▶', 'bal-grey b-mods-next', () => { k.closeModal(); modsMenu(k, at + 1); }); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page'); foot.append(prev, k.h('span', 'bb-pageno bb-modspageno', `${at + 1} / ${pages}`), next); }
	foot.appendChild(k.btn('Back', 'bal-orange bal-back', () => k.closeModal())); body.appendChild(foot);
	k.modal('Mods', body, { cls: 'bb-modsmodal', onClose: syncDeckBtn });   // (a mod turned off may take the deck picked with it)
}
/**
 * The mods adapted for the board so far, in the menu's order (Plans/BUBBLEBOP_MODS_PLAN.md: the Pokermon family first;
 * Plans/BUBBLEBOP_MODS_OTHERS.md, owner 2026-12-11: then the ten mods that needed no ruling).
 */
const ADAPTED = ['pokermon', 'nacho', 'pokermonplus', 'riskofjesters', 'sylviesilly', 'milatro', 'mikas', 'olympus', 'inscrybed', 'tagteam', 'smirkeo', 'altavista', 'autumnmood', 'omertadeck'];   // (Omerta Deck is a deck only: it joined with the deck picker)
const MODS_PER = 4;
const PER = 8, catalogs = {};
/**
 * INSIDE A MOD: its jokers and its consumables, a kind at a time, a page at a time, each with its words for the board and
 * a switch. A card switched off is not sold, dealt from a pack or made by another card in your runs to come.
 */
function modCards(k, m, kindAt, pageAt, menuAt) {
	const cat = catalogs[m.id] || (catalogs[m.id] = E.modCatalog(m.id));
	const kinds = [...new Set(cat.map((c) => c.set))], kind = kinds[Math.max(0, Math.min(kindAt, kinds.length - 1))];
	const list = cat.filter((c) => c.set === kind), pages = Math.max(1, Math.ceil(list.length / PER)), at = Math.max(0, Math.min(pageAt, pages - 1));
	const off = new Set(Prefs.get().off[m.id] || []);
	const save = () => Prefs.set({ off: { ...Prefs.get().off, [m.id]: [...off] } });
	const go = (ki, pi) => { k.closeModal(); modCards(k, m, ki, pi, menuAt); };
	const body = k.h('div', 'bb-mods bb-modcards');
	const tabs = k.h('div', 'bb-tabs'); kinds.forEach((x, i) => { const n = cat.filter((c) => c.set === x), b = k.btn(`${k.esc(x)} <span class="bal-muted">${n.filter((c) => !off.has(c.key)).length}/${n.length}</span>`, (x === kind ? 'bal-blue' : 'bal-grey') + ' b-kind', () => go(i, 0)); b.dataset.kind = x; tabs.appendChild(b); }); body.appendChild(tabs);
	list.slice(at * PER, at * PER + PER).forEach((c) => {
		const on = !off.has(c.key), r = k.h('div', 'bb-modrow b-card-row' + (on ? '' : ' is-off'), `<span class="bb-artslot" data-key="${k.esc(c.key)}"></span><div class="bb-jtext"><b>${k.esc(c.name)}</b><small>${k.esc(c.text)}</small></div>`);
		const b = k.btn(on ? 'On' : 'Off', (on ? 'bal-green' : 'bal-grey') + ' b-card-sw', () => { if (on) off.add(c.key); else off.delete(c.key); save(); go(kindAt, at); });
		b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', on ? 'true' : 'false'); b.setAttribute('aria-label', c.name); b.dataset.key = c.key;
		r.appendChild(b); body.appendChild(r);
	});
	const nav = k.h('div', 'bal-modal-acts');
	const prev = k.btn('◀', 'bal-grey b-cards-prev', () => go(kindAt, at - 1)), next = k.btn('▶', 'bal-grey b-cards-next', () => go(kindAt, at + 1)); prev.disabled = at <= 0; next.disabled = at >= pages - 1; prev.setAttribute('aria-label', 'Previous page'); next.setAttribute('aria-label', 'Next page');
	nav.append(prev, k.h('span', 'bb-pageno', `${at + 1} / ${pages}`), next);
	nav.appendChild(k.btn('All on', 'bal-green b-all-on', () => { list.forEach((c) => off.delete(c.key)); save(); go(kindAt, at); }));
	nav.appendChild(k.btn('All off', 'bal-red b-all-off', () => { list.forEach((c) => off.add(c.key)); save(); go(kindAt, at); }));
	nav.appendChild(k.btn('Back', 'bal-orange bal-back', () => { k.closeModal(); modsMenu(k, menuAt); }));
	body.appendChild(nav);
	k.modal(m.name, body, { cls: 'bb-modsmodal bb-cardsmodal' });
	// (each card's picture, drawn by Micatro's own painter: cardart.js, loaded when a Cards screen is first opened)
	(cardArtMod || (cardArtMod = import('./cardart.js'))).then((A) => { for (const s of body.querySelectorAll('.bb-artslot')) { if (s.firstChild) continue; const cv = A.cardArt(s.dataset.key); if (cv) s.appendChild(cv); } }).catch(() => { /* no pictures: the list is whole without them */ });
}
let cardArtMod = null;
await Prefs.load();
// (the mods a run needs are loaded before anything is begun or replayed: the player's own, those of a replay link, and
// those of a run kept on this device)
{
	const want = new Set(Prefs.get().mods.filter((id) => ADAPTED.includes(id)));
	try { const rp = new URLSearchParams(location.search).get('replay'); if (rp && rp.includes('.')) E.modsOf(rp.slice(rp.indexOf('.') + 1)).forEach((id) => want.add(id)); } catch (e) { /* no link */ }
	try { const kept = localStorage.getItem('magepunk_bubblebop_v1'), m = kept && kept.match(/"acts":"([A-Za-z0-9_-]*)"/); if (m) E.modsOf(m[1]).forEach((id) => want.add(id)); } catch (e) { /* no kept run */ }
	if (want.size) { try { await E.loadMods([...want]); } catch (e) { /* offline: the player's runs begin without the mods that did not load */ } }
}

ctx = await startSolo({
	id: 'bubblebop', name: 'Bubblebop', tagline: 'Draw a path of bubbles. Pop a poker hand.',
	publish: 'publish-bubblebop', state: 'bubblebop-state',
	// (a new run begins with what the player's Mods menu says)
	E: { ...E, create: (seed, rev, opts) => E.create(seed, rev, opts || Prefs.runOpts(E.modsLoaded())) },
	// (the menu's own buttons: the deck new runs are played on, and the Mods)
	menuExtra: (k) => [k.btn('Deck: ' + k.esc(deckNow().name), 'bal-grey b-deck', () => deckMenu(k)), k.btn('Mods', 'bal-grey b-mods', () => modsMenu(k))],
	howTo: () => `
		<li>The board is ${W} by ${H} bubbles, each a card from one 52-card deck. Three cards wait in the draw pile.</li>
		<li>Draw a path of 1 to 5 bubbles that touch, side by side or diagonally. The path is a poker hand, scored <span class="bal-t-blue">Chips</span> x <span class="bal-t-red">Mult</span> as in Balatro.</li>
		<li>Popped bubbles are gone for the blind. The ones above fall, and the draw pile's cards drop in from the top while they last. After that the board has gaps.</li>
		<li>Each blind has a target and a few hands. Reach the target to beat it; run out of hands (or of bubbles) first and the run is over.</li>
		<li>Some boss blinds turn bubbles <b>face-down</b>. A face-down bubble can go in a path, and shows what it is when it pops.</li>
		<li>A run is played on a <b>deck</b>, picked on the menu: the Red Deck (one more Bomb every round) unless you pick another. A run already begun keeps its deck.</li>
		<li><b>Tarots</b> come from the shop and from <b>Arcana Packs</b>. One that changes cards is used on bubbles you pick on the board (any bubbles: they need not touch), during a blind or on the row of 7 bubbles an Arcana Pack deals. A <b>Standard Pack</b> adds a card to your deck.</li>
		<li><b>Spectral</b> cards come in <b>Spectral Packs</b>. Some take a bubble you pick; some act on a random 3 by 3 of the board; some act on your jokers.</li>
		<li><b>Planets</b> level a poker hand up. The shop sells them one at a time (you hold up to 2: use them from Jokers), and in <b>Celestial Packs</b>: choose one and it is used at once. A <b>Buffoon Pack</b> lets you choose a joker.</li>
		<li><b>Jokers</b> are sold in the shop after each blind (up to 5). They change how chains score, from left to right. Open Jokers to read them, move them or sell one.</li>
		<li>With <b>Shortcut</b>, once in a path you may jump over one bubble in a straight line: tap (or move the cursor to) the bubble 2 away.</li>
		<li>Some jokers make chains longer than 5. The best 5 bubbles of a long chain are the hand; the others pop with it, unscored (with Splash, they score too).</li>
		<li><b>Pages</b> (on unless you turn them off under Mods): after you take a blind you may be shown 3 Pages and must pick one. A Page gives a kind of card an effect for that round, shifts the blind's target, and may carry a prize.</li>
		<li>A Small or Big Blind may be <b>skipped</b> for its <b>tag</b> (a free pack, a free joker, money). A skipped blind earns no stars.</li>
		<li>A <b>voucher</b> in the shop lasts the whole run (more hands, more Bombs, a longer chain, a bigger shop).</li>
		<li>Your <b>inventory</b> is under the board. Pick an item and the cursor becomes it: a <b>Magnet</b> swaps two bubbles that touch; a <b>Bomb</b> clears a bubble and the 8 around it, scoring nothing. What you own of each item comes back every blind (1 Bomb and 2 Magnets to start). The shop sells an item for the next blind only, or one to keep.</li>
		<li>A run is 8 antes of a Small Blind, a Big Blind and a Boss Blind with a rule of its own. Beating a blind pays money for the shop: level up a poker hand, or buy a hand or a tool charge for the next blind.</li>
		<li>Touch or mouse: drag across bubbles, then Pop (or tap the last bubble). Keys: arrows move, ${keyLabel('confirm')} takes a bubble, ${keyLabel('cancel')} undoes, ${keyLabel('secondary')} pops, ${keyLabel('context')} picks an item, ${keyLabel('menu')} menu. A controller works the same way.</li>`,
	build, render, shown, action,
	navOn: (V) => V.phase !== 'play' && !(tool === 'card' && cardPick),
	lost: (V) => `${V.blind.name || 'The blind'} on ante ${V.ante} needed ${E.fmt(V.blind.chips)}; you reached ${E.fmt(V.score)}.`,
	lostTitle: 'Run over',
	overStats: (V) => [['Blinds beaten', V.beaten + ' of ' + E.LEVELS], ['Ante', V.ante + ' of ' + V.antes]],
	replayStepMs: 600,
});
window.__bubblebop.table = {
	get path() { return path.map((c) => c.slice()); }, get cursor() { return cursor.slice(); }, get tool() { return tool; }, get preview() { return pv; },
	get picks() { return picks.map((c) => c.slice()); }, get cardPick() { return cardPick ? { ...cardPick } : null; },
	pick: (c) => pick(c), pop, setTool, setPath: (p) => setPath(p.map((c) => c.slice())),
	/** (tests) the centre of a cell on the screen */
	cellXY: (x, y) => { const r = el.board.getBoundingClientRect(), cs = r.width / W, rows = el.board.classList.contains('is-row') ? 1 : H; return [r.left + (x + 0.5) * cs, r.top + (rows - 1 - y + 0.5) * cs]; },
};
