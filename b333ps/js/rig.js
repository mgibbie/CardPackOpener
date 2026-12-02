// b333ps/js/rig.js — what every person in the game shares: how a body made of the same parts stands, walks and sits
// to drive. (beeps.js and maggie.js build the parts and dress them; this moves them.)
//
// A person's `parts`: hips, chest, head (each a pivot at its own height), legL / legR with shinL / shinR under them,
// armL / armR with foreL / foreR under them, and `sway`: [{ m, y, k, ph }] the bits of hair that move a little
// (k: 0 at the roots, 1 at the ends).
//
//   const pose = poser(parts, { hip: 0.92, seat: 0.56, chest: 0.08, head: 0.74 });   heights above the ground / the hips
//   pose('stand' | 'walk' | 'drive', seconds)

/** A stream of numbers from a seed: the same every time, so a model is the same on every machine. */
export function rng(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

export function poser(parts, dims) {
	const P = parts, STRIDE = 8.5;
	return function pose(kind = 'stand', t = 0) {
		const s = Math.sin(t * STRIDE), breathe = Math.sin(t * 1.6), walk = kind === 'walk', drive = kind === 'drive';
		P.hips.position.y = drive ? dims.seat : dims.hip + (walk ? Math.abs(Math.cos(t * STRIDE)) * 0.03 : 0);
		P.chest.position.y = P.hips.position.y + dims.chest; P.head.position.y = P.hips.position.y + dims.head + (walk ? 0 : breathe * 0.004);
		P.chest.rotation.set(drive ? -0.12 : walk ? 0.06 : 0, walk ? -s * 0.1 : 0, 0);
		P.head.rotation.set(walk ? 0.02 : drive ? 0.04 : Math.sin(t * 0.5) * 0.03, walk ? s * 0.04 : Math.sin(t * 0.37) * 0.12, 0);
		for (const [side, leg, shin, arm, fore] of [[1, P.legL, P.shinL, P.armL, P.foreL], [-1, P.legR, P.shinR, P.armR, P.foreR]]) {
			const ph = walk ? Math.sin(t * STRIDE + (side > 0 ? 0 : Math.PI)) : 0;
			leg.rotation.set(drive ? -1.45 : -ph * 0.6, 0, drive ? side * 0.12 : 0);
			shin.rotation.set(drive ? 1.25 : Math.max(0, -ph) * 0.9 + (walk ? 0.12 : 0), 0, 0);
			arm.rotation.set(drive ? -1.05 : ph * 0.55, 0, side * (drive ? -0.18 : walk ? 0.1 : 0.16));
			fore.rotation.set(drive ? -0.55 : -(walk ? 0.35 + Math.max(0, ph) * 0.4 : 0.12), 0, 0);
		}
		// the hair has a little life: its ends sway, more on the move
		for (const c of P.sway || []) c.m.position.y = c.y + Math.sin(t * (walk ? STRIDE : 1.6) + c.ph) * 0.008 * c.k * (walk ? 2.2 : 1);
	};
}
