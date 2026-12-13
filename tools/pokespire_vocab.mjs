// pokespire_vocab.mjs — the words Pokespire's cards use (ops, conditions, triggers, `if` keys, passive mods), with how many
// cards use each: the list the combat engine must implement, and where two names may mean the same thing.
//   node tools/pokespire_vocab.mjs [--json]
import { MOVE_CARDS, ABILITY_CARDS } from '../pokespire/js/cards.js';

const count = {}, add = (k, v, id) => { const m = (count[k] = count[k] || {}); (m[v] = m[v] || []).push(id); };
function fxWalk(fx, id) {
	for (const f of fx || []) {
		if (!f || typeof f !== 'object') continue;
		add('op', f.op, id);
		if (f.cond) add('cond', f.cond, id);
		if (f.to) add('to', f.to, id);
		if (f.if) for (const k of Object.keys(f.if)) add('if', k, id);
		if (f.fx) fxWalk(f.fx, id);
		if (f.rolls) for (const r of f.rolls) fxWalk(r.fx, id);
	}
}
for (const c of MOVE_CARDS) fxWalk(c.fx, c.id);
for (const c of ABILITY_CARDS) {
	for (const t of c.triggers || []) { add('trigger', t.on, c.id); if (t.if) for (const k of Object.keys(t.if)) add('if', k, c.id); fxWalk(t.fx, c.id); }
	for (const p of c.passive || []) { add('mod', p.mod, c.id); if (p.cond) add('cond', p.cond, c.id); }
}
if (process.argv.includes('--json')) { console.log(JSON.stringify(Object.fromEntries(Object.entries(count).map(([k, m]) => [k, Object.fromEntries(Object.entries(m).map(([v, ids]) => [v, ids.length]))])), null, 1)); }
else for (const [k, m] of Object.entries(count)) console.log(`${k} (${Object.keys(m).length}): ` + Object.entries(m).sort((a, b) => b[1].length - a[1].length).map(([v, ids]) => `${v} ${ids.length}`).join(', '));
