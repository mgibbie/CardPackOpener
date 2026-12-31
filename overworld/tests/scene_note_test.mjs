// scene_note_test.mjs — the page closed at any box, step, shop or battle of any script of any region.
//
// THE FAULT. What a script gives, takes and marks is saved at once; the script itself was not. So GRANNY's gift came again to
// whoever closed the page at the box that tells of it (the flag that says "given" is set after the box), and a gym's TM or a
// trainer's present never came to whoever closed it between the flag and the gift.
// THE CURE. The running script leaves a note in the story while it is half done (scene_note.js, events.js Cutscene._mark), and
// the next load goes on from there (ow_scenekeep.js; the reload itself, in a browser: scene_note_play_test.mjs).
//
// Here the game's own interpreter and its own story store play every script of KANTO, JOHTO, HOENN, JOHKANTO, SINNOH, UNOVA (and
// the later regions; not HOENN2, which is somebody else's) in many ways, a page is closed at every place each of them waits,
// and what was saved by then is loaded into a fresh game. What must hold, whatever the script says:
//   with a note:    gone on from it, everything ends as if the page had never been closed, no gift more and no gift less;
//   without one:    either nothing had been done yet, or nothing was left to do, or the player was being asked whether to go on.
//
//   node overworld/tests/scene_note_test.mjs [--list] [REGION ...]
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { ways } from './region_close_lib.mjs';

const OW = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), DATA = path.join(OW, 'data');
const args = process.argv.slice(2), LIST = args.includes('--list'), only = args.filter(a => !a.startsWith('--'));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };

// ---------- a page, and what it has saved ----------
let disk = {};
globalThis.localStorage = { getItem: k => (k in disk ? disk[k] : null), setItem: (k, v) => { disk[k] = String(v); }, removeItem: k => { delete disk[k]; } };
const quiet = console.warn; console.warn = () => {};
const Story = await import('../events.js');
const { lasts } = await import('../scene_note.js');
const KEY = 'magepunk_story', GIFTS = 'gifts';
const gifts = () => JSON.parse(disk[GIFTS] || '[]');
const log = x => { disk[GIFTS] = JSON.stringify([...gifts(), x]); };
const saved = () => Story.lastingStory() + '\n' + (disk[GIFTS] || '[]');   // what counts for good
const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); return (h ^ (h >>> 15)) >>> 0; };
const ASKS = /^(Script_)?(Choose|Select|Ask)|Menu$|Multichoice|PickMon|YesNo/;
const names = new WeakMap(); let nameless = 0;
const nameOf = ops => names.get(ops) || (names.set(ops, 'x' + nameless++), names.get(ops));

/** A game with one map in it. `seed`: how the player answers, always the same at the same place. */
function page(program, map, seed) {
	const cut = new Story.Cutscene();
	const person = () => ({ tx: 5, ty: 5, px: 80, py: 80, facing: 'down', hidden: false, moving: false });
	const people = new Map(), player = { ...person(), tx: 5, ty: 7, py: 112 };
	const npcById = who => { const k = String(who); if (!people.has(k)) people.set(k, person()); return people.get(k); };
	const flagOf = who => { const f = (map.object_events || []).find(o => o.local_id === who)?.flag; return f && f !== '0' ? f : null; };
	const g = { cut, pending: null, chose: false };
	const pick = n => { const f = cut._frame() || { ops: program, i: 0 }; return hash(`${seed}|${nameOf(f.ops)}|${f.i}`) % n; };
	const later = fn => { g.pending = fn; return 'wait'; };
	let seen = null;
	const keep = { did: false, due: () => false, meet: n => n, look(on) { seen = on ? saved() : null; }, moved() { const w = seen; seen = null; return w != null && w !== saved(); },
		write(at, screen) { Story.saveScene({ ...JSON.parse(JSON.stringify(at)), ...(screen && { owned: saved() }) }); } };
	g.ctx = {
		keep, dialog: { open() {}, blocking: false }, player, talker: npcById('talker'), npcById, strings: {}, common: {}, playerName: 'A', rivalName: 'B',
		giveItem: (id, n) => log(`item ${id} ${n}`), takeItem: (id, n) => log(`took ${id} ${n || 1}`), hasItem: () => pick(3) > 0, partyCount: () => 2,
		giveMon: (s, l) => log(`mon ${s} ${l}`), giveEgg: s => log(`egg ${s}`), giveDecor: d => log(`decor ${d}`), postgameLevel: () => 0,
		money: () => 999999, coins: () => 9999, giveMoney: n => log(`money ${n}`), spendMoney: n => log(`paid ${n}`), giveCoins: n => log(`coins ${n}`), spendCoins: n => log(`coins paid ${n}`),
		prompt: () => { g.chose = true; const v = pick(4) ? 1 : 0; return later(() => { Story.setVar('VAR_RESULT', v); cut.resume(); }); },
		multichoice: op => { if (!op.options?.length) return undefined; g.chose = true; const v = pick(op.options.length); return later(() => { if (op.onPick) op.onPick(v); else { Story.setVar('VAR_RESULT', v); cut.resume(); } }); },
		special: (name, store, op) => {
			if (ASKS.test(name)) g.chose = true;
			const answer = () => Story.setVar(store || 'VAR_RESULT', pick(3)), act = () => { answer(); if (lasts(op)) log(`special ${name}`); };
			const how = ASKS.test(name) ? 2 : lasts(op) ? pick(3) : 0;   // at once / at once, and then it tells of it / when its own screen is done
			if (how === 0) return act();
			if (how === 1) { act(); return later(() => cut.resume()); }
			return later(() => { act(); g.pending = () => cut.resume(); });
		},
		openMart: () => later(() => cut.resume()), decorMart: () => later(() => cut.resume()), slots: () => later(() => cut.resume()),
		rotateTiles: () => later(() => cut.resume()), animateFlash: () => later(() => cut.resume()), black() {},
		hideObj: who => { const f = flagOf(who); if (f && !/^FLAG_DECORATION_|^FLAG_HIDE_SECRET_BASE/.test(f)) Story.setFlag(f); },
		showObj: who => { const f = flagOf(who); if (f && /^EVENT_/.test(f)) Story.clearFlag(f); return pick(2) ? later(() => cut.resume()) : undefined; },
		joinPartner: (who, key) => log(`partner ${key}`), leavePartner: () => log('partner left'), hasPartner: () => pick(2) > 0,
		startBattle: (id, other, canLose) => { const lost = canLose && pick(2); return later(() => { for (const t of [id, other]) if (t) Story.setFlag('beaten_' + t); log(`battle ${id}`); Story.setVar('VAR_RESULT', canLose ? +lost : 1); cut.resume(); }); },
		wildBattle: s => { const v = pick(2) ? 4 : 1; return later(() => { log(`wild ${s}`); Story.setVar('VAR_RESULT', v); cut.resume(); }); },
		trainerDefeated: id => Story.getFlag('beaten_' + id), setTrainerFlag: (id, on) => (on ? Story.setFlag('beaten_' + id) : Story.clearFlag('beaten_' + id)),
		broke() { throw new Error('a scene broke off'); }, warpCheck: () => true,
	};
	/** Play on; `at` is told of every moment the script waits. false: it does not come to an end by itself. */
	g.play = at => {
		for (let n = 0; cut.cur && n < 260; n++) {
			const sub = cut.cur.sub; if (!sub) return false;
			at?.(cut.cur);
			g.chose = false;
			if (sub.kind === 'special' || sub.kind === 'battle') { const f = g.pending; g.pending = null; if (!f) return false; f(); }
			else for (let k = 0; k < 4000 && cut.cur && cut.cur.sub === sub; k++) cut.update(5);
			if (cut.cur?.sub === sub && !g.pending) return false;
		}
		return !cut.cur;
	};
	return g;
}
const load = d => { disk = { ...d }; Story.reloadStory(); };
/** The page is closed and opened again: the note's own way of being taken up, with what ow_scenekeep.js adds to it. */
function reopen(program, map, seed, d) {
	load(d); delete program.__tb__;
	Story.clearTempFlags(); for (const n of [1, 2, 3]) Story.setStrVarText(n, '');
	const note = Story.savedScene?.() || null, g = page(program, map, seed);
	const past = note?.owned != null && note.owned !== saved();
	if (note?.first && !past) { Story.dropScene(); return { note: null, g }; }
	return { note, g, go: () => g.cut.takeUp(program, note, g.ctx, null, past) };
}

const J = f => JSON.parse(fs.readFileSync(f));
const exists = f => fs.existsSync(f);
function mapsOf(region) {
	const out = [];
	for (const m of J(path.join(OW, 'map_regions.json'))[region] || []) {
		const s = path.join(DATA, 'scripts', m.name + '.json'), mp = [m.name + '_map.json', m.name + '.json'].map(n => path.join(DATA, 'maps', n)).find(exists);
		if (exists(s) && mp) out.push({ name: m.name, scripts: J(s), map: J(mp) });
	}
	return out;
}
const Fall = await import('../fallthrough.js'); await Fall.loadFallthroughData(async f => J(path.join(OW, f)));
const shared = Object.assign({}, ...['pokeblock_data.json', 'missing_labels_data.json', 'data/shared_scripts.json'].map(f => J(path.join(OW, f)).scripts));   // (as main.js loadShared lays them)

function tryRegion(region) {
	const r = { maps: 0, entries: 0, played: 0, closed: 0, half: new Map(), wrong: new Map(), endless: 0 };
	for (const { name, scripts, map } of mapsOf(region)) {
		r.maps++;
		const P = Fall.applyFallthrough(name, { ...shared, ...scripts }, !!map._crystal_tileset);
		for (const [l, ops] of Object.entries(P)) if (Array.isArray(ops)) names.set(ops, l);
		const evs = [...(map.object_events || []), ...(map.coord_events || []), ...(map.bg_events || [])].map(o => o.script);
		const frame = (P.__map__?.onFrame || []).map(x => (typeof x === 'string' ? x : x?.script || x?.label || x?.[2]));
		for (const entry of new Set([...evs, ...frame, ...evs.map(s => s + '.Script')])) {
			if (!Array.isArray(P[entry])) continue;
			r.entries++;
			const starts = new Map();
			for (const w of ways(P, entry, new Map(), 40)) { const s = [...w.assume].filter(([k]) => !/^VAR_RESULT|_NEVER$/.test(k)); starts.set(JSON.stringify(s.sort()), s); if (starts.size >= 12) break; }
			for (const from of starts.values()) for (const seed of [1, 2]) {
				load({}); delete P.__tb__;
				for (const [k, v] of from) if (k.startsWith('trainer ')) { if (v) Story.setFlag('beaten_' + k.slice(8)); } else if (typeof v === 'boolean') { if (v) Story.setFlag(k); } else Story.setVar(k, v === 'other' ? 77 : isNaN(+v) ? 1 : +v);
				const before = saved(), stops = [], g = page(P, map, seed);
				Math.random = () => (seed * 0.37) % 1;
				let done = false;
				try { g.cut.run(P, entry, g.ctx, null); done = g.play(cur => { const f = cur.frames.at(-1); stops.push({ d: { ...disk }, state: saved(), asks: g.chose, at: `${nameOf(f?.ops || P)}#${f ? f.i - 1 : 0}` }); }); } catch (e) { r.wrong.set(`${name} ${entry}: ${e.message}`, 1); continue; }
				if (!done) { r.endless++; continue; }
				r.played++;
				const end = saved(), endGifts = gifts(), endDisk = { ...disk };
				if (Story.savedScene?.()) r.wrong.set(`${name} ${entry}: its note outlived it`, 1);
				const tried = new Set();
				stops.forEach((s, i) => {
					if (s.state === before) return;
					const key = s.at + s.d[KEY] + (s.d[GIFTS] || ''); if (tried.has(key)) return; tried.add(key);
					r.closed++;
					let asked = false; for (let k = i; k < stops.length && stops[k].state === s.state; k++) asked = asked || stops[k].asks;
					const half = s.state !== end;
					const id = `${name} ${entry} closed at ${s.at}`;
					if (half && !asked) { const k = `${name} ${entry}`; if (!r.half.has(k)) r.half.set(k, new Set()); if (LIST) for (const x of damage(P, map, seed, entry, s.d, endGifts, endDisk).split(', ')) if (x) r.half.get(k).add(x); }
					const o = reopen(P, map, seed, s.d);
					if (!o.note) { if (half && !asked) r.wrong.set(id + ', no note', 1); return; }
					let ok = false; try { ok = o.go() && o.g.play(); } catch (e) { r.wrong.set(`${id}: ${e.message}`, 1); return; }
					if (!ok || saved() !== end) r.wrong.set(`${id}, taken up ${JSON.stringify(o.note.frames.map(f => [f.label || '(ops)', f.i]))}: ${ok ? `ends with ${gifts()} instead of ${endGifts}` : 'did not end'}`, 1);
				});
			}
		}
	}
	return r;
}
/** (--list) Without its note: spoken to again, does it give once more than two whole visits do, never, or take twice for once? */
function damage(P, map, seed, entry, d, want, endDisk) {
	// what can be begun at all (who has it may be gone, and what it lies on is laid once)
	const objs = l => (map.object_events || []).filter(o => o.script === l), laid = l => [...(map.coord_events || []).filter(e => e.script === l), ...(P.__map__?.onFrame || []).filter(e => e.label === l).map(e => ({ var: e.var, var_value: e.value }))];
	const there = l => (!objs(l).length && !laid(l).length) || objs(l).some(o => !Story.objectHiddenByFlag(o)) || laid(l).some(e => !e.var || e.var === '0' || Story.getVar(e.var) === parseInt(e.var_value, 10));
	const again = (l = entry) => { if (!there(l)) return; delete P.__tb__; const g = page(P, map, seed); try { g.cut.run(P, l, g.ctx, null); g.play(); } catch (e) { /* as far as it came */ } };
	const everyone = () => { for (const l of new Set([...(map.object_events || []), ...(map.coord_events || []), ...(map.bg_events || [])].map(o => o.script))) if (Array.isArray(P[l]) && l !== entry) again(l); again(); };
	const count = l => { const m = {}; for (const x of l) m[x] = (m[x] || 0) + 1; return m; };
	const story = () => { const s = JSON.parse(disk[KEY] || '{}'); return new Set([...Object.keys(s.flags || {}).filter(f => !/^(FLAG_TEMP_|EVENT_TEMP)/.test(f)), ...Object.keys(s.vars || {}).filter(v => /^(VAR_(?!RESULT|0x8|TEMP|LAST|FACING)|w[A-Z])/.test(v)).map(v => `${v}=${s.vars[v]}`)]); };
	load(endDisk); const meant = story(); again(); const twice = count(gifts()), meant2 = story();
	load(d); Story.dropScene?.(); again(); const have = count(gifts()), left = story(), once = count(want), out = [], lost = [];
	for (const k of new Set([...Object.keys(have), ...Object.keys(once)])) {
		const n = have[k] || 0, good = /^(item|mon|egg|decor|money|coins(?! paid)|partner(?! left)|wild|special) /.test(k), pays = /^(took|paid|coins paid) /.test(k);
		if (good && n > (once[k] || 0) && n > (twice[k] || 0)) out.push('TWICE ' + k);
		if (good && n < (once[k] || 0)) lost.push('LOST ' + k);
		if (pays && n > (once[k] || 0) && n > (twice[k] || 0)) out.push('PAID TWICE ' + k);
	}
	const gone = [...meant].filter(f => !left.has(f) && meant2.has(f) && !Story.getFlag(f));
	if (lost.length || gone.length) {   // ...unless somebody else in the room makes up for it
		everyone(); const all = count(gifts()), now = story(), never = gone.filter(f => !now.has(f));
		out.push(...lost.filter(l => !((all[l.slice(5)] || 0) >= once[l.slice(5)]))); if (never.length) out.push('NEVER SET ' + never.join(' '));
	}
	return out.join(', ');
}

const all = Object.keys(J(path.join(OW, 'map_regions.json'))).filter(r => r !== 'HOENN2');
const realRandom = Math.random;
for (const region of only.length ? only : all) {
	const t = Date.now(), r = tryRegion(region); Math.random = realRandom;
	if (!r.maps) continue;
	console.log(`${region}: ${r.maps} maps, ${r.entries} scripts, played ${r.played} ways (${r.endless} without an end), closed ${r.closed} times, half done in ${r.half.size} scripts, ${Date.now() - t} ms`);
	if (LIST) for (const [k, v] of r.half) if (v.size) console.log('   ', k, [...v].join(', '));
	A(r.wrong.size === 0, `${region}: closed anywhere, every script ends as if it had not been`, `${r.wrong.size}\n      ` + [...r.wrong.keys()].slice(0, LIST ? 400 : 12).join('\n      '));
}
if (!only.length) {   // what is no scene of ours any more, and what is sold again and again
	const give = { op: 'give', item: 'ITEM_POTION', n: 1 }, say = t => ({ op: 'msg', text: t });
	const gift = () => ({ __map__: {}, A: [say('Here.'), give, say('It is good.'), { op: 'setflag', flag: 'FLAG_GIVEN' }, { op: 'end' }] });
	const closedAt = (P, n) => { load({}); const at = [], g = page(P, {}, 1); g.cut.run(P, 'A', g.ctx, null); g.play(() => at.push({ ...disk })); return at[n]; };
	const half = closedAt(gift(), 1), o = reopen(gift(), {}, 1, half);
	A(!!o.note && o.go() && o.g.play() && gifts().length === 1 && Story.getFlag('FLAG_GIVEN'), 'the box after a gift: gone on from there');
	const P2 = gift(); P2.A.splice(1, 0, say('Wait.')); const c = reopen(P2, {}, 1, half);
	A(!!c.note && c.go() === false && !c.g.cut.cur && gifts().length === 1, 'a script that has been changed since does not go on in the middle of something else');
	const old = { ...half, [KEY]: JSON.stringify({ ...JSON.parse(half[KEY]), scene: undefined }) }, w = reopen(gift(), {}, 1, old);
	A(w.note === null && gifts().length === 1 && !Story.getFlag('FLAG_GIVEN'), 'a save from before there were notes is loaded as it is');
	const shop = { __map__: {}, A: [say('A drink?'), { op: 'removemoney', n: 200 }, give, say('It fell out.'), { op: 'end' }] };
	const drink = reopen(shop, {}, 1, closedAt(shop, 1)); shop.__tb__ = undefined;
	A(drink.note === null && gifts().length === 2, 'a machine that has given what was paid for owes nothing', JSON.stringify([drink.note, gifts()]));
	drink.g.cut.run(shop, 'A', drink.g.ctx, null); drink.g.play();
	A(gifts().length === 4, '...and sells another', JSON.stringify(gifts()));
}
console.warn = quiet;
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
