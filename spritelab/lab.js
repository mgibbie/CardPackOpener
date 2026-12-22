// spritelab/lab.js — THE SPRITE LAB (owner, 2026-12-18: the Sprite Completion Project). The owner's test bench for the Mystery
// Dungeon style sheets every creature needs (the ones MicaSurvivor and Poketactica draw): walk around a field as the creature in 8
// directions, spin it through them, play each animation and step its frames, attack a dummy, see its anchor, shadow and ground
// line, and say Yes / No / Reroll on the sheet. The verdicts are kept on the server (owner only: 'spritelab-verdict') for a dev
// session to read back. Keyboard, controller and touch all work (site/input.js; on-screen pad and buttons).
//
// The sheets it shows: "sets". The real SpriteCollab sheets and the stand-ins the games use today come from
// micasurvivor/js/data/sprites-meta.js; a set made by the project (a pilot) is listed in spritelab/sets.json as
// { id, name, base, meta } with a meta file of the same shape, keyed by the same numbers.
import { startInput } from '/site/input.js';
import { sfx } from '/site/ui/sfx.js';

const OWNER = 'mgibbie';
const ANIMS = ['Idle', 'Walk', 'Attack', 'Shoot', 'Charge', 'Hurt', 'Faint'];
const DIRS = ['Down', 'DownRight', 'Right', 'UpRight', 'Up', 'UpLeft', 'Left', 'DownLeft'];
const VEC = [[0, 1], [1, 1], [1, 0], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1]];
const FW = 320, FH = 208;   // (the field, in its own pixels)
const SPEED = 1.1;          // (field pixels a tick)
const $ = (s, r = document) => r.querySelector(s);
const el = { lab: $('#lab'), closed: $('#lab-closed'), field: $('.lab-field'), name: $('.lab-name'), sub: $('.lab-sub'), set: $('.lab-set'), anims: $('.lab-anims'),
	frame: $('.lab-frame'), front: $('.lab-front'), back: $('.lab-back'), facts: $('.lab-facts'), now: $('.lab-now'), note: $('.lab-note'), count: $('.lab-count'), play: $('.b-play') };
const g = el.field.getContext('2d');
g.imageSmoothingEnabled = false;

// ---------------------------------------------------------------- who may use it
async function signedInAs() {
	try { const s = JSON.parse(localStorage.getItem('magepunk_mp_state_v1') || 'null'); return s && s.username ? String(s.username) : null; } catch (e) { return null; }
}
let MP = null;
async function call(action, payload) { try { MP = MP || await import('/battlecards/mpmode.js'); return await MP.call(action, payload); } catch (e) { return { error: String(e && e.message || e) }; } }

// ---------------------------------------------------------------- the data
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('could not load ' + src)); document.head.appendChild(s); }); }
const getJson = async (u, d) => { try { const r = await fetch(u); return r.ok ? await r.json() : d; } catch (e) { return d; } };
const SETS = [];        // [{ id, name, base, meta: {num: entry}, only: Set of nums | null }]
let SPECIES = [];       // [{ num, name, sprite }]
const L = { set: null, list: [], i: 0, cur: null, anim: 'Idle', dir: 0, frame: 0, tick: 0, playing: true, spin: false, spinT: 0, once: null,
	x: FW / 2, y: FH / 2 + 20, moving: false, held: new Set(), target: null, over: { anchor: true, shadow: true, base: false, box: false, big: false },
	verdicts: {}, dummy: { x: FW / 2 + 70, y: FH / 2 + 20, hit: 0 }, img: new Map(), colours: new Map(), ready: false };

async function loadData() {
	window.G = window.G || {};
	await loadScript('/micasurvivor/js/data/sprites-meta.js');
	const META = window.G.SPRITE_META || {};
	const idx = await getJson('/overworld/data/species_index.json', {});
	const byNum = new Map();
	for (const s of Object.values(idx)) if (s && Number.isFinite(s.num) && !byNum.has(s.num)) byNum.set(s.num, { num: s.num, name: s.name, sprite: s.sprite });
	for (const k of Object.keys(META)) { const n = +k; if (!byNum.has(n)) byNum.set(n, { num: n, name: (n > 10000 ? 'Form ' : '#') + n, sprite: null }); }
	SPECIES = [...byNum.values()].sort((a, b) => (a.num < 0) - (b.num < 0) || Math.abs(a.num) - Math.abs(b.num));
	const real = {}, stand = {};
	for (const [k, m] of Object.entries(META)) (m.src ? stand : real)[k] = m;
	SETS.push({ id: 'real', name: `Real sheets (${Object.keys(real).length})`, base: '/micasurvivor/assets/pokemon/', meta: real });
	SETS.push({ id: 'standin', name: `Stand-ins the games use now (${Object.keys(stand).length})`, base: '/micasurvivor/assets/pokemon/', meta: stand });
	const missing = SPECIES.filter((s) => !META[s.num]);
	SETS.push({ id: 'missing', name: `No sheet yet (${missing.length})`, base: null, meta: {}, only: new Set(missing.map((s) => s.num)) });
	for (const x of await getJson('/spritelab/sets.json', [])) {
		if (!x || !/^[a-z0-9_-]{1,24}$/.test(x.id || '') || !x.base || !x.meta) continue;
		const meta = await getJson(x.meta, {});
		SETS.push({ id: x.id, name: `${x.name || x.id} (${Object.keys(meta).length})`, base: x.base, meta, group: 'new' });
	}
	// the new sheets' own category (the owner, 2026-12-18): every set the project made, together. Each entry keeps its batch
	// (_set: where its verdict is saved) and that batch's folder (_base); a creature in two batches shows its newest.
	const made = SETS.filter((s) => s.group === 'new');
	if (made.length) {
		const all = {};
		for (const s of made) for (const [k, m] of Object.entries(s.meta)) all[k] = { ...m, _set: s.id, _base: s.base };
		SETS.push({ id: 'new', name: `All new sheets (${Object.keys(all).length})`, base: null, meta: all, group: 'new', first: true });
	}
}
// which batch a creature of the shown set belongs to (its verdict is saved there, whichever list it was reviewed from)
const setOf = (num) => { const m = L.set && L.set.meta[num]; return (m && m._set) || (L.set && L.set.id) || ''; };
const entriesOf = (set) => SPECIES.filter((s) => (set.only ? set.only.has(s.num) : !!set.meta[s.num]));
const metaOf = () => (L.set && L.cur ? L.set.meta[L.cur.num] || null : null);
const animOf = (name) => { const m = metaOf(); return m && m.a ? m.a[name] || null : null; };
function sheetUrl(name) {
	const m = metaOf(), base = (m && m._base) || L.set.base; if (!m || !base) return null;
	// (the sheets are cached for a week, the meta for minutes: a sheet packed again at a new frame size must not be drawn from
	// the old image with the new sizes, which shows pieces of 2 frames at once (the owner, 2026-12-22: Feleng and Felunge
	// "glitchy/scrolling between images"). So its address carries the version of what it is: the set's own stamp when it
	// has one, and always its frame size)
	const a = m.a && m.a[name], v = [m.v, a && a.w + 'x' + a.h + 'x' + (a.n || 0)].filter(Boolean).join('-');
	return `${base}${m.al || L.cur.num}/${m.src ? m.src + '/' : ''}${name}.png${v ? '?v=' + encodeURIComponent(v) : ''}`;
}
function image(url) {
	if (!url) return null;
	let im = L.img.get(url);
	if (!im) { im = new Image(); im.decoding = 'async'; im.src = url; im.onload = () => { countColours(url, im); facts(); }; L.img.set(url, im); }
	return im.complete && im.naturalWidth ? im : null;
}
function countColours(url, im) {
	if (L.colours.has(url)) return;
	try {
		const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
		const x = c.getContext('2d'); x.drawImage(im, 0, 0);
		const d = x.getImageData(0, 0, c.width, c.height).data, seen = new Set(); let soft = 0;
		for (let i = 0; i < d.length; i += 4) { if (d[i + 3] === 0) continue; if (d[i + 3] < 255) soft++; seen.add((d[i] << 16) | (d[i + 1] << 8) | d[i + 2]); }
		L.colours.set(url, { n: seen.size, soft });
	} catch (e) { L.colours.set(url, { n: null, soft: null }); }
}

// ---------------------------------------------------------------- choosing what is shown
function useSet(id) {
	L.set = SETS.find((s) => s.id === id) || SETS[0];
	L.list = entriesOf(L.set);
	el.set.value = L.set.id;
	select(0);
}
function select(i) {
	if (!L.list.length) { L.cur = null; draw(); facts(); return; }
	L.i = ((i % L.list.length) + L.list.length) % L.list.length;
	L.cur = L.list[L.i];
	L.frame = 0; L.tick = 0; L.once = null;
	if (!animOf(L.anim)) L.anim = 'Idle';
	el.name.textContent = L.cur.name;
	el.sub.textContent = `${L.cur.num < 0 ? 'Fakemon ' + L.cur.num : '#' + L.cur.num} · ${L.i + 1} of ${L.list.length}`;
	const spr = L.cur.sprite ? '/overworld/data/pokemon/' + L.cur.sprite : '';
	el.front.src = spr; el.back.src = spr ? spr.replace(/\.png$/, '-b.png') : '';
	el.note.value = (verdict() || {}).note || '';
	buttons(); facts(); showVerdict();
	for (const a of ANIMS) image(animOf(a) ? sheetUrl(a) : null);   // (load them all now: switching is then at once)
}
const key = () => (L.set && L.cur ? setOf(L.cur.num) + '/' + L.cur.num : '');
const verdict = () => L.verdicts[key()] || null;

// ---------------------------------------------------------------- the panel
function buttons() {
	el.anims.textContent = '';
	ANIMS.forEach((a, n) => {
		const b = document.createElement('button'); b.type = 'button'; b.className = 'bal-btn b-anim' + (a === L.anim ? ' is-on' : '') + (animOf(a) ? '' : ' is-missing');
		b.textContent = `${n + 1} ${a}`; b.dataset.anim = a; b.title = animOf(a) ? `${a} (${n + 1})` : `${a}: not in this sheet`;
		b.addEventListener('click', () => setAnim(a)); el.anims.appendChild(b);
	});
	facts();   // (the panel names the animation being shown, whatever changed it)
}
function facts() {
	if (!L.cur) { el.facts.textContent = ''; return; }
	const m = metaOf(), a = animOf(L.anim), url = a ? sheetUrl(L.anim) : null, col = url ? L.colours.get(url) : null;
	const shownSet = (m && m._set && SETS.find((s) => s.id === m._set)) || L.set;
	const rows = [['Set', shownSet.name.replace(/ \(\d+\)$/, '')],['Kind', m ? (m.src ? 'stand-in: ' + m.src : 'full sheet') : 'none']];
	if (a) rows.push(['Animation', L.anim], ['Frame', `${a.w} × ${a.h}`], ['Frames', String(a.n)], ['Rows', a.r === 8 ? '8 directions' : a.r + ' (the rest mirrored or shared)'], ['Anchor', `${a.ax}, ${a.ay}`], ['Shadow', ['small', 'normal', 'large'][m.s] || String(m.s)]);
	if (col) rows.push(['Colours', col.n == null ? '?' : String(col.n)], ['Soft pixels', col.soft == null ? '?' : String(col.soft)]);
	// side rows the facing check turned round, and the ones it could not decide (tools/sprites/pack.mjs facingFlips): look at those
	if (m && m.turned && Object.keys(m.turned).length) rows.push(['Turned', Object.entries(m.turned).map(([k, r]) => `${k} ${r.map((x) => DIRS[x]).join(', ')}`).join('; ')]);
	if (m && m.check && m.check.length) rows.push(['Check facing', m.check.join('; ')]);
	el.facts.innerHTML = rows.map(([k, v]) => `<dt>${k}</dt><dd${(k === 'Colours' && col && col.n > 15) || (k === 'Soft pixels' && col && col.soft > 0) || k === 'Check facing' ? ' class="is-bad"' : ''}>${String(v).replace(/[<&]/g, (c) => (c === '<' ? '&lt;' : '&amp;'))}</dd>`).join('');
	const have = L.list.filter((s) => L.verdicts[setOf(s.num) + '/' + s.num]).length;
	el.count.textContent = `${have} of ${L.list.length} reviewed in this set`;
}
function showVerdict() {
	const v = verdict();
	el.now.className = 'lab-now bal-muted' + (v ? ' v-' + v.v : '');
	el.now.textContent = v ? `Verdict: ${v.v === 'yes' ? 'Yes' : v.v === 'no' ? 'No' : 'Reroll'}${v.note ? ' · ' + v.note : ''}` : 'No verdict yet';
}

// ---------------------------------------------------------------- what the owner does
function setAnim(a) { if (!animOf(a)) { flash(`${a}: not in this sheet`); return; } L.anim = a; L.frame = 0; L.tick = 0; L.once = null; buttons(); facts(); }
function attack() { if (!animOf('Attack')) { flash('no Attack in this sheet'); return; } L.once = { anim: 'Attack', back: L.anim }; L.anim = 'Attack'; L.frame = 0; L.tick = 0; L.spin = false; buttons(); }
function step(n) { const a = animOf(L.anim); if (!a) return; L.playing = false; el.play.textContent = 'Play'; L.frame = (L.frame + n + a.n) % a.n; L.tick = 0; }
function togglePlay() { L.playing = !L.playing; el.play.textContent = L.playing ? 'Pause' : 'Play'; }
function toggleSpin() { L.spin = !L.spin; L.spinT = 0; }
async function judge(v) {
	if (!L.cur) return;
	const k = key(), note = el.note.value.trim(), was = L.verdicts[k];
	L.verdicts[k] = { v, ...(note ? { note } : {}), ts: Date.now() }; showVerdict(); facts();
	const r = await call('spritelab-verdict', { set: setOf(L.cur.num), id: String(L.cur.num), v, note });
	if (!r || r.error) { if (was) L.verdicts[k] = was; else delete L.verdicts[k]; showVerdict(); facts(); flash('not saved: ' + (r && r.error || 'no answer')); return; }
	L.verdicts[k] = r.verdict; showVerdict(); facts(); LAB.saved.push({ k, v });
}
function nextToReview() {
	for (let d = 1; d <= L.list.length; d++) { const j = (L.i + d) % L.list.length; if (!L.verdicts[setOf(L.list[j].num) + '/' + L.list[j].num]) { select(j); return; } }
	flash('every sheet in this set has a verdict');
}
let flashT = 0, flashMsg = '';
function flash(s) { flashMsg = s; flashT = 150; }

// ---------------------------------------------------------------- the field
function tickOnce() {
	const a = animOf(L.anim);
	// (walking: the keys, a held on-screen pad button, or a tap on the field to walk to)
	let dx = 0, dy = 0;
	// (each of the four is read on its own, so two held together walk diagonally: direction() gives only the latest one)
	const H = (d) => !!(inp && inp.held(d)) || L.held.has(d);
	if (H('left') && !H('right')) dx = -1; else if (H('right') && !H('left')) dx = 1;
	if (H('up') && !H('down')) dy = -1; else if (H('down') && !H('up')) dy = 1;
	if (!dx && !dy && L.target) { const tx = L.target.x - L.x, ty = L.target.y - L.y; if (Math.hypot(tx, ty) < 2) L.target = null; else { dx = Math.abs(tx) > 2 ? Math.sign(tx) : 0; dy = Math.abs(ty) > 2 ? Math.sign(ty) : 0; } }
	const moving = !!(dx || dy) && !L.once;
	if (moving) {
		L.spin = false;
		L.dir = VEC.findIndex(([x, y]) => x === dx && y === dy);
		const k = dx && dy ? SPEED / Math.SQRT2 : SPEED;
		L.x = Math.max(12, Math.min(FW - 12, L.x + dx * k)); L.y = Math.max(24, Math.min(FH - 6, L.y + dy * k));
		if (L.anim !== 'Walk' && animOf('Walk')) { L.anim = 'Walk'; L.frame = 0; L.tick = 0; buttons(); }
	} else if (L.moving && L.anim === 'Walk') { L.anim = 'Idle'; L.frame = 0; L.tick = 0; buttons(); }
	L.moving = moving;
	if (L.spin) { if (++L.spinT >= 40) { L.spinT = 0; L.dir = (L.dir + 1) % 8; } }
	// (the frames, by the sheet's own durations, in 1/60 s)
	if (a && L.playing) {
		const dur = a.d[L.frame % a.d.length] || 8;
		if (++L.tick >= dur) {
			L.tick = 0; L.frame++;
			if (L.once && L.frame === Math.floor(a.n / 2)) { const ax = L.x + VEC[L.dir][0] * 24, ay = L.y + VEC[L.dir][1] * 16; if (Math.hypot(ax - L.dummy.x, ay - L.dummy.y) < 34) L.dummy.hit = 24; }
			if (L.frame >= a.n) { L.frame = 0; if (L.once) { L.anim = animOf(L.once.back) && L.once.back !== 'Attack' ? L.once.back : 'Idle'; L.once = null; buttons(); } }
		}
	}
	if (L.dummy.hit > 0) L.dummy.hit--;
	if (flashT > 0) flashT--;
}
function ground() {
	// (a field of grass in two shades, the same every time, with a faint tile grid)
	for (let y = 0; y < FH; y += 16) for (let x = 0; x < FW; x += 16) { g.fillStyle = ((x + y) / 16) % 2 ? '#4f9a5a' : '#4a9354'; g.fillRect(x, y, 16, 16); }
	g.fillStyle = 'rgba(255,255,255,.06)'; for (let x = 0; x < FW; x += 16) g.fillRect(x, 0, 1, FH); for (let y = 0; y < FH; y += 16) g.fillRect(0, y, FW, 1);
}
function shadow(x, y, s) { const w = [8, 12, 18][s] || 12; g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(x, y, w / 2, w / 5, 0, 0, Math.PI * 2); g.fill(); }
function drawDummy() {
	const d = L.dummy, j = d.hit ? (d.hit % 4 < 2 ? 2 : -2) : 0;
	shadow(d.x, d.y, 1);
	g.fillStyle = d.hit ? '#fff' : '#b9894f'; g.fillRect(d.x - 5 + j, d.y - 22, 10, 22);
	g.fillStyle = d.hit ? '#fff' : '#e3c49a'; g.fillRect(d.x - 7 + j, d.y - 30, 14, 10);
	g.fillStyle = '#5a3d1e'; g.fillRect(d.x - 1 + j, d.y - 20, 2, 18);
}
function drawCreature() {
	const a = animOf(L.anim), m = metaOf(), url = a ? sheetUrl(L.anim) : null, im = image(url), S = L.over.big ? 2 : 1;
	if (L.over.shadow) shadow(L.x, L.y, m ? m.s : 1);
	if (!a || !im) {
		// (no sheet: the battle sprite, so there is still something to walk about)
		const f = el.front; if (f.complete && f.naturalWidth) { const w = f.naturalWidth / 2, h = f.naturalHeight / 2; g.drawImage(f, Math.round(L.x - w / 2), Math.round(L.y - h + 4), w, h); }
		return;
	}
	const row = m.dm ? m.dm[L.dir] : Math.min(L.dir, a.r - 1), flip = m.fx ? !!m.fx[L.dir] : false, fr = L.frame % a.n;
	const k = m.k || 1, w = a.w * k * S, h = a.h * k * S, ox = Math.round(L.x - (flip ? a.w - a.ax : a.ax) * k * S), oy = Math.round(L.y - a.ay * k * S);
	g.save();
	if (flip) { g.translate(ox + w, oy); g.scale(-1, 1); g.drawImage(im, fr * a.w, row * a.h, a.w, a.h, 0, 0, w, h); }
	else g.drawImage(im, fr * a.w, row * a.h, a.w, a.h, ox, oy, w, h);
	g.restore();
	if (L.over.box) { g.strokeStyle = 'rgba(255,255,0,.8)'; g.lineWidth = 1; g.strokeRect(ox + .5, oy + .5, w - 1, h - 1); }
	if (L.over.base) { g.fillStyle = 'rgba(255,80,80,.9)'; g.fillRect(L.x - 24, Math.round(L.y), 48, 1); }
	if (L.over.anchor) { g.fillStyle = '#ff3b6b'; g.fillRect(Math.round(L.x) - 3, Math.round(L.y), 7, 1); g.fillRect(Math.round(L.x), Math.round(L.y) - 3, 1, 7); }
}
function draw() {
	ground();
	// (the dummy and the creature, the one further up the field first)
	const order = L.dummy.y < L.y ? [drawDummy, drawCreature] : [drawCreature, drawDummy];
	for (const f of order) f();
	const a = animOf(L.anim);
	g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, 0, FW, 13);
	g.fillStyle = '#fff'; g.font = '10px m6x11plus, monospace'; g.textBaseline = 'top';
	g.fillText(`${L.anim} · ${DIRS[L.dir]}${L.spin ? ' · spinning' : ''}${a ? '' : ' · no sheet'}`, 4, 2);
	if (flashT > 0) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, FH - 16, FW, 16); g.fillStyle = '#ffd43b'; g.fillText(flashMsg, 4, FH - 13); }
	el.frame.textContent = a ? `frame ${L.frame % a.n + 1} of ${a.n} · ${a.d[L.frame % a.d.length] || '?'}/60 s` : '';
}
let last = 0, acc = 0;
function loop(t) {
	if (!last) last = t;
	acc = Math.min(acc + (t - last), 250); last = t;
	while (acc >= 1000 / 60) { tickOnce(); acc -= 1000 / 60; }
	draw();
	requestAnimationFrame(loop);
}

// ---------------------------------------------------------------- input: keys, controller, touch
let inp = null;
function wire() {
	inp = startInput({
		pad: true,
		own: ['KeyY', 'KeyN', 'KeyR', 'Comma', 'Period', 'Space', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7'],
		onAction(action) {
			if (action === 'confirm') { attack(); return true; }
			if (action === 'context') { toggleSpin(); return true; }
			if (action === 'secondary') { const have = ANIMS.filter(animOf); if (have.length) setAnim(have[(have.indexOf(L.anim) + 1) % have.length]); return true; }
			if (action === 'prev') { select(L.i - 1); return true; }
			if (action === 'next') { select(L.i + 1); return true; }
			if (action === 'menu') { nextToReview(); return true; }
			return ['up', 'down', 'left', 'right'].includes(action);   // (walking is read every tick from inp.direction())
		},
	});
	addEventListener('keydown', (e) => {
		if (e.target && /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
		const k = e.code;
		if (k === 'KeyY') judge('yes'); else if (k === 'KeyN') judge('no'); else if (k === 'KeyR') judge('reroll');
		else if (k === 'Comma') step(-1); else if (k === 'Period') step(1); else if (k === 'Space') togglePlay();
		else if (/^Digit[1-7]$/.test(k)) setAnim(ANIMS[+k.slice(5) - 1]); else return;
		e.preventDefault();
	});
	const on = (s, f) => $(s).addEventListener('click', f);
	on('.b-prev', () => select(L.i - 1)); on('.b-next', () => select(L.i + 1)); on('.b-queue', nextToReview);
	on('.b-attack', attack); on('.b-spin', toggleSpin); on('.b-play', togglePlay); on('.b-step', () => step(1)); on('.b-step-back', () => step(-1));
	on('.b-yes', () => judge('yes')); on('.b-no', () => judge('no')); on('.b-reroll', () => judge('reroll'));
	el.set.addEventListener('change', () => useSet(el.set.value));
	for (const c of document.querySelectorAll('.lab-overlays input')) c.addEventListener('change', () => { L.over[c.dataset.o] = c.checked; });
	// (the on-screen pad: held while pressed)
	for (const b of document.querySelectorAll('.lab-pad [data-d]')) {
		const d = b.dataset.d, up = () => L.held.delete(d);
		b.addEventListener('pointerdown', (e) => { e.preventDefault(); L.held.add(d); L.target = null; try { b.setPointerCapture(e.pointerId); } catch (x) { /* none */ } });
		for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(ev, up);
	}
	// (a tap or click on the field: walk there)
	el.field.addEventListener('pointerdown', (e) => { const r = el.field.getBoundingClientRect(); L.target = { x: (e.clientX - r.left) * FW / r.width, y: (e.clientY - r.top) * FH / r.height }; });
	sfx.wire(document);
}

// ---------------------------------------------------------------- a new creature from an image (owner)
// The owner drops an image (or pastes one, or chooses a file); it is sent, scaled to 512 px at most, with an optional name idea and
// notes, and becomes a task in the bug-report list (server: creature-request). "Waiting to be made" lists the open ones.
const NC = { box: $('#nc'), drop: $('.nc-drop'), file: $('.nc-file'), img: $('.nc-preview'), dropText: $('.nc-drop-text'), name: $('.nc-name'), notes: $('.nc-notes'), send: $('.b-nc-send'), msg: $('.nc-msg'), list: $('.nc-list'), data: null, busy: false };
const NCMAX = 512;
async function ncRead(file) {
	if (!file || !/^image\/(png|jpeg|webp|gif)$/.test(file.type)) { NC.msg.textContent = 'that is not a PNG, JPEG, WebP or GIF image'; return; }
	const url = await new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(file); });
	const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('unreadable image')); i.src = url; });
	// (a large image is scaled down to 512 px on its longer side; a small one, a sprite, is sent as it is, every pixel kept)
	let data = url;
	const k = Math.min(1, NCMAX / Math.max(im.naturalWidth, im.naturalHeight));
	if (k < 1 || file.type === 'image/gif') {
		const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
		const x = c.getContext('2d'); x.imageSmoothingEnabled = k < 1; x.drawImage(im, 0, 0, c.width, c.height);
		data = c.toDataURL('image/png'); if (data.length > 880000) data = c.toDataURL('image/webp', 0.9);
	}
	NC.data = data; NC.img.src = data; NC.img.hidden = false; NC.dropText.hidden = true; NC.send.disabled = false;
	NC.msg.textContent = `ready: ${im.naturalWidth} × ${im.naturalHeight}${k < 1 ? ', sent at ' + Math.round(im.naturalWidth * k) + ' × ' + Math.round(im.naturalHeight * k) : ''}`;
}
async function ncSend() {
	if (!NC.data || NC.busy) return;
	NC.busy = true; NC.send.disabled = true; NC.msg.textContent = 'sending…';
	const r = await call('creature-request', { image: NC.data, name: NC.name.value.trim(), notes: NC.notes.value.trim() });
	NC.busy = false;
	if (!r || r.error) { NC.send.disabled = false; NC.msg.textContent = 'not sent: ' + (r && r.error || 'no answer'); return; }
	LAB.requests.push(r.id);
	NC.data = null; NC.img.hidden = true; NC.img.removeAttribute('src'); NC.dropText.hidden = false; NC.name.value = ''; NC.notes.value = '';
	NC.msg.textContent = 'sent: it is in the bug-report list as a task'; ncList();
}
async function ncList() {
	const r = await call('bug-list', {});
	const mine = ((r && r.bugs) || []).filter((b) => b.context && b.context.kind === 'creature').sort((a, b) => b.ts - a.ts);
	NC.list.textContent = mine.length ? '' : 'none yet';
	for (const b of mine) {
		const it = document.createElement('div'); it.className = 'nc-item';
		const img = document.createElement('img'); img.alt = ''; it.appendChild(img);
		const t = document.createElement('span'); t.textContent = b.title.replace(/^New creature:?\s*/, '') || 'from an image'; it.appendChild(t);
		NC.list.appendChild(it);
		call('creature-image', { key: b.context.image }).then((x) => { if (x && x.image) img.src = x.image; });
	}
}
function ncOpen() { NC.box.hidden = false; NC.msg.textContent = ''; ncList(); setTimeout(() => NC.drop.focus(), 0); }
function ncClose() { NC.box.hidden = true; }
function wireNc() {
	$('.b-newcreature').addEventListener('click', ncOpen);
	$('.b-nc-close').addEventListener('click', ncClose);
	NC.send.addEventListener('click', ncSend);
	NC.file.addEventListener('change', () => ncRead(NC.file.files[0]));
	NC.drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); NC.file.click(); } });
	for (const ev of ['dragenter', 'dragover']) NC.drop.addEventListener(ev, (e) => { e.preventDefault(); NC.drop.classList.add('is-over'); });
	for (const ev of ['dragleave', 'drop']) NC.drop.addEventListener(ev, () => NC.drop.classList.remove('is-over'));
	NC.drop.addEventListener('drop', (e) => { e.preventDefault(); ncRead(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]); });
	addEventListener('paste', (e) => { if (NC.box.hidden) return; const f = [...((e.clipboardData && e.clipboardData.files) || [])][0]; if (f) { e.preventDefault(); ncRead(f); } });
	addEventListener('keydown', (e) => { if (!NC.box.hidden && e.key === 'Escape') ncClose(); });
}

// ---------------------------------------------------------------- start
const LAB = window.__lab = { ready: false, saved: [], requests: [], openNew: () => ncOpen(), sheetUrl: (n) => sheetUrl(n), meta: () => metaOf(), state: () => ({ set: L.set && L.set.id, i: L.i, n: L.list.length, num: L.cur && L.cur.num, name: L.cur && L.cur.name, anim: L.anim, dir: L.dir, frame: L.frame, playing: L.playing, spin: L.spin, x: L.x, y: L.y, dummyHit: L.dummy.hit, verdict: verdict() }),
	sets: () => SETS.map((s) => ({ id: s.id, name: s.name, n: entriesOf(s).length })), useSet: (id) => useSet(id), select: (i) => select(i), find: (num) => { const j = L.list.findIndex((s) => s.num === num); if (j >= 0) select(j); return j; },
	colours: () => { const a = animOf(L.anim); return a ? L.colours.get(sheetUrl(L.anim)) || null : null; } };
(async () => {
	const who = await signedInAs();
	if (who !== OWNER) { el.closed.hidden = false; LAB.closed = true; LAB.ready = true; return; }
	el.lab.hidden = false;
	await loadData();
	// two categories: what the games use now, and the new sheets ("All new sheets" first, then each batch)
	const group = (label, list) => { if (!list.length) return; const g = document.createElement('optgroup'); g.label = label; for (const s of list) { const o = document.createElement('option'); o.value = s.id; o.textContent = s.name; g.appendChild(o); } el.set.appendChild(g); };
	group('In the games', SETS.filter((s) => s.group !== 'new'));
	group('New sheets', SETS.filter((s) => s.group === 'new').sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0)));
	const r = await call('spritelab-verdicts', {});
	if (r && r.verdicts) L.verdicts = r.verdicts;
	// (on a small screen the creature is drawn at twice its size from the start)
	if (innerWidth < 860) { L.over.big = true; const b = document.querySelector('.lab-overlays [data-o="big"]'); if (b) b.checked = true; }
	wire(); wireNc();
	useSet(new URLSearchParams(location.search).get('set') || 'real');
	const want = Number(new URLSearchParams(location.search).get('id'));
	if (Number.isFinite(want) && want) LAB.find(want);
	requestAnimationFrame(loop);
	LAB.ready = true;
})();
