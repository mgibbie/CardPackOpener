// rows.mjs: what some or all of the maps add to the shared tables, the ledger and region.json.
import { refuse } from './grammar.mjs';
import { badFlag, norm } from './names.mjs';

/** Our rows of the shared tables. */
export function rowsOf(ctx, units) {
	const by = f => Object.fromEntries(units.map(u => [u.mapId, f(u)]).filter(e => e[1] !== undefined)), on = teamsOf(ctx, units);
	return {
		'data/map_index.json': by(u => u.stem), 'data/music_map.json': by(u => u.music),
		'data/scripts/_index.json': units.map(u => u.stem),
		'data/encounters.json': by(u => (u.wild.length ? Object.fromEntries(u.wild.map(g => [g.group, { rate: g.rate, ...(g.raw ? { raw: true } : {}), slots: g.slots }])) : undefined)),
		'data/trainer_teams.json': Object.fromEntries(on.map(t => [t, ctx.teams[t]])),
		'trades.json': { trades: Object.fromEntries(units.flatMap(u => u.trades.map(t => [t.id, t.row]))), npcs: Object.fromEntries(units.flatMap(u => u.trades.map(t => [t.who, t.id]))) },
		'map_regions.json': { [ctx.R]: units.map(u => ({ id: u.mapId, name: u.stem })).sort((a, b) => (a.id < b.id ? -1 : 1)) },
	};
}
/** The teams that stand in these maps; one that belongs to no single map goes with all. */
function teamsOf(ctx, units) {
	const here = new Set(units), out = new Set(ctx.trainers.filter(t => !here.has(t.unit)).map(t => t.id.replace(/^TRAINER_/, '')));
	return Object.keys(ctx.teams).filter(t => !out.has(t));
}
/** Every name of these maps that ends up in a save or as a file. */
export function namesOf(ctx, units) {
	const text = JSON.stringify(units.map(u => [u.scriptFile, u.map])), pick = re => [...new Set(text.match(re) || [])].sort();
	const flags = pick(new RegExp(`\\bFLAG_${ctx.R}_\\w+`, 'g'));
	for (const f of flags) if (badFlag(f)) refuse(ctx.region.node, 'P3', `the name ${f} means something of its own to the engine; use other words`);
	return {
		region: ctx.R, flags, vars: pick(new RegExp(`\\bVAR_${ctx.R}_\\w+`, 'g')), trainers: teamsOf(ctx, units).map(t => `TRAINER_${t}`).sort(),
		trades: units.flatMap(u => u.trades.map(t => t.id)).sort(), badges: Object.fromEntries(ctx.region.badges.map(b => [ctx.N.as(b.name), b.n])),
		maps: Object.fromEntries(units.map(u => [u.mapId, u.stem])), layouts: [...new Set(units.filter(u => u.ground.own).map(u => u.layoutId))].sort(),
	};
}
/** What the engine needs to know of the region as a whole: a row of overworld/regions_extra.json, shut until somebody opens it there. */
export function regionFile(ctx, units) {
	const r = ctx.region, a = r.arrive, u = units.includes(ctx.arriveUnit) ? ctx.arriveUnit : null;
	const led = new Map(); for (const x of units) for (const row of x.rows) if (row.leader) led.set(norm(x.badgeName || ctx.places.get(norm(x.place))?.unit.badgeName || ''), { row, u: x });
	return JSON.stringify({
		region: r.name, stem: r.stem, after: r.after, open: false,
		arrive: u ? { map: u.mapId, file: u.stem, x: a.at[0], y: a.at[1], captain: a.captainAt, label: `${u.path} (${r.stem})` } : null,
		badges: r.badges.map(b => { const l = led.get(norm(b.name)); return { name: b.name, flag: ctx.N.badge(b.n), map: l?.u.mapId || null, leader: l?.row.name || null }; }),
		fly: units.filter(x => x.fly).map(x => { const [fx, fy] = x.at(x.fly.node, x.fly.spot); return { name: x.path, map: x.mapId, x: fx, y: fy }; }),
		centers: units.flatMap(x => x.rows.filter(w => w.nurse).map(w => ({ map: x.mapId, x: w.x, y: w.y + 2 }))),
	}, null, '\t');
}
