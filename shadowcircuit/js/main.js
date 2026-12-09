// Shadow Circuit — the page: the team table on the shared run-game shell (site/solorun.js: the menu, the save, the stars,
// the live broadcast as 'publish-shadowcircuit' with its bet report, the watch page, the replay viewer). The rules are
// engine.js.
//
//   normal run     pick a monster in the shop and Buy it; pick one on your team to Train, Sell or Move it; then Fight.
//                  A signed-in player is handed the team another player fielded at the same point of their run
//                  ('shadows-fight', server/shadows.mjs), and leaves their own for the players after them. A guest, or a
//                  player with no shadow on hand, fights the house team.
//   keys / a pad   the arrows walk the buttons, confirm picks, secondary fights, context rerolls the shop
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same table from the engine's view, read-only. A fight is
//   re-simulated by whoever shows it (engine simulate), so the watcher sees the same blows.
import * as E from './engine.js';
import * as MP from '/battlecards/mpmode.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

let sel = null;                 // what is picked: {k: 'team' | 'offer', i}
let anim = null;                // the fight being shown: {last, sim, k, hp: [[..],[..]], acting, hit, floats, done, timer}
let asking = false;             // waiting for a shadow
let speed = 1;
let ctx = null;
const el = {};
const TYPE_COLOR = { Normal: '#9099a1', Fire: '#ff9c54', Water: '#4d90d5', Electric: '#d9b800', Grass: '#63bb5b', Ice: '#5fb9b0', Fighting: '#ce4069', Poison: '#ab6ac8', Ground: '#d97746', Flying: '#7f9bd6', Psychic: '#f97176', Bug: '#90c12c', Rock: '#a89f72', Ghost: '#5269ac', Dragon: '#0a6dc4', Dark: '#5a5366', Steel: '#5a8ea1', Fairy: '#ec8fe6' };
const sprite = (m) => '/overworld/data/pokemon/' + m.sprite;
const typesHtml = (m) => `<span class="gl-types">${m.types.map((t) => `<span class="gl-type" style="background:${TYPE_COLOR[t] || '#666'}">${t}</span>`).join('')}</span>`;
const stars = (lv) => '★'.repeat(lv);
const statsOf = (u, team) => { const f = E.fighters(team && team.length ? team : [u]); return f[team ? team.findIndex((x) => x === u) : 0] || f[0]; };

function build(table, c) {
	ctx = c;
	table.classList.add('gl-table');
	el.left = h('div', 'gl-side gl-left'); el.mid = h('div', 'gl-mid'); el.right = h('div', 'gl-side gl-right');
	table.append(el.left, el.mid, el.right);
	sel = null; asking = false;
	try { speed = [1, 2, 4].includes(+localStorage.getItem('magepunk_shadowcircuit_speed')) ? +localStorage.getItem('magepunk_shadowcircuit_speed') : 1; } catch (e) { speed = 1; }
	el.speed = btn('', 'bal-sm bal-grey b-speed', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; el.speed.textContent = 'Speed ' + speed + 'x'; try { localStorage.setItem('magepunk_shadowcircuit_speed', String(speed)); } catch (e) { /* not kept */ } });
	el.speed.textContent = 'Speed ' + speed + 'x';
	c.el.barExtra.appendChild(el.speed);
}
const shopping = (V) => ctx.mode === 'normal' && V.phase === 'shop' && !anim;
/** One monster's tile. u: {r, lv}; o: {cls, lv, price, pack, hp: [now, max], extra} */
function unitEl(u, o = {}) {
	const m = E.mon(u.r), b = h(o.tag || 'div', 'gl-unit ' + (o.cls || ''));
	b.innerHTML = `<span class="gl-lv">${stars(u.lv)}</span>${o.price != null ? `<span class="gl-price">${o.price}</span>` : o.pack ? '<span class="gl-pack">+pack</span>' : ''}
		<img src="${sprite(m)}" alt="" draggable="false"><span class="gl-name">${esc(m.name)}</span>${typesHtml(m)}` +
		(o.hp ? `<span class="gl-hp"><i style="width:${Math.max(0, (100 * o.hp[0]) / o.hp[1])}%"></i></span>` : `<span class="gl-nums">${o.nums || ''}</span>`) + (o.extra || '');
	return b;
}
function infoHtml(u, team, price) {
	const m = E.mon(u.r), f = statsOf(u, team), T = E.TRAITS[m.types[0]];
	return `<b>${esc(m.name)} ${stars(u.lv)}</b>${typesHtml(m)}
		<div>HP ${f.max} · Attack ${Math.round(f.atk)} · Defense ${Math.round(f.def)} · Speed ${f.spe}${price != null ? ` · <span class="bal-t-money">${price} coins</span>` : ''}</div>
		<div class="gl-trait"><span class="bal-t-attn">${esc(T.name)}</span> (${esc(m.types[0])}): ${esc(T.text)}</div>` +
		(f.pack ? `<div class="bal-t-green">Pack: shares a type with a teammate, +${Math.round(E.PACK_BONUS * 100)}% Attack and Defense</div>` : '');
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
			const res = await Promise.race([MP.call('shadows-fight', { w: V.wins, l: V.losses, team: mine }), new Promise((r) => setTimeout(() => r(null), 3000))]);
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
	el.left.appendChild(h('div', 'bal-panel gl-info', `<b>How a fight goes</b>The fastest monster strikes first. Each strikes the enemy at the front of the line. A monster's first type gives it a trait, and decides how hard it hits each type. Monsters that share a type with a teammate get +${Math.round(E.PACK_BONUS * 100)}% Attack and Defense.`));

	// ---- the middle: a fight being shown, or the team and the shop
	el.mid.innerHTML = '';
	if (anim) renderFight(V);
	else {
		el.mid.appendChild(h('div', 'gl-head', V.phase === 'shop' ? `Round ${V.round}: your team <span class="bal-muted">(front first · ${V.cap} places)</span>` : V.phase === 'won' ? 'The league is yours' : 'Your last heart is gone'));
		const row = h('div', 'gl-row gl-team');
		for (let i = 0; i < E.SLOTS; i++) {
			const u = V.team[i];
			let b;
			if (u) {
				const f = statsOf(u, myTeam);
				b = unitEl(u, { tag: 'button', cls: 'b-slot' + (sel && sel.k === 'team' && sel.i === i ? ' is-sel' : ''), pack: f.pack, nums: `${f.max} · ${Math.round(f.atk)} · ${Math.round(f.def)} · ${f.spe}` });
			} else {
				b = h('button', 'gl-unit is-empty b-slot' + (i >= V.cap ? ' is-locked' : ''), i >= V.cap ? `🔒<br>round ${1 + 2 * (i - 2)}` : i === 0 ? 'front' : 'empty');
			}
			b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
			if (u && shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('team', i)); }
			else if (!u && shop && can && i < V.cap && sel && sel.k === 'team') { b.dataset.f = '1'; b.addEventListener('click', () => { const a = sel.i; sel = null; ctx.act({ t: 'move', a, b: i }); }); b.classList.remove('is-empty'); b.classList.add('is-empty'); b.style.cursor = 'pointer'; }
			else b.disabled = true;
			row.appendChild(b);
		}
		el.mid.appendChild(row);
		if (V.phase === 'shop') {
			// what can be done with the pick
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
			const offers = h('div', 'gl-row gl-shop bal-panel-shop');
			V.offers.forEach((o, i) => {
				if (!o) { offers.appendChild(h('div', 'gl-unit is-sold')); return; }
				const m = E.mon(o.r), b = unitEl({ r: o.r, lv: 1 }, { tag: 'button', cls: 'b-offer' + (sel && sel.k === 'offer' && sel.i === i ? ' is-sel' : ''), price: o.price, nums: `${Math.round(m.hp * 2.5)} · ${m.atk} · ${m.def} · ${m.spe}` });
				b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
				if (shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('offer', i)); } else b.disabled = true;
				offers.appendChild(b);
			});
			const wrap = h('div', 'bal-panel gl-shop-panel-shop'); wrap.style.padding = '8px'; wrap.appendChild(offers); el.mid.appendChild(wrap);
			if (ctx.mode === 'normal') el.mid.appendChild(h('div', 'gl-hint', `HP · Attack · Defense · Speed under each monster · arrows walk · ${keyLabel('confirm')} picks · ${keyLabel('secondary')} fights · ${keyLabel('context')} rerolls · ${keyLabel('menu')} menu`));
		}
	}

	// ---- right: the pick, the last fight
	el.right.innerHTML = '';
	if (shop && sel) {
		const u = sel.k === 'team' ? V.team[sel.i] : { r: V.offers[sel.i].r, lv: 1 };
		el.right.appendChild(h('div', 'bal-panel gl-info', infoHtml(u, sel.k === 'team' ? myTeam : [...myTeam, u], sel.k === 'offer' ? V.offers[sel.i].price : null)));
	} else if (shop) el.right.appendChild(h('div', 'bal-panel gl-info', '<b>Pick a monster</b>to see its numbers and its trait.'));
	const L = V.last;
	if (L && !anim) el.right.appendChild(h('div', 'bal-panel gl-info', `<b id="gl-last">${L.win ? 'Won' : 'Lost'} round ${L.round}</b>against ${L.by ? esc(L.by) + "'s shadow" : 'the house team'}: ${L.foe.map((u) => esc(E.mon(u.r).name) + (u.lv > 1 ? ' ' + stars(u.lv) : '')).join(', ')}`));
}

// ------------------------------------------------------------------ a fight, shown blow by blow
function renderFight() {
	const L = anim.last, F = anim.fighters;
	el.mid.appendChild(h('div', 'gl-head', anim.done ? `<span class="gl-result ${L.win ? 'bal-t-green' : 'bal-t-red'}" id="gl-result">${L.win ? 'You win!' : 'You lose'}</span>` : `Round ${L.round} · ${L.by ? esc(L.by) + "'s shadow" : 'the house team'}`));
	el.mid.appendChild(h('div', 'gl-label gl-say', anim.say || '&nbsp;'));
	for (const s of [1, 0]) {
		const row = h('div', 'gl-row gl-side-' + s);
		(s ? L.foe : L.mine).forEach((u, i) => {
			const f = F[s][i], hp = anim.hp[s][i];
			let cls = 'b-fighter' + (hp <= 0 ? ' is-down' : '');
			if (anim.acting && anim.acting[0] === s && anim.acting[1] === i) cls += ' is-acting';
			if (anim.hit.some((x) => x[0] === s && x[1] === i)) cls += ' is-hit';
			const fl = anim.floats.filter((x) => x.s === s && x.i === i).map((x) => `<span class="gl-float ${x.cls}">${x.text}</span>`).join('');
			const e = unitEl(u, { cls, hp: [hp, f.max], extra: fl });
			e.dataset.s = s; e.dataset.i = i; e.dataset.hp = hp;
			row.appendChild(e);
		});
		el.mid.appendChild(row);
		el.mid.appendChild(h('div', 'gl-label', s ? 'their team (front first)' : 'your team'));
	}
}
function startFight(last) {
	endFight(true);
	const sim = E.simulate(last.mine, last.foe, last.bseed), F = [E.fighters(last.mine), E.fighters(last.foe)];
	anim = { last, sim, fighters: F, k: 0, hp: F.map((t) => t.map((u) => u.max)), acting: null, hit: [], floats: [], say: '', done: false, timer: null };
	tick();
}
function tick() {
	if (!anim) return;
	const log = anim.sim.log;
	anim.hit = []; anim.floats = []; anim.acting = null;
	// one beat: a round marker, or one strike with everything it set off (burns, heals, faints)
	let beat = false;
	while (anim.k < log.length) {
		const r = log[anim.k];
		if (r[0] === 'r') { if (beat) break; anim.say = 'Round ' + r[1]; anim.k++; continue; }
		if (r[0] === 'a') {
			if (beat) break;
			beat = true; anim.acting = [r[1], r[2]];
			if (r[8]) anim.floats.push({ s: r[3], i: r[4], text: 'dodged', cls: 'is-weak' });
			else { anim.hp[r[3]][r[4]] = r[6]; anim.hit.push([r[3], r[4]]); anim.floats.push({ s: r[3], i: r[4], text: '-' + r[5], cls: r[7] > 1 ? 'is-big' : r[7] < 1 ? 'is-weak' : '' }); }
			const a = E.mon((r[1] ? anim.last.foe : anim.last.mine)[r[2]].r), v = E.mon((r[3] ? anim.last.foe : anim.last.mine)[r[4]].r);
			anim.say = `${esc(a.name)} strikes ${esc(v.name)}` + (r[8] ? ': dodged' : r[7] > 1 ? ': it hits hard' : r[7] < 1 ? ': it barely hurts' : '');
		} else if (r[0] === 'b' || r[0] === 'p') { anim.hp[r[1]][r[2]] = r[4]; anim.hit.push([r[1], r[2]]); anim.floats.push({ s: r[1], i: r[2], text: '-' + r[3], cls: 'is-weak' }); beat = true; }
		else if (r[0] === 'h') { anim.hp[r[1]][r[2]] = r[4]; anim.floats.push({ s: r[1], i: r[2], text: '+' + r[3], cls: 'is-heal' }); beat = true; }
		else if (r[0] === 'k') anim.hp[r[1]][r[2]] = 0;
		anim.k++;
	}
	if (!beat && anim.k >= log.length) {
		if (anim.done) return endFight();
		anim.done = true; anim.say = '';
		if (anim.last.win) sfx.win(); else sfx.error();
		ctx.render();
		anim.timer = setTimeout(() => endFight(), 1500 / speed);
		return;
	}
	if (anim.hit.length) sfx.play('chips1', 0.9 + Math.random() * 0.3, 0.45);
	ctx.render();
	anim.timer = setTimeout(tick, 480 / speed);
}
function endFight(quiet) {
	if (!anim) return;
	clearTimeout(anim.timer); anim = null;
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
		const res = await fetch('/shadowcircuit/data/roster_v' + E.ROSTER_VERSION + '.json');
		if (!res.ok) throw new Error('the roster did not load');
		E.setRoster(await res.json(), E.ROSTER_VERSION);
	},
	howTo: () => `
		<li>Buy monsters from the shop and line them up, front first. You start with 3 places; a 4th opens in round 3 and a 5th in round 5.</li>
		<li>Press Fight. Your team fights the <b>shadow</b> of a team another player fielded at the same point of their own run (a house team if there is none, or if you are not signed in). The fight plays itself.</li>
		<li>The fastest monster strikes first, and each strikes the enemy at the front of the line. A monster's first type decides how hard it hits each type, and gives it a trait: pick a monster to read it.</li>
		<li>Monsters that share a type with a teammate get +${Math.round(E.PACK_BONUS * 100)}% Attack and Defense. Train a monster (twice at most) to make it much stronger.</li>
		<li>Every round you get ${E.ROUND_COINS} coins, and ${E.WIN_COINS} more after a win. Selling gives back half of what a monster cost you.</li>
		<li>Win ${E.LEVELS} fights before you lose ${E.HEARTS}. A run pays stars for every fight won.</li>
		<li>Keys: the arrows walk the buttons, ${keyLabel('confirm')} picks, ${keyLabel('cancel')} lets go, ${keyLabel('secondary')} fights, ${keyLabel('context')} rerolls the shop, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	busy: () => !!anim, skip: () => endFight(),
	navOn: (V) => V.phase === 'shop',
	lost: (V) => `Your third loss came in round ${V.last ? V.last.round : V.round}, with ${V.wins} ${V.wins === 1 ? 'win' : 'wins'}.`,
	lostTitle: 'Out of hearts',
	overStats: (V) => [['Fights won', V.wins + '/' + V.levels], ['Rounds played', String(V.last ? V.last.round : 0)]],
	best: (S) => S.wins, bestLabel: 'Most wins',
	replayStepMs: 450,
});
window.__shadowcircuit.table = { get sel() { return sel && { ...sel }; }, get anim() { return anim && { k: anim.k, done: anim.done, total: anim.sim.log.length }; }, get asking() { return asking; }, fight: () => fight() };
