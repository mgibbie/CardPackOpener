// geekchess/js/content/gambits.js — the Gambonanza-like run's GAMBITS: passive items, as data (items.js's hooks and effects;
// engine.js fires them). Same mechanics, odds and prices as the game studied (Desktop/Research/geekchess, the owner
// 2026-12-22: "own names and text"); every name and word here is Geek Chess's own.
// Match hooks (ctx.state is the match): matchStart, turnStart, turnEnd, capture { by, victim }, lost { by, victim },
// land { piece }, moved { piece, from, to }, wait, promote { piece }, fell { piece }, step { piece, sq, terrain }.
// RUN hooks are on `run` (geekchess/js/grun.js): cap (more pieces on the board), tokens / pieces (more shop slots),
// legendary (they can be in the shop), permanentPromo, waits (more a game), gameEnd(run, match) -> gold,
// onBuy(run, offer, r) -> [things gained], sellPlus (a gambit's own sell value grows: its vars.plus).
// A gambit's money during a match goes to vars.gold (the run pays it after a won game).
import { attacked } from '../engine.js';   // (a cycle, but only called during a match, long after every module has loaded)
export const GRARITY = Object.freeze({ common: { weight: 396, color: 'green' }, rare: { weight: 297, color: 'blue' }, epic: { weight: 198, color: 'purple' }, legendary: { weight: 109, color: 'gold' } });
// pieces: the ruleset's own (gp the pawn, gpn the leaping pawn, gk the King) and chess's
export const isPawn = (t) => t === 'gp' || t === 'gpn';
const W = (st) => st.w;
const dark = (st, sq) => ((sq % W(st)) + Math.floor(sq / W(st))) % 2 === 0;
const near = (st, sq) => { const w = W(st), x = sq % w, y = Math.floor(sq / w); return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => x + dx >= 0 && y + dy >= 0 && x + dx < w && y + dy < st.h).map(([dx, dy]) => (y + dy) * w + x + dx); };
const adjacent = (st, sq) => near(st, sq).map((q) => st.pieces[st.board[q]]).filter(Boolean);   // (ADJACENT: next to it, up, down or sideways)
const mine = (c) => Object.values(c.state.pieces).filter((p) => p.side === c.side);
const gold = (c, n) => ({ k: 'var', side: c.side, key: 'gold', add: n });
const skip = (c) => ({ k: 'skip', side: 1 - c.side });
const stock = (c, type, mods) => ({ k: 'stock', side: c.side, type, mods });
const chance = (n, then) => ({ k: 'random', n, then: (v) => (v === 0 ? then : []) });   // a 1 in n chance
const once = (c, list) => (c.vars.used ? [] : [...list, { k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 1 }]);
const reset = (c) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'used', set: 0 }];
// a random chess piece, by the starting wheel's odds: a pawn 60 in 100, a King, knight or bishop 10, a rook or queen 5
export const WHEEL = Object.freeze([['gp', 60], ['gk', 10], ['N', 10], ['B', 10], ['R', 5], ['Q', 5]]);
const randomPiece = (c, mods) => ({ k: 'random', n: 100, then: (v) => { let t = 0; for (const [type, w] of WHEEL) { t += w; if (v < t) return [stock(c, type, mods)]; } return []; } });
const G = (rarity, price, name, text, hooks) => ({ gambit: 1, rarity, price, name, text, ...hooks });

export const GAMBITS = Object.freeze({
	// ---------------------------------------------------------------- common
	binder: G('common', 6, "Collector's Binder", 'One more token for sale in the shop.', { run: { tokens: 1 } }),
	supplydrop: G('common', 5, 'Supply Drop', 'Gain $2 each time you land a piece.', { land: (c) => [gold(c, 2)] }),
	slippery: G('common', 6, 'Slippery Floor', 'After each of your turns, a 1 in 10 chance their next turn is skipped.', { turnEnd: (c) => [chance(10, [skip(c)])] }),
	firststrike: G('common', 6, 'First Strike', 'Take a piece on your first turn of a game: gain $4.', { capture: (c) => (c.state.turn === 1 ? [gold(c, 4)] : []) }),
	pestcontrol: G('common', 4, 'Pest Control', 'Gain $2 each time one of your pawns takes a piece.', { capture: (c) => (isPawn(c.by.type) ? [gold(c, 2)] : []) }),
	cocoon: G('common', 6, 'Cocoon', 'Each time you promote: a 1 in 2 chance of a pawn in your Stock.', { promote: (c) => [chance(2, [stock(c, 'gp')])] }),
	choir: G('common', 4, 'Choir Hall', 'At the start of a game, gain $2 for each of your bishops on the board.', { matchStart: (c) => { const n = mine(c).filter((p) => p.type === 'B').length; return n ? [gold(c, 2 * n)] : []; } }),
	panic: G('common', 6, 'Panic Button', 'The first time each game your queen is under attack, a pawn joins your Stock.', {
		turnStart: (c) => { if (c.vars.used) return []; const q = mine(c).find((p) => p.type === 'Q'); return q && attacked(c.state, q.sq, 1 - c.side) ? once(c, [stock(c, 'gp')]) : []; },
		matchStart: reset,
	}),
	rewind: G('common', 6, 'Rewind Charm', 'The first piece you move or land each game wears a halo through their next turn: taken then, it comes back to your Stock.', {
		moved: (c) => once(c, [{ k: 'status', id: c.piece.id, s: 'blessed', turns: 1 }]), land: (c) => once(c, [{ k: 'status', id: c.piece.id, s: 'blessed', turns: 1 }]), matchStart: reset,
	}),
	abyss: G('common', 7, 'Abyss Watcher', 'Gain $4 each time a piece falls off the board.', { fell: (c) => [gold(c, 4)] }),
	court: G('common', 5, 'Royal Court', 'At the end of a game you win, gain $5 for each of your pieces next to one of your Kings.', { run: { gameEnd: (run, m) => 5 * courtiers(m) } }),
	midas: G('common', 9, 'Midas Spin', 'At the start of a game, a 1 in 7 chance that all your pieces turn golden.', { matchStart: (c) => [chance(7, mine(c).map((p) => ({ k: 'mod', id: p.id, mod: 'golden' })))] }),
	insurance: G('common', 5, 'Insurance Policy', 'Gain $5 each time you lose a golden piece.', { lost: (c) => (c.victim.mods && c.victim.mods.golden ? [gold(c, 5)] : []), fell: (c) => (c.piece.side === c.side && c.piece.mods.golden ? [gold(c, 5)] : []) }),
	birthday: G('common', 8, 'Birthday Card', 'At the start of a game: a 1 in 5 chance of $5; if not, a 1 in 3 chance of $2.', { matchStart: (c) => [{ k: 'random', n: 15, then: (v) => (v < 3 ? [gold(c, 5)] : v < 7 ? [gold(c, 2)] : []) }] }),   // (1/5 of $5; else 1/3 of $2: 3 and 4 of 15)
	daytrader: G('common', 6, 'Day Trader', 'At the start of a game, gain $4 — but a 1 in 7 chance it crashes: it is destroyed and you lose $20.', {
		matchStart: (c) => [{ k: 'random', n: 7, then: (v) => (v === 0 ? [gold(c, -20), { k: 'itemVar', side: c.side, slot: c.slot, key: 'broken', set: 1 }] : [gold(c, 4)]) }],
	}),
	mint: G('common', 4, 'Mint Condition', 'After each game you win, it sells for $3 more.', { run: { sellPlus: 3 } }),
	stablehand: G('common', 6, 'Stable Hand', 'The first time each game one of your knights takes a piece, a knight joins your Stock.', { capture: (c) => (c.by.type === 'N' ? once(c, [stock(c, 'N')]) : []), matchStart: reset }),
	extraseat: G('common', 5, 'Extra Seat', 'You may have one more piece on the board.', { run: { cap: 1 } }),
	hive: G('common', 6, 'Hive Queen', 'The first time each game you lose a queen, three pawns join your Stock.', { lost: (c) => (c.victim.type === 'Q' ? once(c, [stock(c, 'gp'), stock(c, 'gp'), stock(c, 'gp')]) : []), matchStart: reset }),
	lamb: G('common', 7, 'Sacrificial Lamb', 'Each time you lose a bishop, a random piece joins your Stock.', { lost: (c) => (c.victim.type === 'B' ? [randomPiece(c)] : []) }),
	nightshift: G('common', 6, 'Night Shift', 'Win a game with every one of your pieces on a dark square: gain $10.', { run: { gameEnd: (run, m) => { const ps = Object.values(m.pieces).filter((p) => p.side === 0); return ps.length && ps.every((p) => dark(m, p.sq)) ? 10 : 0; } } }),
	clearance: G('common', 6, 'Clearance Rack', 'One more piece for sale in the shop.', { run: { pieces: 1 } }),
	laststand: G('common', 6, 'Last One Standing', 'Win a game with only one piece on the board: gain $10.', { run: { gameEnd: (run, m) => (Object.values(m.pieces).filter((p) => p.side === 0).length === 1 ? 10 : 0) } }),
	heir: G('common', 6, 'Heir Apparent', 'Each time you promote, a King joins your Stock.', { promote: (c) => [stock(c, 'gk')] }),
	tourist: G('common', 6, 'Tile Tourist', 'Gain $1 each time one of your pieces moves onto a special square.', { step: (c) => [gold(c, 1)] }),
	maiden: G('common', 7, 'Battle Maiden', 'Each time you land a queen, one of your pawns becomes another piece (a random one) for this game.', { land: (c) => (c.piece.type === 'Q' ? [{ k: 'random', n: 4, then: (v) => [{ k: 'transformRandom', side: c.side, from: 'gp', to: ['gk', 'N', 'B', 'R'][v], n: 1 }] }] : []) }),
	daylight: G('common', 6, 'Daylight', 'At the start of a game, if every one of your pieces is on a light square, gain $7.', { matchStart: (c) => { const ps = mine(c); return ps.length && ps.every((p) => !dark(c.state, p.sq)) ? [gold(c, 7)] : []; } }),
	merrygo: G('common', 6, 'Merry-Go-Round', 'Each time you buy a token: a 1 in 2 chance of a knight.', { run: { onBuy: (run, o, r) => (o.what === 'token' && r.int(2) === 0 ? [{ what: 'piece', type: 'N' }] : []) } }),
	vending: G('common', 5, 'Pawn Vending Machine', 'At the start of each game, a pawn joins your Stock.', { matchStart: (c) => [stock(c, 'gp')] }),
	// ---------------------------------------------------------------- rare
	towerguard: G('rare', 6, 'Tower Guard', 'With a rook and a King of yours on the board, each of your turns has a 1 in 3 chance to skip their next turn.', { turnEnd: (c) => { const ps = mine(c); return ps.some((p) => p.type === 'R') && ps.some((p) => p.type === 'gk') ? [chance(3, [skip(c)])] : []; } }),
	shadowpact: G('rare', 8, 'Shadow Pact', 'Each time you lose a piece on a dark square, their next turn is skipped.', { lost: (c) => (dark(c.state, c.victim.sq) ? [skip(c)] : []) }),
	lantern: G('rare', 8, 'Spirit Lantern', 'Each time one of your bishops takes on a dark square, a ghost copy of what it took joins your Stock.', { capture: (c) => (c.by.type === 'B' && dark(c.state, c.victim.sq) ? [stock(c, c.victim.type, { phantom: 1 })] : []) }),
	lighthouse: G('rare', 6, 'Lighthouse', 'At the start of a game, gain $3 for each of your rooks with nothing next to it.', { matchStart: (c) => { const n = mine(c).filter((p) => p.type === 'R' && !adjacent(c.state, p.sq).length).length; return n ? [gold(c, 3 * n)] : []; } }),
	jetpack: G('rare', 8, 'Jetpack', 'Your pieces can pass over holes.', { matchStart: (c) => [{ k: 'var', side: c.side, key: 'hover', add: 1 }] }),
	firstaid: G('rare', 7, 'First Aid Kit', 'When your Stock is empty, it is used up: three random pieces join your Stock.', {
		turnStart: (c) => (c.state.reserve[c.side].length || c.vars.broken ? [] : [randomPiece(c), randomPiece(c), randomPiece(c), { k: 'itemVar', side: c.side, slot: c.slot, key: 'broken', set: 1 }]),
	}),
	kingmaker: G('rare', 7, 'Kingmaker', 'Each time one of your bishops takes a piece, a King joins your Stock (a 1 in 5 chance it is golden).', { capture: (c) => (c.by.type === 'B' ? [{ k: 'random', n: 5, then: (v) => [stock(c, 'gk', v === 0 ? { golden: 1 } : undefined)] }] : []) }),
	bride: G('rare', 8, 'Spectral Bride', 'Each time you wait: a 1 in 2 chance of a ghost queen in your Stock.', { wait: (c) => [chance(2, [stock(c, 'Q', { phantom: 1 })])] }),
	reliquary: G('rare', 8, 'Reliquary', 'Each time you lose a bishop, a Mirror square appears where it stood.', { lost: (c) => (c.victim.type === 'B' ? [{ k: 'terrain', sq: c.victim.sq, t: { k: 'mirror', side: c.side } }] : []) }),
	siren: G('rare', 7, 'Siren Song', 'Each time your queen takes a piece: a 1 in 4 chance that piece joins your Stock.', { capture: (c) => (c.by.type === 'Q' ? [chance(4, [stock(c, isPawn(c.victim.type) ? 'gp' : c.victim.type)])] : []) }),
	endgame: G('rare', 7, 'Endgame Queen', 'Take their last piece with a queen: gain $2.', { capture: (c) => (c.by.type === 'Q' && !Object.values(c.state.pieces).some((p) => p.side !== c.side) ? [gold(c, 2)] : []) }),
	metamorph: G('rare', 7, 'Metamorphosis', 'Each time you wait: a 1 in 3 chance of a random piece in your Stock.', { wait: (c) => [chance(3, [randomPiece(c)])] }),
	meditation: G('rare', 6, 'Meditation', 'Each time you wait while the board is crumbling, a random piece joins your Stock.', { wait: (c) => (c.state.rules.crumble && c.state.calm >= c.state.rules.crumble.at ? [randomPiece(c)] : []) }),
	beads: G('rare', 7, 'Prayer Beads', 'Each time you wait: a 1 in 3 chance of another of the piece you have most of in your Stock.', { wait: (c) => { const r = c.state.reserve[c.side].map((x) => (typeof x === 'string' ? x : x.type)); if (!r.length) return []; const n = {}; for (const t of r) n[t] = (n[t] || 0) + 1; const top = Object.keys(n).sort((a, b) => n[b] - n[a] || (a < b ? -1 : 1))[0]; return [chance(3, [stock(c, top)])]; } }),
	pony: G('rare', 6, 'Pony Express', 'Each knight you buy comes with a pawn.', { run: { onBuy: (run, o) => (o.what === 'piece' && o.type === 'N' ? [{ what: 'piece', type: 'gp' }] : []) } }),
	tradein: G('rare', 8, 'Trade-In', 'Every third piece you sell brings a random gambit.', { run: { tradeIn: 3 } }),
	treasure: G('rare', 10, 'Treasure Map', 'Legendary gambits can be for sale in the shop.', { run: { legendary: 1 } }),
	secondhalo: G('rare', 5, 'Second Halo', 'Each time a haloed piece of yours is taken: a 1 in 2 chance of another copy of it in your Stock.', { lost: (c) => (c.victim.status && c.victim.status.blessed ? [chance(2, [stock(c, c.victim.type)])] : []) }),
	seance: G('rare', 6, 'Séance', 'A ghost piece of yours that takes a piece becomes real.', { capture: (c) => (c.by.mods && c.by.mods.phantom ? [{ k: 'mod', id: c.by.id, mod: 'phantom', on: false }] : []) }),
	echochamber: G('rare', 8, 'Echo Chamber', 'Each time a ghost piece of yours takes a piece, a ghost copy of what it took joins your Stock.', { capture: (c) => (c.by.mods && c.by.mods.phantom ? [stock(c, c.victim.type, { phantom: 1 })] : []) }),
	bloodprice: G('rare', 6, 'Blood Price', 'Each second piece you lose in a game brings a random gambit (after the game).', { lost: (c) => (c.vars.n === 1 ? [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'n', set: 0 }, { k: 'var', side: c.side, key: 'gambits', add: 1 }] : [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'n', add: 1 }]), matchStart: (c) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'n', set: 0 }] }),
	// ---------------------------------------------------------------- epic
	nightrider: G('epic', 7, 'Night Rider', 'Each time one of your knights takes on a dark square, their next turn is skipped.', { capture: (c) => (c.by.type === 'N' && dark(c.state, c.victim.sq) ? [skip(c)] : []) }),
	leapfrog: G('epic', 9, 'Leapfrog', 'Your pawns can also move as knights.', { matchStart: (c) => [{ k: 'transformRandom', side: c.side, from: 'gp', to: 'gpn', n: 99 }], land: (c) => (c.piece.type === 'gp' ? [{ k: 'transform', id: c.piece.id, type: 'gpn' }] : []) }),
	trebuchet: G('epic', 8, 'Trebuchet', 'Each time one of your rooks takes a piece that had nothing next to it, their next turn is skipped.', { capture: (c) => (c.by.type === 'R' && !adjacent(c.state, c.victim.sq).filter((p) => p.id !== c.by.id).length ? [skip(c)] : []) }),
	coronation: G('epic', 7, 'Coronation', 'Each time you promote, their next turn is skipped.', { promote: (c) => [skip(c)] }),
	fieldpromo: G('epic', 10, 'Field Promotion', 'Each time you wait, one of your pawns becomes a queen.', { wait: (c) => [{ k: 'transformRandom', side: c.side, from: 'gp', to: 'Q', n: 1, mod: 'promoted' }] }),
	necromirror: G('epic', 9, 'Necro Mirror', 'Each time you land a piece, a ghost copy of it appears next to it, if there is room (and you are under your cap).', { land: (c) => (c.piece.mods.phantom ? [] : [{ k: 'spawnNear', side: c.side, sq: c.piece.sq, type: c.piece.type, mods: { phantom: 1 } }]) }),
	palebishop: G('epic', 7, 'Pale Bishop', 'Each time one of your bishops takes on a light square, their next turn is skipped.', { capture: (c) => (c.by.type === 'B' && !dark(c.state, c.victim.sq) ? [skip(c)] : []) }),
	understudy: G('epic', 6, 'Understudy', 'Each time you lose a pawn, another of your pawns becomes a queen.', { lost: (c) => (isPawn(c.victim.type) ? [{ k: 'transformRandom', side: c.side, from: 'gp', to: 'Q', n: 1, mod: 'promoted' }] : []) }),
	wisp: G('epic', 6, 'Wisp Lantern', 'Each time you take on a light square: a 1 in 3 chance a Mirror square appears there.', { capture: (c) => (!dark(c.state, c.victim.sq) ? [chance(3, [{ k: 'terrain', sq: c.victim.sq, t: { k: 'mirror', side: c.side } }])] : []) }),
	lasso: G('epic', 7, 'Lasso', 'Each time one of your knights takes a piece: a 1 in 3 chance a Snare square appears where it lands.', { capture: (c) => (c.by.type === 'N' ? [chance(3, [{ k: 'terrain', sq: c.victim.sq, t: { k: 'snare', side: c.side } }])] : []) }),
	crop: G('epic', 8, 'Riding Crop', 'Each time one of your knights takes a piece, a pawn in your Stock becomes a knight.', { capture: (c) => (c.by.type === 'N' && c.state.reserve[c.side].some((r) => (typeof r === 'string' ? r : r.type) === 'gp') ? [{ k: 'unstockType', side: c.side, type: 'gp' }, stock(c, 'N')] : []) }),
	leappad: G('epic', 9, 'Leap Pad', 'Each time you land a piece: a 1 in 2 chance their next turn is skipped.', { land: (c) => [chance(2, [skip(c)])] }),
	wishstar: G('epic', 8, 'Wishing Star', 'The first piece you land each game turns golden.', { land: (c) => once(c, [{ k: 'mod', id: c.piece.id, mod: 'golden' }]), matchStart: reset }),
	// ---------------------------------------------------------------- legendary
	thunder: G('legendary', 9, 'Thunderclap', 'Each time one of your pawns takes a piece, their next turn is skipped.', { capture: (c) => (isPawn(c.by.type) ? [skip(c)] : []) }),
	towershield: G('legendary', 10, 'Tower Shield', 'Your shields last one more turn.', { matchStart: (c) => [{ k: 'var', side: c.side, key: 'shieldPlus', add: 1 }] }),
	tenure: G('legendary', 10, 'Tenure', 'Your promotions are permanent.', { run: { permanentPromo: 1 } }),
	royalseal: G('legendary', 12, 'Royal Seal', 'At the start of a game, every piece of yours next to one of your Kings turns golden.', { matchStart: (c) => { const st = c.state, out = []; for (const k of mine(c).filter((p) => p.type === 'gk')) for (const p of adjacent(st, k.sq)) if (p.side === c.side) out.push({ k: 'mod', id: p.id, mod: 'golden' }); return out; } }),
});
/** Pieces of side 0 next to one of its Kings (Royal Court). */
function courtiers(m) { const seen = new Set(); for (const k of Object.values(m.pieces).filter((p) => p.side === 0 && p.type === 'gk')) for (const p of adjacent(m, k.sq)) if (p.side === 0) seen.add(p.id); return seen.size; }
