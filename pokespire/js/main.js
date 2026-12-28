// Pokespire — the page (Plans/POKESPIRE_PLAN.md, stage 5). It draws ONLY from viewRun() objects (pokespire/js/run.js),
// so the player, a spectator and a replay draw the same thing; in a normal run the buttons are made from legalRun(R),
// so the page can offer nothing the rules don't take. On Micatro's look (micatro/css/micatro.css, the kit's sounds).
//
//   normal      : a run on this device -> an action -> render -> friends watch (publish-pokespire)
//   ?spectate=u : read-only: a friend's published view
//   ?replay=<seed>.<campaign>.<acts> : read-only: a finished run played again step by step (record.js), &t= a moment
//   ?seed=X     : New run plays that seed (practice: no stars)
//
// Controls (site/input.js, the owner's scheme): arrows / WASD / d-pad move the ring, Z / A picks, X / B backs out,
// Q / E (L / R) change which of your Pokemon's hand is shown in a fight, V / Y ends the turn, C / X opens the bag,
// Enter / Start the options. Touch: tap anything.
import * as Run from './run.js';
import * as Rec from './record.js';
import * as SV from './save.js';
import * as Stars from '/site/stars.js';
import { CARD, ABILITY, act as fightAct, actFrames as fightFrames, actMoves as fightMoves, view as fightView } from './combat.js';
import { cardHTML, loadPainted } from './cardart.js';
import { REGIONS, themeOf, stopOf, backdropSVG, platformOf, regionMapSVG, badgeArt, badgeSVG, isCrystal } from './themes.js';
import { moveFx, fxHTML, weatherHTML, terrainHTML, soundOf, statusHTML, statusOf, STATUS, hazardsHTML, roomsHTML } from './movefx.js';
import { faceHTML, nameInWho, nodeTrainer, storyHTML, vsHTML } from './story.js';
import { FxLayer } from './particles.js';
import { SceneLayer, hourOf, LANDS } from './scenery.js';
import { startTitle } from './titleart.js';
import { PlaceLayer } from './places.js';
import { StageLayer } from './stage3d.js';
import { MapLayer } from './mapscene.js';
import { startQuality, slowWatch, LEVEL_NAME } from './quality.js';
import { startCardPaint, startCardTilt } from './cardpaint.js';
import { SPECIES } from './species.js';
import { starterDeck } from './monsters.js';
import { ITEM } from './items.js';
import { KEY } from './relics.js';
import { statusWord, wordsOfCard, tipsOfCard, fieldWord, fieldOfCard, NEW_WORDS } from './words.js';
import { runStats, timeWords } from './runstats.js';
import { ITEM_ICON } from './itemicons.js';
import { CAMPAIGNS, CAMPAIGN_IDS } from './campaigns.js';
import { sfx } from '/site/ui/sfx.js';
import { buttonLabel } from '/site/gamepad.js';
import { startInput, keyLabel, isTyping } from '/site/input.js';
import { clipStart, copyClip } from '/site/clip.js';

const params = new URLSearchParams(location.search);
const SPECTATE = (params.get('spectate') || '').trim().toLowerCase();
const REPLAY = SV.parseReplayParam(params.get('replay'));
const MODE = REPLAY ? 'replay' : SPECTATE ? 'spectate' : 'normal';
const SEED_PARAM = /^[A-Za-z0-9_-]{1,40}$/.test(params.get('seed') || '') ? params.get('seed') : '';

// ------------------------------------------------------------------ small helpers
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
function btn(label, cls, fn, opt = {}) {
	const b = h('button', 'btn ' + cls, label);
	b.type = 'button';
	if (opt.disabled) b.disabled = true;
	if (opt.title) b.title = opt.title;
	b.addEventListener('click', (e) => { if (b.disabled) return; sfx.press(); fn(e); });
	return b;
}
const TYPE_COL = { Normal: '#a8a77a', Fire: '#ee8130', Water: '#6390f0', Grass: '#7ac74c', Electric: '#f7d02c', Ice: '#96d9d6', Fighting: '#c22e28', Poison: '#a33ea1', Ground: '#e2bf65', Flying: '#a98ff3', Psychic: '#f95587', Bug: '#a6b91a', Rock: '#b6a136', Ghost: '#735797', Dragon: '#6f35fc', Dark: '#705746', Steel: '#b7b7ce', Fairy: '#d685ad' };
// (a type's chip carries its sign: a white 16 x 16 shape of our own, pokespire/icons/type_<type>.png)
const typeChip = (t) => `<span class="ps-type" style="--tc:${TYPE_COL[t] || '#888'}">${TYPE_COL[t] ? `<span class="ps-nicon ps-ticon" data-type="${esc(t)}" aria-hidden="true" style="background-image:url('/pokespire/icons/type_${t.toLowerCase()}.png')"></span>` : ''}${esc(t)}</span>`;
const spriteOf = (sp, back) => { const p = SPECIES[sp] && SPECIES[sp].p; return p ? '/overworld/data/pokemon/' + (back ? p.replace(/\.png$/, '-b.png') : p) : ''; };
const img = (sp, back, cls = 'ps-spr') => { const s = spriteOf(sp, back); return s ? `<img class="${cls}" src="${s}" alt="" onerror="this.style.visibility='hidden'">` : `<span class="${cls}"></span>`; };
// (a node's icon is pixel art of our own, pokespire/icons/node_<type>.png from tools/pokespire_gen_icons.py: the emoji
//  the map used were drawn by each device its own way, and never in the game's pixels)
const NODE = { fight: 'Wild Pokémon', elite: 'Ace Trainer', rest: 'Pokémon Center', shop: 'Poké Mart', event: 'Event',
	treasure: 'Treasure', grass: 'Tall grass', gym: 'Gym', e4: 'Elite Four', champion: 'Champion', story: 'Story' };
const uiIcon = (name) => `<span class="ps-nicon ps-ui" data-icon="${name}" aria-hidden="true" style="background-image:url('/pokespire/icons/ui_${name}.png')"></span>`;
// (an item's own 24 x 24 icon: the game's, or one made for Pokespire (tools/pokespire_gen_item_icons.py); an item with
//  none falls back to the bag or the key)
const itemIcon = (id, fallback = 'bag') => (Object.prototype.hasOwnProperty.call(ITEM_ICON, id) ? `<span class="ps-nicon ps-item" data-item="${id}" aria-hidden="true" style="background-image:url('${ITEM_ICON[id]}')"></span>` : uiIcon(fallback));
const ITEM_ID_OF_NAME = new Map([...ITEM.values(), ...KEY.values()].map((x) => [x.name, x.id]));
const nodeIcon = (type) => `<span class="ps-nicon" data-icon="${type}" aria-hidden="true" style="background-image:url('/pokespire/icons/node_${type}.png')"></span>`;
const COND_NAME = (k) => statusWord(k).name;   // (polish 2, stage 1: a status has a name and words of its own: words.js)
const itemName = (id) => (ITEM.get(id) || KEY.get(id) || { name: id }).name;
const itemText = (id) => (ITEM.get(id) || KEY.get(id) || { text: '' }).text;

// ------------------------------------------------------------------ the stage (a design size, scaled to the screen)
const stage = document.getElementById('stage');
let portrait = false;
function resize() {
	const vw = (window.visualViewport && window.visualViewport.width) || innerWidth, vh = (window.visualViewport && window.visualViewport.height) || innerHeight;
	portrait = vh > vw * 1.1;
	// (POLISH 4, PASS 3: the stage's long side stretches to the screen's shape, 1400 to 1760, so it fills the screen: a phone held up
	//  showed a band of the page above it and a black one under it, a wide screen a strip at either side)
	const W = portrait ? 760 : Math.max(1400, Math.min(1760, Math.round(900 * vw / vh))), H = portrait ? Math.max(1400, Math.min(1760, Math.round(760 * vh / vw))) : 900;
	const s = Math.min(vw / W, vh / H);
	stage.style.width = W + 'px'; stage.style.height = H + 'px';
	stage.style.transform = `translate(${Math.max(0, (vw - W * s) / 2)}px, ${Math.max(0, (vh - H * s) / 2)}px) scale(${s})`;
	stage.classList.toggle('portrait', portrait);
	stage.classList.toggle('landscape', !portrait);
	if (pad) pad.draw();
}

// ------------------------------------------------------------------ the run
let R = null;       // the run (normal mode, and the replay viewer's)
let rec = null;     // its record { seed, campaign, acts, paid }
let V = null;       // the view on the stage
let net = null, publisher = null, pad = null;
const UI = { sel: null, menu: 'main' };

const legalNow = () => (MODE === 'normal' && R ? Run.legalRun(R) : null);
/** Do one of legalRun's actions: the run moves, the record grows by its two letters, the save follows. */
function act(a, instant = false) {   // (instant: a test's own step, drawn at once; a player's press gets the fight's last moment and the closing bars)
	if (MODE !== 'normal' || !R) return;
	let two;
	try { two = Rec.encode(R, a); } catch (e) { sfx.error(); return; }
	const before = R.phase;
	endOutro(); endClosing(); endSteps(); endEventScene();
	// (the blow that ends a fight: the engine goes straight to what comes next, so the fight's last moment is worked out here, to be shown)
	let last = null;
	if (!instant && before === 'combat' && a.t === 'fight' && R.combat && V && V.combat && QUALITY.budget().wipes) { try { const S1 = fightAct(R.combat, a.a); if (S1.phase !== 'player') last = { ...V, combat: fightView(S1), how: S1.phase }; } catch (e) { last = null; } }
	// (the enemies' turn: the engine plays it as one step, so what the fight looked like after each enemy is worked out here, to be shown)
	let steps = null, FM = null;
	// (polish 2, stage 5: the cards this action makes and moves, worked out here to be shown flying)
	let made = null, worked = null;
	if (!instant && before === 'combat' && a.t === 'fight' && a.a && a.a.t !== 'end' && a.a.t !== 'flee' && R.combat && V && V.combat && !STILL()) { try { const fm = fightMoves(R.combat, a.a); made = fm.moves; worked = fm.fired; } catch (e) { made = null; worked = null; } }
	if (!instant && before === 'combat' && a.t === 'fight' && a.a && a.a.t === 'end' && R.combat && V && V.combat && !STILL()) { try { steps = (FM = fightMoves(R.combat, a.a)).frames.map((x, i, all) => ({ moves: FM.moves.filter((m) => m.f === i), fired: FM.fired.filter((m) => m.f === i), by: x.by, id: x.id, tgt: x.tgt, played: x.played, last: !!x.last, i, n: all.length, v: { ...V, combat: fightView(x.S) } })); } catch (e) { steps = null; } }
	if (a.t === 'fight' && a.a && a.a.t === 'play') UI.advance = true;   // (a card played: if that hand has nothing left to play, the next Pokemon's opens)
	if (before === 'combat' && a.t === 'fight' && a.a && a.a.t === 'end') TURN_ENDED = true;
	HANDWAS = before === 'combat' ? [...stage.querySelectorAll('.ps-hand .ps-cardbtn[data-k]')].map((el) => { const r = (el.querySelector('.pc-card') || el).getBoundingClientRect(); return { k: el.dataset.k, x: r.left + r.width / 2, y: r.top + r.height / 2 }; }) : [];
	// (polish 2, stage 6: an event's choice is followed by a short scene)
	const evOpt = !instant && before === 'event' && a.t === 'choose' && V && V.pending && V.pending.options && QUALITY.budget().wipes ? V.pending.options[a.i] : null, evId = V && V.pending ? V.pending.event : null, log0 = R.log.length, logEnd = R.log[R.log.length - 1];
	R = Run.actRun(R, a);
	rec.acts += two;
	{ const now = Date.now(); if (MODE === 'normal') { if (playedAt.rec === rec) rec.ms = (rec.ms || 0) + Math.max(0, Math.min(60000, now - playedAt.at)); playedAt = { rec, at: now }; } }   // (polish 2, stage 7)
	if (R.phase === 'won' || R.phase === 'lost') finishRun();
	else SV.saveRun(rec);
	if (before !== R.phase) closeAll();
	const then = () => { if (!R) { draw(); return; } if (last && R.phase !== 'combat') showOutro(last); else if (evOpt && evOpt.do !== 'leave' && R.phase !== 'combat' && R.phase !== 'event' && R.phase !== 'won' && R.phase !== 'lost') showEventScene(evOpt, a.i, R.log.length >= log0 && R.log[log0 - 1] === logEnd ? R.log.slice(log0) : R.log.slice(-1), evId); else if (before !== R.phase && !instant) closeThenDraw(); else draw(); };
	if (steps && steps.length) showSteps(steps, then); else { then(); if (made && made.length && R && R.phase === 'combat' && before === 'combat') flyCards(made, a.a.u); if (worked && worked.length && R && R.phase === 'combat' && before === 'combat') flashKeys(worked); }
}
/** THE ENEMIES' TURN, ONE ENEMY AT A TIME (owner, 2026-12-16: "show the enemies' cards one at a time"). Each enemy in turn:
 *  it is lit, its card stands over it, and what the card did is drawn, before the next one moves. An enemy that is asleep,
 *  frozen or flinched gets a short beat. Any press goes straight to your turn. The run itself has already moved on. */
let STEPS = null, STEP = null;
const FOESTEPS = [];   // (the steps SHOWN: { by, id, played }; the tests read it)
const STEP_MS = { played: 1100, idle: 450 };   // (polish 7: each enemy's step, was 1300 and 600: a Gym's three took about 4 s a turn)
function showSteps(list, then) {
	let i = 0;
	const mine = rec;   // (the run these steps belong to: left for the menu or for another run, they stop. They used to go on, drew a fight over the menu and threw on the run that was gone.)
	const next = () => {
		if (rec !== mine) { STEPS = null; stage.classList.remove('ps-foeturn'); return; }
		if (i >= list.length) { STEPS = null; stage.classList.remove('ps-foeturn'); then(); return; }
		const x = list[i++];
		STEP = x;
		try { render(x.v, []); } finally { STEP = null; }
		if (x.moves && x.moves.length) flyCards(x.moves, x.by);
		if (x.fired && x.fired.length) flashKeys(x.fired);   // (polish 2, stage 5: the cards its card made)
		stage.classList.add('ps-foeturn');
		FOESTEPS.push({ by: x.by, id: x.id, played: x.played, last: x.last }); if (FOESTEPS.length > 40) FOESTEPS.shift();
		STEPS = { t: setTimeout(next, x.played ? STEP_MS.played : STEP_MS.idle), then };
	};
	next();
}
function endSteps(finish) { if (!STEPS) return false; clearTimeout(STEPS.t); const then = STEPS.then; STEPS = null; stage.classList.remove('ps-foeturn'); if (finish) then(); return true; }
/** THE CHANGE OF SCREEN (owner, 2026-12-16: "add polish to all of the scene transitions"). The new screen used to be cut
 *  to black and wiped in. Now 8 bars CLOSE over the screen that is leaving (a quarter of a second, nothing under them can
 *  be pressed), the new screen is drawn behind them, and they open on it. The run has already moved on: V is the new view. */
let CLOSING = null;
const CLOSES = [];   // (the last ones: the phase that was left; the tests read it)
function closeThenDraw() {
	if (!QUALITY.budget().wipes || !stage.children.length || !R) { draw(); return; }
	const from = stage.dataset.phase || '';
	V = Run.viewRun(R);
	for (const o of stage.querySelectorAll(':scope > .ps-wipe')) o.remove();
	const bars = h('div', 'ps-wipe closing', '<i></i>'.repeat(8));
	bars.dataset.from = from; bars.setAttribute('aria-hidden', 'true');
	stage.appendChild(bars);
	CLOSES.push(from); if (CLOSES.length > 20) CLOSES.shift();
	CLOSING = setTimeout(() => { CLOSING = null; draw(); }, 250);
}
function endClosing() { if (CLOSING) { clearTimeout(CLOSING); CLOSING = null; } }
/** THE END OF A FIGHT, SHOWN (owner, 2026-12-16: "when my enemy faints the transition to the next scene is very abrupt").
 *  The fight's last moment stays up for a second: the blow lands, the Pokemon faints, a word says how it went. Then the
 *  next screen is wiped in. Any press skips the wait. The run itself has already moved on (V is the real view). */
let OUTRO = null;
const OUTRO_MS = [];   // (how long each wait was set for: polish 2, stage 4)
// (POLISH 7, pacing, measured as a player plays: a won fight held the screen about 3 s before the reward, every fight of a run;
//  the wait on a win is 1000 ms now, was 1250, and the beat after the last knock-out 450, was 650. Any press still skips it.)
const OUTRO_WON = 1000;
const OUTROS = [];   // (the last ones: 'won' | 'lost' | 'fled'; the tests read it)
function showOutro(last) {
	V = Run.viewRun(R);
	const how = last.how === 'won' ? 'won' : last.how === 'fled' ? 'fled' : 'lost';
	render({ ...last, log: V.log }, []);
	stage.classList.add('ps-outro');
	const word = h('div', 'ps-outroword how-' + how, how === 'won' ? 'Victory!' : how === 'fled' ? 'Got away!' : 'Your team fainted…');
	word.setAttribute('role', 'status');
	stage.appendChild(word);
	OUTROS.push(how); if (OUTROS.length > 20) OUTROS.shift();
	const ko = KOS[KOS.length - 1], beat = how === 'won' && ko && ko.last && performance.now() - ko.at < 200 && !STILL() ? KO_BEAT + ko.hold : 0;
	if (beat) stage.classList.add('ko-beat');
	OUTRO_MS.push((how === 'won' ? OUTRO_WON : 1500) + beat); if (OUTRO_MS.length > 20) OUTRO_MS.shift();
	OUTRO = setTimeout(() => { OUTRO = null; stage.classList.remove('ko-beat'); closeThenDraw(); }, (how === 'won' ? OUTRO_WON : 1500) + beat);
}
/** The wait is over now (a press, or the next action): the real screen is drawn if the wait was on. */
function endOutro(drawNow) { if (!OUTRO) return false; clearTimeout(OUTRO); OUTRO = null; stage.classList.remove('ps-outro'); if (drawNow) draw(); return true; }
addEventListener('pointerdown', () => { if (!endOutro(true)) endSteps(true); }, true);
addEventListener('keydown', (e) => { if (e.repeat) return; if (endOutro(true)) return; if (endSteps(true)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);   // (the press that skips the enemies' turn does nothing else)
function draw() {
	if (OUTRO) { clearTimeout(OUTRO); OUTRO = null; }
	if (STEPS) { clearTimeout(STEPS.t); STEPS = null; }
	if (EVSCENE) { clearTimeout(EVSCENE); EVSCENE = null; }
	endClosing(); stage.classList.remove('ps-outro', 'ps-foeturn', 'ko-beat', 'ps-evdone');
	V = R ? Run.viewRun(R) : null;
	render(V, legalNow());
	if (publisher && publisher.push) publisher.push();
}

/** STARS ARE EARNED ON THE ACCOUNT (server/starpay.mjs): a run begun with the server's seed sends its record when it ends,
 *  the server plays it again and pays what it earned, once. A guest earns nothing; a run on any other seed is practice. */
/** S7: the harder levels. LEVEL_OPEN is what the account has opened (the server says; a guest has none); LEVEL is the one chosen for the next run. */
let LEVEL_OPEN = 0, LEVEL = 0;
const setOpen = (n) => { const was = LEVEL_OPEN; LEVEL_OPEN = Math.max(0, Math.min(Run.MAX_LEVEL, Math.floor(+n) || 0)); if (LEVEL > LEVEL_OPEN) LEVEL = LEVEL_OPEN; return was !== LEVEL_OPEN; };
async function askLevels() { if (!signedIn()) return; let r = null; try { r = await net.call('stars-earned', {}); } catch (e) { r = null; } if (r && r.levels && setOpen(r.levels.pokespire) && !R) render(null, null); }
let pay = null;   // { worth, state: 'wait' | 'paid' | 'guest' | 'practice' | 'no', paid, why }
const signedIn = () => !!(net && net.isLoggedIn && net.isLoggedIn());
const payWords = () => (!pay ? '' : pay.state === 'wait' ? 'Paying ' + pay.worth + ' ★ …' : pay.state === 'paid' ? '+' + pay.paid + ' ★ paid to your account'
	: pay.state === 'guest' ? 'Sign in to earn stars: this run was worth ' + pay.worth + ' ★' : pay.state === 'practice' ? 'Practice run (its seed was not the server\'s): no stars' : 'Not paid: ' + pay.why);
function showPay() { for (const e of document.querySelectorAll('.ps-pay')) { e.textContent = payWords(); e.dataset.pay = pay ? pay.state : ''; } for (const e of document.querySelectorAll('.ps-wallet')) e.textContent = Stars.stars(); }
async function bankStars() {
	const worth = Rec.starsFor(R), mine = pay = { worth, state: 'wait', paid: 0 };
	const done = (o) => { Object.assign(mine, o); if (pay === mine) showPay(); };
	if (!signedIn()) return done({ state: 'guest' });
	let r = null;
	try { r = await net.call('stars-earn', { game: 'pokespire', seed: rec.seed, campaign: rec.campaign || '', acts: rec.acts }); } catch (e) { r = null; }
	if (r && r.wallet) Stars.absorb(r.wallet);
	if (r && r.levels && setOpen(r.levels.pokespire)) { mine.opened = LEVEL_OPEN; toast('Level ' + LEVEL_OPEN + ' is open'); }
	done(!r ? { state: 'no', why: 'you seem to be offline' } : r.error ? (/practice/.test(r.error) ? { state: 'practice' } : { state: 'no', why: String(r.error) }) : { state: 'paid', paid: Math.max(0, Math.floor(+r.paid) || 0) });
}
async function paidSeed() {
	if (!signedIn()) return '';
	try { const r = await net.call('stars-seed', { game: 'pokespire' }); return r && typeof r.seed === 'string' ? r.seed : ''; } catch (e) { return ''; }
}
function finishRun() {
	V = Run.viewRun(R);   // (the end screen itself is what the last push to spectators carries, not the frame before it)
	SV.clearRun();
	SV.recordRun(R.phase === 'won');
	SV.addReplay({ seed: rec.seed, campaign: rec.campaign, acts: rec.acts, won: R.phase === 'won', badges: R.badges, region: R.region.name });
	bankStars();
	// (what the last word says is read NOW: a second and a half later the player may be back at the menu, with no run)
	if (publisher) { const p = publisher; publisher = null; const end = snapshot(), last = { won: R.phase === 'won', replay: SV.replayParam(rec.seed, rec.campaign, rec.acts) }; p.endRun(end); setTimeout(() => p.finish(last).catch(() => {}), 1500); }
}
async function newRun(campaign = '', again = '') {   // (again: the seed of the run just ended, for "The same seed again": a practice run at the plain level)
	const seed = again || SEED_PARAM || (await paidSeed()) || ('p' + Math.floor(Math.random() * 36 ** 8).toString(36));
	// (a harder level is for a run the server will pay: a guest's or a practice run is the plain game)
	const level = !again && !SEED_PARAM && signedIn() && /-/.test(seed) ? Math.min(LEVEL, LEVEL_OPEN) : 0;
	rec = { seed, campaign, acts: Rec.head(Run.RUN_REV, level) };   // (S2: a record begins with the mark of the rules it is played by; S7: and of its level)
	R = Rec.startRun(seed, campaign, Run.RUN_REV, level);
	pay = null; UI.sel = null;
	SV.saveRun(rec);
	closeAll();
	startBroadcast();
	draw();
}
function resumeRun() {
	const r = SV.loadRun();
	if (!r) return false;
	const out = Rec.replay(r.seed, r.campaign, r.acts);
	if (!out || !out.done || out.R.phase === 'won' || out.R.phase === 'lost') return false;
	rec = { seed: r.seed, campaign: r.campaign || '', acts: r.acts, ...(r.ms > 0 ? { ms: +r.ms } : {}) };
	R = out.R;
	startBroadcast();
	draw();
	return true;
}
function toMenu() { endOutro(); endClosing(); endSteps(); R = null; rec = null; V = null; closeAll(); UI.menu = 'main'; if (publisher) { publisher.stop(); publisher = null; } render(null, null); }

// ------------------------------------------------------------------ live broadcast (signed in)
const snapshot = () => (V ? { game: 'pokespire', v: V } : null);
const runLabel = () => (!R ? 'Pokespire' : `${R.region.name}${R.campaign ? '' : ' (random region)'} · ${R.phase === 'won' ? 'Champion!' : R.phase === 'lost' ? 'run over' : Run.actsOf(R)[R.act].league ? 'the League' : 'map ' + (R.act + 1)}`);
function startBroadcast() {
	if (MODE !== 'normal' || !net || !net.isLoggedIn()) return;
	if (publisher) publisher.stop();
	let ended = null;
	const view = () => (ended ? ended.view : snapshot());
	const label = () => (ended ? ended.label : runLabel());
	// (spectator bets, server/bets.mjs: the run is its seed, betting closes at the second badge, becoming Champion wins)
	const bet = () => { if (ended) return ended.bet; if (!R || !rec) return null; return { run: String(rec.seed), prog: R.badges || 0, res: R.phase === 'won' ? 'win' : R.phase === 'lost' ? 'lose' : null }; };
	publisher = net.startPublisher(view, label, { bet });
	publisher.endRun = (snap) => { if (!ended) ended = { view: snap, label: label(), bet: bet() }; };
	publisher.onWatchers((n) => { watchers = n; banner(); });
}
let watchers = 0, specStatus = '', specMeta = {};
function banner() {
	const b = document.getElementById('ps-banner');
	if (!b) return;
	if (MODE === 'spectate') {
		const st = { connecting: 'Connecting…', live: '● Live', 'not-live': 'Not playing right now — waiting…', full: 'Too many watchers', over: 'Run over — waiting for the next one…', forbidden: 'Only friends can watch', login: 'Log in to watch friends', offline: 'Offline — retrying…' }[specStatus] || '';
		b.innerHTML = `Watching <b>${esc(SPECTATE)}</b> <span class="muted">${esc(st)}</span>${specMeta.watchers ? ` · ${uiIcon('eye')} ${specMeta.watchers}` : ''} <a href="/pokespire/">Play</a>`;
		b.hidden = false;
	} else { b.innerHTML = watchers ? `${uiIcon('eye')} <b>${watchers}</b> watching` : ''; b.hidden = !watchers; }
}

// ------------------------------------------------------------------ modals
const mstack = [];
let heldAt = 0;   // (when a held press last opened a panel: polish 2, stage 1)
function modal(title, build, { cls = '', back = true } = {}) {
	const layer = h('div', 'modal-layer ps-modal ' + cls);
	const box = h('div', 'modal-box');
	if (title) box.appendChild(h('div', 'ps-mtitle', esc(title)));
	build(box);
	if (back) box.appendChild(btn('Back', 'grey b-back', () => closeModal()));
	layer.appendChild(box);
	layer.addEventListener('click', (e) => { if (e.target === layer && back && Date.now() - heldAt > 700) closeModal(); });   // (not the click that ends the held press that opened it)
	stage.appendChild(layer);
	mstack.push(layer);
	if (pad) pad.refresh(true);
	return layer;
}
function closeModal() { const m = mstack.pop(); if (m) m.remove(); if (pad) pad.refresh(true); }
function closeAll() { while (mstack.length) closeModal(); }
const topModal = () => mstack[mstack.length - 1] || null;
function choose(title, options) {   // options: [{ label, fn, cls? }]
	modal(title, (box) => { const list = h('div', 'ps-mlist'); for (const o of options) list.appendChild(btn(o.label, (o.cls || 'blue') + ' wide', () => { closeModal(); o.fn(); })); box.appendChild(list); });
}
// ------------------------------------------------------------------ polish 2, stage 1: WHAT THE WORDS MEAN (words.js)
/** A press that is held (a finger, or a mouse button) on el asks about it; the click that ends such a hold does nothing else. */
function holdToExplain(el, fn) {
	let t = null, held = false;
	const stop = () => { clearTimeout(t); t = null; };
	el.addEventListener('pointerdown', (e) => { if (e.button > 0) return; held = false; stop(); t = setTimeout(() => { held = true; t = null; heldAt = Date.now(); fn(); }, 480); });
	// (a finger held long makes the browser ask for its own menu: that is this, and no menu)
	el.addEventListener('contextmenu', (e) => { e.preventDefault(); stop(); if (!held && Date.now() - heldAt > 700) { held = true; heldAt = Date.now(); fn(); } });
	for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) el.addEventListener(ev, stop);
	el.addEventListener('pointermove', (e) => { if (t && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) stop(); });
	el.addEventListener('click', (e) => { if (held) { held = false; e.stopPropagation(); e.preventDefault(); } }, true);
}
// ------------------------------------------------------------------ polish 2, stage 3: KEY ITEMS HAVE A PRESENCE
const RUN_COUNTS = ['wings', 'weakFoes', 'doubleChests', 'curseWards'];
/** The number left on a key item that counts: the uses left of one that is used up ("3 times off the path", "the next 3 combats"),
 *  or, in a fight, how many more until an "every Nth" works (for the Pokemon whose hand is open). null: it does not count. */
function keyCount(v, r) {
	const k = r && r.kind !== 'badge' ? KEY.get(r.id) : null; if (!k) return null;
	for (const name of RUN_COUNTS) if (k.gain && k.gain[name]) return (v.counts || {})[name] || 0;
	const i = (k.triggers || []).findIndex((t) => t.every > 1);
	if (i < 0 || v.phase !== 'combat' || !v.combat) return null;
	const mine = v.combat.units.filter((u) => u.side === 'you' && !u.fainted && !u.gone), u = mine.find((x) => x.uid === UI.sel) || mine[0];
	if (!u) return null;
	const N = k.triggers[i].every, c = ((u.every || {})['relic:' + r.id + ':' + i + 'e'] || 0) % N;
	return N - c;
}
/** Where a key item belongs in the full list: 'fight' (it works in fights), 'done' (used up, or it did its one thing when you got it), 'road'. */
function keyGroup(v, r) {
	const k = r.kind !== 'badge' ? KEY.get(r.id) : null; if (!k) return 'road';
	if ((k.triggers && k.triggers.length) || (k.passive && k.passive.length) || k.start) return 'fight';
	const n = keyCount(v, r); if (n === 0) return 'done';
	if (n == null && k.gain && !k.run) return 'done';
	return 'road';
}
/** A REVEAL: a key item just got is shown large, with its name and its words, and heard; for a moment, or until a press. Several
 *  queue. It takes no press from what is under it. */
const REVEALS = [];   // (the key items revealed; the tests read it)
let seenKeys = null, revealQ = [], revealT = null;
function revealKeys(v) {
	const ids = (v && v.relics ? v.relics : []).filter((r) => r.kind !== 'badge').map((r) => r.id), run = rec;
	if (!v || !seenKeys || seenKeys.run !== run) { seenKeys = { run, ids: new Set(ids) }; revealQ = []; endReveal(false); return; }
	for (const id of ids) if (!seenKeys.ids.has(id)) { seenKeys.ids.add(id); if (MODE === 'normal') revealQ.push(id); }
	if (!revealT && revealQ.length) nextReveal();
}
function nextReveal() {
	for (const o of document.querySelectorAll('.ps-reveal')) o.remove();
	revealT = null;
	const id = revealQ.shift(), k = id && KEY.get(id); if (!k) { if (revealQ.length) nextReveal(); return; }
	const el = h('div', 'ps-reveal' + (k.tier ? ' t-' + k.tier : ''), `<div class="ps-revealtop">You got a key item${revealQ.length ? ' <span class="muted">(' + revealQ.length + ' more)</span>' : ''}</div><div class="ps-revealicon">${itemIcon(id, 'key')}</div><div class="ps-revealname">${esc(k.name)}</div><div class="ps-revealtext">${esc(k.text)}</div>`);
	el.setAttribute('role', 'status'); el.dataset.key = id;
	stage.appendChild(el);
	REVEALS.push(id); if (REVEALS.length > 40) REVEALS.shift();
	const sd = soundOf('mend'); if (sd) sfx.play(sd.name, 1.35, sd.vol);
	revealT = setTimeout(() => endReveal(true), REVEAL_MS);
}
const REVEAL_MS = 2600;
function endReveal(next) { if (revealT) { clearTimeout(revealT); revealT = null; } for (const o of document.querySelectorAll('.ps-reveal')) o.remove(); if (next && revealQ.length) nextReveal(); }
addEventListener('pointerdown', () => { if (revealT) setTimeout(() => endReveal(true), 0); }, true);
addEventListener('keydown', (e) => { if (!e.repeat && revealT) setTimeout(() => endReveal(true), 0); }, true);
/** A FLASH WHEN ONE WORKS: the icon of a key item that just did something pulses, and its name floats once by the Pokemon it worked for. */
const KEYFX = [];   // (the key items shown working: { id, uid }; the tests read it)
function flashKeys(fired) {
	const mine = new Set(((V && V.relics) || []).filter((r) => r.kind !== 'badge').map((r) => r.id)), seen = new Set();
	let n = 0;
	for (const f0 of fired || []) {
		if (!/^relic:/.test(String(f0.id))) continue;   // (in a fight a key item goes by 'relic:<id>')
		const f = { uid: f0.uid, id: String(f0.id).slice(6) };
		if (!mine.has(f.id) || seen.has(f.id + '|' + f.uid) || n >= 4) continue;
		seen.add(f.id + '|' + f.uid); n++;
		KEYFX.push({ id: f.id, uid: f.uid }); if (KEYFX.length > 40) KEYFX.shift();
		const icon = stage.querySelector('.ps-relics .ps-relic[data-key="' + f.id + '"]') || stage.querySelector('.ps-relics .ps-relicmore'); /* (folded away: the "+N" pulses for it) */ if (icon) { icon.classList.remove('fx-work'); void icon.offsetWidth; icon.classList.add('fx-work'); setTimeout(() => icon.classList.remove('fx-work'), 700); }
		const mon = stage.querySelector('.ps-unit[data-uid="' + f.uid + '"] .ps-mon');
		if (mon) { const fl = h('div', 'ps-float keyname', esc(KEY.get(f.id).name)); fl.style.setProperty('--row', String(n - 1)); mon.appendChild(fl); setTimeout(() => fl.remove(), 1400); }
	}
}
// ------------------------------------------------------------------ CARDS ARE SEEN MOVING between the deck, the hand and the discard pile
// (owner, 2026-12-17: "you see the cards sort of move from the deck to hand and hand to discard pile and when the deck is empty
//  you see the discard pile go refill the deck. All of that seems missing.") The piles only ticked. Now a card that is drawn
//  flies, face down, from the draw pile to its place in the hand and turns up there; a card that is discarded flies from where it
//  stood to the discard pile; and when the deck is shuffled the discard pile is seen going back to the draw pile first.
//  What flies is a small card back over the page: the hand's own buttons never move, so a press always lands. Nothing on Still.
let HANDWAS = [], TURN_ENDED = false;   // (where the hand's cards stood before the last action; and whether that action ended the turn)
const PILEFX = [];   // (the last flights: { kind: 'draw' | 'discard' | 'shuffle', n, flown }; the tests read it)
const PILE_MS = { fly: 300, gap: 60, shuffle: 380 };
function pileFlights(pp, u, shuffled) {
	const was = new Set(pp.ks || []), now = (u.hand || []).map((c) => String(c.k)), nowSet = new Set(now);
	const drawn = now.filter((k) => !was.has(k)), left = (pp.ks || []).filter((k) => !nowSet.has(k));
	// (the turn ended: what was in the hand went to the discard pile, but for what was Exhausted there (Ethereal). And if more was
	//  drawn than the deck held, the discard pile went back to it first, though the counts of one frame cannot show that.)
	const ended = TURN_ENDED; TURN_ENDED = false;
	if (ended && drawn.length > pp.draw) shuffled = true;
	const toDiscard = ended ? Math.max(0, left.length - Math.max(0, (u.exhaust || 0) - (pp.exhaust || 0))) : Math.max(0, Math.min(left.length, shuffled ? left.length : u.discard - pp.discard));   // (the rest were played away or Exhausted: they have flights of their own)
	const old = HANDWAS.slice(); HANDWAS = [];
	const still = STILL() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) || !document.body.animate;
	const note = (kind, n) => { if (n > 0) { PILEFX.push({ kind, n, flown: !still }); if (PILEFX.length > 40) PILEFX.shift(); } };
	note('discard', toDiscard); if (shuffled) note('shuffle', Math.min(6, Math.max(1, pp.discard + toDiscard))); note('draw', drawn.length);
	if (still || (!drawn.length && !toDiscard && !shuffled)) return;
	const mine = rec;
	requestAnimationFrame(() => {
		if (rec !== mine) return;
		const mid = (el) => { if (!el || !el.isConnected) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
		const pDraw = mid(stage.querySelector('.ps-pile.p-draw .ps-stack')) || mid(stage.querySelector('.ps-pile.p-draw')), pDisc = mid(stage.querySelector('.ps-pile.p-discard .ps-stack')) || mid(stage.querySelector('.ps-pile.p-discard'));
		if (!pDraw || !pDisc) return;
		const fly = (from, to, delay, cls, end = {}) => {
			const el = h('i', 'ps-cardback ' + cls, ''); el.setAttribute('aria-hidden', 'true'); el.style.left = from.x + 'px'; el.style.top = from.y + 'px'; el.style.opacity = '0';   // (not seen until its own moment comes)
			document.body.appendChild(el);
			const an = el.animate([{ transform: 'translate(0, 0) scale(' + (end.s0 || 1) + ')', opacity: 1 }, { transform: `translate(${(to.x - from.x) * 0.55}px, ${(to.y - from.y) * 0.55 - 26}px) scale(${((end.s0 || 1) + (end.s1 || 1)) / 2})`, opacity: 1, offset: 0.55 }, { transform: `translate(${to.x - from.x}px, ${to.y - from.y}px) scale(${end.s1 || 1})`, opacity: end.o1 == null ? 1 : end.o1 }], { duration: PILE_MS.fly, delay, easing: 'steps(9)', fill: 'forwards' });
			const gone = () => el.remove(); an.onfinish = gone; an.oncancel = gone; setTimeout(gone, delay + PILE_MS.fly + 400);
		};
		// 1. the cards that left the hand for the discard pile, from where each stood
		let t = 0;
		const leaving = left.map((k) => old.find((o) => o.k === k)).filter(Boolean).slice(0, toDiscard);
		leaving.forEach((o, i) => fly({ x: o.x, y: o.y }, pDisc, i * 40, 'to-discard', { s0: 2.2, s1: 1 }));
		if (leaving.length) t = Math.min(200, leaving.length * 40) + 120;
		// 2. the deck was empty: the discard pile is seen going back to the draw pile
		if (shuffled) { const n = Math.min(6, Math.max(1, pp.discard + toDiscard)); for (let i = 0; i < n; i++) fly(pDisc, pDraw, t + i * 45, 'to-draw'); t += PILE_MS.shuffle; }
		// 3. the cards drawn: each flies face down to its place, and turns up there
		drawn.forEach((k, i) => {
			const b = stage.querySelector('.ps-hand .ps-cardbtn[data-k="' + k + '"]'), face = b && b.querySelector('.pc-card'), to = mid(face || b); if (!to) return;
			const d = t + i * PILE_MS.gap;
			fly(pDraw, to, d, 'to-hand', { s0: 1, s1: 2.2, o1: 0.6 });
			if (face) face.animate([{ opacity: 0 }, { opacity: 0, offset: 0.999 }, { opacity: 1 }], { duration: d + PILE_MS.fly - 40, fill: 'backwards' }), face.animate([{ filter: 'brightness(2.4)' }, { filter: 'none' }], { duration: 160, delay: d + PILE_MS.fly - 40, easing: 'steps(3)', fill: 'backwards' });
		});
	});
}
const ARRIVALS = [];   // (the cards last shown arriving or leaving: { id, how, to, by, uid, warn, dest, flown }; the tests read it)
/** CARDS ARRIVING (polish 2, stage 5). A card an effect makes flies, small, from the Pokemon that made it to the pile (or the
 *  hand) it goes to, and the pile's count ticks as it lands; a status card or a curse comes in the warning colour. A card that is
 *  Exhausted burns away to the Exhaust pile; one turned into another flips where it lies. `by`: the Pokemon whose card did it. */
function flyCards(moves, by) {
	const C = V && V.combat; if (!C) return;
	const yours = C.units.filter((u) => u.side === 'you' && !u.fainted && !u.gone);
	const still = STILL() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
	const mid = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return r.width ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : null; };
	const unit = (uid) => stage.querySelector('.ps-unit[data-uid="' + uid + '"]');
	let n = 0;
	for (const m of moves.slice(0, 8)) {
		const c = CARD.get(m.id) || { name: m.id }, warn = c.kind === 'status' || c.kind === 'curse';
		const me = yours.find((u) => u.uid === m.uid), shown = !!me && (yours.length === 1 || m.uid === UI.sel);   // (its piles are on the screen)
		const plate = unit(m.uid) && unit(m.uid).querySelector('.ps-plate');
		const a = { id: m.id, how: m.how, to: m.to, by: by == null ? m.uid : by, uid: m.uid, warn, dest: 'plate', flown: false };
		ARRIVALS.push(a); if (ARRIVALS.length > 40) ARRIVALS.shift();
		if (m.how === 'flip') { const el = shown && stage.querySelector('.ps-hand .ps-cardbtn[data-k="' + m.k + '"]'); a.dest = 'hand'; if (el) { el.classList.add('fx-flip'); a.flown = true; } continue; }
		const pile = shown ? stage.querySelector(m.to === 'hand' ? '.ps-hand' : '.ps-pile.p-' + m.to) : null;
		if (pile) a.dest = m.to;
		const fromEl = m.how === 'exhaust' ? (shown ? stage.querySelector('.ps-hand') : plate) : unit(a.by) && unit(a.by).querySelector('.ps-mon');
		const p0 = mid(fromEl), p1 = mid(pile || plate);
		if (pile && m.to !== 'hand') { pile.classList.remove('tick'); setTimeout(() => { pile.classList.add('tick'); setTimeout(() => pile.classList.remove('tick'), 420); }, still ? 0 : 380 + n * 110); }
		if (still || !p0 || !p1 || !document.body.animate) continue;
		const el = h('div', 'ps-flycard how-' + m.how + (warn ? ' warn' : ''), esc(c.name)); el.setAttribute('aria-hidden', 'true');
		el.style.left = p0.x + 'px'; el.style.top = p0.y + 'px';
		document.body.appendChild(el); a.flown = true;
		const end = m.how === 'exhaust' ? { transform: `translate(${p1.x - p0.x}px, ${p1.y - p0.y}px) scale(.3)`, opacity: 0, filter: 'brightness(3) sepia(1) saturate(6) hue-rotate(-20deg)' } : { transform: `translate(${p1.x - p0.x}px, ${p1.y - p0.y}px) scale(.55)`, opacity: 1 };
		const an = el.animate([{ transform: 'translate(0, -18px) scale(1)', opacity: 0 }, { transform: 'translate(0, -30px) scale(1)', opacity: 1, offset: 0.25 }, end], { duration: 460, delay: n * 110, easing: 'steps(10)', fill: 'both' });
		const done = () => el.remove(); an.onfinish = done; an.oncancel = done; setTimeout(done, 1600);
		n++;
	}
}
const DOLLFX = [];   // (what the Dolls last did; the tests read it)
/** What is on a hand card is drawn on it: Ethereal (pale, see-through at its edge), Retain (a pin), played twice ("x2"), costs more
 *  (its cost in the warning colour), and the Sacred Blade's damage as it stands, the Tempered part in its own colour. */
function markCard(el, c) {
	if (c.k != null) el.dataset.k = String(c.k);
	const card = CARD.get(c.id) || {}, m = c.marks || [];
	if (card.ethereal || m.includes('Ethereal')) el.classList.add('m-eth');
	if (card.retain || m.includes('Retain')) { el.classList.add('m-ret'); el.appendChild(h('i', 'ps-cmark pin', '')).title = 'Retain: it stays in your hand'; }
	if (m.includes('Played twice')) { el.classList.add('m-x2'); el.appendChild(h('i', 'ps-cmark x2', 'x2')).title = 'It is played twice'; }
	if (c.more > 0) el.classList.add('m-more');
	const fx = (card.fx || []).find((f) => f.op === 'dmgBonus');
	if (fx) { const b = c.bonus || 0; if (b > 0) el.classList.add('m-temper'); el.appendChild(h('i', 'ps-cmark blade', String(fx.n) + (b > 0 ? '<b>+' + b + '</b>' : ''))).title = 'Its damage now' + (b > 0 ? ': ' + fx.n + ', and ' + b + ' Tempered' : ''); }
}
/** What stands on a Pokemon, to be shown: its own statuses, and the screens over its side (Reflect 3). They used to work unseen. */
const condsOf = (C, u) => [...Object.entries(u.conds || {}), ...(u.fainted || u.gone ? [] : Object.entries((C && C.field && C.field.screens && C.field.screens[u.side]) || {}).map(([k, n]) => ['screen-' + k, n]))].filter(([, n]) => n);
/** What lies on the field: [{ name, text, good }], a hazard with the side it is on. */
function fieldRows(C) {
	const f = (C && C.field) || {}, row = (k, n, side) => { const w = fieldWord(k); return { ...w, name: w.name + (n ? ' ' + n : '') + (side ? (side === 'foe' ? ' (enemy side)' : ' (your side)') : '') }; };
	return [...(f.weather ? [row(f.weather.w, f.weather.turns)] : []), ...(f.terrain ? [row(f.terrain.t, f.terrain.turns)] : []), ...Object.entries(f.rooms || {}).filter(([, n]) => n > 0).map(([k, n]) => row(k, n)),
		...['you', 'foe'].flatMap((s) => Object.entries((f.hazards && f.hazards[s]) || {}).filter(([, n]) => n > 0).map(([k, n]) => row(k, n > 1 ? '×' + n : '', s)))];
}
/** What a foe is about to do, in a line: a player who holds Reflect needs to know if the hit is Physical or Special. '' when it is not known. */
function nextOf(u) {
	const it = u.side === 'foe' && u.intent, c = it && it.id ? CARD.get(it.id) : null;
	if (!c || it.asleep || it.frozen || c.kind !== 'attack' || (c.cat !== 'Physical' && c.cat !== 'Special')) return '';
	const dmg = (it.dmg || []).map((d) => d.n + (d.hits > 1 ? '×' + d.hits : '')).join(' + ');
	return `A ${c.cat} attack${dmg ? ', for ' + dmg : ''}. ${c.cat === 'Physical' ? 'Reflect' : 'Light Screen'} makes it weaker.`;
}
const EXPLAINED = [];   // (what the panel last showed: { units, words }; the tests read it)
/** The panel: what is on each Pokemon of the fight (or on one, `only`), and what the words on the cards in sight mean. */
function explain(only) {
	const C = V && V.phase === 'combat' && V.combat ? V.combat : null;
	const units = C ? C.units.filter((u) => !u.fainted && !u.gone && (!only || u.uid === only)) : [];
	const ids = new Set();
	const root = topModal() || stage;
	for (const el of root.querySelectorAll('.pc-card[data-card]')) ids.add(el.dataset.card);
	if (C && !only) for (const u of C.units) if (u.intent && u.intent.id) ids.add(u.intent.id);
	const words = []; for (const id of ids) for (const w of [...wordsOfCard(CARD.get(id)), ...fieldOfCard(CARD.get(id))]) if (!words.some((x) => x.name === w.name)) words.push(w);
	const field = C && !only ? fieldRows(C) : [];
	EXPLAINED.length = 0; EXPLAINED.push({ units: units.map((u) => ({ uid: u.uid, conds: condsOf(C, u).map(([k]) => k) })), field: field.map((w) => w.name), words: words.map((w) => w.name) });
	{ const t = document.getElementById('ps-toast'); if (t) t.hidden = true; }   // (a note that is up makes way for the panel)
	modal(only && units[0] ? 'On ' + units[0].name : 'What is this?', (box) => {
		const list = h('div', 'ps-wlist');
		for (const u of units) {
			const cs = condsOf(C, u), next = nextOf(u);
			list.appendChild(h('div', 'ps-whead', esc(u.name) + (u.side === 'foe' ? ' <span class="muted">(enemy)</span>' : '')));
			if (u.stance) { const w = wordsOfCard({ text: 'stance' })[0]; list.appendChild(h('div', 'ps-wrow', `<b>${esc(COND_NAME(u.stance))}</b><span>${esc(w ? w.text : '')}</span>`)); }
			if (next) list.appendChild(h('div', 'ps-wrow w-next', `<b>Next: ${esc(u.intent.name)}</b><span>${esc(next)}</span>`));
			if (!cs.length && !u.stance) list.appendChild(h('div', 'ps-wrow none', '<span>Nothing is on it.</span>'));
			for (const [k, n] of cs) { const w = statusWord(k); list.appendChild(h('div', 'ps-wrow' + (w.good === true ? ' w-good' : w.good === false ? ' w-bad' : ''), `<b>${esc(w.name)} ${n}</b><span>${esc(w.text || 'No words for this yet.')}</span>`)); }
		}
		if (field.length) {
			list.appendChild(h('div', 'ps-whead', 'On the field'));
			for (const w of field) list.appendChild(h('div', 'ps-wrow' + (w.good === false ? ' w-bad' : ''), `<b>${esc(w.name)}</b><span>${esc(w.text)}</span>`));
		}
		if (!only && words.length) {
			list.appendChild(h('div', 'ps-whead', 'Words on the cards'));
			for (const w of words) list.appendChild(h('div', 'ps-wrow', `<b>${esc(w.name)}</b><span>${esc(w.text)}</span>`));
		}
		if (!units.length && !words.length) list.appendChild(h('div', 'ps-wrow none', '<span>Nothing here needs explaining.</span>'));
		box.appendChild(list);
	}, { cls: 'ps-words' });
}
/** The first time a word of the second set is on the screen, one line says what it is, once a device. */
function firstWords(v) {
	if (!v || v.phase !== 'combat' || !v.combat || MODE !== 'normal') return;
	let seen = []; try { seen = JSON.parse(localStorage.getItem('pokespire_words') || '[]'); } catch (e) { /* none kept */ }
	const here = new Set();
	for (const u of v.combat.units) { if (u.conds && u.conds.doll > 0) here.add('Stitch'); if (u.conds && u.conds.hex > 0) here.add('Hex'); for (const c of u.hand || []) for (const w of wordsOfCard(CARD.get(c.id))) here.add(w.name); }
	const name = NEW_WORDS.find((n) => here.has(n) && !seen.includes(n)); if (!name) return;
	const w = wordsOfCard({ text: name === 'Stitch' ? 'Stitch' : name })[0]; if (!w) return;
	try { localStorage.setItem('pokespire_words', JSON.stringify([...seen, name])); } catch (e) { /* not kept */ }
	toast(w.name + ': ' + w.text.split('. ')[0].replace(/\.$/, '') + '. (Press ? for more.)', 6500);   // (its first sentence: the panel has the rest)
}
// ------------------------------------------------------------------ WHAT A CARD'S WORDS MEAN, BESIDE IT
// (a tester, 2026-12-18: "There should be like descriptions of keywords when you hover over the card"). Whichever card is in
// question, a mouse over it, the keyboard's or the pad's focus on it, or a finger's first tap that picked it, has a box beside it
// (to its right, or its left where there is no room) for each word on it that means something: its keywords and the statuses it
// names (words.js tipsOfCard). Any card on the page: the hand, a reward, the shop, the deck. None while one is dragged.
const TIPS = { el: null, card: null, of: null, mouse: null, raf: 0 };   // (mouse: where the mouse is, while it is the pointer in use)
function tipsTarget() {
	if (document.querySelector('.ps-cardbtn.dragging')) return null;
	const live = (e) => e && e.isConnected && e.matches('.pc-card[data-card]') ? e : null;
	// (what is under the mouse: a card, or the button a card's face lifted out of; looked up afresh, so a page drawn again is no matter)
	const under = TIPS.mouse && document.elementFromPoint(TIPS.mouse.x, TIPS.mouse.y), host = under && under.closest && (under.closest('.ps-cardbtn') || under.closest('.pc-card[data-card]'));
	let c = host ? live(host.matches('.pc-card') ? host : host.querySelector('.pc-card[data-card]')) : null;
	// (the keyboard's and the pad's ring: makePad; or the browser's own focus)
	const ring = typeof pad !== 'undefined' && pad && pad.ringOn && pad.focus && pad.focus.isConnected ? pad.focus : null;
	if (!c && ring) c = live(ring.matches('.pc-card') ? ring : ring.querySelector && ring.querySelector('.pc-card[data-card]'));
	if (!c) { const a = document.activeElement; if (a && a !== document.body && a.matches(':focus-visible')) c = live(a.matches('.pc-card') ? a : a.querySelector && a.querySelector('.pc-card[data-card]')); }
	if (!c) c = live(document.querySelector('.ps-cardbtn.picked .pc-card[data-card]'));
	return c;
}
function placeTips() {
	TIPS.raf = 0;
	const t = TIPS.el, c = TIPS.of; if (!t || t.hidden || !c || !c.isConnected) return;
	const r = c.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = stage.offsetWidth ? sr.width / stage.offsetWidth : 1;
	t.style.transform = 'scale(' + k + ')';
	const w = t.offsetWidth * k, hh = t.offsetHeight * k, gap = 10 * k;
	let x = r.right + gap; if (x + w > innerWidth - 6) x = r.left - gap - w; if (x < 6) x = Math.max(6, Math.min(innerWidth - w - 6, r.left));
	const y = Math.max(6, Math.min(innerHeight - hh - 6, r.top));
	t.style.left = Math.round(x) + 'px'; t.style.top = Math.round(y) + 'px';
	TIPS.raf = requestAnimationFrame(placeTips);   // (it follows the card while it lifts and leans)
}
const TIPWORDS = new Map();   // (a card's boxes, worked out once)
function syncTips() {
	const c = tipsTarget(), id = c ? c.dataset.card : null;
	let words = id ? TIPWORDS.get(id) : []; if (id && !words) { words = tipsOfCard(CARD.get(id)); TIPWORDS.set(id, words); }
	if (!words.length) { if (TIPS.el) TIPS.el.hidden = true; TIPS.card = null; TIPS.of = null; if (TIPS.raf) cancelAnimationFrame(TIPS.raf); TIPS.raf = 0; return; }
	if (!TIPS.el) { TIPS.el = h('div', 'ps-ctips'); TIPS.el.setAttribute('role', 'tooltip'); TIPS.el.id = 'ps-ctips'; document.body.appendChild(TIPS.el); }
	if (TIPS.card !== id) { TIPS.el.innerHTML = words.map((w) => `<div class="ps-ctip"><b>${esc(w.name)}</b><span>${esc(w.text)}</span></div>`).join(''); TIPS.card = id; }
	TIPS.of = c; TIPS.el.hidden = false;
	if (!TIPS.raf) placeTips();
}
addEventListener('pointermove', (e) => { TIPS.mouse = e.pointerType === 'mouse' ? { x: e.clientX, y: e.clientY } : null; syncTips(); }, true);
document.documentElement.addEventListener('pointerleave', () => { TIPS.mouse = null; syncTips(); });
addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') TIPS.mouse = null; }, true);
for (const ev of ['focusin', 'focusout', 'pointerup', 'keyup']) addEventListener(ev, () => setTimeout(syncTips, 0), true);
setInterval(syncTips, 200);   // (a card picked by a tap, a page drawn again under the pointer: the box keeps up)

let toastT = null;
/** POLISH 9: a note at the foot of the screen lay over the choices there (on the tall grass, over the Catch buttons). Where it covers
 * a button or a card, it goes up under the top bar instead. */
function clearOfButtons(t) {
	t.style.top = ''; t.style.bottom = '';
	const r = t.getBoundingClientRect(), hit = [...stage.querySelectorAll('.btn, .pc-card')].some((b) => { if (!b.offsetParent) return false; const q = b.getBoundingClientRect(); return q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top; });
	if (!hit) return;
	const hud = stage.querySelector(':scope > .ps-hud'), head = stage.querySelector('.ps-main > .ps-head'), y = Math.max(hud ? hud.getBoundingClientRect().bottom : 0, head ? head.getBoundingClientRect().bottom : 0) + 10;   // (under the top bar and the screen's heading)
	t.style.top = Math.round(y) + 'px'; t.style.bottom = 'auto'; TOASTS_MOVED.push(t.textContent.slice(0, 30)); if (TOASTS_MOVED.length > 10) TOASTS_MOVED.shift();
}
/** POLISH 9: a treasure stop's chest (it was a screen of sky over one button): open, its lid thrown back, light rising out of it.
 * Drawn here in squares, on a 32 by 26 grid. */
const CHEST_SVG = (() => {
	const R = (x, y, w, hh, c) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c}"/>`;
	const px = [
		R(9, 0, 14, 2, '#fff6c8'), R(7, 2, 18, 2, '#ffe680'), R(11, 4, 10, 2, '#ffd23f'),   // (the light, rising)
		R(4, 5, 24, 3, '#7a4420'), R(5, 6, 22, 1, '#a0602c'), R(4, 8, 24, 2, '#c89a30'), R(14, 7, 4, 3, '#ffe680'),   // (the lid, thrown back)
		R(4, 11, 24, 3, '#5a3010'), R(6, 11, 20, 2, '#ffd23f'), R(9, 10, 14, 2, '#fff6c8'),   // (its open mouth, full of gold)
		R(3, 14, 26, 10, '#8a4c22'), R(3, 14, 26, 2, '#c89a30'), R(3, 21, 26, 2, '#c89a30'), R(3, 14, 2, 10, '#c89a30'), R(27, 14, 2, 10, '#c89a30'),
		R(14, 16, 4, 5, '#c89a30'), R(15, 17, 2, 2, '#3a2010'), R(5, 17, 8, 1, '#a0602c'), R(19, 17, 8, 1, '#a0602c'),
		R(2, 24, 28, 2, 'rgba(0,0,0,.28)'),
	].join('');
	return `<svg viewBox="0 0 32 26" shape-rendering="crispEdges" aria-hidden="true">${px}</svg><i class="ps-chestspark s1"></i><i class="ps-chestspark s2"></i>`;
})();
const TOASTS_MOVED = [];   // (notes moved off the choices: the tests read it)
function toast(s, ms = 2200) { let t = document.getElementById('ps-toast'); if (!t) { t = h('div', 'ps-toast'); t.id = 'ps-toast'; document.body.appendChild(t); } t.textContent = s; t.hidden = false; clearOfButtons(t); clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, ms); }

// ------------------------------------------------------------------ rendering
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const has = (L, a) => !!L && L.some((x) => same(x, a));
/** The region's own colours on the page (themes.js): the menu keeps Pokespire's. */
function paint(v) {
	const th = v && v.region ? themeOf(v) : null, b = document.body.style;
	const pal = th ? th.pal : ['#182824', '#3f6b5a', '#f4f0e0', '#ffb347'];
	['--rg0', '--rg1', '--rg2', '--rg3'].forEach((k, i) => b.setProperty(k, pal[i]));
	document.body.dataset.region = v && v.region ? (v.campaign || 'random') : 'menu';
}
/** A badge's picture: the game's own art for the regions that have it, else one drawn in its type's colour. */
const badgesWord = (n) => `${n | 0} ${(n | 0) === 1 ? 'badge' : 'badges'}`;
function badgeHTML(v, i, type) {
	const art = v.campaign ? badgeArt(v.campaign, i) : null;
	return art ? `<img class="ps-badge-art" src="${art}" alt="">` : badgeSVG(TYPE_COL[type] || '#c8a84a', isCrystal(v.campaign));
}
/** Is this reward a treasure stop's? */
const isChest = (v) => { const n = v.pos && v.map && v.map[v.pos.r] ? v.map[v.pos.r].find((x) => x.c === v.pos.c) : null; return !!(n && n.type === 'treasure'); };
let prevPhase = null;   // (G5: the screen a frame ago; a change of screen is wiped in)
const WIPES = [];   // (the last wipes: 'from>to'; the tests read it)
function render(v, L) {
	paint(v);
	stage.innerHTML = '';
	stage.dataset.phase = v ? v.phase : 'menu';   // (P1: the fight's screen is laid out its own way: pixelui.css)
	const bn = h('div', 'ps-banner'); bn.id = 'ps-banner'; bn.hidden = true; stage.appendChild(bn);
	queueMicrotask(clearGear);   // (polish 3, stage 1: the site's gear button never sits on the purse)
	// (the place behind this screen: the land of where the run is, at its hour; a meadow by day behind the menu. A fight has
	//  its own scene in its arena, so none is drawn behind that.)
	// (P3: a stop has a place of its own. A Center and a Mart are rooms, so no land is drawn behind them; the tall grass,
	//  an event and a reward are out on the stop's own land: the very ground a fight there is fought on, at full strength.)
	if (!v || v.phase !== 'combat') queueMicrotask(() => {
		if (!stage.isConnected || stage.querySelector('.ps-arena')) return;
		const ph = v ? v.phase : '', room = ph === 'rest' ? 'center' : ph === 'shop' ? 'mart' : ph === 'map' ? 'map' : '', out = ph === 'grass' || ph === 'event' || ph === 'reward';   // (P8: the map is its own land, over the whole stage: none is drawn behind it)
		const hour = v ? hourOf(v.floor || 0) : 'day', here = v && v.region ? v.region.name + ':' + v.act + ':' + (v.floor || 0) : '';
		if (!room) BACKDROP.show(stage, v && v.region ? { land: stopOf(v).land, seed: out ? here : v.region.name + ':' + v.act + ':bg', hour, markAt: ph === 'grass' || (ph === 'reward' && isChest(v)) ? 0.14 : null } : { land: TITLE_LAND.land, seed: 'title:' + TITLE_LAND.land, hour: TITLE_LAND.hour });
		const kind = (room === 'map' ? '' : room) || (ph === 'grass' ? 'grass' : ph === 'event' ? 'event:' + ((v.pending && v.pending.event) || 'lostitem') : '');
		const bar = stage.querySelector(':scope > .ps-hud');   // (a room hangs nothing on its wall behind the top bar)
		if (kind) PLACE.show(stage, { kind, seed: here, hour, top: bar ? bar.offsetTop + bar.offsetHeight : 0, land: v && v.region ? stopOf(v).land : '' }); else PLACE.hide();
	});
	if (!v) { if (MODE === 'normal') menuScreen(); else stage.appendChild(h('div', 'ps-wait', MODE === 'spectate' ? 'Waiting for ' + esc(SPECTATE) + '…' : 'Loading…')); banner(); if (pad) pad.refresh(true); return; }
	stage.appendChild(hud(v, L));
	const main = h('div', 'ps-main ps-ph-' + v.phase);
	stage.appendChild(main);
	({ starter: starterScreen, map: mapScreen, combat: combatScreen, reward: rewardScreen, rest: restScreen, shop: shopScreen, event: eventScreen, grass: grassScreen, won: overScreen, lost: overScreen }[v.phase] || (() => {}))(main, v, L);
	const log = h('div', 'ps-log', (v.log || []).slice(-3).map((s) => `<div>${esc(s)}</div>`).join(''));
	stage.appendChild(log);
	// (POLISH 3, STAGE 5: the owner, 2026-12-24, "Log button everywhere": as in a fight, the log is a button on every screen,
	//  so a screen has its room; the strip stays in the page, hidden)
	if (v.phase !== 'combat' && (v.log || []).length) stage.appendChild(btn('Log', 'grey b-log ps-logcorner', openLog, { title: 'What has happened in this run' }));
	if (MODE === 'replay') stage.appendChild(replayBar());
	banner();
	if (pad) pad.refresh();
	// (G5: a change of screen is wiped in: 8 bars lift away in steps; it takes no tap and is gone in half a second)
	if (prevPhase && prevPhase !== v.phase && QUALITY.budget().wipes) {
		const wipe = h('div', 'ps-wipe', '<i></i>'.repeat(8));
		wipe.dataset.from = prevPhase; wipe.dataset.to = v.phase; wipe.setAttribute('aria-hidden', 'true');
		stage.appendChild(wipe);
		WIPES.push(prevPhase + '>' + v.phase); if (WIPES.length > 20) WIPES.shift();
		setTimeout(() => wipe.remove(), 620);
	}
	prevPhase = v.phase;
	firstWords(v);
	revealKeys(v);   // (polish 2, stage 3: a key item just got is shown)
	// (rules 29, THE CHOOSER: a key item asks which card. Nothing else can be done until it is answered: a bar says what is
	//  asked, and the picker opens by itself; closed, the bar opens it again.)
	if (v.choice && (L || []).some((a) => a.t === 'pickCard')) {
		const open = () => pickCard(v.choice.title + (v.choice.left > 1 ? ' (' + v.choice.left + ' to choose)' : ''), L, 'pickCard', (a) => act(a), (id) => (v.choice.kind === 'upgrade' && CARD.has(id + '+') ? id + '+' : id), 'b-choice');
		const bar = h('div', 'ps-choicebar');
		bar.appendChild(h('div', 'ps-choicewhat', esc((v.choice.by ? v.choice.by + ': ' : '') + v.choice.title + (v.choice.left > 1 ? ' (' + v.choice.left + ' to choose)' : ''))));
		bar.appendChild(btn('Choose a card', 'green big b-choice-open', open));
		stage.appendChild(bar);
		if (!topModal()) setTimeout(() => { if (!topModal() && V && V.choice) open(); }, 0);
	}
}

const RELICS_SHOWN = 8;
function hud(v, L) {
	const top = h('div', 'ps-hud');
	const where = v.phase === 'starter' ? 'Choose your first Pokémon' : v.phase === 'won' ? 'Champion!' : v.phase === 'lost' ? 'Run over' : (v.map && v.region ? (v.act + 1 >= (v.acts || 4) ? 'The Pokémon League' : `Map ${v.act + 1} of ${(v.acts || 4) - 1} · to ${esc(v.region.towns[v.act] || '')}`) : '');
	top.appendChild(h('div', 'ps-where', `<div class="ps-region">${esc(v.region ? v.region.name : 'Pokespire')}${v.campaign ? '' : ' <span class="muted">region</span>'}${v.level ? ` <span class="ps-hudlevel" title="${esc(Run.LEVELS[v.level - 1])}">Level ${v.level}</span>` : ''}</div><div class="muted">${where}</div>`));
	const team = h('div', 'ps-team');
	for (const m of v.team || []) {
		const t = h('div', 'ps-tm' + (m.hp <= 0 ? ' fainted' : ''));
		t.innerHTML = `${img(m.species, false, 'ps-tspr')}<div class="ps-tinfo"><div class="ps-tname"><span>${esc(m.name)}</span> <span class="muted">Lv ${m.level}</span></div>${hpBar(m.hp, m.maxHp)}${xpBar(m)}<div class="ps-titem">${m.item ? itemIcon(m.item) + ' ' + esc(itemName(m.item)) : '<span class="muted">no item</span>'}</div></div>`;
		t.title = `${m.name}: ${m.deck.length} cards. Press to see them.`;
		{ const mi = v.team.indexOf(m); t.classList.add('press'); t.addEventListener('click', () => { sfx.button && sfx.button(); decksModal(v, mi); }); }   // (with keys or a controller: the Decks button)
		team.appendChild(t);
	}
	top.appendChild(team);
	const right = h('div', 'ps-purse');
	// (a run can hold dozens of key items: the bar shows 8 of them at most, the newest ones, and how many more there are. "Relics" lists them all.)
	// (polish 2, stage 3: newest first, the tier's colour on each, the number left on the ones that count; "+N" folds the rest open)
	right.innerHTML = `<div class="ps-pursetop"><div class="ps-relics${UI.relicsOpen ? ' open' : ''}">${(() => { const all = v.relics || [], cut = !UI.relicsOpen && all.length > RELICS_SHOWN ? all.length - (RELICS_SHOWN - 1) : 0; let b = 0; const icons = all.map((r) => { const art = r.kind === 'badge' ? badgeHTML(v, b++, (v.region.gyms[b - 1] || {}).type) : itemIcon(r.id, 'key'); const k = KEY.get(r.id), n = keyCount(v, r); return `<span class="ps-relic ${r.kind}${k && k.tier ? ' t-' + k.tier : ''}${n === 0 ? ' spent' : ''}" data-key="${esc(r.id || '')}" title="${esc(r.name + ': ' + r.text + (n != null ? ' (' + n + ' left)' : ''))}">${art}${n != null && n > 0 ? `<b class="ps-rcount">${n}</b>` : ''}</span>`; }); return icons.slice(cut).reverse().join('') + (cut ? `<button type="button" class="ps-relicmore" title="${cut} more: press to show them all">+${cut}</button>` : UI.relicsOpen && all.length > RELICS_SHOWN ? '<button type="button" class="ps-relicmore less" title="Fold them away">less</button>' : ''); })()}</div><div class="money" data-to="$${v.money || 0}">$${v.money || 0}</div></div>`;
	{ const m = right.querySelector('.money'), to = v.money || 0; if (m) tickNumber(m, prevMoney != null && prevMoney.run === (v.seed || v.region.name) ? prevMoney.n : null, to, (n) => '$' + n); prevMoney = { run: v.seed || v.region.name, n: to }; }
	{ const more = right.querySelector('.ps-relicmore'); if (more) more.addEventListener('click', () => { UI.relicsOpen = !UI.relicsOpen; sfx.button && sfx.button(); render(V, legalNow()); }); }
	const pb = h('div', 'ps-pursebtns');
	if (MODE === 'normal' && v.phase !== 'combat' && v.phase !== 'starter' && v.phase !== 'won' && v.phase !== 'lost') pb.appendChild(btn('Bag (' + (v.bag || []).length + ')', 'orange b-bag', () => bagModal(v, L)));
	if ((v.team || []).length) pb.appendChild(btn('Decks', 'blue b-decks', () => decksModal(v, 0), { title: 'See your team\'s cards' }));
	pb.appendChild(btn('?', 'grey b-words', () => explain(), { title: 'What is this? (Backspace)' }));   // (polish 2, stage 1: what the words on the screen mean)
	if (v.relics && v.relics.length) pb.appendChild(btn('Relics', 'grey b-relics', () => modal('Badges and key items', (box) => { let b = 0; const rows = v.relics.map((r) => { const k = KEY.get(r.id), n = keyCount(v, r); return { g: keyGroup(v, r), el: h('div', 'ps-mrow ps-itemrow', `<span class="ps-relic ${r.kind}${k && k.tier ? ' t-' + k.tier : ''}">${r.kind === 'badge' ? badgeHTML(v, b++, (v.region.gyms[b - 1] || {}).type) : itemIcon(r.id, 'key')}</span><span class="ps-itemwords"><span><b>${esc(r.name)}</b>${n != null ? ` <b class="ps-rleft">${n} left</b>` : ''}</span><span class="muted">${esc(r.text)}</span></span>`) }; }); const list = h('div', 'ps-keylist'); for (const [g, name] of [['fight', 'In a fight'], ['road', 'On the road'], ['done', 'Done']]) { const mine = rows.filter((x) => x.g === g).reverse(); if (!mine.length) continue; list.appendChild(h('div', 'ps-whead ps-keygroup g-' + g, name + ' <span class="muted">(' + mine.length + ')</span>')); for (const x of mine) list.appendChild(x.el); } box.appendChild(list); }, { cls: 'ps-keys' })));
	if (pb.children.length) right.appendChild(pb);
	top.appendChild(right);
	return top;
}
// G7: an interface in the same pixels (pokespire/css/pixelui.css). Energy is orbs, the piles are stacks, a number ticks.
/** Energy as orbs: `energy` lit of at least 3; `was` (the energy a frame ago, or null) marks the ones just spent or gained. */
function orbsHTML(energy, was = null) {
	const n = Math.max(0, energy | 0), total = Math.max(3, n, was == null ? 0 : Math.min(9, was | 0));
	let out = '';
	for (let i = 0; i < total; i++) out += `<i class="ps-orb${i < n ? ' on' : ''}${was != null && i >= n && i < was ? ' spent' : ''}${was != null && i < n && i >= was ? ' gained' : ''}"></i>`;
	return `<div class="ps-energy" role="img" aria-label="${n} energy" data-energy="${n}">${out}</div>`;
}
/** One pile as a stack: kind 'draw' | 'discard' | 'exhaust', its count, and what just happened to it ('' | 'dealt' | 'tossed' | 'shuffled'). */
function pileHTML(kind, n, label, did = '') {
	const layers = n <= 0 ? 0 : Math.min(5, Math.ceil(n / 2));
	return `<span class="ps-pile p-${kind}${n <= 0 ? ' empty' : ''}${did ? ' ' + did : ''}" data-n="${n}"><span class="ps-stack">${'<i></i>'.repeat(layers)}</span><b>${n}</b><em>${label}</em></span>`;
}
let prevPiles = null;   // (the piles a frame ago, for the unit whose hand is shown: { key, draw, discard })
let prevMoney = null;   // (the money a frame ago: it ticks to its new value)
const TICKS = [];   // (the last numbers ticked: [from, to]; the tests read it)
/** A number that changed counts to its new value in 6 held steps (at once with "reduce motion"). Its final value is in data-to. */
function tickNumber(el, from, to, fmt = (n) => String(n)) {
	el.dataset.to = fmt(to);
	if (from == null || from === to || STILL()) { el.textContent = fmt(to); return; }
	TICKS.push([from, to]); if (TICKS.length > 20) TICKS.shift();
	const steps = 6; let i = 0;
	el.classList.add('ps-tick'); el.textContent = fmt(from);
	const step = () => { if (!el.isConnected) return; i++; el.textContent = fmt(i >= steps ? to : Math.round(from + ((to - from) * i) / steps)); if (i >= steps) el.classList.remove('ps-tick'); else setTimeout(step, 60); };
	setTimeout(step, 60);
}
// (polish 2, stage 2: `hex` puts a mark on the bar at the Hex number; at or under it the bar beats)
const hpBar = (hp, max, hex = 0) => `<div class="ps-hp${hp * 4 < max ? ' hp-low' : hp * 2 < max ? ' hp-mid' : ''}${hex > 0 && hp > 0 && hp <= hex ? ' hexed' : ''}"><div class="ps-hpf" style="width:${Math.max(0, Math.min(100, (100 * hp) / Math.max(1, max)))}%"></div>${hex > 0 ? `<i class="ps-hexmark" style="left:${Math.max(0, Math.min(100, (100 * hex) / Math.max(1, max)))}%" title="Hex ${hex}"></i>` : ''}<span>${Math.max(0, hp)}/${max}</span></div>`;
/** The Doll that stands by its Pokemon: a stitched doll with its own short bar. */
const dollHTML = (u) => { const d = (u.conds && u.conds.doll) || 0; if (!(d > 0) || u.fainted || u.gone) return ''; const max = Math.max(u.dollMax || 0, d); return `<div class="ps-doll" data-hp="${d}" style="--grow:${Math.min(1.45, 1 + d / 50).toFixed(2)}" title="Doll ${d}: an enemy Attack that gets past Block hits it first"><img src="icons/doll.png" alt="" draggable="false"><div class="ps-dollhp"><i style="width:${Math.round((100 * d) / max)}%"></i><span>${d}</span></div></div>`; };

function cardEl(id, opt = {}) {
	const c = CARD.get(id) || { id, name: id, cost: '?', type: 'Normal', kind: 'skill', text: '' };
	const t = document.createElement('template');
	t.innerHTML = cardHTML(c, opt);
	return t.content.firstChild;
}
/** A card that is also a button (a hand card, a reward, a Mart card). */
function cardBtn(id, fn, opt = {}) {
	const b = btn('', 'ps-cardbtn ' + (opt.cls || ''), fn, opt);
	b.appendChild(cardEl(id, { ...opt, cls: '' }));
	holdToZoom(b, id);
	return b;
}
// ---- POLISH 3, STAGE 3: A CARD SEEN LARGE (the owner's survey, 2026-12-24: on a phone a card's words are tiny, and a card
// pointed at only grows 1.3 times). A finger held still on any card shows it large in the middle of the screen, with what its
// words mean under it, until the finger lifts; lifting it then does nothing else (it does not play or pick the card). A finger
// that moves still drags, and a tap still picks. A mouse and the keyboard have the card that lifts and its word boxes.
const ZOOMS = [];   // (the cards shown large: the tests read it)
function holdToZoom(b, id) {
	let t = null, x0 = 0, y0 = 0, shown = false;
	const stop = () => { clearTimeout(t); t = null; };
	b.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch') return; shown = false; x0 = e.clientX; y0 = e.clientY; stop(); t = setTimeout(() => { t = null; if (DRAG && DRAG.live) return; shown = true; showZoom(id); }, 420); });
	b.addEventListener('pointermove', (e) => { if (t && Math.hypot(e.clientX - x0, e.clientY - y0) > 8) stop(); });
	for (const ev of ['pointerup', 'pointercancel']) b.addEventListener(ev, () => { stop(); if (shown) hideZoom(); });
	b.addEventListener('click', (e) => { if (shown) { shown = false; e.stopPropagation(); e.preventDefault(); } }, true);
	b.addEventListener('contextmenu', (e) => { if (t || shown) e.preventDefault(); });   // (a held finger asks for no menu of the browser's)
}
function showZoom(id) {
	hideZoom();
	const z = h('div', 'ps-cardzoom'); z.setAttribute('aria-hidden', 'true');
	const card = cardEl(id, {}), tall = stage.classList.contains('portrait');
	card.style.setProperty('--cw', Math.round((stage.offsetWidth || 800) * (tall ? 0.62 : 0.26)) + 'px');
	z.appendChild(card);
	const tips = tipsOfCard(CARD.get(id) || {});
	if (tips.length) { const list = h('div', 'ps-zoomtips'); for (const w of tips) list.appendChild(h('div', 'ps-zoomtip', `<b>${esc(w.name)}</b> ${esc(w.text)}`)); z.appendChild(list); }
	stage.appendChild(z); ZOOMS.push(id); if (ZOOMS.length > 20) ZOOMS.shift();
}
function hideZoom() { for (const z of stage.querySelectorAll('.ps-cardzoom')) z.remove(); }

// ---- the title menu
// SOUND: on / off, and how loud (stage 9). A button that steps 100 > 75 > 50 > 25 %, so it works the same by key, pad and
// touch; each step is heard at the new volume. The volume is the site's sound kit's, kept on the device.
const VOLS = [1, 0.75, 0.5, 0.25];
const volWords = () => 'Volume: ' + Math.round(sfx.volume() * 100) + '%';
/** What has happened in this run: the last lines of the log (the Log button, on every screen). */
function openLog() { modal('What has happened', (box) => { const list = h('div', 'ps-loglist'); (V && V.log || []).slice(-14).forEach((s) => list.appendChild(h('div', '', `<span class="ps-logpic" aria-hidden="true">${picOf(s)}</span><span>${esc(s)}</span>`))); if (!(V && V.log || []).length) list.appendChild(h('div', 'muted', 'Nothing yet.')); box.appendChild(list); }, { cls: 'ps-logbox' }); }
let SPECIES_ID_OF_NAME = null;
/** Polish 11: the picture for a line of the log: the first Pokemon or item it names ('' when it names none). */
function picOf(line) {
	if (!SPECIES_ID_OF_NAME) SPECIES_ID_OF_NAME = new Map(Object.entries(SPECIES).map(([id, x]) => [x.n, id]).reverse());   // (reversed: of two with one name, the first is meant)
	const w = String(line).replace(/[^\p{L}\p{N}' .\-:\u2640\u2642]/gu, ' ').split(/\s+/).filter(Boolean), bare = (t) => t.replace(/('s?|[.:]+)$/, '');
	for (let i = 0; i < w.length; i++) for (let n = Math.min(4, w.length - i); n > 0; n--) for (const t of new Set([w.slice(i, i + n).join(' '), bare(w.slice(i, i + n).join(' '))])) {
		if (ITEM_ID_OF_NAME.has(t)) return itemIcon(ITEM_ID_OF_NAME.get(t));
		if (SPECIES_ID_OF_NAME.has(t)) return img(SPECIES_ID_OF_NAME.get(t), false, 'ps-ispr');
	}
	return /Pokémon Center/.test(line) ? nodeIcon('rest') : '';
}
/** POLISH 3, STAGE 5: the settings (sound, volume, graphics), and from a run the way back to the menu: one pop-up, opened by the
 * title's Options plate or by the Options button of a key or pad. (They were three full-size plates on the title.) */
function openOptions() {
	if (topModal()) return;
	modal('Options', (box) => {
		soundButtons(box, 'blue');
		if (R && MODE === 'normal') box.appendChild(btn('Main menu (the run is saved)', 'orange wide b-tomenu', () => { closeAll(); toMenu(); }));
	});
}
function soundButtons(box, col) {
	box.appendChild(btn('Sound: ' + (sfx.enabled() ? 'on' : 'off'), col + ' wide b-sfx', (e) => { sfx.setEnabled(!sfx.enabled()); e.currentTarget.textContent = 'Sound: ' + (sfx.enabled() ? 'on' : 'off'); }));
	box.appendChild(btn(volWords(), col + ' wide b-vol', (e) => {
		const at = VOLS.findIndex((x) => Math.abs(x - sfx.volume()) < 0.01);
		sfx.setVolume(VOLS[(at + 1) % VOLS.length]);
		e.currentTarget.textContent = volWords();
		sfx.play('chips1', 1, 0.6);
	}));
	// (G8: the graphics level: a button that steps, so a key, a pad and a finger all work it. With the device's own
	//  "reduce motion" on it says Still and cannot be raised from here.)
	box.appendChild(btn(qualityWords(), col + ' wide b-quality', (e) => { QUALITY.next(); e.currentTarget.textContent = qualityWords(); }, { title: 'Full: everything moves. Lighter: the same look with less in motion. Still: nothing moves.' }));
}
function menuScreen() {
	const box = h('div', 'ps-menu' + (UI.menu === 'main' ? '' : ' sub'));
	// (P4: the name is drawn, in pixel lettering of its own; its words stay in the page for a reader)
	const title = h('div', 'ps-title art', '<canvas aria-hidden="true"></canvas><span class="ps-sr">Pokespire</span>');
	title.setAttribute('role', 'img'); title.setAttribute('aria-label', 'Pokespire');
	TITLE_ART = startTitle(title.querySelector('canvas'), () => STILL());
	box.appendChild(title);
	box.appendChild(h('div', 'ps-sub muted', 'A Pokémon deckbuilder: climb a region\'s maps, catch a team of 3, beat its Gyms and its League.'));
	const list = h('div', 'ps-mlist');
	if (UI.menu === 'main') {
		if (SV.loadRun()) list.appendChild(btn('Continue', 'green big wide b-continue', () => { if (!resumeRun()) toast('That run could not be resumed'); }));
		list.appendChild(btn('New run: a random region', 'blue big wide b-new', () => newRun('')));
		list.appendChild(btn('Story campaigns', 'orange big wide b-campaigns', () => { UI.menu = 'campaigns'; render(null, null); }));
		// (S7: the harder levels the account has opened)
		if (LEVEL_OPEN > 0) {
			const row = h('div', 'ps-levelrow');
			row.appendChild(btn('−', 'grey b-level-down', () => { LEVEL = Math.max(0, LEVEL - 1); render(null, null); }, { disabled: LEVEL <= 0, title: 'An easier level' }));
			row.appendChild(h('div', 'ps-levelname', LEVEL ? `Level <b>${LEVEL}</b> of ${LEVEL_OPEN} open` : `The plain game <span class="muted">(${LEVEL_OPEN} harder level${LEVEL_OPEN > 1 ? 's' : ''} open)</span>`));
			row.appendChild(btn('+', 'grey b-level-up', () => { LEVEL = Math.min(LEVEL_OPEN, LEVEL + 1); render(null, null); }, { disabled: LEVEL >= LEVEL_OPEN, title: 'A harder level' }));
			list.appendChild(row);
			if (LEVEL) list.appendChild(h('div', 'ps-leveltext', esc(Run.LEVELS[LEVEL - 1]) + (LEVEL > 1 ? ` <span class="ps-levelmore">And everything of level${LEVEL > 2 ? 's 1 to ' + (LEVEL - 1) : ' 1'}.</span>` : '')));
		}
		const reps = SV.replays();
		if (reps.length) list.appendChild(btn('Replays (' + reps.length + ')', 'grey wide b-replays', () => replaysModal()));
		list.appendChild(btn('Options', 'grey wide b-options', () => openOptions(), { title: 'Sound, volume and graphics' }));
	} else {
		// (polish 11: each region shows its own map and the three Pokemon it starts with; they were nine plates of words)
		list.classList.add('ps-camps');
		for (const id of CAMPAIGN_IDS) { const C = CAMPAIGNS[id]; const b = btn(`${regionMapSVG({ region: { name: C.name }, campaign: id, act: -1 })}<span class="ps-campwords"><b>${C.name}</b><span class="ps-campsub">${esc(REGIONS[id].motto)}</span><span class="ps-campmons" aria-hidden="true">${C.starters.map((x) => img(x, false, 'ps-ispr')).join('')}</span></span>`, 'wide ps-campbtn b-camp-' + id, () => newRun(id)); b.style.setProperty('--b', REGIONS[id].pal[1]); b.style.setProperty('--bd', REGIONS[id].pal[0]); fillBox(b.querySelector('.ps-campmons')); list.appendChild(b); }
		list.appendChild(btn('Back', 'grey wide b-back', () => { UI.menu = 'main'; render(null, null); }));
	}
	box.appendChild(list);
	const st = SV.stats();
	box.appendChild(h('div', 'ps-sub', `★ <span class="ps-wallet">${Stars.stars()}</span> in your star wallet · ${st.runs} runs, ${st.wins} won`));
	if (!signedIn()) { const a = h('a', 'login-link', 'Sign in to earn stars and let friends watch'); a.href = '/login/?next=' + encodeURIComponent('/pokespire/'); box.appendChild(a); }
	stage.appendChild(box);
}
function replaysModal() {
	modal('Your last runs', (box) => {
		for (const r of SV.replays()) {
			const row = h('div', 'ps-mrow', `${esc(r.region || 'a region')} · ${badgesWord(r.badges)}${r.won ? ' · <b class="ps-good">Champion</b>' : ''} `);
			row.appendChild(btn('Watch', 'green b-rp-watch', () => { location.href = '/pokespire/?replay=' + SV.replayParam(r.seed, r.campaign, r.acts); }));
			box.appendChild(row);
		}
	});
}

// ---- choosing a first Pokemon
function starterScreen(main, v, L) {
	main.appendChild(h('div', 'ps-head', v.campaign ? `Choose your partner for ${esc(v.region.name)}` : 'Choose your first Pokémon'));
	const row = h('div', 'ps-starters');
	(v.starters || []).forEach((s, i) => {
		const col = h('div', 'ps-starter');
		const counts = {}; for (const id of s.deck) counts[id] = (counts[id] || 0) + 1;
		// (P5: it stands at the size it fights at, on a platform in its type's colours, with its first cards fanned beside it:
		//  one of each card, the number of copies on it. The list of them under its name stays, for a reader and for small eyes.)
		const stand = h('div', 'ps-stand', standHTML(s.species, s.types));
		const fan = h('div', 'ps-fan5'), kinds = Object.entries(counts).slice(0, 5);
		kinds.forEach(([id, n], k) => { const one = h('div', 'ps-fcard'); one.style.setProperty('--o', (k - (kinds.length - 1) / 2).toFixed(2)); one.style.zIndex = String(k + 1); one.appendChild(cardEl(id, {})); if (n > 1) one.appendChild(h('b', 'ps-fcount', '×' + n)); holdToZoom(one, id); one.title = (CARD.get(id) || {}).name || ''; fan.appendChild(one); });   // (polish 4, pass 2: held, or pointed at, it shows large)
		stand.appendChild(fan);
		col.appendChild(stand);
		col.insertAdjacentHTML('beforeend', `<div class="ps-sname">${esc(s.name)}</div><div>${s.types.map(typeChip).join(' ')}</div>`);
		const deck = h('div', 'ps-deckmini');
		deck.innerHTML = Object.entries(counts).map(([id, n]) => `<div>${n}× ${esc((CARD.get(id) || { name: id }).name)}</div>`).join('');
		col.appendChild(deck);
		col.appendChild(btn('Choose ' + esc(s.name), 'green wide b-pick', () => act({ t: 'pick', i }), { disabled: !has(L, { t: 'pick', i }) }));
		row.appendChild(col);
	});
	main.appendChild(row);
}

/** P5: a Pokémon standing at the size it fights at, on a platform in its type's colours (its second type is the platform's rim). */
function standHTML(species, types) {
	const t = types || [], a = TYPE_COL[t[0]] || '#a8a77a', b = TYPE_COL[t[1] || t[0]] || a;
	return `<div class="ps-mon5" style="--pf:${a};--pf2:${b}"><i class="ps-plinth" aria-hidden="true"></i>${img(species, false, 'ps-bigspr')}</div>`;
}

// ---- the map: the road this map crosses (its land behind the nodes), and the region's own map beside it
// G5: the map is a place (pokespire/js/mapscene.js): the land seen from above, roads, a landmark at each node.
const MAPSCENE = new MapLayer();
let mapTrail = null;   // (the roads walked on the map being shown: { key, at: {r,c} | null, roads: [[from, to]] }; the view only says where you are)
const WALKED = [];   // (the last roads walked: 'r,c>r,c'; the tests read it)
// P8: the map is the whole stage. Its land runs to the edges; the top bar, the chapter's plates, the key and the log
// float on it. The nodes stand in the part of it that nothing floats over (in hundredths of the stage): the plates
// can be folded away, and then the nodes take the room they leave.
let MAPFOLD = (() => {
	// (stage 6 of the map plan: with no choice made, the plates begin folded on an upright phone, where they lay over half the map)
	const phone = () => { try { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches && innerHeight > innerWidth * 1.1; } catch { return false; } };
	try { const k = localStorage.getItem('pokespire_mapfold'); return k === '1' || (k == null && phone()); } catch { return false; }
})();
let MAPKIND = null;   // (the kind of stop the key is pointing out: { key, kind } | null)
const COARSE = () => { try { return typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches; } catch { return false; } };   // (a finger, not a mouse)
const mapBoxOf = (tall, folded, finger = false) => (tall ? { x0: 14.5, x1: 98, y0: 26.5, y1: folded ? 78 : 57 } : { x0: 9, x1: folded ? 98 : 76, y0: 14.5, y1: finger ? 81 : 84.5 });   // (a phone on its side: the key's buttons are taller, for a finger)   // (the left of it: the strip that shows the whole map)
/** THE MAP SCROLLS (Plans/POKESPIRE_MAP_PLAN.md, stage 1; owner, 2026-12-16: "Scroll, follows you"). All 16 rows used to be
 *  squeezed onto one screen: the stops stood on each other and were 20 px under a finger. Now a stop is at least 44 px on
 *  the device, as many rows are shown as fit at that size, and the map is as tall as it needs: it scrolls to keep you
 *  near the foot of the screen, and a drag, the wheel, the strip at its left or the Ahead / You buttons look further. */
const MAPVIEW = { key: null, mkey: null, top: null, rows: 0, stop: 0, follows: 0 };
/** KNOW BEFORE YOU GO (Plans/POKESPIRE_MAP_PLAN.md, stage 4; owner, 2026-12-16: "first tap shows, second goes"). A stop
 *  that is pointed at (a mouse over it, a finger's first tap, the keys or a controller moving to it) shows a card: what
 *  it is, what it gives, and at a Gym who waits. A mouse's click and a key still go at once; a finger's second tap on
 *  the same stop, or the card's Go, goes. */
const STOP_TEXT = {
	fight: 'A fight with wild Pokémon. Win for a card to learn and Poké Dollars, and you may catch one.',
	elite: 'A fight with a strong trainer, two levels above the wild Pokémon here.',
	rest: 'Rest to heal every Pokémon and revive the fainted, or upgrade a card instead. A card can be forgotten here.',
	shop: 'Spend Poké Dollars on cards, items and key items. A card can be removed for a price.',
	event: 'Something by the road, with a choice to make.',
	treasure: 'Poké Dollars, and a key item or an item. No fight.',
	grass: 'Catch one of the wild Pokémon here. No fight.',
	gym: 'The Gym Leader: the fight that ends this map.',
	e4: 'A member of the Elite Four.', champion: 'The Champion: the last fight.', story: 'A fight the story brings.',
};
/** CHOOSING A ROUTE (Plans/POKESPIRE_MAP_PLAN.md, stage 5). For the stop that is pointed at: every road of every way from
 *  where you stand (or from the first row, before the first step) to it and on to the end of the map, and how few and
 *  how many of each kind of stop such a way passes (the stop itself counted, where you stand not). rows: the view's map.
 *  -> { roads: [[{r,c},{r,c}]...], count: { type: [fewest, most] }, ways } or null when no road leads there. */
function routeThrough(rows, pos, nd) {
	const key = (r, c) => r + ',' + c, at = (r, c) => (rows[r] || []).find((x) => x.c === c);
	const start = pos ? [at(pos.r, pos.c)].filter(Boolean) : (rows[0] || []).slice();
	if (!start.length || nd.r < (pos ? pos.r + 1 : 0)) return null;
	// (the stops from which nd can be reached, and the stops nd leads to)
	const toNd = new Set([key(nd.r, nd.c)]);
	for (let r = nd.r - 1; r >= 0; r--) for (const x of rows[r] || []) if (x.next.some((c) => toNd.has(key(r + 1, c)))) toNd.add(key(r, x.c));
	const from = start.filter((x) => (pos ? toNd.has(key(x.r, x.c)) : toNd.has(key(x.r, x.c))));
	if (!from.length) return null;
	const roads = [], KINDS = ['rest', 'shop', 'elite', 'treasure', 'event', 'grass', 'fight'];
	// (fewest and most of each kind on a way from the start to each stop: a walk up the rows)
	const best = new Map(), zero = () => Object.fromEntries(KINDS.map((k) => [k, [0, 0]])), own = (x) => (k) => (x.type === k ? 1 : 0);
	const put = (x, prev) => { const k0 = key(x.r, x.c), o = own(x), cur = best.get(k0); const got = Object.fromEntries(KINDS.map((k) => [k, [prev[k][0] + o(k), prev[k][1] + o(k)]])); best.set(k0, cur ? Object.fromEntries(KINDS.map((k) => [k, [Math.min(cur[k][0], got[k][0]), Math.max(cur[k][1], got[k][1])]])) : got); };
	const seen = new Set(from.map((x) => key(x.r, x.c)));
	for (const x of from) { if (pos) best.set(key(x.r, x.c), zero()); else put(x, zero()); }
	const last = rows.length - 1, after = new Set([key(nd.r, nd.c)]);
	for (let r = from[0].r; r < last; r++) for (const x of rows[r] || []) {
		const k0 = key(r, x.c); if (!seen.has(k0)) continue;
		for (const c of x.next) {
			const k1 = key(r + 1, c), y = at(r + 1, c); if (!y) continue;
			const ok = r + 1 <= nd.r ? toNd.has(k1) : after.has(k0);   // (below the stop: only towards it; above: only from it)
			if (!ok) continue;
			if (r + 1 > nd.r) after.add(k1);
			seen.add(k1); roads.push([{ r, c: x.c }, { r: r + 1, c }]); put(y, best.get(k0));
		}
	}
	const ends = (rows[last] || []).filter((x) => seen.has(key(last, x.c)) && (last === nd.r ? x.c === nd.c : after.has(key(last, x.c))));
	const count = zero();
	if (ends.length) for (const k of KINDS) count[k] = [Math.min(...ends.map((x) => best.get(key(last, x.c))[k][0])), Math.max(...ends.map((x) => best.get(key(last, x.c))[k][1]))];
	return { roads, count, ends: ends.length };
}
let MAPSEL = null;        // (the stop whose card is up: { key, r, c, by: 'hover' | 'tap' | 'press' | 'ring' })
let MAPFOCUS = null;      // (the map's ear for the keys' ring: (element) => void, while a map is shown)
const STOPCARDS = [];     // (the cards SHOWN: 'type@r,c:by'; the tests read it)
const mapFitOf = (B, n) => {
	const s = stage.offsetWidth ? stage.getBoundingClientRect().width / stage.offsetWidth : 1;
	const ns = Math.round(Math.max(56, Math.min(104, 44 / (s || 1))));   // (the stop's side on the stage, for 44 px on the device)
	const boxH = ((B.y1 - B.y0) / 100) * (stage.offsetHeight || 900);
	const vis = Math.max(3, Math.min(n, Math.floor(boxH / (ns * 1.45))));
	const pitch = (B.y1 - B.y0) / vis, tall = B.y0 + n * pitch + (100 - B.y1);   // (a row, and the whole map, in hundredths of the stage's height)
	return { ns, vis, pitch, tall };
};
function mapScreen(main, v, L) {
	const rows = v.map || [], th = themeOf(v), stop = stopOf(v);
	const wrap = h('div', 'ps-mapwrap');
	const map = h('div', 'ps-map');
	const n = rows.length, W = 7, B = mapBoxOf(portrait, MAPFOLD, COARSE());
	map.dataset.box = [B.x0, B.x1, B.y0, B.y1].join(' ');
	const F = mapFitOf(B, n);
	map.style.setProperty('--mh', F.tall + '%'); wrap.style.setProperty('--ns', F.ns + 'px'); wrap.style.setProperty('--ws', Math.round(F.ns * 0.8) + 'px'); wrap.style.setProperty('--nc', Math.round(Math.max(F.ns, Math.min(F.ns * 1.12, (((B.x1 - B.x0) / 100) * (stage.offsetWidth || 1400)) / W - 8))) + 'px');   // (a stop you can go to is larger, as far as its column has room)
	map.style.setProperty('--ni', 16 * Math.max(2, Math.floor((F.ns * 0.66) / 16)) + 'px');   // (its icon: a whole multiple of its 16 pixels)
	map.dataset.rows = F.vis;
	const pos = (r, c) => ({ x: B.x0 + ((c + 0.5) / W) * (B.x1 - B.x0), y: ((B.y0 + (n - r - 0.5) * F.pitch) / F.tall) * 100 });
	let svg = '<svg class="ps-lines" viewBox="0 0 100 100" preserveAspectRatio="none">';
	for (const row of rows) for (const nd of row) for (const c of nd.next) { const a = pos(nd.r, nd.c), b = pos(nd.r + 1, c); svg += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" />`; }
	svg += '</svg>';
	map.innerHTML = backdropSVG(stop.land, v.region.name + ':' + v.act) + '<div class="ps-mapveil"></div>' + svg;
	const go = new Set(v.next || []);
	const nextRow = v.pos ? v.pos.r + 1 : 0;
	const INFO = new Map();
	let showStop = () => {}, hideStop = () => {}, placeStop = () => {};
	// (rules 32: a campaign's map crosses its region's real places, each on its own land. legs: [{ name, land, from, to }],
	//  the floors of each in order; none in an older run or a random region)
	const legs = [];
	(v.places || []).forEach((p, r) => { const q = p || { name: '', land: th.stops[th.stops.length - 1].land }, last = legs[legs.length - 1]; if (last && last.name === q.name) last.to = r; else legs.push({ name: q.name, land: q.land, from: r, to: r }); });
	const bands = legs.length ? legs.slice().reverse().map((g, i) => ({ land: g.land, top: i ? (B.y0 + (n - g.to - 1) * F.pitch) / F.tall : 0 })).filter((b, i, a) => !i || b.land !== a[i - 1].land) : null;
	const league = v.act + 1 >= (v.acts || 4), gym = !league && v.region.gyms ? v.region.gyms[v.act] : null;
	for (const row of rows) for (const nd of row) {
		const p = pos(nd.r, nd.c);
		const name = NODE[nd.type] || nd.type, icon = NODE[nd.type] ? nodeIcon(nd.type) : '·';
		const here = v.pos && v.pos.r === nd.r && v.pos.c === nd.c;
		const can = nd.r === nextRow && has(L, { t: 'go', c: nd.c });   // (S6: with the key item for it, a stop no path leads to as well)
		const face = nd.type === 'gym' && gym ? badgeHTML(v, v.act, gym.type) : icon;
		const b = btn(face, 'ps-node t-' + nd.type + (here ? ' here' : '') + (nd.r < nextRow ? ' past' : '') + (can ? ' can' : !here && nd.r >= nextRow ? ' ahead' : '') + (can && v.pos && !go.has(nd.c) ? ' fly' : ''), () => {
			// (a finger's first tap shows the stop; its second, a mouse's click or a key goes. A stop further on only shows.)
			const mine = MAPSEL && MAPSEL.r === nd.r && MAPSEL.c === nd.c && MAPSEL.by !== 'hover';
			if (!can || (byFinger() && !mine)) { showStop(nd, byFinger() ? 'tap' : 'press'); return; }
			act({ t: 'go', c: nd.c });
		}, { disabled: nd.r < nextRow, title: can && v.pos && !go.has(nd.c) ? name + ' (off the path: Fast Ball)' : name });
		if (!can && nd.r >= nextRow) b.setAttribute('aria-disabled', 'true');
		INFO.set(nd.r + ',' + nd.c, { nd, can, name, off: can && !!v.pos && !go.has(nd.c) });
		b.style.left = p.x + '%'; b.style.top = p.y + '%';
		b.dataset.r = nd.r; b.dataset.c = nd.c;
		const who = nodeTrainer(v, nd);   // (a campaign's Gym Leader, Elite Four member, Champion, rival or villains: the game's own sprite of them)
		if (who) b.insertAdjacentHTML('beforeend', faceHTML(v.campaign, who, 'on-node'));
		map.appendChild(b);
	}
	// (each place's name stands on its own ground: beside a row of it where the name covers no stop, else in the gap under its
	//  first row; there and here where the fewest roads run)
	const mapW = stage.offsetWidth || 1400, colW = (((B.x1 - B.x0) / 100) * mapW) / W, signPx = Math.max(15, F.ns * 0.34);
	const waits = [3, 2, 4, 1, 5, 0, 6].find((c) => !(rows[0] || []).some((nd) => nd.c === c)) ?? 3;   // (the column your lead waits in before the first step)
	// (the last stop, a Gym's badge, is larger: it reaches into the gap under it)
	for (const g of legs) {
		if (!g.name) continue;
		const half = (g.name.length * signPx * 0.5 + 18) / 2, x0 = (B.x0 / 100) * mapW, x1 = (B.x1 / 100) * mapW, cx = (c) => x0 + (c + 0.5) * colW;
		let best = null;
		for (let r = g.from; r <= g.to; r++) for (const off of [0, -0.46]) for (let x = x0 + half; x <= x1 - half + 1; x += 8) {
			const big = r === n - 1 ? 0.84 : 0.5, over = off && r < n - 1 ? 0 : (rows[r] || []).filter((nd) => Math.abs(cx(nd.c) - x) < half + F.ns * big + 4).length + (!off && !v.pos && !r && Math.abs(cx(waits) - x) < half + F.ns ? 1 : 0);
			const at = r + off, roads = rows.flat().filter((nd) => nd.r === Math.floor(at)).reduce((k, nd) => k + nd.next.filter((c) => Math.abs(cx(nd.c) + (cx(c) - cx(nd.c)) * (at - nd.r) - x) < half + 4).length, 0);
			const cost = over * 100 + roads * 2 + (off ? 3 : 0) + (r - g.from) * 0.4 + Math.abs(x - (x0 + x1) / 2) / 2000;
			if (!best || cost < best.cost) best = { cost, r: at, x };
		}
		const sign = h('div', 'ps-placesign' + (nextRow - 1 > g.to ? ' past' : ''), esc(g.name)), p = best ? { x: (best.x / mapW) * 100, y: pos(best.r, 0).y } : { x: (B.x0 + B.x1) / 2, y: pos(g.from - 0.46, 0).y };
		sign.dataset.from = g.from; sign.dataset.to = g.to; sign.dataset.land = g.land;
		sign.style.left = p.x + '%'; sign.style.top = p.y + '%';
		map.appendChild(sign);
	}
	// (G5: the road you have walked on this map, remembered from frame to frame; a step to a node the last one leads to is a road walked)
	const mkey = v.region.name + ':' + (v.campaign || '') + ':' + v.act + ':' + rows.length, at = v.pos ? { r: v.pos.r, c: v.pos.c } : null;
	if (!mapTrail || mapTrail.key !== mkey) {
		mapTrail = { key: mkey, at: null, roads: [] };
		// (stage 2 of the map plan: the road walked is kept on the device, so the map opened again still shows it; only a
		//  trail that ends where you stand, along roads this map has, is believed)
		try { const k = JSON.parse(localStorage.getItem('pokespire_trail') || 'null'); const ok = k && k.key === mkey + ':' + ((rec && rec.seed) || '') && at && k.at && k.at.r === at.r && k.at.c === at.c && Array.isArray(k.roads) && k.roads.length === at.r && k.roads.every(([a, b], i) => a && b && a.r === i && b.r === i + 1 && (rows[a.r] || []).some((nd) => nd.c === a.c && nd.next.includes(b.c))) && k.roads.every(([, b], i) => i === k.roads.length - 1 || (k.roads[i + 1][0].c === b.c)); if (ok) { mapTrail.roads = k.roads; mapTrail.at = k.at; } } catch (e) { /* none kept */ }
	}
	let stepped = false;
	if (at && mapTrail.at && (at.r !== mapTrail.at.r || at.c !== mapTrail.at.c)) { const from = rows[mapTrail.at.r] && rows[mapTrail.at.r].find((nd) => nd.c === mapTrail.at.c); if (from && at.r === mapTrail.at.r + 1 && from.next.includes(at.c)) { mapTrail.roads.push([mapTrail.at, at]); stepped = true; WALKED.push(mapTrail.at.r + ',' + mapTrail.at.c + '>' + at.r + ',' + at.c); if (WALKED.length > 30) WALKED.shift(); } else mapTrail.roads = []; }
	const cameFrom = stepped ? mapTrail.at : null;
	mapTrail.at = at;
	if (stepped) { try { localStorage.setItem('pokespire_trail', JSON.stringify({ key: mkey + ':' + ((rec && rec.seed) || ''), at, roads: mapTrail.roads })); } catch (e) { /* not kept */ } }
	// (your lead Pokémon stands where you are: the game's own sprite of it, as on the team bar; before the first step it waits below the map)
	const lead = (v.team || []).find((m) => m.hp > 0) || (v.team || [])[0];
	if (lead) {
		// (before the first step it waits in the first row, in a column no stop stands in: the nearest to the middle)
		const free = [3, 2, 4, 1, 5, 0, 6].find((c) => !(rows[0] || []).some((nd) => nd.c === c));
		const here = at ? pos(at.r, at.c) : free != null ? pos(0, free) : { x: (B.x0 + B.x1) / 2, y: pos(-0.8, 0).y }, was = cameFrom ? pos(cameFrom.r, cameFrom.c) : null;
		const w = h('div', 'ps-walker' + (stepped ? ' walking' : '') + (at ? ' beside' + (at.c === 0 ? ' right' : '') : ' waiting'), img(lead.species, false, 'ps-walkspr'));   // (beside its stop, not on it: at its left, or at its right in the first column)
		w.dataset.species = lead.species; w.setAttribute('aria-hidden', 'true');
		w.style.left = (was ? was.x : here.x) + '%'; w.style.top = (was ? was.y : here.y) + '%';
		map.appendChild(w);
		if (was) requestAnimationFrame(() => requestAnimationFrame(() => { w.style.left = here.x + '%'; w.style.top = here.y + '%'; }));
	}
	const scroller = h('div', 'ps-mapscroll');
	scroller.appendChild(map);
	wrap.appendChild(scroller);
	// (the strip: the whole map small, the part on the screen framed; under it, Ahead and You for a key or a controller)
	const strip = h('div', 'ps-mapstrip'), mini = h('div', 'ps-mini'), win = h('div', 'ps-miniwin');
	strip.style.left = '12px'; strip.style.top = B.y0 + '%'; strip.style.height = (B.y1 - B.y0) + '%'; strip.style.width = `calc(${B.x0}% - 20px)`;
	mini.setAttribute('aria-hidden', 'true');
	for (const row of rows) for (const nd of row) { const d = h('i', 'ps-minidot t-' + nd.type + (nd.r < nextRow ? ' past' : '') + (v.pos && v.pos.r === nd.r && v.pos.c === nd.c ? ' here' : '') + (nd.r === nextRow && has(L, { t: 'go', c: nd.c }) ? ' can' : '')); d.style.left = ((nd.c + 0.5) / W) * 100 + '%'; d.style.top = ((n - nd.r - 0.5) / n) * 100 + '%'; mini.appendChild(d); }
	mini.appendChild(win);
	const rowPx = () => (F.pitch / 100) * scroller.clientHeight, maxTop = () => Math.max(0, scroller.scrollHeight - scroller.clientHeight);
	const followTop = () => { const sh = scroller.clientHeight, nextY = ((B.y0 + (n - nextRow - 0.5) * F.pitch) / 100) * sh; return Math.max(0, Math.min(maxTop(), Math.round(nextY - ((B.y1 - 1.5 * F.pitch) / 100) * sh))); };
	const glide = (top) => { top = Math.max(0, Math.min(maxTop(), top)); if (STILL() || !scroller.scrollTo) scroller.scrollTop = top; else scroller.scrollTo({ top, behavior: 'smooth' }); };
	const frame = () => { const sh = scroller.clientHeight, all = (n * F.pitch / 100) * sh; win.style.top = Math.max(0, Math.min(100, (scroller.scrollTop / all) * 100)) + '%'; win.style.height = Math.min(100, (F.vis / n) * 100) + '%'; };
	const ahead = btn('▲ Ahead', 'grey ps-mapnav b-mapahead', () => glide(scroller.scrollTop - Math.max(1, F.vis - 2) * rowPx()), { title: 'Look further up the road' });
	const you = btn('● You', 'grey ps-mapnav b-mapyou', () => glide(followTop()), { title: 'Back to where you are' });
	strip.appendChild(mini); strip.appendChild(ahead); strip.appendChild(you);
	if (F.vis < n) wrap.appendChild(strip);
	mini.addEventListener('pointerdown', (ev) => { const r = mini.getBoundingClientRect(); if (!r.height) return; ev.preventDefault(); const f = (ev.clientY - r.top) / r.height, sh = scroller.clientHeight; glide(f * (n * F.pitch / 100) * sh - ((B.y1 - B.y0) / 200) * sh); });
	scroller.addEventListener('scroll', () => { MAPVIEW.top = scroller.scrollTop; frame(); placeStop(); }, { passive: true });
	// ---- the stop's card
	const card = h('div', 'ps-stopcard'); card.hidden = true; card.setAttribute('role', 'status');
	wrap.appendChild(card);
	const nodeEl = (r, c) => map.querySelector(`.ps-node[data-r="${r}"][data-c="${c}"]`);
	placeStop = () => {
		if (card.hidden || !MAPSEL) return;
		const b = nodeEl(MAPSEL.r, MAPSEL.c); if (!b) return;
		const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || 1) || 1, r = b.getBoundingClientRect();
		const x = (r.left + r.width / 2 - sr.left) / k, top = (r.top - sr.top) / k, bot = (r.bottom - sr.top) / k, SW = stage.offsetWidth, SH = stage.offsetHeight;
		card.classList.remove('docked'); card.style.width = '';
		let w = card.offsetWidth, hh = card.offsetHeight; const floor = (B.y0 / 100) * SH, foot = (B.y1 / 100) * SH;
		card.classList.toggle('away', bot < floor - 4 || top > foot + 4);   // (its stop has scrolled out from between the plates)
		// (under its stop, so that the road ahead stays in sight. With no room under: on a wide screen it stands on the
		//  place's plates, over no stop at all; else over its stop.)
		const above = bot + 16 + hh > SH - 8, plates = wrap.querySelector('.ps-mapside:not(.folded)');
		if (above && !portrait && plates) { const pr = plates.getBoundingClientRect(); card.classList.add('docked'); card.style.width = Math.round(pr.width / k) + 'px'; card.style.left = Math.round((pr.left - sr.left) / k) + 'px'; card.style.top = Math.round(Math.max(8, Math.min(SH - card.offsetHeight - 8, (pr.top - sr.top) / k))) + 'px'; return; }
		card.style.left = Math.round(Math.max(8, Math.min(SW - w - 8, x - w / 2))) + 'px';
		// (no room under and no plates to stand on: at the head of the map's window, over the rows furthest from you, so
		//  that the stops beside and just ahead of the one pointed at can still be read and pressed)
		card.style.top = Math.round(above ? floor + 8 : Math.min(SH - hh - 8, bot + 16)) + 'px';
		card.classList.toggle('under', !above); card.classList.toggle('pinned', above);
	};
	showStop = (nd, by) => {
		const I = INFO.get(nd.r + ',' + nd.c); if (!I) return;
		if (MAPSEL && MAPSEL.r === nd.r && MAPSEL.c === nd.c && !card.hidden) { if (by !== 'hover') MAPSEL.by = by; return; }
		for (const o of map.querySelectorAll('.ps-node.sel')) o.classList.remove('sel');
		const b = nodeEl(nd.r, nd.c); if (b) b.classList.add('sel');
		MAPSEL = { key: viewKey, r: nd.r, c: nd.c, by };
		const who = nd.type === 'gym' && gym ? gym.leader : nodeTrainer(v, nd);
		const lead = nd.type === 'gym' && gym ? `<div class="ps-stopwho">${faceHTML(v.campaign, gym.leader)}<span><b>${esc(gym.leader)}</b> ${typeChip(gym.type)}</span></div>` : who ? `<div class="ps-stopwho">${faceHTML(v.campaign, who)}<span><b>${esc(who)}</b></span></div>` : '';
		const where = nd.r < nextRow ? (v.pos && v.pos.r === nd.r && v.pos.c === nd.c ? 'You are here' : 'Behind you') : I.can ? (I.off ? 'Off the path: Fast Ball' : 'You can go here now') : nd.r - nextRow === 0 ? 'No road from where you stand' : `${nd.r - nextRow + 1} stops ahead`;
		// (rules 32: the real place it is in and, at a wild fight or tall grass, the Pokemon that live there)
		const at32 = v.places && v.places[nd.r], lives = at32 && at32.wild && (nd.type === 'fight' || nd.type === 'grass') ? `<div class="ps-stopwild" title="${esc('Wild here: ' + at32.wild.map((id) => (SPECIES[id] || { n: id }).n).join(', '))}">${at32.wild.map((id) => `<span data-id="${esc(id)}">${img(id, false, 'ps-wildspr')}</span>`).join('')}</div>` : '';
		card.innerHTML = `<div class="ps-stophead">${NODE[nd.type] ? nodeIcon(nd.type) : ''}<b>${esc(I.name)}</b><span class="ps-stoprow">Row ${nd.r + 1} of ${n}</span></div>${lead}${at32 && at32.name ? `<div class="ps-stopplace">${esc(at32.name)}</div>` : ''}<div class="ps-stoptext">${esc(STOP_TEXT[nd.type] || '')}</div>${lives}<div class="ps-stopwhere${I.can ? ' can' : ''}">${esc(where)}</div>`;
		// (stage 5: the ways through this stop to the end of the map are lit, and what lies on them is counted)
		const way = nd.r >= nextRow && !I.off ? routeThrough(rows, v.pos, nd) : null;
		if (way && way.roads.length) {
			const shown = ['rest', 'shop', 'elite', 'treasure'].map((k) => { const [lo, hi] = way.count[k]; return `<span class="ps-waykind" data-kind="${k}" data-lo="${lo}" data-hi="${hi}" title="${esc(NODE[k])}" aria-label="${esc(NODE[k])}: ${lo === hi ? lo : lo + ' to ' + hi}">${nodeIcon(k)} ${lo === hi ? lo : lo + '–' + hi}</span>`; }).join('');
			card.insertAdjacentHTML('beforeend', `<div class="ps-way"><div class="ps-waytitle">${nd.r === n - 1 ? 'On the way there' : 'Through here to the ' + esc(NODE[(rows[n - 1][0] || {}).type] || 'end')}</div><div class="ps-waykinds">${shown}</div></div>`);
		} else if (nd.r >= nextRow && !I.can) card.querySelector('.ps-stopwhere').textContent = 'No road leads here from where you stand';
		MAPSEL.route = way ? way.roads.length : 0;
		MAPSCENE.setRoute(way ? way.roads : []);
		card.dataset.r = nd.r; card.dataset.c = nd.c; card.dataset.type = nd.type;
		if (I.can) card.appendChild(btn('Go', 'green b-stopgo', () => act({ t: 'go', c: nd.c }), { title: 'Go to this stop' }));
		card.hidden = false;
		STOPCARDS.push(nd.type + '@' + nd.r + ',' + nd.c + ':' + by); if (STOPCARDS.length > 40) STOPCARDS.shift();
		placeStop();
	};
	hideStop = () => { if (card.hidden) return; card.hidden = true; MAPSEL = null; MAPSCENE.setRoute([]); for (const o of map.querySelectorAll('.ps-node.sel')) o.classList.remove('sel'); };
	// (a mouse over a stop shows it; off every stop, a card the mouse brought leaves)
	scroller.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse' || ev.buttons) return; const e = document.elementFromPoint(ev.clientX, ev.clientY), b = e && e.closest ? e.closest('.ps-node') : null; if (b) { const I = INFO.get(b.dataset.r + ',' + b.dataset.c); if (I) showStop(I.nd, 'hover'); } else if (MAPSEL && MAPSEL.by === 'hover') hideStop(); });
	scroller.addEventListener('pointerleave', () => { if (MAPSEL && MAPSEL.by === 'hover') hideStop(); });
	// (a press on the open land puts the card away)
	// (by the pointer's own down and up, not the browser's click: after quick taps a phone does not always send one)
	{ let down = null;
		scroller.addEventListener('pointerdown', (ev) => { down = ev.target.closest && ev.target.closest('.ps-node') ? null : { x: ev.clientX, y: ev.clientY, id: ev.pointerId, top: scroller.scrollTop }; });
		scroller.addEventListener('pointerup', (ev) => { if (down && ev.pointerId === down.id && Math.hypot(ev.clientX - down.x, ev.clientY - down.y) < 10 && Math.abs(scroller.scrollTop - down.top) < 4) hideStop(); down = null; });
		scroller.addEventListener('pointercancel', () => { down = null; }); }
	// (the keys' and a controller's ring: moving onto a stop shows it)
	MAPFOCUS = (e) => { if (!map.isConnected) return; const b = e && e.closest ? e.closest('.ps-mapscroll .ps-node') : null; if (b) { const I = INFO.get(b.dataset.r + ',' + b.dataset.c); if (I) showStop(I.nd, 'ring'); } else if (MAPSEL && MAPSEL.by === 'ring' && !(e && e.closest && e.closest('.ps-stopcard'))) hideStop(); };
	scroller.addEventListener('focusin', (ev) => { const b = ev.target && ev.target.closest ? ev.target.closest('.ps-node') : null; if (b && b.scrollIntoView) b.scrollIntoView({ block: 'nearest' }); });
	// (a mouse drags the map as a finger does)
	{ let drag = null;
		scroller.addEventListener('pointerdown', (ev) => { if (ev.pointerType !== 'mouse' || ev.button !== 0 || (ev.target.closest && ev.target.closest('button'))) return; drag = { y: ev.clientY, top: scroller.scrollTop, id: ev.pointerId }; });
		scroller.addEventListener('pointermove', (ev) => { if (!drag || ev.pointerId !== drag.id) return; const k = scroller.clientHeight / (scroller.getBoundingClientRect().height || 1); scroller.scrollTop = drag.top - (ev.clientY - drag.y) * k; });
		const drop = () => { drag = null; }; scroller.addEventListener('pointerup', drop); scroller.addEventListener('pointercancel', drop); scroller.addEventListener('pointerleave', drop); }
	const viewKey = mkey + ':' + (at ? at.r + ',' + at.c : 'start') + ':' + (MAPFOLD ? 1 : 0) + ':' + (portrait ? 1 : 0);
	queueMicrotask(() => {
		if (!map.isConnected) return;
		// (where the map stands: as you left it while you are at the same stop; after a step it glides on to keep you near the foot)
		const want = followTop();
		if (MAPVIEW.key === viewKey && MAPVIEW.top != null) scroller.scrollTop = MAPVIEW.top;
		else if (MAPVIEW.mkey === mkey && MAPVIEW.top != null && stepped && !STILL()) { scroller.scrollTop = MAPVIEW.top; MAPVIEW.follows++; glide(want); }
		else { scroller.scrollTop = want; MAPVIEW.follows++; }
		MAPVIEW.key = viewKey; MAPVIEW.mkey = mkey; MAPVIEW.top = scroller.scrollTop; MAPVIEW.rows = F.vis; MAPVIEW.stop = F.ns;
		frame();
		// (the card that was up is up again when the same screen is drawn again)
		if (MAPSEL && MAPSEL.key === viewKey && MAPSEL.by !== 'hover') { const I = INFO.get(MAPSEL.r + ',' + MAPSEL.c), by = MAPSEL.by; MAPSEL = null; if (I) showStop(I.nd, by); } else MAPSEL = null;
		const nodes = rows.flat().map((nd) => { const p = pos(nd.r, nd.c); return { r: nd.r, c: nd.c, type: nd.type, px: p.x / 100, py: p.y / 100 }; });
		const ix = new Map(nodes.map((nd, i) => [nd.r + ',' + nd.c, i])), edges = [];
		for (const nd of rows.flat()) for (const c of nd.next) { const j = ix.get((nd.r + 1) + ',' + c); if (j != null) edges.push([ix.get(nd.r + ',' + nd.c), j]); }
		MAPSCENE.show(map, { land: stop.land, bands, seed: v.region.name + ':' + v.act, nodes, edges, walked: mapTrail.roads, lit: at ? [...go].filter((c) => has(L, { t: 'go', c })).map((c) => [{ r: at.r, c: at.c }, { r: at.r + 1, c }]) : [], tint: gym ? TYPE_COL[gym.type] : null, animate: stepped });
	});
	// beside it: where you are in the region, and who waits at the end of this map
	const side = h('div', 'ps-mapside');
	const foe = league ? `<div class="ps-boss"><div><div class="ps-faces">${[...(v.region.e4 || []).map((e) => e.name), v.region.champion].map((nm) => faceHTML(v.campaign, nm)).join('')}</div><div class="ps-bossname">The Pokémon League</div><div class="muted">${(v.region.e4 || []).map((e) => esc(e.name)).join(', ')}</div><div>then Champion <b>${esc(v.region.champion || '')}</b></div></div></div>`
		: gym ? `<div class="ps-boss">${faceHTML(v.campaign, gym.leader)}<span class="ps-bossbadge">${badgeHTML(v, v.act, gym.type)}</span><div><div class="muted">${esc(v.region.towns[v.act] || '')} Gym</div><div class="ps-bossname">${esc(gym.leader)}</div><div>${typeChip(gym.type)}</div></div></div>` : '';
	// (P8: the place's name stays; the chapter, the region's map and who waits ahead fold away under it)
	const head = h('div', 'ps-sidehead', `<div class="ps-place">${esc(stop.place)}</div>`);
	const fb = btn(MAPFOLD ? 'Show' : 'Hide', 'grey b-fold', () => { MAPFOLD = !MAPFOLD; try { localStorage.setItem('pokespire_mapfold', MAPFOLD ? '1' : '0'); } catch { /* not kept */ } render(V, legalNow()); }, { title: MAPFOLD ? 'Show the chapter, the region and who waits ahead' : 'Fold these away to see more of the map' });
	fb.setAttribute('aria-expanded', MAPFOLD ? 'false' : 'true');
	head.appendChild(fb);
	side.appendChild(head);
	if (MAPFOLD) side.classList.add('folded');
	else side.appendChild(h('div', 'ps-sidebody', `<div class="ps-motto muted">${esc(v.region.name)}: ${esc(th.motto)}</div>${storyHTML(v)}${regionMapSVG(v)}${foe}`));
	wrap.appendChild(side);
	main.appendChild(wrap);
	// (stage 6 of the map plan: the key's names can be pressed. A kind pressed is pointed out on the map and on the strip,
	//  with what it gives and how many there are; pressed again, or another, it is let go.)
	const note = h('div', 'ps-kindnote'); note.hidden = true; note.setAttribute('role', 'status');
	const legend = h('div', 'ps-legend' + (COARSE() ? ' finger' : ''));
	const showKind = (kind) => {
		MAPKIND = kind ? { key: mkey, kind } : null;
		if (kind) map.dataset.kind = kind; else delete map.dataset.kind;
		for (const b of map.querySelectorAll('.ps-node')) b.classList.toggle('kind', !!kind && b.classList.contains('t-' + kind));
		for (const d of wrap.querySelectorAll('.ps-minidot')) d.classList.toggle('kind', !!kind && d.classList.contains('t-' + kind));
		for (const b of legend.querySelectorAll('.ps-lg')) { const on = b.dataset.kind === kind; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
		if (!kind) { note.hidden = true; return; }
		const all = rows.flat().filter((nd) => nd.type === kind), ahead = all.filter((nd) => nd.r >= nextRow).length;
		note.innerHTML = `${nodeIcon(kind)}<span><b>${esc(NODE[kind])}</b> · ${all.length} on this map, ${ahead} still ahead. ${esc(STOP_TEXT[kind] || '')}</span>`;
		note.dataset.kind = kind; note.dataset.all = all.length; note.dataset.ahead = ahead;
		note.hidden = false;
	};
	for (const [k, nm] of Object.entries(NODE).filter(([k0]) => rows.flat().some((nd) => nd.type === k0))) { const b = btn(`${nodeIcon(k)}<span class="ps-lgname"> ${nm}</span>`, 'grey ps-lg b-kind-' + k, () => showKind(MAPKIND && MAPKIND.kind === k ? null : k), { title: 'Point out every ' + nm + ' on the map' }); b.dataset.kind = k; b.setAttribute('aria-pressed', 'false'); legend.appendChild(b); }
	main.appendChild(note);
	main.appendChild(legend);
	if (MAPKIND && MAPKIND.key === mkey) showKind(MAPKIND.kind); else MAPKIND = null;
	// (S6, the Fast Ball: the stops no path leads to are marked, and how many times it is still good for is said)
	if (v.wings > 0 && v.pos && rows[nextRow]) main.appendChild(h('div', 'ps-flynote', `${itemIcon('fastball', 'key')} Fast Ball: you may go to any stop of the next row, off the path too (<b>${v.wings}</b> left). Those stops are marked blue.`));
}

// ---- a fight: the Pokemon stand on the land the map crosses (a Gym: its arena, in its type's colour)
// G4: the drawn effect layer over the arena (pokespire/js/particles.js). One layer for the page: a fight's arena is
// rebuilt every frame of its view, and what is in the air stays in the air.
const FX = new FxLayer();
// G3: the scene under the Pokémon (pokespire/js/scenery.js): the land in layers that drift, lit by the hour and the weather.
// M0 (Plans/POKESPIRE_MAX_PLAN.md): the fight's scene is drawn by the graphics chip when the device can (stage3d.js),
// from the same data and to the same picture; the 2D canvas is what it falls back to by itself. ?stage=classic keeps
// it on the 2D canvas. The 3D library is fetched after the page is up, never before the first screen.
const SCENE = new StageLayer();
/** FEET ON THE GROUND (owner, 2026-12-16: "Quaxly is kinda floating. Can you fix this type of thing for all mons").
 *  A sprite's picture often has empty rows under the Pokemon's feet, more for some than for others, and the picture's
 *  bottom edge was what stood on the platform: those Pokemon hung in the air. Each picture is read once (the lowest row
 *  with anything drawn on it) and is set down by that much, so every Pokemon's feet are on its platform. It is the
 *  sprite's own place that moves, so its shadow and the 3D scene, which read where it is laid out, follow. */
const FOOT = new Map();   // (a picture's address -> the share of its longer side that is empty under the feet)
/** (owner, the same day: "let flying mons keep some hover height". A Flying-type, or one whose ability is Levitate, keeps
 *  a little air under it: what its picture left under it, between a twentieth and a tenth of the picture. So every one
 *  of them is seen to be off the ground, and none hangs as high as Quaxly did.) */
const HOVER = 0.1, HOVER_LEAST = 0.05;
const hovers = (sp) => { const x = SPECIES[sp]; return !!x && ((x.t || []).includes('Flying') || (x.a || []).includes('levitate')); };
function footOf(im) {
	try {
		const w = im.naturalWidth, hh = im.naturalHeight; if (!w || !hh) return 0;
		const cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
		const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
		const px = g.getImageData(0, 0, w, hh).data;
		for (let y = hh - 1; y >= 0; y--) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) return (hh - 1 - y) / Math.max(w, hh);
		return 0;
	} catch (e) { return 0; }
}
/** (polish 10) The same for a Pokemon standing in a place: at the Center or on an event, its feet on its own shadow. */
function stand(box) {
	for (const im of box.querySelectorAll('img')) {
		const src = im.getAttribute('src'), one = im.closest('[data-species]'); if (!src) continue;
		const set = () => { const k = FOOT.get(src) || 0, air = one && hovers(one.dataset.species) ? Math.max(HOVER_LEAST, Math.min(k, HOVER)) : 0; im.style.bottom = Math.round(8 - (k - air) * im.offsetHeight) + 'px'; };
		const read = () => { if (!FOOT.has(src)) FOOT.set(src, footOf(im)); set(); };
		if (FOOT.has(src) || (im.complete && im.naturalWidth)) queueMicrotask(read); else im.addEventListener('load', read, { once: true });
	}
}
/** Polish 11: a small picture filled by its Pokemon: some pictures are mostly empty round it (Paldea's starters were specks), so
 *  each is enlarged by whole-picture scale until what is drawn on it fills its box, and is centred there. */
const FILLED = new Map();   // (a picture's address -> { s, x, y }: how much larger, and the move that centres it, in shares of the box)
function fillBox(box) {
	for (const im of box.querySelectorAll('img')) {
		const src = im.getAttribute('src'); if (!src) continue;
		const read = () => {
			if (!FILLED.has(src)) {
				let f = { s: 1, x: 0, y: 0 };
				try {
					const w = im.naturalWidth, hh = im.naturalHeight, cv = document.createElement('canvas'); cv.width = w; cv.height = hh;
					const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0);
					const px = g.getImageData(0, 0, w, hh).data; let x0 = w, x1 = -1, y0 = hh, y1 = -1;
					for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) if (px[(y * w + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
					const M = Math.max(w, hh);
					if (x1 >= x0) { const s = Math.max(1, Math.min(4, M / Math.max(x1 - x0 + 1, y1 - y0 + 1))); f = { s, x: (w / 2 - (x0 + x1 + 1) / 2) / M * s, y: (hh / 2 - (y0 + y1 + 1) / 2) / M * s }; }
				} catch (e) { /* (a picture that cannot be read stays as it is) */ }
				FILLED.set(src, f);
			}
			const f = FILLED.get(src); im.style.transform = `translate(${(f.x * 100).toFixed(1)}%, ${(f.y * 100).toFixed(1)}%) scale(${f.s.toFixed(3)})`;
		};
		if (FILLED.has(src) || (im.complete && im.naturalWidth)) read(); else im.addEventListener('load', read, { once: true });
	}
}
let footRedraw = 0;
function ground(arena) {
	for (const im of arena.querySelectorAll('img.ps-uspr')) {
		const src = im.getAttribute('src'); if (!src) continue;
		const set = () => { const k = FOOT.get(src) || 0, unit = im.closest('.ps-unit'), air = unit && unit.dataset.hover ? Math.max(HOVER_LEAST, Math.min(k, HOVER)) : 0; im.style.top = Math.round((k - air) * im.offsetHeight) + 'px'; im.dataset.foot = k.toFixed(4); im.dataset.air = air.toFixed(4); };
		if (FOOT.has(src)) { set(); continue; }
		const read = (late) => {
			if (!FOOT.has(src)) FOOT.set(src, footOf(im));
			set();
			// (a picture that came after the screen was drawn: the scene under it alone is shown once more, where the sprite now stands.
			//  Not the whole screen: a card that is being picked would be let go.)
			if (late && FOOT.get(src) > 0 && !footRedraw) footRedraw = setTimeout(() => { footRedraw = 0; if (arena.isConnected && arena._rescene) arena._rescene(); }, 60);
		};
		if (im.complete && im.naturalWidth) read(false); else im.addEventListener('load', () => read(true), { once: true });
	}
}
/** M1: the scene row (the arena's height in scene pixels, top down) that your Pokemon's feet are on: what the camera sways about. */
function feetRow(arena) {
	const mine = arena.querySelector('.ps-unit.side-you .ps-mon');
	if (!mine || !mine.offsetHeight) return null;
	let y = 0; for (let e = mine; e && e !== arena; e = e.offsetParent) y += e.offsetTop;   // (where it is laid out, whatever is being played on it)
	return Math.round((y + mine.offsetHeight) / 2);
}
/**
 * M2: what stands in the arena and can throw a shadow: each Pokemon's sprite, where its feet are and how big it is, in
 * scene pixels (the arena's width and height halved), with the picture it is drawn from.
 * Its `row` is the ground it stands on, which is not where its picture ends: the empty rows under its feet hang `sink`
 * rows below the ground (or, for one that flies, end above it), and `foot` is the share of the picture they are.
 * (owner, 2026-12-28: "Yamper is floating". Its shadow began at the picture's end, well below its feet.)
 */
function standing(arena) {
	// (by where each sprite is LAID OUT, not where it is drawn this instant: a sprite that is still dropping in, or
	//  lunging, stands where it will come to rest. The stage's own pixels are twice the scene's.)
	const at = (el) => { let x = 0, y = 0; for (let e = el; e && e !== arena; e = e.offsetParent) { x += e.offsetLeft; y += e.offsetTop; } return [x, y]; };
	const out = [];
	arena.querySelectorAll('.ps-unit').forEach((u, i) => {
		const im = u.querySelector('img.ps-uspr'); if (!im || !im.getAttribute('src') || !im.offsetHeight) return;
		const [x, y] = at(im), nw = im.naturalWidth || 44, nh = im.naturalHeight || 48, hh = im.offsetHeight / 2, k = +im.dataset.foot || 0, air = +im.dataset.air || 0;
		const row = Math.round((y + im.offsetHeight) / 2 - (k - air) * hh), foot = k * Math.max(nw, nh) / nh;   // (the share of its height: a wide picture is drawn at its full height in the scene)
		out.push({ id: i, x: (x + im.offsetWidth / 2) / 2, row, sink: (foot - air) * hh, foot, w: hh * (nw / nh), h: hh, src: im.getAttribute('src'), el: im, enter: u.classList.contains('fx-enter') ? im.getAttribute('src') + '@in' : '' });
	});
	return out;
}
const STAGE_ASKED = (() => { try { return new URLSearchParams(location.search).get('stage') || ''; } catch { return ''; } })();
SCENE.soft = STAGE_ASKED === '3d';
const STAGE_READY = STAGE_ASKED === 'classic' ? Promise.resolve(false) : new Promise((done) => { const go = () => SCENE.upgrade().then(done, () => done(false)); if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 1500 }); else setTimeout(go, 200); });
if (STAGE_ASKED === 'classic') SCENE.why = 'asked for the 2D canvas (?stage=classic)';
// (?stage=3d: the 3D picture even where the processor has to draw it. The tests of the 3D scene ask for it: the gate's machines have no graphics chip.)
// The PLACE behind every screen that is not a fight (owner, 2026-12-14: "look for areas with the least amount of polish":
// the menu, the starters, a Pokémon Center, a Mart, an event, tall grass, a reward and the end were a heading and buttons
// on a flat colour). The land you are in is drawn behind them, dimmed: the same scene its fights are fought in.
// (P4: the title's land: a different one each visit, out of doors, at its own hour. ?titleland=<land>[:hour] pins it.)
let TITLE_ART = null;
const TITLE_LAND = (() => {
	const out = ['meadow', 'forest', 'coast', 'mountain', 'desert', 'autumn', 'rainforest', 'tropical', 'marsh', 'snow', 'lake', 'volcano'].filter((l) => LANDS.includes(l));
	let asked = ''; try { asked = new URLSearchParams(location.search).get('titleland') || ''; } catch { /* no page */ }
	const [al, ah] = asked.split(':');
	const land = LANDS.includes(al) ? al : out[Math.floor(Math.random() * out.length)] || 'meadow';
	const hour = ['day', 'dusk', 'night', 'dawn'].includes(ah) ? ah : ['day', 'day', 'dusk', 'dawn', 'night'][Math.floor(Math.random() * 5)];
	return { land, hour };
})();
const PLACE = new PlaceLayer();   // (P3: the room or the props of the stop this screen is at)
const BACKDROP = new SceneLayer();
if (BACKDROP.canvas) BACKDROP.canvas.className = 'ps-stagebg';
// G2: every card on the page gets its pixel picture; the ones in your hand are alive (pokespire/js/cardpaint.js).
const CARDPAINT = startCardPaint({ find: (id) => CARD.get(id) || null, alive: (cv) => !!cv.closest('.ps-hand') });
const CARDTILT = startCardTilt();
// (G2, part 2: a card that is played flies from the hand to the arena, shrinking, leaving squares of its type's colour)
let lastPointer = 'mouse', touchAt = -1e9;   // (P2: a press is a finger's only when a finger went down just before it, so a pad or a key used after a touch still plays at once)
const byFinger = () => lastPointer === 'touch' && performance.now() - touchAt < 1500;
if (typeof document !== 'undefined') document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; if (lastPointer === 'touch') touchAt = performance.now(); if (lastPointer === 'touch' && !(e.target && e.target.closest && e.target.closest('.ps-hand .ps-cardbtn'))) for (const o of document.querySelectorAll('.ps-hand .ps-cardbtn.picked')) o.classList.remove('picked'); }, true);
const PICKS = [];   // (the last cards picked by a finger before being played; the tests read it)
const FLOWN = [];   // (the last cards flown: their ids; the tests read it)
// S1 (Plans/POKESPIRE_SPIRE_PLAN.md; owner, 2026-12-15: "I should be able to drag the card to the target"): press a card
// in the hand and drag it. An arrow of squares runs from the card to the pointer and the Pokemon it may be played on
// light up; let go on one and it is played there. A card that needs no target is played by letting go above the hand.
// Let go anywhere else and nothing happens. View only: the engine gets the same action a click and a choice would send.
// A click, a finger's pick-then-play, the keys and the pad are as they were.
const DRAGS = [];   // (the last drags: { id, tgt, played, by }; the tests read it)
const DRAG_START = 12, DRAG_DOTS = 12;
let DRAG = null, dragAt = -1e9;
const dragUnits = (d) => (typeof document === 'undefined' ? [] : [...document.querySelectorAll('.ps-arena .ps-unit')]).filter((e) => d.plays.some((a) => String(d.aimed ? a.a.tgt : a.a.ally) === e.dataset.uid));
/** What letting go at (x, y) would do: { uid } on a lit Pokemon, { free } above the hand for a card that needs no target, or null. */
function dragOver(d, x, y) {
	let best = null, bd = 1e9;
	for (const e of dragUnits(d)) {
		const r = e.getBoundingClientRect(), pad = 10;
		if (x < r.left - pad || x > r.right + pad || y < r.top - pad || y > r.bottom + pad) continue;
		const dd = Math.hypot(x - (r.left + r.width / 2), y - (r.top + r.height / 2));
		if (dd < bd) { bd = dd; best = e; }
	}
	if (best) return { uid: best.dataset.uid };
	return !d.aimed && y < d.line ? { free: true } : null;
}
function dragDraw(d, x, y) {
	const over = dragOver(d, x, y);
	d.over = over;
	const cx = (d.sx + x) / 2, cy = Math.min(d.sy, y) - 90;
	d.dots.forEach((dot, i) => { const t = (i + 1) / DRAG_DOTS, q = 1 - t; dot.style.left = Math.round(q * q * d.sx + 2 * q * t * cx + t * t * x) + 'px'; dot.style.top = Math.round(q * q * d.sy + 2 * q * t * cy + t * t * y) + 'px'; });
	d.arrow.classList.toggle('on', !!over);
	for (const e of d.lit) e.classList.toggle('drop-on', !!over && over.uid === e.dataset.uid);
	if (d.frame) d.frame.classList.toggle('on', !!over && !!over.free);
}
function dragBegin(d, x, y) {
	d.live = true;
	d.aimed = d.plays.some((a) => a.a.tgt);
	const r = (d.b.querySelector('.pc-card') || d.b).getBoundingClientRect();
	d.sx = r.left + r.width / 2; d.sy = r.top + 8; d.line = r.top - 24;
	d.arrow = document.createElement('div'); d.arrow.className = 'ps-dragarrow'; d.arrow.setAttribute('aria-hidden', 'true');
	d.dots = []; for (let i = 0; i < DRAG_DOTS; i++) { const dot = document.createElement('i'); if (i === DRAG_DOTS - 1) dot.className = 'head'; d.arrow.appendChild(dot); d.dots.push(dot); }
	document.body.appendChild(d.arrow);
	d.b.classList.add('dragging'); for (const o of document.querySelectorAll('.ps-hand .ps-cardbtn.picked')) o.classList.remove('picked');
	d.lit = dragUnits(d); for (const e of d.lit) e.classList.add('drop-ok');
	// (a card that needs no target: the part of the field above the hand is framed, and brightly once the pointer is in it)
	const arena = document.querySelector('.ps-arena');
	if (arena && !d.aimed) { const ar = arena.getBoundingClientRect(); d.frame = document.createElement('div'); d.frame.className = 'ps-dropframe'; d.frame.style.cssText = `left:${ar.left}px;top:${ar.top}px;width:${ar.width}px;height:${Math.max(0, d.line - ar.top)}px`; document.body.appendChild(d.frame); }
	dragDraw(d, x, y);
}
function dragClear(d) {
	if (d.arrow) d.arrow.remove();
	if (d.frame) d.frame.remove();
	d.b.classList.remove('dragging');
	for (const e of d.lit || []) e.classList.remove('drop-ok', 'drop-on');
}
function dragDrop(d, x, y, by) {
	const over = d.b.isConnected ? dragOver(d, x, y) : null;
	dragClear(d); dragAt = performance.now();
	const plays = !over ? [] : over.free ? d.plays : d.plays.filter((a) => String(d.aimed ? a.a.tgt : a.a.ally) === over.uid);
	DRAGS.push({ id: d.c.id, tgt: over && over.uid ? over.uid : null, played: plays.length > 0, by }); if (DRAGS.length > 20) DRAGS.shift();
	if (!plays.length) return;
	const node = d.b.querySelector('.pc-card');
	flyFrom = node && plays.length === 1 ? { id: d.c.id, rect: node.getBoundingClientRect(), node } : null;
	playCard(d.u, d.c, plays); flyCard();
}
if (typeof document !== 'undefined') {
	document.addEventListener('pointerdown', (e) => {
		if (DRAG || e.button > 0) return;
		const b = e.target && e.target.closest ? e.target.closest('.ps-hand .ps-cardbtn') : null;
		if (!b || !b._drag || b.disabled) return;
		DRAG = { b, ...b._drag, pid: e.pointerId, x0: e.clientX, y0: e.clientY, live: false };
	}, true);
	document.addEventListener('pointermove', (e) => {
		const d = DRAG; if (!d || e.pointerId !== d.pid) return;
		if (!d.b.isConnected) { if (d.live) dragClear(d); DRAG = null; return; }
		if (!d.live) { if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) < DRAG_START) return; dragBegin(d, e.clientX, e.clientY); return; }
		dragDraw(d, e.clientX, e.clientY);
	}, true);
	document.addEventListener('pointerup', (e) => { const d = DRAG; if (!d || e.pointerId !== d.pid) return; DRAG = null; if (d.live) dragDrop(d, e.clientX, e.clientY, e.pointerType || 'mouse'); }, true);
	document.addEventListener('pointercancel', (e) => { const d = DRAG; if (!d || e.pointerId !== d.pid) return; DRAG = null; if (d.live) { dragClear(d); dragAt = performance.now(); } }, true);
	// (the click that a browser sends after a drag ends on the card it began on is not a press of that card)
	document.addEventListener('click', (e) => { if (performance.now() - dragAt < 350 && e.target && e.target.closest && e.target.closest('.ps-hand .ps-cardbtn')) { e.stopPropagation(); e.preventDefault(); } }, true);
}
let flyFrom = null;   // (the hand card just pressed: { id, rect, node }, taken before the hand is drawn again)
function flyCard() {
	const f = flyFrom; flyFrom = null;
	if (!f || STILL()) return;
	const arena = document.querySelector('.ps-arena'); if (!arena || !f.rect.width) return;
	const ar = arena.getBoundingClientRect(), wrap = document.createElement('div'), card = f.node.cloneNode(true);
	// (the copy keeps the picture the card was showing: a copied canvas is blank until it is drawn on)
	const src = f.node.querySelector('canvas.ps-pix'), dst = card.querySelector('canvas.ps-pix');
	if (src && dst && dst.getContext) { try { dst.getContext('2d').drawImage(src, 0, 0); dst.classList.add('on'); dst.classList.remove('ps-pix'); dst.classList.add('ps-pix-copy'); } catch (e) { /* its old drawing shows */ } }
	card.classList.remove('tilt'); card.style.cssText = card.style.cssText.replace(/--r[xy][^;]*;?|--f[xy][^;]*;?/g, '');
	wrap.className = 'ps-fly'; wrap.dataset.card = f.id;
	wrap.style.transform = `translate(${Math.round(f.rect.left)}px, ${Math.round(f.rect.top)}px)`;
	card.style.setProperty('--cw', f.rect.width + 'px');
	const dx = ar.left + ar.width / 2 - (f.rect.left + f.rect.width / 2), dy = ar.top + ar.height * 0.5 - (f.rect.top + f.rect.height * 0.6);
	card.style.setProperty('--dx', Math.round(dx) + 'px'); card.style.setProperty('--dy', Math.round(dy) + 'px');
	wrap.appendChild(card);
	const sq = Math.max(4, Math.round(f.rect.width / 16));
	for (let i = 0; i < 7; i++) { const b = document.createElement('i'), k = (i + 1) / 8; b.style.cssText = `--sq:${sq}px;--bx:${((i % 3) - 1) * sq * 2};--by:${sq * 3};left:${Math.round(f.rect.width / 2 + dx * k - sq / 2)}px;top:${Math.round(f.rect.height * 0.6 + dy * k - sq / 2)}px;animation-delay:${(0.08 + k * 0.3).toFixed(2)}s;--t2:${card.style.getPropertyValue('--t2')};--t3:${card.style.getPropertyValue('--t3')}`; wrap.appendChild(b); }
	document.body.appendChild(wrap);
	FLOWN.push(f.id); if (FLOWN.length > 20) FLOWN.shift();
	setTimeout(() => wrap.remove(), 900);
}
// G8: one switch over all the motion (pokespire/js/quality.js): Full, Lighter, Still. The device's own "reduce motion"
// is Still. On Full, a device that cannot keep up for a while is moved to Lighter by itself, once, and told so.
const SLOW = slowWatch();
const QUALITY = startQuality({
	store: (() => { try { return window.localStorage; } catch (e) { return null; } })(),
	mq: typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : null,
	apply(level, B) {
		FX.setStill(B.still); FX.setShare(B.particles || 1);
		SCENE.setStill(B.still); SCENE.setFps(B.sceneFps || 1);
		PLACE.setStill(B.still);
		BACKDROP.setStill(B.still); BACKDROP.setFps(Math.max(1, (B.sceneFps || 2) >> 1));   // (behind a menu it need only drift: half the fight's pace)
		MAPSCENE.setStill(B.still);
		CARDPAINT.setStill(!B.cardsAlive); CARDTILT.setStill(!B.tilt);
		const root = document.documentElement; root.classList.remove('q-full', 'q-light', 'q-still'); root.classList.add('q-' + level); root.dataset.quality = level;
	},
});
SCENE.onGap = (gap) => { if (SLOW.feed(gap) && QUALITY.slow()) toast('Graphics set to Lighter: this device was running slowly. Change it in Options.'); };
/** Nothing should move: the Still level (which the device's "reduce motion" also is). */
const STILL = () => QUALITY.still();
const qualityWords = () => 'Graphics: ' + LEVEL_NAME[QUALITY.level()];
const VS_SHOWN = [];   // (G6: the last trainers a VS card was shown for; the tests read it)
let prevFight = null;   // what the last fight frame showed, to animate what changed: { key, units: { uid: { hp, block, energy, fainted } }, round }
let BY_NAME = null;
/** The last card the fight's log says was played (the log names it). */
function lastPlayed(v) {
	if (!BY_NAME) { BY_NAME = new Map(); for (const c of CARD.values()) if (!BY_NAME.has(c.name)) BY_NAME.set(c.name, c); }
	for (let k = (v.combat.log || []).length - 1; k >= 0; k--) { const m = /plays (.+)\.$/.exec(v.combat.log[k]); if (m) return BY_NAME.get(m[1]) || null; }
	return null;
}
const hitsOf = (c) => ((c.fx || []).find((f) => f.op === 'dmg') || {}).hits || 1;
// THE SOUND OF A FIGHT (stage 8): what a frame shows is also heard, through the site's own sound kit (its switch, nothing
// before the first press). One sound of a kind in a frame, 4 at most, so a turn of many hits is not a wall of noise.
const HEARD = [];   // (the last sounds asked for: [key, the kit's sound, pitch]; the tests read it)
let frameSounds = new Set();
// (polish 2, stage 4: KNOCK-OUTS LAND)
const KO_HOLD = 110, KO_HOLD_LAST = 230, KO_BEAT = 450;   // (ms: the hold on the blow; on the last enemy's; the beat more before the reward)
const KOS = [], CRIES = [];   // (the last knock-outs and the last cries asked for; the tests read them)
const cryOf = (sp) => (SPECIES[sp] ? '/overworld/data/sounds/cries/' + String(sp).toLowerCase() + '.ogg' : '');
/** A Pokemon that faints is heard by its OWN cry (the overworld game's), lower and slower. Where it has none, or it will not
 *  play, the kit's faint sound is heard as before. With sound off, neither. */
function faintCry(u) {
	const sd = soundOf('faint');
	if (!sd || frameSounds.has(sd.name) || frameSounds.size >= 4) return;
	frameSounds.add(sd.name);
	HEARD.push(['faint', sd.name, sd.pitch]); if (HEARD.length > 80) HEARD.shift();
	const url = cryOf(u.species), kit = () => sfx.play(sd.name, sd.pitch, sd.vol);
	const c = { uid: u.uid, species: u.species, url, rate: 0.72, how: !url ? 'kit' : !sfx.enabled() ? 'off' : !sfx.unlocked() ? 'locked' : 'cry' };
	CRIES.push(c); if (CRIES.length > 30) CRIES.shift();
	if (c.how !== 'cry') { if (c.how === 'kit') kit(); return; }
	try {
		const a = new Audio(url); let fell = false; const fall = () => { if (!fell) { fell = true; c.how = 'kit'; kit(); } };
		a.preservesPitch = false; a.playbackRate = c.rate; a.volume = Math.max(0, Math.min(1, 0.5 * sfx.volume()));
		a.addEventListener('error', fall, { once: true });
		const p = a.play(); if (p && p.catch) p.catch(fall);
	} catch (err) { c.how = 'kit'; kit(); }
}
function fxSound(key, type) {
	const sd = soundOf(key, type);
	if (!sd || frameSounds.has(sd.name) || frameSounds.size >= 4) return;
	frameSounds.add(sd.name);
	HEARD.push([key, sd.name, sd.pitch]); if (HEARD.length > 80) HEARD.shift();
	sfx.play(sd.name, sd.pitch, sd.vol);
}
/** A move's effect, put over a Pokemon (from: the side its user stands on), and heard. */
const PLAYS = [];   // (G4: the figures of this frame, played on the layer once the arena has its size: { mon, card, from })
function addFx(mon, card, from) {
	const { fig } = moveFx(card);
	PLAYS.push({ mon, card, from });
	fxSound(fig, card.type);
	const d = card.kind === 'attack' ? (card.fx || []).find((f) => f.op === 'dmg') : null;
	// (stage 9: its size by the damage on its card, and bits of its type thrown off where it lands)
	mon.insertAdjacentHTML('beforeend', fxHTML(fig, TYPE_COL[card.type] || '#fff', from, card.kind === 'attack' ? hitsOf(card) : 1, { type: card.type, power: d ? (d.n || 0) * (d.hits || 1) : 0, seed: card.id }));
}
function combatScreen(main, v, L) {
	const C = v.combat;
	if (!C) return;
	frameSounds = new Set();
	const fight = v.fight || {}, stop = stopOf(v);
	const gymType = (/\((\w+)\)$/.exec(fight.who || '') || [])[1] || null;   // (a Gym Leader's or an Elite Four member's type: their arena takes its colour)
	const arena = h('div', 'ps-arena land-' + stop.land);
	let shake = 0;   // (G1: the worst hit of this frame, 0 to 3; the arena shakes with it)
	const landed = [];   // (G4: the hits of this frame: { uid, type, weight, dir, card }; each bursts where it landed)
	PLAYS.length = 0;
	const signs = [];   // (G4: the weather or terrain that just began, shown as a mark in the middle of the arena)
	arena.innerHTML = backdropSVG(stop.land, v.region.name + ':' + v.act + ':' + (v.floor || 0), gymType ? TYPE_COL[gymType] : null);
	if (C.field && C.field.weather) arena.classList.add('has-weather');
	arena.insertAdjacentHTML('beforeend', terrainHTML(C.field && C.field.terrain, v.region.name + ':' + v.act + ':' + (v.floor || 0)));
	arena.insertAdjacentHTML('beforeend', weatherHTML(C.field && C.field.weather, v.region.name + ':' + v.act + ':' + (v.floor || 0)));
	if (C.field && C.field.terrain) arena.classList.add('has-terrain');
	arena.insertAdjacentHTML('beforeend', roomsHTML(C.field && C.field.rooms));
	arena.appendChild(h('div', 'ps-who', fight.who ? faceHTML(v.campaign, nameInWho(fight.who), 'in-who') + esc(fight.who) : esc(stop.place)));
	const foes = h('div', 'ps-side foes');
	const yours = h('div', 'ps-side yours');
	// (S2: three against three is six in a row on a wide screen: each stands a little closer so that all six fit)
	if (C.units.length >= 6 && !portrait) arena.classList.add('crowd');
	else if (C.units.length <= 4 && !portrait) arena.classList.add('roomy');   // (polish 4: few to a side on a wide screen: larger, nearer, the sky was empty)
	const mine = C.units.filter((u) => u.side === 'you');
	if (!UI.sel || !mine.some((u) => u.uid === UI.sel && !u.fainted)) UI.sel = (mine.find((u) => !u.fainted && !u.gone) || mine[0] || {}).uid;
	// (ANY ORDER: every Pokemon of yours can play at any time. Which can play something right now is counted, to be shown on its tab.)
	const canPlay = (uid) => (L || []).filter((a) => a.t === 'fight' && a.a.t === 'play' && a.a.u === uid).reduce((set, a) => set.add(a.a.h), new Set()).size;
	if (UI.advance) { UI.advance = false; if (!C.pending && !canPlay(UI.sel)) { const next = mine.find((u) => !u.fainted && !u.gone && canPlay(u.uid)); if (next) UI.sel = next.uid; } }
	const key = (v.act || 0) + ':' + (v.floor || 0) + ':' + C.units.map((u) => u.uid + u.species).join(',');
	const was = prevFight && prevFight.key === key ? prevFight : null;
	// (G6: as a trainer's fight OPENS, a card says who it is, against which of your Pokémon; it takes no tap and leaves by itself)
	if (!was && fight.who && !STILL()) {
		const mine0 = C.units.find((x) => x.side === 'you' && !x.fainted && !x.gone), card = vsHTML(v, fight.who, mine0 ? { name: mine0.name, sprite: spriteOf(mine0.species, false) } : null);
		if (card) {
			const t = document.createElement('template'); t.innerHTML = card.trim(); const el = t.content.firstChild; arena.appendChild(el);   // (this very card is taken away after: two first frames once left one behind)
			VS_SHOWN.push(nameInWho(fight.who)); if (VS_SHOWN.length > 20) VS_SHOWN.shift();
			arena.classList.add('vs-on');   // (polish 5: while it shows, the banner and the intents it would cover wait; they come with it gone)
			setTimeout(() => { el.remove(); arena.classList.remove('vs-on'); }, 1700);
		}
	}
	// which move did what: your play is the last card the log names; an enemy's is the intent it showed last frame
	// (one enemy's own turn is being shown: only its card, on its own)
	const step = STEP && was ? STEP : null;
	const played = step ? null : lastPlayed(v), turned = !step && !!was && C.round > was.round;
	const foeCards = step ? (step.played && CARD.get(step.id) ? [{ card: CARD.get(step.id), target: step.tgt, by: step.by }] : []) : turned ? C.units.filter((x) => x.side === 'foe' && was.units[x.uid] && was.units[x.uid].intent && !was.units[x.uid].fainted).map((x) => ({ card: CARD.get(was.units[x.uid].intent.id || was.units[x.uid].intent.was), target: was.units[x.uid].intent.target, by: x.uid })).filter((x) => x.card) : [];
	const hzOf = (side) => (C.field && C.field.hazards && C.field.hazards[side]) || null;
	// (what each enemy played last: it stays written under its name until it plays again)
	const lastPlay = { ...((was && was.lastPlay) || {}) };
	const skipped = (name) => (v.log || []).some((line) => line.startsWith(name + ' flinched') || line.startsWith(name + ' is asleep') || line.startsWith(name + ' is frozen') || line.startsWith(name + ' hurt itself'));
	const shownPlays = step ? foeCards : foeCards.filter((x) => { const who = C.units.find((y) => y.uid === x.by); return who && !skipped(who.name); });
	for (const x of shownPlays) lastPlay[x.by] = x.card.id;
	const now = { key, lastPlay, stepped: !!step, round: C.round, hz: JSON.stringify([hzOf('you'), hzOf('foe')]), weather: C.field && C.field.weather ? C.field.weather.w : null, terrain: C.field && C.field.terrain ? C.field.terrain.t : null, units: {} };
	for (const u of C.units) {
		now.units[u.uid] = { hp: u.hp, block: u.block, energy: u.energy, fainted: u.fainted, hand: u.hand ? u.hand.length : 0, conds: JSON.stringify(u.conds || {}), intent: u.intent && !u.intent.asleep && !u.intent.frozen ? { id: u.intent.id, target: u.intent.target } : null };
		const worn = u.fainted || u.gone ? [] : statusOf(u.conds);   // (stage 9: a status is worn by the Pokemon that has it)
		const e = h('div', 'ps-unit side-' + u.side + (u.fainted ? ' fainted' : '') + (u.gone ? ' gone' : '') + (u.uid === UI.sel ? ' sel' : '') + (worn.length ? ' has-st st-' + worn[0] : '') + (!u.fainted && !u.gone && u.maxHp > 0 && u.hp > 0 && u.hp * 4 < u.maxHp ? ' low' : ''));   // (G1: under a quarter of its HP it pants)
		if (worn.length) e.dataset.st = worn.join(' ');
		e.dataset.uid = u.uid;
		if (hovers(u.species)) e.dataset.hover = '1';   // (it flies or floats: it keeps some air under it)
		const conds = condsOf(C, u).map(([k, n]) => { const w = statusWord(k); return `<span class="ps-cond c-${esc(k)}${w.good === true ? ' w-good' : w.good === false ? ' w-bad' : ''}" data-cond="${esc(k)}" title="${esc(w.name + (w.text ? ': ' + w.text : ''))}">${esc(w.name)} ${n}</span>`; }).join('')
			// (S4: the stance it is in, and the charges it holds: one square a slot, a Dark one showing what it has stored)
			+ (u.stance ? `<span class="ps-stance s-${esc(u.stance)}">${esc(COND_NAME(u.stance))}</span>` : '')
			+ ((u.charges || []).length ? `<span class="ps-charges" title="Charges">${u.charges.map((ch) => `<i class="ps-charge c-${esc(String(ch.t).toLowerCase())}" title="${esc(ch.t)} charge">${ch.t === 'Dark' || ch.t === 'Steel' ? ch.v : ''}</i>`).join('')}${'<i class="ps-charge empty"></i>'.repeat(Math.max(0, (u.slots || 0) - u.charges.length))}</span>` : '');
		let intent = '';
		if (u.side === 'foe' && u.intent && !u.fainted) {
			const it = u.intent, tgt = C.units.find((x) => x.uid === it.target);
			const dmg = (it.dmg || []).map((d) => `${d.n}${d.hits > 1 ? '×' + d.hits : ''}`).join(' + ');
			intent = `<div class="ps-intent k-${esc(it.kind)}">${uiIcon(it.asleep ? 'sleep' : it.frozen ? 'ice' : it.kind === 'attack' ? 'sword' : 'spark')} ${esc(it.name)}${dmg ? ` <b class="ps-bad">${dmg}</b>` : ''}${tgt ? ` → ${esc(tgt.name)}` : ''}</div>`;
		}
		const energy = u.side === 'you' && !u.fainted ? orbsHTML(u.energy, was && was.units[u.uid] && !was.units[u.uid].fainted ? was.units[u.uid].energy : null) : '';
		e.innerHTML = `${intent}<div class="ps-plate"><div class="ps-uname">${esc(u.name)}</div><div class="ps-utypes">${(u.types || []).map(typeChip).join(' ')}</div>${hpBar(u.hp, u.maxHp, (u.conds && u.conds.hex) || 0)}<div class="ps-ustat">${u.block ? `<span class="ps-block">${uiIcon('shield')} ${u.block}</span>` : ''}${energy}</div><div class="ps-conds">${conds}</div>${!u.fainted && !u.gone && u.conds && u.conds.hex > 0 && u.hp > 0 && u.hp <= u.conds.hex ? '<div class="ps-hexline">Hex takes it at the end of its turn</div>' : ''}${u.next && u.next.length ? `<div class="ps-unext muted">Next: ${u.next.map((id) => esc((CARD.get(id) || { name: id }).name)).join(', ')}</div>` : ''}${u.item ? `<div class="ps-uitem muted">${itemIcon(ITEM_ID_OF_NAME.get(u.item) || u.item)} ${esc(u.item)}</div>` : ''}</div>`
			+ `<div class="ps-mon"><div class="ps-platform" style="--pf:${platformOf(stop.land)}"></div><div class="ps-shadow"></div>${img(u.species, u.side === 'you', 'ps-uspr')}${worn.length ? statusHTML(u.conds) : ''}${dollHTML(u)}</div>`;
		// what changed since the last frame: a hit (a flash, a shake and the number), a heal, new Block, fainting, a lunge
		const p = was && was.units[u.uid];
		if (p) {
			const mon = e.querySelector('.ps-mon');
			const acted = u.side === 'you' ? !step && !u.fainted && (u.energy < p.energy || (u.hand ? u.hand.length : 0) < p.hand) && C.round === was.round : !u.fainted && (step ? step.by === u.uid && step.played : turned);
			const changed = JSON.stringify(u.conds || {}) !== p.conds;
			// a status it did not have a frame ago: it settles on with a pop, and is heard
			if (worn.length) { let had = {}; try { had = JSON.parse(p.conds) || {}; } catch (err) { /* none */ } const fresh = worn.find((k) => !(had[k] > 0)); if (fresh) { e.classList.add('fx-status'); fxSound('status', STATUS[fresh].type); } }
			if (u.hp < p.hp) {
				// the move that hit: an enemy's attack aimed here (or at everyone), else your last card
				const foe = u.side === 'you' ? foeCards.find((x) => x.card.kind === 'attack' && (x.target === u.uid || x.card.target === 'allEnemies')) : null;
				const card = foe ? foe.card : played && played.kind === 'attack' && !(u.side === 'you' && turned) ? played : null;
				// (G1: the hit's WEIGHT is the share of its HP it took: 1 a tenth, 2 a quarter, 3 a half)
				const share = u.maxHp > 0 ? (p.hp - u.hp) / u.maxHp : 0, weight = share >= 0.5 ? 3 : share >= 0.25 ? 2 : share >= 0.1 ? 1 : 0;
				if (weight > shake) shake = weight;
				landed.push({ uid: u.uid, type: (card && card.type) || 'Normal', weight, dir: u.side === 'foe' ? 1 : -1, card });
				e.dataset.weight = weight;
				e.classList.add('fx-hit'); if (weight >= 2) e.classList.add('fx-heavy'); mon.appendChild(h('div', 'ps-burst', '')).style.setProperty('--fx', (card && TYPE_COL[card.type]) || '#fff'); mon.appendChild(h('div', 'ps-float dmg' + (weight >= 2 ? ' w-' + weight : ''), '-' + (p.hp - u.hp)));
				if (card) addFx(mon, card, u.side === 'foe' ? 'left' : 'right'); else fxSound('hurt');
			} else if (changed && !u.fainted) {
				// a move put on this one (a weakening, a status): shown on it
				const foe = u.side === 'you' ? foeCards.find((x) => x.card.kind !== 'attack' && moveFx(x.card).motion === 'foe' && (x.target === u.uid || !x.target)) : null;
				const card = foe ? foe.card : u.side === 'foe' && !turned && played && played.kind !== 'attack' && moveFx(played).motion === 'foe' ? played : null;
				if (card) addFx(mon, card, u.side === 'foe' ? 'left' : 'right');
			}
			if (acted) {
				// a move its user wears (a shield, a heal, a boost, a Power)
				const mineCard = u.side === 'foe' ? (foeCards.find((x) => x.by === u.uid) || {}).card : played;
				if (mineCard && mineCard.kind !== 'attack' && moveFx(mineCard).motion === 'self') addFx(mon, mineCard, u.side === 'you' ? 'left' : 'right');
			}
			else if (u.hp > p.hp) { e.classList.add('fx-heal'); mon.appendChild(h('div', 'ps-float heal', '+' + (u.hp - p.hp))); fxSound('mend'); }
			if (u.block > p.block) { e.classList.add('fx-block'); fxSound('block'); }
			{	// (polish 2, stage 2: the Doll)
				let had = {}; try { had = JSON.parse(p.conds) || {}; } catch (err) { /* none */ }
				const d0 = had.doll || 0, d1 = (u.conds && u.conds.doll) || 0, dEl = e.querySelector('.ps-doll');
				if (dEl) { if (!d0) dEl.classList.add('fx-in'); else if (d1 > d0) dEl.classList.add('fx-grow'); else if (d1 < d0) dEl.classList.add('fx-jolt'); if (acted && u.side === 'you' && played && played.doll) dEl.classList.add('fx-lean'); DOLLFX.push({ uid: u.uid, fx: [...dEl.classList].filter((c) => c.startsWith('fx-')).join(' ') }); }
				else if (d0 > 0 && !u.fainted && !u.gone) { const gone = h('div', 'ps-doll gone', '<img src="icons/doll.png" alt="" draggable="false"><i class="ps-stuff s1"></i><i class="ps-stuff s2"></i><i class="ps-stuff s3"></i><i class="ps-stuff s4"></i>'); mon.appendChild(gone); setTimeout(() => gone.remove(), 900); DOLLFX.push({ uid: u.uid, fx: 'gone' }); }
				if (DOLLFX.length > 30) DOLLFX.shift();
			}
			if (u.fainted && !p.fainted) { e.classList.add('fx-faint'); faintCry(u); const mon = e.querySelector('.ps-mon'); mon.appendChild(h('div', 'ps-dust d-l', '')); mon.appendChild(h('div', 'ps-dust d-r', '')); }   // (it topples and lands in a puff of dust: motion.css)
			if (u.side === 'you' && !step && !u.fainted && (u.energy < p.energy || (u.hand ? u.hand.length : 0) < p.hand) && C.round === was.round) e.classList.add('fx-lunge');
			if (u.side === 'foe' && !u.fainted && (step ? step.by === u.uid && step.played : C.round > was.round && (!was.stepped || p.intent))) e.classList.add('fx-lunge');   // (after its own turn was shown, it does not lunge again)
		} else if (!u.fainted) { e.classList.add('fx-enter'); const mon = e.querySelector('.ps-mon'); mon.appendChild(h('div', 'ps-dust d-l', '')); mon.appendChild(h('div', 'ps-dust d-r', '')); }
		if (u.side === 'you' && mine.length > 1 && !u.fainted && MODE === 'normal') {
			// (its hand opens from its plate's button, from its tab over the hand, or by pressing the Pokemon itself)
			e.querySelector('.ps-plate').appendChild(btn(u.uid === UI.sel ? 'Hand open' : 'Open hand', 'grey ps-selbtn b-sel-' + u.uid + (u.uid === UI.sel ? ' on' : ''), () => { UI.sel = u.uid; render(V, legalNow()); }));
			const monEl = e.querySelector('.ps-mon'); if (monEl && u.uid !== UI.sel) { monEl.classList.add('can-open'); monEl.addEventListener('click', () => { if (DRAG && DRAG.live) return; UI.sel = u.uid; render(V, legalNow()); }); }
		}
		if (u.side === 'foe' && !u.fainted && !u.gone) {
			// (WHAT THE ENEMY PLAYS: its intent can be pressed to read the whole card; the card it has just played stands by it for
			//  two seconds; and what it played last stays written on its plate)
			const it = u.intent, chip = e.querySelector('.ps-intent');
			if (chip && it && it.id && CARD.get(it.id)) { chip.classList.add('can'); chip.setAttribute('role', 'button'); chip.tabIndex = 0; chip.title = 'Press to read ' + CARD.get(it.id).name; const open = () => showFoeCard(u.name + ' intends to play', it.id); chip.addEventListener('click', open); chip.addEventListener('keydown', (ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); open(); } }); }
			const lp = lastPlay[u.uid] && CARD.get(lastPlay[u.uid]);
			if (lp) { const line = btn('Played: ' + esc(lp.name), 'grey ps-lastplay b-lastplay', () => showFoeCard(u.name + ' played', lp.id), { title: lp.text || '' }); e.querySelector('.ps-plate').appendChild(line); }
		}
		if (u.side === 'foe' && !u.gone) {
			// (the card it has just played is shown even if playing it made it faint)
			const just = shownPlays.findIndex((x) => x.by === u.uid);
			if (just >= 0 && !STILL()) {
				const pop = h('div', 'ps-foeplay'); pop.setAttribute('aria-hidden', 'true'); pop.style.setProperty('--i', String(just)); pop.dataset.card = shownPlays[just].card.id; pop.dataset.by = u.uid;   // (whose card it is, once it is lifted onto the stage)
				pop.appendChild(h('div', 'ps-foeplayname', esc(u.name) + ' played'));
				pop.appendChild(cardEl(shownPlays[just].card.id, {}));
				e.appendChild(pop); FOEPLAYS.push(shownPlays[just].card.id); if (FOEPLAYS.length > 30) FOEPLAYS.shift();
				setTimeout(() => pop.remove(), 2600 + just * 350);   // (also once it has been moved onto the stage: placeFoePlays)
			}
		}
		if (step && step.by === u.uid) { e.classList.add('acting'); if (!step.played && !u.fainted) e.querySelector('.ps-mon').appendChild(h('div', 'ps-float idle', 'No move')); }
		holdToExplain(e, () => explain(u.uid));   // (a finger held on a Pokemon, or a mouse button held: what is on it)
		(u.side === 'foe' ? foes : yours).appendChild(e);
	}
	// the weather has just changed: its sign shows over the arena once
	if (shake) { arena.classList.add('shake-' + shake); arena.dataset.shake = shake; }
	{	// (polish 2, stage 4: THE BLOW THAT DOES IT. The fight holds still for a few frames on the hit that knocks a Pokemon out,
		//  longer for the last enemy; then the fall. On Still graphics nothing waits.)
		const down = [...yours.querySelectorAll('.ps-unit.fx-faint'), ...foes.querySelectorAll('.ps-unit.fx-faint')].map((x) => x.dataset.uid);
		if (down.length) {
			const last = C.units.some((u) => u.side === 'foe' && down.includes(String(u.uid))) && !C.units.some((u) => u.side === 'foe' && !u.fainted && !u.gone);
			const hold = STILL() ? 0 : last ? KO_HOLD_LAST : KO_HOLD;
			KOS.push({ uids: down, last, hold, at: performance.now() }); if (KOS.length > 30) KOS.shift();
			if (hold) { arena.classList.add('ko-hold'); setTimeout(() => arena.classList.remove('ko-hold'), hold); }
		}
	}
	if (was && now.weather && now.weather !== was.weather) { const sign = { hail: 'snow' }[now.weather] || now.weather; arena.insertAdjacentHTML('beforeend', fxHTML(sign, '#fff')); fxSound(sign); signs.push({ fig: sign, type: { sun: 'Fire', rain: 'Water', snow: 'Ice', sand: 'Ground' }[sign] || 'Normal' }); }
	// a terrain has just spread: a ring of its color over the arena, once
	if (was && now.terrain && now.terrain !== was.terrain) { arena.insertAdjacentHTML('beforeend', fxHTML('aura', { electric: '#f7d02c', grassy: '#7ac74c', misty: '#f0a8d0', psychic: '#c77dff' }[now.terrain] || '#fff').replace('mf-self', 'mf-field')); fxSound('terrain'); }
	// the hazards laid on each side's floor (stage 9): drawn at that side's feet, with a plate naming them
	const seedHz = v.region.name + ':' + v.act + ':' + (v.floor || 0);
	yours.insertAdjacentHTML('beforeend', hazardsHTML(hzOf('you'), seedHz + ':you'));
	foes.insertAdjacentHTML('beforeend', hazardsHTML(hzOf('foe'), seedHz + ':foe'));
	if (was && was.hz !== now.hz && (yours.querySelector('.ps-hazards') || foes.querySelector('.ps-hazards'))) { const cnt = (j) => { try { return JSON.parse(j).reduce((a, o) => a + Object.values(o || {}).reduce((x, y) => x + (y | 0), 0), 0); } catch (err) { return 0; } }; if (cnt(now.hz) > cnt(was.hz)) fxSound('hazard'); }
	prevFight = now;
	arena.appendChild(yours);
	arena.appendChild(foes);
	main.appendChild(arena);
	// (G4: the layer joins this arena, and each hit of the frame bursts on the Pokémon it landed on, at its middle.
	//  After the rest of the screen is built: the arena takes its real size only once the hand is under it.)
	queueMicrotask(() => {
		if (!arena.isConnected) return;
		ground(arena);   // (every Pokemon's feet on its platform, before the scene reads where each stands)
		placeFoePlays(arena);   // (polish 3, stage 1: an enemy's played card, small, at the bottom right of its sprite)
		placeVs(arena);   // (polish 5: the VS card in the band between the top bar and the plates)
		// (G3: this place's scene, at the hour this floor is fought, under this weather; a Gym's room in its type's colour)
		const scene = () => {
			SCENE.show(arena, { land: stop.land, seed: v.region.name + ':' + v.act + ':' + (v.floor || 0), tint: gymType ? TYPE_COL[gymType] : null, hour: hourOf(v.floor || 0), weather: (C.field && C.field.weather) || null, focus: feetRow(arena), units: standing(arena) });
		// (M2: in a lit scene a Pokemon that stands on the ground throws a shadow on it, and needs no disc to stand on)
			{ const st = SCENE.stats(), on = !!(st.deep && st.litOn); arena.classList.toggle('lit3d', on); arena.classList.toggle('deep3d', !!st.deep); const us = arena.querySelectorAll('.ps-unit'); standing(arena).forEach((u) => { if (us[u.id]) us[u.id].classList.toggle('grounded', on && u.row - st.horizon >= 10); }); }
		};
		scene(); arena._rescene = scene;   // (shown again, alone, when a sprite that came late has been set down)
		FX.attach(arena);
		const ar = arena.getBoundingClientRect();
		if (!ar.width || !ar.height) return;
		const at = (el, fy = 0.58) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - ar.left) / ar.width, y: (r.top + r.height * fy - ar.top) / ar.height }; };
		// (each figure of the frame: where it lands, and for a shot the first Pokémon of the other side as where it set out)
		const wait = new Map();
		for (const pl of PLAYS) {
			if (!pl.mon || !pl.mon.isConnected) continue;
			const fxm = moveFx(pl.card), to = at(pl.mon), dir = pl.from === 'right' ? -1 : 1, unit = pl.mon.closest('.ps-unit');
			const other = fxm.motion === 'shot' ? arena.querySelector('.ps-unit.side-' + (unit && unit.classList.contains('side-foe') ? 'you' : 'foe') + ':not(.fainted):not(.gone) .ps-mon') : null;
			const lands = FX.play({ fig: fxm.fig, motion: fxm.motion, id: pl.card.id, type: pl.card.type, to, from: other ? at(other) : null, dir, seed: pl.card.id + ':' + C.round + ':' + (unit ? unit.dataset.uid : '') });
			if (unit && lands > 0) wait.set(unit.dataset.uid, Math.max(wait.get(unit.dataset.uid) || 0, lands));
		}
		for (const sg of signs) FX.play({ fig: sg.fig, motion: 'field', type: sg.type, to: { x: 0.5, y: 0.45 }, seed: sg.fig + ':' + C.round });
		if (!landed.length) return;
		for (const hit of landed) {
			const mon = arena.querySelector('.ps-unit[data-uid="' + String(hit.uid).replace(/["\\]/g, '') + '"] .ps-mon');
			if (!mon || !ar.width || !ar.height) continue;
			const r = mon.getBoundingClientRect();
			FX.hit({ type: hit.type, weight: hit.weight, dir: hit.dir, delay: wait.get(String(hit.uid)) || 0, seed: hit.uid + ':' + C.round + ':' + now.units[hit.uid].hp, x: (r.left + r.width / 2 - ar.left) / ar.width, y: (r.top + r.height * 0.58 - ar.top) / ar.height });
		}
	});
	// the hand of the Pokemon picked
	// (S4: a card that waits for the player to pick shows ITS cards where the hand was, whoever's hand was open)
	const PEND = C.pending || null;
	const u = PEND ? mine.find((x) => x.uid === PEND.u) : mine.find((x) => x.uid === UI.sel);
	const hand = h('div', 'ps-hand');
	if (PEND && u) {
		hand.classList.add('ps-choice');
		const got = PEND.cards.filter((c) => c.picked).length, by = (CARD.get(PEND.card) || { name: '' }).name;
		hand.appendChild(h('div', 'ps-choicehead', `${by ? `<span class="muted">${esc(by)}:</span> ` : ''}<b>${esc(PEND.title)}</b>${PEND.need > 1 ? ` <span class="muted">(${got} of ${PEND.need})</span>` : ''}`));
		const row = h('div', 'ps-choicerow');
		for (const c of PEND.cards) { const a = (L || []).find((x) => x.t === 'fight' && x.a.t === 'pick' && x.a.k === c.k); row.appendChild(cardBtn(c.id, () => { if (a) act(a); }, { disabled: !a, cls: 'b-choice' + (c.picked ? ' chosen' : '') })); }
		hand.appendChild(row);
		if (has(L, { t: 'fight', a: { t: 'done' } })) hand.appendChild(btn(got ? 'Done' : 'None of them', 'green b-choice-done', () => act({ t: 'fight', a: { t: 'done' } })));
	} else if (u && u.hand) {
		// (P2: the hand is a FAN. Each card knows where it sits in it (--o: 0 in the middle, negative to the left), and the
		//  hand how much its cards must overlap to fit (--ov). With a FINGER the first tap on a card picks it (it lifts, so
		//  it can be read) and a second tap on the same card plays it; a mouse points and clicks, a pad steps and confirms.)
		// (polish 3, stage 4: with the hand tabs up on a wide screen, the fan stands a little right and a little narrower, so the
		//  large energy fits between the tabs and it)
		const tabbed = !portrait && mine.filter((x) => !x.fainted && !x.gone).length > 1 && MODE === 'normal' && !step;
		const n = u.hand.length, cw = portrait ? 150 : 190, room = portrait ? 664 : tabbed ? 790 : 900;
		if (tabbed) hand.classList.add('tabbed');
		hand.classList.add('fan'); hand.dataset.n = n;
		hand.style.setProperty('--hcw', cw + 'px');
		// (the whole fan opens to about 7 degrees each way and drops 20px at its ends, however many cards it holds)
		hand.style.setProperty('--rot', (n > 1 ? Math.min(3.5, 14 / (n - 1)) : 0).toFixed(2) + 'deg');
		hand.style.setProperty('--drop', (n > 1 ? Math.min(5, 80 / ((n - 1) * (n - 1))) : 0).toFixed(2) + 'px');
		hand.style.setProperty('--ov', n > 1 ? Math.max(0.1, Math.min(0.78, 1 - (room - cw) / ((n - 1) * cw))).toFixed(3) : '0');
		u.hand.forEach((c, hi) => {
			const plays = (L || []).filter((a) => a.t === 'fight' && a.a.t === 'play' && a.a.u === u.uid && a.a.h === c.h);
			const one = cardBtn(c.id, (e) => {
				const self = e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('.ps-cardbtn') : null;
				if (byFinger() && self && !self.classList.contains('picked')) { for (const o of hand.querySelectorAll('.ps-cardbtn.picked')) o.classList.remove('picked'); self.classList.add('picked'); PICKS.push(c.id); if (PICKS.length > 20) PICKS.shift(); return; } const b = e && e.currentTarget && e.currentTarget.closest ? e.currentTarget.closest('.ps-cardbtn') : null, node = b && b.querySelector('.pc-card'); flyFrom = node && plays.length === 1 ? { id: c.id, rect: node.getBoundingClientRect(), node } : null; playCard(u, c, plays); flyCard();
			 }, { cost: c.x ? 'X' : c.cost, disabled: !plays.length, title: c.why || '', cls: 'b-hand', foot: !plays.length && c.why ? esc(c.why) : c.marks ? esc(c.marks.join(' · ')) : '' });   // (spire 2, batch 5: what another card put on this one is written under it)
			one.style.setProperty('--o', (hi - (n - 1) / 2).toFixed(2)); one.style.zIndex = String(hi + 1);
			markCard(one, c);   // (polish 2, stage 2: what is on this card is drawn on it)
			if (plays.length) one._drag = { u, c, plays };   // (S1: it can be dragged to its target)
			hand.appendChild(one);
		});
		// (while the enemies move, the hand's place says whose turn it is and that a press skips it)
		if (step) { const note = h('div', 'ps-foeturnnote', `<b>Enemies' turn</b><span>${step.n > 1 ? `${step.i + 1} of ${step.n} · ` : ''}press to skip</span>`); note.setAttribute('role', 'status'); hand.appendChild(note); }
		else if (!u.hand.length) hand.appendChild(h('div', 'muted', 'No cards in hand.'));
	}
	// (ANY ORDER: a tab for each of your Pokemon, over the hand. It says how much energy it has and how many of its cards
	//  can be played now; pressing it opens that hand. Nothing makes you finish one Pokemon before the next.)
	const alive = mine.filter((x) => !x.fainted && !x.gone);
	if (alive.length > 1 && MODE === 'normal' && !PEND && !step) {
		const tabs = h('div', 'ps-handtabs'); tabs.setAttribute('role', 'tablist'); tabs.setAttribute('aria-label', 'Whose hand');
		for (const x of alive) {
			const n = canPlay(x.uid), on = x.uid === UI.sel;
			const t = btn(`${img(x.species, false, 'ps-tabspr')}<span class="ps-tabname">${esc(x.name)}</span><span class="ps-tabinfo"><i class="ps-orb${x.energy ? ' on' : ''}"></i>${x.energy} · ${n ? n + (n === 1 ? ' card' : ' cards') : 'nothing to play'}</span>`, 'grey ps-handtab b-tab-' + x.uid + (on ? ' on' : '') + (n ? ' ready' : ' spent'), () => { UI.sel = x.uid; render(V, legalNow()); }, { title: `${x.name}: ${x.hand ? x.hand.length : 0} in hand` });
			t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', on ? 'true' : 'false');
			tabs.appendChild(t);
		}
		main.appendChild(tabs);
	}
	// (polish 10: on a phone the tabs have a row of their own between the fan and the buttons; they lay over the large energy)
	if (alive.length > 1 && MODE === 'normal' && portrait) hand.classList.add('tabrow');
	main.appendChild(hand);
	if (hand.classList.contains('fan')) queueMicrotask(() => fitFan(hand));
	const bar = h('div', 'ps-cbar');
	{
		// (G7: the piles of the Pokémon whose hand is shown, as stacks; what changed since the last frame is played on them)
		const pk = u ? key + ':' + u.uid : null, pp = prevPiles && pk && prevPiles.key === pk ? prevPiles : null;
		const shuffled = !!pp && u.draw > pp.draw && u.discard < pp.discard, dealt = !!pp && !shuffled && u.draw < pp.draw, tossed = !!pp && u.discard > pp.discard;
		const piles = h('div', 'ps-piles', u ? pileHTML('draw', u.draw, 'Draw', shuffled ? 'shuffled' : dealt ? 'dealt' : '') + pileHTML('discard', u.discard, 'Discard', tossed ? 'tossed' : '') + (u.exhaust ? pileHTML('exhaust', u.exhaust, 'Gone') : '') : '');
		if (u) { piles.setAttribute('role', 'img'); piles.setAttribute('aria-label', `${u.name}: draw ${u.draw}, discard ${u.discard}${u.exhaust ? ', exhausted ' + u.exhaust : ''}`); piles.title = piles.getAttribute('aria-label'); }
		bar.appendChild(piles);
		if (u && pp) pileFlights(pp, u, shuffled);
		prevPiles = u ? { key: pk, draw: u.draw, discard: u.discard, exhaust: u.exhaust || 0, ks: (u.hand || []).map((c) => String(c.k)) } : null;
	}
	// (POLISH 3, STAGE 4: the energy of the Pokemon whose hand is open, large, by the hand: what it has, of the most it had
	//  this round. The small coins on each plate stay.)
	if (u && !u.fainted && !u.gone && !step) {
		const ek = key + ':' + C.round + ':' + u.uid; EMAX.set(ek, Math.max(EMAX.get(ek) || 0, u.energy | 0)); if (EMAX.size > 60) EMAX.delete(EMAX.keys().next().value);
		const of = EMAX.get(ek), was = EWAS.get(u.uid), fx = was == null ? '' : u.energy < was ? ' spent' : u.energy > was ? ' gained' : ''; EWAS.set(u.uid, u.energy | 0);
		const eb = h('div', 'ps-bigenergy' + fx + (u.energy ? '' : ' empty') + (stage.querySelector('.ps-hand.fan.tabbed') || main.querySelector('.ps-hand.fan.tabbed') ? ' tabbed' : ''), `<span class="ps-beorb"><b>${u.energy | 0}</b><i>/${of}</i></span><span class="ps-bename">${esc(u.name)}</span>`);
		eb.setAttribute('role', 'img'); eb.setAttribute('aria-label', `${u.name}: ${u.energy | 0} of ${of} energy`); eb.dataset.energy = String(u.energy | 0); eb.dataset.of = String(of); eb.dataset.uid = u.uid;
		bar.appendChild(eb);
		queueMicrotask(() => placeEnergy(eb));
	}
	if (has(L, { t: 'fight', a: { t: 'flee' } })) bar.appendChild(btn('Escape', 'orange b-flee', () => act({ t: 'fight', a: { t: 'flee' } })));
	// (P1: in a fight the log is a button, so the scene has the whole screen; the last lines are what it opens on)
	bar.appendChild(btn('Log', 'grey b-log', openLog, { title: 'What has happened in this run' }));
	// (POLISH 8: when no card of any of your Pokemon's hands can be played, End turn asks to be pressed: it pulses. Nothing in the
	//  game said so: the player had to look along every hand to see there was nothing left to do.)
	const endOk = has(L, { t: 'fight', a: { t: 'end' } }), nothingLeft = endOk && !step && !PEND && !(L || []).some((a) => a.t === 'fight' && a.a && a.a.t === 'play');
	bar.appendChild(btn('End turn', 'red big b-end' + (nothingLeft ? ' nudge' : ''), () => act({ t: 'fight', a: { t: 'end' } }), { disabled: !endOk, title: nothingLeft ? 'Nothing left to play: end the turn' : '' }));
	main.appendChild(bar);
}
const FOEPLAYS = [];   // (the cards enemies were SHOWN playing; the tests read it)
const EMAX = new Map(), EWAS = new Map();   // (polish 3, stage 4: the most energy each Pokemon had this round; what it had last frame)
/** POLISH 10: a card's words were cut off by the card lying over it ("Apply 1 Vulnerabl"). The words of a covered card keep to the
 *  part of it that shows, a little smaller where they need to be; lifted, the card has its whole width again (pixelui.css .cut).
 *  Where less than half of a card shows (a hand of eight or more) its words could not be read either way, and are left alone. */
const FAN_TEXT = [0.86, 0.74, 0.66, 0.6];
function fitFan(hand) {
	const ov = Number(hand.style.getPropertyValue('--ov')) || 0; if (!hand.isConnected || ov > 0.5) return;
	const cards = [...hand.querySelectorAll('.ps-cardbtn')];
	cards.forEach((c, i) => {
		const t = c.querySelector('.pc-text'); if (!t || i === cards.length - 1) return;
		c.classList.add('cut');
		const from = t.classList.contains('wordier') ? 3 : t.classList.contains('wordy') ? 1 : 0;
		for (let k = from; k < FAN_TEXT.length; k++) { c.style.setProperty('--tf', FAN_TEXT[k] + 'em'); if (t.scrollHeight <= t.clientHeight + 1 && t.scrollWidth <= t.clientWidth + 1) return; }
		c.classList.remove('cut');
	});
}
/** POLISH 3, STAGE 4: on a wide screen the large energy stands at the left end of the fan, clear of the hand tabs (it overlaps the
 * fan's first card's edge only where there is no room); on a phone it keeps its place in the bar under the fan. */
function placeEnergy(eb) {
	if (!eb.isConnected || stage.classList.contains('portrait')) return;
	const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1;
	const first = stage.querySelector('.ps-hand.fan .ps-cardbtn .pc-card'), tabs = stage.querySelector('.ps-handtabs'), piles = stage.querySelector('.ps-cbar .ps-piles');
	if (!first) return;
	const fr = first.getBoundingClientRect(), w = eb.offsetWidth, hgt = eb.offsetHeight;
	const minL = Math.max(tabs ? (tabs.getBoundingClientRect().right - sr.left) / k + 10 : 0, piles && !tabs ? (piles.getBoundingClientRect().right - sr.left) / k + 10 : 0, 8);
	const left = Math.max(minL, (fr.left - sr.left) / k - w - 10), top = (fr.top - sr.top) / k + Math.max(0, (fr.height / k - hgt) * 0.35);
	// (the numbers above are on the stage; it is laid out in its bar, which has a place of its own)
	eb.classList.add('placed'); const pr = (eb.offsetParent || stage).getBoundingClientRect(), dx = (pr.left - sr.left) / k, dy = (pr.top - sr.top) / k;
	eb.style.left = Math.round(left - dx) + 'px'; eb.style.top = Math.round(top - dy) + 'px';
}
/** POLISH 3, STAGE 1: the site's small gear button (the top bar's mini, fixed in the window's corner) covered the end of the
 * purse, so "$63" read "$6". The top bar is padded on its right by just what the gear covers, at whatever the stage's scale. */
function clearGear() {
	const hud = stage.querySelector(':scope > .ps-hud'), gear = document.querySelector('.tb-mini');
	if (!hud || !gear) return;
	hud.style.paddingRight = '';
	const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1, g = gear.getBoundingClientRect(), hr = hud.getBoundingClientRect();
	if (g.bottom <= hr.top || g.top >= hr.bottom || g.left >= hr.right) return;   // (not over the bar: nothing to do)
	const over = (hr.right - g.left) / k + 6, pad = parseFloat(getComputedStyle(hud).paddingRight) || 0;
	hud.style.paddingRight = Math.ceil(pad + over) + 'px';
}
const FOEPLACED = [];   // (polish 3: each card an enemy played, put small at its sprite's bottom right: { id, by, corner }; the tests read it)
/**
 * POLISH 3, STAGE 1, as the owner wants it (2026-12-24: "Cards over the hand are also no good it needs to be a small card in the
 * bottom right of the opponent sprite"). The card an enemy has just played is a SMALL card at the bottom right of that enemy's own
 * sprite (it moves with it); what it says is a press away on the plate's "Played: ..." line. (It stood big over that very enemy,
 * then for a while it was set wherever there was room, the hand too.) The card is put in the sprite's box here, after layout.
 */
/** POLISH 5 (the owner, 2026-12-25: improve "all the minor weak spots": the VS card covered the banner and the intents): the VS card
 * stands in the band between the top bar and the highest plate, as tall as that band allows (at most its own 132), so it covers no
 * plate and no Pokemon; the banner and the intents in that band wait while it shows (arena.vs-on). Too narrow a band: as it was. */
function placeVs(arena) {
	const vs = arena.querySelector('.ps-vs'); if (!vs) return;
	const sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1, ar = arena.getBoundingClientRect();
	const hud = stage.querySelector(':scope > .ps-hud'), plates = [...arena.querySelectorAll('.ps-unit .ps-plate')].map((p) => p.getBoundingClientRect().top);
	if (!hud || !plates.length) return;
	const top = (hud.getBoundingClientRect().bottom - ar.top) / k + 6, bottom = (Math.min(...plates) - ar.top) / k - 8, band = bottom - top;
	if (band < 90) return;
	const hh = Math.min(132, band);
	vs.style.top = Math.round(top + (band - hh) / 2) + 'px'; vs.style.height = Math.round(hh) + 'px'; vs.style.marginTop = '0'; vs.classList.add('placed');
}
function placeFoePlays(arena) {
	for (const pop of arena.querySelectorAll('.ps-unit .ps-foeplay')) {
		const mon = pop.closest('.ps-unit') && pop.closest('.ps-unit').querySelector('.ps-mon');
		if (!mon) continue;
		mon.appendChild(pop); pop.classList.add('corner');
		// (against the sprite itself, not its box, which reaches lower: its bottom right corner)
		const spr = mon.querySelector('.ps-uspr'), sr = stage.getBoundingClientRect(), k = sr.width / (stage.offsetWidth || sr.width) || 1;
		if (spr) { const m = mon.getBoundingClientRect(), r = spr.getBoundingClientRect(); pop.style.bottom = Math.round((m.bottom - r.bottom) / k + 4) + 'px'; pop.style.right = Math.round((m.right - r.right) / k - 4) + 'px'; }
		FOEPLACED.push({ id: pop.dataset.card || '', by: pop.dataset.by || '', corner: 1 }); if (FOEPLACED.length > 30) FOEPLACED.shift();
	}
}
/** An enemy's card, whole, in a pop-up: what it intends to play, or what it played. */
function showFoeCard(title, id) { modal(title, (box) => { const w = h('div', 'ps-foecard'); w.appendChild(cardEl(id, {})); box.appendChild(w); }); }
function playCard(u, c, plays) {
	if (!plays.length) return;
	if (plays.length === 1) { act(plays[0]); return; }
	const C = V.combat, nm = (uid) => (C.units.find((x) => x.uid === uid) || { name: uid }).name;
	choose((CARD.get(c.id) || { name: c.id }).name + ': at whom?', plays.map((a) => ({ label: (a.a.tgt ? 'at ' + esc(nm(a.a.tgt)) : '') + (a.a.ally ? ' (with ' + esc(nm(a.a.ally)) + ')' : ''), fn: () => act(a), cls: 'b-target' })));
}

// ---- after a fight / treasure
/** "2 " when the run's key items say how much max HP the cards are given up for (the view carries their words, not their numbers). */
function hpForCards(v) { let n = 0; for (const r of v.relics || []) { const k = KEY.get(r.id); if (k && k.run && k.run.hpForCard) n += k.run.hpForCard; } return n ? n + ' ' : ''; }
/** Rules 31: a Pokemon's XP toward its next level, as a thin bar under its HP (a run of older rules has none). */
const xpBar = (m) => (m && m.xpNeed > 0 ? `<div class="ps-xp" title="${m.xp} of ${m.xpNeed} XP to level ${m.level + 1}" data-xp="${m.xp}" data-need="${m.xpNeed}"><i style="width:${Math.max(0, Math.min(100, Math.round((100 * m.xp) / m.xpNeed)))}%"></i></div>` : '');
function rewardScreen(main, v, L) {
	const rw = (v.pending && v.pending.reward) || {};
	const chest = isChest(v);
	main.appendChild(h('div', 'ps-head', chest || !rw.money ? `Treasure!${rw.money ? ` <span class="money">+$${rw.money}</span>` : ''}` : `You won! <span class="money">+$${rw.money}</span>${rw.xp && rw.xp.n > 0 ? ` <span class="ps-xpgain" title="Each Pokémon that fought gained it">+${rw.xp.n} XP</span>` : ''}`));   // (rules 31: and the XP the fight gave)
	// (polish 9: the treasure itself, open on the ground; polish 11: what is in it hangs in its light until it is taken, and it stands just over the buttons)
	if (chest) {
		const prizes = [rw.item && !rw.tookItem ? itemIcon(rw.item) : '', rw.key && !rw.tookKey ? itemIcon(rw.key, 'key') : ''].filter(Boolean);
		main.appendChild(h('div', 'ps-chest' + (STILL() ? ' still' : '') + (prizes.length ? '' : ' empty'), CHEST_SVG + `<div class="ps-prizes" aria-hidden="true">${prizes.map((x) => `<span class="ps-prize">${x}</span>`).join('')}</div>`));
	}
	// (after a Gym there are cards AND three key items: on a wide screen they stand side by side, or the cards are pushed off the top)
	const cols = rw.boss && rw.boss.length && !rw.tookBoss ? h('div', 'ps-rewardcols') : null, left = cols ? h('div', 'ps-rewardcol') : main, rightCol = cols ? h('div', 'ps-rewardcol') : main;
	if (cols) { main.appendChild(cols); if (rw.cards && rw.cards.length && !rw.took) cols.appendChild(left); cols.appendChild(rightCol); }
	// (POLISH 4: the wild Pokemon that may be caught stands on the field, dazed from the fight, over the cards: the Catch button below
	//  names it, and here it is. The sky above the cards was empty.)
	if (!rw.took && (rw.catch || []).length && !cols) {
		const wilds = h('div', 'ps-rwwilds' + (STILL() ? ' still' : '')); wilds.setAttribute('aria-hidden', 'true');
		for (const w of rw.catch) { const one = h('div', 'ps-rwwild', `<div class="ps-shadow"></div>${img(w.species, false, 'ps-rwspr')}<i class="ps-daze"></i><i class="ps-daze d2"></i>`); one.dataset.species = w.species; wilds.appendChild(one); }
		main.appendChild(wilds); stand(wilds);   // (its feet on its own shadow, as at the Center)
	}
	if (rw.cards && rw.cards.length && !rw.took) {
		left.appendChild(h('div', 'ps-sub', rw.catch && rw.catch.length ? 'Take a card, or catch the wild Pokémon instead:' : 'Take a card:'));
		const row = h('div', 'ps-offer');
		rw.cards.forEach((c, i) => row.appendChild(cardBtn(c.id, () => act({ t: 'take', i }), { disabled: !has(L, { t: 'take', i }), foot: 'for ' + esc((v.team[c.m] || {}).name || ''), cls: 'b-take' })));
		left.appendChild(row);
		// (S6: with the key item for it, the cards may be given up for max HP)
		if (has(L, { t: 'hpForCard' })) left.appendChild(btn(`Give up the cards: each Pokémon gains ${hpForCards(v)}max HP instead`, 'blue b-hpforcard', () => act({ t: 'hpForCard' })));
	}
	const acts = h('div', 'ps-acts');
	// (rules 31: a level-up that offers a card is a button here; it opens its three cards, of that Pokemon's own moves. Leaving takes none.)
	(rw.levels || []).forEach((o, i) => {
		if (o.took) return;
		const m = v.team[o.m] || { name: '' };
		const b = btn(`${img(m.species, false, 'ps-ispr')}<span>${esc(m.name)} reached <b>Lv ${o.level}</b>: learn a move</span>`, 'blue b-levelup', () => modal(m.name + ' reached level ' + o.level + ': learn a move?', (box) => {
			const row = h('div', 'ps-offer ps-leveloffer');
			o.cards.forEach((id, k) => row.appendChild(cardBtn(id, () => { closeModal(); act({ t: 'learn', i, k }); }, { disabled: !has(L, { t: 'learn', i, k }), foot: 'for ' + esc(m.name), cls: 'b-learn' })));
			box.appendChild(row);
		}, { cls: 'ps-levelpick' }), { disabled: !o.cards.some((_, k) => has(L, { t: 'learn', i, k })) });
		b.dataset.i = String(i); acts.appendChild(b);
	});
	if (!rw.took) (rw.catch || []).forEach((w, i) => acts.appendChild(btn(`${img(w.species, false, 'ps-ispr')} <span>Catch ${esc(SPECIES[w.species] ? SPECIES[w.species].n : w.species)} <b>Lv ${w.level}</b></span>`, 'green b-catch', () => doCatch(L, i), { disabled: !(L || []).some((a) => a.t === 'catch' && a.i === i) })));
	if (rw.item && !rw.tookItem) acts.appendChild(btn(`<span>${itemIcon(rw.item)} Take the ${esc(itemName(rw.item))}</span><span class="ps-does">${esc(itemText(rw.item))}</span>`, 'orange b-takeitem ps-withtext', () => act({ t: 'takeItem' }), { title: itemText(rw.item), disabled: !has(L, { t: 'takeItem' }) }));
	// (S6: after a Gym, one of three boss key items)
	if (rw.boss && rw.boss.length && !rw.tookBoss) { rightCol.appendChild(h('div', 'ps-sub', 'Take one of these key items:')); const row = h('div', 'ps-acts col ps-bosskeys'); rw.boss.forEach((id, i) => row.appendChild(btn(`${itemIcon(id, 'key')} ${esc(itemName(id))}: <span class="ps-does">${esc(itemText(id))}</span>`, 'purple wide b-takeboss', () => act({ t: 'takeBoss', i }), { title: itemText(id), disabled: !has(L, { t: 'takeBoss', i }) }))); rightCol.appendChild(row); }
	if (rw.key && !rw.tookKey) acts.appendChild(btn(`<span>${itemIcon(rw.key, 'key')} Take the ${esc(itemName(rw.key))}</span><span class="ps-does">${esc(itemText(rw.key))}</span>`, 'purple b-takekey ps-withtext', () => act({ t: 'takeKey' }), { title: itemText(rw.key), disabled: !has(L, { t: 'takeKey' }) }));
	acts.appendChild(btn(rw.took || !(rw.cards || []).length ? 'Continue' : 'Skip', 'blue big b-done', () => act({ t: 'done' }), { disabled: !has(L, { t: 'done' }) }));
	main.appendChild(acts);
}
/** A catch (a reward's or the grass's): with a full team, which one to release. */
function doCatch(L, i) {
	const opts = (L || []).filter((a) => a.t === 'catch' && a.i === i);
	if (!opts.length) return;
	if (opts.length === 1 && opts[0].release == null) { act(opts[0]); return; }
	// (polish 11: who you would catch, and all there is to know of each one you could let go; they were three bare names)
	const p = V.pending || {}, w = ((p.reward && p.reward.catch) || p.grass || [])[i];
	modal('Your team is full', (box) => {
		if (w) box.appendChild(h('div', 'ps-catching', `${img(w.species, false, 'ps-ispr')}<span>To catch <b>${esc(SPECIES[w.species] ? SPECIES[w.species].n : w.species)}</b> <span class="muted">Lv ${w.level}</span>, release one of your team. It and its cards leave the run.</span>`));
		const list = h('div', 'ps-mlist');
		for (const a of opts) {
			const m = V.team[a.release];
			list.appendChild(btn(`${img(m.species, false, 'ps-ispr')}<span class="ps-relwho"><span>Release <b>${esc(m.name)}</b> <span class="ps-rellv">Lv ${m.level}</span></span><span class="ps-reltypes">${(m.types || []).map(typeChip).join(' ')}</span></span><span class="ps-relwhat">${hpBar(m.hp, m.maxHp)}<span>${(m.deck || []).length} cards</span>${m.item ? `<span class="ps-relitem">${itemIcon(m.item)} goes to the Bag</span>` : ''}</span>`, 'red wide ps-pickmon b-release', () => { closeModal(); act(a); }));
		}
		box.appendChild(list);
	}, { cls: 'ps-release' });
}
function pickCard(title, L, kind, done, shown = (id) => id, cls = 'b-forget') {   // a Pokemon, then one of its cards (forgetting at a Center or a Mart; S3: upgrading, where the card is shown as it will be)
	const ms = [...new Set((L || []).filter((a) => a.t === kind).map((a) => a.m))];
	const deckOf = (m) => modal(title + ': ' + V.team[m].name, (box) => {
		const grid = h('div', 'ps-offer ps-deckgrid');
		(L || []).filter((a) => a.t === kind && a.m === m).forEach((a) => grid.appendChild(cardBtn(shown(V.team[m].deck[a.k]), () => { closeAll(); done(a); }, { cls })));
		box.appendChild(grid);
	});
	// (polish 6: each Pokemon to choose from is shown, with how many cards it has; they were plain names)
	if (ms.length === 1) deckOf(ms[0]); else choose(title, ms.map((m) => ({ label: `${img(V.team[m].species, false, 'ps-ispr')}<span>${esc(V.team[m].name)}</span><span class="ps-pickn">${(V.team[m].deck || []).length} cards</span>`, fn: () => deckOf(m), cls: 'blue ps-pickmon' })));
}
function restScreen(main, v, L) {
	// (polish 10: the room was empty. Your Pokemon stand on its floor, before the counter; one that has fainted is grey)
	const inn = h('div', 'ps-restteam' + (STILL() ? ' still' : '')); inn.setAttribute('aria-hidden', 'true');
	for (const m of v.team || []) { const one = h('div', 'ps-restmon' + (m.hp <= 0 ? ' fainted' : ''), `<div class="ps-shadow"></div>${img(m.species, false, 'ps-restspr')}`); one.dataset.species = m.species; inn.appendChild(one); }
	main.appendChild(inn); stand(inn);
	main.appendChild(h('div', 'ps-head', nodeIcon('rest') + ' Pokémon Center'));
	const acts = h('div', 'ps-acts col');
	const chi = (kind, inner) => `<i class="ps-chicon k-${kind}" data-kind="${kind}" aria-hidden="true">${inner}</i>`;   // (polish 3, stage 2: each choice its icon)
	acts.appendChild(btn(chi('heal', nodeIcon('rest')) + '<span>Rest: heal every Pokémon (and revive the fainted)</span>', 'green big wide b-heal', () => act({ t: 'heal' }), { disabled: !has(L, { t: 'heal' }) }));
	acts.appendChild(btn(chi('forget', uiIcon('mist')) + '<span>Forget a card</span>', 'orange wide b-forget-open', () => pickCard('Forget a card', L, 'forget', (a) => act(a)), { disabled: !(L || []).some((a) => a.t === 'forget') }));
	// (S3: or upgrade one card instead of resting. Each card is shown as it will be, the changed words green.)
	if ((L || []).some((a) => a.t === 'upgrade')) acts.insertBefore(btn(chi('upgrade', uiIcon('spark')) + '<span>Upgrade a card (instead of resting)</span>', 'blue wide b-upgrade-open', () => pickCard('Upgrade a card', L, 'upgrade', (a) => { const m = V.team[a.m], id = m.deck[a.k], was = (CARD.get(id) || { name: id }).name; UPGRADED.push({ m: a.m, id }); if (UPGRADED.length > 20) UPGRADED.shift(); act(a); toast(`${m.name}'s ${was} became ${was}+`); }, (id) => id + '+', 'b-upgrade')), acts.children[1] || null);
	// (S6: what a key item lets you do here instead of resting)
	if (has(L, { t: 'train' })) acts.appendChild(btn(chi('train', uiIcon('sword')) + '<span>Train (instead of resting): 1 more Strength at the start of each combat</span>', 'blue wide b-train', () => act({ t: 'train' })));
	if (has(L, { t: 'dig' })) acts.appendChild(btn(chi('dig', uiIcon('eye')) + '<span>Search (instead of resting): find a key item</span>', 'blue wide b-dig', () => act({ t: 'dig' })));
	acts.appendChild(btn('Leave', 'grey wide b-leave', () => act({ t: 'leave' }), { disabled: !has(L, { t: 'leave' }) }));
	main.appendChild(acts);
}
const UPGRADED = [];   // (the last cards upgraded on this page: { m, id }; the tests read it)
function shopScreen(main, v, L) {
	const sh = (v.pending && v.pending.shop) || { stock: [] };
	main.appendChild(h('div', 'ps-head', `${nodeIcon('shop')} Poké Mart <span class="money">$${v.money}</span>`));
	// (a wide screen: the cards on one shelf, the goods on the next, or the two buttons end up behind the log. An upright phone wraps them as one shelf.)
	const row = h('div', 'ps-offer ps-shop'), goods = stage.classList.contains('portrait') ? row : h('div', 'ps-offer ps-shop ps-goods');
	sh.stock.forEach((x, i) => {
		const can = has(L, { t: 'buy', i });
		// (a tester, 2026-12-18: "when you buy Cards in the shop it doesn't tell you what Pokemon they're for". It did, in small grey
		//  letters in the card's foot, where it was missed: the foot is a bright plate now, the Pokemon's own sprite and name, then
		//  the price. In the same strip, so the shelf is no taller and the buttons stay above the log.)
		if (x.kind === 'card') {
			const m = v.team[x.m] || {};
			row.appendChild(cardBtn(x.id, () => act({ t: 'buy', i }), { disabled: !can, cls: 'b-buy' + (x.sold ? ' sold' : ''), foot: `<span class="ps-for${(m.name || '').length > 8 ? ' long' : ''}" data-for="${esc(m.name || '')}" title="For ${esc(m.name || '')}">${m.species ? img(m.species, false, 'ps-ispr') : ''}<span class="ps-forname"><i>For </i><b>${esc(m.name || '')}</b></span></span><span class="ps-ctag">${x.sold ? 'sold' : `<span class="money">$${x.price}</span>`}</span>` }));
		}
		// (P6: an item or a key item for sale is a pixel plate: its own icon large, its name, what it does, and a price tag)
		else goods.appendChild(btn(`<div class="ps-gicon">${itemIcon(x.id, x.kind === 'key' ? 'key' : 'bag')}</div><div class="ps-iname">${esc(itemName(x.id))}</div><div class="ps-gkind">${x.kind === 'key' ? 'Key item' : 'Held item'}</div><div class="ps-itext">${esc(itemText(x.id))}</div><div class="ps-gtag">${x.sold ? 'sold' : `<span class="money">$${x.price}</span>`}</div>`, 'ps-itembtn k-' + (x.kind === 'key' ? 'key purple' : 'held orange') + ' b-buy' + (x.sold ? ' sold' : ''), () => act({ t: 'buy', i }), { disabled: !can }));
	});
	if (row.children.length) main.appendChild(row);
	if (goods !== row && goods.children.length) main.appendChild(goods);
	const acts = h('div', 'ps-acts');
	acts.appendChild(btn(`Forget a card ($${sh.removePrice != null ? sh.removePrice : 75})`, 'orange b-remove-open', () => pickCard('Forget a card', L, 'remove', (a) => act(a)), { disabled: !(L || []).some((a) => a.t === 'remove') }));
	acts.appendChild(btn('Leave', 'grey big b-leave', () => act({ t: 'leave' }), { disabled: !has(L, { t: 'leave' }) }));
	main.appendChild(acts);
}
// ------------------------------------------------------------------ polish 2, stage 6: EVENTS
/** What a choice gives, as an icon: the key item or the item itself, a card (its type's colour), money, a heal, levels, a fight, a hurt. */
function choiceIcon(o) {
	const wrap = (kind, inner) => `<i class="ps-chicon k-${kind}" data-kind="${kind}" aria-hidden="true">${inner}</i>`;
	if (o.do === 'key' && o.key) return wrap('key', itemIcon(o.key, 'key'));
	if (o.do === 'items' && o.items && o.items.length) return wrap('item', itemIcon(o.items[0]) + (o.items.length > 1 ? '<b>x' + o.items.length + '</b>' : ''));
	if (o.do === 'learn' && o.card && CARD.get(o.card)) return wrap('card', `<u style="background:${TYPE_COL[CARD.get(o.card).type] || '#aaa'}"></u>`);
	if (o.do === 'money') return wrap('money', '<b>$</b>');
	if (o.do === 'heal') return wrap('heal', nodeIcon('rest'));
	if (o.do === 'levels') return wrap('levels', '<b>Lv+</b>');
	if (o.do === 'fight') return wrap('fight', nodeIcon('fight'));
	if (o.do === 'hurt') return wrap('hurt', '<b>-HP</b>');
	return '';
}
/** AFTER A CHOICE, A SHORT SCENE, not a jump to the map: the choice taken stays lit, something happens at the prop, one line
 *  says what happened, and what was gained flies to where it goes (a card or levels to the Pokemon, a key item to the bar, an item
 *  to the Bag, money to the purse). Then the next screen. Any press skips it. The run itself has already moved on. */
/** One line for what a choice did, in the game's own names. */
function eventLine(o) {
	const T = (V && V.team) || [], nm = (m) => (T[m] ? T[m].name : 'Your Pokémon'), lead = (T.find((m) => m.hp > 0) || T[0] || { name: 'Your Pokémon' }).name;
	if (o.do === 'learn' && CARD.get(o.card)) return nm(o.m) + ' learned ' + CARD.get(o.card).name + '.';
	if (o.do === 'levels') return nm(o.m) + ' gained ' + o.n + (o.n > 1 ? ' levels.' : ' level.');
	if (o.do === 'items') return 'You got ' + (o.items || []).map((id) => 'a ' + itemName(id)).join(' and ') + '.' + (o.hurt ? ' ' + lead + ' lost ' + o.hurt + ' HP.' : '');
	if (o.do === 'heal') return 'Your Pokémon rest: each heals ' + Math.round((o.pct || 0) * 100) + '%.';
	if (o.do === 'hurt') return lead + ' lost ' + o.n + ' HP.';
	if (o.do === 'money') return 'You got $' + o.n + '.';
	if (o.do === 'key' && KEY.get(o.key)) return 'You got the ' + KEY.get(o.key).name + '.';
	return '';
}
let EVSCENE = null;
const EVSCENES = [];   // (the last ones: { event, do, i, line, flew: [{ what, to }], prop }; the tests read it)
const EVSCENE_MS = 1700;
function showEventScene(opt, i, lines, event) {
	const done = { event, do: opt.do, i, line: '', flew: [], prop: false };
	EVSCENES.push(done); if (EVSCENES.length > 20) EVSCENES.shift();
	stage.classList.add('ps-evdone');
	for (const b of stage.querySelectorAll('.b-choose')) { b.disabled = true; if (b.dataset.i === String(i)) b.classList.add('chosen'); }
	// (one line says what happened: what the run's log gained, the last of it)
	void lines; done.line = eventLine(opt);
	if (done.line) { const el = h('div', 'ps-evline', esc(done.line)); el.setAttribute('role', 'status'); (stage.querySelector('.ps-acts') || stage).insertAdjacentElement('afterend', el); }
	// (something happens at the prop: where the place layer drew it)
	const cv = PLACE.canvas, pr = PLACE.place && PLACE.place.prop, st = stage.getBoundingClientRect();
	let from = { x: st.left + st.width / 2, y: st.top + st.height * 0.45 };
	if (cv && cv.isConnected && pr && cv.width) {
		const r = cv.getBoundingClientRect(); from = { x: r.left + (pr.x / cv.width) * r.width, y: r.top + (pr.y / cv.height) * r.height };
		const fx = h('div', 'ps-evfx f-' + (opt.do === 'heal' ? 'steam' : opt.do === 'hurt' ? 'rustle' : 'take'), '<i></i><i></i><i></i><i></i>'); fx.setAttribute('aria-hidden', 'true');
		fx.style.left = from.x + 'px'; fx.style.top = from.y + 'px'; document.body.appendChild(fx); setTimeout(() => fx.remove(), 1200); done.prop = true;
	}
	// (what was gained flies to where it goes)
	const tm = (m) => stage.querySelectorAll('.ps-team .ps-tm')[m] || stage.querySelector('.ps-tm');
	const gains = [];
	if (opt.do === 'key' && opt.key && KEY.get(opt.key)) gains.push({ what: KEY.get(opt.key).name, to: 'relics', el: stage.querySelector('.ps-relics') || stage.querySelector('.ps-purse') });
	if (opt.do === 'items') for (const id of opt.items || []) gains.push({ what: itemName(id), to: 'bag', el: stage.querySelector('.b-bag') || stage.querySelector('.ps-purse') });
	if (opt.do === 'money') gains.push({ what: '+$' + opt.n, to: 'purse', el: stage.querySelector('.ps-purse .money') });
	if (opt.do === 'learn' && CARD.get(opt.card)) gains.push({ what: CARD.get(opt.card).name, to: 'team:' + opt.m, el: tm(opt.m) });
	if (opt.do === 'levels') gains.push({ what: '+' + opt.n + (opt.n > 1 ? ' levels' : ' level'), to: 'team:' + opt.m, el: tm(opt.m) });
	if (opt.do === 'heal') stage.querySelectorAll('.ps-team .ps-tm').forEach((el, m) => gains.push({ what: '+HP', to: 'team:' + m, el }));
	if (opt.hurt || opt.do === 'hurt') gains.push({ what: '-' + (opt.hurt || opt.n) + ' HP', to: 'team:0', el: tm(0), warn: true });
	const still = STILL() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
	gains.forEach((g, n) => {
		done.flew.push({ what: g.what, to: g.to });
		if (still || !g.el || !document.body.animate) return;
		const r = g.el.getBoundingClientRect(), p1 = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
		const el = h('div', 'ps-flycard how-gain' + (g.warn ? ' warn' : ''), esc(g.what)); el.setAttribute('aria-hidden', 'true');
		el.style.left = from.x + 'px'; el.style.top = from.y + 'px'; document.body.appendChild(el);
		const an = el.animate([{ transform: 'translate(0, 0) scale(1)', opacity: 0 }, { transform: 'translate(0, -26px) scale(1.15)', opacity: 1, offset: 0.3 }, { transform: `translate(${p1.x - from.x}px, ${p1.y - from.y}px) scale(.6)`, opacity: 1 }], { duration: 800, delay: 150 + n * 130, easing: 'steps(14)', fill: 'both' });
		const gone = () => el.remove(); an.onfinish = () => { g.el.classList.add('fx-got'); setTimeout(() => g.el.classList.remove('fx-got'), 400); gone(); }; an.oncancel = gone; setTimeout(gone, 2200);
	});
	EVSCENE = setTimeout(() => { EVSCENE = null; stage.classList.remove('ps-evdone'); closeThenDraw(); }, still ? 900 : EVSCENE_MS);
}
function endEventScene(drawNow) { if (!EVSCENE) return false; clearTimeout(EVSCENE); EVSCENE = null; stage.classList.remove('ps-evdone'); for (const o of document.querySelectorAll('.ps-evfx, .ps-flycard.how-gain')) o.remove(); if (drawNow) draw(); return true; }
addEventListener('pointerdown', () => { endEventScene(true); }, true);
addEventListener('keydown', (e) => { if (!e.repeat) endEventScene(true); }, true);
function eventScreen(main, v, L) {
	const P = v.pending || {};
	// (POLISH 3, STAGE 5: an event was mostly empty sky: your lead Pokemon stands on the road, facing what it has come upon)
	const lead = (v.team || []).find((m) => m.hp > 0) || (v.team || [])[0];
	if (lead) { const st = h('div', 'ps-evmon' + (STILL() ? ' still' : ''), `<div class="ps-shadow"></div>${img(lead.species, true, 'ps-evspr')}`); st.dataset.species = lead.species; st.setAttribute('aria-hidden', 'true'); main.appendChild(st); stand(st); }
	main.appendChild(h('div', 'ps-head', nodeIcon('event') + ' ' + esc(P.text || '')));
	const acts = h('div', 'ps-acts col');
	(P.options || []).forEach((o, i) => { const b = btn(choiceIcon(o) + '<span>' + esc(o.label) + '</span>', (o.do === 'leave' ? 'grey' : 'blue') + ' wide b-choose', () => act({ t: 'choose', i }), { disabled: !has(L, { t: 'choose', i }) }); b.dataset.i = String(i); b.dataset.do = o.do || ''; acts.appendChild(b); });   // (polish 2, stage 6: what it gives is drawn beside its words)
	main.appendChild(acts);
}
function grassScreen(main, v, L) {
	const place = stopOf(v).place;
	main.appendChild(h('div', 'ps-head', `${nodeIcon('grass')} ${place ? esc(place) + ': tall grass' : 'Tall grass'}`));
	main.appendChild(h('div', 'ps-sub', 'You may catch one of them.'));
	const row = h('div', 'ps-starters');
	((v.pending && v.pending.grass) || []).forEach((w, i) => {
		const sp = SPECIES[w.species] || { n: w.species, t: [] };
		const col = h('div', 'ps-starter');
		col.innerHTML = `<div class="ps-wild${hovers(w.species) ? ' hover' : ''}" data-species="${esc(w.species)}"><div class="ps-shadow"></div>${img(w.species, false, 'ps-bigspr')}<i class="ps-tuft" aria-hidden="true"></i></div><div class="ps-sname">${esc(sp.n)} <span class="muted">Lv ${w.level}</span></div><div>${sp.t.map(typeChip).join(' ')}</div>`;
		col.querySelector('.ps-tuft').style.backgroundImage = `url(${PLACE.tuftURL(stopOf(v).land)})`;   // (P3: it stands IN the grass)
		col.appendChild(btn('Catch ' + esc(sp.n), 'green wide b-catch', () => doCatch(L, i), { disabled: !(L || []).some((a) => a.t === 'catch' && a.i === i) }));
		// (polish 11: what it would bring, before it is caught: a caught Pokemon's cards follow from its kind and level alone)
		col.appendChild(btn('Its cards', 'grey wide b-itscards', () => modal(`${sp.n}'s cards`, (box) => { const grid = h('div', 'ps-offer ps-deckgrid'), n = new Map(); for (const id of starterDeck(w.species, w.level)) n.set(id, (n.get(id) || 0) + 1); for (const [id, k] of n) { const one = h('div', 'ps-onecard'); one.appendChild(cardEl(id, {})); if (k > 1) one.appendChild(h('b', 'ps-fcount', '×' + k)); holdToZoom(one, id); grid.appendChild(one); } box.appendChild(grid); }, { cls: 'ps-itscards' }), { title: 'The cards it would bring' }));
		row.appendChild(col);
	});
	main.appendChild(row); stand(row);
	main.appendChild(btn('Leave', 'grey big b-leave', () => act({ t: 'leave' }), { disabled: !has(L, { t: 'leave' }) }));
}
// ------------------------------------------------------------------ polish 2, stage 7: THE END OF A RUN
let playedAt = { rec: null, at: 0 };   // (when this run's last action was taken: the clock is kept out of the record)
let RUNSTATS = null;   // (the numbers last shown: { key, s }; the tests read it)
const FIGHT_NAME = { fight: 'a wild fight', elite: 'an Ace Trainer', gym: 'a Gym Leader', e4: 'the Elite Four', champion: 'the Champion', story: 'a story fight' };
/** HOW THE RUN WENT: the numbers (counted by playing the record again, so nothing is kept in the run and an old run has
 *  them too), what beat you, each Pokemon's deck by a press, the key items, and the road taken. */
function howItWent(main, v, rc) {
	const key = rc.seed + '|' + (rc.campaign || '') + '|' + rc.acts.length;
	const box = h('div', 'ps-went'); box.dataset.key = key; main.appendChild(box);
	const fill = (s) => {
		if (!s || !box.isConnected) return;
		const N = (label, value, sub = '') => `<div class="ps-num" data-num="${label}"><b>${esc(String(value))}</b><span>${esc(label)}</span>${sub ? '<em>' + esc(sub) + '</em>' : ''}</div>`;
		let html = '';
		if (s.beat) html += `<div class="ps-beat">${s.beat.by ? 'Beaten by <b>' + esc(s.beat.by) + '</b>' + (s.beat.card ? ' with <b>' + esc(s.beat.card) + '</b>' : '') : 'Your last Pokémon fainted'}${s.beat.turn ? ', on turn ' + s.beat.turn : ''}${FIGHT_NAME[s.beat.fight] ? ' of ' + FIGHT_NAME[s.beat.fight] : ''}.</div>`;
		html += '<div class="ps-nums">' + N('Fights won', s.wins, 'of ' + s.fights) + N('Turns', s.turns) + N('Cards played', s.cards)
			+ (s.most ? N('Played most', s.most.name, s.most.n + ' times') : '') + (s.dealt ? N('Hardest hit dealt', s.dealt.n, s.dealt.card + ' on ' + s.dealt.to) : '')
			+ (s.taken ? N('Hardest hit taken', s.taken.n, (s.taken.card ? s.taken.card + ' by ' : 'by ') + s.taken.by + ', on ' + s.taken.who) : '') + (rc.ms > 0 ? N('Time', timeWords(rc.ms)) : '') + '</div>';
		// (the road taken: the stops of each map, in the order they were entered)
		const maps = []; for (const st of s.road) { (maps[st.act] = maps[st.act] || []).push(st.type); }
		html += '<div class="ps-roads">' + maps.map((m, i) => (m ? `<div class="ps-road1" data-map="${i}"><span>Map ${i + 1}</span>${m.map((t) => nodeIcon(t === 'story' ? 'fight' : t)).join('<i></i>')}</div>` : '')).join('') + '</div>';
		if (s.relics.length) html += '<div class="ps-wentkeys">' + s.relics.map((id) => `<span class="ps-relic key${KEY.get(id) && KEY.get(id).tier ? ' t-' + KEY.get(id).tier : ''}" data-key="${esc(id)}" title="${esc(itemName(id) + ': ' + itemText(id))}">${itemIcon(id, 'key')}</span>`).join('') + '</div>';
		// (the end screen must fit the screen: it shows one line and a button; the button opens all of it)
		const full = h('div', 'ps-went ps-wentfull', html);
		const decks = h('div', 'ps-wentdecks');
		s.team.forEach((m, i) => decks.appendChild(btn(esc(m.name) + ' Lv ' + m.level + ': ' + m.deck.length + ' cards', 'grey b-wentdeck', () => modal(m.name + '\'s deck', (mb) => { const g = h('div', 'ps-pick ps-wentdeck'); for (const id of m.deck.slice().sort((a, b) => (CARD.get(a) || { name: a }).name.localeCompare((CARD.get(b) || { name: b }).name))) g.appendChild(cardEl(id, {})); mb.appendChild(g); }, { cls: 'ps-wentmodal' }), { title: 'See its deck' })).dataset.m = String(i));
		full.appendChild(decks);
		// (a run that was lost says what beat it, in one line; a run that was won has its story there already. The button stands with the others.)
		box.innerHTML = s.beat ? `<span class="ps-wentline">${s.beat.by ? 'Beaten by <b>' + esc(s.beat.by) + '</b>' + (s.beat.card ? ' with <b>' + esc(s.beat.card) + '</b>' : '') : 'Your last Pokémon fainted'}${s.beat.turn ? ', on turn ' + s.beat.turn : ''}${FIGHT_NAME[s.beat.fight] ? ' of ' + FIGHT_NAME[s.beat.fight] : ''}.</span>` : '';
		box.hidden = !s.beat;
		const row = main.querySelector('.ps-acts:last-of-type') || main;
		for (const o of row.querySelectorAll('.b-went')) o.remove();
		row.insertBefore(btn('How it went', 'grey b-went', () => modal('How it went', (mb) => mb.appendChild(full), { cls: 'ps-wentall' })), row.firstChild);
		if (pad) pad.refresh(true);
	};
	box.hidden = true;
	if (RUNSTATS && RUNSTATS.key === key) { const kept = RUNSTATS.s; setTimeout(() => fill(kept), 0); return; }   // (once the screen's buttons are there)
	box.hidden = true;
	setTimeout(() => { let s = null; try { s = runStats(rc.seed, rc.campaign || '', rc.acts); } catch (e) { s = null; } RUNSTATS = { key, s }; if (s) fill(s); else if (box.isConnected) box.remove(); }, 0);
}
function overScreen(main, v) {
	const won = v.phase === 'won';
	main.appendChild(h('div', 'ps-head ' + (won ? 'ps-good' : 'ps-bad'), won ? `${nodeIcon('champion')} You are the Champion of ${esc(v.region.name)}!` : 'Your team fainted. The run is over.'));
	if (won) main.insertAdjacentHTML('beforeend', storyHTML(v));
	// (P5: the team lined up at the size it fought at, each on a platform in its type's colours; lost, the line is grey)
	const line = h('div', 'ps-lineup' + (won ? '' : ' fainted'));
	(v.team || []).forEach((m) => { const one = h('div', 'ps-lmon', standHTML(m.species, m.types) + `<div class="ps-sname">${esc(m.name)} <span class="muted">Lv ${m.level}</span></div>`); line.appendChild(one); });
	main.appendChild(line);
	// (the badges set in a row: the ones won, then a place for each one not won)
	const gyms = (v.region && v.region.gyms) || [], got = Math.min(v.badges || 0, gyms.length);
	if (gyms.length) main.appendChild(h('div', 'ps-badgerow', gyms.map((g, i) => `<span class="ps-bslot${i < got ? ' got' : ' unearned'}" title="${esc((v.region.towns[i] || '') + ' Gym' + (i < got ? '' : ': not won'))}">${badgeHTML(v, i, g.type)}</span>`).join('')));
	const far = v.act + 1 >= (v.acts || 4) ? 'Reached the Pokémon League' : `Reached map ${v.act + 1} of ${(v.acts || 4) - 1}, the road to ${esc((v.region.towns || [])[v.act] || '')}`;
	main.appendChild(h('div', 'ps-sub ps-far', won ? `${badgesWord(v.badges)} · ${(v.team || []).map((m) => esc(m.name) + ' Lv ' + m.level).join(', ')}` : `${far} · ${badgesWord(v.badges)}`));
	if (rec && rec.acts) howItWent(main, v, rec);   // (polish 2, stage 7: how the run went)
	const p = h('div', 'ps-pay'); main.appendChild(p);
	main.appendChild(h('div', 'ps-sub', `★ <span class="ps-wallet">${Stars.stars()}</span> in your star wallet`));
	const acts = h('div', 'ps-acts');
	if (MODE === 'normal' && rec) {
		const rp = SV.replayParam(rec.seed, rec.campaign, rec.acts);
		acts.appendChild(btn('Watch replay', 'green b-watch-replay', () => { location.href = '/pokespire/?replay=' + rp; }));
		acts.appendChild(btn('New run', 'blue big b-newrun', () => { const c = rec.campaign || ''; toMenu(); newRun(c); }));
		if (Rec.SEED_RE.test(String(rec.seed))) acts.appendChild(btn('The same seed again', 'orange b-sameseed', () => { const c = rec.campaign || '', sd = String(rec.seed); toMenu(); newRun(c, sd); }, { title: 'A practice run with the same roads and the same fights. It pays no stars.' }));
		acts.appendChild(btn('Main menu', 'blue b-menu', () => toMenu()));
	}
	if (MODE === 'spectate' && specMeta.replay) acts.appendChild(btn('Watch the full run', 'green b-spec-replay', () => { location.href = '/pokespire/?replay=' + specMeta.replay; }));
	main.appendChild(acts);
	showPay();
}

// ---- the bag (held items)
/** YOUR TEAM'S DECKS (a tester, 2026-12-28: "Is there any way to look at my team's decks in the overworld map?" There was not, only
 *  a count under the mouse). One Pokemon at a time, with a tab for each (Q / E too): its ability, what it holds and every card, the
 *  same ones together. Pressing a card shows it large with what its words mean. Looking changes nothing, so a watcher can look too. */
function decksModal(v, first = 0) {
	const team = v.team || []; if (!team.length) return;
	const layer = modal('Your team\'s decks', (box) => {
		const tabs = h('div', 'ps-decktabs'), body = h('div', 'ps-deckbody');
		const show = (i) => {
			const m = team[i], ab = ABILITY.get(m.ability), n = new Map();
			body.dataset.m = String(i); body.scrollTop = 0;
			[...tabs.children].forEach((b, k) => { b.classList.toggle('green', k === i); b.classList.toggle('grey', k !== i); b.setAttribute('aria-pressed', String(k === i)); });
			for (const id of m.deck) n.set(id, (n.get(id) || 0) + 1);
			const at = (id) => CARD.get(id) || { name: id, cost: 0, kind: '' }, kinds = ['attack', 'skill', 'power'], rank = (c) => (kinds.indexOf(c.kind) + 1) || 9;
			const ids = [...n.keys()].sort((a, b) => rank(at(a)) - rank(at(b)) || (+at(a).cost || 0) - (+at(b).cost || 0) || at(a).name.localeCompare(at(b).name));
			body.innerHTML = `<div class="ps-deckabout"><div><b>${esc(m.name)}</b> <span class="muted">Lv ${m.level}</span> ${(m.types || []).map(typeChip).join(' ')} <span class="ps-deckn">${m.deck.length} cards</span></div>${ab ? `<div><b>${esc(ab.name)}</b> <span class="muted">${esc(ab.text || '')}</span></div>` : ''}${m.item ? `<div>${itemIcon(m.item)} <b>${esc(itemName(m.item))}</b> <span class="muted">${esc(itemText(m.item))}</span></div>` : ''}</div>`;
			const grid = h('div', 'ps-offer ps-deckgrid');
			for (const id of ids) { const one = h('div', 'ps-onecard'); one.dataset.id = id; one.appendChild(cardBtn(id, () => oneCard(id), { cls: 'b-deckcard' })); if (n.get(id) > 1) one.appendChild(h('b', 'ps-fcount', '×' + n.get(id))); grid.appendChild(one); }
			body.appendChild(grid);
			if (pad) pad.refresh(false);
		};
		team.forEach((m, i) => tabs.appendChild(btn(`${img(m.species, false, 'ps-ispr')}<span>${esc(m.name)}</span>`, 'grey b-decktab', () => show(i))));
		box.appendChild(tabs); box.appendChild(body);
		show(Math.max(0, Math.min(team.length - 1, first)));
	}, { cls: 'ps-decks' });
	layer.turn = (d) => { const t = [...layer.querySelectorAll('.b-decktab')], i = +layer.querySelector('.ps-deckbody').dataset.m; if (t.length > 1) t[(i + d + t.length) % t.length].click(); };
}
/** One card, large, with what its words mean. */
function oneCard(id) {
	modal('', (box) => {
		const row = h('div', 'ps-onelarge'); row.appendChild(cardEl(id, {}));
		const tips = tipsOfCard(CARD.get(id) || {});
		if (tips.length) { const list = h('div', 'ps-zoomtips'); for (const w of tips) list.appendChild(h('div', 'ps-zoomtip', `<b>${esc(w.name)}</b> ${esc(w.text)}`)); row.appendChild(list); }
		box.appendChild(row);
	}, { cls: 'ps-cardbox' });
}
function bagModal(v, L) {
	modal('Bag', (box) => {
		// (polish 6: an empty Bag says what goes in it, beside its own icon; it was one small grey line)
		if (!(v.bag || []).length) box.appendChild(h('div', 'ps-mrow ps-emptybag', `${uiIcon('bag')}<span>The Bag is empty. A held item you find or buy goes here, to give to one of your Pokémon.</span>`));
		(v.bag || []).forEach((id, b) => {
			// (polish 11: its icon large, its words in a column of their own, and who may have it in a row under them)
			const row = h('div', 'ps-mrow ps-itemrow', `${itemIcon(id)}<span class="ps-itemwords"><b>${esc(itemName(id))}</b><span class="muted">${esc(itemText(id))}</span></span>`), give = h('div', 'ps-itemgive');
			v.team.forEach((m, mi) => { if (has(L, { t: 'equip', b, m: mi })) give.appendChild(btn(`${img(m.species, false, 'ps-ispr')}<span>Give to ${esc(m.name)}</span>`, 'green b-equip', () => { closeModal(); act({ t: 'equip', b, m: mi }); })); });
			if (give.children.length) row.appendChild(give);
			box.appendChild(row);
		});
		if ((v.bag || []).length && v.team.some((m, mi) => m.item && has(L, { t: 'unequip', m: mi }))) box.appendChild(h('div', 'ps-whead', 'Held now'));
		v.team.forEach((m, mi) => { if (m.item && has(L, { t: 'unequip', m: mi })) { const row = h('div', 'ps-mrow ps-itemrow held', `${img(m.species, false, 'ps-ispr')}<span class="ps-itemwords"><span>${esc(m.name)} holds the <b>${esc(itemName(m.item))}</b> ${itemIcon(m.item)}</span><span class="muted">${esc(itemText(m.item))}</span></span>`); row.appendChild(btn('Take it back', 'grey b-unequip', () => { closeModal(); act({ t: 'unequip', m: mi }); })); box.appendChild(row); } });
	}, { cls: 'ps-bagbox' });
}

// ------------------------------------------------------------------ spectating (?spectate=u)
let spec = null;
function startSpectating() {
	render(null, null);
	if (!net) { specStatus = 'offline'; banner(); return; }
	const go = () => {
		spec = net.startSpectate(SPECTATE, {
			onSnapshot: (snap, meta) => { specMeta = { ...specMeta, ...(meta || {}) }; if (!snap || snap.game !== 'pokespire' || !snap.v) return; V = snap.v; render(V, null); },
			onStatus: (st, info) => { specStatus = st; if (info) specMeta = { ...specMeta, ...info }; banner(); if (st === 'over') setTimeout(() => { if (spec) spec.stop(); go(); }, 5000); },
		});
	};
	go();
	if (net.isLoggedIn()) net.mountChat(null, { runner: SPECTATE, spectator: true });
}

// ------------------------------------------------------------------ replays (?replay=)
const RP = { k: 0, total: 0, playing: false, timer: null, speed: 1 };
function replayTo(k) {
	k = Math.max(0, Math.min(RP.total, k));
	const out = Rec.replay(REPLAY.seed, REPLAY.campaign, REPLAY.acts, k);
	R = out.R; RP.k = out.n;
	V = Run.viewRun(R);
	closeAll();
	render(V, null);
}
function replayBar() {
	const bar = h('div', 'ps-replay-bar');
	const tick = () => { if (!RP.playing) return; if (RP.k >= RP.total) { RP.playing = false; render(V, null); return; } replayTo(RP.k + 1); RP.timer = setTimeout(tick, 600 / RP.speed); };
	bar.appendChild(btn('⏮', 'grey b-rp-start', () => replayTo(0)));
	bar.appendChild(btn('◀', 'grey b-rp-back', () => replayTo(RP.k - 1)));
	bar.appendChild(btn(RP.playing ? '⏸ Pause' : '▶ Play', 'green b-rp-play', () => { RP.playing = !RP.playing; clearTimeout(RP.timer); if (RP.playing) tick(); else render(V, null); }));
	bar.appendChild(btn('▶|', 'grey b-rp-step', () => replayTo(RP.k + 1)));
	bar.appendChild(btn('×' + RP.speed, 'orange b-rp-speed', () => { RP.speed = RP.speed >= 8 ? 1 : RP.speed * 2; render(V, null); }));
	// CLIPS (owner, 2026-11-19): a link to this moment (&t=<action>); it opens paused there
	bar.appendChild(btn(uiIcon('link') + ' Moment', 'grey b-rp-clip', async () => { await copyClip(RP.k); toast('Link to this moment copied'); }));
	bar.appendChild(h('div', 'ps-rp-lbl', `Replay · move ${RP.k}/${RP.total}`));
	return bar;
}
function startReplay() {
	const full = Rec.replay(REPLAY.seed, REPLAY.campaign, REPLAY.acts);
	if (!full) { stage.appendChild(h('div', 'ps-wait', 'That replay does not play.')); return; }
	RP.total = full.n;
	replayTo(clipStart(RP.total) || 0);
	window.__pokespire.replayTo = (k) => replayTo(k);
	window.__pokespire.replayTotal = RP.total;
	window.__pokespire.replayAt = () => RP.k;
}

// ------------------------------------------------------------------ keyboard + controller: a focus ring over the buttons
function makePad() {
	const ret = h('div', 'pad-reticle'); ret.style.display = 'none'; ret.style.position = 'fixed';
	document.body.appendChild(ret);
	const hints = h('div'); hints.id = 'pad-hints'; hints.style.display = 'none'; document.body.appendChild(hints);
	let focus = null, ringOn = false, kind = 'generic', src = 'pad';
	const shown = (e) => { const r = e.getBoundingClientRect(); if (r.width < 4 || r.height < 4) return false; const cs = getComputedStyle(e); return cs.visibility !== 'hidden' && cs.display !== 'none' && !e.disabled; };
	const stops = () => { const m = topModal(); return [...(m || stage).querySelectorAll('.btn, a')].filter((e) => (m || !e.closest('.modal-layer')) && shown(e)); };
	const center = (e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
	const home = (list) => list.find((e) => e.matches('.b-continue, .b-pick, .ps-node.can, .b-hand, .b-take, .b-heal, .b-buy, .b-choose, .b-catch, .b-done, .b-rp-play, .b-menu, .b-new')) || list[0];
	function setFocus(e) { focus = e || null; if (MAPFOCUS) { try { MAPFOCUS(e); } catch (err) { /* the map has gone */ } } if (e && e.closest && e.closest('.ps-mapscroll') && e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); draw(); }   // (a stop of the map that is off the screen is brought onto it)
	addEventListener('scroll', () => draw(), true);   // (the ring stays on what it marks while the map scrolls)
	function draw() {
		if (!ringOn || !focus || !focus.isConnected) { ret.style.display = 'none'; return; }
		const r = focus.getBoundingClientRect();
		Object.assign(ret.style, { display: '', left: (r.left - 6) + 'px', top: (r.top - 6) + 'px', width: (r.width + 12) + 'px', height: (r.height + 12) + 'px' });
	}
	function ensure(reset) { const list = stops(); if (reset || !focus || !list.includes(focus)) setFocus(home(list)); else draw(); }
	function move(dir) {
		ringOn = true;
		const list = stops();
		if (!focus || !list.includes(focus)) { setFocus(home(list)); return; }
		const a = center(focus);
		// (polish 4: a stop in the direction pressed, within a cone around it, before one that is only a little that way and far to the
		//  side: Up on a card of the fanned hand went to its neighbour, a few pixels higher, and Right came back, so the ring never left
		//  the hand. Where nothing is in the cone, the nearest that way at all, as before.)
		let best = null, bd = Infinity, wide = null, wd = Infinity;
		for (const e of list) {
			if (e === focus) continue;
			const b = center(e), dx = b.x - a.x, dy = b.y - a.y;
			const main = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy;
			const side = dir === 'left' || dir === 'right' ? Math.abs(dy) : Math.abs(dx);
			if (main <= 4) continue;
			const d = main + side * 2;
			if (main >= side * 0.4) { if (d < bd) { bd = d; best = e; } } else if (d < wd) { wd = d; wide = e; }
		}
		best = best || wide;
		if (best) { setFocus(best); sfx.hover(); }
	}
	const seen = () => ringOn && focus && focus.isConnected && stops().includes(focus);
	function confirm() { if (!seen()) { ringOn = true; ensure(true); return; } const f = focus; f.click(); requestAnimationFrame(() => ensure()); }
	function cancel() { if (topModal()) { closeModal(); sfx.back(); } }
	function cycle(d) {   // Q / E: whose hand is shown in a fight; whose deck, in the decks
		if (topModal()) { if (topModal().turn) { topModal().turn(d); ensure(true); } return; }
		if (!V || V.phase !== 'combat' || MODE !== 'normal') return;
		const mine = V.combat.units.filter((u) => u.side === 'you' && !u.fainted && !u.gone);
		if (mine.length < 2) return;
		const i = mine.findIndex((u) => u.uid === UI.sel);
		UI.sel = mine[(i + d + mine.length) % mine.length].uid;
		render(V, legalNow());
		ensure(true);
	}
	function context() { if (!topModal() && V && V.phase !== 'combat') { const b = stage.querySelector('.b-decks'); if (b) b.click(); } else if (!topModal() && V && V.phase === 'combat') { const b = stage.querySelector('.b-end'); if (b && !b.disabled) b.click(); } }
	function secondary() { if (!topModal()) { const b = stage.querySelector('.b-bag'); if (b) b.click(); } }
	function options() { openOptions(); }
	const lbl = (a) => (src === 'key' ? keyLabel(a) : buttonLabel(a, kind));
	const showHints = () => {
		hints.style.display = '';
		const k = (a) => `<span class="pk">${esc(lbl(a))}</span>`;
		const fight = V && V.phase === 'combat' && !topModal();
		hints.innerHTML = `${k('confirm')}Select<span class="sep"></span>${k('cancel')}Back<span class="sep"></span>` + (fight ? `${k('prev')}${k('next')}Hand<span class="sep"></span>${k('context')}End turn<span class="sep"></span>` : topModal() && topModal().turn ? `${k('prev')}${k('next')}Pokémon<span class="sep"></span>` : `${k('secondary')}Bag<span class="sep"></span>` + (stage.querySelector('.b-decks') && !topModal() ? `${k('context')}Decks<span class="sep"></span>` : '')) + `${k('menu')}Options`;
	};
	let startAlone = false, inp = null;
	const onAction = (a, info) => {
		src = info.source === 'key' ? 'key' : 'pad';
		if (endOutro(true) || endSteps(true)) return true;   // (a controller's button skips the fight's last moment and the enemies' turn, and does nothing else)
		if (['up', 'down', 'left', 'right'].includes(a)) { move(a); showHints(); return true; }
		if (a === 'confirm') confirm();
		else if (a === 'cancel') cancel();
		else if (a === 'prev') cycle(-1);
		else if (a === 'next') cycle(1);
		else if (a === 'context') context();
		else if (a === 'secondary') secondary();
		else if (a === 'menu') { if (src === 'pad') { startAlone = !(inp && inp.held('select')); return true; } if (seen()) confirm(); else options(); }
		else if (a === 'select') { startAlone = false; if (src === 'key' && !topModal()) { explain(); showHints(); } return true; }   // (Backspace: what the words on the screen mean)
		else return false;
		showHints();
		return true;
	};
	const onRelease = (a, info) => { if (a !== 'menu' || info.source !== 'pad') return; const go = startAlone && !info.forced; startAlone = false; if (go) { options(); showHints(); } };
	try { inp = window.__pokespireInput = startInput({ onAction, onRelease, pad: true, padOptions: { onConnect: (i) => { kind = (i && i.kind) || 'generic'; } } }); } catch (e) { /* no input support */ }
	addEventListener('keydown', (ev) => { if (ev.ctrlKey || ev.metaKey || ev.altKey || isTyping(ev.target && ev.target.tagName ? ev.target : undefined)) return; if (ev.key === 'Escape') cancel(); });
	addEventListener('pointerdown', () => { ringOn = false; draw(); hints.style.display = 'none'; }, true);
	let lastPhase = null;
	return { refresh(reset) { const ph = (V && V.phase) || 'menu'; if (ph !== lastPhase) { lastPhase = ph; reset = true; } if (ringOn) requestAnimationFrame(() => ensure(reset)); }, draw, get focus() { return focus; }, get ringOn() { return ringOn; } };
}

// ------------------------------------------------------------------ boot
window.__pokespire = {
	ready: false, mode: MODE,
	view: () => V, run: () => R, record: () => (rec ? { ...rec } : null),
	refresh: () => { V = R ? Run.viewRun(R) : null; render(V, legalNow()); },   // (a test that set its own run somewhere shows it)
	ask: (title, labels, cls = 'b-target') => choose(title, (labels || []).map((label) => ({ label: esc(label), fn: () => {}, cls }))), replayLink: () => (rec ? '/pokespire/?replay=' + SV.replayParam(rec.seed, rec.campaign, rec.acts) : null),
	legal: () => legalNow(), act: (a) => act(a, true), press: (a) => act(a),   // (act: a test's step, drawn at once. press: as a player's press, with the transitions.)
	// (tests: draw a view as a spectator's screen would, without touching the run; redraw() puts the real one back)
	draw: (v) => render(v, null), redraw: () => render(V, legalNow()), heard: () => HEARD.slice(), fx: () => FX.stats(), scene: () => SCENE.stats(), backdrop: () => BACKDROP.stats(), place: () => PLACE.stats(),
	// (M0: the stage renderer. stageReady resolves when the fight's scene has gone over to the chip, or could not.)
	stageReady: () => STAGE_READY, stageUp: (o) => SCENE.upgrade(o || {}), stageDown: (why) => SCENE.downgrade(why || 'a test asked'), stageDiff: (by) => SCENE.diffWithClassic(by),
	scenePixels: () => SCENE.pixels(),
	// (M1: depth. stageDepth(false) draws every land flat; stageAt(t) sets the scene's clock and draws that moment; stagePoint(d) is where the ground d Pokemon-distances ahead is on the screen.)
	stageDepth: (on) => SCENE.setDepth(on), stageLight: (on) => SCENE.setLight(on), stageFx: (o) => SCENE.setFx(o), stageAt: (t) => { SCENE.t = t; SCENE.draw(); return SCENE.stats(); }, stageHold: (along) => { SCENE.hold = along; SCENE.draw(); return SCENE.stats(); }, stagePoint: (d) => SCENE.groundPoint(d),   // (this frame's picture, whichever canvas it is on: { w, h, data })
	routeThrough: (nd) => (V && V.map ? routeThrough(V.map, V.pos, nd) : null),
	stopCard: () => { const c = document.querySelector('.ps-stopcard'); return c && !c.hidden ? { r: +c.dataset.r, c: +c.dataset.c, type: c.dataset.type, text: c.textContent, go: !!c.querySelector('.b-stopgo'), away: c.classList.contains('away'), by: MAPSEL && MAPSEL.by, route: (MAPSEL && MAPSEL.route) || 0, way: Object.fromEntries([...c.querySelectorAll('.ps-waykind')].map((e) => [e.dataset.kind, [+e.dataset.lo, +e.dataset.hi]])) } : null; }, stopCards: () => STOPCARDS.slice(),
	mapKind: () => { const nt = document.querySelector('.ps-kindnote'); return MAPKIND && nt && !nt.hidden ? { kind: MAPKIND.kind, all: +nt.dataset.all, ahead: +nt.dataset.ahead, text: nt.textContent, nodes: document.querySelectorAll('.ps-mapscroll .ps-node.kind').length, dots: document.querySelectorAll('.ps-minidot.kind').length } : null; },
	mapView: () => { const sc = document.querySelector('.ps-mapscroll'); return { ...MAPVIEW, top: sc ? sc.scrollTop : null, max: sc ? sc.scrollHeight - sc.clientHeight : 0 }; },
	feet: () => [...document.querySelectorAll('.ps-arena img.ps-uspr')].map((im) => ({ src: im.getAttribute('src'), foot: +im.dataset.foot || 0, air: +im.dataset.air || 0, top: parseFloat(im.style.top) || 0 })), hover: HOVER, hoverLeast: HOVER_LEAST, footOf: (src) => FOOT.get(src),
	tips: () => (TIPS.el && !TIPS.el.hidden ? { card: TIPS.card, words: [...TIPS.el.querySelectorAll('.ps-ctip b')].map((b) => b.textContent), box: (() => { const r = TIPS.el.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom }; })() } : null),
	mapFold: () => MAPFOLD, setMapFold: (on) => { MAPFOLD = !!on; render(V, legalNow()); }, title: () => ({ ...TITLE_LAND, art: TITLE_ART ? TITLE_ART.stats() : null }), quality: () => ({ level: QUALITY.level(), chosen: QUALITY.chosen(), auto: QUALITY.auto(), budget: QUALITY.budget(), watch: SLOW.stats() }), setQuality: (l) => QUALITY.set(l), feedGap: (gap, n = 1) => { let hit = false; for (let i = 0; i < n; i++) if (SLOW.feed(gap) && QUALITY.slow()) { hit = true; toast('Graphics set to Lighter: this device was running slowly. Change it in Options.'); } return hit; }, vs: () => VS_SHOWN.slice(), mapScene: () => MAPSCENE.stats(), walked: () => WALKED.slice(), wipes: () => WIPES.slice(), ticks: () => TICKS.slice(), cards: () => CARDPAINT.stats(), paintCardsNow: () => CARDPAINT.now(), tilt: () => CARDTILT.stats(), flown: () => FLOWN.slice(), picks: () => PICKS.slice(), upgraded: () => UPGRADED.slice(), cardText: (id) => (CARD.get(id) || { text: null }).text, drags: () => DRAGS.slice(), dragging: () => (DRAG && DRAG.live ? { id: DRAG.c.id, aimed: DRAG.aimed, over: DRAG.over || null, lit: DRAG.lit.map((e) => e.dataset.uid) } : null), setPointer: (t) => { lastPointer = t; touchAt = t === 'touch' ? performance.now() : -1e9; },
	// (a test's hook: play one card's figure and its hit on the first enemy, on the effect layer only; the fight is not touched)
	fxPlay: (id) => { const card = CARD.get(id), arena = document.querySelector('.ps-arena'), foe = arena && arena.querySelector('.ps-unit.side-foe:not(.fainted) .ps-mon'), me = arena && arena.querySelector('.ps-unit.side-you:not(.fainted) .ps-mon'); if (!card || !foe) return null; const ar = arena.getBoundingClientRect(), at = (el) => { const r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - ar.left) / ar.width, y: (r.top + r.height * 0.58 - ar.top) / ar.height }; }; const fxm = moveFx(card), before = FX.stats(), to = at(foe); const lands = FX.play({ fig: fxm.fig, motion: fxm.motion, id, type: card.type, to, from: me && fxm.motion === 'shot' ? at(me) : null, dir: 1, seed: 'test:' + id }); FX.hit({ type: card.type, weight: 1, dir: 1, delay: lands, seed: 'test:' + id, x: to.x, y: to.y }); return { lands, before, after: FX.stats() }; },
	newRun: (campaign = '') => newRun(campaign), menu: () => toMenu(),
	level: () => ({ open: LEVEL_OPEN, chosen: LEVEL, run: R ? R.level || 0 : null }), setLevel: (n) => { LEVEL = Math.max(0, Math.min(LEVEL_OPEN, n | 0)); if (!R) render(null, null); return LEVEL; }, askLevels: () => askLevels(),
	// (a test's hook: as if the server had said so. It opens nothing on the account: the server refuses to pay a level it has not opened.)
	levelsOpen: (n) => { setOpen(n); if (!R) render(null, null); return LEVEL_OPEN; },
	foePlaced: () => FOEPLACED.slice(), zooms: () => ZOOMS.slice(), toastsMoved: () => TOASTS_MOVED.slice(), toast: (x) => toast(x), energyShown: () => { const e = stage.querySelector('.ps-bigenergy'); return e ? { n: +e.dataset.energy, of: +e.dataset.of, uid: e.dataset.uid, fx: ['spent', 'gained'].find((c) => e.classList.contains(c)) || '' } : null; }, zoomShown: () => !!stage.querySelector('.ps-cardzoom'),
	wallet: () => Stars.stars(), pay: () => pay, outros: () => OUTROS.slice(), outro: () => !!OUTRO || !!EVSCENE, evScenes: () => EVSCENES.slice(), evScene: () => !!EVSCENE, evSceneMs: () => EVSCENE_MS, closes: () => CLOSES.slice(), closing: () => !!CLOSING, foePlays: () => FOEPLAYS.slice(), foeSteps: () => FOESTEPS.slice(), stepping: () => !!STEPS, stepMs: STEP_MS, hand: () => UI.sel,
	focus: () => (pad && pad.ringOn && pad.focus && pad.focus.isConnected ? pad.focus : null),
	reveals: () => REVEALS.slice(), revealing: () => !!revealT, keyFx: () => KEYFX.slice(), keyCount: (id) => keyCount(V, { id, kind: 'key' }), revealMs: () => REVEAL_MS,   // (polish 2, stage 3)
	runStats: () => (RUNSTATS ? RUNSTATS.s : null), recMs: () => (rec ? rec.ms || 0 : 0), resume: () => resumeRun(),   // (polish 2, stage 7)
	pileFx: () => PILEFX.slice(), pileMs: () => ({ ...PILE_MS }),   // (cards seen moving between the piles and the hand)
	arrivals: () => ARRIVALS.slice(),   // (polish 2, stage 5)
	kos: () => KOS.slice(), cries: () => CRIES.slice(), outroMs: () => OUTRO_MS.slice(), koTimes: () => ({ hold: KO_HOLD, last: KO_HOLD_LAST, beat: KO_BEAT, won: OUTRO_WON }),   // (polish 2, stage 4)
	dollFx: () => DOLLFX.slice(),   // (polish 2, stage 2)
	explained: () => EXPLAINED.slice(), explain: (uid) => explain(uid),   // (polish 2, stage 1)
	engine: Run, record_: Rec, save: SV,
};
async function boot() {
	try { net = await import('./net.js'); } catch (e) { console.warn('pokespire: net unavailable', e); net = null; }
	sfx.wire(document);
	loadPainted().then((n) => { if (n && V) render(V, legalNow()); });   // (painted card art, when there is any: pokespire/art/index.json)
	resize();
	addEventListener('resize', resize);
	if (window.visualViewport) window.visualViewport.addEventListener('resize', resize);
	pad = makePad();
	document.getElementById('boot-loading')?.remove();
	if (MODE === 'spectate') startSpectating();
	else if (MODE === 'replay') startReplay();
	else { render(null, null); askLevels(); }   // (S7: which harder levels has this account opened)
	window.__pokespire.ready = true;
}
boot().catch((e) => { console.error(e); const l = document.getElementById('boot-loading'); if (l) l.textContent = 'Pokespire failed to load: ' + e.message; });
