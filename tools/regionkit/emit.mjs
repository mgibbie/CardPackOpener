// emit.mjs: one read map -> the map file, its scripts and its strings. `people` runs before the scenes' bodies are
// written away, `emit` after everything else.
import { Cursor, refuse } from './grammar.mjs';
import { STEP, isDoor, k } from './ground.mjs';
import { key } from './names.mjs';
import { Play, fresh } from './play.mjs';
import { Builder, TRUE, beaten, both, flagIs, not, plainFlag, readCond, startOf, together } from './states.mjs';
import { gateTiles } from './ways.mjs';
import { hider } from './scene.mjs';

const lbl = (u, w) => `${u.stem}_EventScript_${w}`;
const tileOp = (u, x, y, tile, impassable) => ({ op: 'setmetatile', x, y, tile, impassable });

/** `opens @x when all beaten`: the condition behind "all". */
export function openCond(u, o) {
	if (!o.all) return o.cond;
	const all = u.trainers.filter(t => t.row && !t.row.leader && !t.scene);
	if (!all.length) refuse(o.node, 'O5', 'this can never happen: nobody here fights');
	return both(...all.map(beaten));
}
/** Who is here now: run on coming in and after every script that changed something. */
function people(ctx, u) {
	const b = new Builder(ctx, u, lbl(u, 'People'), 'PEOPLE');
	for (const r of u.rows) {
		const ball = r.kind === 'item';
		if (ball && r.plain && !r.staged) { r.flag = r.own; continue; }
		if (r.kind === 'cast') { r.flag = hider(ctx, u, r); b.emit({ op: 'setflag', flag: r.flag }); continue; }
		if (r.cond.k === 'true' && !r.staged) continue;
		const own = plainFlag(not(r.cond));
		if (own && !r.staged && !ball) { r.flag = own; continue; }
		r.flag = r.temp ||= ctx.N.temp(u.path, r.words);
		if (r.cond.k === 'true') { b.emit({ op: 'clearflag', flag: r.flag }); continue; }
		const miss = b.fresh('Hidden');
		b.emit({ op: 'setflag', flag: r.flag }); if (ball) b.emit({ op: 'hideobj', who: r.local });
		b.test(r.cond, miss); b.emit({ op: 'clearflag', flag: r.flag }); if (ball) b.emit({ op: 'showobj', who: r.local });
		b.goto(miss); b.start(miss);
	}
	const g = u.ground;
	for (const o of u.opens || []) ctx.rep.guard(o.node, () => {
		const shut = b.fresh('Shut'), on = b.fresh('On'); o.cond = openCond(u, o);
		b.test(o.cond, shut); b.emit(...o.tiles.map(([x, y]) => tileOp(u, x, y, o.look ?? g.tile(x, y), false))); b.goto(on);
		b.start(shut); b.emit(...o.tiles.map(([x, y]) => tileOp(u, x, y, o.tile, true))); b.goto(on); b.start(on);
	});
	for (const s of u.switches || []) {
		const off = b.fresh('Off'), on = b.fresh('On');
		b.test(flagIs(s.flag), off);
		for (const [A, B] of s.looks) A.forEach(([x, y], i) => b.emit(tileOp(u, x, y, g.tile(...B[i]), g.closed(...B[i]))));
		b.goto(on); b.start(off);
		for (const [A] of s.looks) A.forEach(([x, y]) => b.emit(tileOp(u, x, y, g.tile(x, y), g.closed(x, y))));
		b.goto(on); b.start(on);
	}
	if (b.labels.size === 1 && !b.ops.length) return false;
	b.emit({ op: 'return' }); b.commit(); return true;
}
/** `state after X:` with `ground Y` under it. */
function looks(ctx, u, b) {
	for (const n of u.looks) ctx.rep.guard(n, () => {
		const c = new Cursor(n); c.i = 1; const no = c.eat('until') || c.eat('before'); if (!no && !c.eat('after') && !c.eat('if')) c.unknown();
		const x = readCond(ctx, u, c); c.done();
		const g = n.kids.find(m => /^ground$/i.test(m.toks[0]?.v)); if (!g || n.kids.length > 1) refuse(n, 'T2', 'under a state of a map write only: ground NAME');
		const w = new Cursor(g); w.i = 1; const own = w.words(), id = /^LAYOUT_/.test(own) ? own : `LAYOUT_${ctx.region.name}_${key(own)}`;
		if (!ctx.hasLayout(id)) refuse(g, 'W8', `no layout "${id}"`);
		const miss = b.fresh('Look'); b.test(no ? not(x) : x, miss); b.emit({ op: 'setmaplayout', layout: id }); b.goto(miss); b.start(miss);
		(u.usesLayouts ||= []).push(id); (u.states ||= []).push({ node: g, id, cond: no ? not(x) : x });
	});
}
function setup(ctx, u, hasPeople) {
	const b = new Builder(ctx, u, `${u.stem}_OnTransition`, 'SETUP');
	looks(ctx, u, b);
	if (hasPeople) b.emit({ op: 'call', label: lbl(u, 'People') });
	const enter = u.scenes.filter(s => s.enter && s.at);
	if (enter.length) {
		const v = ctx.N.tempVar('ENTER'), over = b.fresh('Go');
		b.emit({ op: 'setvar', var: v, value: 0 });
		enter.forEach((s, i) => {
			const miss = b.fresh('No'), yes = b.fresh('Yes');
			b.test(both(flagIs(s.flag, false), s.cond), miss);
			if (s.by) {
				b.emit({ op: 'getplayerxy', x: 'VAR_0x8004', y: 'VAR_0x8005' });
				for (const [x, y] of s.starts) { const off = b.fresh('Off'); b.branch({ var: 'VAR_0x8004', cmp: 'ne', value: x }, off); b.branch({ var: 'VAR_0x8005', cmp: 'ne', value: y }, off); b.goto(yes); b.start(off); }
				b.goto(miss); b.start(yes);
			}
			b.emit({ op: 'setvar', var: v, value: i + 1 }); b.goto(over); b.start(miss);
			u.onFrame.push({ var: v, value: i + 1, label: s.label });
		});
		b.goto(over); b.start(over);
	}
	if (b.labels.size === 1 && !b.ops.length) return;
	b.end(); b.commit(); u.setup = b.base;
}
/** Somebody who shuts a way says why and sends you one step back. */
function gates(ctx, u) {
	u.gates.forEach((g, i) => ctx.rep.guard(g.node, () => {
		const { tiles, back } = gateTiles(u, g), label = lbl(u, `Gate${i + 1}`), p = new Play(ctx, u, label, `GATE_${i + 1}`, {}), b = p.b, go = b.fresh('Open');
		b.test(not(g.cond), go); p.say(g.node, fresh(), g.line);
		b.emit({ op: 'move', who: 'LOCALID_PLAYER', steps: [{ dir: back, mode: 'walk' }] }); b.end(); b.start(go); b.end(); b.commit();
		g.tiles = tiles; g.label = label;
		for (const [x, y] of tiles) u.coords.push({ x, y, var: '', value: '0', label, node: g.node, gate: g });
	}));
}
function steps(ctx, u) {
	const mine = new Map();
	for (const s of u.scenes) if (s.step && s.at) ctx.rep.guard(s.node, () => {
		for (const { p: [x, y], label } of s.at) {
			const had = mine.get(k(x, y)) || [];
			for (const { s: o } of had) if (together(startOf(s), startOf(o))) refuse(s.node, 'S8', `two scenes start on (${x},${y}): ${o.title} and ${s.title}; write "after scene ${o.title}" on one, or conditions that are never both true`);
			for (const c of u.coords) if (c.x === x && c.y === y && (c.gate || c.door)) refuse(s.node, 'S8', `two scenes start on (${x},${y}): ${c.gate ? 'the way that is closed there comes first' : 'the hole there takes you away first'}; choose other tiles`);
			mine.set(k(x, y), [...had, { s, label, x, y }]);
		}
	});
	for (const list of mine.values()) {
		const [{ s, label, x, y }] = list;
		if (list.length === 1) { u.coords.push({ x, y, var: s.var, value: '0', label, node: s.node, scene: s }); continue; }
		// the engine plays the first row of a tile only: one script asks which of them it is
		const one = lbl(u, `On${x}x${y}`), b = new Builder(ctx, u, one, `ON_${x}_${y}`);
		for (const o of list) { const miss = b.fresh('Not'); b.test(startOf(o.s), miss); b.goto(o.label); b.start(miss); }
		b.end(); b.commit(); u.coords.push({ x, y, var: '', value: '0', label: one, node: s.node, scene: s });
	}
}

/** Rows for warps, and the numbers others use for them. */
export function warpRows(ctx) {
	for (const u of ctx.units) for (const d of u.doors) {
		const step = !d.tiles.every(([x, y]) => isDoor(u.ground.at(x, y)));
		d.step = step; d.row = u.warps.length;
		for (const [x, y] of d.tiles) if (!step) u.warps.push({ x, y, door: d });
		if (step && d.mate) for (const [x, y] of d.tiles) u.warps.push({ x, y, door: null });
	}
	for (const u of ctx.units) for (const d of u.doors) if (!d.mate && !d.step) {
		const t = d.target.unit, [x, y] = t.at(d.node, d.target.spot); let i = t.warps.findIndex(w => w.x === x && w.y === y);
		if (i < 0) { i = t.warps.length; t.warps.push({ x, y, door: null }); } d.land = i;
	}
	for (const u of ctx.units) for (const d of u.doors) if (d.step) ctx.rep.guard(d.node, () => {
		const t = d.target.unit, [x, y] = d.mate ? d.mate.tiles[0] : t.at(d.node, d.target.spot), [a, b] = d.tiles[0], label = lbl(u, `Step${a}x${b}`);
		u.scripts[label] = [{ op: 'warp', map: t.mapId, x, y, coord: true }, { op: 'end' }];
		for (const [p, q] of d.tiles) u.coords.push({ x: p, y: q, var: '', value: '0', label, node: d.node, door: d });
	});
}

const height = (u, x, y) => u.ground.height(x, y);
function objects(ctx, u) {
	return u.rows.map(r => {
		const x = r.x ?? 0, y = r.y ?? 0, seen = r.kind === 'trainer' || !!r.second;
		const o = {
			local_id: r.local, type: 'object', graphics_id: r.gfx, x, y, elevation: r.kind === 'cast' ? 3 : height(u, x, y),
			movement_type: `MOVEMENT_TYPE_${r.kind === 'berry' ? 'BERRY_TREE_GROWTH' : r.move}`, movement_range_x: r.rx, movement_range_y: r.ry,
			trainer_type: seen ? (r.allRound ? 'TRAINER_TYPE_SEE_ALL_DIRECTIONS' : 'TRAINER_TYPE_NORMAL') : 'TRAINER_TYPE_NONE', trainer_sight_or_berry_tree_id: String(r.sight || 0),
			script: r.label, flag: r.flag,
		};
		if (r.kind === 'cast') o.script = '0x0';
		if (r.kind === 'field') o.script = r.script;
		if (r.kind === 'berry') { o.script = 'BerryTreeScript'; o.trainer_sight_or_berry_tree_id = r.tree; }
		if (r.kind === 'item' && r.plain) { o.script = 'Common_EventScript_FindItem'; o.trainer_sight_or_berry_tree_id = ctx.T.itemSym(r.item); }
		return o;
	});
}
function mapFile(ctx, u) {
	const out = u.outdoor, cave = u.kind === 'cave';
	const m = {
		id: u.mapId, name: u.stem, layout: u.layoutId, music: u.music, region_map_section: `MAPSEC_${ctx.R}_${key(u.section)}`, requires_flash: u.dark, weather: `WEATHER_${u.weather}`,
		map_type: mapType(u), allow_cycling: out || cave, allow_escaping: cave, allow_running: true, show_map_name: out || cave, battle_scene: 'MAP_BATTLE_SCENE_NORMAL', title: u.title || u.path,
		connections: u.edges.length ? u.edges.map(e => ({ map: e.target.mapId, offset: e.offset, direction: { north: 'up', south: 'down', west: 'left', east: 'right' }[e.side] })) : null,
		object_events: objects(ctx, u),
		warp_events: u.warps.map(w => { const d = w.door; return { x: w.x, y: w.y, elevation: 0, dest_map: d ? d.target.unit.mapId : u.mapId, dest_warp_id: String(d ? (d.mate ? d.mate.row : d.land) : 0), ...(d ? {} : { inert: true }) }; }),
		coord_events: u.coords.map(c => ({ type: 'trigger', x: c.x, y: c.y, elevation: height(u, c.x, c.y), var: c.var, var_value: c.value, script: c.label })),
		bg_events: [
			...u.signs.map(s => ({ type: 'sign', x: s.x, y: s.y, elevation: 0, player_facing_dir: 'BG_EVENT_PLAYER_FACING_ANY', script: s.label, ...(s.facing ? { facing: s.facing } : {}), ...(s.flag ? { flag: s.flag, flagSet: s.flagSet } : {}) })),
			...u.hiddens.map(h => ({ type: 'hidden_item', x: h.x, y: h.y, elevation: 3, item: ctx.T.itemSym(h.item), flag: h.flag })),
		],
	};
	// a warp of the engine is always walked into, unless the map says that its tile decides
	const doors = (u.opens || []).flatMap(o => o.tiles.filter(([x, y]) => isDoor(u.ground.at(x, y)))); if (doors.length) m.shutWarps = doors.map(([x, y]) => `${x},${y}`);
	if (u.ground.climb.length) m.climb = u.ground.climb;
	if (u.snows) m.deepSnow = { areas: u.snows.flatMap(s => s.areas), ride: u.snows[0].ride };
	return m;
}
const KIND = { town: 'TOWN', city: 'CITY', route: 'ROUTE', sea: 'OCEAN_ROUTE', cave: 'UNDERGROUND', underwater: 'UNDERWATER' };
const mapType = u => `MAP_TYPE_${KIND[u.kind] || 'INDOOR'}`;

/** The second half: everything is read and said. Fills u.map, u.scriptFile, u.stringFile. */
export function emit(ctx, u) {
	const has = people(ctx, u); setup(ctx, u, has); gates(ctx, u); steps(ctx, u);
	const none = lbl(u, 'People');
	const scripts = { __map__: { ...(u.setup ? { onTransition: u.setup } : {}), onFrame: u.onFrame } };
	for (const [l, ops] of Object.entries(u.scripts)) scripts[l] = has ? ops : ops.filter(o => !(o.op === 'call' && o.label === none));
	u.scriptFile = scripts; u.stringFile = u.strings; u.map = mapFile(ctx, u);
}
export { STEP, TRUE };
