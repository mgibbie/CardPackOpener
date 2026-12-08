// b333ps/js/songs.js — the songs: which he has, and how the rest are got. (Plans/B333PS_HUSTLE_PLAN.md section 8; owner,
// 2026-12-06: "Starting songs should be from the YARYAR album. And everything else gets unlocked from the studio game &
// songs with featured artists you have to pick them up and bring them to the studio".) No DOM, no three.js: the rules.
// The list itself is data/songs.json (the artist's own releases; every name in it is his or his friends').
//
//   catalogue(json) -> CAT { all [SONG], byId, starters [SONG] (the starter album), solo [SONG] (his alone, to record),
//                            feats [SONG] (with someone on them, to record), artists [name ...] (most songs first) }
//       A SONG: { id, title, feat [names], album, secs }
//   have(cat, save { cut, songs }) -> Set of ids       the starters; the first `cut` solo songs (a save from before
//       songs were told apart only counted them); and each one recorded since
//   nextFor(cat, got, crew [names]) -> SONG | null     what a session would record now: with nobody along, his next
//       solo song; with people along, the next song that has only people who are along on it (the one that uses
//       the most of them first), and failing that his next solo song
//   leftWith(cat, got, name) -> how many songs with them are still to record
//   planArtists(cat, plan, P, taken) -> [{ name, b, door { x, z }, yaw, sex, look }]     where each friend waits to be picked up
//   readSongs(list) -> ids, cleaned (what a save holds)          CREW (how many friends fit in the car)
//
// Owner, 2026-12-07: "I don't want to include the other collaborators (professor, jd1, ani morrissey, Nuly, YBJ, hair
// plug) treat their songs like solo songs for beeps". SOLO_ONLY: those names are taken off every song as the list is
// read, so they are nobody to pick up, and are not named on the song. A song with only them on it is his own (it comes
// after the songs that always were: a save that counted its solo songs, `cut`, still means the same ones); a song with
// one of them and a friend who is in the game needs that friend alone. (And of Nate@Nite, the same day: "get rid of
// him too".)
import { doorOf } from './orders.js';
import { rng } from './rig.js';

export const CREW = 3;
// (2026-12-08: the 45 songs he is on from Hearteyez's own releases were added. Owner, the same day: "All of those songs
// can be treated as Hearteyez b333ps songs we can not worry about the other people": each has Hearteyez alone on it in
// the list, whoever else is on the record. And then: "The ones that need Nel & hiker should still need Nel & hiker": a
// song with Hiker or Nel Fuoco on it has them too. It is the others, who are not in the game, that are left off.)
export const SOLO_ONLY = Object.freeze(['Pro_fess0r', 'JD1', 'Ani Morrissey', 'Nuly', 'YBJ', 'The Hair Plug', 'Nate@Nite']);
const ID = /^[A-Za-z0-9_-]{11}$/;
export const readSongs = (list) => (Array.isArray(list) ? [...new Set(list.filter((s) => typeof s === 'string' && ID.test(s)))].slice(0, 400) : []);
export const readCrew = (list, cat) => (Array.isArray(list) ? [...new Set(list.filter((n) => typeof n === 'string' && cat.artists.includes(n)))].slice(0, CREW) : []);

export function catalogue(json) {
	const all = ((json && json.songs) || []).filter((s) => s && ID.test(s.id) && typeof s.title === 'string').map((s) => Object.freeze({ id: s.id, title: s.title, feat: Object.freeze((s.feat || []).map(String).filter((n) => !SOLO_ONLY.includes(n))), album: String(s.album || ''), secs: s.secs | 0 }));
	const was = new Set(((json && json.songs) || []).filter((s) => s && (s.feat || []).length).map((s) => s.id));   // (the songs that had someone on them, whoever it was)
	const album = (json && json.starter_album) || '', starters = all.filter((s) => album && s.album === album), rest = all.filter((s) => !starters.includes(s));
	const count = new Map(); for (const s of rest) for (const n of s.feat) count.set(n, (count.get(n) || 0) + 1);
	return Object.freeze({ all: Object.freeze(all), byId: new Map(all.map((s) => [s.id, s])), starters: Object.freeze(starters), solo: Object.freeze([...rest.filter((s) => !s.feat.length && !was.has(s.id)), ...rest.filter((s) => !s.feat.length && was.has(s.id))]), feats: Object.freeze(rest.filter((s) => s.feat.length)), artists: Object.freeze([...count.keys()].sort((a, b) => count.get(b) - count.get(a) || a.localeCompare(b))) });
}
export function have(cat, save) {
	const got = new Set(cat.starters.map((s) => s.id)), cut = save && Number.isInteger(save.cut) && save.cut > 0 ? save.cut : 0;
	for (const s of cat.solo.slice(0, cut)) got.add(s.id);
	for (const id of readSongs(save && save.songs)) if (cat.byId.has(id)) got.add(id);
	return got;
}
export function nextFor(cat, got, crew = []) {
	if (crew.length) {
		const can = cat.feats.filter((s) => !got.has(s.id) && s.feat.every((n) => crew.includes(n)));
		if (can.length) return can.reduce((best, s) => (s.feat.length > best.feat.length ? s : best), can[0]);
	}
	return cat.solo.find((s) => !got.has(s.id)) || null;
}
export const leftWith = (cat, got, name) => cat.feats.filter((s) => !got.has(s.id) && s.feat.includes(name)).length;

/** A friend made from the owner's picture of them (the pictures themselves are not kept here). The others are stand-ins. */
const LOOKS = Object.freeze({
	Hiker: Object.freeze({ sex: 'm', look: Object.freeze({ skin: '#e6b8a0', hair: '#3a2a22', style: 'fringe', beard: '#2f221c', eyes: '#5a3d28', glasses: 'frames', top: '#9db4dc', hood: '#b9bcc9', print: '#e8553a', print2: '#ff8f6b', legs: '#2f3848', tall: 1.02, wide: 1.02 }) }),
	'Nel Fuoco': Object.freeze({ sex: 'f', look: Object.freeze({ skin: '#c98f66', hair: '#17161a', style: 'braids', glasses: 'hearts', lens: '#ff5a4a', gold: '#d9b25a', brows: '#1d1a1c', lips: '#c2616b', top: '#17171a', bare: true, crop: true, badge: '#f06aa8', legs: '#141416', shorts: true, shoes: '#f1f0ec', ink: '#3b4a48', tall: 0.98, wide: 1.04 }) }),
	Hearteyez: Object.freeze({ sex: 'm', look: Object.freeze({ skin: '#d9a57c', hair: '#1c1d21', style: 'cathat', hat: '#efede6', eyes: '#6b4423', mask: '#17181c', top: '#f2f0ea', legs: '#b3a47c', short: true, pendant: '#d8322a', tall: 1.04, wide: 1.08, glasses: false }) }),
});
const SKIN = ['#f4d3b3', '#e8bd96', '#d2a074', '#a9744c', '#7d5638'], HAIR = ['#2a1d14', '#4a3526', '#17171a', '#7a5a35', '#a2472b'], TOPS = ['#e0484d', '#3d8f8a', '#f2c230', '#8a5ac9', '#e8e4da', '#2f3640', '#ff8a3d', '#4a8fc9'], STYLE = ['short', 'buzz', 'side', 'cap', 'curly'];
/** Each friend waits on the steps of a triple-decker of their own, some way from home. (Their looks are stand-ins: the owner is sending pictures.) */
export function planArtists(cat, plan, P, taken = []) {
	const B = plan.buildings, home = P.home.door, used = new Set([P.home.b, ...P.restaurants.map((q) => q.b), ...taken]), r = rng(4242), out = [];
	const spots = B.map((b, i) => i).filter((i) => B[i].kind === 'decker' && B[i].street && !B[i].name && !used.has(i)).map((i) => ({ i, d: Math.hypot(doorOf(B[i]).x - home.x, doorOf(B[i]).z - home.z) })).filter((q) => q.d > 150 && q.d < 1100);
	for (const name of cat.artists) {
		// (apart from each other: nobody within 120 m of one already placed, while there is room for that)
		let pick = null;
		for (let tries = 0; tries < 300 && !pick; tries++) { const q = spots[Math.floor(r() * spots.length)]; if (!q || used.has(q.i)) continue; const d = doorOf(B[q.i]); if (tries < 200 && out.some((o) => Math.hypot(o.door.x - d.x, o.door.z - d.z) < 120)) continue; pick = q; }
		if (!pick) break;
		used.add(pick.i); const d = doorOf(B[pick.i]), pickOf = (list) => list[Math.floor(r() * list.length)];
		const standIn = Object.freeze({ skin: pickOf(SKIN), hair: pickOf(HAIR), style: pickOf(STYLE), top: pickOf(TOPS), legs: '#2a2f38', tall: 0.95 + r() * 0.12, wide: 0.92 + r() * 0.2, glasses: r() < 0.25 });   // (worked out even for someone with a look of their own: so that the others' stay as they were)
		out.push(Object.freeze({ name, b: pick.i, door: Object.freeze({ x: d.x, z: d.z }), yaw: B[pick.i].yaw, sex: LOOKS[name] ? LOOKS[name].sex : 'm', made: !!LOOKS[name], look: LOOKS[name] ? LOOKS[name].look : standIn }));
	}
	return out;
}
