// poketactica_art.js — the drawings of the Poketactica wiki (poketactica.js, poketactica_fields.js). The game is 3D and has no
// flat pictures of its boards, so the wiki draws them, from the game's own data: a map from its rows, ground, Geo panels and
// foes; what a move covers from the engine's shapeTiles; a dungeon floor from the game's own floor generator.
// Everything here returns SVG text. A drawing with a Pokémon in it holds an <image>, so it goes INTO the page (an SVG used as
// an <img> cannot load other files).
import { shapeTiles, AIM_BY_DIR } from '../../poketactica/js/engine/grid.js';
import { THEMES } from '../../poketactica/js/themes.js';
import { SHAPES, turned } from '../../poketactica/js/td/maze.js';

const TYPE_COL = { Normal: '#9099a1', Fire: '#ff9c54', Water: '#4d90d5', Electric: '#d9b800', Grass: '#63bb5b', Ice: '#5fb9b0', Fighting: '#ce4069', Poison: '#ab6ac8', Ground: '#d97746', Flying: '#7f9bd6', Psychic: '#f97176', Bug: '#90c12c', Rock: '#a89f72', Ghost: '#5269ac', Dragon: '#0a6dc4', Dark: '#5a5366', Steel: '#5a8ea1', Fairy: '#ec8fe6' };
export const typeCol = (t) => TYPE_COL[t] || '#7a8c94';
export const GROUND = { grass: ['#6cb85a', 'Grass'], tallgrass: ['#3f8f47', 'Tall grass'], dirt: ['#b98a5a', 'Dirt'], stone: ['#9aa3a8', 'Stone'], sand: ['#e2cd8f', 'Sand'], snow: ['#e6eef4', 'Snow'], ice: ['#a5dcee', 'Ice'], water: ['#3f8fd6', 'Water'], lava: ['#e0622c', 'Lava'], wood: ['#b07b48', 'Wooden floor'] };
export const GEO = { red: ['#e0524a', 'Red'], blue: ['#3f8cf0', 'Blue'], purple: ['#9a5be0', 'Purple'], orange: ['#f0a040', 'Orange'], cyan: ['#40d0d8', 'Cyan'], yellow: ['#f4d23c', 'Yellow'], green: ['#4fae36', 'Green'], pink: ['#f07ab8', 'Pink'], white: ['#f2f2f2', 'White'] };
export const shade = (hex, k) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join('');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const svg = (w, h, inner, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.x || 0} ${o.y || 0} ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(o.alt || 'A drawing')}" class="gw-pt-svg ${o.cls || ''}">${inner}</svg>`;
const words = (x, y, s, size, fill = '#fff', extra = '') => `<text x="${x}" y="${y}" font-family="m6x11, monospace" font-weight="bold" font-size="${size}" text-anchor="middle" fill="${fill}" ${extra}>${esc(s)}</text>`;
const emoji = (x, y, s, size) => `<text x="${x}" y="${y}" font-size="${size}" text-anchor="middle" font-family="'Segoe UI Emoji','Apple Color Emoji','Noto Color Emoji',sans-serif">${esc(s)}</text>`;
/** A Pokémon standing with its feet at (cx, by). */
const mon = (src, cx, by, size, extra = '') => `<image href="${esc(src)}" x="${cx - size / 2}" y="${by - size}" width="${size}" height="${size}" style="image-rendering:pixelated" ${extra}/>`;

// ---------------------------------------------------------------- a board
const T = 48, PYR = (cx, y, col) => `<path d="M${cx} ${y}l13 24-13 9-13-9z" fill="${col}" stroke="#2b3a3f" stroke-width="2.500" stroke-linejoin="round"/><path d="M${cx} ${y}l13 24-13 9z" fill="#000" fill-opacity=".22"/>`;
const HOUSE = (cx, cy, col) => `<circle cx="${cx}" cy="${cy}" r="17" fill="${col}" stroke="#fff" stroke-width="4"/><path d="M${cx} ${cy - 10}l9 8v11h-18v-11z" fill="#fff"/>`;
const GATE = (cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="#5b3a86" stroke="#fff" stroke-width="4"/><path d="M${cx - 9} ${cy + 9}v-10a9 9 0 0 1 18 0v10h-5v-9a4 4 0 0 0-8 0v9z" fill="#fff"/>`;
const HEIGHT_STEP = 11;

/**
 * A map from above, each level of height raised a little.
 * M: { w, h, height: [n | null], ground: [name | null] | null, geo: [colour | null] | null, theme, symbols, base, bases } — what
 *    the game's buildMap gives. o: { foes: [{ x, y, src, boss }], gates: [[x, y]], bases: [[x, y]], paths: [[[x, y], …]],
 *    marks: [[x, y, colour]], numbers: false, crowd: the Pokémon's size, alt }
 */
export function mapSvg(M, o = {}) {
  const top = Math.max(0, ...M.height.map((n) => n || 0)), up = top > 6 ? 8 : HEIGHT_STEP, W = M.w * T, pad = top * up + ((o.foes || []).length ? 14 : 0), H = M.h * T + pad + 8;
  const theme = THEMES[M.theme] || THEMES.meadow, void0 = theme.sea ? '#2f78b8' : '#2b3a40';
  const yOf = (x, y) => pad + y * T - (M.height[y * M.w + x] || 0) * up, mid = ([x, y]) => [x * T + T / 2, yOf(x, y) + T / 2];
  const at = (list, x, y) => (list || []).find((s) => (Array.isArray(s) ? s[0] === x && s[1] === y : s.x === x && s.y === y));
  const bases = o.bases || (M.bases || (M.base ? [M.base] : [])).map((b) => (Array.isArray(b) ? b : [b.x, b.y]));
  let out = `<rect width="${W}" height="${H}" rx="8" fill="${void0}"/>`;
  for (let y = 0; y < M.h; y++) {
    for (let x = 0; x < M.w; x++) {
      const i = y * M.w + x, high = M.height[i];
      if (high == null) continue;
      const g = (M.ground && M.ground[i]) || theme.ground, col = GROUND[g][0], px = x * T, py = yOf(x, y), geo = M.geo && M.geo[i], mark = at(o.marks, x, y);
      out += `<rect x="${px}" y="${py + T}" width="${T}" height="${high * up + 7}" fill="${shade(col, 0.52)}"/><rect x="${px}" y="${py}" width="${T}" height="${T}" fill="${shade(col, Math.min(1.24, 0.9 + high * 0.06))}" stroke="${shade(col, 0.72)}" stroke-width="1.500"/>`;
      if (g === 'water') out += `<path d="M${px + 9} ${py + 19}q7.500 -7 15 0t15 0M${px + 9} ${py + 33}q7.500 -7 15 0t15 0" fill="none" stroke="#bfe3ff" stroke-width="3" stroke-linecap="round"/>`;
      if (g === 'lava') out += `<path d="M${px + 9} ${py + 19}q7.500 -7 15 0t15 0M${px + 9} ${py + 33}q7.500 -7 15 0t15 0" fill="none" stroke="#ffd166" stroke-width="3" stroke-linecap="round"/>`;
      if (g === 'tallgrass') out += `<path d="M${px + 9} ${py + 34}l5 -16 5 16M${px + 25} ${py + 34}l5 -16 5 16" fill="none" stroke="#256a33" stroke-width="3.500" stroke-linejoin="round"/>`;
      if (g === 'ice') out += `<path d="M${px + 10} ${py + 30}l14 -16M${px + 24} ${py + 34}l11 -13" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
      if (g === 'wood') out += `<path d="M${px} ${py + 16}h${T}M${px} ${py + 32}h${T}" stroke="#7d5330" stroke-width="2"/>`;
      if (geo) out += `<rect x="${px + 4}" y="${py + 4}" width="${T - 8}" height="${T - 8}" rx="6" fill="${GEO[geo][0]}" fill-opacity=".72"/>`;
      if (mark) out += `<rect x="${px + 3}" y="${py + 3}" width="${T - 6}" height="${T - 6}" rx="6" fill="${mark[2]}" fill-opacity=".55" stroke="${mark[2]}" stroke-width="3"/>`;
      if (high && o.numbers !== false && !at(bases, x, y) && !at(M.symbols, x, y)) out += words(px + T - 9, py + 15, high, 14, '#1d3322', 'fill-opacity=".7"');
    }
  }
  const COLS = ['#ffd23c', '#ff9d4d', '#7cd0ff'];
  (o.paths || []).forEach((p, i) => {
    const pts = p.map((c) => mid(c).join(' ')).join('L');
    out += `<path d="M${pts}" fill="none" stroke="#5a3b12" stroke-opacity=".55" stroke-width="20" stroke-linejoin="round" stroke-linecap="round"/><path d="M${pts}" fill="none" stroke="${COLS[i % 3]}" stroke-width="7" stroke-dasharray="13 10" stroke-linejoin="round" stroke-linecap="round"/>`;
  });
  for (const s of M.symbols || []) { const [cx, cy] = mid([s.x, s.y]); out += PYR(cx, cy - 20, s.color === 'clear' ? '#eeeeee' : GEO[s.color][0]); }
  // (on a big board the base and the gates are drawn bigger, so that they can be seen on a small picture)
  const k = Math.max(1, M.w / 13), sign = (c, draw) => { const [cx, cy] = mid(c), r = 20 * k; return `<g transform="translate(${Math.max(r, Math.min(W - r, cx))} ${Math.max(r, Math.min(H - r, cy))}) scale(${k.toFixed(2)})">${draw}</g>`; };
  bases.forEach((b, i) => { out += sign(b, HOUSE(0, 0, o.many && i ? '#e07b2f' : '#2f7fe0')); });
  for (const g of o.gates || []) out += sign(g, GATE(0, 0));
  const size = o.crowd || 62;
  for (const f of (o.foes || []).slice().sort((a, b) => a.y - b.y)) {
    const [cx, cy] = mid([f.x, f.y]);
    out += `<ellipse cx="${cx}" cy="${cy + 14}" rx="${f.boss ? 21 : 17}" ry="7" fill="${f.friend ? '#2f7fe0' : f.boss ? '#ffce3c' : '#e04b4b'}" fill-opacity=".85" stroke="#2b1b1b" stroke-opacity=".5" stroke-width="1.500"/>` + mon(f.src, cx, cy + 20, f.boss ? size * 1.25 : size);
  }
  return svg(W, H, out, { alt: o.alt || M.name, cls: 'gw-pt-map' });
}
/** A board made of rows of letters, for a small example: rows of heights, ground names by letter. */
const LET = { g: 'grass', t: 'tallgrass', d: 'dirt', s: 'stone', a: 'sand', n: 'snow', i: 'ice', w: 'water', l: 'lava', f: 'wood' };
export function patch(rows, o = {}) {
  const h = rows.length, w = rows[0].length, cells = [...rows.join('')];
  return { name: o.name || 'An example', w, h, height: cells.map((c) => (c === '#' ? null : Number(c) || 0)), ground: o.ground ? [...o.ground.join('')].map((c) => LET[c] || null) : null, geo: o.geo ? o.geo.flat().map((c) => c || null) : null, theme: o.theme || 'meadow', symbols: o.symbols || [], bases: o.bases || [] };
}

// ---------------------------------------------------------------- what a move or an ability covers
const FLAT = (n) => ({ w: n, h: n, height: new Array(n * n).fill(0) });
/**
 * The tiles a shape covers, the user in blue; the paler tiles are where it can be aimed.
 * s: a move's { s, n, r } (or an ability's { s: 'zone' | 'pull', n }); col: the colour of what is hit.
 */
export function areaSvg(s, col, o = {}) {
  const N = 23, c = 11, map = FLAT(N), dir = AIM_BY_DIR.has(s.s), kind = s.s === 'zone' || s.s === 'pull' ? 'burst' : s.s, [near, far] = s.r || [1, 1];
  const aimed = ['one', 'swap', 'leap', 'cross', 'dia', 'trap', 'paint'].includes(kind), goal = aimed && far > 0 && !o.own ? [c + far, c] : [c, c];
  const S = { ...s, s: kind }, hit = kind === 'map' ? null : new Set(shapeTiles(map, S, c, c, dir ? c + 1 : goal[0], c).map(([x, y]) => x + ',' + y));
  const reach = new Set();
  if (aimed && !o.own) for (let x = 0; x < N; x++) for (let y = 0; y < N; y++) { const d = Math.abs(x - c) + Math.abs(y - c); if (d >= near && d <= far) reach.add(x + ',' + y); }
  let box = [c, c, c, c];
  for (const k of [...(hit || []), ...reach]) { const [x, y] = k.split(',').map(Number); box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x), Math.max(box[3], y)]; }
  if (kind === 'map') box = [c - 3, c - 3, c + 3, c + 3];
  // (square, one tile of ground round it, never smaller than five tiles)
  let side = Math.max(5, box[2] - box[0] + 3, box[3] - box[1] + 3);
  const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2, x0 = Math.floor(cx - (side - 1) / 2), y0 = Math.floor(cy - (side - 1) / 2), t = 20;
  let out = '';
  for (let y = y0; y < y0 + side; y++) for (let x = x0; x < x0 + side; x++) {
    const k = x + ',' + y, on = hit ? hit.has(k) : true, px = (x - x0) * t, py = (y - y0) * t;
    out += `<rect x="${px + 0.75}" y="${py + 0.75}" width="${t - 1.5}" height="${t - 1.5}" rx="3" fill="${on ? col : reach.has(k) ? '#cfe3bf' : '#83ad72'}"${on ? ' stroke="#fff" stroke-width="1.500"' : ''}/>`;
  }
  const u = [(c - x0) * t + t / 2, (c - y0) * t + t / 2], g = [(goal[0] - x0) * t + t / 2, (goal[1] - y0) * t + t / 2];
  if (['leap', 'swap', 'dash'].includes(kind)) {
    const e = kind === 'dash' ? [u[0] + (s.n || 1) * t, u[1]] : g;
    out += `<path d="M${u[0] + 7} ${u[1]}${kind === 'dash' ? `H${e[0] - 4}` : `Q${(u[0] + e[0]) / 2} ${u[1] - 22} ${e[0] - 3} ${e[1] - 5}`}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M${e[0] - 8} ${e[1] - (kind === 'dash' ? 6 : 11)}l9 ${kind === 'dash' ? 6 : 7}-10 5z" fill="#fff"/>`;
    if (kind === 'swap') out += `<path d="M${u[0] - 1} ${u[1] + 11}l-3-9 9 2z" fill="#fff"/>`;
  }
  out += `<circle cx="${u[0]}" cy="${u[1]}" r="7" fill="#2f7fe0" stroke="#fff" stroke-width="2.500"/>`;
  if (aimed && far > 0 && !o.own && !['leap'].includes(kind)) out += `<circle cx="${g[0]}" cy="${g[1]}" r="6.500" fill="#e04b4b" stroke="#fff" stroke-width="2.500"/>`;
  return svg(side * t, side * t, out, { alt: o.alt || 'The tiles it covers', cls: 'gw-pt-area' });
}

// ---------------------------------------------------------------- block cards (Maze Builder)
const BONUS_COL = { tall: '#7a6590', water: '#2f86c9', lava: '#d9532b', grass: '#3d8f3a', ice: '#3aa9c4', red: '#d0383f', blue: '#3257c9', purple: '#8a44c2', beacon: '#b8862b', mud: '#6b4a2c', caltrops: '#4d5661', bastion: '#8c6b3a', tidepool: '#1f7fb5', dynamo: '#c79a12', trellis: '#2f8a4a', dragonspire: '#6a48c9', ninjaperch: '#4b3b66', mindspire: '#c2489a', warp: '#6a4fd0' };
/** (the game's own sign for each kind of block: tdmode.js BONUS_ICON) */
export const BONUS_ICON = { tall: '⬆️', water: '💧', lava: '🔥', grass: '🌿', ice: '❄️', red: '⚔️', blue: '✨', purple: '🎯', beacon: '🔆', mud: '🟫', caltrops: '📌', bastion: '🏰', tidepool: '🌊', dynamo: '⚡', trellis: '🌱', dragonspire: '🐉', ninjaperch: '🥷', mindspire: '🔮', warp: '🌀' };
export const SHAPE_NAME = { one: '1 tile', two: '2 in a line', three: '3 in a line', corner: 'Corner', I: 'I', O: 'O', T: 'T', L: 'L', J: 'J', S: 'S', Z: 'Z' };
/** A block card: its shape as blocks, and what it is made of. */
export function blockSvg(shape, bonus, o = {}) {
  const cells = turned(shape, o.turns || 0), col = bonus ? BONUS_COL[bonus] : '#8f9aa1', w = Math.max(...cells.map((c) => c[0])) + 1, h = Math.max(...cells.map((c) => c[1])) + 1;
  const flat = ['mud', 'caltrops', 'warp'].includes(bonus), size = Math.min(26, 104 / Math.max(w, h)), lift = flat ? 3 : size * 0.42, x0 = 66 - (w * size) / 2, y0 = 74 - (h * size + lift) / 2 + (bonus ? 6 : 0);
  let out = `<rect x="2" y="2" width="128" height="156" rx="11" fill="#f4f1e6" stroke="${col}" stroke-width="4"/><path d="M4 128h124v19a9 9 0 0 1-9 9H13a9 9 0 0 1-9-9z" fill="${col}"/>`;
  for (const [x, y] of cells.slice().sort((a, b) => a[1] - b[1])) out += `<rect x="${x0 + x * size}" y="${y0 + y * size + size - 1}" width="${size}" height="${lift + 1}" fill="${shade(col, 0.6)}"/><rect x="${x0 + x * size}" y="${y0 + y * size}" width="${size}" height="${size}" fill="${shade(col, 1.18)}" stroke="${shade(col, 0.7)}" stroke-width="2"/>`;
  if (bonus && BONUS_ICON[bonus]) out += emoji(21, 29, BONUS_ICON[bonus], 20);
  return svg(132, 160, out + words(66, 148, o.name || SHAPE_NAME[shape], (o.name || '').length > 11 ? 16 : 19), { alt: (o.name ? o.name + ', ' : '') + SHAPE_NAME[shape], cls: 'gw-pt-card' });
}
export const SHAPE_IDS = Object.keys(SHAPES);

// ---------------------------------------------------------------- small scenes
/** A figurine on one tile. o: { src, ground, geo, badge: [text, colour], icon: an emoji over it, symbol: colour, tint, second: src, arrow } */
export function scene(o) {
  const g = GROUND[o.ground || 'grass'][0], W = 230, H = 150, back = o.sky || '#35505a';
  let out = `<rect width="${W}" height="${H}" rx="8" fill="${back}"/>`;
  const tile = (x, geo) => `<path d="M${x} 82h92l14 46h-120z" fill="${geo ? GEO[geo][0] : shade(g, 1.02)}" stroke="${shade(g, 0.6)}" stroke-width="2"/><path d="M${x - 14} 128h120v11h-120z" fill="${shade(geo ? GEO[geo][0] : g, 0.55)}"/>`;
  const two = o.second || o.symbol;
  out += tile(two ? 18 : 69, o.geo) + (two ? tile(122, o.geo) : '');
  const cx = two ? 64 : 115;
  if (o.src) out += mon(o.src, cx, 122, 92, o.fade ? 'opacity=".55"' : '');
  if (o.second) out += mon(o.second, 168, 122, o.secondSize || 92);
  if (o.symbol) out += `<g transform="translate(168 62) scale(1.500)">${PYR(0, 0, o.symbol === 'clear' ? '#eeeeee' : GEO[o.symbol][0])}</g>`;
  if (o.badge) out += `<rect x="${cx - 40}" y="6" width="80" height="22" rx="7" fill="${o.badge[1] || '#fe5f55'}" stroke="#1c2a30" stroke-width="2"/>` + words(cx, 23, o.badge[0], 17);
  if (o.icon) out += emoji(o.badge ? cx + 54 : two ? 115 : cx + 58, 52, o.icon, 30);
  if (o.tint) out += `<rect width="${W}" height="${H}" rx="8" fill="${o.tint}" fill-opacity=".28"/>`;
  return svg(W, H, out + (o.over || ''), { alt: o.alt || 'A figurine on a tile' });
}
/** A sign on a disc: a rule, a reward, a passive. */
export const signSvg = (icon, col, o = {}) => svg(120, 120, `<circle cx="60" cy="60" r="54" fill="${col}" stroke="#1c2a30" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="#fff" fill-opacity=".16"/>${/^[\x20-\x7e]+$/.test(icon) ? words(60, 74, icon, icon.length > 3 ? 28 : 40) : emoji(60, 79, icon, 52)}` + (o.tag ? `<rect x="24" y="90" width="72" height="24" rx="8" fill="#1c2a30"/>${words(60, 108, o.tag, 17, '#ffce3c')}` : ''), { alt: o.alt || 'A sign' });

/** An enemy of Tower Defense on the road. kind: a trait or a boss trick. */
export function roadSvg(src, kind, alt) {
  let out = '<rect width="230" height="150" rx="8" fill="#6cb85a"/><path d="M0 74h230v58h-230z" fill="#b98a5a" stroke="#8c6238" stroke-width="3"/><path d="M8 103h214" stroke="#ffd23c" stroke-width="5" stroke-dasharray="13 10"/>';
  const small = (x, y, s = 58) => mon(src, x, y, s);
  if (kind === 'runner') out += '<path d="M12 66h50M4 82h54M16 98h44" stroke="#fff" stroke-width="5" stroke-linecap="round"/>' + small(126, 122, 92);
  else if (kind === 'splitter') out += small(62, 122, 92) + '<path d="M112 90h28m-9-9l11 9-11 9" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>' + small(168, 100) + small(200, 132);
  else if (kind === 'shield' || kind === 'armour') out += small(115, 122, 92) + '<ellipse cx="115" cy="80" rx="58" ry="55" fill="#7cd0ff" fill-opacity=".25" stroke="#d9f3ff" stroke-width="5"/>' + emoji(186, 46, '🛡️', 32);
  else if (kind === 'healer') out += small(76, 122, 92) + small(172, 118) + '<path d="M122 54h10v-10h10v10h10v10h-10v10h-10v-10h-10z" fill="#4be07a" stroke="#fff" stroke-width="3"/>';
  else if (kind === 'rally') out += small(82, 124, 104) + small(166, 104) + small(200, 130) + emoji(140, 44, '📣', 32);
  else if (kind === 'call') out += small(70, 124, 104) + mon(src, 158, 108, 54, 'opacity=".6"') + mon(src, 198, 128, 54, 'opacity=".6"') + '<path d="M118 62q12 14 0 28M130 54q20 22 0 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>';
  else out += small(115, 122, 92);
  return svg(230, 150, out, { alt });
}

// ---------------------------------------------------------------- Mystery Maze
const FLOOR_COL = { forest: ['#2f5d35', '#8fc275'], cave: ['#4a3b30', '#c2a07b'], islands: ['#2b6a86', '#e2cd8f'], volcano: ['#3b2a2a', '#c98d6d'], snow: ['#5d7f96', '#e9f1f6'], ruins: ['#454b52', '#b3b9b2'], tower: ['#5c3a26', '#cf9f6c'], spire: ['#33304a', '#a9a6bf'], meadow: ['#3c7038', '#a9d58a'] };
const MARK = { '>': ['#ffce3c', '▼'], i: ['#2f7fe0', ''], b: ['#2f7fe0', ''], e: ['#e04b4b', ''], '^': ['#c070ff', ''], '@': ['#ffffff', ''] };
export const MAZE_KEY = [['#ffffff', 'Where you start'], ['#ffce3c', 'The stairs'], ['#e04b4b', 'Wild Pokémon'], ['#2f7fe0', 'An item'], ['#c070ff', 'A trap (hidden)'], ['#e6b8ff', 'A shop’s carpet'], ['#f2a0a0', 'A monster house']];
/** One floor, drawn from the game's floorText (32 lines of 56 letters). */
export function floorSvg(text, theme, o = {}) {
  const [wall, floor] = FLOOR_COL[theme] || FLOOR_COL.cave, rows = text.split('\n').filter(Boolean), t = 8, W = rows[0].length * t, H = rows.length * t;
  const liquid = theme === 'volcano' ? '#e0622c' : '#3f8fd6', FILL = { '~': liquid, $: '#e6b8ff', m: '#f2a0a0', ',': shade(floor, 0.84) };
  let out = `<rect width="${W}" height="${H}" rx="6" fill="${wall}"/>`, tops = '';
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length;) {
      const c = row[x];
      if (c === '#') { x++; continue; }
      const f = FILL[c] || floor;
      let n = 1;
      while (row[x + n] && row[x + n] !== '#' && (FILL[row[x + n]] || floor) === f) n++;
      out += `<rect x="${x * t}" y="${y * t}" width="${n * t}" height="${t + 0.4}" fill="${f}"/>`;
      for (let i = x; i < x + n; i++) if (MARK[row[i]]) tops += row[i] === '>' ? `<path d="M${i * t - 3} ${y * t - 3}h14v14h-14z" fill="#ffce3c" stroke="#1c2a30" stroke-width="2"/><path d="M${i * t} ${y * t + 1}h8l-4 7z" fill="#1c2a30"/>` : `<circle cx="${i * t + 4}" cy="${y * t + 4}" r="${row[i] === '@' ? 6 : 4.2}" fill="${MARK[row[i]][0]}" stroke="#1c2a30" stroke-width="1.500"/>`;
      x += n;
    }
  });
  return svg(W, H, out + tops, { alt: o.alt || 'A floor of the dungeon', cls: 'gw-pt-map' });
}
/** A trap on its tile. */
const TRAP_ICON = { mud: '💧', sticky: '🍯', grimy: '🦠', summon: '📣', pitfall: '🕳️', warp: '🌀', gust: '💨', spin: '💫', slumber: '💤', slow: '🐌', seal: '🔒', poison: '☠️', selfdestruct: '💣', explosion: '💥', ppzero: '0', chestnut: '🌰', spike: '📌', wonder: '✨', pokemon: '❗' };
export function trapSvg(id, alt) {
  const tile = (x, y) => `<rect x="${x}" y="${y}" width="44" height="44" fill="${(x + y) % 88 ? '#c2a07b' : '#b8956f'}"/>`;
  let out = '';
  for (let y = 0; y < 3; y++) for (let x = 0; x < 3; x++) out += tile(x * 44, y * 44);
  const col = id === 'wonder' ? '#4fae8a' : '#c070ff', ic = TRAP_ICON[id] || '✖️';
  out += `<rect x="30" y="30" width="72" height="72" rx="10" fill="${shade(col, 0.5)}" stroke="${col}" stroke-width="5"/>` + (/^\w$/.test(ic) ? words(66, 82, ic, 46) : emoji(66, 83, ic, 44));
  return svg(132, 132, out, { alt });
}
export const TRAP_IDS = Object.keys(TRAP_ICON);
