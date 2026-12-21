// rainbowpets_pvp_server_test.mjs — RAINBOW PETS ONLINE on the REAL server handler (server/mp.mjs over sqlite;
// server/rpets_pvp.mjs): the lobby (a code, a team of 3 to 5 Pets, computer seats, ready, start), the match the SERVER
// plays (each player sees their own hand and nobody else's; an action out of turn or illegal is refused; the computer
// seats play themselves), the clock (out of time: the turn is passed; gone: a concession), and the finished match's
// recipe, which rebuilds the same match.
//   node overworld/tests/rainbowpets_pvp_server_test.mjs
import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { DatabaseSync } from 'node:sqlite';
import { buildSync } from 'esbuild';
import * as R from '../../rainbowpets/js/rules.js';
import { RPVP_PROTOCOL, RP, cleanTeam, cleanAction, tagSeats } from '../../server/rpets_pvp.mjs';

process.env.MP_GC_RATE = '0';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../');
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + JSON.stringify(extra).slice(0, 700) : '')); } };
let clock = 1_800_000_000_000;
globalThis.__msurvClock = () => clock;

try {
	const sqlite = new DatabaseSync(':memory:');
	sqlite.exec('CREATE TABLE mp_store (key TEXT PRIMARY KEY, value TEXT, updated_at INTEGER)');
	const MP_DB = { prepare(sql) { const st = sqlite.prepare(sql); const b = []; const api = { bind(...a) { b.length = 0; b.push(...a); return api; }, async first() { return st.get(...b) ?? null; }, async run() { const r = st.run(...b); return { meta: { changes: r.changes } }; }, async all() { return { results: st.all(...b) }; } }; return api; } };
	const bundle = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-rpvp-')), 'mp.bundle.mjs');
	buildSync({ entryPoints: [path.join(ROOT, 'server/mp.mjs')], bundle: true, platform: 'node', format: 'esm', outfile: bundle, banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" }, logLevel: 'silent' });
	const { default: handler } = await import(pathToFileURL(bundle).href);
	let ipN = 0;
	const api = async (action, body = {}, token) => {
		const res = await handler(new Request('http://localhost/api/mp', { method: 'POST', headers: { 'content-type': 'application/json', 'cf-connecting-ip': '10.7.' + (1 + (ipN >> 8 & 0xff)) + '.' + (1 + (ipN++ & 0xff)), ...(token ? { authorization: 'Bearer ' + token } : {}) }, body: JSON.stringify({ action, ...body }) }), { MP_DB });
		return { status: res.status, ...(await res.json()) };
	};
	const row = (k) => { const r = sqlite.prepare('SELECT value FROM mp_store WHERE key = ?').get(k); return r ? JSON.parse(r.value) : null; };
	const P = {};
	for (const name of ['rpann', 'rpbob', 'rpcyd']) {
		const tok = (await api('register', { username: name, password: 'rp-pass-' + name })).token;
		// (flake, 2026-12-08: the server allows a user 60 rpvp-sync and 80 rpvp-act calls in a 10 second window. A match
		// that happens to run long (teams are 6 Pets now) passed that, was told "slow down" for the rest of the window, and
		// the loop driving it gave up before the match ended: "it plays to the end" failed about 1 run in 30. A refused
		// call now waits for the next window and is sent again.)
		P[name] = { tok, call: async (a, b = {}) => {
			for (let i = 0; ; i++) {
				const r = await api(a, { pv: RPVP_PROTOCOL, ...b }, tok);
				if (!r || r.error !== 'slow down' || i >= 3) return r;
				await new Promise((res) => setTimeout(res, 10_000 - (Date.now() % 10_000) + 150));
			}
		} };
	}
	const { rpann: ann, rpbob: bob, rpcyd: cyd } = P;
	const TEAM = { ann: ['p1', 'p3', 'p4', 'p5'], bob: ['p10', 'p11', 'p12'], cyd: ['p13', 'p18', 'p26'] };   // (Pets of the roster: the 12 in the game)
	// NO PET IS LOCKED BEHIND PACKS (owner, 2026-12-13: "No cards in rainbow pets should be locked behind the packs we should
	// start with all cards"; before, an account had 6 starters and this create was refused with a 403 until its packs
	// gave it Narbubble and Palee). None of these accounts has opened a pack or has a collection row at all.
	{
		const none = sqlite.prepare("SELECT COUNT(*) AS n FROM mp_store WHERE key LIKE 'rpcol:%'").get().n;
		const r0 = await bob.call('rpvp-create', { size: 2, cpus: 1, team: TEAM.bob });
		A(none === 0 && ['p11', 'p12'].every((id) => TEAM.bob.includes(id)) && r0.status === 200 && r0.lobby && !r0.error, 'an account that has opened no pack plays a team with Narbubble and Palee online: no Pet is locked behind packs', r0);
		await bob.call('rpvp-leave', { id: r0.lobby && r0.lobby.id });
	}

	// ---------- what the page may send
	A(cleanTeam(['p1', 'p3', 'p4']) && !cleanTeam(['p1', 'p3']) && !cleanTeam(['p1', 'p1', 'p3']) && !cleanTeam(['p1', 'p3', 'zz']) && !cleanTeam('p1'), 'a team: 3 to 6 Pets, none twice');
	// (the owner with the game's maker, 2026-12-08: "lets just do 12"; the Pets with no finished card are not in the game)
	A(R.ROSTER.length >= 12 && R.petById('p2') && R.petById('p48') && !cleanTeam(['p1', 'p3', 'p2']) && !cleanTeam(['p1', 'p3', 'p48']) && !cleanTeam(['p1', 'p3', 'p45']) && !!cleanTeam(['p7', 'p8', 'p9']) && !!cleanTeam(['p15', 'p16', 'p17']), 'only the Pets of the roster: a team with a Pet whose card is not done (Watermelon Friends, Mega Dino, Narwhey) is refused; the third printing plays (rules 15-17)');
	// (the game's maker, 2026-12-08: a team is 6 Pets)
	A(R.TEAM_SIZE === 6 && cleanTeam(['p1', 'p3', 'p4', 'p5', 'p6', 'p10']).length === 6 && cleanTeam(['p1', 'p3', 'p4', 'p5', 'p6', 'p10', 'p11']).length === 6, 'a team of 6 is taken whole (a 7th Pet is dropped)');
	A((({ t, pet, slot, card, evil }) => t === 'paint' && pet === 'a0' && slot === 1 && card === 'a12' && evil === undefined)(cleanAction({ t: 'paint', pet: 'a0', slot: 1, card: 'a12', evil: 'x' })) && Object.keys(cleanAction({ t: 'paint', pet: 'a0', slot: 1, card: 'a12', evil: 'x' })).length === 4 && cleanAction({ t: 'nuke' }) === null && cleanAction({ t: 'paint', slot: 99 }).slot === undefined, 'an action is kept to the fields the engine reads');

	// ---------- the lobby
	A((await api('rpvp-mine', { pv: RPVP_PROTOCOL })).status === 401, 'online play needs an account');
	A((await api('rpvp-mine', { pv: 0 }, ann.tok)).status === 409, 'an out-of-date page is told to reload');
	let r = await ann.call('rpvp-create', { size: 3, cpus: 1, team: ['p1'] });
	A(r.status === 400, 'a team of 1 is refused', r);
	r = await ann.call('rpvp-create', { size: 3, cpus: 1, team: TEAM.ann, opts: { whiteClear: true, bogus: true }, level: 'easy' });
	A(r.lobby && /^[A-Z2-9]{5}$/.test(r.lobby.code) && r.lobby.size === 3 && r.lobby.cpus === 1 && r.lobby.level === 'easy' && JSON.stringify(r.lobby.opts) === '{"whiteClear":true}', 'the host makes a 3-seat lobby with one computer painter and an optional rule', r);
	const lid = r.lobby.id, code = r.lobby.code;
	A((await bob.call('rpvp-join', { code: 'ZZZZZ', team: TEAM.bob })).status === 404, 'a wrong code finds nothing');
	r = await bob.call('rpvp-join', { code, team: TEAM.bob });
	A(r.lobby && r.lobby.players.length === 2 && !r.lobby.players[1].ready, 'bob joins with the code (not ready yet)');
	A((await cyd.call('rpvp-join', { code, team: TEAM.cyd })).status === 409, 'the lobby is full (2 people + 1 computer)');
	A((await bob.call('rpvp-start', { id: lid })).status === 403, 'only the host starts');
	A((await ann.call('rpvp-start', { id: lid })).status === 400, 'not while someone is not ready');
	// (the owner, 2026-12-21: "The finish also needs to show in game for all players": the server puts each painter's finishes
	// worn, from THEIR account, into the match: ann owns a Polychrome Beeza (p1) and wears it; bob owns a Foil Narbubble (p11) but
	// has chosen to wear her Plain; neither can wear a finish they do not own)
	const putCol = (u, g, wear) => sqlite.prepare('INSERT INTO mp_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').run('rpcol:' + u, JSON.stringify({ rev: 1, fv: 2, g, l: {}, packs: 1, paid: 0, free: true, sold: 0, pend: null, kit: { teams: [], wear, fv: 2, at: Date.now() - 1000 }, at: Date.now() }), Date.now());
	putCol('rpann', { 'p1:3': 1 }, { p3: 2 }); putCol('rpbob', { 'p11:1': 1 }, { p11: 0 });
	await bob.call('rpvp-update', { id: lid, ready: true });
	r = await ann.call('rpvp-start', { id: lid });
	A(r.lobby && r.lobby.started, 'everyone ready: the match starts', r);
	const m = row('rpvp:' + lid).m;
	A(JSON.stringify(m.setup.seats[0].wear) === JSON.stringify({ p1: 3 }) && !m.setup.seats[1].wear && !m.setup.seats[2].wear, "the match's setup has each painter's finishes worn, decided from their own account: ann's Polychrome Beeza (not the Holo she chose for a Pet she has no Holo of); bob's Narbubble Plain, as he chose; the computer's Plain", m.setup.seats.map((x) => x.wear || null));
	A(m.setup.seats.length === 3 && m.setup.seats[2].cpu === 'easy' && m.setup.seats[2].pets.length === R.TEAM_SIZE && new Set(m.setup.seats[2].pets).size === R.TEAM_SIZE && m.setup.seats[2].pets.every((p) => R.playable(p)) && m.setup.seats[2].pets.filter((p) => !TEAM.ann.includes(p) && !TEAM.bob.includes(p)).length === Math.min(R.TEAM_SIZE, R.ROSTER.length - TEAM.ann.length - TEAM.bob.length), 'the computer painter gets a team of 6 of the roster: the Pets nobody else has first (all 6, once the roster has enough), then ones another painter has too');

	// ---------- the match the server plays
	const sa = (await ann.call('rpvp-sync', { id: lid, n: -1 })).match, sb = (await bob.call('rpvp-sync', { id: lid, n: -1 })).match;
	A(sa.seat === 'a' && sb.seat === 'b' && sa.view.players[0].hand && sa.view.players[1].hand === null && sb.view.players[1].hand && sb.view.players[0].hand === null, 'each player sees their own hand, and only a count of the others');
	A(!JSON.stringify(sa).includes('"deck":[') && !sa.recipe, 'no decks, and no recipe until it is over');
	A(sa.view.pets.a0.wear === 3 && sb.view.pets.a0.wear === 3 && !sb.view.pets.b1.wear, "every painter sees ann's Polychrome Beeza on the table (bob too); bob's Plain Narbubble wears nothing", [sa.view.pets.a0.wear, sb.view.pets.a0.wear, sb.view.pets.b1.wear]);
	const local = () => R.replay({ setup: row('rpvp:' + lid).m.setup, actions: row('rpvp:' + lid).m.actions });
	let S = local();
	// (a throw is held for RP.THROW_MS by the server: the test's clock is moved past it)
	const air = async (id) => { const m = row('rpvp:' + id).m; if (m && (m.hold || 0) > clock) clock = m.hold + 1; };
	// (the seed is the server's own: when the computer went first and threw at a person holding a Newspaper, the match
	// waits on that person's answer; they let it land, and then it is a person's turn)
	for (let k = 0; k < 40; k++) {
		await air(lid); S = local();
		if (S.pending && !R.playerOf(S, R.toAct(S)).cpu) await (R.toAct(S) === 'a' ? ann : bob).call('rpvp-act', { id: lid, n: -1, a: { t: 'let' } });
		else if (R.playerOf(S, R.toAct(S)).cpu) await ann.call('rpvp-sync', { id: lid, n: -1 });
		else break;
	}
	A(!R.curPlayer(S).cpu && !S.pending, 'whoever is to move is a person (the computer moves at once when it is its turn)', { cur: R.curPlayer(S).seat, pending: S.pending });
	{
		const turnSeat = R.curPlayer(S).seat, me = turnSeat === 'a' ? ann : bob, other = turnSeat === 'a' ? bob : ann;
		r = await other.call('rpvp-act', { id: lid, n: -1, a: { t: 'pass' } });
		A(r.refused === 'it is not your turn', 'an action out of turn is refused, and nothing changes', r.refused);
		const c = R.playerOf(S, turnSeat).hand.find((x) => S.cards[x].c !== 'N');   // (a color card: a Newspaper is refused for being one)
		r = await me.call('rpvp-act', { id: lid, n: -1, a: { t: 'paint', pet: (turnSeat === 'a' ? 'b0' : 'a0'), slot: 0, card: c } });
		A(r.refused === 'you can only paint your own Pets', 'an illegal action is refused with the reason the engine gives', r.refused);
		r = await me.call('rpvp-act', { id: lid, n: -1, a: { t: 'pass' } });
		A(!r.refused && r.match.n >= 1, 'a pass is taken, and the computer plays its own turn at once when it is next', r.match.n);
	}
	// play it out: the people move a Pet when they can, else pass (the computer plays itself); it ends
	for (let k = 0; k < 600; k++) {
		await air(lid);
		const st = local(); if (st.over) break;
		const seat = R.toAct(st); if (!seat) break;
		const who = seat === 'a' ? ann : seat === 'b' ? bob : null;
		if (!who) { await ann.call('rpvp-sync', { id: lid, n: -1 }); continue; }
		const a = st.pending ? { t: 'let' } : (R.legal(st, seat).find((x) => x.t === 'move') || { t: 'pass' });
		await who.call('rpvp-act', { id: lid, n: -1, a });
	}
	S = local();
	const fin = (await ann.call('rpvp-sync', { id: lid, n: -1 })).match;
	A(S.over && fin.over && fin.recipe && fin.recipe.actions.length === row('rpvp:' + lid).m.actions.length, 'the match ends, and its recipe comes with the end', fin.over);
	A(JSON.stringify(R.replay(fin.recipe)) === JSON.stringify(S), 'the recipe rebuilds the very same match (a replay of it)');

	// ---------- every throw takes 4 seconds, and the server holds the table for them (the game's maker, 2026-12-08 and 12-09)
	{
		// (a match where ann, to move, can throw a color while bob holds a Newspaper: found with the engine, then given to the server as a match under way)
		const seats = [{ name: 'rpann', pets: TEAM.ann.slice() }, { name: 'rpbob', pets: TEAM.bob.slice() }];
		let found = null;
		for (let i = 0; i < 400 && !found; i++) {
			const setup = { seed: 'air' + i, seats: seats.map((x) => ({ ...x, pets: x.pets.slice() })), opts: {} }, T = R.newMatch(setup), actions = [];
			for (let k = 0; k < 40 && !T.over && !found; k++) {
				const seat = R.toAct(T), L = R.legal(T, seat);
				const th = seat === 'a' && !T.pending && R.playerOf(T, 'b').hand.some((c) => T.cards[c].c === 'N') && L.find((x) => x.t === 'throw');
				if (th) { found = { setup, actions: actions.slice(), th }; break; }
				const a = L.find((x) => x.t === 'paint') || R.idleAction(T);
				if (R.act(T, seat, a)) break; actions.push([seat, a]);
			}
		}
		const put = async () => {
			const r0 = await ann.call('rpvp-create', { size: 2, cpus: 0, team: TEAM.ann }), l = r0.lobby.id;
			await bob.call('rpvp-join', { code: r0.lobby.code, team: TEAM.bob }); await bob.call('rpvp-update', { id: l, ready: true }); await ann.call('rpvp-start', { id: l });
			const lb = row('rpvp:' + l); lb.m.setup = found.setup; lb.m.actions = found.actions.slice(); lb.m.at = clock;
			sqlite.prepare('UPDATE mp_store SET value = ? WHERE key = ?').run(JSON.stringify(lb), 'rpvp:' + l);
			return l;
		};
		const len = (l) => row('rpvp:' + l).m.actions.length, now = (l) => R.replay({ setup: row('rpvp:' + l).m.setup, actions: row('rpvp:' + l).m.actions });
		A(!!found, 'the test finds a match where a throw meets a Newspaper');
		const l = await put(), n0 = len(l), t0 = clock;
		r = await ann.call('rpvp-act', { id: l, n: -1, a: found.th });
		A(!r.refused && len(l) === n0 + 1 && row('rpvp:' + l).m.hold === t0 + RP.THROW_MS && RP.THROW_MS === 4000 && r.match.view.pending && r.match.view.pending.ask === 'b', 'ann throws: the throw is taken, the table is held for 4 seconds, and bob (a Newspaper in hand) is asked', { refused: r.refused, hold: row('rpvp:' + l).m.hold - t0 });
		clock = t0 + 1000;
		r = await ann.call('rpvp-act', { id: l, n: -1, a: { t: 'pass' } });
		A(/a throw is in the air/.test(r.refused || '') && r.wait === 3000 && len(l) === n0 + 1, '1 second later ann' + "'" + 's next action is refused: a throw is in the air (3 seconds to go), nothing changes', r.refused);
		r = await bob.call('rpvp-act', { id: l, n: -1, a: { t: 'pass' } });
		A(/a throw is in the air/.test(r.refused || '') && len(l) === n0 + 1, 'and so is anything of bob' + "'" + 's that is not his answer');
		r = await bob.call('rpvp-act', { id: l, n: -1, a: { t: 'let' } });
		A(!r.refused && len(l) === n0 + 2 && !now(l).pending, 'his answer is taken at once (he lets it land)');
		const turn = R.toAct(now(l)), mover = turn === 'a' ? ann : bob;
		r = await mover.call('rpvp-act', { id: l, n: -1, a: R.idleAction(now(l)) });
		A(/a throw is in the air/.test(r.refused || '') && len(l) === n0 + 2, 'the throw has landed, but its 4 seconds are not up: the next action still waits');
		clock = t0 + RP.THROW_MS + 1;
		r = await mover.call('rpvp-act', { id: l, n: -1, a: R.idleAction(now(l)) });
		A(!r.refused && len(l) === n0 + 3, 'after the 4 seconds it is taken');
		await ann.call('rpvp-leave', { id: l }); await bob.call('rpvp-leave', { id: l });
		// a painter who is asked and does not answer: the throw lands when the time is up
		const l2 = await put(), m0 = len(l2), t1 = clock;
		await ann.call('rpvp-act', { id: l2, n: -1, a: found.th });
		clock = t1 + RP.THROW_MS + 500; await ann.call('rpvp-sync', { id: l2, n: -1 }); await bob.call('rpvp-sync', { id: l2, n: -1 });
		A(len(l2) === m0 + 1 && !!now(l2).pending, 'asked and silent for 4.5 seconds: still asked (the wire is given 2 seconds more)');
		clock = t1 + RP.NEWS_MS + 100; await ann.call('rpvp-sync', { id: l2, n: -1 });
		A(len(l2) === m0 + 2 && row('rpvp:' + l2).m.actions[m0 + 1][1].t === 'let' && !now(l2).pending && R.playerOf(now(l2), 'b').hand.some((c) => now(l2).cards[c].c === 'N'), 'silent past that: the throw lands for him, and he keeps his Newspaper');
		await ann.call('rpvp-leave', { id: l2 }); await bob.call('rpvp-leave', { id: l2 });
	}
	// ---------- the clock
	{
		r = await ann.call('rpvp-create', { size: 2, cpus: 0, team: TEAM.ann });
		const l2 = r.lobby.id; await bob.call('rpvp-join', { code: r.lobby.code, team: TEAM.bob }); await bob.call('rpvp-update', { id: l2, ready: true }); await ann.call('rpvp-start', { id: l2 });
		const L2 = () => R.replay({ setup: row('rpvp:' + l2).m.setup, actions: row('rpvp:' + l2).m.actions });
		const va = (await ann.call('rpvp-sync', { id: l2, n: -1 })).match.view;
		A(va.toAct === R.toAct(L2()) && va.pending === null, 'the view says whose move it is');
		const seat0 = R.toAct(L2()), n0 = row('rpvp:' + l2).m.actions.length;
		// (both pages keep syncing while the one to move does nothing: they are there, just not moving)
		for (let t = 0; t < 4; t++) { clock += Math.ceil(RP.TURN_MS / 4) + 300; await ann.call('rpvp-sync', { id: l2, n: -1 }); await bob.call('rpvp-sync', { id: l2, n: -1 }); }
		A(row('rpvp:' + l2).m.actions.length === n0 + 1 && row('rpvp:' + l2).m.actions[n0][1].t === 'pass' && R.toAct(L2()) !== seat0, 'out of time: their turn is passed for them');
		clock += RP.GRACE_MS + 1000;
		await ann.call('rpvp-sync', { id: l2, n: -1 });
		const end = L2();
		A(end.over && end.over.winner === 'a' && R.playerOf(end, 'b').out, 'a player gone too long concedes: the other wins');
	}
	// ---------- leaving, and rejoining after a reload
	{
		r = await cyd.call('rpvp-create', { size: 2, cpus: 1, team: TEAM.cyd });
		const l3 = r.lobby.id;
		A((await cyd.call('rpvp-mine')).lobby.id === l3, 'a reload finds the lobby again');
		await cyd.call('rpvp-start', { id: l3 });
		A((await cyd.call('rpvp-create', { size: 2, cpus: 1, team: TEAM.cyd })).status === 409, 'no second match while one is live');
		await cyd.call('rpvp-leave', { id: l3 });
		const L3 = R.replay({ setup: row('rpvp:' + l3).m.setup, actions: row('rpvp:' + l3).m.actions });
		A(L3.over && L3.over.winner === 'b', 'leaving a live match concedes it');
	}
	// ---------- Tag-Team (2v2): the seating, and a match the server plays to the end
	{
		const H = ['h1', 'h2', 'h3'].map((n) => ({ name: n })), Cs = ['c1', 'c2', 'c3'].map((n) => ({ name: n, cpu: 'normal' }));
		const names = (l) => l.map((x) => x.name).join(',');
		A(names(tagSeats(H.slice(0, 2), Cs.slice(0, 2), 'together')) === 'h1,h2,c1,c2' && names(tagSeats(H.slice(0, 2), Cs.slice(0, 2), 'apart')) === 'h1,c1,h2,c2' && names(tagSeats(H, Cs.slice(0, 1), 'apart')) === 'h1,h3,h2,c1',
			'Tag-Team seating: friends together (1 + 2 against the computers), or shared out between the two teams');
		r = await ann.call('rpvp-create', { tag: true, split: 'apart', size: 2, cpus: 1, team: TEAM.ann });
		A(r.lobby && r.lobby.tag && r.lobby.size === 4 && r.lobby.split === 'apart', 'a Tag-Team lobby is 4 seats, whatever size was sent', r.lobby);
		const lt = r.lobby.id;
		await bob.call('rpvp-join', { code: r.lobby.code, team: TEAM.bob }); await bob.call('rpvp-update', { id: lt, ready: true });
		A((await ann.call('rpvp-start', { id: lt })).status === 400, 'not with 3 of the 4 seats filled');
		r = await ann.call('rpvp-update', { id: lt, cpus: 2, split: 'together' });
		A(r.lobby.cpus === 2 && r.lobby.split === 'together', 'the host adds a computer and seats the friends together');
		r = await ann.call('rpvp-update', { id: lt, split: 'apart' });
		r = await ann.call('rpvp-start', { id: lt });
		A(r.lobby && r.lobby.started, 'the Tag-Team match starts', r);
		const tm = row('rpvp:' + lt).m;
		A(tm.setup.tagTeam === true && tm.setup.seats.map((s) => s.cpu ? 'cpu' : s.name).join(',') === 'rpann,cpu,rpbob,cpu', 'friends apart: ann + a computer against bob + a computer', tm.setup.seats.map((s) => s.name));
		const va = (await ann.call('rpvp-sync', { id: lt, n: -1 })).match;
		A(va.seat === 'a' && JSON.stringify(va.view.teams) === JSON.stringify([['a', 'b'], ['c', 'd']]) && va.view.players[0].hand && va.view.players[1].hand === null, 'each sees the teams, and only their own hand (not even their partner\'s)');
		const LT = () => R.replay({ setup: row('rpvp:' + lt).m.setup, actions: row('rpvp:' + lt).m.actions });
		for (let k = 0; k < 900; k++) {
			await air(lt);
			const st = LT(); if (st.over) break;
			const seat = R.toAct(st); if (!seat) break;
			const who = seat === 'a' ? ann : seat === 'c' ? bob : null;
			if (!who) { await ann.call('rpvp-sync', { id: lt, n: -1 }); continue; }
			const a = st.pending ? { t: 'let' } : (R.legal(st, seat).find((x) => x.t === 'move') || { t: 'pass' });
			await who.call('rpvp-act', { id: lt, n: -1, a });
		}
		const endT = LT(), finT = (await bob.call('rpvp-sync', { id: lt, n: -1 })).match;
		A(endT.over && finT.over && Array.isArray(finT.over.winners) && finT.over.winners.length === 2 && finT.over.names.length === 2 && JSON.stringify(R.replay(finT.recipe)) === JSON.stringify(endT), 'it plays to the end: the winning team is named, and the recipe rebuilds it', finT.over);
		await ann.call('rpvp-leave', { id: lt }); await bob.call('rpvp-leave', { id: lt });
	}
	// ---------- Pet Powers online: the option reaches the match; a power's question goes to its owner, answered with 'choose'
	{
		// (the deal is random on the server: up to 12 matches, until one asks a question. Only 3 of the roster's Pets have their
		// powers built yet, so a question is rarer than it was.)
		let res = null;
		for (let g = 0; g < 12 && !(res && res.asked); g++) {
			r = await ann.call('rpvp-create', { size: 2, cpus: 0, opts: { powers: true, bogus: true }, team: ['p1', 'p10', 'p11'] });
			if (g === 0) A(r.lobby && r.lobby.opts.powers === true && !('bogus' in r.lobby.opts), 'a lobby with Pet Powers (and nothing that is not an option)', r.lobby && r.lobby.opts);
			const lp = r.lobby.id;
			await bob.call('rpvp-join', { code: r.lobby.code, team: ['p11', 'p10', 'p1'] }); await bob.call('rpvp-update', { id: lp, ready: true });
			r = await ann.call('rpvp-start', { id: lp });
			if (g === 0) A(r.lobby && r.lobby.started && row('rpvp:' + lp).m.setup.opts.powers === true, 'the match is the full game');
			const LP = () => R.replay({ setup: row('rpvp:' + lp).m.setup, actions: row('rpvp:' + lp).m.actions });
			res = { asked: 0, refused: [], hidden: true };
			for (let k = 0; k < 900; k++) {
				await air(lp);
				const st = LP(); if (st.over) break;
				const seat = R.toAct(st); if (!seat) break;
				const who = seat === 'a' ? ann : bob, other = seat === 'a' ? bob : ann;
				const L = R.legal(st, seat);
				if (st.choice && ++res.asked === 1) {   // (the first question: what each side's page is sent)
					const ov = (await other.call('rpvp-sync', { id: lp, n: -1 })).match.view, mv = (await who.call('rpvp-sync', { id: lp, n: -1 })).match.view;
					if (!(ov.choice && ov.choice.opts === null && mv.choice && mv.choice.opts.length === L.length)) res.hidden = false;
				}
				const asks = (x) => { const T = R.clone(st); return !R.act(T, seat, x) && !!T.choice; };   // (a paint that sets off a power with a question, when there is one)
				const a = st.choice ? L[L.length - 1 - (k % L.length)] : st.pending ? { t: 'let' } : (L.find((x) => x.t === 'paint' && asks(x)) || L.find((x) => x.t === 'paint') || L.find((x) => x.t === 'move') || { t: 'pass' });
				const rr = await who.call('rpvp-act', { id: lp, n: -1, a });
				if (rr.status === 429) { await new Promise((ok) => setTimeout(ok, 1500)); continue; }   // (the real rate limit: 80 actions in 10 s)
				if (st.choice && (rr.status !== 200 || rr.refused)) { res.refused.push(rr.error || rr.refused); break; }
			}
			res.over = LP().over;
			await ann.call('rpvp-leave', { id: lp }); await bob.call('rpvp-leave', { id: lp });
		}
		A(res.asked > 0 && !res.refused.length, `each power's question is answered online with { t: 'choose', i } (${res.asked} answered)`, res);
		A(res.over && res.hidden, 'the match plays to the end; a question\'s answers are sent only to the Pet\'s owner', res);
		A(cleanAction({ t: 'choose', i: 7 }).i === 7 && cleanAction({ t: 'choose', i: 9999 }).i === undefined && cleanAction({ t: 'retreat', pet: 'a1' }).pet === 'a1', 'the server keeps a power\'s answer (and Fly Around\'s retreat)');
	}
} catch (e) { fail++; console.log('FAIL: threw ' + (e && e.stack || e)); }
console.log(`${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
