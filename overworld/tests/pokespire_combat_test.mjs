// pokespire_combat_test.mjs — Pokespire's combat engine (pokespire/js/combat.js; Plans/POKESPIRE_PLAN.md stage 1):
//  - every effect word the cards use (ops, conditions, ability mods, triggers, `if` checks) has the engine's handling;
//  - random play over every card, many seeds: no throw, HP in bounds, the same seed and actions give the same combat;
//  - the owner's rulings, each played: the scale, the type chart, a side-by-side team with its own hands and energy,
//    intents that name a target, self-fainting cards, escapes, Perish on bosses, Sketch, held items.
//   node overworld/tests/pokespire_combat_test.mjs
import { MOVE_CARDS, ABILITY_CARDS } from '../../pokespire/js/cards.js';
import * as E from '../../pokespire/js/combat.js';

let pass = 0, fail = 0;
const ok = (name, cond, extra) => { if (cond) pass++; else { fail++; console.log('FAIL ' + name + (extra ? ': ' + extra : '')); } };
const eq = (name, got, want) => ok(name, JSON.stringify(got) === JSON.stringify(want), `got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`);

// ---------------------------------------------------------------- 1. every word the cards use is handled
{
	const seen = { op: new Set(), cond: new Set(), mod: new Set(), trigger: new Set(), if: new Set() };
	const walk = (fx) => { for (const f of fx || []) { seen.op.add(f.op); if ((f.op === 'apply' || f.op === 'gain') && f.cond) for (const c of [].concat(f.cond)) seen.cond.add(c); if (f.if) Object.keys(f.if).forEach((k) => seen.if.add(k)); walk(f.fx); (f.rolls || []).forEach((r) => walk(r.fx && r.fx.length ? r.fx : Object.keys(r).filter((k) => /^\d+$/.test(k)).map((k) => r[k]))); } };
	for (const c of [...MOVE_CARDS, ...ABILITY_CARDS]) {
		walk(c.fx);
		for (const t of c.triggers || []) { seen.trigger.add(t.on); if (t.if) Object.keys(t.if).forEach((k) => seen.if.add(k)); walk(t.fx); }
		for (const p of c.passive || []) seen.mod.add(p.mod);
	}
	const have = { op: new Set(Object.keys(E.OPS)), cond: E.CONDS, mod: E.MODS, trigger: E.TRIGGERS, if: new Set(Object.keys(E.IFS)) };
	for (const k of Object.keys(seen)) { const miss = [...seen[k]].filter((x) => !have[k].has(x)); ok(`every ${k} the cards use is handled`, !miss.length, miss.join(', ')); }
}

// ---------------------------------------------------------------- helpers
const mon = (o) => ({ species: o.name || 'mon', name: o.name || 'mon', types: o.types || ['Normal'], maxHp: o.hp || 60, deck: o.deck || Array(10).fill('tackle'), ability: o.ability, item: o.item, rank: o.rank });
const combat = (you, foe, o = {}) => E.newCombat({ seed: o.seed || 7, kind: o.kind || 'normal', you: you.map(mon), foe: foe.map(mon) });
const U = (S, uid) => S.units.find((u) => u.uid === uid);
/** Put this card in the Pokemon's hand (first slot) and play it. */
function play(S, uid, id, tgt, ally) {
	S = structuredClone(S);
	const u = U(S, uid);
	u.hand.unshift({ k: 9000 + u.hand.length, id });
	u.energy = Math.max(u.energy, 3);
	return E.act(S, { t: 'play', u: uid, h: 0, ...(tgt ? { tgt } : {}), ...(ally ? { ally } : {}) });
}

// ---------------------------------------------------------------- 2. random play over every card
{
	const ids = MOVE_CARDS.map((c) => c.id), abil = ABILITY_CARDS.map((c) => c.id);
	const TYPES = ['Normal', 'Fire', 'Water', 'Grass', 'Electric', 'Ice', 'Fighting', 'Poison', 'Ground', 'Flying', 'Psychic', 'Bug', 'Rock', 'Ghost', 'Dragon', 'Dark', 'Steel', 'Fairy'];
	let errors = 0, games = 0, ended = 0, bad = 0;
	const first = [];
	for (let seed = 1; seed <= 400; seed++) {
		let r = seed * 2654435761 >>> 0;
		const rand = (n) => { r = (Math.imul(r ^ (r >>> 13), 1103515245) + 12345) >>> 0; return r % n; };
		const unit = (i) => ({ name: 'm' + i, types: [TYPES[rand(18)]], hp: 40 + rand(40), deck: Array.from({ length: 10 }, () => ids[rand(ids.length)]), ability: abil[rand(abil.length)],
			item: rand(3) === 0 ? { id: 'sitrusberry', name: 'Sitrus Berry', berry: true, when: 'half', fx: [{ op: 'heal', pct: 0.25 }] } : null });
		const you = Array.from({ length: 1 + rand(3) }, (_, i) => unit(i)), foe = Array.from({ length: 1 + rand(3) }, (_, i) => unit(10 + i));
		const kind = ['normal', 'normal', 'elite', 'boss'][rand(4)];
		const acts = [];
		try {
			let S = E.newCombat({ seed, kind, you: you.map(mon), foe: foe.map(mon) });
			const S0 = S;
			for (let step = 0; step < 400 && S.phase === 'player'; step++) {
				const L = E.legal(S);
				const a = rand(4) === 0 ? L[L.length - 1] : L[rand(L.length)];
				acts.push(a);
				S = E.act(S, a);
				E.view(S);
				for (const u of S.units) if (!(u.hp >= 0 && u.hp <= u.maxHp) || Number.isNaN(u.block)) { bad++; if (first.length < 3) first.push(`seed ${seed}: ${u.name} hp ${u.hp}/${u.maxHp} block ${u.block}`); }
			}
			games++;
			if (S.phase !== 'player') ended++;
			// the same seed and actions give the same combat
			let R = S0; for (const a of acts) R = E.act(R, a);
			if (JSON.stringify(R) !== JSON.stringify(S)) { bad++; if (first.length < 3) first.push(`seed ${seed}: replay differs`); }
		} catch (e) { errors++; if (first.length < 3) first.push(`seed ${seed}: ${e.stack.split('\n').slice(0, 3).join(' | ')}`); }
	}
	ok('random play over every card never throws', errors === 0, first.join('\n  '));
	ok('random play keeps HP in bounds and replays exactly', bad === 0, first.join('\n  '));
	ok('most random combats finish', ended > games * 0.8, `${ended}/${games}`);
}

// ---------------------------------------------------------------- 2b. every card played, every ability carried
{
	const errs = [];
	for (const c of MOVE_CARDS) {
		try {
			let S = combat([{ name: 'a', item: { id: 'sitrusberry', name: 'Sitrus Berry', berry: true, when: 'half', fx: [{ op: 'heal', pct: 0.25 }] } }, { name: 'b' }], [{ name: 'x', item: { id: 'leftovers', name: 'Leftovers' } }, { name: 'z' }], { seed: 11 });
			U(S, 'y0').c.stockpile = 2; U(S, 'y0').c.burn = 1;
			const tgt = c.target === 'enemy' || c.target === 'any' ? 'f0' : c.target === 'ally' ? 'y1' : null;
			const u = U(S, 'y0'); u.hand.unshift({ k: 9999, id: c.id }); u.energy = 3;
			if (E.cantPlay(S, u, u.hand[0])) continue;
			S = E.act(S, { t: 'play', u: 'y0', h: 0, ...(tgt ? { tgt } : {}), ally: 'y1' });
			if (S.phase === 'player') S = E.act(S, { t: 'end' });
			if (S.phase === 'player') S = E.act(S, { t: 'end' });
			for (const x of S.units) if (!(x.hp >= 0 && x.hp <= x.maxHp)) errs.push(c.id + ' hp');
		} catch (e) { errs.push(c.id + ': ' + e.message); }
	}
	ok('every move card can be played', !errs.length, errs.slice(0, 5).join(' | '));
	const aerrs = [];
	for (const c of ABILITY_CARDS) {
		try {
			let S = E.newCombat({ seed: 5, you: [mon({ name: 'a', ability: c.id, deck: ['tackle', 'ember', 'protect', 'swordsdance', 'watergun', 'thunderbolt', 'surf', 'growl', 'recover', 'bite'] }), mon({ name: 'b' })], foe: [mon({ name: 'x', ability: c.id, deck: ['tackle', 'ember', 'growl', 'bite', 'thunderwave'] }), mon({ name: 'z' })] });
			for (let i = 0; i < 12 && S.phase === 'player'; i++) { const L = E.legal(S); S = E.act(S, L[i % 3 === 2 ? L.length - 1 : 0]); }
		} catch (e) { aerrs.push(c.id + ': ' + e.message); }
	}
	ok('every ability can be carried through a combat', !aerrs.length, aerrs.slice(0, 5).join(' | '));
}

// ---------------------------------------------------------------- 3. the rulings, played
{
	// the scale: Tackle deals 6 whoever plays it; types x1.5 / x0.5 / x0; no same-type bonus
	let S = combat([{ name: 'a' }], [{ name: 'b' }]);
	eq('Tackle deals 6', U(play(S, 'y0', 'tackle', 'f0'), 'f0').hp, 54);
	S = combat([{ name: 'a', types: ['Fire'] }], [{ name: 'b' }]);
	eq('no same-type bonus (an Ember from a Fire type)', U(play(S, 'y0', 'ember', 'f0'), 'f0').hp, 60 - E.CARD.get('ember').fx[0].n);
	S = combat([{ name: 'a' }], [{ name: 'b', types: ['Grass'] }]);
	eq('super effective is x1.5', 60 - U(play(S, 'y0', 'ember', 'f0'), 'f0').hp, Math.floor(E.CARD.get('ember').fx[0].n * 1.5));
	S = combat([{ name: 'a' }], [{ name: 'b', types: ['Water'] }]);
	eq('resisted is x0.5', 60 - U(play(S, 'y0', 'ember', 'f0'), 'f0').hp, Math.floor(E.CARD.get('ember').fx[0].n * 0.5));
	S = combat([{ name: 'a' }], [{ name: 'b', types: ['Ghost'] }]);
	eq('immune is x0', U(play(S, 'y0', 'tackle', 'f0'), 'f0').hp, 60);
	S = combat([{ name: 'a' }], [{ name: 'b', types: ['Grass', 'Bug'] }]);
	eq('a double weakness is still x1.5', 60 - U(play(S, 'y0', 'ember', 'f0'), 'f0').hp, Math.floor(E.CARD.get('ember').fx[0].n * 1.5));
	// Strength, Weak, Vulnerable, Block, Dexterity
	S = combat([{ name: 'a' }], [{ name: 'b' }]);
	S = play(S, 'y0', 'swordsdance');
	eq('Swords Dance: 2 Strength, then Tackle deals 8', U(play(S, 'y0', 'tackle', 'f0'), 'f0').hp, 52);
	S = play(combat([{ name: 'a' }], [{ name: 'b' }]), 'y0', 'leer', 'f0');
	eq('Vulnerable: x1.5', U(play(S, 'y0', 'tackle', 'f0'), 'f0').hp, 51);
	S = combat([{ name: 'a' }], [{ name: 'b' }]); U(S, 'f0').block = 4;
	S = play(S, 'y0', 'tackle', 'f0');
	ok('Block absorbs first', U(S, 'f0').hp === 58 && U(S, 'f0').block === 0, JSON.stringify([U(S, 'f0').hp, U(S, 'f0').block]));
	// each Pokemon: its own hand of 5 and its own 3 energy
	S = combat([{ name: 'a' }, { name: 'b' }, { name: 'c' }], [{ name: 'x' }]);
	eq('each of your Pokemon has its own hand of 5 and 3 energy', S.units.filter((u) => u.side === 'you').map((u) => [u.hand.length, u.energy]), [[5, 3], [5, 3], [5, 3]]);
	S = E.act(S, { t: 'play', u: 'y0', h: 0, tgt: 'f0' });
	eq('playing one Pokemon\'s card spends only its energy', S.units.filter((u) => u.side === 'you').map((u) => u.energy), [2, 3, 3]);
	// intents name a target, and the enemy plays its intent on that target
	S = combat([{ name: 'a' }, { name: 'b' }], [{ name: 'x', deck: Array(10).fill('tackle') }], { seed: 3 });
	const it = U(S, 'f0').intent;
	ok('an enemy intent names one of your Pokemon', it && ['y0', 'y1'].includes(it.tgt), JSON.stringify(it));
	const v = E.view(S).units.find((u) => u.uid === 'f0').intent;
	eq('the intent shows its damage on its target', v.dmg, [{ uid: it.tgt, n: 6, hits: 1 }]);
	const after = E.act(S, { t: 'end' });
	eq('the enemy hits the Pokemon its intent named', U(after, it.tgt).hp, 54);
	// Follow Me draws the attacks to itself
	S = combat([{ name: 'a' }, { name: 'b' }], [{ name: 'x' }], { seed: 3 });
	const other = it.tgt === 'y0' ? 'y1' : 'y0';
	S = play(S, other, 'followme');
	S = E.act(S, { t: 'end' });
	ok('Follow Me: the enemy attack goes to the one that played it (through its 3 Block)', U(S, other).hp === 57 && U(S, it.tgt).hp === 60, JSON.stringify([U(S, 'y0').hp, U(S, 'y1').hp]));
	// self-fainting cards need another Pokemon standing
	S = combat([{ name: 'a' }], [{ name: 'x' }]);
	U(S, 'y0').hand.unshift({ k: 999, id: 'memento' });
	ok('Memento can\'t be played by your last Pokemon standing', /last Pokemon/.test(E.cantPlay(S, U(S, 'y0'), U(S, 'y0').hand[0]) || ''));
	S = combat([{ name: 'a' }, { name: 'b' }], [{ name: 'x' }]);
	S = play(S, 'y0', 'memento', 'f0');
	ok('with a teammate, Memento faints its user', U(S, 'y0').fainted && !U(S, 'y1').fainted && S.phase === 'player');
	// escapes: a normal fight ends with no reward; never an elite or a boss
	S = play(combat([{ name: 'a' }], [{ name: 'x' }]), 'y0', 'teleport');
	ok('Teleport ends a normal fight with no reward', S.phase === 'fled' && S.reward.none);
	S = combat([{ name: 'a' }], [{ name: 'x' }], { kind: 'boss' });
	U(S, 'y0').hand.unshift({ k: 999, id: 'teleport' });
	ok('Teleport can\'t be played in a boss fight', !!E.cantPlay(S, U(S, 'y0'), U(S, 'y0').hand[0]));
	// Perish: a normal enemy faints, a boss takes 12
	const perish = (kind) => { let s = combat([{ name: 'a', hp: 200 }, { name: 'b', hp: 200 }], [{ name: 'x', hp: 100, deck: Array(10).fill('growl') }], { kind }); s = play(s, 'y0', 'perishsong'); for (let i = 0; i < 3 && s.phase === 'player'; i++) s = E.act(s, { t: 'end' }); return s; };
	ok('Perish Song: a normal enemy faints in 3 turns', U(perish('normal'), 'f0').fainted);
	eq('Perish Song: a boss takes 12 instead', U(perish('boss'), 'f0').hp, 88);
	// Sketch replaces itself in the run's deck with the card it copies
	S = combat([{ name: 'a' }], [{ name: 'x', deck: Array(10).fill('ember') }]);
	S = E.act(S, { t: 'end' });
	S = play(S, 'y0', 'sketch', 'f0');
	ok('Sketch: the copied card joins the deck for the run and Sketch leaves it', JSON.stringify(U(S, 'y0').runDeckAdd) === '["ember"]' && JSON.stringify(U(S, 'y0').runDeckRemove) === '["sketch"]' && !U(S, 'y0').discard.some((x) => x.id === 'sketch'));
	// Low Kick: the bonus is part of the one hit
	S = combat([{ name: 'a' }], [{ name: 'x', hp: 80, types: ['Fire'] }]);
	eq('Low Kick: 6 +2 for each 10 max HP over 40', 80 - U(play(S, 'y0', 'lowkick', 'f0'), 'f0').hp, Math.floor((6 + 8) * 1));
	// abilities: Levitate, Intimidate, Sturdy
	S = combat([{ name: 'a' }], [{ name: 'x', ability: 'levitate' }]);
	eq('Levitate: Ground attacks do nothing', U(play(S, 'y0', 'earthquake'), 'f0').hp, 60);
	S = combat([{ name: 'a', ability: 'intimidate' }], [{ name: 'x' }, { name: 'z' }]);
	ok('Intimidate: 1 Weak on every enemy at the start', S.units.filter((u) => u.side === 'foe').every((u) => u.c.weak === 1));
	S = combat([{ name: 'a' }], [{ name: 'x', hp: 10, ability: 'sturdy' }]);
	eq('Sturdy: at full HP an attack leaves 1', U(play(S, 'y0', 'hyperbeam', 'f0'), 'f0').hp, 1);
	// Burn ticks at the end of the holder's turn and weakens its attacks
	S = combat([{ name: 'a' }], [{ name: 'x', deck: Array(10).fill('growl') }]);
	U(S, 'y0').c.burn = 3;
	S = E.act(S, { t: 'end' });
	ok('Burn: lose N at the end of your turn, then N goes down', U(S, 'y0').hp === 57 && U(S, 'y0').c.burn === 2, JSON.stringify([U(S, 'y0').hp, U(S, 'y0').c]));
	// held items: a berry is eaten at half HP; Thief keeps what it took
	S = combat([{ name: 'a' }], [{ name: 'x', hp: 20, item: { id: 'sitrusberry', name: 'Sitrus Berry', berry: true, when: 'half', fx: [{ op: 'heal', pct: 0.25 }] } }]);
	S = play(S, 'y0', 'tackle', 'f0'); S = play(S, 'y0', 'tackle', 'f0');
	ok('a berry is eaten when its holder falls to half HP', U(S, 'f0').hp === 13 && !U(S, 'f0').item, JSON.stringify([U(S, 'f0').hp, U(S, 'f0').item]));
	S = combat([{ name: 'a' }], [{ name: 'x', item: { id: 'leftovers', name: 'Leftovers' } }]);
	S = play(S, 'y0', 'thief', 'f0');
	ok('Thief: you take the target\'s item, and it is yours to keep', U(S, 'y0').item && U(S, 'y0').item.id === 'leftovers' && U(S, 'y0').item.stolen && !U(S, 'f0').item);
	// Frisk: enemies can't eat berries
	S = combat([{ name: 'a', ability: 'frisk' }], [{ name: 'x', hp: 20, item: { id: 'sitrusberry', name: 'Sitrus Berry', berry: true, when: 'half', fx: [{ op: 'heal', pct: 0.25 }] } }]);
	S = play(S, 'y0', 'tackle', 'f0'); S = play(S, 'y0', 'tackle', 'f0');
	ok('Frisk: the enemy can\'t eat its berry', U(S, 'f0').hp === 8 && !!U(S, 'f0').item);
	// win and loss
	S = combat([{ name: 'a' }], [{ name: 'x', hp: 6 }]);
	eq('knocking out every enemy wins', play(S, 'y0', 'tackle', 'f0').phase, 'won');
	S = combat([{ name: 'a', hp: 5 }], [{ name: 'x', deck: Array(10).fill('tackle') }]);
	eq('losing every Pokemon loses', E.act(S, { t: 'end' }).phase, 'lost');
	// the state is never changed by act
	S = combat([{ name: 'a' }], [{ name: 'x' }]);
	const before = JSON.stringify(S); E.act(S, { t: 'play', u: 'y0', h: 0, tgt: 'f0' });
	ok('act never changes the state it is given', JSON.stringify(S) === before);
}

console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
