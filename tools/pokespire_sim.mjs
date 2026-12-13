// pokespire_sim.mjs — tunes Pokespire's health (pokespire/js/monsters.js HP): a starter Pokemon (its set 10-card deck)
// fights enemies dealt from their odds at the same level, played by pokespire/js/autoplay.js, and the win rate, the share
// of HP lost and the rounds are printed by rank and level. The targets are in Plans/POKESPIRE_PLAN.md section 5.
//   node tools/pokespire_sim.mjs [--fights=200] [--levels=5,15,30,50] [--hp=you:36:0.6,normal:16:0.5,...]
import { newCombat } from '../pokespire/js/combat.js';
import { SPECIES } from '../pokespire/js/species.js';
import { makeYou, makeFoe, HP } from '../pokespire/js/monsters.js';
import { playOut } from '../pokespire/js/autoplay.js';

const arg = (k, d) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : d; };
const FIGHTS = +arg('fights', 200);
const LEVELS = arg('levels', '5,15,30,50').split(',').map(Number);
if (/pokespire_sim.mjs$/.test(process.argv[1] || '')) for (const part of arg('hp', '').split(',').filter(Boolean)) { const [k, b, p] = part.split(':'); HP[k] = [+b, +p]; }
const IDS = Object.keys(SPECIES).sort();

/** One fight; the same (rank, level, i) is always the same fight. */
export function fight(rank, level, i) {
	let s = (Math.imul(i + 1, 2654435761) ^ (level * 7919) ^ (rank.length * 104729)) >>> 0;
	const next = () => (s = (Math.imul(s ^ (s >>> 13), 1597334677) + 1) >>> 0);
	const you = IDS[next() % IDS.length], foe = IDS[next() % IDS.length];
	const S0 = newCombat({ seed: next(), kind: rank, you: [makeYou(you, level)], foe: [makeFoe(foe, level, rank, next())] });
	const { S } = playOut(S0);
	const y = S.units.find((u) => u.side === 'you');
	return { won: S.phase === 'won' || S.phase === 'fled', lost: y.maxHp ? (y.maxHp - Math.max(0, y.hp)) / y.maxHp : 1, rounds: S.round, you, foe, phase: S.phase };
}

if (/pokespire_sim\.mjs$/.test(process.argv[1] || '')) {
	console.log('HP', JSON.stringify(HP), `${FIGHTS} fights each`);
	console.log('rank    level  win%  hp lost (wins)  rounds');
	for (const rank of ['normal', 'elite', 'boss']) for (const L of LEVELS) {
		let w = 0, lost = 0, rounds = 0, stuck = 0;
		for (let i = 0; i < FIGHTS; i++) {
			const r = fight(rank, L, i);
			if (r.won) { w++; lost += r.lost; }
			if (r.phase === 'player') stuck++;
			rounds += r.rounds;
		}
		console.log(`${rank.padEnd(7)} ${String(L).padStart(5)}  ${(100 * w / FIGHTS).toFixed(0).padStart(4)}  ${(100 * lost / Math.max(1, w)).toFixed(0).padStart(13)}%  ${(rounds / FIGHTS).toFixed(1).padStart(6)}${stuck ? '  (' + stuck + ' unfinished)' : ''}`);
	}
}
