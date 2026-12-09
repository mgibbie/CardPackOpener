// inkwell_engine_test.mjs — Inkwell's rules (inkwell/js/engine.js; owner, 2026-12-09: a single-player word run). Only a
// word in the dictionary scores; it scores its letters' Chips x its length's Mult; every charm, quill and special tile
// does what its text says; the shop sells; a run replays from its seed and actions; a view never tells the order the
// bag will come in.
// Pure: node only.   node overworld/tests/inkwell_engine_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../');
const E = await import(pathToFileURL(path.join(ROOT, 'inkwell/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 500) : '')); } };
const J = JSON.stringify;

A(E.create('early') === null, 'no run without a dictionary');
const WORDS = fs.readFileSync(path.join(ROOT, 'inkwell/data/words_v' + E.DICT_VERSION + '.txt'), 'utf8').split(/\r?\n/).filter(Boolean);   // (either line ending: a Windows checkout may hold the file with CRLF)
E.setWords(WORDS, E.DICT_VERSION);
{
	A(WORDS.length > 70000 && WORDS.every((w) => /^[a-z]{2,8}$/.test(w)) && J(WORDS) === J([...new Set(WORDS)].sort()), 'the dictionary: ' + WORDS.length + ' words of 2 to 8 letters, sorted, none twice');
	A(E.isWord('QUARTZ') && E.isWord('cat') && !E.isWord('ZZXQ') && !E.isWord('c') && !E.isWord(''), 'a word is checked whatever its case');
	A(E.START_BAG.length === 72 && [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].every((l) => E.START_BAG.includes(l) && E.CHIPS[l] >= 10) && E.CHIPS.Q > E.CHIPS.K && E.CHIPS.K > E.CHIPS.E, 'the starting bag: 72 tiles, every letter, rare letters worth more Chips');
	A(E.LEN_MULT.slice(2).every((m, i, a) => !i || m > a[i - 1]) && E.TARGETS.length === E.LEVELS && E.TARGETS.every((t, i, a) => !i || t > a[i - 1]), 'a longer word has more Mult; the 8 targets rise');
}
// ---------- scoring ----------
const T = (w, kinds = {}) => [...w].map((l, i) => ({ l, k: kinds[i] || '' }));
const sc = (w, ctx = {}, kinds) => E.scoreWord(T(w, kinds), { charms: [], quills: {}, ...ctx });
{
	const cat = sc('CAT');
	A(cat.chips === 20 + 10 + 10 && cat.mult === 2 && cat.score === 80 && cat.word === 'CAT', 'CAT: 40 Chips x 2 Mult = 80');
	A(sc('QUARTZ').chips === 55 + 10 + 10 + 10 + 10 + 55 && sc('QUARTZ').mult === 7, 'QUARTZ: 150 Chips x 7 Mult');
	A(sc('CAT', {}, { 1: 'h' }).chips === 65 && sc('CAT', {}, { 0: 'g' }).mult === 3 && sc('CAT', {}, { 0: 'g', 1: 'g' }).mult === 4.5, 'a Heavy tile: +25 Chips; a Gilded tile: x1.5 Mult (each)');
	const q = sc('CAT', { quills: { 3: 2 } });
	A(q.chips === 40 + 2 * E.QUILL.chips && q.mult === 2 + 2 * E.QUILL.mult(3) && sc('CATS', { quills: { 3: 2 } }).mult === 3, 'a quill: +10 Chips and more Mult a level, for words of its length only');
	const ch = (id, w, ctx = {}) => sc(w, { charms: [id], ...ctx });
	A(ch('vowels', 'AUDIO').chips === sc('AUDIO').chips + 24, 'Open Vowels: +6 Chips a vowel');
	A(ch('hard', 'JAZZ').mult === sc('JAZZ').mult + 6 && ch('hard', 'CAT').mult === 2, 'Hard Edges: +2 Mult for each J K Q V W X Z');
	A(ch('long', 'QUARTZ').mult === 10.5 && ch('long', 'QUART').mult === 5, 'Long Hand: x1.5 for 6 letters or more');
	A(ch('short', 'CAT').mult === 7 && ch('short', 'AT').mult === 6 && ch('short', 'CATS').mult === 3, 'Short Story: +5 Mult for 2 or 3 letters');
	A(ch('double', 'BOOK').mult === 6 && ch('double', 'BOKO').mult === 3, 'Double Take: x2 for the same letter twice in a row');
	A(ch('bookends', 'DEAD').mult === 6 && ch('bookends', 'DEAR').mult === 3, 'Bookends: x2 when the first and last letters match');
	A(ch('plural', 'CATS').chips === sc('CATS').chips + 40 && ch('plural', 'CAST').chips === sc('CAST').chips, 'Plural: +40 Chips for a word ending in S');
	A(ch('first', 'CAT', { first: true }).mult === 4 && ch('first', 'CAT', {}).mult === 2 && ch('last', 'CAT', { last: true }).mult === 6 && ch('last', 'CAT', {}).mult === 2, 'Opening Line: x2 on the first word; Last Word: x3 on the last');
	A(sc('CAT').lines.length === 1 && ch('short', 'CAT').lines.some((l) => /Short Story/.test(l)), 'a score says how it added up');
	A(Object.values(E.CHARMS).every((c) => c.text && c.price >= 5 && c.name), 'every charm says what it does');
}
// ---------- a run ----------
// the best word in the hand, of up to `max` letters
const UP = WORDS.map((w) => w.toUpperCase());
function best(S, max = 8) {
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
{
	const S = E.create('engine-1');
	A(S.level === 1 && S.phase === 'play' && S.hand.length === E.HAND && S.bag.length === 72 - E.HAND && S.plays === E.PLAYS && S.swaps === E.SWAPS && S.dict === E.DICT_VERSION && E.create('bad seed!') === null, 'a new run: level 1, a hand of 8 from a bag of 72, 4 words, 3 redraws');
	A(J(E.create('engine-1').hand) === J(S.hand) && J(E.create('engine-2').hand) !== J(S.hand), 'the same seed deals the same hand');
	const b = best(S);
	A(b && E.preview(S, b.at).valid && E.preview(S, b.at).score === b.p.score && E.preview(S, [0, 0]) === null && E.preview(S, [99]) === null, 'a preview says what the picked tiles would score');
	// refusals
	const bad = (() => { for (let i = 0; i < S.hand.length; i++) for (let j = 0; j < S.hand.length; j++) if (i !== j && !E.isWord(S.tiles[S.hand[i]].l + S.tiles[S.hand[j]].l)) return [i, j]; })();
	const r = E.act(S, { t: 'play', at: bad });
	A(!r.ok && /not in the dictionary/.test(r.error) && S.plays === E.PLAYS && S.acts === '', 'letters that are not a word are refused, and cost nothing', r);
	A(!E.act(S, { t: 'play', at: [0] }).ok && !E.act(S, { t: 'play', at: [0, 0] }).ok && !E.act(S, { t: 'play', at: [] }).ok && !E.act(S, { t: 'next' }).ok && !E.act(S, { t: 'buy', i: 0 }).ok, 'a word is 2 tiles or more, each once; no shopping during a level');
	// a redraw
	const h0 = S.hand.slice();
	A(E.act(S, { t: 'swap', at: [0, 2] }).ok && S.swaps === E.SWAPS - 1 && S.hand.length === E.HAND && !S.hand.includes(h0[0]) && !S.hand.includes(h0[2]) && S.hand.includes(h0[1]) && S.bag.length === 72 - E.HAND - 2 && S.plays === E.PLAYS, 'a redraw swaps the picked tiles for new ones from the bag; it costs a redraw, not a word');
	A(!E.act(S, { t: 'swap', at: [0, 1, 2, 3, 4, 5] }).ok, 'no more than 5 tiles a redraw');
	// a word
	const b2 = best(S), before = S.hand.slice();
	const r2 = E.act(S, { t: 'play', at: b2.at });
	A(r2.ok && S.score === b2.p.score && S.last.word === b2.p.word && S.last.n === 1 && S.plays === E.PLAYS - 1 && S.hand.length === E.HAND && b2.at.every((p) => !S.hand.includes(before[p])), 'a word scores, its tiles are spent, the hand is filled again', [S.last && S.last.word, S.score]);
	const v = E.view(S);
	A(v.rs === undefined && v.seed === undefined && !J(v).includes(S.seed) && typeof v.bag === 'number' && v.hand.length === E.HAND && v.hand.every((t) => t.l && t.id != null) && v.last.lines.length >= 1, 'the view: the hand, how many tiles the bag holds, the last word; not the seed, nor the order the bag will come in');
	E.act(S, { t: 'swap', at: [0] }); E.act(S, { t: 'swap', at: [0] });
	A(S.swaps === 0 && !E.act(S, { t: 'swap', at: [0] }).ok, 'no redraws left: no redraw');
	const p0 = S.plays;
	A(E.act(S, { t: 'skip' }).ok && S.plays === p0 - 1 && S.last.n === 1, 'a word can be skipped (it is spent for nothing)');
}
{
	// clearing, the shop, the next level
	const S = E.create('engine-shop');
	while (S.phase === 'play') { const b = best(S); E.act(S, b ? { t: 'play', at: b.at } : { t: 'skip' }); }
	A(S.phase === 'shop' && S.score >= E.TARGETS[0] && S.offers.length === E.OFFERS && S.last.pay === 4 + 2 * S.plays, 'reaching the target opens the shop and pays 4 coins + 2 for each word not needed', [S.phase, S.score]);
	A(!E.act(S, { t: 'play', at: [0, 1] }).ok && !E.act(S, { t: 'skip' }).ok, 'no words in the shop');
	S.coins = 40; S.offers = [{ t: 'charm', id: 'page', price: 7 }, { t: 'quill', len: 5, price: 4 }, { t: 'tile', l: 'Q', k: 'g', price: 4 }];
	A(E.act(S, { t: 'buy', i: 0 }).ok && S.charms.join() === 'page' && S.coins === 33 && !E.act(S, { t: 'buy', i: 0 }).ok, 'a charm is bought, once');
	A(E.act(S, { t: 'buy', i: 1 }).ok && S.quills[5] === 1 && E.act(S, { t: 'buy', i: 2 }).ok && S.tiles.length === 73 && S.tiles[72].l === 'Q' && S.tiles[72].k === 'g' && S.coins === 25, 'a quill raises its length; a special tile joins the bag');
	S.coins = 1; S.offers = [{ t: 'quill', len: 4, price: 4 }, null, null];
	A(!E.act(S, { t: 'buy', i: 0 }).ok && !E.act(S, { t: 'reroll' }).ok, 'no buying or rerolling without the coins');
	S.coins = 10;
	A(E.act(S, { t: 'reroll' }).ok && S.coins === 8 && E.rerollCost(S) === 3 && S.offers.every((o) => o && !(o.t === 'charm' && o.id === 'page')), 'a reroll costs 2, then 1 more each time, and never offers a charm you hold');
	S.charms = ['page', 'ink', 'bighand'];
	A(E.act(S, { t: 'next' }).ok && S.level === 2 && S.score === 0 && S.plays === E.PLAYS + 1 && S.swaps === E.SWAPS + 1 && S.hand.length === E.HAND + 1 && S.bag.length === 73 - 9, 'the next level: every tile back in the bag (Extra Page, Spare Ink and Big Hand each add 1)');
	A(E.act(E.replay(S.seed, S.acts.slice(0, S.acts.indexOf('b'))), { t: 'sell', i: 0 }).ok === false, 'nothing to sell with no charm');
	const R = E.create('engine-shop2'); while (R.phase === 'play') { const b = best(R); E.act(R, b ? { t: 'play', at: b.at } : { t: 'skip' }); }
	R.charms = ['hard']; const c0 = R.coins;
	A(E.act(R, { t: 'sell', i: 0 }).ok && R.coins === c0 + 3 && R.charms.length === 0, 'selling a charm pays half its price');
}
{
	const L = E.create('engine-lose');
	while (L.phase === 'play') E.act(L, { t: 'skip' });
	A(L.phase === 'lost' && E.starsFor(L) === 0 && L.acts === 'kkkk', 'out of words under the target: the run is lost');
	const W = E.create('engine-win'); W.level = 8; W.score = E.TARGETS[7] - 1;
	const b = best(W); E.act(W, { t: 'play', at: b.at });
	A(W.phase === 'won' && E.starsFor(W) === 8 * E.STARS.PER_LEVEL + E.STARS.WIN && E.label(W) === 'Cleared all 8 levels', 'clearing level 8 wins the run: 5 stars a level and 20 more');
	A(E.label(E.create('x')) === 'Level 1/8 · 0 / ' + E.TARGETS[0], 'the label a friend sees: the level and the score');
}
// ---------- replays ----------
{
	let rnd = 7; const r = () => { rnd = (Math.imul(rnd, 1103515245) + 12345) >>> 0; return rnd / 4294967296; };
	let checked = 0, shops = 0;
	for (let g = 0; g < 14; g++) {
		const S = E.create('rp' + g);
		while (S.phase === 'play' || S.phase === 'shop') {
			if (S.phase === 'play') { if (S.swaps && r() < 0.25) E.act(S, { t: 'swap', at: [0, 3] }); else { const b = best(S, g % 2 ? 8 : 4); E.act(S, b ? { t: 'play', at: b.at } : { t: 'skip' }); } }
			else { shops++; S.offers.forEach((o, i) => { if (o && S.coins >= o.price) E.act(S, { t: 'buy', i }); }); if (r() < 0.4) E.act(S, { t: 'reroll' }); if (S.charms.length && r() < 0.2) E.act(S, { t: 'sell', i: 0 }); E.act(S, { t: 'next' }); }
		}
		const R = E.replay(S.seed, S.acts);
		if (R && J(E.view(R)) === J(E.view(S)) && /^[A-Za-z0-9_-]+$/.test(S.acts) && S.acts.length < 6000) checked++;
		if (g === 2) {
			const n = E.countActions(S.seed, S.acts), half = E.replay(S.seed, S.acts, n >> 1);
			A(n > 4 && half.steps === n >> 1 && S.acts.startsWith(half.acts), 'a replay can stop at any action');
			const o = E.serialize(E.replay(S.seed, S.acts, 3));
			A(J(E.view(E.restore(JSON.parse(J(o))))) === J(E.view(E.replay(S.seed, S.acts, 3))), 'a saved run is restored as it was');
			A(E.restore({ ...o, score: o.score + 5000 }) === null && E.restore({ ...o, dict: 99 }) === null && E.restore(null) === null, 'a save that does not replay to what it claims, or was played with another dictionary, is not restored');
		}
	}
	A(checked === 14 && shops > 15, '14 runs, played and bought through, replay to the same table from seed + actions', [checked, shops]);
	A(E.replay('rp1', 'q') === null && E.replay('rp1', 'n') === null && E.replay('rp1', 'pCAA') === null && E.replay('bad seed', '') === null, 'a recipe that breaks a rule does not replay');
}
{
	const src = fs.readFileSync(path.join(ROOT, 'inkwell/js/engine.js'), 'utf8').replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
	A(!/Math\.random|Date\.|performance\.|document\.|window\.|fetch\(/.test(src), 'the engine uses no clock, no Math.random and no page (a run replays the same everywhere)');
}
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
