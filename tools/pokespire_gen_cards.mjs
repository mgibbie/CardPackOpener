// pokespire_gen_cards.mjs — POKESPIRE'S CARDS: one for every move of the game, made from THE GAME'S OWN DATA (owner,
// 2026-12-12: "Use the data from my actual game"): overworld/data/moves_battle.json (name, type, category, power,
// accuracy, priority), the battle rules' effect tables overworld/rules/movefx.js (MOVE_FX) and rules/tables.js
// (STAT_MOVES, SPREAD_MOVES, NEVER_MISS, ...). A move whose effect these tables give is made by the rules of
// Plans/POKESPIRE_PLAN.md section 3; a move the game handles by its own code (battle.js) is made by hand in
// tools/pokespire/curated_moves.json, and every ability in tools/pokespire/curated_abilities.json. Writes
// pokespire/js/cards.js and prints what still waits for a hand-made card.
//   node tools/pokespire_gen_cards.mjs [--list]      (--list: the moves and abilities with no card yet)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MOVE_FX } from '../overworld/rules/movefx.js';
import { STAT_MOVES, SPREAD_MOVES, PUNCH_MOVES, BITE_MOVES, PULSE_MOVES, BULLET_MOVES, POWDER_MOVES, SLICING_MOVES, SOUND_MOVES, WIND_MOVES } from '../overworld/rules/tables.js';
import { normalize, ABILITY_NAMES } from './pokespire/normalize.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MOVES = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/moves_battle.json'), 'utf8'));
const ABIL = JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data/species_abilities.json'), 'utf8'));
const readJSON = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8')); } catch (e) { return d; } };
// (the hand-made cards: every tools/pokespire/curated_moves*.json and curated_abilities*.json, merged)
const curated = (prefix) => { const dir = path.join(ROOT, 'tools/pokespire'), o = {}; if (!fs.existsSync(dir)) return o; for (const f of fs.readdirSync(dir).filter((x) => x.startsWith(prefix) && x.endsWith('.json')).sort()) Object.assign(o, readJSON('tools/pokespire/' + f, {})); return o; };
const CUR_MOVES = curated('curated_moves'), CUR_ABIL = curated('curated_abilities');

// ---------------------------------------------------------------- the owner's scale (Plans/POKESPIRE_PLAN.md 3)
const RATE = [0.11, 0.15, 0.17, 0.19];   // damage per point of power, by cost
const costOf = (p) => (p <= 60 ? 1 : p <= 100 ? 2 : 3);
const STACKS = (ch) => Math.max(1, Math.round((4 * ch) / 100));   // Burn / Poison stacks from a chance
const HARD = new Set(['par', 'slp', 'frz']);
const COND = { brn: 'burn', psn: 'poison', par: 'paralysis', slp: 'sleep', frz: 'freeze' };
/** A stat change, as the deckbuilder's conditions (the owner: merged). On yourself or on the target. */
function statFx(stat, d, onSelf) {
	if (onSelf) {
		if (d > 0) {
			if (stat === 'atk' || stat === 'spa') return { op: 'gain', cond: 'strength', n: d };
			if (stat === 'def' || stat === 'spd') return { op: 'gain', cond: 'dexterity', n: d };
			if (stat === 'spe') return { op: 'drawNext', n: d };
			if (stat === 'eva') return { op: 'block', n: 4 * d };
			if (stat === 'acc') return { op: 'draw', n: 1 };
			return null;
		}
		if (stat === 'atk' || stat === 'spa') return { op: 'apply', cond: 'weak', n: -d, to: 'self' };
		if (stat === 'def' || stat === 'spd') return { op: 'apply', cond: 'vulnerable', n: -d, to: 'self' };
		if (stat === 'spe') return { op: 'apply', cond: 'frail', n: -d, to: 'self' };
		return null;
	}
	if (d < 0) {
		if (stat === 'atk' || stat === 'spa') return { op: 'apply', cond: 'weak', n: -d, to: 'target' };
		if (stat === 'def' || stat === 'spd') return { op: 'apply', cond: 'vulnerable', n: -d, to: 'target' };
		if (stat === 'spe') return { op: 'apply', cond: 'frail', n: -d, to: 'target' };
		if (stat === 'acc') return { op: 'apply', cond: 'weak', n: 1, to: 'target' };
		if (stat === 'eva') return { op: 'apply', cond: 'vulnerable', n: 1, to: 'target' };
		return null;
	}
	// (a target's stat RAISED: Swagger, Flatter, Spicy Extract)
	if (stat === 'atk' || stat === 'spa') return { op: 'gain', cond: 'strength', n: d, to: 'target' };
	if (stat === 'def' || stat === 'spd') return { op: 'gain', cond: 'dexterity', n: d, to: 'target' };
	return null;
}
const statsOf = (o) => (o.stats ? Object.entries(o.stats) : o.stat ? [[o.stat, o.d]] : []);
const merge = (fx) => { const out = []; for (const f of fx) { const same = out.find((g) => g.op === f.op && g.cond === f.cond && g.to === f.to && ['gain', 'apply', 'drawNext'].includes(f.op)); if (same) same.n += f.n; else out.push({ ...f }); } return out; };

/** A move with the game's own effect tables: its card, or null (made by hand). */
function ruleCard(id, m) {
	const fx = MOVE_FX[id] || {}, st = STAT_MOVES[id] || null;
	const known = new Set(['sec', 'status', 'bad', 'confuse', 'drain', 'recoil', 'hits', 'selfDrop', 'postBoost', 'postBoostCh', 'heal', 'recharge', 'pivot', 'chargeText', 'lockIn', 'trap', 'protect', 'weather', 'terrain', 'hazard', 'screen', 'seed', 'regen', 'selfBoost', 'foeBoost', 'foeBoost2', 'firstTurn', 'leaveOne', 'breaksProtect', 'selfKO', 'vanish', 'endure', 'cureSelf']);
	const unknown = Object.keys(fx).filter((k) => !known.has(k));
	if (unknown.length) return null;
	const out = [], attack = m.power > 1 && m.category !== 'Status';
	if (!attack && m.category !== 'Status') return null;   // (a damaging move of 0 or 1 power: its own code)
	if (!attack && !Object.keys(fx).length && !st) return null;   // (a status move the tables do not give: its own code)
	const spread = SPREAD_MOVES.has(id);
	// the cost and the damage (the owner's scale; accuracy folded into power: "cards always hit")
	let cost = 1, dmg = 0, hits = 1;
	if (attack) {
		const accBonus = typeof m.acc === 'number' && m.acc < 100 ? 1 + (100 - m.acc) / 100 : 1;
		hits = fx.hits ? (fx.hits[0] === fx.hits[1] ? fx.hits[0] : 3) : 1;
		let p = m.power * accBonus;
		if (fx.recharge) p *= 1.05;   // (it costs you next turn's draw: see below; Hyper Beam about 30)
		if (fx.chargeText && !fx.vanish && !fx.selfBoost) p *= 1.0;
		cost = costOf(p * hits);
		if (m.priority > 0 && m.power * hits <= 50) cost = 0;
		dmg = Math.max(1, Math.round(p * RATE[cost]));
		if (spread) dmg = Math.max(1, Math.round(dmg * 0.75));
		if (fx.selfKO) { dmg = Math.round(dmg * 1.5); }
		out.push({ op: 'dmg', n: dmg, ...(hits > 1 ? { hits } : {}) });
		if (fx.drain) out.push({ op: 'drain', pct: fx.drain });
		if (fx.recoil) out.push({ op: 'recoil', pct: +fx.recoil.toFixed(3) });
	}
	// riders
	const sec = fx.sec;
	if (sec) {
		const ch = sec.ch == null ? 100 : sec.ch;
		if (sec.status && !HARD.has(sec.status)) out.push({ op: 'apply', cond: sec.bad ? 'toxic' : COND[sec.status], n: STACKS(ch), to: 'target' });
		else if (sec.status && ch >= 20) out.push({ op: 'apply', cond: COND[sec.status], n: 1, to: 'target' });
		if (sec.flinch && ch >= 20) out.push({ op: 'apply', cond: 'flinch', n: 1, to: 'target' });
		if (sec.confuse && ch >= 20) out.push({ op: 'apply', cond: 'confusion', n: ch >= 100 ? 2 : 1, to: 'target' });
		if (sec.stat && ch >= 20) { const s = statFx(sec.stat, sec.d, false); if (s) out.push(s); }
	}
	if (fx.status) {
		const c = fx.bad ? 'toxic' : COND[fx.status];
		out.push({ op: 'apply', cond: c, n: c === 'toxic' ? 3 : HARD.has(fx.status) ? (fx.status === 'slp' ? 2 : 2) : 4, to: 'target' });
	}
	if (fx.confuse && !sec) out.push({ op: 'apply', cond: 'confusion', n: 2, to: 'target' });
	for (const [s, d] of Object.entries(fx.selfDrop || {})) { const f = statFx(s, d, true); if (f) out.push(f); }
	if (fx.postBoost && (fx.postBoostCh == null || fx.postBoostCh >= 20)) for (const [s, d] of Object.entries(fx.postBoost)) { const f = statFx(s, d, true); if (f) out.push(f); }
	for (const [s, d] of Object.entries(fx.selfBoost || {})) { const f = statFx(s, d, true); if (f) out.push(f); }
	for (const [s, d] of Object.entries(fx.foeBoost || {})) { const f = statFx(s, d, false); if (f) out.push(f); }
	for (const [s, d] of Object.entries(fx.foeBoost2 || {})) { const f = statFx(s, d, false); if (f) out.push(f); }
	if (st) for (const [s, d] of statsOf(st)) { const f = statFx(s, d, !st.foe); if (f) out.push(f); }
	if (fx.heal) out.push({ op: 'heal', pct: +(fx.heal / 2).toFixed(3) });
	if (fx.selfStatus === 'slp') out.push({ op: 'apply', cond: 'sleep', n: 2, to: 'self' });
	if (fx.recharge) out.push({ op: 'drawNext', n: -2 });
	if (fx.lockIn) out.push({ op: 'apply', cond: 'confusion', n: 1, to: 'self' });
	if (fx.pivot) out.push({ op: 'switch' });
	if (fx.trap) out.push({ op: 'apply', cond: 'bound', n: 3, to: 'target' });
	if (fx.seed) out.push({ op: 'apply', cond: 'seeded', n: 3, to: 'target' });
	if (fx.regen) out.push({ op: 'gain', cond: 'regen', n: 2 });
	if (fx.protect) out.push({ op: 'gain', cond: 'buffer', n: 1 });
	if (fx.endure) out.push({ op: 'gain', cond: 'endure', n: 1 });
	if (fx.cureSelf) out.push({ op: 'cure', to: 'self' });
	if (fx.weather) out.push({ op: 'weather', w: fx.weather, turns: 5 });
	if (fx.terrain) out.push({ op: 'terrain', t: fx.terrain, turns: 5 });
	if (fx.hazard) out.push({ op: 'hazard', h: fx.hazard });
	if (fx.screen) out.push({ op: 'screen', s: fx.screen, turns: 3 });
	if (fx.selfKO) out.push({ op: 'loseHp', pct: 0.5 });
	if (fx.leaveOne) out.push({ op: 'leaveOne' });
	if (fx.firstTurn) out.push({ op: 'firstTurnOnly' });
	if (fx.chargeText && attack) out.push({ op: 'delay' });   // (a two-turn move: it lands at the start of your next turn)
	if (!out.length) return null;
	const fxs = merge(out);
	// a status move's cost: 0 for a small effect, 2 for a large one
	if (!attack) {
		const size = fxs.reduce((t, f) => t + (f.op === 'gain' || f.op === 'apply' ? Math.abs(f.n) * (['sleep', 'freeze', 'toxic'].includes(f.cond) ? 2 : 1) : f.op === 'heal' ? 3 : f.op === 'weather' || f.op === 'terrain' || f.op === 'hazard' || f.op === 'screen' ? 2 : 1), 0);
		cost = size <= 1 ? 0 : size >= 4 ? 2 : 1;
	}
	const exhaust = fxs.some((f) => f.op === 'heal' || f.op === 'loseHp' || f.op === 'firstTurnOnly');
	return { id, name: m.name, type: m.type, kind: attack ? 'attack' : 'skill', cost, target: attack ? (spread ? 'allEnemies' : 'enemy') : fxs.some((f) => f.to === 'target') ? 'enemy' : 'self', fx: fxs, ...(exhaust ? { exhaust: true } : {}), from: 'rule' };
}

// ---------------------------------------------------------------- the words on a card
const CN = { burn: 'Burn', poison: 'Poison', toxic: 'Badly Poisoned', paralysis: 'Paralysis', sleep: 'Sleep', freeze: 'Freeze', confusion: 'Confusion', flinch: 'Flinch', weak: 'Weak', vulnerable: 'Vulnerable', frail: 'Frail', strength: 'Strength', dexterity: 'Dexterity', buffer: 'Buffer', regen: 'Regen', bound: 'Bound', seeded: 'Seeded', endure: 'Endure' };
const WN = { rain: 'Rain', sun: 'Sun', sand: 'Sandstorm', hail: 'Snow' }, TN = { electric: 'Electric', grassy: 'Grassy', misty: 'Misty', psychic: 'Psychic' };
const HN = { spikes: 'Spikes', toxicspikes: 'Toxic Spikes', stealthrock: 'Stealth Rock', stickyweb: 'Sticky Web' }, SN = { reflect: 'Physical attacks deal your team 25%', light: 'Special attacks deal your team 25%', both: 'Every attack deals your team 40%' };   // (what a screen DOES: a card that only said "Reflect for 3 turns." told a player nothing, 2026-12-28)
export function textOf(c) {
	if (c.text) return c.text;
	const who = (f) => (f.to === 'self' ? '' : c.target === 'allEnemies' ? ' to ALL enemies' : '');
	const parts = (c.fx || []).map((f) => {
		switch (f.op) {
			case 'dmg': return `Deal ${f.n} damage${f.hits ? ` ${f.hits} times` : ''}${c.target === 'allEnemies' ? ' to ALL enemies' : ''}.`;
			case 'block': return `Gain ${f.n} Block.`;
			case 'apply': return f.to === 'self' ? `Gain ${f.n} ${CN[f.cond]}.` : `Apply ${f.n} ${CN[f.cond]}${who(f)}.`;
			case 'gain': return f.to === 'target' ? `The target gains ${f.n} ${CN[f.cond]}.` : `Gain ${f.n} ${CN[f.cond]}.`;
			case 'drain': return `Heal ${Math.round(f.pct * 100)}% of the damage dealt.`;
			case 'recoil': return `Lose ${Math.round(f.pct * 100)}% of the damage dealt.`;
			case 'heal': return `Heal ${Math.round(f.pct * 100)}% of your max HP.`;
			case 'draw': return `Draw ${f.n} card${f.n === 1 ? '' : 's'}.`;
			case 'drawNext': return f.n > 0 ? `Next turn, draw ${f.n} more card${f.n === 1 ? '' : 's'}.` : `Next turn, draw ${-f.n} fewer cards.`;
			case 'switch': return 'Switch your active Pokemon (alone: draw 1).';
			case 'cure': return 'Remove your status conditions.';
			case 'weather': return `Weather: ${WN[f.w] || f.w} for ${f.turns} turns.`;
			case 'terrain': return `${TN[f.t] || f.t} Terrain for ${f.turns} turns.`;
			case 'hazard': return `Set ${HN[f.h] || f.h} on the enemy side.`;
			case 'screen': return `${SN[f.s]} less damage for ${f.turns} turns.`;
			case 'loseHp': return `Lose ${Math.round(f.pct * 100)}% of your max HP.`;
			case 'leaveOne': return 'Never brings the target below 1 HP.';
			case 'firstTurnOnly': return 'Can only be played on the first turn.';
			case 'delay': return 'Lands at the start of your next turn.';
			default: return '';
		}
	});
	return [...parts, c.exhaust ? 'Exhaust.' : ''].filter(Boolean).join(' ');
}

// ---------------------------------------------------------------- the whole set
// (for the combat engine: each move's category, Physical / Special / Status, and its tags from the game's tables, which
// the abilities read: Iron Fist punches, Soundproof sounds, Dancer dances, ...)
const TAG_SETS = { punch: PUNCH_MOVES, bite: BITE_MOVES, pulse: PULSE_MOVES, bullet: BULLET_MOVES, powder: POWDER_MOVES, slicing: SLICING_MOVES, sound: SOUND_MOVES, wind: WIND_MOVES };
const fxOps = (c) => { const o = new Set(); const w = (fx) => (fx || []).forEach((f) => { o.add(f.op); w(f.fx); }); w(c.fx); return o; };
function tagsOf(id, m, c) {
	const t = Object.keys(TAG_SETS).filter((k) => TAG_SETS[k].has(id));
	if (/dance/.test(id)) t.push('dance');
	const ops = fxOps(c);
	if (ops.has('heal') || ops.has('drain')) t.push('heal');
	if (ops.has('execute')) t.push('ohko');
	if (ops.has('faintSelf')) t.push('selfKO');
	if (ops.has('recoil')) t.push('recoil');
	if (c.kind === 'attack' && (c.fx || []).some((f) => f.op === 'apply' || (f.op === 'gain' && f.to !== 'target'))) t.push('secondary');
	if (m.priority > 0) t.push('priority');
	return t;
}
const moves = [], waitingMoves = [];
for (const [id, m] of Object.entries(MOVES)) {
	const card = CUR_MOVES[id] ? normalize({ id, name: m.name, type: m.type, ...CUR_MOVES[id], from: 'curated' }) : ruleCard(id, m);
	if (card) { const tags = tagsOf(id, m, card); moves.push({ ...card, cat: m.category, ...(tags.length ? { tags } : {}), text: textOf(card) }); } else waitingMoves.push(id);
}
const abilityIds = Object.keys(ABIL._names || {});
const abilities = [], waitingAbil = [];
for (const id of abilityIds) {
	if (CUR_ABIL[id]) abilities.push(normalize({ id, name: ABILITY_NAMES[id] || ABIL._names[id], kind: 'power', innate: true, ...CUR_ABIL[id], from: 'curated' }));
	else waitingAbil.push(id);
}
const out = `// pokespire/js/cards.js — WRITTEN BY tools/pokespire_gen_cards.mjs (do not edit by hand): a card for every move and every
// ability, made from the game's own data (Plans/POKESPIRE_PLAN.md section 3).
export const MOVE_CARDS = ${JSON.stringify(moves)};
export const ABILITY_CARDS = ${JSON.stringify(abilities)};
`;
fs.mkdirSync(path.join(ROOT, 'pokespire/js'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'pokespire/js/cards.js'), out);
console.log(`moves: ${moves.length} cards (${moves.filter((c) => c.from === 'rule').length} by rule, ${moves.filter((c) => c.from === 'curated').length} by hand), ${waitingMoves.length} waiting for a hand-made card`);
console.log(`abilities: ${abilities.length} cards, ${waitingAbil.length} waiting for a hand-made card`);
if (process.argv.includes('--list')) { console.log('MOVES:', waitingMoves.join(',')); console.log('ABILITIES:', waitingAbil.join(',')); }
