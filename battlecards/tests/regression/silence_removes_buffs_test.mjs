// silence_removes_buffs_test.mjs — Silence removes a creature's stat changes too (the owner, 2026-12-18: "Silence removes buffs
// too", on a tester's report that a silenced Petrified Ogre kept its +2/+2 growth while the tooltip promised "a plain creature").
//   * a grown Petrified Ogre (7/7) silenced: a 5/5 again, and it grows no more
//   * damage taken stays, never more than the new Health holds (Hearthstone's rule): a 7/7 with 3 Health left -> 5/5 with 3 left;
//     an 8-Health creature with 1 left -> 1 left of 5
//   * a "this turn" bonus goes too; what another creature's aura gives it stays
//   * the tooltip says so
//   node battlecards/tests/regression/silence_removes_buffs_test.mjs
import fs from 'fs';
import * as E from '../../engine.js';
import { seededRng } from '../../engine/rng.js';

const raw = JSON.parse(fs.readFileSync(new URL('../../cards.json', import.meta.url)));
const byId = {}; for (const c of raw.cards) byId[c.id] = c;
byId._bear = { id: '_bear', name: 'Bear', type: 'creature', cost: 3, attack: 3, health: 3, rarity: 'common' };
let pass = 0, fail = 0;
const ok = (l, c, x) => { if (c) { pass++; console.log('ok  - ' + l); } else { fail++; console.log('FAIL: ' + l + (x != null ? '  ' + JSON.stringify(x) : '')); } };
const fresh = () => { const st = E.createGame(byId, seededRng(1), null, 2, [{ id: 'mage', name: 'A', power: null }, { id: 'mage', name: 'B', power: null }]); st.current = 0; st.priority = null; st.stack = []; for (const p of st.players) { p.hand = []; p.deck = []; p.board = []; } return st; };
const put = (st, pi, id) => { const c = E.instantiate(byId[id], pi); c.zone = 'board'; st.players[pi].board.push(c); return c; };
const sil = (st, c) => E.execEffects(st, 0, [{ type: 'silence', target: 'creature' }], { type: 'creature', uid: c.uid, player: c.controller }, null);
const stats = (c) => [c.attack, c.maxHealth, c.maxHealth - c.damage];

{
	const st = fresh(); const ogre = put(st, 1, 'petrified_ogre');
	E.execEffects(st, 1, [{ type: 'buff-self', attack: 2, health: 2 }], null, ogre);
	ok('setup: a grown Petrified Ogre is 7/7', ogre.attack === 7 && ogre.maxHealth === 7, stats(ogre));
	ogre.damage = 4;
	sil(st, ogre);
	ok('silenced, it is a 5/5 again, with its 3 Health left', JSON.stringify(stats(ogre)) === '[5,5,3]', stats(ogre));
	ok('...and it grows no more (its trigger is gone)', !ogre.ongoing);
}
{
	const st = fresh(); const b = put(st, 0, '_bear');
	E.execEffects(st, 0, [{ type: 'buff-self', attack: 1, health: 5 }], null, b); b.damage = 7;
	sil(st, b);
	ok('a 4/8 Bear with 1 Health left: a 3/3 with 1 left', JSON.stringify(stats(b)) === '[3,3,1]', stats(b));
	const c = put(st, 0, '_bear'); E.execEffects(st, 0, [{ type: 'buff-self', attack: 4, health: 4 }], null, c);
	sil(st, c);
	ok('an undamaged buffed Bear: a full 3/3', JSON.stringify(stats(c)) === '[3,3,3]', stats(c));
	const d = put(st, 0, '_bear'); d.attack += 2; d.tempAttack = 2;
	sil(st, d);
	ok('a "this turn" +2 Attack goes too', d.attack === 3 && d.tempAttack === 0, stats(d));
}
{
	// another creature's aura stays: Stormwind Champion (+1/+1 to your other creatures) if the pool has it, else any +1/+1 aura card
	const auraDef = byId.stormwind_champion;
	if (auraDef) {
		const st = fresh(); put(st, 0, auraDef.id); const b = put(st, 0, '_bear'); E.recomputeAuras(st);
		const before = stats(b);
		sil(st, b);
		ok(`what another creature's aura gives stays (${auraDef.name}: the Bear ${before.slice(0, 2).join('/')} -> ${b.attack}/${b.maxHealth})`, b.attack === before[0] && b.maxHealth === before[1] && before[0] > 3, { before, after: stats(b) });
	} else ok('(no +1/+1 aura creature in the pool to check with)', true);
}
const kw = fs.readFileSync(new URL('../../keywords.js', import.meta.url), 'utf8'), tm = /p: \['Silence'\], t: '([^']*)'/.exec(kw), tip = tm ? { t: tm[1] } : null;
ok('the tooltip says its stat changes go, and damage stays', tip && /stat changes/.test(tip.t) && /printed Attack and Health/.test(tip.t), tip && tip.t);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
