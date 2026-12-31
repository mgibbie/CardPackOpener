// galar_walk_lib.mjs — what the walks through GALAR share. The walker and the legs are kalos_walk_lib.mjs's, how an event of
// tools/regions/GALAR/region.txt is found and brought about is alola_walk_lib.mjs's (`does`, `story`, `ride`). Its own here are the trains.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { K, ride } from './alola_walk_lib.mjs';
export { A, K, fly, hour, inOrder, leg, ride, story, through, walk } from './alola_walk_lib.mjs';

// Until GALAR's data is uploaded there is nothing to walk through: the gate has only overworld/data (OWDATA_OVER=<a compiled GALAR> walks it before that)
const HERE = path.dirname(fileURLToPath(import.meta.url)), FIRST = 'scripts/GalarHulbury.json';
if (![process.env.OWDATA_OVER, path.join(HERE, '../data')].some(d => d && fs.existsSync(path.join(d, FIRST)))) { console.log("GALAR's scripts are not in overworld/data yet (it is still shut): nothing to walk."); process.exit(0); }

const id = place => place.toUpperCase().replace(/[^A-Z0-9]+/g, '_');
const CLERKS = { Hulbury: 'DoraTickets', Wedgehurst: 'BertTickets', Motostoke: 'EsmeTickets', 'Meetup Spot': 'OtisTickets', Wyndon: 'MaudTickets', 'Hammerlocke East': 'FyfeTickets' };
/** By train: the ticket clerk of `from` is asked for `to`. */
export const train = (from, to) => ride(`${id(from)}_STATION`, CLERKS[from] + '$', `${id(to)}_STATION`, to.replace(' East', ''));
/** Another clerk of a station (the lines to the Isle and the Tundra): asked, and yes. */
export const clerk = (from, who, to) => (who ? ride(`${id(from)}_STATION`, who + '$', to) : ride('ARMOR_STATION', 'RailMArmor$', to));
