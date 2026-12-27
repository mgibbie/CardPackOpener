// deepvein_sim.mjs — bots that play whole Deepvein runs, to set its difficulty (Plans/DEEPVEIN_PLAN.md, section 2).
//   node tools/deepvein_sim.mjs [--runs=100] [--bot=careful|middling|random] [--shop=all|none|<charm id>] [--rev=N]
//                               [--no=<ids it never buys, with commas>] [--seed=sim] [--sweeps=300] [--quiet]
// A bot sees only what a player sees: view(S), never the wall. It plays every rules number.
//   careful    samples walls that agree with every number shown, takes each tile's odds from them, and weighs the ore
//              against the lamp and the streak. It reads better than most people do.
//   middling   looks at each open tile on its own: "2 ore in 4 closed tiles" is a half. It misses whatever takes two
//              numbers to work out.
//   random     digs anywhere, and goes up as soon as it may.
// Bots use every tool of the belt (rules 5): a drill down a rich column, coffee as the digs run out, timber on a long run of
// ore, sandbags where gas is likely, a flare or a sifter where nothing is sure. The random one only when it is out of digs.
// They weigh every charm of rules 6 by the tile it would score at (oreAt), ask the Dowsing Rod and use the Surveyor at the start
// of a wall, and break the Piggy Bank in the last shop.
// Rules 7: they weigh the new charms too (oreAt, gasCost), buy a Night Shift dig when nothing else is left, put the Apprentice
// under the best charm it can copy (SHADOW), and sell the Old Boot in the last shop.
// Rules 8: a Blaster's dynamite waits for a run of ore, and what is left of a run with Second Wind counts from a run of 2.
// From rules 7 on the careful one takes the charm it likes best first (TASTE), and sells its worst for a better one when full.
// Past the target a bot digs on while a tile's coins are worth the haul and the lamp it risks.
// In the shop a bot buys all it can (oil under 3 lamps only); --shop=<charm id> buys that charm and nothing else.
// It prints the runs won, how each level went, where runs ended, and how many digs were a choice (no certain ore, and
// not a certain empty tile).
import { pathToFileURL } from 'node:url';
import * as E from '../deepvein/js/engine.js';

/** A seeded stream of numbers: the same bot plays the same run twice. */
export function stream(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const hardAt = (V, i) => (V.hard ? V.hard[i] : '.');   // 'h' hard, 'g' cracked with gas inside, 'r' cracked and safe
const closed = (V) => V.cells.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0);
/** The open tiles that say something of closed ones. */
const telling = (V, i) => V.cells[i] && V.cells[i].k !== '*' && (V.cells[i].gas != null || V.cells[i].sum != null) && E.NEAR[i].some((j) => !V.cells[j]);
/** What the numbers call ore: ore, and fool's gold. */
const goldLeft = (V) => V.oresLeft + (V.fools || 0);
const steps = (a, b) => Math.max(Math.abs((a % E.W) - (b % E.W)), Math.abs(((a / E.W) | 0) - ((b / E.W) | 0)));
/** The closed tiles the Heart may be in, by every distance shown. */
const heartAt = (V) => (V.boss !== 'heart' || V.heart ? [] : closed(V).filter((i) => V.cells.every((c, j) => !c || c.far == null || c.far === steps(i, j))));
/** What a flare or a drill showed a closed tile to hold: a letter ('.' empty), or ''. */
const peeked = (V, i) => (V.peek && V.peek[i] !== ' ' ? V.peek[i] : '');
const isOre = (c) => !!E.ORES[c], looksOre = (c) => isOre(c) || c === 'f';
const row = (i) => (i / E.W) | 0, col = (i) => i % E.W;
/** The rows and columns a sifter counted: {n: ore still hidden, has(tile)}. */
const siftedLines = (V) => (!V.rows ? [] : [...V.rows.map((n, y) => ({ n, has: (i) => row(i) === y })), ...V.cols.map((n, x) => ({ n, has: (i) => col(i) === x }))].filter((l) => l.n != null));
/** The share of the ore not seen yet that is real (some may be fool's gold). */
const realShare = (V) => { const n = (f) => (V.peek ? [...V.peek].filter(f).length : 0); return Math.max(0, V.oresLeft - n(isOre)) / Math.max(1, goldLeft(V) - n(looksOre)); };
/** May this tile be dug at all (the Narrow Seam)? */
const mayDig = (V, i) => V.boss !== 'seam' || E.NEAR[i].some((j) => V.cells[j] && V.cells[j].k !== '#');

/** Does a single number mean gas alone? (The Loupe shows no ore there.) */
const noOre = (V, c) => !!V.kit && V.charms.includes('loupe') && !c.best;
/** The careful bot's odds: walls that agree with every number, found by swapping what two closed tiles hold. */
function sampled(V, sweeps, rnd) {
	const cov = closed(V), a = new Int8Array(E.TILES), fix = new Int8Array(E.TILES);   // a: 0 rock, 1 gas, 2 ore. fix: 1 known gas, 2 known safe, 3 known through and through
	const map = V.layout ? E.shapeMap(V) : null, w = (i, v) => (!map ? 1 : v === 2 ? ('oh'.includes(map[i]) ? 3 : 1) : v === 1 && map[i] === 'x' ? 3 : 1);
	const cons = V.cells.map((c, i) => i).filter((i) => telling(V, i)), need = {}, touch = {};   // need: [gas, ore, gas now, ore now]; ore -1 where one number is shown, -2 for "some"
	for (const i of cov) touch[i] = [];
	for (const i of cons) { const c = V.cells[i]; need[i] = c.sum != null ? (noOre(V, c) ? [c.sum, 0, 0, 0] : [c.sum, -1, 0, 0]) : [c.gas, c.some ? -2 : c.ore || 0, 0, 0]; for (const j of E.NEAR[i]) if (!V.cells[j]) touch[j].push(i); }
	siftedLines(V).forEach((l, k) => { const c = E.TILES + k; need[c] = [-1, l.n, 0, 0]; cons.push(c); for (const i of cov) if (l.has(i)) touch[i].push(c); });
	const shuffle = (l) => { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
	const loose = [], safe = []; let gas = V.gasLeft, gold = goldLeft(V);
	for (const i of cov) { const h = hardAt(V, i), p = peeked(V, i); if (p) { fix[i] = 3; a[i] = p === '*' ? 1 : looksOre(p) ? 2 : 0; gas -= a[i] === 1; gold -= a[i] === 2; } else if (h === 'g') { a[i] = 1; fix[i] = 1; gas--; } else if (h === 'r') { fix[i] = 2; safe.push(i); } else loose.push(i); }
	shuffle(loose); loose.slice(0, gas).forEach((i) => { a[i] = 1; }); shuffle([...loose.slice(gas), ...safe]).slice(0, gold).forEach((i) => { a[i] = 2; });
	const add = (c, v, d) => { if (v) need[c][need[c][1] === -1 ? 2 : v + 1] += d; };
	for (const i of cov) for (const c of touch[i]) add(c, a[i], 1);
	const off = (c) => (need[c][0] === -1 ? 0 : Math.abs(need[c][0] - need[c][2])) + (need[c][1] === -1 ? 0 : need[c][1] === -2 ? (need[c][3] > 0 ? 0 : 1) : Math.abs(need[c][1] - need[c][3]));
	const put = (i, v) => { for (const c of touch[i]) { add(c, a[i], -1); add(c, v, 1); } a[i] = v; };
	const G = new Float64Array(E.TILES), O = new Float64Array(E.TILES), mv = cov.filter((i) => fix[i] !== 1 && fix[i] !== 3), steps = sweeps * cov.length;
	let e = cons.reduce((n, c) => n + off(c), 0), n = 0;
	if (mv.length > 1) for (let s = 0; s < steps || (n < 40 && s < steps * 6); s++) {
		const T = s < steps * 0.25 ? 1.2 - (s / (steps * 0.25)) * 0.75 : 0.45;
		const i = mv[Math.floor(rnd() * mv.length)], j = mv[Math.floor(rnd() * mv.length)];
		if (a[i] !== a[j] && !(fix[i] === 2 && a[j] === 1) && !(fix[j] === 2 && a[i] === 1)) {
			const set = new Set([...touch[i], ...touch[j]]), ai = a[i], aj = a[j];
			let was = 0, is = 0;
			for (const c of set) was += off(c);
			put(i, aj); put(j, ai);
			for (const c of set) is += off(c);
			const p = Math.exp((was - is) / T) * (w(i, aj) * w(j, ai)) / (w(i, ai) * w(j, aj));
			if (p < 1 && rnd() >= p) { put(i, ai); put(j, aj); } else e += is - was;
		}
		if (s > steps * 0.25 && e === 0 && s % 5 === 0) { n++; for (const k of cov) { if (a[k] === 1) G[k]++; else if (a[k] === 2) O[k]++; } }
	}
	const real = realShare(V), sure = (i, k) => (k ? +(peeked(V, i) === '*') : +isOre(peeked(V, i)));
	return { cov: cov.filter((i) => mayDig(V, i)), g: (i) => (fix[i] === 3 ? sure(i, 1) : n ? G[i] / n : V.gasLeft / cov.length), o: (i) => (fix[i] === 3 ? sure(i, 0) : n ? O[i] / n * real : V.oresLeft / cov.length) };
}
/** The middling bot's odds: a closed tile is as likely as the open tiles beside it say, each read alone. */
function glanced(V) {
	const cov = closed(V), G = {}, O = {}, gold = goldLeft(V), share = V.gasLeft / Math.max(1, V.gasLeft + gold), real = realShare(V), lines = siftedLines(V).map((l) => ({ ...l, share: l.n / Math.max(1, cov.filter(l.has).length) }));
	for (const i of cov) {
		const says = E.NEAR[i].filter((j) => telling(V, j)).map((j) => { const c = V.cells[j], n = E.NEAR[j].filter((k) => !V.cells[k]).length; return c.sum == null ? [c.gas / n, c.some == null ? c.ore / n : c.some ? 1.5 / Math.max(1.5, n) : 0] : noOre(V, c) ? [c.sum / n, 0] : [c.sum * share / n, c.sum * (1 - share) / n]; });
		const read = (k, base) => (!says.length ? base : says.some((s) => s[k] === 0) ? 0 : says.some((s) => s[k] === 1) ? 1 : says.reduce((t, s) => t + s[k], 0) / says.length);
		for (const l of lines) if (l.has(i)) says.push([V.gasLeft / cov.length, l.share]);
		G[i] = read(0, V.gasLeft / cov.length); O[i] = read(1, gold / cov.length) * real;
		const p = peeked(V, i); if (p) { G[i] = +(p === '*'); O[i] = +isOre(p); }
		const h = hardAt(V, i); if (h === 'g') { G[i] = 1; O[i] = 0; } else if (h === 'r') G[i] = 0;
	}
	return { cov: cov.filter((i) => mayDig(V, i)), g: (i) => G[i], o: (i) => O[i] };
}
/** An average ore of a level: its Points, and its coins in the haul. */
const oreWorth = (() => {
	const m = {};
	return (V) => (m[(V.rev >= 3) + ':' + V.level] ??= (() => {
		const w = E.rulesOf(V.rev).makeWall('avg', V.level), ores = [...(w.wall || w)].filter((c) => E.ORES[c]), mean = (of) => ores.reduce((n, c) => n + of(c), 0) / ores.length;
		return { chips: mean((c) => E.ORES[c].chips), coins: mean((c) => E.HAUL[c]) };
	})());
})();
/** From rules 6: what digging a tile is worth in Points if there is ore in it, by the kinds it may be and by every charm that
 *  counts where or when an ore is dug. {gain, keep: what an empty dig there would cost the run} */
const RANK = { c: 0, s: 1, g: 2, m: 3 };
function oreAt(V, P, i) {
	const k = V.kit, num = (id) => E.num(V, id), has = (id) => V.charms.includes(id), step = 1 + num('prospector'), near = E.NEAR[i], told = peeked(V, i);
	let kinds = [...E.oreMix(V.level)];
	if (isOre(told)) kinds = [told];
	else {
		const best = has('loupe') ? near.map((j) => V.cells[j] && V.cells[j].best).filter(Boolean) : [], most = Math.min(3, ...best.map((b) => RANK[b]));
		kinds = kinds.filter((c) => RANK[c] <= most);
		if (best.length && near.some((j) => V.cells[j] && V.cells[j].best && E.NEAR[j].filter((x) => !V.cells[x] && P.o(x) > 0.05).length === 1)) kinds = ['csgm'[most]];
		if (k.rod && k.rod.far) { const d = steps(i, k.rod.at); if (d < k.rod.far) kinds = kinds.filter((c) => RANK[c] < 2); else if (d === k.rod.far) kinds = kinds.flatMap((c) => (RANK[c] > 1 ? [c, c, c] : [c])); }
		if (!kinds.length) kinds = ['c'];
	}
	const blind = has('faith') && !near.some((j) => V.cells[j] && !'#~'.includes(V.cells[j].k)), add = blind ? 1 + (E.FAITH - 1) * num('faith') : has('vein') && near.includes(k.last) ? 1 + (E.VEIN - 1) * num('vein') : 1;
	const silver = has('magpie') ? V.cells.filter((x) => x && x.k === 's').length * num('magpie') * E.oreChips(V, 's') : 0;
	const gas = has('geologist') ? near.reduce((n, j) => n + (V.cells[j] ? +(V.cells[j].k === '*') : P.g(j)), 0) : 0;
	const chain = new Set(!has('copper') ? [] : near.filter((j) => V.cells[j] && V.cells[j].k === 'c'));
	for (const a of chain) for (const j of E.NEAR[a]) if (V.cells[j] && V.cells[j].k === 'c') chain.add(j);
	let gain = 0;
	for (const c of kinds) {
		let chips = E.oreChips(V, c) + gas * E.geoOf(V.rev) * num('geologist') + (c === 'c' ? chain.size * E.oreChips(V, c) * num('copper') : 0) + (RANK[c] > 1 ? silver : 0) + (RANK[c] === k.rung ? num('twin') * (k.chips || 0) : 0), mult = V.mult + (add - 1) * step;
		if (has('ladder')) mult += num('ladder') * E.RUNG * (RANK[c] < k.rung + (V.rev >= 7 && k.rung >= 0 ? 1 : 0) ? 0 : k.climb + (k.rung >= 0 && RANK[c] > k.rung ? 1 : 0));
		if (V.digs === 1) mult *= 3 ** num('lastdig');
		if (has('lucky') && !V.cells.some((x) => x && isOre(x.k))) mult *= E.luckOf(V.rev) ** num('lucky');
		if (has('echopick') && k.run % E.pickOf(V.rev) === E.pickOf(V.rev) - 1) chips *= 1 + num('echopick');
		if (has('collector') && k.left.includes(c)) gain += 60;
		gain += chips * (has('cutter') && RANK[c] > 1 ? Math.max(k.top, mult) + 1 : mult) + Math.max(0, mult - k.top) * k.aside;
	}
	const run = has('steady') ? 0 : V.streak - (has('wind') ? E.windOf(V.rev, V.streak) : 0);
	return { gain: gain / kinds.length, lost: (run - num('patience')) * step };
}
/** What gas costs a bot under rules 7, in Points: a lamp, or what a charm makes of it. */
function gasCost(V, lamp) {
	if (V.rev < 7) return lamp;
	const dig = 45, had = (id) => E.num(V, id);
	if (had('pony') > V.kit.pony) return dig;
	if (V.kit.hits < had('canary')) return dig;
	if (had('candle') && V.digs > E.CANDLE + 1) lamp = Math.min(lamp, dig * (E.CANDLE + 1));
	return had('bottle') && !V.kit.hits && V.belt.length < E.BELT && V.lamps > 1 ? lamp * 0.6 : lamp;
}
/** The once-a-wall charms, at the start of a wall: an action, or null. */
function useKit(V, P) {
	const k = V.kit;
	if (k.survey && !V.reached) {
		const v = (i) => P.o(i) * oreAt(V, P, i).gain + (1 - P.o(i)) * E.NEAR[i].filter((j) => !V.cells[j]).length * 3, all = closed(V);
		return { t: 'survey', at: all.reduce((b, i) => (v(i) > v(b) ? i : b), all[0]) };
	}
	if (V.charms.includes('rod') && !k.rod && !V.reached) {
		const open = V.cells.map((c, i) => i).filter((i) => V.cells[i] && !'#~'.includes(V.cells[i].k)), mid = (i) => Math.abs(col(i) - 4) + Math.abs(row(i) - 3);
		return { t: 'rod', at: open.reduce((b, i) => (mid(i) < mid(b) ? i : b), open[0]) };
	}
	return null;
}
/** Past the target: the tile worth its risk, or up. */
function digOn(V, P, coins) {
	const twice = V.charms.includes('foreman'), lost = twice && !(E.num(V, 'canary') > V.kit.hits) ? 2 : 1;
	const cost = E.num(V, 'pony') > (V.kit ? V.kit.pony : 0) ? 1 : V.lamps <= lost ? 1e6 : V.haul + (V.lamps - lost === 1 ? 9 : 5) * lost;
	if (twice) coins *= E.FOREMAN_HAUL;
	let at = -1, best = 0;
	for (const i of P.cov) { const hard = hardAt(V, i) === 'h', v = P.o(i) * coins * (hard ? 0.5 : 1) - (hard || !P.g(i) ? 0 : P.g(i)) * cost - (V.boss === 'store' ? 1.5 : 0.5); if (v > best) { best = v; at = i; } }
	return at < 0 ? { a: { t: 'up' }, sure: '' } : { a: { t: 'dig', at }, sure: P.o(at) > 0.97 ? 'ore' : '', on: true };
}
/** What a careful or middling bot does with the belt before it digs at this tile: an action, or null. */
function useBelt(V, P, at, lamp) {
	const on = (id) => V.belt.includes(id), shut = (i) => i >= 0 && !V.cells[i], out = V.digs <= 0, o = at < 0 ? 0 : P.o(at), closedN = closed(V);
	const covers = (i) => [i, ...E.NEAR[i]].filter((j) => shut(j) && V.bags[j] !== '1');
	if (on('coffee') && V.digs <= 1) return { t: 'tool', id: 'coffee' };
	if (on('drill')) {   // the ore a drill is likely to meet before gas stops it
		let b = -1, most = out ? -1 : 1.4;
		for (const i of P.cov) {
			if (P.g(i) > 0.97 && peeked(V, i) + hardAt(V, i) !== '.') continue;
			let alive = 1, n = 0;
			for (const j of E.drillLine(i, (k) => V.cells[k] && '#~'.includes(V.cells[k].k))) { if (!shut(j)) continue; alive *= 1 - P.g(j); n += alive * P.o(j); }
			if (n > most) { most = n; b = i; }
		}
		if (b >= 0) return { t: 'tool', id: 'drill', at: b };
	}
	if (out || at < 0) return null;
	if (on('timber') && !V.timber && V.streak >= 2 && o < 0.9 && !V.charms.includes('steady')) return { t: 'tool', id: 'timber' };
	if (on('flare') && o > 0.25 && o < 0.8 && !peeked(V, at) && hardAt(V, at) !== 'g') return { t: 'tool', id: 'flare', at };
	if (on('sifter') && o < 0.7) {
		const news = (i) => closedN.reduce((n, j) => n + ((row(i) === row(j) && V.rows[row(i)] == null) || (col(i) === col(j) && V.cols[col(i)] == null) ? P.o(j) * (1 - P.o(j)) : 0), 0);
		const b = closedN.reduce((m, i) => (news(i) > news(m) ? i : m), closedN[0]);
		if (news(b) > 0.5) return { t: 'tool', id: 'sifter', at: b };
	}
	if (on('sandbag') && P.g(at) > 0.12 && V.bags[at] !== '1') {
		const risk = (i) => covers(i).reduce((n, j) => n + P.g(j), 0), b = [at, ...E.NEAR[at]].reduce((m, i) => (risk(i) > risk(m) ? i : m), at);
		if (risk(b) * lamp > 1.2 * 130) return { t: 'tool', id: 'sandbag', at: b };
	}
	return null;
}
/** What a bot does on the wall: {a: the action, sure: 'ore' | 'empty' | '' (nothing certain), on: past the target} */
export function move(V, { bot = 'careful', sweeps = 300, rnd }) {
	if (bot === 'random') {
		const c = closed(V).filter((i) => mayDig(V, i));
		if (V.digs <= 0 && !V.reached && !V.belt.some((x) => ['coffee', 'dynamite', 'drill'].includes(x))) return { a: { t: 'night' }, sure: '' };
		if (V.digs <= 0 && !V.reached) { const id = ['coffee', 'dynamite', 'drill'].find((x) => V.belt.includes(x)), ok = id === 'drill' ? c.filter((i) => peeked(V, i) !== '*' && hardAt(V, i) !== 'g') : closed(V); return { a: id === 'coffee' ? { t: 'tool', id } : { t: 'tool', id, at: ok[Math.floor(rnd() * ok.length)] }, sure: '' }; }
		return { a: V.reached ? { t: 'up' } : { t: 'dig', at: c[Math.floor(rnd() * c.length)] }, sure: '' };
	}
	const P = bot === 'middling' ? glanced(V) : sampled(V, sweeps, rnd), { chips: avg, coins } = oreWorth(V);
	const once = V.kit ? useKit(V, P) : null;
	if (once) return { a: once, sure: '' };
	if (V.reached) return digOn(V, P, coins);
	const lamp = gasCost(V, V.lamps <= 1 ? (V.digs <= 1 ? 100 : 1e6) : 130 + 60 * V.level * (4 - Math.min(3, V.lamps)) * 0.5);
	const line = V.charms.includes('shaft'), mirror = V.charms.includes('mirror') && V.kit.dug % E.MIRROR === E.MIRROR - 1;
	const heart = heartAt(V), short = V.score < V.target;
	const wanted = (i) => { if (V.boss !== 'fault') return true; const x = i % E.W, m = (E.W - 1) / 2; return (x <= m && V.halves[0] < V.half) || (x >= m && V.halves[1] < V.half); };
	let at = -1, best = -1e9;
	for (const i of P.cov) {
		if (V.boss === 'heart' && !short && !V.heart && !heart.includes(i)) continue;   // (only the Heart is left to find)
		const o = P.o(i) * (wanted(i) ? 1 : 0.15), hard = hardAt(V, i) === 'h', bag = V.bags && V.bags[i] === '1';
		const K = V.kit ? oreAt(V, P, i) : { gain: avg * V.mult, lost: V.mult - 1 };
		const v = (o * K.gain + o * avg * 1.5 - (hard ? 0 : P.g(i) * (bag ? 20 : lamp)) - (1 - o) * K.lost * avg * 0.8 + E.NEAR[i].filter((j) => !V.cells[j]).length * 0.6) * (hard ? 0.5 : 1)
			+ (heart.includes(i) ? 40 * V.mult / heart.length * (V.digs <= 4 ? 4 : 1) : 0)
			+ (line && E.makesLine(i, (j) => V.cells[j] && isOre(V.cells[j].k), V.rev) ? o * (V.rev >= 8 ? 30 : 15) : 0) + (mirror && !V.cells[E.opposite(i)] ? P.o(E.opposite(i)) * avg * V.mult : 0);
		if (v > best) { best = v; at = i; }
	}
	const tool = V.belt && V.belt.length ? useBelt(V, P, at, lamp) : null;
	if (tool) return { a: tool, sure: '' };
	const out = V.digs <= 0;
	if (out && E.nightLeft(V) && V.oresLeft) return { a: { t: 'night' }, sure: '' };
	// A Blaster's dynamite scores with the run: thrown where it opens the most ore, once a run is going (or nothing else is left).
	if (V.kit && V.dynamite > 0 && V.charms.includes('blaster')) {
		const n = (i) => [i, ...E.NEAR[i]].reduce((t, j) => t + (V.cells[j] ? 0 : P.o(j)), 0), b = V.cells.map((c, i) => i).reduce((m, i) => (n(i) > n(m) ? i : m), 0);
		if (out || (n(b) >= 2 && V.streak >= 3) || (n(b) >= 1.5 && P.o(at) < 0.55 && V.streak > 0)) return { a: { t: 'blast', at: b }, sure: '' };
	}
	// Dynamite, when the best dig is a poor one: for the gas it burns and the tiles it opens. The ore it takes at x1 is ore
	// the streak never gets, so not where what is left would no longer reach the target.
	if (V.dynamite > 0 && (out || (P.o(at) < 0.55 && short))) {
		const need = V.target - V.score, bank = V.oresLeft * avg;
		let most = out ? -1e9 : 60, b = -1;
		for (let i = 0; i < E.TILES; i++) {
			let x = 0, o = 0;
			if (out && [i, ...E.NEAR[i]].every((j) => V.cells[j])) continue;
			for (const j of [i, ...E.NEAR[i]]) if (!V.cells[j]) { o += P.o(j) * avg; x += P.g(j) * 45 + 9; }
			if (!out && (bank - o) * 1.7 < need - o) continue;
			x += out ? o * 5 + (heart.includes(i) ? 200 : 0) : o * (o >= need ? 3 : -0.2);
			if (x > most) { most = x; b = i; }
		}
		if (b >= 0) return { a: { t: 'blast', at: b }, sure: '' };
	}
	return { a: { t: 'dig', at }, sure: P.o(at) > 0.97 ? 'ore' : P.o(at) + P.g(at) < 0.03 ? 'empty' : '' };
}
/** Whom the Apprentice helps most, best first. */
const SHADOW = ['prospector', 'lucky', 'patience', 'vein', 'ladder', 'geologist', 'faith', 'strongbox', 'echopick', 'twin', 'magpie', 'tinker', 'oldmap', 'pack', 'canary', 'pony', 'copper', 'echo', 'night', 'collector', 'lastdig', 'wind', 'bottle', 'lastlamp'];
/** What the careful bot thinks of the charms (rules 7), best first; it sells the worst it has for a better one when its places are full. */
const TASTE = ['ladder', 'patience', 'steady', 'strongbox', 'prospector', 'cutter', 'bottle', 'vein', 'oldmap', 'twin', 'geologist', 'tinker', 'mirror', 'apprentice', 'pony', 'faith', 'canary', 'collector', 'pack', 'lastlamp', 'surveyor', 'foreman', 'firedamp', 'magpie', 'lucky', 'copper', 'echopick', 'lastdig', 'moth', 'boot', 'night', 'loupe', 'wind', 'shaft', 'candle', 'fossil', 'echo', 'blaster', 'piggy', 'rod'];
/** Buys what a bot buys, and goes down. (From rules 5 on: charms first, then the rest in the order shown; no: things it leaves.) */
export function shopping(S, shop = 'all', no = [], { careful = false, keep = '' } = {}) {
	const picky = careful && S.rev >= 7 && shop === 'all', like = (id) => (TASTE.indexOf(id) + 1 || 99);
	if (S.kit && S.level === E.LEVELS - 1 && S.charms.includes('piggy')) E.act(S, { t: 'sell', i: S.charms.indexOf('piggy') });
	if (S.rev >= 7) {
		const boot = S.charms.indexOf('boot'), gift = S.offers.some((o) => o && o.gift);
		if (boot >= 0 && (S.level === E.LEVELS - 1 || (gift && S.charms.length >= E.MAX_CHARMS))) E.act(S, { t: 'sell', i: boot });
		const at = S.charms.indexOf('fossil'); if (at >= 0 && S.level === E.LEVELS - 1 && !gift) E.act(S, { t: 'sell', i: at });
		if (gift && S.charms.length >= E.MAX_CHARMS) E.act(S, { t: 'sell', i: S.charms.reduce((b, c, i) => (E.charmsOf(S.rev)[c].price < E.charmsOf(S.rev)[S.charms[b]].price ? i : b), 0) });
	}
	const late = ['piggy', 'boot', 'fossil'];
	const first = (o) => (S.belt && o && o.t === 'charm' ? 0 : 1);
	for (let pass = 0; pass < 3 && shop !== 'none'; pass++) {
		if (picky) for (let k = 0; k < 2; k++) {
			const best = S.offers.filter((o) => o && o.t === 'charm' && !(late.includes(o.id) && S.level > 4)).sort((a, b) => like(a.id) - like(b.id))[0], worst = S.charms.filter((c) => c !== keep).sort((a, b) => like(b) - like(a))[0];
			if (!best || S.charms.length < E.MAX_CHARMS || like(best.id) + 8 > like(worst) || S.coins + E.sellPrice(S, worst) < best.price) break;
			E.act(S, { t: 'sell', i: S.charms.indexOf(worst) }); E.act(S, { t: 'buy', i: S.offers.indexOf(best) });
		}
		S.offers.map((o, i) => [o, i]).sort((a, b) => first(a[0]) - first(b[0]) || (picky && a[0] && b[0] && a[0].t === 'charm' && b[0].t === 'charm' ? like(a[0].id) - like(b[0].id) : 0)).forEach(([o, i]) => { if (o && !no.includes(o.id) && !(S.kit && late.includes(o.id) && S.level > 4) && !(o.id === 'timber' && S.charms.includes('steady')) && (shop !== 'all' ? o.id === shop : o.id !== 'oil' || S.lamps < 3)) E.act(S, { t: 'buy', i }); });
		if (shop !== 'all' || S.coins < E.rerollCost(S) + 6 || !E.act(S, { t: 'reroll' }).ok) break;
	}
	if (S.charms.includes('apprentice')) {
		const want = SHADOW.find((id) => S.charms.includes(id));
		for (let k = 0; k < E.MAX_CHARMS && want && E.copied(S) !== want; k++) E.act(S, { t: 'shift' });
	}
	E.act(S, { t: 'next' });
}
/** One whole run. see(what, S, move): 'begin' as a level opens, 'dig' before each action on the wall, 'level' when one ends. */
export function playRun(seed, { bot = 'careful', shop = 'all', rev = E.RULES_REV, sweeps = 300, no = [], see = () => {} } = {}) {
	const S = E.create(seed, rev), rnd = stream(E.hash(bot + ':' + seed));
	see('begin', S);
	while (S.phase === 'play' || S.phase === 'shop') {
		if (S.phase === 'shop') { shopping(S, shop, no, { careful: bot !== 'random' }); see('begin', S); continue; }
		const m = move(E.view(S), { bot, sweeps, rnd });
		see('dig', S, m);
		const r = E.act(S, m.a);
		if (!r.ok) throw new Error('the bot is stuck: ' + r.error + ' ' + JSON.stringify({ seed, acts: S.acts }));
		if (S.phase !== 'play') see('level', S);
	}
	return S;
}
/** Many runs, counted. */
export function measure({ runs = 100, seed = 'sim', ...how } = {}) {
	const L = Array.from({ length: E.LEVELS + 1 }, () => ({ reached: 0, cleared: 0, lost: 0, used: 0, left: 0, haul: 0, digs: 0, sure: 0 })), n = { runs, won: 0, acts: 0, blasts: 0, tools: {}, on: 0, gas: 0, why: {}, levels: L };
	for (let i = 0; i < runs; i++) {
		const S = playRun(seed + i, { ...how, see: (what, R, m) => {
			const l = L[R.level];
			if (what === 'begin') l.reached++;
			else if (what === 'dig') { if (m.a.t === 'blast') n.blasts++; else if (m.a.t === 'tool') n.tools[m.a.id] = (n.tools[m.a.id] || 0) + 1; else if (m.a.t === 'dig') { l.digs++; if (m.sure) l.sure++; if (m.on) n.on++; } }
			else if (R.phase === 'lost') { const w = R.last.why + (R.reached ? ' digging on' : ''); l.lost++; n.why[w] = (n.why[w] || 0) + 1; }
			else { l.cleared++; l.used += R.dug; l.left += R.digs; l.haul += R.haul || 0; }
		} });
		if (S.phase === 'won') n.won++;
		n.acts += E.countActions(S.seed, S.acts);
	}
	n.digs = L.reduce((t, l) => t + l.digs, 0); n.sure = L.reduce((t, l) => t + l.sure, 0);
	return n;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
	const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
	const runs = +arg('runs', 100), bot = arg('bot', 'careful'), shop = arg('shop', 'all'), rev = +arg('rev', E.RULES_REV);
	const t0 = Date.now(), pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(0) + '%', n = measure({ runs, bot, shop, rev, sweeps: +arg('sweeps', 300), no: arg('no', '').split(','), seed: arg('seed', 'sim') });
	console.log(`${bot}, shop ${shop}, rules ${rev}: ${runs} runs, won ${n.won} (${(100 * n.won / runs).toFixed(1)}%), ${(n.acts / runs).toFixed(0)} actions a run, ${pc(n.digs - n.sure, n.digs)} of digs a choice, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
	if (!process.argv.includes('--quiet')) {
		n.levels.slice(1).forEach((x, i) => { const c = Math.max(1, x.cleared); console.log(`  level ${i + 1}: reached ${x.reached}, cleared ${pc(x.cleared, x.reached)}, runs ending here ${pc(x.lost, runs)}, digs used ${(x.used / c).toFixed(1)}, left ${(x.left / c).toFixed(1)}, haul ${(x.haul / c).toFixed(1)}, choices ${pc(x.digs - x.sure, x.digs)}`); });
		console.log(`  lost to ${JSON.stringify(n.why)}; ${n.blasts} blasts, tools ${JSON.stringify(n.tools)}, ${n.on} digs past the target`);
	}
}
