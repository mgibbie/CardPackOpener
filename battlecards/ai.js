// ai.js — opponent for Magepunk Battlecards. Greedy but reasonable:
// coin when it unlocks a play, plays on-curve, removal at the biggest threat,
// trades favorably, honors taunt, otherwise goes face. Plays any seat in a
// free-for-all: harmful effects aim at the biggest threat across every
// opponent, face damage goes at the lowest-life hero.
import * as E from './engine.js';

function threatScore(c) {
	return c.attack * 2 + E.hp(c);
}

// How much a hand card is worth KEEPING when discarding down to hand size (end-of-turn
// cleanup). Higher = keep. Unlike a Loot discard (where you dump your priciest, least-
// castable card), a cleanup should shed the least valuable chaff and keep your bombs —
// value ≈ cost (impact proxy) plus a stat/keyword bonus so a strong cheap card outranks
// a weak pricier one. Exported so game.js's between-turn resolver uses the same logic.
const KEEP_KEYWORDS = ['taunt', 'divine_shield', 'lifesteal', 'deathrattle', 'rush', 'charge', 'windfury', 'poisonous', 'venomous'];
export function handKeepValue(c) {
	let v = (c.cost || 0) * 3;
	if (c.type === 'creature') v += (c.attack || 0) + (c.maxHealth || c.health || 0);
	for (const k of (c.keywords || [])) if (KEEP_KEYWORDS.includes(k)) v += 2;
	return v;
}
// the `count` cheapest-to-keep card uids in a player's hand — what to discard on cleanup
export function cleanupDiscardUids(p, count) {
	return [...p.hand].sort((a, b) => handKeepValue(a) - handKeepValue(b)).slice(0, count).map(c => c.uid);
}

function creatureOf(state, t) {
	return state.players[t.player].board.find(c => c.uid === t.uid);
}

// lowest-life enemy hero target among the given hero targets
function weakestHero(state, heroTs) {
	return [...heroTs].sort((a, b) => state.players[a.player].life - state.players[b.player].life)[0] || null;
}

// Opening-hand mulligan: toss the clunky top of the curve (cost >= 5), and if
// the hand STILL has no early game (nothing at 2 or less), toss the 4-drops too
// and dig. The Coin is never tossed (E.mulligan skips it anyway).
export function mulliganTossUids(hand) {
	const real = hand.filter(c => c.id !== 'coin');
	const toss = new Set(real.filter(c => (c.cost || 0) >= 5).map(c => c.uid));
	const early = real.some(c => (c.cost || 0) <= 2 && !toss.has(c.uid));
	if (!early) for (const c of real) if ((c.cost || 0) >= 4) toss.add(c.uid);
	return [...toss];
}

// Attack order: if any defender is sitting on face-down secrets/traps, send the
// cheapest body in FIRST so whatever springs eats the probe, not the bomb.
export function attackProbeOrder(state, pi, attackers) {
	const trapped = state.players.some((q, qi) => qi !== pi && !q.eliminated
		&& (((q.secrets || []).length) || ((q.traps || []).length)));
	return trapped ? [...attackers].sort((a, b) => threatScore(a) - threatScore(b)) : attackers;
}

// Score a target from an ALREADY-KNOWN legal list (land/artifact taps, whose
// effect types — boost etc. — aren't in the spell-target table pickTarget
// leans on): helpful effects at our biggest body, harmful at their biggest.
export function pickFromLegal(state, pi, effects, legal) {
	const first = (effects || []).find(e => CHOSEN_TYPES.has(e.type));
	if (!first) return null;
	const mine = legal.filter(t => t.type === 'creature' && t.player === pi);
	const theirs = legal.filter(t => t.type === 'creature' && t.player !== pi);
	if (FRIENDLY_TYPES.has(first.type)) {
		return [...mine].sort((a, b) => creatureOf(state, b).attack - creatureOf(state, a).attack)[0] || null;
	}
	if (HOSTILE_TYPES.has(first.type)) {
		return [...theirs].sort((a, b) => threatScore(creatureOf(state, b)) - threatScore(creatureOf(state, a)))[0] || null;
	}
	return null;
}

export function pickTarget(state, pi, card) {
	const spec = E.targetSpec(state, pi, card);
	if (!spec) return null;
	const legal = E.legalTargets(state, pi, spec);
	if (!legal.length) return null;
	const enemyCreatures = legal.filter(t => t.type === 'creature' && t.player !== pi);
	const myCreatures = legal.filter(t => t.type === 'creature' && t.player === pi);
	const enemyHeroes = legal.filter(t => t.type === 'hero' && t.player !== pi);
	const byThreat = ts => [...ts].sort((a, b) => threatScore(creatureOf(state, b)) - threatScore(creatureOf(state, a)));

	// Two-target fight ("a friendly creature fights an enemy creature"): the
	// handler reads BOTH the chosen fighter and target.fightTarget. The human UI
	// collects the second pick in a follow-up step; the AI has to fuse them here,
	// or the fight half silently does nothing.
	if (card.fight) {
		// the first pick follows the card's own spec — usually your creature, but
		// "choose two enemy creatures" (Fight Over Me) starts on their side
		const fighter = byThreat(legal.filter(t => t.type === 'creature'))[0];
		if (!fighter) return null;
		const fighterC = creatureOf(state, fighter);
		const foes = state.players
			.flatMap((p, idx) => idx === pi ? [] : p.board.map(c => ({ c, idx })))
			.filter(({ c }) => c.type === 'creature' && !E.isDead(c) && c.uid !== fighter.uid);
		if (!foes.length) return null;
		// prefer a kill our fighter survives, then a kill, then the biggest threat
		const power = fighterC ? fighterC.attack : 0;
		const kills = foes.filter(({ c }) => E.hp(c) <= power && !c.shield);
		const safeKills = kills.filter(({ c }) => !fighterC || c.attack < E.hp(fighterC));
		const pool = safeKills.length ? safeKills : (kills.length ? kills : foes);
		const foe = pool.sort((a, b) => threatScore(b.c) - threatScore(a.c))[0];
		return { ...fighter, fightTarget: foe.c.uid, fightTargetPlayer: foe.idx };
	}

	switch (card.id) {
		case 'fireball': case 'lightning_bolt': case 'arcane_bolt': {
			const dmg = card.effects?.[0]?.value ?? 3;
			// lethal check on any enemy hero
			const lethal = enemyHeroes.find(t => state.players[t.player].life <= dmg);
			if (lethal) return lethal;
			// kill the biggest killable creature
			const killable = enemyCreatures.filter(t => E.hp(creatureOf(state, t)) <= dmg && !creatureOf(state, t).shield);
			if (killable.length) return byThreat(killable)[0];
			return weakestHero(state, enemyHeroes) || enemyCreatures[0] || legal[0];
		}
		case 'backstab': case 'contract_killer': case 'mark_target': case 'tumbleweed_tactician': {
			if (!enemyCreatures.length) return null;
			return byThreat(enemyCreatures)[0];
		}
		case 'fortify': {
			if (!myCreatures.length) return null;
			return [...myCreatures].sort((a, b) => creatureOf(state, b).attack - creatureOf(state, a).attack)[0];
		}
		default: {
			// generic effect-driven cards: aim helpful effects at ourselves,
			// harmful ones at the biggest enemy (combo line replaces base effects)
			const fxList = (card.combo && state.players[pi].cardsPlayedThisTurn >= 1) ? card.combo : card.effects;
			// (a chosen sacrifice, Ob Nixilis's Cruelty: give up the least of its own creatures)
			if (fxList?.some(e => e.type === 'sacrifice-friendly' && e.target)) return myCreatures.length ? [...myCreatures].sort((a, b) => threatScore(creatureOf(state, a)) - threatScore(creatureOf(state, b)))[0] : null;
			const first = fxList?.find(e => CHOSEN_TYPES.has(e.type));
			if (first?.type === 'set-hero-health') {
				// only worth it against a healthier enemy hero
				const t = enemyHeroes.find(t2 => state.players[t2.player].life > first.value);
				return t || null;
			}
			if (FRIENDLY_TYPES.has(first?.type)) {
				if (first.type === 'heal-full') {
					// most-damaged friendly creature, or nothing
					const hurt = myCreatures.filter(t => creatureOf(state, t).damage > 0);
					if (!hurt.length) return null;
					return [...hurt].sort((a, b) => creatureOf(state, b).damage - creatureOf(state, a).damage)[0];
				}
				if (!myCreatures.length) return null;
				if (first.type === 'attack-equals-health' || first.type === 'double-attack') {
					// biggest health-over-attack gap pays off most
					return [...myCreatures].sort((a, b) =>
						(E.hp(creatureOf(state, b)) - creatureOf(state, b).attack) - (E.hp(creatureOf(state, a)) - creatureOf(state, a).attack))[0];
				}
				return [...myCreatures].sort((a, b) => creatureOf(state, b).attack - creatureOf(state, a).attack)[0];
			}
			if (first?.type === 'heal') {
				const myHero = legal.find(t => t.type === 'hero' && t.player === pi);
				return myHero || myCreatures[0] || null;
			}
			if (HOSTILE_TYPES.has(first?.type)) {
				if (enemyCreatures.length) return byThreat(enemyCreatures)[0];
				if (['damage', 'destroy', 'damage-then', 'draw-damage', 'conditional'].includes(first.type)) {
					// (never its own side: with no enemy to hit, Gideon's Defeat killed Gideon's own Avenger, Heartless Act Lukka's own
					//  Batty Barker, 2026-11-23 reports. Nothing to aim at: no target, and a Choose One takes its other branch)
					return weakestHero(state, enemyHeroes) || legal.find(t => t.player !== pi) || null;
				}
				return null; // debuffs/steals are wasted without an enemy creature
			}
			// pure hero choices (e.g. "the enemy hero" with 3+ players)
			if (enemyHeroes.length && !enemyCreatures.length && !myCreatures.length) {
				return weakestHero(state, enemyHeroes);
			}
			return enemyCreatures[0] || legal[0];
		}
	}
}
// ---- self-preservation (bug:1793655195054 Zenos/Xande cast Night's Whisper at 2 HP;
// bug:1794010089247 Lotho cast Feed the Swarm "Take 2 damage" at 2 life) ----
// Walks the effects an action resolves NOW (not deathrattles/ongoings/onDraw) and adds
// up what it does to our own hero: damage to 'own-hero' / 'all-heroes' (Night's Whisper,
// Hellfire), 'self-damage'. Branches (conditional/luck/choices) count at their worst.
const DEFERRED_KEYS = new Set(['deathrattle', 'ongoing', 'ongoings', 'onDraw', 'departure', 'arrival', 'chaos', 'secret', 'overheal', 'aura', 'goal', 'reward', 'tapAbility', 'activated', 'adventure', 'emerge']);
const SELF_HERO_TARGETS = new Set(['own-hero', 'all-heroes', 'self-hero']);
const ENEMY_FACE_TARGETS = new Set(['enemy-hero', 'enemy-heroes', 'all-heroes', 'enemies']);
function lifeImpact(effects) {
	// returns { self, pierceSelf, faceBeforeSelf }: our hero's damage (armor-soaked / pierced)
	// and the face damage to every opponent that lands BEFORE the first self-hit
	let self = 0, pierceSelf = 0, face = 0, faceBeforeSelf = null;
	(function rec(v) {
		if (!v || typeof v !== 'object') return;
		if (Array.isArray(v)) { v.forEach(rec); return; }
		const n = typeof v.value === 'number' ? v.value : 0;
		if ((v.type === 'damage' || v.type === 'self-damage') && n > 0) {
			const hitsSelf = v.type === 'self-damage' || SELF_HERO_TARGETS.has(v.target);
			if (v.type === 'damage' && ENEMY_FACE_TARGETS.has(v.target)) face += n;
			if (hitsSelf) {
				if (faceBeforeSelf == null) faceBeforeSelf = v.target === 'all-heroes' ? face - n : face; // a mutual hit is not a win
				if (v.pierce) pierceSelf += n; else self += n;
			}
		}
		for (const k in v) if (!DEFERRED_KEYS.has(k) && typeof v[k] === 'object') rec(v[k]);
	})(effects);
	return { self, pierceSelf, faceBeforeSelf: faceBeforeSelf ?? face };
}
// true when resolving `effects` would kill (or eliminate) our own hero — unless the same
// effects take every opponent's face to 0 first (a genuine winning trade)
export function selfLethal(state, pi, effects) {
	const p = state.players[pi];
	if (!effects) return false;
	const { self, pierceSelf, faceBeforeSelf } = lifeImpact(effects);
	if (!self && !pierceSelf) return false;
	const armor = p.armor || 0;
	const lifeLost = pierceSelf + Math.max(0, self - armor);
	if (lifeLost < p.life) return false;
	const opps = E.opponentsOf(state, pi);
	if (faceBeforeSelf > 0 && opps.every(o => state.players[o].life + (state.players[o].armor || 0) <= faceBeforeSelf)) return false;
	return true;
}
// the parts of a hand card that resolve when it is played (spell/battlecry effects, its
// combo line when combo is live, every choice branch at its worst)
function playEffects(p, c) {
	const out = [];
	if (c.effects) out.push(c.effects);
	if (c.battlecry) out.push(c.battlecry);
	if (c.combo && (p.cardsPlayedThisTurn || 0) > 0) out.push(c.combo);
	return out;
}
const FRIENDLY_TYPES = new Set(['buff', 'boost', 'grant', 'temp-buff', 'heal-full', 'attack-equals-health', 'double-health', 'double-attack', 'grant-ongoing', 'temp-immune', 'shadowflame', 'grant-deathrattle', 'copy-deathrattle', 'attach', 'add-counters', 'grow', 'silent-strike', 'fill-board-copies-of-target', 'mask-of-mimicry', 'grant-random-keyword']);
const HOSTILE_TYPES = new Set(['damage', 'destroy', 'exile', 'set-health', 'set-attack', 'bounce', 'mind-control', 'transform', 'transform-copy', 'damage-then', 'conditional', 'draw-damage', 'swap-stats', 'swipe', 'damage-adjacent', 'betrayal', 'corrupt', 'mind-control-temp', 'attach-curse', 'tricks-of-the-trade', 'steal-stats-random-friendly', 'destroy-target-hero-gains', 'contagion-infect', 'acquired-allies', 'wyrm-bolt', 'no-guts-no-glory', 'bubba-hounds']);
const CHOSEN_TYPES = new Set([...FRIENDLY_TYPES, ...HOSTILE_TYPES, 'heal', 'set-hero-health']);

function playableCards(state, pi) {
	const p = state.players[pi];
	return p.hand.filter(c => {
		if (!E.canPlay(state, pi, c)) return false;
		// don't waste targeted removal with no targets
		const spec = E.targetSpec(state, pi, c);
		if (spec && spec.required && !pickTarget(state, pi, c)) return false;
		// hold healing until it matters
		if ((c.id === 'healing_potion' || c.id === 'natures_blessing') && p.life > 25) return false;
		// don't replace a weapon that still has swings left
		if (c.type === 'weapon' && p.weapon && p.weapon.durability > 1) return false;
		// weapon buffs are dead cards without a weapon
		if (c.effects?.some(e => e.type === 'buff-weapon') && !p.weapon) return false;
		// never pay Life / take self-damage we can't survive (Night's Whisper at 2 HP)
		if (selfLethal(state, pi, playEffects(p, c))) return false;
		return true;
	});
}

// Should the AI Magnetize this creature onto a friendly Mech instead of summoning a body?
// The board cap is large (MAX_BOARD), so space is rarely the constraint — this is a value
// call: fuse to stack a keyword/deathrattle/ongoing, or to load stats behind a Divine
// Shield; otherwise develop a separate body (going wide is strong in this format).
// Returns the target creature to merge onto, or null to play it normally.
const MAGNET_KEYWORDS = ['divine_shield', 'taunt', 'lifesteal', 'windfury', 'rush', 'poisonous', 'venomous', 'deathtouch', 'stealth'];
function magnetizeTarget(state, pi, card) {
	if (!card.magnetic || card.type !== 'creature') return null;
	const p = state.players[pi];
	const tribes = card.magnetizeTribes?.length ? card.magnetizeTribes : ['Mech'];
	const mechs = p.board.filter(c => !E.isDead(c) && c.type === 'creature' && tribes.some(tr => (c.tribe || '').includes(tr)));
	if (!mechs.length) return null;
	const boardFull = p.board.filter(c => !E.isDead(c) && c.type !== 'location').length >= E.MAX_BOARD;
	const stacksValue = (card.keywords || []).some(k => MAGNET_KEYWORDS.includes(k)) || !!card.deathrattle?.length || !!card.ongoing;
	const hasShieldMech = mechs.some(m => m.shield);
	if (!(boardFull || stacksValue || hasShieldMech)) return null; // no clear gain → develop a body instead
	// best carrier: behind a Divine Shield first, then a Taunt wall, then the biggest threat
	return [...mechs].sort((a, b) => ((b.shield ? 1 : 0) - (a.shield ? 1 : 0))
		|| ((E.has(b, E.KW.TAUNT) ? 1 : 0) - (E.has(a, E.KW.TAUNT) ? 1 : 0))
		|| (b.attack - a.attack) || (E.hp(b) - E.hp(a)))[0];
}

// One AI action per call so the renderer can animate between steps.
// Returns true if it acted, false when it wants to end the turn.
// A turn that never ends freezes the game for the player watching it. A card loop
// can do that — Bill Ferny's Fateful Discovery ("whenever you cast a spell, gain a
// Coin") met the Coin, a spell, and the AI played Coins forever (2026-10-13, found by
// the run-mode simulation: 116 of 200 Bill Ferny fights never ended). Past this many
// voluntary actions in one turn the AI ends it; forced decisions are still answered.
export const AI_TURN_ACTION_CAP = 200;
const turnActions = new WeakMap();   // state -> { key, n }; kept off the state so snapshots never carry it

export function step(state, pi = 1) {
	if (state.over || state.current !== pi || state.players[pi].eliminated) return false;
	const p = state.players[pi];
	if (!E.hasPendingDecision(state, pi)) {
		const key = state.turnNumber + ':' + pi;
		let t = turnActions.get(state);
		if (!t || t.key !== key) { t = { key, n: 0 }; turnActions.set(state, t); }
		if (++t.n > AI_TURN_ACTION_CAP) return false;
	}

	// -1. resolve any pending scry/gaze this seat owes a decision on:
	// keep own affordable cards, bury the enemy's best
	if (state.scryQueue.length && state.scryQueue[0].chooser === pi) {
		const pend = state.scryQueue[0];
		const picks = pend.ids.map(id => {
			const cost = state.cardsById[id]?.cost || 0;
			const bottom = pend.deckOwner === pi ? cost > p.mana.max + 2 : cost >= 4;
			return { id, bottom };
		});
		E.resolveScry(state, picks);
		return true;
	}

	// -1a. resolve a pending discard. End-of-turn CLEANUP (over hand size): keep your bombs,
	// shed the least valuable chaff. Loot/other discards: dump the priciest (least castable).
	if (state.discardQueue.length && state.discardQueue[0].player === pi) {
		const pend = state.discardQueue[0];
		const picks = pend.cleanup
			? cleanupDiscardUids(p, pend.count)
			: [...p.hand].sort((a, b) => b.cost - a.cost).slice(0, pend.count).map(c => c.uid);
		E.resolveDiscard(state, picks);
		return true;
	}

	// -1b. resolve a pending SACRIFICE cost. The AI had no handler for this queue at
	// all, and hasPendingDecision blocks endTurn on it — so any card with an
	// additional "sacrifice a creature" cost, or an activated ability paid by
	// sacrifice, wedged the AI turn forever with nothing left to surface the choice.
	// Give up the least threatening body that satisfies the cost.
	if (state.sacQueue.length && state.sacQueue[0].player === pi) {
		const pend = state.sacQueue[0];
		const uids = pend.uids || [];
		const onBoard = (p.board || []).filter(c => uids.includes(c.uid));
		const worst = onBoard.sort((a, b) => threatScore(a) - threatScore(b))[0];
		E.resolveSac(state, worst ? worst.uid : uids[0]);   // resolveSac falls back to pool[0]
		return true;
	}

	// -1b2. answer a pending yes/no. Same story as the sacrifice queue: no handler
	// existed, so an optional "you may …" or a soft-counter payment prompt aimed at
	// an AI seat hung the turn. Yes is the safe default — every branch that cannot
	// actually be afforded is re-checked inside resolveAsk, which falls back to the
	// no path rather than letting the AI pay mana it does not have.
	if (state.askQueue.length && state.askQueue[0].player === pi) {
		E.resolveAsk(state, true);
		return true;
	}

	// -1c. resolve pending Discover/Draft picks: take the biggest card
	if (state.pickQueue.length && state.pickQueue[0].player === pi) {
		const pend = state.pickQueue[0];
		if (pend.advance) { E.resolvePick(state, pend.ids[0]); return true; } // dungeon/room choice: take the first
		if (pend.mode === 'adapt') {
			const score = e => (e.attack || 0) + (e.health || 0) + (e.keyword ? 3 : 0) + (e.deathrattle ? 3 : 0);
			const best = [...pend.ids].sort((a, b) => score(E.ADAPT_TABLE[Number(b)]) - score(E.ADAPT_TABLE[Number(a)]))[0];
			E.resolvePick(state, best);
			return true;
		}
		if (pend.mode === 'harvest') {
			// untap a land if any is tapped (tempo); else make a 1/1 Plant body
			E.resolvePick(state, state.players[pi].lands?.some(l => l.tapped) ? '0' : '1');
			return true;
		}
		if (pend.mode === 'transform-into') {
			// Tribute Dance: grow our own creature into the strongest body; shrink a foe's into the weakest
			const all = state.players.flatMap(p => p.board);
			const t = all.find(c => c.uid === pend.targetUid);
			const power = id => { const c = all.find(x => x.uid === id); return c ? c.attack + E.hp(c) : 0; };
			const sorted = [...pend.ids].sort((a, b) => power(b) - power(a));
			E.resolvePick(state, t && t.controller === pi ? sorted[0] : sorted[sorted.length - 1]);
			return true;
		}
		if (pend.mode === 'tempt') {
			// bear the Ring on your biggest threat — its Attack drives the L2 loot + L4 burn
			const board = state.players[pi].board;
			const best = [...pend.ids].sort((a, b) => (board.find(c => c.uid === b)?.attack || 0) - (board.find(c => c.uid === a)?.attack || 0))[0];
			E.resolvePick(state, best);
			return true;
		}
		const best = [...pend.ids].sort((a, b) => (state.cardsById[b]?.cost || 0) - (state.cardsById[a]?.cost || 0))[0];
		E.resolvePick(state, best);
		return true;
	}

	// -1c'. resolve pending Dredge: put the biggest bottom card on top to draw next
	if (state.dredgeQueue.length && state.dredgeQueue[0].player === pi) {
		const pend = state.dredgeQueue[0];
		const best = [...pend.ids].sort((a, b) => (state.cardsById[b]?.cost || 0) - (state.cardsById[a]?.cost || 0))[0];
		E.resolveDredge(state, best);
		return true;
	}

	// -1d. cash in field tokens when it's clearly worth it
	for (const t of [...p.artifacts]) {
		if (!t.sac || !E.canSacrifice(state, pi, t)) continue;
		const worth = t.id === 'treasure_token'
			|| (t.id === 'food_token' && p.life <= 30)
			|| (t.id === 'blood_token' && p.hand.length >= 2)
			|| (t.id === 'clue_token' && p.hand.length <= 7);
		if (worth && E.sacrificeToken(state, pi, t.uid)) return true;
	}

	// -1e. tap {T} artifacts whose ability is armed (e.g. Detective's Satchel after a Clue sac)
	for (const a of [...p.artifacts]) {
		const abs = E.artifactTaps(a);
		// several {T} abilities: the first one that can fire (order = the card's)
		for (let i = 0; i < abs.length; i++) {
			const ab = abs[i];
			if (!E.canTapArtifact(state, pi, a.uid, i)) continue;
			if (selfLethal(state, pi, ab.effects)) continue;
			const spec = E.tapArtifactSpec(state, pi, a.uid, i);
			let target = null;
			if (spec && spec.required) {
				const legal = E.legalTargets(state, pi, spec);
				if (!legal.length) continue;
				// score the target like a spell's (helpful → ours, harmful → their biggest)
				target = pickFromLegal(state, pi, ab.effects, legal)
					|| pickTarget(state, pi, { id: a.id + ':tap', type: 'sorcery', effects: ab.effects || [] })
					|| legal[Math.floor(state.rng() * legal.length)];
			}
			if (E.tapArtifact(state, pi, a.uid, target, i)) return true;
		}
	}

	// -1b. unmask disguised creatures worth their cost
	for (const c of p.board) {
		if (c.disguised && E.canUnmask(state, pi, c)
			&& c.disguised.attack + c.disguised.maxHealth > 5) {
			if (E.unmask(state, pi, c.uid)) return true;
		}
	}

	// 0. work the lands: tap for mana first, conjure when hand runs dry,
	// boost a random friendly otherwise
	for (const l of p.lands) {
		if (!E.canTapLand(state, pi, l)) continue;
		const taps = E.landTaps(l);
		let idx = taps.findIndex(t => t.effects.some(e => e.type === 'gain-mana'));
		if (idx < 0 && p.hand.length < 4) idx = taps.findIndex(t => t.effects.some(e => e.type === 'conjure'));
		if (idx < 0 && p.board.length) idx = taps.findIndex(t => t.effects.some(e => e.type === 'boost'));
		if (idx < 0) continue;
		if (selfLethal(state, pi, taps[idx].effects)) continue;
		const spec = E.tapSpec(state, pi, l, idx);
		let target = null;
		if (spec) {
			const legal = E.legalTargets(state, pi, spec);
			if (!legal.length) continue;
			// a boost belongs on OUR biggest body, not a random legal pick
			target = pickFromLegal(state, pi, taps[idx].effects, legal)
				|| legal[Math.floor(state.rng() * legal.length)];
		}
		if (E.tapLand(state, pi, l.uid, idx, target)) return true;
	}
	// 0a. work board locations the same way: fire their ability every turn
	// they're untapped (durability is use-it-or-lose-it value)
	for (const l of p.board.filter(c => c.type === 'location')) {
		if (!E.canTapLand(state, pi, l)) continue;
		const taps = E.landTaps(l);
		if (!taps.length) continue;
		if (selfLethal(state, pi, taps[0].effects)) continue;
		const spec = E.tapSpec(state, pi, l, 0);
		let target = null;
		if (spec) {
			const legal = E.legalTargets(state, pi, spec);
			if (!legal.length) continue;
			target = pickFromLegal(state, pi, taps[0].effects, legal)
				|| legal[Math.floor(state.rng() * legal.length)];
		}
		if (E.tapLand(state, pi, l.uid, 0, target)) return true;
	}
	// 0b. develop a land when flush enough that it doesn't cost the turn — but NOT while the
	// hand is over the limit: a flooded hand should be spending mana dumping cards (or it'll
	// discard them at end of turn), not ramping.
	if (E.availableMana(p) >= E.LAND_COST + 3 && p.hand.length <= E.HAND_LIMIT && !state.over && state.current === pi) {
		const BASICS = ['plains', 'island', 'swamp', 'mountain', 'forest', 'wastes'];
		const want = new Set(p.hand.flatMap(c => c.colors || [])); // colors this hand actually wants to cast
		const have = E.colorIdentity(state, pi);
		// upgrade a BASIC slot toward an advanced land (its pool + fixing) — prefer one the hand wants
		for (const l of p.lands) {
			if (!BASICS.includes(l.id)) continue; // don't thrash already-advanced slots
			const ups = E.availableUpgrades(state, pi, l.uid);
			if (!ups.length) continue;
			const pref = ups.filter(d => [...E.landColors(d)].some(c => want.has(c)));
			const from = pref.length ? pref : ups;
			if (E.upgradeLand(state, pi, l.uid, from[Math.floor(state.rng() * from.length)].id)) return true;
		}
		// otherwise develop a basic — favor a color the hand wants but the board can't make yet
		if (E.canBuyLand(state, pi) && p.lands.length < 3) {
			const basics = E.availableLands(state, pi);
			const need = basics.filter(d => [...E.landColors(d)].some(c => want.has(c) && !have.has(c)));
			const pool = need.length ? need : basics;
			if (pool.length && E.buyLand(state, pi, pool[Math.floor(state.rng() * pool.length)].id)) return true;
		}
	}

	// 1. play the most expensive playable card — but hold combo cards back
	// until something else has been played this turn (their combo line is the
	// whole point), as long as there's a non-combo card to lead with
	const playable = playableCards(state, pi);
	if (playable.length) {
		const holdCombo = (p.cardsPlayedThisTurn || 0) === 0 && playable.some(c => !c.combo);
		const key = c => (c.cost || 0) - (holdCombo && c.combo ? 1000 : 0);
		playable.sort((a, b) => key(b) - key(a));
		const card = playable[0];
		let choice = null, target = null;
		const magT = magnetizeTarget(state, pi, card);
		if (magT) {
			target = { type: 'creature', uid: magT.uid, player: pi }; // Magnetic: merge onto a friendly Mech
		} else if (card.choices) {
			// take the first branch that's targetless or has a live target
			for (let i = 0; i < card.choices.length; i++) {
				const spec = E.targetSpec(state, pi, card, i);
				if (!spec) { choice = i; break; }
				const t2 = pickTarget(state, pi, { id: card.id, type: 'sorcery', effects: card.choices[i].effects });
				if (t2) { choice = i; target = t2; break; }
			}
			if (choice == null) choice = 0;
		} else {
			target = pickTarget(state, pi, card);
		}
		if (E.playCard(state, pi, card.uid, target, choice)) return true;
	}

	// 1a'. companion and commander come off their zones like extra hand cards
	for (const c of [p.companion, ...p.command].filter(Boolean)) {
		if (!E.canPlay(state, pi, c)) continue;
		if (selfLethal(state, pi, playEffects(p, c))) continue;
		const spec = E.targetSpec(state, pi, c);
		let target = null;
		if (spec) {
			target = pickTarget(state, pi, c);
			if (spec.required && !target) continue;
		}
		if (E.playCard(state, pi, c.uid, target)) return true;
	}

	// 1b. coin if it unlocks the next play
	if (p.coins > 0) {
		const unlocks = p.hand.some(c => c.cost === E.availableMana(p) + 1);
		if (unlocks && E.useCoin(state, pi)) return true;
	}

	// 1c. activate an installed hero power with leftover mana
	for (const hpw of p.heroPowers) {
		if (!E.canUseHeroPower(state, pi, hpw)) continue;
		let choice = null;
		let fx = hpw.power.effects;
		if (hpw.power.choices) {
			// take the first branch that's targetless or has a live target
			for (let i = 0; i < hpw.power.choices.length; i++) {
				const spec2 = E.heroPowerSpec(state, pi, hpw, i);
				const bfx = hpw.power.choices[i].effects;
				if (!spec2) { choice = i; fx = bfx; break; }
				if (pickTarget(state, pi, { id: hpw.id, type: 'sorcery', effects: bfx })) { choice = i; fx = bfx; break; }
			}
			if (choice == null) continue;
		}
		// don't waste pure healing at high life
		if (fx.every(e => e.type === 'heal') && p.life > 30) continue;
		if (selfLethal(state, pi, fx)) continue; // Life Tap at 2 HP
		const spec = E.heroPowerSpec(state, pi, hpw, choice);
		let target = null;
		if (spec) {
			target = pickTarget(state, pi, { id: hpw.id, type: 'sorcery', effects: fx });
			if (spec.required && !target) continue;
		}
		if (E.useHeroPower(state, pi, hpw.uid, target, choice)) return true;
	}

	// 1c'. Forge a hand card with leftover mana — Forge is always a strict upgrade.
	// Endless-Forge cards (Storm Giant) only Forge while still unplayable, so the
	// AI shaves their cost toward castability instead of draining mana forever.
	for (const c of p.hand) {
		if (!c.forge || !E.canForge(state, pi, c)) continue;
		if (c.forge.endless && E.canPlay(state, pi, c)) continue;
		if (E.forgeCard(state, pi, c.uid)) return true;
	}

	// 1d. planeswalkers: cash in the minus ability when affordable, else tick up
	for (const pw of p.planeswalkers) {
		if (!E.canUseWalker(state, pi, pw)) continue;
		const idxMinus = pw.abilities.findIndex(a => a.cost < 0);
		const idxPlus = pw.abilities.findIndex(a => a.cost >= 0);
		let idx = (idxMinus >= 0 && E.canUseWalker(state, pi, pw, idxMinus)) ? idxMinus : idxPlus;
		if (idx < 0 || !E.canUseWalker(state, pi, pw, idx)) continue;
		const spec = E.walkerSpec(state, pi, pw, idx);
		let target = null;
		if (spec) {
			target = pickTarget(state, pi, { id: pw.id, type: 'sorcery', effects: pw.abilities[idx].effects });
			if (spec.required && !target) continue;
		}
		if (E.useWalker(state, pi, pw.uid, idx, target)) return true;
	}

	// 2. attack with each ready creature (probe-ordered: cheapest first into
	// face-down secrets/traps so they spring on the small body)
	const attackers = attackProbeOrder(state, pi, E.attackersFor(state, pi));

	// 2a. LETHAL SWEEP. The per-attacker check below compares ONE creature's attack
	// to a hero's life, so a wide board never recognised lethal: five 6/6s against a
	// hero on 14 saw no single lethal attacker, fell through to the value logic, and
	// — because attackTargets offers enemy planeswalkers alongside the hero — sent
	// everything at the planeswalker instead. Reported as "the AI passed four
	// consecutive turns with 28-50+ attack against 14 or less life", which is what
	// that looks like from the other side of the board.
	//
	// Add the damage the READY attackers can actually land on each reachable hero
	// (an attacker walled off by Taunt has no hero target and contributes nothing)
	// and, if it kills, take the game. Armor counts: it soaks combat damage.
	{
		const reach = new Map();   // opp -> { dmg, swings: [{ a, t }] }
		for (const a of attackers) {
			for (const t of E.attackTargets(state, pi, a)) {
				if (t.type !== 'hero') continue;
				const e = reach.get(t.player) || { dmg: 0, swings: [] };
				e.dmg += a.attack; e.swings.push({ a, t });
				reach.set(t.player, e);
			}
		}
		for (const [opp, e] of reach) {
			const d = state.players[opp];
			if (d.eliminated || d.immuneHero) continue;
			if (e.dmg < (d.life || 0) + (d.armor || 0)) continue;   // not actually lethal
			// one swing per step() call, exactly like every other branch — the driver
			// calls back until the board is spent or the game is over
			for (const { a, t } of e.swings) if (E.attack(state, pi, a.uid, t)) return true;
		}
	}

	for (const a of attackers) {
		const targets = E.attackTargets(state, pi, a);
		if (!targets.length) continue;
		const heroTs = targets.filter(t => t.type === 'hero');
		const creatureTs = targets.filter(t => t.type === 'creature');

		// lethal: go face on any killable hero
		const lethal = heroTs.find(t => state.players[t.player].life <= a.attack);
		if (lethal && E.attack(state, pi, a.uid, lethal)) return true;

		// favorable trade: we kill it and survive (or kill something bigger than us)
		let best = null, bestScore = -1;
		for (const t of creatureTs) {
			const d = creatureOf(state, t);
			if (!d) continue;
			const kills = !d.shield && (a.attack >= E.hp(d) || E.has(a, E.KW.DEATHTOUCH) || E.has(a, E.KW.VENOMOUS));
			const survives = d.attack < E.hp(a) || a.shield;
			if (kills && survives) {
				const score = threatScore(d);
				if (score > bestScore) { bestScore = score; best = t; }
			}
		}
		// pop a big threat's Divine Shield with a cheap body so a real attacker
		// can actually trade into it next
		if (!best && a.attack <= 2) {
			const shielded = creatureTs
				.map(t => ({ t, d: creatureOf(state, t) }))
				.filter(x => x.d && x.d.shield && threatScore(x.d) >= 8)
				.sort((x, y) => threatScore(y.d) - threatScore(x.d));
			if (shielded.length) best = shielded[0].t;
		}
		// no hero is reachable (taunts everywhere): trade into the softest creature
		const mustTrade = !heroTs.length;
		if (!best && mustTrade && creatureTs.length) {
			best = [...creatureTs].sort((x, y) => E.hp(creatureOf(state, x)) - E.hp(creatureOf(state, y)))[0];
		}
		// enemy planeswalkers generate value every turn: put them down next
		if (!best) {
			const walkerTs = targets.filter(t => t.type === 'walker');
			const loyaltyOf = t => state.players[t.player].planeswalkers.find(w => w.uid === t.uid)?.loyalty ?? 99;
			best = walkerTs.sort((x, y) => loyaltyOf(x) - loyaltyOf(y))[0] || null;
		}
		const target = best || weakestHero(state, heroTs);
		if (target && E.attack(state, pi, a.uid, target)) return true;
	}

	// 3. swing the hero: lethal face, a good trade, or face (weapon or temp attack)
	if (E.canHeroAttack(state, pi)) {
		const av = E.heroAttackValue(state, p);
		const targets = E.heroAttackTargets(state, pi);
		const heroTs = targets.filter(t => t.type === 'hero');
		const creatureTs = targets.filter(t => t.type === 'creature');
		const lethal = heroTs.find(t => state.players[t.player].life <= av);
		if (lethal && E.heroAttack(state, pi, lethal)) return true;
		// good trade: kill a creature whose counterattack won't hurt too much
		let best = null, bestScore = -1;
		for (const t of creatureTs) {
			const d = creatureOf(state, t);
			if (!d || d.shield || av < E.hp(d)) continue;
			if (d.attack >= p.life - 5) continue; // never trade into near-death
			if (d.attack > 4 && p.life < 20) continue;
			const score = threatScore(d) - d.attack; // value gained minus face cost
			if (score > bestScore) { bestScore = score; best = t; }
		}
		const target = best || weakestHero(state, heroTs);
		if (target && E.heroAttack(state, pi, target)) return true;
	}

	// activate creature abilities with leftover mana (non-sacrifice). Targeted
	// ones aim like spells do: helpful at our best body, harmful at theirs —
	// and stay unused rather than fire at a bad target.
	for (const c of p.board) {
		if (!c.activated) continue;
		for (let i = 0; i < c.activated.length; i++) {
			const a = c.activated[i];
			if (a.sacrifice) continue; // the AI doesn't eat its own board
			if (!E.canActivate(state, pi, c, i)) continue;
			if (selfLethal(state, pi, a.effects)) continue;
			const spec = E.abilitySpec(state, pi, c, i);
			let target = null;
			if (spec) {
				target = pickTarget(state, pi, { id: c.id + ':ability', type: 'sorcery', effects: a.effects || [] });
				if (!target) continue; // no good use → keep the mana
			}
			if (E.activateAbility(state, pi, c.uid, i, target)) return true;
		}
	}

	// trade away tradeable cards we can't afford to play this turn
	for (const c of p.hand) {
		if (c.tradeable && E.canTrade(state, pi, c)
			&& E.effectiveCost(state, pi, c) > E.availableMana(p)) {
			if (E.tradeCard(state, pi, c.uid)) return true;
		}
	}

	// Prepare cards we can't afford: bank the leftover mana into a discount
	for (const c of p.hand) {
		if (c.prepare && E.canPrepare(state, pi, c)
			&& E.effectiveCost(state, pi, c) > E.availableMana(p)) {
			if (E.prepareCard(state, pi, c.uid)) return true;
		}
	}

	return false; // nothing left to do
}

// Instant-speed decision for a seat holding priority (moved here from game.js so the
// run-mode simulator answers priority exactly like the game does).
// value-driven instant-speed decision: counter worthwhile spells, blow out an attack
// by killing the attacker, remove a real threat — always with the cheapest source.
export function chooseResponse(state, pi) {
	const p = state.players[pi];
	const top = E.pendingSpellFor(state, pi);
	const crHp = c => c.maxHealth - (c.damage || 0);
	const dmgOf = fx => (fx || []).filter(e => e.type === 'damage' && (e.target === 'creature' || e.target === 'any')).reduce((a, e) => a + (e.value || 0), 0);

	// 1) counter a spell that is expensive, or aimed at us
	const counters = E.counterOptions(state, pi);
	if (counters.length && top && top.kind === 'spell') {
		const cost = top.card.cost || 0, t = top.target;
		if (cost >= 3 || (t && t.player === pi && cost >= 1)) return { kind: 'spell', uid: counters[0].uid };
	}

	// gather my instant-speed damage sources (instants + creature abilities), cheapest first
	const sources = [];
	for (const c of E.responseOptions(state, pi)) { if (selfLethal(state, pi, playEffects(p, c))) continue; const d = c.counterSpell ? 0 : dmgOf(c.effects); if (d > 0) sources.push({ act: { kind: 'spell', uid: c.uid }, dmg: d, cost: E.effectiveCost(state, pi, c) }); }
	for (const c of [...p.board, ...p.enchantments]) if (c.activated) c.activated.forEach((a, i) => { if (E.canActivate(state, pi, c, i) && !selfLethal(state, pi, a.effects)) { const d = dmgOf(a.effects); if (d > 0) sources.push({ act: { kind: 'ability', uid: c.uid, index: i }, dmg: d, cost: a.cost || 0 }); } });
	sources.sort((a, b) => a.cost - b.cost || a.dmg - b.dmg);
	const killer = need => sources.find(s => s.dmg >= need);

	// 2) defending an attack: kill the attacker to blow out the swing
	if (top && top.kind === 'attack') {
		let atkr = null;
		for (const o of state.players) if (o !== p) { const c = o.board.find(x => x.uid === top.attackerUid); if (c) atkr = c; }
		if (atkr) { const s = killer(crHp(atkr)); if (s) return { ...s.act, target: { type: 'creature', uid: atkr.uid } }; }
	}

	// 3) kill the biggest worthwhile enemy creature we can
	let best = null;
	for (const o of state.players) if (o !== p) for (const cr of o.board) {
		if (cr.type !== 'creature') continue;
		const worth = cr.attack + cr.maxHealth;
		if (worth < 5) continue;
		const s = killer(crHp(cr));
		if (s && (!best || worth > best.worth)) best = { act: s.act, uid: cr.uid, worth };
	}
	if (best) return { ...best.act, target: { type: 'creature', uid: best.uid } };
	return null; // hold priority
}
