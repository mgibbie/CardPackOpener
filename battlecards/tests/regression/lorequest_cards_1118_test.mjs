// lorequest_cards_1118_test.mjs — fifteen cards whose rules did not do what they say (instinctgauntlet's Lorequest reports,
// 2026-11-13 .. 11-17). Each is played, and what it does is checked against its text:
//   Mind Flayer, Marrow Manipulator, Morbid Swarm, Light's Champion — asked for the right target (or none was asked, or any
//     creature was); Bitter End — destroyed every damaged creature, the caster's too; Reincarnate — a token never came back;
//   Malfurion's Gift, Spore Hallucination — discovered from the wrong pool; Baroness Vashj — Mutate replaced her;
//   Imposing Anubisath — no Taunt, could attack; Wakener of Souls — resurrected Wakeners; Eternal Firebolt — no Lifesteal;
//   Primordial Studies — no discount; The Sunwell — no discount; Impfestation — one idle token.
//   node battlecards/tests/regression/lorequest_cards_1118_test.mjs
import fs from 'fs';
import { gameSource } from '../helpers/gamesource.mjs';
import * as E from '../../engine.js';
import { seededRng } from '../../engine/rng.js';

const raw = JSON.parse(fs.readFileSync(new URL('../../cards.json', import.meta.url)));
const byId = {}; for (const c of raw.cards) byId[c.id] = c;
byId._bear = { id: '_bear', name: 'Bear', type: 'creature', cost: 3, attack: 3, health: 3, rarity: 'common' };
byId._small = { id: '_small', name: 'Small', type: 'creature', cost: 1, attack: 2, health: 2, rarity: 'common' };
byId._big = { id: '_big', name: 'Big', type: 'creature', cost: 6, attack: 6, health: 9, rarity: 'common' };
byId._demon = { id: '_demon', name: 'Imp', type: 'creature', cost: 2, attack: 2, health: 2, rarity: 'common', tribe: 'Demon', keywords: ['battlecry'] };
let pass = 0, fail = 0;
const ok = (l, c, x) => { if (c) { pass++; console.log('ok  - ' + l); } else { fail++; console.log('FAIL: ' + l + (x != null ? '  ' + (typeof x === 'string' ? x : JSON.stringify(x)) : '')); } };

const fresh = (seed = 1, cls = ['mage', 'rogue']) => {
	const st = E.createGame(byId, seededRng(seed), null, 2, [{ id: cls[0], name: 'A', power: null }, { id: cls[1], name: 'B', power: null }]);
	st.current = 0; st.priority = null; st.stack = [];
	for (const p of st.players) { p.hand = []; p.deck = []; p.board = []; p.mana = { cur: 10, max: 10, bonus: 0 }; }
	return st;
};
const put = (st, pi, id, dmg = 0) => { const c = E.instantiate(byId[id], pi); c.zone = 'board'; c.damage = dmg; c.sick = false; st.players[pi].board.push(c); return c; };
const hand = (st, pi, id) => { const c = E.instantiate(byId[id], pi); c.zone = 'hand'; st.players[pi].hand.push(c); return c; };
const alive = (st, c) => st.players[c.controller].board.includes(c) && !E.isDead(c);
const tgt = (c) => ({ type: 'creature', uid: c.uid, player: c.controller });

// ---- Mind Flayer: asks for an enemy creature with 3 or less Attack, and takes it
{
	const st = fresh(); const small = put(st, 1, '_small'), big = put(st, 1, '_big');
	const mf = hand(st, 0, 'sc_gale_4');
	const spec = E.targetSpec(st, 0, mf, null), legal = spec ? E.legalTargets(st, 0, spec).map((x) => x.uid) : [];
	ok('Mind Flayer asks for a target: the enemy with 3 or less Attack, not the 6-Attack one', spec && legal.includes(small.uid) && !legal.includes(big.uid), legal);
	E.playCard(st, 0, mf.uid, tgt(small), null, null);
	ok('...and takes control of it', st.players[0].board.includes(small) && !st.players[1].board.includes(small));
}
// ---- Marrow Manipulator: its 2 damage per Corpse goes where the player points
{
	const st = fresh(); st.players[0].corpses = 2; const foe = put(st, 1, '_big');
	const mm = hand(st, 0, 'marrow_manipulator');
	const spec = E.targetSpec(st, 0, mm, null);
	ok('Marrow Manipulator asks for a target (any)', spec && spec.targets === 'any', spec && spec.targets);
	const life0 = st.players[1].life;
	E.playCard(st, 0, mm.uid, tgt(foe), null, null);
	ok('...and its 2 Corpses deal 2 + 2 to that creature, not the enemy hero', foe.damage === 4 && st.players[1].life === life0, { dmg: foe.damage, life: [life0, st.players[1].life] });
}
// ---- Morbid Swarm, its second choice: 4 damage to the creature chosen
{
	const st = fresh(); st.players[0].corpses = 9; const geist = put(st, 1, '_bear');
	const ms = hand(st, 0, 'morbid_swarm');
	const spec = E.targetSpec(st, 0, ms, 1);
	ok('Morbid Swarm (Spend 2 Corpses: 4 damage) asks for a creature', spec && spec.targets === 'creature', spec && spec.targets);
	E.playCard(st, 0, ms.uid, tgt(geist), 1, null);
	ok('...and the 4 damage kills the 3-Health creature, 2 Corpses spent', !alive(st, geist) && st.players[0].corpses === 7, { corpses: st.players[0].corpses });
}
// ---- Light's Champion: a Demon only
{
	const st = fresh(); const imp = put(st, 1, '_demon'), vendor = put(st, 1, '_bear');
	const lc = hand(st, 0, 'lights_champion');
	const legal = E.legalTargets(st, 0, E.targetSpec(st, 0, lc, null)).map((x) => x.uid);
	ok("Light's Champion can silence a Demon, and not a creature that is no Demon", legal.includes(imp.uid) && !legal.includes(vendor.uid), legal);
}
// ---- Bitter End: only the chosen creature and its neighbours
{
	const st = fresh(); const mine = put(st, 0, '_big', 3);
	const a = put(st, 1, '_bear'), b = put(st, 1, '_bear', 1), c = put(st, 1, '_bear', 1), far = put(st, 1, '_bear'), far2 = put(st, 1, '_bear', 2);
	E.execEffects(st, 0, byId.bitter_end.effects, tgt(b), null); E.sweepDeaths(st);
	ok('Bitter End destroys the damaged ones among the target and its neighbours', !alive(st, b) && !alive(st, c) && alive(st, a), { a: alive(st, a), b: alive(st, b), c: alive(st, c), cd: c.damage, bd: b.damage, frozen: [a.frozen, b.frozen, c.frozen] });
	ok("...and nothing else: the caster's damaged creature and a damaged one further along live", alive(st, mine) && alive(st, far2) && alive(st, far));
}
// ---- Reincarnate: a token made inline (Lair of the Hydra's Hydra) comes back at full Health
{
	const st = fresh(); const hydra = E.instantiate({ id: 'token_hydra', name: 'Hydra', type: 'creature', cost: 3, attack: 3, health: 3, token: true }, 0);
	hydra.zone = 'board'; hydra.damage = 2; st.players[0].board.push(hydra);
	const ri = hand(st, 0, 'reincarnate');
	E.playCard(st, 0, ri.uid, tgt(hydra), null, null); E.sweepDeaths(st);
	const back = st.players[0].board.filter((x) => x.name === 'Hydra');
	ok('Reincarnate destroys the Hydra token and it returns, at full Health', back.length === 1 && back[0] !== hydra && back[0].damage === 0, back.map((x) => [x.uid, x.damage]));
}
// ---- the discovers
{
	const st = fresh(1, ['druid', 'rogue']);
	E.execEffects(st, 0, byId.malfurions_gift.effects, null, null);
	const q = st.pickQueue[st.pickQueue.length - 1];
	ok("Malfurion's Gift discovers exactly Feral Rage, Wild Growth and Swipe", q && JSON.stringify([...q.ids].sort()) === JSON.stringify(['feral_rage', 'swipe', 'wild_growth']), q && q.ids);
}
{
	let allRogue = true, n = 0;
	for (let seed = 1; seed <= 6; seed++) {
		const st = fresh(seed, ['druid', 'rogue']);
		E.execEffects(st, 0, byId.spore_hallucination.effects, null, null);
		const q = st.pickQueue[st.pickQueue.length - 1];
		for (const id of (q && q.ids) || []) { n++; const cc = byId[id].cardClass || 'neutral'; if (!(cc === 'rogue' || cc.split('__').includes('rogue'))) allRogue = false; }
	}
	ok(`Spore Hallucination discovers from the opponent's class only (${n} offers, all Rogue)`, n >= 12 && allRogue);
}
// ---- Baroness Vashj and Mutate
{
	const st = fresh(); const v = put(st, 0, 'baroness_vashj');
	const mu = hand(st, 0, 'mutate');
	E.playCard(st, 0, mu.uid, tgt(v), null, null);
	ok('Mutate on Baroness Vashj: she stays, and the new creature is created beside her', alive(st, v) && st.players[0].board.length === 2, st.players[0].board.map((x) => x.name));
}
// ---- Imposing Anubisath: Taunt, and can't attack
{
	const st = fresh(); const an = put(st, 0, 'imposing_anubisath');
	ok('Imposing Anubisath has Taunt and the can\'t-attack keyword', an.keywords.includes('taunt') && an.keywords.includes('pacifist'), an.keywords);
}
// ---- Wakener of Souls: a DIFFERENT friendly Deathrattle creature
{
	const st = fresh(); st.players[0].deathLogIds = ['wakener_of_souls']; const w = put(st, 0, 'wakener_of_souls');
	E.execEffects(st, 0, byId.wakener_of_souls.deathrattle, null, w);
	ok('Wakener of Souls does not resurrect another Wakener of Souls', !st.players[0].board.some((x) => x !== w && x.id === 'wakener_of_souls'), st.players[0].board.map((x) => x.id));
}
// ---- Eternal Firebolt: Lifesteal
{
	const st = fresh(); st.players[0].life = 20; const t = put(st, 1, '_big');
	E.execEffects(st, 0, byId.eternal_firebolt.effects, tgt(t), null);
	ok('Eternal Firebolt heals its caster for the 3 it deals', st.players[0].life === 23 && t.damage === 3, st.players[0].life);
}
// ---- Primordial Studies: the next Spell Damage creature costs (1) less, once
{
	const st = fresh(); const ps = hand(st, 0, 'primordial_studies');
	const sd = Object.values(byId).find((d) => d.type === 'creature' && d.static?.type === 'spell-damage' && !d.token && d.collectible !== false && d.cost >= 2);
	E.playCard(st, 0, ps.uid, null, null, null);
	const a = hand(st, 0, sd.id), b = hand(st, 0, '_bear');
	ok(`Primordial Studies: the next Spell Damage creature (${sd.name}) costs (1) less, another creature does not`, E.effectiveCost(st, 0, a) === sd.cost - 1 && E.effectiveCost(st, 0, b) === 3, [E.effectiveCost(st, 0, a), sd.cost]);
	E.playCard(st, 0, a.uid, null, null, null);
	const c2 = hand(st, 0, sd.id);
	ok('...and only that one', E.effectiveCost(st, 0, c2) === sd.cost, E.effectiveCost(st, 0, c2));
}
// ---- The Sunwell: (1) less for each other card in hand
{
	const st = fresh(); const sw = hand(st, 0, 'the_sunwell');
	for (let i = 0; i < 6; i++) hand(st, 0, '_bear');
	ok('The Sunwell with 6 other cards in hand costs 3', E.effectiveCost(st, 0, sw) === 3, E.effectiveCost(st, 0, sw));
}
// ---- Impfestation: an Imp for each enemy creature; they attack them, then die
{
	const st = fresh(); const a = put(st, 1, '_small'), b = put(st, 1, '_small'), big = put(st, 1, '_big');
	E.execEffects(st, 0, byId.impfestation.effects, null, null); E.sweepDeaths(st);
	ok('Impfestation: the 2/2s are killed and the 6/9 takes 3', !alive(st, a) && !alive(st, b) && big.damage === 3, { a: alive(st, a), b: alive(st, b), big: big.damage });
	ok('...and no Imp is left on the board', !st.players[0].board.some((x) => x.name === 'Dread Imp'), st.players[0].board.map((x) => x.name));
	ok('...its text says so', /for each enemy creature/.test(byId.impfestation.description));
}

// ---- "a fight opens at 1/6 Mana" (2026-11-13, 11-23): Ysera, Emerald Aspect's Start of Game, in either deck. Working as written;
//      it said nothing, so it read as a bug. The log now says it.
{
	const deck = Array(30).fill('_bear'); deck[7] = 'ysera_emerald_aspect';
	const st = E.createGame(byId, seededRng(3), deck, 2, [{ id: 'druid', name: 'A', power: null }, { id: 'mage', name: 'B', power: null }]);
	ok('Ysera in a deck: both players start at 1/6 Mana (its Start of Game: both players +5 maximum)', st.players.every((p) => p.mana.max === 6 && p.mana.cur === 1), st.players.map((p) => [p.mana.cur, p.mana.max]));
	ok('...and the engine says so (a startOfGame event naming Ysera)', st.events.some((e) => e.type === 'startOfGame' && e.cardId === 'ysera_emerald_aspect'));
	const src = gameSource(), at = src.indexOf("case 'startOfGame'");
	ok("...which the fight log now prints (game.js case 'startOfGame')", at > 0 && src.slice(at, at + 500).includes('log(`✨ Start of Game'));
}

// ---- Ob Nixilis's Cruelty: the friendly creature chosen is the one sacrificed
{
	let allRight = true;
	for (let seed = 1; seed <= 8; seed++) {
		const st = fresh(seed); const keep = put(st, 0, '_big'), give = put(st, 0, '_bear'), keep2 = put(st, 0, '_small');
		const oc = hand(st, 0, 'ob_nixilis_cruelty');
		const spec = E.targetSpec(st, 0, oc, null);
		if (!spec || spec.targets !== 'friendly-creature') { allRight = false; break; }
		E.playCard(st, 0, oc.uid, tgt(give), null, null); E.sweepDeaths(st);
		if (alive(st, give) || !alive(st, keep) || !alive(st, keep2)) allRight = false;
	}
	ok("Ob Nixilis's Cruelty asks which friendly creature, and sacrifices that one (8 seeds)", allRight);
	const AI = await import('../../ai.js');
	const st = fresh(); const big = put(st, 0, '_big'), small = put(st, 0, '_small');
	const oc = hand(st, 0, 'ob_nixilis_cruelty');
	const pick = AI.pickTarget(st, 0, oc);
	ok('...and the computer player gives up the least of its creatures, not its best', pick && pick.uid === small.uid, pick);
	void big;
}
// ---- the computer player never aims removal at its own creatures (2026-11-23: Gideon's Defeat on Gideon's own Avenger, Lukka's
//      Heartless Act on Lukka's own Batty Barker, both with no enemy creature on the board)
{
	const AI = await import('../../ai.js');
	const st = fresh(); const own = put(st, 1, '_bear');
	const hearts = hand(st, 1, 'lukka_heartless_act'), def = hand(st, 1, 'gideon_defeat');
	ok("Heartless Act with only its own creature on the board: no target (it is not cast)", AI.pickTarget(st, 1, hearts) == null, AI.pickTarget(st, 1, hearts));
	ok("Gideon's Defeat's 4 damage with only its own creature: no target, so its other branch (8 Armor) is taken", AI.pickTarget(st, 1, { id: def.id, type: 'sorcery', effects: byId.gideon_defeat.choices[0].effects }) == null);
	const foe = put(st, 0, '_bear');
	const t = AI.pickTarget(st, 1, hearts);
	ok('...and with an enemy creature there, it is the target', t && t.uid === foe.uid, t);
	void own;
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
