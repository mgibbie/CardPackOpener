// b333ps_engine_test.mjs — b333ps simulator: what the engine should sound like (b333ps/js/engine.js engineOf), and
// that it is silent when the site's sounds are off. Node only: no sound is made here.
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const E = await import(pathToFileURL(path.resolve(HERE, '../..', 'b333ps/js/engine.js')).href);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, of = (o) => E.engineOf({ kind: 'car', top: 40, on: true, ...o });

{
	const rest = of({ speed: 0 }), pedal = of({ speed: 0, gas: 1 }), fast = of({ speed: 39, gas: 1 });
	A(rest.hz === E.ENGINE.IDLE && rest.vol === E.ENGINE.QUIET && pedal.vol > rest.vol && fast.vol > pedal.vol && fast.vol <= 1 && fast.hz > rest.hz * 2, 'at rest the engine idles quietly; the pedal makes it louder, and flat out it is loudest and highest', J([rest, pedal, fast]));
	// the note through the speeds: it climbs, and drops back at each of the three gear changes
	let drops = 0, was = 0, lowest = 1e9, highest = 0; const at = [];
	for (let v = 0; v <= 39.9; v += 0.1) { const hz = of({ speed: v, gas: 1 }).hz; if (hz < was - 5) { drops++; at.push(Math.round(v)); } was = hz; lowest = Math.min(lowest, hz); highest = Math.max(highest, hz); }
	A(drops === E.ENGINE.GEARS - 1 && J(at) === '[10,20,30]' && lowest === E.ENGINE.IDLE && highest < 200, 'the note climbs through four gears and drops back at each change (at a quarter, a half and three quarters of its top speed)', J({ drops, at, lowest, highest }));
	A(of({ speed: -6 }).hz === of({ speed: 6 }).hz && of({ speed: 400 }).hz < 200 && Number.isFinite(of({ speed: 5, top: 0 }).hz), 'backwards sounds as forwards does; past its top speed, or with no top speed, the note stays sane');
}
{
	const moped = E.engineOf({ kind: 'moped', speed: 10, top: 22, gas: 1 }), car = E.engineOf({ kind: 'car', speed: 10, top: 22, gas: 1 });
	A(Math.abs(moped.hz / car.hz - E.ENGINE.MOPED) < 1e-9 && moped.vol === car.vol, 'a moped has the same engine, higher');
	A(['bike', 'board', 'tank'].every((kind) => { const e = E.engineOf({ kind, speed: 10, gas: 1 }); return e.hz === 0 && e.vol === 0; }) && of({ speed: 10, gas: 1, on: false }).vol === 0, 'a bicycle and a skateboard have no engine, and a car nobody is in is switched off');
	const b = of({ speed: 20, gas: 1, boost: 1 }), n = of({ speed: 20, gas: 1 });
	A(b.hz > n.hz && b.vol > n.vol, 'a boost lifts the note and the volume');
}
{
	// the sounds are off (or nothing has been pressed yet): nothing is made at all
	let made = 0; const win = { AudioContext: class { constructor() { made++; throw new Error('no'); } }, document: { hidden: false } };
	const off = E.makeEngine({ enabled: () => false, unlocked: () => true }, win); off.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	const early = E.makeEngine({ enabled: () => true, unlocked: () => false }, win); early.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true });
	const hidden = E.makeEngine({ enabled: () => true, unlocked: () => true }, { ...win, document: { hidden: true } }); hidden.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true });
	A(made === 0 && [off, early, hidden].every((e) => { const s = e.state(); return s.muted && s.vol === 0 && s.skid === 0 && !s.live; }), 'with the site\'s sounds off, before the first press, or with the page out of sight: silent, and nothing is even made', J([off.state(), early.state(), hidden.state()]));
	const on = E.makeEngine({ enabled: () => true, unlocked: () => true }, win); on.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true, skid: true }); on.set({ kind: 'car', speed: 20, top: 40, gas: 1, on: true });
	A(made === 1 && !on.state().live && on.state().vol > 0, 'a browser that cannot make sound is asked once and then left alone; the game goes on', J({ made, state: on.state() }));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
