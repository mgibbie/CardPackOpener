// replay_share_once_test.mjs — a fight's replay is uploaded once, and "Copy replay link" gets that short link (instinctgauntlet,
// 2026-12-03: nine reports that "Copy replay link" gave the raw replay code, never a /r/ link, on fights of every length).
// A run uploads each fight's tape as it ends (its playlist); the button then uploaded the same tape again, and when that second
// call failed the player was handed the raw code. Now replayrec.uploadReplay:
//   * keeps the short id on the tape's index entry and returns it to every later ask, without another upload
//   * shares one upload between two asks at once
//   * tries a failed upload once more before giving up
//   node battlecards/tests/regression/replay_share_once_test.mjs
let pass = 0, fail = 0;
const ok = (l, c, x) => { if (c) { pass++; console.log('ok  - ' + l); } else { fail++; console.log('FAIL: ' + l + (x != null ? '  ' + JSON.stringify(x) : '')); } };

const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
globalThis.location = { href: 'http://localhost/battlecards/', origin: 'http://localhost', pathname: '/battlecards/', search: '' };
mem.set('magepunk_mp_token_v1', 'tok');
// the server: replay-put answers with a fresh id, or fails the next `failNext` calls
let puts = 0, failNext = 0;
globalThis.fetch = async (url, opts) => {
	const body = JSON.parse((opts && opts.body) || '{}');
	if (body.action === 'replay-put') {
		puts++;
		if (failNext > 0) { failNext--; return { ok: false, status: 503, json: async () => ({ error: 'server busy' }), text: async () => '{"error":"server busy"}' }; }
		const id = (0x10000000 + puts).toString(16).slice(0, 8);
		return { ok: true, status: 200, json: async () => ({ id }), text: async () => JSON.stringify({ id }) };
	}
	return { ok: true, status: 200, json: async () => ({ ok: true }), text: async () => '{"ok":true}' };
};
const Rec = await import('../../replayrec.js');

// two recorded tapes in the local store (their codes are opaque here: repackSlim passes a code it can't read straight through)
const KEY = Object.keys(Rec).includes('REPLAY_KEY') ? Rec.REPLAY_KEY : 'magepunk_replays_v1';
mem.set(KEY, JSON.stringify([{ id: 'r_one', when: 1, code: 'G1.aaaa', meta: { mode: 'lorequest' } }, { id: 'r_two', when: 2, code: 'G1.bbbb', meta: { mode: 'lorequest' } }]));

const a = await Rec.uploadReplay('r_one');
ok('a tape is uploaded and gets a short id', typeof a === 'string' && a.length === 8 && puts === 1, { a, puts });
const b = await Rec.uploadReplay('r_one');
ok('asked again (the "Copy replay link" after the run already uploaded it): the same id, no second upload', b === a && puts === 1, { b, puts });
const saved = JSON.parse(mem.get(KEY)).find((r) => r.id === 'r_one');
ok('the id is kept on the tape (a later session reuses it too)', saved && saved.shareId === a, saved);

const [c1, c2] = await Promise.all([Rec.uploadReplay('r_two'), Rec.uploadReplay('r_two')]);
ok('two asks at once share one upload', c1 && c1 === c2 && puts === 2, { c1, c2, puts });

mem.set(KEY, JSON.stringify([...JSON.parse(mem.get(KEY)), { id: 'r_three', when: 3, code: 'G1.cccc', meta: {} }]));
failNext = 1;
const d = await Rec.uploadReplay('r_three');
ok('a failed upload is tried once more, and the second try\'s id comes back', typeof d === 'string' && puts === 4, { d, puts });

mem.set(KEY, JSON.stringify([...JSON.parse(mem.get(KEY)), { id: 'r_four', when: 4, code: 'G1.dddd', meta: {} }]));
failNext = 2;
const e = await Rec.uploadReplay('r_four');
ok('two failures: no id (the caller falls back to the code), and nothing kept', e == null && !JSON.parse(mem.get(KEY)).find((r) => r.id === 'r_four').shareId, { e });

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
