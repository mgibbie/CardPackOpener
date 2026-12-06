// b333ps_radio_test.mjs — b333ps simulator, stage 17: the car's music (b333ps/js/radio.js): what plays, in what
// order, when it waits, and what it does when a song will not load. Node only, with a pretend <audio>.
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../..');
const imp = (f) => import(pathToFileURL(path.join(ROOT, f)).href);
const RA = await imp('b333ps/js/radio.js'), SG = await imp('b333ps/js/songs.js');
const cat = SG.catalogue(JSON.parse(fs.readFileSync(path.join(ROOT, 'b333ps/data/songs.json'), 'utf8')));
let pass = 0, fail = 0;
const A = (c, m, extra) => { if (c) { pass++; console.log('ok  - ' + m); } else { fail++; console.log('FAIL: ' + m + (extra != null ? '  ' + extra : '')); } };
const J = JSON.stringify;
const fakeAudio = (refuse = false) => { const on = {}, a = { src: '', paused: true, volume: 1, plays: 0, addEventListener: (k, f) => { on[k] = f; }, play() { a.plays++; if (refuse) return Promise.reject(new Error('no gesture')); a.paused = false; return Promise.resolve(); }, pause() { a.paused = true; }, fire: (k) => on[k] && on[k]() }; return a; };
const mk = (o = {}) => { const mem = new Map(Object.entries(o.kept || {})), audio = fakeAudio(o.refuse), told = [], got = o.got || (() => new Set(cat.starters.map((s) => s.id))); return { audio, told, mem, r: RA.makeRadio({ cat, got, audio, base: '/x/', store: { get: (k) => (mem.has(k) ? mem.get(k) : null), set: (k, v) => mem.set(k, v) }, told: (s) => told.push(s.title), first: o.first !== false }) }; };

{
	const { r, audio, told } = mk(), L = r.list();
	A(L.length === 7 && L.every((s) => s.album === 'YARYAR') && r.on && !r.now && !r.playing && audio.plays === 0, 'he has the seven starters to play; nothing plays until he is in the car');
	r.drive(false); const out = audio.plays; r.drive(true);
	A(out === 0 && r.now && r.now.id === L[0].id && audio.src === '/x/' + L[0].id + '.m4a' && r.playing && audio.volume === RA.RADIO.VOLUME && J(told) === J([L[0].title]), 'in the car, the first of his songs comes on (and its name is told)', audio.src);
	r.drive(false); const paused = audio.paused && !r.playing; r.drive(true);
	A(paused && r.playing && r.now.id === L[0].id && told.length === 1, 'out of the car it waits; back in, the same song goes on');
	r.drive(true, true); A(audio.paused, 'with the page away it waits too');
	r.drive(true); audio.fire('ended');
	A(r.now.id === L[1].id && audio.src.endsWith(L[1].id + '.m4a') && told.length === 2, 'a song over, the next one follows');
	for (let i = 0; i < 6; i++) audio.fire('ended');
	A(r.now.id === L[0].id, 'and after the last, the first again');
	r.prev(); const back = r.now.id; r.next(); r.next();
	A(back === L[6].id && r.now.id === L[1].id, 'Back and Next go round the list both ways');
	const asked = r.play(L[4].id); A(asked && r.now.id === L[4].id && audio.src.endsWith(L[4].id + '.m4a'), 'a song is played by asking for it');
	const locked = cat.solo[0].id; r.play(locked);
	A(r.now.id !== locked, 'a song he has not recorded cannot be played');
}
{
	// the switch, and what is kept
	const a = mk(); a.r.drive(true); a.r.setOn(false);
	A(!a.r.on && a.audio.paused && !a.r.playing, 'off: it stops'); const n = a.audio.plays; a.r.drive(true);
	A(a.audio.plays === n && J(JSON.parse(a.mem.get(RA.RADIO.KEY))) === J({ on: false, last: a.r.now.id }), 'and stays off in the car; the switch and the last song are kept in the browser');
	const b = mk({ kept: { [RA.RADIO.KEY]: J({ on: true, last: cat.starters[3].id }) } }); b.r.drive(true);
	A(b.r.now.id === cat.starters[3].id, 'next time, it starts with the song it was on');
	const c = mk({ kept: { [RA.RADIO.KEY]: J({ on: false }) } }); c.r.drive(true);
	A(!c.r.on && c.audio.plays === 0 && c.r.play() && c.r.on && c.r.playing, 'kept off, it is off; asking for a song turns it on');
	const quiet = mk({ first: false }), loud = mk({ first: true }), junk = mk({ kept: { [RA.RADIO.KEY]: '{nope' } });
	A(!quiet.r.on && loud.r.on && junk.r.on, 'before he has ever chosen, it is on only if the site\'s sounds are; a kept setting that is rubbish is not believed');
}
{
	// trouble: no press yet, and songs that will not load
	const a = mk({ refuse: true }); a.r.drive(true); await Promise.resolve(); await Promise.resolve();
	const tries = a.audio.plays; for (let i = 0; i < RA.RADIO.RETRY - 1; i++) a.r.drive(true); const waited = a.audio.plays; a.r.drive(true); a.r.drive(true);
	A(tries === 1 && waited === 1 && a.audio.plays === 2, 'refused by the browser (no press yet), it waits a second and a half and tries again: not every tick');
	const b = mk(); b.r.drive(true); const first = b.r.now.id; b.audio.fire('error');
	A(b.r.now.id !== first && !b.r.state().gaveUp, 'a song that will not load is skipped');
	b.audio.fire('error'); b.audio.fire('error'); const plays = b.audio.plays; b.r.drive(true); b.r.drive(true);
	A(b.r.state().gaveUp && b.audio.plays === plays, 'three in a row and it gives up, and stops asking');
	b.r.next(); A(!b.r.state().gaveUp && b.audio.plays === plays + 1, 'until he asks again');
	b.audio.fire('error'); b.audio.fire('playing'); b.audio.fire('error'); b.audio.fire('error');
	A(!b.r.state().gaveUp, 'a song that does play clears the count');
	const none = mk({ got: () => new Set() }); none.r.drive(true);
	A(none.r.list().length === 0 && !none.r.now && none.audio.plays === 0 && !none.r.next() && !none.r.play(), 'with no songs there is nothing to play');
	A(RA.baseFor('localhost') === '/b333ps/audio/' && RA.baseFor('127.0.0.1') === '/b333ps/audio/' && RA.baseFor('www.example.com') === RA.RADIO.HOST && /^https:\/\/[a-z0-9-]+\.pages\.dev\/$/.test(RA.RADIO.HOST), 'the songs come from their own site; run from this machine, from a folder beside the game');
}
{
	// fetched whole and played from memory (the songs' site does not serve part of a file): the song comes on when it has come
	const mem = new Map(), audio = fakeAudio(), asks = [], told = []; let settle = [];
	const r = RA.makeRadio({ cat, got: () => new Set(cat.starters.map((s) => s.id)), audio, base: '/x/', store: { get: (k) => mem.get(k) || null, set: (k, v) => mem.set(k, v) }, told: (s) => told.push(s.title), fetchUrl: (url) => { asks.push(url); return new Promise((ok, no) => settle.push({ ok, no })); } });
	const L = r.list(), tickP = async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };
	r.drive(true); r.drive(true); r.drive(true);
	A(asks.length === 1 && asks[0] === '/x/' + L[0].id + '.m4a' && audio.plays === 0 && audio.src === '' && r.state().fetching && told.length === 1, 'in the car the first song is fetched, once, and nothing plays until it has come');
	settle[0].ok('blob:one'); await tickP();
	A(audio.src === 'blob:one' && audio.plays === 1 && r.playing && !r.state().fetching, 'come, it plays from memory');
	// asked for another while one is on its way: only the last one asked for plays
	r.next(); r.next(); settle[1].ok('blob:two'); await tickP(); const afterStale = audio.src; settle[2].ok('blob:three'); await tickP();
	A(asks.length === 3 && afterStale === 'blob:one' && audio.src === 'blob:three' && r.now.id === L[2].id, 'skipped past while it was coming, a song does not start late over the one he chose');
	// a song that will not come is skipped; three and it gives up
	r.next(); settle[3].no(new Error('offline')); await tickP(); const skipped = r.now.id; settle[4].no(new Error('offline')); await tickP(); settle[5].no(new Error('offline')); await tickP();
	A(skipped === L[4].id && r.state().gaveUp && asks.length === 6, 'a song that will not come is skipped, and after three it gives up');
	// got out while it was coming: it does not start playing to an empty car
	const a2 = fakeAudio(); let s2 = null; const r2 = RA.makeRadio({ cat, got: () => new Set(cat.starters.map((s) => s.id)), audio: a2, base: '/x/', fetchUrl: () => new Promise((ok) => { s2 = ok; }) });
	r2.drive(true); r2.drive(false); s2('blob:late'); await tickP();
	A(a2.src === 'blob:late' && a2.plays === 0 && a2.paused, 'if he has got out by the time it comes, it waits for him');
	r2.drive(true); A(a2.plays === 1, 'and plays when he is back in');
}
{
	// the first press: a breath of silence in the user's own gesture, so that later songs are allowed to start
	const audio = fakeAudio(), r = RA.makeRadio({ cat, got: () => new Set(cat.starters.map((s) => s.id)), audio, base: '/x/', fetchUrl: () => new Promise(() => {}) });
	r.unlock(); await Promise.resolve(); await Promise.resolve();
	A(audio.plays === 1 && audio.src.startsWith('data:audio/wav') && audio.paused, 'the first press plays a moment of silence and stops it');
	r.unlock(); A(audio.plays === 1, 'once');
	const off = fakeAudio(), ro = RA.makeRadio({ cat, got: () => new Set(), audio: off, base: '/x/', first: false }); ro.unlock();
	A(off.plays === 0, 'with the music off, not at all');
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
