// engine.js — Shadow Circuit's rules (owner, 2026-12-09: a single-player auto-battler against "shadow" teams saved from
// other players' runs, watched live, replayed, in the Balatro look). Pure and deterministic from a seed, the roster it
// is given and the teams it is told to fight: no DOM, no clock, no Math.random.
//
// A run: you buy monsters for coins and line up to 5 of them, front to back. Then you fight a team another player
// fielded at the same point of their own run (or, when there is none, a house team). The fight plays itself. Win 8
// fights before you lose 3 and the run is cleared.
//
//   setRoster(rows, version)   the monsters (shadowcircuit/data/roster_v<version>.json); a run records its version
//   create(seed) -> S          act(S, action) -> {ok, error?, battle?}     view(S) / label(S)
//   simulate(mine, foe, bseed) -> a whole fight, the same every time for the same teams and number
//   houseTeam(seed, round) -> the team met when no shadow is on hand
//   serialize(S) / restore(o)  replay(seed, actions, upTo?) -> S
//
// An action: {t:'buy', i, at?} {t:'sell', at} {t:'move', a, b} {t:'train', at} {t:'reroll'} {t:'fight', foe:[{r, lv}], by?}
// A unit is {r: its place in the roster, lv: 1..3}. A run's recipe is its seed and its actions packed as text (S.acts):
// 'b'+offer+slot, 's'+slot, 'm'+a+b, 't'+slot, 'r', 'f'+n+(r, r, lv)*n. The team fought is part of the recipe, so a
// replay needs nothing from the server.
export const RULES_REV = 1;
export const LEVELS = 8;        // fights to win
export const HEARTS = 3, SLOTS = 5, OFFERS = 5, REROLL = 1, START_COINS = 10, ROUND_COINS = 8, WIN_COINS = 2, MAX_LV = 3, MAX_ROUNDS = 30;
export const LV_MULT = Object.freeze([0, 1, 1.5, 2.2]);
export const TYPES = Object.freeze(['Normal', 'Fire', 'Water', 'Electric', 'Grass', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy']);
// what each type's attacks do against each type: strong (x2), weak (x0.5), none (x0.25 here: a fight must end)
const CHART = {
	Normal: [[], ['Rock', 'Steel'], ['Ghost']], Fire: [['Grass', 'Ice', 'Bug', 'Steel'], ['Fire', 'Water', 'Rock', 'Dragon'], []],
	Water: [['Fire', 'Ground', 'Rock'], ['Water', 'Grass', 'Dragon'], []], Electric: [['Water', 'Flying'], ['Electric', 'Grass', 'Dragon'], ['Ground']],
	Grass: [['Water', 'Ground', 'Rock'], ['Fire', 'Grass', 'Poison', 'Flying', 'Bug', 'Dragon', 'Steel'], []], Ice: [['Grass', 'Ground', 'Flying', 'Dragon'], ['Fire', 'Water', 'Ice', 'Steel'], []],
	Fighting: [['Normal', 'Ice', 'Rock', 'Dark', 'Steel'], ['Poison', 'Flying', 'Psychic', 'Bug', 'Fairy'], ['Ghost']], Poison: [['Grass', 'Fairy'], ['Poison', 'Ground', 'Rock', 'Ghost'], ['Steel']],
	Ground: [['Fire', 'Electric', 'Poison', 'Rock', 'Steel'], ['Grass', 'Bug'], ['Flying']], Flying: [['Grass', 'Fighting', 'Bug'], ['Electric', 'Rock', 'Steel'], []],
	Psychic: [['Fighting', 'Poison'], ['Psychic', 'Steel'], ['Dark']], Bug: [['Grass', 'Psychic', 'Dark'], ['Fire', 'Fighting', 'Poison', 'Flying', 'Ghost', 'Steel', 'Fairy'], []],
	Rock: [['Fire', 'Ice', 'Flying', 'Bug'], ['Fighting', 'Ground', 'Steel'], []], Ghost: [['Psychic', 'Ghost'], ['Dark'], ['Normal']],
	Dragon: [['Dragon'], ['Steel'], ['Fairy']], Dark: [['Psychic', 'Ghost'], ['Fighting', 'Dark', 'Fairy'], []],
	Steel: [['Ice', 'Rock', 'Fairy'], ['Fire', 'Water', 'Electric', 'Steel'], []], Fairy: [['Fighting', 'Dragon', 'Dark'], ['Fire', 'Poison', 'Steel'], []],
};
/** How hard a type hits a monster of these types: 4, 2, 1, 0.5, 0.25... */
export function effect(type, types) { let m = 1; const c = CHART[type]; if (!c) return 1; for (const t of types) { if (c[0].includes(t)) m *= 2; else if (c[1].includes(t)) m *= 0.5; else if (c[2].includes(t)) m *= 0.25; } return m; }
// what a monster's FIRST type gives it in a fight
export const TRAITS = Object.freeze({
	Normal: { name: 'Sturdy', text: '+25% HP' },
	Fire: { name: 'Blaze', text: 'Its hits also burn the enemy behind its target for 30% of the damage' },
	Water: { name: 'Tide', text: 'After it attacks, the ally behind it heals 8% of its HP' },
	Electric: { name: 'Quick', text: 'It attacks twice in the first round' },
	Grass: { name: 'Regrow', text: 'It heals 6% of its HP at the start of each of its turns' },
	Ice: { name: 'Chill', text: 'An enemy it hits loses 15% of its Speed' },
	Fighting: { name: 'Opener', text: '+40% damage to an enemy at full HP' },
	Poison: { name: 'Venom', text: 'An enemy it hits loses 4% of its HP at the end of every round (3 doses at most)' },
	Ground: { name: 'Bulwark', text: 'It takes 20% less damage' },
	Flying: { name: 'Dive', text: 'It attacks the enemy at the BACK of the line' },
	Psychic: { name: 'Focus', text: 'It attacks the enemy with the least HP left' },
	Bug: { name: 'Swarm', text: '+12% Attack for every other Bug-first monster on its team' },
	Rock: { name: 'Shell', text: 'The first hit it takes does no damage' },
	Ghost: { name: 'Fade', text: 'It dodges 1 hit in 4' },
	Dragon: { name: 'Might', text: '+12% Attack and Defense' },
	Dark: { name: 'Finish', text: '+50% damage to an enemy below half HP' },
	Steel: { name: 'Plate', text: '+30% Defense' },
	Fairy: { name: 'Gift', text: 'When it faints, every ally heals 15% of its HP' },
});
export const PACK_BONUS = 0.10;   // monsters that share a type with a teammate: +10% Attack and Defense
export const STARS = Object.freeze({ PER_LEVEL: 5, WIN: 20 });
export const starsFor = (S) => S.wins * STARS.PER_LEVEL + (S.phase === 'won' ? STARS.WIN : 0);

// ---------- the roster ----------
let ROSTER = null, ROSTER_V = 0, BY_TIER = null;
/** rows: [key, name, sprite, types, hp, atk, def, spe, tier] */
export function setRoster(rows, version) {
	ROSTER = rows.map((r, i) => Object.freeze({ i, key: r[0], name: r[1], sprite: r[2], types: Object.freeze(r[3].slice()), hp: r[4], atk: r[5], def: r[6], spe: r[7], tier: r[8], price: r[8] + 1 }));
	ROSTER_V = version | 0;
	BY_TIER = [[], [], [], [], [], []]; for (const m of ROSTER) BY_TIER[m.tier].push(m.i);
}
export const rosterVersion = () => ROSTER_V;
export const ROSTER_VERSION = 1;   // the file this build ships: shadowcircuit/data/roster_v1.json
export const mon = (r) => (ROSTER && ROSTER[r]) || null;
export const rosterSize = () => (ROSTER ? ROSTER.length : 0);

// ---------- numbers ----------
export function hash(str) { let h = 2166136261 >>> 0; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } h ^= h >>> 15; h = Math.imul(h, 2246822507) >>> 0; h ^= h >>> 13; return h >>> 0; }
function next(state) { const a = (state + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return [a, ((t ^ (t >>> 14)) >>> 0) / 4294967296]; }
function roll(S) { const [a, v] = next(S.rs); S.rs = a; return v; }
const rngFrom = (seed) => { let s = seed >>> 0; return () => { const [a, v] = next(s); s = a; return v; }; };
export const cleanSeed = (s) => { const t = String(s == null ? '' : s).trim(); return /^[A-Za-z0-9_-]{1,24}$/.test(t) ? t : null; };
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
export const fmt = (n) => String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
/** A team as the engine takes it: 1 to 5 units {r, lv}, each a real monster at level 1 to 3. null when it is not one. */
export function cleanTeam(t) {
	if (!Array.isArray(t) || t.length < 1 || t.length > SLOTS || !ROSTER) return null;
	const out = [];
	for (const u of t) { if (!u || !Number.isInteger(u.r) || u.r < 0 || u.r >= ROSTER.length || !Number.isInteger(u.lv) || u.lv < 1 || u.lv > MAX_LV) return null; out.push({ r: u.r, lv: u.lv }); }
	return out;
}

// ---------- a fight ----------
/** A unit's numbers in a fight, with its trait and its team's pack bonus counted. team: [{r, lv}] */
export function fighters(team) {
	const ms = team.map((u) => ROSTER[u.r]);
	return team.map((u, i) => {
		const m = ms[i], first = m.types[0], k = LV_MULT[u.lv];
		const pack = ms.some((o, j) => j !== i && o.types.some((t) => m.types.includes(t)));
		let hp = m.hp * 2.5 * k, atk = m.atk * k, def = m.def * (1 + 0.2 * (u.lv - 1));
		if (first === 'Normal') hp *= 1.25;
		if (first === 'Dragon') { atk *= 1.12; def *= 1.12; }
		if (first === 'Steel') def *= 1.3;
		if (first === 'Bug') atk *= 1 + 0.12 * ms.filter((o, j) => j !== i && o.types[0] === 'Bug').length;
		if (pack) { atk *= 1 + PACK_BONUS; def *= 1 + PACK_BONUS; }
		hp = Math.round(hp);
		return { r: u.r, lv: u.lv, first, types: m.types, max: hp, hp, atk, def, spe: m.spe, pack, shell: first === 'Rock', slow: 1, doses: 0 };
	});
}
/**
 * A whole fight. mine, foe: [{r, lv}] front first; bseed: the fight's own number (its dodges and small swings).
 * -> {win, rounds, log, left: [my HP share, their HP share]}
 * log rows: ['r', round] ['a', side, i, toSide, j, damage, hpLeft, effect, dodged 0/1] ['b', side, j, damage, hpLeft]   (a burn)
 *           ['h', side, i, amount, hp] ['p', side, i, damage, hpLeft] ['k', side, i]     side 0 = mine, 1 = theirs
 */
export function simulate(mine, foe, bseed) {
	const rng = rngFrom(bseed), T = [fighters(mine), fighters(foe)], log = [];
	const alive = (s) => T[s].filter((u) => u.hp > 0).length;
	const heal = (s, i, amt) => { const u = T[s][i]; if (u.hp <= 0) return; const n = Math.min(u.max - u.hp, Math.round(amt)); if (n > 0) { u.hp += n; log.push(['h', s, i, n, u.hp]); } };
	const ko = (s, i) => { log.push(['k', s, i]); if (T[s][i].first === 'Fairy') T[s].forEach((u, j) => { if (j !== i) heal(s, j, u.max * 0.15); }); };
	const hurt = (s, i, dmg, row) => { const u = T[s][i]; u.hp = Math.max(0, u.hp - dmg); log.push(row(u.hp)); if (u.hp <= 0) ko(s, i); };   // (row: the log row, given the HP left)
	const target = (s, u) => {
		const e = 1 - s, live = T[e].map((x, j) => (x.hp > 0 ? j : -1)).filter((j) => j >= 0);
		if (!live.length) return -1;
		if (u.first === 'Flying') return live[live.length - 1];
		if (u.first === 'Psychic') return live.reduce((a, b) => (T[e][b].hp < T[e][a].hp ? b : a));
		return live[0];
	};
	function strike(s, i) {
		const u = T[s][i], e = 1 - s, j = target(s, u);
		if (u.hp <= 0 || j < 0) return;
		const v = T[e][j], eff = effect(u.first, v.types);
		if (v.first === 'Ghost' && rng() < 0.25) { log.push(['a', s, i, e, j, 0, v.hp, eff, 1]); return; }
		let dmg = u.atk * eff * (0.9 + rng() * 0.2) * 60 / (60 + v.def);
		if (u.first === 'Fighting' && v.hp === v.max) dmg *= 1.4;
		if (u.first === 'Dark' && v.hp * 2 < v.max) dmg *= 1.5;
		if (v.first === 'Ground') dmg *= 0.8;
		dmg = Math.max(1, Math.round(dmg));
		if (v.shell) { v.shell = false; dmg = 0; }
		if (u.first === 'Ice') v.slow = Math.max(0.4, v.slow - 0.15);
		if (u.first === 'Poison' && dmg > 0) v.doses = Math.min(3, v.doses + 1);
		hurt(e, j, dmg, (hp) => ['a', s, i, e, j, dmg, hp, eff, 0]);
		if (u.first === 'Fire' && dmg > 0) { const b = T[e].findIndex((x, q) => q > j && x.hp > 0); if (b >= 0) { const burn = Math.max(1, Math.round(dmg * 0.3)); hurt(e, b, burn, (hp) => ['b', e, b, burn, hp]); } }
		if (u.first === 'Water') { const b = T[s].findIndex((x, q) => q > i && x.hp > 0); if (b >= 0) heal(s, b, T[s][b].max * 0.08); }
	}
	let round = 0;
	while (alive(0) && alive(1) && round < MAX_ROUNDS) {
		round++; log.push(['r', round]);
		const order = [];
		for (let s = 0; s < 2; s++) T[s].forEach((u, i) => { if (u.hp > 0) order.push({ s, i, spe: u.spe * u.slow }); });
		order.sort((a, b) => b.spe - a.spe || a.s - b.s || a.i - b.i);
		for (const o of order) {
			const u = T[o.s][o.i];
			if (u.hp <= 0 || !alive(1 - o.s)) continue;
			if (u.first === 'Grass') heal(o.s, o.i, u.max * 0.06);
			strike(o.s, o.i);
			if (u.first === 'Electric' && round === 1) strike(o.s, o.i);
		}
		for (let s = 0; s < 2; s++) T[s].forEach((u, i) => { if (u.hp > 0 && u.doses) { const d = Math.max(1, Math.round(u.max * 0.04 * u.doses)); hurt(s, i, d, (hp) => ['p', s, i, d, hp]); } });
	}
	const share = (s) => T[s].reduce((n, u) => n + u.hp, 0) / T[s].reduce((n, u) => n + u.max, 0);
	const left = [share(0), share(1)];
	return { win: alive(0) > 0 && (alive(1) === 0 || left[0] > left[1]), rounds: round, log, left };
}

// ---------- a run ----------
const TIER_ODDS = [[70, 25, 5, 0, 0], [45, 33, 17, 5, 0], [30, 30, 25, 12, 3], [20, 25, 28, 19, 8], [12, 20, 30, 25, 13]];
const oddsFor = (round) => TIER_ODDS[Math.min(4, (round - 1) >> 1)];
export const capFor = (round) => Math.min(SLOTS, 3 + ((round - 1) >> 1));   // 3 slots, then 4 from round 3, 5 from round 5
const pickTier = (rnd, round) => { const w = oddsFor(round); let x = rnd() * 100; for (let t = 0; t < 5; t++) { x -= w[t]; if (x < 0) return t + 1; } return 1; };
const pickMon = (rnd, round) => { const pool = BY_TIER[pickTier(rnd, round)]; return pool[Math.floor(rnd() * pool.length)]; };
function makeOffers(S) { const out = []; for (let i = 0; i < OFFERS; i++) { const r = pickMon(() => roll(S), S.round); out.push({ r, price: ROSTER[r].price }); } return out; }
/** The team met in a round when no shadow is on hand: the same for the same seed and round, and worth what a player could field by then. */
export function houseTeam(seed, round) {
	const rnd = rngFrom(hash('house:' + seed + ':' + round));
	let budget = 3 + 6 * round;
	const team = [], cap = capFor(round);
	for (let n = 0; n < 40 && team.length < cap; n++) { const r = pickMon(rnd, round); if (ROSTER[r].price <= budget && !team.some((u) => u.r === r)) { team.push({ r, lv: 1 }); budget -= ROSTER[r].price; } }
	if (!team.length) team.push({ r: BY_TIER[1][Math.floor(rnd() * BY_TIER[1].length)], lv: 1 });
	for (let n = 0; n < 20; n++) { const u = team[Math.floor(rnd() * team.length)], cost = ROSTER[u.r].price * u.lv; if (u.lv < MAX_LV && cost <= budget) { u.lv++; budget -= cost; } }
	return team;
}
export function create(seed) {
	const s = cleanSeed(seed);
	if (!s || !ROSTER) return null;
	const S = { v: 1, rev: RULES_REV, roster: ROSTER_V, seed: s, level: 1, phase: 'shop', round: 1, wins: 0, losses: 0, hearts: HEARTS, coins: START_COINS, team: Array(SLOTS).fill(null),
		offers: [], rerolls: 0, total: 0, n: 0, rs: hash('shadowcircuit:' + s), acts: '', last: null };
	S.offers = makeOffers(S);
	return S;
}
export const teamOf = (S) => S.team.filter(Boolean).map((u) => ({ r: u.r, lv: u.lv }));
export const trainCost = (u) => (u.lv >= MAX_LV ? null : ROSTER[u.r].price * u.lv);
export const sellValue = (u) => Math.floor(u.spent / 2);

export function act(S, a) {
	const no = (error) => ({ ok: false, error });
	if (!S || !a) return no('no run');
	if (S.phase !== 'shop') return no('not now');
	const cap = capFor(S.round), slot = (x) => Number.isInteger(x) && x >= 0 && x < cap;
	if (a.t === 'buy') {
		const i = a.i, o = S.offers[i];
		if (!Number.isInteger(i) || !o) return no('nothing there');
		const at = a.at == null ? S.team.findIndex((u, k) => !u && k < cap) : a.at;
		if (!slot(at)) return no(a.at == null ? 'your team is full: sell a monster first' : 'no such place on your team');
		if (S.team[at]) return no('that place is taken');
		if (S.coins < o.price) return no('not enough coins');
		S.coins -= o.price; S.team[at] = { r: o.r, lv: 1, spent: o.price }; S.offers[i] = null; S.acts += 'b' + A64[i] + A64[at];
		return { ok: true, at };
	}
	if (a.t === 'sell') {
		if (!slot(a.at) || !S.team[a.at]) return no('nothing there');
		S.coins += sellValue(S.team[a.at]); S.team[a.at] = null; S.acts += 's' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'move') {
		if (!slot(a.a) || !slot(a.b) || a.a === a.b) return no('no such place on your team');
		if (!S.team[a.a] && !S.team[a.b]) return no('nothing there');
		[S.team[a.a], S.team[a.b]] = [S.team[a.b], S.team[a.a]]; S.acts += 'm' + A64[a.a] + A64[a.b];
		return { ok: true };
	}
	if (a.t === 'train') {
		const u = slot(a.at) ? S.team[a.at] : null;
		if (!u) return no('nothing there');
		const cost = trainCost(u);
		if (cost == null) return no('it is at its top level');
		if (S.coins < cost) return no('not enough coins');
		S.coins -= cost; u.spent += cost; u.lv++; S.acts += 't' + A64[a.at];
		return { ok: true };
	}
	if (a.t === 'reroll') {
		if (S.coins < REROLL) return no('not enough coins');
		S.coins -= REROLL; S.rerolls++; S.offers = makeOffers(S); S.acts += 'r';
		return { ok: true };
	}
	if (a.t === 'fight') {
		const mine = teamOf(S), foe = cleanTeam(a.foe);
		if (!mine.length) return no('put a monster on your team first');
		if (!foe) return no('that is not a team');
		const bseed = hash('fight:' + S.seed + ':' + S.round);
		const b = simulate(mine, foe, bseed);
		S.n++;
		S.acts += 'f' + A64[foe.length] + foe.map((u) => A64[u.r >> 6] + A64[u.r & 63] + A64[u.lv]).join('');
		const by = typeof a.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(a.by) ? a.by : '';
		if (b.win) { S.wins++; S.total = S.wins; } else { S.losses++; S.hearts--; }
		S.level = S.wins + 1;
		S.last = { n: S.n, round: S.round, mine, foe, bseed, win: b.win, by, wins: S.wins, hearts: S.hearts };
		if (S.wins >= LEVELS) S.phase = 'won';
		else if (S.hearts <= 0) S.phase = 'lost';
		else { S.round++; S.coins += ROUND_COINS + (b.win ? WIN_COINS : 0); S.rerolls = 0; S.offers = makeOffers(S); }
		return { ok: true, battle: b };
	}
	return no('unknown action');
}

/** What the table shows (and what a spectator is sent): not the seed, nor the shops to come. A fight is re-simulated by whoever shows it, from last.mine, last.foe and last.bseed. */
export function view(S) {
	if (!S) return null;
	return { v: S.v, rev: S.rev, roster: S.roster, run: hash('run:' + S.seed).toString(36), level: S.level, levels: LEVELS, phase: S.phase, round: S.round, wins: S.wins, losses: S.losses, hearts: S.hearts,
		coins: S.coins, cap: capFor(S.round), team: S.team.map((u) => (u ? { ...u } : null)), offers: S.offers.map((o) => (o ? { ...o } : null)), reroll: REROLL, total: S.total, n: S.n,
		last: S.last ? { ...S.last, mine: S.last.mine.map((u) => ({ ...u })), foe: S.last.foe.map((u) => ({ ...u })) } : null, stars: starsFor(S) };
}
export function label(S) {
	if (!S) return '';
	if (S.phase === 'won') return 'Cleared all ' + LEVELS + ' levels';
	return 'Level ' + S.level + '/' + LEVELS + ' · round ' + S.round + ' · ' + S.hearts + (S.hearts === 1 ? ' heart' : ' hearts');
}
export const serialize = (S) => JSON.parse(JSON.stringify(S));
export function restore(o) {
	if (!o || typeof o !== 'object' || o.v !== 1 || !cleanSeed(o.seed) || typeof o.acts !== 'string' || o.roster !== ROSTER_V) return null;
	const S = replay(o.seed, o.acts);   // a save is trusted only as far as its recipe replays
	if (!S || S.phase !== o.phase || S.level !== o.level || S.round !== o.round || S.coins !== o.coins) return null;
	if (S.last && o.last && typeof o.last.by === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(o.last.by)) S.last.by = o.last.by;   // (whose shadow it was is not in the recipe)
	return S;
}
export function replay(seed, acts, upTo = Infinity) {
	const S = create(seed);
	if (!S || typeof acts !== 'string' || !/^[A-Za-z0-9_-]*$/.test(acts)) return null;
	let k = 0, n = 0;
	const idx = () => A64.indexOf(acts[k++]);
	while (k < acts.length && n < upTo) {
		const c = acts[k++];
		let a = null;
		if (c === 'b') a = { t: 'buy', i: idx(), at: idx() };
		else if (c === 's') a = { t: 'sell', at: idx() };
		else if (c === 'm') a = { t: 'move', a: idx(), b: idx() };
		else if (c === 't') a = { t: 'train', at: idx() };
		else if (c === 'r') a = { t: 'reroll' };
		else if (c === 'f') { const cnt = idx(), foe = []; for (let i = 0; i < cnt; i++) { const hi = idx(), lo = idx(), lv = idx(); foe.push({ r: hi * 64 + lo, lv }); } a = { t: 'fight', foe }; }
		else return null;
		if (!act(S, a).ok) return null;
		n++;
	}
	S.steps = n;
	return S;
}
export function countActions(seed, acts) { const S = replay(seed, acts); return S ? S.steps : null; }
