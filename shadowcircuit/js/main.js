// Shadow Circuit — the page: the team table on the shared run-game shell (site/solorun.js: the menu, the save, the stars,
// the live broadcast as 'publish-shadowcircuit' with its bet report, the watch page, the replay viewer). The rules are
// engine.js.
//
//   normal run     pick a monster in the shop and Buy it; pick one on your team to Train, Sell or Move it; then Fight.
//                  A signed-in player is handed the team another player fielded at the same point of their run
//                  ('shadows-fight', server/shadows.mjs), and leaves their own for the players after them. A guest, or a
//                  player with no shadow on hand, fights the house team.
//   THE FIGHT      is a Poketactica battle (owner, 2026-12-09): the engine has already played it by Poketactica's rules;
//                  this page shows it in a frame of Poketactica's own page (/poketactica/?auto=<the battle's recipe>),
//                  which plays it on its 3D board and says when it is over. Skipping it changes nothing.
//   keys / a pad   the arrows walk the buttons, confirm picks, secondary fights, context rerolls the shop
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same table from the engine's view, read-only, and show each
//   fight the same way (its recipe is rebuilt from the view).
import * as E from './engine.js';
import * as MP from '/battlecards/mpmode.js';
import { packRecipe } from '/poketactica/js/replay.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

let sel = null;                 // what is picked: {k: 'team' | 'offer', i}
let anim = null;                // the fight being shown: {last, frame, ready, done, timer, onMsg}
let asking = false;             // waiting for a shadow
let speed = 1;
let ctx = null;
const el = {};
const TYPE_COLOR = { Normal: '#9099a1', Fire: '#ff9c54', Water: '#4d90d5', Electric: '#d9b800', Grass: '#63bb5b', Ice: '#5fb9b0', Fighting: '#ce4069', Poison: '#ab6ac8', Ground: '#d97746', Flying: '#7f9bd6', Psychic: '#f97176', Bug: '#90c12c', Rock: '#a89f72', Ghost: '#5269ac', Dragon: '#0a6dc4', Dark: '#5a5366', Steel: '#5a8ea1', Fairy: '#ec8fe6' };
const sprite = (m) => '/overworld/data/pokemon/' + m.sprite;
const typeHtml = (t) => `<span class="gl-type" style="background:${TYPE_COLOR[t] || '#666'}">${esc(t)}</span>`;
const typesHtml = (m) => `<span class="gl-types">${m.types.map(typeHtml).join('')}</span>`;
const stars = (lv) => '★'.repeat(lv);
const FIGHT_WAIT_MS = 20000;    // a battlefield that has not opened by then is skipped (the fight is already decided)

function build(table, c) {
	ctx = c;
	table.classList.add('gl-table');
	el.left = h('div', 'gl-side gl-left'); el.mid = h('div', 'gl-mid'); el.right = h('div', 'gl-side gl-right');
	table.append(el.left, el.mid, el.right);
	sel = null; asking = false;
	try { speed = [1, 2, 4].includes(+localStorage.getItem('magepunk_shadowcircuit_speed')) ? +localStorage.getItem('magepunk_shadowcircuit_speed') : 1; } catch (e) { speed = 1; }
	el.speed = btn('', 'bal-sm bal-grey b-speed', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; el.speed.textContent = 'Speed ' + speed + 'x'; try { localStorage.setItem('magepunk_shadowcircuit_speed', String(speed)); } catch (e) { /* not kept */ } tellFrame(); });
	el.speed.textContent = 'Speed ' + speed + 'x';
	c.el.barExtra.appendChild(el.speed);
}
const shopping = (V) => ctx.mode === 'normal' && V.phase === 'shop' && !anim;
/** One monster's tile. u: {r, lv}; o: {tag, cls, price, nums} */
function unitEl(u, o = {}) {
	const m = E.mon(u.r), b = h(o.tag || 'div', 'gl-unit ' + (o.cls || ''));
	b.innerHTML = `<span class="gl-lv">${stars(u.lv)}</span>${o.price != null ? `<span class="gl-price">${o.price}</span>` : ''}
		<img src="${sprite(m)}" alt="" draggable="false"><span class="gl-name">${esc(m.name)}</span>${typesHtml(m)}<span class="gl-nums">${o.nums || ''}</span>`;
	return b;
}
const numsOf = (u) => { const s = E.statsOf(u); return `Lv ${E.FIG_LEVEL[u.lv]} · HP ${s.maxHP}`; };
function infoHtml(u, price) {
	const m = E.mon(u.r), s = E.statsOf(u), f = E.figurine(u), D = E.dataOf();
	const ability = f.ability ? (D.abilities._names && D.abilities._names[f.ability]) || f.ability : '';
	const moves = f.equipped.map((id) => { const mv = D.moves[id] || { name: id }; return `<div class="gl-move">${typeHtml(mv.type || 'Normal')} ${esc(mv.name || id)}${mv.power ? ` <span class="bal-muted">${mv.power}</span>` : ''}</div>`; }).join('');
	return `<b>${esc(m.name)} ${stars(u.lv)}</b>${typesHtml(m)}
		<div>Level ${E.FIG_LEVEL[u.lv]}${price != null ? ` · <span class="bal-t-money">${price} coins</span>` : ''}</div>
		<div>HP ${s.maxHP} · Atk ${s.atk} · Def ${s.def} · Sp. Atk ${s.spa} · Sp. Def ${s.spd} · Speed ${s.spe}</div>
		<div>Walks ${s.move} tiles${ability ? ' · ' + esc(ability) : ''}</div>
		<div class="gl-trait">Its moves</div>${moves}`;
}
function select(k, i) {
	if (!shopping(ctx.V)) return;
	sel = sel && sel.k === k && sel.i === i ? null : { k, i };
	sfx.select(); ctx.render();
	if (sel) focusOn(k === 'offer' ? '.b-buy' : '.b-train:not([disabled]), .b-sell');
}
/** Put the focus ring on the first button that matches (for keys and pads: a pick leads to what you can do with it). */
function focusOn(selector) {
	if (!ctx.usedKeys) return;
	const list = [...ctx.el.table.querySelectorAll('[data-f]')].filter((b) => !b.disabled && b.offsetParent !== null);
	const at = list.findIndex((b) => b.matches(selector));
	if (at >= 0) { ctx.ui.focus = at; ctx.applyFocus(); }
}
async function fight() {
	const V = ctx.V;
	if (!ctx.canPlay() || asking || V.phase !== 'shop') return;
	const mine = E.teamOf(ctx.S);
	if (!mine.length) { sfx.error(); ctx.toast('Put a monster on your team first'); return; }
	let foe = null, by = '';
	if (MP.hasToken()) {
		asking = true; ctx.render();
		try {
			const res = await Promise.race([MP.call('shadows-fight', { v: E.ROSTER_VERSION, w: V.wins, l: V.losses, team: mine }), new Promise((r) => setTimeout(() => r(null), 3000))]);
			if (res && res.foe) { foe = E.cleanTeam(res.foe); by = foe ? String(res.by || '') : ''; }
		} catch (e) { /* offline: the house team */ }
		asking = false;
	}
	if (!ctx.S || ctx.S.phase !== 'shop') return;
	if (!foe) foe = E.houseTeam(ctx.S.seed, ctx.S.round);
	sel = null;
	const r = ctx.act({ t: 'fight', foe, by });
	if (!r.ok) ctx.render();
}

function render(V) {
	const can = ctx.canPlay() && !asking, shop = shopping(V);
	if (!shop) sel = null;
	if (sel && sel.k === 'team' && !V.team[sel.i]) sel = null;
	if (sel && sel.k === 'offer' && !V.offers[sel.i]) sel = null;
	const myTeam = V.team.filter(Boolean);

	// ---- left
	el.left.innerHTML = '';
	let hearts = ''; for (let i = 0; i < E.HEARTS; i++) hearts += `<span class="${i < V.hearts ? '' : 'off'}">♥</span>`;
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Wins</span><b id="gl-wins">${V.wins}<span class="bal-muted">/${V.levels}</span></b></div>
		<div class="sr-stat"><span>Hearts</span><span class="gl-hearts" id="gl-hearts" data-n="${V.hearts}">${hearts}</span></div>
		<div class="sr-stat"><span>Round</span><b id="gl-round">${V.round}</b></div>
		<div class="sr-stat"><span>Coins</span><b class="bal-t-money" id="gl-coins">${V.coins}</b></div>`));
	el.left.appendChild(h('div', 'bal-panel gl-info', `<b>How a fight goes</b>It is a Poketactica battle. Both teams are set down on a small arena and the computer plays each of them: they walk, pick their moves and strike by Poketactica's rules (types, height, facing). Your team goes out in the order you line it up. You only watch.`));

	// ---- the middle: a fight being shown, or the team and the shop
	if (anim) renderFight();
	else {
		el.mid.innerHTML = '';
		el.mid.appendChild(h('div', 'gl-head', V.phase === 'shop' ? `Round ${V.round}: your team <span class="bal-muted">(first out on the left · ${V.cap} places)</span>` : V.phase === 'won' ? 'The circuit is yours' : 'Your last heart is gone'));
		const row = h('div', 'gl-row gl-team');
		for (let i = 0; i < E.SLOTS; i++) {
			const u = V.team[i];
			let b;
			if (u) b = unitEl(u, { tag: 'button', cls: 'b-slot' + (sel && sel.k === 'team' && sel.i === i ? ' is-sel' : ''), nums: numsOf(u) });
			else b = h('button', 'gl-unit is-empty b-slot' + (i >= V.cap ? ' is-locked' : ''), i >= V.cap ? `🔒<br>round ${1 + 2 * (i - 2)}` : i === 0 ? 'first out' : 'empty');
			b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
			if (u && shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('team', i)); }
			else if (!u && shop && can && i < V.cap && sel && sel.k === 'team') { b.dataset.f = '1'; b.style.cursor = 'pointer'; b.addEventListener('click', () => { const a = sel.i; sel = null; ctx.act({ t: 'move', a, b: i }); }); }
			else b.disabled = true;
			row.appendChild(b);
		}
		el.mid.appendChild(row);
		if (V.phase === 'shop') {
			const acts = h('div', 'gl-acts');
			if (shop && can && sel && sel.k === 'team') {
				const u = V.team[sel.i], cost = E.trainCost(u);
				const tr = btn(cost == null ? 'Top level' : `Train <span class="bal-t-money">${cost}</span>`, 'bal-purple b-train', () => { const r = ctx.act({ t: 'train', at: sel.i }); if (r.ok) focusOn('.b-train:not([disabled]), .b-sell'); }); tr.disabled = cost == null || V.coins < cost;
				const left = btn('◀', 'bal-grey b-left', () => { const a = sel.i; sel = { k: 'team', i: a - 1 }; ctx.act({ t: 'move', a, b: a - 1 }); focusOn('.b-left:not([disabled]), .b-right'); }); left.disabled = sel.i <= 0;
				const right = btn('▶', 'bal-grey b-right', () => { const a = sel.i; sel = { k: 'team', i: a + 1 }; ctx.act({ t: 'move', a, b: a + 1 }); focusOn('.b-right:not([disabled]), .b-left'); }); right.disabled = sel.i >= V.cap - 1;
				acts.append(tr, btn(`Sell <span class="bal-t-money">+${E.sellValue(u)}</span>`, 'bal-red b-sell', () => { const a = sel.i; sel = null; ctx.act({ t: 'sell', at: a }); }), left, right);
			} else if (shop && can && sel && sel.k === 'offer') {
				const o = V.offers[sel.i], full = V.team.findIndex((u, k) => !u && k < V.cap) < 0;
				const b = btn(full ? 'Team full' : `Buy <span class="bal-t-money">${o.price}</span>`, 'bal-green b-buy', () => { const i = sel.i; sel = null; ctx.act({ t: 'buy', i }); }); b.disabled = full || V.coins < o.price;
				acts.append(b);
			}
			if (shop && can) {
				const rr = btn(`Reroll <span class="bal-t-money">${V.reroll}</span>`, 'bal-orange b-reroll', () => { sel = null; ctx.act({ t: 'reroll' }); }); rr.disabled = V.coins < V.reroll;
				const fb = btn('Fight!', 'bal-blue b-fight', () => fight()); fb.disabled = !myTeam.length;
				acts.append(rr, fb);
			} else if (asking) acts.append(h('div', 'gl-label', 'Finding a shadow…'));
			el.mid.appendChild(acts);
			el.mid.appendChild(h('div', 'gl-label', 'Shop'));
			const offers = h('div', 'gl-row gl-shop');
			V.offers.forEach((o, i) => {
				if (!o) { offers.appendChild(h('div', 'gl-unit is-sold')); return; }
				const b = unitEl({ r: o.r, lv: 1 }, { tag: 'button', cls: 'b-offer' + (sel && sel.k === 'offer' && sel.i === i ? ' is-sel' : ''), price: o.price, nums: numsOf({ r: o.r, lv: 1 }) });
				b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
				if (shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('offer', i)); } else b.disabled = true;
				offers.appendChild(b);
			});
			const wrap = h('div', 'bal-panel gl-shop-panel-shop'); wrap.style.padding = '8px'; wrap.appendChild(offers); el.mid.appendChild(wrap);
			if (ctx.mode === 'normal') el.mid.appendChild(h('div', 'gl-hint', `arrows walk · ${keyLabel('confirm')} picks · ${keyLabel('secondary')} fights · ${keyLabel('context')} rerolls · ${keyLabel('menu')} menu`));
		}
	}

	// ---- right: the pick, the last fight
	el.right.innerHTML = '';
	if (shop && sel) {
		const u = sel.k === 'team' ? V.team[sel.i] : { r: V.offers[sel.i].r, lv: 1 };
		el.right.appendChild(h('div', 'bal-panel gl-info', infoHtml(u, sel.k === 'offer' ? V.offers[sel.i].price : null)));
	} else if (shop) el.right.appendChild(h('div', 'bal-panel gl-info', '<b>Pick a monster</b>to see its numbers and its moves.'));
	const L = V.last;
	if (L && !anim) el.right.appendChild(h('div', 'bal-panel gl-info', `<b id="gl-last">${L.win ? 'Won' : 'Lost'} round ${L.round}</b>against ${L.by ? esc(L.by) + "'s shadow" : 'the house team'}: ${L.foe.map((u) => esc(E.mon(u.r).name) + (u.lv > 1 ? ' ' + stars(u.lv) : '')).join(', ')} <span class="bal-muted">(${L.turns} ${L.turns === 1 ? 'turn' : 'turns'})</span>`));
}

// ------------------------------------------------------------------ a fight, shown on Poketactica's board
function renderFight() {
	const L = anim.last;
	// (the frame is put on the page once and left there: taking a frame off the page and putting it back loads it again,
	// which would start the battle over at every redraw of the table)
	if (!anim.box) {
		anim.box = h('div', 'gl-arena');
		anim.head = h('div', 'gl-head');
		anim.note = h('div', 'gl-label gl-say');
		anim.acts = h('div', 'gl-acts');
		anim.box.append(anim.frame);
		anim.acts.appendChild(btn(`Skip <span class="bal-key">${keyLabel('confirm')}</span>`, 'bal-sm bal-grey b-skip-fight', () => endFight()));
		el.mid.innerHTML = '';
		el.mid.append(anim.head, anim.box, anim.note, anim.acts);
	}
	anim.head.innerHTML = anim.done ? `<span class="gl-result ${L.win ? 'bal-t-green' : 'bal-t-red'}" id="gl-result">${L.win ? 'You win!' : 'You lose'}</span>` : `Round ${L.round} · your team (blue) against ${L.by ? esc(L.by) + "'s shadow" : 'the house team'}`;
	anim.note.textContent = anim.done ? '' : anim.ready ? 'The computer plays both teams.' : 'Opening the battlefield…';
	anim.acts.style.visibility = anim.done ? 'hidden' : '';
}
function tellFrame() { if (anim && anim.frame && anim.frame.contentWindow) { try { anim.frame.contentWindow.postMessage({ t: 'poketactica-auto-speed', speed }, location.origin); } catch (e) { /* not there yet */ } } }
function startFight(last) {
	endFight(true);
	const frame = document.createElement('iframe');
	frame.className = 'gl-frame'; frame.title = 'The fight, on a Poketactica battlefield'; frame.setAttribute('scrolling', 'no');
	const a = anim = { last, frame, ready: false, done: false, timer: null, onMsg: null, box: null };
	a.onMsg = (ev) => {
		if (anim !== a || ev.origin !== location.origin || ev.source !== frame.contentWindow || !ev.data || ev.data.t !== 'poketactica-auto') return;
		if (ev.data.ready) { a.ready = true; clearTimeout(a.timer); a.timer = setTimeout(() => { if (anim === a) endFight(); }, 600000); tellFrame(); ctx.render(); }
		if (ev.data.done && !a.done) {
			a.done = true; clearTimeout(a.timer);
			if (last.win) sfx.win(); else sfx.error();
			ctx.render();
			a.timer = setTimeout(() => { if (anim === a) endFight(); }, 1800);
		}
	};
	addEventListener('message', a.onMsg);
	a.timer = setTimeout(() => { if (anim === a && !a.ready) endFight(); }, FIGHT_WAIT_MS);
	packRecipe(E.fightRecipe(last)).then((code) => { if (anim === a) frame.src = '/poketactica/?auto=' + encodeURIComponent(code) + '&speed=' + speed; }).catch(() => { if (anim === a) endFight(); });
}
function endFight(quiet) {
	if (!anim) return;
	clearTimeout(anim.timer); removeEventListener('message', anim.onMsg);
	if (anim.frame) { try { anim.frame.src = 'about:blank'; } catch (e) { /* gone */ } anim.frame.remove(); }
	anim = null;
	if (!quiet) { ctx.render(); ctx.settle(); }
}
function shown(prev, V) {
	if (!prev || !V.last || (prev.last && prev.last.n === V.last.n)) return;
	startFight(V.last);
}
function action(a, info) {
	const V = ctx.V;
	if (V.phase !== 'shop' || info.repeat) return false;
	if (a === 'secondary') { fight(); return true; }
	if (a === 'context') { if (V.coins >= V.reroll) { sel = null; ctx.act({ t: 'reroll' }); } else sfx.error(); return true; }
	if (a === 'cancel' && sel) { sel = null; sfx.back(); ctx.render(); return true; }
	return false;
}

ctx = await startSolo({
	id: 'shadowcircuit', name: 'Shadow Circuit', tagline: 'Build a team. Fight the shadows of other players. Win 8.',
	publish: 'publish-shadowcircuit', state: 'shadowcircuit-state', E,
	async load() {
		const J = async (u) => { const res = await fetch(u); if (!res.ok) throw new Error(u + ' did not load'); return res.json(); };
		const [species, abilities, extra, moves, shapes, abilityShapes, rows] = await Promise.all([
			J('/overworld/data/species_battle.json'), J('/overworld/data/species_abilities.json'), J('/overworld/data/species_extra.json'), J('/overworld/data/moves_battle.json'),
			J('/poketactica/data/move_shapes.json'), J('/poketactica/data/ability_shapes.json'), J('/shadowcircuit/data/roster_v' + E.ROSTER_VERSION + '.json')]);
		E.setData({ species, abilities, extra, moves, shapes, abilityShapes }, rows, E.ROSTER_VERSION);
	},
	howTo: () => `
		<li>Buy monsters from the shop and line them up. You start with 3 places; a 4th opens in round 3 and a 5th in round 5.</li>
		<li>Press Fight. Your team meets the <b>shadow</b> of a team another player fielded at the same point of their own run (a house team if there is none, or if you are not signed in).</li>
		<li>The fight is a <b>Poketactica battle</b>: both teams are set down on a small arena and the computer plays each of them by Poketactica's rules. They walk, choose their moves and strike; types, height and facing all count. You watch (or skip: the result is the same).</li>
		<li>Your team goes onto the arena in the order you line it up: the first on the left is the first out.</li>
		<li>Train a monster (twice at most) to raise its level: 20, then 32, then 45. A higher level means better numbers and later moves.</li>
		<li>Every round you get ${E.ROUND_COINS} coins, and ${E.WIN_COINS} more after a win. Selling gives back half of what a monster cost you.</li>
		<li>Win ${E.LEVELS} fights before you lose ${E.HEARTS}. A run pays stars for every fight won.</li>
		<li>Keys: the arrows walk the buttons, ${keyLabel('confirm')} picks (and skips a fight), ${keyLabel('cancel')} lets go, ${keyLabel('secondary')} fights, ${keyLabel('context')} rerolls the shop, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	busy: () => !!anim, skip: () => endFight(),
	navOn: (V) => V.phase === 'shop',
	lost: (V) => `Your third loss came in round ${V.last ? V.last.round : V.round}, with ${V.wins} ${V.wins === 1 ? 'win' : 'wins'}.`,
	lostTitle: 'Out of hearts',
	overStats: (V) => [['Fights won', V.wins + '/' + V.levels], ['Rounds played', String(V.last ? V.last.round : 0)]],
	best: (S) => S.wins, bestLabel: 'Most wins',
	replayStepMs: 450,
});
window.__shadowcircuit.table = { get sel() { return sel && { ...sel }; }, get anim() { return anim && { ready: anim.ready, done: anim.done, src: anim.frame ? anim.frame.src : '' }; }, get asking() { return asking; }, fight: () => fight() };
