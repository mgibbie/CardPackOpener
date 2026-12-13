// bubblebop_joker_audit_test.mjs — THE JOKER AUDIT'S RULINGS (owner, 2026-12-12: "make sure all the jokers work correctly in
// Bubblebop ... verify that no part of their effects are failing"; tools/bubblebop_joker_audit.mjs found where the board cut a
// part of a joker away, Plans/BUBBLEBOP_JOKER_AUDIT.md, and the owner ruled on each). Rules revision 18, each against 17:
//   - the round's first deal: the jokers that read it (Castform's forecast, the rain readers, ...) read the board's bottom row of 7; the
//     jokers that count cards drawn count none for it (the owner's ruling: only bubbles that drop in are drawn)
//   - Magmar: the round's first Bomb destroys its centre bubble for good, and Magmar gains +2 Mult
//   - Seviper: a Bomb dropped in a corner (as a chain of exactly 3) gives +1 chain length this round
//   - Shedinja: its Wonder Guard and its money read only the bubbles beside the chain, side by side
//   - each says so in the board's words
//   node overworld/tests/bubblebop_joker_audit_test.mjs
import * as E from '../../bubblebop/js/solo.js';
import * as Eng from '../../bubblebop/js/engine.js';
import '../../bubblebop/js/modsource.js';
import { add_joker, E_MANAGER, P_CARDS, Card } from '../../micatro/js/engine/core.js';

let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
const G = () => Eng._G(), R = () => Eng._R();
const MODS = ['pokermon', 'nacho', 'pokermonplus'];
/** A run of revision `rev` with these jokers, its blind taken. */
function run(seed, rev, keys) {
	const S = E.create(seed, rev, { pages: false, mods: MODS });
	const js = keys.map((k) => add_joker(k)); E_MANAGER.flush();
	E.act(S, { t: 'blind' });
	return { S, js };
}

try {
	await E.loadMods(MODS);
	A(E.RULES_REV >= 18, 'the rules are at revision 18 or later (the joker audit\'s rulings)', E.RULES_REV);
	// ---- the first deal
	{
		const now = run('aud-deal', 18, ['j_poke_castform', 'j_poke_tympole', 'j_poke_spearow']), [cast, tym, spear] = now.js;
		const round = G().GAME.round;
		A(cast.ability.extra.forecast_round === round && tym.ability.extra.forecast_round === round, 'revision 18: Castform and Tympole read the round\'s first deal', [cast.ability.extra, tym.ability.extra.forecast_round, round]);
		A((spear.ability.extra.cards_drawn | 0) === 0, 'the first deal is no cards drawn: Spearow counts 0 for it', spear.ability.extra.cards_drawn);
		A(E.view(now.S).board.flat().filter(Boolean).length === 49 && G().hand.cards.length === 0, 'the board is whole again after its reading, and Micatro\'s hand empty');
		// (it reads the bottom row of 7: the bubbles in Micatro's hand while the first deal is read are the board's bottom row)
		{
			let seen = null; const f = Card.prototype.calculate_joker;
			Card.prototype.calculate_joker = function (ctx) { if (ctx && ctx.hand_drawn && !seen && this.config.center.key === 'j_poke_tympole') seen = G().hand.cards.map((c) => c.sort_id); return f.call(this, ctx); };
			try { const S = E.create('aud-row', 18, { pages: false, mods: MODS }); add_joker('j_poke_tympole'); E_MANAGER.flush(); E.act(S, { t: 'blind' });
				const row = [0, 1, 2, 3, 4, 5, 6].map((x) => R().board[x][0]).sort((a, b) => a - b);
				A(!!seen && JSON.stringify(seen.slice().sort((a, b) => a - b)) === JSON.stringify(row), 'it reads the board\'s bottom row of 7: those are the bubbles in hand while the first deal is read', [seen, row]);
			} finally { Card.prototype.calculate_joker = f; }
		}
		const old = run('aud-deal', 17, ['j_poke_castform', 'j_poke_tympole']);
		A(old.js[0].ability.extra.forecast_round !== G().GAME.round, 'revision 17 (as it was): no first deal was read', old.js[0].ability.extra.forecast_round);
	}
	// ---- Magmar
	{
		const { S, js: [mag] } = run('aud-magmar', 18, ['j_poke_magmar']);
		const n0 = G().playing_cards.length, centre = R().byId.get(R().board[3][3]);
		E.act(S, { t: 'bomb', at: [3, 3] });
		A(mag.ability.extra.mult === 2 && G().playing_cards.length === n0 - 1 && !G().playing_cards.includes(centre), 'revision 18: the round\'s first Bomb destroys its centre bubble for good, and Magmar gains +2 Mult', [mag.ability.extra.mult, n0, G().playing_cards.length]);
		const other = run('aud-magmar2', 18, ['j_poke_magmar']);
		G().GAME.current_round.discards_left += 1;
		E.act(other.S, { t: 'bomb', at: [3, 3] }); const n1 = G().playing_cards.length; E.act(other.S, { t: 'bomb', at: [1, 5] });
		A(other.js[0].ability.extra.mult === 2 && G().playing_cards.length === n1, 'only the round\'s first Bomb: a second does nothing', [other.js[0].ability.extra.mult]);
		const old = run('aud-magmar', 17, ['j_poke_magmar']); const o0 = G().playing_cards.length;
		E.act(old.S, { t: 'bomb', at: [3, 3] });
		A(old.js[0].ability.extra.mult === 0 && G().playing_cards.length === o0, 'revision 17 (as it was): a Bomb of 9 does nothing for Magmar');
	}
	// ---- Seviper
	{
		const { S } = run('aud-seviper', 18, ['j_poke_seviper']), c0 = E.view(S).chainMax;
		G().GAME.current_round.discards_left += 1;
		E.act(S, { t: 'bomb', at: [3, 3] }); const c1 = E.view(S).chainMax;
		E.act(S, { t: 'bomb', at: [0, 6] }); const c2 = E.view(S).chainMax;
		A(c1 === c0 && c2 === c0 + 1, 'revision 18: a Bomb in the middle does nothing; a Bomb in a corner gives +1 chain length', [c0, c1, c2]);
		const three = run('aud-seviper3', 18, ['j_poke_seviper']), d0 = E.view(three.S).chainMax;
		E.act(three.S, { t: 'pop', path: [[0, 0], [1, 0], [2, 0]] });
		A(E.view(three.S).chainMax === d0 + 1, 'a chain of exactly 3 gives +1 chain length (as before)', [d0, E.view(three.S).chainMax]);
		const old = run('aud-seviper', 17, ['j_poke_seviper']), e0 = E.view(old.S).chainMax;
		E.act(old.S, { t: 'bomb', at: [0, 6] });
		A(E.view(old.S).chainMax === e0, 'revision 17 (as it was): a corner Bomb does nothing for Seviper');
	}
	// ---- Shedinja
	{
		// a chain of one bubble at (3, 3): the target rank set on a diagonal neighbour only, then on a side neighbour
		const setup = (rev, where) => {
			const o = run('aud-shed-' + where, rev, ['j_sonfive_shedinja']), sh = o.js[0];
			const t = sh.ability.extra.targets.map((x) => Number(x.id));
			// (every bubble round the chain is made a rank that is no target, then one of them a target)
			const safe = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].find((r) => !t.includes(r));
			const letter = (id) => ({ 10: 'T', 11: 'J', 12: 'Q', 13: 'K', 14: 'A' }[id] || String(id));
			const set = (x, y, id) => { const c = R().byId.get(R().board[x][y]); c.set_base(P_CARDS['S_' + letter(id)]); };
			for (const [x, y] of [[2, 2], [2, 3], [2, 4], [3, 2], [3, 4], [4, 2], [4, 3], [4, 4]]) set(x, y, safe);
			if (where === 'diagonal') set(2, 2, t[0]); else set(2, 3, t[0]);
			E.act(o.S, { t: 'pop', path: [[3, 3]] });
			return { alive: G().jokers.cards.includes(sh), money: sh.ability.extra.money };
		};
		const diag = setup(18, 'diagonal'), side = setup(18, 'side');
		A(diag.alive && !side.alive, 'revision 18: a target rank on a diagonal of the chain spares Shedinja; beside it, side by side, it faints', [diag, side]);
		A(diag.money === 2 * 1 || diag.money === 2, 'its money counts the unique ranks beside the chain only ($2 for the one rank there)', diag.money);
		const old = setup(17, 'diagonal');
		A(!old.alive, 'revision 17 (as it was): the whole ring counts, so a diagonal target rank fainted it');
	}
	// ---- the board's words
	{
		const cat = [...Eng.modCatalog('pokermon'), ...Eng.modCatalog('pokermonplus')], tx = (k) => (cat.find((c) => c.key === k) || {}).text || '';
		A(/first Bomb destroys its centre bubble/.test(tx('j_poke_magmar')) && /Bomb in a corner/.test(tx('j_poke_seviper')) && /beside the chain/.test(tx('j_sonfive_shedinja')), 'each says what it does on the board', [tx('j_poke_magmar'), tx('j_poke_seviper'), tx('j_sonfive_shedinja')]);
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
