// b333ps/js/radio.js — the car's music: his own songs, the ones he has. (Plans/B333PS_HUSTLE_PLAN.md section 8: "A
// player in the car: songs play while driving... its own switch, apart from the sound-effects switch, and it stops
// when the page is hidden." The site's kit says no music; this game has it because the owner asked: his exception.)
// No drawing: the rules of what plays. The sound itself is one <audio>, handed in (a test hands in a pretend one).
//
//   makeRadio({ cat, got() -> Set of ids, audio, base (where the files are: one <id>.m4a a song), store { get(k), set(k, v) }, told(song), first (on, before he has ever chosen?) })
//     -> { on, now (the song up), playing, list() (what he has, in order), play(id?), next(), prev(), setOn(bool),
//          drive(inCar, hidden) (once a tick: it plays in the car, and waits when he is out of it or the page is away), state() }
//   fetchUrl(address) -> a promise of an address to play (city.js fetches the whole song and hands back one in
//   memory); without it, the address is given to the <audio> as it is.
//   Songs follow one another through what he has, and round again. A song that will not load is skipped; three in a
//   row and it gives up until he asks again (the files may be away, or the phone offline).
//   The switch and the last song are kept in the browser (RADIO.KEY), not in the save: they are this device's.
export const RADIO = Object.freeze({ HOST: 'https://magepunk-b333ps-audio.pages.dev/', LOCAL: '/b333ps/audio/', KEY: 'b333ps_music_v1', VOLUME: 0.55, GIVE_UP: 3, RETRY: 90 });
/** Where the songs are: beside the game when it is run from this machine (a folder git does not keep), else their own site. */
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
export const baseFor = (hostname) => (hostname === 'localhost' || hostname === '127.0.0.1' ? RADIO.LOCAL : RADIO.HOST);

export function makeRadio({ cat, got, audio, base = RADIO.HOST, store = { get: () => null, set: () => {} }, told = () => {}, first = true, fetchUrl = null }) {
	let kept = {}; try { kept = JSON.parse(store.get(RADIO.KEY) || '{}') || {}; } catch (e) { kept = {}; }
	// (first: whether it is on before he has ever said. city.js says the site's own sounds switch: someone who has the sounds off does not want music either)
	let asked = 0, fetching = false, unlocked = false;
	let on = typeof kept.on === 'boolean' ? kept.on : !!first, now = null, wants = false, bad = 0, wait = 0, gaveUp = false, loaded = '';
	const keep = () => { try { store.set(RADIO.KEY, JSON.stringify({ on, last: now ? now.id : kept.last || '' })); } catch (e) { /* a browser that keeps nothing */ } };
	const list = () => { const G = got(); return cat.all.filter((s) => G.has(s.id)); };
	const step = (by) => { const L = list(); if (!L.length) return null; const i = now ? L.findIndex((s) => s.id === now.id) : -1; return L[((i < 0 ? (by > 0 ? -1 : 0) : i) + by + L.length) % L.length]; };
	function start(song) {
		if (!song) return false;
		now = song; wants = true; keep();
		const go = () => { const p = audio.play(); if (p && p.catch) p.catch(() => { wait = RADIO.RETRY; }); };   // (no press yet, perhaps: tried again in a moment)
		if (loaded === song.id) { if (!fetching) go(); return true; }
		loaded = song.id; audio.volume = RADIO.VOLUME; told(song);
		if (!fetchUrl) { audio.src = base + song.id + '.m4a'; go(); return true; }
		// (fetched whole and played from memory: the songs' site does not serve a part of a file, which a phone's
		// player asks for when it is given the address itself)
		const mine = ++asked; fetching = true; audio.pause();
		fetchUrl(base + song.id + '.m4a').then((url) => { if (mine !== asked) return; fetching = false; audio.src = url; if (on && wants) go(); }, () => { if (mine !== asked) return; fetching = false; failed(); });
		return true;
	}
	function failed() { if (!on || !now) return; if (++bad >= RADIO.GIVE_UP) { gaveUp = true; wants = false; return; } loaded = ''; start(step(1)); }
	const R = {
		get on() { return on; }, get now() { return now; }, get playing() { return !!now && wants && !audio.paused; },
		list,
		play(id) { gaveUp = false; bad = 0; const L = list(), s = id ? L.find((q) => q.id === id) : now || L.find((q) => q.id === kept.last) || L[0]; if (!s) return false; if (!on) { on = true; } return start(s); },
		next() { gaveUp = false; bad = 0; return start(step(1)); },
		prev() { gaveUp = false; bad = 0; return start(step(-1)); },
		setOn(v) { on = !!v; gaveUp = false; bad = 0; if (!on) { wants = false; audio.pause(); } keep(); return on; },
		drive(inCar, hidden = false) {
			if (!on || gaveUp) return;
			if (!inCar || hidden) { if (wants) { wants = false; audio.pause(); } return; }
			if (wait > 0) { wait--; return; }
			if (!now) { R.play(); return; }
			if (fetching) { wants = true; return; }
			if (!wants || audio.paused) { wants = true; const p = audio.play(); if (p && p.catch) p.catch(() => { wait = RADIO.RETRY; }); }
		},
		state: () => ({ on, now: now ? now.id : '', title: now ? now.title : '', playing: R.playing, gaveUp, fetching, url: now ? base + now.id + '.m4a' : '', src: audio.src || '', have: list().length }),
		/** In a press or a key (the browser's rule: sound starts in the user's own gesture): a breath of silence, so that what is played later is allowed. */
		unlock() { if (unlocked || !on) return; unlocked = true; if (audio.src) return; try { audio.src = SILENCE; const p = audio.play(); if (p && p.then) p.then(() => { if (audio.src === SILENCE) audio.pause(); }, () => { unlocked = false; }); } catch (e) { unlocked = false; } },
	};
	audio.addEventListener('ended', () => { bad = 0; if (on) start(step(1)); });
	audio.addEventListener('playing', () => { bad = 0; });
	audio.addEventListener('error', () => { if (!fetching) failed(); });
	return R;
}
