// geekchess_foes.js — the boards on the pages of Geek Chess's bosses and fights (./geekchess.js): each is a match the game's
// engine set up for that boss, drawn by the game (./geekchess_art.js), with what the boss DOES marked on it.
import * as E from '/geekchess/js/engine.js';
import { RULESETS, firstMatch } from '/geekchess/js/content/rulesets.js';
import { BOSSES } from '/geekchess/js/content/bosses.js';
import { ITEMS } from '/geekchess/js/content/items.js';
import { BOSSES_R, FAMILIES } from '/geekchess/js/content/rfights.js';
import { LORDS, FINALS } from '/geekchess/js/content/usurp.js';
import { newRun, army, RUN } from '/geekchess/js/run.js';
import { formation, GRUN } from '/geekchess/js/grun.js';
import { board, match, paint, LOOK, KIND_COL } from './geekchess_art.js';

const RED = '#ff6452', GREEN = '#5efd65', at8 = (f) => (f.charCodeAt(0) - 97) + (+f[1] - 1) * 8;
const side = (list, s) => list.map(([type, sq, mods]) => ({ type, side: s, x: at8(sq) % 8, y: Math.floor(at8(sq) / 8), mods: mods || {} }));
const say = (c, text, x, y, size, col) => { c.font = `${size}px m6x11, monospace`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size / 5; c.strokeStyle = '#14181c'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); };
const ofSide = (st, s) => Object.values(st.pieces).filter((p) => p.side === s);
/** A big sign over a piece: what the picture is about. */
const sign = (c, at, sq, text, col) => { const [x, y, s] = at(sq); say(c, text, x, y - s * 0.42, s * 0.95, col); };
const cross = (c, at, sq) => { const [x, y, s] = at(sq), r = s * 0.34, m = y - s * 0.42; for (const [w, k] of [[s * 0.24, '#14181c'], [s * 0.13, RED]]) { c.strokeStyle = k; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, m - r); c.lineTo(x + r, m + r); c.moveTo(x + r, m - r); c.lineTo(x - r, m + r); c.stroke(); } };

// ---------------------------------------------------------------- Passant-like: the boss of a stage
function passant(key, i, o) {
  const run = newRun({ seed: 7 + i }), B = BOSSES[i], st = 1 + (i % 4);
  run.stage = st; run.round = 3;
  const mine = side([['K', 'e1'], ['R', 'a1'], ['N', 'b1'], ['B', 'c1'], ['Q', 'd1'], ['B', 'f1'], ['N', 'g1'], ['P', 'b2'], ['P', 'c2'], ['P', 'd2'], ['P', 'e2'], ['P', 'f2'], ['P', 'g2']], 0);
  const state = match('passant', [...mine, ...army(run, RUN.BOSS[st - 1], 'boss', B).map((p) => ({ ...p, side: 1 }))], { items: [[], [key]] });
  const show = { twincrowns: ['K', 'K'], dragon: ['dragonking'], bloodline: ['vampire'], stampede: ['buffalo'] }[key];
  return board(state, { ...o, theme: LOOK.passant, extra: (c, g, at) => {
    if (show) for (const p of ofSide(state, 1)) if (show.includes(p.type)) ring(c, g, p.sq);
    if (key === 'shattered') { paint.arrow(c, at, at8('d1'), at8('d6'), RED); paint.mark(c, 'u', ...at(at8('d1'))); }
  } });
}
const ring = (c, g, sq, col = '#ffe08a') => { const x = sq % g.w, y = (sq - x) / g.w; c.strokeStyle = col; c.lineWidth = g.tile * 0.08; c.strokeRect(g.x0 + x * g.tile + g.tile * 0.06, g.y0 + (g.h - 1 - y) * g.rowH + g.tile * 0.05, g.tile * 0.88, g.rowH - g.tile * 0.1); };

// ---------------------------------------------------------------- Gambonanza-like: the fifth game of a stage
function gambit(key, i, o) {
  const run = newRun({ seed: 3 + i, mode: 'gambit' }), stage = key === 'hexer' || key === 'masquerade' ? 1 : 2;
  run.stage = stage; run.game = GRUN.GAMES; run.boss = key;
  const [w, h] = GRUN.SIZES[stage - 1], mine = [['gk', 1, 0], ['R', 3, 0], ['gp', 1, 1], ['B', 2, 1], ['N', 4, 1]];
  const hooks = Object.keys(ITEMS[key]).some((k) => typeof ITEMS[key][k] === 'function');
  const state = match({ ...RULESETS.gambit, id: 'gambit', w, h }, [...mine.map(([type, x, y]) => ({ type, side: 0, x, y })), ...formation(run).map((p) => ({ ...p, side: 1 }))], { items: [[], hooks ? [key] : []], vars: [{ gold: 0, waits: 0 }, {}], reserve: [[], []] });
  return board(state, { ...o, theme: LOOK.gambit, extra: (c, g, at) => {
    const foes = ofSide(state, 1), own = ofSide(state, 0);
    if (key === 'masquerade') { for (let sq = 0; sq < w * h; sq++) if (!E.isDark(state, sq) && !state.board[sq]) paint.wash(c, g, sq, 'rgba(255,80,120,.42)'); const v = foes.find((p) => !E.isDark(state, p.sq)); if (v) { paint.arrow(c, at, own.find((p) => p.type === 'R').sq, v.sq, RED); } }
    if (key === 'fandancer') for (const p of foes) fan(c, ...at(p.sq));
    if (key === 'glitch') for (const p of own) sign(c, at, p.sq, '?', '#7ee0ff');
    if (key === 'jailer') lock(c, g.x0 + g.tile * g.w / 2, g.y0 + g.rowH * (h / 2), g.tile * 1.1);
    if (key === 'devourer') { const f = foes[0], v = own.find((p) => p.type === 'B'); paint.arrow(c, at, f.sq, v.sq, RED); cross(c, at, own.find((p) => p.type === 'gp').sq); }
  } });
}
function fan(c, x, y, s) { const cy = y - s * 0.05; for (let i = 0; i < 7; i++) { c.fillStyle = i % 2 ? '#ff9fb6' : '#e2506f'; c.strokeStyle = '#14181c'; c.lineWidth = s * 0.03; c.beginPath(); c.moveTo(x, cy); c.arc(x, cy, s * 0.72, Math.PI * (1.08 + i * 0.12), Math.PI * (1.2 + i * 0.12)); c.closePath(); c.fill(); c.stroke(); } }
function lock(c, x, y, s) { c.strokeStyle = '#14181c'; c.lineWidth = s * 0.26; c.beginPath(); c.arc(x, y - s * 0.12, s * 0.3, Math.PI, 0); c.stroke(); c.strokeStyle = '#dfe6ea'; c.lineWidth = s * 0.14; c.beginPath(); c.arc(x, y - s * 0.12, s * 0.3, Math.PI, 0); c.stroke(); c.fillStyle = '#14181c'; c.fillRect(x - s * 0.5, y - s * 0.16, s, s * 0.76); c.fillStyle = '#f2c94c'; c.fillRect(x - s * 0.44, y - s * 0.1, s * 0.88, s * 0.64); c.fillStyle = '#14181c'; c.beginPath(); c.arc(x, y + s * 0.14, s * 0.1, 0, 7); c.fill(); c.fillRect(x - s * 0.04, y + s * 0.14, s * 0.08, s * 0.24); }

// ---------------------------------------------------------------- Rookery-like: the ten bosses and the fights
const MINE = [['K', 'e1'], ['Q', 'd3'], ['R', 'a1'], ['N', 'g2'], ['B', 'c1'], ['P', 'b2'], ['P', 'c2'], ['P', 'd2'], ['P', 'e2'], ['P', 'f2']];
const THEIRS = [['K', 'e8'], ['R', 'a8'], ['N', 'b8'], ['B', 'f8'], ['Q', 'd7'], ['P', 'd6'], ['P', 'e7'], ['P', 'f7'], ['P', 'b6']];
const rookBoard = (rules, mine, theirs, extra, o, more) => {
  const state = match({ ...RULESETS.rook, id: 'rook', ...rules }, [...side(mine, 0), ...side(theirs, 1)], more);
  if (extra && extra.state) extra.state(state);
  return board(state, { ...o, theme: LOOK.rook, extra: extra && extra.draw ? (c, g, at) => extra.draw(c, g, at, state) : null });
};
const go = (list, col = RED) => (c, g, at) => { for (const [a, b] of list) paint.arrow(c, at, at8(a), at8(b), col); };
const ROOK = {
  octo: { draw: go([['a8', 'a4'], ['b8', 'c6'], ['f8', 'h6'], ['d7', 'g4'], ['d6', 'd5']]) },
  gremlin: { draw: go([['d7', 'g4'], ['g4', 'g2']]) },
  abductor: { draw: (c, g, at) => { const [x, y, s] = at(at8('d3')), t = g.y0; const l = c.createLinearGradient(0, t, 0, y); l.addColorStop(0, 'rgba(140,255,170,.75)'); l.addColorStop(1, 'rgba(140,255,170,.25)'); c.fillStyle = l; c.beginPath(); c.moveTo(x - s * 0.3, t + s * 0.4); c.lineTo(x + s * 0.3, t + s * 0.4); c.lineTo(x + s * 0.7, y); c.lineTo(x - s * 0.7, y); c.fill(); c.fillStyle = '#14181c'; c.beginPath(); c.ellipse(x, t + s * 0.4, s * 0.98, s * 0.33, 0, 0, 7); c.fill(); c.fillStyle = '#c3cbd3'; c.beginPath(); c.ellipse(x, t + s * 0.38, s * 0.9, s * 0.25, 0, 0, 7); c.fill(); c.fillStyle = '#7ee0ff'; c.beginPath(); c.arc(x, t + s * 0.3, s * 0.38, Math.PI, 0); c.fill(); } },
  ratking: { state: (s) => { s.pieces[s.board[at8('d3')]].mods.infected = 4; }, draw: (c, g, at) => { sign(c, at, at8('d3'), '4', '#b6ff6a'); for (const q of ['c2', 'd2', 'e2']) ring(c, g, at8(q), '#8fd13f'); } },
  quack: { more: { terrain: { [at8('d4')]: { k: 'duck' } } }, draw: go([['d4', 'f4']], '#f4d03f') },
  tidecaller: { draw: (c, g, at) => { for (let sq = 0; sq < 16; sq++) paint.wash(c, g, sq, 'rgba(48,130,220,.55)'); } },
  copycat: { state: (s) => { s.vars[1].lastTo = at8('d6'); }, draw: (c, g, at, s) => { for (let sq = 0; sq < 64; sq++) if (!s.board[sq] && E.isDark(s, sq) === E.isDark(s, at8('d6'))) paint.wash(c, g, sq, 'rgba(255,224,60,.4)'); ring(c, g, at8('d6'), RED); } },
  sensei: { draw: (c, g) => { const x = g.x0 + g.tile * 4; c.fillStyle = '#14181c'; c.fillRect(x - g.tile * 0.12, g.y0 - g.tile * 0.1, g.tile * 0.24, g.rowH * 8 + g.tile * 0.2); c.fillStyle = RED; c.fillRect(x - g.tile * 0.06, g.y0 - g.tile * 0.06, g.tile * 0.12, g.rowH * 8 + g.tile * 0.12); } },
  wyrm: { draw: (c, g, at, s) => { const near = new Set(); for (const p of ofSide(s, 0)) for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const a = p.sq % 8 + x, b = Math.floor(p.sq / 8) + y; if (a >= 0 && a < 8 && b >= 0 && b < 8 && !s.board[b * 8 + a]) near.add(b * 8 + a); } for (const sq of near) paint.wash(c, g, sq, 'rgba(94,253,101,.34)'); } },
  sporequeen: { state: (s) => { s.spawns = [{ sq: at8('g5'), type: 'N', side: 1, at: 3 }, { sq: at8('b4'), type: 'R', side: 1, at: 3 }]; }, draw: (c, g, at) => { sign(c, at, at8('g5'), '+', '#e0a0ff'); sign(c, at, at8('b4'), '+', '#e0a0ff'); } },
};
export function rookBoss(key, o) { const R = ROOK[key], B = BOSSES_R[key], rules = { ...B.rules }; if (B.every && rules.boss) rules.boss = { ...rules.boss, every: B.every[0] }; return rookBoard(rules, MINE, THEIRS, R, o, R.more); }
const SMALL = [['K', 'e8'], ['R', 'c8'], ['N', 'g8'], ['P', 'd7'], ['P', 'e7'], ['P', 'f7']], F_MINE = [['K', 'e1'], ['Q', 'd1'], ['R', 'a1'], ['N', 'b1'], ['B', 'f1'], ['P', 'b2'], ['P', 'c2'], ['P', 'e2'], ['P', 'f2'], ['P', 'g2']];
const FIGHT = {
  skirmish: { draw: go([['d1', 'd5']], GREEN) }, skirmish2: { theirs: [['K', 'g8'], ['Q', 'd8'], ['B', 'c8'], ['N', 'b8'], ['P', 'f7'], ['P', 'g7'], ['P', 'h7']], draw: go([['f1', 'b5']], GREEN) },
  rink: { mine: [['K', 'e1'], ['Q', 'd4'], ['R', 'a1'], ['N', 'c3'], ['B', 'f1'], ['P', 'b2'], ['P', 'c2'], ['P', 'e4'], ['P', 'f2']], more: { terrain: { [at8('e2')]: { k: 'water' }, [at8('d1')]: { k: 'water' }, [at8('b1')]: { k: 'water' }, [at8('g8')]: { k: 'water' } } }, theirs: [['K', 'e8'], ['R', 'c8'], ['N', 'f6'], ['P', 'd7'], ['P', 'e7'], ['P', 'f7']], draw: go([['e2', 'e4'], ['d1', 'd4'], ['g8', 'f6']], '#bfe8ff') },
  hallmonitor: { draw: (c, g, at) => { sign(c, at, at8('c4'), '+', '#5efd65'); cross(c, at, at8('c4')); sign(c, at, at8('f4'), '+', '#5efd65'); cross(c, at, at8('f4')); } },
  witch: { draw: (c, g, at) => { go([['b1', 'c3']], GREEN)(c, g, at); go([['c3', 'd5']])(c, g, at); cross(c, at, at8('d5')); } },
  trend: { draw: (c, g, at) => { go([['b1', 'c3']], GREEN)(c, g, at); cross(c, at, at8('g8')); } },
  stampede: { theirs: [['N', 'b8'], ['N', 'd8'], ['N', 'f8'], ['N', 'g7'], ['N', 'c7'], ['N', 'e7']] },
  snakepit: { draw: (c, g, at) => { ring(c, g, at8('e1'), RED); cross(c, at, at8('d2')); } },
  spores: { state: (s) => { s.spawns = [{ sq: at8('c5'), type: 'N', side: 1, at: 5 }]; }, draw: (c, g, at) => sign(c, at, at8('c5'), '+', '#e0a0ff') },
  spores2: { state: (s) => { s.spawns = [{ sq: at8('c5'), type: 'N', side: 1, at: 4 }, { sq: at8('g4'), type: 'B', side: 1, at: 4 }]; }, draw: (c, g, at) => { sign(c, at, at8('c5'), '+', '#e0a0ff'); sign(c, at, at8('g4'), '+', '#e0a0ff'); } },
  brawl: { theirs: [['K', 'e5'], ['R', 'c5'], ['N', 'g5'], ['P', 'd4'], ['P', 'e4'], ['P', 'f4']] },
};
export function fight(key, o) {
  const F = FAMILIES[key], X = FIGHT[key] || {}, terrain = { ...((X.more || {}).terrain || {}) }, mine = X.mine || F_MINE;
  for (const [x, y] of F.ducks || []) terrain[y * 8 + x] = { k: 'duck' };
  const ban = F.ban && ((c, g, at, s) => { for (const p of ofSide(s, 0)) if (p.type === F.ban) cross(c, at, p.sq); });
  const goals = F.herd ? [{ k: 'extinct', type: 'N', side: 1 }, { k: 'royalCaptured' }] : [{ k: 'royalCaptured' }];
  return rookBoard({ ...(F.rules || {}), goals, drops: F.noDrops ? null : RULESETS.rook.drops }, mine, X.theirs || SMALL, { state: X.state, draw: ban || X.draw }, o, { terrain });
}

// ---------------------------------------------------------------- Usurper-like: the Rulers
const ELITES = { realm: ['u_knight', 'u_rook', 'u_pawn'], clan: ['u_crystal', 'u_garnet', 'u_pebble'], arsenal: ['u_bowman', 'u_mortar', 'u_conscript'], dynasty: ['u_mason', 'u_seer', 'u_laborer'] };
export function lord(key, o) {
  const B = LORDS[key] || FINALS[key], king = B.ruler || 'K', T = B.tiles || {}, k = B.boss && B.boss.k;
  const foes = [...(B.twins ? [['K', 'd8'], ['K', 'f8']] : [[king, 'e8']]), ...(B.hound ? [['r_hound', 'e6', { untouchable: 1 }]] : [])], own = [['K', 'e1'], ['u_knight', 'd2'], ['u_rook', 'f2'], ['u_pawn', 'e2']];
  if (key === 'horde') foes.push(['u_pebble', 'c6'], ['u_shell', 'e6'], ['u_crystal', 'f7'], ['u_garnet', 'g8']);
  else if (B.mixed) foes.push(['u_bowman', 'd7'], ['u_seer', 'f7'], ['u_garnet', 'e7']);
  else if (k === 'tyrant') foes.push(['u_knight', 'c8'], ['u_rook', 'f8']);
  else if (!B.hound) foes.push(['u_pebble', 'c7']);
  const state = match({ ...RULESETS.usurp, id: 'usurp', buy: 0, goals: [] }, [...side(own, 0), ...side(foes, 1)]);
  const moveRuler = B.ruler && E.newMatch({ rules: { ...RULESETS.usurp, id: 'usurp', buy: 0, goals: [] }, setup: side([[king, 'e8']], 1), first: 1 });
  return board(state, { ...o, theme: LOOK.usurp, extra: (c, g, at) => {
    if (moveRuler) for (const a of E.pseudoActions(moveRuler)) if (a.k === 'move' && !state.board[a.to]) paint.wash(c, g, a.to, hue(a.cap ? 'attack' : 'move'));
    for (const [kind, list] of Object.entries(T)) for (const [dx, dy] of list) { const x = 4 + dx, y = 7 - dy; if (x >= 0 && x < 8 && y >= 0 && y < 8 && !state.board[y * 8 + x]) paint.wash(c, g, y * 8 + x, hue(kind)); }
    if (k === 'monarch') { cross(c, at, at8('f2')); }
    if (k === 'baron') for (const q of ['d1', 'f1']) cross(c, at, at8(q));
    if (k === 'tyrant') { paint.arrow(c, at, at8('d2'), at8('c8'), '#c79bff'); }
    if (k === 'autarch') sign(c, at, at8('e4'), 'Card stolen', '#ffe08a');
    if (B.hound) { ring(c, g, at8('e6'), RED); paint.arrow(c, at, at8('e6'), at8('e2'), RED); }
    if (B.twins) for (const q of ['d8', 'f8']) ring(c, g, at8(q));
  } });
}
const hue = (kind) => KIND_COL[kind] + '9c';
export function ruler(faction, o) {
  const list = ELITES[faction], state = match({ ...RULESETS.usurp, id: 'usurp', buy: 0, goals: [] }, [...side([['K', 'e1'], ['u_pawn', 'e2']], 0), ...side([['K', 'e8'], [list[0], 'd7'], [list[1], 'f7'], [list[2], 'e6']], 1)]);
  return board(state, { ...o, theme: LOOK.usurp });
}

export const passantBoss = (key, o) => passant(key, BOSSES.findIndex((b) => b.key === key), o);
export const gambitBoss = (key, i, o) => gambit(key, i, o);
/** Where a run of each ruleset begins (or its first boss fight). */
export function opening(id, o) {
  if (id === 'passant') return board(match('passant', firstMatch()), { ...o, theme: LOOK.passant });
  if (id === 'gambit') return gambit('clockmaker', 1, o);
  if (id === 'rook') return rookBoard({}, F_MINE, SMALL, null, o);
  const c = [['K', 'e1'], ['u_knight', 'd2'], ['u_rook', 'e2'], ['u_queen', 'f3']], t = [['K', 'e8'], ['u_garnet', 'd7'], ['u_crystal', 'f7'], ['u_pebble', 'e6']];
  return board(match({ ...RULESETS.usurp, id: 'usurp', buy: 0 }, [...side(c, 0), ...side(t, 1)]), { ...o, theme: LOOK.usurp });
}
