// geekchess/js/content/relics.js — the Rookery-like run's RELICS: passive items on the engine's hooks (items.js's contract), mostly
// energy engines and bonus moves. Same mechanics and numbers as the game studied at its full ("strong") strength
// (Desktop/Research/geekchess); every name and word here is Geek Chess's own (the owner, 2026-12-22).
// A relic that says "spend N energy to ..." does it by itself when you have the energy; one that says "you may spend N energy
// to make a bonus move" OFFERS the move (engine.js 'bonus': take it or decline).
// Match hooks: matchStart, turnStart, turnEnd, moved { piece, from, to, cap, boost, bonus }, capture { by, victim },
// lost { by, victim }, land { piece }, boosted { piece }, bonusMove { piece }, potion { coin }.
// RUN hooks (rrun.js) on `run`: startEnergy, fightEnd(run) -> [gains], pickup(run) / discard(run), shopOff (fraction off),
// potionSlots, freePotions, potionAfterFight, gold (after each fight), grail (fights of plenty energy).
import { PIECES } from './pieces.js';
import { API } from './api.js';   // (the engine's helpers, filled in by engine.js)
const around = (st, sq) => API.around(st, sq);
const R = (rarity, name, text, hooks) => Object.freeze({ relic: 1, rarity, name, text, ...hooks });
const energy = (c, n) => ({ k: 'energy', side: c.side, add: n });
const bonus = (cost, only = {}) => ({ k: 'bonus', cost, only });
const has = (c, n) => (c.state.vars[c.side].energy || 0) >= n;
const spend = (c, n, then) => (has(c, n) ? [energy(c, -n), ...then] : []);   // "spend N energy to ...": done if you can pay
const mine = (c) => Object.values(c.state.pieces).filter((p) => p.side === c.side);
const isK = (t) => !!PIECES[t].royal;
const row = (st, sq, side) => { const y = Math.floor(sq / st.w); return side === 0 ? y : st.h - 1 - y; };
const dark = (st, sq) => ((sq % st.w) + Math.floor(sq / st.w)) % 2 === 0;
const near = (st, sq) => around(st, sq).map((q) => st.pieces[st.board[q]]).filter(Boolean);
const TYPES = ['P', 'N', 'B', 'R', 'Q', 'K'];
/** A piece type of yours on the board, picked at random for this turn (the goldfish's). */
const pickType = (c) => { const t = [...new Set(mine(c).map((p) => p.type))].sort(); return t.length ? [{ k: 'random', n: t.length, then: (i) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'pick', set: TYPES.indexOf(t[i]) + 1 }] }] : []; };
const picked = (c) => TYPES[(c.vars.pick || 0) - 1];
const plain = (c) => !c.bonus;   // (a relic that fires "after you move" fires on your turn's move, not on its bonus moves)

export const RELICS = Object.freeze({
	// ---------------------------------------------------------------- starting relics (one is chosen at the start of a run)
	goldfish: R('starter', 'Psychic Goldfish', 'Each turn it names one of your kinds of piece. Move that kind: gain 3 energy.', { turnStart: pickType, moved: (c) => (plain(c) && c.piece.type === picked(c) ? [energy(c, 3)] : []) }),
	starchart: R('starter', 'Star Chart', 'Gain 1 energy for a move to a light square on odd turns, or to a dark square on even turns.', { moved: (c) => (plain(c) && dark(c.state, c.to) === (c.state.turn % 2 === 0) ? [energy(c, 1)] : []) }),
	lily: R('starter', 'Peace Lily', 'Gain 3 energy after every move — until you take a piece: then it wilts for the rest of the fight.', {
		moved: (c) => (c.vars.off ? [] : c.cap ? [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'off', set: 1 }] : plain(c) ? [energy(c, 3)] : []),
	}),
	grumpyfish: R('starter', 'Grumpy Goldfish', 'Each turn it names one of your kinds of piece. Move that kind: lose 3 energy. Move any other: gain 3.', { turnStart: pickType, moved: (c) => (!plain(c) ? [] : c.piece.type === picked(c) ? [energy(c, -3)] : [energy(c, 3)]) }),
	antenna: R('starter', 'Antenna Cap', 'Start each fight with 6 energy. Each turn it names one of your kinds of piece: move that kind, and you may spend 2 energy on a bonus move with another piece.', {
		run: { startEnergy: 3 }, turnStart: pickType, moved: (c) => (plain(c) && c.piece.type === picked(c) ? [bonus(2, { not: c.piece.id })] : []),
	}),
	// ---------------------------------------------------------------- uncommon
	solarsail: R('uncommon', 'Solar Sail', 'Gain 10 energy whenever you use a consumable.', { potion: (c) => [energy(c, 10)] }),
	powerbank: R('uncommon', 'Power Bank', 'Start each fight with 8 more energy.', { run: { startEnergy: 8 } }),
	salvage: R('uncommon', 'Salvage Rig', 'Gain 3 energy whenever you take a piece that is not a pawn.', { capture: (c) => (c.victim.type !== 'P' ? [energy(c, 3)] : []) }),
	scrapbot: R('uncommon', 'Scrap Bot', 'Gain 3 energy whenever one of your pieces that is not a pawn is taken.', { lost: (c) => (c.victim.type !== 'P' ? [energy(c, 3)] : []) }),
	printer: R('uncommon', 'Pawn Printer', 'Gain a pawn at the end of each fight.', { run: { fightEnd: () => [{ what: 'piece', type: 'P' }] } }),
	gauntlets: R('uncommon', 'Combo Gauntlets', 'After you take a piece, you may spend 1 energy on a bonus move that takes with another piece.', { moved: (c) => (plain(c) && c.cap ? [bonus(1, { cap: true, not: c.piece.id })] : []) }),
	rocketboots: R('uncommon', 'Rocket Boots', 'After a boosted move, you may spend 1 energy on another boosted move.', { boosted: () => [bonus(1, { boosted: true })] }),
	potionkit: R('uncommon', 'Potion Kit', 'Gain a consumable after every fight. Consumables in the shop are free.', { run: { potionAfterFight: 1, freePotions: 1 } }),
	piggybank: R('uncommon', 'Piggy Bank', 'Gain 50 gold after every fight.', { run: { gold: 50 } }),
	tiaras: R('uncommon', 'Twin Tiaras', 'When you take this, gain two queens. If you let it go, lose two queens.', { run: { pickup: () => [{ what: 'piece', type: 'Q' }, { what: 'piece', type: 'Q' }], discard: () => [{ lose: 'Q', n: 2 }] } }),
	sandcastle: R('uncommon', 'Sandcastle Kit', 'At the start of each fight, your bishops and knights become rooks.', { matchStart: (c) => [{ k: 'transformRandom', side: c.side, from: 'B', to: 'R', n: 99 }, { k: 'transformRandom', side: c.side, from: 'N', to: 'R', n: 99 }] }),
	triangle: R('uncommon', 'Triangle Duel', 'Take a rook with a bishop, a bishop with a knight, or a knight with a rook: a queen joins your reinforcements, and you may spend 1 energy on a bonus move.', {
		capture: (c) => (({ B: 'R', N: 'B', R: 'N' })[c.by.type] === c.victim.type ? [{ k: 'stock', side: c.side, type: 'Q' }, bonus(1)] : []),
	}),
	vip: R('uncommon', 'VIP Pass', 'The shop and slots are 60% off.', { shopOnly: 1, run: { shopOff: 0.6 } }),
	belt: R('uncommon', 'Utility Belt', 'Three more consumable slots.', { run: { potionSlots: 3 } }),
	endzone: R('uncommon', 'End Zone Helmet', 'Move a bishop, knight or rook onto the far rank (not by dropping it): it becomes a queen, and you gain 7 energy.', {
		moved: (c) => (['B', 'N', 'R'].includes(c.piece.type) && row(c.state, c.to, c.side) === c.state.h - 1 ? [{ k: 'transform', id: c.piece.id, type: 'Q' }, energy(c, 7)] : []),
	}),
	jumpleads: R('uncommon', 'Jump Leads', 'When your turn begins with no energy, gain 3.', { turnStart: (c) => ((c.state.vars[c.side].energy || 0) === 0 && c.state.ply > 0 ? [energy(c, 3)] : []) }),
	clonepod: R('uncommon', 'Cloning Pod', 'After a move that takes nothing, spend energy equal to the piece\'s value to leave a copy of it on the square it left.', {
		moved: (c) => { if (!plain(c) || c.cap || isK(c.piece.type)) return []; const v = Math.max(1, PIECES[c.piece.type].value); return spend(c, v, [{ k: 'spawn', sq: c.from, type: c.piece.type, side: c.side }]); },
	}),
	baton: R('uncommon', 'Relay Baton', 'After you move a piece that is not a pawn, you may spend 1 energy on a bonus move with another such piece next to it.', { moved: (c) => (plain(c) && c.piece.type !== 'P' ? [bonus(1, { nonPawn: true, near: c.to, not: c.piece.id })] : []) }),
	bouncepad: R('uncommon', 'Bounce Pad', 'Move a piece next to one of your rooks, and you may spend 1 energy on a bonus move with it.', { moved: (c) => (near(c.state, c.to).some((p) => p.side === c.side && p.type === 'R' && p.id !== c.piece.id) ? [bonus(1, { id: c.piece.id })] : []) }),
	stealth: R('uncommon', 'Stealth Cloak', 'Move a piece (not your King) backward: it is cloaked.', { moved: (c) => (!isK(c.piece.type) && row(c.state, c.to, c.side) < row(c.state, c.from, c.side) ? [{ k: 'mod', id: c.piece.id, mod: 'cloaked' }] : []) }),
	souljar: R('uncommon', 'Soul Jar', 'At the start of each fight, one of your pieces (not a pawn) becomes undying.', { matchStart: (c) => { const ps = mine(c).filter((p) => p.type !== 'P' && !isK(p.type)); return ps.length ? [{ k: 'random', n: ps.length, then: (i) => [{ k: 'mod', id: ps[i].id, mod: 'undying' }] }] : []; } }),
	turbine: R('uncommon', 'Wind Turbine', 'Gain 4 energy whenever you drop a piece.', { land: (c) => [energy(c, 4)] }),
	quicksilver: R('uncommon', 'Quicksilver Timer', 'Gain 3 energy whenever you make a bonus move.', { bonusMove: (c) => [energy(c, 3)] }),
	mug: R('uncommon', 'Bottomless Mug', 'Your next three fights start with more energy than you could ever spend.', { shopOnly: 1, run: { grail: 3 } }),
	feathers: R('uncommon', 'Feathered Helm', 'A piece that makes a boosted move is undying until your next turn.', { boosted: (c) => [{ k: 'status', id: c.piece.id, s: 'undying', turns: 1 }] }),
	sproutcan: R('uncommon', 'Sprout Can', 'After you move a rook, a pawn sprouts next to it.', { moved: (c) => (plain(c) && c.piece.type === 'R' ? [{ k: 'spawnNear', side: c.side, sq: c.to, type: 'P' }] : []) }),
	banner: R('uncommon', 'Royal Banner', 'Gain 8 energy whenever your King steps forward.', { moved: (c) => (isK(c.piece.type) && row(c.state, c.to, c.side) > row(c.state, c.from, c.side) ? [energy(c, 8)] : []) }),
	gyro: R('uncommon', 'Gyroscope', 'Gain 3 energy whenever you make a boosted move.', { boosted: (c) => [energy(c, 3)] }),
	handcart: R('uncommon', 'Hand Cart', 'Gain 3 energy whenever a piece moves to a square next to where it was.', { moved: (c) => (around(c.state, c.from).includes(c.to) ? [energy(c, 3)] : []) }),
	warpray: R('uncommon', 'Warp Ray', 'After you move, two of your pieces at random may teleport on their next move.', { moved: (c) => { if (!plain(c)) return []; const ps = mine(c).filter((p) => !isK(p.type)); const out = []; for (let i = 0; i < 2 && ps.length; i++) out.push({ k: 'random', n: ps.length, then: (j) => [{ k: 'status', id: ps[j].id, s: 'teleport', turns: 1 }] }); return out; } }),
	// ---------------------------------------------------------------- rare
	fountain: R('rare', 'Pawn Fountain', 'Whenever you drop a pawn, another pawn joins your reinforcements.', { land: (c) => (c.piece.type === 'P' ? [{ k: 'stock', side: c.side, type: 'P' }] : []) }),
	manual: R('rare', 'Field Manual', 'After you move your King or a pawn, you may spend 2 energy on a bonus move with your King or a pawn.', { moved: (c) => (plain(c) && (c.piece.type === 'P' || isK(c.piece.type)) ? [bonus(2, { types: ['P', 'K'] })] : []) }),
	trophy: R('rare', 'Trophy Case', 'Whenever you take a piece, spend 1 energy to add a copy of it to your reinforcements.', { capture: (c) => (isK(c.victim.type) ? [] : spend(c, 1, [{ k: 'stock', side: c.side, type: c.victim.type }])) }),
	drone: R('rare', 'Guardian Drone', 'Whenever one of your pieces is taken, spend 2 energy to send it back to your reinforcements.', { lost: (c) => (isK(c.victim.type) ? [] : spend(c, 2, [{ k: 'stock', side: c.side, type: c.victim.type }])) }),
	chest: R('rare', 'Pirate Chest', 'When you take this, gain 400 gold. If you let it go, lose all your gold.', { noShop: 1, run: { pickup: () => [{ what: 'gold', n: 400 }], discard: () => [{ lose: 'gold' }] } }),
	reactor: R('rare', 'Reactor Core', 'A piece of yours that takes becomes atomic: when it takes again, it and every piece round it are destroyed.', { capture: (c) => [{ k: 'mod', id: c.by.id, mod: 'atomic' }] }),
	firecrackers: R('rare', 'Firecrackers', 'After you move a knight or bishop, spend 2 energy to destroy a random enemy piece next to it (not their King).', { moved: (c) => (plain(c) && ['N', 'B'].includes(c.piece.type) && near(c.state, c.to).some((p) => p.side !== c.side && !isK(p.type)) ? spend(c, 2, [{ k: 'destroyNear', sq: c.to, side: 1 - c.side }]) : []) }),
	table: R('rare', "Knights' Table", 'When you take this, gain five knights and five squad slots. If you let it go, lose five knights.', { run: { pickup: () => [...Array(5)].map(() => ({ what: 'piece', type: 'N' })).concat([{ what: 'squad', n: 5 }]), discard: () => [{ lose: 'N', n: 5 }] } }),
	fuse: R('rare', 'Revenge Fuse', 'Whenever one of your pieces is taken, spend 2 energy to destroy the taker (if it is not a King).', { lost: (c) => (c.by && !isK(c.by.type) ? spend(c, 2, [{ k: 'remove', id: c.by.id }]) : []) }),
	springlamb: R('rare', 'Spring Lamb', 'Every fourth turn, you may spend 1 energy on a bonus move.', { moved: (c) => (plain(c) && c.state.turn % 4 === 0 ? [bonus(1)] : []) }),
	clover: R('rare', 'Four-Leaf Chip', 'After any bonus move, you may spend 1 energy on a move with another piece.', { shopOnly: 1, bonusMove: (c) => [bonus(1, { not: c.piece && c.piece.id })] }),
	droppod: R('rare', 'Drop Pod', 'Whenever you drop a piece, spend 1 energy to destroy a random enemy piece next to it (not their King).', { land: (c) => (near(c.state, c.piece.sq).some((p) => p.side !== c.side && !isK(p.type)) ? spend(c, 1, [{ k: 'destroyNear', sq: c.piece.sq, side: 1 - c.side }]) : []) }),
	promise: R('rare', 'Promise Ring', 'After you move a queen, spend 4 energy to turn a random enemy piece next to it to your side (not their King).', { moved: (c) => (plain(c) && c.piece.type === 'Q' && near(c.state, c.to).some((p) => p.side !== c.side && !isK(p.type)) ? spend(c, 4, [{ k: 'turnNear', sq: c.to, side: c.side }]) : []) }),
	hotdrop: R('rare', 'Hot Delivery', 'Whenever you drop a piece, it is atomic.', { land: (c) => [{ k: 'mod', id: c.piece.id, mod: 'atomic' }] }),
	giftsack: R('rare', 'Gift Sack', 'At the end of each fight, gain a bishop, knight, rook or queen (at random).', { run: { fightEnd: (run, r) => [{ what: 'piece', type: ['B', 'N', 'R', 'Q'][r.int(4)] }] } }),
	bigbang: R('rare', 'Big Bang Lab', 'After you move, spend 7 energy to turn ALL your pawns into atomic bishops.', { moved: (c) => (plain(c) && mine(c).some((p) => p.type === 'P') ? spend(c, 7, mine(c).filter((p) => p.type === 'P').flatMap((p) => [{ k: 'transform', id: p.id, type: 'B' }, { k: 'mod', id: p.id, mod: 'atomic' }])) : []) }),
	deus: R('rare', 'Deus Machine', 'After you move, spend 10 energy: four queens of yours appear on random squares.', { moved: (c) => (plain(c) ? spend(c, 10, [{ k: 'spawnAnywhere', side: c.side, type: 'Q', n: 4 }]) : []) }),
	phantomedge: R('rare', 'Phantom Edge', 'Whenever an uncloaked queen or rook of yours takes, spend 1 energy to cloak it.', { capture: (c) => (['Q', 'R'].includes(c.by.type) && !c.by.mods.cloaked ? spend(c, 1, [{ k: 'mod', id: c.by.id, mod: 'cloaked' }]) : []) }),
	anvil: R('rare', 'Upgrade Anvil', 'Whenever you move a piece, spend 1 energy to make it a more valuable one.', {
		moved: (c) => { const up = { P: 'N', N: 'B', B: 'R', R: 'Q' }[c.piece.type]; return plain(c) && up && !(c.piece.type === 'P' && row(c.state, c.to, c.side) === c.state.h - 1) ? spend(c, 1, [{ k: 'transform', id: c.piece.id, type: up }]) : []; },
	}),
	spellbook: R('rare', 'Spellbook', 'When you take this, gain two random rare boosts.', { shopOnly: 1, run: { pickup: () => [{ what: 'rareBoost' }, { what: 'rareBoost' }] } }),
	shroomcrown: R('rare', 'Mushroom Crown', 'After you move your King, a random piece (not a pawn) sprouts next to it.', { moved: (c) => (plain(c) && isK(c.piece.type) ? [{ k: 'random', n: 4, then: (i) => [{ k: 'spawnNear', side: c.side, sq: c.to, type: ['N', 'B', 'R', 'Q'][i] }] }] : []) }),
	snowball: R('rare', 'Snowball', 'Whenever you take a piece, gain energy equal to how many times running you have taken.', {
		capture: (c) => [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'run', add: 1 }, energy(c, (c.vars.run || 0) + 1)],
		moved: (c) => (c.cap ? [] : [{ k: 'itemVar', side: c.side, slot: c.slot, key: 'run', set: 0 }]),
	}),
	lasersight: R('rare', 'Laser Sight', 'Whenever a rook or bishop of yours moves in a straight line, spend 1 energy to destroy the next enemy piece along that line (not a King).', {
		moved: (c) => {
			if (!plain(c) || !['R', 'B'].includes(c.piece.type)) return [];
			const st = c.state, w = st.w, fx = c.from % w, fy = Math.floor(c.from / w), tx = c.to % w, ty = Math.floor(c.to / w), dx = Math.sign(tx - fx), dy = Math.sign(ty - fy);
			if (!(dx === 0 || dy === 0 || Math.abs(tx - fx) === Math.abs(ty - fy))) return [];
			for (let x = tx + dx, y = ty + dy; x >= 0 && y >= 0 && x < w && y < st.h; x += dx, y += dy) { const p = st.pieces[st.board[y * w + x]]; if (!p) continue; return p.side !== c.side && !isK(p.type) ? spend(c, 1, [{ k: 'remove', id: p.id }]) : []; }
			return [];
		},
	}),
});
export const STARTER_RELICS = Object.freeze(Object.keys(RELICS).filter((k) => RELICS[k].rarity === 'starter'));
