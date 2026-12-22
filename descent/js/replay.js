// descent/js/replay.js — a Descent run as a replay: the seed and the tape of every tick's buttons, nothing more.
// (Plans/DESCENT_PLAN.md section 12. The engine is deterministic, so that is the whole run.)
//
//   pack(seed, tape) -> 'AbC…'      a short URL-safe text: /descent/?replay=<that>
//   unpack(text)     -> { seed, tape } | null
//
// Packed: one byte of format, the seed (4 bytes), then each run of equal masks as two varints (mask, count), in
// base64url. A run of some minutes is a few thousand characters. One that packs to more than REPLAY_CAP (about a
// quarter of an hour of busy play) is too long for a link: it is kept on this device and opens here only.
//
// The device's list (the last 20 runs): localStorage 'magepunk_descent_replays_v1' =
//   [{ p, when, level, won, gold, ticks, text, blob? }]     p: the ?replay= value; blob: the packed run when p is 'local-…'
import { Tape } from '../../site/plat/tape.js';

// The first byte is the rules the run was played on (engine.js RULES_REV): 1 = before the Drowned Cisterns existed.
// From rules 6 a sixth byte follows the seed: who played (bits 0-1) and who lay in the run's crypt (bits 2-3; crew.js).
// From rules 7 the same byte also says where a tunnel run began (bits 4-5: 0 the top, 1 the second area, 2 the third)
// and which way down it took (bit 6: the Forge).
// Rules 8 (the Vaults' rolling stones) 9 (the Cisterns' currents) and 10 (the Rootworks built by gen2.js), 11 (gen2's machine rooms and feelings), 12 (the Cisterns by gen2), 13 (the Forge by gen2), 14 (the Vaults and the Archive by gen2; the old gold)
// changed no byte.
// Rules 15 (act 2: the Gearmaw's hall's way deeper, the Fungal Hollows) changed no byte either.
// Rules 16 (the Fungal Hollows' bounce caps, puffballs and spores) changed no byte.
// Rules 17 (the Hollows' creeping mould) changed no byte.
// Rules 18 (the Hollows' first four creatures) changed no byte.
// Rules 19 (the Hollows' second four creatures) changed no byte.
// Rules 20 (act 2's branch: the Frost Deeps or the Crystal Mines) changed no byte.
// Rules 21 (the Frost Deeps' ice, icicles, frozen pools and cold) changed no byte.
// Rules 22 (the Frost Deeps' first four creatures) changed no byte.
// Rules 23 (the Frost Deeps' second four creatures) changed no byte.
// Rules 24 (the Crystal Mines' lasers, mirrors and cave-ins) changed no byte.
// Rules 25 (the Crystal Mines' carts and digging) changed no byte.
// Rules 26 (the Crystal Mines' creatures) changed no byte.
// Rules 27 (the Clockwork Depths) changed no byte.
// Rules 28 (the Clockwork Depths' automata) changed no byte.
// Rules 29 (Mother Cap) changed no byte.
export const REPLAY_FORMAT = 29;
const CREW_REV = 6;
export const REPLAY_CAP = 14000;
export const REPLAY_RE = /^[A-Za-z0-9_-]{8,14000}$/;
export const LIST_KEY = 'magepunk_descent_replays_v1', LIST_MAX = 20;
const A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

function toBase64url(bytes) {
	let out = '';
	for (let i = 0; i < bytes.length; i += 3) {
		const a = bytes[i], b = i + 1 < bytes.length ? bytes[i + 1] : 0, c = i + 2 < bytes.length ? bytes[i + 2] : 0;
		out += A64[a >> 2] + A64[((a & 3) << 4) | (b >> 4)];
		if (i + 1 < bytes.length) out += A64[((b & 15) << 2) | (c >> 6)];
		if (i + 2 < bytes.length) out += A64[c & 63];
	}
	return out;
}
function fromBase64url(text) {
	const out = [];
	let acc = 0, bits = 0;
	for (const ch of text) {
		const v = A64.indexOf(ch);
		if (v < 0) return null;
		acc = (acc << 6) | v; bits += 6;
		if (bits >= 8) { bits -= 8; out.push((acc >> bits) & 255); acc &= (1 << bits) - 1; }
	}
	return out;
}

export function pack(seed, tape, rev = REPLAY_FORMAT, opts = null) {
	const bytes = [rev, seed & 255, (seed >>> 8) & 255, (seed >>> 16) & 255, (seed >>> 24) & 255];
	if (rev >= CREW_REV) bytes.push(((opts && opts.char) & 3) | (((opts && opts.crypt) & 3) << 2) | ((opts && (opts.start === 2 || opts.start === 3) ? opts.start - 1 : 0) << 4) | ((opts && opts.start && opts.branch === 'forge' ? 1 : 0) << 6));
	const varint = (n) => { while (n >= 128) { bytes.push((n & 127) | 128); n = Math.floor(n / 128); } bytes.push(n); };
	for (let i = 0; i < tape.runs.length; i += 2) { varint(tape.runs[i]); varint(tape.runs[i + 1]); }
	return toBase64url(bytes);
}
export function unpack(text) {
	if (typeof text !== 'string' || !/^[A-Za-z0-9_-]{8,400000}$/.test(text)) return null;
	const bytes = fromBase64url(text);
	if (!bytes || bytes.length < 5 || bytes[0] < 1 || bytes[0] > REPLAY_FORMAT) return null;
	const crew = bytes[0] >= CREW_REV;
	if (crew && bytes.length < 6) return null;
	const seed = (bytes[1] | (bytes[2] << 8) | (bytes[3] << 16) | (bytes[4] << 24)) >>> 0, tape = new Tape();
	let i = crew ? 6 : 5;
	const varint = () => { let n = 0, mul = 1; for (;;) { if (i >= bytes.length) return -1; const b = bytes[i++]; n += (b & 127) * mul; if (b < 128) return n; mul *= 128; if (mul > 2 ** 35) return -1; } };
	while (i < bytes.length) {
		const mask = varint(), count = varint();
		if (mask < 0 || count < 1 || mask >= 2 ** 30 || tape.length + count > 60 * 60 * 60 * 3) return null;   // (3 hours: no run is longer)
		const r = tape.runs, n = r.length;
		if (n && r[n - 2] === mask) r[n - 1] += count; else r.push(mask, count);
		tape.length += count;
	}
	if (!tape.length) return null;   // (a run of no ticks is no replay)
	return { seed, tape, rev: bytes[0], char: crew ? bytes[5] & 3 : 0, crypt: crew ? (bytes[5] >> 2) & 3 : 0, start: crew && ((bytes[5] >> 4) & 3) ? ((bytes[5] >> 4) & 3) + 1 : 0, branch: crew && (bytes[5] & 64) ? 'forge' : 'cisterns' };
}

// ---------------------------------------------------------------- this device's list
const read = () => { try { const a = JSON.parse(localStorage.getItem(LIST_KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
export const listReplays = () => read();
/** Keeps a finished run. -> its ?replay= value */
export function keepReplay(seed, tape, about, rev, opts) {
	const packed = pack(seed, tape, rev, opts), when = Date.now(), local = packed.length > REPLAY_CAP;
	const entry = { p: local ? 'local-' + when : packed, when, ...about };
	if (local) entry.blob = packed;
	const list = [entry, ...read().filter((r) => r && r.p !== entry.p)].slice(0, LIST_MAX);
	try { localStorage.setItem(LIST_KEY, JSON.stringify(list)); } catch (e) { /* full, or private: the run is still over */ }
	return entry.p;
}
/** A ?replay= value -> { seed, tape, rev } (a 'local-…' one is looked up on this device). */
export function openReplay(p) {
	if (/^local-\d+$/.test(String(p))) { const hit = read().find((r) => r && r.p === p); return hit ? unpack(hit.blob) : null; }
	return unpack(p);
}
