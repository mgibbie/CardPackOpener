// bubblebop_tags_test.mjs — BUBBLEBOP'S TAGS AND SKIPPED BLINDS (stage 4 of Plans/BUBBLEBOP_PLAN.md, part 2). Balatro's
// skip: the Small or the Big Blind on offer may be skipped for its tag (Micatro's own tags). What is Bubblebop's:
//   - skipping is an action of the run's record; a skipped blind is not beaten (no stars) but is behind the run (its level)
//   - a tag that opens a pack of tarots opens it on a board to pick from, as in the shop
//   - a tag's words say Bomb for discard and chain length for hand size
//   - the last two jokers: Throwback and Diet Cola (all 150 are in the game)
//   node overworld/tests/bubblebop_tags_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import { JOKERS, live } from '../../bubblebop/js/jokers.js';
import { add_joker, E_MANAGER } from '../../micatro/js/engine/core.js';
import { step, nodeHook } from './bubblebop_lib.mjs';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G();
const give = (key) => { const c = add_joker(key); E_MANAGER.flush(); return c; };
/** A new run whose Small Blind offers this tag (a seed is looked for). */
const withTag = (key, keys = []) => { for (let k = 0; k < 400; k++) { const S = E.create('tg-' + k); if (E.view(S).tag && E.view(S).tag.key === key) { keys.forEach(give); return S; } } return null; };
const beat = (S) => { const H = nodeHook(E, S); for (let i = 0; i < 40 && step(H, 'best') === 'play'; i++) { /* the blind */ } return S.phase; };

try {
	// ---- skipping
	{
		const S = E.create('tg-0'), v = E.view(S);
		A(S.phase === 'blind' && v.tag && v.tag.key && v.tag.name && v.tag.text.length > 8 && !/[{}#]/.test(v.tag.text) && v.tags.length === 0 && v.passed === 0, 'before the Small Blind the view names the tag skipping it gives, in plain words (' + v.tag.name + ': ' + v.tag.text + ')', v.tag);
		const r = E.act(S, { t: 'pass' }), v2 = E.view(S);
		A(r.ok && S.phase === 'blind' && S.level === 2 && v2.passed === 1 && v2.beaten === 0 && E.starsFor(S) === 0 && v2.slot === 'Big' && v2.tag && /^Level 2\/24 /.test(E.label(S)), 'skipped: the Big Blind is on offer (with its own tag), the run is on its 2nd blind, and nothing was earned for the skipped one', [S.level, v2.slot, E.label(S)]);
		const r2 = E.act(S, { t: 'pass' }), v3 = E.view(S), r3 = E.act(S, { t: 'pass' });
		A(r2.ok && S.level === 3 && v3.slot === 'Boss' && v3.tag === null && !r3.ok && /boss/.test(r3.error) && E.act(S, { t: 'blind' }).ok && S.phase === 'play', 'the Big Blind is skipped too; the boss cannot be: it has no tag, and must be played', [v3.slot, r3]);
		const R = E.replay(S.seed, S.acts);
		A(R && R.level === 3 && JSON.stringify(E.view(R).board) === JSON.stringify(E.view(S).board) && /^v..KKB$/.test(S.acts), 'the skips are in the record, which replays to the same board', S.acts);
	}

	// ---- what tags do
	{
		const eco = withTag('tag_economy'), d0 = E.view(eco).dollars; E.act(eco, { t: 'pass' });
		A(E.view(eco).dollars === d0 * 2 && E.view(eco).tags.length === 0, 'Economy Tag: doubles your money at once');
		const jug = withTag('tag_juggle'), jt = E.view(jug).tag; E.act(jug, { t: 'pass' });
		const held = E.view(jug).tags; E.act(jug, { t: 'blind' }); const c1 = E.view(jug).chainMax;
		A(/\+3 chain length next round/.test(jt.text) && held.length === 1 && held[0].key === 'tag_juggle' && c1 === 8 && E.view(jug).tags.length === 0, 'Juggle Tag (its words say chain length): held until the next blind, whose longest chain is 8', [jt.text, c1]);
		if (beat(jug) === 'shop') { E.act(jug, { t: 'next' }); E.act(jug, { t: 'blind' }); A(E.view(jug).chainMax === 5, 'and 5 again the blind after'); }
		const d6 = withTag('tag_d_six'); E.act(d6, { t: 'pass' }); E.act(d6, { t: 'blind' }); const ph = beat(d6);
		A(ph === 'shop' && E.view(d6).reroll === 0, 'D6 Tag: the next shop\'s rerolls start at $0', [ph, E.view(d6).reroll]);
		const cp = withTag('tag_coupon'); E.act(cp, { t: 'pass' }); E.act(cp, { t: 'blind' }); beat(cp);
		A(cp.phase === 'shop' && E.view(cp).shopJokers.every((j) => j.cost === 0) && E.view(cp).packs.every((p) => p.cost === 0), 'Coupon Tag: the next shop\'s cards and packs are free');
		const vt = withTag('tag_voucher'); E.act(vt, { t: 'pass' }); E.act(vt, { t: 'blind' }); beat(vt);
		A(vt.phase === 'shop' && E.view(vt).vouchers.length === 2, 'Voucher Tag: the next shop has a second voucher');
		const gb = withTag('tag_garbage');
		A(!gb || /unused Bomb/.test(E.view(gb).tag.text), 'Garbage Tag\'s words say Bomb for discard' + (gb ? ' (' + E.view(gb).tag.text + ')' : ' (no seed of the first 400 offers it first)'));
	}

	// ---- a tag that opens a pack
	{
		const ch = withTag('tag_charm'), r = E.act(ch, { t: 'pass' }), v = E.view(ch);
		A(r.ok && ch.phase === 'pack' && v.pack.cards.length === 5 && v.pack.picks === 2 && v.pack.cards.every((c) => c.set === 'Tarot' || c.set === 'Spectral') && v.board.flat().filter(Boolean).length === 7, 'Charm Tag: a free Mega Arcana Pack opens at once (5 tarots, choose 2), with a row of 7 bubbles to pick from', [ch.phase, v.pack && v.pack.picks]);
		const ti = v.pack.cards.findIndex((c) => c.pick && c.key !== 'c_death'), tc = v.pack.cards[ti >= 0 ? ti : 0];
		const t = E.act(ch, { t: 'take', i: ti >= 0 ? ti : 0, ...(tc.pick ? { cells: [[3, 0]] } : {}) });
		while (ch.phase === 'pack') E.act(ch, { t: 'skip' });
		const w = E.view(ch);
		A(t.ok && ch.phase === 'blind' && w.slot === 'Big' && w.board.flat().filter(Boolean).length === 0 && w.deck === G().playing_cards.length && E.act(ch, { t: 'blind' }).ok && E.view(ch).board.flat().filter(Boolean).length === Math.min(49, G().playing_cards.length), 'a tarot is taken on a picked bubble; the pack closed, the Big Blind is on offer and deals as ever', [ch.phase, w.slot]);
		const R = E.replay(ch.seed, ch.acts);
		A(R && JSON.stringify(E.view(R).board) === JSON.stringify(E.view(ch).board), 'that run replays from its record');
		const bf = withTag('tag_buffoon');
		if (bf) { E.act(bf, { t: 'pass' }); const bv = E.view(bf); A(bf.phase === 'pack' && bv.pack.cards.every((c) => c.set === 'Joker') && bv.board.flat().filter(Boolean).length === 0 && E.act(bf, { t: 'take', i: 0 }).ok, 'Buffoon Tag: a free Mega Buffoon Pack (jokers; no board is dealt for it)'); }
	}

	// ---- the last two jokers
	{
		A(live('j_throwback') && live('j_diet_cola') && Object.values(JOKERS).every((j) => j.batch <= 7) && Object.keys(JOKERS).filter(live).length === 150, 'Throwback and Diet Cola are live: all 150 jokers are in the game');
		const S = E.create('tg-0'); give('j_throwback'); E.act(S, { t: 'pass' }); E.act(S, { t: 'pass' });
		A(/Currently X1\.5\b/.test(E.view(S).jokers[0].text), 'Throwback: X0.25 Mult for each blind skipped this run (2 skipped: X1.5)', E.view(S).jokers[0].text);
		const D = E.create('tg-0'); give('j_diet_cola'); const s = E.act(D, { t: 'sell', i: 0 });
		A(s.ok && E.view(D).tags.length === 1 && E.view(D).tags[0].key === 'tag_double' && E.view(D).jokers.length === 0, 'Diet Cola: sold, it leaves a Double Tag');
		const k0 = E.view(D).tag.key, m0 = E.view(D).dollars; E.act(D, { t: 'pass' });
		A(k0 === 'tag_economy' && E.view(D).dollars === m0 * 4 && E.view(D).tags.length === 0, 'the Double Tag copies the next tag taken: the Economy Tag doubles the money twice', [k0, m0, E.view(D).dollars]);
	}

	// ---- a run begun under the earlier rules
	{
		const S = E.create('tg-0', 9);
		A(E.view(S).rev === 9 && E.view(S).tag === null && !E.act(S, { t: 'pass' }).ok && E.replay('tg-0', 'vJK') === null && Eng.decode('vKK')[0].t === 'pass' && E.replay('tg-0', 'vKK'), 'a run of revision 9 has no blind to skip: a record of those rules with a skip in it does not replay; a newer one does');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
