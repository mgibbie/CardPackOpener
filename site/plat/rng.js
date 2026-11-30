// site/plat/rng.js — seeded random streams for the platformers. Integer-only (Math.imul and shifts), so a seed gives
// the same numbers on every browser.
//
//   const S = streams(seed);            // one run's seed
//   const gen = S('level:3');           // a NAMED stream: level 3's layout never depends on how many numbers
//   const loot = S('loot:3');           // the loot rolls drew, and the other way round
//   gen.int(6)  gen.range(2, 5)  gen.chance(1, 4)  gen.pick(arr)  gen.shuffle(arr)  gen.weighted([3, 1, 1])
//
// A stream that the simulation keeps drawing from during play is part of the state: save `rng.state` in the
// snapshot and put it back with `new Rng(0).restore(state)`.

/** FNV-1a over a string -> a uint32. */
export function hashStr(s) {
	let h = 0x811c9dc5;
	for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
	return h >>> 0;
}
/** Two uint32s -> one, well mixed (murmur3's finalizer over their combination). */
export function mix(a, b) {
	let h = (a ^ Math.imul(b + 0x9e3779b9 | 0, 0x85ebca6b)) | 0;
	h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); h ^= h >>> 16;
	return h >>> 0;
}

export class Rng {
	constructor(seed) { this.state = seed >>> 0; }
	/** The next uint32 (mulberry32). */
	next() {
		let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return (t ^ (t >>> 14)) >>> 0;
	}
	/** A whole number 0 .. n-1 (n up to 2^21 stays exact). */
	int(n) { return n <= 1 ? 0 : Math.floor(this.next() * n / 0x100000000); }
	/** A whole number lo .. hi, both included. */
	range(lo, hi) { return lo + this.int(hi - lo + 1); }
	/** True num times out of den. */
	chance(num, den) { return this.int(den) < num; }
	pick(arr) { return arr[this.int(arr.length)]; }
	/** Shuffles the array in place (Fisher-Yates) and returns it. */
	shuffle(arr) {
		for (let i = arr.length - 1; i > 0; i--) { const j = this.int(i + 1), t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
		return arr;
	}
	/** An index, picked by whole-number weights. -1 if they sum to 0. */
	weighted(weights) {
		let sum = 0;
		for (const w of weights) sum += w;
		if (sum <= 0) return -1;
		let r = this.int(sum);
		for (let i = 0; i < weights.length; i++) { if (r < weights[i]) return i; r -= weights[i]; }
		return weights.length - 1;
	}
	restore(state) { this.state = state >>> 0; return this; }
}

/** A seed (a uint32, or any string) -> a function that gives the named stream of that seed. */
export function streams(seed) {
	const base = typeof seed === 'string' ? hashStr(seed) : seed >>> 0;
	return (name) => new Rng(mix(base, hashStr(String(name))));
}

/** A fresh seed for a new run (the ONE place a platformer may use real randomness). */
export function freshSeed() {
	try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] >>> 0; } catch (e) { return (Date.now() ^ Math.floor(Math.random() * 0x100000000)) >>> 0; }
}
