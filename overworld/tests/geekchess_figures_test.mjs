// geekchess_figures_test.mjs — every piece of Geek Chess has a figure of its own. (Eight had none, and drawPiece draws a
// piece it does not know as a pawn: an Amazon or a boss's Vampire stood on the board looking like a Pawn.)
import '../../geekchess/js/engine.js';
import { PIECES } from '../../geekchess/js/content/pieces.js';
import { lookOf, drawPiece } from '../../geekchess/js/draw.js';
let bad = 0;
const ok = (c, m) => { console.log((c ? '  ok  ' : 'FAIL  ') + m); if (!c) bad++; };
const none = Object.keys(PIECES).filter((t) => !lookOf(t));
ok(!none.length, `every piece has a figure${none.length ? ' (none for ' + none.join(', ') + ')' : ''}`);
ok(Object.keys(PIECES).filter((t) => lookOf(t) === 'P').every((t) => /Pawn/.test(PIECES[t].name) || PIECES[t].shape === 'P'), 'only pawns, and what is said to look like one, look like a pawn');
/** What drawing a piece does to the canvas, as text. */
const drawn = (type) => { const log = []; const ctx = new Proxy({}, { get: (t, k) => (k in t ? t[k] : (...a) => { log.push(k + a.join()); }), set: (t, k, v) => { t[k] = v; return true; } }); drawPiece(ctx, type, 0, 0, 0, 100); return log.join('|'); };
const own = ['P', 'N', 'B', 'R', 'Q', 'K', 'squire', 'camel', 'archer', 'mitre', 'archbishop', 'chancellor', 'amazon', 'buffalo', 'vampire', 'dragonking', 'cannon', 'grasshopper'];
ok(new Set(own.map(drawn)).size === own.length, 'and no two of the main pieces are drawn alike');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
