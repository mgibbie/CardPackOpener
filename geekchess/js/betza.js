// geekchess/js/betza.js — Betza notation for how a piece moves (Plans/GEEK_CHESS_PLAN.md section 3). A piece's moves are
// written as a string, compiled once into ATOMS the move generator walks. Pure; no board knowledge here.
//
//   atoms (leap vectors, all 8 symmetric turns):  W (1,0)  F (1,1)  D (2,0)  N (2,1)  A (2,2)  H (3,0)  C (3,1)
//                                                  Z (3,2)  G (3,3)
//   shorthands:  K = WF   Q = RB   R = WW   B = FF       a doubled atom rides (WW = R); a number caps the ride (B2, R3)
//   direction (before the atom; relative to the side's forward):
//       f forward  b back  l left  r right  v vertical  s sideways; two letters together narrow it (fl, ff = narrow
//       forward of an oblique leap, fs = wide forward)
//   mode:  m moves only   c captures only   (neither: both)   e may also take en passant   i only a piece's first move
//          x RANGED: takes without moving (a leap fires over pieces; a ride fires at the first piece on its line)
//          n lame (blocked by the square on its way)   p hopper (rides, must jump one piece: a cannon)
//          g grasshopper (lands just past the piece it jumps)
//   Examples: the FIDE pawn is fmWfceFifmnD; a king K; a knight N; Passant's Archer B2 (and it shoots: content flag).

const LEAPS = { W: [1, 0], F: [1, 1], D: [2, 0], N: [2, 1], A: [2, 2], H: [3, 0], C: [3, 1], Z: [3, 2], G: [3, 3] };
const SHORT = { K: 'WF', Q: 'WWFF', R: 'WW', B: 'FF' };
const DIRS = 'fblrvs';
const MODES = 'mceinpgx';

/** All 8 symmetric turns of a leap (deduplicated). */
export function turns([a, b]) {
	const out = [], seen = new Set();
	for (const [x, y] of [[a, b], [b, a]]) for (const sx of [1, -1]) for (const sy of [1, -1]) {
		const v = [x * sx, y * sy], k = v.join(',');
		if (!seen.has(k)) { seen.add(k); out.push(v); }
	}
	return out;
}

/** Does vector (dx, dy) (dy > 0 = toward the side's forward) fit one direction spec ('f', 'fl', 'ff', 'fs', 'v' ...)? */
function fits(spec, dx, dy) {
	const one = (c) => (c === 'f' ? dy > 0 : c === 'b' ? dy < 0 : c === 'l' ? dx < 0 : c === 'r' ? dx > 0 : c === 'v' ? Math.abs(dy) > Math.abs(dx) : c === 's' ? Math.abs(dx) > Math.abs(dy) : false);
	if (spec.length === 1) {
		// on an orthogonal atom, 'v' and 's' are the files and ranks; on a diagonal one, 'v' and 's' mean nothing narrower
		if (spec === 'v') return dx === 0 || Math.abs(dy) > Math.abs(dx);
		if (spec === 's') return dy === 0 || Math.abs(dx) > Math.abs(dy);
		return one(spec);
	}
	const [a, b] = spec;
	// a doubled letter (ff, bb, ll, rr) is the narrow half of that direction; f/b with s/v likewise
	if (a === b) return one(a) && (a === 'f' || a === 'b' ? Math.abs(dy) > Math.abs(dx) : Math.abs(dx) > Math.abs(dy));
	if (b === 's' || b === 'v') return one(a) && one(b);
	return one(a) && one(b);
}

/** Splits a run of direction letters into specs: 'fl' is one spec (forward-left); 'lr' is l and r; 'ff' is narrow
 *  forward; 'fb' is f and b. A pair is f/b with l, r, s, v or itself, or l/r with f, b, s, v or itself. */
function specsOf(letters) {
	const out = [];
	for (let i = 0; i < letters.length;) {
		const a = letters[i], b = letters[i + 1] || '';
		const pair = b && ((('fb'.includes(a)) && (b === a || 'lrsv'.includes(b))) || (('lr'.includes(a)) && (b === a || 'fbsv'.includes(b))));
		if (pair) { out.push(a + b); i += 2; } else { out.push(a); i += 1; }
	}
	return out;
}

/**
 * Compiles a Betza string into atoms: [{ vecs: [[dx, dy] ...], range, move, capture, ep, initial, lame, hop, grass }].
 * range: 1 for a leap; N for a capped ride; 0 for an unlimited ride. Throws on anything it does not understand.
 */
export function compile(betza) {
	const atoms = [];
	let i = 0;
	const s = String(betza).replace(/\s+/g, '');
	while (i < s.length) {
		let dirs = '', modes = '';
		while (i < s.length && (DIRS.includes(s[i]) || MODES.includes(s[i]))) { if (DIRS.includes(s[i])) dirs += s[i]; else modes += s[i]; i++; }
		const L = s[i];
		if (!L || !(LEAPS[L] || SHORT[L])) throw new Error(`betza: expected an atom at ${i} in "${betza}"`);
		i++;
		let ride = false;
		if (LEAPS[L] && s[i] === L) { ride = true; i++; }   // a doubled atom rides
		let num = '';
		while (i < s.length && s[i] >= '0' && s[i] <= '9') num += s[i++];
		const parts = SHORT[L] ? SHORT[L].match(/(.)\1?/g) : [ride ? L + L : L];   // Q = WW + FF
		for (const part of parts) {
			const rides = part.length === 2, leap = LEAPS[part[0]];
			let range = rides ? 0 : 1;
			if (num) range = Number(num);   // B2: a ride of at most 2; W3: a ride of at most 3
			const specs = specsOf(dirs);
			const vecs = turns(leap).filter(([dx, dy]) => !specs.length || specs.some((sp) => fits(sp, dx, dy)));
			const x = modes.includes('x'), m = modes.includes('m') && !x, c = modes.includes('c') || x;
			atoms.push({ vecs, range, move: !c || m, capture: !m || c, ep: modes.includes('e'), initial: modes.includes('i'), lame: modes.includes('n'), hop: modes.includes('p'), grass: modes.includes('g'), ranged: x });
		}
	}
	return atoms;
}
