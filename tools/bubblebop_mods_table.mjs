// bubblebop_mods_table.mjs — writes the REVIEW TABLES of Plans/BUBBLEBOP_MODS_PLAN.md: every joker and card of the
// Pokermon family (Pokermon, Nacho's Pokermon Dip, Pokermon+) with what it says in Micatro and what is proposed for the
// Bubblebop board. The owner reviews the table before any of it ships (owner, 2026-12-11: "review table first").
//   node tools/bubblebop_mods_table.mjs          rewrite the tables between the plan's markers
//   node tools/bubblebop_mods_table.mjs --stats  only print the counts
// The proposed text is the plan's GLOSSARY applied to Micatro's own text; a card the glossary cannot settle is marked
// "Needs a ruling" with the reason, for the owner.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { AVAILABLE } from '../micatro/js/mods/index.js';
import { P_CENTERS } from '../micatro/js/engine/core.js';
import { describeCenter } from '../micatro/js/engine/describe.js';
import { newRun } from '../micatro/js/engine/run.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PLAN = path.join(ROOT, 'Plans/BUBBLEBOP_MODS_PLAN.md');
export const FAMILY = ['pokermon', 'nacho', 'pokermonplus'];
const MOD_NAME = { pokermon: 'Pokermon', nacho: "Nacho's Pokermon Dip", pokermonplus: 'Pokermon+' };

/** The glossary, applied to a card's words. -> { text, changed } */
export function glossary(t) {
	let s = t;
	s = s.replace(/hand size/gi, 'chain length');
	s = s.replace(/(\d+) discards? remaining/gi, (m, n) => `${n} Bombs left`).replace(/discards? remaining/gi, 'Bombs left').replace(/remaining discards?/gi, 'Bombs left');
	s = s.replace(/([+-]\d+) discards?\b/gi, (m, n) => `${n} Bomb${Math.abs(+n) === 1 ? '' : 's'}`);
	s = s.replace(/each discarded ([^.,;(]*?)cards?\b/gi, (m, what) => `each ${what}bubble a Bomb clears`).replace(/discarded cards?/gi, 'bubbles a Bomb clears').replace(/cards? discarded/gi, 'bubbles a Bomb clears');
	s = s.replace(/first discard/gi, 'first Bomb').replace(/when discarded/gi, 'when a Bomb clears it').replace(/is discarded/gi, 'is cleared by a Bomb').replace(/are discarded/gi, 'are cleared by a Bomb');
	s = s.replace(/per discard\b/gi, 'per Bomb used').replace(/each discard\b/gi, 'each Bomb used').replace(/\bdiscards\b/gi, 'Bombs').replace(/\bdiscard\b/gi, 'Bomb');
	s = s.replace(/cards? held in hand/gi, (m) => (/s /.test(m + ' ') && /cards/i.test(m) ? 'bubbles in the ring' : 'bubble in the ring')).replace(/held in hand/gi, 'in the ring').replace(/in your hand\b/gi, 'in the ring').replace(/\bin hand\b/gi, 'in the ring');
	return { text: s, changed: s !== t };
}
/** Why the glossary is not enough for this text ('' if it is). */
export function ruling(t) {
	const why = [];
	if (/\bdraw(s|n|ing)?\b/i.test(t.replace(/Quick Draw/g, ''))) why.push('speaks of drawing cards (on the board bubbles drop in; there is no hand drawn)');
	if (/first hand (is )?drawn|when round begins/i.test(t)) why.push('acts when the first hand is drawn (here: when the board is dealt)');
	if (/(leftmost|rightmost) (card|played)|card to the (left|right)/i.test(t)) why.push('speaks of the left or right of the cards (here: first or last along the path)');
	if (/top of (your |the )?deck|bottom of (your |the )?deck|deck is shuffled/i.test(t)) why.push('speaks of the order of the deck (here: the draw pile, which is not shown)');
	if (/unplayed|not played|cards? you did not play/i.test(t)) why.push('speaks of cards not played (here: the ring, or the rest of the board)');
	return why.join('; ');
}
const plain = (l) => (l || []).map((x) => String(x).replace(/\{[^}]*\}/g, '')).join(' ').replace(/\s+/g, ' ').replace(/\|/g, '/').trim();
const RARITY = (r) => ({ 1: 'Common', 2: 'Uncommon', 3: 'Rare', 4: 'Legendary' }[r] || String(r || '').replace(/^poke_/, '').replace(/^\w/, (c) => c.toUpperCase()) || '');

export async function build() {
	for (const id of FAMILY) await AVAILABLE.find((x) => x.id === id).load();
	newRun({ seed: 'table', mods: FAMILY });
	const all = [];
	for (const [key, c] of Object.entries(P_CENTERS)) {
		if (!FAMILY.includes(c.mod)) continue;
		let d = null; try { d = describeCenter(key); } catch (e) { d = null; }
		const text = d ? plain(d.lines) : '', g = glossary(text), why = ruling(text);
		all.push({ key, mod: c.mod, set: c.set, name: (d && d.name) || c.name || key, rarity: RARITY(c.rarity), text, board: g.text, kind: why ? 'Needs a ruling' : g.changed ? 'Mapped' : 'Same', why });
	}
	return all;
}
function tables(all) {
	const jokers = all.filter((r) => r.set === 'Joker'), cards = all.filter((r) => ['Item', 'Energy', 'Spectral', 'Voucher', 'Booster', 'Enhanced', 'Edition'].includes(r.set));
	const row = (r, i) => `| ${i + 1} | ${r.name} | ${MOD_NAME[r.mod]} | ${r.set === 'Joker' ? r.rarity : r.set} | ${r.text} | ${r.kind === 'Same' ? 'Unchanged' : r.board} | ${r.kind}${r.why ? ': ' + r.why : ''} |`;
	const head = '| # | Name | Mod | Rarity | Micatro | Bubblebop (proposed) | Kind |\n|---|---|---|---|---|---|---|';
	const need = jokers.filter((r) => r.kind === 'Needs a ruling'), mapped = jokers.filter((r) => r.kind === 'Mapped'), same = jokers.filter((r) => r.kind === 'Same');
	const out = [];
	out.push(`**${jokers.length} jokers**: ${same.length} the same on the board, ${mapped.length} mapped by the glossary, ${need.length} that need a ruling. **${cards.length} other cards** (Items, Energy, Spectrals, vouchers, packs, enhancements).`, '');
	out.push(`### A. Jokers that need a ruling (${need.length})`, '', 'The glossary alone does not settle these. The proposed text is the glossary\'s; the last column says what is open.', '', head, ...need.map(row), '');
	out.push(`### B. Jokers mapped by the glossary (${mapped.length})`, '', head, ...mapped.map(row), '');
	out.push(`### C. Other cards (${cards.length})`, '', head.replace('Rarity', 'Kind of card'), ...cards.map(row), '');
	out.push(`### D. Jokers that are the same on the board (${same.length})`, '', 'They read the popped chain as Micatro reads the played hand, and say nothing of discards, hand size, cards held or drawing. Listed by name; their text is Micatro\'s own.', '');
	for (const id of FAMILY) { const names = same.filter((r) => r.mod === id).map((r) => r.name); if (names.length) out.push(`**${MOD_NAME[id]}** (${names.length}): ${names.join(', ')}.`, ''); }
	return out.join('\n');
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	const all = await build(), by = (k) => all.filter((r) => r.set === 'Joker' && r.kind === k).length;
	console.log(`jokers: ${all.filter((r) => r.set === 'Joker').length} (same ${by('Same')}, mapped ${by('Mapped')}, needs a ruling ${by('Needs a ruling')}); other cards: ${all.filter((r) => r.set !== 'Joker' && r.set !== 'Back').length}`);
	if (!process.argv.includes('--stats')) {
		const A = '<!-- tables:begin (tools/bubblebop_mods_table.mjs writes between these lines) -->', B = '<!-- tables:end -->';
		let s = fs.readFileSync(PLAN, 'utf8').replace(/\r\n/g, '\n'); const i = s.indexOf(A), j = s.indexOf(B);
		if (i < 0 || j < i) throw new Error('the plan has no table markers');
		fs.writeFileSync(PLAN, s.slice(0, i + A.length) + '\n\n' + tables(all) + '\n' + s.slice(j));
		console.log('wrote the tables into', path.relative(ROOT, PLAN));
	}
	process.exit(0);
}
