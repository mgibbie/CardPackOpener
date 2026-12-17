// pokespire/js/runstats.js — HOW A RUN WENT (Plans/POKESPIRE_POLISH2_PLAN.md, stage 7; owner, 2026-12-17).
// The numbers of a run, for the screen that says how it ended. They are counted BESIDE the run, by playing its record again
// and watching: nothing is kept in the run, so a recorded run is compared by what it always was, and a run from before this
// was written has its numbers too. Pure: no page, no clock.
import * as Rec from './record.js';
import { actRun } from './run.js';
import { CARD, actFrames, act as fightAct } from './combat.js';

const nameOf = (id) => (CARD.get(id) || { name: id }).name;
/**
 * -> null if the record is not one, else {
 *   done,                                   (false: a letter pair stood for no move, and the count stops there)
 *   phase,                                  ('won' | 'lost' | where the run stands)
 *   actions, fights, wins, turns,
 *   cards,                                  (cards you played)
 *   most: { id, name, n } | null,           (the card played most; the earlier one on a tie)
 *   dealt: { n, card, to } | null,          (the most HP one card of yours took from one enemy)
 *   taken: { n, card, by, who } | null,     (the most HP one enemy's turn took from one Pokemon of yours)
 *   road: [{ act, r, c, type }],            (the stops entered, in order)
 *   beat: { by, card, turn, fight } | null  (lost: the enemy whose turn ended it, its card, the turn, the kind of fight)
 * }
 */
export function runStats(seed, campaign, acts) {
	if (!Rec.SEED_RE.test(String(seed)) || !Rec.CAMPAIGN_RE.test(String(campaign || '')) || !Rec.ACTS_RE.test(String(acts)) || acts.length > Rec.MAX_ACTS) return null;
	const rev = Rec.rulesOf(acts), level = Rec.levelOf(acts);
	if (rev == null || level == null) return null;
	const body = Rec.bodyOf(acts);
	let R = Rec.startRun(seed, campaign, rev, level);
	const out = { done: true, phase: R.phase, actions: 0, fights: 0, wins: 0, turns: 0, cards: 0, most: null, dealt: null, taken: null, road: [], beat: null };
	const played = new Map();   // (id -> [n, first])
	let lastFoe = null;
	for (let k = 0; k + 2 <= body.length; k += 2) {
		const a = Rec.decode(R, body.slice(k, k + 2));
		if (!a) { out.done = false; break; }
		const S0 = R.phase === 'combat' ? R.combat : null;
		if (S0 && a.t === 'fight' && a.a.t === 'play') {
			const u = S0.units.find((x) => x.uid === a.a.u), inst = u && u.hand[a.a.h], id = inst ? inst.id : null;
			if (id) { out.cards++; const base = id.replace(/\+$/, ''); const p = played.get(base) || [0, out.cards]; p[0]++; played.set(base, p); }
			// (the most one card took from one enemy: the fight's own step, looked at before the run moves on)
			let S1 = null; try { S1 = fightAct(S0, a.a); } catch (e) { S1 = null; }
			if (S1) for (const f of S0.units) { if (f.side !== 'foe') continue; const g = S1.units.find((x) => x.uid === f.uid); if (!g) continue; const n = f.hp - Math.max(0, g.hp); if (n > 0 && (!out.dealt || n > out.dealt.n)) out.dealt = { n, card: nameOf(id), to: f.name }; }
		}
		if (S0 && a.t === 'fight' && a.a.t === 'end') {
			out.turns++;
			// (the enemies' turn, one enemy at a time: what each took from each Pokemon of yours)
			let F = null; try { F = actFrames(S0, a.a).frames; } catch (e) { F = null; }
			let prev = S0;
			for (const fr of F || []) {
				const foe = fr.S.units.find((x) => x.uid === fr.by) || prev.units.find((x) => x.uid === fr.by) || { name: '?' };
				for (const m of prev.units) { if (m.side !== 'you') continue; const g = fr.S.units.find((x) => x.uid === m.uid); if (!g) continue; const n = m.hp - Math.max(0, g.hp); if (n > 0 && (!out.taken || n > out.taken.n)) out.taken = { n, card: fr.id ? nameOf(fr.id) : '', by: foe.name, who: m.name }; }
				lastFoe = { by: foe.name, card: fr.id ? nameOf(fr.id) : '', turn: (S0.round || 0) + 1, fight: (R.node && R.node.type) || '' };   // (if the run ends in this turn, this one ended it)
				prev = fr.S;
			}
		}
		const pos0 = R.pos ? R.act + ':' + R.pos.r + ':' + R.pos.c : '', turn0 = S0 ? (S0.round || 0) + 1 : 0, fight0 = (R.node && R.node.type) || '', wasEnd = !!(S0 && a.t === 'fight' && a.a.t === 'end');
		R = actRun(R, a);
		if (R.phase === 'lost') out.beat = wasEnd && lastFoe ? lastFoe : { by: '', card: '', turn: turn0, fight: fight0 };
		if (!wasEnd) lastFoe = null;
		out.actions++;
		const pos1 = R.pos ? R.act + ':' + R.pos.r + ':' + R.pos.c : '';
		if (pos1 && pos1 !== pos0) out.road.push({ act: R.act, r: R.pos.r, c: R.pos.c, type: (R.node && R.node.type) || '' });
	}
	out.phase = R.phase; out.fights = (R.stats && R.stats.fights) || 0; out.wins = (R.stats && R.stats.wins) || 0;
	if (R.phase !== 'lost') out.beat = null;
	let best = null; for (const [id, [n, first]] of played) if (!best || n > best.n || (n === best.n && first < best.first)) best = { id, n, first };
	out.most = best ? { id: best.id, name: nameOf(best.id), n: best.n } : null;
	out.team = R.team.map((m) => ({ name: m.name, species: m.species, level: m.level, hp: m.hp, maxHp: m.maxHp, deck: m.deck.slice() }));
	out.relics = (R.relics || []).filter((r) => r.kind === 'key').map((r) => r.id);
	return out;
}
/** A time in words: "4 min 20 s", "1 h 5 min". */
export function timeWords(ms) {
	const s = Math.max(0, Math.round((+ms || 0) / 1000));
	if (s < 60) return s + ' s';
	if (s < 3600) return Math.floor(s / 60) + ' min ' + (s % 60) + ' s';
	return Math.floor(s / 3600) + ' h ' + Math.floor((s % 3600) / 60) + ' min';
}
