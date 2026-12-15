// pokespire/js/upgrades.js — S3: EVERY CARD HAS ONE UPGRADED FORM (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15:
// "I also want to make cards upgradeable like in slay the spire"). A card is upgraded once; its upgraded form is its
// name with a "+" and ONE thing made better. The form is made BY RULE from the card's own effects, so all of the move
// cards have one without hand work; UPGRADE_BY_HAND holds the cards the rule serves badly.
//
// The rule, the first that fits:
//   1. it deals damage         -> about 30% more (at least +2; a move that hits several times, +1 a hit at least)
//   2. it gives Block          -> about 30% more (at least +3)
//   3. it gives or applies a condition by a number -> 1 more of the first
//   4. it heals a share of HP  -> 10 points more
//   5. it sets weather, terrain or a screen for some turns -> 2 turns more
//      (a card that already draws cards, now or next turn, draws 1 more)
//   6. it Exhausts             -> it no longer does
//   7. anything else           -> it also draws 1 card
// An upgrade NEVER makes a card cheaper (the owner's standing rule: a buff never lowers a cost).
// Pure: no page, no randomness. combat.js puts each upgraded form in its CARD table under "<id>+".

export const UP_MARK = '+';
export const upKey = (id) => String(id) + UP_MARK;
export const isUpKey = (key) => String(key).endsWith(UP_MARK);
export const baseKey = (key) => (isUpKey(key) ? String(key).slice(0, -1) : String(key));

const more = (n, share, least) => n + Math.max(least, Math.round(n * share));
/** Put `to` where `from` first stands in the text; null when it does not stand there. */
const swap = (text, from, to) => { const i = String(text).indexOf(from); return i < 0 ? null : text.slice(0, i) + to + text.slice(i + from.length); };

/**
 * Cards the rule serves badly, by hand: id -> (card) => { fx?, text, mark, exhaust? } or null to leave it to the rule.
 * (A card whose numbers are tied to one another in its text, so that changing one by rule would make the text untrue.)
 */
export const UPGRADE_BY_HAND = {
	// Guard is the starter deck's only Block card: 5 -> 8, as the rule would give, written out so that it is pinned.
	guard: (c) => ({ fx: c.fx.map((f) => (f.op === 'block' ? { ...f, n: 8 } : f)), text: 'Gain 8 Block.', mark: '8' }),
};

/** What the rule changes: { fx, text, mark, exhaust?, how } (mark = the changed words, shown green on the card). */
function byRule(c) {
	const fx = (c.fx || []).map((f) => ({ ...f }));
	const text = String(c.text || '');
	// 1. damage (every "deal n" of the card grows; the text's first "Deal n damage" is the one shown)
	const hit = fx.find((f) => f.op === 'dmg' && Number.isFinite(f.n) && f.n > 0);
	if (hit) {
		const n0 = hit.n, n1 = (hit.hits || 1) > 1 ? more(n0, 0.3, 1) : more(n0, 0.3, 2), t = swap(text, `Deal ${n0} damage`, `Deal ${n1} damage`);
		if (t) { for (const f of fx) if (f.op === 'dmg' && f.n === n0) f.n = n1; return { fx, text: t, mark: String(n1), how: 'damage' }; }
	}
	// (an exact amount of damage grows the same way)
	const fixed = fx.find((f) => f.op === 'dmgFixed' && Number.isFinite(f.n) && f.n > 0);
	if (fixed) { const n1 = more(fixed.n, 0.3, 2), t = swap(text, `exactly ${fixed.n} damage`, `exactly ${n1} damage`); if (t) { fixed.n = n1; return { fx, text: t, mark: String(n1), how: 'damage' }; } }
	// 2. Block
	const blk = fx.find((f) => f.op === 'block' && Number.isFinite(f.n) && f.n > 0);
	if (blk) { const n1 = more(blk.n, 0.3, 3), t = swap(text, `Gain ${blk.n} Block`, `Gain ${n1} Block`); if (t) { blk.n = n1; return { fx, text: t, mark: String(n1), how: 'block' }; } }
	// 3. a condition by a number
	for (const f of fx) {
		if ((f.op !== 'gain' && f.op !== 'apply') || !Number.isFinite(f.n) || f.n <= 0 || f.n >= 20) continue;
		const verb = f.op === 'gain' ? 'Gain' : 'Apply', t = swap(text, `${verb} ${f.n} `, `${verb} ${f.n + 1} `);
		if (t) { f.n += 1; return { fx, text: t, mark: String(f.n), how: 'condition' }; }
	}
	// 4. a heal by share
	const heal = fx.find((f) => f.op === 'heal' && Number.isFinite(f.pct) && f.pct > 0 && f.pct < 0.9);
	if (heal) { const p0 = Math.round(heal.pct * 100), p1 = p0 + 10, t = swap(text, `Heal ${p0}%`, `Heal ${p1}%`); if (t) { heal.pct = p1 / 100; return { fx, text: t, mark: p1 + '%', how: 'heal' }; } }
	// 5. turns of weather, terrain, a screen
	const timed = fx.find((f) => ['weather', 'terrain', 'screen', 'field'].includes(f.op) && Number.isFinite(f.turns) && f.turns > 0 && f.turns < 20);
	if (timed) { const t = swap(text, `for ${timed.turns} turns`, `for ${timed.turns + 2} turns`); if (t) { timed.turns += 2; return { fx, text: t, mark: String(timed.turns), how: 'turns' }; } }
	// (a card that already draws, now or next turn, draws 1 more)
	for (const f of fx) {
		if ((f.op !== 'draw' && f.op !== 'drawNext') || !Number.isFinite(f.n) || f.n <= 0 || f.n >= 9) continue;
		const n0 = f.n, n1 = n0 + 1, was = f.op === 'draw' ? [`Draw ${n0} card${n0 > 1 ? 's' : ''}`, `Draw ${n0}.`] : [`draw ${n0} more card${n0 > 1 ? 's' : ''}`], now = f.op === 'draw' ? [`Draw ${n1} cards`, `Draw ${n1}.`] : [`draw ${n1} more cards`];
		for (let k = 0; k < was.length; k++) { const t = swap(text, was[k], now[k]); if (t) { f.n = n1; return { fx, text: t, mark: String(n1), how: 'draw more' }; } }
	}
	// 6. Exhaust goes
	if (c.exhaust && / ?Exhaust\.\s*$/.test(text)) return { fx, text: text.replace(/ ?Exhaust\.\s*$/, '') || 'No longer Exhausts.', mark: '', exhaust: false, how: 'exhaust' };
	// 7. it also draws a card
	fx.push({ op: 'draw', n: 1 });
	return { fx, text: (text ? text.replace(/\s+$/, '') + ' ' : '') + 'Draw 1 card.', mark: 'Draw 1 card.', how: 'draw' };
}

/** The upgraded form of a card (null for a card that has none: a power, or a form that is already upgraded). */
export function upgradeCard(c) {
	if (!c || c.up || c.kind === 'power' || c.kind === 'curse' || !c.id) return null;   // (a curse has no upgraded form)
	// (a card may carry its own upgrade, written with it: `upgrade: { fx, text, mark }`, as the Spire set's do where the rule would be wrong)
	const made = (c.upgrade && { ...c.upgrade, how: 'hand' }) || (UPGRADE_BY_HAND[c.id] && UPGRADE_BY_HAND[c.id](c)) || byRule(c);
	const out = { ...c, key: upKey(c.id), base: c.id, up: true, name: c.name + UP_MARK, fx: made.fx || c.fx, text: made.text, mark: made.mark || '', how: made.how || 'hand' };
	// (where the changed words stand in the new text: the first place the two texts differ, if the words are there)
	if (out.mark) { const old = String(c.text || ''); let i = 0; while (i < old.length && i < out.text.length && old[i] === out.text[i]) i++; const from = Math.max(0, i - out.mark.length), at = out.text.indexOf(out.mark, from); out.markAt = at >= 0 ? at : out.text.lastIndexOf(out.mark); }
	if (made.exhaust === false) delete out.exhaust;
	if (made.hooks) out.hooks = made.hooks;
	delete out.upgrade;
	return out;
}
