// b333ps_coop_test.mjs — b333ps simulator, stage 8: played together (b333ps/js/coop.js, the relay's `say` in
// server/relay/room.mjs, and what orders.js learned). Node only.
//   the relay    what a member says goes to every OTHER member as it is, in the lobby, with no run; not to the one
//                who said it; nonsense, something too long, and a flood are dropped; a run's wire is not disturbed
//   where        each says where they are 15 times a second; the others are drawn between what was heard, a moment
//                behind; someone silent, or whose wire closed, is not shown; nonsense is ignored
//   who decides  a region's offers: the lowest seat in it still taking orders. The sky: the lowest seat here
//   the offers   a follower shows the maker's offers and makes none; to accept is to ask; the maker gives each offer
//                once; a refusal while following hides it on that phone only; a new maker carries on from the same list
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js'), CO = await imp('b333ps/js/coop.js'), RM = await imp('server/relay/room.mjs');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify, { COOP } = CO;

// ---------------------------------------------------------------- the relay's `say`
{
	const room = new RM.Room(), got = [[], [], []];
	for (const s of [0, 1, 2]) room.connect(s, 'p' + s, 0, (m) => got[s].push(m), () => {}, 1000);
	const says = (s) => got[s].filter((m) => m.k === 'say');
	room.message(1, { k: 'say', d: { t: 'p', x: 1.5, deep: { a: [1, 2] } } }, 1010);
	A(says(0).length === 1 && says(2).length === 1 && says(1).length === 0 && J(says(0)[0]) === J({ k: 'say', from: 1, d: { t: 'p', x: 1.5, deep: { a: [1, 2] } } }) && !room.run, 'what seat 1 says goes to seats 0 and 2 as it is, with who said it; not back to seat 1; and no run is needed', J(says(0)));
	room.message(1, { k: 'say' }, 1020); room.message(1, { k: 'say', d: 'text' }, 1020); room.message(1, { k: 'say', d: null }, 1020); room.message(1, { k: 'say', d: { big: 'x'.repeat(RM.ROOM.SAY_MAX) } }, 1020);
	A(says(0).length === 1, 'nothing, a string, or something longer than ' + RM.ROOM.SAY_MAX + ' characters is dropped');
	for (let i = 0; i < 200; i++) room.message(2, { k: 'say', d: { i } }, 2000 + i);
	const flood = says(0).filter((m) => m.from === 2).length;
	A(flood === RM.ROOM.SAY_PER_S, 'a flood: only ' + RM.ROOM.SAY_PER_S + ' a second from one member are passed on', String(flood));
	room.message(2, { k: 'say', d: { late: 1 } }, 3100);
	A(says(0).filter((m) => m.from === 2).length === flood + 1, 'and a second later they are heard again');
	room.message(9, { k: 'say', d: { x: 1 } }, 3200);
	A(says(0).length === flood + 2, 'someone who is not a member says nothing');
	room.disconnect(2);
	room.message(0, { k: 'say', d: { bye: 1 } }, 3300);
	A(says(1).some((m) => m.d.bye === 1) && !says(2).some((m) => m.d.bye === 1), 'a member who has gone hears no more');
	// a Descent run in the same room is untouched by it
	room.message(0, { k: 'start', seed: 5, rev: 1 }, 3400);
	const before = got[1].filter((m) => m.k !== 'say').length;
	room.message(0, { k: 'say', d: { mid: 1 } }, 3410);
	A(room.run && !room.run.over && got[1].some((m) => m.k === 'run') && got[1].filter((m) => m.k !== 'say').length === before && says(1).some((m) => m.d.mid === 1), 'in a run it is passed on too, and the run\'s own wire is not disturbed');
}

// ---------------------------------------------------------------- three players on a wire
{
	let t = 0; const wires = [], C = [];
	const send = (from) => (d) => { const text = J(d); wires.push({ from, d: JSON.parse(text), len: text.length }); };
	for (const s of [0, 1, 2]) C.push(CO.makeCoop({ seat: s, name: ['alice', 'bob', 'carol'][s], send: send(s), now: () => t }));
	const events = [[], [], []];
	const flush = () => { for (const w of wires.splice(0)) for (const s of [0, 1, 2]) if (s !== w.from) events[s].push(...C[s].receive(w.from, w.d)); };
	const me = (s, more) => ({ region: 'pawtucket', x: 10 * s, z: 0, yaw: 0, v: 0, foot: null, called: false, day: 3 + s, clock: 100 * (s + 1), kind: 'car', colour: '#c6cbd1', ...more });
	let sent = 0, longest = 0;
	const step = (n, pose) => { for (let i = 0; i < n; i++) { t += 1000 / 60; for (const s of [0, 1, 2]) C[s].tick(pose(s, i)); sent += wires.length; for (const w of wires) longest = Math.max(longest, w.len); flush(); } };
	step(60, (s) => me(s));
	A(Math.abs(sent / 3 - 15) <= 1 && longest < 200, 'each says where they are 15 times a second, in under 200 characters', J([sent / 3, longest]));
	A(J(C[0].peers.map((p) => p.name)) === J(['bob', 'carol']) && J(C[2].peers.map((p) => p.seat)) === J([0, 1]) && events[0].filter((e) => e.k === 'hello').length === 2 && events[0][0].name === 'bob', 'everyone has heard of everyone else, once each ("bob is here")', J(events[0]));
	// moving: bob drives +Z at 20 m/s; alice sees him between what she heard, a moment behind
	let bz = 0; step(120, (s) => (s === 1 ? me(1, { z: (bz += 20 / 60), yaw: 0, v: 20 }) : me(s)));
	const seen = C[0].seen(1), lag = bz - seen.z;
	A(Math.abs(seen.x - 10) < 0.01 && lag > 0.5 && lag < 6 && seen.v === 20, 'bob at 45 mph is drawn ' + lag.toFixed(1) + ' m behind where he is now: where he said he was, a moment ago', J(seen));
	let smooth = true, was = seen.z; for (let i = 0; i < 30; i++) { step(1, (s) => (s === 1 ? me(1, { z: (bz += 20 / 60), v: 20 }) : me(s))); const z = C[0].seen(1).z; if (z < was - 1e-9 || z - was > 1.2) smooth = false; was = z; }
	A(smooth, 'and he glides: never backwards, never a jump, though he is heard only every fourth tick');
	// turning through north: the short way round
	step(8, (s) => (s === 1 ? me(1, { z: bz, yaw: 3.1 }) : me(s))); step(4, (s) => (s === 1 ? me(1, { z: bz, yaw: -3.1 }) : me(s)));
	const yaw = C[0].seen(1).yaw; A(Math.abs(yaw) > 3 || Math.abs(Math.abs(yaw) - Math.PI) < 0.2, 'a turn past due south goes the short way round, not all the way back', String(yaw));
	// on foot
	step(12, (s) => (s === 1 ? me(1, { z: bz, foot: { x: 12, z: bz + 3, yaw: 1 } }) : me(s)));
	const f = C[0].seen(1);
	A(f.foot && Math.abs(f.foot.x - 12) < 0.01 && Math.abs(f.z - bz) < 0.5, 'out of the car: he is where he walks, and his car stays where he left it', J(f));
	// who decides
	A(C[0].maker('pawtucket') === 0 && C[1].maker('pawtucket') === 0 && C[2].maker('pawtucket') === 0 && C[1].maker('providence') === -1, 'the offers in Pawtucket are made by the lowest seat there: alice');
	A(C[0].host() === 0 && C[2].host() === 0 && C[0].sky() === null && C[1].sky().day === 3 && Math.abs(C[1].sky().clock - C[0].peers.length * 0 - 100) <= 8 && C[2].sky().day === 3, 'the sky is the host\'s: bob and carol have alice\'s day 3 and her clock', J([C[1].sky(), C[2].sky()]));
	step(12, (s) => (s === 0 ? me(0, { region: 'providence' }) : me(s)));
	A(C[1].maker('pawtucket') === 1 && C[2].maker('pawtucket') === 1 && C[0].maker('providence') === 0 && C[0].maker('pawtucket') === 1 && C[1].host() === 0, 'alice drives to Providence: bob makes Pawtucket\'s offers now, alice Providence\'s; she is still the host');
	step(12, (s) => (s === 0 ? me(0, { region: 'providence' }) : s === 1 ? me(1, { called: true }) : me(s)));
	A(C[2].maker('pawtucket') === 2 && C[1].maker('pawtucket') === 2, 'bob calls it a day: carol makes them');
	// offers, asks and grants go only where they should
	for (const e of events) e.length = 0;
	C[2].offers('pawtucket', [{ id: 4 }]); C[0].offers('pawtucket', [{ id: 9 }]); C[1].offers('pawtucket', [{ id: 8 }]); flush();
	A(J(events[1]) === J([{ k: 'offers', list: [{ id: 4 }] }]) && events[0].length === 0 && events[2].length === 0, 'only the maker\'s list is taken, and only by those in that region', J(events));
	for (const e of events) e.length = 0;
	C[1].ask('pawtucket', 4); flush(); C[2].grant('pawtucket', 1, 4, true); flush();
	A(J(events[2]) === J([{ k: 'ask', from: 1, id: 4 }]) && J(events[1]) === J([{ k: 'grant', id: 4, ok: true }]) && events[0].length === 0, 'an ask is heard by the maker alone; the answer by the one who asked', J(events));
	// nonsense
	const bad = [null, 5, 'x', {}, { t: 'p' }, { t: 'p', x: 'a', z: 1, y: 0 }, { t: 'p', x: 1e9, z: 0, y: 0 }, { t: 'p', x: NaN, z: 0, y: 0 }, { t: 'q', r: 'pawtucket', id: 'x' }, { t: 'o', r: 'pawtucket', list: 'x' }, { t: 'zz' }];
	const before = J(C[2].peers); let quiet = true; for (const d of bad) for (const from of [1, -1, 7, 2, 1.5]) if (C[2].receive(from, d).length) quiet = false;
	A(quiet && J(C[2].peers) === before, 'nonsense from the wire, or from a seat that is not one, changes nothing');
	C[2].receive(1, { t: 'p', r: 'pawtucket', x: 1, z: 2, y: 0, l: 'tank', o: 'red', n: 'x'.repeat(500), d: -4, k: 'q' });
	const odd = C[2].peers.find((p) => p.seat === 1);
	// (which car it is drawn as: a plain word is kept for the page to look up; anything else is none, and the page draws the hatchback)
	C[2].receive(1, { t: 'p', r: 'pawtucket', x: 1, z: 2, y: 0, l: 'car', o: '#d9432f', s: 'grcorolla', n: 'bob' }); const shaped = C[2].peers.find((p) => p.seat === 1).shape;
	C[2].receive(1, { t: 'p', r: 'pawtucket', x: 1, z: 2, y: 0, l: 'car', o: '#d9432f', s: '<img src=x>', n: 'bob' }); const junk = C[2].peers.find((p) => p.seat === 1).shape;
	C[2].receive(1, { t: 'p', r: 'pawtucket', x: 1, z: 2, y: 0, l: 'tank', o: 'red', n: 'x'.repeat(500), d: -4, k: 'q' });
	A(shaped === 'grcorolla' && junk === '' && C[2].peers.find((p) => p.seat === 1).shape === '', 'a player says which car theirs is drawn as; a word that is not a plain one, or none, is none');
	A(odd.kind === 'car' && odd.colour === '#c6cbd1' && odd.name.length === 40, 'a vehicle that is not one is a car; a colour that is not one is the hatchback\'s; a name is cut to 40');
	// silence, and a closed wire
	t += COOP.STALE + 100; step(1, (s) => (s === 1 ? null : me(s)) || me(1));
	C[0].lobby([{ seat: 0, name: 'alice' }, { seat: 1, name: 'bob' }]);
	A(!C[0].peers.some((p) => p.seat === 2) && C[0].seen(2) === null, 'a member whose wire has closed is gone at once');
	{ // a car that went into the river is heard going down (water.js), and drawn so
		let tt = 5000; const sent = [], a = CO.makeCoop({ seat: 0, name: 'alice', send: (m) => sent.push(m), now: () => tt }), b = CO.makeCoop({ seat: 1, name: 'bob', send: () => {}, now: () => tt });
		const say = (under) => { sent.length = 0; for (let i = 0; i < 12 && !sent.some((m) => m.t === 'p'); i++) { tt += 20; a.tick({ region: 'pawtucket', x: 5, z: 6, yaw: 0, v: 0, foot: null, called: false, day: 1, clock: 0, kind: 'car', colour: '#c6cbd1', shape: 'yaris', under }); } const m = sent.find((q) => q.t === 'p'); b.receive(0, m); return m; };
		const dry = say(0), drySeen = b.seen(0).under, wet = say(1.5); tt += 400; const seen = b.seen(0), silly = say(99); b.receive(0, { ...silly, w: 'x' }); tt += 400;
		A(dry.w === 0 && drySeen === 0 && wet.w === 1.5 && seen.under > 0 && seen.under <= 1.5 && silly.w === 4 && b.seen(0).under >= 0 && b.seen(0).under <= 4, 'a car going down in the river says how far under it is, and the others see it there; nonsense is not believed', J([dry.w, wet.w, seen.under, silly.w]));
	}
	const lone = CO.makeCoop({ seat: 3, name: 'dee', send: () => {}, now: () => t }); lone.receive(0, { t: 'p', r: 'pawtucket', x: 0, z: 0, y: 0, n: 'alice' }); t += COOP.STALE + 1; lone.tick(me(3));
	A(lone.peers.length === 0 && lone.seen(0) === null && lone.maker('pawtucket') === 3 && lone.host() === 3, 'and one who has said nothing for ' + COOP.STALE / 1000 + ' s is not shown, and decides nothing');
}

// ---------------------------------------------------------------- the offers, shared
{
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan), you = { x: plan.start.x, z: plan.start.z };
	const M = OR.makeOrders(R, plan, P, 5), F = OR.makeOrders(R, plan, P, 77), G = OR.makeOrders(R, plan, P, 78);
	const asks = []; for (const o of [F, G]) { o.follow = true; o.askFor = (id) => asks.push([o === F ? 'F' : 'G', id]); }
	const wire = () => JSON.parse(J(M.offersOut()));
	F.offersIn(wire()); G.offersIn(wire());
	const same = (a, b) => a.length === b.length && a.every((o, i) => o.id === b[i].id && o.from === b[i].from && o.to.b === b[i].to.b && o.pay === b[i].pay && o.what === b[i].what && o.far === b[i].far && o.to.street === b[i].to.street);
	A(M.offers.length === 2 && same(F.offers, M.offers), 'a follower\'s phone shows the maker\'s offers: the same restaurants, doors and pay', J(wire()));
	for (let i = 0; i < 1200; i++) { M.tick(you); F.tick(you); }
	A(M.offers.length === 3 && F.offers.length === 2, 'the maker\'s offers come and age; a follower makes none of its own');
	const lifeWas = F.offers.map((o) => o.life); for (let i = 0; i < 60; i++) F.tick(you);
	A(J(F.offers.map((o) => o.life)) === J(lifeWas) && F.clock === 1260, 'and does not age the ones it shows (its day\'s clock still runs)');
	F.offersIn(wire()); G.offersIn(wire());
	const id = M.offers[0].id, asked = F.accept(id, you);
	A(asked && asked.asked === true && asked.from === M.offers[0].from && F.now === null && J(asks) === J([['F', id]]) && F.accept(M.offers[1].id, you) === null, 'to accept, a follower asks: nothing is in hand yet, and it cannot ask for two at once', J(asks));
	G.accept(id, you);
	// the maker hears F first, then G
	const first = M.pull(id), second = M.pull(id);
	const gotF = F.grant(id, !!first, you), gotG = G.grant(id, !!second, you);
	A(first && !second && gotF && F.now === gotF && F.now.from === first.from && F.now.to.b === first.to.b && F.now.pay === first.pay && F.now.par > 0 && gotG === null && G.now === null && G.asked === null && !M.offers.some((o) => o.id === id), 'the maker gives it once: the first to ask has the order in hand, the second is told no, and it is off the maker\'s phone', J([!!first, !!second]));
	F.offersIn(wire()); G.offersIn(wire());
	A(!F.offers.some((o) => o.id === id) && !G.offers.some((o) => o.id === id) && F.grant(id, true, you) === null, 'and off everyone\'s; an answer nobody is waiting for does nothing');
	// refusing while following
	const rid = G.offers[0].id; G.refuse(rid); G.offersIn(wire());
	A(!G.offers.some((o) => o.id === rid) && M.offers.some((o) => o.id === rid) && G.offers.length === M.offers.length - 1, 'a follower who refuses one no longer sees it; the maker and the others still do');
	// nonsense for a list
	const keep = F.offers.length; F.offersIn('x'); A(F.offers.length === keep, 'a list that is not one is ignored');
	F.offersIn([null, { id: 0, f: 0, b: P.homes[0], pay: 5, life: 60 }, { id: 5, f: 999, b: P.homes[0], pay: 5, life: 60 }, { id: 6, f: 0, b: -1, pay: 5, life: 60 }, { id: 7, f: 0, b: P.restaurants[0].b, pay: 5, life: 60 }, { id: 8, f: 0, b: P.homes[0], pay: -5, life: 60 }, { id: 9, f: 0, b: P.homes[0], pay: 5, life: 0 }, { id: 500, f: 1, b: P.homes[1], pay: 6.1, life: 90.4 }]);
	A(F.offers.length === 1 && F.offers[0].id === 500 && F.offers[0].pay === 6 && F.offers[0].life === 90 && F.offers[0].from === P.restaurants[1], 'an offer with no such restaurant, a door that is not a home, or pay or time that are not, is left out', J(F.offers.map((o) => o.id)));
	// the maker goes: a follower carries on from the list it has
	G.offersIn(wire()); const had = G.offers.map((o) => o.id); G.follow = false; G.askFor = null; G.offers.length = 1;
	for (let i = 0; i < 600; i++) G.tick(you);
	A(G.offers.length >= 2 && G.offers.slice(1).every((o) => o.id > Math.max(...had, 500 * 0)) && new Set(G.offers.map((o) => o.id)).size === G.offers.length, 'when the maker leaves, the next one makes offers from the same list on, with numbers nobody has used', J([had, G.offers.map((o) => o.id)]));
	const mine = G.accept(G.offers[0].id, you);
	A(mine && !mine.asked && G.now === mine, 'and accepts its own at once');
	// alone, nothing has changed
	const S = OR.makeOrders(R, plan, P), s0 = S.offers[0], got = S.accept(s0.id, you);
	A(got && !got.asked && S.now.from === s0.from && S.follow === false && S.refuse(S.offers[0].id) && S.hidden.size === 0, 'played alone, accepting and refusing are what they were');
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
