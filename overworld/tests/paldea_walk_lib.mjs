// paldea_walk_lib.mjs — what the walks through PALDEA share. The walker and the legs are kalos_walk_lib.mjs's, how an event of
// tools/regions/PALDEA/region.txt is found and brought about is alola_walk_lib.mjs's (`does`, `story`). Its own here are the answers: somebody
// asks where you jump, and only one answer goes on, so the right ones are read from the places themselves.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { story as plain } from './alola_walk_lib.mjs';
export { A, K, does, fly, hour, leg, ride, through, walk } from './alola_walk_lib.mjs';

// Until PALDEA's story is uploaded there is nothing to walk through: the live data has its bare maps (OWDATA_OVER=<a compiled PALDEA> walks it before that)
const HERE = path.dirname(fileURLToPath(import.meta.url)), FIRST = 'scripts/PaldeaCaboPoco.json', PLACES = path.join(HERE, '../../tools/regions/PALDEA/places');
if (![process.env.OWDATA_OVER, path.join(HERE, '../data')].some(d => d && fs.existsSync(path.join(d, FIRST)))) { console.log("PALDEA's scripts are not in overworld/data yet (it is still shut): nothing to walk."); process.exit(0); }

const re = s => s.split(/\s+/).slice(0, 7).map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('\\s+');
/** [question, row] for every `choose` of the places: the first answer that neither asks again nor ends it. */
export const ANSWERS = fs.readdirSync(PLACES).sort().flatMap(f => {
	const lines = fs.readFileSync(path.join(PLACES, f), 'utf8').split('\n'), out = [];
	lines.forEach((l, i) => {
		const m = /^(\t+)choose "(.*?)"/.exec(l); if (!m) return;
		const rows = []; for (let j = i + 1; j < lines.length && lines[j].search(/[^\t]/) > m[1].length; j++) if (lines[j].search(/[^\t]/) === m[1].length + 1) rows.push(lines[j]);
		const row = rows.findIndex(r => !/^\t+leave:|ask again|end for now/.test(r)); out.push([re(m[2]), row], [re(m[2].split(/(?<=[.?!]) /).at(-1)), row]);
	});
	return out;
}).filter(([q, row], i, all) => row >= 0 && !all.some(([p, r]) => p === q && r !== row));   // ("What do you do?" is asked by three)
/** BOOK=VIOLET STARTER=1|2 walk the other book with another starter (by hand: FIXTURES=<dir> keeps its saves away from the red book's). */
if (process.env.BOOK === 'VIOLET') ANSWERS.unshift(['Which one is yours', 1]);
if (process.env.STARTER) ANSWERS.unshift(['and one is arranging its hair', +process.env.STARTER]);
/** One leg: these events, in this order, every question answered right. `more`: [question, row] before those. */
export const story = (name, ...events) => plain(name, ...events.map(e => { if (typeof e === 'function') return e; const [n, { pick = [] } = {}] = [].concat(e); return [n, { settle: { pick: [...pick, ...ANSWERS] } }]; }));
