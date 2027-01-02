// Shadow Circuit — the page: the team table on the shared run-game shell (site/solorun.js: the menu, the save, the stars,
// the live broadcast as 'publish-shadowcircuit' with its bet report, the watch page, the replay viewer). The rules are
// engine.js.
//
//   normal run     pick a monster in the shop and Buy it; pick one on your team to Train, Sell or Move it; hire trainers
//                  (standing rules, 5 at most); then Fight.
//   PICK 1 OF 3    Fight opens a choice of 3 teams (owner, 2026-12-09). A signed-in player is offered teams other players
//                  fielded at the same level of their runs ('shadows-fight', server/shadows.mjs), and leaves their own
//                  for the players after them; what is missing (all 3, for a guest) is filled with house teams.
//   THE FIGHT      is a Poketactica battle: the engine has already played it by Poketactica's rules; this page shows it
//                  in a frame of Poketactica's own page (/poketactica/?auto=<the battle's recipe>), which plays it on
//                  its 3D board and says when it is over. Skipping it changes nothing.
//   keys / a pad   the arrows walk the buttons, confirm picks, secondary fights, context rerolls the shop
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same table from the engine's view, read-only, and show each
//   fight the same way (its recipe is rebuilt from the view).
import * as E from './engine.js';
import * as MP from '/battlecards/mpmode.js';
import { packRecipe } from '/poketactica/js/replay.js';
import { PORTRAITS as PT_PORTRAITS, portraitSrc as ptPortraitSrc } from '/poketactica/js/td/portraits.js';
import { PORTRAITS, portraitSrc } from './portraits.js';
import { goodIconSrc } from '/poketactica/js/goodicons.js';
import { nameAbilities } from '/overworld/ability_names.js';
import { nameSpecies } from '/overworld/species_names.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

let sel = null;                 // what is picked: {k: 'team' | 'offer' | 'item' | 'trainer' | 'hire', i}
let anim = null;                // the fight being shown: {last, frame, ready, done, timer, onMsg}
let asking = false;             // waiting for shadows
let options = null;             // the 3 teams offered for this level: [{foe, ft, by}]
let speed = 1;
let ctx = null;
const el = {};
const TYPE_COLOR = { Normal: '#9099a1', Fire: '#ff9c54', Water: '#4d90d5', Electric: '#d9b800', Grass: '#63bb5b', Ice: '#5fb9b0', Fighting: '#ce4069', Poison: '#ab6ac8', Ground: '#d97746', Flying: '#7f9bd6', Psychic: '#f97176', Bug: '#90c12c', Rock: '#a89f72', Ghost: '#5269ac', Dragon: '#0a6dc4', Dark: '#5a5366', Steel: '#5a8ea1', Fairy: '#ec8fe6' };
const sprite = (m) => '/overworld/data/pokemon/' + m.sprite;
const typeHtml = (t) => `<span class="gl-type" style="background:${TYPE_COLOR[t] || '#666'}">${esc(t)}</span>`;
const typesHtml = (m) => `<span class="gl-types">${m.types.map(typeHtml).join('')}</span>`;
const stars = (lv) => '★'.repeat(lv);
const FIGHT_WAIT_MS = 20000;    // a battlefield that has not opened by then is skipped (the fight is already decided)
// a trainer's face: its portrait (portraits.js draws 19; Brock, Misty, Lt. Surge, Erika and Lance are Poketactica's own). A
// trainer added without one shows a badge in its colour, until it is drawn.
const TRAINER_COLOR = { blue: '#4d90d5', red: '#fe5f55', giovanni: '#5a5366', oak: '#8a6a4f', joy: '#ec8fe6', bill: '#63bb5b', daycare: '#d9b800' };
function trainerPic(id) {
	const src = PORTRAITS[id] ? portraitSrc(id) : PT_PORTRAITS[id] ? ptPortraitSrc(id) : '';
	if (src) return `<img class="gl-tpic" data-portrait="${id}" src="${src}" alt="" draggable="false">`;
	const t = E.trainer(id), c = t.types ? TYPE_COLOR[t.types[0]] : TRAINER_COLOR[id] || '#8867a5';
	const initials = t.name.replace(/[^A-Za-z ]/g, '').split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase();
	return `<span class="gl-tpic gl-tbadge" style="background:${c}">${esc(initials)}</span>`;
}

function build(table, c) {
	ctx = c;
	table.classList.add('gl-table');
	el.left = h('div', 'gl-side gl-left'); el.mid = h('div', 'gl-mid'); el.right = h('div', 'gl-side gl-right');
	table.append(el.left, el.mid, el.right);
	sel = null; asking = false; options = null;
	try { speed = [1, 2, 4].includes(+localStorage.getItem('magepunk_shadowcircuit_speed')) ? +localStorage.getItem('magepunk_shadowcircuit_speed') : 1; } catch (e) { speed = 1; }
	el.speed = btn('', 'bal-sm bal-grey b-speed', () => { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; el.speed.textContent = 'Speed ' + speed + 'x'; try { localStorage.setItem('magepunk_shadowcircuit_speed', String(speed)); } catch (e) { /* not kept */ } tellFrame(); });
	el.speed.textContent = 'Speed ' + speed + 'x';
	c.el.barExtra.appendChild(el.speed);
}
const shopping = (V) => ctx.mode === 'normal' && V.phase === 'shop' && !anim;
/** One monster's tile. u: {r, lv}; o: {tag, cls, price, nums} */
// an item's picture (Poketactica's own icon of it)
const itemPic = (it, cls) => { const t = E.item(it); return t ? `<img class="gl-item ${cls || ''}" src="${goodIconSrc(t.id)}" alt="" title="${esc(t.name + ': ' + t.text)}" data-item="${t.id}" draggable="false">` : ''; };
const itemInfo = (it, price) => { const t = E.item(it); return `<b>${esc(t.name)}</b><div class="gl-tinfo">${itemPic(it)}<span>${esc(t.text)}${price != null ? `<br><span class="bal-t-money">${price} coins</span><br><span class="bal-muted">Pick the monster that will hold it. A monster holds 1 item: what it held before is thrown away.</span>` : ''}</span></div>`; };
function unitEl(u, o = {}) {
	const m = E.mon(u.r), b = h(o.tag || 'div', 'gl-unit ' + (o.cls || ''));
	b.innerHTML = `<span class="gl-lv">${stars(u.lv)}</span>${o.price != null ? `<span class="gl-price">${o.price}</span>` : ''}
		<img src="${sprite(m)}" alt="" draggable="false"><span class="gl-name">${esc(m.name)}</span>${typesHtml(m)}<span class="gl-nums">${o.nums || ''}</span>${u.it != null ? itemPic(u.it, 'gl-held') : ''}${o.rig ? rigMark(o.rig, u).replace('gl-rig', 'gl-rig gl-rigdot') : ''}`;   // (the mark of a monster its trainers change in the battle: a corner of its card, on every size of screen)
	return b;
}
/** The levels a monster in place `i` of this line gets from these trainers (and what it fights at). */
// the levels a line's trainers add to each of its units (the enemy's are not known in the shop)
const bonusLine = (team, trainers, nums) => E.lineBonus(team, trainers || [], nums || []);
// ... and to a monster that would join the end of the line
const bonusIfBought = (u, team, trainers, nums) => { const b = bonusLine([...team, u], trainers, nums); return b[b.length - 1]; };
// what else its trainers give it for the battle (E.lineRigs: a Poketactica tune, an item to hold), the same two ways
const rigLine = (team, trainers, nums) => E.lineRigs(team, trainers || [], nums || []);
const rigIfBought = (u, team, trainers, nums) => { const r = rigLine([...team, u], trainers, nums); return r[r.length - 1]; };
const hpOf = (s, rig) => (rig && rig.tune && rig.tune.hp ? Math.floor(s.maxHP * rig.tune.hp / 100) : s.maxHP);
const STATUS_GLYPH = { psn: '☠️', tox: '☠️', brn: '🔥', par: '⚡', slp: '💤', frz: '❄️' };
// a small mark on a monster its trainers change in the battle (what they change: its title, and the panel when it is picked)
const rigMark = (rig, u) => { const say = E.rigSay(rig, u); return say.length ? ` <i class="gl-rig" title="${esc(say.join(' · '))}">${rig.tune && rig.tune.status && !(u && E.shrugs(u, rig.tune.status)) ? STATUS_GLYPH[rig.tune.status] : '✦'}</i>` : ''; };
const numsOf = (u, bonus = 0, rig = null) => { const s = E.statsOf(u, bonus); return `Lv ${E.FIG_LEVEL[u.lv] + bonus} · HP ${hpOf(s, rig)}`; };
function infoHtml(u, bonus, price, rig = null) {
	const say = E.rigSay(rig, u), tune = (rig && rig.tune) || {};
	const m = E.mon(u.r), s = E.statsOf(u, bonus), f = E.figurine(u, bonus), D = E.dataOf();
	const ability = f.ability ? (D.abilities._names && D.abilities._names[f.ability]) || f.ability : '';
	const moves = f.equipped.map((id) => { const mv = D.moves[id] || { name: id }; return `<div class="gl-move">${typeHtml(mv.type || 'Normal')} ${esc(mv.name || id)}${mv.power ? ` <span class="bal-muted">${mv.power}</span>` : ''}</div>`; }).join('');
	return `<b>${esc(m.name)} ${stars(u.lv)}</b>${typesHtml(m)}
		<div>Level ${E.FIG_LEVEL[u.lv] + bonus}${bonus ? ` <span class="bal-t-green">(+${bonus} from your trainers)</span>` : ''}${price != null ? ` · <span class="bal-t-money">${price} coins</span>` : ''}</div>
		<div>HP ${hpOf(s, rig)} · Atk ${s.atk} · Def ${s.def} · Sp. Atk ${s.spa} · Sp. Def ${s.spd} · Speed ${s.spe}</div>
		<div>Walks ${Math.max(1, s.move + (tune.move || 0))} tiles${ability ? ' · ' + esc(ability) : ''}</div>${say.length ? `<div class="bal-t-green gl-riginfo">In the fight, from your trainers: ${esc(say.join(' · '))}</div>` : ''}${u.it != null ? `<div class="gl-holds">${itemPic(u.it)}<span><b>Holds ${esc(E.item(u.it).name)}</b> ${esc(E.item(u.it).text)}</span></div>` : ''}
		<div class="gl-trait">Its moves</div>${moves}`;
}
const trainerInfo = (id, price) => { const t = E.trainer(id); return `<b>${esc(t.name)}</b><div class="gl-tinfo">${trainerPic(id)}<span>${esc(t.text)}${price != null ? `<br><span class="bal-t-money">${price} coins</span>` : ''}</span></div>`; };
// ------------------------------------------------------------------ the Book: every trainer, boss rule and item
const BOOK = {
	trainers: { name: 'Trainers', rows: () => E.TRAINERS.map((t) => [trainerPic(t.id), t.name, t.price + ' coins', t.text]) },
	bosses: { name: 'Bosses', rows: () => E.BOSS_RULES.map((b) => ['<span class="gl-bookboss">B</span>', b.name, '', b.text]) },
	items: { name: 'Items', rows: () => E.ITEMS.map((t) => [itemPic(t.i), t.name, t.price + ' coins', t.text]) },
};
const BOOK_PAGE = 6;
/** The Book, a page at a time (so keys and a pad read it as well as a mouse does: nothing has to be scrolled). */
function book() {
	const body = h('div', 'gl-book'), tabs = h('div', 'gl-book-tabs'), list = h('div', 'gl-book-list'), nav = h('div', 'bal-modal-acts');
	let tab = 'trainers', page = 0;
	const tabBtn = {}, pageOf = h('span', 'gl-book-page');
	const draw = () => {
		const rows = BOOK[tab].rows(), pages = Math.ceil(rows.length / BOOK_PAGE);
		page = Math.max(0, Math.min(pages - 1, page));
		list.innerHTML = rows.slice(page * BOOK_PAGE, (page + 1) * BOOK_PAGE).map((r) => `<div class="gl-tchip gl-trow gl-book-row">${r[0]}<span><b>${esc(r[1])}${r[2] ? ` <span class="bal-t-money">${esc(r[2])}</span>` : ''}</b>${esc(r[3])}</span></div>`).join('');
		list.dataset.tab = tab; list.dataset.page = page;
		pageOf.textContent = BOOK[tab].name + ' · page ' + (page + 1) + ' of ' + pages + ' · ' + rows.length + ' in all';
		for (const k of Object.keys(tabBtn)) tabBtn[k].classList.toggle('is-on', k === tab);
		prev.disabled = page <= 0; next.disabled = page >= pages - 1;
	};
	for (const k of Object.keys(BOOK)) { tabBtn[k] = btn(BOOK[k].name, 'bal-sm bal-purple b-book-' + k, () => { tab = k; page = 0; draw(); }); tabs.appendChild(tabBtn[k]); }
	const prev = btn('◀ Back a page', 'bal-grey b-book-prev', () => { page--; draw(); }), next = btn('Next page ▶', 'bal-blue b-book-next', () => { page++; draw(); });
	nav.append(prev, next, btn('Close', 'bal-back bal-grey b-book-close', () => ctx.closeModal()));
	body.append(tabs, pageOf, list, nav);
	draw();
	ctx.modal('The Book', body, { cls: 'gl-book-modal' });
}
function select(k, i) {
	if (!shopping(ctx.V)) return;
	sel = sel && sel.k === k && sel.i === i ? null : { k, i };
	sfx.select(); ctx.render();
	if (sel) focusOn(k === 'item' ? '.b-slot:not(.is-empty)' : k === 'offer' ? '.b-merge:not([disabled]), .b-buy' : k === 'hire' ? '.b-hire' : k === 'trainer' ? '.b-fire' : '.b-train:not([disabled]), .b-sell');
}
/** Put the focus ring on the first button that matches (for keys and pads: a pick leads to what you can do with it). */
function focusOn(selector) {
	if (!ctx.usedKeys) return;
	const list = [...ctx.el.table.querySelectorAll('[data-f]')].filter((b) => !b.disabled && b.offsetParent !== null);
	const at = list.findIndex((b) => b.matches(selector));
	if (at >= 0) { ctx.ui.focus = at; ctx.applyFocus(); }
}

// ------------------------------------------------------------------ the choice of 3 opponents
/** The 3 teams offered for the level the run is on: shadows when signed in and there are some, house teams for the rest. */
async function scout() {
	const S = ctx.S, V = ctx.V, mine = E.teamOf(S), out = [];
	if (MP.hasToken()) {
		try {
			const tr = S.trainers.map((id) => E.TRAINERS.findIndex((t) => t.id === id));
			const res = await Promise.race([MP.call('shadows-fight', { v: E.RULES_REV, w: V.wins, team: mine, tr, tn: E.trainerNums(S) }), new Promise((r) => setTimeout(() => r(null), 3000))]);
			for (const g of (res && Array.isArray(res.foes) ? res.foes : []).slice(0, E.CHOICES)) {
				const foe = E.cleanTeam(g && g.team), ft = g && Array.isArray(g.tr) ? E.cleanTrainers(g.tr.map((n) => (E.TRAINERS[n] || {}).id)) : [];
				const fn = ft ? E.cleanNums(g.tn, ft.length) : null;
				if (foe && ft && fn && /^[A-Za-z0-9_]{1,24}$/.test(String(g.by || ''))) out.push({ foe, ft, fn, by: String(g.by) });
			}
		} catch (e) { /* offline: house teams */ }
	}
	for (let k = 0; out.length < E.CHOICES && k < E.CHOICES; k++) out.push({ foe: E.houseTeam(S.seed, S.level, k), ft: E.houseTrainers(S.seed, S.level, k), fn: E.houseNums(S.seed, S.level, k), by: '' });
	return out;
}
async function fight() {
	const V = ctx.V;
	if (!ctx.canPlay() || asking || V.phase !== 'shop') return;
	if (!E.teamOf(ctx.S).length) { sfx.error(); ctx.toast('Put a monster on your team first'); return; }
	const key = V.run + ':' + V.n + ':' + V.level;
	if (!options || options.key !== key) {
		asking = true; ctx.render();
		const list = await scout();
		asking = false;
		if (!ctx.S || ctx.S.phase !== 'shop') return;
		options = { key, list };
		ctx.render();
	}
	pickModal();
}
function pickModal() {
	const V = ctx.V, body = h('div', 'gl-picks');
	const myLine = E.teamOf(ctx.S), mineP = E.power(myLine, V.trainers, 0, V.tn);
	body.appendChild(h('div', 'gl-label gl-mypower', `Your team's strength: <b id="gl-mypower">${mineP}</b>`));
	if (V.boss) body.appendChild(h('div', 'gl-bossline', `BOSS level: whoever you pick fights <b>${V.boss} levels higher</b>, ${V.bossRule.off ? `and, thanks to N, <b id="gl-bossrule">by no rule</b> (<s>${esc(V.bossRule.name)}</s>)` : `as <b id="gl-bossrule">${esc(V.bossRule.name)}</b>: ${esc(V.bossRule.text)}`}. Beating it pays ${E.BOSS_COINS} more coins.`));
	const br = V.boss && !V.bossRule.off ? V.bossRule.id : null;
	options.list.forEach((o, i) => {
		const card = h('div', 'bal-panel gl-pick');
		card.appendChild(h('div', 'gl-pick-name', o.by ? esc(o.by) + "'s shadow" : 'House team ' + 'ABC'[i]));
		const mons = h('div', 'gl-pick-mons');
		const fb = E.lineBonus(o.foe, o.ft, o.fn, myLine, V.trainers, V.tn);   // (their trainers raise them; yours may lower them)
		const BR = E.bossRigs(br, myLine, o.foe);   // (on a boss level: the boss's rule, on both lines)
		const fr = E.withBoss(E.lineRigs(o.foe, o.ft, o.fn, myLine, V.trainers, V.tn), BR.b);   // (... and change them in the battle: theirs help, yours harm)
		o.foe.forEach((u, k) => { const m = E.mon(u.r), bonus = fb[k] + V.boss + BR.lv[k]; mons.appendChild(h('div', 'gl-mini', `<img src="${sprite(m)}" alt="" title="${esc(m.name)}"><span>${stars(u.lv)}</span><small>Lv ${Math.max(5, E.FIG_LEVEL[u.lv] + bonus)}${rigMark(fr[k], u)}</small>${u.it != null ? itemPic(u.it, 'gl-held') : ''}`)); });
		card.appendChild(mons);
		{   // what THEIR trainers do to YOUR team (levels lowered, a status, damage): the reason to pick another
			const n = new Map(); E.withBoss(E.lineRigs(myLine, [], [], o.foe, o.ft, o.fn), BR.a).forEach((r, k) => { for (const x of E.rigSay(r, myLine[k])) n.set(x, (n.get(x) || 0) + 1); });
			const low = E.lineBonus(myLine, [], [], o.foe, o.ft, o.fn).filter((x) => x < 0).length; if (low) n.set('Fights at a lower level', low);
			if (n.size) card.appendChild(h('div', 'gl-pick-hex', 'To your team: ' + [...n].map(([x, c]) => esc(x) + ' ×' + c).join(' · ')));
		}
		{   // what the trainers (theirs and yours) change about this team in the battle, counted: '+2 Move ×3 · Starts poisoned ×1'
			const n = new Map(); fr.forEach((r, k) => { for (const x of E.rigSay(r, o.foe[k])) n.set(x, (n.get(x) || 0) + 1); });
			if (n.size) card.appendChild(h('div', 'gl-pick-rigs', 'To their team: ' + [...n].map(([x, c]) => esc(x) + ' ×' + c).join(' · ')));
		}
		card.appendChild(h('div', 'gl-pick-tr', o.ft.length ? o.ft.map((id, k) => `<span class="gl-tchip" title="${esc(E.trainer(id).text)}">${trainerPic(id)}<span><b>${esc(E.trainer(id).name)}</b><small>${esc(E.trainer(id).text)}${E.trainerNow(id, o.fn[k]) ? ' (' + esc(E.trainerNow(id, o.fn[k])) + ')' : ''}</small></span></span>`).join('') : '<span class="bal-muted">No trainers</span>'));
		// (a rough guide only: the sum of the team's numbers against yours. Types and the board decide the rest.)
		const p = E.power(o.foe, o.ft, V.boss, o.fn), odds = p > mineP * 1.25 ? ['Stronger than you', 'bal-t-red'] : p < mineP * 0.8 ? ['Weaker than you', 'bal-t-green'] : ['About even', 'bal-t-money'];
		card.appendChild(h('div', 'gl-pick-power', `Strength <b>${p}</b> · <span class="${odds[1]}">${odds[0]}</span>`));
		card.dataset.power = p;
		card.appendChild(h('div', 'gl-pick-scout', '<span class="bal-muted">Scouting…</span>'));
		const b = btn('Fight this team', 'bal-blue b-pick', () => choose(i)); b.dataset.i = i;
		card.appendChild(b);
		body.appendChild(card);
	});
	body.appendChild(btn('Back to the shop', 'bal-back bal-grey b-pick-back', () => ctx.closeModal()));
	ctx.modal(V.boss ? 'Pick the boss to fight' : 'Pick a team to fight', body, { cls: 'gl-pick-modal' });
	scoutAll(body);
}
/**
 * Practice bouts against each team offered, one team a tick so the page stays live: how many of them you won, and the
 * bounty that puts on the team (E.BOUNTY). Kept with the offers, so the pick is made with what was shown.
 */
function scoutAll(body) {
	const list = options && options.list, key = options && options.key;
	if (!list) return;
	const show = (i) => { const o = list[i], c = body.querySelectorAll('.gl-pick')[i], e = c && c.querySelector('.gl-pick-scout'); if (!e) return; c.dataset.wins = o.wins; c.dataset.bounty = o.bounty; e.innerHTML = `Practice bouts: you won <b>${o.wins} of ${E.PRACTICE}</b>${o.bounty ? ` · <span class="bal-t-money gl-bounty">Bounty +${o.bounty} coins</span>` : ' · <span class="bal-muted">no bounty</span>'}`; };
	const step = (i) => {
		if (i >= list.length || !options || options.key !== key || !ctx.S) return;
		const o = list[i];
		if (o.wins == null) { const S = ctx.S; o.wins = E.practice(E.teamOf(S), o.foe, E.fightSeed(S), { ...E.fightOf(S), ft: o.ft, fn: o.fn }, i); o.bounty = E.BOUNTY[o.wins]; }
		show(i);
		setTimeout(() => step(i + 1), 0);
	};
	setTimeout(() => step(0), 30);
}
function choose(i) {
	const o = options && options.list[i];
	if (!o) return;
	ctx.closeModal();
	sel = null; options = null;
	const r = ctx.act({ t: 'fight', foe: o.foe, ft: o.ft, fn: o.fn, by: o.by, bounty: o.bounty | 0 });   // (picked before it was scouted: no bounty)
	if (!r.ok) ctx.render();
}

function render(V) {
	const can = ctx.canPlay() && !asking, shop = shopping(V);
	if (!shop) sel = null;
	if (sel && ((sel.k === 'team' && !V.team[sel.i]) || (sel.k === 'offer' && !V.offers[sel.i]) || (sel.k === 'item' && !V.items[sel.i]) || (sel.k === 'trainer' && !V.trainers[sel.i]) || (sel.k === 'hire' && !V.hire[sel.i]))) sel = null;
	const lineIdx = {}; let n = 0; V.team.forEach((u, i) => { if (u) lineIdx[i] = n++; });   // a slot's place in the line (empty places are skipped)
	const myTeam = V.team.filter(Boolean), myBonus = bonusLine(myTeam, V.trainers, V.tn), myRigs = rigLine(myTeam, V.trainers, V.tn);

	// ---- left
	el.left.innerHTML = '';
	let hearts = ''; for (let i = 0; i < E.HEARTS; i++) hearts += `<span class="${i < V.hearts ? '' : 'off'}">♥</span>`;
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Set</span><b id="gl-set">${V.set}<span class="bal-muted">/${E.SETS}</span></b></div>
		<div class="sr-stat"><span>Level</span><b id="gl-stage" class="${V.boss ? 'bal-t-red' : ''}">${V.boss ? 'BOSS' : V.stage + '<span class="bal-muted">/' + E.PER_SET + '</span>'}</b></div>
		<div class="sr-stat"><span>Won</span><span id="gl-wins">${V.wins} of ${V.levels}</span></div>
		<div class="sr-stat"><span>Hearts</span><span class="gl-hearts" id="gl-hearts" data-n="${V.hearts}">${hearts}</span></div>
		<div class="sr-stat"><span>Coins</span><b class="bal-t-money" id="gl-coins">${V.coins}</b></div>`));
	const tp = h('div', 'bal-panel gl-trainers');
	tp.appendChild(h('div', 'sr-stat', `<span>Trainers</span><span class="bal-muted">${V.trainers.length}/${E.MAX_TRAINERS}</span>`));
	V.trainers.forEach((id, i) => {
		const b = h(shop && can ? 'button' : 'div', 'gl-tchip gl-trow b-trainer' + (sel && sel.k === 'trainer' && sel.i === i ? ' is-sel' : ''), `${trainerPic(id)}<span><b>${esc(E.trainer(id).name)}</b>${esc(E.trainer(id).text)}${E.trainerNow(id, V.tn[i]) ? ` <i class="gl-tnow">${esc(E.trainerNow(id, V.tn[i]))}</i>` : ''}${id === 'blue' ? ` <i class="gl-tnow">${i > 0 ? 'copying ' + esc(E.trainer(V.trainers[i - 1]).name) : 'nobody to copy'}</i>` : ''}</span>`);
		b.dataset.i = i; b.dataset.id = id; b.dataset.n = V.tn[i];
		if (shop && can) { b.type = 'button'; b.dataset.f = '1'; b.dataset.sfx = 'none'; b.addEventListener('click', () => select('trainer', i)); }
		tp.appendChild(b);
	});
	if (!V.trainers.length) tp.appendChild(h('div', 'bal-muted', 'None yet: the shop offers 2 at a time.'));
	{ const bk = btn('Book: every trainer, boss and item', 'bal-sm bal-grey b-book', () => book()); if (shop) bk.dataset.f = '1'; tp.appendChild(bk); }
	el.left.appendChild(tp);

	// ---- the middle: a fight being shown, or the team and the shop
	if (anim) renderFight();
	else {
		el.mid.innerHTML = '';
		el.mid.style.setProperty('--per', String(Math.min(5, Math.max(V.cap, 3))));
		el.mid.classList.toggle('is-big', V.cap > 5);
		el.mid.appendChild(h('div', 'gl-head', V.phase === 'shop' ? sel && sel.k === 'item' ? `<span class="bal-t-money" id="gl-givehint">Pick the monster that will hold the ${esc(E.item(V.items[sel.i].it).name)}</span>` : `Set ${V.set}, ${V.boss ? '<span class="bal-t-red">the boss</span>' : 'level ' + V.stage}: your team <span class="bal-muted">(first out on the left · ${V.cap} places)</span>` : V.phase === 'won' ? 'The circuit is yours' : 'Your last heart is gone'));
		const row = h('div', 'gl-row gl-team');
		const shownSlots = Math.min(E.SLOTS, V.cap + (V.cap < E.SLOTS ? 1 : 0));
		for (let i = 0; i < shownSlots; i++) {
			const u = V.team[i];
			let b;
			if (u) b = unitEl(u, { tag: 'button', cls: 'b-slot' + (sel && sel.k === 'team' && sel.i === i ? ' is-sel' : ''), nums: numsOf(u, myBonus[lineIdx[i]], myRigs[lineIdx[i]]), rig: myRigs[lineIdx[i]] });
			else b = h('button', 'gl-unit is-empty b-slot' + (i >= V.cap ? ' is-locked' : ''), i >= V.cap ? `🔒<br>set ${V.set + 1}` : i === 0 ? 'first out' : i >= 6 ? 'reserve' : 'empty');
			b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
			if (u && shop && can && sel && sel.k === 'item') { b.dataset.f = '1'; b.classList.add('can-hold'); b.addEventListener('click', () => { const it = sel.i; const r = ctx.act({ t: 'give', i: it, at: i }); if (r.ok) { sel = { k: 'team', i }; ctx.render(); } }); }   // (an item is picked: this monster takes it)
			else if (u && shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('team', i)); }
			else if (!u && shop && can && i < V.cap && sel && sel.k === 'team') { b.dataset.f = '1'; b.style.cursor = 'pointer'; b.addEventListener('click', () => { const a = sel.i; sel = null; ctx.act({ t: 'move', a, b: i }); }); }
			else b.disabled = true;
			row.appendChild(b);
		}
		el.mid.appendChild(row);
		if (V.phase === 'shop') {
			const acts = h('div', 'gl-acts');
			if (shop && can && sel && sel.k === 'team') {
				const u = V.team[sel.i], cost = E.trainCost(u, V);
				const tr = btn(cost == null ? 'Top level' : `Train <span class="bal-t-money">${cost}</span>`, 'bal-purple b-train', () => { const r = ctx.act({ t: 'train', at: sel.i }); if (r.ok) focusOn('.b-train:not([disabled]), .b-sell'); }); tr.disabled = cost == null || V.coins < cost;
				const left = btn('◀', 'bal-grey b-left', () => { const a = sel.i; sel = { k: 'team', i: a - 1 }; ctx.act({ t: 'move', a, b: a - 1 }); focusOn('.b-left:not([disabled]), .b-right'); }); left.disabled = sel.i <= 0;
				const right = btn('▶', 'bal-grey b-right', () => { const a = sel.i; sel = { k: 'team', i: a + 1 }; ctx.act({ t: 'move', a, b: a + 1 }); focusOn('.b-right:not([disabled]), .b-left'); }); right.disabled = sel.i >= V.cap - 1;
				acts.append(tr, btn(`Sell <span class="bal-t-money">+${E.sellValue(u, V)}</span>`, 'bal-red b-sell', () => { const a = sel.i; sel = null; ctx.act({ t: 'sell', at: a }); }), left, right);
			} else if (shop && can && sel && sel.k === 'offer') {
				const o = V.offers[sel.i], full = V.team.findIndex((u, k) => !u && k < V.cap) < 0;
				const mAt = E.mergeTarget(V, o.r), kept = V.keep === sel.i;
				if (mAt >= 0) { const mb = btn(`Merge ${stars(V.team[mAt].lv + 1)} <span class="bal-t-money">${o.price}</span>`, 'bal-purple b-merge', () => { const i = sel.i; sel = null; ctx.act({ t: 'merge', i }); }); mb.disabled = V.coins < o.price; mb.title = 'Feed it to your ' + E.mon(o.r).name + ': it goes up a star'; acts.append(mb); }
				const b = btn(full ? 'Team full' : `Buy <span class="bal-t-money">${o.price}</span>`, 'bal-green b-buy', () => { const i = sel.i; sel = null; ctx.act({ t: 'buy', i }); }); b.disabled = full || V.coins < o.price;
				acts.append(b);
				{ const kb = btn(kept ? 'Let go' : 'Keep', 'bal-grey b-keep', () => { ctx.act({ t: 'keep', i: sel.i }); focusOn('.b-keep'); }); kb.title = kept ? 'It will be rerolled with the rest' : 'It stays through rerolls and into your next shop (1 at a time)'; acts.append(kb); }
			} else if (shop && can && sel && sel.k === 'hire') {
				const o = V.hire[sel.i], full = V.trainers.length >= E.MAX_TRAINERS;
				const b = btn(full ? '5 trainers already' : `Hire <span class="bal-t-money">${o.price}</span>`, 'bal-green b-hire', () => { const i = sel.i; sel = null; ctx.act({ t: 'hire', i }); }); b.disabled = full || V.coins < o.price;
				acts.append(b);
			} else if (shop && can && sel && sel.k === 'trainer') {
				acts.append(btn(`Let go <span class="bal-t-money">+${Math.floor(E.trainer(V.trainers[sel.i]).price / 2)}</span>`, 'bal-red b-fire', () => { const i = sel.i; sel = null; ctx.act({ t: 'fire', i }); }));
			}
			if (shop && can) {
				const rr = btn(`Reroll <span class="bal-t-money">${V.reroll || 'free'}</span>`, 'bal-orange b-reroll', () => { sel = null; ctx.act({ t: 'reroll' }); }); rr.disabled = V.coins < V.reroll;
				const fb = btn(V.boss ? 'Fight the boss!' : 'Fight!', 'bal-blue b-fight', () => fight()); fb.disabled = !myTeam.length;
				acts.append(rr, fb);
			} else if (asking) acts.append(h('div', 'gl-label', 'Finding teams to fight…'));
			el.mid.appendChild(acts);
			const wrap = h('div', 'bal-panel gl-shop-panel-shop'); wrap.style.padding = '8px';
			wrap.appendChild(h('div', 'gl-label', 'Shop: monsters'));
			const offers = h('div', 'gl-row gl-shop');
			V.offers.forEach((o, i) => {
				if (!o) { offers.appendChild(h('div', 'gl-unit is-sold')); return; }
				const b = unitEl({ r: o.r, lv: 1 }, { tag: 'button', cls: 'b-offer' + (sel && sel.k === 'offer' && sel.i === i ? ' is-sel' : ''), price: o.price, nums: numsOf({ r: o.r, lv: 1 }, bonusIfBought({ r: o.r, lv: 1 }, myTeam, V.trainers, V.tn), rigIfBought({ r: o.r, lv: 1 }, myTeam, V.trainers, V.tn)), rig: rigIfBought({ r: o.r, lv: 1 }, myTeam, V.trainers, V.tn) });
				b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none';
				if (V.keep === i) { b.classList.add('is-kept'); b.appendChild(h('span', 'gl-kept', 'KEPT')); }   // (kept: it stays through rerolls and into the next shop)
				if (E.mergeTarget(V, o.r) >= 0) { b.classList.add('can-merge'); b.appendChild(h('span', 'gl-merge', 'MERGE')); }   // (you have one: it can be merged into yours)
				if (shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('offer', i)); } else b.disabled = true;
				offers.appendChild(b);
			});
			wrap.appendChild(offers);
			wrap.appendChild(h('div', 'gl-label', 'Shop: items to hold'));
			const its = h('div', 'gl-hires gl-items');
			V.items.forEach((o, i) => {
				if (!o) { its.appendChild(h('div', 'gl-tchip gl-trow is-sold')); return; }
				const t = E.item(o.it), b = h('button', 'gl-tchip gl-trow b-item-offer' + (sel && sel.k === 'item' && sel.i === i ? ' is-sel' : ''), `${itemPic(o.it)}<span><b>${esc(t.name)} <span class="bal-t-money">${o.price}</span></b>${esc(t.text)}</span>`);
				b.type = 'button'; b.dataset.i = i; b.dataset.id = t.id; b.dataset.sfx = 'none';
				if (shop && can && V.coins >= o.price && myTeam.length) { b.dataset.f = '1'; b.addEventListener('click', () => select('item', i)); } else b.disabled = true;
				its.appendChild(b);
			});
			wrap.appendChild(its);
			wrap.appendChild(h('div', 'gl-label', 'Shop: trainers'));
			const hires = h('div', 'gl-hires');
			V.hire.forEach((o, i) => {
				if (!o) { hires.appendChild(h('div', 'gl-tchip gl-trow is-sold')); return; }
				const t = E.trainer(o.id), b = h('button', 'gl-tchip gl-trow b-hire-offer' + (sel && sel.k === 'hire' && sel.i === i ? ' is-sel' : ''), `${trainerPic(o.id)}<span><b>${esc(t.name)} <span class="bal-t-money">${o.price}</span></b>${esc(t.text)}</span>`);
				b.type = 'button'; b.dataset.i = i; b.dataset.id = o.id; b.dataset.sfx = 'none';
				if (shop && can) { b.dataset.f = '1'; b.addEventListener('click', () => select('hire', i)); } else b.disabled = true;
				hires.appendChild(b);
			});
			wrap.appendChild(hires);
			el.mid.appendChild(wrap);
			if (ctx.mode === 'normal') el.mid.appendChild(h('div', 'gl-hint', `arrows walk · ${keyLabel('confirm')} picks · ${keyLabel('secondary')} fights · ${keyLabel('context')} rerolls · ${keyLabel('menu')} menu`));
		}
	}

	// ---- right: the pick, the last fight
	el.right.innerHTML = '';
	if (shop && sel) {
		let html;
		if (sel.k === 'team') html = infoHtml(V.team[sel.i], myBonus[lineIdx[sel.i]], null, myRigs[lineIdx[sel.i]]);
		else if (sel.k === 'offer') { const u = { r: V.offers[sel.i].r, lv: 1 }; html = infoHtml(u, bonusIfBought(u, myTeam, V.trainers, V.tn), V.offers[sel.i].price, rigIfBought(u, myTeam, V.trainers, V.tn)); }
		else if (sel.k === 'item') html = itemInfo(V.items[sel.i].it, V.items[sel.i].price);
		else if (sel.k === 'hire') html = trainerInfo(V.hire[sel.i].id, V.hire[sel.i].price);
		else html = trainerInfo(V.trainers[sel.i], null);
		el.right.appendChild(h('div', 'bal-panel gl-info', html));
	} else if (shop) el.right.appendChild(h('div', 'bal-panel gl-info', '<b>Pick a monster or a trainer</b>to see what it does.'));
	const L = V.last;
	if (L && !anim) el.right.appendChild(h('div', 'bal-panel gl-info', `<b id="gl-last">${L.win ? 'Won' : 'Lost'} level ${L.level}${L.boss ? ' (boss)' : ''}</b>against ${L.by ? esc(L.by) + "'s shadow" : 'a house team'}: ${L.foe.map((u) => esc(E.mon(u.r).name) + (u.lv > 1 ? ' ' + stars(u.lv) : '')).join(', ')} <span class="bal-muted">(${L.turns} ${L.turns === 1 ? 'turn' : 'turns'})</span><div class="bal-t-money" id="gl-pay">+${L.coins} coins${L.pay.map((x) => ' · ' + esc(E.trainer(x[0]).name) + ' +' + x[1]).join('')}${L.bounty ? ' · Bounty +' + L.bounty : ''}${L.healed ? ' · Nurse Joy gave back a heart' : ''}${L.joined ? ' · Silver took their ' + esc(E.mon(L.joined.r).name) : ''}${L.trained != null ? ' · the Day-Care trained a monster' : ''}${L.handed ? ' · Wallace handed out a ' + esc(E.item(L.handed.it).name) : ''}</div>`));
	if (L && !anim && L.report) el.right.appendChild(h('div', 'bal-panel gl-info gl-report', reportHtml(L)));
	if (V.phase === 'shop') el.right.appendChild(h('div', 'bal-panel gl-info', `<b>How a fight goes</b>It is a Poketactica battle: both teams are set down on a small arena and the computer plays each of them. 6 of a team are on the board at a time; the rest come on as room is made. The third level of every set is a boss.`));
	if (V.phase === 'shop') el.right.appendChild(h('div', 'bal-panel gl-info gl-bosscard' + (V.boss ? ' is-now' : ''), `<b>${V.boss ? 'The boss' : "This set's boss"}: <span id="gl-bossname">${esc(V.bossRule.name)}</span></b>${V.bossRule.off ? `<s>${esc(V.bossRule.text)}</s> <span class="bal-t-green" id="gl-bossoff">N: no rule.</span>` : esc(V.bossRule.text) + '.'} <span class="bal-muted">Whoever you pick on the boss level fights ${V.bossRule.off ? '' : 'by this, '} ${E.bossBonus(V.set * E.PER_SET)} levels higher.</span>`));
}

// what each monster did in the last fight: damage dealt (a bar against the fight's best), foes knocked out, whether it fell
function reportHtml(L) {
	const top = Math.max(1, ...L.report.a.map((r) => r[0]), ...L.report.b.map((r) => r[0]));
	const side = (team, rows, cls) => team.map((u, i) => {
		const r = rows[i] || [0, 0, 0, 0], m = E.mon(u.r);
		return `<div class="gl-rep-row${r[2] ? '' : ' is-out'}${r[3] ? '' : ' is-bench'}" data-dmg="${r[0]}" data-ko="${r[1]}"><img src="${sprite(m)}" alt=""><span class="gl-rep-name">${esc(m.name)}</span><span class="gl-rep-bar"><i class="${cls}" style="width:${Math.round(100 * r[0] / top)}%"></i></span><span class="gl-rep-n">${r[0]}${r[1] ? ' · ' + r[1] + ' KO' : ''}${r[3] ? (r[2] ? '' : ' · fell') : ' · not used'}</span></div>`;
	}).join('');
	return `<b>Who did what</b><div class="gl-rep" id="gl-report"><div class="gl-label">Your team (damage dealt)</div>${side(L.mine, L.report.a, 'is-mine')}<div class="gl-label">${L.by ? esc(L.by) + "'s team" : 'The house team'}</div>${side(L.foe, L.report.b, 'is-foe')}</div>`;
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
	anim.head.innerHTML = anim.done ? `<span class="gl-result ${L.win ? 'bal-t-green' : 'bal-t-red'}" id="gl-result">${L.win ? 'You win!' : 'You lose'}</span>` : `Level ${L.level}${L.boss ? ' · <span class="bal-t-red">BOSS +' + L.boss + ' levels' + (L.br ? ' · ' + esc(E.bossRuleById(L.br).name) + ': ' + esc(E.bossRuleById(L.br).text) : '') + '</span>' : ''} · your team (blue) against ${L.by ? esc(L.by) + "'s shadow" : 'a house team'}`;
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
	id: 'shadowcircuit', name: 'Shadow Circuit', titleArt: { dir: '/shadowcircuit/title/', ground: [64, 64], top: [48, 16], wide: [300, 118], tall: [120, 112] },
	tagline: 'Build a team. Hire trainers. Beat 8 sets of shadows.',
	publish: 'publish-shadowcircuit', state: 'shadowcircuit-state', E,
	async load() {
		const J = async (u) => { const res = await fetch(u); if (!res.ok) throw new Error(u + ' did not load'); return res.json(); };
		const [species, abilities, extra, moves, shapes, abilityShapes, rows] = await Promise.all([
			J('/overworld/data/species_battle.json'), J('/overworld/data/species_abilities.json'), J('/overworld/data/species_extra.json'), J('/overworld/data/moves_battle.json'),
			J('/poketactica/data/move_shapes.json'), J('/poketactica/data/ability_shapes.json'), J('/shadowcircuit/data/roster_v' + E.ROSTER_VERSION + '.json')]);
		E.setData({ species: nameSpecies(species), abilities: nameAbilities(abilities), extra, moves, shapes, abilityShapes }, rows, E.ROSTER_VERSION);
	},
	howTo: () => `
		<li>A run is <b>${E.SETS} sets of ${E.PER_SET} levels</b>. The third level of every set is a <b>boss</b>: its team fights some levels higher and by a <b>rule of its own</b> (your monsters walk less, its first monster has twice the HP ...), and beating it pays ${E.BOSS_COINS} more coins. A set's boss is shown from the set's first shop, so you can build for it.</li>
		<li>Buy monsters from the shop and line them up. You start with 3 places and get 1 more each set, up to ${E.SLOTS}. Six of a team are on the board at a time; the rest wait in reserve and come on as room is made.</li>
		<li>Hire <b>trainers</b> (${E.MAX_TRAINERS} at most). Each is a standing rule of its own, and no two are alike: some count what is on your team, some care where a monster stands in line, some grow over the run, some pay coins, some care about items or bosses, and some change the battle itself: how far a monster walks, how much damage it deals or takes, an item it holds, an enemy that starts poisoned or frozen. A monster so changed is marked ✦: pick it to read how. Blue copies the trainer hired before him.</li>
		<li>Press Fight and <b>pick 1 of 3 teams</b>. They are the <b>shadows</b> of teams other players fielded at the same level (house teams if there are none, or if you are not signed in). A shadow brings its owner's trainers. Each team is <b>scouted</b> with ${E.PRACTICE} practice bouts: a team that wins them carries a <b>bounty</b> (up to ${E.BOUNTY_MAX} coins), paid if you beat it.</li>
		<li>The fight is a <b>Poketactica battle</b>: the computer plays both teams by Poketactica's rules. You watch (or skip: the result is the same).</li>
		<li>Train a monster (twice at most) to raise its level: 20, then 32, then 45. Buy a monster an <b>item to hold</b> (1 each): pick the item, then the monster. It stays with the monster. <b>Keep</b> a shop monster you cannot afford yet: it stays through rerolls and into your next shop (1 at a time). A shop monster of a kind you already have can be <b>merged</b> into yours instead: a star for the shop price, with no free place needed. Every fight pays ${E.ROUND_COINS} coins, and ${E.WIN_COINS} more for a win.</li>
		<li>A lost fight costs 1 of your ${E.HEARTS} hearts, and you fight that level again. Win all ${E.LEVELS} levels to clear the circuit. A run pays stars for every level won.</li>
		<li>The <b>Book</b> (under your trainers) lists every trainer, boss rule and item.</li>
		<li>Keys: the arrows walk the buttons, ${keyLabel('confirm')} picks (and skips a fight), ${keyLabel('cancel')} lets go, ${keyLabel('secondary')} fights, ${keyLabel('context')} rerolls the shop, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	busy: () => !!anim, skip: () => endFight(),
	navOn: (V) => V.phase === 'shop',
	lost: (V) => `Your third loss came on level ${V.last ? V.last.level : V.level} (set ${V.last ? V.last.set : V.set}), with ${V.wins} ${V.wins === 1 ? 'level' : 'levels'} won.`,
	lostTitle: 'Out of hearts',
	overStats: (V) => [['Sets cleared', Math.floor(V.wins / E.PER_SET) + '/' + E.SETS], ['Fights', String(V.last ? V.last.n : 0)],
		['Your team', `<span class="gl-over-team" id="gl-over-team">${V.team.filter(Boolean).map((u) => `<span class="gl-mini"><img src="${sprite(E.mon(u.r))}" alt="" title="${esc(E.mon(u.r).name)}"><span>${stars(u.lv)}</span>${u.it != null ? itemPic(u.it, 'gl-held') : ''}</span>`).join('') || 'nobody'}</span>`],
		['Your trainers', `<span class="gl-over-team" id="gl-over-trainers">${V.trainers.map((id) => `<span title="${esc(E.trainer(id).name + ': ' + E.trainer(id).text)}">${trainerPic(id)}</span>`).join('') || 'none'}</span>`]],
	best: (S) => S.wins, bestLabel: 'Most levels',
	replayStepMs: 450,
});
window.__shadowcircuit.table = { get sel() { return sel && { ...sel }; }, get anim() { return anim && { ready: anim.ready, done: anim.done, src: anim.frame ? anim.frame.src : '' }; }, get asking() { return asking; }, get options() { return options && options.list.map((o) => ({ foe: o.foe.map((u) => ({ ...u })), ft: o.ft.slice(), by: o.by, wins: o.wins, bounty: o.bounty })); }, fight: () => fight(), choose: (i) => choose(i), offer: (list) => { options = { key: ctx.V.run + ':' + ctx.V.n + ':' + ctx.V.level, list }; pickModal(); } /* (tests: these 3 teams, as if scouted) */ };
