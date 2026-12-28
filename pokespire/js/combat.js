// pokespire/js/combat.js — POKESPIRE'S COMBAT ENGINE (Plans/POKESPIRE_PLAN.md, stage 1). Pure and deterministic from a
// seed: newCombat(opts) makes a state, act(S, action) returns the next one (S is plain JSON, never mutated), legal(S)
// lists what may be done, view(S) is what a page shows. A replay is the opts plus the actions.
//
// The owner's rulings it follows: all of your Pokemon fight at once, side by side, each with its own deck, hand, 3 energy
// and HP; every enemy shows an intent naming its target; cards always hit; the type chart is x1.5 / x0.5 / x0 with no
// same-type bonus; a Pokemon's own ability is in play from the start; self-fainting cards can't be played by your last
// Pokemon standing; escapes end only normal fights, with no reward. The plan's section 3 defines the conditions, section 4
// the turn and the rules the engine had to choose.
import { MOVE_CARDS, ABILITY_CARDS } from './cards.js';
import { upgradeCard, upKey } from './upgrades.js';
import { SPIRE_CARDS } from './spirecards.js';
import { SPIRE2_CARDS, FOE_CARDS } from './spire2cards.js';
import { CHART } from '../../overworld/rules/tables.js';

/** Pokespire's own cards that are not a move: Guard, the Block card in every starter deck (the owner, 2026-12-13). */
export const BASIC_CARDS = [
	{ id: 'guard', name: 'Guard', type: 'Normal', kind: 'skill', cost: 1, target: 'self', fx: [{ op: 'block', n: 5 }], from: 'basic', cat: 'Status', tags: [], text: 'Gain 5 Block.' },
];
export const COMBAT_REV = 3;   // 2: Guard, sudden death; 3: held items' effects, status berries, the run's badges and key items
/** From the end of this round, every Pokemon loses 2 HP, then 4, 6, ... each round (the enemies first). */
export const SUDDEN_DEATH = 20;
// (S5: the Spire set, pokespire/js/spirecards.js: Trainer cards any Pokemon may add, new attacks learned by type, status cards.
//  They are in the table whatever a run's rules are; only a run of rules 5 or later is ever offered one.)
export const CARD = new Map([...MOVE_CARDS, ...BASIC_CARDS, ...SPIRE_CARDS, ...SPIRE2_CARDS, ...FOE_CARDS].map((c) => [c.id, c]));   // (SPIRE2_CARDS: the second game's set, Plans/POKESPIRE_SPIRE2_PLAN.md, from rules 17)
export const ABILITY = new Map(ABILITY_CARDS.map((c) => [c.id, c]));
// (S3: each move card's upgraded form stands in the same table under "<id>+". Its `id` is still the card's own, so its
//  picture, its effects on the field and every rule that names a card know it for the same card.)
for (const c of [...CARD.values()]) { const u = upgradeCard(c); if (u) CARD.set(u.key, u); }
/** Rules 28 (the owner's tuning, 2026-12-17): a card that was changed keeps what it WAS in `old`; a fight of earlier rules plays it as it was
 *  (its cost and what it does), upgraded form and all. Everything else reads the card as it is now. */
export const TUNED = 28;
const OLD = new Map();
for (const c of [...CARD.values()]) if (c.old && !c.up) { const o = { ...c, ...c.old }; delete o.old; OLD.set(c.id, o); const u = upgradeCard(o); if (u) OLD.set(u.key, u); }
const cardIn = (S, id) => (S.rules < TUNED && OLD.get(id)) || CARD.get(id);
const cardOf = (id) => CARD.get(id) || ABILITY.get(id) || null;
const baseId = (id) => String(id || '').replace(/^h\d+:/, '').replace(/\+$/, '');   // (a card's own id, whatever its upgrade)

export const HAND_SIZE = 5, ENERGY = 3, MAX_HAND = 10;
// S4 (Plans/POKESPIRE_SPIRE_PLAN.md): the words the fight lacked. None of them is on a card of the game yet, so no fight
// that was possible before goes differently (the recorded runs of rules 2, 3 and 4 must still play to the same end).
//   a card:  ethereal (left in the hand at the end of the turn, it is Exhausted), innate (in the first hand),
//            cost 'X' (it takes all the energy; its `x` effects happen that many times), unplayable,
//            hooks { turnEnd, drawn, cardPlayed, discarded, exhausted: fx; limit: n } (what it does from the hand: curses)
//   effects: addCard, choose (the player picks cards: to discard, Exhaust, take, put on the deck, upgrade, play...),
//            discover (one of three offered), x, channel / evoke / slots (charges), stance / mantra
//   charges: a Pokemon holds up to SLOTS of them. Each acts at the end of its turn and bursts when pushed out or evoked.
//   stances: calm (2 energy on leaving), rage (deals and takes double), peak (3 energy on entering, deals triple, one turn)
export const SLOTS = 3;
export const CHARGE = { Electric: { passive: 3, evoke: 8 }, Ice: { passive: 2, evoke: 5 }, Dark: { passive: 6, evoke: 0 }, Psychic: { passive: 1, evoke: 2 }, Steel: { passive: 4, evoke: 8 } };   // (Steel: spire 2, batch 3, from rules 19)
/** The charges a fight of these rules may make at random (a run recorded under older rules makes what it always did). */
const chargeKinds = (S) => Object.keys(CHARGE).filter((k) => k !== 'Steel' || S.rules >= 19);
export const STANCES = ['calm', 'rage', 'peak'], MANTRA = 10;
const STATUS = ['burn', 'poison', 'toxic', 'paralysis', 'sleep', 'freeze'];
const DEBUFF = ['weak', 'vulnerable', 'frail'];
const STATS = ['strength', 'dexterity'];
/** Conditions that last N turns: one comes off at the end of the holder's turn. */
const TIMED = ['weak', 'vulnerable', 'frail', 'paralysis', 'confusion', 'taunt', 'disable', 'encore', 'embargo', 'healblock',
	'safeguard', 'mist', 'luckychant', 'lifted', 'haste', 'infatuated', 'sleep', 'torment', 'intangible', 'tracked', 'noBlockGain', 'exposed'];   // (S5: intangible; tracked: charges hit it harder)
/** Conditions that last until the holder's next turn starts (the enemy's: until the round is over). */
const ROUND = ['flinch', 'wideguard', 'quickguard', 'snatch', 'magiccoat', 'powder', 'electrified', 'quashed', 'spotlight',
	'destinybond', 'grudge', 'thorns', 'choke'];   // (S5: thorns, until your next turn)
/** Every condition the engine knows (pokespire_combat_test checks each one the cards use is here). */
export const CONDS = new Set([...STATUS, ...DEBUFF, ...STATS, ...TIMED, ...ROUND, 'surge', 'doubleAttack', 'doubleSkill', 'mantra', 'flex', 'noDraw', 'rageBlock', 'nextBlock', 'nextEnergy', 'doubleNext', 'doubleDmg', 'blur', 'regain', 'corpse', 'rebound', 'ward', 'doublePower', 'dexTemp', 'plated', 'scryDue', 'mark', 'collect', 'done', 'nextRage', 'freeAttack', 'colossus', 'freeSkill', 'concoct', 'corrode', 'flanked', 'meld', 'surgeTemp', 'rod', 'iceShare', 'freePower', 'mimic', 'monologue', 'reflect', 'conquered', 'doll', 'hex', 'nextDoll', 'gambit', 'doubleAny', 'costUp', 'freeFading', 'hounded', 'snare', 'haunted', 'omen', 'handmark', 'wave', 'vigor', 'doom', 'plating', 'buffer', 'bound', 'stockpile', 'trapped',
	'discount', 'perish', 'identified', 'charged', 'regen', 'empower', 'empowered', 'focus', 'lockon', 'nightmare', 'bide', 'endure',
	'drowsy', 'substitute', 'imprison', 'seeded', 'gulp', 'same', 'random', 'status', 'any']);

// ---------------------------------------------------------------- the seeded random numbers (in the state)
function rnd(S) {
	let t = (S.rng = (S.rng + 0x6d2b79f5) >>> 0);
	t = Math.imul(t ^ (t >>> 15), t | 1);
	t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const ri = (S, n) => Math.floor(rnd(S) * n);
const pick = (S, a) => (a.length ? a[ri(S, a.length)] : null);
function shuffle(S, a) { for (let i = a.length - 1; i > 0; i--) { const j = ri(S, i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const arr = (x) => (x == null ? [] : Array.isArray(x) ? x : [x]);

// ---------------------------------------------------------------- types (softened: the owner's ruling)
/** x1.5 super effective, x0.5 resisted, x0 immune (Identified loses its immunities). */
export function typeEff(type, defTypes, opt = {}) {
	let m = 1;
	for (const d of defTypes) {
		let e = CHART[type]?.[d] ?? 1;
		if (e === 0 && (opt.identified || (opt.ignore && opt.ignore(d)))) e = 1;
		m *= e;
	}
	return m === 0 ? 0 : m > 1 ? 1.5 : m < 1 ? 0.5 : 1;
}

// ---------------------------------------------------------------- making a combat
/**
 * opts: { seed, kind: 'normal'|'elite'|'boss', you: [unit], foe: [unit] }
 * unit: { species, name, types, maxHp, hp?, deck: [card ids], ability?, powers?: [ability ids], item?, rank? }
 * item: { id, name, berry?, when?: 'half'|'quarter'|'status', cures?: [conds], fx?: [...], passive?: [...], triggers?: [...], heavy?, type? }
 *   (passive / triggers: the ability cards' words, in play while it is held: pokespire/js/items.js)
 * unit.relics?: [{ id, name, passive?, triggers? }]: the run's badges and key items (pokespire/js/relics.js), always in play
 */
export function newCombat(opts) {
	const S = {
		rules: opts.rules | 0,   // (the RUN's rules, where a fight's own rule depends on them: from 6, Poison adds up)
		rev: COMBAT_REV, rng: (opts.seed >>> 0) || 1, kind: opts.kind || 'normal', round: 0, phase: 'player', k: 0,
		field: { weather: null, terrain: null, rooms: {}, hazards: { you: {}, foe: {} }, screens: { you: {}, foe: {} } },
		units: [], lastCard: null, reward: { mult: 1, choices: 0, none: false }, offer: null, log: [],
	};
	const mk = (side, u, i) => {
		const deck = (u.deck || []).filter((id) => CARD.has(id)).map((id) => ({ k: ++S.k, id }));
		const ab = [u.ability, ...(u.powers || [])].filter((id) => id && cardOf(id));
		return {
			relics: (u.relics || []).filter((r) => r.passive || r.triggers).map((r) => ({ id: 'relic:' + r.id, name: r.name, kind: 'power', passive: r.passive || [], triggers: r.triggers || [] })),
			...(u.grown ? { grown: { ...u.grown } } : {}),
			uid: (side === 'you' ? 'y' : 'f') + i, side, i, species: u.species || u.name, name: u.name || u.species,
			types: (u.types || ['Normal']).slice(), maxHp: u.maxHp, hp: u.hp == null ? u.maxHp : Math.min(u.hp, u.maxHp),
			rank: u.rank || (side === 'foe' ? S.kind : 'normal'), block: 0, c: {}, ab, item: u.item ? { ...u.item } : null,
			usedItem: null, lostItem: false, draw: innateFirst(shuffle(S, deck), u.bottled), hand: [], charges: [], slots: SLOTS, stance: null, discard: [], exhaust: [], energy: 0, fainted: false,
			gone: false, turns: 0, t: {}, ctr: {}, once: {}, every: {}, delayed: [], nextDraw: 0, form: null, intent: null,
			lastPlayed: null, taken: { all: 0, Physical: 0, Special: 0, last: 0, by: null }, hpAtTurn: 0, plays: {},
		};
	};
	// (S4: a card that is innate starts on top of the draw pile; a deck with none is left as it was shuffled)
	// (S6: and a card a key item keeps ready, `bottled`: the first copy of each of those ids)
	const innateFirst = (d, bottled) => {
		const want = (bottled || []).slice(), first = new Set();
		for (const x of d) { const i = want.indexOf(x.id); if (i >= 0) { want.splice(i, 1); first.add(x.k); } }
		const is = (x) => CARD.get(x.id).innate || first.has(x.k);
		return d.some(is) ? [...d.filter(is), ...d.filter((x) => !is(x))] : d;
	};
	(opts.you || []).forEach((u, i) => S.units.push(mk('you', u, i)));
	(opts.foe || []).forEach((u, i) => S.units.push(mk('foe', u, i)));
	for (const u of S.units) fire(S, u, 'combatStart', {});
	startRound(S);
	return S;
}

// ---------------------------------------------------------------- who is where
const standing = (S, side) => S.units.filter((u) => u.side === side && !u.fainted && !u.gone);
const foesOf = (S, u) => standing(S, u.side === 'you' ? 'foe' : 'you');
const alliesOf = (S, u) => standing(S, u.side).filter((x) => x !== u);
const byUid = (S, uid) => S.units.find((u) => u.uid === uid) || null;
const status = (u) => STATUS.find((s) => u.c[s] > 0) || null;
const enemies = (a, b) => a && b && a.side !== b.side;
const isBossy = (u) => u.rank === 'elite' || u.rank === 'boss';
const say = (S, s) => { S.log.push(s); if (S.log.length > 60) S.log.shift(); };

// ---------------------------------------------------------------- abilities (in play) and their passive mods
function suppressed(S, u) {
	return S.units.some((o) => enemies(o, u) && !o.fainted && !o.gone && o.ab.some((id) => ((cardOf(id) || {}).passive || []).some((p) => p.mod === 'suppressAbilities')));
}
/** The ability cards in play on u (none while an enemy's Neutralizing Gas is in play, or an attacker's Mold Breaker). */
function abilOnly(S, u, ignore) {
	if (ignore || u.fainted) return [];
	if (suppressed(S, u)) return u.ab.map(cardOf).filter((c) => c && (c.passive || []).some((p) => p.mod === 'suppressAbilities'));
	return u.ab.map(cardOf).filter(Boolean);
}
/** u's held item, when it has passive effects or triggers, as a card in play (Leftovers, Choice Band...). Embargo, Magic
 * Room and Klutz turn it off; Neutralizing Gas and Mold Breaker don't (they stop abilities, not items). */
function heldCard(S, u) {
	const it = u.item;
	if (!it || u.fainted || !(it.passive || it.triggers) || u.c.embargo > 0 || S.field.rooms.magicroom > 0) return [];
	if (abilOnly(S, u).some((c) => (c.passive || []).some((p) => p.mod === 'noItems'))) return [];
	return [{ id: 'item:' + it.id, name: it.name, kind: 'power', passive: it.passive || [], triggers: it.triggers || [] }];
}
function abil(S, u, ignore) {
	return [...abilOnly(S, u, ignore), ...heldCard(S, u), ...(u.fainted ? [] : u.relics || [])];
}
const teamHas = (S, u, what) => arr(what).some((w) => standing(S, u.side).some((x) => x.species === w || x.ab.includes(w)));
const field = (S) => (S.units.some((u) => !u.fainted && !u.gone && abil(S, u).some((c) => (c.passive || []).some((p) => p.mod === 'noWeather'))) ? null : S.field.weather);
const weatherIs = (S, w) => { const x = field(S); return !!x && x.w === w; };
const terrainIs = (S, t) => !!S.field.terrain && (t === 'any' || S.field.terrain.t === t);

/** The always-on fields any passive may carry: is this one on right now, for u? */
function passOn(S, u, p) {
	const f = u.hp / u.maxHp;
	if (p.hpBelow != null && !(f < p.hpBelow)) return false;
	if (p.hpAbove != null && !(f > p.hpAbove)) return false;
	if (p.hpFull && u.hp < u.maxHp) return false;
	if (p.ifFullHp && u.hp < u.maxHp) return false;
	if (p.weather && !weatherIs(S, p.weather)) return false;
	if (p.terrain && !terrainIs(S, p.terrain)) return false;
	if (p.teamHas && !teamHas(S, u, p.teamHas)) return false;
	if (p.hasAlly != null && (alliesOf(S, u).length > 0) !== p.hasAlly) return false;
	if (p.hasStatus != null && !!status(u) !== p.hasStatus) return false;
	if (p.has && !(u.c[p.has] > 0)) return false;
	if (p.selfCond && !arr(p.selfCond).some((c) => u.c[c] > 0)) return false;
	if (p.turnParity && (u.turns % 2 === 1 ? 'odd' : 'even') !== p.turnParity) return false;
	if (p.turnEven != null && (u.turns % 2 === 0) !== p.turnEven) return false;
	if (p.firstTurns != null && u.turns > p.firstTurns) return false;
	if (p.afterTurns != null && u.turns <= p.afterTurns) return false;
	if (p.turn != null && u.turns !== p.turn) return false;
	if (p.itemLost && !(u.lostItem && !u.item)) return false;
	if (p.selfType && !u.types.includes(p.selfType)) return false;
	if (p.untilHit && u.ctr.hitBy) return false;
	return true;
}
/** u's passives of this mod that are on. */
function mods(S, u, mod, ignore) {
	const out = [];
	for (const c of abil(S, u, ignore)) for (const p of c.passive || []) if (p.mod === mod && passOn(S, u, p)) out.push(p);
	return out;
}
const hasMod = (S, u, mod, ignore) => mods(S, u, mod, ignore).length > 0;
/** Passives that reach u from its teammates (who: team / allies) and from anyone (everyone), and from enemies (who: enemies). */
function reach(S, u, mod) {
	const out = [];
	for (const o of S.units) {
		if (o.fainted || o.gone) continue;
		for (const p of mods(S, o, mod)) {
			if (o === u) { if (!p.who || p.who === 'team' || p.everyone) out.push(p); continue; }
			if (p.everyone) out.push(p);
			else if (o.side === u.side && (p.who === 'team' || p.who === 'allies')) out.push(p);
			else if (o.side !== u.side && p.who === 'enemies') out.push(p);
		}
	}
	return out;
}

// ---------------------------------------------------------------- the conditions you hold
const extra = (S, u, cond) => mods(S, u, 'extra').filter((p) => p.cond === cond).reduce((a, p) => a + p.n, 0);
const strength = (S, u) => (u.c.strength || 0) + extra(S, u, 'strength');
const dexterity = (S, u) => (u.c.dexterity || 0) + extra(S, u, 'dexterity');

/** Rules 34: Wonder Room is up, so Vulnerable and Frail do each other's work (the card said so, and nothing did it). */
const wonder = (S) => S.rules >= 34 && S.field.rooms.wonderroom > 0;
/** Gain Block (Dexterity, Frail, Grass Pelt, Stance Change). */
function gainBlock(S, u, n, fromCard) {
	if (u.fainted) return 0;
	if (fromCard && u.c.noBlockGain > 0) return 0;   // (S5: no Block from cards for a while)
	let b = n + (fromCard ? dexterity(S, u) : 0);
	if (fromCard && !u.t.cardBlock && hasMod(S, u, 'firstBlockDouble')) b *= 2;   // (spire 2: the first Block a card gives each turn is doubled)
	if (fromCard) u.t.cardBlock = 1;
	if (u.c.meld > 0) b *= 2;   // (spire 2, batch 2: every Block gained this turn is doubled)
	if (u.c[wonder(S) ? 'vulnerable' : 'frail'] > 0) b *= 0.75;
	for (const p of mods(S, u, 'blockMult')) b *= p.x;
	if (u.form === 'blade') b *= 0.5; else if (u.form === 'shield') b *= 1.5;
	b = Math.max(0, Math.floor(b));
	u.block += b;
	if (b > 0 && !u.inBlockGain) { u.inBlockGain = true; fire(S, u, 'blockGained', { amount: b }); if (u.c.wave > 0) for (const o of foesOf(S, u)) addCond(S, { u }, o, 'weak', u.c.wave); delete u.inBlockGain; }
	return b;
}

function heal(S, u, n) {
	if (u.fainted || u.c.healblock > 0 || n <= 0) return 0;
	if (hasMod(S, u, 'noHeal')) return 0;
	for (const p of mods(S, u, 'healMult')) n *= p.x;
	const h = Math.min(Math.round(n), u.maxHp - u.hp);
	u.hp += h;
	return h;
}

/** Lose HP that is not an attack's (Burn, Poison, weather, recoil, costs): Buffer stops it; Magic Guard does too. */
function loseHp(S, u, n, why, src) {
	n = Math.floor(n);
	if (u.fainted || n <= 0) return 0;
	if (why !== 'cost' && why !== 'self' && hasMod(S, u, 'onlyAttackDamage')) return 0;
	n -= mods(S, u, 'hpLossMinus').reduce((x, p) => x + (p.n || 0), 0); if (n <= 0) return 0;
	if (why !== 'cost' && u.c.buffer > 0) { u.c.buffer--; return 0; }
	if (u.c.intangible > 0 && n > 1) n = 1;
	n = capLoss(S, u, n); if (n <= 0) return 0;   // (batch 7)
	const before = u.hp;
	u.hp -= n;
	if (u.c.endure > 0 && u.hp < 1 && why !== 'cost') { u.hp = 1; u.c.endure--; }
	afterHpLoss(S, u, before, src, null);
	return before - Math.max(0, u.hp);
}

function afterHpLoss(S, u, before, src, card) {
	const lost = before - Math.max(0, u.hp);
	if (lost <= 0) return;
	u.ctr.hpLost = (u.ctr.hpLost || 0) + lost;
	u.ctr.hpLosses = (u.ctr.hpLosses || 0) + 1;
	if (hasMod(S, u, 'hpLossCap')) u.roundLost = (u.roundLost || 0) + lost;   // (batch 7)
	const ctx = { src, card, amount: lost, before, type: card && card.type, cat: card && card.cat, tags: card ? card.tags || [] : [] };
	fire(S, u, 'damaged', ctx);
	if (before / u.maxHp >= 0.5 && u.hp / u.maxHp < 0.5) fire(S, u, 'lowHp', ctx);
	berryCheck(S, u, before);
	checkFaint(S, u, src, card);
}

function checkFaint(S, u, src, card) {
	if (u.fainted || u.hp > 0) return;
	u.hp = 0; u.fainted = true; u.block = 0; u.intent = null;
	say(S, `${u.name} fainted.`);
	if (u.c.destinybond > 0 && src && enemies(src, u) && !src.fainted) { say(S, `${src.name} is taken down with it.`); src.hp = 0; checkFaint(S, src, null); }
	if (u.c.grudge > 0 && src && card) for (const pile of ['draw', 'hand', 'discard']) { const i = src[pile].findIndex((x) => x.id === card.id); if (i >= 0) { src.exhaust.push(...src[pile].splice(i, 1)); break; } }
	fire(S, u, 'faint', { src, amount: u.taken.last, ignoreFaint: true });
	if (u.c.corpse > 0) { const n = u.maxHp; delete u.c.corpse; for (const o of standing(S, u.side)) if (o !== u) strike(S, { u, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] }, ignoreFaint: true }, o, n, { fixed: true }); }
	for (const o of S.units) {
		if (o === u || o.fainted || o.gone) continue;
		fire(S, o, o.side === u.side ? 'allyFaints' : 'enemyDies', { src: u, fainted: u });
	}
	endCheck(S);
}

function endCheck(S) {
	if (S.phase !== 'player' && S.phase !== 'enemy') return;
	if (!standing(S, 'you').length) S.phase = 'lost';
	else if (!standing(S, 'foe').length) { S.phase = 'won'; combatEnd(S); }
}
// BUG FIXED (2026-12-15, from rules 7): what an ability does "at the end of each combat" never happened. The fight was
// marked won BEFORE these fired, and no effect runs once a fight is over, so Regenerator, Pickup, Honey Gather and
// Illuminate did nothing at all. From rules 7 the fight's last effects are let through (S.ending). A run of older rules
// keeps the old behaviour, so that its record still plays to the same end.
function combatEnd(S) { if (S.rules >= 7) S.ending = true; for (const u of S.units) if (u.side === 'you' && !u.gone) fire(S, u, 'combatEnd', { ignoreFaint: true }); delete S.ending; }

// ---------------------------------------------------------------- applying conditions
const MAJOR = new Set(STATUS);
const typeBlocks = { burn: ['Fire'], poison: ['Poison', 'Steel'], toxic: ['Poison', 'Steel'], paralysis: ['Electric'], freeze: ['Ice'] };
/** Does anything stop cond landing on t (from src)? */
function condBlocked(S, src, t, cond, viaAttack) {
	const fromEnemy = enemies(src, t);
	const ig = src && fromEnemy && hasMod(S, src, 'ignoreAbilities');
	const shields = [...mods(S, t, 'noCond', ig), ...alliesOf(S, t).flatMap((o) => mods(S, o, 'noCond').filter((p) => p.who === 'team'))];
	for (const p of shields) {
		if ((p.by === 'enemy' || p.from === 'enemy' || p.from === 'enemies') && !fromEnemy) continue;
		if (p.from === 'enemyAttack' && !(fromEnemy && viaAttack)) continue;
		if (p.weather && !weatherIs(S, p.weather)) continue;
		const cs = arr(p.cond);
		if (cs.includes(cond) || (cs.includes('status') && MAJOR.has(cond)) || cs.includes('any')) return true;
	}
	if (MAJOR.has(cond)) {
		// (S5, rules 6: Poison on a Pokemon that is already Poisoned ADDS UP. Before, a second dose did nothing.)
		if (status(t) && !(cond === 'toxic' && t.c.poison > 0) && !(S.rules >= 6 && cond === 'poison' && t.c.poison > 0)) return true;
		if (terrainIs(S, 'misty')) return true;
		if (cond === 'sleep' && (terrainIs(S, 'electric') || S.field.rooms.uproar > 0)) return true;
		if (fromEnemy && t.c.safeguard > 0) return true;
		const im = typeBlocks[cond];
		if (im && t.types.some((x) => im.includes(x)) && !(src && mods(S, src, 'ignoreImmune').some((p) => arr(p.cond).includes(cond.replace('toxic', 'poison'))))) return true;
	}
	if (DEBUFF.includes(cond) && fromEnemy && t.c.mist > 0) return true;
	return false;
}

/** Apply n of cond to t, from src (ctx.u). Handles reflection, Contrary, Simple, and the triggers. */
function addCond(S, ctx, t, cond, n, f = {}) {
	const src = ctx.u;
	if (!t || t.fainted || t.gone) return false;
	if (cond === 'random') cond = pick(S, arr(f.from));
	if (cond === 'same') { cond = ctx.cond; n = ctx.n || 1; }
	if (Array.isArray(cond)) { let any = false; for (const c of cond) any = addCond(S, ctx, t, c, n, f) || any; return any; }
	if (!cond || !CONDS.has(cond)) return false;
	n = n == null ? 1 : n;
	const fromEnemy = enemies(src, t);
	const viaAttack = !!(ctx.card && ctx.card.kind === 'attack');
	const harmful = MAJOR.has(cond) || DEBUFF.includes(cond) || ['confusion', 'flinch', 'taunt', 'trapped', 'bound', 'seeded', 'nightmare', 'perish', 'infatuated', 'disable', 'encore', 'torment', 'embargo', 'healblock', 'drowsy', 'identified', 'powder', 'quashed', 'electrified', 'hex', 'exposed', 'snare', 'hounded', 'haunted'].includes(cond);
	if (harmful && t.c.ward > 0 && (fromEnemy || !src)) { t.c.ward--; if (!t.c.ward) delete t.c.ward; say(S, `${t.name}'s ward turns it away.`); return false; }
	if (fromEnemy && harmful) {
		if (t.c.magiccoat > 0 && !ctx.reflected) { t.c.magiccoat = 0; return addCond(S, { ...ctx, u: t, reflected: true }, src, cond, n, f); }
		if (DEBUFF.includes(cond) && !ctx.reflected && hasMod(S, t, 'reflectDebuffs')) return addCond(S, { ...ctx, u: t, reflected: true }, src, cond, n, f);
		if (DEBUFF.includes(cond)) for (const p of mods(S, t, 'negateDebuff')) { t.ctr.debuffs = (t.ctr.debuffs || 0) + 1; if (t.ctr.debuffs % (p.every || 2) === 0) return false; }
		if (DEBUFF.includes(cond) && mods(S, t, 'immune').some((p) => p.tag === 'accDrop') && ctx.card && (ctx.card.tags || []).includes('accDrop')) return false;
	}
	if (condBlocked(S, src, t, cond, viaAttack)) return false;
	// Contrary: debuffs become buffs and buffs debuffs
	if (hasMod(S, t, 'invertStats')) {
		const inv = { weak: 'strength', vulnerable: 'dexterity', frail: null }[cond];
		if (DEBUFF.includes(cond)) { if (inv) cond = inv; else { t.nextDraw += n; return true; } }
		else if (STATS.includes(cond) && n > 0) n = -n;
	}
	for (const p of mods(S, t, 'condMult')) if (arr(p.conds).includes(cond) && !p.from) n *= p.x;
	if (src && viaAttack) for (const p of mods(S, src, 'condMult')) if (p.from === 'attack') n *= p.x;
	for (const p of mods(S, t, 'condHalve')) if (p.cond === cond) n = Math.ceil(n / 2);
	if (src && fromEnemy && n > 0 && cond === 'vulnerable' && !ctx.belt && hasMod(S, src, 'vulnAlsoWeak')) addCond(S, { ...ctx, belt: true }, t, 'weak', 1);   // (S6)
	if (src && fromEnemy && n > 0) for (const p of mods(S, src, 'condPlus')) if (p.cond === cond) n += p.n;   // (S6: "whenever you apply X, apply 1 more")
	// Snatch: the next buff an enemy gives itself goes to the snatcher
	if (STATS.includes(cond) && n > 0 && src === t) {
		const thief = foesOf(S, t).find((o) => o.c.snatch > 0);
		if (thief) { thief.c.snatch = 0; t = thief; }
	}
	if (cond === 'substitute') {
		const hp = Math.floor(t.maxHp * (f.pctMaxHp || 0.25));
		// BUG FIXED (2026-12-17, from rules 30): SUBSTITUTE COST ITS HP TWICE. The card pays ("Lose 25% of your max HP") and then
		// this took the same amount again: half of its max HP for a Substitute worth a quarter. And one played at low HP, or with
		// a Substitute up, paid and got nothing. From rules 30 the card's own payment is the only one, and such a card can't be
		// played then (cantPlay). A run of older rules keeps the old way, so that its record still plays to the same end.
		if (S.rules >= 30) { if (t.c.substitute > 0) return false; t.c.substitute = hp; return true; }
		if (t.hp <= hp || t.c.substitute > 0) return false;
		t.hp -= hp; t.c.substitute = hp; return true;
	}
	if (cond === 'toxic' && t.c.poison > 0) { n = Math.max(n, 1); delete t.c.poison; }
	if (cond === 'stockpile' && f.max) n = Math.min(n, f.max - (t.c.stockpile || 0));
	if (cond === 'empowered') { t.c['empowered:' + (f.type || 'any')] = 1; return true; }
	if (['freeze', 'flinch', 'trapped', 'identified', 'destinybond', 'grudge', 'electrified', 'powder', 'quashed', 'imprison', 'snatch', 'magiccoat', 'quickguard', 'wideguard', 'spotlight', 'lockon', 'bide', 'charged'].includes(cond)) t.c[cond] = Math.max(t.c[cond] || 0, n);
	else t.c[cond] = (t.c[cond] || 0) + n;
	if (t.c[cond] === 0) delete t.c[cond];
	if (cond === 'disable' && t.lastPlayed) t.c.disabledId = t.lastPlayed;
	if (cond === 'encore' && t.lastPlayed) t.c.encoreId = t.lastPlayed;
	if (cond === 'freeze' && t.side === 'foe' && t.intent) t.intent.frozen = true;
	if (cond === 'bide') { t.ctr.bideFrom = t.taken.all; }
	// Opportunist: whenever an enemy gains Strength or Dexterity, you gain the same
	if (STATS.includes(cond) && n > 0) for (const o of foesOf(S, t)) if (hasMod(S, o, 'mirrorGains')) o.c[cond] = (o.c[cond] || 0) + n;
	if (cond === 'hex' && n > 0 && src && fromEnemy && !src.fainted) { src.t.hexed = 1; fire(S, src, 'hexApplied', { src: t, amount: n }); }   // (spire 2, batch 5)
	const by = !src ? 'none' : fromEnemy ? 'enemy' : src === t ? 'self' : 'ally';
	fire(S, t, 'statusApplied', { src, cond, n, by, card: ctx.card });
	if (src && fromEnemy) fire(S, src, 'statusApplied', { src: t, cond, n, by: 'you', card: ctx.card, onOther: true });
	// a status berry (Lum, Cheri, ...) is eaten as soon as the status it cures lands
	if (n > 0 && t.item && t.item.berry && t.item.when === 'status' && (t.item.cures || [...STATUS, 'confusion']).includes(cond) && !itemsOff(S, t)) useItem(S, t);
	if (cond === 'sleep' && t.side === 'foe' && t.intent) t.intent.asleep = true;
	return true;
}

// ---------------------------------------------------------------- damage
/** What an attack of base n would deal from a to t (no side effects): { dmg, eff, immune, type }. */
export function calcHit(S, a, t, card, n, o = {}) {
	let type = o.type || card.type;
	const tags = card.tags || [];
	let mult = 1;
	for (const p of mods(S, a, 'convertType')) {
		if ((p.from && type === p.from) || (p.tag && tags.includes(p.tag)) || p.type === 'any' || (p.type && p.type === type && !p.from)) { type = p.to; mult *= p.x || 1; }
	}
	if (S.field.rooms.iondeluge > 0 && type === 'Normal') type = 'Electric';
	if (a.c.electrified > 0) type = 'Electric';
	const ig = hasMod(S, a, 'ignoreAbilities');
	const r = { type, eff: 1, immune: false, dmg: 0, absorb: null };
	// immunities
	if (immuneTo(S, a, t, card, type, ig)) { r.immune = true; const ab = mods(S, t, 'absorb', ig).find((p) => p.type === type); if (ab) r.absorb = ab; return r; }
	const scrappy = mods(S, a, 'ignoreImmune').filter((p) => arr(p.type).includes(type));
	const heavy = S.rules >= 34 && S.field.rooms.gravity > 0;   // (rules 34: Gravity does what its card says: Ground attacks hit Flying-types, and every attack deals 25% more. It only brought the Lifted down)
	let eff = o.fixed ? 1 : typeEff(type, t.types, { identified: t.c.identified > 0, ignore: (d) => scrappy.some((p) => p.vs === d) || (heavy && type === 'Ground' && d === 'Flying') });
	if (!o.fixed && type === 'Ground' && t.c.lifted > 0 && !S.field.rooms.gravity) eff = 0;
	if (eff === 0) { r.immune = true; r.eff = 0; return r; }
	if (!o.fixed && eff <= 1 && hasMod(S, t, 'onlySuperEffective', ig)) { r.immune = true; return r; }
	r.eff = eff;
	if (o.fixed) { r.dmg = Math.max(0, Math.floor(n)); return r; }
	const unaware = hasMod(S, t, 'ignoreStats', ig);
	let d = n + (unaware ? 0 : strength(S, a) * (o.strMult || 1));
	d *= eff * mult;
	if (a.c.weak > 0) d *= 0.75 - mods(S, t, 'weakPlus').reduce((x, p) => x + (p.n || 0), 0) - (a.c.exposed > 0 ? 0.25 : 0);
	if (a.c.hex > 0 && a.hp <= a.c.hex && enemies(a, t) && hasMod(S, t, 'hexWeak')) d *= 0.5;   // (spire 2, batch 8)
	if (a.c.burn > 0 && !hasMod(S, a, 'ignoreBurnWeak')) d *= 0.75;
	if (a.side === 'foe' && a.c.paralysis > 0) d *= 0.5;
	if (a.c.infatuated > 0) d *= 0.5;
	if (t.c[wonder(S) ? 'frail' : 'vulnerable'] > 0) d *= 1.5 + mods(S, a, 'vulnPlus').reduce((x, p) => x + (p.n || 0), 0) - mods(S, t, 'vulnLess').reduce((x, p) => x + (p.n || 0), 0) + (t.c.exposed > 0 ? 0.5 : 0);
	const cctx = { a, t, card, type, tags, eff };
	for (const p of reach(S, a, 'dmgMult')) if (dmgOk(S, p, cctx, a)) d *= p.perFaintedAlly ? 1 + p.perFaintedAlly * S.units.filter((x) => x.side === a.side && x.fainted).length : p.x;
	for (const p of reach(S, t, 'takenMult')) if (takenOk(S, p, cctx, t, ig)) d *= p.x;
	for (const p of mods(S, a, 'crit')) { const c = (a.ctr.attacks || 0) + (o.preview ? 1 : 0); if (c > 0 && c % p.every === 0) d *= p.x; }
	if (card.kind === 'attack') for (const p of mods(S, a, 'firstAttackMult')) if (((a.t && a.t.attack) || 0) + (o.preview ? 1 : 0) === 1) d *= p.x;   // (spire 2, batch 5: the first Attack of each turn)
	if (weatherIs(S, 'rain')) d *= type === 'Water' ? 1.5 : type === 'Fire' ? 0.5 : 1;
	if (weatherIs(S, 'sun')) d *= type === 'Fire' ? 1.5 : type === 'Water' ? 0.5 : 1;
	const tt = S.field.terrain && S.field.terrain.t;
	if ((tt === 'electric' && type === 'Electric') || (tt === 'grassy' && type === 'Grass') || (tt === 'psychic' && type === 'Psychic')) d *= 1.3;
	if (tt === 'misty' && type === 'Dragon') d *= 0.5;
	if (S.field.rooms.mudsport > 0 && type === 'Electric') d *= 0.5;
	if (S.field.rooms.watersport > 0 && type === 'Fire') d *= 0.5;
	if (heavy) d *= 1.25;
	const sc = S.field.screens[t.side];
	if (!mods(S, a, 'ignore').some((p) => arr(p.what).includes('screens'))) {
		const ref = sc.reflect > 0 || sc.both > 0, ls = sc.light > 0 || sc.both > 0;
		if (ref && ls) d *= 0.6; else if ((ref && card.cat !== 'Special') || (ls && card.cat !== 'Physical')) d *= 0.75;
	}
	if (type === 'Electric' && a.c.charged > 0) d *= 2;
	if (a.c.empower > 0) d *= 1.5;
	if (a.c['empowered:' + type] > 0 || a.c['empowered:any'] > 0) d *= 1.5;
	if (a.form === 'blade') d *= 1.5; else if (a.form === 'shield') d *= 0.5;
	if (a.stance === 'rage') d *= 2; else if (a.stance === 'peak') d *= 3;
	if (a.c.doubleDmg > 0 && card.kind === 'attack') d *= 2;
	if (t.stance === 'rage') d *= 2;
	if (a.c.focus > 0 && !(t.c.luckychant > 0)) d *= 1.5;
	if (card.cost === 0 && tags.includes('priority') && t.c.quickguard > 0) d = 0;
	d = Math.floor(d);
	for (const p of mods(S, t, 'takenMinus', ig)) d -= p.n || p.minus || 1;
	// (spire 2: a share of the damage from enemies that the holder's team-mates take; half from an attacker that is Vulnerable, for a turn)
	if (enemies(a, t)) { let m = 1; for (const o of alliesOf(S, t)) for (const p of mods(S, o, 'allyTakenMult')) m *= p.x; if (t.c.colossus > 0 && a.c.vulnerable > 0) m *= 0.5; if (card.kind === 'attack' && t.c.flanked > 0 && t.flankBy !== a.uid) m *= 2; if (card.kind === 'attack' && t.c.weak > 0 && hasMod(S, a, 'weakPrey')) m *= 1.5; if (m !== 1) d = Math.floor(d * m); }
	r.dmg = Math.max(0, d);
	if (card.kind === 'attack' && r.dmg > 0) for (const p of mods(S, a, 'minDmg')) if (r.dmg < p.n) r.dmg = p.n;   // (S6: a small hit is never smaller than this)
	return r;
}
function immuneTo(S, a, t, card, type, ig) {
	const tags = card.tags || [];
	for (const p of [...mods(S, t, 'immune', ig), ...S.units.filter((o) => o !== t && !o.fainted).flatMap((o) => mods(S, o, 'immune').filter((p) => p.both))]) {
		if (p.type && arr(p.type).includes(type) && (p.turn == null || t.turns === p.turn)) return true;
		if (p.tag && tags.includes(p.tag)) return true;
		if (p.kind && p.kind === card.kind && (p.cost == null || card.cost === p.cost) && (!p.from || enemies(a, t))) return true;
	}
	if (t.c.substitute > 0 && card.kind === 'skill' && enemies(a, t) && !tags.includes('sound')) return true;
	return false;
}
function dmgOk(S, p, c, holder) {
	if (holder && p.who === 'allies' && holder === c.a) { /* reaches the holder only through reach()'s own branch */ }
	if (p.type && !arr(p.type).includes(c.type)) return false;
	if (p.types && !(p.types.includes(c.type) && (!p.notOwnType || !c.a.types.includes(c.type)))) return false;
	if (p.category && c.card.cat !== p.category) return false;
	const tag = p.tag || p.moveTag;
	if (tag && !(c.tags || []).includes(tag)) return false;
	if (p.costAtMost != null && c.card.cost > p.costAtMost) return false;
	if (p.cost != null && c.card.cost !== p.cost) return false;
	if (p.kind && c.card.kind !== p.kind) return false;
	if (p.sharesType && !c.a.types.includes(c.type)) return false;
	if (p.targetSharesType != null && c.a.types.some((x) => c.t.types.includes(x)) !== p.targetSharesType) return false;
	if (p.targetActed && !(c.t.side === 'foe' ? c.t.t.acted : c.t.t.played > 0)) return false;
	if (p.targetNew && !(c.t.turns <= 1)) return false;
	if (p.targetCond && !arr(p.targetCond).some((x) => c.t.c[x] > 0)) return false;
	if (p.vs === 'resisted' && !(c.eff < 1)) return false;
	if ((p.superEffective || p.vs === 'superEffective') && !(c.eff > 1)) return false;
	return true;
}
function takenOk(S, p, c, t, ig) {
	if (p.type && !arr(p.type).includes(c.type)) return false;
	if (p.category && c.card.cat !== p.category) return false;
	if (p.moveTag && !(c.tags || []).includes(p.moveTag)) return false;
	if ((p.superEffective || p.vs === 'superEffective') && !(c.eff > 1)) return false;
	return true;
}

/** An attack's hit on t: Block, Buffer, Substitute, Endure, then HP. Returns the HP and Block it took. */
function strike(S, ctx, t, n, o = {}) {
	const a = ctx.u, card = ctx.card || { type: 'Normal', kind: 'attack', tags: [] };
	if (!t || t.fainted || t.gone) return { hp: 0, block: 0 };
	const r = calcHit(S, a, t, card, n, o);
	ctx.lastEff = r.eff;
	if (r.immune) {
		if (r.absorb) heal(S, t, t.maxHp * r.absorb.heal);
		for (const p of mods(S, t, 'immune')) if (p.type === r.type) fire(S, t, 'attacked', { src: a, card, type: r.type, cat: card.cat, tags: card.tags || [], immune: true });
		say(S, `${t.name} is not affected.`);
		return { hp: 0, block: 0, immune: true };
	}
	let d = r.dmg;
	if (o.cap != null) d = Math.min(d, o.cap);
	if (t.c.intangible > 0 && d > 1) d = 1;
	const tags = card.tags || [];
	const lock = a.c.lockon > 0;
	const noBlock = lock || o.ignoreBlock || S.units.some((x) => !x.fainted && mods(S, x, 'ignoreBlock').some((p) => p.both));
	let took = 0;
	if (t.c.substitute > 0 && !tags.includes('sound') && enemies(a, t)) {
		const s = Math.min(t.c.substitute, d); t.c.substitute -= s; if (!t.c.substitute) delete t.c.substitute; return { hp: 0, block: 0, sub: s };
	}
	if (!noBlock && t.block > 0 && d > 0) {
		const bm = mods(S, a, 'blockDmgMult').reduce((m, p) => m * p.x, 1);
		const need = Math.ceil(d * bm);
		const used = Math.min(t.block, need);
		t.block -= used; took = used;
		if (t.c.reflect > 0 && used > 0 && enemies(a, t) && ctx.card && ctx.card.kind === 'attack' && !a.fainted && !o.reflected) strike(S, { u: t, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, a, used, { fixed: true, reflected: true });   // (spire 2, batch 4)
		if (t.block === 0 && used > 0 && enemies(a, t)) for (const p of mods(S, a, 'breakVuln')) addCond(S, ctx, t, 'vulnerable', p.n || 1);   // (S6: Block broken)
		d = Math.max(0, d - Math.floor(used / bm));
	}
	if (d > 0 && t.c.doll > 0 && enemies(a, t) && card.kind === 'attack') { const s = Math.min(t.c.doll, d); d -= s; dollLose(S, t, s); }   // (spire 2, batch 5)
	const pierce = lock || mods(S, a, 'ignore').some((p) => arr(p.what).includes('buffer')) || mods(S, a, 'pierce').some((p) => !p.category || p.category === card.cat);
	if (d > 1 && d <= 5 && card.kind === 'attack' && enemies(a, t) && hasMod(S, t, 'smallHits')) d = 1;   // (S6: a small hit that gets through is 1)
	if (d > 0) d = Math.max(0, d - mods(S, t, 'hpLossMinus').reduce((x, p) => x + (p.n || 0), 0));
	if (d > 0 && t.c.buffer > 0 && !pierce) { t.c.buffer--; d = 0; }
	if (d > 0 && card.kind === 'attack' && t.c.plated > 0) { t.c.plated--; if (!t.c.plated) delete t.c.plated; }
	if (d > 0) d = capLoss(S, t, d);   // (batch 7)
	if (d > 0 && t.c.gambit > 0 && enemies(a, t) && card.kind === 'attack') d = Math.max(d, t.hp);   // (spire 2, batch 6)
	const before = t.hp;
	const sturdy = before === t.maxHp && hasMod(S, t, 'surviveHit', hasMod(S, a, 'ignoreAbilities'));
	if (d > 0) {
		t.hp -= d;
		if (t.hp < 1) {
			if (o.leaveOne) t.hp = 1;
			else if (t.c.endure > 0) { t.hp = 1; t.c.endure--; }
			else if (sturdy) t.hp = 1;
		}
		t.taken.all += before - Math.max(0, t.hp); t.taken[card.cat] = (t.taken[card.cat] || 0) + before - Math.max(0, t.hp);
		t.taken.last = before - Math.max(0, t.hp); t.taken.by = a.uid;
		t.ctr.hitBy = (t.ctr.hitBy || 0) + 1;
		if (d >= 10 && t.c.sleep > 0) { delete t.c.sleep; if (t.intent) t.intent.asleep = false; say(S, `${t.name} woke up.`); }
	}
	if (r.type === 'Fire' && t.c.freeze > 0) { delete t.c.freeze; if (t.intent) t.intent.frozen = false; }
	ctx.dealt = (ctx.dealt || 0) + (before - Math.max(0, t.hp));
	if (before - Math.max(0, t.hp) > 0) afterHpLoss(S, t, before, a, card);
	return { hp: before - Math.max(0, t.hp), block: took, type: r.type };
}

/** Deal an attack card's damage op to each target: hits, per-hit Strength, the consumable boosts, the on-hit triggers. */
function dealAttack(S, ctx, n, f = {}, o = {}) {
	const a = ctx.u;
	let hits = f.hits || 1;
	if (hits === 3 && hasMod(S, a, 'maxHits')) hits = 5;
	const spread = ctx.targets.length > 1 && ctx.card && ctx.card.target === 'allEnemies';
	let total = 0;
	for (const t of ctx.targets.slice()) {
		if (t.fainted || t.gone) continue;
		if (spread && t.c.wideguard > 0) continue;
		let got = 0;
		for (let h = 0; h < hits && !t.fainted && !a.fainted; h++) got += strike(S, ctx, t, n, { ...o, type: f.type === 'berry' ? (ctx.berryType || 'Normal') : f.type }).hp;
		total += got;
		if (!ctx.hitDone) ctx.hitDone = new Set();
		if (!ctx.hitDone.has(t.uid)) {
			ctx.hitDone.add(t.uid);
			const tctx = { src: a, card: ctx.card, type: ctx.card.type, cat: ctx.card.cat, tags: ctx.card.tags || [], amount: got };
			if (!t.fainted) fire(S, t, 'attacked', tctx);
			if (got > 0 && !(hasMod(S, a, 'noContact'))) contactBack(S, a, t);
			{ const th = (t.c.thorns || 0) + mods(S, t, 'thorns').reduce((x, p) => x + (p.n || 0), 0); if (th > 0 && !a.fainted && ctx.card && ctx.card.kind === 'attack') strike(S, { u: t, card: { type: 'Normal', kind: 'trigger', cat: 'Physical', tags: [] } }, a, th, { fixed: true }); }
			if (got > 0) fire(S, a, 'hit', { src: t, target: t, card: ctx.card, amount: got, targetsSet: [t] });
			if (got > 0 && ctx.card && ctx.card.kind === 'attack') { a.t.hitsOn = a.t.hitsOn || {}; a.t.hitsOn[t.uid] = (a.t.hitsOn[t.uid] || 0) + 1; }
			if (got > 0 && ctx.card && ctx.card.kind === 'attack' && a.side === 'you') afterAttackHit(S, a, t, got, ctx);   // (batch 5)
			if (got > 0 && a.c.concoct > 0 && ctx.card && ctx.card.kind === 'attack' && !t.fainted) addCond(S, { u: a }, t, 'poison', a.c.concoct);   // (spire 2, batch 2)
			if (t.c.handmark > 0 && ctx.card && ctx.card.kind === 'attack' && !a.fainted) gainBlock(S, a, t.c.handmark, false);
		}
	}
	// the one-shot boosts are spent by the attack
	if (ctx.card && ctx.card.kind === 'attack' && !ctx.spent) {
		ctx.spent = true;
		if (a.c.charged > 0 && ctx.card.type === 'Electric') delete a.c.charged;
		if (a.c.empower > 0) { a.c.empower--; if (!a.c.empower) delete a.c.empower; }
		if (a.c.focus > 0) { a.c.focus--; if (!a.c.focus) delete a.c.focus; }
		if (a.c.lockon > 0) delete a.c.lockon;
	}
	return total;
}
/** Gulp Missile: the next enemy to attack the holder takes 6 and gets 1 Vulnerable. */
function contactBack(S, a, t) {
	if (t.c.gulp > 0 && !a.fainted) { delete t.c.gulp; loseHp(S, a, 6, 'attack', t); addCond(S, { u: t }, a, 'vulnerable', 1); }
}

// ---------------------------------------------------------------- items
const itemsOff = (S, u) => !u.item || u.c.embargo > 0 || S.field.rooms.magicroom > 0 || hasMod(S, u, 'noItems');
function berryCheck(S, u, before) {
	if (u.fainted || itemsOff(S, u) || !u.item.berry) return;
	if (foesOf(S, u).some((o) => hasMod(S, o, 'foeNoBerries'))) return;
	const at = u.item.when === 'quarter' ? Math.max(0.25, ...mods(S, u, 'berryAt').map((p) => p.hpBelow)) : 0.5;
	if (u.item.when === 'status') return;
	if (before / u.maxHp > at && u.hp / u.maxHp <= at) useItem(S, u);
}
/** Use u's item's effect now (a berry is eaten and used up). */
function useItem(S, u, opt = {}) {
	if (!u.item || itemsOff(S, u)) return false;
	const it = u.item;
	if (it.fx) {
		const x = mods(S, u, 'berryMult').reduce((m, p) => m * p.x, 1);
		run(S, { u, targets: [u], card: null, mult: it.berry ? x : 1 }, it.fx);
	}
	if (it.berry && !opt.keep) { u.usedItem = it; u.item = null; u.lostItem = true; }
	fire(S, u, 'itemUsed', { item: it, by: 'self' });
	for (const o of alliesOf(S, u)) fire(S, o, 'itemUsed', { item: it, by: 'ally', src: u });
	return true;
}
const canLoseItem = (S, u, ig) => u.item && !(mods(S, u, 'noSteal', ig).some((p) => !p.item || (u.item.id || '').includes(p.item)));

// ---------------------------------------------------------------- costs and what may be played
function costOf(S, u, inst) {
	const c = cardIn(S, inst.id);
	if (!c) return 0;
	if (inst.free || inst.zero) return 0;   // (S5: free until it is played; or free for the whole combat)
	{ const ff = mods(S, u, 'freeFirst').reduce((x, p) => Math.max(x, p.n || 1), 0); if (ff > 0 && (u.t.played || 0) < ff && c.cost !== 'X') return 0; }   // (spire 2, batch 4)
	if (c.cost !== 'X' && mods(S, u, 'freeNth').some((p) => (u.t.played || 0) === (p.n || 5) - 1)) return 0;   // (batch 9: a key item: the Nth card of the turn)
	if (u.c.freeAttack > 0 && c.kind === 'attack' && c.cost !== 'X') return 0;
	if (u.c.freeSkill > 0 && c.kind === 'skill' && c.cost !== 'X') return 0;   // (spire 2, batch 2: the next Skill costs 0)
	if (u.c.freePower > 0 && c.kind === 'power' && c.cost !== 'X') return 0;   // (batch 3: the next Power)
	if (u.c.freeFading > 0 && (c.ethereal || inst.eth) && c.cost !== 'X') return 0;   // (batch 5: the next Ethereal card)
	if (c.freeIf === 'dollHit' && (u.t.dollHits || 0) > 0) return 0;
	if (c.cost === 'X') return inst.cc != null ? inst.cc : Math.max(0, u.energy);   // (S4: X takes all the energy there is)
	let cost = inst.cc != null ? inst.cc : c.cost;
	if (S.field.rooms.trickroom > 0) cost = cost >= 2 ? cost - 1 : cost === 0 ? 1 : cost;
	for (const p of mods(S, u, 'costMinus')) {
		if (p.kind && c.kind !== p.kind) continue;
		if (p.tag && !(c.tags || []).includes(p.tag)) continue;
		if (p.firstPerTurn && (u.t[c.kind] || 0) > 0) continue;
		cost -= p.n || 1;
	}
	for (const p of mods(S, u, 'costMod')) {
		if (p.kind && c.kind !== p.kind) continue;
		if (p.type && c.type !== p.type) continue;
		cost += p.n;
	}
	if (u.c.discount > 0) cost -= u.c.discount;
	if (c.costLessPer === 'hpLosses') cost -= u.ctr.hpLosses || 0;   // (S5)
	if (c.costLessPer === 'discarded') cost -= u.t.discarded || 0;
	if (c.costLessPer === 'plays') cost -= u.plays[c.id] || 0;
	if (c.costLessPer === 'kept') cost -= inst.kept || 0;
	if (inst.kept && hasMod(S, u, 'keptCheaper')) cost -= inst.kept;
	if (c.costLessPer === 'powers') cost -= u.ctr.powers || 0;
	if (c.costLessPer === 'attacksTurn') cost -= u.t.attack || 0;   // (spire 2)
	if (c.costLessPer === 'skillsTurn') cost -= u.t.skill || 0;
	if (inst.less) cost -= inst.less;   // (a card that made itself cheaper for the combat)
	if (inst.sl) cost -= inst.sl;   // (batch 3: cheaper for each status card made, until it is played)
	if (c.costLessPer === 'ethPlayed') cost -= 2 * (u.ctr.ethPlayed || 0);   // (batch 5)
	if (c.costLessPer === 'fallen') cost -= S.units.filter((x) => x.fainted).length + (S.dollsLost || 0);
	if (inst.more) cost += inst.more;
	if (u.c.costUp > 0) cost += u.c.costUp;
	if (c.costLessPer === 'exhaustedTeam') cost -= standing(S, u.side).reduce((n, x) => n + (x.ctr.exhausted || 0), 0);
	if (c.costMorePer === 'hpLosses') cost += u.ctr.hpLosses || 0;
	for (const p of mods(S, u, 'costSet')) if (!p.kind || c.kind === p.kind) cost = Math.min(cost, p.n || 0);
	return Math.max(0, cost);
}
const hasOp = (c, op) => { const w = (fx) => (fx || []).some((f) => f.op === op || w(f.fx)); return w(c.fx); };
const fxOf = (c, op) => { const out = []; const w = (fx) => (fx || []).forEach((f) => { if (f.op === op) out.push(f); w(f.fx); }); w(c.fx); return out; };

/** Why u can't play this card now (null: it can). */
/** S5: a plain attack: it costs 1 and does nothing but deal damage once. */
export const isBasicAttack = (c) => !!c && c.kind === 'attack' && c.cost === 1 && (c.fx || []).length === 1 && c.fx[0].op === 'dmg' && !(c.fx[0].hits > 1) && c.target === 'enemy';
/** S4: the fewest cards a turn that a card held in the hand allows (null: no limit). */
function handLimit(u) { let lim = null; for (const x of u.hand) { const c = CARD.get(x.id), n = c && c.hooks && c.hooks.limit; if (n != null) lim = lim == null ? n : Math.min(lim, n); } return lim; }
export function cantPlay(S, u, inst, free) {
	const c = CARD.get(inst.id);
	if (!c) return 'unknown card';
	if (u.fainted || u.gone) return 'fainted';
	// (rules 30: a card that makes a Substitute is not played for nothing: not with one up, nor with too little HP to pay for it)
	if (S.rules >= 30) { const sub = (c.fx || []).find((f) => f.op === 'gain' && f.cond === 'substitute'); if (sub) { if (u.c.substitute > 0) return 'a Substitute is up already'; if (u.hp <= Math.floor(u.maxHp * (sub.pctMaxHp || 0.25))) return 'too little HP for a Substitute'; } }
	if (u.side === 'you') { const lim = mods(S, u, 'cardLimit'); if (lim.length && (u.t.played || 0) >= Math.min(...lim.map((p) => p.n))) return 'card limit'; }   // (S6: no more cards this turn)
	if (c.unplayable && !(c.kind === 'curse' && u.side === 'you' && hasMod(S, u, 'playCurses')) && !(c.kind === 'status' && u.side === 'you' && hasMod(S, u, 'playStatus'))) return 'unplayable';
	if (u.c.done > 0 && u.side === 'you') return 'its turn is over';   // (S5: a card that ends the Pokemon's turn)
	if (c.doll && !(u.c.doll > 0)) return 'needs your Doll';
	if (u.side === 'you' && !c.mustFirst) { const first = u.hand.find((x) => x.k !== inst.k && (CARD.get(x.id) || {}).mustFirst); if (first) return 'play ' + CARD.get(first.id).name + ' first'; }   // (batch 6: a curse that must be played before anything else)   // (spire 2, batch 5)
	if (c.playIf && c.playIf.soleAttack && u.side === 'you' && u.hand.some((x) => x.k !== inst.k && (CARD.get(x.id) || {}).kind === 'attack')) return 'only as the one Attack in hand';
	if (u.side === 'you') { const lim = handLimit(u); if (lim != null && (u.t.played || 0) >= lim) return 'no more cards this turn'; }
	if (!free && costOf(S, u, inst) > u.energy) return 'not enough energy';
	if (c.kind === 'attack' && (u.c.sleep > 0 || u.c.freeze > 0) && !(u.c.sleep > 0 && fxOf(c, 'requires').some((f) => f.cond === 'sleep'))) return u.c.freeze > 0 ? 'frozen' : 'asleep';
	if (c.kind === 'skill' && u.c.taunt > 0) return 'taunted';
	if (u.c.disable > 0 && u.c.disabledId === c.id) return 'disabled';
	if (c.playIf && c.playIf.handOnly && u.side === 'you' && u.hand.some((x) => x.k !== inst.k && (CARD.get(x.id) || {}).kind !== c.playIf.handOnly)) return 'only with a hand of ' + c.playIf.handOnly + 's';   // (S5)
	if (c.playIf && c.playIf.drawEmpty && u.side === 'you' && u.draw.length > 0) return 'only with an empty deck';
	if (c.playIf && c.playIf.exhaustAtLeast && u.exhaust.length < c.playIf.exhaustAtLeast) return 'only with ' + c.playIf.exhaustAtLeast + ' cards Exhausted';   // (spire 2)
	if (u.c.encore > 0 && u.c.encoreId && u.c.encoreId !== c.id) return 'encored';
	if (u.c.torment > 0 && u.lastPlayed === c.id) return 'tormented';
	if ((c.tags || []).includes('heal') && u.c.healblock > 0) return 'heal blocked';
	if (foesOf(S, u).some((o) => o.c.imprison > 0 && [...o.draw, ...o.hand, ...o.discard].some((x) => x.id === c.id))) return 'imprisoned';
	if (hasMod(S, u, 'choiceLock') && u.t.lockId && c.kind === 'attack' && c.id !== u.t.lockId) return 'locked into ' + CARD.get(u.t.lockId).name;
	if (hasOp(c, 'firstTurnOnly') && u.turns !== 1) return 'only on the first turn';
	if (S.field.rooms.gravity > 0 && ['fly', 'bounce', 'skydrop', 'highjumpkick', 'jumpkick', 'magnetrise', 'telekinesis', 'splash'].includes(c.id)) return 'gravity';
	for (const f of fxOf(c, 'requires')) {
		if (f.notLastStanding && !alliesOf(S, u).length) return 'your last Pokemon standing';
		if (f.item === 'berry' && !(u.item && u.item.berry && !itemsOff(S, u))) return 'needs a berry';
		if (f.item === true && !(u.item && !itemsOff(S, u))) return 'needs a held item';
		if (f.cond && f.cond !== 'sleep' && !(u.c[f.cond] > 0)) return 'needs ' + f.cond;
		if (f.cond === 'sleep' && !(u.c.sleep > 0 || hasMod(S, u, 'countsAsAsleep'))) return 'needs Sleep';
		if (f.status && !status(u)) return 'needs a status';
	}
	if (fxOf(c, 'faintSelf').length && !alliesOf(S, u).length) return 'your last Pokemon standing';
	if (fxOf(c, 'flee').some((f) => !f.optional) && (S.kind !== 'normal' || trappedYou(S, u))) return S.kind !== 'normal' ? 'no escape from this fight' : 'trapped';
	return null;
}
function trappedYou(S, u) {
	if (hasMod(S, u, 'untrappable') || hasMod(S, u, 'canFlee')) return false;
	if (standing(S, u.side).some((x) => x.c.trapped > 0 || x.c.bound > 0)) return true;
	return foesOf(S, u).some((o) => mods(S, o, 'trap').some((p) => (!p.exceptType || !u.types.includes(p.exceptType)) && (!p.type || u.types.includes(p.type))));
}

/** The targets a card may be aimed at (uids); [] = no choice needed. */
function targetChoices(S, u, c) {
	if (c.target === 'enemy' || c.target === 'randomEnemy') {
		const fs = foesOf(S, u).filter((o) => !(u.side === 'foe' ? false : untargetable(S, o, u, c)));
		return fs.map((o) => o.uid);
	}
	if (c.target === 'any') return S.units.filter((o) => o !== u && !o.fainted && !o.gone).map((o) => o.uid);
	if (c.target === 'ally') return alliesOf(S, u).map((o) => o.uid);
	return [];
}
function untargetable(S, t, a, c) {
	if (mods(S, t, 'untargetable').some((p) => !p.teamHas || teamHas(S, t, p.teamHas))) return true;
	if (c.cost === 0 && (c.tags || []).includes('priority') && (hasMod(S, t, 'blockPriority') || terrainIs(S, 'psychic'))) return true;
	return false;
}
const needsAlly = (c) => { const w = (fx) => (fx || []).some((f) => f.to === 'ally' || w(f.fx)); return w(c.fx); };

// ---------------------------------------------------------------- the actions
/** Everything the player may do now: [{ t:'play', u, h, tgt?, ally? }, { t:'flee' }, { t:'end' }]. */
export function legal(S) {
	if (S.phase !== 'player') return [];
	if (S.pending) return pendingLegal(S);   // (S4: a card is waiting for the player to pick)
	const out = [];
	for (const u of standing(S, 'you')) {
		u.hand.forEach((inst, h) => {
			if (cantPlay(S, u, inst)) return;
			const c = CARD.get(inst.id);
			const tg = targetChoices(S, u, c);
			const al = needsAlly(c) ? alliesOf(S, u).map((o) => o.uid) : [];
			const tl = c.target === 'enemy' || c.target === 'any' || c.target === 'ally' ? tg : [null];
			for (const tgt of tl) for (const ally of al.length ? al : [null]) out.push({ t: 'play', u: u.uid, h, ...(tgt ? { tgt } : {}), ...(ally ? { ally } : {}) });
		});
	}
	if (S.offer && S.offer.kind === 'flee') out.push({ t: 'flee' });
	out.push({ t: 'end' });
	return out;
}

export function label(S, a) {
	if (a.t === 'end') return 'End turn';
	if (a.t === 'flee') return 'Escape';
	const u = byUid(S, a.u), c = CARD.get(u.hand[a.h].id);
	return `${u.name}: ${c.name}${a.tgt ? ' at ' + byUid(S, a.tgt).name : ''}${a.ally ? ' (ally ' + byUid(S, a.ally).name + ')' : ''}`;
}

/** The next state after the player's action (S itself is not changed). Throws on an illegal action. */
/** S6: with the key item for it, a Pokemon of yours with no card in hand in your turn draws one. */
function topUp(S) { if (S.phase !== 'player' || S.pending) return; for (const u of standing(S, 'you')) if (!u.hand.length && hasMod(S, u, 'topUp')) drawCards(S, u, 1); }
/** THE ENEMIES' TURN, ONE ENEMY AT A TIME (for a page to show; the rules do not change). The same step as act(), and
 *  also what the fight looked like just after each enemy's own turn: { S, frames: [{ by, id, played, S, last? }] }
 *  (`last`: its card ended the fight). `played` is
 *  false when it was asleep, frozen, flinched or hurt itself instead. Nothing is kept in the state. */
let REC = null;
// (polish 2, stage 5: THE CARDS AN ACTION MADE AND MOVED, for a page to show; the rules do not change and nothing is kept in the
//  state. Each: { uid (whose pile), k, id, how: 'made' | 'exhaust' | 'flip', to: 'hand' | 'draw' | 'discard' | 'exhaust', f (during
//  which enemy's turn, as an index into the frames; 0 for your own action), was (a flipped card's old id) }.)
let MOV = null, FIR = null;   // (FIR, stage 3: the triggers that fired: { uid, id, f })
const moved = (u, inst, how, to, was) => { if (MOV) MOV.push({ uid: u.uid, k: inst.k, id: inst.id, how, to, f: REC ? REC.length : 0, ...(was ? { was } : {}) }); };
export function actMoves(S0, a) {
	MOV = []; REC = []; FIR = [];
	try { const S = act(S0, a); return { S, frames: REC, moves: MOV, fired: FIR }; } finally { MOV = null; REC = null; FIR = null; }
}
export function actFrames(S0, a) {
	REC = [];
	try { const S = act(S0, a); return { S, frames: REC }; } finally { REC = null; }
}
export function act(S0, a) {
	const S = structuredClone(S0);
	if (S.phase !== 'player') throw new Error('the combat is over');
	if (S.pending) { pickAct(S, a); topUp(S); return S; }
	if (a.t === 'end') { endPlayerTurn(S); return S; }
	if (a.t === 'flee') { if (!S.offer) throw new Error('no escape offered'); S.phase = 'fled'; S.reward.none = true; return S; }
	if (a.t !== 'play') throw new Error('unknown action ' + a.t);
	const u = byUid(S, a.u);
	if (!u || u.side !== 'you') throw new Error('not your Pokemon');
	const inst = u.hand[a.h];
	if (!inst) throw new Error('no such card');
	const why = cantPlay(S, u, inst);
	if (why) throw new Error(`can't play ${inst.id}: ${why}`);
	const c = CARD.get(inst.id);
	const tg = targetChoices(S, u, c);
	if ((c.target === 'enemy' || c.target === 'any' || c.target === 'ally') && !tg.includes(a.tgt)) throw new Error('bad target');
	const paid = costOf(S, u, inst);
	if (u.c.freeAttack > 0 && c.kind === 'attack' && c.cost !== 'X' && !inst.free) { u.c.freeAttack--; if (!u.c.freeAttack) delete u.c.freeAttack; }
	else if (u.c.freeSkill > 0 && c.kind === 'skill' && c.cost !== 'X' && !inst.free) { u.c.freeSkill--; if (!u.c.freeSkill) delete u.c.freeSkill; }
	else if (u.c.freePower > 0 && c.kind === 'power' && c.cost !== 'X' && !inst.free) { u.c.freePower--; if (!u.c.freePower) delete u.c.freePower; }
	if (u.c.freeFading > 0 && (c.ethereal || inst.eth) && c.cost !== 'X' && !inst.free) { u.c.freeFading--; if (!u.c.freeFading) delete u.c.freeFading; }
	u.energy -= paid; u.t.spent = (u.t.spent || 0) + paid;
	if (paid > 0) { fire(S, u, 'energySpent', { amount: paid }); if (hasMod(S, u, 'orbit')) { const was = u.ctr.orbit || 0; u.ctr.orbit = was + paid; const back = Math.floor(u.ctr.orbit / 4) - Math.floor(was / 4); if (back > 0) u.energy += back; } }   // (spire 2, batch 4)
	if (u.c.discount > 0) delete u.c.discount;
	u.hand.splice(a.h, 1);
	playCard(S, u, inst, a.tgt ? byUid(S, a.tgt) : null, a.ally ? byUid(S, a.ally) : null, c.cost === 'X' ? { x: paid + mods(S, u, 'xPlus').reduce((x, p) => x + (p.n || 0), 0) } : {});
	topUp(S);
	return S;
}

/** Play a card's effect (the cost is paid). For a player's card or an enemy's intent. */
function playCard(S, u, inst, tgt, ally, opt = {}) {
	const c = cardIn(S, inst.id);
	const targets = c.target === 'self' ? [u] : c.target === 'allEnemies' ? foesOf(S, u) : c.target === 'randomEnemy' ? [pick(S, foesOf(S, u))].filter(Boolean)
		: c.target === 'ally' ? [tgt || pick(S, alliesOf(S, u)) || u] : [tgt || pick(S, foesOf(S, u))].filter(Boolean);
	if (c.target === 'enemy' && mods(S, u, 'hitsAll').some((p) => p.id === baseId(c.id))) { targets.length = 0; targets.push(...foesOf(S, u)); }   // (spire 2, batch 2)
	say(S, `${u.name} plays ${c.name}.`);
	// Rebound / Magic Bounce: an enemy Skill aimed at the holder comes back
	if (c.kind === 'skill' && c.target === 'enemy' && targets[0] && enemies(u, targets[0]) && hasMod(S, targets[0], 'reflectSkills') && !hasMod(S, u, 'ignoreAbilities')) {
		const t = targets[0]; targets[0] = u; u = t;
	}
	// Powder: a Fire attack doesn't happen, and the user loses 25%
	if (c.kind === 'attack' && c.type === 'Fire' && u.c.powder > 0) { loseHp(S, u, u.maxHp * 0.25, 'self'); toPile(S, u, inst, c, opt); return; }
	u.t.played = (u.t.played || 0) + 1;
	u.ctr.played = (u.ctr.played || 0) + 1;
	u.t[c.kind] = (u.t[c.kind] || 0) + 1;
	if (c.kind === 'attack') { u.ctr.attacks = (u.ctr.attacks || 0) + 1; if (hasMod(S, u, 'choiceLock') && !u.t.lockId) u.t.lockId = c.id; }
	u.plays[c.id] = (u.plays[c.id] || 0) + 1;
	if (c.kind === 'power') u.ctr.powers = (u.ctr.powers || 0) + 1;
	if (c.ethereal || inst.eth) u.ctr.ethPlayed = (u.ctr.ethPlayed || 0) + 1;   // (spire 2, batch 5)
	const ctx = { u, card: c, inst, targets, target: targets[0], ally: ally || pick(S, alliesOf(S, u)) || null, dealt: 0 };
	const fx = c.fx || [];
	ctx.x = opt.x != null ? opt.x : inst.xv != null ? inst.xv : c.cost === 'X' ? (u.side === 'you' ? u.energy : ENERGY) : 0;
	if (!opt.noAsk) { ctx.topFx = fx; ctx.topBase = 0; }
	const di = fx.findIndex((f) => f.op === 'delay');
	if (di >= 0) {
		u.delayed.push({ due: (u.turns || 0) + (fx[di].turns || 1), id: c.id, fx: fx.filter((f) => f.op !== 'delay'), tgt: targets.map((t) => t.uid), ally: ctx.ally && ctx.ally.uid });
		say(S, `${c.name} will land later.`);
		ctx.replayed = true;
	} else run(S, ctx, fx);
	if (S.pending) { S.pending.opt = { copy: !!opt.copy }; return; }   // (S4: the player picks; pickAct finishes the card)
	finishPlay(S, u, inst, c, ctx, opt);
}
/** What follows a card's effects: it may happen twice, the triggers fire, it goes to its pile. */
function finishPlay(S, u, inst, c, ctx, opt) {
	const fx = c.fx || [], targets = ctx.targets;
	// (S4: the next Attack or Skill twice, or the first cards of each turn twice. The second time asks nothing.)
	if (!opt.copy && !ctx.replayed && !u.fainted && (S.phase === 'player' || S.phase === 'enemy')) {
		let again = false;
		if (c.kind === 'attack' && u.c.doubleAttack > 0 && !(S.rules >= 22 && (c.fx || []).some((f) => f.cond === 'doubleAttack'))) { again = true; u.c.doubleAttack--; if (!u.c.doubleAttack) delete u.c.doubleAttack; }
		else if (c.kind === 'skill' && u.c.doubleSkill > 0) { again = true; u.c.doubleSkill--; if (!u.c.doubleSkill) delete u.c.doubleSkill; }
		else if (baseId(c.id) === BLADE && hasMod(S, u, 'bladeEcho')) again = true;   // (spire 2, batch 4)
		else if (inst.replay) again = true;
		else if (u.c.doubleAny > 0) { again = true; delete u.c.doubleAny; }   // (batch 9: a key item: the first card of the combat)   // (batch 5: a card told to happen twice)
		else if (c.kind === 'power' && u.c.doublePower > 0) { again = true; u.c.doublePower--; if (!u.c.doublePower) delete u.c.doublePower; }
		else if (c.kind === 'attack' && Number(c.cost) >= 2 && !u.t.bigEcho && hasMod(S, u, 'echoBig')) { again = true; u.t.bigEcho = 1; }   // (S6: the first dear Attack of the turn)
		else { const n = mods(S, u, 'echo').reduce((a, p) => a + (p.n || 1), 0); if (n > 0 && (u.t.echoed || 0) < n && (u.t.played || 0) <= n) { again = true; u.t.echoed = (u.t.echoed || 0) + 1; } }
		if (again) { ctx.replayed = true; ctx.topFx = null; say(S, `${c.name} happens again.`); run(S, ctx, fx); }
	}
	u.lastPlayed = c.id;
	if (c.kind === 'attack' && !opt.copy) u.lastAttack = inst.id;   // (spire 2, batch 8)
	S.lastCard = { id: c.id, by: u.uid };
	if (!u.fainted) fire(S, u, c.kind === 'attack' ? 'attackPlayed' : 'skillPlayed', { card: c, type: c.type, tags: c.tags || [], cat: c.cat, targetsSet: targets });
	if (!u.fainted) fire(S, u, 'cardPlayed', { card: c, playedInst: inst });
	if (c.kind === 'attack' && !opt.copy) for (const o of alliesOf(S, u)) for (const p of mods(S, o, 'allyAttackBlock')) gainBlock(S, o, p.n || 1, false);   // (spire 2, batch 2)
	if (c.kind === 'skill' && !opt.copy && hasMod(S, u, 'skillsSly')) inst.sly = true;
	if (!opt.copy && u.c.monologue > 0 && !u.fainted && !(c.fx || []).some((f) => f.cond === 'monologue')) { u.c.strength = (u.c.strength || 0) + u.c.monologue; u.c.flex = (u.c.flex || 0) + u.c.monologue; }   // (spire 2, batch 4)
	if (c.kind === 'skill' && !opt.copy && u.side === 'you' && (u.t.skill || 0) % 3 === 0) for (const p of ['draw', 'discard']) for (const x of u[p].slice()) if ((CARD.get(x.id) || {}).skillCall && u.hand.length < MAX_HAND && takeOut(u, x)) u.hand.push(x);
	// (spire 2, batch 5: a dear card calls a card back from the discard pile; the Doll's attacks are counted; an enemy Haunted is Hexed by each card)
	if (!opt.copy && u.side === 'you' && Number(c.cost) >= 2) for (const x of u.discard.slice()) if ((CARD.get(x.id) || {}).bigCall && u.hand.length < MAX_HAND && takeOut(u, x)) u.hand.push(x);
	if (c.doll && c.kind === 'attack') u.t.dollHits = (u.t.dollHits || 0) + 1;
	if (!opt.copy && u.side === 'you' && !u.fainted && !(c.fx || []).some((f) => f.cond === 'haunted')) for (const o of foesOf(S, u)) if (o.c.haunted > 0) addCond(S, { u }, o, 'hex', o.c.haunted);
	// (spire 2, batch 3: a team-mate was told to copy this Pokemon's next Powers)
	if (c.kind === 'power' && !opt.copy && u.c.mimic > 0) { const by = byUid(S, u.mimicBy); u.c.mimic--; if (!u.c.mimic) { delete u.c.mimic; delete u.mimicBy; } if (by && !by.fainted && !by.gone && by !== u) { say(S, `${by.name} copies ${c.name}.`); playCard(S, by, { k: ++S.k, id: inst.id }, pick(S, foesOf(S, by)), null, { noAsk: true, copy: true }); if (!by.ab.includes(c.id)) by.ab.push(c.id); } }
	u.lastKind = c.kind;
	if (c.kind === 'attack' && u.c.rageBlock > 0 && !opt.copy && !u.fainted) gainBlock(S, u, u.c.rageBlock, false);
	if (c.kind === 'attack' && u.c.vigor > 0) delete u.c.vigor;
	if (!opt.copy && !ctx.choked) for (const o of foesOf(S, u)) if (o.c.choke > 0 && !(c.hooks && c.hooks.setsChoke)) loseHp(S, o, o.c.choke, 'attack', u);
	if (!opt.copy && u.side === 'you' && !u.fainted) for (const x of u.hand.slice()) hook(S, u, x, 'cardPlayed');
	if (!opt.copy) for (const o of foesOf(S, u)) fire(S, o, 'enemyPlays', { src: u, card: c, tags: c.tags || [], type: c.type });
	for (const o of foesOf(S, u)) for (const p of mods(S, o, 'foeMill')) for (let i = 0; i < p.n; i++) { refill(S, u); const x = u.draw.shift(); if (x) u.discard.push(x); }
	if (!ctx.sketched) toPile(S, u, inst, c, opt);
	endCheck(S);
}
function toPile(S, u, inst, c, opt) {
	if (opt.copy) return;
	delete inst.free; delete inst.sl;
	if ((c.kind === 'attack' || c.kind === 'skill') && !c.up && u.side === 'you' && CARD.has(upKey(c.id)) && hasMod(S, u, 'upgradePlayed')) inst.id = upKey(c.id);   // (batch 7: a card played is upgraded for the combat)
	// (spire 2, batch 3: the first 0-cost Attack of the turn comes back to the hand)
	if (c.kind === 'attack' && c.cost === 0 && !u.t.feral && !c.exhaust && !inst.exhaustOnce && u.side === 'you' && hasMod(S, u, 'feral')) { u.t.feral = 1; putCard(S, u, inst, 'hand'); return; }
	if (c.kind === 'power') { if (!u.ab.includes(c.id)) u.ab.push(c.id); return; }
	// (spire 2, batch 6: a card that comes back to the hand next turn; the first Attack or Skill of the turn put on top of the deck)
	if (c.returns === 'next' && !inst.exhaustOnce && u.side === 'you') { u.comeNext = [...(u.comeNext || []), inst]; return; }
	if ((c.kind === 'attack' || c.kind === 'skill') && u.side === 'you' && !u.t.firstTop && hasMod(S, u, 'firstTop')) { u.t.firstTop = 1; if (!c.exhaust && !inst.exhaustOnce && !c.returns) { u.draw.unshift(inst); return; } }
	if (c.kind === 'curse' && c.unplayable) { loseHp(S, u, 1, 'cost', u); exhaustInst(S, u, inst); return; }
	if (c.kind === 'status' && c.unplayable) { exhaustInst(S, u, inst); return; }   // (S6: a status card played by leave of a key item is Exhausted)   // (S6: a curse played by leave of a key item costs 1 HP and is Exhausted)
	if ((c.returns === 'hand' || c.returns === 'drawTop') && !inst.exhaustOnce) { putCard(S, u, inst, c.returns); return; }   // (spire 2, batch 4)
	if (c.returns === 'draw' && !inst.exhaustOnce) { putCard(S, u, inst, 'draw'); return; }   // (S5: a card that shuffles itself back)
	if (c.exhaust || inst.exhaustOnce || mods(S, u, 'exhaustKind').some((p) => p.kind === c.kind)) exhaustInst(S, u, inst);
	else if (u.c.rebound > 0 && !(c.hooks && c.hooks.setsRebound)) { delete u.c.rebound; u.draw.unshift(inst); }
	else u.discard.push(inst);
}
/** A card goes to the Exhaust pile. */
function exhaustInst(S, u, inst) {
	const c = CARD.get(inst.id);
	if (hasMod(S, u, 'spoon') && ri(S, 2) === 0) { u.discard.push(inst); return; }   // (S6: half the time it is discarded instead)
	moved(u, inst, 'exhaust', 'exhaust');
	u.exhaust.push(inst); u.ctr.exhausted = (u.ctr.exhausted || 0) + 1; u.t.exhausted = (u.t.exhausted || 0) + 1;
	fire(S, u, 'exhaust', { card: c, inst });
	hook(S, u, inst, 'exhausted');
}
/** S4: a card is discarded by an effect (not at the end of the turn). */
function discardInst(S, u, inst) {
	u.discard.push(inst); u.t.discarded = (u.t.discarded || 0) + 1;
	fire(S, u, 'discard', { card: CARD.get(inst.id), inst });
	hook(S, u, inst, 'discarded');
	// (spire 2, batch 2: SLY. A Sly card that an effect discards is played at once, for nothing.)
	{ const c = CARD.get(inst.id); if (c && (c.sly || inst.sly) && u.side === 'you' && !u.fainted && (S.phase === 'player' || S.phase === 'enemy') && takeOut(u, inst)) { say(S, `${c.name} slips into play.`); playCard(S, u, inst, pick(S, foesOf(S, u)), null, { noAsk: true }); } }
}
/** S4: what a card does from where it lies (a curse at the end of the turn, a card when it is drawn or discarded). */
function hook(S, u, inst, name) {
	const c = CARD.get(inst.id), fx = c && c.hooks && c.hooks[name];
	if (!Array.isArray(fx) || u.fainted || u.gone || (S.phase !== 'player' && S.phase !== 'enemy')) return;
	run(S, { u, card: c, inst, targets: [u], target: u, ally: null, dealt: 0, x: 0 }, fx);
}
/** S4: a new card into one of u's piles. */
function putCard(S, u, inst, to) {
	moved(u, inst, 'made', to === 'draw' || to === 'drawTop' || to === 'drawBottom' ? 'draw' : to === 'discard' || u.side !== 'you' || u.hand.length >= MAX_HAND ? 'discard' : 'hand');
	if (to === 'draw') u.draw.splice(ri(S, u.draw.length + 1), 0, inst);
	else if (to === 'drawTop') u.draw.unshift(inst);
	else if (to === 'drawBottom') u.draw.push(inst);
	else if (to === 'discard' || u.side !== 'you' || u.hand.length >= MAX_HAND) u.discard.push(inst);
	else u.hand.push(inst);
}
/** S4: the cards an effect may make at random: never an upgraded form, a curse or a status. */
export function cardPool(p = {}) {
	return [...CARD.values()].filter((c) => !c.up && c.kind !== 'curse' && c.kind !== 'status' && !c.unplayable && c.id !== 'struggle'
		&& c.r !== 'S' && ((c.since || 0) < 17 || (p.rules | 0) >= c.since) && (p.trainer == null || !!c.trainer === p.trainer) && (p.ethereal == null || !!c.ethereal === p.ethereal) && (!p.r || c.r === p.r || (p.r === 'C' && !c.set && c.cost <= 1)) && (!p.kind || arr(p.kind).includes(c.kind)) && (!p.type || arr(p.type).includes(c.type)) && (!p.set || c.set === p.set)
		&& (p.cost == null || c.cost === p.cost) && (p.maxCost == null || (c.cost !== 'X' && c.cost <= p.maxCost)) && (!p.tag || (c.tags || []).includes(p.tag))).map((c) => c.id);
}
const fits = (inst, flt) => { if (!flt) return true; const c = CARD.get(inst.id); return !!c && (!flt.r || c.r === flt.r) && (flt.trainer == null || !!c.trainer === flt.trainer) && (!flt.kind || arr(flt.kind).includes(c.kind)) && (!flt.notKind || !arr(flt.notKind).includes(c.kind)) && (!flt.type || c.type === flt.type) && (flt.up == null || !!c.up === flt.up) && (flt.canUp == null || (!c.up && CARD.has(upKey(c.id))) === flt.canUp) && (flt.maxCost == null || (c.cost !== 'X' && c.cost <= flt.maxCost)); };
const pileOf = (u, from, look) => (from === 'draw' && !look ? u.draw.slice().sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : a.k - b.k)) : from === 'draw' ? u.draw.slice(0, look || u.draw.length) : from === 'discard' ? u.discard.slice() : from === 'exhaust' ? u.exhaust.slice() : u.hand.slice());
const takeOut = (u, inst) => { for (const p of ['hand', 'draw', 'discard', 'exhaust']) { const i = u[p].findIndex((x) => x.k === inst.k); if (i >= 0) return u[p].splice(i, 1)[0]; } return null; };
const TITLE = { discard: 'Discard', exhaust: 'Exhaust', hand: 'Take', drawTop: 'Put on top of the deck', drawBottom: 'Put under the deck', upgrade: 'Upgrade', copy: 'Copy', play: 'Play', retain: 'Keep', cost0: 'Make free', ethereal: 'Make Ethereal', retainAll: 'Keep', replay: 'Play twice', runRemove: 'Remove', transformRandom: 'Transform' };
/** S4: do to the chosen cards what the effect says. */
function applyChoice(S, ctx, f, insts) {
	const u = ctx.u, then = f.then || 'discard';
	let cost = 0;
	for (const inst of insts) {
		const c = CARD.get(inst.id);
		cost += c && Number.isFinite(c.cost) ? c.cost : 0;
		if (then === 'upgrade') { if (c && !c.up && CARD.has(upKey(c.id))) inst.id = upKey(c.id); continue; }
		if (then === 'copy') { for (let i = 0; i < (f.copies || 1); i++) putCard(S, u, { k: ++S.k, id: inst.id }, f.to || 'hand'); continue; }
		if (then === 'retain') { inst.keep = true; continue; }
		if (then === 'sly') { inst.sly = true; inst.slyTurn = true; continue; }   // (spire 2, batch 2)
		if (then === 'transformRandom') { const pool = cardPool({ ...(f.pool || {}), rules: S.rules }); if (pool.length) { const was = inst.id; inst.id = pick(S, pool); moved(u, inst, 'flip', 'hand', was); delete inst.cc; delete inst.bonus; delete inst.less; } continue; }   // (batch 6)
		if (then === 'ethereal') { inst.eth = true; continue; }   // (batch 5: for the combat)
		if (then === 'retainAll') { inst.ret = true; continue; }
		if (then === 'replay') { inst.replay = true; inst.more = (inst.more || 0) + 1; continue; }
		if (then === 'runRemove') { if (takeOut(u, inst)) u.runDeckCut = [...(u.runDeckCut || []), inst.id]; continue; }
		if (then === 'transform') { if (CARD.has(f.into)) { const was = inst.id; inst.id = f.into; moved(u, inst, 'flip', 'hand', was); delete inst.cc; delete inst.bonus; delete inst.less; } continue; }   // (batch 4)
		if (then === 'cost0') { inst.cc = 0; if (!f.ccKeep) inst.ccTurn = true; continue; }
		if (then === 'zero') { inst.zero = true; continue; }
		if (then === 'costMax1') { if (c && c.cost !== 'X' && costOf(S, u, inst) > 1) { inst.cc = 1; inst.ccTurn = true; } continue; }
		if (then === 'copyNext') { u.nextCards = [...(u.nextCards || []), ...Array(f.copies || 1).fill(inst.id)]; continue; }
		if (f.free) inst.free = true;
		if (!takeOut(u, inst)) continue;
		if (then === 'exhaust') exhaustInst(S, u, inst);
		else if (then === 'hand') { if (f.cc != null) { inst.cc = f.cc; inst.ccTurn = true; } if (f.keep) inst.keep = true; putCard(S, u, inst, 'hand'); }
		else if (then === 'drawTop' || then === 'drawBottom') putCard(S, u, inst, then);
		else if (then === 'play') { for (let i = 1; i < (f.times || 1); i++) playCard(S, u, { ...inst, k: ++S.k }, pick(S, foesOf(S, u)), null, { noAsk: true, copy: true }); playCard(S, u, f.exhaust ? { ...inst, exhaustOnce: true } : inst, pick(S, foesOf(S, u)), null, { noAsk: true }); }
		else discardInst(S, u, inst);
	}
	ctx.chosen = insts.length; ctx.chosenCost = cost;
	if (f.scry) { fire(S, u, 'scry', {}); comeBack(S, u, 'onScry'); }
	if (f.per && insts.length) { const keep = ctx.topFx; ctx.topFx = null; for (let i = 0; i < insts.length; i++) run(S, ctx, f.per); ctx.topFx = keep; }
}
const pendingOf = (ctx, at, more) => ({ u: ctx.u.uid, at, card: ctx.card.key || ctx.card.id, inst: ctx.inst || null, tgts: (ctx.targets || []).map((t) => t.uid), ally: ctx.ally ? ctx.ally.uid : null, dealt: ctx.dealt || 0, x: ctx.x || 0, sketched: !!ctx.sketched, replayed: !!ctx.replayed, picked: [], ...more });
/** S4: the effects that may ask the player. Each returns true when it has asked (the card waits), false when it is done. */
const ASK = {
	choose: (S, ctx, f, at) => {
		if (f.scry && f.look) { const plus = mods(S, ctx.u, 'scryPlus').reduce((x, p) => x + (p.n || 0), 0); if (plus) f = { ...f, look: f.look + plus, n: (f.n || 1) + plus }; }   // (S6: look at more)
		const u = ctx.u, cands = pileOf(u, f.from || 'hand', f.look).filter((x) => !(ctx.inst && x.k === ctx.inst.k) && fits(x, f.filter));
		if (!cands.length) { ctx.chosen = 0; return false; }
		const n = f.all ? cands.length : Math.min(f.n || 1, cands.length);
		const ask = at != null && u.side === 'you' && S.phase === 'player' && !f.random && !f.all && (f.upTo || cands.length > n);
		if (!ask) {
			const pool = cands.slice(), got = [];
			if (!(f.upTo && !f.random && !f.all)) while (got.length < n && pool.length) got.push(f.random ? pool.splice(ri(S, pool.length), 1)[0] : pool.shift());
			applyChoice(S, ctx, f, got);
			return false;
		}
		S.pending = pendingOf(ctx, at, { kind: 'choose', f, cands: cands.map((x) => x.k), need: n, upTo: !!f.upTo, title: f.title || `${TITLE[f.then || 'discard']} ${f.upTo ? 'up to ' : ''}${n} card${n > 1 ? 's' : ''}` });
		return true;
	},
	discover: (S, ctx, f, at) => {
		const u = ctx.u, pool = f.ids ? [] : cardPool({ ...(f.pool || {}), rules: S.rules }), offers = f.ids ? f.ids.filter((id) => CARD.has(id)) : [];
		while (!f.ids && offers.length < (f.n || 3) && pool.length) offers.push(pool.splice(ri(S, pool.length), 1)[0]);
		if (!offers.length) return false;
		if (!(at != null && u.side === 'you' && S.phase === 'player') || offers.length === 1) { gain(S, u, f, pick(S, offers)); return false; }
		S.pending = pendingOf(ctx, at, { kind: 'discover', f, offers, need: 1, upTo: false, title: f.title || 'Take a card' });
		return true;
	},
};
function gain(S, u, f, id, ctx) {
	if (f.then === 'play') { playCard(S, u, { k: ++S.k, id }, pick(S, foesOf(S, u)), null, { copy: true, noAsk: true }); return; }   // (S5: "choose one": the option chosen happens at once)
	const inst = { k: ++S.k, id: (f.up || hasMod(S, u, 'makeUp')) && CARD.has(upKey(id)) ? upKey(id) : id }; if (f.xFromX && ctx) inst.xv = ctx.x || 0; if (f.zero) inst.zero = true; if (f.cc != null) { inst.cc = f.cc; if (!f.ccKeep) inst.ccTurn = true; } if (f.exhaustOnce) inst.exhaustOnce = true; if (f.eth) inst.eth = true; if (f.ret) inst.ret = true; putCard(S, u, inst, f.to || 'hand');
	if (ctx && ctx.u && ctx.u.side === 'you' && u === ctx.u && !u.fainted) { u.ctr.made = (u.ctr.made || 0) + 1; fire(S, u, 'cardMade', { card: CARD.get(inst.id) }); }   // (spire 2, batch 4: "whenever you create a card")
	// (spire 2, batch 3: "whenever you create a status card")
	if ((CARD.get(inst.id) || {}).kind === 'status' && ctx && ctx.u && ctx.u.side === 'you' && !ctx.u.fainted) { const m = ctx.u; for (const p of ['hand', 'draw', 'discard']) for (const x of m[p]) if ((CARD.get(x.id) || {}).cheaperByStatus) x.sl = (x.sl || 0) + 1; fire(S, m, 'statusMade', { card: CARD.get(inst.id) }); }
}
/** What the player may do while a card waits: pick one of its cards, or say that is all. */
function pendingLegal(S) {
	const P = S.pending, out = [];
	if (P.kind === 'discover') P.offers.forEach((_, k) => out.push({ t: 'pick', u: P.u, k }));
	else for (const k of P.cands) if (!P.picked.includes(k)) out.push({ t: 'pick', u: P.u, k });
	if (P.upTo) out.push({ t: 'done' });
	return out;
}
function pickAct(S, a) {
	const P = S.pending, u = byUid(S, P.u);
	if (a.t === 'done') { if (!P.upTo) throw new Error('pick a card first'); }
	else if (a.t === 'pick') {
		if (P.kind === 'discover') { if (!(a.k >= 0 && a.k < P.offers.length)) throw new Error('no such card'); P.picked.push(a.k); }
		else { if (!P.cands.includes(a.k) || P.picked.includes(a.k)) throw new Error('no such card'); P.picked.push(a.k); }
		if (P.picked.length < P.need) return;
	} else throw new Error('pick a card first');
	S.pending = null;
	if (P.at === 'end' && P.kind === 'discover') { gain(S, u, P.f, P.offers[P.picked[0]]); endCheck(S); return; }   // (S6: a choice of cards that a key item's trigger offered)
	if (P.at === 'end') { applyChoice(S, { u, card: cardOf(P.card), inst: null, targets: [u], target: u, ally: null, dealt: 0, x: 0 }, P.f, P.picked.map((k) => [...u.hand, ...u.draw, ...u.discard, ...u.exhaust].find((x) => x.k === k)).filter(Boolean)); endCheck(S); return; }
	const card = CARD.get(P.card), targets = P.tgts.map((id) => byUid(S, id)).filter(Boolean);
	const ctx = { u, card, inst: P.inst, targets, target: targets[0], ally: P.ally ? byUid(S, P.ally) : null, dealt: P.dealt, x: P.x, sketched: P.sketched, replayed: P.replayed };
	if (P.kind === 'discover') gain(S, u, P.f, P.offers[P.picked[0]]);
	else applyChoice(S, ctx, P.f, P.picked.map((k) => [...u.hand, ...u.draw, ...u.discard, ...u.exhaust].find((x) => x.k === k)).filter(Boolean));
	const rest = (card.fx || []).slice(P.at);
	ctx.topFx = rest; ctx.topBase = P.at;
	run(S, ctx, rest);
	if (S.pending) { S.pending.opt = P.opt; return; }
	finishPlay(S, u, P.inst, card, ctx, P.opt || {});
}

// ---------------------------------------------------------------- S4: charges and stances
// ---- spire 2, batch 5: the Doll (a Substitute doll with HP of its own: an enemy Attack that gets past Block hits it first)
/** Batch 7: a key item that heals when Hex takes an enemy. */
function hexTook(S, u) { for (const o of S.units) if (o.side !== u.side && !o.fainted && !o.gone) for (const p of mods(S, o, 'hexHeal')) heal(S, o, p.n || 0); }
/** Batch 7: a key item that caps the HP one of yours loses in a round. */
function capLoss(S, u, n) { const caps = mods(S, u, 'hpLossCap'); if (!caps.length) return n; const left = Math.min(...caps.map((p) => p.n)) - (u.roundLost || 0); return Math.max(0, Math.min(n, left)); }
function summon(S, u, n) { if (u.fainted || u.gone || !(n > 0)) return; if (u.c.doll > 0) { u.c.doll += n; u.dollMax = (u.dollMax || 0) + n; } else { u.c.doll = n; u.dollMax = n; } }
function dollLose(S, u, s) {
	u.c.doll -= s;
	if (u.c.doll <= 0) { delete u.c.doll; u.dollMax = 0; S.dollsLost = (S.dollsLost || 0) + 1; say(S, `${u.name}'s Doll breaks.`); }
	for (const p of mods(S, u, 'dollEcho')) for (const o of foesOf(S, u)) loseHp(S, o, s * (p.x || 1), 'attack', u);
}
/** What follows an Attack card of yours that got through to t for `got`: the Doll hounding it, and Hex for the damage. */
function afterAttackHit(S, a, t, got, ctx) {
	if (ctx.card.doll && t.c.hounded > 0 && !a.fainted) summon(S, a, t.c.hounded);
	if (t.fainted) return;
	if (hasMod(S, a, 'reaper')) addCond(S, { u: a }, t, 'hex', got);
	const team = standing(S, a.side);
	for (const o of team) if (o.c.omen > 0 && (o !== a || team.length === 1)) addCond(S, { u: o }, t, 'hex', got);
}
export const BLADE = 'sx-sacredblade';
const HELPERS = new Set(['sx-helpingstrike', 'sx-helpingdive', 'tr-helpingguard']);   // (batch 8: the cards a key item doubles)
const bladeOf = (u) => { for (const p of ['hand', 'draw', 'discard', 'exhaust']) { const x = u[p].find((y) => baseId(y.id) === BLADE); if (x) return x; } return null; };
function temper(S, u, n, spread = true) {
	if (u.side !== 'you' || u.fainted || !CARD.has(BLADE)) return;
	let b = bladeOf(u);
	if (!b) { b = { k: ++S.k, id: BLADE }; putCard(S, u, b, 'hand'); u.ctr.made = (u.ctr.made || 0) + 1; fire(S, u, 'cardMade', { card: CARD.get(BLADE) }); }
	b.bonus = (b.bonus || 0) + n;
	if (spread && hasMod(S, u, 'temperAll')) for (const o of alliesOf(S, u)) temper(S, o, n, false);
}
const surge = (u) => u.c.surge || 0;
const hitAll = (S, u, type, n) => { if (n > 0) for (const t of foesOf(S, u)) strike(S, { u, card: { type, kind: 'trigger', cat: 'Special', tags: [] } }, t, t.c.tracked > 0 ? Math.floor(n * 1.5) : n, { fixed: true }); };
/** (spire 2, batch 3) Block an Ice charge gives; for a turn it may give it to the holder's team-mates too. */
const iceBlock = (S, u, n) => { gainBlock(S, u, n, false); if (u.c.iceShare > 0) for (const o of alliesOf(S, u)) gainBlock(S, o, n, false); };
function chargeHit(S, u, type, n, lowest) {
	const foes = foesOf(S, u); if (!foes.length || n <= 0) return;
	// (S5: a Power may make Electric charges hit ALL enemies; a tracked enemy takes half as much again)
	const all = !lowest && type === 'Electric' && hasMod(S, u, 'chargeAll');
	for (const t of all ? foes : [lowest ? foes.reduce((b, x) => (x.hp < b.hp ? x : b)) : pick(S, foes)]) strike(S, { u, card: { type, kind: 'trigger', cat: 'Special', tags: [] } }, t, t.c.tracked > 0 ? Math.floor(n * 1.5) : n, { fixed: true });
}
/** A charge bursts: Electric hits a random enemy, Ice gives Block, Dark hits the weakest enemy for all it stored, Psychic gives energy. */
function evokeCharge(S, u, ch) {
	if (ch.t === 'Electric') chargeHit(S, u, 'Electric', CHARGE.Electric.evoke + surge(u));
	else if (ch.t === 'Ice') iceBlock(S, u, CHARGE.Ice.evoke + surge(u));
	else if (ch.t === 'Dark') chargeHit(S, u, 'Dark', ch.v, true);
	else if (ch.t === 'Psychic') u.energy += CHARGE.Psychic.evoke;
	else if (ch.t === 'Steel') hitAll(S, u, 'Steel', CHARGE.Steel.evoke + surge(u));
	fire(S, u, 'evoke', { type: ch.t });
}
function channel(S, u, type) {
	if (!CHARGE[type] || u.slots <= 0) return;
	while (u.charges.length >= u.slots) evokeCharge(S, u, u.charges.shift());
	u.charges.push({ t: type, v: type === 'Dark' ? CHARGE.Dark.passive + surge(u) : type === 'Steel' ? CHARGE.Steel.passive : 0 });
	u.ctr.channeled = (u.ctr.channeled || 0) + 1;
	u.ctr['ch' + type] = (u.ctr['ch' + type] || 0) + 1;
	fire(S, u, 'channel', { type });
}
/** At the end of its turn each charge acts (Psychic acts at the start instead: 1 energy). */
function chargesPassive(S, u) {
	for (const ch of (u.charges || []).slice()) {
		if (u.fainted || (S.phase !== 'player' && S.phase !== 'enemy')) return;
		if (ch.t === 'Electric') chargeHit(S, u, 'Electric', CHARGE.Electric.passive + surge(u));
		else if (ch.t === 'Ice') iceBlock(S, u, CHARGE.Ice.passive + surge(u));
		else if (ch.t === 'Dark') ch.v += CHARGE.Dark.passive + surge(u);
		else if (ch.t === 'Steel') { hitAll(S, u, 'Steel', ch.v + surge(u)); ch.v = Math.max(0, ch.v - 1); }
	}
}
/** S5: cards that come back from the discard pile to the hand when something happens (a change of stance, a look at the deck). */
function comeBack(S, u, hookName) { if (u.side !== 'you') return; for (const x of u.discard.slice()) { const c = CARD.get(x.id); if (c && c.hooks && c.hooks[hookName] && u.hand.length < MAX_HAND) { takeOut(u, x); u.hand.push(x); } } }
function setStance(S, u, to) {
	const from = u.stance || null; to = STANCES.includes(to) ? to : null;
	if (from === to) return;
	if (from === 'calm') u.energy += 2;
	if (to === 'peak') u.energy += 3;
	u.stance = to; u.ctr.stances = (u.ctr.stances || 0) + 1;
	say(S, to ? `${u.name} enters ${to[0].toUpperCase() + to.slice(1)}.` : `${u.name} leaves ${from[0].toUpperCase() + from.slice(1)}.`);
	fire(S, u, 'stanceChange', { from, to });
	comeBack(S, u, 'onStance');
}

// ---------------------------------------------------------------- running effects
function resolve(S, ctx, to, def) {
	const u = ctx.u;
	switch (to || def) {
		case 'target': return ctx.targets && ctx.targets.length ? ctx.targets.filter((t) => !t.fainted && !t.gone) : [u];
		case 'self': return [u];
		case 'ally': return [ctx.ally && !ctx.ally.fainted ? ctx.ally : u];
		case 'allies': { const a = alliesOf(S, u); return a.length ? a : [u]; }
		case 'team': return standing(S, u.side);
		case 'allEnemies': case 'enemies': return foesOf(S, u);
		case 'all': return S.units.filter((x) => !x.fainted && !x.gone);
		case 'source': return ctx.src ? [ctx.src] : [];
		case 'randomEnemy': { const t = pick(S, foesOf(S, u)); return t ? [t] : []; }   // (spire 2, batch 5)
		default: return [u];
	}
}
/** Run an effect list. */
export function run(S, ctx, fx) {
	const list = fx || [];
	for (let i = 0; i < list.length; i++) {
		const f = list[i];
		if (S.phase !== 'player' && S.phase !== 'enemy' && !S.ending) return;
		if (ctx.u.fainted && !ctx.ignoreFaint) return;
		if (f.if && !test(S, ctx, f.if, 'op:' + (ctx.card ? ctx.card.id : '') + ':' + f.op)) continue;
		// (S4: an effect that asks the player stops the card here; only a card's own list can wait, anything deeper picks for itself)
		if (ASK[f.op]) { if (ASK[f.op](S, ctx, f, ctx.topFx && list === ctx.topFx ? (ctx.topBase || 0) + i + 1 : ctx.fromTrigger && i === list.length - 1 && !S.pending ? 'end' : null)) return; continue; }
		const h = OPS[f.op];
		if (h) h(S, ctx, f);
	}
}
const N = (ctx, n) => (ctx.mult ? n * ctx.mult : n);

/** The `if` checks (on fx, on triggers): every key must hold. */
export const IFS = {
	hasAlly: (S, c, v) => (alliesOf(S, c.u).length > 0) === v,
	hasFainted: (S, c, v) => S.units.some((x) => x.side === c.u.side && x.fainted) === v,
	type: (S, c, v) => arr(v).some((t) => (c.type ? c.type === t : c.u.types.includes(t))),
	weather: (S, c, v) => weatherIs(S, v),
	terrain: (S, c, v) => terrainIs(S, v),
	category: (S, c, v) => (c.cat || (c.card && c.card.cat)) === v,
	once: () => true,
	every: () => true,
	cond: (S, c, v) => arr(v).includes(c.cond),
	by: (S, c, v) => c.by === v,
	turn: (S, c, v) => c.u.turns === v,
	turnEven: (S, c, v) => (c.u.turns % 2 === 0) === v,
	hasItem: (S, c, v) => !!c.u.item === v,
	hasStatus: (S, c, v) => !!status(c.u) === v,
	has: (S, c, v) => c.u.c[v] > 0,
	tag: (S, c, v) => (c.tags || (c.card && c.card.tags) || []).includes(v),
	hpBelow: (S, c, v) => c.u.hp / c.u.maxHp < v,
	crossesBelow: (S, c, v) => c.before != null && c.before / c.u.maxHp > v && c.u.hp / c.u.maxHp <= v,
	item: (S, c, v) => !!(c.item && (v === 'berry' ? c.item.berry : c.item.id === v)),
	eliteOrBoss: (S, c, v) => (S.kind !== 'normal') === v,
	targetHas: (S, c, v) => !!(c.target && c.target.c[v] > 0),
	targetAttacks: (S, c, v) => !!(c.target && c.target.intent && (CARD.get(c.target.intent.id) || {}).kind === 'attack') === v,
	targetStatus: (S, c, v) => !!(c.target && status(c.target)) === v,
	targetHasItem: (S, c, v) => !!(c.target && c.target.item) === v,
	givesBlock: (S, c, v) => !!(c.card && hasOp(c.card, 'block')) === v,
	foeSuperEffective: (S, c, v) => foesOf(S, c.u).some((o) => [...o.draw, ...o.hand, ...o.discard].some((x) => { const k = CARD.get(x.id); return k && k.kind === 'attack' && typeEff(k.type, c.u.types) > 1; })) === v,
	amountAtLeast: (S, c, v) => (c.amount || 0) >= v,
	notLastStanding: (S, c, v) => (alliesOf(S, c.u).length > 0) === v,
	attackerNotType: (S, c, v) => !!c.src && !c.src.types.includes(v),
	noBlock: (S, c, v) => (c.u.block <= 0) === v,
	noAttackThisTurn: (S, c, v) => !(c.u.t.attack > 0) === v,
	kindCountMod: (S, c, v) => (c.u.t[v.kind] || 0) > 0 && (c.u.t[v.kind] || 0) % v.n === 0,
	bossFight: (S, c, v) => (S.kind === 'boss') === v,
	hpAtMost: (S, c, v) => c.u.hp / c.u.maxHp <= v,
	hurtLastTurn: (S, c, v) => !!c.u.hurtLast === v,
	allKinds: (S, c, v) => (c.u.t.attack > 0 && c.u.t.skill > 0 && c.u.t.power > 0) === v,
	eliteFight: (S, c, v) => (S.kind === 'elite') === v,
	selfCond: (S, c, v) => c.u.c[v] > 0,
	firstDiscard: (S, c, v) => ((c.u.t.discarded || 0) === 1) === v,
	emptySlot: (S, c, v) => ((c.u.charges || []).length < c.u.slots) === v,
	stanceFrom: (S, c, v) => (c.from || 'none') === v,
	noKindInHand: (S, c, v) => !c.u.hand.some((x) => (CARD.get(x.id) || {}).kind === v),
	playedMod: (S, c, v) => (c.u.t.played || 0) > 0 && (c.u.t.played || 0) % v === 0,
	noHpLost: (S, c, v) => (c.u.hp >= c.u.hpAtTurn) === v,
	maxLayers: (S, c, v) => { const side = c.src ? c.src.side : 'foe'; return (S.field.hazards[side].toxicspikes || 0) < v; },
	teamHas: (S, c, v) => teamHas(S, c.u, v),
	teamLacks: (S, c, v) => !teamHas(S, c.u, v),
	stanceTo: (S, c, v) => (c.to || 'none') === v,
	// S4
	stance: (S, c, v) => arr(v).includes(c.u.stance || 'none'),
	playedAtLeast: (S, c, v) => (c.u.t.played || 0) >= v,
	playedAtMost: (S, c, v) => (c.u.t.played || 0) <= v,
	lastKind: (S, c, v) => c.u.lastKind === v,
	chargesAtLeast: (S, c, v) => (c.u.charges || []).length >= v,
	handAtMost: (S, c, v) => c.u.hand.length <= v,
	discardedAtLeast: (S, c, v) => (c.u.t.discarded || 0) >= v,
	xAtLeast: (S, c, v) => (c.x || 0) >= v,
	chosenAtLeast: (S, c, v) => (c.chosen || 0) >= v,
	cardKind: (S, c, v) => !!c.card && arr(v).includes((c.trigCard || c.card).kind),
	// spire 2
	exhaustedThisTurn: (S, c, v) => ((c.u.t.exhausted || 0) > 0) === v,
	lostHpThisTurn: (S, c, v) => ((c.u.ctr.hpLosses || 0) > (c.u.lossesAtTurn || 0)) === v,
	attackNth: (S, c, v) => (c.u.t.attack || 0) === v,
	drawnBasic: (S, c, v) => isBasicAttack(c.trigCard || c.card) === v,
	duringTurn: (S, c, v) => (!!c.u.t.handReady && S.phase === 'player') === v,
	holdsCharge: (S, c, v) => (c.u.charges || []).some((ch) => ch.t === v),
	evokedType: (S, c, v) => c.type === v,
	// (spire 2, batch 9: the key items)
	turnAtLeast: (S, c, v) => c.u.turns >= v,
	energyLeft: (S, c, v) => (c.u.energy > 0) === v,
	// (spire 2, batch 7: the key items)
	cardDoll: (S, c, v) => !!(c.card && c.card.doll) === v,
	turnEvery: (S, c, v) => c.u.turns > 0 && c.u.turns % v === 0,
	blockAtLeast: (S, c, v) => c.u.block >= v,
	amountPositive: (S, c, v) => ((c.n || 0) > 0) === v,
	// (batch 5)
	cardIs: (S, c, v) => !!c.card && baseId(c.card.id) === v,
	cardCostAtLeast: (S, c, v) => !!c.card && Number(c.card.cost) >= v,
	cardEthereal: (S, c, v) => { const x = c.playedInst || c.inst; return (!!(c.card && c.card.ethereal) || !!(x && x.eth)) === v; },
	hexedThisTurn: (S, c, v) => !!c.u.t.hexed === v,
	hasDoll: (S, c, v) => (c.u.c.doll > 0) === v,
	oncePerTurn: (S, c, v) => { if (c.u.t['once:' + v]) return false; c.u.t['once:' + v] = 1; return true; },   // (written LAST in an `if`: it uses the turn's one time up)
};
function test(S, ctx, cond, key) {
	for (const [k, v] of Object.entries(cond)) {
		const f = IFS[k];
		if (!f || !f(S, ctx, v)) return false;
	}
	if (cond.once && key) { if (ctx.u.once[key]) return false; ctx.u.once[key] = 1; }
	if (cond.every && key) { ctx.u.every[key] = (ctx.u.every[key] || 0) + 1; if (ctx.u.every[key] % cond.every !== 0) return false; }
	return true;
}

/** The trigger names (pokespire_combat_test checks each one the cards use is fired). */
export const TRIGGERS = new Set(['combatStart', 'combatEnd', 'turnStart', 'turnEnd', 'cardPlayed', 'attackPlayed', 'skillPlayed', 'hit',
	'attacked', 'damaged', 'lowHp', 'statusApplied', 'enemyDies', 'allyFaints', 'faint', 'weather', 'terrain', 'itemUsed', 'enemyPlays', 'exhaust', 'heal', 'discard', 'stanceChange', 'channel', 'evoke', 'draw', 'blockGained', 'hpCost', 'handDrawn', 'scry', 'debuff', 'shuffle', 'statusMade', 'energySpent', 'energyGain', 'cardMade', 'hexApplied']);
/** Fire u's ability triggers named `on`. */
function fire(S, u, on, x) {
	if ((u.fainted && !x.ignoreFaint) || u.gone) return;
	const ig = x.src && enemies(x.src, u) && on === 'attacked' && hasMod(S, x.src, 'ignoreAbilities');
	abil(S, u, ig).forEach((c) => (c.triggers || []).forEach((t, i) => {
		if (t.on !== on) return;
		if (x.onOther && !(t.if && t.if.by === 'you')) return;
		if (!x.onOther && t.if && t.if.by === 'you') return;
		const key = c.id + ':' + i;
		const ctx = { ...x, u, targets: x.src ? [x.src] : x.targetsSet || [u], target: x.target || x.src || u, ally: pick(S, alliesOf(S, u)) || null, card: x.card || null, ignoreFaint: x.ignoreFaint };
		if (on === 'attacked' && x.immune && !(c.passive || []).some((p) => p.mod === 'immune')) return;
		if (t.once && u.once[key]) return;
		const iff = { ...(t.if || {}) };
		if (!test(S, ctx, iff, key)) return;
		if (t.every) { u.every[key + 'e'] = (u.every[key + 'e'] || 0) + 1; if (u.every[key + 'e'] % t.every !== 0) return; }
		if (t.once) u.once[key] = 1;
		if (FIR) FIR.push({ uid: u.uid, id: c.id, f: REC ? REC.length : 0 });
		const card = x.card; ctx.trigCard = card; ctx.card = { ...cardOf(c.id), kind: 'trigger', type: card ? card.type : u.types[0], tags: [] };
		ctx.fromTrigger = true;
		run(S, ctx, t.fx);
	}));
}

// ---------------------------------------------------------------- the turn
function refill(S, u) { if (!u.draw.length && u.discard.length) { u.draw = shuffle(S, u.discard); u.discard = []; if (u.side === 'you') fire(S, u, 'shuffle', {}); } }
function drawCards(S, u, n) {
	for (let i = 0; i < n; i++) {
		if (u.c.noDraw > 0) break;
		if (u.hand.length >= MAX_HAND) break;
		refill(S, u);
		const x = u.draw.shift();
		if (!x) break;
		delete x.cc;
		if (u.c.confusion > 0 || hasMod(S, u, 'randomCosts')) x.cc = ri(S, 4);
		u.hand.push(x); u.ctr.drawn = (u.ctr.drawn || 0) + 1;
		if (u.t.handReady) u.t.drawnNow = (u.t.drawnNow || 0) + 1;
		for (const p of mods(S, u, 'drawEnergy')) { u.ctr.de = (u.ctr.de || 0) + 1; if (u.ctr.de % (p.every || 10) === 0) u.energy += p.n || 1; }   // (batch 6: energy for every so many cards drawn)   // (spire 2, batch 5: drawn during the turn)
		if (u.side === 'you') for (const o of standing(S, 'you')) for (const p of mods(S, o, 'drawToll')) { o.ctr.toll = (o.ctr.toll || 0) + 1; if (o.ctr.toll % (p.every || 33) === 0) { const t = pick(S, foesOf(S, o)); if (t) strike(S, { u: o, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, t, p.n, { fixed: true }); } }
		if (u.c.corrode > 0) for (const o of foesOf(S, u)) addCond(S, { u }, o, 'poison', u.c.corrode);   // (spire 2, batch 2)
		hook(S, u, x, 'drawn');
		fire(S, u, 'draw', { card: CARD.get(x.id), inst: x });
	}
}

function startRound(S) {
	S.round++;
	S.phase = 'player';
	for (const u of S.units) { for (const k of ROUND) delete u.c[k]; delete u.roundLost; }
	for (const u of standing(S, 'you')) startTurn(S, u);
	for (const u of standing(S, 'foe')) planIntent(S, u);
	if (S.offer && S.offer.round < S.round - 1) S.offer = null;
}

function startTurn(S, u) {
	u.turns++;
	u.t = {};
	if (u.c.blur > 0) { u.c.blur--; if (!u.c.blur) delete u.c.blur; } else if (!hasMod(S, u, 'keepBlock')) { const kb = mods(S, u, 'keepBlockBut'); u.block = kb.length ? Math.max(0, u.block - kb[0].n) : Math.min(u.block, mods(S, u, 'keepBlockUpTo').reduce((x, p) => Math.max(x, p.n || 0), 0)); }
	u.hpAtTurn = u.hp;
	u.hurtLast = (u.ctr.hpLosses || 0) > (u.lossesAtTurn || 0); u.lossesAtTurn = u.ctr.hpLosses || 0;   // (S6: did it lose HP since its last turn began)
	const saved = u.turns > 1 && hasMod(S, u, 'keepEnergy') ? Math.max(0, u.energy || 0) : 0;   // (S6: energy not spent is kept)
	u.energy = saved + ENERGY + mods(S, u, 'energyMod').reduce((a, p) => a + (p.n || 0), 0) + (u.charges || []).filter((ch) => ch.t === 'Psychic').length * CHARGE.Psychic.passive;
	if (u.stance === 'peak') setStance(S, u, null);
	// (S5: what was set up for this turn)
	delete u.c.colossus; delete u.c.reflect;   // (spire 2: they lasted until your next turn)
	if (u.c.rod > 0) { u.c.rod--; if (!u.c.rod) delete u.c.rod; channel(S, u, 'Electric'); }   // (batch 3: a charge at the start of the next turns)
	if (u.c.nextEnergy > 0) { u.energy += u.c.nextEnergy; delete u.c.nextEnergy; }
	if (u.c.nextBlock > 0) { const b = u.c.nextBlock; delete u.c.nextBlock; gainBlock(S, u, b, false); }
	if (u.later) { for (const b of u.later) { gainBlock(S, u, b.n, false); b.t--; } u.later = u.later.filter((b) => b.t > 0); if (!u.later.length) delete u.later; }   // (spire 2, batch 6: Block at the start of the next turns)
	if (u.c.nextDoll > 0) { const n = u.c.nextDoll; delete u.c.nextDoll; summon(S, u, n); }   // (spire 2, batch 5)
	if (S.rules >= 9 && u.c.intangible > 0) { u.c.intangible--; if (!u.c.intangible) delete u.c.intangible; }
	if (u.c.doubleNext > 0) { delete u.c.doubleNext; u.c.doubleDmg = 1; }
	if (u.c.doom > 0) { delete u.c.doom; say(S, `${u.name} pays for its peak.`); u.hp = 0; checkFaint(S, u, null); if (u.fainted || (S.phase !== 'player' && S.phase !== 'enemy')) return; }
	if (u.c.nextRage > 0) { delete u.c.nextRage; setStance(S, u, 'rage'); }
	if (u.nextCards && u.nextCards.length) { const ids = u.nextCards; u.nextCards = []; u.pendingCards = ids; }
	u.form = u.form || null;
	if (u.c.bide > 0) { const d = Math.floor((u.taken.all - (u.ctr.bideFrom || 0)) * 2); delete u.c.bide; const src = byUid(S, u.taken.by); if (src && !src.fainted && d > 0) strike(S, { u, card: { type: 'Normal', kind: 'attack', cat: 'Physical', tags: [] } }, src, d, { fixed: true }); }
	// the delayed cards land
	for (const d of u.delayed.filter((x) => x.due <= u.turns)) {
		const card = CARD.get(d.id);
		let tg = d.tgt.map((id) => byUid(S, id)).filter((t) => t && !t.fainted && !t.gone);
		if (!tg.length && card.target !== 'self') tg = [pick(S, foesOf(S, u))].filter(Boolean);
		run(S, { u, card, targets: tg, target: tg[0], ally: d.ally ? byUid(S, d.ally) : null }, d.fx);
	}
	u.delayed = u.delayed.filter((x) => x.due > u.turns);
	if (u.fainted || S.phase !== 'player' && S.phase !== 'enemy') return;
	if (u.side === 'foe') hazardsOnTurn(S, u);
	fire(S, u, 'turnStart', {});
	if (u.side === 'you' && !u.fainted) for (const x of u.exhaust.slice()) { const c = CARD.get(x.id); if (c && c.hauntsStart && (S.phase === 'player' || S.phase === 'enemy')) { say(S, `${c.name} falls again.`); playCard(S, u, { ...x, k: ++S.k }, pick(S, foesOf(S, u)), null, { noAsk: true, copy: true }); } }   // (spire 2, batch 4)
	if (u.side === 'you') {
		let n = HAND_SIZE + u.nextDraw;
		u.nextDraw = 0;
		for (const p of mods(S, u, 'drawMod')) n += p.n;
		if (u.c.haste > 0) n += 1;
		if (u.c.paralysis > 0 && !mods(S, u, 'noDrawLoss').some((p) => p.cond === 'paralysis')) n -= 1;
		drawCards(S, u, Math.max(0, n));
		if (u.pendingCards) { for (const id of u.pendingCards) if (CARD.has(id)) putCard(S, u, { k: ++S.k, id }, 'hand'); delete u.pendingCards; }
		if (u.c.collect > 0) { u.c.collect--; if (!u.c.collect) delete u.c.collect; putCard(S, u, { k: ++S.k, id: CARD.has('tr-elixir+') ? 'tr-elixir+' : 'tr-elixir' }, 'hand'); }
		if (u.comeNext) { for (const x of u.comeNext) putCard(S, u, x, 'hand'); delete u.comeNext; }   // (batch 6)
		u.t.handReady = 1;   // (spire 2: from here a card drawn is drawn "during the turn")
		fire(S, u, 'handDrawn', {});   // (S5: after the turn's hand is drawn)
	}
}

function hazardsOnTurn(S, u) {
	const hz = S.field.hazards[u.side];
	if (hz.spikes && !u.types.includes('Flying') && !mods(S, u, 'immune').some((p) => arr(p.type).includes('Ground'))) loseHp(S, u, [0, 2, 3, 4][hz.spikes], 'hazard');
	if (hz.stealthrock && !mods(S, u, 'noHazard').some((p) => p.h === 'stealthrock')) {
		const e = typeEff('Rock', u.types);
		loseHp(S, u, 3 * (e > 1 ? 2 : e < 1 ? 0.5 : 1), 'hazard');
	}
}

/** An enemy's intent: the next card of its own deck, aimed at one of your Pokemon. */
function planIntent(S, u) {
	if (u.fainted || u.gone) return;
	refill(S, u);
	let inst = u.draw.shift();
	if (!inst) { u.intent = null; return; }
	// an enemy can't plan a card it can't play (Taunt, Disable, Torment, Imprison...): it takes the next one
	for (let tries = 0; tries < 4 && cantPlay(S, u, inst, true); tries++) { u.discard.push(inst); refill(S, u); inst = u.draw.shift(); if (!inst) break; }
	// (S4: a card that can never be played, a status card put in its deck, is never planned)
	if (inst && CARD.get(inst.id) && CARD.get(inst.id).unplayable) { u.discard.push(inst); inst = null; }
	if (!inst) { u.intent = null; return; }
	const c = CARD.get(inst.id);
	let tgt = null;
	if (c.target === 'enemy' || c.target === 'randomEnemy' || c.target === 'any') {
		const mine = standing(S, 'you').filter((y) => !untargetable(S, y, u, c));
		const spot = mine.find((y) => y.c.spotlight > 0 && !hasMod(S, u, 'noRedirect'));
		const rod = c.kind === 'attack' ? mine.find((y) => mods(S, y, 'drawAttacks').some((p) => p.type === c.type)) : null;
		tgt = (spot || rod || pick(S, mine.length ? mine : standing(S, 'you')) || {}).uid || null;
	} else if (c.target === 'ally') tgt = (pick(S, alliesOf(S, u)) || u).uid;
	u.intent = { inst, id: c.id, tgt, asleep: u.c.sleep > 0, frozen: u.c.freeze > 0 };
}

function endTurnFor(S, u) {
	if (u.fainted || u.gone) return;
	fire(S, u, 'turnEnd', {});
	if (u.fainted) return;
	// (spire 2, batch 4: a busy turn draws more next turn; a card on top of the deck that plays itself)
	for (const p of mods(S, u, 'busyDraw')) if ((u.t.played || 0) >= (p.at || 5)) u.nextDraw += p.n || 1;
	if (u.side === 'you' && u.draw[0] && (CARD.get(u.draw[0].id) || {}).topPlay && (S.phase === 'player' || S.phase === 'enemy')) { const x = u.draw.shift(); say(S, `${CARD.get(x.id).name} plays itself.`); playCard(S, u, x, pick(S, foesOf(S, u)), null, { noAsk: true }); if (u.fainted) return; }
	// (spire 2: a card that haunts: at the end of the turn, from the Exhaust pile, it happens again)
	if (u.side === 'you') for (const x of u.exhaust.slice()) { const c = CARD.get(x.id); if (c && c.haunts && (S.phase === 'player' || S.phase === 'enemy')) { say(S, `${c.name} howls from where it lies.`); playCard(S, u, { ...x, k: ++S.k }, pick(S, foesOf(S, u)), null, { noAsk: true, copy: true }); } }
	if (u.fainted) return;
	if (u.c.plated > 0) gainBlock(S, u, u.c.plated, false);   // (S6: Plating: Block at the end of each turn; an attack that gets through wears 1 off)
	if (u.charges && u.charges.length) { chargesPassive(S, u); endCheck(S); if (u.fainted || (S.phase !== 'player' && S.phase !== 'enemy')) return; }
	// damage over time
	const tick = (cond, n, down) => { if (!(u.c[cond] > 0)) return; loseHp(S, u, n, cond); if (down) { u.c[cond] -= 1; if (u.c[cond] <= 0) delete u.c[cond]; } };
	const heals = mods(S, u, 'statusHeals').flatMap((p) => arr(p.cond));
	if (u.c.burn > 0) tick('burn', u.c.burn, true);
	// (spire 2, batch 2: Poison is counted once more for each such Power an enemy of the poisoned has)
	{ const more = heals.includes('poison') ? 0 : foesOf(S, u).reduce((n, o) => n + mods(S, o, 'poisonExtra').reduce((a, p) => a + (p.n || 1), 0), 0); for (let i = 0; i < more && u.c.poison > 0 && !u.fainted; i++) tick('poison', u.c.poison, true); if (u.fainted) return; }
	if (u.c.poison > 0) { if (heals.includes('poison')) { heal(S, u, u.c.poison); u.c.poison--; if (!u.c.poison) delete u.c.poison; } else tick('poison', u.c.poison, true); }
	if (u.c.toxic > 0) { if (heals.includes('toxic')) heal(S, u, u.c.toxic); else loseHp(S, u, u.c.toxic, 'toxic'); if (u.c.toxic) u.c.toxic++; }
	if (u.c.regen > 0) { heal(S, u, u.c.regen); u.c.regen--; if (!u.c.regen) delete u.c.regen; }
	if (u.c.bound > 0) { loseHp(S, u, 3, 'bound'); u.c.bound--; if (!u.c.bound) delete u.c.bound; }
	if (u.c.seeded > 0) { const n = loseHp(S, u, 3, 'seeded'); const s = pick(S, foesOf(S, u)); if (s) heal(S, s, n); u.c.seeded--; if (!u.c.seeded) delete u.c.seeded; }
	if (u.c.nightmare > 0 && u.c.sleep > 0) { loseHp(S, u, u.c.nightmare, 'nightmare'); }
	if (u.c.drowsy > 0) { u.c.drowsy--; if (!u.c.drowsy) { delete u.c.drowsy; addCond(S, { u: null }, u, 'sleep', 2); } }
	if (u.c.hex > 0 && u.hp <= u.c.hex && !u.fainted) { say(S, `The Hex takes ${u.name}.`); u.hp = 0; checkFaint(S, u, null); if (u.fainted) { hexTook(S, u); return; } }   // (spire 2, batch 5: Hex: at the end of its turn, with no more HP than Hex, it faints)
	if (u.c.perish > 0) { u.c.perish--; if (!u.c.perish) { delete u.c.perish; if (isBossy(u)) loseHp(S, u, 12, 'self'); else { u.hp = 0; checkFaint(S, u, null); } } }
	// weather
	const w = field(S);
	if (w && (w.w === 'sand' || w.w === 'hail') && !u.fainted) {
		const safe = w.w === 'sand' ? ['Rock', 'Ground', 'Steel'] : ['Ice'];
		if (!u.types.some((t) => safe.includes(t)) && !mods(S, u, 'noWeatherDamage').some((p) => !p.w || p.w === w.w)) loseHp(S, u, 2, 'weather');
	}
	if (terrainIs(S, 'grassy') && !u.fainted) heal(S, u, 1);
	if (u.fainted) return;
	// (S5, rules 9: Intangible runs down at the START of its holder's turn, so that 1 of it lasts through the enemies' turn.
	//  Until rules 9 it ran down here with the rest, and 1 of it was gone before any enemy attacked.)
	for (const k of TIMED) if (u.c[k] > 0 && !(k === 'intangible' && S.rules >= 9)) { u.c[k]--; if (!u.c[k]) delete u.c[k]; }
	if (u.c.freeze > 0 && u.side === 'you') delete u.c.freeze;
	delete u.c.empower;
	if (u.c.dexTemp > 0) { u.c.dexterity = (u.c.dexterity || 0) - u.c.dexTemp; if (!u.c.dexterity) delete u.c.dexterity; delete u.c.dexTemp; }
	if (u.c.flex > 0) { u.c.strength = (u.c.strength || 0) - u.c.flex; if (!u.c.strength) delete u.c.strength; delete u.c.flex; }
	delete u.c.concoct; delete u.c.corrode; delete u.c.meld; delete u.c.freeSkill;   // (spire 2, batch 2: they lasted the turn)
	delete u.c.monologue; if (u.side === 'you') for (const o of foesOf(S, u)) delete o.c.conquered;   // (batch 4)
	delete u.c.costUp; delete u.c.omen; if (u.side === 'you') for (const o of foesOf(S, u)) { delete o.c.hounded; delete o.c.haunted; }   // (batch 5)
	delete u.c.iceShare; delete u.c.freePower; if (u.c.surgeTemp) { u.c.surge = (u.c.surge || 0) - u.c.surgeTemp; if (!u.c.surge) delete u.c.surge; delete u.c.surgeTemp; }   // (batch 3)
	if (u.side === 'you') for (const o of foesOf(S, u)) if (o.flankBy === u.uid) { delete o.c.flanked; delete o.flankBy; }
	delete u.c.noDraw; delete u.c.rageBlock; delete u.c.doubleDmg; delete u.c.rebound; delete u.c.done; delete u.c.wave;
	if (u.c.plating > 0) gainBlock(S, u, u.c.plating, false);
	if (u.bombs && u.bombs.length) { for (const b of u.bombs) b.t--; const due = u.bombs.filter((b) => b.t <= 0); u.bombs = u.bombs.filter((b) => b.t > 0); for (const b of due) for (const o of foesOf(S, u)) strike(S, { u, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, o, b.n, { fixed: true }); endCheck(S); if (u.fainted || (S.phase !== 'player' && S.phase !== 'enemy')) return; }
	if (u.c.regain > 0) { u.c.strength = (u.c.strength || 0) + u.c.regain; if (!u.c.strength) delete u.c.strength; delete u.c.regain; }
	delete u.c.discount;
	if (u.side === 'you') {
		// the hand: retained cards stay, the rest go to the discard pile
		let keep = 0;
		for (const p of mods(S, u, 'retain')) keep = p.n === 'all' ? 99 : Math.max(keep, p.n || 0);
		// (S4: what a card does from the hand at the end of the turn; then an ethereal card left in the hand is Exhausted)
		for (const x of u.hand.slice()) hook(S, u, x, 'turnEnd');
		if (u.fainted || (S.phase !== 'player' && S.phase !== 'enemy')) return;
		const kept = [], gone = [], plainEth = hasMod(S, u, 'basicEthereal');   // (batch 8: a key item makes the plain 1-cost cards Ethereal)
		const plain = (c) => isBasicAttack(c) || (c.kind === 'skill' && c.cost === 1 && (c.fx || []).length === 1 && c.fx[0].op === 'block');
		for (const x of u.hand) {
			const c = CARD.get(x.id);
			if (x.ccTurn) { delete x.cc; delete x.ccTurn; }
			if (x.slyTurn) { delete x.sly; delete x.slyTurn; }
			if (x.keep) { delete x.keep; kept.push(x); } else if (c && (c.retain || x.ret || mods(S, u, 'retainCard').some((p) => p.id === baseId(x.id)))) kept.push(x); else if (c && (c.ethereal || x.eth || (plainEth && plain(c)))) gone.push(x); else if (keep > 0) { kept.push(x); keep--; } else u.discard.push(x);
		}
		for (const x of kept) x.kept = (x.kept || 0) + 1;
		u.hand = kept;
		for (const x of gone) exhaustInst(S, u, x);
	}
}

function endPlayerTurn(S) {
	for (const u of standing(S, 'you')) endTurnFor(S, u);
	if (S.phase !== 'player') return;
	// (S5: an extra turn: your Pokemon begin a turn again at once, and the enemies wait with what they intend)
	if (S.extraTurn) { delete S.extraTurn; say(S, 'You take another turn.'); for (const u of standing(S, 'you')) startTurn(S, u); endCheck(S); return; }
	S.phase = 'enemy';
	const order = standing(S, 'foe').sort((a, b) => (a.c.quashed > 0) - (b.c.quashed > 0));
	for (const u of order) {
		if (S.phase !== 'enemy') break;
		if (u.fainted || u.gone) continue;
		const meant = u.intent && u.intent.id, tgt0 = u.intent && u.intent.tgt;
		startTurn(S, u);
		if (u.fainted || S.phase !== 'enemy') continue;
		const did = enemyAct(S, u);
		// (the card that ends the fight is a frame too: `last`)
		if (S.phase !== 'enemy') { if (REC && did) REC.push({ by: u.uid, id: meant || null, tgt: did.tgt || tgt0 || null, played: true, last: true, S: structuredClone(S) }); break; }
		endTurnFor(S, u);
		if (REC && S.phase === 'enemy') REC.push({ by: u.uid, id: meant || null, tgt: (did && did.tgt) || tgt0 || null, played: !!did, S: structuredClone(S) });
	}
	if (S.phase !== 'enemy') return;
	// the field counts down
	const f = S.field;
	const down = (o, k) => { if (o[k] && typeof o[k] === 'object') { o[k].turns--; if (o[k].turns <= 0) o[k] = null; } else if (o[k] > 0) { o[k]--; if (!o[k]) delete o[k]; } };
	down(f, 'weather'); down(f, 'terrain');
	for (const k of Object.keys(f.rooms)) down(f.rooms, k);
	for (const s of ['you', 'foe']) for (const k of Object.keys(f.screens[s])) down(f.screens[s], k);
	// sudden death: a fight neither side can win (a Ghost-only deck against a Normal-type) still ends
	if (S.round >= SUDDEN_DEATH) {
		const n = 2 * (S.round - SUDDEN_DEATH + 1);
		say(S, `Sudden death: everyone loses ${n} HP.`);
		for (const side of ['foe', 'you']) for (const u of standing(S, side)) if (S.phase === 'enemy') loseHp(S, u, n, 'self');
	}
	endCheck(S);
	if (S.phase === 'enemy') startRound(S);
}

function enemyAct(S, u) {
	const it = u.intent;
	u.intent = null;
	u.t.acted = true;
	if (!it) return;
	const c = CARD.get(it.id);
	if (u.c.sleep > 0 || u.c.freeze > 0 || u.c.flinch > 0) {
		say(S, `${u.name} ${u.c.sleep > 0 ? 'is asleep' : u.c.freeze > 0 ? 'is frozen' : 'flinched'}.`);
		if (u.c.freeze > 0) delete u.c.freeze;
		u.discard.push(it.inst);
		return;
	}
	// Confusion: its next attack hits itself
	if (u.c.confusion > 0 && c.kind === 'attack') {
		u.c.confusion--; if (!u.c.confusion) delete u.c.confusion;
		say(S, `${u.name} hurt itself in confusion.`);
		loseHp(S, u, Math.max(3, Math.floor(((fxOf(c, 'dmg')[0] || {}).n || 6) / 2)), 'self');
		u.discard.push(it.inst);
		return;
	}
	let tgt = it.tgt ? byUid(S, it.tgt) : null;
	if (c.target === 'enemy' || c.target === 'randomEnemy') {
		const spot = standing(S, 'you').find((y) => y.c.spotlight > 0);
		if (spot && !hasMod(S, u, 'noRedirect')) tgt = spot;
		if (!tgt || tgt.fainted || tgt.gone) tgt = pick(S, standing(S, 'you'));
	}
	playCard(S, u, it.inst, tgt, null);
	return { tgt: tgt ? tgt.uid : null };
}

// ---------------------------------------------------------------- the ops
const condOps = (S, ctx, f, def) => { for (const t of resolve(S, ctx, f.to, def)) { if (f.ifTarget && !(t.c[f.ifTarget] > 0 || (f.ifTarget === 'sleep' && hasMod(S, t, 'countsAsAsleep')))) continue; if (f.ifType && !t.types.includes(f.ifType)) continue; if (f.exceptType && t.types.includes(f.exceptType)) continue; const ok = addCond(S, ctx, t, f.cond, f.n == null ? 1 : f.n, f); if (ok && enemies(ctx.u, t) && !ctx.fromTrigger && (DEBUFF.includes(f.cond) || MAJOR.has(f.cond) || f.cond === 'hex')) fire(S, ctx.u, 'debuff', { src: t, cond: f.cond, n: f.n == null ? 1 : f.n }); } };
const setField = (S, ctx, key, val, turns) => { const ext = mods(S, ctx.u, 'fieldTurns').reduce((a, p) => a + p.n, 0); return { ...val, turns: (turns || 5) + ext }; };
const statsOf = (u, list) => Object.fromEntries(list.map((k) => [k, u.c[k] || 0]));
const setStats = (u, o) => { for (const [k, v] of Object.entries(o)) { if (v) u.c[k] = v; else delete u.c[k]; } };
const STATLIKE = ['strength', 'dexterity', 'weak', 'vulnerable', 'frail'];
const giveAbility = (u, id, replace) => { if (!id || !cardOf(id)) return; if (replace) u.ab[0] = id; else if (!u.ab.includes(id)) u.ab.push(id); };

export const OPS = {
	// damage
	dmg: (S, ctx, f) => {
		if (ctx.card && ctx.card.kind !== 'attack' && ctx.card.kind !== 'trigger' && !ctx.targets.some((t) => enemies(ctx.u, t))) return;
		const o = { leaveOne: hasOp(ctx.card || {}, 'leaveOne'), strMult: f.strMult };
		if (ctx.card && ctx.card.kind === 'attack' && ctx.u.c.vigor > 0) f = { ...f, n: f.n + ctx.u.c.vigor };
		if (ctx.card && ctx.card.kind === 'attack' && ctx.card.cost === 0) { const plus = mods(S, ctx.u, 'zeroPlus').reduce((x, p) => x + (p.n || 0), 0) + standing(S, ctx.u.side).reduce((x, o) => x + mods(S, o, 'teamZeroPlus').reduce((y, p) => y + (p.n || 0), 0), 0); if (plus) f = { ...f, n: f.n + plus }; }
		if (ctx.card && isBasicAttack(ctx.card)) { const plus = mods(S, ctx.u, 'basicPlus').reduce((x, p) => x + (p.n || 0), 0); if (plus) f = { ...f, n: f.n + plus }; }
		if (ctx.card && ctx.card.set === 'spire') { const plus = mods(S, ctx.u, 'dmgPlusCard').filter((p) => p.id === ctx.card.id).reduce((x, p) => x + (p.n || 0), 0); if (plus) f = { ...f, n: f.n + plus }; }
		if (ctx.card && ctx.card.set === 'spire' && !ctx.replayed) { const fp = mods(S, ctx.u, 'firstPlus').filter((p) => p.id === baseId(ctx.card.id) && !(ctx.u.t.firstPlus || {})[p.id]); if (fp.length) { ctx.u.t.firstPlus = { ...(ctx.u.t.firstPlus || {}), [fp[0].id]: 1 }; f = { ...f, n: f.n + fp.reduce((x, p) => x + (p.n || 0), 0) }; } }   // (spire 2, batch 2)
		if (ctx.card && ctx.card.doll) { const u = ctx.u; let plus = mods(S, u, 'dollPlus').reduce((x, p) => x + (p.n || 0), 0); if (f.plusDoll === 'hp') plus += u.c.doll || 0; if (f.plusDoll === 'max') plus += u.dollMax || 0; if (f.plusDoll === 'cards') plus += (f.per || 1) * [...u.hand, ...u.draw, ...u.discard, ...u.exhaust].filter((x) => !(ctx.inst && x.k === ctx.inst.k) && (CARD.get(x.id) || {}).doll && (CARD.get(x.id) || {}).kind === 'attack').length; if (f.hitsDoll) f = { ...f, hits: 1 + (u.t.dollHits || 0) }; if (plus) f = { ...f, n: f.n + plus }; }   // (spire 2, batch 5: the Doll's attacks)
		if (ctx.card && ctx.card.up && ctx.card.kind === 'attack') { const plus = mods(S, ctx.u, 'upPlus').reduce((x, p) => x + (p.n || 0), 0); if (plus) f = { ...f, n: f.n + plus }; }   // (batch 7)
		if (ctx.card && ctx.card.up && ctx.card.kind === 'attack' && !ctx.replayed && !ctx.u.t.upFirst) { const plus = mods(S, ctx.u, 'upPlusFirst').reduce((x, p) => x + (p.n || 0), 0); if (plus) { ctx.u.t.upFirst = 1; f = { ...f, n: f.n + plus }; } }   // (batch 8: the first upgraded Attack of the turn)
		if (ctx.card && HELPERS.has(baseId(ctx.card.id)) && hasMod(S, ctx.u, 'helperDouble')) f = { ...f, n: f.n * 2 };
		if (f.snare && ctx.target && ctx.target.c.snare > 0) f = { ...f, n: f.n * 2 ** ctx.target.c.snare };
		const bonus = (ctx.card && ctx.card.fx || []).filter((b) => BONUS[b.op]);
		if (!bonus.length) { dealAttack(S, ctx, N(ctx, f.n), f, o); if (f.feed) OPS.feed(S, ctx, { n: f.feed }); if (f.onKill && ctx.targets.some((t) => t.fainted) && !ctx.u.fainted) for (const k of f.onKill) { if (k.op === 'energy') ctx.u.energy += k.n; else if (k.op === 'runUpgrade') ctx.u.runUpgrade = (ctx.u.runUpgrade || 0) + (k.n || 1); else if (k.op === 'money') S.reward.bonus = (S.reward.bonus || 0) + k.n; else if (k.op === 'rewardChoices') S.reward.choices += k.n; } return; }   // (S5: `feed` is part of the hit, so that it also counts when the hit ends the fight)
		// "Deal 6 damage, +2 for each ...": the bonus is part of the same hit, worked out for each target
		for (const t of resolve(S, ctx, 'target')) dealAttack(S, { ...ctx, targets: [t] }, N(ctx, f.n) + bonus.reduce((a, b) => a + BONUS[b.op](S, ctx, b, t), 0), f, o);
	},
	dmgFixed: (S, ctx, f) => { const n = f.min != null ? f.min + ri(S, f.max - f.min + 1) : f.n; dealAttack(S, ctx, n, {}, { fixed: true }); },
	dmgLowHp: (S, ctx, f) => { const miss = Math.floor((1 - ctx.u.hp / ctx.u.maxHp) * 10); dealAttack(S, ctx, f.n + miss * f.per, f); },
	dmgPctHp: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) dealAttack(S, { ...ctx, targets: [t] }, Math.max(1, Math.floor(t.hp * f.pct)), {}, { fixed: true }); },
	dmgPerAlly: (S, ctx, f) => { const k = standing(S, ctx.u.side).filter((x) => !status(x)).length; dealAttack(S, ctx, f.n, { hits: Math.max(1, k) }); },
	dmgPerBigTarget: (S, ctx, f) => { if (hasOp(ctx.card, 'dmg')) return; for (const t of resolve(S, ctx, 'target')) dealAttack(S, { ...ctx, targets: [t] }, BONUS.dmgPerBigTarget(S, ctx, f, t)); },
	dmgPerSmallTarget: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) { const d = ctx.u.maxHp * weight(S, ctx.u) - t.maxHp * weight(S, t); dealAttack(S, { ...ctx, targets: [t] }, Math.min(f.max || 999, f.n + Math.max(0, Math.floor(d / 10)) * f.per)); } },
	dmgPerCardPlayed: (S, ctx, f) => { dealAttack(S, ctx, Math.min(f.max || 999, f.n + ((ctx.u.t.played || 1) - 1) * f.per)); },
	dmgPerCond: (S, ctx, f) => { if (hasOp(ctx.card, 'dmg')) return; for (const t of resolve(S, ctx, 'target')) dealAttack(S, { ...ctx, targets: [t] }, BONUS.dmgPerCond(S, ctx, f, t)); },	dmgScaleTargetHp: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) dealAttack(S, { ...ctx, targets: [t] }, Math.max(1, Math.round(f.n * t.hp / t.maxHp))); },
	dmgUserHp: (S, ctx) => { dealAttack(S, ctx, ctx.u.hp, {}, { fixed: true }); },
	rampPerUse: (S, ctx, f) => { if (!hasOp(ctx.card, 'dmg')) dealAttack(S, ctx, BONUS.rampPerUse(S, ctx, f)); },
	retaliate: (S, ctx, f) => {
		const u = ctx.u;
		const amt = f.amount === 'lastHit' ? u.taken.last : f.cat ? (u.taken[f.cat[0].toUpperCase() + f.cat.slice(1)] || 0) - (u.ctr['takenAt' + f.cat] || 0) : u.taken.all - (u.ctr.takenAtTurn || 0);
		const to = f.to ? resolve(S, ctx, f.to) : u.taken.by ? [byUid(S, u.taken.by)].filter((x) => x && !x.fainted) : ctx.targets;
		if (amt > 0) for (const t of to) strike(S, { ...ctx, targets: [t] }, t, Math.floor(amt * (f.x || 1)), { fixed: true });
	},
	execute: (S, ctx, f) => {
		for (const t of resolve(S, ctx, 'target')) {
			if (t.fainted) continue;
			if (mods(S, t, 'immune', hasMod(S, ctx.u, 'ignoreAbilities')).some((p) => p.tag === 'ohko')) continue;
			if (f.notType && t.types.includes(f.notType)) continue;
			if (isBossy(t)) { if (!fxOf(ctx.card, 'dmg').length) strike(S, ctx, t, 30, { fixed: true }); continue; }
			if (f.hpBelow != null && t.hp / t.maxHp > f.hpBelow) continue;
			const before = t.hp; t.hp = 0; afterHpLoss(S, t, before, ctx.u, ctx.card);
		}
	},
	hpToUser: (S, ctx) => { for (const t of resolve(S, ctx, 'target')) if (t.hp > ctx.u.hp) { const before = t.hp; t.hp = ctx.u.hp; afterHpLoss(S, t, before, ctx.u, ctx.card); } },
	shareHp: (S, ctx) => { const t = ctx.target; if (!t || t === ctx.u) return; const avg = Math.floor((t.hp + ctx.u.hp) / 2); const tb = t.hp; t.hp = Math.min(t.maxHp, avg); ctx.u.hp = Math.min(ctx.u.maxHp, avg); if (t.hp < tb) afterHpLoss(S, t, tb, ctx.u, ctx.card); },
	drain: (S, ctx, f) => { const n = Math.floor((ctx.dealt || 0) * f.pct); if (n <= 0) return; const ooze = ctx.targets.some((t) => hasMod(S, t, 'oozeDrain')); if (ooze) loseHp(S, ctx.u, n, 'drain'); else heal(S, ctx.u, n); },
	recoil: (S, ctx, f) => { if (hasMod(S, ctx.u, 'noRecoil')) return; loseHp(S, ctx.u, Math.floor((ctx.dealt || 0) * f.pct), 'recoil'); },
	leaveOne: () => {},
	firstTurnOnly: () => {},
	delay: () => {},
	requires: () => {},
	// defence, healing
	block: (S, ctx, f) => { const c = ctx.card, plain = c && c.kind === 'skill' && c.cost === 1 && (c.fx || []).length === 1 && c.fx[0].op === 'block'; const plus = plain ? mods(S, ctx.u, 'guardPlus').reduce((x, p) => x + (p.n || 0), 0) : 0; const dbl = c && HELPERS.has(baseId(c.id)) && hasMod(S, ctx.u, 'helperDouble') ? 2 : 1; for (const t of resolve(S, ctx, f.to, 'self')) gainBlock(S, t, (N(ctx, f.n) + plus) * dbl, ctx.card && ctx.card.kind !== 'trigger'); },   // (batch 6: guardPlus: more Block from a plain Block card)
	loseBlock: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) t.block = Math.max(0, t.block - f.n); },
	heal: (S, ctx, f) => {
		for (const t of resolve(S, ctx, f.to, 'self')) {
			let pct = f.pct || 0;
			if (f.pctByCond) pct = f.pctByCond.pcts[Math.min(f.pctByCond.pcts.length - 1, ctx.u.c[f.pctByCond.cond] || 0)];
			if (f.byIntent) { if (t.side === 'foe') { heal(S, t, t.maxHp * pct); } continue; }
			if (weatherIs(S, 'sun') && ['morningsun', 'synthesis', 'moonlight'].includes(ctx.card && ctx.card.id)) pct *= 1.5;
			if (f.n != null && !f.pct) heal(S, t, f.n); else heal(S, t, t.maxHp * N(ctx, pct));   // (S5: or an exact amount, `n`)
		}
	},
	loseHp: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) { if (f.whereHas && !(t.c[f.whereHas] > 0)) continue; loseHp(S, t, f.n != null ? f.n : t.maxHp * f.pct, t === ctx.u ? 'cost' : 'attack', ctx.u); } },   // (S4: or an exact amount, `n`)
	revive: (S, ctx, f) => { const t = S.units.find((x) => x.side === ctx.u.side && x.fainted && !x.gone); if (!t) return; t.fainted = false; t.hp = Math.max(1, Math.floor(t.maxHp * f.pct)); t.c = {}; },
	faintSelf: (S, ctx) => { const u = ctx.u; if (!alliesOf(S, u).length) return; u.hp = 0; ctx.ignoreFaint = true; checkFaint(S, u, null); },
	// conditions
	apply: (S, ctx, f) => condOps(S, ctx, f, 'target'),
	gain: (S, ctx, f) => condOps(S, ctx, f, 'self'),
	cure: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) for (const s of STATUS) delete t.c[s]; },
	removeCond: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) for (const c of arr(f.cond)) delete t.c[c]; },
	clearStats: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'all')) for (const k of STATLIKE) delete t.c[k]; },
	copyStats: (S, ctx) => { const t = ctx.target; if (t && t !== ctx.u) setStats(ctx.u, statsOf(t, STATLIKE)); },
	copyConds: (S, ctx) => { const t = ctx.target; if (t && t !== ctx.u) setStats(ctx.u, statsOf(t, STATS)); },
	copyBuffs: (S, ctx) => { const best = alliesOf(S, ctx.u).sort((a, b) => strength(S, b) + dexterity(S, b) - strength(S, a) - dexterity(S, a))[0]; if (best) setStats(ctx.u, statsOf(best, STATS)); },
	swapConds: (S, ctx) => { const t = ctx.target; if (!t || t === ctx.u) return; const a = statsOf(ctx.u, STATLIKE), b = statsOf(t, STATLIKE); setStats(ctx.u, b); setStats(t, a); },
	swapStats: (S, ctx, f) => { const t = ctx.target; if (!t || t === ctx.u) return; const a = statsOf(ctx.u, f.conds), b = statsOf(t, f.conds); setStats(ctx.u, b); setStats(t, a); },
	swapOwn: (S, ctx, f) => { const u = ctx.u; const a = u.c[f.a] || 0, b = u.c[f.b] || 0; setStats(u, { [f.a]: b, [f.b]: a }); },
	splitStats: (S, ctx, f) => { const t = ctx.target; if (!t || t === ctx.u) return; for (const k of f.conds) { const v = Math.floor(((ctx.u.c[k] || 0) + (t.c[k] || 0)) / 2); setStats(ctx.u, { [k]: v }); setStats(t, { [k]: v }); } },
	invertConds: (S, ctx) => { for (const t of resolve(S, ctx, 'target')) { const s = t.c.strength || 0, d = t.c.dexterity || 0, w = t.c.weak || 0, v = t.c.vulnerable || 0; setStats(t, { strength: w, dexterity: v, weak: s > 0 ? s : 0, vulnerable: d > 0 ? d : 0 }); } },
	passBuffs: (S, ctx, f) => { const u = ctx.u; const to = resolve(S, ctx, f.to || 'ally')[0]; if (!to || to === u) return; for (const k of [...STATS, 'buffer', 'charged', 'focus', 'substitute', 'regen']) if (u.c[k] > 0) { to.c[k] = (to.c[k] || 0) + u.c[k]; delete u.c[k]; } },
	shiftStatus: (S, ctx) => { const s = status(ctx.u); const t = ctx.target; if (!s || !t || t === ctx.u) return; if (addCond(S, ctx, t, s, ctx.u.c[s])) delete ctx.u.c[s]; },
	moody: (S, ctx, f) => { const u = ctx.u; const opts = ['strength', 'dexterity', 'draw']; const up = pick(S, opts), dn = pick(S, opts.filter((x) => x !== up)); const add = (k, n) => { if (k === 'draw') u.nextDraw += n; else setStats(u, { [k]: (u.c[k] || 0) + n }); }; add(up, f.up); add(dn, -f.down); },
	// cards, energy
	draw: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) if (t.side === 'you') drawCards(S, t, f.n); },
	drawNext: (S, ctx, f) => { ctx.u.nextDraw += f.n; },
	// (S6) Strength for each curse in the deck; a knocked-out enemy's Poison moves on; every charge acts; Block for each card in hand
	curseStrength: (S, ctx, f) => { const u = ctx.u, n = [...u.draw, ...u.hand, ...u.discard].filter((x) => (CARD.get(x.id) || {}).kind === 'curse').length; if (n) addCond(S, ctx, u, 'strength', n * (f.n || 1)); },
	movePoison: (S, ctx) => { const d = ctx.fainted, n = d && d.c.poison; const t = n > 0 && pick(S, foesOf(S, ctx.u)); if (t) addCond(S, ctx, t, 'poison', n); },
	cleanseOnce: (S, ctx) => { const u = ctx.u; if (u.t.cleansed) return; u.t.cleansed = 1; for (const k of [...DEBUFF, ...STATUS]) delete u.c[k]; },
	upgradeHandRandom: (S, ctx) => { const u = ctx.u, can = u.hand.filter((x) => { const c = CARD.get(x.id); return c && !c.up && CARD.has(upKey(c.id)); }); if (can.length) { const x = can[ri(S, can.length)]; x.id = upKey(x.id); } },
	pulseAll: (S, ctx) => { chargesPassive(S, ctx.u); endCheck(S); },
	blockPerHand: (S, ctx, f) => { gainBlock(S, ctx.u, ctx.u.hand.length * (f.n || 1), false); },
	// S5
	dmgFromBlock: (S, ctx) => { dealAttack(S, ctx, ctx.u.block, {}, {}); },
	dmgPerBasic: (S, ctx, f) => { const u = ctx.u, n = [...u.hand, ...u.draw, ...u.discard].filter((x) => isBasicAttack(CARD.get(x.id))).length; dealAttack(S, ctx, f.n + n * f.per, f, {}); },
	dmgRandom: (S, ctx, f) => { for (let i = 0; i < (f.timesFrom ? ctx.u.ctr[f.timesFrom] || 0 : f.times || 1); i++) { const t = pick(S, foesOf(S, ctx.u)); if (!t) return; dealAttack(S, { ...ctx, targets: [t], hitDone: null }, f.n, {}, {}); } },
	hurt: (S, ctx, f) => { const to = f.to === 'random' ? [pick(S, foesOf(S, ctx.u))].filter(Boolean) : resolve(S, ctx, f.to, 'allEnemies'); for (const t of to) strike(S, { u: ctx.u, card: { type: f.type || 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, t, f.n, { fixed: true }); endCheck(S); },
	blockMult: (S, ctx, f) => { ctx.u.block = Math.floor(ctx.u.block * f.x); },
	condMult: (S, ctx, f) => { for (const u of resolve(S, ctx, f.to, 'self')) if (u.c[f.cond]) u.c[f.cond] = Math.trunc(u.c[f.cond] * f.x); },
	applyRandom: (S, ctx, f) => { for (let i = 0; i < (f.times || 1); i++) { const t = pick(S, foesOf(S, ctx.u)); if (t) addCond(S, ctx, t, f.cond, f.n, f); } },
	drawChosen: (S, ctx) => { if (ctx.u.side === 'you') drawCards(S, ctx.u, ctx.chosen || 0); },
	drawTo: (S, ctx, f) => { const u = ctx.u; if (u.side === 'you') drawCards(S, u, Math.max(0, f.n - u.hand.length)); },
	drawCheck: (S, ctx, f) => { const u = ctx.u; if (u.side !== 'you') return; const n0 = u.hand.length; drawCards(S, u, 1); const x = u.hand.length > n0 ? u.hand[u.hand.length - 1] : null; if (x && (CARD.get(x.id) || {}).kind === f.kind) { const keep = ctx.topFx; ctx.topFx = null; run(S, ctx, f.fx); ctx.topFx = keep; } },
	dmgPerPlayed: (S, ctx, f) => { const k = Math.max(0, (ctx.u.t[f.kind || 'attack'] || 0) - (ctx.card.kind === (f.kind || 'attack') ? 1 : 0)); if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	dmgPerHand: (S, ctx, f) => { const k = ctx.u.hand.filter((x) => (CARD.get(x.id) || {}).kind === f.kind).length; if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	sap: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'target')) { if (t.fainted) continue; t.c.strength = (t.c.strength || 0) - f.n; if (!t.c.strength) delete t.c.strength; t.c.regain = (t.c.regain || 0) + f.n; } },
	payHp: (S, ctx, f) => { loseHp(S, ctx.u, f.n, 'cost', ctx.u); if (!ctx.u.fainted) fire(S, ctx.u, 'hpCost', { amount: f.n }); },
	feed: (S, ctx, f) => { const u = ctx.u; if (!ctx.targets.some((t) => t.fainted)) return; u.maxHp += f.n; u.hp += f.n; u.maxHpAdd = (u.maxHpAdd || 0) + f.n; say(S, `${u.name}'s max HP rises by ${f.n}.`); },
	// S4
	addCard: (S, ctx, f) => { for (const t of resolve(S, ctx, f.who, 'self')) for (let i = 0; i < (f.n || 1); i++) { const id = f.id || (f.from === 'trigger' ? ctx.trigCard && ctx.trigCard.id : pick(S, cardPool({ ...(f.pool || {}), rules: S.rules }))); if (id && CARD.has(id)) gain(S, t, f, id, ctx); } },
	x: (S, ctx, f) => { const keep = ctx.topFx, n = Math.max(0, (ctx.x || 0) + (f.plus || 0)); ctx.topFx = null; for (let i = 0; i < n; i++) run(S, ctx, f.fx); ctx.topFx = keep; },
	channel: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) for (let i = 0; i < (f.perEnemy ? foesOf(S, t).length : f.n || 1); i++) channel(S, t, f.type === 'random' ? pick(S, chargeKinds(S)) : f.type === 'most' ? null : f.type); },
	evoke: (S, ctx, f) => { const u = ctx.u; for (let k = 0; k < (f.all ? u.charges.length + k : f.n || 1) && u.charges.length; k++) { const ch = u.charges.shift(); for (let i = 0; i < (f.timesX ? ctx.x || 0 : f.times || 1); i++) evokeCharge(S, u, ch); if (f.again) channel(S, u, ch.t); } },
	// S5, batch 5
	reshuffleDiscard: (S, ctx) => { const u = ctx.u; u.draw = shuffle(S, [...u.draw, ...u.discard]); u.discard = []; },
	dmgPerPile: (S, ctx, f) => { const n = (f.n || 0) + ctx.u[f.pile || 'draw'].length * (f.per || 1); if (n > 0) dealAttack(S, ctx, n, {}, {}); },
	// ---- spire 2 (Plans/POKESPIRE_SPIRE2_PLAN.md)
	blockPerCond: (S, ctx, f) => { gainBlock(S, ctx.u, (f.n || 0) + Math.max(0, f.cond === 'strength' ? strength(S, ctx.u) : ctx.u.c[f.cond] || 0) * (f.per || 1), true); },
	blockFromOwn: (S, ctx, f) => { const n = ctx.u.block; for (const t of resolve(S, ctx, f.to, 'ally')) if (n > 0 && t !== ctx.u) gainBlock(S, t, n, false); },
	drawUntil: (S, ctx, f) => { const u = ctx.u; if (u.side !== 'you') return; for (let i = 0; i < 30; i++) { const before = u.hand.length; drawCards(S, u, 1); if (u.hand.length <= before) return; const c = CARD.get(u.hand[u.hand.length - 1].id); if (!c || c.kind !== f.kind) return; } },
	gainPerTargetCond: (S, ctx, f) => { const t = ctx.target, n = t ? Math.max(0, t.c[f.of] || 0) * (f.per || 1) : 0; if (n > 0) addCond(S, ctx, ctx.u, f.cond, n, f); },
	transformHand: (S, ctx, f) => { const u = ctx.u; for (const x of u.hand) { const c = CARD.get(x.id); if (ctx.inst && x.k === ctx.inst.k) continue; if (c && c.kind === f.kind && CARD.has(f.into)) { const was = x.id; x.id = f.into; moved(u, x, 'flip', 'hand', was); delete x.cc; delete x.bonus; } } },
	dmgHitsPerCtr: (S, ctx, f) => { dealAttack(S, ctx, f.n, { hits: 1 + (ctx.u.ctr[f.ctr] || 0) }, {}); },
	dmgAbsorb: (S, ctx, f) => {
		const u = ctx.u, inst = ctx.inst || {};
		dealAttack(S, ctx, f.n + (inst.bonus || 0), { hits: f.hits || 1 }, {});
		const pool = u.hand.filter((x) => x.k !== inst.k && (CARD.get(x.id) || {}).kind === 'attack');
		if (!pool.length || ctx.replayed) return;
		const x = pool[ri(S, pool.length)], c = CARD.get(x.id), d = (fxOf(c, 'dmg')[0] || {}).n || 0;
		if (takeOut(u, x)) { exhaustInst(S, u, x); inst.bonus = (inst.bonus || 0) + d; }
	},
	fetchUp: (S, ctx, f) => { const u = ctx.u, pool = u.discard.filter((x) => (CARD.get(x.id) || {}).kind === (f.kind || 'attack')); if (!pool.length || u.side !== 'you') return; const x = pool[ri(S, pool.length)]; if (!takeOut(u, x)) return; const c = CARD.get(x.id); if (c && !c.up && CARD.has(upKey(c.id))) x.id = upKey(c.id); putCard(S, u, x, 'hand'); },
	// ---- spire 2, batch 4
	// (spire 2, batch 9: the key items)
	doubleBlockCool: (S, ctx, f) => { const u = ctx.u; if ((u.ctr.coolTill || 0) > u.turns || !(ctx.amount > 0)) return; u.ctr.coolTill = u.turns + (f.cool || 2) + 1; gainBlock(S, u, ctx.amount, false); },
	autoPlay: (S, ctx) => { const u = ctx.u; if (u.side !== 'you') return; for (let g = 0; g < 20 && !u.fainted && S.phase === 'player' && !S.pending; g++) { const can = u.hand.filter((x) => !cantPlay(S, u, x)); if (!can.length) break; const x = can[ri(S, can.length)]; u.energy -= costOf(S, u, x); takeOut(u, x); playCard(S, u, x, pick(S, foesOf(S, u)), null, { noAsk: true }); } if (!u.fainted) u.c.done = 1; },
	// (spire 2, batch 8: the key items)
	replayLastAttack: (S, ctx) => { const u = ctx.u; if (!u.lastAttack || !CARD.has(u.lastAttack) || u.side !== 'you') return; say(S, `${CARD.get(u.lastAttack).name} happens again.`); playCard(S, u, { k: ++S.k, id: u.lastAttack }, pick(S, foesOf(S, u)), null, { noAsk: true, copy: true }); },
	hurtTurn: (S, ctx) => { const u = ctx.u; for (const t of foesOf(S, u)) strike(S, { u, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, t, u.turns, { fixed: true }); endCheck(S); },
	// (spire 2, batch 7: the key items)
	blockPerSpent: (S, ctx, f) => { const u = ctx.u, was = u.ctr.spentBlock || 0; u.ctr.spentBlock = was + (ctx.amount || 0); const k = Math.floor(u.ctr.spentBlock / f.every) - Math.floor(was / f.every); if (k > 0) gainBlock(S, u, k * f.n, false); },
	healAmount: (S, ctx) => { if (ctx.amount > 0) heal(S, ctx.u, ctx.amount); },
	cheapenKept: (S, ctx) => { const u = ctx.u, can = u.hand.filter((x) => { const c = CARD.get(x.id); return c && (x.keep || x.ret || c.retain || mods(S, u, 'retainCard').some((p) => p.id === baseId(x.id))) && c.cost !== 'X' && costOf(S, u, x) > 0; }); if (can.length) { const x = can[ri(S, can.length)]; x.sl = (x.sl || 0) + 1; } },
	upgradeHand: (S, ctx) => { for (const x of ctx.u.hand) { const c = CARD.get(x.id); if (c && !c.up && CARD.has(upKey(c.id))) x.id = upKey(c.id); } },
	// (spire 2, batch 6)
	dmgGang: (S, ctx, f) => { const u = ctx.u, t = ctx.target, al = alliesOf(S, u); const k = !t ? 0 : (al.length ? al : [u]).reduce((a, o) => a + (((o.t || {}).hitsOn || {})[t.uid] || 0), 0); dealAttack(S, ctx, f.n + k * (f.per || 1), {}, {}); },
	hurtOthers: (S, ctx) => { const n = ctx.dealt || 0; if (n > 0) for (const o of foesOf(S, ctx.u)) if (o !== ctx.target) strike(S, { u: ctx.u, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, o, n, { fixed: true }); endCheck(S); },
	blockNextOwn: (S, ctx) => { const u = ctx.u; if (u.block > 0) u.c.nextBlock = (u.c.nextBlock || 0) + u.block; },
	blockLater: (S, ctx, f) => { const u = ctx.u; u.later = [...(u.later || []), { n: f.n, t: f.turns || 1 }]; },
	blockFromAlly: (S, ctx) => { const u = ctx.u, o = ctx.ally; if (o && o !== u && !o.fainted && o.block > 0) gainBlock(S, u, o.block, true); },
	blockShare: (S, ctx, f) => { const n = Math.floor((ctx.amount || 0) * (f.pct || 0.5)); if (n > 0) for (const o of alliesOf(S, ctx.u)) gainBlock(S, o, n, false); },
	passOn: (S, ctx, f) => { const u = ctx.u, inst = ctx.inst; if (!inst || ctx.passed) return; ctx.passed = true; inst.bonus = (inst.bonus || 0) + f.n; const to = pick(S, alliesOf(S, u)); ctx.sketched = true; putCard(S, to || u, inst, to ? 'hand' : 'discard'); },
	replayRandom: (S, ctx, f) => { const u = ctx.u, can = u[f.pile || 'draw'].filter((x) => { const c = CARD.get(x.id); return c && !x.replay && !c.unplayable && c.kind !== 'power'; }); if (can.length) can[ri(S, can.length)].replay = true; },
	dmgPerDebuffs: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) { const k = [...DEBUFF, ...STATUS, 'hex', 'exposed', 'confusion', 'bound', 'seeded', 'snare'].filter((c) => t.c[c] > 0).length; dealAttack(S, { ...ctx, targets: [t] }, f.n + k * (f.per || 1), {}, {}); } },
	hurtGrow: (S, ctx, f) => { const u = ctx.u, key = 'grow:' + baseId(ctx.card.id), n = f.n + (u.ctr[key] || 0); u.ctr[key] = (u.ctr[key] || 0) + (f.per || 0); for (const t of foesOf(S, u)) strike(S, { u, card: { type: 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, t, n, { fixed: true }); endCheck(S); },
	loseMaxHp: (S, ctx, f) => { const u = ctx.u; const n = Math.min(f.n, u.maxHp - 1); if (n <= 0) return; u.maxHp -= n; u.hp = Math.min(u.hp, u.maxHp); u.maxHpAdd = (u.maxHpAdd || 0) - n; say(S, `${u.name}'s max HP falls by ${n}.`); },
	rewardLess: (S, ctx, f) => { S.reward.debt = (S.reward.debt || 0) + f.n; },
	loseCond: (S, ctx, f) => { const u = ctx.u; if (u.c[f.cond] > 0) { u.c[f.cond] = Math.max(0, u.c[f.cond] - f.n); if (!u.c[f.cond]) delete u.c[f.cond]; } },
	dearer: (S, ctx, f) => { if (ctx.inst) ctx.inst.more = (ctx.inst.more || 0) + (f.n || 1); },
	// (spire 2, batch 5)
	doll: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) summon(S, t, f.n); },
	dollHeal: (S, ctx, f) => { const u = ctx.u; if (u.c.doll > 0) u.c.doll = Math.min(Math.max(u.dollMax || 0, u.c.doll), u.c.doll + f.n); },
	dollEnd: (S, ctx, f) => { const u = ctx.u; if (!(u.c.doll > 0)) return; const max = u.dollMax || u.c.doll; delete u.c.doll; u.dollMax = 0; S.dollsLost = (S.dollsLost || 0) + 1; say(S, `${u.name} gives its Doll up.`); if (f.blockMult) gainBlock(S, u, max * f.blockMult, true); },
	hex: (S, ctx, f) => { for (const t of f.to === 'random' ? [pick(S, foesOf(S, ctx.u))].filter(Boolean) : resolve(S, ctx, f.to, 'target')) { const n = f.n + (f.per ? f.per * Math.floor((t.c.hex || 0) / (f.each || 10)) : 0); if (addCond(S, ctx, t, 'hex', n) && enemies(ctx.u, t) && !ctx.fromTrigger) fire(S, ctx.u, 'debuff', { src: t, cond: 'hex' }); } },
	hexDealt: (S, ctx) => { if (ctx.dealt > 0 && ctx.target && !ctx.target.fainted) addCond(S, { u: ctx.u }, ctx.target, 'hex', ctx.dealt); },
	hexReap: (S, ctx) => { for (const t of foesOf(S, ctx.u)) if (t.c.hex > 0 && t.hp <= t.c.hex) { say(S, `The Hex takes ${t.name}.`); t.hp = 0; checkFaint(S, t, ctx.u); if (t.fainted) hexTook(S, t); } },
	upgradePile: (S, ctx, f) => { const u = ctx.u; for (let i = 0; i < (f.n || 1); i++) { const can = u[f.pile || 'discard'].filter((x) => { const c = CARD.get(x.id); return c && !c.up && CARD.has(upKey(c.id)); }); if (!can.length) break; const x = can[ri(S, can.length)]; x.id = upKey(x.id); } },
	dmgPerId: (S, ctx, f) => { dealAttack(S, ctx, f.n + (f.per || 1) * ctx.u[f.pile || 'exhaust'].filter((x) => baseId(x.id) === f.id).length, {}, {}); },
	dmgGrow: (S, ctx, f) => { const u = ctx.u, key = baseId(ctx.card.id); u.grown = u.grown || {}; dealAttack(S, ctx, f.n + (u.grown[key] || 0), {}, {}); if (!ctx.replayed) u.grown[key] = (u.grown[key] || 0) + f.per; },
	spreadConds: (S, ctx) => { const t = ctx.target; if (!t) return; for (const o of foesOf(S, ctx.u)) if (o !== t) for (const k of [...DEBUFF, 'poison', 'burn', 'hex', 'exposed']) if (t.c[k] > 0) addCond(S, { u: ctx.u }, o, k, t.c[k]); },
	playExhausted: (S, ctx) => { const u = ctx.u; for (const x of u.exhaust.slice()) { const c = CARD.get(x.id); if (!c || c.unplayable || !(c.ethereal || x.eth) || (ctx.inst && x.k === ctx.inst.k) || (S.phase !== 'player' && S.phase !== 'enemy') || u.fainted) continue; if (takeOut(u, x)) playCard(S, u, x, pick(S, foesOf(S, u)), null, { noAsk: true }); } },
	temper: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'self')) temper(S, t, f.n); },
	temperPerHit: (S, ctx, f) => { const k = ctx.target ? ((ctx.u.t.hitsOn || {})[ctx.target.uid] || 0) : 0; temper(S, ctx.u, f.n + f.per * Math.max(0, k - (f.own || 0))); },
	fetchBlade: (S, ctx) => { const u = ctx.u, b = bladeOf(u); if (b && !u.hand.includes(b) && takeOut(u, b)) putCard(S, u, b, 'hand'); },
	dmgBonus: (S, ctx, f) => {
		const u = ctx.u, blade = ctx.card && baseId(ctx.card.id) === BLADE;
		let n = f.n + ((ctx.inst && ctx.inst.bonus) || 0);
		if (blade && ctx.target && ctx.target.c.conquered > 0 && ctx.targets.length === 1) n *= 2;
		dealAttack(S, ctx, n, {}, {});
		if (blade && !ctx.replayed) for (const p of mods(S, u, 'bladeBlock')) gainBlock(S, u, p.n || 0, true);
	},
	bonusSelf: (S, ctx, f) => { if (ctx.inst) ctx.inst.bonus = (ctx.inst.bonus || 0) + f.n; },
	hurtPerAmount: (S, ctx, f) => { const n = (ctx.amount || 0) * (f.per || 1); if (n > 0) for (const t of foesOf(S, ctx.u)) strike(S, { u: ctx.u, card: { type: f.type || 'Normal', kind: 'trigger', cat: 'Special', tags: [] } }, t, n, { fixed: true }); },
	blockPerAmount: (S, ctx, f) => { const n = (ctx.amount || 0) * (f.per || 1); if (n > 0) gainBlock(S, ctx.u, n, false); },
	drawNextTeam: (S, ctx, f) => { for (const t of standing(S, ctx.u.side)) t.nextDraw += f.n; },
	keepHand: (S, ctx) => { for (const x of ctx.u.hand) x.keep = true; },
	fillHand: (S, ctx, f) => { const u = ctx.u; while (u.hand.length < MAX_HAND && CARD.has(f.id)) u.hand.push({ k: ++S.k, id: f.id }); },
	dmgPerDeck: (S, ctx, f) => { const u = ctx.u, k = [...u.hand, ...u.draw, ...u.discard].filter((x) => !(ctx.inst && x.k === ctx.inst.k) && Number((CARD.get(x.id) || {}).cost) >= (f.minCost || 0)).length; dealAttack(S, ctx, f.n + k * (f.per || 1), {}, {}); },
	dmgXHits: (S, ctx, f) => { const x = ctx.x || 0, k = x >= (f.doubleAt || 99) ? x * 2 : x; if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	// ---- spire 2, batch 3
	surgeTurn: (S, ctx, f) => { const u = ctx.u, n = f.perUnique ? new Set((u.charges || []).map((ch) => ch.t)).size * (f.n || 1) : f.n; if (!n) return; u.c.surge = (u.c.surge || 0) + n; u.c.surgeTemp = (u.c.surgeTemp || 0) + n; },
	zeroSelf: (S, ctx) => { if (ctx.inst) ctx.inst.zero = true; },
	teamEnergy: (S, ctx, f) => { for (const t of standing(S, ctx.u.side)) t.energy += f.n; },
	blockPerUnique: (S, ctx, f) => { const n = new Set((ctx.u.charges || []).map((ch) => ch.t)).size * (f.n || 1); if (n > 0) gainBlock(S, ctx.u, n, false); },
	pulseType: (S, ctx, f) => { const u = ctx.u, t = ctx.target; for (let k = 0; k < (f.times || 1); k++) for (const ch of (u.charges || []).slice()) if (ch.t === f.type && t && !t.fainted) strike(S, { u, card: { type: f.type, kind: 'trigger', cat: 'Special', tags: [] } }, t, (t.c.tracked > 0 ? 1.5 : 1) * (CHARGE[f.type].passive + surge(u)) | 0, { fixed: true }); },
	evokeRight: (S, ctx, f) => { const u = ctx.u, ch = u.charges.pop(); if (!ch) return; for (let i = 0; i < (f.times || 1); i++) evokeCharge(S, u, ch); },
	channelCtr: (S, ctx, f) => { const u = ctx.u, n = u.ctr['ch' + f.type] || 0; for (let i = 0; i < n; i++) channel(S, u, f.type); },
	purgeStatus: (S, ctx, f) => { const u = ctx.u; let n = 0; for (const p of ['hand', 'draw', 'discard']) for (const x of u[p].slice()) if ((CARD.get(x.id) || {}).kind === 'status' && takeOut(u, x)) { exhaustInst(S, u, x); n++; } for (let i = 0; i < n; i++) { const t = pick(S, foesOf(S, u)); if (!t) return; dealAttack(S, { ...ctx, targets: [t], hitDone: null }, f.n, {}, {}); } },
	dmgPerSpent: (S, ctx, f) => { const k = Math.max(0, ctx.u.t.spent || 0); if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	mimic: (S, ctx, f) => { const t = ctx.ally; if (!t || t === ctx.u) return; t.c.mimic = (t.c.mimic || 0) + (f.n || 1); t.mimicBy = ctx.u.uid; },
	// ---- spire 2, batch 2
	dmgAllRepeat: (S, ctx, f) => { for (let i = 0; i < 12; i++) { const n0 = foesOf(S, ctx.u).length; if (!n0) return; ctx.targets = foesOf(S, ctx.u); dealAttack(S, ctx, f.n, {}, {}); if (foesOf(S, ctx.u).length >= n0 || (S.phase !== 'player' && S.phase !== 'enemy')) return; } },
	dmgPlusTurn: (S, ctx, f) => { dealAttack(S, ctx, f.n + (ctx.u.t[f.t] || 0) * (f.per || 1), {}, {}); },
	dmgMinusHand: (S, ctx, f) => { const others = ctx.u.hand.filter((x) => !(ctx.inst && x.k === ctx.inst.k)).length; dealAttack(S, ctx, Math.max(0, f.n - others * (f.per || 1)), {}, {}); },
	blockPerFoeCond: (S, ctx, f) => { const n = foesOf(S, ctx.u).reduce((a, o) => a + Math.max(0, o.c[f.cond] || 0), 0); if (n > 0) gainBlock(S, ctx.u, n, true); },
	cheapenSelf: (S, ctx, f) => { if (ctx.inst) ctx.inst.less = (ctx.inst.less || 0) + (f.n || 1); },
	flank: (S, ctx) => { const t = ctx.target; if (!t || !enemies(ctx.u, t)) return; t.c.flanked = 1; t.flankBy = ctx.u.uid; },
	playFromExhaust: (S, ctx, f) => { const u = ctx.u, t = ctx.target; for (const x of u.exhaust.slice()) { if (baseId(x.id) !== f.id || (S.phase !== 'player' && S.phase !== 'enemy')) continue; const id = f.up && CARD.has(upKey(baseId(x.id))) ? upKey(baseId(x.id)) : x.id; playCard(S, u, { k: ++S.k, id }, t && !t.fainted ? t : pick(S, foesOf(S, u)), null, { noAsk: true, copy: true }); } },
	poisonNow: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'target')) if (t.c.poison > 0 && !t.fainted) { loseHp(S, t, t.c.poison, 'poison'); if (!t.fainted) { t.c.poison -= 1; if (t.c.poison <= 0) delete t.c.poison; } } },
	playDrawn: (S, ctx) => { const u = ctx.u, x = ctx.inst; if (!x || !u.hand.some((y) => y.k === x.k) || !takeOut(u, x)) return; playCard(S, u, x, pick(S, foesOf(S, u)), null, { noAsk: true }); },
	upgradeAll: (S, ctx) => { const u = ctx.u; for (const x of [...u.hand, ...u.draw, ...u.discard]) { const c = CARD.get(x.id); if (c && !c.up && CARD.has(upKey(c.id))) x.id = upKey(c.id); } },
	loseHpPerHand: (S, ctx) => { loseHp(S, ctx.u, ctx.u.hand.length, 'cost', ctx.u); },
	dmgGrowKill: (S, ctx, f) => { const u = ctx.u; u.grown = u.grown || {}; dealAttack(S, ctx, f.n + (u.grown[ctx.card.id] || 0) * f.per, {}, {}); if (ctx.targets.some((t) => t.fainted)) u.grown[ctx.card.id] = (u.grown[ctx.card.id] || 0) + 1; },
	bomb: (S, ctx, f) => { const u = ctx.u; u.bombs = [...(u.bombs || []), { t: f.turns, n: f.n }]; },
	// S5, batch 4: stances and kept cards
	dmgPerEnemy: (S, ctx, f) => { const k = foesOf(S, ctx.u).length; if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	markPop: (S, ctx) => { for (const o of foesOf(S, ctx.u)) if (o.c.mark > 0) loseHp(S, o, o.c.mark, 'attack', ctx.u); endCheck(S); },
	blockKept: (S, ctx, f) => { gainBlock(S, ctx.u, f.n + ((ctx.inst && ctx.inst.kept) || 0) * f.per, true); },
	dmgKept: (S, ctx, f) => { dealAttack(S, ctx, f.n + ((ctx.inst && ctx.inst.kept) || 0) * f.per, {}, {}); },
	dmgPlusCtr: (S, ctx, f) => { dealAttack(S, ctx, f.n + (ctx.u.ctr[f.ctr] || 0) * (f.per || 1), {}, {}); },
	blockDealt: (S, ctx) => { if (ctx.dealt > 0) gainBlock(S, ctx.u, ctx.dealt, false); },
	exhaustSelf: (S, ctx) => { const u = ctx.u; if (ctx.inst && takeOut(u, ctx.inst)) exhaustInst(S, u, ctx.inst); },
	energyRamp: (S, ctx) => { const u = ctx.u; u.ctr.ramp = (u.ctr.ramp || 0) + 1; u.energy += u.ctr.ramp; },
	judge: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) if (enemies(ctx.u, t) && t.hp <= f.n) { t.hp = 0; checkFaint(S, t, ctx.u, ctx.card); } },
	extraTurn: (S) => { S.extraTurn = true; },
	rewardMoney: (S, ctx, f) => { S.reward.bonus = (S.reward.bonus || 0) + f.n; },
	// S5, batch 3: charges
	dmgPerCharge: (S, ctx, f) => { const k = ctx.u.charges.length; if (k > 0) dealAttack(S, ctx, f.n, { hits: k }, {}); },
	drawPerCharge: (S, ctx) => { const u = ctx.u; if (u.side === 'you') drawCards(S, u, new Set(u.charges.map((ch) => ch.t)).size); },
	dmgPerChanneled: (S, ctx, f) => { const n = (ctx.u.ctr['ch' + f.type] || 0) * f.per; if (n > 0) dealAttack(S, ctx, n, {}, {}); },
	pulse: (S, ctx) => { const u = ctx.u, ch = u.charges[0]; if (!ch) return; if (ch.t === 'Electric') chargeHit(S, u, 'Electric', CHARGE.Electric.passive + surge(u)); else if (ch.t === 'Ice') gainBlock(S, u, CHARGE.Ice.passive + surge(u), false); else if (ch.t === 'Dark') ch.v += CHARGE.Dark.passive + surge(u); else if (ch.t === 'Psychic') u.energy += CHARGE.Psychic.passive; endCheck(S); },
	fission: (S, ctx) => { const u = ctx.u, n = u.charges.length; u.charges = []; u.energy += n; if (u.side === 'you') drawCards(S, u, n); },
	surgeAdd: (S, ctx, f) => { const u = ctx.u; u.c.surge = (u.c.surge || 0) + f.n; if (!u.c.surge) delete u.c.surge; },
	blockPerPile: (S, ctx, f) => { gainBlock(S, ctx.u, ctx.u[f.pile || 'discard'].length * (f.per || 1), true); },
	blockRamp: (S, ctx, f) => { gainBlock(S, ctx.u, Math.max(0, f.n + ((ctx.u.plays[ctx.card.id] || 1) - 1) * f.per), true); },
	blockGrow: (S, ctx, f) => { const u = ctx.u; u.grown = u.grown || {}; gainBlock(S, u, f.n + (u.grown[ctx.card.id] || 0) * f.per, true); u.grown[ctx.card.id] = (u.grown[ctx.card.id] || 0) + 1; },
	energyPerDraw: (S, ctx, f) => { ctx.u.energy += Math.floor(ctx.u.draw.length / f.per); },
	energyMult: (S, ctx, f) => { ctx.u.energy = Math.floor(ctx.u.energy * f.x); },
	energyChosen: (S, ctx) => { ctx.u.energy += ctx.chosenCost || 0; },
	drawKeep: (S, ctx, f) => { const u = ctx.u; if (u.side !== 'you') return; const had = new Set(u.hand.map((x) => x.k)); drawCards(S, u, f.n); for (const x of u.hand.filter((x) => !had.has(x.k))) { const c = CARD.get(x.id); if (c && costOf(S, u, x) > (f.maxCost || 0)) { takeOut(u, x); discardInst(S, u, x); } } },
	reshuffleAll: (S, ctx) => { const u = ctx.u; u.draw = shuffle(S, [...u.draw, ...u.hand, ...u.discard]); u.hand = []; u.discard = []; },
	slots: (S, ctx, f) => { const u = ctx.u; u.slots = Math.max(0, Math.min(10, u.slots + f.n)); while (u.charges.length > u.slots) u.charges.pop(); },
	stance: (S, ctx, f) => { for (const t of resolve(S, ctx, f.who, 'self')) setStance(S, t, f.to || null); },
	mantra: (S, ctx, f) => { const u = ctx.u; u.ctr.mantra = (u.ctr.mantra || 0) + f.n; u.c.mantra = (u.c.mantra || 0) + f.n; if (u.c.mantra >= MANTRA) { u.c.mantra -= MANTRA; if (!u.c.mantra) delete u.c.mantra; setStance(S, u, 'peak'); } },
	energy: (S, ctx, f) => { if (f.set != null) { ctx.u.energy = f.set; return; } for (const t of resolve(S, ctx, f.to, 'self')) { t.energy += f.n; if (f.n > 0 && ctx.card && ctx.card.kind !== 'trigger') { t.t.energyGained = (t.t.energyGained || 0) + f.n; fire(S, t, 'energyGain', { amount: f.n }); } } },   // (spire 2, batch 4: to a team-mate too; energy a card gives is heard)
	bank: (S, ctx, f) => { const u = ctx.u; u.c.nextEnergy = (u.c.nextEnergy || 0) + f.n; u.t.energyGained = (u.t.energyGained || 0) + f.n; fire(S, u, 'energyGain', { amount: f.n }); },
	copyCard: (S, ctx, f) => {
		const u = ctx.u, src = f.from === 'targetLast' ? (ctx.target && ctx.target.lastPlayed) : (ctx.trigCard && ctx.trigCard.id) || (S.lastCard && S.lastCard.id);
		if (!src || !CARD.has(src)) return;
		if (f.to === 'runDeck') {
			u.runDeckAdd = [...(u.runDeckAdd || []), src];
			if (f.replaceSelf && ctx.inst) { u.runDeckRemove = [...(u.runDeckRemove || []), ctx.inst.id]; ctx.sketched = true; }
			u.discard.push({ k: ++S.k, id: src });
		} else if (f.to === 'hand') { if (u.side === 'you' && u.hand.length < MAX_HAND) u.hand.push({ k: ++S.k, id: src, exhaustOnce: true }); }
		else playCard(S, u, { k: ++S.k, id: src }, pick(S, foesOf(S, u)), null, { copy: true });
	},
	copyEnemyCards: (S, ctx, f) => { const t = ctx.target; if (!t || u_side(ctx) !== 'you') return; const pool = [...t.draw, ...t.discard, ...t.hand]; for (let i = 0; i < f.n && pool.length; i++) { const x = pool.splice(ri(S, pool.length), 1)[0]; if (ctx.u.hand.length < MAX_HAND) ctx.u.hand.push({ k: ++S.k, id: x.id, exhaustOnce: true }); } },
	enemyCard: (S, ctx) => { const t = ctx.target; if (!t || !t.lastPlayed) return; for (const p of ['draw', 'discard', 'hand']) { const i = t[p].findIndex((x) => x.id === t.lastPlayed); if (i >= 0) { t.exhaust.push(...t[p].splice(i, 1)); return; } } },
	playCard: (S, ctx, f) => {
		const u = ctx.u;
		let id = null;
		if (f.from === 'anyMove') id = pick(S, MOVE_CARDS.filter((c) => !['metronome', 'struggle', 'assist', 'copycat', 'mirrormove', 'sleeptalk', 'mefirst'].includes(c.id) && !hasOp(c, 'playCard')).map((c) => c.id));
		else if (f.from === 'team') { const pool = alliesOf(S, u).flatMap((a) => [...a.draw, ...a.discard, ...a.hand]); id = (pick(S, pool.length ? pool : [...u.draw, ...u.discard]) || {}).id; }
		else if (f.from === 'hand') id = (pick(S, u.hand.filter((x) => CARD.get(x.id) && !hasOp(CARD.get(x.id), 'playCard'))) || {}).id;
		else if (f.from === 'last') id = S.lastCard && S.lastCard.id;
		else if (f.from === 'yourLast') id = u.lastPlayed;
		else if (f.from === 'targetLast') id = ctx.target && ctx.target.lastPlayed;
		else if (f.from === 'targetIntent') id = ctx.target && ctx.target.intent && ctx.target.intent.id;
		if (!id || !CARD.has(id) || hasOp(CARD.get(id), 'playCard')) return;
		const by = f.by === 'ally' ? ctx.ally || u : u;
		const c = CARD.get(id);
		const tgt = c.target === 'enemy' ? (ctx.target && enemies(by, ctx.target) ? ctx.target : pick(S, foesOf(S, by))) : null;
		const save = by.c.empower; if (f.mult) by.c.empower = (by.c.empower || 0) + 1;
		playCard(S, by, { k: ++S.k, id }, tgt, null, { copy: true });
		if (f.mult) { if (save) by.c.empower = save; }
	},
	returnExhausted: (S, ctx, f) => { const t = f.to === 'ally' ? resolve(S, ctx, 'ally')[0] : ctx.u; if (!t) return; if (f.all) { t.discard.push(...t.exhaust); t.exhaust = []; } else { const x = t.exhaust.pop(); if (x) (t.side === 'you' && t.hand.length < MAX_HAND ? t.hand : t.discard).push(x); } },
	disable: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'target')) if (t.lastPlayed) { t.c.disable = f.turns || 3; t.c.disabledId = t.lastPlayed; } },
	// the field
	weather: (S, ctx, f) => { S.field.weather = setField(S, ctx, 'weather', { w: f.w }, f.turns); for (const o of S.units) fire(S, o, 'weather', {}); },
	terrain: (S, ctx, f) => { S.field.terrain = setField(S, ctx, 'terrain', { t: f.t }, f.turns); for (const o of S.units) fire(S, o, 'terrain', {}); },
	field: (S, ctx, f) => { S.field.rooms[f.f] = f.turns || 5; if (f.f === 'gravity') for (const o of S.units) delete o.c.lifted; },
	screen: (S, ctx, f) => { S.field.screens[ctx.u.side][f.s] = (f.turns || 3) + mods(S, ctx.u, 'fieldTurns').reduce((a, p) => a + p.n, 0); },
	clearScreens: (S) => { S.field.screens = { you: {}, foe: {} }; },
	hazard: (S, ctx, f) => {
		const side = ctx.u.side === 'you' ? 'foe' : 'you', hz = S.field.hazards[side];
		const max = { spikes: 3, toxicspikes: 2, stealthrock: 1, stickyweb: 1 }[f.h] || 1;
		if ((hz[f.h] || 0) >= max) return;
		hz[f.h] = (hz[f.h] || 0) + 1;
		// (everyone is already in the fight: the hazards that greet an arrival land at once)
		for (const t of standing(S, side)) {
			if (f.h === 'toxicspikes' && !t.types.includes('Flying')) addCond(S, ctx, t, hz.toxicspikes >= 2 ? 'toxic' : 'poison', hz.toxicspikes >= 2 ? 1 : 3);
			if (f.h === 'stickyweb' && !t.types.includes('Flying')) addCond(S, ctx, t, 'frail', 2);
		}
	},
	clearHazards: (S) => { S.field.hazards = { you: {}, foe: {} }; },
	swapHazards: (S) => { const h = S.field.hazards; S.field.hazards = { you: h.foe, foe: h.you }; },
	// types, abilities, forms
	setType: (S, ctx, f) => {
		const u = ctx.u;
		let t = f.type;
		if (t === 'firstCard') t = u.hand[0] && CARD.get(u.hand[0].id).type;
		else if (t === 'copy') t = ctx.target && ctx.target !== u ? ctx.target.types.slice() : null;
		else if (t === 'random') t = pick(S, Object.keys(CHART));
		else if (t === 'weather') { const w = field(S); t = w ? { sun: 'Fire', rain: 'Water', hail: 'Ice', sand: 'Rock' }[w.w] : 'Normal'; }
		else if (t === 'terrain') t = S.field.terrain ? { electric: 'Electric', grassy: 'Grass', misty: 'Fairy', psychic: 'Psychic' }[S.field.terrain.t] : null;
		else if (t === 'hit') t = ctx.type || null;
		else if (t === 'card') t = ctx.trigCard ? ctx.trigCard.type : null;
		else if (t === 'plate') t = (u.item && u.item.type) || (f.else === 'choose' && u.hand[0] ? CARD.get(u.hand[0].id).type : null);
		else if (t === 'resist') t = null;
		if (!t) return;
		const ts = arr(t);
		u.types = f.add ? [...new Set([...u.types, ...ts])] : ts;
	},
	addType: (S, ctx, f) => { for (const t of resolve(S, ctx, 'target')) if (!t.types.includes(f.type)) t.types = [...t.types, f.type]; },
	ability: (S, ctx, f) => {
		const u = ctx.u, t = f.from === 'fainted' ? ctx.fainted : ctx.target;
		const id = f.ability || f.id;
		switch (f.act) {
			case 'set': for (const x of resolve(S, ctx, f.to, 'target')) giveAbility(x, id, true); break;
			case 'give': if (t && t !== u) giveAbility(t, u.ab[0], true); break;
			case 'copy': if (t && t !== u && t.ab[0]) giveAbility(u, t.ab[0]); break;
			case 'gain': if (t && t.ab[0]) giveAbility(u, t.ab[0]); break;
			case 'swap': if (t && t !== u && u.ab[0] && t.ab[0]) { const a = u.ab[0], b = t.ab[0]; u.ab[0] = b; t.ab[0] = a; } break;
			case 'suppress': for (const x of resolve(S, ctx, f.to, 'target')) x.ab = []; break;
			default: if (t && t.ab[0]) giveAbility(u, t.ab[0]);
		}
	},
	form: (S, ctx, f) => { ctx.u.form = f.f; },
	transform: (S, ctx) => { const t = foesOf(S, ctx.u)[0]; if (!t) return; ctx.u.types = t.types.slice(); if (t.intent && ctx.u.side === 'you') ctx.u.hand.push({ k: ++S.k, id: t.intent.id, exhaustOnce: true }); },
	random: (S, ctx, f) => {
		const rolls = f.rolls || [];
		const total = rolls.reduce((a, r) => a + (r.w || 1), 0);
		let x = rnd(S) * total;
		for (const r of rolls) { x -= r.w || 1; if (x < 0) { const fx = r.fx && r.fx.length ? r.fx : Array.isArray(r) ? r : Object.keys(r).filter((k) => /^\d+$/.test(k)).map((k) => r[k]); run(S, ctx, fx); return; } }
	},
	// escape, sending away
	flee: (S, ctx, f) => {
		const u = ctx.u;
		if (u.side === 'foe') { if (!isBossy(u) && !hasMod(S, ctx.targets[0] || u, 'trap')) { u.gone = true; u.intent = null; S.reward.blownAway = (S.reward.blownAway || 0) + 1; endCheck(S); } return; }
		if (S.kind !== 'normal' || trappedYou(S, u)) return;
		if (hasMod(S, u, 'canFlee') && u.once.ranAway) return;
		if (f.optional) { S.offer = { kind: 'flee', uid: u.uid, round: S.round }; return; }
		if (hasMod(S, u, 'canFlee')) u.once.ranAway = 1;
		S.phase = 'fled'; S.reward.none = true;
	},
	blowAway: (S, ctx) => {
		for (const t of resolve(S, ctx, 'target')) {
			if (!enemies(ctx.u, t) || isBossy(t) || hasMod(S, t, 'noBlowAway')) continue;
			if (t.side === 'you' && standing(S, 'you').length <= 1) continue;
			t.gone = true; t.intent = null;
			if (t.side === 'foe') S.reward.blownAway = (S.reward.blownAway || 0) + 1;
		}
		endCheck(S);
	},
	swapIntents: (S, ctx) => { const u = ctx.u, al = ctx.ally; if (!al || al === u) return; for (const o of standing(S, 'foe')) if (o.intent) { if (o.intent.tgt === u.uid) o.intent.tgt = al.uid; else if (o.intent.tgt === al.uid) o.intent.tgt = u.uid; } },
	// rewards
	rewardMult: (S, ctx, f) => { S.reward.mult *= f.x; },
	rewardChoices: (S, ctx, f) => { S.reward.choices += f.n; },
	// items
	stealItem: (S, ctx, f) => { const u = ctx.u; const t = f.to === 'source' ? ctx.src : ctx.target; if (!t || u.item || !t.item || u.c.embargo > 0 || !canLoseItem(S, t, hasMod(S, u, 'ignoreAbilities'))) return; u.item = t.item; t.item = null; t.lostItem = true; if (u.side === 'you') u.item.stolen = true; },
	swapItem: (S, ctx) => { const u = ctx.u, t = ctx.target; if (!t || t === u || (!u.item && !t.item)) return; if ((t.item && !canLoseItem(S, t)) || (u.item && !canLoseItem(S, u))) return; [u.item, t.item] = [t.item, u.item]; if (!u.item) u.lostItem = true; if (!t.item) t.lostItem = true; },
	removeItem: (S, ctx, f) => { for (const t of resolve(S, ctx, f.to, 'target')) if (t.item && canLoseItem(S, t, hasMod(S, ctx.u, 'ignoreAbilities'))) { t.knocked = t.item; t.item = null; t.lostItem = true; } },
	giveItem: (S, ctx, f) => { const u = ctx.u, t = resolve(S, ctx, f.to, 'target')[0]; if (!t || t === u || !u.item || t.item || t.c.embargo > 0) return; t.item = u.item; u.item = null; u.lostItem = true; },
	useItem: (S, ctx, f) => { const who = f.who === 'all' ? S.units.filter((x) => !x.fainted && !x.gone) : [ctx.u]; for (const t of who) if (t.item && (!f.item || (f.item === 'berry' && t.item.berry))) useItem(S, t); },
	spendItem: (S, ctx) => { const u = ctx.u; if (!u.item) return; ctx.berryType = u.item.type; u.usedItem = u.item; u.item = null; u.lostItem = true; },
	flingItem: (S, ctx, f) => { const u = ctx.u; if (!u.item || itemsOff(S, u)) return; const it = u.item; u.item = null; u.usedItem = it; u.lostItem = true; dealAttack(S, ctx, it.heavy ? f.heavy : f.n); if (it.fx && ctx.target) run(S, { u: ctx.target, targets: [ctx.target], card: null }, it.fx); },
	restoreItem: (S, ctx, f) => { const u = ctx.u; if (u.item || !u.usedItem || (f.only === 'berry' && !u.usedItem.berry)) return; if (f.only === 'berry' && !weatherIs(S, 'sun') && ctx.card && ctx.card.kind === 'trigger' && u.turns % 2) return; u.item = u.usedItem; u.usedItem = null; },
	findItem: (S, ctx) => { const u = ctx.u; if (u.item) return; const used = S.units.map((x) => x.usedItem).find(Boolean); u.item = used ? { ...used } : { id: 'oranberry', name: 'Oran Berry', berry: true, when: 'half', fx: [{ op: 'heal', pct: 0.15 }] }; },
	repeatItem: (S, ctx) => { const it = ctx.item; if (!it || !it.fx) return; ctx.u.delayed.push({ due: ctx.u.turns + 1, id: 'struggle', fx: it.fx, tgt: [ctx.u.uid] }); },
};
const u_side = (ctx) => ctx.u.side;
/** The extra damage an op adds to its card's own hit (Low Kick, Punishment, Gyro Ball, Trump Card), for target t. */
const BONUS = {
	dmgPerBigTarget: (S, ctx, f, t) => Math.max(0, Math.floor((t.maxHp * weight(S, t) - 40) / 10)) * f.n,
	dmgPerCond: (S, ctx, f, t) => { const on = f.on === 'target' ? t : ctx.u; const k = arr(f.cond).reduce((a, c) => a + Math.max(0, on.c[c] || 0), 0); return Math.min(f.max || 999, k * f.n); },
	rampPerUse: (S, ctx, f) => Math.min(f.max || 999, ((ctx.u.plays[ctx.card.id] || 1) - 1) * f.n),
};
const weight = (S, u) => mods(S, u, 'weightMult').reduce((m, p) => m * p.x, 1);

/** Every passive mod the engine reads (pokespire_combat_test checks each one the cards use is here). */
export const MODS = new Set(['freeNth', 'hexWeak', 'upPlusFirst', 'helperDouble', 'basicEthereal', 'hexHeal', 'upPlus', 'hpLossCap', 'upgradePlayed', 'keepBlockUpTo', 'drawEnergy', 'guardPlus', 'firstTop', 'dollPlus', 'dollEcho', 'reaper', 'drawToll', 'firstAttackMult', 'absorb', 'berryAt', 'berryMult', 'blockDmgMult', 'blockMult', 'blockPriority', 'canFlee', 'choiceLock', 'condHalve',
	'condMult', 'convertType', 'costMinus', 'costMod', 'countsAsAsleep', 'crit', 'dmgMult', 'drawAttacks', 'drawMod', 'extra', 'fieldTurns',
	'foeMill', 'foeNoBerries', 'foresee', 'ignore', 'ignoreAbilities', 'ignoreBlock', 'ignoreBurnWeak', 'ignoreImmune', 'ignoreStats', 'immune',
	'invertAura', 'invertStats', 'maxHits', 'mirrorGains', 'negateDebuff', 'noBlowAway', 'noCond', 'noContact', 'noDrawLoss', 'noHazard',
	'noItems', 'noRecoil', 'noRedirect', 'noRestrict', 'noSecondary', 'noSteal', 'noWeather', 'noWeatherDamage', 'onlyAttackDamage',
	'onlySuperEffective', 'oozeDrain', 'pierce', 'reflectDebuffs', 'reflectSkills', 'retain', 'statusHeals', 'suppressAbilities', 'surviveHit',
	'takenMinus', 'takenMult', 'trap', 'untargetable', 'untrappable', 'weightMult']);

// ---------------------------------------------------------------- what a page shows
/** The state as a page shows it: each Pokemon (HP, Block, conditions, item), your hands with costs, the enemies' intents. */
export function view(S) {
	const blind = S.units.some((u) => u.side === 'you' && !u.fainted && !u.gone && hasMod(S, u, 'hideIntents'));   // (S6: a key item that hides what the enemies intend)
	const unit = (u) => ({
		uid: u.uid, side: u.side, name: u.name, species: u.species, types: u.types, hp: u.hp, maxHp: u.maxHp, block: u.block,
		conds: Object.fromEntries(Object.entries(u.c).filter(([k, v]) => typeof v === 'number' && v !== 0 && !k.endsWith('Id'))),
		...(u.c.doll > 0 ? { dollMax: Math.max(u.dollMax || 0, u.c.doll) } : {}),
		...(u.side === 'you' && u.every && Object.keys(u.every).length ? { every: { ...u.every } } : {}),   // (polish 2, stage 3: how far each "every Nth" has counted)   // (polish 2, stage 2: the Doll's bar)
		item: u.item && u.item.name, fainted: u.fainted, gone: u.gone, energy: u.energy, ability: u.ab[0] || null,
		draw: u.draw.length, discard: u.discard.length, exhaust: u.exhaust.length,
		charges: (u.charges || []).map((ch) => ({ t: ch.t, v: ch.v })), slots: u.slots == null ? SLOTS : u.slots, stance: u.stance || null,
		hand: u.side === 'you' ? u.hand.map((x, h) => ({ h, id: x.id, k: x.k, cost: costOf(S, u, x), ...(CARD.get(x.id) && CARD.get(x.id).cost === 'X' && x.cc == null ? { x: true } : {}), ...(x.eth || x.ret || x.replay ? { marks: [x.eth && 'Ethereal', x.ret && 'Retain', x.replay && 'Played twice'].filter(Boolean) } : {}), ...(x.bonus ? { bonus: x.bonus } : {}), ...(x.more ? { more: x.more } : {}),   /* (polish 2, stage 2: what the page draws on the card; the view only) */ why: S.phase !== 'player' ? 'not your turn' : S.pending ? 'pick a card first' : cantPlay(S, u, x) })) : undefined,
		...(u.side === 'you' && hasMod(S, u, 'seeDraw') ? { next: u.draw.slice(0, 3).map((x) => x.id) } : {}),   // (S6: a key item that shows what is drawn next)
		intent: u.intent ? (blind ? { id: null, was: u.intent.id, name: '???', kind: 'hidden', target: null, hidden: true, asleep: u.intent.asleep || u.c.sleep > 0, frozen: u.c.freeze > 0 } : intentView(S, u)) : null,
	});
	return { phase: S.phase, round: S.round, kind: S.kind, field: S.field, units: S.units.map(unit), offer: S.offer, reward: S.reward, log: S.log.slice(-8), pending: pendingView(S) };
}
/** S4: what a waiting card asks of the player: { u, title, cards: [{ k, id, picked }], need, upTo }. */
function pendingView(S) {
	const P = S.pending; if (!P) return null;
	const u = byUid(S, P.u), all = u ? [...u.hand, ...u.draw, ...u.discard, ...u.exhaust] : [];
	const cards = P.kind === 'discover' ? P.offers.map((id, k) => ({ k, id, picked: false })) : P.cands.map((k) => ({ k, id: (all.find((x) => x.k === k) || { id: null }).id, picked: P.picked.includes(k) }));
	return { u: P.u, kind: P.kind, title: P.title, cards, need: P.need, upTo: !!P.upTo, card: P.card };
}
function intentView(S, u) {
	const it = u.intent, c = CARD.get(it.id);
	const t = it.tgt ? byUid(S, it.tgt) : null;
	const out = { id: c.id, name: c.name, kind: c.kind, target: it.tgt, asleep: it.asleep || u.c.sleep > 0, frozen: u.c.freeze > 0 };
	const d = fxOf(c, 'dmg')[0];
	if (d && c.kind === 'attack') {
		const tg = c.target === 'allEnemies' ? standing(S, 'you') : [t].filter(Boolean);
		out.dmg = tg.map((x) => ({ uid: x.uid, n: calcHit(S, u, x, c, d.n, { preview: true }).dmg, hits: d.hits || 1 }));
	}
	return out;
}
