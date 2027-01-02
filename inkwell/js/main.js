// Inkwell — the page: the word table on the shared run-game shell (site/solorun.js: the menu, the save, the stars, the
// live broadcast as 'publish-inkwell' with its bet report, the watch page, the replay viewer). The rules are engine.js.
//
//   normal run     click (or tap) tiles to spell a word, Play it; or pick tiles and Redraw them
//   keys / a pad   left / right move along the hand, confirm picks a tile, cancel takes the last letter back,
//                  secondary plays the word, context redraws the picked tiles
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same table from the engine's view, read-only
import * as E from './engine.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

const sel = [];                 // the hand positions picked, in word order (a normal run only)
let cursor = 0;                 // the hand tile the keys are on
let flash = null;               // the word just played, shown big for a moment: {last, timer}
let ctx = null;
const el = {};
const multText = (m) => String(Math.round(m * 100) / 100);
const tileHtml = (t) => `${esc(t.l)}<small>${E.CHIPS[t.l] + (t.k === 'h' ? 25 : 0)}</small>`;
const tileCls = (t) => 'iw-tile' + (t.k ? ' is-' + t.k : '');
const quillText = (len) => `${len}-letter words: +${E.QUILL.chips} Chips, +${E.QUILL.mult(len)} Mult`;

function build(table, c) {
	ctx = c;
	table.classList.add('iw-table');
	el.left = h('div', 'iw-side iw-left'); el.mid = h('div', 'iw-mid'); el.right = h('div', 'iw-side iw-right');
	table.append(el.left, el.mid, el.right);
	sel.length = 0; cursor = 0;
}
const playing = (V) => ctx.mode === 'normal' && V.phase === 'play' && !flash;
function toggle(p) {
	if (!ctx.canPlay() || ctx.V.phase !== 'play') return;
	const i = sel.indexOf(p);
	if (i >= 0) sel.splice(i, 1); else if (sel.length < E.MAX_WORD) sel.push(p); else { sfx.error(); return; }
	sfx.select(); ctx.render();
}
function playWord() {
	if (!sel.length) return;
	const r = ctx.act({ t: 'play', at: sel.slice() });
	if (r.ok) sel.length = 0;
}
function redraw() {
	if (!sel.length) { sfx.error(); ctx.toast('Pick the tiles to redraw first'); return; }
	const r = ctx.act({ t: 'swap', at: sel.slice() });
	if (r.ok) { sel.length = 0; ctx.render(); }
}
function render(V) {
	const shop = V.phase === 'shop' && !flash, can = ctx.canPlay();
	for (let i = sel.length - 1; i >= 0; i--) if (sel[i] >= V.hand.length) sel.splice(i, 1);
	if (!playing(V)) sel.length = 0;
	cursor = Math.max(0, Math.min(V.hand.length - 1, cursor));
	const pv = playing(V) && sel.length ? E.preview(ctx.S, sel) : null;

	// ---- left: the level, what the word in hand would score, what is left
	el.left.innerHTML = '';
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Level</span><b id="iw-level">${V.level}<span class="bal-muted">/${V.levels}</span></b></div>
		<div class="sr-stat"><span>Target</span><b class="bal-t-attn" id="iw-target">${E.fmt(V.target)}</b></div>
		<div class="sr-stat"><span>Score</span><b id="iw-score">${E.fmt(V.score)}</b></div>
		<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${Math.min(100, (100 * V.score) / V.target)}%"></div></div>`));
	const shown = flash ? flash.last : pv;
	el.left.appendChild(h('div', 'bal-panel', `<div class="iw-calc"><span class="iw-chips" id="iw-chips">${shown ? E.fmt(shown.chips) : 0}</span><span>x</span><span class="iw-mult" id="iw-mult">${shown ? multText(shown.mult) : 0}</span></div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Words</span><b class="bal-t-blue" id="iw-plays">${V.plays}</b></div>
		<div class="sr-stat"><span>Redraws</span><b class="bal-t-red" id="iw-swaps">${V.swaps}</b></div>
		<div class="sr-stat"><span>Coins</span><b class="bal-t-money" id="iw-coins">${V.coins}</b></div>
		<div class="sr-stat"><span>Bag</span><span id="iw-bag">${V.bag} of ${V.tiles} tiles</span></div>`));
	const ch = h('div', 'bal-panel');
	ch.appendChild(h('div', 'sr-stat', `<span>Charms</span><span class="bal-muted">${V.charms.length}/${E.MAX_CHARMS}</span>`));
	const list = h('div', 'iw-charms');
	V.charms.forEach((id, i) => {
		const c = E.CHARMS[id], sell = shop && can;
		const row = h(sell ? 'button' : 'div', 'iw-charm', `<b>${esc(c.name)}${sell ? ` <span class="iw-price">sell +${Math.floor(c.price / 2)}</span>` : ''}</b>${esc(c.text)}`);
		if (sell) { row.type = 'button'; row.dataset.f = '1'; row.dataset.sfx = 'coin'; row.classList.add('b-sell'); row.addEventListener('click', () => ctx.act({ t: 'sell', i })); }
		list.appendChild(row);
	});
	if (!V.charms.length) list.appendChild(h('div', 'bal-muted', 'None yet: the shop sells them.'));
	const quills = Object.keys(V.quills).sort();
	for (const len of quills) list.appendChild(h('div', 'iw-charm iw-quill', `<b>Quill of ${len} · level ${V.quills[len]}</b>${len}-letter words: +${V.quills[len] * E.QUILL.chips} Chips, +${V.quills[len] * E.QUILL.mult(+len)} Mult`));
	ch.appendChild(list); el.left.appendChild(ch);

	// ---- the middle: the word, the hand, the buttons
	el.mid.innerHTML = '';
	const word = h('div', 'iw-word'), row = h('div', 'iw-row'), verdict = h('div', 'iw-verdict');
	if (flash) {
		flash.last.tiles.forEach((t, i) => { const d = h('div', tileCls(t) + ' is-pop', tileHtml(t)); d.style.animationDelay = i * 60 + 'ms'; row.appendChild(d); });
		verdict.innerHTML = `<span class="bal-t-blue">${E.fmt(flash.last.chips)}</span> x <span class="bal-t-red">${multText(flash.last.mult)}</span> = <span class="bal-t-attn" id="iw-flash-score">${E.fmt(flash.last.score)}</span>`;
	} else if (playing(V)) {
		sel.forEach((p) => { const t = V.hand[p], b = h('button', tileCls(t) + ' b-picked', tileHtml(t)); b.type = 'button'; b.dataset.sfx = 'none'; b.addEventListener('click', () => toggle(p)); row.appendChild(b); });
		if (pv) verdict.innerHTML = pv.word.length < E.MIN_WORD ? '<span class="bal-muted">Keep going…</span>' : pv.valid ? `<span class="bal-t-green" id="iw-ok">${esc(pv.word)}</span> scores <span class="bal-t-attn">${E.fmt(pv.score)}</span>` : `<span class="bal-t-red" id="iw-bad">${esc(pv.word)} is not a word</span>`;
		else verdict.innerHTML = '<span class="bal-muted">Pick tiles to spell a word</span>';
	} else if (shop) verdict.innerHTML = `<div class="iw-big">Level ${V.level} cleared</div>`;
	else if (V.phase === 'play' && ctx.mode !== 'normal' && V.last && V.last.level === V.level) verdict.innerHTML = `Last word: <span class="bal-t-green">${esc(V.last.word)}</span> for <span class="bal-t-attn">${E.fmt(V.last.score)}</span>`;
	word.append(row, verdict); el.mid.appendChild(word);
	if (!shop || ctx.mode !== 'normal') {
		const hand = h('div', 'iw-row iw-hand');
		V.hand.forEach((t, p) => {
			const b = h('button', tileCls(t) + ' b-tile' + (sel.includes(p) ? ' is-used' : '') + (playing(V) && ctx.usedKeys && p === cursor ? ' is-cursor' : ''), tileHtml(t));
			b.type = 'button'; b.dataset.p = p; b.dataset.sfx = 'none';
			if (!playing(V) || !can) b.disabled = true;
			b.addEventListener('click', () => { cursor = p; toggle(p); });
			hand.appendChild(b);
		});
		el.mid.appendChild(hand);
	}
	if (playing(V) && can) {
		const acts = h('div', 'iw-acts');
		const play = btn('Play word', 'bal-blue b-play', () => playWord()); play.disabled = !(pv && pv.valid);
		const sw = btn(`Redraw <span class="bal-muted">${V.swaps}</span>`, 'bal-red b-swap', () => redraw()); sw.disabled = !sel.length || V.swaps <= 0 || sel.length > E.SWAP_MAX || !V.bag;
		const clr = btn('Clear', 'bal-grey b-clear', () => { sel.length = 0; ctx.render(); }); clr.disabled = !sel.length;
		acts.append(play, sw, clr, btn('Skip a word', 'bal-grey bal-sm b-skip', () => confirmSkip()));
		el.mid.appendChild(acts);
		el.mid.appendChild(h('div', 'iw-hint', `${keyLabel('left')} ${keyLabel('right')} move · ${keyLabel('confirm')} pick · ${keyLabel('cancel')} take back · ${keyLabel('secondary')} play · ${keyLabel('context')} redraw · ${keyLabel('menu')} menu`));
	}

	// ---- right: the shop, or how the last word added up
	el.right.innerHTML = '';
	if (shop) {
		const p = h('div', 'bal-panel iw-shop');
		p.appendChild(h('div', 'bal-h3', 'Shop'));
		V.offers.forEach((o, i) => {
			if (!o) { p.appendChild(h('div', 'iw-offer is-sold')); return; }
			let ico, name, text;
			if (o.t === 'charm') { ico = '<span class="iw-ico">✦</span>'; name = E.CHARMS[o.id].name; text = E.CHARMS[o.id].text; }
			else if (o.t === 'quill') { ico = `<span class="iw-ico is-quill">${o.len}</span>`; name = 'Quill of ' + o.len; text = quillText(o.len) + ', for the run'; }
			else { ico = `<span class="iw-ico is-tile is-${o.k}">${o.l}</span>`; name = E.TILE_KINDS[o.k].name + ' ' + o.l; text = 'A new tile for your bag. ' + E.TILE_KINDS[o.k].text; }
			const b = h('button', 'iw-offer b-offer', `${ico}<span><b>${esc(name)}</b>${esc(text)}</span><span class="iw-price">${o.price}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = 'coin';
			if (!can || V.coins < o.price) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'buy', i }));
			p.appendChild(b);
		});
		if (can) {
			const acts = h('div', 'iw-shop-acts');
			const rr = btn(`Reroll <span class="iw-price">${V.reroll}</span>`, 'bal-orange b-reroll', () => ctx.act({ t: 'reroll' })); rr.disabled = V.coins < V.reroll;
			acts.append(rr, btn('Next level', 'bal-green b-next', () => ctx.act({ t: 'next' })));
			p.appendChild(acts);
		}
		el.right.appendChild(p);
		if (ctx.mode === 'normal') el.right.appendChild(h('div', 'iw-hint', `Arrows choose · ${keyLabel('confirm')} buys`));
	}
	const L = flash ? flash.last : V.last;
	if (L) el.right.appendChild(h('div', 'bal-panel iw-lines', `<b>${esc(L.word)} · ${E.fmt(L.score)}</b>${L.lines.map(esc).join('<br>')}${L.pay ? `<br><span class="bal-t-money">Level cleared: +${L.pay} coins</span>` : ''}`));
	const lens = [2, 3, 4, 5, 6, 7, 8].map((n) => `${n}: x${E.LEN_MULT[n] + (V.quills[n] | 0) * E.QUILL.mult(n)}`).join(' · ');
	el.right.appendChild(h('div', 'bal-panel iw-lines', `<b>Mult by word length</b>${lens}`));
}
function confirmSkip() {
	const b = h('div', 'sr-menu');
	b.appendChild(h('p', '', 'Give up one of your words for no score? (For a hand you cannot spell anything with.)'));
	const acts = h('div', 'bal-modal-acts');
	acts.append(btn('Skip a word', 'bal-red b-skip-yes', () => { ctx.closeModal(); sel.length = 0; ctx.act({ t: 'skip' }); }), btn('Back', 'bal-back bal-grey', () => ctx.closeModal()));
	b.appendChild(acts); ctx.modal('Skip?', b);
}
// a word was played: it is shown big for a moment (the player's own, a watcher's, a replay's)
function shown(prev, V) {
	if (!V.last || (prev && prev.last && prev.last.n === V.last.n) || !prev) return;
	endFlash(true);
	flash = { last: V.last, timer: setTimeout(() => endFlash(), 1100) };
	sfx.play('chips1', 1, 0.6);
	if (V.last.pay) setTimeout(() => sfx.coin(), 400);
}
function endFlash(quiet) {
	if (!flash) return;
	clearTimeout(flash.timer); flash = null;
	if (!quiet) { ctx.render(); ctx.settle(); }
}
function action(a, info) {
	const V = ctx.V;
	if (V.phase !== 'play') return false;
	if (a === 'left') { cursor = (cursor - 1 + V.hand.length) % V.hand.length; ctx.render(); return true; }
	if (a === 'right') { cursor = (cursor + 1) % V.hand.length; ctx.render(); return true; }
	if (a === 'up' || a === 'down') return true;
	if (info.repeat) return true;
	if (a === 'confirm') { toggle(cursor); return true; }
	if (a === 'cancel') { if (sel.length) { sel.pop(); sfx.back(); ctx.render(); } return true; }
	if (a === 'secondary') { if (sel.length) playWord(); else sfx.error(); return true; }
	if (a === 'context') { redraw(); return true; }
	return false;
}

ctx = await startSolo({
	id: 'inkwell', name: 'Inkwell', titleArt: { dir: '/inkwell/title/', ground: [64, 64], wide: [300, 118], tall: [120, 112] },
	tagline: 'Spell words. Build your bag. Beat 8 targets.',
	publish: 'publish-inkwell', state: 'inkwell-state', E,
	async load() {
		const res = await fetch('/inkwell/data/words_v' + E.DICT_VERSION + '.txt');
		if (!res.ok) throw new Error('the dictionary did not load');
		E.setWords((await res.text()).split(/\r?\n/).filter(Boolean), E.DICT_VERSION);   // (either line ending: a Windows checkout may hold the file with CRLF)
	},
	howTo: () => `
		<li>Pick tiles from your hand, in order, to spell a word of ${E.MIN_WORD} to ${E.MAX_WORD} letters, and play it.</li>
		<li>A word scores <span class="bal-t-blue">Chips</span> (its letters: rare letters are worth more) x <span class="bal-t-red">Mult</span> (its length: longer words are worth much more).</li>
		<li>Each level gives you ${E.PLAYS} words and ${E.SWAPS} redraws (swap up to ${E.SWAP_MAX} tiles for new ones from your bag). Reach the target before your words run out.</li>
		<li>Clearing a level pays coins (more for words you did not need). The shop sells charms (standing rules, ${E.MAX_CHARMS} at most), quills (a word length scores more for the rest of the run) and special tiles for your bag.</li>
		<li>Clear all ${E.LEVELS} levels to win. A run pays stars for every level cleared.</li>
		<li>Keys: ${keyLabel('left')} ${keyLabel('right')} move along the hand, ${keyLabel('confirm')} picks a tile, ${keyLabel('cancel')} takes the last letter back, ${keyLabel('secondary')} plays the word, ${keyLabel('context')} redraws the picked tiles, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	busy: () => !!flash, skip: () => endFlash(),
	navOn: (V) => V.phase === 'shop',
	lost: (V) => `Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.`,
	lostTitle: 'Out of words',
	overStats: (V) => [['Total score', E.fmt(V.total)], ['Best word', V.bestWord ? esc(V.bestWord) + ' · ' + E.fmt(V.best) : 'none']],
	best: (S) => S.best, bestLabel: 'Best word',
	replayStepMs: 500,
});
window.__inkwell.table = { get sel() { return sel.slice(); }, get cursor() { return cursor; }, get flash() { return !!flash; } };
