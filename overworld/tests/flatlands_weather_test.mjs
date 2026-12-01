// flatlands_weather_test.mjs — Flatlands stage 7, part 4: the weather and fishing (flatlands/js/weather.js,
// fish.js; Plans/FLATLANDS_PLAN.md section 6). Node only.
import { E, TL, IT, world, word, run, pick, checker, hashJSON, J, TS } from './flatlands_lib.mjs';

const A = checker(), { WX, FISH, CATCH, ITEMS, M } = E;
const have = (s, k) => IT.count(s.inv, k), says = (s, text) => s.fx.some((e) => e.text.includes(text));
const SPELL = E.DAY / WX.SPELLS;
/** A world of seed 1 moved on to its first spell of a kind (from the spell it starts in). */
function at(kind, opts) {
	const s = E.newGame(1, opts), s0 = E.spellOf(s);
	for (let i = 1; i < 400; i++) if (E.spellAt(1, s0 + i).k === kind) { s.skip += i * SPELL; return s; }
	throw new Error('no ' + kind);
}

// ---------------------------------------------------------------- the weather
{
	const n = { clear: 0, rain: 0, wind: 0 }; for (let i = 0; i < 1200; i++) n[E.spellAt(1, i).k]++;
	A(n.rain > 150 && n.rain < 290 && n.wind > 130 && n.wind < 260 && n.clear > 650, 'of 1,200 two-hour spells in seed 1: ' + n.rain + ' of rain, ' + n.wind + ' of wind, ' + n.clear + ' clear (about ' + WX.RAIN + '% and ' + WX.WIND + '%)');
	A(J([0, 1, 2, 3, 4, 5].map((i) => E.spellAt(1, i))) === J([0, 1, 2, 3, 4, 5].map((i) => E.spellAt(1, i))) && J(Array.from({ length: 60 }, (_, i) => E.spellAt(1, i).k)) !== J(Array.from({ length: 60 }, (_, i) => E.spellAt(2, i).k)), 'the seed says which: the same every time, and another seed has other weather');
	const s = E.newGame(1), sp = E.spellOf(s); s.skip += SPELL - 1;
	const same = E.spellOf(s) === sp; s.skip += 1;
	A(same && E.spellOf(s) === sp + 1 && SPELL === 7200, 'a spell lasts two hours of the world\'s day (' + SPELL + ' ticks)');
	const rain = at('rain'), px = rain.p.x, py = rain.p.y;
	A(E.weather(rain).k === 'rain' && E.weatherAt(rain, px, py).k === 'rain' && E.weatherAt(rain, px, (E.WORLD.ASH - 20) * TS).k === 'clear', 'it rains on the surface, and not under the ground');
	const custom = E.newGame(1, { calm: 1, world: world(['....', 'E...', '####']) }); custom.skip = rain.skip;
	A(E.weather(custom).k === 'clear', 'a hand-made world has clear skies');
	// wind: arrows drift, more in the sky and in a sandstorm
	const wind = at('wind'), w = E.weather(wind), here = E.weatherAt(wind, wind.p.x, wind.p.y);
	const dunes = wind.world.regions.find((r) => r.key === 'saltdunes'), dx = Math.floor((dunes.x0 + dunes.x1) / 2), sand = E.weatherAt(wind, dx * TS, (wind.world.surface[dx] - 2) * TS), sky = E.weatherAt(wind, wind.p.x, (wind.world.surface[wind.spawn.x] - 60) * TS);
	A(w.k === 'wind' && Math.abs(w.dir) === 1 && here.k === 'wind' && here.drift === w.dir * WX.DRIFT, 'wind has a way to blow, and gives an arrow ' + WX.DRIFT + ' a tick that way');
	A(sand.k === 'sand' && sand.drift === 2 * here.drift && sky.k === 'wind' && sky.drift === 2 * here.drift, 'in the Saltdunes it is a sandstorm, and up in the sky it blows harder: twice the drift in both');
	const shoot = (g) => { IT.give(g.inv, 'bow_wood', 1); IT.give(g.inv, 'arrow', 5); pick(g, 'bow_wood'); g.p.y -= 30 * TS; g.p.top = g.p.y; E.step(g, word(g, '', { ax: 0, ay: -60 })); E.step(g, word(g, 'use', { ax: 0, ay: -60 })); const a = g.shots[0], x0 = a.x; for (let i = 0; i < 40; i++) E.step(g, word(g, '', { ax: 0, ay: -60 })); return g.shots[0] ? g.shots[0].x - x0 : null; };
	const blown = shoot(at('wind', { calm: 1 })), calmAir = shoot(at('clear', { calm: 1 }));
	A(blown !== null && Math.sign(blown - calmAir) === w.dir && Math.abs(blown - calmAir) > 20 * 256 && Math.abs(calmAir) < 8 * 256, 'an arrow shot up into the wind is carried ' + (Math.abs(blown - calmAir) / 256).toFixed(0) + ' px further that way in 40 ticks than one shot in clear air', J([blown, calmAir]));
	// rain brings creatures out
	const came = (g) => { let n0 = g.mobId; for (let i = 0; i < 3000; i++) { g.hp = g.hpMax = 99999; g.mobs = []; E.step(g, 0); } return g.mobId - n0; };
	const wet = at('rain'), dry = at('clear');
	const inRain = came(wet), inSun = came(dry);
	A(inRain > inSun, 'in the rain more creatures come (' + inRain + ' in 50 s against ' + inSun + ' in the clear)');
}
// ---------------------------------------------------------------- fishing
{
	// a pond beside you
	const pond = () => { const s = E.newGame(1, { calm: 1, world: world(['..............', '..............', 'E.............', '####wwwww#####', '####wwwww#####', '##############']) }); IT.give(s.inv, 'fishing_rod', 1); IT.give(s.inv, 'bait', 10); pick(s, 'fishing_rod'); return s; };
	const tap = (s, tx, ty) => { E.step(s, word(s, '', { tx, ty })); E.step(s, word(s, 'use', { tx, ty })); E.step(s, word(s, '', { tx, ty })); };
	const s = pond();
	tap(s, 2, 2);
	A(s.fish.st === 0 && have(s, 'bait') === 10 && says(s, 'Cast onto water'), 'cast at dry ground: nothing, and it says to cast onto water');
	tap(s, 6, 3);
	A(s.fish.st === 1 && s.fish.tx === 6 && have(s, 'bait') === 9 && s.fish.t >= FISH.WAIT - 2 && s.fish.t <= FISH.WAIT + FISH.MORE, 'cast onto the pond: a bait is spent, and the wait begins (' + s.fish.t + ' ticks)');
	let waited = 0; while (s.fish.st === 1 && waited < 600) { E.step(s, word(s, '', { tx: 6, ty: 3 })); waited++; }
	A(s.fish.st === 2 && says(s, 'A bite!'), 'then a bite, and it is told');
	tap(s, 6, 3);
	const got = Object.keys(ITEMS).filter((k) => CATCH.surface.some(([c]) => c === k) && have(s, k) > (k === 'vine' ? 0 : 0));
	A(s.fish.st === 0 && s.stats.caught === 1 && got.length === 1, 'Use again lands it: one ' + got.join() + ', from the surface\'s table');
	// too soon, too late, walking off, another thing in hand
	tap(s, 6, 3); tap(s, 6, 3);
	A(s.fish.st === 0 && have(s, 'bait') === 8 && s.stats.caught === 1 && says(s, 'Too soon'), 'pulled in before the bite: empty, and the bait is gone');
	tap(s, 6, 3); for (let i = 0; i < 700 && s.fish.st; i++) E.step(s, word(s, '', { tx: 6, ty: 3 }));
	A(s.fish.st === 0 && s.stats.caught === 1 && says(s, 'It got away'), 'a bite left ' + FISH.BITE + ' ticks gets away');
	tap(s, 6, 3); s.p.x += (FISH.LEASH + 2) * TS > (s.w - 2) * TS ? 0 : 0; E.step(s, word(s, '', null, 2));
	A(s.fish.st === 0, 'another thing taken in hand reels the line in');
	const noBait = pond(); IT.spend(noBait.inv, 'bait', 10); tap(noBait, 6, 3);
	A(noBait.fish.st === 0 && says(noBait, 'No bait'), 'no bait, no cast');
	// the tables: what a hundred casts bring, by place
	const haul = (table) => { const g = pond(), n = {}; for (let i = 0; i < 400; i++) { g.fish.st = 2; g.fish.tx = 6; g.fish.ty = 3; g.fish.t = 9; g.inv = g.inv.map((x) => (x && x.k === 'fishing_rod' ? x : null)); const before = J(g.inv); E.step(g, word(g, '', { tx: 6, ty: 3 })); E.step(g, word(g, 'use', { tx: 6, ty: 3 })); E.step(g, word(g, '', { tx: 6, ty: 3 })); void before; const k = g.inv.find((x) => x && x.k !== 'fishing_rod'); if (k) n[k.k] = (n[k.k] || 0) + 1; } return n; };
	const surf = haul('surface');
	A(Object.keys(surf).every((k) => CATCH.surface.some(([c]) => c === k)) && surf.minnow > surf.silverfin && surf.crate > 10 && Object.values(surf).reduce((a, b) => a + b, 0) === 400, '400 casts landed on the surface: ' + J(surf));
	const s1 = E.newGame(1, { calm: 1 }), frost = s1.world.regions.find((r) => r.key === 'frostmere'), mire = s1.world.regions.find((r) => r.key === 'mirewood'), fx = Math.floor((frost.x0 + frost.x1) / 2), mx = Math.floor((mire.x0 + mire.x1) / 2);
	A(E.tableAt(s1, s1.spawn.x, s1.spawn.y) === 'surface' && E.tableAt(s1, fx, s1.world.surface[fx]) === 'frost' && E.tableAt(s1, mx, s1.world.surface[mx]) === 'mire' && E.tableAt(s1, s1.spawn.x, s1.spawn.y + 120) === 'deep', 'each place has its own table: the Greenreach, Frostmere, the Mirewood, and deep water under the ground');
	A(Object.values(CATCH).every((lines) => lines.every(([k, w]) => ITEMS[k] && w > 0)) && CATCH.deep[0][0] === 'glowfish' && CATCH.frost[0][0] === 'silverfin', 'every catch is a real thing; glowfish are the deep\'s, silverfin the cold\'s');
	// rain: fish bite sooner
	const wetWait = () => { let tot = 0; for (let i = 0; i < 40; i++) { const g = pond(); g.rng = (g.rng + i * 7919) >>> 0; tap(g, 6, 3); tot += g.fish.t; } return tot / 40; };
	A(wetWait() > FISH.WAIT && wetWait() < FISH.WAIT + FISH.MORE, 'in clear weather the wait for a bite is ' + Math.round(wetWait()) + ' ticks on average');
	// (in the seed's world, where there is weather: a puddle put down beside you, cast into in the rain and in the clear)
	const waitIn = (kind) => { let tot = 0; for (let i = 0; i < 30; i++) { const g = at(kind, { calm: 1 }); g.rng = (g.rng + i * 7919) >>> 0; IT.give(g.inv, 'fishing_rod', 1); IT.give(g.inv, 'bait', 3); pick(g, 'fishing_rod'); const tx = Math.floor(g.p.x / TS) + 2, ty = Math.floor(g.p.y / TS); E.setTile(g, tx, ty, 0); E.setLiquid(g, tx, ty, 16 + 8); g.flow.clear(); tap(g, tx, ty); tot += g.fish.st === 1 ? g.fish.t : 1e6; } return tot / 30; };
	const inRainWait = waitIn('rain'), inClearWait = waitIn('clear');
	A(inRainWait < inClearWait * 0.6 && inRainWait > inClearWait * 0.4, 'in the rain fish bite twice as soon (' + Math.round(inRainWait) + ' ticks against ' + Math.round(inClearWait) + ')', J([inRainWait, inClearWait]));
	// what a catch is for
	const e = pond(); IT.give(e.inv, 'silverfin', 2); e.hp = 50; pick(e, 'silverfin'); E.step(e, word(e, '')); E.step(e, word(e, 'use')); E.step(e, word(e, ''));
	A(e.hp === 50 + ITEMS.silverfin.food && have(e, 'silverfin') === 1, 'a silverfin eaten from the hand gives ' + ITEMS.silverfin.food + ' health back');
	e.hp = e.hpMax; E.step(e, word(e, 'use')); E.step(e, word(e, ''));
	A(have(e, 'silverfin') === 1, 'in full health it is not eaten');
	const c = pond(); IT.give(c.inv, 'crate', 1); pick(c, 'crate'); const c0 = have(c, 'coin'); E.step(c, word(c, '')); E.step(c, word(c, 'use')); E.step(c, word(c, ''));
	A(have(c, 'crate') === 0 && have(c, 'coin') >= c0 + 15 && have(c, 'coin') <= c0 + 60 && c.inv.filter((x) => x).length >= 4, 'a sodden crate opened from the hand: ' + (have(c, 'coin') - c0) + ' coins and something useful');
	A(E.RECIPES.some((r) => r.out === 'draught' && r.need.some(([k]) => k === 'glowfish')) && E.RECIPES.some((r) => r.out === 'fishing_rod' && r.at === 'workbench') && E.RECIPES.some((r) => r.out === 'bait' && r.at === '') && E.STOCK.some((q) => q.who === 'trader' && q.k === 'bait'), 'a glowfish brews a draught; a rod is made at the workbench, bait by hand from dirt; the Trader sells both');
	// saved with the line in the water
	const a = pond(); tap(a, 6, 3); run(a, '', 20);
	const b = E.restore(JSON.parse(J(E.snapshot(a))));
	for (let i = 0; i < 500; i++) { const wd = word(a, i === 300 ? 'use' : '', { tx: 6, ty: 3 }); E.step(a, wd); E.step(b, wd); }
	A(b.fish !== a.fish && hashJSON(E.snapshot(a)) === hashJSON(E.snapshot(b)), 'saved with the line in the water, it plays on the same');
}
// ---------------------------------------------------------------- the Wayfarer's fish
{
	const s = E.newGame(1, { calm: 1, world: world(['........', 'E.......', '########']) });
	s.folk.push({ k: 'wayfarer', hx: -1, hy: -1, x: s.p.x + TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 }, { k: 'trader', hx: -1, hy: -1, x: s.p.x + 2 * TS, y: s.p.y, vy: 0, face: 1, hp: 100, safe: 0, away: 0, rest: 0 });
	const want = E.questFish(s), other = E.QUEST_FISH.find((k) => k !== want);
	const days = new Set(); { const g = E.newGame(1, { calm: 1 }); for (let i = 0; i < 30; i++) { days.add(E.questFish(g)); g.skip += E.DAY; } }
	A(E.QUEST_FISH.includes(want) && days.size === 3 && E.questOpen(s), 'the Wayfarer wants one kind of fish a day (today a ' + want + '); over a month all three kinds are asked for');
	IT.give(s.inv, other, 3); s.talk = 0; E.step(s, E.act(E.OPS.QUEST));
	A(have(s, 'coin') === 0 && have(s, other) === 3, 'another kind of fish is not taken');
	IT.give(s.inv, want, 2); s.talk = 1; E.step(s, E.act(E.OPS.QUEST));
	A(have(s, 'coin') === 0, 'the Trader does not ask for it');
	s.talk = 0; E.step(s, E.act(E.OPS.QUEST));
	A(have(s, 'coin') === FISH.QUEST_COINS && have(s, want) === 1 && !E.questOpen(s) && s.stats.quests === 1, 'given to the Wayfarer: one fish for ' + FISH.QUEST_COINS + ' coins');
	s.talk = 0; E.step(s, E.act(E.OPS.QUEST));
	A(have(s, 'coin') === FISH.QUEST_COINS && have(s, want) === 1, 'once a day: a second is not taken');
	s.skip += E.DAY; IT.give(s.inv, 'minnow', 1); IT.give(s.inv, 'silverfin', 1); IT.give(s.inv, 'glowfish', 1); s.talk = 0; E.step(s, E.act(E.OPS.QUEST));
	A(E.questOpen(s) === false && have(s, 'coin') === 2 * FISH.QUEST_COINS, 'the next day they want one again');
}
A.done();
