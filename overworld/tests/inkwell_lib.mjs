// inkwell_lib.mjs — what Inkwell's suites share: the engine with its dictionary loaded, the best word in a hand (node),
// and the moves the browser suites play inside the page.
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as E from '../../inkwell/js/engine.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
export const WORDS = fs.readFileSync(path.join(ROOT, 'inkwell/data/words_v' + E.DICT_VERSION + '.txt'), 'utf8').split(/\r?\n/).filter(Boolean);   // (either line ending: a Windows checkout may hold the file with CRLF)
E.setWords(WORDS, E.DICT_VERSION);
export { E };
const UP = WORDS.map((w) => w.toUpperCase());
/** The best word of up to `max` letters in the run's hand: {at, p} or null. */
export function best(S, max = 8) {
	const hand = S.hand.map((id) => S.tiles[id].l), cnt = {}; for (const l of hand) cnt[l] = (cnt[l] || 0) + 1;
	let top = null;
	for (const w of UP) {
		if (w.length > max) continue;
		const need = {}; let ok = true;
		for (const c of w) { need[c] = (need[c] || 0) + 1; if (need[c] > (cnt[c] || 0)) { ok = false; break; } }
		if (!ok) continue;
		const used = new Set(), at = [];
		for (const c of w) { const p = hand.findIndex((l, i) => l === c && !used.has(i)); used.add(p); at.push(p); }
		const p = E.preview(S, at); if (p.valid && (!top || p.score > top.p.score)) top = { at, p };
	}
	return top;
}
export const sig = (v) => JSON.stringify({ l: v.level, p: v.phase, s: v.score, c: v.coins, h: v.hand.map((t) => t.l + t.k).join(''), ch: v.charms, q: v.quills, n: v.n, w: v.plays, x: v.swaps, b: v.bag, o: v.offers });
// ---- in the page (sent as text: no closures) ----
/** One move: the best word of up to 5 letters ('best'), or a skipped word ('worst'). Returns the phase. */
export const step = (G, how) => {
	const E = G.E, S = G.S;
	G.skip();
	if (!S || S.phase !== 'play') return S && S.phase;
	let top = null;
	if (how === 'best') { const n = S.hand.length; const rec = (at) => { if (at.length >= 2) { const p = E.preview(S, at); if (p && p.valid && (!top || p.score > top.s)) top = { at: at.slice(), s: p.score }; } if (at.length >= 5) return; for (let i = 0; i < n; i++) if (!at.includes(i)) { at.push(i); rec(at); at.pop(); } }; rec([]); }
	G.act(top ? { t: 'play', at: top.at } : { t: 'skip' }); G.skip();
	return G.S ? G.S.phase : 'gone';
};
/** One word played, its moment on the table left running. */
export const one = (G) => {
	const E = G.E, S = G.S, n = S.hand.length; let top = null;
	const rec = (at) => { if (at.length >= 2) { const p = E.preview(S, at); if (p && p.valid && (!top || p.s < 0)) top = { at: at.slice(), s: p.score }; } if (top || at.length >= 3) return; for (let i = 0; i < n; i++) if (!at.includes(i)) { at.push(i); rec(at); at.pop(); if (top) return; } };
	rec([]);
	G.act({ t: 'play', at: top.at });
};
// (what the shop really offers, with the coins the run really has: the run's replay must still be its recipe)
export const shopBuy = (G) => { G.view().offers.forEach((o, i) => { if (o && G.S.coins >= o.price) G.act({ t: 'buy', i }); }); };
