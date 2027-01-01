// region_close_lib.mjs: what is lost, and what is given twice, when somebody closes the page at any box of any script of a region.
//
// The game saves at once, and a page may be closed at every box, step or shop. So a script that hands something over and only
// writes it down after the next box gives it again (TWICE); and one that writes "this is done" first and sets the event the rest
// of the story waits for after the next box never sets it (LOST). Here every way through every script is walked, closed at every
// stop, opened again with what had been written by then, and all of the map's scripts are tried once more.
//
//   closings({ stem: { scripts, map } }) -> { entries, ways, faults: [text] }
//     scripts: the labels of data/scripts/<stem>.json, map: data/maps/<stem>_map.json
const TEMP = /(?:^|_)TEMP_|VAR_0x|VAR_RESULT|VAR_LAST|_NEVER$/;
const STOP = new Set(['msg', 'move', 'wait', 'multichoice', 'prompt', 'emote', 'openmart', 'black', 'warp']);
const GIVE = new Set(['give', 'givemon', 'givemoney', 'finditem']);

/** One way through `entry` from the state `from`; `plan` answers the forks (0 where it is silent). */
function run(P, entry, from, plan) {
	const st = new Map(from), ev = [], forks = [], assume = new Map(); let pi = 0, n = 0;
	const fork = k => { forks.push(k); return pi < plan.length ? plan[pi++] : (pi++, 0); };
	const ask = (key, values) => { if (/_NEVER$/.test(key)) return false; if (!st.has(key)) { const v = values[fork(values.length)]; st.set(key, v); if (key !== 'VAR_RESULT') assume.set(key, v); } return st.get(key); };
	const write = (key, v) => { st.set(key, v); if (!TEMP.test(key)) ev.push({ t: 'write', key, v }); };
	const stack = [[P[entry], 0, entry]], go = label => { if (P[label]) stack.push([P[label], 0, label]); };
	while (stack.length && n++ < 1500) {
		const f = stack.at(-1); if (f[1] >= f[0].length) { stack.pop(); continue; }
		const i = f[1]++, o = f[0][i], at = `${f[2]}#${i}`;
		if (STOP.has(o.op)) ev.push({ t: 'stop', at });
		if (GIVE.has(o.op)) { ev.push({ t: 'give', what: `${o.op} ${o.item || o.species || o.amount} x${o.count || 1}`, at }); if (o.op === 'finditem') ev.push({ t: 'stop', at }); }
		switch (o.op) {
			case 'setflag': write(o.flag, true); break;
			case 'clearflag': write(o.flag, false); break;
			case 'setvar': write(o.var, o.value); break;
			case 'copyvar': write(o.dst, o.src === 'VAR_DAYS' ? 'today' : st.get(o.src)); break;
			case 'takeitem': case 'removemoney': ev.push({ t: 'pay' }); break;
			case 'prompt': case 'checkmoney': st.set('VAR_RESULT', 1 - fork(2)); break;
			case 'multichoice': st.set('VAR_RESULT', fork(o.options.length)); break;
			case 'random': st.delete('VAR_RESULT'); break;
			case 'special': if (o.store) st.delete(o.store); break;
			case 'wildbattle': ev.push({ t: 'stop', at }); st.set('VAR_RESULT', fork(2) ? 4 : 1); break;
			case 'trainerbattle': case 'battle2': ev.push({ t: 'stop', at }); if (o.canLose) st.set('VAR_RESULT', fork(2)); for (const id of [o.a, o.b || o.args?.[0]]) if (id) write(`trainer ${id}`, true); break;
			case 'warp': case 'end': return { ev, forks, assume, st };
			case 'return': stack.pop(); break;
			case 'goto': stack.pop(); go(o.label); break;
			case 'call': go(o.label); break;
			case 'branch': {
				const c = o.cond; let yes;
				if (c.flag) yes = ask(c.flag, [!!c.state, !c.state]) === !!c.state;
				else if (c.trainer) yes = ask(`trainer ${c.trainer}`, [false, true]) === !!c.state;
				else if (c.var) {
					const to = c.value === 'VAR_DAYS' ? 'today' : c.value, v = ask(c.var, [to, 'other']), eq = String(v) === String(to), a = +v, b = +to;
					yes = c.cmp === 'eq' ? eq : c.cmp === 'ne' || isNaN(a) || isNaN(b) ? !eq : c.cmp === 'lt' ? a < b : c.cmp === 'gt' ? a > b : c.cmp === 'le' ? a <= b : a >= b;
				} else yes = fork(2) === 0;
				if (yes) { if (o.kind !== 'call') stack.pop(); go(o.label); }
			}
		}
	}
	return { ev, forks, assume, st };
}
export function* ways(P, entry, from, most) {
	const todo = [[]];
	for (let n = 0; todo.length && n < most; n++) {
		const plan = todo.pop(), r = run(P, entry, from, plan); yield r;
		for (let i = plan.length; i < r.forks.length; i++) for (let c = 1; c < r.forks[i]; c++) todo.push([...plan, ...Array(i - plan.length).fill(0), c]);
	}
}
/** Can whoever hides behind `flag` be there in the state `st`? The map's opening script decides who is. What that takes, or null. */
function shown(P, st, flag) {
	if (!flag) return new Map();
	const s = P.__map__?.onTransition;
	if (!TEMP.test(flag) || !s || !P[s]) return st.get(flag) === true ? null : new Map([[flag, false]]);
	for (const r of ways(P, s, st, 400)) if (r.st.get(flag) !== true) return r.assume;
	return null;
}

export function closings(maps) {
	const faults = new Map(); let entries = 0, count = 0;
	for (const { scripts: P, map } of Object.values(maps)) {
		const list = [], add = (script, flag) => { if (P[script] && !list.some(e => e.script === script && e.flag === flag)) list.push({ script, flag }); };
		for (const o of map.object_events || []) add(o.script, o.flag && o.flag !== '0' ? o.flag : null);
		for (const o of [...(map.coord_events || []), ...(map.bg_events || [])]) add(o.script, null);
		for (const x of [P.__map__?.onTransition, ...(P.__map__?.onFrame || [])]) add(typeof x === 'string' ? x : x?.script || x?.label || x?.[2], null);
		for (const e of list) {
			entries++; const seen = new Set();
			for (const r of ways(P, e.script, new Map(), 120)) {
				count++; const here = shown(P, r.assume, e.flag); if (!here) continue;   // nobody there to be spoken to
				const st = new Map([...here, ...r.assume]), got = []; let paid = false, wrote = 0;
				for (let i = 0; i < r.ev.length; i++) {
					const x = r.ev[i];
					if (x.t === 'write') { st.set(x.key, x.v); wrote++; } else if (x.t === 'give') got.push(x); else if (x.t === 'pay') paid = true;
					if (x.t !== 'stop' || (!wrote && !got.length && !paid)) continue;
					const key = `${x.at}|${[...st].map(a => a.join('=')).sort()}|${got.length}`; if (seen.has(key)) continue; seen.add(key);
					const want = new Set();
					for (const y of r.ev.slice(i + 1)) { if (y.t === 'write' && y.v === true && /EV_|BADGE|_GOT_/.test(y.key) && st.get(y.key) !== true) want.add(y.key); if (y.t === 'give') want.add(y.what); }
					const kept = new Map([...st].filter(([k]) => !TEMP.test(k)));
					for (const again of list) {
						if (!want.size && again !== e) continue;
						const back = shown(P, kept, again.flag); if (!back) continue;
						for (const q of ways(P, again.script, new Map([...back, ...kept]), 80)) {
							for (const y of q.ev) if (y.t === 'write' ? y.v === true : y.t === 'give') want.delete(y.key || y.what);
							if (again === e && !paid && got.length) { const pay = q.ev.findIndex(y => y.t === 'pay'); for (const g of got) { const j = q.ev.findIndex(y => y.t === 'give' && y.at === g.at); if (j >= 0 && (pay < 0 || pay > j)) faults.set(`TWICE ${g.what} (${g.at})`, x.at); } }
							if (!want.size && (!got.length || again !== e)) break;
						}
					}
					for (const w of want) { const id = `LOST ${w} (${e.script.replace(/_At\d+$/, '')})`; if (!faults.has(id)) faults.set(id, x.at); }
				}
			}
		}
	}
	return { entries, ways: count, faults: [...faults].map(([what, at]) => `${what}, closed at ${at}`).sort() };
}
