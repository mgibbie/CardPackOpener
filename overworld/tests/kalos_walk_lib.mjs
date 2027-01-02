// kalos_walk_lib.mjs — what the walks through KALOS share (kalos_walk_1_test.mjs and its followers): a walker that knows
// KALOS's flags and badges, and the run of a walk in legs. The walking itself is sinnoh_walk_lib.mjs: real key presses.
//   LEG=<name>       only that leg, from the save the leg before it left in SAVES
//   FROM=<name>      from that leg on             TO=<name>  up to and with that leg
//   SAVES=<dir>      keep the save at the end of every leg there (and read them for LEG / FROM)
//   FIXTURES=<dir>   those saves are read and written there instead
//   HALF=1           write the save the next walk starts from again (fixtures/kalos_walk_<n>.json)
//   ALL=1            also talk to everybody and read everything in the towns (`w.chat`), and say who cannot be reached
//   LOG=1            say everything that is said and fought
//   OWDATA_OVER=<dir> data files that wait to be copied over overworld/data lie over the ones there
//   SOFT=1           walk on after a step that failed (to see several at once)
//   SHOTS=<dir>      pictures of the great moments; SCENES=1 as well: a picture of every scene, at its first words and on
// ALOLA's walks (alola_walk_<n>_test.mjs) use it too: the region is the first word of the test's name.
// Covers the places of tools/regions/KALOS as they play, regions_extra.json, sailings.js, flydata.js.
import fs from 'fs';
import path from 'path';
import { startGame, Walker, ROOT, sleep } from './sinnoh_walk_lib.mjs';
import { loadMap } from '../../tools/audit_tile_reach.mjs';

const SAVES = process.env.SAVES || null, LOG = !!process.env.LOG, OVER = process.env.OWDATA_OVER ? path.resolve(process.env.OWDATA_OVER) : null;
let pass = 0, fail = 0, walking = false;   // (a step that fails ends the walk: nothing after it could be right)
export const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '\n      ' + String(typeof extra === 'string' ? extra : JSON.stringify(extra)).slice(0, 20000) : '')); if (walking && !process.env.SOFT) throw new Error('STOP'); } return !!c; };
const LAND = path.basename(process.argv[1]).split('_')[0];
export const REGION = LAND.toUpperCase();
export const K = n => `MAP_${REGION}_${n}`;                       // a map
export const EV = n => `FLAG_${REGION}_EV_${n}`;                  // something that has happened
export const SCENE = (place, n) => `VAR_${REGION}_SCENE_${place}_${n}=1`;   // a scene that has played
const data = (...rel) => { const own = OVER && path.join(OVER, ...rel); return JSON.parse(fs.readFileSync(own && fs.existsSync(own) ? own : path.join(ROOT, 'overworld/data', ...rel), 'utf8')); };

// A Champion of the regions before it, at the level they come at, whose party can learn every field move
const mv = id => ({ id, name: id.toUpperCase(), pp: 20, maxPp: 20 });
const mon = (speciesId, level, moves) => { const all = data('species_battle.json'), s = (all.species || all)[speciesId]; return { speciesId, name: speciesId.toUpperCase(), level, gender: 'M', friend: 70, types: ['Normal'], ivs: { hp: 15, atk: 15, def: 15, spa: 15, spd: 15, spe: 15 }, stats: { hp: 900, atk: 600, def: 600, spa: 600, spd: 600, spe: 600 }, maxHP: 900, curHP: 900, exp: 0, moves: moves.map(mv), sprite: s.sprite, num: s.num }; };
export const party = () => [mon('lapras', 255, ['surf', 'waterfall', 'whirlpool', 'strength']), mon('rhyperior', 250, ['flash', 'rocksmash', 'fly', ['HISUI', 'PALDEA'].includes(REGION) ? 'rockclimb' : 'cut'])];
// a field move and how many badges of the region (or which flag of its story) it asks for (regions_extra.json "gates"); ROCK SMASH asks for none
const GATES = { ...JSON.parse(fs.readFileSync(path.join(ROOT, 'overworld/regions_extra.json'), 'utf8')).find(r => r.region === REGION).gates };
GATES.rock = GATES.rocksmash ?? 0;
GATES.boulder = GATES.strength;
GATES.climb = GATES.rockclimb;

const legs = [];
export const leg = (name, run) => legs.push({ name, run });
const SIDES = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export class Kalos extends Walker {
	heard = new Map();   // map -> [what played there, its own track]
	async state() {
		const s = await super.state(), [vars, flags] = JSON.parse(s.sign);
		s.flags = new Set(flags); s.vars = Object.fromEntries(vars);
		// what plays here, once for every map: its own track
		if (!this.heard.has(s.map)) { const m = await this.page.evaluate(async () => { const F = window.__feet; if (F.busy()) return null; await F.frame(6); const [S, M] = [await import('/overworld/sound.js'), await import('/overworld/ow_music.js')]; const map = window.__ow.world.current.map; return F.busy() || window.__ow.player.surfing || !M.musicMap ? null : [map.id, S.bgmNow(), M.musicMap[map.id]]; }); if (m && m[0] === s.map) this.heard.set(s.map, m.slice(1)); }
		return s;
	}
	can(move) { if (move === 'ball') return true; if (move === 'boulder' && this.noShove) return false; const n = GATES[move]; return n != null && (n.flag ? !!this.at?.flags?.has(n.flag) : (this.at?.badges || 0) >= n); }
	/** The doors of a map, and with them the squares whose step carries you away by a script (a lift that has two ends of its own). */
	warps(m) {
		m.lifts ||= (data('maps', m.name + '_map.json').coord_events || []).filter(c => !c.var).flatMap(c => {
			const [o] = data('scripts', m.name + '.json').scripts?.[c.script] || data('scripts', m.name + '.json')[c.script] || [];
			return o?.op === 'warp' && o.coord ? [{ x: c.x, y: c.y, dest_map: 'MAP_DYNAMIC', to: { map: o.map, x: o.x, y: o.y } }] : []; });
		return m.lifts.length ? [...super.warps(m), ...m.lifts] : super.warps(m);
	}
	async knows(k) { const s = this.at; return k[0] === '#' ? s.own.includes(k.slice(1)) : k[0] === '@' ? this.has(k.slice(1)) : k.includes('=') ? String(s.vars[k.split('=')[0]] ?? 0) === k.split('=')[1] : s.flags.has(k); }
	async has(item) { return this.page.evaluate(async i => (await import('/overworld/bag.js')).count(i) > 0, item); }
	where() { const s = this.at; return s && [s.map, s.x, s.y]; }
	/** Do it, and these must be so after it that were not before: a flag, 'VAR=1', '#badge' or '@item'. `how`: a goal, or what to do */
	async gets(keys, how, what, opts = {}) {
		keys = [].concat(keys); await this.state();
		const had = []; for (const k of keys) if (await this.knows(k)) had.push(k);
		A(!had.length, `not yet: ${what}`, { had });
		const so = (s, k) => (k[0] === '@' ? true : k[0] === '#' ? s.own.includes(k.slice(1)) : k.includes('=') ? String(s.vars[k.split('=')[0]] ?? 0) === k.split('=')[1] : s.flags.has(k));
		const r = typeof how === 'function' ? await how() : await this.to(how, { until: keys.every(k => k[0] === '@') ? undefined : s => keys.every(k => so(s, k)), ...opts });
		await this.settle(opts.settle); await this.state();
		const not = []; for (const k of keys) if (!(await this.knows(k))) not.push(k);
		return A(!not.length, `${what} (${keys.map(k => k.replace(/^(FLAG|VAR)_[A-Z]+_(EV_|SCENE_)?/, '')).join(', ')})`, { not, why: r?.why, at: this.where(), said: this.says.slice(-4), shut: [...this.shut.keys()].slice(0, 12) });
	}
	/** Every way there is shut: tried, and turned back. */
	async cannot(what, goal, opts = {}) {
		const r = await this.to(goal, opts);
		return A(!r.ok && r.why === 'no way', 'cannot ' + what, { at: r.at && [r.at.map, r.at.x, r.at.y], why: r.why, said: r.said.slice(-2) });
	}
	/** A choke point: up to it and turned back; the game closed right there and opened again; and then every way to `goal` in the whole
	 *  region is tried, the choke itself once more among them (nothing is remembered as shut from before). */
	async choke(what, goal, opts = {}) {
		this.shut.clear(); const r = await this.to(goal, { ...opts, until: () => this.shut.size > 0 });
		A(r.why === 'until' || r.why === 'no way', 'cannot ' + what, { at: this.where(), why: r.why, said: r.said.slice(-2) });
		await this.reload(); this.shut.clear(); return this.cannot(what + ', nor after closing the game there', goal, opts);
	}
	/** A street of LUMIOSE without light: a shutter over its whole width (x1..x2, rows 0 and 1), to be seen and solid, and a word when you step up to it. */
	async shutter(map, x1, x2, name) {
		await this.goes({ map: K(map), x: x1, y: 3 }, 'up to the shutter of ' + name);
		const open = await this.page.evaluate((a, b) => { const out = [], w = window.__ow.world; for (let y = 0; y < 2; y++) for (let x = a; x <= b; x++) if ((w.gridAt(x, y) & 1023) !== 851 + y || !((w.gridAt(x, y) >> 10) & 3)) out.push([x, y]); return out; }, x1, x2);
		await this.shot('shutter_' + map);
		await this.feet('go', [{ d: 'up', x: x1, y: 2 }]); const l = await this.feet('settle'); this.note(l); await this.state();
		A(!open.length && /shutter/i.test(l.says.join(' ')) && this.at.y === 3, `the shutter of ${name} is down, and there to be seen`, { open, said: l.says, at: this.where() });
	}
	/** Healed at the CENTER of a town: from now on you wake there after a lost fight. */
	async rest(town) {
		await this.goes({ map: K(town + '_CENTER') }, 'into the CENTER of ' + town); await this.speak(K(town + '_CENTER'), 'Nurse', 'the nurse there', { settle: { pick: [['.', 'Yes']] } });
		const at = await this.page.evaluate(() => JSON.parse(localStorage.getItem('magepunk_healpoint_v1') || 'null')); A(at && (K('') + town).replace(/_/g, '') === ('MAP_' + at.map).toUpperCase().replace(/_/g, '').replace(/CENTER$/, ''), 'you will wake there', at);
	}
	/** The same street with its light again: nothing of the shutter is left, and you walk through where it was, and back. */
	async lifted(map, x1, x2, name) {
		const m = K(map); await this.goes({ map: m, x: [x1, x2], y: 0 }, 'through where the shutter of ' + name + ' was');
		const left = await this.page.evaluate((a, b) => { const out = [], w = window.__ow.world; for (let y = 0; y < 2; y++) for (let x = a; x <= b; x++) if ((w.gridAt(x, y) & 1023) === 851 + y || (w.gridAt(x, y) >> 10) & 3) out.push([x, y]); return out; }, x1, x2);
		await this.shot('lifted_' + map); A(!left.length, `the shutter of ${name} is up, over the whole width`, left);
	}
	async goes(goal, what, opts = {}) { const r = await this.to(goal, opts); return A(r.ok, what, { why: r.why, at: r.at && [r.at.map, r.at.x, r.at.y], said: r.said.slice(-3), shut: [...this.shut.keys()].slice(0, 12) }); }
	async speak(map, who, what, opts) { const r = await this.talk(map, who, opts); A(r.ok, what, { why: r.why, at: this.where() }); return { ...r, said: r.said || [] }; }
	/** Read what is on a wall or a table: stand by it (or on it, or before the counter it lies on), turn to it, press Z. */
	async look(map, x, y, opts = {}) {
		await this.state();
		const below = loadMap(map).map.bg_events?.some(b => +b.x === x && +b.y === y && b.facing === 'up');   // (only read from the front)
		let r = await this.to(below ? { map, x, y: y + 1 } : { map, x, y, next: true }, opts), on = null;
		if (!r.ok) { r = await this.to({ map, x, y }, opts); if (!r.ok) return r; on = this.at.facing; }
		const d = on || Object.entries(SIDES).find(([, [i, j]]) => this.at.x + i === x && this.at.y + j === y)[0];
		let l = await this.feet('talk', d, opts.settle || {});
		if (l.onto) l = await this.feet('talk', d, opts.settle || {});   // (to turn to it was to step on it: it is read from there as well)
		this.note(l); this.snaps.delete(map); await this.settle(opts.settle); await this.state();
		return { ok: !l.silent, why: l.silent ? 'nothing to read' : 'read', said: l.says };
	}
	/** A gym: its door, everyone on the way, the leader by hand; the badge must be new. */
	async badge(gym, who, n, id, name, by = null) {
		await this.goes({ map: gym }, `into ${name}'s gym`);
		if (by) await by();
		await this.gets(['#' + id, `FLAG_${REGION}_BADGE_${n}`], () => this.talk(gym, who, { max: 600 }), `${name} beaten: the ${id.toUpperCase()} BADGE`);
		const b = this.battles.filter(b => b.trainer).at(-1); A(b?.map === gym && b.foes.length >= 2, `${name} fought with a team`, b);
	}
	/** Ask a sailor at `spot`, find the row of the ferry's list and take it: by keys, for it is a drawn menu. */
	async sail(spot, row, what) {
		const map = this.at.map, r = await this.to({ map, x: spot[0], y: spot[1], next: true });
		const d = r.ok && Object.entries(SIDES).find(([, [x, y]]) => this.at.x + x === spot[0] && this.at.y + y === spot[1])[0];
		const got = r.ok && await this.page.evaluate(async (d, row) => {
			const F = window.__feet, M = await import('/overworld/ow_menukeys.js'); await F.turn(d); await F.tap('z', 3);
			for (let i = 0; i < 60 && !M.ferryMenu.open; i++) await F.tap('z', 3);
			const rows = M.ferryMenu.open ? M.ferryDests().map(x => x.label) : [], to = rows.findIndex(x => x.includes(row));
			if (to < 0) return { rows };
			for (let i = 0; i < 40 && M.ferryMenu.idx !== to; i++) await F.tap('down', 2);
			await F.tap('z', 4); return { rows, to };
		}, d, row);
		await this.settle(); await this.state();
		return A(got && got.to >= 0 && this.at.map !== map, what, { r: r.why, got, at: this.where() });
	}
	/** FLY, and the FLY MAP by keys: turned to the page the place is on, down to the place, and yes. `no`: it must not take you. */
	async flies(place, map, no = false) {
		const was = this.at.map, got = await this.page.evaluate(async map => {
			const F = window.__feet, { townMap: t } = await import('/overworld/ow_menustate.js'), { FLY, REGION_ORDER } = await import('/overworld/flydata.js');
			const page = REGION_ORDER.findIndex(r => FLY[r].some(p => p.map === map)), idx = page < 0 ? -1 : FLY[REGION_ORDER[page]].findIndex(p => p.map === map);
			await F.move('fly'); if (!t.open || idx < 0) return { open: t.open, page, idx };
			for (let i = 0; i < 20 && t.region !== page; i++) await F.tap('right', 3);
			for (let i = 0; i < 60 && t.idx !== idx; i++) await F.tap(t.idx < idx ? 'down' : 'up', 2);
			const at = [t.region, t.idx]; await F.tap('z', 4); const flash = t.flash; for (let i = 0; i < 4 && t.open; i++) await F.tap('x', 3); return { at, page, idx, flash };
		}, map);
		await this.settle(); await this.state(); this.snaps.clear();
		return no ? A(this.at.map === was, `no FLY to ${place} before you have been there`, { got, at: this.where() }) : A(was !== map && this.at.map === map, `FLY from ${was.replace(/^MAP_/, '')} to ${place}`, { got, at: this.where(), said: this.says.slice(-3) });
	}
	/** A picture (SHOTS) of the first moment this is so: the walk stands still for it. */
	async pose(name, when) {
		if (!process.env.SHOTS) return;
		const p = this.page;
		await p.evaluate((name, when) => { const is = new Function('return (' + when + ')()'), look = () => { if (is()) window.__hold = name; else requestAnimationFrame(look); }; look(); }, name, String(when));
		p.waitForFunction(n => window.__hold === n, { timeout: 120000 }, name).then(() => new Promise(r => setTimeout(r, 900))).then(() => this.shot(name)).catch(() => { }).then(() => p.evaluate(() => { window.__hold = false; })).catch(() => { });
	}
	/** Saved, closed and opened again: the same place, the same story. */
	async reload() { const r = await this.again(), k = s => [s.map, s.x, s.y, s.own.length, s.sign]; await this.eyes(); return A(JSON.stringify(k(r.was)) === JSON.stringify(k(r.now)), 'closed and opened again: nothing lost', { was: k(r.was).slice(0, 4), now: k(r.now).slice(0, 4) }); }
	/** A fight the story asks for, lost: nothing has happened yet, you wake where you were last healed, and may come again. */
	async loses(how, key, what) {
		const n = this.battles.length;
		if (typeof how === 'function') await how({ win: 'defeat' }); else await this.to(how, { settle: { win: 'defeat' }, until: () => this.battles.length > n });
		await this.settle(); await this.state(); this.snaps.clear(); this.shut.clear();
		const hp = await this.page.evaluate(() => window.__ow.party.map(m => m.curHP > 0));
		A(this.battles.length > n && !(await this.knows(key)) && hp.every(Boolean), `${what}: lost, and it is all still to do`, { fights: this.battles.length - n, at: this.where(), hp });
		return this.where();
	}
	/** The game closed in the middle of a fight the story asks for (how: a goal, or what begins it): opened again the fight
	 *  goes on where it was, and once it is won the scene ends as it should, `key` and all. */
	async closesIn(how, key, what, settle = {}) {
		A(!(await this.knows(key)), `not yet: ${what}`);
		await this.page.evaluate(() => { const b = window.__ow.battle; b.finish = () => { window.__inFight = b.active.info?.displayName || 'somebody'; }; });
		const p = (typeof how === 'function' ? how() : this.to(how)).catch(e => String(e));
		const t0 = Date.now(); let on = null; while (!on && Date.now() - t0 < 60000) { on = await this.page.evaluate(() => window.__inFight || null).catch(() => null); if (!on) await sleep(100); }
		if (!on) return A(false, `${what}: the fight never began`, this.where());
		await this.g.reload(); await p; this.snaps.clear(); this.shut.clear(); await this.eyes();
		const back = await this.page.evaluate(() => { const a = window.__ow.battle.active; return a && (a.info?.displayName || 'somebody'); });
		A(back === on, `${what}: the game closed in the middle of the fight, and the fight is still on`, { on, back, at: await this.page.evaluate(() => [window.__ow.world.current.map.id, window.__ow.player.x, window.__ow.player.y]) });
		await this.settle(settle); await this.state();
		return A(await this.knows(key), `${what}, won after all`, { at: this.where(), said: this.says.slice(-4) });
	}
	/** Talk to everybody and read everything on a map (ALL). `but`: scripts that are left alone. */
	async chat(map, but = null, opts = {}) {
		if (!process.env.ALL) return;
		const m = loadMap(map).map, away = [], no = [], quiet = [], settle = { pick: [...(opts.pick || []), ['.', 'x']], ...opts.settle }; let n = 0;
		await this.to({ map });
		for (const o of m.object_events) {
			if (!/EventScript_/.test(o.script || '') || /FindItem|CutTree|RockSmash|StrengthBoulder|BerryTree/.test(o.script) || but?.test(o.script)) continue;
			await this.state(); if (this.at.map !== map) await this.to({ map });
			if (!(await this.feet('find', o.script + '$'))) { away.push(o.script.split('Script_')[1]); continue; }
			const fights = this.battles.length, r = await this.talk(map, o.script + '$', { settle, ...opts });
			if (!r.ok && r.why === 'no answer' && this.battles.length > fights) r.ok = true, r.said = ["fought"];   // (fought and spoken to just now; where they stand, nobody can turn to them again)
			if (r.ok) n++; else no.push([o.script.split('Script_')[1], +o.x, +o.y, r.why]);
			if (r.ok && !r.said?.length && !r.log?.menus?.length) quiet.push(o.script.split('Script_')[1]);
		}
		for (const o of m.bg_events || []) {
			if (!o.script || but?.test(o.script)) continue;
			const r = await this.look(map, +o.x, +o.y, { settle, ...opts }); if (r.ok) n++; else no.push([o.script.split('Script_')[1], +o.x, +o.y, r.why]);
		}
		if (this.at.map !== map) await this.to({ map });
		A(!no.length, `${map.replace(K(''), '')}: ${n} people and signs answered`, no); if (quiet.length) console.log('    say nothing: ' + quiet.join(' ')); if (away.length) console.log('    not there now: ' + away.join(' '));
	}
	/** What the page itself keeps an eye on: lines wider than their box, a speaker who cannot be seen or turns his back, and (SCENES) a picture of every scene. Laid again after a reload. */
	async eyes() {
		if (!this.odd) { this.odd = { wide: [], lost: [], turned: [] }; await this.page.exposeFunction('__odd', (kind, what) => { this.odd[kind].push(what); }); } // kept here: the page forgets when it is closed
		if (process.env.SCENES && !this.camera) { this.camera = true; await this.page.exposeFunction('__snap', async n => { await this.shot(n).catch(() => { }); }); }
		await this.page.evaluate(async scenes => {
			const BC = await import('/site/ui/canvas.js'), c = document.createElement('canvas').getContext('2d'), stood = window.__stood ||= [], d = window.__ow.dialog, open = d.open; c.font = BC.font(21);
			d.open = function (...a) { const r = open.apply(this, a), g = window.__ow, m = g.player; stood.push({ text: (this.pages || []).flat().join(' '), me: [m.tx, m.ty, m.facing], near: [...g.npcs.list, ...g.trainers.list].filter(n => !n.hidden && Math.abs(n.tx - m.tx) + Math.abs(n.ty - m.ty) < 3).map(n => [n.tx - m.tx, n.ty - m.ty, n.facing]) }); const who = /^([A-Z][A-Z .É]+): /.exec(stood.at(-1).text)?.[1].normalize('NFD').replace(/[^A-Z ]/g, '').trim().replace(/ +/g, '_'), they = who && !/^(NORTH|SOUTH|EAST|WEST)$/.test(who) && g.cutscene.blocking ? [...g.npcs.list, ...g.trainers.list].filter(n => new RegExp(`_${who}(?![A-Z])`).test(n.ev?.local_id || '')) : [];
				// a call from afar is all right when the caller is in the picture for the next words, whoever says them
				const near = n => !n.hidden && Math.abs(n.tx - m.tx) < 8 && n.ty - m.ty > -3 && n.ty - m.ty < 3, seen = they.some(near), far = window.__far; window.__far = null;
				if (far && ![...g.npcs.list, ...g.trainers.list].some(n => new RegExp(`_${far.who}(?![A-Z])`).test(n.ev?.local_id || '') && near(n))) window.__odd('lost', far.what);
				// whoever you look at, and who speaks to you, looks back
				const at = who && { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[m.facing], he = at && they.find(n => !n.hidden && n.tx - m.tx === at[0] && n.ty - m.ty === at[1]);
				if (he && he.facing !== { up: 'down', down: 'up', left: 'right', right: 'left' }[m.facing]) window.__odd('turned', [g.world.current?.map?.id || '', stood.at(-1).text.slice(0, 50), `you ${m.tx},${m.ty} ${m.facing}`, he.facing]);
				if (they.length && !seen) window.__far = { who, what: [g.world.current?.map?.id || '', stood.at(-1).text.slice(0, 50), ...they.map(n => [n.tx - m.tx, n.ty - m.ty, n.hidden ? 'hidden' : ''].join(' '))] };
				for (const p of this.pages || []) for (const l of p) if (c.measureText(l).width > 452) window.__odd('wide', l); return r; };
			if (!scenes) return;
			const shot = window.__shots ||= {}; let last = '';
			const look = async () => {
				const g = window.__ow, text = g.cutscene.blocking && d.blocking && !window.__hold ? (d.pages || []).flat().join(' ') : '';
				if (text && text !== last) {
					last = text; const at = String(g.cutscene.runningLabels()[0] || 'x').replace(/_EventScript_/, '-').replace(/[^\w-]/g, ''), n = shot[at] = (shot[at] || 0) + 1;
					if (n === 1 || n % 3 === 0) { window.__hold = 'scene'; for (let i = 0; i < 60 && d.revealed < 90; i++) await new Promise(r => requestAnimationFrame(r)); await window.__snap('s_' + at.replace(/^(Kalos|Alola|Galar|Hisui)/, '') + '_' + String(n).padStart(2, '0')); window.__hold = false; }
				}
				requestAnimationFrame(look);
			}; look();
		}, !!process.env.SCENES);
	}
	/** Who stood where when this was last said: someone right before you, eye to eye; or (`beside`) someone at your side who looks the way you do. */
	async stood(said, what, beside = false) {
		const l = await this.page.evaluate(re => (window.__stood || []).filter(l => new RegExp(re).test(l.text)).at(-1), said), [dx, dy] = SIDES[l?.me[2]] || [], back = l && Object.keys(SIDES).find(k => SIDES[k][0] === -dx && SIDES[k][1] === -dy);
		const eye = l?.near.some(([x, y, f]) => x === dx && y === dy && f === back), side = l?.near.some(([x, y, f]) => Math.abs(x) === Math.abs(dy) && Math.abs(y) === Math.abs(dx) && f === l.me[2]);
		return A(!!eye && (!beside || !!side), what, l || 'never said');
	}
	/** The one who speaks and the others of the scene stand by you when this is said: `n` of them, no more than two steps off. */
	async company(said, n, what) {
		const l = await this.page.evaluate(re => (window.__stood || []).filter(l => new RegExp(re).test(l.text)).at(-1), said);
		return A(l?.near.length >= n, what, l || 'never said: ' + said);
	}
}

const KEEP = ['story', 'party_v1', 'bag_v1', 'badges_v1', 'pos_v1', 'flypoints', 'defeated_v1', 'collected_v1', 'dex_v1', 'region', 'settings', 'healpoint_v1', 'roamers_v1', 'phone_v1', 'ow_rev', 'local_owner_v1'].map(k => 'magepunk_' + k);
/** What the story of a save has come to: where it is, what has happened, its badges. (Who was fought on the way may differ.) */
const cameTo = s => { const st = JSON.parse(s.magepunk_story); return [JSON.parse(s.magepunk_pos_v1).map, ...Object.keys(st.flags).filter(k => /^FLAG_[A-Z]+_(EV_|BADGE_\d)/.test(k) && st.flags[k]).sort(), ...Object.keys(JSON.parse(s.magepunk_badges_v1).badges[REGION] || {}).sort()].join(' '); };
export const fixture = n => path.join(process.env.FIXTURES || path.join(ROOT, 'overworld/tests/fixtures'), `${LAND}_walk_${n}.json`);

/** Walk the legs declared with `leg`. `n`: which walk this is (it ends by comparing itself with fixtures/kalos_walk_<n>.json,
 *  the save the next one starts from, but the `end` of the last walk, with nobody after it); the first starts on the pier of VERMILION, the others from the fixture before it. */
export async function walk({ n, port, end = false }) {
	const only = process.env.LEG, from = process.env.FROM || only, first = from ? legs.findIndex(l => l.name === from) : 0, last = process.env.TO || only ? legs.findIndex(l => l.name === (process.env.TO || only)) : legs.length - 1;
	if (first < 0 || last < 0) throw new Error('no such leg');
	const file = l => path.join(SAVES, l + '.json'), saved = first > 0 ? file(legs[first - 1].name) : n > 1 ? fixture(n - 1) : null;
	const t0 = Date.now(), g = await startGame({
		// (data that waits may belong to a region that waits: it is open here, as it will be when the data is there)
		serve: OVER ? u => { if (u === '/overworld/regions_extra.json') return JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, u.slice(1)), 'utf8')).map(r => (r.region === REGION ? { ...r, open: true } : r))); const f = u.startsWith('/overworld/data/') && path.join(OVER, u.slice(16)); return f && fs.existsSync(f) ? fs.readFileSync(f) : null; } : null,
		port: +process.env.PORT || port, party: party(), at: { map: 'SSAnne_Exterior', x: 30, y: 20 }, region: 'kanto', saved: saved && JSON.parse(fs.readFileSync(saved, 'utf8')), shots: process.env.SHOTS ? path.resolve(process.env.SHOTS) : null,
		badges: ['KANTO', 'JOHTO', 'HOENN', 'JOHKANTO', 'SINNOH'],
		story: { flags: { intro_started: true, intro_greeted: true, intro_done: true, story_seeded: true, newgame_flags_seeded: true, rival_tier0_done: true, grand_champion: true, beat_red: true }, vars: {} },
		bag: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8].map(i => ['hm' + i, 1])),
	});
	const w = new Kalos(g, { log: LOG ? console.log : () => { }, region: REGION });
	try {
		await w.eyes();
		for (const l of legs.slice(first, last + 1)) {
			const t = Date.now(), k = w.stats.steps; console.log('--- ' + l.name);
			walking = true; await w.settle(); await l.run(w, await w.state()); walking = false;
			console.log(`    ${((Date.now() - t) / 1000).toFixed(0)} s, ${w.stats.steps - k} steps, ${w.at.badges} badges, ${w.at.map} ${w.at.x},${w.at.y}`);
			if (SAVES) { fs.mkdirSync(SAVES, { recursive: true }); fs.writeFileSync(file(l.name), JSON.stringify(await g.save())); }
		}
		if (last === legs.length - 1 && !end) {
			const s = await g.save();
			if (process.env.HALF) fs.writeFileSync(fixture(n), JSON.stringify(Object.fromEntries(KEEP.filter(k => k in s).map(k => [k, s[k]])), null, '\t') + '\n');
			const has = cameTo(s), kept = fs.existsSync(fixture(n)) ? cameTo(JSON.parse(fs.readFileSync(fixture(n), 'utf8'))) : 'no such save yet (HALF=1)';
			A(has === kept, 'the next walk starts from just where this one ends', { has, kept });
		}
		const odd = w.says.filter(t => /PLAYER[?]{2}|[?]{4}|[{}<>_]|undefined|null|\bTODO\b/.test(t));
		A(!odd.length, `nothing of the ${w.says.length} things said has a hole in it`, [...new Set(odd)].slice(0, 6));
		A(!w.odd.wide.length, 'every line fits its box', [...new Set(w.odd.wide)].slice(0, 8));
		w.odd.lost = w.odd.lost.filter(([, t]) => !w.afar?.test(t));
		A(!w.odd.lost.length, 'whoever speaks in a scene can be seen (at most two squares above you, two below)', w.odd.lost);
		w.odd.turned = w.odd.turned.filter(([, t]) => !w.aside?.test(t)); // words said past you, and meant so
		A(!w.odd.turned.length, 'whoever you look at and who speaks looks back at you', w.odd.turned);
		const stock = w.battles.filter(b => b.trainer && (b.name === 'Trainer' || !b.name));
		A(!stock.length, 'no trainer met is without a name or a team', stock.slice(0, 5).map(b => [b.map, b.foes]));
		const far = w.battles.filter(b => b.trainer).flatMap(b => b.foes.filter(([, l]) => !(l >= b.lead - 12 && l <= b.lead + 5)).map(f => [b.name, f, b.lead, b.map]));
		A(!far.length, `the ${w.battles.filter(b => b.trainer).length} trainers met are at the level of the party's best (12 below to 5 above)`, far.slice(0, 8));
		const scored = (m, tune) => { const rel = `scripts/${loadMap(m)?.map.name}.json`; try { return JSON.stringify(data(rel)).includes(`"${tune}"`); } catch { return false; } };
		const dumb = [...w.heard].filter(([m, [now, own]]) => m.includes(`_${REGION}_`) && (!own || (now !== own && !scored(m, now))));   // (a scene may put on a tune of its own: a feast)
		A(!dumb.length, `each of the ${[...w.heard.keys()].filter(m => m.includes(`_${REGION}_`)).length} places plays its own tune`, dumb.slice(0, 8));
		A(!g.page.errors.length, 'nothing threw', g.page.errors.slice(0, 5));
	} catch (e) { walking = false; if (e.message !== 'STOP') A(false, 'the walk went to its end', e.stack); console.log('    stopped on ' + w.at?.map + ' ' + w.at?.x + ',' + w.at?.y); await w.shot('stopped').catch(() => { }); } finally { await g.close(); }
	console.log(`${pass} passed, ${fail} failed  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
	process.exit(fail ? 1 : 0);
}
