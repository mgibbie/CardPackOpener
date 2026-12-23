// geekchess/js/content/bosses.js — the Passant-like run's bosses: each a boss badge (content/items.js, `boss: 1`) the boss
// holds, and maybe pieces of its own added to its army (army(out, back, front): push onto `out`, taking squares from its 8th
// rank `back` and 7th rank `front`). Geek Chess's own names and words.
import { ITEMS } from './items.js';
const add = (type) => (out, back, front) => { const row = back.length ? back : front; out.push({ type, x: row.shift(), y: row === back ? 7 : 6 }); };
export const BOSSES = Object.freeze([
	{ key: 'shattered' },
	{ key: 'shuffle' },
	{ key: 'unrest' },
	{ key: 'hirelings' },
	{ key: 'twincrowns', army: add('K') },
	{ key: 'dragon', army: (out) => { out[0].type = 'dragonking'; } },
	{ key: 'bloodline', army: add('vampire') },
	{ key: 'stampede', army: add('buffalo') },
].map((b) => Object.freeze({ ...b, name: ITEMS[b.key].name, text: ITEMS[b.key].text })));
