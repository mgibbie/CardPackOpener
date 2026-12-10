// tune.js — a figurine's TUNE in a watched match (owner, 2026-12-10: Shadow Circuit's trainers should do more than add
// levels: "build the Poketactica change for in-battle effects"). A figurine handed to a watched match (battle.js
// setup.pvp.step: every seat a computer) may carry `tune`, what the game that set the match up changes about it for this
// one battle:
//   move, jump   tiles further it walks / higher it climbs (-2 to 3)
//   hp           its max HP, in percent of its own (25 to 400)
//   deal, take   the damage its moves deal / the damage moves deal to it, in percent (25 to 400)
//   boosts       stat stages it starts with: { atk, def, spa, spd, spe, acc, eva } (-6 to 6 each)
//   status       a status it has from the moment it comes onto the board (its type or ability may still shrug it off)
//   crit         true: it lands critical hits more often (as after Focus Energy)
// (what it HOLDS is the figurine's own `held`, as in every battle.) Read nowhere else: a campaign battle and an online
// match ignore it, so a player's figurine cannot bring one. Pure.
export const TUNE_STATUS = Object.freeze(['psn', 'tox', 'brn', 'par', 'slp', 'frz']);
export const TUNE_STAGES = Object.freeze(['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva']);
const whole = (n, lo, hi) => (Number.isFinite(n) ? Math.max(lo, Math.min(hi, Math.round(n))) : null);

/** A tune as the battle reads it (out-of-range numbers are brought in range, what it does not know is dropped). null: nothing to change. */
export function cleanTune(t) {
	if (!t || typeof t !== 'object') return null;
	const out = {};
	for (const k of ['move', 'jump']) { const n = whole(t[k], -2, 3); if (n) out[k] = n; }
	for (const k of ['hp', 'deal', 'take']) { const n = whole(t[k], 25, 400); if (n != null && n !== 100) out[k] = n; }
	if (t.boosts && typeof t.boosts === 'object') { const b = {}; for (const k of TUNE_STAGES) { const n = whole(t.boosts[k], -6, 6); if (n) b[k] = n; } if (Object.keys(b).length) out.boosts = b; }
	if (TUNE_STATUS.includes(t.status)) out.status = t.status;
	if (t.crit === true) out.crit = true;
	return Object.keys(out).length ? out : null;
}
/** Two tunes on one figurine: tiles and stages add, percents multiply, the first status stays. */
export function mergeTune(a, b) {
	a = cleanTune(a); b = cleanTune(b);
	if (!a || !b) return a || b;
	const boosts = {}; for (const k of TUNE_STAGES) { const n = ((a.boosts || {})[k] || 0) + ((b.boosts || {})[k] || 0); if (n) boosts[k] = n; }
	return cleanTune({ move: (a.move || 0) + (b.move || 0), jump: (a.jump || 0) + (b.jump || 0),
		hp: (a.hp || 100) * (b.hp || 100) / 100, deal: (a.deal || 100) * (b.deal || 100) / 100, take: (a.take || 100) * (b.take || 100) / 100,
		boosts, status: a.status || b.status, crit: !!(a.crit || b.crit) });
}
const STAGE_SAY = { atk: 'Attack', def: 'Defense', spa: 'Sp. Atk', spd: 'Sp. Def', spe: 'Speed', acc: 'Accuracy', eva: 'Evasion' };
const STATUS_SAY = { psn: 'poisoned', tox: 'badly poisoned', brn: 'burned', par: 'paralysed', slp: 'asleep', frz: 'frozen' };
const sign = (n) => (n > 0 ? '+' + n : '−' + -n);
const pct = (n) => sign(n - 100) + '%';
/** A tune in words, for a page: ['+2 Move', '+30% HP', 'Starts poisoned' ...] */
export function tuneSay(t) {
	t = cleanTune(t);
	if (!t) return [];
	const out = [];
	if (t.move) out.push(sign(t.move) + ' Move');
	if (t.jump) out.push(sign(t.jump) + ' Jump');
	if (t.hp) out.push(pct(t.hp) + ' HP');
	if (t.deal) out.push(pct(t.deal) + ' damage dealt');
	if (t.take) out.push(pct(t.take) + ' damage taken');
	for (const k of TUNE_STAGES) if (t.boosts && t.boosts[k]) out.push(sign(t.boosts[k]) + ' ' + STAGE_SAY[k]);
	if (t.crit) out.push('More critical hits');
	if (t.status) out.push('Starts ' + STATUS_SAY[t.status]);
	return out;
}
/** How much of a move's damage lands, by the two figurines' tunes (1 when neither has one). */
export const tuneMult = (u, v) => ((u && u.tune && u.tune.deal) || 100) / 100 * (((v && v.tune && v.tune.take) || 100) / 100);
/** Put a tune on a unit that has just been made (before the battle starts). */
export function applyTune(u, tune) {
	const t = cleanTune(tune);
	if (!t) return;
	u.tune = t;
	if (t.move) u.move = Math.max(1, u.move + t.move);
	if (t.jump) u.jump = Math.max(0, u.jump + t.jump);
	if (t.hp) u.maxHP = u.hp = Math.max(1, Math.floor(u.maxHP * t.hp / 100));
	if (t.boosts) for (const k of TUNE_STAGES) if (t.boosts[k]) u.boosts[k] = Math.max(-6, Math.min(6, (u.boosts[k] || 0) + t.boosts[k]));
	if (t.crit) u.focus = true;
}
