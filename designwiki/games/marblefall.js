// marblefall.js — Marblefall on the wiki (#/marblefall). The board is drawn as the game draws it, on a canvas, and every marble's
// path and score is a real drop, run by the game's engine.
import * as E from '../../marblefall/js/engine.js';
import { runGame, sharedRules, rulesSection, svgUrl } from './rungame.js';
import { plural } from './kit.js';

const U = {};
const { FIELD: F, PEGS, KINDS, BINS } = E;
const h = (...a) => U.K.h(...a);
const GLYPH = { p: '', c: '+', m: 'M', g: '$', u: '!', x: 'x', s: 'Y', o: '*' };
const BIN_COLOR = { mult: '#c0453d', chips: '#0076c2', coin: '#b48f34' }, ORDER = Object.keys(KINDS);

// ---------------------------------------------------------------- the board, drawn
/**
 * o: { board, run: a drop to show (its paths, what it touched, where it landed), crop: [x, y, w, h], ring: [pegs], bins: [bins to light],
 *      charms, slots: [slots to mark], ball: [x, y], label }
 */
export function drawField(o) {
  const [x0, y0, w, n] = o.crop || [0, 0, F.W, F.H], z = o.zoom || 2, c = h('canvas', { width: Math.round(w * z), height: Math.round(n * z), class: 'gw-mf', role: 'img', 'aria-label': o.label || 'A board of pegs' }), g = c.getContext('2d');
  c.style.aspectRatio = `${w} / ${n}`;
  g.scale(z, z); g.translate(-x0, -y0);
  g.fillStyle = '#1f2a2c'; g.fillRect(x0, y0, w, n);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  BINS.forEach((b, i) => {
    g.globalAlpha = o.bins && !o.bins.includes(i) ? 0.35 : 1;
    g.fillStyle = BIN_COLOR[b.k]; g.fillRect(i * 80 + 2, F.BIN_Y + 2, 76, 20);
    g.fillStyle = '#fff'; g.font = '13px m6x11, monospace';
    g.fillText(b.k === 'mult' && (o.charms || []).includes('edge') ? 'x3 Mult' : b.text, i * 80 + 40, F.BIN_Y + 13);
    g.globalAlpha = 1;
  });
  g.fillStyle = '#46595d';
  for (let i = 1; i < 5; i++) g.fillRect(i * 80 - 2, 482, 4, 38);
  for (const i of o.slots || []) { g.fillStyle = '#f3b958'; g.beginPath(); g.moveTo(E.slotX(i) - 6, 8); g.lineTo(E.slotX(i) + 6, 8); g.lineTo(E.slotX(i), 18); g.fill(); }
  const touched = new Set(o.run ? o.run.steps.filter((s) => s.peg != null && !s.blast).map((s) => s.peg) : []), blown = new Set(o.run ? o.run.steps.filter((s) => s.blast).map((s) => s.peg) : []);
  if (o.run) o.run.balls.forEach((b, k) => {
    g.strokeStyle = k ? '#fda200' : '#7fd0ff'; g.globalAlpha = 0.75; g.lineWidth = 2; g.lineJoin = 'round'; g.beginPath();
    for (let i = 0; i < b.path.length; i += 2) g[i ? 'lineTo' : 'moveTo'](b.path[i], b.path[i + 1]);
    g.stroke(); g.globalAlpha = 1;
  });
  for (const p of PEGS) {
    const k = o.board[p.i], K = KINDS[k];
    g.beginPath(); g.arc(p.x, p.y, F.PEG_R, 0, 7); g.fillStyle = K.color; g.fill();
    g.lineWidth = 1.5; g.strokeStyle = k === 'o' ? '#fe5f55' : 'rgba(0,0,0,.45)'; g.stroke();
    if (GLYPH[k]) { g.fillStyle = k === 'o' ? '#fe5f55' : '#1f2a2c'; g.font = '10px m6x11, monospace'; g.fillText(GLYPH[k], p.x, p.y + 0.5); }
    const lit = (o.ring || []).includes(p.i) ? '#f3b958' : touched.has(p.i) ? '#fff' : blown.has(p.i) ? '#fe5f55' : null;
    if (lit) { g.beginPath(); g.arc(p.x, p.y, F.PEG_R + 3, 0, 7); g.lineWidth = 2; g.strokeStyle = lit; g.stroke(); }
  }
  const at = o.ball ? [o.ball] : o.run ? o.run.balls.map((b) => b.path.slice(-2)) : [];
  for (const [x, y0b] of at) {
    const y = Math.min(y0b, F.BIN_Y - 8), r = F.BALL_R, q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r);
    q.addColorStop(0, '#fff'); q.addColorStop(0.45, '#7fd0ff'); q.addColorStop(1, '#0076c2');
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = q; g.fill();
  }
  return c;
}
const PLAIN = 'p'.repeat(PEGS.length);
const setPegs = (board, map) => { const b = [...board]; for (const [k, at] of Object.entries(map)) for (const i of at) b[i] = k; return b.join(''); };
/** A board some way into a run: pegs of each kind, spread about. */
const MIXED = setPegs(PLAIN, { c: [10, 19, 34, 48], m: [12, 26, 41], g: [17, 36], u: [23, 29], x: [33], s: [20], o: [40] });
const drop = (o) => E.simulate(o.board || PLAIN, o.charms || [], o.slot, o.ds, o.ctx || {});
const scene = (o, big) => h('div', { class: 'gw-rg-scene' }, drawField({ ...o, run: drop(o) }), U.P.sum(drop(o)));

/** Many drops of this board: from every slot, `n` times. */
const spread = (board, charms, n) => { const out = []; for (let s = 0; s < E.SLOTS; s++) for (let i = 0; i < n; i++) out.push({ slot: s, ds: E.hash(`wiki:${s}:${i}`) }); return out.map((d) => ({ ...d, r: E.simulate(board, charms, d.slot, d.ds) })); };
const memo = {}, once = (k, fn) => (k in memo ? memo[k] : (memo[k] = fn()));
/** The drop, of those tried, that shows a thing best: test(run) says whether it will do, and `by` which is best (the median of them, so it is no freak). */
const pick = (key, board, charms, test, by) => once('pick:' + key, () => { const l = spread(board, charms, 6).filter((d) => test(d.r)).sort((a, b) => by(a.r) - by(b.r)); if (!l.length) throw new Error('no drop shows ' + key); const d = l[Math.floor(l.length / 2)]; return { board, slot: d.slot, ds: d.ds }; });
const average = (board, charms = []) => once('avg:' + board + charms, () => { const l = spread(board, charms, 4); return l.reduce((n, d) => n + d.r.score, 0) / l.length; });

// ---------------------------------------------------------------- pegs
const NAME_ID = { p: 'plain', c: 'chip', m: 'mult', g: 'gold', u: 'bumper', x: 'times', s: 'splitter', o: 'bomb' };
const pegSvg = (k) => `<rect x="2" y="2" width="44" height="44" rx="8" fill="#1f2a2c"/><circle cx="24" cy="24" r="15" fill="${KINDS[k].color}" stroke="${k === 'o' ? '#fe5f55' : '#0b1112'}" stroke-width="3"/><text x="24" y="32" font-family="monospace" font-weight="bold" font-size="22" text-anchor="middle" fill="${k === 'o' ? '#fe5f55' : '#1f2a2c'}">${GLYPH[k]}</text>`;
const SPOTS = [18, 26, 33, 41];   // where the examples put four pegs of a kind
const boardOf = (k, n = 4) => setPegs(PLAIN, { [k]: SPOTS.slice(0, n) });
const WHAT = { p: 'It is what your board is made of when a run begins.', u: 'It throws the marble off much faster than it came, so it may be touched again, or send the marble back up.', s: 'The new marble falls from where the first one is, scores like it, and lands in a bin of its own. There are never more than 5 at once.', o: 'The pegs next to it score as though the marble had touched them, whatever kind they are.' };
const example = (k) => pick('peg:' + k, boardOf(k), [], (r) => r.steps.some((s) => s.peg != null && SPOTS.includes(s.peg)) && (k !== 's' || r.balls.length > 1), (r) => r.score);
const near = (i, r = 34) => { const p = PEGS[i]; return [p.x - r, p.y - r, r * 2, r * 2]; };
const pegs = {
  label: 'Pegs', kind: 'Peg', short: 'Seven kinds to put on the board.', sub: `The board has ${PEGS.length} pegs, all plain when a run begins. A peg you buy takes the place of one of them, where you choose, for the rest of the run.`, grid: 'mons',
  items: ORDER.map((k) => ({ ...KINDS[k], k, id: NAME_ID[k], icon: pegSvg(k) })),
  meta: (x) => (x.price ? plural(x.price, 'coin') : 'Yours at the start'),
  art: (x, big) => (big ? scene({ ...example(x.k), ring: SPOTS }) : drawField({ board: setPegs(PLAIN, { [x.k]: [26] }), crop: near(26), zoom: 4, ball: [PEGS[26].x + 10, PEGS[26].y - 13], label: x.name })),
  cover: () => drawField({ board: MIXED, crop: [60, 120, 280, 118], zoom: 2.4 }),
  facts: (x) => [['Price', x.price ? plural(x.price, 'coin') : 'All 60 are yours at the start'], ['Of the pegs sold', x.weight ? `${x.weight} in ${ORDER.reduce((n, k) => n + (KINDS[k].weight || 0), 0)}` : null], ['One marble scores it', '3 times at most in a drop']],
  body: (x) => {
    const { K, P } = U, out = [], e = example(x.k), a = drop({ ...e, board: PLAIN }), b = drop(e);
    if (x.k === 'p') out.push(K.sect('A new board', null, P.figs(P.fig(drawField({ board: PLAIN }), 'All 60 pegs.'), P.fig(scene(e), 'A marble dropped on it. The pegs it touched are ringed.'))));
    else if (['u', 's'].includes(x.k)) out.push(K.sect('The same drop', WHAT[x.k], P.figs(P.fig(scene({ ...e, board: PLAIN }), 'On a plain board.'), P.fig(scene({ ...e, ring: SPOTS }), `With four ${x.name}s.`))));
    else out.push(K.sect('The same drop', WHAT[x.k] || 'The marble falls the same way. Only what it scores has changed.', P.versus(a, b, 'four of them'), P.figs(P.fig(scene({ ...e, board: PLAIN }), 'On a plain board.'), P.fig(scene({ ...e, ring: SPOTS }), `With four ${x.name}s.`))));
    if (x.k === 'o') out.push(K.sect('What it reaches', 'Ringed: the pegs next to it.', drawField({ board: setPegs(PLAIN, { o: [26] }), ring: E.neighbours(26), crop: near(26, 85), zoom: 3 })));
    if (x.k !== 'p') out.push(K.sect('What an average drop scores', `Over ${E.SLOTS * 4} drops, from every place you can drop from.`, P.bars([['A plain board', average(PLAIN), false], [`Four ${x.name}s`, average(boardOf(x.k)), true]].map(([name, n, now]) => ({ name, n, now })))));
    return out;
  },
};

// ---------------------------------------------------------------- bins
const BIN = { mult: { name: 'Mult bin', at: [0, 4], text: 'x2 Mult. One at each side.' }, chips: { name: 'Chips bin', at: [1, 3], text: '+50 Chips. One either side of the middle.' }, coin: { name: 'Coin bin', at: [2], text: '+2 coins. In the middle.' } };
const wide = () => once('wide', () => spread(PLAIN, [], 24));
const reach = (k) => Array.from({ length: E.SLOTS }, (_, s) => { const l = wide().filter((d) => d.slot === s); return l.filter((d) => BIN[k].at.includes(d.r.balls[0].bin)).length / l.length; });
const pct = (n) => Math.round(n * 100) + '%';
const bins = {
  label: 'Bins', kind: 'Bin', short: 'Where a marble lands.', sub: 'A marble always lands in one of five bins, and the bin has the last word on its score.', grid: 'scenes',
  items: Object.entries(BIN).map(([id, b]) => ({ id, ...b, icon: `<rect x="2" y="12" width="44" height="26" rx="4" fill="${BIN_COLOR[id]}"/><text x="24" y="32" font-family="monospace" font-weight="bold" font-size="18" text-anchor="middle" fill="#fff">${{ mult: 'x2', chips: '+50', coin: '+2' }[id]}</text>` })),
  art: (x, big) => (big ? scene({ ...into(x.id), bins: x.at }) : drawField({ board: PLAIN, crop: [0, 390, 400, 130], bins: x.at })), cover: () => drawField({ board: PLAIN, crop: [0, 390, 400, 130] }),
  facts: (x) => [['How many', x.at.length], ['Marbles that land there', pct(wide().filter((d) => x.at.includes(d.r.balls[0].bin)).length / wide().length) + ', dropped anywhere'], ['Charm', x.id === 'mult' ? U.K.link(U.K.at('charms', 'edge'), 'Edge Work') : x.id === 'coin' ? U.K.link(U.K.at('charms', 'bullseye'), 'Bullseye') : null]],
  body: (x) => [
    U.K.sect('Where to drop from', `How often a marble dropped from each place lands ${x.at.length > 1 ? 'in one of them' : 'in it'}, on a plain board: the ${E.SLOTS} places, from left to right.`, h('div', { class: 'gw-mf-reach', 'data-pic': 'chart', role: 'img', 'aria-label': 'Chances by drop place' }, (() => { const l = reach(x.id), top = Math.max(...l); return l.map((n, i) => h('span', { title: `Place ${i + 1}: ${pct(n)}` }, h('i', { style: `height:${Math.max(2, n / top * 100).toFixed(0)}%;background:${BIN_COLOR[x.id]}` }))); })()), (() => { const l = reach(x.id), i = l.indexOf(Math.max(...l)); return U.K.h('p', null, `The best place is number ${i + 1}: ${pct(l[i])}.`); })()),
    U.K.sect('Three that landed there', null, U.P.figs(three(x.id).map((o) => U.P.fig(scene({ ...o, bins: x.at }))))),
  ],
};
const three = (k) => once('three:' + k, () => { const l = wide().filter((d) => BIN[k].at.includes(d.r.balls[0].bin)); return [0.2, 0.5, 0.8].map((q) => l[Math.floor(l.length * q)]).map((d) => ({ board: PLAIN, slot: d.slot, ds: d.ds })); });
const into = (k) => three(k)[1];

// ---------------------------------------------------------------- charms
const lands = (r, l) => r.balls.length === 1 && l.includes(r.balls[0].bin), hit = (r, k, board) => r.steps.some((s) => s.peg != null && !s.blast && board[s.peg] === k);
const GOLDS = setPegs(PLAIN, { g: [17, 19, 26, 33, 35, 41, 43] }), MULTS = setPegs(PLAIN, { m: [1, 2, 3, 4, 5, 6, 10, 12] });
const CHARM = {
  heavy: { does: 'more' }, opening: { does: 'mult', board: MIXED, ctx: { first: true }, test: () => true, say: 'The first drop of a level.' }, lastcall: { does: 'mult', board: MIXED, ctx: { last: true }, test: () => true, say: 'The last marble of a level.' },
  longfall: { does: 'chips', board: PLAIN, test: (r) => r.hits >= 14 }, edge: { does: 'mult', board: PLAIN, test: (r) => lands(r, [0, 4]) }, bullseye: { does: 'mult', board: PLAIN, test: (r) => lands(r, [2]) },
  goldrush: { does: 'chips', board: GOLDS, test: (r) => hit(r, 'g', GOLDS) }, plain: { does: 'chips', board: PLAIN, test: () => true }, streak: { does: 'mult', board: PLAIN, test: (r) => r.hits >= 10 },
  rubber: { does: 'more' }, echo: { does: 'chips', board: MULTS, test: (r) => hit(r, 'm', MULTS) && r.steps[0].peg != null && MULTS[r.steps[0].peg] === 'm', say: 'The first peg touched was a Mult Peg.' }, piggy: { does: 'coins' },
};
const shown = (id) => { const c = CHARM[id]; return { ...pick('charm:' + id, c.board, [], c.test, (r) => r.score), ctx: c.ctx }; };
const rubber = () => pick('rubber', PLAIN, ['rubber'], (r) => r.hits >= 14, (r) => r.hits);
const marble = () => h('i', { class: 'gw-mf-ball' });
const charmArt = (c, big) => (c.id === 'heavy' ? U.P.many(E.MARBLES, 1, marble) : scene({ ...(c.id === 'rubber' ? rubber() : shown(c.id)), charms: [c.id], ...(big ? {} : {}) }));
function charmBody(c) {
  const { K, P } = U;
  if (c.id === 'heavy') return [K.sect('Marbles for a level', null, P.bars([{ name: 'Without it', n: E.MARBLES }, { name: 'With it', n: E.MARBLES + 1, now: true }])), K.sect('What each marble has to score', 'To reach each level’s target, if you share it out.', K.table(['Level', `With ${E.MARBLES}`, `With ${E.MARBLES + 1}`], E.TARGETS.map((t, i) => [K.link(K.at('levels', String(i + 1)), 'Level ' + (i + 1)), E.fmt(Math.ceil(t / E.MARBLES)), h('b', null, E.fmt(Math.ceil(t / (E.MARBLES + 1))))])))];
  const avg = K.sect('What an average drop scores', `Over ${E.SLOTS * 4} drops on ${CHARM[c.id].board && CHARM[c.id].board !== PLAIN ? 'this board' : 'a plain board'}, from every place you can drop from.`, P.bars([{ name: 'Without it', n: average(CHARM[c.id].board || PLAIN) }, { name: 'With it', n: average(CHARM[c.id].board || PLAIN, [c.id]), now: true }]));
  if (c.id === 'rubber') { const o = rubber(); return [K.sect('The same drop', 'From the same place. A marble that bounces higher touches more pegs on the way down.', P.figs(P.fig(scene(o), `Without it: ${plural(drop(o).hits, 'touch', 'touches')}.`), P.fig(scene({ ...o, charms: ['rubber'] }), `With it: ${plural(drop({ ...o, charms: ['rubber'] }).hits, 'touch', 'touches')}.`))), avg]; }
  const o = shown(c.id);
  return [K.sect('With it and without it', CHARM[c.id].say || 'The same drop.', P.versus(drop(o), drop({ ...o, charms: [c.id] }))), ['opening', 'lastcall'].includes(c.id) ? null : avg];
}

// ---------------------------------------------------------------- levels
const FILL = ['c', 'm', 'c', 'm', 'g', 'x', 'u', 's', 'c', 'm', 'o', 'c', 'x', 'm'], PLACES = [26, 18, 33, 41, 19, 34, 25, 12, 27, 40, 32, 20, 42, 49];
const boardAt = (n) => { const b = [...PLAIN]; for (let i = 0; i < n; i++) b[PLACES[i]] = FILL[i]; return b.join(''); };
const levels = {
  each: 'marbles', count: E.MARBLES, pay: '4 coins, and 2 more for each marble left', text: () => `${E.MARBLES} marbles.`,
  art: (l) => scene(pick('level:' + l, boardAt(2 * (l - 1)), [], () => true, (r) => r.score)),
  facts: () => [['The board', 'The one you have built: it does not change between levels']],
  body: (l) => [U.K.sect('What it takes', `The average drop, with no charms, as a board fills up, beside the ${E.fmt(Math.ceil(E.TARGETS[l - 1] / E.MARBLES))} that each of ${E.MARBLES} marbles has to score.`,
    U.P.bars([...[0, 4, 8, 14].map((n) => ({ name: n ? `${n} pegs bought` : 'A plain board', n: Math.round(average(boardAt(n))) })), { name: 'Needed', n: Math.ceil(E.TARGETS[l - 1] / E.MARBLES), now: true }])),
    U.K.sect('Those boards', null, U.P.figs([0, 4, 8, 14].map((n) => U.P.fig(drawField({ board: boardAt(n), crop: [0, 60, 400, 460] }), n ? `${n} pegs bought.` : 'A plain board.'))))],
};

// ---------------------------------------------------------------- rules
const D = () => pick('rule', MIXED, [], (r) => r.balls.length === 1 && r.hits >= 8, (r) => r.score);
const cut = (r, n) => { const s = r.steps[n - 1]; return { ...r, balls: [{ ...r.balls[0], path: r.balls[0].path.slice(0, (s.t + 1) * 2) }], steps: r.steps.slice(0, n) }; };
const rules = [
  { id: 'drop', name: 'Dropping a marble', text: 'Choose where along the top to let it go. The pegs do the rest.', art: () => drawField({ board: PLAIN, crop: [0, 0, 400, 260], slots: [8, 16, 24], ball: [E.slotX(16), 30] }),
    facts: () => [['Marbles', `${E.MARBLES} a level`], ['Places to drop from', E.SLOTS], ['Pegs', PEGS.length], ['The same place twice', 'Never falls quite the same way']],
    body: () => [U.K.sect('Three marbles from one place', null, U.P.figs([1, 2, 3].map((i) => U.P.fig(scene({ board: PLAIN, slot: 16, ds: E.hash('three' + i), slots: [16] })))))] },
  { id: 'score', name: 'Scoring', text: 'Each peg touched adds Chips or Mult, and so does the bin. The drop scores Chips x Mult.', art: () => scene(D()),
    facts: () => [['A drop begins at', '0 Chips x 1 Mult'], ['One peg', 'Scores 3 touches by the same marble at most'], ['In order', 'x Mult counts for what you had when it was touched']],
    body: () => { const r = drop(D()), n = r.steps.length; return [U.K.sect('On the way down', null, U.P.figs([Math.ceil(n / 3), Math.ceil(n * 2 / 3), n].map((k) => { const s = r.steps[k - 1]; return U.P.fig(h('div', { class: 'gw-rg-scene' }, drawField({ board: MIXED, run: cut(r, k) }), U.P.sum({ chips: s.chips, mult: s.mult, score: Math.floor(s.chips * s.mult) }))); }))), U.K.sect('Touch by touch', null, U.K.table(['Touched', 'Gives', 'Chips', 'Mult'], r.steps.map((s) => [s.peg != null ? U.K.link(U.K.at('pegs', NAME_ID[MIXED[s.peg]]), KINDS[MIXED[s.peg]].name) : U.K.link(U.K.at('bins', BINS[s.bin].k), BIN[BINS[s.bin].k].name), s.text, U.P.num(s.chips), U.P.num(s.mult)])))]; } },
  { id: 'bins', name: 'The bins', text: 'Every marble ends in one of the five bins at the bottom.', art: () => drawField({ board: PLAIN, crop: [0, 330, 400, 190] }), body: () => [U.K.sect('What they give', null, U.K.grid('scenes', bins.items.map((x) => U.K.tile({ href: U.K.at('bins', x.id), cls: 'scn', art: bins.art(x, false), name: x.name, text: x.text }))))] },
  { id: 'placing', name: 'Placing a peg', text: 'A peg you buy takes the place of one on the board. You choose which, and it stays for the run.', art: () => drawField({ board: setPegs(PLAIN, { x: [26] }), ring: [26], crop: near(26, 85), zoom: 3 }),
    facts: () => [['The old peg', 'Is gone'], ['Where marbles go most', 'The pegs they touch most are drawn brightest below']],
    body: () => [U.K.sect('Where the marbles go', 'How often a marble touches each peg, dropped from anywhere on a plain board.', heat()), U.K.sect('The pegs', null, U.K.grid('mons', pegs.items.map((x) => U.K.tile({ href: U.K.at('pegs', x.id), art: pegs.art(x, false), name: x.name, text: x.text }))))] },
  { id: 'target', name: 'The target', text: `You have ${E.MARBLES} marbles to reach a level’s target. Reach it and the level ends at once.`, art: () => U.P.meter(firstLevel()[1].sum, E.TARGETS[0]),
    facts: () => [['Marbles', `${E.MARBLES} a level`], ['Marbles left', 'Pay 2 coins each'], ['Not reached', 'The run is over']],
    body: () => [U.K.sect('A first level', null, U.P.figs(firstLevel().map((d, i) => U.P.fig(h('div', { class: 'gw-rg-scene' }, scene(d.o), U.P.meter(d.sum, E.TARGETS[0])), `Marble ${i + 1}.`))))] },
  ...sharedRules(E, U, { seed: 'pegs', start: 4, leftover: '2 more for each marble left', charmArt, kinds: [['A charm', 0.42, '#/marblefall/charms'], ...ORDER.filter((k) => KINDS[k].weight).map((k) => [KINDS[k].name, 0.58 * KINDS[k].weight / 13, '#/marblefall/pegs/' + NAME_ID[k]])], coinFacts: [['A Gold Peg', '1 coin a touch'], ['The Coin bin', '2 coins a marble']],
    offer: (o) => (o.t === 'charm' ? { name: E.CHARMS[o.id].name, text: E.CHARMS[o.id].text, art: U.P.charmDot(), href: U.K.at('charms', o.id) } : { name: KINDS[o.id].name, text: KINDS[o.id].text, art: h('img', { src: svgUrl(pegSvg(o.id)), alt: '' }), href: U.K.at('pegs', NAME_ID[o.id]) }) }),
];
/** A first level that is cleared with its third marble. */
const firstLevel = () => once('first', () => { for (let n = 0; ; n++) { let sum = 0; const out = [0, 1, 2].map((i) => { const o = { board: PLAIN, slot: (n * 7 + i * 11) % E.SLOTS, ds: E.hash(`first:${n}:${i}`) }; sum += drop(o).score; return { o, sum }; }); if (out[1].sum < E.TARGETS[0] && sum >= E.TARGETS[0]) return out; } });
/** The board, each peg as bright as it is often touched. */
function heat() {
  const n = PEGS.map(() => 0);
  for (const d of wide()) for (const i of new Set(d.r.steps.filter((s) => s.peg != null).map((s) => s.peg))) n[i]++;
  const c = drawField({ board: PLAIN, crop: [0, 60, 400, 400], label: 'Pegs, coloured by how often they are touched' }), g = c.getContext('2d'), top = Math.max(...n);
  PEGS.forEach((p) => { const q = n[p.i] / top; g.beginPath(); g.arc(p.x, p.y, 15, 0, 7); g.fillStyle = '#1f2a2c'; g.fill(); g.fillStyle = `rgba(243, 185, 88, ${(0.12 + 0.88 * q).toFixed(2)})`; g.fill(); g.fillStyle = q > 0.5 ? '#1f2a2c' : '#fff'; g.font = '11px m6x11, monospace'; g.fillText(Math.round(n[p.i] / wide().length * 100) + '%', p.x, p.y + 0.5); });
  return c;
}

export const { view, search, PAGES, undrawn } = runGame({
  id: 'marblefall', name: 'Marblefall', E, U,
  lead: `Drop marbles through a board of pegs, and rebuild the board as you go. ${E.LEVELS} levels, ${E.MARBLES} marbles each.`,
  levels, charms: { does: Object.fromEntries(Object.entries(CHARM).map(([k, v]) => [k, v.does])), odds: 0.42, art: charmArt, body: charmBody },
  sections: { rules: rulesSection(rules), pegs, bins, levels: 'levels', charms: 'charms' },
  overview: () => [U.K.sect('One drop', null, U.P.figs(U.P.fig(scene(D()), 'The pegs it touched are ringed, and it landed in the bin at the bottom.'), U.P.fig(scene(example('s')), 'A Splitter sets a second marble falling.')))],
});
/** What the pages show (for the test). */
export const examples = () => ({ pegs: ORDER.map((k) => { const e = example(k); return { k, plain: drop({ ...e, board: PLAIN }), with: drop(e) }; }), charms: Object.keys(CHARM).filter((c) => CHARM[c].board).map((id) => ({ id, without: drop(shown(id)), with: drop({ ...shown(id), charms: [id] }) })), rubber: [drop(rubber()).hits, drop({ ...rubber(), charms: ['rubber'] }).hits] });
