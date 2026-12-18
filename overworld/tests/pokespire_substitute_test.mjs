// Pokespire, rules 30: SUBSTITUTE COST ITS HP TWICE (found 2026-12-17 while writing the glossary; the owner: "Yes", look into it).
// The card says "Lose 25% of your max HP. Gain a Substitute with that much HP." It took 25% as its payment and then the
// status took the same again: half of a Pokemon's max HP for a Substitute worth a quarter. And played at low HP, or with a
// Substitute up, it paid and gave nothing. From rules 30 it costs what it says, and can't be played for nothing.
// A run of older rules keeps the old way: its record must play to the same end.
//
//   node overworld/tests/pokespire_substitute_test.mjs
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as Rec from '../../pokespire/js/record.js';
import * as Run from '../../pokespire/js/run.js';
import { CARD, act, legal, cantPlay } from '../../pokespire/js/combat.js';
import { chooseRun } from '../../pokespire/js/autoplay.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra) : '')); } };

/** A fight of a run of rules `rev`, its first Pokemon at `hp` of 40 with Substitute in hand. */
function fightOf(rev, hp = 40) {
	let R = Rec.startRun('substitute', '', rev, 0), x = 5; const r = () => ((x = (Math.imul(x, 1103515245) + 12345) >>> 0) / 4294967296);
	for (let n = 0; n < 300 && !(R.phase === 'combat' && R.combat.phase === 'player'); n++) R = Run.actRun(R, chooseRun(R, Run.legalRun, r));
	const S = R.combat, me = S.units.find((u) => u.side === 'you');
	me.maxHp = 40; me.hp = hp; me.energy = 5; me.block = 0; for (const k of Object.keys(me.c)) delete me.c[k];
	me.hand[0].id = 'substitute'; delete me.hand[0].cc; if (me.hand[1]) { me.hand[1].id = 'substitute'; delete me.hand[1].cc; }
	return { S, me };
}
const play = (S, me, h = 0) => { const S1 = act(S, { t: 'play', u: me.uid, h }); return { S: S1, me: S1.units.find((u) => u.uid === me.uid) }; };

A(Run.RUN_REV >= 30 && /Lose 25% of your max HP\. Gain a Substitute with that much HP\./.test(CARD.get('substitute').text), 'the card says: lose 25% of your max HP, gain a Substitute with that much HP');
// ---- rules 30: it costs what it says
{
	const { S, me } = fightOf(30), a = play(S, me);
	A(a.me.hp === 30 && a.me.c.substitute === 10, 'rules 30: at 40 of 40 HP it costs 10 and the Substitute has 10 (it used to cost 20)', [a.me.hp, a.me.c.substitute]);
	const why = cantPlay(a.S, a.me, a.me.hand.find((q) => q.id === 'substitute'));
	A(why === 'a Substitute is up already' && !legal(a.S).some((q) => q.t === 'play' && q.u === a.me.uid && a.me.hand[q.h] && a.me.hand[q.h].id === 'substitute'), 'with a Substitute up, a second one can\'t be played (it used to take the HP and give nothing)', why);
	let threw = false; try { play(a.S, a.me, a.me.hand.findIndex((q) => q.id === 'substitute')); } catch (e) { threw = true; }
	A(threw, 'and the engine refuses it if asked all the same');
}
{
	const low = fightOf(30, 10), why = cantPlay(low.S, low.me, low.me.hand[0]);
	A(why === 'too little HP for a Substitute' && !legal(low.S).some((q) => q.t === 'play' && q.u === low.me.uid && q.h === 0), 'at 10 of 40 HP it can\'t be played: there is not the HP to pay for it (it used to take the 10 and give nothing)', why);
	const just = fightOf(30, 11), b = play(just.S, just.me);
	A(cantPlay(just.S, just.me, just.me.hand[0]) === null && b.me.hp === 1 && b.me.c.substitute === 10 && !b.me.fainted, 'at 11 of 40 it can: 1 HP left, and a Substitute of 10', [b.me.hp, b.me.c.substitute]);
}
// ---- the Substitute still does its work
{
	const { S, me } = fightOf(30), a = play(S, me), foe = a.S.units.find((u) => u.side === 'foe');
	A(a.me.c.substitute === 10 && foe && !foe.fainted, 'it stands before its Pokemon');
}
// ---- an older run keeps the old way
{
	const { S, me } = fightOf(29), a = play(S, me);
	A(a.me.hp === 20 && a.me.c.substitute === 10, 'a run of rules 29 plays as it did: 40 to 20, a Substitute of 10', [a.me.hp, a.me.c.substitute]);
	A(cantPlay(a.S, a.me, a.me.hand.find((q) => q.id === 'substitute')) === null, 'and may still play a second one');
	const low = fightOf(29, 10);
	A(cantPlay(low.S, low.me, low.me.hand[0]) === null, 'and one at low HP');
}
{
	const digest = (R) => ({ phase: R.phase, act: R.act, floor: R.floor, money: R.money, badges: R.badges, stats: R.stats, team: R.team.map((m) => [m.species, m.level, m.hp, m.maxHp, m.deck.length]) });
	const OLD = JSON.parse(fs.readFileSync(path.join(HERE, 'pokespire_rules29_records.json'), 'utf8'));
	const bad = OLD.filter((r) => { const o = Rec.replay(r.seed, r.campaign, r.acts); const want = { phase: r.end.phase, act: r.end.act, floor: r.end.floor, money: r.end.money, badges: r.end.badges, stats: r.end.stats, team: r.end.team }; return !(o && o.done && JSON.stringify(digest(o.R)) === JSON.stringify(want)); }).map((r) => r.seed);
	A(OLD.length === 8 && OLD.every((r) => Rec.rulesOf(r.acts) === 29) && bad.length === 0, 'the eight runs recorded under rules 29 play to the same end', bad);
	A(Rec.RULES_SINCE[30] > Rec.RULES_SINCE[29], 'rules 30 have their day');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
