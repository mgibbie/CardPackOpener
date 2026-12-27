// Deepvein — the page: the wall of rock on the shared run-game shell (site/solorun.js: the menu, the save, the stars,
// the live broadcast as 'publish-deepvein' with its bet report, the watch page, the replay viewer). The rules are
// engine.js.
//
//   normal run     click (or tap) a tile to dig it; the Mark and Blast buttons change what a click does (a right click
//                  always marks). Marks are your own notes: they change nothing in the run and nobody else sees them.
//   keys / a pad   the arrows move over the wall, confirm digs, context marks, secondary blasts
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same wall from the engine's view, read-only
import * as E from './engine.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';

let cursor = E.ENTRANCE + E.W;  // the tile the keys are on
let mode = 'dig';               // what a click does: 'dig' | 'mark' | 'blast'
let marks = {};                 // tile -> 'g' (gas, I think) | 'o' (ore, I think): the player's own notes for this level
let marksFor = '';              // the level those notes belong to
let fresh = new Set(), freshTimer = null;   // the tiles just opened (they pop in)
let ctx = null;
const el = {};
const gem = (k) => `<span class="dv-gem" style="background:${E.ORES[k].color}"></span>`;
const isOre = (k) => !!E.ORES[k];

function build(table, c) {
	ctx = c;
	table.classList.add('dv-table');
	el.left = h('div', 'dv-side dv-left'); el.mid = h('div', 'dv-mid'); el.right = h('div', 'dv-side dv-right');
	table.append(el.left, el.mid, el.right);
	cursor = E.ENTRANCE + E.W; mode = 'dig'; marks = {}; marksFor = '';
}
const playing = (V) => ctx.mode === 'normal' && V.phase === 'play';
function mark(i) {
	const V = ctx.V;
	if (!playing(V) || V.cells[i]) return;
	marks[i] = marks[i] === 'g' ? 'o' : marks[i] === 'o' ? undefined : 'g';
	if (!marks[i]) delete marks[i];
	sfx.select(); ctx.render();
}
function use(i, how = mode) {
	const V = ctx.V;
	if (!ctx.canPlay() || V.phase !== 'play') return;
	cursor = i;
	if (how === 'mark') return mark(i);
	if (how === 'blast') { const r = ctx.act({ t: 'blast', at: i }); if (r.ok) { mode = 'dig'; ctx.render(); } return; }
	if (V.cells[i]) return;
	if (marks[i] === 'g') { sfx.error(); ctx.toast('You marked that tile as gas: unmark it to dig it'); return; }
	ctx.act({ t: 'dig', at: i });
}
function say(V) {
	const L = V.last;
	if (!L || L.level !== V.level) return V.phase === 'play' ? 'Red: gas beside that tile. Gold: ore beside it.' : '';
	if (L.t === 'blast') return L.gained ? `Blast: ${E.fmt(L.gained)} Chips of ore collected` : 'Blast: no ore there';
	if (L.hit) return L.saved ? 'Gas! The canary took it: no lamp lost' : 'Gas! A lamp went out';
	if (isOre(L.found)) return `${E.ORES[L.found].name}: <span class="bal-t-blue">${L.chips}</span> x <span class="bal-t-red">${L.mult}</span> = <span class="bal-t-attn">${E.fmt(L.gained)}</span>`;
	return L.opened.length > 1 ? `Nothing here: a pocket of ${L.opened.length} tiles opened` : 'Nothing here';
}
function render(V) {
	const shop = V.phase === 'shop', can = ctx.canPlay(), play = playing(V);
	const key = V.run + ':' + V.level;
	if (marksFor !== key) { marks = {}; marksFor = key; }
	for (const i of Object.keys(marks)) if (V.cells[i]) delete marks[i];
	if (!play) mode = 'dig';

	// ---- left
	el.left.innerHTML = '';
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Level</span><b id="dv-level">${V.level}<span class="bal-muted">/${V.levels}</span></b></div>
		<div class="sr-stat"><span>Target</span><b class="bal-t-attn" id="dv-target">${E.fmt(V.target)}</b></div>
		<div class="sr-stat"><span>Score</span><b id="dv-score">${E.fmt(V.score)}</b></div>
		<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${Math.min(100, (100 * V.score) / V.target)}%"></div></div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="dv-calc"><span>Next ore</span><span class="dv-mult" id="dv-mult">x${V.mult}</span></div><div class="dv-hint">${V.streak ? V.streak + ' ore in a row' : 'Ore in a row raises Mult'}</div>`));
	let lamps = ''; for (let i = 0; i < Math.max(E.LAMPS, V.lamps); i++) lamps += `<span class="${i < V.lamps ? '' : 'off'}">🔦</span>`;
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Digs</span><b class="bal-t-blue" id="dv-digs">${V.digs}</b></div>
		<div class="sr-stat"><span>Lamps</span><span class="dv-lamps" id="dv-lamps" data-n="${V.lamps}">${lamps}</span></div>
		<div class="sr-stat"><span>Dynamite</span><b class="bal-t-attn" id="dv-dyn">${V.dynamite}</b></div>
		<div class="sr-stat"><span>Coins</span><b class="bal-t-money" id="dv-coins">${V.coins}</b></div>
		<div class="sr-stat"><span>Hidden</span><span id="dv-left">${V.oresLeft} ore · ${V.gasLeft} gas</span></div>`));
	const ch = h('div', 'bal-panel');
	ch.appendChild(h('div', 'sr-stat', `<span>Charms</span><span class="bal-muted">${V.charms.length}/${E.MAX_CHARMS}</span>`));
	const list = h('div', 'dv-charms');
	V.charms.forEach((id, i) => {
		const c = E.CHARMS[id], sell = shop && can;
		const row = h(sell ? 'button' : 'div', 'dv-charm', `<b>${esc(c.name)}${sell ? ` <span class="dv-price">sell +${Math.floor(c.price / 2)}</span>` : ''}</b>${esc(c.text)}`);
		if (sell) { row.type = 'button'; row.dataset.f = '1'; row.dataset.sfx = 'coin'; row.classList.add('b-sell'); row.addEventListener('click', () => ctx.act({ t: 'sell', i })); }
		list.appendChild(row);
	});
	if (!V.charms.length) list.appendChild(h('div', 'bal-muted', 'None yet: the shop sells them.'));
	if (V.pack) list.appendChild(h('div', 'dv-charm', `<b>Bigger Pack x${V.pack}</b>+${V.pack} ${V.pack === 1 ? 'dig' : 'digs'} every level`));
	ch.appendChild(list); el.left.appendChild(ch);

	// ---- the middle: the wall, what a click does
	el.mid.innerHTML = '';
	el.mid.appendChild(h('div', 'dv-say', shop ? `Level ${V.level} cleared` : say(V)));
	const wall = h('div', 'dv-wall');
	const blastSet = play && mode === 'blast' ? new Set([cursor, ...E.NEAR[cursor]]) : null;
	for (let i = 0; i < E.TILES; i++) {
		const c = V.cells[i];
		let cls = 'dv-cell b-cell', inner = '';
		if (c) {
			cls += c.hid ? ' is-hid' : ' is-open';
			if (c.k === '*') { cls += ' is-gas'; inner = '☁'; }
			else if (isOre(c.k)) { cls += ' is-ore'; inner = gem(c.k); }
			if (!c.hid && c.k !== '*') inner += (c.gas ? `<span class="n-gas">${c.gas}</span>` : '') + (c.ore ? `<span class="n-ore">${c.ore}</span>` : '');
			if (fresh.has(i)) cls += ' is-new';
			if (V.last && V.last.at === i && V.last.level === V.level) cls += ' is-last';
		} else if (marks[i]) inner = marks[i] === 'g' ? '<span class="dv-mark-g">✖</span>' : '<span class="dv-mark-o">◆</span>';
		if (play && ctx.usedKeys && i === cursor) cls += ' is-cursor';
		if (blastSet && blastSet.has(i)) cls += ' is-blast';
		const b = h('button', cls, inner);
		b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none'; b.dataset.k = c ? c.k : marks[i] ? 'mark-' + marks[i] : 'rock';
		b.setAttribute('aria-label', 'Tile ' + (i + 1) + (c ? (c.k === '*' ? ': gas' : isOre(c.k) ? ': ' + E.ORES[c.k].name : ': open') + ', ' + c.gas + ' gas and ' + c.ore + ' ore beside it' : marks[i] ? ': rock, marked' : ': rock'));
		if (!play || !can) b.disabled = true;
		b.addEventListener('click', () => use(i));
		b.addEventListener('contextmenu', (ev) => { ev.preventDefault(); if (play && can) { cursor = i; mark(i); } });
		b.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse' && play && mode === 'blast' && cursor !== i) { cursor = i; ctx.render(); } });
		wall.appendChild(b);
	}
	el.mid.appendChild(wall);
	if (play && can) {
		const modes = h('div', 'dv-modes');
		const mk = (id, label, cls) => { const b = btn(label, cls + ' b-mode-' + id + (mode === id ? ' is-on' : ''), () => { mode = id; ctx.render(); }); b.setAttribute('aria-pressed', mode === id ? 'true' : 'false'); return b; };
		const bl = mk('blast', `Blast <span class="bal-muted">${V.dynamite}</span>`, 'bal-orange'); bl.disabled = V.dynamite <= 0;
		modes.append(mk('dig', 'Dig', 'bal-blue'), mk('mark', 'Mark', 'bal-grey'), bl);
		el.mid.appendChild(modes);
		el.mid.appendChild(h('div', 'dv-hint', `Arrows move · ${keyLabel('confirm')} dig · ${keyLabel('context')} mark · ${keyLabel('secondary')} blast · ${keyLabel('menu')} menu · a right click marks`));
	}

	// ---- right: the shop, what the wall holds
	el.right.innerHTML = '';
	if (shop) {
		const p = h('div', 'bal-panel dv-shop');
		p.appendChild(h('div', 'bal-h3', 'Shop'));
		V.offers.forEach((o, i) => {
			if (!o) { p.appendChild(h('div', 'dv-offer is-sold')); return; }
			const d = o.t === 'charm' ? E.CHARMS[o.id] : E.GOODS[o.id];
			const ico = o.t === 'charm' ? '<span class="dv-ico">✦</span>' : `<span class="dv-ico is-good">${o.id === 'dynamite' ? '🧨' : o.id === 'oil' ? '🔦' : '🎒'}</span>`;
			const b = h('button', 'dv-offer b-offer', `${ico}<span><b>${esc(d.name)}</b>${esc(d.text)}</span><span class="dv-price">${o.price}</span>`);
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = 'coin';
			if (!can || V.coins < o.price || (o.id === 'oil' && V.lamps >= E.MAX_LAMPS)) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'buy', i }));
			p.appendChild(b);
		});
		if (can) {
			const acts = h('div', 'dv-shop-acts');
			const rr = btn(`Reroll <span class="dv-price">${V.reroll}</span>`, 'bal-orange b-reroll', () => ctx.act({ t: 'reroll' })); rr.disabled = V.coins < V.reroll;
			acts.append(rr, btn('Next level', 'bal-green b-next', () => ctx.act({ t: 'next' })));
			p.appendChild(acts);
		}
		el.right.appendChild(p);
		if (ctx.mode === 'normal') el.right.appendChild(h('div', 'dv-hint', `Arrows choose · ${keyLabel('confirm')} buys`));
	}
	const copper = V.charms.includes('copper'), cutter = V.charms.includes('cutter'), geo = V.charms.includes('geologist') ? 15 : 0;
	const worth = (k) => (k === 'c' && copper ? 40 : E.ORES[k].chips * ((k === 'g' || k === 'm') && cutter ? 2 : 1)) + geo;
	el.right.appendChild(h('div', 'bal-panel', `<div class="dv-legend" id="dv-legend">${Object.values(E.ORES).map((o) => `${gem(o.id)}<span>${esc(o.name)} <span class="bal-t-blue">${worth(o.id)} Chips</span></span>`).join('')}
		<span class="n-gas" style="color:#ff7b70;text-align:center">2</span><span>tiles beside it that still hide <span style="color:#ff7b70">gas</span></span>
		<span class="n-ore" style="color:#f3b958;text-align:center">3</span><span>tiles beside it that still hide <span style="color:#f3b958">ore</span></span></div>`));
}
function shown(prev, V) {
	if (!prev || !V.last || (prev.last && prev.last.n === V.last.n)) return;
	fresh = new Set(V.last.opened);
	clearTimeout(freshTimer); freshTimer = setTimeout(() => { fresh = new Set(); }, 400);
	if (V.last.hit) sfx.error(); else if (V.last.gained) sfx.play('chips1', 1 + Math.min(1, V.last.mult * 0.08), 0.7); else sfx.play('cardSlide1', 0.9, 0.5);
	if (V.last.pay) setTimeout(() => sfx.coin(), 300);
}
function action(a, info) {
	const V = ctx.V;
	if (V.phase !== 'play') return false;
	const x = cursor % E.W, y = (cursor / E.W) | 0;
	if (a === 'left') { cursor = y * E.W + (x + E.W - 1) % E.W; ctx.render(); return true; }
	if (a === 'right') { cursor = y * E.W + (x + 1) % E.W; ctx.render(); return true; }
	if (a === 'up') { cursor = ((y + E.H - 1) % E.H) * E.W + x; ctx.render(); return true; }
	if (a === 'down') { cursor = ((y + 1) % E.H) * E.W + x; ctx.render(); return true; }
	if (info.repeat) return true;
	if (a === 'confirm') { use(cursor, 'dig'); return true; }
	if (a === 'context') { mark(cursor); return true; }
	if (a === 'secondary') { if (V.dynamite > 0) use(cursor, 'blast'); else { sfx.error(); ctx.toast('No dynamite'); } return true; }
	return false;
}

ctx = await startSolo({
	id: 'deepvein', name: 'Deepvein', tagline: 'Read the numbers. Dig the ore. Dodge the gas.',
	publish: 'publish-deepvein', state: 'deepvein-state', E,
	howTo: () => `
		<li>Each level is a wall of rock, ${E.W} tiles wide and ${E.H} deep. Some tiles hide ore, some hide gas. The top middle is already open.</li>
		<li>An open tile shows two numbers: in <span style="color:#ff7b70">red</span>, how many of the tiles touching it still hide gas; in <span style="color:#f3b958">gold</span>, how many still hide ore. No number means none.</li>
		<li>You have ${E.DIGS} digs a level. Ore scores its <span class="bal-t-blue">Chips</span> x <span class="bal-t-red">Mult</span>, and Mult goes up by 1 for every ore you dig in a row. An empty dig or gas starts the count again.</li>
		<li>Gas puts out a lamp. You have ${E.LAMPS} lamps for the whole run. Dynamite opens a tile and all 8 around it safely.</li>
		<li>Reach the target before your digs run out. Clearing a level pays coins for the shop: charms (${E.MAX_CHARMS} at most), dynamite, lamp oil, a bigger pack.</li>
		<li>Mark is for your own notes (once: gas, twice: ore, three times: clear). A tile you marked as gas cannot be dug by mistake.</li>
		<li>Keys: arrows move, ${keyLabel('confirm')} digs, ${keyLabel('context')} marks, ${keyLabel('secondary')} blasts, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	navOn: (V) => V.phase === 'shop',
	lost: (V) => (V.last && V.last.why === 'lamps' ? `Your last lamp went out on level ${V.level}.` : V.last && V.last.why === 'wall' ? `Nothing is left to dig. Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.` : `Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.`),
	lostTitle: 'Run over',
	overStats: (V) => [['Total score', E.fmt(V.total)], ['Best dig', E.fmt(V.best)]],
	best: (S) => S.best, bestLabel: 'Best dig',
	replayStepMs: 450,
});
window.__deepvein.table = { get cursor() { return cursor; }, get mode() { return mode; }, get marks() { return { ...marks }; }, setMode: (m) => { mode = m; ctx.render(); } };
