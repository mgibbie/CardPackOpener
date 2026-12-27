// deepvein_sim.mjs — bots that play whole Deepvein runs, to set its difficulty (Plans/DEEPVEIN_PLAN.md, section 2).
//   node tools/deepvein_sim.mjs [--runs=100] [--bot=careful|middling|random] [--shop=all|none|<charm id>] [--rev=N]
//                               [--seed=sim] [--sweeps=700] [--quiet]
// A bot sees only what a player sees: view(S), never the wall.
//   careful    samples walls that agree with every number shown, takes each tile's odds from them, and weighs the ore
//              against the lamp and the streak. It reads better than most people do.
//   middling   looks at each open tile on its own: "2 ore in 4 closed tiles" is a half. It misses whatever takes two
//              numbers to work out.
//   random     digs anywhere.
// In the shop a bot buys all it can (oil under 3 lamps only); --shop=<charm id> buys that charm and nothing else.
// It prints the runs won, how each level went, and how many digs were a certainty.
import { pathToFileURL } from 'node:url';
import * as E from '../deepvein/js/engine.js';

/** A seeded stream of numbers: the same bot plays the same run twice. */
export function stream(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/** The careful bot's odds: walls that agree with every number, found by swapping what two closed tiles hold. */
function sampled(V, sweeps, rnd) {
	const cov = [], open = []; V.cells.forEach((c, i) => (c ? open : cov).push(i));
	const a = new Int8Array(E.TILES);   // 0 rock, 1 gas, 2 ore
	const cons = open.filter((i) => E.NEAR[i].some((j) => !V.cells[j])), need = {}, touch = {};
	for (const i of cov) touch[i] = [];
	for (const i of cons) { need[i] = [V.cells[i].gas, V.cells[i].ore, 0, 0]; for (const j of E.NEAR[i]) if (!V.cells[j]) touch[j].push(i); }
	const mix = cov.slice(); for (let i = mix.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [mix[i], mix[j]] = [mix[j], mix[i]]; }
	mix.forEach((i, k) => { a[i] = k < V.gasLeft ? 1 : k < V.gasLeft + V.oresLeft ? 2 : 0; });
	for (const i of cov) for (const c of touch[i]) if (a[i]) need[c][a[i] + 1]++;
	const off = (c) => Math.abs(need[c][0] - need[c][2]) + Math.abs(need[c][1] - need[c][3]);
	const put = (i, v) => { for (const c of touch[i]) { if (a[i]) need[c][a[i] + 1]--; if (v) need[c][v + 1]++; } a[i] = v; };
	const G = new Float64Array(E.TILES), O = new Float64Array(E.TILES), steps = sweeps * cov.length;
	let e = cons.reduce((n, c) => n + off(c), 0), n = 0;
	for (let s = 0; s < steps || (n < 40 && s < steps * 6); s++) {
		const T = s < steps * 0.25 ? 1.2 - (s / (steps * 0.25)) * 0.75 : 0.45;
		const i = cov[Math.floor(rnd() * cov.length)], j = cov[Math.floor(rnd() * cov.length)];
		if (a[i] !== a[j]) {
			const set = new Set([...touch[i], ...touch[j]]), ai = a[i], aj = a[j];
			let was = 0, is = 0;
			for (const c of set) was += off(c);
			put(i, aj); put(j, ai);
			for (const c of set) is += off(c);
			if (is > was && rnd() >= Math.exp((was - is) / T)) { put(i, ai); put(j, aj); } else e += is - was;
		}
		if (s > steps * 0.25 && e === 0 && s % 5 === 0) { n++; for (const k of cov) { if (a[k] === 1) G[k]++; else if (a[k] === 2) O[k]++; } }
	}
	return { cov, g: (i) => (n ? G[i] / n : V.gasLeft / cov.length), o: (i) => (n ? O[i] / n : V.oresLeft / cov.length) };
}
/** The middling bot's odds: a closed tile is as likely as the open tiles beside it say, each read alone. */
function glanced(V) {
	const cov = V.cells.map((c, i) => (c ? -1 : i)).filter((i) => i >= 0), G = {}, O = {};
	for (const i of cov) {
		const says = E.NEAR[i].filter((j) => V.cells[j]).map((j) => { const n = E.NEAR[j].filter((k) => !V.cells[k]).length; return [V.cells[j].gas / n, V.cells[j].ore / n]; });
		const read = (k, base) => (!says.length ? base : says.some((s) => s[k] === 0) ? 0 : says.some((s) => s[k] === 1) ? 1 : says.reduce((t, s) => t + s[k], 0) / says.length);
		G[i] = read(0, V.gasLeft / cov.length); O[i] = read(1, V.oresLeft / cov.length);
	}
	return { cov, g: (i) => G[i], o: (i) => O[i] };
}
const oreWorth = (() => { const m = {}; return (V) => (m[V.level] ??= (() => { const w = [...E.makeWall('avg', V.level)].filter((c) => E.ORES[c]); return w.reduce((n, c) => n + E.ORES[c].chips, 0) / w.length; })()); })();
/** What a bot does on the wall: {a: the action, sure: 'ore' | 'empty' | '' (nothing certain)} */
export function move(V, { bot = 'careful', sweeps = 700, rnd }) {
	if (bot === 'random') { const c = V.cells.map((x, i) => (x ? -1 : i)).filter((i) => i >= 0); return { a: { t: 'dig', at: c[Math.floor(rnd() * c.length)] }, sure: '' }; }
	const P = bot === 'middling' ? glanced(V) : sampled(V, sweeps, rnd), avg = oreWorth(V);
	const lamp = V.lamps <= 1 ? 1e6 : 130 + 60 * V.level * (4 - Math.min(3, V.lamps)) * 0.5;
	let at = -1, best = -1e9;
	for (const i of P.cov) {
		const o = P.o(i), v = o * avg * V.mult + o * avg * 1.5 - P.g(i) * lamp - (1 - o) * (V.mult - 1) * avg * 0.8 + E.NEAR[i].filter((j) => !V.cells[j]).length * 0.6;
		if (v > best) { best = v; at = i; }
	}
	if (V.dynamite > 0 && P.o(at) < 0.6) {
		let most = 60, b = -1;
		for (let i = 0; i < E.TILES; i++) { let x = 0; for (const j of [i, ...E.NEAR[i]]) if (!V.cells[j]) x += P.o(j) * avg + P.g(j) * 25; if (x > most) { most = x; b = i; } }
		if (b >= 0) return { a: { t: 'blast', at: b }, sure: '' };
	}
	return { a: { t: 'dig', at }, sure: P.o(at) > 0.97 ? 'ore' : P.o(at) + P.g(at) < 0.03 ? 'empty' : '' };
}
/** Buys what a bot buys, and goes down. */
export function shopping(S, shop = 'all') {
	for (let pass = 0; pass < 3 && shop !== 'none'; pass++) {
		S.offers.forEach((o, i) => { if (o && (shop !== 'all' ? o.id === shop : o.id !== 'oil' || S.lamps < 3)) E.act(S, { t: 'buy', i }); });
		if (shop !== 'all' || S.coins < E.rerollCost(S) + 6 || !E.act(S, { t: 'reroll' }).ok) break;
	}
	E.act(S, { t: 'next' });
}
/** One whole run. see(what, S, more): 'dig' before each action on the wall, 'level' when one ends. */
export function playRun(seed, { bot = 'careful', shop = 'all', rev = E.RULES_REV, sweeps = 700, see = () => {} } = {}) {
	const S = E.create(seed, rev), rnd = stream(E.hash(bot + ':' + seed));
	while (S.phase === 'play' || S.phase === 'shop') {
		if (S.phase === 'shop') { shopping(S, shop); continue; }
		const m = move(E.view(S), { bot, sweeps, rnd });
		see('dig', S, m);
		const r = E.act(S, m.a);
		if (!r.ok) throw new Error('the bot is stuck: ' + r.error + ' ' + JSON.stringify({ seed, acts: S.acts }));
		if (S.phase !== 'play') see('level', S);
	}
	return S;
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
	const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
	const runs = +arg('runs', 100), bot = arg('bot', 'careful'), shop = arg('shop', 'all'), rev = +arg('rev', E.RULES_REV), sweeps = +arg('sweeps', 700), seed = arg('seed', 'sim');
	const L = Array.from({ length: E.LEVELS + 1 }, () => ({ reached: 0, cleared: 0, digs: 0, left: 0, mult: 0, top: 0 })), n = { digs: 0, ore: 0, empty: 0, foundOre: 0, gas: 0, blasts: 0, why: {}, acts: 0, won: 0 };
	const t0 = Date.now(), pc = (a, b) => (100 * a / Math.max(1, b)).toFixed(0) + '%';
	for (let i = 0; i < runs; i++) {
		const S = playRun(seed + i, { bot, shop, rev, sweeps, see: (what, R, m) => {
			const l = L[R.level];
			if (what === 'dig') { if (R.n === 0 || R.last.level !== R.level) { l.reached++; l.top = 0; } if (m.a.t === 'blast') n.blasts++; else { n.digs++; if (m.sure) n[m.sure]++; } l.top = Math.max(l.top, R.last && R.last.level === R.level ? R.last.mult : 0); return; }
			if (R.last.hit) n.gas++;
			if (R.phase !== 'lost') { l.cleared++; l.digs += R.dug; l.left += R.digs; l.mult += Math.max(l.top, R.last.mult); } else n.why[R.last.why] = (n.why[R.last.why] || 0) + 1;
		} });
		if (S.phase === 'won') n.won++;
		n.acts += E.countActions(S.seed, S.acts);
	}
	console.log(`${bot}, shop ${shop}, rules ${rev}: ${runs} runs, won ${n.won} (${(100 * n.won / runs).toFixed(1)}%), ${(n.acts / runs).toFixed(0)} actions a run, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
	if (!process.argv.includes('--quiet')) {
		for (let l = 1; l <= E.LEVELS; l++) { const x = L[l], c = Math.max(1, x.cleared); console.log(`  level ${l}: reached ${x.reached}, cleared ${pc(x.cleared, x.reached)}, digs used ${(x.digs / c).toFixed(1)}, left ${(x.left / c).toFixed(1)}, best Mult ${(x.mult / c).toFixed(1)}`); }
		console.log(`  lost to ${JSON.stringify(n.why)}; of ${n.digs} digs ${pc(n.ore, n.digs)} were a certain ore, ${pc(n.empty, n.digs)} a certain empty, ${pc(n.digs - n.ore - n.empty, n.digs)} a choice; ${n.blasts} blasts`);
	}
}
