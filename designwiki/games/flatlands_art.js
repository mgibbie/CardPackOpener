// flatlands_art.js — the pictures of Flatlands' wiki pages (./flatlands.js). The game draws everything in code
// (/flatlands/js/draw.js) and has not one picture file, so every picture here is the game's own view: of a small world
// written out below in letters, or of a real world made from a seed. One hidden canvas does the drawing; what is wanted
// is cut out of it, clear of the words and bars the game lays on its screen.
import * as E from '/flatlands/js/engine.js';
import { makeRenderer, drawIcon } from '/flatlands/js/draw.js';
import { makeMap } from '/flatlands/js/map.js';
import * as TL from '/flatlands/js/tiles.js';
import { makeWorld, WORLD } from '/flatlands/js/world.js';
import { ITEMS } from '/flatlands/js/items.js';

const { K, KINDS, WL } = TL, T = TL.T, S = 256, TS = T * S;
export const ready = () => Promise.race([document.fonts.load('20px m6x11'), new Promise((ok) => setTimeout(ok, 4000))]).catch(() => {});

// ---------------------------------------------------------------- the hidden view
const VIEW = {};
function view(k) {
  if (!VIEW[k]) { const el = document.createElement('canvas'), R = makeRenderer(el); R.resize(E.VIEW_W * k, E.VIEW_H * k, 1); VIEW[k] = { el, R }; }
  return VIEW[k];
}
const TIME = 4000;   // (the moment every picture is taken at: wings, flames and rain move with it)
/** Lays the part of a world whose top left corner is (px, py) and size w x h (the game's pixels) on c, k canvas pixels to one. */
function shot(c, s, k, px, py, w, h, light = 1) {
  const { el, R } = view(k), vx = Math.round((E.VIEW_W - w) / 2), vy = Math.round(200 - h / 2);
  s.cam = { x: Math.round(px) - vx, y: Math.round(py) - vy };
  R.draw(s, { time: TIME, cursor: false, names: s.names });
  c.imageSmoothingEnabled = false; c.filter = light === 1 ? 'none' : `brightness(${light})`;
  c.drawImage(el, vx * k, vy * k, w * k, h * k, 0, 0, w * k, h * k); c.filter = 'none';
}
/** A canvas drawn when it comes near the window (a list can have a hundred). now: draw it at once. */
const SOON = 'IntersectionObserver' in window ? new IntersectionObserver((all) => { for (const e of all) if (e.isIntersecting) { SOON.unobserve(e.target); e.target.__draw(); } }, { rootMargin: '600px' }) : null;
function cv(w, h, cls, label, draw, now) {
  const el = document.createElement('canvas'); el.width = w; el.height = h; el.className = 'gw-cv ' + cls;
  el.setAttribute('role', 'img'); el.setAttribute('aria-label', label);
  el.__draw = () => { el.__draw = () => {}; draw(el.getContext('2d')); el.dataset.drawn = '1'; };
  if (now || !SOON) el.__draw(); else SOON.observe(el);
  return el;
}

// ---------------------------------------------------------------- a world from letters
const CH = { '#': 'stone', d: 'dirt', g: 'grass', s: 'sand', S: 'sandstone', n: 'snow', i: 'ice', u: 'mud', G: 'miregrass', z: 'witherturf', Z: 'witherstone', a: 'ash', A: 'cinder', o: 'cloud', B: 'brick', O: 'glassrock',
  c: 'copperleaf', I: 'ironbark', M: 'moonsilver', F: 'emberite', W: 'dawnstone', x: 'crystal', P: 'plank', Y: 'log', L: 'leaves', C: 'cactus', v: 'vine', '=': 'platform', '|': 'rope', t: 'torch', T: 'chest', h: 'shard', '*': 'star', H: 'heart', D: 'door' };
const LIQ = { w: TL.WATER, m: TL.MAGMA, y: TL.HONEYSAP };
const PADX = 24, UP = 15, DOWN = 15;   // (land around the picture, so that it can be placed where the game's own words are not)
const CUT = { 2: [264, 156], 3: [176, 104], 4: [132, 78] };   // what a picture shows of the world, by how close it is: all come to 528 x 312
const mob = (k, { dx = 0, dy = 0, ...o } = {}) => (s, x, y) => { const m = E.spawnMob(s, k, x, y); Object.assign(m, o, { x: m.x + dx * S, y: m.y + dy * S }); };
const folk = (k) => (s, x, y) => s.folk.push({ k, hx: -1, hy: -1, x: x * TS + 2 * S, y: (y + 1) * TS - E.N.H, vy: 0, face: 1, hp: E.N.HP, safe: 0, away: 0, rest: 0 });
const pet = (k) => (s, x, y) => s.pets.push({ k, x: x * TS, y: (y + 1) * TS - E.PETS[k].h * S, vx: 0, vy: 0, cd: 10, face: 1 });
const thorn = (vx, vy, o = {}) => (s, x, y) => s.thorns.push({ x: x * TS + TS / 2, y: y * TS + TS / 2, vx, vy, g: 1, ...o });
const coins = (n) => (s, x, y) => s.drops.push({ x, y, k: 'coin', n });
const say = (text, kind = 'hit') => (s, x, y) => s.fx.push({ x: x * T + 8, y: y * T + 8, t: 40, text, kind });
/**
 * A game on a world of letters. o: { rows, k (how close: 2 far, 4 near), list (what the digits 1-9 stand for: a tile's name or number,
 * or a function of (s, x, y)), back (underground: the wall behind everything), room ([x0, y0, x1, y1, wall] a wall behind that much),
 * top (rows from the top that are not the ground), region, hour, sky ('rain' | 'wind' | 'sand'), hold (in hand), acc (worn), face,
 * dx, dy, vy, air (off the ground), run, nobody, light (how much brighter than the game's own dark, for a small picture), s(s, at): after }
 */
function small(o) {
  const { rows } = o, cols = rows[0].length, w = cols + PADX * 2, h = rows.length + UP + DOWN, n = w * h;
  const tiles = new Uint16Array(n), walls = new Uint8Array(n), liquid = new Uint8Array(n), things = [], list = o.list || [];
  rows.forEach((r, y) => { if (r.length !== cols) throw new Error('row ' + y + ' is ' + r.length + ' wide, not ' + cols + ': ' + r); });
  let spawn = null;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const ry = Math.max(0, Math.min(rows.length - 1, y - UP)), rx = Math.max(0, Math.min(cols - 1, x - PADX)), inside = ry === y - UP && rx === x - PADX, i = y * w + x;
    let c = rows[ry][rx];
    if (y < UP && !o.back && !o.up) c = '.';   // (open sky above)
    if (!inside && (/[E1-9tT=]/.test(c) || (o.room && rx !== x - PADX && /[PBD]/.test(c)))) c = '.';
    if (o.back) walls[i] = WL[o.back];
    if (c === 'E') spawn = { x, y };
    else if (c >= '1' && c <= '9') { const t = list[c - 1]; if (typeof t === 'string') tiles[i] = K[t]; else if (typeof t === 'number') tiles[i] = t; else if (t) things.push([t, x, y]); }
    else if (CH[c]) tiles[i] = K[CH[c]];
    else if (LIQ[c]) liquid[i] = TL.liquid(LIQ[c]);
    else if (c === '/' || c === '\\' || c === '_') tiles[i] = TL.cell(K.stone, c === '/' ? TL.SLOPE_R : c === '_' ? TL.HALF : TL.SLOPE_L);
  }
  for (const [x0, y0, x1, y1, k] of o.room ? (Array.isArray(o.room[0]) ? o.room : [o.room]) : []) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) walls[(y + UP) * w + x + PADX] = WL[k];
  const surface = Array.from({ length: w }, (_, x) => {
    if (o.back) return -90;
    for (let y = UP + (o.top || 0); y < h; y++) { const k = KINDS[TL.kindOf(tiles[y * w + x])]; if (k.solid && !/leaves|log|plank|brick|glass|door/.test(k.key)) return y; }
    return h - DOWN;
  });
  const s = E.newGame(1, { world: { w, h, tiles, walls, liquid, spawn: spawn || { x: PADX + (cols >> 1), y: UP + 1 }, gen: 0, surface, wither: { x0: -9, x1: -9 }, regionAt: () => o.region || 'greenreach' } });
  s.inv.fill(null); s.sel = 0;
  if (o.hold) s.inv[0] = { k: o.hold, n: 1 };
  if (o.acc) s.equip[3] = { k: o.acc, n: 1 };
  s.p.mode = o.air ? 'air' : 'ground'; s.p.face = o.face || 1; s.p.x += (o.dx || 0) * S; s.p.y += (o.dy || 0) * S;
  if (o.vy !== undefined) s.p.vy = o.vy;
  if (o.run) s.p.vx = 500 * s.p.face;
  if (o.nobody || !spawn) s.safe = 20;   // (the game blinks the one who cannot be hurt: at this moment, away)
  when(s, o.hour === undefined ? 11 : o.hour, o.sky || 'clear');
  s.fx = [];
  for (const [f, x, y] of things) f(s, x, y);
  if (o.s) o.s(s, (x, y) => [x + PADX, y + UP]);
  return s;
}
/** Winds the clock on to a day with that weather, at that hour. */
function when(s, hour, sky) {
  for (let day = 1; day < 400; day++) { s.skip = Math.round((hour - E.V.START_HOUR + 24 * day) * E.DAY / 24); if (E.weather(s).k === (sky === 'sand' ? 'wind' : sky)) return; }
}

// ---------------------------------------------------------------- the scenes
const OPEN = '...........', GRASS = ['ggggggggggg', 'ddddddddddd'], NONE = '.................';
const cave = (a, b, c, d) => ['###########', a, b, c, d, '###########', '###########'];
const field = (a, b, c, d) => [OPEN, a, b, c, d, ...GRASS];
const house = (a, b, c) => ['PPPPPPPPPPP', 'P.........P', a, b, c, 'PPPPPPPPPPP', 'ddddddddddd'];
const HOUSE = [0, 0, 10, 5, 'plank'];
/** A wide field (17 x 11), its last rows what is given. */
const wide = (...last) => [...Array(11 - last.length).fill(NONE), ...last];
const LAWN = ['ggggggggggggggggg', 'ddddddddddddddddd', 'ddddddddddddddddd'], TREE = ['...........LLL...', '..........LLLLL..', '...........LYL...'];
const ROOM17 = ['..PPPPPPPPPPPPP..', '..P...........P..', '..P...........P..', '..P....4......P..', '..P...........D..'], HOMEWALL = [2, 2, 14, 8, 'plank'], HOMELIST = ['table', 'chair', 'bed', 'lantern'];
const DEN = (z, ...mid) => [z.repeat(17), ...mid.map((r) => z + r.slice(1, 16) + z), z.repeat(17), z.repeat(17), z.repeat(17)];
const WATER = ['ggggwwwwwgg', 'ddddwwwwwdd'];
const line = (st, tx, ty) => (s, at) => { const [x, y] = at(tx, ty); Object.assign(s.fish, { st, tx: x, ty: y }); };
/** The Wyrm's coils behind its head, laid along a line f(how many back) -> [dx, dy] in the game's pixels. */
const coil = (f) => (s) => { const h = s.mobs.find((m) => m.k === 'wyrm'), [ox, oy] = f(0); for (let i = 0; i < E.WYRM.COILS; i++) { const b = E.spawnMob(s, 'wyrmbody', 1, 1), [dx, dy] = f(i + 1.4); Object.assign(b, { i, head: h.id, x: h.x + (3 + dx - ox) * S, y: h.y + (3 + dy - oy) * S }); } };
const ringOf = (n, r) => (s) => { const m = s.mobs[0]; for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n; s.thorns.push({ x: m.x + (20 + Math.cos(a) * r) * S, y: m.y + (20 + Math.sin(a) * r) * S, vx: 0, vy: 0, g: 0 }); } };

const SC = {
  // how it plays
  dig: { hold: 'pick_copper', back: 'stone', rows: cave('##t.....###', '#.......c##', '#........c#', '#.....E.cc#'), s: (s) => { s.mine.work = 1; } },
  shapes: { hold: 'hammer_worn', rows: field(OPEN, OPEN, OPEN, '..E../#\\._#') },
  tree: { hold: 'pick_worn', rows: ['...LLLLL...', '..LLLLLLL..', '...LLYLL...', '.....Y.....', '...E.Y.....', ...GRASS], s: (s) => { s.mine.work = 1; } },
  sandfall: { hold: 'pick_worn', back: 'sandstone', region: 'saltdunes', rows: ['SSSSssSSSSS', 'S..t...s..S', 'S......s..S', 'S.........S', 'S..E...s..S', 'SSSSSSsssSS', 'SSSSSSSSSSS'] },
  jump: { rows: field(OPEN, '....E......', '........ggg', '........ddd'), air: true, vy: -700, run: true, way: [[1, 4], [1.6, 2.6], [2.4, 1.6], [3.2, 1.1]] },
  fall: { rows: [OPEN, '.....E.....', OPEN, OPEN, OPEN, ...GRASS], air: true, vy: 1000, dy: 16, way: [[5, 3.4], [5, 4.6]] },
  rope: { back: 'stone', rows: ['####.|.####', '####.|.####', '####t|.####', '####.E.####', '####.|.####', '####.|.####', '####.|.####'], s: (s, at) => { s.p.mode = 'climb'; s.tiles.set(...at(5, 3), K.rope); } },
  swim: { rows: [OPEN, OPEN, 'ggg.....ggg', 'dddwwwwwddd', 'dddwwEwwddd', 'dddwwwwwddd', 'ddddddddddd'], air: true, s: (s, at) => s.liquid.set(...at(5, 4), TL.liquid(TL.WATER)) },
  magma: { back: 'ash', rows: ['AAAAAAAAAAA', 'A.........A', 'A.........A', 'A..E......A', 'AAAA....AAA', 'AAAAmmmmAAA', 'AAAAAAAAAAA'] },
  honeysap: { back: 'mud', region: 'mirewood', rows: ['uuuuuuuuuuu', 'u.t.......u', 'u.........u', 'u.........u', 'uuyyyEyyyuu', 'uuyyyyyyyuu', 'uuuuuuuuuuu'], s: (s, at) => s.liquid.set(...at(5, 4), TL.liquid(TL.HONEYSAP)) },
  icewalk: { region: 'frostmere', rows: [OPEN, OPEN, OPEN, OPEN, '....E......', 'nniiiiiiinn', 'dddwwwwwddd'], run: true },
  cactus: { region: 'saltdunes', rows: [OPEN, '......C....', '......C....', '......C....', '...E..C..C.', 'sssssssssss', 'SSSSSSSSSSS'] },
  hook: { rows: ['ooooooooooo', OPEN, OPEN, '....E......', OPEN, ...GRASS], top: 3, air: true, vy: -400, s: (s, at) => { const [x, y] = at(8, 0); Object.assign(s.hook, { st: 2, x: x * TS, y: y * TS + TS - 3 * S }); } },
  pack: { hold: 'rod_wyrm', acc: 'wyrm_collar', list: [pet('wyrmling'), pet('moonmoth')], rows: field(OPEN, OPEN, '.....1..2..', '...E.......') },
  double: { rows: field(OPEN, '....E......', OPEN, '........=..'), air: true, vy: -900, way: [[1, 4], [1.4, 2.9], [2, 2.3], [2.6, 2.2], [3, 1.6]] },
  dash: { rows: field(OPEN, OPEN, OPEN, '...E.......'), run: true, air: true, dy: -3, way: [[0, 3.5], [3, 3.5]] },
  float: { rows: [OPEN, '.....E.....', OPEN, OPEN, OPEN, ...GRASS], air: true, vy: 180, dy: 16, way: [[5.8, 3.4], [6.6, 3.8], [7.2, 4.4]] },
  fly: { rows: [OPEN, OPEN, '.....E.....', '....oooo...', OPEN, ...GRASS], air: true, vy: -500, top: 4, dy: -4, way: [[1, 4], [1.6, 2.4], [2.6, 1.4], [3.8, 1.1]] },
  torches: { back: 'stone', rows: cave('##.....####', '#..t......#', '#.......t.#', '#.....E...#') },
  dark: { light: 1, back: 'stone', rows: cave('##.....####', '#.........#', '#.........#', '#.....E...#') },
  // homes
  home: { k: 2, rows: [NONE, NONE, ...ROOM17, '..P.31.2...E..D..', 'ggPPPPPPPPPPPPPgg', ...LAWN.slice(1)], room: HOMEWALL, list: HOMELIST },
  homes: { k: 2, rows: [NONE, NONE, ...ROOM17, '..P.31.2..5...D..', 'ggPPPPPPPPPPPPPgg', ...LAWN.slice(1)], room: HOMEWALL, list: [...HOMELIST, folk('wayfarer')] },
  bed: { rows: house('P.........P', 'P.....t...P', 'P..E...1..P'), room: HOUSE, list: ['bed'], light: 1.35, hour: 23 },
  // the clock and the weather
  day: { k: 2, rows: wide(...TREE, '....E.......Y....', ...LAWN), hour: 9 },
  dusk: { k: 2, like: 'day', hour: 19.3 },
  night: { k: 2, rows: wide(...TREE, '....E..1....Y..1.', ...LAWN), hour: 23.5, list: [mob('gloamhound', { face: -1 })], hold: 'sword_copper' },
  redmoon: { k: 2, rows: wide(...TREE, '1...E..1.1..Y..1.', ...LAWN), hour: 23.5, list: [mob('gloamhound', { face: -1 })], hold: 'sword_copper', s: (s) => { s.red = true; } },
  rain: { k: 2, like: 'day', hour: 13, sky: 'rain' },
  wind: { k: 2, like: 'day', hour: 13, sky: 'wind' },
  sandstorm: { k: 2, region: 'saltdunes', rows: wide('...........C.....', '...........C.....', '......C....C.....', '...E..C....C..1..', 'sssssssssssssssss', 'sssssssssssssssss', 'SSSSSSSSSSSSSSSSS'), hour: 13, sky: 'sand', list: [mob('skitter', { face: -1 })] },
  // fighting
  hit: { hold: 'sword_iron', rows: field(OPEN, '......2....', OPEN, '....E.1....'), list: [mob('mossback', { face: -1, hp: 5 }), say('15')], swing: 5 },
  crit: { hold: 'sword_iron', rows: field(OPEN, '......2....', OPEN, '....E.1....'), list: [mob('mossback', { face: -1, hp: 2 }), say('30', 'crit')], swing: 5 },
  loot: { rows: field(OPEN, OPEN, OPEN, '...E..1.1..'), list: [coins(3)] },
  fallen: { k: 2, rows: wide('.......1....2....', ...LAWN), list: [coins(9), mob('gloamhound', { face: 1 })], hour: 22, nobody: true },
  // fishing, chests, herbs
  fish: { hold: 'fishing_rod', rows: [OPEN, OPEN, OPEN, OPEN, '..E........', ...WATER], s: line(1, 6, 5) },
  bite: { hold: 'fishing_rod', rows: [OPEN, OPEN, OPEN, OPEN, '..E........', ...WATER], sky: 'rain', s: line(2, 6, 5) },
  fishice: { hold: 'fishing_rod', region: 'frostmere', rows: [OPEN, OPEN, OPEN, OPEN, '..E........', 'nnniwwwiinn', 'dddwwwwwddd'], s: line(1, 5, 5) },
  fishmire: { hold: 'fishing_rod', region: 'mirewood', rows: [OPEN, OPEN, OPEN, OPEN, '..E.....1..', 'GGGGwwwwGGG', 'uuuuwwwwuuu'], list: ['mirebell'], s: line(1, 6, 5) },
  fishdeep: { hold: 'fishing_rod', back: 'stone', rows: ['###########', '#.t.......#', '#.........#', '#..E......#', '#####wwwww#', '#####wwwww#', '###########'], s: line(1, 7, 4) },
  chest: { back: 'stone', rows: cave('##t....####', '#.........#', '#.........#', '#..E...T..#') },
  herbs: { rows: [OPEN, OPEN, OPEN, OPEN, '.1.E.1.2.2.', 'ggggggsssss', 'ddddddsssss'], list: ['sunpetal', 'dunebloom'] },
  // making things
  hands: { rows: ['...LLLLL...', '..LLLLLLL..', '...LLYLL...', '.....Y.....', '...E.Y.....', ...GRASS] },
  workbench: { rows: house('P.........P', 'P.t.......P', 'P...E..1..P'), room: HOUSE, list: ['workbench'] },
  furnace: { rows: house('P.........P', 'P.........P', 'P...E..1..P'), room: HOUSE, list: ['furnace'] },
  anvil: { rows: house('P.........P', 'P.t.......P', 'P...E..1..P'), room: HOUSE, list: ['anvil'] },
  pot: { rows: house('P.........P', 'P.t.......P', 'P...E..1..P'), room: HOUSE, list: ['pot'] },
  // the Withering and the Turning
  wither: { k: 2, rows: wide('....LLL....LLL...', '...LLLLL..LLLLL..', '....LYL....LYL...', '.E...Y...1..Y....', 'gggggggzzzzzzzzzz', 'dddddddzzzzzzzzzz', 'ddddddddZZZZZZZZZ'), list: [mob('blightcrawler', { face: -1 })] },
  trench: { k: 2, rows: wide('...E.........1...', 'gggggggg.zzzzzzzz', 'dddddddd.zzzzzzzz', 'dddddddd.zzzzzzzz'), list: [mob('blightcrawler', { face: -1 })] },
  purify: { hold: 'purify_powder', k: 2, rows: wide('.......E......1..', 'zzzzzgggggzzzzzzz', 'zzzzzdddddzzzzzzz', 'ZZZZZdddddZZZZZZZ'), list: [mob('blightcrawler', { face: -1 })] },
  hearts: { back: 'wither', hold: 'pick_copper', rows: ['ZZZZZZZZZZZ', 'ZZ.......ZZ', 'Z..t....t.Z', 'Z....H....Z', 'Z.E.ZZZ...Z', 'ZZZZZZZZZZZ', 'ZZZZZZZZZZZ'] },
  turning: { back: 'stone', hold: 'pick_ember', rows: cave('##t.....###', '#.......W##', '#.......WW#', '#.....E..W#'), s: (s) => { s.mine.work = 1; } },
  // the warband, and friends
  raid: { k: 2, rows: wide('...E.....1.1..1..', ...LAWN), hold: 'sword_iron', list: [mob('raider', { face: -1 })] },
  raidlast: { k: 2, rows: wide('...E.....1.2..1.1', ...LAWN), hold: 'sword_iron', list: [mob('raider', { face: -1 }), mob('raidcaptain', { face: -1 })] },
  crew: { k: 2, rows: wide(...TREE, '...E........Y..1.', ...LAWN), list: [mob('mossback', { face: -1 })], seats: ['Ash', 'Bel', 'Cam', 'Dot'] },
  // places
  greenreach: { k: 2, rows: [NONE, NONE, '...........LLL...', '..LLL.....LLLLL..', '.LLLLL.....LYL...', '..LYL.......Y....', '...Y........Y....', '...Y.1..E...Y..2.', ...LAWN], list: ['sunpetal', mob('mossback', { face: -1 })] },
  saltdunes: { k: 2, region: 'saltdunes', rows: [NONE, NONE, NONE, NONE, '..........C......', '..........C...1..', '..C.......C..ssss', '..C.E..2..C.sssss', 'sssssssssssssssss', 'sssssssssssssssss', 'SSSSSSSSSSSSSSSSS'], list: [mob('skitter', { face: -1 }), 'dunebloom'] },
  frostmere: { k: 2, region: 'frostmere', rows: [NONE, NONE, '...LLL...........', '..LLLLL.....2....', '...LYL...........', '....Y............', '....Y............', '....Y.1..E.......', 'nnnnnnnnnniiiiinn', 'ddddddddddwwwwwdd', 'ddddddddddwwwwddd'], list: ['frostcap', mob('snowmoth', { face: 1 })] },
  mirewood: { k: 2, region: 'mirewood', rows: ['...LLLLL...LLLLL.', '..LLLLLLL.LLLLLLL', '...LLYLL...LLYLL.', '...v.Y.v...v.Y.v.', '...v.Y.....v.Y...', '.....Y.......Y...', '.....Y.......Y...', '..1..Y..E..2.Y...', 'GGGGGGGGGGGGGGGGG', 'uuuuuuuuuuuuuuuuu', 'uuuuuuuuuuuuuuuuu'], list: ['mirebell', mob('boghopper', { face: -1 })] },
  isle: { k: 2, rows: [NONE, '.....BBBBB.......', '.....B...B.......', '.........B.......', '......T.*B..E....', '...ggBBBBBggggg..', '...dddddddddddd..', '....oooooooooo...', '......ooooo......', NONE, NONE], room: [5, 2, 9, 4, 'brick'], top: 5, light: 1 },
  crystals: { k: 2, back: 'stone', rows: ['#################', '####.......######', '##....x......####', '##............x##', '#x............###', '#......E....x..##', '##x..x...x.xx..##', '##xx.xx.xxxxxx###', '#################', '#################', '#################'] },
  ashen: { k: 2, back: 'ash', rows: ['AAAAAAAAAAAAAAAAA', 'AAAA.......AAAAAA', 'AA..t.........AAA', 'A..........t...AA', 'A...............A', 'A.............1.A', 'A..E..2......aaaA', 'AAAaaaaammmmmaaAA', 'AAAAAFAAmmmmmAAAA', 'AAAFFFAAAAAAAAFAA', 'AAAAAAAAAAAAAAAAA'], list: [mob('embermite', { face: -1 }), 'emberroot'], hold: 'pick_moon' },
  // the bosses
  hart: { rows: field(OPEN, OPEN, OPEN, '.E......1..'), hold: 'sword_iron', list: [mob('hart', { face: -1, st: 'walk', vx: -200 })], hour: 22 },
  hartwind: { rows: field(OPEN, OPEN, OPEN, '.E......1..'), hold: 'sword_iron', list: [mob('hart', { face: -1, st: 'wind' })], hour: 22 },
  hartcharge: { rows: field(OPEN, OPEN, OPEN, '.E....1....'), hold: 'sword_iron', list: [mob('hart', { face: -1, st: 'charge', vx: -900 })], hour: 22 },
  hartstun: { rows: ['##.........', '##.........', '##.........', '##.........', '##.1....E..', ...GRASS], top: 5, face: -1, hold: 'sword_iron', list: [mob('hart', { face: -1, st: 'stun', dx: 6 })], hour: 22 },
  hartvolley: { rows: [OPEN, '...2.2.....', '..2....2...', OPEN, '.E......1..', ...GRASS], hold: 'sword_iron', list: [mob('hart', { face: -1, st: 'volley' }), thorn(-300, 260)], hour: 22 },
  blight: { back: 'wither', rows: ['ZZZZZZZZZZZ', 'Z..t....t.Z', 'Z.........Z', 'Z.....1...Z', 'Z.E......tZ', 'ZZZZZZZZZZZ', 'ZZZZZZZZZZZ'], hold: 'sword_moon', list: [mob('blightheart', { face: -1, cd: 90 })] },
  blightpulse: { back: 'wither', k: 2, rows: DEN('Z', NONE, '...t.........t...', NONE, NONE, '........1........', NONE, '..E.t.......t....'), hold: 'sword_moon', list: [mob('blightheart', { cd: 0 })], s: ringOf(E.BLIGHT.BOLTS, 46) },
  blightbrood: { back: 'wither', k: 2, rows: DEN('Z', NONE, '...t.........t...', '.........1.......', NONE, '.....t.....t.....', NONE, '..E..2..2..2..2..'), hold: 'sword_moon', list: [mob('blightheart', { cd: 90 }), mob('blightcrawler', { face: -1 })] },
  wyrm: { back: 'ash', k: 2, rows: DEN('A', NONE, '...t....t.....t..', NONE, '..........1......', NONE, '..t....t.........', '...........t..E..'), face: -1, hold: 'sword_moon', list: [mob('wyrm', { a: 14 })], s: coil((t) => [-t * 15, Math.sin(t * 0.75) * 26]) },
  wyrmspit: { back: 'ash', k: 2, rows: DEN('A', NONE, '...t....t.....t..', '........1..2.....', '...........2.....', '...........2.....', '..t....t.........', '...........t..E..'), face: -1, hold: 'sword_moon', list: [mob('wyrm', { a: 20 }), thorn(300, 100, { ember: 1 })], s: coil((t) => [-t * 13, t * 3 + Math.sin(t * 0.9) * 22]) },
};

// each creature in its own place: the ground it is met on, and how
const LIVES = {
  mossback: ['g'], skitter: ['s', { region: 'saltdunes' }], snowmoth: ['n', { region: 'frostmere' }], boghopper: ['G', { region: 'mirewood' }], gloamhound: ['g', { hour: 18.6 }], nightwing: ['g', { hour: 18.6 }], duskstalker: ['g', { hour: 18.6 }],
  flitter: ['#', { back: 'stone' }], deepgrub: ['#', { back: 'stone' }], embermite: ['A', { back: 'ash' }], blightcrawler: ['z'], raider: ['g'], raidcaptain: ['g'],
};
const UNDER = { g: 'd', s: 'S', n: 'd', G: 'u', '#': '#', A: 'A', z: 'Z' };
function lives(k) {
  const [g, o = {}] = LIVES[k], e = o.back ? g : '.', fly = E.MOBS[k].move === 'fly', row = (c) => e + c + e;
  return { k: 4, nobody: true, ...o, list: [mob(k, { face: -1 }), 'torch'], s: (s) => { s.mobs[0].id = 3; }, rows: [e.repeat(9), row('.......'), row(o.back ? '.2.....' : '.......'), row(fly ? '...1...' : '.......'), row(fly ? '.......' : '...1...'), g.repeat(9), UNDER[g].repeat(9)] };
}
const rodOf = (k) => Object.keys(ITEMS).find((i) => ITEMS[i].calls === k);
const pets = (k) => ({ k: 4, hold: rodOf(k), list: [pet(k)], rows: ['.........', '.........', '.........', k === 'mossling' ? '.........' : '.....1...', k === 'mossling' ? '...E..1..' : '...E.....', 'ggggggggg', 'ddddddddd'] });
const BESIDE = { wayfarer: 'sign', trader: 'barrel', herbalist: 'pot', mercenary: 'chest', tinkerer: 'workbench', smith: 'anvil' };
const people = (k) => ({ k: 4, nobody: true, room: [0, 0, 8, 5, 'plank'], list: [folk(k), BESIDE[k]], rows: ['PPPPPPPPP', 'P.......P', 'P.......P', 'P.t.....P', 'P...1.2.P', 'PPPPPPPPP', 'ddddddddd'] });

// ---------------------------------------------------------------- an item in use
const HARDEST = { worn: 'c', copper: 'I', iron: 'M', moon: 'F', ember: 'W', blight: 'W' };   // the ore each pick is wanted for
const HERB = { sunpetal: ['g', 'greenreach'], dunebloom: ['s', 'saltdunes'], frostcap: ['n', 'frostmere'], mirebell: ['G', 'mirewood'], glowmoss: ['#', 0, 'stone'], emberroot: ['A', 0, 'ash'] };
const ACC = { swift_boots: 'dash', spring_anklet: 'jump', cloud_jar: 'double', dash_boots: 'dash', floaty_cape: 'float', lantern_pendant: 'dark', wings_gilded: 'fly', magma_charm: 'magma', wyrm_collar: 'pack', stormstriders: 'dash', skyhoppers: 'double', glowcape: 'float' };
const AS = { shard: () => findIn('shard'), star: () => findIn('star'), draught: 'pot', feather: 'isle', old_gear: 'towerfoot', chest: 'chest', antler_charm: 'hart', hart_antler: 'hartcharge', blightsteel: 'blight', ember_idol: 'wyrm', wyrm_scale: 'wyrmspit', blight_censer: 'blightpulse', purify_powder: 'purify', fishing_rod: 'fish', bait: 'bite', crate: 'bite', minnow: 'fish', silverfin: 'fishice', glowfish: 'fishdeep',
  coin: 'loot', hide: 'skitter', wing_dust: 'snowmoth', copper_bar: 'furnace', iron_bar: 'furnace', moon_bar: 'furnace', ember_bar: 'furnace', dawn_bar: 'furnace' };
const BOWS = { pebble: 'sling', arrow: 'bow_wood', arrow_copper: 'bow_copper', arrow_iron: 'bow_iron', arrow_moon: 'bow_moon', arrow_ember: 'bow_ember', arrow_blight: 'bow_blight', arrow_barbed: 'crossbow' };
const findIn = (name) => ({ back: 'stone', list: [name], rows: cave('##.....####', '#.........#', '#.........#', '#..E...1..#') });
const inRoom = (list, a, b, c) => ({ rows: house(a, b, c), room: HOUSE, list });
/** A thing that is set down, where one would set it. */
function placed(key) {
  const at = ITEMS[key].place, k = KINDS[at] || KINDS[K[at]], id = k.id, name = k.key;
  if (HERB[name]) { const [g, region, back] = HERB[name], e = back ? g : '.'; return { back: back || undefined, region: region || undefined, list: [id], rows: [e.repeat(11), ...['.........', '.........', '.........', '.E..1.1..'].map((r) => e + r + e), g.repeat(11), UNDER[g].repeat(11)] }; }
  if (k.ore || /^(crystal|glassrock|cinder|ash|witherstone)$/.test(name)) {
    const e = /emberite|cinder|ash|glassrock/.test(name) ? 'A' : name === 'witherstone' ? 'Z' : '#';
    return { back: e === 'A' ? 'ash' : e === 'Z' ? 'wither' : 'stone', hold: 'pick_worn', list: [id], rows: ['########111', '#.t....1111', '#......1111', '#......1111', '#....E..111', '#####111111', '######11111'].map((r) => r.replace(/#/g, e)) };
  }
  if (name === 'cactus') return 'cactus';
  if (name === 'rope') return 'rope';
  if (name === 'chest') return 'chest';
  if (/^(workbench|furnace|anvil|pot|bed)$/.test(name)) return name;
  if (name === 'vine') return { region: 'mirewood', list: [id], rows: ['..LLLLLLL..', '...1.Y.1...', '...1.Y.1...', '...1.Y.....', '.E.1.Y.....', 'GGGGGGGGGGG', 'uuuuuuuuuuu'] };
  if (name === 'door') return { list: [id], room: [0, 0, 7, 5, 'plank'], rows: ['PPPPPPPP...', 'P......P...', 'P......P...', 'P.t....1...', 'P...E..1...', 'PPPPPPPPggg', 'ddddddddddd'] };
  if (k.plat) return { list: [id], rows: [OPEN, OPEN, '...E.......', '..11111....', '........ggg', 'ggggggggggg', 'ddddddddddd'] };
  if (name === 'fence') return { list: [id], rows: field(OPEN, OPEN, OPEN, '..E.11111..') };
  if (name === 'campfire') return { hour: 22, list: [id], rows: field(OPEN, OPEN, OPEN, '...E..1....') };
  if (/torch$/.test(name)) return { back: 'stone', list: [id], rows: cave('##.....####', '#.........#', '#......1..#', '#...E.....#') };
  if (name === 'ladder' || name === 'chain') return { ...inRoom([id], 'P.....1...P', 'P.t...1...P', 'P..E..1...P'), s: (s, at2) => s.tiles.set(...at2(6, 1), id) };
  if (name === 'beam') return { ...inRoom([id], 'P..1...1..P', 'P.t1...1..P', 'P..1.E.1..P'), s: (s, at2) => { for (const x of [3, 7]) s.tiles.set(...at2(x, 1), id); } };
  if (name === 'bookshelf') return inRoom([id], 'P.....111.P', 'P.t...111.P', 'P..E..111.P');
  if (name === 'lantern') return { ...inRoom([id], 'P.........P', 'P.........P', 'P..E......P'), s: (s, at2) => s.tiles.set(...at2(6, 1), id) };
  if (name === 'candle' || name === 'chair') return inRoom([id, 'table'], 'P.........P', name === 'candle' ? 'P.....1...P' : 'P.t.......P', name === 'candle' ? 'P..E..2...P' : 'P..E..12..P');
  if (k.furn || k.station || k.light) return inRoom([id], 'P.........P', 'P.t.......P', 'P..E...1..P');
  if (name === 'glass') return { list: [id], room: [[0, 0, 10, 1, 'plank'], [0, 2, 3, 5, 'plank'], [7, 2, 10, 5, 'plank'], [4, 4, 6, 5, 'plank']], rows: ['PPPPPPPPPPP', 'P.........P', 'P...111...P', 'P.t.111...P', 'P..E......P', 'PPPPPPPPPPP', 'ddddddddddd'] };
  return { hold: key, list: [id], rows: [OPEN, '......1....', '.....111...', '.....111...', '..E..1111..', ...GRASS] };
}
/** Whom a blade is shown against: something worth the blow. */
const foeOf = (dmg) => (dmg < 14 ? 'mossback' : dmg < 19 ? 'boghopper' : dmg < 26 ? 'gloamhound' : 'embermite');
/** -> the name of a scene, or its letters; null: there is nothing to show but the thing itself */
function useOf(key) {
  const it = ITEMS[key], end = key.split('_').pop();
  if (AS[key]) return typeof AS[key] === 'string' ? AS[key] : AS[key]();
  if (key === 'wood') return 'tree';
  if (it.tool === 'pick') { const c = HARDEST[end], e = c === 'F' ? 'A' : '#'; return { hold: key, back: c === 'F' ? 'ash' : 'stone', rows: cave('##t.....###', '#........c#', '#.......cc#', '#.....E..c#').map((r) => r.replace(/c/g, c).replace(/#/g, e)), s: (s) => { s.mine.work = 1; } }; }
  if (it.tool) return 'shapes';
  if (it.weapon === 'blade') { const foe = foeOf(it.dmg), under = foe === 'embermite', o = { hold: key, list: [mob(foe, { face: -1, dx: it.reach ? 8 : 0 })], swing: 5 }; return under ? { ...o, back: 'ash', rows: cave('#.........#', '#.........#', '#.........#', '#...E.1...#').map((r) => r.replace(/#/g, 'A')) } : { ...o, hour: foe === 'gloamhound' ? 22 : 11, rows: field(OPEN, OPEN, OPEN, '....E.1....') }; }
  if (it.calls) return it.calls;
  const fly = (bolt) => (s) => { for (const d of [30, 66]) s.shots.push({ x: s.p.x + (6 + d) * S, y: s.p.y + 14 * S, vx: 900, vy: 20, bolt }); };
  if (it.weapon === 'staff') return { hold: key, hour: 22, rows: field(OPEN, OPEN, OPEN, '.E......1..'), list: [mob('gloamhound', { face: -1 })], s: fly(1) };
  if (it.weapon === 'bow' || BOWS[key]) return { hold: BOWS[key] || key, rows: field(OPEN, OPEN, OPEN, '.E......1..'), list: [mob('mossback', { face: -1 })], s: fly(0) };
  if (it.acc) return { ...SC[ACC[key]], acc: key };
  if (it.hook) return 'hook';
  if (it.wall) return { hold: key, room: [4, 1, 9, 4, Object.keys(WL).find((w) => w === it.wall || WL[w] === it.wall)], rows: [OPEN, OPEN, OPEN, OPEN, '..E........', ...GRASS] };
  if (it.place) return placed(key);
  return null;
}

// ---------------------------------------------------------------- real worlds
/** The world the pictures of real places are of. */
export const SEED = 7;
let made = null;
/** A game in it, everything seen. */
function real() {
  if (made) return made;
  const s = made = E.newGame(SEED, { world: makeWorld(SEED) });
  s.inv.fill(null); s.equip[3] = { k: 'lantern_pendant', n: 1 }; s.fx = []; s.safe = 0;
  for (let i = 0; i < s.tiles.chunks.length; i++) s.seen.add(i);
  return s;
}
export const world = () => real().world;
const mid = (o, dx, dy) => [o.x + dx, o.y + dy];
/** Where the middle of the picture is, in tiles (and where to stand, when that is not the middle). */
const PLACES = {
  start: (w) => mid(w.spawn, 0, -2), tower: (w) => mid(w.tower, 5, 0), towerfoot: (w) => [...mid(w.tower, 5, 30), w.tower.x + 4, w.tower.y + 35], ruin: (w) => mid(w.ruins[1], 6, 3), grotto: (w) => { let best = null, most = -1; for (let dy = -20; dy <= 20; dy += 2) for (let dx = -40; dx <= 40; dx += 2) { let n = 0, open = 0; for (let y = -6; y <= 6; y++) for (let x = -12; x <= 12; x++) { const c = w.tiles[(w.grotto.y + dy + y) * w.w + w.grotto.x + dx + x]; if (TL.kindOf(c) === K.crystal) n++; else if (!c) open++; } if (open > 120 && n > most) { most = n; best = mid(w.grotto, dx, dy); } } return best; }, lake: (w) => [...mid(w.lake, 0, 1), w.lake.x - 16, w.lake.y - 1], frozen: (w) => mid(w.frozen[0], 0, 0),
  isleseen: (w) => [...mid(w.isles[1], 0, -3), w.isles[1].x + 8, w.isles[1].y - 1], withered: (w) => [...mid(w.wither.hearts[1], 0, 0), w.wither.hearts[1].x + 2, w.wither.hearts[1].y], witherland: (w) => [w.wither.x1 - 5, w.surface[w.wither.x1 - 5] - 1], core: (w) => mid(w.wither.core, 0, 0), ashtower: (w) => mid(w.ashTowers[1], 4, 8), lair: (w) => mid(w.lair, 30, w.lair.h - 5),
};
/** The nearest place to (cx, cy) a body can stand in. */
function stand(s, cx, cy) {
  const open = (x, y) => !TL.isSolid(s.tiles.get(x, y));
  for (let r = 0; r < 14; r++) for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.max(Math.abs(dx), Math.abs(dy)) === r) { const x = cx + dx, y = cy + dy; if (open(x, y) && open(x, y - 1) && !open(x, y + 1)) return [x, y]; }
  return [cx, cy];
}
function paintPlace(c, id) {
  const s = real(), [cx, cy, sx = cx, sy = cy] = PLACES[id](s.world).map(Math.round), w = 422, h = 250, [px, py] = stand(s, sx, sy), lit = [];
  // (a cave is black: some torches hung in it for the picture, and taken down again)
  if (cy > s.world.surface[cx]) for (let y = cy - 6; y <= cy + 9; y += 4) for (let x = cx - 12; x <= cx + 12; x += 6) if (!s.tiles.get(x, y) && !s.liquid.get(x, y) && s.walls.get(x, y)) { lit.push([x, y]); s.tiles.set(x, y, K.torch); }
  s.p.x = px * TS + 2 * S; s.p.y = (py + 1) * TS - 28 * S; s.p.mode = 'ground'; when(s, 11, 'clear');
  shot(c, s, 2, Math.max(0, Math.min(WORLD.W * T - w, cx * T + 8 - w / 2)), Math.max(0, Math.min(WORLD.H * T - h, cy * T + 8 - h / 2)), w, h, lit.length ? 1.25 : 1);
  for (const [x, y] of lit) s.tiles.set(x, y, 0);
}

// ---------------------------------------------------------------- what the pages ask for
function paint(c, o) {
  const s = small(o), k = o.k || 3, [w, h] = CUT[k];
  if (o.swing) { s.swing = o.swing; s.swingSide = s.p.face; }
  if (o.seats) seats(s, o.seats);
  const [ox, oy] = [(PADX + o.rows[0].length / 2) * T - w / 2, (UP + o.rows.length) * T - h - (k === 3 ? 4 : 18)];
  shot(c, s, k, (PADX + o.rows[0].length / 2) * T - w / 2, (UP + o.rows.length) * T - h - (k === 3 ? 4 : 18), w, h, o.light || (o.hour > 20.5 ? 1.5 : o.back ? 1.35 : o.room ? 1.12 : 1));
  // (a still cannot show a leap: the way it goes, in dots; o.way: points in tiles)
  if (o.way) { c.fillStyle = 'rgba(255, 255, 255, 0.9)'; for (let i = 1; i < o.way.length; i++) { const [ax, ay] = o.way[i - 1], [bx, by] = o.way[i], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) * 2)); for (let j = 0; j < n; j++) { c.beginPath(); c.arc(((PADX + ax + (bx - ax) * j / n + 0.5) * T - ox) * k, ((UP + ay + (by - ay) * j / n + 0.5) * T - oy) * k, 4, 0, 7); c.fill(); } } }
}
/** The others of a session, each beside the last. */
function seats(s, names) {
  s.names = names; s.me = 0;
  s.seats = names.map((n, i) => (i ? { p: { ...s.p, x: s.p.x + i * 34 * S }, inv: [{ k: ['', 'pick_iron', 'hammer_worn', 'pick_moon'][i], n: 1 }], sel: 0, equip: [], mine: { work: 0 }, pets: [], dead: 0, gone: 0 } : s));
}
const spec = (id) => { const o = SC[id] || (LIVES[id] ? lives(id) : E.PETS[id] ? pets(id) : E.FOLK[id] ? people(id) : null); return o && o.like ? { ...SC[o.like], ...o } : o; };
const draw = (o, label, now) => cv(528, 312, 'gw-scn', label, (c) => paint(c, o), now);
/** A scene by name: one of those above, a creature, a familiar, a person, or a place of the real world. */
export function scene(id, label, now) {
  if (PLACES[id]) return cv(844, 500, 'gw-scn', label, (c) => paintPlace(c, id), now);
  const o = spec(id); if (!o) throw new Error('no such scene: ' + id);
  return draw(o, label, now);
}
/** An item in use: a scene, or null for what is only carried. */
export function use(key, label, now) { const u = useOf(key); return !u ? null : typeof u === 'string' ? scene(u, label, now) : draw(u, label, now); }
/** An item as the pack shows it, large. */
export const item = (key, label, now) => cv(144, 144, 'gw-fl-item', label, (c) => drawIcon(c, key, 6, 6, 132), now);
/** The whole of the real world, a pixel a tile. */
export const map = (label, now) => cv(WORLD.W, WORLD.H, 'gw-dsmap', label, (c) => { const s = real(); s.p.x = s.world.spawn.x * TS; s.p.y = s.world.spawn.y * TS; makeMap(c.canvas).draw(s); }, now);
export const SCENES = Object.keys(SC), REAL = Object.keys(PLACES);
export { E, ITEMS };
