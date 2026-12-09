// engine.js — Inkwell's rules (owner, 2026-12-09: a single-player word run, watched live, replayed, in the Balatro
// look). Pure and deterministic from a seed and the dictionary it is given: no DOM, no clock, no Math.random.
//
// A run is 8 levels. In a level you hold a hand of letter tiles drawn from your bag, and have a few words to play and
// a few redraws. A word scores Chips (its letters) x Mult (its length). Reach the level's target and you are paid
// coins for the shop: charms (up to 5 standing rules), quills (a word length scores more, for the run) and special
// tiles (added to your bag). Miss a target and the run is over.
//
//   setWords(iterable, version)   the dictionary (inkwell/data/words_v<version>.txt); a run records its version
//   create(seed) -> S             act(S, action) -> {ok, error?, play?}     view(S) / label(S) / preview(S, at)
//   serialize(S) / restore(o)     replay(seed, actions, upTo?) -> S
//
// An action: {t:'play', at:[hand positions, in word order]} {t:'swap', at:[positions]} {t:'skip'}
//            {t:'buy', i} {t:'reroll'} {t:'sell', i} {t:'next'}
// A run's recipe is its seed and its actions packed as text (S.acts): 'p'+n+positions, 'x'+n+positions, 'k',
// 'b'+offer, 'r', 's'+charm, 'n'.
export const RULES_REV = 1;
export const LEVELS = 8, HAND = 8, PLAYS = 4, SWAPS = 3, SWAP_MAX = 5, MAX_CHARMS = 5, OFFERS = 3, REROLL = 2, MIN_WORD = 2, MAX_WORD = 8;
export const TARGETS = Object.freeze([400, 600, 850, 1200, 1700, 2400, 3300, 4500]);

// the bag a run starts with: 72 tiles
const BAG = 'EEEEEEEEAAAAAAIIIIIOOOOOUUUTTTTTNNNNRRRRSSSSLLLDDDGGHHMMCCPPBBFWYYKVJXQZ';
export const START_BAG = BAG;
const CHIP_GROUPS = [['EAIONRTLSU', 10], ['DG', 15], ['BCMP', 20], ['FHVWY', 25], ['K', 30], ['JX', 45], ['QZ', 55]];
export const CHIPS = Object.freeze(Object.fromEntries(CHIP_GROUPS.flatMap(([ls, n]) => [...ls].map((l) => [l, n]))));
export const LEN_MULT = Object.freeze([0, 0, 1, 2, 3, 5, 7, 10, 14]);   // by word length
export const QUILL = Object.freeze({ chips: 10, mult: (len) => 1 + Math.floor(len / 3), price: 4 });   // one quill level, for a length
export const TILE_KINDS = Object.freeze({
	g: { id: 'g', name: 'Gilded', price: 4, text: 'x1.5 Mult when it is in a word' },
	h: { id: 'h', name: 'Heavy', price: 3, text: '+25 Chips when it is in a word' },
});
export const CHARMS = Object.freeze({
	vowels: { id: 'vowels', name: 'Open Vowels', price: 5, text: '+6 Chips for every vowel in a word' },
	hard: { id: 'hard', name: 'Hard Edges', price: 6, text: '+2 Mult for every J, K, Q, V, W, X or Z in a word' },
	long: { id: 'long', name: 'Long Hand', price: 7, text: 'A word of 6 letters or more scores x1.5 Mult' },
	short: { id: 'short', name: 'Short Story', price: 5, text: 'A word of 2 or 3 letters scores +5 Mult' },
	double: { id: 'double', name: 'Double Take', price: 6, text: 'A word with the same letter twice in a row scores x2 Mult' },
	first: { id: 'first', name: 'Opening Line', price: 6, text: 'The first word of a level scores x2 Mult' },
	last: { id: 'last', name: 'Last Word', price: 6, text: 'Your last word of a level scores x3 Mult' },
	ink: { id: 'ink', name: 'Spare Ink', price: 5, text: '+1 redraw every level' },
	page: { id: 'page', name: 'Extra Page', price: 7, text: '+1 word every level' },
	bookends: { id: 'bookends', name: 'Bookends', price: 6, text: 'A word that starts and ends with the same letter scores x2 Mult' },
	plural: { id: 'plural', name: 'Plural', price: 5, text: 'A word that ends in S scores +40 Chips' },
	bighand: { id: 'bighand', name: 'Big Hand', price: 7, text: 'Hold 1 more tile' },
	piggy: { id: 'piggy', name: 'Piggy Bank', price: 6, text: 'Clearing a level pays +1 coin for every 5 coins you hold (5 at most)' },
});
export const STARS = Object.freeze({ PER_LEVEL: 5, WIN: 20 });
export const starsFor = (S) => { const cleared = S.phase === 'won' ? LEVELS : S.level - 1; return cleared * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0); };

// ---------- the dictionary ----------
let WORDS = null, WORDS_V = 0;
export function setWords(list, version) { WORDS = list instanceof Set ? list : new Set(list); WORDS_V = version | 0; }
export const wordsVersion = () => WORDS_V;
export const isWord = (w) => !!WORDS && WORDS.has(String(w).toLowerCase());
export const DICT_VERSION = 1;   // the file this build ships: inkwell/data/words_v1.txt

// ---------- numbers ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

// ---------- scoring ----------
const has = (S, id) => S.charms.includes(id);
export const handSize = (S) => HAND + (has(S, 'bighand') ? 1 : 0);
export const playsFor = (S) => PLAYS + (has(S, 'page') ? 1 : 0);
export const swapsFor = (S) => SWAPS + (has(S, 'ink') ? 1 : 0);
export const target = (S) => TARGETS[S.level - 1];
export const rerollCost = (S) => REROLL + S.rerolls;
/**
 * What a word of these tiles scores. tiles: [{l, k}]; ctx: {charms, quills, first, last}.
 * -> {word, chips, mult, score, lines: [text]}   (lines: how it added up, for the table)
 */
export function scoreWord(tiles, ctx) {
	const charms = ctx.charms || [], on = (id) => charms.includes(id);
	const word = tiles.map((t) => t.l).join(''), n = word.length, q = (ctx.quills && ctx.quills[n]) | 0;
	let chips = 0, mult = LEN_MULT[n] || 0;
	const lines = [];
	for (const t of tiles) chips += CHIPS[t.l] + (t.k === 'h' ? 25 : 0);
	lines.push(n + ' letters: ' + chips + ' Chips x ' + mult + ' Mult');
	if (q) { chips += q * QUILL.chips; mult += q * QUILL.mult(n); lines.push('Quill of ' + n + ' (level ' + q + '): +' + q * QUILL.chips + ' Chips, +' + q * QUILL.mult(n) + ' Mult'); }
	if (on('vowels')) { const v = [...word].filter((c) => 'AEIOU'.includes(c)).length; if (v) { chips += 6 * v; lines.push('Open Vowels: +' + 6 * v + ' Chips'); } }
	if (on('plural') && word[n - 1] === 'S') { chips += 40; lines.push('Plural: +40 Chips'); }
	if (on('hard')) { const h = [...word].filter((c) => 'JKQVWXZ'.includes(c)).length; if (h) { mult += 2 * h; lines.push('Hard Edges: +' + 2 * h + ' Mult'); } }
	if (on('short') && n <= 3) { mult += 5; lines.push('Short Story: +5 Mult'); }
	const gilded = tiles.filter((t) => t.k === 'g').length;
	for (let i = 0; i < gilded; i++) mult *= 1.5;
	if (gilded) lines.push('Gilded x' + gilded + ': x1.5 Mult each');
	if (on('long') && n >= 6) { mult *= 1.5; lines.push('Long Hand: x1.5 Mult'); }
	if (on('double') && /(.)\1/.test(word)) { mult *= 2; lines.push('Double Take: x2 Mult'); }
	if (on('bookends') && word[0] === word[n - 1]) { mult *= 2; lines.push('Bookends: x2 Mult'); }
	if (on('first') && ctx.first) { mult *= 2; lines.push('Opening Line: x2 Mult'); }
	if (on('last') && ctx.last) { mult *= 3; lines.push('Last Word: x3 Mult'); }
	mult = Math.round(mult * 100) / 100;
	return { word, chips, mult, score: Math.floor(chips * mult), lines };
}

// ---------- a run ----------
function draw(S) {
	while (S.hand.length < handSize(S) && S.bag.length) { const i = Math.floor(roll(S) * S.bag.length); S.hand.push(S.bag[i]); S.bag.splice(i, 1); }
}
function deal(S) { S.bag = S.tiles.map((_, i) => i); S.hand = []; draw(S); }
function makeOffers(S) {
	const out = [], taken = new Set(S.charms);
	for (let i = 0; i < OFFERS; i++) {
		const free = Object.values(CHARMS).filter((c) => !taken.has(c.id)), r = roll(S);
		if (r < 0.4 && free.length) { const c = free[Math.floor(roll(S) * free.length)]; taken.add(c.id); out.push({ t: 'charm', id: c.id, price: c.price }); }
		else if (r < 0.7) { const len = 3 + Math.floor(roll(S) * 6); out.push({ t: 'quill', len, price: QUILL.price }); }
		else { const k = roll(S) < 0.5 ? 'g' : 'h', l = BAG[Math.floor(roll(S) * BAG.length)]; out.push({ t: 'tile', l, k, price: TILE_KINDS[k].price }); }
	}
	return out;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s || !WORDS) return null;
	const S = { v: 1, rev: RULES_REV, dict: WORDS_V, seed: s, level: 1, phase: 'play', tiles: [...BAG].map((l) => ({ l, k: '' })), bag: [], hand: [], charms: [], quills: {},
		coins: 4, score: 0, total: 0, best: 0, bestWord: '', plays: PLAYS, swaps: SWAPS, played: 0, n: 0, offers: [], rerolls: 0, rs: hash('inkwell:' + s), acts: '', last: null };
	deal(S);
	return S;
}
const positions = (S, at, max) => Array.isArray(at) && at.length >= 1 && at.length <= max && at.every((p) => Number.isInteger(p) && p >= 0 && p < S.hand.length) && new Set(at).size === at.length;
/** What these hand positions would score as a word, without playing it. -> {word, valid, chips, mult, score, lines} | null */
export function preview(S, at) {
	if (!S || S.phase !== 'play' || !positions(S, at, MAX_WORD)) return null;
	const tiles = at.map((p) => S.tiles[S.hand[p]]);
	const sc = scoreWord(tiles, { charms: S.charms, quills: S.quills, first: S.played === 0, last: S.plays === 1 });
	return { ...sc, valid: tiles.length >= MIN_WORD && isWord(sc.word) };
}
const take = (S, at) => { const gone = new Set(at); S.hand = S.hand.filter((_, p) => !gone.has(p)); draw(S); };
const packAt = (at) => A64[at.length] + at.map((p) => A64[p]).join('');

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (a.t === 'play' || a.t === 'swap' || a.t === 'skip') {
		if (S.phase !== 'play') return no('not now');
		if (a.t === 'swap') {
			if (S.swaps <= 0) return no('no redraws left');
			if (!positions(S, a.at, SWAP_MAX)) return no('pick 1 to ' + SWAP_MAX + ' tiles to redraw');
			if (!S.bag.length) return no('your bag is empty');
			S.swaps--; take(S, a.at); S.acts += 'x' + packAt(a.at);
			return { ok: true };
		}
		let play = null;
		if (a.t === 'play') {
			const p = preview(S, a.at);
			if (!p) return no('pick the tiles of a word');
			if (p.word.length < MIN_WORD) return no('a word is 2 letters or more');
			if (!p.valid) return no(p.word + ' is not in the dictionary');
			play = p;
			S.score += p.score; S.total += p.score;
			if (p.score > S.best) { S.best = p.score; S.bestWord = p.word; }
			S.n++;
			S.last = { n: S.n, level: S.level, word: p.word, tiles: a.at.map((q) => ({ ...S.tiles[S.hand[q]] })), chips: p.chips, mult: p.mult, score: p.score, lines: p.lines, pay: 0 };
			take(S, a.at); S.acts += 'p' + packAt(a.at);
		} else S.acts += 'k';
		S.plays--; S.played++;
		if (S.score >= target(S)) {
			const pay = 4 + 2 * S.plays + (has(S, 'piggy') ? Math.min(5, Math.floor(S.coins / 5)) : 0);
			S.coins += pay; if (S.last && play) S.last.pay = pay;
			if (S.level >= LEVELS) S.phase = 'won'; else { S.phase = 'shop'; S.rerolls = 0; S.offers = makeOffers(S); }
		} else if (S.plays <= 0) S.phase = 'lost';
		return { ok: true, play };
	}
	if (S.phase !== 'shop') return no('not now');
	if (a.t === 'buy') {
		const i = a.i | 0, o = S.offers[i];
		if (!o || i !== +a.i) return no('nothing there');
		if (S.coins < o.price) return no('not enough coins');
		if (o.t === 'charm') { if (S.charms.length >= MAX_CHARMS) return no('no room: sell a charm first'); S.charms.push(o.id); }
		else if (o.t === 'quill') S.quills[o.len] = (S.quills[o.len] | 0) + 1;
		else S.tiles.push({ l: o.l, k: o.k });
		S.coins -= o.price; S.offers[i] = null; S.acts += 'b' + A64[i];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		const cost = rerollCost(S);
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; S.rerolls++; S.offers = makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'sell') {
		const i = a.i | 0, id = S.charms[i];
		if (!id || i !== +a.i) return no('nothing there');
		S.charms.splice(i, 1); S.coins += Math.floor(CHARMS[id].price / 2); S.acts += 's' + A64[i];
		return { ok: true };
	}
	if (a.t === 'next') {
		S.level++; S.phase = 'play'; S.score = 0; S.played = 0; S.plays = playsFor(S); S.swaps = swapsFor(S); S.offers = []; S.acts += 'n';
		deal(S);
		return { ok: true };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): the hand, not the order the bag will come in. */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, dict: S.dict, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase,
		hand: S.hand.map((id) => ({ id, ...S.tiles[id] })), bag: S.bag.length, tiles: S.tiles.length, charms: S.charms.slice(), quills: { ...S.quills },
		coins: S.coins, score: S.score, target: target(S), total: S.total, best: S.best, bestWord: S.bestWord, plays: S.plays, swaps: S.swaps, played: S.played, n: S.n,
		offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: rerollCost(S), last: S.last ? { ...S.last, tiles: S.last.tiles.map((t) => ({ ...t })), lines: S.last.lines.slice() } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + (S.phase === 'shop' ? ' · shop' : ' · ' + fmt(S.score) + ' / ' + fmt(target(S)));
}
export const serialize = (S) => JSON.parse(JSON.stringify(S));
export function restore(o) {
	if (!o || typeof o !== 'object' || o.v !== 1 || !cleanSeed(o.seed) || typeof o.acts !== 'string' || o.dict !== WORDS_V) return null;
	const S = replay(o.seed, o.acts);   // a save is trusted only as far as its recipe replays
	return S && S.phase === o.phase && S.level === o.level && S.score === o.score ? S : null;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	const many = () => { const c = idx(), at = []; for (let i = 0; i < c; i++) at.push(idx()); return at; };
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'p') a = { t: 'play', at: many() };
		else if (c === 'x') a = { t: 'swap', at: many() };
		else if (c === 'k') a = { t: 'skip' };
		else if (c === 'b') a = { t: 'buy', i: idx() };
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 's') a = { t: 'sell', i: idx() };
		else if (c === 'n') a = { t: 'next' };
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
