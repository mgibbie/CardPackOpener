// pokespire_monsters_test.mjs — POKESPIRE'S MONSTERS (Plans/POKESPIRE_PLAN.md, stage 2; owner's rulings 2026-12-13):
//   - an enemy has no exact deck: "it should be probability based to keep the experiences variable" — a new deck each
//     fight, the level-up moves it knows likeliest, other learnable moves rarer, strong ones rarer at low levels;
//   - "a specific set starter deck for when you catch a monster or start as it": its 4 moves + copies + a Guard, 10 cards;
//   - health by balance, not base stats (and the balance the simulator tuned stays where it is);
//   - pokespire/js/species.js is what tools/pokespire_gen_species.mjs makes from the game's own data.
//   node overworld/tests/pokespire_monsters_test.mjs
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
try {
	const before = fs.readFileSync('pokespire/js/species.js', 'utf8');
	execFileSync(process.execPath, ['tools/pokespire_gen_species.mjs'], { stdio: 'pipe' });
	const after = fs.readFileSync('pokespire/js/species.js', 'utf8');
	A(before.replace(/\r\n/g, '\n') === after.replace(/\r\n/g, '\n'), 'pokespire/js/species.js is what tools/pokespire_gen_species.mjs makes (run it after the game\'s species data changes)');

	const M = await import('../../pokespire/js/monsters.js');
	const { CARD, ABILITY, newCombat, act } = await import('../../pokespire/js/combat.js');
	const { SPECIES } = await import('../../pokespire/js/species.js');
	const { playOut } = await import('../../pokespire/js/autoplay.js');
	const IDS = Object.keys(SPECIES).sort();
	const BATTLE = JSON.parse(fs.readFileSync('overworld/data/species_battle.json', 'utf8'));
	A(IDS.length === Object.keys(BATTLE).length, `every one of the game's ${Object.keys(BATTLE).length} species is a monster`, IDS.length);
	A(!/baseStats|"hp"/.test(after), 'species.js carries no base stats (the owner: health is set by balancing, not by base stats)');

	// ------------------------------------------------ the set starter deck
	const atk = (m) => CARD.get(m).kind === 'attack';
	const bad = [];
	for (const id of IDS) for (const L of [1, 5, 30, 100]) {
		const d = M.starterDeck(id, L);
		if (d.length !== 10 || !d.every((m) => CARD.has(m)) || !d.includes('guard') || !d.some(atk) || M.knownAt(id, L).filter((m) => !d.includes(m)).length > 1) bad.push([id, L, d]);
	}
	A(bad.length === 0, `every species' starter deck at levels 1 / 5 / 30 / 100 is 10 real cards with a Guard and an attack (${IDS.length * 4} decks)`, bad.slice(0, 5));
	A(JSON.stringify(M.starterDeck('charmander', 5)) === JSON.stringify(['growl', 'guard', 'scratch', 'scratch', 'scratch', 'scratch', 'scratch', 'scratch', 'scratch', 'scratch']), 'Charmander at level 5: Growl, a Guard and 8 Scratch (the moves it knows, copies of its attack)', M.starterDeck('charmander', 5));
	const pk = M.starterDeck('pikachu', 30);
	A(['quickattack', 'doubleteam', 'slam', 'thunderbolt'].every((m) => pk.includes(m)) && pk.filter((m) => m === 'doubleteam').length === 1 && pk.filter((m) => m === 'quickattack').length >= pk.filter((m) => m === 'thunderbolt').length, 'Pikachu at 30: its 4 moves; one copy of a Skill, cheap attacks copied first', pk);
	A(M.starterDeck('magikarp', 5).includes('splash') && M.starterDeck('magikarp', 5).includes('tackle'), 'a Pokémon that knows no attack yet gets its first one (Magikarp: Splash + Tackle)', M.starterDeck('magikarp', 5));
	A(JSON.stringify(M.starterDeck('bulbasaur', 12)) === JSON.stringify(M.starterDeck('bulbasaur', 12)) && JSON.stringify(M.makeYou('bulbasaur', 12).deck) === JSON.stringify(M.starterDeck('bulbasaur', 12)), 'a starter deck is SET: every Bulbasaur at 12 starts the same (no seed)');
	A(M.makeYou('bulbasaur', 5).ability === 'overgrow', 'a starter has its first ability (Bulbasaur: Overgrow)', M.makeYou('bulbasaur', 5).ability);

	// ------------------------------------------------ the dealt enemy deck
	const decks = [];
	for (let s = 1; s <= 60; s++) decks.push(M.dealDeck('pidgey', 5, 'normal', s));
	A(new Set(decks.map((d) => d.join())).size >= 50, 'enemy decks VARY: 60 fights against a level-5 Pidgey deal at least 50 different decks (the owner: "probability based")', new Set(decks.map((d) => d.join())).size);
	A(JSON.stringify(M.dealDeck('pidgey', 5, 'normal', 7)) === JSON.stringify(M.dealDeck('pidgey', 5, 'normal', 7)), 'the same seed deals the same deck (a fight replays)');
	const all = decks.flat(), knownShare = all.filter((m) => M.knownAt('pidgey', 5).includes(m)).length / all.length;
	A(knownShare >= 0.45, `the moves it knows are likeliest: ${(100 * knownShare).toFixed(0)}% of a level-5 Pidgey's cards are Tackle / Sand Attack`, knownShare);
	A(all.some((m) => !M.knownAt('pidgey', 5).includes(m)), 'its other learnable moves turn up too (TM, tutor, egg)');
	const strongAt = (L) => { let n = 0, t = 0; for (const id of IDS.slice(0, 400)) for (const m of M.dealDeck(id, L, 'normal', 3)) { t++; if (CARD.get(m).cost === 3 && !M.knownAt(id, L).includes(m)) n++; } return n / t; };
	const s5 = strongAt(5), s60 = strongAt(60);
	A(s5 < s60 / 2, `strong cards it doesn't know are rarer at low levels (3-cost: ${(100 * s5).toFixed(1)}% at 5, ${(100 * s60).toFixed(1)}% at 60)`, [s5, s60]);
	const badDeal = [];
	for (const id of IDS) for (const [rank, L] of [['normal', 5], ['elite', 30], ['boss', 60]]) {
		const d = M.dealDeck(id, L, rank, id.length * 31 + L);
		const n = new Map(); for (const m of d) n.set(m, (n.get(m) || 0) + 1);
		// (too few moves, or too few attacks for a third of the deck: Pyukumuku's only attack is Counter)
		const mw = M.moveWeights(id, L), few = mw.length * M.MAX_COPIES < d.length || mw.filter((x) => atk(x.id)).length * M.MAX_COPIES < Math.ceil(d.length / 3);
		if (d.length !== M.DECK_SIZE[rank] || !d.every((m) => CARD.has(m)) || (!few && Math.max(...n.values()) > M.MAX_COPIES) || d.filter(atk).length < Math.ceil(d.length / 3)) badDeal.push([id, rank, d]);
	}
	A(badDeal.length === 0, `every species' dealt deck: ${M.DECK_SIZE.normal} / ${M.DECK_SIZE.elite} / ${M.DECK_SIZE.boss} real cards by rank, at most ${M.MAX_COPIES} of one (unless it has too few moves), a third attacks`, badDeal.slice(0, 4));
	A(M.dealDeck('blipbug', 5, 'normal', 1).length === M.DECK_SIZE.normal && M.dealDeck('blipbug', 5, 'normal', 1).every((m) => m === 'strugglebug'), 'a Pokémon with too few moves still gets a full deck (Blipbug: 8 Struggle Bug)', M.dealDeck('blipbug', 5, 'normal', 1));
	A(IDS.every((id) => { const a = M.makeFoe(id, 20, 'normal', 5).ability; return a === null ? !(SPECIES[id].a || []).length : ABILITY.has(a) && SPECIES[id].a.includes(a); }), 'an enemy rolls one of its own abilities');

	// ------------------------------------------------ health, by balance
	A(M.makeFoe('caterpie', 20).maxHp === M.makeFoe('mewtwo', 20).maxHp && M.makeYou('caterpie', 20).maxHp === M.makeYou('mewtwo', 20).maxHp, 'HP is by level and rank, not base stats (a level-20 Caterpie has a Mewtwo\'s)');
	A(M.hpFor(20, 'normal') < M.hpFor(20, 'elite') && M.hpFor(20, 'elite') < M.hpFor(20, 'boss'), 'elites have more HP than normal enemies, bosses more again');

	// ------------------------------------------------ Guard, and every monster fights
	{
		let S = newCombat({ seed: 3, you: [M.makeYou('charmander', 5)], foe: [M.makeFoe('pidgey', 5, 'normal', 1)] });
		const y = S.units[0];
		const h = y.hand.findIndex((x) => x.id === 'guard');
		if (h < 0) { y.hand.push({ k: 999, id: 'guard' }); }
		const S2 = act(S, { t: 'play', u: 'y0', h: h < 0 ? y.hand.length - 1 : h });
		A(S2.units[0].block === 5 && S2.units[0].energy === 2, 'Guard: 1 energy for 5 Block', [S2.units[0].block, S2.units[0].energy]);
	}
	const crash = [], endless = [];
	for (let i = 0; i < IDS.length; i++) {
		const you = IDS[i], foe = IDS[(i * 7 + 3) % IDS.length], L = 5 + (i % 50);
		try {
			const { S } = playOut(newCombat({ seed: i + 1, you: [M.makeYou(you, L)], foe: [M.makeFoe(foe, L, ['normal', 'elite', 'boss'][i % 3], i + 11)] }), 2000);
			if (S.phase === 'player') endless.push([you, foe, S.round]);
		} catch (e) { crash.push([you, foe, String(e.message || e).slice(0, 80)]); }
	}
	A(crash.length === 0, `every species fights once as your starter and once as an enemy without an error (${IDS.length} fights)`, crash.slice(0, 5));
	A(endless.length === 0, 'every one of those fights ends (sudden death ends a fight nobody can win)', endless.slice(0, 5));
	{
		// Vanillish knows only Ghost attacks at 5; Pidgey is immune
		const { S } = playOut(newCombat({ seed: 1, kind: 'boss', you: [M.makeYou('vanillish', 5)], foe: [M.makeFoe('pidgey', 5, 'boss', 1)] }), 3000);
		A(S.phase !== 'player' && S.round <= 40, 'sudden death ends a fight neither side can win (Vanillish\'s Astonish against Pidgey)', [S.phase, S.round]);
	}

	// ------------------------------------------------ the tuned balance stays tuned (tools/pokespire_sim.mjs)
	const { fight } = await import('../../tools/pokespire_sim.mjs');
	const rate = (rank, L, n) => { let w = 0, lost = 0; for (let i = 0; i < n; i++) { const r = fight(rank, L, i); if (r.won) { w++; lost += r.lost; } } return { win: w / n, lost: lost / Math.max(1, w) }; };
	const nm = rate('normal', 15, 80), el = rate('elite', 15, 80), bo = rate('boss', 15, 80);
	A(nm.win >= 0.88 && nm.lost >= 0.08 && nm.lost <= 0.3, `a starter wins normal fights and pays for them (level 15: ${(100 * nm.win).toFixed(0)}% won, ${(100 * nm.lost).toFixed(0)}% HP lost)`, nm);
	A(el.win >= 0.7 && el.win <= 0.97 && el.lost > nm.lost, `elites cost more (${(100 * el.win).toFixed(0)}% won, ${(100 * el.lost).toFixed(0)}% HP lost)`, el);
	A(bo.win >= 0.4 && bo.win <= 0.85 && bo.lost > el.lost, `a starter deck alone beats a boss only sometimes (${(100 * bo.win).toFixed(0)}% won)`, bo);
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
