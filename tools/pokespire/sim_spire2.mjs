// tools/pokespire/sim_spire2.mjs — how strong is each card and key item of the second Spire set, by the game's own auto-player.
//
//   node tools/pokespire/sim_spire2.mjs [--seeds 12] [--out sim.json]
//
// Owner, 2026-12-17: "Simulate, then show me a list". It changes nothing. For each card: the same Pokemon fights the same
// enemies with a plain deck (5 Tackle, 5 Guard) and 2 copies of the card, played by the better auto-player; the measure
// is the MARGIN of the fight (the share of your HP left if you won; minus the share of the enemies' HP left if you lost),
// averaged over the fights, against the same deck with a Tackle and a Guard in the card's place. For a key item: the
// plain deck with the key item, against the plain deck without. What it can't see: a card that needs a team-mate, a
// deck built around it, or the road (a key item that only changes the run is listed as not measured).
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { CARD, newCombat, act, legal } from '../../pokespire/js/combat.js';
import * as Run from '../../pokespire/js/run.js';
import { chooseBetter } from '../../pokespire/js/autoplay.js';
import { makeYou, makeFoe } from '../../pokespire/js/monsters.js';
import { SPIRE2_OFFERED } from '../../pokespire/js/spire2cards.js';
import { SPIRE2_KEYS } from '../../pokespire/js/relics.js';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i >= 0 ? process.argv[i + 1] : d; };
const SEEDS = +arg('seeds', 12), OUT = arg('out', null), STR = +arg('str', 3);
const BASE = ['tackle', 'tackle', 'tackle', 'tackle', 'tackle', 'guard', 'guard', 'guard', 'guard', 'guard'];
for (const id of new Set(BASE)) if (!CARD.has(id)) throw new Error('no card ' + id);
// the fights: one tough enemy; two ordinary ones; an elite. A Normal-type takes nothing from Ghost and more from Fighting: those cards meet an Electric-type.
const FIGHTS = [
	{ kind: 'normal', foes: [['L', 14, 'normal', 2.2]] },
	{ kind: 'normal', foes: [['L', 12, 'normal', 1.3], ['L', 12, 'normal', 1.3]] },
	{ kind: 'elite', foes: [['L', 14, 'elite', 1.4]] },
];
const foeOf = (type) => (type === 'Ghost' || type === 'Fighting' ? 'pikachu' : 'snorlax');
function fight(deck, relics, type, fi, seed) {
	const F = FIGHTS[fi], sp = foeOf(type);
	const foe = F.foes.map(([, lv, rank, hp], i) => { const u = makeFoe(sp, lv, rank, seed * 31 + i); return { ...u, maxHp: Math.round(u.maxHp * hp), hp: Math.round(u.maxHp * hp), ability: null }; });
	let S = newCombat({ seed, kind: F.kind, rules: Run.RUN_REV, you: [{ ...makeYou('eevee', 10, { deck }), ability: null, ...(relics.length ? { relics } : {}) }], foe });
	// (the enemies are made tougher than a run's: with a plain deck the auto-player must not win every time, or nothing can be told apart)
	S.units.filter((u) => u.side === 'foe').forEach((u, i) => { const hp = F.foes[i][3]; u.maxHp = Math.round(u.maxHp * hp); u.hp = u.maxHp; u.c.strength = (u.c.strength || 0) + STR; });
	for (let n = 0; n < 500 && (S.phase === 'player' || S.phase === 'enemy'); n++) {
		let a = null; try { a = chooseBetter(S); } catch (e) { a = null; }
		const L = legal(S); if (!a || !L.length) a = L.find((x) => x.t === 'pick') || L.find((x) => x.t === 'done') || { t: 'end' };
		try { S = act(S, a); } catch (e) { try { S = act(S, { t: 'end' }); } catch (e2) { break; } }
	}
	const you = S.units.filter((u) => u.side === 'you'), foes = S.units.filter((u) => u.side === 'foe');
	const mine = you.reduce((x, u) => x + Math.max(0, u.hp), 0) / you.reduce((x, u) => x + u.maxHp, 0), theirs = foes.reduce((x, u) => x + Math.max(0, u.fainted ? 0 : u.hp), 0) / foes.reduce((x, u) => x + u.maxHp, 0);
	return { won: S.phase === 'won', margin: S.phase === 'won' ? mine : -theirs, rounds: S.round };
}
function measure(deck, relics, type) {
	let m = 0, w = 0, r = 0, n = 0;
	for (let fi = 0; fi < FIGHTS.length; fi++) for (let s = 1; s <= SEEDS; s++) { const x = fight(deck, relics, type, fi, 1000 + s * 97 + fi); m += x.margin; w += x.won ? 1 : 0; r += x.rounds; n++; }
	return { margin: m / n, win: w / n, rounds: r / n };
}
const round = (x) => Math.round(x * 1000) / 1000;
const baseBy = {};
const baseline = (type) => { const k = foeOf(type); return baseBy[k] || (baseBy[k] = measure([...BASE, 'tackle', 'guard'], [], type)); };
const t0 = Date.now();
const cards = SPIRE2_OFFERED.map((c) => { const b = baseline(c.type), x = measure([...BASE, c.id, c.id], [], c.type); return { id: c.id, name: c.name, kind: c.kind, cost: c.cost, r: c.r, since: c.since, text: c.text, margin: round(x.margin), win: round(x.win), rounds: round(x.rounds), delta: round(x.margin - b.margin) }; });
const keys = SPIRE2_KEYS.map((k) => { const inFight = !!(k.triggers || k.passive); if (!inFight) return { id: k.id, name: k.name, tier: k.tier, text: k.text, measured: false }; const b = baseline('Normal'), x = measure([...BASE, 'tackle', 'guard'], [k], 'Normal'); return { id: k.id, name: k.name, tier: k.tier, text: k.text, measured: true, margin: round(x.margin), win: round(x.win), delta: round(x.margin - b.margin) }; });
const res = { seeds: SEEDS, fights: FIGHTS.length * SEEDS, base: Object.fromEntries(Object.entries(baseBy).map(([k, v]) => [k, { margin: round(v.margin), win: round(v.win) }])), cards, keys, seconds: Math.round((Date.now() - t0) / 1000) };
if (OUT) fs.writeFileSync(path.resolve(OUT), JSON.stringify(res, null, 1));
const show = (list, n, title) => { console.log('\n' + title); for (const x of list.slice(0, n)) console.log(`  ${(x.delta >= 0 ? '+' : '') + x.delta.toFixed(3)}  win ${(x.win * 100).toFixed(0).padStart(3)}%  ${x.name} [${x.cost != null ? x.kind + ' ' + x.cost + ' ' + x.r : x.tier}]  ${x.text.slice(0, 90)}`); };
console.log(`base: ${JSON.stringify(res.base)}; ${cards.length} cards, ${keys.filter((k) => k.measured).length} key items measured (${keys.filter((k) => !k.measured).length} only change the road); ${res.seconds}s`);
const cs = cards.slice().sort((a, b) => b.delta - a.delta), ks = keys.filter((k) => k.measured).sort((a, b) => b.delta - a.delta);
show(cs, 25, 'STRONGEST CARDS'); show(cs.slice().reverse(), 25, 'WEAKEST CARDS'); show(ks, 20, 'STRONGEST KEY ITEMS'); show(ks.slice().reverse(), 15, 'WEAKEST KEY ITEMS');
