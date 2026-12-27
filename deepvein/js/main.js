// Deepvein — the page: the wall of rock on the shared run-game shell (site/solorun.js: the menu, the save, the stars,
// the live broadcast as 'publish-deepvein' with its bet report, the watch page, the replay viewer). The rules are
// engine.js.
//
//   normal run     click (or tap) a tile to dig it; the Mark and Blast buttons change what a click does (a right click
//                  always marks). Marks are your own notes: they change nothing in the run and nobody else sees them.
//   the belt       up to four tools under the wall: pick one, then the tile it is for (timber and coffee have a Use button)
//   keys / a pad   the arrows move over the wall, confirm digs or uses the tool in hand, context marks, secondary blasts,
//                  prev takes the next tool in hand (1 to 4: that one), next goes up (once the target is reached)
//   the charms     Night Shift's button stands where Dig is while there are no digs; the Apprentice has a button in the shop
//                  that moves it, because it does what the charm above it does
//   A run of older rules (engine.js) is drawn here too: rules 1 and 2 have no layer, no hard rock and nothing to dig on
//   for; before rules 5 there is no belt, only a count of dynamite.
//   ?spectate=<user> and ?replay=<seed>.<actions> draw the same wall from the engine's view, read-only
import * as E from './engine.js';
import { pic, gem, chip, says, tileStyle, rockSpot, apart, bossPic, ORE_PIC, THING } from './draw.js';
import { startSolo, h, btn, esc, sfx, keyLabel } from '/site/solorun.js';
import { isTyping, inputSuspended } from '/site/input.js';

let cursor = E.ENTRANCE + E.W;  // the tile the keys are on
let mode = 'dig';               // what a click does: 'dig' | 'mark' | 'blast' (dynamite) | another tool of the belt by its id
let marks = {};                 // tile -> 'g' (gas, I think) | 'o' (ore, I think): the player's own notes for this level
let marksFor = '';              // the level those notes belong to
let fresh = new Set(), freshTimer = null;   // the tiles just opened (they come down, in a wave from the one dug)
let dugAt = 0;                  // when that was (a redraw meanwhile goes on where the wave was)
let struck = null;              // the newest action, while it is being shown: { hit, saved, blast, crack, lost: the ore in a row it ended }
let flying = null;              // the ores it dug, on their way to the score (once, after the redraw)
let prevReached = false;        // was the target already reached before the newest action?
let ctx = null;
const el = {};
const SHOW = 420;               // ms: nothing of a dig is still moving after this, and a new dig never waits for it
const LAYER = ['#b07a4a', '#cfc7ae', '#77809a', '#9a7be0'];   // the layers' colours, on the depth marker
const isOre = (k) => !!E.ORES[k];

function build(table, c) {
	ctx = c;
	table.classList.add('dv-table'); el.root = table;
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
// ---- the belt. A tool in hand is a mode: dynamite's is 'blast' (as it was before there was a belt), any other's its id
const modeOf = (id) => (id === 'dynamite' ? 'blast' : id);
/** The charms that are used like a tool, once a wall: the engine's action (and the mode) -> the charm, and may it still? */
const BY_HAND = { rod: { id: 'rod', can: (V) => !V.kit.rod }, survey: { id: 'surveyor', can: (V) => V.kit.survey } };
const byHand = (V) => (V.kit && V.phase === 'play' ? Object.keys(BY_HAND).filter((t) => V.charms.includes(BY_HAND[t].id) && BY_HAND[t].can(V)) : []);
/** The tool in hand ({id, name, aim, text}), or null: the pick is. */
const inHand = (V) => (!V.belt || mode === 'dig' || mode === 'mark' ? null : BY_HAND[mode] ? { ...E.charmsOf(V.rev)[BY_HAND[mode].id], aim: true } : E.TOOLS[mode === 'blast' ? 'dynamite' : mode] || null);
/** Takes the tool of that slot in hand; the one already there is put away. */
function hold(slot) {
	const V = ctx.V, id = V.belt && V.belt[slot];
	if (!playing(V) || !ctx.canPlay()) return;
	if (!id) { sfx.error(); ctx.toast(V.belt ? 'Nothing on that part of the belt' : 'No tools in this run'); return; }
	mode = mode === modeOf(id) ? 'dig' : modeOf(id);
	sfx.select(); ctx.render();
}
function holdCharm(t) { if (!playing(ctx.V) || !ctx.canPlay()) return; mode = mode === t ? 'dig' : t; sfx.select(); ctx.render(); }
/** The next thing in hand: the pick, each kind of tool on the belt, then the charms that are used by hand. */
function nextInHand() {
	const V = ctx.V, all = V.belt ? ['dig', ...new Set(V.belt.map(modeOf)), ...byHand(V)] : V.dynamite > 0 ? ['dig', 'blast'] : ['dig'];
	if (all.length < 2) { sfx.error(); ctx.toast(V.belt ? 'No tools: the shop sells them' : 'No dynamite'); return; }
	mode = all[(all.indexOf(mode) + 1) % all.length];
	sfx.select(); ctx.render();
}
/** What is known of a closed tile's inside: its letter ('.' nothing), or ''. */
const known = (V, i) => (V.cells[i] ? '' : hardOf(V, i) === 'g' ? '*' : V.peek && V.peek[i] !== ' ' ? V.peek[i] : '');
/** The tiles the thing in hand would reach from here. */
function reach(V, at) {
	const t = mode === 'blast' ? 'dynamite' : mode, near = [at, ...E.NEAR[at]];
	if (t === 'dynamite') return near;
	if (t === 'sandbag') return near.filter((i) => !V.cells[i]);
	if (t === 'flare') return [at];
	if (t === 'rod') return V.cells[at] && !'#~'.includes(V.cells[at].k) ? [at] : [];
	if (t === 'survey') return V.cells[at] ? [] : [at];
	if (t === 'drill') return E.drillLine(at, (i) => !!V.cells[i] && V.cells[i].k === '#');
	if (t === 'sifter') return V.cells.map((_, i) => i).filter((i) => i % E.W === at % E.W || ((i / E.W) | 0) === ((at / E.W) | 0));
	return [];
}
function useTool(i) {
	const was = mode, t = inHand(ctx.V);
	mode = 'dig';
	const r = ctx.act(was === 'blast' || BY_HAND[was] ? { t: was, at: i } : { t: 'tool', id: was, at: t && t.aim ? i : -1 });
	if (!r.ok) { mode = was; ctx.render(); }
}
function use(i, how = mode) {
	const V = ctx.V;
	if (!ctx.canPlay() || V.phase !== 'play') return;
	cursor = i;
	if (how === 'mark') return mark(i);
	if (how === 'blast') mode = 'blast';
	else if (how !== 'dig' && inHand(V) && !inHand(V).aim) mode = how = 'dig';   // (coffee and timber are for no tile: a tile is dug)
	if (how !== 'dig') return useTool(i);
	if (V.cells[i]) return;
	if (V.digs <= 0 && E.nightLeft(V)) { sfx.error(); ctx.toast('No digs left: buy one first'); return; }
	if (tooFar(V, i)) { sfx.error(); ctx.toast('You can only dig tiles that touch an open one here'); return; }
	if (known(V, i) === '*') { sfx.error(); ctx.toast('There is gas in there: leave it, or blast it'); return; }
	if (marks[i] === 'g') { sfx.error(); ctx.toast('You marked that tile as gas: unmark it to dig it'); return; }
	ctx.act({ t: 'dig', at: i });
}
const hardOf = (V, i) => (V.hard ? V.hard[i] : '.');   // '.' plain, 'h' hard rock, 'g' cracked with gas inside, 'r' cracked and safe
/** Out of reach in the Narrow Seam. */
const tooFar = (V, i) => V.boss === 'seam' && !V.cells[i] && !E.NEAR[i].some((j) => V.cells[j] && !V.cells[j].hid && V.cells[j].k !== '#');
const coins = (n) => `<span class="bal-t-money">${n} ${n === 1 ? 'coin' : 'coins'}</span>`;
/** The Night Shift sells one more dig. */
function buyDig() { if (ctx.canPlay() && E.nightLeft(ctx.V)) ctx.act({ t: 'night' }); }
function goUp() {
	const V = ctx.V;
	if (!ctx.canPlay() || V.phase !== 'play') return;
	if (!V.reached) { sfx.error(); ctx.toast(V.boss === 'fault' ? 'Reach the target on both sides first' : V.boss === 'heart' && V.score >= V.target ? 'Find the Heart first' : 'Reach the target first'); return; }
	ctx.act({ t: 'up' });
}
const tiles = (n) => n + (n === 1 ? ' tile' : ' tiles');
/** What the charms remember for the ore to come: [the charm, what it says]. */
function props(V) {
	const k = V.kit, has = (id) => V.charms.includes(id), out = [], kinds = Object.values(E.ORES).map((o) => o.name);
	if (V.timber) out.push(['timber', `Timber${V.timber > 1 ? ' x' + V.timber : ''}: the next empty dig breaks nothing`]);
	if (!k || V.phase !== 'play') return out;
	if (k.box) out.push(['strongbox', `Strongbox: your next ore scores with ${k.box} more in a row`]);
	if (k.wind) out.push(['wind', `Second Wind: your next ore is number ${k.wind} in a row`]);
	if (k.stored) out.push(['patience', `Patience: your next ore counts ${k.stored} more`]);
	if (has('ladder') && k.rung >= 0) out.push(['ladder', `Ladder: +${E.RUNG * k.climb} Mult, last ore ${kinds[k.rung]}`]);
	if (has('echopick')) { const n = E.pickOf(V.rev) - (k.run % E.pickOf(V.rev)); out.push(['echopick', n === 1 ? 'Echoing Pick: your next ore scores twice' : `Echoing Pick: ${n} ore until one scores twice`]); }
	if (has('cutter') && k.top > 1) out.push(['cutter', `Gem Cutter: Gold and Gems score at x${k.top}`]);
	if (has('twin') && k.rung >= 0) out.push(['twin', `Twin Lodes: ${kinds[k.rung]} next scores +${k.chips * E.num(V, 'twin')} Chips`]);
	if (has('magpie')) { const n = V.cells.filter((c) => c && c.k === 's' && !c.hid).length; if (n) out.push(['magpie', `Magpie: Gold and Gems score +${n * E.oreChips(V, 's') * E.num(V, 'magpie')} Chips`]); }
	if (has('lastlamp') && V.lamps === 1) out.push(['lastlamp', `Last Lamp: every ore counts ${E.LAST * E.num(V, 'lastlamp')} more`]);
	if (has('mirror')) { const n = E.MIRROR - (k.dug % E.MIRROR); out.push(['mirror', n === 1 ? 'Mirror: your next dig digs two tiles' : `Mirror: ${n} digs until one digs two tiles`]); }
	if (has('collector')) out.push(['collector', k.set ? 'Collector: every kind found' : `Collector: still to find: ${k.left.map((c) => E.ORES[c].name).join(', ')}`]);
	if (E.num(V, 'pony') > (k.pony || 0)) out.push(['pony', 'Pit Pony: it will stop at gas']);
	if (E.num(V, 'tinker') > (k.tinker || 0)) out.push(['tinker', 'Tinker: your next tool is not used up']);
	if (has('foreman') && V.reached) out.push(['foreman', `Foreman: gas costs ${E.FOREMAN} lamps now`]);
	return out;
}
/** What a charm holds now, said under its rule. */
const holds = (V, id) => (!V.kit ? '' : id === 'piggy' && V.kit.took ? ` In it: ${coins(E.piggyHolds(V))}.` : id === 'pack' && V.kit.spare && V.phase === 'play' ? ` This wall: +${V.kit.spare}.` : id === 'fossil' ? ` You have ${V.kit.bones} of ${E.BONES}.` : id === 'night' && V.phase === 'play' && V.kit.night ? ` Bought: ${V.kit.night} of ${E.NIGHT * E.num(V, 'night')}.` : id === 'boot' && V.kit.boot ? ` Now: ${coins(E.sellPrice(V, id))}.` : id === 'apprentice' ? (E.copied(V) ? ` Now: ${E.charmsOf(V.rev)[E.copied(V)].name}, a second time.` : ' There is nothing it can copy now.') : '');
/** What the charms did in the newest action. */
function charmDid(V, L) {
	const seen = (L.shown || []).map((i) => known(V, i)), gas = seen.filter((c) => c === '*').length, ore = seen.find(isOre);
	return (L.mirror ? (L.mirror[1] ? `. Mirror: ${pop('bal-t-attn', '+' + E.fmt(L.mirror[1]), 260)}` : '. The Mirror dug a tile too') : '') + (L.chain ? `. Firedamp: ${L.chain.length} gas exploded` : '') + (L.free ? '. Straight Shaft: that dig was free' : '') + (L.bottled ? '. Bottled: +1 dynamite' : '') + (L.kept ? '. The Tinker kept the tool' : '')
		+ (L.bone >= 0 ? '. You found a fossil!' + (L.paid ? ' ' + coins(L.paid) : '') : '') + (L.set ? `. Collector: ${coins(L.set)}` : '') + (L.twice ? '. Twice, for the Echoing Pick' : '') + (L.more ? `. Gem Cutter: ${pop('bal-t-attn', '+' + E.fmt(L.more), 280)}` : '') + (gas ? `. The Moth found gas${gas > 1 ? ' in ' + tiles(gas) : ''}` : '') + (ore ? `. Echo: ${E.ORES[ore].name} found` : '');
}
/** What the boss did after the newest dig. */
function bossDid(L) {
	const b = L.boss, n = b ? b.tiles.length : 0;
	return !b ? '' : '. ' + (b.t === 'flood' ? 'The water rises: ' + tiles(n) + ' lost' : b.t === 'cavein' ? 'Rock fell and buried a tile' : b.t === 'creep' ? 'Some gas has moved' : 'It wakes: ' + tiles(n) + ' swallowed');
}
const pips = (n, of, cls = '') => `<span class="dv-pips${cls}">${Array.from({ length: of }, (_, i) => `<i class="${i < n ? 'is-on' : ''}"></i>`).join('')}</span>`;
/** How the boss stands: [what it says, a picture of it]. */
const STANDS = {
	store: (V) => [V.coins > 0 ? 'The next dig costs 1 coin' : 'No coins: a dig costs 2 digs', ''],
	fools: (V) => [V.fools + ' fool’s gold still hidden', pic('fools_gold')],
	flood: (V) => [V.water >= E.H ? 'All of it is under water' : V.turn === 1 ? 'The next dig brings the water up' : `The water rises in ${V.turn} digs`, pips(E.FLOOD_EVERY - V.turn, E.FLOOD_EVERY, ' is-water')],
	creep: (V) => [V.turn === 1 ? 'Gas moves after the next dig' : `Gas moves in ${V.turn} digs`, pips(E.CREEP_EVERY - V.turn, E.CREEP_EVERY)],
	sleeper: (V) => [`Noise ${V.noise} of ${E.SLEEP}`, pips(V.noise, E.SLEEP)],
	heart: (V) => [V.heart ? 'The Heart is found' : 'The Heart is still hidden', pic('heart', '', V.heart ? '' : 'opacity:.35')],
};
/** The boss's panel: the one whose wall this is, or the one that comes next. */
function bossPanel(V, cls) {
	const id = V.boss || V.comes, b = E.BOSSES[id], st = V.boss && STANDS[id] && STANDS[id](V);
	const p = h('div', 'bal-panel dv-boss ' + cls, `<div class="dv-boss-h">${bossPic(id)}<div><b>${esc(b.name)}</b>${V.boss ? '' : `<span class="bal-muted">The boss of level ${V.ahead}.</span> `}${esc(b.text)}.</div></div>` + (st ? `<div class="dv-boss-st"><span>${st[0]}</span>${st[1]}</div>` : ''));
	p.dataset.boss = id;
	return p;
}
/** A part of the line that says how a dig scored: it is there at once, and pops up in its turn. */
const pop = (cls, text, ms) => `<span class="${cls}${struck ? ' dv-pop' : ''}"${struck ? ` style="--d:${ms}ms"` : ''}>${text}</span>`;
function say(V) {
	const L = V.last;
	if (V.phase === 'shop') return `Level ${V.level} cleared` + (L && L.pay ? ': ' + coins(L.pay) : '');
	const night = E.nightLeft(V), out = V.belt && V.phase === 'play' && V.digs <= 0 && !V.reached ? (night ? '. No digs left: buy one' : '. No digs left: use a tool') : '';
	if (!L || L.level !== V.level) return V.phase !== 'play' ? '' : V.boss ? 'Boss wall: ' + esc(E.BOSSES[V.boss].name) : V.layer === 4 ? 'It is dark: one number, gas and ore together' : `${chip('gas', 2)} gas beside that tile. ${chip('ore', 3)} ore beside it.`;
	const first = V.reached && !L.haul && prevReached === false ? '. Target reached!' : '';
	if (L.t === 'rod') return L.far ? `Dowsing Rod: the nearest Gold or Gem is ${L.far} ${L.far === 1 ? 'step' : 'steps'} away` + (L.shown ? '. There it is' : '') : 'Dowsing Rod: no Gold or Gem is hidden here';
	if (L.t === 'night') return 'Night Shift: +1 dig';
	if (L.stopped) return 'The Pit Pony stopped: there is gas in there' + (V.reached ? '. The haul is safe' : '') + bossDid(L) + out;
	if (L.t === 'tool') return toolDid(V, L) + charmDid(V, L) + bossDid(L) + first + out;
	if (L.t === 'blast') return (L.gained ? `Blast: ${E.fmt(L.gained)} Chips${L.got ? ` from ${L.got.length} ore in a row` : ' of ore collected'}` : 'Blast: no ore there') + charmDid(V, L) + (L.haul ? ', ' + coins(L.haul) + ' to the haul' : '') + bossDid(L) + first + out;
	if (L.cracked) return (hardOf(V, L.at) === 'g' ? 'Cracked: there is gas inside' : 'Cracked: it is safe. Dig it again to open it') + bossDid(L) + out;
	if (L.held) return 'Gas! The sandbags held it: no lamp lost' + bossDid(L) + out;
	if (L.hit) return (L.saved ? 'Gas! The canary took it: no lamp lost' : L.dark == null ? 'Gas! A lamp went out' : 'Gas! ' + [L.burnt && `The candle burnt ${L.burnt} ${L.burnt === 1 ? 'dig' : 'digs'}`, L.dark > 1 ? L.dark + ' lamps went out' : L.dark ? 'A lamp went out' : ''].filter(Boolean).join('. ')) + (V.reached ? ', and the haul is gone' : '') + charmDid(V, L) + bossDid(L) + out;
	if (L.found === 'H') return 'The Heart of the Mountain!' + first;
	if (L.found === 'f') return 'Fool’s gold: worth nothing' + (L.timber ? '. The timber held your run' : '') + out;
	if (L.haul) return `${E.ORES[L.found].name}: ${coins(L.haul)} to the haul` + charmDid(V, L) + bossDid(L);
	if (isOre(L.found)) return `${E.ORES[L.found].name}: ${pop('bal-t-blue', L.chips, 60)} x ${pop('bal-t-red', L.mult, 140)} = ${pop('bal-t-attn', E.fmt(L.gained), 230)}` + charmDid(V, L) + bossDid(L) + first + out;
	return (L.opened.length > 1 ? `Nothing here: a pocket of ${L.opened.length} tiles opened` : 'Nothing here') + (L.timber ? '. The timber held your run' : '') + charmDid(V, L) + bossDid(L) + out;
}
const NAMES = { '.': 'nothing in there', '*': 'gas in there', f: 'fool’s gold in there', H: 'the Heart is in there', c: 'copper in there', s: 'silver in there', g: 'gold in there', m: 'a diamond in there' };
/** What the tool just used did. */
function toolDid(V, L) {
	const x = L.at % E.W, y = (L.at / E.W) | 0, n = (k) => (k || 0) + ' ore';
	if (L.tool === 'flare') return 'Flare: ' + (NAMES[L.found] || 'nothing in there');
	if (L.tool === 'sandbag') return 'Sandbags: gas you dig under them does no harm';
	if (L.tool === 'timber') return 'Timber: your next empty dig breaks nothing';
	if (L.tool === 'coffee') return `Coffee: +${E.COFFEE} digs`;
	if (L.tool === 'sifter') return `Sifter: ${n(V.rows && V.rows[y])} in that row, ${n(V.cols && V.cols[x])} in that column`;
	return (L.got.length ? `Drill: ${n(L.got.length)}, ${pop('bal-t-attn', E.fmt(L.gained), 120)} Chips` : 'Drill: no ore there') + (L.haul ? ', ' + coins(L.haul) + ' to the haul' : '') + (L.stop >= 0 ? '. It stopped at gas' : '') + (L.timber ? '. The timber held your run' : '');
}
function render(V) {
	const shop = V.phase === 'shop', can = ctx.canPlay(), play = playing(V);
	const key = V.run + ':' + V.level;
	if (marksFor !== key) { marks = {}; marksFor = key; }
	for (const i of Object.keys(marks)) if (V.cells[i]) delete marks[i];
	if (!play || (V.belt && mode !== 'mark' && mode !== 'dig' && !V.belt.some((id) => modeOf(id) === mode) && !byHand(V).includes(mode))) mode = 'dig';
	const held = inHand(V), goods = E.goodsOf(V.rev), charms = E.charmsOf(V.rev);
	const layer = V.layer || 1, wave = Math.max(1, ...[...fresh].map((i) => apart(V.last ? V.last.at : -1, i))), wait = (i) => Math.round(apart(V.last ? V.last.at : -1, i) * Math.min(30, 120 / wave));
	document.body.dataset.layer = layer;

	// ---- left
	el.left.innerHTML = '';
	const bar = (n, of) => `<div class="bal-bar"><div class="bal-bar-fill bal-blue" style="width:${Math.min(100, (100 * n) / of)}%"></div></div>`;
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>Level</span><b id="dv-level">${V.level}<span class="bal-muted">/${V.levels}</span></b></div>
		${V.layer ? `<div class="dv-hint" id="dv-layer">${E.LAYERS[V.layer - 1].name} · ${E.LAYOUTS[V.layout].name}</div>` : ''}
		<div class="sr-stat"><span>Target</span><b class="bal-t-attn" id="dv-target">${V.half ? E.fmt(V.half) + ' a side' : E.fmt(V.target)}</b></div>
		<div class="sr-stat"><span>Score</span><b id="dv-score">${E.fmt(V.score)}</b></div>
		${V.half ? `<div class="dv-side2" id="dv-halves">${V.halves.map((n, k) => `<div><span class="dv-hint">${k ? 'Right' : 'Left'} ${E.fmt(n)}</span>${bar(n, V.half)}</div>`).join('')}</div>` : bar(V.score, V.target)}`));
	if (V.pay) el.left.appendChild(h('div', 'bal-panel dv-pay', `<div class="sr-stat"><span>Haul</span><b class="bal-t-money" id="dv-haul">${V.haul}</b></div>
		<div class="dv-hint">Going up pays ${[[V.pay.base, 'for the level'], [V.pay.boss, 'for the boss'], [V.pay.digs, 'for digs left'], [V.pay.haul, 'haul'], [V.pay.piggy, 'Piggy Bank']].filter((x) => x[0]).map((x) => x.join(' ')).join(' + ')}. Ore adds to the haul. Gas empties it.</div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="dv-calc"><span>Next ore</span><span class="dv-mult" id="dv-mult">x${V.mult}</span></div><div class="dv-links" aria-hidden="true">${links(V)}</div><div class="dv-hint">${V.streak ? V.streak + ' ore in a row' : 'Ore in a row raises Mult'}</div><div class="dv-props" id="dv-props">${props(V).map(([id, s]) => `<div class="dv-prop" data-prop="${id}">${pic(id)}<span>${s}</span></div>`).join('')}</div>`));
	el.left.appendChild(h('div', 'bal-panel', `<div class="sr-stat"><span>${pic('pick')} Digs</span><b class="bal-t-blue" id="dv-digs">${V.digs}</b></div>
		${V.belt ? '' : `<div class="sr-stat"><span>${pic('dynamite')} Dynamite</span><b class="bal-t-attn" id="dv-dyn">${V.dynamite}</b></div>`}
		<div class="sr-stat"><span>${pic('coin')} Coins</span><b class="bal-t-money" id="dv-coins">${V.coins}</b></div>
		<div class="sr-stat"><span>Hidden</span><span id="dv-left">${V.oresLeft} ore · ${V.gasLeft} gas</span></div>`));
	// (in play the belt is under the wall; in the shop, and for one who watches, it is a list here)
	if (V.belt && !(play && can)) {
		const bp = h('div', 'bal-panel dv-belt-list', `<div class="sr-stat"><span>Belt</span><span class="bal-muted">${V.belt.length}/${E.BELT}</span></div>`), tools = h('div', 'dv-tools');
		V.belt.forEach((id, i) => { const r = ownRow(E.TOOLS[id], shop && can && 'b-drop', () => ctx.act({ t: 'drop', i }), true); r.dataset.tool = id; r.title = E.TOOLS[id].text; tools.appendChild(r); });
		if (!V.belt.length) tools.appendChild(h('div', 'bal-muted', 'No tools: the shop sells them.'));
		bp.appendChild(tools); el.left.appendChild(bp);
	}
	const ch = h('div', 'bal-panel');
	ch.appendChild(h('div', 'sr-stat', `<span>Charms</span><span class="bal-muted">${V.charms.length}/${E.MAX_CHARMS}</span>`));
	const list = h('div', 'dv-charms');
	V.charms.forEach((id, i) => {
		list.appendChild(ownRow(charms[id], shop && can && 'b-sell', () => ctx.act({ t: 'sell', i }), false, E.sellPrice(V, id), holds(V, id)));
		if (id === 'apprentice' && shop && can && V.charms.length > 1) list.appendChild(btn(i ? 'Move the Apprentice up' : 'Move the Apprentice to the end', 'bal-grey b-shift', () => ctx.act({ t: 'shift' })));
	});
	if (!V.charms.length) list.appendChild(h('div', 'bal-muted', 'None yet: the shop sells them.'));
	if (V.pack) list.appendChild(h('div', 'dv-charm', `${pic('bigpack')}<span><b>Bigger Pack x${V.pack}</b>+${V.pack} ${V.pack === 1 ? 'dig' : 'digs'} every level</span>`));
	for (const p of V.assay ? Object.values(E.PAPERS) : []) if (V.assay[p.ore]) list.appendChild(h('div', 'dv-charm is-paper', `${pic(p.id)}<span><b>${esc(p.name)}${V.assay[p.ore] > p.chips ? ' x' + V.assay[p.ore] / p.chips : ''}</b>${esc(E.ORES[p.ore].name)} is worth +${V.assay[p.ore]} Chips</span>`));
	ch.appendChild(list); el.left.appendChild(ch);

	// ---- the middle: the wall, what a click does
	el.mid.innerHTML = '';
	el.mid.style.setProperty('--e', (struck ? Math.round(performance.now() - dugAt) : 0) + 'ms');
	const top = h('div', 'dv-top');
	const lamps = h('div', 'dv-lamps', Array.from({ length: Math.max(E.LAMPS, V.lamps) }, (_, i) => pic(i < V.lamps ? 'lamp' : 'lamp_out', struck && i >= V.lamps && i < V.lamps + struck.dark ? 'is-dying' : '')).join(''));
	lamps.id = 'dv-lamps'; lamps.dataset.n = V.lamps; lamps.setAttribute('role', 'img'); lamps.setAttribute('aria-label', `${V.lamps} ${V.lamps === 1 ? 'lamp' : 'lamps'} lit`);
	const depth = h('div', 'dv-depth', `<span>${V.level * 25} m down</span><span class="dv-notches">${Array.from({ length: V.levels }, (_, i) => `<i class="${i + 1 < V.level ? 'is-done' : i + 1 === V.level ? 'is-now' : ''}" style="--c:${V.layer ? LAYER[(i / 2) | 0] : LAYER[0]}"></i>`).join('')}</span>`);
	depth.setAttribute('role', 'img'); depth.setAttribute('aria-label', `Level ${V.level} of ${V.levels}`);
	top.append(lamps, h('div', 'dv-say', say(V)), depth);
	el.mid.appendChild(top);
	if (V.boss) el.mid.appendChild(bossPanel(V, 'dv-boss-bar'));   // (on a phone held upright: the rule beside its wall)
	const wall = h('div', 'dv-wall' + (struck && (struck.blast || struck.shook) ? ' is-shook' : '') + (V.boss === 'fault' ? ' is-fault' : ''));
	wall.style.setProperty('--dark', Math.min(0.8, 0.34 + 0.14 * Math.max(0, E.LAMPS - V.lamps) + (layer === 4 ? 0.14 : 0)).toFixed(2));
	const solid = (j) => !V.cells[j] || V.cells[j].hid || V.cells[j].k === '#' || (V.cells[j].k === '~' && V.boss !== 'flood');
	const taken = struck && V.last && V.last.boss && V.last.level === V.level ? V.last.boss.tiles : [];
	const blastSet = play && can && mode !== 'dig' && mode !== 'mark' ? new Set(reach(V, cursor)) : null;
	for (let i = 0; i < E.TILES; i++) {
		const c = V.cells[i];
		const hard = c ? '.' : hardOf(V, i), inside = known(V, i), bag = !c && !!V.bags && V.bags[i] === '1';
		let cls = 'dv-cell b-cell', inner = '', look = 'rock';
		if (c && c.k === '#') { cls += ' is-pillar'; look = 'pillar'; }
		else if (c && c.k === '~') { cls += ' is-lost' + (taken.includes(i) ? ' is-taken' : ''); look = V.boss === 'flood' ? 'water' : 'rubble'; }
		else if (c) {
			cls += c.hid ? ' is-hid' : ' is-open'; look = c.hid ? 'rock' : 'open';
			if (c.k === '*') { cls += ' is-gas'; inner = pic('gas', 'dv-gas'); }
			else if (isOre(c.k)) { cls += ' is-ore'; inner = gem(c.k); }
			else if (THING[c.k]) { cls += ' is-ore'; inner = pic(THING[c.k], 'dv-gem'); }
			if (!c.hid && c.k !== '*') inner += says(c);
			if (fresh.has(i) && !c.hid) { cls += ' is-new'; inner += `<i class="dv-pic dv-break" style="${rockSpot(layer, i)}"></i>` + (struck && struck.blast ? '<i class="dv-flash"></i>' : ''); }
			if (V.kit && V.kit.rod && V.kit.rod.at === i && !c.hid) inner += chip('rod', V.kit.rod.far);
			if (V.last && V.last.at === i && V.last.level === V.level) cls += ' is-last';
		} else if (inside && hard === '.') { cls += ' is-peek'; inner = inside === '*' ? pic('gas', 'dv-in-gas') : inside === '.' ? pic('safe', 'dv-in-safe') : pic(ORE_PIC[inside] || THING[inside], 'dv-in-ore'); }
		else if (marks[i]) inner = marks[i] === 'g' ? pic('mark_gas', 'dv-mark-g') : pic('mark_ore', 'dv-mark-o');
		else if (hard === 'g') inner = pic('gas', 'dv-in-gas');
		else if (hard === 'r') inner = pic('safe', 'dv-in-safe');
		if (V.kit && V.kit.bone === i && !(c && c.hid)) inner += pic('bone', 'dv-bone');
		if (bag) inner += pic('sandbag', 'dv-bag');
		if (!c && play) cls += tooFar(V, i) ? ' is-far' : V.boss === 'flood' && V.turn === 1 && ((i / E.W) | 0) === E.H - 1 - V.water ? ' is-next' : '';
		if (hard !== '.') { cls += hard === 'h' ? ' is-hard' : ' is-hard is-cracked'; look = hard === 'h' ? 'hard' : 'cracked'; }
		if (struck && struck.shown.includes(i)) cls += ' is-new';
		if (struck && V.last.at === i) {
			if (struck.crack) cls += ' is-new';
			if (!struck.blast) inner += pic(struck.saved ? 'canary' : struck.stopped ? 'pony' : struck.held ? 'sandbag' : struck.tool || 'pick', 'dv-swing');
			if (struck.hit) inner += pic('gas', 'dv-puff');
		}
		if (play && ctx.usedKeys && i === cursor) cls += ' is-cursor';
		if (blastSet && blastSet.has(i)) cls += ' is-blast';
		const b = h('button', cls, inner);
		b.style.cssText = tileStyle(layer, i, look, solid) + (fresh.has(i) ? `;--d:${wait(i)}ms` : '');
		b.type = 'button'; b.dataset.i = i; b.dataset.sfx = 'none'; b.dataset.k = c ? c.k : marks[i] ? 'mark-' + marks[i] : 'rock'; if (hard !== '.') b.dataset.hard = hard;
		b.setAttribute('aria-label', 'Tile ' + (i + 1) + (c && c.k === '#' ? ': a pillar' : c && c.k === '~' ? (V.boss === 'flood' ? ': under water' : ': buried') : c ? (c.k === '*' ? ': gas' : isOre(c.k) ? ': ' + E.ORES[c.k].name : c.k === 'f' ? ': fool’s gold' : c.k === 'H' ? ': the Heart' : ': open') + ', ' + reads(c)
			: (hard === 'h' ? ': hard rock' : hard === 'g' ? ': cracked rock, gas inside' : hard === 'r' ? ': cracked rock, safe' : ': rock') + (inside && hard === '.' ? ', ' + NAMES[inside] : '') + (bag ? ', sandbagged' : '') + (marks[i] ? ', marked' : '') + (tooFar(V, i) ? ', out of reach' : '')));
		if (!play || !can) b.disabled = true;
		b.addEventListener('click', () => use(i));
		b.addEventListener('contextmenu', (ev) => { ev.preventDefault(); if (play && can) { cursor = i; mark(i); } });
		b.addEventListener('pointerenter', (ev) => { if (ev.pointerType === 'mouse' && play && inReachOf(mode) && cursor !== i) { cursor = i; ctx.render(); } });
		wall.appendChild(b);
	}
	// (what the sifters count: on the timbers, beside the row and over the column)
	for (const [list, side, at] of [[V.rows, 'row', 'top'], [V.cols, 'col', 'left']]) (list || []).forEach((n, k) => {
		if (n == null) return;
		const s = h('span', 'dv-sift is-' + side, String(n));
		s.dataset[side] = k; s.style[at] = `calc(var(--cs) * ${k})`;
		s.setAttribute('role', 'img'); s.setAttribute('aria-label', `${n} hidden ore in ${side === 'row' ? 'row' : 'column'} ${k + 1}`);
		wall.appendChild(s);
	});
	el.mid.appendChild(wall);
	const under = h('div', 'dv-under');   // (it keeps its height, so the wall stays where it is when the shop opens)
	el.mid.appendChild(under);
	el.root.classList.toggle('is-shop', shop);
	if (play && can) {
		const modes = h('div', 'dv-modes');
		const mk = (id, label, cls) => { const b = btn(label, cls + ' b-mode-' + id + (mode === id ? ' is-on' : ''), () => { mode = id; ctx.render(); }); b.setAttribute('aria-pressed', mode === id ? 'true' : 'false'); b.setAttribute('aria-label', { dig: 'Dig', mark: 'Mark', blast: 'Blast' }[id]); return b; };
		const lb = (s) => `<span class="dv-lb">${s}</span>`;   // (a phone on its side has room for the picture only)
		// (out of digs, the Night Shift's button stands where Dig is: there is nothing to dig with)
		if (E.nightLeft(V)) { const b = btn(`${pic('night')}<span class="dv-lb">Buy a dig</span> <span class="dv-count">${E.NIGHT_COST}</span>${pic('coin')}`, 'bal-green b-night', buyDig); b.setAttribute('aria-label', `Buy a dig for ${E.NIGHT_COST} coins`); modes.append(b); }
		else modes.append(mk('dig', pic('pick') + lb('Dig'), 'bal-blue'));
		// (a tool that is for no tile has its button where Mark is, so that nothing moves)
		if (held && !held.aim) modes.append(btn('Use', 'bal-green b-use', () => useTool(cursor)));
		else modes.append(mk('mark', pic('mark_gas') + lb('Mark'), 'bal-grey'));
		if (V.belt) modes.append(belt(V));
		else { const bl = mk('blast', `${pic('dynamite')}Blast <span class="dv-count">${V.dynamite}</span>`, 'bal-orange'); bl.disabled = V.dynamite <= 0; modes.append(bl); }
		if (V.reached) modes.append(btn(`${pic('up')}Go up <span class="dv-count">+${V.pay.all}</span>${pic('coin')}`, 'bal-green b-up', goUp));
		under.appendChild(modes);
		if (held) under.appendChild(toolText(held));
		else under.appendChild(h('div', 'dv-hint dv-keys', `Arrows move · ${keyLabel('confirm')} ${E.nightLeft(V) ? 'buys a dig' : 'dig'} · ${keyLabel('context')} mark · ${V.belt ? V.belt.length ? keyLabel('prev') + ' or 1 to ' + E.BELT + ' takes a tool · ' : byHand(V).length ? keyLabel('prev') + ' takes a charm in hand · ' : '' : keyLabel('secondary') + ' blast · '}${V.reached ? keyLabel('next') + ' go up · ' : ''}${keyLabel('menu')} menu · a right click marks`));
	}

	// ---- right: the shop, what the wall holds
	el.right.innerHTML = '';
	if (shop) {
		const p = h('div', 'bal-panel dv-shop');
		p.appendChild(h('div', 'bal-h3 dv-shop-h', `<span>Shop</span><span class="dv-price">${V.coins}${pic('coin')}</span>`));
		V.offers.forEach((o, i) => {
			if (!o) { p.appendChild(h('div', 'dv-offer is-sold')); return; }
			const d = o.t === 'charm' ? charms[o.id] : goods[o.id], full = !!V.belt && !!E.TOOLS[o.id] && V.belt.length >= E.BELT;
			const ico = `<span class="dv-ico${o.t !== 'charm' ? ' is-good' : d.rarity ? ' is-' + d.rarity : ''}">${pic(o.id)}</span>`;
			const b = h('button', 'dv-offer b-offer', `${ico}<span><b>${esc(d.name)}${d.rarity ? ` <i class="dv-rarity">${E.RARITIES[d.rarity].name}</i>` : ''}</b>${full ? '<em>Your belt is full: sell a tool first</em>' : esc(d.text)}</span><span class="dv-price">${o.gift ? 'Free' : o.price + pic('coin')}</span>`);
			if (d.rarity) b.dataset.rarity = d.rarity;
			b.type = 'button'; b.dataset.f = '1'; b.dataset.i = i; b.dataset.sfx = 'coin';
			if (!can || full || V.coins < o.price || (o.id === 'oil' && V.lamps >= E.MAX_LAMPS)) b.disabled = true;
			b.addEventListener('click', () => ctx.act({ t: 'buy', i }));
			p.appendChild(b);
		});
		if (can) {
			const acts = h('div', 'dv-shop-acts');
			const rr = btn(`Reroll <span class="dv-count">${V.reroll}</span>${pic('coin')}`, 'bal-orange b-reroll', () => ctx.act({ t: 'reroll' })); rr.disabled = V.coins < V.reroll;
			acts.append(rr, btn('Next level', 'bal-green b-next', () => ctx.act({ t: 'next' })));
			p.appendChild(acts);
		}
		el.right.appendChild(p);
		if (ctx.mode === 'normal') el.right.appendChild(h('div', 'dv-hint dv-keys', `Arrows choose · ${keyLabel('confirm')} buys`));
	}
	if (held && can) { const p = toolText(held); p.classList.add('bal-panel', 'is-side'); el.right.appendChild(p); }   // (on a phone held sideways: there is no room for it under the wall)
	if (V.boss) el.right.appendChild(bossPanel(V, 'is-now'));
	// (the Long Dark's tiles do not read as the layer says)
	if (V.layer && !shop) el.right.appendChild(h('div', 'bal-panel dv-where', `${V.boss === 'longdark' ? '' : `<b>${E.LAYERS[V.layer - 1].name}</b><div>${esc(E.LAYERS[V.layer - 1].text)}.</div>`}<b>${E.LAYOUTS[V.layout].name}</b><div>${esc(E.shapeText(V))}.</div>`));
	if (V.comes && !V.boss) el.right.appendChild(bossPanel(V, 'is-ahead'));
	el.right.appendChild(h('div', 'bal-panel', `<div class="dv-legend" id="dv-legend">${Object.values(E.ORES).map((o) => `${gem(o.id)}<span>${esc(o.name)} <span class="bal-t-blue">${E.oreChips(V, o.id)} Chips</span></span>`).join('')}
		${chip('gas', 2)}<span>tiles beside it that still hide <span style="color:#ff7b70">gas</span></span>
		${V.boss === 'longdark' ? chip('ore', '+') + '<span>some <span style="color:#f3b958">ore</span> beside it</span>' : chip('ore', 3) + '<span>tiles beside it that still hide <span style="color:#f3b958">ore</span></span>'}
		${V.boss === 'blackout' ? chip('ask', '?') + '<span>too old to read</span>' : ''}${V.boss === 'heart' && !V.heart ? chip('far', 3) + '<span>steps to the Heart</span>' : ''}
		${(V.layer === 2 || V.layer === 4) && V.boss !== 'longdark' ? chip('sum', 5) + '<span>gas and ore <span style="color:#a9d8ff">together</span></span>' : ''}
		${V.kit && V.charms.includes('loupe') ? pic('gold_ore', '', '--s:15px') + '<span>in a corner: the best ore touching it</span>' : ''}${V.kit && V.kit.rod ? chip('rod', V.kit.rod.far) + '<span>steps to the nearest Gold or Gem, when you asked</span>' : ''}
		${V.layer === 3 ? `<span class="dv-key is-hard" style="${tileStyle(3, 0, 'hard')}"></span>` + '<span>hard rock: two digs</span>' : ''}</div>`));
	fly();
}
/** A charm or a tool one has: a line of a list; with a class, a button that sells it. brief: only its name */
function ownRow(c, sell, go, brief, price = Math.floor(c.price / 2), more = '') {
	const row = h(sell ? 'button' : 'div', 'dv-charm', `${pic(c.id)}<span><b>${esc(c.name)}${sell ? ` <span class="dv-price">sell +${price}</span>` : ''}</b>${brief ? '' : esc(c.text) + (more ? '.' + more : '')}</span>`);
	if (sell) { row.type = 'button'; row.dataset.f = '1'; row.dataset.sfx = 'coin'; row.classList.add(sell); row.addEventListener('click', go); }
	return row;
}
const toolText = (t) => h('div', 'dv-tool-text', `<b>${esc(t.name)}</b> ${esc(t.text)}.`);
const inReachOf = (m) => m !== 'dig' && m !== 'mark' && m !== 'timber' && m !== 'coffee';
/** The belt under the wall: a button for each tool, a hole for each free place. */
function belt(V) {
	const row = h('div', 'dv-belt');
	row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Belt');
	for (let i = 0; i < E.BELT; i++) {
		const id = V.belt[i], t = E.TOOLS[id];
		if (!t) { row.appendChild(h('span', 'dv-slot is-free')); continue; }
		const on = mode === modeOf(id), b = h('button', 'dv-slot b-slot b-mode-' + modeOf(id) + (on ? ' is-on' : ''), `${pic(id)}<span class="dv-slot-n">${i + 1}</span>`);
		b.type = 'button'; b.dataset.slot = i; b.dataset.tool = id; b.title = `${t.name}: ${t.text}`; b.dataset.sfx = 'none';
		b.setAttribute('aria-label', t.name); b.setAttribute('aria-pressed', on ? 'true' : 'false');
		b.addEventListener('click', () => hold(i));
		row.appendChild(b);
	}
	for (const t of byHand(V)) {   // (the charms that are used: here until they were)
		const c = E.charmsOf(V.rev)[BY_HAND[t].id], on = mode === t, b = h('button', 'dv-slot is-charm b-charm b-mode-' + t + (on ? ' is-on' : ''), pic(c.id));
		b.type = 'button'; b.dataset.charm = c.id; b.title = `${c.name}: ${c.text}`; b.dataset.sfx = 'none';
		b.setAttribute('aria-label', c.name); b.setAttribute('aria-pressed', on ? 'true' : 'false');
		b.addEventListener('click', () => holdCharm(t));
		row.appendChild(b);
	}
	return row;
}
/** A tile's numbers, in words. */
const reads = (c) => (c.sum != null ? c.sum + ' gas or ore beside it' : c.gas == null ? 'its numbers cannot be read' : c.gas + ' gas and ' + (c.ore != null ? c.ore : c.some ? 'some' : 'no') + ' ore beside it') + (c.far ? ', ' + c.far + (c.far === 1 ? ' step' : ' steps') + ' from the Heart' : '') + (c.best ? ', the best ore beside it is ' + E.ORES[c.best].name : '');
/** The chain of ore in a row: a link for each, the last ones when there are many; the links a miss broke are shown breaking. */
const LINKS = 8;
function links(V) {
	const n = Math.min(LINKS, V.streak), broke = struck && struck.lost ? Math.min(LINKS, struck.lost) : 0;
	return Array.from({ length: Math.max(n, broke) || 1 }, (_, i) => (i < n ? pic('link', struck && i === n - 1 ? 'dv-pop' : '', '--d:120ms') : pic('link_off', broke ? 'dv-pop' : 'is-off', broke ? `--d:${i * 15}ms` : ''))).join('');
}
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** The ore just dug goes to the score (or the haul), over everything and in nobody's way. */
function fly() {
	const go = flying; flying = null;
	if (!go || still() || !document.body.animate) return;
	const to = document.getElementById(go.to);
	if (!to) return;
	const t = to.getBoundingClientRect();
	for (const [i, k] of go.ores) {
		const cell = el.mid.querySelector(`.b-cell[data-i="${i}"]`);
		if (!cell) continue;
		const f = cell.getBoundingClientRect(), p = h('div', 'dv-fly', pic(ORE_PIC[k], '', `--s:${Math.round(f.width * 0.7)}px`));
		p.style.left = f.left + f.width * 0.15 + 'px'; p.style.top = f.top + f.height * 0.15 + 'px';
		document.body.appendChild(p);
		const dx = t.left + t.width / 2 - f.left - f.width / 2, dy = t.top + t.height / 2 - f.top - f.height / 2;
		const a = p.animate([{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'translate(0, -30%) scale(1.15)', offset: 0.3 }, { opacity: 1, transform: `translate(${dx}px, ${dy}px) scale(.45)` }], { duration: 300, delay: 90, easing: 'ease-in', fill: 'backwards' });
		a.onfinish = a.oncancel = () => p.remove();
		p.style.opacity = 0;
	}
	to.classList.add('dv-bump'); to.style.setProperty('--d', '380ms');
}
function shown(prev, V) {
	if (!prev || !V.last || (prev.last && prev.last.n === V.last.n)) return;
	prevReached = !!prev.reached && prev.level === V.level;
	const L = V.last, same = prev.level === V.level;
	fresh = new Set(L.opened); dugAt = performance.now();
	struck = { hit: !!L.hit, saved: !!L.saved, stopped: !!L.stopped, dark: L.dark == null ? +!!(L.hit && !L.saved && !L.held) : L.dark, blast: L.t === 'blast', held: !!L.held, tool: L.t === 'tool' ? L.tool : BY_HAND[L.t] ? BY_HAND[L.t].id : '', shown: L.shown || [], shook: !!L.boss && L.boss.tiles.length > 0, crack: !!L.cracked, lost: same && !V.streak ? prev.streak : 0 };
	const ores = (L.opened || []).filter((i) => V.cells[i] && isOre(V.cells[i].k) && !V.cells[i].hid).map((i) => [i, V.cells[i].k]);
	flying = ores.length && (L.gained || L.haul) ? { ores, to: L.haul && document.getElementById('dv-haul') ? 'dv-haul' : 'dv-score' } : null;
	clearTimeout(freshTimer); freshTimer = setTimeout(() => { fresh = new Set(); struck = null; }, SHOW);
	if (L.held || L.stopped) sfx.play('cardSlide1', 0.6, 0.8); else if (L.t === 'night') sfx.coin(); else if (L.hit) sfx.error(); else if ((L.t === 'tool' || L.t === 'rod') && !L.gained) sfx.play('cardSlide1', 1.2, 0.6); else if (V.last.gained) sfx.play('chips1', 1 + Math.min(1, V.last.mult * 0.08), 0.7); else sfx.play('cardSlide1', 0.9, 0.5);
	if (L.boss) setTimeout(() => sfx.play('cardSlide1', 0.55, 0.8), 160);
	if (V.last.pay || V.last.haul) setTimeout(() => sfx.coin(), 300);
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
	if (a === 'confirm') { if (inHand(V)) useTool(cursor); else if (E.nightLeft(V)) buyDig(); else use(cursor, mode === 'blast' ? 'blast' : 'dig'); return true; }
	if (a === 'prev') { nextInHand(); return true; }
	if (a === 'cancel' && mode !== 'dig') { mode = 'dig'; sfx.back(); ctx.render(); return true; }
	if (a === 'context') { mark(cursor); return true; }
	if (a === 'secondary') { if (V.dynamite > 0) use(cursor, 'blast'); else { sfx.error(); ctx.toast('No dynamite'); } return true; }
	if (a === 'next' && V.layer) { goUp(); return true; }
	return false;
}

// 1 to 4: the tools of the belt (site/input.js has no digits)
addEventListener('keydown', (e) => {
	if (!/^[1-4]$/.test(e.key) || e.repeat || e.ctrlKey || e.altKey || e.metaKey || !ctx || !ctx.V || !ctx.V.belt || isTyping() || inputSuspended()) return;
	if (document.querySelector('.sr-modal') || !ctx.canPlay() || ctx.V.phase !== 'play') return;
	e.preventDefault(); hold(+e.key - 1);
});

ctx = await startSolo({
	id: 'deepvein', name: 'Deepvein', tagline: 'Read the numbers. Dig the ore. Dodge the gas.',
	publish: 'publish-deepvein', state: 'deepvein-state', E,
	howTo: () => `
		<li>Each level is a wall of rock, ${E.W} tiles wide and ${E.H} deep. Some tiles hide ore, some hide gas. The top middle is already open.</li>
		<li>An open tile shows two numbers: ${chip('gas', 2)} in <span style="color:#ff7b70">red</span>, how many of the tiles touching it still hide gas; ${chip('ore', 3)} in <span style="color:#f3b958">gold</span>, how many still hide ore. No number means none.</li>
		<li>You have ${Math.min(...E.DIGS)} to ${Math.max(...E.DIGS)} digs a level. Ore scores its <span class="bal-t-blue">Chips</span> x <span class="bal-t-red">Mult</span>, and Mult goes up by 1 for every ore you dig in a row. An empty dig or gas starts the count again.</li>
		<li>Gas puts out a lamp. You have ${E.LAMPS} lamps for the whole run.</li>
		<li>Your belt holds ${E.BELT} tools. You begin with one ${pic('dynamite')} dynamite, which opens a tile and all 8 around it safely. Choose a tool under the wall, then the tile it is for. Each works once: ${Object.values(E.TOOLS).filter((t) => t.id !== 'dynamite').map((t) => `${pic(t.id)} <b>${t.name}</b>: ${t.text.replace(/^./, (c) => c.toLowerCase())}`).join('. ')}.</li>
		<li>Reach the target before your digs run out. Then go up, or dig on: each ore adds coins to your haul (Copper and Silver ${E.HAUL.c}, Gold ${E.HAUL.g}, Diamond ${E.HAUL.m}), but gas empties the haul, and the last lamp still ends the run.</li>
		<li>Going up pays ${E.BASE_PAY} coins, 1 for every 2 digs left, and the haul. The shop sells charms (${E.MAX_CHARMS} at most), tools, assay papers (one ore is worth more for the rest of the run), lamp oil and a bigger pack. Tools and charms sell back for half. Two charms are used by hand, once a wall: ${pic('rod')} <b>Dowsing Rod</b> and ${pic('surveyor')} <b>Surveyor</b>. They stand beside your belt until you use them. A charm is ${Object.values(E.RARITIES).map((r) => r.name).join(', ').replace(/, (\w+)$/, ' or $1')}: the rarer it is, the less often the shop has it.</li>
		<li>The mine has four layers of two levels: ${E.LAYERS.map((l) => `<b>${l.name}</b>: ${l.text.replace(/^./, (c) => c.toLowerCase())}`).join('. ')}.</li>
		<li>The second level of each layer is a boss wall, with a rule of its own. You see its name and its rule from the start of the layer. It pays ${E.BOSS_PAY} coins more, and the shop after it always has a charm that costs ${E.BOSS_CHARM} or more.</li>
		<li>Mark is for your own notes (once: gas, twice: ore, three times: clear). A tile you marked as gas cannot be dug by mistake.</li>
		<li>Keys: arrows move, ${keyLabel('confirm')} digs, ${keyLabel('context')} marks, ${keyLabel('prev')} takes the next tool in hand (or 1 to ${E.BELT}), ${keyLabel('cancel')} puts it away, ${keyLabel('secondary')} throws dynamite, ${keyLabel('next')} goes up, ${keyLabel('menu')} menu. A controller and touch work the same way.</li>`,
	build, render, shown, action,
	navOn: (V) => V.phase === 'shop',
	lost: (V) => (V.half && V.last && V.last.why !== 'lamps' ? `Level ${V.level} needed ${E.fmt(V.half)} on each side; you reached ${E.fmt(V.halves[0])} on the left and ${E.fmt(V.halves[1])} on the right.` : V.boss === 'heart' && !V.heart && V.score >= V.target && V.last.why !== 'lamps' ? `You reached the target on level ${V.level}, but the Heart was never found.` : V.last && V.last.why === 'lamps' ? `Your last lamp went out on level ${V.level}` + (V.reached ? ', digging on past the target.' : '.') : V.last && V.last.why === 'wall' ? `Nothing is left to dig. Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.` : `Level ${V.level} needed ${E.fmt(V.target)}; you reached ${E.fmt(V.score)}.`),
	lostTitle: 'Run over',
	overStats: (V) => [['Total score', E.fmt(V.total)], ['Best dig', E.fmt(V.best)]],
	best: (S) => S.best, bestLabel: 'Best dig',
	replayStepMs: 450,
});
window.__deepvein.table = { get cursor() { return cursor; }, get mode() { return mode; }, get marks() { return { ...marks }; }, setMode: (m) => { mode = m; ctx.render(); } };
