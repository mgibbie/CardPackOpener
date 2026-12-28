// sinnoh_gates_test.mjs — the parts of the road to SINNOH's Champion that its walk (sinnoh_walk_test.mjs) does not say by
// itself (Plans/SINNOH_PLAN.md stage 5; 2026-12-27).
//   1. words: SINNOH opens lines on "???:" and "..."; the game put the player's name before them ("PLAYER???: I would like…")
//   2. data: what the height rule refuses, what the LEAGUE's guards count, the HM lost on ROUTE 217, the cells a hole was in
//   3. the real game: a member of the Elite Four could be walked past unfought, in HOENN and in SINNOH. The door behind them
//      is shut, opens on the win, and is open again on coming back, also after the Hall of Fame has cleared HOENN's flag;
//      the way back out is never shut. And a muddy slope: refused on foot, with the reason; climbed on the bike.
//      FUNCS=<commit> runs 3 on the overworld's code as it was there (FUNCS=origin/main before this): it must then fail
//   node overworld/tests/sinnoh_gates_test.mjs
import fs from 'fs';
import path from 'path';
import { execFileSync } from 'child_process';
import { startGame, Walker, ROOT } from './sinnoh_walk_lib.mjs';
import { normalizeText } from '../events.js';
import { applySinnohMapFix, heightBlocks, SINNOH_FIX_SCRIPTS } from '../sinnoh_mapfix.js';

const PORT = 9954, OFF = process.env.FUNCS || '';
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + JSON.stringify(extra).slice(0, 900) : '')); } return !!c; };
const J = f => JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/data', f), 'utf8'));

// ===== 1. words =====
const say = s => normalizeText(s, { playerName: 'RED' });
const was = ['???: Allow me to pass.', '...Remarkable.', '?!', '!\nYank your fishing rod!'];
A(was.every(s => say(s) === s), 'a line that opens on ???:, ... or ?! is said as it is', was.map(say));
A(say('!\n\nUse these on your #DEX quest!') === 'RED!\n\nUse these on your POKeDEX quest!' && say(', I\'m\ncounting on you!').startsWith('RED, I'), 'and a line that lost the name before its comma still gets it back', [say('!\n\nUse these'), say(', I')]);

// ===== 2. data =====
A(heightBlocks(3, 4) && heightBlocks(4, 3) && !heightBlocks(3, 3) && !heightBlocks(3, 0) && !heightBlocks(0, 4) && !heightBlocks(15, 3) && !heightBlocks(3, 15), 'a step between two heights is refused; a stair (0) and a bridge (15) join any two');
const guard = (J('scripts/SinnohPokemonLeague_NorthPokemonCenter_1F.json').PokemonLeague_NorthPokemonCenter_1F_EventScript_DoorGuard);
const fixed = SINNOH_FIX_SCRIPTS.SinnohPokemonLeague_NorthPokemonCenter_1F?.PokemonLeague_NorthPokemonCenter_1F_EventScript_DoorGuard?.(guard) || guard;
A(JSON.stringify(fixed.filter(o => /BADGE/.test(o.cond?.flag || '')).map(o => o.cond.flag)) === '["FLAG_BADGE08_GET"]', 'the guards of the LEAGUE ask for the eighth badge, not the sixth', fixed.filter(o => o.cond?.flag));
const map = stem => { const map = J(`maps/${stem}_map.json`), layout = J(`layouts/${map.layout_name || map.layout}.json`); applySinnohMapFix(map, layout); return { map, layout }; };
let maps = null; try { maps = [map('SinnohRoute217'), map('SinnohJubilifeCity')]; } catch (e) { A(false, 'the maps could be read', e.message); }
if (maps) {
	A(maps[0].map.object_events.some(o => o.trainer_sight_or_berry_tree_id === 'ITEM_HM_ROCK_CLIMB') && !maps[0].map.object_events.some(o => o.trainer_sight_or_berry_tree_id === 'ITEM_HM_DIVE'), 'the HM lost in the snow of ROUTE 217 is ROCK CLIMB');
	const row = [47, 48, 49].filter(x => maps[1].map.coord_events.some(c => +c.x === x && +c.y === 4 && +c.var_value === 16));
	A(row.length === 3, 'the line across the north gate of JUBILIFE has no hole', row);
}

// ===== 3. in the game =====
const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 }), SP = J('species_battle.json').species || J('species_battle.json');
const mon = (speciesId, level, moves) => ({ speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 900, atk: 600, def: 600, spa: 600, spd: 600, spe: 600 }, maxHP: 900, curHP: 900, exp: 0, moves: moves.map(mv), sprite: SP[speciesId].sprite, num: SP[speciesId].num });
const old = f => { try { return execFileSync('git', ['show', `${OFF}:${f}`], { cwd: ROOT, maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; } };
const story = { flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true }, vars: {} };
const play = async (at, region, run, vars = {}) => {
	const g = await startGame({ port: PORT, party: [mon('lapras', 255, ['surf', 'icebeam'])], at, region, story: { ...story, vars }, badges: ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO'], bag: { bicycle: 1 }, serve: OFF ? u => (/^\/overworld\/[\w-]+\.(js|json)$/.test(u) ? old(u.slice(1)) ?? 'export default 0' : null) : null });
	try { const w = new Walker(g, { log: process.env.LOG ? console.log : () => { }, moves: {} }); await w.settle(); await g.page.evaluate(async () => { const b = await import('/overworld/badges.js'); for (const r of ['HOENN', 'SINNOH']) for (const x of b.BADGES[r]) b.earn(r, x.id ?? x); }); await w.state(); await run(w, g.page); A(!g.page.errors.length, 'nothing threw', g.page.errors.slice(0, 4)); }
	catch (e) { A(false, 'played to the end', e.stack); } finally { await g.close(); }
};
/** One room of an Elite Four: `here` with its member `who`, `next` behind the door, `back` the way you came in. */
async function room(w, page, { name, here, who, next, back, flag }) {
	const only = { limit: m => [here, next, back].includes(m) };
	A((await w.state()).map === here, `in the room of ${name}`, w.at);
	let r = await w.to({ map: next }, only);
	if (!A(!r.ok && r.why === 'no way', `${name} unfought: the door at the back is shut`, [r.why, w.at.map])) return;
	r = await w.to({ map: back }, only); A(r.ok, 'the way back out is open', r.why);
	r = await w.to({ map: here }, only); w.shut.clear(); w.snaps.clear();
	r = await w.talk(here, who); const s = await w.state();
	A(r.ok && await page.evaluate(async f => (await import('/overworld/events.js')).getFlag(f), flag), `${name} beaten`, [r.why, s.map, w.says.slice(-3)]);
	w.shut.clear(); w.snaps.clear();
	r = await w.to({ map: next }, only); A(r.ok, 'the door has opened', [r.why, w.at.x, w.at.y]);
	r = await w.to({ map: here }, only); if (!r.ok) { r = await w.to({ map: here }, only); }
	w.shut.clear(); w.snaps.clear();
}
await play({ map: 'EverGrandeCity_SidneysRoom', x: 6, y: 10 }, 'hoenn', async (w, page) => {
	const here = 'MAP_EVER_GRANDE_CITY_SIDNEYS_ROOM', next = 'MAP_EVER_GRANDE_CITY_HALL1', back = 'MAP_EVER_GRANDE_CITY_HALL5', flag = 'FLAG_DEFEATED_ELITE_4_SIDNEY';
	await room(w, page, { name: 'SIDNEY', here, who: 'EventScript_Sidney', next, back, flag });
	// after the Hall of Fame the flag is cleared, and SIDNEY has been beaten all the same
	await page.evaluate(async f => (await import('/overworld/events.js')).clearFlag(f), flag);
	let r = await w.to({ map: back }, { limit: m => [here, back].includes(m) }); w.shut.clear(); w.snaps.clear();
	r = await w.to({ map: next }, { limit: m => [here, next].includes(m) });
	A(r.ok, 'after the Hall of Fame: open again, with nobody left to fight', [r.why, w.at.map, w.at.x, w.at.y]);
}, { VAR_ELITE_4_STATE: 1 });
const S = n => 'MAP_SINNOH_' + n;
await play({ map: 'SinnohPokemonLeague_AaronRoom', x: 6, y: 10 }, 'johkanto', async (w, page) => {
	await room(w, page, { name: 'AARON', here: S('POKEMON_LEAGUE_AARON_ROOM'), who: 'EventScript_Sidney', next: S('POKEMON_LEAGUE_BERTHA_ROOM'), back: S('POKEMON_LEAGUE_NORTH_POKEMON_CENTER_1F'), flag: 'FLAG_SINNOH_DEFEATED_ELITE_4_SIDNEY' });
}, { VAR_ELITE_4_STATE: 1 });
await play({ map: 'SinnohRoute209', x: 45, y: 15 }, 'johkanto', async (w, page) => {
	const up = async () => { await w.feet('go', [14, 13, 12].map(y => ({ d: 'up', x: 45, y }))); await w.settle(); return page.evaluate(() => [window.__ow.player.tx, window.__ow.player.ty, document.querySelector('#hud')?.textContent || '']); };
	const foot = await page.evaluate(async () => { const f = window.__feet, p = window.__ow.player; for (let i = 0; i < 6; i++) await f.tap('up', 20); return [p.tx, p.ty, [...document.querySelectorAll('body *')].map(e => e.childElementCount ? '' : e.textContent).find(t => /too slippery/.test(t)) || '']; });
	A(foot[1] === 15 && /bike/i.test(foot[2]), 'a muddy slope cannot be climbed on foot, and says why', foot);
	const bike = await up(); A(bike[1] < 15, 'and the BICYCLE gets up it', bike);
});
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
