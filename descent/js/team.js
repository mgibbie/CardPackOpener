// Descent: more than one adventurer in a run (plan stage 10, co-op). No DOM, whole numbers only.
//
// A solo run has one adventurer: s.p, on s.layer, with s.lock (a door's timer), s.prev (last tick's buttons), s.cam
// and s.hist (what has hurt them). Every rule in the game reads those.
//
// A team run keeps one such set per SEAT in s.team = [{ p, layer, lock, prev, cam, hist, out, death }, ...], and at any
// moment one seat is SEATED: its set is what s.p, s.layer ... hold. So a rule written for "the adventurer" works on
// whoever is seated, and the rules of the world choose who that is:
//   eachSeat(s, fn)       fn runs once as each living adventurer (a solo run: once)
//   sitNear(s, x, y, l)   seats the living adventurer nearest a place (a creature's prey, a stone's mark)
//   sitWho(s, test)       seats the first living adventurer the test is true of
// Between ticks seat 0 is always the one seated (snapshots and hashes rely on it).
//
// The owner's rules (2026-11-30): nothing is shared (each has their own hearts, gold, bombs and ropes; the team's
// score is the sum); the first to open the way down takes everyone; one who dies is out until the next level and
// comes back there with 1 heart; the run ends when all are out.

export const TEAM = Object.freeze({ MAX: 4, BACK_HP: 1 });

const FAR = 1 << 28;

/** A new seat (engine.js fills p when the level loads). */
export const makeSeat = (char) => ({ p: null, layer: 0, lock: 0, prev: 0, cam: { x: 0, y: 0 }, hist: [], out: 0, death: null, char: char | 0 });

/** Seats adventurer i. */
export function sit(s, i) {
	if (!s.team || s.seat === i) return;
	const a = s.team[s.seat]; a.layer = s.layer; a.lock = s.lock; a.prev = s.prev; a.cam = s.cam; a.hist = s.hist;
	const b = s.team[i]; s.p = b.p; s.layer = b.layer; s.lock = b.lock; s.prev = b.prev; s.cam = b.cam; s.hist = b.hist; s.seat = i;
}
/** Is the seated adventurer out (dead, until the next level)? Never, in a solo run. */
export const isOut = (s) => !!s.team && s.team[s.seat].out === 1;
/** fn(seat) as each living adventurer, in seat order; whoever was seated is seated again after. */
export function eachSeat(s, fn) {
	if (!s.team) { fn(0); return; }
	const was = s.seat;
	for (let i = 0; i < s.team.length; i++) if (!s.team[i].out) { sit(s, i); fn(i); }
	sit(s, was);
}
/** Seats the living adventurer nearest (x, y); one on that layer comes before any who is not (layer -1: any). -> false if none lives */
export function sitNear(s, x, y, layer) {
	if (!s.team) return true;
	let best = -1, least = 0;
	for (let i = 0; i < s.team.length; i++) {
		const t = s.team[i];
		if (t.out) continue;
		const l = i === s.seat ? s.layer : t.layer, d = Math.abs(t.p.x - x) + Math.abs(t.p.y - y) + (layer >= 0 && l !== layer ? FAR : 0);
		if (best < 0 || d < least) { best = i; least = d; }
	}
	if (best >= 0) sit(s, best);
	return best >= 0;
}
/** Seats the first living adventurer the test is true of, and says so; if none, whoever was seated stays. */
export function sitWho(s, test) {
	if (!s.team) return !!test();
	const was = s.seat;
	for (let i = 0; i < s.team.length; i++) if (!s.team[i].out) { sit(s, i); if (test()) return true; }
	sit(s, was);
	return false;
}
/** Whoever holds this thing lets go of it. */
export function unhold(s, id) {
	if (!s.team) { if (s.p.hold === id) s.p.hold = 0; return; }
	for (const t of s.team) if (t.p.hold === id) t.p.hold = 0;
}
/** The seated adventurer of a team dies: out until the next level. The run is over when all are. */
export function down(s, death) {
	const t = s.team[s.seat], p = s.p;
	t.out = 1; t.death = death;
	if (p.hold) { const th = s.things.find((x) => x.id === p.hold); if (th) { th.held = 0; th.by = -1; } p.hold = 0; }
	if (p.mount) { const th = s.things.find((x) => x.id === p.mount); if (th) th.held = 0; p.mount = 0; }
	if (s.team.every((x) => x.out)) { s.phase = 'dead'; s.death = death; }
}
/** All the gold of the run (a solo run: the adventurer's). */
export const goldOf = (s) => (s.team ? s.team.reduce((n, t) => n + t.p.gold, 0) : s.p.gold);
/** How many adventurers, and how many still stand. */
export const seats = (s) => (s.team ? s.team.length : 1);
export const standing = (s) => (s.team ? s.team.filter((t) => !t.out).length : s.phase === 'dead' ? 0 : 1);

/**
 * The run as seat i sees it, for drawing and for prompts: a solo-shaped state whose adventurer is seat i (never
 * stepped, never saved). `mates` are the others: [{ seat, p, layer, out, char }].
 */
export function viewOf(s, i) {
	if (!s.team) return s;
	const cur = (k, f) => (k === s.seat ? s[f] : s.team[k][f]), t = s.team[i];
	return { ...s, team: null, seat: 0, me: i, p: t.p, layer: cur(i, 'layer'), lock: cur(i, 'lock'), prev: cur(i, 'prev'), cam: cur(i, 'cam'), hist: cur(i, 'hist'), char: t.char, out: t.out, death: t.out ? t.death : s.death,
		mates: s.team.map((m, k) => ({ seat: k, p: m.p, layer: cur(k, 'layer'), out: m.out, char: m.char })).filter((m) => m.seat !== i) };
}
