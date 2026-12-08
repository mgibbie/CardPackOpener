// b333ps_songs_test.mjs — b333ps simulator, stage 17: the songs (b333ps/js/songs.js, data/songs.json): the starters,
// what a studio session records, the friends who have to come along (friends.js), and the save. Node only.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const SG = await imp('b333ps/js/songs.js'), FR = await imp('b333ps/js/friends.js'), T = await imp('b333ps/js/talk.js'), DY = await imp('b333ps/js/day.js'), SH = await imp('b333ps/js/shops.js');
const RD = await imp('b333ps/js/roads.js'), CM = await imp('b333ps/js/citymap.js'), OR = await imp('b333ps/js/orders.js');
const json = JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/songs.json'), 'utf8')), cat = SG.catalogue(json);
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;

{
	const ids = new Set(cat.all.map((s) => s.id));
	A(cat.all.length === 172 && ids.size === 172 && cat.all.every((s) => /^[A-Za-z0-9_-]{11}$/.test(s.id) && s.title && s.secs > 30 && s.secs < 900 && !/\(feat\./.test(s.title)), '172 songs (127 of his own releases, and the 45 he is on from the releases of Hearteyez, owner 2026-12-08), each with its own id, a title (the featured names kept apart from it) and a length');
	A(json.starter_album === 'YARYAR' && cat.starters.length === 7 && cat.starters.every((s) => s.album === 'YARYAR' && !s.feat.length) && J(cat.starters.map((s) => s.title).sort()) === J(['BigHeadEvilGenius', 'HighwayAnxiety', 'IMAGOOFYGOOBER', 'MONEYBALL', 'SchittsCreek', 'SecondCuppa', 'TheFiverDriver']), 'the starting songs are the seven of the YARYAR album (owner, 2026-12-06)', J(cat.starters.map((s) => s.title)));
	A(cat.solo.length + cat.feats.length + cat.starters.length === 172 && cat.solo.length === 84 && cat.feats.length === 81 && cat.solo.every((s) => !s.feat.length) && cat.feats.every((s) => s.feat.length >= 1 && s.feat.length <= SG.CREW), 'the rest are to record: 84 of his own, and 81 with friends on them (never more friends than fit in the car)');
	{
		// owner, 2026-12-07: seven collaborators (six, then Nate@Nite: "get rid of him too") are not in the game; their songs are his own
		const raw = JSON.parse(fs.readFileSync(path.resolve(HERE, '../../b333ps/data/songs.json'), 'utf8')).songs, theirs = raw.filter((s) => (s.feat || []).some((n) => SG.SOLO_ONLY.includes(n))), named = cat.all.filter((s) => s.feat.some((n) => SG.SOLO_ONLY.includes(n)));
		const only = theirs.filter((s) => s.feat.every((n) => SG.SOLO_ONLY.includes(n))).map((s) => s.id), jag = cat.all.find((s) => s.title === 'Jaguar'), hadSomeone = new Set(raw.filter((s) => (s.feat || []).length).map((s) => s.id));
		A(SG.SOLO_ONLY.length === 7 && SG.SOLO_ONLY.includes('Nate@Nite') && theirs.length === 9 && named.length === 0 && !cat.artists.some((n) => SG.SOLO_ONLY.includes(n)) && only.length === 8 && only.every((id) => cat.solo.some((s) => s.id === id)) && J(jag.feat) === J(['Hearteyez']), 'the seven collaborators who are not in the game are named on no song and are nobody to pick up: the eight songs with only them are his own, and Jaguar needs Hearteyez alone', J([theirs.length, named.map((s) => s.title), only.length, jag.feat]));
		A(cat.solo.slice(0, 76).every((s) => !hadSomeone.has(s.id)) && J(cat.solo.slice(76).map((s) => s.id)) === J(only) && SG.nextFor(cat, new Set([...cat.starters, ...cat.solo.slice(0, 76)].map((s) => s.id)), []).id === only[0], 'those eight come after the songs that were always his own (a save that counted its solo songs still means the same ones), and are recorded alone', J(cat.solo.slice(74).map((s) => s.title)));
	}
	A(J(cat.artists) === J(['Hearteyez', 'Hiker', 'Nel Fuoco']) && cat.artists[0] === 'Hearteyez' && cat.artists[1] === 'Hiker' && cat.feats.every((s) => s.feat.every((n) => cat.artists.includes(n))), 'three friends are on his songs, Hearteyez on the most', J(cat.artists));
}
{
	// what he has: the starters; then one more for each session won
	const got0 = SG.have(cat, DY.freshSave());
	A(got0.size === 7 && cat.starters.every((s) => got0.has(s.id)), 'a new save has the seven starters and nothing else');
	const first = SG.nextFor(cat, got0, []);
	A(first && first.id === cat.solo[0].id && !first.feat.length, 'alone at the studio, a session records his next solo song', first && first.title);
	const got1 = SG.have(cat, { cut: 0, songs: [first.id] }), second = SG.nextFor(cat, got1, []);
	A(got1.size === 8 && second.id === cat.solo[1].id, 'and the one after it next time');
	const old = SG.have(cat, { cut: 3, songs: [] }), both = SG.have(cat, { cut: 2, songs: [cat.solo[1].id, cat.solo[9].id, 'nope', 'AAAAAAAAAAA'] });
	A(old.size === 10 && cat.solo.slice(0, 3).every((s) => old.has(s.id)) && both.size === 7 + 3 && both.has(cat.solo[9].id), 'a save from the studio\'s first days, which only counted songs, has that many of his solo songs; and a made-up id unlocks nothing');
	const all = new Set(cat.all.map((s) => s.id));
	A(SG.nextFor(cat, all, []) === null && SG.nextFor(cat, all, ['Hearteyez']) === null, 'with everything recorded there is nothing left to record');
}
{
	// friends: a song with someone on it wants every one of them in the car
	const got = SG.have(cat, DY.freshSave()), withH = SG.nextFor(cat, got, ['Hearteyez']), withHH = SG.nextFor(cat, got, ['Hearteyez', 'Hiker']), justHiker = SG.nextFor(cat, got, ['Hiker']);
	A(withH && J(withH.feat) === J(['Hearteyez']) && withHH && withHH.feat.length === 2 && withHH.feat.includes('Hearteyez') && withHH.feat.includes('Hiker') && justHiker && J(justHiker.feat) === J(['Hiker']), 'with Hearteyez along, a song with the two of them on it; with Hearteyez and Hiker, one with both of them on it', J([withH.title, withHH.title, justHiker.title]));
	const three = cat.feats.find((s) => s.feat.length === 3), part = SG.nextFor(cat, new Set(cat.all.filter((s) => s.id !== three.id).map((s) => s.id)), three.feat.slice(0, 2)), whole = SG.nextFor(cat, new Set(cat.all.filter((s) => s.id !== three.id).map((s) => s.id)), three.feat);
	A(part === null && whole && whole.id === three.id, '"' + three.title + '" has three friends on it: two of them are not enough, all three are');
	const nate = SG.nextFor(cat, new Set([...got, ...cat.feats.filter((s) => s.feat.includes('Nel Fuoco')).map((s) => s.id)]), ['Nel Fuoco']);
	A(nate && !nate.feat.length, 'a friend with nothing left to record does not stop a session: it is one of his own');
	// owner, 2026-12-08: the 45 songs from the releases of Hearteyez are his and Hearteyez's alone, whoever else is on the record
	{ const theirs45 = cat.all.filter((q) => ['Grove', 'Forte', 'Worst Guys', 'Real Life'].includes(q.album) || /HimLahey/.test(q.album)), named = new Set(json.songs.flatMap((q) => q.feat));
		A(theirs45.length === 36 && theirs45.every((q) => q.feat[0] === 'Hearteyez' && q.feat.slice(1).every((n) => n === 'Hiker' || n === 'Nel Fuoco')) && theirs45.filter((q) => q.feat.includes('Hiker')).length === 11 && theirs45.filter((q) => q.feat.includes('Nel Fuoco')).length === 2 && cat.byId.get('5HhqNERJZNo').feat.join() === 'Hearteyez,Hiker' && cat.byId.get('6QITmqAVx9g').feat.join() === 'Hearteyez' && !['Sokin', 'HimLahey', 'Big Backwoods', 'Drizx', 'Lil Grand'].some((n) => named.has(n)), 'the songs from the releases of Hearteyez need him, and Hiker or Nel Fuoco where they are on the record (owner, 2026-12-08): Real Life needs Hiker too, Batman or Halo only Hearteyez, and the five who are not in the game are named nowhere', J([theirs45.length, theirs45.filter((q) => q.feat.includes('Hiker')).length, theirs45.filter((q) => q.feat.includes('Nel Fuoco')).length])); }
	A(SG.leftWith(cat, got, 'Hearteyez') === 77 && SG.leftWith(cat, got, 'Nel Fuoco') === 7 && SG.leftWith(cat, got, 'Nate@Nite') === 0 && SG.leftWith(cat, got, 'Nuly') === 0 && SG.leftWith(cat, new Set(cat.all.map((s) => s.id)), 'Hearteyez') === 0 && SG.leftWith(cat, got, 'Nobody') === 0, 'how many are left with each: 77 with Hearteyez, seven with Nel Fuoco, none with someone who is not in the game');
	// every featured song can be recorded by bringing its friends
	let g = new Set(got), n = 0; for (const s of cat.feats) { const next = SG.nextFor(cat, g, s.feat); if (next && next.feat.length) { g.add(next.id); n++; } }
	for (let i = 0; i < 90; i++) { const next = SG.nextFor(cat, g, []); if (next) g.add(next.id); }
	A(g.size === 172, 'bringing the right friends, and coming alone, every one of the 172 can be recorded', J([n, g.size]));
}
{
	// where the friends wait, and what they say
	const R = RD.loadRoads(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/pawtucket.json'), 'utf8'))), plan = CM.planCity(R), P = OR.planPlaces(R, plan), shops = SH.planShops(plan, P);
	const at = SG.planArtists(cat, plan, P, shops.map((s) => s.b)), far = (a, b) => Math.hypot(a.door.x - b.door.x, a.door.z - b.door.z);
	A(at.length === 3 && new Set(at.map((a) => a.b)).size === 3 && at.every((a) => plan.buildings[a.b].kind === 'decker' && a.b !== P.home.b && !shops.some((s) => s.b === a.b) && !P.restaurants.some((q) => q.b === a.b)) && at.every((a, i) => at.every((b, k) => k === i || far(a, b) >= 120)) && J(SG.planArtists(cat, plan, P, shops.map((s) => s.b)).map((a) => a.b)) === J(at.map((a) => a.b)), 'each of the three waits at a triple-decker of their own on the home map, apart from the others, the same every time');
	const he = at.find((a) => a.name === 'Hearteyez'), hk = at.find((a) => a.name === 'Hiker'), nel = at.find((a) => a.name === 'Nel Fuoco'), rest = at.filter((a) => !['Hearteyez', 'Hiker', 'Nel Fuoco'].includes(a.name));
	A(nel && nel.made && nel.look.style === 'braids' && nel.look.glasses === 'hearts' && nel.look.bare && nel.look.crop && nel.look.shorts && nel.look.badge && nel.look.ink && nel.look.brows && nel.look.lips, 'Nel Fuoco is made from the picture the owner sent (the plaits, the heart-shaped glasses, the sleeveless top and shorts)');
	A(he.made && he.sex === 'm' && he.look.eyes === '#6b4423' && he.look.style === 'cathat' && he.look.mask && he.look.pendant && he.look.short && hk.made && hk.sex === 'm' && hk.look.style === 'fringe' && hk.look.beard && hk.look.glasses === 'frames' && hk.look.hood && hk.look.print && rest.length === 0 && rest.every((a) => !a.made && a.look.style !== 'cathat' && !a.look.mask && !a.look.beard), 'Hearteyez and Hiker are made from the pictures the owner sent of them (the hat with ears and the face covering; the fringe, the beard, the glasses and the hooded top); nobody is a stand-in');
	const st = { crew: [] }, ctx = { room: SG.CREW, left: (n) => (n === 'Nuly' ? 0 : 5), crew: () => st.crew.slice(), join: (n) => st.crew.push(n), leave: (n) => { st.crew = st.crew.filter((q) => q !== n); } };
	const t = T.makeTalk(FR.friendTree('Hearteyez', ctx), {});
	A(T.checkTree(FR.friendTree('Hearteyez', ctx), {}).length === 0 && /still got 5 to lay down/.test(t.says()) && t.choices()[0].text === 'Come to the studio with me', 'a friend with songs left can be asked to the studio');
	const j = t.pick(0);
	A(j.ok && j.told === 'Hearteyez is riding with you' && J(st.crew) === J(['Hearteyez']) && /I'm in/.test(t.says()) && t.choices()[0].text === 'Not today after all', 'asked, they get in the car');
	t.pick(0);
	A(st.crew.length === 0, 'and can be let out again');
	st.crew = ['A', 'B', 'C']; const full = T.makeTalk(FR.friendTree('Hiker', ctx), {});
	A(!full.choices()[0].ok && full.choices()[0].why === 'The car is full' && T.checkTree(FR.friendTree('Hiker', ctx), {}).length === 0, 'three is all the car takes');
	const done = T.makeTalk(FR.friendTree('Nuly', ctx), {});
	A(/cut everything/.test(done.says()) && done.choices().length === 1, 'a friend with nothing left to record says so');
	A(J(SG.readCrew(['Hearteyez', 'Nobody', 'Hiker', 'Hearteyez', 'JD1', 'Nuly', 5], cat)) === J(['Hearteyez', 'Hiker']) && SG.readCrew('x', cat).length === 0, 'who is riding with him is read back cleaned: real friends, three at most');
}
{
	// Sokin knows what is next, and the save keeps which songs
	const st = { cash: 100, spent: 0, rec: 0 }, next = { title: 'Lil Toyota', feat: ['Hearteyez'] }, ctx = { wallet: () => st.cash - st.spent, spend(n) { st.spent += n; return true; }, step: 0, room: () => 9, give: () => 1, cut: () => 2, record: () => { st.rec++; }, next: () => next, crew: () => ['Hearteyez'] };
	const t = T.makeTalk(SH.treeFor({ id: 'studio' }), ctx);
	A(/I see you brought Hearteyez\./.test(t.says()) && /Next on the board: "Lil Toyota", with Hearteyez\./.test(t.says()) && t.choices()[0].ok, 'Sokin says who he brought and what the session would record', t.says());
	const none = T.makeTalk(SH.treeFor({ id: 'studio' }), { ...ctx, next: () => null, crew: () => [] });
	A(/nothing left to record/.test(none.says()) && !none.choices()[0].ok && none.choices()[0].why === 'Nothing left to record' && T.checkTree(SH.treeFor({ id: 'studio' }), { ...ctx, next: () => null }).length === 0, 'with everything recorded there is no session to book');
	const old = { v: 1, day: 3, cash: 100, xp: 40, delivered: 6, stars: [5], owned: ['hatch'], ride: 'hatch', gear: [], cut: 2 }, read = DY.readSave(old), sum = { total: 0, xp: 0, orders: 0 }, a = cat.solo[5].id, b = cat.feats[0].id;
	const slept = DY.sleep({ ...read, songs: [a] }, sum, [], {}, { inv: [], boot: [], songs: [b, a, 'bad id'] });
	A(J(read.songs) === '[]' && read.cut === 2 && J(DY.freshSave().songs) === '[]' && J(slept.songs) === J([a, b]) && slept.cut === 2 && J(DY.loadSave(J(slept)).songs) === J([a, b]) && SG.have(cat, slept).size === 7 + 2 + 2, 'a save keeps which songs are recorded (and the old count beside them); sleeping adds the day\'s to them');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
