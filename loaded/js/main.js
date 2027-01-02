// Loaded — the page: the dice table on the shared run-game shell (site/solorun.js: the menu, the save, the stars, the
// live broadcast as 'publish-loaded' with its bet report, the watch page, the replay viewer). The rules are engine.js.
//
//   normal run     click (or tap) a die to keep it, Roll rolls the rest again, Score scores the dice as they lie
//   keys / a pad   left / right move along the dice, confirm keeps or lets go, secondary rolls, context scores
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same table from the engine's view, read-only
import * as E from './engine.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

const keep = new Set();         // the dice kept (not rolled again), a normal run only
let cursor = 0;                 // the die the keys are on
let place = null;               // a loaded die being bought: {i: offer, at: the die it replaces}
let anim = null;                // {kind: 'roll', dice: [positions], timer} | {kind: 'score', last, timer}
let ctx = null;
const el = {};
const multText = (m) => String(Math.round(m * 100) / 100);
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const pipsHtml = (v) => { let s = ''; for (let i = 0; i < 9; i++) s += PIPS[v].includes(i) ? '<i></i>' : '<i class="off"></i>'; return s; };
const trainText = (id, lv = 1) => `${E.COMBOS[id].name}: +${lv * E.TRAIN.chips} Chips, +${lv * E.TRAIN.mult} Mult`;

function build(table, c) {
	ctx = c;
	table.classList.add('ld-table');
	el.left = h('div', 'ld-side ld-left'); el.mid = h('div', 'ld-mid'); el.right = h('div', 'ld-side ld-right');
	table.append(el.left, el.mid, el.right);
	keep.clear(); cursor = 0; place = null;
}
const playing = (V) => ctx.mode === 'normal' && V.phase === 'play' && !anim;
function toggle(i) {
	if (!ctx.canPlay() || ctx.V.phase !== 'play') return;
	if (keep.has(i)) keep.delete(i); else keep.add(i);
	sfx.select(); ctx.render();
}
function rollAgain() {
	const dice = [0, 1, 2, 3, 4].filter((i) => !keep.has(i));
	if (!dice.length) { sfx.error(); ctx.toast('Every die is kept: let one go, or score'); return; }
	ctx.act({ t: 'roll', dice });
}
function scoreNow() { ctx.act({ t: 'score' }); }
function pickOffer(i) {
	const V = ctx.V, o = V.offers[i];
	if (!ctx.canPlay() || !o) return;
	if (place && place.i === i) { place = null; ctx.render(); return; }
	if (o.t !== 'die') { ctx.act({ t: 'buy', i }); return; }
	place = { i, at: Math.max(0, V.dice.indexOf('plain')) }; ctx.render();
}
function confirmPlace() { if (!place) return; const a = { t: 'buy', i: place.i, at: place.at }; place = null; const r = ctx.act(a); if (!r.ok) ctx.render(); }

function render(V) {
	const scoring = anim && anim.kind === 'score', shop = V.phase === 'shop' && !scoring, can = ctx.canPlay();
	if (!shop) place = null;
	const L = scoring ? anim.last : null;
	const now = L || (V.phase === 'play' ? V.now : null);

	// ---- left
	el.left.innerHTML = '';
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Level</span><b id="ld-level">${V.level}<span class="bal-muted">/${V.levels}</span></b></div>
		<div class="sr-stat"><span>Target</span><b class="bal-t-attn" id="ld-target">${E.fmt(V.target)}</b></div>
		<div class="sr-stat"><span>Score</span><b id="ld-score">${E.fmt(V.score)}</b></div>
		<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${Math.min(100, (100 * V.score) / V.target)}%"></div></div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="ld-calc"><span class="ld-chips" id="ld-chips">${now ? E.fmt(now.chips) : 0}</span><span>x</span><span class="ld-mult" id="ld-mult">${now ? multText(now.mult) : 0}</span></div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Turns</span><b class="bal-t-blue" id="ld-turns">${V.turns}</b></div>
		<div class="sr-stat"><span>Rolls</span><b class="bal-t-red" id="ld-rolls">${V.phase === 'play' ? V.rolls : 0}</b></div>
		<div class="sr-stat"><span>Coins</span><b class="bal-t-money" id="ld-coins">${V.coins}</b></div>`));
	const ch = h('div', 'bal-panel');
	ch.appendChild(h('div', 'sr-stat', `<span>Charms</span><span class="bal-muted">${V.charms.length}/${E.MAX_CHARMS}</span>`));
	const list = h('div', 'ld-charms');
	V.charms.forEach((id, i) => {
		const c = E.CHARMS[id], sell = shop && can && !place;
		const row = h(sell ? 'button' : 'div', 'ld-charm', `<b>${esc(c.name)}${sell ? ` <span class="ld-price">sell +${Math.floor(c.price / 2)}</span>` : ''}</b>${esc(c.text)}`);
		if (sell) { row.type = 'button'; row.dataset.f = '1'; row.dataset.sfx = 'coin'; row.classList.add('b-sell'); row.addEventListener('click', () => ctx.act({ t: 'sell', i })); }
		list.appendChild(row);
	});
	if (!V.charms.length) list.appendChild(h('div', 'bal-muted', 'None yet: the shop sells them.'));
	ch.appendChild(list); el.left.appendChild(ch);

	// ---- the middle: the combo, the dice, the buttons
	el.mid.innerHTML = '';
	const head = h('div', 'ld-combo'), sub = h('div', 'ld-sub');
	if (L) { head.innerHTML = `<span class="bal-t-attn" id="ld-flash">${esc(L.name)}</span>`; sub.innerHTML = `<span class="bal-t-blue">${E.fmt(L.chips)}</span> x <span class="bal-t-red">${multText(L.mult)}</span> = <span class="bal-t-attn" id="ld-flash-score">${E.fmt(L.score)}</span>`; }
	else if (shop) { head.textContent = place ? 'Pick the die it replaces' : `Level ${V.level} cleared`; sub.innerHTML = place ? esc(E.DICE_KINDS[V.offers[place.i].id].name + ': ' + E.DICE_KINDS[V.offers[place.i].id].text) : 'Your dice'; }
	else if (V.phase === 'play' && now) { head.innerHTML = `<span id="ld-now">${esc(now.name)}</span>`; sub.innerHTML = `would score <span class="bal-t-attn" id="ld-would">${E.fmt(now.score)}</span>`; }
	el.mid.append(head, sub);
	const row = h('div', 'ld-dice');
	const kinds = L ? L.dice.map((d) => d.k) : V.dice, shownV = L ? L.dice.map((d) => d.v) : V.shown, used = now ? now.used : [];
	for (let i = 0; i < E.DICE; i++) {
		const slot = h('div', 'ld-slot'), kept = playing(V) && keep.has(i);
		let cls = 'ld-die b-die k-' + kinds[i];
		if (kept) cls += ' is-kept';
		if (L) cls += used.includes(i) ? ' is-in' : ' is-out';
		if (anim && anim.kind === 'roll' && anim.dice.includes(i)) cls += ' is-rolling';
		if (place && place.at === i) cls += ' is-target';
		if (playing(V) && ctx.usedKeys && i === cursor) cls += ' is-cursor';
		const d = h('button', cls, pipsHtml(shownV[i]));
		d.type = 'button'; d.dataset.i = i; d.dataset.v = shownV[i]; d.dataset.sfx = 'none'; d.setAttribute('aria-label', 'Die ' + (i + 1) + ': ' + shownV[i] + (kept ? ', kept' : ''));
		if (!(can && (playing(V) || place))) d.disabled = true;
		// (a mouse click on a die swaps the new one in at once; a tap chooses it, and "Swap it in" confirms)
		d.addEventListener('click', (ev) => { if (place) { place.at = i; if (ev.pointerType === 'touch') ctx.render(); else confirmPlace(); } else { cursor = i; toggle(i); } });
		slot.appendChild(d);
		slot.appendChild(h('div', 'ld-tag' + (kept ? ' is-kept' : ''), kept ? 'KEPT' : kinds[i] === 'plain' ? '' : esc(E.DICE_KINDS[kinds[i]].name)));
		row.appendChild(slot);
	}
	el.mid.appendChild(row);
	if (playing(V) && can) {
		const acts = h('div', 'ld-acts');
		const rb = btn(`Roll <span class="bal-muted">${V.rolls}</span>`, 'bal-red b-roll', () => rollAgain()); rb.disabled = V.rolls <= 0 || keep.size >= E.DICE;
		acts.append(rb, btn('Score', 'bal-blue b-score', () => scoreNow()));
		el.mid.appendChild(acts);
		el.mid.appendChild(h('div', 'ld-hint', `Pick the dice to keep, roll the rest · ${keyLabel('left')} ${keyLabel('right')} move · ${keyLabel('confirm')} keep · ${keyLabel('secondary')} roll · ${keyLabel('context')} score · ${keyLabel('menu')} menu`));
	} else if (place && can) {
		const acts = h('div', 'ld-acts');
		acts.append(btn('Swap it in', 'bal-green b-place', () => confirmPlace()), btn('Back', 'bal-back bal-grey b-place-back', () => { place = null; ctx.render(); }));
		el.mid.appendChild(acts);
		el.mid.appendChild(h('div', 'ld-hint', `${keyLabel('left')} ${keyLabel('right')} choose · ${keyLabel('confirm')} swaps it in · ${keyLabel('cancel')} goes back`));
	}

	// ---- right: the shop, how the last turn added up, the combos
	el.right.innerHTML = '';
	if (shop) {
		const p = h('div', 'bal-panel ld-shop');
		p.appendChild(h('div', 'bal-h3', 'Shop'));
		V.offers.forEach((o, i) => {
			if (!o) { p.appendChild(h('div', 'ld-offer is-sold')); return; }
			let ico, name, text;
			if (o.t === 'charm') { ico = '<span class="ld-ico">✦</span>'; name = E.CHARMS[o.id].name; text = E.CHARMS[o.id].text; }
			else if (o.t === 'train') { ico = '<span class="ld-ico is-train">▲</span>'; name = 'Training'; text = trainText(o.id) + ', for the run'; }
			else { ico = '<span class="ld-ico is-die">⚅</span>'; name = E.DICE_KINDS[o.id].name; text = E.DICE_KINDS[o.id].text + '. It replaces one of your dice'; }
			const b = h('button', 'ld-offer b-offer' + (place && place.i === i ? ' is-picked' : ''), `${ico}<span><b>${esc(name)}</b>${esc(text)}</span><span class="ld-price">${o.price}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = o.t === 'die' ? 'press' : 'coin';
			if (!can || V.coins < o.price || (place && place.i !== i)) b.disabled = true;
			b.addEventListener('click', () => pickOffer(i));
			p.appendChild(b);
		});
		if (can && !place) {
			const acts = h('div', 'ld-shop-acts');
			const rr = btn(`Reroll <span class="ld-price">${V.reroll}</span>`, 'bal-orange b-reroll', () => ctx.act({ t: 'reroll' })); rr.disabled = V.coins < V.reroll;
			acts.append(rr, btn('Next level', 'bal-green b-next', () => ctx.act({ t: 'next' })));
			p.appendChild(acts);
		}
		el.right.appendChild(p);
		if (ctx.mode === 'normal' && !place) el.right.appendChild(h('div', 'ld-hint', `Arrows choose · ${keyLabel('confirm')} buys`));
	}
	const last = L || V.last;
	if (last) el.right.appendChild(h('div', 'bal-panel ld-lines', `<b>${esc(last.name)} · ${E.fmt(last.score)}</b>${last.lines.map(esc).join('<br>')}${last.pay && !scoring ? `<br><span class="bal-t-money">Level cleared: +${last.pay} coins</span>` : ''}`));
	const table = E.COMBO_ORDER.map((id) => { const C = E.COMBOS[id], lv = V.train[id] | 0; return `<span class="${now && now.id === id ? 'is-now' : ''}">${esc(C.name)}${lv ? ' <span class="bal-muted">lv ' + (lv + 1) + '</span>' : ''}</span><span class="${now && now.id === id ? 'is-now' : ''}">${C.chips + lv * E.TRAIN.chips} x ${C.mult + lv * E.TRAIN.mult}</span>`; }).join('');
	el.right.appendChild(h('div', 'bal-panel', `<div class="ld-combos" id="ld-combos">${table}</div><div class="ld-hint">+${E.PIP_CHIPS} Chips for each pip in the combo</div>`));
}
// what just happened is shown for a moment: dice tumbling, or the turn that was scored
function shown(prev, V, how, c, a) {
	if (!prev) return;
	endAnim(true);
	if (V.last && (!prev.last || prev.last.n !== V.last.n)) {
		keep.clear();
		anim = { kind: 'score', last: V.last, timer: setTimeout(() => { anim = null; if (V.phase === 'play') tumble([0, 1, 2, 3, 4]); else { ctx.render(); ctx.settle(); } }, 1200) };
		sfx.play('chips1', 1, 0.6); if (V.last.pay) setTimeout(() => sfx.coin(), 500);
	} else if (V.throws !== prev.throws && V.phase === 'play') {
		const dice = a && a.t === 'roll' ? a.dice : V.level !== prev.level ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4].filter((i) => V.shown[i] !== prev.shown[i]);
		if (V.level !== prev.level) keep.clear();
		tumble(dice, true);
	}
}
function tumble(dice, quiet) {
	if (!dice.length) { if (!quiet) { ctx.render(); ctx.settle(); } return; }
	anim = { kind: 'roll', dice, timer: setTimeout(() => { anim = null; ctx.render(); ctx.settle(); }, 460) };
	sfx.play('cardSlide1', 1.2, 0.7);
	if (!quiet) ctx.render();
}
function endAnim(quiet) {
	if (!anim) return;
	clearTimeout(anim.timer); anim = null;
	if (!quiet) { ctx.render(); ctx.settle(); }
}
function action(a, info) {
	const V = ctx.V;
	if (V.phase === 'shop' && place) {
		if (a === 'left') { place.at = (place.at + E.DICE - 1) % E.DICE; ctx.render(); return true; }
		if (a === 'right') { place.at = (place.at + 1) % E.DICE; ctx.render(); return true; }
		if (a === 'up' || a === 'down') return true;
		if (a === 'confirm' && !info.repeat) { confirmPlace(); return true; }
		if (a === 'cancel' && !info.repeat) { place = null; sfx.back(); ctx.render(); return true; }
		return false;
	}
	if (V.phase !== 'play') return false;
	if (a === 'left') { cursor = (cursor + E.DICE - 1) % E.DICE; ctx.render(); return true; }
	if (a === 'right') { cursor = (cursor + 1) % E.DICE; ctx.render(); return true; }
	if (a === 'up' || a === 'down') return true;
	if (info.repeat) return true;
	if (a === 'confirm') { toggle(cursor); return true; }
	if (a === 'secondary') { rollAgain(); return true; }
	if (a === 'context') { scoreNow(); return true; }
	return false;
}

ctx = await startSolo({
	id: 'loaded', name: 'Loaded', titleArt: { dir: '/loaded/title/', ground: [64, 64], top: [48, 16], wide: [300, 118], tall: [120, 112] },
	tagline: 'Roll. Keep. Score. Load your dice. Beat 8 targets.',
	publish: 'publish-loaded', state: 'loaded-state', E,
	howTo: () => `
		<li>Each turn your 5 dice are rolled. Pick the dice to keep and roll the rest again, up to ${E.ROLLS} times. Then score.</li>
		<li>The best combo your dice make gives <span class="bal-t-blue">Chips</span> and <span class="bal-t-red">Mult</span>, and every pip on the dice in the combo adds ${E.PIP_CHIPS} Chips. The turn scores Chips x Mult. The table of combos is beside the dice.</li>
		<li>Each level gives you ${E.TURNS} turns. Reach the target before they run out.</li>
		<li>Clearing a level pays coins (more for turns you did not need). The shop sells charms (standing rules, ${E.MAX_CHARMS} at most), training (a combo scores more for the rest of the run) and loaded dice, which replace one of your 5.</li>
		<li>Clear all ${E.LEVELS} levels to win. A run pays stars for every level cleared.</li>
		<li>Keys: ${keyLabel('left')} ${keyLabel('right')} move along the dice, ${keyLabel('confirm')} keeps a die or lets it go, ${keyLabel('secondary')} rolls, ${keyLabel('context')} scores, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	busy: () => !!anim, skip: () => endAnim(),
	navOn: (V) => V.phase === 'shop' && !place,
	lost: (V) => `Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.`,
	lostTitle: 'Out of turns',
	overStats: (V) => [['Total score', E.fmt(V.total)], ['Best turn', E.fmt(V.best)]],
	best: (S) => S.best, bestLabel: 'Best turn',
	replayStepMs: 500,
});
window.__loaded.table = { get keep() { return [...keep].sort(); }, get cursor() { return cursor; }, get place() { return place && { ...place }; }, get anim() { return anim && anim.kind; } };
