// descent_art.js — the pictures of Descent's wiki pages (./descent.js). The game draws everything in code (/descent/js/draw.js)
// and has not one picture file, so every picture here is the game's own view of a small level written out below in letters,
// or of a level its own generator made. One hidden canvas does the drawing; what is wanted is cut out of it.
import * as E from '/descent/js/engine.js';
import { makeRenderer } from '/descent/js/draw.js';
import { KINDS } from '/descent/js/things.js';
import { setOf, makeLevel2, BUILTIN, CHUNKS, CHUNK_W, CHUNK_H, RW, RH } from '/descent/js/gen2.js';
import { frostify } from '/descent/js/frost.js';
import { minify, railify } from '/descent/js/mines.js';
import { worksify } from '/descent/js/works.js';
import { placeMinesFauna } from '/descent/js/minesfauna.js';
import { placeClockFauna } from '/descent/js/clockfauna.js';
import { ventPhase, pressPhase } from '/descent/js/forge.js';
import { arena } from '/descent/js/boss.js';
import { grotto } from '/descent/js/mothercap.js';
import * as TL from '/descent/js/tiles.js';
import { Grid } from '/site/plat/grid.js';
import { Rng } from '/site/plat/rng.js';

const T = TL.T, S = 256, TS = T * S;
export const ready = () => Promise.race([document.fonts.load('20px m6x11'), new Promise((ok) => setTimeout(ok, 4000))]).catch(() => {});

// ---------------------------------------------------------------- the hidden view
const VIEW = {};
function view(k) {
  if (!VIEW[k]) { const el = document.createElement('canvas'), R = makeRenderer(el); R.resize(E.VIEW_W * k, E.VIEW_H * k, 1); VIEW[k] = { el, R }; }
  return VIEW[k];
}
/** Draws a run with its view's top left corner at cam, and lays the part [x, y, w, h] of that view (in the game's pixels) on c. */
function shot(c, s, k, cam, [x, y, w, h], to = [0, 0], light = 1) {
  const { el, R } = view(k);
  s.cam = { x: Math.round(cam[0]), y: Math.round(cam[1]) };
  R.frame(s, { time: 4000, calm: true });
  c.imageSmoothingEnabled = false;
  if (light !== 1) c.filter = `brightness(${light})`;
  c.drawImage(el, x * k, y * k, w * k, h * k, to[0], to[1], w * k, h * k);
  if (light !== 1) c.filter = 'none';
}
/** A canvas drawn when it comes near the window (a list can have fifty). now: draw it at once. */
const SOON = 'IntersectionObserver' in window ? new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { SOON.unobserve(e.target); e.target.__draw(); } }, { rootMargin: '600px' }) : null;
function cv(w, h, cls, label, draw, now) {
  const el = document.createElement('canvas'); el.width = w; el.height = h; el.className = 'gw-cv ' + cls;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  el.__draw = () => { el.__draw = () => {}; draw(el.getContext('2d')); el.dataset.drawn = '1'; };
  if (now || !SOON) el.__draw(); else SOON.observe(el);
  return el;
}

// ---------------------------------------------------------------- a level from letters
const TILE = { '#': TL.ROCK, H: TL.LADDER, v: TL.VINE, '=': TL.PLATFORM, o: TL.ROPE, '^': TL.SPIKES, '<': TL.ARROW_L, '>': TL.ARROW_R, '~': TL.CRUMBLE, $: TL.GOLD, F: TL.VENT, P: TL.PRESS,
  S: TL.SLAB, b: TL.CAP, I: TL.ICE, L: TL.LASER, '/': TL.MIRROR_UP, '\\': TL.MIRROR_DN, '{': TL.BELT_L, '}': TL.BELT_R, G: TL.GATE, O: TL.GATE_OPEN };
const PAD = 10, UP = 8, DOWN = 8;   // (rock around the picture, so the view can be placed where the words on the screen are not)
const at = (x, y) => [x + PAD, y + UP];   // a tile of the picture as one of the level
/**
 * A run on a level of letters. o: { a: area, t: [['rat', { st: 1 }, 'roof' | 'thread' | 'hang'], ...] (what the digits 1-9 stand for),
 * p: what the adventurer is like, dx / dy: pixels to move them, char, lv(level): before it is loaded, s(run): after }
 */
function small(rows, o = {}) {
  const cols = rows[0].length, w = cols + PAD * 2, h = rows.length + UP + DOWN, front = new Grid(w, h, { outside: TL.BORDER }), back = new Grid(w, h, { fill: TL.ROCK, outside: TL.BORDER });
  const lv = { w, h, front, back, entrance: { x: PAD + 1, y: UP + 3 }, exit: { x: -9, y: -9 }, doors: [], things: [], traps: [], liquids: [], torches: [], area: o.a || 'roots' };
  const more = [], solid = (ch) => ch !== undefined && TILE[ch] !== undefined && !'Hv=o'.includes(ch);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const r = Math.max(0, Math.min(rows.length - 1, y - UP)), q = Math.max(0, Math.min(cols - 1, x - PAD)), ch = rows[r][q], inside = r === y - UP && q === x - PAD;
    if (!inside) { front.set(x, y, solid(ch) ? TL.ROCK : TL.EMPTY); if (ch === 'w' && y >= UP && y < UP + rows.length) lv.liquids.push({ x, y, k: 0 }); continue; }
    front.set(x, y, TILE[ch] || TL.EMPTY);
    const i = '123456789'.indexOf(ch);
    if (i >= 0) {
      const [k, set, how] = o.t[i];
      lv.things.push({ k, x, y, hang: how === 'hang' ? 1 : 0, ...(how === 'roof' ? { roof: 1 } : how === 'thread' ? { roof: 2 } : {}) });
      more.push({ face: KINDS[k].creature ? -1 : 1, ...(set || {}) });
    } else if (ch === 'E') lv.entrance = { x, y };
    else if (ch === 'X') lv.exit = { x, y };
    else if (ch === 'D') { lv.doors.push({ x, y }); for (let a = -2; a <= 2; a++) for (let b = 0; b < 3; b++) back.set(x + a, y - b, TL.EMPTY); }
    else if (ch === 'A') lv.shrine = { x, y };
    else if (ch === 'T') lv.torches.push({ x, y });
    else if (ch === 'w' || ch === 'm') lv.liquids.push({ x, y, k: ch === 'm' ? 1 : 0 });
    if ((i >= 0 || ch === 'E') && 'wm'.includes(rows[r][q - 1] || rows[r][q + 1])) lv.liquids.push({ x, y, k: (rows[r][q - 1] || rows[r][q + 1]) === 'm' ? 1 : 0 });   // (they are in it)
    if (ch === '<' || ch === '>') lv.traps.push({ x, y, l: 0, dir: ch === '>' ? 1 : -1, armed: 1 });
  }
  if (o.lv) o.lv(lv);
  const s = E.runOn(lv, 5); s.t = 1200; s.char = o.char || 0; s.lvl.entrance = { x: -9, y: -9 };   // (no doorway behind the adventurer)
  s.things = s.things.slice(0, more.length);   // (nothing the area's own rules add: a rolling stone, say)
  s.things.forEach((th, i) => Object.assign(th, more[i]));
  if (s.mould) s.mould.at = [];
  Object.assign(s.p, o.p || {});
  s.p.x += (o.dx || 0) * S; s.p.y += (o.dy || 0) * S;
  if (o.s) o.s(s);
  return s;
}

// ---------------------------------------------------------------- the scenes: each thing, in a place it is found
const FLOOR = '##########', AIR = '..........', ROOF = '####..####';
const hall = (row, under = FLOOR, roof = '#######.##', mid = AIR) => [roof, AIR, mid, row, under, FLOOR];
const on = (a, rows, t, o) => ({ a, rows, t: t || [], ...(o || {}) });
const boom = (k, x, y, t) => (s) => { const [X, Y] = at(x, y); s.fx.push({ k, x: Math.round(X * TS), y: Math.round(Y * TS), layer: 0, t }); };
const mines = (more) => (s) => { s.mines = { lasers: [], weak: [], rails: [], ...more }; };
const beam = (s) => { const [x, y] = at(0, 1); s.mines = { lasers: [{ x, y, d: 0, ph: 0 }], weak: [], rails: [] }; s.t = 240 * 5 + 70; };
const until = (s, is) => { for (let i = 0; i < 400 && !is(); i++) s.t++; };
const PRICES = { bombs: 1500, ropes: 1000, tonic: 2500, soles: 4000, antidote: 800 };
const good = (it) => ['item', { it, price: PRICES[it], shop: 1 }];
const crate = (it, p) => on('roots', hall('..E..1....'), [['item', { it }]], { near: 26, ...(p && { p }) });

const SCENES = {
  // the Rootworks
  rat: on('roots', hall('.E....1..v', FLOOR, '####.##v##', '.......v..'), [['rat', { vx: -150 }]]),
  wing: on('roots', ['###.######', '.......1..', '....2.....', '.E........', FLOOR, FLOOR], [['wing', { st: 0 }, 'roof'], ['wing', { st: 1, vx: -256 }]]),
  spider: on('roots', ['####.#####', AIR, '......1...', '.E........', FLOOR, FLOOR], [['spider', {}, 'thread']]),
  maw: on('roots', hall('.E....1...'), [['maw']]),
  hound: on('roots', hall('.1..E.....', FLOOR, '####.#####'), [['pal', { var: 0, st: 1, face: 1 }]]),
  owl: on('roots', hall('.1..E..v..', FLOOR, '#######v##', '.......v..'), [['pal', { var: 1, st: 1, face: 1 }]]),
  cat: on('roots', hall('.1..E.....', '#######..#', '##.#######'), [['pal', { var: 2, st: 1, face: 1 }]]),
  strider: on('roots', hall('...E..1...'), [['strider', { face: -1 }]], { ride: 'strider' }),
  shade: on('roots', hall('.E........', FLOOR, '######..##'), [], { p: { vx: 448 }, s: (s) => { const [x, y] = at(8, 2); s.shade = { x: x * TS, y: y * TS, r: 26 }; } }),
  // the Drowned Cisterns, the Ember Forge, the Vaults
  eel: on('cisterns', [ROOF, AIR, AIR, '##wwwwww##', '##Ewww1w##', FLOOR], [['eel', { vx: -180 }]]),
  grasp: on('cisterns', [ROOF, AIR, '##wwwwww##', '##wwwEww##', '##www1ww##', FLOOR], [['grasp', { st: 2, cool: 60 }]]),
  ember: on('forge', [ROOF, AIR, '......1...', '.E........', '######mm##', '######mm##'], [['ember', { vy: -500, vx: -200 }]]),
  armour: on('vaults', hall('.E...1..2.', FLOOR, ROOF), [['armour', { st: 1 }], ['armour', { st: 0 }]]),
  // the Fungal Hollows
  sporeling: on('hollows', [ROOF, AIR, '......1...', '.E......2.', FLOOR, FLOOR], [['sporeling', { vy: -400, vx: -380 }], ['sporeling']]),
  moth: on('hollows', [ROOF, '......1...', AIR, '.E........', FLOOR, FLOOR], [['moth', { st: 1 }]]),
  slug: on('hollows', hall('.E....1...'), [['slug', { vx: -40 }]], { s: (s) => { s.mould = { at: [7, 8, 9].map((x) => at(x, 3).join()), max: 9 }; } }),
  spitter: on('hollows', [ROOF, '....2.....', AIR, '.E.....1..', FLOOR, FLOOR], [['spitter', { cool: 160 }], ['sporeball', { vx: -300 }]]),
  shambler: on('hollows', hall('.E....1...'), [['shambler', { vx: -50 }]]),
  mycelid: on('hollows', ['#######.##', '....1.....', AIR, '.E........', FLOOR, FLOOR], [['mycelid', { st: 0 }, 'roof']]),
  beetle: on('hollows', hall('.E...1..2.'), [['beetle', { st: 2, vx: -470 }], ['beetle', { st: 0 }]]),
  toad: on('hollows', [ROOF, '.....1....', AIR, '.E......2.', '#####bb###', FLOOR], [['toad', { vy: -900, vx: -300 }], ['toad']]),
  // the Frost Deeps
  rimewing: on('frost', ['###.######', '.......1..', '....2.....', '.E........', '###IIIII##', FLOOR], [['rimewing', { st: 0 }, 'roof'], ['rimewing', { st: 1, vx: -240 }]]),
  skateseal: on('frost', hall('.E....1...', '##IIIIIIII'), [['seal', { vx: -600, st: 1 }]]),
  lurker: on('frost', hall('.E...1..2.'), [['lurker', { st: 1, vy: -300 }], ['lurker', { st: 0 }]]),
  brute: on('frost', [ROOF, AIR, '....2.....', '.E.....1..', FLOOR, FLOOR], [['brute', { st: 2, ax: 12 }], ['snowball', { vx: -400 }]]),
  wraith: on('frost', ['######..##', '......1...', AIR, '.E........', FLOOR, FLOOR], [['wraith', { vx: -70 }]]),
  spinner: on('frost', ['##.#######', '......1...', '...2......', '.E........', FLOOR, FLOOR], [['spinner', {}, 'roof'], ['web', { vx: -200 }]]),
  crab: on('frost', hall('.E.2...1..', '####IIII##'), [['crab', { cool: 110 }], ['shard', { vx: -900 }]]),
  tortoise: on('frost', hall('.E...1....', '######IIII'), [['tortoise', { vx: -30 }]]),
  // the Crystal Mines
  mole: on('crystal', hall('.E....1...', '#######$##'), [['mole']]),
  golem: on('crystal', hall('.E....1...', '#######$##'), [['golem', { st: 2, ax: 14 }]]),
  sapper: on('crystal', [ROOF, AIR, '....2.....', '.E.....1..', '##$#######', FLOOR], [['sapper', { val: 1 }], ['bomb', { fuse: 60, vx: -300 }]]),
  glint: on('crystal', [ROOF, '......1...', '.....2..3.', '.E........', '#######$##', FLOOR], [['glint', { vx: -190 }], ['glint', { vx: -190 }], ['glint', { vx: -190 }]]),
  miner: on('crystal', ['###..#####', AIR, '......1...', '.E........', '######$###', FLOOR], [['miner', { vx: -55 }]]),
  worm: on('crystal', [ROOF, '.......###', '.......#$#', '.E....1###', FLOOR, FLOOR], [['worm', { st: 1, ax: 1, var: 2 }]]),
  ram: on('crystal', hall('.E....1...', '##$#######'), [['ram', { st: 3, vx: -620 }]]),
  slime: on('crystal', hall('.E...1.23.', '####$#####'), [['slime'], ['slimelet'], ['slimelet', { face: 1 }]]),
  // the Clockwork Depths
  cogling: on('clockwork', hall('.E...1..2.'), [['cogling', { vx: -260 }], ['cogling', { face: 1 }]]),
  hopper: on('clockwork', [ROOF, '......1...', AIR, '.E........', FLOOR, FLOOR], [['hopper', { vy: -700, vx: -380 }]]),
  turret: on('clockwork', hall('.E.2...1..'), [['turret', { cool: 112 }], ['bolt', { vx: -900 }]]),
  roller: on('clockwork', hall('.E....1...', '###{{{{###'), [['roller', { st: 2, vx: -520 }]]),
  sentry: on('clockwork', hall('.E....1...'), [['sentry', { vx: -50 }]]),
  drone: on('clockwork', [ROOF, '....1.....', '....2.....', '.E........', FLOOR, FLOOR], [['drone', { vx: -140 }], ['spark']]),
  boiler: on('clockwork', hall('.E...1....'), [['boiler', { st: 2, cool: 20 }]]),
  magnet: on('clockwork', hall('.E....1...'), [['magnet', { st: 2 }]], { p: { vx: 70 } }),

  // items
  rock: on('roots', hall('..E..1.2..', FLOOR, '####.#####'), [['rock'], ['rock']], { near: 36 }),
  pot: on('roots', ['###.######', '.......2..', AIR, '.E..1.3...', FLOOR, FLOOR], [['pot'], ['pot', {}, 'hang'], ['pot']]),
  skull: on('roots', hall('..E..1.2..'), [['skull'], ['skull', { face: -1 }]], { near: 36 }),
  bomb: on('roots', hall('..E..1....', '######$###'), [['bomb', { fuse: 70 }]], { near: 26 }),
  rope: on('roots', ['####o#####', '....o.....', '....o.====', '..E.o.....', '####o#####', '####o#####'], []),
  gold: on('roots', hall('..E.1.2.3.'), [['gold', { val: 200 }], ['gold', { val: 800 }], ['gold', { val: 200 }]], { near: 56 }),
  vein: on('crystal', [ROOF, '.......##$', '.......$##', '.E..1..#$#', '####$###$#', FLOOR], [['gold', { val: 800 }]]),
  chest: on('roots', hall('..E..1....'), [['chest']], { near: 26 }),
  key: on('vaults', hall('..E..1....'), [['key']], { near: 26 }),
  box: on('vaults', hall('..E..1....'), [['box']], { hold: 'key', near: 26 }),
  bombs: crate('bombs'), ropes: crate('ropes'), tonic: crate('tonic'), soles: crate('soles'), antidote: crate('antidote', { poison: 1 }),

  // traps, and the cave itself
  spikes: on('roots', [ROOF, AIR, '.E........', '###.....##', '###.^^^.##', FLOOR]),
  arrow: on('roots', [ROOF, '#........#', '........##', '.E..1....<', FLOOR, FLOOR], [['arrow', { vx: -1800 }]]),
  crumble: on('roots', [ROOF, AIR, '...E......', '##.~~~~.##', '##......##', '##^^^^^^##'], [], { s: (s) => { const [x, y] = at(3, 3); s.crumbles.push({ x, y, l: 0, t: 14 }); } }),
  slab: on('vaults', ['####S.S###', AIR, '......1...', '.E........', FLOOR, FLOOR], [['slab', { vy: 500 }]]),
  stone: on('vaults', hall('.E....1..#'), [['stone', { st: 2, vx: -900 }]]),
  vent: on('forge', [ROOF, AIR, AIR, '.E........', '#####F####', FLOOR], [], { s: (s) => until(s, () => ventPhase(s, s.lvl.machines.vents[0]) === 'on') }),
  press: on('forge', ['#####P####', AIR, AIR, '.E........', FLOOR, FLOOR], [], { s: (s) => until(s, () => pressPhase(s, s.lvl.machines.presses[0]) === 'down') }),
  cap: on('hollows', [ROOF, '.....E....', AIR, AIR, '####bb####', FLOOR], [], { p: { mode: 'air', vy: -900, vx: 120 } }),
  belt: on('clockwork', hall('...1.E....', '##}}}}}###'), [['pot']], { p: { vx: 170 } }),
  gate: on('clockwork', [ROOF, '#####.####', '.....G....', '.E...G....', FLOOR, FLOOR], [], { s: (s) => { const [x, y] = at(5, 3); s.works = { gates: [{ x, y, ph: 0 }], saws: [] }; s.t = 270 * 4 + 200; } }),
  saw: on('clockwork', hall('.E........'), [], { s: (s) => { const [x0, y] = at(3, 3), [x1] = at(8, 3); s.works = { gates: [], saws: [{ y, x0, x1, ph: 60 }] }; } }),
  laser: on('crystal', [ROOF, 'L.........', AIR, '.E........', FLOOR, FLOOR], [], { s: beam }),
  mirror: on('crystal', [ROOF, 'L.....\\...', AIR, '.E........', '######.###', '######.###'], [], { s: beam }),
  cart: on('crystal', hall('....E.....'), [], { ride: 'cart', s: (s) => { const [x0, y] = at(0, 3), [x1] = at(9, 3); mines({ rails: [{ x0, x1, y }] })(s); } }),
  cavein: on('crystal', ['###....###', '....12....', '...3......', '.E........', FLOOR, FLOOR], [['rock', { vy: 500 }], ['rock', { vy: 300 }], ['rock', { vy: 600 }]], { s: boom('rumble', 5, 1, 30) }),
  ice: on('frost', [ROOF, AIR, '.E........', '##IIIIII##', '##wwwwww##', FLOOR], [], { p: { vx: 400 } }),
  icicle: on('frost', [FLOOR, '....1.2.3.', AIR, '..E.......', '##IIIII###', FLOOR], [['icicle', { st: 1 }, 'roof'], ['icicle', {}, 'roof'], ['icicle', {}, 'roof']]),
  mould: on('hollows', hall('...E......'), [], { s: (s) => { s.mould = { at: [3, 4, 5, 6, 7].map((x) => at(x, 3).join()), max: 9 }; } }),
  puff: on('hollows', hall('.E..1...2.'), [['puff'], ['puff']], { s: (s) => { const [x, y] = at(8.5, 2.6); s.spores = [{ x: x * TS, y: Math.round(y * TS), l: 0, t: 150 }]; } }),
  water: on('cisterns', [ROOF, AIR, '##wwwwww##', '##wwEwww##', '##wwwwww##', FLOOR], [], { p: { mode: 'air', swim: 1 } }),
  current: on('cisterns', [ROOF, AIR, '#wwwwwwww#', '#wwEwwwww#', '#wwwwwwww#', FLOOR], [], { p: { mode: 'air', swim: 1, vx: 200 }, s: (s) => { const [x0, y0] = at(1, 2), [x1, y1] = at(8, 4); s.lvl.currents = [{ x0, x1, y0, y1, dir: 1 }]; } }),
  magma: on('forge', [ROOF, AIR, '.E........', '###mmmmm##', '###mmmmm##', FLOOR]),

  // places and people
  behind: on('roots', hall('.E...D....')),
  altar: on('roots', hall('.E....A...')),
  crypt: on('roots', hall('..E..1....'), [['crypt', { var: 0 }]], { near: 26 }),
  stall: on('roots', [FLOOR, AIR, '...T......', '.E1.2.3.4.', FLOOR, FLOOR], [good('bombs'), good('ropes'), good('tonic'), ['keeper']], { stall: 1 }),
  keeper: on('roots', hall('.E...2.1..'), [['keeper'], good('tonic')], { stall: 1, near: 60 }),
  enforcer: on('roots', hall('.E....1X..'), [['keeper']], { s: (s) => { s.guild.hostile = 1; } }),
  dark: on('roots', ['###..#####', AIR, '......T...', '.E......1.', FLOOR, FLOOR], [['rat']], { s: (s) => { s.lvl.feature = 'pitch dark'; } }),
  exit: on('roots', hall('.E.....X..')),
  delver: on('roots', hall('....E.....'), [], { char: 0, near: 30 }),
  lamplighter: on('roots', hall('....E.....'), [], { char: 1, near: 30 }),
  tinker: on('roots', hall('....E.....'), [], { char: 2, near: 30 }),
  wanderer: on('roots', hall('....E.....'), [], { char: 3, near: 30 }),
  digger: on('cisterns', hall('...E...1..'), [['gold', { val: 800 }]], { hold: 'pot' }),
  rescued: on('roots', hall('.2..E..1..'), [['crypt', { var: 1 }], ['pal', { var: 3, st: 1, face: 1 }]]),

  // moving
  run: on('roots', hall('...E......'), [], { p: { vx: 448 } }),
  jump: on('roots', ['###....###', '....E.....', AIR, '##......##', '##......##', '##^^^^^^##'], [], { p: { mode: 'air', vy: -200, vx: 448 } }),
  crawl: on('roots', ['##########', '#........#', '..########', '....E.....', FLOOR, FLOOR], [], { p: { mode: 'crawl', vx: 150 }, dy: 12 }),
  climb: on('roots', ['####H#####', '....H.....', '....E.....', '....H.....', FLOOR, FLOOR], [], { p: { mode: 'climb' }, lv: (lv) => lv.front.set(lv.entrance.x, lv.entrance.y, TL.LADDER) }),
  ledge: on('roots', ['###....###', '......####', '.....E####', '......####', '......####', FLOOR], [], { p: { mode: 'hang', hang: 1 }, dx: 3 }),
  swing: on('roots', hall('.E.1......'), [['rat', { stun: 60 }]], { p: { swing: 8 } }),
  flat: on('roots', hall('....E.....'), [], { p: { mode: 'stun', stun: 60 } }),
  blast: on('roots', [ROOF, '......####', '......#$##', '.E....####', '######$###', FLOOR], [], { s: boom('boom', 6, 3, 20) }),
  poison: on('roots', ['####.#####', AIR, '....1.....', '.E........', FLOOR, FLOOR], [['spider', {}, 'thread']], { p: { poison: 1, poisonT: 100 } }),
};

/** One more thing, put where the adventurer is: what they ride, or carry. */
function join(s, k, more) {
  const K = KINDS[k], lv = { w: 9, h: 9, front: new Grid(9, 9, {}), back: new Grid(9, 9, {}), entrance: { x: 1, y: 1 }, exit: { x: -9, y: -9 }, doors: [], traps: [], liquids: [], things: [{ k, x: 3, y: 3 }] };
  const th = { ...E.runOn(lv, 1).things[0], id: 900, x: s.p.x + ((10 - K.w) * S >> 1), y: s.p.y + (22 - K.h) * S, ...more };
  s.things.push(th); return th.id;
}
function build(id) {
  const o = SCENES[id], s = small(o.rows, o);
  if (o.ride) { s.p.mount = join(s, o.ride, { face: 1, vx: 300, held: 2 }) }
  if (o.hold) s.p.hold = join(s, o.hold, { held: 1, by: 0 });
  if (o.stall) s.shop = { layer: 0, x0: PAD, x1: PAD + 9, y0: UP, y1: UP + 4, keeper: s.things.find((t) => t.k === 'keeper').id };
  return s;
}

// ---------------------------------------------------------------- the two bosses, in their halls
const BOSS = {
  gearmaw: { lv: arena, k: 'gearmaw', x: 17, set: { st: 2, vx: -900, face: -1 }, p: 12 },
  gearopen: { lv: arena, k: 'gearmaw', x: 17, set: { st: 3, face: -1, hp: 8 }, p: 13 },
  mothercap: { lv: grotto, k: 'mothercap', x: 16, set: { st: 1, cool: 10 }, p: 12, balls: 1 },
  mothergills: { lv: grotto, k: 'mothercap', x: 16, set: { st: 2, cool: 80 }, p: 12 },
};
const OUT_W = 528, OUT_H = 312;   // a scene's picture, in real pixels
function bossRun(id) {
  const B = BOSS[id], s = E.runOn(B.lv(), 5), th = s.things.find((t) => t.k === B.k), K = KINDS[B.k], foot = th.y / S + K.h;
  s.t = 1200; Object.assign(th, B.set); th.x = (B.x * T + 8 - K.w / 2) * S;
  s.p.x = B.p * TS; s.p.y = (foot - 22) * S; s.p.mode = 'ground';
  if (B.balls) for (const [dx, dy] of [[-44, 6], [-22, -14]]) { const i = join(s, 'sporeball', {}), o = s.things.find((t) => t.id === i); o.id = 900 - dx; o.x = th.x + (K.w / 2 + dx) * S; o.y = th.y + dy * S; }
  return { s, th, B, foot };
}
function drawBoss(c, id) {
  const { s, B, foot } = bossRun(id);
  shot(c, s, 3, [((B.p + B.x) / 2 + 0.7) * T - 200, foot + 18 - OUT_H / 3 - 80], [200 - OUT_W / 6, 80, OUT_W / 3, OUT_H / 3]);
}
/** The picture of a thing: its scene, five tiles to three. */
export const scene = (id, label, now) => cv(OUT_W, OUT_H, 'gw-scn', label, (c) => {
  if (BOSS[id]) return drawBoss(c, id);
  const o = SCENES[id], k = o.near === undefined ? 4 : 6, x = o.near === undefined ? 12 : o.near, y = o.near === undefined ? 10 : 34;   // (near: from how far along a closer look is taken)
  shot(c, build(id), k, [PAD * T - 120 + x, UP * T - 80 + y], [120, 80, OUT_W / k, OUT_H / k], [0, 0], 1.3);
}, now);
/** One creature of a scene, up close. */
export const closeUp = (id, label, now) => cv(OUT_W, OUT_H, 'gw-scn', label, (c) => {
  const big = BOSS[id] || id === 'shade', k = big ? 4 : 6, W = OUT_W / k, Hh = OUT_H / k, run = BOSS[id] ? bossRun(id) : { s: build(id) }, s = run.s;
  const th = run.th || s.things.filter((t) => KINDS[t.k].creature)[id === 'wing' || id === 'rimewing' ? 1 : 0], sh = s.shade;   // (of two gloomwings, the one in the air)
  const [x, y] = id === 'shade' ? [sh.x / S - 10, sh.y / S + Hh / 2] : [th.x / S + KINDS[th.k].w / 2, th.y / S + KINDS[th.k].h + (Hh - KINDS[th.k].h) * 0.36];
  shot(c, s, k, [x - W / 2 - 120, y - Hh - 80], [120, 80, W, Hh], [0, 0], 1.3);
}, now);
export const hasScene = (id) => !!(SCENES[id] || BOSS[id]);
export const SCENE_IDS = [...Object.keys(SCENES), ...Object.keys(BOSS)];

// ---------------------------------------------------------------- real levels, from the game's own generator
const REV = 13;
/** A level of an area as a run makes it. n: 1 is the area's first level. */
function levelOf(area, n, seed) {
  const o = { areaLevel: n, areaLevels: E.AREAS[area].levels, rev: REV }, lv = makeLevel2((seed ^ ({ frost: 0x5f3d1, crystal: 0xc4a7b, clockwork: 0x2b9e7 }[area] || 0)) >>> 0, n, area === 'hollows' ? 'hollows4' : area, o);
  if (area === 'hollows') lv.area = 'hollows';
  if (area === 'frost') frostify(lv, seed, n, E.RULES_REV);
  if (area === 'crystal') { minify(lv, seed, n); railify(lv, seed, n); placeMinesFauna(lv, seed, n); }
  if (area === 'clockwork') { worksify(lv, seed, n); placeClockFauna(lv, seed, n); }
  return lv;
}
const RUNS = {};
function runOf(area, n, seed) {
  const key = area + n + ':' + seed;
  if (!RUNS[key]) { const lv = levelOf(area, n, seed); lv.exit2 = null; RUNS[key] = E.runOn(lv, seed); RUNS[key].t = 1200; }
  return RUNS[key];
}
/** The floor of a level with the most to see around it: where the adventurer stands for its picture. */
function spot(s) {
  const g = s.grids[0], solid = (x, y) => TL.isSolid(g.get(x, y)), near = s.things.filter((t) => !t.layer && !t.gone).map((t) => ({ k: t.k, x: t.x / TS, y: t.y / TS }));
  let best = null;
  for (let y = 5; y < s.lvl.h - 5; y++) for (let x = 9; x < s.lvl.w - 9; x++) {
    if (g.get(x, y) !== TL.EMPTY || g.get(x, y - 1) !== TL.EMPTY || !solid(x, y + 1)) continue;
    const seen = new Set(), kinds = new Set(); let score = 0, open = 0;
    for (const t of near) if (Math.abs(t.x - x) < 7.5 && Math.abs(t.y - y) < 4.5) { score += seen.has(t.k) ? 1 : KINDS[t.k].creature ? 6 : 3; seen.add(t.k); if (Math.abs(t.x - x) < 2 && Math.abs(t.y - y) < 2) score -= 6; }
    for (let j = -4; j <= 4; j++) for (let i = -8; i <= 8; i++) { const v = g.get(x + i, y + j); kinds.add(v); if (!TL.isSolid(v)) open++; }
    score += kinds.size * 2 - Math.abs(open - 90) / 10;
    if (!best || score > best.score) best = { score, x, y };
  }
  return best;
}
export const SEEN = { roots: [1, 11], cisterns: [1, 8], forge: [2, 5], vaults: [1, 9], hollows: [2, 4], frost: [2, 6], crystal: [2, 3], clockwork: [2, 7] };   // the level each area is shown by: [which of its levels, seed]
/** An area, seen from inside that level. */
export function areaView(area, label, now) {
  return cv(780, 468, 'gw-scn', label, (c) => {
    const s = runOf(area, ...SEEN[area]), p = s.p, was = { x: p.x, y: p.y }, a = spot(s);
    p.x = a.x * TS + 768; p.y = (a.y + 1) * TS - 22 * S; p.mode = 'ground';
    shot(c, s, 3, [a.x * T + 8 - 200, a.y * T - 145], [70, 64, 260, 156], [0, 0], 1.5);
    Object.assign(p, was);
  }, now);
}
/** A whole level, wall to wall, with the lights up. */
function sheet(s, label, now) {
  const W = s.lvl.w * T, H = s.lvl.h * T;
  return cv(W, H, 'gw-dsmap', label, (c) => { for (let y = 0; y < H; y += 150) for (let x = 0; x < W; x += 320) shot(c, s, 1, [x - 70, y - 64], [70, 64, 320, 150], [x, y], 2); }, now);
}
export const levelMap = (area, label, now) => sheet(runOf(area, ...SEEN[area]), label, now);
export const courseMap = (label, now) => { const s = E.newCourse(); s.t = 1200; return sheet(s, label, now); };

// ---------------------------------------------------------------- the room templates the generator builds from
export const ROOMS = [['entrance', 'The way in'], ['entrance_drop', 'The way in, over a drop'], ['path', 'On the way'], ['path_drop', 'On the way, with a drop'], ['path_land', 'On the way, landed in from above'], ['path_drop_land', 'Landed in, and dropped out of'], ['exit', 'The way out'], ['exit_land', 'The way out, landed in from above'], ['side', 'Off the way'],
  ['shop', 'A guild stall'], ['altar', 'An altar'], ['vault', 'A hoard'], ['machine_wide', 'Two rooms wide'], ['machine_tall', 'Two rooms tall'], ['machine_big', 'Two rooms by two'], ['room2_nook', 'Behind the level: a nook'], ['room2_den', 'Behind the level: a den'], ['room2_nest', 'Behind the level: a nest'], ['room2_cell', 'Behind the level: a cell'], ['room2_vault', 'Behind the level: a hoard']];
export const setFor = (area) => setOf(area === 'hollows' ? 'hollows4' : area);
export const rooms = (area) => { const set = setFor(area); return ROOMS.flatMap(([kind, label]) => (set.templates[kind] || []).map((t, i) => ({ kind, label, i, t }))); };
const NAME = { rock: TL.ROCK, ladder: TL.LADDER, vine: TL.VINE, platform: TL.PLATFORM, spikes: TL.SPIKES, crumble: TL.CRUMBLE, gold: TL.GOLD, border: TL.BORDER, vent: TL.VENT, press: TL.PRESS, slab: TL.SLAB, cap: TL.CAP };
const STANDS = { K: ['keeper', { face: -1 }], X: ['armour', { face: -1 }], V: ['chest', {}], G: ['item', { it: 'bombs' }] };
export function room(area, r, label, now) {
  const set = setFor(area), rows = r.t.rows, cols = rows[0].length, tall = rows.length, w = cols + 2 * PAD, h = tall + 16;
  return cv(cols * T * 2, tall * T * 2, 'gw-dsroom', label, (c) => {
    const rng = new Rng(7 + r.i * 31), cells = rows.map((x) => [...x]);
    for (let y = 0; y < tall; y++) for (let x = 0; x < cols; x++) {
      const pick = CHUNKS[cells[y][x]]; if (!pick) continue;
      const ch = rng.pick(set.templates[pick].filter((t) => !t.flags.includes('hard') && !t.flags.includes('rare'))).rows;
      for (let j = 0; j < CHUNK_H; j++) for (let i = 0; i < CHUNK_W; i++) cells[y + j][x + i] = ch[j][i];
    }
    const front = new Grid(w, h, { fill: TL.ROCK, outside: TL.BORDER }), back = new Grid(w, h, { fill: TL.ROCK, outside: TL.BORDER }), more = [];
    const lv = { w, h, front, back, area, entrance: { x: 1, y: 1 }, exit: { x: -9, y: -9 }, doors: [], things: [], traps: [], liquids: [], torches: [] }, put = (k, x, y, set2) => { lv.things.push({ k, x, y }); more.push(set2); };
    cells.forEach((row, j) => row.forEach((ch, i) => {
      const code = BUILTIN[ch] ? { tile: BUILTIN[ch], pct: 100 } : set.codes[ch], tile = !code ? 'empty' : code.pct >= 100 || rng.int(100) < code.pct ? code.tile : code.alt, x = i + PAD, y = j + 8;
      front.set(x, y, NAME[tile] || TL.EMPTY);
      if (tile === 'water' || tile === 'magma') lv.liquids.push({ x, y, k: tile === 'magma' ? 1 : 0 });
      if (tile === 'treasure') put('gold', x, y, { val: 500 });
      else if (ch === 'D') lv.doors.push({ x, y });
      else if (ch === 'E') { if (r.kind.startsWith('entrance')) lv.entrance = { x, y }; else if (r.kind.startsWith('exit')) lv.exit = { x, y }; }
      else if (ch === 'A') lv.shrine = { x, y };
      else if (STANDS[ch]) put(STANDS[ch][0], x, y, STANDS[ch][1]);
    }));
    const s = E.runOn(lv, 5); s.t = 1200; s.things = s.things.slice(0, more.length); s.things.forEach((th, i) => Object.assign(th, more[i])); if (s.mould) s.mould.at = [];
    if (!r.kind.startsWith('entrance')) { s.p.x = -900 * S; s.p.y = -900 * S; }
    for (let y = 0; y < tall; y += RH) for (let x = 0; x < cols; x += RW) shot(c, s, 2, [(PAD + x) * T - 120, (8 + y) * T - 70], [120, 70, RW * T, RH * T], [x * T * 2, y * T * 2], 2.2);
  }, now);
}
/** What the page will not say. */
export const shut = (label) => cv(OUT_W, OUT_H, 'gw-scn', label, (c) => { c.fillStyle = '#0a0e11'; c.fillRect(0, 0, OUT_W, OUT_H); c.fillStyle = '#7d8a94'; c.font = '120px m6x11, monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('???', OUT_W / 2, OUT_H / 2); }, true);
